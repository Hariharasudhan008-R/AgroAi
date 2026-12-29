import appIconImg from '../assets/images/agriprofit_app_icon_1798438043763.jpg';
import appLogoImg from '../assets/images/agriprofit_logo_1798386287505.jpg';
import heroTractorImg from '../assets/images/botanical_hero_tractor_sunrise_1798465152953.jpg';
import heroAerialImg from '../assets/images/hero_farmland_aerial_1798383971207.jpg';
import farmCottageImg from '../assets/images/card_my_farms_cottage_1798465154042.jpg';
import weatherSkyImg from '../assets/images/card_live_weather_sky_1798465152604.jpg';
import smartIrrigationImg from '../assets/images/smart_irrigation_dawn_1798383974994.jpg';
import goldenSunsetImg from '../assets/images/kpi_roi_golden_sunset_1798465150267.jpg';
import savedPlansFieldImg from '../assets/images/kpi_saved_plans_field_1798465153961.jpg';
import paddyImg from '../assets/images/crop_paddy_rice_1798464335407.jpg';
import bananaImg from '../assets/images/crop_banana_g9_1798464338027.jpg';
import tomatoImg from '../assets/images/crop_tomato_fresh_1798464336722.jpg';
import turmericImg from '../assets/images/crop_turmeric_root_1798464397971.jpg';
import groundnutImg from '../assets/images/crop_groundnut_peanut_1798464333926.jpg';
import milletsImg from '../assets/images/crop_millets_ragi_1798464335319.jpg';
import polyhouseImg from '../assets/images/demo_polyhouse_farm_1798469905071.jpg';
import solarPumpImg from '../assets/images/demo_solar_pump_1798469906208.jpg';
import soilTestingImg from '../assets/images/demo_soil_testing_1798469903939.jpg';
import vermicompostImg from '../assets/images/demo_vermicompost_bed_1798469905706.jpg';
import droneSprayingImg from '../assets/images/demo_drone_spraying_1798469954387.jpg';
import hydroponicsImg from '../assets/images/demo_hydroponics_greens_1798471330965.jpg';
import aquacultureImg from '../assets/images/demo_aquaculture_pond_1798471335563.jpg';
import cardamomImg from '../assets/images/demo_spice_cardamom_1798471331079.jpg';
import onionImg from '../assets/images/demo_onion_curing_1798471379610.jpg';
import sugarcaneImg from '../assets/images/demo_sugarcane_harvest_1798471353111.jpg';
import beekeepingImg from '../assets/images/demo_beekeeping_apiary_1798469904402.jpg';
import cottonImg from '../assets/images/demo_cotton_bolls_1798471333179.jpg';
import dairyImg from '../assets/images/demo_dairy_farm_1798469905563.jpg';
import mushroomImg from '../assets/images/demo_mushroom_unit_1798469955007.jpg';
import companyShowcaseImg from '../assets/images/linkedin_brand_showcase_v2_1798459705710.jpg';
import companyHeroImg from '../assets/images/linkedin_hero_banner_v2_1798459705578.jpg';
import companyFeaturesImg from '../assets/images/linkedin_features_square_1798458750100.jpg';
import companyCardImg from '../assets/images/linkedin_brand_card_1798458750535.jpg';
import type { AppSection } from '../types';

export type GuideCategory =
  | 'all'
  | 'getting_started'
  | 'core_farming'
  | 'ai_media'
  | 'data_security'
  | 'company_setup';

export interface GuideStepItem {
  id: string;
  step: number;
  category: Exclude<GuideCategory, 'all'>;
  title: string;
  summary: string;
  details: string[];
  proTip: string;
  image: string;
  alt: string;
  targetSection?: AppSection;
  isRealScreenshot?: boolean;
}

export interface WalkthroughChapter {
  id: string;
  index: number;
  title: string;
  durationSec: number;
  image: string;
  alt: string;
  bullets: string[];
  narration: string;
  targetSection?: AppSection;
}

export interface LengthyGuideVideo {
  id: string;
  title: string;
  subtitle: string;
  level: 'Beginner' | 'Operations' | 'Enterprise';
  totalDurationLabel: string;
  coverImage: string;
  accentClass: string;
  chapters: WalkthroughChapter[];
}

export const GUIDE_CATEGORY_LABELS: Record<GuideCategory, string> = {
  all: 'All 30 Steps',
  getting_started: 'Getting Started',
  core_farming: 'Core Farming',
  ai_media: 'AI & Media',
  data_security: 'Data & Security',
  company_setup: 'Company Launch',
};

/**
 * 30 Visual Sample Steps explaining how to use AgriProfit AI end-to-end
 * (including the user's real mobile app screenshot as Step 1).
 */
export const HOW_TO_USE_STEPS: GuideStepItem[] = [
  // Getting Started (1-6)
  {
    id: 'step_01',
    step: 1,
    category: 'getting_started',
    title: 'Open Overview Dashboard (Mobile & Desktop)',
    summary: 'Inspect real-time farm KPIs, Top Profit Opportunities, live agri news, and quick shortcuts immediately after opening the app.',
    details: [
      'Launch AgriProfit AI on mobile or desktop browser.',
      'Check the top bar for navigation menu, Back button, Live India IST clock, Vault Lock, and Ask AI.',
      'Scroll down to review Top Profit Opportunities, Recent Cloud Plans, and the MIT License & Terms.',
    ],
    proTip: 'On mobile, tap the top-left menu icon to jump cleanly to any module.',
    image: '/assets/aistudio/Screenshot_20261229_135804_e358fb56.jpg',
    alt: 'Real mobile screenshot of AgriProfit AI Overview Dashboard',
    targetSection: 'overview',
    isRealScreenshot: true,
  },
  {
    id: 'step_02',
    step: 2,
    category: 'getting_started',
    title: 'Switch Between 23 Indian Languages',
    summary: 'Translate the entire app interface, Ask AI, and video dubbing into Tamil, Malayalam, Hindi, Telugu, Kannada, or any of 23 languages.',
    details: [
      'Open the left sidebar and locate the Language selector near the bottom.',
      'Choose your preferred language from English plus all 22 scheduled Indian languages.',
      'Every heading, Ask AI reply, and dubbed video automatically adapts to that language.',
    ],
    proTip: 'Train field teams in their own native language with zero extra translation work.',
    image: appLogoImg,
    alt: 'AgriProfit AI multilingual identity logo',
    targetSection: 'overview',
  },
  {
    id: 'step_03',
    step: 3,
    category: 'getting_started',
    title: 'Sign In Securely (Email, Google, or Phone OTP)',
    summary: 'Create your private cloud account so every farm plot, crop plan, report, and alert stays synced safely across devices.',
    details: [
      'Tap Sign In or Sign Up in the top header or sidebar footer.',
      'Choose Google Sign-In, Email & Password, or Phone OTP verification.',
      'Once signed in, your private cloud workspace activates automatically.',
    ],
    proTip: 'Have each company manager or farmer use their own account for isolated data privacy.',
    image: appIconImg,
    alt: 'AgriProfit AI app icon emblem',
    targetSection: 'account',
  },
  {
    id: 'step_04',
    step: 4,
    category: 'getting_started',
    title: 'Pick Light/Dark Theme & 40 Visual Styles',
    summary: 'Personalize the app appearance using classic, modern, agriculture, and anime-inspired interface styles.',
    details: [
      'Open Styles from the sidebar menu.',
      'Filter through 40 curated visual themes and tap any card to preview immediately.',
      'Switch between Daylight Glass and Midnight Glass anytime from the sidebar.',
    ],
    proTip: 'Daylight Glass works best outdoors in bright sunlight on farm visits.',
    image: hydroponicsImg,
    alt: 'Modern vertical greens illustrating sleek UI styles',
    targetSection: 'styles',
  },
  {
    id: 'step_05',
    step: 5,
    category: 'getting_started',
    title: 'Control 30 Live Ambient Animations',
    summary: 'Enable calm agriculture or anime ambient motion layers with adjustable speed and intensity.',
    details: [
      'Open Animations in the sidebar.',
      'Pick from 18 agriculture effects or 12 anime ambient scenes.',
      'Pause animations anytime during battery-saving fieldwork.',
    ],
    proTip: 'Use subtle nature motion during company demos and investor presentations.',
    image: beekeepingImg,
    alt: 'Sunlit apiary illustrating gentle ambient motion effects',
    targetSection: 'animations',
  },
  {
    id: 'step_06',
    step: 6,
    category: 'getting_started',
    title: 'Explore the Agri Hub Command Center',
    summary: 'Access soil guides, pest diagnosis notes, seasonal checklists, helplines, and farm diary logs in one unified hub.',
    details: [
      'Tap Agri Hub from the sidebar or Overview quick actions.',
      'Switch between checklists, soil health tools, diary expenses, and module shortcuts.',
      'Log every input purchase to keep accurate seasonal profit records.',
    ],
    proTip: 'Start each morning inside Agri Hub to verify field tasks and weather alerts.',
    image: heroAerialImg,
    alt: 'Aerial overview of multi-crop Indian farmland blocks',
    targetSection: 'hub',
  },

  // Core Farming (7-15)
  {
    id: 'step_07',
    step: 7,
    category: 'core_farming',
    title: 'Register Your Plots in My Farms',
    summary: 'Save every farmland plot with name, state, soil type, water availability, area, and budget.',
    details: [
      'Open My Farms and click Add Farm.',
      'Enter plot area, soil type (red/black/loamy/clay), water source, and target budget.',
      'Click Simulate Profit on any plot to pre-fill the Profit Simulator in one tap.',
    ],
    proTip: 'Create separate plots per borewell or drip zone for cleaner cost tracking.',
    image: farmCottageImg,
    alt: 'Indian farmstead plot layout example',
    targetSection: 'farms',
  },
  {
    id: 'step_08',
    step: 8,
    category: 'core_farming',
    title: 'Run the 79-Model Profit Simulator',
    summary: 'Compare crops and agri-ventures ranked automatically by ROI, net profit, payback period, and match score.',
    details: [
      'Go to Profit Simulator and adjust State, Soil, Water, Land size, Season, and Budget.',
      'Switch Focus between All, Crops only, or Agri-Ventures (dairy, poultry, mushroom, fishery).',
      'Save winning scenarios straight to your private cloud database.',
    ],
    proTip: 'Test both conservative and high-yield budgets before finalizing planting.',
    image: heroTractorImg,
    alt: 'Tractor preparing sunlit field for crop profit planning',
    targetSection: 'planner',
  },
  {
    id: 'step_09',
    step: 9,
    category: 'core_farming',
    title: 'Estimate Seeds, NPK & Water in Crop Calculator',
    summary: 'Calculate exact seed weight, Urea/DAP/MOP bags, water volume, drip savings, net profit, and breakeven rate.',
    details: [
      'Open Crop Calculator from the sidebar.',
      'Pick a crop preset (Paddy, Banana, Tomato, Turmeric, Groundnut, etc.) and select Acre, Hectare, Cent, Gunta, or Bigha.',
      'Toggle Drip Irrigation ON to view instant water and cost savings.',
    ],
    proTip: 'Check the Breakeven Price before signing contract-farming or mandi deals.',
    image: paddyImg,
    alt: 'Golden paddy sheaves representing accurate crop input calculation',
    targetSection: 'calculator',
  },
  {
    id: 'step_10',
    step: 10,
    category: 'core_farming',
    title: 'Check Live Weather & Rain Advisories',
    summary: 'Inspect 5-day temperature, rain chance, wind speed, and spraying suitability anywhere in India.',
    details: [
      'Open Live Weather and search your village, town, or district.',
      'Tap any location on the map to fetch hyper-local forecast data.',
      'Ask AI for crop-specific irrigation or spray advice based on today’s forecast.',
    ],
    proTip: 'Delay foliar spraying when rain probability exceeds 40% or wind is strong.',
    image: weatherSkyImg,
    alt: 'Monsoon sky clouds over green Indian farm field',
    targetSection: 'weather',
  },
  {
    id: 'step_11',
    step: 11,
    category: 'core_farming',
    title: 'Track Mandi Market Prices & Trends',
    summary: 'Compare current modal rates per quintal and check trend direction before harvesting or selling.',
    details: [
      'Navigate to Market Prices and filter by crop or state.',
      'Review historical trend charts and Agmarknet / e-NAM reference links.',
      'Identify peak selling windows to avoid distress sales.',
    ],
    proTip: 'Pair onion or turmeric curing with rate trends to capture better margins.',
    image: tomatoImg,
    alt: 'Fresh graded red tomatoes ready for mandi market sale',
    targetSection: 'prices',
  },
  {
    id: 'step_12',
    step: 12,
    category: 'core_farming',
    title: 'Compare Top 3 Crops & 3-Year Forecast',
    summary: 'View side-by-side ROI, risk level, intercropping suggestions, subsidy links, and multi-year profit curves.',
    details: [
      'Open Compare & Forecast and choose up to 3 crops or ventures.',
      'Inspect year-1 through year-3 cumulative returns side-by-side.',
      'Review matching government subsidies to reduce upfront capital cost.',
    ],
    proTip: 'Combine a short-cycle vegetable with a long-term plantation for steady cashflow.',
    image: goldenSunsetImg,
    alt: 'Golden harvest field comparing multi-year crop returns',
    targetSection: 'compare',
  },
  {
    id: 'step_13',
    step: 13,
    category: 'core_farming',
    title: 'Schedule Smart Irrigation & Sensor Zones',
    summary: 'Log soil moisture zones, toggle Auto/Manual pump cycles, and monitor daily water usage totals.',
    details: [
      'Open Smart Irrigation and register each drip or sprinkler block.',
      'Log pump runs with duration and moisture notes to build reliable water history.',
      'Review solar pump and drip savings alongside power schedules.',
    ],
    proTip: 'Irrigate early morning or evening to cut evaporation loss dramatically.',
    image: smartIrrigationImg,
    alt: 'Precision drip irrigation lines operating at sunrise',
    targetSection: 'irrigation',
  },
  {
    id: 'step_14',
    step: 14,
    category: 'core_farming',
    title: 'Stress-Test Loans & Risks in Scenario Lab',
    summary: 'Simulate KCC agri-loan EMIs, subsidy percentages, yield drops, and mandi price crashes safely.',
    details: [
      'Go to Scenario Lab and enter loan amount, interest rate, and tenure.',
      'Slide market price drop (-30% to +30%) to verify downside safety.',
      'Review net cashflow after loan EMI before borrowing.',
    ],
    proTip: 'Always confirm the farm remains profitable even if mandi rates drop 15%.',
    image: soilTestingImg,
    alt: 'Soil fertility testing lab measuring pH and moisture',
    targetSection: 'lab',
  },
  {
    id: 'step_15',
    step: 15,
    category: 'core_farming',
    title: 'Follow Seasonal Calendar & Smart Farm Tools',
    summary: 'Plan Kharif, Rabi, and Zaid schedules alongside unit converters, NPK ratios, and drone spray sizing.',
    details: [
      'Open Crop Calendar to see active sowing and harvest months across India.',
      'Switch to Smart Tools for land conversion (acre/cent/gunta/bigha) and fertilizer mix math.',
      'Share schedules directly with supervisors and farm workers.',
    ],
    proTip: 'Stagger vegetable sowing every 2 weeks for continuous weekly revenue.',
    image: droneSprayingImg,
    alt: 'Agricultural drone spraying green crop canopy accurately',
    targetSection: 'tools',
  },

  // AI & Media (16-21)
  {
    id: 'step_16',
    step: 16,
    category: 'ai_media',
    title: 'Ask AI via Voice or Text in 23 Languages',
    summary: 'Get instant farming, profit, subsidy, and app usage answers spoken aloud in your native language.',
    details: [
      'Click the Ask AI button at the bottom-right or top header.',
      'Type or hold the mic to ask questions in Tamil, Malayalam, Hindi, English, or any of 23 languages.',
      'Turn Voice On to listen automatically to spoken replies.',
    ],
    proTip: 'Switch the Voice dropdown right inside Ask AI to test male or female voices.',
    image: cardamomImg,
    alt: 'Spice plantation representing intelligent multilingual agri advisory',
    targetSection: 'overview',
  },
  {
    id: 'step_17',
    step: 17,
    category: 'ai_media',
    title: 'Choose From 10 AI Voice Models (5 Male + 5 Female)',
    summary: 'Select distinct male or female narrator personas across Ask AI, Video Dubbing, and Govt Updates.',
    details: [
      'Open AI Voice Models from the sidebar.',
      'Switch between Female (Ananya, Kavya, Meera, Priya, Divya) and Male (Arjun, Karthik, Vikram, Rohan, Surya).',
      'Tap Preview Voice to hear live audio before locking your default narrator.',
    ],
    proTip: 'Use Vikram or Divya for official policy briefings; Kavya or Karthik for lively tutorials.',
    image: polyhouseImg,
    alt: 'Modern polyhouse representing clear AI voice narration studio',
    targetSection: 'voices',
  },
  {
    id: 'step_18',
    step: 18,
    category: 'ai_media',
    title: 'Watch 78 Demo Videos With AI Voice Dubbing',
    summary: 'Stream Tamil, Malayalam, and Pan-India farming tutorials from Basic to Advanced with 23-language dubbing.',
    details: [
      'Open Demo Videos and filter by category, region, or search keyword.',
      'Click any video to open the player, select any of the 23 languages, and tap AI Voice Dub.',
      'The original audio mutes automatically while the dubbed voice narration plays with live transcript.',
    ],
    proTip: 'Use 0.85x speed for training beginners or 1.2x speed for fast team briefings.',
    image: sugarcaneImg,
    alt: 'Sugarcane harvest video tutorial showcase',
    targetSection: 'videos',
  },
  {
    id: 'step_19',
    step: 19,
    category: 'ai_media',
    title: 'Browse 68 Curated Demo Farm Images',
    summary: 'Study visual examples of crops, polyhouses, dairy, mushroom units, solar pumps, and organic beds.',
    details: [
      'Open Demo Images from the sidebar.',
      'Filter by Tamil, Malayalam, or topic categories to inspect real farming setups.',
      'Tap any image to open fullscreen preview and share visual standards with your team.',
    ],
    proTip: 'Use gallery photos as field-quality benchmarks during buyer inspections.',
    image: mushroomImg,
    alt: 'Indoor mushroom cultivation racks demonstration image',
    targetSection: 'gallery',
  },
  {
    id: 'step_20',
    step: 20,
    category: 'ai_media',
    title: 'Monitor Live Govt & All-State Agri Updates (2020–2026)',
    summary: 'Track Central Govt and all 28 States + 8 UTs agricultural rules, terms, MSP orders, videos, and live feeds.',
    details: [
      'Open Govt Agri Updates to see live IST time and permanent 2020–2026 policy history.',
      'Filter by Central Govt, individual State, Year, or Update Type (Rules, Schemes, MSP, Video, Image).',
      'New live updates auto-sync every 5 minutes and store locally for quick reference.',
    ],
    proTip: 'Tap Listen to hear any government rule or scheme read aloud in your language.',
    image: solarPumpImg,
    alt: 'Solar irrigation pump under PM-KUSUM government subsidy program',
    targetSection: 'govt',
  },
  {
    id: 'step_21',
    step: 21,
    category: 'ai_media',
    title: 'Stay Ahead With Daily Live Farming News',
    summary: 'Read fresh policy, mandi, weather, and agri-tech news streams right inside the workspace.',
    details: [
      'Open Farming News from the sidebar or Overview feed.',
      'Filter by Schemes, Mandi, Weather, Tech, or regional tags.',
      'Tap Ask AI on any headline for a quick plain-language summary.',
    ],
    proTip: 'Check morning news before purchasing fertilizer or committing crop shipments.',
    image: cottonImg,
    alt: 'Fresh cotton bolls ready for harvest and market tracking',
    targetSection: 'news',
  },

  // Data & Security (22-26)
  {
    id: 'step_22',
    step: 22,
    category: 'data_security',
    title: 'Protect Figures With Farm Vault PIN Lock',
    summary: 'Mask investment, revenue, and net profit values on screen whenever sharing your phone or laptop.',
    details: [
      'Open Account to configure your 4–6 digit Farm Vault PIN.',
      'Tap the Lock icon in the top header anytime to mask financial amounts instantly.',
      'Unlock only when reviewing private margins with authorized partners.',
    ],
    proTip: 'Always enable Vault Lock before presenting live demos to outside visitors.',
    image: savedPlansFieldImg,
    alt: 'Secure green farm plots symbolizing private cloud plan storage',
    targetSection: 'account',
  },
  {
    id: 'step_23',
    step: 23,
    category: 'data_security',
    title: 'Manage Saved Cloud Plans in My Plans',
    summary: 'Review, update status (Planned / Active / Harvested), and audit every saved crop plan privately.',
    details: [
      'Navigate to My Plans (Database) in the sidebar.',
      'Cycle each plan status as crops progress from sowing to harvest.',
      'Delete outdated drafts or keep harvested records for seasonal comparisons.',
    ],
    proTip: 'Comparing actual vs. planned ROI builds stronger bank loan credibility.',
    image: bananaImg,
    alt: 'Healthy G9 banana plantation tracked across harvest cycles',
    targetSection: 'database',
  },
  {
    id: 'step_24',
    step: 24,
    category: 'data_security',
    title: 'Export Loan-Ready PDF, CSV & JSON Reports',
    summary: 'Generate clean investor, bank, and internal company reports with one click.',
    details: [
      'Open Reports & Export from the sidebar.',
      'Choose PDF summary for banks/investors, CSV for Excel sheets, or JSON for full backups.',
      'Download clean, timestamped summaries anytime.',
    ],
    proTip: 'Export monthly backups to Google Drive for double safety.',
    image: onionImg,
    alt: 'Cured red onions graded for inventory reporting',
    targetSection: 'reports',
  },
  {
    id: 'step_25',
    step: 25,
    category: 'data_security',
    title: 'Verify Official Trusted Agri Sources',
    summary: 'Cross-check market rates, weather data, soil portals, and agricultural university advisories.',
    details: [
      'Open Global Sources in the sidebar.',
      'Visit official links such as Agmarknet, e-NAM, Soil Health Card, and ICAR portals.',
      'Always verify local MSP and input dosage before large purchases.',
    ],
    proTip: 'Bookmark verified state agri portals for rapid field verification.',
    image: groundnutImg,
    alt: 'Harvested groundnut pods representing verified mandi benchmarks',
    targetSection: 'sources',
  },
  {
    id: 'step_26',
    step: 26,
    category: 'data_security',
    title: 'Review MIT License & Terms & Conditions',
    summary: 'Ensure transparent legal and compliance awareness for commercial and company deployments.',
    details: [
      'Scroll to License & Terms on the Overview Dashboard.',
      'Click Read MIT License to inspect open-source usage permissions.',
      'Review Terms & Conditions regarding planning estimates and third-party media attribution.',
    ],
    proTip: 'Include the MIT copyright notice when distributing internal company builds.',
    image: companyCardImg,
    alt: 'AgriProfit AI brand and compliance showcase card',
    targetSection: 'overview',
  },

  // Company Launch (27-30)
  {
    id: 'step_27',
    step: 27,
    category: 'company_setup',
    title: 'Plan Multi-Crop Ventures for Your New Company',
    summary: 'Combine high-margin crops with allied ventures like dairy, aquaculture, vermicompost, or polyhouses.',
    details: [
      'Filter the Profit Simulator by Ventures to evaluate scalable agri-businesses.',
      'Pair organic crop waste with vermicompost or dairy feed to lower input costs.',
      'Document capital vs. recurring operating costs clearly for co-founders.',
    ],
    proTip: 'Integrated farming models protect company revenue when one crop price dips.',
    image: dairyImg,
    alt: 'Commercial dairy venture integrated with crop farming',
    targetSection: 'planner',
  },
  {
    id: 'step_28',
    step: 28,
    category: 'company_setup',
    title: 'Build Soil-to-Market Quality SOPs',
    summary: 'Use the visual library, compost guides, and aquaculture/spice benchmarks to standardize team workflows.',
    details: [
      'Pair Demo Images with step-by-step checklists from Agri Hub.',
      'Define soil test thresholds, irrigation times, and harvest grading standards.',
      'Share the same SOP across every farm unit operated by your company.',
    ],
    proTip: 'Standardized grading immediately unlocks better wholesale and export pricing.',
    image: vermicompostImg,
    alt: 'Organic vermicompost beds showing standardized quality process',
    targetSection: 'gallery',
  },
  {
    id: 'step_29',
    step: 29,
    category: 'company_setup',
    title: 'Train New Staff With Dubbed Video Courses',
    summary: 'Onboard supervisors, agronomists, and field workers rapidly using the 3 lengthy multi-language video guides.',
    details: [
      'Play Video 1 for basic navigation, Video 2 for farm operations, and Video 3 for AI & security.',
      'Pick each worker’s preferred language and voice model so everyone learns effortlessly.',
      'Track completion using the checkboxes right inside this How To Use dashboard.',
    ],
    proTip: 'Run a 30-minute onboarding huddle using all 3 walkthrough videos on day one.',
    image: companyShowcaseImg,
    alt: 'Company product showcase for onboarding agribusiness teams',
    targetSection: 'guide',
  },
  {
    id: 'step_30',
    step: 30,
    category: 'company_setup',
    title: 'Scale Operations & Track Live Support Alerts',
    summary: 'Monitor farm alerts, collect team feedback, submit field visit tickets, and expand confidently across states.',
    details: [
      'Open Support & Alerts to track weather, soil, irrigation, and policy notifications.',
      'Use Feedback ratings to collect field suggestions from growers and supervisors.',
      'Export consolidated PDF/CSV reports for monthly board and partner reviews.',
    ],
    proTip: 'Pair weekly Govt Agri Updates reviews with monthly ROI reports for disciplined growth.',
    image: companyHeroImg,
    alt: 'Enterprise-ready AgriProfit AI banner for scaling operations',
    targetSection: 'support',
  },
];

/**
 * 3 Lengthy Multi-Chapter Video Walkthroughs with full AI Voice Dubbing across ALL 23 Indian languages.
 */
export const LENGTHY_GUIDE_VIDEOS: LengthyGuideVideo[] = [
  {
    id: 'guide_vid_onboarding',
    title: 'Video 1: Complete App Onboarding & Getting Started',
    subtitle: 'Full beginner walkthrough — Overview, 23 languages, sign-in, themes, animations, Agri Hub, and My Farms.',
    level: 'Beginner',
    totalDurationLabel: '5:20',
    coverImage: companyFeaturesImg,
    accentClass: 'from-emerald-600/90 to-teal-700/90',
    chapters: [
      {
        id: 'v1_c1',
        index: 1,
        title: 'Welcome to AgriProfit AI',
        durationSec: 32,
        image: companyHeroImg,
        alt: 'AgriProfit AI company overview banner',
        bullets: [
          'Built for farmers, FPOs & new agribusiness companies',
          'Free core workspace — Plans & Billing completely removed',
          'Works smoothly on mobile, tablet & desktop browsers',
        ],
        narration:
          'Welcome to AgriProfit AI, your complete digital agriculture command center for launching and running a modern farming company. Every core module in this workspace is open and ready to use without subscription paywalls. In this complete onboarding video, we will walk step-by-step through the Overview dashboard, language selection, secure cloud sign-in, visual themes, and setting up your very first farm plot.',
        targetSection: 'overview',
      },
      {
        id: 'v1_c2',
        index: 2,
        title: 'Reading the Overview Dashboard',
        durationSec: 30,
        image: '/assets/aistudio/Screenshot_20261229_135804_e358fb56.jpg',
        alt: 'Mobile Overview dashboard real screenshot',
        bullets: [
          'Live India IST clock visible at top of the workspace',
          'Top Profit Opportunities ranked by match score & ROI',
          'Recent Cloud Plans, Live News & MIT License summary',
        ],
        narration:
          'When you open AgriProfit AI on mobile or desktop, the Overview dashboard displays everything important in one glance. Check the live Indian Standard Time clock in the header, inspect your four KPI cards covering saved plans, portfolio profit, average ROI, and catalog models, and review Top Profit Opportunities below. Scroll down anytime to view the MIT License and Terms & Conditions.',
        targetSection: 'overview',
      },
      {
        id: 'v1_c3',
        index: 3,
        title: 'Switching Across 23 Indian Languages',
        durationSec: 30,
        image: appLogoImg,
        alt: 'Multilingual AgriProfit AI identity',
        bullets: [
          'English plus all 22 official scheduled Indian languages',
          'Instantly translates menus, labels, Ask AI & video dubs',
          'Ideal for training diverse regional farm teams',
        ],
        narration:
          'Because farming teams speak many regional languages across India, AgriProfit AI supports twenty-three languages out of the box. Open the sidebar menu and tap the Language switcher to choose Tamil, Malayalam, Hindi, Telugu, Kannada, Bengali, Marathi, Gujarati, Punjabi, and more. Your entire interface, Ask AI responses, and dubbed video narrations immediately switch to that language.',
        targetSection: 'overview',
      },
      {
        id: 'v1_c4',
        index: 4,
        title: 'Creating Your Private Cloud Account',
        durationSec: 32,
        image: appIconImg,
        alt: 'Secure cloud account login',
        bullets: [
          'Sign in using Google, Email & Password, or Phone OTP',
          'Every user’s farm records stay strictly isolated & private',
          'Cross-device sync works automatically everywhere',
        ],
        narration:
          'To save your farms, crop plans, irrigation logs, and reports safely in the cloud, click Sign In or Sign Up. You can sign in quickly with Google, Email and Password, or Phone OTP verification. Each company manager or farmer receives a private isolated workspace so confidential budgets and yield data stay strictly protected.',
        targetSection: 'account',
      },
      {
        id: 'v1_c5',
        index: 5,
        title: 'Light/Dark Mode & 40 UI Styles',
        durationSec: 32,
        image: hydroponicsImg,
        alt: 'Modern vertical hydroponics visual style',
        bullets: [
          'Toggle Daylight Glass for bright outdoor sunlight',
          'Midnight Glass designed for low-eye-strain night review',
          '40 curated core, agriculture & anime-themed styles',
        ],
        narration:
          'Open the Styles menu to personalize how the platform looks for your team. Choose Daylight Glass when working outdoors in bright sunlight, or Midnight Glass during evening planning sessions. You can explore forty distinct visual styles inspired by classic design, precision agriculture, and vibrant anime aesthetics with a single tap.',
        targetSection: 'styles',
      },
      {
        id: 'v1_c6',
        index: 6,
        title: '30 Live Ambient Animations',
        durationSec: 30,
        image: beekeepingImg,
        alt: 'Gentle ambient nature motion over apiary',
        bullets: [
          '18 agriculture & 12 anime ambient animation layers',
          'Custom speed and intensity controls inside Animations',
          'Turn off anytime for zero distraction or battery savings',
        ],
        narration:
          'Inside the Animations page, you can activate thirty smooth ambient backgrounds including rainfall, golden pollen drift, monsoon clouds, and energetic anime-inspired overlays. Adjust the speed and visual intensity to match investor demos, or disable animations whenever you want maximum battery life during long field visits.',
        targetSection: 'animations',
      },
      {
        id: 'v1_c7',
        index: 7,
        title: 'Navigating the Agri Hub',
        durationSec: 34,
        image: heroAerialImg,
        alt: 'Aerial view of multi-crop Indian farmland',
        bullets: [
          'Seasonal farming checklists & daily diary expense log',
          'Soil testing tips, pest guides & helpline numbers',
          'One-click shortcuts to every farming module',
        ],
        narration:
          'Think of Agri Hub as your daily operations board. From here, field supervisors can check soil testing references, log daily farm expenses inside the diary, tick off seasonal checklists, and reach official Kisan helplines immediately. Every shortcut tile takes you straight to the right calculator or monitoring screen.',
        targetSection: 'hub',
      },
      {
        id: 'v1_c8',
        index: 8,
        title: 'Adding Your First Plot in My Farms',
        durationSec: 34,
        image: farmCottageImg,
        alt: 'Farmhouse and crop plot layout',
        bullets: [
          'Save farm name, district, soil type & water source',
          'Record acreage and available seasonal budget',
          'One-click handoff straight into Profit Simulator',
        ],
        narration:
          'Now open My Farms to map out your real land parcels. Enter the plot name, state, soil category, irrigation source, land area, and budget for each block. Once saved, press Simulate Profit on any farm card to load those exact values directly into the Profit Simulator without retyping anything.',
        targetSection: 'farms',
      },
      {
        id: 'v1_c9',
        index: 9,
        title: 'Using Back Navigation & Showcase Previews',
        durationSec: 30,
        image: turmericImg,
        alt: 'Turmeric root visual preview banner',
        bullets: [
          'Every page includes real farm example preview photos',
          'Tap any preview photo to inspect fullscreen details',
          'Use the header Back arrow or Backspace to step back',
        ],
        narration:
          'Every section inside AgriProfit AI displays curated example farm photography at the top so new team members instantly recognize real-world crop quality, polyhouse builds, and irrigation setups. Tap any thumbnail to zoom fullscreen, and use the Back arrow in the header whenever you want to return to the previous page.',
        targetSection: 'overview',
      },
      {
        id: 'v1_c10',
        index: 10,
        title: 'Checklist Complete — Ready for Operations',
        durationSec: 36,
        image: goldenSunsetImg,
        alt: 'Golden harvest field at sunset',
        bullets: [
          'Account verified & language configured',
          'Plots saved cleanly in My Farms',
          'Continue to Video 2 for profit, calculator & live govt rules',
        ],
        narration:
          'Congratulations! You now know how to navigate the entire AgriProfit AI interface, switch languages, customize visual comfort, and organize your farmland plots. In Video Two, we will dive deep into planning profitable crops, calculating seeds and fertilizer accurately, reading live weather and mandi rates, and tracking live Indian government agriculture updates.',
        targetSection: 'guide',
      },
    ],
  },
  {
    id: 'guide_vid_operations',
    title: 'Video 2: Profit Simulator, Crop Calculator & Govt Updates',
    subtitle: 'Full operational guide — ROI planning, NPK/water math, weather, mandi prices, irrigation, scenario lab & 2020–2026 rules.',
    level: 'Operations',
    totalDurationLabel: '6:10',
    coverImage: heroTractorImg,
    accentClass: 'from-amber-600/90 to-emerald-700/90',
    chapters: [
      {
        id: 'v2_c1',
        index: 1,
        title: 'Opening the 79-Model Profit Simulator',
        durationSec: 36,
        image: heroTractorImg,
        alt: 'Tractor preparing land for profitable crop cycle',
        bullets: [
          'Filter by State, Soil, Water, Land Unit, Season & Budget',
          'Covers both traditional crops & scalable agri-ventures',
          'Ranks best matches by profit, ROI % & risk level',
        ],
        narration:
          'Welcome to Video Two, covering daily farm operations and financial planning. Open the Profit Simulator to evaluate seventy-nine pan-India crops and agri-ventures side by side. Set your state, soil profile, water source, acreage, season, and capital budget, and the engine ranks the strongest profit opportunities immediately.',
        targetSection: 'planner',
      },
      {
        id: 'v2_c2',
        index: 2,
        title: 'Deep Dive Into Crop Calculator',
        durationSec: 40,
        image: paddyImg,
        alt: 'Golden paddy sheaves for seed and fertilizer budgeting',
        bullets: [
          '12 instant crop presets with Acre, Hectare, Cent, Gunta & Bigha',
          'Calculates seed rate, Urea, DAP, MOP bags & water demand',
          'Toggle Drip Irrigation to preview cost & water savings',
        ],
        narration:
          'Next, open the dedicated Crop Calculator to turn your plan into exact field purchase quantities. Pick a crop preset, select your local Indian land unit such as Acre, Hectare, Cent, Gunta, or Bigha, and review calculated seed weight, Urea, DAP, and MOP fertilizer bags, plus total irrigation water volume. Toggle Drip Irrigation on to see instant water savings and net ROI improvements.',
        targetSection: 'calculator',
      },
      {
        id: 'v2_c3',
        index: 3,
        title: 'Comparing Top 3 Crops & 3-Year Forecasts',
        durationSec: 36,
        image: bananaImg,
        alt: 'Commercial G9 banana block for multi-year comparison',
        bullets: [
          'Compare up to 3 crops or businesses side by side',
          'View 3-year cumulative profit trajectory & payback',
          'Review intercropping tips and mapped subsidy options',
        ],
        narration:
          'Before committing capital across multiple acres, open Compare and Forecast to examine up to three options head to head. Review risk ratings, intercropping combinations that maximize land use, eligible government subsidies, and a three-year cumulative profit chart so your company plans sustainable cashflow.',
        targetSection: 'compare',
      },
      {
        id: 'v2_c4',
        index: 4,
        title: 'Hyper-Local Live Weather Advisories',
        durationSec: 35,
        image: weatherSkyImg,
        alt: 'Live weather cloud forecast over farmland',
        bullets: [
          'Tap any town or farm location on the India map',
          'Monitor rain chance, wind speed, humidity & 5-day trend',
          'Use AI Weather Summary for spraying & harvest timing',
        ],
        narration:
          'Weather mistakes quickly erase farm profit margins. Inside Live Weather, search your district or tap directly on the map to read live temperature, humidity, wind, and five-day rain probability. Use the AI advisory box to decide whether today is safe for fertilizer application, drone spraying, or harvesting.',
        targetSection: 'weather',
      },
      {
        id: 'v2_c5',
        index: 5,
        title: 'Reading Mandi Market Prices & Peak Windows',
        durationSec: 36,
        image: tomatoImg,
        alt: 'Fresh graded tomatoes for mandi market sale',
        bullets: [
          'Filter crops & regions to check price per quintal',
          'Inspect historical price trend curves before selling',
          'Cross-check official Agmarknet & e-NAM verification links',
        ],
        narration:
          'Open Market Prices to track modal mandi rates per quintal across Indian states. Study the trend charts to spot upward momentum and verify live auction figures via the linked Agmarknet and e-NAM portals before dispatching your harvest truck.',
        targetSection: 'prices',
      },
      {
        id: 'v2_c6',
        index: 6,
        title: 'Smart Irrigation & Water Zone Logging',
        durationSec: 36,
        image: smartIrrigationImg,
        alt: 'Drip irrigation lines operating at sunrise',
        bullets: [
          'Register sensor zones for every drip or sprinkler block',
          'Log manual or automated pump runs with timers',
          'Track total liters applied across the crop cycle',
        ],
        narration:
          'Efficient water management cuts both electricity bills and crop disease risk. Inside Smart Irrigation, organize each farm block as a moisture zone, run pump timers, and log every watering event to maintain accurate water-efficiency analytics throughout the season.',
        targetSection: 'irrigation',
      },
      {
        id: 'v2_c7',
        index: 7,
        title: 'Stress-Testing Risks & KCC Loans in Scenario Lab',
        durationSec: 38,
        image: soilTestingImg,
        alt: 'Soil fertility testing lab and risk modeling',
        bullets: [
          'Calculate KCC loan EMIs alongside subsidy percentages',
          'Simulate price drops & yield reductions safely',
          'Verify worst-case breakeven before borrowing funds',
        ],
        narration:
          'Smart agribusiness companies test downside scenarios before signing loans. Open Scenario Lab to enter your Kisan Credit Card loan amount, interest rate, and subsidy support, then test what happens if market rates drop fifteen or thirty percent. Confirm your farm stays cashflow-positive even in a tough season.',
        targetSection: 'lab',
      },
      {
        id: 'v2_c8',
        index: 8,
        title: 'Seasonal Crop Calendar & Field Calculators',
        durationSec: 36,
        image: milletsImg,
        alt: 'Finger millet dryland seasonal cycle',
        bullets: [
          '12-month Kharif, Rabi, Zaid & Year-Round matrix',
          'Convert local land & mandi weight units effortlessly',
          'Combine short-duration greens with perennial cash crops',
        ],
        narration:
          'Use the Crop Calendar to visualize sowing and harvest months across Kharif, Rabi, and Zaid seasons for year-round revenue. Pair it with Smart Tools whenever field managers need quick land-unit conversions, NPK balance checks, or drip spacing estimates.',
        targetSection: 'calendar',
      },
      {
        id: 'v2_c9',
        index: 9,
        title: 'Central & All-State Govt Agri Updates (2020–2026)',
        durationSec: 42,
        image: solarPumpImg,
        alt: 'PM-KUSUM solar pump government agriculture scheme',
        bullets: [
          'Archived 2020–2026 rules, terms, MSP & schemes',
          'Covers Central Govt plus all 28 States & 8 Union Territories',
          'Auto-syncs live updates & reads aloud via AI Voice',
        ],
        narration:
          'Stay fully compliant with Indian agricultural policy using the Govt Agri Updates page. It stores historical rules, terms, minimum support prices, subsidy videos, and visual guides from twenty-twenty through twenty-twenty-six covering Central Government plus all twenty-eight states and eight union territories. Live news refreshes automatically every five minutes and saves into your permanent local archive.',
        targetSection: 'govt',
      },
      {
        id: 'v2_c10',
        index: 10,
        title: 'Ready for Company Scale & AI Mastery',
        durationSec: 35,
        image: onionImg,
        alt: 'Cured onions ready for wholesale storage',
        bullets: [
          'Combine Profit Simulator + Crop Calculator before sowing',
          'Check live weather, mandi rates & policy rules weekly',
          'Proceed to Video 3 for AI dubbing, company rollout & security',
        ],
        narration:
          'By combining Profit Simulator planning, exact Crop Calculator budgeting, live weather and mandi checks, and the permanent Govt Agri Updates archive, your operations team runs every acre with confidence. Next, watch Video Three to master our ten AI voices, twenty-three-language video dubbing, company onboarding, exports, and data security.',
        targetSection: 'guide',
      },
    ],
  },
  {
    id: 'guide_vid_enterprise',
    title: 'Video 3: Company Launch, 23-Language AI Voices & Security',
    subtitle: 'Executive & AI guide — rolling out to a new company, 10 AI voice models, 78 dubbed demo videos, Vault PIN & reports.',
    level: 'Enterprise',
    totalDurationLabel: '6:00',
    coverImage: companyShowcaseImg,
    accentClass: 'from-cyan-700/90 to-emerald-800/90',
    chapters: [
      {
        id: 'v3_c1',
        index: 1,
        title: 'Launching Your New Agribusiness With AgriProfit AI',
        durationSec: 36,
        image: companyShowcaseImg,
        alt: 'AgriProfit AI brand showcase for new company launch',
        bullets: [
          'Zero subscription lock-in — completely free core suite',
          'MIT open-source licensing for transparent business use',
          'Built-in SOP library for growers, managers & investors',
        ],
        narration:
          'Welcome to Video Three, designed specifically for founders launching a new agriculture company. Because subscription billing has been completely removed and the project carries the permissive MIT License, you can onboard farm managers, field advisors, and partner growers smoothly from day one.',
        targetSection: 'guide',
      },
      {
        id: 'v3_c2',
        index: 2,
        title: 'Selecting From 10 AI Voice Models (5 Male + 5 Female)',
        durationSec: 38,
        image: polyhouseImg,
        alt: 'Modern polyhouse representing crisp AI voice studio',
        bullets: [
          '5 Female: Ananya, Kavya, Meera, Priya & Divya',
          '5 Male: Arjun, Karthik, Vikram, Rohan & Surya',
          'Applies globally to Ask AI, Video Dubbing & Govt Updates',
        ],
        narration:
          'Open AI Voice Models from the sidebar to customize how AgriProfit AI speaks across your entire organization. Choose from five distinct female voices and five male voices, each tuned for a specific role—calm agronomy explanations, brisk market briefings, lively video narration, or authoritative policy broadcasts. Tap Preview Voice to hear live audio instantly.',
        targetSection: 'voices',
      },
      {
        id: 'v3_c3',
        index: 3,
        title: 'Using Ask AI Hands-Free in the Field',
        durationSec: 36,
        image: cardamomImg,
        alt: 'Cardamom plantation illustrating hands-free AI guidance',
        bullets: [
          'Ask questions by typing or speaking in 23 languages',
          'Voice auto-reply reads answers aloud using chosen persona',
          'Supports instant context from your current calculator or plot',
        ],
        narration:
          'When supervisors have dusty hands in the field, they can simply tap Ask AI and speak their question in Tamil, Malayalam, Hindi, English, or any of twenty-three languages. With Voice On enabled, the assistant replies out loud using whichever male or female narrator model you selected.',
        targetSection: 'overview',
      },
      {
        id: 'v3_c4',
        index: 4,
        title: 'Dubbing All 78 Demo Videos Into 23 Languages',
        durationSec: 38,
        image: sugarcaneImg,
        alt: 'Sugarcane demo video with multilingual AI voice dubbing',
        bullets: [
          '30 Tamil + 20 Malayalam + 28 Pan-India verified videos',
          'Original audio auto-mutes while AI Voice Dub plays',
          'Includes playback speed, transcript & instant cached replay',
        ],
        narration:
          'The Demo Videos library holds seventy-eight curated tutorials spanning beginner to advanced techniques across Tamil, Malayalam, and pan-India farming. Open any video, choose one of twenty-three languages, and press AI Voice Dub. The app translates the tutorial script, mutes the original video track automatically, and speaks clear dubbed narration with synced controls and transcript text.',
        targetSection: 'videos',
      },
      {
        id: 'v3_c5',
        index: 5,
        title: 'Training Quality Standards With 68 Demo Images',
        durationSec: 34,
        image: aquacultureImg,
        alt: 'Aquaculture pond visual reference benchmark',
        bullets: [
          'Filter high-resolution Tamil, Malayalam & topic galleries',
          'Usefullscreen lightbox during morning team briefings',
          'Compare real farm conditions against benchmark setups',
        ],
        narration:
          'Use the sixty-eight Demo Images to turn visual best practices into daily quality checks. From drip beds and vermicompost pits to aquaculture ponds, cotton, dairy, and polyhouses, field workers can visually verify ideal setup standards before execution.',
        targetSection: 'gallery',
      },
      {
        id: 'v3_c6',
        index: 6,
        title: 'Locking Financial Data With Vault PIN',
        durationSec: 34,
        image: savedPlansFieldImg,
        alt: 'Protected farm records symbolizing Vault PIN security',
        bullets: [
          'Set a private 4–6 digit PIN inside Account settings',
          'One-tap Lock icon masks profits, costs & mandi totals',
          'Ideal for vendor visits & public device demonstrations',
        ],
        narration:
          'Protecting company profit margins matters whenever sharing screens with suppliers or visitors. Configure your Farm Vault PIN inside Account settings, then tap the Lock icon in the top header to instantly mask every rupee figure across the dashboard until you enter your PIN again.',
        targetSection: 'account',
      },
      {
        id: 'v3_c7',
        index: 7,
        title: 'Managing Multi-Season Records in My Plans',
        durationSec: 34,
        image: cottonImg,
        alt: 'Cotton harvest tracking inside saved plans',
        bullets: [
          'Track Planned, Active & Harvested status per block',
          'Compare estimated vs. realized yields every cycle',
          'Keep clean digital history for investors & auditors',
        ],
        narration:
          'Every saved simulation flows into My Plans, your private cloud ledger. Update each crop from Planned to Active when sowing begins, and mark it Harvested once sold. Over just a few cycles, your company builds an invaluable record of real farm performance.',
        targetSection: 'database',
      },
      {
        id: 'v3_c8',
        index: 8,
        title: 'Exporting PDF, CSV & JSON Reports',
        durationSec: 36,
        image: vermicompostImg,
        alt: 'Organic farm reporting and audit documentation',
        bullets: [
          'Download bank- and investor-ready PDF summaries',
          'Export CSV sheets for Excel or accounting software',
          'Save JSON backups to secure company cloud drives',
        ],
        narration:
          'Open Reports and Export before monthly leadership reviews, bank loan applications, or partner payouts. Download crisp PDF summaries, Excel-friendly CSV spreadsheets, or full JSON archive backups in one click.',
        targetSection: 'reports',
      },
      {
        id: 'v3_c9',
        index: 9,
        title: 'Combining Allied Ventures for Resilient Revenue',
        durationSec: 38,
        image: dairyImg,
        alt: 'Integrated dairy and crop business scaling model',
        bullets: [
          'Mix seasonal crops with dairy, beekeeping, mushroom & fish',
          'Convert crop residue into compost or cattle feed',
          'Use Support & Alerts to coordinate distributed teams',
        ],
        narration:
          'The strongest new agribusiness companies diversify beyond a single harvest. Use AgriProfit AI to model integrated ventures—like combining fodder crops with dairy, flower blocks with beekeeping, or pond water with vegetables—while tracking team alerts and field visit tickets inside Support and Alerts.',
        targetSection: 'support',
      },
      {
        id: 'v3_c10',
        index: 10,
        title: 'Compliance, MIT License & Company Launch Checklist',
        durationSec: 36,
        image: companyCardImg,
        alt: 'AgriProfit AI launch readiness and MIT license card',
        bullets: [
          'Verify Agmarknet, e-NAM & KVK advisories before investing',
          'Retain MIT copyright notice & review Terms & Conditions',
          'Use this 30-step dashboard to onboard every new hire',
        ],
        narration:
          'You are now ready to launch and scale your agriculture company using AgriProfit AI! Keep reviewing Global Sources and Govt Agri Updates weekly, preserve the MIT License notice in your records, and share these five dubbed walkthrough videos and thirty visual steps with every new employee who joins your team. Wishing you abundant harvests and profitable growth!',
        targetSection: 'overview',
      },
    ],
  },
  {
    id: 'vid_04_loans',
    title: 'Video 4: Loans & Subsidies — Bank, Govt & Private Finance',
    subtitle: 'Complete walkthrough of KCC, SBI/HDFC/ICICI loans, PM-KISAN, PMKSY, PM-KUSUM, AIF, Samunnati & NBFC credit options.',
    level: 'Operations',
    totalDurationLabel: '5:10',
    coverImage: goldenSunsetImg,
    accentClass: 'from-amber-600/85 to-emerald-700/85',
    chapters: [
      {
        id: 'v4_c1',
        index: 1,
        title: 'Opening Loans & Schemes in Agri Farms',
        durationSec: 42,
        image: companyShowcaseImg,
        alt: 'Loans and schemes hub inside Agri Farms dashboard',
        bullets: [
          'Open Loans & Schemes from the Agri Farms sidebar',
          'Filter cleanly between Bank, Government & Private',
          'Use search to match crop, tractor, drip or dairy finance',
        ],
        narration:
          'Inside the Agri Farms Dashboard, open the Loans and Schemes module to compare every major financing option in one screen. You can switch instantly between Bank Loans, Government Subsidies, and Private NBFC or Agri-Fintech lenders without leaving the app.',
        targetSection: 'loans',
      },
      {
        id: 'v4_c2',
        index: 2,
        title: 'Bank Loans: KCC, Crop & Tractor Credit',
        durationSec: 48,
        image: heroTractorImg,
        alt: 'SBI Kisan Credit Card and tractor bank loans',
        bullets: [
          'KCC offers 4% effective rate with timely repayment',
          'Compare SBI, HDFC, ICICI, Axis, Canara & PNB terms',
          'Keep land patta, Aadhaar & Soil Health Card ready',
        ],
        narration:
          'The Bank tab covers Kisan Credit Cards, seasonal crop loans, tractor and implement finance, and NABARD-refinanced dairy or orchard loans. Always repay KCC dues on time to lock in the effective four percent interest rate.',
        targetSection: 'loans',
      },
      {
        id: 'v4_c3',
        index: 3,
        title: 'Government Subsidies & Grants (PMKSY, KUSUM, AIF)',
        durationSec: 52,
        image: solarPumpImg,
        alt: 'PM-KUSUM solar pump and government subsidies',
        bullets: [
          'PMKSY covers 45–55% drip & micro-irrigation subsidy',
          'PM-KUSUM supports 60–90% solar irrigation pumps',
          'AIF provides 3% interest subvention on storage & sheds',
        ],
        narration:
          'Before buying drip lines, solar pumps, tractors, or storage sheds, check the Government tab first and apply online before installation. Combining PMKSY, PM-KUSUM, SMAM, MIDH, and AIF reduces capital cost dramatically.',
        targetSection: 'loans',
      },
      {
        id: 'v4_c4',
        index: 4,
        title: 'Private NBFC, FPO & Post-Harvest Credit',
        durationSec: 44,
        image: farmCottageImg,
        alt: 'Private NBFC and post-harvest warehouse credit',
        bullets: [
          'Samunnati & Jai Kisan fund FPOs & quick equipment needs',
          'Arya.ag offers warehouse receipt loans on stored grain',
          'Compare NBFC interest rates carefully vs. subsidized banks',
        ],
        narration:
          'Private lenders and agri-fintech partners help when you need fast working capital, warehouse receipt advances to avoid harvest-day distress sales, or tractor leasing. Always compare effective annual rates against bank KCC loans before signing.',
        targetSection: 'loans',
      },
      {
        id: 'v4_c5',
        index: 5,
        title: 'Using the EMI & Subsidy Net-Cost Calculator',
        durationSec: 46,
        image: savedPlansFieldImg,
        alt: 'Interactive EMI and subsidy savings calculator',
        bullets: [
          'Enter loan amount, annual interest %, tenure & subsidy %',
          'Inspect exact Monthly EMI & Total Interest Payable',
          'Tap Ask AI Eligibility for a custom document checklist',
        ],
        narration:
          'Every scheme connects to the interactive EMI and Subsidy Calculator at the top of the page. Adjust loan amount, interest rate, tenure, and subsidy percentage to see your true monthly outflow before visiting any bank branch.',
        targetSection: 'loans',
      },
      {
        id: 'v4_c6',
        index: 6,
        title: 'Preparing Bank-Ready Reports & Vault Privacy',
        durationSec: 42,
        image: companyHeroImg,
        alt: 'Exporting bank-ready PDF reports from AgriProfit AI',
        bullets: [
          'Save profitable plans inside My Plans first',
          'Export PDF & CSV cashflow summaries in Reports',
          'Lock private profits with Farm Vault PIN when sharing',
        ],
        narration:
          'Pair your loan choice with a clean PDF report exported from Reports and Export. Banks approve faster when you show realistic acreage costs, expected harvest revenue, and matching crop calendar schedules.',
        targetSection: 'reports',
      },
    ],
  },
  {
    id: 'vid_05_materials',
    title: 'Video 5: 162 Indian Crops, Materials & Low-Budget Sourcing',
    subtitle: 'Master Profit Simulator, Crop Calculator, Crop Calendar & exact low-budget material sourcing across India.',
    level: 'Enterprise',
    totalDurationLabel: '5:25',
    coverImage: polyhouseImg,
    accentClass: 'from-emerald-700/85 to-teal-700/85',
    chapters: [
      {
        id: 'v5_c1',
        index: 1,
        title: 'Browsing All 162 Indian Edible Crops & Ventures',
        durationSec: 48,
        image: paddyImg,
        alt: 'Complete catalog of 162 Indian crops',
        bullets: [
          'Fruits, berries, melons, gourds, leafy greens & tubers',
          'Cereals, millets, pulses, oilseeds, dry fruits & spices',
          'Integrated dairy, mushroom, poultry, honey & biofloc units',
        ],
        narration:
          'Agri Farms now covers one hundred and sixty-two Indian edible crops and allied agri-ventures—from tropical fruits, temperate apples and almonds, to gourds, leafy greens, small millets, tree spices, aquatic lotus stem, and modular mushroom or honey units.',
        targetSection: 'planner',
      },
      {
        id: 'v5_c2',
        index: 2,
        title: 'Reading Materials & Tools on Every Crop Card',
        durationSec: 50,
        image: soilTestingImg,
        alt: 'Crop materials, tools and soil testing checklist',
        bullets: [
          'Expand Materials, Tools & Low-Budget Sourcing on any card',
          'Check exact seeds, saplings, bio-inputs, mulch & sprayers',
          'Follow intercropping tips to earn cash while orchards mature',
        ],
        narration:
          'Every recommendation card inside Profit Simulator and inside Crop Calculator includes a live Materials, Tools, and Low-Budget Sourcing checklist showing exactly what to buy and how to start lean without wasting capital.',
        targetSection: 'calculator',
      },
      {
        id: 'v5_c3',
        index: 3,
        title: 'Smart Crop Calculator with Searchable Dropdown',
        durationSec: 46,
        image: tomatoImg,
        alt: 'Using searchable Crop Calculator with NPK and water',
        bullets: [
          'Search any of the 162 crops using frosted Liquid Glass menus',
          'Calculate Urea, DAP & MOP bags plus drip water savings',
          'Review exact breakeven mandi price per quintal',
        ],
        narration:
          'Inside Crop Calculator, search any crop using the Liquid Glass selector, enter your area in acres, hectares, cents, guntas, or bighas, and toggle Drip Irrigation to see exact fertilizer bags, water litres, breakeven mandi rate, and net profit.',
        targetSection: 'calculator',
      },
      {
        id: 'v5_c4',
        index: 4,
        title: 'Using the 162-Crop 12-Month Calendar',
        durationSec: 45,
        image: bananaImg,
        alt: '12-month Indian sowing and harvest calendar',
        bullets: [
          'Filter by Kharif, Rabi, Zaid or Year-Round windows',
          'Search any crop & tap Load More for full 162-crop matrix',
          'Highlight the current month column for immediate action',
        ],
        narration:
          'Open the Crop Calendar to plan sowing, growth, and harvest windows across all one hundred and sixty-two crops. Stagger planting windows so your farm delivers continuous cash flow across every quarter instead of one risky harvest.',
        targetSection: 'calendar',
      },
      {
        id: 'v5_c5',
        index: 5,
        title: 'Cutting Input Costs via Low-Budget Indian Sources',
        durationSec: 52,
        image: vermicompostImg,
        alt: 'Low-budget organic inputs and CHC machinery rental',
        bullets: [
          'KVK / NSC / Horticulture Nurseries save 30–50% on seeds',
          'PACS, IFFCO & DIY Neem/Jeevamrutham slash fertilizer bills',
          'Rent tractors & drills via Custom Hiring Centers (CHC)',
        ],
        narration:
          'Open Materials and Low-Budget from the sidebar for the complete Indian sourcing playbook: certified seeds from KVK and NSC, free Soil Health Card tests, home-made Jeevamrutham and neem sprays, CHC machinery rental, PMKSY drip subsidies, and zero-energy cool rooms.',
        targetSection: 'sources',
      },
      {
        id: 'v5_c6',
        index: 6,
        title: 'Separate Settings, Voices & Ask AI in 23 Languages',
        durationSec: 48,
        image: beekeepingImg,
        alt: 'Independent settings and Ask AI voice assistance',
        bullets: [
          'Agri Farms saves its own Voice, Style & Animation separately',
          'Ask AI answers any crop, pest, soil or sourcing question',
          'Switch seamlessly to Agri Value Added anytime',
        ],
        narration:
          'Agri Farms keeps its own independent AI Voice, Style, Animations, Support, and Account preferences completely separate from Agri Value Added. Tap Ask AI anytime—by typing or speaking in any of twenty-three Indian languages—for instant expert farm guidance.',
        targetSection: 'voices',
      },
    ],
  },
];
