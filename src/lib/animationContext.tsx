import React, { createContext, useContext, useEffect, useState } from 'react';

export type AnimationCategory = 'all' | 'agriculture' | 'anime';
export type AnimationSpeed = 'calm' | 'normal' | 'fast';
export type AnimationIntensity = 'subtle' | 'medium' | 'vivid';

export type AnimationId =
  | 'none'
  // Agriculture & Nature (18)
  | 'monsoon-rain'
  | 'falling-leaves'
  | 'golden-pollen'
  | 'sunbeam-dawn'
  | 'dew-sparkles'
  | 'firefly-field'
  | 'wheat-sway'
  | 'drip-ripples'
  | 'floating-seeds'
  | 'cloud-drift'
  | 'rainbow-mist'
  | 'soil-embers'
  | 'lotus-petals'
  | 'bamboo-breeze'
  | 'butterfly-meadow'
  | 'wind-swirl'
  | 'sprout-rise'
  | 'starlight-night'
  // Anime FX (12)
  | 'naruto-chakra'
  | 'naruto-rasengan'
  | 'jujutsu-domain'
  | 'death-note-feathers'
  | 'black-clover-slashes'
  | 'solo-shadow-flames'
  | 'sakura-storm'
  | 'demon-water-wave'
  | 'demon-sun-embers'
  | 'one-piece-bubbles'
  | 'cyber-matrix'
  | 'spirit-lanterns';

export interface AnimationMeta {
  id: Exclude<AnimationId, 'none'>;
  name: string;
  category: Exclude<AnimationCategory, 'all'>;
  note: string;
  color: string;
  accent: string;
  symbol: string;
  mode:
    | 'rain'
    | 'fall'
    | 'rise'
    | 'drift'
    | 'sparkle'
    | 'ripple'
    | 'beam'
    | 'ring'
    | 'slash'
    | 'sway'
    | 'bubble';
}

export const ANIMATIONS: AnimationMeta[] = [
  // ---- Agriculture & Nature (18) ----
  { id: 'monsoon-rain', name: 'Monsoon Rain', category: 'agriculture', note: 'Refreshing seasonal rain streaks', color: '#38bdf8', accent: '#0284c7', symbol: '💧', mode: 'rain' },
  { id: 'falling-leaves', name: 'Floating Paddy Leaves', category: 'agriculture', note: 'Fresh green leaves drifting softly', color: '#22c55e', accent: '#15803d', symbol: '🍃', mode: 'fall' },
  { id: 'golden-pollen', name: 'Golden Pollen Drift', category: 'agriculture', note: 'Warm glowing harvest pollen motes', color: '#facc15', accent: '#d97706', symbol: '✨', mode: 'drift' },
  { id: 'sunbeam-dawn', name: 'Harvest Dawn Beams', category: 'agriculture', note: 'Morning sun rays across the farm', color: '#fbbf24', accent: '#f59e0b', symbol: '🌅', mode: 'beam' },
  { id: 'dew-sparkles', name: 'Morning Dew Sparkles', category: 'agriculture', note: 'Twinkling moisture drops on leaves', color: '#67e8f9', accent: '#34d399', symbol: '✦', mode: 'sparkle' },
  { id: 'firefly-field', name: 'Night Farm Fireflies', category: 'agriculture', note: 'Warm fireflies floating at dusk', color: '#bef264', accent: '#eab308', symbol: '●', mode: 'drift' },
  { id: 'wheat-sway', name: 'Golden Wheat Breeze', category: 'agriculture', note: 'Rhythmic gentle wheat stalks sway', color: '#eab308', accent: '#ca8a04', symbol: '🌾', mode: 'sway' },
  { id: 'drip-ripples', name: 'Irrigation Drip Ripples', category: 'agriculture', note: 'Expanding concentric water rings', color: '#06b6d4', accent: '#0891b2', symbol: '◯', mode: 'ripple' },
  { id: 'floating-seeds', name: 'Floating Cotton Seeds', category: 'agriculture', note: 'Airy dandelion & seed fluff', color: '#e2e8f0', accent: '#94a3b8', symbol: '❋', mode: 'rise' },
  { id: 'cloud-drift', name: 'Monsoon Cloud Drift', category: 'agriculture', note: 'Soft passing rain cloud haze', color: '#93c5fd', accent: '#64748b', symbol: '☁', mode: 'beam' },
  { id: 'rainbow-mist', name: 'After-Rain Mist', category: 'agriculture', note: 'Soft prism sheen over green fields', color: '#a7f3d0', accent: '#f9a8d4', symbol: '🌈', mode: 'beam' },
  { id: 'soil-embers', name: 'Red Soil Warm Dust', category: 'agriculture', note: 'Terracotta breeze across dry earth', color: '#ea580c', accent: '#c2410c', symbol: '◆', mode: 'drift' },
  { id: 'lotus-petals', name: 'Lotus Pond Petals', category: 'agriculture', note: 'Soft pink petals over village ponds', color: '#f472b6', accent: '#db2777', symbol: '✿', mode: 'fall' },
  { id: 'bamboo-breeze', name: 'Bamboo Leaf Sway', category: 'agriculture', note: 'Cool jade bamboo shadows swaying', color: '#4ade80', accent: '#166534', symbol: '🎋', mode: 'sway' },
  { id: 'butterfly-meadow', name: 'Meadow Butterflies', category: 'agriculture', note: 'Pollination butterflies fluttering', color: '#fb923c', accent: '#facc15', symbol: '🦋', mode: 'drift' },
  { id: 'wind-swirl', name: 'Harvest Wind Gusts', category: 'agriculture', note: 'Sweeping diagonal breeze lines', color: '#5eead4', accent: '#0d9488', symbol: '〰', mode: 'slash' },
  { id: 'sprout-rise', name: 'Rising Green Sprouts', category: 'agriculture', note: 'Fresh growth floating upward', color: '#10b981', accent: '#84cc16', symbol: '🌱', mode: 'rise' },
  { id: 'starlight-night', name: 'Village Starlight', category: 'agriculture', note: 'Calm twinkling rural night stars', color: '#e0f2fe', accent: '#fde68a', symbol: '★', mode: 'sparkle' },

  // ---- Anime FX (12) ----
  { id: 'naruto-chakra', name: 'Naruto Chakra Orbs', category: 'anime', note: 'Rising sage orange chakra flames', color: '#f97316', accent: '#facc15', symbol: '◉', mode: 'rise' },
  { id: 'naruto-rasengan', name: 'Rasengan Spiral Ring', category: 'anime', note: 'Spinning sky-blue wind rings', color: '#38bdf8', accent: '#2563eb', symbol: '◎', mode: 'ring' },
  { id: 'jujutsu-domain', name: 'Jujutsu Cursed Sparks', category: 'anime', note: 'Violet & crimson cursed energy', color: '#8b5cf6', accent: '#ef4444', symbol: '✦', mode: 'sparkle' },
  { id: 'death-note-feathers', name: 'Death Note Feathers', category: 'anime', note: 'Falling dark crow feathers', color: '#3f3f46', accent: '#dc2626', symbol: '🪶', mode: 'fall' },
  { id: 'black-clover-slashes', name: 'Black Clover Slashes', category: 'anime', note: 'Anti-magic emerald energy streaks', color: '#10b981', accent: '#111827', symbol: '⚡', mode: 'slash' },
  { id: 'solo-shadow-flames', name: 'Solo Leveling Mana', category: 'anime', note: 'Shadow Monarch cobalt & purple fire', color: '#3b82f6', accent: '#a855f7', symbol: '▲', mode: 'rise' },
  { id: 'sakura-storm', name: 'Sakura Blossom Storm', category: 'anime', note: 'Iconic swirling pink anime petals', color: '#ec4899', accent: '#fbcfe8', symbol: '🌸', mode: 'fall' },
  { id: 'demon-water-wave', name: 'Water Breathing Ripples', category: 'anime', note: 'Flowing indigo-cyan water rings', color: '#0ea5e9', accent: '#0f766e', symbol: '◌', mode: 'ripple' },
  { id: 'demon-sun-embers', name: 'Sun Breathing Embers', category: 'anime', note: 'Glowing crimson-gold flame sparks', color: '#ef4444', accent: '#fbbf24', symbol: '🔥', mode: 'rise' },
  { id: 'one-piece-bubbles', name: 'Grand Line Bubbles', category: 'anime', note: 'Sabaody shimmering ocean bubbles', color: '#38bdf8', accent: '#f472b6', symbol: '○', mode: 'bubble' },
  { id: 'cyber-matrix', name: 'Cyber Tokyo Rain', category: 'anime', note: 'Neon cyan & magenta digital drops', color: '#06b6d4', accent: '#e879f9', symbol: '│', mode: 'rain' },
  { id: 'spirit-lanterns', name: 'Spirit Festival Lanterns', category: 'anime', note: 'Warm glowing lanterns ascending', color: '#fb923c', accent: '#fde047', symbol: '🏮', mode: 'rise' },
];

const VALID_IDS = new Set<string>(['none', ...ANIMATIONS.map((a) => a.id)]);
const KEY_ID = 'agriprofit_fx_anim';
const KEY_SPEED = 'agriprofit_fx_speed';
const KEY_INTENSITY = 'agriprofit_fx_intensity';

type AnimWorkspace = 'farms' | 'value_added';

const animKey = (base: string, ws: AnimWorkspace) => (ws === 'value_added' ? `${base}_va` : `${base}_farms`);

function readAnimWs(): AnimWorkspace {
  try {
    return localStorage.getItem('agro_workspace_v1') === 'value_added' ? 'value_added' : 'farms';
  } catch {
    return 'farms';
  }
}

function readAnimId(ws: AnimWorkspace): AnimationId {
  try {
    const saved = localStorage.getItem(animKey(KEY_ID, ws)) ?? localStorage.getItem(KEY_ID);
    if (saved && VALID_IDS.has(saved)) return saved as AnimationId;
  } catch {
    // Ignore storage errors
  }
  return 'none';
}

function readAnimSpeed(ws: AnimWorkspace): AnimationSpeed {
  try {
    const saved = localStorage.getItem(animKey(KEY_SPEED, ws)) ?? localStorage.getItem(KEY_SPEED);
    if (saved === 'calm' || saved === 'normal' || saved === 'fast') return saved;
  } catch {
    // Ignore storage errors
  }
  return 'normal';
}

function readAnimIntensity(ws: AnimWorkspace): AnimationIntensity {
  try {
    const saved = localStorage.getItem(animKey(KEY_INTENSITY, ws)) ?? localStorage.getItem(KEY_INTENSITY);
    if (saved === 'subtle' || saved === 'medium' || saved === 'vivid') return saved;
  } catch {
    // Ignore storage errors
  }
  return 'medium';
}

interface AnimationContextValue {
  animation: AnimationId;
  setAnimation: (id: AnimationId) => void;
  speed: AnimationSpeed;
  setSpeed: (s: AnimationSpeed) => void;
  intensity: AnimationIntensity;
  setIntensity: (i: AnimationIntensity) => void;
  setWorkspace: (ws: AnimWorkspace) => void;
}

const AnimationContext = createContext<AnimationContextValue | null>(null);

export function AnimationProvider({ children }: { children: React.ReactNode }) {
  const [workspace, setWorkspaceState] = useState<AnimWorkspace>(() => readAnimWs());
  const [animation, setAnimationState] = useState<AnimationId>(() => readAnimId(readAnimWs()));
  const [speed, setSpeedState] = useState<AnimationSpeed>(() => readAnimSpeed(readAnimWs()));
  const [intensity, setIntensityState] = useState<AnimationIntensity>(() => readAnimIntensity(readAnimWs()));

  const setWorkspace = (ws: AnimWorkspace) => {
    setWorkspaceState(ws);
    setAnimationState(readAnimId(ws));
    setSpeedState(readAnimSpeed(ws));
    setIntensityState(readAnimIntensity(ws));
  };

  useEffect(() => {
    try {
      localStorage.setItem(animKey(KEY_ID, workspace), animation);
    } catch {
      // Ignore storage errors
    }
  }, [animation, workspace]);

  useEffect(() => {
    try {
      localStorage.setItem(animKey(KEY_SPEED, workspace), speed);
    } catch {
      // Ignore storage errors
    }
  }, [speed, workspace]);

  useEffect(() => {
    try {
      localStorage.setItem(animKey(KEY_INTENSITY, workspace), intensity);
    } catch {
      // Ignore storage errors
    }
  }, [intensity, workspace]);

  return (
    <AnimationContext.Provider
      value={{
        animation,
        setAnimation: setAnimationState,
        speed,
        setSpeed: setSpeedState,
        intensity,
        setIntensity: setIntensityState,
        setWorkspace,
      }}
    >
      {children}
    </AnimationContext.Provider>
  );
}

export function useAppAnimation(): AnimationContextValue {
  const ctx = useContext(AnimationContext);
  if (!ctx) throw new Error('useAppAnimation must be used inside AnimationProvider');
  return ctx;
}
