import React, { useState } from 'react';
import { Award, CheckCircle2, RotateCcw, Star } from 'lucide-react';
import { ALPHABET, BOOK_IMAGES, LETTER_MAP } from '../../data/alphabet';
import { LetterIllustration } from '../LetterIllustration';
import { TracingCanvas } from '../TracingCanvas';
import type { BookSettings } from './CoverPage';

/* -------------------- PAGE 34: Creative Letter Drawing -------------------- */
export const CreativeDrawingPage: React.FC<{
  settings: BookSettings;
  pageNumber?: number;
  totalPages?: number;
  isPrint?: boolean;
  tracingEnabled?: boolean;
  penColor?: string;
  penWidth?: number;
  eraser?: boolean;
  clearSignal?: number;
}> = ({
  settings,
  pageNumber = 66,
  totalPages = 69,
  isPrint = false,
  tracingEnabled = false,
  penColor = '#E11D48',
  penWidth = 5,
  eraser = false,
  clearSignal = 0,
}) => {
  const prompts = [
    { letter: 'A', idea: 'حوّل حرف A إلى خيمة أو صاروخ أو جبل مثلّج', color: '#E11D48', bg: '#FFF1F2' },
    { letter: 'B', idea: 'حوّل حرف B إلى فراشة ملوّنة جميلة', color: '#2563EB', bg: '#EFF6FF' },
    { letter: 'C', idea: 'حوّل حرف C إلى هلال يضحك أو قطة لطيفة', color: '#D97706', bg: '#FFFBEB' },
    { letter: 'O', idea: 'حوّل حرف O إلى شمس ساطعة أو سمكة أو برتقالة', color: '#059669', bg: '#ECFDF5' },
  ];

  return (
    <div className="a4-sheet flex flex-col bg-[#F0F9FF] px-7 py-6 print-page-break">
      <div className="flex h-full flex-col rounded-[26px] border-2 border-sky-200 bg-white px-6 py-5 shadow-sm">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-200 pb-3">
          <div className="text-right" dir="rtl">
            <p className="text-xs font-bold text-sky-600">صفحة {pageNumber} · الإبداع والرسم</p>
            <h2 className="mt-0.5 text-2xl font-extrabold text-slate-900">
              ارسم ولوّن الحروف بأفكارك الجميلة!
            </h2>
            <p className="mt-1 text-xs font-medium text-slate-500">
              استخدم الألوان الخشبية أو قلم الرسم لتحوّل كل حرف إلى رسمة رائعة.
            </p>
          </div>
          <span dir="ltr" className="font-en-display text-xl font-bold text-sky-700">
            Draw the Letters
          </span>
        </div>

        {/* 3D Art Tools Banner */}
        <div className="relative mt-3 overflow-hidden rounded-2xl border border-sky-200">
          <img
            src={BOOK_IMAGES.drawing}
            alt="3D colorful wooden pencils, sketchbook, brush, and happy eraser"
            referrerPolicy="no-referrer"
            className="block h-[195px] w-full object-cover object-center"
          />
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <p dir="ltr" className="font-en-display text-center text-3xl font-bold text-slate-800 drop-shadow-sm">
              My Letter Art!
              <span className="mt-1 block font-arabic text-base font-bold text-slate-600" dir="rtl">
                مساحة الفن والتخيّل للأطفال
              </span>
            </p>
          </div>
        </div>

        {/* 2x2 Guided Drawing Grid */}
        <div className="mt-4 grid flex-1 grid-cols-2 gap-4" dir="rtl">
          {prompts.map((p) => {
            const key = `abc-creative-${p.letter}`;
            const saved =
              isPrint && settings.includeDrawingsInPrint && typeof window !== 'undefined'
                ? window.localStorage.getItem(key)
                : null;
            return (
              <div
                key={p.letter}
                className="relative flex flex-col rounded-2xl border-2 border-dashed p-3.5"
                style={{ borderColor: p.color, backgroundColor: p.bg }}
              >
                <div className="flex items-center justify-between">
                  <span
                    className="font-en-display flex h-9 w-9 items-center justify-center rounded-xl text-xl font-bold text-white"
                    style={{ backgroundColor: p.color }}
                  >
                    {p.letter}
                  </span>
                  <p className="flex-1 pr-2.5 text-xs font-bold text-slate-700">{p.idea}</p>
                </div>

                <div className="relative mt-2.5 flex flex-1 items-center justify-center rounded-xl bg-white/90">
                  <span
                    dir="ltr"
                    className="font-en-display pointer-events-none text-[110px] font-bold opacity-15 select-none"
                    style={{ color: p.color }}
                  >
                    {p.letter}
                  </span>
                  {!isPrint && (
                    <TracingCanvas
                      storageKey={key}
                      penColor={penColor}
                      penWidth={penWidth + 1}
                      eraser={eraser}
                      enabled={tracingEnabled}
                      clearSignal={clearSignal}
                      className="absolute inset-0 z-10 h-full w-full rounded-xl"
                    />
                  )}
                  {isPrint && saved && (
                    <img src={saved} alt="Creative letter drawing" className="absolute inset-0 z-10 h-full w-full object-fill" />
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2 text-[11px] font-semibold text-slate-400">
          <span dir="ltr" className="font-en-kid">Creative Drawing Studio</span>
          <span>صفحة {pageNumber} من {totalPages}</span>
        </div>
      </div>
    </div>
  );
};

/* -------------------- PAGE 35: Full A–Z Train Ordering Test -------------------- */
export const FullTrainTestPage: React.FC<{
  settings: BookSettings;
  pageNumber?: number;
  totalPages?: number;
  isPrint?: boolean;
}> = ({ settings, pageNumber = 67, totalPages = 69, isPrint = false }) => {
  const missingSet = new Set([1, 3, 5, 7, 10, 12, 14, 16, 18, 20, 22, 24]); // 12 blanks
  const [vals, setVals] = useState<Record<number, string>>({});
  const [vowelVals, setVowelVals] = useState<Record<string, string>>({});

  const rows = [
    ALPHABET.slice(0, 6),
    ALPHABET.slice(6, 12),
    ALPHABET.slice(12, 18),
    ALPHABET.slice(18, 24),
    ALPHABET.slice(24, 26),
  ];

  return (
    <div className="a4-sheet flex flex-col bg-[#FFFBEB] px-7 py-6 print-page-break">
      <div className="flex h-full flex-col rounded-[26px] border-2 border-amber-300 bg-white px-6 py-5 shadow-sm">
        <div className="flex items-start justify-between border-b border-slate-200 pb-3">
          <div className="text-right" dir="rtl">
            <p className="text-xs font-bold text-amber-600">صفحة {pageNumber} · الاختبار الشامل (1)</p>
            <h2 className="mt-0.5 text-2xl font-extrabold text-slate-900">
              قطار الأبجدية الكامل من A إلى Z
            </h2>
            <p className="mt-1 text-xs font-medium text-slate-500">
              املأ جميع العربات الفارغة بالحروف الصحيحة بالترتيب. (12 عربة فارغة = 12 درجة)
            </p>
          </div>
          <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-2 text-center">
            <p className="text-[10px] font-bold text-amber-700">الدرجة · Score</p>
            <p dir="ltr" className="font-en-display text-xl font-bold text-amber-900">___ / 12</p>
          </div>
        </div>

        {/* Full 26-car Train Grid */}
        <div dir="ltr" className="mt-5 flex flex-1 flex-col justify-between gap-4">
          {rows.map((row, rowIdx) => {
            const baseIdx = rowIdx * 6;
            return (
              <div key={rowIdx} className="flex items-end gap-2">
                {rowIdx === 0 && (
                  <div className="flex h-[76px] w-[72px] shrink-0 items-center justify-center rounded-t-2xl rounded-b-lg bg-rose-600 text-white shadow-sm">
                    <LetterIllustration letter="T" size={56} />
                  </div>
                )}
                {row.map((item, localIdx) => {
                  const globalIdx = baseIdx + localIdx;
                  const isBlank = missingSet.has(globalIdx);
                  const val = vals[globalIdx] || '';
                  const isOk = val.trim().toUpperCase() === item.upper;
                  return (
                    <div key={item.upper} className="flex flex-1 flex-col items-center">
                      <div
                        className="flex h-[76px] w-full items-center justify-center rounded-2xl border-2 shadow-sm"
                        style={{
                          backgroundColor: isBlank ? '#FFFFFF' : item.softBg,
                          borderColor: item.borderHex,
                        }}
                      >
                        {isBlank ? (
                          isPrint ? (
                            <span className={`font-en-display text-3xl font-bold ${settings.showAnswersInPrint ? 'text-emerald-700' : 'text-transparent'}`}>
                              {settings.showAnswersInPrint ? item.upper : ''}
                            </span>
                          ) : (
                            <input
                              type="text"
                              maxLength={1}
                              value={val}
                              onChange={(e) =>
                                setVals((prev) => ({
                                  ...prev,
                                  [globalIdx]: e.target.value.slice(-1),
                                }))
                              }
                              placeholder="?"
                              className={`font-en-display h-12 w-12 rounded-xl border-2 border-dashed text-center text-3xl font-bold uppercase outline-none focus:ring-2 focus:ring-amber-400 ${
                                isOk
                                  ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                                  : val
                                  ? 'border-rose-400 bg-rose-50 text-rose-700'
                                  : 'border-slate-400 text-slate-900 placeholder:text-slate-300'
                              }`}
                            />
                          )
                        ) : (
                          <span className="font-en-display text-4xl font-bold" style={{ color: item.color }}>
                            {item.upper}
                          </span>
                        )}
                      </div>
                      <div className="mt-1 flex gap-6">
                        <span className="h-3 w-3 rounded-full bg-slate-800" />
                        <span className="h-3 w-3 rounded-full bg-slate-800" />
                      </div>
                    </div>
                  );
                })}
                {rowIdx === 4 && (
                  <div className="flex flex-1 items-center justify-center rounded-2xl border-2 border-dashed border-emerald-300 bg-emerald-50/70 px-4 py-4 text-right" dir="rtl">
                    <CheckCircle2 className="ml-2 h-6 w-6 text-emerald-600 shrink-0" />
                    <p className="text-xs font-extrabold text-emerald-900">
                      ممتاز! لقد وصل القطار بسلام إلى محطة حرف Z!
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Lowercase Copy Practice Line */}
        <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50/80 p-4" dir="rtl">
          <p className="text-xs font-extrabold text-slate-800">
            نشاط إضافي: اكتب الحروف المتحركة الخمسة (Vowels) داخل المربعات:
          </p>
          <div dir="ltr" className="mt-3 grid grid-cols-5 gap-3">
            {['A', 'E', 'I', 'O', 'U'].map((v) => {
              const typed = vowelVals[v] || '';
              const ok = typed.toUpperCase() === v;
              return (
                <div key={v} className="writing-rules flex h-14 items-center justify-center rounded-md bg-white">
                  {isPrint ? (
                    <span className={`font-en-display text-3xl font-bold ${settings.showAnswersInPrint ? 'text-emerald-700' : 'text-transparent'}`}>
                      {v}
                    </span>
                  ) : (
                    <input
                      type="text"
                      maxLength={1}
                      value={typed}
                      onChange={(e) =>
                        setVowelVals((p) => ({ ...p, [v]: e.target.value.slice(-1).toUpperCase() }))
                      }
                      placeholder="?"
                      className={`font-en-display h-11 w-14 rounded-lg border-2 border-dashed text-center text-3xl font-bold uppercase outline-none focus:ring-2 focus:ring-amber-400 ${
                        ok
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                          : typed
                            ? 'border-rose-400 bg-rose-50 text-rose-700'
                            : 'border-slate-300 bg-transparent text-slate-900 placeholder:text-slate-300'
                      }`}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2 text-[11px] font-semibold text-slate-400">
          <span dir="ltr" className="font-en-kid">Final Alphabet Train Exam · A–Z</span>
          <span>صفحة {pageNumber} من {totalPages}</span>
        </div>
      </div>
    </div>
  );
};

/* -------------------- PAGE 36: Comprehensive Final Quiz -------------------- */
export const FinalQuizPage: React.FC<{
  settings: BookSettings;
  pageNumber?: number;
  totalPages?: number;
  isPrint?: boolean;
}> = ({ settings, pageNumber = 68, totalPages = 69, isPrint = false }) => {
  const pairItems = ['B', 'D', 'G', 'M', 'Q', 'R'];
  const pictureQuiz = ['A', 'C', 'F', 'L', 'P', 'S'];
  const [lowerAns, setLowerAns] = useState<Record<string, string>>({});
  const [airAns, setAirAns] = useState<Record<string, string>>({});
  const [fishAns, setFishAns] = useState<Record<string, string>>({});
  const [picAns, setPicAns] = useState<Record<string, string>>({});
  const [dictAns, setDictAns] = useState<[string, string]>(['', '']);
  const [stars, setStars] = useState(0);

  return (
    <div className="a4-sheet flex flex-col bg-[#F5F3FF] px-7 py-6 print-page-break">
      <div className="flex h-full flex-col rounded-[26px] border-2 border-violet-200 bg-white px-6 py-5 shadow-sm">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-200 pb-3">
          <div className="text-right" dir="rtl">
            <p className="text-xs font-bold text-violet-600">صفحة {pageNumber} · الاختبار الشامل (2)</p>
            <h2 className="mt-0.5 text-2xl font-extrabold text-slate-900">
              اختبار إتقان الحروف الإنجليزية
            </h2>
            <p className="mt-1 text-xs font-medium text-slate-500">
              اختبار متكامل للمعلم أو ولي الأمر لتقييم حفظ الحروف ونطقها وكتابتها.
            </p>
          </div>
          <div className="flex flex-col items-end gap-1.5">
            <div className="rounded-xl border-2 border-violet-300 bg-violet-50 px-4 py-2 text-center">
              <p className="text-[10px] font-bold text-violet-700">النتيجة · Total</p>
              <p dir="ltr" className="font-en-display text-2xl font-bold text-violet-900">___ / 20</p>
            </div>
            {!isPrint && (
              <button
                type="button"
                onClick={() => {
                  setLowerAns({});
                  setAirAns({});
                  setFishAns({});
                  setPicAns({});
                  setDictAns(['', '']);
                  setStars(0);
                }}
                className="no-print flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                <span>إعادة الاختبار</span>
              </button>
            )}
          </div>
        </div>

        {/* Part 1: Write Lowercase */}
        <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4" dir="rtl">
          <p className="text-sm font-extrabold text-slate-800">
            1. اكتب الحرف الصغير مقابل كل حرف كبير (6 درجات):
          </p>
          <div dir="ltr" className="mt-3 grid grid-cols-6 gap-2.5">
            {pairItems.map((ch) => {
              const info = LETTER_MAP[ch];
              const typed = lowerAns[ch] || '';
              const ok = typed === info.lower;
              return (
                <div key={ch} className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-2.5">
                  <span className="font-en-display text-3xl font-bold" style={{ color: info.color }}>{ch}</span>
                  {isPrint ? (
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg border-2 border-dashed border-slate-400 font-en-display text-2xl font-bold text-emerald-700">
                      {settings.showAnswersInPrint ? info.lower : ''}
                    </span>
                  ) : (
                    <input
                      type="text"
                      maxLength={1}
                      value={typed}
                      onChange={(e) =>
                        setLowerAns((p) => ({ ...p, [ch]: e.target.value.slice(-1).toLowerCase() }))
                      }
                      placeholder="?"
                      className={`font-en-display h-10 w-10 rounded-lg border-2 border-dashed text-center text-2xl font-bold lowercase outline-none focus:ring-2 focus:ring-violet-400 ${
                        ok
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                          : typed
                            ? 'border-rose-400 bg-rose-50 text-rose-700'
                            : 'border-slate-400 text-slate-900 placeholder:text-slate-300'
                      }`}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Part 2: Airplane & Fish Mini Missing Letters */}
        <div className="mt-4 grid grid-cols-2 gap-3" dir="rtl">
          <div className="rounded-2xl border border-sky-200 bg-sky-50/70 p-3.5">
            <p className="text-xs font-extrabold text-sky-900">
              2. أكمل الحروف الناقصة في الطائرة (3 درجات):
            </p>
            <div dir="ltr" className="mt-3 flex items-center justify-between gap-1.5">
              {['E', 'F', 'G', 'H', 'I'].map((ch, idx) => {
                const isBlank = idx === 1 || idx === 3 || idx === 4;
                const typed = airAns[ch] || '';
                const ok = typed.toUpperCase() === ch;
                return (
                  <div
                    key={ch}
                    className="font-en-display flex h-12 w-12 items-center justify-center rounded-full border-2 border-sky-300 bg-white text-2xl font-bold"
                  >
                    {isBlank && !isPrint ? (
                      <input
                        type="text"
                        maxLength={1}
                        value={typed}
                        onChange={(e) =>
                          setAirAns((p) => ({ ...p, [ch]: e.target.value.slice(-1).toUpperCase() }))
                        }
                        placeholder="?"
                        className={`font-en-display h-full w-full rounded-full text-center text-2xl font-bold uppercase outline-none focus:ring-2 focus:ring-sky-400 ${
                          ok
                            ? 'bg-emerald-50 text-emerald-700'
                            : typed
                              ? 'bg-rose-50 text-rose-700'
                              : 'text-slate-900 placeholder:text-slate-300'
                        }`}
                      />
                    ) : isBlank ? (
                      settings.showAnswersInPrint ? ch : ''
                    ) : (
                      ch
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-teal-200 bg-teal-50/70 p-3.5">
            <p className="text-xs font-extrabold text-teal-900">
              3. أكمل الحروف الناقصة في السمكة (3 درجات):
            </p>
            <div dir="ltr" className="mt-3 flex items-center justify-between gap-1.5">
              {['V', 'W', 'X', 'Y', 'Z'].map((ch, idx) => {
                const isBlank = idx === 1 || idx === 2 || idx === 4;
                const typed = fishAns[ch] || '';
                const ok = typed.toUpperCase() === ch;
                return (
                  <div
                    key={ch}
                    className="font-en-display flex h-12 w-12 items-center justify-center rounded-xl border-2 border-dashed border-teal-400 bg-white text-2xl font-bold"
                  >
                    {isBlank && !isPrint ? (
                      <input
                        type="text"
                        maxLength={1}
                        value={typed}
                        onChange={(e) =>
                          setFishAns((p) => ({ ...p, [ch]: e.target.value.slice(-1).toUpperCase() }))
                        }
                        placeholder="?"
                        className={`font-en-display h-full w-full rounded-xl text-center text-2xl font-bold uppercase outline-none focus:ring-2 focus:ring-teal-400 ${
                          ok
                            ? 'bg-emerald-50 text-emerald-700'
                            : typed
                              ? 'bg-rose-50 text-rose-700'
                              : 'text-slate-900 placeholder:text-slate-300'
                        }`}
                      />
                    ) : isBlank ? (
                      settings.showAnswersInPrint ? ch : ''
                    ) : (
                      ch
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Part 3: Beginning Sound Picture Test */}
        <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-4" dir="rtl">
          <p className="text-sm font-extrabold text-slate-800">
            4. اكتب الحرف الأول لكل صورة (6 درجات):
          </p>
          <div dir="ltr" className="mt-3 grid grid-cols-6 gap-2.5">
            {pictureQuiz.map((ch) => {
              const info = LETTER_MAP[ch];
              const typed = picAns[ch] || '';
              const ok = typed.toUpperCase() === ch;
              return (
                <div key={ch} className="flex flex-col items-center gap-2 rounded-2xl border p-2.5" style={{ backgroundColor: info.softBg, borderColor: info.borderHex }}>
                  <LetterIllustration letter={ch} size={50} animated={!isPrint} />
                  {isPrint ? (
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg border-2 border-dashed border-slate-400 bg-white font-en-display text-2xl font-bold text-emerald-700">
                      {settings.showAnswersInPrint ? ch : ''}
                    </span>
                  ) : (
                    <input
                      type="text"
                      maxLength={1}
                      value={typed}
                      onChange={(e) =>
                        setPicAns((p) => ({ ...p, [ch]: e.target.value.slice(-1).toUpperCase() }))
                      }
                      placeholder="?"
                      className={`font-en-display h-10 w-10 rounded-lg border-2 border-dashed text-center text-2xl font-bold uppercase outline-none focus:ring-2 focus:ring-violet-400 ${
                        ok
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                          : typed
                            ? 'border-rose-400 bg-rose-50 text-rose-700'
                            : 'border-slate-400 bg-white text-slate-900 placeholder:text-slate-300'
                      }`}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Part 4: Teacher Dictation */}
        <div className="mt-4 flex-1 rounded-2xl border-2 border-dashed border-violet-300 bg-violet-50/50 p-4" dir="rtl">
          <p className="text-sm font-extrabold text-violet-900">
            5. الإملاء السمعي — ينطق المعلم حرفين ويكتبهما الطالب (درجتان):
          </p>
          <div dir="ltr" className="mt-3 grid grid-cols-2 gap-4">
            {[0, 1].map((idx) => (
              <div key={idx} className="writing-rules flex h-16 items-center justify-center rounded-md bg-white px-4">
                {isPrint ? (
                  <span className="font-en-kid text-xs font-bold text-slate-300">Letter {idx + 1}</span>
                ) : (
                  <input
                    type="text"
                    maxLength={2}
                    value={dictAns[idx]}
                    onChange={(e) => {
                      const next: [string, string] = [...dictAns];
                      next[idx] = e.target.value;
                      setDictAns(next);
                    }}
                    placeholder={`Letter ${idx + 1}`}
                    className="font-en-display h-12 w-full bg-transparent text-center text-3xl font-bold text-violet-800 outline-none placeholder:font-en-kid placeholder:text-xs placeholder:text-slate-300"
                  />
                )}
              </div>
            ))}
          </div>

          {/* Star Rating Row */}
          <div className="mt-4 flex items-center justify-between border-t border-violet-200 pt-3">
            <span className="text-xs font-bold text-violet-900">تقييم البطل (لوّن النجوم!):</span>
            <div className="flex gap-1.5 text-amber-400">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  disabled={isPrint}
                  onClick={() => setStars(n)}
                  className={isPrint ? '' : 'cursor-pointer hover:scale-110 transition-transform'}
                  aria-label={`${n} نجوم`}
                >
                  <Star className={`h-6 w-6 stroke-amber-400 stroke-2 ${!isPrint && n <= stars ? 'fill-amber-400' : ''}`} />
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2 text-[11px] font-semibold text-slate-400">
          <span dir="ltr" className="font-en-kid">Comprehensive Alphabet Quiz · 20 Points</span>
          <span>صفحة {pageNumber} من {totalPages}</span>
        </div>
      </div>
    </div>
  );
};

/* -------------------- PAGE 37: Printable Graduation Certificate -------------------- */
export const CertificatePage: React.FC<{
  settings: BookSettings;
  isPrint?: boolean;
}> = ({ settings, isPrint = false }) => {
  const today = new Date().toLocaleDateString('ar-EG', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="a4-sheet flex flex-col bg-[#FFFDF4] p-8 print-page-break">
      <div className="relative flex h-full flex-col items-center justify-between rounded-[32px] border-[6px] border-double border-amber-400 bg-white px-12 py-12 text-center shadow-sm">
        {/* Corner stars */}
        <span className="absolute top-6 right-8 text-2xl text-amber-400">★</span>
        <span className="absolute top-6 left-8 text-2xl text-amber-400">★</span>
        <span className="absolute bottom-6 right-8 text-2xl text-amber-400">★</span>
        <span className="absolute bottom-6 left-8 text-2xl text-amber-400">★</span>

        {/* Top Emblem */}
        <div className="flex flex-col items-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-full border-4 border-amber-300 bg-amber-50 text-amber-500 shadow-sm">
            <Award className="h-11 w-11" />
          </div>
          <p dir="ltr" className="font-en-kid mt-5 text-sm font-bold tracking-[0.26em] text-amber-600 uppercase">
            Certificate of Achievement
          </p>
          <h2 className="mt-2 text-[44px] leading-tight font-extrabold text-slate-900">
            شهادة التميّز والإتقان
          </h2>
          <p className="mt-2 text-lg font-semibold text-slate-500">
            تُمنح بكل فخر وتقدير إلى البطل / البطلة:
          </p>
        </div>

        {/* Child Name Highlight */}
        <div className="w-full max-w-lg border-b-[3px] border-dashed border-amber-400 pb-3">
          <p className="text-[40px] font-extrabold text-sky-800">
            {settings.childName.trim() || '...................................'}
          </p>
        </div>

        {/* Achievement Message */}
        <div className="max-w-xl space-y-2">
          <p className="text-lg font-bold leading-relaxed text-slate-700">
            لإتمامه بنجاح كتاب تأسيس الحروف الإنجليزية الكامل{' '}
            <span dir="ltr" className="font-en-display text-sky-700">(A – Z)</span>
            <br />
            وإتقان تتبع وكتابة الحروف الكبيرة والصغيرة وحل جميع الأنشطة والاختبارات!
          </p>
          <div className="mt-5 flex items-center justify-center gap-5 pt-2">
            {['A', 'B', 'C', 'S', 'T'].map((ch) => (
              <LetterIllustration key={ch} letter={ch} size={62} animated={!isPrint} />
            ))}
          </div>
        </div>

        {/* Signature Row */}
        <div className="grid w-full grid-cols-2 gap-12 border-t border-amber-200 pt-8">
          <div className="text-center">
            <p className="text-xs font-bold text-slate-400">التاريخ · Date</p>
            <p className="mt-2 text-base font-extrabold text-slate-800">{today}</p>
          </div>
          <div className="text-center">
            <p className="text-xs font-bold text-slate-400">توقيع المعلمة · Signature</p>
            <p dir="ltr" className="font-en-display mt-2 text-xl font-bold text-[#9F1239]">
              {settings.teacherName.trim() || 'Ms. Mai Elshaboury'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
