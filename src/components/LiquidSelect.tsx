import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown } from 'lucide-react';

interface ParsedOption {
  value: string;
  label: string;
  disabled?: boolean;
  group?: string;
}

function nodeText(node: React.ReactNode): string {
  if (node == null || typeof node === 'boolean') return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(nodeText).join('');
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) {
    return nodeText(node.props.children);
  }
  return '';
}

function parseOptions(children: React.ReactNode, group?: string): ParsedOption[] {
  const out: ParsedOption[] = [];
  React.Children.forEach(children, (child) => {
    if (!React.isValidElement<Record<string, unknown>>(child)) return;
    if (child.type === React.Fragment) {
      out.push(...parseOptions(child.props.children as React.ReactNode, group));
      return;
    }
    if (child.type === 'optgroup') {
      const label = typeof child.props.label === 'string' ? child.props.label : undefined;
      out.push(...parseOptions(child.props.children as React.ReactNode, label));
      return;
    }
    if (child.type === 'option') {
      const rawText = nodeText(child.props.children as React.ReactNode).trim();
      const val =
        child.props.value !== undefined && child.props.value !== null
          ? String(child.props.value)
          : rawText;
      out.push({
        value: val,
        label: rawText || val,
        disabled: Boolean(child.props.disabled),
        group,
      });
    }
  });
  return out;
}

export interface LiquidSelectProps
  extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'multiple' | 'size'> {
  children?: React.ReactNode;
  'data-no-translate'?: string;
}

export function LiquidSelect({
  value,
  defaultValue,
  onChange,
  children,
  className = '',
  disabled = false,
  id,
  name,
  title,
  required,
  'aria-label': ariaLabel,
  'data-no-translate': dataNoTranslate,
}: LiquidSelectProps) {
  const options = useMemo(() => parseOptions(children), [children]);
  const [internalVal, setInternalVal] = useState<string>(
    defaultValue !== undefined ? String(defaultValue) : options[0]?.value ?? '',
  );
  const currentVal = value !== undefined ? String(value) : internalVal;
  const selectedOpt = options.find((o) => o.value === currentVal) ?? options[0];

  const [open, setOpen] = useState(false);
  const [highlightIdx, setHighlightIdx] = useState<number>(-1);
  const [coords, setCoords] = useState<{
    top: number;
    left: number;
    width: number;
    maxHeight: number;
    openUp: boolean;
  } | null>(null);

  const btnRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const updatePosition = () => {
    const el = btnRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom - 12;
    const spaceAbove = rect.top - 12;
    const openUp = spaceBelow < 210 && spaceAbove > spaceBelow;
    const maxHeight = Math.max(140, Math.min(300, openUp ? spaceAbove : spaceBelow));
    const width = Math.max(rect.width, 168);
    const maxLeft = Math.max(8, window.innerWidth - width - 8);
    const left = Math.min(Math.max(8, rect.left), maxLeft);
    setCoords({
      top: openUp ? rect.top - 8 : rect.bottom + 8,
      left,
      width,
      maxHeight,
      openUp,
    });
  };

  useLayoutEffect(() => {
    if (!open) return;
    updatePosition();
    const activeIdx = options.findIndex((o) => o.value === currentVal);
    setHighlightIdx(activeIdx >= 0 ? activeIdx : 0);
  }, [open, options.length]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (ev: MouseEvent | TouchEvent) => {
      const target = ev.target as Node | null;
      if (btnRef.current?.contains(target) || menuRef.current?.contains(target)) return;
      setOpen(false);
    };
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        ev.preventDefault();
        setOpen(false);
        btnRef.current?.focus();
      } else if (ev.key === 'ArrowDown') {
        ev.preventDefault();
        setHighlightIdx((i) => Math.min(options.length - 1, (i < 0 ? 0 : i) + 1));
      } else if (ev.key === 'ArrowUp') {
        ev.preventDefault();
        setHighlightIdx((i) => Math.max(0, (i < 0 ? 0 : i) - 1));
      } else if (ev.key === 'Enter' || ev.key === ' ') {
        if (highlightIdx >= 0 && options[highlightIdx] && !options[highlightIdx].disabled) {
          ev.preventDefault();
          pickOption(options[highlightIdx].value);
        }
      }
    };
    const onScrollOrResize = () => updatePosition();
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('touchstart', onPointerDown, { passive: true });
    document.addEventListener('keydown', onKey);
    window.addEventListener('resize', onScrollOrResize);
    window.addEventListener('scroll', onScrollOrResize, true);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('touchstart', onPointerDown);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onScrollOrResize);
      window.removeEventListener('scroll', onScrollOrResize, true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, highlightIdx, options]);

  function pickOption(nextVal: string) {
    if (value === undefined) setInternalVal(nextVal);
    setOpen(false);
    if (onChange) {
      const synthetic = {
        target: { value: nextVal, name: name ?? '', id: id ?? '' },
        currentTarget: { value: nextVal, name: name ?? '', id: id ?? '' },
      } as unknown as React.ChangeEvent<HTMLSelectElement>;
      onChange(synthetic);
    }
    btnRef.current?.focus();
  }

  return (
    <>
      {name && <input type="hidden" name={name} value={currentVal} required={required} />}
      <button
        ref={btnRef}
        id={id}
        type="button"
        title={title}
        disabled={disabled}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        data-no-translate={dataNoTranslate}
        onClick={() => !disabled && setOpen((v) => !v)}
        className={`inline-flex cursor-pointer items-center justify-between gap-2 text-left transition disabled:cursor-not-allowed disabled:opacity-55 ${className}`}
      >
        <span className="min-w-0 flex-1 truncate">{selectedOpt?.label ?? 'Select…'}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 opacity-75 transition-transform duration-200 ${
            open ? 'rotate-180 text-emerald-700 dark:text-[#34D399]' : ''
          }`}
        />
      </button>

      {open &&
        coords &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={menuRef}
            role="listbox"
            aria-label={ariaLabel || title || 'Options'}
            data-no-translate={dataNoTranslate}
            className="liquid-select-menu fixed z-[9999] overflow-hidden rounded-2xl p-1.5"
            style={{
              left: `${coords.left}px`,
              width: `${coords.width}px`,
              top: coords.openUp ? undefined : `${coords.top}px`,
              bottom: coords.openUp ? `${window.innerHeight - coords.top}px` : undefined,
              transformOrigin: coords.openUp ? 'bottom center' : 'top center',
            }}
          >
            <div
              className="glass-scroll space-y-0.5 overflow-y-auto pr-0.5"
              style={{ maxHeight: `${coords.maxHeight}px` }}
            >
              {options.map((opt, idx) => {
                const active = opt.value === currentVal;
                const focused = idx === highlightIdx;
                const showGroupHeader = opt.group && opt.group !== options[idx - 1]?.group;
                return (
                  <React.Fragment key={`${opt.value}-${idx}`}>
                    {showGroupHeader && (
                      <div className="px-2.5 pb-1 pt-2 text-[10px] font-bold uppercase tracking-wider text-emerald-700/80 dark:text-[#6EE7B7]/80">
                        {opt.group}
                      </div>
                    )}
                    <button
                      type="button"
                      role="option"
                      aria-selected={active}
                      disabled={opt.disabled}
                      onMouseEnter={() => setHighlightIdx(idx)}
                      onClick={() => !opt.disabled && pickOption(opt.value)}
                      className={`liquid-select-option flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-45 ${
                        active
                          ? 'bg-emerald-600/20 text-emerald-950 ring-1 ring-emerald-500/40 dark:bg-[#34D399]/24 dark:text-white dark:ring-[#34D399]/50'
                          : focused
                            ? 'bg-emerald-500/12 text-[#10241B] dark:bg-white/12 dark:text-white'
                            : 'text-[#10241B] hover:bg-emerald-500/12 dark:text-slate-100 dark:hover:bg-white/12'
                      }`}
                    >
                      <span className="truncate">{opt.label}</span>
                      {active && (
                        <Check className="h-3.5 w-3.5 shrink-0 text-emerald-700 dark:text-[#34D399]" />
                      )}
                    </button>
                  </React.Fragment>
                );
              })}
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
