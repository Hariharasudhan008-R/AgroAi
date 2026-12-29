import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Clock,
  ExternalLink,
  Newspaper,
  Radio,
  RefreshCw,
  Search,
  Sparkles,
} from 'lucide-react';
import { useI18n } from '../lib/i18n';
import type { AgriNewsItem, AgriNewsRegion, AgriNewsTopic } from '../types';

interface LiveAgriNewsCardProps {
  mode: 'compact' | 'full';
  onOpenFull?: () => void;
  onAskAi?: (prompt: string) => void;
}

const TOPICS: { id: AgriNewsTopic; label: string }[] = [
  { id: 'all', label: 'All Farming' },
  { id: 'schemes', label: 'Schemes & Subsidies' },
  { id: 'mandi', label: 'Mandi & MSP' },
  { id: 'weather', label: 'Monsoon & Weather' },
  { id: 'tech', label: 'Agri-Tech' },
];

const REGIONS: { id: AgriNewsRegion; label: string }[] = [
  { id: 'all', label: 'All India' },
  { id: 'tamil', label: 'Tamil News' },
  { id: 'south', label: 'South India' },
  { id: 'west', label: 'West India' },
  { id: 'east', label: 'East India' },
  { id: 'north', label: 'North India' },
];

const REGION_LABEL_MAP: Record<AgriNewsRegion, string> = {
  all: 'All India',
  tamil: 'Tamil News',
  south: 'South India',
  west: 'West India',
  east: 'East India',
  north: 'North India',
};

const AUTO_REFRESH_MS = 5 * 60 * 1000;

function formatRelativeTime(isoDate: string): string {
  const ts = Date.parse(isoDate);
  if (!Number.isFinite(ts)) return 'Recent';
  const diffMin = Math.max(0, Math.round((Date.now() - ts) / 60000));
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.round(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.round(diffHr / 24);
  if (diffDay === 1) return 'Yesterday';
  if (diffDay < 7) return `${diffDay}d ago`;
  return new Date(ts).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
}

export function LiveAgriNewsCard({ mode, onOpenFull, onAskAi }: LiveAgriNewsCardProps) {
  const { lang, t } = useI18n();
  const [topic, setTopic] = useState<AgriNewsTopic>('all');
  const [region, setRegion] = useState<AgriNewsRegion>('all');
  const [items, setItems] = useState<AgriNewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fetchedAt, setFetchedAt] = useState<string | null>(null);
  const [feedLangLabel, setFeedLangLabel] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');

  const loadNews = useCallback(
    async (selectedTopic: AgriNewsTopic, selectedRegion: AgriNewsRegion, isManual = false) => {
      if (isManual) setRefreshing(true);
      else setLoading((prev) => (items.length === 0 ? true : prev));
      setError(null);

      try {
        const res = await fetch(
          `/api/agri-news?lang=${encodeURIComponent(lang)}&topic=${encodeURIComponent(selectedTopic)}&region=${encodeURIComponent(selectedRegion)}&force=${isManual ? '1' : '0'}`,
        );
        const data = (await res.json()) as {
          items?: AgriNewsItem[];
          fetchedAt?: string;
          feedLang?: string;
          error?: string;
        };
        if (!res.ok) {
          throw new Error(data.error || 'Could not load live farming updates right now.');
        }
        setItems(Array.isArray(data.items) ? data.items : []);
        setFetchedAt(data.fetchedAt ?? new Date().toISOString());
        setFeedLangLabel(data.feedLang ?? lang);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Live Google farming feed unavailable.');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [lang, items.length],
  );

  useEffect(() => {
    void loadNews(topic, region, false);
    const timer = setInterval(() => {
      void loadNews(topic, region, false);
    }, AUTO_REFRESH_MS);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang, topic, region]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const base = q
      ? items.filter(
          (item) =>
            item.title.toLowerCase().includes(q) ||
            item.source.toLowerCase().includes(q) ||
            (item.region && REGION_LABEL_MAP[item.region].toLowerCase().includes(q)),
        )
      : items;
    return mode === 'compact' ? base.slice(0, 6) : base;
  }, [items, searchQuery, mode]);

  if (mode === 'compact') {
    return (
      <div className="glass-panel overflow-hidden rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-[#34D399]">
              Live India Farming Updates
            </p>
            <h3 className="mt-1 font-display text-lg font-bold text-[#10241B] dark:text-white">
              Daily Agriculture News
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void loadNews(topic, region, true)}
              disabled={refreshing}
              title="Refresh live updates"
              className="glass-sub glass-sheen inline-flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-xl px-2.5 py-1.5 text-xs font-semibold text-[#10241B] disabled:opacity-60 dark:text-emerald-100"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            {onOpenFull && (
              <button
                type="button"
                onClick={onOpenFull}
                className="inline-flex cursor-pointer items-center gap-1 whitespace-nowrap text-xs font-semibold text-emerald-700 hover:underline dark:text-[#34D399]"
              >
                View all
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Region Filter Tabs */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {REGIONS.map((rg) => {
            const active = region === rg.id;
            return (
              <button
                key={rg.id}
                type="button"
                onClick={() => setRegion(rg.id)}
                className={`cursor-pointer whitespace-nowrap rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                  active
                    ? 'bg-emerald-700 text-white dark:bg-[#34D399] dark:text-[#060E0B]'
                    : 'glass-sub text-slate-700 hover:text-[#10241B] dark:text-slate-200 dark:hover:text-white'
                }`}
              >
                {rg.label}
              </button>
            );
          })}
        </div>

        <div className="mt-4 space-y-2.5">
          {loading ? (
            <div className="space-y-2">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="glass-sub h-14 animate-pulse rounded-xl opacity-70"
                />
              ))}
            </div>
          ) : error ? (
            <p className="glass-sub rounded-xl px-4 py-3 text-xs text-amber-800 dark:text-amber-200">
              {error}
            </p>
          ) : filteredItems.length === 0 ? (
            <p className="glass-sub rounded-xl px-4 py-3 text-xs text-slate-600 dark:text-slate-300">
              No live updates returned right now. Tap Refresh to check again.
            </p>
          ) : (
            filteredItems.map((item) => (
              <a
                key={item.id}
                href={item.link}
                target="_blank"
                rel="noopener noreferrer"
                className="glass-sub glass-hover group flex items-start justify-between gap-3 rounded-xl p-3.5 transition"
              >
                <div className="min-w-0">
                  <p className="line-clamp-2 text-sm font-semibold leading-snug text-[#10241B] group-hover:text-emerald-700 dark:text-white dark:group-hover:text-[#34D399]">
                    {item.title}
                  </p>
                  <p className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                    {item.region && (
                      <>
                        <span className="font-semibold text-amber-700 dark:text-[#E8A838]">
                          {REGION_LABEL_MAP[item.region]}
                        </span>
                        <span aria-hidden="true">·</span>
                      </>
                    )}
                    <span className="font-medium text-emerald-800 dark:text-emerald-300">
                      {item.source}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{formatRelativeTime(item.pubDate)}</span>
                  </p>
                </div>
                <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400 transition group-hover:text-emerald-700 dark:group-hover:text-[#34D399]" />
              </a>
            ))
          )}
        </div>

        <p className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1">
            <Radio className="h-3 w-3 text-emerald-600 dark:text-[#34D399]" />
            Auto-updates every 5 min · Tamil, South, West, East &amp; North India
          </span>
          {fetchedAt && <span>Updated {formatRelativeTime(fetchedAt)}</span>}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="glass-panel rounded-2xl p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-[#34D399]">
              Live Auto-Updated Feed · Tamil · South · West · East · North India
            </p>
            <h1 className="mt-2 font-display text-2xl font-extrabold text-[#10241B] dark:text-white sm:text-3xl">
              {t.newsTitle}
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {t.newsSubtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={() => void loadNews(topic, region, true)}
            disabled={refreshing}
            className="glass-ai-btn glass-sheen inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2.5 text-xs font-semibold disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            {refreshing ? 'Refreshing…' : 'Refresh Now'}
          </button>
        </div>

        {/* Regional Filter Tabs */}
        <div className="mt-5 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            {REGIONS.map((rg) => {
              const active = region === rg.id;
              return (
                <button
                  key={rg.id}
                  type="button"
                  onClick={() => setRegion(rg.id)}
                  className={`cursor-pointer whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                    active
                      ? 'bg-emerald-700 text-white shadow-sm dark:bg-[#34D399] dark:text-[#060E0B]'
                      : 'glass-sub text-slate-700 hover:bg-white/70 dark:text-slate-200 dark:hover:bg-white/12'
                  }`}
                >
                  {rg.label}
                </button>
              );
            })}
          </div>

          {/* Topic Filter & Search */}
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap gap-1.5">
              {TOPICS.map((tp) => {
                const active = topic === tp.id;
                return (
                  <button
                    key={tp.id}
                    type="button"
                    onClick={() => setTopic(tp.id)}
                    className={`cursor-pointer whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                      active
                        ? 'bg-[#10241B] text-white dark:bg-white/20 dark:text-white'
                        : 'glass-sub text-slate-700 hover:bg-white/70 dark:text-slate-300 dark:hover:bg-white/10'
                    }`}
                  >
                    {tp.label}
                  </button>
                );
              })}
            </div>

            <div className="glass-sub flex items-center gap-2 rounded-xl px-3 py-2 lg:w-72">
              <Search className="h-3.5 w-3.5 shrink-0 text-slate-500 dark:text-emerald-200/70" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter headlines, zone, publisher…"
                className="w-full bg-transparent text-xs text-[#10241B] placeholder:text-slate-500 focus:outline-none dark:text-white dark:placeholder:text-slate-400"
              />
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-4 text-[11px] text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-emerald-700 dark:text-[#34D399]" />
            {fetchedAt ? `Last synced ${formatRelativeTime(fetchedAt)}` : 'Syncing live…'}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Radio className="h-3.5 w-3.5 text-emerald-700 dark:text-[#34D399]" />
            Auto-refreshes every 5 minutes
          </span>
          {feedLangLabel && (
            <span className="inline-flex items-center gap-1.5">
              <Newspaper className="h-3.5 w-3.5 text-emerald-700 dark:text-[#34D399]" />
              Edition: {feedLangLabel.toUpperCase()}-IN · {REGION_LABEL_MAP[region]}
            </span>
          )}
        </div>
      </section>

      {/* Headlines Grid */}
      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="glass-panel h-36 animate-pulse rounded-2xl opacity-70" />
          ))}
        </div>
      ) : error ? (
        <div className="glass-panel rounded-2xl p-6 text-center">
          <p className="text-sm font-medium text-amber-800 dark:text-amber-200">{error}</p>
          <button
            type="button"
            onClick={() => void loadNews(topic, region, true)}
            className="glass-ai-btn mt-4 inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Try Again
          </button>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="glass-panel rounded-2xl p-8 text-center text-sm text-slate-600 dark:text-slate-300">
          No farming headlines matched your current filter. Try switching regions, topics, or clearing search.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredItems.map((item) => (
            <article
              key={item.id}
              className="glass-panel glass-hover flex h-full flex-col justify-between gap-4 rounded-2xl p-5"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                  <span className="truncate font-medium">
                    {item.region && (
                      <>
                        <span className="font-semibold text-amber-700 dark:text-[#E8A838]">
                          {REGION_LABEL_MAP[item.region]}
                        </span>
                        <span className="mx-1.5" aria-hidden="true">·</span>
                      </>
                    )}
                    <span className="text-emerald-800 dark:text-emerald-300">{item.source}</span>
                  </span>
                  <span className="shrink-0">{formatRelativeTime(item.pubDate)}</span>
                </div>
                <h2 className="mt-2.5 font-display text-base font-bold leading-snug text-[#10241B] dark:text-white">
                  {item.title}
                </h2>
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-[#10241B]/10 pt-3 dark:border-white/10">
                <a
                  href={item.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:underline dark:text-[#34D399]"
                >
                  Read article
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
                {onAskAi && (
                  <button
                    type="button"
                    onClick={() =>
                      onAskAi(
                        `Briefly explain what this latest farming news means for Indian farmers: "${item.title}"`,
                      )
                    }
                    className="glass-ai-btn inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold"
                  >
                    <Sparkles className="h-3 w-3" />
                    Explain
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
