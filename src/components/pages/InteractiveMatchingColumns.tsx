import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CheckCircle2, RotateCcw } from 'lucide-react';
import {
  formatLetterSpeech,
  playFanfare,
  playPop,
  playSuccess,
  playTryAgain,
  speakEnglish,
} from '../../utils/interactiveAudio';

export interface MatchColumnItem {
  id: string;
  /** Audio/letter key used for pronunciation (e.g. 'A') */
  speakText?: string;
  /** Optional word to speak after the letter (e.g. 'Apple') */
  speakWord?: string;
  /** Accent color for the connecting line and highlight */
  color?: string;
  node: React.ReactNode;
}

interface LineCoords {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
}

interface InteractiveMatchingColumnsProps {
  leftItems: MatchColumnItem[];
  rightItems: MatchColumnItem[];
  /** Reset trigger signal from parent page reset button */
  resetSignal?: number;
  /** Compact density for 13-row A–Z columns */
  compact?: boolean;
  /** Print mode renders static clean dots (and optional answer lines) */
  isPrint?: boolean;
  showAnswersInPrint?: boolean;
  soundEnabled?: boolean;
  maxWidthClass?: string;
}

const LINE_COLORS = ['#0EA5E9', '#10B981', '#F59E0B', '#EC4899', '#8B5CF6', '#EA580C', '#0D9488'];

/**
 * Zoom-safe interactive matching columns component for book pages.
 * Works inside CSS `transform: scale(zoom)` flipbooks by normalizing viewport rects
 * back into unscaled logical container coordinates.
 * Supports BOTH tap-to-connect (child-friendly on phones) AND drag-to-connect lines!
 */
export const InteractiveMatchingColumns: React.FC<InteractiveMatchingColumnsProps> = ({
  leftItems,
  rightItems,
  resetSignal = 0,
  compact = false,
  isPrint = false,
  showAnswersInPrint = false,
  soundEnabled = true,
  maxWidthClass = 'max-w-lg',
}) => {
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
  const isDraggingRef = useRef(false);

  // Convert viewport client coordinates into unscaled logical coordinates inside containerRef
  const toLocalCoords = useCallback((clientX: number, clientY: number) => {
    const container = containerRef.current;
    if (!container) return { x: 0, y: 0 };
    const cRect = container.getBoundingClientRect();
    const logicalW = container.offsetWidth || cRect.width || 1;
    const logicalH = container.offsetHeight || cRect.height || 1;
    const scaleX = cRect.width ? logicalW / cRect.width : 1;
    const scaleY = cRect.height ? logicalH / cRect.height : 1;
    return {
      x: (clientX - cRect.left) * scaleX,
      y: (clientY - cRect.top) * scaleY,
    };
  }, []);

  const getDotCenter = useCallback(
    (el: HTMLButtonElement | null) => {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return toLocalCoords(r.left + r.width / 2, r.top + r.height / 2);
    },
    [toLocalCoords]
  );

  const recalcLines = useCallback(() => {
    const idsToDraw =
      isPrint && showAnswersInPrint ? leftItems.map((i) => i.id) : matched;
    const next: LineCoords[] = [];
    idsToDraw.forEach((id, i) => {
      const p1 = getDotCenter(leftDotRefs.current[id]);
      const p2 = getDotCenter(rightDotRefs.current[id]);
      if (!p1 || !p2) return;
      const itemColor = leftItems.find((x) => x.id === id)?.color;
      next.push({
        id,
        x1: p1.x,
        y1: p1.y,
        x2: p2.x,
        y2: p2.y,
        color: isPrint ? '#059669' : itemColor || LINE_COLORS[i % LINE_COLORS.length],
      });
    });
    setLines(next);
  }, [getDotCenter, isPrint, leftItems, matched, showAnswersInPrint]);

  useEffect(() => {
    setSelectedLeft(null);
    setMatched([]);
    setWrongMsg(null);
    setLines([]);
    setDragLine(null);
    isDraggingRef.current = false;
  }, [resetSignal]);

  useEffect(() => {
    const t = window.setTimeout(recalcLines, 40);
    window.addEventListener('resize', recalcLines);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('resize', recalcLines);
    };
  }, [recalcLines]);

  const speakItem = (item?: MatchColumnItem) => {
    if (!item?.speakText || isPrint) return;
    if (item.speakWord) {
      speakEnglish(formatLetterSpeech(item.speakText, item.speakWord), soundEnabled);
    } else {
      speakEnglish(item.speakText, soundEnabled);
    }
  };

  const attemptMatch = useCallback(
    (leftId: string, rightId: string) => {
      if (isPrint) return;
      if (matched.includes(leftId) || matched.includes(rightId)) return;
      if (leftId === rightId) {
        playSuccess(soundEnabled);
        const item = leftItems.find((i) => i.id === leftId);
        speakItem(item);
        setWrongMsg(null);
        setSelectedLeft(null);
        setMatched((prev) => {
          const next = [...prev, leftId];
          if (next.length === leftItems.length) {
            window.setTimeout(() => playFanfare(soundEnabled), 350);
          }
          return next;
        });
      } else {
        playTryAgain(soundEnabled);
        setWrongMsg('ليست مطابقة! جرّب توصيلها برسم آخر.');
        window.setTimeout(() => setWrongMsg(null), 1100);
        setSelectedLeft(null);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [isPrint, leftItems, matched, soundEnabled]
  );

  const handleLeftPointerDown = (
    e: React.PointerEvent<HTMLElement>,
    item: MatchColumnItem
  ) => {
    if (isPrint || matched.includes(item.id)) return;
    e.stopPropagation();
    playPop(soundEnabled);
    speakItem(item);
    setSelectedLeft(item.id);
    setWrongMsg(null);

    const start = getDotCenter(leftDotRefs.current[item.id]);
    const curr = toLocalCoords(e.clientX, e.clientY);
    if (start) {
      isDraggingRef.current = true;
      setDragLine({ x1: start.x, y1: start.y, x2: curr.x, y2: curr.y });
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current || !dragLine) return;
    e.stopPropagation();
    const curr = toLocalCoords(e.clientX, e.clientY);
    setDragLine((prev) => (prev ? { ...prev, x2: curr.x, y2: curr.y } : null));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    e.stopPropagation();
    const activeLeft = selectedLeft;
    setDragLine(null);
    if (!activeLeft) return;

    const el = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null;
    const rightEl = el?.closest('[data-match-right-id]') as HTMLElement | null;
    const rightId = rightEl?.dataset.matchRightId;
    if (rightId) {
      attemptMatch(activeLeft, rightId);
    }
  };

  const makeCurvePath = (x1: number, y1: number, x2: number, y2: number) => {
    const cx = (x1 + x2) / 2;
    return `M ${x1} ${y1} C ${cx} ${y1}, ${cx} ${y2}, ${x2} ${y2}`;
  };

  const allDone = !isPrint && leftItems.length > 0 && matched.length === leftItems.length;

  return (
    <div
      data-interactive-match="1"
      data-no-flip="1"
      className="w-full"
    >
      {/* Interactive helper strip (hidden in print) */}
      {!isPrint && (
        <div
          dir="rtl"
          className="no-print mb-2 flex flex-wrap items-center justify-between gap-2 text-[11px]"
        >
          <span className="font-semibold text-slate-500">
            {allDone
              ? 'ممتاز! وصّلت جميع الأزواج بنجاح!'
              : 'اضغط على البطاقة اليسرى ثم المطابقة لها، أو اسحب خطاً بين النقطتين!'}
          </span>
          <div className="flex items-center gap-2">
            {allDone && (
              <span className="flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 font-extrabold text-emerald-800">
                <CheckCircle2 className="h-3.5 w-3.5" />
                أحسنت!
              </span>
            )}
            <span className="rounded-full bg-slate-100 px-2 py-0.5 font-extrabold text-slate-700 tabular-nums">
              {matched.length} / {leftItems.length}
            </span>
            {matched.length > 0 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setMatched([]);
                  setSelectedLeft(null);
                  setWrongMsg(null);
                  setLines([]);
                }}
                className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-0.5 font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                <span>إعادة التوصيل</span>
              </button>
            )}
          </div>
        </div>
      )}

      {!isPrint && wrongMsg && (
        <p
          dir="rtl"
          className="no-print mb-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-center text-[11px] font-extrabold text-amber-900"
        >
          {wrongMsg}
        </p>
      )}

      {/* Columns + SVG Lines Container */}
      <div
        ref={containerRef}
        dir="ltr"
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          isDraggingRef.current = false;
          setDragLine(null);
        }}
        className={`relative mx-auto flex w-full items-stretch justify-between select-none ${
          isPrint ? '' : 'touch-none'
        } ${compact ? 'gap-10' : 'gap-14 sm:gap-20'} ${maxWidthClass}`}
      >
        {/* SVG Connecting Lines Layer */}
        <svg className="pointer-events-none absolute inset-0 z-10 h-full w-full overflow-visible">
          {lines.map((l) => (
            <path
              key={l.id}
              d={makeCurvePath(l.x1, l.y1, l.x2, l.y2)}
              fill="none"
              stroke={l.color}
              strokeWidth={compact ? 3 : 4.5}
              strokeDasharray={isPrint ? '6 4' : undefined}
              strokeLinecap="round"
            />
          ))}
          {dragLine && (
            <path
              d={makeCurvePath(dragLine.x1, dragLine.y1, dragLine.x2, dragLine.y2)}
              fill="none"
              stroke="#6366F1"
              strokeWidth={compact ? 3 : 4}
              strokeDasharray="8 6"
              strokeLinecap="round"
            />
          )}
        </svg>

        {/* Left Column */}
        <div
          className={`relative z-20 flex flex-col justify-between ${
            compact ? 'gap-1.5' : 'gap-2.5'
          }`}
        >
          {leftItems.map((item) => {
            const isDone = !isPrint && matched.includes(item.id);
            const isSel = !isPrint && selectedLeft === item.id;
            return (
              <div
                key={item.id}
                className={`relative flex items-center ${compact ? 'gap-2' : 'gap-3'}`}
              >
                <button
                  type="button"
                  disabled={isPrint}
                  onPointerDown={(e) => handleLeftPointerDown(e, item)}
                  className={`transition-all rounded-xl ${
                    isPrint
                      ? 'cursor-default'
                      : isDone
                        ? 'ring-2 ring-emerald-400 opacity-95 cursor-default'
                        : isSel
                          ? 'ring-2 ring-indigo-500 scale-105 shadow-md cursor-pointer'
                          : 'hover:scale-105 cursor-pointer'
                  }`}
                >
                  {item.node}
                </button>
                <button
                  type="button"
                  disabled={isPrint}
                  ref={(el) => {
                    leftDotRefs.current[item.id] = el;
                  }}
                  aria-label="نقطة التوصيل اليسرى"
                  onPointerDown={(e) => handleLeftPointerDown(e, item)}
                  className={`rounded-full border-2 transition-all ${
                    compact ? 'h-3.5 w-3.5' : 'h-4 w-4'
                  } ${
                    isPrint
                      ? 'border-slate-500 bg-white'
                      : isDone
                        ? 'border-emerald-600 bg-emerald-500 cursor-default'
                        : isSel
                          ? 'border-indigo-700 bg-indigo-500 scale-125 cursor-pointer'
                          : 'border-indigo-500 bg-white hover:bg-indigo-100 cursor-pointer'
                  }`}
                />
              </div>
            );
          })}
        </div>

        {/* Right Column */}
        <div
          className={`relative z-20 flex flex-col justify-between ${
            compact ? 'gap-1.5' : 'gap-2.5'
          }`}
        >
          {rightItems.map((item) => {
            const isDone = !isPrint && matched.includes(item.id);
            return (
              <div
                key={item.id}
                data-match-right-id={item.id}
                className={`relative flex items-center ${compact ? 'gap-2' : 'gap-3'}`}
              >
                <button
                  type="button"
                  disabled={isPrint}
                  ref={(el) => {
                    rightDotRefs.current[item.id] = el;
                  }}
                  aria-label="نقطة التوصيل اليمنى"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (selectedLeft) {
                      attemptMatch(selectedLeft, item.id);
                    } else if (item.speakText) {
                      playPop(soundEnabled);
                      speakItem(item);
                    }
                  }}
                  className={`rounded-full border-2 transition-all ${
                    compact ? 'h-3.5 w-3.5' : 'h-4 w-4'
                  } ${
                    isPrint
                      ? 'border-slate-500 bg-white'
                      : isDone
                        ? 'border-emerald-600 bg-emerald-500 cursor-default'
                        : selectedLeft
                          ? 'border-amber-500 bg-amber-100 scale-115 hover:bg-amber-300 cursor-pointer'
                          : 'border-slate-500 bg-white hover:border-amber-500 cursor-pointer'
                  }`}
                />
                <button
                  type="button"
                  disabled={isPrint}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (selectedLeft) {
                      attemptMatch(selectedLeft, item.id);
                    } else {
                      playPop(soundEnabled);
                      speakItem(item);
                    }
                  }}
                  className={`transition-all rounded-xl ${
                    isPrint
                      ? 'cursor-default'
                      : isDone
                        ? 'ring-2 ring-emerald-400 opacity-95 cursor-default'
                        : selectedLeft
                          ? 'hover:ring-2 hover:ring-amber-400 hover:scale-105 cursor-pointer'
                          : 'hover:scale-105 cursor-pointer'
                  }`}
                >
                  {item.node}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
