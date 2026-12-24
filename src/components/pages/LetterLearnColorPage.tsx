import React, { useCallback, useState } from 'react';
import { CheckCircle2, Palette, Play, Volume2 } from 'lucide-react';
import { ALPHABET_GROUPS, speakLetter, type LetterData } from '../../data/alphabet';
import { LetterIllustration } from '../LetterIllustration';
import { StrokeGuide } from '../StrokeGuide';
import { TracingCanvas } from '../TracingCanvas';
import type { BookSettings } from './CoverPage';
import {
  EARLY_SHAPES,
  getSafeDistractorLetters,
  seededIndex,
} from '../../utils/letterSequence';

interface LetterLearnColorPageProps {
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
}

const COLOR_SWATCHES = ['#E11D48', '#2563EB', '#F59E0B', '#10B981', '#8B5CF6', '#EC4899'];

/**
 * First page of every letter's 2-page spread:
 * Dedicated to Learning, Pronunciation, Stroke Demo, Big Hollow Letter COLORING,
 * Word Completion, and a bigger Find & Circle mini-game!
 */
export const LetterLearnColorPage: React.FC<LetterLearnColorPageProps> = ({
  letter,
  pageNumber,
  totalPages,
  settings,
  isPrint = false,
  tracingEnabled = false,
  penColor = '#E11D48',
  penWidth = 10,
  eraser = false,
  clearSignal = 0,
}) => {
  const [playingUpper, setPlayingUpper] = useState(false);
  const [playingLower, setPlayingLower] = useState(false);
  const [upperFill, setUpperFill] = useState<string>('#FFFFFF');
  const [lowerFill, setLowerFill] = useState<string>('#FFFFFF');
  const [activeFillColor, setActiveFillColor] = useState<string>(letter.color);
  const [circledIndices, setCircledIndices] = useState<number[]>([]);

  const groupInfo = ALPHABET_GROUPS.find((g) => g.id === letter.group)!;
  const drawStorageKey = `abc-colorpage-${letter.upper}`;

  const savedDrawImg =
    isPrint && settings.includeDrawingsInPrint && typeof window !== 'undefined'
      ? window.localStorage.getItem(drawStorageKey)
      : null;

  // Build 12-tile find grid strictly from target + ALREADY-learned letters (or friendly shapes for A)
  const findGrid = (() => {
    const prevPool = getSafeDistractorLetters(letter.upper, 4, letter.findDistractors, letter.upper);
    const items: string[] = [
      letter.upper,
      letter.lower,
      letter.upper,
      letter.lower,
      letter.upper,
    ];
    for (let i = items.length; i < 12; i++) {
      if (prevPool.length === 0) {
        items.push(EARLY_SHAPES[seededIndex(letter.upper, EARLY_SHAPES.length, i + 3)]);
      } else {
        const picked = prevPool[seededIndex(letter.upper, prevPool.length, i + 5)];
        items.push(i % 2 === 0 ? picked.upper : picked.lower);
      }
    }
    // Deterministic Fisher-Yates shuffle
    for (let i = items.length - 1; i > 0; i--) {
      const j = seededIndex(letter.upper, i + 1, i + 31);
      [items[i], items[j]] = [items[j], items[i]];
    }
    return items;
  })();

  const handleToggleFind = useCallback(
    (idx: number) => {
      if (isPrint) return;
      setCircledIndices((prev) =>
        prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
      );
    },
    [isPrint]
  );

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
              className="flex h-11 w-11 items-center justify-center rounded-xl font-en-display text-2xl font-bold text-white"
              style={{ backgroundColor: letter.color }}
            >
              {letter.upper}
            </span>
            <div>
              <p className="text-xs font-bold" style={{ color: letter.color }}>
                {groupInfo.title} ({groupInfo.range}) · تعلّم وتلوين
              </p>
              <h2 className="text-2xl font-extrabold text-slate-900">
                تعرّف ولوّن حرف{' '}
                <span dir="ltr" className="font-en-display">
                  {letter.upper} {letter.lower}
                </span>
                {letter.isVowel && (
                  <span className="mr-2 text-xs font-bold text-amber-600">
                    ★ حرف متحرك
                  </span>
                )}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3" dir="ltr">
            <div className="text-right font-en-kid text-xs font-bold text-slate-500">
              <p>Sound: {letter.phoneticHint}</p>
              {settings.showArabic && (
                <p dir="rtl" className="font-arabic text-slate-600">
                  النطق: {letter.arabicSound}
                </p>
              )}
            </div>
            {!isPrint && (
              <button
                type="button"
                onClick={() => speakLetter(`${letter.upper}! ${letter.lower}! ${letter.word}`)}
                className="no-print flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <Volume2 className="h-4 w-4" style={{ color: letter.color }} />
                <span>استمع</span>
              </button>
            )}
          </div>
        </div>

        {/* BIG HOLLOW LETTER COLORING ZONE */}
        <div
          className="mt-4 rounded-2xl border-2 border-dashed p-4"
          style={{ borderColor: letter.borderHex, backgroundColor: '#FFFFFF' }}
        >
          <div className="flex items-center justify-between" dir="rtl">
            <div className="flex items-center gap-2">
              <Palette className="h-4 w-4" style={{ color: letter.color }} />
              <p className="text-sm font-extrabold text-slate-800">
                1. لوّن الحرف الكبير والصغير بألوانك المفضّلة!
              </p>
            </div>
            {!isPrint ? (
              <div className="no-print flex items-center gap-1.5">
                {COLOR_SWATCHES.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setActiveFillColor(c)}
                    className={`h-5 w-5 rounded-full border-2 transition-transform cursor-pointer ${
                      activeFillColor === c ? 'scale-115 border-slate-900' : 'border-white shadow-sm'
                    }`}
                    style={{ backgroundColor: c }}
                    aria-label={`اختر اللون ${c}`}
                  />
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setUpperFill('#FFFFFF');
                    setLowerFill('#FFFFFF');
                  }}
                  className="mr-1 text-[10px] font-bold text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  تصفير
                </button>
              </div>
            ) : (
              <span dir="ltr" className="font-en-kid text-[11px] font-bold text-slate-400">
                Color the Letters
              </span>
            )}
          </div>

          <div dir="ltr" className="mt-2 grid grid-cols-12 items-center gap-4">
            {/* Tap-to-color Big Hollow Uppercase Letter */}
            <button
              type="button"
              disabled={isPrint}
              onClick={() => setUpperFill(activeFillColor)}
              className={`col-span-4 flex h-[200px] items-center justify-center rounded-2xl border border-slate-100 bg-slate-50/40 transition-transform ${
                isPrint ? '' : 'hover:scale-[1.02] cursor-pointer'
              }`}
              title="اضغط لتلوين الحرف الكبير"
            >
              <svg viewBox="0 0 120 130" className="h-[185px] w-full overflow-visible">
                <text
                  x="60"
                  y="108"
                  textAnchor="middle"
                  fontFamily="Fredoka, Nunito, sans-serif"
                  fontSize="128"
                  fontWeight="700"
                  fill={isPrint ? '#FFFFFF' : upperFill}
                  stroke="#0F172A"
                  strokeWidth="4.5"
                  strokeLinejoin="round"
                >
                  {letter.upper}
                </text>
              </svg>
            </button>

            {/* Tap-to-color Big Hollow Lowercase Letter */}
            <button
              type="button"
              disabled={isPrint}
              onClick={() => setLowerFill(activeFillColor)}
              className={`col-span-4 flex h-[200px] items-center justify-center rounded-2xl border border-slate-100 bg-slate-50/40 transition-transform ${
                isPrint ? '' : 'hover:scale-[1.02] cursor-pointer'
              }`}
              title="اضغط لتلوين الحرف الصغير"
            >
              <svg viewBox="0 0 120 130" className="h-[185px] w-full overflow-visible">
                <text
                  x="60"
                  y="108"
                  textAnchor="middle"
                  fontFamily="Fredoka, Nunito, sans-serif"
                  fontSize="124"
                  fontWeight="700"
                  fill={isPrint ? '#FFFFFF' : lowerFill}
                  stroke="#0F172A"
                  strokeWidth="4.5"
                  strokeLinejoin="round"
                >
                  {letter.lower}
                </text>
              </svg>
            </button>

            {/* 3D Anchor Word Illustration */}
            <div className="col-span-4 flex h-[200px] flex-col items-center justify-center rounded-2xl border p-3 text-center" style={{ backgroundColor: letter.softBg, borderColor: letter.accentBg }}>
              <LetterIllustration letter={letter.upper} size={118} animated={!isPrint} />
              <p className="font-en-display mt-2 text-2xl font-bold leading-none text-slate-900">
                <span style={{ color: letter.color }}>{letter.word[0]}</span>
                {letter.word.slice(1)}
              </p>
              {settings.showArabic && (
                <p dir="rtl" className="mt-1 text-xs font-bold text-slate-600">
                  {letter.arabicWord}
                </p>
              )}
            </div>
          </div>
          {!isPrint && (
            <p className="no-print mt-1.5 text-center text-[11px] font-medium text-slate-400">
              لوّن الحرف الكبير والصغير بألوانك الخشبية المفضّلة.
            </p>
          )}
        </div>

        {/* Middle Row: Animated Stroke Demo + Fun Fact */}
        <div
          dir="ltr"
          className="mt-4 grid grid-cols-12 items-center gap-4 rounded-2xl border p-4"
          style={{ backgroundColor: letter.softBg, borderColor: letter.accentBg }}
        >
          <div className="col-span-6 flex items-center justify-center gap-4">
            <div className="flex flex-col items-center rounded-2xl bg-white p-2.5 shadow-sm">
              <StrokeGuide
                strokes={letter.upperStrokes}
                color={letter.color}
                size={104}
                showNumbers={settings.showStrokeNumbers}
                playing={playingUpper}
                onPlayEnd={() => setPlayingUpper(false)}
              />
              <span className="font-en-kid mt-1 text-[11px] font-bold text-slate-500">
                Uppercase {letter.upper}
              </span>
            </div>
            <div className="flex flex-col items-center rounded-2xl bg-white p-2.5 shadow-sm">
              <StrokeGuide
                strokes={letter.lowerStrokes}
                color={letter.color}
                size={104}
                showNumbers={settings.showStrokeNumbers}
                playing={playingLower}
                onPlayEnd={() => setPlayingLower(false)}
              />
              <span className="font-en-kid mt-1 text-[11px] font-bold text-slate-500">
                Lowercase {letter.lower}
              </span>
            </div>
          </div>

          <div className="col-span-6 flex flex-col items-end gap-2.5 text-right" dir="rtl">
            <p className="text-sm font-extrabold text-slate-900">
              2. تعلّم طريقة الكتابة الصحيحة:
            </p>
            <p className="text-xs font-medium leading-relaxed text-slate-600">
              {letter.funFactAr} ستجد في الصفحة التالية ورقة تتبع كاملة مخصّصة لكتابة حرف{' '}
              <span dir="ltr" className="font-en-display font-bold" style={{ color: letter.color }}>
                {letter.upper} {letter.lower}
              </span>{' '}
              بكثرة!
            </p>
            {!isPrint && (
              <button
                type="button"
                onClick={() => {
                  setPlayingUpper(true);
                  setPlayingLower(true);
                  speakLetter(`How to write ${letter.upper}`);
                }}
                className="no-print flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-bold text-slate-800 shadow-sm hover:bg-slate-50 cursor-pointer"
              >
                <Play className="h-3.5 w-3.5 fill-current" style={{ color: letter.color }} />
                <span>شاهد حركة الكتابة</span>
              </button>
            )}
          </div>
        </div>

        {/* Bottom Dual Zone: Big Find & Circle + Free Drawing Box */}
        <div className="mt-4 grid flex-1 grid-cols-12 gap-4" dir="rtl">
          {/* Free Drawing / Coloring Sketch Box */}
          <div className="relative col-span-6 flex flex-col rounded-2xl border-2 border-dashed p-3.5" style={{ borderColor: letter.borderHex }}>
            <div className="flex items-center justify-between">
              <p className="text-xs font-extrabold text-slate-800">
                3. ارسم شيئاً يبدأ بحرف{' '}
                <span dir="ltr" className="font-en-display" style={{ color: letter.color }}>
                  {letter.upper}
                </span>
              </p>
              <span className="font-en-kid text-[10px] font-bold text-slate-400" dir="ltr">
                Draw &amp; Color
              </span>
            </div>
            <p className="mt-0.5 text-[11px] font-medium text-slate-500">
              {letter.drawingIdeaAr}
            </p>
            <div className="relative mt-2 flex flex-1 items-center justify-center rounded-xl bg-slate-50/70">
              <span
                dir="ltr"
                className="font-en-display pointer-events-none text-[104px] font-bold opacity-10 select-none"
                style={{ color: letter.color }}
              >
                {letter.upper}
              </span>
              {!isPrint && (
                <TracingCanvas
                  storageKey={drawStorageKey}
                  penColor={penColor}
                  penWidth={penWidth}
                  eraser={eraser}
                  enabled={tracingEnabled}
                  clearSignal={clearSignal}
                  className="absolute inset-0 z-20 h-full w-full rounded-xl"
                />
              )}
              {isPrint && savedDrawImg && (
                <img
                  src={savedDrawImg}
                  alt="Saved drawing"
                  className="pointer-events-none absolute inset-0 z-20 h-full w-full object-fill"
                />
              )}
            </div>
          </div>

          {/* 12-tile Find & Circle + Missing First Letter */}
          <div className="col-span-6 flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/80 p-3.5">
            <div>
              <p className="text-xs font-extrabold text-slate-800">
                4. ابحث وحوّط جميع حروف{' '}
                <span dir="ltr" className="font-en-display" style={{ color: letter.color }}>
                  {letter.upper} / {letter.lower}
                </span>
              </p>
              <div dir="ltr" className="mt-2.5 grid grid-cols-4 gap-2">
                {findGrid.map((ch, idx) => {
                  const isTarget = ch.toUpperCase() === letter.upper;
                  const isCircled = circledIndices.includes(idx);
                  const showPrintAns = isPrint && settings.showAnswersInPrint && isTarget;
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={isPrint}
                      onClick={() => handleToggleFind(idx)}
                      className={`font-en-display flex h-12 items-center justify-center rounded-xl border text-2xl font-bold transition-all ${
                        isCircled || showPrintAns
                          ? isTarget
                            ? 'scale-105 border-emerald-500 bg-emerald-50 text-emerald-700 ring-2 ring-emerald-400'
                            : 'border-rose-400 bg-rose-50 text-rose-600'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-sky-300'
                      } ${isPrint ? '' : 'cursor-pointer'}`}
                    >
                      {ch}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2" dir="ltr">
              <div className="font-en-display flex items-center gap-1.5 text-xl font-bold text-slate-800">
                <span
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md border-2 border-dashed text-emerald-700"
                  style={{ borderColor: letter.color }}
                >
                  {isPrint && settings.showAnswersInPrint ? letter.upper : ''}
                </span>
                <span>{letter.word.slice(1)}</span>
              </div>
              {!isPrint && circledIndices.some((i) => findGrid[i]?.toUpperCase() === letter.upper) && (
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              )}
              <span dir="rtl" className="text-[11px] font-bold text-slate-500">
                أكمل الحرف الناقص
              </span>
            </div>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2 text-[11px] font-semibold text-slate-400">
          <span dir="ltr" className="font-en-kid">
            Learn &amp; Color · {letter.upper}{letter.lower} · {letter.word}
          </span>
          <span>
            صفحة {pageNumber} من {totalPages}
          </span>
        </div>
      </div>
    </div>
  );
};
