import { useState, useEffect } from 'react';
import type { Candidate } from '../engine/types';

interface InputPanelProps {
  onCandidatesChange: (candidates: Candidate[]) => void;
  disabled: boolean;
}

export function InputPanel({ onCandidatesChange, disabled }: InputPanelProps) {
  const [inputText, setInputText] = useState('');
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [allowDuplicates, setAllowDuplicates] = useState(false);

  useEffect(() => {
    const parsed = parseInput(inputText, allowDuplicates);
    setCandidates(parsed);
    onCandidatesChange(parsed);
  }, [inputText, allowDuplicates, onCandidatesChange]);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
      <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-4">
        참가자 입력
      </h3>

      <textarea
        value={inputText}
        onChange={(e) => setInputText(e.target.value)}
        disabled={disabled}
        placeholder={`참가자를 입력하세요 (한 줄에 하나씩)

예시:
김철수*5
이영희*10
박민수

형식: 이름*가중치 (가중치 생략 시 1)`}
        className="w-full h-48 px-4 py-3 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none font-mono text-sm disabled:opacity-50"
      />

      <div className="mt-4 flex items-center justify-between">
        <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
          <input
            type="checkbox"
            checked={allowDuplicates}
            onChange={(e) => setAllowDuplicates(e.target.checked)}
            disabled={disabled}
            className="rounded"
          />
          중복 이름 허용 (체크 해제 시 가중치 합산)
        </label>
        <span className="text-sm text-gray-500 dark:text-gray-400">
          {candidates.length}명 참가자
        </span>
      </div>

      {candidates.length > 0 && (
        <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded">
          <p className="text-sm text-blue-800 dark:text-blue-200">
            총 구슬 수는 자동으로 최적화됩니다 (최대 300개)
          </p>
        </div>
      )}
    </div>
  );
}

function parseInput(input: string, allowDuplicates: boolean): Candidate[] {
  const lines = input
    .split(/[\n,]/)
    .map(line => line.trim())
    .filter(line => line.length > 0);

  const candidateMap = new Map<string, number>();

  lines.forEach(line => {
    let name = line;
    let weight = 1;

    const match = line.match(/^(.+?)\*(\d+(?:\.\d+)?)$/);
    if (match) {
      name = match[1].trim();
      const parsedWeight = parseFloat(match[2]);
      weight = parsedWeight > 0 ? parsedWeight : 1;
    }

    if (allowDuplicates) {
      // Add as separate candidate
      const uniqueName = `${name}_${Math.random().toString(36).substr(2, 9)}`;
      candidateMap.set(uniqueName, weight);
    } else {
      // Merge weights for duplicate names
      const existing = candidateMap.get(name) || 0;
      candidateMap.set(name, existing + weight);
    }
  });

  const candidates: Candidate[] = [];
  candidateMap.forEach((weight, name) => {
    const displayName = allowDuplicates ? name.split('_')[0] : name;
    candidates.push({
      name: displayName,
      weight,
      ballCount: 0, // Will be calculated later
    });
  });

  // Calculate ball counts with compression
  const isMobile = window.innerWidth < 768;
  const maxBalls = isMobile ? 150 : 300;

  const totalWeight = candidates.reduce((sum, c) => sum + c.weight, 0);

  candidates.forEach(candidate => {
    const ratio = candidate.weight / totalWeight;
    candidate.ballCount = Math.max(1, Math.floor(ratio * maxBalls));
  });

  // Adjust to exactly maxBalls
  let totalBalls = candidates.reduce((sum, c) => sum + c.ballCount, 0);
  if (totalBalls < maxBalls) {
    const diff = maxBalls - totalBalls;
    for (let i = 0; i < diff && i < candidates.length; i++) {
      candidates[i].ballCount++;
    }
  }

  return candidates;
}
