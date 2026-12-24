import React, { useState } from 'react';
import { Award, CheckCircle2, Palette, RotateCcw, Star } from 'lucide-react';
import { ALPHABET, ALPHABET_GROUPS, LETTER_MAP } from '../../data/alphabet';
import { LetterIllustration } from '../LetterIllustration';
import type { BookSettings } from './CoverPage';
import { InteractiveMatchingColumns } from './InteractiveMatchingColumns';

/* ==================== BETWEEN-GROUP REVIEW TEST PAGE (Groups 1–5) ==================== */
export const GroupReviewTestPage: React.FC<{
  groupId: 1 | 2 | 3 | 4 | 5;
  pageNumber: number;
  totalPages: number;
  settings: BookSettings;
  isPrint?: boolean;
}> = ({ groupId, pageNumber, totalPages, settings, isPrint = false }) => {
  const grp = ALPHABET_GROUPS.find((g) => g.id === groupId)!;
  const letters = grp.letters.map((u) => LETTER_MAP[u]);
  const shuffledLower = [...letters.slice(2), ...letters.slice(0, 2)].map((l) => l.lower);
  const blanks = groupId === 5 ? [1, 3, 4] : [1, 3];
  const [seqInputs, setSeqInputs] = useState<Record<string, string>>({});
  const [picInputs, setPicInputs] = useState<Record<string, string>>({});
  const [starsFilled, setStarsFilled] = useState(0);
  const [matchReset, setMatchReset] = useState(0);

  return (
    <div className="a4-sheet flex flex-col bg-[#F8FAFC] px-7 py-6 print-page-break">
      <div
        className="flex h-full flex-col rounded-[26px] border-2 bg-white px-6 py-5 shadow-sm"
        style={{ borderColor: grp.color }}
      >
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-200 pb-3">
          <div className="text-right" dir="rtl">
            <p className="text-xs font-bold" style={{ color: grp.color }}>
              صفحة {pageNumber} · اختبار مراجعة {grp.title}
            </p>
            <h2 className="mt-0.5 text-2xl font-extrabold text-slate-900">
              مراجعة وتقييم حروف ({grp.range})
            </h2>
            <p className="mt-0.5 text-xs font-medium text-slate-500">
              اختبار ممتع للتأكد من إتقان جميع حروف المجموعة قبل الانتقال للمجموعة التالية.
            </p>
          </div>
          <div className="flex flex-col items-end gap-1.5">
            <div className="rounded-xl border-2 border-slate-200 bg-slate-50 px-4 py-1.5 text-center">
              <p className="text-[10px] font-bold text-slate-500">الدرجة · Score</p>
              <p dir="ltr" className="font-en-display text-xl font-bold text-slate-900">___ / 10</p>
            </div>
            {!isPrint && (
              <button
                type="button"
                onClick={() => {
                  setSeqInputs({});
                  setPicInputs({});
                  setStarsFilled(0);
                  setMatchReset((r) => r + 1);
                }}
                className="no-print flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                <span>إعادة الاختبار</span>
              </button>
            )}
          </div>
        </div>

        {/* Part 1: Complete the Sequence */}
        <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4" dir="rtl">
          <p className="text-sm font-extrabold text-slate-900">
            1. أكمل الحروف الناقصة بالترتيب الصحيح (درجتان):
          </p>
          <div
            dir="ltr"
            className={`mt-3 grid gap-3 ${letters.length === 6 ? 'grid-cols-6' : 'grid-cols-5'}`}
          >
            {letters.map((l, idx) => {
              const isBlank = blanks.includes(idx);
              const val = seqInputs[l.upper] || '';
              const isOk = val.toUpperCase() === l.upper;
              return (
                <div
                  key={l.upper}
                  className="flex h-16 items-center justify-center rounded-2xl border-2 bg-white shadow-sm"
                  style={{ borderColor: isBlank ? '#94A3B8' : l.borderHex, borderStyle: isBlank ? 'dashed' : 'solid' }}
                >
                  {isBlank && !isPrint ? (
                    <input
                      type="text"
                      maxLength={1}
                      value={val}
                      onChange={(e) =>
                        setSeqInputs((p) => ({ ...p, [l.upper]: e.target.value.slice(-1).toUpperCase() }))
                      }
                      placeholder="?"
                      className={`font-en-display h-full w-full rounded-2xl text-center text-3xl font-bold uppercase outline-none focus:ring-2 focus:ring-sky-400 ${
                        isOk
                          ? 'bg-emerald-50 text-emerald-700'
                          : val
                            ? 'bg-rose-50 text-rose-700'
                            : 'text-slate-900 placeholder:text-slate-300'
                      }`}
                    />
                  ) : (
                    <span
                      className="font-en-display text-3xl font-bold"
                      style={{ color: isBlank ? '#047857' : l.color }}
                    >
                      {isBlank ? (isPrint && settings.showAnswersInPrint ? l.upper : '') : l.upper}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Part 2: Match Uppercase to Lowercase */}
        <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-4" dir="rtl">
          <p className="mb-2 text-sm font-extrabold text-slate-900">
            2. صِل بخط بين كل حرف كبير وحرفه الصغير (4 درجات):
          </p>
          <InteractiveMatchingColumns
            isPrint={isPrint}
            showAnswersInPrint={settings.showAnswersInPrint}
            resetSignal={matchReset}
            maxWidthClass="max-w-md"
            leftItems={letters.map((l) => ({
              id: l.upper,
              speakText: l.upper,
              speakWord: l.word,
              color: l.color,
              node: (
                <span
                  className="font-en-display flex h-10 w-14 items-center justify-center rounded-xl border-2 text-2xl font-bold"
                  style={{ backgroundColor: l.softBg, borderColor: l.borderHex, color: l.color }}
                >
                  {l.upper}
                </span>
              ),
            }))}
            rightItems={shuffledLower.map((lowerCh) => {
              const l = LETTER_MAP[lowerCh.toUpperCase()];
              return {
                id: l.upper,
                speakText: l.upper,
                speakWord: l.word,
                color: l.color,
                node: (
                  <span className="font-en-display flex h-10 w-14 items-center justify-center rounded-xl border-2 border-slate-300 bg-slate-50 text-2xl font-bold text-slate-800">
                    {lowerCh}
                  </span>
                ),
              };
            })}
          />
        </div>

        {/* Part 3: Match Letter to Picture / Write Beginning Letter */}
        <div className="mt-4 flex-1 rounded-2xl border border-slate-200 bg-slate-50/70 p-4" dir="rtl">
          <p className="text-sm font-extrabold text-slate-900">
            3. انظر إلى الصورة ثم اكتب الحرف الأول (كبيراً أو صغيراً) (4 درجات):
          </p>
          <div
            dir="ltr"
            className={`mt-3 grid gap-2.5 ${letters.length === 6 ? 'grid-cols-6' : 'grid-cols-5'}`}
          >
            {letters.map((l) => {
              const pVal = picInputs[l.upper] || '';
              const pOk = pVal.toUpperCase() === l.upper;
              return (
                <div
                  key={l.upper}
                  className="flex flex-col items-center gap-2 rounded-2xl border bg-white p-2.5"
                  style={{ borderColor: l.borderHex }}
                >
                  <LetterIllustration letter={l.upper} size={50} animated={!isPrint} />
                  {isPrint ? (
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg border-2 border-dashed border-slate-400 font-en-display text-2xl font-bold text-emerald-700">
                      {settings.showAnswersInPrint ? l.upper : ''}
                    </span>
                  ) : (
                    <input
                      type="text"
                      maxLength={1}
                      value={pVal}
                      onChange={(e) =>
                        setPicInputs((p) => ({ ...p, [l.upper]: e.target.value.slice(-1).toUpperCase() }))
                      }
                      placeholder="?"
                      className={`font-en-display h-10 w-10 rounded-lg border-2 border-dashed text-center text-2xl font-bold uppercase outline-none focus:ring-2 focus:ring-sky-400 ${
                        pOk
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                          : pVal
                            ? 'border-rose-400 bg-rose-50 text-rose-700'
                            : 'border-slate-400 text-slate-900 placeholder:text-slate-300'
                      }`}
                    />
                  )}
                  <p className="font-en-kid text-[10px] font-bold text-slate-500">__{l.word.slice(1)}</p>
                </div>
              );
            })}
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-3">
            <span className="text-xs font-extrabold text-slate-700">
              لوّن النجوم بعد إتمام اختبار {grp.title}:
            </span>
            <div className="flex gap-1.5 text-amber-400">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  disabled={isPrint}
                  onClick={() => setStarsFilled(n)}
                  className={isPrint ? '' : 'cursor-pointer hover:scale-110 transition-transform'}
                  aria-label={`${n} نجوم`}
                >
                  <Star className={`h-6 w-6 ${!isPrint && n <= starsFilled ? 'fill-amber-400 text-amber-500' : ''}`} />
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2 text-[11px] font-semibold text-slate-400">
          <span dir="ltr" className="font-en-kid">Little Stars ABC · Group {groupId} Review Test</span>
          <span>صفحة {pageNumber} من {totalPages}</span>
        </div>
      </div>
    </div>
  );
};

/* ==================== FINAL ALL-LETTERS ACTIVITY 1: FULL A–Z MATCHING ==================== */
export const FinalMatchingAZPage: React.FC<{
  pageNumber: number;
  totalPages: number;
  settings: BookSettings;
  isPrint?: boolean;
}> = ({ pageNumber, totalPages, settings, isPrint = false }) => {
  const half1 = ALPHABET.slice(0, 13);
  const half2 = ALPHABET.slice(13, 26);
  const shuf1 = [...half1.slice(4), ...half1.slice(0, 4)].map((l) => l.lower);
  const shuf2 = [...half2.slice(5), ...half2.slice(0, 5)].map((l) => l.lower);
  const [matchReset, setMatchReset] = useState(0);

  const renderCol = (items: typeof half1, lowers: string[], label: string) => (
    <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-3">
      <p className="mb-2 text-center text-xs font-extrabold text-sky-800" dir="ltr">
        {label}
      </p>
      <InteractiveMatchingColumns
        compact
        isPrint={isPrint}
        showAnswersInPrint={settings.showAnswersInPrint}
        resetSignal={matchReset}
        maxWidthClass="max-w-full"
        leftItems={items.map((l) => ({
          id: l.upper,
          speakText: l.upper,
          speakWord: l.word,
          color: l.color,
          node: (
            <span
              className="font-en-display flex h-9 w-12 items-center justify-center rounded-lg border text-xl font-bold bg-white"
              style={{ borderColor: l.borderHex, color: l.color }}
            >
              {l.upper}
            </span>
          ),
        }))}
        rightItems={lowers.map((lowerCh) => {
          const l = LETTER_MAP[lowerCh.toUpperCase()];
          return {
            id: l.upper,
            speakText: l.upper,
            speakWord: l.word,
            color: l.color,
            node: (
              <span className="font-en-display flex h-9 w-12 items-center justify-center rounded-lg border border-slate-300 bg-white text-xl font-bold text-slate-800">
                {lowerCh}
              </span>
            ),
          };
        })}
      />
    </div>
  );

  return (
    <div className="a4-sheet flex flex-col bg-[#F0F9FF] px-7 py-6 print-page-break">
      <div className="flex h-full flex-col rounded-[26px] border-2 border-sky-200 bg-white px-6 py-5 shadow-sm">
        <div className="flex items-start justify-between border-b border-slate-200 pb-3">
          <div className="text-right" dir="rtl">
            <p className="text-xs font-bold text-sky-600">صفحة {pageNumber} · أنشطة شاملة لجميع الحروف</p>
            <h2 className="mt-0.5 text-2xl font-extrabold text-slate-900">
              تحدي توصيل الأبجدية الكاملة (A – Z)
            </h2>
            <p className="mt-0.5 text-xs font-medium text-slate-500">
              صِل بخط بين كل حرف كبير وحرفه الصغير في العمود المقابل!
            </p>
          </div>
          <div className="flex flex-col items-end gap-1.5">
            <span dir="ltr" className="font-en-display text-xl font-bold text-sky-700">
              Match A–Z
            </span>
            {!isPrint && (
              <button
                type="button"
                onClick={() => setMatchReset((r) => r + 1)}
                className="no-print flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                <span>إعادة التوصيل</span>
              </button>
            )}
          </div>
        </div>

        <div className="mt-4 grid flex-1 grid-cols-2 gap-4">
          {renderCol(half1, shuf1, 'Part 1: A – M')}
          {renderCol(half2, shuf2, 'Part 2: N – Z')}
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2 text-[11px] font-semibold text-slate-400">
          <span dir="ltr" className="font-en-kid">Little Stars ABC · Full A–Z Matching</span>
          <span>صفحة {pageNumber} من {totalPages}</span>
        </div>
      </div>
    </div>
  );
};

/* ==================== FINAL ALL-LETTERS ACTIVITY 2: GRAND PATH & VOWEL COLORING ==================== */
export const FinalGrandMazeAZPage: React.FC<{
  pageNumber: number;
  totalPages: number;
  settings: BookSettings;
  isPrint?: boolean;
}> = ({ pageNumber, totalPages, settings, isPrint = false }) => {
  const [colored, setColored] = useState<Record<string, string>>({});
  const [brush, setBrush] = useState<'#F59E0B' | '#0EA5E9'>('#F59E0B');

  return (
    <div className="a4-sheet flex flex-col bg-[#ECFDF5] px-7 py-6 print-page-break">
      <div className="flex h-full flex-col rounded-[26px] border-2 border-emerald-200 bg-white px-6 py-5 shadow-sm">
        <div className="flex items-start justify-between border-b border-slate-200 pb-3">
          <div className="text-right" dir="rtl">
            <p className="text-xs font-bold text-emerald-600">صفحة {pageNumber} · أنشطة شاملة لجميع الحروف</p>
            <h2 className="mt-0.5 text-2xl font-extrabold text-slate-900">
              طريق الكنز (A–Z) وتلوين المتحرك والساكن
            </h2>
            <p className="mt-0.5 text-xs font-medium text-slate-500">
              تتبّع الحروف بالترتيب من A حتى Z، ولوّن الحروف المتحركة بالأصفر والساكنة بالأزرق!
            </p>
          </div>
          <Palette className="h-8 w-8 text-emerald-600 shrink-0" />
        </div>

        {/* Color legend */}
        <div className="mt-3 flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50/70 px-4 py-2.5" dir="rtl">
          <div className="flex items-center gap-4 text-xs font-bold text-slate-800">
            <button
              type="button"
              disabled={isPrint}
              onClick={() => setBrush('#F59E0B')}
              className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1 bg-white ${
                !isPrint && brush === '#F59E0B' ? 'border-slate-900' : 'border-slate-200'
              } ${isPrint ? '' : 'cursor-pointer'}`}
            >
              <span className="h-4 w-4 rounded-full bg-amber-400" />
              حرف متحرك (Vowel): أصفر
            </button>
            <button
              type="button"
              disabled={isPrint}
              onClick={() => setBrush('#0EA5E9')}
              className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1 bg-white ${
                !isPrint && brush === '#0EA5E9' ? 'border-slate-900' : 'border-slate-200'
              } ${isPrint ? '' : 'cursor-pointer'}`}
            >
              <span className="h-4 w-4 rounded-full bg-sky-500" />
              حرف ساكن (Consonant): أزرق
            </button>
          </div>
          <Award className="h-5 w-5 text-amber-500" />
        </div>

        {/* Winding Treasure Path A -> Z */}
        <div dir="ltr" className="mt-4 grid flex-1 grid-cols-5 gap-3 rounded-2xl border-2 border-dashed border-emerald-300 bg-slate-50/40 p-4">
          {ALPHABET.map((item, idx) => {
            const answerColor = item.isVowel ? '#F59E0B' : '#0EA5E9';
            const fill = isPrint
              ? settings.showAnswersInPrint
                ? answerColor
                : '#FFFFFF'
              : colored[item.upper] || '#FFFFFF';
            return (
              <button
                key={item.upper}
                type="button"
                disabled={isPrint}
                onClick={() => setColored((p) => ({ ...p, [item.upper]: brush }))}
                className={`relative flex flex-col items-center justify-center rounded-2xl border-2 border-slate-700 p-2 shadow-xs transition-transform ${
                  fill === '#FFFFFF' ? 'text-slate-800' : 'text-white'
                } ${isPrint ? '' : 'hover:scale-105 cursor-pointer'}`}
                style={{ backgroundColor: fill }}
              >
                <span className={`absolute top-1 left-2 text-[9px] font-bold ${fill === '#FFFFFF' ? 'text-slate-400' : 'text-white/80'}`}>
                  {idx + 1}
                </span>
                <span className="font-en-display text-3xl font-bold leading-none">
                  {item.upper}
                </span>
                <span className={`font-en-kid text-xs font-bold ${fill === '#FFFFFF' ? 'text-slate-500' : 'text-white/90'}`}>
                  {item.lower}
                </span>
              </button>
            );
          })}

          <div
            dir="rtl"
            className="col-span-4 flex items-center justify-center gap-3 rounded-2xl border-2 border-amber-300 bg-amber-50 px-5 text-center"
          >
            <CheckCircle2 className="h-7 w-7 text-emerald-600 shrink-0" />
            <p className="text-sm font-extrabold text-amber-950">
              ممتاز! لقد جمعت كنز الحروف الإنجليزية الـ 26 بالكامل!
            </p>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2 text-[11px] font-semibold text-slate-400">
          <span dir="ltr" className="font-en-kid">Little Stars ABC · A–Z Treasure Path</span>
          <span>صفحة {pageNumber} من {totalPages}</span>
        </div>
      </div>
    </div>
  );
};

/* ==================== FINAL ALL-LETTERS ACTIVITY 3: NEIGHBORS & 10 PICTURES ==================== */
export const FinalNeighborsPicturesPage: React.FC<{
  pageNumber: number;
  totalPages: number;
  settings: BookSettings;
  isPrint?: boolean;
}> = ({ pageNumber, totalPages, settings, isPrint = false }) => {
  const neighborTriples = [
    ['A', 'B', 'C'],
    ['E', 'F', 'G'],
    ['I', 'J', 'K'],
    ['M', 'N', 'O'],
    ['R', 'S', 'T'],
    ['X', 'Y', 'Z'],
  ];
  const picLetters = ['B', 'D', 'E', 'H', 'K', 'M', 'O', 'R', 'U', 'Z'];
  const [nInputs, setNInputs] = useState<Record<string, string>>({});
  const [pInputs, setPInputs] = useState<Record<string, string>>({});

  return (
    <div className="a4-sheet flex flex-col bg-[#FFF7ED] px-7 py-6 print-page-break">
      <div className="flex h-full flex-col rounded-[26px] border-2 border-orange-200 bg-white px-6 py-5 shadow-sm">
        <div className="flex items-start justify-between border-b border-slate-200 pb-3">
          <div className="text-right" dir="rtl">
            <p className="text-xs font-bold text-orange-600">صفحة {pageNumber} · أنشطة شاملة لجميع الحروف</p>
            <h2 className="mt-0.5 text-2xl font-extrabold text-slate-900">
              تحدي الحروف المتجاورة وبداية الكلمات
            </h2>
            <p className="mt-0.5 text-xs font-medium text-slate-500">
              أكمل الحرف السابق واللاحق، ثم اكتب الحرف الأول لكل صورة من الأبجدية.
            </p>
          </div>
          <div className="flex flex-col items-end gap-1.5">
            <span dir="ltr" className="font-en-display text-xl font-bold text-orange-600">
              Final Fun
            </span>
            {!isPrint && (
              <button
                type="button"
                onClick={() => {
                  setNInputs({});
                  setPInputs({});
                }}
                className="no-print flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                <span>إعادة</span>
              </button>
            )}
          </div>
        </div>

        {/* Part 1: Before & After across the entire Alphabet */}
        <div className="mt-4 rounded-2xl border border-orange-200 bg-orange-50/50 p-4" dir="rtl">
          <p className="text-sm font-extrabold text-orange-950">
            1. اكتب الحرف الذي يأتي قبل وبعد كل حرف:
          </p>
          <div dir="ltr" className="mt-3 grid grid-cols-3 gap-3">
            {neighborTriples.map(([prev, mid, next]) => {
              const pVal = nInputs[`${mid}-p`] || '';
              const nVal = nInputs[`${mid}-n`] || '';
              const pOk = pVal.toUpperCase() === prev;
              const nOk = nVal.toUpperCase() === next;
              return (
                <div
                  key={mid}
                  className="flex items-center justify-center gap-2 rounded-2xl border border-orange-200 bg-white p-2.5"
                >
                  {isPrint ? (
                    <span className="font-en-display flex h-10 w-10 items-center justify-center rounded-lg border-2 border-dashed border-slate-400 text-xl font-bold text-emerald-700">
                      {settings.showAnswersInPrint ? prev : ''}
                    </span>
                  ) : (
                    <input
                      type="text"
                      maxLength={1}
                      value={pVal}
                      onChange={(e) =>
                        setNInputs((s) => ({ ...s, [`${mid}-p`]: e.target.value.slice(-1).toUpperCase() }))
                      }
                      placeholder="?"
                      className={`font-en-display h-10 w-10 rounded-lg border-2 border-dashed text-center text-xl font-bold uppercase outline-none focus:ring-2 focus:ring-orange-400 ${
                        pOk
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                          : pVal
                            ? 'border-rose-400 bg-rose-50 text-rose-700'
                            : 'border-slate-400 text-slate-900 placeholder:text-slate-300'
                      }`}
                    />
                  )}
                  <span className="font-en-display flex h-11 w-11 items-center justify-center rounded-xl bg-orange-500 text-2xl font-bold text-white">
                    {mid}
                  </span>
                  {isPrint ? (
                    <span className="font-en-display flex h-10 w-10 items-center justify-center rounded-lg border-2 border-dashed border-slate-400 text-xl font-bold text-emerald-700">
                      {settings.showAnswersInPrint ? next : ''}
                    </span>
                  ) : (
                    <input
                      type="text"
                      maxLength={1}
                      value={nVal}
                      onChange={(e) =>
                        setNInputs((s) => ({ ...s, [`${mid}-n`]: e.target.value.slice(-1).toUpperCase() }))
                      }
                      placeholder="?"
                      className={`font-en-display h-10 w-10 rounded-lg border-2 border-dashed text-center text-xl font-bold uppercase outline-none focus:ring-2 focus:ring-orange-400 ${
                        nOk
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                          : nVal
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

        {/* Part 2: 10-Picture Beginning Sounds Challenge */}
        <div className="mt-4 flex-1 rounded-2xl border border-slate-200 bg-white p-4" dir="rtl">
          <p className="text-sm font-extrabold text-slate-900">
            2. انظر إلى الصور الـ 10 واكتب الحرف الأول لكل كلمة:
          </p>
          <div dir="ltr" className="mt-3 grid grid-cols-5 gap-3">
            {picLetters.map((ch) => {
              const info = LETTER_MAP[ch];
              const val = pInputs[ch] || '';
              const ok = val.toUpperCase() === ch;
              return (
                <div
                  key={ch}
                  className="flex flex-col items-center gap-1.5 rounded-2xl border p-2.5"
                  style={{ backgroundColor: info.softBg, borderColor: info.borderHex }}
                >
                  <LetterIllustration letter={ch} size={52} animated={!isPrint} />
                  {isPrint ? (
                    <span className="font-en-display flex h-9 w-11 items-center justify-center rounded-lg border-2 border-dashed border-slate-400 bg-white text-xl font-bold text-emerald-700">
                      {settings.showAnswersInPrint ? ch : ''}
                    </span>
                  ) : (
                    <input
                      type="text"
                      maxLength={1}
                      value={val}
                      onChange={(e) =>
                        setPInputs((s) => ({ ...s, [ch]: e.target.value.slice(-1).toUpperCase() }))
                      }
                      placeholder="?"
                      className={`font-en-display h-9 w-11 rounded-lg border-2 border-dashed text-center text-xl font-bold uppercase outline-none focus:ring-2 focus:ring-orange-400 ${
                        ok
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                          : val
                            ? 'border-rose-400 bg-rose-50 text-rose-700'
                            : 'border-slate-400 bg-white text-slate-900 placeholder:text-slate-300'
                      }`}
                    />
                  )}
                  <p className="font-en-kid text-[10px] font-bold text-slate-600">
                    __{info.word.slice(1)}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2 text-[11px] font-semibold text-slate-400">
          <span dir="ltr" className="font-en-kid">Little Stars ABC · Neighbors &amp; Sounds</span>
          <span>صفحة {pageNumber} من {totalPages}</span>
        </div>
      </div>
    </div>
  );
};
