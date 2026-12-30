export type SubscriptionTierId = 'premium' | 'pro' | 'pro_plus';
export type BillingCycle = 'monthly' | 'yearly';
export type WorkspaceKind = 'farms' | 'value_added';

/**
 * MASTER TEMPORARY DISABLE FLAGS
 * Flip either flag to `false` when ready to re-enable subscriptions or unlock active premium usage.
 */
export const SUBSCRIPTIONS_TEMPORARILY_DISABLED = true;
export const PREMIUM_FEATURES_TEMPORARILY_DISABLED = true;

export interface PlanOption {
  id: string;
  label: string;
  durationLabel: string;
  priceInr: number;
  savingsNote?: string;
  badge?: string;
}

export interface SubscriptionTierPlan {
  id: SubscriptionTierId;
  name: string;
  tagline: string;
  popular?: boolean;
  monthlyPlans: [PlanOption, PlanOption];
  yearlyPlans: [PlanOption, PlanOption];
  features: string[];
  lockedKeys: PremiumFeatureKey[];
}

export type PremiumFeatureKey =
  | 'ask_ai_assistant'
  | 'dubbed_video_download'
  | 'ai_voice_dubbing'
  | 'advanced_reports'
  | 'scenario_lab'
  | 'live_feed_upload'
  | 'historical_exports'
  | 'smart_irrigation'
  | 'va_packaging_export'
  | 'voice_models'
  | 'ui_styles'
  | 'ui_animations'
  | 'profit_simulator'
  | 'crop_calculator'
  | 'compare_forecast';

export interface PremiumFeatureMeta {
  key: PremiumFeatureKey;
  title: string;
  workspace: 'farms' | 'value_added' | 'both';
  requiredTier: SubscriptionTierId;
  summary: string;
}

export const TIER_LABELS: Record<SubscriptionTierId, string> = {
  premium: 'Premium',
  pro: 'Pro',
  pro_plus: 'Pro Plus',
};

export const TIER_RANK: Record<SubscriptionTierId, number> = {
  premium: 1,
  pro: 2,
  pro_plus: 3,
};

export const PREMIUM_FEATURE_MAP: Record<PremiumFeatureKey, PremiumFeatureMeta> = {
  ask_ai_assistant: {
    key: 'ask_ai_assistant',
    title: 'Ask AI Context-Aware Advisor (23 Languages)',
    workspace: 'both',
    requiredTier: 'premium',
    summary: 'Chat or speak in 23 Indian languages directly inside every dashboard section, mandi price row, scheme, and video.',
  },
  dubbed_video_download: {
    key: 'dubbed_video_download',
    title: 'Video, Audio & Image Downloads',
    workspace: 'both',
    requiredTier: 'premium',
    summary: 'Download dubbed videos (.webm), dubbed audio (.wav), high-res images (.jpg), and scripts to device storage. Watching original videos stays free.',
  },
  ai_voice_dubbing: {
    key: 'ai_voice_dubbing',
    title: '23-Language AI Video Dubbing & Voice Read-Aloud',
    workspace: 'both',
    requiredTier: 'premium',
    summary: 'Watch any video or listen to govt updates dubbed live by AI voices in 23 Indian languages. Original-language video playback stays free.',
  },
  advanced_reports: {
    key: 'advanced_reports',
    title: 'Profit Reports & CSV/PDF Export',
    workspace: 'both',
    requiredTier: 'premium',
    summary: 'Generate bank-ready crop/batch P&L reports, ROI breakdowns, and downloadable spreadsheets.',
  },
  scenario_lab: {
    key: 'scenario_lab',
    title: 'What-If Scenario Lab & PMFME Modeler',
    workspace: 'both',
    requiredTier: 'pro',
    summary: 'Stress-test yield drops, mandi price swings, input costs, and subsidy impact across 3-year horizons.',
  },
  live_feed_upload: {
    key: 'live_feed_upload',
    title: 'Live Feed Publishing & Custom Tab Attributes',
    workspace: 'both',
    requiredTier: 'pro',
    summary: 'Push instant real-time updates and custom key/value attributes across both dashboards.',
  },
  historical_exports: {
    key: 'historical_exports',
    title: '15-Year Historical Archive & Market Data Export',
    workspace: 'both',
    requiredTier: 'pro',
    summary: 'Export 2012–2026 mandi, MSP, scheme, and food-tech trend datasets for planning & bank proposals.',
  },
  smart_irrigation: {
    key: 'smart_irrigation',
    title: 'Smart Irrigation Automation & Sensor Logs',
    workspace: 'farms',
    requiredTier: 'pro_plus',
    summary: 'Connect moisture sensors, schedule drip cycles, and monitor automated water-saving events.',
  },
  va_packaging_export: {
    key: 'va_packaging_export',
    title: 'Commercial Packaging, Zero-Waste & Export Suite',
    workspace: 'value_added',
    requiredTier: 'pro_plus',
    summary: 'Unlock FSSAI barrier packing specs, shelf-life checklists, by-product monetization, and export readiness.',
  },
  voice_models: {
    key: 'voice_models',
    title: 'AI Voice Models (5 Male + 5 Female)',
    workspace: 'both',
    requiredTier: 'premium',
    summary: 'Select and preview 10 distinct AI narrator voice models saved separately per dashboard for readout and dubbing.',
  },
  ui_styles: {
    key: 'ui_styles',
    title: 'Custom Dashboard Styles & Visual Themes',
    workspace: 'both',
    requiredTier: 'premium',
    summary: 'Unlock custom UI style presets and tailored appearance settings saved separately for each workspace.',
  },
  ui_animations: {
    key: 'ui_animations',
    title: 'Custom Animations & Motion Effects',
    workspace: 'both',
    requiredTier: 'premium',
    summary: 'Unlock ambient canvas animations and motion effect presets saved separately per dashboard.',
  },
  crop_calculator: {
    key: 'crop_calculator',
    title: 'Crop & Batch Profit Calculator',
    workspace: 'both',
    requiredTier: 'premium',
    summary: 'Calculate expected yield, input costs, revenue, net profit, and ROI for crops and value-added batches.',
  },
  profit_simulator: {
    key: 'profit_simulator',
    title: 'Profit Simulator (Crops & Agri-Ventures)',
    workspace: 'both',
    requiredTier: 'pro',
    summary: 'Simulate and rank crops or value-added products by state, soil, water, acreage, season, and budget.',
  },
  compare_forecast: {
    key: 'compare_forecast',
    title: 'Compare & 3-Year Forecast',
    workspace: 'both',
    requiredTier: 'pro',
    summary: 'Compare up to 3 crops or products side by side with suitability scores, subsidies, and 3-year profit forecasts.',
  },
};

/**
 * Strictly separate plans for the AGRI FARMS dashboard.
 * Each tier has 2 Monthly plan options and 2 Yearly plan options.
 */
export const FARMS_SUBSCRIPTION_PLANS: SubscriptionTierPlan[] = [
  {
    id: 'premium',
    name: 'Premium',
    tagline: 'For growing farmers exporting reports & dubbed training guides',
    monthlyPlans: [
      {
        id: 'farms_premium_m1',
        label: 'Monthly Flex',
        durationLabel: '1 Month',
        priceInr: 199,
      },
      {
        id: 'farms_premium_m2',
        label: 'Monthly Plus (Voice Pack)',
        durationLabel: '1 Month + AI Voice',
        priceInr: 299,
        badge: 'Voice+',
      },
    ],
    yearlyPlans: [
      {
        id: 'farms_premium_y1',
        label: 'Yearly Saver',
        durationLabel: '12 Months',
        priceInr: 1799,
        savingsNote: 'Save 25%',
      },
      {
        id: 'farms_premium_y2',
        label: 'Yearly Plus (Voice Pack)',
        durationLabel: '12 Months + AI Voice',
        priceInr: 2599,
        savingsNote: 'Save 27%',
        badge: 'Best Value',
      },
    ],
    features: [
      'Ask AI Context-Aware Advisor (23 Languages + Voice)',
      '23-Language AI Video Dubbing & Voice Read-Aloud',
      'AI Voice Models (5 Male + 5 Female)',
      'Custom Dashboard Styles & Animations',
      'Crop Calculator (Yield, Cost & ROI)',
      'Video, Audio & Image Downloads to Device Storage',
      'Profit Reports & Bank-Ready CSV/PDF Export',
      'Original-language videos & gallery stay FREE',
    ],
    lockedKeys: [
      'ask_ai_assistant',
      'ai_voice_dubbing',
      'voice_models',
      'ui_styles',
      'ui_animations',
      'crop_calculator',
      'dubbed_video_download',
      'advanced_reports',
    ],
  },
  {
    id: 'pro',
    name: 'Pro',
    tagline: 'For commercial farms & FPO leads modeling risk and live updates',
    popular: true,
    monthlyPlans: [
      {
        id: 'farms_pro_m1',
        label: 'Monthly Standard',
        durationLabel: '1 Month',
        priceInr: 499,
      },
      {
        id: 'farms_pro_m2',
        label: 'Monthly Team (3 Seats)',
        durationLabel: '1 Month · 3 Users',
        priceInr: 799,
        badge: 'Team',
      },
    ],
    yearlyPlans: [
      {
        id: 'farms_pro_y1',
        label: 'Yearly Standard',
        durationLabel: '12 Months',
        priceInr: 4499,
        savingsNote: 'Save 25%',
        badge: 'Popular',
      },
      {
        id: 'farms_pro_y2',
        label: 'Yearly Team (3 Seats)',
        durationLabel: '12 Months · 3 Users',
        priceInr: 6999,
        savingsNote: 'Save 27%',
      },
    ],
    features: [
      'Everything in Farms Premium',
      'Profit Simulator (Rank All 79 Crops & Ventures)',
      'Compare & 3-Year Forecast (Side-by-Side + Subsidies)',
      'What-If Scenario Lab (Yield, Price & Subsidy Risk)',
      'Live Feed Publishing & Custom Tab Attributes',
      '15-Year Historical Archive & Market Data Export',
    ],
    lockedKeys: [
      'profit_simulator',
      'compare_forecast',
      'scenario_lab',
      'live_feed_upload',
      'historical_exports',
    ],
  },
  {
    id: 'pro_plus',
    name: 'Pro Plus',
    tagline: 'Full precision-farming suite with smart irrigation & automation',
    monthlyPlans: [
      {
        id: 'farms_proplus_m1',
        label: 'Monthly Full',
        durationLabel: '1 Month',
        priceInr: 999,
      },
      {
        id: 'farms_proplus_m2',
        label: 'Monthly Estate (Unlimited Farms)',
        durationLabel: '1 Month · Unlimited',
        priceInr: 1499,
        badge: 'Estate',
      },
    ],
    yearlyPlans: [
      {
        id: 'farms_proplus_y1',
        label: 'Yearly Full',
        durationLabel: '12 Months',
        priceInr: 8999,
        savingsNote: 'Save 25%',
      },
      {
        id: 'farms_proplus_y2',
        label: 'Yearly Estate (Priority Support)',
        durationLabel: '12 Months · Unlimited',
        priceInr: 12999,
        savingsNote: 'Save 28%',
        badge: 'Max',
      },
    ],
    features: [
      'Everything in Farms Pro',
      'Smart Irrigation Automation & Moisture Sensor Logs',
      '15-Year Historical Trend Exports (2012–2026)',
      'Priority Dedicated Support & Multi-Farm Control',
    ],
    lockedKeys: ['smart_irrigation'],
  },
];

/**
 * Strictly separate plans for the AGRI VALUE ADDED dashboard.
 * Each tier has 2 Monthly plan options and 2 Yearly plan options.
 */
export const VA_SUBSCRIPTION_PLANS: SubscriptionTierPlan[] = [
  {
    id: 'premium',
    name: 'Premium',
    tagline: 'For home & SHG micro-units exporting batch reports & making guides',
    monthlyPlans: [
      {
        id: 'va_premium_m1',
        label: 'Monthly Flex',
        durationLabel: '1 Month',
        priceInr: 249,
      },
      {
        id: 'va_premium_m2',
        label: 'Monthly Plus (Voice Pack)',
        durationLabel: '1 Month + AI Voice',
        priceInr: 349,
        badge: 'Voice+',
      },
    ],
    yearlyPlans: [
      {
        id: 'va_premium_y1',
        label: 'Yearly Saver',
        durationLabel: '12 Months',
        priceInr: 2299,
        savingsNote: 'Save 23%',
      },
      {
        id: 'va_premium_y2',
        label: 'Yearly Plus (Voice Pack)',
        durationLabel: '12 Months + AI Voice',
        priceInr: 3199,
        savingsNote: 'Save 24%',
        badge: 'Best Value',
      },
    ],
    features: [
      'Ask AI Context-Aware Advisor (23 Languages + Voice)',
      '23-Language AI Video Dubbing & Voice Read-Aloud',
      'AI Voice Models (5 Male + 5 Female)',
      'Custom Dashboard Styles & Animations',
      'Batch Calculator (Yield, Cost & ROI)',
      'Making Video, Audio & Image Downloads to Storage',
      'Batch Profit Reports & CSV/PDF Export',
      'Original-language videos & gallery stay FREE',
    ],
    lockedKeys: [
      'ask_ai_assistant',
      'ai_voice_dubbing',
      'voice_models',
      'ui_styles',
      'ui_animations',
      'crop_calculator',
      'dubbed_video_download',
      'advanced_reports',
    ],
  },
  {
    id: 'pro',
    name: 'Pro',
    tagline: 'For micro-processors running PMFME scenarios & live attribute feeds',
    popular: true,
    monthlyPlans: [
      {
        id: 'va_pro_m1',
        label: 'Monthly Standard',
        durationLabel: '1 Month',
        priceInr: 599,
      },
      {
        id: 'va_pro_m2',
        label: 'Monthly Team (3 Seats)',
        durationLabel: '1 Month · 3 Users',
        priceInr: 899,
        badge: 'Team',
      },
    ],
    yearlyPlans: [
      {
        id: 'va_pro_y1',
        label: 'Yearly Standard',
        durationLabel: '12 Months',
        priceInr: 5499,
        savingsNote: 'Save 23%',
        badge: 'Popular',
      },
      {
        id: 'va_pro_y2',
        label: 'Yearly Team (3 Seats)',
        durationLabel: '12 Months · 3 Users',
        priceInr: 7999,
        savingsNote: 'Save 26%',
      },
    ],
    features: [
      'Everything in Value Added Premium',
      'Profit Simulator (Value-Added Products & Batches)',
      'Compare & 3-Year Forecast (Side-by-Side + Subsidies)',
      'PMFME Scenario Lab & 35% Subsidy Modeler',
      'Live Feed Publishing & Custom Tab Attributes',
      '15-Year Food-Tech Archive & Data Exports',
    ],
    lockedKeys: [
      'profit_simulator',
      'compare_forecast',
      'scenario_lab',
      'live_feed_upload',
      'historical_exports',
    ],
  },
  {
    id: 'pro_plus',
    name: 'Pro Plus',
    tagline: 'Commercial food-tech suite for packaging, zero-waste & export scale',
    monthlyPlans: [
      {
        id: 'va_proplus_m1',
        label: 'Monthly Full',
        durationLabel: '1 Month',
        priceInr: 1199,
      },
      {
        id: 'va_proplus_m2',
        label: 'Monthly Plant (Multi-Unit)',
        durationLabel: '1 Month · Multi-Unit',
        priceInr: 1799,
        badge: 'Plant',
      },
    ],
    yearlyPlans: [
      {
        id: 'va_proplus_y1',
        label: 'Yearly Full',
        durationLabel: '12 Months',
        priceInr: 10999,
        savingsNote: 'Save 24%',
      },
      {
        id: 'va_proplus_y2',
        label: 'Yearly Plant (Export Desk)',
        durationLabel: '12 Months · Multi-Unit',
        priceInr: 15999,
        savingsNote: 'Save 26%',
        badge: 'Max',
      },
    ],
    features: [
      'Everything in Value Added Pro',
      'Commercial Packaging, Zero-Waste & Export Suite',
      'FSSAI Labeling & Shelf-Life Blueprints',
      '15-Year Food-Tech Archive Export & Priority Desk',
    ],
    lockedKeys: ['va_packaging_export'],
  },
];

export function getPlansForWorkspace(workspace: WorkspaceKind): SubscriptionTierPlan[] {
  return workspace === 'value_added' ? VA_SUBSCRIPTION_PLANS : FARMS_SUBSCRIPTION_PLANS;
}

/**
 * Current user's active tier per workspace.
 * While subscriptions are temporarily disabled, everyone resolves to 'free'.
 */
export function getActiveTier(_workspace: WorkspaceKind): SubscriptionTierId | 'free' {
  return 'free';
}

export function isFeatureLocked(featureKey: PremiumFeatureKey, workspace: WorkspaceKind): boolean {
  const meta = PREMIUM_FEATURE_MAP[featureKey];
  if (!meta) return false;
  const active = getActiveTier(workspace);
  if (active === 'free') return true;
  return TIER_RANK[active] < TIER_RANK[meta.requiredTier];
}

export function isFeatureBlocked(featureKey: PremiumFeatureKey, workspace: WorkspaceKind): boolean {
  if (PREMIUM_FEATURES_TEMPORARILY_DISABLED) return true;
  return isFeatureLocked(featureKey, workspace);
}
