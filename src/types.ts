export type RiskLevel = 'Low' | 'Medium' | 'High';
export type PlanStatus = 'Planned' | 'Active' | 'Harvested';
export type InquiryType = 'Demo Booking' | 'Contact Message';
export type InquiryStatus = 'New' | 'Scheduled' | 'Completed';
export type LogSeverity = 'Info' | 'Warning' | 'Blocked';
export type PlanTier = 'Free Starter' | 'Smart Farmer Pro' | 'FPO Enterprise';
export type AuthProviderId = 'google.com' | 'phone';
export type FocusMode = 'all' | 'crop' | 'venture';
export type AppSection = 'planner' | 'database' | 'sources' | 'account' | 'admin';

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
  planTier: PlanTier;
  authProvider: AuthProviderId;
  vaultPinHash: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface FarmPlanRecord {
  id: string;
  ownerId: string;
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
