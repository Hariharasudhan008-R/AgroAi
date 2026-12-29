import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Building2,
  ExternalLink,
  History,
  Landmark,
  Radio,
  RefreshCw,
  Search,
  Sparkles,
  Sprout,
  Store,
  UtensilsCrossed,
} from 'lucide-react';
import {
  FARMS_15YR_ARCHIVE,
  VA_15YR_ARCHIVE,
  type ArchiveCategory,
  type HistoricalRecord,
} from '../data/historicalArchiveData';
import type { AgriNewsItem } from '../types';
import { LiquidSelect } from './LiquidSelect';

interface HistoricalUpdatesPanelProps {
  workspace: 'farms' | 'value_added';
  onAskAi?: (prompt: string) => void;
}

const VA_KEYWORDS = [
  'food', 'processing', 'fssai', 'pmfme', 'mofpi', 'export', 'apeda', 'pack',
  'dehydrat', 'pulp', 'cold', 'spice', 'turmeric', 'millet', 'snack', 'honey',
  'oil', 'odop', 'cgtmse', 'mudra', 'bank', 'loan', 'subsidy', 'scheme', 'msme',
];

function formatIstStamp(date: Date): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      day: '2-digit',
      month: 'short',
    }).format(date);
  } catch {
    return date.toLocaleTimeString();
  }
}

export function HistoricalUpdatesPanel({
  workspace,
  onAskAi,
}: HistoricalUpdatesPanelProps) {
  const isVA = workspace === 'value_added';
  const baseRecords = isVA ? VA_15YR_ARCHIVE : FARMS_15YR_ARCHIVE;

  const [category, setCategory] = useState<'all' | ArchiveCategory | 'live'>('all');
  const [selectedYear, setSelectedYear] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [liveItems, setLiveItems] = useState<AgriNewsItem[]>([]);
  const [syncing, setSyncing] = useState(false);
  const [lastSynced, setLastSynced] = useState<string>('');
  const [showAll, setShowAll] = useState(false);

  const syncLiveFeed = useCallback(async () => {
    setSyncing(true);
    try {
      const res = await fetch('/api/agri-news?topic=all');
      if (res.ok) {
        const data = (await res.json()) as { items?: AgriNewsItem[] };
        const all = data.items || [];
        const picked = isVA
          ? all.filter((it) => {
              const txt = `${it.title} ${it.source}`.toLowerCase();
              return VA_KEYWORDS.some((kw) => txt.includes(kw));
            })
          : all;
        setLiveItems((picked.length > 0 ? picked : all).slice(0, 12));
        setLastSynced(formatIstStamp(new Date()));
      }
    } catch {
      // Keep cached/previous live items cleanly
    } finally {
      setSyncing(false);
    }
  }, [isVA]);

  // Initial sync + automatic background auto-update every 15 minutes
  useEffect(() => {
    void syncLiveFeed();
    const interval = setInterval(() => {
      void syncLiveFeed();
    }, 15 * 60 * 1000);
    return () => clearInterval(interval);
  }, [syncLiveFeed]);

  const years = useMemo(() => {
    const s = new Set<number>(baseRecords.map((r) => r.year));
    s.add(new Date().getFullYear());
    return Array.from(s).sort((a, b) => b - a);
  }, [baseRecords]);

  const mergedFeed = useMemo(() => {
    const liveMapped: (HistoricalRecord & { isLive?: boolean; dateText?: string })[] = liveItems.map(
      (it) => {
        const yr = new Date(it.pubDate || Date.now()).getFullYear() || new Date().getFullYear();
        const txt = `${it.title} ${it.source}`.toLowerCase();
        const inferredCat: ArchiveCategory = txt.includes('bank') || txt.includes('loan') || txt.includes('kcc') || txt.includes('credit')
          ? 'bank'
          : txt.includes('private') || txt.includes('startup') || txt.includes('ondc') || txt.includes('amazon')
            ? 'private'
            : txt.includes('seed') || txt.includes('fertilizer')
              ? 'seeds_inputs'
              : txt.includes('fssai') || txt.includes('food') || txt.includes('export')
                ? 'foods_fssai'
                : 'govt';
        return {
          id: `live_${it.id}`,
          year: yr,
          workspace,
          category: inferredCat,
          title: it.title,
          source: it.source || 'Live Feed',
          impact: 'Auto-fetched live update. Tap Portal to read full announcement or Ask AI for a summary.',
          portalUrl: it.link,
          isLive: true,
          dateText: it.pubDate,
        };
      },
    );
    return [...liveMapped, ...baseRecords.map((r) => ({ ...r, isLive: false }))];
  }, [liveItems, baseRecords, workspace]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return mergedFeed.filter((rec) => {
      if (category === 'live' && !rec.isLive) return false;
      if (category !== 'all' && category !== 'live' && rec.category !== category) return false;
      if (selectedYear !== 'all' && String(rec.year) !== selectedYear) return false;
      if (!q) return true;
      return (
        rec.title.toLowerCase().includes(q) ||
        rec.source.toLowerCase().includes(q) ||
        rec.impact.toLowerCase().includes(q) ||
        String(rec.year).includes(q)
      );
    });
  }, [mergedFeed, category, selectedYear, search]);

  const visible = showAll ? filtered : filtered.slice(0, 10);

  const catLabel = (c: ArchiveCategory) => {
    if (c === 'govt') return 'Govt Scheme';
    if (c === 'bank') return 'Bank / Loan';
    if (c === 'private') return 'Private / NBFC';
    if (c === 'seeds_inputs') return 'Seeds & Inputs';
    return 'Foods & FSSAI';
  };

  const catIcon = (c: ArchiveCategory) => {
    if (c === 'govt') return <Landmark className="h-3.5 w-3.5" />;
    if (c === 'bank') return <Building2 className="h-3.5 w-3.5" />;
    if (c === 'private') return <Store className="h-3.5 w-3.5" />;
    if (c === 'seeds_inputs') return <Sprout className="h-3.5 w-3.5" />;
    return <UtensilsCrossed className="h-3.5 w-3.5" />;
  };

  const accentBadge = isVA
    ? 'text-amber-700 dark:text-amber-300'
    : 'text-emerald-700 dark:text-[#34D399]';
  const accentBtn = isVA
    ? 'bg-amber-600 text-white hover:bg-amber-700 dark:bg-amber-400 dark:text-[#060E0B]'
    : 'bg-emerald-700 text-white hover:bg-emerald-800 dark:bg-[#34D399] dark:text-[#060E0B]';

  return (
    <section className="glass-panel min-w-0 max-w-full space-y-4 rounded-2xl p-4 sm:p-6">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0 space-y-1">
          <p className={`inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider ${accentBadge}`}>
            <History className="h-3.5 w-3.5" />
            15-Year Archive (2012–2026) · Auto-Live Feed
          </p>
          <h2 className="font-display text-lg font-bold leading-snug text-[#10241B] dark:text-white sm:text-xl">
            {isVA
              ? 'Food Processing, PMFME, Bank & Private Updates Timeline'
              : 'Agri Schemes, Seeds, Bank Loans & Private Updates Timeline'}
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            Last 15 years of Indian records + automatic live updates every 15 minutes from verified news sources.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="glass-sub inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold text-emerald-800 dark:text-[#34D399]">
            <Radio className="h-3.5 w-3.5 animate-pulse" />
            Auto-Live {lastSynced ? `· ${lastSynced} IST` : 'Syncing...'}
          </span>
          <button
            type="button"
            disabled={syncing}
            onClick={() => void syncLiveFeed()}
            className="glass-sub inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-[#10241B] transition hover:bg-white/70 disabled:opacity-60 dark:text-white dark:hover:bg-white/15"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`} />
            Refresh Live
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
        <div className="liquid-scroll-x flex items-center gap-1.5 rounded-xl p-1">
          {(
            [
              { id: 'all', label: `All (${mergedFeed.length})` },
              { id: 'live', label: `Live Updates (${liveItems.length})` },
              { id: 'govt', label: 'Govt' },
              { id: 'bank', label: 'Bank / Loans' },
              { id: 'private', label: 'Private' },
              isVA
                ? { id: 'foods_fssai', label: 'Foods / FSSAI' }
                : { id: 'seeds_inputs', label: 'Seeds & Inputs' },
            ] as { id: 'all' | 'live' | ArchiveCategory; label: string }[]
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setCategory(t.id)}
              className={`shrink-0 cursor-pointer rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition ${
                category === t.id
                  ? `${accentBtn} shadow-sm`
                  : 'text-slate-700 hover:bg-white/50 dark:text-slate-200 dark:hover:bg-white/10'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <LiquidSelect
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
            aria-label="Filter archive year"
            className="glass-sub h-9 min-w-[125px] rounded-xl px-2.5 text-xs font-semibold text-[#10241B] dark:text-white"
          >
            <option value="all">All 15 Years</option>
            {years.map((y) => (
              <option key={y} value={String(y)}>
                Year {y}
              </option>
            ))}
          </LiquidSelect>

          <div className="relative flex-1 sm:w-52 sm:flex-none">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search year or scheme..."
              className="glass-sub h-9 w-full rounded-xl pl-8 pr-3 text-xs text-[#10241B] placeholder:text-slate-400 focus:outline-none dark:text-white"
            />
          </div>
        </div>
      </div>

      {/* Records List */}
      <div className="grid min-w-0 gap-3 md:grid-cols-2">
        {visible.map((rec) => (
          <article
            key={rec.id}
            className="glass-sub flex min-w-0 flex-col justify-between gap-2 rounded-xl p-3.5 transition hover:shadow-md"
          >
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 rounded-md bg-slate-900/8 px-2 py-0.5 text-[10px] font-bold text-[#10241B] dark:bg-white/10 dark:text-slate-200">
                  {catIcon(rec.category)}
                  {catLabel(rec.category)}
                </span>
                <span
                  className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-bold ${
                    rec.isLive
                      ? 'bg-emerald-500/20 text-emerald-800 dark:text-[#34D399]'
                      : 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
                  }`}
                >
                  {rec.isLive ? 'LIVE · NEW' : rec.year}
                </span>
              </div>
              <h3 className="font-display text-sm font-bold leading-snug text-[#10241B] dark:text-white">
                {rec.title}
              </h3>
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                {rec.source}
              </p>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {rec.impact}
              </p>
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-[#10241B]/10 pt-2 dark:border-white/10">
              {onAskAi && (
                <button
                  type="button"
                  onClick={() =>
                    onAskAi(
                      `Explain "${rec.title}" (${rec.year}, ${rec.source}) in simple terms: current status, who benefits, and how farmers or food entrepreneurs can use it today.`,
                    )
                  }
                  className={`inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${accentBtn}`}
                >
                  <Sparkles className="h-3 w-3" />
                  Ask AI
                </button>
              )}
              {rec.portalUrl && (
                <a
                  href={rec.portalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#10241B] hover:underline dark:text-slate-200"
                >
                  Portal
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          </article>
        ))}
      </div>

      {filtered.length > 10 && (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => setShowAll((v) => !v)}
            className="glass-sub cursor-pointer rounded-xl px-5 py-2 text-xs font-bold text-[#10241B] transition hover:bg-white/70 dark:text-white dark:hover:bg-white/15"
          >
            {showAll ? 'Show Latest 10 Only' : `Show All ${filtered.length} Records (2012–2026 + Live)`}
          </button>
        </div>
      )}
    </section>
  );
}
