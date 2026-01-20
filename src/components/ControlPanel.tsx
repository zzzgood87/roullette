import { Play, Pause, SkipForward, RotateCcw, Shuffle } from 'lucide-react';
import type { RouletteSettings } from '../types';

interface ControlPanelProps {
  isRunning: boolean;
  isPaused: boolean;
  canSkip: boolean;
  remainingCount: number;
  settings: RouletteSettings;
  onStart: () => void;
  onPause: () => void;
  onSkip: () => void;
  onReset: () => void;
  onShuffle: () => void;
  onSettingsChange: (settings: Partial<RouletteSettings>) => void;
}

const MAP_NAMES = {
  classic: '클래식',
  space: '우주',
  ocean: '바다',
  forest: '숲',
  sunset: '노을',
  neon: '네온',
};

export function ControlPanel({
  isRunning,
  isPaused,
  canSkip,
  remainingCount,
  settings,
  onStart,
  onPause,
  onSkip,
  onReset,
  onShuffle,
  onSettingsChange,
}: ControlPanelProps) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 space-y-6">
      {/* Main Controls */}
      <div className="flex gap-3">
        <button
          onClick={isRunning && !isPaused ? onPause : onStart}
          disabled={remainingCount <= 1}
          className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-colors shadow-md"
        >
          {isRunning && !isPaused ? (
            <>
              <Pause size={20} />
              일시정지
            </>
          ) : (
            <>
              <Play size={20} />
              시작
            </>
          )}
        </button>

        <button
          onClick={onShuffle}
          disabled={isRunning}
          className="px-6 py-3 bg-purple-500 hover:bg-purple-600 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-colors shadow-md flex items-center gap-2"
        >
          <Shuffle size={20} />
          섞기
        </button>

        <button
          onClick={onReset}
          disabled={isRunning && !isPaused}
          className="px-6 py-3 bg-gray-500 hover:bg-gray-600 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-colors shadow-md flex items-center gap-2"
        >
          <RotateCcw size={20} />
          초기화
        </button>
      </div>

      {/* Skip Control */}
      {isRunning && canSkip && (
        <button
          onClick={onSkip}
          className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-yellow-500 hover:bg-yellow-600 text-white font-semibold rounded-lg transition-colors shadow-md animate-pulse"
        >
          <SkipForward size={20} />
          {settings.skipToRemaining}개 남을 때까지 건너뛰기
        </button>
      )}

      {/* Settings */}
      <div className="space-y-4 border-t border-gray-200 dark:border-gray-700 pt-6">
        <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200">설정</h3>

        {/* Map Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            맵 선택
          </label>
          <div className="grid grid-cols-3 gap-2">
            {(Object.keys(MAP_NAMES) as Array<keyof typeof MAP_NAMES>).map((map) => (
              <button
                key={map}
                onClick={() => onSettingsChange({ mapType: map })}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  settings.mapType === map
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
                }`}
              >
                {MAP_NAMES[map]}
              </button>
            ))}
          </div>
        </div>

        {/* Skip to Remaining */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            건너뛰기 개수: {settings.skipToRemaining}개
          </label>
          <input
            type="range"
            min="2"
            max="100"
            value={settings.skipToRemaining}
            onChange={(e) =>
              onSettingsChange({ skipToRemaining: parseInt(e.target.value) })
            }
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700"
          />
          <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mt-1">
            <span>2개</span>
            <span>100개</span>
          </div>
        </div>

        {/* Animation Speed */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            애니메이션 속도
          </label>
          <div className="grid grid-cols-3 gap-2">
            {(['slow', 'medium', 'fast'] as const).map((speed) => (
              <button
                key={speed}
                onClick={() => onSettingsChange({ animationSpeed: speed })}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  settings.animationSpeed === speed
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
                }`}
              >
                {speed === 'slow' ? '느림' : speed === 'medium' ? '보통' : '빠름'}
              </button>
            ))}
          </div>
        </div>

        {/* Effect Type */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            이펙트 효과
          </label>
          <select
            value={settings.effectType}
            onChange={(e) =>
              onSettingsChange({
                effectType: e.target.value as RouletteSettings['effectType'],
              })
            }
            className="w-full px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="confetti">색종이</option>
            <option value="fireworks">불꽃놀이</option>
            <option value="sparkles">반짝임</option>
            <option value="none">없음</option>
          </select>
        </div>

        {/* Auto Save */}
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
            자동 저장
          </label>
          <button
            onClick={() => onSettingsChange({ autoSave: !settings.autoSave })}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
              settings.autoSave ? 'bg-blue-500' : 'bg-gray-300 dark:bg-gray-600'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                settings.autoSave ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      </div>
    </div>
  );
}
