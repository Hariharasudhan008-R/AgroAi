import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Download,
  Film,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  Search,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { VA_VIDEO_CATEGORIES, VALUE_ADDED_VIDEOS, type VaVideoItem } from '../data/valueAddedMedia';
import { getVideoEmbedInfo } from '../lib/mediaUtils';
import { getYoutubeThumbLite } from '../lib/fetchCache';
import { SUPPORTED_LANGUAGES, useI18n, type AppLang } from '../lib/i18n';
import { useAiVoice } from '../lib/voiceContext';
import { LiquidSelect } from './LiquidSelect';
import { MediaDownloadModal } from './MediaDownloadModal';
import { VoiceModelPicker } from './VoiceModelPicker';
import { isFeatureBlocked } from '../lib/subscriptionConfig';

const SPEECH_LOCALE_BY_LANG: Record<AppLang, string> = {
  en: 'en-IN', ta: 'ta-IN', hi: 'hi-IN', te: 'te-IN', kn: 'kn-IN', ml: 'ml-IN',
  bn: 'bn-IN', mr: 'mr-IN', gu: 'gu-IN', pa: 'pa-IN', or: 'or-IN', as: 'as-IN',
  ur: 'ur-IN', mai: 'hi-IN', sa: 'sa-IN', kok: 'kok-IN', ne: 'ne-NP', mni: 'bn-IN',
  brx: 'hi-IN', doi: 'hi-IN', ks: 'ur-IN', sd: 'sd-IN', sat: 'hi-IN',
};

function base64ToUrl(b64: string, mime: string): string {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return URL.createObjectURL(new Blob([bytes], { type: mime || 'audio/wav' }));
}

function getYouTubeThumb(url: string): string {
  const m = url.match(/[?&]v=([a-zA-Z0-9_-]{11})/);
  return m ? `https://img.youtube.com/vi/${m[1]}/hqdefault.jpg` : '';
}

export function ValueAddedVideosView() {
  const { lang, setLang } = useI18n();
  const { voice } = useAiVoice();

  const [category, setCategory] = useState<string>('All');
  const [langFilter, setLangFilter] = useState<'All' | 'Tamil' | 'Malayalam' | 'English' | 'Hindi'>('All');
  const [search, setSearch] = useState('');
  const [visibleCount, setVisibleCount] = useState(12);
  const [playing, setPlaying] = useState<VaVideoItem | null>(null);
  const [downloadItem, setDownloadItem] = useState<VaVideoItem | null>(null);
  const [dubLang, setDubLang] = useState<AppLang>(lang);
  const [dubLoading, setDubLoading] = useState(false);
  const [dubPlaying, setDubPlaying] = useState(false);
  const [dubScript, setDubScript] = useState('');
  const [dubAudioUrl, setDubAudioUrl] = useState('');
  const [dubRate, setDubRate] = useState(1);

  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const cacheRef = useRef<Map<string, { url: string; script: string }>>(new Map());

  useEffect(() => setDubLang(lang), [lang]);

  useEffect(() => {
    const cache = cacheRef.current;
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel();
      cache.forEach((v) => URL.revokeObjectURL(v.url));
      cache.clear();
    };
  }, []);

  const activeLangMeta = SUPPORTED_LANGUAGES.find((l) => l.code === dubLang) ?? SUPPORTED_LANGUAGES[0];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return VALUE_ADDED_VIDEOS.filter((v) => {
      if (category !== 'All' && v.category !== category) return false;
      if (langFilter !== 'All' && v.videoLang !== langFilter) return false;
      if (!q) return true;
      return (
        v.title.toLowerCase().includes(q) ||
        v.description.toLowerCase().includes(q) ||
        v.category.toLowerCase().includes(q)
      );
    });
  }, [category, langFilter, search]);

  function muteYt(muted: boolean) {
    try {
      iframeRef.current?.contentWindow?.postMessage(
        JSON.stringify({ event: 'command', func: muted ? 'mute' : 'unMute', args: [] }),
        '*',
      );
    } catch {
      // Ignore postMessage origin restriction
    }
  }

  function stopDub() {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setDubPlaying(false);
    setDubLoading(false);
    muteYt(false);
  }

  function closeModal() {
    stopDub();
    setPlaying(null);
    setDubScript('');
    setDubAudioUrl('');
  }

  async function toggleDub() {
    if (!playing) return;
    if (dubPlaying) {
      stopDub();
      return;
    }
    if (isFeatureBlocked('ai_voice_dubbing', 'value_added')) {
      setDubScript(
        'AI Dubbing is a Premium feature (currently temporarily disabled). Original-language video playback stays FREE!',
      );
      return;
    }
    const key = `${playing.id}::${dubLang}::${voice.id}`;
    const cached = cacheRef.current.get(key);
    if (cached) {
      setDubScript(cached.script);
      setDubAudioUrl(cached.url);
      muteYt(true);
      setTimeout(() => {
        if (audioRef.current) {
          audioRef.current.src = cached.url;
          audioRef.current.playbackRate = dubRate;
          void audioRef.current.play().then(() => setDubPlaying(true)).catch(() => stopDub());
        }
      }, 30);
      return;
    }

    setDubLoading(true);
    try {
      let script = '';
      let audioB64 = '';
      let mime = 'audio/wav';

      const dubRes = await fetch('/api/dub-video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: playing.title,
          description: playing.description,
          category: `Value-Added Food Processing: ${playing.category}`,
          targetLang: dubLang,
          voice: voice.apiVoice,
          voiceStyle: voice.style,
        }),
      });

      if (dubRes.ok) {
        const d = (await dubRes.json()) as { script?: string; audioBase64?: string; mimeType?: string };
        script = (d.script || '').trim();
        audioB64 = d.audioBase64 || '';
        mime = d.mimeType || 'audio/wav';
      } else {
        const askRes = await fetch('/api/ask-ai', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            language: dubLang,
            activeSection: 'value_added',
            message: `Create a warm, clear 4-sentence spoken voice-over dubbing narration ONLY in ${activeLangMeta.label} (native script, no markdown) explaining how to MAKE this value-added food product (NOT farming): Title: ${playing.title}. Details: ${playing.description}. Cover raw prep, processing steps, packaging/shelf life, and one profit tip.`,
          }),
        });
        if (askRes.ok) {
          const a = (await askRes.json()) as { reply?: string };
          script = String(a.reply || '').replace(/[*#_`]+/g, ' ').trim();
        }
        if (script) {
          const ttsRes = await fetch('/api/tts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              text: script.slice(0, 880),
              language: dubLang,
              voice: voice.apiVoice,
              voiceStyle: voice.style,
            }),
          });
          if (ttsRes.ok) {
            const t = (await ttsRes.json()) as { audioBase64?: string; mimeType?: string };
            audioB64 = t.audioBase64 || '';
            mime = t.mimeType || 'audio/wav';
          }
        }
      }

      if (script) setDubScript(script);
      if (audioB64) {
        const url = base64ToUrl(audioB64, mime);
        cacheRef.current.set(key, { url, script });
        setDubAudioUrl(url);
        muteYt(true);
        setTimeout(() => {
          if (audioRef.current) {
            audioRef.current.src = url;
            audioRef.current.playbackRate = dubRate;
            void audioRef.current.play().then(() => setDubPlaying(true)).catch(() => stopDub());
          }
        }, 30);
      } else if (script && typeof window !== 'undefined' && 'speechSynthesis' in window) {
        const u = new SpeechSynthesisUtterance(script);
        u.lang = SPEECH_LOCALE_BY_LANG[dubLang] || 'en-IN';
        u.pitch = voice.fallbackPitch;
        u.rate = dubRate * voice.fallbackRate;
        u.onend = () => stopDub();
        u.onerror = () => stopDub();
        muteYt(true);
        setDubPlaying(true);
        window.speechSynthesis.speak(u);
      }
    } finally {
      setDubLoading(false);
    }
  }

  const embed = playing ? getVideoEmbedInfo(playing.mediaUrl) : null;

  return (
    <div className="min-w-0 space-y-5">
      {/* Header */}
      <section className="glass-panel rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-300">
              <Film className="h-4 w-4" />
              Pure Value-Added Making Videos · {VALUE_ADDED_VIDEOS.length} Tutorials
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold text-[#10241B] dark:text-white">
              How to Make Value-Added Products (Demo Videos)
            </h1>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-600 dark:text-slate-300 sm:text-sm">
              Strictly product manufacturing tutorials — chips, powders, pulps, jams, pickles, cold-pressed oils, dehydration, nitrogen packing, FSSAI &amp; PMFME. Zero cultivation videos. Full 23-language AI Voice Dubbing included.
            </p>
          </div>
          <VoiceModelPicker compact />
        </div>

        {/* Filters */}
        <div className="mt-4 flex flex-col gap-3 border-t border-[#10241B]/10 pt-4 dark:border-white/10">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-1.5">
              {(['All', 'Tamil', 'Malayalam', 'English', 'Hindi'] as const).map((lf) => (
                <button
                  key={lf}
                  type="button"
                  onClick={() => setLangFilter(lf)}
                  className={`cursor-pointer rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                    langFilter === lf
                      ? 'bg-amber-600 text-white dark:bg-amber-400 dark:text-[#060E0B]'
                      : 'glass-sub text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {lf}
                </button>
              ))}
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search chips, powder, pulp..."
                className="glass-sub h-10 w-full rounded-xl pl-9 pr-3 text-xs text-[#10241B] dark:text-white"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {VA_VIDEO_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                  category === cat
                    ? 'bg-emerald-700 text-white dark:bg-[#34D399] dark:text-[#060E0B]'
                    : 'glass-sub text-slate-600 dark:text-slate-300'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Video Cards Grid (paginated for fast rendering & low internet usage) */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {filtered.slice(0, visibleCount).map((vid) => (
          <article key={vid.id} className="glass-panel cv-card group flex flex-col overflow-hidden rounded-2xl transition hover:-translate-y-0.5 hover:shadow-xl">
            <button
              type="button"
              onClick={() => {
                setPlaying(vid);
                setDubScript('');
                setDubAudioUrl('');
              }}
              className="relative aspect-video w-full cursor-pointer overflow-hidden bg-slate-950"
            >
              <img
                src={getYoutubeThumbLite(vid.mediaUrl) || getYouTubeThumb(vid.mediaUrl)}
                alt={vid.title}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <span className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent" />
              <span className="absolute left-2.5 top-2.5 rounded-md bg-slate-950/80 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                {vid.videoLang} · {vid.level}
              </span>
              <span className="absolute inset-0 flex items-center justify-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-500/95 text-slate-950 shadow-xl transition group-hover:scale-110">
                  <Play className="ml-0.5 h-5 w-5 fill-current" />
                </span>
              </span>
            </button>
            <div className="flex flex-1 flex-col justify-between gap-2 p-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-300">
                  {vid.category}
                </p>
                <h3 className="mt-0.5 line-clamp-2 font-display text-sm font-bold text-[#10241B] dark:text-white">
                  {vid.title}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs text-slate-600 dark:text-slate-300">
                  {vid.description}
                </p>
              </div>
              <div className="flex items-center justify-between gap-2 border-t border-[#10241B]/10 pt-2 text-[11px] dark:border-white/10">
                <button
                  type="button"
                  onClick={() => setDownloadItem(vid)}
                  title="Download dubbed video, audio or image"
                  className="glass-sub inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-amber-700 transition hover:bg-amber-500/15 dark:text-amber-300"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download
                </button>
                <button
                  type="button"
                  onClick={() => setPlaying(vid)}
                  className="cursor-pointer font-bold text-amber-700 hover:underline dark:text-amber-300"
                >
                  Watch Now →
                </button>
              </div>
            </div>
          </article>
        ))}
      </section>

      {filtered.length > visibleCount && (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => setVisibleCount((prev) => prev + 12)}
            className="glass-panel glass-sheen cursor-pointer rounded-xl px-6 py-2.5 text-xs font-bold text-[#10241B] dark:text-amber-200"
          >
            Load More Making Videos ({filtered.length - visibleCount} remaining)
          </button>
        </div>
      )}

      {/* Player Modal with 23-Language AI Voice Dubbing */}
      {playing && embed && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={closeModal}
        >
          <div
            className="glass-panel-strong max-h-[94vh] w-full max-w-4xl overflow-y-auto rounded-2xl shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 px-5 py-4">
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-bold text-amber-600 dark:text-amber-300">
                  {playing.category} · {playing.level} · {activeLangMeta.nativeName} AI Dub
                </p>
                <h3 className="font-display text-lg font-bold text-[#10241B] dark:text-white">
                  {playing.title}
                </h3>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <LiquidSelect
                  value={dubLang}
                  onChange={(e) => {
                    const next = e.target.value as AppLang;
                    setDubLang(next);
                    setLang(next);
                    stopDub();
                  }}
                  aria-label="Choose AI voice dubbing language"
                  data-no-translate="true"
                  className="glass-sub h-9 min-w-[155px] rounded-xl px-2.5 text-xs font-semibold text-[#10241B] dark:text-white"
                >
                  {SUPPORTED_LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.nativeName} ({l.label})
                    </option>
                  ))}
                </LiquidSelect>
                <button
                  type="button"
                  disabled={dubLoading}
                  onClick={() => void toggleDub()}
                  className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold transition disabled:opacity-60 ${
                    dubPlaying
                      ? 'bg-rose-600 text-white'
                      : 'bg-amber-600 text-white dark:bg-amber-400 dark:text-[#060E0B]'
                  }`}
                >
                  {dubLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : dubPlaying ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                  {dubLoading ? 'Dubbing...' : dubPlaying ? 'Stop Dub' : `AI Voice Dub (${activeLangMeta.nativeName})`}
                </button>
                <button
                  type="button"
                  onClick={() => setDownloadItem(playing)}
                  className="glass-sub inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl px-3 text-xs font-semibold text-amber-700 hover:bg-amber-500/15 dark:text-amber-300"
                >
                  <Download className="h-4 w-4" />
                  <span>Download</span>
                </button>
                <button type="button" onClick={closeModal} aria-label="Close video" className="glass-sub cursor-pointer rounded-lg p-1.5">
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="aspect-video w-full bg-black">
              <iframe
                ref={iframeRef}
                key={playing.id}
                src={embed.src}
                title={playing.title}
                className="h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>

            <audio
              ref={audioRef}
              src={dubAudioUrl || undefined}
              onEnded={() => stopDub()}
              className="hidden"
            />

            <div className="space-y-3 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <VoiceModelPicker compact />
                <div className="flex items-center gap-1.5">
                  {[0.85, 1, 1.2].map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => {
                        setDubRate(r);
                        if (audioRef.current) audioRef.current.playbackRate = r;
                      }}
                      className={`cursor-pointer rounded-lg px-2 py-1 font-mono text-[11px] font-bold ${
                        dubRate === r ? 'bg-amber-600 text-white' : 'glass-sub text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {r}x
                    </button>
                  ))}
                  {dubAudioUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        if (!audioRef.current) return;
                        if (dubPlaying) {
                          audioRef.current.pause();
                          setDubPlaying(false);
                          muteYt(false);
                        } else {
                          muteYt(true);
                          void audioRef.current.play().then(() => setDubPlaying(true));
                        }
                      }}
                      className="glass-sub cursor-pointer rounded-lg p-1.5"
                    >
                      {dubPlaying ? <Pause className="h-4 w-4" /> : <RotateCcw className="h-4 w-4" />}
                    </button>
                  )}
                </div>
              </div>

              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {playing.description}
              </p>

              {dubScript && (
                <div className="glass-sub rounded-xl border border-amber-500/30 p-3 text-xs leading-relaxed text-[#10241B] dark:text-slate-100">
                  <p className="mb-1 inline-flex items-center gap-1 font-bold text-amber-700 dark:text-amber-300">
                    <Sparkles className="h-3.5 w-3.5" />
                    Dubbed Script ({activeLangMeta.nativeName} · {voice.name})
                  </p>
                  <p>{dubScript}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {downloadItem && (
        <MediaDownloadModal
          open={Boolean(downloadItem)}
          onClose={() => setDownloadItem(null)}
          title={downloadItem.title}
          coverImage={
            getYoutubeThumbLite(downloadItem.mediaUrl) ||
            getYouTubeThumb(downloadItem.mediaUrl)
          }
          defaultLang={dubLang}
          workspace="value_added"
          chapters={[
            {
              id: downloadItem.id,
              title: downloadItem.title,
              category: downloadItem.category,
              narration:
                dubScript && playing?.id === downloadItem.id
                  ? dubScript
                  : downloadItem.description ||
                    `${downloadItem.title}. Step-by-step Indian value-added food processing walkthrough including hygiene, drying, packaging, and profit margins.`,
              image:
                getYoutubeThumbLite(downloadItem.mediaUrl) ||
                getYouTubeThumb(downloadItem.mediaUrl),
            },
          ]}
        />
      )}
    </div>
  );
}
