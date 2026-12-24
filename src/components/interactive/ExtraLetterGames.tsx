import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  RotateCcw,
  Sparkles,
  TrainFront,
  Trophy,
  Volume2,
} from 'lucide-react';
import { ALPHABET, type LetterData } from '../../data/alphabet';
import { LetterIllustration } from '../LetterIllustration';
import {
  formatLetterSpeech,
  playFanfare,
  playPop,
  playSuccess,
  playTryAgain,
  speakEnglish,
} from '../../utils/interactiveAudio';

import { EARLY_SHAPES } from '../../utils/letterSequence';

export interface ExtraGameProps {
  soundEnabled: boolean;
  calmMode: boolean;
  letterPool?: LetterData[];
  onGameCompleted: (newStreak?: number) => void;
}

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/* ==================== GAME 4: ALPHABET ORDER TRAIN ==================== */
export const AlphabetTrainGame: React.FC<ExtraGameProps> = ({
  soundEnabled,
  calmMode,
  letterPool,
  onGameCompleted,
}) => {
  const pool = letterPool && letterPool.length > 0 ? letterPool : ALPHABET;
  const poolKey = pool.map((l) => l.upper).join('');
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [status, setStatus] = useState<'idle' | 'right' | 'wrong'>('idle');
  const [useLower, setUseLower] = useState(false);

  const puzzle = useMemo(() => {
    const trainLen = Math.min(4, pool.length);
    const maxStart = Math.max(0, pool.length - trainLen);
    const startIdx = maxStart > 0 ? Math.floor(Math.random() * (maxStart + 1)) : 0;
    const slice = pool.slice(startIdx, startIdx + trainLen);
    const gapPos =
      trainLen >= 4
        ? 1 + Math.floor(Math.random() * 2)
        : trainLen >= 2
          ? trainLen - 1
          : 0;
    const target = slice[gapPos];
    const outsidePool = pool.filter((l) => !slice.some((s) => s.upper === l.upper));
    const insideOther = slice.filter((l) => l.upper !== target.upper);
    const distractors = shuffle([...outsidePool, ...insideOther]).slice(0, 3);
    const options = shuffle([target, ...distractors]);
    return { slice, gapPos, target, options };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round, poolKey]);

  const showChar = (l: LetterData) => (useLower ? l.lower : l.upper);

  const handlePick = (opt: LetterData) => {
    if (status === 'right') return;
    if (opt.upper === puzzle.target.upper) {
      playSuccess(soundEnabled);
      speakEnglish(
        formatLetterSpeech(opt.upper, opt.word),
        soundEnabled,
        calmMode
      );
      setStatus('right');
      const nextScore = score + 1;
      setScore(nextScore);
      if (nextScore % 5 === 0) {
        window.setTimeout(() => playFanfare(soundEnabled), 200);
        onGameCompleted(nextScore);
      } else {
        onGameCompleted();
      }
      window.setTimeout(() => {
        setStatus('idle');
        setRound((r) => r + 1);
      }, calmMode ? 1450 : 1100);
    } else {
      playTryAgain(soundEnabled);
      setStatus('wrong');
      window.setTimeout(() => setStatus('idle'), 550);
    }
  };

  return (
    <div className="rounded-3xl border-2 border-amber-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
            <TrainFront className="h-5 w-5" />
          </span>
          <div>
            <h3 className="text-base font-extrabold text-slate-900">
              قطار الترتيب ({pool[0].upper}–{pool[pool.length - 1].upper})
            </h3>
            <p className="text-xs font-semibold text-slate-500">
              اختر الحرف الناقص لإكمال عربات القطار بالترتيب الصحيح!
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold">
          <button
            type="button"
            onClick={() => setUseLower((v) => !v)}
            className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-amber-900 cursor-pointer"
          >
            {useLower ? 'حروف صغيرة (a–z)' : 'حروف كبيرة (A–Z)'}
          </button>
          <span className="rounded-full bg-emerald-100 px-3 py-1.5 text-emerald-900 tabular-nums">
            النقاط: {score}
          </span>
        </div>
      </div>

      {/* Tactile 4-Car Train */}
      <div className="flex flex-wrap items-center justify-center gap-2 rounded-3xl border-2 border-dashed border-amber-200 bg-amber-50/50 px-3 py-6" dir="ltr">
        {puzzle.slice.map((car, idx) => {
          const isGap = idx === puzzle.gapPos;
          const revealed = isGap && status === 'right';
          return (
            <div key={car.upper} className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (!isGap || revealed) {
                    playPop(soundEnabled);
                    speakEnglish(
                      formatLetterSpeech(car.upper, car.word),
                      soundEnabled,
                      calmMode
                    );
                  }
                }}
                className={`relative flex h-20 w-20 sm:h-24 sm:w-24 flex-col items-center justify-center rounded-2xl border-4 font-en-display text-4xl sm:text-5xl font-bold shadow-md transition-all ${
                  isGap && !revealed
                    ? 'border-dashed border-amber-500 bg-white text-amber-500 animate-pulse cursor-default'
                    : revealed
                      ? 'border-emerald-500 bg-emerald-100 text-emerald-800 scale-105 cursor-pointer'
                      : 'border-white bg-white text-slate-900 hover:scale-105 cursor-pointer'
                }`}
                style={!isGap ? { color: car.color, borderColor: car.borderHex } : undefined}
              >
                <span>{isGap && !revealed ? '?' : showChar(car)}</span>
                <span className="absolute -bottom-2.5 flex gap-3">
                  <span className="h-3.5 w-3.5 rounded-full bg-slate-800 border-2 border-slate-300" />
                  <span className="h-3.5 w-3.5 rounded-full bg-slate-800 border-2 border-slate-300" />
                </span>
              </button>
              {idx < puzzle.slice.length - 1 && (
                <span className="h-1.5 w-3 rounded-full bg-slate-400" />
              )}
            </div>
          );
        })}
      </div>

      {status === 'right' && (
        <p className="text-center text-sm font-extrabold text-emerald-700">
          رائع! الحرف الناقص هو {showChar(puzzle.target)}!
        </p>
      )}
      {status === 'wrong' && (
        <p className="text-center text-xs font-extrabold text-amber-700">
          جرّب حرفاً آخر! اضغط على العربات المجاورة لتسمع صوتها.
        </p>
      )}

      {/* 4 Giant Options */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4" dir="ltr">
        {puzzle.options.map((opt) => {
          const isRight = opt.upper === puzzle.target.upper;
          return (
            <button
              key={opt.upper}
              type="button"
              onClick={() => handlePick(opt)}
              className={`flex h-20 sm:h-24 items-center justify-center rounded-2xl sm:rounded-3xl border-4 font-en-display text-4xl sm:text-5xl font-bold shadow-xs transition-transform cursor-pointer ${
                status === 'right' && isRight
                  ? 'border-emerald-500 bg-emerald-100 text-emerald-800 scale-105'
                  : 'border-slate-200 bg-white text-slate-900 hover:border-amber-400 hover:scale-105 active:scale-95'
              }`}
              style={status !== 'right' ? { color: opt.color } : undefined}
            >
              {showChar(opt)}
            </button>
          );
        })}
      </div>
    </div>
  );
};

/* ==================== GAME 5: FIRST LETTER PICTURE MATCH ==================== */
export const FirstLetterGame: React.FC<ExtraGameProps> = ({
  soundEnabled,
  calmMode,
  letterPool,
  onGameCompleted,
}) => {
  const pool = letterPool && letterPool.length > 0 ? letterPool : ALPHABET;
  const poolKey = pool.map((l) => l.upper).join('');
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [status, setStatus] = useState<'idle' | 'right' | 'wrong'>('idle');

  const item = useMemo(() => {
    const shuffled = shuffle(pool);
    const target = shuffled[0];
    const options = shuffle(shuffled.slice(0, Math.min(4, shuffled.length)));
    return { target, options };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round, poolKey]);

  const handlePick = (opt: LetterData) => {
    if (status === 'right') return;
    if (opt.upper === item.target.upper) {
      playSuccess(soundEnabled);
      speakEnglish(
        formatLetterSpeech(item.target.upper, item.target.word),
        soundEnabled,
        calmMode
      );
      setStatus('right');
      const nextScore = score + 1;
      setScore(nextScore);
      onGameCompleted(nextScore);
      window.setTimeout(() => {
        setStatus('idle');
        setRound((r) => r + 1);
      }, calmMode ? 1500 : 1150);
    } else {
      playTryAgain(soundEnabled);
      setStatus('wrong');
      window.setTimeout(() => setStatus('idle'), 550);
    }
  };

  return (
    <div className="rounded-3xl border-2 border-rose-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-extrabold text-slate-900">أول حرف في الكلمة</h3>
          <p className="text-xs font-semibold text-slate-500">
            شاهد الصورة واسمع الكلمة ثم اختر الحرف الذي تبدأ به!
          </p>
        </div>
        <span className="rounded-full bg-rose-100 px-3.5 py-1.5 text-xs font-extrabold text-rose-900 tabular-nums">
          النقاط: {score}
        </span>
      </div>

      <div className="flex flex-col items-center gap-3 rounded-3xl border-2 border-slate-100 bg-rose-50/40 p-5 text-center">
        <LetterIllustration letter={item.target.upper} size={112} />
        <p dir="ltr" className="font-en-display text-4xl font-bold tracking-wide text-slate-900">
          <span
            className={`inline-flex h-12 w-12 items-center justify-center rounded-xl border-2 align-middle mr-1 ${
              status === 'right'
                ? 'border-emerald-500 bg-emerald-100 text-emerald-700'
                : 'border-dashed border-rose-400 bg-white text-rose-400'
            }`}
          >
            {status === 'right' ? item.target.upper : '_'}
          </span>
          {item.target.word.slice(1)}
        </p>
        <p className="text-sm font-extrabold text-slate-700">{item.target.arabicWord}</p>
        <div className="flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={() =>
              speakEnglish(item.target.word, soundEnabled, calmMode)
            }
            className="flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-rose-700 cursor-pointer"
          >
            <Volume2 className="h-4 w-4" />
            <span>اسمع الكلمة</span>
          </button>
          <button
            type="button"
            onClick={() =>
              speakEnglish(item.target.upper, soundEnabled, true)
            }
            className="rounded-xl border border-rose-300 bg-white px-3.5 py-2 text-xs font-extrabold text-rose-800 hover:bg-rose-50 cursor-pointer"
          >
            تلميح: اسمع الحرف فقط
          </button>
        </div>
        {status === 'right' && (
          <p className="text-sm font-extrabold text-emerald-700">
            ممتاز! {item.target.word} تبدأ بحرف {item.target.upper}!
          </p>
        )}
        {status === 'wrong' && (
          <p className="text-xs font-extrabold text-amber-700">
            محاولة حلوة! اسمع أول صوت في الكلمة وجرّب مرة أخرى.
          </p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4" dir="ltr">
        {item.options.map((opt) => {
          const isRight = opt.upper === item.target.upper;
          return (
            <button
              key={opt.upper}
              type="button"
              onClick={() => handlePick(opt)}
              className={`flex h-20 sm:h-24 items-center justify-center rounded-2xl sm:rounded-3xl border-4 font-en-display text-4xl sm:text-5xl font-bold shadow-xs transition-transform cursor-pointer ${
                status === 'right' && isRight
                  ? 'border-emerald-500 bg-emerald-100 text-emerald-800 scale-105'
                  : 'border-slate-200 bg-white hover:border-rose-400 hover:scale-105 active:scale-95'
              }`}
              style={status !== 'right' ? { color: opt.color } : undefined}
            >
              {opt.upper}{opt.lower}
            </button>
          );
        })}
      </div>
    </div>
  );
};

/* ==================== GAME 6: CONFUSABLE LETTERS (b / d / p / q / m / w / n / u) ==================== */
const CONFUSABLE_SETS = [
  {
    chars: ['b', 'd', 'p', 'q'],
    tips: {
      b: 'عمود يسار وبطن يمين →',
      d: 'بطن يسار وعمود يمين ←',
      p: 'عمود نازل ودائرة فوق يمين',
      q: 'دائرة يسار وعمود نازل يمين',
    },
  },
  {
    chars: ['m', 'w', 'n', 'u'],
    tips: {
      m: 'قوسان لأسفل',
      w: 'شكل موجتين لأعلى',
      n: 'قوس واحد لأسفل',
      u: 'شكل كوب لأعلى',
    },
  },
];

export const ConfusableLettersGame: React.FC<ExtraGameProps> = ({
  soundEnabled,
  calmMode,
  letterPool,
  onGameCompleted,
}) => {
  const pool = letterPool && letterPool.length > 0 ? letterPool : ALPHABET;
  const poolKey = pool.map((l) => l.upper).join('');
  const poolLowerSet = useMemo(() => new Set(pool.map((l) => l.lower)), [pool]);
  const availableSets = useMemo(
    () =>
      CONFUSABLE_SETS.map((set) => ({
        ...set,
        chars: set.chars.filter((ch) => poolLowerSet.has(ch)),
      })).filter((set) => set.chars.length >= 2),
    [poolLowerSet]
  );

  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [status, setStatus] = useState<'idle' | 'right' | 'wrong'>('idle');
  const [showTip, setShowTip] = useState(calmMode);

  const challenge = useMemo(() => {
    if (availableSets.length === 0) return null;
    const group = availableSets[round % availableSets.length];
    const targetChar = group.chars[Math.floor(Math.random() * group.chars.length)];
    const targetData = ALPHABET.find((l) => l.lower === targetChar)!;
    const options = shuffle(group.chars);
    return { group, targetChar, targetData, options };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round, poolKey]);

  if (!challenge) {
    return (
      <div className="rounded-3xl border-2 border-teal-200 bg-white p-6 text-center shadow-sm space-y-2">
        <h3 className="text-lg font-extrabold text-slate-900">
          تحدّي الحروف المتشابهة (b / d · p / q · m / w)
        </h3>
        <p className="mx-auto max-w-md text-sm font-semibold text-slate-600">
          حرصاً على عدم إظهار حروف لم يدرسها الطفل بعد، تُفتح هذه اللعبة تلقائياً عند اختيار نطاق يصل إلى حرف{' '}
          <strong dir="ltr" className="font-en-display text-teal-700">D</strong> (للمقارنة بين{' '}
          <span dir="ltr" className="font-en-display">b / d</span>) أو حرف{' '}
          <strong dir="ltr" className="font-en-display text-teal-700">N</strong> (للمقارنة بين{' '}
          <span dir="ltr" className="font-en-display">m / n</span>).
        </p>
      </div>
    );
  }

  const handlePick = (ch: string) => {
    if (status === 'right') return;
    if (ch === challenge.targetChar) {
      playSuccess(soundEnabled);
      speakEnglish(
        formatLetterSpeech(challenge.targetData.upper, challenge.targetData.word),
        soundEnabled,
        calmMode
      );
      setStatus('right');
      const nextScore = score + 1;
      setScore(nextScore);
      onGameCompleted(nextScore);
      window.setTimeout(() => {
        setStatus('idle');
        setRound((r) => r + 1);
      }, calmMode ? 1500 : 1100);
    } else {
      playTryAgain(soundEnabled);
      setStatus('wrong');
      setShowTip(true);
      window.setTimeout(() => setStatus('idle'), 600);
    }
  };

  const tipText =
    challenge.group.tips[challenge.targetChar as keyof typeof challenge.group.tips] || '';

  return (
    <div className="rounded-3xl border-2 border-teal-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-extrabold text-slate-900">
            تحدّي الحروف المتشابهة (b / d · p / q · m / w)
          </h3>
          <p className="text-xs font-semibold text-slate-500">
            مصمّم خصيصاً لتقوية التركيز ومساعدة أطفال صعوبات التعلّم!
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowTip((v) => !v)}
            className="rounded-xl border border-teal-200 bg-teal-50 px-3 py-1.5 text-xs font-extrabold text-teal-900 cursor-pointer"
          >
            {showTip ? 'إخفاء التلميح' : 'إظهار تلميح الاتجاه'}
          </button>
          <span className="rounded-full bg-teal-100 px-3 py-1.5 text-xs font-extrabold text-teal-900 tabular-nums">
            النقاط: {score}
          </span>
        </div>
      </div>

      <div className="flex flex-col items-center gap-3 rounded-3xl border-2 border-teal-100 bg-teal-50/40 p-5 text-center">
        <button
          type="button"
          onClick={() =>
            speakEnglish(challenge.targetData.upper, soundEnabled, calmMode)
          }
          className="flex h-24 w-24 items-center justify-center rounded-full bg-teal-600 text-white shadow-md transition-transform hover:scale-105 active:scale-95 cursor-pointer"
          aria-label="اسمع الحرف"
        >
          <Volume2 className="h-12 w-12" />
        </button>
        <p className="text-sm font-extrabold text-slate-800">
          اضغط السماعة ثم اختر الحرف{' '}
          <span dir="ltr" className="font-en-display text-xl text-teal-700">
            {challenge.targetChar}
          </span>{' '}
          ({challenge.targetData.arabicWord} · «{challenge.targetData.arabicSound}»)
        </p>
        {(showTip || calmMode) && (
          <span className="rounded-full border border-emerald-300 bg-white px-4 py-1 text-xs font-extrabold text-emerald-900">
            تلميح بصري: {tipText}
          </span>
        )}
        {status === 'right' && (
          <p className="text-sm font-extrabold text-emerald-700">
            بطل رائع! ميّزت الحرف بشكل صحيح!
          </p>
        )}
        {status === 'wrong' && (
          <p className="text-xs font-extrabold text-amber-700">
            ركّز في اتجاه البطن أو القوس — أنت تستطيع!
          </p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4" dir="ltr">
        {challenge.options.map((ch) => {
          const isRight = ch === challenge.targetChar;
          return (
            <button
              key={ch}
              type="button"
              onClick={() => handlePick(ch)}
              className={`flex h-24 sm:h-28 items-center justify-center rounded-3xl border-4 font-en-display text-6xl font-bold shadow-xs transition-transform cursor-pointer ${
                status === 'right' && isRight
                  ? 'border-emerald-500 bg-emerald-100 text-emerald-800 scale-105'
                  : 'border-slate-200 bg-white text-slate-900 hover:border-teal-400 hover:scale-105 active:scale-95'
              }`}
            >
              {ch}
            </button>
          );
        })}
      </div>
    </div>
  );
};

/* ==================== GAME 7: LETTER BALLOON POP ==================== */
const BALLOON_COLORS = ['#E11D48', '#0284C7', '#059669', '#7C3AED', '#F59E0B', '#EC4899', '#0D9488', '#4F46E5'];

export const BalloonPopGame: React.FC<ExtraGameProps> = ({
  soundEnabled,
  calmMode,
  letterPool,
  onGameCompleted,
}) => {
  const pool = letterPool && letterPool.length > 0 ? letterPool : ALPHABET;
  const poolKey = pool.map((l) => l.upper).join('');
  const [round, setRound] = useState(0);
  const [popped, setPopped] = useState<number[]>([]);
  const [wrongIdx, setWrongIdx] = useState<number | null>(null);
  const [wins, setWins] = useState(0);

  const stage = useMemo(() => {
    const shuffled = shuffle(pool);
    const target = shuffled[0];
    const otherLearned = shuffled.slice(1);
    const distractorItems: { ch: string; isTarget: boolean }[] = [];
    for (let i = 0; i < 5; i++) {
      if (otherLearned.length > 0) {
        const d = otherLearned[i % otherLearned.length];
        distractorItems.push({
          ch: i % 2 === 0 ? d.upper : d.lower,
          isTarget: false,
        });
      } else {
        distractorItems.push({
          ch: EARLY_SHAPES[i % EARLY_SHAPES.length],
          isTarget: false,
        });
      }
    }
    const balloons = shuffle([
      { ch: target.upper, isTarget: true },
      { ch: target.lower, isTarget: true },
      { ch: target.upper, isTarget: true },
      ...distractorItems,
    ]).map((b, idx) => ({ ...b, color: BALLOON_COLORS[idx % BALLOON_COLORS.length] }));
    return { target, balloons, totalTargets: 3 };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round, poolKey]);

  const handlePop = (idx: number, isTarget: boolean) => {
    if (popped.includes(idx)) return;
    if (isTarget) {
      playSuccess(soundEnabled);
      speakEnglish(
        formatLetterSpeech(stage.target.upper, stage.target.word),
        soundEnabled,
        calmMode
      );
      const next = [...popped, idx];
      setPopped(next);
      if (next.length >= stage.totalTargets) {
        setWins((w) => w + 1);
        window.setTimeout(() => {
          playFanfare(soundEnabled);
          onGameCompleted();
        }, 350);
      }
    } else {
      playTryAgain(soundEnabled);
      setWrongIdx(idx);
      window.setTimeout(() => setWrongIdx(null), 500);
    }
  };

  const nextRound = () => {
    setPopped([]);
    setWrongIdx(null);
    setRound((r) => r + 1);
  };

  const done = popped.length >= stage.totalTargets;

  return (
    <div className="rounded-3xl border-2 border-pink-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-extrabold text-slate-900">فرقعة بالونات الحروف</h3>
          <p className="text-xs font-semibold text-slate-500">
            فرقع فقط البالونات التي تحمل حرف{' '}
            <strong dir="ltr" className="font-en-display text-sm" style={{ color: stage.target.color }}>
              {stage.target.upper} / {stage.target.lower}
            </strong>!
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold">
          <button
            type="button"
            onClick={() =>
              speakEnglish(
                formatLetterSpeech(stage.target.upper, stage.target.word),
                soundEnabled,
                calmMode
              )
            }
            className="flex items-center gap-1.5 rounded-xl bg-pink-600 px-3.5 py-2 text-white hover:bg-pink-700 cursor-pointer"
          >
            <Volume2 className="h-4 w-4" />
            <span>اسمع {stage.target.upper}</span>
          </button>
          <span className="rounded-full bg-emerald-100 px-3 py-2 text-emerald-900 tabular-nums">
            {popped.length}/{stage.totalTargets} · جولات: {wins}
          </span>
        </div>
      </div>

      {done ? (
        <div className="flex flex-col items-center gap-3 rounded-3xl border-2 border-emerald-200 bg-emerald-50/75 py-8 px-4 text-center">
          <Trophy className="h-14 w-14 text-amber-500" />
          <p className="flex items-center gap-1.5 text-xl font-extrabold text-emerald-950">
            <Sparkles className="h-5 w-5 text-amber-500" />
            <span>رائع! فرقعت كل بالونات حرف {stage.target.upper}{stage.target.lower}!</span>
          </p>
          <button
            type="button"
            onClick={nextRound}
            className="flex items-center gap-2 rounded-2xl bg-emerald-600 px-6 py-3 text-sm font-extrabold text-white hover:bg-emerald-700 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            <span>بالونات جديدة وحرف جديد</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 rounded-3xl bg-gradient-to-b from-sky-100/80 via-sky-50 to-white p-5 sm:grid-cols-4" dir="ltr">
          {stage.balloons.map((b, idx) => {
            const isPopped = popped.includes(idx);
            const isWrong = wrongIdx === idx;
            return (
              <div key={idx} className="flex flex-col items-center">
                <button
                  type="button"
                  disabled={isPopped}
                  onClick={() => handlePop(idx, b.isTarget)}
                  className={`relative flex h-24 w-20 sm:h-28 sm:w-24 items-center justify-center rounded-[50%_50%_46%_46%/58%_58%_42%_42%] font-en-display text-4xl sm:text-5xl font-bold text-white shadow-lg transition-all ${
                    isPopped
                      ? 'scale-75 opacity-25 bg-emerald-300 cursor-default'
                      : isWrong
                        ? 'animate-pulse -rotate-6 opacity-80 cursor-pointer'
                        : 'hover:-translate-y-2 hover:scale-105 active:scale-90 cursor-pointer'
                  }`}
                  style={!isPopped ? { backgroundColor: b.color } : undefined}
                >
                  {isPopped ? (
                    <CheckCircle2 className="h-10 w-10 text-emerald-700" />
                  ) : (
                    <>
                      <span className="pointer-events-none absolute top-3 left-4 h-4 w-2 rounded-full bg-white/40 -rotate-25" />
                      <span>{b.ch}</span>
                    </>
                  )}
                </button>
                {!isPopped && <div className="h-6 w-0.5 bg-slate-400/70" />}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
