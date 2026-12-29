import { useMemo, useState } from 'react';
import {
  Calculator,
  Edit3,
  Lock,
  MapPin,
  Plus,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  convertToAcres,
  formatINR,
  INDIAN_STATES,
  LAND_UNITS,
  SOIL_TYPES,
  WATER_SOURCES,
} from '../data/agriOptions';
import { useI18n } from '../lib/i18n';
import type { FarmRecord, FarmSeason, LandUnit } from '../types';
import { LiquidSelect } from './LiquidSelect';

const SEASONS: FarmSeason[] = ['Kharif', 'Rabi', 'Zaid', 'Year-Round'];

interface MyFarmsViewProps {
  signedIn: boolean;
  loading: boolean;
  farms: FarmRecord[];
  masked: boolean;
  onOpenAuth: () => void;
  onCreateFarm: (
    farm: Omit<FarmRecord, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>,
  ) => Promise<void>;
  onUpdateFarm: (
    farm: FarmRecord,
    patch: Omit<FarmRecord, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>,
  ) => Promise<void>;
  onDeleteFarm: (farm: FarmRecord) => Promise<void>;
  onSimulateFarm: (farm: FarmRecord) => void;
  onAskAi: (prompt: string) => void;
}

type FarmDraft = Omit<FarmRecord, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>;

const EMPTY_FARM: FarmDraft = {
  name: '',
  district: '',
  state: 'Maharashtra',
  acres: 2,
  area: 2,
  areaUnit: 'acre',
  soilType: 'Loamy Soil',
  waterSource: 'Irrigated / Borewell',
  season: 'Kharif',
  budget: 100000,
};

export function MyFarmsView({
  signedIn,
  loading,
  farms,
  masked,
  onOpenAuth,
  onCreateFarm,
  onUpdateFarm,
  onDeleteFarm,
  onSimulateFarm,
  onAskAi,
}: MyFarmsViewProps) {
  const { t } = useI18n();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingFarm, setEditingFarm] = useState<FarmRecord | null>(null);
  const [draft, setDraft] = useState<FarmDraft>(EMPTY_FARM);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  // Formula-based Profit Predictor (converts local land units to acres first)
  const [calcCropLabel, setCalcCropLabel] = useState('Sample Crop (e.g. Paddy)');
  const [calcArea, setCalcArea] = useState(2);
  const [calcUnit, setCalcUnit] = useState<LandUnit>('acre');
  const [yieldPerAcre, setYieldPerAcre] = useState(20);
  const [pricePerQuintal, setPricePerQuintal] = useState(2000);
  const [costPerAcre, setCostPerAcre] = useState(25000);

  const calcAcres = useMemo(() => convertToAcres(calcArea, calcUnit), [calcArea, calcUnit]);

  const calc = useMemo(() => {
    const safeAcres = Math.max(0.1, Number(calcAcres) || 0);
    const safeYield = Math.max(0, Number(yieldPerAcre) || 0);
    const safePrice = Math.max(0, Number(pricePerQuintal) || 0);
    const safeCostPerAcre = Math.max(0, Number(costPerAcre) || 0);

    const expectedYield = safeYield * safeAcres;
    const revenue = expectedYield * safePrice;
    const totalCost = safeCostPerAcre * safeAcres;
    const profit = revenue - totalCost;
    const roi = totalCost > 0 ? Math.round((profit / totalCost) * 100) : 0;
    const riskLevel = profit <= 0 ? 'High' : roi < 35 ? 'Medium' : 'Low';
    const breakEvenPrice = expectedYield > 0 ? Math.ceil(totalCost / expectedYield) : 0;

    return {
      expectedYield,
      revenue,
      totalCost,
      profit,
      roi,
      riskLevel,
      breakEvenPrice,
    };
  }, [calcAcres, yieldPerAcre, pricePerQuintal, costPerAcre]);

  const fmt = (val: number) => (masked ? '••••••' : formatINR(val));

  function openNewModal() {
    setEditingFarm(null);
    setDraft(EMPTY_FARM);
    setFormError(null);
    setModalOpen(true);
  }

  function openEditModal(farm: FarmRecord) {
    setEditingFarm(farm);
    const unit: LandUnit = farm.areaUnit ?? 'acre';
    const areaVal = farm.area && farm.area > 0 ? farm.area : farm.acres;
    setDraft({
      name: farm.name,
      district: farm.district,
      state: farm.state,
      acres: farm.acres,
      area: areaVal,
      areaUnit: unit,
      soilType: farm.soilType,
      waterSource: farm.waterSource,
      season: farm.season,
      budget: farm.budget,
    });
    setFormError(null);
    setModalOpen(true);
  }

  async function handleSaveFarm(e: React.FormEvent) {
    e.preventDefault();
    if (!draft.name.trim() || !draft.district.trim()) return;
    const unit: LandUnit = draft.areaUnit ?? 'acre';
    const rawArea = Math.max(0.1, Number(draft.area ?? draft.acres) || 0.1);
    const payload: FarmDraft = {
      ...draft,
      area: rawArea,
      areaUnit: unit,
      acres: convertToAcres(rawArea, unit),
    };
    setSaving(true);
    setFormError(null);
    try {
      if (editingFarm) {
        await onUpdateFarm(editingFarm, payload);
      } else {
        await onCreateFarm(payload);
      }
      setModalOpen(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Could not save farm profile.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(farm: FarmRecord) {
    setDeletingId(farm.id);
    try {
      await onDeleteFarm(farm);
    } catch {
      // Error toast is displayed by parent handler
    } finally {
      setDeletingId(null);
    }
  }

  const inputCls =
    'glass-sub h-10 w-full rounded-xl px-3 text-sm text-[#10241B] focus:outline-none focus:ring-2 focus:ring-emerald-600/45 dark:text-white dark:focus:ring-[#34D399]/50';

  const maxChartVal = Math.max(1, calc.revenue, calc.totalCost, Math.abs(calc.profit));

  return (
    <section className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#10241B] dark:text-white md:text-3xl">
            {t.farmsTitle}
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
            {t.farmsSubtitle}
          </p>
        </div>
        {signedIn && (
          <button
            type="button"
            onClick={openNewModal}
            className="glass-sheen inline-flex w-fit cursor-pointer items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white shadow-md transition hover:bg-emerald-800 dark:bg-[#34D399] dark:text-[#060E0B] dark:hover:bg-[#5ce0b0]"
          >
            <Plus className="h-4 w-4" />
            Add Farm Profile
          </button>
        )}
      </div>

      {/* Saved Cloud Farm Profiles */}
      {!signedIn ? (
        <div className="glass-panel flex flex-col items-center justify-center rounded-3xl p-8 text-center sm:p-10">
          <div className="glass-sub flex h-12 w-12 items-center justify-center rounded-2xl">
            <Lock className="h-6 w-6 text-emerald-700 dark:text-[#34D399]" />
          </div>
          <h2 className="mt-4 font-display text-lg font-bold text-[#10241B] dark:text-white">
            Sign in to manage your farm profiles privately
          </h2>
          <p className="mt-1.5 max-w-md text-sm text-slate-600 dark:text-slate-300">
            Each farmer sees only their own saved lands, soil profiles, water sources, and budgets
            synced securely to Firestore.
          </p>
          <button
            type="button"
            onClick={onOpenAuth}
            className="glass-sheen mt-5 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white shadow-md transition hover:bg-emerald-800 dark:bg-[#34D399] dark:text-[#060E0B]"
          >
            {t.signIn} / {t.signUp}
          </button>
        </div>
      ) : loading ? (
        <div className="glass-panel rounded-2xl p-8 text-center text-sm text-slate-500 dark:text-slate-400">
          Loading your cloud farm profiles…
        </div>
      ) : farms.length === 0 ? (
        <div className="glass-panel rounded-2xl p-8 text-center">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            No farms added yet. Add your first plot with district, acreage, soil type, water
            source, and budget.
          </p>
          <button
            type="button"
            onClick={openNewModal}
            className="glass-sheen mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 dark:bg-[#34D399] dark:text-[#060E0B]"
          >
            <Plus className="h-3.5 w-3.5" />
            Add First Farm
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {farms.map((farm) => (
            <div
              key={farm.id}
              className="glass-panel glass-hover flex flex-col justify-between rounded-2xl p-5"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-display text-lg font-bold text-[#10241B] dark:text-white">
                      {farm.name}
                    </h2>
                    <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-600 dark:text-slate-300">
                      <MapPin className="h-3.5 w-3.5 text-emerald-700 dark:text-[#34D399]" />
                      {farm.district}, {farm.state}
                    </p>
                  </div>
                  <span className="glass-sub shrink-0 rounded-lg px-2.5 py-1 font-mono text-[11px] font-semibold text-emerald-700 dark:text-[#34D399]">
                    {farm.season}
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2.5 text-xs">
                  <div className="glass-sub rounded-xl p-2.5">
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">Land Size</p>
                    <p className="mt-0.5 font-mono font-semibold text-[#10241B] dark:text-white">
                      {farm.acres} ac
                      {farm.areaUnit && farm.areaUnit !== 'acre' && farm.area ? (
                        <span className="ml-1 font-sans text-[10px] font-normal text-slate-500 dark:text-slate-400">
                          ({farm.area} {farm.areaUnit})
                        </span>
                      ) : null}
                    </p>
                  </div>
                  <div className="glass-sub rounded-xl p-2.5">
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">Budget</p>
                    <p className="mt-0.5 font-mono font-semibold text-[#10241B] dark:text-white">
                      {fmt(farm.budget)}
                    </p>
                  </div>
                  <div className="glass-sub rounded-xl p-2.5">
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">Soil Type</p>
                    <p className="mt-0.5 truncate font-medium text-[#10241B] dark:text-white">
                      {farm.soilType}
                    </p>
                  </div>
                  <div className="glass-sub rounded-xl p-2.5">
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">Water Source</p>
                    <p className="mt-0.5 truncate font-medium text-[#10241B] dark:text-white">
                      {farm.waterSource}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#10241B]/10 pt-3.5 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => onSimulateFarm(farm)}
                  className="glass-sheen inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-emerald-700 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-800 dark:bg-[#34D399] dark:text-[#060E0B]"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  Simulate Profit
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCalcArea(farm.area && farm.area > 0 ? farm.area : farm.acres);
                    setCalcUnit(farm.areaUnit ?? 'acre');
                    setCalcCropLabel(`${farm.name} (${farm.season})`);
                  }}
                  title="Use farm acres in formula calculator"
                  className="glass-sub inline-flex cursor-pointer items-center rounded-xl p-2 text-slate-700 hover:bg-white/70 dark:text-slate-200 dark:hover:bg-white/10"
                >
                  <Calculator className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => openEditModal(farm)}
                  aria-label="Edit farm"
                  className="glass-sub inline-flex cursor-pointer items-center rounded-xl p-2 text-slate-700 hover:bg-white/70 dark:text-slate-200 dark:hover:bg-white/10"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={deletingId === farm.id}
                  onClick={() => void handleDelete(farm)}
                  aria-label="Delete farm"
                  className="inline-flex cursor-pointer items-center rounded-xl p-2 text-rose-700 hover:bg-rose-500/15 disabled:opacity-50 dark:text-rose-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Formula-Based Profit Predictor (AGRO AI Spec Section 7) */}
      <div className="glass-panel rounded-3xl p-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-emerald-700 dark:text-[#34D399]">
              Quick Formula-Based Profit Predictor
            </p>
            <h2 className="mt-1 font-display text-xl font-bold text-[#10241B] dark:text-white">
              Transparent Yield, Cost &amp; Profit Calculator
            </h2>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
              Expected yield = yield/acre × acres · Revenue = yield × price · Cost = cost/acre ×
              acres · Profit = revenue − cost.
            </p>
          </div>
          <span className="glass-sub shrink-0 rounded-xl px-3 py-1.5 text-[11px] font-medium text-amber-800 dark:text-[#F6D38A]">
            Estimates only, not guaranteed profit
          </span>
        </div>

        <div className="mt-5 grid gap-6 lg:grid-cols-12">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-6">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Crop / Scenario Label
              </label>
              <input
                value={calcCropLabel}
                onChange={(e) => setCalcCropLabel(e.target.value)}
                maxLength={80}
                className={inputCls}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Land Area ({calcAcres.toFixed(2)} acres)
              </label>
              <div className="flex gap-2">
                <input
                  type="number"
                  min={0.1}
                  max={5000}
                  step={0.1}
                  value={calcArea}
                  onChange={(e) => setCalcArea(Number(e.target.value))}
                  className={`${inputCls} min-w-0 flex-1 font-mono`}
                />
                <LiquidSelect
                  value={calcUnit}
                  onChange={(e) => setCalcUnit(e.target.value as LandUnit)}
                  aria-label="Land unit"
                  className={`${inputCls} w-28 shrink-0`}
                >
                  {LAND_UNITS.map((u) => (
                    <option
                      key={u.id}
                      value={u.id}
                      className="bg-white text-slate-900 dark:bg-[#0c1914] dark:text-white"
                    >
                      {u.label}
                    </option>
                  ))}
                </LiquidSelect>
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Yield per Acre (Quintal)
              </label>
              <input
                type="number"
                min={0}
                max={1000}
                step={1}
                value={yieldPerAcre}
                onChange={(e) => setYieldPerAcre(Number(e.target.value))}
                className={`${inputCls} font-mono`}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Expected Price (₹ / Quintal)
              </label>
              <input
                type="number"
                min={0}
                max={500000}
                step={50}
                value={pricePerQuintal}
                onChange={(e) => setPricePerQuintal(Number(e.target.value))}
                className={`${inputCls} font-mono`}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Cultivation Cost (₹ / Acre)
              </label>
              <input
                type="number"
                min={0}
                max={5000000}
                step={500}
                value={costPerAcre}
                onChange={(e) => setCostPerAcre(Number(e.target.value))}
                className={`${inputCls} font-mono`}
              />
            </div>
          </div>

          <div className="flex flex-col justify-between space-y-4 lg:col-span-6">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="glass-sub rounded-xl p-3">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Expected Yield</p>
                <p className="mt-1 font-mono text-base font-bold text-[#10241B] dark:text-white">
                  {calc.expectedYield.toFixed(1)} qtl
                </p>
              </div>
              <div className="glass-sub rounded-xl p-3">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Revenue</p>
                <p className="mt-1 font-mono text-base font-bold text-sky-700 dark:text-sky-300">
                  {fmt(calc.revenue)}
                </p>
              </div>
              <div className="glass-sub rounded-xl p-3">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Total Cost</p>
                <p className="mt-1 font-mono text-base font-bold text-amber-700 dark:text-[#E8A838]">
                  {fmt(calc.totalCost)}
                </p>
              </div>
              <div className="glass-sub rounded-xl p-3">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Est. Profit</p>
                <p
                  className={`mt-1 font-mono text-base font-bold ${
                    calc.profit >= 0
                      ? 'text-emerald-700 dark:text-[#34D399]'
                      : 'text-rose-700 dark:text-rose-400'
                  }`}
                >
                  {fmt(calc.profit)}
                </p>
              </div>
            </div>

            <div className="glass-sub space-y-2.5 rounded-2xl p-4">
              {[
                { label: 'Revenue', val: calc.revenue, cls: 'bg-sky-600 dark:bg-sky-400' },
                { label: 'Cost', val: calc.totalCost, cls: 'bg-amber-600 dark:bg-[#E8A838]' },
                {
                  label: 'Profit',
                  val: Math.max(0, calc.profit),
                  cls: 'bg-emerald-700 dark:bg-[#34D399]',
                },
              ].map((bar) => (
                <div key={bar.label} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-600 dark:text-slate-300">{bar.label}</span>
                    <span className="font-mono font-semibold text-[#10241B] dark:text-white">
                      {fmt(bar.val)}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-900/10 dark:bg-white/10">
                    <div
                      className={`h-full rounded-full transition-all ${bar.cls}`}
                      style={{ width: `${Math.max(2, Math.round((bar.val / maxChartVal) * 100))}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <p className="text-slate-600 dark:text-slate-300">
                ROI:{' '}
                <strong className="font-mono text-[#10241B] dark:text-white">{calc.roi}%</strong> ·
                Risk:{' '}
                <strong className="text-[#10241B] dark:text-white">{calc.riskLevel}</strong> ·
                Break-even:{' '}
                <strong className="font-mono text-[#10241B] dark:text-white">
                  {masked ? '••••' : `₹${calc.breakEvenPrice}/qtl`}
                </strong>
              </p>
              <button
                type="button"
                onClick={() =>
                  onAskAi(
                    `Review my formula estimate for ${calcCropLabel}: ${calcArea} ${calcUnit} (${calcAcres} acres), ${yieldPerAcre} qtl/acre, ₹${pricePerQuintal}/qtl, cost ₹${costPerAcre}/acre, estimated profit ₹${calc.profit}. Suggest ways to reduce risk and improve margin.`,
                  )
                }
                className="glass-ai-btn glass-sheen inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Ask AI to review
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Add / Edit Farm Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSaveFarm}
            className="glass-panel-strong my-8 w-full max-w-lg overflow-hidden rounded-2xl shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#10241B]/10 px-6 py-4 dark:border-white/10">
              <h3 className="font-display text-lg font-bold text-[#10241B] dark:text-white">
                {editingFarm ? 'Edit Farm Profile' : 'Add New Farm'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close"
                className="cursor-pointer rounded-lg p-1.5 text-slate-500 hover:bg-white/40 dark:hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 p-6 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Farm / Plot Name
                </label>
                <input
                  required
                  maxLength={80}
                  value={draft.name}
                  onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                  placeholder="e.g., North Borewell Field"
                  className={inputCls}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  District
                </label>
                <input
                  required
                  maxLength={80}
                  value={draft.district}
                  onChange={(e) => setDraft({ ...draft, district: e.target.value })}
                  placeholder="e.g., Nashik"
                  className={inputCls}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  State
                </label>
                <LiquidSelect
                  value={draft.state}
                  onChange={(e) => setDraft({ ...draft, state: e.target.value })}
                  className={inputCls}
                >
                  {INDIAN_STATES.map((s) => (
                    <option key={s} value={s} className="bg-white text-slate-900 dark:bg-[#0c1914] dark:text-white">
                      {s}
                    </option>
                  ))}
                </LiquidSelect>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Land Size ({convertToAcres(draft.area ?? draft.acres, draft.areaUnit ?? 'acre')} ac)
                </label>
                <div className="flex gap-2">
                  <input
                    required
                    type="number"
                    min={0.1}
                    max={5000}
                    step={0.1}
                    value={draft.area ?? draft.acres}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      const unit = draft.areaUnit ?? 'acre';
                      setDraft({
                        ...draft,
                        area: val,
                        acres: convertToAcres(val, unit),
                      });
                    }}
                    className={`${inputCls} min-w-0 flex-1 font-mono`}
                  />
                  <LiquidSelect
                    value={draft.areaUnit ?? 'acre'}
                    onChange={(e) => {
                      const unit = e.target.value as LandUnit;
                      const areaVal = draft.area ?? draft.acres;
                      setDraft({
                        ...draft,
                        areaUnit: unit,
                        acres: convertToAcres(areaVal, unit),
                      });
                    }}
                    aria-label="Farm land unit"
                    className={`${inputCls} w-28 shrink-0`}
                  >
                    {LAND_UNITS.map((u) => (
                      <option key={u.id} value={u.id} className="bg-white text-slate-900 dark:bg-[#0c1914] dark:text-white">
                        {u.label}
                      </option>
                    ))}
                  </LiquidSelect>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Season
                </label>
                <LiquidSelect
                  value={draft.season}
                  onChange={(e) => setDraft({ ...draft, season: e.target.value as FarmSeason })}
                  className={inputCls}
                >
                  {SEASONS.map((s) => (
                    <option key={s} value={s} className="bg-white text-slate-900 dark:bg-[#0c1914] dark:text-white">
                      {s}
                    </option>
                  ))}
                </LiquidSelect>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Soil Type
                </label>
                <LiquidSelect
                  value={draft.soilType}
                  onChange={(e) => setDraft({ ...draft, soilType: e.target.value })}
                  className={inputCls}
                >
                  {SOIL_TYPES.map((s) => (
                    <option key={s} value={s} className="bg-white text-slate-900 dark:bg-[#0c1914] dark:text-white">
                      {s}
                    </option>
                  ))}
                </LiquidSelect>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Water Source
                </label>
                <LiquidSelect
                  value={draft.waterSource}
                  onChange={(e) => setDraft({ ...draft, waterSource: e.target.value })}
                  className={inputCls}
                >
                  {WATER_SOURCES.map((w) => (
                    <option key={w} value={w} className="bg-white text-slate-900 dark:bg-[#0c1914] dark:text-white">
                      {w}
                    </option>
                  ))}
                </LiquidSelect>
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Available Budget (₹)
                </label>
                <input
                  required
                  type="number"
                  min={1000}
                  max={50000000}
                  step={1000}
                  value={draft.budget}
                  onChange={(e) => setDraft({ ...draft, budget: Number(e.target.value) })}
                  className={`${inputCls} font-mono`}
                />
              </div>
              {formError && (
                <div className="liquid-warning-high rounded-xl px-3 py-2 text-xs text-rose-950 dark:text-rose-100 sm:col-span-2">
                  {formError}
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 border-t border-[#10241B]/10 px-6 py-4 dark:border-white/10">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="glass-sub cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="glass-sheen cursor-pointer rounded-xl bg-emerald-700 px-5 py-2 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-60 dark:bg-[#34D399] dark:text-[#060E0B]"
              >
                {saving ? 'Saving…' : editingFarm ? 'Update Farm' : 'Save Farm'}
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}
