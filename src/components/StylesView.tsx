import { useMemo, useState } from 'react';
import { Check, Palette, RotateCcw, Search, Sparkles } from 'lucide-react';
import { UI_STYLES, type StyleCategory, useUiStyle } from '../lib/styleContext';
import { AGRI_THEMES, type ThemeCategory, useTheme } from '../lib/themeContext';

interface StylesViewProps {
  onToast: (msg: string) => void;
  workspace?: 'farms' | 'value_added';
}

const STYLE_TABS: Array<{ id: StyleCategory; label: string }> = [
  { id: 'all', label: 'All (40)' },
  { id: 'core', label: 'Core (4)' },
  { id: 'agriculture', label: 'Agri (12)' },
  { id: 'anime', label: 'Anime (14)' },
  { id: 'modern', label: 'Modern (10)' },
];

export function StylesView({ onToast, workspace = 'farms' }: StylesViewProps) {
  const isVa = workspace === 'value_added';
  const { uiStyle, setUiStyle } = useUiStyle();
  const { agriTheme, setAgriTheme, theme, toggleTheme } = useTheme();
  const [category, setCategory] = useState<StyleCategory>('all');
  const [themeCategory, setThemeCategory] = useState<ThemeCategory>('all');
  const [search, setSearch] = useState('');

  const activeStyleMeta = UI_STYLES.find((s) => s.id === uiStyle) ?? UI_STYLES[0];
  const activeThemeMeta = AGRI_THEMES.find((t) => t.id === agriTheme) ?? AGRI_THEMES[0];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return UI_STYLES.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.note.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [category, search]);

  function handleReset() {
    setUiStyle('default-glass');
    setAgriTheme('default');
    onToast('Reset to Default Liquid Glass style & theme.');
  }

  return (
    <section className="space-y-6">
      {/* Header */}
      <div className="glass-panel flex flex-col justify-between gap-4 rounded-2xl p-6 lg:flex-row lg:items-center">
        <div>
          <p className={`font-mono text-xs uppercase tracking-wider ${isVa ? 'text-amber-700 dark:text-amber-300' : 'text-emerald-700 dark:text-[#34D399]'}`}>
            {isVa ? 'Agri Value Added' : 'Agri Farms'} · {UI_STYLES.length} UI Styles × {AGRI_THEMES.length} Color Themes
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#10241B] dark:text-white md:text-3xl">
            {isVa ? 'Value-Added Styles Studio' : 'Agri Farms Styles Studio'}
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
            {isVa
              ? 'Saved separately for Agri Value Added only — customize glass style, frost blur, and color mood without affecting Agri Farms.'
              : 'Saved separately for Agri Farms only — customize glass style, frost blur, and color mood without affecting Agri Value Added.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={toggleTheme}
            className="glass-sub glass-sheen cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold text-[#10241B] dark:text-white"
          >
            Mode: {theme === 'dark' ? 'Dark' : 'Light'}
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="glass-sub glass-sheen inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-[#10241B] dark:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Default
          </button>
        </div>
      </div>

      {/* Active Combination Banner */}
      <div className="glass-panel flex flex-wrap items-center justify-between gap-4 rounded-2xl px-5 py-4">
        <div className="flex flex-wrap items-center gap-5 text-xs">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Active UI Style
            </p>
            <p className="mt-0.5 flex items-center gap-1.5 font-display text-sm font-bold text-[#10241B] dark:text-white">
              <Sparkles className="h-3.5 w-3.5 text-emerald-700 dark:text-[#34D399]" />
              {activeStyleMeta.name}
            </p>
          </div>
          <div className="h-7 w-px bg-[#10241B]/12 dark:bg-white/12" />
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Active Color Theme
            </p>
            <p className="mt-0.5 flex items-center gap-1.5 font-display text-sm font-bold text-[#10241B] dark:text-white">
              <span
                className="h-3.5 w-3.5 rounded-full border border-white/70"
                style={{
                  background: `linear-gradient(135deg, ${activeThemeMeta.swatch}, ${activeThemeMeta.swatchAccent})`,
                }}
              />
              {activeThemeMeta.name}
            </p>
          </div>
        </div>
        <span className="glass-sub rounded-xl px-3 py-1.5 font-mono text-[11px] font-semibold text-emerald-800 dark:text-[#34D399]">
          Showing {filtered.length} / {UI_STYLES.length} styles
        </span>
      </div>

      {/* Filter & Search */}
      <div className="glass-panel flex flex-col gap-3 rounded-2xl p-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {STYLE_TABS.map((tab) => {
            const active = category === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategory(tab.id)}
                className={`cursor-pointer rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'bg-emerald-700 text-white shadow-sm dark:bg-[#34D399] dark:text-[#060E0B]'
                    : 'glass-sub text-slate-700 hover:bg-white/60 dark:text-slate-200 dark:hover:bg-white/10'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <label className="glass-sub flex h-10 w-full items-center gap-2 rounded-xl px-3 md:w-64">
          <Search className="h-4 w-4 shrink-0 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Naruto, Glass, Classic..."
            className="w-full bg-transparent text-xs text-[#10241B] placeholder:text-slate-400 focus:outline-none dark:text-white"
          />
        </label>
      </div>

      {/* 40 Style Cards Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filtered.map((item) => {
          const isActive = uiStyle === item.id;
          return (
            <div
              key={item.id}
              className={`glass-panel glass-hover flex flex-col justify-between gap-3 rounded-2xl p-4 ${
                isActive ? 'ring-2 ring-emerald-600/80 dark:ring-[#34D399]/80' : ''
              }`}
            >
              {/* Mini Live Visual Preview matching this style's shape & trim */}
              <div
                className="relative flex h-24 flex-col justify-between overflow-hidden bg-gradient-to-br from-white/75 to-white/30 p-3 dark:from-slate-900/80 dark:to-slate-950/50"
                style={{
                  borderRadius: item.radius,
                  border: item.border,
                  boxShadow: `0 8px 24px -10px ${item.accent}66`,
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="h-2.5 w-14 rounded-full opacity-85"
                    style={{ backgroundColor: item.accent }}
                  />
                  {item.animated && (
                    <span
                      className="rounded px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase text-white"
                      style={{ backgroundColor: item.accent }}
                    >
                      FX
                    </span>
                  )}
                </div>
                <div className="space-y-1">
                  <div
                    className={`text-xs font-bold text-[#10241B] dark:text-white ${
                      item.fontHint === 'serif'
                        ? 'font-serif'
                        : item.fontHint === 'mono'
                          ? 'font-mono'
                          : 'font-display'
                    }`}
                  >
                    AgriProfit · ₹1,24,500
                  </div>
                  <div className="flex gap-1.5">
                    <span className="h-1.5 w-10 rounded-full bg-slate-900/20 dark:bg-white/25" />
                    <span className="h-1.5 w-6 rounded-full bg-slate-900/12 dark:bg-white/15" />
                  </div>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="truncate font-display text-sm font-bold text-[#10241B] dark:text-white">
                    {item.name}
                  </h2>
                  {isActive && (
                    <Check className="h-4 w-4 shrink-0 text-emerald-700 dark:text-[#34D399]" />
                  )}
                </div>
                <p className="mt-0.5 text-[11px] leading-snug text-slate-600 dark:text-slate-300">
                  {item.note}
                </p>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setUiStyle(item.id);
                    onToast(`Applied style: ${item.name}`);
                  }}
                  className={`glass-sheen flex-1 cursor-pointer rounded-xl py-2 text-[11px] font-semibold transition ${
                    isActive
                      ? 'bg-emerald-700 text-white dark:bg-[#34D399] dark:text-[#060E0B]'
                      : 'glass-sub text-[#10241B] hover:bg-white/75 dark:text-white dark:hover:bg-white/15'
                  }`}
                >
                  {isActive ? 'Active' : 'Apply Style'}
                </button>
                {item.pairTheme && (
                  <button
                    type="button"
                    title="Apply style + matching color theme"
                    onClick={() => {
                      setUiStyle(item.id);
                      if (item.pairTheme) setAgriTheme(item.pairTheme);
                      onToast(`Applied ${item.name} + matching theme!`);
                    }}
                    className="glass-sub glass-sheen inline-flex cursor-pointer items-center justify-center rounded-xl px-2.5 py-2 text-[11px] font-semibold text-emerald-800 dark:text-[#34D399]"
                  >
                    <Palette className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Color Theme Swatch Grid with Category Filter */}
      <div className="glass-panel space-y-3 rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-sm font-bold text-[#10241B] dark:text-white">
              Mix &amp; Match — {AGRI_THEMES.length} Color Themes (Agri, Industry, Tech &amp; Anime)
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Click any swatch to pair instantly with your active UI style
            </p>
          </div>
          <div className="liquid-scroll-x flex items-center gap-1.5 pb-0.5">
            {(
              [
                { id: 'all', label: `All (${AGRI_THEMES.length})` },
                { id: 'agriculture', label: `Agri (${AGRI_THEMES.filter((t) => t.category === 'agriculture').length})` },
                { id: 'industry', label: `Industry (${AGRI_THEMES.filter((t) => t.category === 'industry').length})` },
                { id: 'technology', label: `Tech (${AGRI_THEMES.filter((t) => t.category === 'technology').length})` },
                { id: 'anime', label: `Anime (${AGRI_THEMES.filter((t) => t.category === 'anime').length})` },
                { id: 'classic', label: `Core (${AGRI_THEMES.filter((t) => t.category === 'classic').length})` },
              ] as { id: ThemeCategory; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setThemeCategory(tab.id)}
                className={`shrink-0 cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                  themeCategory === tab.id
                    ? 'bg-emerald-700 text-white shadow-sm dark:bg-[#34D399] dark:text-[#060E0B]'
                    : 'glass-sub text-slate-700 hover:bg-white/60 dark:text-slate-200 dark:hover:bg-white/10'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {AGRI_THEMES.filter((th) => themeCategory === 'all' || th.category === themeCategory).map((th) => {
            const active = th.id === agriTheme;
            return (
              <button
                key={th.id}
                type="button"
                title={`${th.name} — ${th.cropNote}`}
                onClick={() => {
                  setAgriTheme(th.id);
                  onToast(`Color theme: ${th.name}`);
                }}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold transition ${
                  active
                    ? 'bg-emerald-700 text-white shadow-sm dark:bg-[#34D399] dark:text-[#060E0B]'
                    : 'glass-sub text-[#10241B] hover:bg-white/75 dark:text-slate-200 dark:hover:bg-white/12'
                }`}
              >
                <span
                  className="h-3 w-3 rounded-full border border-white/70"
                  style={{
                    background: `linear-gradient(135deg, ${th.swatch}, ${th.swatchAccent})`,
                  }}
                />
                {th.shortLabel}
                {th.animated && (
                  <span className="rounded bg-amber-500/20 px-1 py-0.5 text-[8px] font-bold uppercase text-amber-800 dark:bg-cyan-400/20 dark:text-cyan-200">
                    FX
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
