import { useState } from 'react';
import { Image as ImageIcon, Maximize2, Sparkles, X } from 'lucide-react';
import heroAerialImg from '../assets/images/hero_farmland_aerial_1798383971207.jpg';
import smartIrrigationImg from '../assets/images/smart_irrigation_dawn_1798383974994.jpg';
import tractorSunriseImg from '../assets/images/botanical_hero_tractor_sunrise_1798465152953.jpg';
import farmCottageImg from '../assets/images/card_my_farms_cottage_1798465154042.jpg';
import weatherSkyImg from '../assets/images/card_live_weather_sky_1798465152604.jpg';
import goldenHarvestSunsetImg from '../assets/images/kpi_roi_golden_sunset_1798465150267.jpg';
import lushPlansFieldImg from '../assets/images/kpi_saved_plans_field_1798465153961.jpg';
import turmericImg from '../assets/images/crop_turmeric_root_1798464397971.jpg';
import groundnutImg from '../assets/images/crop_groundnut_peanut_1798464333926.jpg';
import paddyImg from '../assets/images/crop_paddy_rice_1798464335407.jpg';
import bananaImg from '../assets/images/crop_banana_g9_1798464338027.jpg';
import milletsRagiImg from '../assets/images/crop_millets_ragi_1798464335319.jpg';
import tomatoFreshImg from '../assets/images/crop_tomato_fresh_1798464336722.jpg';
import polyhouseImg from '../assets/images/demo_polyhouse_farm_1798469905071.jpg';
import solarPumpImg from '../assets/images/demo_solar_pump_1798469906208.jpg';
import soilTestingImg from '../assets/images/demo_soil_testing_1798469903939.jpg';
import vermicompostImg from '../assets/images/demo_vermicompost_bed_1798469905706.jpg';
import droneSprayingImg from '../assets/images/demo_drone_spraying_1798469954387.jpg';
import hydroponicsGreensImg from '../assets/images/demo_hydroponics_greens_1798471330965.jpg';
import aquaculturePondImg from '../assets/images/demo_aquaculture_pond_1798471335563.jpg';
import spiceCardamomImg from '../assets/images/demo_spice_cardamom_1798471331079.jpg';
import onionCuringImg from '../assets/images/demo_onion_curing_1798471379610.jpg';
import sugarcaneHarvestImg from '../assets/images/demo_sugarcane_harvest_1798471353111.jpg';
import beekeepingImg from '../assets/images/demo_beekeeping_apiary_1798469904402.jpg';
import type { AppSection } from '../types';

interface BannerMeta {
  image: string;
  alt: string;
  label: string;
  caption: string;
  samples: { title: string; image: string }[];
}

const SECTION_BANNERS: Partial<Record<AppSection, BannerMeta>> = {
  hub: {
    image: heroAerialImg,
    alt: 'Aerial view of multi-crop Indian farmland plots',
    label: 'Agri Hub Example Visuals',
    caption: 'Explore soil testing, pest guides, seasonal checklists, government schemes, and farm diary logs in one place.',
    samples: [
      { title: 'Soil Testing', image: soilTestingImg },
      { title: 'Organic Compost', image: vermicompostImg },
      { title: 'Pest & Bee Care', image: beekeepingImg },
    ],
  },
  farms: {
    image: farmCottageImg,
    alt: 'Smallholder farmstead with plots and storage',
    label: 'My Farms Example Layout',
    caption: 'Organize every plot with acreage, soil type, water source, and seasonal budget ready for instant simulation.',
    samples: [
      { title: 'Paddy Block', image: paddyImg },
      { title: 'Banana Plot', image: bananaImg },
      { title: 'Field Layout', image: lushPlansFieldImg },
    ],
  },
  weather: {
    image: weatherSkyImg,
    alt: 'Monsoon clouds rising over lush green farmland',
    label: 'Live Weather Field Example',
    caption: 'Monitor rain probability, humidity, and wind advisories before irrigating, spraying, or harvesting crops.',
    samples: [
      { title: 'Spray Window', image: droneSprayingImg },
      { title: 'Drip Schedule', image: smartIrrigationImg },
      { title: 'Harvest Timing', image: goldenHarvestSunsetImg },
    ],
  },
  prices: {
    image: tomatoFreshImg,
    alt: 'Fresh graded tomatoes ready for mandi market sale',
    label: 'Market Prices Example Produce',
    caption: 'Track mandi rates across crops and states to decide the best grading, storage, and selling window.',
    samples: [
      { title: 'Turmeric Rate', image: turmericImg },
      { title: 'Onion Storage', image: onionCuringImg },
      { title: 'Groundnut Lots', image: groundnutImg },
    ],
  },
  planner: {
    image: tractorSunriseImg,
    alt: 'Tractor preparing sunlit farmland for sowing',
    label: 'Profit Simulator Example Models',
    caption: 'Estimate investment, operating cost, revenue, net profit, and ROI across Indian crops and farm ventures.',
    samples: [
      { title: 'Sugarcane Model', image: sugarcaneHarvestImg },
      { title: 'Millet Dryland', image: milletsRagiImg },
      { title: 'Spice Estate', image: spiceCardamomImg },
    ],
  },
  compare: {
    image: goldenHarvestSunsetImg,
    alt: 'Golden harvest field comparing crop yield returns',
    label: 'Compare & Forecast Visual Example',
    caption: 'Compare top crops side-by-side along with subsidy eligibility and seasonal payback timelines.',
    samples: [
      { title: 'High-Value Veg', image: polyhouseImg },
      { title: 'Aquaculture', image: aquaculturePondImg },
      { title: 'Turmeric ROI', image: turmericImg },
    ],
  },
  irrigation: {
    image: smartIrrigationImg,
    alt: 'Precision drip irrigation lines operating at dawn',
    label: 'Smart Irrigation Example Setup',
    caption: 'Pair soil moisture sensors with automated drip and solar pump schedules to cut water and power waste.',
    samples: [
      { title: 'Solar Pump', image: solarPumpImg },
      { title: 'Hydroponics', image: hydroponicsGreensImg },
      { title: 'Drip Lines', image: smartIrrigationImg },
    ],
  },
  lab: {
    image: soilTestingImg,
    alt: 'Field soil pH probe and fertility lab sampling',
    label: 'Scenario Lab Example Testing',
    caption: 'Stress-test yields, market price swings, and input costs before committing capital for the next season.',
    samples: [
      { title: 'Moisture Test', image: smartIrrigationImg },
      { title: 'Soil Health', image: vermicompostImg },
      { title: 'Market Risk', image: onionCuringImg },
    ],
  },
  calendar: {
    image: lushPlansFieldImg,
    alt: 'Green seasonal crop blocks arranged for Kharif and Rabi cycles',
    label: 'Crop Calendar Example Cycles',
    caption: 'Plan sowing, irrigation, top-dressing, and harvest windows across Kharif, Rabi, and Zaid seasons.',
    samples: [
      { title: 'Paddy Sowing', image: paddyImg },
      { title: 'Groundnut Pod', image: groundnutImg },
      { title: 'Ragi Harvest', image: milletsRagiImg },
    ],
  },
  tools: {
    image: droneSprayingImg,
    alt: 'Agricultural drone spraying lush green crop canopy',
    label: 'Farm Tools Example Operations',
    caption: 'Calculate seed rates, fertilizer NPK ratios, KCC EMI schedules, and drip sizing with field-ready precision.',
    samples: [
      { title: 'Solar Sizing', image: solarPumpImg },
      { title: 'Land Prep', image: tractorSunriseImg },
      { title: 'Polyhouse Unit', image: polyhouseImg },
    ],
  },
  reports: {
    image: onionCuringImg,
    alt: 'Properly cured red onions packed for inventory and farm reporting',
    label: 'Reports & Export Example Archive',
    caption: 'Export clean farm profit summaries, saved crop plans, and loan-ready records in CSV or JSON format.',
    samples: [
      { title: 'Harvest Audit', image: goldenHarvestSunsetImg },
      { title: 'Spice Grading', image: spiceCardamomImg },
      { title: 'Cane Output', image: sugarcaneHarvestImg },
    ],
  },
  database: {
    image: paddyImg,
    alt: 'Golden paddy rice sheaves representing saved harvest plans',
    label: 'Saved Farm Plans Example Records',
    caption: 'Review, update, and secure all your saved cloud farm plans, inquiries, and activity logs in one vault.',
    samples: [
      { title: 'Banana Plan', image: bananaImg },
      { title: 'Turmeric Plan', image: turmericImg },
      { title: 'Fish Pond Plan', image: aquaculturePondImg },
    ],
  },
  sources: {
    image: spiceCardamomImg,
    alt: 'Western Ghats cardamom and black pepper plantation',
    label: 'Trusted Agri Sources Visuals',
    caption: 'Verify research references, government agricultural portals, university advisories, and live API feeds.',
    samples: [
      { title: 'Soil Portal', image: soilTestingImg },
      { title: 'Weather Feed', image: weatherSkyImg },
      { title: 'Mandi Rates', image: tomatoFreshImg },
    ],
  },
  news: {
    image: sugarcaneHarvestImg,
    alt: 'Fresh sugarcane harvest rows at morning sunrise',
    label: 'Live Farming News Highlights',
    caption: 'Stay updated with daily Indian agricultural policy, monsoon forecasts, crop advisories, and mandi trends.',
    samples: [
      { title: 'Agri Drone Tech', image: droneSprayingImg },
      { title: 'Solar Subsidies', image: solarPumpImg },
      { title: 'Smart Green', image: hydroponicsGreensImg },
    ],
  },
  guide: {
    image: heroAerialImg,
    alt: 'AgriProfit AI complete onboarding guide for new agribusiness companies',
    label: 'How To Use — 30 Visual Guides & 3 Dubbed Videos',
    caption: 'Train farmers and company staff quickly using 30 step-by-step sample visuals and 3 full-length videos dubbed across 23 Indian languages.',
    samples: [
      { title: 'Overview Setup', image: farmCottageImg },
      { title: 'Crop Budgeting', image: paddyImg },
      { title: 'AI Voice Dub', image: polyhouseImg },
    ],
  },
  value_added: {
    image: turmericImg,
    alt: 'Indian fruits and vegetables value-added processing blueprints',
    label: 'Agri Value Added Products (Fruits & Vegetables)',
    caption: 'Turn 28 fresh Indian fruits and vegetables into powders, chips, pulps, pickles, oils & flours with 2×–6× higher margins and PMFME subsidy tips.',
    samples: [
      { title: 'Banana Chips & Flour', image: bananaImg },
      { title: 'Tomato Puree & Paste', image: tomatoFreshImg },
      { title: 'Dehydrated Onion', image: onionCuringImg },
    ],
  },
  styles: {
    image: hydroponicsGreensImg,
    alt: 'Modern vertical hydroponics leafy greens visual style',
    label: 'UI Styles Example Inspiration',
    caption: 'Preview and switch between 40 agriculture, anime, core, and modern interface styles with one tap.',
    samples: [
      { title: 'Botanical Fresh', image: lushPlansFieldImg },
      { title: 'Golden Harvest', image: goldenHarvestSunsetImg },
      { title: 'Spice Dark', image: spiceCardamomImg },
    ],
  },
  animations: {
    image: beekeepingImg,
    alt: 'Sunlit apiary field with soft ambient natural motion',
    label: 'Live Animations Example Mood',
    caption: 'Activate 30 smooth agriculture and anime ambient effects with custom speed and intensity controls.',
    samples: [
      { title: 'Monsoon Breeze', image: weatherSkyImg },
      { title: 'Solar Dawn', image: tractorSunriseImg },
      { title: 'Water Ripples', image: aquaculturePondImg },
    ],
  },
  support: {
    image: vermicompostImg,
    alt: 'Shaded organic vermicompost farm beds with farmer care',
    label: 'Support & Alerts Example Guidance',
    caption: 'Track farm alerts, submit feedback, browse demo videos, or ask our multilingual advisor for quick help.',
    samples: [
      { title: 'Soil Help', image: soilTestingImg },
      { title: 'Drip Setup', image: smartIrrigationImg },
      { title: 'Market Tips', image: tomatoFreshImg },
    ],
  },
  calculator: {
    image: tractorSunriseImg,
    alt: 'Sunlit field prepared for crop cost and yield budgeting',
    label: 'Crop Calculator Example Inputs',
    caption: 'Estimate seed quantity, NPK fertilizer bags, water demand, total cultivation cost, revenue, ROI, and breakeven rate.',
    samples: [
      { title: 'Paddy Estimate', image: paddyImg },
      { title: 'Turmeric Budget', image: turmericImg },
      { title: 'Drip Savings', image: smartIrrigationImg },
    ],
  },
  govt: {
    image: heroAerialImg,
    alt: 'Indian farmland landscape representing central and state government agriculture policies',
    label: 'Central & State Govt Agri Updates',
    caption: 'Browse archived 2020–2026 rules, terms, MSP orders, and schemes plus live auto-syncing updates from India & all states.',
    samples: [
      { title: 'PM-KUSUM Solar', image: solarPumpImg },
      { title: 'Soil Health Card', image: soilTestingImg },
      { title: 'Drone Subsidy', image: droneSprayingImg },
    ],
  },
  voices: {
    image: beekeepingImg,
    alt: 'Peaceful farm scene representing natural AI voice narration models',
    label: 'AI Voice Models Preview (5 Male + 5 Female)',
    caption: 'Pick your preferred male or female voice persona for Ask AI replies, Video AI Voice Dubbing, and Govt Update readouts.',
    samples: [
      { title: 'Video Narration', image: polyhouseImg },
      { title: 'News Briefing', image: sugarcaneHarvestImg },
      { title: 'Field Advisory', image: lushPlansFieldImg },
    ],
  },
};

const VA_SECTION_BANNERS: Partial<Record<AppSection, BannerMeta>> = {
  va_hub: {
    image: turmericImg,
    alt: 'Value-added fruit and vegetable processing hub',
    label: 'Processing Hub · Food Manufacturing Blueprints',
    caption: 'Explore step-by-step product-making workflows, drying checklists, FSSAI specs, packaging choices, and batch SOP logs.',
    samples: [
      { title: 'Turmeric Powder', image: turmericImg },
      { title: 'Banana Chips', image: bananaImg },
      { title: 'Onion Flakes', image: onionCuringImg },
    ],
  },
  va_units: {
    image: polyhouseImg,
    alt: 'Clean food-grade drying and packaging facility',
    label: 'My Processing Units · Capacity & Line Setup',
    caption: 'Track your kitchen, SHG, or micro-factory units with dryer trays, daily batch kg capacity, FSSAI stage, and machinery.',
    samples: [
      { title: 'Drying Hall', image: polyhouseImg },
      { title: 'QC Bench', image: soilTestingImg },
      { title: 'Spice Grading', image: spiceCardamomImg },
    ],
  },
  va_weather: {
    image: weatherSkyImg,
    alt: 'Ambient humidity and temperature planning for food drying rooms',
    label: 'Dryer Room & Storage Climate Advisor',
    caption: 'Check ambient temperature and relative humidity to pick solar vs. electric cabinet drying, avoid clumping, and lock shelf life.',
    samples: [
      { title: 'Onion Curing', image: onionCuringImg },
      { title: 'Solar Drying', image: goldenHarvestSunsetImg },
      { title: 'Foil Storage', image: spiceCardamomImg },
    ],
  },
  va_prices: {
    image: bananaImg,
    alt: 'Wholesale vs retail value-added finished product pricing',
    label: 'Finished Product Prices · Retail & Export Margins',
    caption: 'Compare wholesale B2B, D2C retail, and export rates for chips, powders, pulps, pickles, jams, and cold-pressed oils.',
    samples: [
      { title: 'Chips Retail', image: bananaImg },
      { title: 'Puree Rate', image: tomatoFreshImg },
      { title: 'Groundnut Bar', image: groundnutImg },
    ],
  },
  va_planner: {
    image: goldenHarvestSunsetImg,
    alt: 'Batch revenue and ROI simulator for food processing',
    label: 'Value-Added Batch Profit Simulator',
    caption: 'Model raw produce buying price, yield recovery %, drying/oil cost, pouch packaging, and retail price to lock net margin.',
    samples: [
      { title: 'Mango Pulp', image: goldenHarvestSunsetImg },
      { title: 'Moringa Pack', image: hydroponicsGreensImg },
      { title: 'Spice Blend', image: turmericImg },
    ],
  },
  va_calculator: {
    image: soilTestingImg,
    alt: 'Batch costing, packaging and break-even calculation',
    label: 'Batch Processing Cost & Yield Calculator',
    caption: 'Compute finished output kg from raw input, power/labor cost per batch, per-pack unit cost, and profitable wholesale/MRP pricing.',
    samples: [
      { title: 'Powder Yield', image: turmericImg },
      { title: 'Puree Output', image: tomatoFreshImg },
      { title: 'Chikki Margin', image: groundnutImg },
    ],
  },
  va_compare: {
    image: spiceCardamomImg,
    alt: 'Comparing finished product value jumps across fruits and vegetables',
    label: 'Compare Products & 3-Year Margin Forecast',
    caption: 'Compare 2×–6× value jump, shelf life, capex need, and 3-year PMFME-boosted payback across finished food products.',
    samples: [
      { title: 'Cardamom Oil', image: spiceCardamomImg },
      { title: 'Millet Mix', image: milletsRagiImg },
      { title: 'Honey Amla', image: beekeepingImg },
    ],
  },
  va_drying: {
    image: onionCuringImg,
    alt: 'Low-temperature dehydration and moisture log monitoring',
    label: 'Moisture, Drying & Quality Log',
    caption: 'Log tray temperatures, dehydration hours, target moisture % (< 6–8%), Brix, and pH checks for consistent export batches.',
    samples: [
      { title: 'Flake Drying', image: onionCuringImg },
      { title: 'Leafy Greens', image: hydroponicsGreensImg },
      { title: 'QC Meter', image: soilTestingImg },
    ],
  },
  va_lab: {
    image: soilTestingImg,
    alt: 'Scenario lab testing processing margins and PMFME subsidy impact',
    label: 'Scenario Lab · PMFME 35% Grant & Stress Test',
    caption: 'Stress-test raw input spikes, yield recovery drops, retail pricing, and 35% PMFME capital subsidy impact before scaling.',
    samples: [
      { title: 'QC Sample', image: soilTestingImg },
      { title: 'Cane Syrup', image: sugarcaneHarvestImg },
      { title: 'Puree Test', image: tomatoFreshImg },
    ],
  },
  va_calendar: {
    image: tomatoFreshImg,
    alt: 'Peak raw-material buying and processing schedule calendar',
    label: 'Peak Processing & Raw Procurement Calendar',
    caption: 'Schedule bulk buying when seasonal fruit & vegetable prices dip so your dryers and pulpers run at peak margin year-round.',
    samples: [
      { title: 'Tomato Peak', image: tomatoFreshImg },
      { title: 'Mango Pulp', image: goldenHarvestSunsetImg },
      { title: 'Banana Batch', image: bananaImg },
    ],
  },
  va_tools: {
    image: polyhouseImg,
    alt: 'Food technology engineering calculators for processing lines',
    label: 'Food Tech Smart Engineering Tools',
    caption: 'Size solar/electric tray dryers, pulp pasteurizers, pouch sealing throughput, Brix dilution ratios, and packaging budgets.',
    samples: [
      { title: 'Dryer Sizing', image: polyhouseImg },
      { title: 'Spice Mill', image: turmericImg },
      { title: 'Oil Line', image: groundnutImg },
    ],
  },
  va_packaging: {
    image: spiceCardamomImg,
    alt: 'Barrier foil pouches, glass jars, FSSAI labeling and zero-waste byproducts',
    label: 'Packaging, FSSAI Labels, Zero-Waste & Recipe Scaler',
    caption: 'Choose moisture-barrier pouches or UV jars, audit 8 mandatory FSSAI label items, monetize peels/seeds, and scale recipes 1–250 kg.',
    samples: [
      { title: 'Zero-Waste', image: vermicompostImg },
      { title: 'Spice Pouches', image: spiceCardamomImg },
      { title: 'Glass Honey', image: beekeepingImg },
    ],
  },
  va_reports: {
    image: onionCuringImg,
    alt: 'Batch QC records and export costing reports',
    label: 'Batch Reports, Cost Sheets & Export CSV',
    caption: 'Export clean batch production summaries, packaging budgets, FSSAI checklists, and bank-ready DPR drafts in CSV or JSON.',
    samples: [
      { title: 'Batch Audit', image: onionCuringImg },
      { title: 'Cane Output', image: sugarcaneHarvestImg },
      { title: 'Pulp Lots', image: tomatoFreshImg },
    ],
  },
  va_videos: {
    image: bananaImg,
    alt: 'Pure value-added product making video tutorials',
    label: '34 Pure Value-Added Making Videos · 23-Lang AI Dub',
    caption: 'Step-by-step factory & micro-unit videos for banana chips, moringa powder, mango pulp, pickles, VCO, nitrogen packing & PMFME.',
    samples: [
      { title: 'Chips Line', image: bananaImg },
      { title: 'Moringa Plant', image: hydroponicsGreensImg },
      { title: 'VCO Oil', image: beekeepingImg },
    ],
  },
  va_gallery: {
    image: turmericImg,
    alt: 'Visual library of finished value-added fruit and vegetable products',
    label: 'Finished Product & Processing Visual Gallery',
    caption: '18 reference visuals covering chips, powders, pulps, pickles, honey candy, cleanroom drying, QC testing, and export pouches.',
    samples: [
      { title: 'Puree Specs', image: tomatoFreshImg },
      { title: 'Turmeric Oil', image: turmericImg },
      { title: 'Chikki Mix', image: groundnutImg },
    ],
  },
  va_database: {
    image: milletsRagiImg,
    alt: 'Saved product recipes, batch logs and costing records',
    label: 'My Saved Batches & Processing Vault',
    caption: 'Store, review, and manage your saved production runs, packaging estimates, and private recipe formulas safely.',
    samples: [
      { title: 'Ragi Mix', image: milletsRagiImg },
      { title: 'Banana Flour', image: bananaImg },
      { title: 'Onion Powder', image: onionCuringImg },
    ],
  },
  va_sources: {
    image: soilTestingImg,
    alt: 'Official food processing institutes and regulatory references',
    label: 'Trusted Food-Tech, FSSAI & Export Sources',
    caption: 'Quick reference to NIFTEM, CFTRI, MoFPI PMFME, FSSAI FoSCoS, Legal Metrology, and APEDA export compliance portals.',
    samples: [
      { title: 'Food QC Lab', image: soilTestingImg },
      { title: 'Spice Spec', image: spiceCardamomImg },
      { title: 'Packing Std', image: polyhouseImg },
    ],
  },
  va_news: {
    image: goldenHarvestSunsetImg,
    alt: 'Food processing industry, cold-chain and export headlines',
    label: 'Food Processing, Packaging & Export News',
    caption: 'Live industry headlines filtered strictly for PMFME subsidies, FSSAI rules, dehydration tech, cold storage, and export demand.',
    samples: [
      { title: 'Export Pulp', image: goldenHarvestSunsetImg },
      { title: 'Packaging Tech', image: polyhouseImg },
      { title: 'Dry Powder', image: onionCuringImg },
    ],
  },
  va_govt: {
    image: beekeepingImg,
    alt: 'Government food processing subsidy schemes and FSSAI compliance archive',
    label: 'FSSAI, PMFME, Legal Metrology & APEDA Rules (2020–2026)',
    caption: 'Browse archived 2020–2026 manufacturing rules, 35% PMFME grants, packaging mandates, and export standards with AI voice readout.',
    samples: [
      { title: 'FSSAI Label', image: spiceCardamomImg },
      { title: 'Honey Safety', image: beekeepingImg },
      { title: 'Export Spec', image: turmericImg },
    ],
  },
  va_guide: {
    image: hydroponicsGreensImg,
    alt: '10-step blueprint to manufacture value-added food products',
    label: '10-Step Value-Added Making Blueprint',
    caption: 'Follow our interactive checklist from produce grading and blanching to barrier packing, FSSAI labeling, zero-waste & export sales.',
    samples: [
      { title: 'Prep & Wash', image: hydroponicsGreensImg },
      { title: 'Dehydration', image: onionCuringImg },
      { title: 'Zero-Waste', image: vermicompostImg },
    ],
  },
};

export function SectionShowcaseBanner({
  section,
  onAskAi,
}: {
  section: AppSection;
  onAskAi?: (prompt: string) => void;
}) {
  const [preview, setPreview] = useState<{ src: string; title: string } | null>(null);
  const meta = VA_SECTION_BANNERS[section] ?? SECTION_BANNERS[section];
  if (!meta) return null;

  return (
    <>
      <div className="glass-panel mb-6 overflow-hidden rounded-2xl p-3.5 sm:p-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
          {/* Primary Hero Example Image */}
          <button
            type="button"
            onClick={() => setPreview({ src: meta.image, title: meta.label })}
            className="group relative aspect-[16/9] w-full shrink-0 cursor-pointer overflow-hidden rounded-xl bg-slate-950 lg:h-36 lg:w-64"
          >
            <img
              src={meta.image}
              alt={meta.alt}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            />
            <span className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />
            <span className="absolute bottom-2 left-2.5 inline-flex items-center gap-1 rounded-full bg-slate-950/75 px-2 py-0.5 text-[10px] font-semibold text-emerald-200 backdrop-blur-sm">
              <ImageIcon className="h-3 w-3" />
              Example Preview
            </span>
            <span className="absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-lg bg-slate-950/60 text-white opacity-0 backdrop-blur-sm transition group-hover:opacity-100">
              <Maximize2 className="h-3.5 w-3.5" />
            </span>
          </button>

          {/* Description + 3 Example Thumbnail Chips */}
          <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-[#34D399]">
                  <Sparkles className="h-3 w-3" />
                  {meta.label}
                </p>
                <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-600 dark:text-slate-300 sm:text-sm">
                  {meta.caption}
                </p>
              </div>
              {onAskAi && (
                <button
                  type="button"
                  onClick={() =>
                    onAskAi(
                      `Explain "${meta.label}" (${meta.caption}) and tell me how to use it best for my farm/business.`,
                    )
                  }
                  className="glass-ai-btn glass-sheen inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-[11px] font-semibold"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Ask AI
                </button>
              )}
            </div>

            <div className="grid grid-cols-3 gap-2 sm:flex sm:flex-wrap sm:gap-2.5">
              {meta.samples.map((sample) => (
                <button
                  key={sample.title}
                  type="button"
                  onClick={() => setPreview({ src: sample.image, title: sample.title })}
                  className="glass-sub group flex cursor-pointer items-center gap-2 rounded-xl p-1.5 pr-2.5 text-left transition hover:bg-white/60 dark:hover:bg-white/10"
                >
                  <img
                    src={sample.image}
                    alt={sample.title}
                    referrerPolicy="no-referrer"
                    className="h-8 w-8 shrink-0 rounded-lg object-cover transition group-hover:scale-105"
                  />
                  <span className="truncate text-[11px] font-semibold text-[#10241B] dark:text-slate-100">
                    {sample.title}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Lightbox Modal for Enlarged Example Photo */}
      {preview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setPreview(null)}
        >
          <div
            className="glass-panel-strong w-full max-w-3xl overflow-hidden rounded-2xl border border-white/20 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#10241B]/10 px-5 py-3.5 dark:border-white/10">
              <p className="font-display text-base font-bold text-[#10241B] dark:text-white">
                {preview.title}
              </p>
              <button
                type="button"
                onClick={() => setPreview(null)}
                aria-label="Close example preview"
                className="glass-sub cursor-pointer rounded-lg p-1.5 text-slate-600 hover:text-[#10241B] dark:text-slate-300 dark:hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="max-h-[72vh] w-full overflow-hidden bg-slate-950">
              <img
                src={preview.src}
                alt={preview.title}
                referrerPolicy="no-referrer"
                className="mx-auto max-h-[72vh] w-full object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
