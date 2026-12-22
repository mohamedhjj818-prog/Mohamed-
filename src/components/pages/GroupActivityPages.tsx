import React, { useState } from 'react';
import { CheckCircle2, RotateCcw } from 'lucide-react';
import { BOOK_IMAGES, LETTER_MAP } from '../../data/alphabet';
import { LetterIllustration } from '../LetterIllustration';
import type { BookSettings } from './CoverPage';

interface GroupActivityProps {
  groupId: 1 | 2 | 3 | 4 | 5;
  pageNumber: number;
  totalPages?: number;
  settings: BookSettings;
  isPrint?: boolean;
}

interface SlotInputProps {
  expected: string;
  value: string;
  onChange: (val: string) => void;
  isPrint?: boolean;
  showAnswer?: boolean;
  className?: string;
}

const SlotInput: React.FC<SlotInputProps> = ({
  expected,
  value,
  onChange,
  isPrint,
  showAnswer,
  className = '',
}) => {
  const isCorrect = value.trim().toUpperCase() === expected.toUpperCase();
  const isWrong = value.trim().length > 0 && !isCorrect;

  if (isPrint) {
    return (
      <div
        className={`font-en-display flex items-center justify-center rounded-xl border-2 border-dashed border-slate-500 bg-white/95 font-bold ${
          showAnswer ? 'text-emerald-700 border-emerald-500' : 'text-transparent'
        } ${className}`}
      >
        {showAnswer ? expected : ''}
      </div>
    );
  }

  return (
    <input
      type="text"
      maxLength={1}
      value={value}
      onChange={(e) => onChange(e.target.value.slice(-1))}
      aria-label={`Enter letter ${expected}`}
      placeholder="?"
      className={`font-en-display text-center font-bold uppercase shadow-sm outline-none transition-all focus:ring-2 focus:ring-sky-400 ${
        isCorrect
          ? 'border-2 border-emerald-500 bg-emerald-50 text-emerald-700'
          : isWrong
          ? 'border-2 border-rose-400 bg-rose-50 text-rose-700'
          : 'border-2 border-dashed border-slate-500 bg-white/95 text-slate-900 placeholder:text-slate-300'
      } ${className}`}
    />
  );
};

export const GroupActivityPage: React.FC<GroupActivityProps> = ({
  groupId,
  pageNumber,
  totalPages = 69,
  settings,
  isPrint = false,
}) => {
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const setVal = (key: string, val: string) =>
    setInputs((prev) => ({ ...prev, [key]: val }));
  const resetAll = () => setInputs({});

  const headerConfig = {
    1: {
      title: 'نشاط المجموعة الأولى: قطار الحروف (A – E)',
      enTitle: 'Alphabet Train · A – E',
      color: '#E11D48',
      bg: '#FFF1F2',
      border: '#FDA4AF',
      subtitle: 'اكتب الحروف الناقصة داخل عربات القطار بالترتيب الصحيح، ثم وصّل كل حرف كبير بحرفه الصغير.',
    },
    2: {
      title: 'نشاط المجموعة الثانية: طائرة الحروف (F – J)',
      enTitle: 'Sky Airplane · F – J',
      color: '#0284C7',
      bg: '#F0F9FF',
      border: '#7DD3FC',
      subtitle: 'تطير الطائرة بين السحاب! أكمل الحروف الناقصة في الغيوم، ثم اكتب الحرف الأول لكل صورة.',
    },
    3: {
      title: 'نشاط المجموعة الثالثة: سمكة الحروف (K – O)',
      enTitle: 'Ocean Fish · K – O',
      color: '#0D9488',
      bg: '#F0FDFA',
      border: '#5EEAD4',
      subtitle: 'تسبح الأسماك مع فقاعات الحروف! اكتب الحروف الناقصة داخل الفقاعات ثم رتّب الحروف الصغيرة.',
    },
    4: {
      title: 'نشاط المجموعة الرابعة: صاروخ وقطار الحروف (P – T)',
      enTitle: 'Rocket Stars · P – T',
      color: '#EA580C',
      bg: '#FFF7ED',
      border: '#FDBA74',
      subtitle: 'انطلق مع الصاروخ! أكمل الحروف الناقصة في نجوم الفضاء ثم أعد ترتيب الحروف داخل العربات.',
    },
    5: {
      title: 'نشاط المجموعة الخامسة: حديقة الحروف الأخيرة (U – Z)',
      enTitle: 'Final Letters · U – Z',
      color: '#4F46E5',
      bg: '#EEF2FF',
      border: '#A5B4FC',
      subtitle: 'مبارك وصولك إلى آخر مجموعة! أكمل السلسلة U–Z ثم ميّز الحروف المتحركة والساكنة.',
    },
  }[groupId];

  const renderGroup1Train = () => {
    const seq = ['A', 'B', 'C', 'D', 'E'];
    const blanks = [1, 3];
    const carriageLefts = ['22.6%', '37.2%', '51.9%', '66.6%', '81.3%'];

    return (
      <>
        {/* 3D Wooden Train Scene with overlaid carriage slots */}
        <div className="relative mt-3 overflow-hidden rounded-2xl border-2 border-rose-200 bg-sky-100 shadow-sm">
          <img
            src={BOOK_IMAGES.train}
            alt="3D wooden toy steam train with five empty carriages"
            referrerPolicy="no-referrer"
            className="block h-[270px] w-full object-cover object-center"
          />
          {seq.map((ch, idx) => {
            const isBlank = blanks.includes(idx);
            return (
              <div
                key={ch}
                dir="ltr"
                style={{ left: carriageLefts[idx], top: '49%', width: '12.2%' }}
                className="absolute flex -translate-y-1/2 items-center justify-center"
              >
                {isBlank ? (
                  <SlotInput
                    expected={ch}
                    value={inputs[`t1-${ch}`] || ''}
                    onChange={(v) => setVal(`t1-${ch}`, v)}
                    isPrint={isPrint}
                    showAnswer={settings.showAnswersInPrint}
                    className="h-12 w-12 rounded-xl text-2xl"
                  />
                ) : (
                  <div className="font-en-display letter-3d flex h-12 w-12 items-center justify-center rounded-xl border-2 border-white bg-white/90 text-3xl font-bold text-slate-900 shadow-sm">
                    {ch}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Exercise 2: Scrambled Train Order */}
        <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
          <div className="flex items-center justify-between" dir="rtl">
            <p className="text-sm font-extrabold text-slate-800">
              2. رتّب الحروف المبعثرة بالترتيب الصحيح (من A إلى E):
            </p>
            <div dir="ltr" className="font-en-display flex gap-2 text-lg font-bold text-rose-600">
              {['C', 'E', 'A', 'D', 'B'].map((l) => (
                <span key={l} className="rounded-lg border border-rose-200 bg-white px-2.5 py-0.5">
                  {l}
                </span>
              ))}
            </div>
          </div>
          <div dir="ltr" className="mt-3 grid grid-cols-5 gap-3">
            {seq.map((ch) => (
              <div key={ch} className="flex flex-col items-center gap-1">
                <SlotInput
                  expected={ch}
                  value={inputs[`s1-${ch}`] || ''}
                  onChange={(v) => setVal(`s1-${ch}`, v)}
                  isPrint={isPrint}
                  showAnswer={settings.showAnswersInPrint}
                  className="h-14 w-full rounded-xl text-3xl"
                />
                <span className="font-en-kid text-[10px] font-bold text-slate-400">
                  #{seq.indexOf(ch) + 1}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Exercise 3: Uppercase to Lowercase Matching with 3D illustrations */}
        <div className="mt-4 flex-1 rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-sm font-extrabold text-slate-800" dir="rtl">
            3. اكتب الحرف الصغير مقابل كل حرف كبير وانطق الكلمة:
          </p>
          <div dir="ltr" className="mt-3 grid grid-cols-5 gap-3">
            {seq.map((ch) => {
              const info = LETTER_MAP[ch];
              return (
                <div
                  key={ch}
                  className="flex flex-col items-center gap-2 rounded-2xl border p-3"
                  style={{ backgroundColor: info.softBg, borderColor: info.borderHex }}
                >
                  <LetterIllustration letter={ch} size={56} animated={!isPrint} />
                  <div className="flex items-center gap-2">
                    <span className="font-en-display text-3xl font-bold" style={{ color: info.color }}>
                      {ch}
                    </span>
                    <SlotInput
                      expected={info.lower}
                      value={inputs[`m1-${ch}`] || ''}
                      onChange={(v) => setVal(`m1-${ch}`, v.toLowerCase())}
                      isPrint={isPrint}
                      showAnswer={settings.showAnswersInPrint}
                      className="h-10 w-10 rounded-lg text-2xl lowercase"
                    />
                  </div>
                  <p className="font-en-kid text-xs font-bold text-slate-600">{info.word}</p>
                </div>
              );
            })}
          </div>
        </div>
      </>
    );
  };

  const renderGroup2Airplane = () => {
    const seq = ['F', 'G', 'H', 'I', 'J'];
    const blanks = [1, 3, 4];
    const cloudSpots = [
      { left: '8%', top: '12%' },
      { left: '29%', top: '65%' },
      { left: '47%', top: '10%' },
      { left: '72%', top: '20%' },
      { left: '77%', top: '68%' },
    ];

    return (
      <>
        {/* 3D Airplane Sky Scene */}
        <div className="relative mt-3 overflow-hidden rounded-2xl border-2 border-sky-200 bg-sky-100 shadow-sm">
          <img
            src={BOOK_IMAGES.airplane}
            alt="3D smiling toy airplane flying through fluffy white clouds"
            referrerPolicy="no-referrer"
            className="block h-[270px] w-full object-cover object-center"
          />
          {seq.map((ch, idx) => {
            const isBlank = blanks.includes(idx);
            return (
              <div
                key={ch}
                dir="ltr"
                style={{ left: cloudSpots[idx].left, top: cloudSpots[idx].top }}
                className="absolute flex flex-col items-center"
              >
                <div className="flex items-center justify-center rounded-full border-2 border-sky-200 bg-white/95 p-1.5 shadow-md">
                  {isBlank ? (
                    <SlotInput
                      expected={ch}
                      value={inputs[`a2-${ch}`] || ''}
                      onChange={(v) => setVal(`a2-${ch}`, v)}
                      isPrint={isPrint}
                      showAnswer={settings.showAnswersInPrint}
                      className="h-12 w-12 rounded-full text-2xl"
                    />
                  ) : (
                    <div className="font-en-display flex h-12 w-12 items-center justify-center rounded-full bg-sky-50 text-3xl font-bold text-sky-700">
                      {ch}
                    </div>
                  )}
                </div>
                <span className="mt-1 rounded-full bg-white/85 px-2 text-[10px] font-bold text-sky-800 shadow-sm">
                  {idx + 1}
                </span>
              </div>
            );
          })}
        </div>

        {/* Exercise 2: Beginning Sound Picture Match */}
        <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-sm font-extrabold text-slate-800" dir="rtl">
            2. انظر إلى الصورة ثم اكتب الحرف الأول الذي تبدأ به الكلمة:
          </p>
          <div dir="ltr" className="mt-3 grid grid-cols-5 gap-3">
            {['H', 'F', 'J', 'G', 'I'].map((ch) => {
              const info = LETTER_MAP[ch];
              return (
                <div
                  key={ch}
                  className="flex flex-col items-center gap-2 rounded-2xl border p-3"
                  style={{ backgroundColor: info.softBg, borderColor: info.borderHex }}
                >
                  <LetterIllustration letter={ch} size={62} animated={!isPrint} />
                  <p className="font-en-kid text-xs font-extrabold text-slate-700">
                    __{info.word.slice(1)}
                  </p>
                  <SlotInput
                    expected={ch}
                    value={inputs[`b2-${ch}`] || ''}
                    onChange={(v) => setVal(`b2-${ch}`, v)}
                    isPrint={isPrint}
                    showAnswer={settings.showAnswersInPrint}
                    className="h-11 w-12 rounded-xl text-2xl"
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* Exercise 3: Write the Airplane Sequence Lowercase */}
        <div className="mt-4 flex-1 rounded-2xl border border-sky-200 bg-sky-50/70 p-4">
          <p className="text-sm font-extrabold text-sky-900" dir="rtl">
            3. اكتب الحروف الصغيرة من (f إلى j) داخل نوافذ الطائرة:
          </p>
          <div dir="ltr" className="mt-4 flex items-center justify-center gap-3">
            {seq.map((ch) => {
              const info = LETTER_MAP[ch];
              return (
                <div key={ch} className="flex flex-col items-center gap-1.5">
                  <div className="font-en-display flex h-20 w-24 items-center justify-center rounded-t-[28px] rounded-b-xl border-2 border-sky-300 bg-white shadow-sm">
                    <SlotInput
                      expected={info.lower}
                      value={inputs[`l2-${ch}`] || ''}
                      onChange={(v) => setVal(`l2-${ch}`, v.toLowerCase())}
                      isPrint={isPrint}
                      showAnswer={settings.showAnswersInPrint}
                      className="h-14 w-16 rounded-xl text-3xl lowercase"
                    />
                  </div>
                  <span className="font-en-kid text-xs font-bold text-sky-700">{ch}</span>
                </div>
              );
            })}
          </div>
        </div>
      </>
    );
  };

  const renderGroup3Fish = () => {
    const seq = ['K', 'L', 'M', 'N', 'O'];
    const blanks = [1, 3];
    const fishCenters = ['17%', '34%', '50.5%', '67.5%', '84.5%'];

    return (
      <>
        {/* 3D Fish Reef Scene with Bubble Letter Slots */}
        <div className="relative mt-3 overflow-hidden rounded-2xl border-2 border-teal-200 bg-cyan-100 shadow-sm">
          <img
            src={BOOK_IMAGES.fish}
            alt="Five cute smiling colorful 3D tropical fish swimming underwater with bubbles"
            referrerPolicy="no-referrer"
            className="block h-[290px] w-full object-cover object-center"
          />
          {seq.map((ch, idx) => {
            const isBlank = blanks.includes(idx);
            return (
              <div
                key={ch}
                dir="ltr"
                style={{ left: fishCenters[idx], top: '12%' }}
                className={`absolute -translate-x-1/2 ${isPrint ? '' : 'animate-swim-bubble'}`}
              >
                <div className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-white/90 bg-white/82 shadow-md backdrop-blur-xs">
                  {isBlank ? (
                    <SlotInput
                      expected={ch}
                      value={inputs[`f3-${ch}`] || ''}
                      onChange={(v) => setVal(`f3-${ch}`, v)}
                      isPrint={isPrint}
                      showAnswer={settings.showAnswersInPrint}
                      className="h-12 w-12 rounded-full text-2xl"
                    />
                  ) : (
                    <span className="font-en-display text-3xl font-bold text-teal-700">
                      {ch}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Exercise 2: Fill the missing neighbor letters */}
        <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-sm font-extrabold text-slate-800" dir="rtl">
            2. ما هو الحرف الذي يأتي بعد كل حرف؟
          </p>
          <div dir="ltr" className="mt-3 grid grid-cols-4 gap-3">
            {[
              { given: 'K', next: 'L' },
              { given: 'L', next: 'M' },
              { given: 'M', next: 'N' },
              { given: 'N', next: 'O' },
            ].map((pair) => (
              <div
                key={pair.given}
                className="flex items-center justify-center gap-2 rounded-2xl border border-teal-200 bg-teal-50/60 p-3"
              >
                <span className="font-en-display text-3xl font-bold text-teal-800">
                  {pair.given}
                </span>
                <span className="text-xl text-teal-400">→</span>
                <SlotInput
                  expected={pair.next}
                  value={inputs[`n3-${pair.given}`] || ''}
                  onChange={(v) => setVal(`n3-${pair.given}`, v)}
                  isPrint={isPrint}
                  showAnswer={settings.showAnswersInPrint}
                  className="h-12 w-12 rounded-xl text-2xl"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Exercise 3: Color & Write lowercase words */}
        <div className="mt-4 flex-1 rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
          <p className="text-sm font-extrabold text-slate-800" dir="rtl">
            3. اكتب الحرف الصغير لكل صورة ثم اقرأ الكلمة بصوت عالٍ:
          </p>
          <div dir="ltr" className="mt-3 grid grid-cols-5 gap-3">
            {seq.map((ch) => {
              const info = LETTER_MAP[ch];
              return (
                <div key={ch} className="flex flex-col items-center gap-2 rounded-2xl border border-slate-200 bg-white p-3">
                  <LetterIllustration letter={ch} size={56} animated={!isPrint} />
                  <SlotInput
                    expected={info.lower}
                    value={inputs[`w3-${ch}`] || ''}
                    onChange={(v) => setVal(`w3-${ch}`, v.toLowerCase())}
                    isPrint={isPrint}
                    showAnswer={settings.showAnswersInPrint}
                    className="h-11 w-12 rounded-xl text-2xl lowercase"
                  />
                  <p className="font-en-kid text-xs font-bold text-slate-600">{info.word}</p>
                </div>
              );
            })}
          </div>
        </div>
      </>
    );
  };

  const renderGroup4Rocket = () => {
    const seq = ['P', 'Q', 'R', 'S', 'T'];
    const starPositions = [
      { left: '8%', top: '20%' },
      { left: '12%', top: '66%' },
      { left: '46%', top: '8%' },
      { left: '78%', top: '22%' },
      { left: '78%', top: '66%' },
    ];
    const blanks = [1, 2, 4];

    return (
      <>
        <div className="relative mt-3 overflow-hidden rounded-2xl border-2 border-orange-200 bg-indigo-100 shadow-sm">
          <img
            src={BOOK_IMAGES.rocket}
            alt="Cute 3D toy rocket flying among golden stars and soft clouds"
            referrerPolicy="no-referrer"
            className="block h-[270px] w-full object-cover object-center"
          />
          {seq.map((ch, idx) => {
            const isBlank = blanks.includes(idx);
            return (
              <div
                key={ch}
                dir="ltr"
                style={{ left: starPositions[idx].left, top: starPositions[idx].top }}
                className="absolute flex flex-col items-center rounded-2xl border-2 border-amber-300 bg-white/94 p-2 shadow-md"
              >
                {isBlank ? (
                  <SlotInput
                    expected={ch}
                    value={inputs[`r4-${ch}`] || ''}
                    onChange={(v) => setVal(`r4-${ch}`, v)}
                    isPrint={isPrint}
                    showAnswer={settings.showAnswersInPrint}
                    className="h-12 w-12 rounded-xl text-2xl"
                  />
                ) : (
                  <span className="font-en-display flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-3xl font-bold text-orange-600">
                    {ch}
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {/* Mini SVG Train Ordering for P-T */}
        <div className="mt-4 rounded-2xl border border-orange-200 bg-orange-50/60 p-4">
          <p className="text-sm font-extrabold text-orange-900" dir="rtl">
            2. رتّب الحروف المبعثرة داخل عربات القطار الصغير (T · P · S · R · Q):
          </p>
          <div dir="ltr" className="mt-3 flex items-end justify-center gap-2">
            {/* Cute compact train engine */}
            <div className="flex h-16 w-16 items-center justify-center rounded-t-2xl rounded-b-lg bg-orange-600 text-white shadow-sm">
              <LetterIllustration letter="T" size={48} />
            </div>
            {seq.map((ch) => (
              <div key={ch} className="flex flex-col items-center">
                <div className="flex h-16 w-20 items-center justify-center rounded-xl border-2 border-orange-300 bg-white shadow-sm">
                  <SlotInput
                    expected={ch}
                    value={inputs[`tr4-${ch}`] || ''}
                    onChange={(v) => setVal(`tr4-${ch}`, v)}
                    isPrint={isPrint}
                    showAnswer={settings.showAnswersInPrint}
                    className="h-12 w-14 rounded-lg text-2xl"
                  />
                </div>
                <div className="mt-1 flex gap-6">
                  <span className="h-3 w-3 rounded-full bg-slate-700" />
                  <span className="h-3 w-3 rounded-full bg-slate-700" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Match Uppercase + Illustration */}
        <div className="mt-4 flex-1 rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-sm font-extrabold text-slate-800" dir="rtl">
            3. اكتب الحرف الأول والصغير لكل صورة من المجموعة الرابعة:
          </p>
          <div dir="ltr" className="mt-3 grid grid-cols-5 gap-3">
            {seq.map((ch) => {
              const info = LETTER_MAP[ch];
              return (
                <div key={ch} className="flex flex-col items-center gap-1.5 rounded-2xl border border-slate-200 bg-slate-50/70 p-2.5">
                  <LetterIllustration letter={ch} size={52} animated={!isPrint} />
                  <div className="flex items-center gap-1">
                    <span className="font-en-display text-2xl font-bold" style={{ color: info.color }}>{ch}</span>
                    <SlotInput
                      expected={info.lower}
                      value={inputs[`m4-${ch}`] || ''}
                      onChange={(v) => setVal(`m4-${ch}`, v.toLowerCase())}
                      isPrint={isPrint}
                      showAnswer={settings.showAnswersInPrint}
                      className="h-9 w-9 rounded-lg text-xl lowercase"
                    />
                  </div>
                  <p className="font-en-kid text-[11px] font-bold text-slate-600">{info.word}</p>
                </div>
              );
            })}
          </div>
        </div>
      </>
    );
  };

  const renderGroup5Final = () => {
    const seq = ['U', 'V', 'W', 'X', 'Y', 'Z'];
    const blanks = [1, 3, 4];

    return (
      <>
        {/* Split mini banner with Fish + Airplane + Rocket */}
        <div className="mt-3 grid grid-cols-3 gap-3">
          <div className="relative overflow-hidden rounded-2xl border border-indigo-200 bg-indigo-50 p-3 text-center">
            <LetterIllustration letter="U" size={56} className="mx-auto" animated={!isPrint} />
            <p className="font-en-display mt-1 text-xl font-bold text-indigo-700">U u · Umbrella</p>
          </div>
          <div className="relative overflow-hidden rounded-2xl border border-sky-200 bg-sky-50 p-3 text-center">
            <LetterIllustration letter="W" size={56} className="mx-auto" animated={!isPrint} />
            <p className="font-en-display mt-1 text-xl font-bold text-sky-700">W w · Whale</p>
          </div>
          <div className="relative overflow-hidden rounded-2xl border border-slate-300 bg-slate-50 p-3 text-center">
            <LetterIllustration letter="Z" size={56} className="mx-auto" animated={!isPrint} />
            <p className="font-en-display mt-1 text-xl font-bold text-slate-800">Z z · Zebra</p>
          </div>
        </div>

        {/* Exercise 1: Final Alphabet Train U-Z */}
        <div className="mt-4 rounded-2xl border-2 border-indigo-200 bg-indigo-50/50 p-4">
          <p className="text-sm font-extrabold text-indigo-900" dir="rtl">
            1. أكمل آخر عربات القطار بالحروف الناقصة من U إلى Z:
          </p>
          <div dir="ltr" className="mt-4 grid grid-cols-6 gap-2.5">
            {seq.map((ch, idx) => {
              const info = LETTER_MAP[ch];
              const isBlank = blanks.includes(idx);
              return (
                <div key={ch} className="flex flex-col items-center">
                  <div className="flex h-20 w-full items-center justify-center rounded-2xl border-2 bg-white shadow-sm" style={{ borderColor: info.borderHex }}>
                    {isBlank ? (
                      <SlotInput
                        expected={ch}
                        value={inputs[`u5-${ch}`] || ''}
                        onChange={(v) => setVal(`u5-${ch}`, v)}
                        isPrint={isPrint}
                        showAnswer={settings.showAnswersInPrint}
                        className="h-14 w-14 rounded-xl text-3xl"
                      />
                    ) : (
                      <span className="font-en-display text-4xl font-bold" style={{ color: info.color }}>
                        {ch}
                      </span>
                    )}
                  </div>
                  <div className="mt-1.5 flex gap-6">
                    <span className="h-3 w-3 rounded-full bg-slate-700" />
                    <span className="h-3 w-3 rounded-full bg-slate-700" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Exercise 2: Write lowercase & trace U-Z */}
        <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-sm font-extrabold text-slate-800" dir="rtl">
            2. اكتب الحرف الصغير مقابل الحرف الكبير:
          </p>
          <div dir="ltr" className="mt-3 grid grid-cols-6 gap-2.5">
            {seq.map((ch) => {
              const info = LETTER_MAP[ch];
              return (
                <div key={ch} className="flex flex-col items-center gap-2 rounded-2xl border p-2.5" style={{ backgroundColor: info.softBg, borderColor: info.borderHex }}>
                  <span className="font-en-display text-3xl font-bold" style={{ color: info.color }}>{ch}</span>
                  <SlotInput
                    expected={info.lower}
                    value={inputs[`l5-${ch}`] || ''}
                    onChange={(v) => setVal(`l5-${ch}`, v.toLowerCase())}
                    isPrint={isPrint}
                    showAnswer={settings.showAnswersInPrint}
                    className="h-10 w-10 rounded-lg text-2xl lowercase"
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* Exercise 3: Vowels Treasure Box */}
        <div className="mt-4 flex-1 rounded-2xl border-2 border-dashed border-amber-300 bg-amber-50/60 p-4">
          <p className="text-sm font-extrabold text-amber-900" dir="rtl">
            3. كنز الحروف المتحركة (Vowels): اكتب الحروف الخمسة المتحركة بالترتيب داخل النجوم!
          </p>
          <div dir="ltr" className="mt-4 grid grid-cols-5 gap-3">
            {['A', 'E', 'I', 'O', 'U'].map((v, i) => (
              <div key={v} className="flex flex-col items-center gap-1 rounded-2xl border-2 border-amber-300 bg-white p-3 shadow-sm">
                <span className="text-sm text-amber-500">★</span>
                <SlotInput
                  expected={v}
                  value={inputs[`v5-${v}`] || ''}
                  onChange={(val) => setVal(`v5-${v}`, val)}
                  isPrint={isPrint}
                  showAnswer={settings.showAnswersInPrint}
                  className="h-14 w-14 rounded-xl text-3xl"
                />
                <span className="font-en-kid text-[10px] font-bold text-amber-700">Vowel #{i + 1}</span>
              </div>
            ))}
          </div>
        </div>
      </>
    );
  };

  return (
    <div
      className="a4-sheet flex flex-col px-7 py-6 print-page-break"
      style={{ backgroundColor: headerConfig.bg }}
    >
      <div
        className="flex h-full flex-col rounded-[26px] border-2 bg-white px-6 py-5 shadow-sm"
        style={{ borderColor: headerConfig.border }}
      >
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-200 pb-3">
          <div className="text-right" dir="rtl">
            <p className="text-xs font-bold" style={{ color: headerConfig.color }}>
              صفحة {pageNumber} · مراجعة ونشاط تفاعلي
            </p>
            <h2 className="mt-0.5 text-2xl font-extrabold text-slate-900">
              {headerConfig.title}
            </h2>
            <p className="mt-1 text-xs font-medium text-slate-500">
              {headerConfig.subtitle}
            </p>
          </div>
          <div className="flex flex-col items-end gap-1.5">
            <span dir="ltr" className="font-en-display text-xl font-bold" style={{ color: headerConfig.color }}>
              {headerConfig.enTitle}
            </span>
            {!isPrint && (
              <button
                type="button"
                onClick={resetAll}
                className="no-print flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                <span>مسح الإجابات</span>
              </button>
            )}
          </div>
        </div>

        {/* Dynamic Activity Body */}
        <div className="flex flex-1 flex-col">
          {groupId === 1 && renderGroup1Train()}
          {groupId === 2 && renderGroup2Airplane()}
          {groupId === 3 && renderGroup3Fish()}
          {groupId === 4 && renderGroup4Rocket()}
          {groupId === 5 && renderGroup5Final()}
        </div>

        {/* Encouragement Bar */}
        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2 text-[11px] font-semibold text-slate-500">
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
            أحسنت يا بطل! استمر في الممارسة لتتقن كل الحروف.
          </span>
          <span>صفحة {pageNumber} من {totalPages}</span>
        </div>
      </div>
    </div>
  );
};
