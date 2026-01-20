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
}

const MAP_CONFIGS = {
  classic: {
    background: 'linear-gradient(to bottom, #f3f4f6, #e5e7eb)',
    darkBackground: 'linear-gradient(to bottom, #1f2937, #111827)',
  },
  space: {
    background: 'linear-gradient(to bottom, #0f172a, #1e1b4b)',
    darkBackground: 'linear-gradient(to bottom, #020617, #0c0a1f)',
  },
  ocean: {
    background: 'linear-gradient(to bottom, #0ea5e9, #0284c7)',
    darkBackground: 'linear-gradient(to bottom, #075985, #0c4a6e)',
  },
  forest: {
    background: 'linear-gradient(to bottom, #22c55e, #16a34a)',
    darkBackground: 'linear-gradient(to bottom, #15803d, #166534)',
  },
  sunset: {
    background: 'linear-gradient(to bottom, #f97316, #ea580c)',
    darkBackground: 'linear-gradient(to bottom, #c2410c, #9a3412)',
  },
  neon: {
    background: 'linear-gradient(135deg, #667eea, #764ba2, #f093fb)',
    darkBackground: 'linear-gradient(135deg, #4c1d95, #581c87, #6b21a8)',
  },
};

export function MarbleDisplay({ participants, highlightedIndex, mapType }: MarbleDisplayProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ballsRef = useRef<Ball[]>([]);
  const animationFrameRef = useRef<number | undefined>(undefined);
  const hoveredBallRef = useRef<Ball | null>(null);
  const [hoveredBall, setHoveredBall] = useState<Ball | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  const activeCount = participants.filter(p => !p.eliminated).length;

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
    };
    updateCanvasSize();
    window.addEventListener('resize', updateCanvasSize);

    // Initialize balls
    const initializeBalls = () => {
      const balls: Ball[] = [];
      const baseRadius = Math.max(12, Math.min(25, 500 / Math.sqrt(participants.length)));

      participants.forEach((participant, index) => {
        if (!participant.eliminated) {
          const radius = baseRadius * Math.sqrt(participant.weight);
          balls.push({
            x: Math.random() * (canvas.width - radius * 2) + radius,
            y: Math.random() * (canvas.height - radius * 2) + radius,
            vx: (Math.random() - 0.5) * 3,
            vy: (Math.random() - 0.5) * 3,
            radius,
            color: participant.color,
            participant,
            index,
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
      const gravity = 0.15;
      const friction = 0.99;
      const bounce = 0.8;

      // Update positions
      balls.forEach((ball) => {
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
        if (ball.y - ball.radius < 0) {
          ball.y = ball.radius;
          ball.vy *= -bounce;
        }
        if (ball.y + ball.radius > canvas.height) {
          ball.y = canvas.height - ball.radius;
          ball.vy *= -bounce;
          // Add small upward force when hitting bottom
          ball.vy -= 0.5;
        }
      });

      // Ball collision detection
      for (let i = 0; i < balls.length; i++) {
        for (let j = i + 1; j < balls.length; j++) {
          const ball1 = balls[i];
          const ball2 = balls[j];

          const dx = ball2.x - ball1.x;
          const dy = ball2.y - ball1.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          const minDistance = ball1.radius + ball2.radius;

          if (distance < minDistance) {
            // Collision detected
            const angle = Math.atan2(dy, dx);
            const sin = Math.sin(angle);
            const cos = Math.cos(angle);

            // Separate balls
            const overlap = minDistance - distance;
            ball1.x -= (overlap / 2) * cos;
            ball1.y -= (overlap / 2) * sin;
            ball2.x += (overlap / 2) * cos;
            ball2.y += (overlap / 2) * sin;

            // Exchange velocities (simplified collision)
            const vx1 = ball1.vx * cos + ball1.vy * sin;
            const vy1 = ball1.vy * cos - ball1.vx * sin;
            const vx2 = ball2.vx * cos + ball2.vy * sin;
            const vy2 = ball2.vy * cos - ball2.vx * sin;

            const finalVx1 = ((ball1.radius - ball2.radius) * vx1 + 2 * ball2.radius * vx2) / (ball1.radius + ball2.radius);
            const finalVx2 = ((ball2.radius - ball1.radius) * vx2 + 2 * ball1.radius * vx1) / (ball1.radius + ball2.radius);

            ball1.vx = finalVx1 * cos - vy1 * sin;
            ball1.vy = vy1 * cos + finalVx1 * sin;
            ball2.vx = finalVx2 * cos - vy2 * sin;
            ball2.vy = vy2 * cos + finalVx2 * sin;
          }
        }
      }

      // Draw balls
      balls.forEach((ball) => {
        const isHighlighted = ball.index === highlightedIndex;
        const isHovered = hoveredBallRef.current?.index === ball.index;

        // Glow effect for highlighted
        if (isHighlighted) {
          ctx.shadowColor = '#fbbf24';
          ctx.shadowBlur = 30;
        } else {
          ctx.shadowBlur = 10;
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

        // Ring for highlighted
        if (isHighlighted) {
          ctx.strokeStyle = '#fbbf24';
          ctx.lineWidth = 4;
          ctx.stroke();
        } else if (isHovered) {
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
          ctx.lineWidth = 2;
          ctx.stroke();
        }

        // Draw count if > 1
        if (ball.participant.count > 1) {
          ctx.shadowBlur = 0;
          ctx.fillStyle = 'white';
          ctx.font = `bold ${ball.radius * 0.8}px Arial`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(ball.participant.count.toString(), ball.x, ball.y);
        }
      });

      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener('resize', updateCanvasSize);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [participants, highlightedIndex]);

  // Handle mouse move for hover
  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setMousePos({ x: e.clientX, y: e.clientY });

    // Check if hovering over any ball
    const hovered = ballsRef.current.find((ball) => {
      const dx = x - ball.x;
      const dy = y - ball.y;
      return Math.sqrt(dx * dx + dy * dy) < ball.radius;
    });

    const hoveredOrNull = hovered || null;
    hoveredBallRef.current = hoveredOrNull;
    setHoveredBall(hoveredOrNull);
  };

  const handleMouseLeave = () => {
    hoveredBallRef.current = null;
    setHoveredBall(null);
  };

  const mapConfig = MAP_CONFIGS[mapType];

  return (
    <div className="relative w-full h-[500px] rounded-lg overflow-hidden shadow-lg">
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
        className="absolute inset-0 w-full h-full cursor-pointer"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      />

      {/* Remaining count */}
      <div className="absolute top-4 left-4 bg-white/90 dark:bg-gray-800/90 px-4 py-2 rounded-lg shadow-md backdrop-blur-sm z-10">
        <span className="text-sm font-semibold text-gray-700 dark:text-gray-200">
          남은 구슬: {activeCount} / {participants.length}
        </span>
      </div>

      {/* Hover tooltip */}
      {hoveredBall && (
        <div
          className="fixed px-3 py-2 bg-gray-900 text-white text-sm rounded shadow-lg pointer-events-none z-50"
          style={{
            left: mousePos.x + 10,
            top: mousePos.y + 10,
          }}
        >
          <div className="font-semibold">{hoveredBall.participant.name}</div>
          {hoveredBall.participant.weight !== 1 && (
            <div className="text-xs text-gray-300">가중치: ×{hoveredBall.participant.weight}</div>
          )}
        </div>
      )}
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
