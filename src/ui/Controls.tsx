import { Play, Pause, RotateCcw, Shuffle, SkipForward, Download, Eye, EyeOff } from 'lucide-react';

interface ControlsProps {
  isRunning: boolean;
  isPaused: boolean;
  aliveCount: number;
  phase: 'A' | 'B' | 'C';
  candidatePreview: boolean;
  onStart: () => void;
  onPause: () => void;
  onReset: () => void;
  onShuffle: () => void;
  onJump: (targetCount: number) => void;
  onDownload: () => void;
  onTogglePreview: () => void;
}

export function Controls({
  isRunning,
  isPaused,
  aliveCount,
  phase,
  candidatePreview,
  onStart,
  onPause,
  onReset,
  onShuffle,
  onJump,
  onDownload,
  onTogglePreview,
}: ControlsProps) {
  const canJump = isRunning && aliveCount > 10;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 space-y-4">
      <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-4">
        컨트롤
      </h3>

      {/* Main controls */}
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={isRunning && !isPaused ? onPause : onStart}
          disabled={aliveCount === 0}
          className="flex items-center justify-center gap-2 px-6 py-3 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-colors"
          aria-label={isRunning && !isPaused ? '일시정지' : '시작'}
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
          className="flex items-center justify-center gap-2 px-6 py-3 bg-purple-500 hover:bg-purple-600 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-colors"
          aria-label="섞기"
        >
          <Shuffle size={20} />
          섞기
        </button>

        <button
          onClick={onReset}
          className="flex items-center justify-center gap-2 px-6 py-3 bg-gray-500 hover:bg-gray-600 text-white font-semibold rounded-lg transition-colors"
          aria-label="초기화"
        >
          <RotateCcw size={20} />
          초기화
        </button>

        <button
          onClick={onTogglePreview}
          className="flex items-center justify-center gap-2 px-6 py-3 bg-green-500 hover:bg-green-600 text-white font-semibold rounded-lg transition-colors"
          aria-label="후보 미리보기 토글"
        >
          {candidatePreview ? <Eye size={20} /> : <EyeOff size={20} />}
          {candidatePreview ? '표시' : '숨김'}
        </button>
      </div>

      {/* Jump buttons */}
      {canJump && (
        <div className="space-y-2">
          <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">
            빠르게 건너뛰기
          </p>
          <div className="grid grid-cols-3 gap-2">
            {[10, 20, 30].map(count => (
              <button
                key={count}
                onClick={() => onJump(count)}
                disabled={aliveCount <= count}
                className="flex items-center justify-center gap-1 px-4 py-2 bg-yellow-500 hover:bg-yellow-600 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-colors text-sm"
              >
                <SkipForward size={16} />
                {count}개
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Status */}
      <div className="p-4 bg-gray-100 dark:bg-gray-700 rounded-lg space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-gray-600 dark:text-gray-400">남은 구슬:</span>
          <span className="font-bold text-gray-800 dark:text-white">{aliveCount}개</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-600 dark:text-gray-400">페이즈:</span>
          <span className="font-bold text-gray-800 dark:text-white">
            {phase === 'A' && '초반 (빠름)'}
            {phase === 'B' && '중반 (보통)'}
            {phase === 'C' && '결승 (슬로우)'}
          </span>
        </div>
      </div>

      {/* Download button */}
      <button
        onClick={onDownload}
        className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-indigo-500 hover:bg-indigo-600 text-white font-semibold rounded-lg transition-colors"
        aria-label="이미지 다운로드"
      >
        <Download size={20} />
        결과 이미지 저장
      </button>
    </div>
  );
}
