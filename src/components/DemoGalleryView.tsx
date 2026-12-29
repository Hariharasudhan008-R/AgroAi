import { useMemo, useState } from 'react';
import {
  Download,
  Images,
  Lock,
  Maximize2,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { downloadImageFile } from '../lib/mediaDownload';
import { isFeatureBlocked } from '../lib/subscriptionConfig';
import heroAerialImg from '../assets/images/hero_farmland_aerial_1798383971207.jpg';
import smartIrrigationImg from '../assets/images/smart_irrigation_dawn_1798383974994.jpg';
import turmericImg from '../assets/images/crop_turmeric_root_1798464397971.jpg';
import groundnutImg from '../assets/images/crop_groundnut_peanut_1798464333926.jpg';
import paddyImg from '../assets/images/crop_paddy_rice_1798464335407.jpg';
import bananaImg from '../assets/images/crop_banana_g9_1798464338027.jpg';
import tractorSunriseImg from '../assets/images/botanical_hero_tractor_sunrise_1798465152953.jpg';
import farmCottageImg from '../assets/images/card_my_farms_cottage_1798465154042.jpg';
import milletsRagiImg from '../assets/images/crop_millets_ragi_1798464335319.jpg';
import tomatoFreshImg from '../assets/images/crop_tomato_fresh_1798464336722.jpg';
import polyhouseImg from '../assets/images/demo_polyhouse_farm_1798469905071.jpg';
import solarPumpImg from '../assets/images/demo_solar_pump_1798469906208.jpg';
import beekeepingImg from '../assets/images/demo_beekeeping_apiary_1798469904402.jpg';
import soilTestingImg from '../assets/images/demo_soil_testing_1798469903939.jpg';
import vermicompostImg from '../assets/images/demo_vermicompost_bed_1798469905706.jpg';
import dairyFarmImg from '../assets/images/demo_dairy_farm_1798469905563.jpg';
import droneSprayingImg from '../assets/images/demo_drone_spraying_1798469954387.jpg';
import mushroomUnitImg from '../assets/images/demo_mushroom_unit_1798469955007.jpg';
import sugarcaneHarvestImg from '../assets/images/demo_sugarcane_harvest_1798471353111.jpg';
import cottonBollsImg from '../assets/images/demo_cotton_bolls_1798471333179.jpg';
import onionCuringImg from '../assets/images/demo_onion_curing_1798471379610.jpg';
import hydroponicsGreensImg from '../assets/images/demo_hydroponics_greens_1798471330965.jpg';
import aquaculturePondImg from '../assets/images/demo_aquaculture_pond_1798471335563.jpg';
import spiceCardamomImg from '../assets/images/demo_spice_cardamom_1798471331079.jpg';
import weatherSkyImg from '../assets/images/card_live_weather_sky_1798465152604.jpg';
import goldenHarvestSunsetImg from '../assets/images/kpi_roi_golden_sunset_1798465150267.jpg';
import lushPlansFieldImg from '../assets/images/kpi_saved_plans_field_1798465153961.jpg';
import { useI18n } from '../lib/i18n';
import { IMAGE_CATEGORIES } from '../lib/mediaUtils';
import { ALL_REGIONAL_EXTRA_IMAGES, IMAGE_LEVEL_BY_ID } from '../data/demoGalleryExtra';
import type { DemoMediaItem } from '../types';

const CROP_ROTATION_DIAGRAM_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="800" height="600">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#0a281e"/>
          <stop offset="55%" stop-color="#0f3d2e"/>
          <stop offset="100%" stop-color="#173828"/>
        </linearGradient>
      </defs>
      <rect width="800" height="600" fill="url(#bg)"/>
      <text x="400" y="64" fill="#d1fae5" font-family="sans-serif" font-size="28" font-weight="700" text-anchor="middle">India 3-Season Crop Rotation Blueprint</text>
      <text x="400" y="96" fill="#6ee7b7" font-family="sans-serif" font-size="16" text-anchor="middle">Balanced Soil Nitrogen · Lower Pest Risk · Year-Round Income</text>
      <rect x="60" y="150" width="210" height="310" rx="22" fill="#065f46" stroke="#34d399" stroke-width="2"/>
      <text x="165" y="198" fill="#a7f3d0" font-family="sans-serif" font-size="22" font-weight="700" text-anchor="middle">1. Kharif</text>
      <text x="165" y="228" fill="#ecfdf5" font-family="sans-serif" font-size="14" text-anchor="middle">Jun – Oct (Monsoon)</text>
      <text x="165" y="280" fill="#ffffff" font-family="sans-serif" font-size="15" text-anchor="middle">• Paddy / Basmati Rice</text>
      <text x="165" y="314" fill="#ffffff" font-family="sans-serif" font-size="15" text-anchor="middle">• Cotton &amp; Soybean</text>
      <text x="165" y="348" fill="#ffffff" font-family="sans-serif" font-size="15" text-anchor="middle">• Maize &amp; Groundnut</text>
      <text x="165" y="410" fill="#fde68a" font-family="sans-serif" font-size="13" text-anchor="middle">Focus: Rainfed harvest</text>
      <rect x="295" y="150" width="210" height="310" rx="22" fill="#78350f" stroke="#fbbf24" stroke-width="2"/>
      <text x="400" y="198" fill="#fde68a" font-family="sans-serif" font-size="22" font-weight="700" text-anchor="middle">2. Rabi</text>
      <text x="400" y="228" fill="#fffbeb" font-family="sans-serif" font-size="14" text-anchor="middle">Nov – Mar (Winter)</text>
      <text x="400" y="280" fill="#ffffff" font-family="sans-serif" font-size="15" text-anchor="middle">• Wheat &amp; Mustard</text>
      <text x="400" y="314" fill="#ffffff" font-family="sans-serif" font-size="15" text-anchor="middle">• Chickpea (Chana)</text>
      <text x="400" y="348" fill="#ffffff" font-family="sans-serif" font-size="15" text-anchor="middle">• Red Onion &amp; Garlic</text>
      <text x="400" y="410" fill="#a7f3d0" font-family="sans-serif" font-size="13" text-anchor="middle">Focus: Nitrogen fixing</text>
      <rect x="530" y="150" width="210" height="310" rx="22" fill="#0e7490" stroke="#67e8f9" stroke-width="2"/>
      <text x="635" y="198" fill="#cffafe" font-family="sans-serif" font-size="22" font-weight="700" text-anchor="middle">3. Zaid</text>
      <text x="635" y="228" fill="#ecfeff" font-family="sans-serif" font-size="14" text-anchor="middle">Mar – Jun (Summer)</text>
      <text x="635" y="280" fill="#ffffff" font-family="sans-serif" font-size="15" text-anchor="middle">• Watermelon &amp; Muskmelon</text>
      <text x="635" y="314" fill="#ffffff" font-family="sans-serif" font-size="15" text-anchor="middle">• Green Gram (Moong)</text>
      <text x="635" y="348" fill="#ffffff" font-family="sans-serif" font-size="15" text-anchor="middle">• Cucumber &amp; Fodder</text>
      <text x="635" y="410" fill="#fde68a" font-family="sans-serif" font-size="13" text-anchor="middle">Focus: Drip &amp; fast cash</text>
      <text x="400" y="528" fill="#a7f3d0" font-family="sans-serif" font-size="15" font-weight="600" text-anchor="middle">AgriProfit AI · Seasonal Planning Guide for Indian Farmers</text>
    </svg>`,
  );

interface DemoGalleryViewProps {
  items: DemoMediaItem[];
}

const STARTER_IMAGES: DemoMediaItem[] = [
  {
    id: 'starter_turmeric_aerial',
    kind: 'image',
    title: 'Sample: High-Yield Crop Row Layout',
    category: 'Crops',
    description: 'Aerial view of structured multi-row Indian crop beds designed for sunlight exposure and airflow.',
    mediaUrl: heroAerialImg,
    thumbnailUrl: '',
    featured: true,
    active: true,
  },
  {
    id: 'starter_drip_dawn',
    kind: 'image',
    title: 'Sample: Precision Drip Irrigation Setup',
    category: 'Irrigation',
    description: 'Early-morning micro-irrigation laterals reducing evaporation and targeting root zones directly.',
    mediaUrl: smartIrrigationImg,
    thumbnailUrl: '',
    featured: true,
    active: true,
  },
  {
    id: 'starter_turmeric_harvest',
    kind: 'image',
    title: 'Sample: High-Curcumin Turmeric Harvest',
    category: 'Harvest',
    description: 'Freshly dug turmeric rhizomes ready for grading, boiling, and sun-curing before mandi sale.',
    mediaUrl: turmericImg,
    thumbnailUrl: '',
    featured: false,
    active: true,
  },
  {
    id: 'starter_groundnut_pods',
    kind: 'image',
    title: 'Sample: Oilseed Groundnut Grading',
    category: 'Harvest',
    description: 'Uniformly dried groundnut pods showing clean shell quality ideal for oil-mill and seed buyers.',
    mediaUrl: groundnutImg,
    thumbnailUrl: '',
    featured: false,
    active: true,
  },
  {
    id: 'starter_paddy_sri',
    kind: 'image',
    title: 'Sample: SRI Method Paddy Grain',
    category: 'Crops',
    description: 'Golden paddy sheaves cultivated with wider spacing to boost tillering and cut water use.',
    mediaUrl: paddyImg,
    thumbnailUrl: '',
    featured: false,
    active: true,
  },
  {
    id: 'starter_banana_g9',
    kind: 'image',
    title: 'Sample: G9 Tissue Culture Banana',
    category: 'Crops',
    description: 'Uniform bunches from drip-fed tissue culture banana suited for wholesale and retail supply.',
    mediaUrl: bananaImg,
    thumbnailUrl: '',
    featured: false,
    active: true,
  },
  {
    id: 'starter_tractor_soil',
    kind: 'image',
    title: 'Sample: Kharif Land Preparation',
    category: 'Soil',
    description: 'Morning tractor tillage preparing well-aerated loamy seedbeds prior to monsoon sowing.',
    mediaUrl: tractorSunriseImg,
    thumbnailUrl: '',
    featured: false,
    active: true,
  },
  {
    id: 'starter_farm_setup',
    kind: 'image',
    title: 'Sample: Smallholder Farm & Storage Unit',
    category: 'Farm Setup',
    description: 'Compact farmstead layout pairing crop plots with shaded storage and input management space.',
    mediaUrl: farmCottageImg,
    thumbnailUrl: '',
    featured: false,
    active: true,
  },
  // +10 Newly Added Demo Images (18 Total Unique Photos)
  {
    id: 'starter_polyhouse_greenhouse',
    kind: 'image',
    title: 'Sample: Protected Polyhouse Vegetables',
    category: 'Farm Setup',
    description: 'Tomato and capsicum grown inside a clean drip-irrigated mesh polyhouse for year-round quality.',
    mediaUrl: polyhouseImg,
    thumbnailUrl: '',
    featured: true,
    active: true,
  },
  {
    id: 'starter_solar_pump_irrigation',
    kind: 'image',
    title: 'Sample: Solar Powered Water Pump',
    category: 'Irrigation',
    description: 'Zero-diesel solar pump feeding clean water directly into farm irrigation channels under PM-KUSUM.',
    mediaUrl: solarPumpImg,
    thumbnailUrl: '',
    featured: true,
    active: true,
  },
  {
    id: 'starter_beekeeping_mustard',
    kind: 'image',
    title: 'Sample: Honey Bee Apiary & Mustard Pollination',
    category: 'Farm Setup',
    description: 'Wooden bee hive boxes lining blooming mustard fields to earn extra honey revenue and boost seed set.',
    mediaUrl: beekeepingImg,
    thumbnailUrl: '',
    featured: false,
    active: true,
  },
  {
    id: 'starter_soil_ph_testing',
    kind: 'image',
    title: 'Sample: Field Soil pH & Fertility Testing',
    category: 'Soil',
    description: 'Simple field soil sampling paired with a digital pH probe before balanced fertilizer planning.',
    mediaUrl: soilTestingImg,
    thumbnailUrl: '',
    featured: true,
    active: true,
  },
  {
    id: 'starter_vermicompost_beds',
    kind: 'image',
    title: 'Sample: Raised Organic Vermicompost Beds',
    category: 'Soil',
    description: 'Shaded vermibeds converting farm crop residue into nutrient-rich humus for healthy root growth.',
    mediaUrl: vermicompostImg,
    thumbnailUrl: '',
    featured: false,
    active: true,
  },
  {
    id: 'starter_dairy_cattle_shed',
    kind: 'image',
    title: 'Sample: Clean Smallholder Dairy Farm Shed',
    category: 'Farm Setup',
    description: 'Well-ventilated dairy housing with green fodder troughs supporting steady monthly cash flow.',
    mediaUrl: dairyFarmImg,
    thumbnailUrl: '',
    featured: false,
    active: true,
  },
  {
    id: 'starter_kisan_drone_spray',
    kind: 'image',
    title: 'Sample: Kisan Drone Foliar Spraying',
    category: 'Irrigation',
    description: 'Precision aerial mist spraying over lush paddy fields saving water, time, and labour costs.',
    mediaUrl: droneSprayingImg,
    thumbnailUrl: '',
    featured: true,
    active: true,
  },
  {
    id: 'starter_oyster_mushroom',
    kind: 'image',
    title: 'Sample: Indoor Oyster Mushroom Unit',
    category: 'Farm Setup',
    description: 'Vertical hanging substrate bags maximizing fresh mushroom yield inside a compact village room.',
    mediaUrl: mushroomUnitImg,
    thumbnailUrl: '',
    featured: false,
    active: true,
  },
  {
    id: 'starter_millets_ragi',
    kind: 'image',
    title: 'Sample: Drought-Resilient Ragi & Millets',
    category: 'Crops',
    description: 'Hardy finger millet harvest well-suited for rainfed drylands and health-food wholesale buyers.',
    mediaUrl: milletsRagiImg,
    thumbnailUrl: '',
    featured: false,
    active: true,
  },
  {
    id: 'starter_fresh_tomato_harvest',
    kind: 'image',
    title: 'Sample: Graded Fresh Tomato Harvest',
    category: 'Harvest',
    description: 'Firm, ripe field-graded tomatoes packed for mandi auctions and direct farm-gate buyers.',
    mediaUrl: tomatoFreshImg,
    thumbnailUrl: '',
    featured: false,
    active: true,
  },
  // +10 Extra Demo Images (28 Total Unique Visuals)
  {
    id: 'starter_sugarcane_golden',
    kind: 'image',
    title: 'Sample: Tall Drip-Fed Sugarcane Plot',
    category: 'Crops',
    description: 'Healthy sugarcane rows inspected at sunrise demonstrating wide spacing for aeration and cane weight.',
    mediaUrl: sugarcaneHarvestImg,
    thumbnailUrl: '',
    featured: true,
    active: true,
  },
  {
    id: 'starter_cotton_blacksoil',
    kind: 'image',
    title: 'Sample: White Cotton Bolls on Black Soil',
    category: 'Crops',
    description: 'Clean open cotton bolls thriving in moisture-retentive Deccan and Gujarat black cotton soil.',
    mediaUrl: cottonBollsImg,
    thumbnailUrl: '',
    featured: false,
    active: true,
  },
  {
    id: 'starter_onion_curing_shed',
    kind: 'image',
    title: 'Sample: Ventilated Red Onion Storage Shed',
    category: 'Harvest',
    description: 'Properly cured Nashik red onions stacked in airy bamboo crates to reduce spoilage before mandi sale.',
    mediaUrl: onionCuringImg,
    thumbnailUrl: '',
    featured: true,
    active: true,
  },
  {
    id: 'starter_hydroponics_nft',
    kind: 'image',
    title: 'Sample: Vertical Hydroponics Leafy Greens',
    category: 'Farm Setup',
    description: 'Soilless vertical NFT channels producing crisp lettuce and herbs with up to 85% less water.',
    mediaUrl: hydroponicsGreensImg,
    thumbnailUrl: '',
    featured: true,
    active: true,
  },
  {
    id: 'starter_aquaculture_solar',
    kind: 'image',
    title: 'Sample: Solar-Aerated Freshwater Fish Ponds',
    category: 'Irrigation',
    description: 'Structured freshwater aquaculture ponds using solar paddle aerators surrounded by coconut palms.',
    mediaUrl: aquaculturePondImg,
    thumbnailUrl: '',
    featured: true,
    active: true,
  },
  {
    id: 'starter_spice_cardamom_pepper',
    kind: 'image',
    title: 'Sample: Western Ghats Cardamom & Black Pepper',
    category: 'Crops',
    description: 'Shade-grown multi-tier spice plantation combining cardamom clumps with climbing black pepper vines.',
    mediaUrl: spiceCardamomImg,
    thumbnailUrl: '',
    featured: false,
    active: true,
  },
  {
    id: 'starter_monsoon_sky_watch',
    kind: 'image',
    title: 'Sample: Monsoon Sky & Field Weather Watch',
    category: 'Irrigation',
    description: 'Tracking approaching rain clouds to schedule irrigation stops and protect newly applied fertilizer.',
    mediaUrl: weatherSkyImg,
    thumbnailUrl: '',
    featured: false,
    active: true,
  },
  {
    id: 'starter_golden_harvest_roi',
    kind: 'image',
    title: 'Sample: Golden-Hour Grain Harvest Field',
    category: 'Harvest',
    description: 'Peak-maturity field harvest timed for low grain moisture and higher wholesale mandi procurement rates.',
    mediaUrl: goldenHarvestSunsetImg,
    thumbnailUrl: '',
    featured: false,
    active: true,
  },
  {
    id: 'starter_lush_plot_layout',
    kind: 'image',
    title: 'Sample: Planned Green Crop Block Layout',
    category: 'Soil',
    description: 'Healthy crop block demonstrating uniform soil moisture distribution and weed-free bunds.',
    mediaUrl: lushPlansFieldImg,
    thumbnailUrl: '',
    featured: false,
    active: true,
  },
  {
    id: 'starter_crop_rotation_chart',
    kind: 'image',
    title: 'Sample: India Kharif–Rabi–Zaid Rotation Blueprint',
    category: 'Soil',
    description: 'Visual seasonal crop-rotation plan balancing soil nitrogen, pest breaks, and year-round cash flow.',
    mediaUrl: CROP_ROTATION_DIAGRAM_SVG,
    thumbnailUrl: '',
    featured: true,
    active: true,
  },
];

export function DemoGalleryView({ items }: DemoGalleryViewProps) {
  const { t } = useI18n();
  const [category, setCategory] = useState<string>('All');
  const [search, setSearch] = useState('');
  const [visibleCount, setVisibleCount] = useState(12);
  const [lightbox, setLightbox] = useState<DemoMediaItem | null>(null);

  const cloudImages = useMemo(() => items.filter((item) => item.kind === 'image'), [items]);
  const displaySource = useMemo(() => {
    const base =
      cloudImages.length >= 65
        ? cloudImages
        : [
            ...cloudImages,
            ...STARTER_IMAGES.filter((s) => !cloudImages.some((c) => c.id === s.id)),
          ];
    const seen = new Set(base.map((c) => c.id));
    return [...base, ...ALL_REGIONAL_EXTRA_IMAGES.filter((img) => !seen.has(img.id))];
  }, [cloudImages]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return displaySource.filter((img) => {
      if (category === 'Tamil') {
        if (!/[\u0B80-\u0BFF]/.test(`${img.title} ${img.description}`)) return false;
      } else if (category === 'Malayalam') {
        if (!/[\u0D00-\u0D7F]/.test(`${img.title} ${img.description}`)) return false;
      } else if (category !== 'All' && img.category !== category) {
        return false;
      }
      if (q && !`${img.title} ${img.category} ${img.description}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [displaySource, category, search]);

  return (
    <section className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#10241B] dark:text-white md:text-3xl">
            {t.galleryTitle}
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
            {t.gallerySubtitle}
          </p>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="glass-panel flex flex-col gap-3 rounded-2xl p-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {['All', 'Tamil', 'Malayalam', ...IMAGE_CATEGORIES].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setCategory(cat);
                setVisibleCount(12);
              }}
              className={`cursor-pointer whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                category === cat
                  ? 'bg-[#10241B] text-white dark:bg-[#34D399] dark:text-[#060E0B]'
                  : 'glass-sub text-slate-700 hover:bg-white/60 dark:text-slate-200 dark:hover:bg-white/10'
              }`}
            >
              {cat === 'Tamil' ? 'தமிழ்' : cat === 'Malayalam' ? 'മലയാളം' : cat}
            </button>
          ))}
        </div>

        <label className="glass-sub flex h-10 w-full items-center gap-2 rounded-xl px-3 md:w-64">
          <Search className="h-4 w-4 shrink-0 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setVisibleCount(12);
            }}
            placeholder="Search demo images..."
            className="w-full bg-transparent text-xs text-[#10241B] placeholder:text-slate-400 focus:outline-none dark:text-white"
          />
        </label>
      </div>

      {/* Image Gallery Grid */}
      {filtered.length === 0 ? (
        <div className="glass-panel flex flex-col items-center justify-center gap-3 rounded-2xl p-12 text-center">
          <div className="glass-sub flex h-14 w-14 items-center justify-center rounded-2xl text-emerald-700 dark:text-[#34D399]">
            <Images className="h-6 w-6" />
          </div>
          <h2 className="font-display text-lg font-bold text-[#10241B] dark:text-white">
            No matching images found
          </h2>
          <p className="max-w-md text-xs text-slate-600 dark:text-slate-300">
            Try switching categories or clearing your search filter.
          </p>
        </div>
      ) : (
        <>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.slice(0, visibleCount).map((img) => (
            <article
              key={img.id}
              className="glass-panel cv-card glass-hover group flex flex-col overflow-hidden rounded-2xl"
            >
              <button
                type="button"
                onClick={() => setLightbox(img)}
                className="relative aspect-[4/3] w-full cursor-pointer overflow-hidden bg-slate-900"
              >
                <img
                  src={img.mediaUrl}
                  alt={img.title}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
                <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-lg bg-slate-950/60 text-white opacity-0 backdrop-blur-sm transition group-hover:opacity-100">
                  <Maximize2 className="h-4 w-4" />
                </span>
                {img.featured && (
                  <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-amber-500/90 px-2.5 py-0.5 text-[10px] font-bold text-slate-950">
                    <Sparkles className="h-3 w-3" />
                    Featured
                  </span>
                )}
              </button>
              <div className="p-5">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="glass-sub inline-block rounded-lg px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-700 dark:text-[#34D399]">
                    {img.category}
                  </span>
                  {IMAGE_LEVEL_BY_ID[img.id] && (
                    <span className="rounded-lg bg-slate-900/8 px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-700 dark:bg-white/10 dark:text-slate-200">
                      {IMAGE_LEVEL_BY_ID[img.id]}
                    </span>
                  )}
                </div>
                <h2 className="mt-2 font-display text-base font-bold text-[#10241B] dark:text-white">
                  {img.title}
                </h2>
                {img.description && (
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {img.description}
                  </p>
                )}
                <div className="mt-3 flex items-center justify-end gap-2 border-t border-[#10241B]/10 pt-2.5 dark:border-white/10">
                  <button
                    type="button"
                    disabled={isFeatureBlocked('dubbed_video_download', 'farms')}
                    onClick={() => void downloadImageFile(img.mediaUrl, img.title)}
                    className={`glass-sub inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition ${
                      isFeatureBlocked('dubbed_video_download', 'farms')
                        ? 'cursor-not-allowed text-amber-800 opacity-75 dark:text-[#F6D38A]'
                        : 'cursor-pointer text-emerald-700 hover:bg-emerald-500/15 dark:text-[#34D399]'
                    }`}
                  >
                    {isFeatureBlocked('dubbed_video_download', 'farms') ? (
                      <Lock className="h-3.5 w-3.5" />
                    ) : (
                      <Download className="h-3.5 w-3.5" />
                    )}
                    {isFeatureBlocked('dubbed_video_download', 'farms') ? 'Download (Premium)' : 'Save Image'}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
        {visibleCount < filtered.length && (
          <div className="flex justify-center pt-2">
            <button
              type="button"
              onClick={() => setVisibleCount((prev) => prev + 12)}
              className="glass-panel glass-sheen cursor-pointer rounded-xl px-5 py-2.5 text-xs font-bold text-[#10241B] transition hover:-translate-y-0.5 dark:text-white"
            >
              Load More Images ({filtered.length - visibleCount} remaining)
            </button>
          </div>
        )}
        </>
      )}

      {/* Fullscreen Lightbox Modal */}
      {lightbox && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightbox(null)}
        >
          <div
            className="glass-panel-strong w-full max-w-4xl overflow-hidden rounded-2xl shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#10241B]/10 px-5 py-4 dark:border-white/10">
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-[#34D399]">
                  {lightbox.category}
                </p>
                <h3 className="font-display text-lg font-bold text-[#10241B] dark:text-white">
                  {lightbox.title}
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={isFeatureBlocked('dubbed_video_download', 'farms')}
                  onClick={() => void downloadImageFile(lightbox.mediaUrl, lightbox.title)}
                  className={`glass-sheen inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold ${
                    isFeatureBlocked('dubbed_video_download', 'farms')
                      ? 'cursor-not-allowed border border-amber-500/35 bg-amber-500/15 text-amber-800 opacity-85 dark:text-[#F6D38A]'
                      : 'cursor-pointer bg-emerald-700 text-white dark:bg-[#34D399] dark:text-[#060E0B]'
                  }`}
                >
                  {isFeatureBlocked('dubbed_video_download', 'farms') ? (
                    <Lock className="h-3.5 w-3.5" />
                  ) : (
                    <Download className="h-3.5 w-3.5" />
                  )}
                  {isFeatureBlocked('dubbed_video_download', 'farms') ? 'Download (Premium)' : 'Download Image'}
                </button>
                <button
                  type="button"
                  onClick={() => setLightbox(null)}
                  aria-label="Close image preview"
                  className="glass-sub cursor-pointer rounded-lg p-1.5 text-slate-500 hover:text-[#10241B] dark:text-slate-300 dark:hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
            <div className="max-h-[70vh] w-full overflow-hidden bg-slate-950">
              <img
                src={lightbox.mediaUrl}
                alt={lightbox.title}
                referrerPolicy="no-referrer"
                className="mx-auto max-h-[70vh] w-full object-contain"
              />
            </div>
            {lightbox.description && (
              <p className="px-5 py-4 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                {lightbox.description}
              </p>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
