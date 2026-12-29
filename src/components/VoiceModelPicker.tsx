import { useRef, useState } from 'react';
import { Check, Loader2, Lock, Mic, Play, Square, User } from 'lucide-react';
import { useAiVoice, type AiVoiceModel, type VoiceGender } from '../lib/voiceContext';
import { useI18n } from '../lib/i18n';
import { isFeatureBlocked } from '../lib/subscriptionConfig';
import { LiquidSelect } from './LiquidSelect';

const SAMPLE_BY_LANG: Record<string, string> = {
  en: 'Hello farmer! Welcome to AgriProfit AI. Let us grow smarter and earn more this season.',
  ta: 'வணக்கம் விவசாயி! அக்ரிப்ராஃபிட் ஏஐ உங்களை வரவேற்கிறது. இந்தப் பருவத்தில் அதிக மகசூல் பெறுவோம்.',
  ml: 'നമസ്കാരം കർഷകാ! അഗ്രിപ്രോഫിറ്റ് എഐയിലേക്ക് സ്വാഗതം. നമുക്ക് മികച്ച വിളവും ലാഭവും നേടാം.',
  hi: 'नमस्ते किसान भाई! एग्रीप्रॉफिट एआई में आपका स्वागत है। आइए इस मौसम में बेहतर उपज और लाभ कमाएं।',
};

interface VoiceModelPickerProps {
  compact?: boolean;
  workspace?: 'farms' | 'value_added';
}

export function VoiceModelPicker({ compact = false, workspace = 'farms' }: VoiceModelPickerProps) {
  const isVa = workspace === 'value_added';
  const { voiceId, maleVoices, femaleVoices, setVoiceId } = useAiVoice();
  const { lang } = useI18n();
  const [tab, setTab] = useState<VoiceGender>('female');
  const [testingId, setTestingId] = useState<string | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const visibleList = tab === 'male' ? maleVoices : femaleVoices;

  function stopPreview() {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setPlayingId(null);
  }

  async function testVoice(model: AiVoiceModel) {
    if (isFeatureBlocked('ai_voice_dubbing', workspace)) {
      return;
    }
    if (playingId === model.id) {
      stopPreview();
      return;
    }
    stopPreview();
    setVoiceId(model.id);
    setTestingId(model.id);
    const sampleText = SAMPLE_BY_LANG[lang] || SAMPLE_BY_LANG.en;
    try {
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: sampleText,
          language: lang,
          voice: model.apiVoice,
          voiceStyle: model.style,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { audioBase64?: string; mimeType?: string };
        if (data.audioBase64) {
          const url = `data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`;
          const audio = audioRef.current ?? new Audio();
          audioRef.current = audio;
          audio.src = url;
          audio.onended = () => setPlayingId(null);
          audio.onerror = () => setPlayingId(null);
          setPlayingId(model.id);
          await audio.play();
          return;
        }
      }
      throw new Error('fallback');
    } catch {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        const u = new SpeechSynthesisUtterance(sampleText);
        u.pitch = model.fallbackPitch;
        u.rate = model.fallbackRate;
        u.onend = () => setPlayingId(null);
        u.onerror = () => setPlayingId(null);
        setPlayingId(model.id);
        window.speechSynthesis.speak(u);
      }
    } finally {
      setTestingId(null);
    }
  }

  if (compact) {
    return (
      <div className="glass-sub flex flex-wrap items-center gap-2 rounded-xl p-2">
        <span className="inline-flex items-center gap-1 px-1 text-[11px] font-semibold text-emerald-700 dark:text-[#34D399]">
          <Mic className="h-3.5 w-3.5" />
          Voice:
        </span>
        <LiquidSelect
          value={voiceId}
          onChange={(e) => setVoiceId(e.target.value)}
          aria-label="Select AI Voice Model (5 Male, 5 Female)"
          className="h-8 min-w-[200px] max-w-full rounded-lg bg-white/80 px-2.5 text-xs font-semibold text-[#10241B] focus:outline-none focus:ring-2 focus:ring-emerald-600/40 dark:bg-slate-900/70 dark:text-white"
        >
          <optgroup label="Female Voices (5)">
            {femaleVoices.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name} — {v.tagline}
              </option>
            ))}
          </optgroup>
          <optgroup label="Male Voices (5)">
            {maleVoices.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name} — {v.tagline}
              </option>
            ))}
          </optgroup>
        </LiquidSelect>
      </div>
    );
  }

  return (
    <div className="glass-panel rounded-2xl p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className={`inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider ${isVa ? 'text-amber-700 dark:text-amber-300' : 'text-emerald-700 dark:text-[#34D399]'}`}>
            <Mic className="h-3.5 w-3.5" />
            {isVa ? 'Agri Value Added' : 'Agri Farms'} · 5 Male + 5 Female
            {isFeatureBlocked('ai_voice_dubbing', workspace) && (
              <span className="ml-1 inline-flex items-center gap-1 rounded-full border border-amber-500/35 bg-amber-500/15 px-2 py-0.5 text-[9px] font-bold text-amber-800 dark:text-[#F6D38A]">
                <Lock className="h-2.5 w-2.5" />
                AI Dubbing · Premium
              </span>
            )}
          </p>
          <h2 className="mt-0.5 font-display text-lg font-bold text-[#10241B] dark:text-white">
            {isVa ? 'Value-Added AI Narrator Voice (Saved Separately)' : 'Agri Farms AI Narrator Voice (Saved Separately)'}
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            {isVa
              ? 'Stored exclusively for Agri Value Added — works across Ask AI, Making Videos & FSSAI/PMFME readout.'
              : 'Stored exclusively for Agri Farms — works across Ask AI, Farming Videos & Govt Agri Updates readout.'}
          </p>
        </div>

        <div className="glass-sub inline-flex rounded-xl p-1">
          <button
            type="button"
            onClick={() => setTab('female')}
            className={`cursor-pointer rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
              tab === 'female'
                ? 'bg-emerald-700 text-white dark:bg-[#34D399] dark:text-[#060E0B]'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            Female (5)
          </button>
          <button
            type="button"
            onClick={() => setTab('male')}
            className={`cursor-pointer rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
              tab === 'male'
                ? 'bg-emerald-700 text-white dark:bg-[#34D399] dark:text-[#060E0B]'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            Male (5)
          </button>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {visibleList.map((model) => {
          const active = model.id === voiceId;
          const isTesting = testingId === model.id;
          const isPlaying = playingId === model.id;
          return (
            <div
              key={model.id}
              onClick={() => setVoiceId(model.id)}
              className={`glass-sub glass-hover flex cursor-pointer flex-col justify-between gap-3 rounded-xl border p-3.5 transition ${
                active
                  ? 'border-emerald-600/60 ring-2 ring-emerald-600/30 dark:border-[#34D399]/60 dark:ring-[#34D399]/30'
                  : 'border-transparent'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                      model.gender === 'female'
                        ? 'bg-pink-500/15 text-pink-700 dark:text-pink-300'
                        : 'bg-sky-500/15 text-sky-700 dark:text-sky-300'
                    }`}
                  >
                    <User className="h-4 w-4" />
                  </span>
                  {active && (
                    <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-emerald-700 text-white dark:bg-[#34D399] dark:text-[#060E0B]">
                      <Check className="h-3 w-3" />
                    </span>
                  )}
                </div>
                <p className="mt-2.5 font-display text-sm font-bold text-[#10241B] dark:text-white">
                  {model.name}
                </p>
                <p className="text-[11px] leading-snug text-slate-600 dark:text-slate-300">
                  {model.tagline}
                </p>
                <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-slate-400">
                  {model.gender} · {model.apiVoice}
                </p>
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  void testVoice(model);
                }}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-emerald-700/10 py-1.5 text-[11px] font-semibold text-emerald-800 transition hover:bg-emerald-700/20 dark:bg-[#34D399]/15 dark:text-[#34D399]"
              >
                {isTesting ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : isPlaying ? (
                  <Square className="h-3 w-3 fill-current" />
                ) : (
                  <Play className="h-3 w-3 fill-current" />
                )}
                {isTesting ? 'Loading...' : isPlaying ? 'Stop' : 'Preview Voice'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
