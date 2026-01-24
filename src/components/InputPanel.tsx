import { useState, useEffect } from 'react';
import type { RouletteItem } from '../types';
import { generatePastelColors } from '../utils/colors';

interface InputPanelProps {
  items: RouletteItem[];
  onItemsChange: (items: RouletteItem[]) => void;
  disabled?: boolean;
}

export function InputPanel({ items, onItemsChange, disabled }: InputPanelProps) {
  const [inputText, setInputText] = useState('');
  const [inputMode, setInputMode] = useState<'text' | 'number'>('text');
  const [numberRange, setNumberRange] = useState({ from: 1, to: 10 });

  // Load saved items from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('roulette-items');
    if (saved && items.length === 0) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          onItemsChange(parsed);
        }
      } catch (error) {
        console.error('Failed to load saved items:', error);
      }
    }
  }, []);

  // Save items to localStorage
  useEffect(() => {
    if (items.length > 0) {
      localStorage.setItem('roulette-items', JSON.stringify(items));
    }
  }, [items]);

  const handleAddText = () => {
    if (!inputText.trim()) return;

    const lines = inputText.split('\n').filter(line => line.trim());
    const colors = generatePastelColors(items.length + lines.length);
    const startIndex = items.length;

    const newItems: RouletteItem[] = lines.map((line, index) => ({
      id: `${Date.now()}-${index}`,
      label: line.trim(),
      color: colors[startIndex + index],
    }));

    onItemsChange([...items, ...newItems]);
    setInputText('');
  };

  const handleGenerateNumbers = () => {
    const { from, to } = numberRange;

    if (from > to) {
      alert('시작 숫자가 끝 숫자보다 클 수 없습니다.');
      return;
    }

    if (to - from > 1000) {
      alert('최대 1000개까지 생성할 수 있습니다.');
      return;
    }

    const numbers: RouletteItem[] = [];
    const colors = generatePastelColors(to - from + 1);

    for (let i = from; i <= to; i++) {
      numbers.push({
        id: `num-${i}`,
        label: i.toString(),
        color: colors[i - from],
      });
    }

    onItemsChange(numbers);
  };

  const handleRemoveItem = (id: string) => {
    const newItems = items.filter(item => item.id !== id);
    // Regenerate colors for consistency
    const colors = generatePastelColors(newItems.length);
    const recoloredItems = newItems.map((item, index) => ({
      ...item,
      color: colors[index],
    }));
    onItemsChange(recoloredItems);
  };

  const handleClearAll = () => {
    if (items.length > 0 && confirm('모든 항목을 삭제하시겠습니까?')) {
      onItemsChange([]);
      localStorage.removeItem('roulette-items');
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 space-y-4">
      <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">
        룰렛 항목 설정
      </h2>

      {/* Mode Selection */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setInputMode('text')}
          className={`flex-1 px-4 py-2 rounded-lg font-medium transition-colors ${
            inputMode === 'text'
              ? 'bg-blue-500 text-white'
              : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
          }`}
          disabled={disabled}
        >
          텍스트 입력
        </button>
        <button
          onClick={() => setInputMode('number')}
          className={`flex-1 px-4 py-2 rounded-lg font-medium transition-colors ${
            inputMode === 'number'
              ? 'bg-blue-500 text-white'
              : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
          }`}
          disabled={disabled}
        >
          숫자 생성
        </button>
      </div>

      {/* Text Input Mode */}
      {inputMode === 'text' && (
        <div className="space-y-3">
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="항목을 입력하세요 (한 줄에 하나씩)&#10;예:&#10;사과&#10;바나나&#10;오렌지"
            className="w-full h-32 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white resize-none"
            disabled={disabled}
          />
          <button
            onClick={handleAddText}
            disabled={disabled || !inputText.trim()}
            className="w-full px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-colors"
          >
            항목 추가
          </button>
        </div>
      )}

      {/* Number Input Mode */}
      {inputMode === 'number' && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                시작 숫자
              </label>
              <input
                type="number"
                value={numberRange.from}
                onChange={(e) => setNumberRange(prev => ({ ...prev, from: parseInt(e.target.value) || 1 }))}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                disabled={disabled}
                min="1"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                끝 숫자
              </label>
              <input
                type="number"
                value={numberRange.to}
                onChange={(e) => setNumberRange(prev => ({ ...prev, to: parseInt(e.target.value) || 10 }))}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                disabled={disabled}
                min="1"
                max="1000"
              />
            </div>
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            총 {Math.max(0, numberRange.to - numberRange.from + 1)}개의 숫자가 생성됩니다
          </p>
          <button
            onClick={handleGenerateNumbers}
            disabled={disabled}
            className="w-full px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-colors"
          >
            숫자 생성
          </button>
        </div>
      )}

      {/* Items List */}
      <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-gray-700 dark:text-gray-300">
            현재 항목 ({items.length})
          </h3>
          {items.length > 0 && (
            <button
              onClick={handleClearAll}
              disabled={disabled}
              className="text-sm text-red-500 hover:text-red-600 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              전체 삭제
            </button>
          )}
        </div>

        <div className="max-h-64 overflow-y-auto space-y-2">
          {items.length === 0 ? (
            <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-4">
              항목이 없습니다. 위에서 추가해주세요.
            </p>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between p-2 rounded-lg border border-gray-200 dark:border-gray-700"
                style={{ backgroundColor: item.color + '30' }}
              >
                <div className="flex items-center gap-2">
                  <div
                    className="w-4 h-4 rounded-full border border-gray-300"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-sm font-medium text-gray-800 dark:text-white">
                    {item.label}
                  </span>
                </div>
                <button
                  onClick={() => handleRemoveItem(item.id)}
                  disabled={disabled}
                  className="text-red-500 hover:text-red-600 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
