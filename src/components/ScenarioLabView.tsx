import { useMemo, useState } from 'react';
import { Calculator, IndianRupee, Percent, Sparkles, TrendingDown, TrendingUp } from 'lucide-react';
import { formatCompactINR, formatINR } from '../data/agriOptions';
import { useI18n } from '../lib/i18n';
import type { AgriOption } from '../types';
import { LiquidSelect } from './LiquidSelect';

interface ScenarioLabViewProps {
  catalog: AgriOption[];
  defaultAcres: number;
  masked: boolean;
  onAskAi: (question: string) => void;
}

export function ScenarioLabView({
  catalog,
  defaultAcres,
  masked,
  onAskAi,
}: ScenarioLabViewProps) {
  const { t } = useI18n();
  const activeModels = useMemo(() => catalog.filter((m) => m.active !== false), [catalog]);

  const [selectedId, setSelectedId] = useState<string>(activeModels[0]?.id ?? '');
  const [units, setUnits] = useState<number>(Math.max(1, Math.min(10, Math.round(defaultAcres))));
  const [subsidyPct, setSubsidyPct] = useState<number>(25);
  const [includePmKisan, setIncludePmKisan] = useState<boolean>(true);
  const [loanSharePct, setLoanSharePct] = useState<number>(60);
  const [interestRate, setInterestRate] = useState<number>(7);
  const [tenureYears, setTenureYears] = useState<number>(3);
  const [priceShiftPct, setPriceShiftPct] = useState<number>(0);
  const [yieldShiftPct, setYieldShiftPct] = useState<number>(0);
  const [costShiftPct, setCostShiftPct] = useState<number>(0);

  const selected =
    activeModels.find((item) => item.id === selectedId) ?? activeModels[0];

  const calc = useMemo(() => {
    if (!selected) return null;
    const baseInvestment = selected.baseInvestmentPerUnit * units;
    const baseExpense = selected.baseExpensePerUnit * units;
    const baseRevenue = selected.baseRevenuePerUnit * units;

    const subsidyAmount = Math.round((baseInvestment * subsidyPct) / 100);
    const netInvestment = Math.max(0, baseInvestment - subsidyAmount);
    const pmKisanBonus = includePmKisan ? 6000 : 0;

    const loanPrincipal = Math.round((netInvestment * loanSharePct) / 100);
    const monthlyRate = interestRate / 12 / 100;
    const totalMonths = tenureYears * 12;
    const monthlyEmi =
      loanPrincipal > 0 && monthlyRate > 0
        ? Math.round(
            (loanPrincipal * monthlyRate * Math.pow(1 + monthlyRate, totalMonths)) /
              (Math.pow(1 + monthlyRate, totalMonths) - 1),
          )
        : loanPrincipal > 0
          ? Math.round(loanPrincipal / totalMonths)
          : 0;
    const totalLoanRepay = monthlyEmi * totalMonths;
    const totalInterest = Math.max(0, totalLoanRepay - loanPrincipal);
    const yearlyInterest = tenureYears > 0 ? Math.round(totalInterest / tenureYears) : 0;

    const evalScenario = (priceDelta: number, yieldDelta: number, costDelta: number) => {
      const revenue =
        Math.round(baseRevenue * (1 + priceDelta / 100) * (1 + yieldDelta / 100)) + pmKisanBonus;
      const expense = Math.round(baseExpense * (1 + costDelta / 100));
      const profit = revenue - (netInvestment + expense + yearlyInterest);
      const capitalBase = Math.max(1, netInvestment + expense);
      const roi = Math.round((profit / capitalBase) * 100);
      return { revenue, expense, profit, roi };
    };

    const baseCase = evalScenario(priceShiftPct, yieldShiftPct, costShiftPct);
    const worstCase = evalScenario(priceShiftPct - 18, yieldShiftPct - 12, costShiftPct + 12);
    const bestCase = evalScenario(priceShiftPct + 20, yieldShiftPct + 10, costShiftPct - 5);
    const adjustedBaseRev = baseRevenue * (1 + yieldShiftPct / 100);
    const breakEvenDrop =
      adjustedBaseRev > 0
        ? Math.round(
            ((netInvestment + baseExpense * (1 + costShiftPct / 100) + yearlyInterest - pmKisanBonus) /
              adjustedBaseRev -
              1) *
              100,
          )
        : 0;
    const breakEvenPricePct =
      adjustedBaseRev > 0
        ? Math.round(
            ((netInvestment + baseExpense * (1 + costShiftPct / 100) + yearlyInterest - pmKisanBonus) /
              adjustedBaseRev) *
              100,
          )
        : 100;

    return {
      baseInvestment,
      baseExpense,
      baseRevenue,
      subsidyAmount,
      netInvestment,
      pmKisanBonus,
      loanPrincipal,
      monthlyEmi,
      totalInterest,
      yearlyInterest,
      baseCase,
      worstCase,
      bestCase,
      breakEvenDrop,
      breakEvenPricePct,
    };
  }, [
    selected,
    units,
    subsidyPct,
    includePmKisan,
    loanSharePct,
    interestRate,
    tenureYears,
    priceShiftPct,
    yieldShiftPct,
    costShiftPct,
  ]);

  const fmt = (val: number) => (masked ? '••••••' : formatINR(val));
  const fmtC = (val: number) => (masked ? '••••' : formatCompactINR(val));

  if (!selected || !calc) {
    return (
      <div className="rounded-xl border border-[#DDE3D8] bg-white p-8 text-center text-sm text-slate-500 dark:border-[#24382E] dark:bg-[#131F19] dark:text-slate-400">
        No active catalog models found right now. Please refresh the page.
      </div>
    );
  }

  const maxAbsProfit = Math.max(
    1,
    Math.abs(calc.worstCase.profit),
    Math.abs(calc.baseCase.profit),
    Math.abs(calc.bestCase.profit),
  );

  return (
    <div className="w-full min-w-0 max-w-full space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#13261B] dark:text-white md:text-3xl">
            {t.labTitle}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{t.labSubtitle}</p>
        </div>
        <button
          type="button"
          onClick={() =>
            onAskAi(
              `For ${selected.name} (${units} ${selected.type === 'crop' ? 'acres' : 'units'}) with ${subsidyPct}% subsidy and ${interestRate}% KCC loan over ${tenureYears} years, how can I reduce market price risk and maximize eligible subsidies?`,
            )
          }
          className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-amber-300/80 bg-amber-50 px-4 py-2 text-sm font-semibold text-amber-950 transition hover:bg-amber-100 dark:border-[#E8A838]/35 dark:bg-[#E8A838]/12 dark:text-[#F6D38A]"
        >
          <Sparkles className="h-4 w-4 text-amber-700 dark:text-[#E8A838]" />
          Explain this scenario
        </button>
      </div>

      {/* KPI Output Row */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="glass-panel rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <span>Net Subsidy Saved</span>
            <Percent className="h-4 w-4 text-emerald-700 dark:text-[#34D399]" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-emerald-700 dark:text-[#34D399]">
            {fmt(calc.subsidyAmount + calc.pmKisanBonus)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {subsidyPct}% capex{includePmKisan ? ' + PM-KISAN ₹6k' : ''}
          </p>
        </div>

        <div className="glass-panel rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <span>Monthly Loan EMI</span>
            <Calculator className="h-4 w-4 text-amber-700 dark:text-[#E8A838]" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#13261B] dark:text-white">
            {fmt(calc.monthlyEmi)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Principal {fmtC(calc.loanPrincipal)} · Interest {fmtC(calc.totalInterest)}
          </p>
        </div>

        <div className="glass-panel rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <span>Adjusted Net Profit</span>
            <IndianRupee className="h-4 w-4 text-emerald-700 dark:text-[#34D399]" />
          </div>
          <p
            className={`mt-2 font-mono text-2xl font-bold tabular-nums ${
              calc.baseCase.profit >= 0
                ? 'text-emerald-700 dark:text-[#34D399]'
                : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            {fmt(calc.baseCase.profit)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            ROI {calc.baseCase.roi}% after subsidy & interest
          </p>
        </div>

        <div className="glass-panel rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <span>Break-Even Price Shift</span>
            <TrendingDown className="h-4 w-4 text-amber-700 dark:text-[#E8A838]" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-amber-700 dark:text-[#E8A838]">
            {calc.breakEvenDrop > 0 ? `+${calc.breakEvenDrop}%` : `${calc.breakEvenDrop}%`}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Break-even at {calc.breakEvenPricePct}% of base price (estimates only)
          </p>
        </div>
      </div>

      {/* Controls & Stress Test */}
      <div className="grid min-w-0 gap-5 xl:grid-cols-12">
        {/* Left Controls */}
        <div className="glass-panel min-w-0 max-w-full space-y-5 rounded-2xl p-4 sm:p-6 xl:col-span-5">
          <h2 className="font-display text-lg font-semibold text-[#13261B] dark:text-white">
            Financing & Subsidy Controls
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block space-y-1.5 sm:col-span-2">
              <span className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Crop / Venture Model
              </span>
              <LiquidSelect
                value={selected.id}
                onChange={(e) => setSelectedId(e.target.value)}
                className="w-full rounded-lg border border-[#DDE3D8] bg-[#F5F6F2] px-3 py-2.5 text-sm text-[#13261B] focus:border-emerald-600 focus:outline-none dark:border-[#24382E] dark:bg-[#192921] dark:text-white dark:focus:border-[#34D399]"
              >
                {activeModels.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} ({item.type === 'crop' ? 'Crop' : 'Venture'})
                  </option>
                ))}
              </LiquidSelect>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {selected.type === 'crop' ? 'Acres' : 'Units'} ({units})
              </span>
              <input
                type="range"
                min={1}
                max={10}
                step={0.5}
                value={units}
                onChange={(e) => setUnits(Number(e.target.value))}
                className="w-full accent-emerald-700 dark:accent-[#34D399]"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Subsidy ({subsidyPct}%)
              </span>
              <input
                type="range"
                min={0}
                max={50}
                step={5}
                value={subsidyPct}
                onChange={(e) => setSubsidyPct(Number(e.target.value))}
                className="w-full accent-amber-600 dark:accent-[#E8A838]"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Loan Share ({loanSharePct}%)
              </span>
              <input
                type="range"
                min={0}
                max={90}
                step={5}
                value={loanSharePct}
                onChange={(e) => setLoanSharePct(Number(e.target.value))}
                className="w-full accent-emerald-700 dark:accent-[#34D399]"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Interest Rate ({interestRate}% p.a.)
              </span>
              <input
                type="range"
                min={4}
                max={12}
                step={0.5}
                value={interestRate}
                onChange={(e) => setInterestRate(Number(e.target.value))}
                className="w-full accent-amber-600 dark:accent-[#E8A838]"
              />
            </label>

            <label className="block space-y-1.5 sm:col-span-2">
              <span className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Repayment Tenure ({tenureYears} {tenureYears === 1 ? 'Year' : 'Years'})
              </span>
              <input
                type="range"
                min={1}
                max={7}
                step={1}
                value={tenureYears}
                onChange={(e) => setTenureYears(Number(e.target.value))}
                className="w-full accent-emerald-700 dark:accent-[#34D399]"
              />
            </label>
          </div>

          <label className="flex min-w-0 cursor-pointer items-start gap-3 rounded-xl border border-[#DDE3D8] bg-[#F5F6F2] px-3.5 py-2.5 text-xs leading-snug text-[#13261B] dark:border-[#24382E] dark:bg-[#192921] dark:text-slate-200 sm:items-center sm:text-sm">
            <input
              type="checkbox"
              checked={includePmKisan}
              onChange={(e) => setIncludePmKisan(e.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 rounded accent-emerald-700 dark:accent-[#34D399] sm:mt-0"
            />
            <span className="min-w-0 break-words">
              Include PM-KISAN annual direct support (₹6,000/yr)
            </span>
          </label>
        </div>

        {/* Right Market Stress Test */}
        <div className="glass-panel min-w-0 max-w-full space-y-5 rounded-2xl p-4 sm:space-y-6 sm:p-6 xl:col-span-7">
          <div className="min-w-0">
            <h2 className="font-display text-base font-semibold leading-snug text-[#13261B] dark:text-white sm:text-lg">
              What-If: Price, Yield &amp; Input Cost Stress-Test
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              Slide price, expected yield, and costs to compare downside (−18% price, −12% yield, +12% cost), base case, and upside (+20% price, +10% yield, −5% cost). Profit is never guaranteed.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <label className="glass-sub block space-y-1.5 rounded-xl p-3.5">
              <div className="flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-300">
                <span>Mandi Price</span>
                <span className="font-mono font-semibold text-emerald-700 dark:text-[#34D399]">
                  {priceShiftPct > 0 ? `+${priceShiftPct}%` : `${priceShiftPct}%`}
                </span>
              </div>
              <input
                type="range"
                min={-40}
                max={40}
                step={2}
                value={priceShiftPct}
                onChange={(e) => setPriceShiftPct(Number(e.target.value))}
                className="w-full accent-emerald-700 dark:accent-[#34D399]"
              />
            </label>

            <label className="glass-sub block space-y-1.5 rounded-xl p-3.5">
              <div className="flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-300">
                <span>Expected Yield</span>
                <span className="font-mono font-semibold text-sky-700 dark:text-sky-300">
                  {yieldShiftPct > 0 ? `+${yieldShiftPct}%` : `${yieldShiftPct}%`}
                </span>
              </div>
              <input
                type="range"
                min={-50}
                max={50}
                step={2}
                value={yieldShiftPct}
                onChange={(e) => setYieldShiftPct(Number(e.target.value))}
                className="w-full accent-sky-600 dark:accent-sky-400"
              />
            </label>

            <label className="glass-sub block space-y-1.5 rounded-xl p-3.5">
              <div className="flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-300">
                <span>Input Cost</span>
                <span className="font-mono font-semibold text-amber-700 dark:text-[#E8A838]">
                  {costShiftPct > 0 ? `+${costShiftPct}%` : `${costShiftPct}%`}
                </span>
              </div>
              <input
                type="range"
                min={-15}
                max={35}
                step={2}
                value={costShiftPct}
                onChange={(e) => setCostShiftPct(Number(e.target.value))}
                className="w-full accent-amber-600 dark:accent-[#E8A838]"
              />
            </label>
          </div>

          {/* Visual Scenario Bars */}
          <div className="space-y-4">
            {[
              {
                label: 'Worst Case (-18% Price / +12% Cost)',
                data: calc.worstCase,
                icon: TrendingDown,
                color: 'bg-rose-500 dark:bg-rose-400',
              },
              {
                label: 'Base Scenario (Your Sliders)',
                data: calc.baseCase,
                icon: Calculator,
                color: 'bg-amber-600 dark:bg-[#E8A838]',
              },
              {
                label: 'Best Case (+20% Price / -5% Cost)',
                data: calc.bestCase,
                icon: TrendingUp,
                color: 'bg-emerald-700 dark:bg-[#34D399]',
              },
            ].map((row) => {
              const widthPct = Math.max(6, Math.round((Math.abs(row.data.profit) / maxAbsProfit) * 100));
              const Icon = row.icon;
              return (
                <div key={row.label} className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                    <span className="flex items-center gap-2 font-medium text-[#13261B] dark:text-slate-200">
                      <Icon className="h-4 w-4 text-slate-400" />
                      {row.label}
                    </span>
                    <span className="font-mono text-xs font-semibold tabular-nums text-[#13261B] dark:text-white">
                      {fmt(row.data.profit)} ({row.data.roi}% ROI)
                    </span>
                  </div>
                  <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-[#192921]">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${row.color}`}
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="space-y-1.5 border-t border-[#DDE3D8] pt-4 dark:border-[#24382E]">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 sm:hidden">
              Swipe sideways to compare →
            </p>
            <div className="liquid-scroll-x rounded-xl border border-[#DDE3D8]/60 bg-white/30 p-2 dark:border-white/10 dark:bg-black/20">
              <table className="w-full min-w-[460px] text-left text-xs">
              <thead>
                <tr className="uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <th className="pb-2 font-medium">Scenario</th>
                  <th className="pb-2 text-right font-medium">{t.revenue}</th>
                  <th className="pb-2 text-right font-medium">{t.expenses}</th>
                  <th className="pb-2 text-right font-medium">{t.netProfit}</th>
                  <th className="pb-2 text-right font-medium">ROI</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DDE3D8]/60 dark:divide-[#24382E]/70">
                {[
                  { name: 'Worst Case', d: calc.worstCase },
                  { name: 'Base Case', d: calc.baseCase },
                  { name: 'Best Case', d: calc.bestCase },
                ].map((r) => (
                  <tr key={r.name}>
                    <td className="py-2 font-medium text-[#13261B] dark:text-white">{r.name}</td>
                    <td className="py-2 text-right font-mono tabular-nums text-slate-600 dark:text-slate-300">
                      {fmt(r.d.revenue)}
                    </td>
                    <td className="py-2 text-right font-mono tabular-nums text-slate-600 dark:text-slate-300">
                      {fmt(r.d.expense)}
                    </td>
                    <td
                      className={`py-2 text-right font-mono font-semibold tabular-nums ${
                        r.d.profit >= 0
                          ? 'text-emerald-700 dark:text-[#34D399]'
                          : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {fmt(r.d.profit)}
                    </td>
                    <td className="py-2 text-right font-mono font-semibold tabular-nums text-amber-700 dark:text-[#E8A838]">
                      {r.d.roi}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
