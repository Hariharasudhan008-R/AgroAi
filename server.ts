import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const isProd = process.env.NODE_ENV === 'production';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey =
    process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || process.env.API_KEY || '';
  if (!apiKey.trim()) return null;
  return new GoogleGenAI({
    apiKey: apiKey.trim(),
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

let cachedAudioClient: GoogleGenAI | null = null;
let cachedAudioKey = '';
function getAudioGeminiClient(): GoogleGenAI | null {
  const apiKey = (
    process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || process.env.API_KEY || ''
  ).trim();
  if (!apiKey) return null;
  if (!cachedAudioClient || cachedAudioKey !== apiKey) {
    cachedAudioKey = apiKey;
    cachedAudioClient = new GoogleGenAI({
      apiKey,
      apiVersion: 'v1beta',
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
  }
  return cachedAudioClient;
}

const APP_KNOWLEDGE_BASE = `
You are "Ask AI", the built-in context-aware guide inside AgriProfit AI (Version 1.1.0).
Always reply clearly and concisely in the user's selected language (all 22 official scheduled Indian languages + English, or Tanglish if they type in Tanglish).

About AgriProfit AI v1.1.0 (Liquid Glass Dual-Theme Sidebar Dashboard):
- Purpose: Smart farming profit simulator, subsidy & loan lab, seasonal crop calendar, smart field calculators, and persistent Firebase cloud platform for Indian farmers with a custom liquid-glass leaf-and-arrow logo.
- Workspace Sections (20 sidebar modules):
  1. Overview: Executive KPI dashboard with saved farm plans, projected portfolio profit, average model ROI, compact My Farms / Market Prices / Live Weather snapshot cards, portfolio structure bars, top 4 crop recommendations, quick actions, and recent cloud plans.
  2. Agri Hub (All-in-One): Simple everyday hub uniting 6 easy tools in one place — One-Tap Feature Directory (plus AGRO AI All-Features 4-page Blueprint PDF link), Pest & Disease Quick Guide, Soil & pH Interactive Checker (4.0–9.0), 8-Step Season Checklist, Govt Schemes & Kisan Call Centre (1800-180-1551), and Quick Daily Farm Diary.
  3. My Farms: Private Firestore farm profile manager (/users/{uid}/farms) to add/edit/delete plots, one-click "Simulate Profit" handoff, and transparent Formula-Based Profit Predictor (estimates only).
  4. Live Weather: Interactive Google Maps Platform map of India with PlaceAutocompleteElement search, tap-anywhere map selection, live Google Maps Weather API current conditions, 5-day forecast, and AI weather summary & farming explanation.
  5. Market Prices: Filter crop and mandi prices per quintal with KPI strip, interactive SVG price trend chart, and Agmarknet/e-NAM verification links. Backed by /market_prices with sample reference fallback clearly labeled.
  6. Profit Simulator (Planner): Adjust State, Soil, Water, Land size (with local unit conversion), Season, Budget, and Focus to rank all 79 pan-India crops and agri-ventures with search, sort, grouped SVG comparison chart, and Farm Vault PIN lock.
  7. Compare & 3-Year Forecast: Side-by-side comparison of up to 3 crops or agri-businesses showing suitability score, intercropping advice, eligible subsidy mapping (/subsidies), and a 3-year cumulative profit forecast chart (estimates only).
  8. Smart Irrigation (IoT Console): Soil moisture sensor zone manager (/users/{uid}/sensors), Auto/Manual pump toggle with live timer, watering session event log (/users/{uid}/irrigation_events), and water usage bar chart. Explicitly labeled manual/cloud-logged until ESP32/MQTT hardware is connected.
  9. Scenario Lab: Subsidy, KCC Agri-Loan EMI & Market Stress-Test simulator.
  10. Crop Calendar: Interactive 12-month Kharif / Rabi / Zaid / Year-Round matrix.
  11. Smart Tools: 2-Crop comparator, Drip savings calculator, Organic & NPK estimator, and Indian Land/Mandi unit converter.
  12. Reports & PDF Export: Prediction history KPIs, side-by-side comparison table, real client-side PDF report download (jsPDF), CSV & JSON export, and blueprint PDF link.
  13. Demo Videos: Tutorial and demo video library with 23-language translation support.
  14. Demo Images: Farm photo gallery.
  15. My Plans (Database): Private cloud workspace scoped strictly to the signed-in user.
  16. Global Sources: 18 curated global & Indian agricultural portals.
  17. How To Use Dashboard: Complete company onboarding guide with 30 step-by-step sample images and 3 lengthy chaptered walkthrough videos dubbed in all 23 Indian languages using 10 selectable AI voice models (5 Male + 5 Female). Plans & Billing / Subscriptions have been completely removed; all core modules are free under the MIT License.
  18. Support & Alerts: Ask AI chatbot, WhatsApp, Tamil helpline (1800-180-1551), FAQ videos, Field Agent Visit / Support Tickets (/users/{uid}/support_tickets), Weather/Soil/Irrigation/Subsidy Alerts (/users/{uid}/alerts), and in-app 1–5 star CSAT + 0–10 NPS Feedback (/users/{uid}/feedback).
  19. Account: Profile editor with the glossy green leaf-and-chart app icon, Sign In / Sign Up (Email & Password, Google, Phone OTP), verification banner, password change, and Farm Vault PIN setup.

Multi-Language & Theme:
- Supports 23 languages (English + all 22 official scheduled Indian languages) via the sidebar language selector and voice input inside Ask AI.
- Styled in a frosted Liquid Glass dual-theme interface with ambient emerald/gold aurora backdrop, translucent specular cards, sheen accents, and light/dark toggle (dark Midnight Glass default and light Daylight Glass).

Security & Login:
- Firebase Authentication: Google Sign-In (popup, ready immediately) and Phone OTP (requires enabling Phone provider + Authorized Domains in Firebase Console).
- Firebase Firestore with strict owner-only security rules, server timestamps, validation, immutable audit logs, and verified Admin RBAC.

When giving farm profit estimates, remind users that figures are planning benchmarks and recommend verifying live mandi prices on Agmarknet/e-NAM and local soil reports before investing.

ALL-AGRICULTURE & VALUE-ADDED EXPERT MANDATE:
- You MUST answer ANY agriculture, horticulture, farming, livestock, dairy, poultry, fisheries, beekeeping, mushroom, soil, fertilizer, organic farming, pest/disease control, irrigation, weather, govt scheme, subsidy, market price, post-harvest, food processing, FSSAI, PMFME, ODOP, APEDA, packaging, drying, shelf-life, machinery, or farm business question thoroughly and practically. Never say "I can only answer app navigation questions."
- Whenever asked about a crop or farming task, include exact materials/inputs needed (seeds/saplings, manure, drip/mulch, tools, organic/pest control), rough Indian cost range, AND low-budget sourcing tips (KVK, State Horticulture nurseries, PACS/IFFCO/KRIBHCO, CHC custom hiring centers, PMKSY/PM-KUSUM subsidies, DIY Jeevamrutham/vermicompost, FPO bulk buying).
- Whenever asked about a value-added food product, include the ideal place/room size & climate situation (humidity/temp/ventilation), required materials/machinery/packaging, FSSAI/labeling note, peak-harvest buying window, AND low-budget sourcing tips (mandi B-grade glut lots, CFTRI/IIFPT/NIFTEM/KVK Common Incubation Centers, PMFME 35% grant, local SS fabricators, wholesale cluster jars/pouches, Udyam + Basic FSSAI).
- Keep explanations practical, farmer-friendly, structured with short bullet points, and directly tailored to Indian conditions and budgets.
`.trim();

const LANG_NAMES: Record<string, string> = {
  en: 'English',
  ta: 'Tamil (தமிழ்)',
  hi: 'Hindi (हिन्दी)',
  te: 'Telugu (తెలుగు)',
  kn: 'Kannada (ಕನ್ನಡ)',
  ml: 'Malayalam (മലയാളം)',
  bn: 'Bengali (বাংলা)',
  mr: 'Marathi (मराठी)',
  gu: 'Gujarati (ગુજરાતી)',
  pa: 'Punjabi (ਪੰਜਾਬੀ)',
  or: 'Odia (ଓଡ଼ିଆ)',
  as: 'Assamese (অসমীয়া)',
  ur: 'Urdu (اردو)',
  mai: 'Maithili (मैथिली)',
  sa: 'Sanskrit (संस्कृतम्)',
  kok: 'Konkani (कोंकणी)',
  ne: 'Nepali (नेपाली)',
  mni: 'Manipuri (মৈতৈলোন্)',
  brx: 'Bodo (बरʼ)',
  doi: 'Dogri (डोगरी)',
  ks: 'Kashmiri (कॉशुर / کٲشُر)',
  sd: 'Sindhi (सिंधी / سنڌي)',
  sat: 'Santali (ᱥᱟᱱᱛᱟᱲᱤ)',
};

const WEATHER_API_LANGS = new Set([
  'en',
  'ta',
  'hi',
  'te',
  'kn',
  'ml',
  'bn',
  'mr',
  'gu',
  'pa',
  'ur',
]);

function readNum(obj: unknown, pathKeys: string[]): number | null {
  let cur: unknown = obj;
  for (const key of pathKeys) {
    if (!cur || typeof cur !== 'object') return null;
    cur = (cur as Record<string, unknown>)[key];
  }
  return typeof cur === 'number' && Number.isFinite(cur) ? cur : null;
}

function readStr(obj: unknown, pathKeys: string[]): string | null {
  let cur: unknown = obj;
  for (const key of pathKeys) {
    if (!cur || typeof cur !== 'object') return null;
    cur = (cur as Record<string, unknown>)[key];
  }
  return typeof cur === 'string' && cur.trim() ? cur.trim() : null;
}

function buildRuleBasedWeatherSummary(
  locationName: string,
  lang: string,
  current: Record<string, unknown>,
  forecast: unknown[],
): string {
  const temp = readNum(current, ['temperature', 'degrees']);
  const feels = readNum(current, ['feelsLikeTemperature', 'degrees']);
  const humidity = readNum(current, ['relativeHumidity']);
  const rainPct = readNum(current, ['precipitation', 'probability', 'percent']);
  const wind = readNum(current, ['wind', 'speed', 'value']);
  const uv = readNum(current, ['uvIndex']);
  const clouds = readNum(current, ['cloudCover']);
  const condition =
    readStr(current, ['weatherCondition', 'description', 'text']) ||
    readStr(current, ['weatherCondition', 'type']) ||
    'Clear conditions';

  let maxRainNext5 = rainPct ?? 0;
  let peakTempNext5 = temp ?? 0;
  let rainyDays = 0;
  for (const d of forecast) {
    const dayRain =
      readNum(d, ['daytimeForecast', 'precipitation', 'probability', 'percent']) ?? 0;
    const dayHigh = readNum(d, ['maxTemperature', 'degrees']) ?? 0;
    if (dayRain > maxRainNext5) maxRainNext5 = dayRain;
    if (dayHigh > peakTempNext5) peakTempNext5 = dayHigh;
    if (dayRain >= 45) rainyDays += 1;
  }

  const tStr = temp !== null ? `${temp.toFixed(1)}°C` : 'N/A';
  const fStr = feels !== null ? `${feels.toFixed(1)}°C` : tStr;
  const hStr = humidity !== null ? `${Math.round(humidity)}%` : 'N/A';
  const rStr = rainPct !== null ? `${Math.round(rainPct)}%` : 'N/A';
  const wStr = wind !== null ? `${wind.toFixed(0)} km/h` : 'N/A';
  const uvStr = uv !== null ? `${uv}` : 'N/A';
  const cStr = clouds !== null ? `${Math.round(clouds)}%` : 'N/A';

  const highRain = (rainPct ?? 0) >= 50;
  const medRain = (rainPct ?? 0) >= 25 && (rainPct ?? 0) < 50;
  const highHeat = (temp ?? 0) >= 35;
  const windy = (wind ?? 0) >= 20;
  const humid = (humidity ?? 0) >= 75;

  if (lang === 'ta') {
    const irrig = highRain
      ? 'மழை வாய்ப்பு அதிகம் என்பதால் இன்று பாசனத்தை நிறுத்தி வடிகால் வழிகளைச் சரிசெய்யவும்.'
      : highHeat
        ? 'வெப்பம் அதிகமாக உள்ளதால் அதிகாலை அல்லது மாலை வேளையில் சொட்டு நீர் பாசனம் செய்யவும்.'
        : 'மண் ஈரப்பதத்தை சரிபார்த்து தேவைக்கு ஏற்ப மட்டும் லேசான பாசனம் வழங்கவும்.';
    const spray =
      highRain || windy
        ? 'மழை அல்லது பலத்த காற்று காரணமாக மருந்து / இலைவழி உரம் தெளிப்பதைத் தள்ளி வைக்கவும்.'
        : 'காலை 6–9 மணிக்குள் அல்லது மாலை 4 மணிக்குப் பிறகு மருந்து தெளிக்க உகந்த நேரம்.';
    const fungal = humid
      ? 'காற்றில் ஈரப்பதம் அதிகம் — இலைப் புள்ளி / பூஞ்சை நோய்களைக் கண்காணிக்கவும்.'
      : 'ஈரப்பதம் சாதாரண அளவில் உள்ளதால் காற்றோட்டம் மற்றும் பயிர் வளர்ச்சி சீராக இருக்கும்.';
    return [
      `1. விரைவு சுருக்கம் (${locationName})`,
      `• தற்போதைய வெப்பநிலை ${tStr} (உணரப்படும் வெப்பம் ${fStr}), வானிலை: ${condition}.`,
      `• ஈரப்பதம் ${hStr}, மழை வாய்ப்பு ${rStr}, காற்று வேகம் ${wStr}, மேகமூட்டம் ${cStr}, UV ${uvStr}.`,
      '',
      '2. உங்கள் விவசாயத்தில் இதன் தாக்கம்',
      `• பாசனம்: ${irrig}`,
      `• மருந்து தெளித்தல்: ${spray}`,
      `• பயிர் பாதுகாப்பு: ${fungal}`,
      '',
      '3. அடுத்த 3–5 நாள் செயல் திட்டம்',
      rainyDays >= 2
        ? `• அடுத்த 5 நாட்களில் ${rainyDays} நாட்கள் மழை வாய்ப்பு (அதிகபட்சம் ${Math.round(maxRainNext5)}%) — அறுவடை செய்த தானியங்களை பாதுகாப்பாக உலர வைக்கவும்.`
        : `• அடுத்த 5 நாட்களில் மழை வாய்ப்பு குறைவு (அதிகபட்சம் ${Math.round(maxRainNext5)}%) — களை எடுத்தல், உரம் மற்றும் அறுவடைக்கு ஏற்ற காலம்.`,
      `• அதிகபட்ச வெப்பம் சுமார் ${peakTempNext5.toFixed(0)}°C வரை செல்லக்கூடும் — நிலத்திற்கு மூடாக்கு (Mulching) இடவும்.`,
      '• மழை மற்றும் உள்ளூர் மண்டி விலையை Agmarknet / e-NAM-இல் சரிபார்த்து முடிவு எடுங்கள்.',
    ].join('\n');
  }

  if (lang === 'hi') {
    const irrig = highRain
      ? 'बारिश की संभावना अधिक है — आज सिंचाई रोकें और जल निकासी की जांच करें।'
      : highHeat
        ? 'तापमान अधिक है — सुबह या शाम को ही ड्रिप सिंचाई करें।'
        : 'मिट्टी की नमी जांचकर आवश्यकतानुसार हल्की सिंचाई दें।';
    const spray =
      highRain || windy
        ? 'तेज़ हवा या बारिश की संभावना के कारण कीटनाशक / फोलियर स्प्रे अभी टाल दें।'
        : 'सुबह 6–9 बजे या शाम 4 बजे के बाद छिड़काव के लिए अनुकूल समय है।';
    return [
      `1. त्वरित सारांश (${locationName})`,
      `• तापमान ${tStr} (महसूस ${fStr}), मौसम: ${condition}।`,
      `• आर्द्रता ${hStr}, बारिश की संभावना ${rStr}, हवा ${wStr}, बादल ${cStr}, UV ${uvStr}।`,
      '',
      '2. खेती पर प्रभाव',
      `• सिंचाई: ${irrig}`,
      `• छिड़काव: ${spray}`,
      `• फसल सुरक्षा: ${humid ? 'अधिक नमी से फफूंद रोगों की निगरानी करें।' : 'नमी सामान्य है, फसल के लिए अनुकूल स्थिति।'}` ,
      '',
      '3. अगले 3–5 दिनों की योजना',
      rainyDays >= 2
        ? `• अगले 5 दिनों में ${rainyDays} दिन बारिश संभव (अधिकतम ${Math.round(maxRainNext5)}%) — अनाज व कटी फसल ढककर रखें।`
        : `• अगले 5 दिनों में बारिश की संभावना कम (अधिकतम ${Math.round(maxRainNext5)}%) — कटाई, निराई व सुखाई के लिए उपयुक्त।`,
      `• अधिकतम तापमान लगभग ${peakTempNext5.toFixed(0)}°C तक रह सकता है — मल्चिंग का उपयोग करें।`,
      '• निवेश से पहले Agmarknet / e-NAM पर ताज़ा मंडी भाव अवश्य देखें।',
    ].join('\n');
  }

  const irrig = highRain
    ? 'Rain probability is high — pause irrigation today and clear field drainage channels.'
    : highHeat
      ? 'Heat stress risk is elevated — irrigate strictly early morning or late evening using drip if available.'
      : 'Check topsoil moisture first; apply light targeted watering only where soil feels dry.';
  const spray =
    highRain || windy
      ? 'Delay pesticide or foliar nutrient sprays due to rain wash-off or wind drift risk.'
      : 'Favorable low-drift window during early morning (6–9 AM) or after 4 PM for spraying.';
  const harvest = highRain
    ? 'Avoid open sun-drying today; cover harvested produce and keep bags off damp ground.'
    : medRain
      ? 'Keep tarpaulins ready if drying grains or spices outdoors due to passing shower risk.'
      : 'Good conditions for harvesting, sun-drying, grading, and moving produce to market.';

  return [
    `1. Quick Summary (${locationName})`,
    `• Current temperature is ${tStr} (feels like ${fStr}) with ${condition}.`,
    `• Humidity ${hStr}, rain chance ${rStr}, wind ${wStr}, cloud cover ${cStr}, and UV index ${uvStr}.`,
    '',
    '2. How This Affects Your Farm',
    `• Irrigation: ${irrig}`,
    `• Spraying: ${spray}`,
    `• Crop Health: ${humid ? 'High humidity increases fungal blight/leaf-spot pressure — inspect lower leaves closely.' : 'Humidity is moderate, supporting steady crop transpiration and lower fungal pressure.'}`,
    `• Harvest & Drying: ${harvest}`,
    '',
    '3. Next 3–5 Days Action Plan',
    rainyDays >= 2
      ? `• Expect ${rainyDays} wetter day(s) ahead (peak rain chance ${Math.round(maxRainNext5)}%); prioritize drainage and covered storage.`
      : `• Mostly manageable rainfall outlook (peak chance ${Math.round(maxRainNext5)}%); schedule weeding, top-dressing, and harvest.`,
    `• Peak daytime high is near ${peakTempNext5.toFixed(0)}°C — conserve moisture with organic mulch around root zones.`,
    '• Combine this forecast with local Agmarknet / e-NAM mandi prices before finalizing sales or harvest timing.',
  ].join('\n');
}

function detectRequestedLanguage(message: string, fallbackLang: string): string {
  const m = message.toLowerCase();

  // 1) Explicit language override requests (native script or English/romanized)
  const explicitPatterns: Array<[string, RegExp]> = [
    ['ta', /\b(in tamil|reply in tamil|answer in tamil|tamil\s*la|tamizh|tamizhil|thamizh)\b|தமிழில்|தமிழ்ல|தமிழா|தமிழ்\s*மொழி/i],
    ['hi', /\b(in hindi|reply in hindi|answer in hindi|hindi\s*me|hindi\s*mein)\b|हिंदी में|हिन्दी में/i],
    ['te', /\b(in telugu|reply in telugu|answer in telugu|telugu\s*lo)\b|తెలుగులో/i],
    ['kn', /\b(in kannada|reply in kannada|answer in kannada|kannada\s*dalli)\b|ಕನ್ನಡದಲ್ಲಿ/i],
    ['ml', /\b(in malayalam|reply in malayalam|answer in malayalam|malayalam\s*il)\b|മലയാളത്തിൽ/i],
    ['bn', /\b(in bengali|in bangla|reply in bengali|bangla\s*y)\b|বাংলায়|বাংলাতে/i],
    ['mr', /\b(in marathi|reply in marathi|marathi\s*madhye)\b|मराठीत|मराठीमध्ये/i],
    ['gu', /\b(in gujarati|reply in gujarati|gujarati\s*ma)\b|ગુજરાતીમાં/i],
    ['pa', /\b(in punjabi|reply in punjabi|punjabi\s*vich)\b|ਪੰਜਾਬੀ ਵਿੱਚ/i],
    ['or', /\b(in odia|in oriya|reply in odia)\b|ଓଡ଼ିଆରେ/i],
    ['as', /\b(in assamese|reply in assamese)\b|অসমীয়াত/i],
    ['ur', /\b(in urdu|reply in urdu|urdu\s*mein)\b|اردو میں/i],
    ['mai', /\b(in maithili|reply in maithili)\b|मैथिली मे/i],
    ['sa', /\b(in sanskrit|reply in sanskrit)\b|संस्कृतेन|संस्कृत में/i],
    ['kok', /\b(in konkani|reply in konkani)\b|कोंकणींत/i],
    ['ne', /\b(in nepali|reply in nepali)\b|नेपालीमा/i],
    ['mni', /\b(in manipuri|in meitei|reply in manipuri)\b/i],
    ['brx', /\b(in bodo|reply in bodo)\b/i],
    ['doi', /\b(in dogri|reply in dogri)\b/i],
    ['ks', /\b(in kashmiri|reply in kashmiri)\b/i],
    ['sd', /\b(in sindhi|reply in sindhi)\b/i],
    ['sat', /\b(in santali|reply in santali)\b/i],
    ['en', /\b(in english|reply in english|answer in english|english\s*la)\b/i],
  ];
  for (const [code, rx] of explicitPatterns) {
    if (rx.test(message) || rx.test(m)) return code;
  }

  // 2) Script detection directly from message text
  if (/[\u0B80-\u0BFF]/.test(message)) return 'ta';
  if (/[\u0C00-\u0C7F]/.test(message)) return 'te';
  if (/[\u0C80-\u0CFF]/.test(message)) return 'kn';
  if (/[\u0D00-\u0D7F]/.test(message)) return 'ml';
  if (/[\u0A80-\u0AFF]/.test(message)) return 'gu';
  if (/[\u0A00-\u0A7F]/.test(message)) return 'pa';
  if (/[\u0B00-\u0B7F]/.test(message)) return 'or';
  if (/[\u1C50-\u1C7F]/.test(message)) return 'sat';
  if (/[\uABC0-\uABFF]/.test(message)) return 'mni';
  if (/[\u0980-\u09FF]/.test(message)) {
    if (fallbackLang === 'as' || fallbackLang === 'mni') return fallbackLang;
    return 'bn';
  }
  if (/[\u0600-\u06FF]/.test(message)) {
    if (fallbackLang === 'ks' || fallbackLang === 'sd') return fallbackLang;
    return 'ur';
  }
  if (/[\u0900-\u097F]/.test(message)) {
    if (['mr', 'mai', 'sa', 'kok', 'ne', 'brx', 'doi', 'ks', 'sd', 'hi'].includes(fallbackLang)) {
      return fallbackLang;
    }
    return 'hi';
  }

  return LANG_NAMES[fallbackLang] ? fallbackLang : 'en';
}

function buildLocalAskAiReply(
  message: string,
  lang: string,
  plannerSummary: string,
  catalogNames: string[],
): string {
  const q = message.toLowerCase();
  const sampleCrops = catalogNames.slice(0, 5).join(', ') || 'Paddy, Turmeric, Banana, Tomato, Mushroom';

  if (lang === 'ta') {
    if (q.includes('profit') || q.includes('roi') || q.includes('லாப')) {
      return `AgriProfit AI லாபக் கணக்கீடு: எதிர்பார்க்கப்படும் மகசூல் = ஏக்கருக்கு மகசூல் × ஏக்கர். வருவாய் = மகசூல் × சந்தை விலை. நிகர லாபம் = வருவாய் − மொத்த செலவு. ROI (%) = (நிகர லாபம் ÷ முதலீடு) × 100. தற்போதைய தேர்வுகள்: ${plannerSummary || 'Simulator-இல் மாற்றலாம்'}. முதலீட்டுக்கு முன் Agmarknet / e-NAM விலையை சரிபார்க்கவும்.`;
    }
    if (q.includes('otp') || q.includes('login') || q.includes('sign') || q.includes('லாகின்')) {
      return 'நீங்கள் Email & Password, Google Sign-In, அல்லது Phone OTP மூலம் உள்நுழையலாம். உங்கள் பண்ணை விவரங்கள், திட்டங்கள், பாசனப் பதிவுகள் அனைத்தும் Firebase-இல் பாதுகாப்பாகச் சேமிக்கப்படும்.';
    }
    if (q.includes('subsid') || q.includes('loan') || q.includes('kcc') || q.includes('மானியம்')) {
      return 'Scenario Lab மற்றும் Compare & 3-Year Forecast பக்கங்களில் KCC கடன் EMI, அரசு மானியங்கள் (PM-KISAN, PMFBY, சொட்டு நீர் பாசன மானியம்) ஆகியவற்றைச் சோதிக்கலாம். Kisan Call Centre: 1800-180-1551.';
    }
    return `வணக்கம்! உங்கள் தற்போதைய அமைப்புகள்: ${plannerSummary || 'Profit Simulator-இல் நில அளவு & பட்ஜெட் உள்ளிடவும்'}. பரிசீலிக்கக்கூடிய பயிர்கள்: ${sampleCrops}. My Farms, Market Prices, Live Weather, Smart Irrigation, Compare & 3-Year Forecast ஆகிய பக்கங்களை இடது மெனுவில் பயன்படுத்தலாம்.`;
  }

  if (lang === 'hi') {
    if (q.includes('profit') || q.includes('roi') || q.includes('लाभ') || q.includes('मुनाफा')) {
      return `AgriProfit AI लाभ गणना: अनुमानित उपज = प्रति एकड़ उपज × एकड़। राजस्व = उपज × मंडी भाव। शुद्ध लाभ = राजस्व − कुल लागत। ROI (%) = (शुद्ध लाभ ÷ निवेश) × 100। वर्तमान सेटिंग्स: ${plannerSummary || 'Profit Simulator में बदलें'}। निवेश से पहले Agmarknet / e-NAM पर ताज़ा मंडी भाव अवश्य जांचें।`;
    }
    return `नमस्ते! आपकी वर्तमान सेटिंग्स: ${plannerSummary || 'Profit Simulator में ज़मीन और बजट भरें'}। प्रमुख फसल विकल्प: ${sampleCrops}। बाएं मेनू से My Farms, Market Prices, Live Weather, Smart Irrigation, Compare & 3-Year Forecast का उपयोग करें।`;
  }

  if (lang === 'te') {
    return `నమస్కారం! AgriProfit AI లో మీ ప్రస్తుత సెట్టింగులు: ${plannerSummary || 'Profit Simulator లో భూమి మరియు బడ్జెట్ నమోదు చేయండి'}. ముఖ్య పంటలు: ${sampleCrops}. పెట్టుబడికి ముందు Agmarknet / e-NAM మండి ధరలను తనిఖీ చేయండి.`;
  }
  if (lang === 'kn') {
    return `ನಮಸ್ಕಾರ! AgriProfit AI ನಲ್ಲಿ ನಿಮ್ಮ ಪ್ರಸ್ತುತ ಸೆಟ್ಟಿಂಗ್‌ಗಳು: ${plannerSummary || 'Profit Simulator ನಲ್ಲಿ ಭೂಮಿ ಮತ್ತು ಬಜೆಟ್ ನಮೂದಿಸಿ'}. ಪ್ರಮುಖ ಬೆಳೆಗಳು: ${sampleCrops}. ಹೂಡಿಕೆಗೂ ಮುನ್ನ Agmarknet / e-NAM ಮಾರುಕಟ್ಟೆ ದರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.`;
  }
  if (lang === 'ml') {
    return `നമസ്കാരം! AgriProfit AI-ൽ നിങ്ങളുടെ നിലവിലെ ക്രമീകരണങ്ങൾ: ${plannerSummary || 'Profit Simulator-ൽ ഭൂമിയും ബജറ്റും നൽകുക'}. പ്രധാന വിളകൾ: ${sampleCrops}. നിക്ഷേപത്തിന് മുമ്പ് Agmarknet / e-NAM വിലകൾ പരിശോധിക്കുക.`;
  }
  if (lang === 'bn') {
    return `নমস্কার! AgriProfit AI-এ আপনার বর্তমান সেটিংস: ${plannerSummary || 'Profit Simulator-এ জমি ও বাজেট দিন'}। প্রধান ফসল: ${sampleCrops}। বিনিয়োগের আগে Agmarknet / e-NAM বাজারদর যাচাই করুন।`;
  }
  if (lang === 'mr') {
    return `नमस्कार! AgriProfit AI मधील तुमची सध्याची सेटिंग्ज: ${plannerSummary || 'Profit Simulator मध्ये जमीन आणि बजेट भरा'}. प्रमुख पिके: ${sampleCrops}. गुंतवणुकीपूर्वी Agmarknet / e-NAM बाजारभाव तपासा.`;
  }
  if (lang === 'gu') {
    return `નમસ્તે! AgriProfit AI માં તમારી હાલની સેટિંગ્સ: ${plannerSummary || 'Profit Simulator માં જમીન અને બજેટ દાખલ કરો'}. મુખ્ય પાકો: ${sampleCrops}. રોકાણ પહેલા Agmarknet / e-NAM ભાવ તપાસો.`;
  }
  if (lang === 'pa') {
    return `ਸਤ ਸ੍ਰੀ ਅਕਾਲ! AgriProfit AI ਵਿੱਚ ਤੁਹਾਡੀਆਂ ਮੌਜੂਦਾ ਸੈਟਿੰਗਾਂ: ${plannerSummary || 'Profit Simulator ਵਿੱਚ ਜ਼ਮੀਨ ਅਤੇ ਬਜਟ ਭਰੋ'}। ਮੁੱਖ ਫਸਲਾਂ: ${sampleCrops}। ਨਿਵੇਸ਼ ਤੋਂ ਪਹਿਲਾਂ Agmarknet / e-NAM ਭਾਅ ਵੇਖੋ।`;
  }
  if (lang === 'or') {
    return `ନମସ୍କାର! AgriProfit AI ରେ ଆପଣଙ୍କର ବର୍ତ୍ତମାନର ସେଟିଂସ୍: ${plannerSummary || 'Profit Simulator ରେ ଜମି ଓ ବଜେଟ୍ ଦିଅନ୍ତୁ'}। ମୁଖ୍ୟ ଫସଲ: ${sampleCrops}। Agmarknet / e-NAM ଦର ଯାଞ୍ଚ କରନ୍ତୁ।`;
  }
  if (lang === 'ur') {
    return `السلام علیکم! AgriProfit AI میں آپ کی موجودہ ترتیبات: ${plannerSummary || 'Profit Simulator میں زمین اور بجٹ درج کریں'}۔ اہم فصلیں: ${sampleCrops}۔ سرمایہ کاری سے پہلے Agmarknet / e-NAM ریٹ ضرور چیک کریں۔`;
  }

  if (q.includes('profit') || q.includes('roi') || q.includes('formula')) {
    return `AgriProfit AI uses a transparent formula: Expected Yield = Yield per acre × Acres; Revenue = Yield × Price; Net Profit = Revenue − Total Cost; ROI (%) = (Net Profit ÷ Investment) × 100. Current settings: ${plannerSummary || 'Configure in Profit Simulator'}. Always treat results as planning estimates and verify live mandi rates on Agmarknet / e-NAM.`;
  }
  if (q.includes('otp') || q.includes('login') || q.includes('sign')) {
    return 'You can sign in or sign up using Email & Password, Google Sign-In, or Phone OTP. Each farmer’s farms, plans, irrigation zones, alerts, and reports are isolated privately to their Firebase account.';
  }
  if (q.includes('subsid') || q.includes('loan') || q.includes('kcc')) {
    return 'Open Scenario Lab to stress-test KCC agri-loan EMIs, subsidies, and market price swings. Open Compare & 3-Year Forecast to view crop-mapped subsidies and intercropping tips. Kisan Call Centre: 1800-180-1551.';
  }
  return `AgriProfit AI includes My Farms, Live Weather AI, Market Prices, Profit Simulator, Crop Calculator, Compare & 3-Year Forecast, Smart Irrigation, Live Agri News, Govt Agri Updates (2020–2026), 10 AI Voice Models, Reports & PDF Export, How To Use Dashboard (30 sample images + 3 multi-language dubbed videos), and Support & Alerts. Active options include: ${sampleCrops}. Current simulator inputs: ${plannerSummary || 'Default values'}.`;
}

export function createApiApp() {
  const app = express();
  app.disable('x-powered-by');
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(self), microphone=(self), geolocation=(self), payment=()');
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
    next();
  });
  app.use('/api/transcribe-voice', express.json({ limit: '10mb' }));
  app.use(express.json({ limit: '512kb' }));
  app.use(
    (
      err: { status?: number; type?: string },
      req: express.Request,
      res: express.Response,
      next: express.NextFunction,
    ) => {
      if (err?.type === 'entity.too.large' || err?.status === 413) {
        res.status(413).json({
          error:
            req.path === '/api/transcribe-voice'
              ? 'Audio recording is too large. Please keep voice messages under 35 seconds.'
              : 'Your message payload is too large. Please clear chat history or shorten your question.',
          code: 'too_large',
        });
        return;
      }
      if (err?.type === 'entity.parse.failed') {
        res.status(400).json({ error: 'Invalid JSON request payload.', code: 'bad_request' });
        return;
      }
      next(err);
    },
  );

  const ALLOWED_AUDIO_MIMES = new Set([
    'audio/webm',
    'audio/mp4',
    'audio/ogg',
    'audio/wav',
    'audio/x-wav',
    'audio/mp3',
    'audio/mpeg',
    'audio/aac',
  ]);

  const MIME_ALIASES: Record<string, string> = {
    'audio/x-m4a': 'audio/mp4',
    'audio/m4a': 'audio/mp4',
    'audio/wave': 'audio/wav',
    'audio/x-mp3': 'audio/mpeg',
    'video/webm': 'audio/webm',
  };

  app.get('/api/voice-status', (_req, res) => {
    const configured = Boolean(getAudioGeminiClient());
    res.json({
      serverTranscribe: configured,
      provider: 'gemini',
      envVar: 'GEMINI_API_KEY',
      ...(configured ? {} : { reason: 'missing_key' }),
    });
  });

  app.post('/api/transcribe-voice', async (req, res) => {
    try {
      const rawData = typeof req.body?.audioBase64 === 'string' ? req.body.audioBase64.trim() : '';
      const rawMime = typeof req.body?.mimeType === 'string' ? req.body.mimeType : 'audio/webm';
      const baseMime = rawMime.split(';')[0].trim().toLowerCase();
      const normalizedMime = MIME_ALIASES[baseMime] ?? baseMime;
      const hintCode = typeof req.body?.languageHint === 'string' ? req.body.languageHint : 'auto';
      const hintName = LANG_NAMES[hintCode] ?? 'any Indian language or English';

      if (!rawData || rawData.length < 32) {
        res.status(400).json({
          error: 'No audio recording received. Please try speaking again.',
          code: 'empty_audio',
        });
        return;
      }
      if (rawData.length > 9_000_000) {
        res.status(413).json({
          error: 'Recording is too large. Please keep voice messages under 35 seconds.',
          code: 'too_large',
        });
        return;
      }
      const safeMime = ALLOWED_AUDIO_MIMES.has(normalizedMime) ? normalizedMime : 'audio/webm';

      const audioAi = getAudioGeminiClient();
      if (!audioAi) {
        res.status(503).json({
          error: 'Voice transcription server key (GEMINI_API_KEY) is not configured yet.',
          code: 'missing_key',
          fallbackBrowserSpeech: true,
        });
        return;
      }

      const timeoutPromise = new Promise<never>((_, reject) => {
        setTimeout(() => reject(new Error('TRANSCRIBE_TIMEOUT')), 25_000);
      });

      const interaction = await Promise.race([
        audioAi.interactions.create({
          model: 'gemini-3.5-transcribe',
          input: [
            {
              type: 'audio',
              data: rawData,
              mime_type: safeMime,
            },
            {
              type: 'text',
              text: `Accurately transcribe this spoken question in its EXACT original spoken language (could be ${hintName}, or any other Indian language such as Tamil, Hindi, Telugu, Kannada, Malayalam, Bengali, Marathi, Gujarati, Punjabi, Odia, Assamese, Urdu, Maithili, Sanskrit, Konkani, Nepali, Manipuri, Bodo, Dogri, Kashmiri, Sindhi, Santali, Tanglish, Hinglish, or English). Preserve the native script when clearly spoken in that language. Return ONLY the clean transcription text with no quotes, labels, or explanation.`,
            },
          ],
          store: false,
        }),
        timeoutPromise,
      ]);

      const text = interaction.output_text?.trim() || '';
      if (!text) {
        res.status(422).json({
          error: 'Could not hear speech clearly. Please speak closer to the mic and try again.',
          code: 'no_speech',
        });
        return;
      }

      const detectedLang = detectRequestedLanguage(text, hintCode === 'auto' ? 'en' : hintCode);
      res.json({ text, detectedLang, mode: 'gemini-transcribe' });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Voice transcription failed.';
      if (msg === 'TRANSCRIBE_TIMEOUT') {
        console.error('/api/transcribe-voice timeout after 25s');
        res.status(504).json({
          error: 'Network took too long to transcribe audio. Please try again or type your question.',
          code: 'timeout',
        });
        return;
      }
      const lower = msg.toLowerCase();
      console.error('/api/transcribe-voice error:', msg.slice(0, 200));
      if (lower.includes('api_key_invalid') || lower.includes('permission_denied') || lower.includes('401') || lower.includes('403')) {
        res.status(502).json({
          error: 'Voice transcription key was rejected by Gemini. Please check GEMINI_API_KEY in Settings > Secrets.',
          code: 'invalid_key',
        });
        return;
      }
      if (lower.includes('resource_exhausted') || lower.includes('429')) {
        res.status(429).json({
          error: 'Voice transcription quota reached. Please type your question or try again later.',
          code: 'quota',
        });
        return;
      }
      res.status(502).json({
        error: 'Could not transcribe voice right now. Please try again or type your question.',
        code: 'server_error',
        fallbackBrowserSpeech: true,
      });
    }
  });

  app.post('/api/translate-batch', async (req, res) => {
    try {
      const targetLang = typeof req.body?.targetLang === 'string' ? req.body.targetLang.trim() : '';
      const rawTexts = Array.isArray(req.body?.texts) ? req.body.texts : [];
      const texts = rawTexts
        .filter((x: unknown): x is string => typeof x === 'string' && x.trim().length > 0 && x.length <= 400)
        .slice(0, 60);

      if (!targetLang || targetLang === 'en' || texts.length === 0) {
        res.json({ translations: {} });
        return;
      }

      const ai = getGeminiClient();
      if (!ai) {
        res.json({ translations: {}, serverTranslate: false });
        return;
      }

      const langLabel = LANG_NAMES[targetLang] || targetLang;
      const interaction = await ai.interactions.create({
        model: 'gemini-3.5-flash-lite',
        input: [
          {
            type: 'text',
            text: `Translate each short agricultural web app UI string below from English into natural, simple, farmer-friendly ${langLabel}. Keep brand names ("AgriProfit AI", "AGRO AI", "e-NAM", "Agmarknet", "PM-KISAN", "KCC"), currency symbols (₹), numbers, and abbreviations unchanged. Return ONLY a valid JSON object mapping each exact input string to its translated string, with no markdown fences or explanation.\n\nStrings:\n${JSON.stringify(texts)}`,
          },
        ],
        store: false,
      });

      const out = (interaction.output_text || '').trim();
      const cleaned = out.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
      const parsed = JSON.parse(cleaned) as Record<string, unknown>;
      const translations: Record<string, string> = {};
      for (const src of texts) {
        const val = parsed?.[src];
        if (typeof val === 'string' && val.trim()) {
          translations[src] = val.trim();
        }
      }
      res.json({ translations, serverTranslate: true });
    } catch {
      res.json({ translations: {}, serverTranslate: false });
    }
  });

  app.post('/api/ask-ai', async (req, res) => {
    try {
      const message = typeof req.body?.message === 'string' ? req.body.message.trim().slice(0, 600) : '';
      if (!message) {
        res.status(400).json({ error: 'Please enter a question before sending.' });
        return;
      }

      const languageCode = typeof req.body?.language === 'string' ? req.body.language : 'en';
      const effectiveLang = detectRequestedLanguage(message, languageCode);
      const preferredLang = LANG_NAMES[effectiveLang] ?? 'English';
      const activeSection =
        typeof req.body?.activeSection === 'string' ? req.body.activeSection.slice(0, 32) : 'overview';
      const workspace =
        req.body?.workspace === 'value_added' ? 'Agri Value Added Products Dashboard' : 'Agri Farms Dashboard';

      const pc =
        req.body?.plannerContext && typeof req.body.plannerContext === 'object'
          ? (req.body.plannerContext as Record<string, unknown>)
          : null;
      const plannerSummary = pc
        ? `State: ${String(pc.state ?? '')}, Soil: ${String(pc.soil ?? '')}, Water: ${String(pc.water ?? '')}, Acres: ${String(pc.acres ?? '')}, Budget: ₹${String(pc.budget ?? '')}, Focus: ${String(pc.focus ?? '')}`
        : '';

      const rawHistory = Array.isArray(req.body?.history) ? req.body.history.slice(-6) : [];
      const catalogNames = Array.isArray(req.body?.catalogNames)
        ? req.body.catalogNames.filter((n: unknown) => typeof n === 'string').slice(0, 30)
        : [];
      const dashboardContext =
        typeof req.body?.dashboardContext === 'string'
          ? req.body.dashboardContext.trim().slice(0, 1200)
          : '';

      const client = getGeminiClient();
      if (!client) {
        res.json({
          reply: buildLocalAskAiReply(message, effectiveLang, plannerSummary, catalogNames),
          detectedLang: effectiveLang,
          mode: 'built-in',
        });
        return;
      }

      const historyText = rawHistory
        .filter((h: unknown) => h && typeof h === 'object' && 'role' in h && 'text' in h)
        .map((h: { role: string; text: string }) => {
          const speaker = h.role === 'user' ? 'User' : 'Assistant';
          return `${speaker}: ${String(h.text).slice(0, 500)}`;
        })
        .join('\n');

      const contextLines = [
        APP_KNOWLEDGE_BASE,
        `Active dashboard workspace: ${workspace}.`,
        `Current section user is viewing: ${activeSection}.`,
      ];
      if (dashboardContext) {
        contextLines.push(`LIVE DASHBOARD SNAPSHOT (answer accurately using this exact data when relevant):\n${dashboardContext}`);
      }
      if (plannerSummary) {
        contextLines.push(`User's current simulator settings: ${plannerSummary}.`);
      }
      if (catalogNames.length) {
        contextLines.push(`Currently active catalog models: ${catalogNames.join(', ')}.`);
      }
      contextLines.push(
        `\nMANDATORY OUTPUT LANGUAGE RULE: You MUST write your ENTIRE response ONLY in ${preferredLang} using its proper native script (unless ${preferredLang} is English). Never switch back to English when the user writes, speaks, or requests ${preferredLang}. Even if app module names appear in context, translate the explanation naturally into ${preferredLang}.`,
      );

      const composedInput = historyText
        ? `Conversation so far:\n${historyText}\n\nCurrent question: ${message}\n\n[Reply ONLY in ${preferredLang}]`
        : `${message}\n\n[Reply ONLY in ${preferredLang}]`;

      const askTimeout = new Promise<never>((_, reject) => {
        setTimeout(() => reject(new Error('ASK_AI_TIMEOUT')), 25_000);
      });

      const interaction = await Promise.race([
        client.interactions.create({
          model: 'gemini-3.5-flash-lite',
          input: composedInput,
          system_instruction: contextLines.join('\n'),
          store: false,
        }),
        askTimeout,
      ]);

      const reply = interaction.output_text?.trim();
      if (!reply) {
        res.json({
          reply: buildLocalAskAiReply(message, effectiveLang, plannerSummary, catalogNames),
          detectedLang: effectiveLang,
          mode: 'built-in',
        });
        return;
      }

      res.json({ reply, detectedLang: effectiveLang, mode: 'gemini' });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Upstream AI service error.';
      console.error('/api/ask-ai fallback triggered:', msg);
      const languageCode = typeof req.body?.language === 'string' ? req.body.language : 'en';
      const message = typeof req.body?.message === 'string' ? req.body.message.trim().slice(0, 600) : '';
      const effectiveLang = detectRequestedLanguage(message, languageCode);
      const catalogNames = Array.isArray(req.body?.catalogNames)
        ? req.body.catalogNames.filter((n: unknown) => typeof n === 'string').slice(0, 30)
        : [];
      res.json({
        reply: buildLocalAskAiReply(message, effectiveLang, '', catalogNames),
        detectedLang: effectiveLang,
        mode: 'built-in',
      });
    }
  });

  const ALLOWED_TTS_VOICES = new Set([
    'Charon',
    'Fenrir',
    'Orus',
    'Puck',
    'Enceladus',
    'Kore',
    'Aoede',
    'Leda',
    'Zephyr',
    'Callirrhoe',
  ]);

  function resolveTtsVoiceConfig(body: Record<string, unknown> | undefined, defaultStyle: string) {
    const rawVoice = typeof body?.voice === 'string' ? body.voice.trim() : '';
    const voice = ALLOWED_TTS_VOICES.has(rawVoice) ? rawVoice : 'Kore';
    const rawStyle = typeof body?.voiceStyle === 'string' ? body.voiceStyle.trim() : '';
    const safeStyle = rawStyle.replace(/[\r\n<>]+/g, ' ').slice(0, 180);
    return {
      voice,
      style: safeStyle ? `${safeStyle} ${defaultStyle}` : defaultStyle,
    };
  }

  // Multilingual Text-to-Speech (supports all 23 Indian languages via Gemini TTS + 10 Voice Models)
  app.post('/api/tts', async (req, res) => {
    try {
      const rawText = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
      const cleanText = rawText.replace(/[*#_`]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 900);
      const languageCode = typeof req.body?.language === 'string' ? req.body.language : 'en';
      const effectiveLang = detectRequestedLanguage(cleanText, languageCode);
      const langLabel = LANG_NAMES[effectiveLang] ?? 'English';
      const voiceCfg = resolveTtsVoiceConfig(
        req.body as Record<string, unknown> | undefined,
        `Speaking naturally in ${langLabel}.`,
      );

      if (!cleanText) {
        res.status(400).json({ error: 'Text is required for speech output.' });
        return;
      }

      const audioAi = getAudioGeminiClient();
      if (!audioAi) {
        res.status(503).json({ error: 'TTS server key is not configured.', fallbackBrowserTts: true });
        return;
      }

      const ttsTimeout = new Promise<never>((_, reject) => {
        setTimeout(() => reject(new Error('TTS_TIMEOUT')), 20_000);
      });

      const interaction = await Promise.race([
        audioAi.interactions.create({
          model: 'gemini-3.8-flash-lite-tts',
          input: [
            {
              type: 'text',
              text: cleanText,
              annotations: [
                {
                  type: 'speech_metadata',
                  style: voiceCfg.style,
                },
              ],
            },
          ],
          response_format: { type: 'audio' },
          generation_config: {
            speech_config: [{ voice: voiceCfg.voice }],
          },
          store: false,
        }),
        ttsTimeout,
      ]);

      const audioData = interaction.output_audio?.data;
      if (!audioData) {
        res.status(502).json({ error: 'No audio returned.', fallbackBrowserTts: true });
        return;
      }

      res.json({
        audioBase64: audioData,
        mimeType: interaction.output_audio?.mime_type || 'audio/wav',
        detectedLang: effectiveLang,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'TTS failed.';
      console.error('/api/tts fallback triggered:', msg.slice(0, 160));
      res.status(502).json({ error: 'Could not synthesize voice right now.', fallbackBrowserTts: true });
    }
  });

  // 23-Language AI Voice Dubbing for ALL Demo Videos (Script Translation + Gemini TTS Audio)
  app.post('/api/dub-video', async (req, res) => {
    try {
      const rawTitle = typeof req.body?.title === 'string' ? req.body.title.trim().slice(0, 200) : '';
      const rawDesc = typeof req.body?.description === 'string' ? req.body.description.trim().slice(0, 450) : '';
      const category = typeof req.body?.category === 'string' ? req.body.category.trim().slice(0, 50) : 'Agriculture';
      const targetLangRaw = typeof req.body?.targetLang === 'string' ? req.body.targetLang.trim() : 'en';
      const targetLang = LANG_NAMES[targetLangRaw] ? targetLangRaw : 'en';
      const langLabel = LANG_NAMES[targetLang] ?? 'English';
      const existingScript =
        typeof req.body?.existingScript === 'string' ? req.body.existingScript.trim().slice(0, 1200) : '';
      const scriptOnly = Boolean(req.body?.scriptOnly);

      if (!rawTitle && !existingScript) {
        res.status(400).json({ error: 'Video title is required for AI voice dubbing.' });
        return;
      }

      const client = getGeminiClient();
      let script = existingScript;

      if (!script) {
        if (!client) {
          res.status(503).json({
            error: 'AI dubbing service is currently unavailable.',
            fallbackBrowserTts: true,
          });
          return;
        }

        const scriptTimeout = new Promise<never>((_, reject) => {
          setTimeout(() => reject(new Error('DUB_SCRIPT_TIMEOUT')), 18_000);
        });

        const scriptInteraction = await Promise.race([
          client.interactions.create({
            model: 'gemini-3.5-flash-lite',
            system_instruction: [
              'You are a friendly, experienced Indian agricultural video narrator creating a live voice-over dubbing track.',
              `MANDATORY LANGUAGE RULE: Write ONLY in natural, conversational, spoken ${langLabel} using its authentic native script (unless ${langLabel} is English). Never switch back to English or include translations in parentheses.`,
              'Keep the narration crisp and engaging: 4 to 6 short spoken sentences (~75 to 110 words total) suitable to listen to while watching the farming demo video.',
              'Cover: (1) what technique this video shows, (2) the practical step-by-step basics farmers follow, and (3) one clear yield, cost-saving, or profit takeaway.',
              'Output plain spoken text only — no markdown, no bullets, no headings, no emojis, no phone numbers, no email addresses.',
            ].join('\n'),
            input: `Video category: ${category}\nOriginal video title: ${rawTitle}\nVideo description: ${rawDesc || 'Practical agricultural demonstration for Indian farmers.'}\n\n[Write the voice-over narration script ONLY in ${langLabel}]`,
            store: false,
          }),
          scriptTimeout,
        ]);

        script = (scriptInteraction.output_text || '')
          .replace(/[*#_`]+/g, ' ')
          .replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, '')
          .replace(/(?:\+?\d[\d\s\-().]{7,}\d)/g, '')
          .replace(/\s+/g, ' ')
          .trim()
          .slice(0, 1100);

        if (!script) {
          res.status(502).json({ error: 'Could not generate dubbed narration script.', fallbackBrowserTts: true });
          return;
        }
      }

      if (scriptOnly) {
        res.json({
          script,
          targetLang,
          langLabel,
          audioBase64: '',
          mimeType: '',
          mode: 'script',
          fallbackBrowserTts: false,
        });
        return;
      }

      const audioAi = getAudioGeminiClient();
      if (!audioAi) {
        res.json({
          script,
          targetLang,
          langLabel,
          audioBase64: '',
          mimeType: '',
          mode: 'script',
          fallbackBrowserTts: true,
        });
        return;
      }

      try {
        const ttsTimeout = new Promise<never>((_, reject) => {
          setTimeout(() => reject(new Error('DUB_TTS_TIMEOUT')), 22_000);
        });

        const dubVoiceCfg = resolveTtsVoiceConfig(
          req.body as Record<string, unknown> | undefined,
          `Dubbing an agricultural tutorial video naturally in ${langLabel}.`,
        );

        const ttsInteraction = await Promise.race([
          audioAi.interactions.create({
            model: 'gemini-3.8-flash-lite-tts',
            input: [
              {
                type: 'text',
                text: script.slice(0, 900),
                annotations: [
                  {
                    type: 'speech_metadata',
                    style: dubVoiceCfg.style,
                  },
                ],
              },
            ],
            response_format: { type: 'audio' },
            generation_config: {
              speech_config: [{ voice: dubVoiceCfg.voice }],
            },
            store: false,
          }),
          ttsTimeout,
        ]);

        const audioBase64 = ttsInteraction.output_audio?.data || '';
        const mimeType = ttsInteraction.output_audio?.mime_type || 'audio/wav';
        if (!audioBase64) {
          res.json({
            script,
            targetLang,
            langLabel,
            audioBase64: '',
            mimeType: '',
            mode: 'script',
            fallbackBrowserTts: true,
          });
          return;
        }

        res.json({
          script,
          targetLang,
          langLabel,
          audioBase64,
          mimeType,
          mode: 'gemini-tts',
          fallbackBrowserTts: false,
        });
      } catch (ttsErr) {
        const msg = ttsErr instanceof Error ? ttsErr.message : 'TTS unavailable';
        console.error('/api/dub-video TTS fallback:', msg.slice(0, 140));
        res.json({
          script,
          targetLang,
          langLabel,
          audioBase64: '',
          mimeType: '',
          mode: 'script',
          fallbackBrowserTts: true,
        });
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Dubbing error.';
      console.error('/api/dub-video error:', msg.slice(0, 160));
      res.status(502).json({
        error: 'Could not prepare AI voice dubbing right now.',
        fallbackBrowserTts: true,
      });
    }
  });

  app.post('/api/weather', async (req, res) => {
    try {
      const apiKey = process.env.VITE_GOOGLE_MAPS_API_KEY;
      if (!apiKey) {
        res.status(503).json({
          error: 'Google Maps API key is not configured on the server yet.',
        });
        return;
      }

      const lat = Number(req.body?.lat);
      const lng = Number(req.body?.lng);
      if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
        res.status(400).json({ error: 'Valid latitude and longitude coordinates are required.' });
        return;
      }

      const rawLang = typeof req.body?.language === 'string' ? req.body.language : 'en';
      const langCode = WEATHER_API_LANGS.has(rawLang) ? rawLang : 'en';

      const headers = {
        'X-Goog-Maps-Solution-ID': 'gmp_mcp_codeassist_v1_aistudio',
      };

      const currentUrl =
        `https://weather.googleapis.com/v1/currentConditions:lookup` +
        `?key=${encodeURIComponent(apiKey)}` +
        `&location.latitude=${encodeURIComponent(String(lat))}` +
        `&location.longitude=${encodeURIComponent(String(lng))}` +
        `&unitsSystem=METRIC&languageCode=${encodeURIComponent(langCode)}`;

      const forecastUrl =
        `https://weather.googleapis.com/v1/forecast/days:lookup` +
        `?key=${encodeURIComponent(apiKey)}` +
        `&location.latitude=${encodeURIComponent(String(lat))}` +
        `&location.longitude=${encodeURIComponent(String(lng))}` +
        `&days=5&pageSize=5&unitsSystem=METRIC&languageCode=${encodeURIComponent(langCode)}`;

      const [currentRes, forecastRes] = await Promise.all([
        fetch(currentUrl, { headers }),
        fetch(forecastUrl, { headers }),
      ]);

      const currentBody = (await currentRes.json().catch(() => ({}))) as Record<string, unknown>;
      const forecastBody = (await forecastRes.json().catch(() => ({}))) as Record<string, unknown>;

      if (currentRes.status === 429 || forecastRes.status === 429) {
        res.status(429).json({
          error: 'Daily Google Maps Weather quota reached for this key.',
          quotaExceeded: true,
        });
        return;
      }

      const errPayload =
        !currentRes.ok
          ? (currentBody.error as { status?: string; message?: string } | undefined)
          : undefined;

      if (!currentRes.ok) {
        const isQuota =
          errPayload?.status === 'RESOURCE_EXHAUSTED' ||
          String(errPayload?.message ?? '').includes('RESOURCE_EXHAUSTED');
        if (isQuota) {
          res.status(429).json({
            error: 'Daily Google Maps Weather quota reached for this key.',
            quotaExceeded: true,
          });
          return;
        }
        const status = currentRes.status === 403 ? 403 : 502;
        res.status(status).json({
          error:
            currentRes.status === 403
              ? 'Weather API access was denied for this API key. Enable Weather API in Google Cloud Console.'
              : errPayload?.message || `Weather lookup failed (${currentRes.status}).`,
        });
        return;
      }

      const forecastDays = forecastRes.ok && Array.isArray(forecastBody.forecastDays)
        ? forecastBody.forecastDays.slice(0, 5)
        : [];

      res.json({
        current: currentBody,
        forecastDays,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Weather service error.';
      console.error('/api/weather error:', msg);
      res.status(500).json({ error: 'Could not load live weather right now. Please try again.' });
    }
  });

  app.post('/api/weather-summary', async (req, res) => {
    try {
      const locationName =
        typeof req.body?.locationName === 'string' && req.body.locationName.trim()
          ? req.body.locationName.trim().slice(0, 140)
          : 'Selected location in India';
      const languageCode = typeof req.body?.language === 'string' ? req.body.language : 'en';
      const preferredLang = LANG_NAMES[languageCode] ?? 'English';

      const current = req.body?.current;
      if (!current || typeof current !== 'object') {
        res.status(400).json({ error: 'Live weather data is required to generate an AI summary.' });
        return;
      }

      const forecast = Array.isArray(req.body?.forecastDays) ? req.body.forecastDays.slice(0, 5) : [];

      const client = getGeminiClient();
      if (!client) {
        res.json({
          summary: buildRuleBasedWeatherSummary(
            locationName,
            languageCode,
            current as Record<string, unknown>,
            forecast,
          ),
          mode: 'advisory-engine',
        });
        return;
      }

      const systemPrompt = [
        'You are the Live Weather & Farming Advisory AI inside AgriProfit AI.',
        `Write your entire response clearly in ${preferredLang}.`,
        'Use short, farmer-friendly, practical bullet points with zero markdown code blocks and zero hashtags.',
        'Structure the response into exactly 3 concise sections with clear plain-text titles:',
        '1. Quick Summary (2 lines summarizing current temperature, sky condition, humidity, wind, and rain chance).',
        '2. How This Affects Your Farm (plain explanation of why temperature, humidity, wind, UV, and rain probability matter today for irrigation, spraying pesticides/foliar feeds, and harvest/drying).',
        '3. Next 3–5 Days Action Plan (3–4 short practical bullets for farmers in this location).',
        'Never invent numbers not present in the provided JSON data. Keep total length under 240 words.',
      ].join('\n');

      const userInput = JSON.stringify({
        location: locationName,
        currentConditions: current,
        next5Days: forecast,
      });

      const interaction = await client.interactions.create({
        model: 'gemini-3.5-flash-lite',
        input: `Summarize and explain this live Google Maps weather snapshot for farming decisions:\n${userInput}`,
        system_instruction: systemPrompt,
        store: false,
      });

      const summary = interaction.output_text?.trim();
      if (!summary) {
        res.json({
          summary: buildRuleBasedWeatherSummary(
            locationName,
            languageCode,
            current as Record<string, unknown>,
            forecast,
          ),
          mode: 'advisory-engine',
        });
        return;
      }

      res.json({ summary, mode: 'gemini' });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Weather summary error.';
      console.error('/api/weather-summary fallback triggered:', msg);
      const locationName =
        typeof req.body?.locationName === 'string' && req.body.locationName.trim()
          ? req.body.locationName.trim().slice(0, 140)
          : 'Selected location in India';
      const languageCode = typeof req.body?.language === 'string' ? req.body.language : 'en';
      const current =
        req.body?.current && typeof req.body.current === 'object'
          ? (req.body.current as Record<string, unknown>)
          : {};
      const forecast = Array.isArray(req.body?.forecastDays) ? req.body.forecastDays.slice(0, 5) : [];
      res.json({
        summary: buildRuleBasedWeatherSummary(locationName, languageCode, current, forecast),
        mode: 'advisory-engine',
      });
    }
  });

  const NEWS_CACHE = new Map<
    string,
    { fetchedAt: string; feedLang: string; items: Array<Record<string, string>> }
  >();
  const NEWS_CACHE_TTL_MS = 15 * 60 * 1000;
  const NEWS_LANG_SUPPORTED = new Set([
    'en',
    'ta',
    'hi',
    'te',
    'kn',
    'ml',
    'bn',
    'mr',
    'gu',
    'pa',
  ]);
  const NEWS_TOPIC_QUERIES: Record<string, string> = {
    all: 'India agriculture farming crops farmers',
    schemes: 'India farmer subsidy PM-KISAN agriculture scheme policy',
    mandi: 'India mandi crop prices MSP agriculture export',
    weather: 'India monsoon rainfall IMD alert agriculture crops',
    tech: 'India agritech smart farming drone drip irrigation',
  };

  const NEWS_REGION_QUERIES: Record<string, { query: string; langOverride?: string; label: string }> = {
    tamil: {
      query: 'தமிழ்நாடு விவசாயம் OR வேளாண்மை OR "Tamil Nadu" farmer agriculture',
      langOverride: 'ta',
      label: 'Tamil News',
    },
    south: {
      query: '("Tamil Nadu" OR Kerala OR Karnataka OR Andhra OR Telangana) (agriculture OR farmer OR crop OR mandi)',
      label: 'South India',
    },
    west: {
      query: '(Maharashtra OR Gujarat OR Rajasthan OR Nashik) (agriculture OR farmer OR onion OR cotton OR sugarcane)',
      label: 'West India',
    },
    east: {
      query: '("West Bengal" OR Odisha OR Bihar OR Assam OR Jharkhand) (agriculture OR farmer OR rice OR paddy OR tea)',
      label: 'East India',
    },
    north: {
      query: '(Punjab OR Haryana OR "Uttar Pradesh" OR "Madhya Pradesh") (agriculture OR farmer OR wheat OR MSP OR mandi)',
      label: 'North India',
    },
  };

  const REGIONAL_CACHE_TTL_MS = 5 * 60 * 1000;

  function decodeXmlEntities(raw: string): string {
    return raw
      .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;|&apos;/g, "'")
      .replace(/&#x27;/gi, "'")
      .replace(/&#(\d+);/g, (_m, n) => {
        const code = Number(n);
        return Number.isFinite(code) ? String.fromCodePoint(code) : '';
      })
      .replace(/\s+/g, ' ')
      .trim();
  }

  async function fetchGoogleRssItems(
    query: string,
    feedLang: string,
    topic: string,
    region: string,
    maxItems: number,
  ): Promise<Array<Record<string, string>>> {
    const hl = `${feedLang}-IN`;
    const ceid = `IN:${feedLang}`;
    const rssUrl =
      `https://news.google.com/rss/search` +
      `?q=${encodeURIComponent(query)}` +
      `&hl=${encodeURIComponent(hl)}` +
      `&gl=IN` +
      `&ceid=${encodeURIComponent(ceid)}`;

    const response = await fetch(rssUrl, {
      headers: {
        'User-Agent': 'AgriProfitAI/1.0 (+https://news.google.com)',
        Accept: 'application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.8',
      },
      signal: AbortSignal.timeout(9000),
    });
    if (!response.ok) return [];

    const xml = await response.text();
    const out: Array<Record<string, string>> = [];
    const itemRegex = /<item>([\s\S]*?)<\/item>/gi;
    let match: RegExpExecArray | null;

    while ((match = itemRegex.exec(xml)) !== null && out.length < maxItems) {
      const block = match[1];
      const titleMatch = /<title>([\s\S]*?)<\/title>/i.exec(block);
      const linkMatch = /<link>([\s\S]*?)<\/link>/i.exec(block);
      const pubMatch = /<pubDate>([\s\S]*?)<\/pubDate>/i.exec(block);
      const sourceMatch = /<source[^>]*>([\s\S]*?)<\/source>/i.exec(block);

      let title = decodeXmlEntities(titleMatch?.[1] ?? '');
      const link = decodeXmlEntities(linkMatch?.[1] ?? '');
      const source = decodeXmlEntities(sourceMatch?.[1] ?? '') || 'Google News';
      const pubDateRaw = decodeXmlEntities(pubMatch?.[1] ?? '');
      const parsedDate = Date.parse(pubDateRaw);
      const pubDate = Number.isFinite(parsedDate)
        ? new Date(parsedDate).toISOString()
        : new Date().toISOString();

      const suffix = ` - ${source}`;
      if (title.endsWith(suffix)) {
        title = title.slice(0, -suffix.length).trim();
      }
      const safeLink = /^https?:\/\//i.test(link) ? link : '';
      if (!title || !safeLink) continue;

      out.push({
        id: `${region}-${topic}-${out.length}-${safeLink.slice(-14)}`,
        title,
        link: safeLink,
        source,
        pubDate,
        topic,
        region,
      });
    }
    return out;
  }

  app.get('/api/agri-news', async (req, res) => {
    try {
      const rawLang = typeof req.query.lang === 'string' ? req.query.lang : 'en';
      const feedLang = NEWS_LANG_SUPPORTED.has(rawLang) ? rawLang : 'en';
      const rawTopic = typeof req.query.topic === 'string' ? req.query.topic : 'all';
      const topic = rawTopic in NEWS_TOPIC_QUERIES ? rawTopic : 'all';
      const rawRegion = typeof req.query.region === 'string' ? req.query.region : 'all';
      const region = rawRegion in NEWS_REGION_QUERIES ? rawRegion : 'all';
      const force = req.query.force === '1';

      const cacheKey = `${feedLang}:${topic}:${region}`;
      const cached = NEWS_CACHE.get(cacheKey);
      if (!force && cached && Date.now() - Date.parse(cached.fetchedAt) < REGIONAL_CACHE_TTL_MS) {
        res.json({ ...cached, cached: true });
        return;
      }

      const topicTail = topic === 'all' ? '' : ` ${NEWS_TOPIC_QUERIES[topic]}`;
      let items: Array<Record<string, string>> = [];

      if (region === 'all') {
        // Merge live news from Tamil, South, West, East, North & National India in parallel
        const results = await Promise.allSettled([
          fetchGoogleRssItems(NEWS_TOPIC_QUERIES[topic], feedLang, topic, 'all', 6),
          fetchGoogleRssItems(
            `${NEWS_REGION_QUERIES.tamil.query}${topic === 'all' ? '' : ' ' + topic}`,
            'ta',
            topic,
            'tamil',
            4,
          ),
          fetchGoogleRssItems(`${NEWS_REGION_QUERIES.south.query}${topicTail}`, feedLang, topic, 'south', 4),
          fetchGoogleRssItems(`${NEWS_REGION_QUERIES.west.query}${topicTail}`, feedLang, topic, 'west', 4),
          fetchGoogleRssItems(`${NEWS_REGION_QUERIES.east.query}${topicTail}`, feedLang, topic, 'east', 4),
          fetchGoogleRssItems(`${NEWS_REGION_QUERIES.north.query}${topicTail}`, feedLang, topic, 'north', 4),
        ]);

        const seen = new Set<string>();
        const buckets = results
          .filter((r): r is PromiseFulfilledResult<Array<Record<string, string>>> => r.status === 'fulfilled')
          .map((r) => r.value);

        // Interleave regions so all zones appear immediately
        for (let idx = 0; idx < 6; idx++) {
          for (const bucket of buckets) {
            const entry = bucket[idx];
            if (!entry) continue;
            const key = entry.title.toLowerCase().slice(0, 64);
            if (seen.has(key)) continue;
            seen.add(key);
            items.push(entry);
          }
        }
        items = items.slice(0, 24);
      } else {
        const regMeta = NEWS_REGION_QUERIES[region];
        const effectiveLang = region === 'tamil' ? 'ta' : feedLang;
        items = await fetchGoogleRssItems(
          `${regMeta.query}${topic === 'all' ? '' : ' ' + topic}`,
          effectiveLang,
          topic,
          region,
          16,
        );
      }

      const payload = {
        fetchedAt: new Date().toISOString(),
        feedLang: region === 'tamil' ? 'ta' : feedLang,
        region,
        items,
      };
      if (items.length > 0) {
        NEWS_CACHE.set(cacheKey, payload);
      }
      res.json(payload);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to fetch Google farming updates.';
      console.error('/api/agri-news error:', msg);
      res.status(502).json({ error: 'Could not reach live Google farming updates right now.' });
    }
  });

  // Geocode any village, town, district, or city in India (Google Geocoding -> Nominatim fallback)
  app.get('/api/geocode', async (req, res) => {
    try {
      const q = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 140) : '';
      if (!q) {
        res.status(400).json({ error: 'Search location is required.' });
        return;
      }

      const mapsKey = process.env.VITE_GOOGLE_MAPS_API_KEY;
      if (mapsKey) {
        try {
          const gUrl =
            `https://maps.googleapis.com/maps/api/geocode/json` +
            `?address=${encodeURIComponent(q)}` +
            `&components=country:IN&key=${encodeURIComponent(mapsKey)}`;
          const gRes = await fetch(gUrl, {
            headers: { 'X-Goog-Maps-Solution-ID': 'gmp_mcp_codeassist_v1_aistudio' },
            signal: AbortSignal.timeout(6000),
          });
          const gData = (await gRes.json().catch(() => ({}))) as {
            status?: string;
            results?: Array<{
              formatted_address?: string;
              geometry?: { location?: { lat?: number; lng?: number } };
              address_components?: Array<{ long_name: string; types: string[] }>;
            }>;
          };
          if (gData.status === 'OK' && gData.results?.[0]?.geometry?.location) {
            const first = gData.results[0];
            const lat = Number(first.geometry?.location?.lat);
            const lng = Number(first.geometry?.location?.lng);
            const comps = first.address_components ?? [];
            const locality =
              comps.find((c) => c.types.includes('locality'))?.long_name ||
              comps.find((c) => c.types.includes('sublocality'))?.long_name ||
              comps.find((c) => c.types.includes('administrative_area_level_2'))?.long_name ||
              q;
            const state =
              comps.find((c) => c.types.includes('administrative_area_level_1'))?.long_name ||
              'India';
            if (Number.isFinite(lat) && Number.isFinite(lng)) {
              res.json({ name: locality, state, lat, lng, formattedAddress: first.formatted_address || '' });
              return;
            }
          }
        } catch {
          // Fall through to Nominatim
        }
      }

      const nomUrl =
        `https://nominatim.openstreetmap.org/search` +
        `?format=jsonv2&addressdetails=1&countrycodes=in&limit=1&q=${encodeURIComponent(q)}`;
      const nomRes = await fetch(nomUrl, {
        headers: { 'User-Agent': 'AgriProfitAI/1.0' },
        signal: AbortSignal.timeout(7000),
      });
      const nomData = (await nomRes.json().catch(() => [])) as Array<{
        lat?: string;
        lon?: string;
        name?: string;
        display_name?: string;
        address?: {
          city?: string;
          town?: string;
          village?: string;
          suburb?: string;
          county?: string;
          state_district?: string;
          state?: string;
        };
      }>;
      const top = nomData[0];
      if (!top) {
        res.status(404).json({ error: `Could not find "${q}" in India. Try adding state name.` });
        return;
      }
      const lat = Number(top.lat);
      const lng = Number(top.lon);
      const addr = top.address ?? {};
      const name =
        addr.village ||
        addr.town ||
        addr.city ||
        addr.suburb ||
        addr.state_district ||
        addr.county ||
        top.name ||
        q;
      const state = addr.state || 'India';
      res.json({ name, state, lat, lng, formattedAddress: top.display_name || '' });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Geocoding failed.';
      console.error('/api/geocode error:', msg);
      res.status(502).json({ error: 'Could not search location right now.' });
    }
  });

  // Reverse geocode lat/lng -> real village/city & state name
  app.get('/api/reverse-geocode', async (req, res) => {
    try {
      const lat = Number(req.query.lat);
      const lng = Number(req.query.lng);
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
        res.status(400).json({ error: 'Valid lat/lng required.' });
        return;
      }

      const mapsKey = process.env.VITE_GOOGLE_MAPS_API_KEY;
      if (mapsKey) {
        try {
          const gUrl =
            `https://maps.googleapis.com/maps/api/geocode/json` +
            `?latlng=${encodeURIComponent(String(lat))},${encodeURIComponent(String(lng))}` +
            `&key=${encodeURIComponent(mapsKey)}`;
          const gRes = await fetch(gUrl, {
            headers: { 'X-Goog-Maps-Solution-ID': 'gmp_mcp_codeassist_v1_aistudio' },
            signal: AbortSignal.timeout(6000),
          });
          const gData = (await gRes.json().catch(() => ({}))) as {
            status?: string;
            results?: Array<{
              address_components?: Array<{ long_name: string; types: string[] }>;
            }>;
          };
          if (gData.status === 'OK' && gData.results?.[0]) {
            const comps = gData.results[0].address_components ?? [];
            const name =
              comps.find((c) => c.types.includes('locality'))?.long_name ||
              comps.find((c) => c.types.includes('sublocality_level_1'))?.long_name ||
              comps.find((c) => c.types.includes('administrative_area_level_3'))?.long_name ||
              comps.find((c) => c.types.includes('administrative_area_level_2'))?.long_name ||
              `Pinned Area (${lat.toFixed(2)}°N, ${lng.toFixed(2)}°E)`;
            const state =
              comps.find((c) => c.types.includes('administrative_area_level_1'))?.long_name ||
              'India';
            res.json({ name, state });
            return;
          }
        } catch {
          // Fall through to Nominatim
        }
      }

      const nomUrl =
        `https://nominatim.openstreetmap.org/reverse` +
        `?format=jsonv2&addressdetails=1&lat=${encodeURIComponent(String(lat))}&lon=${encodeURIComponent(String(lng))}`;
      const nomRes = await fetch(nomUrl, {
        headers: { 'User-Agent': 'AgriProfitAI/1.0' },
        signal: AbortSignal.timeout(7000),
      });
      const nomData = (await nomRes.json().catch(() => ({}))) as {
        name?: string;
        address?: {
          village?: string;
          town?: string;
          city?: string;
          suburb?: string;
          county?: string;
          state_district?: string;
          state?: string;
        };
      };
      const addr = nomData.address ?? {};
      const name =
        addr.village ||
        addr.town ||
        addr.city ||
        addr.suburb ||
        addr.state_district ||
        addr.county ||
        nomData.name ||
        `Area (${lat.toFixed(2)}°N, ${lng.toFixed(2)}°E)`;
      const state = addr.state || 'India';
      res.json({ name, state });
    } catch {
      res.json({
        name: `Selected Area (${Number(req.query.lat).toFixed(2)}°N, ${Number(req.query.lng).toFixed(2)}°E)`,
        state: 'India',
      });
    }
  });

  // Live daily India market prices (official data.gov.in Agmarknet when key is set + live Google mandi headlines)
  let MANDI_LIVE_CACHE: {
    fetchedAt: string;
    hasOfficialKey: boolean;
    officialPrices: Array<{
      id: string;
      crop: string;
      market: string;
      state: string;
      pricePerQuintal: number;
      minPrice: number;
      maxPrice: number;
      priceDate: string;
      sourceNote: string;
    }>;
    headlines: Array<{ id: string; title: string; link: string; source: string; pubDate: string }>;
  } | null = null;

  app.get('/api/market-prices-live', async (req, res) => {
    try {
      const force = req.query.force === '1';
      if (
        !force &&
        MANDI_LIVE_CACHE &&
        Date.now() - Date.parse(MANDI_LIVE_CACHE.fetchedAt) < NEWS_CACHE_TTL_MS
      ) {
        res.json({ ...MANDI_LIVE_CACHE, cached: true });
        return;
      }

      const dataGovKey = process.env.DATA_GOV_IN_API_KEY || '';
      const officialPrices: Array<{
        id: string;
        crop: string;
        market: string;
        state: string;
        pricePerQuintal: number;
        minPrice: number;
        maxPrice: number;
        priceDate: string;
        sourceNote: string;
      }> = [];

      if (dataGovKey.trim()) {
        try {
          const url =
            `https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070` +
            `?api-key=${encodeURIComponent(dataGovKey.trim())}&format=json&limit=40`;
          const apiRes = await fetch(url, { signal: AbortSignal.timeout(9000) });
          const body = (await apiRes.json().catch(() => ({}))) as {
            records?: Array<Record<string, string>>;
          };
          const rows = Array.isArray(body.records) ? body.records : [];
          rows.forEach((r, idx) => {
            const modal = Number(r.modal_price);
            if (!r.commodity || !Number.isFinite(modal) || modal <= 0) return;
            const rawDate = String(r.arrival_date || '');
            const parts = rawDate.split('/');
            const isoDate =
              parts.length === 3
                ? `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`
                : new Date().toISOString().slice(0, 10);
            officialPrices.push({
              id: `agm_${idx}_${r.market || ''}_${isoDate}`.replace(/\s+/g, '_'),
              crop: String(r.commodity).trim(),
              market: String(r.market || 'Mandi').trim(),
              state: String(r.state || 'India').trim(),
              pricePerQuintal: modal,
              minPrice: Number(r.min_price) || modal,
              maxPrice: Number(r.max_price) || modal,
              priceDate: isoDate,
              sourceNote: 'Live Agmarknet (data.gov.in)',
            });
          });
        } catch (err) {
          console.error('data.gov.in Agmarknet fetch failed:', err);
        }
      }

      // Live Google News India mandi/commodity price headlines (zero API key needed)
      const headlines: Array<{
        id: string;
        title: string;
        link: string;
        source: string;
        pubDate: string;
      }> = [];
      try {
        const rssUrl =
          `https://news.google.com/rss/search` +
          `?q=${encodeURIComponent('India mandi crop prices commodity market MSP turmeric paddy onion tomato')}` +
          `&hl=en-IN&gl=IN&ceid=IN:en`;
        const rssRes = await fetch(rssUrl, {
          headers: { 'User-Agent': 'AgriProfitAI/1.0' },
          signal: AbortSignal.timeout(8000),
        });
        if (rssRes.ok) {
          const xml = await rssRes.text();
          const itemRegex = /<item>([\s\S]*?)<\/item>/gi;
          let match: RegExpExecArray | null;
          while ((match = itemRegex.exec(xml)) !== null && headlines.length < 8) {
            const block = match[1];
            const titleMatch = /<title>([\s\S]*?)<\/title>/i.exec(block);
            const linkMatch = /<link>([\s\S]*?)<\/link>/i.exec(block);
            const pubMatch = /<pubDate>([\s\S]*?)<\/pubDate>/i.exec(block);
            const sourceMatch = /<source[^>]*>([\s\S]*?)<\/source>/i.exec(block);
            let title = decodeXmlEntities(titleMatch?.[1] ?? '');
            const link = decodeXmlEntities(linkMatch?.[1] ?? '');
            const source = decodeXmlEntities(sourceMatch?.[1] ?? '') || 'Google News';
            const suffix = ` - ${source}`;
            if (title.endsWith(suffix)) title = title.slice(0, -suffix.length).trim();
            const parsedDate = Date.parse(decodeXmlEntities(pubMatch?.[1] ?? ''));
            const pubDate = Number.isFinite(parsedDate)
              ? new Date(parsedDate).toISOString()
              : new Date().toISOString();
            if (title && /^https?:\/\//i.test(link)) {
              headlines.push({ id: `mnews_${headlines.length}`, title, link, source, pubDate });
            }
          }
        }
      } catch {
        // Non-fatal
      }

      MANDI_LIVE_CACHE = {
        fetchedAt: new Date().toISOString(),
        hasOfficialKey: Boolean(dataGovKey.trim()) && officialPrices.length > 0,
        officialPrices,
        headlines,
      };
      res.json(MANDI_LIVE_CACHE);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to load live mandi updates.';
      res.status(502).json({ error: msg });
    }
  });

  return app;
}

async function startServer() {
  const app = createApiApp();

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir));
    app.use((req, res) => {
      if (req.method === 'GET' || req.method === 'HEAD') {
        res.sendFile(path.join(distDir, 'index.html'));
        return;
      }
      res.status(404).end();
    });
  }

  app.listen(PORT, HOST, () => {
    console.log(`AgriProfit AI v1.1.0 running at http://${HOST}:${PORT}`);
  });
}

if (!process.env.VERCEL) {
  void startServer();
}
