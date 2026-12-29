import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Download,
  ExternalLink,
  Flame,
  FlaskConical,
  Images,
  Landmark,
  Loader2,
  Lock,
  Maximize2,
  Newspaper,
  PackageCheck,
  Recycle,
  RefreshCw,
  Scale,
  Search,
  ShieldCheck,
  Sparkles,
  ThermometerSun,
  Volume2,
  VolumeX,
  Wind,
  X,
} from 'lucide-react';
import { downloadImageFile } from '../lib/mediaDownload';
import { isFeatureBlocked } from '../lib/subscriptionConfig';
import {
  FOOD_PROCESSING_RULES_ARCHIVE,
  PRESERVATION_STANDARDS,
  VA_PACKAGING_OPTIONS,
  VALUE_ADDED_GALLERY,
  VALUE_ADDED_HOWTO_STEPS,
  ZERO_WASTE_BYPRODUCTS,
  type FoodRuleItem,
  type VaGalleryCard,
} from '../data/valueAddedMedia';
import { readCached, writeCached } from '../lib/fetchCache';
import { useI18n } from '../lib/i18n';
import { useAiVoice } from '../lib/voiceContext';
import type { AgriNewsItem, AppSection } from '../types';
import { IndiaLiveClock } from './IndiaLiveClock';
import { VoiceModelPicker } from './VoiceModelPicker';

const VA_GOVT_LIVE_KEY = 'agriprofit_va_govt_live_v1';
const CACHE_TTL_30M = 30 * 60 * 1000;

function pickVaRuleImage(rule: Pick<FoodRuleItem, 'title' | 'category' | 'id'>): string {
  const hay = `${rule.title} ${rule.category}`.toLowerCase();
  const findByCat = (needle: string) =>
    VALUE_ADDED_GALLERY.find((g) => `${g.category} ${g.title}`.toLowerCase().includes(needle))?.image;

  if (/fssai|hygiene|safety|fostac|lab|qc|test/.test(hay)) {
    return findByCat('qc') || findByCat('hygiene') || VALUE_ADDED_GALLERY[0]?.image || '';
  }
  if (/pack|label|metrology|pouch|jar|tin|foil|brand|barcode/.test(hay)) {
    return findByCat('packaging') || findByCat('pouch') || VALUE_ADDED_GALLERY[1]?.image || '';
  }
  if (/export|apeda|spice|turmeric|global|moisture|residue/.test(hay)) {
    return findByCat('export') || findByCat('spice') || findByCat('powder') || VALUE_ADDED_GALLERY[2]?.image || '';
  }
  if (/pmfme|mofpi|subsidy|odop|grant|scheme|loan|credit|plant|cold/.test(hay)) {
    return findByCat('dryer') || findByCat('processing') || findByCat('pulp') || VALUE_ADDED_GALLERY[3]?.image || '';
  }
  // Deterministic fallback across pure VA gallery images
  let hash = 0;
  for (let i = 0; i < rule.id.length; i++) hash = (hash * 31 + rule.id.charCodeAt(i)) | 0;
  return VALUE_ADDED_GALLERY[Math.abs(hash) % VALUE_ADDED_GALLERY.length]?.image || '';
}

const HOWTO_STORAGE_KEY = 'agriprofit_va_howto_done_v1';
const FSSAI_CHECK_STORAGE_KEY = 'agriprofit_va_fssai_checks_v1';

const FSSAI_LABEL_ITEMS = [
  { id: 'name', label: 'Product Name & Generic Description', detail: 'Example: "Crispy Coconut-Oil Banana Chips" or "Spray-Dried Moringa Leaf Powder"' },
  { id: 'ingredients', label: 'Ingredients List (Descending Weight Order)', detail: 'Clearly disclose oil type, spices, salt, natural acidulants, or preservatives' },
  { id: 'nutrition', label: 'Nutrition Facts Table (per 100 g / serving)', detail: 'Energy (kcal), Protein, Carbs, Total Sugar, Added Sugar, Total Fat, Saturated/Trans Fat & Sodium' },
  { id: 'vegdot', label: 'Vegetarian Green Dot / Non-Veg Symbol', detail: 'Mandatory green square with solid green circle on front principal display panel' },
  { id: 'fssaino', label: '14-Digit FSSAI Logo & License Number', detail: 'Must be legible in contrasting ink right below brand or manufacturer address' },
  { id: 'netwt', label: 'Net Quantity, MRP & Unit Sale Price', detail: 'Display net weight (g/kg/ml), MRP (incl. all taxes), and unit rate (₹/g or ₹/ml)' },
  { id: 'dates', label: 'Batch Code, Mfg Date & Best-Before / Expiry', detail: 'Inkjet or thermal-ribbon stamped cleanly on pouch crimp or bottle cap' },
  { id: 'contact', label: 'Manufacturer Address, Care Email & Storage Info', detail: 'Include allergen note ("May contain nuts"), cool/dry storage instruction & EAN-13 barcode' },
];

interface RecipeFormula {
  id: string;
  name: string;
  outputName: string;
  yieldRatio: number; // output kg per 1 kg raw input
  baseBatchKg: number;
  ingredients: { label: string; perKgRaw: number; unit: string }[];
  processNote: string;
}

const RECIPE_FORMULAS: RecipeFormula[] = [
  {
    id: 'banana_chips',
    name: 'Raw Banana (Nendran / G9)',
    outputName: 'Crispy Kerala Banana Chips',
    yieldRatio: 0.34,
    baseBatchKg: 10,
    ingredients: [
      { label: 'Peeled & sliced raw banana', perKgRaw: 760, unit: 'g' },
      { label: 'Coconut oil (frying absorption)', perKgRaw: 140, unit: 'ml' },
      { label: 'Filtered water (salt-turmeric brine)', perKgRaw: 80, unit: 'ml' },
      { label: 'Refined sea salt', perKgRaw: 14, unit: 'g' },
      { label: 'Pure turmeric powder', perKgRaw: 3, unit: 'g' },
    ],
    processNote: 'Slice uniformly at 1.2 mm directly into hot coconut oil (~165°C). Splash turmeric-salt brine during final 45 seconds, drain, cool, and nitrogen-flush below 2.5% moisture.',
  },
  {
    id: 'mango_pulp',
    name: 'Ripe Alphonso / Totapuri Mango',
    outputName: 'Pasteurized Mango Pulp',
    yieldRatio: 0.62,
    baseBatchKg: 50,
    ingredients: [
      { label: 'Washed ripe mango pulp (after peel & stone)', perKgRaw: 620, unit: 'g' },
      { label: 'Food-grade citric acid (pH < 4.0)', perKgRaw: 2.2, unit: 'g' },
      { label: 'Optional cane sugar (to balance Brix)', perKgRaw: 35, unit: 'g' },
      { label: 'Potassium metabisulphite (or omit for retort)', perKgRaw: 0.3, unit: 'g' },
    ],
    processNote: 'Adjust pulp acidity below pH 4.0 using citric acid, pasteurize at 88–92°C for 5–8 minutes, and hot-fill into sterilized retort pouches or cans.',
  },
  {
    id: 'tomato_puree',
    name: 'Ripe Red Hybrid Tomato',
    outputName: 'Concentrated Tomato Puree (14° Bx)',
    yieldRatio: 0.38,
    baseBatchKg: 50,
    ingredients: [
      { label: 'Deskin/deseed strained tomato juice', perKgRaw: 820, unit: 'ml' },
      { label: 'Iodized salt', perKgRaw: 6, unit: 'g' },
      { label: 'Citric acid (safety pH < 4.2)', perKgRaw: 1.5, unit: 'g' },
      { label: 'Spice pouch infusion (optional)', perKgRaw: 4, unit: 'g' },
    ],
    processNote: 'Hot-break blanch tomatoes at 90°C to retain thick natural pectin, screen seeds/skin (dry them for lycopene powder!), simmer down to 14° Brix, and vacuum seal.',
  },
  {
    id: 'moringa_powder',
    name: 'Fresh Green Moringa Leaves',
    outputName: 'Emerald Moringa Leaf Powder',
    yieldRatio: 0.21,
    baseBatchKg: 25,
    ingredients: [
      { label: 'Clean destemmed fresh moringa leaflets', perKgRaw: 880, unit: 'g' },
      { label: 'Food-grade rinse water (triple wash)', perKgRaw: 3000, unit: 'ml' },
      { label: 'Food-grade desiccant sachet (per 100 g pack)', perKgRaw: 2, unit: 'pcs' },
    ],
    processNote: 'Spin-dry surface droplets, dehydrate in shaded cabinet dryer below 45°C until crisp (< 6% moisture), micro-pulverize, sieve to 100-mesh, and seal in opaque triple-layer foil.',
  },
  {
    id: 'amla_candy',
    name: 'Fresh Deseeded Amla (Gooseberry)',
    outputName: 'Sweet & Tangy Honey Amla Candy',
    yieldRatio: 0.45,
    baseBatchKg: 20,
    ingredients: [
      { label: 'Steam-blanched amla segments', perKgRaw: 800, unit: 'g' },
      { label: 'Organic honey / raw cane sugar', perKgRaw: 650, unit: 'g' },
      { label: 'Black salt + roasted cumin blend', perKgRaw: 15, unit: 'g' },
      { label: 'Dry ginger (saunth) dusting powder', perKgRaw: 10, unit: 'g' },
    ],
    processNote: 'Steam blanch whole amla 6–8 min, remove seeds, soak segments in sugar/honey osmosis syrup 48–72 hours, drain syrup (bottle as RTS nectar!), and cabinet dry at 50°C.',
  },
  {
    id: 'gg_paste',
    name: 'Ginger + Garlic (60:40 Ratio)',
    outputName: 'Shelf-Stable Ginger-Garlic Paste',
    yieldRatio: 0.88,
    baseBatchKg: 30,
    ingredients: [
      { label: 'Peeled fresh ginger', perKgRaw: 510, unit: 'g' },
      { label: 'Peeled fresh garlic cloves', perKgRaw: 340, unit: 'g' },
      { label: 'Cold-pressed refined veg oil', perKgRaw: 75, unit: 'ml' },
      { label: 'Refined salt', perKgRaw: 45, unit: 'g' },
      { label: 'Citric acid / vinegar (acid lock < pH 4.0)', perKgRaw: 9, unit: 'g' },
    ],
    processNote: 'Wet-grind ginger & garlic with salt and oil in SS colloid mill for smooth texture without adding excess water. Check pH below 4.0 to stop discoloration and pack into spout pouches.',
  },
];

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function ValueAddedGalleryView() {
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [preview, setPreview] = useState<VaGalleryCard | null>(null);
  const [visibleCount, setVisibleCount] = useState(12);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(VALUE_ADDED_GALLERY.map((c) => c.category)))],
    [],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return VALUE_ADDED_GALLERY.filter((c) => {
      if (category !== 'All' && c.category !== category) return false;
      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        c.caption.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q)
      );
    });
  }, [category, search]);

  return (
    <div className="min-w-0 space-y-5">
      <section className="glass-panel rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-300">
              <Images className="h-4 w-4" />
              Pure Value-Added Visual Library · {VALUE_ADDED_GALLERY.length} Product References
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold text-[#10241B] dark:text-white">
              Finished Products, Processing &amp; Packaging Gallery
            </h1>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-600 dark:text-slate-300 sm:text-sm">
              Visual specifications for chips, dehydrated flakes, powders, pulps, pickles, zero-waste byproducts, cleanroom drying, QC testing, and export packaging.
            </p>
          </div>
          <div className="relative w-full lg:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setVisibleCount(12);
              }}
              placeholder="Search powders, jars, foil..."
              className="glass-sub h-10 w-full rounded-xl pl-9 pr-3 text-xs text-[#10241B] dark:text-white"
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-1.5 border-t border-[#10241B]/10 pt-4 dark:border-white/10">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setCategory(cat);
                setVisibleCount(12);
              }}
              className={`cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                category === cat
                  ? 'bg-amber-600 text-white dark:bg-amber-400 dark:text-[#060E0B]'
                  : 'glass-sub text-slate-600 dark:text-slate-300'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.slice(0, visibleCount).map((card) => (
          <article
            key={card.id}
            className="glass-panel cv-card group flex flex-col overflow-hidden rounded-2xl transition hover:-translate-y-0.5 hover:shadow-xl"
          >
            <button
              type="button"
              onClick={() => setPreview(card)}
              className="relative aspect-[4/3] w-full cursor-pointer overflow-hidden bg-slate-950"
            >
              <img
                src={card.image}
                alt={card.title}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <span className="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-transparent to-transparent" />
              <span className="absolute left-2.5 top-2.5 rounded-md bg-slate-950/75 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                {card.category}
              </span>
              <span className="absolute bottom-2.5 left-2.5 rounded-md bg-emerald-950/80 px-2 py-0.5 text-[10px] font-semibold text-emerald-200">
                Shelf Life: {card.shelfLife}
              </span>
              <span className="absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-lg bg-slate-950/60 text-white opacity-0 transition group-hover:opacity-100">
                <Maximize2 className="h-3.5 w-3.5" />
              </span>
            </button>
            <div className="flex flex-1 flex-col justify-between gap-2 p-4">
              <div>
                <h3 className="font-display text-sm font-bold text-[#10241B] dark:text-white">
                  {card.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {card.caption}
                </p>
              </div>
              <div className="flex items-center justify-end border-t border-[#10241B]/10 pt-2 dark:border-white/10">
                <button
                  type="button"
                  disabled={isFeatureBlocked('dubbed_video_download', 'value_added')}
                  onClick={() => void downloadImageFile(card.image, card.title)}
                  className={`glass-sub inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                    isFeatureBlocked('dubbed_video_download', 'value_added')
                      ? 'cursor-not-allowed text-amber-800 opacity-75 dark:text-[#F6D38A]'
                      : 'cursor-pointer text-amber-700 hover:bg-amber-500/15 dark:text-amber-300'
                  }`}
                >
                  {isFeatureBlocked('dubbed_video_download', 'value_added') ? (
                    <Lock className="h-3.5 w-3.5" />
                  ) : (
                    <Download className="h-3.5 w-3.5" />
                  )}
                  {isFeatureBlocked('dubbed_video_download', 'value_added') ? 'Download (Premium)' : 'Save Image'}
                </button>
              </div>
            </div>
          </article>
        ))}
      </section>

      {visibleCount < filtered.length && (
        <div className="flex justify-center pt-2">
          <button
            type="button"
            onClick={() => setVisibleCount((prev) => prev + 12)}
            className="glass-panel glass-sheen cursor-pointer rounded-xl px-5 py-2.5 text-xs font-bold text-[#10241B] transition hover:-translate-y-0.5 dark:text-white"
          >
            Load More Product Images ({filtered.length - visibleCount} remaining)
          </button>
        </div>
      )}

      {preview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setPreview(null)}
        >
          <div
            className="glass-panel-strong w-full max-w-3xl overflow-hidden rounded-2xl shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-300">
                  {preview.category} · Shelf Life: {preview.shelfLife}
                </p>
                <p className="font-display text-base font-bold text-[#10241B] dark:text-white">
                  {preview.title}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={isFeatureBlocked('dubbed_video_download', 'value_added')}
                  onClick={() => void downloadImageFile(preview.image, preview.title)}
                  className={`glass-sheen inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold ${
                    isFeatureBlocked('dubbed_video_download', 'value_added')
                      ? 'cursor-not-allowed border border-amber-500/35 bg-amber-500/15 text-amber-800 opacity-85 dark:text-[#F6D38A]'
                      : 'cursor-pointer bg-amber-600 text-white dark:bg-amber-400 dark:text-[#060E0B]'
                  }`}
                >
                  {isFeatureBlocked('dubbed_video_download', 'value_added') ? (
                    <Lock className="h-3.5 w-3.5" />
                  ) : (
                    <Download className="h-3.5 w-3.5" />
                  )}
                  {isFeatureBlocked('dubbed_video_download', 'value_added') ? 'Download (Premium)' : 'Download Image'}
                </button>
                <button
                  type="button"
                  onClick={() => setPreview(null)}
                  aria-label="Close image preview"
                  className="glass-sub cursor-pointer rounded-lg p-1.5"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
            <div className="max-h-[65vh] w-full overflow-hidden bg-slate-950">
              <img
                src={preview.image}
                alt={preview.title}
                referrerPolicy="no-referrer"
                className="mx-auto max-h-[65vh] w-full object-contain"
              />
            </div>
            <p className="p-4 text-xs leading-relaxed text-slate-700 dark:text-slate-200 sm:text-sm">
              {preview.caption}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export function DryerClimateView({ onAskAi }: { onAskAi: (prompt: string) => void }) {
  const [ambientTemp, setAmbientTemp] = useState(32);
  const [humidityPct, setHumidityPct] = useState(55);
  const [productType, setProductType] = useState<'leaves' | 'slices' | 'spices' | 'pulps'>('leaves');

  const advisor = useMemo(() => {
    const moldRisk = humidityPct >= 70 ? 'High' : humidityPct >= 52 ? 'Moderate' : 'Low';
    const solarOk = ambientTemp >= 30 && humidityPct <= 58;
    const targetTempMap = {
      leaves: { label: 'Leafy Greens (Moringa / Spinach)', tempRange: '40–45°C', targetMoisture: '< 6%', baseHours: 6 },
      slices: { label: 'Onion, Tomato & Fruit Slices', tempRange: '52–60°C', targetMoisture: '< 7%', baseHours: 9 },
      spices: { label: 'Turmeric, Ginger & Chilli', tempRange: '48–55°C', targetMoisture: '< 8%', baseHours: 11 },
      pulps: { label: 'Aam Papad / Fruit Leather', tempRange: '50–55°C', targetMoisture: '< 14%', baseHours: 10 },
    }[productType];

    const timeFactor = Number((1 + Math.max(0, humidityPct - 35) * 0.014 - Math.max(0, ambientTemp - 30) * 0.015).toFixed(2));
    const estHours = Math.max(3, Number((targetTempMap.baseHours * timeFactor).toFixed(1)));
    const recommendedMode = solarOk
      ? 'Hybrid Solar Poly-Dryer (Low Power Cost)'
      : 'Enclosed Electric / Heat-Pump Cabinet Dryer';
    const storageRh = productType === 'pulps' ? '< 50% RH' : '< 40% RH + Desiccant';

    return { moldRisk, solarOk, targetTempMap, timeFactor, estHours, recommendedMode, storageRh };
  }, [ambientTemp, humidityPct, productType]);

  return (
    <div className="min-w-0 space-y-5">
      <section className="glass-panel rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-300">
              <ThermometerSun className="h-4 w-4" />
              Dryer Room &amp; Cold-Storage Climate Advisor
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold text-[#10241B] dark:text-white">
              Dehydration Speed, Humidity &amp; Mold-Risk Calculator
            </h1>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-600 dark:text-slate-300 sm:text-sm">
              Set your processing room temperature and relative humidity to choose between solar vs. electric cabinet drying, prevent caking/fungus, and set safe storage humidity.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              onAskAi(
                `Give a concise dehydration protocol for ${advisor.targetTempMap.label} when room temperature is ${ambientTemp}°C and relative humidity is ${humidityPct}%. Cover tray loading, airflow, moisture test, and packing to prevent clumping.`,
              )
            }
            className="glass-ai-btn glass-sheen inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Ask AI Drying Protocol
          </button>
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          <div className="glass-sub space-y-4 rounded-2xl p-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#10241B] dark:text-slate-200">
                Product Category Being Dried / Stored
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    ['leaves', 'Leafy Powders'],
                    ['slices', 'Fruit / Veg Slices'],
                    ['spices', 'Spices & Roots'],
                    ['pulps', 'Fruit Leather'],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setProductType(id)}
                    className={`cursor-pointer rounded-xl px-3 py-2 text-xs font-semibold transition ${
                      productType === id
                        ? 'bg-amber-600 text-white dark:bg-amber-400 dark:text-[#060E0B]'
                        : 'bg-white/50 text-slate-700 dark:bg-white/5 dark:text-slate-200'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold text-[#10241B] dark:text-slate-200">
                <span>Ambient Room Temperature</span>
                <span className="font-mono text-amber-700 dark:text-amber-300">{ambientTemp}°C</span>
              </div>
              <input
                type="range"
                min={16}
                max={46}
                value={ambientTemp}
                onChange={(e) => setAmbientTemp(Number(e.target.value))}
                className="mt-2 w-full accent-amber-500"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold text-[#10241B] dark:text-slate-200">
                <span>Relative Humidity (RH)</span>
                <span className="font-mono text-amber-700 dark:text-amber-300">{humidityPct}% RH</span>
              </div>
              <input
                type="range"
                min={20}
                max={92}
                value={humidityPct}
                onChange={(e) => setHumidityPct(Number(e.target.value))}
                className="mt-2 w-full accent-amber-500"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="glass-sub rounded-2xl p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Recommended Dryer Mode
              </p>
              <p className="mt-1.5 font-display text-sm font-bold text-[#10241B] dark:text-white">
                {advisor.recommendedMode}
              </p>
              <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-emerald-700 dark:text-[#34D399]">
                <Wind className="h-3.5 w-3.5" />
                Set dryer chamber: {advisor.targetTempMap.tempRange}
              </p>
            </div>

            <div className="glass-sub rounded-2xl p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Estimated Drying Cycle
              </p>
              <p className="mt-1.5 font-display text-2xl font-extrabold text-[#10241B] dark:text-white">
                {advisor.estHours} hrs
              </p>
              <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-300">
                Factor {advisor.timeFactor}× · Target {advisor.targetTempMap.targetMoisture}
              </p>
            </div>

            <div className="glass-sub rounded-2xl p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Mold / Clumping Risk
              </p>
              <p
                className={`mt-1.5 inline-flex items-center gap-1.5 font-display text-lg font-extrabold ${
                  advisor.moldRisk === 'High'
                    ? 'text-rose-600 dark:text-rose-400'
                    : advisor.moldRisk === 'Moderate'
                      ? 'text-amber-700 dark:text-amber-300'
                      : 'text-emerald-700 dark:text-[#34D399]'
                }`}
              >
                {advisor.moldRisk === 'High' && <AlertTriangle className="h-4 w-4" />}
                {advisor.moldRisk}
              </p>
              <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-300">
                {advisor.moldRisk === 'High'
                  ? 'Never pack openly. Run dehumidifier before grinding.'
                  : 'Seal pouches immediately while product cools in dry air.'}
              </p>
            </div>

            <div className="glass-sub rounded-2xl p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Safe Packing / Storage RH
              </p>
              <p className="mt-1.5 font-display text-lg font-extrabold text-[#10241B] dark:text-white">
                {advisor.storageRh}
              </p>
              <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-300">
                Keep cold-room stock at 4–8°C for fresh pulps &amp; pastes.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="glass-panel rounded-2xl p-5 sm:p-6">
        <h2 className="font-display text-base font-bold text-[#10241B] dark:text-white">
          Processing Room Target Moisture &amp; Safe Storage Quick Table
        </h2>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-xs">
            <thead>
              <tr className="border-b border-[#10241B]/10 text-slate-500 dark:border-white/10 dark:text-slate-400">
                <th className="py-2 pr-3 font-semibold">Value-Added Product</th>
                <th className="py-2 pr-3 font-semibold">Target Moisture / Brix</th>
                <th className="py-2 pr-3 font-semibold">Target pH</th>
                <th className="py-2 pr-3 font-semibold">Storage Temp</th>
                <th className="py-2 font-semibold">Natural Preservation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#10241B]/5 dark:divide-white/5">
              {PRESERVATION_STANDARDS.map((row) => (
                <tr key={row.product}>
                  <td className="py-2.5 pr-3 font-semibold text-[#10241B] dark:text-white">{row.product}</td>
                  <td className="py-2.5 pr-3 font-mono text-amber-700 dark:text-amber-300">{row.targetMoisture}</td>
                  <td className="py-2.5 pr-3 font-mono">{row.targetPh}</td>
                  <td className="py-2.5 pr-3">{row.temp}</td>
                  <td className="py-2.5 text-slate-600 dark:text-slate-300">{row.naturalMethod}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

const PROCESSING_KEYWORDS = [
  'food', 'processing', 'fssai', 'pmfme', 'mofpi', 'export', 'apeda', 'packaging',
  'dehydrat', 'pulp', 'cold chain', 'cold storage', 'spice', 'turmeric', 'onion',
  'value', 'snack', 'millet', 'organic', 'dairy', 'honey', 'bakery', 'retail', 'odop',
];

export function FoodProcessingNewsView({ onAskAi }: { onAskAi: (prompt: string) => void }) {
  const [items, setItems] = useState<AgriNewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchProcessingNews = useCallback(async (manual = false) => {
    if (!manual) {
      const cached = readCached<AgriNewsItem[]>('va_processing_news_v1', CACHE_TTL_30M);
      if (cached && cached.length > 0) {
        setItems(cached);
        setLoading(false);
        return;
      }
    }
    setLoading(true);
    try {
      const [r1, r2] = await Promise.all([
        fetch('/api/agri-news?topic=schemes'),
        fetch('/api/agri-news?topic=tech'),
      ]);
      const collected: AgriNewsItem[] = [];
      for (const r of [r1, r2]) {
        if (r.ok) {
          const data = (await r.json()) as { items?: AgriNewsItem[] };
          if (Array.isArray(data.items)) collected.push(...data.items);
        }
      }
      const unique = new Map<string, AgriNewsItem>();
      for (const it of collected) {
        const hay = `${it.title} ${it.source}`.toLowerCase();
        if (PROCESSING_KEYWORDS.some((kw) => hay.includes(kw)) && !unique.has(it.title)) {
          unique.set(it.title, it);
        }
      }
      const next = Array.from(unique.values()).slice(0, 18);
      setItems(next);
      if (next.length > 0) writeCached('va_processing_news_v1', next);
    } catch {
      setItems((prev) => prev);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchProcessingNews(false);
    const timer = window.setInterval(() => {
      if (!document.hidden) void fetchProcessingNews(true);
    }, 20 * 60 * 1000);
    return () => window.clearInterval(timer);
  }, [fetchProcessingNews]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (i) => i.title.toLowerCase().includes(q) || i.source.toLowerCase().includes(q),
    );
  }, [items, search]);

  return (
    <div className="min-w-0 space-y-5">
      <section className="glass-panel rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-300">
              <Newspaper className="h-4 w-4" />
              Food Processing, Packaging &amp; Export Live News
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold text-[#10241B] dark:text-white">
              Value-Added Food Industry Updates
            </h1>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-600 dark:text-slate-300 sm:text-sm">
              Filtered strictly for FSSAI compliance, PMFME subsidies, cold-chain infrastructure, dehydration tech, spice/pulp exports, and packaging mandates.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-full sm:w-56">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter headlines..."
                className="glass-sub h-10 w-full rounded-xl pl-9 pr-3 text-xs text-[#10241B] dark:text-white"
              />
            </div>
            <button
              type="button"
              onClick={() => void fetchProcessingNews(true)}
              className="glass-sub inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl px-3 text-xs font-semibold"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        </div>
      </section>

      {loading ? (
        <div className="glass-panel flex items-center justify-center gap-2 rounded-2xl p-10 text-sm text-slate-600 dark:text-slate-300">
          <Loader2 className="h-4 w-4 animate-spin text-amber-500" />
          Scanning food-processing &amp; export headlines...
        </div>
      ) : filtered.length > 0 ? (
        <section className="grid gap-4 md:grid-cols-2">
          {filtered.map((item, idx) => (
            <article key={item.id || item.title} className="glass-panel cv-card flex flex-col justify-between overflow-hidden rounded-2xl">
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-950">
                <img
                  src={pickVaRuleImage({ id: item.id || `n_${idx}`, title: item.title, category: 'PMFME Subsidy' })}
                  alt={item.title}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-transparent to-transparent" />
                <span className="absolute bottom-2 left-2.5 rounded-md bg-slate-950/75 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-300">
                  {item.source || 'Food Processing Feed'} · {item.pubDate ? new Date(item.pubDate).toLocaleDateString('en-IN') : 'Recent'}
                </span>
              </div>
              <div className="flex flex-1 flex-col justify-between gap-3 p-4">
                <h3 className="font-display text-sm font-bold leading-snug text-[#10241B] dark:text-white">
                  {item.title}
                </h3>
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#10241B]/10 pt-2.5 text-xs dark:border-white/10">
                  <a
                    href={item.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-emerald-700 hover:underline dark:text-[#34D399]"
                  >
                    Read Source <ExternalLink className="h-3 w-3" />
                  </a>
                  <button
                    type="button"
                    onClick={() =>
                      onAskAi(`Explain how this food processing update impacts a small Indian value-added food unit and list 2 practical actions: ${item.title}`)
                    }
                    className="inline-flex cursor-pointer items-center gap-1 font-semibold text-amber-700 hover:underline dark:text-amber-300"
                  >
                    <Sparkles className="h-3 w-3" /> Analyze Impact
                  </button>
                </div>
              </div>
            </article>
          ))}
        </section>
      ) : null}

      <section className="glass-panel rounded-2xl p-5 sm:p-6">
        <h2 className="font-display text-base font-bold text-[#10241B] dark:text-white">
          Core Industry Bulletins &amp; Compliance Highlights (2020–2026)
        </h2>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          {FOOD_PROCESSING_RULES_ARCHIVE.map((rule) => (
            <div key={rule.id} className="glass-sub cv-card overflow-hidden rounded-xl">
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-950">
                <img
                  src={rule.image || pickVaRuleImage(rule)}
                  alt={rule.title}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="p-4">
                <p className="text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-300">
                  {rule.authority} · {rule.year} · {rule.category}
                </p>
                <h3 className="mt-1 font-display text-sm font-bold text-[#10241B] dark:text-white">
                  {rule.title}
                </h3>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{rule.summary}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export function FoodProcessingGovtView() {
  const { lang } = useI18n();
  const { voice } = useAiVoice();

  const [category, setCategory] = useState<'All' | FoodRuleItem['category']>('All');
  const [year, setYear] = useState<'All' | number>('All');
  const [liveRules, setLiveRules] = useState<(FoodRuleItem & { sourceUrl?: string; isLive?: boolean })[]>(() =>
    safeReadJson<(FoodRuleItem & { sourceUrl?: string; isLive?: boolean })[]>(VA_GOVT_LIVE_KEY, []),
  );
  const [syncing, setSyncing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState('');
  const [readingId, setReadingId] = useState<string | null>(null);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const syncLiveVaRules = useCallback(async (manual = false) => {
    if (!manual) {
      const cached = readCached<(FoodRuleItem & { sourceUrl?: string; isLive?: boolean })[]>(
        'va_govt_rules_live_v1',
        CACHE_TTL_30M,
      );
      if (cached && cached.length > 0) {
        setLiveRules((prev) => {
          const seen = new Set(prev.map((x) => x.id));
          return [...cached.filter((x) => !seen.has(x.id)), ...prev].slice(0, 60);
        });
        return;
      }
    }
    setSyncing(true);
    try {
      const [r1, r2] = await Promise.all([
        fetch('/api/agri-news?topic=schemes&lang=en'),
        fetch('/api/agri-news?topic=tech&lang=en'),
      ]);
      const rawItems: AgriNewsItem[] = [];
      for (const r of [r1, r2]) {
        if (r.ok) {
          const d = (await r.json()) as { items?: AgriNewsItem[] };
          if (Array.isArray(d.items)) rawItems.push(...d.items);
        }
      }
      const incoming: (FoodRuleItem & { sourceUrl?: string; isLive?: boolean })[] = [];
      const seenTitles = new Set<string>();
      for (const it of rawItems) {
        const hay = `${it.title} ${it.source}`.toLowerCase();
        if (!PROCESSING_KEYWORDS.some((kw) => hay.includes(kw)) || seenTitles.has(it.title)) continue;
        seenTitles.add(it.title);
        const dt = it.pubDate ? new Date(it.pubDate) : new Date();
        const ruleYear = Number.isNaN(dt.getTime()) ? new Date().getFullYear() : dt.getFullYear();
        let cat: FoodRuleItem['category'] = 'PMFME Subsidy';
        if (/fssai|safety|hygiene|fostac/i.test(it.title)) cat = 'FSSAI Safety';
        else if (/pack|label|metrology|plastic|pouch/i.test(it.title)) cat = 'Packaging & Labeling';
        else if (/export|apeda|customs|tariff|global/i.test(it.title)) cat = 'Export Rules';

        const authority = /fssai/i.test(it.title)
          ? 'FSSAI'
          : /apeda/i.test(it.title)
            ? 'APEDA'
            : /mofpi|pmfme|odop/i.test(it.title)
              ? 'MoFPI / PMFME'
              : it.source || 'Govt Food Desk';

        const mapped: FoodRuleItem & { sourceUrl?: string; isLive?: boolean } = {
          id: `va_live_${it.id}`,
          authority,
          year: ruleYear,
          category: cat,
          title: it.title,
          summary: `Live food-processing update via ${it.source || 'Official Feed'}. Auto-saved for your Value-Added manufacturing unit.`,
          actionTip: 'Tap Listen to hear this rule in your chosen AI voice, or open the official source link to check eligibility.',
          image: pickVaRuleImage({ id: `va_live_${it.id}`, title: it.title, category: cat }),
          sourceUrl: it.link,
          isLive: true,
        };
        incoming.push(mapped);
      }

      if (incoming.length > 0) {
        writeCached('va_govt_rules_live_v1', incoming);
        setLiveRules((prev) => {
          const seen = new Set(prev.map((x) => x.title));
          const merged = [...incoming.filter((x) => !seen.has(x.title)), ...prev].slice(0, 60);
          try {
            localStorage.setItem(VA_GOVT_LIVE_KEY, JSON.stringify(merged));
          } catch {
            // Ignore quota errors
          }
          return merged;
        });
      }

      const istNow = new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      })
        .format(new Date())
        .toUpperCase();
      setLastSyncedAt(`${istNow} IST`);
    } catch {
      // Quietly retain stored VA rules archive
    } finally {
      setSyncing(false);
    }
  }, []);

  useEffect(() => {
    void syncLiveVaRules(false);
    const timer = window.setInterval(() => {
      if (!document.hidden) void syncLiveVaRules(true);
    }, 15 * 60 * 1000);
    return () => window.clearInterval(timer);
  }, [syncLiveVaRules]);

  const combinedRules = useMemo<(FoodRuleItem & { sourceUrl?: string; isLive?: boolean })[]>(
    () => [...liveRules, ...FOOD_PROCESSING_RULES_ARCHIVE],
    [liveRules],
  );

  const years = useMemo(
    () => ['All' as const, ...Array.from(new Set(combinedRules.map((r) => r.year))).sort((a, b) => b - a)],
    [combinedRules],
  );

  const filtered = useMemo(
    () =>
      combinedRules.filter((r) => {
        if (category !== 'All' && r.category !== category) return false;
        if (year !== 'All' && r.year !== year) return false;
        return true;
      }),
    [combinedRules, category, year],
  );

  function stopReadout() {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setReadingId(null);
    setLoadingId(null);
  }

  async function readRule(rule: FoodRuleItem) {
    if (isFeatureBlocked('ai_voice_dubbing', 'value_added')) {
      return;
    }
    if (readingId === rule.id) {
      stopReadout();
      return;
    }
    stopReadout();
    setLoadingId(rule.id);
    const text = `${rule.authority} ${rule.year}: ${rule.title}. ${rule.summary} Action tip: ${rule.actionTip}`;
    try {
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: text.slice(0, 700),
          language: lang,
          voice: voice.apiVoice,
          voiceStyle: voice.style,
        }),
      });
      if (res.ok) {
        const d = (await res.json()) as { audioBase64?: string; mimeType?: string };
        if (d.audioBase64) {
          const bin = atob(d.audioBase64);
          const bytes = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
          const url = URL.createObjectURL(new Blob([bytes], { type: d.mimeType || 'audio/wav' }));
          if (audioRef.current) {
            audioRef.current.src = url;
            setReadingId(rule.id);
            void audioRef.current.play().catch(() => stopReadout());
            return;
          }
        }
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        const u = new SpeechSynthesisUtterance(text);
        u.pitch = voice.fallbackPitch;
        u.rate = voice.fallbackRate;
        u.onend = () => setReadingId(null);
        setReadingId(rule.id);
        window.speechSynthesis.speak(u);
      }
    } finally {
      setLoadingId(null);
    }
  }

  return (
    <div className="min-w-0 space-y-5">
      <audio ref={audioRef} onEnded={() => stopReadout()} className="hidden" />
      <section className="glass-panel rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-300">
              <Landmark className="h-4 w-4" />
              FSSAI, PMFME, Legal Metrology &amp; APEDA Archive (2020–2026)
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold text-[#10241B] dark:text-white">
              Food Processing Govt Schemes &amp; Compliance Rules
            </h1>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-600 dark:text-slate-300 sm:text-sm">
              Dedicated strictly to manufacturing subsidies, packaging/labeling law, FoSTaC hygiene ratings, and export moisture/residue compliance — zero cultivation MSP notices.
            </p>
          </div>
          <div className="flex flex-col items-start gap-2 lg:items-end">
            <IndiaLiveClock variant="full" />
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={syncing}
                onClick={() => void syncLiveVaRules(true)}
                className="glass-sheen inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl bg-amber-600 px-3.5 text-xs font-semibold text-white transition hover:bg-amber-700 disabled:opacity-60 dark:bg-amber-400 dark:text-[#060E0B]"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`} />
                {syncing ? 'Syncing...' : `Sync Live (${liveRules.length})`}
              </button>
              <VoiceModelPicker compact />
            </div>
            {lastSyncedAt && (
              <p className="font-mono text-[10px] font-semibold text-emerald-700 dark:text-[#34D399]">
                Auto-sync every 15 min · Last: {lastSyncedAt}
              </p>
            )}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#10241B]/10 pt-4 dark:border-white/10">
          <div className="flex flex-wrap gap-1.5">
            {(['All', 'FSSAI Safety', 'PMFME Subsidy', 'Packaging & Labeling', 'Export Rules'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                  category === cat
                    ? 'bg-amber-600 text-white dark:bg-amber-400 dark:text-[#060E0B]'
                    : 'glass-sub text-slate-600 dark:text-slate-300'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {years.map((y) => (
              <button
                key={String(y)}
                type="button"
                onClick={() => setYear(y)}
                className={`cursor-pointer rounded-lg px-2.5 py-1 font-mono text-[11px] font-bold transition ${
                  year === y
                    ? 'bg-emerald-700 text-white dark:bg-[#34D399] dark:text-[#060E0B]'
                    : 'glass-sub text-slate-600 dark:text-slate-300'
                }`}
              >
                {y}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        {filtered.map((rule) => (
          <article key={rule.id} className="glass-panel cv-card flex flex-col justify-between overflow-hidden rounded-2xl">
            <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-950">
              <img
                src={rule.image || pickVaRuleImage(rule)}
                alt={rule.title}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
              <span className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />
              <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
                {rule.isLive && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600/90 px-2 py-0.5 text-[10px] font-bold text-white">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
                    LIVE
                  </span>
                )}
                <span className="rounded-md bg-slate-950/75 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-300">
                  {rule.authority} · {rule.year}
                </span>
              </div>
              <span className="absolute bottom-2.5 left-3 rounded-md bg-emerald-950/85 px-2 py-0.5 text-[10px] font-semibold text-emerald-200">
                {rule.category}
              </span>
            </div>
            <div className="flex flex-1 flex-col justify-between gap-3 p-5">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-display text-base font-bold text-[#10241B] dark:text-white">
                    {rule.title}
                  </h3>
                  <button
                    type="button"
                    onClick={() => void readRule(rule)}
                    disabled={loadingId === rule.id}
                    className={`inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                      readingId === rule.id
                        ? 'bg-rose-600 text-white'
                        : 'glass-sub text-emerald-700 dark:text-[#34D399]'
                    }`}
                  >
                    {loadingId === rule.id ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : readingId === rule.id ? (
                      <VolumeX className="h-3 w-3" />
                    ) : (
                      <Volume2 className="h-3 w-3" />
                    )}
                    {readingId === rule.id ? 'Stop' : 'Listen'}
                  </button>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300 sm:text-sm">
                  {rule.summary}
                </p>
              </div>
              <div className="space-y-2">
                <div className="glass-sub rounded-xl p-3 text-xs text-[#10241B] dark:text-emerald-100">
                  <strong className="text-emerald-700 dark:text-[#34D399]">Action Tip:</strong> {rule.actionTip}
                </div>
                {rule.sourceUrl && (
                  <a
                    href={rule.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 hover:underline dark:text-amber-300"
                  >
                    Open Official Source <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}

export function ValueAddedHowToView({ onNavigate }: { onNavigate: (section: AppSection) => void }) {
  const [doneSteps, setDoneSteps] = useState<number[]>(() =>
    safeReadJson<number[]>(HOWTO_STORAGE_KEY, []),
  );

  function toggleStep(step: number) {
    setDoneSteps((prev) => {
      const next = prev.includes(step) ? prev.filter((s) => s !== step) : [...prev, step];
      try {
        localStorage.setItem(HOWTO_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage error
      }
      return next;
    });
  }

  const pct = Math.round((doneSteps.length / VALUE_ADDED_HOWTO_STEPS.length) * 100);

  return (
    <div className="min-w-0 space-y-5">
      <section className="glass-panel rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-300">
              <ClipboardCheck className="h-4 w-4" />
              10-Step Product Manufacturing Blueprint
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold text-[#10241B] dark:text-white">
              How To Turn Raw Produce Into Retail Brands
            </h1>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-600 dark:text-slate-300 sm:text-sm">
              Track your exact setup checklist from produce grading and blanching through moisture/Brix stabilization, FSSAI labeling, zero-waste byproducts, PMFME grant filing, and export sales.
            </p>
          </div>
          <div className="glass-sub shrink-0 rounded-2xl p-4 text-center">
            <p className="font-mono text-2xl font-extrabold text-amber-600 dark:text-amber-300">{pct}%</p>
            <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
              {doneSteps.length} / {VALUE_ADDED_HOWTO_STEPS.length} Steps Ready
            </p>
          </div>
        </div>

        <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-[#10241B]/10 dark:bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-amber-500 to-emerald-500 transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {(
            [
              ['va_videos', 'Watch 59 Making Videos'],
              ['va_packaging', 'Packaging & FSSAI Studio'],
              ['va_calculator', 'Batch Cost Calculator'],
              ['va_lab', 'PMFME Subsidy Lab'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => onNavigate(id)}
              className="glass-sub inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-[#10241B] transition hover:bg-white/60 dark:text-white dark:hover:bg-white/10"
            >
              {label}
              <ArrowRight className="h-3.5 w-3.5 text-amber-600 dark:text-amber-300" />
            </button>
          ))}
        </div>
      </section>

      <section className="grid gap-3 md:grid-cols-2">
        {VALUE_ADDED_HOWTO_STEPS.map((item) => {
          const checked = doneSteps.includes(item.step);
          return (
            <button
              key={item.step}
              type="button"
              onClick={() => toggleStep(item.step)}
              className={`glass-panel flex cursor-pointer items-start gap-3.5 rounded-2xl p-4 text-left transition ${
                checked ? 'border border-emerald-500/40 bg-emerald-500/5' : ''
              }`}
            >
              <span
                className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl font-mono text-xs font-extrabold ${
                  checked
                    ? 'bg-emerald-600 text-white dark:bg-[#34D399] dark:text-[#060E0B]'
                    : 'bg-amber-500/20 text-amber-800 dark:bg-amber-400/15 dark:text-amber-300'
                }`}
              >
                {checked ? <CheckCircle2 className="h-4 w-4" /> : item.step}
              </span>
              <div className="min-w-0">
                <h3
                  className={`font-display text-sm font-bold ${
                    checked ? 'line-through opacity-75' : 'text-[#10241B] dark:text-white'
                  }`}
                >
                  {item.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {item.body}
                </p>
              </div>
            </button>
          );
        })}
      </section>
    </div>
  );
}

export function PackagingAndZeroWasteView({
  onAskAi,
  masked = false,
}: {
  onAskAi: (prompt: string) => void;
  masked?: boolean;
}) {
  const [tab, setTab] = useState<'packaging' | 'preservation' | 'zerowaste' | 'scaler'>('packaging');
  const [packId, setPackId] = useState(VA_PACKAGING_OPTIONS[0].id);
  const [packCount, setPackCount] = useState(1000);
  const [labelCost, setLabelCost] = useState(1.25);
  const [fssaiChecks, setFssaiChecks] = useState<string[]>(() =>
    safeReadJson<string[]>(FSSAI_CHECK_STORAGE_KEY, []),
  );

  const [recipeId, setRecipeId] = useState(RECIPE_FORMULAS[0].id);
  const [batchRawKg, setBatchRawKg] = useState(25);

  const selectedPack = VA_PACKAGING_OPTIONS.find((p) => p.id === packId) ?? VA_PACKAGING_OPTIONS[0];
  const selectedRecipe = RECIPE_FORMULAS.find((r) => r.id === recipeId) ?? RECIPE_FORMULAS[0];

  const totalPackCost = (selectedPack.costInr + labelCost) * packCount;
  const unitPackCost = selectedPack.costInr + labelCost;
  const money = (val: number) =>
    masked ? '₹•••' : `₹${Math.round(val).toLocaleString('en-IN')}`;

  function toggleFssai(id: string) {
    setFssaiChecks((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem(FSSAI_CHECK_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage error
      }
      return next;
    });
  }

  return (
    <div className="min-w-0 space-y-5">
      <section className="glass-panel rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-300">
              <ShieldCheck className="h-4 w-4" />
              Extra Value-Added Manufacturing Studio
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold text-[#10241B] dark:text-white">
              Packaging, FSSAI Labeling, Zero-Waste &amp; Recipe Scaler
            </h1>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-600 dark:text-slate-300 sm:text-sm">
              Pick the best moisture-barrier pouch or jar, verify mandatory FSSAI label elements, turn waste peels/seeds into extra profit, and scale kitchen formulas into factory batches.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              onAskAi(
                tab === 'scaler'
                  ? `Give commercial SOP scaling tips for making ${selectedRecipe.outputName} from ${batchRawKg} kg raw ${selectedRecipe.name}, including equipment sizing and quality checks.`
                  : `Recommend the best barrier packaging, shelf-life validation, and FSSAI labeling tips for Indian value-added fruit/vegetable retail products.`,
              )
            }
            className="glass-ai-btn glass-sheen inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Ask AI Expert
          </button>
        </div>

        <div className="mt-4 flex flex-wrap gap-2 border-t border-[#10241B]/10 pt-4 dark:border-white/10">
          {(
            [
              ['packaging', 'Packaging & FSSAI Label', PackageCheck],
              ['preservation', 'Preservation Standards', FlaskConical],
              ['zerowaste', 'Zero-Waste Byproducts', Recycle],
              ['scaler', 'Recipe Ratio Scaler', Scale],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                tab === id
                  ? 'bg-amber-600 text-white dark:bg-amber-400 dark:text-[#060E0B]'
                  : 'glass-sub text-slate-700 dark:text-slate-200'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          ))}
        </div>
      </section>

      {tab === 'packaging' && (
        <div className="grid gap-5 lg:grid-cols-2">
          <section className="glass-panel space-y-4 rounded-2xl p-5">
            <h2 className="font-display text-base font-bold text-[#10241B] dark:text-white">
              Barrier Packaging Cost Estimator
            </h2>
            <div className="grid gap-2">
              {VA_PACKAGING_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setPackId(opt.id)}
                  className={`cursor-pointer rounded-xl border p-3 text-left transition ${
                    packId === opt.id
                      ? 'border-amber-500 bg-amber-500/10'
                      : 'border-white/10 bg-white/30 dark:bg-white/5'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#10241B] dark:text-white">{opt.name}</span>
                    <span className="font-mono text-xs font-bold text-amber-700 dark:text-amber-300">
                      ₹{opt.costInr.toFixed(1)}/unit
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-300">
                    {opt.bestFor} · Shelf life: {opt.shelfLife} · Barrier: {opt.moistureBarrier}
                  </p>
                </button>
              ))}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="glass-sub block rounded-xl p-3 text-xs">
                <span className="font-semibold text-slate-600 dark:text-slate-300">Order Quantity (packs)</span>
                <input
                  type="number"
                  min={50}
                  step={50}
                  value={packCount}
                  onChange={(e) => setPackCount(Math.max(1, Number(e.target.value) || 1))}
                  className="mt-1.5 w-full bg-transparent font-mono text-base font-bold text-[#10241B] focus:outline-none dark:text-white"
                />
              </label>
              <label className="glass-sub block rounded-xl p-3 text-xs">
                <span className="font-semibold text-slate-600 dark:text-slate-300">Label / Printing Cost (₹/pack)</span>
                <input
                  type="number"
                  min={0}
                  step={0.25}
                  value={labelCost}
                  onChange={(e) => setLabelCost(Math.max(0, Number(e.target.value) || 0))}
                  className="mt-1.5 w-full bg-transparent font-mono text-base font-bold text-[#10241B] focus:outline-none dark:text-white"
                />
              </label>
            </div>

            <div className="glass-sub flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/30 p-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Cost per Finished Pack
                </p>
                <p className="font-mono text-lg font-extrabold text-emerald-700 dark:text-[#34D399]">
                  {masked ? '₹••' : `₹${unitPackCost.toFixed(2)}`}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Total Batch Packaging Budget
                </p>
                <p className="font-mono text-xl font-extrabold text-[#10241B] dark:text-white">
                  {money(totalPackCost)}
                </p>
              </div>
            </div>
          </section>

          <section className="glass-panel space-y-3 rounded-2xl p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-bold text-[#10241B] dark:text-white">
                FSSAI Mandatory Label Checklist
              </h2>
              <span className="font-mono text-xs font-bold text-emerald-700 dark:text-[#34D399]">
                {fssaiChecks.length} / {FSSAI_LABEL_ITEMS.length}
              </span>
            </div>
            <div className="space-y-2">
              {FSSAI_LABEL_ITEMS.map((item) => {
                const done = fssaiChecks.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleFssai(item.id)}
                    className={`flex w-full cursor-pointer items-start gap-3 rounded-xl border p-3 text-left transition ${
                      done
                        ? 'border-emerald-500/40 bg-emerald-500/10'
                        : 'border-white/10 bg-white/30 dark:bg-white/5'
                    }`}
                  >
                    <CheckCircle2
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        done ? 'text-emerald-600 dark:text-[#34D399]' : 'text-slate-400'
                      }`}
                    />
                    <div>
                      <p className="text-xs font-bold text-[#10241B] dark:text-white">{item.label}</p>
                      <p className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-300">{item.detail}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {tab === 'preservation' && (
        <section className="glass-panel rounded-2xl p-5 sm:p-6">
          <h2 className="font-display text-base font-bold text-[#10241B] dark:text-white">
            Preservation, pH, Brix &amp; Moisture Standards
          </h2>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
            Verify these safety checkpoints before sealing any commercial batch to achieve 6–24 month shelf life naturally.
          </p>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-xs">
              <thead>
                <tr className="border-b border-[#10241B]/10 text-slate-500 dark:border-white/10 dark:text-slate-400">
                  <th className="py-2 pr-3 font-semibold">Product Family</th>
                  <th className="py-2 pr-3 font-semibold">Target Moisture / Brix</th>
                  <th className="py-2 pr-3 font-semibold">Safe pH</th>
                  <th className="py-2 pr-3 font-semibold">Storage Condition</th>
                  <th className="py-2 font-semibold">Preservation Method</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#10241B]/5 dark:divide-white/5">
                {PRESERVATION_STANDARDS.map((s) => (
                  <tr key={s.product}>
                    <td className="py-3 pr-3 font-semibold text-[#10241B] dark:text-white">{s.product}</td>
                    <td className="py-3 pr-3 font-mono font-bold text-amber-700 dark:text-amber-300">{s.targetMoisture}</td>
                    <td className="py-3 pr-3 font-mono">{s.targetPh}</td>
                    <td className="py-3 pr-3">{s.temp}</td>
                    <td className="py-3 text-slate-600 dark:text-slate-300">{s.naturalMethod}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {tab === 'zerowaste' && (
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ZERO_WASTE_BYPRODUCTS.map((item) => (
            <article key={item.rawProduce} className="glass-panel flex flex-col justify-between gap-3 rounded-2xl p-4">
              <div>
                <p className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-[#34D399]">
                  <Recycle className="h-3 w-3" /> Zero-Waste Conversion
                </p>
                <h3 className="mt-1 font-display text-base font-bold text-[#10241B] dark:text-white">
                  {item.rawProduce}
                </h3>
                <p className="mt-1 text-xs font-semibold text-amber-700 dark:text-amber-300">
                  Waste Part: {item.wastePart}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  → {item.valueAddedByproduct}
                </p>
              </div>
              <div className="glass-sub rounded-xl px-3 py-2 font-mono text-xs font-bold text-[#10241B] dark:text-white">
                Est. Value: {masked ? '₹•••' : item.estMarketValue}
              </div>
            </article>
          ))}
        </section>
      )}

      {tab === 'scaler' && (
        <div className="grid gap-5 lg:grid-cols-2">
          <section className="glass-panel space-y-4 rounded-2xl p-5">
            <h2 className="font-display text-base font-bold text-[#10241B] dark:text-white">
              Select Product Formula to Scale
            </h2>
            <div className="grid gap-2 sm:grid-cols-2">
              {RECIPE_FORMULAS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => {
                    setRecipeId(f.id);
                    setBatchRawKg(f.baseBatchKg);
                  }}
                  className={`cursor-pointer rounded-xl border p-3 text-left transition ${
                    recipeId === f.id
                      ? 'border-amber-500 bg-amber-500/10'
                      : 'border-white/10 bg-white/30 dark:bg-white/5'
                  }`}
                >
                  <p className="text-xs font-bold text-[#10241B] dark:text-white">{f.outputName}</p>
                  <p className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-300">
                    From {f.name} · Yield {Math.round(f.yieldRatio * 100)}%
                  </p>
                </button>
              ))}
            </div>

            <div className="glass-sub rounded-xl p-4">
              <div className="flex justify-between text-xs font-semibold">
                <span>Raw Produce Input Batch</span>
                <span className="font-mono text-sm font-extrabold text-amber-700 dark:text-amber-300">
                  {batchRawKg} kg
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={250}
                value={batchRawKg}
                onChange={(e) => setBatchRawKg(Number(e.target.value))}
                className="mt-2 w-full accent-amber-500"
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {[1, 5, 10, 25, 50, 100, 200].map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setBatchRawKg(v)}
                    className={`cursor-pointer rounded-lg px-2 py-1 font-mono text-[11px] font-bold ${
                      batchRawKg === v ? 'bg-amber-600 text-white' : 'bg-white/50 dark:bg-white/10'
                    }`}
                  >
                    {v} kg
                  </button>
                ))}
              </div>
            </div>
          </section>

          <section className="glass-panel space-y-4 rounded-2xl p-5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-300">
                  Scaled Production Sheet
                </p>
                <h2 className="font-display text-lg font-bold text-[#10241B] dark:text-white">
                  {selectedRecipe.outputName}
                </h2>
              </div>
              <div className="glass-sub rounded-xl px-3 py-2 text-right">
                <p className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">Est. Finished Output</p>
                <p className="font-mono text-lg font-extrabold text-emerald-700 dark:text-[#34D399]">
                  {(batchRawKg * selectedRecipe.yieldRatio).toFixed(1)} kg
                </p>
              </div>
            </div>

            <div className="space-y-2">
              {selectedRecipe.ingredients.map((ing) => {
                const rawTotal = ing.perKgRaw * batchRawKg;
                const display =
                  (ing.unit === 'g' || ing.unit === 'ml') && rawTotal >= 1000
                    ? `${(rawTotal / 1000).toFixed(2)} ${ing.unit === 'g' ? 'kg' : 'L'}`
                    : `${rawTotal >= 10 ? Math.round(rawTotal) : rawTotal.toFixed(1)} ${ing.unit}`;
                return (
                  <div key={ing.label} className="glass-sub flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-xs">
                    <span className="text-[#10241B] dark:text-slate-100">{ing.label}</span>
                    <span className="shrink-0 font-mono font-bold text-amber-700 dark:text-amber-300">
                      {display}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="glass-sub rounded-xl border border-amber-500/30 p-3.5 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
              <strong className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-300">
                <Flame className="h-3.5 w-3.5" /> Process Note:
              </strong>{' '}
              {selectedRecipe.processNote}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
