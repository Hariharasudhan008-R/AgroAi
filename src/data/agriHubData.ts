export interface CentralSchemeItem {
  id: string;
  name: string;
  category: 'Income & Credit' | 'Insurance' | 'Irrigation & Energy' | 'Market & Infra' | 'Inputs & Organic' | 'Helpline';
  benefit: string;
  eligibility: string;
  detail: string;
  phone?: string;
  url: string;
  badge: string;
}

export interface StateSchemeGroup {
  state: string;
  helplineLabel: string;
  helplineNumber: string;
  portalUrl: string;
  portalName: string;
  schemes: {
    name: string;
    category: string;
    benefit: string;
    detail: string;
    url: string;
  }[];
}

export interface SeedDiseaseGuide {
  id: string;
  crop: string;
  disease: string;
  stage: 'Seed / Nursery' | 'Vegetative' | 'Flowering / Fruit' | 'Storage / Harvest';
  severity: 'Low' | 'Moderate' | 'High';
  symptoms: string;
  cause: string;
  seedTreatment: string;
  organicRemedy: string;
  chemicalOption: string;
  callExpertWhen: string;
  expertContact: string;
}

export interface SeasonChecklistTemplate {
  id: string;
  label: string;
  cropTag: string;
  steps: {
    id: string;
    dayRange: string;
    category: 'Land & Soil' | 'Sowing & Care' | 'Crop Protection' | 'Harvest & Sale';
    label: string;
    tip: string;
  }[];
}

export const CENTRAL_HELPLINES = [
  {
    name: 'Kisan Call Centre (All India)',
    number: '1800-180-1551',
    hours: '6:00 AM – 10:00 PM (All Days)',
    languages: '22+ regional languages incl. Tamil, Hindi, Telugu, Kannada, Malayalam',
    purpose: 'Free advice on pests, diseases, seeds, fertilizers, weather & schemes.',
    url: 'https://mkisan.gov.in/',
  },
  {
    name: 'PM-KISAN Helpline',
    number: '155261',
    altNumber: '011-24300606',
    hours: '24×7 Toll-Free / Office Hours',
    languages: 'Hindi & English',
    purpose: 'e-KYC status, instalment delays, Aadhaar linking & land verification.',
    url: 'https://pmkisan.gov.in/',
  },
  {
    name: 'PMFBY Crop Insurance Helpline',
    number: '14447',
    hours: '24×7 Toll-Free',
    languages: 'Regional languages via Krishi Rakshak',
    purpose: 'Report crop loss within 72 hours, claim tracking & premium queries.',
    url: 'https://pmfby.gov.in/',
  },
  {
    name: 'Soil Health Card & Lab Help',
    number: '1800-180-1551',
    hours: '6:00 AM – 10:00 PM',
    languages: 'Regional languages',
    purpose: 'Find nearest soil testing lab, download card & interpret N-P-K/pH.',
    url: 'https://soilhealth.dac.gov.in/',
  },
];

export const CENTRAL_SCHEMES: CentralSchemeItem[] = [
  {
    id: 'pm-kisan',
    name: 'PM-KISAN Samman Nidhi',
    category: 'Income & Credit',
    benefit: '₹6,000/year paid in 3 equal instalments of ₹2,000 directly to bank account.',
    eligibility: 'Eligible landholding farmer families across India.',
    detail: 'Complete e-KYC on portal or CSC centre with Aadhaar-seeded bank account.',
    phone: '155261',
    url: 'https://pmkisan.gov.in/',
    badge: '₹6,000/yr',
  },
  {
    id: 'pmfby',
    name: 'PMFBY Crop Insurance',
    category: 'Insurance',
    benefit: 'Protects crops against drought, flood, hailstorm, cyclone, pests & post-harvest loss.',
    eligibility: 'All loanee and non-loanee farmers growing notified crops.',
    detail: 'Farmer premium cap: 2% Kharif, 1.5% Rabi, 5% commercial/horticulture.',
    phone: '14447',
    url: 'https://pmfby.gov.in/',
    badge: 'Insurance',
  },
  {
    id: 'kcc',
    name: 'Kisan Credit Card (KCC)',
    category: 'Income & Credit',
    benefit: 'Short-term crop, dairy & fisheries loans up to ₹3L at effective 4% interest on prompt repayment.',
    eligibility: 'Individual farmers, tenant farmers, SHGs, dairy & fish farmers.',
    detail: 'Apply via public, cooperative, or regional rural banks or CSC.',
    url: 'https://www.myscheme.gov.in/schemes/kcc',
    badge: '4% Effective',
  },
  {
    id: 'pm-kusum',
    name: 'PM-KUSUM Solar Pump Scheme',
    category: 'Irrigation & Energy',
    benefit: 'Major subsidy (up to 60% Central + State share) for standalone solar irrigation pumps.',
    eligibility: 'Farmers, FPOs, cooperatives & water user associations.',
    detail: 'Cuts diesel/power bills permanently; surplus solar power can be sold to grid.',
    url: 'https://pmkusum.mnre.gov.in/',
    badge: 'Solar Subsidy',
  },
  {
    id: 'pmksy',
    name: 'PMKSY – Per Drop More Crop',
    category: 'Irrigation & Energy',
    benefit: '45%–55% base subsidy (higher with state top-up) for drip & sprinkler micro-irrigation.',
    eligibility: 'Small, marginal & general farmers with valid land records.',
    detail: 'Saves 40–60% water and raises yield significantly in dryland zones.',
    url: 'https://pmksy.gov.in/',
    badge: 'Drip & Sprinkler',
  },
  {
    id: 'soil-health',
    name: 'Soil Health Card Scheme',
    category: 'Inputs & Organic',
    benefit: 'Free soil lab report covering pH, EC, Organic Carbon, N-P-K & micronutrients.',
    eligibility: 'All farmers via State Agriculture Dept / KVK.',
    detail: 'Re-test every 2–3 years to prevent excessive urea/DAP spending.',
    url: 'https://soilhealth.dac.gov.in/',
    badge: 'Free Lab Test',
  },
  {
    id: 'enam',
    name: 'e-NAM Online National Mandi',
    category: 'Market & Infra',
    benefit: 'Transparent online bidding across 1,300+ mandis with direct bank settlement.',
    eligibility: 'Farmers registered with APMC / e-NAM portal.',
    detail: 'Check modal prices before transport to avoid distress selling.',
    url: 'https://www.enam.gov.in/',
    badge: 'Online Mandi',
  },
  {
    id: 'aif',
    name: 'Agri Infrastructure Fund (AIF)',
    category: 'Market & Infra',
    benefit: '3% interest subvention & credit guarantee for loans up to ₹2 Cr for warehouses & cold storage.',
    eligibility: 'Farmers, FPOs, agri-entrepreneurs, startups & cooperatives.',
    detail: 'Supports grading units, ripening chambers, solar dryers & processing hubs.',
    url: 'https://agriinfra.dac.gov.in/',
    badge: '3% Subvention',
  },
  {
    id: 'pkvy',
    name: 'Paramparagat Krishi Vikas (PKVY)',
    category: 'Inputs & Organic',
    benefit: 'Cluster-based organic farming support (~₹31,500/ha over 3 yrs) + PGS certification.',
    eligibility: 'Farmer clusters forming 20-hectare organic groups.',
    detail: 'Covers vermicompost, bio-fertilizers, packaging & organic branding.',
    url: 'https://pgsindia-ncof.gov.in/',
    badge: 'Organic Farming',
  },
  {
    id: 'smam',
    name: 'SMAM Farm Mechanization',
    category: 'Irrigation & Energy',
    benefit: '40%–50% subsidy on tractors, power tillers, rotavators, weeders & drone sprayers.',
    eligibility: 'Individual farmers, women farmers & Custom Hiring Centres.',
    detail: 'Apply online via State DBT/Agriculture portal before buying machinery.',
    url: 'https://agrimachinery.nic.in/',
    badge: 'Machinery',
  },
  {
    id: 'midh',
    name: 'MIDH Horticulture Mission',
    category: 'Inputs & Organic',
    benefit: 'Subsidy for polyhouses, shade-nets, tissue-culture banana, mango, turmeric & floriculture.',
    eligibility: 'Horticulture farmers, SHGs, FPOs & nurseries.',
    detail: 'Covers protected cultivation, packhouses & post-harvest handling.',
    url: 'https://midh.gov.in/',
    badge: 'Horticulture',
  },
  {
    id: 'rkvy',
    name: 'RKVY Raftaar Innovation',
    category: 'Market & Infra',
    benefit: 'Grants and incubation support for agri-startups, value-addition & modern farming units.',
    eligibility: 'Agripreneurs, FPOs & state-approved farm projects.',
    detail: 'Apply through recognized RKVY-Raftaar Agribusiness Incubators (R-ABIs).',
    url: 'https://rkvy.nic.in/',
    badge: 'Agri Grants',
  },
  {
    id: 'fpo-10000',
    name: '10,000 FPO Formation Scheme',
    category: 'Market & Infra',
    benefit: 'Equity grant matching up to ₹15L & credit guarantee support for Farmer Producer Organizations.',
    eligibility: 'Groups of 100–300+ farmers (smaller in hilly/tribal regions).',
    detail: 'Helps farmers buy seeds/fertilizer in bulk and sell directly to buyers.',
    url: 'https://www.sfacindia.com/',
    badge: 'FPO Support',
  },
  {
    id: 'nlm',
    name: 'National Livestock Mission (NLM)',
    category: 'Income & Credit',
    benefit: 'Up to 50% capital subsidy for goat, sheep, poultry, piggery & fodder entrepreneurship.',
    eligibility: 'Individuals, FPOs, SHGs, JLGs & Section 8 companies.',
    detail: 'Maximum subsidy caps apply by animal unit type (₹10L–₹50L).',
    url: 'https://nlm.udyamimitra.in/',
    badge: 'Livestock 50%',
  },
  {
    id: 'pmmsy',
    name: 'PM Matsya Sampada (PMMSY)',
    category: 'Income & Credit',
    benefit: '40%–60% subsidy for fish ponds, biofloc, hatcheries, ice plants & cold-chain bikes.',
    eligibility: 'Fish farmers, women groups, SC/ST beneficiaries & cooperatives.',
    detail: 'Includes insurance and modern aquaculture technology adoption.',
    url: 'https://pmmsy.dof.gov.in/',
    badge: 'Fisheries',
  },
  {
    id: 'esamriddhi',
    name: 'e-Samriddhi (MSP Pulses & Oilseeds)',
    category: 'Market & Infra',
    benefit: 'Direct MSP procurement registration for Tur, Urad, Masur, Groundnut & Soybean.',
    eligibility: 'Registered pulses and oilseeds growers via NAFED/NCCF.',
    detail: 'Ensures assured floor price straight to farmer bank account.',
    url: 'https://esamriddhi.in/',
    badge: 'MSP Assured',
  },
  {
    id: 'myscheme-agri',
    name: 'myScheme National Portal',
    category: 'Helpline',
    benefit: 'Check exact eligibility across hundreds of Central & State farming schemes in one search.',
    eligibility: 'All Indian citizens and farmers.',
    detail: 'Filter by state, land size, social category, and crop focus.',
    url: 'https://www.myscheme.gov.in/search/category/Agriculture,Rural%20&%20Environment',
    badge: 'Scheme Finder',
  },
];

export const STATE_SCHEMES: StateSchemeGroup[] = [
  {
    state: 'Tamil Nadu',
    helplineLabel: 'TN Agriculture & Uzhavan Helpline',
    helplineNumber: '1800-425-1821',
    portalName: 'Uzhavan / TN Agrisnet',
    portalUrl: 'https://www.tnagrisnet.tn.gov.in/',
    schemes: [
      {
        name: 'Uzhavan App & Subsidy Booking',
        category: 'Digital Portal',
        benefit: 'Book seeds, fertilizers, machinery rental, crop insurance & check mandi prices in Tamil.',
        detail: 'Official TN Agriculture Dept mobile service.',
        url: 'https://www.tnagrisnet.tn.gov.in/',
      },
      {
        name: 'Kalaignarin All Village Integrated Agri Dev',
        category: 'Village Development',
        benefit: 'Free coconut/fruit seedlings, micro-irrigation, borewell & farm pond support in selected panchayats.',
        detail: 'Implemented jointly with Gram Panchayat & Agri Dept.',
        url: 'https://www.tnagrisnet.tn.gov.in/',
      },
      {
        name: '100% / 75% Micro-Irrigation Subsidy',
        category: 'Drip Irrigation',
        benefit: 'Up to 100% subsidy for small/marginal farmers & 75% for others on drip/sprinkler kits.',
        detail: 'Apply via TN Horticulture / Agriculture portal (tnhorticulture).',
        url: 'https://tnhorticulture.tn.gov.in/',
      },
      {
        name: 'TN Free Farm Electricity & Kuruvai Package',
        category: 'Power & Paddy',
        benefit: 'Free agricultural power connections + seasonal Kuruvai/Samba seed & DAP subsidy packages.',
        detail: 'Check seasonal window via local Agricultural Extension Centre.',
        url: 'https://www.tnagrisnet.tn.gov.in/',
      },
    ],
  },
  {
    state: 'Karnataka',
    helplineLabel: 'Raitha Mitra Helpline',
    helplineNumber: '1800-425-3553',
    portalName: 'FRUITS / Raita Mitra',
    portalUrl: 'https://raitamitra.karnataka.gov.in/',
    schemes: [
      {
        name: 'FRUITS Farmer ID Portal',
        category: 'Unified ID',
        benefit: 'Single Farmer ID required to receive subsidies, loans & disaster relief without repeated paperwork.',
        detail: 'Link Aadhaar & RTC land record once at Raitha Samparka Kendra.',
        url: 'https://fruits.karnataka.gov.in/',
      },
      {
        name: 'Krishi Bhagya Scheme',
        category: 'Water & Polyhouse',
        benefit: 'Subsidy for farm ponds (Krishi Honda), diesel/solar pump sets, shade-nets & micro-irrigation.',
        detail: 'Designed for rain-fed dryland farmers across Karnataka.',
        url: 'https://raitamitra.karnataka.gov.in/',
      },
      {
        name: 'Raitha Siri (Millets Incentive)',
        category: 'Millets Support',
        benefit: 'Direct incentive per hectare for cultivating minor millets (Ragi, Navane, Korale, Sama).',
        detail: 'Encourages climate-resilient millet farming.',
        url: 'https://raitamitra.karnataka.gov.in/',
      },
    ],
  },
  {
    state: 'Andhra Pradesh',
    helplineLabel: 'RBK Farmer Helpline',
    helplineNumber: '155251',
    portalName: 'AP Agrisnet / RBK',
    portalUrl: 'https://apagrisnet.gov.in/',
    schemes: [
      {
        name: 'Annadata Sukhibhava / Rythu Bharosa',
        category: 'Income Support',
        benefit: 'Annual financial investment assistance combined with PM-KISAN for eligible farmer families.',
        detail: 'Verify land record via e-Crop at Rythu Seva Kendra.',
        url: 'https://apagrisnet.gov.in/',
      },
      {
        name: 'e-Crop & Zero-Interest Crop Loans',
        category: 'Credit & Verification',
        benefit: 'Digital crop booking unlocks MSP sales, crop insurance & zero-interest loan subvention.',
        detail: 'Confirm your booking every Kharif/Rabi season locally.',
        url: 'https://apagrisnet.gov.in/',
      },
    ],
  },
  {
    state: 'Telangana',
    helplineLabel: 'Telangana Agri Helpline',
    helplineNumber: '1800-425-0082',
    portalName: 'Telangana Agriculture Portal',
    portalUrl: 'https://agri.telangana.gov.in/',
    schemes: [
      {
        name: 'Rythu Bharosa (Investment Aid)',
        category: 'Income Support',
        benefit: 'Seasonal per-acre investment support transferred directly to farmers before sowing.',
        detail: 'Tracked via Dharani / Bhu Bharati land records.',
        url: 'https://agri.telangana.gov.in/',
      },
      {
        name: 'Rythu Bima Life Insurance',
        category: 'Farmer Insurance',
        benefit: '₹5 lakh insurance cover for enrolled farmers aged 18–59, premium paid by state govt.',
        detail: 'Managed through Agriculture Extension Officer (AEO).',
        url: 'https://rythubima.telangana.gov.in/',
      },
    ],
  },
  {
    state: 'Kerala',
    helplineLabel: 'Karshaka Helpline',
    helplineNumber: '1800-425-1661',
    portalName: 'AIMS Kerala Agriculture',
    portalUrl: 'https://aims.kerala.gov.in/',
    schemes: [
      {
        name: 'Subhiksha Keralam & Vegetable Mission',
        category: 'Horticulture',
        benefit: 'Subsidies for fallow land cultivation, homestead veggies, banana, tubers & polyhouses.',
        detail: 'Apply through nearest Krishi Bhavan.',
        url: 'https://aims.kerala.gov.in/',
      },
      {
        name: 'Kerala State Crop Insurance & Pension',
        category: 'Protection',
        benefit: 'State-level compensation for monsoon/wildlife crop damage plus farmer welfare pension.',
        detail: 'Register crop damage via AIMS portal with photos.',
        url: 'https://aims.kerala.gov.in/',
      },
    ],
  },
  {
    state: 'Maharashtra',
    helplineLabel: 'Maha Agri Helpline',
    helplineNumber: '1800-233-4000',
    portalName: 'MahaDBT Farmer Portal',
    portalUrl: 'https://mahadbt.maharashtra.gov.in/',
    schemes: [
      {
        name: 'Namo Shetkari Mahasanman Nidhi',
        category: 'Income Support',
        benefit: 'Additional ₹6,000/year state top-up over PM-KISAN (total ₹12,000/yr combined).',
        detail: 'Linked automatically for eligible PM-KISAN beneficiaries.',
        url: 'https://mahadbt.maharashtra.gov.in/',
      },
      {
        name: 'Magel Tyala Shettale & PoCRA',
        category: 'Farm Pond & Climate',
        benefit: 'Grants for lined farm ponds, solar pumps, drip kits & climate-resilient crops.',
        detail: 'Apply online via MahaDBT lottery system.',
        url: 'https://mahadbt.maharashtra.gov.in/',
      },
    ],
  },
  {
    state: 'Gujarat',
    helplineLabel: 'iKhedut Agri Helpline',
    helplineNumber: '079-23256117',
    portalName: 'iKhedut Gujarat Portal',
    portalUrl: 'https://ikhedut.gujarat.gov.in/',
    schemes: [
      {
        name: 'iKhedut Multi-Subsidy Portal',
        category: 'Unified Portal',
        benefit: 'One-window applications for tractors, drip irrigation, shade-nets, cattle sheds & seeds.',
        detail: 'Keep 7/12, 8A land document & bank passbook ready.',
        url: 'https://ikhedut.gujarat.gov.in/',
      },
      {
        name: 'Mukhyamantri Kisan Sahay Yojana',
        category: 'Crop Loss Aid',
        benefit: 'Zero-premium compensation for drought, excess rain or unseasonal rain loss.',
        detail: 'Covers notified Kharif crop damage tiers.',
        url: 'https://ikhedut.gujarat.gov.in/',
      },
    ],
  },
  {
    state: 'Punjab',
    helplineLabel: 'PAU Kisan Helpline',
    helplineNumber: '0161-2401960',
    portalName: 'Punjab Agri Portal',
    portalUrl: 'https://agri.punjab.gov.in/',
    schemes: [
      {
        name: 'Crop Residue & Happy Seeder Subsidy',
        category: 'Machinery',
        benefit: '50%–80% subsidy on Happy Seeders, Super SMS & balers to prevent stubble burning.',
        detail: 'Available for individual farmers and Cooperative Societies.',
        url: 'https://agri.punjab.gov.in/',
      },
      {
        name: 'DSR Paddy & Crop Diversification Support',
        category: 'Water Saving',
        benefit: 'Per-acre incentive for Direct Seeded Rice (DSR) and switching to maize/pulses.',
        detail: 'Saves groundwater and lowers transplanting labour cost.',
        url: 'https://agri.punjab.gov.in/',
      },
    ],
  },
  {
    state: 'Haryana',
    helplineLabel: 'Haryana Agri Helpline',
    helplineNumber: '1800-180-2117',
    portalName: 'Meri Fasal Mera Byora',
    portalUrl: 'https://fasal.haryana.gov.in/',
    schemes: [
      {
        name: 'Meri Fasal Mera Byora (MFMB)',
        category: 'Procurement & Aid',
        benefit: 'Mandatory seasonal registration unlocking MSP procurement, seeds, insurance & relief.',
        detail: 'Complete online each Kharif and Rabi season.',
        url: 'https://fasal.haryana.gov.in/',
      },
      {
        name: 'Bhavantar Bharpayee Yojana',
        category: 'Price Protection',
        benefit: 'Protects vegetable, fruit & millet farmers when mandi price drops below protected rate.',
        detail: 'Direct difference payout into verified bank account.',
        url: 'https://hortharyana.gov.in/',
      },
    ],
  },
  {
    state: 'Uttar Pradesh',
    helplineLabel: 'UP Kisan Call Support',
    helplineNumber: '0522-2204223',
    portalName: 'UP Agriculture Portal',
    portalUrl: 'https://agriculture.up.gov.in/',
    schemes: [
      {
        name: 'UP DBT Seed & Krishi Yantra Subsidy',
        category: 'Inputs & Machines',
        benefit: 'Subsidies on certified seeds, solar pumps, rotavators & laser land levellers.',
        detail: 'Token generation via UP Agriculture DBT portal.',
        url: 'https://agriculture.up.gov.in/',
      },
      {
        name: 'UP Sugarcane (e-Ganna) & Farm Ponds',
        category: 'Sugarcane & Water',
        benefit: 'Transparent cane slip scheduling plus pond construction grants in Bundelkhand.',
        detail: 'Verify slip calendar on e-Ganna app.',
        url: 'https://caneup.in/',
      },
    ],
  },
  {
    state: 'Rajasthan',
    helplineLabel: 'Raj Kisan Helpline',
    helplineNumber: '0141-2227089',
    portalName: 'Raj Kisan Sathi',
    portalUrl: 'https://rajkisan.rajasthan.gov.in/',
    schemes: [
      {
        name: 'Tarbandi (Farm Fencing) Subsidy',
        category: 'Crop Protection',
        benefit: 'Up to 50% subsidy (capped per farmer) for barbed wire fencing against stray animals.',
        detail: 'Apply via Jan Aadhaar on Raj Kisan Sathi portal.',
        url: 'https://rajkisan.rajasthan.gov.in/',
      },
      {
        name: 'Diggi, Farm Pond & Solar Pump Subsidy',
        category: 'Water Storage',
        benefit: 'High state subsidy for lined irrigation tanks (Diggi) & sprinkler networks.',
        detail: 'Essential for arid and canal-command regions.',
        url: 'https://rajkisan.rajasthan.gov.in/',
      },
    ],
  },
  {
    state: 'Madhya Pradesh',
    helplineLabel: 'MP Kisan Helpline',
    helplineNumber: '0755-2583313',
    portalName: 'MP Krishi Portal',
    portalUrl: 'https://mpkrishi.mp.gov.in/',
    schemes: [
      {
        name: 'Mukhyamantri Kisan Kalyan Yojana',
        category: 'Income Support',
        benefit: 'Additional ₹6,000/year state income aid alongside PM-KISAN.',
        detail: 'Total ₹12,000/year for eligible registered MP farmers.',
        url: 'https://mpkrishi.mp.gov.in/',
      },
      {
        name: 'e-Krishi Yantra Anudan',
        category: 'Machinery',
        benefit: 'Online subsidy for seed drills, power weeders, threshers & harvesters.',
        detail: 'Lottery-based transparent allotment.',
        url: 'https://farmer.mpdage.org/',
      },
    ],
  },
  {
    state: 'West Bengal',
    helplineLabel: 'Krishak Bandhu Helpline',
    helplineNumber: '1800-103-0126',
    portalName: 'Krishak Bandhu Portal',
    portalUrl: 'https://krishakbandhu.net/',
    schemes: [
      {
        name: 'Krishak Bandhu (Assured Aid & Death Cover)',
        category: 'Income & Insurance',
        benefit: '₹4,000–₹10,000/year crop support + ₹2 lakh life cover for eligible farmers.',
        detail: 'Check beneficiary status with Voter ID / Aadhaar.',
        url: 'https://krishakbandhu.net/',
      },
      {
        name: 'Bangla Shasya Bima (BSB)',
        category: 'Crop Insurance',
        benefit: 'Zero-premium state crop insurance for notified foodgrain & potato farmers.',
        detail: 'Premium fully paid by West Bengal government.',
        url: 'https://banglashasyabima.net/',
      },
    ],
  },
  {
    state: 'Bihar',
    helplineLabel: 'Bihar Krishi Helpline',
    helplineNumber: '0612-2200046',
    portalName: 'DBT Agriculture Bihar',
    portalUrl: 'https://dbtagriculture.bihar.gov.in/',
    schemes: [
      {
        name: 'Diesel Anudan & Krishi Input Subsidy',
        category: 'Relief & Diesel',
        benefit: 'Direct diesel subsidy for irrigation during deficit rain + flood/drought input relief.',
        detail: 'Keep diesel receipt & Farmer Registration ID ready.',
        url: 'https://dbtagriculture.bihar.gov.in/',
      },
      {
        name: 'Bihar Horticulture & Makhana Subsidy',
        category: 'Horticulture',
        benefit: 'Grants for Makhana, litchi, banana, honey & protected vegetable cultivation.',
        detail: 'Apply via horticulture.bihar.gov.in.',
        url: 'https://horticulture.bihar.gov.in/',
      },
    ],
  },
  {
    state: 'Odisha',
    helplineLabel: 'Ama Krushi Helpline',
    helplineNumber: '155333',
    portalName: 'GO-SUGAM Odisha',
    portalUrl: 'https://sugam.odisha.gov.in/',
    schemes: [
      {
        name: 'CM-KISAN (KALIA) Support',
        category: 'Income Support',
        benefit: 'Seasonal cultivation assistance for small/marginal farmers & landless agri-households.',
        detail: 'Includes scholarship & livelihood support modules.',
        url: 'https://cmkisan.odisha.gov.in/',
      },
      {
        name: 'Odisha Millet Mission & GO-SUGAM',
        category: 'Millets & Portal',
        benefit: 'Assured MSP procurement for Ragi/millets + online machinery/pond subsidy tracking.',
        detail: 'Apply transparently at GO-SUGAM.',
        url: 'https://sugam.odisha.gov.in/',
      },
    ],
  },
  {
    state: 'Assam',
    helplineLabel: 'Assam Kisan Helpline',
    helplineNumber: '1800-180-1551',
    portalName: 'Assam Agriculture Dept',
    portalUrl: 'https://diragri.assam.gov.in/',
    schemes: [
      {
        name: 'PM-KISAN Top-Up & Seed Distribution',
        category: 'Inputs & Credit',
        benefit: 'Free/subsidized flood-tolerant paddy seeds, power tillers & KCC camps.',
        detail: 'Coordinated via District Agriculture Office.',
        url: 'https://diragri.assam.gov.in/',
      },
      {
        name: 'Assam Agri Business & Horticulture Aid',
        category: 'Horticulture',
        benefit: 'Support for ginger, turmeric, Assam lemon, tea & organic value-chain hubs.',
        detail: 'Ideal for FPOs and youth agri-entrepreneurs.',
        url: 'https://diragri.assam.gov.in/',
      },
    ],
  },
];

export const SEED_DISEASE_GUIDES: SeedDiseaseGuide[] = [
  {
    id: 'groundnut-tikka',
    crop: 'Groundnut',
    disease: 'Tikka Leaf Spot & Collar Rot',
    stage: 'Vegetative',
    severity: 'High',
    symptoms: 'Dark brown circular spots with yellow rings on older leaves; black rotting at soil collar causing sudden wilt.',
    cause: 'Fungal pathogens (Cercospora / Aspergillus niger) thriving in humid soil & un-treated seed.',
    seedTreatment: 'Treat 1 kg seed with Trichoderma viride (4 g/kg) or Pseudomonas fluorescens before sowing.',
    organicRemedy: 'Spray 5% Neem Seed Kernel Extract (NSKE) or bio-fungicide early; ensure raised-bed drainage.',
    chemicalOption: 'If spots spread past 20% leaves, consult local Agri Officer for label-recommended fungicide dose.',
    callExpertWhen: 'Call KVK / Agri Officer if collar rot hits >10% seedlings or yellowing persists after drainage.',
    expertContact: '1800-180-1551',
  },
  {
    id: 'paddy-blast',
    crop: 'Paddy',
    disease: 'Blast Disease & Stem Borer',
    stage: 'Vegetative',
    severity: 'High',
    symptoms: 'Spindle-shaped grey-white lesions on leaves; drying central shoot ("dead heart") or white empty earheads.',
    cause: 'Magnaporthe oryzae fungus in excess urea + cool dew; yellow stem borer caterpillar inside stems.',
    seedTreatment: 'Dry seed treatment with Pseudomonas (10 g/kg) and pick certified blast-tolerant varieties.',
    organicRemedy: 'Split nitrogen doses (avoid heavy urea), install 5 pheromone traps/acre & clip seedling tips.',
    chemicalOption: 'Only if Economic Threshold Level (ETL) is crossed (5% dead hearts), get exact label dosage from officer.',
    callExpertWhen: 'Call extension agent immediately if lesions appear on panicle neck (neck blast).',
    expertContact: '1800-180-1551',
  },
  {
    id: 'tomato-blight',
    crop: 'Tomato',
    disease: 'Early/Late Blight & Leaf Curl Virus',
    stage: 'Flowering / Fruit',
    severity: 'High',
    symptoms: 'Concentric dark ring spots on lower leaves; upward curled crinkled leaves carried by whiteflies.',
    cause: 'Alternaria / Phytophthora fungus in wet nights; viral infection spread by whiteflies.',
    seedTreatment: 'Use virus-tolerant hybrids, raise seedlings under 40-mesh insect net & treat with Trichoderma.',
    organicRemedy: 'Yellow sticky traps (12/acre), remove infected lower leaves & spray neem oil (3 ml/L) under leaves.',
    chemicalOption: 'Rotate recommended contact/systemic sprays after officer confirmation; observe waiting period before harvest.',
    callExpertWhen: 'Call expert if fruit develops sunken dark patches or >15% plants curl within 2 weeks.',
    expertContact: '1800-180-1551',
  },
  {
    id: 'chilli-thrips',
    crop: 'Chilli',
    disease: 'Thrips & Mite Leaf Curl (Murda)',
    stage: 'Vegetative',
    severity: 'High',
    symptoms: 'Leaves curl upward (boat shape from thrips) or downward (mites), buds drop & pods shrink.',
    cause: 'Sucking pests multiplying fast in dry warm spells & high-urea soft foliage.',
    seedTreatment: 'Seedling root dip in Pseudomonas solution + border crop of 2 rows of maize/sorghum.',
    organicRemedy: 'Blue + yellow sticky traps, neem oil soap emulsion every 7–10 days at dusk & drip irrigation.',
    chemicalOption: 'If bud drop accelerates, ask Agri Officer for alternating acaricide/insecticide modes to prevent resistance.',
    callExpertWhen: 'Call local Horticulture Officer if flowering stops or both upward & downward curling occur.',
    expertContact: '1800-180-1551',
  },
  {
    id: 'turmeric-rot',
    crop: 'Turmeric',
    disease: 'Rhizome Rot & Leaf Blotch',
    stage: 'Vegetative',
    severity: 'High',
    symptoms: 'Tips of lower leaves turn yellow, collar becomes soft & watery, underground rhizome smells foul.',
    cause: 'Pythium fungus triggered by waterlogged clay/low beds & infected seed rhizomes.',
    seedTreatment: 'Select plump disease-free seed rhizomes; dip 30 min in Trichoderma + neem cake slurry.',
    organicRemedy: 'Always plant on 30 cm raised beds, apply neem cake (250 kg/acre) & drench Trichoderma near root zone.',
    chemicalOption: 'Uproot rotting clumps first; confirm approved drenching agent with district horticulture lab.',
    callExpertWhen: 'Call expert immediately if rot spreads patch-by-patch after heavy rain.',
    expertContact: '1800-180-1551',
  },
  {
    id: 'banana-panama',
    crop: 'Banana',
    disease: 'Panama Wilt & Sigatoka Leaf Spot',
    stage: 'Vegetative',
    severity: 'High',
    symptoms: 'Older leaves yellow from edge & hang down like a skirt; reddish-brown streak inside split pseudostem.',
    cause: 'Soil-borne Fusarium oxysporum fungus (persists years in soil); Sigatoka thrives in monsoon humidity.',
    seedTreatment: 'Always choose certified tissue-culture (TC) suckers; never reuse suckers from wilted fields.',
    organicRemedy: 'Apply Pseudomonas fluorescens + enriched FYM around basin, improve drainage & rotate with paddy/marigold.',
    chemicalOption: 'No cure for advanced Panama wilt—quarantine clump immediately and seek KVK soil drench guidance.',
    callExpertWhen: 'Mandatory KVK inspection if stem splitting reveals dark internal streaks in multiple plants.',
    expertContact: '1800-180-1551',
  },
  {
    id: 'cotton-bollworm',
    crop: 'Cotton',
    disease: 'Pink Bollworm & Whitefly',
    stage: 'Flowering / Fruit',
    severity: 'High',
    symptoms: 'Rosette-shaped flowers, tiny exit holes on bolls, stained lint & sticky honeydew on leaves.',
    cause: 'Over-extended crop duration & sucking pest flare-ups after repeated broad-spectrum sprays.',
    seedTreatment: 'Use certified seeds, treat with bio-agents & sow refuge rows around field.',
    organicRemedy: 'Pheromone traps (5/acre) at 45 days, neem-based spray & destroy leftover stalks after harvest.',
    chemicalOption: 'Spray only when trap catch crosses 8 moths/night for 3 consecutive days (verify with Agri Officer).',
    callExpertWhen: 'Call Cotton Research / KVK agent when >10% flowers look closed/rosette.',
    expertContact: '1800-180-1551',
  },
  {
    id: 'maize-faw',
    crop: 'Maize',
    disease: 'Fall Armyworm (FAW)',
    stage: 'Vegetative',
    severity: 'High',
    symptoms: 'Pinholes and ragged window-pane damage inside central whorl filled with sawdust-like frass.',
    cause: 'Spodoptera frugiperda moth larvae feeding deep inside young corn whorls.',
    seedTreatment: 'Timely uniform sowing + intercrop with cowpea/pulses to attract beneficial insects.',
    organicRemedy: 'Apply sand + lime/wood-ash pinch into whorl, spray neem oil (5 ml/L) or Bacillus thuringiensis (Bt).',
    chemicalOption: 'For severe whorl damage (>20% plants), consult officer for targeted whorl application at evening.',
    callExpertWhen: 'Call KVK immediately if young plants lose growing point within 3 weeks of emergence.',
    expertContact: '1800-180-1551',
  },
  {
    id: 'onion-purple',
    crop: 'Onion',
    disease: 'Purple Blotch & Storage Rot',
    stage: 'Storage / Harvest',
    severity: 'Moderate',
    symptoms: 'White specks turn purple-brown elongated blotches; harvested bulbs soften at neck in storage.',
    cause: 'Alternaria fungus in morning dew + harvesting before tops naturally fall or poor curing.',
    seedTreatment: 'Treat seeds with Trichoderma (4 g/kg) and maintain raised nursery beds.',
    organicRemedy: 'Drip irrigate (avoid evening overhead water), cure harvested bulbs 10–14 days in shaded airflow.',
    chemicalOption: 'Stop excess nitrogen 30 days pre-harvest; consult officer if blotches climb to flower stalks.',
    callExpertWhen: 'Call post-harvest expert if >10% stored bulbs show neck moisture or mould.',
    expertContact: '1800-180-1551',
  },
  {
    id: 'coconut-beetle',
    crop: 'Coconut',
    disease: 'Rhinoceros Beetle & Bud Rot',
    stage: 'Vegetative',
    severity: 'Moderate',
    symptoms: 'V-shaped geometric cuts on newly opened fronds; rotting smell & drooping central spindle leaf.',
    cause: 'Beetles breeding in open manure pits; Phytophthora bud rot during heavy monsoon.',
    seedTreatment: 'Select healthy mother-palm seedlings; avoid deep burying of collar in heavy soil.',
    organicRemedy: 'Place castor-cake trap pots & Metarhizium in compost pits; fill leaf axils with sand + neem cake.',
    chemicalOption: 'Clean crown carefully and consult Coconut Board / Horticulture Officer before crown treatments.',
    callExpertWhen: 'Call officer immediately if the central spear leaf pulls out easily with foul odour.',
    expertContact: '1800-180-1551',
  },
  {
    id: 'millets-smut',
    crop: 'Millets',
    disease: 'Finger Millet Blast & Grain Smut',
    stage: 'Seed / Nursery',
    severity: 'Low',
    symptoms: 'Diamond grey lesions on leaf blades/neck; blackened powdery grains in scattered earheads.',
    cause: 'Seed-borne fungus and cloudy high-humidity flowering weather.',
    seedTreatment: 'Soak/coat certified ragi/bajra seed with Pseudomonas or Trichoderma before broadcasting.',
    organicRemedy: 'Use wider row spacing for sunlight, remove smutted earheads gently in sealed bag & burn away from field.',
    chemicalOption: 'Usually managed cleanly with resistant varieties & seed treatment—ask officer if neck blast spreads.',
    callExpertWhen: 'Call KVK if >10% earheads turn chaffy/empty before grain filling.',
    expertContact: '1800-180-1551',
  },
  {
    id: 'sugarcane-redrot',
    crop: 'Sugarcane',
    disease: 'Red Rot (Cancer of Sugarcane)',
    stage: 'Vegetative',
    severity: 'High',
    symptoms: 'Third/fourth top leaves yellow; split cane shows red flesh with white cross-bands & sour alcohol smell.',
    cause: 'Infected seed setts & standing water carrying Colletotrichum spores down furrow.',
    seedTreatment: 'Use hot-water/moist-air treated certified setts from disease-free nursery only.',
    organicRemedy: 'Uproot and destroy affected clumps; avoid ratooning infected plots and rotate with paddy/pulses.',
    chemicalOption: 'Preventive sett dip only—standing red rot has no cure; replace variety next season.',
    callExpertWhen: 'Alert Cane Development Officer immediately to stop spread to neighbouring plots.',
    expertContact: '1800-180-1551',
  },
];

export const SEASON_TEMPLATES: SeasonChecklistTemplate[] = [
  {
    id: 'general',
    label: 'General Kharif / Rabi',
    cropTag: 'All Crops',
    steps: [
      { id: 'prep', dayRange: 'Day -15 to -7', category: 'Land & Soil', label: 'Deep ploughing & land levelling', tip: 'Expose soil pests to sunlight and remove perennial weeds.' },
      { id: 'soil_test', dayRange: 'Day -14', category: 'Land & Soil', label: 'Soil pH, EC & NPK testing', tip: 'Use Soil Health Card portal to avoid excess urea/DAP.' },
      { id: 'seeds', dayRange: 'Day -5', category: 'Sowing & Care', label: 'Certified seed selection & bio-treatment', tip: 'Treat seed with Trichoderma/Pseudomonas in shade.' },
      { id: 'basal', dayRange: 'Day -2', category: 'Land & Soil', label: 'Basal FYM / vermicompost / neem cake', tip: 'Enrich microbes before sowing or transplanting.' },
      { id: 'sow', dayRange: 'Day 0', category: 'Sowing & Care', label: 'Timely sowing & optimal row spacing', tip: 'Good airflow cuts fungal blight risk by half.' },
      { id: 'drip', dayRange: 'Day 7', category: 'Sowing & Care', label: 'Drip line check & first irrigation', tip: 'Irrigate early morning or dusk to save water.' },
      { id: 'weed', dayRange: 'Day 20–25', category: 'Crop Protection', label: 'First weeding & gap filling', tip: 'Remove early weeds before they steal basal nutrients.' },
      { id: 'traps', dayRange: 'Day 30', category: 'Crop Protection', label: 'Yellow/blue sticky & pheromone traps', tip: 'Track sucking pests & borers before spraying.' },
      { id: 'topdress', dayRange: 'Day 40–45', category: 'Sowing & Care', label: 'Top-dressing / micronutrient foliar spray', tip: 'Match dose to actual leaf colour & soil test.' },
      { id: 'insurance', dayRange: 'Before Cutoff', category: 'Harvest & Sale', label: 'Confirm PMFBY insurance & e-Crop booking', tip: 'Keep acknowledgement slip for 72-hr loss claims.' },
      { id: 'harvest', dayRange: 'Maturity', category: 'Harvest & Sale', label: 'Harvest at proper moisture & grade produce', tip: 'Clean grading fetches higher mandi/buyer price.' },
      { id: 'mandi', dayRange: 'Sale Day', category: 'Harvest & Sale', label: 'Compare e-NAM & local mandi modal price', tip: 'Save net profit entry in your Daily Diary.' },
    ],
  },
  {
    id: 'groundnut',
    label: 'Groundnut (Peanut)',
    cropTag: '105–120 Days',
    steps: [
      { id: 'gn_prep', dayRange: 'Day -12', category: 'Land & Soil', label: 'Fine tilth ploughing & raised beds', tip: 'Loamy well-drained soil prevents collar rot.' },
      { id: 'gn_seed', dayRange: 'Day -2', category: 'Sowing & Care', label: 'Pod shelling & Trichoderma + Rhizobium coat', tip: 'Select plump undamaged kernels only.' },
      { id: 'gn_sow', dayRange: 'Day 0', category: 'Sowing & Care', label: 'Sow at 30 × 10 cm spacing', tip: 'Ensure uniform moisture at 4–5 cm depth.' },
      { id: 'gn_gypsum', dayRange: 'Day 40–45', category: 'Land & Soil', label: 'Gypsum application & earthing up', tip: 'Critical calcium boost for filled heavy pods.' },
      { id: 'gn_tikka', dayRange: 'Day 50', category: 'Crop Protection', label: 'Check lower leaves for Tikka spot', tip: 'Spray neem/bio-fungicide early if spots appear.' },
      { id: 'gn_harvest', dayRange: 'Day 105–115', category: 'Harvest & Sale', label: 'Check inner shell blackening & dry pods', tip: 'Sun-dry to ~8% moisture before storage.' },
    ],
  },
  {
    id: 'paddy',
    label: 'Paddy (Rice)',
    cropTag: '115–140 Days',
    steps: [
      { id: 'pd_nursery', dayRange: 'Day -25', category: 'Sowing & Care', label: 'Raised nursery / mat nursery sowing', tip: 'Treat seed with Pseudomonas for blast tolerance.' },
      { id: 'pd_puddle', dayRange: 'Day -3', category: 'Land & Soil', label: 'Main field puddling & green leaf manure', tip: 'Incorporate Sesbania/Azolla for organic N.' },
      { id: 'pd_trans', dayRange: 'Day 0', category: 'Sowing & Care', label: 'Transplant 2–3 young seedlings (20×15 cm)', tip: 'Avoid deep planting to encourage more tillers.' },
      { id: 'pd_water', dayRange: 'Day 10–60', category: 'Sowing & Care', label: 'Alternate wetting & drying (AWD)', tip: 'Saves 25% water and reduces root rot.' },
      { id: 'pd_borer', dayRange: 'Day 35', category: 'Crop Protection', label: 'Inspect dead hearts & leaf folder', tip: 'Use pheromone traps & avoid heavy urea.' },
      { id: 'pd_drain', dayRange: 'Day 95–105', category: 'Harvest & Sale', label: 'Drain water 10 days before harvest', tip: 'Uniform golden ripening & easy harvesting.' },
    ],
  },
  {
    id: 'tomato',
    label: 'Tomato / Chilli',
    cropTag: '90–130 Days',
    steps: [
      { id: 'tm_net', dayRange: 'Day -25', category: 'Crop Protection', label: 'Raise seedlings under 40-mesh insect net', tip: 'Blocks whiteflies & thrips right from Day 1.' },
      { id: 'tm_mulch', dayRange: 'Day -2', category: 'Land & Soil', label: 'Raised beds + drip + silver-black mulch', tip: 'Cuts weeds, saves water & repels thrips.' },
      { id: 'tm_trans', dayRange: 'Day 0', category: 'Sowing & Care', label: 'Evening transplanting + root drench', tip: 'Less heat shock; higher survival rate.' },
      { id: 'tm_stake', dayRange: 'Day 25', category: 'Sowing & Care', label: 'Staking / trellis & side-shoot pruning', tip: 'Keeps fruits off wet soil & boosts grade.' },
      { id: 'tm_trap', dayRange: 'Day 30', category: 'Crop Protection', label: 'Sticky traps + neem spray schedule', tip: 'Check underside of leaves weekly.' },
      { id: 'tm_pick', dayRange: 'Day 65+', category: 'Harvest & Sale', label: 'Morning harvesting & crate grading', tip: 'Separate firm A-grade for top mandi rates.' },
    ],
  },
];

export const DIARY_CATEGORIES = [
  'Seeds',
  'Fertilizer',
  'Pesticides',
  'Labour',
  'Diesel / Power',
  'Irrigation',
  'Machinery',
  'Harvest Sale',
  'Govt Subsidy',
  'Other',
] as const;

export const PAYMENT_MODES = ['Cash', 'UPI', 'Bank', 'Credit'] as const;
