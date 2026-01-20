import type { Participant } from '../types';

/**
 * Parse participant input with support for:
 * - Weights: "Name/2" = 2x probability
 * - Duplicates: "Name*3" = 3 entries
 * - Combined: "Name/2*3" = 3 entries with 2x weight each
 */
export function parseParticipants(input: string): Participant[] {
  const lines = input
    .split('\n')
    .map(line => line.trim())
    .filter(line => line.length > 0);

  const participants: Participant[] = [];
  const colors = generateColors(lines.length * 5); // Pre-generate enough colors
  let colorIndex = 0;

  lines.forEach((line, index) => {
    let name = line;
    let weight = 1;
    let count = 1;

    // Parse weight (e.g., "Name/2")
    const weightMatch = line.match(/^(.+?)\/(\d+(?:\.\d+)?)$/);
    if (weightMatch) {
      name = weightMatch[1].trim();
      weight = parseFloat(weightMatch[2]);
    }

    // Parse count (e.g., "Name*3")
    const countMatch = name.match(/^(.+?)\*(\d+)$/);
    if (countMatch) {
      name = countMatch[1].trim();
      count = parseInt(countMatch[2], 10);
    }

    // Create participants based on count
    for (let i = 0; i < count; i++) {
      participants.push({
        id: `${index}-${i}-${Date.now()}-${Math.random()}`,
        name,
        weight,
        count: i + 1,
        eliminated: false,
        color: colors[colorIndex++ % colors.length],
      });
    }
  });

  return participants;
}

/**
 * Generate visually distinct colors for marbles
 */
function generateColors(count: number): string[] {
  const colors: string[] = [];
  const hueStep = 360 / Math.max(count, 12);

  for (let i = 0; i < count; i++) {
    const hue = (i * hueStep) % 360;
    const saturation = 65 + (i % 3) * 10;
    const lightness = 50 + (i % 4) * 5;
    colors.push(`hsl(${hue}, ${saturation}%, ${lightness}%)`);
  }

  return colors;
}

/**
 * Shuffle array using Fisher-Yates algorithm
 */
export function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

/**
 * Select one participant randomly based on weights
 * Returns the index of the eliminated participant
 */
export function selectWeightedRandom(participants: Participant[]): number {
  const activeParticipants = participants.filter(p => !p.eliminated);
  if (activeParticipants.length === 0) return -1;

  const totalWeight = activeParticipants.reduce((sum, p) => sum + p.weight, 0);
  let random = Math.random() * totalWeight;

  for (let i = 0; i < participants.length; i++) {
    if (participants[i].eliminated) continue;

    random -= participants[i].weight;
    if (random <= 0) {
      return i;
    }
  }

  // Fallback to last active participant
  return participants.findIndex((p, idx) => !p.eliminated && idx === participants.length - 1);
}
