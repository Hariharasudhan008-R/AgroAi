import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ExternalLink,
  Radio,
  RefreshCw,
  Search,
  Sparkles,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { formatINR } from '../data/agriOptions';
import { useI18n } from '../lib/i18n';
import { CropAvatar } from './CropAvatar';
import type { MarketPriceRecord } from '../types';
import { LiquidSelect } from './LiquidSelect';

interface MandiHeadline {
  id: string;
  title: string;
  link: string;
  source: string;
  pubDate: string;
}

interface MarketPricesViewProps {
  items: MarketPriceRecord[];
  usingSample: boolean;
  masked: boolean;
  onAskAi?: (prompt: string) => void;
}

const AUTO_REFRESH_MS = 15 * 60 * 1000;

function formatRel(iso: string): string {
  const ts = Date.parse(iso);
  if (!Number.isFinite(ts)) return 'Today';
  const mins = Math.max(0, Math.round((Date.now() - ts) / 60000));
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return new Date(ts).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
}

export function MarketPricesView({
  items,
  usingSample,
  masked,
  onAskAi,
}: MarketPricesViewProps) {
  const { t } = useI18n();
  const [selectedState, setSelectedState] = useState<string>('ALL');
  const [selectedCrop, setSelectedCrop] = useState<string>('ALL');
  const [selectedMarket, setSelectedMarket] = useState<string>('ALL');
  const [trendFilter, setTrendFilter] = useState<'ALL' | 'PROFIT' | 'LOSS'>('ALL');
  const [search, setSearch] = useState('');

  const [liveOfficialPrices, setLiveOfficialPrices] = useState<MarketPriceRecord[]>([]);
  const [hasOfficialKey, setHasOfficialKey] = useState(false);
  const [headlines, setHeadlines] = useState<MandiHeadline[]>([]);
  const [liveUpdatedAt, setLiveUpdatedAt] = useState<string | null>(null);
  const [liveLoading, setLiveLoading] = useState(false);

  const loadLiveMandiFeed = useCallback(async (force = false) => {
    setLiveLoading(true);
    try {
      const res = await fetch(`/api/market-prices-live?force=${force ? '1' : '0'}`);
      if (!res.ok) return;
      const data = (await res.json()) as {
        hasOfficialKey?: boolean;
        officialPrices?: MarketPriceRecord[];
        headlines?: MandiHeadline[];
        fetchedAt?: string;
      };
      setHasOfficialKey(Boolean(data.hasOfficialKey));
      setLiveOfficialPrices(Array.isArray(data.officialPrices) ? data.officialPrices : []);
      setHeadlines(Array.isArray(data.headlines) ? data.headlines : []);
      setLiveUpdatedAt(data.fetchedAt ?? new Date().toISOString());
    } catch {
      // Non-fatal; fallback stays visible
    } finally {
      setLiveLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadLiveMandiFeed(false);
    const timer = setInterval(() => void loadLiveMandiFeed(false), AUTO_REFRESH_MS);
    return () => clearInterval(timer);
  }, [loadLiveMandiFeed]);

  const combinedItems = useMemo(() => {
    if (liveOfficialPrices.length > 0) {
      return [...liveOfficialPrices, ...items];
    }
    return items;
  }, [liveOfficialPrices, items]);

  const states = useMemo(
    () => Array.from(new Set(combinedItems.map((x) => x.state))).sort((a, b) => a.localeCompare(b)),
    [combinedItems],
  );
  const crops = useMemo(
    () => Array.from(new Set(combinedItems.map((x) => x.crop))).sort((a, b) => a.localeCompare(b)),
    [combinedItems],
  );
  const markets = useMemo(
    () =>
      Array.from(
        new Set(
          combinedItems
            .filter((x) => selectedState === 'ALL' || x.state === selectedState)
            .map((x) => x.market),
        ),
      ).sort((a, b) => a.localeCompare(b)),
    [combinedItems, selectedState],
  );

  // Build per-(crop, market, state) latest snapshot with profit/loss change %
  const marketSnapshots = useMemo(() => {
    const groups = new Map<string, MarketPriceRecord[]>();
    for (const row of combinedItems) {
      const key = `${row.crop}__${row.market}__${row.state}`;
      const list = groups.get(key) ?? [];
      list.push(row);
      groups.set(key, list);
    }
    const out: Array<MarketPriceRecord & { prevPrice: number; changePct: number; diff: number }> = [];
    groups.forEach((list) => {
      const sorted = [...list].sort((a, b) => a.priceDate.localeCompare(b.priceDate));
      const latest = sorted[sorted.length - 1];
      const first = sorted[0];
      const prevPrice = first?.pricePerQuintal || latest.pricePerQuintal;
      const diff = latest.pricePerQuintal - prevPrice;
      const changePct = prevPrice > 0 ? Math.round((diff / prevPrice) * 1000) / 10 : 0;
      out.push({ ...latest, prevPrice, changePct, diff });
    });
    return out;
  }, [combinedItems]);

  const gainersCount = useMemo(
    () => marketSnapshots.filter((x) => x.changePct > 0).length,
    [marketSnapshots],
  );
  const losersCount = useMemo(
    () => marketSnapshots.filter((x) => x.changePct < 0).length,
    [marketSnapshots],
  );
  const topGainers = useMemo(
    () =>
      [...marketSnapshots]
        .filter((x) => x.changePct > 0)
        .sort((a, b) => b.changePct - a.changePct)
        .slice(0, 6),
    [marketSnapshots],
  );
  const topLosers = useMemo(
    () =>
      [...marketSnapshots]
        .filter((x) => x.changePct < 0)
        .sort((a, b) => a.changePct - b.changePct)
        .slice(0, 6),
    [marketSnapshots],
  );

  // Map every row's (crop,market,state) to its trend change %
  const trendMap = useMemo(() => {
    const m = new Map<string, { changePct: number; diff: number }>();
    for (const s of marketSnapshots) {
      m.set(`${s.crop}__${s.market}__${s.state}`, { changePct: s.changePct, diff: s.diff });
    }
    return m;
  }, [marketSnapshots]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return marketSnapshots
      .filter((row) => {
        if (selectedState !== 'ALL' && row.state !== selectedState) return false;
        if (selectedCrop !== 'ALL' && row.crop !== selectedCrop) return false;
        if (selectedMarket !== 'ALL' && row.market !== selectedMarket) return false;
        if (trendFilter === 'PROFIT' && row.changePct < 0) return false;
        if (trendFilter === 'LOSS' && row.changePct >= 0) return false;
        if (!q) return true;
        return (
          row.crop.toLowerCase().includes(q) ||
          row.market.toLowerCase().includes(q) ||
          row.state.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => Math.abs(b.changePct) - Math.abs(a.changePct));
  }, [marketSnapshots, selectedState, selectedCrop, selectedMarket, trendFilter, search]);

  const activeTrendCrop = selectedCrop !== 'ALL' ? selectedCrop : crops[0] ?? '';

  const trendSeries = useMemo(() => {
    if (!activeTrendCrop) return [];
    return combinedItems
      .filter((row) => row.crop === activeTrendCrop)
      .sort((a, b) => a.priceDate.localeCompare(b.priceDate));
  }, [combinedItems, activeTrendCrop]);

  const kpis = useMemo(() => {
    const base = trendSeries.length > 0 ? trendSeries : filtered;
    if (base.length === 0) {
      return { latest: 0, avg: 0, min: 0, max: 0, delta: 0 };
    }
    const vals = base.map((x) => x.pricePerQuintal);
    const latest = vals[vals.length - 1];
    const prev = vals.length > 1 ? vals[0] : latest;
    const avg = Math.round(vals.reduce((s, v) => s + v, 0) / vals.length);
    return {
      latest,
      avg,
      min: Math.min(...vals),
      max: Math.max(...vals),
      delta: prev > 0 ? Math.round(((latest - prev) / prev) * 1000) / 10 : 0,
    };
  }, [trendSeries, filtered]);

  const fmt = (val: number) => (masked ? '₹••••' : formatINR(val));

  // Responsive SVG Line Chart Geometry
  const chartWidth = 720;
  const chartHeight = 220;
  const padX = 48;
  const padY = 26;
  const chartPoints = useMemo(() => {
    if (trendSeries.length === 0) return [];
    const prices = trendSeries.map((d) => d.pricePerQuintal);
    const minV = Math.min(...prices);
    const maxV = Math.max(...prices);
    const span = Math.max(100, maxV - minV);
    const plotW = chartWidth - padX * 2;
    const plotH = chartHeight - padY * 2;
    return trendSeries.map((row, idx) => {
      const x =
        trendSeries.length === 1
          ? chartWidth / 2
          : padX + (idx / (trendSeries.length - 1)) * plotW;
      const y = padY + plotH - ((row.pricePerQuintal - minV) / span) * plotH;
      return { ...row, x, y };
    });
  }, [trendSeries]);

  const linePath = chartPoints
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(' ');
  const areaPath =
    chartPoints.length > 1
      ? `${linePath} L ${chartPoints[chartPoints.length - 1].x.toFixed(1)} ${chartHeight - padY} L ${chartPoints[0].x.toFixed(1)} ${chartHeight - padY} Z`
      : '';

  return (
    <section className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-1.5 inline-flex items-center gap-1.5 rounded-full border border-emerald-600/25 bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-800 dark:border-[#34D399]/30 dark:text-[#6EE7B7]">
            <Radio className="h-3 w-3" />
            {hasOfficialKey ? 'Live Daily Agmarknet Feed' : 'Auto-Updating Daily Mandi Feed'}
          </div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#10241B] dark:text-white md:text-3xl">
            {t.pricesTitle}
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
            {t.pricesSubtitle}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {onAskAi && (
            <button
              type="button"
              onClick={() =>
                onAskAi(
                  `Analyze live Indian mandi prices for ${selectedCrop !== 'ALL' ? selectedCrop : activeTrendCrop || 'top crops'}${selectedState !== 'ALL' ? ` in ${selectedState}` : ''}. Latest price is ₹${kpis.latest}/quintal (avg ₹${kpis.avg}, trend ${kpis.delta >= 0 ? '+' : ''}${kpis.delta}%). Should I sell now or hold, and which mandi gives the best margin?`,
                )
              }
              className="glass-ai-btn glass-sheen inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Ask AI Market Advisor
            </button>
          )}
          <button
            type="button"
            onClick={() => void loadLiveMandiFeed(true)}
            disabled={liveLoading}
            className="glass-sub glass-sheen inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-[#10241B] disabled:opacity-60 dark:text-white"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${liveLoading ? 'animate-spin' : ''}`} />
            {liveLoading ? 'Syncing…' : 'Refresh Live'}
          </button>
          <a
            href="https://agmarknet.gov.in/"
            target="_blank"
            rel="noopener noreferrer"
            className="glass-sub glass-sheen inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-[#10241B] dark:text-white"
          >
            Agmarknet
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <a
            href="https://www.enam.gov.in/"
            target="_blank"
            rel="noopener noreferrer"
            className="glass-sub glass-sheen inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-[#10241B] dark:text-white"
          >
            e-NAM
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {hasOfficialKey ? (
        <div className="flex items-start gap-2.5 rounded-2xl border border-emerald-400/50 bg-emerald-50/80 px-4 py-3 text-xs text-emerald-950 dark:border-[#34D399]/35 dark:bg-emerald-950/30 dark:text-emerald-100">
          <Radio className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-[#34D399]" />
          <p>
            <strong>Connected to live Government of India Agmarknet (data.gov.in)</strong> — displaying{' '}
            {liveOfficialPrices.length} auto-updated daily mandi quotes alongside your saved cloud records.
            {liveUpdatedAt ? ` Last synced ${formatRel(liveUpdatedAt)}.` : ''}
          </p>
        </div>
      ) : (
        usingSample && (
          <div className="flex items-start gap-2.5 rounded-2xl border border-amber-300/70 bg-amber-50/90 px-4 py-3 text-xs text-amber-950 dark:border-[#E8A838]/30 dark:bg-[#E8A838]/10 dark:text-[#F6D38A]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-[#E8A838]" />
            <p>
              Price trend chart shows <strong>sample reference benchmarks</strong> until live official
              Agmarknet data is connected (add <code className="font-mono">DATA_GOV_IN_API_KEY</code> in
              Settings → Secrets for automatic daily Govt mandi rates). Live daily Indian mandi headlines
              update automatically below every 15 minutes.
            </p>
          </div>
        )
      )}

      {/* Filter Bar */}
      <div className="glass-panel grid grid-cols-1 gap-3 rounded-2xl p-4 sm:grid-cols-2 lg:grid-cols-4">
        <label className="glass-sub flex h-10 items-center gap-2 rounded-xl px-3">
          <Search className="h-4 w-4 shrink-0 text-slate-500" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search crop, market, or state…"
            className="w-full bg-transparent text-xs text-[#10241B] placeholder:text-slate-500 focus:outline-none dark:text-white dark:placeholder:text-slate-400"
          />
        </label>
        <LiquidSelect
          value={selectedState}
          onChange={(e) => {
            setSelectedState(e.target.value);
            setSelectedMarket('ALL');
          }}
          aria-label="Filter by state"
          className="glass-sub h-10 rounded-xl px-3 text-xs font-semibold text-[#10241B] focus:outline-none dark:text-white"
        >
          <option value="ALL" className="bg-white text-slate-900 dark:bg-[#0c1914] dark:text-white">
            All States ({states.length})
          </option>
          {states.map((s) => (
            <option key={s} value={s} className="bg-white text-slate-900 dark:bg-[#0c1914] dark:text-white">
              {s}
            </option>
          ))}
        </LiquidSelect>
        <LiquidSelect
          value={selectedCrop}
          onChange={(e) => setSelectedCrop(e.target.value)}
          aria-label="Filter by crop"
          className="glass-sub h-10 rounded-xl px-3 text-xs font-semibold text-[#10241B] focus:outline-none dark:text-white"
        >
          <option value="ALL" className="bg-white text-slate-900 dark:bg-[#0c1914] dark:text-white">
            All Crops ({crops.length})
          </option>
          {crops.map((c) => (
            <option key={c} value={c} className="bg-white text-slate-900 dark:bg-[#0c1914] dark:text-white">
              {c}
            </option>
          ))}
        </LiquidSelect>
        <LiquidSelect
          value={selectedMarket}
          onChange={(e) => setSelectedMarket(e.target.value)}
          aria-label="Filter by market"
          className="glass-sub h-10 rounded-xl px-3 text-xs font-semibold text-[#10241B] focus:outline-none dark:text-white"
        >
          <option value="ALL" className="bg-white text-slate-900 dark:bg-[#0c1914] dark:text-white">
            All Markets ({markets.length})
          </option>
          {markets.map((m) => (
            <option key={m} value={m} className="bg-white text-slate-900 dark:bg-[#0c1914] dark:text-white">
              {m}
            </option>
          ))}
        </LiquidSelect>
      </div>

      {/* All-India Profit (Gainers) vs Loss (Decliners) Quick Toggle Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setTrendFilter('ALL')}
            className={`cursor-pointer rounded-xl px-3.5 py-2 text-xs font-bold transition ${
              trendFilter === 'ALL'
                ? 'bg-[#10241B] text-white shadow-md dark:bg-[#34D399] dark:text-[#060E0B]'
                : 'glass-sub text-slate-700 hover:bg-white/75 dark:text-slate-200'
            }`}
          >
            All India ({marketSnapshots.length})
          </button>
          <button
            type="button"
            onClick={() => setTrendFilter('PROFIT')}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
              trendFilter === 'PROFIT'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'glass-sub text-emerald-800 hover:bg-emerald-500/15 dark:text-[#34D399]'
            }`}
          >
            <TrendingUp className="h-3.5 w-3.5" />
            Profit / Rising ({gainersCount})
          </button>
          <button
            type="button"
            onClick={() => setTrendFilter('LOSS')}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
              trendFilter === 'LOSS'
                ? 'bg-rose-600 text-white shadow-md'
                : 'glass-sub text-rose-700 hover:bg-rose-500/15 dark:text-rose-300'
            }`}
          >
            <TrendingDown className="h-3.5 w-3.5" />
            Loss / Falling ({losersCount})
          </button>
        </div>
        <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
          Showing {states.length} states &amp; UTs · {filtered.length} mandi benchmarks
        </p>
      </div>

      {/* Top Gainers (Profit) & Top Losers (Loss) Side-by-Side */}
      {(topGainers.length > 0 || topLosers.length > 0) && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="glass-panel rounded-2xl p-4">
            <h3 className="mb-3 flex items-center gap-1.5 font-display text-sm font-bold text-emerald-800 dark:text-[#34D399]">
              <TrendingUp className="h-4 w-4" />
              Top Profit / Rising Mandis (India)
            </h3>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {topGainers.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => {
                    setSelectedCrop(g.crop);
                    setSelectedState(g.state);
                  }}
                  className="glass-sub glass-hover flex cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2 text-left"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <CropAvatar name={g.crop} size="sm" className="!h-7 !w-7 !rounded-lg !text-xs" />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-[#10241B] dark:text-white">
                        {g.crop}
                      </p>
                      <p className="truncate text-[10px] text-slate-500 dark:text-slate-400">
                        {g.state}
                      </p>
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="font-mono text-xs font-bold text-[#10241B] dark:text-white">
                      {fmt(g.pricePerQuintal)}
                    </p>
                    <p className="font-mono text-[10px] font-bold text-emerald-700 dark:text-[#34D399]">
                      +{g.changePct}% ▲
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="glass-panel rounded-2xl p-4">
            <h3 className="mb-3 flex items-center gap-1.5 font-display text-sm font-bold text-rose-700 dark:text-rose-300">
              <TrendingDown className="h-4 w-4" />
              Top Loss / Falling Mandis (India)
            </h3>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {topLosers.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => {
                    setSelectedCrop(l.crop);
                    setSelectedState(l.state);
                  }}
                  className="glass-sub glass-hover flex cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2 text-left"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <CropAvatar name={l.crop} size="sm" className="!h-7 !w-7 !rounded-lg !text-xs" />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-[#10241B] dark:text-white">
                        {l.crop}
                      </p>
                      <p className="truncate text-[10px] text-slate-500 dark:text-slate-400">
                        {l.state}
                      </p>
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="font-mono text-xs font-bold text-[#10241B] dark:text-white">
                      {fmt(l.pricePerQuintal)}
                    </p>
                    <p className="font-mono text-[10px] font-bold text-rose-600 dark:text-rose-400">
                      {l.changePct}% ▼
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="glass-panel rounded-2xl p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Latest ({activeTrendCrop || 'Crop'})
            </p>
            {activeTrendCrop && <CropAvatar name={activeTrendCrop} size="sm" />}
          </div>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#10241B] dark:text-white">
            {fmt(kpis.latest)}
          </p>
          <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-[#34D399]">
            {kpis.delta >= 0 ? (
              <TrendingUp className="h-3.5 w-3.5" />
            ) : (
              <TrendingDown className="h-3.5 w-3.5 text-rose-600 dark:text-rose-400" />
            )}
            <span className={kpis.delta < 0 ? 'text-rose-600 dark:text-rose-400' : ''}>
              {kpis.delta >= 0 ? '+' : ''}
              {kpis.delta}% trend
            </span>
          </p>
        </div>
        <div className="glass-panel rounded-2xl p-5">
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Average / Quintal
          </p>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-sky-700 dark:text-sky-300">
            {fmt(kpis.avg)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Per 100 kg</p>
        </div>
        <div className="glass-panel rounded-2xl p-5">
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Period High
          </p>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-emerald-700 dark:text-[#34D399]">
            {fmt(kpis.max)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Peak modal rate</p>
        </div>
        <div className="glass-panel rounded-2xl p-5">
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Period Low
          </p>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-amber-700 dark:text-[#E8A838]">
            {fmt(kpis.min)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Lowest modal rate</p>
        </div>
      </div>

      {/* Price Trend SVG Chart */}
      <div className="glass-panel rounded-3xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {activeTrendCrop && <CropAvatar name={activeTrendCrop} size="md" />}
            <div>
              <h2 className="font-display text-lg font-bold text-[#10241B] dark:text-white">
                Price Trend Chart — {activeTrendCrop || 'Select a Crop'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                ₹ per quintal across recorded mandi dates · Auto-syncs every 15 min
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {crops.slice(0, 8).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setSelectedCrop(c)}
                className={`group inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-2 py-1 text-[11px] font-semibold transition ${
                  activeTrendCrop === c
                    ? 'bg-[#10241B] text-white dark:bg-[#34D399] dark:text-[#060E0B]'
                    : 'glass-sub text-slate-700 hover:bg-white/70 dark:text-slate-300'
                }`}
              >
                <CropAvatar name={c} size="sm" className="!h-5 !w-5 !rounded-md !ring-1 !text-[11px]" />
                {c}
              </button>
            ))}
          </div>
        </div>

        {chartPoints.length === 0 ? (
          <p className="py-10 text-center text-sm text-slate-500">No trend points available.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <svg
              viewBox={`0 0 ${chartWidth} ${chartHeight}`}
              className="h-56 w-full min-w-[480px]"
              role="img"
              aria-label={`Price trend chart for ${activeTrendCrop}`}
            >
              <defs>
                <linearGradient id="priceAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#34D399" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#34D399" stopOpacity="0.02" />
                </linearGradient>
              </defs>
              {[0.25, 0.5, 0.75, 1].map((f) => {
                const y = padY + (chartHeight - padY * 2) * f;
                return (
                  <line
                    key={f}
                    x1={padX}
                    y1={y}
                    x2={chartWidth - padX}
                    y2={y}
                    stroke="currentColor"
                    strokeOpacity="0.1"
                    strokeDasharray="4 4"
                  />
                );
              })}
              {areaPath && <path d={areaPath} fill="url(#priceAreaGrad)" />}
              <path
                d={linePath}
                fill="none"
                stroke="#10B981"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {chartPoints.map((pt) => (
                <g key={pt.id}>
                  <circle cx={pt.x} cy={pt.y} r="5.5" fill="#10B981" stroke="#fff" strokeWidth="2" />
                  <text
                    x={pt.x}
                    y={Math.max(14, pt.y - 11)}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="600"
                    fill="currentColor"
                    className="fill-[#10241B] dark:fill-white"
                  >
                    {masked ? '•••' : `₹${pt.pricePerQuintal.toLocaleString('en-IN')}`}
                  </text>
                  <text
                    x={pt.x}
                    y={chartHeight - 6}
                    textAnchor="middle"
                    fontSize="10"
                    className="fill-slate-500 dark:fill-slate-400"
                  >
                    {pt.priceDate.slice(5)}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        )}
      </div>

      {/* Price Table with Decorative Crop/Seed Photo Badges */}
      <div className="glass-panel overflow-hidden rounded-2xl">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[660px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#10241B]/10 bg-white/30 text-xs font-semibold text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
                <th className="px-4 py-3">Crop / Commodity</th>
                <th className="px-4 py-3">Market / Mandi</th>
                <th className="px-4 py-3">State</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3 text-right">Price / Quintal</th>
                <th className="px-4 py-3 text-right">Trend (Profit / Loss)</th>
                <th className="px-4 py-3">Source Note</th>
                {onAskAi && <th className="px-4 py-3 text-right">AI</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#10241B]/10 dark:divide-white/10">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={onAskAi ? 8 : 7} className="py-10 text-center text-slate-500">
                    No market price records match your filters.
                  </td>
                </tr>
              ) : (
                filtered.map((row) => {
                  const stats = trendMap.get(`${row.crop}__${row.market}__${row.state}`);
                  const pct = stats?.changePct ?? 0;
                  const isUp = pct > 0;
                  const isDown = pct < 0;
                  return (
                    <tr
                      key={row.id}
                      onClick={() => setSelectedCrop(row.crop)}
                      className="group cursor-pointer transition-colors hover:bg-white/35 dark:hover:bg-white/5"
                    >
                      <td className="px-4 py-3 font-semibold text-[#10241B] dark:text-white">
                        <div className="flex items-center gap-2.5">
                          <CropAvatar name={row.crop} size="sm" />
                          <span>{row.crop}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-700 dark:text-slate-300">{row.market}</td>
                      <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-400">
                        {row.state}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-600 dark:text-slate-300">
                        {row.priceDate}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-sm font-bold tabular-nums text-[#10241B] dark:text-white">
                        {fmt(row.pricePerQuintal)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span
                          className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 font-mono text-[11px] font-bold ${
                            isUp
                              ? 'bg-emerald-500/15 text-emerald-800 dark:bg-[#34D399]/18 dark:text-[#34D399]'
                              : isDown
                                ? 'bg-rose-500/15 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300'
                                : 'bg-slate-500/12 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {isUp ? (
                            <TrendingUp className="h-3 w-3" />
                          ) : isDown ? (
                            <TrendingDown className="h-3 w-3" />
                          ) : null}
                          {isUp ? `+${pct}%` : `${pct}%`}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500 dark:text-slate-400">
                        {row.sourceNote}
                      </td>
                      {onAskAi && (
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onAskAi(
                                `What is the price outlook for ${row.crop} at ${row.market} (${row.state})? Current rate: ₹${row.pricePerQuintal}/quintal (${isUp ? `+${pct}%` : `${pct}%`} trend, recorded ${row.priceDate}). Should a farmer sell now, store, or process it?`,
                              );
                            }}
                            className="glass-sub inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold text-emerald-800 hover:bg-white/75 dark:text-[#34D399] dark:hover:bg-white/15"
                          >
                            <Sparkles className="h-3 w-3" />
                            Ask AI
                          </button>
                        </td>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Live Daily India Mandi & Commodity Headlines */}
      {headlines.length > 0 && (
        <div className="glass-panel rounded-2xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-[#34D399]">
                <Radio className="h-3 w-3" />
                Live Daily Market Trade News · India
              </p>
              <h2 className="mt-1 font-display text-lg font-bold text-[#10241B] dark:text-white">
                Latest Mandi Price &amp; MSP Updates
              </h2>
            </div>
            {liveUpdatedAt && (
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                Auto-updated {formatRel(liveUpdatedAt)}
              </span>
            )}
          </div>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {headlines.map((h) => (
              <a
                key={h.id}
                href={h.link}
                target="_blank"
                rel="noopener noreferrer"
                className="glass-sub glass-hover group flex items-start justify-between gap-3 rounded-xl p-3.5"
              >
                <div className="min-w-0">
                  <p className="line-clamp-2 text-xs font-semibold leading-snug text-[#10241B] group-hover:text-emerald-700 dark:text-white dark:group-hover:text-[#34D399]">
                    {h.title}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                    {h.source} · {formatRel(h.pubDate)}
                  </p>
                </div>
                <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400 group-hover:text-emerald-700 dark:group-hover:text-[#34D399]" />
              </a>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
