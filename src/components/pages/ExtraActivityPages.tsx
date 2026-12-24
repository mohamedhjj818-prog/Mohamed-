import React, { useState } from 'react';
import { Palette, RotateCcw } from 'lucide-react';
import { ALPHABET, LETTER_MAP } from '../../data/alphabet';
import { LetterIllustration } from '../LetterIllustration';
import type { BookSettings } from './CoverPage';
import { InteractiveMatchingColumns } from './InteractiveMatchingColumns';

interface ExtraActivityProps {
  groupId: 1 | 2 | 3 | 4 | 5;
  pageNumber: number;
  totalPages: number;
  settings: BookSettings;
  isPrint?: boolean;
}

/**
 * 5 brand-new varied activity pages — one placed right after each group's 3D scene page:
 *  Group 1 (A–E): Color by Letter (circles grid) + Odd One Out
 *  Group 2 (F–J): Letter Maze (Help Fish reach House) + Uppercase/Lowercase Matching Columns
 *  Group 3 (K–O): Color the Balloons by Letter + Before & After Neighbors
 *  Group 4 (P–T): Train Path Maze + Match Letter to Picture
 *  Group 5 (U–Z): Vowels vs Consonants Sorting Baskets + Color the Missing Letters
 */
export const ExtraActivityPage: React.FC<ExtraActivityProps> = ({
  groupId,
  pageNumber,
  totalPages,
  settings,
  isPrint = false,
}) => {
  const [coloredMap, setColoredMap] = useState<Record<string, string>>({});
  const [activeBrush, setActiveBrush] = useState<string>('#E11D48');
  const [selectedMazeCells, setSelectedMazeCells] = useState<number[]>([]);
  const [selectedOdd, setSelectedOdd] = useState<Record<number, number>>({});
  const [sortChoice, setSortChoice] = useState<Record<string, 'vowel' | 'consonant'>>({});
  const [neighborInputs, setNeighborInputs] = useState<Record<string, string>>({});
  const [matchReset, setMatchReset] = useState(0);

  const resetAll = () => {
    setColoredMap({});
    setSelectedMazeCells([]);
    setSelectedOdd({});
    setSortChoice({});
    setNeighborInputs({});
    setMatchReset((r) => r + 1);
  };

  const config = {
    1: { title: 'تلوين حسب الحرف واكتشف المختلف (A – E)', en: 'Color by Letter · A–E', color: '#E11D48', bg: '#FFF1F2', border: '#FDA4AF' },
    2: { title: 'متاهة الحروف وتوصيل الكبير بالصغير (F – J)', en: 'Letter Maze & Match · F–J', color: '#0284C7', bg: '#F0F9FF', border: '#7DD3FC' },
    3: { title: 'لوّن البالونات حسب الحرف (K – O)', en: 'Balloon Coloring · K–O', color: '#0D9488', bg: '#F0FDFA', border: '#5EEAD4' },
    4: { title: 'متاهة القطار وتوصيل الصور (P – T)', en: 'Train Maze & Match · P–T', color: '#EA580C', bg: '#FFF7ED', border: '#FDBA74' },
    5: { title: 'سلال الحروف المتحركة والساكنة (U – Z)', en: 'Vowels & Consonants · U–Z', color: '#4F46E5', bg: '#EEF2FF', border: '#A5B4FC' },
  }[groupId];

  const renderGroup1ColorByLetter = () => {
    const keyLegend = [
      { l: 'A', color: '#E11D48', name: 'أحمر' },
      { l: 'B', color: '#2563EB', name: 'أزرق' },
      { l: 'C', color: '#F59E0B', name: 'أصفر' },
      { l: 'D', color: '#10B981', name: 'أخضر' },
      { l: 'E', color: '#8B5CF6', name: 'بنفسجي' },
    ];
    const grid = [
      'A', 'C', 'B', 'E', 'D', 'A',
      'B', 'D', 'A', 'C', 'B', 'E',
      'E', 'A', 'D', 'B', 'C', 'A',
      'C', 'E', 'B', 'D', 'A', 'C',
    ];
    const oddRows = [
      { items: ['A', 'A', 'B', 'A', 'A'], oddIdx: 2 },
      { items: ['C', 'C', 'C', 'D', 'C'], oddIdx: 3 },
      { items: ['d', 'b', 'd', 'd', 'd'], oddIdx: 1 },
      { items: ['E', 'E', 'B', 'E', 'E'], oddIdx: 2 },
    ];

    return (
      <>
        {/* Color Key Legend */}
        <div className="mt-3 rounded-2xl border border-rose-200 bg-rose-50/60 p-3.5" dir="rtl">
          <div className="flex items-center justify-between">
            <p className="flex items-center gap-1.5 text-sm font-extrabold text-slate-800">
              <Palette className="h-4 w-4 text-rose-600" />
              1. لوّن كل دائرة حسب مفتاح الألوان:
            </p>
            {!isPrint && (
              <span className="no-print text-[11px] font-semibold text-slate-500">
                لوّن كل دائرة باللون المطابق لحرفها
              </span>
            )}
          </div>
          <div dir="ltr" className="mt-2.5 grid grid-cols-5 gap-2">
            {keyLegend.map((item) => (
              <button
                key={item.l}
                type="button"
                disabled={isPrint}
                onClick={() => setActiveBrush(item.color)}
                className={`flex items-center justify-center gap-2 rounded-xl border-2 bg-white px-2 py-2 transition-all ${
                  !isPrint && activeBrush === item.color ? 'border-slate-900 scale-105 shadow-sm' : 'border-slate-200'
                } ${isPrint ? '' : 'cursor-pointer'}`}
              >
                <span className="h-6 w-6 rounded-full border border-slate-200" style={{ backgroundColor: item.color }} />
                <span className="font-en-display text-lg font-bold text-slate-900">{item.l}</span>
                <span dir="rtl" className="text-xs font-bold text-slate-600">{item.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* 6x4 Coloring Circles Grid */}
        <div dir="ltr" className="mt-4 grid grid-cols-6 gap-3 rounded-2xl border-2 border-dashed border-slate-300 bg-white p-5">
          {grid.map((ch, idx) => {
            const legendMatch = keyLegend.find((k) => k.l === ch)!;
            const bg = isPrint
              ? settings.showAnswersInPrint
                ? legendMatch.color
                : '#FFFFFF'
              : coloredMap[`c1-${idx}`] || '#FFFFFF';
            const isLight = bg === '#FFFFFF';
            return (
              <button
                key={idx}
                type="button"
                disabled={isPrint}
                onClick={() => setColoredMap((m) => ({ ...m, [`c1-${idx}`]: activeBrush }))}
                className={`font-en-display flex h-[72px] w-full items-center justify-center rounded-full border-[2.5px] border-slate-800 text-3xl font-bold transition-transform ${
                  isLight ? 'text-slate-800' : 'text-white'
                } ${isPrint ? '' : 'hover:scale-105 cursor-pointer'}`}
                style={{ backgroundColor: bg }}
              >
                {ch}
              </button>
            );
          })}
        </div>

        {/* Odd One Out */}
        <div className="mt-4 flex-1 rounded-2xl border border-slate-200 bg-slate-50/80 p-4" dir="rtl">
          <p className="text-sm font-extrabold text-slate-800">
            2. اكتشف الحرف المختلف في كل صف وضع حوله دائرة:
          </p>
          <div className="mt-3 space-y-2.5">
            {oddRows.map((row, rIdx) => (
              <div key={rIdx} dir="ltr" className="grid grid-cols-5 gap-2.5">
                {row.items.map((ch, cIdx) => {
                  const picked = selectedOdd[rIdx] === cIdx;
                  const showAns = isPrint && settings.showAnswersInPrint && cIdx === row.oddIdx;
                  const isCorrect = cIdx === row.oddIdx;
                  return (
                    <button
                      key={cIdx}
                      type="button"
                      disabled={isPrint}
                      onClick={() => setSelectedOdd((prev) => ({ ...prev, [rIdx]: cIdx }))}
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
      </>
    );
  };

  const renderGroup2MazeMatch = () => {
    // Path of F -> F -> F connecting top-left to bottom-right
    const maze = [
      'F', 'F', 'G', 'H', 'I',
      'J', 'F', 'I', 'J', 'G',
      'H', 'F', 'F', 'F', 'I',
      'G', 'I', 'H', 'F', 'J',
      'J', 'G', 'I', 'F', 'F',
    ];
    const correctPath = new Set([0, 1, 6, 11, 12, 13, 18, 23, 24]);

    const pairs = [
      { upper: 'F', lower: 'h' },
      { upper: 'G', lower: 'j' },
      { upper: 'H', lower: 'f' },
      { upper: 'I', lower: 'g' },
      { upper: 'J', lower: 'i' },
    ];

    return (
      <>
        <div className="mt-3 rounded-2xl border-2 border-sky-200 bg-sky-50/50 p-4" dir="rtl">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-extrabold text-sky-900">
                1. متاهة الحروف: لوّن طريق حرف <span dir="ltr" className="font-en-display text-lg">F</span> لتصل السمكة إلى المنزل!
              </p>
              <p className="text-[11px] font-medium text-slate-500">
                ابدأ من السمكة واتبع حرف F فقط حتى تصل إلى المنزل.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <LetterIllustration letter="F" size={44} animated={!isPrint} />
              <span className="text-slate-400">←</span>
              <LetterIllustration letter="H" size={44} animated={!isPrint} />
            </div>
          </div>

          <div dir="ltr" className="mx-auto mt-3 grid max-w-[440px] grid-cols-5 gap-2">
            {maze.map((ch, idx) => {
              const selected = selectedMazeCells.includes(idx);
              const showAns = isPrint && settings.showAnswersInPrint && correctPath.has(idx);
              const isF = ch === 'F';
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={isPrint}
                  onClick={() =>
                    setSelectedMazeCells((prev) =>
                      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
                    )
                  }
                  className={`font-en-display flex h-16 items-center justify-center rounded-xl border-2 text-3xl font-bold transition-all ${
                    selected || showAns
                      ? isF
                        ? 'border-sky-600 bg-sky-500 text-white shadow-sm'
                        : 'border-rose-400 bg-rose-100 text-rose-700'
                      : 'border-slate-300 bg-white text-slate-800 hover:border-sky-400'
                  } ${isPrint ? '' : 'cursor-pointer'}`}
                >
                  {ch}
                </button>
              );
            })}
          </div>
        </div>

        {/* Matching Columns */}
        <div className="mt-4 flex-1 rounded-2xl border border-slate-200 bg-white p-5" dir="rtl">
          <p className="mb-2 text-sm font-extrabold text-slate-800">
            2. صِل بخط بين كل حرف كبير وحرفه الصغير:
          </p>
          <InteractiveMatchingColumns
            isPrint={isPrint}
            showAnswersInPrint={settings.showAnswersInPrint}
            resetSignal={matchReset}
            maxWidthClass="max-w-md"
            leftItems={pairs.map((p) => {
              const uInfo = LETTER_MAP[p.upper];
              return {
                id: p.upper,
                speakText: p.upper,
                speakWord: uInfo.word,
                color: uInfo.color,
                node: (
                  <span
                    className="font-en-display flex h-12 w-16 items-center justify-center rounded-xl border-2 text-3xl font-bold"
                    style={{ backgroundColor: uInfo.softBg, borderColor: uInfo.borderHex, color: uInfo.color }}
                  >
                    {p.upper}
                  </span>
                ),
              };
            })}
            rightItems={pairs.map((p) => {
              const rUpper = p.lower.toUpperCase();
              const rInfo = LETTER_MAP[rUpper];
              return {
                id: rUpper,
                speakText: rUpper,
                speakWord: rInfo.word,
                color: rInfo.color,
                node: (
                  <span className="font-en-display flex h-12 w-16 items-center justify-center rounded-xl border-2 border-slate-300 bg-slate-50 text-3xl font-bold text-slate-800">
                    {p.lower}
                  </span>
                ),
              };
            })}
          />
        </div>
      </>
    );
  };

  const renderGroup3Balloons = () => {
    const legend = [
      { l: 'K', color: '#0D9488', name: 'فيروزي' },
      { l: 'L', color: '#F59E0B', name: 'أصفر' },
      { l: 'M', color: '#9333EA', name: 'بنفسجي' },
      { l: 'N', color: '#16A34A', name: 'أخضر' },
      { l: 'O', color: '#EA580C', name: 'برتقالي' },
    ];
    const balloons = ['K', 'M', 'O', 'L', 'N', 'O', 'K', 'N', 'M', 'L', 'K', 'O'];

    return (
      <>
        <div className="mt-3 rounded-2xl border border-teal-200 bg-teal-50/50 p-4" dir="rtl">
          <p className="text-sm font-extrabold text-teal-900">
            1. لوّن البالونات السعيدة حسب الحرف المكتوب بداخلها:
          </p>
          <div dir="ltr" className="mt-2.5 grid grid-cols-5 gap-2">
            {legend.map((item) => (
              <button
                key={item.l}
                type="button"
                disabled={isPrint}
                onClick={() => setActiveBrush(item.color)}
                className={`flex items-center justify-center gap-2 rounded-xl border-2 bg-white px-2 py-2 ${
                  !isPrint && activeBrush === item.color ? 'border-slate-900 scale-105' : 'border-slate-200'
                } ${isPrint ? '' : 'cursor-pointer'}`}
              >
                <span className="h-5 w-5 rounded-full" style={{ backgroundColor: item.color }} />
                <span className="font-en-display text-lg font-bold">{item.l}</span>
                <span dir="rtl" className="text-[11px] font-bold text-slate-600">{item.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* 12 Illustrated Balloons Grid */}
        <div dir="ltr" className="mt-4 grid grid-cols-4 gap-4 rounded-2xl border-2 border-dashed border-teal-300 bg-white p-5">
          {balloons.map((ch, idx) => {
            const match = legend.find((x) => x.l === ch)!;
            const fill = isPrint
              ? settings.showAnswersInPrint
                ? match.color
                : '#FFFFFF'
              : coloredMap[`b3-${idx}`] || '#FFFFFF';
            const isWhite = fill === '#FFFFFF';
            return (
              <button
                key={idx}
                type="button"
                disabled={isPrint}
                onClick={() => setColoredMap((m) => ({ ...m, [`b3-${idx}`]: activeBrush }))}
                className={`flex flex-col items-center ${isPrint ? '' : 'hover:scale-105 transition-transform cursor-pointer'}`}
              >
                <div
                  className={`font-en-display flex h-[92px] w-[78px] items-center justify-center rounded-[50%_50%_46%_46%/55%_55%_45%_45%] border-[2.5px] border-slate-800 text-4xl font-bold shadow-sm ${
                    isWhite ? 'text-slate-800' : 'text-white'
                  }`}
                  style={{ backgroundColor: fill }}
                >
                  {ch}
                </div>
                <div className="h-5 w-[2px] bg-slate-500" />
              </button>
            );
          })}
        </div>

        {/* Before & After Exercise */}
        <div className="mt-4 flex-1 rounded-2xl border border-slate-200 bg-slate-50/80 p-4" dir="rtl">
          <p className="text-sm font-extrabold text-slate-800">
            2. اكتب الحرف الذي يأتي قبل وبعد كل حرف:
          </p>
          <div dir="ltr" className="mt-3 grid grid-cols-3 gap-4">
            {[
              { prev: 'K', mid: 'L', next: 'M' },
              { prev: 'L', mid: 'M', next: 'N' },
              { prev: 'M', mid: 'N', next: 'O' },
            ].map((row) => {
              const pKey = `g3-${row.mid}-prev`;
              const nKey = `g3-${row.mid}-next`;
              const pVal = neighborInputs[pKey] || '';
              const nVal = neighborInputs[nKey] || '';
              const pOk = pVal.toUpperCase() === row.prev;
              const nOk = nVal.toUpperCase() === row.next;
              return (
                <div key={row.mid} className="flex items-center justify-center gap-2 rounded-2xl border border-teal-200 bg-white p-3">
                  {isPrint ? (
                    <span className="font-en-display flex h-11 w-11 items-center justify-center rounded-lg border-2 border-dashed border-slate-400 text-2xl font-bold text-emerald-700">
                      {settings.showAnswersInPrint ? row.prev : ''}
                    </span>
                  ) : (
                    <input
                      type="text"
                      maxLength={1}
                      value={pVal}
                      onChange={(e) =>
                        setNeighborInputs((s) => ({ ...s, [pKey]: e.target.value.slice(-1).toUpperCase() }))
                      }
                      placeholder="?"
                      className={`font-en-display h-11 w-11 rounded-lg border-2 border-dashed text-center text-2xl font-bold uppercase outline-none focus:ring-2 focus:ring-teal-400 ${
                        pOk
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                          : pVal
                            ? 'border-rose-400 bg-rose-50 text-rose-700'
                            : 'border-slate-400 text-slate-900 placeholder:text-slate-300'
                      }`}
                    />
                  )}
                  <span className="font-en-display flex h-12 w-12 items-center justify-center rounded-xl bg-teal-600 text-3xl font-bold text-white">
                    {row.mid}
                  </span>
                  {isPrint ? (
                    <span className="font-en-display flex h-11 w-11 items-center justify-center rounded-lg border-2 border-dashed border-slate-400 text-2xl font-bold text-emerald-700">
                      {settings.showAnswersInPrint ? row.next : ''}
                    </span>
                  ) : (
                    <input
                      type="text"
                      maxLength={1}
                      value={nVal}
                      onChange={(e) =>
                        setNeighborInputs((s) => ({ ...s, [nKey]: e.target.value.slice(-1).toUpperCase() }))
                      }
                      placeholder="?"
                      className={`font-en-display h-11 w-11 rounded-lg border-2 border-dashed text-center text-2xl font-bold uppercase outline-none focus:ring-2 focus:ring-teal-400 ${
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
      </>
    );
  };

  const renderGroup4MazePictures = () => {
    const maze = [
      'P', 'Q', 'S', 'T', 'P',
      'P', 'P', 'R', 'Q', 'S',
      'S', 'P', 'P', 'P', 'R',
      'Q', 'T', 'R', 'P', 'T',
      'T', 'S', 'Q', 'P', 'P',
    ];
    const pathSet = new Set([0, 5, 6, 11, 12, 13, 18, 23, 24]);

    return (
      <>
        <div className="mt-3 rounded-2xl border-2 border-orange-200 bg-orange-50/50 p-4" dir="rtl">
          <div className="flex items-center justify-between">
            <p className="text-sm font-extrabold text-orange-900">
              1. ساعد البطريق في الوصول إلى القطار عبر تتبع حرف <span dir="ltr" className="font-en-display text-lg">P</span> فقط:
            </p>
            <div className="flex items-center gap-2">
              <LetterIllustration letter="P" size={44} />
              <span className="text-slate-400">←</span>
              <LetterIllustration letter="T" size={44} />
            </div>
          </div>

          <div dir="ltr" className="mx-auto mt-3 grid max-w-[440px] grid-cols-5 gap-2">
            {maze.map((ch, idx) => {
              const selected = selectedMazeCells.includes(idx);
              const showAns = isPrint && settings.showAnswersInPrint && pathSet.has(idx);
              const isP = ch === 'P';
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={isPrint}
                  onClick={() =>
                    setSelectedMazeCells((prev) =>
                      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
                    )
                  }
                  className={`font-en-display flex h-16 items-center justify-center rounded-xl border-2 text-3xl font-bold transition-all ${
                    selected || showAns
                      ? isP
                        ? 'border-orange-600 bg-orange-500 text-white'
                        : 'border-rose-400 bg-rose-100 text-rose-700'
                      : 'border-slate-300 bg-white text-slate-800 hover:border-orange-400'
                  } ${isPrint ? '' : 'cursor-pointer'}`}
                >
                  {ch}
                </button>
              );
            })}
          </div>
        </div>

        {/* Match Letter to Picture */}
        <div className="mt-4 flex-1 rounded-2xl border border-slate-200 bg-white p-4" dir="rtl">
          <p className="mb-2 text-sm font-extrabold text-slate-800">
            2. صِل الحرف بالصورة المناسبة:
          </p>
          <InteractiveMatchingColumns
            isPrint={isPrint}
            showAnswersInPrint={settings.showAnswersInPrint}
            resetSignal={matchReset}
            maxWidthClass="max-w-lg"
            leftItems={['P', 'Q', 'R', 'S', 'T'].map((ch) => {
              const lInfo = LETTER_MAP[ch];
              return {
                id: ch,
                speakText: ch,
                color: lInfo.color,
                node: (
                  <span
                    className="font-en-display flex h-12 w-16 items-center justify-center rounded-xl border-2 text-3xl font-bold"
                    style={{ backgroundColor: lInfo.softBg, borderColor: lInfo.borderHex, color: lInfo.color }}
                  >
                    {ch}
                  </span>
                ),
              };
            })}
            rightItems={['R', 'T', 'P', 'Q', 'S'].map((pic) => {
              const pInfo = LETTER_MAP[pic];
              return {
                id: pic,
                speakText: pInfo.word,
                color: pInfo.color,
                node: (
                  <div className="flex w-36 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1">
                    <LetterIllustration letter={pic} size={40} />
                    <span className="font-en-kid text-xs font-bold text-slate-700">{pInfo.word}</span>
                  </div>
                ),
              };
            })}
          />
        </div>
      </>
    );
  };

  const renderGroup5VowelsSort = () => {
    const lettersMix = ['A', 'B', 'E', 'F', 'I', 'L', 'O', 'T', 'U', 'Z'];
    const vowels = new Set(['A', 'E', 'I', 'O', 'U']);

    return (
      <>
        <div className="mt-3 rounded-2xl border-2 border-indigo-200 bg-indigo-50/50 p-4" dir="rtl">
          <p className="text-sm font-extrabold text-indigo-900">
            1. صنّف الحروف التالية إلى سلة الحروف المتحركة (Vowels) وسلة الحروف الساكنة (Consonants):
          </p>
          <p className="mt-1 text-xs font-medium text-slate-500">
            اكتب كل حرف داخل السلة المناسبة ثم راجع إجاباتك مع معلمتك.
          </p>

          <div dir="ltr" className="mt-3 grid grid-cols-5 gap-2.5">
            {lettersMix.map((ch) => {
              const info = LETTER_MAP[ch];
              const choice = sortChoice[ch];
              const isV = vowels.has(ch);
              return (
                <div key={ch} className="flex flex-col items-center gap-1.5 rounded-2xl border border-slate-200 bg-white p-2.5">
                  <span className="font-en-display text-3xl font-bold" style={{ color: info.color }}>
                    {ch}
                  </span>
                  {!isPrint ? (
                    <div className="flex w-full gap-1">
                      <button
                        type="button"
                        onClick={() => setSortChoice((s) => ({ ...s, [ch]: 'vowel' }))}
                        className={`flex-1 rounded-md py-1 text-[10px] font-bold cursor-pointer ${
                          choice === 'vowel'
                            ? isV
                              ? 'bg-emerald-500 text-white'
                              : 'bg-rose-500 text-white'
                            : 'bg-amber-50 text-amber-800 hover:bg-amber-100'
                        }`}
                      >
                        متحرك
                      </button>
                      <button
                        type="button"
                        onClick={() => setSortChoice((s) => ({ ...s, [ch]: 'consonant' }))}
                        className={`flex-1 rounded-md py-1 text-[10px] font-bold cursor-pointer ${
                          choice === 'consonant'
                            ? !isV
                              ? 'bg-emerald-500 text-white'
                              : 'bg-rose-500 text-white'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        ساكن
                      </button>
                    </div>
                  ) : (
                    <span className="text-[10px] text-slate-400">□ متحرك □ ساكن</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Two Large Sorting Baskets */}
        <div className="mt-4 grid flex-1 grid-cols-2 gap-4" dir="rtl">
          <div className="flex flex-col rounded-2xl border-2 border-dashed border-amber-400 bg-amber-50/60 p-4">
            <h3 className="text-center text-base font-extrabold text-amber-900">
              ★ سلة الحروف المتحركة (Vowels)
            </h3>
            <p className="mt-0.5 text-center text-[11px] font-semibold text-amber-700">
              (A · E · I · O · U)
            </p>
            <div dir="ltr" className="mt-3 flex flex-1 flex-wrap content-start justify-center gap-2 rounded-xl bg-white/85 p-3">
              {lettersMix
                .filter((ch) => (isPrint ? settings.showAnswersInPrint && vowels.has(ch) : sortChoice[ch] === 'vowel'))
                .map((ch) => (
                  <span
                    key={ch}
                    className="font-en-display flex h-12 w-12 items-center justify-center rounded-xl border-2 border-amber-300 bg-amber-100 text-2xl font-bold text-amber-900"
                  >
                    {ch}
                  </span>
                ))}
            </div>
          </div>

          <div className="flex flex-col rounded-2xl border-2 border-dashed border-indigo-400 bg-indigo-50/60 p-4">
            <h3 className="text-center text-base font-extrabold text-indigo-900">
              سلة الحروف الساكنة (Consonants)
            </h3>
            <p className="mt-0.5 text-center text-[11px] font-semibold text-indigo-700">
              (باقي الحروف)
            </p>
            <div dir="ltr" className="mt-3 flex flex-1 flex-wrap content-start justify-center gap-2 rounded-xl bg-white/85 p-3">
              {lettersMix
                .filter((ch) => (isPrint ? settings.showAnswersInPrint && !vowels.has(ch) : sortChoice[ch] === 'consonant'))
                .map((ch) => (
                  <span
                    key={ch}
                    className="font-en-display flex h-12 w-12 items-center justify-center rounded-xl border-2 border-indigo-300 bg-indigo-100 text-2xl font-bold text-indigo-900"
                  >
                    {ch}
                  </span>
                ))}
            </div>
          </div>
        </div>
      </>
    );
  };

  return (
    <div
      className="a4-sheet flex flex-col px-7 py-6 print-page-break"
      style={{ backgroundColor: config.bg }}
    >
      <div
        className="flex h-full flex-col rounded-[26px] border-2 bg-white px-6 py-5 shadow-sm"
        style={{ borderColor: config.border }}
      >
        <div className="flex items-start justify-between border-b border-slate-200 pb-3">
          <div className="text-right" dir="rtl">
            <p className="text-xs font-bold" style={{ color: config.color }}>
              صفحة {pageNumber} · أنشطة تفاعلية وتلوين
            </p>
            <h2 className="mt-0.5 text-2xl font-extrabold text-slate-900">{config.title}</h2>
          </div>
          <div className="flex flex-col items-end gap-1.5">
            <span dir="ltr" className="font-en-display text-lg font-bold" style={{ color: config.color }}>
              {config.en}
            </span>
            {!isPrint && (
              <button
                type="button"
                onClick={resetAll}
                className="no-print flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                <span>إعادة</span>
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-1 flex-col">
          {groupId === 1 && renderGroup1ColorByLetter()}
          {groupId === 2 && renderGroup2MazeMatch()}
          {groupId === 3 && renderGroup3Balloons()}
          {groupId === 4 && renderGroup4MazePictures()}
          {groupId === 5 && renderGroup5VowelsSort()}
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2 text-[11px] font-semibold text-slate-400">
          <span dir="ltr" className="font-en-kid">{config.en}</span>
          <span>صفحة {pageNumber} من {totalPages}</span>
        </div>
      </div>
    </div>
  );
};

/* -------------------- FULL A–Z HOLLOW BUBBLE COLORING POSTER -------------------- */
export const AlphabetColoringPosterPage: React.FC<{
  pageNumber: number;
  totalPages: number;
  settings: BookSettings;
  isPrint?: boolean;
}> = ({ pageNumber, totalPages, isPrint = false }) => {
  const palette = ['#E11D48', '#2563EB', '#F59E0B', '#10B981', '#8B5CF6', '#EC4899', '#0EA5E9', '#EA580C'];
  const [brush, setBrush] = useState<string>(palette[0]);
  const [fills, setFills] = useState<Record<string, string>>({});

  return (
    <div className="a4-sheet flex flex-col bg-[#F8FAFC] px-7 py-6 print-page-break">
      <div className="flex h-full flex-col rounded-[26px] border-2 border-slate-300 bg-white px-6 py-5 shadow-sm">
        <div className="flex items-start justify-between border-b border-slate-200 pb-3">
          <div className="text-right" dir="rtl">
            <p className="text-xs font-bold text-rose-600">صفحة {pageNumber} · بوستر التلوين الشامل</p>
            <h2 className="mt-0.5 text-2xl font-extrabold text-slate-900">
              لوّن جميع الحروف الإنجليزية (A – Z)
            </h2>
            <p className="mt-0.5 text-xs font-medium text-slate-500">
              لوّن كل حرف بألوانك الخشبية المفضّلة وعلّق اللوحة في غرفتك!
            </p>
          </div>
          <span dir="ltr" className="font-en-display text-2xl font-bold text-slate-800">
            Color A – Z
          </span>
        </div>

        {/* Palette Row */}
        {!isPrint && (
          <div className="no-print mt-3 flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-2">
            <div className="flex items-center gap-2">
              <Palette className="h-4 w-4 text-slate-600" />
              <span className="text-xs font-bold text-slate-700">علبة الألوان:</span>
              {palette.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setBrush(c)}
                  className={`h-6 w-6 rounded-full border-2 cursor-pointer transition-transform ${
                    brush === c ? 'scale-115 border-slate-900' : 'border-white shadow-sm'
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => setFills({})}
              className="text-xs font-bold text-slate-500 hover:text-slate-900 cursor-pointer"
            >
              مسح التلوين
            </button>
          </div>
        )}

        {/* 26 Hollow Bubble Letters Grid */}
        <div dir="ltr" className="mt-4 grid flex-1 grid-cols-5 gap-2.5">
          {ALPHABET.map((item) => {
            const bg = isPrint ? '#FFFFFF' : fills[item.upper] || '#FFFFFF';
            return (
              <button
                key={item.upper}
                type="button"
                disabled={isPrint}
                onClick={() => setFills((prev) => ({ ...prev, [item.upper]: brush }))}
                className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-white p-1.5 ${
                  isPrint ? '' : 'hover:border-slate-500 cursor-pointer'
                }`}
              >
                <svg viewBox="0 0 110 80" className="h-[68px] w-full overflow-visible">
                  <text
                    x="55"
                    y="62"
                    textAnchor="middle"
                    fontFamily="Fredoka, Nunito, sans-serif"
                    fontSize="64"
                    fontWeight="700"
                    fill={bg}
                    stroke="#0F172A"
                    strokeWidth="3.2"
                    strokeLinejoin="round"
                  >
                    {item.upper}{item.lower}
                  </text>
                </svg>
                <span className="font-en-kid text-[10px] font-bold text-slate-500">
                  {item.word}
                </span>
              </button>
            );
          })}

          <div
            dir="rtl"
            className="col-span-4 flex items-center justify-center rounded-2xl border-2 border-dashed border-amber-300 bg-amber-50/60 px-6 text-center"
          >
            <p className="text-sm font-extrabold text-amber-900">
              رائع! يمكنك تعليق هذه الصفحة الملوّنة في غرفتك لتتذكّر الحروف الإنجليزية كل يوم!
            </p>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2 text-[11px] font-semibold text-slate-400">
          <span dir="ltr" className="font-en-kid">Alphabet Coloring Poster · A–Z</span>
          <span>صفحة {pageNumber} من {totalPages}</span>
        </div>
      </div>
    </div>
  );
};
