import { useMemo, useState } from 'react';
import { BookmarkPlus, FlaskConical, Lock, RotateCcw, Search, Sparkles, Unlock } from 'lucide-react';
import {
  BUDGET_PRESETS,
  computeRecommendations,
  convertToAcres,
  DEFAULT_PLANNER_INPUTS,
  formatCompactINR,
  formatINR,
  INDIAN_STATES,
  LAND_UNITS,
  SOIL_TYPES,
  WATER_SOURCES,
} from '../data/agriOptions';
import { getCropMaterialsAndSourcing } from '../data/indianEdibleExpansion';
import { useI18n } from '../lib/i18n';
import { CropAvatar } from './CropAvatar';
import { ComparisonChart } from './ComparisonChart';
import type {
  AgriOption,
  CropRecommendation,
  FarmSeason,
  FocusMode,
  LandUnit,
  PlannerInputs,
} from '../types';
import { LiquidSelect } from './LiquidSelect';

interface PlannerViewProps {
  inputs: PlannerInputs;
  catalog: AgriOption[];
  onChangeInputs: (next: PlannerInputs) => void;
  onSavePlan: (rec: CropRecommendation) => Promise<void>;
  vaultLocked: boolean;
  onRequestVaultAction: () => void;
  savingCropId: string | null;
  onOpenLab: () => void;
  onAskAi: (question: string) => void;
}

export function PlannerView({
  inputs,
  catalog,
  onChangeInputs,
  onSavePlan,
  vaultLocked,
  onRequestVaultAction,
  savingCropId,
  onOpenLab,
  onAskAi,
}: PlannerViewProps) {
  const { t } = useI18n();
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'match' | 'roi' | 'profit' | 'cost'>('match');
  const allRecommendations = useMemo(
    () => computeRecommendations(inputs, catalog),
    [inputs, catalog],
  );
  const recommendations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = q
      ? allRecommendations.filter(
          (item) =>
            item.name.toLowerCase().includes(q) ||
            item.highlight.toLowerCase().includes(q) ||
            item.id.toLowerCase().includes(q) ||
            item.risk.toLowerCase().includes(q),
        )
      : allRecommendations;
    const sorted = [...filtered];
    if (sortBy === 'roi') sorted.sort((a, b) => b.roi - a.roi || b.matchScore - a.matchScore);
    else if (sortBy === 'profit') sorted.sort((a, b) => b.netProfit - a.netProfit);
    else if (sortBy === 'cost') sorted.sort((a, b) => a.totalCost - b.totalCost);
    return sorted;
  }, [allRecommendations, searchQuery, sortBy]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const catalogCounts = useMemo(() => {
    const active = catalog.filter((x) => x.active !== false);
    const crops = active.filter((x) => x.type === 'crop').length;
    const ventures = active.filter((x) => x.type === 'venture').length;
    return { all: active.length, crops, ventures };
  }, [catalog]);

  const FOCUS_TABS: { id: FocusMode; label: string }[] = [
    { id: 'all', label: `${t.allOptions} (${catalogCounts.all})` },
    { id: 'crop', label: `${t.cropsOnly} (${catalogCounts.crops})` },
    { id: 'venture', label: `${t.agriVentures} (${catalogCounts.ventures})` },
  ];

  const effectiveCompareIds = useMemo(() => {
    const valid = selectedIds.filter((id) => recommendations.some((r) => r.id === id));
    if (valid.length >= 2) return valid;
    return recommendations.slice(0, Math.min(3, recommendations.length)).map((r) => r.id);
  }, [selectedIds, recommendations]);

  const compareItems = useMemo(
    () => recommendations.filter((r) => effectiveCompareIds.includes(r.id)),
    [recommendations, effectiveCompareIds],
  );

  function toggleCompare(id: string) {
    const isIncluded = effectiveCompareIds.includes(id);
    if (isIncluded) {
      if (effectiveCompareIds.length <= 2) return;
      setSelectedIds(effectiveCompareIds.filter((x) => x !== id));
    } else {
      if (effectiveCompareIds.length >= 4) return;
      setSelectedIds([...effectiveCompareIds, id]);
    }
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#13261B] dark:text-white md:text-3xl">
            {t.plannerTitle}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{t.plannerSubtitle}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenLab}
            className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-amber-300/80 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-950 transition hover:bg-amber-100 dark:border-[#E8A838]/35 dark:bg-[#E8A838]/12 dark:text-[#F6D38A]"
          >
            <FlaskConical className="h-3.5 w-3.5" />
            {t.openLab}
          </button>
          <button
            type="button"
            onClick={onRequestVaultAction}
            className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#DDE3D8] bg-white px-3.5 py-2 text-xs font-semibold text-[#13261B] transition hover:bg-slate-50 dark:border-[#24382E] dark:bg-[#131F19] dark:text-white dark:hover:bg-[#192921]"
          >
            {vaultLocked ? <Unlock className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
            {vaultLocked ? t.unlockFigures : t.lockFigures}
          </button>
          <button
            type="button"
            onClick={() => {
              onChangeInputs(DEFAULT_PLANNER_INPUTS);
              setSelectedIds([]);
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#DDE3D8] bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-[#24382E] dark:bg-[#131F19] dark:text-slate-300 dark:hover:bg-[#192921]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {t.reset}
          </button>
        </div>
      </div>

      {/* Input panel */}
      <div className="glass-panel space-y-6 rounded-2xl p-6">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          <div>
            <label
              htmlFor="sim-state"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400"
            >
              {t.stateRegion}
            </label>
            <LiquidSelect
              id="sim-state"
              value={inputs.state}
              onChange={(e) => onChangeInputs({ ...inputs, state: e.target.value })}
              className="h-11 w-full rounded-lg border border-[#DDE3D8] bg-[#F5F6F2] px-3 text-sm text-[#13261B] focus:border-emerald-700 focus:outline-none dark:border-[#24382E] dark:bg-[#192921] dark:text-white dark:focus:border-[#34D399]"
            >
              {INDIAN_STATES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </LiquidSelect>
          </div>

          <div>
            <label
              htmlFor="sim-soil"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400"
            >
              {t.soilType}
            </label>
            <LiquidSelect
              id="sim-soil"
              value={inputs.soil}
              onChange={(e) => onChangeInputs({ ...inputs, soil: e.target.value })}
              className="h-11 w-full rounded-lg border border-[#DDE3D8] bg-[#F5F6F2] px-3 text-sm text-[#13261B] focus:border-emerald-700 focus:outline-none dark:border-[#24382E] dark:bg-[#192921] dark:text-white dark:focus:border-[#34D399]"
            >
              {SOIL_TYPES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </LiquidSelect>
          </div>

          <div>
            <label
              htmlFor="sim-water"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400"
            >
              {t.waterSource}
            </label>
            <LiquidSelect
              id="sim-water"
              value={inputs.water}
              onChange={(e) => onChangeInputs({ ...inputs, water: e.target.value })}
              className="h-11 w-full rounded-lg border border-[#DDE3D8] bg-[#F5F6F2] px-3 text-sm text-[#13261B] focus:border-emerald-700 focus:outline-none dark:border-[#24382E] dark:bg-[#192921] dark:text-white dark:focus:border-[#34D399]"
            >
              {WATER_SOURCES.map((w) => (
                <option key={w} value={w}>
                  {w}
                </option>
              ))}
            </LiquidSelect>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="sim-acres"
                className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400"
              >
                {t.landSize}
              </label>
              <span className="font-mono text-xs font-semibold tabular-nums text-emerald-700 dark:text-[#34D399]">
                {inputs.acres.toFixed(2)} ac
              </span>
            </div>
            <div className="flex items-center gap-2">
              <input
                id="sim-acres"
                type="number"
                min={0.1}
                max={2000}
                step={0.1}
                value={inputs.area ?? inputs.acres}
                onChange={(e) => {
                  const n = Number(e.target.value);
                  if (Number.isFinite(n) && n > 0) {
                    const unit = inputs.areaUnit ?? 'acre';
                    const converted = Math.max(0.5, Math.min(25, convertToAcres(n, unit)));
                    onChangeInputs({ ...inputs, area: n, areaUnit: unit, acres: converted });
                  }
                }}
                className="h-10 min-w-0 flex-1 rounded-lg border border-[#DDE3D8] bg-[#F5F6F2] px-2.5 text-center font-mono text-sm font-semibold tabular-nums text-[#13261B] focus:border-emerald-700 focus:outline-none dark:border-[#24382E] dark:bg-[#192921] dark:text-white dark:focus:border-[#34D399]"
              />
              <LiquidSelect
                value={inputs.areaUnit ?? 'acre'}
                onChange={(e) => {
                  const unit = e.target.value as LandUnit;
                  const areaVal = inputs.area ?? inputs.acres;
                  const converted = Math.max(0.5, Math.min(25, convertToAcres(areaVal, unit)));
                  onChangeInputs({ ...inputs, area: areaVal, areaUnit: unit, acres: converted });
                }}
                aria-label="Land unit"
                className="h-10 w-28 shrink-0 rounded-lg border border-[#DDE3D8] bg-[#F5F6F2] px-2 text-xs font-semibold text-[#13261B] focus:border-emerald-700 focus:outline-none dark:border-[#24382E] dark:bg-[#192921] dark:text-white dark:focus:border-[#34D399]"
              >
                {LAND_UNITS.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.label}
                  </option>
                ))}
              </LiquidSelect>
              <LiquidSelect
                value={inputs.season ?? 'Kharif'}
                onChange={(e) =>
                  onChangeInputs({ ...inputs, season: e.target.value as FarmSeason })
                }
                aria-label="Crop season"
                className="h-10 w-28 shrink-0 rounded-lg border border-[#DDE3D8] bg-[#F5F6F2] px-2 text-xs font-semibold text-[#13261B] focus:border-emerald-700 focus:outline-none dark:border-[#24382E] dark:bg-[#192921] dark:text-white dark:focus:border-[#34D399]"
              >
                <option value="Kharif">Kharif</option>
                <option value="Rabi">Rabi</option>
                <option value="Zaid">Zaid</option>
                <option value="Year-Round">Year-Round</option>
              </LiquidSelect>
            </div>
          </div>

          <div className="md:col-span-2">
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="sim-budget"
                className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400"
              >
                {t.budgetInr}
              </label>
              <span className="font-mono text-xs font-semibold tabular-nums text-amber-700 dark:text-[#E8A838]">
                {formatINR(inputs.budget)}
              </span>
            </div>
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <input
                id="sim-budget"
                type="number"
                min={25000}
                max={2000000}
                step={5000}
                value={inputs.budget}
                onChange={(e) => {
                  const n = parseInt(e.target.value, 10);
                  if (Number.isFinite(n)) {
                    onChangeInputs({ ...inputs, budget: Math.max(25000, Math.min(2000000, n)) });
                  }
                }}
                className="h-10 flex-1 rounded-lg border border-[#DDE3D8] bg-[#F5F6F2] px-3 font-mono text-sm font-semibold tabular-nums text-[#13261B] focus:border-emerald-700 focus:outline-none dark:border-[#24382E] dark:bg-[#192921] dark:text-white dark:focus:border-[#34D399]"
              />
              <div className="flex flex-wrap gap-1.5">
                {BUDGET_PRESETS.map((preset) => {
                  const active = inputs.budget === preset;
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => onChangeInputs({ ...inputs, budget: preset })}
                      className={`h-10 cursor-pointer whitespace-nowrap rounded-lg border px-3 font-mono text-xs font-medium tabular-nums transition-colors ${
                        active
                          ? 'border-emerald-700 bg-emerald-700 text-white dark:border-[#34D399] dark:bg-[#34D399] dark:text-[#0C1410]'
                          : 'border-[#DDE3D8] bg-white text-slate-700 hover:bg-slate-50 dark:border-[#24382E] dark:bg-[#192921] dark:text-slate-300 dark:hover:bg-[#22382D]'
                      }`}
                    >
                      {formatCompactINR(preset)}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 border-t border-[#DDE3D8] pt-4 dark:border-[#24382E] sm:flex-row sm:items-center">
          <div className="inline-flex items-center gap-1 self-start rounded-lg bg-[#F5F6F2] p-1 dark:bg-[#192921]">
            {FOCUS_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => onChangeInputs({ ...inputs, focus: tab.id })}
                className={`cursor-pointer whitespace-nowrap rounded-md px-3.5 py-2 text-xs font-semibold transition-colors ${
                  inputs.focus === tab.id
                    ? 'bg-white text-[#13261B] shadow-xs dark:bg-[#0C1410] dark:text-white'
                    : 'text-slate-600 hover:text-[#13261B] dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() =>
              onAskAi(
                `I have ${inputs.acres} acres in ${inputs.state} with ${inputs.soil}, ${inputs.water}, and a budget of ${formatINR(inputs.budget)}. Which of my top matches is safest and most profitable right now?`,
              )
            }
            className="inline-flex cursor-pointer items-center gap-1.5 self-start text-xs font-semibold text-amber-700 hover:underline dark:text-[#E8A838] sm:self-auto"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Ask AI about this setup
          </button>
        </div>
      </div>

      {/* Vault locked gate */}
      {vaultLocked ? (
        <div className="flex flex-col justify-between gap-6 rounded-xl border border-[#24382E] bg-[#13261B] p-8 text-white dark:bg-[#192921] sm:flex-row sm:items-center">
          <div className="space-y-1.5">
            <h3 className="font-display text-xl font-bold">Farm Vault Locked</h3>
            <p className="text-sm text-emerald-100/80">
              Your profit projections and comparison chart are hidden behind your SHA-256 PIN lock.
            </p>
          </div>
          <button
            type="button"
            onClick={onRequestVaultAction}
            className="inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#E8A838] px-5 py-2.5 text-sm font-semibold text-[#0C1410] transition hover:bg-[#f0b74d]"
          >
            <Unlock className="h-4 w-4" />
            {t.unlockFigures}
          </button>
        </div>
      ) : (
        <>
          <div className="glass-panel flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
              <span className="font-semibold text-[#13261B] dark:text-white">
                Showing {recommendations.length} of {allRecommendations.length}
              </span>
              <span>
                pan-India {inputs.focus === 'crop' ? 'crops' : inputs.focus === 'venture' ? 'agri-ventures' : 'crops & agri-ventures'}
              </span>
              <span className="text-slate-400">·</span>
              <span className="text-amber-700 dark:text-[#E8A838]">
                Sample projections (not guaranteed)
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <label className="glass-sub flex h-9 min-w-[180px] flex-1 items-center gap-2 rounded-xl px-3 sm:flex-none">
                <Search className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search rice, mango, fish..."
                  className="w-full bg-transparent text-xs text-[#13261B] placeholder:text-slate-500 focus:outline-none dark:text-white dark:placeholder:text-slate-400"
                />
              </label>
              <LiquidSelect
                aria-label="Sort crops and ventures"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'match' | 'roi' | 'profit' | 'cost')}
                className="glass-sub h-9 rounded-xl px-2.5 text-xs font-semibold text-[#13261B] focus:outline-none dark:text-white"
              >
                <option value="match">Sort: Best Match</option>
                <option value="roi">Sort: Highest ROI %</option>
                <option value="profit">Sort: Highest Profit</option>
                <option value="cost">Sort: Lowest Cost</option>
              </LiquidSelect>
            </div>
          </div>

          {recommendations.length === 0 ? (
            <div className="glass-panel rounded-2xl p-10 text-center">
              <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                No crops or ventures match &ldquo;{searchQuery}&rdquo;.
              </p>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="glass-sub mt-3 cursor-pointer rounded-lg px-3.5 py-2 text-xs font-semibold text-[#13261B] dark:text-white"
              >
                Clear search
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {recommendations.map((item, idx) => {
                const isSelected = effectiveCompareIds.includes(item.id);
                const isSaving = savingCropId === item.id;
                return (
                  <article
                    key={item.id}
                    className={`glass-panel glass-hover flex flex-col justify-between gap-5 rounded-2xl p-6 ${
                    isSelected
                      ? 'ring-2 ring-emerald-700/70 dark:ring-[#34D399]/70'
                      : ''
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
                      <span className="truncate">
                        {idx === 0 ? 'Top match · ' : ''}
                        {item.type === 'crop' ? 'Crop' : 'Agri-venture'} · {item.risk} risk
                      </span>
                      <span className="whitespace-nowrap font-mono font-semibold tabular-nums text-emerald-700 dark:text-[#34D399]">
                        {item.matchScore}% match
                      </span>
                    </div>

                    <div className="flex items-start gap-3.5">
                      <CropAvatar name={item.name} size="lg" />
                      <div className="min-w-0">
                        <h3 className="font-display text-lg font-bold text-[#13261B] dark:text-white">
                          {item.name}
                        </h3>
                        <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                          {item.highlight}
                        </p>
                      </div>
                    </div>

                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {item.scaleLabel} · Payback {item.payback} · Sustainability {item.sustainability}/5
                    </p>

                    <div className="grid grid-cols-2 gap-4 border-y border-[#DDE3D8] py-4 dark:border-[#24382E] sm:grid-cols-4">
                      <div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{t.investment}</p>
                        <p className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[#13261B] dark:text-white">
                          {formatINR(item.investment)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{t.expenses}</p>
                        <p className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-amber-700 dark:text-[#E8A838]">
                          {formatINR(item.expenses)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{t.revenue}</p>
                        <p className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-slate-700 dark:text-slate-200">
                          {formatINR(item.revenue)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{t.netProfit}</p>
                        <p className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-emerald-700 dark:text-[#34D399]">
                          {formatINR(item.netProfit)}
                        </p>
                      </div>
                    </div>

                    {(() => {
                      const info = getCropMaterialsAndSourcing(item);
                      return (
                        <details className="glass-sub rounded-xl px-3 py-2 text-xs">
                          <summary className="cursor-pointer select-none font-semibold text-emerald-800 dark:text-[#34D399]">
                            Materials, Tools &amp; Low-Budget Sourcing
                          </summary>
                          <div className="mt-2 space-y-2 border-t border-[#10241B]/10 pt-2 dark:border-white/10">
                            <div>
                              <span className="font-bold text-[#10241B] dark:text-white">Materials: </span>
                              <span className="text-slate-600 dark:text-slate-300">{info.materials.join(', ')}</span>
                            </div>
                            <div>
                              <span className="font-bold text-[#10241B] dark:text-white">Tools: </span>
                              <span className="text-slate-600 dark:text-slate-300">{info.tools.join(', ')}</span>
                            </div>
                            <div>
                              <span className="font-bold text-amber-700 dark:text-amber-300">Low-Budget Tip: </span>
                              <span className="text-slate-600 dark:text-slate-300">{info.lowBudgetTip}</span>
                            </div>
                            <div>
                              <span className="font-bold text-emerald-700 dark:text-[#34D399]">Cheapest Source: </span>
                              <span className="text-slate-600 dark:text-slate-300">{info.cheapestSource}</span>
                            </div>
                          </div>
                        </details>
                      );
                    })()}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-baseline gap-2">
                      <span className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        ROI
                      </span>
                      <span className="font-mono text-xl font-bold tabular-nums text-[#13261B] dark:text-white">
                        {item.roi}%
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleCompare(item.id)}
                        className={`cursor-pointer whitespace-nowrap rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors ${
                          isSelected
                            ? 'border-[#13261B] bg-[#13261B] text-white dark:border-[#E8A838] dark:bg-[#E8A838] dark:text-[#0C1410]'
                            : 'border-[#DDE3D8] bg-white text-slate-700 hover:bg-slate-50 dark:border-[#24382E] dark:bg-[#192921] dark:text-slate-200 dark:hover:bg-[#22382D]'
                        }`}
                      >
                        {isSelected ? t.comparing : t.compare}
                      </button>
                      <button
                        type="button"
                        disabled={isSaving}
                        onClick={() => void onSavePlan(item)}
                        className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-60 dark:bg-[#34D399] dark:text-[#0C1410] dark:hover:bg-[#5ce0b0]"
                      >
                        <BookmarkPlus className="h-3.5 w-3.5" />
                        {isSaving ? 'Saving...' : t.savePlan}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
            </div>
          )}

          {compareItems.length >= 2 && <ComparisonChart items={compareItems} />}
        </>
      )}
    </section>
  );
}
