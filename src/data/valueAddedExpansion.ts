import bananaImg from '../assets/images/crop_banana_g9_1798464338027.jpg';
import tomatoImg from '../assets/images/crop_tomato_fresh_1798464336722.jpg';
import turmericImg from '../assets/images/crop_turmeric_root_1798464397971.jpg';
import groundnutImg from '../assets/images/crop_groundnut_peanut_1798464333926.jpg';
import paddyImg from '../assets/images/crop_paddy_rice_1798464335407.jpg';
import milletsImg from '../assets/images/crop_millets_ragi_1798464335319.jpg';
import cardamomImg from '../assets/images/demo_spice_cardamom_1798471331079.jpg';
import sugarcaneImg from '../assets/images/demo_sugarcane_harvest_1798471353111.jpg';
import beekeepingImg from '../assets/images/demo_beekeeping_apiary_1798469904402.jpg';
import dairyImg from '../assets/images/demo_dairy_farm_1798469905563.jpg';
import goldenSunsetImg from '../assets/images/kpi_roi_golden_sunset_1798465150267.jpg';
import polyhouseImg from '../assets/images/demo_polyhouse_farm_1798469905071.jpg';
import type { ValueAddedProductTip } from './agriValueAddedData';

/**
 * +20 Additional pan-India Value-Added Edible Products
 * covering Millets, Pulses, Oilseeds, Jaggery, Honey, Dairy, Nuts, Dry Fruits,
 * Edible Flowers, Spices, Tamarind, Coconut, Tapioca, Apple, Litchi & Dragon Fruit.
 */
export const EXTRA_VALUE_ADDED_ITEMS: ValueAddedProductTip[] = [
  {
    id: 'va_millets',
    name: 'Ragi, Bajra, Jowar & Foxtail Millets',
    tamilName: 'சிறுதானியங்கள்',
    kind: 'vegetable',
    processCategory: 'oil_paste_flour',
    scale: 'Home / SHG',
    image: milletsImg,
    rawPricePerKg: 38,
    finishedPricePerKg: 210,
    yieldPct: 86,
    valueMultiplierLabel: '4.2× Value',
    rawShelfLife: '6 months',
    processedShelfLife: '9–12 months',
    startupCostRange: '₹50K – ₹2.8L',
    topStates: 'KA, TN, RJ, MH, AP, OR',
    valueAddedProducts: ['Sprouted Ragi Health Mix', 'Millet Noodles & Pasta', 'Millet Flakes / Poha', 'Millet Cookies & Laddu', 'Roasted Millet Malt'],
    processingSteps: [
      'Clean, destone & soak grains 8–10 hours; sprout 18–24 hours in clean muslin cloth.',
      'Dry gently at 45–50°C, slow-roast for aroma, pulverize to 80-mesh, sieve, and seal in zip-foil pouches.',
    ],
    equipmentNeeded: ['Destoner / Grader', 'Drum Roaster', 'SS Pulverizer', 'Band Sealer & Date Printer'],
    fssaiAndPackaging: 'Stand-up triple-layer metallized pouches with clear nutrition & gluten-free note.',
    exportAndMarketTip: 'Booming baby-food, gym & diabetic retail demand across Indian metros & diaspora exports.',
    accentTone: 'from-amber-700/85 to-stone-700/85',
  },
  {
    id: 'va_groundnut_oil',
    name: 'Groundnut, Sesame & Mustard Oilseeds',
    tamilName: 'மரச்செக்கு எண்ணெய்',
    kind: 'vegetable',
    processCategory: 'oil_paste_flour',
    scale: 'Micro-Unit',
    image: groundnutImg,
    rawPricePerKg: 68,
    finishedPricePerKg: 310,
    yieldPct: 42,
    valueMultiplierLabel: '2.1× + Cake',
    rawShelfLife: '6 months',
    processedShelfLife: '9–12 months',
    startupCostRange: '₹1.8L – ₹5.5L',
    topStates: 'GJ, TN, AP, RJ, MP, KA',
    valueAddedProducts: ['Wood-Pressed (Marachekku) Oil', 'Roasted Peanut Butter', 'Peanut Chikki / Brittle', 'High-Protein Oil Cake (Cattle/Food)', 'Sesame Tahini & Ellu Urundai'],
    processingSteps: [
      'Sun-dry clean kernels below 7% moisture; remove damaged pods to prevent aflatoxin.',
      'Cold-press slowly below 45°C in wooden ghani / expeller, settle naturally 48 hrs (no chemical refining), and bottle.',
    ],
    equipmentNeeded: ['Wood-Pressed Ghani / Mini Expeller', 'Decorticator', 'Filter / Settling SS Tank', 'Glass/Tin Bottling Setup'],
    fssaiAndPackaging: 'Food-grade dark glass bottles or tin cans; print "Cold Pressed / Unrefined" with batch test date.',
    exportAndMarketTip: 'Byproduct oil-cake sells instantly to dairy farms, covering electricity and labor costs!',
    accentTone: 'from-yellow-700/85 to-amber-800/85',
  },
  {
    id: 'va_sugarcane_jaggery',
    name: 'Sugarcane (Jaggery Powder & Flavoured Gud)',
    tamilName: 'நாட்டுச் சர்க்கரை',
    kind: 'vegetable',
    processCategory: 'beverages',
    scale: 'Micro-Unit',
    image: sugarcaneImg,
    rawPricePerKg: 4,
    finishedPricePerKg: 110,
    yieldPct: 11,
    valueMultiplierLabel: '3.0× Value',
    rawShelfLife: '2 days (cut)',
    processedShelfLife: '12 months',
    startupCostRange: '₹2.5L – ₹7.5L',
    topStates: 'UP, MH, KA, TN, GJ, AP',
    valueAddedProducts: ['Natural Jaggery Powder (Nattu Sakkarai)', 'Ginger / Cardamom / Sesame Cubes', 'Liquid Jaggery Syrup', 'Bottled Sugarcane Juice', 'Dry Bagasse Eco-Plates'],
    processingSteps: [
      'Crush fresh canes immediately after harvest; clarify juice naturally using okra/bhendi plant mucilage.',
      'Boil to 118–122°C striking point, cool & agitate into free-flowing golden powder, sieve, and vacuum seal.',
    ],
    equipmentNeeded: ['SS Cane Crusher', 'Multi-Pan Furnace / Steam Kettle', 'Cooling Stirrer & Sieve', 'Moisture-Barrier Sealer'],
    fssaiAndPackaging: 'Use moisture-proof craft pouches or glass jars; avoid chemical bleaching agents.',
    exportAndMarketTip: 'Single-serve flavoured jaggery cubes (tulsi, ginger, elaichi) sell at 3× supermarket margins.',
    accentTone: 'from-amber-600/85 to-yellow-700/85',
  },
  {
    id: 'va_honey',
    name: 'Raw Forest & Apiary Honey',
    tamilName: 'தூய தேன்',
    kind: 'fruit',
    processCategory: 'beverages',
    scale: 'Home / SHG',
    image: beekeepingImg,
    rawPricePerKg: 210,
    finishedPricePerKg: 680,
    yieldPct: 96,
    valueMultiplierLabel: '3.2× Value',
    rawShelfLife: 'Long (raw)',
    processedShelfLife: '24+ months',
    startupCostRange: '₹35K – ₹1.8L',
    topStates: 'PB, HP, UP, WB, TN, KL, KA',
    valueAddedProducts: ['Single-Flower Raw Honey (Neem/Jamun/Litchi)', 'Ginger / Turmeric / Garlic Infused Honey', 'Comb Honey Jars', 'Beeswax Lip Balms & Food Wraps'],
    processingSteps: [
      'Extract capped frames carefully, strain gently through 200-mesh SS cloth (never overheat above 40°C).',
      'Settle air bubbles 48 hrs in SS tank, verify moisture < 20% with refractometer, and jar cleanly.',
    ],
    equipmentNeeded: ['SS Mesh Strainer', 'Settling Tank', 'Honey Refractometer', 'Glass Jar Capping Tool'],
    fssaiAndPackaging: 'Mandatory FSSAI NMR/purity compliance note; pack in hexagonal glass jars with tamper-proof neck seal.',
    exportAndMarketTip: 'Infused wellness jars (Amla-Honey, Cinnamon-Honey) earn premium gifting & D2C prices.',
    accentTone: 'from-amber-500/85 to-yellow-600/85',
  },
  {
    id: 'va_dairy_ghee',
    name: 'Milk (A2 Bilona Ghee, Paneer & Curd)',
    tamilName: 'பசு நெய் & பன்னீர்',
    kind: 'vegetable',
    processCategory: 'oil_paste_flour',
    scale: 'Home / SHG',
    image: dairyImg,
    rawPricePerKg: 52,
    finishedPricePerKg: 1450,
    yieldPct: 4.5,
    valueMultiplierLabel: '2.4× Value',
    rawShelfLife: '1 day',
    processedShelfLife: '9–12 months',
    startupCostRange: '₹60K – ₹3.5L',
    topStates: 'UP, RJ, GJ, PB, TN, KA, MH',
    valueAddedProducts: ['Bilona Cultured Ghee', 'Vacuum-Packed Soft Paneer', 'Flavoured Buttermilk & Lassi', 'Khoya / Khoa Sweets Base', 'Roasted Milk Powder'],
    processingSteps: [
      'Boil pure milk, culture into curd overnight, churn butter gently (bilona), and slow-clarify into aromatic ghee.',
      'For paneer, coagulate gently with lemon/citric acid, press uniformly in SS mold, chill & vacuum-pack.',
    ],
    equipmentNeeded: ['Cream Separator / Churner', 'Heavy SS Clarifying Vessel', 'Paneer Press & Chiller', 'Vacuum Pouch Sealer'],
    fssaiAndPackaging: 'Glass jars for ghee; strict 4°C cold chain & gas-flushed pouches for paneer.',
    exportAndMarketTip: 'Monthly subscription ghee jars to local apartments generate predictable recurring income.',
    accentTone: 'from-amber-400/85 to-orange-500/85',
  },
  {
    id: 'va_cardamom_spice',
    name: 'Cardamom, Pepper & Garam Masala Blends',
    tamilName: 'ஏலக்காய் & மசாலா',
    kind: 'vegetable',
    processCategory: 'dehydration',
    scale: 'Home / SHG',
    image: cardamomImg,
    rawPricePerKg: 520,
    finishedPricePerKg: 1180,
    yieldPct: 92,
    valueMultiplierLabel: '2.1× Value',
    rawShelfLife: '12 months',
    processedShelfLife: '18–24 months',
    startupCostRange: '₹75K – ₹3.5L',
    topStates: 'KL, TN, KA, SK, AP, GJ',
    valueAddedProducts: ['Roasted Spice Masala Premixes', 'Cold-Ground Pepper & Cardamom Powder', 'Instant Chai Masala', 'Spice Essential Oils & Oleoresins'],
    processingSteps: [
      'Clean, sun/dryer-reduce moisture < 8%, dry-roast whole spices individually for peak aroma.',
      'Cool completely, cold-grind in low-heat hammer/impact mill to protect volatile oils, pack in opaque foil.',
    ],
    equipmentNeeded: ['Gentle Roaster', 'Cool-Grind Pulverizer', 'SS Sieve Set', 'Nitrogen/Foil Sealer'],
    fssaiAndPackaging: 'Use UV-opaque foil zip pouches or amber spice tins to lock fragrance for 18+ months.',
    exportAndMarketTip: 'Regional authentic blends (Chettinad, Malabar, Hyderabadi) sell fast on D2C & Amazon.',
    accentTone: 'from-emerald-700/85 to-lime-700/85',
  },
  {
    id: 'va_pulses_dal',
    name: 'Pulses (Chana, Moong, Urad & Tur Dal)',
    tamilName: 'பருப்பு வகைகள்',
    kind: 'vegetable',
    processCategory: 'oil_paste_flour',
    scale: 'Micro-Unit',
    image: paddyImg,
    rawPricePerKg: 76,
    finishedPricePerKg: 165,
    yieldPct: 78,
    valueMultiplierLabel: '1.9×–2.6×',
    rawShelfLife: '12 months',
    processedShelfLife: '12–18 months',
    startupCostRange: '₹1.8L – ₹6L',
    topStates: 'MP, MH, RJ, KA, UP, AP',
    valueAddedProducts: ['Cold-Milled Besan / Chana Flour', 'Roasted Sattu / Chana Snack', 'Sprouted Moong Health Flour', 'Handmade Urad Papad / Appalam', 'Instant Idli / Dosa / Adai Mix'],
    processingSteps: [
      'Grade, clean, dehusk gently in mini dal mill, roast lightly for snacks/sattu or soak-sprout-dry for protein flour.',
      'Seal with oxygen absorber sachet in moisture-proof pouches to prevent insect attack naturally.',
    ],
    equipmentNeeded: ['Mini Dal Mill / Destoner', 'Roaster', 'Flour Pulverizer', 'Heat Sealer'],
    fssaiAndPackaging: 'Clear food-grade laminated pouches with recipe instructions & protein per serving.',
    exportAndMarketTip: 'Instant breakfast mixes (Ragi/Moong/Pesarattu) earn 2.5× higher profit than loose raw dal!',
    accentTone: 'from-yellow-600/85 to-amber-700/85',
  },
  {
    id: 'va_tapioca',
    name: 'Tapioca / Cassava (Sabudana & Chips)',
    tamilName: 'மரவள்ளிக்கிழங்கு',
    kind: 'vegetable',
    processCategory: 'snacks_chips',
    scale: 'Micro-Unit',
    image: bananaImg,
    rawPricePerKg: 14,
    finishedPricePerKg: 195,
    yieldPct: 30,
    valueMultiplierLabel: '4.0× Value',
    rawShelfLife: '2–3 days',
    processedShelfLife: '9–12 months',
    startupCostRange: '₹90K – ₹4.2L',
    topStates: 'TN, KL, AP, MH, NE States',
    valueAddedProducts: ['Crispy Masala Tapioca Chips', 'Gluten-Free Cassava Flour', 'Sabudana (Sago Pearls)', 'Dried Tapioca Starch & Papad'],
    processingSteps: [
      'Peel freshly harvested roots within 24 hrs, wash well, slice thin or grate & press for starch/flour.',
      'Dry slices below 8% moisture for flour/papad OR crisp-fry at 165°C and dust with chilli-salt.',
    ],
    equipmentNeeded: ['Rotary Peeler & Slicer', 'De-oiler Spinner', 'Solar Dryer / Fryer', 'Nitrogen Pouch Sealer'],
    fssaiAndPackaging: 'Nitrogen-flushed metallized snack pouches keep chips crunchy for 6+ months.',
    exportAndMarketTip: 'Gluten-free cassava flour is a rising substitute for wheat flour in global bakeries.',
    accentTone: 'from-stone-600/85 to-amber-700/85',
  },
  {
    id: 'va_apple',
    name: 'Apple (Cider Vinegar, Chips & Puree)',
    tamilName: 'ஆப்பிள்',
    kind: 'fruit',
    processCategory: 'beverages',
    scale: 'Micro-Unit',
    image: tomatoImg,
    rawPricePerKg: 58,
    finishedPricePerKg: 420,
    yieldPct: 36,
    valueMultiplierLabel: '3.0×–4.5×',
    rawShelfLife: '15–30 days',
    processedShelfLife: '12–24 months',
    startupCostRange: '₹1.5L – ₹6L',
    topStates: 'HP, J&K, UK, AR',
    valueAddedProducts: ['Raw Apple Cider Vinegar (With Mother)', 'Dehydrated Cinnamon Apple Rings', 'Unsweetened Apple Jam / Butter', 'Clarified Apple Juice Concentrate'],
    processingSteps: [
      'Use B-grade slightly bruised sweet apples: wash, core, slice thin & dip briefly in lemon water to stop browning.',
      'Dry at 55°C into crisp rings OR cold-crush juice & ferment cleanly into raw unpasteurized ACV.',
    ],
    equipmentNeeded: ['Corer & Slicer', 'Pulper / Fruit Press', 'Food-Grade Fermentation Barrels', 'Glass Bottling Line'],
    fssaiAndPackaging: 'Dark amber glass bottles for ACV; foil zip bags for dried cinnamon apple rings.',
    exportAndMarketTip: 'Converts low-cost hail-damaged/B-grade orchard apples into high-margin health-store ACV!',
    accentTone: 'from-rose-600/85 to-red-700/85',
  },
  {
    id: 'va_litchi',
    name: 'Litchi (Pulp, Squash & Dried Nuts)',
    tamilName: 'லிச்சி பழம்',
    kind: 'fruit',
    processCategory: 'beverages',
    scale: 'Micro-Unit',
    image: polyhouseImg,
    rawPricePerKg: 65,
    finishedPricePerKg: 380,
    yieldPct: 48,
    valueMultiplierLabel: '2.8× Value',
    rawShelfLife: '3–4 days',
    processedShelfLife: '12 months',
    startupCostRange: '₹1.8L – ₹5.5L',
    topStates: 'BR, WB, UK, PB, JH, AS',
    valueAddedProducts: ['Chilled Litchi Pulp & Squash', 'Litchi Ready-to-Serve Drink', 'Canned Whole Litchi in Syrup', 'Dehydrated Litchi Nuts'],
    processingSteps: [
      'Peel & deseed within 24 hrs of picking, blanch gently 2 min, adjust pH < 3.8 using citric acid.',
      'Pasteurize pulp at 85°C for 5 min and hot-fill into sterilized glass bottles or retort pouches.',
    ],
    equipmentNeeded: ['SS Pulper / Blancher', 'Pasteurizer Kettle', 'Bottle Capper / Retort Sealer', 'Deep Freezer Buffer'],
    fssaiAndPackaging: 'Transparent glass bottles showcasing clean translucent color; label pasteurized / natural flavor.',
    exportAndMarketTip: 'Fresh litchis spoil in 72 hours — processing captures peak summer value year-round.',
    accentTone: 'from-pink-600/85 to-rose-600/85',
  },
  {
    id: 'va_dragon_fruit',
    name: 'Dragon Fruit (Powder & Smoothie Mix)',
    tamilName: 'டிராகன் பழம்',
    kind: 'fruit',
    processCategory: 'dehydration',
    scale: 'Micro-Unit',
    image: goldenSunsetImg,
    rawPricePerKg: 110,
    finishedPricePerKg: 1450,
    yieldPct: 14,
    valueMultiplierLabel: '3.5× Value',
    rawShelfLife: '5–8 days',
    processedShelfLife: '12–18 months',
    startupCostRange: '₹1.5L – ₹6L',
    topStates: 'GJ, MH, KA, TN, AP, MZ',
    valueAddedProducts: ['Natural Pink Dragon Fruit Powder', 'Crispy Freeze/Vacuum-Dried Chips', 'Dragon Fruit Smoothie Premix', 'Natural Pink Bakery Food Colour'],
    processingSteps: [
      'Scoop pink pulp, blend smoothly, spread thin on silicone trays and dehydrate below 50°C (or freeze-dry).',
      'Powder immediately in dry room to prevent stickiness; seal with food-grade desiccant sachet.',
    ],
    equipmentNeeded: ['Low-Temp Cabinet / Vacuum Dryer', 'SS Micro-Pulverizer', 'Dehumidifier', 'Desiccant Foil Sealer'],
    fssaiAndPackaging: 'Strict moisture barrier foil zip pouch; highlight "100% Natural Pink Superfood Colour".',
    exportAndMarketTip: 'Cafes, bakeries & ice-cream brands pay top price for natural chemical-free pink pigment!',
    accentTone: 'from-fuchsia-600/85 to-rose-600/85',
  },
  {
    id: 'va_makhana_nuts',
    name: 'Makhana, Cashew & Roasted Nuts',
    tamilName: 'மக்கனா & முந்திரி',
    kind: 'fruit',
    processCategory: 'snacks_chips',
    scale: 'Home / SHG',
    image: turmericImg,
    rawPricePerKg: 360,
    finishedPricePerKg: 1120,
    yieldPct: 96,
    valueMultiplierLabel: '2.9× Value',
    rawShelfLife: '6–9 months',
    processedShelfLife: '9–12 months',
    startupCostRange: '₹45K – ₹2.5L',
    topStates: 'BR, KL, KA, TN, GA, MH',
    valueAddedProducts: ['Peri-Peri / Pudina / Cheese Roasted Makhana', 'Pepper-Salt & Caramel Cashew', 'Nut Trail Mixes', 'Almond / Cashew Butter'],
    processingSteps: [
      'Slow-roast raw foxnuts or cashews without deep-frying until crisp.',
      'Spray light cold-pressed olive/coconut oil mist inside tumbler drum, coat natural spice blends, and nitrogen-flush.',
    ],
    equipmentNeeded: ['Hot-Air / Drum Roaster', 'Seasoning Coating Tumbler', 'Nitrogen Flush Band Sealer'],
    fssaiAndPackaging: 'Vibrant stand-up matte zip pouches (50g/100g snack size) for supermarkets, gyms & airlines.',
    exportAndMarketTip: 'Guilt-free roasted snacks are India’s fastest-growing impulse category on Blinkit, Zepto & Amazon.',
    accentTone: 'from-amber-600/85 to-stone-600/85',
  },
  {
    id: 'va_rose_flowers',
    name: 'Rose Petals, Hibiscus & Edible Flowers',
    tamilName: 'பன்னீர் ரோஜா & பூக்கள்',
    kind: 'fruit',
    processCategory: 'pulp_pickle_jam',
    scale: 'Home / SHG',
    image: cardamomImg,
    rawPricePerKg: 60,
    finishedPricePerKg: 540,
    yieldPct: 68,
    valueMultiplierLabel: '4.8× Value',
    rawShelfLife: '1–2 days',
    processedShelfLife: '12–18 months',
    startupCostRange: '₹25K – ₹1.4L',
    topStates: 'TN, RJ, UP, KA, MH, WB',
    valueAddedProducts: ['Sun-Cooked Rose Gulkand', 'Dried Hibiscus & Blue Pea Tea', 'Rose Sharbat / Syrup', 'Edible Petal Face-Food Grade Powder'],
    processingSteps: [
      'Pick pesticide-free morning petals, gently wash & shade-dry surface drops.',
      'Layer Damask/Panneer rose petals 1:1 with rock candy (misri) in clean glass jars for 25–30 days sun-infusion.',
    ],
    equipmentNeeded: ['Shaded Mesh Drying Racks', 'Food-Grade Glass Jars', 'Precision Scale & Strainer'],
    fssaiAndPackaging: 'Clear glass jar with floral label highlighting "Sun-Cooked · No Artificial Essence".',
    exportAndMarketTip: 'Wedding hampers, herbal-tea cafes & Ayurvedic stores buy pesticide-free gulkand year-round!',
    accentTone: 'from-rose-500/85 to-pink-700/85',
  },
  {
    id: 'va_tamarind',
    name: 'Tamarind (Paste, Concentrate & Cubes)',
    tamilName: 'புளி பேஸ்ட்',
    kind: 'fruit',
    processCategory: 'pulp_pickle_jam',
    scale: 'Home / SHG',
    image: groundnutImg,
    rawPricePerKg: 95,
    finishedPricePerKg: 340,
    yieldPct: 72,
    valueMultiplierLabel: '2.5× Value',
    rawShelfLife: '6–12 months',
    processedShelfLife: '12–18 months',
    startupCostRange: '₹40K – ₹2.2L',
    topStates: 'TN, KA, AP, TS, MH, OR',
    valueAddedProducts: ['Seedless Tamarind Concentrate Paste', 'Date-Tamarind Chaat Chutney', 'Tamarind Candy / Balls', 'Spray-Dried Tamarind Powder'],
    processingSteps: [
      'Deseed & defiber clean pods, soak in warm potable water, extract smooth paste via SS pulper.',
      'Cook down to 65° Brix (natural preservation!) and hot-fill into wide-mouth jars or spout pouches.',
    ],
    equipmentNeeded: ['SS Pulper', 'Cooking Kettle', 'Brix Refractometer', 'Jar / Pouch Sealer'],
    fssaiAndPackaging: 'Wide-mouth PET/glass jars or squeeze bottles popular with busy urban households & restaurants.',
    exportAndMarketTip: 'Huge repeat export demand from Indian restaurants & grocery chains across USA, UK & Gulf.',
    accentTone: 'from-amber-800/85 to-stone-800/85',
  },
];

export interface VaSetupBlueprint {
  idealPlace: string;
  areaSqFt: string;
  climateCondition: string;
  peakBuyWindow: string;
  materialsList: string[];
  lowBudgetTips: string[];
  cheapestSources: string[];
}

export function getValueAddedSetupGuide(item: ValueAddedProductTip): VaSetupBlueprint {
  const hay = `${item.id} ${item.name}`.toLowerCase();
  const proc = item.processCategory;

  if (/dairy|milk|ghee|paneer/.test(hay)) {
    return {
      idealPlace: 'Separate tiled dairy room with washable floor drain, mosquito-mesh windows & stainless chilling/boiling corner.',
      areaSqFt: item.scale === 'Home / SHG' ? '150–250 sq.ft' : '450–900 sq.ft',
      climateCondition: 'Store fresh milk/curd below 4–6°C; keep boiling/churning room well-ventilated under 30°C.',
      peakBuyWindow: 'Procure fresh A2 morning milk directly from village dairy SHGs / local gaushalas.',
      materialsList: ['Fresh full-cream milk', 'Clay pot / wooden bilona churner', 'SS milk cans & strainer', 'Natural curd starter', 'Wide-mouth glass jars & lug caps'],
      lowBudgetTips: [
        'Start with cultured ghee & fresh paneer on pre-order via apartment WhatsApp groups to avoid unsold cold-stock.',
        'Sell buttermilk & whey locally to recover electricity and vessel-cleaning expenses.',
      ],
      cheapestSources: [
        'Source SS milk cans & cream separators via dairy cooperative unions (Amul/Aavin/Nandini fabricators) or Rajkot.',
        'Apply under PMFME / Animal Husbandry AHIDF for 35% subsidy on chilling & packing units.',
      ],
    };
  }
  if (/honey/.test(hay)) {
    return {
      idealPlace: 'Clean, ant-proof, fly-screened room with damp-free shelves (never near strong-smell spices or kerosene).',
      areaSqFt: '100–200 sq.ft',
      climateCondition: 'Dry air below 50% RH & shade below 32°C (avoid overheating honey above 40°C).',
      peakBuyWindow: 'Collect raw floral honey right after mustard, neem, jamun or litchi bloom seasons.',
      materialsList: ['Unheated raw floral honey', '200-mesh SS strainer cloth', 'Honey refractometer (moisture < 20%)', 'Food-grade glass jars & induction seal'],
      lowBudgetTips: [
        'Use gravity settling for 48 hrs instead of costly vacuum heating machines.',
        'Differentiate single-flower jars (Neem / Jamun / Litchi) to earn 2–3× plain honey pricing.',
      ],
      cheapestSources: [
        'Partner with Khadi Board / NBHM honey clusters & tribal forest cooperatives for bulk raw tins.',
        'Get purity NMR/FSSAI moisture test cheaply at govt university food labs (CFTRI / TNAU / PAU).',
      ],
    };
  }
  if (/jaggery|neera|palm|sugarcane/.test(hay)) {
    return {
      idealPlace: 'Open-sided heat-safe tiled shed with chimney/steam vent, elevated cooling floor & dry packing corner.',
      areaSqFt: item.scale === 'Home / SHG' ? '200–350 sq.ft' : '500–1200 sq.ft',
      climateCondition: 'Pack jaggery powder ONLY below 45% RH (rainy humidity causes melting/caking).',
      peakBuyWindow: 'Process cane Nov–Mar (winter peak sweetness gives higher jaggery yield per tonne).',
      materialsList: ['Fresh cut sugarcane / chilled Neera', 'Natural okra (bhendi) mucilage clarifier', 'Dry ginger / cardamom / sesame', 'Triple-layer moisture-barrier foil pouches'],
      lowBudgetTips: [
        'Never bleach with chemicals — market golden-brown chemical-free Nattu Sakkarai directly at 2.5× price.',
        'Dry & sell bagasse fiber or use it as free boiler fuel to slash firewood/LPG cost.',
      ],
      cheapestSources: [
        'Buy crusher & SS multi-pan set from Kolhapur / Mandya / Coimbatore local engineering workshops.',
        'Use PMFME 35% grant + cooperative cane farmers direct tie-up.',
      ],
    };
  }
  if (/soybean|tofu/.test(hay)) {
    return {
      idealPlace: 'Wet-grinding tiled room with sloped floor drain, steam exhaust & clean chilled packing table.',
      areaSqFt: '180–350 sq.ft',
      climateCondition: 'Immediate cool storage (4°C) after pressing tofu to keep fresh 7+ days.',
      peakBuyWindow: 'Buy dry graded non-GMO yellow soybeans post-Kharif harvest (Oct–Dec) when prices dip.',
      materialsList: ['Dry yellow soybeans', 'Filtered RO water', 'Food-grade citric/lime/nigari coagulant', 'Muslin press cloth', 'Vacuum pouches & label roll'],
      lowBudgetTips: [
        'Supply gyms, vegan cafés & local supermarkets on fixed morning routes before buying a delivery van.',
        'Dry leftover Okara fiber into cookie flour for bonus revenue from every batch.',
      ],
      cheapestSources: [
        'Procure bulk 50 kg soybean sacks straight from MP / Maharashtra FPOs or e-NAM mandis.',
        'Buy compact SS tofu press + steam boiler directly from Pune / Ludhiana / Coimbatore fabricators.',
      ],
    };
  }
  if (/spirulina|aloe/.test(hay)) {
    return {
      idealPlace: 'Dust-free hygienic processing room separate from cultivation tank/wash yard + enclosed clean solar dryer.',
      areaSqFt: '200–450 sq.ft',
      climateCondition: 'Shade-dry Spirulina below 45°C; keep Aloe gel cold-stabilized & out of direct UV light.',
      peakBuyWindow: 'Harvest Spirulina daily in sunny months; harvest mature 18-month Aloe leaves early morning.',
      materialsList: ['Fresh clean algae slurry / Aloe leaves', 'RO potable water', 'Food-grade Vitamin C / citric acid', 'Amber UV glass bottles / capsule shells', 'Food-grade desiccant'],
      lowBudgetTips: [
        'Start with bulk powder supply to Ayurvedic brands or honey-mixed energy bites before buying tablet machines.',
        'Separate food-grade drinking juice room from cosmetic gel area for clean compliance.',
      ],
      cheapestSources: [
        'Attend low-cost Spirulina/Aloe training at TNAU / CFTRI / District KVK before investing in tanks.',
        'Source amber bottles wholesale from Mumbai / Ahmedabad / Chennai distributors.',
      ],
    };
  }
  if (/saffron|tea|coffee|cocoa/.test(hay)) {
    return {
      idealPlace: 'Odor-free, moisture-proof blending room with airtight glass/SS bins and clean micro-weighing desk.',
      areaSqFt: '120–260 sq.ft',
      climateCondition: 'Cool dry air (< 45% RH, < 25°C) away from sunlight to preserve delicate volatile aroma.',
      peakBuyWindow: 'Buy whole orthodox tea/coffee/saffron directly at estate harvest auctions for peak freshness.',
      materialsList: ['Single-origin estate beans/leaves/stigmas', 'Dried herbs (tulsi, rose, cardamom, ginger)', 'Valve foil bags or amber UV glass vials', 'Precision 0.01g/1g scale'],
      lowBudgetTips: [
        'Start with curated herbal blends & 50g/100g gift tins sold on Instagram/WhatsApp before scaling.',
        'Use unprinted matte black/kraft valve bags with crisp embossed stickers to avoid high print minimums.',
      ],
      cheapestSources: [
        'Buy direct from Coonoor/Guwahati tea gardens, Chikmagalur/Coorg coffee estates & Kashmir GI co-ops.',
        'Use Tea Board / Coffee Board / Spices Board smallholder subsidies & free quality grading camps.',
      ],
    };
  }
  if (/almond|walnut|cashew|groundnut_oil|oilseed|millets|pulses|paddy|wheat|spice|cardamom|tree_spices|seed_spices|turmeric|curry_leaf|tamarind/.test(hay) && proc === 'oil_paste_flour') {
    return {
      idealPlace: 'Elevated dry floor room with damp-proof wooden pallets, clean destoning zone & airtight milling/bottling desk.',
      areaSqFt: item.scale === 'Home / SHG' ? '180–300 sq.ft' : '450–950 sq.ft',
      climateCondition: 'Low moisture (< 45% RH), pest-free wire-mesh windows & dark cool storage (< 28°C).',
      peakBuyWindow: 'Buy dry grains, oilseeds, nuts & spices right after harvest when moisture drops and rates hit yearly lows.',
      materialsList: ['Dry graded raw grain/nut/oilseed/spice', 'Dark glass bottles or triple-layer foil pouches', 'Oxygen absorbers / desiccant', 'Natural rock salt / spice blends', 'Batch date stamp & nutrition label'],
      lowBudgetTips: [
        'Use grade-2 broken nuts/kernels for nut butters & cold-pressed oils to slash raw material cost by 30%.',
        'Sell byproducts (oil cake, millet bran, dal husk) locally to dairies & bakeries to cover power bills.',
      ],
      cheapestSources: [
        'Procure directly from FPOs / e-NAM mandi auctions right after harvest season.',
        'Apply under PMFME 35% grant + Mudra loan; test nutrition labels cheaply at CFTRI / TNAU / NIFTEM NABL labs.',
      ],
    };
  }

  if (proc === 'dehydration') {
    return {
      idealPlace: 'Dry, dust-free tiled room separated from washing area + sunny rooftop/yard for solar tray pre-drying.',
      areaSqFt: item.scale === 'Home / SHG' ? '120–200 sq.ft' : '350–700 sq.ft',
      climateCondition: 'Room humidity below 45% RH during grinding & packing (prevents clumping & mold).',
      peakBuyWindow: 'Buy surplus B-grade ripe/fresh lots directly from morning mandi at harvest peak.',
      materialsList: ['Fresh graded raw produce', 'Food-grade citric/salt pre-treat dip', 'Silicone/SS drying mesh trays', 'Opaque foil zip pouches', 'Food-grade silica desiccant sachets', 'Gloves, hairnets & batch labels'],
      lowBudgetTips: [
        'Build a polycarbonate hybrid solar dryer instead of starting with an expensive industrial belt dryer.',
        'Pack powders immediately after cooling inside a small dehumidified corner (avoid rainy-day open grinding).',
      ],
      cheapestSources: [
        'Use district KVK / CFTRI / NIFTEM / IIFPT Common Incubation Center dryers on hourly rent to test demand first.',
        'Apply for 35% credit-linked capital subsidy under PMFME / ODOP portal before purchasing pulverizer & dryer.',
        'Order unprinted foil pouches wholesale from local cluster (Sivakasi / Mumbai / Delhi) & apply crisp custom stickers.',
      ],
    };
  }
  if (proc === 'snacks_chips') {
    return {
      idealPlace: 'Well-ventilated food-grade kitchen/shed with exhaust chimney, stainless prep table & grease trap drain.',
      areaSqFt: item.scale === 'Home / SHG' ? '150–250 sq.ft' : '400–800 sq.ft',
      climateCondition: 'Cool dry packing corner (< 50% RH) so fried/roasted snacks stay crunchy before sealing.',
      peakBuyWindow: 'Tie up with local FPOs or contract farmers for uniform size raw bananas, tubers, or nuts.',
      materialsList: ['Uniform graded raw produce/nuts', 'Cold-pressed coconut/groundnut oil', 'Rock salt, turmeric & natural spices', 'Nitrogen-flush metallized pouches', 'Food-grade oil filter paper'],
      lowBudgetTips: [
        'Start with manual rotary slicer + de-oiler centrifuge + small table-top nitrogen band sealer.',
        'Reuse strained oil safely using peroxide check — keep frying temperature steady at 160–165°C to cut oil absorption.',
      ],
      cheapestSources: [
        'Buy slicing & de-oiling SS machines directly from local fabricators (Coimbatore / Rajkot / Pune / Ludhiana).',
        'Source unrefined frying oil & spices bulk through wholesale oil mills / APMC traders instead of retail packets.',
        'Claim Udyam MSME + FSSAI Basic registration (₹100/yr online) to legally supply local bakeries & supermarkets.',
      ],
    };
  }
  if (proc === 'pulp_pickle_jam') {
    return {
      idealPlace: 'Hygienic wash-zone + tiled hot-cooking room + clean glass-jar sterilizing & cooling rack.',
      areaSqFt: item.scale === 'Home / SHG' ? '120–220 sq.ft' : '350–750 sq.ft',
      climateCondition: 'Good cross-ventilation & steam exhaust; cool dark storage rack (< 28°C) away from direct sun.',
      peakBuyWindow: 'Process during seasonal fruit/veg gluts (when fresh prices crash 50%) and sell year-round!',
      materialsList: ['Washed ripe/raw produce', 'Cold-pressed sesame/mustard oil or cane jaggery', 'Citric acid / vinegar (pH safety)', 'Sterilized glass jars + lug caps', 'Shrink neck seals & tamper labels'],
      lowBudgetTips: [
        'Maintain pH below 4.0 or sugar Brix above 65° for safe natural shelf life without synthetic chemicals.',
        'Use retort stand-up pouches for courier shipping to slash glass breakage and freight cost by 60%.',
      ],
      cheapestSources: [
        'Buy glass jars & lug caps in master cartons directly from Firozabad / Ahmedabad / Chennai wholesale depots.',
        'Test pulp extraction & retort sealing at State Horticulture Food Processing Incubation Centers.',
        'Buy seasonal surplus directly from nearby orchard/veg farmers at farm-gate rates.',
      ],
    };
  }
  return {
    idealPlace: 'Potable RO-water wash station, tiled pasteurization zone & sealed dust-free bottling desk.',
    areaSqFt: item.scale === 'Home / SHG' ? '150–250 sq.ft' : '400–900 sq.ft',
    climateCondition: 'Shaded cool storage (< 26°C); add compact chiller (4–8°C) only for fresh unpasteurized drinks.',
    peakBuyWindow: 'Stock concentrate/pulp in summer/winter harvest peaks to sell refreshing drinks all year.',
    materialsList: ['Potable filtered water (TDS < 100)', 'Fresh fruit/juice/honey/cane', 'Natural lime/citric balancer', 'Amber glass / food-grade PET bottles', 'Batch ink stamp & ROPP/lug caps'],
    lowBudgetTips: [
      'Focus on concentrated squashes & syrups first — 5× cheaper to ship & store than ready-to-drink bottles.',
      'Test natural sugar Brix & acidity per batch with a ₹1,200 handheld refractometer.',
    ],
    cheapestSources: [
      'Source food-grade bottles in wholesale bundles via IndiaMART regional distributors to cut per-bottle cost by 35%.',
      'Partner with Khadi Board, APEDA, or PMFME for shared bottling & lab-testing subsidies.',
    ],
  };
}

export interface VaLowBudgetSourceRow {
  id: string;
  need: string;
  whereToGet: string;
  howToSave: string;
  approxSaving: string;
}

export const VA_LOW_BUDGET_SOURCING_GUIDE: VaLowBudgetSourceRow[] = [
  {
    id: 'vs_raw',
    need: 'Raw Fruits, Veg, Millets, Nuts & Spices',
    whereToGet: 'Morning APMC Mandi glut lots, Farm-gate FPOs, B-grade visually imperfect (yet fresh!) orchard harvests',
    howToSave: 'Buy during peak harvest months, process immediately into pulp/flakes/powder & store 12+ months.',
    approxSaving: '35–55% raw material cut',
  },
  {
    id: 'vs_place',
    need: 'Low-Cost Place & Room Setup (Home/SHG)',
    whereToGet: 'Spare tiled home room (120–200 sq.ft), SHG community hall, village panchayat shed or shared KVK space',
    howToSave: 'Avoid commercial factory rent initially — use Basic FSSAI home kitchen license until monthly sales cross ₹1L.',
    approxSaving: '₹15K–₹50K/month rent saved',
  },
  {
    id: 'vs_climate',
    need: 'Low-Cost Climate & Humidity Control',
    whereToGet: 'Polycarbonate hybrid solar dryer, exhaust fan, wire-mesh windows, wooden pallets & small room dehumidifier',
    howToSave: 'Keep packing room < 45% RH & use ₹300 digital hygrometer so powders & chips never spoil in monsoon.',
    approxSaving: 'Cuts spoilage by 80%+',
  },
  {
    id: 'vs_machines',
    need: 'Pulpers, Dryers, Ghani, Roasters & Sealers',
    whereToGet: 'Local SS fabricators (Coimbatore, Rajkot, Ludhiana, Pune), PMFME / ODOP subsidy & Common Incubation Centers',
    howToSave: 'Rent shared lines at KVK / CFTRI / NIFTEM / IIFPT before buying; claim 35% PMFME grant up to ₹10L.',
    approxSaving: '35% grant + zero bad buys',
  },
  {
    id: 'vs_pack',
    need: 'Pouches, Glass Jars, Tin Cans & Labels',
    whereToGet: 'Direct cluster wholesalers (Sivakasi, Firozabad, Ahmedabad, Delhi) & unprinted kraft/foil stock + sticker labels',
    howToSave: 'Avoid expensive printed cylinders at start; print crisp waterproof sticker labels for small batches.',
    approxSaving: '₹40K–₹1.5L cylinder cost saved',
  },
  {
    id: 'vs_license',
    need: 'Licensing, Nutrition Lab & Compliance',
    whereToGet: 'FoSCoS FSSAI portal (Basic ₹100/yr), Udyam MSME (Free), Govt Univ NABL labs (CFTRI / TNAU / NIFTEM)',
    howToSave: 'File Udyam & Basic FSSAI directly online on govt portals instead of paying steep agent fees.',
    approxSaving: '60–80% compliance saving',
  },
  {
    id: 'vs_sales',
    need: 'First Buyers & Low-Cost Marketing',
    whereToGet: 'WhatsApp direct apartment groups, organic stores, local bakeries/cafes, SHG melas, ONDC & Amazon Karigar',
    howToSave: 'Start with 50g/100g trial tasting packs & QR-code feedback instead of heavy paid ad campaigns.',
    approxSaving: 'Low CAC & faster repeat orders',
  },
];
