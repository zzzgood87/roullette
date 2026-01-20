import { RouletteWheel } from './RouletteWheel';
import type { RouletteItem } from '../types';

interface ZoomModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: RouletteItem[];
  isSpinning: boolean;
  onSpinComplete?: (winner: RouletteItem) => void;
}

export function ZoomModal({ isOpen, onClose, items, isSpinning, onSpinComplete }: ZoomModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-90">
      <div className="relative w-full h-full max-w-4xl max-h-4xl p-8">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors font-medium"
        >
          닫기 (ESC)
        </button>

        {/* Zoomed wheel */}
        <div className="w-full h-full bg-gray-900 rounded-lg overflow-hidden">
          <RouletteWheel
            items={items}
            isSpinning={isSpinning}
            onSpinComplete={onSpinComplete}
            zoomMode={true}
          />
        </div>

        {/* Instructions */}
        <div className="absolute bottom-8 left-0 right-0 text-center">
          <p className="text-white text-lg font-medium">
            당첨 지점을 확대하여 보고 있습니다
          </p>
        </div>
      </div>
    </div>
  );
}
