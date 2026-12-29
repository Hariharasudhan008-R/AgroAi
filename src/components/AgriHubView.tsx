import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Bug,
  CalendarRange,
  CheckCircle2,
  Circle,
  CloudSun,
  Compass,
  Copy,
  Database,
  Download,
  Droplets,
  ExternalLink,
  FileText,
  Film,
  FlaskConical,
  GitCompareArrows,
  Globe,
  Images,
  Landmark,
  LifeBuoy,
  MapPin,
  PhoneCall,
  Plus,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  Sprout,
  Trash2,
  TrendingUp,
  UserCheck,
  Wrench,
} from 'lucide-react';
import { useI18n } from '../lib/i18n';
import { CropAvatar } from './CropAvatar';
import {
  CENTRAL_HELPLINES,
  CENTRAL_SCHEMES,
  DIARY_CATEGORIES,
  PAYMENT_MODES,
  SEASON_TEMPLATES,
  SEED_DISEASE_GUIDES,
  STATE_SCHEMES,
} from '../data/agriHubData';
import type { AppSection } from '../types';
import { LiquidSelect } from './LiquidSelect';

type HubTab = 'directory' | 'pests' | 'soil' | 'checklist' | 'schemes' | 'diary';
type SchemeScope = 'central' | 'state';
type NpkLevel = 'Low' | 'Medium' | 'High';

interface AgriHubViewProps {
  onNavigate: (section: AppSection) => void;
  onAskAi: (prompt: string) => void;
  masked: boolean;
}

interface CustomStep {
  id: string;
  label: string;
  tip: string;
  dayRange: string;
  category: 'Land & Soil' | 'Sowing & Care' | 'Crop Protection' | 'Harvest & Sale';
}

interface DiaryEntry {
  id: string;
  title: string;
  kind: 'expense' | 'income';
  amount: number;
  date: string;
  isoDate?: string;
  category?: string;
  crop?: string;
  payment?: string;
}

const CHECKLIST_STORAGE_KEY = 'agriprofit_season_checklist_v2';
const CUSTOM_STEPS_KEY = 'agriprofit_custom_steps_v1';
const DIARY_STORAGE_KEY = 'agriprofit_farm_diary_v2';

const SOIL_TYPES = [
  'Red Loam',
  'Black Cotton',
  'Alluvial',
  'Clay / Heavy',
  'Sandy Loam',
  'Laterite',
] as const;

function getSoilProfile(ph: number, ec: number, oc: number, acres: number, soilType: string) {
  let score = 100;
  if (ph < 6.0 || ph > 7.8) score -= 24;
  else if (ph < 6.5 || ph > 7.5) score -= 10;
  if (ec > 2.5) score -= 28;
  else if (ec > 1.2) score -= 12;
  if (oc < 0.5) score -= 20;
  else if (oc < 0.75) score -= 8;
  score = Math.max(25, Math.min(100, score));

  const safeAcres = Math.max(0.25, acres);
  let zone = 'Neutral / Ideal Zone';
  let color = 'text-emerald-700 dark:text-[#34D399]';
  let crops = 'Sugarcane, Cotton, Maize, Pulses, Mango, Tomato, Groundnut';
  let fix = 'Balanced nutrient availability. Maintain mulching and legume rotation every year.';
  let amendment = 'No lime or gypsum needed — add 2–3 tonnes FYM/vermicompost per acre.';
  let bioInputs = 'Azospirillum + Phosphobacteria + Trichoderma viride';

  if (ph < 5.5) {
    zone = 'Strongly Acidic';
    color = 'text-rose-700 dark:text-rose-300';
    crops = 'Tea, Coffee, Pineapple, Potato, Black Pepper, Ginger';
    fix = 'Apply agricultural lime in split doses after lab confirmation and increase organic matter.';
    amendment = `Estimated ~${Math.round(safeAcres * 400)}–${Math.round(safeAcres * 650)} kg agricultural lime for ${safeAcres} ac (verify with Soil Lab).`;
    bioInputs = 'Enriched compost + Dolomite lime + Pseudomonas';
  } else if (ph < 6.5) {
    zone = 'Slightly Acidic (Good)';
    color = 'text-amber-700 dark:text-[#F6D38A]';
    crops = 'Paddy, Turmeric, Groundnut, Banana, Vegetables, Potato';
    fix = 'Well-suited for most South Indian crops. Add vermicompost or wood ash gently if drifting lower.';
    amendment = `Light maintenance: ~${Math.round(safeAcres * 100)}–${Math.round(safeAcres * 150)} kg lime/dolomite only if pH drops below 6.0.`;
    bioInputs = 'Rhizobium (for pulses/groundnut) + Trichoderma';
  } else if (ph > 8.2) {
    zone = 'Strongly Alkaline / Sodic';
    color = 'text-rose-700 dark:text-rose-300';
    crops = 'Salt-tolerant Barley, Date Palm, Moringa (after reclamation), Rhodes Grass';
    fix = 'Apply agricultural gypsum, ensure deep drainage, flush excess salts, and grow green manure (Dhaincha).';
    amendment = `Estimated ~${Math.round(safeAcres * 500)}–${Math.round(safeAcres * 800)} kg agricultural gypsum for ${safeAcres} ac (confirm via Soil Lab).`;
    bioInputs = 'Green manure (Sesbania) + Humic acid + Zinc sulphate';
  } else if (ph > 7.5) {
    zone = 'Slightly Alkaline';
    color = 'text-amber-700 dark:text-[#F6D38A]';
    crops = 'Cotton, Wheat, Mustard, Moringa, Coconut, Groundnut';
    fix = 'Use compost, green leaf manure, and chelated zinc/iron foliar sprays if young leaves turn yellow.';
    amendment = `Optional ~${Math.round(safeAcres * 150)}–${Math.round(safeAcres * 250)} kg gypsum for ${safeAcres} ac if soil is ${soilType}.`;
    bioInputs = 'FYM + Sulphur + Chelated Micronutrients';
  }

  const salinityNote =
    ec <= 1.0
      ? 'Low salinity (safe for all crops)'
      : ec <= 2.0
        ? 'Moderate salinity (watch sensitive veggies/nurseries)'
        : 'High salinity risk (flush salts with good water & improve drainage)';

  const carbonNote =
    oc >= 0.75
      ? 'Rich organic carbon (strong moisture & microbe health)'
      : oc >= 0.5
        ? 'Medium organic carbon (add compost every season)'
        : 'Low organic carbon (priority: FYM, vermicompost & green manure)';

  return { score, zone, color, crops, fix, amendment, bioInputs, salinityNote, carbonNote };
}

export function AgriHubView({ onNavigate, onAskAi, masked }: AgriHubViewProps) {
  const { t } = useI18n();
  const [tab, setTab] = useState<HubTab>('directory');

  // Soil & pH Lab state
  const [soilPh, setSoilPh] = useState(6.8);
  const [soilType, setSoilType] = useState<(typeof SOIL_TYPES)[number]>('Red Loam');
  const [soilEc, setSoilEc] = useState(0.8);
  const [soilOc, setSoilOc] = useState(0.62);
  const [soilAcres, setSoilAcres] = useState(2);
  const [npkN, setNpkN] = useState<NpkLevel>('Medium');
  const [npkP, setNpkP] = useState<NpkLevel>('Low');
  const [npkK, setNpkK] = useState<NpkLevel>('High');

  // Schemes & Helplines state
  const [schemeScope, setSchemeScope] = useState<SchemeScope>('central');
  const [centralCategory, setCentralCategory] = useState('All');
  const [selectedState, setSelectedState] = useState('Maharashtra');
  const [schemeSearch, setSchemeSearch] = useState('');

  // Pests & Seed-Disease state
  const [pestCropFilter, setPestCropFilter] = useState('All');
  const [pestSearch, setPestSearch] = useState('');

  // Checklist state
  const [templateId, setTemplateId] = useState('general');
  const [stepCatFilter, setStepCatFilter] = useState('All');
  const [customStepText, setCustomStepText] = useState('');
  const [customStepDay, setCustomStepDay] = useState('Custom');
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem(CHECKLIST_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as Record<string, boolean>) : {};
    } catch {
      return {};
    }
  });
  const [customSteps, setCustomSteps] = useState<CustomStep[]>(() => {
    try {
      const saved = localStorage.getItem(CUSTOM_STEPS_KEY);
      return saved ? (JSON.parse(saved) as CustomStep[]) : [];
    } catch {
      return [];
    }
  });
  const [copiedNote, setCopiedNote] = useState(false);

  // Daily Diary state
  const [diary, setDiary] = useState<DiaryEntry[]>(() => {
    try {
      const saved = localStorage.getItem(DIARY_STORAGE_KEY);
      if (saved) return JSON.parse(saved) as DiaryEntry[];
      const legacy = localStorage.getItem('agriprofit_farm_diary_v1');
      return legacy ? (JSON.parse(legacy) as DiaryEntry[]) : [];
    } catch {
      return [];
    }
  });
  const [entryTitle, setEntryTitle] = useState('');
  const [entryKind, setEntryKind] = useState<'expense' | 'income'>('expense');
  const [entryCategory, setEntryCategory] = useState<string>('Seeds');
  const [entryCrop, setEntryCrop] = useState('');
  const [entryPayment, setEntryPayment] = useState<string>('UPI');
  const [entryDate, setEntryDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [entryAmount, setEntryAmount] = useState('');
  const [diarySearch, setDiarySearch] = useState('');
  const [diaryFilterKind, setDiaryFilterKind] = useState<'all' | 'expense' | 'income'>('all');

  useEffect(() => {
    try {
      localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(checkedSteps));
    } catch {
      // Ignore storage errors
    }
  }, [checkedSteps]);

  useEffect(() => {
    try {
      localStorage.setItem(CUSTOM_STEPS_KEY, JSON.stringify(customSteps));
    } catch {
      // Ignore storage errors
    }
  }, [customSteps]);

  useEffect(() => {
    try {
      localStorage.setItem(DIARY_STORAGE_KEY, JSON.stringify(diary));
    } catch {
      // Ignore storage errors
    }
  }, [diary]);

  const activeTemplate =
    SEASON_TEMPLATES.find((tpl) => tpl.id === templateId) ?? SEASON_TEMPLATES[0];
  const allStepsForTemplate = useMemo(
    () => [...activeTemplate.steps, ...(templateId === 'general' ? customSteps : [])],
    [activeTemplate.steps, customSteps, templateId],
  );
  const filteredSteps = useMemo(
    () =>
      allStepsForTemplate.filter(
        (s) => stepCatFilter === 'All' || s.category === stepCatFilter,
      ),
    [allStepsForTemplate, stepCatFilter],
  );
  const completedCount = allStepsForTemplate.filter((s) => checkedSteps[s.id]).length;
  const progressPct =
    allStepsForTemplate.length > 0
      ? Math.round((completedCount / allStepsForTemplate.length) * 100)
      : 0;

  const soilInfo = getSoilProfile(soilPh, soilEc, soilOc, soilAcres, soilType);

  const centralCategories = useMemo(
    () => ['All', ...Array.from(new Set(CENTRAL_SCHEMES.map((s) => s.category)))],
    [],
  );

  const filteredCentralSchemes = useMemo(() => {
    const q = schemeSearch.trim().toLowerCase();
    return CENTRAL_SCHEMES.filter((s) => {
      const catOk = centralCategory === 'All' || s.category === centralCategory;
      const qOk =
        !q ||
        `${s.name} ${s.benefit} ${s.detail} ${s.category} ${s.eligibility}`
          .toLowerCase()
          .includes(q);
      return catOk && qOk;
    });
  }, [centralCategory, schemeSearch]);

  const activeStateGroup = useMemo(
    () => STATE_SCHEMES.find((g) => g.state === selectedState) ?? STATE_SCHEMES[0],
    [selectedState],
  );

  const filteredStateSchemes = useMemo(() => {
    const q = schemeSearch.trim().toLowerCase();
    return activeStateGroup.schemes.filter(
      (s) =>
        !q || `${s.name} ${s.benefit} ${s.detail} ${s.category}`.toLowerCase().includes(q),
    );
  }, [activeStateGroup, schemeSearch]);

  const pestCrops = useMemo(
    () => ['All', ...SEED_DISEASE_GUIDES.map((g) => g.crop)],
    [],
  );

  const filteredPestGuides = useMemo(() => {
    const q = pestSearch.trim().toLowerCase();
    return SEED_DISEASE_GUIDES.filter((g) => {
      const cropOk = pestCropFilter === 'All' || g.crop === pestCropFilter;
      const qOk =
        !q ||
        `${g.crop} ${g.disease} ${g.symptoms} ${g.cause} ${g.organicRemedy} ${g.seedTreatment}`
          .toLowerCase()
          .includes(q);
      return cropOk && qOk;
    });
  }, [pestCropFilter, pestSearch]);

  const filteredDiary = useMemo(() => {
    const q = diarySearch.trim().toLowerCase();
    return diary.filter((entry) => {
      const kindOk = diaryFilterKind === 'all' || entry.kind === diaryFilterKind;
      const qOk =
        !q ||
        `${entry.title} ${entry.category ?? ''} ${entry.crop ?? ''} ${entry.payment ?? ''}`
          .toLowerCase()
          .includes(q);
      return kindOk && qOk;
    });
  }, [diary, diaryFilterKind, diarySearch]);

  const diaryTotals = useMemo(() => {
    let income = 0;
    let expense = 0;
    const catMap: Record<string, number> = {};
    for (const item of diary) {
      if (item.kind === 'income') {
        income += item.amount;
      } else {
        expense += item.amount;
        const cat = item.category || 'Other';
        catMap[cat] = (catMap[cat] ?? 0) + item.amount;
      }
    }
    const breakdown = Object.entries(catMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);
    const margin = income > 0 ? Math.round(((income - expense) / income) * 100) : 0;
    return { income, expense, balance: income - expense, margin, breakdown };
  }, [diary]);

  function fmtInr(amount: number) {
    if (masked) return '₹••••';
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  }

  function handleAddDiary(e: React.FormEvent) {
    e.preventDefault();
    const numeric = Number(entryAmount);
    if (!entryTitle.trim() || !Number.isFinite(numeric) || numeric <= 0) return;
    const dateObj = entryDate ? new Date(`${entryDate}T00:00:00`) : new Date();
    const displayDate = dateObj.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: '2-digit',
    });
    const item: DiaryEntry = {
      id: `${Date.now()}`,
      title: entryTitle.trim().slice(0, 90),
      kind: entryKind,
      amount: Math.round(numeric),
      date: displayDate,
      isoDate: entryDate,
      category: entryCategory,
      crop: entryCrop.trim().slice(0, 40) || undefined,
      payment: entryPayment,
    };
    setDiary((prev) => [item, ...prev]);
    setEntryTitle('');
    setEntryAmount('');
  }

  function handleAddCustomStep(e: React.FormEvent) {
    e.preventDefault();
    if (!customStepText.trim()) return;
    const next: CustomStep = {
      id: `custom_${Date.now()}`,
      label: customStepText.trim().slice(0, 80),
      tip: 'Custom reminder added by you.',
      dayRange: customStepDay.trim().slice(0, 18) || 'Custom',
      category: 'Sowing & Care',
    };
    setCustomSteps((prev) => [...prev, next]);
    setCustomStepText('');
    setTemplateId('general');
  }

  async function handleCopyChecklist() {
    const lines = allStepsForTemplate.map(
      (s, idx) => `${checkedSteps[s.id] ? '[✓]' : '[ ]'} ${idx + 1}. ${s.label} (${s.dayRange})`,
    );
    try {
      await navigator.clipboard.writeText(
        `AgriProfit AI – ${activeTemplate.label} Checklist\n${lines.join('\n')}`,
      );
      setCopiedNote(true);
      setTimeout(() => setCopiedNote(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  }

  function handleExportDiaryCsv() {
    const header = 'Date,Title,Type,Category,Crop/Plot,Payment,Amount_INR\n';
    const rows = diary.map((item) => {
      const esc = (v?: string) => `"${String(v ?? '').replace(/"/g, '""')}"`;
      return [
        esc(item.isoDate || item.date),
        esc(item.title),
        esc(item.kind),
        esc(item.category || 'Other'),
        esc(item.crop || ''),
        esc(item.payment || ''),
        item.amount,
      ].join(',');
    });
    const blob = new Blob([header + rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `agriprofit-daily-diary-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const tabs: { id: HubTab; label: string; icon: typeof Compass }[] = [
    { id: 'directory', label: 'All Features', icon: Compass },
    { id: 'schemes', label: 'India Schemes & Helplines', icon: Landmark },
    { id: 'pests', label: 'Seeds, Pests & Disease', icon: Bug },
    { id: 'soil', label: 'Soil & pH Lab', icon: Sprout },
    { id: 'checklist', label: 'Season Steps', icon: CheckCircle2 },
    { id: 'diary', label: 'Daily Diary', icon: BookOpen },
  ];

  const featureCards: {
    title: string;
    desc: string;
    icon: typeof Compass;
    accent: string;
    action: () => void;
  }[] = [
    {
      title: t.navFarms,
      desc: 'Add, edit, delete farm profiles and run transparent formula-based profit predictions.',
      icon: MapPin,
      accent: 'text-emerald-700 dark:text-[#34D399]',
      action: () => onNavigate('farms'),
    },
    {
      title: t.navWeather,
      desc: 'Search or tap any India location on Google Maps for live weather & AI farming summary.',
      icon: CloudSun,
      accent: 'text-sky-700 dark:text-sky-300',
      action: () => onNavigate('weather'),
    },
    {
      title: t.navPrices,
      desc: 'Live mandi headlines, sample & Agmarknet price trends with interactive charts.',
      icon: TrendingUp,
      accent: 'text-amber-700 dark:text-[#E8A838]',
      action: () => onNavigate('prices'),
    },
    {
      title: t.navPlanner,
      desc: 'Enter land, soil, water & budget to see the top 4 profitable crops in ₹.',
      icon: SlidersHorizontal,
      accent: 'text-emerald-700 dark:text-[#34D399]',
      action: () => onNavigate('planner'),
    },
    {
      title: t.navCompare,
      desc: 'Side-by-side 3-option comparison, intercropping, subsidy mapping & 3-year chart.',
      icon: GitCompareArrows,
      accent: 'text-sky-700 dark:text-sky-300',
      action: () => onNavigate('compare'),
    },
    {
      title: t.navIrrigation,
      desc: 'Soil moisture zones, auto/manual pump controls, and water usage logs.',
      icon: Droplets,
      accent: 'text-sky-700 dark:text-sky-300',
      action: () => onNavigate('irrigation'),
    },
    {
      title: t.navLab,
      desc: 'Check KCC loan EMI, subsidies, PM-KISAN & price drop safety.',
      icon: FlaskConical,
      accent: 'text-amber-700 dark:text-[#E8A838]',
      action: () => onNavigate('lab'),
    },
    {
      title: t.navCalendar,
      desc: 'See exact sowing, growing & harvest months for every season.',
      icon: CalendarRange,
      accent: 'text-emerald-700 dark:text-[#34D399]',
      action: () => onNavigate('calendar'),
    },
    {
      title: t.navTools,
      desc: 'Compare 2 crops, drip savings, NPK fertilizer & Acre/Quintal units.',
      icon: Wrench,
      accent: 'text-sky-700 dark:text-sky-300',
      action: () => onNavigate('tools'),
    },
    {
      title: t.navReports,
      desc: 'Compare saved predictions side by side and download PDF, CSV, or JSON reports.',
      icon: FileText,
      accent: 'text-emerald-700 dark:text-[#34D399]',
      action: () => onNavigate('reports'),
    },
    {
      title: t.navVideos,
      desc: 'Watch farming tutorials, drip demos & crop walkthrough videos.',
      icon: Film,
      accent: 'text-emerald-700 dark:text-[#34D399]',
      action: () => onNavigate('videos'),
    },
    {
      title: t.navGallery,
      desc: 'Browse field photos, soil examples, harvests & irrigation setups.',
      icon: Images,
      accent: 'text-sky-700 dark:text-sky-300',
      action: () => onNavigate('gallery'),
    },
    {
      title: t.navPlans,
      desc: 'View, edit, lock & export all your saved cloud farm plans.',
      icon: Database,
      accent: 'text-emerald-700 dark:text-[#34D399]',
      action: () => onNavigate('database'),
    },
    {
      title: t.navSources,
      desc: 'Browse 18 trusted global & Indian market, weather & agri portals.',
      icon: Globe,
      accent: 'text-teal-700 dark:text-teal-300',
      action: () => onNavigate('sources'),
    },
    {
      title: 'How To Use Guide',
      desc: '30 visual sample steps and 3 lengthy multi-language dubbed walkthrough videos.',
      icon: BookOpen,
      accent: 'text-emerald-700 dark:text-[#34D399]',
      action: () => onNavigate('guide'),
    },
    {
      title: t.navSupport,
      desc: 'AI chatbot, WhatsApp, Tamil helpline, alerts, field visits & NPS ratings.',
      icon: LifeBuoy,
      accent: 'text-emerald-700 dark:text-[#34D399]',
      action: () => onNavigate('support'),
    },
    {
      title: t.askAi,
      desc: 'Ask any farming or app question in Tamil, Hindi, English & more.',
      icon: Sparkles,
      accent: 'text-amber-700 dark:text-[#E8A838]',
      action: () => onAskAi('Give me a simple overview of all farming features in AgriProfit AI.'),
    },
  ];

  const maxCatSpend = Math.max(1, ...diaryTotals.breakdown.map(([, val]) => val));

  return (
    <section className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#10241B] dark:text-white md:text-3xl">
          {t.hubTitle}
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
          {t.hubSubtitle}
        </p>
      </div>

      {/* Liquid Glass Tab Navigation */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`glass-sheen inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2.5 text-xs font-semibold transition ${
                active
                  ? 'nav-item-active-glow'
                  : 'glass-panel text-[#10241B] hover:bg-white/60 dark:text-slate-200 dark:hover:bg-white/10'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* 1. One-Tap All Features Directory */}
      {tab === 'directory' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {featureCards.map((card) => {
              const Icon = card.icon;
              return (
                <button
                  key={card.title}
                  type="button"
                  onClick={card.action}
                  className="glass-panel glass-hover glass-sheen group flex cursor-pointer flex-col justify-between rounded-2xl p-5 text-left"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="glass-sub flex h-10 w-10 items-center justify-center rounded-xl">
                        <Icon className={`h-5 w-5 ${card.accent}`} />
                      </div>
                      <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-1 group-hover:text-emerald-700 dark:group-hover:text-[#34D399]" />
                    </div>
                    <h2 className="mt-4 font-display text-base font-bold text-[#10241B] dark:text-white">
                      {card.title}
                    </h2>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {card.desc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="glass-panel flex flex-col justify-between gap-4 rounded-2xl p-5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-600/15 text-emerald-700 dark:bg-[#34D399]/15 dark:text-[#34D399]">
                <PhoneCall className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-[#10241B] dark:text-white">
                  Kisan Call Centre (All India Toll-Free)
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Call <span className="font-mono font-semibold">1800-180-1551</span> anytime between 6 AM and 10 PM in Tamil, Hindi &amp; 20+ languages.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setTab('schemes')}
              className="glass-sub glass-sheen shrink-0 cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold text-[#10241B] dark:text-white"
            >
              Browse Central &amp; State Schemes
            </button>
          </div>

          <div className="glass-panel flex flex-col justify-between gap-4 rounded-2xl p-5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <div className="glass-sub flex h-11 w-11 shrink-0 items-center justify-center rounded-xl">
                <FileText className="h-5 w-5 text-emerald-700 dark:text-[#34D399]" />
              </div>
              <div>
                <p className="text-sm font-bold text-[#10241B] dark:text-white">
                  AGRO AI Web App Blueprint (PDF)
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Full 3-page specification covering roles, prediction formula, data design, and security.
                </p>
              </div>
            </div>
            <a
              href="/assets/aistudio/AGRO_AI_Web_App_All_Features_6acf3e61.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="glass-sub glass-sheen inline-flex w-fit shrink-0 items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-[#10241B] dark:text-white"
            >
              Open All-Features PDF
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      )}

      {/* 2. India Government Schemes & Helplines (Separate Central & State!) */}
      {tab === 'schemes' && (
        <div className="space-y-5">
          {/* Scope Switcher + Search */}
          <div className="glass-panel flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setSchemeScope('central');
                  setSchemeSearch('');
                }}
                className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold transition ${
                  schemeScope === 'central'
                    ? 'nav-item-active-glow'
                    : 'glass-sub text-slate-700 dark:text-slate-200'
                }`}
              >
                Central Government ({CENTRAL_SCHEMES.length})
              </button>
              <button
                type="button"
                onClick={() => {
                  setSchemeScope('state');
                  setSchemeSearch('');
                }}
                className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold transition ${
                  schemeScope === 'state'
                    ? 'nav-item-active-glow'
                    : 'glass-sub text-slate-700 dark:text-slate-200'
                }`}
              >
                State Government ({STATE_SCHEMES.length} States)
              </button>
            </div>
            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                value={schemeSearch}
                onChange={(e) => setSchemeSearch(e.target.value)}
                placeholder="Search scheme, loan, subsidy, helpline..."
                className="glass-sub h-10 w-full rounded-xl pl-9 pr-3 text-xs text-[#10241B] focus:outline-none focus:ring-2 focus:ring-emerald-600/50 dark:text-white"
              />
            </div>
          </div>

          {/* CENTRAL GOVERNMENT SECTION */}
          {schemeScope === 'central' && (
            <div className="space-y-5">
              {/* National Toll-Free Helplines */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
                {CENTRAL_HELPLINES.map((hl) => (
                  <div
                    key={hl.name}
                    className="kpi-glass-emerald flex flex-col justify-between rounded-2xl bg-[#072616] p-4 text-white"
                  >
                    <div>
                      <p className="text-xs font-semibold text-lime-300">{hl.name}</p>
                      <a
                        href={`tel:${hl.number.replace(/[^0-9+]/g, '')}`}
                        className="mt-2 inline-flex items-center gap-2 font-mono text-xl font-bold text-white hover:text-lime-200"
                      >
                        <PhoneCall className="h-4 w-4 text-lime-300" />
                        {hl.number}
                      </a>
                      <p className="mt-1.5 text-[11px] leading-relaxed text-emerald-100/85">
                        {hl.purpose}
                      </p>
                      <p className="mt-1 text-[11px] text-emerald-200/70">{hl.hours}</p>
                    </div>
                    <a
                      href={hl.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-flex w-fit items-center gap-1 text-[11px] font-semibold text-lime-300 hover:underline"
                    >
                      Official Site <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                ))}
              </div>

              {/* Central Category Filter */}
              <div className="flex flex-wrap gap-2">
                {centralCategories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCentralCategory(cat)}
                    className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      centralCategory === cat
                        ? 'bg-emerald-700 text-white dark:bg-[#34D399] dark:text-[#060E0B]'
                        : 'glass-sub text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Central Scheme Cards */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {filteredCentralSchemes.map((scheme) => (
                  <div
                    key={scheme.id}
                    className="glass-panel glass-hover flex flex-col justify-between rounded-2xl p-5"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-[11px] font-medium text-emerald-700 dark:text-[#34D399]">
                            {scheme.category} · {scheme.badge}
                          </p>
                          <h3 className="mt-0.5 font-display text-base font-bold text-[#10241B] dark:text-white">
                            {scheme.name}
                          </h3>
                        </div>
                        {scheme.phone && (
                          <a
                            href={`tel:${scheme.phone}`}
                            className="glass-sub inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 font-mono text-[11px] font-semibold text-emerald-800 dark:text-lime-300"
                          >
                            <PhoneCall className="h-3 w-3" />
                            {scheme.phone}
                          </a>
                        )}
                      </div>
                      <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                        {scheme.benefit}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        <strong className="text-slate-700 dark:text-slate-200">Eligibility:</strong>{' '}
                        {scheme.eligibility}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">{scheme.detail}</p>
                    </div>
                    <div className="mt-4 flex flex-wrap items-center gap-3">
                      <a
                        href={scheme.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:underline dark:text-[#34D399]"
                      >
                        Official Portal <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                      <button
                        type="button"
                        onClick={() =>
                          onAskAi(
                            `Explain step-by-step how to apply for "${scheme.name}" (Central Govt scheme), required documents, and subsidy limits.`,
                          )
                        }
                        className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-amber-700 hover:underline dark:text-[#E8A838]"
                      >
                        <Sparkles className="h-3 w-3" /> How to apply
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STATE GOVERNMENT SECTION */}
          {schemeScope === 'state' && (
            <div className="space-y-5">
              {/* State Picker Pills */}
              <div className="flex flex-wrap gap-2">
                {STATE_SCHEMES.map((group) => (
                  <button
                    key={group.state}
                    type="button"
                    onClick={() => setSelectedState(group.state)}
                    className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      selectedState === group.state
                        ? 'nav-item-active-glow'
                        : 'glass-sub text-slate-700 hover:bg-white/70 dark:text-slate-200 dark:hover:bg-white/10'
                    }`}
                  >
                    {group.state}
                  </button>
                ))}
              </div>

              {/* Selected State Helpline Banner */}
              <div className="kpi-glass-emerald flex flex-col justify-between gap-4 rounded-2xl bg-[#072616] p-5 text-white sm:flex-row sm:items-center">
                <div>
                  <p className="text-xs font-semibold text-lime-300">
                    {activeStateGroup.state} · {activeStateGroup.helplineLabel}
                  </p>
                  <a
                    href={`tel:${activeStateGroup.helplineNumber.replace(/[^0-9+]/g, '')}`}
                    className="mt-1 inline-flex items-center gap-2 font-mono text-2xl font-bold text-white hover:text-lime-200"
                  >
                    <PhoneCall className="h-5 w-5 text-lime-300" />
                    {activeStateGroup.helplineNumber}
                  </a>
                  <p className="mt-1 text-xs text-emerald-100/80">
                    Official portal: {activeStateGroup.portalName} · Backup national line: 1800-180-1551
                  </p>
                </div>
                <a
                  href={activeStateGroup.portalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cta-lime-glow inline-flex w-fit shrink-0 items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold"
                >
                  Open {activeStateGroup.state} Portal
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>

              {/* State Schemes Grid */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {filteredStateSchemes.map((scheme) => (
                  <div
                    key={scheme.name}
                    className="glass-panel glass-hover flex flex-col justify-between rounded-2xl p-5"
                  >
                    <div className="space-y-2">
                      <p className="text-[11px] font-medium text-emerald-700 dark:text-[#34D399]">
                        {activeStateGroup.state} · {scheme.category}
                      </p>
                      <h3 className="font-display text-base font-bold text-[#10241B] dark:text-white">
                        {scheme.name}
                      </h3>
                      <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                        {scheme.benefit}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{scheme.detail}</p>
                    </div>
                    <div className="mt-4 flex flex-wrap items-center gap-3">
                      <a
                        href={scheme.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:underline dark:text-[#34D399]"
                      >
                        State Portal <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                      <button
                        type="button"
                        onClick={() =>
                          onAskAi(
                            `Explain how a farmer in ${activeStateGroup.state} applies for "${scheme.name}", documents needed, and subsidy amount.`,
                          )
                        }
                        className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-amber-700 hover:underline dark:text-[#E8A838]"
                      >
                        <Sparkles className="h-3 w-3" /> Ask AI steps
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3. Seeds, Pests & Disease Solutions + When to Call Agent */}
      {tab === 'pests' && (
        <div className="space-y-5">
          <div className="glass-panel flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-1.5">
              {pestCrops.map((crop) => (
                <button
                  key={crop}
                  type="button"
                  onClick={() => setPestCropFilter(crop)}
                  className={`cursor-pointer rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                    pestCropFilter === crop
                      ? 'nav-item-active-glow'
                      : 'glass-sub text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {crop}
                </button>
              ))}
            </div>
            <div className="relative w-full shrink-0 sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                value={pestSearch}
                onChange={(e) => setPestSearch(e.target.value)}
                placeholder="Search seed, blight, wilt, thrips..."
                className="glass-sub h-10 w-full rounded-xl pl-9 pr-3 text-xs text-[#10241B] focus:outline-none focus:ring-2 focus:ring-emerald-600/50 dark:text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {filteredPestGuides.map((guide) => (
              <div
                key={guide.id}
                className="glass-panel flex flex-col justify-between rounded-2xl p-5"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <CropAvatar name={guide.crop} size="md" />
                      <div>
                        <p className="text-[11px] font-medium text-emerald-700 dark:text-[#34D399]">
                          {guide.crop} · {guide.stage} · {guide.severity} Risk
                        </p>
                        <h3 className="font-display text-base font-bold text-[#10241B] dark:text-white">
                          {guide.disease}
                        </h3>
                      </div>
                    </div>
                    <Bug className="h-4 w-4 shrink-0 text-amber-700 dark:text-[#E8A838]" />
                  </div>

                  <div className="space-y-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    <p>
                      <strong className="text-[#10241B] dark:text-white">Symptoms:</strong>{' '}
                      {guide.symptoms}
                    </p>
                    <p>
                      <strong className="text-[#10241B] dark:text-white">Cause:</strong>{' '}
                      {guide.cause}
                    </p>
                    <p>
                      <strong className="text-emerald-800 dark:text-[#34D399]">
                        Seed Treatment (Prevention):
                      </strong>{' '}
                      {guide.seedTreatment}
                    </p>
                    <p>
                      <strong className="text-emerald-800 dark:text-[#34D399]">
                        Organic / Bio Remedy:
                      </strong>{' '}
                      {guide.organicRemedy}
                    </p>
                    <p>
                      <strong className="text-amber-800 dark:text-[#F6D38A]">
                        If Severe (Chemical Step):
                      </strong>{' '}
                      {guide.chemicalOption}
                    </p>
                  </div>

                  <div className="glass-sub flex items-start gap-2 rounded-xl px-3.5 py-2.5 text-[11px] text-amber-950 dark:text-[#F6D38A]">
                    <UserCheck className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-[#E8A838]" />
                    <div>
                      <strong className="font-semibold">When to call Agri Officer / Agent: </strong>
                      {guide.callExpertWhen}
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onAskAi(
                        `My ${guide.crop} crop shows "${guide.disease}" symptoms (${guide.symptoms}). Give me a safe step-by-step organic + chemical recovery plan, dose per litre, and tell me if I should call my local KVK officer.`,
                      )
                    }
                    className="glass-sub glass-sheen inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-[#10241B] dark:text-white"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-amber-600 dark:text-[#E8A838]" />
                    Ask AI Treatment Plan
                  </button>
                  <a
                    href={`tel:${guide.expertContact.replace(/[^0-9+]/g, '')}`}
                    className="glass-sub inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 font-mono text-xs font-semibold text-emerald-800 dark:text-lime-300"
                  >
                    <PhoneCall className="h-3.5 w-3.5" />
                    {guide.expertContact}
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. Upgraded Soil & pH Lab */}
      {tab === 'soil' && (
        <div className="space-y-5">
          <div className="glass-panel space-y-6 rounded-2xl p-6">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <h2 className="font-display text-lg font-bold text-[#10241B] dark:text-white">
                  Smart Soil Health &amp; pH Lab
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Match your Soil Health Card readings (pH, EC salinity, Organic Carbon, NPK) for crop matching &amp; lime/gypsum estimates.
                </p>
              </div>
              <div className="flex items-baseline gap-4">
                <div className="text-right">
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">Soil Score</p>
                  <p className="font-mono text-2xl font-extrabold tabular-nums text-emerald-700 dark:text-[#34D399]">
                    {soilInfo.score}/100
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">Active pH</p>
                  <p className="font-mono text-3xl font-extrabold tabular-nums text-[#10241B] dark:text-white">
                    {soilPh.toFixed(1)}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div className="space-y-4">
                <div>
                  <label className="mb-1.5 flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-200">
                    <span>Soil pH Level</span>
                    <span className="font-mono">{soilPh.toFixed(1)}</span>
                  </label>
                  <input
                    type="range"
                    min={4.0}
                    max={9.0}
                    step={0.1}
                    value={soilPh}
                    onChange={(e) => setSoilPh(Number(e.target.value))}
                    className="h-2.5 w-full cursor-pointer accent-emerald-600 dark:accent-[#34D399]"
                  />
                  <div className="mt-1 flex justify-between font-mono text-[10px] text-slate-500 dark:text-slate-400">
                    <span>4.0 Acidic</span>
                    <span>6.5–7.5 Ideal</span>
                    <span>9.0 Alkaline</span>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-200">
                    <span>EC / Salinity (dS/m)</span>
                    <span className="font-mono">{soilEc.toFixed(1)} dS/m</span>
                  </label>
                  <input
                    type="range"
                    min={0.2}
                    max={4.5}
                    step={0.1}
                    value={soilEc}
                    onChange={(e) => setSoilEc(Number(e.target.value))}
                    className="h-2.5 w-full cursor-pointer accent-amber-600 dark:accent-[#E8A838]"
                  />
                </div>

                <div>
                  <label className="mb-1.5 flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-200">
                    <span>Organic Carbon (%)</span>
                    <span className="font-mono">{soilOc.toFixed(2)}%</span>
                  </label>
                  <input
                    type="range"
                    min={0.1}
                    max={1.5}
                    step={0.02}
                    value={soilOc}
                    onChange={(e) => setSoilOc(Number(e.target.value))}
                    className="h-2.5 w-full cursor-pointer accent-emerald-600 dark:accent-[#34D399]"
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                      Soil Type
                    </label>
                    <LiquidSelect
                      value={soilType}
                      onChange={(e) => setSoilType(e.target.value as (typeof SOIL_TYPES)[number])}
                      className="glass-sub h-10 w-full rounded-xl px-3 text-xs text-[#10241B] focus:outline-none dark:text-white"
                    >
                      {SOIL_TYPES.map((st) => (
                        <option key={st} value={st} className="bg-white text-slate-900 dark:bg-[#0c1914] dark:text-white">
                          {st}
                        </option>
                      ))}
                    </LiquidSelect>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                      Plot Size (Acres)
                    </label>
                    <input
                      type="number"
                      min={0.25}
                      max={200}
                      step={0.25}
                      value={soilAcres}
                      onChange={(e) => setSoilAcres(Number(e.target.value) || 1)}
                      className="glass-sub h-10 w-full rounded-xl px-3 font-mono text-xs text-[#10241B] focus:outline-none dark:text-white"
                    />
                  </div>
                </div>

                <div>
                  <p className="mb-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
                    Soil Card N-P-K Status
                  </p>
                  <div className="grid grid-cols-3 gap-2.5">
                    {[
                      { label: 'Nitrogen (N)', value: npkN, set: setNpkN },
                      { label: 'Phosphorus (P)', value: npkP, set: setNpkP },
                      { label: 'Potassium (K)', value: npkK, set: setNpkK },
                    ].map((nut) => (
                      <div key={nut.label} className="glass-sub rounded-xl p-2.5">
                        <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                          {nut.label}
                        </p>
                        <LiquidSelect
                          value={nut.value}
                          onChange={(e) => nut.set(e.target.value as NpkLevel)}
                          className="mt-1 w-full bg-transparent text-xs font-bold text-[#10241B] focus:outline-none dark:text-white"
                        >
                          <option value="Low" className="bg-white text-slate-900 dark:bg-[#0c1914] dark:text-white">Low</option>
                          <option value="Medium" className="bg-white text-slate-900 dark:bg-[#0c1914] dark:text-white">Medium</option>
                          <option value="High" className="bg-white text-slate-900 dark:bg-[#0c1914] dark:text-white">High</option>
                        </LiquidSelect>
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onAskAi(
                      `My ${soilAcres}-acre ${soilType} farm has Soil pH ${soilPh.toFixed(1)}, EC ${soilEc.toFixed(1)} dS/m, Organic Carbon ${soilOc.toFixed(2)}%, and N=${npkN}, P=${npkP}, K=${npkK}. Recommend best profitable crops, organic amendments, and exact fertilizer balancing.`,
                    )
                  }
                  className="ask-ai-glow-btn inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Get AI Soil Improvement &amp; Crop Plan
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
              <div className="glass-sub rounded-xl p-4">
                <p className="text-xs text-slate-500 dark:text-slate-400">Condition &amp; Salinity</p>
                <p className={`mt-1 font-display text-base font-bold ${soilInfo.color}`}>
                  {soilInfo.zone}
                </p>
                <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-300">
                  {soilInfo.salinityNote}
                </p>
              </div>
              <div className="glass-sub rounded-xl p-4">
                <p className="text-xs text-slate-500 dark:text-slate-400">Best Suited Crops</p>
                <p className="mt-1 text-xs font-semibold leading-relaxed text-[#10241B] dark:text-white">
                  {soilInfo.crops}
                </p>
              </div>
              <div className="glass-sub rounded-xl p-4">
                <p className="text-xs text-slate-500 dark:text-slate-400">Lime / Gypsum Guide</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                  {soilInfo.amendment}
                </p>
              </div>
              <div className="glass-sub rounded-xl p-4">
                <p className="text-xs text-slate-500 dark:text-slate-400">Recommended Bio-Inputs</p>
                <p className="mt-1 text-xs font-semibold text-emerald-700 dark:text-[#34D399]">
                  {soilInfo.bioInputs}
                </p>
                <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-300">
                  {soilInfo.carbonNote}
                </p>
              </div>
            </div>

            <div className="glass-sub flex items-start gap-2.5 rounded-xl px-4 py-3 text-xs text-amber-950 dark:text-[#F6D38A]">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-[#E8A838]" />
              <span>
                NPK Guidance: Nitrogen is <strong>{npkN}</strong>, Phosphorus is{' '}
                <strong>{npkP}</strong>, Potassium is <strong>{npkK}</strong>. Always confirm final lime/gypsum/fertilizer dosage with your district Soil Health Lab before bulk application.
              </span>
            </div>
          </div>
        </div>
      )}

      {/* 5. Enhanced Season Steps Checklist */}
      {tab === 'checklist' && (
        <div className="glass-panel space-y-5 rounded-2xl p-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-display text-lg font-bold text-[#10241B] dark:text-white">
                {activeTemplate.label} Checklist ({completedCount}/{allStepsForTemplate.length})
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Switch crop templates, filter stages, or add your own reminders. Saved automatically on this device.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleCopyChecklist}
                className="glass-sub inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-emerald-800 dark:text-lime-300"
              >
                <Copy className="h-3.5 w-3.5" />
                {copiedNote ? 'Copied!' : 'Copy Plan'}
              </button>
              <button
                type="button"
                onClick={() => {
                  const next = { ...checkedSteps };
                  allStepsForTemplate.forEach((s) => delete next[s.id]);
                  setCheckedSteps(next);
                }}
                className="glass-sub inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {SEASON_TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => {
                  setTemplateId(tpl.id);
                  setStepCatFilter('All');
                }}
                className={`cursor-pointer rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  templateId === tpl.id
                    ? 'nav-item-active-glow'
                    : 'glass-sub text-slate-700 dark:text-slate-200'
                }`}
              >
                {tpl.label} · {tpl.cropTag}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {['All', 'Land & Soil', 'Sowing & Care', 'Crop Protection', 'Harvest & Sale'].map(
              (cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setStepCatFilter(cat)}
                  className={`cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                    stepCatFilter === cat
                      ? 'bg-emerald-700 text-white dark:bg-[#34D399] dark:text-[#060E0B]'
                      : 'glass-sub text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {cat}
                </button>
              ),
            )}
          </div>

          <div className="space-y-1">
            <div className="flex justify-between font-mono text-[11px] text-slate-500 dark:text-slate-400">
              <span>Season Progress</span>
              <span className="font-semibold text-emerald-700 dark:text-[#34D399]">
                {progressPct}% complete
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-900/10 dark:bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-lime-400 transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {filteredSteps.map((step, index) => {
              const done = Boolean(checkedSteps[step.id]);
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() =>
                    setCheckedSteps((prev) => ({ ...prev, [step.id]: !prev[step.id] }))
                  }
                  className={`glass-sub flex cursor-pointer items-start justify-between gap-3 rounded-xl p-4 text-left transition ${
                    done ? 'opacity-80 ring-1 ring-emerald-600/50 dark:ring-[#34D399]/50' : ''
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {done ? (
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700 dark:text-[#34D399]" />
                    ) : (
                      <Circle className="mt-0.5 h-5 w-5 shrink-0 text-slate-400" />
                    )}
                    <div>
                      <p className="text-[10px] font-semibold text-emerald-700 dark:text-lime-300">
                        {step.dayRange} · {step.category}
                      </p>
                      <p
                        className={`mt-0.5 text-sm font-semibold ${
                          done
                            ? 'text-emerald-800 line-through dark:text-[#34D399]'
                            : 'text-[#10241B] dark:text-white'
                        }`}
                      >
                        {index + 1}. {step.label}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                        {step.tip}
                      </p>
                    </div>
                  </div>
                  {step.id.startsWith('custom_') && (
                    <span
                      role="button"
                      tabIndex={0}
                      onClick={(e) => {
                        e.stopPropagation();
                        setCustomSteps((prev) => prev.filter((x) => x.id !== step.id));
                      }}
                      className="rounded-lg p-1 text-slate-400 hover:bg-rose-500/15 hover:text-rose-500"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Add Custom Step */}
          <form onSubmit={handleAddCustomStep} className="glass-sub grid gap-2.5 rounded-xl p-3.5 sm:grid-cols-12">
            <input
              value={customStepText}
              onChange={(e) => setCustomStepText(e.target.value)}
              maxLength={80}
              placeholder="Add custom season task (e.g., Spray neem oil on Block B)..."
              className="h-10 rounded-lg bg-white/60 px-3 text-xs text-[#10241B] focus:outline-none dark:bg-black/25 dark:text-white sm:col-span-7"
            />
            <input
              value={customStepDay}
              onChange={(e) => setCustomStepDay(e.target.value)}
              maxLength={18}
              placeholder="Day / Stage"
              className="h-10 rounded-lg bg-white/60 px-3 font-mono text-xs text-[#10241B] focus:outline-none dark:bg-black/25 dark:text-white sm:col-span-3"
            />
            <button
              type="submit"
              className="ask-ai-glow-btn inline-flex h-10 cursor-pointer items-center justify-center gap-1 rounded-lg px-3 text-xs font-bold sm:col-span-2"
            >
              <Plus className="h-3.5 w-3.5" /> Add Task
            </button>
          </form>
        </div>
      )}

      {/* 6. Enhanced Daily Farm Diary */}
      {tab === 'diary' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="glass-panel rounded-2xl p-5">
              <p className="text-xs text-slate-500 dark:text-slate-400">Total Income</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-emerald-700 dark:text-[#34D399]">
                {fmtInr(diaryTotals.income)}
              </p>
            </div>
            <div className="glass-panel rounded-2xl p-5">
              <p className="text-xs text-slate-500 dark:text-slate-400">Total Spent</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-rose-700 dark:text-rose-300">
                {fmtInr(diaryTotals.expense)}
              </p>
            </div>
            <div className="glass-panel rounded-2xl p-5">
              <p className="text-xs text-slate-500 dark:text-slate-400">Net Balance</p>
              <p
                className={`mt-1 font-mono text-2xl font-bold tabular-nums ${
                  diaryTotals.balance >= 0
                    ? 'text-emerald-700 dark:text-[#34D399]'
                    : 'text-rose-700 dark:text-rose-300'
                }`}
              >
                {fmtInr(diaryTotals.balance)}
              </p>
            </div>
            <div className="glass-panel rounded-2xl p-5">
              <p className="text-xs text-slate-500 dark:text-slate-400">Profit Margin</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-amber-700 dark:text-[#E8A838]">
                {diaryTotals.income > 0 ? `${diaryTotals.margin}%` : '—'}
              </p>
            </div>
          </div>

          <form onSubmit={handleAddDiary} className="glass-panel space-y-4 rounded-2xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-base font-bold text-[#10241B] dark:text-white">
                  Add Daily Farm Entry
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Track seeds, labour, diesel, fertilizer, subsidies &amp; harvest sales with categories &amp; CSV export.
                </p>
              </div>
              {diary.length > 0 && (
                <button
                  type="button"
                  onClick={handleExportDiaryCsv}
                  className="glass-sub inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-emerald-800 dark:text-lime-300"
                >
                  <Download className="h-3.5 w-3.5" />
                  Export CSV
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
              <input
                required
                maxLength={90}
                value={entryTitle}
                onChange={(e) => setEntryTitle(e.target.value)}
                placeholder="e.g., DAP fertilizer 2 bags or Groundnut sale"
                className="glass-sub h-11 rounded-xl px-3 text-xs text-[#10241B] focus:outline-none focus:ring-2 focus:ring-emerald-600/50 dark:text-white sm:col-span-5"
              />
              <LiquidSelect
                value={entryKind}
                onChange={(e) => setEntryKind(e.target.value as 'expense' | 'income')}
                className="glass-sub h-11 rounded-xl px-3 text-xs text-[#10241B] focus:outline-none dark:text-white sm:col-span-2"
              >
                <option value="expense" className="bg-white text-slate-900 dark:bg-[#0c1914] dark:text-white">
                  Expense
                </option>
                <option value="income" className="bg-white text-slate-900 dark:bg-[#0c1914] dark:text-white">
                  Income
                </option>
              </LiquidSelect>
              <LiquidSelect
                value={entryCategory}
                onChange={(e) => setEntryCategory(e.target.value)}
                className="glass-sub h-11 rounded-xl px-3 text-xs text-[#10241B] focus:outline-none dark:text-white sm:col-span-3"
              >
                {DIARY_CATEGORIES.map((c) => (
                  <option key={c} value={c} className="bg-white text-slate-900 dark:bg-[#0c1914] dark:text-white">
                    {c}
                  </option>
                ))}
              </LiquidSelect>
              <input
                required
                type="number"
                min={1}
                value={entryAmount}
                onChange={(e) => setEntryAmount(e.target.value)}
                placeholder="Amount (₹)"
                className="glass-sub h-11 rounded-xl px-3 font-mono text-xs text-[#10241B] focus:outline-none focus:ring-2 focus:ring-emerald-600/50 dark:text-white sm:col-span-2"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
              <input
                type="date"
                value={entryDate}
                onChange={(e) => setEntryDate(e.target.value)}
                className="glass-sub h-10 rounded-xl px-3 font-mono text-xs text-[#10241B] focus:outline-none dark:text-white sm:col-span-3"
              />
              <input
                maxLength={40}
                value={entryCrop}
                onChange={(e) => setEntryCrop(e.target.value)}
                placeholder="Crop / Plot (optional, e.g. Groundnut A1)"
                className="glass-sub h-10 rounded-xl px-3 text-xs text-[#10241B] focus:outline-none dark:text-white sm:col-span-5"
              />
              <LiquidSelect
                value={entryPayment}
                onChange={(e) => setEntryPayment(e.target.value)}
                className="glass-sub h-10 rounded-xl px-3 text-xs text-[#10241B] focus:outline-none dark:text-white sm:col-span-2"
              >
                {PAYMENT_MODES.map((m) => (
                  <option key={m} value={m} className="bg-white text-slate-900 dark:bg-[#0c1914] dark:text-white">
                    {m}
                  </option>
                ))}
              </LiquidSelect>
              <button
                type="submit"
                className="ask-ai-glow-btn inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-4 text-xs font-bold sm:col-span-2"
              >
                <Plus className="h-4 w-4" />
                Save
              </button>
            </div>
          </form>

          {/* Expense Breakdown by Category */}
          {diaryTotals.breakdown.length > 0 && (
            <div className="glass-panel rounded-2xl p-5">
              <h3 className="font-display text-sm font-bold text-[#10241B] dark:text-white">
                Spending Breakdown by Category
              </h3>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {diaryTotals.breakdown.map(([cat, val]) => (
                  <div key={cat} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-slate-700 dark:text-slate-200">{cat}</span>
                      <span className="font-mono font-semibold tabular-nums text-[#10241B] dark:text-white">
                        {fmtInr(val)}
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-900/10 dark:bg-white/10">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-amber-500 to-emerald-500"
                        style={{ width: `${Math.max(8, Math.round((val / maxCatSpend) * 100))}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Filter + Entries List */}
          <div className="glass-panel overflow-hidden rounded-2xl">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#10241B]/10 px-4 py-3 dark:border-white/10">
              <div className="flex gap-1.5">
                {(['all', 'expense', 'income'] as const).map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setDiaryFilterKind(k)}
                    className={`cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-semibold capitalize ${
                      diaryFilterKind === k
                        ? 'bg-emerald-700 text-white dark:bg-[#34D399] dark:text-[#060E0B]'
                        : 'glass-sub text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {k}
                  </button>
                ))}
              </div>
              <div className="relative w-full sm:w-56">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  value={diarySearch}
                  onChange={(e) => setDiarySearch(e.target.value)}
                  placeholder="Filter diary..."
                  className="glass-sub h-8 w-full rounded-lg pl-8 pr-2 text-xs text-[#10241B] focus:outline-none dark:text-white"
                />
              </div>
            </div>

            {filteredDiary.length === 0 ? (
              <p className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
                No matching diary entries yet. Log your first seed, labour, subsidy, or mandi sale entry above.
              </p>
            ) : (
              <div className="divide-y divide-[#10241B]/10 dark:divide-white/10">
                {filteredDiary.map((entry) => (
                  <div
                    key={entry.id}
                    className="flex items-center justify-between gap-3 px-5 py-3.5"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      {entry.crop ? <CropAvatar name={entry.crop} size="sm" /> : null}
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#10241B] dark:text-white">
                          {entry.title}
                        </p>
                        <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                          {entry.date} · {entry.category || 'Other'}
                          {entry.crop ? ` · ${entry.crop}` : ''}
                          {entry.payment ? ` · ${entry.payment}` : ''}
                        </p>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-3">
                      <span
                        className={`font-mono text-sm font-bold tabular-nums ${
                          entry.kind === 'income'
                            ? 'text-emerald-700 dark:text-[#34D399]'
                            : 'text-rose-700 dark:text-rose-300'
                        }`}
                      >
                        {entry.kind === 'income' ? '+' : '-'}
                        {fmtInr(entry.amount)}
                      </span>
                      <button
                        type="button"
                        aria-label="Delete entry"
                        onClick={() => setDiary((prev) => prev.filter((x) => x.id !== entry.id))}
                        className="cursor-pointer rounded-lg p-1.5 text-slate-500 hover:bg-rose-500/15 hover:text-rose-700 dark:hover:text-rose-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
