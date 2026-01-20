import { useState, useEffect, useCallback } from 'react';
import { ParticipantInput } from './components/ParticipantInput';
import { MarbleDisplay } from './components/MarbleDisplay';
import { ControlPanel } from './components/ControlPanel';
import { EffectsOverlay } from './components/EffectsOverlay';
import { ThemeToggle } from './components/ThemeToggle';
import type { Participant, RouletteSettings } from './types';
import { parseParticipants, shuffleArray, selectWeightedRandom } from './utils/parser';
import { loadSettings, saveSettings, loadLastInput, saveLastInput } from './utils/storage';

function App() {
  const [inputText, setInputText] = useState('');
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [settings, setSettings] = useState<RouletteSettings>(loadSettings());
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState<number | undefined>();
  const [winner, setWinner] = useState<Participant | null>(null);
  const [showWinner, setShowWinner] = useState(false);

  // Load saved input on mount
  useEffect(() => {
    const savedInput = loadLastInput();
    if (savedInput) {
      setInputText(savedInput);
    }
  }, []);

  // Apply dark mode
  useEffect(() => {
    if (settings.darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [settings.darkMode]);

  // Save settings when changed
  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  // Save input when changed (if auto-save enabled)
  useEffect(() => {
    if (settings.autoSave && inputText) {
      saveLastInput(inputText);
    }
  }, [inputText, settings.autoSave]);

  const handleParse = useCallback(() => {
    const parsed = parseParticipants(inputText);
    setParticipants(parsed);
    setWinner(null);
    setShowWinner(false);
  }, [inputText]);

  const handleShuffle = useCallback(() => {
    setParticipants((prev) => shuffleArray(prev));
  }, []);

  const handleReset = useCallback(() => {
    setParticipants((prev) =>
      prev.map((p) => ({ ...p, eliminated: false }))
    );
    setWinner(null);
    setShowWinner(false);
    setIsRunning(false);
    setIsPaused(false);
    setHighlightedIndex(undefined);
  }, []);

  const getAnimationDelay = useCallback(() => {
    const delays = { slow: 800, medium: 400, fast: 150 };
    return delays[settings.animationSpeed];
  }, [settings.animationSpeed]);

  const eliminateOne = useCallback(async () => {
    const activeCount = participants.filter((p) => !p.eliminated).length;
    if (activeCount <= 1) {
      // Found winner
      const winnerParticipant = participants.find((p) => !p.eliminated);
      if (winnerParticipant) {
        setWinner(winnerParticipant);
        setShowWinner(true);
        setIsRunning(false);

        // Hide winner overlay after 5 seconds
        setTimeout(() => {
          setShowWinner(false);
        }, 5000);
      }
      return;
    }

    const eliminatedIndex = selectWeightedRandom(participants);
    if (eliminatedIndex === -1) return;

    // Highlight the marble
    setHighlightedIndex(eliminatedIndex);

    // Wait for animation
    await new Promise((resolve) => setTimeout(resolve, getAnimationDelay()));

    // Eliminate it
    setParticipants((prev) =>
      prev.map((p, idx) =>
        idx === eliminatedIndex ? { ...p, eliminated: true } : p
      )
    );

    setHighlightedIndex(undefined);

    // Small delay before next elimination
    await new Promise((resolve) => setTimeout(resolve, 200));
  }, [participants, getAnimationDelay]);

  const handleStart = useCallback(async () => {
    if (isPaused) {
      setIsPaused(false);
      setIsRunning(true);
      return;
    }

    setIsRunning(true);
    setIsPaused(false);
  }, [isPaused]);

  const handlePause = useCallback(() => {
    setIsPaused(true);
    setIsRunning(false);
  }, []);

  const handleSkip = useCallback(() => {
    const activeCount = participants.filter((p) => !p.eliminated).length;
    const toEliminate = activeCount - settings.skipToRemaining;

    if (toEliminate <= 0) return;

    // Eliminate multiple at once
    const activeIndices = participants
      .map((p, idx) => (p.eliminated ? -1 : idx))
      .filter((idx) => idx !== -1);

    // Shuffle and take the first N to eliminate
    const shuffled = shuffleArray(activeIndices);
    const toEliminateIndices = new Set(shuffled.slice(0, toEliminate));

    setParticipants((prev) =>
      prev.map((p, idx) =>
        toEliminateIndices.has(idx) ? { ...p, eliminated: true } : p
      )
    );
  }, [participants, settings.skipToRemaining]);

  // Auto-run elimination loop
  useEffect(() => {
    if (!isRunning || isPaused) return;

    const activeCount = participants.filter((p) => !p.eliminated).length;
    if (activeCount <= 1) {
      setIsRunning(false);
      return;
    }

    const timer = setTimeout(() => {
      eliminateOne();
    }, 100);

    return () => clearTimeout(timer);
  }, [isRunning, isPaused, participants, eliminateOne]);

  const handleSettingsChange = useCallback((newSettings: Partial<RouletteSettings>) => {
    setSettings((prev) => ({ ...prev, ...newSettings }));
  }, []);

  const activeCount = participants.filter((p) => !p.eliminated).length;
  const canSkip = activeCount > settings.skipToRemaining;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 dark:from-gray-900 dark:to-gray-800 transition-colors">
      <ThemeToggle
        darkMode={settings.darkMode}
        onToggle={() => handleSettingsChange({ darkMode: !settings.darkMode })}
      />

      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <header className="text-center mb-8">
          <h1 className="text-5xl font-bold text-gray-800 dark:text-white mb-2">
            🎲 Marble Roulette
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Fast, fair, and fun random selection for 10-1000+ participants
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Input */}
          <div className="lg:col-span-1">
            <ParticipantInput
              value={inputText}
              onChange={setInputText}
              onParse={handleParse}
              disabled={isRunning}
            />
          </div>

          {/* Middle Column - Display */}
          <div className="lg:col-span-2 space-y-6">
            <MarbleDisplay
              participants={participants}
              isRunning={isRunning}
              highlightedIndex={highlightedIndex}
            />

            {/* Control Panel */}
            <ControlPanel
              isRunning={isRunning}
              isPaused={isPaused}
              canSkip={canSkip}
              remainingCount={activeCount}
              settings={settings}
              onStart={handleStart}
              onPause={handlePause}
              onSkip={handleSkip}
              onReset={handleReset}
              onShuffle={handleShuffle}
              onSettingsChange={handleSettingsChange}
            />
          </div>
        </div>

        {/* Winner Display */}
        {winner && (
          <div className="mt-8 text-center">
            <div className="inline-block bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-8 py-4 rounded-lg shadow-lg">
              <p className="text-sm font-semibold mb-1">🏆 WINNER 🏆</p>
              <p className="text-3xl font-bold">{winner.name}</p>
            </div>
          </div>
        )}
      </div>

      {/* Effects Overlay */}
      <EffectsOverlay
        show={showWinner}
        effectType={settings.effectType}
        winnerName={winner?.name || ''}
      />
    </div>
  );
}

export default App;
