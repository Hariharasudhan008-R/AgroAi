import { useMemo, useState } from 'react';
import {
  Calculator,
  Droplets,
  IndianRupee,
  RotateCcw,
  Sparkles,
  Sprout,
  TrendingUp,
} from 'lucide-react';
import { LiquidSelect } from './LiquidSelect';
import { AGRI_OPTIONS } from '../data/agriOptions';
import { getCropMaterialsAndSourcing } from '../data/indianEdibleExpansion';
import type { AgriOption } from '../types';

type LandUnit = 'acre' | 'hectare' | 'cent' | 'gunta' | 'bigha';

interface CropPreset {
  id: string;
  name: string;
  season: string;
  durationMonths: number;
  seedRateKgPerAcre: number;
  seedUnit: string;
  seedCostPerUnit: number;
  nKgPerAcre: number;
  pKgPerAcre: number;
  kKgPerAcre: number;
  waterLitersPerAcre: number;
  laborAndInputPerAcre: number;
  expectedYieldQuintalPerAcre: number;
  expectedPricePerQuintal: number;
  spacing: string;
}

const UNIT_TO_ACRE: Record<LandUnit, number> = {
  acre: 1,
  hectare: 2.47105,
  cent: 0.01,
  gunta: 0.025,
  bigha: 0.62,
};

const CROP_PRESETS: CropPreset[] = [
  {
    id: 'paddy',
    name: 'Paddy / Rice (SRI)',
    season: 'Kharif / Rabi',
    durationMonths: 4,
    seedRateKgPerAcre: 6,
    seedUnit: 'kg',
    seedCostPerUnit: 65,
    nKgPerAcre: 48,
    pKgPerAcre: 24,
    kKgPerAcre: 20,
    waterLitersPerAcre: 3200000,
    laborAndInputPerAcre: 21500,
    expectedYieldQuintalPerAcre: 26,
    expectedPricePerQuintal: 2320,
    spacing: '25 × 25 cm',
  },
  {
    id: 'turmeric',
    name: 'Turmeric (High Curcumin)',
    season: 'Kharif',
    durationMonths: 8,
    seedRateKgPerAcre: 800,
    seedUnit: 'kg rhizome',
    seedCostPerUnit: 38,
    nKgPerAcre: 50,
    pKgPerAcre: 25,
    kKgPerAcre: 50,
    waterLitersPerAcre: 2800000,
    laborAndInputPerAcre: 42000,
    expectedYieldQuintalPerAcre: 22,
    expectedPricePerQuintal: 13800,
    spacing: '45 × 20 cm',
  },
  {
    id: 'banana',
    name: 'Banana (G9 Tissue Culture)',
    season: 'Year-Round',
    durationMonths: 11,
    seedRateKgPerAcre: 1200,
    seedUnit: 'saplings',
    seedCostPerUnit: 16,
    nKgPerAcre: 90,
    pKgPerAcre: 30,
    kKgPerAcre: 110,
    waterLitersPerAcre: 4100000,
    laborAndInputPerAcre: 56000,
    expectedYieldQuintalPerAcre: 260,
    expectedPricePerQuintal: 1150,
    spacing: '1.8 × 1.8 m',
  },
  {
    id: 'tomato',
    name: 'Tomato (Hybrid Drip)',
    season: 'Rabi / Zaid',
    durationMonths: 4,
    seedRateKgPerAcre: 0.12,
    seedUnit: 'kg seed',
    seedCostPerUnit: 24000,
    nKgPerAcre: 60,
    pKgPerAcre: 35,
    kKgPerAcre: 40,
    waterLitersPerAcre: 1850000,
    laborAndInputPerAcre: 36000,
    expectedYieldQuintalPerAcre: 140,
    expectedPricePerQuintal: 1250,
    spacing: '90 × 45 cm',
  },
  {
    id: 'groundnut',
    name: 'Groundnut (Oilseed)',
    season: 'Kharif / Rabi',
    durationMonths: 3.5,
    seedRateKgPerAcre: 50,
    seedUnit: 'kg kernel',
    seedCostPerUnit: 120,
    nKgPerAcre: 12,
    pKgPerAcre: 24,
    kKgPerAcre: 18,
    waterLitersPerAcre: 1400000,
    laborAndInputPerAcre: 17500,
    expectedYieldQuintalPerAcre: 11,
    expectedPricePerQuintal: 6780,
    spacing: '30 × 10 cm',
  },
  {
    id: 'sugarcane',
    name: 'Sugarcane (Drip Fertigation)',
    season: 'Year-Round',
    durationMonths: 12,
    seedRateKgPerAcre: 3000,
    seedUnit: 'kg setts',
    seedCostPerUnit: 4,
    nKgPerAcre: 110,
    pKgPerAcre: 40,
    kKgPerAcre: 60,
    waterLitersPerAcre: 5200000,
    laborAndInputPerAcre: 45000,
    expectedYieldQuintalPerAcre: 480,
    expectedPricePerQuintal: 340,
    spacing: '150 × 60 cm',
  },
  {
    id: 'cotton',
    name: 'Cotton (Black Soil)',
    season: 'Kharif',
    durationMonths: 5.5,
    seedRateKgPerAcre: 1.5,
    seedUnit: 'kg seed',
    seedCostPerUnit: 1900,
    nKgPerAcre: 45,
    pKgPerAcre: 22,
    kKgPerAcre: 22,
    waterLitersPerAcre: 1700000,
    laborAndInputPerAcre: 24000,
    expectedYieldQuintalPerAcre: 10,
    expectedPricePerQuintal: 7120,
    spacing: '90 × 60 cm',
  },
  {
    id: 'onion',
    name: 'Red Onion (Bellary / Small)',
    season: 'Rabi / Kharif',
    durationMonths: 3.5,
    seedRateKgPerAcre: 4,
    seedUnit: 'kg seed',
    seedCostPerUnit: 1650,
    nKgPerAcre: 40,
    pKgPerAcre: 24,
    kKgPerAcre: 32,
    waterLitersPerAcre: 1600000,
    laborAndInputPerAcre: 28000,
    expectedYieldQuintalPerAcre: 85,
    expectedPricePerQuintal: 1850,
    spacing: '15 × 10 cm',
  },
  {
    id: 'ragi',
    name: 'Ragi / Finger Millet',
    season: 'Kharif / Rainfed',
    durationMonths: 3.5,
    seedRateKgPerAcre: 4,
    seedUnit: 'kg seed',
    seedCostPerUnit: 85,
    nKgPerAcre: 24,
    pKgPerAcre: 16,
    kKgPerAcre: 16,
    waterLitersPerAcre: 950000,
    laborAndInputPerAcre: 11500,
    expectedYieldQuintalPerAcre: 12,
    expectedPricePerQuintal: 4290,
    spacing: '25 × 10 cm',
  },
  {
    id: 'chilli',
    name: 'Green Chilli (Hybrid)',
    season: 'Kharif / Rabi',
    durationMonths: 5,
    seedRateKgPerAcre: 0.25,
    seedUnit: 'kg seed',
    seedCostPerUnit: 14500,
    nKgPerAcre: 52,
    pKgPerAcre: 28,
    kKgPerAcre: 32,
    waterLitersPerAcre: 1750000,
    laborAndInputPerAcre: 34000,
    expectedYieldQuintalPerAcre: 65,
    expectedPricePerQuintal: 2600,
    spacing: '75 × 45 cm',
  },
  {
    id: 'wheat',
    name: 'Wheat (High-Yield HD)',
    season: 'Rabi',
    durationMonths: 4.5,
    seedRateKgPerAcre: 40,
    seedUnit: 'kg seed',
    seedCostPerUnit: 45,
    nKgPerAcre: 48,
    pKgPerAcre: 24,
    kKgPerAcre: 16,
    waterLitersPerAcre: 1900000,
    laborAndInputPerAcre: 16500,
    expectedYieldQuintalPerAcre: 21,
    expectedPricePerQuintal: 2425,
    spacing: '20 cm rows',
  },
  {
    id: 'cardamom',
    name: 'Cardamom (Spice Estate)',
    season: 'Perennial',
    durationMonths: 12,
    seedRateKgPerAcre: 450,
    seedUnit: 'suckers',
    seedCostPerUnit: 35,
    nKgPerAcre: 30,
    pKgPerAcre: 30,
    kKgPerAcre: 60,
    waterLitersPerAcre: 2400000,
    laborAndInputPerAcre: 62000,
    expectedYieldQuintalPerAcre: 1.8,
    expectedPricePerQuintal: 185000,
    spacing: '2.5 × 2.5 m',
  },
];

function derivePresetFromOption(opt: AgriOption): CropPreset {
  const hay = `${opt.id} ${opt.name} ${opt.payback}`.toLowerCase();
  const isPerennial = /year|perennial|long-life|orchard/.test(hay);
  const isSpice = /spice|pepper|cardamom|cinnamon|clove|nutmeg|fennel|ajwain|cumin|kalonji|bayleaf|saffron|turmeric|ginger|garlic/.test(hay);
  const isFruit = /banana|mango|pomegranate|grapes|apple|papaya|guava|citrus|orange|mosambi|pomelo|coconut|cashew|almond|walnut|pistachio|pecan|pineapple|litchi|longan|rambutan|mangosteen|jackfruit|amla|sapota|custard|fig|jamun|avocado|tamarind|dates|pear|peach|plum|apricot|kiwi|persimmon|star_fruit|passion|ber_jujube|bael|phalsa|mulberry|karonda|loquat|kokum|berry|berries|melon|strawberry/.test(hay);
  const isLeafy = /spinach|greens|keerai|amaranth|gongura|basella|lettuce|celery|coriander leaf|curry leaf|betel|methi/.test(hay);
  const isVenture = opt.type === 'venture';

  let season = 'Kharif / Rabi';
  if (/rabi/.test(hay)) season = 'Rabi';
  else if (/zaid|summer|melon/.test(hay)) season = 'Zaid';
  else if (isPerennial || isVenture) season = 'Year-Round';
  else if (/kharif|monsoon/.test(hay)) season = 'Kharif';

  let durationMonths = 4;
  const mMatch = opt.payback.match(/(\d+(?:\.\d+)?)\s*(?:–|-)?\s*(\d+(?:\.\d+)?)?\s*month/i);
  const dMatch = opt.payback.match(/(\d+)\s*day/i);
  if (dMatch) durationMonths = Math.max(1, Math.round(Number(dMatch[1]) / 30));
  else if (mMatch) durationMonths = Math.max(1, Math.round(Number(mMatch[2] || mMatch[1])));
  else if (isPerennial) durationMonths = 12;

  const baseSeedCost = Math.round(opt.baseInvestmentPerUnit * 0.25);
  const seedRateKgPerAcre = isVenture ? 1 : isFruit && isPerennial ? 160 : isLeafy ? 3 : 8;
  const seedUnit = isVenture ? 'starter unit' : isFruit && isPerennial ? 'saplings' : 'kg seed';
  const seedCostPerUnit = Math.max(1, Math.round(baseSeedCost / seedRateKgPerAcre));
  const expectedYieldQuintalPerAcre = isSpice ? 8 : isFruit ? 85 : isLeafy ? 45 : isVenture ? 25 : 22;
  const expectedPricePerQuintal = Math.max(100, Math.round(opt.baseRevenuePerUnit / expectedYieldQuintalPerAcre));

  return {
    id: opt.id,
    name: opt.name,
    season,
    durationMonths,
    seedRateKgPerAcre,
    seedUnit,
    seedCostPerUnit,
    nKgPerAcre: isVenture ? 0 : isFruit ? 55 : isLeafy ? 30 : 40,
    pKgPerAcre: isVenture ? 0 : isFruit ? 25 : 20,
    kKgPerAcre: isVenture ? 0 : isFruit ? 50 : 25,
    waterLitersPerAcre: /very low/.test(opt.waterNeed.toLowerCase())
      ? 900000
      : /low/.test(opt.waterNeed.toLowerCase())
        ? 1400000
        : /high/.test(opt.waterNeed.toLowerCase())
          ? 3400000
          : 2100000,
    laborAndInputPerAcre: Math.round(opt.baseExpensePerUnit),
    expectedYieldQuintalPerAcre,
    expectedPricePerQuintal,
    spacing: isVenture ? 'Modular Unit' : isFruit && isPerennial ? '5 × 5 m' : isLeafy ? '20 × 10 cm' : '60 × 30 cm',
  };
}

const ALL_CROP_PRESETS: CropPreset[] = (() => {
  const existingIds = new Set(CROP_PRESETS.map((c) => c.id));
  const existingNames = new Set(CROP_PRESETS.map((c) => c.name.toLowerCase().slice(0, 10)));
  const extras = AGRI_OPTIONS.filter(
    (opt) => !existingIds.has(opt.id) && !existingNames.has(opt.name.toLowerCase().slice(0, 10)),
  ).map(derivePresetFromOption);
  return [...CROP_PRESETS, ...extras];
})();

interface CropCalculatorViewProps {
  onAskAi: (prompt: string) => void;
  masked?: boolean;
}

function formatInr(n: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(n));
}

export function CropCalculatorView({ onAskAi, masked = false }: CropCalculatorViewProps) {
  const [presetId, setPresetId] = useState<string>(ALL_CROP_PRESETS[0].id);
  const [cropSearch, setCropSearch] = useState<string>('');
  const preset = ALL_CROP_PRESETS.find((c) => c.id === presetId) ?? ALL_CROP_PRESETS[0];

  const matchingPresets = useMemo(() => {
    const q = cropSearch.trim().toLowerCase();
    if (!q) return ALL_CROP_PRESETS;
    return ALL_CROP_PRESETS.filter((c) => `${c.name} ${c.season}`.toLowerCase().includes(q));
  }, [cropSearch]);

  const [area, setArea] = useState<number>(2);
  const [unit, setUnit] = useState<LandUnit>('acre');
  const [seedRate, setSeedRate] = useState<number>(preset.seedRateKgPerAcre);
  const [seedCost, setSeedCost] = useState<number>(preset.seedCostPerUnit);
  const [laborInput, setLaborInput] = useState<number>(preset.laborAndInputPerAcre);
  const [yieldPerAcre, setYieldPerAcre] = useState<number>(preset.expectedYieldQuintalPerAcre);
  const [mandiPrice, setMandiPrice] = useState<number>(preset.expectedPricePerQuintal);
  const [dripEnabled, setDripEnabled] = useState<boolean>(true);

  function selectPreset(id: string) {
    const next = ALL_CROP_PRESETS.find((c) => c.id === id);
    if (!next) return;
    setPresetId(id);
    setSeedRate(next.seedRateKgPerAcre);
    setSeedCost(next.seedCostPerUnit);
    setLaborInput(next.laborAndInputPerAcre);
    setYieldPerAcre(next.expectedYieldQuintalPerAcre);
    setMandiPrice(next.expectedPricePerQuintal);
  }

  const calc = useMemo(() => {
    const acres = Math.max(0.01, area * UNIT_TO_ACRE[unit]);
    const totalSeeds = seedRate * acres;
    const totalSeedCost = totalSeeds * seedCost;

    // NPK -> Commercial fertilizer bags (DAP 18%N 46%P, Urea 46%N, MOP 60%K)
    const dapKg = ((preset.pKgPerAcre * acres) / 0.46);
    const nFromDap = dapKg * 0.18;
    const remN = Math.max(0, preset.nKgPerAcre * acres - nFromDap);
    const ureaKg = remN / 0.46;
    const mopKg = (preset.kKgPerAcre * acres) / 0.6;

    const dapBags = Math.ceil(dapKg / 50);
    const ureaBags = Math.ceil(ureaKg / 45);
    const mopBags = Math.ceil(mopKg / 50);

    // Subsidized approximate bag prices in India
    const fertilizerCost = dapBags * 1350 + ureaBags * 267 + mopBags * 1650;
    const totalLaborInput = laborInput * acres;
    const totalCost = totalSeedCost + fertilizerCost + totalLaborInput;

    const waterFactor = dripEnabled ? 0.62 : 1;
    const totalWaterLiters = preset.waterLitersPerAcre * acres * waterFactor;
    const totalWaterLakhs = totalWaterLiters / 100_000;

    const totalYield = yieldPerAcre * acres * (dripEnabled ? 1.12 : 1);
    const grossRevenue = totalYield * mandiPrice;
    const netProfit = grossRevenue - totalCost;
    const roi = totalCost > 0 ? (netProfit / totalCost) * 100 : 0;
    const breakevenPrice = totalYield > 0 ? totalCost / totalYield : 0;
    const monthlyProfit = preset.durationMonths > 0 ? netProfit / preset.durationMonths : netProfit;

    return {
      acres,
      totalSeeds,
      totalSeedCost,
      dapBags,
      ureaBags,
      mopBags,
      fertilizerCost,
      totalLaborInput,
      totalCost,
      totalWaterLakhs,
      totalYield,
      grossRevenue,
      netProfit,
      roi,
      breakevenPrice,
      monthlyProfit,
    };
  }, [area, unit, seedRate, seedCost, laborInput, yieldPerAcre, mandiPrice, dripEnabled, preset]);

  const money = (v: number) => (masked ? '₹ •••••' : formatInr(v));
  const revShare = calc.grossRevenue > 0 ? Math.min(100, (calc.totalCost / calc.grossRevenue) * 100) : 50;

  return (
    <section className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-1 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-[#34D399]">
            <Calculator className="h-3.5 w-3.5" />
            Smart Seed, NPK, Water &amp; Profit Estimator
          </p>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#10241B] dark:text-white md:text-3xl">
            Crop Calculator
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
            Select a crop and land size to calculate exact seeds, Urea/DAP/MOP bags, irrigation water, breakeven mandi price, and expected net profit.
          </p>
        </div>

        <button
          type="button"
          onClick={() => selectPreset(preset.id)}
          className="glass-sub inline-flex w-fit cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-[#10241B] dark:text-white"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Preset
        </button>
      </div>

      {/* Searchable All-India Crop Selector + Quick Top Picks */}
      <div className="glass-panel space-y-3 rounded-2xl p-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <input
            type="text"
            value={cropSearch}
            onChange={(e) => setCropSearch(e.target.value)}
            placeholder={`Search all ${ALL_CROP_PRESETS.length} Indian crops & ventures…`}
            className="glass-sub h-10 w-full rounded-xl px-3 text-xs font-medium text-[#10241B] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/40 dark:text-white"
          />
          <LiquidSelect
            value={presetId}
            onChange={(e) => selectPreset(e.target.value)}
            aria-label="Select any Indian crop"
            className="glass-sub h-10 w-full rounded-xl px-3 text-xs font-semibold text-[#10241B] dark:text-white"
          >
            {(matchingPresets.length > 0 ? matchingPresets : ALL_CROP_PRESETS).map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.season})
              </option>
            ))}
          </LiquidSelect>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {CROP_PRESETS.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => selectPreset(c.id)}
              className={`cursor-pointer whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                c.id === presetId
                  ? 'bg-[#10241B] text-white dark:bg-[#34D399] dark:text-[#060E0B]'
                  : 'glass-sub text-slate-700 hover:bg-white/60 dark:text-slate-200 dark:hover:bg-white/10'
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Input Controls */}
        <div className="glass-panel space-y-5 rounded-2xl p-6 xl:col-span-5">
          <div className="flex items-center justify-between border-b border-[#10241B]/10 pb-3 dark:border-white/10">
            <div>
              <h2 className="font-display text-lg font-bold text-[#10241B] dark:text-white">
                {preset.name}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {preset.season} · {preset.durationMonths} months · Spacing {preset.spacing}
              </p>
            </div>
            <Sprout className="h-6 w-6 text-emerald-700 dark:text-[#34D399]" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                Land Area
              </label>
              <input
                type="number"
                min={0.1}
                step={0.1}
                value={area}
                onChange={(e) => setArea(Math.max(0.1, Number(e.target.value) || 0.1))}
                className="glass-sub h-10 w-full rounded-xl px-3 font-mono text-sm text-[#10241B] focus:outline-none focus:ring-2 focus:ring-emerald-600/40 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                Unit
              </label>
              <LiquidSelect
                value={unit}
                onChange={(e) => setUnit(e.target.value as LandUnit)}
                className="glass-sub h-10 w-full rounded-xl px-3 text-xs font-semibold text-[#10241B] dark:text-white"
              >
                <option value="acre">Acres</option>
                <option value="hectare">Hectares</option>
                <option value="cent">Cents</option>
                <option value="gunta">Gunthas</option>
                <option value="bigha">Bighas</option>
              </LiquidSelect>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                Seed Rate ({preset.seedUnit}/ac)
              </label>
              <input
                type="number"
                min={0}
                step={0.1}
                value={seedRate}
                onChange={(e) => setSeedRate(Math.max(0, Number(e.target.value) || 0))}
                className="glass-sub h-10 w-full rounded-xl px-3 font-mono text-sm text-[#10241B] dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                Seed Cost (₹/{preset.seedUnit})
              </label>
              <input
                type="number"
                min={0}
                value={seedCost}
                onChange={(e) => setSeedCost(Math.max(0, Number(e.target.value) || 0))}
                className="glass-sub h-10 w-full rounded-xl px-3 font-mono text-sm text-[#10241B] dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
              Labor, Weed &amp; Protection Cost (₹ / acre)
            </label>
            <input
              type="number"
              min={0}
              step={500}
              value={laborInput}
              onChange={(e) => setLaborInput(Math.max(0, Number(e.target.value) || 0))}
              className="glass-sub h-10 w-full rounded-xl px-3 font-mono text-sm text-[#10241B] dark:text-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                Expected Yield (q / acre)
              </label>
              <input
                type="number"
                min={0.1}
                step={0.5}
                value={yieldPerAcre}
                onChange={(e) => setYieldPerAcre(Math.max(0.1, Number(e.target.value) || 0.1))}
                className="glass-sub h-10 w-full rounded-xl px-3 font-mono text-sm text-[#10241B] dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                Mandi Price (₹ / quintal)
              </label>
              <input
                type="number"
                min={1}
                step={50}
                value={mandiPrice}
                onChange={(e) => setMandiPrice(Math.max(1, Number(e.target.value) || 1))}
                className="glass-sub h-10 w-full rounded-xl px-3 font-mono text-sm text-[#10241B] dark:text-white"
              />
            </div>
          </div>

          <label className="glass-sub flex cursor-pointer items-center justify-between gap-3 rounded-xl px-4 py-3">
            <div>
              <p className="text-xs font-bold text-[#10241B] dark:text-white">
                Drip Irrigation Mode
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Saves ~38% water and boosts yield estimate by ~12%
              </p>
            </div>
            <input
              type="checkbox"
              checked={dripEnabled}
              onChange={(e) => setDripEnabled(e.target.checked)}
              className="h-4 w-4 accent-emerald-600"
            />
          </label>

          <button
            type="button"
            onClick={() =>
              onAskAi(
                `Give a concise crop cultivation and profit plan for ${area} ${unit} (${calc.acres.toFixed(2)} acres) of ${preset.name}. Total expected yield ${calc.totalYield.toFixed(1)} quintals, estimated cost ${formatInr(calc.totalCost)}, net profit ${formatInr(calc.netProfit)}. Suggest fertilizer timing and pest tips.`,
              )
            }
            className="ask-ai-glow-btn inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl text-xs font-bold"
          >
            <Sparkles className="h-4 w-4" />
            Ask AI for Fertilizer &amp; Profit Tips
          </button>
        </div>

        {/* Calculated Results */}
        <div className="space-y-5 xl:col-span-7">
          {/* Top KPI Row */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="glass-panel rounded-2xl p-5">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
                <IndianRupee className="h-3.5 w-3.5" />
                Total Investment
              </p>
              <p className="mt-2 font-mono text-2xl font-extrabold tabular-nums text-[#10241B] dark:text-white">
                {money(calc.totalCost)}
              </p>
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                {calc.acres.toFixed(2)} acres equivalent
              </p>
            </div>

            <div className="glass-panel rounded-2xl p-5 ring-1 ring-emerald-500/35">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-[#34D399]">
                <TrendingUp className="h-3.5 w-3.5" />
                Estimated Net Profit
              </p>
              <p
                className={`mt-2 font-mono text-2xl font-extrabold tabular-nums ${
                  calc.netProfit >= 0
                    ? 'text-emerald-700 dark:text-[#34D399]'
                    : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {money(calc.netProfit)}
              </p>
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                ~{money(calc.monthlyProfit)} / month
              </p>
            </div>

            <div className="glass-panel rounded-2xl p-5">
              <p className="text-xs font-semibold text-amber-700 dark:text-[#F6D38A]">
                ROI &amp; Breakeven
              </p>
              <p className="mt-2 font-mono text-2xl font-extrabold tabular-nums text-amber-700 dark:text-[#F6D38A]">
                {calc.roi.toFixed(1)}%
              </p>
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                Breakeven: {money(calc.breakevenPrice)} / q
              </p>
            </div>
          </div>

          {/* Seed, Fertilizer Bags & Water Card */}
          <div className="glass-panel grid grid-cols-1 gap-4 rounded-2xl p-6 sm:grid-cols-2">
            <div className="glass-sub space-y-2 rounded-xl p-4">
              <p className="flex items-center gap-1.5 text-xs font-bold text-[#10241B] dark:text-white">
                <Sprout className="h-4 w-4 text-emerald-700 dark:text-[#34D399]" />
                Seeds &amp; Expected Harvest
              </p>
              <div className="flex justify-between text-xs">
                <span className="text-slate-600 dark:text-slate-300">Seeds Required</span>
                <span className="font-mono font-bold text-[#10241B] dark:text-white">
                  {calc.totalSeeds.toFixed(calc.totalSeeds < 10 ? 2 : 0)} {preset.seedUnit}
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-600 dark:text-slate-300">Seed Cost</span>
                <span className="font-mono font-semibold text-[#10241B] dark:text-white">
                  {money(calc.totalSeedCost)}
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-600 dark:text-slate-300">Total Yield</span>
                <span className="font-mono font-bold text-emerald-700 dark:text-[#34D399]">
                  {calc.totalYield.toFixed(1)} quintals
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-600 dark:text-slate-300">Gross Revenue</span>
                <span className="font-mono font-bold text-emerald-700 dark:text-[#34D399]">
                  {money(calc.grossRevenue)}
                </span>
              </div>
            </div>

            <div className="glass-sub space-y-2 rounded-xl p-4">
              <p className="flex items-center gap-1.5 text-xs font-bold text-[#10241B] dark:text-white">
                <Droplets className="h-4 w-4 text-sky-600 dark:text-sky-400" />
                Fertilizer Bags &amp; Water Estimate
              </p>
              <div className="flex justify-between text-xs">
                <span className="text-slate-600 dark:text-slate-300">Urea (45 kg bags)</span>
                <span className="font-mono font-bold text-[#10241B] dark:text-white">
                  {calc.ureaBags} bags
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-600 dark:text-slate-300">DAP (50 kg bags)</span>
                <span className="font-mono font-bold text-[#10241B] dark:text-white">
                  {calc.dapBags} bags
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-600 dark:text-slate-300">MOP (50 kg bags)</span>
                <span className="font-mono font-bold text-[#10241B] dark:text-white">
                  {calc.mopBags} bags
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-600 dark:text-slate-300">Seasonal Water</span>
                <span className="font-mono font-bold text-sky-700 dark:text-sky-300">
                  {calc.totalWaterLakhs.toFixed(1)} Lakh L
                </span>
              </div>
            </div>
          </div>

          {/* Visual Cost vs Profit Bar */}
          <div className="glass-panel space-y-3 rounded-2xl p-6">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-[#10241B] dark:text-white">Cost vs Profit Breakdown</span>
              <span className="font-mono text-slate-500 dark:text-slate-400">
                Revenue {money(calc.grossRevenue)}
              </span>
            </div>
            <div className="flex h-4 w-full overflow-hidden rounded-full bg-slate-900/10 dark:bg-white/10">
              <div
                style={{ width: `${Math.max(4, Math.min(96, revShare))}%` }}
                className="bg-amber-500 transition-all duration-300"
              />
              {calc.netProfit > 0 && (
                <div
                  style={{ width: `${Math.max(4, 100 - revShare)}%` }}
                  className="bg-emerald-600 transition-all duration-300 dark:bg-[#34D399]"
                />
              )}
            </div>
            <div className="flex flex-wrap gap-4 text-xs">
              <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                Total Cost: <strong>{money(calc.totalCost)}</strong> (Fertilizer {money(calc.fertilizerCost)})
              </span>
              <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-600 dark:bg-[#34D399]" />
                Net Profit: <strong>{money(calc.netProfit)}</strong>
              </span>
            </div>
          </div>

          {/* Live Materials, Tools & Low-Budget Sourcing for Selected Crop */}
          {(() => {
            const matchedOpt =
              AGRI_OPTIONS.find((o) => o.id === preset.id) ??
              AGRI_OPTIONS.find((o) => o.name.toLowerCase().includes(preset.name.split(' ')[0].toLowerCase())) ?? {
                id: preset.id,
                name: preset.name,
                type: 'crop' as const,
                soils: [],
                waters: [],
                states: [],
                baseInvestmentPerUnit: 0,
                baseExpensePerUnit: 0,
                baseRevenuePerUnit: 0,
                risk: 'Low' as const,
                sustainability: 4.5,
                payback: `${preset.durationMonths} Months`,
                waterNeed: 'Moderate',
                highlight: '',
              };
            const matInfo = getCropMaterialsAndSourcing(matchedOpt);
            return (
              <div className="glass-panel space-y-3 rounded-2xl p-6">
                <h3 className="font-display text-base font-bold text-[#10241B] dark:text-white">
                  Required Materials, Tools &amp; Low-Budget Sourcing — {preset.name}
                </h3>
                <div className="grid gap-3 text-xs sm:grid-cols-2">
                  <div className="glass-sub rounded-xl p-3">
                    <p className="font-bold uppercase tracking-wider text-emerald-700 dark:text-[#34D399]">
                      Materials Needed
                    </p>
                    <p className="mt-1 leading-relaxed text-slate-600 dark:text-slate-300">
                      {matInfo.materials.join(' · ')}
                    </p>
                  </div>
                  <div className="glass-sub rounded-xl p-3">
                    <p className="font-bold uppercase tracking-wider text-sky-700 dark:text-sky-300">
                      Tools &amp; Equipment
                    </p>
                    <p className="mt-1 leading-relaxed text-slate-600 dark:text-slate-300">
                      {matInfo.tools.join(' · ')}
                    </p>
                  </div>
                  <div className="glass-sub rounded-xl p-3">
                    <p className="font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                      Low-Budget Tip
                    </p>
                    <p className="mt-1 leading-relaxed text-slate-600 dark:text-slate-300">
                      {matInfo.lowBudgetTip}
                    </p>
                  </div>
                  <div className="glass-sub rounded-xl p-3">
                    <p className="font-bold uppercase tracking-wider text-emerald-700 dark:text-[#34D399]">
                      Cheapest Source (India)
                    </p>
                    <p className="mt-1 leading-relaxed text-slate-600 dark:text-slate-300">
                      {matInfo.cheapestSource}
                    </p>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      </div>
    </section>
  );
}
