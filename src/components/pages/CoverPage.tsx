import React from 'react';
import { BOOK_IMAGES } from '../../data/alphabet';

export interface BookSettings {
  childName: string;
  teacherName: string;
  age: string;
  showArabic: boolean;
  showStrokeNumbers: boolean;
  includeDrawingsInPrint: boolean;
  showAnswersInPrint: boolean;
  duplexMode: boolean;
  bindingSide: 'left' | 'right';
  showWatermark: boolean;
  watermarkText: string;
  contactPhone: string;
}

interface CoverPageProps {
  settings: BookSettings;
  isPrint?: boolean;
  totalPages?: number;
}

/**
 * Returns mirrored inner gutter padding for duplex (double-sided / وش وضهر) binding.
 * Internal layout helper — never displayed as text inside the printed book.
 */
export function getDuplexGutterStyle(
  pageNumber: number,
  settings: BookSettings
): React.CSSProperties {
  if (!settings.duplexMode) return {};
  const isOdd = pageNumber % 2 === 1;
  const spineOnRight =
    settings.bindingSide === 'right' ? isOdd : !isOdd;

  return spineOnRight
    ? { paddingRight: '12mm' }
    : { paddingLeft: '12mm' };
}

export const CoverPage: React.FC<CoverPageProps> = ({
  settings,
  isPrint = false,
}) => {
  const presenterName = settings.teacherName.trim() || 'Ms. Mai Elshaboury';

  return (
    <div className="a4-sheet relative flex flex-col justify-between overflow-hidden bg-[#5AC5F5] print-page-break">
      {/* Vivid 3D Storybook Front Cover Illustration */}
      <img
        src={BOOK_IMAGES.cover}
        alt="Smiling kids riding a colorful alphabet train out of a magical open storybook with floating letters, airplane, apple, kitten, and fish"
        referrerPolicy="no-referrer"
        className="absolute inset-0 h-full w-full object-cover object-bottom"
      />

      {/* Seamless sky gradient blending the upper title area into the rainbow clouds */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[39%] bg-gradient-to-b from-[#3FB8F2] via-[#68CAF6]/95 to-transparent" />

      {/* Gentle bottom scrim behind the personalization box for crisp legibility */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[19%] bg-gradient-to-t from-slate-900/45 via-slate-900/18 to-transparent" />

      {/* Subtle rounded storybook outer border */}
      <div className="pointer-events-none absolute inset-3.5 rounded-[28px] border-[3px] border-white/65" />

      {/* Top Bold Title Area sitting cleanly in the open blue sky */}
      <div className="relative z-10 flex flex-col items-center px-10 pt-10 text-center">
        <p className="font-en-kid text-xs font-extrabold tracking-[0.26em] text-white uppercase drop-shadow-xs">
          Part 1 · English Alphabet Journey
        </p>

        <h1
          dir="ltr"
          className="font-en-display mt-2 text-[68px] leading-[0.98] font-bold tracking-tight text-white"
          style={{
            textShadow:
              '0 4px 0 rgba(14,116,144,0.48), 0 9px 22px rgba(15,23,42,0.24)',
          }}
        >
          Little <span className="text-[#FFE45E]">Stars</span> ABC
        </h1>

        <p
          className="mt-2.5 text-[27px] font-extrabold text-white"
          style={{
            textShadow: '0 2px 10px rgba(15,23,42,0.28)',
          }}
        >
          نجوم الإنجليزية الصغار — رحلة الحروف
        </p>

        {/* 3D Stylized English Presenter Credit for Ms. Mai Elshaboury */}
        <div
          dir="ltr"
          className={`mt-4 inline-flex flex-col items-center rounded-2xl border-2 border-[#FEF08A] bg-gradient-to-b from-[#FFFBEB] via-[#FEF3C7] to-[#FDE68A] px-7 py-2 shadow-[0_6px_0_rgba(180,83,9,0.32),0_12px_24px_rgba(15,23,42,0.2)] ${
            isPrint ? '' : 'animate-float-gentle'
          }`}
        >
          <span className="font-en-kid text-[9.5px] font-extrabold tracking-[0.24em] text-amber-800 uppercase">
            Presented by
          </span>
          <span
            className="font-en-display text-[26px] leading-tight font-bold text-[#9F1239]"
            style={{
              textShadow:
                '0 1.5px 0 rgba(255,255,255,0.9), 0 3px 0 rgba(159,18,57,0.18)',
            }}
          >
            {presenterName}
          </span>
        </div>
      </div>

      {/* Bottom Child Personalization Card sitting cleanly over the wood desk */}
      <div className="relative z-10 mx-auto mb-7 w-[86%] rounded-2xl border-2 border-white bg-white/95 px-7 py-4 shadow-xl backdrop-blur-xs">
        <div className="grid grid-cols-3 gap-5 text-right" dir="rtl">
          <div className="col-span-2">
            <p className="text-[11px] font-bold text-slate-500">اسم البطل / الطفلة · Student Name</p>
            <div className="mt-0.5 min-h-[30px] border-b-2 border-dashed border-sky-300 pb-0.5 text-lg font-extrabold text-sky-900">
              {settings.childName.trim() || ''}
            </div>
          </div>
          <div>
            <p className="text-[11px] font-bold text-slate-500">العمر · Age</p>
            <div className="mt-0.5 min-h-[30px] border-b-2 border-dashed border-sky-300 pb-0.5 text-center text-lg font-extrabold text-sky-900">
              {settings.age.trim() || ''}
            </div>
          </div>
        </div>
        <div className="mt-2 flex items-center justify-between text-[11px] font-bold text-slate-500" dir="rtl">
          <span>رحلة الحروف الكبيرة والصغيرة · تلوين · تتبع · أنشطة واختبارات</span>
          <span dir="ltr" className="font-en-kid text-sky-700">
            First Edition · Part 1
          </span>
        </div>
      </div>
    </div>
  );
};
