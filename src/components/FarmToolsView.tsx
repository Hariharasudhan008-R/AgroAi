import { useMemo, useState } from 'react';
import { ArrowLeftRight, Droplets, Scale, Sparkles, Sprout } from 'lucide-react';
import { formatINR } from '../data/agriOptions';
import { useI18n } from '../lib/i18n';
import type { AgriOption } from '../types';
import { LiquidSelect } from './LiquidSelect';

type ToolTab = 'comparator' | 'irrigation' | 'fertilizer' | 'converter';

interface FarmToolsViewProps {
  catalog: AgriOption[];
  defaultAcres: number;
  masked: boolean;
  onAskAi: (question: string) => void;
}

const IRRIGATION_CROPS = [
  { id: 'turmeric', label: 'Turmeric / Ginger', litersPerAcreDay: 22000, days: 240 },
  { id: 'banana', label: 'G9 Banana', litersPerAcreDay: 34000, days: 320 },
  { id: 'veg', label: 'Vegetables (Tomato/Okra)', litersPerAcreDay: 18500, days: 110 },
  { id: 'paddy', label: 'SRI Paddy', litersPerAcreDay: 42000, days: 120 },
  { id: 'millets', label: 'Millets / Groundnut', litersPerAcreDay: 11500, days: 105 },
  { id: 'moringa', label: 'Moringa / Drumstick', litersPerAcreDay: 9500, days: 210 },
];

const NPK_PRESETS = [
  { id: 'turmeric', label: 'Turmeric', n: 50, p: 24, k: 48, compostBags: 20, neemKg: 100 },
  { id: 'banana', label: 'G9 Banana', n: 120, p: 45, k: 180, compostBags: 30, neemKg: 120 },
  { id: 'veg', label: 'Seasonal Vegetables', n: 45, p: 25, k: 40, compostBags: 16, neemKg: 80 },
  { id: 'paddy', label: 'SRI Paddy', n: 60, p: 20, k: 20, compostBags: 12, neemKg: 60 },
  { id: 'millets', label: 'Nutri-Millets', n: 24, p: 12, k: 12, compostBags: 8, neemKg: 40 },
  { id: 'groundnut', label: 'Groundnut', n: 10, p: 20, k: 30, compostBags: 10, neemKg: 50 },
];

const LAND_FACTORS_TO_ACRE: Record<string, number> = {
  acre: 1,
  hectare: 2.47105,
  cent: 0.01,
  guntha: 0.025,
  bigha: 0.6198,
  sqft: 1 / 43560,
};

const WEIGHT_FACTORS_TO_KG: Record<string, number> = {
  kg: 1,
  quintal: 100,
  tonne: 1000,
  bag50: 50,
};

export function FarmToolsView({
  catalog,
  defaultAcres,
  masked,
  onAskAi,
}: FarmToolsViewProps) {
  const { t } = useI18n();
  const activeModels = useMemo(() => catalog.filter((m) => m.active !== false), [catalog]);

  const [tab, setTab] = useState<ToolTab>('comparator');

  // Comparator state
  const [modelAId, setModelAId] = useState(activeModels[0]?.id ?? '');
  const [modelBId, setModelBId] = useState(activeModels[1]?.id ?? activeModels[0]?.id ?? '');
  const [compUnits, setCompUnits] = useState(Math.max(1, Math.min(10, Math.round(defaultAcres))));

  // Irrigation state
  const [irrCropId, setIrrCropId] = useState(IRRIGATION_CROPS[0].id);
  const [irrAcres, setIrrAcres] = useState(Math.max(0.5, defaultAcres));
  const [irrMethod, setIrrMethod] = useState<'flood' | 'sprinkler' | 'drip'>('drip');

  // Fertilizer state
  const [npkId, setNpkId] = useState(NPK_PRESETS[0].id);
  const [npkAcres, setNpkAcres] = useState(Math.max(0.5, defaultAcres));
  const [organicPct, setOrganicPct] = useState(50);

  // Converter state
  const [landValue, setLandValue] = useState(2);
  const [landFrom, setLandFrom] = useState('acre');
  const [weightValue, setWeightValue] = useState(10);
  const [weightFrom, setWeightFrom] = useState('quintal');
  const [pricePerQuintal, setPricePerQuintal] = useState(6500);

  const modelA = activeModels.find((m) => m.id === modelAId) ?? activeModels[0];
  const modelB = activeModels.find((m) => m.id === modelBId) ?? activeModels[1] ?? activeModels[0];

  const irrCrop = IRRIGATION_CROPS.find((c) => c.id === irrCropId) ?? IRRIGATION_CROPS[0];
  const irrFactor = irrMethod === 'drip' ? 0.52 : irrMethod === 'sprinkler' ? 0.72 : 1.0;
  const baseDailyLiters = irrCrop.litersPerAcreDay * irrAcres;
  const dailyLiters = Math.round(baseDailyLiters * irrFactor);
  const savedLitersDay = Math.max(0, Math.round(baseDailyLiters - dailyLiters));
  const savedPct = Math.round((1 - irrFactor) * 100);
  const seasonMillionLiters = ((dailyLiters * irrCrop.days) / 1_000_000).toFixed(2);
  const pumpHoursDay = (dailyLiters / 12000).toFixed(1);

  const npkPreset = NPK_PRESETS.find((n) => n.id === npkId) ?? NPK_PRESETS[0];
  const chemShare = (100 - organicPct) / 100;
  const ureaKg = Math.round(npkPreset.n * npkAcres * chemShare * 2.17);
  const dapKg = Math.round(npkPreset.p * npkAcres * chemShare * 2.17);
  const mopKg = Math.round(npkPreset.k * npkAcres * chemShare * 1.67);
  const vermiBags = Math.round(npkPreset.compostBags * npkAcres * (0.4 + organicPct / 100));
  const neemKg = Math.round(npkPreset.neemKg * npkAcres * (0.5 + organicPct / 100));
  const estFertCost = Math.round(
    ureaKg * 6 + dapKg * 27 + mopKg * 34 + vermiBags * 350 + neemKg * 28,
  );

  const acresResult = landValue * (LAND_FACTORS_TO_ACRE[landFrom] ?? 1);
  const kgResult = weightValue * (WEIGHT_FACTORS_TO_KG[weightFrom] ?? 1);

  const fmt = (val: number) => (masked ? '••••••' : formatINR(val));
  const inputCls =
    'h-10 w-full rounded-lg border border-[#10241B]/12 bg-white/75 px-3 text-sm text-[#10241B] focus:border-emerald-700 focus:outline-none dark:border-white/15 dark:bg-white/10 dark:text-white dark:focus:border-[#34D399]';

  function calcModel(m: AgriOption | undefined) {
    if (!m) return { inv: 0, exp: 0, rev: 0, profit: 0, roi: 0 };
    const inv = Math.round(m.baseInvestmentPerUnit * compUnits);
    const exp = Math.round(m.baseExpensePerUnit * compUnits);
    const rev = Math.round(m.baseRevenuePerUnit * compUnits);
    const profit = rev - (inv + exp);
    const roi = inv + exp > 0 ? Math.round((profit / (inv + exp)) * 100) : 0;
    return { inv, exp, rev, profit, roi };
  }

  const statA = calcModel(modelA);
  const statB = calcModel(modelB);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#10241B] dark:text-white md:text-3xl">
            {t.toolsTitle}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300/80">{t.toolsSubtitle}</p>
        </div>
        <button
          type="button"
          onClick={() =>
            onAskAi(
              `Help me choose between ${modelA?.name ?? 'Turmeric'} and ${modelB?.name ?? 'Banana'} for ${compUnits} units, and explain how drip irrigation and organic fertilizer improve net profit.`,
            )
          }
          className="glass-sub glass-sheen inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold text-amber-900 dark:text-[#F6D38A]"
        >
          <Sparkles className="h-4 w-4 text-amber-700 dark:text-[#E8A838]" />
          Ask AI to compare
        </button>
      </div>

      {/* Liquid Glass Tool Selector */}
      <div className="glass-panel inline-flex flex-wrap gap-1.5 rounded-2xl p-1.5">
        {(
          [
            { id: 'comparator', label: 'Head-to-Head Compare', icon: ArrowLeftRight },
            { id: 'irrigation', label: 'Drip & Water Savings', icon: Droplets },
            { id: 'fertilizer', label: 'NPK & Organic Cost', icon: Sprout },
            { id: 'converter', label: 'Unit Converter', icon: Scale },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                active
                  ? 'bg-[#10241B] text-white shadow-sm dark:bg-[#34D399] dark:text-[#060E0B]'
                  : 'text-slate-700 hover:bg-white/50 dark:text-slate-200 dark:hover:bg-white/10'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Tab 1: Head-to-Head Comparator */}
      {tab === 'comparator' && modelA && modelB && (
        <div className="glass-panel space-y-6 rounded-2xl p-6">
          <div className="grid gap-4 md:grid-cols-3">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                Option A
              </span>
              <LiquidSelect
                value={modelA.id}
                onChange={(e) => setModelAId(e.target.value)}
                className={inputCls}
              >
                {activeModels.map((m) => (
                  <option key={m.id} value={m.id} className="bg-white text-slate-900 dark:bg-[#0c1914] dark:text-white">
                    {m.name}
                  </option>
                ))}
              </LiquidSelect>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                Option B
              </span>
              <LiquidSelect
                value={modelB.id}
                onChange={(e) => setModelBId(e.target.value)}
                className={inputCls}
              >
                {activeModels.map((m) => (
                  <option key={m.id} value={m.id} className="bg-white text-slate-900 dark:bg-[#0c1914] dark:text-white">
                    {m.name}
                  </option>
                ))}
              </LiquidSelect>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                Scale ({compUnits} {compUnits === 1 ? 'Unit / Acre' : 'Units / Acres'})
              </span>
              <input
                type="range"
                min={1}
                max={10}
                step={0.5}
                value={compUnits}
                onChange={(e) => setCompUnits(Number(e.target.value))}
                className="mt-3 w-full accent-emerald-700 dark:accent-[#34D399]"
              />
            </label>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#10241B]/10 text-xs uppercase tracking-wider text-slate-600 dark:border-white/10 dark:text-slate-400">
                  <th className="pb-3 font-medium">Metric</th>
                  <th className="pb-3 text-right font-semibold text-[#10241B] dark:text-white">
                    {modelA.name}
                  </th>
                  <th className="pb-3 text-right font-semibold text-[#10241B] dark:text-white">
                    {modelB.name}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#10241B]/10 dark:divide-white/10">
                {[
                  { label: t.investment, a: fmt(statA.inv), b: fmt(statB.inv), mono: true },
                  { label: t.expenses, a: fmt(statA.exp), b: fmt(statB.exp), mono: true },
                  { label: t.revenue, a: fmt(statA.rev), b: fmt(statB.rev), mono: true },
                  {
                    label: t.netProfit,
                    a: fmt(statA.profit),
                    b: fmt(statB.profit),
                    highlight: true,
                    winA: statA.profit >= statB.profit,
                  },
                  {
                    label: 'ROI %',
                    a: `${statA.roi}%`,
                    b: `${statB.roi}%`,
                    highlight: true,
                    winA: statA.roi >= statB.roi,
                  },
                  { label: 'Risk Level', a: modelA.risk, b: modelB.risk },
                  { label: 'Payback Period', a: modelA.payback, b: modelB.payback },
                  { label: 'Water Need', a: modelA.waterNeed, b: modelB.waterNeed },
                  { label: 'Sustainability', a: `${modelA.sustainability} / 5`, b: `${modelB.sustainability} / 5` },
                ].map((row) => (
                  <tr key={row.label}>
                    <td className="py-3 font-medium text-slate-600 dark:text-slate-300">
                      {row.label}
                    </td>
                    <td
                      className={`py-3 text-right ${
                        row.highlight || row.mono ? 'font-mono font-semibold tabular-nums' : ''
                      } ${
                        row.highlight
                          ? row.winA
                            ? 'text-emerald-700 dark:text-[#34D399]'
                            : 'text-[#10241B] dark:text-slate-200'
                          : 'text-[#10241B] dark:text-slate-100'
                      }`}
                    >
                      {row.a}
                    </td>
                    <td
                      className={`py-3 text-right ${
                        row.highlight || row.mono ? 'font-mono font-semibold tabular-nums' : ''
                      } ${
                        row.highlight
                          ? !row.winA
                            ? 'text-emerald-700 dark:text-[#34D399]'
                            : 'text-[#10241B] dark:text-slate-200'
                          : 'text-[#10241B] dark:text-slate-100'
                      }`}
                    >
                      {row.b}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Water & Drip Irrigation */}
      {tab === 'irrigation' && (
        <div className="grid min-w-0 gap-5 lg:grid-cols-12">
          <div className="glass-panel min-w-0 space-y-4 rounded-2xl p-4 sm:p-6 lg:col-span-5">
            <h2 className="font-display text-lg font-bold text-[#10241B] dark:text-white">
              Irrigation Parameters
            </h2>
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                Crop Group
              </span>
              <LiquidSelect
                value={irrCropId}
                onChange={(e) => setIrrCropId(e.target.value)}
                className={inputCls}
              >
                {IRRIGATION_CROPS.map((c) => (
                  <option key={c.id} value={c.id} className="bg-white text-slate-900 dark:bg-[#0c1914] dark:text-white">
                    {c.label} ({c.days} days)
                  </option>
                ))}
              </LiquidSelect>
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                Land Size ({irrAcres} acres)
              </span>
              <input
                type="range"
                min={0.5}
                max={20}
                step={0.5}
                value={irrAcres}
                onChange={(e) => setIrrAcres(Number(e.target.value))}
                className="w-full accent-emerald-700 dark:accent-[#34D399]"
              />
            </label>
            <div className="space-y-1.5">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                Irrigation Method
              </span>
              <div className="grid grid-cols-3 gap-2">
                {(['drip', 'sprinkler', 'flood'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setIrrMethod(m)}
                    className={`cursor-pointer rounded-xl py-2 text-xs font-semibold capitalize transition ${
                      irrMethod === m
                        ? 'bg-[#10241B] text-white dark:bg-[#34D399] dark:text-[#060E0B]'
                        : 'glass-sub text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            <div className="glass-panel rounded-2xl p-6">
              <p className="text-xs uppercase tracking-wider text-slate-600 dark:text-slate-400">
                Daily Water Requirement
              </p>
              <p className="mt-2 font-mono text-3xl font-bold tabular-nums text-[#10241B] dark:text-white">
                {dailyLiters.toLocaleString('en-IN')} L
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Approx. {pumpHoursDay} hrs/day (5 HP pump)
              </p>
            </div>
            <div className="glass-panel rounded-2xl p-6">
              <p className="text-xs uppercase tracking-wider text-slate-600 dark:text-slate-400">
                Water Saved vs Flood
              </p>
              <p className="mt-2 font-mono text-3xl font-bold tabular-nums text-emerald-700 dark:text-[#34D399]">
                {savedPct}%
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {savedLitersDay.toLocaleString('en-IN')} L saved per day
              </p>
            </div>
            <div className="glass-panel rounded-2xl p-6">
              <p className="text-xs uppercase tracking-wider text-slate-600 dark:text-slate-400">
                Seasonal Total
              </p>
              <p className="mt-2 font-mono text-3xl font-bold tabular-nums text-amber-700 dark:text-[#E8A838]">
                {seasonMillionLiters} ML
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Over {irrCrop.days} crop days
              </p>
            </div>
            <div className="glass-panel rounded-2xl p-6">
              <p className="text-xs uppercase tracking-wider text-slate-600 dark:text-slate-400">
                Subsidy Tip (PMKSY)
              </p>
              <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                Small &amp; marginal farmers in India may qualify for up to 55–100% drip irrigation subsidies via state horticulture departments.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Organic & NPK Fertilizer Estimator */}
      {tab === 'fertilizer' && (
        <div className="grid min-w-0 gap-5 lg:grid-cols-12">
          <div className="glass-panel min-w-0 space-y-4 rounded-2xl p-4 sm:p-6 lg:col-span-5">
            <h2 className="font-display text-lg font-bold text-[#10241B] dark:text-white">
              Nutrient Mix Planner
            </h2>
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                Crop Profile
              </span>
              <LiquidSelect
                value={npkId}
                onChange={(e) => setNpkId(e.target.value)}
                className={inputCls}
              >
                {NPK_PRESETS.map((n) => (
                  <option key={n.id} value={n.id} className="bg-white text-slate-900 dark:bg-[#0c1914] dark:text-white">
                    {n.label}
                  </option>
                ))}
              </LiquidSelect>
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                Acreage ({npkAcres} ac)
              </span>
              <input
                type="range"
                min={0.5}
                max={20}
                step={0.5}
                value={npkAcres}
                onChange={(e) => setNpkAcres(Number(e.target.value))}
                className="w-full accent-emerald-700 dark:accent-[#34D399]"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                Organic Share ({organicPct}%)
              </span>
              <input
                type="range"
                min={0}
                max={100}
                step={10}
                value={organicPct}
                onChange={(e) => setOrganicPct(Number(e.target.value))}
                className="w-full accent-amber-600 dark:accent-[#E8A838]"
              />
            </label>
          </div>

          <div className="glass-panel min-w-0 space-y-5 rounded-2xl p-4 sm:p-6 lg:col-span-7">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-[#10241B] dark:text-white">
                Estimated Dosage &amp; Budget
              </h2>
              <p className="font-mono text-2xl font-bold tabular-nums text-emerald-700 dark:text-[#34D399]">
                {fmt(estFertCost)}
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              {[
                { label: 'Urea (N)', value: `${ureaKg} kg` },
                { label: 'DAP (P)', value: `${dapKg} kg` },
                { label: 'MOP (K)', value: `${mopKg} kg` },
                { label: 'Vermicompost', value: `${vermiBags} bags (50kg)` },
                { label: 'Neem Cake', value: `${neemKg} kg` },
                { label: 'Soil Check', value: 'Confirm NPK test' },
              ].map((card) => (
                <div key={card.label} className="glass-sub rounded-xl p-4">
                  <p className="text-xs text-slate-600 dark:text-slate-400">{card.label}</p>
                  <p className="mt-1 font-mono text-base font-bold tabular-nums text-[#10241B] dark:text-white">
                    {card.value}
                  </p>
                </div>
              ))}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Always match doses to your district Soil Health Card lab report before application.
            </p>
          </div>
        </div>
      )}

      {/* Tab 4: Indian Land & Mandi Unit Converter */}
      {tab === 'converter' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="glass-panel space-y-4 rounded-2xl p-6">
            <h2 className="font-display text-lg font-bold text-[#10241B] dark:text-white">
              Land Area Converter
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="number"
                min={0}
                step="any"
                value={landValue}
                onChange={(e) => setLandValue(Math.max(0, Number(e.target.value)))}
                className={`${inputCls} font-mono`}
              />
              <LiquidSelect
                value={landFrom}
                onChange={(e) => setLandFrom(e.target.value)}
                className={inputCls}
              >
                <option value="acre" className="bg-white text-slate-900 dark:bg-[#0c1914] dark:text-white">Acres</option>
                <option value="hectare" className="bg-white text-slate-900 dark:bg-[#0c1914] dark:text-white">Hectares</option>
                <option value="cent" className="bg-white text-slate-900 dark:bg-[#0c1914] dark:text-white">Cents (TN/KL)</option>
                <option value="guntha" className="bg-white text-slate-900 dark:bg-[#0c1914] dark:text-white">Guntha (KA/MH)</option>
                <option value="bigha" className="bg-white text-slate-900 dark:bg-[#0c1914] dark:text-white">Bigha (Standard)</option>
                <option value="sqft" className="bg-white text-slate-900 dark:bg-[#0c1914] dark:text-white">Sq. Feet</option>
              </LiquidSelect>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {[
                { label: 'Acres', val: acresResult.toFixed(3) },
                { label: 'Hectares', val: (acresResult / 2.47105).toFixed(3) },
                { label: 'Cents', val: (acresResult * 100).toFixed(1) },
                { label: 'Guntha', val: (acresResult * 40).toFixed(1) },
                { label: 'Bigha', val: (acresResult / 0.6198).toFixed(2) },
                { label: 'Sq. Feet', val: Math.round(acresResult * 43560).toLocaleString('en-IN') },
              ].map((row) => (
                <div key={row.label} className="glass-sub rounded-xl p-3">
                  <p className="text-[11px] text-slate-600 dark:text-slate-400">{row.label}</p>
                  <p className="mt-0.5 font-mono text-sm font-bold tabular-nums text-[#10241B] dark:text-white">
                    {row.val}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-panel space-y-4 rounded-2xl p-6">
            <h2 className="font-display text-lg font-bold text-[#10241B] dark:text-white">
              Mandi Weight &amp; Price Converter
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="number"
                min={0}
                step="any"
                value={weightValue}
                onChange={(e) => setWeightValue(Math.max(0, Number(e.target.value)))}
                className={`${inputCls} font-mono`}
              />
              <LiquidSelect
                value={weightFrom}
                onChange={(e) => setWeightFrom(e.target.value)}
                className={inputCls}
              >
                <option value="quintal" className="bg-white text-slate-900 dark:bg-[#0c1914] dark:text-white">Quintals (100kg)</option>
                <option value="kg" className="bg-white text-slate-900 dark:bg-[#0c1914] dark:text-white">Kilograms (kg)</option>
                <option value="tonne" className="bg-white text-slate-900 dark:bg-[#0c1914] dark:text-white">Metric Tonnes</option>
                <option value="bag50" className="bg-white text-slate-900 dark:bg-[#0c1914] dark:text-white">50 kg Bags</option>
              </LiquidSelect>
            </div>
            <label className="block space-y-1">
              <span className="text-xs text-slate-600 dark:text-slate-400">
                Mandi Rate per Quintal (₹)
              </span>
              <input
                type="number"
                min={0}
                value={pricePerQuintal}
                onChange={(e) => setPricePerQuintal(Math.max(0, Number(e.target.value)))}
                className={`${inputCls} font-mono`}
              />
            </label>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {[
                { label: 'Kilograms', val: `${kgResult.toLocaleString('en-IN')} kg` },
                { label: 'Quintals', val: (kgResult / 100).toFixed(2) },
                { label: '50 kg Bags', val: (kgResult / 50).toFixed(1) },
                { label: 'Rate / kg', val: `₹${(pricePerQuintal / 100).toFixed(2)}` },
                { label: 'Rate / 50kg Bag', val: fmt((pricePerQuintal / 2)) },
                { label: 'Total Value', val: fmt((kgResult / 100) * pricePerQuintal) },
              ].map((row) => (
                <div key={row.label} className="glass-sub rounded-xl p-3">
                  <p className="text-[11px] text-slate-600 dark:text-slate-400">{row.label}</p>
                  <p className="mt-0.5 font-mono text-sm font-bold tabular-nums text-emerald-700 dark:text-[#34D399]">
                    {row.val}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
