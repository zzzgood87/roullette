import type { RouletteSettings } from '../types';

const STORAGE_KEYS = {
  SETTINGS: 'roulette-settings',
  LAST_INPUT: 'roulette-last-input',
} as const;

const DEFAULT_SETTINGS: RouletteSettings = {
  skipToRemaining: 10,
  animationSpeed: 'medium',
  effectType: 'confetti',
  darkMode: false,
  autoSave: true,
  mapType: 'classic',
};

export function saveSettings(settings: RouletteSettings): void {
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  } catch (error) {
    console.error('Failed to save settings:', error);
  }
}

export function loadSettings(): RouletteSettings {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (saved) {
      return { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
    }
  } catch (error) {
    console.error('Failed to load settings:', error);
  }
  return DEFAULT_SETTINGS;
}

export function saveLastInput(input: string): void {
  try {
    localStorage.setItem(STORAGE_KEYS.LAST_INPUT, input);
  } catch (error) {
    console.error('Failed to save input:', error);
  }
}

export function loadLastInput(): string {
  try {
    return localStorage.getItem(STORAGE_KEYS.LAST_INPUT) || '';
  } catch (error) {
    console.error('Failed to load input:', error);
    return '';
  }
}
