import { useEffect, useRef, useState } from 'react';
import { PhysicsEngine } from '../engine/physics';
import { Renderer } from '../engine/render';
import { getPhaseForAliveCount, getTimeScaleForPhase } from '../engine/scoring';
import type { Candidate, GameState } from '../engine/types';

interface OverlayViewProps {
  transparent: boolean;
}

export function OverlayView({ transparent }: OverlayViewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<PhysicsEngine | null>(null);
  const rendererRef = useRef<Renderer | null>(null);
  const animationRef = useRef<number | undefined>(undefined);
  const [gameState, setGameState] = useState<GameState>({
    phase: 'idle',
    currentPhase: 'A',
    balls: [],
    winner: null,
    seed: Date.now(),
  });

  useEffect(() => {
    // Load session from localStorage
    const sessionData = localStorage.getItem('roulette-session');
    if (sessionData) {
      try {
        const { candidates, seed } = JSON.parse(sessionData);
        startGame(candidates, seed);
      } catch (error) {
        console.error('Failed to load session:', error);
      }
    }
  }, []);

  const startGame = (candidates: Candidate[], seed: number) => {
    if (!canvasRef.current) return;

    // Initialize engine and renderer
    const engine = new PhysicsEngine();
    const bounds = engine.getWorldBounds();
    const renderer = new Renderer(canvasRef.current, bounds.width, bounds.height);

    engineRef.current = engine;
    rendererRef.current = renderer;

    // Create balls
    const balls = engine.createBalls(candidates, seed);

    setGameState({
      phase: 'running',
      currentPhase: 'A',
      balls,
      winner: null,
      seed,
    });

    // Start game loop
    gameLoop();
  };

  const gameLoop = () => {
    if (!engineRef.current || !rendererRef.current) return;

    const aliveBalls = engineRef.current.getAliveBalls();
    const aliveCount = aliveBalls.length;

    if (aliveCount === 0) return;

    const currentPhase = getPhaseForAliveCount(aliveCount);
    const timeScale = getTimeScaleForPhase(currentPhase);

    engineRef.current.step(1/60, timeScale);
    rendererRef.current.renderFrame(engineRef.current, currentPhase, transparent);

    // Check for winner
    const winner = engineRef.current.getWinner();
    if (winner) {
      setGameState(prev => ({ ...prev, phase: 'finished', winner }));
      rendererRef.current?.renderWinner(winner, transparent);
      return;
    }

    animationRef.current = requestAnimationFrame(gameLoop);
  };

  useEffect(() => {
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  return (
    <div className={`fixed inset-0 ${transparent ? '' : 'bg-gray-900'}`}>
      <canvas
        ref={canvasRef}
        className="w-full h-full"
        style={{ backgroundColor: transparent ? 'transparent' : undefined }}
      />

      {gameState.winner && (
        <div className="absolute top-10 left-1/2 transform -translate-x-1/2 text-center">
          <div className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-12 py-6 rounded-2xl shadow-2xl">
            <h2 className="text-4xl font-bold">🏆 우승자 🏆</h2>
            <p className="text-3xl mt-4 font-semibold">{gameState.winner.name}</p>
          </div>
        </div>
      )}
    </div>
  );
}
