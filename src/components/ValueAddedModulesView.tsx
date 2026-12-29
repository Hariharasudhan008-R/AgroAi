import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  CalendarRange,
  CheckCircle2,
  Circle,
  Database,
  Download,
  ExternalLink,
  Flame,
  FlaskConical,
  GitCompareArrows,
  Globe,
  Plus,
  Sparkles,
  Trash2,
  TrendingUp,
  Wrench,
} from 'lucide-react';
import { VALUE_ADDED_ITEMS, type ValueAddedProductTip } from '../data/agriValueAddedData';
import { VA_LOW_BUDGET_SOURCING_GUIDE } from '../data/valueAddedExpansion';
import { formatINR } from '../data/agriOptions';
import type { AppSection } from '../types';
import { LiquidSelect } from './LiquidSelect';

export type VaModuleKey =
  | 'va_hub'
  | 'va_units'
  | 'va_prices'
  | 'va_planner'
  | 'va_calculator'
  | 'va_compare'
  | 'va_drying'
  | 'va_lab'
  | 'va_calendar'
  | 'va_tools'
  | 'va_reports'
  | 'va_database'
  | 'va_sources';

interface VaUnitRecord {
  id: string;
  name: string;
  cityState: string;
  unitType: 'Home / SHG' | 'Micro-Unit' | 'Commercial';
  capacityKgDay: number;
  budget: number;
  primaryProduct: string;
}

interface VaSavedBatch {
  id: string;
  batchName: string;
  productName: string;
  rawKg: number;
  finishedKg: number;
  totalCost: number;
  revenue: number;
  netProfit: number;
  status: 'Planned' | 'Processing' | 'Packed' | 'Sold';
  createdAt: string;
}

interface VaDryingZone {
  id: string;
  zoneName: string;
  crop: string;
  tempC: number;
  targetMoisturePct: number;
  currentMoisturePct: number;
  running: boolean;
  elapsedMin: number;
}

interface VaSopTask {
  id: string;
  text: string;
  done: boolean;
}

const KEYS = {
  units: 'agriprofit_va_units_v1',
  batches: 'agriprofit_va_batches_v1',
  zones: 'agriprofit_va_drying_v1',
  sops: 'agriprofit_va_sops_v1',
};

const DEFAULT_SOPS: VaSopTask[] = [
  { id: 'sop_1', text: 'Verify raw fruit/vegetable grading & wash in clean potable water', done: true },
  { id: 'sop_2', text: 'Sanitize SS blades, pulper mesh, trays & work tables before shift', done: false },
  { id: 'sop_3', text: 'Record Brix / pH / moisture % for every finished batch', done: false },
  { id: 'sop_4', text: 'Print batch number, FSSAI logo, Mfg & Best-Before dates on pouches', done: false },
  { id: 'sop_5', text: 'Store finished cartons elevated off floor in dry ventilated rack', done: false },
];

const DEFAULT_ZONES: VaDryingZone[] = [
  { id: 'z1', zoneName: 'Solar Dryer Bay A', crop: 'Mango / Banana Slices', tempC: 58, targetMoisturePct: 10, currentMoisturePct: 14, running: true, elapsedMin: 185 },
  { id: 'z2', zoneName: 'Cabinet Tray B', crop: 'Moringa Leaves', tempC: 44, targetMoisturePct: 8, currentMoisturePct: 9.5, running: false, elapsedMin: 240 },
  { id: 'z3', zoneName: 'Dehydration Rack C', crop: 'Onion / Tomato Flakes', tempC: 62, targetMoisturePct: 6, currentMoisturePct: 11, running: true, elapsedMin: 130 },
];

const DEFAULT_UNITS: VaUnitRecord[] = [
  { id: 'u1', name: 'Sample Solar Drying Micro-Unit', cityState: 'Coimbatore, TN', unitType: 'Micro-Unit', capacityKgDay: 250, budget: 450000, primaryProduct: 'Moringa & Banana Flour' },
];

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const PEAK_BUY_MONTHS: { crop: string; months: number[]; tip: string }[] = [
  { crop: 'Mango (Pulp / Aam Papad)', months: [3, 4, 5], tip: 'Buy ripe glut lots in Apr–Jun for lowest pulp cost.' },
  { crop: 'Tomato (Puree / Powder)', months: [0, 1, 7, 8, 11], tip: 'Lock winter & late-monsoon surplus under ₹12–15/kg.' },
  { crop: 'Amla (Juice / Candy)', months: [0, 10, 11], tip: 'Peak Vitamin-C harvest arrives Nov–Jan.' },
  { crop: 'Onion (Flakes / Birista)', months: [2, 3, 4, 5], tip: 'Rabi summer onions store best & dehydrate cleanly.' },
  { crop: 'Banana (Chips / Flour)', months: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], tip: 'Year-round processing across TN, KL & MH.' },
  { crop: 'Jackfruit (Flour / Chips)', months: [2, 3, 4, 5, 6], tip: 'Tender & ripe bulbs peak Mar–Jul.' },
  { crop: 'Turmeric & Ginger (Powder)', months: [1, 2, 3], tip: 'Post-harvest rhizome curing & grinding season.' },
  { crop: 'Jamun (Vinegar / Seed Powder)', months: [5, 6, 7], tip: 'Short monsoon harvest window — freeze pulp fast.' },
  { crop: 'Moringa Leaves (Powder)', months: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], tip: 'Harvest morning leaves every 45 days year-round.' },
  { crop: 'Grapes (Raisins)', months: [1, 2, 3], tip: 'Peak sugar Brix in Feb–Apr for golden raisins.' },
];

const FOOD_TECH_SOURCES = [
  { title: 'PMFME Portal (MoFPI)', url: 'https://pmfme.mofpi.gov.in/', desc: 'Apply for 35% credit-linked subsidy (up to ₹10 lakh) & ODOP list.' },
  { title: 'FSSAI FoSCoS Portal', url: 'https://foscos.fssai.gov.in/', desc: 'Mandatory Basic, State, or Central food safety licensing.' },
  { title: 'APEDA Export Portal', url: 'https://apeda.gov.in/', desc: 'Export RCMC, GI guidelines, buyer-seller meets & cold-chain schemes.' },
  { title: 'CFTRI Mysuru', url: 'https://cftri.res.in/', desc: 'Tested food processing technologies, SOP manuals & lab testing.' },
  { title: 'NIFTEM Kundli & Thanjavur', url: 'https://niftem.ac.in/', desc: 'Training courses, DPR templates & incubation center support.' },
  { title: 'ICAR-IIHR Bengaluru', url: 'https://www.iihr.res.in/', desc: 'Horticulture fruit & vegetable post-harvest & value-addition tech.' },
  { title: 'Agmarknet Mandi Rates', url: 'https://agmarknet.gov.in/', desc: 'Verify live raw fruit & vegetable buying prices before processing.' },
  { title: 'e-NAM National Market', url: 'https://www.enam.gov.in/', desc: 'Bulk farm-gate procurement across connected mandis in India.' },
];

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function saveJson<T>(key: string, value: T) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage errors
  }
}

interface ValueAddedModulesViewProps {
  module: VaModuleKey;
  onNavigate: (section: AppSection) => void;
  onAskAi: (prompt: string) => void;
  masked?: boolean;
}

export function ValueAddedModulesView({
  module,
  onNavigate,
  onAskAi,
  masked = false,
}: ValueAddedModulesViewProps) {
  const money = (v: number) => (masked ? '₹••••' : formatINR(Math.round(v)));

  const [units, setUnits] = useState<VaUnitRecord[]>(() => loadJson(KEYS.units, DEFAULT_UNITS));
  const [batches, setBatches] = useState<VaSavedBatch[]>(() => loadJson(KEYS.batches, []));
  const [zones, setZones] = useState<VaDryingZone[]>(() => loadJson(KEYS.zones, DEFAULT_ZONES));
  const [sops, setSops] = useState<VaSopTask[]>(() => loadJson(KEYS.sops, DEFAULT_SOPS));
  const [newSop, setNewSop] = useState('');

  // Unit form
  const [unitForm, setUnitForm] = useState({ name: '', cityState: '', unitType: 'Micro-Unit' as VaUnitRecord['unitType'], capacityKgDay: 200, budget: 300000, primaryProduct: 'Mango Pulp' });

  // Simulator & Calculator state
  const [simRawKg, setSimRawKg] = useState(500);
  const [simProcCost, setSimProcCost] = useState(20);
  const [simKind, setSimKind] = useState<'all' | 'fruit' | 'vegetable'>('all');
  const [simShowAll, setSimShowAll] = useState(false);
  const [calcProdId, setCalcProdId] = useState(VALUE_ADDED_ITEMS[0].id);
  const [calcRawKg, setCalcRawKg] = useState(250);
  const [calcPackSizeG, setCalcPackSizeG] = useState(250);
  const [calcBuyPrice, setCalcBuyPrice] = useState(VALUE_ADDED_ITEMS[0].rawPricePerKg);
  const [calcSellPrice, setCalcSellPrice] = useState(VALUE_ADDED_ITEMS[0].finishedPricePerKg);
  const [calcPackCost, setCalcPackCost] = useState(8);
  const [calcLabor, setCalcLabor] = useState(3500);

  // Compare state
  const [cmpIds, setCmpIds] = useState<[string, string, string]>(['va_mango', 'va_banana', 'va_tomato']);

  // Scenario Lab state
  const [labCapex, setLabCapex] = useState(600000);
  const [labSubsidyPct, setLabSubsidyPct] = useState(35);
  const [labInterest, setLabInterest] = useState(9);
  const [labYears, setLabYears] = useState(5);
  const [labMonthlyRev, setLabMonthlyRev] = useState(220000);
  const [labPriceDrop, setLabPriceDrop] = useState(0);

  // Price filter
  const [priceSearch, setPriceSearch] = useState('');

  // Tools state
  const [toolRawKg, setToolRawKg] = useState(100);
  const [toolStartMoist, setToolStartMoist] = useState(85);
  const [toolEndMoist, setToolEndMoist] = useState(10);
  const [toolPulpKg, setToolPulpKg] = useState(50);
  const [toolCurBrix, setToolCurBrix] = useState(14);
  const [toolTargetBrix, setToolTargetBrix] = useState(20);

  useEffect(() => saveJson(KEYS.units, units), [units]);
  useEffect(() => saveJson(KEYS.batches, batches), [batches]);
  useEffect(() => saveJson(KEYS.zones, zones), [zones]);
  useEffect(() => saveJson(KEYS.sops, sops), [sops]);

  // Live timer for running drying zones
  useEffect(() => {
    if (module !== 'va_drying') return;
    const t = setInterval(() => {
      setZones((prev) =>
        prev.map((z) => (z.running ? { ...z, elapsedMin: z.elapsedMin + 1 } : z)),
      );
    }, 60_000);
    return () => clearInterval(t);
  }, [module]);

  function saveBatchFromCalc(item: ValueAddedProductTip, rawKg: number, finKg: number, totalCost: number, revenue: number) {
    const rec: VaSavedBatch = {
      id: `batch_${Date.now()}`,
      batchName: `${item.name.split('(')[0].trim()} Batch`,
      productName: item.valueAddedProducts[0],
      rawKg,
      finishedKg: finKg,
      totalCost,
      revenue,
      netProfit: revenue - totalCost,
      status: 'Planned',
      createdAt: new Date().toLocaleDateString('en-IN'),
    };
    setBatches((prev) => [rec, ...prev]);
    onNavigate('va_database');
  }

  function exportCsv() {
    const header = 'Batch,Product,Raw Kg,Finished Kg,Total Cost,Revenue,Net Profit,Status,Date\n';
    const rows = batches
      .map((b) => `"${b.batchName}","${b.productName}",${b.rawKg},${b.finishedKg},${b.totalCost},${b.revenue},${b.netProfit},${b.status},${b.createdAt}`)
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'agri-value-added-batches.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  function exportJson() {
    const payload = { exportedAt: new Date().toISOString(), units, batches, dryingZones: zones };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'agri-value-added-backup.json';
    a.click();
    URL.revokeObjectURL(url);
  }

  const rankedSim = useMemo(() => {
    return VALUE_ADDED_ITEMS.filter((i) => simKind === 'all' || i.kind === simKind)
      .map((item) => {
        const finishedKg = (simRawKg * item.yieldPct) / 100;
        const totalCost = simRawKg * (item.rawPricePerKg + simProcCost);
        const revenue = finishedKg * item.finishedPricePerKg;
        const netProfit = revenue - totalCost;
        const roi = totalCost > 0 ? Math.round((netProfit / totalCost) * 100) : 0;
        return { item, finishedKg, totalCost, revenue, netProfit, roi };
      })
      .sort((a, b) => b.netProfit - a.netProfit);
  }, [simRawKg, simProcCost, simKind]);

  // ========== MODULE RENDERS ==========

  if (module === 'va_hub') {
    const done = sops.filter((s) => s.done).length;
    return (
      <div className="space-y-5">
        <section className="glass-panel rounded-2xl p-5 sm:p-6">
          <h1 className="font-display text-2xl font-bold text-[#10241B] dark:text-white">
            Processing Hub · Daily SOP &amp; Hygiene Checklist
          </h1>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
            Track food-safety tasks, FSSAI readiness, and jump cleanly into any value-added processing tool. ({done}/{sops.length} done today)
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {[
              { label: 'Profit Simulator', to: 'va_planner' as AppSection },
              { label: 'Batch Calculator', to: 'va_calculator' as AppSection },
              { label: 'Drying Console', to: 'va_drying' as AppSection },
              { label: 'PMFME Scenario Lab', to: 'va_lab' as AppSection },
              { label: 'Finished Prices', to: 'va_prices' as AppSection },
            ].map((link) => (
              <button
                key={link.to}
                type="button"
                onClick={() => onNavigate(link.to)}
                className="glass-sub inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-[#10241B] hover:bg-white/70 dark:text-white dark:hover:bg-white/10"
              >
                {link.label}
                <ArrowRight className="h-3 w-3 text-amber-600 dark:text-amber-300" />
              </button>
            ))}
          </div>
        </section>

        <section className="glass-panel rounded-2xl p-5 space-y-3">
          <h2 className="font-display text-lg font-bold text-[#10241B] dark:text-white">
            Daily Processing &amp; FSSAI Checklist
          </h2>
          <div className="space-y-2">
            {sops.map((task) => (
              <div key={task.id} className="glass-sub flex items-center justify-between gap-2 rounded-xl px-3.5 py-2.5">
                <button
                  type="button"
                  onClick={() => setSops((prev) => prev.map((t) => (t.id === task.id ? { ...t, done: !t.done } : t)))}
                  className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 text-left text-xs font-medium text-[#10241B] dark:text-slate-100"
                >
                  {task.done ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700 dark:text-[#34D399]" />
                  ) : (
                    <Circle className="h-4 w-4 shrink-0 text-slate-400" />
                  )}
                  <span className={task.done ? 'line-through opacity-65' : ''}>{task.text}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSops((prev) => prev.filter((t) => t.id !== task.id))}
                  aria-label="Remove task"
                  className="cursor-pointer p-1 text-slate-400 hover:text-rose-500"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newSop.trim()) return;
              setSops((prev) => [...prev, { id: `sop_${Date.now()}`, text: newSop.trim(), done: false }]);
              setNewSop('');
            }}
            className="flex gap-2 pt-2"
          >
            <input
              type="text"
              value={newSop}
              onChange={(e) => setNewSop(e.target.value)}
              placeholder="Add custom processing SOP task..."
              className="glass-sub h-10 flex-1 rounded-xl px-3 text-xs text-[#10241B] dark:text-white"
            />
            <button
              type="submit"
              className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-emerald-700 px-4 text-xs font-bold text-white dark:bg-[#34D399] dark:text-[#060E0B]"
            >
              <Plus className="h-4 w-4" />
              Add
            </button>
          </form>
        </section>
      </div>
    );
  }

  if (module === 'va_units') {
    return (
      <div className="space-y-5">
        <section className="glass-panel rounded-2xl p-5 sm:p-6">
          <h1 className="font-display text-2xl font-bold text-[#10241B] dark:text-white">
            My Processing Units
          </h1>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
            Save and organize all your drying units, pulping kitchens, SHG rooms, and cold-storage hubs.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!unitForm.name.trim()) return;
              setUnits((prev) => [{ id: `u_${Date.now()}`, ...unitForm }, ...prev]);
              setUnitForm({ name: '', cityState: '', unitType: 'Micro-Unit', capacityKgDay: 200, budget: 300000, primaryProduct: 'Mango Pulp' });
            }}
            className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
          >
            <input required value={unitForm.name} onChange={(e) => setUnitForm((f) => ({ ...f, name: e.target.value }))} placeholder="Unit Name (e.g., Erode Solar Dryer)" className="glass-sub h-10 rounded-xl px-3 text-xs text-[#10241B] dark:text-white" />
            <input required value={unitForm.cityState} onChange={(e) => setUnitForm((f) => ({ ...f, cityState: e.target.value }))} placeholder="City, State" className="glass-sub h-10 rounded-xl px-3 text-xs text-[#10241B] dark:text-white" />
            <LiquidSelect value={unitForm.unitType} onChange={(e) => setUnitForm((f) => ({ ...f, unitType: e.target.value as VaUnitRecord['unitType'] }))} aria-label="Unit scale type" className="glass-sub h-10 rounded-xl px-3 text-xs font-semibold text-[#10241B] dark:text-white">
              <option value="Home / SHG">Home / SHG</option>
              <option value="Micro-Unit">Micro-Unit</option>
              <option value="Commercial">Commercial</option>
            </LiquidSelect>
            <input type="number" min={10} value={unitForm.capacityKgDay} onChange={(e) => setUnitForm((f) => ({ ...f, capacityKgDay: Number(e.target.value) || 0 }))} placeholder="Capacity kg/day" className="glass-sub h-10 rounded-xl px-3 text-xs text-[#10241B] dark:text-white" />
            <input type="number" min={10000} value={unitForm.budget} onChange={(e) => setUnitForm((f) => ({ ...f, budget: Number(e.target.value) || 0 }))} placeholder="Budget ₹" className="glass-sub h-10 rounded-xl px-3 text-xs text-[#10241B] dark:text-white" />
            <button type="submit" className="glass-sheen inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-emerald-700 text-xs font-bold text-white dark:bg-[#34D399] dark:text-[#060E0B]">
              <Plus className="h-4 w-4" /> Save Processing Unit
            </button>
          </form>
        </section>

        <section className="grid gap-4 md:grid-cols-2">
          {units.map((u) => (
            <div key={u.id} className="glass-panel flex flex-col justify-between gap-3 rounded-2xl p-5">
              <div className="space-y-1">
                <span className="inline-block rounded-lg bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-800 dark:text-amber-300">{u.unitType}</span>
                <h3 className="font-display text-lg font-bold text-[#10241B] dark:text-white">{u.name}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300">{u.cityState} · {u.capacityKgDay} kg/day · {money(u.budget)}</p>
                <p className="text-xs font-semibold text-emerald-700 dark:text-[#34D399]">Focus: {u.primaryProduct}</p>
              </div>
              <div className="flex items-center justify-between gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setSimRawKg(Math.max(50, u.capacityKgDay));
                    onNavigate('va_planner');
                  }}
                  className="glass-sub cursor-pointer rounded-xl px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:text-[#34D399]"
                >
                  Simulate Profit
                </button>
                <button
                  type="button"
                  onClick={() => setUnits((prev) => prev.filter((x) => x.id !== u.id))}
                  className="cursor-pointer p-1.5 text-slate-400 hover:text-rose-500"
                  aria-label="Delete unit"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </section>
      </div>
    );
  }

  if (module === 'va_prices') {
    const q = priceSearch.trim().toLowerCase();
    const list = VALUE_ADDED_ITEMS.filter(
      (i) => !q || i.name.toLowerCase().includes(q) || i.valueAddedProducts.some((p) => p.toLowerCase().includes(q)),
    );
    return (
      <div className="space-y-5">
        <section className="glass-panel rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="flex items-center gap-2 font-display text-2xl font-bold text-[#10241B] dark:text-white">
                <TrendingUp className="h-5 w-5 text-amber-600 dark:text-amber-300" />
                Finished Product Prices (Raw vs. Processed)
              </h1>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Indian benchmark ₹/kg showing how processing lifts realization from farm-gate to finished pack.
              </p>
            </div>
            <input
              value={priceSearch}
              onChange={(e) => setPriceSearch(e.target.value)}
              placeholder="Filter produce or product..."
              className="glass-sub h-10 w-full rounded-xl px-3 text-xs sm:w-64 text-[#10241B] dark:text-white"
            />
          </div>

          <div className="space-y-2 sm:hidden">
            {list.map((i) => (
              <div key={i.id} className="glass-sub flex items-center justify-between gap-2 rounded-xl p-3">
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-[#10241B] dark:text-white">{i.name}</p>
                  <p className="truncate text-[11px] text-slate-500">{i.valueAddedProducts[0]}</p>
                </div>
                <div className="shrink-0 text-right font-mono text-xs">
                  <p className="font-bold text-emerald-700 dark:text-[#34D399]">{masked ? '₹•••' : `₹${i.rawPricePerKg}→₹${i.finishedPricePerKg}`}</p>
                  <p className="text-[10px] text-amber-600 dark:text-amber-300">{i.valueMultiplierLabel}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="liquid-scroll-x hidden rounded-xl sm:block">
            <table className="w-full min-w-[600px] text-left text-xs">
              <thead>
                <tr className="border-b border-[#10241B]/10 text-slate-500 dark:border-white/10">
                  <th className="pb-2 font-semibold">Produce</th>
                  <th className="pb-2 font-semibold">Flagship Product</th>
                  <th className="pb-2 text-right font-semibold">Raw ₹/kg</th>
                  <th className="pb-2 text-right font-semibold">Finished ₹/kg</th>
                  <th className="pb-2 text-right font-semibold">Yield %</th>
                  <th className="pb-2 text-right font-semibold">Value Jump</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#10241B]/10 dark:divide-white/10">
                {list.map((i) => (
                  <tr key={i.id}>
                    <td className="py-2.5 pr-3 font-bold text-[#10241B] dark:text-white">{i.name}</td>
                    <td className="py-2.5 pr-3 text-slate-600 dark:text-slate-300">{i.valueAddedProducts[0]}</td>
                    <td className="py-2.5 pr-3 text-right font-mono">{masked ? '•••' : `₹${i.rawPricePerKg}`}</td>
                    <td className="py-2.5 pr-3 text-right font-mono font-bold text-emerald-700 dark:text-[#34D399]">{masked ? '•••' : `₹${i.finishedPricePerKg}`}</td>
                    <td className="py-2.5 pr-3 text-right font-mono">{i.yieldPct}%</td>
                    <td className="py-2.5 text-right font-mono font-bold text-amber-600 dark:text-amber-300">{i.valueMultiplierLabel}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    );
  }

  if (module === 'va_planner') {
    return (
      <div className="w-full min-w-0 max-w-full space-y-5">
        <section className="glass-panel min-w-0 max-w-full rounded-2xl p-4 sm:p-5 space-y-4">
          <h1 className="font-display text-xl font-bold leading-snug text-[#10241B] dark:text-white sm:text-2xl">
            Value-Added Profit Simulator ({rankedSim.length} Products Ranked)
          </h1>
          <div className="grid min-w-0 gap-3 sm:grid-cols-3">
            <label className="min-w-0 space-y-1 text-xs">
              <span className="font-semibold text-slate-600 dark:text-slate-300">Raw Batch Size (kg)</span>
              <input type="number" min={10} value={simRawKg} onChange={(e) => setSimRawKg(Math.max(10, Number(e.target.value) || 0))} className="glass-sub h-10 w-full rounded-xl px-3 font-mono font-bold text-[#10241B] dark:text-white" />
            </label>
            <label className="min-w-0 space-y-1 text-xs">
              <span className="font-semibold text-slate-600 dark:text-slate-300">Processing Cost (₹/raw kg)</span>
              <input type="number" min={0} value={simProcCost} onChange={(e) => setSimProcCost(Math.max(0, Number(e.target.value) || 0))} className="glass-sub h-10 w-full rounded-xl px-3 font-mono font-bold text-[#10241B] dark:text-white" />
            </label>
            <label className="min-w-0 space-y-1 text-xs">
              <span className="font-semibold text-slate-600 dark:text-slate-300">Produce Focus</span>
              <LiquidSelect value={simKind} onChange={(e) => setSimKind(e.target.value as 'all' | 'fruit' | 'vegetable')} aria-label="Produce focus" className="glass-sub h-10 w-full rounded-xl px-3 text-xs font-semibold text-[#10241B] dark:text-white">
                <option value="all">All Value-Added Items ({VALUE_ADDED_ITEMS.length})</option>
                <option value="fruit">Fruits &amp; Orchard Only</option>
                <option value="vegetable">Vegetables, Spices &amp; Crops</option>
              </LiquidSelect>
            </label>
          </div>
        </section>

        <section className="grid min-w-0 gap-3 md:grid-cols-2">
          {(simShowAll ? rankedSim : rankedSim.slice(0, 16)).map((row, idx) => (
            <div
              key={row.item.id}
              className="glass-panel flex min-w-0 max-w-full flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0 flex-1 space-y-0.5">
                <p className="font-mono text-[10px] font-bold text-amber-600 dark:text-amber-300">
                  #{idx + 1} · {row.item.scale} · Yield {row.finishedKg.toFixed(1)} kg
                </p>
                <h3 className="break-words font-display text-sm font-bold leading-snug text-[#10241B] dark:text-white sm:truncate">
                  {row.item.name}
                </h3>
                <p className="break-words text-[11px] text-slate-500 dark:text-slate-400 sm:truncate">
                  {row.item.valueAddedProducts[0]}
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-[#10241B]/10 pt-2.5 dark:border-white/10 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0 sm:text-right">
                <div className="min-w-0">
                  <p className={`font-mono text-sm font-extrabold tabular-nums ${row.netProfit >= 0 ? 'text-emerald-700 dark:text-[#34D399]' : 'text-rose-600'}`}>
                    {money(row.netProfit)}
                  </p>
                  <p className="font-mono text-[11px] font-semibold text-amber-600 dark:text-amber-300">
                    ROI {row.roi}%
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => saveBatchFromCalc(row.item, simRawKg, row.finishedKg, row.totalCost, row.revenue)}
                  className="glass-sub inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold text-emerald-700 transition hover:bg-emerald-500/15 dark:text-[#34D399]"
                >
                  <Bookmark className="h-3 w-3" /> Save Batch
                </button>
              </div>
            </div>
          ))}
        </section>
        {rankedSim.length > 16 && (
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => setSimShowAll((v) => !v)}
              className="glass-panel cursor-pointer rounded-xl px-5 py-2.5 text-xs font-bold text-[#10241B] transition hover:border-amber-500/40 dark:text-white"
            >
              {simShowAll ? 'Show Top 16 Only' : `Show All ${rankedSim.length} Ranked Products`}
            </button>
          </div>
        )}
      </div>
    );
  }

  if (module === 'va_calculator') {
    const item = VALUE_ADDED_ITEMS.find((i) => i.id === calcProdId) ?? VALUE_ADDED_ITEMS[0];
    const finishedKg = Number(((calcRawKg * item.yieldPct) / 100).toFixed(1));
    const totalPacks = calcPackSizeG > 0 ? Math.floor((finishedKg * 1000) / calcPackSizeG) : 0;
    const rawTotal = calcRawKg * calcBuyPrice;
    const packTotal = totalPacks * calcPackCost;
    const totalCost = rawTotal + packTotal + calcLabor;
    const revenue = finishedKg * calcSellPrice;
    const netProfit = revenue - totalCost;
    const breakevenPerPack = totalPacks > 0 ? totalCost / totalPacks : 0;

    return (
      <div className="space-y-5">
        <section className="glass-panel rounded-2xl p-5 space-y-4">
          <h1 className="font-display text-2xl font-bold text-[#10241B] dark:text-white">
            Batch Input &amp; Packaging Calculator
          </h1>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <label className="space-y-1 text-xs">
              <span className="font-semibold">Select Produce</span>
              <LiquidSelect
                value={calcProdId}
                onChange={(e) => {
                  const next = VALUE_ADDED_ITEMS.find((x) => x.id === e.target.value) ?? VALUE_ADDED_ITEMS[0];
                  setCalcProdId(next.id);
                  setCalcBuyPrice(next.rawPricePerKg);
                  setCalcSellPrice(next.finishedPricePerKg);
                }}
                aria-label="Select produce"
                className="glass-sub h-10 w-full rounded-xl px-3 text-xs font-semibold text-[#10241B] dark:text-white"
              >
                {VALUE_ADDED_ITEMS.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
              </LiquidSelect>
            </label>
            <label className="space-y-1 text-xs"><span className="font-semibold">Raw Quantity (kg)</span><input type="number" min={1} value={calcRawKg} onChange={(e) => setCalcRawKg(Number(e.target.value) || 0)} className="glass-sub h-10 w-full rounded-xl px-3 font-mono font-bold text-[#10241B] dark:text-white" /></label>
            <label className="space-y-1 text-xs"><span className="font-semibold">Pack / Jar Size (grams)</span><input type="number" min={25} value={calcPackSizeG} onChange={(e) => setCalcPackSizeG(Number(e.target.value) || 100)} className="glass-sub h-10 w-full rounded-xl px-3 font-mono font-bold text-[#10241B] dark:text-white" /></label>
            <label className="space-y-1 text-xs"><span className="font-semibold">Raw Buying Price (₹/kg)</span><input type="number" min={1} value={calcBuyPrice} onChange={(e) => setCalcBuyPrice(Number(e.target.value) || 0)} className="glass-sub h-10 w-full rounded-xl px-3 font-mono font-bold text-[#10241B] dark:text-white" /></label>
            <label className="space-y-1 text-xs"><span className="font-semibold">Finished Selling Price (₹/kg)</span><input type="number" min={1} value={calcSellPrice} onChange={(e) => setCalcSellPrice(Number(e.target.value) || 0)} className="glass-sub h-10 w-full rounded-xl px-3 font-mono font-bold text-[#10241B] dark:text-white" /></label>
            <label className="space-y-1 text-xs"><span className="font-semibold">Pouch + Label Cost (₹/pack)</span><input type="number" min={0} value={calcPackCost} onChange={(e) => setCalcPackCost(Number(e.target.value) || 0)} className="glass-sub h-10 w-full rounded-xl px-3 font-mono font-bold text-[#10241B] dark:text-white" /></label>
            <label className="space-y-1 text-xs"><span className="font-semibold">Power + Labor + Spice (₹/batch)</span><input type="number" min={0} value={calcLabor} onChange={(e) => setCalcLabor(Number(e.target.value) || 0)} className="glass-sub h-10 w-full rounded-xl px-3 font-mono font-bold text-[#10241B] dark:text-white" /></label>
          </div>
          <div className="grid grid-cols-2 gap-3 pt-2 md:grid-cols-4">
            <div className="glass-sub rounded-xl p-3"><p className="text-[11px] text-slate-500">Finished Output</p><p className="font-mono text-lg font-bold text-[#10241B] dark:text-white">{finishedKg} kg ({totalPacks} packs)</p></div>
            <div className="glass-sub rounded-xl p-3"><p className="text-[11px] text-slate-500">Total Cost</p><p className="font-mono text-lg font-bold text-[#10241B] dark:text-white">{money(totalCost)}</p></div>
            <div className="glass-sub rounded-xl p-3"><p className="text-[11px] text-slate-500">Breakeven / Pack</p><p className="font-mono text-lg font-bold text-amber-600 dark:text-amber-300">{money(breakevenPerPack)}</p></div>
            <div className="rounded-xl bg-emerald-600/15 p-3"><p className="text-[11px] text-emerald-800 dark:text-emerald-200">Net Batch Profit</p><p className="font-mono text-lg font-bold text-emerald-700 dark:text-[#34D399]">{money(netProfit)}</p></div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => saveBatchFromCalc(item, calcRawKg, finishedKg, totalCost, revenue)} className="glass-sheen inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-bold text-white dark:bg-[#34D399] dark:text-[#060E0B]">
              <Bookmark className="h-4 w-4" /> Save to My Batches
            </button>
            <button type="button" onClick={() => onAskAi(`Suggest packaging material, shelf-life preservatives (natural), and label checklist for ${totalPacks} packs (${calcPackSizeG}g each) of ${item.valueAddedProducts[0]} from ${item.name}.`)} className="glass-sub inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-[#10241B] dark:text-white">
              <Sparkles className="h-4 w-4 text-emerald-700 dark:text-[#34D399]" /> Ask AI Packaging Plan
            </button>
          </div>
        </section>
      </div>
    );
  }

  if (module === 'va_compare') {
    const selectedItems = cmpIds.map((id) => VALUE_ADDED_ITEMS.find((i) => i.id === id) ?? VALUE_ADDED_ITEMS[0]);
    return (
      <div className="space-y-5">
        <section className="glass-panel rounded-2xl p-5 space-y-4">
          <h1 className="flex items-center gap-2 font-display text-2xl font-bold text-[#10241B] dark:text-white">
            <GitCompareArrows className="h-5 w-5 text-emerald-700 dark:text-[#34D399]" />
            Compare 3 Value-Added Products &amp; 3-Year Forecast
          </h1>
          <div className="grid gap-3 md:grid-cols-3">
            {[0, 1, 2].map((slot) => (
              <LiquidSelect
                key={slot}
                value={cmpIds[slot]}
                onChange={(e) => {
                  const next = [...cmpIds] as [string, string, string];
                  next[slot] = e.target.value;
                  setCmpIds(next);
                }}
                aria-label={`Compare product slot ${slot + 1}`}
                className="glass-sub h-10 rounded-xl px-3 text-xs font-semibold text-[#10241B] dark:text-white"
              >
                {VALUE_ADDED_ITEMS.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
              </LiquidSelect>
            ))}
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {selectedItems.map((it) => {
              const yr1 = (12000 * it.yieldPct / 100) * it.finishedPricePerKg - 12000 * (it.rawPricePerKg + 20);
              const yr2 = yr1 * 1.35;
              const yr3 = yr1 * 1.8;
              return (
                <div key={it.id} className="glass-sub rounded-2xl p-4 space-y-2.5">
                  <img src={it.image} alt={it.name} referrerPolicy="no-referrer" className="h-28 w-full rounded-xl object-cover" />
                  <h3 className="font-display text-sm font-bold text-[#10241B] dark:text-white">{it.name}</h3>
                  <p className="text-[11px] text-amber-600 dark:text-amber-300 font-bold">{it.valueMultiplierLabel} · {it.scale}</p>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300">Shelf Life: {it.processedShelfLife}</p>
                  <div className="space-y-1 border-t border-white/15 pt-2 font-mono text-[11px]">
                    <div className="flex justify-between"><span>Year 1 Est. Profit</span><span className="font-bold text-emerald-700 dark:text-[#34D399]">{money(yr1)}</span></div>
                    <div className="flex justify-between"><span>Year 2 (Scale +35%)</span><span className="font-bold text-emerald-700 dark:text-[#34D399]">{money(yr2)}</span></div>
                    <div className="flex justify-between"><span>Year 3 (Scale +80%)</span><span className="font-bold text-emerald-700 dark:text-[#34D399]">{money(yr3)}</span></div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    );
  }

  if (module === 'va_drying') {
    return (
      <div className="space-y-5">
        <section className="glass-panel rounded-2xl p-5">
          <h1 className="flex items-center gap-2 font-display text-2xl font-bold text-[#10241B] dark:text-white">
            <Flame className="h-5 w-5 text-amber-600 dark:text-amber-300" />
            Moisture &amp; Drying Console (Batch Tracker)
          </h1>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
            Track solar/electric tray dryers, target moisture levels, and run timers to preserve natural color and prevent mold.
          </p>
        </section>
        <section className="grid gap-4 md:grid-cols-3">
          {zones.map((z) => (
            <div key={z.id} className="glass-panel rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-bold text-[#10241B] dark:text-white">{z.zoneName}</h3>
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${z.running ? 'bg-emerald-500/20 text-emerald-700 dark:text-[#34D399]' : 'bg-slate-500/20 text-slate-600 dark:text-slate-300'}`}>
                  {z.running ? 'DRYING' : 'PAUSED'}
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300">{z.crop}</p>
              <div className="grid grid-cols-2 gap-2 font-mono text-xs">
                <div className="glass-sub rounded-lg p-2"><p className="text-[10px] text-slate-500">Temp</p><p className="font-bold">{z.tempC}°C</p></div>
                <div className="glass-sub rounded-lg p-2"><p className="text-[10px] text-slate-500">Runtime</p><p className="font-bold">{Math.floor(z.elapsedMin / 60)}h {z.elapsedMin % 60}m</p></div>
                <div className="glass-sub rounded-lg p-2"><p className="text-[10px] text-slate-500">Current %</p><p className="font-bold text-amber-600">{z.currentMoisturePct}%</p></div>
                <div className="glass-sub rounded-lg p-2"><p className="text-[10px] text-slate-500">Target %</p><p className="font-bold text-emerald-700 dark:text-[#34D399]">&lt; {z.targetMoisturePct}%</p></div>
              </div>
              <button
                type="button"
                onClick={() => setZones((prev) => prev.map((x) => (x.id === z.id ? { ...x, running: !x.running } : x)))}
                className={`w-full cursor-pointer rounded-xl py-2 text-xs font-bold ${z.running ? 'bg-rose-600 text-white' : 'bg-emerald-700 text-white dark:bg-[#34D399] dark:text-[#060E0B]'}`}
              >
                {z.running ? 'Pause Dryer' : 'Start Dryer Timer'}
              </button>
            </div>
          ))}
        </section>
      </div>
    );
  }

  if (module === 'va_lab') {
    const subsidyAmt = (labCapex * labSubsidyPct) / 100;
    const loanPrincipal = Math.max(0, labCapex - subsidyAmt);
    const r = labInterest / 1200;
    const n = labYears * 12;
    const emi = r > 0 ? (loanPrincipal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1) : loanPrincipal / Math.max(1, n);
    const stressedRev = labMonthlyRev * (1 + labPriceDrop / 100);
    const monthlyNetAfterEmi = stressedRev * 0.28 - emi;
    return (
      <div className="space-y-5">
        <section className="glass-panel rounded-2xl p-5 space-y-4">
          <h1 className="flex items-center gap-2 font-display text-2xl font-bold text-[#10241B] dark:text-white">
            <FlaskConical className="h-5 w-5 text-emerald-700 dark:text-[#34D399]" />
            Scenario Lab — PMFME 35% Subsidy &amp; Loan Stress Test
          </h1>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <label className="space-y-1 text-xs"><span className="font-semibold">Machinery &amp; Setup Capex (₹)</span><input type="number" value={labCapex} onChange={(e) => setLabCapex(Number(e.target.value) || 0)} className="glass-sub h-10 w-full rounded-xl px-3 font-mono font-bold text-[#10241B] dark:text-white" /></label>
            <label className="space-y-1 text-xs"><span className="font-semibold">PMFME Subsidy % (max 35%)</span><input type="number" max={50} min={0} value={labSubsidyPct} onChange={(e) => setLabSubsidyPct(Number(e.target.value) || 0)} className="glass-sub h-10 w-full rounded-xl px-3 font-mono font-bold text-[#10241B] dark:text-white" /></label>
            <label className="space-y-1 text-xs"><span className="font-semibold">Loan Interest %</span><input type="number" step="0.5" value={labInterest} onChange={(e) => setLabInterest(Number(e.target.value) || 0)} className="glass-sub h-10 w-full rounded-xl px-3 font-mono font-bold text-[#10241B] dark:text-white" /></label>
            <label className="space-y-1 text-xs"><span className="font-semibold">Loan Tenure (Years)</span><input type="number" min={1} max={15} value={labYears} onChange={(e) => setLabYears(Number(e.target.value) || 1)} className="glass-sub h-10 w-full rounded-xl px-3 font-mono font-bold text-[#10241B] dark:text-white" /></label>
            <label className="space-y-1 text-xs"><span className="font-semibold">Expected Monthly Revenue (₹)</span><input type="number" value={labMonthlyRev} onChange={(e) => setLabMonthlyRev(Number(e.target.value) || 0)} className="glass-sub h-10 w-full rounded-xl px-3 font-mono font-bold text-[#10241B] dark:text-white" /></label>
            <label className="space-y-1 text-xs"><span className="font-semibold">Market Price Stress ({labPriceDrop}%)</span><input type="range" min={-30} max={25} value={labPriceDrop} onChange={(e) => setLabPriceDrop(Number(e.target.value))} className="w-full accent-emerald-600" /></label>
          </div>
          <div className="grid grid-cols-2 gap-3 pt-2 md:grid-cols-4">
            <div className="glass-sub rounded-xl p-3"><p className="text-[11px] text-slate-500">Subsidy Grant</p><p className="font-mono text-lg font-bold text-amber-600 dark:text-amber-300">{money(subsidyAmt)}</p></div>
            <div className="glass-sub rounded-xl p-3"><p className="text-[11px] text-slate-500">Net Loan Amount</p><p className="font-mono text-lg font-bold text-[#10241B] dark:text-white">{money(loanPrincipal)}</p></div>
            <div className="glass-sub rounded-xl p-3"><p className="text-[11px] text-slate-500">Monthly EMI</p><p className="font-mono text-lg font-bold text-[#10241B] dark:text-white">{money(emi)}</p></div>
            <div className="rounded-xl bg-emerald-600/15 p-3"><p className="text-[11px] text-emerald-800 dark:text-emerald-200">Surplus After EMI</p><p className={`font-mono text-lg font-bold ${monthlyNetAfterEmi >= 0 ? 'text-emerald-700 dark:text-[#34D399]' : 'text-rose-600'}`}>{money(monthlyNetAfterEmi)}</p></div>
          </div>
        </section>
      </div>
    );
  }

  if (module === 'va_calendar') {
    return (
      <div className="space-y-5">
        <section className="glass-panel rounded-2xl p-5 space-y-4">
          <h1 className="flex items-center gap-2 font-display text-2xl font-bold text-[#10241B] dark:text-white">
            <CalendarRange className="h-5 w-5 text-emerald-700 dark:text-[#34D399]" />
            12-Month Harvest-Glut Buying &amp; Processing Calendar
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            Highlighted green months show peak surplus harvest windows across India — buy cheapest and lock 12–18 months of value-added stock.
          </p>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 sm:hidden">
            Swipe sideways to view full calendar →
          </p>
          <div className="liquid-scroll-x rounded-xl border border-[#10241B]/10 bg-white/25 p-2 dark:border-white/10 dark:bg-black/20">
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead>
                <tr className="border-b border-[#10241B]/10 text-slate-500 dark:border-white/10">
                  <th className="pb-2 font-semibold">Produce / Product</th>
                  {MONTHS.map((m) => <th key={m} className="pb-2 text-center font-mono">{m}</th>)}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#10241B]/10 dark:divide-white/10">
                {PEAK_BUY_MONTHS.map((row) => (
                  <tr key={row.crop}>
                    <td className="py-2.5 pr-3">
                      <p className="font-bold text-[#10241B] dark:text-white">{row.crop}</p>
                      <p className="text-[10px] text-slate-500">{row.tip}</p>
                    </td>
                    {MONTHS.map((_, mIdx) => (
                      <td key={mIdx} className="py-2.5 text-center">
                        <span className={`inline-block h-5 w-5 rounded-md ${row.months.includes(mIdx) ? 'bg-emerald-600 dark:bg-[#34D399]' : 'bg-slate-200/60 dark:bg-white/10'}`} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    );
  }

  if (module === 'va_tools') {
    const dryYield = toolRawKg * ((100 - toolStartMoist) / Math.max(1, 100 - toolEndMoist));
    const sugarToAdd = toolPulpKg * Math.max(0, (toolTargetBrix - toolCurBrix) / Math.max(1, 100 - toolTargetBrix));
    return (
      <div className="grid min-w-0 gap-5 md:grid-cols-2">
        <section className="glass-panel min-w-0 rounded-2xl p-4 sm:p-5 space-y-3">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-[#10241B] dark:text-white">
            <Wrench className="h-4 w-4 text-emerald-700 dark:text-[#34D399]" />
            Dehydration Yield Calculator
          </h2>
          <div className="grid grid-cols-1 gap-2 text-xs sm:grid-cols-3">
            <label className="space-y-1"><span>Raw kg</span><input type="number" value={toolRawKg} onChange={(e) => setToolRawKg(Number(e.target.value) || 0)} className="glass-sub h-9 w-full rounded-lg px-2 font-mono font-bold text-[#10241B] dark:text-white" /></label>
            <label className="space-y-1"><span>Start %</span><input type="number" value={toolStartMoist} onChange={(e) => setToolStartMoist(Number(e.target.value) || 0)} className="glass-sub h-9 w-full rounded-lg px-2 font-mono font-bold text-[#10241B] dark:text-white" /></label>
            <label className="space-y-1"><span>Final %</span><input type="number" value={toolEndMoist} onChange={(e) => setToolEndMoist(Number(e.target.value) || 0)} className="glass-sub h-9 w-full rounded-lg px-2 font-mono font-bold text-[#10241B] dark:text-white" /></label>
          </div>
          <div className="rounded-xl bg-emerald-600/15 p-3 font-mono text-sm font-bold text-emerald-700 dark:text-[#34D399]">
            Expected Dry Powder / Flakes: {dryYield.toFixed(2)} kg
          </div>
        </section>

        <section className="glass-panel min-w-0 rounded-2xl p-4 sm:p-5 space-y-3">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-[#10241B] dark:text-white">
            <Wrench className="h-4 w-4 text-amber-600 dark:text-amber-300" />
            Brix Sweetness / Pulp Adjuster
          </h2>
          <div className="grid grid-cols-1 gap-2 text-xs sm:grid-cols-3">
            <label className="space-y-1"><span>Pulp kg</span><input type="number" value={toolPulpKg} onChange={(e) => setToolPulpKg(Number(e.target.value) || 0)} className="glass-sub h-9 w-full rounded-lg px-2 font-mono font-bold text-[#10241B] dark:text-white" /></label>
            <label className="space-y-1"><span>Current °Bx</span><input type="number" value={toolCurBrix} onChange={(e) => setToolCurBrix(Number(e.target.value) || 0)} className="glass-sub h-9 w-full rounded-lg px-2 font-mono font-bold text-[#10241B] dark:text-white" /></label>
            <label className="space-y-1"><span>Target °Bx</span><input type="number" value={toolTargetBrix} onChange={(e) => setToolTargetBrix(Number(e.target.value) || 0)} className="glass-sub h-9 w-full rounded-lg px-2 font-mono font-bold text-[#10241B] dark:text-white" /></label>
          </div>
          <div className="rounded-xl bg-amber-500/15 p-3 font-mono text-sm font-bold text-amber-700 dark:text-amber-300">
            Add Natural Sweetener / Sugar: {sugarToAdd.toFixed(2)} kg
          </div>
        </section>
      </div>
    );
  }

  if (module === 'va_reports') {
    const totalProfit = batches.reduce((s, b) => s + b.netProfit, 0);
    return (
      <section className="glass-panel min-w-0 rounded-2xl p-4 sm:p-6 space-y-4">
        <h1 className="font-display text-xl font-bold text-[#10241B] dark:text-white sm:text-2xl">
          Value-Added Reports &amp; Export
        </h1>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="glass-sub min-w-0 rounded-xl p-3"><p className="text-[11px] text-slate-500">Saved Units</p><p className="font-mono text-xl font-bold text-[#10241B] dark:text-white">{units.length}</p></div>
          <div className="glass-sub min-w-0 rounded-xl p-3"><p className="text-[11px] text-slate-500">Saved Batches</p><p className="font-mono text-xl font-bold text-[#10241B] dark:text-white">{batches.length}</p></div>
          <div className="min-w-0 rounded-xl bg-emerald-600/15 p-3"><p className="text-[11px] text-emerald-800 dark:text-emerald-200">Total Projected Profit</p><p className="break-words font-mono text-xl font-bold text-emerald-700 dark:text-[#34D399]">{money(totalProfit)}</p></div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={exportCsv} className="glass-sheen inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-bold text-white dark:bg-[#34D399] dark:text-[#060E0B]">
            <Download className="h-4 w-4" /> Download Batches CSV
          </button>
          <button type="button" onClick={exportJson} className="glass-sub inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-[#10241B] dark:text-white">
            <Download className="h-4 w-4" /> Export Full JSON Backup
          </button>
        </div>
      </section>
    );
  }

  if (module === 'va_database') {
    const order: VaSavedBatch['status'][] = ['Planned', 'Processing', 'Packed', 'Sold'];
    return (
      <section className="glass-panel rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="flex items-center gap-2 font-display text-2xl font-bold text-[#10241B] dark:text-white">
            <Database className="h-5 w-5 text-emerald-700 dark:text-[#34D399]" />
            My Saved Processing Batches
          </h1>
          <button type="button" onClick={() => onNavigate('va_calculator')} className="glass-sheen cursor-pointer rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-bold text-white dark:bg-[#34D399] dark:text-[#060E0B]">
            + New Batch
          </button>
        </div>
        {batches.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">
            No saved batches yet. Use the Profit Simulator or Batch Calculator to save your first production batch!
          </p>
        ) : (
          <div className="space-y-2.5">
            {batches.map((b) => (
              <div key={b.id} className="glass-sub flex flex-wrap items-center justify-between gap-3 rounded-xl p-3.5">
                <div className="min-w-0">
                  <p className="font-bold text-sm text-[#10241B] dark:text-white">{b.batchName}</p>
                  <p className="text-xs text-slate-500">{b.productName} · {b.rawKg} kg → {b.finishedKg} kg · {b.createdAt}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-emerald-700 dark:text-[#34D399]">{money(b.netProfit)}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setBatches((prev) =>
                        prev.map((x) =>
                          x.id === b.id
                            ? { ...x, status: order[(order.indexOf(x.status) + 1) % order.length] }
                            : x,
                        ),
                      )
                    }
                    className="cursor-pointer rounded-lg bg-amber-500/20 px-2.5 py-1 text-[11px] font-bold text-amber-800 dark:text-amber-300"
                  >
                    {b.status}
                  </button>
                  <button
                    type="button"
                    onClick={() => setBatches((prev) => prev.filter((x) => x.id !== b.id))}
                    aria-label="Delete batch"
                    className="cursor-pointer p-1 text-slate-400 hover:text-rose-500"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    );
  }

  return (
    <section className="space-y-4">
      <div className="glass-panel rounded-2xl p-5">
        <h1 className="flex items-center gap-2 font-display text-2xl font-bold text-[#10241B] dark:text-white">
          <Globe className="h-5 w-5 text-emerald-700 dark:text-[#34D399]" />
          Trusted Food Processing &amp; Export Sources
        </h1>
        <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
          Official Indian government portals for PMFME subsidies, FSSAI licensing, APEDA exports, and food-tech R&amp;D.
        </p>
      </div>
      <div className="glass-panel rounded-2xl p-5">
        <h2 className="font-display text-base font-bold text-[#10241B] dark:text-white">
          Low-Budget Value-Added Sourcing Guide (India)
        </h2>
        <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
          How to source raw produce, machines, glass jars/pouches, FSSAI licenses, and first buyers at minimum cost.
        </p>
        <div className="mt-4 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {VA_LOW_BUDGET_SOURCING_GUIDE.map((row) => (
            <div key={row.id} className="glass-sub flex flex-col justify-between gap-2 rounded-xl p-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                  {row.approxSaving}
                </p>
                <h3 className="mt-0.5 font-display text-sm font-bold text-[#10241B] dark:text-white">
                  {row.need}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  <strong>Where:</strong> {row.whereToGet}
                </p>
              </div>
              <p className="border-t border-[#10241B]/10 pt-2 text-[11px] leading-relaxed text-slate-600 dark:border-white/10 dark:text-slate-300">
                <strong className="text-[#10241B] dark:text-white">Tip:</strong> {row.howToSave}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {FOOD_TECH_SOURCES.map((s) => (
          <a
            key={s.url}
            href={s.url}
            target="_blank"
            rel="noopener noreferrer"
            className="glass-panel flex items-start justify-between gap-3 rounded-2xl p-4 transition hover:border-emerald-500/40"
          >
            <div className="space-y-1">
              <h3 className="font-display text-sm font-bold text-[#10241B] dark:text-white">{s.title}</h3>
              <p className="text-xs text-slate-600 dark:text-slate-300">{s.desc}</p>
            </div>
            <ExternalLink className="h-4 w-4 shrink-0 text-emerald-700 dark:text-[#34D399]" />
          </a>
        ))}
      </div>
    </section>
  );
}
