export type RiskLevel = 'Low' | 'Medium' | 'High';
export type PlanStatus = 'Planned' | 'Active' | 'Harvested';
export type InquiryType = 'Demo Booking' | 'Contact Message';
export type InquiryStatus = 'New' | 'Scheduled' | 'Completed';
export type LogSeverity = 'Info' | 'Warning' | 'Blocked';
export type PlanTier = 'Free Starter' | 'Smart Farmer Pro' | 'FPO Enterprise';
export type AuthProviderId = 'google.com' | 'phone' | 'password';
export type FocusMode = 'all' | 'crop' | 'venture';
export type AppSection =
  | 'overview'
  | 'hub'
  | 'farms'
  | 'weather'
  | 'prices'
  | 'planner'
  | 'calculator'
  | 'compare'
  | 'irrigation'
  | 'lab'
  | 'calendar'
  | 'tools'
  | 'reports'
  | 'videos'
  | 'gallery'
  | 'database'
  | 'sources'
  | 'news'
  | 'govt'
  | 'loans'
  | 'plans'
  | 'voices'
  | 'guide'
  | 'va_overview'
  | 'value_added'
  | 'va_hub'
  | 'va_units'
  | 'va_weather'
  | 'va_prices'
  | 'va_planner'
  | 'va_calculator'
  | 'va_compare'
  | 'va_drying'
  | 'va_lab'
  | 'va_calendar'
  | 'va_tools'
  | 'va_packaging'
  | 'va_reports'
  | 'va_videos'
  | 'va_gallery'
  | 'va_database'
  | 'va_sources'
  | 'va_news'
  | 'va_govt'
  | 'va_loans'
  | 'va_plans'
  | 'va_guide'
  | 'support'
  | 'styles'
  | 'animations'
  | 'account';

export type AgriNewsTopic = 'all' | 'schemes' | 'mandi' | 'weather' | 'tech';
export type AgriNewsRegion = 'all' | 'tamil' | 'south' | 'west' | 'east' | 'north';

export interface AgriNewsItem {
  id: string;
  title: string;
  link: string;
  source: string;
  pubDate: string;
  topic: AgriNewsTopic;
  region?: AgriNewsRegion;
}

export type FarmSeason = 'Kharif' | 'Rabi' | 'Zaid' | 'Year-Round';
export type LandUnit = 'acre' | 'hectare' | 'bigha' | 'gunta' | 'cent' | 'kanal';

export interface FarmRecord {
  id: string;
  ownerId: string;
  name: string;
  district: string;
  state: string;
  acres: number;
  area?: number;
  areaUnit?: LandUnit;
  soilType: string;
  waterSource: string;
  season: FarmSeason;
  budget: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface MarketPriceRecord {
  id: string;
  crop: string;
  market: string;
  state: string;
  pricePerQuintal: number;
  priceDate: string;
  sourceNote: string;
  updatedAt?: unknown;
}

export interface SubsidyRecord {
  id: string;
  cropId: string;
  state?: string;
  name: string;
  benefit: string;
  eligibility: string;
  portalUrl: string;
  updatedAt?: unknown;
}

export interface CropStatRecord {
  id: string;
  cropId: string;
  cropName: string;
  state: string;
  district: string;
  yieldPerAcre: number;
  costPerAcre: number;
  unitLabel: string;
  source: string;
  year: number;
  updatedAt?: unknown;
}

export interface SensorRecord {
  id: string;
  ownerId: string;
  farmName: string;
  label: string;
  deviceType: string;
  moisturePct: number;
  thresholdPct: number;
  mode: 'Auto' | 'Manual';
  pumpOn: boolean;
  status: 'Active' | 'Idle' | 'Offline';
  updatedAt?: unknown;
}

export interface IrrigationEventRecord {
  id: string;
  ownerId: string;
  farmName: string;
  sensorLabel: string;
  mode: 'Auto' | 'Manual';
  litres: number;
  durationMin: number;
  startedAt: string;
  endedAt: string;
  createdAt?: unknown;
}

export type AlertCategory = 'Weather' | 'Soil' | 'Irrigation' | 'Subsidy';
export type AlertSeverity = 'Info' | 'Warning' | 'High';

export interface AlertRecord {
  id: string;
  ownerId: string;
  category: AlertCategory;
  severity: AlertSeverity;
  message: string;
  read: boolean;
  createdAt?: unknown;
}

export type SupportTopic =
  | 'Technical Help'
  | 'Crop Advice'
  | 'Field Agent Visit'
  | 'Billing / Plan'
  | 'IoT Setup';
export type SupportStatus = 'Open' | 'In Progress' | 'Resolved';

export interface SupportTicketRecord {
  id: string;
  ownerId: string;
  name: string;
  phone: string;
  topic: SupportTopic;
  message: string;
  status: SupportStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface FeedbackRecord {
  id: string;
  ownerId: string;
  name: string;
  rating: number;
  npsScore: number;
  comment: string;
  createdAt?: unknown;
}

export type DemoMediaKind = 'video' | 'image';

export interface DemoMediaItem {
  id: string;
  kind: DemoMediaKind;
  title: string;
  category: string;
  description: string;
  mediaUrl: string;
  thumbnailUrl: string;
  featured: boolean;
  active: boolean;
  updatedAt?: unknown;
}

export interface AgriOption {
  id: string;
  name: string;
  type: 'crop' | 'venture';
  soils: string[];
  waters: string[];
  states: string[];
  baseInvestmentPerUnit: number;
  baseExpensePerUnit: number;
  baseRevenuePerUnit: number;
  risk: RiskLevel;
  sustainability: number;
  payback: string;
  waterNeed: string;
  highlight: string;
  active?: boolean;
}

export interface AppSettings {
  id: string;
  brandTagline: string;
  announcement: string;
  supportEmail: string;
  contactPhone: string;
  whatsappNumber: string;
  defaultState: string;
  updatedBy?: string;
  updatedAt?: unknown;
}

export interface CropRecommendation extends AgriOption {
  scaleLabel: string;
  units: number;
  investment: number;
  expenses: number;
  totalCost: number;
  revenue: number;
  netProfit: number;
  roi: number;
  matchScore: number;
  withinBudget: boolean;
}

export interface PlannerInputs {
  state: string;
  soil: string;
  water: string;
  acres: number;
  area?: number;
  areaUnit?: LandUnit;
  season?: FarmSeason;
  budget: number;
  focus: FocusMode;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  phone: string;
  state: string;
  acres: number;
  language?: string;
  role?: 'farmer' | 'admin';
  planTier: PlanTier;
  authProvider: AuthProviderId;
  vaultPinHash: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface FarmPlanRecord {
  id: string;
  ownerId: string;
  farmId?: string;
  farmName: string;
  state: string;
  acres: number;
  soil: string;
  water: string;
  budget: number;
  cropId: string;
  cropName: string;
  investment: number;
  expenses: number;
  revenue: number;
  netProfit: number;
  roi: number;
  risk: RiskLevel;
  status: PlanStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface InquiryRecord {
  id: string;
  ownerId: string;
  type: InquiryType;
  name: string;
  phone: string;
  location: string;
  details: string;
  status: InquiryStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ActivityLogRecord {
  id: string;
  ownerId: string;
  eventType: string;
  severity: LogSeverity;
  details: string;
  createdAt?: unknown;
}
