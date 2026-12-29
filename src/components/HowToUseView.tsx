import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Download,
  Film,
  Image as ImageIcon,
  Languages,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  Search,
  Sparkles,
  Subtitles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  GUIDE_CATEGORY_LABELS,
  HOW_TO_USE_STEPS,
  LENGTHY_GUIDE_VIDEOS,
  type GuideCategory,
  type GuideStepItem,
  type LengthyGuideVideo,
} from '../data/howToUseGuide';
import {
  VA_GUIDE_CATEGORY_LABELS,
  VA_HOW_TO_USE_STEPS,
  VA_LENGTHY_GUIDE_VIDEOS,
} from '../data/vaHowToUseGuide';
import { SUPPORTED_LANGUAGES, useI18n, type AppLang } from '../lib/i18n';
import { downloadImageFile, type DownloadChapter } from '../lib/mediaDownload';
import { useAiVoice } from '../lib/voiceContext';
import { LiquidSelect } from './LiquidSelect';
import { MediaDownloadModal } from './MediaDownloadModal';
import { VoiceModelPicker } from './VoiceModelPicker';
import type { AppSection } from '../types';

const FARMS_DONE_STORAGE_KEY = 'agriprofit_howto_done_v1';
const VA_DONE_STORAGE_KEY = 'agriprofit_va_howto_done_v1';

const SPEECH_LOCALE_BY_LANG: Record<AppLang, string> = {
  en: 'en-IN',
  ta: 'ta-IN',
  hi: 'hi-IN',
  te: 'te-IN',
  kn: 'kn-IN',
  ml: 'ml-IN',
  bn: 'bn-IN',
  mr: 'mr-IN',
  gu: 'gu-IN',
  pa: 'pa-IN',
  or: 'or-IN',
  as: 'as-IN',
  ur: 'ur-IN',
  mai: 'hi-IN',
  sa: 'sa-IN',
  kok: 'kok-IN',
  ne: 'ne-NP',
  mni: 'bn-IN',
  brx: 'hi-IN',
  doi: 'hi-IN',
  ks: 'ur-IN',
  sd: 'sd-IN',
  sat: 'hi-IN',
};

function loadDoneSet(storageKey: string): Set<string> {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return new Set();
    const arr = JSON.parse(raw) as unknown;
    return Array.isArray(arr) ? new Set(arr.filter((x): x is string => typeof x === 'string')) : new Set();
  } catch {
    return new Set();
  }
}

function saveDoneSet(storageKey: string, done: Set<string>) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(Array.from(done)));
  } catch {
    // Ignore storage quota issues
  }
}

function formatTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, '0')}`;
}

function base64ToUrl(b64: string, mime: string): string {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return URL.createObjectURL(new Blob([bytes], { type: mime || 'audio/wav' }));
}

interface HowToUseViewProps {
  onNavigate: (section: AppSection) => void;
  workspace?: 'farms' | 'value_added';
}

export function HowToUseView({ onNavigate, workspace = 'farms' }: HowToUseViewProps) {
  const isVA = workspace === 'value_added';
  const steps = isVA ? VA_HOW_TO_USE_STEPS : HOW_TO_USE_STEPS;
  const videos = isVA ? VA_LENGTHY_GUIDE_VIDEOS : LENGTHY_GUIDE_VIDEOS;
  const categoryLabels = isVA ? VA_GUIDE_CATEGORY_LABELS : GUIDE_CATEGORY_LABELS;
  const storageKey = isVA ? VA_DONE_STORAGE_KEY : FARMS_DONE_STORAGE_KEY;

  const { lang, setLang } = useI18n();
  const { voice } = useAiVoice();

  const [category, setCategory] = useState<GuideCategory>('all');
  const [search, setSearch] = useState('');
  const [doneIds, setDoneIds] = useState<Set<string>>(() => loadDoneSet(storageKey));
  const [activeStep, setActiveStep] = useState<GuideStepItem | null>(null);
  const [downloadPayload, setDownloadPayload] = useState<{
    title: string;
    coverImage: string;
    chapters: DownloadChapter[];
  } | null>(null);

  useEffect(() => {
    setDoneIds(loadDoneSet(storageKey));
    setCategory('all');
    setSearch('');
    setActiveStep(null);
    setActiveVideo(null);
  }, [storageKey]);

  // Lengthy multi-language dubbed video player state
  const [activeVideo, setActiveVideo] = useState<LengthyGuideVideo | null>(null);
  const [chapterIdx, setChapterIdx] = useState(0);
  const [dubLang, setDubLang] = useState<AppLang>(lang);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [dubLoading, setDubLoading] = useState(false);
  const [speed, setSpeed] = useState<number>(1);
  const [autoAdvance, setAutoAdvance] = useState(true);
  const [chapterElapsed, setChapterElapsed] = useState(0);
  const [translatedNarration, setTranslatedNarration] = useState('');
  const [translatedTitle, setTranslatedTitle] = useState('');

  // Step lightbox AI voice readout
  const [readingStepId, setReadingStepId] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const stepAudioRef = useRef<HTMLAudioElement | null>(null);
  const audioCacheRef = useRef<Map<string, { url: string; text: string; title: string }>>(new Map());
  const textCacheRef = useRef<Map<string, { text: string; title: string }>>(new Map());
  const playTokenRef = useRef(0);

  useEffect(() => {
    setDubLang(lang);
  }, [lang]);

  useEffect(() => {
    const cache = audioCacheRef.current;
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      cache.forEach((entry) => URL.revokeObjectURL(entry.url));
      cache.clear();
    };
  }, []);

  const activeLangMeta =
    SUPPORTED_LANGUAGES.find((l) => l.code === dubLang) ?? SUPPORTED_LANGUAGES[0];

  const filteredSteps = useMemo(() => {
    const q = search.trim().toLowerCase();
    return steps.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.details.some((d) => d.toLowerCase().includes(q))
      );
    });
  }, [steps, category, search]);

  const completedCount = steps.filter((s) => doneIds.has(s.id)).length;
  const progressPct = Math.round((completedCount / Math.max(1, steps.length)) * 100);

  function toggleDone(id: string) {
    setDoneIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      saveDoneSet(storageKey, next);
      return next;
    });
  }

  function stopVideoAudio() {
    playTokenRef.current += 1;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlaying(false);
    setDubLoading(false);
    setChapterElapsed(0);
  }

  function stopStepAudio() {
    if (stepAudioRef.current) {
      stepAudioRef.current.pause();
      stepAudioRef.current.currentTime = 0;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setReadingStepId(null);
  }

  async function translateChapterText(
    title: string,
    narration: string,
    targetLang: AppLang,
  ): Promise<{ title: string; text: string }> {
    const tKey = `${targetLang}::${title}`;
    const cached = textCacheRef.current.get(tKey);
    if (cached) return cached;
    if (targetLang === 'en') return { title, text: narration };

    const targetMeta = SUPPORTED_LANGUAGES.find((l) => l.code === targetLang);
    const langLabel = targetMeta?.label || 'English';

    try {
      const res = await fetch('/api/ask-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language: targetLang,
          activeSection: isVA ? 'va_guide' : 'guide',
          message: `Translate the following app tutorial chapter faithfully and naturally into spoken ${langLabel} (${targetMeta?.nativeName || ''}) using its native script. Return ONLY two lines separated by "|||" with format: TRANSLATED_TITLE ||| TRANSLATED_SPOKEN_NARRATION. No markdown, no bullets.\nTitle: ${title}\nNarration: ${narration}`,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { reply?: string };
        const raw = String(data.reply || '').replace(/[*#_`]+/g, ' ').trim();
        const parts = raw.split('|||');
        if (parts.length >= 2) {
          const out = { title: parts[0].trim(), text: parts.slice(1).join(' ').trim() };
          textCacheRef.current.set(tKey, out);
          return out;
        }
        if (raw.length > 20) {
          const out = { title, text: raw };
          textCacheRef.current.set(tKey, out);
          return out;
        }
      }
    } catch {
      // Fallback cleanly to English narration if network busy
    }
    return { title, text: narration };
  }

  function speakWithBrowser(
    text: string,
    targetLang: AppLang,
    onDone: () => void,
  ) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      onDone();
      return;
    }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const locale = SPEECH_LOCALE_BY_LANG[targetLang] || 'en-IN';
    u.lang = locale;
    u.pitch = voice.fallbackPitch;
    u.rate = speed * voice.fallbackRate;
    const voices = window.speechSynthesis.getVoices();
    const prefix = locale.split('-')[0].toLowerCase();
    const match =
      voices.find((v) => v.lang.toLowerCase() === locale.toLowerCase()) ||
      voices.find((v) => v.lang.toLowerCase().startsWith(prefix));
    if (match) u.voice = match;
    u.onend = onDone;
    u.onerror = onDone;
    window.speechSynthesis.speak(u);
  }

  async function playChapter(video: LengthyGuideVideo, idx: number, targetLang: AppLang) {
    stopVideoAudio();
    const token = playTokenRef.current;
    const ch = video.chapters[idx];
    if (!ch) return;

    setChapterIdx(idx);
    setChapterElapsed(0);
    setDubLoading(true);
    setTranslatedTitle(ch.title);
    setTranslatedNarration(ch.narration);

    const cacheKey = `${video.id}::${ch.id}::${targetLang}::${voice.id}`;
    const advanceNext = () => {
      if (playTokenRef.current !== token) return;
      setIsPlaying(false);
      if (autoAdvance && idx + 1 < video.chapters.length) {
        setTimeout(() => {
          if (playTokenRef.current === token) {
            void playChapter(video, idx + 1, targetLang);
          }
        }, 450);
      }
    };

    try {
      const cachedAudio = audioCacheRef.current.get(cacheKey);
      if (cachedAudio) {
        setTranslatedTitle(cachedAudio.title);
        setTranslatedNarration(cachedAudio.text);
        setDubLoading(false);
        if (isMuted) {
          setIsPlaying(true);
          return;
        }
        const audio = audioRef.current ?? new Audio();
        audioRef.current = audio;
        audio.src = cachedAudio.url;
        audio.playbackRate = speed;
        audio.onended = advanceNext;
        audio.ontimeupdate = () => setChapterElapsed(audio.currentTime || 0);
        setIsPlaying(true);
        await audio.play();
        return;
      }

      const translated = await translateChapterText(ch.title, ch.narration, targetLang);
      if (playTokenRef.current !== token) return;
      setTranslatedTitle(translated.title);
      setTranslatedNarration(translated.text);

      if (isMuted) {
        setDubLoading(false);
        setIsPlaying(true);
        return;
      }

      const ttsRes = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: translated.text.slice(0, 880),
          language: targetLang,
          voice: voice.apiVoice,
          voiceStyle: voice.style,
        }),
      });

      if (playTokenRef.current !== token) return;

      if (ttsRes.ok) {
        const data = (await ttsRes.json()) as { audioBase64?: string; mimeType?: string };
        if (data.audioBase64) {
          const url = base64ToUrl(data.audioBase64, data.mimeType || 'audio/wav');
          audioCacheRef.current.set(cacheKey, {
            url,
            text: translated.text,
            title: translated.title,
          });
          const audio = audioRef.current ?? new Audio();
          audioRef.current = audio;
          audio.src = url;
          audio.playbackRate = speed;
          audio.onended = advanceNext;
          audio.ontimeupdate = () => setChapterElapsed(audio.currentTime || 0);
          setDubLoading(false);
          setIsPlaying(true);
          await audio.play();
          return;
        }
      }

      setDubLoading(false);
      setIsPlaying(true);
      speakWithBrowser(translated.text, targetLang, advanceNext);
    } catch {
      if (playTokenRef.current !== token) return;
      setDubLoading(false);
      setIsPlaying(true);
      speakWithBrowser(ch.narration, targetLang, advanceNext);
    }
  }

  // Smooth silent timer progression when muted or browser TTS active
  useEffect(() => {
    if (!activeVideo || !isPlaying) return;
    const ch = activeVideo.chapters[chapterIdx];
    if (!ch) return;
    const timer = setInterval(() => {
      setChapterElapsed((prev) => {
        if (audioRef.current && !audioRef.current.paused && audioRef.current.currentTime > 0) {
          return audioRef.current.currentTime;
        }
        const next = prev + 0.5 * speed;
        if (isMuted && next >= ch.durationSec) {
          if (autoAdvance && chapterIdx + 1 < activeVideo.chapters.length) {
            void playChapter(activeVideo, chapterIdx + 1, dubLang);
          } else {
            setIsPlaying(false);
          }
          return 0;
        }
        return Math.min(ch.durationSec, next);
      });
    }, 500);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeVideo, isPlaying, chapterIdx, speed, isMuted, autoAdvance, dubLang]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = speed;
    }
  }, [speed]);

  async function readStepAloud(step: GuideStepItem) {
    if (readingStepId === step.id) {
      stopStepAudio();
      return;
    }
    stopStepAudio();
    setReadingStepId(step.id);
    const fullText = `Step ${step.step}: ${step.title}. ${step.summary} ${step.details.join(' ')} Pro tip: ${step.proTip}`;
    try {
      const translated = await translateChapterText(step.title, fullText, dubLang);
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: translated.text.slice(0, 880),
          language: dubLang,
          voice: voice.apiVoice,
          voiceStyle: voice.style,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { audioBase64?: string; mimeType?: string };
        if (data.audioBase64) {
          const url = base64ToUrl(data.audioBase64, data.mimeType || 'audio/wav');
          const audio = stepAudioRef.current ?? new Audio();
          stepAudioRef.current = audio;
          audio.src = url;
          audio.onended = () => setReadingStepId(null);
          audio.onerror = () => setReadingStepId(null);
          await audio.play();
          return;
        }
      }
      speakWithBrowser(translated.text, dubLang, () => setReadingStepId(null));
    } catch {
      speakWithBrowser(fullText, dubLang, () => setReadingStepId(null));
    }
  }

  function openVideoModal(video: LengthyGuideVideo, startChapter = 0) {
    setActiveVideo(video);
    setChapterIdx(startChapter);
    setTranslatedTitle(video.chapters[startChapter].title);
    setTranslatedNarration(video.chapters[startChapter].narration);
    setChapterElapsed(0);
    setIsPlaying(false);
  }

  function closeVideoModal() {
    stopVideoAudio();
    setActiveVideo(null);
  }

  const currentChapter = activeVideo?.chapters[chapterIdx] ?? null;
  const totalVideoSeconds = activeVideo
    ? activeVideo.chapters.reduce((s, c) => s + c.durationSec, 0)
    : 0;
  const priorSeconds = activeVideo
    ? activeVideo.chapters.slice(0, chapterIdx).reduce((s, c) => s + c.durationSec, 0)
    : 0;
  const overallProgressPct =
    totalVideoSeconds > 0
      ? Math.min(100, ((priorSeconds + Math.min(chapterElapsed, currentChapter?.durationSec ?? 0)) / totalVideoSeconds) * 100)
      : 0;

  return (
    <div className="min-w-0 space-y-6">
      {/* Header & Company Launch Onboarding Progress */}
      <section className="glass-panel rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0 space-y-2">
            <p className={`inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider ${isVA ? 'text-amber-700 dark:text-amber-300' : 'text-emerald-700 dark:text-[#34D399]'}`}>
              <BookOpen className="h-4 w-4" />
              {isVA ? 'Value Added Dashboard · App Feature Guide' : 'Agri Farms Dashboard · App Feature Guide'}
            </p>
            <h1 className="font-display text-2xl font-bold text-[#10241B] dark:text-white sm:text-3xl">
              {isVA
                ? `Master All Value Added Features With ${steps.length} Images & ${videos.length} Dubbed Videos`
                : `Master All Agri Farms Features With ${steps.length} Images & ${videos.length} Dubbed Videos`}
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {isVA
                ? `Complete step-by-step tour of the Agri Value Added dashboard (76 products, batch calculator, drying log, FSSAI, PMFME & Private loans). Watch all ${videos.length} lengthy walkthrough videos dubbed in 23 Indian languages.`
                : `Complete step-by-step tour of the Agri Farms dashboard (162 Indian crops, profit simulator, irrigation, materials & Bank/Govt/Private loans). Watch all ${videos.length} lengthy walkthrough videos dubbed in 23 Indian languages.`}
            </p>
          </div>

          <div className="glass-sub grid shrink-0 grid-cols-2 gap-3 rounded-2xl p-3.5 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
            <div className="px-2">
              <p className={`font-mono text-xl font-bold ${isVA ? 'text-amber-700 dark:text-amber-300' : 'text-emerald-700 dark:text-[#34D399]'}`}>{steps.length}</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Sample Images</p>
            </div>
            <div className="px-2">
              <p className="font-mono text-xl font-bold text-amber-600 dark:text-amber-300">{videos.length}</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Lengthy Videos</p>
            </div>
            <div className="px-2">
              <p className="font-mono text-xl font-bold text-sky-600 dark:text-sky-300">23</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Languages</p>
            </div>
            <div className="px-2">
              <p className="font-mono text-xl font-bold text-violet-600 dark:text-violet-300">10</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">AI Voices</p>
            </div>
          </div>
        </div>

        {/* Global Dubbing Language + Voice Picker + Progress Bar */}
        <div className="mt-5 flex flex-col gap-4 border-t border-[#10241B]/10 pt-4 dark:border-white/10 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5">
              <Languages className="h-4 w-4 text-emerald-700 dark:text-[#34D399]" />
              <LiquidSelect
                value={dubLang}
                onChange={(e) => {
                  const next = e.target.value as AppLang;
                  setDubLang(next);
                  setLang(next);
                }}
                aria-label="Choose walkthrough dubbing language (23 languages)"
                data-no-translate="true"
                className="glass-sub h-9 min-w-[170px] rounded-xl px-2.5 text-xs font-semibold text-[#10241B] dark:text-white"
              >
                {SUPPORTED_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.nativeName} ({l.label})
                  </option>
                ))}
              </LiquidSelect>
            </div>
            <VoiceModelPicker compact workspace={workspace} />
          </div>

          <div className="min-w-[200px] space-y-1.5">
            <div className="flex items-center justify-between text-xs font-semibold text-[#10241B] dark:text-slate-200">
              <span>{isVA ? 'Value Added Progress' : 'Agri Farms Progress'}</span>
              <span className={`font-mono ${isVA ? 'text-amber-700 dark:text-amber-300' : 'text-emerald-700 dark:text-[#34D399]'}`}>
                {completedCount}/{steps.length} ({progressPct}%)
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
              <div
                className={`h-full rounded-full transition-all duration-300 ${isVA ? 'bg-gradient-to-r from-amber-500 to-yellow-300' : 'bg-gradient-to-r from-emerald-500 to-lime-400'}`}
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Lengthy Multi-Language Dubbed Walkthrough Videos */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 font-display text-xl font-bold text-[#10241B] dark:text-white">
              <Film className={`h-5 w-5 ${isVA ? 'text-amber-700 dark:text-amber-300' : 'text-emerald-700 dark:text-[#34D399]'}`} />
              {videos.length} Lengthy Multi-Language Dubbed Videos
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Full multi-chapter app walkthroughs · Instant AI voice dubbing in {activeLangMeta.nativeName} ({activeLangMeta.label}) using {voice.name}
            </p>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {videos.map((vid, idx) => (
            <div
              key={vid.id}
              className="glass-panel group flex min-w-0 flex-col overflow-hidden rounded-2xl transition hover:-translate-y-0.5 hover:shadow-xl"
            >
              <button
                type="button"
                onClick={() => openVideoModal(vid)}
                className="relative aspect-video w-full cursor-pointer overflow-hidden bg-slate-950 text-left"
              >
                <img
                  src={vid.coverImage}
                  alt={vid.title}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover opacity-85 transition duration-500 group-hover:scale-105"
                />
                <div className={`absolute inset-0 bg-gradient-to-t ${vid.accentClass} opacity-65 mix-blend-multiply`} />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent" />
                <span className="absolute left-3 top-3 rounded-lg bg-slate-950/75 px-2 py-0.5 font-mono text-[10px] font-bold text-lime-300 backdrop-blur-sm">
                  VIDEO {idx + 1} · {vid.level}
                </span>
                <span className="absolute right-3 top-3 rounded-lg bg-slate-950/75 px-2 py-0.5 font-mono text-[10px] font-bold text-white backdrop-blur-sm">
                  {vid.totalDurationLabel} · {vid.chapters.length} Ch
                </span>
                <span className="absolute inset-0 flex items-center justify-center">
                  <span className="flex h-14 w-14 items-center justify-center rounded-full border border-white/40 bg-emerald-600/90 text-white shadow-2xl transition group-hover:scale-110 dark:bg-[#34D399] dark:text-[#060E0B]">
                    <Play className="ml-0.5 h-6 w-6 fill-current" />
                  </span>
                </span>
              </button>

              <div className="flex flex-1 flex-col justify-between gap-3 p-4">
                <div className="space-y-1.5">
                  <h3 className="font-display text-base font-bold text-[#10241B] dark:text-white">
                    {vid.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {vid.subtitle}
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-[#34D399]">
                    <Volume2 className="h-3.5 w-3.5" />
                    Dub: {activeLangMeta.nativeName}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setDownloadPayload({
                          title: vid.title,
                          coverImage: vid.coverImage,
                          chapters: vid.chapters.map((c) => ({
                            id: c.id,
                            title: c.title,
                            narration: c.narration,
                            image: c.image,
                            bullets: c.bullets,
                            durationSec: c.durationSec,
                          })),
                        })
                      }
                      title="Dub & download video, audio or image"
                      className="glass-sub inline-flex cursor-pointer items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-500/15 dark:text-[#34D399]"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Download
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        openVideoModal(vid, 0);
                        void playChapter(vid, 0, dubLang);
                      }}
                      className="glass-sheen inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-800 dark:bg-[#34D399] dark:text-[#060E0B] dark:hover:bg-[#5ce0b0]"
                    >
                      <Play className="h-3.5 w-3.5" />
                      Watch &amp; Dub
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 30 Step-by-Step Sample Images Gallery */}
      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="flex items-center gap-2 font-display text-xl font-bold text-[#10241B] dark:text-white">
              <ImageIcon className={`h-5 w-5 ${isVA ? 'text-amber-700 dark:text-amber-300' : 'text-emerald-700 dark:text-[#34D399]'}`} />
              {steps.length} Visual Sample Steps
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Tap any card to view fullscreen instructions, listen in {activeLangMeta.nativeName}, or jump directly to that feature.
            </p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Search ${steps.length} steps...`}
              className="glass-sub h-10 w-full rounded-xl pl-9 pr-3 text-xs font-medium text-[#10241B] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/40 dark:text-white"
            />
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap gap-2">
          {(Object.keys(categoryLabels) as GuideCategory[]).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`cursor-pointer rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                category === cat
                  ? 'bg-emerald-700 text-white shadow-sm dark:bg-[#34D399] dark:text-[#060E0B]'
                  : 'glass-sub text-slate-700 hover:bg-white/70 dark:text-slate-200 dark:hover:bg-white/10'
              }`}
            >
              {categoryLabels[cat]}
            </button>
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredSteps.map((step) => {
            const isDone = doneIds.has(step.id);
            return (
              <article
                key={step.id}
                className={`glass-panel flex min-w-0 flex-col overflow-hidden rounded-2xl transition hover:-translate-y-0.5 hover:shadow-lg ${
                  isDone ? 'ring-1 ring-emerald-500/45' : ''
                }`}
              >
                <button
                  type="button"
                  onClick={() => setActiveStep(step)}
                  className="group relative aspect-[16/10] w-full cursor-pointer overflow-hidden bg-slate-950 text-left"
                >
                  <img
                    src={step.image}
                    alt={step.alt}
                    referrerPolicy="no-referrer"
                    className={`h-full w-full transition duration-500 group-hover:scale-105 ${
                      step.isRealScreenshot ? 'object-contain bg-[#061810]' : 'object-cover'
                    }`}
                  />
                  <span className="absolute left-2.5 top-2.5 rounded-lg bg-slate-950/80 px-2 py-0.5 font-mono text-[10px] font-bold text-lime-300 backdrop-blur-sm">
                    STEP {String(step.step).padStart(2, '0')} / {steps.length}
                  </span>
                  {step.isRealScreenshot && (
                    <span className="absolute right-2.5 top-2.5 rounded-lg bg-emerald-600/90 px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur-sm">
                      Real App View
                    </span>
                  )}
                </button>

                <div className="flex flex-1 flex-col justify-between gap-3 p-4">
                  <div className="space-y-1.5">
                    <h3 className="font-display text-sm font-bold text-[#10241B] dark:text-white">
                      {step.title}
                    </h3>
                    <p className="line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {step.summary}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-[#10241B]/10 pt-2.5 dark:border-white/10">
                    <button
                      type="button"
                      onClick={() => toggleDone(step.id)}
                      className={`inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold transition ${
                        isDone
                          ? 'text-emerald-700 dark:text-[#34D399]'
                          : 'text-slate-500 hover:text-[#10241B] dark:text-slate-400 dark:hover:text-white'
                      }`}
                    >
                      {isDone ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Circle className="h-3.5 w-3.5" />}
                      {isDone ? 'Completed' : 'Mark Done'}
                    </button>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void downloadImageFile(step.image, step.title)}
                        title="Save step image to device"
                        className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-slate-600 hover:text-emerald-700 dark:text-slate-300 dark:hover:text-[#34D399]"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveStep(step)}
                        className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-emerald-700 hover:underline dark:text-[#34D399]"
                      >
                        View Guide
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Lengthy Multi-Language Video Player Modal */}
      {activeVideo && currentChapter && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-md sm:p-5"
          role="dialog"
          aria-modal="true"
          onClick={closeVideoModal}
        >
          <div
            className="glass-panel-strong flex max-h-[95vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-white/20 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Top Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-4 py-3 sm:px-5">
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-semibold text-emerald-700 dark:text-[#34D399]">
                  {activeVideo.level} Walkthrough · Chapter {chapterIdx + 1} of {activeVideo.chapters.length} · {activeLangMeta.nativeName}
                </p>
                <h3 className="truncate font-display text-base font-bold text-[#10241B] dark:text-white">
                  {activeVideo.title}
                </h3>
              </div>

              <div className="flex items-center gap-2">
                <LiquidSelect
                  value={dubLang}
                  onChange={(e) => {
                    const next = e.target.value as AppLang;
                    setDubLang(next);
                    setLang(next);
                    void playChapter(activeVideo, chapterIdx, next);
                  }}
                  aria-label="Switch video dubbing language"
                  data-no-translate="true"
                  className="glass-sub h-8 min-w-[140px] rounded-xl px-2 text-xs font-semibold text-[#10241B] dark:text-white"
                >
                  {SUPPORTED_LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.nativeName} ({l.label})
                    </option>
                  ))}
                </LiquidSelect>
                <button
                  type="button"
                  onClick={() =>
                    setDownloadPayload({
                      title: activeVideo.title,
                      coverImage: activeVideo.coverImage,
                      chapters: activeVideo.chapters.map((c) => ({
                        id: c.id,
                        title: c.title,
                        narration: c.narration,
                        image: c.image,
                        bullets: c.bullets,
                        durationSec: c.durationSec,
                      })),
                    })
                  }
                  className="glass-sub inline-flex h-8 cursor-pointer items-center gap-1 rounded-xl px-2.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-500/15 dark:text-[#34D399]"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Download</span>
                </button>
                <button
                  type="button"
                  onClick={closeVideoModal}
                  aria-label="Close video player"
                  className="glass-sub cursor-pointer rounded-lg p-1.5 text-slate-600 hover:text-[#10241B] dark:text-slate-300 dark:hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Body: Visual Stage + Chapter Sidebar */}
            <div className="grid min-h-0 flex-1 overflow-y-auto lg:grid-cols-12">
              <div className="flex min-w-0 flex-col lg:col-span-8">
                {/* 16:9 Narrated Video Stage */}
                <div className="relative aspect-video w-full overflow-hidden bg-slate-950">
                  <img
                    key={currentChapter.id}
                    src={currentChapter.image}
                    alt={currentChapter.alt}
                    referrerPolicy="no-referrer"
                    className={`h-full w-full transition-transform duration-[8000ms] ease-linear ${
                      currentChapter.image.includes('Screenshot_') ? 'object-contain bg-[#061810]' : 'object-cover'
                    } ${isPlaying ? 'scale-105' : 'scale-100'}`}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/92 via-slate-950/35 to-slate-950/45" />

                  {/* On-Screen Chapter Card Overlay */}
                  <div className="absolute left-4 right-4 top-4 flex items-start justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600/90 px-3 py-1 font-mono text-[11px] font-bold text-white shadow-lg">
                      <Sparkles className="h-3 w-3" />
                      CH {chapterIdx + 1}: {translatedTitle || currentChapter.title}
                    </span>
                    <span className="rounded-full bg-slate-950/75 px-2.5 py-1 font-mono text-[11px] font-semibold text-lime-300">
                      {formatTime(chapterElapsed)} / {formatTime(currentChapter.durationSec)}
                    </span>
                  </div>

                  {/* Bullet Highlights inside Video Frame */}
                  <div className="absolute bottom-14 left-4 right-4 hidden space-y-1.5 sm:block">
                    {currentChapter.bullets.map((b) => (
                      <div
                        key={b}
                        className="inline-flex mr-2 items-center gap-1.5 rounded-lg border border-white/15 bg-slate-950/65 px-2.5 py-1 text-[11px] font-medium text-emerald-50 backdrop-blur-sm"
                      >
                        <CheckCircle2 className="h-3 w-3 shrink-0 text-lime-300" />
                        <span>{b}</span>
                      </div>
                    ))}
                  </div>

                  {/* Live Subtitle Caption Strip */}
                  <div className="absolute bottom-0 left-0 right-0 bg-slate-950/88 px-4 py-2 text-center text-xs font-medium leading-snug text-white backdrop-blur-sm">
                    <span className="mr-1.5 inline-flex items-center gap-1 text-[10px] font-bold uppercase text-lime-300">
                      <Subtitles className="h-3 w-3" />
                      {activeLangMeta.nativeName}:
                    </span>
                    {dubLoading
                      ? `Translating & generating ${activeLangMeta.label} narration with ${voice.name}...`
                      : (translatedNarration || currentChapter.narration).slice(0, 185) +
                        ((translatedNarration || currentChapter.narration).length > 185 ? '…' : '')}
                  </div>

                  {/* Center Loader */}
                  {dubLoading && (
                    <div className="absolute inset-0 flex items-center justify-center bg-slate-950/35">
                      <Loader2 className="h-10 w-10 animate-spin text-lime-300" />
                    </div>
                  )}
                </div>

                {/* Overall Video Progress Bar & Transport Controls */}
                <div className="space-y-3 border-b border-white/10 p-4 lg:border-b-0">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/15">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-lime-400 transition-all duration-300"
                      style={{ width: `${overallProgressPct}%` }}
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={chapterIdx === 0}
                        onClick={() => void playChapter(activeVideo, Math.max(0, chapterIdx - 1), dubLang)}
                        aria-label="Previous chapter"
                        className="glass-sub cursor-pointer rounded-lg p-2 disabled:opacity-40"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          if (isPlaying) stopVideoAudio();
                          else void playChapter(activeVideo, chapterIdx, dubLang);
                        }}
                        className="glass-sheen inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-bold text-white dark:bg-[#34D399] dark:text-[#060E0B]"
                      >
                        {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                        {isPlaying ? 'Pause' : 'Play Dubbed'}
                      </button>

                      <button
                        type="button"
                        disabled={chapterIdx >= activeVideo.chapters.length - 1}
                        onClick={() =>
                          void playChapter(
                            activeVideo,
                            Math.min(activeVideo.chapters.length - 1, chapterIdx + 1),
                            dubLang,
                          )
                        }
                        aria-label="Next chapter"
                        className="glass-sub cursor-pointer rounded-lg p-2 disabled:opacity-40"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => void playChapter(activeVideo, 0, dubLang)}
                        title="Restart video"
                        className="glass-sub cursor-pointer rounded-lg p-2"
                      >
                        <RotateCcw className="h-4 w-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setIsMuted((m) => !m)}
                        aria-label={isMuted ? 'Unmute voice' : 'Mute voice'}
                        className="glass-sub cursor-pointer rounded-lg p-2"
                      >
                        {isMuted ? <VolumeX className="h-4 w-4 text-rose-500" /> : <Volume2 className="h-4 w-4 text-emerald-700 dark:text-[#34D399]" />}
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {[0.85, 1, 1.25].map((r) => (
                        <button
                          key={r}
                          type="button"
                          onClick={() => setSpeed(r)}
                          className={`cursor-pointer rounded-lg px-2 py-1 font-mono text-[11px] font-semibold ${
                            speed === r
                              ? 'bg-emerald-700 text-white dark:bg-[#34D399] dark:text-[#060E0B]'
                              : 'glass-sub text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {r}x
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => setAutoAdvance((a) => !a)}
                        className={`cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
                          autoAdvance
                            ? 'bg-emerald-600/20 text-emerald-800 dark:text-[#34D399]'
                            : 'glass-sub text-slate-500'
                        }`}
                      >
                        Auto-Next {autoAdvance ? 'ON' : 'OFF'}
                      </button>
                    </div>
                  </div>

                  {/* Full Script + Direct Action */}
                  <div className="glass-sub rounded-xl p-3 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                    <p>{translatedNarration || currentChapter.narration}</p>
                    {currentChapter.targetSection && (
                      <button
                        type="button"
                        onClick={() => {
                          closeVideoModal();
                          onNavigate(currentChapter.targetSection!);
                        }}
                        className="mt-2 inline-flex cursor-pointer items-center gap-1 text-[11px] font-bold text-emerald-700 hover:underline dark:text-[#34D399]"
                      >
                        Open this section in app
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Chapters List Sidebar */}
              <aside className="flex flex-col border-l border-white/10 p-3 lg:col-span-4">
                <p className="mb-2 px-1 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {activeVideo.chapters.length} Chapters ({activeVideo.totalDurationLabel})
                </p>
                <div className="space-y-1.5 overflow-y-auto pr-1 lg:max-h-[430px]">
                  {activeVideo.chapters.map((ch, idx) => (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => void playChapter(activeVideo, idx, dubLang)}
                      className={`flex w-full cursor-pointer items-center gap-2.5 rounded-xl p-2 text-left transition ${
                        idx === chapterIdx
                          ? 'bg-emerald-700/15 ring-1 ring-emerald-500/45 dark:bg-[#34D399]/15'
                          : 'glass-sub hover:bg-white/60 dark:hover:bg-white/10'
                      }`}
                    >
                      <img
                        src={ch.image}
                        alt={ch.alt}
                        referrerPolicy="no-referrer"
                        className="h-10 w-14 shrink-0 rounded-lg object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-bold text-[#10241B] dark:text-white">
                          {idx + 1}. {ch.title}
                        </p>
                        <p className="font-mono text-[10px] text-slate-500 dark:text-slate-400">
                          {formatTime(ch.durationSec)}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </aside>
            </div>
          </div>
        </div>
      )}

      {/* 30-Step Visual Guide Lightbox Modal */}
      {activeStep && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => {
            stopStepAudio();
            setActiveStep(null);
          }}
        >
          <div
            className="glass-panel-strong max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-white/20 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#10241B]/10 px-5 py-3.5 dark:border-white/10">
              <div className="min-w-0">
                <p className="font-mono text-[11px] font-bold text-emerald-700 dark:text-[#34D399]">
                  STEP {String(activeStep.step).padStart(2, '0')} OF {steps.length} · {categoryLabels[activeStep.category]}
                </p>
                <h3 className="font-display text-lg font-bold text-[#10241B] dark:text-white">
                  {activeStep.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  stopStepAudio();
                  setActiveStep(null);
                }}
                aria-label="Close guide modal"
                className="glass-sub cursor-pointer rounded-lg p-1.5 text-slate-600 dark:text-slate-300"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="max-h-[42vh] w-full overflow-hidden bg-slate-950">
              <img
                src={activeStep.image}
                alt={activeStep.alt}
                referrerPolicy="no-referrer"
                className={`mx-auto max-h-[42vh] w-full ${
                  activeStep.isRealScreenshot ? 'object-contain bg-[#061810]' : 'object-cover'
                }`}
              />
            </div>

            <div className="space-y-4 p-5">
              <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                {activeStep.summary}
              </p>

              <ol className="space-y-2">
                {activeStep.details.map((line, i) => (
                  <li
                    key={line}
                    className="glass-sub flex items-start gap-2.5 rounded-xl px-3.5 py-2.5 text-xs text-[#10241B] dark:text-slate-100"
                  >
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-700 font-mono text-[10px] font-bold text-white dark:bg-[#34D399] dark:text-[#060E0B]">
                      {i + 1}
                    </span>
                    <span className="leading-relaxed">{line}</span>
                  </li>
                ))}
              </ol>

              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-900 dark:text-amber-200">
                <strong>Pro Tip:</strong> {activeStep.proTip}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void readStepAloud(activeStep)}
                    className="glass-sub inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-[#10241B] dark:text-white"
                  >
                    {readingStepId === activeStep.id ? (
                      <VolumeX className="h-4 w-4 text-rose-500" />
                    ) : (
                      <Volume2 className="h-4 w-4 text-emerald-700 dark:text-[#34D399]" />
                    )}
                    {readingStepId === activeStep.id ? 'Stop Audio' : `Listen (${activeLangMeta.nativeName})`}
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleDone(activeStep.id)}
                    className="glass-sub inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-emerald-700 dark:text-[#34D399]"
                  >
                    {doneIds.has(activeStep.id) ? (
                      <CheckCircle2 className="h-4 w-4" />
                    ) : (
                      <Circle className="h-4 w-4" />
                    )}
                    {doneIds.has(activeStep.id) ? 'Completed' : 'Mark Completed'}
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setDownloadPayload({
                        title: `Step ${activeStep.step} - ${activeStep.title}`,
                        coverImage: activeStep.image,
                        chapters: [
                          {
                            id: activeStep.id,
                            title: activeStep.title,
                            narration: `${activeStep.summary} ${activeStep.details.join(' ')} Pro tip: ${activeStep.proTip}`,
                            image: activeStep.image,
                          },
                        ],
                      })
                    }
                    className="glass-sub inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-emerald-700 dark:text-[#34D399]"
                  >
                    <Download className="h-4 w-4" />
                    Dub &amp; Download
                  </button>

                  {activeStep.targetSection && (
                    <button
                      type="button"
                      onClick={() => {
                        stopStepAudio();
                        const dest = activeStep.targetSection!;
                        setActiveStep(null);
                        onNavigate(dest);
                      }}
                      className="glass-sheen inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white dark:bg-[#34D399] dark:text-[#060E0B]"
                    >
                      Try This Feature
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={activeStep.step === 1}
                    onClick={() => {
                      stopStepAudio();
                      const prev = steps.find((s) => s.step === activeStep.step - 1);
                      if (prev) setActiveStep(prev);
                    }}
                    className="glass-sub cursor-pointer rounded-lg p-2 disabled:opacity-40"
                    aria-label="Previous step"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    disabled={activeStep.step === steps.length}
                    onClick={() => {
                      stopStepAudio();
                      const next = steps.find((s) => s.step === activeStep.step + 1);
                      if (next) setActiveStep(next);
                    }}
                    className="glass-sub cursor-pointer rounded-lg p-2 disabled:opacity-40"
                    aria-label="Next step"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {downloadPayload && (
        <MediaDownloadModal
          open={Boolean(downloadPayload)}
          onClose={() => setDownloadPayload(null)}
          title={downloadPayload.title}
          coverImage={downloadPayload.coverImage}
          chapters={downloadPayload.chapters}
          defaultLang={dubLang}
          workspace={workspace}
        />
      )}
    </div>
  );
}
