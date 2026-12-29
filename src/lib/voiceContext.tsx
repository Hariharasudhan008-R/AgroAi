import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export type VoiceGender = 'male' | 'female';

export interface AiVoiceModel {
  id: string;
  name: string;
  gender: VoiceGender;
  apiVoice: string;
  tagline: string;
  style: string;
  fallbackPitch: number;
  fallbackRate: number;
}

/**
 * 10 AI Voice Models: 5 Male + 5 Female
 * Mapped to authentic Gemini TTS voices with distinct speaking personas.
 */
export const AI_VOICE_MODELS: AiVoiceModel[] = [
  // 5 Male Voices
  {
    id: 'm_arjun',
    name: 'Arjun',
    gender: 'male',
    apiVoice: 'Charon',
    tagline: 'Deep, calm agronomy expert',
    style: 'Warm, deep, reassuring male agricultural scientist speaking clearly and calmly.',
    fallbackPitch: 0.88,
    fallbackRate: 0.96,
  },
  {
    id: 'm_karthik',
    name: 'Karthik',
    gender: 'male',
    apiVoice: 'Fenrir',
    tagline: 'Bold, energetic field mentor',
    style: 'Confident, energetic, friendly male farming mentor speaking with crisp clarity.',
    fallbackPitch: 0.92,
    fallbackRate: 1.02,
  },
  {
    id: 'm_vikram',
    name: 'Vikram',
    gender: 'male',
    apiVoice: 'Orus',
    tagline: 'Clear news & policy narrator',
    style: 'Authoritative, steady male broadcast narrator presenting government agri updates clearly.',
    fallbackPitch: 0.85,
    fallbackRate: 0.98,
  },
  {
    id: 'm_rohan',
    name: 'Rohan',
    gender: 'male',
    apiVoice: 'Puck',
    tagline: 'Friendly, youthful guide',
    style: 'Approachable, upbeat young male guide explaining modern farming simply.',
    fallbackPitch: 1.02,
    fallbackRate: 1.03,
  },
  {
    id: 'm_surya',
    name: 'Surya',
    gender: 'male',
    apiVoice: 'Enceladus',
    tagline: 'Soft, patient trainer',
    style: 'Gentle, patient, articulate male trainer speaking slowly for easy step-by-step learning.',
    fallbackPitch: 0.94,
    fallbackRate: 0.92,
  },
  // 5 Female Voices
  {
    id: 'f_ananya',
    name: 'Ananya',
    gender: 'female',
    apiVoice: 'Kore',
    tagline: 'Warm, balanced default advisor',
    style: 'Warm, clear, trustworthy female Indian agricultural advisor speaking naturally.',
    fallbackPitch: 1.06,
    fallbackRate: 0.98,
  },
  {
    id: 'f_kavya',
    name: 'Kavya',
    gender: 'female',
    apiVoice: 'Aoede',
    tagline: 'Bright, expressive narrator',
    style: 'Clear, lively, melodic female documentary narrator ideal for demo videos.',
    fallbackPitch: 1.12,
    fallbackRate: 1.0,
  },
  {
    id: 'f_meera',
    name: 'Meera',
    gender: 'female',
    apiVoice: 'Leda',
    tagline: 'Calm, gentle educator',
    style: 'Soft, soothing, patient female educator explaining soil and organic care clearly.',
    fallbackPitch: 1.08,
    fallbackRate: 0.94,
  },
  {
    id: 'f_priya',
    name: 'Priya',
    gender: 'female',
    apiVoice: 'Zephyr',
    tagline: 'Crisp, fast briefing voice',
    style: 'Polished, energetic, concise female assistant delivering market and weather updates.',
    fallbackPitch: 1.14,
    fallbackRate: 1.04,
  },
  {
    id: 'f_divya',
    name: 'Divya',
    gender: 'female',
    apiVoice: 'Callirrhoe',
    tagline: 'Mature, authoritative anchor',
    style: 'Composed, credible, warm senior female anchor presenting official agricultural rules.',
    fallbackPitch: 1.0,
    fallbackRate: 0.96,
  },
];

export type DashboardWorkspace = 'farms' | 'value_added';

const STORAGE_KEY_LEGACY = 'agriprofit_ai_voice_id';
const getVoiceStorageKey = (ws: DashboardWorkspace) =>
  ws === 'value_added' ? 'agriprofit_ai_voice_id_va' : 'agriprofit_ai_voice_id_farms';

function readInitialWorkspace(): DashboardWorkspace {
  try {
    return localStorage.getItem('agro_workspace_v1') === 'value_added' ? 'value_added' : 'farms';
  } catch {
    return 'farms';
  }
}

function readVoiceForWorkspace(ws: DashboardWorkspace): string {
  try {
    const saved = localStorage.getItem(getVoiceStorageKey(ws)) ?? localStorage.getItem(STORAGE_KEY_LEGACY);
    if (saved && AI_VOICE_MODELS.some((v) => v.id === saved)) return saved;
  } catch {
    // Ignore storage access errors
  }
  return ws === 'value_added' ? 'f_kavya' : 'f_ananya';
}

interface VoiceContextValue {
  voiceId: string;
  voice: AiVoiceModel;
  voices: AiVoiceModel[];
  maleVoices: AiVoiceModel[];
  femaleVoices: AiVoiceModel[];
  setVoiceId: (id: string) => void;
  workspace: DashboardWorkspace;
  setWorkspace: (ws: DashboardWorkspace) => void;
}

const VoiceContext = createContext<VoiceContextValue | null>(null);

export function VoiceProvider({ children }: { children: ReactNode }) {
  const [workspace, setWorkspaceState] = useState<DashboardWorkspace>(() => readInitialWorkspace());
  const [voiceId, setVoiceIdState] = useState<string>(() => readVoiceForWorkspace(readInitialWorkspace()));

  const setWorkspace = (ws: DashboardWorkspace) => {
    setWorkspaceState(ws);
    setVoiceIdState(readVoiceForWorkspace(ws));
  };

  useEffect(() => {
    try {
      localStorage.setItem(getVoiceStorageKey(workspace), voiceId);
    } catch {
      // Ignore storage quota errors
    }
  }, [voiceId, workspace]);

  const value = useMemo<VoiceContextValue>(() => {
    const voice = AI_VOICE_MODELS.find((v) => v.id === voiceId) ?? AI_VOICE_MODELS[5];
    return {
      voiceId: voice.id,
      voice,
      voices: AI_VOICE_MODELS,
      maleVoices: AI_VOICE_MODELS.filter((v) => v.gender === 'male'),
      femaleVoices: AI_VOICE_MODELS.filter((v) => v.gender === 'female'),
      setVoiceId: (id: string) => {
        if (AI_VOICE_MODELS.some((v) => v.id === id)) setVoiceIdState(id);
      },
      workspace,
      setWorkspace,
    };
  }, [voiceId, workspace]);

  return <VoiceContext.Provider value={value}>{children}</VoiceContext.Provider>;
}

export function useAiVoice() {
  const ctx = useContext(VoiceContext);
  if (!ctx) throw new Error('useAiVoice must be used inside VoiceProvider');
  return ctx;
}
