import { useState, useEffect } from 'react';
import { FileText } from 'lucide-react';

interface ParticipantInputProps {
  value: string;
  onChange: (value: string) => void;
  onParse: () => void;
  disabled: boolean;
}

export function ParticipantInput({
  value,
  onChange,
  onParse,
  disabled,
}: ParticipantInputProps) {
  const [lineCount, setLineCount] = useState(0);

  useEffect(() => {
    const lines = value.split('\n').filter((line) => line.trim().length > 0);
    setLineCount(lines.length);
  }, [value]);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 flex items-center gap-2">
          <FileText size={20} />
          참가자 입력
        </h3>
        <span className="text-sm text-gray-500 dark:text-gray-400">
          {lineCount}개 항목
        </span>
      </div>

      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        placeholder={`참가자 이름을 입력하세요 (한 줄에 하나씩)

예시:
홍길동
김철수/2          (2배 확률)
이영희*3          (3개 구슬)
박민수/1.5*2      (1.5배 확률의 구슬 2개)
`}
        className="w-full h-64 px-4 py-3 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none font-mono text-sm disabled:opacity-50 disabled:cursor-not-allowed"
      />

      <div className="flex gap-3">
        <button
          onClick={onParse}
          disabled={disabled || value.trim().length === 0}
          className="flex-1 px-6 py-3 bg-green-500 hover:bg-green-600 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-colors shadow-md"
        >
          분석 & 불러오기 ({lineCount}개)
        </button>
      </div>

      <div className="text-xs text-gray-500 dark:text-gray-400 space-y-1">
        <p>
          <strong>사용법:</strong>
        </p>
        <ul className="list-disc list-inside space-y-1 ml-2">
          <li>
            <code className="bg-gray-200 dark:bg-gray-700 px-1 rounded">이름/2</code> - 당첨 확률 2배
          </li>
          <li>
            <code className="bg-gray-200 dark:bg-gray-700 px-1 rounded">이름*3</code> - 구슬 3개
          </li>
          <li>
            <code className="bg-gray-200 dark:bg-gray-700 px-1 rounded">이름/2*3</code> - 2배 확률 구슬 3개
          </li>
        </ul>
      </div>
    </div>
  );
}
