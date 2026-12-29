import { useMemo, useState } from 'react';
import { Check, Play, Search, Sparkles, Square } from 'lucide-react';
import {
  ANIMATIONS,
  type AnimationCategory,
  type AnimationIntensity,
  type AnimationSpeed,
  useAppAnimation,
} from '../lib/animationContext';

interface AnimationsViewProps {
  onToast: (msg: string) => void;
  workspace?: 'farms' | 'value_added';
}

const TABS: Array<{ id: AnimationCategory; label: string }> = [
  { id: 'all', label: 'All (30)' },
  { id: 'agriculture', label: 'Agri (18)' },
  { id: 'anime', label: 'Anime (12)' },
];

const SPEEDS: Array<{ id: AnimationSpeed; label: string }> = [
  { id: 'calm', label: 'Calm' },
  { id: 'normal', label: 'Normal' },
  { id: 'fast', label: 'Fast' },
];

const INTENSITIES: Array<{ id: AnimationIntensity; label: string }> = [
  { id: 'subtle', label: 'Subtle' },
  { id: 'medium', label: 'Medium' },
  { id: 'vivid', label: 'Vivid' },
];

export function AnimationsView({ onToast, workspace = 'farms' }: AnimationsViewProps) {
  const isVa = workspace === 'value_added';
  const { animation, setAnimation, speed, setSpeed, intensity, setIntensity } = useAppAnimation();
  const [category, setCategory] = useState<AnimationCategory>('all');
  const [search, setSearch] = useState('');

  const activeMeta =
    animation === 'none' ? null : ANIMATIONS.find((a) => a.id === animation) ?? null;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ANIMATIONS.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.note.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [category, search]);

  return (
    <section className="space-y-6">
      {/* Header */}
      <div className="glass-panel flex flex-col justify-between gap-4 rounded-2xl p-6 lg:flex-row lg:items-center">
        <div>
          <p className={`font-mono text-xs uppercase tracking-wider ${isVa ? 'text-amber-700 dark:text-amber-300' : 'text-emerald-700 dark:text-[#34D399]'}`}>
            {isVa ? 'Agri Value Added' : 'Agri Farms'} · 30 Live Background Effects
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#10241B] dark:text-white md:text-3xl">
            {isVa ? 'Value-Added Animations Studio' : 'Agri Farms Animations Studio'}
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
            {isVa
              ? 'Stored exclusively for Agri Value Added — pick an ambient FX effect independent from Agri Farms.'
              : 'Stored exclusively for Agri Farms — pick an ambient FX effect independent from Agri Value Added.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {activeMeta && (
            <button
              type="button"
              onClick={() => {
                setAnimation('none');
                onToast('Animations turned off.');
              }}
              className="glass-sub glass-sheen inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-rose-700 dark:text-rose-300"
            >
              <Square className="h-3.5 w-3.5 fill-current" />
              Stop FX
            </button>
          )}
          <span className="glass-sub inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-[#10241B] dark:text-white">
            <Sparkles className="h-3.5 w-3.5 text-emerald-700 dark:text-[#34D399]" />
            {activeMeta ? `Playing: ${activeMeta.name}` : 'FX Off'}
          </span>
        </div>
      </div>

      {/* Speed & Intensity Controls */}
      <div className="glass-panel flex flex-col gap-4 rounded-2xl p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-1.5">
            <span className="mr-1 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Speed:
            </span>
            {SPEEDS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSpeed(s.id)}
                className={`cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  speed === s.id
                    ? 'bg-emerald-700 text-white dark:bg-[#34D399] dark:text-[#060E0B]'
                    : 'glass-sub text-slate-700 dark:text-slate-200'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <span className="mr-1 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Intensity:
            </span>
            {INTENSITIES.map((lv) => (
              <button
                key={lv.id}
                type="button"
                onClick={() => setIntensity(lv.id)}
                className={`cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  intensity === lv.id
                    ? 'bg-emerald-700 text-white dark:bg-[#34D399] dark:text-[#060E0B]'
                    : 'glass-sub text-slate-700 dark:text-slate-200'
                }`}
              >
                {lv.label}
              </button>
            ))}
          </div>
        </div>

        <label className="glass-sub flex h-10 w-full items-center gap-2 rounded-xl px-3 lg:w-64">
          <Search className="h-4 w-4 shrink-0 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search rain, leaves, Naruto..."
            className="w-full bg-transparent text-xs text-[#10241B] placeholder:text-slate-400 focus:outline-none dark:text-white"
          />
        </label>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        {TABS.map((tab) => {
          const active = category === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCategory(tab.id)}
              className={`cursor-pointer rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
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

      {/* 30 Animation Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filtered.map((item) => {
          const active = animation === item.id;
          return (
            <div
              key={item.id}
              className={`glass-panel glass-hover flex flex-col justify-between gap-3 rounded-2xl p-4 ${
                active ? 'ring-2 ring-emerald-600/80 dark:ring-[#34D399]/80' : ''
              }`}
            >
              {/* Animated Preview Stage */}
              <div
                className="relative flex h-24 items-center justify-center overflow-hidden rounded-xl border border-white/25"
                style={{
                  background: `radial-gradient(circle at 30% 30%, ${item.color}44, ${item.accent}22 65%, rgba(6,14,11,0.55))`,
                }}
              >
                <span
                  className="fx-preview-float select-none text-3xl drop-shadow"
                  style={{
                    color: item.color,
                    textShadow: `0 0 16px ${item.color}`,
                  }}
                >
                  {item.symbol}
                </span>
                <span
                  className="absolute right-2 top-2 rounded-md px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase text-white"
                  style={{ backgroundColor: item.category === 'anime' ? '#7c3aed' : '#059669' }}
                >
                  {item.category === 'anime' ? 'Anime' : 'Agri'}
                </span>
              </div>

              <div>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="truncate font-display text-sm font-bold text-[#10241B] dark:text-white">
                    {item.name}
                  </h2>
                  {active && (
                    <Check className="h-4 w-4 shrink-0 text-emerald-700 dark:text-[#34D399]" />
                  )}
                </div>
                <p className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-300">{item.note}</p>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (active) {
                    setAnimation('none');
                    onToast(`Stopped ${item.name}`);
                  } else {
                    setAnimation(item.id);
                    onToast(`Playing live: ${item.name}`);
                  }
                }}
                className={`glass-sheen flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl py-2 text-[11px] font-semibold transition ${
                  active
                    ? 'bg-emerald-700 text-white dark:bg-[#34D399] dark:text-[#060E0B]'
                    : 'glass-sub text-[#10241B] hover:bg-white/75 dark:text-white dark:hover:bg-white/15'
                }`}
              >
                {active ? (
                  <>
                    <Square className="h-3 w-3 fill-current" />
                    Stop
                  </>
                ) : (
                  <>
                    <Play className="h-3 w-3 fill-current" />
                    Play Live
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
