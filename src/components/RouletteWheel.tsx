import { useRef, useEffect, useState } from 'react';
import type { RouletteItem } from '../types';
import { RouletteRenderer } from '../utils/rouletteRenderer';

interface RouletteWheelProps {
  items: RouletteItem[];
  isSpinning: boolean;
  onSpinComplete?: (winner: RouletteItem) => void;
  zoomMode?: boolean;
}

export function RouletteWheel({ items, isSpinning, onSpinComplete, zoomMode = false }: RouletteWheelProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<RouletteRenderer | null>(null);
  const animationRef = useRef<number | undefined>(undefined);

  const [rotation, setRotation] = useState(0);

  // Initialize renderer
  useEffect(() => {
    if (!canvasRef.current) return;

    const renderer = new RouletteRenderer(canvasRef.current);
    rendererRef.current = renderer;

    const handleResize = () => {
      renderer.updateCanvasSize();
      if (zoomMode) {
        renderer.drawZoomedView(items, rotation);
      } else {
        renderer.drawWheel(items, rotation);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Draw wheel when items change or rotation changes
  useEffect(() => {
    if (!rendererRef.current) return;

    if (zoomMode) {
      rendererRef.current.drawZoomedView(items, rotation);
    } else {
      rendererRef.current.drawWheel(items, rotation);
    }
  }, [items, rotation, zoomMode]);

  // Start spinning
  useEffect(() => {
    if (!isSpinning || items.length === 0) return;

    // Generate random target rotation (5-10 full spins + random offset)
    const minSpins = 5;
    const maxSpins = 10;
    const spins = minSpins + Math.random() * (maxSpins - minSpins);
    const randomOffset = Math.random() * Math.PI * 2;
    const target = spins * Math.PI * 2 + randomOffset;

    // Start animation
    animate(0, target, 0.5);
  }, [isSpinning]);

  const animate = (currentRot: number, target: number, vel: number) => {
    if (!isSpinning) return;

    const distance = target - currentRot;
    const minVelocity = 0.001;

    // Deceleration (ease-out effect)
    const deceleration = 0.98;
    const newVelocity = Math.max(vel * deceleration, minVelocity);

    // Update rotation
    const newRotation = currentRot + newVelocity;

    setRotation(newRotation);

    // Check if we've reached the target
    if (distance < 0.01 || newVelocity <= minVelocity) {
      // Spinning complete
      setRotation(target);

      if (onSpinComplete && rendererRef.current) {
        const winner = rendererRef.current.getWinningItem(items, target);
        if (winner) {
          setTimeout(() => {
            onSpinComplete(winner);
          }, 500);
        }
      }
      return;
    }

    // Continue animation
    animationRef.current = requestAnimationFrame(() => {
      animate(newRotation, target, newVelocity);
    });
  };

  // Cleanup animation on unmount
  useEffect(() => {
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  return (
    <div className="relative w-full h-full">
      <canvas
        ref={canvasRef}
        className="w-full h-full"
      />
    </div>
  );
}
