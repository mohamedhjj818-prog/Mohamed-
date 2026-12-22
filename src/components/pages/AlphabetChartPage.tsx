import React, { useRef, useState } from 'react';
import { Volume2 } from 'lucide-react';
import { ALPHABET } from '../../data/alphabet';
import { formatLetterSpeech, playPop, speakEnglish } from '../../utils/interactiveAudio';
import { LetterIllustration } from '../LetterIllustration';
import type { BookSettings } from './CoverPage';

interface AlphabetChartPageProps {
  pageNumber?: number;
  totalPages?: number;
  settings: BookSettings;
  isPrint?: boolean;
  soundEnabled?: boolean;
  calmMode?: boolean;
}

const CONFUSABLE_HINTS: Record<string, string> = {
  B: 'بطن لليمين →',
  D: 'بطن لليسار ← (d)',
  P: 'رأس فوق يمين',
  Q: 'ذيل أسفل يمين',
};

export const AlphabetChartPage: React.FC<AlphabetChartPageProps> = ({
  pageNumber = 3,
  totalPages = 74,
  settings,
  isPrint = false,
  soundEnabled = true,
  calmMode = false,
}) => {
  const [speakingUpper, setSpeakingUpper] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  const handleSpeakOnly = (upper: string, word: string) => {
    if (isPrint) return;
    setSpeakingUpper(upper);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setSpeakingUpper((curr) => (curr === upper ? null : curr));
    }, 1200);
    playPop(soundEnabled);
    speakEnglish(formatLetterSpeech(upper, word), soundEnabled, calmMode);
  };

  return (
    <div
      className={`a4-sheet flex flex-col px-8 py-7 print-page-break ${
        calmMode && !isPrint ? 'bg-[#F8FAFC]' : 'bg-[#F8FBFF]'
      }`}
    >
      {/* Subtle decorative outer frame */}
      <div className="flex h-full flex-col rounded-3xl border-2 border-sky-200/80 bg-white px-6 py-5 shadow-sm">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-200 pb-4">
          <div className="text-right" dir="rtl">
            <p className="text-xs font-bold text-sky-600">
              الصفحة {pageNumber} · خريطة الحروف الكاملة
            </p>
            <h2 className="mt-0.5 text-[28px] leading-tight font-extrabold text-slate-900">
              الحروف الإنجليزية الكبيرة والصغيرة
            </h2>
            {settings.showArabic && (
              <p className="mt-1 text-sm font-medium text-slate-500">
                اضغط على أي حرف لنطق صوته فوراً دون الانتقال من الصفحة! الحروف المميّزة بعلامة ★ متحركة (Vowels).
              </p>
            )}
          </div>
          <div className="text-left" dir="ltr">
            <p className="font-en-display text-3xl font-bold tracking-tight text-sky-700">
              A – Z Chart
            </p>
            <p className="font-en-kid text-xs font-semibold text-slate-400">
              Uppercase &amp; Lowercase
            </p>
          </div>
        </div>

        {/* All 26 letters grid — clicking ANY letter ONLY speaks (never navigates away!) */}
        <div dir="ltr" className="mt-4 grid flex-1 grid-cols-5 gap-2.5">
          {ALPHABET.map((item, idx) => {
            const isSpeaking = speakingUpper === item.upper;
            const hint = calmMode && !isPrint ? CONFUSABLE_HINTS[item.upper] : undefined;
            return (
              <button
                key={item.upper}
                type="button"
                disabled={isPrint}
                onClick={() => handleSpeakOnly(item.upper, item.word)}
                style={{
                  backgroundColor: calmMode && !isPrint ? '#FFFFFF' : item.softBg,
                  borderColor: isSpeaking ? item.color : item.borderHex,
                  boxShadow: isSpeaking ? `0 0 0 4px ${item.borderHex}` : undefined,
                  animationDelay: `${(idx % 5) * 0.25}s`,
                }}
                aria-label={`اضغط لنطق حرف ${item.upper} وكلمة ${item.word}`}
                className={`group relative flex flex-col items-center justify-between rounded-2xl border-2 px-2 py-2 text-center transition-all ${
                  isPrint
                    ? ''
                    : isSpeaking
                      ? 'scale-[1.04] cursor-pointer shadow-md'
                      : 'hover:-translate-y-0.5 hover:shadow-md active:scale-95 cursor-pointer'
                }`}
              >
                {/* Vowel star marker */}
                {item.isVowel && (
                  <span
                    aria-label="Vowel letter"
                    className="absolute top-1.5 right-2 text-xs font-bold text-amber-500"
                  >
                    ★
                  </span>
                )}

                {/* Sound indicator icon on screen */}
                {!isPrint && (
                  <Volume2
                    className={`no-print absolute top-1.5 left-1.5 h-3.5 w-3.5 transition-opacity ${
                      isSpeaking ? 'opacity-100 animate-pulse' : 'opacity-40 group-hover:opacity-90'
                    }`}
                    style={{ color: item.color }}
                  />
                )}

                {/* Upper & Lower 3D letters */}
                <div className="font-en-display flex items-baseline gap-1 leading-none">
                  <span
                    className="text-[29px] font-bold"
                    style={{ color: item.color }}
                  >
                    {item.upper}
                  </span>
                  <span className="text-[24px] font-semibold text-slate-700">
                    {item.lower}
                  </span>
                </div>

                {/* Cute Animated 3D SVG Character */}
                <LetterIllustration
                  letter={item.upper}
                  size={52}
                  animated={!isPrint && !calmMode}
                  className="my-0.5"
                />

                {/* Word & Arabic translation */}
                <div className="w-full leading-tight">
                  <p className="font-en-kid text-[12px] font-extrabold text-slate-800">
                    {item.word}
                  </p>
                  {settings.showArabic && (
                    <p className="text-[10.5px] font-bold text-slate-500" dir="rtl">
                      {item.arabicWord} · {item.arabicSound}
                    </p>
                  )}
                  {hint && (
                    <p
                      dir="rtl"
                      className="no-print mt-0.5 rounded-md bg-emerald-100 px-1 py-0.5 text-[9px] font-extrabold text-emerald-900"
                    >
                      {hint}
                    </p>
                  )}
                </div>
              </button>
            );
          })}

          {/* 4-column friendly summary card occupying slots 27-30 cleanly */}
          <div
            dir="rtl"
            className="col-span-4 flex items-center justify-between rounded-2xl border-[1.5px] border-dashed border-sky-300 bg-sky-50/70 px-5 py-3 text-right"
          >
            <div>
              <p className="text-sm font-extrabold text-sky-900">
                دليل الألوان والحروف المتحركة (Vowels)
              </p>
              <p className="mt-1 text-xs font-medium leading-relaxed text-slate-600">
                لدينا <strong>26 حرفاً</strong> في اللغة الإنجليزية: <strong>5 حروف متحركة</strong> (★ A, E, I, O, U) و<strong>21 حرفاً ساكناً</strong>.
                في الصفحات التالية ستتعلّم كل حرف في صفحة خاصة مع التتبع والرسم والأنشطة!
              </p>
            </div>
            <div dir="ltr" className="font-en-display flex items-center gap-2 shrink-0 mr-4">
              {['A', 'E', 'I', 'O', 'U'].map((v) => (
                <span
                  key={v}
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-300 bg-amber-100 text-lg font-bold text-amber-800"
                >
                  {v}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2 text-[11px] font-semibold text-slate-400">
          <span dir="ltr" className="font-en-kid">Little Stars ABC · A–Z Master Chart</span>
          <span>صفحة {pageNumber} من {totalPages}</span>
        </div>
      </div>
    </div>
  );
};
