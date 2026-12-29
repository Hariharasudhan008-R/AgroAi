import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Palette } from 'lucide-react';
import { AGRI_THEMES, type ThemeCategory, useTheme } from '../lib/themeContext';

const CATEGORY_TABS: Array<{ id: ThemeCategory; label: string }> = [
  { id: 'all', label: `All (${AGRI_THEMES.length})` },
  { id: 'agriculture', label: `Agri (${AGRI_THEMES.filter((t) => t.category === 'agriculture').length})` },
  { id: 'industry', label: `Industry (${AGRI_THEMES.filter((t) => t.category === 'industry').length})` },
  { id: 'technology', label: `Tech (${AGRI_THEMES.filter((t) => t.category === 'technology').length})` },
  { id: 'anime', label: `Anime (${AGRI_THEMES.filter((t) => t.category === 'anime').length})` },
  { id: 'classic', label: `Core (${AGRI_THEMES.filter((t) => t.category === 'classic').length})` },
];

export function AgriThemePicker() {
  const { agriTheme, setAgriTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState<ThemeCategory>('all');
  const rootRef = useRef<HTMLDivElement | null>(null);
  const current = AGRI_THEMES.find((t) => t.id === agriTheme) ?? AGRI_THEMES[0];

  const visibleThemes =
    category === 'all' ? AGRI_THEMES : AGRI_THEMES.filter((t) => t.category === category);

  useEffect(() => {
    if (!open) return;
    const onOutside = (ev: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(ev.target as Node)) {
        setOpen(false);
      }
    };
    const onEsc = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onEsc);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="glass-sub glass-sheen flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-[#10241B] dark:text-white"
      >
        <span className="flex min-w-0 items-center gap-2">
          <Palette className="h-3.5 w-3.5 shrink-0 text-emerald-700 dark:text-[#34D399]" />
          <span
            className="h-3 w-3 shrink-0 rounded-full border border-white/60 shadow-sm"
            style={{
              background: `linear-gradient(135deg, ${current.swatch}, ${current.swatchAccent})`,
            }}
          />
          <span className="truncate">{current.name}</span>
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 opacity-70 transition-transform ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={`Themes (${AGRI_THEMES.length})`}
          className="liquid-select-menu absolute bottom-full left-0 z-50 mb-2 w-72 sm:w-80 rounded-2xl p-2"
        >
          <p className="px-2 pb-1.5 pt-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-[#6EE7B7]">
            {AGRI_THEMES.length} Themes · Agri, Industry, Tech &amp; Anime
          </p>
          <div className="liquid-scroll-x mb-1.5 flex items-center gap-1 px-1 pb-1">
            {CATEGORY_TABS.map((tab) => {
              const activeTab = category === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCategory(tab.id)}
                  className={`shrink-0 cursor-pointer rounded-lg px-2 py-1 text-[10px] font-semibold transition ${
                    activeTab
                      ? 'bg-emerald-600 text-white shadow-sm dark:bg-[#34D399] dark:text-[#060E0B]'
                      : 'text-slate-600 hover:bg-emerald-500/10 dark:text-slate-300 dark:hover:bg-white/10'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
          <div className="glass-scroll max-h-64 space-y-0.5 overflow-y-auto pr-0.5">
            {visibleThemes.map((item) => {
              const active = item.id === agriTheme;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => {
                    setAgriTheme(item.id);
                    setOpen(false);
                  }}
                  className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left transition ${
                    active
                      ? 'bg-emerald-600/20 text-[#10241B] ring-1 ring-emerald-500/40 dark:bg-white/15 dark:text-white dark:ring-white/30'
                      : 'text-[#10241B] hover:bg-emerald-500/10 dark:text-slate-100 dark:hover:bg-white/10'
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <span
                      className="h-5 w-5 shrink-0 rounded-full border border-white/70 shadow-sm"
                      style={{
                        background: `linear-gradient(135deg, ${item.swatch} 0%, ${item.swatchAccent} 100%)`,
                      }}
                    />
                    <span className="min-w-0">
                      <span className="flex items-center gap-1.5 text-xs font-semibold leading-tight">
                        <span className="truncate">{item.name}</span>
                        {item.animated && (
                          <span className="shrink-0 rounded px-1 py-0.5 text-[8px] font-bold uppercase tracking-wider bg-amber-500/20 text-amber-800 dark:bg-emerald-400/20 dark:text-emerald-200">
                            FX
                          </span>
                        )}
                      </span>
                      <span className="block truncate text-[10px] text-slate-500 dark:text-slate-300/80">
                        {item.cropNote}
                      </span>
                    </span>
                  </span>
                  {active && (
                    <Check className="h-3.5 w-3.5 shrink-0 text-emerald-700 dark:text-[#34D399]" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
