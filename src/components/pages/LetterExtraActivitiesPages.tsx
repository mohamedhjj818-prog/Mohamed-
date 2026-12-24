import React, { useMemo, useState } from 'react';
import { Palette, RotateCcw } from 'lucide-react';
import { ALPHABET, ALPHABET_GROUPS, type LetterData } from '../../data/alphabet';
import { LetterIllustration } from '../LetterIllustration';
import { TracingCanvas } from '../TracingCanvas';
import type { BookSettings } from './CoverPage';
import {
  EARLY_SHAPES,
  getLearnedLettersUpTo,
  getPreviousLetters,
  getSafeDistractorLetters,
  getSafeLetterSequence,
  getSafeMatchingPool,
  pickSafeDistractorChar,
  seededIndex,
} from '../../utils/letterSequence';
import { InteractiveMatchingColumns } from './InteractiveMatchingColumns';

/* ==================== ACTIVITY PAGE 3 PER LETTER: MAZE & COUNT HUNT ==================== */
export const LetterMazeHuntPage: React.FC<{
  letter: LetterData;
  pageNumber: number;
  totalPages: number;
  settings: BookSettings;
  isPrint?: boolean;
}> = ({ letter, pageNumber, totalPages, settings, isPrint = false }) => {
  const groupInfo = ALPHABET_GROUPS.find((g) => g.id === letter.group)!;
  const [selectedCells, setSelectedCells] = useState<number[]>([]);
  const [huntCircled, setHuntCircled] = useState<number[]>([]);
  const [countUpper, setCountUpper] = useState('');
  const [countLower, setCountLower] = useState('');

  const { mazeGrid, pathSet } = useMemo(() => {
    // Choose one of 3 clean winding solvable paths across a 5x5 grid
    const patterns = [
      [0, 1, 6, 11, 12, 13, 18, 23, 24],
      [0, 5, 6, 7, 12, 17, 18, 19, 24],
      [0, 5, 10, 11, 12, 17, 22, 23, 24],
    ];
    const pIdx = seededIndex(letter.upper, patterns.length, 3);
    const pSet = new Set(patterns[pIdx]);
    const grid = Array.from({ length: 25 }, (_, i) => {
      if (pSet.has(i)) return i % 2 === 0 ? letter.upper : letter.lower;
      return pickSafeDistractorChar(letter.upper, i + 1, 'upper', letter.findDistractors);
    });
    return { mazeGrid: grid, pathSet: pSet };
  }, [letter]);

  const { huntGrid, upperTotal, lowerTotal } = useMemo(() => {
    const learnedPrev = getPreviousLetters(letter.upper);
    let u = 0;
    let l = 0;
    const grid = Array.from({ length: 18 }, (_, i) => {
      const pick = seededIndex(letter.upper, 10, i + 20);
      if (pick < 3) {
        u++;
        return letter.upper;
      }
      if (pick < 6) {
        l++;
        return letter.lower;
      }
      if (learnedPrev.length === 0) {
        return EARLY_SHAPES[seededIndex(letter.upper, EARLY_SHAPES.length, i + 50)];
      }
      const d = learnedPrev[seededIndex(letter.upper, learnedPrev.length, i + 50)];
      return i % 2 === 0 ? d.upper : d.lower;
    });
    // Guarantee at least 1 of each
    if (u === 0) {
      grid[0] = letter.upper;
      u = 1;
    }
    if (l === 0) {
      grid[5] = letter.lower;
      l = 1;
    }
    return { huntGrid: grid, upperTotal: u, lowerTotal: l };
  }, [letter]);

  const toggleCell = (idx: number) => {
    if (isPrint) return;
    setSelectedCells((prev) =>
      prev.includes(idx) ? prev.filter((x) => x !== idx) : [...prev, idx]
    );
  };

  return (
    <div
      className="a4-sheet flex flex-col px-7 py-6 print-page-break"
      style={{ backgroundColor: letter.softBg }}
    >
      <div
        className="flex h-full flex-col rounded-[26px] border-2 bg-white px-6 py-5 shadow-sm"
        style={{ borderColor: letter.borderHex }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between border-b pb-3"
          style={{ borderColor: letter.accentBg }}
        >
          <div className="flex items-center gap-3 text-right" dir="rtl">
            <span
              className="flex h-10 w-10 items-center justify-center rounded-xl font-en-display text-xl font-bold text-white"
              style={{ backgroundColor: letter.color }}
            >
              {letter.upper}
            </span>
            <div>
              <p className="text-xs font-bold" style={{ color: letter.color }}>
                {groupInfo.title} · نشاط 3 من 5 · متاهة وبحث
              </p>
              <h2 className="text-xl font-extrabold text-slate-900">
                متاهة حرف{' '}
                <span dir="ltr" className="font-en-display">
                  {letter.upper} {letter.lower}
                </span>{' '}
                وعدّ الحروف
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {!isPrint && (
              <button
                type="button"
                onClick={() => {
                  setSelectedCells([]);
                  setHuntCircled([]);
                  setCountUpper('');
                  setCountLower('');
                }}
                className="no-print flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                <span>إعادة</span>
              </button>
            )}
            <LetterIllustration letter={letter.upper} size={46} />
          </div>
        </div>

        {/* Part 1: 5x5 Solvable Letter Maze */}
        <div
          className="mt-4 rounded-2xl border-2 border-dashed p-4"
          style={{ borderColor: letter.borderHex, backgroundColor: letter.softBg }}
          dir="rtl"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-extrabold text-slate-900">
                1. ساعد {letter.arabicWord} للوصول إلى النجمة الذهبية عبر حرف{' '}
                <span dir="ltr" className="font-en-display text-base" style={{ color: letter.color }}>
                  {letter.upper} / {letter.lower}
                </span>{' '}
                فقط!
              </p>
              <p className="mt-0.5 text-[11px] font-medium text-slate-600">
                لوّن المربعات التي تحتوي على الحرف المطلوب لفتح الطريق.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <LetterIllustration letter={letter.upper} size={42} animated={!isPrint} />
              <span className="text-slate-400">←</span>
              <span className="text-3xl text-amber-400">★</span>
            </div>
          </div>

          <div dir="ltr" className="mx-auto mt-3 grid max-w-[440px] grid-cols-5 gap-2">
            {mazeGrid.map((ch, idx) => {
              const isTarget = ch.toUpperCase() === letter.upper;
              const picked = selectedCells.includes(idx);
              const showAns = isPrint && settings.showAnswersInPrint && pathSet.has(idx);
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={isPrint}
                  onClick={() => toggleCell(idx)}
                  className={`font-en-display flex h-[68px] items-center justify-center rounded-xl border-2 text-3xl font-bold transition-all ${
                    picked || showAns
                      ? isTarget
                        ? 'text-white shadow-sm'
                        : 'border-rose-400 bg-rose-100 text-rose-700'
                      : 'border-slate-300 bg-white text-slate-800 hover:border-sky-400'
                  } ${isPrint ? '' : 'cursor-pointer'}`}
                  style={
                    (picked || showAns) && isTarget
                      ? { backgroundColor: letter.color, borderColor: letter.color }
                      : undefined
                  }
                >
                  {ch}
                </button>
              );
            })}
          </div>
        </div>

        {/* Part 2: Letter Hunt & Count Box */}
        <div className="mt-4 flex flex-1 flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-4" dir="rtl">
          <div>
            <p className="text-sm font-extrabold text-slate-900">
              2. ابحث وحوّط جميع حروف{' '}
              <span dir="ltr" className="font-en-display" style={{ color: letter.color }}>
                {letter.upper}
              </span>{' '}
              و{' '}
              <span dir="ltr" className="font-en-display" style={{ color: letter.color }}>
                {letter.lower}
              </span>{' '}
              ثم عدّها واكتب الرقم:
            </p>
            <div dir="ltr" className="mt-3 grid grid-cols-6 gap-2.5">
              {huntGrid.map((ch, idx) => {
                const isUpper = ch === letter.upper;
                const isLower = ch === letter.lower;
                const isTarget = isUpper || isLower;
                const picked = huntCircled.includes(idx);
                const showAns = isPrint && settings.showAnswersInPrint && isTarget;
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={isPrint}
                    onClick={() =>
                      setHuntCircled((prev) =>
                        prev.includes(idx) ? prev.filter((x) => x !== idx) : [...prev, idx]
                      )
                    }
                    className={`font-en-display flex h-14 items-center justify-center rounded-full border-2 text-2xl font-bold transition-all ${
                      picked || showAns
                        ? isTarget
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-700 ring-2 ring-emerald-300'
                          : 'border-rose-400 bg-rose-50 text-rose-600'
                        : 'border-slate-300 bg-white text-slate-800'
                    } ${isPrint ? '' : 'cursor-pointer'}`}
                  >
                    {ch}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-4">
            <div className="flex items-center justify-between rounded-2xl border-2 border-slate-200 bg-white px-4 py-3">
              <span className="text-xs font-extrabold text-slate-700">
                كم حرفاً كبيراً ({letter.upper})؟
              </span>
              {isPrint ? (
                <span className="font-en-display flex h-11 w-14 items-center justify-center rounded-xl border-2 border-dashed border-slate-400 text-2xl font-bold text-emerald-700">
                  {settings.showAnswersInPrint ? upperTotal : ''}
                </span>
              ) : (
                <input
                  type="text"
                  maxLength={2}
                  value={countUpper}
                  onChange={(e) => setCountUpper(e.target.value)}
                  className="font-en-display h-11 w-14 rounded-xl border-2 border-dashed border-slate-400 text-center text-2xl font-bold outline-none focus:border-sky-500"
                />
              )}
            </div>
            <div className="flex items-center justify-between rounded-2xl border-2 border-slate-200 bg-white px-4 py-3">
              <span className="text-xs font-extrabold text-slate-700">
                كم حرفاً صغيراً ({letter.lower})؟
              </span>
              {isPrint ? (
                <span className="font-en-display flex h-11 w-14 items-center justify-center rounded-xl border-2 border-dashed border-slate-400 text-2xl font-bold text-emerald-700">
                  {settings.showAnswersInPrint ? lowerTotal : ''}
                </span>
              ) : (
                <input
                  type="text"
                  maxLength={2}
                  value={countLower}
                  onChange={(e) => setCountLower(e.target.value)}
                  className="font-en-display h-11 w-14 rounded-xl border-2 border-dashed border-slate-400 text-center text-2xl font-bold outline-none focus:border-sky-500"
                />
              )}
            </div>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2 text-[11px] font-semibold text-slate-400">
          <span dir="ltr" className="font-en-kid">
            Little Stars ABC · Maze &amp; Hunt · {letter.upper}{letter.lower}
          </span>
          <span>صفحة {pageNumber} من {totalPages}</span>
        </div>
      </div>
    </div>
  );
};

/* ==================== ACTIVITY PAGE 4 PER LETTER: COLOR BUBBLES, MATCH & ODD ==================== */
export const LetterColorMatchPage: React.FC<{
  letter: LetterData;
  pageNumber: number;
  totalPages: number;
  settings: BookSettings;
  isPrint?: boolean;
}> = ({ letter, pageNumber, totalPages, settings, isPrint = false }) => {
  const groupInfo = ALPHABET_GROUPS.find((g) => g.id === letter.group)!;
  const matchingPool = useMemo(() => getSafeMatchingPool(letter.upper, 5), [letter.upper]);
  const prevLetters = useMemo(() => getPreviousLetters(letter.upper), [letter.upper]);
  const [activeBrush, setActiveBrush] = useState(letter.color);
  const [bubbleColors, setBubbleColors] = useState<Record<number, string>>({});
  const [oddPicked, setOddPicked] = useState<Record<number, number>>({});
  const [matchReset, setMatchReset] = useState(0);

  const bubbles = useMemo(() => {
    const out: string[] = [];
    for (let i = 0; i < 12; i++) {
      const r = seededIndex(letter.upper, 10, i + 5);
      if (r < 4) out.push(letter.upper);
      else if (r < 7) out.push(letter.lower);
      else if (prevLetters.length === 0) {
        out.push(EARLY_SHAPES[seededIndex(letter.upper, EARLY_SHAPES.length, i + 9)]);
      } else {
        const n = prevLetters[seededIndex(letter.upper, prevLetters.length, i + 9)];
        out.push(i % 2 === 0 ? n.upper : n.lower);
      }
    }
    return out;
  }, [letter, prevLetters]);

  const shuffledLowers = useMemo(() => {
    const arr = matchingPool.map((n) => n.lower);
    if (arr.length <= 1) return arr;
    const shift = arr.length >= 4 ? 2 : 1;
    return [...arr.slice(shift), ...arr.slice(0, shift)];
  }, [matchingPool]);

  const oddRows = useMemo(() => {
    const pickPrev = (salt: number, isLower: boolean) => {
      if (prevLetters.length === 0) {
        return EARLY_SHAPES[salt % EARLY_SHAPES.length];
      }
      const l = prevLetters[salt % prevLetters.length];
      return isLower ? l.lower : l.upper;
    };
    const other1 = pickPrev(0, false);
    const other2 = pickPrev(1, true);
    const other3 = pickPrev(2, false);
    return [
      { items: [letter.upper, letter.upper, other1, letter.upper, letter.upper], oddIdx: 2 },
      { items: [letter.lower, other2, letter.lower, letter.lower, letter.lower], oddIdx: 1 },
      { items: [letter.upper, letter.upper, letter.upper, letter.upper, other3], oddIdx: 4 },
    ];
  }, [letter, prevLetters]);

  return (
    <div
      className="a4-sheet flex flex-col px-7 py-6 print-page-break"
      style={{ backgroundColor: letter.softBg }}
    >
      <div
        className="flex h-full flex-col rounded-[26px] border-2 bg-white px-6 py-5 shadow-sm"
        style={{ borderColor: letter.borderHex }}
      >
        <div
          className="flex items-center justify-between border-b pb-3"
          style={{ borderColor: letter.accentBg }}
        >
          <div className="flex items-center gap-3 text-right" dir="rtl">
            <span
              className="flex h-10 w-10 items-center justify-center rounded-xl font-en-display text-xl font-bold text-white"
              style={{ backgroundColor: letter.color }}
            >
              {letter.upper}
            </span>
            <div>
              <p className="text-xs font-bold" style={{ color: letter.color }}>
                {groupInfo.title} · نشاط 4 من 5 · تلوين وتوصيل
              </p>
              <h2 className="text-xl font-extrabold text-slate-900">
                لوّن وصلّ واكتشف المختلف لحرف{' '}
                <span dir="ltr" className="font-en-display">
                  {letter.upper} {letter.lower}
                </span>
              </h2>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {!isPrint && (
              <button
                type="button"
                onClick={() => {
                  setBubbleColors({});
                  setOddPicked({});
                  setMatchReset((r) => r + 1);
                }}
                className="no-print flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                <span>إعادة</span>
              </button>
            )}
            <Palette className="h-7 w-7 shrink-0" style={{ color: letter.color }} />
          </div>
        </div>

        {/* Part 1: Color Bubbles Uppercase vs Lowercase */}
        <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4" dir="rtl">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-extrabold text-slate-900">
              1. لوّن فقاعات حرف ({letter.upper}) بلونه الأساسي، وحرف ({letter.lower}) باللون الأصفر!
            </p>
            {!isPrint && (
              <div className="no-print flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveBrush(letter.color)}
                  className={`flex items-center gap-1 rounded-lg border px-2 py-1 text-[10px] font-bold cursor-pointer ${
                    activeBrush === letter.color ? 'border-slate-900 bg-white' : 'border-slate-200 bg-white'
                  }`}
                >
                  <span className="h-3.5 w-3.5 rounded-full" style={{ backgroundColor: letter.color }} />
                  {letter.upper}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveBrush('#F59E0B')}
                  className={`flex items-center gap-1 rounded-lg border px-2 py-1 text-[10px] font-bold cursor-pointer ${
                    activeBrush === '#F59E0B' ? 'border-slate-900 bg-white' : 'border-slate-200 bg-white'
                  }`}
                >
                  <span className="h-3.5 w-3.5 rounded-full bg-amber-500" />
                  {letter.lower}
                </button>
              </div>
            )}
          </div>

          <div dir="ltr" className="mt-3 grid grid-cols-6 gap-2.5">
            {bubbles.map((ch, idx) => {
              const autoColor =
                ch === letter.upper ? letter.color : ch === letter.lower ? '#F59E0B' : '#FFFFFF';
              const bg = isPrint
                ? settings.showAnswersInPrint
                  ? autoColor
                  : '#FFFFFF'
                : bubbleColors[idx] || '#FFFFFF';
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={isPrint}
                  onClick={() => setBubbleColors((p) => ({ ...p, [idx]: activeBrush }))}
                  className={`font-en-display flex h-[62px] items-center justify-center rounded-full border-[2.5px] border-slate-800 text-2xl font-bold transition-transform ${
                    bg === '#FFFFFF' ? 'text-slate-800' : 'text-white'
                  } ${isPrint ? '' : 'hover:scale-105 cursor-pointer'}`}
                  style={{ backgroundColor: bg }}
                >
                  {ch}
                </button>
              );
            })}
          </div>
        </div>

        {/* Part 2: Matching Uppercase to Lowercase Columns */}
        <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-4" dir="rtl">
          <p className="mb-2 text-sm font-extrabold text-slate-900">
            2. صِل بخط بين كل حرف كبير وحرفه الصغير:
          </p>
          <InteractiveMatchingColumns
            isPrint={isPrint}
            showAnswersInPrint={settings.showAnswersInPrint}
            resetSignal={matchReset}
            maxWidthClass="max-w-md"
            leftItems={matchingPool.map((n) => ({
              id: n.upper,
              speakText: n.upper,
              speakWord: n.word,
              color: n.color,
              node: (
                <span
                  className="font-en-display flex h-11 w-14 items-center justify-center rounded-xl border-2 text-2xl font-bold"
                  style={{
                    backgroundColor: n.softBg,
                    borderColor: n.borderHex,
                    color: n.color,
                  }}
                >
                  {n.upper}
                </span>
              ),
            }))}
            rightItems={shuffledLowers.map((lowerCh) => {
              const match = matchingPool.find((m) => m.lower === lowerCh)!;
              return {
                id: match.upper,
                speakText: match.upper,
                speakWord: match.word,
                color: match.color,
                node: (
                  <span className="font-en-display flex h-11 w-14 items-center justify-center rounded-xl border-2 border-slate-300 bg-slate-50 text-2xl font-bold text-slate-800">
                    {lowerCh}
                  </span>
                ),
              };
            })}
          />
        </div>

        {/* Part 3: Odd One Out */}
        <div className="mt-4 flex-1 rounded-2xl border border-slate-200 bg-slate-50/70 p-4" dir="rtl">
          <p className="text-sm font-extrabold text-slate-900">
            3. اكتشف الحرف المختلف في كل صف وضع حوله دائرة:
          </p>
          <div className="mt-3 space-y-2.5">
            {oddRows.map((row, rIdx) => (
              <div key={rIdx} dir="ltr" className="grid grid-cols-5 gap-2.5">
                {row.items.map((ch, cIdx) => {
                  const picked = oddPicked[rIdx] === cIdx;
                  const showAns = isPrint && settings.showAnswersInPrint && cIdx === row.oddIdx;
                  const isCorrect = cIdx === row.oddIdx;
                  return (
                    <button
                      key={cIdx}
                      type="button"
                      disabled={isPrint}
                      onClick={() => setOddPicked((p) => ({ ...p, [rIdx]: cIdx }))}
                      className={`font-en-display flex h-12 items-center justify-center rounded-xl border-2 text-2xl font-bold ${
                        picked || showAns
                          ? isCorrect
                            ? 'border-emerald-500 bg-emerald-50 text-emerald-700 ring-2 ring-emerald-300'
                            : 'border-rose-400 bg-rose-50 text-rose-700'
                          : 'border-slate-200 bg-white text-slate-800'
                      } ${isPrint ? '' : 'cursor-pointer'}`}
                    >
                      {ch}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2 text-[11px] font-semibold text-slate-400">
          <span dir="ltr" className="font-en-kid">
            Little Stars ABC · Color &amp; Match · {letter.upper}{letter.lower}
          </span>
          <span>صفحة {pageNumber} من {totalPages}</span>
        </div>
      </div>
    </div>
  );
};

/* ==================== ACTIVITY PAGE 5 PER LETTER: LETTERS-ONLY NEIGHBORS, TWIN MATCH & DRAWING ==================== */
const TRICKY_TWINS: Record<string, string[]> = {
  b: ['d', 'p', 'q'],
  d: ['b', 'p', 'q'],
  p: ['b', 'd', 'q'],
  q: ['p', 'd', 'b'],
  m: ['n', 'w', 'u'],
  n: ['m', 'u', 'h'],
  u: ['n', 'v', 'w'],
  v: ['u', 'w', 'y'],
  w: ['m', 'v', 'u'],
  i: ['j', 'l', 't'],
  j: ['i', 'g', 'l'],
  l: ['i', 't', 'f'],
  f: ['t', 'l', 'j'],
  t: ['f', 'l', 'i'],
  c: ['e', 'o', 'a'],
  e: ['c', 'o', 'a'],
  o: ['c', 'a', 'e'],
  a: ['o', 'e', 'c'],
  g: ['q', 'j', 'y'],
  y: ['v', 'g', 'j'],
  h: ['n', 'b', 'k'],
  k: ['h', 'x', 'r'],
  r: ['n', 'k', 'v'],
  s: ['z', 'c', 'x'],
  z: ['s', 'x', 'n'],
  x: ['k', 'z', 'v'],
};

/* Helper moved to src/utils/letterSequence.ts -> getSafeLetterSequence */

export const LetterWriteQuizPage: React.FC<{
  letter: LetterData;
  pageNumber: number;
  totalPages: number;
  settings: BookSettings;
  isPrint?: boolean;
  tracingEnabled?: boolean;
  penColor?: string;
  penWidth?: number;
  eraser?: boolean;
  clearSignal?: number;
}> = ({
  letter,
  pageNumber,
  totalPages,
  settings,
  isPrint = false,
  tracingEnabled = false,
  penColor = '#2563EB',
  penWidth = 5,
  eraser = false,
  clearSignal = 0,
}) => {
  const groupInfo = ALPHABET_GROUPS.find((g) => g.id === letter.group)!;
  const letterIdx = ALPHABET.findIndex((a) => a.upper === letter.upper);
  const [twinPicked, setTwinPicked] = useState<Record<number, string>>({});
  const [upperSeqInputs, setUpperSeqInputs] = useState<Record<number, string>>({});
  const [lowerSeqInputs, setLowerSeqInputs] = useState<Record<number, string>>({});

  const upperSeq = useMemo(() => getSafeLetterSequence(letterIdx, true), [letterIdx]);
  const lowerSeq = useMemo(() => getSafeLetterSequence(letterIdx, false), [letterIdx]);

  const twinRows = useMemo(() => {
    const trio = getSafeMatchingPool(letter.upper, 3);
    const learnedAll = getLearnedLettersUpTo(letter.upper);
    return trio.map((target, rIdx) => {
      const preferred = (TRICKY_TWINS[target.lower] || []).filter(
        (ch) => ch !== target.lower
      );
      const otherLearned = learnedAll.filter((l) => l.upper !== target.upper);
      const safeChoices: string[] = [];
      for (const p of preferred) {
        if (otherLearned.some((l) => l.lower === p) && !safeChoices.includes(p)) {
          safeChoices.push(p);
        }
      }
      for (const l of [...otherLearned].reverse()) {
        if (safeChoices.length >= 3) break;
        if (!safeChoices.includes(l.lower)) safeChoices.push(l.lower);
      }
      // For A (no other letters learned yet), add friendly non-letter shapes only
      const base =
        safeChoices.length === 0
          ? [target.lower, EARLY_SHAPES[0], EARLY_SHAPES[1]]
          : [target.lower, ...safeChoices.slice(0, 3)];
      const rot = seededIndex(letter.upper, base.length, rIdx + 11);
      const options = [...base.slice(rot), ...base.slice(0, rot)];
      return { target, options };
    });
  }, [letter]);

  const storageKey = `abc-artbox-${letter.upper}`;
  const savedImg =
    isPrint && settings.includeDrawingsInPrint && typeof window !== 'undefined'
      ? window.localStorage.getItem(storageKey)
      : null;

  return (
    <div
      className="a4-sheet flex flex-col px-7 py-6 print-page-break"
      style={{ backgroundColor: letter.softBg }}
    >
      <div
        className="flex h-full flex-col rounded-[26px] border-2 bg-white px-6 py-5 shadow-sm"
        style={{ borderColor: letter.borderHex }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between border-b pb-3"
          style={{ borderColor: letter.accentBg }}
        >
          <div className="flex items-center gap-3 text-right" dir="rtl">
            <span
              className="flex h-10 w-10 items-center justify-center rounded-xl font-en-display text-xl font-bold text-white"
              style={{ backgroundColor: letter.color }}
            >
              {letter.upper}
            </span>
            <div>
              <p className="text-xs font-bold" style={{ color: letter.color }}>
                {groupInfo.title} · نشاط 5 من 5 · جيران الحرف والتوأم والرسم
              </p>
              <h2 className="text-xl font-extrabold text-slate-900">
                ألغاز ورسم حرف{' '}
                <span dir="ltr" className="font-en-display">
                  {letter.upper} {letter.lower}
                </span>
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {!isPrint && (
              <button
                type="button"
                onClick={() => {
                  setTwinPicked({});
                  setUpperSeqInputs({});
                  setLowerSeqInputs({});
                }}
                className="no-print flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                <span>إعادة</span>
              </button>
            )}
            <LetterIllustration letter={letter.upper} size={46} />
          </div>
        </div>

        {/* Part 1: Before & After Letter Neighbors (Pure Alphabet Order) */}
        <div
          className="mt-3.5 rounded-2xl border-2 border-dashed p-4"
          style={{ borderColor: letter.borderHex, backgroundColor: letter.softBg }}
          dir="rtl"
        >
          <p className="text-sm font-extrabold text-slate-900">
            {letterIdx === 0
              ? '1. أول حرف في الأبجدية! اكتب الحرف الكبير والصغير مرة أخرى:'
              : '1. قطار الحروف التي تعلّمناها! اكتب الحروف الناقصة بالترتيب:'}
          </p>

          <div className="mt-3 grid grid-cols-2 gap-4" dir="ltr">
            {/* Uppercase Sequence */}
            <div className="flex flex-col items-center rounded-2xl border border-slate-200 bg-white px-3 py-3">
              <p dir="rtl" className="mb-2 text-[11px] font-extrabold text-slate-500">
                قطار الحروف الكبيرة (Capital)
              </p>
              <div className="flex items-center gap-2">
                {upperSeq.map((slot, i) => (
                  <React.Fragment key={i}>
                    {i > 0 && <span className="font-en-display text-lg font-bold text-slate-300">→</span>}
                    {slot.blank ? (
                      isPrint ? (
                        <span
                          className="font-en-display flex h-14 w-14 items-center justify-center rounded-xl border-2 border-dashed text-3xl font-bold text-emerald-700"
                          style={{ borderColor: letter.color }}
                        >
                          {settings.showAnswersInPrint ? slot.value : ''}
                        </span>
                      ) : (
                        <input
                          type="text"
                          maxLength={1}
                          value={upperSeqInputs[i] || ''}
                          onChange={(e) =>
                            setUpperSeqInputs((p) => ({ ...p, [i]: e.target.value.toUpperCase() }))
                          }
                          className="font-en-display h-14 w-14 rounded-xl border-2 border-dashed text-center text-3xl font-bold text-slate-900 outline-none focus:border-sky-500"
                          style={{ borderColor: letter.color }}
                        />
                      )
                    ) : (
                      <span
                        className="font-en-display flex h-14 w-14 items-center justify-center rounded-xl text-3xl font-bold text-white shadow-xs"
                        style={{ backgroundColor: letter.color }}
                      >
                        {slot.value}
                      </span>
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>

            {/* Lowercase Sequence */}
            <div className="flex flex-col items-center rounded-2xl border border-slate-200 bg-white px-3 py-3">
              <p dir="rtl" className="mb-2 text-[11px] font-extrabold text-slate-500">
                قطار الحروف الصغيرة (Small)
              </p>
              <div className="flex items-center gap-2">
                {lowerSeq.map((slot, i) => (
                  <React.Fragment key={i}>
                    {i > 0 && <span className="font-en-display text-lg font-bold text-slate-300">→</span>}
                    {slot.blank ? (
                      isPrint ? (
                        <span
                          className="font-en-display flex h-14 w-14 items-center justify-center rounded-xl border-2 border-dashed text-3xl font-bold text-emerald-700"
                          style={{ borderColor: letter.color }}
                        >
                          {settings.showAnswersInPrint ? slot.value : ''}
                        </span>
                      ) : (
                        <input
                          type="text"
                          maxLength={1}
                          value={lowerSeqInputs[i] || ''}
                          onChange={(e) =>
                            setLowerSeqInputs((p) => ({ ...p, [i]: e.target.value.toLowerCase() }))
                          }
                          className="font-en-display h-14 w-14 rounded-xl border-2 border-dashed text-center text-3xl font-bold text-slate-900 outline-none focus:border-sky-500"
                          style={{ borderColor: letter.color }}
                        />
                      )
                    ) : (
                      <span
                        className="font-en-display flex h-14 w-14 items-center justify-center rounded-xl text-3xl font-bold text-white shadow-xs"
                        style={{ backgroundColor: letter.color }}
                      >
                        {slot.value}
                      </span>
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Part 2: Twin Letter Visual Discrimination (Capital -> Small Match) */}
        <div className="mt-3.5 rounded-2xl border border-slate-200 bg-slate-50/70 p-4" dir="rtl">
          <p className="text-sm font-extrabold text-slate-900">
            2. تحدّي التوأم! ضع دائرة حول الحرف الصغير المطابق لكل حرف كبير:
          </p>
          <div className="mt-2.5 space-y-2.5" dir="ltr">
            {twinRows.map((row, rIdx) => (
              <div
                key={row.target.upper}
                className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-2"
              >
                <div className="flex items-center gap-3">
                  <span
                    className="font-en-display flex h-12 w-12 items-center justify-center rounded-xl text-3xl font-bold text-white shadow-xs"
                    style={{ backgroundColor: row.target.color }}
                  >
                    {row.target.upper}
                  </span>
                  <span className="font-en-display text-xl font-bold text-slate-300">→</span>
                </div>
                <div
                  className={`grid flex-1 max-w-[380px] gap-2.5 ${
                    row.options.length === 2
                      ? 'grid-cols-2'
                      : row.options.length === 3
                        ? 'grid-cols-3'
                        : 'grid-cols-4'
                  }`}
                >
                  {row.options.map((opt) => {
                    const isCorrect = opt === row.target.lower;
                    const picked = twinPicked[rIdx] === opt;
                    const showAns = isPrint && settings.showAnswersInPrint && isCorrect;
                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={isPrint}
                        onClick={() => setTwinPicked((p) => ({ ...p, [rIdx]: opt }))}
                        className={`font-en-display flex h-12 items-center justify-center rounded-full border-2 text-2xl font-bold transition-all ${
                          picked || showAns
                            ? isCorrect
                              ? 'border-emerald-500 bg-emerald-50 text-emerald-700 ring-2 ring-emerald-300'
                              : 'border-rose-400 bg-rose-50 text-rose-700'
                            : 'border-slate-300 bg-slate-50 text-slate-800 hover:border-sky-400'
                        } ${isPrint ? '' : 'cursor-pointer'}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Part 3: Guided Creative Letter Drawing Box */}
        <div
          className="relative mt-3.5 flex flex-1 flex-col rounded-2xl border-2 border-dashed p-3.5"
          style={{ borderColor: letter.borderHex, backgroundColor: letter.softBg }}
          dir="rtl"
        >
          <div className="flex items-center justify-between">
            <p className="text-sm font-extrabold text-slate-900">
              3. حوّل حرف{' '}
              <span dir="ltr" className="font-en-display" style={{ color: letter.color }}>
                {letter.upper}
              </span>{' '}
              إلى رسمة جميلة ملوّنة!
            </p>
            <span className="text-xs font-semibold text-slate-600">
              فكرة: {letter.drawingIdeaAr}
            </span>
          </div>

          <div className="relative mt-2 flex flex-1 items-center justify-center rounded-2xl bg-white">
            <span
              dir="ltr"
              className="font-en-display pointer-events-none text-[165px] leading-none font-bold opacity-10 select-none"
              style={{ color: letter.color }}
            >
              {letter.upper}
            </span>
            {!isPrint && (
              <TracingCanvas
                storageKey={storageKey}
                penColor={penColor}
                penWidth={penWidth}
                eraser={eraser}
                enabled={tracingEnabled}
                clearSignal={clearSignal}
                className="absolute inset-0 z-20 h-full w-full rounded-2xl"
              />
            )}
            {isPrint && savedImg && (
              <img
                src={savedImg}
                alt="Letter creative sketch"
                className="pointer-events-none absolute inset-0 z-20 h-full w-full object-fill"
              />
            )}
          </div>
        </div>

        {/* Part 4: Write from Memory Row + Reward Stars */}
        <div className="mt-3.5 grid grid-cols-12 gap-3" dir="rtl">
          <div className="col-span-9 rounded-2xl border border-slate-200 bg-white p-3.5">
            <p className="text-xs font-extrabold text-slate-800">
              4. بطل الذاكرة! اكتب الحرف الكبير والصغير 3 مرات بخطك الجميل:
            </p>
            <div dir="ltr" className="writing-rules mt-2 flex h-16 items-center justify-around rounded-md bg-slate-50/40 px-4">
              {[0, 1, 2].map((idx) => (
                <div key={idx} className="flex items-baseline gap-2.5">
                  <span
                    className={`font-en-display text-3xl font-bold ${
                      isPrint && settings.showAnswersInPrint ? 'text-emerald-700' : 'opacity-20'
                    }`}
                    style={
                      isPrint && settings.showAnswersInPrint ? undefined : { color: letter.color }
                    }
                  >
                    {idx === 0 || (isPrint && settings.showAnswersInPrint) ? letter.upper : '·'}
                  </span>
                  <span
                    className={`font-en-display text-3xl font-bold ${
                      isPrint && settings.showAnswersInPrint ? 'text-emerald-700' : 'opacity-20'
                    }`}
                    style={
                      isPrint && settings.showAnswersInPrint ? undefined : { color: letter.color }
                    }
                  >
                    {idx === 0 || (isPrint && settings.showAnswersInPrint) ? letter.lower : '·'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="col-span-3 flex flex-col items-center justify-center rounded-2xl border border-amber-200 bg-amber-50/70 p-3 text-center">
            <p className="text-[11px] font-extrabold text-amber-900">مكافأة البطل</p>
            <p className="mt-1.5 text-2xl tracking-widest text-amber-400">☆ ☆ ☆</p>
            <p className="mt-1 text-[10px] font-semibold text-amber-800">لوّن النجوم</p>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2 text-[11px] font-semibold text-slate-400">
          <span dir="ltr" className="font-en-kid">
            Little Stars ABC · Neighbors, Twins &amp; Art · {letter.upper}{letter.lower}
          </span>
          <span>صفحة {pageNumber} من {totalPages}</span>
        </div>
      </div>
    </div>
  );
};

