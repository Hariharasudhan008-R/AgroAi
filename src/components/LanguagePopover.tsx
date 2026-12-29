import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronUp, Languages, Search, X } from 'lucide-react';
import { SUPPORTED_LANGUAGES, useI18n, type AppLang } from '../lib/i18n';

export function LanguagePopover() {
  const { lang, setLang, langMeta, t } = useI18n();
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [scrollPct, setScrollPct] = useState(0);
  const [query, setQuery] = useState('');

  const containerRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);
  const activeItemRef = useRef<HTMLButtonElement | null>(null);

  const handleDragStartY = useRef<number | null>(null);
  const listDragState = useRef<{
    active: boolean;
    startY: number;
    startScrollTop: number;
    moved: boolean;
  }>({ active: false, startY: 0, startScrollTop: 0, moved: false });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SUPPORTED_LANGUAGES;
    return SUPPORTED_LANGUAGES.filter(
      (item) =>
        item.nativeName.toLowerCase().includes(q) ||
        item.label.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q),
    );
  }, [query]);

  useEffect(() => {
    if (!open) return;

    const focusTimer = setTimeout(() => {
      searchInputRef.current?.focus();
      activeItemRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }, 80);

    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
        setExpanded(false);
        setQuery('');
      }
    }

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.preventDefault();
        setOpen(false);
        setExpanded(false);
        setQuery('');
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      clearTimeout(focusTimer);
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  function handleSelect(code: AppLang) {
    if (listDragState.current.moved) return;
    setLang(code);
    setOpen(false);
    setExpanded(false);
    setQuery('');
  }

  function handleListScroll() {
    const el = listRef.current;
    if (!el) return;
    const max = el.scrollHeight - el.clientHeight;
    if (max <= 0) {
      setScrollPct(0);
      return;
    }
    setScrollPct(Math.round((el.scrollTop / max) * 100));
  }

  // Drag handle at top: drag UP to smoothly expand taller, drag DOWN to collapse/close
  function onHandlePointerDown(e: React.PointerEvent<HTMLButtonElement>) {
    handleDragStartY.current = e.clientY;
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function onHandlePointerMove(e: React.PointerEvent<HTMLButtonElement>) {
    if (handleDragStartY.current === null) return;
    const dy = e.clientY - handleDragStartY.current;
    if (dy < -28 && !expanded) {
      setExpanded(true);
    } else if (dy > 34 && expanded) {
      setExpanded(false);
      handleDragStartY.current = e.clientY;
    } else if (dy > 62 && !expanded) {
      setOpen(false);
      setQuery('');
      setDragging(false);
      handleDragStartY.current = null;
    }
  }

  function onHandlePointerUp(e: React.PointerEvent<HTMLButtonElement>) {
    if (handleDragStartY.current !== null) {
      const dy = e.clientY - handleDragStartY.current;
      // Quick tap toggles expanded height smoothly
      if (Math.abs(dy) < 6) {
        setExpanded((prev) => !prev);
      }
    }
    handleDragStartY.current = null;
    setDragging(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  }

  // Pointer drag-to-scroll on the language list itself
  function onListPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    const el = listRef.current;
    if (!el) return;
    listDragState.current = {
      active: true,
      startY: e.clientY,
      startScrollTop: el.scrollTop,
      moved: false,
    };
  }

  function onListPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const el = listRef.current;
    if (!el || !listDragState.current.active) return;
    const dy = e.clientY - listDragState.current.startY;
    if (Math.abs(dy) > 5) {
      listDragState.current.moved = true;
      setDragging(true);
    }
    if (listDragState.current.moved) {
      el.scrollTop = listDragState.current.startScrollTop - dy * 1.15;
    }
  }

  function onListPointerEnd() {
    listDragState.current.active = false;
    setDragging(false);
    setTimeout(() => {
      listDragState.current.moved = false;
    }, 60);
  }

  return (
    <div ref={containerRef} className="relative">
      {/* Liquid Glass Trigger Button */}
      <button
        type="button"
        onClick={() => {
          setOpen((prev) => {
            if (prev) setExpanded(false);
            return !prev;
          });
        }}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Select application language"
        className={`glass-sub glass-sheen flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left transition-all duration-150 ${
          open
            ? 'border-emerald-600/50 bg-white/75 shadow-md dark:border-[#34D399]/55 dark:bg-white/14'
            : 'hover:bg-white/65 dark:hover:bg-white/10'
        }`}
      >
        <span className="flex min-w-0 items-center gap-2">
          <Languages className="h-3.5 w-3.5 shrink-0 text-emerald-700 dark:text-[#34D399]" />
          <span className="truncate text-xs font-semibold text-[#10241B] dark:text-white">
            {langMeta.nativeName}
            <span className="ml-1 font-normal text-slate-600 dark:text-emerald-200/70">
              ({langMeta.label})
            </span>
          </span>
        </span>
        <ChevronUp
          className={`h-3.5 w-3.5 shrink-0 text-slate-600 transition-transform duration-200 dark:text-emerald-200/75 ${
            open ? 'rotate-180 text-emerald-700 dark:text-[#34D399]' : ''
          }`}
        />
      </button>

      {/* Elevated Liquid Glass Animated Drag/Scroll Popover */}
      {open && (
        <div
          role="listbox"
          aria-label="Indian languages selector"
          data-dragging={dragging ? 'true' : 'false'}
          className="glass-lang-menu glass-popover-in absolute bottom-full left-0 z-50 mb-2.5 w-full min-w-[238px] overflow-hidden rounded-3xl p-2.5"
        >
          {/* Draggable Liquid Glass Top Handle (Drag Up to Expand / Drag Down to Close) */}
          <button
            type="button"
            onPointerDown={onHandlePointerDown}
            onPointerMove={onHandlePointerMove}
            onPointerUp={onHandlePointerUp}
            onPointerCancel={onHandlePointerUp}
            title="Drag up to expand or tap to resize"
            aria-label="Drag to resize language menu"
            className="group relative z-10 flex w-full cursor-grab flex-col items-center pb-1.5 pt-0.5 active:cursor-grabbing"
          >
            <span
              className={`glass-handle-bar h-1.5 rounded-full ${
                dragging || expanded ? 'w-14 opacity-100' : 'w-10 opacity-75 group-hover:w-12'
              }`}
            />
          </button>

          {/* Header & Liquid Progress Indicator */}
          <div className="relative z-10 mb-2 flex items-center justify-between px-1">
            <span className="text-[10px] font-bold tracking-wider text-emerald-800 uppercase dark:text-[#6EE7B7]">
              {SUPPORTED_LANGUAGES.length} Indian Languages
            </span>
            <div className="flex items-center gap-1.5">
              <span className="font-mono text-[9px] text-emerald-800/75 dark:text-emerald-200/70">
                {scrollPct}%
              </span>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  setExpanded(false);
                  setQuery('');
                }}
                aria-label="Close language menu"
                className="cursor-pointer rounded-md p-0.5 text-slate-500 transition hover:bg-white/60 hover:text-[#10241B] dark:text-slate-300 dark:hover:bg-white/12 dark:hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Search input inside Liquid Glass popover */}
          <div className="glass-sub relative z-10 mb-2 flex items-center gap-1.5 rounded-xl px-2.5 py-1.5">
            <Search className="h-3.5 w-3.5 shrink-0 text-emerald-700/80 dark:text-[#6EE7B7]/80" />
            <input
              ref={searchInputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.searchLanguage}
              className="w-full bg-transparent text-xs text-[#10241B] placeholder:text-slate-500 focus:outline-none dark:text-white dark:placeholder:text-emerald-100/50"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear language search"
                className="cursor-pointer text-slate-500 hover:text-[#10241B] dark:text-slate-300 dark:hover:text-white"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>

          {/* Smooth Draggable & Scrollable Liquid Glass Language List */}
          <div
            ref={listRef}
            data-no-translate="true"
            onScroll={handleListScroll}
            onPointerDown={onListPointerDown}
            onPointerMove={onListPointerMove}
            onPointerUp={onListPointerEnd}
            onPointerLeave={onListPointerEnd}
            onPointerCancel={onListPointerEnd}
            className={`glass-scroll glass-scroll-mask relative z-10 select-none space-y-1 overflow-y-auto py-2 pr-1 ${
              expanded ? 'max-h-[380px]' : 'max-h-60'
            } ${dragging ? 'cursor-grabbing' : 'cursor-grab'}`}
          >
            {filtered.length === 0 ? (
              <p className="px-2 py-5 text-center text-xs text-slate-500 dark:text-slate-300">
                No language matched.
              </p>
            ) : (
              filtered.map((item) => {
                const isSelected = item.code === lang;
                return (
                  <button
                    key={item.code}
                    ref={isSelected ? activeItemRef : undefined}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => handleSelect(item.code)}
                    className={`glass-lang-item glass-sheen flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs ${
                      isSelected
                        ? 'border border-emerald-500/40 bg-emerald-700/90 font-semibold text-white shadow-md dark:border-[#6EE7B7]/45 dark:bg-[#34D399]/26 dark:text-[#ecfdf5]'
                        : 'border border-transparent text-[#10241B] hover:border-white/60 hover:bg-white/65 dark:text-slate-100/95 dark:hover:border-white/15 dark:hover:bg-white/12 dark:hover:text-white'
                    }`}
                  >
                    <span className="flex min-w-0 flex-col">
                      <span className="truncate font-semibold leading-tight">
                        {item.nativeName}
                      </span>
                      <span
                        className={`truncate text-[10px] leading-tight ${
                          isSelected
                            ? 'text-emerald-100 dark:text-emerald-200/85'
                            : 'text-slate-500 dark:text-emerald-100/60'
                        }`}
                      >
                        {item.label}
                      </span>
                    </span>
                    {isSelected && (
                      <Check className="h-3.5 w-3.5 shrink-0 text-emerald-100 dark:text-[#6EE7B7]" />
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
