// Generate vibrant colors for roulette segments
export function generateColors(count: number): string[] {
  const colors: string[] = [];
  const hueStep = 360 / count;

  for (let i = 0; i < count; i++) {
    const hue = (i * hueStep) % 360;
    const saturation = 70 + (i % 3) * 10; // 70-90%
    const lightness = 50 + (i % 2) * 10; // 50-60%
    colors.push(`hsl(${hue}, ${saturation}%, ${lightness}%)`);
  }

  return colors;
}

// Generate pastel colors for better readability
export function generatePastelColors(count: number): string[] {
  const colors: string[] = [];
  const hueStep = 360 / count;

  for (let i = 0; i < count; i++) {
    const hue = (i * hueStep) % 360;
    const saturation = 60 + (i % 2) * 10; // 60-70%
    const lightness = 65; // Fixed lightness for pastel
    colors.push(`hsl(${hue}, ${saturation}%, ${lightness}%)`);
  }

  return colors;
}
