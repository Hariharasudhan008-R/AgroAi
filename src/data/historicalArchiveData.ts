export type ArchiveCategory = 'govt' | 'bank' | 'private' | 'seeds_inputs' | 'foods_fssai';

export interface HistoricalRecord {
  id: string;
  year: number;
  workspace: 'farms' | 'value_added';
  category: ArchiveCategory;
  title: string;
  source: string;
  impact: string;
  portalUrl?: string;
}

export function getIstGreeting(displayName?: string | null, fallback = 'Farmer'): {
  greeting: string;
  name: string;
  period: 'morning' | 'afternoon' | 'evening' | 'night';
  fullText: string;
} {
  let hour = new Date().getHours();
  try {
    const istHourStr = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      hour12: false,
    }).format(new Date());
    const parsed = Number(istHourStr);
    if (Number.isFinite(parsed)) hour = parsed % 24;
  } catch {
    // Fallback to device hour
  }

  let period: 'morning' | 'afternoon' | 'evening' | 'night' = 'afternoon';
  let greeting = 'Good Afternoon';
  if (hour >= 5 && hour < 12) {
    period = 'morning';
    greeting = 'Good Morning';
  } else if (hour >= 12 && hour < 17) {
    period = 'afternoon';
    greeting = 'Good Afternoon';
  } else if (hour >= 17 && hour < 21) {
    period = 'evening';
    greeting = 'Good Evening';
  } else {
    period = 'night';
    greeting = 'Good Night';
  }

  const clean = (displayName || '').trim();
  const name = clean || fallback;
  return { greeting, name, period, fullText: `${greeting}, ${name}` };
}

export const FARMS_15YR_ARCHIVE: HistoricalRecord[] = [
  { id: 'fa_2026_1', year: 2026, workspace: 'farms', category: 'govt', title: 'Digital Agriculture Mission (AgriStack) Pan-India Rollout', source: 'MoA&FW, Govt. of India', impact: 'Farmer IDs linked with soil, land records & instant KCC paperless credit across states.', portalUrl: 'https://agristack.gov.in/' },
  { id: 'fa_2026_2', year: 2026, workspace: 'farms', category: 'bank', title: 'KCC Collateral-Free Limit Revised Up to ₹2 Lakh (Effective 4%)', source: 'RBI / Public Sector Banks', impact: 'Small farmers can borrow higher seasonal crop capital without land mortgage.', portalUrl: 'https://www.nabard.org/' },
  { id: 'fa_2025_1', year: 2025, workspace: 'farms', category: 'govt', title: 'National Mission on Natural Farming (NMNF) Expansion', source: 'Govt. of India', impact: 'Financial incentives for bio-input resource centres & chemical-free cluster cultivation.', portalUrl: 'https://naturalfarming.dac.gov.in/' },
  { id: 'fa_2025_2', year: 2025, workspace: 'farms', category: 'private', title: 'Agri-Drone Spraying & Satellite Advisory Network Surge', source: 'Private Agritech / IFFCO', impact: 'Per-acre spray cost and pesticide volume reduced by 30–50% via rental drone hubs.' },
  { id: 'fa_2024_1', year: 2024, workspace: 'farms', category: 'seeds_inputs', title: '109 Climate-Resilient High-Yielding Seed Varieties Released', source: 'ICAR / Govt. of India', impact: 'New drought, heat & pest-tolerant paddy, wheat, millet, oilseed & horticulture varieties.' },
  { id: 'fa_2024_2', year: 2024, workspace: 'farms', category: 'govt', title: 'Namo Drone Didi Women SHG Scheme', source: 'Ministry of Agriculture', impact: '80% subsidy for rural women SHGs buying agricultural spraying drones.' },
  { id: 'fa_2023_1', year: 2023, workspace: 'farms', category: 'seeds_inputs', title: 'Shree Anna (Millets) Seed Hubs & MSP Boost', source: 'MoA&FW / ICAR-IIMR', impact: 'Strong push for ragi, bajra, jowar, foxtail & kodo millets in dryland India.' },
  { id: 'fa_2023_2', year: 2023, workspace: 'farms', category: 'private', title: 'WDRA e-NWR Digital Warehouse Receipt Credit Scale-Up', source: 'Arya.ag / Private NBFCs', impact: 'Farmers avoid distress harvest selling by getting 75% instant cash against stored crops.' },
  { id: 'fa_2022_1', year: 2022, workspace: 'farms', category: 'seeds_inputs', title: 'PM-PRANAM & Nano Urea / Nano DAP Adoption', source: 'Dept. of Fertilizers', impact: 'Promotes balanced soil nutrition and cuts bulky urea transport costs.' },
  { id: 'fa_2022_2', year: 2022, workspace: 'farms', category: 'bank', title: 'Kisan Rin Portal Unified Interest Subvention Tracking', source: 'DFS / NABARD', impact: 'Transparent digital tracking of 3% prompt-repayment KCC interest subsidy.' },
  { id: 'fa_2021_1', year: 2021, workspace: 'farms', category: 'govt', title: 'AIF ₹1 Lakh Cr Agriculture Infrastructure Fund Rapid Approvals', source: 'agriinfra.dac.gov.in', impact: '3% interest subvention & CGTMSE guarantee up to ₹2 Cr for farm-gate cold storage & packhouses.' },
  { id: 'fa_2021_2', year: 2021, workspace: 'farms', category: 'private', title: 'Samunnati, Jai Kisan & DeHaat Input-Buyback Credit Boom', source: 'Private Rural Fintech', impact: 'Harvest-aligned NBFC loans and certified seed delivery reached village farm-gates.' },
  { id: 'fa_2020_1', year: 2020, workspace: 'farms', category: 'govt', title: '10,000 FPO Formation Scheme & Matching Equity Grant', source: 'SFAC / NABARD / NCDC', impact: 'Groups of 100–300 farmers gained bulk seed buying power & ₹15L equity grant.' },
  { id: 'fa_2020_2', year: 2020, workspace: 'farms', category: 'govt', title: 'KCC Extended to Dairy, Poultry & Fisheries Farmers', source: 'Govt. of India / Banks', impact: 'Allied livestock farmers unlocked 4% subsidized working capital loans.' },
  { id: 'fa_2019_1', year: 2019, workspace: 'farms', category: 'govt', title: 'PM-KISAN Samman Nidhi (₹6,000/Year Direct DBT)', source: 'pmkisan.gov.in', impact: 'Direct seasonal income transfer of ₹2,000 × 3 installments to eligible farmer families.' },
  { id: 'fa_2019_2', year: 2019, workspace: 'farms', category: 'govt', title: 'PM-KUSUM Solar Irrigation Pump Scheme Launched', source: 'MNRE / State Nodal Agencies', impact: '60% combined subsidy to replace diesel pumps with daytime solar irrigation.' },
  { id: 'fa_2018_1', year: 2018, workspace: 'farms', category: 'bank', title: 'MSP Formula Set at Minimum 1.5x Production Cost (A2+FL)', source: 'CACP / Govt. of India', impact: 'Higher floor benchmark across 22 mandated Kharif & Rabi crops.' },
  { id: 'fa_2018_2', year: 2018, workspace: 'farms', category: 'private', title: 'Private Agri-Insurance & Weather Station Networks Expanded', source: 'Private Agritech & Insurers', impact: 'Hyperlocal rain & humidity alerts lowered surprise blight/fungus losses.' },
  { id: 'fa_2017_1', year: 2017, workspace: 'farms', category: 'govt', title: 'e-NAM Electronic National Agriculture Market Integration', source: 'enam.gov.in', impact: 'Linked state APMC mandis online for transparent inter-state price discovery.' },
  { id: 'fa_2017_2', year: 2017, workspace: 'farms', category: 'seeds_inputs', title: 'Neem-Coated Urea Mandate & Certified Seed Portal', source: 'Dept. of Agriculture', impact: 'Curbed nitrogen leaching, boosted soil uptake & cracked down on fake seeds.' },
  { id: 'fa_2016_1', year: 2016, workspace: 'farms', category: 'govt', title: 'PMFBY Pradhan Mantri Fasal Bima Yojana Launched', source: 'pmfby.gov.in', impact: 'Lowest-ever farmer premiums: 2% Kharif, 1.5% Rabi, 5% commercial/horticulture.' },
  { id: 'fa_2016_2', year: 2016, workspace: 'farms', category: 'bank', title: 'NABARD Long-Term Irrigation Fund (LTIF) Created', source: 'NABARD', impact: 'Funded major & minor canal irrigation completions across drought-prone belts.' },
  { id: 'fa_2015_1', year: 2015, workspace: 'farms', category: 'govt', title: 'PMKSY Per Drop More Crop (Drip & Sprinkler Subsidy)', source: 'pmksy.gov.in', impact: '45%–55% Central subsidy (up to 75–100% with state top-up) saving 50% water.' },
  { id: 'fa_2015_2', year: 2015, workspace: 'farms', category: 'seeds_inputs', title: 'Soil Health Card Scheme & PKVY Organic Clusters', source: 'soilhealth.dac.gov.in', impact: 'Plot-level NPK & micronutrient test cards cut wasteful fertilizer spend.' },
  { id: 'fa_2014_1', year: 2014, workspace: 'farms', category: 'govt', title: 'MIDH Horticulture & SMAM Farm Mechanization Missions', source: 'midh.gov.in / agrimachinery.nic.in', impact: '40%–80% subsidies on polyhouses, orchards, power tillers, & Custom Hiring Centres.' },
  { id: 'fa_2013_1', year: 2013, workspace: 'farms', category: 'seeds_inputs', title: 'National Food Security Act & Pulses/Oilseed Seed Mini-Kits', source: 'NFSM, Govt. of India', impact: 'Boosted rice, wheat, tur, chana & mustard procurement stability.' },
  { id: 'fa_2012_1', year: 2012, workspace: 'farms', category: 'bank', title: 'Revised KCC Smart Card & 3% Prompt Repayment Subvention Baseline', source: 'RBI / Commercial Banks', impact: 'Transformed crop loans into revolving 5-year RuPay Kisan Credit accounts.' },
  { id: 'fa_2012_2', year: 2012, workspace: 'farms', category: 'seeds_inputs', title: 'Hybrid Maize, Bt Cotton & Vegetable Drip Adoption Wave', source: 'State Agri Universities', impact: 'Expanded commercial hybrid yields across Maharashtra, TN, AP, Gujarat & Karnataka.' },
];

export const VA_15YR_ARCHIVE: HistoricalRecord[] = [
  { id: 'va_2026_1', year: 2026, workspace: 'value_added', category: 'foods_fssai', title: 'QR-Code Nutrition, Traceability & Eco-Pack Standards Push', source: 'FSSAI / MoFPI', impact: 'Export & D2C food brands adopt batch QR traceability and recyclable barrier pouches.' },
  { id: 'va_2026_2', year: 2026, workspace: 'value_added', category: 'bank', title: 'PM Mudra Tarun Plus (Up to ₹20L) for Micro Food Brands', source: 'All Banks / JanSamarth', impact: 'Repeat borrowers in pickles, snacks, oils & spices unlock collateral-free ₹20L expansion.' },
  { id: 'va_2025_1', year: 2025, workspace: 'value_added', category: 'private', title: 'Quick-Commerce (Blinkit/Zepto) & ONDC D2C Regional Food Surge', source: 'ONDC / Private Retail', impact: 'Small Indian brands sell roasted makhana, millet cookies & cold-pressed oils nationwide.' },
  { id: 'va_2025_2', year: 2025, workspace: 'value_added', category: 'govt', title: 'PMKSY Mega Cold-Chain & Irradiation Cluster Approvals', source: 'mofpi.gov.in', impact: '35%–50% grant cuts post-harvest fruit/vegetable waste and boosts export shelf life.' },
  { id: 'va_2024_1', year: 2024, workspace: 'value_added', category: 'bank', title: 'CGTMSE Collateral-Free Limit Expanded Up to ₹5 Crore', source: 'cgtmse.in / SIDBI', impact: 'Women-led micro food processing units qualify for up to 90% Govt credit guarantee cover.' },
  { id: 'va_2024_2', year: 2024, workspace: 'value_added', category: 'foods_fssai', title: 'Indian Spices, Honey & Export Residue Compliance Upgrade', source: 'APEDA / Spices Board', impact: 'Lab-tested purity certificates opened premium UAE, EU, UK & US grocery margins.' },
  { id: 'va_2023_1', year: 2023, workspace: 'value_added', category: 'govt', title: 'International Year of Millets — Ready-to-Eat Processing Boom', source: 'MoFPI / APEDA', impact: 'Surging export demand for millet pasta, flakes, noodles, cookies & health mixes.' },
  { id: 'va_2023_2', year: 2023, workspace: 'value_added', category: 'private', title: 'Shared Co-Packing & Retort Rental Food Parks Expand', source: 'Private Food Parks', impact: 'Founders test-launch first 1,000 pouches with zero ₹25L machinery debt risk.' },
  { id: 'va_2022_1', year: 2022, workspace: 'value_added', category: 'govt', title: 'PMEGP Manufacturing Loan Cap Raised from ₹25L to ₹50L', source: 'KVIC / Ministry of MSME', impact: 'Rural women & SC/ST food factories receive up to 35% margin-money capital subsidy.' },
  { id: 'va_2022_2', year: 2022, workspace: 'value_added', category: 'private', title: 'ONDC Open Network & Amazon Saheli Fee Concessions', source: 'ONDC / Amazon India', impact: 'Lower marketplace commissions & free catalog training for SHG/women food makers.' },
  { id: 'va_2021_1', year: 2021, workspace: 'value_added', category: 'govt', title: 'PLI Scheme for Food Processing Industries (₹10,900 Cr)', source: 'MoFPI, Govt. of India', impact: 'Incentivized global Indian brands in fruits, veggies, millets, marine & ready meals.' },
  { id: 'va_2021_2', year: 2021, workspace: 'value_added', category: 'foods_fssai', title: 'RoDTEP Export Duty Remission & APEDA Financial Assistance', source: 'apeda.gov.in', impact: '40%–50% reimbursement for Organic/BRC/GlobalGAP lab certification & trade fairs.' },
  { id: 'va_2020_1', year: 2020, workspace: 'value_added', category: 'govt', title: 'PMFME & ODOP Scheme Launched (35% Credit-Linked Grant)', source: 'pmfme.mofpi.gov.in', impact: 'Up to ₹10L subsidy per unit, ₹40k SHG seed capital & district incubation labs.' },
  { id: 'va_2020_2', year: 2020, workspace: 'value_added', category: 'govt', title: 'Operation Greens Expanded from TOP to TOTAL (22 Crops)', source: 'MoFPI', impact: '50% transport & cold-storage subsidy during tomato, onion & fruit price crashes.' },
  { id: 'va_2019_1', year: 2019, workspace: 'value_added', category: 'private', title: 'Kinara Capital, Indifi & Lendingkart MSME Food Loans Scale', source: 'Private NBFC / Fintech', impact: '24–48 hr collateral-free working capital for D2C food inventories & machines.' },
  { id: 'va_2019_2', year: 2019, workspace: 'value_added', category: 'foods_fssai', title: 'Clean-Label Cold-Pressed Oil & Jaggery Revival', source: 'Indian Consumer Market', impact: 'Wooden ghani oils & chemical-free palm/sugarcane jaggery hit 2x–3x retail pricing.' },
  { id: 'va_2018_1', year: 2018, workspace: 'value_added', category: 'foods_fssai', title: 'FSSAI Jaivik Bharat Organic & FoSTaC Hygiene Training', source: 'fssai.gov.in', impact: 'Standardized food safety certifications raised buyer trust in micro-brands.' },
  { id: 'va_2018_2', year: 2018, workspace: 'value_added', category: 'govt', title: 'Operation Greens Initial Launch (Tomato, Onion, Potato)', source: 'MoFPI', impact: 'Targeted glut stabilization via puree, flakes, paste & dehydrated storage.' },
  { id: 'va_2017_1', year: 2017, workspace: 'value_added', category: 'govt', title: 'PMKSY Pradhan Mantri Kisan SAMPADA Yojana Launched', source: 'mofpi.gov.in', impact: 'Integrated Mega Food Parks, cold chain, packhouses & agro-processing clusters.' },
  { id: 'va_2017_2', year: 2017, workspace: 'value_added', category: 'bank', title: 'GST Rollout Simplified Inter-State Packaged Food Trade', source: 'Govt. of India', impact: 'Removed multiple state entry taxes, making national food distribution cheaper.' },
  { id: 'va_2016_1', year: 2016, workspace: 'value_added', category: 'bank', title: 'Stand-Up India Launched (₹10L–₹1 Cr for Women & SC/ST)', source: 'standupmitra.in', impact: 'Guaranteed greenfield bank loans for women founders starting new food units.' },
  { id: 'va_2016_2', year: 2016, workspace: 'value_added', category: 'bank', title: 'SIDBI SPEED Machinery Finance & UdyamMitra Portal', source: 'sidbi.in', impact: 'Faster equipment loans for spice pulverizers, dryers, oil expellers & sealers.' },
  { id: 'va_2015_1', year: 2015, workspace: 'value_added', category: 'bank', title: 'PM Mudra Yojana Launched (Shishu / Kishore / Tarun)', source: 'mudra.org.in', impact: 'Opened collateral-free startup credit for home kitchens, bakeries & SHG pickles.' },
  { id: 'va_2014_1', year: 2014, workspace: 'value_added', category: 'foods_fssai', title: 'FSSAI Licensing Made Mandatory for Micro Food Processors', source: 'foscos.fssai.gov.in', impact: 'Created uniform ₹100/yr basic registration to enter supermarkets & online platforms.' },
  { id: 'va_2013_1', year: 2013, workspace: 'value_added', category: 'govt', title: 'National Food Processing Mission State Subsidies Rollout', source: 'MoFPI / State Agencies', impact: 'Seeded early district-level pulp, flour, pickle & cold-room entrepreneurs.' },
  { id: 'va_2012_1', year: 2012, workspace: 'value_added', category: 'govt', title: 'Mega Food Park & Spice Park Cluster Era Begins', source: 'MoFPI / Spices Board', impact: 'Built shared steam sterilization, cold storage & grading hubs for Indian spices & fruits.' },
  { id: 'va_2012_2', year: 2012, workspace: 'value_added', category: 'foods_fssai', title: 'Solar Cabinet Drying & Stand-Up Zipper Pouch Adoption', source: 'CFTRI / ICAR-CIPHET', impact: 'Extended dehydrated fruit/veg powder shelf life from weeks to 12–18 months.' },
];
