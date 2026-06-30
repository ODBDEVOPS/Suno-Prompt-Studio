export interface PromptModuleState {
  era: string;
  genres: string[];
  textures: string[];
  instruments: string[];
  customInstruments: string;
  instrumentTexture: string;
  exclusions: string;
  vocalType: string;
  vocalEmotion: string;
  vocalPhrasing: string;
  bpm: number;
  tempoType: string; // 'swing', 'straight', 'slow-fast', 'fixed'
  postProduction: string[];
  backgroundSound: string;
}

export interface GenerationHistory {
  id: string;
  title: string;
  weakPrompt: string;
  strongPrompt: string;
  createdAt: string;
  tags: string[];
  project: string;
  status: 'Draft' | 'Approved' | 'Mastered';
  imageUrl?: string;
  audioUrl?: string;
}

export interface CriticResult {
  score: number; // out of 100 or 10
  originalPrompt: string;
  enhancedPrompt: string;
  tempoRecommendation: string;
  analysis: {
    precision: 'Weak' | 'Medium' | 'Strong';
    eraDetected: string;
    missingElements: string[];
    redundancies: string[];
  };
  revampedExplanation: string;
}

export interface VibePreset {
  id: string;
  title: string;
  description: string;
  prompt: string;
  imageUrl: string;
  tags: string[];
}
