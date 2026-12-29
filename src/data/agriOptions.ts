import type { AgriOption, CropRecommendation, LandUnit, PlannerInputs } from '../types';
import { INDIAN_CROPS_CATALOG } from './indianCropsCatalog';
import { EXTRA_INDIAN_EDIBLE_CROPS } from './indianEdibleExpansion';
import { EXTRA_INDIAN_EDIBLE_CROPS_PART2 } from './indianEdibleExpansion2';

export const INDIAN_STATES = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
] as const;

export const LAND_UNITS: { id: LandUnit; label: string; toAcres: number; note: string }[] = [
  { id: 'acre', label: 'Acre', toAcres: 1, note: 'Standard' },
  { id: 'hectare', label: 'Hectare', toAcres: 2.47105, note: '1 ha ≈ 2.47 ac' },
  { id: 'bigha', label: 'Bigha (approx.)', toAcres: 0.6198, note: 'Varies by state; std ~0.62 ac' },
  { id: 'gunta', label: 'Gunta', toAcres: 0.025, note: '40 guntas = 1 acre' },
  { id: 'cent', label: 'Cent', toAcres: 0.01, note: '100 cents = 1 acre' },
  { id: 'kanal', label: 'Kanal', toAcres: 0.125, note: '8 kanals = 1 acre' },
];

export function convertToAcres(area: number, unit: LandUnit = 'acre'): number {
  const safe = Math.max(0, Number(area) || 0);
  const factor = LAND_UNITS.find((u) => u.id === unit)?.toAcres ?? 1;
  return Math.max(0.1, Math.round(safe * factor * 100) / 100);
}

export const SOIL_TYPES = [
  'Loamy Soil',
  'Red Soil',
  'Black Cotton Soil',
  'Alluvial Soil',
  'Clayey Soil',
  'Sandy Loam',
] as const;

export const WATER_SOURCES = [
  'Irrigated / Borewell',
  'Drip / Micro-Irrigation',
  'Rainfed',
] as const;

export const BUDGET_PRESETS = [50000, 150000, 300000, 500000, 1000000] as const;

export const DEFAULT_PLANNER_INPUTS: PlannerInputs = {
  state: 'Maharashtra',
  soil: 'Loamy Soil',
  water: 'Irrigated / Borewell',
  acres: 2,
  area: 2,
  areaUnit: 'acre',
  season: 'Kharif',
  budget: 150000,
  focus: 'all',
};

export const AGRI_OPTIONS: AgriOption[] = [
  ...INDIAN_CROPS_CATALOG,
  ...EXTRA_INDIAN_EDIBLE_CROPS,
  ...EXTRA_INDIAN_EDIBLE_CROPS_PART2,
];

const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

export function formatINR(amount: number): string {
  return inrFormatter.format(Math.round(Number(amount) || 0));
}

export function formatCompactINR(amount: number): string {
  if (amount >= 100000) {
    return `₹${(amount / 100000).toFixed(1).replace(/\.0$/, '')}L`;
  }
  if (amount >= 1000) {
    return `₹${Math.round(amount / 1000)}k`;
  }
  return `₹${Math.round(amount)}`;
}

export function computeRecommendations(
  params: PlannerInputs,
  catalog: AgriOption[] = AGRI_OPTIONS,
  maxResults?: number,
): CropRecommendation[] {
  const { state, acres, soil, water, budget, focus } = params;
  const activeItems = catalog.filter((item) => item.active !== false);
  const candidates = activeItems.filter((item) => (focus === 'all' ? true : item.type === focus));

  const scored: CropRecommendation[] = candidates.map((item) => {
    let score = 62;
    const soilMatch = item.soils.includes(soil);
    const waterMatch = item.waters.includes(water);
    const stateMatch = item.states.includes(state);

    score += soilMatch ? 14 : -12;
    score += waterMatch ? 13 : -14;
    if (stateMatch) score += 8;

    const singleUnitCost = item.baseInvestmentPerUnit + item.baseExpensePerUnit;
    let units = 1;
    let scaleLabel = '';

    if (item.type === 'crop') {
      const maxAffordableAcres = Math.max(0.5, Math.floor((budget / singleUnitCost) * 2) / 2);
      units = Math.min(acres, maxAffordableAcres);
      scaleLabel = `${units} ${units === 1 ? 'Acre' : 'Acres'}`;
    } else {
      const maxUnitsByBudget = Math.max(1, Math.min(6, Math.floor(budget / singleUnitCost)));
      const maxUnitsByLand = Math.max(1, Math.ceil(acres * 1.5));
      units = Math.min(maxUnitsByBudget, maxUnitsByLand);
      scaleLabel = units === 1 ? '1 Standard Unit' : `${units} Modular Units`;
    }

    const efficiencyFactor = units >= 3 ? 0.94 : units >= 2 ? 0.97 : 1.0;
    const investment = Math.round(item.baseInvestmentPerUnit * units * efficiencyFactor);
    const expenses = Math.round(item.baseExpensePerUnit * units * efficiencyFactor);
    const totalCost = investment + expenses;
    const yieldFactor = (soilMatch ? 1.04 : 0.88) * (waterMatch ? 1.03 : 0.86);
    const revenue = Math.round(item.baseRevenuePerUnit * units * yieldFactor);
    const netProfit = Math.max(12000, revenue - totalCost);
    const roi = Math.round((netProfit / totalCost) * 100);

    if (totalCost <= budget) score += 5;
    else if (totalCost <= budget * 1.2) score -= 4;
    else score -= 18;

    const matchScore = Math.max(64, Math.min(98, Math.round(score)));
    return {
      ...item,
      units,
      scaleLabel,
      investment,
      expenses,
      totalCost,
      revenue,
      netProfit,
      roi,
      matchScore,
      withinBudget: totalCost <= budget,
    };
  });

  scored.sort((a, b) => b.matchScore - a.matchScore || b.roi - a.roi);
  return typeof maxResults === 'number' ? scored.slice(0, maxResults) : scored;
}

export async function sha256Hex(value: string): Promise<string> {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}
