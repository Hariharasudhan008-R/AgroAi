import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Download,
  Film,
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
import heroAerialImg from '../assets/images/hero_farmland_aerial_1798383971207.jpg';
import { SUPPORTED_LANGUAGES, useI18n, type AppLang } from '../lib/i18n';
import { useAiVoice } from '../lib/voiceContext';
import { getYoutubeThumbLite } from '../lib/fetchCache';
import { getVideoEmbedInfo, VIDEO_CATEGORIES } from '../lib/mediaUtils';
import { ALL_REGIONAL_EXTRA_VIDEOS, VIDEO_LEVEL_BY_ID } from '../data/demoVideosCatalog';
import { LiquidSelect } from './LiquidSelect';
import { MediaDownloadModal } from './MediaDownloadModal';
import { VoiceModelPicker } from './VoiceModelPicker';
import { isFeatureBlocked } from '../lib/subscriptionConfig';
import type { DemoMediaItem } from '../types';

interface DemoVideosViewProps {
  items: DemoMediaItem[];
}

/** Ensures zero emails or phone numbers ever appear inside Demo Videos. */
function stripContacts(text: string): string {
  if (!text) return '';
  return text
    .replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, '')
    .replace(/(?:\+?\d[\d\s\-().]{7,}\d)/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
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

const TR_CACHE_PREFIX = 'agriprofit_vid_tr_';
const DUB_SCRIPT_CACHE_PREFIX = 'agriprofit_dub_script_v1_';

function loadVidCache(lang: AppLang): Record<string, string> {
  try {
    const raw = localStorage.getItem(`${TR_CACHE_PREFIX}${lang}`);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, string>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveVidCache(lang: AppLang, cache: Record<string, string>) {
  try {
    localStorage.setItem(`${TR_CACHE_PREFIX}${lang}`, JSON.stringify(cache));
  } catch {
    // Ignore storage quota errors
  }
}

function loadDubScriptCache(lang: AppLang): Record<string, string> {
  try {
    const raw = localStorage.getItem(`${DUB_SCRIPT_CACHE_PREFIX}${lang}`);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, string>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveDubScriptCache(lang: AppLang, cache: Record<string, string>) {
  try {
    localStorage.setItem(`${DUB_SCRIPT_CACHE_PREFIX}${lang}`, JSON.stringify(cache));
  } catch {
    // Ignore storage quota errors
  }
}

function base64ToObjectUrl(base64: string, mimeType: string): string {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: mimeType || 'audio/wav' });
  return URL.createObjectURL(blob);
}

function formatAudioTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

const STARTER_VIDEOS: DemoMediaItem[] = [
  {
    id: 'starter_vid_drip_layout',
    kind: 'video',
    title: 'Drip Irrigation System Layout & How It Works (Jain Irrigation)',
    category: 'Irrigation',
    description: 'Step-by-step 3D layout covering filters, PVC mainlines, and lateral drip emitters for Indian farms.',
    mediaUrl: 'https://www.youtube.com/watch?v=Xej22GsLLQA',
    thumbnailUrl: '',
    featured: true,
    active: true,
  },
  {
    id: 'starter_vid_dd_drip',
    kind: 'video',
    title: 'Gaon Kisan: Drip Irrigation Special (DD Kisan)',
    category: 'Irrigation',
    description: 'Official DD Kisan overview on water-saving micro-irrigation adoption and government support.',
    mediaUrl: 'https://www.youtube.com/watch?v=d3zrWPieQ7E',
    thumbnailUrl: '',
    featured: false,
    active: true,
  },
  {
    id: 'starter_vid_organic_horticulture',
    kind: 'video',
    title: 'Smart Kisan: Horticulture & Organic Farming (DD Kisan)',
    category: 'Organic Farming',
    description: 'Practical organic and horticultural farming guidance to cut chemical input costs and protect soil health.',
    mediaUrl: 'https://www.youtube.com/watch?v=OYr8IPuskGM',
    thumbnailUrl: '',
    featured: true,
    active: true,
  },
  {
    id: 'starter_vid_icar_vermicompost',
    kind: 'video',
    title: 'Vermicomposting Live Method Demo (ICAR–KVK Goa)',
    category: 'Organic Farming',
    description: 'Scientific ICAR–KVK demonstration of vermibed setup, moisture control, and earthworm management.',
    mediaUrl: 'https://www.youtube.com/watch?v=LtEtgtOHa94',
    thumbnailUrl: '',
    featured: false,
    active: true,
  },
  {
    id: 'starter_vid_mushroom_income',
    kind: 'video',
    title: 'Increasing Income with Mushroom Farming (DD Kisan)',
    category: 'Profit Tips',
    description: 'Covers low-space indoor mushroom production steps and marketing strategies for year-round income.',
    mediaUrl: 'https://www.youtube.com/watch?v=ySl2Vm8lhvU',
    thumbnailUrl: '',
    featured: false,
    active: true,
  },
  {
    id: 'starter_vid_mushroom_uv',
    kind: 'video',
    title: 'Agri-Tech: UV Treatment for Mushroom Production (DD Kisan)',
    category: 'Machinery',
    description: 'Modern agri-tech episode demonstrating clean substrate preparation and UV quality systems.',
    mediaUrl: 'https://www.youtube.com/watch?v=cRIPc7kV45s',
    thumbnailUrl: '',
    featured: false,
    active: true,
  },
  {
    id: 'starter_vid_hello_kisan_mushroom',
    kind: 'video',
    title: 'Hello Kisan: Expert Mushroom Farming Guide (DD Kisan)',
    category: 'Crop Guide',
    description: 'Specialist Q&A explaining temperature, humidity, and pest prevention for commercial mushroom units.',
    mediaUrl: 'https://www.youtube.com/watch?v=ynlZobQvlkA',
    thumbnailUrl: '',
    featured: false,
    active: true,
  },
  {
    id: 'starter_vid_soil_testing',
    kind: 'video',
    title: 'Soil Testing Program & Fertility Guide (ICAR / DD Kisan)',
    category: 'Crop Guide',
    description: 'Learn how soil sampling, pH checks, and Soil Health Cards reduce fertilizer waste and raise yields.',
    mediaUrl: 'https://www.youtube.com/watch?v=bEtw1-roHVk',
    thumbnailUrl: '',
    featured: true,
    active: true,
  },
  {
    id: 'starter_vid_beekeeping_dd',
    kind: 'video',
    title: 'Honey Bee Farming & Organic Apiculture (DD Kisan)',
    category: 'Profit Tips',
    description: 'Practical guide on wooden hive setup, seasonal nectar management, and boosting crop pollination.',
    mediaUrl: 'https://www.youtube.com/watch?v=Lqq-6S5QdnE',
    thumbnailUrl: '',
    featured: false,
    active: true,
  },
  {
    id: 'starter_vid_pm_kusum_solar',
    kind: 'video',
    title: 'PM-KUSUM Solar Water Pump Subsidy Guide',
    category: 'Irrigation',
    description: 'How Indian farmers can adopt solar irrigation pumps, reduce diesel costs, and apply cleanly.',
    mediaUrl: 'https://www.youtube.com/watch?v=6COowQzUXlk',
    thumbnailUrl: '',
    featured: false,
    active: true,
  },
  {
    id: 'starter_vid_polyhouse_modern',
    kind: 'video',
    title: 'Protected Polyhouse Farming & Modern Setup (DD Kisan)',
    category: 'Machinery',
    description: 'Essential ventilation, drip fertigation, and temperature control rules for profitable polyhouses.',
    mediaUrl: 'https://www.youtube.com/watch?v=Iz9kAsDPVGI',
    thumbnailUrl: '',
    featured: true,
    active: true,
  },
  {
    id: 'starter_vid_compost_business',
    kind: 'video',
    title: 'Commercial Organic Compost & Farm Business (DD Kisan)',
    category: 'Organic Farming',
    description: 'Real-world farm case study showing 150-bed vermicompost production and sustainable village income.',
    mediaUrl: 'https://www.youtube.com/watch?v=NPv-e_SR7oM',
    thumbnailUrl: '',
    featured: false,
    active: true,
  },
  {
    id: 'starter_vid_goat_farming',
    kind: 'video',
    title: 'Profitable Goat Farming Management Guide (DD Kisan)',
    category: 'Profit Tips',
    description: 'Breed selection, shed hygiene, fodder nutrition, and vaccination schedules for smallholders.',
    mediaUrl: 'https://www.youtube.com/watch?v=TO8YQWIO1eA',
    thumbnailUrl: '',
    featured: false,
    active: true,
  },
  {
    id: 'starter_vid_integrated_subsidy',
    kind: 'video',
    title: 'Integrated Farming Model & Govt Subsidies (DD Kisan)',
    category: 'Profit Tips',
    description: 'Combine crops, dairy, poultry, and horticulture to stabilize year-round smallholder cash flow.',
    mediaUrl: 'https://www.youtube.com/watch?v=gOKbvoLXha4',
    thumbnailUrl: '',
    featured: false,
    active: true,
  },
  {
    id: 'starter_vid_hydroponics',
    kind: 'video',
    title: 'Hydroponics Soilless Farming Demonstration (DD Kisan)',
    category: 'Machinery',
    description: 'Grow high-value greens and vegetables in compact spaces using nutrient-balanced water channels.',
    mediaUrl: 'https://www.youtube.com/watch?v=Yqs3mLQ5DFs',
    thumbnailUrl: '',
    featured: false,
    active: true,
  },
  {
    id: 'starter_vid_kisan_drone',
    kind: 'video',
    title: 'Kisan Drone Smart Spraying & Agri-Tech Benefits',
    category: 'Machinery',
    description: 'Overview of agricultural drone spraying accuracy, water savings, and faster coverage across India.',
    mediaUrl: 'https://www.youtube.com/watch?v=VNks-i1fU34',
    thumbnailUrl: '',
    featured: true,
    active: true,
  },
  {
    id: 'starter_vid_mustard_icar',
    kind: 'video',
    title: 'High-Yield Mustard Cultivation Advisory (DD Kisan)',
    category: 'Crop Guide',
    description: 'ICAR-DRMR scientific guidance on seed selection, sowing windows, and pest care for mustard.',
    mediaUrl: 'https://www.youtube.com/watch?v=4qpfMzmqr_k',
    thumbnailUrl: '',
    featured: false,
    active: true,
  },
  {
    id: 'starter_vid_tnau_drip',
    kind: 'video',
    title: 'Multi-Crop Cultivation with Drip Irrigation (TNAU Trichy)',
    category: 'Irrigation',
    description: 'Tamil Nadu Agricultural University institute demonstration of intercropping paired with drip lines.',
    mediaUrl: 'https://www.youtube.com/watch?v=HD4MgcKQGPE',
    thumbnailUrl: '',
    featured: true,
    active: true,
  },
  // +10 Extra Multi-Language DD Kisan Demo Videos (28 Total)
  {
    id: 'starter_vid_sugarcane_drip',
    kind: 'video',
    title: 'Drip Irrigation in Sugarcane: Higher Sweetness & Water Savings (DD Kisan)',
    category: 'Irrigation',
    description: 'Krishi Darshan guide showing how drip fertigation raises sugarcane sucrose levels while cutting water usage.',
    mediaUrl: 'https://www.youtube.com/watch?v=7YOvdQeDB0Q',
    thumbnailUrl: '',
    featured: true,
    active: true,
  },
  {
    id: 'starter_vid_integrated_nursery',
    kind: 'video',
    title: 'Smart Kisan: Integrated Farming & Vegetable Nursery (DD Kisan)',
    category: 'Crop Guide',
    description: 'How to pair healthy plug-tray nurseries with multi-layer integrated farming for steady returns.',
    mediaUrl: 'https://www.youtube.com/watch?v=W4X_kY66wk8',
    thumbnailUrl: '',
    featured: false,
    active: true,
  },
  {
    id: 'starter_vid_onion_storage',
    kind: 'video',
    title: 'Proper Onion Curing & Post-Harvest Storage (DD Kisan)',
    category: 'Crop Guide',
    description: 'Ventilated storage structure tips that cut rotting losses so farmers can sell when mandi rates rise.',
    mediaUrl: 'https://www.youtube.com/watch?v=wny37_cqTqw',
    thumbnailUrl: '',
    featured: false,
    active: true,
  },
  {
    id: 'starter_vid_fish_aquaculture',
    kind: 'video',
    title: 'Sustainable Modern Fish Farming & Aquaculture (DD Kisan)',
    category: 'Profit Tips',
    description: 'Inspiring smallholder aquaculture case study covering pond aeration, feed schedules, and harvest income.',
    mediaUrl: 'https://www.youtube.com/watch?v=fQv6a0OmXto',
    thumbnailUrl: '',
    featured: true,
    active: true,
  },
  {
    id: 'starter_vid_poultry_returns',
    kind: 'video',
    title: 'Small Effort, Big Income: Profitable Poultry Farming (DD Kisan)',
    category: 'Profit Tips',
    description: 'Step-by-step backyard and commercial poultry unit advice on biosecurity, housing, and feed margins.',
    mediaUrl: 'https://www.youtube.com/watch?v=eRbMv4TL8hw',
    thumbnailUrl: '',
    featured: false,
    active: true,
  },
  {
    id: 'starter_vid_dairy_business',
    kind: 'video',
    title: 'How to Start a Profitable Dairy Business (DD Kisan)',
    category: 'Profit Tips',
    description: 'Complete beginner roadmap for breed choice, green fodder planning, hygiene, and milk marketing.',
    mediaUrl: 'https://www.youtube.com/watch?v=o4WP602Nz80',
    thumbnailUrl: '',
    featured: false,
    active: true,
  },
  {
    id: 'starter_vid_banana_tissue_culture',
    kind: 'video',
    title: 'Tissue Culture Banana Special Cultivation Guide (DD Kisan)',
    category: 'Crop Guide',
    description: 'Covers disease-free planting material, spacing, bunch nutrition, and drip fertigation for high yield.',
    mediaUrl: 'https://www.youtube.com/watch?v=i7VIQ0O1Qt4',
    thumbnailUrl: '',
    featured: true,
    active: true,
  },
  {
    id: 'starter_vid_lakadong_turmeric',
    kind: 'video',
    title: 'Organic Turmeric Farming & Golden Curcumin Success (DD Kisan)',
    category: 'Organic Farming',
    description: 'Real success story of high-curcumin turmeric cultivation, natural drying, and direct value-addition.',
    mediaUrl: 'https://www.youtube.com/watch?v=BLqzJghUWv8',
    thumbnailUrl: '',
    featured: true,
    active: true,
  },
  {
    id: 'starter_vid_millets_guide',
    kind: 'video',
    title: 'Complete Millets (Shri Anna) Cultivation Details (DD Kisan)',
    category: 'Crop Guide',
    description: 'Drought-tolerant millet farming guide covering seed rates, organic nutrition, and rising market demand.',
    mediaUrl: 'https://www.youtube.com/watch?v=JIciYOrxZkE',
    thumbnailUrl: '',
    featured: false,
    active: true,
  },
  {
    id: 'starter_vid_direct_seeded_rice',
    kind: 'video',
    title: 'Record Paddy Yield Using Direct Seeded Rice Method (DD Kisan)',
    category: 'Crop Guide',
    description: 'Progressive farmer demonstration on water-saving paddy sowing, weed control, and bumper grain harvest.',
    mediaUrl: 'https://www.youtube.com/watch?v=wAYBQ4gtUYQ',
    thumbnailUrl: '',
    featured: false,
    active: true,
  },
  // +10 Verified Tamil Farming Videos (38 Total)
  {
    id: 'starter_vid_ta_paddy_drip',
    kind: 'video',
    title: 'தமிழ்: சொட்டு நீர் பாசன முறையில் நெல் சாகுபடி (Drip Irrigation for Paddy)',
    category: 'Irrigation',
    description: 'குறைந்த தண்ணீரில் அதிக நெல் மகசூல் பெறும் நவீன சொட்டு நீர் பாசன முறை விளக்கம்.',
    mediaUrl: 'https://www.youtube.com/watch?v=9cFViO5ubJs',
    thumbnailUrl: '',
    featured: true,
    active: true,
  },
  {
    id: 'starter_vid_ta_turmeric_tnau',
    kind: 'video',
    title: 'தமிழ்: மஞ்சள் சாகுபடியில் உயர் தொழில்நுட்பங்கள் (TNAU TV)',
    category: 'Crop Guide',
    description: 'தமிழ்நாடு வேளாண்மைப் பல்கலைக்கழகத்தின் மஞ்சள் சாகுபடி, உர மேலாண்மை மற்றும் மகசூல் வழிகாட்டி.',
    mediaUrl: 'https://www.youtube.com/watch?v=yP8WCGD2kfg',
    thumbnailUrl: '',
    featured: true,
    active: true,
  },
  {
    id: 'starter_vid_ta_banana_drip',
    kind: 'video',
    title: 'தமிழ்: வாழை சொட்டு நீர் பாசனம் அமைக்கும் முறை (Naveena Vivasayam)',
    category: 'Irrigation',
    description: 'வாழைத் தோட்டத்தில் சொட்டு நீர் குழாய் அமைப்பு, நீர்வளச் சேமிப்பு மற்றும் பயிர் பராமரிப்பு.',
    mediaUrl: 'https://www.youtube.com/watch?v=BqZWvGaDW9k',
    thumbnailUrl: '',
    featured: false,
    active: true,
  },
  {
    id: 'starter_vid_ta_mushroom',
    kind: 'video',
    title: 'தமிழ்: காளான் வளர்ப்பு — தொடக்கம் முதல் அறுவடை வரை (Jp Tamil Tv)',
    category: 'Profit Tips',
    description: 'சிறிய இடத்தில் காளான் வளர்த்து மாதந்தோறும் நிலையான வருமானம் ஈட்டும் முழு செயல்முறை.',
    mediaUrl: 'https://www.youtube.com/watch?v=8JdNjxqZEG8',
    thumbnailUrl: '',
    featured: true,
    active: true,
  },
  {
    id: 'starter_vid_ta_goat_farm',
    kind: 'video',
    title: 'தமிழ்: ஆடு பண்ணை அமைத்து அதிக லாபம் ஈட்டும் முறை (தமிழர் நிலம்)',
    category: 'Profit Tips',
    description: 'சிறிய முதலீட்டில் 5 ஆடுகளில் தொடங்கி லாபகரமான ஆட்டுப் பண்ணை நடத்தும் வழிகாட்டுதல்.',
    mediaUrl: 'https://www.youtube.com/watch?v=Cis01kmwtvY',
    thumbnailUrl: '',
    featured: false,
    active: true,
  },
  {
    id: 'starter_vid_ta_dairy_farm',
    kind: 'video',
    title: 'தமிழ்: மாட்டுப் பண்ணை & பால் தொழில் வருமான வழிகாட்டி (விவசாயம் காப்போம்)',
    category: 'Profit Tips',
    description: 'தீவன மேலாண்மை, பால் உற்பத்தி மற்றும் மாட்டுப் பண்ணை லாபக் கணக்கீடு குறித்த நடைமுறை விளக்கம்.',
    mediaUrl: 'https://www.youtube.com/watch?v=XvGdqY9GfOQ',
    thumbnailUrl: '',
    featured: false,
    active: true,
  },
  {
    id: 'starter_vid_ta_vermicompost',
    kind: 'video',
    title: 'தமிழ்: மண்புழு உரம் தயாரிக்கும் முறை (பல்லுயிர் விவசாயம்)',
    category: 'Organic Farming',
    description: 'வீடு மற்றும் பண்ணைக் கழிவுகளைப் பயன்படுத்தி தரமான இயற்கை மண்புழு உரம் தயாரிக்கும் செயல்முறை.',
    mediaUrl: 'https://www.youtube.com/watch?v=Glj0Hp8SwNc',
    thumbnailUrl: '',
    featured: true,
    active: true,
  },
  {
    id: 'starter_vid_ta_greenhouse_veg',
    kind: 'video',
    title: 'தமிழ்: பசுமைக் குடிலில் காய்கறி சாகுபடி & அதிக லாபம் (Makkal TV)',
    category: 'Machinery',
    description: 'பாதுகாக்கப்பட்ட பசுமைக் குடிலில் உயர் மதிப்பு காய்கறிகளைச் சாகுபடி செய்யும் நவீன தொழில்நுட்பம்.',
    mediaUrl: 'https://www.youtube.com/watch?v=irkx2Xe2dm8',
    thumbnailUrl: '',
    featured: false,
    active: true,
  },
  {
    id: 'starter_vid_ta_beekeeping',
    kind: 'video',
    title: 'தமிழ்: குறைந்த முதலீட்டில் தேனீ வளர்ப்பு தொழில் (Future Nature)',
    category: 'Organic Farming',
    description: 'தேனீ பெட்டி அமைப்பு, பருவகாலப் பராமரிப்பு மற்றும் சுத்தமான தேன் விற்பனை வழிகாட்டி.',
    mediaUrl: 'https://www.youtube.com/watch?v=PQt252ilYdg',
    thumbnailUrl: '',
    featured: false,
    active: true,
  },
  {
    id: 'starter_vid_ta_pmkisan',
    kind: 'video',
    title: 'தமிழ்: PM-KISAN ₹6,000 விவசாய உதவித்தொகை பெறும் முழு விவரம்',
    category: 'Crop Guide',
    description: 'மத்திய அரசின் PM-KISAN திட்டத்தில் விவசாயிகள் எளிதாகப் பதிவு செய்து மானியம் பெறும் வழிமுறைகள்.',
    mediaUrl: 'https://www.youtube.com/watch?v=G_oRI9n-orU',
    thumbnailUrl: '',
    featured: true,
    active: true,
  },
];

export function DemoVideosView({ items }: DemoVideosViewProps) {
  const { lang, setLang, t } = useI18n();
  const { voice } = useAiVoice();
  const [category, setCategory] = useState<string>('All');
  const [search, setSearch] = useState('');
  const [visibleCount, setVisibleCount] = useState(12);
  const [playing, setPlaying] = useState<DemoMediaItem | null>(null);
  const [downloadItem, setDownloadItem] = useState<DemoMediaItem | null>(null);
  const [videoLang, setVideoLang] = useState<AppLang>(lang);
  const [translatedText, setTranslatedText] = useState<{ title?: string; description?: string }>({});
  const [translatingModal, setTranslatingModal] = useState(false);

  // 23-Language AI Voice Dubbing State
  const [dubLoading, setDubLoading] = useState(false);
  const [dubPlaying, setDubPlaying] = useState(false);
  const [dubScript, setDubScript] = useState('');
  const [dubAudioUrl, setDubAudioUrl] = useState('');
  const [dubMode, setDubMode] = useState<'none' | 'gemini-tts' | 'browser-tts'>('none');
  const [dubError, setDubError] = useState('');
  const [dubRate, setDubRate] = useState<number>(1);
  const [dubCurrentTime, setDubCurrentTime] = useState(0);
  const [dubDuration, setDubDuration] = useState(0);

  const serverTrEnabledRef = useRef<boolean | null>(null);
  const dubAudioRef = useRef<HTMLAudioElement | null>(null);
  const dubAudioCacheRef = useRef<Map<string, string>>(new Map());
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const directVideoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    setVideoLang(lang);
  }, [lang]);

  function setOriginalVideoMuted(muted: boolean) {
    try {
      if (iframeRef.current?.contentWindow) {
        iframeRef.current.contentWindow.postMessage(
          JSON.stringify({ event: 'command', func: muted ? 'mute' : 'unMute', args: [] }),
          '*',
        );
      }
      if (directVideoRef.current) {
        directVideoRef.current.muted = muted;
      }
    } catch {
      // Safe no-op for cross-origin restrictions
    }
  }

  function stopAllDubAudio() {
    if (dubAudioRef.current) {
      dubAudioRef.current.pause();
      dubAudioRef.current.currentTime = 0;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setDubPlaying(false);
    setDubCurrentTime(0);
    setOriginalVideoMuted(false);
  }

  // Cleanup audio & object URLs on unmount
  useEffect(() => {
    const cacheMap = dubAudioCacheRef.current;
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      cacheMap.forEach((url) => URL.revokeObjectURL(url));
      cacheMap.clear();
    };
  }, []);

  // Reset dubbing state & load cached script whenever video or language changes
  useEffect(() => {
    stopAllDubAudio();
    setDubError('');
    setDubDuration(0);
    setDubMode('none');
    if (!playing) {
      setDubScript('');
      setDubAudioUrl('');
      setTranslatedText({});
      return;
    }
    const cacheKey = `${playing.id}::${videoLang}::${voice.id}`;
    const cachedScript = loadDubScriptCache(videoLang)[playing.id] || '';
    const cachedAudio = dubAudioCacheRef.current.get(cacheKey) || '';
    setDubScript(cachedScript);
    setDubAudioUrl(cachedAudio);
    if (cachedAudio) setDubMode('gemini-tts');
  }, [playing, videoLang, voice.id]);

  // Translate modal title & description into selected language
  useEffect(() => {
    if (!playing) return;
    if (videoLang === 'en') {
      setTranslatedText({
        title: stripContacts(playing.title),
        description: stripContacts(playing.description),
      });
      setTranslatingModal(false);
      return;
    }

    const cache = loadVidCache(videoLang);
    const cleanTitle = stripContacts(playing.title);
    const cleanDesc = stripContacts(playing.description);
    const cachedTitle = cache[cleanTitle];
    const cachedDesc = cleanDesc ? cache[cleanDesc] : '';
    if (cachedTitle && (!cleanDesc || cachedDesc)) {
      setTranslatedText({ title: cachedTitle, description: cachedDesc });
      setTranslatingModal(false);
      return;
    }

    if (serverTrEnabledRef.current === false) {
      setTranslatedText({ title: cleanTitle, description: cleanDesc });
      setTranslatingModal(false);
      return;
    }

    let active = true;
    setTranslatingModal(true);
    const batch = [cleanTitle, ...(cleanDesc ? [cleanDesc] : [])];
    fetch('/api/translate-batch', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ targetLang: videoLang, texts: batch }),
    })
      .then((r) => r.json())
      .then((data: { translations?: Record<string, string>; serverTranslate?: boolean }) => {
        if (!active) return;
        if (data.serverTranslate === false) {
          serverTrEnabledRef.current = false;
          setTranslatedText({ title: cleanTitle, description: cleanDesc });
          return;
        }
        const tr = data.translations ?? {};
        const nextTitle = stripContacts(tr[cleanTitle] || cleanTitle);
        const nextDesc = cleanDesc ? stripContacts(tr[cleanDesc] || cleanDesc) : '';
        if (tr[cleanTitle]) cache[cleanTitle] = nextTitle;
        if (cleanDesc && tr[cleanDesc]) cache[cleanDesc] = nextDesc;
        saveVidCache(videoLang, cache);
        setTranslatedText({ title: nextTitle, description: nextDesc });
      })
      .catch(() => {
        if (active) setTranslatedText({ title: cleanTitle, description: cleanDesc });
      })
      .finally(() => {
        if (active) setTranslatingModal(false);
      });

    return () => {
      active = false;
    };
  }, [playing, videoLang]);

  // Keep HTMLAudio playbackRate in sync
  useEffect(() => {
    if (dubAudioRef.current) {
      dubAudioRef.current.playbackRate = dubRate;
    }
  }, [dubRate, dubAudioUrl]);

  function speakBrowserFallback(text: string, targetLang: AppLang) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window) || !text.trim()) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    const locale = SPEECH_LOCALE_BY_LANG[targetLang] || 'en-IN';
    utter.lang = locale;
    utter.pitch = voice.fallbackPitch;
    utter.rate = dubRate * voice.fallbackRate;
    const voices = window.speechSynthesis.getVoices();
    const prefix = locale.split('-')[0].toLowerCase();
    const match =
      voices.find((v) => v.lang.toLowerCase() === locale.toLowerCase()) ||
      voices.find((v) => v.lang.toLowerCase().startsWith(prefix));
    if (match) utter.voice = match;
    utter.onend = () => {
      setDubPlaying(false);
      setOriginalVideoMuted(false);
    };
    utter.onerror = () => {
      setDubPlaying(false);
      setOriginalVideoMuted(false);
    };
    setDubMode('browser-tts');
    setDubPlaying(true);
    setOriginalVideoMuted(true);
    window.speechSynthesis.speak(utter);
  }

  async function handleStartOrStopDubbing() {
    if (!playing) return;
    if (dubPlaying) {
      stopAllDubAudio();
      return;
    }
    if (isFeatureBlocked('ai_voice_dubbing', 'farms')) {
      setDubError(
        'AI Dubbing is a Premium feature (currently temporarily disabled). Original-language video playback stays FREE!',
      );
      return;
    }

    const cacheKey = `${playing.id}::${videoLang}::${voice.id}`;
    const cachedAudio = dubAudioCacheRef.current.get(cacheKey);
    const cachedScript = dubScript || loadDubScriptCache(videoLang)[playing.id] || '';

    // Instant replay if audio is already cached for this video + language
    if (cachedAudio) {
      setDubError('');
      setDubMode('gemini-tts');
      setDubAudioUrl(cachedAudio);
      setOriginalVideoMuted(true);
      setTimeout(() => {
        if (dubAudioRef.current) {
          dubAudioRef.current.playbackRate = dubRate;
          dubAudioRef.current
            .play()
            .then(() => setDubPlaying(true))
            .catch(() => {
              if (cachedScript) speakBrowserFallback(cachedScript, videoLang);
            });
        }
      }, 30);
      return;
    }

    setDubLoading(true);
    setDubError('');
    try {
      let nextScript = cachedScript;
      let audioBase64 = '';
      let mimeType = 'audio/wav';

      const dubRes = await fetch('/api/dub-video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: stripContacts(playing.title),
          description: stripContacts(playing.description),
          category: playing.category,
          targetLang: videoLang,
          existingScript: cachedScript || undefined,
          voice: voice.apiVoice,
          voiceStyle: voice.style,
        }),
      });

      if (dubRes.ok) {
        const data = (await dubRes.json()) as {
          script?: string;
          audioBase64?: string;
          mimeType?: string;
        };
        nextScript = (data.script || cachedScript || '').trim();
        audioBase64 = data.audioBase64 || '';
        mimeType = data.mimeType || 'audio/wav';
      } else if (dubRes.status === 404) {
        // Seamless live path using already-active /api/ask-ai + /api/tts endpoints
        if (!nextScript) {
          const langName = activeVideoLangMeta.label;
          const scriptRes = await fetch('/api/ask-ai', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              language: videoLang,
              activeSection: 'videos',
              message: `Create a warm, concise 4-sentence spoken voice-over dubbing narration ONLY in ${langName} (native script, no markdown, no bullets) explaining this farming demo video for farmers: Category: ${playing.category}. Title: ${stripContacts(playing.title)}. Details: ${stripContacts(playing.description)}. Cover what it teaches, basic steps, and one profit or water-saving tip.`,
            }),
          });
          if (scriptRes.ok) {
            const sData = (await scriptRes.json()) as { reply?: string };
            nextScript = stripContacts(String(sData.reply || '').replace(/[*#_`]+/g, ' ').trim());
          }
        }
        if (nextScript) {
          const ttsRes = await fetch('/api/tts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              text: nextScript.slice(0, 880),
              language: videoLang,
              voice: voice.apiVoice,
              voiceStyle: voice.style,
            }),
          });
          if (ttsRes.ok) {
            const tData = (await ttsRes.json()) as { audioBase64?: string; mimeType?: string };
            audioBase64 = tData.audioBase64 || '';
            mimeType = tData.mimeType || 'audio/wav';
          }
        }
      }

      if (nextScript) {
        setDubScript(nextScript);
        const sCache = loadDubScriptCache(videoLang);
        sCache[playing.id] = nextScript;
        saveDubScriptCache(videoLang, sCache);
      }

      if (audioBase64) {
        const objectUrl = base64ToObjectUrl(audioBase64, mimeType);
        dubAudioCacheRef.current.set(cacheKey, objectUrl);
        setDubAudioUrl(objectUrl);
        setDubMode('gemini-tts');
        setOriginalVideoMuted(true);
        setTimeout(() => {
          if (dubAudioRef.current) {
            dubAudioRef.current.src = objectUrl;
            dubAudioRef.current.playbackRate = dubRate;
            dubAudioRef.current
              .play()
              .then(() => setDubPlaying(true))
              .catch(() => {
                if (nextScript) speakBrowserFallback(nextScript, videoLang);
              });
          }
        }, 40);
      } else if (nextScript) {
        speakBrowserFallback(nextScript, videoLang);
      } else {
        const fallbackLine = `${stripContacts(translatedText.title || playing.title)}. ${stripContacts(translatedText.description || playing.description)}`;
        setDubError('Using browser voice for instant playback.');
        speakBrowserFallback(fallbackLine, videoLang);
      }
    } catch {
      const fallbackLine =
        cachedScript ||
        `${stripContacts(translatedText.title || playing.title)}. ${stripContacts(translatedText.description || playing.description)}`;
      setDubError('Network hiccup — switched to browser voice playback.');
      speakBrowserFallback(fallbackLine, videoLang);
    } finally {
      setDubLoading(false);
    }
  }

  function handlePauseResumeDubAudio() {
    const audio = dubAudioRef.current;
    if (dubMode === 'browser-tts') {
      stopAllDubAudio();
      return;
    }
    if (!audio || !dubAudioUrl) return;
    if (dubPlaying) {
      audio.pause();
      setDubPlaying(false);
      setOriginalVideoMuted(false);
    } else {
      setOriginalVideoMuted(true);
      audio
        .play()
        .then(() => setDubPlaying(true))
        .catch(() => setDubPlaying(false));
    }
  }

  function handleReplayDub() {
    if (dubMode === 'gemini-tts' && dubAudioRef.current && dubAudioUrl) {
      dubAudioRef.current.currentTime = 0;
      setOriginalVideoMuted(true);
      dubAudioRef.current
        .play()
        .then(() => setDubPlaying(true))
        .catch(() => setDubPlaying(false));
      return;
    }
    void handleStartOrStopDubbing();
  }

  const activeVideoLangMeta =
    SUPPORTED_LANGUAGES.find((m) => m.code === videoLang) ?? SUPPORTED_LANGUAGES[0];

  const cloudVideos = useMemo(() => items.filter((item) => item.kind === 'video'), [items]);
  const videos = useMemo(() => {
    const base =
      cloudVideos.length >= 75
        ? cloudVideos
        : [
            ...cloudVideos,
            ...STARTER_VIDEOS.filter((s) => !cloudVideos.some((c) => c.id === s.id)),
          ];
    const seen = new Set(base.map((v) => v.id));
    const merged = [...base, ...ALL_REGIONAL_EXTRA_VIDEOS.filter((v) => !seen.has(v.id))];
    return merged.map((v) => ({
      ...v,
      title: stripContacts(v.title),
      description: stripContacts(v.description),
    }));
  }, [cloudVideos]);

  const tamilCount = useMemo(
    () => videos.filter((v) => /[\u0B80-\u0BFF]/.test(`${v.title} ${v.description}`)).length,
    [videos],
  );
  const malayalamCount = useMemo(
    () => videos.filter((v) => /[\u0D00-\u0D7F]/.test(`${v.title} ${v.description}`)).length,
    [videos],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return videos.filter((v) => {
      if (category === 'Tamil') {
        if (!/[\u0B80-\u0BFF]/.test(`${v.title} ${v.description}`)) return false;
      } else if (category === 'Malayalam') {
        if (!/[\u0D00-\u0D7F]/.test(`${v.title} ${v.description}`)) return false;
      } else if (category !== 'All' && v.category !== category) {
        return false;
      }
      if (q && !`${v.title} ${v.category} ${v.description}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [videos, category, search]);

  const playingEmbed = playing ? getVideoEmbedInfo(playing.mediaUrl, videoLang) : null;
  const activeModalTitle = stripContacts(translatedText.title || playing?.title || '');
  const activeModalDesc = stripContacts(translatedText.description || playing?.description || '');

  return (
    <section className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-1 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-[#34D399]">
            <Languages className="h-3.5 w-3.5" />
            23 Indian Languages · {videos.length} Farming Demo Videos
          </p>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#10241B] dark:text-white md:text-3xl">
            {t.videosTitle}
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
            {t.videosSubtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2">
            <Subtitles className="h-4 w-4 text-emerald-700 dark:text-[#34D399]" />
            <LiquidSelect
              value={videoLang}
              onChange={(e) => {
                const next = e.target.value as AppLang;
                setVideoLang(next);
                setLang(next);
              }}
              aria-label="Choose video language (23 languages)"
              data-no-translate="true"
              className="glass-sub h-10 min-w-[175px] rounded-xl px-3 text-xs font-semibold text-[#10241B] dark:text-white"
            >
              {SUPPORTED_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.nativeName} ({l.label})
                </option>
              ))}
            </LiquidSelect>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="glass-panel flex flex-col gap-3 rounded-2xl p-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {['All', 'Tamil', 'Malayalam', ...VIDEO_CATEGORIES].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setCategory(cat);
                setVisibleCount(12);
              }}
              className={`cursor-pointer whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                category === cat
                  ? 'bg-[#10241B] text-white dark:bg-[#34D399] dark:text-[#060E0B]'
                  : 'glass-sub text-slate-700 hover:bg-white/60 dark:text-slate-200 dark:hover:bg-white/10'
              }`}
            >
              {cat === 'All'
                ? `All (${videos.length})`
                : cat === 'Tamil'
                  ? `தமிழ் (${tamilCount})`
                  : cat === 'Malayalam'
                    ? `മലയാളം (${malayalamCount})`
                    : cat}
            </button>
          ))}
        </div>

        <label className="glass-sub flex h-10 w-full items-center gap-2 rounded-xl px-3 md:w-64">
          <Search className="h-4 w-4 shrink-0 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setVisibleCount(12);
            }}
            placeholder="Search demo videos..."
            className="w-full bg-transparent text-xs text-[#10241B] placeholder:text-slate-400 focus:outline-none dark:text-white"
          />
        </label>
      </div>

      {/* Video Grid */}
      {filtered.length === 0 ? (
        <div className="glass-panel flex flex-col items-center justify-center gap-3 rounded-2xl p-12 text-center">
          <div className="glass-sub flex h-14 w-14 items-center justify-center rounded-2xl text-emerald-700 dark:text-[#34D399]">
            <Film className="h-6 w-6" />
          </div>
          <h2 className="font-display text-lg font-bold text-[#10241B] dark:text-white">
            {videos.length === 0 ? 'No demo videos uploaded yet' : 'No matching videos found'}
          </h2>
          <p className="max-w-md text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            Demo farming videos will appear right here.
          </p>
        </div>
      ) : (
        <>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filtered.slice(0, visibleCount).map((video) => {
            const info = getVideoEmbedInfo(video.mediaUrl, videoLang);
            const thumb = video.thumbnailUrl || getYoutubeThumbLite(video.mediaUrl) || info.youtubeThumb || heroAerialImg;
            return (
              <article
                key={video.id}
                className="glass-panel cv-card glass-hover group flex flex-col overflow-hidden rounded-2xl"
              >
                <button
                  type="button"
                  onClick={() => setPlaying(video)}
                  className="relative aspect-video w-full cursor-pointer overflow-hidden bg-slate-950 text-left"
                >
                  <img
                    src={thumb}
                    alt={video.title}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-slate-950/35 transition group-hover:bg-slate-950/20">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/90 text-[#10241B] shadow-xl backdrop-blur-sm transition group-hover:scale-110">
                      <Play className="ml-0.5 h-5 w-5 fill-current" />
                    </span>
                  </div>
                  <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-slate-950/75 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-200 backdrop-blur-sm">
                    <Sparkles className="h-3 w-3" />
                    AI Dub · 23 Langs
                  </span>
                  {video.featured && (
                    <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-amber-500/90 px-2.5 py-0.5 text-[10px] font-bold text-slate-950">
                      <Sparkles className="h-3 w-3" />
                      Featured
                    </span>
                  )}
                </button>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <p className="text-[11px] font-semibold text-emerald-700 dark:text-[#34D399]">
                        {video.category} · AI Dub (23 Langs)
                      </p>
                      {VIDEO_LEVEL_BY_ID[video.id] && (
                        <span className="rounded-md bg-slate-900/8 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-700 dark:bg-white/10 dark:text-slate-200">
                          {VIDEO_LEVEL_BY_ID[video.id]}
                        </span>
                      )}
                    </div>
                    <h2 className="mt-1.5 font-display text-base font-bold text-[#10241B] dark:text-white">
                      {video.title}
                    </h2>
                    {video.description && (
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                        {video.description}
                      </p>
                    )}
                  </div>

                  <div className="mt-4 flex gap-2">
                    <button
                      type="button"
                      onClick={() => setPlaying(video)}
                      className="glass-sub glass-sheen inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold text-[#10241B] dark:text-white"
                    >
                      <Volume2 className="h-3.5 w-3.5 text-emerald-700 dark:text-[#34D399]" />
                      Watch &amp; Dub
                    </button>
                    <button
                      type="button"
                      onClick={() => setDownloadItem(video)}
                      title="Download dubbed video, audio or image"
                      className="glass-sub inline-flex cursor-pointer items-center justify-center gap-1 rounded-xl px-3 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-500/15 dark:text-[#34D399]"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Download
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
        {visibleCount < filtered.length && (
          <div className="flex justify-center pt-2">
            <button
              type="button"
              onClick={() => setVisibleCount((prev) => prev + 12)}
              className="glass-panel glass-sheen cursor-pointer rounded-xl px-5 py-2.5 text-xs font-bold text-[#10241B] transition hover:-translate-y-0.5 dark:text-white"
            >
              Load More Videos ({filtered.length - visibleCount} remaining)
            </button>
          </div>
        )}
        </>
      )}

      {/* Multi-Language Liquid Glass Video Player + 23-Language AI Voice Dubbing Studio */}
      {playing && playingEmbed && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setPlaying(null)}
        >
          <div
            className="glass-panel-strong max-h-[94vh] w-full max-w-4xl overflow-y-auto rounded-2xl shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#10241B]/10 px-5 py-4 dark:border-white/10">
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-semibold text-emerald-700 dark:text-[#34D399]">
                  {playing.category}
                  {VIDEO_LEVEL_BY_ID[playing.id] ? ` · ${VIDEO_LEVEL_BY_ID[playing.id]}` : ''} ·{' '}
                  {activeVideoLangMeta.nativeName} AI Dub
                </p>
                <h3 className="flex items-center gap-2 font-display text-lg font-bold text-[#10241B] dark:text-white">
                  {activeModalTitle}
                  {translatingModal && <Loader2 className="h-4 w-4 shrink-0 animate-spin opacity-70" />}
                </h3>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <LiquidSelect
                  value={videoLang}
                  onChange={(e) => {
                    const next = e.target.value as AppLang;
                    setVideoLang(next);
                    setLang(next);
                  }}
                  aria-label="Choose AI voice dubbing language (23 languages)"
                  data-no-translate="true"
                  className="glass-sub h-9 min-w-[165px] rounded-xl px-2.5 text-xs font-semibold text-[#10241B] dark:text-white"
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
                  onClick={() => void handleStartOrStopDubbing()}
                  className={`glass-sheen inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold shadow-sm transition disabled:opacity-60 ${
                    dubPlaying
                      ? 'bg-rose-600 text-white hover:bg-rose-700'
                      : 'bg-emerald-700 text-white hover:bg-emerald-800 dark:bg-[#34D399] dark:text-[#060E0B] dark:hover:bg-[#5ce0b0]'
                  }`}
                >
                  {dubLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : dubPlaying ? (
                    <VolumeX className="h-4 w-4" />
                  ) : (
                    <Volume2 className="h-4 w-4" />
                  )}
                  <span>
                    {dubLoading
                      ? 'Dubbing...'
                      : dubPlaying
                        ? 'Stop Dub'
                        : `AI Voice Dub (${activeVideoLangMeta.nativeName})`}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setDownloadItem(playing)}
                  className="glass-sub inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl px-3 text-xs font-semibold text-emerald-700 hover:bg-emerald-500/15 dark:text-[#34D399]"
                >
                  <Download className="h-4 w-4" />
                  <span>Download</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPlaying(null)}
                  aria-label="Close video player"
                  className="glass-sub cursor-pointer rounded-lg p-1.5 text-slate-500 hover:text-[#10241B] dark:text-slate-300 dark:hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="aspect-video w-full bg-black">
              {playingEmbed.mode === 'youtube' || playingEmbed.mode === 'vimeo' ? (
                <iframe
                  ref={iframeRef}
                  key={`${playing.id}-${videoLang}`}
                  src={playingEmbed.src}
                  title={activeModalTitle}
                  className="h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : playingEmbed.mode === 'direct' ? (
                <video
                  ref={directVideoRef}
                  src={playingEmbed.src}
                  controls
                  autoPlay
                  className="h-full w-full object-contain"
                />
              ) : (
                <div className="flex h-full items-center justify-center p-6 text-sm text-rose-300">
                  Video link is invalid or unsupported.
                </div>
              )}
            </div>

            {/* Hidden HTML Audio element for Gemini TTS Dubbing Playback */}
            <audio
              ref={dubAudioRef}
              src={dubAudioUrl || undefined}
              onLoadedMetadata={(e) => setDubDuration(e.currentTarget.duration || 0)}
              onTimeUpdate={(e) => setDubCurrentTime(e.currentTarget.currentTime || 0)}
              onEnded={() => {
                setDubPlaying(false);
                setOriginalVideoMuted(false);
              }}
              className="hidden"
            />

            {/* Live AI Voice Dubbing Control Strip & Script Panel */}
            <div className="space-y-3 px-5 py-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <VoiceModelPicker compact />
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Active voice: <strong className="text-emerald-700 dark:text-[#34D399]">{voice.name}</strong> ({voice.gender === 'male' ? 'Male' : 'Female'})
                </span>
              </div>
              {(dubAudioUrl || dubMode === 'browser-tts' || dubLoading || dubScript) && (
                <div className="glass-sub space-y-2.5 rounded-2xl border border-emerald-500/25 p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-600/15 text-emerald-700 dark:bg-[#34D399]/15 dark:text-[#34D399]">
                        <Sparkles className="h-3.5 w-3.5" />
                      </span>
                      <div>
                        <p className="text-xs font-bold text-[#10241B] dark:text-white">
                          AI Voice Dubbing · {activeVideoLangMeta.nativeName} ({activeVideoLangMeta.label})
                        </p>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400">
                          {dubLoading
                            ? `Translating & generating natural ${activeVideoLangMeta.label} voice...`
                            : dubMode === 'gemini-tts'
                              ? 'AI Voice Dub ready · original video mutes automatically while dub plays'
                              : dubMode === 'browser-tts'
                                ? `Browser Voice active in ${activeVideoLangMeta.label}`
                                : 'Script ready — tap AI Voice Dub to listen'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {[0.85, 1, 1.2].map((r) => (
                        <button
                          key={r}
                          type="button"
                          onClick={() => setDubRate(r)}
                          className={`cursor-pointer rounded-lg px-2 py-1 font-mono text-[10px] font-semibold transition ${
                            dubRate === r
                              ? 'bg-emerald-700 text-white dark:bg-[#34D399] dark:text-[#060E0B]'
                              : 'bg-black/5 text-slate-600 dark:bg-white/10 dark:text-slate-300'
                          }`}
                        >
                          {r}x
                        </button>
                      ))}
                      {dubAudioUrl && (
                        <>
                          <button
                            type="button"
                            onClick={handlePauseResumeDubAudio}
                            aria-label={dubPlaying ? 'Pause dubbing' : 'Play dubbing'}
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-emerald-700 text-white dark:bg-[#34D399] dark:text-[#060E0B]"
                          >
                            {dubPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                          </button>
                          <button
                            type="button"
                            onClick={handleReplayDub}
                            aria-label="Replay dubbing"
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-black/5 text-[#10241B] dark:bg-white/10 dark:text-white"
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  {dubAudioUrl && dubDuration > 0 && (
                    <div className="flex items-center gap-2.5">
                      <span className="w-9 font-mono text-[10px] tabular-nums text-slate-500 dark:text-slate-400">
                        {formatAudioTime(dubCurrentTime)}
                      </span>
                      <input
                        type="range"
                        min={0}
                        max={dubDuration}
                        step={0.1}
                        value={Math.min(dubCurrentTime, dubDuration)}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          if (dubAudioRef.current) dubAudioRef.current.currentTime = val;
                          setDubCurrentTime(val);
                        }}
                        aria-label="Dubbing progress"
                        className="h-1.5 flex-1 cursor-pointer accent-emerald-600 dark:accent-[#34D399]"
                      />
                      <span className="w-9 text-right font-mono text-[10px] tabular-nums text-slate-500 dark:text-slate-400">
                        {formatAudioTime(dubDuration)}
                      </span>
                    </div>
                  )}

                  {dubError && (
                    <p className="text-[11px] font-medium text-amber-700 dark:text-[#F6D38A]">
                      {dubError}
                    </p>
                  )}

                  {dubScript && (
                    <p className="rounded-xl bg-black/5 px-3 py-2.5 text-xs leading-relaxed text-[#10241B] dark:bg-white/5 dark:text-slate-100">
                      {dubScript}
                    </p>
                  )}
                </div>
              )}

              {activeModalDesc && (
                <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                  {activeModalDesc}
                </p>
              )}
              <div className="glass-sub flex flex-wrap items-center gap-2 rounded-xl px-3 py-2 text-[11px] text-slate-600 dark:text-slate-300">
                <Subtitles className="h-3.5 w-3.5 shrink-0 text-emerald-700 dark:text-[#34D399]" />
                <span>
                  Choose any of the <strong>23 Indian languages</strong> above and tap <strong>AI Voice Dub</strong> to hear live voice narration in <strong>{activeVideoLangMeta.nativeName} ({activeVideoLangMeta.label})</strong>. You can also turn on YouTube <strong>CC → Auto-translate</strong> for real-time captions.
                </span>
              </div>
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
            downloadItem.thumbnailUrl ||
            getYoutubeThumbLite(downloadItem.mediaUrl) ||
            heroAerialImg
          }
          defaultLang={videoLang}
          workspace="farms"
          chapters={[
            {
              id: downloadItem.id,
              title: downloadItem.title,
              category: downloadItem.category,
              narration:
                dubScript && playing?.id === downloadItem.id
                  ? dubScript
                  : downloadItem.description ||
                    `${downloadItem.title}. Practical Indian agriculture demonstration covering steps, input saving, and higher yield potential.`,
              image:
                downloadItem.thumbnailUrl ||
                getYoutubeThumbLite(downloadItem.mediaUrl) ||
                heroAerialImg,
            },
          ]}
        />
      )}
    </section>
  );
}
