import type { AgriOption, CropRecommendation, PlannerInputs } from '../types';

export const INDIAN_STATES = [
  'Tamil Nadu',
  'Karnataka',
  'Maharashtra',
  'Punjab',
  'Andhra Pradesh',
  'Uttar Pradesh',
  'Gujarat',
  'Kerala',
] as const;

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
  state: 'Tamil Nadu',
  soil: 'Loamy Soil',
  water: 'Irrigated / Borewell',
  acres: 2,
  budget: 150000,
  focus: 'all',
};

export const AGRI_OPTIONS: AgriOption[] = [
  {
    id: 'turmeric',
    name: 'Turmeric (High-Curcumin)',
    type: 'crop',
    soils: ['Loamy Soil', 'Red Soil', 'Alluvial Soil', 'Sandy Loam'],
    waters: ['Irrigated / Borewell', 'Drip / Micro-Irrigation'],
    states: ['Tamil Nadu', 'Andhra Pradesh', 'Maharashtra', 'Karnataka', 'Kerala'],
    baseInvestmentPerUnit: 43000,
    baseExpensePerUnit: 27000,
    baseRevenuePerUnit: 160000,
    risk: 'Low',
    sustainability: 4.6,
    payback: '8–9 Months',
    waterNeed: 'Moderate',
    highlight: 'Strong export and spice demand with stable mandi floor pricing.',
  },
  {
    id: 'banana_g9',
    name: 'G9 Tissue Culture Banana',
    type: 'crop',
    soils: ['Loamy Soil', 'Alluvial Soil', 'Clayey Soil', 'Red Soil'],
    waters: ['Drip / Micro-Irrigation', 'Irrigated / Borewell'],
    states: ['Tamil Nadu', 'Maharashtra', 'Gujarat', 'Andhra Pradesh', 'Karnataka', 'Kerala'],
    baseInvestmentPerUnit: 62000,
    baseExpensePerUnit: 48000,
    baseRevenuePerUnit: 265000,
    risk: 'Medium',
    sustainability: 4.3,
    payback: '11–12 Months',
    waterNeed: 'High (Drip Ideal)',
    highlight: 'Uniform high-yield bunches suited for supermarket and wholesale buyers.',
  },
  {
    id: 'organic_veg',
    name: 'High-Value Seasonal Vegetables',
    type: 'crop',
    soils: ['Loamy Soil', 'Sandy Loam', 'Red Soil', 'Alluvial Soil'],
    waters: ['Drip / Micro-Irrigation', 'Irrigated / Borewell'],
    states: ['Tamil Nadu', 'Karnataka', 'Maharashtra', 'Uttar Pradesh', 'Gujarat', 'Punjab'],
    baseInvestmentPerUnit: 28000,
    baseExpensePerUnit: 24000,
    baseRevenuePerUnit: 128000,
    risk: 'Medium',
    sustainability: 4.7,
    payback: '3–4 Months',
    waterNeed: 'Moderate',
    highlight: 'Fast cash-flow cycle (okra, tomato, brinjal) with multi-harvest income.',
  },
  {
    id: 'millets',
    name: 'Nutri-Millets (Ragi / Bajra)',
    type: 'crop',
    soils: ['Red Soil', 'Sandy Loam', 'Black Cotton Soil', 'Loamy Soil'],
    waters: ['Rainfed', 'Irrigated / Borewell', 'Drip / Micro-Irrigation'],
    states: ['Tamil Nadu', 'Karnataka', 'Andhra Pradesh', 'Maharashtra', 'Gujarat'],
    baseInvestmentPerUnit: 12000,
    baseExpensePerUnit: 10000,
    baseRevenuePerUnit: 56000,
    risk: 'Low',
    sustainability: 4.9,
    payback: '3.5–4 Months',
    waterNeed: 'Very Low',
    highlight: 'Climate-resilient, drought-tolerant grain with rising health-food demand.',
  },
  {
    id: 'groundnut',
    name: 'Groundnut (Oilseed Variety)',
    type: 'crop',
    soils: ['Red Soil', 'Sandy Loam', 'Loamy Soil', 'Black Cotton Soil'],
    waters: ['Rainfed', 'Irrigated / Borewell', 'Drip / Micro-Irrigation'],
    states: ['Gujarat', 'Tamil Nadu', 'Andhra Pradesh', 'Karnataka', 'Maharashtra'],
    baseInvestmentPerUnit: 18000,
    baseExpensePerUnit: 14000,
    baseRevenuePerUnit: 76000,
    risk: 'Low',
    sustainability: 4.6,
    payback: '4 Months',
    waterNeed: 'Low–Moderate',
    highlight: 'Fixes soil nitrogen naturally and sells quickly to local oil mills.',
  },
  {
    id: 'moringa',
    name: 'PKM-1 Drumstick (Moringa)',
    type: 'crop',
    soils: ['Red Soil', 'Sandy Loam', 'Loamy Soil', 'Black Cotton Soil'],
    waters: ['Rainfed', 'Drip / Micro-Irrigation', 'Irrigated / Borewell'],
    states: ['Tamil Nadu', 'Andhra Pradesh', 'Karnataka', 'Maharashtra', 'Gujarat'],
    baseInvestmentPerUnit: 24000,
    baseExpensePerUnit: 16000,
    baseRevenuePerUnit: 112000,
    risk: 'Low',
    sustainability: 4.9,
    payback: '6–7 Months',
    waterNeed: 'Low',
    highlight: 'Perennial low-water income with pod and leaf-powder value addition.',
  },
  {
    id: 'cotton_bt',
    name: 'High-Density Cotton',
    type: 'crop',
    soils: ['Black Cotton Soil', 'Alluvial Soil', 'Loamy Soil'],
    waters: ['Rainfed', 'Irrigated / Borewell', 'Drip / Micro-Irrigation'],
    states: ['Maharashtra', 'Gujarat', 'Andhra Pradesh', 'Punjab', 'Karnataka'],
    baseInvestmentPerUnit: 22000,
    baseExpensePerUnit: 18000,
    baseRevenuePerUnit: 92000,
    risk: 'Medium',
    sustainability: 3.9,
    payback: '6 Months',
    waterNeed: 'Low–Moderate',
    highlight: 'Thrives in deep black cotton soils with strong textile mill uptake.',
  },
  {
    id: 'paddy_sri',
    name: 'SRI Method Specialty Paddy',
    type: 'crop',
    soils: ['Clayey Soil', 'Alluvial Soil', 'Loamy Soil'],
    waters: ['Irrigated / Borewell'],
    states: ['Tamil Nadu', 'Punjab', 'Andhra Pradesh', 'Uttar Pradesh', 'Kerala'],
    baseInvestmentPerUnit: 21000,
    baseExpensePerUnit: 19000,
    baseRevenuePerUnit: 84000,
    risk: 'Low',
    sustainability: 4.2,
    payback: '4–5 Months',
    waterNeed: 'High',
    highlight: 'Uses 30% less water than flooded paddy while lifting grain yield.',
  },
  {
    id: 'mushroom',
    name: 'Oyster Mushroom Cultivation',
    type: 'venture',
    soils: ['Loamy Soil', 'Red Soil', 'Black Cotton Soil', 'Alluvial Soil', 'Clayey Soil', 'Sandy Loam'],
    waters: ['Irrigated / Borewell', 'Drip / Micro-Irrigation', 'Rainfed'],
    states: ['Tamil Nadu', 'Karnataka', 'Maharashtra', 'Punjab', 'Andhra Pradesh', 'Uttar Pradesh', 'Gujarat', 'Kerala'],
    baseInvestmentPerUnit: 45000,
    baseExpensePerUnit: 25000,
    baseRevenuePerUnit: 165000,
    risk: 'Low',
    sustainability: 4.9,
    payback: '2–3 Months',
    waterNeed: 'Very Low',
    highlight: 'Indoor shed venture using agri-waste straw with fast monthly harvests.',
  },
  {
    id: 'vermicompost',
    name: 'Commercial Vermicompost Unit',
    type: 'venture',
    soils: ['Loamy Soil', 'Red Soil', 'Black Cotton Soil', 'Alluvial Soil', 'Clayey Soil', 'Sandy Loam'],
    waters: ['Irrigated / Borewell', 'Drip / Micro-Irrigation', 'Rainfed'],
    states: ['Tamil Nadu', 'Karnataka', 'Maharashtra', 'Punjab', 'Andhra Pradesh', 'Uttar Pradesh', 'Gujarat', 'Kerala'],
    baseInvestmentPerUnit: 35000,
    baseExpensePerUnit: 18000,
    baseRevenuePerUnit: 122000,
    risk: 'Low',
    sustainability: 5.0,
    payback: '3–4 Months',
    waterNeed: 'Low',
    highlight: 'Turns farm waste into organic fertilizer with strong nursery and FPO demand.',
  },
  {
    id: 'beekeeping',
    name: 'Apiculture (Beekeeping & Honey)',
    type: 'venture',
    soils: ['Loamy Soil', 'Red Soil', 'Alluvial Soil', 'Sandy Loam', 'Black Cotton Soil', 'Clayey Soil'],
    waters: ['Rainfed', 'Irrigated / Borewell', 'Drip / Micro-Irrigation'],
    states: ['Tamil Nadu', 'Kerala', 'Punjab', 'Uttar Pradesh', 'Karnataka', 'Maharashtra', 'Gujarat'],
    baseInvestmentPerUnit: 40000,
    baseExpensePerUnit: 14000,
    baseRevenuePerUnit: 125000,
    risk: 'Low',
    sustainability: 5.0,
    payback: '4–5 Months',
    waterNeed: 'Minimal',
    highlight: 'Boosts nearby crop pollination while producing pure raw honey and beeswax.',
  },
  {
    id: 'polyhouse',
    name: 'Polyhouse Colored Capsicum',
    type: 'venture',
    soils: ['Loamy Soil', 'Red Soil', 'Sandy Loam', 'Alluvial Soil'],
    waters: ['Drip / Micro-Irrigation', 'Irrigated / Borewell'],
    states: ['Maharashtra', 'Karnataka', 'Tamil Nadu', 'Gujarat', 'Punjab', 'Andhra Pradesh'],
    baseInvestmentPerUnit: 240000,
    baseExpensePerUnit: 85000,
    baseRevenuePerUnit: 640000,
    risk: 'High',
    sustainability: 4.5,
    payback: '10–12 Months',
    waterNeed: 'Controlled (Drip)',
    highlight: 'Premium off-season pricing; eligible for 50% NHB horticulture subsidy.',
  },
  {
    id: 'dairy_fodder',
    name: 'Mini Dairy & Hydroponic Fodder',
    type: 'venture',
    soils: ['Alluvial Soil', 'Loamy Soil', 'Black Cotton Soil', 'Clayey Soil', 'Red Soil'],
    waters: ['Irrigated / Borewell', 'Drip / Micro-Irrigation'],
    states: ['Punjab', 'Gujarat', 'Uttar Pradesh', 'Tamil Nadu', 'Maharashtra', 'Karnataka', 'Andhra Pradesh'],
    baseInvestmentPerUnit: 165000,
    baseExpensePerUnit: 75000,
    baseRevenuePerUnit: 410000,
    risk: 'Medium',
    sustainability: 4.4,
    payback: '9–11 Months',
    waterNeed: 'Moderate',
    highlight: 'Daily milk cash flow paired with low-cost green fodder cultivation.',
  },
  {
    id: 'country_poultry',
    name: 'Free-Range Desi Poultry Unit',
    type: 'venture',
    soils: ['Red Soil', 'Sandy Loam', 'Loamy Soil', 'Black Cotton Soil', 'Alluvial Soil', 'Clayey Soil'],
    waters: ['Rainfed', 'Irrigated / Borewell', 'Drip / Micro-Irrigation'],
    states: ['Tamil Nadu', 'Andhra Pradesh', 'Karnataka', 'Kerala', 'Maharashtra', 'Uttar Pradesh'],
    baseInvestmentPerUnit: 65000,
    baseExpensePerUnit: 45000,
    baseRevenuePerUnit: 215000,
    risk: 'Medium',
    sustainability: 4.3,
    payback: '4–5 Months',
    waterNeed: 'Low',
    highlight: 'Strong local demand for country eggs and birds with quick turnover.',
  },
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
  return scored.slice(0, 4);
}

export async function sha256Hex(value: string): Promise<string> {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}
