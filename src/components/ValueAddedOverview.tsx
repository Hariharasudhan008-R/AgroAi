import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calculator,
  ExternalLink,
  Film,
  FlaskConical,
  Images,
  Landmark,
  Layers,
  Newspaper,
  Package,
  Recycle,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  ThermometerSun,
  TrendingUp,
  Wrench,
  Zap,
} from 'lucide-react';
import turmericImg from '../assets/images/crop_turmeric_root_1798464397971.jpg';
import bananaImg from '../assets/images/crop_banana_g9_1798464338027.jpg';
import onionCuringImg from '../assets/images/demo_onion_curing_1798471379610.jpg';
import spiceCardamomImg from '../assets/images/demo_spice_cardamom_1798471331079.jpg';
import goldenSunsetImg from '../assets/images/kpi_roi_golden_sunset_1798465150267.jpg';
import tomatoImg from '../assets/images/crop_tomato_fresh_1798464336722.jpg';
import hydroponicsImg from '../assets/images/demo_hydroponics_greens_1798471330965.jpg';
import polyhouseImg from '../assets/images/demo_polyhouse_farm_1798469905071.jpg';
import { VALUE_ADDED_ITEMS } from '../data/agriValueAddedData';
import {
  FOOD_PROCESSING_RULES_ARCHIVE,
  VALUE_ADDED_GALLERY,
  VALUE_ADDED_VIDEOS,
  ZERO_WASTE_BYPRODUCTS,
} from '../data/valueAddedMedia';
import { readCached, writeCached } from '../lib/fetchCache';
import type { AgriNewsItem, AppSection } from '../types';
import { IndiaLiveClock } from './IndiaLiveClock';
import { LegalFooterSection } from './LegalFooterSection';
import { HistoricalUpdatesPanel } from './HistoricalUpdatesPanel';
import { getIstGreeting } from '../data/historicalArchiveData';
import { LiveFeedBanner } from './LiveFeedBanner';
import type { LiveFeedRecord } from '../lib/liveFeedService';

interface ValueAddedOverviewProps {
  masked: boolean;
  userName?: string;
  onNavigate: (section: AppSection) => void;
  onOpenAskAi: () => void;
  onAskAi?: (prompt: string) => void;
  liveFeeds?: LiveFeedRecord[];
  onOpenLiveFeed?: () => void;
}

const PROCESSING_KEYWORDS = [
  'food', 'processing', 'fssai', 'pmfme', 'mofpi', 'export', 'apeda', 'packaging',
  'dehydrat', 'pulp', 'cold chain', 'cold storage', 'spice', 'turmeric', 'onion',
  'value', 'snack', 'millet', 'organic', 'honey', 'bakery', 'retail', 'odop',
];

export function ValueAddedOverview({
  masked,
  userName,
  onNavigate,
  onOpenAskAi,
  onAskAi,
  liveFeeds = [],
  onOpenLiveFeed,
}: ValueAddedOverviewProps) {
  const [liveNews, setLiveNews] = useState<AgriNewsItem[]>([]);
  const [newsLoading, setNewsLoading] = useState(true);
  const [, setGreetingTick] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => setGreetingTick((n) => n + 1), 60_000);
    return () => window.clearInterval(id);
  }, []);
  const istGreeting = getIstGreeting(userName, 'Entrepreneur');

  const fruitsCount = useMemo(() => VALUE_ADDED_ITEMS.filter((i) => i.kind === 'fruit').length, []);
  const vegCount = useMemo(() => VALUE_ADDED_ITEMS.filter((i) => i.kind === 'vegetable').length, []);

  // Top 5 highest-margin value-added product transformations
  const topOpportunities = useMemo(() => {
    return [...VALUE_ADDED_ITEMS]
      .map((item) => {
        const finishedKg = item.yieldPct; // kg out per 100 kg raw
        const rawCost = item.rawPricePerKg * 100;
        const revenue = item.finishedPricePerKg * finishedKg;
        const processingPackCost = Math.round(rawCost * 0.42 + finishedKg * 22);
        const netMargin = Math.max(0, revenue - rawCost - processingPackCost);
        const roi = rawCost + processingPackCost > 0
          ? Math.round((netMargin / (rawCost + processingPackCost)) * 100)
          : 0;
        return { ...item, rawCost, processingPackCost, revenue, netMargin, roi };
      })
      .sort((a, b) => b.roi - a.roi)
      .slice(0, 5);
  }, []);

  const structureBars = useMemo(() => {
    const totals = topOpportunities.reduce(
      (acc, it) => ({
        raw: acc.raw + it.rawCost,
        proc: acc.proc + it.processingPackCost,
        net: acc.net + it.netMargin,
      }),
      { raw: 0, proc: 0, net: 0 },
    );
    return [
      { label: 'Raw Produce Cost (100 kg×5)', amount: totals.raw, barClass: 'from-sky-400 to-cyan-300' },
      { label: 'Processing & Barrier Packing', amount: totals.proc, barClass: 'from-amber-400 to-orange-400' },
      { label: 'Estimated Net Added Margin', amount: totals.net, barClass: 'from-emerald-400 to-lime-300' },
    ];
  }, [topOpportunities]);

  const maxBar = Math.max(1, ...structureBars.map((b) => b.amount));
  const money = (v: number) => (masked ? '₹••••' : `₹${Math.round(v).toLocaleString('en-IN')}`);

  async function loadProcessingNews(manual = false) {
    if (!manual) {
      const cached = readCached<AgriNewsItem[]>('va_overview_news', 30 * 60 * 1000);
      if (cached) {
        setLiveNews(cached);
        setNewsLoading(false);
        return;
      }
    }
    setNewsLoading(true);
    try {
      const res = await fetch('/api/agri-news?topic=schemes');
      if (res.ok) {
        const data = (await res.json()) as { items?: AgriNewsItem[] };
        const matched = (data.items || [])
          .filter((it) => {
            const h = `${it.title} ${it.source}`.toLowerCase();
            return PROCESSING_KEYWORDS.some((kw) => h.includes(kw));
          })
          .slice(0, 4);
        writeCached('va_overview_news', matched);
        setLiveNews(matched);
      } else {
        setLiveNews([]);
      }
    } catch {
      setLiveNews([]);
    } finally {
      setNewsLoading(false);
    }
  }

  useEffect(() => {
    void loadProcessingNews();
  }, []);

  return (
    <div className="min-w-0 space-y-5">
      {/* Dedicated Value-Added Hero Banner with Live India IST Clock */}
      <section className="glass-hero-sheen botanical-hero-frame relative overflow-hidden rounded-[26px] bg-[#1f1404]">
        <img
          src={turmericImg}
          alt="Golden value-added fruit and vegetable processing showcase"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#1a1003]/95 via-[#2e1c05]/80 to-[#0f2419]/65" />
        <div className="relative z-10 flex flex-col gap-5 p-6 md:p-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-amber-300/45 bg-amber-500/25 text-amber-200 shadow-lg backdrop-blur-md">
                <Package className="h-5 w-5" />
              </span>
              <p className="font-mono text-xs font-semibold tracking-wide text-amber-200">
                Agri Value Added · 22 Dedicated Manufacturing Modules
              </p>
            </div>
            <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-amber-200/45 bg-amber-950/55 px-3.5 py-1.5 text-xs font-semibold text-amber-200 shadow-sm backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber-300" />
              <span className="truncate">{istGreeting.fullText}</span>
            </div>
            <h1 className="font-display text-3xl font-bold tracking-tight text-white [text-wrap:balance] md:text-[2.6rem] md:leading-[1.08]">
              Turn Fresh Produce Into{' '}
              <span className="text-amber-300">Branded Value-Added Products</span>
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-amber-50/90 md:text-[15px]">
              100% food-processing command center — chips, powders, pulps, jams, pickles, cold-pressed oils, FSSAI labeling, PMFME 35% grants, zero-waste byproducts &amp; export packing.
            </p>
            <div className="pt-1">
              <IndiaLiveClock variant="full" tone="dark" />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('va_calculator')}
              className="cta-lime-glow inline-flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full px-5 py-2.5 text-sm font-bold"
            >
              <Calculator className="h-4 w-4" />
              Batch Calculator
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('va_packaging')}
              className="inline-flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full border border-amber-200/45 bg-black/45 px-4 py-2.5 text-sm font-semibold text-amber-50 backdrop-blur-md transition hover:bg-amber-900/55"
            >
              <ShieldCheck className="h-4 w-4 text-amber-300" />
              Packaging &amp; FSSAI
            </button>
          </div>
        </div>
      </section>

      {/* Real-Time Firestore Live Feed & Custom Tab Attributes */}
      {onOpenLiveFeed && (
        <LiveFeedBanner
          workspace="value_added"
          items={liveFeeds}
          onOpenModal={onOpenLiveFeed}
        />
      )}

      {/* 4-Column Liquid Glass Value-Added KPI Strip */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <button
          type="button"
          onClick={() => onNavigate('value_added')}
          className="kpi-glass-gold cursor-pointer rounded-2xl bg-[#2a1d06] p-5 text-left text-white"
        >
          <img
            src={bananaImg}
            alt="Fruit and vegetable value-added product blueprints"
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-[#231704]/92 via-[#3e2806]/72 to-amber-500/20" />
          <div className="relative z-10 flex h-full flex-col justify-between">
            <div className="flex items-center justify-between gap-2 text-xs font-semibold text-amber-100/90">
              <span>Product Blueprints</span>
              <Package className="h-4 w-4 text-amber-300" />
            </div>
            <p className="mt-3 font-mono text-3xl font-bold tabular-nums text-white">
              {VALUE_ADDED_ITEMS.length}
            </p>
            <p className="mt-1.5 text-xs text-amber-100/85">
              {fruitsCount} fruits · {vegCount} vegetables
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('va_videos')}
          className="kpi-glass-emerald cursor-pointer rounded-2xl bg-[#072616] p-5 text-left text-white"
        >
          <img
            src={hydroponicsImg}
            alt="Value-added product making video tutorials"
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover opacity-42"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-[#062013]/92 via-[#09361f]/74 to-emerald-500/20" />
          <div className="relative z-10 flex h-full flex-col justify-between">
            <div className="flex items-center justify-between gap-2 text-xs font-semibold text-emerald-100/90">
              <span>Making Demo Videos</span>
              <Film className="h-4 w-4 text-lime-300" />
            </div>
            <p className="mt-3 font-mono text-3xl font-bold tabular-nums text-emerald-300">
              {VALUE_ADDED_VIDEOS.length}
            </p>
            <p className="mt-1.5 text-xs text-emerald-100/85">
              23-Language AI Voice Dubbing
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('va_gallery')}
          className="snapshot-glass-blue cursor-pointer rounded-2xl bg-[#0b3e82] p-5 text-left text-white"
        >
          <img
            src={spiceCardamomImg}
            alt="Finished value-added products visual gallery"
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover opacity-45"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-[#082b59]/92 via-[#0e4b99]/72 to-sky-400/20" />
          <div className="relative z-10 flex h-full flex-col justify-between">
            <div className="flex items-center justify-between gap-2 text-xs font-semibold text-sky-100/90">
              <span>Product Gallery Cards</span>
              <Images className="h-4 w-4 text-sky-200" />
            </div>
            <p className="mt-3 font-mono text-3xl font-bold tabular-nums text-white">
              {VALUE_ADDED_GALLERY.length}
            </p>
            <p className="mt-1.5 text-xs text-sky-100/85">
              {ZERO_WASTE_BYPRODUCTS.length} zero-waste conversions
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('va_govt')}
          className="kpi-glass-gold cursor-pointer rounded-2xl bg-gradient-to-br from-[#422806] via-[#5c3608] to-[#1a5233] p-5 text-left text-white"
        >
          <Landmark className="pointer-events-none absolute -bottom-3 -right-3 h-24 w-24 rotate-[-12deg] text-amber-300/20" />
          <div className="relative z-10 flex h-full flex-col justify-between">
            <div className="flex items-center justify-between gap-2 text-xs font-semibold text-amber-100/95">
              <span>PMFME Capital Grant</span>
              <TrendingUp className="h-4 w-4 text-amber-300" />
            </div>
            <p className="mt-3 font-mono text-3xl font-bold tabular-nums text-amber-300">
              35%
            </p>
            <p className="mt-1.5 text-xs text-amber-50/90">
              Up to ₹10L subsidy · FSSAI 2020–26
            </p>
          </div>
        </button>
      </section>

      {/* 3 Scenic Value-Added Shortcut Cards */}
      <section className="grid gap-4 md:grid-cols-3">
        <button
          type="button"
          onClick={() => onNavigate('va_packaging')}
          className="kpi-glass-gold group relative flex min-h-[126px] cursor-pointer items-end justify-between gap-3 rounded-2xl bg-[#2a1d06] p-5 text-left text-white"
        >
          <img
            src={polyhouseImg}
            alt="Clean packaging and FSSAI label studio"
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover object-right opacity-60 transition duration-300 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#241602]/94 via-[#382304]/70 to-transparent" />
          <div className="relative z-10 min-w-0">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-amber-300">
              <Recycle className="h-3.5 w-3.5" />
              Packaging &amp; Zero-Waste
            </p>
            <p className="mt-1 font-display text-lg font-bold text-white">
              FSSAI Label &amp; Recipe Scaler
            </p>
            <p className="mt-0.5 text-xs text-amber-50/85">
              Pouch cost, pH/Brix limits &amp; 1–250 kg scaling
            </p>
          </div>
          <span className="relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-amber-200/45 bg-black/45 text-amber-200 backdrop-blur-sm transition group-hover:translate-x-0.5">
            <ArrowRight className="h-4 w-4" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('va_weather')}
          className="snapshot-glass-blue group relative flex min-h-[126px] cursor-pointer items-end justify-between gap-3 rounded-2xl bg-[#0b3e82] p-5 text-left text-white"
        >
          <img
            src={onionCuringImg}
            alt="Dehydration room temperature and humidity advisor"
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover object-right opacity-65 transition duration-300 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#082c61]/94 via-[#0d4691]/70 to-transparent" />
          <div className="relative z-10 min-w-0">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-sky-200">
              <ThermometerSun className="h-3.5 w-3.5" />
              Dryer Climate Advisor
            </p>
            <p className="mt-1 font-display text-lg font-bold text-white">
              Humidity &amp; Drying Timer
            </p>
            <p className="mt-0.5 text-xs text-sky-50/90">
              Solar vs electric cabinet mode &amp; mold risk
            </p>
          </div>
          <span className="relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-sky-200/50 bg-black/45 text-sky-100 backdrop-blur-sm transition group-hover:translate-x-0.5">
            <ArrowRight className="h-4 w-4" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('va_lab')}
          className="kpi-glass-emerald group relative flex min-h-[126px] cursor-pointer items-end justify-between gap-3 rounded-2xl bg-[#072b17] p-5 text-left text-white"
        >
          <img
            src={goldenSunsetImg}
            alt="Value-added batch profitability and PMFME subsidy lab"
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover object-right opacity-65 transition duration-300 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#051e10]/94 via-[#08301b]/70 to-transparent" />
          <div className="relative z-10 min-w-0">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-lime-300">
              <FlaskConical className="h-3.5 w-3.5" />
              PMFME Scenario Lab
            </p>
            <p className="mt-1 font-display text-lg font-bold text-white">
              Stress-Test Unit Margins
            </p>
            <p className="mt-0.5 text-xs text-emerald-50/85">
              Raw price swings, yield % &amp; 35% grant impact
            </p>
          </div>
          <span className="relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-emerald-200/45 bg-black/45 text-emerald-200 backdrop-blur-sm transition group-hover:translate-x-0.5">
            <ArrowRight className="h-4 w-4" />
          </span>
        </button>
      </section>

      {/* Processing Margin Structure + Quick Actions */}
      <section className="grid gap-5 xl:grid-cols-12">
        <div className="structure-glass-indigo min-w-0 rounded-2xl p-5 text-white sm:p-6 xl:col-span-8">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/25 text-amber-200 ring-1 ring-amber-300/40">
                <Layers className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-lg font-bold text-white">
                  Top-5 Value-Added Margin Structure
                </h2>
                <p className="mt-0.5 text-xs text-indigo-100/80">
                  100 kg raw produce batch per top product · Raw buy vs processing/packing vs net margin
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('va_planner')}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold text-amber-300 transition hover:text-white"
            >
              Simulate batch <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {structureBars.map((bar) => {
              const pct = Math.max(10, Math.round((bar.amount / maxBar) * 100));
              return (
                <div key={bar.label} className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="truncate font-medium text-indigo-100/90">{bar.label}</span>
                    <span className="shrink-0 font-mono font-semibold tabular-nums text-white">
                      {money(bar.amount)}
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/15">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r transition-all duration-300 ${bar.barClass}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="kpi-glass-gold flex min-w-0 flex-col justify-between rounded-2xl bg-gradient-to-br from-[#2a1a05] via-[#3a2407] to-[#11281b] p-5 text-white xl:col-span-4">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-white">
            <Zap className="h-4 w-4 text-amber-300" />
            Processing Quick Actions
          </h2>

          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('va_videos')}
              className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-amber-300/40 bg-amber-950/60 px-4 py-2.5 text-sm font-semibold text-amber-100 transition hover:bg-amber-800/60"
            >
              <Film className="h-4 w-4 text-amber-300" />
              34 Videos
            </button>
            <button
              type="button"
              onClick={onOpenAskAi}
              className="ask-ai-glow-btn inline-flex flex-1 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 py-2.5 text-sm font-bold"
            >
              <Sparkles className="h-4 w-4" />
              Ask Food AI
            </button>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onNavigate('va_tools')}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-white/10 px-2.5 py-1.5 text-[11px] font-medium text-amber-50 transition hover:bg-white/20"
            >
              <Wrench className="h-3 w-3 text-amber-300" />
              Smart Tools
            </button>
            <button
              type="button"
              onClick={() => onNavigate('va_govt')}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-white/10 px-2.5 py-1.5 text-[11px] font-medium text-amber-50 transition hover:bg-white/20"
            >
              <Landmark className="h-3 w-3 text-amber-300" />
              FSSAI Rules
            </button>
            <button
              type="button"
              onClick={() => onNavigate('va_guide')}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-white/10 px-2.5 py-1.5 text-[11px] font-medium text-amber-50 transition hover:bg-white/20"
            >
              <BookOpen className="h-3 w-3 text-amber-300" />
              10-Step Guide
            </button>
          </div>
        </div>
      </section>

      {/* Live Food Processing & FSSAI News Strip */}
      <section className="glass-panel rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Newspaper className="h-4 w-4 text-amber-600 dark:text-amber-300" />
            <h2 className="font-display text-base font-bold text-[#10241B] dark:text-white">
              Live Food Processing, FSSAI &amp; Export Updates
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void loadProcessingNews(true)}
              className="glass-sub inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold"
            >
              <RefreshCw className={`h-3 w-3 ${newsLoading ? 'animate-spin' : ''}`} />
              Sync
            </button>
            <button
              type="button"
              onClick={() => onNavigate('va_news')}
              className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-amber-700 hover:underline dark:text-amber-300"
            >
              All Processing News <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {(liveNews.length > 0
            ? liveNews.map((n) => ({
                id: n.id || n.title,
                meta: `${n.source || 'Industry Feed'}`,
                title: n.title,
                link: n.link,
              }))
            : FOOD_PROCESSING_RULES_ARCHIVE.slice(0, 4).map((r) => ({
                id: r.id,
                meta: `${r.authority} · ${r.year} · ${r.category}`,
                title: r.title,
                link: '',
              }))
          ).map((item) => (
            <div key={item.id} className="glass-sub flex items-start justify-between gap-3 rounded-xl p-3.5">
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-300">
                  {item.meta}
                </p>
                <p className="mt-0.5 line-clamp-2 text-xs font-semibold text-[#10241B] dark:text-white">
                  {item.title}
                </p>
              </div>
              {item.link ? (
                <a
                  href={item.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Open headline"
                  className="shrink-0 rounded-lg p-1.5 text-emerald-700 hover:bg-white/50 dark:text-[#34D399]"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => onNavigate('va_govt')}
                  aria-label="View rule"
                  className="shrink-0 cursor-pointer rounded-lg p-1.5 text-amber-700 hover:bg-white/50 dark:text-amber-300"
                >
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Top Value-Added Opportunities Table (Mobile Cards + Desktop Table) */}
      <section className="glass-panel min-w-0 overflow-hidden rounded-2xl p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-semibold text-[#10241B] dark:text-white">
            Top Value-Added Opportunities (100 kg Batch)
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('value_added')}
            className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-amber-700 hover:underline dark:text-amber-300"
          >
            Browse all {VALUE_ADDED_ITEMS.length} <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Mobile Stacked Cards */}
        <div className="mt-4 space-y-2.5 sm:hidden">
          {topOpportunities.map((item) => (
            <div
              key={item.id}
              className="glass-sub flex items-center justify-between gap-3 rounded-xl p-3"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <img
                  src={item.image}
                  alt={item.name}
                  referrerPolicy="no-referrer"
                  className="h-10 w-10 shrink-0 rounded-xl object-cover"
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[#10241B] dark:text-white">
                    {item.name}
                  </p>
                  <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                    {item.valueMultiplierLabel} · Yield {item.yieldPct}% · {item.processedShelfLife}
                  </p>
                </div>
              </div>
              <div className="shrink-0 text-right">
                <p className="font-mono text-xs font-bold tabular-nums text-emerald-700 dark:text-[#34D399]">
                  {money(item.netMargin)}
                </p>
                <p className="font-mono text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                  ROI {item.roi}%
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop Table */}
        <div className="mt-4 hidden overflow-x-auto sm:block">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead>
              <tr className="border-b border-[#10241B]/10 text-xs font-medium text-slate-500 dark:border-white/10 dark:text-slate-400">
                <th className="pb-2.5 font-medium">Raw Produce → Finished Line</th>
                <th className="pb-2.5 font-medium">Yield / 100 kg</th>
                <th className="pb-2.5 text-right font-medium">Raw Cost</th>
                <th className="pb-2.5 text-right font-medium">Net Margin</th>
                <th className="pb-2.5 text-right font-medium">ROI</th>
                <th className="pb-2.5 text-right font-medium">Shelf Life</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#10241B]/5 dark:divide-white/5">
              {topOpportunities.map((item) => (
                <tr key={item.id} className="transition hover:bg-white/40 dark:hover:bg-white/5">
                  <td className="py-3 pr-3 font-medium text-[#10241B] dark:text-white">
                    <div className="flex items-center gap-3">
                      <img
                        src={item.image || tomatoImg}
                        alt={item.name}
                        referrerPolicy="no-referrer"
                        className="h-9 w-9 shrink-0 rounded-xl object-cover"
                      />
                      <div className="min-w-0">
                        <div className="truncate">{item.name}</div>
                        <div className="truncate text-xs font-normal text-slate-500 dark:text-slate-400">
                          {item.valueAddedProducts[0]} · {item.valueMultiplierLabel}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 pr-3 font-mono text-xs">{item.yieldPct} kg</td>
                  <td className="py-3 pr-3 text-right font-mono text-xs tabular-nums">
                    {money(item.rawCost)}
                  </td>
                  <td className="py-3 pr-3 text-right font-mono text-xs font-semibold tabular-nums text-emerald-700 dark:text-[#34D399]">
                    {money(item.netMargin)}
                  </td>
                  <td className="py-3 pr-3 text-right font-mono text-xs font-semibold tabular-nums text-amber-700 dark:text-amber-300">
                    {item.roi}%
                  </td>
                  <td className="py-3 text-right text-xs text-slate-600 dark:text-slate-300">
                    {item.processedShelfLife}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 15-Year Historical Archive (2012–2026) & Live Auto-Updating Feed */}
      <HistoricalUpdatesPanel
        workspace="value_added"
        onAskAi={onAskAi ?? (() => onOpenAskAi())}
      />

      <LegalFooterSection />
    </div>
  );
}
