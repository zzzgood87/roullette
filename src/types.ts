export interface RouletteItem {
  id: string;
  label: string;
  color: string;
}

export interface SpinState {
  isSpinning: boolean;
  currentRotation: number;
  targetRotation: number;
  velocity: number;
  winner: RouletteItem | null;
}
