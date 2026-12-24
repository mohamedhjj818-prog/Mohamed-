import React, { useMemo, useState } from 'react';
import {
  Gamepad2,
  RotateCcw,
  Sparkles,
  Trophy,
  Volume2,
} from 'lucide-react';
import { ALPHABET, type LetterData } from '../../data/alphabet';
import { getLearnedLettersUpTo } from '../../utils/letterSequence';
import { LetterIllustration } from '../LetterIllustration';
import {
  formatLetterSpeech,
  playFanfare,
  playPop,
  playSuccess,
  playTryAgain,
  speakEnglish,
  speakLetterPhonics,
} from '../../utils/interactiveAudio';
import {
  AlphabetTrainGame,
  BalloonPopGame,
  ConfusableLettersGame,
  FirstLetterGame,
} from './ExtraLetterGames';
import { LetterMazeGame } from './LetterMazeGame';
import { LetterConnectGame } from './LetterConnectGame';
import { BrushLetterColoringGame } from './BrushLetterColoringGame';
import { DotDrawAndColorGame } from './DotDrawAndColorGame';

type GameKind =
  | 'memory'
  | 'sound'
  | 'vowels'
  | 'train'
  | 'initial'
  | 'confusable'
  | 'balloons'
  | 'maze'
  | 'connect'
  | 'brush-color'
  | 'dot-draw';

interface InteractiveGamesHubProps {
  soundEnabled: boolean;
  calmMode: boolean;
  bestQuizStreak: number;
  onGameCompleted: (newStreak?: number) => void;
}

interface MemoryCard {
  id: string;
  pairKey: string;
  display: string;
  isUpper: boolean;
  color: string;
}

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export const InteractiveGamesHub: React.FC<InteractiveGamesHubProps> = ({
  soundEnabled,
  calmMode,
  bestQuizStreak,
  onGameCompleted,
}) => {
  const [game, setGame] = useState<GameKind>('memory');
  const [maxLetterUpper, setMaxLetterUpper] = useState<string>('Z');
  const letterPool = useMemo(
    () => getLearnedLettersUpTo(maxLetterUpper),
    [maxLetterUpper]
  );

  /* ---------- GAME 1: MEMORY MATCH (A <-> a) ---------- */
  const [pairCount, setPairCount] = useState<number>(4);
  const [memSeed, setMemSeed] = useState<number>(0);
  const effectivePairCount = Math.min(pairCount, letterPool.length);

  const memDeck = useMemo<MemoryCard[]>(() => {
    const picked = shuffle(letterPool).slice(0, effectivePairCount);
    const cards: MemoryCard[] = [];
    picked.forEach((l) => {
      cards.push({ id: `${l.upper}-u`, pairKey: l.upper, display: l.upper, isUpper: true, color: l.color });
      cards.push({ id: `${l.upper}-l`, pairKey: l.upper, display: l.lower, isUpper: false, color: l.color });
    });
    return shuffle(cards);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [effectivePairCount, memSeed, maxLetterUpper]);

  const [flipped, setFlipped] = useState<string[]>([]);
  const [matched, setMatched] = useState<string[]>([]);
  const [moves, setMoves] = useState<number>(0);
  const [memBusy, setMemBusy] = useState<boolean>(false);

  const resetMemory = (pairs = pairCount) => {
    setPairCount(pairs);
    setMemSeed((s) => s + 1);
    setFlipped([]);
    setMatched([]);
    setMoves(0);
    setMemBusy(false);
  };

  const handleFlipCard = (card: MemoryCard) => {
    if (memBusy || flipped.includes(card.id) || matched.includes(card.pairKey)) return;
    playPop(soundEnabled);
    speakEnglish(card.pairKey, soundEnabled, calmMode);
    const nextFlipped = [...flipped, card.id];
    setFlipped(nextFlipped);

    if (nextFlipped.length === 2) {
      setMoves((m) => m + 1);
      const first = memDeck.find((c) => c.id === nextFlipped[0])!;
      if (first.pairKey === card.pairKey) {
        playSuccess(soundEnabled);
        const matchedLetter = ALPHABET.find((l) => l.upper === card.pairKey);
        if (matchedLetter) {
          speakEnglish(
            formatLetterSpeech(matchedLetter.upper, matchedLetter.word),
            soundEnabled,
            calmMode
          );
        }
        const nextMatched = [...matched, card.pairKey];
        setMatched(nextMatched);
        setFlipped([]);
        if (nextMatched.length === effectivePairCount) {
          window.setTimeout(() => {
            playFanfare(soundEnabled);
            onGameCompleted();
          }, 550);
        }
      } else {
        setMemBusy(true);
        window.setTimeout(() => {
          setFlipped([]);
          setMemBusy(false);
        }, calmMode ? 1100 : 750);
      }
    }
  };

  /* ---------- GAME 2: SOUND QUIZ CHALLENGE ---------- */
  const [roundIdx, setRoundIdx] = useState(0);
  const [streak, setStreak] = useState(0);
  const [soundFeedback, setSoundFeedback] = useState<'idle' | 'right' | 'wrong'>('idle');

  const soundRound = useMemo<{ target: LetterData; options: LetterData[] }>(() => {
    const shuffled = shuffle(letterPool);
    const target = shuffled[0];
    const options = shuffle(shuffled.slice(0, Math.min(4, shuffled.length)));
    return { target, options };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roundIdx, maxLetterUpper]);

  const handleSoundPick = (l: LetterData) => {
    if (soundFeedback === 'right') return;
    if (l.upper === soundRound.target.upper) {
      playSuccess(soundEnabled);
      speakEnglish(formatLetterSpeech(l.upper, l.word), soundEnabled, calmMode);
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      setSoundFeedback('right');
      onGameCompleted(nextStreak);
      window.setTimeout(() => {
        setSoundFeedback('idle');
        setRoundIdx((r) => r + 1);
      }, calmMode ? 1450 : 1100);
    } else {
      playTryAgain(soundEnabled);
      setStreak(0);
      setSoundFeedback('wrong');
      window.setTimeout(() => setSoundFeedback('idle'), 550);
    }
  };

  /* ---------- GAME 3: VOWEL VS CONSONANT BASKETS ---------- */
  const [sortSeed, setSortSeed] = useState(0);
  const sortPool = useMemo<LetterData[]>(() => {
    const vowels = shuffle(letterPool.filter((l) => l.isVowel)).slice(0, 3);
    const cons = shuffle(letterPool.filter((l) => !l.isVowel)).slice(0, 5);
    return shuffle([...vowels, ...cons]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sortSeed, maxLetterUpper]);

  const [sortIdx, setSortIdx] = useState(0);
  const [sortScore, setSortScore] = useState(0);
  const [sortMsg, setSortMsg] = useState<string | null>(null);
  const currentSortLetter = sortPool[sortIdx] || null;

  const handleSortPick = (pickedVowel: boolean) => {
    if (!currentSortLetter) return;
    if (pickedVowel === currentSortLetter.isVowel) {
      playSuccess(soundEnabled);
      speakEnglish(
        formatLetterSpeech(currentSortLetter.upper, currentSortLetter.word),
        soundEnabled,
        calmMode
      );
      setSortScore((s) => s + 1);
      setSortMsg(`أحسنت! حرف ${currentSortLetter.upper} ${currentSortLetter.isVowel ? 'متحرك' : 'ساكن'}!`);
      if (sortIdx + 1 >= sortPool.length) {
        window.setTimeout(() => {
          playFanfare(soundEnabled);
          onGameCompleted();
        }, 550);
      }
      window.setTimeout(() => {
        setSortIdx((i) => i + 1);
        setSortMsg(null);
      }, calmMode ? 1400 : 1050);
    } else {
      playTryAgain(soundEnabled);
      setSortMsg(
        `جرّب السلة الأخرى! تذكّر الحروف المتحركة هي: A - E - I - O - U`
      );
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-5 px-3 py-5 sm:px-6" dir="rtl">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-2xl font-extrabold text-slate-900">
              <Gamepad2 className="h-7 w-7 text-violet-600" />
              <span>ألعاب الحروف التفاعلية (11 لعبة)</span>
            </h2>
            <p className="text-xs font-semibold text-slate-500">
              جميع الألعاب مركّزة على إتقان الحروف الكبيرة والصغيرة وأصواتها (Phonics) والتلوين والرسم بمرح!
            </p>
          </div>
        </div>

        {/* Learned Letter Range Filter */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-indigo-100 bg-indigo-50/60 px-3.5 py-2.5">
          <div className="flex flex-wrap items-center gap-1.5 text-xs font-extrabold text-indigo-950">
            <span>نطاق الحروف المدروسة:</span>
            {[
              { upper: 'E', label: 'A–E' },
              { upper: 'J', label: 'A–J' },
              { upper: 'O', label: 'A–O' },
              { upper: 'T', label: 'A–T' },
              { upper: 'Z', label: 'الكل (A–Z)' },
            ].map((preset) => (
              <button
                key={preset.upper}
                type="button"
                onClick={() => {
                  playPop(soundEnabled);
                  setMaxLetterUpper(preset.upper);
                  setFlipped([]);
                  setMatched([]);
                  setMoves(0);
                  setSortIdx(0);
                  setSortScore(0);
                  setSortMsg(null);
                  setSoundFeedback('idle');
                }}
                dir="ltr"
                className={`rounded-xl px-2.5 py-1 text-[11px] font-extrabold transition-colors cursor-pointer ${
                  maxLetterUpper === preset.upper
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-white text-indigo-800 border border-indigo-200 hover:bg-indigo-100'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
          <label className="flex items-center gap-2 text-xs font-extrabold text-indigo-900">
            <span>حتى حرف:</span>
            <select
              dir="ltr"
              value={maxLetterUpper}
              onChange={(e) => {
                playPop(soundEnabled);
                setMaxLetterUpper(e.target.value);
                setFlipped([]);
                setMatched([]);
                setMoves(0);
                setSortIdx(0);
                setSortScore(0);
                setSortMsg(null);
                setSoundFeedback('idle');
              }}
              className="rounded-xl border-2 border-indigo-200 bg-white px-2.5 py-1 font-en-display text-sm font-bold text-indigo-900 focus:border-indigo-500 focus:outline-none cursor-pointer"
            >
              {ALPHABET.map((l) => (
                <option key={l.upper} value={l.upper}>
                  {l.upper} ({l.upper === 'A' ? 'A فقط' : `A–${l.upper}`})
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {[
            { id: 'maze', emoji: '🧭', label: 'متاهة الحروف', sub: 'جد طريق الحرف للنهاية', color: '#0F766E' },
            { id: 'connect', emoji: '🔗', label: 'توصيل الحروف', sub: 'وصّل بالخطوط والصوت', color: '#4F46E5' },
            { id: 'brush-color', emoji: '🖌️', label: 'تلوين الحروف بالفرشاة', sub: 'لوّن بيدك داخل الحرف', color: '#DB2777' },
            { id: 'dot-draw', emoji: '🐟', label: 'ارسم بالنقط ولوّن', sub: 'حيوانات ومناظر طبيعية', color: '#D97706' },
            { id: 'memory', emoji: '🃏', label: 'لعبة الذاكرة', sub: 'طابق الكبير والصغير (A–a)', color: '#7C3AED' },
            { id: 'sound', emoji: '🔊', label: 'تحدّي الصوت السريع', sub: 'اسمع الصوت واختر الحرف', color: '#0284C7' },
            { id: 'vowels', emoji: '🧺', label: 'المتحرك والساكن', sub: 'افرز A, E, I, O, U', color: '#059669' },
            { id: 'train', emoji: '🚂', label: 'قطار الترتيب', sub: 'أكمل الحرف الناقص A–Z', color: '#EA580C' },
            { id: 'initial', emoji: '🍎', label: 'أول حرف في الكلمة', sub: 'اختر بداية كل صورة', color: '#E11D48' },
            { id: 'confusable', emoji: '👀', label: 'تحدّي b / d / p / q', sub: 'تمييز الحروف المتشابهة', color: '#0D9488' },
            { id: 'balloons', emoji: '🎈', label: 'فرقعة البالونات', sub: 'فرقع بالونات الحرف فقط', color: '#C026D3' },
          ].map((t) => {
            const active = game === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  playPop(soundEnabled);
                  setGame(t.id as GameKind);
                }}
                className={`flex items-center gap-2.5 rounded-2xl border-2 px-3 py-2.5 text-right transition-all cursor-pointer ${
                  active
                    ? 'border-transparent text-white shadow-md scale-[1.02]'
                    : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
                }`}
                style={active ? { backgroundColor: t.color } : undefined}
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/90 text-xl shadow-xs">
                  {t.emoji}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-extrabold">{t.label}</p>
                  <p className={`truncate text-[10px] font-semibold ${active ? 'text-white/90' : 'text-slate-500'}`}>
                    {t.sub}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* GAME 1: MEMORY MATCH */}
      {game === 'memory' && (
        <div className="rounded-3xl border-2 border-violet-200 bg-white p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-bold">
              <span>المستوى:</span>
              {[
                { n: 4, lbl: 'سهل (4 أزواج)' },
                { n: 6, lbl: 'متوسط (6 أزواج)' },
                { n: 8, lbl: 'بطل (8 أزواج)' },
              ]
                .filter((lvl) => lvl.n <= Math.max(4, letterPool.length))
                .map((lvl) => (
                  <button
                    key={lvl.n}
                    type="button"
                    onClick={() => resetMemory(lvl.n)}
                    className={`rounded-xl px-3 py-1.5 cursor-pointer ${
                      pairCount === lvl.n
                        ? 'bg-sky-600 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {lvl.lbl}
                  </button>
                ))}
            </div>
            <div className="flex items-center gap-3 text-xs font-extrabold text-slate-700">
              <span>المحاولات: {moves}</span>
              <button
                type="button"
                onClick={() => resetMemory(pairCount)}
                className="flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 hover:bg-slate-50 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>لعبة جديدة</span>
              </button>
            </div>
          </div>

          {matched.length === effectivePairCount && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-emerald-300 bg-emerald-50 px-5 py-3 text-sm font-extrabold text-emerald-900">
              <span className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-amber-500" />
                مبروك يا بطل! طابقت جميع الحروف في {moves} محاولة!
              </span>
              <button
                type="button"
                onClick={() => resetMemory(pairCount)}
                className="rounded-xl bg-emerald-600 px-4 py-1.5 text-xs text-white cursor-pointer"
              >
                العب مرة أخرى
              </button>
            </div>
          )}

          <div
            className={`grid gap-2 sm:gap-3 ${
              pairCount >= 6 ? 'grid-cols-3 sm:grid-cols-4' : 'grid-cols-2 sm:grid-cols-4'
            }`}
            dir="ltr"
          >
            {memDeck.map((card) => {
              const isOpen = flipped.includes(card.id) || matched.includes(card.pairKey);
              const isDone = matched.includes(card.pairKey);
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => handleFlipCard(card)}
                  className={`flex h-20 sm:h-28 items-center justify-center rounded-2xl sm:rounded-3xl border-4 font-en-display text-4xl sm:text-5xl font-bold transition-all cursor-pointer ${
                    isDone
                      ? 'border-emerald-400 bg-emerald-50 text-emerald-700'
                      : isOpen
                        ? 'border-sky-500 bg-white shadow-md'
                        : 'border-violet-200 bg-gradient-to-br from-violet-500 to-sky-500 text-white hover:scale-105'
                  }`}
                  style={isOpen && !isDone ? { color: card.color } : undefined}
                >
                  {isOpen ? card.display : '?'}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* GAME 2: SOUND QUIZ CHALLENGE */}
      {game === 'sound' && (
        <div className="rounded-3xl border-2 border-sky-200 bg-white p-6 shadow-sm space-y-5 text-center">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold">
            <span className="rounded-full bg-amber-100 px-3.5 py-1 text-amber-900">
              سلسلة الإجابات الصحيحة: {streak}
            </span>
            <span className="rounded-full bg-sky-100 px-3.5 py-1 text-sky-900">
              أعلى رقم قياسي: {Math.max(bestQuizStreak, streak)}
            </span>
          </div>

          <div className="flex flex-col items-center gap-3 py-2">
            <button
              type="button"
              onClick={() =>
                speakEnglish(
                  formatLetterSpeech(soundRound.target.upper, soundRound.target.word),
                  soundEnabled,
                  calmMode
                )
              }
              className="flex h-28 w-28 items-center justify-center rounded-full bg-sky-600 text-white shadow-lg transition-transform hover:scale-105 active:scale-95 cursor-pointer"
              aria-label="اسمع الحرف"
            >
              <Volume2 className="h-14 w-14" />
            </button>
            <p className="text-base font-extrabold text-slate-800">
              اضغط الزر الأزرق واسمع الصوت، ثم اختر الحرف الصحيح!
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() =>
                  speakLetterPhonics(soundRound.target.upper, soundEnabled, false, calmMode)
                }
                className="rounded-full bg-pink-50 px-4 py-1.5 text-xs font-extrabold text-pink-900 border border-pink-200 hover:bg-pink-100 cursor-pointer"
              >
                اسمع صوت الحرف (Phonics)
              </button>
              <button
                type="button"
                onClick={() =>
                  speakEnglish(soundRound.target.upper, soundEnabled, calmMode)
                }
                className="rounded-full bg-emerald-50 px-4 py-1.5 text-xs font-extrabold text-emerald-900 border border-emerald-200 hover:bg-emerald-100 cursor-pointer"
              >
                اسمع اسم الحرف فقط
              </button>
              <button
                type="button"
                onClick={() =>
                  speakEnglish(
                    `${soundRound.target.upper}... ${soundRound.target.word}`,
                    soundEnabled,
                    true
                  )
                }
                className="rounded-full bg-sky-50 px-4 py-1.5 text-xs font-bold text-sky-800 border border-sky-200 hover:bg-sky-100 cursor-pointer"
              >
                اسمع ببطء
              </button>
            </div>
            {soundFeedback === 'wrong' && (
              <p className="text-xs font-extrabold text-amber-700">جرّب مرة أخرى! أنت قريب جداً.</p>
            )}
            {soundFeedback === 'right' && (
              <p className="text-sm font-extrabold text-emerald-700">رائع يا نجم! إجابة صحيحة!</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4" dir="ltr">
            {soundRound.options.map((opt) => {
              const isRight = opt.upper === soundRound.target.upper;
              return (
                <button
                  key={opt.upper}
                  type="button"
                  onClick={() => handleSoundPick(opt)}
                  className={`flex flex-col items-center justify-center gap-1 rounded-3xl border-4 py-5 font-en-display shadow-xs transition-transform cursor-pointer ${
                    soundFeedback === 'right' && isRight
                      ? 'border-emerald-500 bg-emerald-50 scale-105'
                      : 'border-slate-200 bg-white hover:border-sky-400 hover:scale-105'
                  }`}
                >
                  <span className="text-5xl font-bold" style={{ color: opt.color }}>
                    {opt.upper}{opt.lower}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* GAME 3: VOWELS VS CONSONANTS */}
      {game === 'vowels' && (
        <div className="rounded-3xl border-2 border-emerald-200 bg-white p-6 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold">
            <span className="text-slate-600">
              القاعدة الذهبية: الحروف المتحركة هي (A · E · I · O · U)
            </span>
            <span className="rounded-full bg-emerald-100 px-3.5 py-1 text-emerald-900">
              النقاط: {sortScore} / {sortPool.length}
            </span>
          </div>

          {!currentSortLetter ? (
            <div className="flex flex-col items-center gap-3 py-8 text-center">
              <Trophy className="h-16 w-16 text-amber-500" />
              <h3 className="text-2xl font-extrabold text-emerald-950">
                ممتاز جداً! فرزت كل الحروف بنجاح!
              </h3>
              <button
                type="button"
                onClick={() => {
                  setSortSeed((s) => s + 1);
                  setSortIdx(0);
                  setSortScore(0);
                  setSortMsg(null);
                }}
                className="rounded-2xl bg-emerald-600 px-6 py-3 text-sm font-extrabold text-white cursor-pointer"
              >
                جولة جديدة
              </button>
            </div>
          ) : (
            <>
              <div className="flex flex-col items-center gap-3 rounded-3xl border-2 border-slate-100 bg-slate-50 py-6">
                <LetterIllustration letter={currentSortLetter.upper} size={86} />
                <span
                  dir="ltr"
                  className="font-en-display text-7xl font-bold leading-none"
                  style={{ color: currentSortLetter.color }}
                >
                  {currentSortLetter.upper}{currentSortLetter.lower}
                </span>
                <p className="text-sm font-extrabold text-slate-700">
                  أين نضع هذا الحرف؟
                </p>
                {sortMsg && (
                  <p className="rounded-xl bg-white px-4 py-2 text-xs font-extrabold text-sky-900 shadow-xs">
                    {sortMsg}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => handleSortPick(true)}
                  className="flex flex-col items-center gap-2 rounded-3xl border-4 border-rose-300 bg-rose-50 p-6 text-center transition-transform hover:scale-[1.02] active:scale-95 cursor-pointer"
                >
                  <span className="text-2xl font-extrabold text-rose-700">سلة الحروف المتحركة</span>
                  <span dir="ltr" className="font-en-display text-lg font-bold text-rose-500">
                    Vowels (A, E, I, O, U)
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSortPick(false)}
                  className="flex flex-col items-center gap-2 rounded-3xl border-4 border-sky-300 bg-sky-50 p-6 text-center transition-transform hover:scale-[1.02] active:scale-95 cursor-pointer"
                >
                  <span className="text-2xl font-extrabold text-sky-800">سلة الحروف الساكنة</span>
                  <span dir="ltr" className="font-en-display text-lg font-bold text-sky-600">
                    Consonants (باقي الحروف)
                  </span>
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* GAME 4: ALPHABET ORDER TRAIN */}
      {game === 'train' && (
        <AlphabetTrainGame
          soundEnabled={soundEnabled}
          calmMode={calmMode}
          letterPool={letterPool}
          onGameCompleted={onGameCompleted}
        />
      )}

      {/* GAME 5: FIRST LETTER PICTURE MATCH */}
      {game === 'initial' && (
        <FirstLetterGame
          soundEnabled={soundEnabled}
          calmMode={calmMode}
          letterPool={letterPool}
          onGameCompleted={onGameCompleted}
        />
      )}

      {/* GAME 6: CONFUSABLE LETTERS (b / d / p / q / m / w / n / u) */}
      {game === 'confusable' && (
        <ConfusableLettersGame
          soundEnabled={soundEnabled}
          calmMode={calmMode}
          letterPool={letterPool}
          onGameCompleted={onGameCompleted}
        />
      )}

      {/* GAME 7: LETTER BALLOON POP */}
      {game === 'balloons' && (
        <BalloonPopGame
          soundEnabled={soundEnabled}
          calmMode={calmMode}
          letterPool={letterPool}
          onGameCompleted={onGameCompleted}
        />
      )}

      {/* GAME 8: LETTER MAZE */}
      {game === 'maze' && (
        <LetterMazeGame
          soundEnabled={soundEnabled}
          calmMode={calmMode}
          onGameCompleted={onGameCompleted}
        />
      )}

      {/* GAME 9: LETTER CONNECT */}
      {game === 'connect' && (
        <LetterConnectGame
          soundEnabled={soundEnabled}
          calmMode={calmMode}
          letterPool={letterPool}
          onGameCompleted={onGameCompleted}
        />
      )}

      {/* GAME 10: REAL BRUSH LETTER COLORING */}
      {game === 'brush-color' && (
        <BrushLetterColoringGame
          soundEnabled={soundEnabled}
          calmMode={calmMode}
          onGameCompleted={() => onGameCompleted()}
        />
      )}

      {/* GAME 11: CONNECT-THE-DOTS ANIMALS & NATURE + COLORING */}
      {game === 'dot-draw' && (
        <DotDrawAndColorGame
          soundEnabled={soundEnabled}
          calmMode={calmMode}
          onGameCompleted={() => onGameCompleted()}
        />
      )}
    </div>
  );
};
