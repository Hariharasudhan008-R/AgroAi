import { useMemo, useState } from 'react';
import {
  AlertCircle,
  ExternalLink,
  Landmark,
  SlidersHorizontal,
  Sparkles,
  Sprout,
  TrendingUp,
} from 'lucide-react';
import { formatCompactINR, formatINR } from '../data/agriOptions';
import { INTERCROPPING_TIPS } from '../data/sampleSubsidies';
import { useI18n } from '../lib/i18n';
import { CropAvatar } from './CropAvatar';
import type { AgriOption, PlannerInputs, SubsidyRecord } from '../types';
import { LiquidSelect } from './LiquidSelect';

interface CompareForecastViewProps {
  catalog: AgriOption[];
  subsidies: SubsidyRecord[];
  usingSampleSubsidies: boolean;
  plannerInputs: PlannerInputs;
  masked: boolean;
  onOpenPlanner: () => void;
  onAskAi: (prompt: string) => void;
}

const CHART_COLORS = ['#10B981', '#F59E0B', '#0EA5E9'];

export function CompareForecastView({
  catalog,
  subsidies,
  usingSampleSubsidies,
  plannerInputs,
  masked,
  onOpenPlanner,
  onAskAi,
}: CompareForecastViewProps) {
  const { t } = useI18n();
  const activeModels = useMemo(() => catalog.filter((x) => x.active !== false), [catalog]);

  const [selectedIds, setSelectedIds] = useState<string[]>(() => {
    const defaults = activeModels.slice(0, 3).map((x) => x.id);
    return defaults;
  });

  const acres = Math.max(0.5, Number(plannerInputs.acres) || 2);

  function updateSlot(slotIdx: number, id: string) {
    setSelectedIds((prev) => {
      const next = [...prev];
      next[slotIdx] = id;
      return next;
    });
  }

  const compared = useMemo(() => {
    return selectedIds
      .map((id) => activeModels.find((m) => m.id === id))
      .filter((m): m is AgriOption => Boolean(m))
      .map((item, idx) => {
        const units = item.type === 'crop' ? acres : 1;
        const capex = Math.round(item.baseInvestmentPerUnit * units);
        const opex = Math.round(item.baseExpensePerUnit * units);
        const revenue = Math.round(item.baseRevenuePerUnit * units);
        const year1Profit = revenue - capex - opex;
        // Year 2 & 3 assume 60% of initial setup capex is already paid (crops keep 80% annual seed/prep; ventures keep 25% maintenance capex)
        const recurringCapexRatio = item.type === 'crop' ? 0.55 : 0.25;
        const annualSteadyProfit = Math.round(revenue - opex - capex * recurringCapexRatio);
        const cumY1 = year1Profit;
        const cumY2 = cumY1 + annualSteadyProfit;
        const cumY3 = cumY2 + Math.round(annualSteadyProfit * 1.05);
        const totalCostY1 = capex + opex;
        const roi = totalCostY1 > 0 ? Math.round((year1Profit / totalCostY1) * 100) : 0;

        // Simple suitability score matching current planner inputs
        let score = 60;
        if (item.soils.includes(plannerInputs.soil)) score += 14;
        else score -= 10;
        if (item.waters.includes(plannerInputs.water)) score += 13;
        else score -= 12;
        if (item.states.includes(plannerInputs.state)) score += 8;
        if (totalCostY1 <= plannerInputs.budget) score += 5;
        else score -= 14;
        const suitability = Math.max(25, Math.min(99, score));

        const matchedSubsidies = subsidies.filter(
          (s) => s.cropId === 'ALL' || s.cropId.toLowerCase() === item.id.toLowerCase(),
        );
        const intercrop = INTERCROPPING_TIPS[item.id] ?? INTERCROPPING_TIPS.default;

        return {
          item,
          color: CHART_COLORS[idx % CHART_COLORS.length],
          scaleLabel: item.type === 'crop' ? `${acres} ac` : '1 Unit',
          capex,
          opex,
          revenue,
          year1Profit,
          cumY1,
          cumY2,
          cumY3,
          roi,
          suitability,
          matchedSubsidies,
          intercrop,
        };
      });
  }, [selectedIds, activeModels, acres, plannerInputs, subsidies]);

  const fmt = (val: number) => (masked ? '₹••••' : formatINR(val));
  const fmtC = (val: number) => (masked ? '••••' : formatCompactINR(val));

  // 3-Year SVG Chart geometry
  const W = 720;
  const H = 230;
  const padX = 56;
  const padY = 28;
  const allVals = compared.flatMap((c) => [0, c.cumY1, c.cumY2, c.cumY3]);
  const minVal = Math.min(0, ...allVals);
  const maxVal = Math.max(50000, ...allVals);
  const span = Math.max(1, maxVal - minVal);
  const xAt = (yrIdx: number) => padX + (yrIdx / 3) * (W - padX * 2);
  const yAt = (v: number) => padY + (H - padY * 2) - ((v - minVal) / span) * (H - padY * 2);

  const inputCls =
    'glass-sub h-10 w-full rounded-xl px-3 text-xs font-semibold text-[#10241B] focus:outline-none dark:text-white';

  return (
    <section className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#10241B] dark:text-white md:text-3xl">
            {t.compareTitle}
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
            {t.compareSubtitle}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onOpenPlanner}
            className="glass-sub glass-sheen inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-[#10241B] dark:text-white"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Change Land / Soil ({acres} ac)
          </button>
          <button
            type="button"
            onClick={() =>
              onAskAi(
                `Compare ${compared.map((c) => c.item.name).join(' vs ')} for ${acres} acres in ${plannerInputs.state} (${plannerInputs.soil}, ${plannerInputs.water}, budget ₹${plannerInputs.budget}). Highlight best intercropping and subsidy strategy.`,
              )
            }
            className="glass-ai-btn glass-sheen inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Ask AI Comparison
          </button>
        </div>
      </div>

      {/* Slot Pickers */}
      <div className="glass-panel grid grid-cols-1 gap-3 rounded-2xl p-4 sm:grid-cols-3">
        {[0, 1, 2].map((slot) => (
          <div key={slot}>
            <label className="mb-1 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: CHART_COLORS[slot] }}
              />
              Option {slot + 1}
            </label>
            <LiquidSelect
              value={selectedIds[slot] ?? ''}
              onChange={(e) => updateSlot(slot, e.target.value)}
              className={inputCls}
            >
              {activeModels.map((m) => (
                <option
                  key={m.id}
                  value={m.id}
                  className="bg-white text-slate-900 dark:bg-[#0c1914] dark:text-white"
                >
                  {m.name} ({m.type === 'crop' ? 'Crop' : 'Venture'})
                </option>
              ))}
            </LiquidSelect>
          </div>
        ))}
      </div>

      {/* 3-Year Cumulative Profit Forecast Chart */}
      <div className="glass-panel rounded-3xl p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-[#34D399]">
              <TrendingUp className="h-3.5 w-3.5" />
              3-Year Cumulative Profit Forecast
            </p>
            <h2 className="mt-1 font-display text-lg font-bold text-[#10241B] dark:text-white">
              Multi-Year Net Return Projection (Estimates Only)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Assumes Year 1 pays full setup capex, while Years 2–3 reuse core infrastructure and
              reflect steady recurring costs. Not guaranteed profit.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 text-xs font-medium">
            {compared.map((c) => (
              <span key={c.item.id} className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: c.color }} />
                {c.item.name.slice(0, 18)}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="h-60 w-full min-w-[500px]"
            role="img"
            aria-label="3-year cumulative profit forecast chart"
          >
            {[0, 0.33, 0.66, 1].map((tStep) => {
              const v = minVal + span * (1 - tStep);
              const y = yAt(v);
              return (
                <g key={tStep}>
                  <line
                    x1={padX}
                    y1={y}
                    x2={W - padX}
                    y2={y}
                    stroke="currentColor"
                    strokeOpacity="0.12"
                    strokeDasharray="4 4"
                  />
                  <text
                    x={padX - 8}
                    y={y + 4}
                    textAnchor="end"
                    fontSize="10"
                    className="fill-slate-500 dark:fill-slate-400"
                  >
                    {fmtC(Math.round(v))}
                  </text>
                </g>
              );
            })}

            {['Start', 'Year 1', 'Year 2', 'Year 3'].map((lbl, idx) => (
              <text
                key={lbl}
                x={xAt(idx)}
                y={H - 6}
                textAnchor="middle"
                fontSize="11"
                fontWeight="600"
                className="fill-slate-600 dark:fill-slate-300"
              >
                {lbl}
              </text>
            ))}

            {compared.map((c) => {
              const pts = [0, c.cumY1, c.cumY2, c.cumY3];
              const d = pts
                .map((v, i) => `${i === 0 ? 'M' : 'L'} ${xAt(i).toFixed(1)} ${yAt(v).toFixed(1)}`)
                .join(' ');
              return (
                <g key={c.item.id}>
                  <path d={d} fill="none" stroke={c.color} strokeWidth="3" strokeLinecap="round" />
                  {pts.map((v, i) => (
                    <circle
                      key={i}
                      cx={xAt(i)}
                      cy={yAt(v)}
                      r={i === 0 ? 3 : 5}
                      fill={c.color}
                      stroke="#fff"
                      strokeWidth="1.8"
                    />
                  ))}
                  <text
                    x={xAt(3)}
                    y={Math.max(14, yAt(c.cumY3) - 10)}
                    textAnchor="end"
                    fontSize="10.5"
                    fontWeight="700"
                    fill={c.color}
                  >
                    {fmtC(c.cumY3)}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Side-by-Side Comparison Cards */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {compared.map((c) => (
          <div
            key={c.item.id}
            className="glass-panel flex flex-col justify-between rounded-2xl p-5"
          >
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex min-w-0 items-start gap-3">
                  <CropAvatar name={c.item.name} size="md" />
                  <div className="min-w-0">
                    <span
                      className="inline-block h-1.5 w-8 rounded-full"
                      style={{ backgroundColor: c.color }}
                    />
                    <h3 className="mt-1 font-display text-lg font-bold leading-snug text-[#10241B] dark:text-white">
                      {c.item.name}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {c.item.type === 'crop' ? 'Crop' : 'Agri-Business'} · {c.scaleLabel} ·{' '}
                      {c.item.payback}
                    </p>
                  </div>
                </div>
                <span className="glass-sub shrink-0 rounded-xl px-2.5 py-1 font-mono text-xs font-bold text-emerald-700 dark:text-[#34D399]">
                  {c.suitability}% fit
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="glass-sub rounded-xl p-2.5">
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">Investment</p>
                  <p className="font-mono font-semibold text-[#10241B] dark:text-white">
                    {fmt(c.capex)}
                  </p>
                </div>
                <div className="glass-sub rounded-xl p-2.5">
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">Year 1 Profit</p>
                  <p
                    className={`font-mono font-bold ${
                      c.year1Profit >= 0
                        ? 'text-emerald-700 dark:text-[#34D399]'
                        : 'text-rose-700 dark:text-rose-400'
                    }`}
                  >
                    {fmt(c.year1Profit)}
                  </p>
                </div>
                <div className="glass-sub rounded-xl p-2.5">
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">ROI / Risk</p>
                  <p className="font-mono font-semibold text-amber-700 dark:text-[#E8A838]">
                    {c.roi}% · {c.item.risk}
                  </p>
                </div>
                <div className="glass-sub rounded-xl p-2.5">
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">3-Yr Total</p>
                  <p className="font-mono font-bold text-sky-700 dark:text-sky-300">
                    {fmtC(c.cumY3)}
                  </p>
                </div>
              </div>

              {/* Intercropping Suggestion */}
              <div className="glass-sub rounded-xl p-3">
                <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-[#34D399]">
                  <Sprout className="h-3.5 w-3.5" />
                  Intercropping / Synergy Tip
                </p>
                <p className="mt-1 text-xs font-semibold text-[#10241B] dark:text-white">
                  Pair with: {c.intercrop.pair}
                </p>
                <p className="mt-0.5 text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
                  {c.intercrop.benefit}
                </p>
              </div>

              {/* Subsidy Mapping */}
              <div className="space-y-1.5">
                <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-amber-700 dark:text-[#E8A838]">
                  <Landmark className="h-3.5 w-3.5" />
                  Eligible Subsidies ({c.matchedSubsidies.length})
                </p>
                <div className="space-y-1.5">
                  {c.matchedSubsidies.slice(0, 3).map((sub) => (
                    <div
                      key={sub.id}
                      className="glass-sub flex items-start justify-between gap-2 rounded-xl px-3 py-2 text-[11px]"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-[#10241B] dark:text-white">{sub.name}</p>
                        <p className="line-clamp-2 text-slate-600 dark:text-slate-300">
                          {sub.benefit}
                        </p>
                      </div>
                      {sub.portalUrl && (
                        <a
                          href={sub.portalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Open ${sub.name}`}
                          className="shrink-0 p-1 text-emerald-700 dark:text-[#34D399]"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {usingSampleSubsidies && (
        <div className="flex items-center gap-2 rounded-xl border border-amber-300/60 bg-amber-50/80 px-4 py-2.5 text-xs text-amber-950 dark:border-[#E8A838]/30 dark:bg-[#E8A838]/10 dark:text-[#F6D38A]">
          <AlertCircle className="h-4 w-4 shrink-0" />
          Subsidy mappings shown are reference examples. Admins can customize live schemes in Admin
          Panel → Subsidies.
        </div>
      )}
    </section>
  );
}
