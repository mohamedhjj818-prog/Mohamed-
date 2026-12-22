import React from 'react';
import { Volume2 } from 'lucide-react';
import { ALPHABET_GROUPS, speakLetter, type LetterData } from '../../data/alphabet';
import { LetterIllustration } from '../LetterIllustration';
import { StrokeGuide } from '../StrokeGuide';
import { TracingCanvas } from '../TracingCanvas';
import type { BookSettings } from './CoverPage';

interface LetterFullTracingPageProps {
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

/**
 * FULL-PAGE dedicated A4 letter tracing worksheet!
 * Gives children 8 generous primary-school ruled writing rows:
 *   Rows 1–2: Uppercase dotted tracing (12 spaces)
 *   Rows 3–4: Lowercase dotted tracing (12 spaces)
 *   Rows 5–6: Combined Upper+Lower pair tracing (10 spaces)
 *   Row 7: Independent writing row with start dot only (6 spaces)
 *   Row 8: Anchor word dotted tracing (3 spaces)
 */
export const LetterFullTracingPage: React.FC<LetterFullTracingPageProps> = ({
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
  const storageKey = `abc-fulltrace-${letter.upper}`;

  const savedImg =
    isPrint && settings.includeDrawingsInPrint && typeof window !== 'undefined'
      ? window.localStorage.getItem(storageKey)
      : null;

  return (
    <div
      className="a4-sheet flex flex-col px-6 py-5 print-page-break"
      style={{ backgroundColor: letter.softBg }}
    >
      <div
        className="flex h-full flex-col rounded-[24px] border-2 bg-white px-5 py-4 shadow-sm"
        style={{ borderColor: letter.borderHex }}
      >
        {/* Slim Clean Header so maximum A4 height goes to tracing lines */}
        <div
          className="flex items-center justify-between border-b pb-2.5"
          style={{ borderColor: letter.accentBg }}
        >
          <div className="flex items-center gap-3 text-right" dir="rtl">
            <div
              className="flex h-10 w-14 items-center justify-center rounded-xl font-en-display text-2xl font-bold text-white"
              style={{ backgroundColor: letter.color }}
              dir="ltr"
            >
              {letter.upper}
              <span className="text-xl opacity-90">{letter.lower}</span>
            </div>
            <div>
              <p className="text-[11px] font-bold" style={{ color: letter.color }}>
                {groupInfo.title} ({groupInfo.range}) · صفحة تتبع كاملة
              </p>
              <h2 className="text-lg font-extrabold leading-tight text-slate-900">
                تدريب وتتبع حرف{' '}
                <span dir="ltr" className="font-en-display">
                  {letter.upper} {letter.lower}
                </span>{' '}
                بالكامل
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3" dir="ltr">
            <LetterIllustration letter={letter.upper} size={44} />
            <div className="text-left">
              <p className="font-en-display text-base font-bold leading-none text-slate-800">
                {letter.word}
              </p>
              {settings.showArabic && (
                <p dir="rtl" className="mt-0.5 text-[10px] font-bold text-slate-500">
                  {letter.arabicWord} · {letter.arabicSound}
                </p>
              )}
            </div>
            {!isPrint && (
              <button
                type="button"
                onClick={() => speakLetter(`${letter.upper}! ${letter.lower}! ${letter.word}`)}
                className="no-print flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 cursor-pointer"
                title="استمع إلى نطق الحرف"
              >
                <Volume2 className="h-4 w-4" style={{ color: letter.color }} />
              </button>
            )}
          </div>
        </div>

        {/* Tiny Quick Reminder Strip */}
        <div className="mt-2 flex items-center justify-between text-[10.5px] font-semibold text-slate-500" dir="rtl">
          <span>ابدأ من النقطة المرقّمة وتتبّع الحرف بهدوء داخل السطور الملوّنة.</span>
          <span className="flex items-center gap-2 font-en-kid text-[10px]" dir="ltr">
            <span className="inline-block h-2 w-2 rounded-full bg-blue-400" /> Sky
            <span className="inline-block h-2 w-2 rounded-full bg-rose-400" /> Plane
            <span className="inline-block h-2 w-2 rounded-full bg-emerald-400" /> Grass
          </span>
        </div>

        {/* 8 FULL GENEROUS TRACING ROWS wrapped with a single high-DPI TracingCanvas */}
        <div className="relative mt-2.5 flex flex-1 flex-col justify-between gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-3">
          {/* Row 1: Uppercase Trace */}
          <div>
            <p className="mb-0.5 flex items-center justify-between text-[9.5px] font-bold text-slate-400">
              <span dir="rtl">1. الحرف الكبير · Uppercase</span>
              <span className="font-en-kid">Row 1</span>
            </p>
            <div dir="ltr" className="writing-rules grid h-[92px] grid-cols-6 items-center rounded-sm">
              {[0, 1, 2, 3, 4, 5].map((idx) => (
                <div key={idx} className="flex items-center justify-center">
                  {idx === 0 ? (
                    <span
                      className="font-en-display text-[72px] leading-none font-bold select-none"
                      style={{ color: letter.color, opacity: 0.94 }}
                    >
                      {letter.upper}
                    </span>
                  ) : (
                    <StrokeGuide
                      strokes={letter.upperStrokes}
                      color={letter.color}
                      size={82}
                      dotted
                      showNumbers={settings.showStrokeNumbers && idx === 1}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Row 2: Uppercase Trace #2 */}
          <div>
            <p className="mb-0.5 flex items-center justify-between text-[9.5px] font-bold text-slate-400">
              <span dir="rtl">2. كرّر الحرف الكبير · Repeat Uppercase</span>
              <span className="font-en-kid">Row 2</span>
            </p>
            <div dir="ltr" className="writing-rules grid h-[92px] grid-cols-6 items-center rounded-sm">
              {[0, 1, 2, 3, 4, 5].map((idx) => (
                <div key={idx} className="flex items-center justify-center">
                  {idx === 0 ? (
                    <StrokeGuide
                      strokes={letter.upperStrokes}
                      color={letter.color}
                      size={82}
                      dotted
                      showNumbers={settings.showStrokeNumbers}
                    />
                  ) : idx <= 3 ? (
                    <StrokeGuide
                      strokes={letter.upperStrokes}
                      color={letter.color}
                      size={82}
                      dotted
                      showNumbers={false}
                    />
                  ) : (
                    <span
                      className="mt-[-36px] h-2.5 w-2.5 rounded-full opacity-50"
                      style={{ backgroundColor: letter.color }}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Row 3: Lowercase Trace */}
          <div>
            <p className="mb-0.5 flex items-center justify-between text-[9.5px] font-bold text-slate-400">
              <span dir="rtl">3. الحرف الصغير · Lowercase</span>
              <span className="font-en-kid">Row 3</span>
            </p>
            <div dir="ltr" className="writing-rules grid h-[92px] grid-cols-6 items-center rounded-sm">
              {[0, 1, 2, 3, 4, 5].map((idx) => (
                <div key={idx} className="flex items-center justify-center">
                  {idx === 0 ? (
                    <span
                      className="font-en-display text-[72px] leading-none font-bold select-none"
                      style={{ color: letter.color, opacity: 0.94 }}
                    >
                      {letter.lower}
                    </span>
                  ) : (
                    <StrokeGuide
                      strokes={letter.lowerStrokes}
                      color={letter.color}
                      size={82}
                      dotted
                      showNumbers={settings.showStrokeNumbers && idx === 1}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Row 4: Lowercase Trace #2 */}
          <div>
            <p className="mb-0.5 flex items-center justify-between text-[9.5px] font-bold text-slate-400">
              <span dir="rtl">4. كرّر الحرف الصغير · Repeat Lowercase</span>
              <span className="font-en-kid">Row 4</span>
            </p>
            <div dir="ltr" className="writing-rules grid h-[92px] grid-cols-6 items-center rounded-sm">
              {[0, 1, 2, 3, 4, 5].map((idx) => (
                <div key={idx} className="flex items-center justify-center">
                  {idx === 0 ? (
                    <StrokeGuide
                      strokes={letter.lowerStrokes}
                      color={letter.color}
                      size={82}
                      dotted
                      showNumbers={settings.showStrokeNumbers}
                    />
                  ) : idx <= 3 ? (
                    <StrokeGuide
                      strokes={letter.lowerStrokes}
                      color={letter.color}
                      size={82}
                      dotted
                      showNumbers={false}
                    />
                  ) : (
                    <span
                      className="h-2.5 w-2.5 rounded-full opacity-50"
                      style={{ backgroundColor: letter.color }}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Row 5: Combined Pairs Row 1 */}
          <div>
            <p className="mb-0.5 flex items-center justify-between text-[9.5px] font-bold text-slate-400">
              <span dir="rtl">5. تتبّع الحرف الكبير والصغير معاً · Pair Practice</span>
              <span className="font-en-kid">Row 5</span>
            </p>
            <div dir="ltr" className="writing-rules grid h-[90px] grid-cols-4 items-center rounded-sm">
              {[0, 1, 2, 3].map((idx) => (
                <div key={idx} className="flex items-center justify-center gap-1">
                  {idx === 0 ? (
                    <span
                      className="font-en-display text-[66px] leading-none font-bold select-none"
                      style={{ color: letter.color }}
                    >
                      {letter.upper}
                      <span className="text-slate-800">{letter.lower}</span>
                    </span>
                  ) : (
                    <span
                      className="font-en-display text-[66px] leading-none font-bold text-transparent select-none"
                      style={{ WebkitTextStroke: '1.8px #94a3b8' }}
                    >
                      {letter.upper}{letter.lower}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Row 6: Combined Pairs Row 2 (Trace + Write) */}
          <div>
            <p className="mb-0.5 flex items-center justify-between text-[9.5px] font-bold text-slate-400">
              <span dir="rtl">6. تدريب مزدوج · Trace &amp; Write Pairs</span>
              <span className="font-en-kid">Row 6</span>
            </p>
            <div dir="ltr" className="writing-rules grid h-[90px] grid-cols-4 items-center rounded-sm">
              {[0, 1, 2, 3].map((idx) => (
                <div key={idx} className="flex items-center justify-center">
                  {idx < 2 ? (
                    <span
                      className="font-en-display text-[66px] leading-none font-bold text-transparent select-none"
                      style={{ WebkitTextStroke: '1.6px #cbd5e1' }}
                    >
                      {letter.upper}{letter.lower}
                    </span>
                  ) : (
                    <span className="text-[11px] font-bold text-slate-300 select-none">•</span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Row 7: Independent Writing Row */}
          <div>
            <p className="mb-0.5 flex items-center justify-between text-[9.5px] font-bold text-slate-400">
              <span dir="rtl">7. اكتب الحرف بمفردك بدون نقاط · Write On Your Own</span>
              <span className="font-en-kid">Row 7</span>
            </p>
            <div dir="ltr" className="writing-rules grid h-[88px] grid-cols-6 items-center rounded-sm">
              {[0, 1, 2, 3, 4, 5].map((idx) => (
                <div key={idx} className="flex items-start justify-center pt-2">
                  <span
                    className="h-2 w-2 rounded-full opacity-45"
                    style={{ backgroundColor: letter.color }}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Row 8: Anchor Word Tracing */}
          <div>
            <p className="mb-0.5 flex items-center justify-between text-[9.5px] font-bold text-slate-400">
              <span dir="rtl">8. تتبّع الكلمة كاملة · Trace the Word ({letter.arabicWord})</span>
              <span className="font-en-kid">Row 8</span>
            </p>
            <div dir="ltr" className="writing-rules grid h-[86px] grid-cols-3 items-center rounded-sm px-2">
              {[0, 1, 2].map((idx) => (
                <div key={idx} className="flex items-center justify-center">
                  {idx === 0 ? (
                    <span
                      className="font-en-display text-[44px] leading-none font-bold select-none"
                      style={{ color: letter.color, opacity: 0.9 }}
                    >
                      {letter.word}
                    </span>
                  ) : (
                    <span
                      className="font-en-display text-[44px] leading-none font-bold text-transparent select-none"
                      style={{ WebkitTextStroke: '1.6px #94a3b8' }}
                    >
                      {letter.word}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Interactive Drawing Canvas */}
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
              alt="Saved tracing strokes"
              className="pointer-events-none absolute inset-0 z-20 h-full w-full object-fill"
            />
          )}
        </div>

        {/* Tiny Footer with Star Reward */}
        <div className="mt-2.5 flex items-center justify-between border-t border-slate-100 pt-2 text-[11px] font-semibold text-slate-500">
          <div className="flex items-center gap-2">
            <span>قيّم خطك (لوّن النجوم):</span>
            <span className="text-base tracking-widest text-amber-400">☆ ☆ ☆</span>
          </div>
          <span>
            صفحة {pageNumber} من {totalPages}
          </span>
        </div>
      </div>
    </div>
  );
};
