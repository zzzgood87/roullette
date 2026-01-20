import { useState, useRef, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useSearchParams } from 'react-router-dom';
import { InputPanel } from './ui/InputPanel';
import { Controls } from './ui/Controls';
import { OverlayView } from './ui/OverlayView';
import { PhysicsEngine } from './engine/physics';
import { Renderer } from './engine/render';
import { getPhaseForAliveCount, getTimeScaleForPhase } from './engine/scoring';
import type { Candidate, GameState } from './engine/types';

function MainView() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<PhysicsEngine | null>(null);
  const rendererRef = useRef<Renderer | null>(null);
  const animationRef = useRef<number | undefined>(undefined);

  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [seed, setSeed] = useState(Date.now());
  const [gameState, setGameState] = useState<GameState>({
    phase: 'idle',
    currentPhase: 'A',
    balls: [],
    winner: null,
    seed,
  });
  const [candidatePreview, setCandidatePreview] = useState(true);

  useEffect(() => {
    if (!canvasRef.current) return;

    const bounds = { width: 800, height: 1000 };
    const renderer = new Renderer(canvasRef.current, bounds.width, bounds.height);
    rendererRef.current = renderer;

    window.addEventListener('resize', () => renderer.updateCanvasSize());
    return () => window.removeEventListener('resize', () => renderer.updateCanvasSize());
  }, []);

  const handleStart = () => {
    if (candidates.length === 0 || !canvasRef.current) return;

    // Initialize engine
    const engine = new PhysicsEngine();
    const balls = engine.createBalls(candidates, seed);

    engineRef.current = engine;

    setGameState({
      phase: 'running',
      currentPhase: 'A',
      balls,
      winner: null,
      seed,
    });

    // Save session for overlay
    localStorage.setItem('roulette-session', JSON.stringify({ candidates, seed }));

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

    setGameState(prev => ({ ...prev, currentPhase, balls: aliveBalls }));

    engineRef.current.step(1/60, timeScale);
    rendererRef.current.renderFrame(engineRef.current, currentPhase, false);

    // Check for winner
    const winner = engineRef.current.getWinner();
    if (winner && !gameState.winner) {
      setGameState(prev => ({ ...prev, phase: 'finished', winner }));
      rendererRef.current?.renderWinner(winner, false);

      // Save to history
      saveToHistory(winner.name, seed, aliveBalls.length);
      return;
    }

    if (gameState.phase === 'running') {
      animationRef.current = requestAnimationFrame(gameLoop);
    }
  };

  const handlePause = () => {
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }
    setGameState(prev => ({ ...prev, phase: 'paused' }));
  };

  const handleReset = () => {
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }

    engineRef.current?.reset();
    rendererRef.current?.clear(false);

    setGameState({
      phase: 'idle',
      currentPhase: 'A',
      balls: [],
      winner: null,
      seed: Date.now(),
    });
  };

  const handleShuffle = () => {
    setSeed(Date.now());
  };

  const handleJump = (targetCount: number) => {
    if (!engineRef.current) return;

    // Pause current animation
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }

    // Jump to top N
    const survivors = engineRef.current.jumpToTopN(targetCount, seed);

    setGameState(prev => ({
      ...prev,
      balls: survivors,
      currentPhase: getPhaseForAliveCount(survivors.length),
    }));

    // Resume game loop
    setTimeout(() => {
      if (gameState.phase === 'running') {
        gameLoop();
      }
    }, 600);
  };

  const handleDownload = () => {
    rendererRef.current?.downloadAsImage();
  };

  const handleTogglePreview = () => {
    setCandidatePreview(prev => !prev);
  };

  useEffect(() => {
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  const aliveCount = gameState.balls.length;
  const isRunning = gameState.phase === 'running';
  const isPaused = gameState.phase === 'paused';

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 dark:from-gray-900 dark:to-gray-800 p-4">
      <div className="container mx-auto max-w-7xl">
        <header className="text-center mb-8">
          <h1 className="text-5xl font-bold text-gray-800 dark:text-white mb-2">
            🎲 구슬 룰렛
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            물리 기반 공정한 추첨 시스템
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Input Panel */}
          <div className="lg:col-span-1">
            <InputPanel
              onCandidatesChange={setCandidates}
              disabled={isRunning}
            />
          </div>

          {/* Canvas and Controls */}
          <div className="lg:col-span-2 space-y-6">
            {/* Canvas */}
            <div className="bg-gray-900 rounded-lg overflow-hidden shadow-xl">
              <canvas
                ref={canvasRef}
                className="w-full h-[600px]"
              />
            </div>

            {/* Controls */}
            <Controls
              isRunning={isRunning}
              isPaused={isPaused}
              aliveCount={aliveCount}
              phase={gameState.currentPhase}
              candidatePreview={candidatePreview}
              onStart={handleStart}
              onPause={handlePause}
              onReset={handleReset}
              onShuffle={handleShuffle}
              onJump={handleJump}
              onDownload={handleDownload}
              onTogglePreview={handleTogglePreview}
            />
          </div>
        </div>

        {/* Winner Display */}
        {gameState.winner && (
          <div className="mt-8 text-center">
            <div className="inline-block bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-12 py-6 rounded-2xl shadow-2xl">
              <h2 className="text-3xl font-bold mb-2">🏆 우승자 🏆</h2>
              <p className="text-4xl font-bold">{gameState.winner.name}</p>
            </div>
          </div>
        )}

        {/* History */}
        <HistoryPanel />
      </div>
    </div>
  );
}

function HistoryPanel() {
  const [history, setHistory] = useState<any[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('roulette-history');
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (error) {
        console.error('Failed to load history:', error);
      }
    }
  }, []);

  if (history.length === 0) return null;

  return (
    <div className="mt-8 bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
      <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-4">
        최근 결과 (최대 20개)
      </h3>
      <div className="space-y-2">
        {history.slice(0, 20).map((entry, idx) => (
          <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded">
            <span className="text-sm text-gray-600 dark:text-gray-400">
              {new Date(entry.timestamp).toLocaleString('ko-KR')}
            </span>
            <span className="font-semibold text-gray-800 dark:text-white">
              {entry.winner}
            </span>
            <span className="text-xs text-gray-500 dark:text-gray-400">
              구슬: {entry.totalBalls}개
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function OverlayRoute() {
  const [searchParams] = useSearchParams();
  const transparent = searchParams.get('transparent') === '1';

  return <OverlayView transparent={transparent} />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<MainView />} />
        <Route path="/overlay" element={<OverlayRoute />} />
      </Routes>
    </BrowserRouter>
  );
}

function saveToHistory(winner: string, seed: number, totalBalls: number) {
  const entry = {
    timestamp: Date.now(),
    winner,
    seed,
    totalBalls,
  };

  const saved = localStorage.getItem('roulette-history');
  const history = saved ? JSON.parse(saved) : [];
  history.unshift(entry);

  // Keep only last 20
  const trimmed = history.slice(0, 20);
  localStorage.setItem('roulette-history', JSON.stringify(trimmed));
}
