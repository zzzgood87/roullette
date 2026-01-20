export interface Participant {
  id: string;
  name: string;
  weight: number;
  count: number;
  eliminated: boolean;
  color: string;
}

export interface RouletteSettings {
  skipToRemaining: number;
  animationSpeed: 'slow' | 'medium' | 'fast';
  effectType: 'confetti' | 'fireworks' | 'sparkles' | 'none';
  darkMode: boolean;
  autoSave: boolean;
}

export interface RouletteState {
  participants: Participant[];
  isRunning: boolean;
  isPaused: boolean;
  currentRound: number;
  totalRounds: number;
  winner: Participant | null;
}
