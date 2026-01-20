import { useEffect, useRef, useState } from 'react';
import type { Participant } from '../types';
import type { MapType } from '../types';

interface MarbleDisplayProps {
  participants: Participant[];
  highlightedIndex?: number;
  mapType: MapType;
}

interface Ball {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  participant: Participant;
  index: number;
  finished: boolean;
  slotIndex: number;
}

interface Pin {
  x: number;
  y: number;
  radius: number;
}

interface Slot {
  x: number;
  y: number;
  width: number;
  rank: number;
  balls: Ball[];
}

const MAP_CONFIGS = {
  classic: {
    background: 'linear-gradient(to bottom, #f3f4f6, #e5e7eb)',
    darkBackground: 'linear-gradient(to bottom, #1f2937, #111827)',
    pinColor: '#6b7280',
    slotColors: ['#ef4444', '#f97316', '#fbbf24', '#a3e635', '#22c55e'],
  },
  space: {
    background: 'linear-gradient(to bottom, #0f172a, #1e1b4b)',
    darkBackground: 'linear-gradient(to bottom, #020617, #0c0a1f)',
    pinColor: '#60a5fa',
    slotColors: ['#dc2626', '#ea580c', '#facc15', '#84cc16', '#10b981'],
  },
  ocean: {
    background: 'linear-gradient(to bottom, #0ea5e9, #0284c7)',
    darkBackground: 'linear-gradient(to bottom, #075985, #0c4a6e)',
    pinColor: '#38bdf8',
    slotColors: ['#b91c1c', '#c2410c', '#ca8a04', '#65a30d', '#059669'],
  },
  forest: {
    background: 'linear-gradient(to bottom, #22c55e, #16a34a)',
    darkBackground: 'linear-gradient(to bottom, #15803d, #166534)',
    pinColor: '#86efac',
    slotColors: ['#991b1b', '#9a3412', '#a16207', '#4d7c0f', '#047857'],
  },
  sunset: {
    background: 'linear-gradient(to bottom, #f97316, #ea580c)',
    darkBackground: 'linear-gradient(to bottom, #c2410c, #9a3412)',
    pinColor: '#fb923c',
    slotColors: ['#7f1d1d', '#7c2d12', '#78350f', '#365314', '#064e3b'],
  },
  neon: {
    background: 'linear-gradient(135deg, #667eea, #764ba2, #f093fb)',
    darkBackground: 'linear-gradient(135deg, #4c1d95, #581c87, #6b21a8)',
    pinColor: '#a78bfa',
    slotColors: ['#dc2626', '#ea580c', '#facc15', '#84cc16', '#10b981'],
  },
};

const SLOT_COUNT = 9;

// Create different pin patterns for each map
function createPins(width: number, height: number, mapType: MapType): Pin[] {
  const pins: Pin[] = [];
  const pinRadius = 4;
  const rows = 12;
  const startY = height * 0.15;
  const endY = height * 0.75;
  const rowSpacing = (endY - startY) / rows;

  switch (mapType) {
    case 'classic':
      // Standard triangle pattern
      for (let row = 0; row < rows; row++) {
        const y = startY + row * rowSpacing;
        const pinsInRow = row + 3;
        const spacing = width / (pinsInRow + 1);
        for (let col = 0; col < pinsInRow; col++) {
          pins.push({
            x: spacing * (col + 1),
            y,
            radius: pinRadius,
          });
        }
      }
      break;

    case 'space':
      // Star pattern with central pins
      for (let row = 0; row < rows; row++) {
        const y = startY + row * rowSpacing;
        const pinsInRow = 8;
        const spacing = width / (pinsInRow + 1);
        for (let col = 0; col < pinsInRow; col++) {
          if (col === 3 || col === 4 || row % 2 === col % 2) {
            pins.push({
              x: spacing * (col + 1),
              y,
              radius: pinRadius,
            });
          }
        }
      }
      break;

    case 'ocean':
      // Wave pattern
      for (let row = 0; row < rows; row++) {
        const y = startY + row * rowSpacing;
        const pinsInRow = 7;
        const spacing = width / (pinsInRow + 1);
        const offset = Math.sin(row * 0.5) * spacing * 0.3;
        for (let col = 0; col < pinsInRow; col++) {
          pins.push({
            x: spacing * (col + 1) + offset,
            y,
            radius: pinRadius,
          });
        }
      }
      break;

    case 'forest':
      // Dense zigzag pattern
      for (let row = 0; row < rows; row++) {
        const y = startY + row * rowSpacing;
        const pinsInRow = row % 2 === 0 ? 8 : 7;
        const spacing = width / (pinsInRow + 1);
        for (let col = 0; col < pinsInRow; col++) {
          pins.push({
            x: spacing * (col + 1) + (row % 2 === 0 ? 0 : spacing / 2),
            y,
            radius: pinRadius,
          });
        }
      }
      break;

    case 'sunset':
      // Pyramid pattern
      for (let row = 0; row < rows; row++) {
        const y = startY + row * rowSpacing;
        const pinsInRow = Math.max(3, 9 - Math.floor(row / 2));
        const spacing = width / (pinsInRow + 1);
        for (let col = 0; col < pinsInRow; col++) {
          pins.push({
            x: spacing * (col + 1),
            y,
            radius: pinRadius,
          });
        }
      }
      break;

    case 'neon':
      // Random artistic pattern
      for (let row = 0; row < rows; row++) {
        const y = startY + row * rowSpacing;
        const pinsInRow = 6 + (row % 3);
        const spacing = width / (pinsInRow + 1);
        for (let col = 0; col < pinsInRow; col++) {
          if ((row + col) % 3 !== 0) {
            pins.push({
              x: spacing * (col + 1),
              y,
              radius: pinRadius,
            });
          }
        }
      }
      break;
  }

  return pins;
}

export function MarbleDisplay({ participants, highlightedIndex, mapType }: MarbleDisplayProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ballsRef = useRef<Ball[]>([]);
  const pinsRef = useRef<Pin[]>([]);
  const slotsRef = useRef<Slot[]>([]);
  const animationFrameRef = useRef<number | undefined>(undefined);
  const [rankings, setRankings] = useState<Ball[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size
    const updateCanvasSize = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;

      // Recreate pins when size changes
      pinsRef.current = createPins(canvas.width, canvas.height, mapType);

      // Create slots
      const slotWidth = canvas.width / SLOT_COUNT;
      const slotY = canvas.height * 0.85;
      slotsRef.current = Array.from({ length: SLOT_COUNT }, (_, i) => ({
        x: i * slotWidth,
        y: slotY,
        width: slotWidth,
        rank: Math.abs(Math.floor(SLOT_COUNT / 2) - i) + 1,
        balls: [],
      }));
    };

    updateCanvasSize();
    window.addEventListener('resize', updateCanvasSize);

    // Initialize balls
    const initializeBalls = () => {
      const balls: Ball[] = [];
      const baseRadius = Math.max(8, Math.min(15, 300 / Math.sqrt(participants.length)));

      participants.forEach((participant, index) => {
        if (!participant.eliminated) {
          const radius = baseRadius * Math.sqrt(participant.weight);
          balls.push({
            x: canvas.width / 2 + (Math.random() - 0.5) * 50,
            y: -50 - index * (radius * 3), // Stagger start positions
            vx: (Math.random() - 0.5) * 0.5,
            vy: 0,
            radius,
            color: participant.color,
            participant,
            index,
            finished: false,
            slotIndex: -1,
          });
        }
      });

      ballsRef.current = balls;
    };

    initializeBalls();

    // Physics simulation
    const animate = () => {
      if (!ctx || !canvas) return;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const balls = ballsRef.current;
      const pins = pinsRef.current;
      const slots = slotsRef.current;
      const gravity = 0.3;
      const friction = 0.99;
      const bounce = 0.6;

      // Update ball positions
      balls.forEach((ball) => {
        if (ball.finished) return;

        // Apply gravity
        ball.vy += gravity;

        // Apply friction
        ball.vx *= friction;
        ball.vy *= friction;

        // Update position
        ball.x += ball.vx;
        ball.y += ball.vy;

        // Wall collision
        if (ball.x - ball.radius < 0) {
          ball.x = ball.radius;
          ball.vx *= -bounce;
        }
        if (ball.x + ball.radius > canvas.width) {
          ball.x = canvas.width - ball.radius;
          ball.vx *= -bounce;
        }

        // Pin collision
        pins.forEach((pin) => {
          const dx = ball.x - pin.x;
          const dy = ball.y - pin.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          const minDistance = ball.radius + pin.radius;

          if (distance < minDistance) {
            // Push ball away from pin
            const angle = Math.atan2(dy, dx);
            ball.x = pin.x + Math.cos(angle) * minDistance;
            ball.y = pin.y + Math.sin(angle) * minDistance;

            // Bounce
            const normalX = dx / distance;
            const normalY = dy / distance;
            const dotProduct = ball.vx * normalX + ball.vy * normalY;
            ball.vx = (ball.vx - 2 * dotProduct * normalX) * bounce;
            ball.vy = (ball.vy - 2 * dotProduct * normalY) * bounce;

            // Add random horizontal push for variety
            ball.vx += (Math.random() - 0.5) * 2;
          }
        });

        // Check if ball reached bottom slots
        if (ball.y + ball.radius >= slots[0].y && !ball.finished) {
          ball.finished = true;
          ball.vy = 0;
          ball.vx = 0;

          // Find which slot
          const slotIndex = Math.min(
            SLOT_COUNT - 1,
            Math.max(0, Math.floor(ball.x / (canvas.width / SLOT_COUNT)))
          );
          ball.slotIndex = slotIndex;

          // Add to slot
          const slot = slots[slotIndex];
          slot.balls.push(ball);

          // Position ball in slot
          const ballsInSlot = slot.balls.length;
          ball.x = slot.x + slot.width / 2;
          ball.y = canvas.height - ball.radius - (ballsInSlot - 1) * ball.radius * 2.2;

          // Update rankings
          updateRankings();
        }
      });

      // Draw pins
      pins.forEach((pin) => {
        ctx.beginPath();
        ctx.arc(pin.x, pin.y, pin.radius, 0, Math.PI * 2);
        ctx.fillStyle = MAP_CONFIGS[mapType].pinColor;
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.lineWidth = 1;
        ctx.stroke();
      });

      // Draw slot dividers
      const slotY = slots[0].y;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
      ctx.lineWidth = 2;
      for (let i = 0; i <= SLOT_COUNT; i++) {
        const x = (canvas.width / SLOT_COUNT) * i;
        ctx.beginPath();
        ctx.moveTo(x, slotY);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }

      // Draw slot ranks
      const mapConfig = MAP_CONFIGS[mapType];
      slots.forEach((slot) => {
        const centerX = slot.x + slot.width / 2;
        const textY = canvas.height - 10;

        // Rank background
        const colorIndex = Math.min(slot.rank - 1, mapConfig.slotColors.length - 1);
        ctx.fillStyle = mapConfig.slotColors[colorIndex];
        ctx.fillRect(slot.x, slotY, slot.width, canvas.height - slotY);

        // Rank text
        ctx.fillStyle = 'white';
        ctx.font = 'bold 16px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${slot.rank}위`, centerX, textY);
      });

      // Draw balls
      balls.forEach((ball) => {
        const isHighlighted = ball.index === highlightedIndex;

        // Glow effect for highlighted
        if (isHighlighted && !ball.finished) {
          ctx.shadowColor = '#fbbf24';
          ctx.shadowBlur = 20;
        } else {
          ctx.shadowBlur = 8;
          ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
        }

        // Draw marble
        ctx.beginPath();
        ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);

        // Gradient for 3D effect
        const gradient = ctx.createRadialGradient(
          ball.x - ball.radius / 3,
          ball.y - ball.radius / 3,
          0,
          ball.x,
          ball.y,
          ball.radius
        );
        gradient.addColorStop(0, lightenColor(ball.color, 40));
        gradient.addColorStop(0.5, ball.color);
        gradient.addColorStop(1, darkenColor(ball.color, 20));

        ctx.fillStyle = gradient;
        ctx.fill();

        // Draw name on ball
        ctx.shadowBlur = 0;
        ctx.fillStyle = 'white';
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.8)';
        ctx.lineWidth = 3;
        ctx.font = `bold ${Math.max(8, ball.radius * 0.6)}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        // Truncate long names
        let displayName = ball.participant.name;
        if (displayName.length > 6) {
          displayName = displayName.substring(0, 5) + '..';
        }

        ctx.strokeText(displayName, ball.x, ball.y);
        ctx.fillText(displayName, ball.x, ball.y);
      });

      animationFrameRef.current = requestAnimationFrame(animate);
    };

    const updateRankings = () => {
      const finishedBalls = ballsRef.current.filter(b => b.finished);
      const sorted = [...finishedBalls].sort((a, b) => {
        const slotA = slotsRef.current[a.slotIndex];
        const slotB = slotsRef.current[b.slotIndex];
        if (slotA.rank !== slotB.rank) {
          return slotA.rank - slotB.rank;
        }
        // Same rank, earlier arrival wins
        return slotA.balls.indexOf(a) - slotB.balls.indexOf(b);
      });
      setRankings(sorted);
    };

    animate();

    return () => {
      window.removeEventListener('resize', updateCanvasSize);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [participants, highlightedIndex, mapType]);

  const activeCount = participants.filter(p => !p.eliminated).length;
  const mapConfig = MAP_CONFIGS[mapType];

  return (
    <div className="flex gap-4">
      {/* Canvas */}
      <div className="relative flex-1 h-[600px] rounded-lg overflow-hidden shadow-lg">
        <div
          className="absolute inset-0"
          style={{
            background: mapConfig.background,
          }}
        />
        <div
          className="absolute inset-0 dark:opacity-100 opacity-0 transition-opacity"
          style={{
            background: mapConfig.darkBackground,
          }}
        />

        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full"
        />

        {/* Remaining count */}
        <div className="absolute top-4 left-4 bg-white/90 dark:bg-gray-800/90 px-4 py-2 rounded-lg shadow-md backdrop-blur-sm z-10">
          <span className="text-sm font-semibold text-gray-700 dark:text-gray-200">
            남은 구슬: {activeCount} / {participants.length}
          </span>
        </div>
      </div>

      {/* Rankings */}
      <div className="w-64 bg-white dark:bg-gray-800 rounded-lg shadow-lg p-4 max-h-[600px] overflow-y-auto">
        <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-4 sticky top-0 bg-white dark:bg-gray-800 pb-2">
          🏆 순위
        </h3>
        {rankings.length === 0 ? (
          <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-8">
            구슬이 도착하면<br/>순위가 표시됩니다
          </p>
        ) : (
          <div className="space-y-2">
            {rankings.map((ball, index) => {
              const slot = slotsRef.current[ball.slotIndex];
              return (
                <div
                  key={ball.participant.id}
                  className="flex items-center gap-2 p-2 rounded-lg bg-gray-50 dark:bg-gray-700"
                >
                  <div className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center bg-gradient-to-br from-yellow-400 to-orange-500 text-white font-bold text-sm">
                    {index + 1}
                  </div>
                  <div
                    className="w-6 h-6 rounded-full flex-shrink-0"
                    style={{ backgroundColor: ball.color }}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-800 dark:text-white truncate">
                      {ball.participant.name}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {slot?.rank}위 슬롯
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function lightenColor(color: string, percent: number): string {
  const match = color.match(/hsl\((\d+),\s*(\d+)%,\s*(\d+)%\)/);
  if (match) {
    const [, h, s, l] = match;
    return `hsl(${h}, ${s}%, ${Math.min(100, parseInt(l) + percent)}%)`;
  }
  return color;
}

function darkenColor(color: string, percent: number): string {
  const match = color.match(/hsl\((\d+),\s*(\d+)%,\s*(\d+)%\)/);
  if (match) {
    const [, h, s, l] = match;
    return `hsl(${h}, ${s}%, ${Math.max(0, parseInt(l) - percent)}%)`;
  }
  return color;
}
