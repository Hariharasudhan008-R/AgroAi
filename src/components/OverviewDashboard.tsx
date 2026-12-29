import {
  ArrowRight,
  Bookmark,
  BookOpen,
  CalendarRange,
  CheckCircle2,
  CloudSun,
  Compass,
  FlaskConical,
  Layers,
  Leaf,
  Lock,
  MapPin,
  Rocket,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Wrench,
  Zap,
} from 'lucide-react';
import appLogo from '../assets/images/agriprofit_app_icon_1798438043763.jpg';
import heroTractorImg from '../assets/images/botanical_hero_tractor_sunrise_1798465152953.jpg';
import kpiSavedFieldImg from '../assets/images/kpi_saved_plans_field_1798465153961.jpg';
import heroAerialImg from '../assets/images/hero_farmland_aerial_1798383971207.jpg';
import turmericGoldImg from '../assets/images/crop_turmeric_root_1798464397971.jpg';
import myFarmsCottageImg from '../assets/images/card_my_farms_cottage_1798465154042.jpg';
import groundnutImg from '../assets/images/crop_groundnut_peanut_1798464333926.jpg';
import weatherSkyImg from '../assets/images/card_live_weather_sky_1798465152604.jpg';
import smartIrrigationImg from '../assets/images/smart_irrigation_dawn_1798383974994.jpg';
import { computeRecommendations, formatCompactINR, formatINR } from '../data/agriOptions';
import { useI18n } from '../lib/i18n';
import { LiveAgriNewsCard } from './LiveAgriNewsCard';
import { CropAvatar } from './CropAvatar';
import { IndiaLiveClock } from './IndiaLiveClock';
import { LegalFooterSection } from './LegalFooterSection';
import { HistoricalUpdatesPanel } from './HistoricalUpdatesPanel';
import { getIstGreeting } from '../data/historicalArchiveData';
import { LiveFeedBanner } from './LiveFeedBanner';
import type { LiveFeedRecord } from '../lib/liveFeedService';
import { useEffect, useState } from 'react';
import type {
  AgriOption,
  AppSection,
  AppSettings,
  FarmPlanRecord,
  MarketPriceRecord,
  PlannerInputs,
} from '../types';

interface OverviewDashboardProps {
  catalog: AgriOption[];
  appSettings: AppSettings;
  plans: FarmPlanRecord[];
  farmsCount: number;
  marketPrices: MarketPriceRecord[];
  usingSamplePrices: boolean;
  plannerInputs: PlannerInputs;
  masked: boolean;
  isSignedIn: boolean;
  userName?: string;
  onNavigate: (section: AppSection) => void;
  onOpenAuth: () => void;
  onOpenAskAi: () => void;
  onAskAi?: (prompt: string) => void;
  liveFeeds?: LiveFeedRecord[];
  onOpenLiveFeed?: () => void;
}

export function OverviewDashboard({
  catalog,
  appSettings,
  plans,
  farmsCount,
  marketPrices,
  usingSamplePrices,
  plannerInputs,
  masked,
  isSignedIn,
  userName,
  onNavigate,
  onOpenAuth,
  onOpenAskAi,
  onAskAi,
  liveFeeds = [],
  onOpenLiveFeed,
}: OverviewDashboardProps) {
  const { t } = useI18n();
  const [, setGreetingTick] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setGreetingTick((n) => n + 1), 60_000);
    return () => window.clearInterval(id);
  }, []);
  const istGreeting = getIstGreeting(userName, 'Farmer');
  const activeModels = catalog.filter((item) => item.active !== false);
  const topRecs = computeRecommendations(plannerInputs, activeModels, 4);

  const totalSavedProfit = plans.reduce((sum, p) => sum + (Number(p.netProfit) || 0), 0);
  const totalSavedInvest = plans.reduce((sum, p) => sum + (Number(p.investment) || 0), 0);
  const totalSavedExpense = plans.reduce((sum, p) => sum + (Number(p.expenses) || 0), 0);
  const avgModelRoi =
    activeModels.length > 0
      ? Math.round(
          activeModels.reduce((sum, item) => {
            const cost = item.baseInvestmentPerUnit + item.baseExpensePerUnit;
            const profit = item.baseRevenuePerUnit - cost;
            return sum + (cost > 0 ? (profit / cost) * 100 : 0);
          }, 0) / activeModels.length,
        )
      : 0;

  const displayAmount = (val: number) => (masked ? '••••••' : formatINR(val));
  const displayCompact = (val: number) => (masked ? '••••' : formatCompactINR(val));

  const portfolioBase =
    plans.length > 0
      ? [
          {
            label: t.investment,
            amount: totalSavedInvest,
            barClass: 'from-sky-400 to-indigo-400',
          },
          {
            label: t.expenses,
            amount: totalSavedExpense,
            barClass: 'from-amber-400 to-orange-400',
          },
          {
            label: t.netProfit,
            amount: totalSavedProfit,
            barClass: 'from-emerald-400 to-lime-300',
          },
        ]
      : [
          {
            label: t.investment,
            amount: topRecs.reduce((s, r) => s + r.investment, 0),
            barClass: 'from-sky-400 to-indigo-400',
          },
          {
            label: t.expenses,
            amount: topRecs.reduce((s, r) => s + r.expenses, 0),
            barClass: 'from-amber-400 to-orange-400',
          },
          {
            label: t.netProfit,
            amount: topRecs.reduce((s, r) => s + r.netProfit, 0),
            barClass: 'from-emerald-400 to-lime-300',
          },
        ];

  const maxBar = Math.max(1, ...portfolioBase.map((row) => row.amount));
  const heroWords = t.heroTitle.trim().split(' ');
  const heroHighlight = heroWords.length > 1 ? heroWords.pop() : '';
  const heroLead = heroWords.join(' ');
  const featuredPrice =
    marketPrices.find((p) => /groundnut|peanut/i.test(p.crop)) ??
    marketPrices[marketPrices.length - 1];

  return (
    <div className="space-y-5">
      {appSettings.announcement && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-300/70 bg-amber-50/90 px-4 py-3 text-sm text-amber-950 backdrop-blur-md dark:border-[#E8A838]/35 dark:bg-[#E8A838]/12 dark:text-[#F6D38A]">
          <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-[#E8A838]" />
          <p className="leading-snug">{appSettings.announcement}</p>
        </div>
      )}

      {/* Botanical Luminous Hero Banner */}
      <section className="glass-hero-sheen botanical-hero-frame relative overflow-hidden rounded-[26px] bg-[#082214]">
        <img
          src={heroTractorImg}
          alt="Sunrise over lush green Indian farmland with a red tractor"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover object-right opacity-85"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#04160d]/95 via-[#072616]/76 to-[#082214]/15" />
        <div className="relative z-10 flex flex-col gap-6 p-6 md:p-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-3.5">
            <div className="flex items-center gap-3">
              <img
                src={appLogo}
                alt="AgriProfit AI emblem"
                referrerPolicy="no-referrer"
                className="h-11 w-11 rounded-2xl border border-emerald-200/45 object-cover shadow-lg"
              />
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-mono text-xs font-semibold tracking-wide text-lime-200">
                  {(appSettings.brandTagline || 'AgriProfit AI · Release 1.1.0 · Cloud edition').replace(
                    /1\.0\.0\.0/g,
                    '1.1.0',
                  )}
                </p>
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-300/35 bg-emerald-950/65 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-200 backdrop-blur-sm">
                  <ShieldCheck className="h-3 w-3 text-emerald-300" />
                  Secured · v1.1.0
                </span>
              </div>
            </div>
            <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-lime-200/40 bg-emerald-950/55 px-3.5 py-1.5 text-xs font-semibold text-lime-200 shadow-sm backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-lime-300" />
              <span className="truncate">{istGreeting.fullText}</span>
            </div>
            <h1 className="font-display text-3xl font-bold tracking-tight text-white [text-wrap:balance] md:text-[2.65rem] md:leading-[1.08]">
              {heroLead ? `${heroLead} ` : ''}
              <span className="text-lime-300">{heroHighlight || t.heroTitle}</span>
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-emerald-50/90 md:text-[15px]">
              {t.heroSubtitle}
            </p>
            <div className="pt-1">
              <IndiaLiveClock variant="full" tone="dark" />
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('planner')}
              className="cta-lime-glow inline-flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full px-5 py-2.5 text-sm font-bold"
            >
              <Rocket className="h-4 w-4" />
              {t.openSimulator}
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('lab')}
              className="inline-flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full border border-emerald-200/40 bg-[#051a0f]/55 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-emerald-900/65"
            >
              <FlaskConical className="h-4 w-4 text-lime-200" />
              {t.openLab}
            </button>
          </div>
        </div>
      </section>

      {/* Real-Time Firestore Live Feed & Custom Tab Attributes */}
      {onOpenLiveFeed && (
        <LiveFeedBanner
          workspace="farms"
          items={liveFeeds}
          onOpenModal={onOpenLiveFeed}
        />
      )}

      {/* 4-Column Photo-Backed Color-Coded KPI Strip */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="kpi-glass-emerald rounded-2xl bg-[#072616] p-5 text-white">
          <img
            src={kpiSavedFieldImg}
            alt="Green crop rows at dawn"
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-[#062013]/90 via-[#082e1a]/70 to-transparent" />
          <div className="relative z-10 flex h-full flex-col justify-between">
            <div className="flex items-center justify-between gap-2 text-xs font-semibold tracking-wide text-emerald-100/90">
              <span className="truncate">{t.kpiSavedPlans}</span>
              <Bookmark className="h-4 w-4 shrink-0 text-emerald-300" />
            </div>
            <p className="mt-3 font-mono text-3xl font-bold tabular-nums text-white">
              {isSignedIn ? plans.length : 0}
            </p>
            <p className="mt-1.5 text-xs text-emerald-100/80">
              {isSignedIn
                ? `${plans.filter((p) => p.status === 'Harvested').length} harvested & locked`
                : 'Sign in to sync plans'}
            </p>
          </div>
        </div>

        <div className="kpi-glass-emerald rounded-2xl bg-[#082b18] p-5 text-white">
          <img
            src={heroAerialImg}
            alt="Aerial irrigated emerald farmland"
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover opacity-48"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-[#062616]/92 via-[#093821]/72 to-emerald-500/20" />
          <div className="relative z-10 flex h-full flex-col justify-between">
            <div className="flex items-center justify-between gap-2 text-xs font-semibold tracking-wide text-emerald-100/90">
              <span className="truncate">{t.kpiPortfolioProfit}</span>
              <TrendingUp className="h-4 w-4 shrink-0 text-lime-300" />
            </div>
            <p className="mt-3 font-mono text-3xl font-bold tabular-nums text-emerald-300">
              {plans.length > 0
                ? displayCompact(totalSavedProfit)
                : displayCompact(topRecs[0]?.netProfit ?? 0)}
            </p>
            <p className="mt-1.5 truncate text-xs text-emerald-100/85">
              {plans.length > 0 ? 'Across saved cloud plans' : `Top model: ${topRecs[0]?.name ?? '—'}`}
            </p>
          </div>
        </div>

        <div className="kpi-glass-gold rounded-2xl bg-[#2a1d06] p-5 text-white">
          <img
            src={turmericGoldImg}
            alt="Golden turmeric harvest backdrop"
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover opacity-45"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-[#231704]/92 via-[#3e2806]/72 to-amber-500/25" />
          <div className="relative z-10 flex h-full flex-col justify-between">
            <div className="flex items-center justify-between gap-2 text-xs font-semibold tracking-wide text-amber-100/90">
              <span className="truncate">{t.kpiAvgRoi}</span>
              <FlaskConical className="h-4 w-4 shrink-0 text-amber-300" />
            </div>
            <p className="mt-3 font-mono text-3xl font-bold tabular-nums text-amber-300">
              {avgModelRoi}%
            </p>
            <p className="mt-1.5 text-xs text-amber-100/85">
              Across active catalog benchmarks
            </p>
          </div>
        </div>

        <div className="kpi-glass-emerald rounded-2xl bg-gradient-to-br from-[#0a381d] via-[#0e4e27] to-[#1a6e2c] p-5 text-white">
          <Leaf
            className="pointer-events-none absolute -bottom-3 -right-3 h-24 w-24 rotate-[-18deg] text-lime-300/25"
            aria-hidden="true"
          />
          <div className="relative z-10 flex h-full flex-col justify-between">
            <div className="flex items-center justify-between gap-2 text-xs font-semibold tracking-wide text-lime-100/95">
              <span className="truncate">{t.kpiCatalogModels}</span>
              <CheckCircle2 className="h-4 w-4 shrink-0 text-lime-300" />
            </div>
            <p className="mt-3 font-mono text-3xl font-bold tabular-nums text-white">
              {activeModels.length}
            </p>
            <p className="mt-1.5 text-xs text-lime-100/85">
              {activeModels.filter((m) => m.type === 'crop').length} crops ·{' '}
              {activeModels.filter((m) => m.type === 'venture').length} ventures
            </p>
          </div>
        </div>
      </section>

      {/* 3 Scenic Snapshot Shortcut Cards */}
      <section className="grid gap-4 md:grid-cols-3">
        <button
          type="button"
          onClick={() => onNavigate('farms')}
          className="kpi-glass-emerald group relative flex min-h-[124px] cursor-pointer items-end justify-between gap-3 rounded-2xl bg-[#072b17] p-5 text-left text-white"
        >
          <img
            src={myFarmsCottageImg}
            alt="Small farmhouse surrounded by green farmland"
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover object-right opacity-72 transition duration-300 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#051e10]/94 via-[#072b17]/68 to-transparent" />
          <div className="relative z-10 min-w-0">
            <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-lime-300">
              <MapPin className="h-3.5 w-3.5" />
              {t.navFarms}
            </p>
            <p className="mt-1 font-display text-xl font-bold text-white">
              {isSignedIn ? `${farmsCount} Saved Farm${farmsCount === 1 ? '' : 's'}` : 'Add Your Farms'}
            </p>
            <p className="mt-0.5 text-xs text-emerald-50/85">
              Manage plots &amp; run formula profit predictor
            </p>
          </div>
          <span className="relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-emerald-200/45 bg-black/45 text-emerald-200 backdrop-blur-sm transition group-hover:translate-x-0.5 group-hover:bg-emerald-500/35">
            <ArrowRight className="h-4 w-4" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('prices')}
          className="kpi-glass-gold group relative flex min-h-[124px] cursor-pointer items-end justify-between gap-3 rounded-2xl bg-[#362304] p-5 text-left text-white"
        >
          <img
            src={groundnutImg}
            alt="Roasted and fresh groundnuts harvest"
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover object-right opacity-75 transition duration-300 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#241602]/95 via-[#3d2604]/74 to-transparent" />
          <div className="relative z-10 min-w-0">
            <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-amber-300">
              <TrendingUp className="h-3.5 w-3.5" />
              {t.navPrices}
            </p>
            <p className="mt-1 truncate font-display text-xl font-bold text-white">
              {featuredPrice
                ? `${featuredPrice.crop}: ${
                    masked ? '₹••••' : formatINR(featuredPrice.pricePerQuintal)
                  }`
                : 'View Mandi Rates'}
            </p>
            <p className="mt-0.5 text-xs text-amber-50/85">
              {usingSamplePrices ? 'Sample reference · Trend charts' : 'Live & cloud rates · Trends'}
            </p>
          </div>
          <span className="relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-amber-200/45 bg-black/45 text-amber-200 backdrop-blur-sm transition group-hover:translate-x-0.5 group-hover:bg-amber-500/35">
            <ArrowRight className="h-4 w-4" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('weather')}
          className="snapshot-glass-blue group relative flex min-h-[124px] cursor-pointer items-end justify-between gap-3 rounded-2xl bg-[#0b3e82] p-5 text-left text-white"
        >
          <img
            src={weatherSkyImg}
            alt="Blue sunlit sky with bright white clouds"
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover object-right opacity-90 transition duration-300 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#082c61]/92 via-[#0e4b99]/62 to-transparent" />
          <div className="relative z-10 min-w-0">
            <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-sky-200">
              <CloudSun className="h-3.5 w-3.5" />
              {t.navWeather}
            </p>
            <p className="mt-1 font-display text-xl font-bold text-white">
              Live India Forecast
            </p>
            <p className="mt-0.5 text-xs text-sky-50/90">
              Google Maps tap-to-check &amp; AI advisory
            </p>
          </div>
          <span className="relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-sky-200/50 bg-black/40 text-sky-100 backdrop-blur-sm transition group-hover:translate-x-0.5 group-hover:bg-sky-500/35">
            <ArrowRight className="h-4 w-4" />
          </span>
        </button>
      </section>

      {/* Indigo Portfolio Structure + Luminous Quick Actions Row */}
      <section className="grid gap-5 xl:grid-cols-12">
        <div className="structure-glass-indigo min-w-0 rounded-2xl p-5 sm:p-6 text-white xl:col-span-8">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-500/25 text-violet-200 ring-1 ring-violet-300/35">
                <Layers className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-lg font-bold text-white">
                  {plans.length > 0 ? 'Saved Portfolio Structure' : 'Simulated Top-4 Structure'}
                </h2>
                <p className="mt-0.5 text-xs text-indigo-100/80">
                  {plannerInputs.state} · {plannerInputs.soil} · {plannerInputs.acres} acres ·{' '}
                  {displayCompact(plannerInputs.budget)} budget
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('planner')}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg px-2 py-1 text-xs font-semibold text-cyan-300 transition hover:text-white"
            >
              Adjust inputs <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {portfolioBase.map((row) => {
              const pct = Math.max(8, Math.round((row.amount / maxBar) * 100));
              return (
                <div key={row.label} className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-indigo-100/90">{row.label}</span>
                    <span className="font-mono font-semibold tabular-nums text-white">
                      {displayAmount(row.amount)}
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/12">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r transition-all duration-300 ${row.barClass}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="kpi-glass-emerald flex min-w-0 flex-col justify-between rounded-2xl bg-gradient-to-br from-[#072616] via-[#0c351e] to-[#0a2c19] p-5 text-white xl:col-span-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-white">
              <Zap className="h-4 w-4 text-lime-300" />
              {t.quickActions}
            </h2>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('hub')}
              className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-emerald-300/40 bg-emerald-950/60 px-4 py-2.5 text-sm font-semibold text-emerald-100 transition hover:bg-emerald-800/60"
            >
              <Compass className="h-4 w-4 text-lime-300" />
              {t.navHub}
            </button>
            <button
              type="button"
              onClick={onOpenAskAi}
              className="ask-ai-glow-btn inline-flex flex-1 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 py-2.5 text-sm font-bold"
            >
              <Sparkles className="h-4 w-4" />
              {t.askAi}
            </button>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onNavigate('calendar')}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-white/10 px-2.5 py-1.5 text-[11px] font-medium text-emerald-50 transition hover:bg-white/20"
            >
              <CalendarRange className="h-3 w-3 text-lime-300" />
              {t.navCalendar}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('tools')}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-white/10 px-2.5 py-1.5 text-[11px] font-medium text-emerald-50 transition hover:bg-white/20"
            >
              <Wrench className="h-3 w-3 text-lime-300" />
              {t.navTools}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('guide')}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-white/10 px-2.5 py-1.5 text-[11px] font-medium text-emerald-50 transition hover:bg-white/20"
            >
              <BookOpen className="h-3 w-3 text-lime-300" />
              How To Use
            </button>
          </div>
        </div>
      </section>

      {/* Live Daily Google Farming Updates */}
      <LiveAgriNewsCard mode="compact" onOpenFull={() => onNavigate('news')} />

      {/* Top Opportunities Table & Recent Plans / Cloud Sync */}
      <section className="grid gap-6 xl:grid-cols-12">
        <div className="glass-panel min-w-0 overflow-hidden rounded-2xl p-4 sm:p-6 xl:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-lg font-semibold text-[#13261B] dark:text-white">
              {t.topOpportunities}
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('planner')}
              className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:underline dark:text-[#34D399]"
            >
              Compare all 4 <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Mobile Stacked Cards (zero horizontal clipping) */}
          <div className="mt-4 space-y-2.5 sm:hidden">
            {topRecs.map((rec) => (
              <div
                key={rec.id}
                className="glass-sub flex items-center justify-between gap-3 rounded-xl p-3"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <CropAvatar name={rec.name} size="sm" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#13261B] dark:text-white">
                      {rec.name}
                    </p>
                    <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                      {rec.scaleLabel} · {rec.payback} · {rec.risk} Risk
                    </p>
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <p className="font-mono text-xs font-bold tabular-nums text-emerald-700 dark:text-[#34D399]">
                    {displayCompact(rec.netProfit)}
                  </p>
                  <p className="font-mono text-[11px] font-semibold tabular-nums text-amber-700 dark:text-[#E8A838]">
                    ROI {rec.roi}%
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop / Tablet Full Table */}
          <div className="mt-4 hidden overflow-x-auto sm:block">
            <table className="w-full min-w-[540px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#DDE3D8] text-xs font-medium text-slate-500 dark:border-[#24382E] dark:text-slate-400">
                  <th className="pb-2.5 font-medium">Crop / Venture</th>
                  <th className="pb-2.5 font-medium">Scale</th>
                  <th className="pb-2.5 text-right font-medium">{t.investment}</th>
                  <th className="pb-2.5 text-right font-medium">{t.netProfit}</th>
                  <th className="pb-2.5 text-right font-medium">ROI</th>
                  <th className="pb-2.5 text-right font-medium">Risk</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DDE3D8]/70 dark:divide-[#24382E]/80">
                {topRecs.map((rec) => (
                  <tr
                    key={rec.id}
                    className="transition hover:bg-slate-50/80 dark:hover:bg-[#192921]/70"
                  >
                    <td className="py-3 pr-3 font-medium text-[#13261B] dark:text-white">
                      <div className="flex items-center gap-3">
                        <CropAvatar name={rec.name} size="sm" />
                        <div className="min-w-0">
                          <div className="truncate">{rec.name}</div>
                          <div className="text-xs font-normal text-slate-500 dark:text-slate-400">
                            {rec.payback} · Match {rec.matchScore}%
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 pr-3 text-xs text-slate-600 dark:text-slate-300">
                      {rec.scaleLabel}
                    </td>
                    <td className="py-3 pr-3 text-right font-mono text-xs tabular-nums text-slate-700 dark:text-slate-300">
                      {displayAmount(rec.investment)}
                    </td>
                    <td className="py-3 pr-3 text-right font-mono text-xs font-semibold tabular-nums text-emerald-700 dark:text-[#34D399]">
                      {displayAmount(rec.netProfit)}
                    </td>
                    <td className="py-3 pr-3 text-right font-mono text-xs font-semibold tabular-nums text-amber-700 dark:text-[#E8A838]">
                      {rec.roi}%
                    </td>
                    <td className="py-3 text-right text-xs font-medium text-slate-600 dark:text-slate-300">
                      {rec.risk}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="min-w-0 xl:col-span-4">
          {isSignedIn ? (
            <div className="glass-panel h-full rounded-2xl p-6">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-semibold text-[#13261B] dark:text-white">
                  {t.recentPlans}
                </h2>
                <button
                  type="button"
                  onClick={() => onNavigate('database')}
                  className="cursor-pointer text-xs font-semibold text-emerald-700 hover:underline dark:text-[#34D399]"
                >
                  View all
                </button>
              </div>
              {plans.length === 0 ? (
                <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
                  No saved plans yet. Run the Profit Simulator and save your first farm plan to the cloud.
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {plans.slice(0, 4).map((plan) => (
                    <div
                      key={plan.id}
                      className="glass-sub flex items-center justify-between rounded-xl px-3.5 py-2.5"
                    >
                      <div className="min-w-0 pr-2">
                        <p className="truncate text-sm font-medium text-[#13261B] dark:text-white">
                          {plan.farmName}
                        </p>
                        <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                          {plan.cropName} · {plan.status}
                        </p>
                      </div>
                      <span className="shrink-0 font-mono text-xs font-semibold tabular-nums text-emerald-700 dark:text-[#34D399]">
                        {displayCompact(plan.netProfit)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="glass-panel overflow-hidden rounded-2xl">
              <img
                src={smartIrrigationImg}
                alt="Precision drip irrigation at dawn on moringa and seasonal vegetable beds"
                referrerPolicy="no-referrer"
                className="h-40 w-full object-cover"
              />
              <div className="space-y-3 p-5">
                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-[#34D399]">
                  <Lock className="h-3.5 w-3.5" />
                  Cloud Sync &amp; Security
                </div>
                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  Sign in with Google or Phone OTP to save farm plans privately in Firestore and unlock Vault PIN protection.
                </p>
                <button
                  type="button"
                  onClick={onOpenAuth}
                  className="ask-ai-glow-btn inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold"
                >
                  {t.signIn}
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 15-Year Historical Archive (2012–2026) & Live Auto-Updating Feed */}
      <HistoricalUpdatesPanel
        workspace="farms"
        onAskAi={onAskAi ?? (() => onOpenAskAi())}
      />

      {/* MIT License & Terms & Conditions */}
      <LegalFooterSection />
    </div>
  );
}
