import { useState, useEffect } from 'react';
import { InputPanel } from './components/InputPanel';
import { RouletteWheel } from './components/RouletteWheel';
import { ZoomModal } from './components/ZoomModal';
import type { RouletteItem } from './types';

interface HistoryEntry {
  timestamp: number;
  winner: string;
  totalItems: number;
}

export default function App() {
  const [items, setItems] = useState<RouletteItem[]>([]);
  const [isSpinning, setIsSpinning] = useState(false);
  const [winner, setWinner] = useState<RouletteItem | null>(null);
  const [zoomMode, setZoomMode] = useState(false);
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  // Load history from localStorage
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

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && zoomMode) {
        setZoomMode(false);
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [zoomMode]);

  const handleSpin = () => {
    if (items.length === 0) {
      alert('항목을 먼저 추가해주세요!');
      return;
    }

    if (isSpinning) return;

    setWinner(null);
    setIsSpinning(true);
  };

  const handleSpinComplete = (winningItem: RouletteItem) => {
    setIsSpinning(false);
    setWinner(winningItem);

    // Save to history
    const entry: HistoryEntry = {
      timestamp: Date.now(),
      winner: winningItem.label,
      totalItems: items.length,
    };

    const newHistory = [entry, ...history].slice(0, 20); // Keep last 20
    setHistory(newHistory);
    localStorage.setItem('roulette-history', JSON.stringify(newHistory));
  };

  const handleReset = () => {
    if (isSpinning) return;
    setWinner(null);
  };

  const handleToggleZoom = () => {
    if (items.length === 0) {
      alert('항목을 먼저 추가해주세요!');
      return;
    }
    setZoomMode(!zoomMode);
  };

  const handleClearHistory = () => {
    if (confirm('모든 히스토리를 삭제하시겠습니까?')) {
      setHistory([]);
      localStorage.removeItem('roulette-history');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 p-4">
      <div className="container mx-auto max-w-7xl">
        {/* Header */}
        <header className="text-center mb-8">
          <h1 className="text-5xl font-bold text-gray-800 dark:text-white mb-2">
            🎰 랜덤 룰렛
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            공정한 랜덤 추첨 시스템 - 숫자와 텍스트 모두 지원
          </p>
        </header>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Input Panel */}
          <div className="lg:col-span-1">
            <InputPanel
              items={items}
              onItemsChange={setItems}
              disabled={isSpinning}
            />
          </div>

          {/* Roulette Wheel */}
          <div className="lg:col-span-2 space-y-4">
            {/* Canvas */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-4">
              <div className="aspect-square max-h-[600px] mx-auto">
                <RouletteWheel
                  items={items}
                  isSpinning={isSpinning}
                  onSpinComplete={handleSpinComplete}
                />
              </div>
            </div>

            {/* Controls */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
              <div className="flex flex-wrap gap-3 justify-center">
                <button
                  onClick={handleSpin}
                  disabled={isSpinning || items.length === 0}
                  className="px-8 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-lg hover:from-green-600 hover:to-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed font-bold text-lg shadow-lg transition-all transform hover:scale-105"
                >
                  {isSpinning ? '🎡 회전 중...' : '🎲 룰렛 돌리기'}
                </button>

                <button
                  onClick={handleToggleZoom}
                  disabled={items.length === 0}
                  className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed font-medium shadow-lg transition-all"
                >
                  🔍 확대 보기
                </button>

                <button
                  onClick={handleReset}
                  disabled={isSpinning || !winner}
                  className="px-6 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed font-medium shadow-lg transition-all"
                >
                  🔄 초기화
                </button>
              </div>

              {/* Info */}
              <div className="mt-4 text-center text-sm text-gray-600 dark:text-gray-400">
                {items.length > 0 ? (
                  <p>현재 {items.length}개의 항목이 등록되어 있습니다</p>
                ) : (
                  <p>항목을 추가하여 룰렛을 시작하세요</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Winner Display */}
        {winner && (
          <div className="mb-8 animate-bounce">
            <div className="bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 text-white px-12 py-8 rounded-2xl shadow-2xl mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-bold mb-4">🎉 당첨! 🎉</h2>
              <p className="text-5xl font-bold mb-2">{winner.label}</p>
              <p className="text-xl opacity-90">축하합니다!</p>
            </div>
          </div>
        )}

        {/* History */}
        {history.length > 0 && (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-gray-800 dark:text-white">
                최근 결과 (최대 20개)
              </h3>
              <button
                onClick={handleClearHistory}
                className="text-sm text-red-500 hover:text-red-600"
              >
                전체 삭제
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {history.map((entry, idx) => (
                <div
                  key={idx}
                  className="flex flex-col p-4 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-600 rounded-lg"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      {new Date(entry.timestamp).toLocaleString('ko-KR')}
                    </span>
                    <span className="text-xs bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-2 py-1 rounded">
                      {entry.totalItems}개 중
                    </span>
                  </div>
                  <div className="text-lg font-bold text-gray-800 dark:text-white truncate">
                    🏆 {entry.winner}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Zoom Modal */}
      <ZoomModal
        isOpen={zoomMode}
        onClose={() => setZoomMode(false)}
        items={items}
        isSpinning={isSpinning}
        onSpinComplete={handleSpinComplete}
      />
    </div>
  );
}
