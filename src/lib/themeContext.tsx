import React, { createContext, useContext, useEffect, useState } from 'react';

export type AppTheme = 'dark' | 'light';

export type ThemeCategory =
  | 'all'
  | 'classic'
  | 'agriculture'
  | 'industry'
  | 'technology'
  | 'anime';

export type AgriThemeId =
  // Core (3)
  | 'default'
  | 'classic'
  | 'normal'
  // Agriculture (18)
  | 'emerald'
  | 'monsoon'
  | 'harvest'
  | 'terracotta'
  | 'saffron'
  | 'tea-mist'
  | 'cotton-dew'
  | 'forest-coffee'
  | 'coconut-coast'
  | 'sunrise-millet'
  | 'bamboo-grove'
  | 'lavender-valley'
  | 'sunflower-field'
  | 'mango-orchard'
  | 'sandalwood'
  | 'pepper-vine'
  | 'lotus-pond'
  | 'desert-dates'
  | 'cardamom-hills'
  | 'pomegranate-ruby'
  // Agriculture Expansion (+10)
  | 'paddy-dawn'
  | 'sugarcane-cane'
  | 'turmeric-curcuma'
  | 'arecanut-grove'
  | 'black-soil-cotton'
  | 'jasmine-madurai'
  | 'banana-leaf'
  | 'organic-humus'
  | 'apple-himachal'
  | 'coastal-cashew'
  // Industry & Food Processing (+10)
  | 'steel-mill'
  | 'cold-chain-ice'
  | 'copper-boiler'
  | 'pack-kraft'
  | 'espresso-roast'
  | 'stainless-dairy'
  | 'spice-foundry'
  | 'solar-plant'
  | 'grain-silo'
  | 'export-cargo'
  // Technology & AgriTech AI (+10)
  | 'ai-neural-jade'
  | 'drone-lidar'
  | 'satellite-ndvi'
  | 'quantum-cobalt'
  | 'iot-sensor-mesh'
  | 'hydro-led-violet'
  | 'bio-lab-cyan'
  | 'blockchain-trace'
  | 'precision-carbon'
  | 'edge-silicon'
  // Anime (17)
  | 'naruto-chakra'
  | 'jujutsu-domain'
  | 'death-note'
  | 'black-clover'
  | 'solo-leveling'
  | 'demon-slayer'
  | 'one-piece'
  | 'attack-titan'
  | 'sakura-breeze'
  | 'matcha-meadow'
  | 'cyber-tokyo'
  | 'ocean-shonen'
  | 'moon-crystal'
  | 'flame-spirit'
  | 'spirit-lantern'
  | 'sky-castle'
  | 'aurora-shinobi';

export interface AgriThemeMeta {
  id: AgriThemeId;
  name: string;
  shortLabel: string;
  cropNote: string;
  category: Exclude<ThemeCategory, 'all'>;
  swatch: string;
  swatchAccent: string;
  animated?: boolean;
}

export const AGRI_THEMES: AgriThemeMeta[] = [
  // ---- Core / Standard (3) ----
  {
    id: 'default',
    name: 'Default',
    shortLabel: 'Default',
    cropNote: 'Balanced AgriProfit glass',
    category: 'classic',
    swatch: '#059669',
    swatchAccent: '#10b981',
  },
  {
    id: 'classic',
    name: 'Classic',
    shortLabel: 'Classic',
    cropNote: 'Timeless ivory, navy & brass',
    category: 'classic',
    swatch: '#1e3a5f',
    swatchAccent: '#b8860b',
  },
  {
    id: 'normal',
    name: 'Normal',
    shortLabel: 'Normal',
    cropNote: 'Clean minimal neutral slate',
    category: 'classic',
    swatch: '#475569',
    swatchAccent: '#94a3b8',
  },

  // ---- Agriculture (18) ----
  {
    id: 'emerald',
    name: 'Paddy Emerald',
    shortLabel: 'Paddy',
    cropNote: 'Monsoon rice fields',
    category: 'agriculture',
    swatch: '#10b981',
    swatchAccent: '#e8a838',
  },
  {
    id: 'monsoon',
    name: 'Monsoon Sky',
    shortLabel: 'Monsoon',
    cropNote: 'Rain clouds & canal water',
    category: 'agriculture',
    swatch: '#0ea5e9',
    swatchAccent: '#14b8a6',
  },
  {
    id: 'harvest',
    name: 'Golden Harvest',
    shortLabel: 'Harvest',
    cropNote: 'Wheat & ripe turmeric gold',
    category: 'agriculture',
    swatch: '#d97706',
    swatchAccent: '#eab308',
  },
  {
    id: 'terracotta',
    name: 'Red Soil',
    shortLabel: 'Red Soil',
    cropNote: 'Deccan laterite earth',
    category: 'agriculture',
    swatch: '#c2410c',
    swatchAccent: '#f59e0b',
  },
  {
    id: 'saffron',
    name: 'Saffron Spice',
    shortLabel: 'Saffron',
    cropNote: 'Marigold & Kashmiri saffron',
    category: 'agriculture',
    swatch: '#ea580c',
    swatchAccent: '#fbbf24',
  },
  {
    id: 'tea-mist',
    name: 'Nilgiri Tea Mist',
    shortLabel: 'Tea Mist',
    cropNote: 'Hill tea estates & eucalyptus',
    category: 'agriculture',
    swatch: '#0f766e',
    swatchAccent: '#6ee7b7',
  },
  {
    id: 'cotton-dew',
    name: 'Cotton Morning',
    shortLabel: 'Cotton',
    cropNote: 'Cool morning dew & slate',
    category: 'agriculture',
    swatch: '#3b82f6',
    swatchAccent: '#38bdf8',
  },
  {
    id: 'forest-coffee',
    name: 'Ghats Coffee',
    shortLabel: 'Coffee',
    cropNote: 'Shaded estate moss & bean',
    category: 'agriculture',
    swatch: '#15803d',
    swatchAccent: '#a16207',
  },
  {
    id: 'coconut-coast',
    name: 'Coconut Coast',
    shortLabel: 'Coconut',
    cropNote: 'Lagoon aqua & palm green',
    category: 'agriculture',
    swatch: '#0891b2',
    swatchAccent: '#22c55e',
  },
  {
    id: 'sunrise-millet',
    name: 'Sunrise Millet',
    shortLabel: 'Millet',
    cropNote: 'Dryland dawn & pearl millet',
    category: 'agriculture',
    swatch: '#be185d',
    swatchAccent: '#f59e0b',
  },
  {
    id: 'bamboo-grove',
    name: 'Bamboo Grove',
    shortLabel: 'Bamboo',
    cropNote: 'Misty jade & fresh shoots',
    category: 'agriculture',
    swatch: '#16a34a',
    swatchAccent: '#84cc16',
  },
  {
    id: 'lavender-valley',
    name: 'Lavender Valley',
    shortLabel: 'Lavender',
    cropNote: 'Kashmiri lavender & sage',
    category: 'agriculture',
    swatch: '#7c3aed',
    swatchAccent: '#a78bfa',
  },
  {
    id: 'sunflower-field',
    name: 'Sunflower Field',
    shortLabel: 'Sunflower',
    cropNote: 'Bright oilseed gold & sky',
    category: 'agriculture',
    swatch: '#ca8a04',
    swatchAccent: '#facc15',
  },
  {
    id: 'mango-orchard',
    name: 'Mango Orchard',
    shortLabel: 'Mango',
    cropNote: 'Ripe Alphonso & canopy leaf',
    category: 'agriculture',
    swatch: '#f59e0b',
    swatchAccent: '#16a34a',
  },
  {
    id: 'sandalwood',
    name: 'Sandalwood Earth',
    shortLabel: 'Sandalwood',
    cropNote: 'Mysore timber & soft olive',
    category: 'agriculture',
    swatch: '#92400e',
    swatchAccent: '#65a30d',
  },
  {
    id: 'pepper-vine',
    name: 'Pepper Vine',
    shortLabel: 'Pepper',
    cropNote: 'Malabar spice loam & vine',
    category: 'agriculture',
    swatch: '#3f6212',
    swatchAccent: '#a3e635',
  },
  {
    id: 'lotus-pond',
    name: 'Lotus Pond',
    shortLabel: 'Lotus',
    cropNote: 'Village pond rose & teal',
    category: 'agriculture',
    swatch: '#db2777',
    swatchAccent: '#14b8a6',
  },
  {
    id: 'desert-dates',
    name: 'Thar Date Palm',
    shortLabel: 'Dates',
    cropNote: 'Warm sand dunes & oasis',
    category: 'agriculture',
    swatch: '#b45309',
    swatchAccent: '#0d9488',
  },
  {
    id: 'cardamom-hills',
    name: 'Cardamom Hills',
    shortLabel: 'Cardamom',
    cropNote: 'Western Ghats spice mist & amber',
    category: 'agriculture',
    swatch: '#047857',
    swatchAccent: '#d97706',
  },
  {
    id: 'pomegranate-ruby',
    name: 'Ruby Orchard',
    shortLabel: 'Ruby',
    cropNote: 'Pomegranate crimson & lush sage',
    category: 'agriculture',
    swatch: '#9f1239',
    swatchAccent: '#16a34a',
  },

  // ---- Agriculture Expansion (+10) ----
  {
    id: 'paddy-dawn',
    name: 'Paddy Dawn',
    shortLabel: 'PaddyDawn',
    cropNote: 'Morning mist over rice bunds',
    category: 'agriculture',
    swatch: '#15803d',
    swatchAccent: '#bef264',
  },
  {
    id: 'sugarcane-cane',
    name: 'Sugarcane Gold',
    shortLabel: 'Cane',
    cropNote: 'Jaggery amber & tall cane leaf',
    category: 'agriculture',
    swatch: '#a16207',
    swatchAccent: '#4ade80',
  },
  {
    id: 'turmeric-curcuma',
    name: 'Turmeric Root',
    shortLabel: 'Turmeric',
    cropNote: 'Erode curcumin gold & warm leaf',
    category: 'agriculture',
    swatch: '#ca8a04',
    swatchAccent: '#c2410c',
  },
  {
    id: 'arecanut-grove',
    name: 'Arecanut Grove',
    shortLabel: 'Arecanut',
    cropNote: 'Deep palm canopy & monsoon loam',
    category: 'agriculture',
    swatch: '#14532d',
    swatchAccent: '#22c55e',
  },
  {
    id: 'black-soil-cotton',
    name: 'Black Soil Cotton',
    shortLabel: 'Regur',
    cropNote: 'Deccan regur charcoal & boll white',
    category: 'agriculture',
    swatch: '#334155',
    swatchAccent: '#10b981',
  },
  {
    id: 'jasmine-madurai',
    name: 'Madurai Jasmine',
    shortLabel: 'Jasmine',
    cropNote: 'Fragrant white petals & vine green',
    category: 'agriculture',
    swatch: '#0d9488',
    swatchAccent: '#fde68a',
  },
  {
    id: 'banana-leaf',
    name: 'Banana Leaf',
    shortLabel: 'Banana',
    cropNote: 'Fresh plantain emerald & lime sheen',
    category: 'agriculture',
    swatch: '#16a34a',
    swatchAccent: '#facc15',
  },
  {
    id: 'organic-humus',
    name: 'Organic Humus',
    shortLabel: 'Humus',
    cropNote: 'Rich vermicompost earth & moss',
    category: 'agriculture',
    swatch: '#713f12',
    swatchAccent: '#65a30d',
  },
  {
    id: 'apple-himachal',
    name: 'Himalayan Apple',
    shortLabel: 'Apple',
    cropNote: 'Crisp orchard red & mountain pine',
    category: 'agriculture',
    swatch: '#b91c1c',
    swatchAccent: '#15803d',
  },
  {
    id: 'coastal-cashew',
    name: 'Coastal Cashew',
    shortLabel: 'Cashew',
    cropNote: 'Konkan red stone & sea breeze',
    category: 'agriculture',
    swatch: '#9a3412',
    swatchAccent: '#0ea5e9',
  },

  // ---- Industry & Food Processing (+10) ----
  {
    id: 'steel-mill',
    name: 'Steel Mill',
    shortLabel: 'Steel',
    cropNote: 'Brushed alloy & precision cobalt',
    category: 'industry',
    swatch: '#334155',
    swatchAccent: '#38bdf8',
  },
  {
    id: 'cold-chain-ice',
    name: 'Cold Chain Frost',
    shortLabel: 'ColdChain',
    cropNote: 'Cryo storage ice & glacier blue',
    category: 'industry',
    swatch: '#0284c7',
    swatchAccent: '#67e8f9',
  },
  {
    id: 'copper-boiler',
    name: 'Copper Distillation',
    shortLabel: 'Copper',
    cropNote: 'Essential oil still & burnished brass',
    category: 'industry',
    swatch: '#b45309',
    swatchAccent: '#f97316',
  },
  {
    id: 'pack-kraft',
    name: 'Kraft Packaging',
    shortLabel: 'Kraft',
    cropNote: 'Eco carton kraft & forest ink',
    category: 'industry',
    swatch: '#92400e',
    swatchAccent: '#16a34a',
  },
  {
    id: 'espresso-roast',
    name: 'Coffee Roastery',
    shortLabel: 'Roastery',
    cropNote: 'Dark roast bean & crema caramel',
    category: 'industry',
    swatch: '#451a03',
    swatchAccent: '#d97706',
  },
  {
    id: 'stainless-dairy',
    name: 'Stainless Dairy',
    shortLabel: 'Dairy',
    cropNote: 'Clean pasteurizer silver & sky milk',
    category: 'industry',
    swatch: '#475569',
    swatchAccent: '#0ea5e9',
  },
  {
    id: 'spice-foundry',
    name: 'Spice Foundry',
    shortLabel: 'Foundry',
    cropNote: 'Industrial masala ember & bronze',
    category: 'industry',
    swatch: '#991b1b',
    swatchAccent: '#f59e0b',
  },
  {
    id: 'solar-plant',
    name: 'Solar Agro Plant',
    shortLabel: 'Solar',
    cropNote: 'PV inverter blue & clean sun gold',
    category: 'industry',
    swatch: '#1d4ed8',
    swatchAccent: '#eab308',
  },
  {
    id: 'grain-silo',
    name: 'Grain Silo Slate',
    shortLabel: 'Silo',
    cropNote: 'Galvanized steel & golden wheat',
    category: 'industry',
    swatch: '#52525b',
    swatchAccent: '#fbbf24',
  },
  {
    id: 'export-cargo',
    name: 'Maritime Export',
    shortLabel: 'Export',
    cropNote: 'APEDA container navy & signal teal',
    category: 'industry',
    swatch: '#1e3a8a',
    swatchAccent: '#14b8a6',
  },

  // ---- Technology & AgriTech AI (+10) ----
  {
    id: 'ai-neural-jade',
    name: 'AI Neural Jade',
    shortLabel: 'NeuralAI',
    cropNote: 'Smart crop neural matrix & emerald',
    category: 'technology',
    swatch: '#059669',
    swatchAccent: '#22d3ee',
    animated: true,
  },
  {
    id: 'drone-lidar',
    name: 'Drone LiDAR',
    shortLabel: 'LiDAR',
    cropNote: 'Aerial spray scan & laser teal',
    category: 'technology',
    swatch: '#0f766e',
    swatchAccent: '#38bdf8',
    animated: true,
  },
  {
    id: 'satellite-ndvi',
    name: 'Satellite NDVI',
    shortLabel: 'NDVI',
    cropNote: 'Orbital crop-health infrared & lime',
    category: 'technology',
    swatch: '#1e40af',
    swatchAccent: '#84cc16',
  },
  {
    id: 'quantum-cobalt',
    name: 'Quantum Cobalt',
    shortLabel: 'Quantum',
    cropNote: 'Forecasting compute blue & violet',
    category: 'technology',
    swatch: '#2563eb',
    swatchAccent: '#8b5cf6',
    animated: true,
  },
  {
    id: 'iot-sensor-mesh',
    name: 'IoT Sensor Mesh',
    shortLabel: 'IoTMesh',
    cropNote: 'Soil moisture nodes & amber pulse',
    category: 'technology',
    swatch: '#0e7490',
    swatchAccent: '#f59e0b',
  },
  {
    id: 'hydro-led-violet',
    name: 'Hydroponic LED',
    shortLabel: 'HydroLED',
    cropNote: 'Vertical farm full-spectrum grow glow',
    category: 'technology',
    swatch: '#7e22ce',
    swatchAccent: '#ec4899',
    animated: true,
  },
  {
    id: 'bio-lab-cyan',
    name: 'BioLab Cyan',
    shortLabel: 'BioLab',
    cropNote: 'Tissue culture sterile glass & mint',
    category: 'technology',
    swatch: '#06b6d4',
    swatchAccent: '#10b981',
  },
  {
    id: 'blockchain-trace',
    name: 'Ledger Trace',
    shortLabel: 'Ledger',
    cropNote: 'Farm-to-export QR trust indigo',
    category: 'technology',
    swatch: '#3730a3',
    swatchAccent: '#2dd4bf',
  },
  {
    id: 'precision-carbon',
    name: 'Carbon Telemetry',
    shortLabel: 'Telemetry',
    cropNote: 'Matte cockpit carbon & emerald HUD',
    category: 'technology',
    swatch: '#18181b',
    swatchAccent: '#34d399',
  },
  {
    id: 'edge-silicon',
    name: 'Edge Silicon',
    shortLabel: 'Silicon',
    cropNote: 'Microchip circuit teal & electric gold',
    category: 'technology',
    swatch: '#0f172a',
    swatchAccent: '#06b6d4',
    animated: true,
  },

  // ---- Iconic Animated Anime (8) ----
  {
    id: 'naruto-chakra',
    name: 'Naruto Chakra',
    shortLabel: 'Naruto',
    cropNote: 'Rasengan blue & sage orange aura',
    category: 'anime',
    swatch: '#f97316',
    swatchAccent: '#38bdf8',
    animated: true,
  },
  {
    id: 'jujutsu-domain',
    name: 'Jujutsu Kaisen',
    shortLabel: 'JJK',
    cropNote: 'Domain violet & cursed crimson',
    category: 'anime',
    swatch: '#7c3aed',
    swatchAccent: '#ef4444',
    animated: true,
  },
  {
    id: 'death-note',
    name: 'Death Note',
    shortLabel: 'DeathNote',
    cropNote: 'Noir ink & crimson apple pulse',
    category: 'anime',
    swatch: '#18181b',
    swatchAccent: '#dc2626',
    animated: true,
  },
  {
    id: 'black-clover',
    name: 'Black Clover',
    shortLabel: 'Clover',
    cropNote: 'Anti-magic emerald & grimoire gold',
    category: 'anime',
    swatch: '#111827',
    swatchAccent: '#10b981',
    animated: true,
  },
  {
    id: 'solo-leveling',
    name: 'Solo Leveling',
    shortLabel: 'Monarch',
    cropNote: 'Shadow Monarch cobalt & mana glow',
    category: 'anime',
    swatch: '#1d4ed8',
    swatchAccent: '#a855f7',
    animated: true,
  },
  {
    id: 'demon-slayer',
    name: 'Demon Slayer',
    shortLabel: 'Slayer',
    cropNote: 'Sun flame & water breathing flow',
    category: 'anime',
    swatch: '#0f766e',
    swatchAccent: '#f97316',
    animated: true,
  },
  {
    id: 'one-piece',
    name: 'Grand Line',
    shortLabel: 'Voyage',
    cropNote: 'Ocean azure & straw-hat gold',
    category: 'anime',
    swatch: '#0284c7',
    swatchAccent: '#ef4444',
    animated: true,
  },
  {
    id: 'attack-titan',
    name: 'Survey Horizon',
    shortLabel: 'Horizon',
    cropNote: 'Cloak emerald & dawn steel sky',
    category: 'anime',
    swatch: '#166534',
    swatchAccent: '#64748b',
    animated: true,
  },

  // ---- Anime Inspired (9) ----
  {
    id: 'sakura-breeze',
    name: 'Sakura Breeze',
    shortLabel: 'Sakura',
    cropNote: 'Anime petals & soft sky',
    category: 'anime',
    swatch: '#ec4899',
    swatchAccent: '#f9a8d4',
  },
  {
    id: 'matcha-meadow',
    name: 'Matcha Meadow',
    shortLabel: 'Matcha',
    cropNote: 'Storybook green hills & cream',
    category: 'anime',
    swatch: '#4d7c0f',
    swatchAccent: '#86efac',
  },
  {
    id: 'cyber-tokyo',
    name: 'Cyber Tokyo',
    shortLabel: 'Cyber',
    cropNote: 'Neon cyan & magenta glow',
    category: 'anime',
    swatch: '#06b6d4',
    swatchAccent: '#e879f9',
  },
  {
    id: 'ocean-shonen',
    name: 'Ocean Shonen',
    shortLabel: 'Ocean',
    cropNote: 'Grand azure sea & coral',
    category: 'anime',
    swatch: '#2563eb',
    swatchAccent: '#f97316',
  },
  {
    id: 'moon-crystal',
    name: 'Moon Crystal',
    shortLabel: 'Crystal',
    cropNote: 'Twilight violet & starlight',
    category: 'anime',
    swatch: '#6366f1',
    swatchAccent: '#c084fc',
  },
  {
    id: 'flame-spirit',
    name: 'Flame Spirit',
    shortLabel: 'Flame',
    cropNote: 'Crimson ember & hero gold',
    category: 'anime',
    swatch: '#dc2626',
    swatchAccent: '#fbbf24',
  },
  {
    id: 'spirit-lantern',
    name: 'Spirit Lantern',
    shortLabel: 'Lantern',
    cropNote: 'Festival lantern & indigo',
    category: 'anime',
    swatch: '#4338ca',
    swatchAccent: '#fb923c',
  },
  {
    id: 'sky-castle',
    name: 'Sky Castle',
    shortLabel: 'Sky',
    cropNote: 'Cloud cerulean & brass',
    category: 'anime',
    swatch: '#0284c7',
    swatchAccent: '#facc15',
  },
  {
    id: 'aurora-shinobi',
    name: 'Aurora Shinobi',
    shortLabel: 'Shinobi',
    cropNote: 'Night navy & jade aurora',
    category: 'anime',
    swatch: '#0f172a',
    swatchAccent: '#2dd4bf',
  },
];

const VALID_AGRI_THEMES = new Set<AgriThemeId>(AGRI_THEMES.map((t) => t.id));

interface ThemeContextValue {
  theme: AppTheme;
  toggleTheme: () => void;
  setTheme: (next: AppTheme) => void;
  agriTheme: AgriThemeId;
  setAgriTheme: (next: AgriThemeId) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);
const STORAGE_KEY = 'agriprofit_theme';
const AGRI_STORAGE_KEY = 'agriprofit_agri_theme';

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<AppTheme>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {
      // Ignore storage errors
    }
    return 'dark';
  });

  const [agriTheme, setAgriThemeState] = useState<AgriThemeId>(() => {
    try {
      const saved = localStorage.getItem(AGRI_STORAGE_KEY) as AgriThemeId | null;
      if (saved && VALID_AGRI_THEMES.has(saved)) return saved;
    } catch {
      // Ignore storage errors
    }
    return 'emerald';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-agri-theme', agriTheme);
    try {
      localStorage.setItem(AGRI_STORAGE_KEY, agriTheme);
    } catch {
      // Ignore storage errors
    }
  }, [agriTheme]);

  const setTheme = (next: AppTheme) => setThemeState(next);
  const toggleTheme = () => setThemeState((prev) => (prev === 'dark' ? 'light' : 'dark'));
  const setAgriTheme = (next: AgriThemeId) => setAgriThemeState(next);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme, agriTheme, setAgriTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}
