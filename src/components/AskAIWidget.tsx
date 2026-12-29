import { useEffect, useRef, useState } from 'react';
import {
  Crown,
  Languages,
  Loader2,
  Lock,
  MessageSquare,
  Mic,
  PauseCircle,
  RotateCcw,
  Send,
  ShieldAlert,
  Square,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import appLogo from '../assets/images/agriprofit_app_icon_1798438043763.jpg';
import { SUPPORTED_LANGUAGES, useI18n, type AppLang } from '../lib/i18n';
import { useAiVoice } from '../lib/voiceContext';
import { LiquidSelect } from './LiquidSelect';
import {
  PREMIUM_FEATURES_TEMPORARILY_DISABLED,
  isFeatureBlocked,
} from '../lib/subscriptionConfig';
import type { AgriOption, AppSection, PlannerInputs } from '../types';

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
  viaVoice?: boolean;
  lang?: AppLang;
}

interface AskAIWidgetProps {
  catalog: AgriOption[];
  activeSection: AppSection;
  sectionLabel?: string;
  dashboardContext?: string;
  workspace?: 'farms' | 'value_added';
  plannerInputs: PlannerInputs;
  open: boolean;
  onOpenChange: (next: boolean) => void;
  queuedPrompt: string | null;
  onQueuedPromptConsumed: () => void;
  onViewPlans?: () => void;
}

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

const STARTER_BY_LANG: Partial<Record<AppLang, string[]>> = {
  en: [
    'What materials and low-budget sources do I need to start farming on 1 acre?',
    'How to set up a low-budget fruit/veg value-added processing room with PMFME?',
    'Which crops fit my soil, water and budget for the highest ROI?',
    'Give an organic pest-control spray recipe I can make at home cheaply.',
  ],
  ta: [
    '1 ஏக்கரில் விவசாயம் செய்ய என்னென்ன பொருட்கள், குறைந்த செலவில் எங்கே வாங்கலாம்?',
    'குறைந்த பட்ஜெட்டில் Value Added யூனிட் (இடம், மெஷின், PMFME மானியம்) அமைப்பது எப்படி?',
    'என் நிலம், தண்ணீர் மற்றும் பட்ஜெட்டுக்கு அதிக லாபம் தரும் பயிர் எது?',
    'வீட்டிலேயே குறைந்த செலவில் இயற்கை பூச்சி மருந்து தயாரிப்பது எப்படி?',
  ],
  hi: [
    'AgriProfit AI लाभ और ROI की गणना कैसे करता है?',
    'मेरी ज़मीन और बजट के लिए कौन सी फसल सबसे अच्छी है?',
    'Google और Phone OTP लॉगिन कैसे काम करता है?',
    'सब्सिडी और KCC ऋण लैब का उपयोग कैसे करें?',
  ],
  te: [
    'AgriProfit AI లాభం మరియు ROI ను ఎలా లెక్కిస్తుంది?',
    'నా భూమి మరియు బడ్జెట్‌కు ఏ పంట ఉత్తమం?',
    'Google మరియు Phone OTP లాగిన్ ఎలా పనిచేస్తుంది?',
    'సబ్సిడీ & KCC లోన్ ల్యాబ్ ఎలా వాడాలి?',
  ],
  kn: [
    'AgriProfit AI ಲಾಭ ಮತ್ತು ROI ಅನ್ನು ಹೇಗೆ ಲೆಕ್ಕಹಾಕುತ್ತದೆ?',
    'ನನ್ನ ಭೂಮಿ ಮತ್ತು ಬಜೆಟ್‌ಗೆ ಯಾವ ಬೆಳೆ ಸೂಕ್ತ?',
    'Google ಮತ್ತು Phone OTP ಲಾಗಿನ್ ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ?',
    'ಸಬ್ಸಿಡಿ ಮತ್ತು KCC ಸಾಲ ಲ್ಯಾಬ್ ಹೇಗೆ ಬಳಸುವುದು?',
  ],
  ml: [
    'AgriProfit AI ലാഭവും ROI-യും എങ്ങനെ കണക്കാക്കുന്നു?',
    'എന്റെ ഭൂമിക്കും ബജറ്റിനും ഏത് വിളയാണ് മികച്ചത്?',
    'Google, Phone OTP ലോഗിൻ എങ്ങനെ പ്രവർത്തിക്കുന്നു?',
    'സബ്സിഡി & KCC ലോൺ ലാബ് എങ്ങനെ ഉപയോഗിക്കാം?',
  ],
  bn: [
    'AgriProfit AI কীভাবে লাভ ও ROI হিসাব করে?',
    'আমার জমি ও বাজেটের জন্য কোন ফসল সবচেয়ে ভালো?',
    'Google ও Phone OTP লগইন কীভাবে কাজ করে?',
    'ভর্তুকি ও KCC ঋণ ল্যাব কীভাবে ব্যবহার করব?',
  ],
  mr: [
    'AgriProfit AI नफा आणि ROI कसे मोजते?',
    'माझ्या जमिनीसाठी आणि बजेटसाठी कोणते पीक सर्वोत्तम आहे?',
    'Google आणि Phone OTP लॉगिन कसे काम करते?',
    'अनुदान आणि KCC कर्ज लॅब कसे वापरावे?',
  ],
};

interface BrowserSpeechResult {
  transcript: string;
}
interface BrowserSpeechEvent {
  results: ArrayLike<ArrayLike<BrowserSpeechResult>>;
}
interface BrowserSpeechRecognition {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((ev: BrowserSpeechEvent & { resultIndex?: number }) => void) | null;
  onerror: ((ev: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}
type SpeechRecognitionCtor = new () => BrowserSpeechRecognition;

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error('Failed to read recorded audio.'));
    reader.readAsDataURL(blob);
  });
}

type VoiceErrorKey =
  | 'missingKey'
  | 'unsupported'
  | 'micDenied'
  | 'emptyAudio'
  | 'tooLarge'
  | 'noSpeech'
  | 'timeout'
  | 'networkFail'
  | 'serverFail'
  | 'invalidKey'
  | 'quota'
  | 'startFail';

const VOICE_MESSAGES: Record<VoiceErrorKey, { en: string; ta: string; hi: string }> = {
  missingKey: {
    en: 'Voice server is not set up right now. Please type your question below (or use your browser mic if supported).',
    ta: 'குரல் சேவை தற்போது அமைக்கப்படவில்லை. உங்கள் கேள்வியை கீழே தட்டச்சு செய்யவும் (அல்லது பிரவுசர் மைக் ஆதரித்தால் பயன்படுத்தவும்).',
    hi: 'वॉइस सर्वर अभी सेट अप नहीं है। कृपया नीचे अपना प्रश्न टाइप करें (या ब्राउज़र माइक समर्थित हो तो उपयोग करें)।',
  },
  unsupported: {
    en: 'Voice input is not supported in this browser. Please type your question below.',
    ta: 'இந்த பிரவுசரில் குரல் உள்ளீடு ஆதரிக்கப்படவில்லை. உங்கள் கேள்வியை கீழே தட்டச்சு செய்யவும்.',
    hi: 'इस ब्राउज़र में वॉइस इनपुट समर्थित नहीं है। कृपया नीचे अपना प्रश्न टाइप करें।',
  },
  micDenied: {
    en: 'Microphone permission denied. Please allow mic access in browser settings or type your question.',
    ta: 'மைக்ரோஃபோன் அனுமதி மறுக்கப்பட்டது. பிரவுசர் அமைப்பில் அனுமதிக்கவும் அல்லது கேள்வியை தட்டச்சு செய்யவும்.',
    hi: 'माइक्रोफ़ोन अनुमति अस्वीकृत हुई। ब्राउज़र सेटिंग में अनुमति दें या अपना प्रश्न टाइप करें।',
  },
  emptyAudio: {
    en: 'No speech recorded. Tap the mic, speak clearly, then tap Send Voice.',
    ta: 'குரல் பதிவு ஆகவில்லை. மைக்கைத் தொட்டு தெளிவாகப் பேசி பின்னர் அனுப்பவும்.',
    hi: 'कोई आवाज़ रिकॉर्ड नहीं हुई। माइक दबाएँ, स्पष्ट बोलें और फिर भेजें।',
  },
  tooLarge: {
    en: 'Recording is too large. Please keep voice messages under 35 seconds or type your question.',
    ta: 'குரல் பதிவு மிகவும் பெரிதாக உள்ளது. 35 வினாடிகளுக்குள் பேசவும் அல்லது தட்டச்சு செய்யவும்.',
    hi: 'रिकॉर्डिंग बहुत बड़ी है। कृपया 35 सेकंड से कम बोलें या अपना प्रश्न टाइप करें।',
  },
  noSpeech: {
    en: 'Could not hear speech clearly. Please speak closer to the mic or type your question.',
    ta: 'குரல் தெளிவாகக் கேட்கவில்லை. மைக்கின் அருகில் பேசவும் அல்லது தட்டச்சு செய்யவும்.',
    hi: 'आवाज़ स्पष्ट नहीं सुनाई दी। कृपया माइक के पास बोलें या अपना प्रश्न टाइप करें।',
  },
  timeout: {
    en: 'Network is slow and voice upload timed out. Please try again or type your question.',
    ta: 'இணைய வேகம் குறைவாக உள்ளதால் நேரம் முடிந்துவிட்டது. மீண்டும் முயற்சிக்கவும் அல்லது தட்டச்சு செய்யவும்.',
    hi: 'नेटवर्क धीमा है और समय समाप्त हो गया। कृपया दोबारा प्रयास करें या टाइप करें।',
  },
  networkFail: {
    en: 'Unable to connect to voice service right now. Please check internet or type your question.',
    ta: 'இப்போது குரல் சேவையுடன் இணைய முடியவில்லை. இணையத்தைச் சரிபார்க்கவும் அல்லது தட்டச்சு செய்யவும்.',
    hi: 'अभी वॉइस सेवा से कनेक्ट नहीं हो सका। इंटरनेट जांचें या अपना प्रश्न टाइप करें।',
  },
  serverFail: {
    en: 'Voice transcription failed right now. Please try again or type your question below.',
    ta: 'குரலை உரையாக மாற்ற முடியவில்லை. மீண்டும் முயற்சிக்கவும் அல்லது கீழே தட்டச்சு செய்யவும்.',
    hi: 'आवाज़ को टेक्स्ट में नहीं बदला जा सका। कृपया दोबारा प्रयास करें या नीचे टाइप करें।',
  },
  invalidKey: {
    en: 'Voice service key was rejected. Please type your question below for now.',
    ta: 'குரல் சேவை விசை ஏற்றுக்கொள்ளப்படவில்லை. தற்போது கேள்வியை கீழே தட்டச்சு செய்யவும்.',
    hi: 'वॉइस सेवा कुंजी अमान्य है। कृपया अभी नीचे अपना प्रश्न टाइप करें।',
  },
  quota: {
    en: 'Voice transcription limit reached. Please type your question below or try later.',
    ta: 'குரல் சேவை வரம்பு முடிந்துவிட்டது. கீழே தட்டச்சு செய்யவும் அல்லது பிறகு முயற்சிக்கவும்.',
    hi: 'वॉइस सीमा समाप्त हो गई है। कृपया नीचे टाइप करें या बाद में प्रयास करें।',
  },
  startFail: {
    en: 'Could not start microphone on this device. Please type your question below.',
    ta: 'இந்த சாதனத்தில் மைக்ரோஃபோனைத் தொடங்க முடியவில்லை. உங்கள் கேள்வியை கீழே தட்டச்சு செய்யவும்.',
    hi: 'इस डिवाइस पर माइक्रोफ़ोन शुरू नहीं हो सका। कृपया नीचे अपना प्रश्न टाइप करें।',
  },
};

function getVoiceMsg(key: VoiceErrorKey, lang: AppLang): string {
  const entry = VOICE_MESSAGES[key];
  if (lang === 'ta') return entry.ta;
  if (lang === 'hi') return entry.hi;
  return entry.en;
}

const MAX_AUDIO_BLOB_BYTES = 6_000_000;
const TRANSCRIBE_TIMEOUT_MS = 30_000;
const ASK_AI_TIMEOUT_MS = 30_000;

export function AskAIWidget({
  catalog,
  activeSection,
  sectionLabel,
  dashboardContext,
  workspace = 'farms',
  plannerInputs,
  open,
  onOpenChange,
  queuedPrompt,
  onQueuedPromptConsumed,
  onViewPlans,
}: AskAIWidgetProps) {
  const { lang, t } = useI18n();
  const { voiceId, voice, maleVoices, femaleVoices, setVoiceId } = useAiVoice();
  const askAiBlocked = isFeatureBlocked('ask_ai_assistant', workspace);
  const [chatLang, setChatLang] = useState<AppLang>(lang);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'assistant', text: t.aiGreeting, lang },
  ]);

  // Voice input state
  const [recording, setRecording] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [voiceMode, setVoiceMode] = useState<'recorder' | 'speech' | null>(null);
  const [micHelpOpen, setMicHelpOpen] = useState(false);
  const [showMicFix, setShowMicFix] = useState(false);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const speechRecRef = useRef<BrowserSpeechRecognition | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const maxRecordTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const serverTranscribeRef = useRef<boolean | null>(null);
  const uploadAbortRef = useRef<AbortController | null>(null);
  const ttsAudioRef = useRef<HTMLAudioElement | null>(null);
  const [liveTranscript, setLiveTranscript] = useState<string>('');
  const [speakingIdx, setSpeakingIdx] = useState<number | null>(null);

  const activeChatLangMeta =
    SUPPORTED_LANGUAGES.find((m) => m.code === chatLang) ?? SUPPORTED_LANGUAGES[0];

  useEffect(() => {
    setChatLang(lang);
  }, [lang]);

  useEffect(() => {
    if (!open && serverTranscribeRef.current === true) return;
    let active = true;
    fetch('/api/voice-status')
      .then((r) => r.json())
      .then((d: { serverTranscribe?: boolean }) => {
        if (active) serverTranscribeRef.current = Boolean(d.serverTranscribe);
      })
      .catch(() => {
        if (active) serverTranscribeRef.current = false;
      });
    return () => {
      active = false;
    };
  }, [open]);

  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].role === 'assistant') {
        return [{ role: 'assistant', text: t.aiGreeting, lang }];
      }
      return prev;
    });
  }, [t.aiGreeting]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading, transcribing, open]);

  // Cleanup active mic tracks and speech playback when widget closes or unmounts
  useEffect(() => {
    if (!open) {
      if (recording) stopVoiceCapture();
      stopSpeaking();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    return () => {
      clearTimers();
      uploadAbortRef.current?.abort();
      stopSpeaking();
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((tr) => tr.stop());
      }
      try {
        speechRecRef.current?.stop();
      } catch {
        // Ignore stop errors on unmount
      }
    };
  }, []);

  function stopSpeaking() {
    if (ttsAudioRef.current) {
      try {
        ttsAudioRef.current.pause();
        ttsAudioRef.current.src = '';
      } catch {
        // Ignore audio stop errors
      }
      ttsAudioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore cancellation errors
      }
    }
    setSpeakingIdx(null);
  }

  function speakWithBrowserFallback(text: string, targetLang: AppLang) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setSpeakingIdx(null);
      return;
    }
    try {
      const cleaned = text.replace(/[*#_`]+/g, '').trim();
      if (!cleaned) {
        setSpeakingIdx(null);
        return;
      }
      const utter = new SpeechSynthesisUtterance(cleaned);
      utter.lang = SPEECH_LOCALE_BY_LANG[targetLang] || 'en-IN';
      utter.pitch = voice.fallbackPitch;
      utter.rate = voice.fallbackRate;
      utter.onend = () => setSpeakingIdx(null);
      utter.onerror = () => setSpeakingIdx(null);
      window.speechSynthesis.speak(utter);
    } catch {
      setSpeakingIdx(null);
    }
  }

  async function speakText(idx: number, text: string, targetLang: AppLang) {
    stopSpeaking();
    setSpeakingIdx(idx);
    try {
      const r = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text,
          language: targetLang,
          voice: voice.apiVoice,
          voiceStyle: voice.style,
        }),
      });
      if (!r.ok) {
        speakWithBrowserFallback(text, targetLang);
        return;
      }
      const data = (await r.json()) as { audioBase64?: string; mimeType?: string };
      if (!data.audioBase64) {
        speakWithBrowserFallback(text, targetLang);
        return;
      }
      const audio = new Audio(`data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`);
      ttsAudioRef.current = audio;
      audio.onended = () => {
        if (ttsAudioRef.current === audio) ttsAudioRef.current = null;
        setSpeakingIdx(null);
      };
      audio.onerror = () => {
        if (ttsAudioRef.current === audio) ttsAudioRef.current = null;
        speakWithBrowserFallback(text, targetLang);
      };
      await audio.play();
    } catch {
      speakWithBrowserFallback(text, targetLang);
    }
  }

  function toggleSpeakMessage(idx: number, text: string, msgLang?: AppLang) {
    if (speakingIdx === idx) {
      stopSpeaking();
      return;
    }
    void speakText(idx, text, msgLang || chatLang);
  }

  function handleResetChat() {
    stopSpeaking();
    setError(null);
    setVoiceNotice(null);
    setShowMicFix(false);
    setMessages([{ role: 'assistant', text: t.aiGreeting, lang: chatLang }]);
  }

  function clearTimers() {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (maxRecordTimerRef.current) {
      clearTimeout(maxRecordTimerRef.current);
      maxRecordTimerRef.current = null;
    }
  }

  function releaseStream() {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((tr) => tr.stop());
      mediaStreamRef.current = null;
    }
  }

  async function sendQuestion(text: string, viaVoice = false, overrideLang?: AppLang) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const reqLang = overrideLang ?? chatLang;
    setError(null);
    setShowMicFix(false);
    setVoiceNotice(null);
    const nextHistory = [...messages, { role: 'user' as const, text: trimmed, viaVoice, lang: reqLang }];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), ASK_AI_TIMEOUT_MS);
    try {
      const compactHistory = nextHistory.slice(-6).map((m) => ({
        role: m.role,
        text: m.text.slice(0, 500),
      }));
      const compactCatalog = catalog
        .filter((c) => c.active !== false)
        .slice(0, 30)
        .map((c) => c.name);

      const res = await fetch('/api/ask-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          language: reqLang,
          activeSection,
          workspace,
          plannerContext: plannerInputs,
          dashboardContext: dashboardContext || '',
          history: compactHistory,
          catalogNames: compactCatalog,
        }),
        signal: controller.signal,
      });

      const data = (await res.json().catch(() => ({}))) as {
        reply?: string;
        detectedLang?: string;
        error?: string;
      };
      if (!res.ok || !data.reply) {
        if (res.status === 413) {
          throw new Error(
            reqLang === 'ta'
              ? 'உரையாடல் மிகவும் நீளமாக உள்ளது. மேலுள்ள Reset பொத்தானை அழுத்தி மீண்டும் கேட்கவும்.'
              : 'Chat history is too long. Please tap the Reset icon above and try again.',
          );
        }
        if (res.status === 404) {
          throw new Error(
            reqLang === 'ta'
              ? 'Ask AI backend (/api/ask-ai) இன்னும் deploy ஆகவில்லை. Netlify-இல் GitHub main branch-இலிருந்து redeploy செய்யவும்.'
              : 'Ask AI backend (/api/ask-ai) is not deployed yet (404). Redeploy Netlify from GitHub main branch to activate netlify/functions/api.',
          );
        }
        throw new Error(data.error || `Unable to get a reply right now (${res.status}).`);
      }

      const validDetected = SUPPORTED_LANGUAGES.some((l) => l.code === data.detectedLang)
        ? (data.detectedLang as AppLang)
        : reqLang;
      if (validDetected !== chatLang) {
        setChatLang(validDetected);
      }
      const replyIdx = nextHistory.length;
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: data.reply!, lang: validDetected },
      ]);

      // Automatically speak back in the exact reply language when user asked by voice!
      if (viaVoice && autoSpeak) {
        void speakText(replyIdx, data.reply!, validDetected);
      }
    } catch (err) {
      const isAbort = err instanceof Error && err.name === 'AbortError';
      setError(
        isAbort
          ? getVoiceMsg('timeout', reqLang)
          : err instanceof Error
            ? err.message
            : 'Unable to reach Ask AI right now.',
      );
    } finally {
      clearTimeout(timer);
      setLoading(false);
    }
  }

  function startBrowserSpeechFallback(notifyMissingKey = false) {
    const win = window as unknown as {
      SpeechRecognition?: SpeechRecognitionCtor;
      webkitSpeechRecognition?: SpeechRecognitionCtor;
    };
    const Ctor = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!Ctor) {
      setError(getVoiceMsg(notifyMissingKey ? 'missingKey' : 'unsupported', lang));
      return;
    }

    try {
      const rec = new Ctor();
      rec.lang = SPEECH_LOCALE_BY_LANG[chatLang] || 'en-IN';
      rec.interimResults = true;
      rec.maxAlternatives = 1;
      speechRecRef.current = rec;
      setVoiceMode('speech');
      setRecording(true);
      setRecordSeconds(0);
      setLiveTranscript('');
      setError(null);
      setVoiceNotice(notifyMissingKey ? getVoiceMsg('missingKey', lang) : null);

      let latestText = '';
      timerRef.current = setInterval(() => {
        setRecordSeconds((s) => s + 1);
      }, 1000);

      rec.onresult = (ev) => {
        let combined = '';
        for (let i = 0; i < ev.results.length; i += 1) {
          combined += (ev.results[i]?.[0]?.transcript || '') + ' ';
        }
        const cleaned = combined.trim();
        if (cleaned) {
          latestText = cleaned;
          setLiveTranscript(cleaned);
        }
      };

      rec.onerror = (ev) => {
        clearTimers();
        setRecording(false);
        setVoiceMode(null);
        setLiveTranscript('');
        if (ev.error === 'not-allowed' || ev.error === 'permission-denied') {
          setError(getVoiceMsg('micDenied', lang));
          setShowMicFix(true);
          setMicHelpOpen(true);
        } else if (ev.error === 'no-speech') {
          setShowMicFix(false);
          setError(getVoiceMsg('noSpeech', lang));
        } else if (ev.error === 'network') {
          // Browser SpeechRecognition often throws "network" inside iframes/Edge/Brave.
          // Auto-switch to MediaRecorder + server Gemini transcription if available!
          setShowMicFix(false);
          if (serverTranscribeRef.current !== false) {
            void startVoiceCapture(true);
          } else {
            setError(getVoiceMsg('networkFail', lang));
          }
        } else if (ev.error !== 'aborted') {
          setShowMicFix(false);
          setError(getVoiceMsg('serverFail', lang));
        }
      };

      rec.onend = () => {
        clearTimers();
        setRecording(false);
        setVoiceMode(null);
        const finalText = latestText.trim();
        setLiveTranscript('');
        if (finalText) {
          void sendQuestion(finalText, true);
        }
      };

      rec.start();
    } catch {
      clearTimers();
      setRecording(false);
      setVoiceMode(null);
      setLiveTranscript('');
      setError(getVoiceMsg('startFail', lang));
    }
  }

  async function startVoiceCapture(forceServerRecorder = false) {
    if (loading || transcribing) return;
    setError(null);
    setShowMicFix(false);
    setVoiceNotice(null);

    // Re-check /api/voice-status if it previously failed or wasn't confirmed yet
    if (!forceServerRecorder && serverTranscribeRef.current !== true) {
      try {
        const sr = await fetch('/api/voice-status');
        if (sr.ok) {
          const sd = (await sr.json()) as { serverTranscribe?: boolean };
          serverTranscribeRef.current = Boolean(sd.serverTranscribe);
        }
      } catch {
        // Keep current state; proceed to recorder if available
      }
    }

    // Only fall back to browser SpeechRecognition when server key is definitely missing
    if (!forceServerRecorder && serverTranscribeRef.current === false) {
      startBrowserSpeechFallback(true);
      return;
    }

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === 'undefined'
    ) {
      startBrowserSpeechFallback(false);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      const preferredTypes = [
        'audio/webm;codecs=opus',
        'audio/webm',
        'audio/mp4',
        'audio/ogg;codecs=opus',
      ];
      const supportedMime = preferredTypes.find((m) =>
        typeof MediaRecorder.isTypeSupported === 'function' ? MediaRecorder.isTypeSupported(m) : false,
      );

      let recorder: MediaRecorder;
      try {
        recorder = supportedMime
          ? new MediaRecorder(stream, { mimeType: supportedMime, audioBitsPerSecond: 32000 })
          : new MediaRecorder(stream, { audioBitsPerSecond: 32000 });
      } catch {
        recorder = supportedMime
          ? new MediaRecorder(stream, { mimeType: supportedMime })
          : new MediaRecorder(stream);
      }

      audioChunksRef.current = [];
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          audioChunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = async () => {
        clearTimers();
        setRecording(false);
        setVoiceMode(null);
        const mimeType = recorder.mimeType || supportedMime || 'audio/webm';
        const blob = new Blob(audioChunksRef.current, { type: mimeType });
        audioChunksRef.current = [];
        releaseStream();

        if (blob.size < 400) {
          setError(getVoiceMsg('emptyAudio', lang));
          return;
        }
        if (blob.size > MAX_AUDIO_BLOB_BYTES) {
          setError(getVoiceMsg('tooLarge', lang));
          return;
        }

        setTranscribing(true);
        const controller = new AbortController();
        uploadAbortRef.current = controller;
        const timer = setTimeout(() => controller.abort(), TRANSCRIBE_TIMEOUT_MS);

        try {
          const audioBase64 = await blobToBase64(blob);
          const payload = JSON.stringify({
            audioBase64,
            mimeType,
            languageHint: chatLang,
          });

          const postVoice = async () =>
            fetch('/api/transcribe-voice', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: payload,
              signal: controller.signal,
            });

          let res: Response;
          try {
            res = await postVoice();
            // Auto-retry once on transient upstream 502/503/504 hiccup
            if (res.status === 502 || res.status === 504) {
              await new Promise((r) => setTimeout(r, 600));
              res = await postVoice();
            }
          } catch (fetchErr) {
            if (fetchErr instanceof Error && fetchErr.name === 'AbortError') throw fetchErr;
            // Retry once on transient mobile/iframe network drop
            await new Promise((r) => setTimeout(r, 600));
            res = await postVoice();
          }

          const data = (await res.json().catch(() => ({}))) as {
            text?: string;
            detectedLang?: string;
            error?: string;
            code?: string;
          };
          if (!res.ok || !data.text) {
            if (data.code === 'missing_key') {
              serverTranscribeRef.current = false;
              setError(getVoiceMsg('missingKey', chatLang));
              return;
            }
            if (res.status === 413 || data.code === 'too_large') {
              setError(getVoiceMsg('tooLarge', chatLang));
              return;
            }
            if (data.code === 'empty_audio') {
              setError(getVoiceMsg('emptyAudio', chatLang));
              return;
            }
            if (data.code === 'no_speech') {
              setError(getVoiceMsg('noSpeech', chatLang));
              return;
            }
            if (res.status === 504 || data.code === 'timeout') {
              setError(getVoiceMsg('timeout', chatLang));
              return;
            }
            if (data.code === 'invalid_key') {
              setError(getVoiceMsg('invalidKey', chatLang));
              return;
            }
            if (res.status === 429 || data.code === 'quota') {
              setError(getVoiceMsg('quota', chatLang));
              return;
            }
            setError(getVoiceMsg('serverFail', chatLang));
            return;
          }
          const spokenLang = SUPPORTED_LANGUAGES.some((l) => l.code === data.detectedLang)
            ? (data.detectedLang as AppLang)
            : chatLang;
          if (spokenLang !== chatLang) {
            setChatLang(spokenLang);
          }
          setTranscribing(false);
          await sendQuestion(data.text, true, spokenLang);
        } catch (err) {
          const isAbort = err instanceof Error && err.name === 'AbortError';
          setError(getVoiceMsg(isAbort ? 'timeout' : 'networkFail', lang));
        } finally {
          clearTimeout(timer);
          uploadAbortRef.current = null;
          setTranscribing(false);
        }
      };

      recorder.start(250);
      setVoiceMode('recorder');
      setRecording(true);
      setRecordSeconds(0);

      timerRef.current = setInterval(() => {
        setRecordSeconds((s) => s + 1);
      }, 1000);

      // Auto-stop at 35 seconds so payloads stay well under size limits
      maxRecordTimerRef.current = setTimeout(() => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
          mediaRecorderRef.current.stop();
        }
      }, 35000);
    } catch (err) {
      releaseStream();
      const name = (err as { name?: string })?.name || '';
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        setError(getVoiceMsg('micDenied', lang));
        setShowMicFix(true);
        setMicHelpOpen(true);
      } else {
        setShowMicFix(false);
        setError(getVoiceMsg('startFail', lang));
      }
    }
  }

  function stopVoiceCapture() {
    clearTimers();
    if (voiceMode === 'recorder' && mediaRecorderRef.current) {
      if (mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.stop();
      }
      return;
    }
    if (voiceMode === 'speech' && speechRecRef.current) {
      try {
        speechRecRef.current.stop();
      } catch {
        // Ignore stop errors
      }
      setRecording(false);
      setVoiceMode(null);
      return;
    }
    releaseStream();
    setRecording(false);
    setVoiceMode(null);
  }

  useEffect(() => {
    if (queuedPrompt && open) {
      const prompt = queuedPrompt;
      onQueuedPromptConsumed();
      void sendQuestion(prompt);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queuedPrompt, open]);

  const contextualStarters = (() => {
    const label = sectionLabel || activeSection;
    const isTa = chatLang === 'ta';
    if (activeSection === 'loans' || activeSection === 'va_loans') {
      return isTa
        ? [
            `${label}: எந்த அரசு மானியம் + வங்கி கடன் சேர்த்தால் எனக்கு அதிக பலன்?`,
            `குறைந்த வட்டியில் கடன் பெற தேவையான ஆவணங்கள் என்ன?`,
            `EMI மற்றும் 35% மானியம் கணக்கிடுவது எப்படி?`,
          ]
        : [
            `Which Bank + Govt subsidy combo gives the lowest cost in ${label}?`,
            `List required documents and eligibility to avoid loan rejection.`,
            `Explain how to calculate net loan after subsidy in the EMI calculator.`,
          ];
    }
    if (activeSection === 'prices' || activeSection === 'va_prices') {
      return isTa
        ? [
            `இப்போது அதிக விலை கிடைக்கும் பயிர்/பொருள் எது?`,
            `உடனே விற்கலாமா அல்லது சேமித்து விற்கலாமா?`,
            `மண்டி விலையைப் பார்த்து லாபம் அதிகரிப்பது எப்படி?`,
          ]
        : [
            `Which crop or product currently offers the strongest margin?`,
            `Should I sell immediately or store/cure for better price?`,
            `How do I grade produce to earn a higher mandi rate?`,
          ];
    }
    if (activeSection === 'weather' || activeSection === 'va_weather') {
      return isTa
        ? [
            `மழை/ஈரப்பதம் இருக்கும்போது தெளிப்பு அல்லது காயவைத்தல் எப்படிச் செய்வது?`,
            `அடுத்த 7 நாட்களுக்கான விவசாய ஆலோசனை என்ன?`,
          ]
        : [
            `What is the safest spray, irrigation, or drying schedule this week?`,
            `How do I prevent fungal or moisture loss during humid weather?`,
          ];
    }
    if (activeSection === 'govt' || activeSection === 'va_govt') {
      return isTa
        ? [
            `இந்தப் பக்கத்தில் உள்ள அரசுத் திட்டங்களில் எனக்குப் பொருந்துவது எது?`,
            `அரசு மானியம் ஆன்லைனில் விண்ணப்பிக்கும் படிகள் என்ன?`,
          ]
        : [
            `Which government schemes on this page fit my land/unit size?`,
            `Give step-by-step online application instructions.`,
          ];
    }
    if (activeSection === 'videos' || activeSection === 'va_videos' || activeSection === 'guide' || activeSection === 'va_guide') {
      return isTa
        ? [
            `இந்த வீடியோ/வழிகாட்டியைத் தமிழ் அல்லது பிற மொழியில் டப்பிங் செய்து டவுன்லோட் செய்வது எப்படி?`,
            `இந்தப் பக்கத்தில் உள்ள முக்கியப் படிகளைச் சுருக்கமாகச் சொல்லு.`,
          ]
        : [
            `How do I dub and download any video here in my preferred language?`,
            `Summarize the key action steps shown on this page.`,
          ];
    }
    if (activeSection === 'va_packaging' || activeSection === 'value_added') {
      return isTa
        ? [
            `என் பொருளுக்கு சிறந்த பேக்கிங், FSSAI லேபிள் மற்றும் Shelf Life என்ன?`,
            `குறைந்த செலவில் Value Added தயாரிப்பு தொடங்குவது எப்படி?`,
          ]
        : [
            `What barrier pouch, FSSAI label rules, and shelf life fit this product?`,
            `Give a low-budget startup plan for this value-added unit.`,
          ];
    }
    return STARTER_BY_LANG[chatLang] ?? STARTER_BY_LANG[lang] ?? STARTER_BY_LANG.en ?? [];
  })();
  const starters = contextualStarters;
  const mm = String(Math.floor(recordSeconds / 60));
  const ss = String(recordSeconds % 60).padStart(2, '0');

  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-3">
      {open && (
        <section
          aria-label="Ask AI assistant"
          data-no-translate="true"
          className="liquid-popup flex max-h-[78vh] w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl sm:w-[410px]"
        >
          <div className="border-b border-white/15 bg-[#0C1D16]/90 px-4 py-3 text-white backdrop-blur-md">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <img
                  src={appLogo}
                  alt="AgriProfit AI"
                  referrerPolicy="no-referrer"
                  className="h-8 w-8 rounded-lg border border-white/20 object-cover"
                />
                <div>
                  <h2 className="font-display text-sm font-bold leading-tight">{t.askAi}</h2>
                  <p className="text-[11px] text-emerald-100/80">
                    Connected to: <span className="font-semibold text-[#6EE7B7]">{sectionLabel || activeSection}</span> · {activeChatLangMeta.nativeName}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                {messages.length > 1 && (
                  <button
                    type="button"
                    onClick={handleResetChat}
                    aria-label="Reset conversation"
                    title="Reset chat"
                    className="cursor-pointer rounded-lg p-1.5 text-emerald-100/80 transition-colors hover:bg-white/15 hover:text-white"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onOpenChange(false)}
                  aria-label="Close Ask AI"
                  className="cursor-pointer rounded-lg p-1.5 transition-colors hover:bg-white/15"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mt-2.5 flex items-center justify-between gap-2">
              <div className="flex min-w-0 flex-1 items-center gap-1.5">
                <Languages className="h-3.5 w-3.5 shrink-0 text-[#6EE7B7]" />
                <LiquidSelect
                  value={chatLang}
                  onChange={(e) => setChatLang(e.target.value as AppLang)}
                  aria-label="Input and output language (23 languages)"
                  data-no-translate="true"
                  className="h-8 min-w-0 flex-1 rounded-lg border border-white/20 bg-white/10 px-2 text-[11px] font-semibold text-white focus:outline-none"
                >
                  {SUPPORTED_LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.nativeName} ({l.label})
                    </option>
                  ))}
                </LiquidSelect>
              </div>
              <button
                type="button"
                onClick={() => {
                  const next = !autoSpeak;
                  setAutoSpeak(next);
                  if (!next) stopSpeaking();
                }}
                aria-label={autoSpeak ? 'Disable auto voice reply' : 'Enable auto voice reply'}
                title={autoSpeak ? 'Auto voice reply ON' : 'Auto voice reply OFF'}
                className={`inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-lg border px-2 text-[10px] font-semibold transition ${
                  autoSpeak
                    ? 'border-[#34D399]/50 bg-[#34D399]/20 text-[#A7F3D0]'
                    : 'border-white/20 bg-white/5 text-white/65 hover:text-white'
                }`}
              >
                {autoSpeak ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
                <span>{autoSpeak ? 'Voice On' : 'Muted'}</span>
              </button>
            </div>
            <div className="mt-2 flex items-center gap-1.5">
              <Mic className="h-3.5 w-3.5 shrink-0 text-[#6EE7B7]" />
              <LiquidSelect
                value={voiceId}
                onChange={(e) => setVoiceId(e.target.value)}
                aria-label="Choose AI voice model (5 Male, 5 Female)"
                data-no-translate="true"
                className="h-7 min-w-0 flex-1 rounded-lg border border-white/20 bg-white/10 px-2 text-[10px] font-semibold text-white focus:outline-none"
              >
                <optgroup label="Female Voices (5)">
                  {femaleVoices.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name} (Female) — {v.tagline}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Male Voices (5)">
                  {maleVoices.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name} (Male) — {v.tagline}
                    </option>
                  ))}
                </optgroup>
              </LiquidSelect>
            </div>
          </div>

          <div
            ref={scrollRef}
            className="min-h-[250px] flex-1 space-y-3 overflow-y-auto bg-[#F5F6F2] p-4 dark:bg-[#0F1914]"
          >
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[86%] whitespace-pre-wrap rounded-xl px-3.5 py-2.5 text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'glass-ai-bubble font-medium'
                      : 'border border-[#DDE3D8] bg-white/90 text-slate-800 backdrop-blur-md dark:border-white/15 dark:bg-white/10 dark:text-slate-100'
                  }`}
                >
                  {msg.viaVoice && msg.role === 'user' && (
                    <span className="mb-1 flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide opacity-80">
                      <Mic className="h-2.5 w-2.5" /> Voice
                    </span>
                  )}
                  {msg.text}
                  {msg.role === 'assistant' && (
                    <div className="mt-1.5 flex justify-end">
                      <button
                        type="button"
                        onClick={() => toggleSpeakMessage(idx, msg.text, msg.lang)}
                        aria-label={speakingIdx === idx ? 'Stop reading reply' : 'Listen to reply'}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700 transition hover:bg-emerald-500/10 dark:text-[#6EE7B7] dark:hover:bg-white/10"
                      >
                        {speakingIdx === idx ? (
                          <>
                            <Square className="h-2.5 w-2.5 fill-current" /> Stop
                          </>
                        ) : (
                          <>
                            <Volume2 className="h-3 w-3" /> Listen
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {transcribing && (
              <div className="flex justify-end">
                <div className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-50 px-3.5 py-2 text-xs font-medium text-emerald-900 dark:border-[#34D399]/35 dark:bg-emerald-950/50 dark:text-[#6EE7B7]">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Understanding your voice…
                </div>
              </div>
            )}

            {loading && (
              <div className="flex justify-start">
                <div className="rounded-xl border border-[#DDE3D8] bg-white px-3.5 py-2 text-xs text-slate-500 dark:border-[#24382E] dark:bg-[#192921] dark:text-slate-300">
                  Replying in your language…
                </div>
              </div>
            )}

            {voiceNotice && !error && !recording && (
              <div className="liquid-warning-amber rounded-xl px-3 py-2 text-xs text-amber-950 dark:text-[#F6D38A]">
                {voiceNotice}
              </div>
            )}

            {error && (
              <div className="liquid-warning-high flex items-start justify-between gap-2 rounded-xl px-3 py-2 text-xs text-rose-950 dark:text-rose-100">
                <span>{error}</span>
                {showMicFix && (
                  <button
                    type="button"
                    onClick={() => setMicHelpOpen(true)}
                    className="shrink-0 cursor-pointer rounded-md bg-rose-600 px-2 py-0.5 text-[10px] font-bold text-white hover:bg-rose-700"
                  >
                    Fix
                  </button>
                )}
              </div>
            )}

            {messages.length === 1 && !loading && !transcribing && (
              <div className="space-y-1.5 pt-2">
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Quick questions (or tap 🎙️ to speak in any Indian language)
                </p>
                <div className="flex flex-col gap-1.5">
                  {starters.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => void sendQuestion(q)}
                      className="cursor-pointer rounded-lg border border-[#DDE3D8] bg-white px-3 py-2 text-left text-xs font-medium text-slate-700 transition-colors hover:border-emerald-600 dark:border-[#24382E] dark:bg-[#192921] dark:text-slate-200 dark:hover:border-[#34D399]"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {recording && (
            <div className="liquid-warning-high flex flex-col gap-1 border-t border-rose-500/25 px-3.5 py-2 text-xs font-semibold text-rose-900 dark:text-rose-100">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-rose-600 dark:bg-rose-400" />
                  Listening ({mm}:{ss}) — {activeChatLangMeta.nativeName}
                </span>
                <button
                  type="button"
                  onClick={stopVoiceCapture}
                  className="cursor-pointer rounded-md bg-rose-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-rose-700"
                >
                  Send Voice
                </button>
              </div>
              {voiceNotice && (
                <p className="text-[11px] font-normal text-amber-900 dark:text-[#F6D38A]">
                  {voiceNotice}
                </p>
              )}
              {liveTranscript && (
                <p className="truncate text-[11px] font-normal italic opacity-90">
                  “{liveTranscript}”
                </p>
              )}
            </div>
          )}

          {askAiBlocked && (
            <div className="mx-3 mt-3 space-y-2 rounded-xl border border-amber-500/40 bg-amber-500/12 p-3 text-xs text-amber-950 dark:text-[#F6D38A]">
              <div className="flex flex-wrap items-center gap-1.5 font-bold">
                <Lock className="h-3.5 w-3.5 shrink-0" />
                <span>Ask AI is a Premium Feature</span>
                {PREMIUM_FEATURES_TEMPORARILY_DISABLED && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/20 px-2 py-0.5 text-[9px] uppercase text-rose-700 dark:text-rose-300">
                    <PauseCircle className="h-2.5 w-2.5" />
                    Temporarily Disabled
                  </span>
                )}
              </div>
              <p className="text-[11px] leading-relaxed opacity-90">
                Upgrade to <strong>{workspace === 'value_added' ? 'Value Added' : 'Agri Farms'} Premium</strong> to unlock Ask AI chat, voice questions, and 23-language AI dubbing.
              </p>
              {onViewPlans && (
                <button
                  type="button"
                  onClick={() => {
                    onOpenChange(false);
                    onViewPlans();
                  }}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#10241B] px-3 py-1.5 text-[11px] font-bold text-white hover:opacity-90 dark:bg-[#34D399] dark:text-[#060E0B]"
                >
                  <Crown className="h-3.5 w-3.5" />
                  View Plans
                </button>
              )}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (askAiBlocked) return;
              void sendQuestion(input);
            }}
            className="flex items-center gap-2 border-t border-[#DDE3D8] bg-white p-3 dark:border-[#24382E] dark:bg-[#131F19]"
          >
            <input
              type="text"
              maxLength={600}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                askAiBlocked
                  ? 'Locked · Premium Required (Temporarily Disabled)'
                  : recording
                    ? 'Listening… tap stop to send'
                    : t.aiPlaceholder
              }
              disabled={askAiBlocked || recording || transcribing}
              className="h-10 min-w-0 flex-1 rounded-lg border border-[#DDE3D8] bg-[#F5F6F2] px-3 text-sm text-[#13261B] focus:border-emerald-700 focus:outline-none disabled:cursor-not-allowed disabled:opacity-65 dark:border-[#24382E] dark:bg-[#192921] dark:text-white dark:focus:border-[#34D399]"
            />
            <button
              type="button"
              onClick={() => {
                if (askAiBlocked) return;
                if (recording) stopVoiceCapture();
                else void startVoiceCapture();
              }}
              disabled={askAiBlocked || loading || transcribing}
              aria-label={
                askAiBlocked
                  ? 'Ask AI locked (Premium required)'
                  : recording
                    ? 'Stop voice recording and send'
                    : 'Ask by voice in any Indian language'
              }
              title={
                askAiBlocked
                  ? 'Locked · Premium required'
                  : recording
                    ? 'Stop & Send Voice'
                    : 'Speak in any Indian language'
              }
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition disabled:cursor-not-allowed disabled:opacity-50 ${
                recording
                  ? 'animate-pulse cursor-pointer bg-rose-600 text-white shadow-lg shadow-rose-600/35 hover:bg-rose-700'
                  : 'glass-sub cursor-pointer text-emerald-700 hover:bg-emerald-50 dark:text-[#34D399] dark:hover:bg-white/10'
              }`}
            >
              {askAiBlocked ? (
                <Lock className="h-4 w-4 text-amber-600 dark:text-[#F6D38A]" />
              ) : transcribing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : recording ? (
                <Square className="h-3.5 w-3.5 fill-current" />
              ) : (
                <Mic className="h-4 w-4" />
              )}
            </button>
            <button
              type="submit"
              disabled={askAiBlocked || loading || transcribing || recording || !input.trim()}
              aria-label="Send message"
              className="glass-ai-btn glass-sheen flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        onClick={() => onOpenChange(!open)}
        className="glass-ai-btn glass-sheen inline-flex h-11 cursor-pointer items-center gap-2 whitespace-nowrap rounded-2xl px-4 text-sm font-semibold"
      >
        {open ? <X className="h-4 w-4" /> : <MessageSquare className="h-4 w-4" />}
        {t.askAi}
      </button>

      {micHelpOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setMicHelpOpen(false)}
        >
          <div
            className="glass-panel-strong w-full max-w-sm space-y-4 rounded-2xl p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <ShieldAlert className="h-5 w-5 shrink-0 text-amber-600 dark:text-amber-300" />
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-[#34D399]">
                    Voice Permission
                  </p>
                  <h3 className="font-display text-base font-bold text-[#10241B] dark:text-white">
                    Allow Microphone Access
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMicHelpOpen(false)}
                aria-label="Close permission popup"
                className="glass-sub cursor-pointer rounded-lg p-1.5 text-slate-600 hover:text-[#10241B] dark:text-slate-300 dark:hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="liquid-warning-amber rounded-xl p-3 text-xs leading-relaxed text-amber-950 dark:text-[#F6D38A]">
              Microphone access was blocked by your browser or device settings.
            </div>
            <ol className="list-decimal space-y-1.5 pl-5 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
              <li>Click the lock or site-settings icon in your browser address bar.</li>
              <li>Set <strong>Microphone</strong> to <strong>Allow</strong>.</li>
              <li>Tap <strong>Try Again</strong> below to speak in any Indian language.</li>
            </ol>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setMicHelpOpen(false)}
                className="glass-sub cursor-pointer rounded-xl px-3.5 py-2 text-xs font-semibold"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  setMicHelpOpen(false);
                  void startVoiceCapture();
                }}
                className="glass-ai-btn glass-sheen inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
              >
                <Mic className="h-3.5 w-3.5" />
                Try Again
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
