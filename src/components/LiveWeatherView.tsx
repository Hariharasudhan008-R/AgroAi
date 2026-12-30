import { useCallback, useEffect, useRef, useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  useAdvancedMarkerRef,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import {
  AlertTriangle,
  CloudRain,
  CloudSun,
  Compass,
  Crosshair,
  Droplets,
  Eye,
  Gauge,
  Hand,
  LocateFixed,
  MapPin,
  RefreshCw,
  Search,
  ShieldAlert,
  Sparkles,
  Sun,
  Thermometer,
  Wind,
  X,
} from 'lucide-react';
import { useI18n, type AppLang } from '../lib/i18n';

type WeatherPopupState =
  | { kind: 'current' }
  | { kind: 'metric'; title: string; value: string; note: string; tip: string; prompt: string }
  | { kind: 'forecast'; day: ForecastDay; idx: number }
  | { kind: 'alert'; level: 'high' | 'warn'; title: string; advice: string }
  | { kind: 'geo-permission' };

interface WeatherLocation {
  name: string;
  state?: string;
  lat: number;
  lng: number;
}

interface CurrentWeatherData {
  temperature?: { degrees?: number; unit?: string };
  feelsLikeTemperature?: { degrees?: number; unit?: string };
  dewPoint?: { degrees?: number };
  relativeHumidity?: number;
  uvIndex?: number;
  thunderstormProbability?: number;
  cloudCover?: number;
  weatherCondition?: {
    description?: { text?: string };
    iconBaseUri?: string;
    type?: string;
  };
  precipitation?: {
    probability?: { percent?: number; type?: string };
    qpf?: { quantity?: number; unit?: string };
  };
  airPressure?: { meanSeaLevelMillibars?: number };
  wind?: {
    speed?: { value?: number; unit?: string };
    gust?: { value?: number; unit?: string };
    direction?: { cardinal?: string; degrees?: number };
  };
  visibility?: { distance?: number; unit?: string };
  timeZone?: { id?: string };
}

interface ForecastDay {
  interval?: { startTime?: string; endTime?: string };
  displayDate?: { year?: number; month?: number; day?: number };
  maxTemperature?: { degrees?: number };
  minTemperature?: { degrees?: number };
  daytimeForecast?: {
    weatherCondition?: {
      description?: { text?: string };
      iconBaseUri?: string;
      type?: string;
    };
    precipitation?: {
      probability?: { percent?: number };
      qpf?: { quantity?: number; unit?: string };
    };
    relativeHumidity?: number;
    uvIndex?: number;
    wind?: { speed?: { value?: number } };
  };
}

const INDIA_CENTER = { lat: 20.5937, lng: 78.9629 };

const INDIA_AGRI_CITIES: WeatherLocation[] = [
  { name: 'Pune', state: 'Maharashtra', lat: 18.5204, lng: 73.8567 },
  { name: 'Nagpur', state: 'Maharashtra', lat: 21.1458, lng: 79.0882 },
  { name: 'New Delhi', state: 'Delhi', lat: 28.6139, lng: 77.209 },
  { name: 'Jaipur', state: 'Rajasthan', lat: 26.9124, lng: 75.7873 },
  { name: 'Lucknow', state: 'Uttar Pradesh', lat: 26.8467, lng: 80.9462 },
  { name: 'Kolkata', state: 'West Bengal', lat: 22.5726, lng: 88.3639 },
  { name: 'Ahmedabad', state: 'Gujarat', lat: 23.0225, lng: 72.5714 },
  { name: 'Bhopal', state: 'Madhya Pradesh', lat: 23.2599, lng: 77.4126 },
  { name: 'Amritsar', state: 'Punjab', lat: 31.634, lng: 74.8723 },
  { name: 'Bengaluru', state: 'Karnataka', lat: 12.9716, lng: 77.5946 },
  { name: 'Hyderabad', state: 'Telangana', lat: 17.385, lng: 78.4867 },
  { name: 'Kochi', state: 'Kerala', lat: 9.9312, lng: 76.2673 },
  { name: 'Erode', state: 'Tamil Nadu', lat: 11.341, lng: 77.7172 },
  { name: 'Coimbatore', state: 'Tamil Nadu', lat: 11.0168, lng: 76.9558 },
];

const LABELS_BY_LANG: Partial<
  Record<
    AppLang,
  {
    searchHint: string;
    myLocation: string;
    tapMapHint: string;
    aiSummaryTitle: string;
    aiSummarySubtitle: string;
    regenerate: string;
    forecastTitle: string;
    feelsLike: string;
    humidity: string;
    rainChance: string;
    windSpeed: string;
    uvIndex: string;
    pressure: string;
    visibility: string;
    cloudCover: string;
    dewPoint: string;
    askAiFollowup: string;
    howToUseTitle: string;
    howToUseBody: string;
    markPlace: string;
    panMap: string;
    markedBadge: string;
    pinModeBanner: string;
  }
>> = {
  en: {
    searchHint: 'Search any village, town, district, or city in India…',
    myLocation: 'Use My Location',
    tapMapHint: 'Tap anywhere on the map or drag the pin to mark your exact location',
    aiSummaryTitle: 'AI Live Weather Summary & Farming Explanation',
    aiSummarySubtitle: 'Plain-language guide on how today’s weather affects irrigation, spraying & harvest.',
    regenerate: 'Refresh AI Summary',
    forecastTitle: '5-Day Farm Forecast',
    feelsLike: 'Feels Like',
    humidity: 'Humidity',
    rainChance: 'Rain Chance',
    windSpeed: 'Wind',
    uvIndex: 'UV Index',
    pressure: 'Pressure',
    visibility: 'Visibility',
    cloudCover: 'Cloud Cover',
    dewPoint: 'Dew Point',
    askAiFollowup: 'Ask AI about crops for this weather',
    howToUseTitle: 'How this weather guide works',
    howToUseBody:
      'Pick, search, mark, or drag the pin anywhere in India. Live temperature, rainfall chance, wind, humidity, and UV are pulled directly from Google Maps Weather API, then Gemini AI explains what those numbers mean for your watering, spraying, and harvest plans.',
    markPlace: 'Mark Place',
    panMap: 'Move Map',
    markedBadge: 'Marked Location',
    pinModeBanner: 'Click anywhere on the map to drop your weather pin',
  },
  ta: {
    searchHint: 'இந்தியாவில் எந்த ஊர், நகரம் அல்லது மாவட்டத்தையும் தேடுங்கள்…',
    myLocation: 'என் இடம்',
    tapMapHint: 'அல்லது வரைபடத்தில் எந்த இடத்தையும் தொட்டு நேரலை வானிலையைப் பார்க்கவும்',
    aiSummaryTitle: 'AI நேரலை வானிலை சுருக்கம் & விவசாய விளக்கம்',
    aiSummarySubtitle: 'பாசனம், மருந்து தெளித்தல் மற்றும் அறுவடையில் இன்றைய வானிலையின் தாக்கம்.',
    regenerate: 'AI குறிப்பைப் புதுப்பி',
    forecastTitle: '5-நாள் விவசாய வானிலை முன்னறிவிப்பு',
    feelsLike: 'உணரப்படும் வெப்பம்',
    humidity: 'ஈரப்பதம்',
    rainChance: 'மழை வாய்ப்பு',
    windSpeed: 'காற்றின் வேகம்',
    uvIndex: 'UV குறியீடு',
    pressure: 'காற்றழுத்தம்',
    visibility: 'தெரிவுநிலை',
    cloudCover: 'மேகமூட்டம்',
    dewPoint: 'பனிப்புள்ளி',
    askAiFollowup: 'இந்த வானிலைக்கு ஏற்ற பயிர் பற்றி AI-யிடம் கேள்',
    howToUseTitle: 'இது எப்படி வேலை செய்கிறது?',
    howToUseBody:
      'இந்தியாவில் எந்த இடத்தையும் தேடி, வரைபடத்தில் மார்க் செய்து அல்லது பின்னை இழுத்துத் தேர்ந்தெடுங்கள். Google Maps Weather API மூலம் நேரலை வெப்பம், மழை வாய்ப்பு, காற்று, ஈரப்பதம், UV தரவுகள் பெறப்பட்டு, அவை உங்கள் பாசனம், மருந்து தெளிப்பு, அறுவடைக்கு என்ன அர்த்தம் என்று AI எளிமையாக விளக்கும்.',
    markPlace: 'இடம் மார்க் செய்',
    panMap: 'மேப் நகர்த்து',
    markedBadge: 'மார்க் செய்த இடம்',
    pinModeBanner: 'உங்கள் ஊர் / நிலத்தை மார்க் செய்ய மேப்பில் எங்கும் கிளிக் செய்யுங்கள்',
  },
  hi: {
    searchHint: 'भारत का कोई भी गाँव, शहर या जिला खोजें…',
    myLocation: 'मेरा स्थान',
    tapMapHint: 'या मैप पर कहीं भी क्लिक करके लाइव मौसम देखें',
    aiSummaryTitle: 'AI लाइव मौसम सारांश और कृषि व्याख्या',
    aiSummarySubtitle: 'सिंचाई, छिड़काव और कटाई पर आज के मौसम का आसान असर।',
    regenerate: 'AI सारांश रीफ़्रेश करें',
    forecastTitle: '5-दिन का मौसम पूर्वानुमान',
    feelsLike: 'महसूस तापमान',
    humidity: 'नमी',
    rainChance: 'बारिश की संभावना',
    windSpeed: 'हवा',
    uvIndex: 'UV सूचकांक',
    pressure: 'दबाव',
    visibility: 'दृश्यता',
    cloudCover: 'बादल',
    dewPoint: 'ओस बिंदु',
    askAiFollowup: 'इस मौसम के लिए फसल सलाह AI से पूछें',
    howToUseTitle: 'यह कैसे काम करता है?',
    howToUseBody:
      'भारत में किसी भी जगह को खोजें या मैप पर टैप करें। Google Maps Weather API से लाइव तापमान, बारिश, नमी, हवा और UV लेकर AI आपको खेती के लिए सरल भाषा में समझाता है।',
    markPlace: 'स्थान मार्क करें',
    panMap: 'मैप घुमाएं',
    markedBadge: 'मार्क किया गया स्थान',
    pinModeBanner: 'मौसम पिन लगाने के लिए मैप पर कहीं भी क्लिक करें',
  },
  te: {
    searchHint: 'భారతదేశంలో ఏ ఊరు, పట్టణం లేదా జిల్లానైనా వెతకండి…',
    myLocation: 'నా లొకేషన్',
    tapMapHint: 'లేదా మ్యాప్‌లో ఎక్కడైనా నొక్కి లైవ్ వాతావరణం చూడండి',
    aiSummaryTitle: 'AI లైవ్ వాతావరణ సారాంశం & వ్యవసాయ వివరణ',
    aiSummarySubtitle: 'నీటిపారుదల, పిచికారీ మరియు కోతలపై నేటి వాతావరణ ప్రభావం.',
    regenerate: 'AI సారాంశం రిఫ్రెష్',
    forecastTitle: '5 రోజుల వాతావరణ అంచనా',
    feelsLike: 'అనిపించే ఉష్ణోగ్రత',
    humidity: 'తేమ',
    rainChance: 'వర్షం అవకాశం',
    windSpeed: 'గాలి వేగం',
    uvIndex: 'UV సూచిక',
    pressure: 'వాయు పీడనం',
    visibility: 'దృశ్యమానత',
    cloudCover: 'మేఘాలు',
    dewPoint: 'మంచు బిందువు',
    askAiFollowup: 'ఈ వాతావరణానికి తగిన పంటపై AI ని అడగండి',
    howToUseTitle: 'ఇది ఎలా పనిచేస్తుంది?',
    howToUseBody:
      'భారతదేశంలో ఏ ప్రాంతాన్ని అయినా ఎంచుకోండి. Google Maps Weather API నుండి లైవ్ డేటా తీసుకుని AI మీకు సాగుకు ఉపయోగపడేలా సులభంగా వివరిస్తుంది.',
    markPlace: 'స్థలం మార్క్ చేయండి',
    panMap: 'మ్యాప్ జరపండి',
    markedBadge: 'మార్క్ చేసిన స్థలం',
    pinModeBanner: 'పిన్ ఉంచడానికి మ్యాప్‌లో ఎక్కడైనా క్లిక్ చేయండి',
  },
  kn: {
    searchHint: 'ಭಾರತದ ಯಾವುದೇ ಹಳ್ಳಿ, ಪಟ್ಟಣ ಅಥವಾ ಜಿಲ್ಲೆಯನ್ನು ಹುಡುಕಿ…',
    myLocation: 'ನನ್ನ ಸ್ಥಳ',
    tapMapHint: 'ಅಥವಾ ನಕ್ಷೆಯ ಮೇಲೆ ಎಲ್ಲಿಯಾದರೂ ಕ್ಲಿಕ್ ಮಾಡಿ ಲೈವ್ ಹವಾಮಾನ ನೋಡಿ',
    aiSummaryTitle: 'AI ಲೈವ್ ಹವಾಮಾನ ಸಾರಾಂಶ & ಕೃಷಿ ವಿವರಣೆ',
    aiSummarySubtitle: 'ನೀರಾವರಿ, ಸಿಂಪಡಣೆ ಮತ್ತು ಕೊಯ್ಲಿನ ಮೇಲೆ ಇಂದಿನ ಹವಾಮಾನದ ಪರಿಣಾಮ.',
    regenerate: 'AI ಸಾರಾಂಶ ನವೀಕರಿಸಿ',
    forecastTitle: '5 ದಿನಗಳ ಹವಾಮಾನ ಮುನ್ಸೂಚನೆ',
    feelsLike: 'ಅನಿಸುವ ತಾಪಮಾನ',
    humidity: 'ಆರ್ದ್ರತೆ',
    rainChance: 'ಮಳೆ ಸಾಧ್ಯತೆ',
    windSpeed: 'ಗಾಳಿ',
    uvIndex: 'UV ಸೂಚ್ಯಂಕ',
    pressure: 'ಒತ್ತಡ',
    visibility: 'ದೃಶ್ಯತೆ',
    cloudCover: 'ಮೋಡಗಳು',
    dewPoint: 'ಮಂಜು ಬಿಂದು',
    askAiFollowup: 'ಈ ಹವಾಮಾನಕ್ಕೆ ಸೂಕ್ತ ಬೆಳೆ ಬಗ್ಗೆ AI ಕೇಳಿ',
    howToUseTitle: 'ಇದು ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ?',
    howToUseBody:
      'ಭಾರತದ ಯಾವುದೇ ಸ್ಥಳವನ್ನು ಹುಡುಕಿ ಅಥವಾ ನಕ್ಷೆಯಲ್ಲಿ ಆಯ್ಕೆ ಮಾಡಿ. Google Maps Weather API ಲೈವ್ ಮಾಹಿತಿಯನ್ನು ಪಡೆದು AI ಸರಳ ಕೃಷಿ ಸಲಹೆ ನೀಡುತ್ತದೆ.',
    markPlace: 'ಸ್ಥಳ ಗುರುತಿಸಿ',
    panMap: 'ನಕ್ಷೆ ಸರಿಸಿ',
    markedBadge: 'ಗುರುತಿಸಿದ ಸ್ಥಳ',
    pinModeBanner: 'ಪಿನ್ ಇಡಲು ನಕ್ಷೆಯಲ್ಲಿ ಎಲ್ಲಿಯಾದರೂ ಕ್ಲಿಕ್ ಮಾಡಿ',
  },
  ml: {
    searchHint: 'ഇന്ത്യയിലെ ഏത് ഗ്രാമമോ നഗരമോ ജില്ലയോ തിരയുക…',
    myLocation: 'എന്റെ സ്ഥലം',
    tapMapHint: 'അല്ലെങ്കിൽ മാപ്പിൽ എവിടെയും തൊട്ട് തത്സമയ കാലാവസ്ഥ കാണുക',
    aiSummaryTitle: 'AI ലൈവ് കാലാവസ്ഥാ സംഗ്രഹം & കൃഷി വിശദീകരണം',
    aiSummarySubtitle: 'ജലസേചനം, മരുന്ന് തളിക്കൽ, വിളവെടുപ്പ് എന്നിവയിൽ ഇന്നത്തെ കാലാവസ്ഥയുടെ സ്വാധീനം.',
    regenerate: 'AI സംഗ്രഹം പുതുക്കുക',
    forecastTitle: '5 ദിവസത്തെ കാലാവസ്ഥാ പ്രവചനം',
    feelsLike: 'തോന്നുന്ന താപനില',
    humidity: 'ആർദ്രത',
    rainChance: 'മഴ സാധ്യത',
    windSpeed: 'കാറ്റ്',
    uvIndex: 'UV സൂചിക',
    pressure: 'മർദ്ദം',
    visibility: 'ദൃശ്യപരത',
    cloudCover: 'മേഘാവരണം',
    dewPoint: 'മഞ്ഞുവീഴ്ചാ ബിന്ദു',
    askAiFollowup: 'ഈ കാലാവസ്ഥയ്ക്ക് യോജിച്ച വിള AI-യോട് ചോദിക്കൂ',
    howToUseTitle: 'ഇത് എങ്ങനെ പ്രവർത്തിക്കുന്നു?',
    howToUseBody:
      'ഇന്ത്യയിലെ ഏത് സ്ഥലവും തിരഞ്ഞെടുക്കുക. Google Maps Weather API-യിൽ നിന്നുള്ള തത്സമയ ഡാറ്റ വായിച്ച് AI കൃഷിക്കായി ലളിതമായി വിശദീകരിക്കുന്നു.',
    markPlace: 'സ്ഥലം മാർക്ക് ചെയ്യൂ',
    panMap: 'മാപ്പ് നീക്കുക',
    markedBadge: 'മാർക്ക് ചെയ്ത സ്ഥലം',
    pinModeBanner: 'പിൻ ഇടാൻ മാപ്പിൽ എവിടെയും ക്ലിക്ക് ചെയ്യൂ',
  },
  bn: {
    searchHint: 'ভারতের যেকোনো গ্রাম, শহর বা জেলা খুঁজুন…',
    myLocation: 'আমার অবস্থান',
    tapMapHint: 'অথবা ম্যাপে যেকোনো জায়গায় ট্যাপ করে লাইভ আবহাওয়া দেখুন',
    aiSummaryTitle: 'AI লাইভ আবহাওয়া সারাংশ ও কৃষি পরামর্শ',
    aiSummarySubtitle: 'সেচ, স্প্রে এবং ফসল কাটার ওপর আজকের আবহাওয়ার সহজ প্রভাব।',
    regenerate: 'AI সারাংশ রিফ্রেশ করুন',
    forecastTitle: '৫ দিনের আবহাওয়ার পূর্বাভাস',
    feelsLike: 'অনুভূত তাপমাত্রা',
    humidity: 'আর্দ্রতা',
    rainChance: 'বৃষ্টির সম্ভাবনা',
    windSpeed: 'বাতাস',
    uvIndex: 'UV সূচক',
    pressure: 'বায়ুচাপ',
    visibility: 'দৃশ্যমানতা',
    cloudCover: 'মেঘের আচ্ছাদন',
    dewPoint: 'শিশিরাঙ্ক',
    askAiFollowup: 'এই আবহাওয়ার জন্য ফসলের পরামর্শ AI-কে জিজ্ঞাসা করুন',
    howToUseTitle: 'এটি কীভাবে কাজ করে?',
    howToUseBody:
      'ভারতের যেকোনো জায়গা খুঁজুন বা ম্যাপে ট্যাপ করুন। Google Maps Weather API থেকে লাইভ তথ্য নিয়ে AI আপনার চাষের জন্য সহজ বাংলায় ব্যাখ্যা দেয়।',
    markPlace: 'জায়গা মার্ক করুন',
    panMap: 'ম্যাপ সরান',
    markedBadge: 'মার্ক করা স্থান',
    pinModeBanner: 'পিন বসাতে ম্যাপে যেকোনো জায়গায় ক্লিক করুন',
  },
  mr: {
    searchHint: 'भारतातील कोणतेही गाव, शहर किंवा जिल्हा शोधा…',
    myLocation: 'माझे स्थान',
    tapMapHint: 'किंवा नकाशावर कुठेही टॅप करून थेट हवामान पहा',
    aiSummaryTitle: 'AI थेट हवामान सारांश व शेती मार्गदर्शन',
    aiSummarySubtitle: 'सिंचन, फवारणी आणि काढणीवर आजच्या हवामानाचा सोपा परिणाम.',
    regenerate: 'AI सारांश रीफ्रेश करा',
    forecastTitle: '५ दिवसांचा हवामान अंदाज',
    feelsLike: 'जाणवणारे तापमान',
    humidity: 'आर्द्रता',
    rainChance: 'पावसाची शक्यता',
    windSpeed: 'वारा',
    uvIndex: 'UV निर्देशांक',
    pressure: 'वायुदाब',
    visibility: 'दृश्यमानता',
    cloudCover: 'ढगाळ वातावरण',
    dewPoint: 'दवबिंदू',
    askAiFollowup: 'या हवामानासाठी पीक सल्ला AI ला विचारा',
    howToUseTitle: 'हे कसे काम करते?',
    howToUseBody:
      'भारतातील कोणतेही ठिकाण शोधा किंवा नकाशावर निवडा. Google Maps Weather API मधून थेट डेटा घेऊन AI तुम्हाला शेतीसाठी सोप्या मराठीत समजावून सांगते.',
    markPlace: 'ठिकाण मार्क करा',
    panMap: 'नकाशा हलवा',
    markedBadge: 'मार्क केलेले ठिकाण',
    pinModeBanner: 'पिन लावण्यासाठी नकाशावर कुठेही क्लिक करा',
  },
};

function formatDayLabel(displayDate?: ForecastDay['displayDate']): string {
  if (!displayDate?.year || !displayDate?.month || !displayDate?.day) return '—';
  const dt = new Date(displayDate.year, displayDate.month - 1, displayDate.day);
  return dt.toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short' });
}

function normalizeIconUri(uri?: string): string | null {
  if (!uri) return null;
  return uri.endsWith('.png') || uri.endsWith('.svg') ? uri : `${uri}.svg`;
}

function fmtNum(val: number | undefined, suffix: string, decimals = 0): string {
  if (typeof val !== 'number' || !Number.isFinite(val)) return '—';
  return `${val.toFixed(decimals)}${suffix}`;
}

interface PlaceSearchProps {
  placeholder: string;
  onPlaceSelected: (loc: WeatherLocation) => void;
}

function PlaceSearchInput({ placeholder, onPlaceSelected }: PlaceSearchProps) {
  const placesLib = useMapsLibrary('places');
  const hostRef = useRef<HTMLDivElement | null>(null);
  const onSelectRef = useRef(onPlaceSelected);
  onSelectRef.current = onPlaceSelected;

  const [fallbackQuery, setFallbackQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [searchErr, setSearchErr] = useState<string | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!placesLib || !host) return;

    const ElementCtor = (placesLib as unknown as {
      PlaceAutocompleteElement?: new (opts?: Record<string, unknown>) => HTMLElement & {
        includedRegionCodes?: string[];
        placeholder?: string;
      };
    }).PlaceAutocompleteElement;

    if (!ElementCtor) return;

    const el = new ElementCtor({
      includedRegionCodes: ['IN'],
    });
    el.setAttribute('placeholder', placeholder);
    el.style.width = '100%';
    el.style.position = 'relative';
    el.style.zIndex = '50';
    el.style.colorScheme = 'light dark';

    const handleSelect = async (event: Event) => {
      try {
        const prediction = (
          event as Event & {
            placePrediction?: {
              toPlace?: () => {
                fetchFields: (opts: { fields: string[] }) => Promise<void>;
                displayName?: string;
                formattedAddress?: string;
                location?: { lat: () => number; lng: () => number };
              };
            };
          }
        ).placePrediction;
        const place = prediction?.toPlace?.();
        if (!place) return;
        await place.fetchFields({ fields: ['displayName', 'formattedAddress', 'location'] });
        if (!place.location) return;
        const lat = place.location.lat();
        const lng = place.location.lng();
        if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;
        setSearchErr(null);
        onSelectRef.current({
          name: place.displayName || place.formattedAddress || 'Selected Location',
          state: place.formattedAddress?.includes(',')
            ? place.formattedAddress.split(',').slice(-2, -1)[0]?.trim()
            : 'India',
          lat,
          lng,
        });
      } catch (err) {
        console.error('Place selection failed:', err);
      }
    };

    el.addEventListener('gmp-select', handleSelect);
    host.replaceChildren(el);

    return () => {
      el.removeEventListener('gmp-select', handleSelect);
      host.replaceChildren();
    };
  }, [placesLib, placeholder]);

  async function handleFallbackSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = fallbackQuery.trim();
    if (!q) return;
    setSearching(true);
    setSearchErr(null);
    try {
      const res = await fetch(`/api/geocode?q=${encodeURIComponent(q)}`);
      const data = (await res.json()) as {
        name?: string;
        state?: string;
        lat?: number;
        lng?: number;
        error?: string;
      };
      if (!res.ok || typeof data.lat !== 'number' || typeof data.lng !== 'number') {
        throw new Error(data.error || `Could not find "${q}" in India.`);
      }
      onSelectRef.current({
        name: data.name || q,
        state: data.state || 'India',
        lat: data.lat,
        lng: data.lng,
      });
      setFallbackQuery('');
    } catch (err) {
      setSearchErr(err instanceof Error ? err.message : 'Search failed.');
    } finally {
      setSearching(false);
    }
  }

  return (
    <div className="flex-1 space-y-2">
      {/* Reliable Village / Town / District / City Search Form */}
      <form onSubmit={handleFallbackSearch} className="flex gap-2">
        <div className="glass-sub flex min-h-[42px] flex-1 items-center gap-2 rounded-xl px-3">
          <Search className="h-4 w-4 shrink-0 text-emerald-700 dark:text-[#34D399]" />
          <input
            type="text"
            value={fallbackQuery}
            onChange={(e) => setFallbackQuery(e.target.value)}
            placeholder={placeholder}
            className="w-full bg-transparent text-xs font-medium text-[#10241B] placeholder:text-slate-500 focus:outline-none dark:text-white dark:placeholder:text-slate-400"
          />
        </div>
        <button
          type="submit"
          disabled={searching || !fallbackQuery.trim()}
          className="glass-ai-btn glass-sheen inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold disabled:opacity-50"
        >
          <Search className="h-3.5 w-3.5" />
          {searching ? 'Finding…' : 'Find'}
        </button>
      </form>

      {/* Google Places Live Autocomplete (unclipped dropdown) */}
      <div className="relative z-50">
        <div
          ref={hostRef}
          className="gmp-autocomplete-host relative z-50 min-h-[38px] w-full rounded-xl border border-[#10241B]/12 bg-white/95 text-xs text-[#10241B] shadow-sm dark:border-white/15 dark:bg-[#0d1f17]/95 dark:text-white"
        />
      </div>

      {searchErr && (
        <p className="text-[11px] font-medium text-rose-600 dark:text-rose-300">{searchErr}</p>
      )}
    </div>
  );
}

function WeatherMapViewport({
  location,
  zoom,
  zoomTrigger,
  pinMode,
}: {
  location: WeatherLocation;
  zoom: number;
  zoomTrigger: number;
  pinMode: boolean;
}) {
  const map = useMap();
  const prevTriggerRef = useRef<number>(zoomTrigger);

  useEffect(() => {
    if (!map) return;
    map.panTo({ lat: location.lat, lng: location.lng });
    if (prevTriggerRef.current !== zoomTrigger) {
      map.setZoom(zoom);
      prevTriggerRef.current = zoomTrigger;
    }
  }, [map, location.lat, location.lng, zoom, zoomTrigger]);

  useEffect(() => {
    if (!map) return;
    map.setOptions({
      draggableCursor: pinMode ? 'crosshair' : 'grab',
      draggingCursor: pinMode ? 'crosshair' : 'grabbing',
    });
  }, [map, pinMode]);

  return null;
}

function WeatherMarkerWithWindow({
  location,
  current,
  open,
  isMarked,
  markedLabel,
  onToggle,
  onDragEnd,
}: {
  location: WeatherLocation;
  current: CurrentWeatherData | null;
  open: boolean;
  isMarked: boolean;
  markedLabel: string;
  onToggle: (next: boolean) => void;
  onDragEnd: (lat: number, lng: number) => void;
}) {
  const [markerRef, marker] = useAdvancedMarkerRef();
  const temp = current?.temperature?.degrees;
  const feels = current?.feelsLikeTemperature?.degrees;
  const humidity = current?.relativeHumidity;
  const rain = current?.precipitation?.probability?.percent;
  const wind = current?.wind?.speed?.value;
  const windDir = current?.wind?.direction?.cardinal || '';
  const condition = current?.weatherCondition?.description?.text;

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={{ lat: location.lat, lng: location.lng }}
        draggable
        onClick={() => onToggle(!open)}
        onDragEnd={(ev) => {
          const pos = ev.latLng;
          if (!pos) return;
          const lat = typeof pos.lat === 'function' ? pos.lat() : Number(pos.lat);
          const lng = typeof pos.lng === 'function' ? pos.lng() : Number(pos.lng);
          if (Number.isFinite(lat) && Number.isFinite(lng)) {
            onDragEnd(lat, lng);
          }
        }}
      >
        <div className="flex flex-col items-center">
          <div
            className={`flex max-w-[225px] cursor-grab items-center gap-1.5 rounded-full border-2 px-3 py-1.5 text-xs font-bold text-white shadow-2xl backdrop-blur-md active:cursor-grabbing ${
              isMarked
                ? 'border-amber-300 bg-[#0C241B]/95'
                : 'border-white/85 bg-[#0C241B]/95'
            }`}
          >
            {isMarked ? (
              <MapPin className="h-3.5 w-3.5 shrink-0 text-amber-300" />
            ) : (
              <CloudSun className="h-3.5 w-3.5 shrink-0 text-[#34D399]" />
            )}
            <span className="truncate">{location.name}</span>
            <span className="shrink-0 font-mono tabular-nums text-[#6EE7B7]">
              {typeof temp === 'number' ? `${Math.round(temp)}°C` : '••°C'}
            </span>
          </div>
          <span
            aria-hidden="true"
            className={`-mt-[1px] h-0 w-0 border-x-[6px] border-t-[8px] border-x-transparent ${
              isMarked ? 'border-t-amber-300' : 'border-t-white/90'
            }`}
          />
          <span
            aria-hidden="true"
            className={`mt-0.5 h-2 w-2 rounded-full ring-2 ring-white/80 ${
              isMarked ? 'bg-amber-400 animate-ping' : 'bg-[#34D399]'
            }`}
          />
        </div>
      </AdvancedMarker>
      {open && marker && (
        <InfoWindow anchor={marker} onCloseClick={() => onToggle(false)}>
          <div className="min-w-[225px] space-y-1.5 p-1 text-[#10241B] dark:text-slate-100">
            <div className="flex items-start justify-between gap-2">
              <div>
                {isMarked && (
                  <p className="mb-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                    {markedLabel}
                  </p>
                )}
                <p className="text-sm font-extrabold leading-tight">{location.name}</p>
                {location.state && (
                  <p className="text-[11px] text-slate-600 dark:text-slate-300">{location.state}</p>
                )}
              </div>
              {typeof temp === 'number' && (
                <p className="font-mono text-lg font-extrabold text-emerald-700 dark:text-[#34D399]">
                  {temp.toFixed(1)}°C
                </p>
              )}
            </div>
            {condition && (
              <p className="text-xs font-medium text-slate-700 dark:text-emerald-100/90">{condition}</p>
            )}
            <div className="grid grid-cols-2 gap-1.5 border-t border-[#10241B]/12 pt-1.5 text-[11px] dark:border-white/15">
              <div>
                <span className="text-slate-500 dark:text-slate-400">Feels Like: </span>
                <span className="font-mono font-semibold">
                  {fmtNum(feels, '°C', 1)}
                </span>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400">Humidity: </span>
                <span className="font-mono font-semibold">
                  {fmtNum(humidity, '%')}
                </span>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400">Wind: </span>
                <span className="font-mono font-semibold">
                  {fmtNum(wind, ' km/h', 0)} {windDir}
                </span>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400">Rain: </span>
                <span className="font-mono font-semibold">
                  {fmtNum(rain, '%')}
                </span>
              </div>
            </div>
            <p className="font-mono text-[10px] text-slate-500 dark:text-slate-400">
              {location.lat.toFixed(4)}°N, {location.lng.toFixed(4)}°E
            </p>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

interface LiveWeatherViewProps {
  onAskAi: (prompt: string) => void;
}

export function LiveWeatherView({ onAskAi }: LiveWeatherViewProps) {
  const { lang, t } = useI18n();
  const labels = LABELS_BY_LANG[lang] ?? LABELS_BY_LANG.en!;
  const apiKey = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined) || '';

  const [selectedLoc, setSelectedLoc] = useState<WeatherLocation>(INDIA_AGRI_CITIES[0]);
  const [mapZoom, setMapZoom] = useState<number>(8);
  const [zoomTrigger, setZoomTrigger] = useState<number>(0);
  const [infoOpen, setInfoOpen] = useState<boolean>(true);
  const [pinMode, setPinMode] = useState<boolean>(false);
  const [isMarked, setIsMarked] = useState<boolean>(false);
  const [markedPlaces, setMarkedPlaces] = useState<WeatherLocation[]>(() => {
    try {
      const raw = localStorage.getItem('agriprofit_marked_places');
      if (!raw) return [];
      const parsed = JSON.parse(raw) as WeatherLocation[];
      return Array.isArray(parsed) ? parsed.slice(0, 5) : [];
    } catch {
      return [];
    }
  });

  const [current, setCurrent] = useState<CurrentWeatherData | null>(null);
  const [forecastDays, setForecastDays] = useState<ForecastDay[]>([]);
  const [weatherLoading, setWeatherLoading] = useState<boolean>(false);
  const [weatherError, setWeatherError] = useState<string | null>(null);

  const [aiSummary, setAiSummary] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState<boolean>(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [geoLoading, setGeoLoading] = useState<boolean>(false);
  const [weatherPopup, setWeatherPopup] = useState<WeatherPopupState | null>(null);

  useEffect(() => {
    if (!weatherPopup) return;
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') setWeatherPopup(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [weatherPopup]);

  const lastFetchKeyRef = useRef<string>('');
  const abortRef = useRef<AbortController | null>(null);

  const rememberMarkedPlace = useCallback((loc: WeatherLocation) => {
    setMarkedPlaces((prev) => {
      const dedup = prev.filter(
        (p) => Math.abs(p.lat - loc.lat) > 0.02 || Math.abs(p.lng - loc.lng) > 0.02,
      );
      const next = [loc, ...dedup].slice(0, 5);
      try {
        localStorage.setItem('agriprofit_marked_places', JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  }, []);

  const requestAiSummary = useCallback(
    async (
      loc: WeatherLocation,
      currData: CurrentWeatherData,
      days: ForecastDay[],
      targetLang: AppLang,
    ) => {
      setAiLoading(true);
      setAiError(null);
      try {
        const res = await fetch('/api/weather-summary', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            locationName: loc.state ? `${loc.name}, ${loc.state}` : loc.name,
            language: targetLang,
            current: currData,
            forecastDays: days,
          }),
        });
        const data = (await res.json()) as { summary?: string; error?: string };
        if (!res.ok || !data.summary) {
          throw new Error(data.error || `AI summary failed (${res.status}).`);
        }
        setAiSummary(data.summary);
      } catch (err) {
        setAiError(err instanceof Error ? err.message : 'Unable to generate AI weather summary.');
        setAiSummary(null);
      } finally {
        setAiLoading(false);
      }
    },
    [],
  );

  const loadWeather = useCallback(
    async (loc: WeatherLocation, targetLang: AppLang, force = false) => {
      const fetchKey = `${loc.lat.toFixed(4)}:${loc.lng.toFixed(4)}:${targetLang}`;
      if (!force && lastFetchKeyRef.current === fetchKey) return;
      lastFetchKeyRef.current = fetchKey;

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setWeatherLoading(true);
      setWeatherError(null);
      setAiError(null);

      try {
        const res = await fetch('/api/weather', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            lat: loc.lat,
            lng: loc.lng,
            language: targetLang,
          }),
        });
        const data = (await res.json()) as {
          current?: CurrentWeatherData;
          forecastDays?: ForecastDay[];
          error?: string;
          quotaExceeded?: boolean;
        };

        if (res.status === 429 || data.quotaExceeded) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        if (!res.ok || !data.current) {
          throw new Error(data.error || `Weather request failed (${res.status}).`);
        }

        const days = Array.isArray(data.forecastDays) ? data.forecastDays : [];
        setCurrent(data.current);
        setForecastDays(days);
        setWeatherLoading(false);

        void requestAiSummary(loc, data.current, days, targetLang);
      } catch (err) {
        if ((err as Error)?.name === 'AbortError') return;
        setWeatherError(
          err instanceof Error ? err.message : 'Could not fetch live weather right now.',
        );
        setCurrent(null);
        setForecastDays([]);
        setAiSummary(null);
        setWeatherLoading(false);
      }
    },
    [requestAiSummary],
  );

  useEffect(() => {
    void loadWeather(selectedLoc, lang);
  }, [selectedLoc.lat, selectedLoc.lng, selectedLoc.name, lang, loadWeather]);

  function handleSelectCity(city: WeatherLocation) {
    setSelectedLoc(city);
    setMapZoom(10);
    setZoomTrigger((n) => n + 1);
    setIsMarked(false);
    setInfoOpen(true);
  }

  async function resolvePlaceName(lat: number, lng: number, fallbackName: string) {
    try {
      const res = await fetch(
        `/api/reverse-geocode?lat=${encodeURIComponent(String(lat))}&lng=${encodeURIComponent(String(lng))}`,
      );
      if (!res.ok) return { name: fallbackName, state: 'India' };
      const data = (await res.json()) as { name?: string; state?: string };
      return { name: data.name || fallbackName, state: data.state || 'India' };
    } catch {
      return { name: fallbackName, state: 'India' };
    }
  }

  function markCoordinate(lat: number, lng: number) {
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;
    const tempName = `Pinned (${lat.toFixed(3)}°N, ${lng.toFixed(3)}°E)`;
    setWeatherError(null);
    setIsMarked(true);
    setSelectedLoc({
      name: tempName,
      state: 'Locating area…',
      lat,
      lng,
    });
    setInfoOpen(true);
    void resolvePlaceName(lat, lng, tempName).then((resolved) => {
      const resolvedLoc = { name: resolved.name, state: resolved.state, lat, lng };
      setSelectedLoc((prev) =>
        Math.abs(prev.lat - lat) < 0.0005 && Math.abs(prev.lng - lng) < 0.0005
          ? resolvedLoc
          : prev,
      );
      rememberMarkedPlace(resolvedLoc);
    });
  }

  function handleMapClick(ev: { detail?: { latLng?: { lat: number; lng: number } | null } }) {
    const latLng = ev.detail?.latLng;
    if (!latLng) return;
    markCoordinate(latLng.lat, latLng.lng);
  }

  function handleUseMyLocation() {
    if (!navigator.geolocation) {
      setWeatherError('Geolocation is not supported in this browser. Search your village or city above.');
      return;
    }
    setGeoLoading(true);
    setWeatherError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setGeoLoading(false);
        setIsMarked(true);
        setSelectedLoc({
          name: 'My Current Location',
          state: 'Detecting village / city…',
          lat,
          lng,
        });
        setMapZoom(11);
        setZoomTrigger((n) => n + 1);
        setInfoOpen(true);
        void resolvePlaceName(lat, lng, 'My Current Location').then((resolved) => {
          const resolvedLoc = { name: resolved.name, state: resolved.state, lat, lng };
          setSelectedLoc((prev) =>
            Math.abs(prev.lat - lat) < 0.0005 && Math.abs(prev.lng - lng) < 0.0005
              ? resolvedLoc
              : prev,
          );
          rememberMarkedPlace(resolvedLoc);
        });
      },
      () => {
        setGeoLoading(false);
        setWeatherPopup({ kind: 'geo-permission' });
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 },
    );
  }

  const currentIcon = normalizeIconUri(current?.weatherCondition?.iconBaseUri);

  // Automatic District-Level Weather Risk Alerts
  const riskAlerts: { level: 'high' | 'warn'; title: string; advice: string }[] = [];
  if (current) {
    const temp = current.temperature?.degrees;
    const hum = current.relativeHumidity;
    const rainPct = current.precipitation?.probability?.percent;
    const rainQty = current.precipitation?.qpf?.quantity;
    const windSpd = current.wind?.speed?.value;

    if (typeof temp === 'number' && temp >= 38) {
      riskAlerts.push({
        level: 'high',
        title: `Heatwave Risk (${temp.toFixed(1)}°C)`,
        advice: 'Irrigate early morning/evening, add organic mulch, and avoid midday spraying.',
      });
    } else if (typeof temp === 'number' && temp <= 10) {
      riskAlerts.push({
        level: 'warn',
        title: `Cold / Frost Risk (${temp.toFixed(1)}°C)`,
        advice: 'Protect sensitive seedlings and vegetable nurseries; apply light evening irrigation.',
      });
    }
    if (
      (typeof rainPct === 'number' && rainPct >= 70) ||
      (typeof rainQty === 'number' && rainQty >= 15)
    ) {
      riskAlerts.push({
        level: 'high',
        title: `Heavy Rain Alert (${rainPct ?? 0}% chance)`,
        advice: 'Pause irrigation and spraying today; clear drainage channels and cover harvested crops.',
      });
    }
    if (typeof hum === 'number' && hum >= 82) {
      riskAlerts.push({
        level: 'warn',
        title: `High Fungal Humidity (${hum}%)`,
        advice: 'Watch lower leaves for blight, mildew, or leaf spot; ensure proper field airflow.',
      });
    }
    if (typeof windSpd === 'number' && windSpd >= 30) {
      riskAlerts.push({
        level: 'warn',
        title: `High Wind Advisory (${windSpd.toFixed(0)} km/h)`,
        advice: 'Delay foliar or pesticide spraying to avoid drift; support banana/tall crops.',
      });
    }
  }

  return (
    <section className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#10241B] dark:text-white md:text-3xl">
            {t.weatherTitle}
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
            {t.weatherSubtitle}
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadWeather(selectedLoc, lang, true)}
          disabled={weatherLoading}
          className="glass-ai-btn glass-sheen inline-flex w-fit cursor-pointer items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold disabled:opacity-60"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${weatherLoading ? 'animate-spin' : ''}`} />
          {selectedLoc.name}
        </button>
      </div>

      {/* Missing Key Guard */}
      {!apiKey && (
        <div className="glass-panel flex items-start gap-3 rounded-2xl border-amber-400/50 bg-amber-50/70 p-5 text-sm text-amber-950 dark:bg-amber-950/30 dark:text-amber-200">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
          <p>
            Google Maps API key (<code className="font-mono text-xs">VITE_GOOGLE_MAPS_API_KEY</code>) is not configured yet. Add it in AI Studio Secrets to enable the live interactive map.
          </p>
        </div>
      )}

      {/* Map + Search + AI Summary Workspace */}
      {apiKey && (
        <APIProvider apiKey={apiKey} language={lang} region="IN">
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
            {/* Left: Search, Presets & Google Map */}
            <div className="space-y-4 xl:col-span-7">
              <div className="glass-panel relative z-30 space-y-3 overflow-visible rounded-2xl p-4">
                <div className="relative z-30 flex flex-col gap-2.5 sm:flex-row">
                  <PlaceSearchInput
                    placeholder={labels.searchHint}
                    onPlaceSelected={handleSelectCity}
                  />
                  <button
                    type="button"
                    onClick={handleUseMyLocation}
                    disabled={geoLoading}
                    className="glass-sub glass-sheen inline-flex h-[44px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 text-xs font-semibold text-[#10241B] dark:text-white disabled:opacity-60"
                  >
                    <LocateFixed className={`h-4 w-4 text-emerald-700 dark:text-[#34D399] ${geoLoading ? 'animate-pulse' : ''}`} />
                    {labels.myLocation}
                  </button>
                </div>

                {/* Quick India Farm City Presets */}
                <div className="relative z-0 flex flex-wrap gap-1.5">
                  {INDIA_AGRI_CITIES.map((city) => {
                    const active =
                      Math.abs(selectedLoc.lat - city.lat) < 0.01 &&
                      Math.abs(selectedLoc.lng - city.lng) < 0.01;
                    return (
                      <button
                        key={city.name}
                        type="button"
                        onClick={() => handleSelectCity(city)}
                        className={`cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                          active
                            ? 'bg-[#10241B] text-white dark:bg-[#34D399] dark:text-[#060E0B]'
                            : 'glass-sub text-slate-700 hover:text-[#10241B] dark:text-slate-200 dark:hover:text-white'
                        }`}
                      >
                        {city.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Explicit-height Google Map Container (prevents 0x0 collapse) */}
              <div className="glass-panel relative z-0 overflow-hidden rounded-2xl p-2">
                {/* Map Interaction Toolbar: Pan (Hand) vs Mark Place (Pin) */}
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2 px-1">
                  <div className="glass-sub inline-flex items-center gap-1 rounded-xl p-1">
                    <button
                      type="button"
                      onClick={() => setPinMode(false)}
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-[11px] font-semibold transition ${
                        !pinMode
                          ? 'bg-[#10241B] text-white dark:bg-[#34D399] dark:text-[#060E0B]'
                          : 'text-slate-700 hover:text-[#10241B] dark:text-slate-200 dark:hover:text-white'
                      }`}
                    >
                      <Hand className="h-3.5 w-3.5" />
                      {labels.panMap}
                    </button>
                    <button
                      type="button"
                      onClick={() => setPinMode(true)}
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-[11px] font-semibold transition ${
                        pinMode
                          ? 'bg-amber-500 text-slate-950 shadow-sm'
                          : 'text-slate-700 hover:text-[#10241B] dark:text-slate-200 dark:hover:text-white'
                      }`}
                    >
                      <Crosshair className="h-3.5 w-3.5" />
                      {labels.markPlace}
                    </button>
                  </div>
                  {markedPlaces.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1">
                      {markedPlaces.slice(0, 3).map((mp) => (
                        <button
                          key={`${mp.lat.toFixed(3)}-${mp.lng.toFixed(3)}`}
                          type="button"
                          onClick={() => {
                            setSelectedLoc(mp);
                            setIsMarked(true);
                            setMapZoom(11);
                            setZoomTrigger((n) => n + 1);
                            setInfoOpen(true);
                          }}
                          className="glass-sub inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-semibold text-amber-800 dark:text-amber-300"
                          title={`${mp.name} (${mp.lat.toFixed(3)}, ${mp.lng.toFixed(3)})`}
                        >
                          <MapPin className="h-3 w-3 shrink-0" />
                          <span className="max-w-[90px] truncate">{mp.name}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="relative h-[460px] w-full overflow-hidden rounded-xl">
                  {pinMode && (
                    <div className="pointer-events-none absolute left-1/2 top-3 z-10 -translate-x-1/2 rounded-full border border-amber-300/80 bg-slate-950/85 px-3.5 py-1.5 text-[11px] font-semibold text-amber-200 shadow-lg backdrop-blur-sm">
                      <span className="inline-flex items-center gap-1.5">
                        <Crosshair className="h-3.5 w-3.5 text-amber-300" />
                        {labels.pinModeBanner}
                      </span>
                    </div>
                  )}
                  <GoogleMap
                    mapId="DEMO_MAP_ID"
                    defaultCenter={INDIA_CENTER}
                    defaultZoom={5}
                    gestureHandling="greedy"
                    streetViewControl={false}
                    mapTypeControl
                    fullscreenControl
                    internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                    onClick={handleMapClick}
                    className="h-full w-full"
                  >
                    <WeatherMapViewport
                      location={selectedLoc}
                      zoom={mapZoom}
                      zoomTrigger={zoomTrigger}
                      pinMode={pinMode}
                    />
                    <WeatherMarkerWithWindow
                      location={selectedLoc}
                      current={current}
                      open={infoOpen}
                      isMarked={isMarked}
                      markedLabel={labels.markedBadge}
                      onToggle={setInfoOpen}
                      onDragEnd={markCoordinate}
                    />
                  </GoogleMap>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 px-2 pt-2.5 text-[11px] text-slate-600 dark:text-slate-300">
                  <span className="flex items-center gap-1.5">
                    <MapPin className={`h-3.5 w-3.5 ${isMarked ? 'text-amber-500' : 'text-emerald-700 dark:text-[#34D399]'}`} />
                    {labels.tapMapHint}
                  </span>
                  <span className="font-mono tabular-nums">
                    {selectedLoc.lat.toFixed(4)}°N, {selectedLoc.lng.toFixed(4)}°E
                  </span>
                </div>

                {/* Live Selected Area Strip Directly Below the India Map */}
                <div className="glass-sub mt-3 grid grid-cols-2 gap-2.5 rounded-xl p-3 sm:grid-cols-6">
                  <button
                    type="button"
                    onClick={() => current && setWeatherPopup({ kind: 'current' })}
                    className="col-span-2 flex cursor-pointer flex-col justify-center rounded-lg px-1 py-0.5 text-left transition hover:bg-white/40 dark:hover:bg-white/10 sm:col-span-2"
                  >
                    <p className="flex items-center gap-1 truncate text-[10px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-[#34D399]">
                      {isMarked && <MapPin className="h-3 w-3 shrink-0 text-amber-500" />}
                      {isMarked ? `${labels.markedBadge} · ${selectedLoc.state || 'India'}` : selectedLoc.state || 'India'}
                    </p>
                    <p className="truncate font-display text-sm font-bold text-[#10241B] dark:text-white">
                      {selectedLoc.name}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => current && setWeatherPopup({ kind: 'current' })}
                    className="cursor-pointer rounded-lg bg-white/45 px-2.5 py-1.5 text-left transition hover:scale-[1.03] hover:bg-white/70 dark:bg-white/5 dark:hover:bg-white/15"
                  >
                    <p className="text-[9px] font-semibold uppercase text-slate-500 dark:text-slate-400">
                      Temp
                    </p>
                    <p className="font-mono text-sm font-bold tabular-nums text-[#10241B] dark:text-white">
                      {fmtNum(current?.temperature?.degrees, '°C', 1)}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      current &&
                      setWeatherPopup({
                        kind: 'metric',
                        title: labels.feelsLike,
                        value: fmtNum(current?.feelsLikeTemperature?.degrees, '°C', 1),
                        note: `Actual air temperature is ${fmtNum(current?.temperature?.degrees, '°C', 1)} in ${selectedLoc.name}.`,
                        tip: 'Schedule manual spraying and weeding during cooler morning or evening hours to reduce heat stress.',
                        prompt: `How should I adjust farm work when it feels like ${fmtNum(current?.feelsLikeTemperature?.degrees, '°C', 1)} in ${selectedLoc.name}?`,
                      })
                    }
                    className="cursor-pointer rounded-lg bg-white/45 px-2.5 py-1.5 text-left transition hover:scale-[1.03] hover:bg-white/70 dark:bg-white/5 dark:hover:bg-white/15"
                  >
                    <p className="text-[9px] font-semibold uppercase text-slate-500 dark:text-slate-400">
                      {labels.feelsLike}
                    </p>
                    <p className="font-mono text-sm font-bold tabular-nums text-[#10241B] dark:text-white">
                      {fmtNum(current?.feelsLikeTemperature?.degrees, '°C', 1)}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      current &&
                      setWeatherPopup({
                        kind: 'metric',
                        title: labels.humidity,
                        value: fmtNum(current?.relativeHumidity, '%'),
                        note: 'Relative humidity measures moisture suspended in air around your crops.',
                        tip: 'Above 80% increases fungal risk (blight/mildew); keep row spacing clear and inspect lower leaves.',
                        prompt: `What fungal precautions should I take at ${fmtNum(current?.relativeHumidity, '%')} humidity in ${selectedLoc.name}?`,
                      })
                    }
                    className="cursor-pointer rounded-lg bg-white/45 px-2.5 py-1.5 text-left transition hover:scale-[1.03] hover:bg-white/70 dark:bg-white/5 dark:hover:bg-white/15"
                  >
                    <p className="text-[9px] font-semibold uppercase text-slate-500 dark:text-slate-400">
                      {labels.humidity}
                    </p>
                    <p className="font-mono text-sm font-bold tabular-nums text-sky-700 dark:text-sky-300">
                      {fmtNum(current?.relativeHumidity, '%')}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      current &&
                      setWeatherPopup({
                        kind: 'metric',
                        title: labels.windSpeed,
                        value: fmtNum(current?.wind?.speed?.value, ' km/h', 0),
                        note: `Wind direction: ${current?.wind?.direction?.cardinal || 'Variable'}.`,
                        tip: 'Avoid pesticide/foliar spraying when winds cross 20–25 km/h to prevent drift and wastage.',
                        prompt: `Is ${fmtNum(current?.wind?.speed?.value, ' km/h', 0)} wind safe for spraying crops in ${selectedLoc.name}?`,
                      })
                    }
                    className="cursor-pointer rounded-lg bg-white/45 px-2.5 py-1.5 text-left transition hover:scale-[1.03] hover:bg-white/70 dark:bg-white/5 dark:hover:bg-white/15"
                  >
                    <p className="text-[9px] font-semibold uppercase text-slate-500 dark:text-slate-400">
                      {labels.windSpeed}
                    </p>
                    <p className="font-mono text-sm font-bold tabular-nums text-teal-700 dark:text-teal-300">
                      {fmtNum(current?.wind?.speed?.value, ' km/h', 0)}
                    </p>
                  </button>
                </div>
              </div>
            </div>

            {/* Right: Live Weather Stats + AI Explanation */}
            <div className="space-y-4 xl:col-span-5">
              {/* Current Conditions Hero Card */}
              <div className="glass-panel rounded-2xl p-5">
                {weatherError ? (
                  <div className="flex items-start gap-3 rounded-xl border border-rose-300/70 bg-rose-50/70 p-4 text-xs text-rose-900 dark:border-rose-500/40 dark:bg-rose-500/15 dark:text-rose-200">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                    <p>{weatherError}</p>
                  </div>
                ) : weatherLoading && !current ? (
                  <div className="flex h-36 items-center justify-center text-sm text-slate-500 dark:text-slate-300">
                    Loading live weather for {selectedLoc.name}…
                  </div>
                ) : current ? (
                  <div className="space-y-4">
                    <button
                      type="button"
                      onClick={() => setWeatherPopup({ kind: 'current' })}
                      className="flex w-full cursor-pointer items-start justify-between gap-3 rounded-xl p-1.5 text-left transition hover:bg-white/45 dark:hover:bg-white/10"
                      title="Click for full weather popup"
                    >
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-[#34D399]">
                          {selectedLoc.state || 'India'}
                        </p>
                        <h2 className="mt-0.5 font-display text-xl font-bold text-[#10241B] dark:text-white">
                          {selectedLoc.name}
                        </h2>
                        <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">
                          {current.weatherCondition?.description?.text || 'Live conditions'}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {currentIcon && (
                          <img
                            src={currentIcon}
                            alt={current.weatherCondition?.description?.text || 'Weather'}
                            referrerPolicy="no-referrer"
                            className="h-12 w-12"
                          />
                        )}
                        <span className="font-mono text-4xl font-extrabold tabular-nums text-[#10241B] dark:text-white">
                          {fmtNum(current.temperature?.degrees, '°', 0)}
                        </span>
                      </div>
                    </button>

                    {/* Automatic District Risk Alerts (clickable Liquid Glass popups) */}
                    {riskAlerts.length > 0 && (
                      <div className="space-y-2">
                        {riskAlerts.map((al) => (
                          <button
                            key={al.title}
                            type="button"
                            onClick={() =>
                              setWeatherPopup({
                                kind: 'alert',
                                level: al.level,
                                title: al.title,
                                advice: al.advice,
                              })
                            }
                            className={`flex w-full cursor-pointer items-start gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-xs transition hover:scale-[1.01] ${
                              al.level === 'high'
                                ? 'liquid-warning-high text-rose-950 dark:text-rose-100'
                                : 'liquid-warning-amber text-amber-950 dark:text-[#F6D38A]'
                            }`}
                          >
                            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                            <div>
                              <p className="font-bold">{al.title}</p>
                              <p className="mt-0.5 opacity-90">{al.advice}</p>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Metrics Grid (click any tile for a Liquid Glass detail popup) */}
                    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                      <button
                        type="button"
                        onClick={() =>
                          setWeatherPopup({
                            kind: 'metric',
                            title: labels.feelsLike,
                            value: fmtNum(current.feelsLikeTemperature?.degrees, '°C', 1),
                            note: `Actual temperature is ${fmtNum(current.temperature?.degrees, '°C', 1)}.`,
                            tip: 'Plan heavy field labour before 10 AM or after 4 PM during high apparent heat.',
                            prompt: `How should I schedule farm work when feels-like temperature is ${fmtNum(current.feelsLikeTemperature?.degrees, '°C', 1)} in ${selectedLoc.name}?`,
                          })
                        }
                        className="glass-sub glass-hover cursor-pointer rounded-xl p-3 text-left"
                      >
                        <span className="flex items-center gap-1 text-[10px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          <Thermometer className="h-3 w-3 text-emerald-700 dark:text-[#34D399]" />
                          {labels.feelsLike}
                        </span>
                        <p className="mt-1 font-mono text-sm font-bold tabular-nums text-[#10241B] dark:text-white">
                          {fmtNum(current.feelsLikeTemperature?.degrees, '°C', 1)}
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setWeatherPopup({
                            kind: 'metric',
                            title: labels.humidity,
                            value: fmtNum(current.relativeHumidity, '%'),
                            note: 'High humidity traps moisture on leaf surfaces overnight.',
                            tip: 'Watch for leaf blight or powdery mildew above 80% humidity; ensure clean airflow.',
                            prompt: `At ${fmtNum(current.relativeHumidity, '%')} humidity in ${selectedLoc.name}, what disease checks should I run?`,
                          })
                        }
                        className="glass-sub glass-hover cursor-pointer rounded-xl p-3 text-left"
                      >
                        <span className="flex items-center gap-1 text-[10px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          <Droplets className="h-3 w-3 text-sky-600 dark:text-sky-300" />
                          {labels.humidity}
                        </span>
                        <p className="mt-1 font-mono text-sm font-bold tabular-nums text-[#10241B] dark:text-white">
                          {fmtNum(current.relativeHumidity, '%')}
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setWeatherPopup({
                            kind: 'metric',
                            title: labels.rainChance,
                            value: fmtNum(current.precipitation?.probability?.percent, '%'),
                            note: `Expected rain volume: ${fmtNum(current.precipitation?.qpf?.quantity, ' mm', 1)}.`,
                            tip: 'Pause irrigation and foliar spraying when rain probability crosses 50%.',
                            prompt: `Rain chance is ${fmtNum(current.precipitation?.probability?.percent, '%')} in ${selectedLoc.name}. Should I irrigate or spray today?`,
                          })
                        }
                        className="glass-sub glass-hover cursor-pointer rounded-xl p-3 text-left"
                      >
                        <span className="flex items-center gap-1 text-[10px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          <CloudRain className="h-3 w-3 text-sky-600 dark:text-sky-300" />
                          {labels.rainChance}
                        </span>
                        <p className="mt-1 font-mono text-sm font-bold tabular-nums text-[#10241B] dark:text-white">
                          {fmtNum(current.precipitation?.probability?.percent, '%')}
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setWeatherPopup({
                            kind: 'metric',
                            title: labels.windSpeed,
                            value: `${fmtNum(current.wind?.speed?.value, ' km/h', 0)}${current.wind?.direction?.cardinal ? ` ${current.wind.direction.cardinal}` : ''}`,
                            note: `Gust speed: ${fmtNum(current.wind?.gust?.value, ' km/h', 0)}.`,
                            tip: 'Best spraying window is when wind speed stays gently below 12–15 km/h.',
                            prompt: `Wind is ${fmtNum(current.wind?.speed?.value, ' km/h', 0)} in ${selectedLoc.name}. Is it safe to spray pesticides today?`,
                          })
                        }
                        className="glass-sub glass-hover cursor-pointer rounded-xl p-3 text-left"
                      >
                        <span className="flex items-center gap-1 text-[10px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          <Wind className="h-3 w-3 text-teal-600 dark:text-teal-300" />
                          {labels.windSpeed}
                        </span>
                        <p className="mt-1 font-mono text-sm font-bold tabular-nums text-[#10241B] dark:text-white">
                          {fmtNum(current.wind?.speed?.value, ' km/h', 0)}
                          {current.wind?.direction?.cardinal ? ` ${current.wind.direction.cardinal}` : ''}
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setWeatherPopup({
                            kind: 'metric',
                            title: labels.uvIndex,
                            value: fmtNum(current.uvIndex, ''),
                            note: 'UV index indicates sunlight intensity peaking around midday.',
                            tip: 'Above UV 7, protect young seedlings with shade net and keep farmers hydrated with hats.',
                            prompt: `UV index is ${fmtNum(current.uvIndex, '')} in ${selectedLoc.name}. Any precautions for seedlings and field workers?`,
                          })
                        }
                        className="glass-sub glass-hover cursor-pointer rounded-xl p-3 text-left"
                      >
                        <span className="flex items-center gap-1 text-[10px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          <Sun className="h-3 w-3 text-amber-600 dark:text-amber-300" />
                          {labels.uvIndex}
                        </span>
                        <p className="mt-1 font-mono text-sm font-bold tabular-nums text-[#10241B] dark:text-white">
                          {fmtNum(current.uvIndex, '')}
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setWeatherPopup({
                            kind: 'metric',
                            title: labels.cloudCover,
                            value: fmtNum(current.cloudCover, '%'),
                            note: 'Cloud cover reduces evaporation and direct soil heating.',
                            tip: 'Prolonged overcast skies slow grain drying; keep harvested produce ventilated indoors.',
                            prompt: `Cloud cover is ${fmtNum(current.cloudCover, '%')} in ${selectedLoc.name}. How does this affect sun-drying crops?`,
                          })
                        }
                        className="glass-sub glass-hover cursor-pointer rounded-xl p-3 text-left"
                      >
                        <span className="flex items-center gap-1 text-[10px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          <CloudSun className="h-3 w-3 text-slate-500 dark:text-slate-300" />
                          {labels.cloudCover}
                        </span>
                        <p className="mt-1 font-mono text-sm font-bold tabular-nums text-[#10241B] dark:text-white">
                          {fmtNum(current.cloudCover, '%')}
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setWeatherPopup({
                            kind: 'metric',
                            title: labels.pressure,
                            value: fmtNum(current.airPressure?.meanSeaLevelMillibars, ' hPa', 0),
                            note: 'Sea-level atmospheric pressure helps spot approaching rain systems.',
                            tip: 'Rapidly falling pressure below 1005 hPa often signals gusts, cloud buildup, or rain.',
                            prompt: `Atmospheric pressure is ${fmtNum(current.airPressure?.meanSeaLevelMillibars, ' hPa', 0)} in ${selectedLoc.name}. What does that suggest for farm planning?`,
                          })
                        }
                        className="glass-sub glass-hover cursor-pointer rounded-xl p-3 text-left"
                      >
                        <span className="flex items-center gap-1 text-[10px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          <Gauge className="h-3 w-3 text-slate-500 dark:text-slate-300" />
                          {labels.pressure}
                        </span>
                        <p className="mt-1 font-mono text-sm font-bold tabular-nums text-[#10241B] dark:text-white">
                          {fmtNum(current.airPressure?.meanSeaLevelMillibars, ' hPa', 0)}
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setWeatherPopup({
                            kind: 'metric',
                            title: labels.visibility,
                            value: fmtNum(current.visibility?.distance, ' km', 0),
                            note: 'Lower visibility usually comes from fog, mist, dust, or heavy rain.',
                            tip: 'Foggy mornings slow pollen drying — inspect early vegetables for late blight.',
                            prompt: `Visibility is ${fmtNum(current.visibility?.distance, ' km', 0)} in ${selectedLoc.name}. Any advice for transport or crop care?`,
                          })
                        }
                        className="glass-sub glass-hover cursor-pointer rounded-xl p-3 text-left"
                      >
                        <span className="flex items-center gap-1 text-[10px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          <Eye className="h-3 w-3 text-slate-500 dark:text-slate-300" />
                          {labels.visibility}
                        </span>
                        <p className="mt-1 font-mono text-sm font-bold tabular-nums text-[#10241B] dark:text-white">
                          {fmtNum(current.visibility?.distance, ' km', 0)}
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setWeatherPopup({
                            kind: 'metric',
                            title: labels.dewPoint,
                            value: fmtNum(current.dewPoint?.degrees, '°C', 1),
                            note: 'Dew point shows when moisture condenses onto leaves overnight.',
                            tip: 'When dew point stays close to night temperature, morning leaf wetness fuels fungal spores.',
                            prompt: `Dew point is ${fmtNum(current.dewPoint?.degrees, '°C', 1)} in ${selectedLoc.name}. Should I monitor crops for leaf wetness?`,
                          })
                        }
                        className="glass-sub glass-hover cursor-pointer rounded-xl p-3 text-left"
                      >
                        <span className="flex items-center gap-1 text-[10px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          <Compass className="h-3 w-3 text-slate-500 dark:text-slate-300" />
                          {labels.dewPoint}
                        </span>
                        <p className="mt-1 font-mono text-sm font-bold tabular-nums text-[#10241B] dark:text-white">
                          {fmtNum(current.dewPoint?.degrees, '°C', 1)}
                        </p>
                      </button>
                    </div>
                  </div>
                ) : null}
              </div>

              {/* AI Weather Summary & Farming Explanation Card */}
              <div className="glass-panel space-y-3 rounded-2xl p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="flex items-center gap-2 font-display text-base font-bold text-[#10241B] dark:text-white">
                      <Sparkles className="h-4 w-4 text-emerald-700 dark:text-[#34D399]" />
                      {labels.aiSummaryTitle}
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                      {labels.aiSummarySubtitle}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={aiLoading || !current}
                    onClick={() =>
                      current && void requestAiSummary(selectedLoc, current, forecastDays, lang)
                    }
                    className="glass-ai-btn shrink-0 cursor-pointer rounded-lg px-2.5 py-1.5 text-[11px] font-semibold disabled:opacity-50"
                  >
                    <RefreshCw className={`inline h-3 w-3 ${aiLoading ? 'animate-spin' : ''}`} />
                  </button>
                </div>

                {aiLoading && (
                  <div className="glass-sub rounded-xl p-4 text-xs text-slate-600 dark:text-slate-300">
                    Analyzing live weather conditions for {selectedLoc.name}…
                  </div>
                )}

                {!aiLoading && aiError && (
                  <div className="rounded-xl border border-amber-300/70 bg-amber-50/75 p-3.5 text-xs text-amber-950 dark:border-amber-500/35 dark:bg-amber-950/30 dark:text-amber-200">
                    {aiError}
                  </div>
                )}

                {!aiLoading && aiSummary && (
                  <div className="glass-sub whitespace-pre-wrap rounded-xl p-4 text-xs leading-relaxed text-[#10241B] dark:text-slate-100">
                    {aiSummary}
                  </div>
                )}

                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      onAskAi(
                        `Based on live weather in ${selectedLoc.name} (${current?.temperature?.degrees ?? '?'}°C, humidity ${current?.relativeHumidity ?? '?'}%, rain chance ${current?.precipitation?.probability?.percent ?? '?'}%), which crops, spraying schedule, and irrigation method fit best this week?`,
                      )
                    }
                    className="glass-ai-btn glass-sheen inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    {labels.askAiFollowup}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* 5-Day Forecast Strip */}
          {forecastDays.length > 0 && (
            <div className="glass-panel rounded-2xl p-5">
              <h2 className="font-display text-lg font-bold text-[#10241B] dark:text-white">
                {labels.forecastTitle}
              </h2>
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                {forecastDays.map((day, idx) => {
                  const icon = normalizeIconUri(day.daytimeForecast?.weatherCondition?.iconBaseUri);
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setWeatherPopup({ kind: 'forecast', day, idx })}
                      className="glass-sub glass-hover flex cursor-pointer flex-col gap-2 rounded-xl p-3.5 text-left"
                    >
                      <p className="text-xs font-bold text-[#10241B] dark:text-white">
                        {formatDayLabel(day.displayDate)}
                      </p>
                      <div className="flex items-center gap-2">
                        {icon && (
                          <img
                            src={icon}
                            alt={day.daytimeForecast?.weatherCondition?.description?.text || 'Day weather'}
                            referrerPolicy="no-referrer"
                            className="h-8 w-8"
                          />
                        )}
                        <div className="font-mono text-sm font-bold tabular-nums text-[#10241B] dark:text-white">
                          <span>{fmtNum(day.maxTemperature?.degrees, '°', 0)}</span>
                          <span className="ml-1 text-xs font-normal text-slate-500 dark:text-slate-400">
                            / {fmtNum(day.minTemperature?.degrees, '°', 0)}
                          </span>
                        </div>
                      </div>
                      <p className="line-clamp-2 text-[11px] text-slate-600 dark:text-slate-300">
                        {day.daytimeForecast?.weatherCondition?.description?.text || '—'}
                      </p>
                      <div className="mt-auto flex items-center justify-between pt-1 font-mono text-[10px] text-slate-600 dark:text-slate-300">
                        <span className="flex items-center gap-1">
                          <CloudRain className="h-3 w-3 text-sky-600 dark:text-sky-300" />
                          {fmtNum(day.daytimeForecast?.precipitation?.probability?.percent, '%')}
                        </span>
                        <span className="flex items-center gap-1">
                          <Droplets className="h-3 w-3 text-emerald-700 dark:text-[#34D399]" />
                          {fmtNum(day.daytimeForecast?.relativeHumidity, '%')}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* How It Works Explanation Box */}
          <div className="glass-panel rounded-2xl p-5">
            <h3 className="font-display text-sm font-bold text-[#10241B] dark:text-white">
              {labels.howToUseTitle}
            </h3>
            <p className="mt-1.5 max-w-4xl text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {labels.howToUseBody}
            </p>
          </div>
        </APIProvider>
      )}

      {/* Liquid Glass Weather, Forecast, Warning & Permission Popup */}
      {weatherPopup && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setWeatherPopup(null)}
        >
          <div
            className="glass-panel-strong w-full max-w-md space-y-4 overflow-hidden rounded-2xl p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                {weatherPopup.kind === 'alert' || weatherPopup.kind === 'geo-permission' ? (
                  <ShieldAlert
                    className={`h-5 w-5 shrink-0 ${
                      weatherPopup.kind === 'alert' && weatherPopup.level === 'high'
                        ? 'text-rose-600 dark:text-rose-300'
                        : 'text-amber-600 dark:text-amber-300'
                    }`}
                  />
                ) : (
                  <CloudSun className="h-5 w-5 shrink-0 text-emerald-700 dark:text-[#34D399]" />
                )}
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-[#34D399]">
                    {weatherPopup.kind === 'geo-permission'
                      ? 'Location Permission'
                      : `${selectedLoc.name}${selectedLoc.state ? ` · ${selectedLoc.state}` : ''}`}
                  </p>
                  <h3 className="font-display text-lg font-bold text-[#10241B] dark:text-white">
                    {weatherPopup.kind === 'current' && 'Live Weather Details'}
                    {weatherPopup.kind === 'metric' && weatherPopup.title}
                    {weatherPopup.kind === 'forecast' &&
                      formatDayLabel(weatherPopup.day.displayDate)}
                    {weatherPopup.kind === 'alert' && weatherPopup.title}
                    {weatherPopup.kind === 'geo-permission' && 'Allow Location Access'}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setWeatherPopup(null)}
                aria-label="Close popup"
                className="glass-sub cursor-pointer rounded-lg p-1.5 text-slate-600 hover:text-[#10241B] dark:text-slate-300 dark:hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {weatherPopup.kind === 'current' && current && (
              <div className="space-y-3">
                <div className="glass-sub flex items-center justify-between rounded-xl p-4">
                  <div className="flex items-center gap-3">
                    {currentIcon && (
                      <img
                        src={currentIcon}
                        alt="Weather condition"
                        referrerPolicy="no-referrer"
                        className="h-12 w-12"
                      />
                    )}
                    <div>
                      <p className="text-sm font-bold text-[#10241B] dark:text-white">
                        {current.weatherCondition?.description?.text || 'Live conditions'}
                      </p>
                      <p className="font-mono text-[11px] text-slate-600 dark:text-slate-300">
                        {selectedLoc.lat.toFixed(4)}°N, {selectedLoc.lng.toFixed(4)}°E
                      </p>
                    </div>
                  </div>
                  <p className="font-mono text-3xl font-extrabold text-[#10241B] dark:text-white">
                    {fmtNum(current.temperature?.degrees, '°C', 1)}
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="glass-sub rounded-lg p-2.5">
                    <span className="text-slate-500 dark:text-slate-400">{labels.feelsLike}</span>
                    <p className="font-mono font-bold text-[#10241B] dark:text-white">
                      {fmtNum(current.feelsLikeTemperature?.degrees, '°C', 1)}
                    </p>
                  </div>
                  <div className="glass-sub rounded-lg p-2.5">
                    <span className="text-slate-500 dark:text-slate-400">{labels.humidity}</span>
                    <p className="font-mono font-bold text-[#10241B] dark:text-white">
                      {fmtNum(current.relativeHumidity, '%')}
                    </p>
                  </div>
                  <div className="glass-sub rounded-lg p-2.5">
                    <span className="text-slate-500 dark:text-slate-400">{labels.rainChance}</span>
                    <p className="font-mono font-bold text-[#10241B] dark:text-white">
                      {fmtNum(current.precipitation?.probability?.percent, '%')}
                    </p>
                  </div>
                  <div className="glass-sub rounded-lg p-2.5">
                    <span className="text-slate-500 dark:text-slate-400">{labels.windSpeed}</span>
                    <p className="font-mono font-bold text-[#10241B] dark:text-white">
                      {fmtNum(current.wind?.speed?.value, ' km/h', 0)}
                    </p>
                  </div>
                  <div className="glass-sub rounded-lg p-2.5">
                    <span className="text-slate-500 dark:text-slate-400">{labels.uvIndex}</span>
                    <p className="font-mono font-bold text-[#10241B] dark:text-white">
                      {fmtNum(current.uvIndex, '')}
                    </p>
                  </div>
                  <div className="glass-sub rounded-lg p-2.5">
                    <span className="text-slate-500 dark:text-slate-400">{labels.pressure}</span>
                    <p className="font-mono font-bold text-[#10241B] dark:text-white">
                      {fmtNum(current.airPressure?.meanSeaLevelMillibars, ' hPa', 0)}
                    </p>
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      const prompt = `Give me irrigation, spraying, and crop care tips for ${selectedLoc.name} right now (${fmtNum(current.temperature?.degrees, '°C', 1)}, ${fmtNum(current.relativeHumidity, '%')} humidity, ${fmtNum(current.precipitation?.probability?.percent, '%')} rain chance).`;
                      setWeatherPopup(null);
                      onAskAi(prompt);
                    }}
                    className="glass-ai-btn glass-sheen inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    {labels.askAiFollowup}
                  </button>
                </div>
              </div>
            )}

            {weatherPopup.kind === 'metric' && (
              <div className="space-y-3">
                <div className="glass-sub rounded-xl p-4 text-center">
                  <p className="font-mono text-3xl font-extrabold text-[#10241B] dark:text-white">
                    {weatherPopup.value}
                  </p>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                    {weatherPopup.note}
                  </p>
                </div>
                <div className="glass-sub rounded-xl p-3.5 text-xs leading-relaxed text-[#10241B] dark:text-emerald-100">
                  <p className="font-bold text-emerald-700 dark:text-[#34D399]">Farming Tip</p>
                  <p className="mt-1">{weatherPopup.tip}</p>
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const p = weatherPopup.prompt;
                      setWeatherPopup(null);
                      onAskAi(p);
                    }}
                    className="glass-ai-btn glass-sheen inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    {labels.askAiFollowup}
                  </button>
                </div>
              </div>
            )}

            {weatherPopup.kind === 'forecast' && (
              <div className="space-y-3">
                <div className="glass-sub flex items-center justify-between rounded-xl p-4">
                  <div className="flex items-center gap-3">
                    {normalizeIconUri(weatherPopup.day.daytimeForecast?.weatherCondition?.iconBaseUri) && (
                      <img
                        src={normalizeIconUri(weatherPopup.day.daytimeForecast?.weatherCondition?.iconBaseUri) ?? undefined}
                        alt="Forecast weather"
                        referrerPolicy="no-referrer"
                        className="h-11 w-11"
                      />
                    )}
                    <p className="text-sm font-bold text-[#10241B] dark:text-white">
                      {weatherPopup.day.daytimeForecast?.weatherCondition?.description?.text || 'Forecast'}
                    </p>
                  </div>
                  <p className="font-mono text-xl font-extrabold text-[#10241B] dark:text-white">
                    {fmtNum(weatherPopup.day.maxTemperature?.degrees, '°', 0)}{' '}
                    <span className="text-sm font-normal text-slate-500 dark:text-slate-400">
                      / {fmtNum(weatherPopup.day.minTemperature?.degrees, '°', 0)}
                    </span>
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="glass-sub rounded-lg p-2.5">
                    <span className="text-slate-500 dark:text-slate-400">{labels.rainChance}</span>
                    <p className="font-mono font-bold text-[#10241B] dark:text-white">
                      {fmtNum(weatherPopup.day.daytimeForecast?.precipitation?.probability?.percent, '%')}
                    </p>
                  </div>
                  <div className="glass-sub rounded-lg p-2.5">
                    <span className="text-slate-500 dark:text-slate-400">Expected Rain</span>
                    <p className="font-mono font-bold text-[#10241B] dark:text-white">
                      {fmtNum(weatherPopup.day.daytimeForecast?.precipitation?.qpf?.quantity, ' mm', 1)}
                    </p>
                  </div>
                  <div className="glass-sub rounded-lg p-2.5">
                    <span className="text-slate-500 dark:text-slate-400">{labels.humidity}</span>
                    <p className="font-mono font-bold text-[#10241B] dark:text-white">
                      {fmtNum(weatherPopup.day.daytimeForecast?.relativeHumidity, '%')}
                    </p>
                  </div>
                  <div className="glass-sub rounded-lg p-2.5">
                    <span className="text-slate-500 dark:text-slate-400">{labels.windSpeed}</span>
                    <p className="font-mono font-bold text-[#10241B] dark:text-white">
                      {fmtNum(weatherPopup.day.daytimeForecast?.wind?.speed?.value, ' km/h', 0)}
                    </p>
                  </div>
                </div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      const d = formatDayLabel(weatherPopup.day.displayDate);
                      const maxT = fmtNum(weatherPopup.day.maxTemperature?.degrees, '°C', 0);
                      const rainP = fmtNum(weatherPopup.day.daytimeForecast?.precipitation?.probability?.percent, '%');
                      setWeatherPopup(null);
                      onAskAi(
                        `For ${d} in ${selectedLoc.name} (high ${maxT}, rain chance ${rainP}), what farm work should I prioritize or avoid?`,
                      );
                    }}
                    className="glass-ai-btn glass-sheen inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    {labels.askAiFollowup}
                  </button>
                </div>
              </div>
            )}

            {weatherPopup.kind === 'alert' && (
              <div className="space-y-3">
                <div
                  className={`rounded-xl p-4 text-xs leading-relaxed ${
                    weatherPopup.level === 'high'
                      ? 'liquid-warning-high text-rose-950 dark:text-rose-100'
                      : 'liquid-warning-amber text-amber-950 dark:text-[#F6D38A]'
                  }`}
                >
                  <p className="font-bold">Recommended Action</p>
                  <p className="mt-1">{weatherPopup.advice}</p>
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setWeatherPopup(null)}
                    className="glass-sub cursor-pointer rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200"
                  >
                    Close
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const title = weatherPopup.title;
                      setWeatherPopup(null);
                      onAskAi(`There is a "${title}" alert in ${selectedLoc.name}. How do I protect my crops today?`);
                    }}
                    className="glass-ai-btn glass-sheen inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    {labels.askAiFollowup}
                  </button>
                </div>
              </div>
            )}

            {weatherPopup.kind === 'geo-permission' && (
              <div className="space-y-3 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                <div className="liquid-warning-amber rounded-xl p-3.5 text-amber-950 dark:text-[#F6D38A]">
                  Location access is blocked by your browser or device settings.
                </div>
                <ol className="list-decimal space-y-1.5 pl-5">
                  <li>Click the lock or site-settings icon beside the browser address bar.</li>
                  <li>Set <strong>Location</strong> to <strong>Allow</strong>.</li>
                  <li>Tap <strong>Try Again</strong> below, or search your village/district on the map directly.</li>
                </ol>
                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setWeatherPopup(null)}
                    className="glass-sub cursor-pointer rounded-xl px-3.5 py-2 text-xs font-semibold"
                  >
                    Close
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setWeatherPopup(null);
                      handleUseMyLocation();
                    }}
                    className="glass-ai-btn glass-sheen inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
                  >
                    <LocateFixed className="h-3.5 w-3.5" />
                    Try Again
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
