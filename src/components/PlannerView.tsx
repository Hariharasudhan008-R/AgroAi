import { useMemo, useState } from 'react';
import { BookmarkPlus, Lock, RotateCcw, Unlock } from 'lucide-react';
import {
  BUDGET_PRESETS,
  computeRecommendations,
  DEFAULT_PLANNER_INPUTS,
  formatCompactINR,
  formatINR,
  INDIAN_STATES,
  SOIL_TYPES,
  WATER_SOURCES,
} from '../data/agriOptions';
import { ComparisonChart } from './ComparisonChart';
import type { AgriOption, CropRecommendation, FocusMode, PlannerInputs } from '../types';

interface PlannerViewProps {
  inputs: PlannerInputs;
  catalog: AgriOption[];
  onChangeInputs: (next: PlannerInputs) => void;
  onSavePlan: (rec: CropRecommendation) => Promise<void>;
  vaultLocked: boolean;
  onRequestVaultAction: () => void;
  savingCropId: string | null;
}

const FOCUS_TABS: { id: FocusMode; label: string }[] = [
  { id: 'all', label: 'All Options' },
  { id: 'crop', label: 'Crops Only' },
  { id: 'venture', label: 'Agri-Ventures' },
];

export function PlannerView({
  inputs,
  catalog,
  onChangeInputs,
  onSavePlan,
  vaultLocked,
  onRequestVaultAction,
  savingCropId,
}: PlannerViewProps) {
  const recommendations = useMemo(() => computeRecommendations(inputs, catalog), [inputs, catalog]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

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
    <section className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500">Profit Simulator</p>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
            Agri-Business Planner
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Adjust land, soil, water, and budget to rank the four strongest options in Indian rupees.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onRequestVaultAction}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold transition-colors whitespace-nowrap"
          >
            {vaultLocked ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
            {vaultLocked ? 'Unlock Figures' : 'Lock Figures'}
          </button>
          <button
            type="button"
            onClick={() => {
              onChangeInputs(DEFAULT_PLANNER_INPUTS);
              setSelectedIds([]);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* Input panel */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <div>
            <label htmlFor="sim-state" className="block text-xs font-semibold text-slate-700 mb-1.5">
              State / Region
            </label>
            <select
              id="sim-state"
              value={inputs.state}
              onChange={(e) => onChangeInputs({ ...inputs, state: e.target.value })}
              className="w-full h-11 px-3 rounded-lg border border-slate-300 bg-[#F7F9F7] text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#14532D]/20 focus:border-[#14532D]"
            >
              {INDIAN_STATES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="sim-soil" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Soil Type
            </label>
            <select
              id="sim-soil"
              value={inputs.soil}
              onChange={(e) => onChangeInputs({ ...inputs, soil: e.target.value })}
              className="w-full h-11 px-3 rounded-lg border border-slate-300 bg-[#F7F9F7] text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#14532D]/20 focus:border-[#14532D]"
            >
              {SOIL_TYPES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="sim-water" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Water Availability
            </label>
            <select
              id="sim-water"
              value={inputs.water}
              onChange={(e) => onChangeInputs({ ...inputs, water: e.target.value })}
              className="w-full h-11 px-3 rounded-lg border border-slate-300 bg-[#F7F9F7] text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#14532D]/20 focus:border-[#14532D]"
            >
              {WATER_SOURCES.map((w) => (
                <option key={w} value={w}>
                  {w}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="sim-acres" className="text-xs font-semibold text-slate-700">
                Land Size (Acres)
              </label>
              <span className="font-mono tabular-nums text-xs font-semibold text-[#14532D]">
                {inputs.acres.toFixed(1)} acres
              </span>
            </div>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min={0.5}
                max={25}
                step={0.5}
                value={inputs.acres}
                onChange={(e) =>
                  onChangeInputs({ ...inputs, acres: Math.max(0.5, Math.min(25, Number(e.target.value))) })
                }
                aria-label="Adjust land size in acres"
                className="flex-1 accent-[#14532D] cursor-pointer"
              />
              <input
                id="sim-acres"
                type="number"
                min={0.5}
                max={25}
                step={0.5}
                value={inputs.acres}
                onChange={(e) => {
                  const n = Number(e.target.value);
                  if (Number.isFinite(n)) {
                    onChangeInputs({ ...inputs, acres: Math.max(0.5, Math.min(25, n)) });
                  }
                }}
                className="w-20 h-10 px-2.5 rounded-lg border border-slate-300 bg-[#F7F9F7] text-center font-mono tabular-nums text-sm font-semibold text-slate-900 focus:outline-none focus:border-[#14532D]"
              />
            </div>
          </div>

          <div className="md:col-span-2">
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="sim-budget" className="text-xs font-semibold text-slate-700">
                Available Budget (INR)
              </label>
              <span className="font-mono tabular-nums text-xs font-semibold text-[#B45309]">
                {formatINR(inputs.budget)}
              </span>
            </div>
            <div className="flex flex-col sm:flex-row gap-2.5 sm:items-center">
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
                className="flex-1 h-10 px-3 rounded-lg border border-slate-300 bg-[#F7F9F7] font-mono tabular-nums text-sm font-semibold text-slate-900 focus:outline-none focus:border-[#14532D]"
              />
              <div className="flex flex-wrap gap-1.5">
                {BUDGET_PRESETS.map((preset) => {
                  const active = inputs.budget === preset;
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => onChangeInputs({ ...inputs, budget: preset })}
                      className={`h-10 px-3 rounded-lg text-xs font-mono tabular-nums font-medium border transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-[#14532D] border-[#14532D] text-white'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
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

        <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
            {FOCUS_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => onChangeInputs({ ...inputs, focus: tab.id })}
                className={`px-3.5 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                  inputs.focus === tab.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <p className="text-xs text-slate-500">
            Showing top 4 matches for {inputs.acres} acres · {inputs.soil} · {inputs.state}
          </p>
        </div>
      </div>

      {/* Vault locked gate */}
      {vaultLocked ? (
        <div className="bg-[#14532D] text-white rounded-xl p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <h3 className="text-xl font-bold">Farm Vault Locked</h3>
            <p className="text-sm text-emerald-100">
              Your profit projections and comparison chart are hidden behind your SHA-256 PIN lock.
            </p>
          </div>
          <button
            type="button"
            onClick={onRequestVaultAction}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-white text-[#14532D] hover:bg-emerald-50 text-sm font-semibold transition-colors whitespace-nowrap"
          >
            <Unlock className="w-4 h-4" />
            Unlock with PIN
          </button>
        </div>
      ) : (
        <>
          {/* 4 recommendation cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {recommendations.map((item, idx) => {
              const isSelected = effectiveCompareIds.includes(item.id);
              const isSaving = savingCropId === item.id;
              return (
                <article
                  key={item.id}
                  className={`bg-white rounded-xl p-6 border transition-colors flex flex-col justify-between gap-5 ${
                    isSelected ? 'border-[#14532D]' : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-3 text-xs text-slate-500">
                      <span className="truncate">
                        {idx === 0 ? 'Top recommendation · ' : ''}
                        {item.type === 'crop' ? 'Crop' : 'Agri-venture'} · {item.risk} risk
                      </span>
                      <span className="font-mono tabular-nums font-semibold text-[#15803D] whitespace-nowrap">
                        {item.matchScore}% match
                      </span>
                    </div>

                    <div>
                      <h3 className="text-lg font-bold text-slate-900">{item.name}</h3>
                      <p className="text-sm text-slate-600 mt-1 leading-relaxed">{item.highlight}</p>
                    </div>

                    <p className="text-xs text-slate-500">
                      {item.scaleLabel} · Payback {item.payback} · Sustainability {item.sustainability}/5
                    </p>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-y border-slate-100">
                      <div>
                        <p className="text-xs text-slate-500">Investment</p>
                        <p className="font-mono tabular-nums text-sm font-semibold text-slate-900 mt-0.5">
                          {formatINR(item.investment)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500">Expenses</p>
                        <p className="font-mono tabular-nums text-sm font-semibold text-[#B45309] mt-0.5">
                          {formatINR(item.expenses)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500">Revenue</p>
                        <p className="font-mono tabular-nums text-sm font-semibold text-slate-800 mt-0.5">
                          {formatINR(item.revenue)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500">Net Profit</p>
                        <p className="font-mono tabular-nums text-sm font-semibold text-[#15803D] mt-0.5">
                          {formatINR(item.netProfit)}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-baseline gap-2">
                      <span className="text-xs text-slate-500">ROI</span>
                      <span className="font-mono tabular-nums text-xl font-semibold text-slate-900">
                        {item.roi}%
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleCompare(item.id)}
                        className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap ${
                          isSelected
                            ? 'bg-slate-900 border-slate-900 text-white'
                            : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {isSelected ? 'Comparing' : 'Compare'}
                      </button>
                      <button
                        type="button"
                        disabled={isSaving}
                        onClick={() => void onSavePlan(item)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#14532D] hover:bg-[#166534] text-white text-xs font-semibold transition-colors disabled:opacity-60 whitespace-nowrap"
                      >
                        <BookmarkPlus className="w-3.5 h-3.5" />
                        {isSaving ? 'Saving...' : 'Save Plan'}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Comparison chart & table */}
          <ComparisonChart items={compareItems} />
        </>
      )}
    </section>
  );
}
