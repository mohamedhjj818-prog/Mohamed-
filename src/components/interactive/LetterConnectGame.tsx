import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RefreshCw, Sparkles, Volume2 } from 'lucide-react';
import { ALPHABET, type LetterData } from '../../data/alphabet';
import { LetterIllustration } from '../LetterIllustration';
import {
  LETTER_PHONICS_MAP,
  playFanfare,
  playPop,
  playSuccess,
  playTryAgain,
  speakEnglish,
  speakLetterPhonics,
} from '../../utils/interactiveAudio';

type ConnectMode = 'case' | 'picture' | 'phonics';

interface LetterConnectGameProps {
  soundEnabled: boolean;
  calmMode: boolean;
  letterPool?: LetterData[];
  onGameCompleted: (streak?: number) => void;
}

interface LineCoords {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
}

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

const MATCH_COLORS = ['#0EA5E9', '#10B981', '#F59E0B', '#EC4899', '#8B5CF6'];

export const LetterConnectGame: React.FC<LetterConnectGameProps> = ({
  soundEnabled,
  calmMode,
  letterPool,
  onGameCompleted,
}) => {
  const pool = letterPool && letterPool.length > 0 ? letterPool : ALPHABET;
  const poolKey = pool.map((l) => l.upper).join('');
  const [mode, setMode] = useState<ConnectMode>('case');
  const [round, setRound] = useState<number>(0);
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [matched, setMatched] = useState<string[]>([]);
  const [wrongMsg, setWrongMsg] = useState<string | null>(null);
  const [lines, setLines] = useState<LineCoords[]>([]);
  const [dragLine, setDragLine] = useState<{
    x1: number;
    y1: number;
    x2: number;
    y2: number;
  } | null>(null);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const leftDotRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const rightDotRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const { leftItems, rightItems } = useMemo<{
    leftItems: LetterData[];
    rightItems: LetterData[];
  }>(() => {
    const count = Math.min(4, pool.length);
    const picked = shuffle(pool).slice(0, count);
    return {
      leftItems: picked,
      rightItems: shuffle(picked),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round, mode, poolKey]);

  const recalcLines = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;
    const cRect = container.getBoundingClientRect();
    const nextLines: LineCoords[] = [];
    matched.forEach((upper, i) => {
      const lEl = leftDotRefs.current[upper];
      const rEl = rightDotRefs.current[upper];
      if (!lEl || !rEl) return;
      const lr = lEl.getBoundingClientRect();
      const rr = rEl.getBoundingClientRect();
      nextLines.push({
        id: upper,
        x1: lr.left + lr.width / 2 - cRect.left,
        y1: lr.top + lr.height / 2 - cRect.top,
        x2: rr.left + rr.width / 2 - cRect.left,
        y2: rr.top + rr.height / 2 - cRect.top,
        color: MATCH_COLORS[i % MATCH_COLORS.length],
      });
    });
    setLines(nextLines);
  }, [matched]);

  useEffect(() => {
    setSelectedLeft(null);
    setMatched([]);
    setWrongMsg(null);
    setLines([]);
    setDragLine(null);
  }, [round, mode, poolKey]);

  useEffect(() => {
    const t = window.setTimeout(recalcLines, 40);
    window.addEventListener('resize', recalcLines);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('resize', recalcLines);
    };
  }, [recalcLines]);

  const playLeftSound = (item: LetterData) => {
    if (mode === 'phonics') {
      speakLetterPhonics(item.upper, soundEnabled, false, calmMode);
    } else if (mode === 'picture') {
      speakEnglish(`${item.upper}, ${item.word}`, soundEnabled, calmMode);
    } else {
      speakEnglish(item.upper, soundEnabled, calmMode);
    }
  };

  const attemptMatch = (leftUpper: string, rightUpper: string) => {
    if (matched.includes(leftUpper) || matched.includes(rightUpper)) return;
    if (leftUpper === rightUpper) {
      playSuccess(soundEnabled);
      speakLetterPhonics(leftUpper, soundEnabled, true, calmMode);
      setWrongMsg(null);
      setSelectedLeft(null);
      setMatched((prev) => {
        const next = [...prev, leftUpper];
        if (next.length === leftItems.length) {
          window.setTimeout(() => {
            playFanfare(soundEnabled);
            onGameCompleted();
          }, 400);
        }
        return next;
      });
    } else {
      playTryAgain(soundEnabled);
      setWrongMsg('ليست مطابقة! جرّب توصيلها برسم آخر.');
      window.setTimeout(() => setWrongMsg(null), 900);
      setSelectedLeft(null);
    }
  };

  const handleLeftPointerDown = (e: React.PointerEvent<HTMLButtonElement>, item: LetterData) => {
    if (matched.includes(item.upper)) return;
    playPop(soundEnabled);
    playLeftSound(item);
    setSelectedLeft(item.upper);

    const container = containerRef.current;
    const dot = leftDotRefs.current[item.upper];
    if (container && dot) {
      const cRect = container.getBoundingClientRect();
      const lr = dot.getBoundingClientRect();
      const x1 = lr.left + lr.width / 2 - cRect.left;
      const y1 = lr.top + lr.height / 2 - cRect.top;
      setDragLine({ x1, y1, x2: e.clientX - cRect.left, y2: e.clientY - cRect.top });
    }
  };

  const handleContainerPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragLine || !containerRef.current) return;
    const cRect = containerRef.current.getBoundingClientRect();
    setDragLine((prev) =>
      prev ? { ...prev, x2: e.clientX - cRect.left, y2: e.clientY - cRect.top } : null
    );
  };

  const handleContainerPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragLine || !selectedLeft) {
      setDragLine(null);
      return;
    }
    const el = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null;
    const rightEl = el?.closest('[data-connect-right]') as HTMLElement | null;
    const rightUpper = rightEl?.dataset.upper;
    setDragLine(null);
    if (rightUpper) {
      attemptMatch(selectedLeft, rightUpper);
    }
  };

  const makeCurvePath = (x1: number, y1: number, x2: number, y2: number) => {
    const cx = (x1 + x2) / 2;
    return `M ${x1} ${y1} C ${cx} ${y1}, ${cx} ${y2}, ${x2} ${y2}`;
  };

  const allDone = matched.length === leftItems.length;

  return (
    <div className="rounded-3xl border-2 border-indigo-200 bg-white p-4 sm:p-6 shadow-sm space-y-4" dir="rtl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-extrabold text-slate-900">
            لعبة توصيل الحروف بالخطوط!
          </h3>
          <p className="text-xs font-semibold text-slate-500">
            اضغط على البطاقة الأولى ثم البطاقة المطابقة، أو اسحب خطاً مباشرةً من النقطة للنقطة!
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            playPop(soundEnabled);
            setRound((r) => r + 1);
          }}
          className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-extrabold text-slate-700 hover:bg-slate-50 cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>جولة جديدة</span>
        </button>
      </div>

      {/* Mode Switch */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'case', label: 'كبير ↔ صغير (A ↔ a)' },
          { id: 'picture', label: 'حرف ↔ صورة (C ↔ 🐱)' },
          { id: 'phonics', label: 'صوت الحرف ↔ صورة (🔊 ↔ 🐱)' },
        ].map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => {
              playPop(soundEnabled);
              setMode(m.id as ConnectMode);
            }}
            className={`rounded-xl border-2 px-3.5 py-2 text-xs font-extrabold cursor-pointer transition-all ${
              mode === m.id
                ? 'border-indigo-600 bg-indigo-600 text-white shadow-xs'
                : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-white'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {wrongMsg && (
        <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 text-center text-xs font-extrabold text-amber-900">
          {wrongMsg}
        </p>
      )}

      {allDone && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-emerald-300 bg-emerald-50 px-5 py-3">
          <span className="flex items-center gap-2 text-sm font-extrabold text-emerald-900">
            <Sparkles className="h-5 w-5 text-amber-500" />
            ممتاز! وصّلت كل الأزواج بشكل صحيح!
          </span>
          <button
            type="button"
            onClick={() => setRound((r) => r + 1)}
            className="rounded-xl bg-emerald-600 px-5 py-2 text-xs font-extrabold text-white hover:bg-emerald-700 cursor-pointer"
          >
            التحدي التالي ←
          </button>
        </div>
      )}

      {/* Interactive Connecting Area (LTR so lines go cleanly left-to-right) */}
      <div
        ref={containerRef}
        dir="ltr"
        onPointerMove={handleContainerPointerMove}
        onPointerUp={handleContainerPointerUp}
        onPointerCancel={() => setDragLine(null)}
        className="relative mx-auto flex max-w-2xl items-stretch justify-between gap-12 sm:gap-24 rounded-3xl border-4 border-indigo-100 bg-slate-50/70 p-4 sm:p-6 touch-none select-none"
      >
        {/* SVG Curved Lines Layer */}
        <svg className="pointer-events-none absolute inset-0 h-full w-full z-10 overflow-visible">
          {lines.map((l) => (
            <path
              key={l.id}
              d={makeCurvePath(l.x1, l.y1, l.x2, l.y2)}
              fill="none"
              stroke={l.color}
              strokeWidth={6}
              strokeLinecap="round"
            />
          ))}
          {dragLine && (
            <path
              d={makeCurvePath(dragLine.x1, dragLine.y1, dragLine.x2, dragLine.y2)}
              fill="none"
              stroke="#6366F1"
              strokeWidth={5}
              strokeDasharray="10 8"
              strokeLinecap="round"
            />
          )}
        </svg>

        {/* Left Column */}
        <div className="relative z-20 flex flex-1 flex-col gap-3">
          {leftItems.map((item) => {
            const isMatched = matched.includes(item.upper);
            const isSel = selectedLeft === item.upper;
            const phonics = LETTER_PHONICS_MAP[item.upper];
            return (
              <div key={item.upper} className="relative flex items-center">
                <button
                  type="button"
                  onPointerDown={(e) => handleLeftPointerDown(e, item)}
                  className={`flex h-20 w-full items-center justify-center gap-2 rounded-2xl border-4 px-3 font-en-display transition-all cursor-pointer ${
                    isMatched
                      ? 'border-emerald-400 bg-emerald-50 text-emerald-800'
                      : isSel
                        ? 'border-indigo-500 bg-indigo-50 scale-[1.03] shadow-sm'
                        : 'border-slate-200 bg-white hover:border-indigo-300'
                  }`}
                >
                  {mode === 'phonics' ? (
                    <div className="flex flex-col items-center gap-0.5">
                      <Volume2 className="h-7 w-7 text-indigo-600" />
                      <span dir="rtl" className="text-xs font-extrabold text-indigo-900">
                        {phonics?.soundLabelAr}
                      </span>
                    </div>
                  ) : (
                    <span className="text-5xl font-bold" style={{ color: item.color }}>
                      {item.upper}
                    </span>
                  )}
                </button>
                <button
                  type="button"
                  ref={(el) => {
                    leftDotRefs.current[item.upper] = el;
                  }}
                  aria-label="نقطة التوصيل"
                  onPointerDown={(e) => handleLeftPointerDown(e, item)}
                  className={`absolute -right-3 h-6 w-6 rounded-full border-4 border-white shadow-sm cursor-pointer ${
                    isMatched ? 'bg-emerald-500' : isSel ? 'bg-indigo-600 scale-115' : 'bg-indigo-400'
                  }`}
                />
              </div>
            );
          })}
        </div>

        {/* Right Column */}
        <div className="relative z-20 flex flex-1 flex-col gap-3">
          {rightItems.map((item) => {
            const isMatched = matched.includes(item.upper);
            return (
              <div
                key={item.upper}
                data-connect-right="1"
                data-upper={item.upper}
                className="relative flex items-center"
              >
                <button
                  type="button"
                  ref={(el) => {
                    rightDotRefs.current[item.upper] = el;
                  }}
                  aria-label="نقطة التوصيل"
                  onClick={() => {
                    if (selectedLeft) attemptMatch(selectedLeft, item.upper);
                  }}
                  className={`absolute -left-3 h-6 w-6 rounded-full border-4 border-white shadow-sm cursor-pointer ${
                    isMatched ? 'bg-emerald-500' : 'bg-amber-400'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => {
                    if (selectedLeft) {
                      attemptMatch(selectedLeft, item.upper);
                    } else {
                      playPop(soundEnabled);
                      speakEnglish(
                        mode === 'case' ? item.upper : item.word,
                        soundEnabled,
                        calmMode
                      );
                    }
                  }}
                  className={`flex h-20 w-full items-center justify-center rounded-2xl border-4 px-2 transition-all cursor-pointer ${
                    isMatched
                      ? 'border-emerald-400 bg-emerald-50'
                      : 'border-slate-200 bg-white hover:border-amber-400'
                  }`}
                >
                  {mode === 'case' ? (
                    <span className="font-en-display text-5xl font-bold" style={{ color: item.color }}>
                      {item.lower}
                    </span>
                  ) : (
                    <div className="flex items-center gap-2">
                      <LetterIllustration letter={item.upper} size={56} />
                      <span dir="rtl" className="hidden sm:inline text-xs font-extrabold text-slate-700">
                        {item.arabicWord}
                      </span>
                    </div>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
