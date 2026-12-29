import type { SubsidyRecord } from '../types';

export const SAMPLE_SUBSIDIES: SubsidyRecord[] = [
  {
    id: 'sub_pmksy_drip',
    cropId: 'ALL',
    state: 'All',
    name: 'PMKSY Per Drop More Crop',
    benefit: 'Up to 55% subsidy for small/marginal farmers on drip and sprinkler micro-irrigation systems.',
    eligibility: 'Registered landowners via state horticulture / agriculture portal.',
    portalUrl: 'https://pmksy.gov.in/',
  },
  {
    id: 'sub_pm_kisan',
    cropId: 'ALL',
    state: 'All',
    name: 'PM-KISAN Samman Nidhi',
    benefit: '₹6,000 per year income support paid directly in 3 equal instalments.',
    eligibility: 'Eligible landholding farmer families with Aadhaar e-KYC.',
    portalUrl: 'https://pmkisan.gov.in/',
  },
  {
    id: 'sub_midh_turmeric',
    cropId: 'turmeric',
    name: 'MIDH Spice & Horticulture Support',
    benefit: 'Assistance for quality rhizome planting material, curing units, and integrated nutrient management.',
    eligibility: 'Farmers & FPOs in notified spice districts.',
    portalUrl: 'https://midh.gov.in/',
  },
  {
    id: 'sub_midh_banana',
    cropId: 'banana_g9',
    name: 'Tissue Culture Banana Assistance',
    benefit: 'State horticulture grant covering part of tissue-culture sapling cost & bunch covers.',
    eligibility: 'Recommended with drip irrigation and soil health report.',
    portalUrl: 'https://midh.gov.in/',
  },
  {
    id: 'sub_veg_polyhouse',
    cropId: 'organic_veg',
    name: 'NHB / MIDH Protected Cultivation',
    benefit: 'Credit-linked subsidy (up to 50%) for shade-nets, polyhouses, and organic vegetable packs.',
    eligibility: 'Individual farmers, SHGs, and agri-entrepreneurs.',
    portalUrl: 'https://nhb.gov.in/',
  },
  {
    id: 'sub_pmfby_crop',
    cropId: 'ALL',
    state: 'All',
    name: 'PMFBY Crop Insurance',
    benefit: 'Low farmer premium (~1.5%–5%) protecting against drought, flood, hailstorm, and pest loss.',
    eligibility: 'Kharif & Rabi notified crops enrolled before seasonal cutoff.',
    portalUrl: 'https://pmfby.gov.in/',
  },
  {
    id: 'sub_aif_storage',
    cropId: 'mushroom',
    name: 'Agri Infrastructure Fund (AIF)',
    benefit: '3% interest subvention on loans up to ₹2 Cr for cold rooms, mushroom units, and grading.',
    eligibility: 'Farmers, FPOs, cooperatives, and agri-startups.',
    portalUrl: 'https://agriinfra.dac.gov.in/',
  },
  {
    id: 'sub_kusum_solar',
    cropId: 'ALL',
    state: 'All',
    name: 'PM-KUSUM Solar Pump Subsidy',
    benefit: 'Major capital subsidy toward solar agricultural pumps replacing diesel or grid pumping.',
    eligibility: 'Farmers applying through state nodal renewable energy agency.',
    portalUrl: 'https://pmkusum.mnre.gov.in/',
  },
];

export const INTERCROPPING_TIPS: Record<string, { pair: string; benefit: string }> = {
  turmeric: {
    pair: 'Onion, Fenugreek, or Cowpea',
    benefit: 'Short-duration intercrops give early cash flow within 60–90 days and suppress weeds.',
  },
  banana_g9: {
    pair: 'Turmeric, Ginger, or Marigold',
    benefit: 'Uses partial shade between banana rows and adds extra income per acre; marigold reduces nematodes.',
  },
  organic_veg: {
    pair: 'Coriander, Spinach, or Marigold border',
    benefit: 'Maximizes drip-bed efficiency while marigold border traps pests naturally.',
  },
  mushroom: {
    pair: 'Vermicompost from spent substrate',
    benefit: 'Recycle spent mushroom beds into high-value organic compost for extra revenue.',
  },
  poultry: {
    pair: 'Azolla fodder + manure composting',
    benefit: 'Lower feed bill slightly with Azolla and sell composted poultry manure locally.',
  },
  dairy: {
    pair: 'CO-4 / Napier fodder + Vermicompost',
    benefit: 'On-farm green fodder trims feed expenses and cattle dung powers organic manure sales.',
  },
  moringa: {
    pair: 'Black gram, Groundnut, or Sesame',
    benefit: 'Nitrogen-fixing pulses enrich soil and utilize spacing between young moringa trees.',
  },
  coconut: {
    pair: 'Cocoa, Banana, Black Pepper, or Pineapple',
    benefit: 'Multi-tier cropping lifts per-acre income substantially under mature coconut canopies.',
  },
  default: {
    pair: 'Short-duration pulses (Green/Black gram)',
    benefit: 'Fixes atmospheric nitrogen, protects soil moisture, and cushions single-crop price swings.',
  },
};
