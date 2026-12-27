export type SourceRegion = 'Global' | 'India';
export type SourceCategory = 'Market Prices' | 'Subsidies & Credit' | 'Research & Guides' | 'Data & Statistics';

export interface AgriSource {
  id: string;
  name: string;
  organization: string;
  region: SourceRegion;
  category: SourceCategory;
  url: string;
  description: string;
  profitUse: string;
}

export const AGRI_SOURCES: AgriSource[] = [
  // ---- Worldwide / Global Portals ----
  {
    id: 'faostat',
    name: 'FAOSTAT',
    organization: 'Food and Agriculture Organization (UN)',
    region: 'Global',
    category: 'Data & Statistics',
    url: 'https://www.fao.org/faostat/en/',
    description: 'Comprehensive global crop yield, production cost, producer price, and food trade datasets covering 245+ countries.',
    profitUse: 'Benchmark yield per hectare and multi-year producer price trends.',
  },
  {
    id: 'amis',
    name: 'AMIS Market Monitor',
    organization: 'G20 Agricultural Market Information System',
    region: 'Global',
    category: 'Market Prices',
    url: 'https://www.amis-outlook.org/',
    description: 'Monthly global supply, stock, and export price tracking for wheat, maize, rice, and soybeans.',
    profitUse: 'Assess global commodity price swings before choosing seasonal crops.',
  },
  {
    id: 'worldbank_agri',
    name: 'World Bank Agriculture & Food Data',
    organization: 'World Bank Open Data',
    region: 'Global',
    category: 'Data & Statistics',
    url: 'https://data.worldbank.org/topic/agriculture-and-rural-development',
    description: 'Open indicators on fertilizer consumption, irrigated land area, agricultural value added, and rural finance.',
    profitUse: 'Macro planning and export-market comparison across regions.',
  },
  {
    id: 'usda_ers',
    name: 'USDA Economic Research Service',
    organization: 'U.S. Department of Agriculture',
    region: 'Global',
    category: 'Research & Guides',
    url: 'https://www.ers.usda.gov/',
    description: 'Global commodity outlooks, farm income forecasts, and crop production cost methodologies.',
    profitUse: 'Reference unit-cost accounting and farm profit margin ratios.',
  },
  {
    id: 'oecd_fao',
    name: 'OECD-FAO Agricultural Outlook',
    organization: 'OECD & FAO',
    region: 'Global',
    category: 'Data & Statistics',
    url: 'https://www.oecd.org/en/topics/sub-issues/agricultural-outlook.html',
    description: 'Ten-year projections for global agricultural commodities, dairy, poultry, biofuel, and food demand.',
    profitUse: 'Long-term investment planning for dairy, poultry, and perennial crops.',
  },
  {
    id: 'ifpri',
    name: 'IFPRI Food Policy & Markets',
    organization: 'International Food Policy Research Institute',
    region: 'Global',
    category: 'Research & Guides',
    url: 'https://www.ifpri.org/',
    description: 'Evidence-based research on smallholder profitability, climate resilience, and sustainable value chains.',
    profitUse: 'Mitigate climate risk and optimize input efficiency.',
  },

  // ---- India Market Prices & Trade ----
  {
    id: 'enam',
    name: 'e-NAM (National Agriculture Market)',
    organization: 'Ministry of Agriculture & Farmers Welfare, India',
    region: 'India',
    category: 'Market Prices',
    url: 'https://www.enam.gov.in/',
    description: 'Pan-India electronic trading portal connecting APMC mandis for transparent live price discovery.',
    profitUse: 'Compare inter-state mandi bids to maximize net selling price.',
  },
  {
    id: 'agmarknet',
    name: 'Agmarknet',
    organization: 'Directorate of Marketing & Inspection, India',
    region: 'India',
    category: 'Market Prices',
    url: 'https://agmarknet.gov.in/',
    description: 'Daily wholesale market arrivals and minimum/maximum/modal prices across Indian agricultural mandis.',
    profitUse: 'Validate seasonal turmeric, banana, vegetable, cotton, and paddy pricing.',
  },
  {
    id: 'apeda',
    name: 'APEDA Agri Export Portal',
    organization: 'Ministry of Commerce & Industry, India',
    region: 'India',
    category: 'Market Prices',
    url: 'https://apeda.gov.in/',
    description: 'Export guidelines, buyer directories, and trade statistics for Indian spices, fruits, millets, and organic goods.',
    profitUse: 'Explore higher-margin export markets for turmeric, moringa, and banana.',
  },
  {
    id: 'kisan_suvidha',
    name: 'Kisan Suvidha',
    organization: 'Government of India',
    region: 'India',
    category: 'Market Prices',
    url: 'https://kisansuvidha.gov.in/',
    description: 'Unified portal for weather alerts, market prices, plant protection, agro-advisories, and dealer networks.',
    profitUse: 'Check local input suppliers and daily mandi rates alongside forecasts.',
  },

  // ---- Subsidies, Credit & Insurance ----
  {
    id: 'pm_kisan',
    name: 'PM-KISAN Portal',
    organization: 'Government of India',
    region: 'India',
    category: 'Subsidies & Credit',
    url: 'https://pmkisan.gov.in/',
    description: 'Direct income support scheme providing ₹6,000 per year in three installments to eligible landholding farmers.',
    profitUse: 'Factor assured income support into annual cash-flow plans.',
  },
  {
    id: 'pmfby',
    name: 'PMFBY Crop Insurance',
    organization: 'Pradhan Mantri Fasal Bima Yojana',
    region: 'India',
    category: 'Subsidies & Credit',
    url: 'https://pmfby.gov.in/',
    description: 'Subsidized crop insurance protecting farmers against drought, flood, pest, and post-harvest losses.',
    profitUse: 'Estimate risk-protection premiums for Kharif and Rabi crops.',
  },
  {
    id: 'nabard',
    name: 'NABARD',
    organization: 'National Bank for Agriculture & Rural Development',
    region: 'India',
    category: 'Subsidies & Credit',
    url: 'https://www.nabard.org/',
    description: 'Model bankable project reports for dairy, poultry, mushroom, vermicompost, beekeeping, and FPOs.',
    profitUse: 'Verify capital expenditure and subsidy norms for agri-business ventures.',
  },
  {
    id: 'nhb',
    name: 'National Horticulture Board (NHB)',
    organization: 'Ministry of Agriculture, India',
    region: 'India',
    category: 'Subsidies & Credit',
    url: 'https://nhb.gov.in/',
    description: 'Subsidy schemes up to 50% for polyhouses, protected cultivation, cold storage, and commercial horticulture.',
    profitUse: 'Lower upfront capex for polyhouse capsicum and tissue-culture banana.',
  },
  {
    id: 'soil_health',
    name: 'Soil Health Card Portal',
    organization: 'Department of Agriculture & Farmers Welfare',
    region: 'India',
    category: 'Subsidies & Credit',
    url: 'https://soilhealth.dac.gov.in/',
    description: 'Plot-level NPK, micronutrient, and organic carbon test results with tailored fertilizer dosage recommendations.',
    profitUse: 'Cut excess fertilizer expenses and improve soil-matched crop yields.',
  },

  // ---- Research & Extension ----
  {
    id: 'icar',
    name: 'ICAR Research Network',
    organization: 'Indian Council of Agricultural Research',
    region: 'India',
    category: 'Research & Guides',
    url: 'https://icar.org.in/',
    description: 'National agricultural research institutes, high-yield seed varieties, and Krishi Vigyan Kendra (KVK) extension guides.',
    profitUse: 'Select disease-resistant, high-yield varieties suited to local agro-climatic zones.',
  },
  {
    id: 'tnau_agritech',
    name: 'TNAU Agritech Portal',
    organization: 'Tamil Nadu Agricultural University',
    region: 'India',
    category: 'Research & Guides',
    url: 'https://agritech.tnau.ac.in/',
    description: 'Detailed cultivation guides, cost-of-cultivation tables, pest management, and drip irrigation schedules.',
    profitUse: 'Cross-check turmeric, moringa, SRI paddy, and millet operational expenses.',
  },
  {
    id: 'imd_agromet',
    name: 'IMD Agromet Advisories',
    organization: 'India Meteorological Department',
    region: 'India',
    category: 'Research & Guides',
    url: 'https://mausam.imd.gov.in/',
    description: 'District-level monsoon forecasts, rainfall normals, and climate advisories for sowing and harvest timing.',
    profitUse: 'Plan irrigation schedules and reduce weather-related crop losses.',
  },
];

export const GLOBAL_PROFIT_BENCHMARKS = [
  { region: 'South India (TN / KA / AP)', focus: 'Turmeric, Moringa, G9 Banana, Mushroom', typicalRoi: '95% – 180%', note: 'Strong mandi + spice export uptake' },
  { region: 'Western India (MH / GJ)', focus: 'Polyhouse Capsicum, Groundnut, Cotton, Dairy', typicalRoi: '80% – 145%', note: 'NHB & drip subsidies reduce capex' },
  { region: 'Northern India (PB / UP)', focus: 'SRI Paddy, Vegetables, Dairy & Fodder, Honey', typicalRoi: '75% – 130%', note: 'High alluvial soil yield potential' },
  { region: 'Global Smallholder Benchmark', focus: 'High-value horticulture, Protected farming', typicalRoi: '60% – 150%', note: 'FAO / IFPRI value-chain benchmarks' },
] as const;
