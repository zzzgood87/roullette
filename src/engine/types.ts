import type { Body } from 'planck';

export interface Candidate {
  name: string;
  weight: number;
  ballCount: number; // Actual number of balls after compression
}

export interface Ball {
  body: Body;
  name: string;
  originalWeight: number;
  radius: number;
  color: string;
  alive: boolean;
  score: {
    progress: number;
    stability: number;
    events: number;
  };
  finalScore: number;
  isFinished: boolean;
}

export interface GameState {
  phase: 'idle' | 'running' | 'paused' | 'finished';
  currentPhase: 'A' | 'B' | 'C'; // A: >50, B: 11-50, C: <=10
  balls: Ball[];
  winner: Ball | null;
  seed: number;
}

export interface GameSettings {
  maxBallsDesktop: number;
  maxBallsMobile: number;
  soundEnabled: boolean;
  candidatePreview: boolean;
  timeScale: number;
}

export interface HistoryEntry {
  timestamp: number;
  winner: string;
  seed: number;
  totalBalls: number;
}
