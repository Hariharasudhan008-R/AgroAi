import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Download,
  ExternalLink,
  FileText,
  Film,
  Image as ImageIcon,
  Landmark,
  Loader2,
  Lock,
  Maximize2,
  Play,
  RefreshCw,
  Search,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  GOVT_AGRI_UPDATES_ARCHIVE,
  GOVT_ARCHIVE_YEARS,
  INDIA_GOVT_AUTHORITIES,
  type GovtAgriUpdate,
  type GovtCategory,
  type GovtMediaType,
} from '../data/govtAgriUpdatesArchive';
import paddyImg from '../assets/images/crop_paddy_rice_1798464335407.jpg';
import solarPumpImg from '../assets/images/demo_solar_pump_1798469906208.jpg';
import soilTestingImg from '../assets/images/demo_soil_testing_1798469903939.jpg';
import tractorSunriseImg from '../assets/images/botanical_hero_tractor_sunrise_1798465152953.jpg';
import droneSprayingImg from '../assets/images/demo_drone_spraying_1798469954387.jpg';
import smartIrrigationImg from '../assets/images/smart_irrigation_dawn_1798383974994.jpg';
import { getYoutubeThumbLite, readCached, writeCached } from '../lib/fetchCache';
import { getVideoEmbedInfo } from '../lib/mediaUtils';
import { useAiVoice } from '../lib/voiceContext';
import { useI18n } from '../lib/i18n';
import { IndiaLiveClock } from './IndiaLiveClock';
import { LiquidSelect } from './LiquidSelect';
import { VoiceModelPicker } from './VoiceModelPicker';
import { MediaDownloadModal } from './MediaDownloadModal';
import { downloadImageFile } from '../lib/mediaDownload';
import { isFeatureBlocked } from '../lib/subscriptionConfig';
import type { AgriNewsItem } from '../types';

const LIVE_STORE_KEY = 'agriprofit_govt_updates_archive_v1';
const GOVT_CACHE_TTL_MS = 30 * 60 * 1000;

function pickFarmingGovtImage(item: GovtAgriUpdate): string {
  const hay = `${item.title} ${item.category} ${item.authority}`.toLowerCase();
  if (/solar|kusum|pump|energy|power|diesel/.test(hay)) return solarPumpImg;
  if (/soil|fertilizer|urea|nano|organic|compost|health card/.test(hay)) return soilTestingImg;
  if (/drone|tech|spray|machinery|digital|satellite/.test(hay)) return droneSprayingImg;
  if (/water|drip|irrigat|canal|monsoon|rain|watershed/.test(hay)) return smartIrrigationImg;
  if (/msp|paddy|wheat|crop|rice|procurement|mandi|grain|harvest|seed/.test(hay)) return paddyImg;
  return tractorSunriseImg;
}

function loadStoredLiveUpdates(): GovtAgriUpdate[] {
  try {
    const raw = localStorage.getItem(LIVE_STORE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as GovtAgriUpdate[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveStoredLiveUpdates(items: GovtAgriUpdate[]) {
  try {
    localStorage.setItem(LIVE_STORE_KEY, JSON.stringify(items.slice(0, 120)));
  } catch {
    // Ignore storage quota errors
  }
}

function detectAuthorityFromTitle(title: string): string {
  const lower = title.toLowerCase();
  for (const state of INDIA_GOVT_AUTHORITIES) {
    if (state === 'Central Government') continue;
    if (lower.includes(state.toLowerCase())) return state;
  }
  return 'Central Government';
}

function mapNewsToGovtUpdate(item: AgriNewsItem): GovtAgriUpdate {
  const dt = item.pubDate ? new Date(item.pubDate) : new Date();
  const validDate = Number.isNaN(dt.getTime()) ? new Date() : dt;
  const isoDate = validDate.toISOString().slice(0, 10);
  const year = validDate.getFullYear();
  let category: GovtCategory = 'Advisory';
  if (item.topic === 'schemes') category = 'Schemes & Subsidy';
  else if (item.topic === 'mandi') category = 'MSP & Market';
  else if (/rule|act|policy|guideline|notification|terms/i.test(item.title)) category = 'Rules & Terms';

  return {
    id: `live_${item.id}`,
    year,
    date: isoDate,
    authority: detectAuthorityFromTitle(item.title),
    title: item.title,
    summary: `Live update published via ${item.source}. Tap "Open Source" to read the full official announcement or click Listen to hear it read aloud in your selected AI voice.`,
    category,
    mediaType: 'text',
    sourceUrl: item.link,
    isLive: true,
  };
}

export function GovtUpdatesView({
  onAskAi,
}: {
  onAskAi?: (prompt: string) => void;
} = {}) {
  const { lang } = useI18n();
  const { voice } = useAiVoice();
  const dubbingBlocked = isFeatureBlocked('ai_voice_dubbing', 'farms');
  const downloadBlocked = isFeatureBlocked('dubbed_video_download', 'farms');

  const [liveArchive, setLiveArchive] = useState<GovtAgriUpdate[]>(() => loadStoredLiveUpdates());
  const [syncing, setSyncing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string>('');
  const [authority, setAuthority] = useState<string>('ALL');
  const [yearFilter, setYearFilter] = useState<string>('ALL');
  const [typeFilter, setTypeFilter] = useState<'all' | GovtCategory | GovtMediaType | 'live'>('all');
  const [search, setSearch] = useState('');

  const [videoModal, setVideoModal] = useState<GovtAgriUpdate | null>(null);
  const [imageModal, setImageModal] = useState<GovtAgriUpdate | null>(null);
  const [downloadItem, setDownloadItem] = useState<GovtAgriUpdate | null>(null);
  const [readingId, setReadingId] = useState<string | null>(null);
  const [loadingReadId, setLoadingReadId] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const stopReading = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setReadingId(null);
  }, []);

  useEffect(() => {
    return () => stopReading();
  }, [stopReading]);

  const syncLiveUpdates = useCallback(async (manual = false) => {
    if (!manual) {
      const cached = readCached<GovtAgriUpdate[]>('agri_govt_live_v1', GOVT_CACHE_TTL_MS);
      if (cached && cached.length > 0) {
        setLiveArchive((prev) => {
          const seen = new Set(prev.map((x) => x.sourceUrl));
          return [...cached.filter((x) => !seen.has(x.sourceUrl)), ...prev].slice(0, 120);
        });
        return;
      }
    }
    setSyncing(true);
    try {
      const [schemesRes, allRes] = await Promise.all([
        fetch('/api/agri-news?topic=schemes&lang=en'),
        fetch('/api/agri-news?topic=all&lang=en'),
      ]);
      const collected: AgriNewsItem[] = [];
      if (schemesRes.ok) {
        const d = (await schemesRes.json()) as { items?: AgriNewsItem[] };
        if (Array.isArray(d.items)) collected.push(...d.items);
      }
      if (allRes.ok) {
        const d = (await allRes.json()) as { items?: AgriNewsItem[] };
        if (Array.isArray(d.items)) collected.push(...d.items.slice(0, 12));
      }

      if (collected.length > 0) {
        const incoming = collected.map(mapNewsToGovtUpdate);
        writeCached('agri_govt_live_v1', incoming);
        setLiveArchive((prev) => {
          const seen = new Set(prev.map((x) => x.sourceUrl));
          const merged = [...incoming.filter((x) => !seen.has(x.sourceUrl)), ...prev].slice(0, 120);
          saveStoredLiveUpdates(merged);
          return merged;
        });
      }

      const istNow = new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true,
      })
        .format(new Date())
        .toUpperCase();
      setLastSyncedAt(`${istNow} IST`);
    } catch {
      // Quietly retain stored archive + historical dataset
    } finally {
      setSyncing(false);
    }
  }, []);

  // Auto-sync on mount (cached 30m) & gently every 15 minutes when tab is visible
  useEffect(() => {
    void syncLiveUpdates(false);
    const timer = window.setInterval(() => {
      if (!document.hidden) void syncLiveUpdates(true);
    }, 15 * 60 * 1000);
    return () => window.clearInterval(timer);
  }, [syncLiveUpdates]);

  async function handleReadUpdate(item: GovtAgriUpdate) {
    if (readingId === item.id) {
      stopReading();
      return;
    }
    stopReading();
    setLoadingReadId(item.id);
    const spokenText = `${item.authority}, ${item.year}. ${item.title}. ${item.summary}`;
    try {
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: spokenText.slice(0, 880),
          language: lang,
          voice: voice.apiVoice,
          voiceStyle: voice.style,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { audioBase64?: string; mimeType?: string };
        if (data.audioBase64) {
          const url = `data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`;
          const audio = audioRef.current ?? new Audio();
          audioRef.current = audio;
          audio.src = url;
          audio.onended = () => setReadingId(null);
          audio.onerror = () => setReadingId(null);
          setReadingId(item.id);
          await audio.play();
          return;
        }
      }
      throw new Error('fallback');
    } catch {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        const u = new SpeechSynthesisUtterance(spokenText);
        u.pitch = voice.fallbackPitch;
        u.rate = voice.fallbackRate;
        u.onend = () => setReadingId(null);
        u.onerror = () => setReadingId(null);
        setReadingId(item.id);
        window.speechSynthesis.speak(u);
      }
    } finally {
      setLoadingReadId(null);
    }
  }

  const combined = useMemo(() => {
    const all = [...liveArchive, ...GOVT_AGRI_UPDATES_ARCHIVE];
    return all.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  }, [liveArchive]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return combined.filter((item) => {
      if (authority !== 'ALL' && item.authority !== authority) return false;
      if (yearFilter !== 'ALL' && String(item.year) !== yearFilter) return false;
      if (typeFilter === 'live' && !item.isLive) return false;
      if (['text', 'video', 'image'].includes(typeFilter) && item.mediaType !== typeFilter) return false;
      if (
        ['Rules & Terms', 'Schemes & Subsidy', 'MSP & Market', 'Advisory'].includes(typeFilter) &&
        item.category !== typeFilter
      ) {
        return false;
      }
      if (q && !`${item.title} ${item.summary} ${item.authority} ${item.category} ${item.year}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [combined, authority, yearFilter, typeFilter, search]);

  const videoEmbed = videoModal?.videoUrl ? getVideoEmbedInfo(videoModal.videoUrl, lang) : null;

  return (
    <section className="space-y-6">
      {/* Header with Live India IST Clock */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <p className="mb-1 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-[#34D399]">
            <Landmark className="h-3.5 w-3.5" />
            Central Govt + All 28 States &amp; 8 UTs · 2020–2026 Archive + Live Feed
          </p>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#10241B] dark:text-white md:text-3xl">
            Govt &amp; State Agri Updates
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
            Permanent multi-year archive of Indian agriculture rules, terms, subsidies, MSP alerts, official videos, and visual guides — plus automatic live updates saved locally every time it syncs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <IndiaLiveClock variant="full" />
          <button
            type="button"
            disabled={syncing}
            onClick={() => void syncLiveUpdates(true)}
            className="glass-sheen inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl bg-emerald-700 px-4 text-xs font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-60 dark:bg-[#34D399] dark:text-[#060E0B]"
          >
            <RefreshCw className={`h-4 w-4 ${syncing ? 'animate-spin' : ''}`} />
            {syncing ? 'Syncing Live...' : 'Sync Live Updates'}
          </button>
        </div>
      </div>

      {/* Stats + Voice Model Picker */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="glass-sub rounded-xl px-3 py-1.5 font-semibold text-[#10241B] dark:text-white">
            Total Stored: <strong className="font-mono">{combined.length}</strong>
          </span>
          <span className="glass-sub rounded-xl px-3 py-1.5 font-semibold text-emerald-700 dark:text-[#34D399]">
            Live Saved: <strong className="font-mono">{liveArchive.length}</strong>
          </span>
          <span className="glass-sub rounded-xl px-3 py-1.5 font-semibold text-slate-600 dark:text-slate-300">
            Auto-sync: <strong>Every 15 min</strong>
            {lastSyncedAt ? ` · Last: ${lastSyncedAt}` : ''}
          </span>
        </div>

        <VoiceModelPicker compact />
      </div>

      {/* Filter Toolbar */}
      <div className="glass-panel space-y-3 rounded-2xl p-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <LiquidSelect
            value={authority}
            onChange={(e) => setAuthority(e.target.value)}
            aria-label="Filter by Central or State Government"
            className="glass-sub h-10 w-full rounded-xl px-3 text-xs font-semibold text-[#10241B] dark:text-white"
          >
            <option value="ALL">All India (Central + All States/UTs)</option>
            {INDIA_GOVT_AUTHORITIES.map((auth) => (
              <option key={auth} value={auth}>
                {auth}
              </option>
            ))}
          </LiquidSelect>

          <LiquidSelect
            value={yearFilter}
            onChange={(e) => setYearFilter(e.target.value)}
            aria-label="Filter by year"
            className="glass-sub h-10 w-full rounded-xl px-3 text-xs font-semibold text-[#10241B] dark:text-white"
          >
            <option value="ALL">All Years (2020–2026+ Live)</option>
            {GOVT_ARCHIVE_YEARS.map((y) => (
              <option key={y} value={String(y)}>
                Year {y}
              </option>
            ))}
          </LiquidSelect>

          <label className="glass-sub flex h-10 w-full items-center gap-2 rounded-xl px-3">
            <Search className="h-4 w-4 shrink-0 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search rules, PM-KISAN, state, MSP..."
              className="w-full bg-transparent text-xs text-[#10241B] placeholder:text-slate-400 focus:outline-none dark:text-white"
            />
          </label>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'all', label: 'All Updates' },
            { id: 'live', label: `Live Feed (${liveArchive.length})` },
            { id: 'Rules & Terms', label: 'Rules & Terms' },
            { id: 'Schemes & Subsidy', label: 'Schemes & Subsidy' },
            { id: 'MSP & Market', label: 'MSP & Market' },
            { id: 'video', label: 'Videos' },
            { id: 'image', label: 'Images' },
            { id: 'text', label: 'Text Rules' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setTypeFilter(tab.id as typeof typeFilter)}
              className={`cursor-pointer whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                typeFilter === tab.id
                  ? 'bg-[#10241B] text-white dark:bg-[#34D399] dark:text-[#060E0B]'
                  : 'glass-sub text-slate-700 hover:bg-white/60 dark:text-slate-200 dark:hover:bg-white/10'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Updates List */}
      {filtered.length === 0 ? (
        <div className="glass-panel rounded-2xl p-10 text-center">
          <p className="font-display text-base font-bold text-[#10241B] dark:text-white">
            No matching government updates found for this filter.
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Try switching to &ldquo;All India&rdquo; or &ldquo;All Years&rdquo;, or tap Sync Live Updates.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((item) => {
            const isReading = readingId === item.id;
            const isLoadingVoice = loadingReadId === item.id;
            return (
              <article
                key={item.id}
                className="glass-panel cv-card glass-hover flex flex-col justify-between overflow-hidden rounded-2xl"
              >
                {item.mediaType === 'image' && item.imageUrl ? (
                  <button
                    type="button"
                    onClick={() => setImageModal(item)}
                    className="group relative aspect-[16/9] w-full cursor-pointer overflow-hidden bg-slate-900"
                  >
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                    <span className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-lg bg-slate-950/60 text-white opacity-0 transition group-hover:opacity-100">
                      <Maximize2 className="h-4 w-4" />
                    </span>
                  </button>
                ) : item.mediaType === 'video' && item.videoUrl ? (
                  <button
                    type="button"
                    onClick={() => setVideoModal(item)}
                    className="group relative aspect-[16/9] w-full cursor-pointer overflow-hidden bg-slate-950"
                  >
                    <img
                      src={getYoutubeThumbLite(item.videoUrl) || getVideoEmbedInfo(item.videoUrl).youtubeThumb || pickFarmingGovtImage(item)}
                      alt={item.title}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover opacity-85 transition duration-300 group-hover:scale-105"
                    />
                    <span className="absolute inset-0 flex items-center justify-center bg-slate-950/35">
                      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/90 text-[#10241B] shadow-xl">
                        <Play className="ml-0.5 h-5 w-5 fill-current" />
                      </span>
                    </span>
                  </button>
                ) : (
                  <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-900">
                    <img
                      src={pickFarmingGovtImage(item)}
                      alt={item.title}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute inset-0 bg-gradient-to-t from-slate-950/50 via-transparent to-transparent" />
                  </div>
                )}

                <div className="flex flex-1 flex-col justify-between space-y-3 p-5">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-semibold">
                      {item.isLive && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600/20 px-2 py-0.5 text-emerald-800 dark:text-[#34D399]">
                          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                          LIVE
                        </span>
                      )}
                      <span className="rounded-md bg-slate-900/8 px-2 py-0.5 text-[#10241B] dark:bg-white/10 dark:text-slate-100">
                        {item.authority}
                      </span>
                      <span className="rounded-md bg-emerald-600/12 px-2 py-0.5 text-emerald-800 dark:bg-[#34D399]/15 dark:text-[#34D399]">
                        {item.category}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/15 px-2 py-0.5 font-mono text-amber-800 dark:text-[#F6D38A]">
                        {item.mediaType === 'video' ? (
                          <Film className="h-3 w-3" />
                        ) : item.mediaType === 'image' ? (
                          <ImageIcon className="h-3 w-3" />
                        ) : (
                          <FileText className="h-3 w-3" />
                        )}
                        {item.date}
                      </span>
                    </div>

                    <h2 className="font-display text-base font-bold text-[#10241B] dark:text-white">
                      {item.title}
                    </h2>
                    <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {item.summary}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      disabled={dubbingBlocked}
                      onClick={() => void handleReadUpdate(item)}
                      title={dubbingBlocked ? 'AI Voice Dubbing requires Premium (Temporarily Disabled)' : undefined}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                        dubbingBlocked
                          ? 'glass-sub cursor-not-allowed text-amber-800 opacity-75 dark:text-[#F6D38A]'
                          : isReading
                            ? 'cursor-pointer bg-rose-600 text-white'
                            : 'glass-sub cursor-pointer text-[#10241B] hover:bg-white/70 dark:text-white'
                      }`}
                    >
                      {dubbingBlocked ? (
                        <Lock className="h-3.5 w-3.5 text-amber-600 dark:text-[#F6D38A]" />
                      ) : isLoadingVoice ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : isReading ? (
                        <VolumeX className="h-3.5 w-3.5" />
                      ) : (
                        <Volume2 className="h-3.5 w-3.5 text-emerald-700 dark:text-[#34D399]" />
                      )}
                      {dubbingBlocked
                        ? 'AI Dubbing (Premium)'
                        : isReading
                          ? 'Stop'
                          : `Listen (${voice.name})`}
                    </button>

                    <button
                      type="button"
                      onClick={() => setDownloadItem(item)}
                      title="Choose language & download dubbed video, audio or image"
                      className="glass-sub inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-white/75 dark:text-[#34D399] dark:hover:bg-white/15"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Download
                    </button>

                    {onAskAi && (
                      <button
                        type="button"
                        onClick={() =>
                          onAskAi(
                            `Explain this Indian govt agriculture update: "${item.title}" (${item.authority}, ${item.category}, ${item.date}). Summary: ${item.summary}. Who is eligible, what documents are needed, and how do I apply?`,
                          )
                        }
                        className="glass-ai-btn glass-sheen inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        Ask AI
                      </button>
                    )}

                    <a
                      href={item.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="glass-sub inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:underline dark:text-[#34D399]"
                    >
                      Official Portal
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Video Player Modal */}
      {videoModal && videoEmbed && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setVideoModal(null)}
        >
          <div
            className="glass-panel-strong w-full max-w-3xl overflow-hidden rounded-2xl shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2 border-b border-[#10241B]/10 px-5 py-3.5 dark:border-white/10">
              <p className="min-w-0 truncate font-display text-sm font-bold text-[#10241B] dark:text-white">
                {videoModal.title}
              </p>
              <div className="flex shrink-0 items-center gap-2">
                {onAskAi && (
                  <button
                    type="button"
                    onClick={() => {
                      const target = videoModal;
                      setVideoModal(null);
                      onAskAi(
                        `Explain this govt agri video update: "${target.title}" (${target.authority}, ${target.date}). Summary: ${target.summary}. Give me key takeaways and action steps.`,
                      );
                    }}
                    className="glass-ai-btn glass-sheen inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Ask AI
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setDownloadItem(videoModal)}
                  className="glass-sheen inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 dark:bg-[#34D399] dark:text-[#060E0B]"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download
                </button>
                <button
                  type="button"
                  onClick={() => setVideoModal(null)}
                  aria-label="Close video"
                  className="glass-sub cursor-pointer rounded-lg p-1.5 text-slate-500"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="aspect-video w-full bg-black">
              <iframe
                src={videoEmbed.src}
                title={videoModal.title}
                className="h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      )}

      {/* Image Lightbox Modal */}
      {imageModal && imageModal.imageUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setImageModal(null)}
        >
          <div
            className="glass-panel-strong w-full max-w-3xl overflow-hidden rounded-2xl shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2 border-b border-[#10241B]/10 px-5 py-3.5 dark:border-white/10">
              <p className="min-w-0 truncate font-display text-sm font-bold text-[#10241B] dark:text-white">
                {imageModal.title}
              </p>
              <div className="flex shrink-0 items-center gap-2">
                {onAskAi && (
                  <button
                    type="button"
                    onClick={() => {
                      const target = imageModal;
                      setImageModal(null);
                      onAskAi(
                        `Explain this govt agri circular/visual: "${target.title}" (${target.authority}, ${target.date}). Summary: ${target.summary}. How does it help farmers?`,
                      );
                    }}
                    className="glass-ai-btn glass-sheen inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Ask AI
                  </button>
                )}
                <button
                  type="button"
                  disabled={downloadBlocked}
                  onClick={() => {
                    if (imageModal.imageUrl) {
                      void downloadImageFile(imageModal.imageUrl, imageModal.title);
                    }
                  }}
                  title={downloadBlocked ? 'Image download requires Premium (Temporarily Disabled)' : undefined}
                  className={`glass-sub inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                    downloadBlocked
                      ? 'cursor-not-allowed text-amber-800 opacity-75 dark:text-[#F6D38A]'
                      : 'cursor-pointer text-emerald-800 dark:text-[#34D399]'
                  }`}
                >
                  {downloadBlocked ? (
                    <Lock className="h-3.5 w-3.5" />
                  ) : (
                    <Download className="h-3.5 w-3.5" />
                  )}
                  {downloadBlocked ? 'Download (Premium)' : 'Save Image'}
                </button>
                <button
                  type="button"
                  onClick={() => setImageModal(null)}
                  aria-label="Close image"
                  className="glass-sub cursor-pointer rounded-lg p-1.5 text-slate-500"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="max-h-[72vh] w-full overflow-hidden bg-slate-950">
              <img
                src={imageModal.imageUrl}
                alt={imageModal.title}
                referrerPolicy="no-referrer"
                className="mx-auto max-h-[72vh] w-full object-contain"
              />
            </div>
          </div>
        </div>
      )}

      {/* Multi-Language Video/Audio/Image Download Modal */}
      {downloadItem && (
        <MediaDownloadModal
          open={Boolean(downloadItem)}
          onClose={() => setDownloadItem(null)}
          title={downloadItem.title}
          coverImage={
            downloadItem.imageUrl ||
            (downloadItem.videoUrl ? getYoutubeThumbLite(downloadItem.videoUrl) : '') ||
            pickFarmingGovtImage(downloadItem)
          }
          defaultLang={lang}
          workspace="farms"
          chapters={[
            {
              id: downloadItem.id,
              title: downloadItem.title,
              category: `${downloadItem.authority} · ${downloadItem.category}`,
              narration: `${downloadItem.title}. ${downloadItem.summary}`,
              bullets: [
                `Authority: ${downloadItem.authority}`,
                `Category: ${downloadItem.category}`,
                `Date: ${downloadItem.date}`,
              ],
              image:
                downloadItem.imageUrl ||
                (downloadItem.videoUrl ? getYoutubeThumbLite(downloadItem.videoUrl) : '') ||
                pickFarmingGovtImage(downloadItem),
            },
          ]}
        />
      )}
    </section>
  );
}
