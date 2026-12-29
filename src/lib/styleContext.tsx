import React, { createContext, useContext, useEffect, useState } from 'react';
import type { AgriThemeId } from './themeContext';

export type StyleCategory = 'all' | 'core' | 'agriculture' | 'anime' | 'modern';

export type UiStyleId =
  // Core (4)
  | 'default-glass'
  | 'classic-editorial'
  | 'normal-clean'
  | 'compact-pro'
  // Agriculture & Nature (12)
  | 'leaf-organic'
  | 'deccan-clay'
  | 'monsoon-ripple'
  | 'rice-terrace'
  | 'bamboo-slat'
  | 'sun-bleached'
  | 'orchard-soft'
  | 'soil-matte'
  | 'raindrop-crystal'
  | 'greenhouse-mist'
  | 'harvest-gold-trim'
  | 'botanical-paper'
  // Anime & Motion FX (14)
  | 'naruto-shonen'
  | 'jujutsu-curse'
  | 'death-note-noir'
  | 'black-clover-grimoire'
  | 'solo-monarch'
  | 'demon-scroll'
  | 'grand-line-bold'
  | 'titan-tactical'
  | 'sakura-petal'
  | 'cyber-mecha'
  | 'manga-ink'
  | 'cel-shaded'
  | 'spirit-glow'
  | 'kawaii-bubble'
  // Modern & Futuristic (10)
  | 'ios-ultra-frost'
  | 'neon-edge'
  | 'brutalist-bold'
  | 'soft-neumorph'
  | 'obsidian-vault'
  | 'hologram-prism'
  | 'retro-terminal'
  | 'velvet-shadow'
  | 'wireframe-tech'
  | 'aurora-pill';

export interface UiStyleMeta {
  id: UiStyleId;
  name: string;
  category: Exclude<StyleCategory, 'all'>;
  note: string;
  radius: string;
  border: string;
  accent: string;
  animated?: boolean;
  pairTheme?: AgriThemeId;
  fontHint?: 'sans' | 'serif' | 'mono';
}

export const UI_STYLES: UiStyleMeta[] = [
  // ---- Core (4) ----
  {
    id: 'default-glass',
    name: 'Default Liquid Glass',
    category: 'core',
    note: 'Balanced frosted glass cards & soft sheen',
    radius: '18px',
    border: '1px solid rgba(255,255,255,0.45)',
    accent: '#10b981',
    pairTheme: 'default',
  },
  {
    id: 'classic-editorial',
    name: 'Classic Editorial',
    category: 'core',
    note: 'Timeless framed edges, warm serif headings',
    radius: '8px',
    border: '1px solid rgba(184,134,11,0.55)',
    accent: '#b8860b',
    pairTheme: 'classic',
    fontHint: 'serif',
  },
  {
    id: 'normal-clean',
    name: 'Normal Minimal',
    category: 'core',
    note: 'Calm flat surface, zero extra shadows',
    radius: '12px',
    border: '1px solid rgba(148,163,184,0.38)',
    accent: '#64748b',
    pairTheme: 'normal',
  },
  {
    id: 'compact-pro',
    name: 'Compact Pro',
    category: 'core',
    note: 'Tight corners & crisp dashboard lines',
    radius: '6px',
    border: '1px solid rgba(16,185,129,0.3)',
    accent: '#059669',
  },

  // ---- Agriculture & Nature (12) ----
  {
    id: 'leaf-organic',
    name: 'Leaf Organic',
    category: 'agriculture',
    note: 'Asymmetric leaf-curved card corners',
    radius: '24px 8px 24px 8px',
    border: '1px solid rgba(22,163,74,0.42)',
    accent: '#16a34a',
    pairTheme: 'emerald',
  },
  {
    id: 'deccan-clay',
    name: 'Deccan Clay',
    category: 'agriculture',
    note: 'Earthy matte warmth & bold rounded frame',
    radius: '16px',
    border: '2px solid rgba(194,65,12,0.4)',
    accent: '#c2410c',
    pairTheme: 'terracotta',
  },
  {
    id: 'monsoon-ripple',
    name: 'Monsoon Ripple',
    category: 'agriculture',
    note: 'Ultra-smooth aqua gloss & misty depth',
    radius: '22px',
    border: '1px solid rgba(14,165,233,0.45)',
    accent: '#0ea5e9',
    animated: true,
    pairTheme: 'monsoon',
  },
  {
    id: 'rice-terrace',
    name: 'Rice Terrace',
    category: 'agriculture',
    note: 'Layered stepped shadow lines',
    radius: '12px',
    border: '1px solid rgba(16,185,129,0.45)',
    accent: '#059669',
    pairTheme: 'emerald',
  },
  {
    id: 'bamboo-slat',
    name: 'Bamboo Slat',
    category: 'agriculture',
    note: 'Sharp vertical natural trim',
    radius: '10px',
    border: '2px solid rgba(101,163,13,0.42)',
    accent: '#65a30d',
    pairTheme: 'bamboo-grove',
  },
  {
    id: 'sun-bleached',
    name: 'Sunlit Cotton',
    category: 'agriculture',
    note: 'Airy translucent light-diffusion glass',
    radius: '20px',
    border: '1px solid rgba(255,255,255,0.8)',
    accent: '#38bdf8',
    pairTheme: 'cotton-dew',
  },
  {
    id: 'orchard-soft',
    name: 'Orchard Soft',
    category: 'agriculture',
    note: 'Plush pillow corners & warm inner glow',
    radius: '28px',
    border: '1px solid rgba(245,158,11,0.38)',
    accent: '#f59e0b',
    pairTheme: 'mango-orchard',
  },
  {
    id: 'soil-matte',
    name: 'Soil Matte',
    category: 'agriculture',
    note: 'Zero blur, solid grounded earth panels',
    radius: '10px',
    border: '1px solid rgba(146,64,14,0.45)',
    accent: '#92400e',
    pairTheme: 'sandalwood',
  },
  {
    id: 'raindrop-crystal',
    name: 'Raindrop Crystal',
    category: 'agriculture',
    note: 'Clear glossy refraction & bright bevels',
    radius: '26px',
    border: '1.5px solid rgba(125,211,252,0.75)',
    accent: '#0284c7',
    pairTheme: 'coconut-coast',
  },
  {
    id: 'greenhouse-mist',
    name: 'Greenhouse Mist',
    category: 'agriculture',
    note: 'Heavy frosted blur with dew rim',
    radius: '18px',
    border: '1px solid rgba(110,231,183,0.52)',
    accent: '#0f766e',
    pairTheme: 'tea-mist',
  },
  {
    id: 'harvest-gold-trim',
    name: 'Harvest Gold Trim',
    category: 'agriculture',
    note: 'Double-glow golden wheat border',
    radius: '16px',
    border: '1.5px solid rgba(234,179,8,0.68)',
    accent: '#eab308',
    pairTheme: 'harvest',
  },
  {
    id: 'botanical-paper',
    name: 'Botanical Paper',
    category: 'agriculture',
    note: 'Editorial field-journal style card',
    radius: '8px',
    border: '1px dashed rgba(21,128,61,0.55)',
    accent: '#15803d',
    pairTheme: 'forest-coffee',
    fontHint: 'serif',
  },

  // ---- Anime & Motion FX (14) ----
  {
    id: 'naruto-shonen',
    name: 'Naruto Chakra FX',
    category: 'anime',
    note: 'Glowing orange & Rasengan blue energy rim',
    radius: '16px 4px 16px 4px',
    border: '2px solid rgba(249,115,22,0.75)',
    accent: '#f97316',
    animated: true,
    pairTheme: 'naruto-chakra',
  },
  {
    id: 'jujutsu-curse',
    name: 'Jujutsu Domain FX',
    category: 'anime',
    note: 'Pulsing violet cursed-energy halo',
    radius: '14px',
    border: '1.5px solid rgba(139,92,246,0.78)',
    accent: '#7c3aed',
    animated: true,
    pairTheme: 'jujutsu-domain',
  },
  {
    id: 'death-note-noir',
    name: 'Death Note Noir',
    category: 'anime',
    note: 'Sharp monochrome ink + crimson apple edge',
    radius: '4px',
    border: '1.5px solid rgba(220,38,38,0.72)',
    accent: '#dc2626',
    animated: true,
    pairTheme: 'death-note',
    fontHint: 'serif',
  },
  {
    id: 'black-clover-grimoire',
    name: 'Black Clover Grimoire',
    category: 'anime',
    note: 'Gilded emerald anti-magic slash corners',
    radius: '6px 18px 6px 18px',
    border: '2px solid rgba(16,185,129,0.74)',
    accent: '#10b981',
    animated: true,
    pairTheme: 'black-clover',
  },
  {
    id: 'solo-monarch',
    name: 'Solo Leveling System',
    category: 'anime',
    note: 'Holographic cobalt & mana-violet HUD glow',
    radius: '8px',
    border: '1.5px solid rgba(59,130,246,0.82)',
    accent: '#3b82f6',
    animated: true,
    pairTheme: 'solo-leveling',
    fontHint: 'mono',
  },
  {
    id: 'demon-scroll',
    name: 'Demon Slayer Scroll',
    category: 'anime',
    note: 'Dual teal-water & flame breathing border',
    radius: '12px',
    border: '2px solid rgba(20,184,166,0.68)',
    accent: '#0f766e',
    animated: true,
    pairTheme: 'demon-slayer',
  },
  {
    id: 'grand-line-bold',
    name: 'Grand Line Poster',
    category: 'anime',
    note: 'Punchy comic sea-adventure shadow',
    radius: '16px',
    border: '2px solid rgba(2,132,199,0.72)',
    accent: '#0284c7',
    animated: true,
    pairTheme: 'one-piece',
  },
  {
    id: 'titan-tactical',
    name: 'Survey Tactical HUD',
    category: 'anime',
    note: 'Beveled scout-corps steel corners',
    radius: '4px',
    border: '2px solid rgba(22,101,52,0.72)',
    accent: '#166534',
    pairTheme: 'attack-titan',
  },
  {
    id: 'sakura-petal',
    name: 'Sakura Petal',
    category: 'anime',
    note: 'Silky blush glass with rounded pill trim',
    radius: '24px',
    border: '1.5px solid rgba(236,72,153,0.52)',
    accent: '#ec4899',
    animated: true,
    pairTheme: 'sakura-breeze',
  },
  {
    id: 'cyber-mecha',
    name: 'Cyber Mecha Frame',
    category: 'anime',
    note: 'Neon cyan cockpit edges & mono accents',
    radius: '4px',
    border: '1.5px solid rgba(6,182,212,0.82)',
    accent: '#06b6d4',
    animated: true,
    pairTheme: 'cyber-tokyo',
    fontHint: 'mono',
  },
  {
    id: 'manga-ink',
    name: 'Manga Ink Panel',
    category: 'anime',
    note: 'Bold black ink borders & offset comic shadow',
    radius: '2px',
    border: '2.5px solid currentColor',
    accent: '#18181b',
  },
  {
    id: 'cel-shaded',
    name: 'Cel-Shaded Pop',
    category: 'anime',
    note: 'Hard offset anime shadow with crisp rim',
    radius: '14px',
    border: '2px solid rgba(15,23,42,0.75)',
    accent: '#f97316',
    pairTheme: 'ocean-shonen',
  },
  {
    id: 'spirit-glow',
    name: 'Spirit Lantern Glow',
    category: 'anime',
    note: 'Warm festival aura drifting around cards',
    radius: '20px',
    border: '1.5px solid rgba(251,146,60,0.62)',
    accent: '#fb923c',
    animated: true,
    pairTheme: 'spirit-lantern',
  },
  {
    id: 'kawaii-bubble',
    name: 'Starlight Bubble',
    category: 'anime',
    note: 'Extra-round dreamy pastel glass',
    radius: '30px',
    border: '2px solid rgba(192,132,252,0.58)',
    accent: '#c084fc',
    pairTheme: 'moon-crystal',
  },

  // ---- Modern & Futuristic (10) ----
  {
    id: 'ios-ultra-frost',
    name: 'Ultra Frost iOS',
    category: 'modern',
    note: 'Extreme gaussian blur & mirror edge',
    radius: '24px',
    border: '1px solid rgba(255,255,255,0.68)',
    accent: '#38bdf8',
  },
  {
    id: 'neon-edge',
    name: 'Neon Edge Pulse',
    category: 'modern',
    note: 'Electric breathing neon border glow',
    radius: '14px',
    border: '1.5px solid rgba(34,211,238,0.82)',
    accent: '#22d3ee',
    animated: true,
  },
  {
    id: 'brutalist-bold',
    name: 'Neo-Brutalist',
    category: 'modern',
    note: 'Sharp zero-radius blocks & hard shadow',
    radius: '0px',
    border: '3px solid currentColor',
    accent: '#facc15',
  },
  {
    id: 'soft-neumorph',
    name: 'Soft Neumorph',
    category: 'modern',
    note: 'Sculpted raised cushion surface',
    radius: '22px',
    border: '1px solid rgba(255,255,255,0.22)',
    accent: '#10b981',
  },
  {
    id: 'obsidian-vault',
    name: 'Obsidian Vault',
    category: 'modern',
    note: 'Deep sleek smoked glass & titanium rim',
    radius: '12px',
    border: '1px solid rgba(148,163,184,0.45)',
    accent: '#94a3b8',
  },
  {
    id: 'hologram-prism',
    name: 'Hologram Prism',
    category: 'modern',
    note: 'Iridescent rainbow shimmer aura',
    radius: '20px',
    border: '1.5px solid rgba(168,85,247,0.62)',
    accent: '#a855f7',
    animated: true,
  },
  {
    id: 'retro-terminal',
    name: 'Retro Terminal',
    category: 'modern',
    note: 'Crisp phosphor-green grid & monospace feel',
    radius: '2px',
    border: '1.5px solid rgba(16,185,129,0.78)',
    accent: '#10b981',
    fontHint: 'mono',
  },
  {
    id: 'velvet-shadow',
    name: 'Velvet Depth',
    category: 'modern',
    note: 'Dramatic soft drop shadows & minimal edge',
    radius: '20px',
    border: '1px solid transparent',
    accent: '#6366f1',
  },
  {
    id: 'wireframe-tech',
    name: 'Wireframe Blueprint',
    category: 'modern',
    note: 'Clear see-through blueprint outlines',
    radius: '6px',
    border: '1.5px dashed rgba(56,189,248,0.68)',
    accent: '#0ea5e9',
    fontHint: 'mono',
  },
  {
    id: 'aurora-pill',
    name: 'Aurora Pill',
    category: 'modern',
    note: 'Soft glowing pill curves & vivid sheen',
    radius: '28px',
    border: '1px solid rgba(52,211,153,0.6)',
    accent: '#34d399',
    animated: true,
  },
];

const VALID_UI_STYLES = new Set<UiStyleId>(UI_STYLES.map((s) => s.id));
const STYLE_STORAGE_KEY_LEGACY = 'agriprofit_ui_style';
type StyleWorkspace = 'farms' | 'value_added';

const getStyleKey = (ws: StyleWorkspace) =>
  ws === 'value_added' ? 'agriprofit_ui_style_va' : 'agriprofit_ui_style_farms';

function readStyleWs(): StyleWorkspace {
  try {
    return localStorage.getItem('agro_workspace_v1') === 'value_added' ? 'value_added' : 'farms';
  } catch {
    return 'farms';
  }
}

function readStyleForWs(ws: StyleWorkspace): UiStyleId {
  try {
    const saved = (localStorage.getItem(getStyleKey(ws)) ?? localStorage.getItem(STYLE_STORAGE_KEY_LEGACY)) as UiStyleId | null;
    if (saved && VALID_UI_STYLES.has(saved)) return saved;
  } catch {
    // Ignore storage errors
  }
  return 'default-glass';
}

interface StyleContextValue {
  uiStyle: UiStyleId;
  setUiStyle: (next: UiStyleId) => void;
  setWorkspace: (ws: StyleWorkspace) => void;
}

const StyleContext = createContext<StyleContextValue | null>(null);

export function StyleProvider({ children }: { children: React.ReactNode }) {
  const [workspace, setWorkspaceState] = useState<StyleWorkspace>(() => readStyleWs());
  const [uiStyle, setUiStyleState] = useState<UiStyleId>(() => readStyleForWs(readStyleWs()));

  const setWorkspace = (ws: StyleWorkspace) => {
    setWorkspaceState(ws);
    setUiStyleState(readStyleForWs(ws));
  };

  useEffect(() => {
    document.documentElement.setAttribute('data-ui-style', uiStyle);
    try {
      localStorage.setItem(getStyleKey(workspace), uiStyle);
    } catch {
      // Ignore storage errors
    }
  }, [uiStyle, workspace]);

  return (
    <StyleContext.Provider value={{ uiStyle, setUiStyle: setUiStyleState, setWorkspace }}>
      {children}
    </StyleContext.Provider>
  );
}

export function useUiStyle(): StyleContextValue {
  const ctx = useContext(StyleContext);
  if (!ctx) throw new Error('useUiStyle must be used inside StyleProvider');
  return ctx;
}
