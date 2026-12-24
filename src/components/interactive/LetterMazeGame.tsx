import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RefreshCw, Sparkles, Volume2 } from 'lucide-react';
import { ALPHABET } from '../../data/alphabet';
import {
  LETTER_PHONICS_MAP,
  playFanfare,
  playPop,
  playSuccess,
  playTryAgain,
  speakLetterPhonics,
} from '../../utils/interactiveAudio';
import { EARLY_SHAPES, getPreviousLetters } from '../../utils/letterSequence';

interface LetterMazeGameProps {
  soundEnabled: boolean;
  calmMode: boolean;
  onGameCompleted: (streak?: number) => void;
}

interface Cell {
  row: number;
  col: number;
  char: string;
  isPath: boolean;
  isStart: boolean;
  isEnd: boolean;
}

const THEMES = [
  { start: '🐝', end: '🌸', label: 'ساعد النحلة للوصول إلى الزهرة!' },
  { start: '🐱', end: '🐟', label: 'ساعد القطة للوصول إلى السمكة!' },
  { start: '🚀', end: '⭐', label: 'ساعد الصاروخ للوصول إلى النجمة!' },
  { start: '🐧', end: '🍦', label: 'ساعد البطريق للوصول إلى الآيس كريم!' },
];

function keyOf(r: number, c: number) {
  return `${r},${c}`;
}

/**
 * Generates a guaranteed solvable orthogonal path from (0,0) to (size-1, size-1)
 * with playful twists (not just a boring straight edge!).
 */
function buildMaze(targetUpper: string, size: number, seed: number): {
  grid: Cell[][];
  pathKeys: string[];
} {
  const target = ALPHABET.find((l) => l.upper === targetUpper) || ALPHABET[0];
  // Strictly use ONLY previously learned letters as maze distractors!
  const distractors = getPreviousLetters(target.upper);

  // Deterministic pseudo-random based on seed + charCode so maze changes cleanly on Replay
  let s = (seed + 1) * 997 + targetUpper.charCodeAt(0) * 31;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };

  // Build winding path moving right/down with occasional detours
  const path: [number, number][] = [[0, 0]];
  const visited = new Set<string>([keyOf(0, 0)]);

  let r = 0;
  let c = 0;
  let safety = 0;
  while ((r !== size - 1 || c !== size - 1) && safety < 200) {
    safety++;
    const candidates: [number, number][] = [];
    if (c + 1 < size && !visited.has(keyOf(r, c + 1))) candidates.push([r, c + 1]);
    if (r + 1 < size && !visited.has(keyOf(r + 1, c))) candidates.push([r + 1, c]);
    // Allow occasional horizontal back/up only if still plenty of room to finish
    if (
      r - 1 >= 0 &&
      c > 0 &&
      c < size - 1 &&
      !visited.has(keyOf(r - 1, c)) &&
      rand() < 0.18
    ) {
      candidates.push([r - 1, c]);
    }
    if (candidates.length === 0) break;

    const pick = candidates[Math.floor(rand() * candidates.length)];
    // Prefer staying near goal if deadlock risk exists
    const [nr, nc] = pick;
    visited.add(keyOf(nr, nc));
    path.push([nr, nc]);
    r = nr;
    c = nc;
  }

  // Fallback direct guarantee to bottom-right if random walk stopped early
  while (r < size - 1) {
    r++;
    if (!visited.has(keyOf(r, c))) {
      visited.add(keyOf(r, c));
      path.push([r, c]);
    }
  }
  while (c < size - 1) {
    c++;
    if (!visited.has(keyOf(r, c))) {
      visited.add(keyOf(r, c));
      path.push([r, c]);
    }
  }

  const pathSet = new Set(path.map(([pr, pc]) => keyOf(pr, pc)));
  const grid: Cell[][] = [];

  for (let row = 0; row < size; row++) {
    const rowArr: Cell[] = [];
    for (let col = 0; col < size; col++) {
      const k = keyOf(row, col);
      const isStart = row === 0 && col === 0;
      const isEnd = row === size - 1 && col === size - 1;
      const isPath = pathSet.has(k);

      let char = '';
      if (isPath) {
        // Alternate uppercase & lowercase along the path so child recognizes both
        char = rand() > 0.45 ? target.upper : target.lower;
      } else if (distractors.length === 0) {
        char = EARLY_SHAPES[Math.floor(rand() * EARLY_SHAPES.length)];
      } else {
        const d = distractors[Math.floor(rand() * distractors.length)];
        char = rand() > 0.45 ? d.upper : d.lower;
      }

      rowArr.push({ row, col, char, isPath, isStart, isEnd });
    }
    grid.push(rowArr);
  }

  return { grid, pathKeys: path.map(([pr, pc]) => keyOf(pr, pc)) };
}

export const LetterMazeGame: React.FC<LetterMazeGameProps> = ({
  soundEnabled,
  calmMode,
  onGameCompleted,
}) => {
  const [targetUpper, setTargetUpper] = useState<string>('A');
  const [gridSize, setGridSize] = useState<number>(5);
  const [seed, setSeed] = useState<number>(1);
  const [won, setWon] = useState<boolean>(false);
  const [wrongKey, setWrongKey] = useState<string | null>(null);
  const [steppedKeys, setSteppedKeys] = useState<string[]>(['0,0']);
  const [hintText, setHintText] = useState<string | null>(null);

  const draggingRef = useRef<boolean>(false);
  const gridRef = useRef<HTMLDivElement | null>(null);

  const targetLetter = ALPHABET.find((l) => l.upper === targetUpper) || ALPHABET[0];
  const phonics = LETTER_PHONICS_MAP[targetLetter.upper];
  const theme = THEMES[seed % THEMES.length];

  const { grid } = useMemo(
    () => buildMaze(targetUpper, gridSize, seed),
    [targetUpper, gridSize, seed]
  );

  useEffect(() => {
    setSteppedKeys(['0,0']);
    setWon(false);
    setWrongKey(null);
    setHintText(null);
  }, [targetUpper, gridSize, seed]);

  const currentPos = useMemo(() => {
    const last = steppedKeys[steppedKeys.length - 1] || '0,0';
    const [r, c] = last.split(',').map(Number);
    return { r, c };
  }, [steppedKeys]);

  const tryStep = useCallback(
    (row: number, col: number) => {
      if (won) return;
      if (row < 0 || col < 0 || row >= gridSize || col >= gridSize) return;
      const cell = grid[row]?.[col];
      if (!cell) return;

      const k = keyOf(row, col);
      // Already visited this cell
      if (steppedKeys.includes(k)) return;

      // Must be orthogonally adjacent to current cell
      const dist = Math.abs(row - currentPos.r) + Math.abs(col - currentPos.c);
      if (dist !== 1) {
        setHintText('اضغط أو اسحب إلى المربع المجاور مباشرةً للرمز!');
        playTryAgain(soundEnabled);
        return;
      }

      const isTargetChar =
        cell.char === targetLetter.upper || cell.char === targetLetter.lower;

      if (isTargetChar || cell.isEnd) {
        setHintText(null);
        setWrongKey(null);
        const nextSteps = [...steppedKeys, k];
        setSteppedKeys(nextSteps);

        if (cell.isEnd) {
          setWon(true);
          playFanfare(soundEnabled);
          speakLetterPhonics(targetLetter.upper, soundEnabled, true, calmMode);
          onGameCompleted();
        } else {
          playSuccess(soundEnabled);
        }
      } else {
        setWrongKey(k);
        setHintText(
          `هذا الحرف (${cell.char}) مختلف — ابحث عن حرف ${targetLetter.upper} أو ${targetLetter.lower}!`
        );
        playTryAgain(soundEnabled);
        window.setTimeout(() => setWrongKey(null), 500);
      }
    },
    [calmMode, currentPos.c, currentPos.r, grid, gridSize, onGameCompleted, soundEnabled, steppedKeys, targetLetter.lower, targetLetter.upper, won]
  );

  // Keyboard arrow support
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (won) return;
      if (e.key === 'ArrowRight') tryStep(currentPos.r, currentPos.c + 1);
      else if (e.key === 'ArrowLeft') tryStep(currentPos.r, currentPos.c - 1);
      else if (e.key === 'ArrowDown') tryStep(currentPos.r + 1, currentPos.c);
      else if (e.key === 'ArrowUp') tryStep(currentPos.r - 1, currentPos.c);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [currentPos.c, currentPos.r, tryStep, won]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const el = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null;
    const cellEl = el?.closest('[data-maze-cell]') as HTMLElement | null;
    if (!cellEl) return;
    const row = Number(cellEl.dataset.row);
    const col = Number(cellEl.dataset.col);
    if (!Number.isNaN(row) && !Number.isNaN(col)) {
      tryStep(row, col);
    }
  };

  const nextRandomLetter = () => {
    playPop(soundEnabled);
    const idx = ALPHABET.findIndex((l) => l.upper === targetUpper);
    const next = ALPHABET[(idx + 1) % ALPHABET.length];
    setTargetUpper(next.upper);
    setSeed((s) => s + 1);
  };

  return (
    <div className="rounded-3xl border-2 border-teal-200 bg-white p-4 sm:p-6 shadow-sm space-y-4" dir="rtl">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-extrabold text-slate-900">
            متاهة حرف{' '}
            <span dir="ltr" className="font-en-display text-2xl" style={{ color: targetLetter.color }}>
              {targetLetter.upper}{targetLetter.lower}
            </span>{' '}
            {theme.start} ← {theme.end}
          </h3>
          <p className="text-xs font-semibold text-slate-500">
            {theme.label} اضغط أو اسحب إصبعك فوق المربعات التي تحتوي على الحرف فقط.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => speakLetterPhonics(targetLetter.upper, soundEnabled, true, calmMode)}
            className="flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-extrabold text-emerald-900 hover:bg-emerald-100 cursor-pointer"
          >
            <Volume2 className="h-4 w-4" />
            <span>صوت الحرف ({phonics?.soundLabelAr})</span>
          </button>

          {[
            { n: 5, label: 'سهل 5×5' },
            { n: 6, label: 'بطل 6×6' },
          ].map((lvl) => (
            <button
              key={lvl.n}
              type="button"
              onClick={() => {
                playPop(soundEnabled);
                setGridSize(lvl.n);
              }}
              className={`rounded-xl px-3 py-1.5 text-xs font-extrabold cursor-pointer ${
                gridSize === lvl.n
                  ? 'bg-teal-600 text-white'
                  : 'border border-slate-200 bg-slate-50 text-slate-700'
              }`}
            >
              {lvl.label}
            </button>
          ))}

          <button
            type="button"
            onClick={() => {
              playPop(soundEnabled);
              setSeed((s) => s + 1);
            }}
            className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-extrabold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>متاهة جديدة</span>
          </button>
        </div>
      </div>

      {/* Letter Picker */}
      <div className="flex gap-1.5 overflow-x-auto pb-1" dir="ltr">
        {ALPHABET.map((item) => {
          const active = item.upper === targetLetter.upper;
          return (
            <button
              key={item.upper}
              type="button"
              onClick={() => {
                playPop(soundEnabled);
                setTargetUpper(item.upper);
              }}
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 font-en-display text-base font-bold cursor-pointer ${
                active
                  ? 'scale-105 border-transparent text-white shadow-xs'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-white'
              }`}
              style={active ? { backgroundColor: item.color } : undefined}
            >
              {item.upper}
            </button>
          );
        })}
      </div>

      {hintText && !won && (
        <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 text-center text-xs font-extrabold text-amber-900">
          {hintText}
        </p>
      )}

      {won && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-emerald-300 bg-emerald-50 px-5 py-3">
          <span className="flex items-center gap-2 text-sm font-extrabold text-emerald-900">
            <Sparkles className="h-5 w-5 text-amber-500" />
            ممتاز يا بطل! عبرت متاهة حرف {targetLetter.upper}{targetLetter.lower} بنجاح {theme.end}
          </span>
          <button
            type="button"
            onClick={nextRandomLetter}
            className="rounded-xl bg-emerald-600 px-5 py-2 text-xs font-extrabold text-white hover:bg-emerald-700 cursor-pointer"
          >
            الحرف التالي ←
          </button>
        </div>
      )}

      {/* Maze Grid (LTR so Start is top-left, End is bottom-right) */}
      <div
        ref={gridRef}
        dir="ltr"
        onPointerDown={(e) => {
          draggingRef.current = true;
          const el = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null;
          const cellEl = el?.closest('[data-maze-cell]') as HTMLElement | null;
          if (cellEl) {
            tryStep(Number(cellEl.dataset.row), Number(cellEl.dataset.col));
          }
        }}
        onPointerMove={handlePointerMove}
        onPointerUp={() => {
          draggingRef.current = false;
        }}
        onPointerLeave={() => {
          draggingRef.current = false;
        }}
        onPointerCancel={() => {
          draggingRef.current = false;
        }}
        className="mx-auto grid max-w-lg gap-1.5 sm:gap-2 rounded-3xl border-4 border-teal-100 bg-teal-50/60 p-2.5 sm:p-4 touch-none select-none"
        style={{ gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))` }}
      >
        {grid.flat().map((cell) => {
          const k = keyOf(cell.row, cell.col);
          const isStepped = steppedKeys.includes(k);
          const isCurrent = cell.row === currentPos.r && cell.col === currentPos.c;
          const isWrong = wrongKey === k;
          const isAdj =
            !won &&
            !isStepped &&
            Math.abs(cell.row - currentPos.r) + Math.abs(cell.col - currentPos.c) === 1;

          return (
            <button
              key={k}
              type="button"
              data-maze-cell="1"
              data-row={cell.row}
              data-col={cell.col}
              onClick={() => tryStep(cell.row, cell.col)}
              className={`relative flex aspect-square items-center justify-center rounded-2xl border-2 font-en-display text-2xl sm:text-3xl font-bold transition-all cursor-pointer ${
                isCurrent
                  ? 'border-emerald-600 bg-emerald-500 text-white shadow-md scale-105'
                  : isStepped
                    ? 'border-emerald-400 bg-emerald-100 text-emerald-900'
                    : isWrong
                      ? 'border-rose-400 bg-rose-100 text-rose-800 -rotate-3'
                      : cell.isEnd
                        ? 'border-amber-400 bg-amber-50 text-slate-900 ring-2 ring-amber-200'
                        : isAdj
                          ? 'border-teal-300 bg-white text-slate-800 hover:border-emerald-400'
                          : 'border-slate-200 bg-white/95 text-slate-700'
              }`}
            >
              {isCurrent ? (
                <span className="text-2xl sm:text-3xl leading-none">{theme.start}</span>
              ) : cell.isEnd ? (
                <span className="text-2xl sm:text-3xl leading-none">{theme.end}</span>
              ) : (
                <span>{cell.char}</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
