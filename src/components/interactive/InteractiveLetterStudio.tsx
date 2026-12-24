import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eraser,
  Palette,
  PenTool,
  Play,
  RotateCcw,
  Search,
  Sparkles,
  Star,
  Trash2,
  Trophy,
  Volume2,
} from 'lucide-react';
import { ALPHABET, ALPHABET_GROUPS, type LetterData } from '../../data/alphabet';
import { LetterIllustration } from '../LetterIllustration';
import { StrokeGuide } from '../StrokeGuide';
import { TracingCanvas } from '../TracingCanvas';
import {
  COLOR_SWATCHES,
  ColoringShapeSvg,
  LETTER_SHAPES,
} from '../pages/LetterShapeColorPage';
import {
  type ActivityKey,
  type LetterProgress,
  LETTER_PHONICS_MAP,
  deterministicShuffle,
  formatLetterSpeech,
  playFanfare,
  playPop,
  playSuccess,
  playTryAgain,
  speakEnglish,
  speakLetterPhonics,
} from '../../utils/interactiveAudio';
import { BrushLetterColoringGame } from './BrushLetterColoringGame';
import {
  EARLY_SHAPES,
  getPreviousLetters,
  getSafeDistractorLetters,
} from '../../utils/letterSequence';

interface InteractiveLetterStudioProps {
  letter: LetterData;
  letterProgress: LetterProgress;
  soundEnabled: boolean;
  calmMode: boolean;
  onCompleteActivity: (upper: string, key: ActivityKey) => void;
  onSelectLetter: (upper: string) => void;
  onBackToMap: () => void;
}

const TRACE_COLORS = [
  { hex: '#2563EB', label: 'أزرق' },
  { hex: '#E11D48', label: 'أحمر' },
  { hex: '#059669', label: 'أخضر' },
  { hex: '#7C3AED', label: 'بنفسجي' },
  { hex: '#F59E0B', label: 'ذهبي' },
  { hex: '#0F172A', label: 'أسود' },
];

const ACTIVITY_TABS: { key: ActivityKey; label: string; icon: React.FC<{ className?: string }> }[] = [
  { key: 'learn', label: '1. اسمع وتعلّم', icon: Volume2 },
  { key: 'trace', label: '2. اكتب وتتبّع', icon: PenTool },
  { key: 'color', label: '3. لوّن الحرف بالفرشاة', icon: Palette },
  { key: 'hunt', label: '4. ابحث وعدّ', icon: Search },
  { key: 'quiz', label: '5. اختبر نفسك', icon: Trophy },
];

export const InteractiveLetterStudio: React.FC<InteractiveLetterStudioProps> = ({
  letter,
  letterProgress,
  soundEnabled,
  calmMode,
  onCompleteActivity,
  onSelectLetter,
  onBackToMap,
}) => {
  const [activeTab, setActiveTab] = useState<ActivityKey>('learn');
  const [celebrationMsg, setCelebrationMsg] = useState<string | null>(null);

  const letterIdx = ALPHABET.findIndex((a) => a.upper === letter.upper);
  const prevLetter = letterIdx > 0 ? ALPHABET[letterIdx - 1] : null;
  const nextLetter = letterIdx < ALPHABET.length - 1 ? ALPHABET[letterIdx + 1] : null;
  const groupInfo = ALPHABET_GROUPS.find((g) => g.id === letter.group)!;
  const shapeMeta = LETTER_SHAPES[letter.upper] || LETTER_SHAPES.A;
  const phonics = LETTER_PHONICS_MAP[letter.upper];
  const [colorSubMode, setColorSubMode] = useState<'brush' | 'shapes'>('brush');

  // Reset tab celebration on letter change
  useEffect(() => {
    setCelebrationMsg(null);
  }, [letter.upper, activeTab]);

  const celebrate = (msg: string, activityKey: ActivityKey, speakPhrase?: string) => {
    setCelebrationMsg(msg);
    onCompleteActivity(letter.upper, activityKey);
    playFanfare(soundEnabled);
    speakEnglish(
      speakPhrase || formatLetterSpeech(letter.upper, letter.word),
      soundEnabled,
      calmMode
    );
  };

  /* ---------- TAB 1: HEAR & LEARN ---------- */
  const [demoUpperPlaying, setDemoUpperPlaying] = useState(false);
  const [demoLowerPlaying, setDemoLowerPlaying] = useState(false);
  const [heardCount, setHeardCount] = useState(0);

  useEffect(() => {
    setDemoUpperPlaying(false);
    setDemoLowerPlaying(false);
    setHeardCount(0);
  }, [letter.upper]);

  /* ---------- TAB 2: TRACING CANVAS ---------- */
  const [traceMode, setTraceMode] = useState<'both' | 'upper' | 'lower'>('both');
  const [traceColor, setTraceColor] = useState<string>(letter.color);
  const [thickBrush, setThickBrush] = useState<boolean>(true);
  const [eraser, setEraser] = useState<boolean>(false);
  const [clearSignal, setClearSignal] = useState<number>(0);
  const [hasInk, setHasInk] = useState<boolean>(false);
  const [strokeCount, setStrokeCount] = useState<number>(0);
  const [autoSpokeTrace, setAutoSpokeTrace] = useState<boolean>(false);

  const expectedStrokes =
    traceMode === 'upper'
      ? Math.max(1, letter.upperStrokes.length)
      : traceMode === 'lower'
        ? Math.max(1, letter.lowerStrokes.length)
        : Math.max(2, letter.upperStrokes.length + letter.lowerStrokes.length);

  useEffect(() => {
    setTraceColor(letter.color);
    setEraser(false);
    setHasInk(false);
    setStrokeCount(0);
    setAutoSpokeTrace(false);
  }, [letter.upper, letter.color, traceMode]);

  const handleTraceStrokeEnd = () => {
    setStrokeCount((prev) => {
      const next = prev + 1;
      if (next >= expectedStrokes && !autoSpokeTrace) {
        setAutoSpokeTrace(true);
        celebrate(
          `خطّك رائع جداً! أتممت تتبع حرف ${letter.upper}${letter.lower} وحصلت على نجمة!`,
          'trace'
        );
      } else if (next < expectedStrokes) {
        playPop(soundEnabled);
      }
      return next;
    });
  };

  /* ---------- TAB 3: UNIQUE SHAPE COLORING GAME ---------- */
  const { colorLegend, shapePool } = useMemo(() => {
    const prevLetters = getPreviousLetters(letter.upper);
    const prev1 = prevLetters.length >= 1 ? prevLetters[prevLetters.length - 1] : null;
    const prev2 = prevLetters.length >= 2 ? prevLetters[prevLetters.length - 2] : null;
    const startColor = letterIdx % COLOR_SWATCHES.length;
    const c1 = COLOR_SWATCHES[startColor];
    const c2 = COLOR_SWATCHES[(startColor + 1) % COLOR_SWATCHES.length];
    const c3 = COLOR_SWATCHES[(startColor + 2) % COLOR_SWATCHES.length];
    const c4 = COLOR_SWATCHES[(startColor + 4) % COLOR_SWATCHES.length];

    const legend = [
      { char: letter.upper, color: c1.hex, colorName: c1.nameAr },
      { char: letter.lower, color: c2.hex, colorName: c2.nameAr },
    ];
    if (prev1) legend.push({ char: prev1.upper, color: c3.hex, colorName: c3.nameAr });
    if (prev2) legend.push({ char: prev2.lower, color: c4.hex, colorName: c4.nameAr });

    let rawPool: string[];
    if (!prev1) {
      rawPool = [...Array(6).fill(letter.upper), ...Array(6).fill(letter.lower)];
    } else if (!prev2) {
      rawPool = [
        ...Array(4).fill(letter.upper),
        ...Array(4).fill(letter.lower),
        ...Array(4).fill(prev1.upper),
      ];
    } else {
      rawPool = [
        letter.upper, letter.upper, letter.upper,
        letter.lower, letter.lower, letter.lower,
        prev1.upper, prev1.upper, prev1.upper,
        prev2.lower, prev2.lower, prev2.lower,
      ];
    }
    const pool = deterministicShuffle(rawPool, `interactive-color-${letter.upper}`);
    return { colorLegend: legend, shapePool: pool };
  }, [letter.upper, letter.lower, letterIdx]);

  const [selectedSwatch, setSelectedSwatch] = useState<string>(colorLegend[0].color);
  const [freePaint, setFreePaint] = useState<boolean>(false);
  const [fills, setFills] = useState<Record<number, string>>({});
  const [colorHint, setColorHint] = useState<string | null>(null);

  useEffect(() => {
    setSelectedSwatch(colorLegend[0].color);
    setFills({});
    setColorHint(null);
  }, [letter.upper, colorLegend]);

  const handleShapeTap = (idx: number, ch: string) => {
    const expected = colorLegend.find((l) => l.char === ch);
    if (!freePaint && expected && selectedSwatch !== expected.color) {
      playTryAgain(soundEnabled);
      setColorHint(`جرّب لون (${expected.colorName}) لحرف ${ch}!`);
      return;
    }
    setColorHint(null);
    playSuccess(soundEnabled);
    const matchedLetter = ALPHABET.find(
      (a) => a.upper === ch || a.lower === ch
    );
    const isTarget = ch === letter.upper || ch === letter.lower;
    if (isTarget) {
      speakEnglish(formatLetterSpeech(letter.upper, letter.word), soundEnabled, calmMode);
    } else if (matchedLetter) {
      speakEnglish(
        formatLetterSpeech(matchedLetter.upper, matchedLetter.word),
        soundEnabled,
        calmMode
      );
    } else {
      speakEnglish(ch, soundEnabled, calmMode);
    }
    setFills((prev) => {
      const next = { ...prev, [idx]: selectedSwatch };
      const filledCount = Object.keys(next).length;
      if (filledCount === shapePool.length) {
        window.setTimeout(() => {
          celebrate(`رائع جداً! لوّنت كل أشكال حرف ${letter.upper} وحصلت على نجمة!`, 'color');
        }, calmMode ? 900 : 700);
      }
      return next;
    });
  };

  /* ---------- TAB 4: LETTER HUNT GAME ---------- */
  const { huntTiles, totalTargets } = useMemo(() => {
    const prevPool = getSafeDistractorLetters(letter.upper, 3, letter.findDistractors, letter.upper);
    const targets = [letter.upper, letter.upper, letter.upper, letter.lower, letter.lower];
    const distractors: string[] = [];
    for (let i = 0; i < 7; i++) {
      if (prevPool.length === 0) {
        distractors.push(EARLY_SHAPES[i % EARLY_SHAPES.length]);
      } else {
        const d = prevPool[i % prevPool.length];
        distractors.push(i % 2 === 0 ? d.upper : d.lower);
      }
    }
    const tiles = deterministicShuffle([...targets, ...distractors], `hunt-${letter.upper}`);
    return { huntTiles: tiles, totalTargets: targets.length };
  }, [letter]);

  const [foundIdx, setFoundIdx] = useState<number[]>([]);
  const [wrongIdx, setWrongIdx] = useState<number | null>(null);

  useEffect(() => {
    setFoundIdx([]);
    setWrongIdx(null);
  }, [letter.upper]);

  const handleHuntTap = (idx: number, ch: string) => {
    if (foundIdx.includes(idx)) return;
    const isTarget = ch === letter.upper || ch === letter.lower;
    if (isTarget) {
      playSuccess(soundEnabled);
      speakEnglish(letter.upper, soundEnabled, calmMode);
      const next = [...foundIdx, idx];
      setFoundIdx(next);
      setWrongIdx(null);
      if (next.length === totalTargets) {
        window.setTimeout(() => {
          celebrate(`بطل! وجدت كل حروف ${letter.upper}${letter.lower} وحصلت على نجمة!`, 'hunt');
        }, 200);
      }
    } else {
      playTryAgain(soundEnabled);
      setWrongIdx(idx);
      window.setTimeout(() => setWrongIdx(null), 500);
    }
  };

  /* ---------- TAB 5: 3-QUESTION AUDIO QUIZ (STRICTLY LEARNED LETTERS ONLY) ---------- */
  const quizQuestions = useMemo(() => {
    const prevPool = getSafeDistractorLetters(letter.upper, 3, letter.findDistractors, letter.upper);
    const upperOpts =
      prevPool.length === 0
        ? [letter.upper, EARLY_SHAPES[0], EARLY_SHAPES[1]]
        : [letter.upper, ...prevPool.map((d) => d.upper)];
    const lowerOpts =
      prevPool.length === 0
        ? [letter.lower, EARLY_SHAPES[0], EARLY_SHAPES[1]]
        : [letter.lower, ...prevPool.map((d) => d.lower)];
    return [
      {
        id: 'listen',
        promptAr: 'اضغط السماعة واسمع الصوت، ثم اختر الحرف الصحيح:',
        speakText: `${letter.upper}`,
        correct: letter.upper,
        options: deterministicShuffle(upperOpts, `q1-${letter.upper}`),
        showPicture: false,
      },
      {
        id: 'match-case',
        promptAr: `ما هو الحرف الصغير المطابق لحرف ${letter.upper} ؟`,
        speakText: letter.upper,
        correct: letter.lower,
        options: deterministicShuffle(lowerOpts, `q2-${letter.upper}`),
        showPicture: false,
      },
      {
        id: 'picture',
        promptAr: `بأي حرف تبدأ كلمة "${letter.arabicWord}" (${letter.word})؟`,
        speakText: letter.word,
        correct: letter.upper,
        options: deterministicShuffle(upperOpts, `q3-${letter.upper}`),
        showPicture: true,
      },
    ];
  }, [letter]);

  const [qStep, setQStep] = useState(0);
  const [qStatus, setQStatus] = useState<'idle' | 'right' | 'wrong'>('idle');
  const [qScore, setQScore] = useState(0);
  const [quizDone, setQuizDone] = useState(false);

  useEffect(() => {
    setQStep(0);
    setQStatus('idle');
    setQScore(0);
    setQuizDone(false);
  }, [letter.upper]);

  const handleAnswerQuiz = (choice: string) => {
    if (qStatus === 'right' || quizDone) return;
    const currentQ = quizQuestions[qStep];
    if (choice === currentQ.correct) {
      playSuccess(soundEnabled);
      speakEnglish(
        currentQ.id === 'match-case'
          ? `${letter.upper}`
          : formatLetterSpeech(letter.upper, letter.word),
        soundEnabled,
        calmMode
      );
      setQStatus('right');
      const nextScore = qScore + 1;
      setQScore(nextScore);
      window.setTimeout(() => {
        if (qStep + 1 < quizQuestions.length) {
          setQStep((s) => s + 1);
          setQStatus('idle');
        } else {
          setQuizDone(true);
          celebrate(`ممتاز يا نجم! أنهيت اختبار حرف ${letter.upper} بنجاح!`, 'quiz');
        }
      }, calmMode ? 1450 : 1100);
    } else {
      playTryAgain(soundEnabled);
      setQStatus('wrong');
      window.setTimeout(() => setQStatus('idle'), 600);
    }
  };

  const completedCount = ACTIVITY_TABS.filter((t) => Boolean(letterProgress[t.key])).length;

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-3 py-4 sm:px-6" dir="rtl">
      {/* Letter Header Bar */}
      <div
        className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border-2 bg-white px-5 py-3.5 shadow-sm"
        style={{ borderColor: letter.borderHex }}
      >
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToMap}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-extrabold text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            ← الخريطة
          </button>
          <span
            className="flex h-12 w-12 items-center justify-center rounded-2xl font-en-display text-2xl font-bold text-white shadow-xs"
            style={{ backgroundColor: letter.color }}
            dir="ltr"
          >
            {letter.upper}{letter.lower}
          </span>
          <div>
            <p className="text-[11px] font-bold" style={{ color: letter.color }}>
              {groupInfo.title} · {letter.isVowel ? 'حرف متحرك (Vowel)' : 'حرف ساكن (Consonant)'}
            </p>
            <h2 className="text-lg font-extrabold text-slate-900">
              {letter.word} — {letter.arabicWord}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1.5 border border-amber-200">
            {[0, 1, 2, 3, 4].map((i) => (
              <Star
                key={i}
                className={`h-4 w-4 ${
                  i < completedCount
                    ? 'fill-amber-400 text-amber-500'
                    : 'text-slate-300'
                }`}
              />
            ))}
            <span className="mr-1 text-xs font-extrabold text-amber-900 tabular-nums">
              {completedCount}/5
            </span>
          </div>
        </div>
      </div>

      {/* 5 Activity Tabs */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
        {ACTIVITY_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.key;
          const done = Boolean(letterProgress[tab.key]);
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => {
                playPop(soundEnabled);
                setActiveTab(tab.key);
              }}
              className={`relative flex items-center justify-center gap-1.5 rounded-2xl border-2 px-3 py-3 text-xs font-extrabold transition-all cursor-pointer ${
                active
                  ? 'border-transparent text-white shadow-md scale-[1.02]'
                  : done
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-900 hover:bg-emerald-100'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
              style={active ? { backgroundColor: letter.color } : undefined}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{tab.label}</span>
              {done && (
                <Star
                  className={`h-3.5 w-3.5 shrink-0 ${
                    active ? 'fill-yellow-300 text-yellow-200' : 'fill-amber-400 text-amber-500'
                  }`}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Celebration Banner */}
      {celebrationMsg && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-emerald-300 bg-emerald-50 px-5 py-3 shadow-xs">
          <div className="flex items-center gap-2.5 text-sm font-extrabold text-emerald-900">
            <Sparkles className="h-5 w-5 text-amber-500 shrink-0" />
            <span>{celebrationMsg}</span>
          </div>
          {activeTab !== 'quiz' ? (
            <button
              type="button"
              onClick={() => {
                const idx = ACTIVITY_TABS.findIndex((t) => t.key === activeTab);
                if (idx < ACTIVITY_TABS.length - 1) setActiveTab(ACTIVITY_TABS[idx + 1].key);
              }}
              className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-emerald-700 cursor-pointer"
            >
              النشاط التالي ←
            </button>
          ) : (
            nextLetter && (
              <button
                type="button"
                onClick={() => {
                  onSelectLetter(nextLetter.upper);
                  setActiveTab('learn');
                }}
                className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-emerald-700 cursor-pointer"
              >
                الحرف التالي ({nextLetter.upper}) ←
              </button>
            )
          )}
        </div>
      )}

      {/* ACTIVE ACTIVITY PANEL */}
      <div
        className="rounded-3xl border-2 bg-white p-5 sm:p-6 shadow-sm"
        style={{ borderColor: letter.borderHex }}
      >
        {/* ---------- 1. HEAR & LEARN ---------- */}
        {activeTab === 'learn' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-12">
              {/* Giant Clickable Upper & Lower Tiles */}
              <div className="flex flex-col gap-3 md:col-span-5">
                <p className="text-xs font-extrabold text-slate-600">
                  اضغط على الحرف لتسمع نطقه بوضوح:
                </p>
                <div className="grid grid-cols-2 gap-3" dir="ltr">
                  <button
                    type="button"
                    onClick={() => {
                      playPop(soundEnabled);
                      speakEnglish(letter.upper, soundEnabled, calmMode);
                      setHeardCount((c) => c + 1);
                    }}
                    className="flex flex-col items-center justify-center rounded-3xl border-4 bg-white py-6 shadow-sm transition-transform hover:scale-105 active:scale-95 cursor-pointer"
                    style={{ borderColor: letter.color, backgroundColor: letter.softBg }}
                  >
                    <span
                      className="font-en-display text-7xl font-bold leading-none"
                      style={{ color: letter.color }}
                    >
                      {letter.upper}
                    </span>
                    <span className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-slate-600">
                      <Volume2 className="h-3.5 w-3.5" /> Capital
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playPop(soundEnabled);
                      speakEnglish(letter.upper, soundEnabled, true);
                      setHeardCount((c) => c + 1);
                    }}
                    className="flex flex-col items-center justify-center rounded-3xl border-4 bg-white py-6 shadow-sm transition-transform hover:scale-105 active:scale-95 cursor-pointer"
                    style={{ borderColor: letter.borderHex }}
                  >
                    <span
                      className="font-en-display text-7xl font-bold leading-none"
                      style={{ color: letter.color }}
                    >
                      {letter.lower}
                    </span>
                    <span className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-slate-600">
                      <Volume2 className="h-3.5 w-3.5" /> Small
                    </span>
                  </button>
                </div>

                {/* Pronunciation & Phonics Card */}
                <div
                  className="rounded-2xl border p-4 text-center space-y-1.5"
                  style={{ borderColor: letter.borderHex, backgroundColor: letter.softBg }}
                >
                  <p className="text-xs font-bold text-slate-500">صوت الحرف (Phonics) والنطق بالعربية</p>
                  <p className="text-3xl font-extrabold" style={{ color: letter.color }}>
                    {phonics ? phonics.soundLabelAr : letter.arabicSound}
                  </p>
                  <p dir="ltr" className="text-sm font-bold text-slate-500">
                    {phonics ? phonics.ipa : letter.phoneticHint}
                  </p>
                  {phonics && (
                    <p className="text-xs font-extrabold text-slate-700 pt-1">
                      {phonics.explainAr}
                    </p>
                  )}
                </div>
              </div>

              {/* Word & Illustration Card */}
              <div className="flex flex-col items-center justify-between gap-4 rounded-3xl border-2 border-slate-100 bg-slate-50/70 p-5 md:col-span-7">
                <div className="flex flex-col items-center text-center">
                  <LetterIllustration letter={letter.upper} size={132} />
                  <h3 dir="ltr" className="mt-2 font-en-display text-4xl font-bold text-slate-900">
                    <span style={{ color: letter.color }}>{letter.upper}</span>
                    {letter.word.slice(1)}
                  </h3>
                  <p className="mt-1 text-lg font-extrabold text-slate-700">
                    {letter.arabicWord}
                  </p>
                  <p className="mt-2 max-w-md rounded-xl bg-white px-4 py-2 text-xs font-bold text-slate-600 shadow-xs">
                    {letter.funFactAr}
                  </p>
                </div>

                <div className="flex flex-wrap justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      speakLetterPhonics(letter.upper, soundEnabled, true, calmMode);
                      setHeardCount((c) => c + 1);
                    }}
                    className="flex items-center gap-2 rounded-2xl border-2 border-pink-400 bg-pink-50 px-5 py-3 text-sm font-extrabold text-pink-900 shadow-xs hover:bg-pink-100 cursor-pointer"
                  >
                    <Volume2 className="h-5 w-5" />
                    <span>نطق الحرف في كلمة ({phonics?.soundLabelAr || letter.upper} · {phonics?.exampleWord || letter.word})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      speakEnglish(letter.upper, soundEnabled, calmMode);
                      setHeardCount((c) => c + 1);
                    }}
                    className="flex items-center gap-2 rounded-2xl border-2 border-emerald-300 bg-emerald-50 px-5 py-3 text-sm font-extrabold text-emerald-900 hover:bg-emerald-100 cursor-pointer"
                  >
                    <Volume2 className="h-5 w-5" />
                    <span>اسم الحرف ({letter.upper})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      speakEnglish(`${letter.upper}, ${letter.word}`, soundEnabled, calmMode);
                      setHeardCount((c) => c + 1);
                    }}
                    className="flex items-center gap-2 rounded-2xl px-5 py-3 text-sm font-extrabold text-white shadow-sm hover:opacity-95 cursor-pointer"
                    style={{ backgroundColor: letter.color }}
                  >
                    <Volume2 className="h-5 w-5" />
                    <span>الحرف والكلمة</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      speakEnglish(`${letter.upper}... ${letter.word}`, soundEnabled, true);
                      setHeardCount((c) => c + 1);
                    }}
                    className="flex items-center gap-2 rounded-2xl border-2 border-sky-300 bg-sky-50 px-5 py-3 text-sm font-extrabold text-sky-900 hover:bg-sky-100 cursor-pointer"
                  >
                    <Volume2 className="h-5 w-5" />
                    <span>اسمع ببطء</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Interactive Animated Stroke Order Demo */}
            <div className="rounded-3xl border-2 border-dashed border-slate-200 bg-slate-50/50 p-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm font-extrabold text-slate-800">
                  كيف نكتب حرف {letter.upper}{letter.lower} خطوة بخطوة؟
                </h4>
                <button
                  type="button"
                  onClick={() => {
                    playPop(soundEnabled);
                    setDemoUpperPlaying(true);
                    setDemoLowerPlaying(true);
                  }}
                  className="flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-extrabold text-white hover:bg-slate-800 cursor-pointer"
                >
                  <Play className="h-3.5 w-3.5" />
                  <span>شاهد حركة الكتابة</span>
                </button>
              </div>
              <div className="grid grid-cols-2 place-items-center gap-3 sm:gap-4" dir="ltr">
                <div className="flex w-full flex-col items-center gap-2 rounded-2xl bg-white p-3 sm:p-4 shadow-xs border border-slate-100">
                  <StrokeGuide
                    strokes={letter.upperStrokes}
                    color={letter.color}
                    size={calmMode ? 200 : 184}
                    className="w-[140px] sm:w-[190px]"
                    showNumbers
                    playing={demoUpperPlaying}
                    onPlayEnd={() => setDemoUpperPlaying(false)}
                  />
                  <span className="text-xs font-extrabold text-slate-600">Capital {letter.upper}</span>
                </div>
                <div className="flex w-full flex-col items-center gap-2 rounded-2xl bg-white p-3 sm:p-4 shadow-xs border border-slate-100">
                  <StrokeGuide
                    strokes={letter.lowerStrokes}
                    color={letter.color}
                    size={calmMode ? 200 : 184}
                    className="w-[140px] sm:w-[190px]"
                    showNumbers
                    playing={demoLowerPlaying}
                    onPlayEnd={() => setDemoLowerPlaying(false)}
                  />
                  <span className="text-xs font-extrabold text-slate-600">Small {letter.lower}</span>
                </div>
              </div>
            </div>

            {/* Earn Star Button */}
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() =>
                  celebrate(
                    `أحسنت! تعلّمت حرف ${letter.upper}${letter.lower} وحصلت على النجمة الأولى!`,
                    'learn'
                  )
                }
                className="flex items-center gap-2 rounded-2xl bg-emerald-600 px-7 py-3.5 text-sm font-extrabold text-white shadow-md transition-transform hover:scale-[1.02] hover:bg-emerald-700 cursor-pointer"
              >
                <Star className="h-5 w-5 fill-yellow-300 text-yellow-200" />
                <span>
                  {letterProgress.learn
                    ? 'حصلت على نجمة هذا النشاط ✓'
                    : heardCount > 0
                      ? 'أتممت الاستماع — احصل على النجمة!'
                      : 'اضغط هنا بعد التعلّم للحصول على النجمة'}
                </span>
              </button>
            </div>
          </div>
        )}

        {/* ---------- 2. INTERACTIVE TRACING CANVAS ---------- */}
        {activeTab === 'trace' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3">
              {/* Mode selector */}
              <div className="flex items-center gap-1.5" dir="ltr">
                {[
                  { id: 'both', label: `${letter.upper} ${letter.lower}` },
                  { id: 'upper', label: letter.upper },
                  { id: 'lower', label: letter.lower },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setTraceMode(m.id as typeof traceMode);
                      setEraser(false);
                    }}
                    className={`rounded-xl px-3.5 py-2 font-en-display text-sm font-bold cursor-pointer ${
                      traceMode === m.id
                        ? 'bg-slate-900 text-white'
                        : 'bg-white text-slate-700 border border-slate-200'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              {/* Colors */}
              <div className="flex flex-wrap items-center gap-1.5">
                {TRACE_COLORS.map((c) => (
                  <button
                    key={c.hex}
                    type="button"
                    onClick={() => {
                      setTraceColor(c.hex);
                      setEraser(false);
                    }}
                    aria-label={c.label}
                    className={`h-8 w-8 rounded-full border-2 cursor-pointer transition-transform ${
                      traceColor === c.hex && !eraser ? 'scale-110 border-slate-900 ring-2 ring-slate-300' : 'border-white shadow-xs'
                    }`}
                    style={{ backgroundColor: c.hex }}
                  />
                ))}
              </div>

              {/* Brush / Eraser / Clear */}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setThickBrush((v) => !v)}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-extrabold text-slate-700 cursor-pointer"
                >
                  الخط: {thickBrush ? 'عريض' : 'عادي'}
                </button>
                <button
                  type="button"
                  onClick={() => setEraser((v) => !v)}
                  className={`flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-extrabold cursor-pointer ${
                    eraser ? 'bg-amber-200 text-amber-950' : 'border border-slate-200 bg-white text-slate-700'
                  }`}
                >
                  <Eraser className="h-4 w-4" />
                  <span>ممحاة</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setClearSignal((s) => s + 1);
                    setStrokeCount(0);
                    setAutoSpokeTrace(false);
                  }}
                  className="flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-extrabold text-rose-700 hover:bg-rose-100 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                  <span>مسح</span>
                </button>
              </div>
            </div>

            {/* Interactive Giant Ruled Drawing Pad (Phone, Tablet, Desktop & Smartboard) */}
            <div className="relative mx-auto h-[380px] w-full touch-none overscroll-none overflow-hidden rounded-3xl border-4 border-dashed border-sky-200 bg-white shadow-inner select-none sm:h-[460px] md:h-[520px] lg:h-[560px]">
              {/* Primary Ruled Lines */}
              <div className="pointer-events-none absolute inset-x-4 sm:inset-x-6 top-[16%] border-t-2 border-dashed border-sky-300" />
              <div className="pointer-events-none absolute inset-x-4 sm:inset-x-6 top-[50%] border-t-2 border-dashed border-rose-300" />
              <div className="pointer-events-none absolute inset-x-4 sm:inset-x-6 bottom-[14%] border-t-2 border-emerald-400" />

              {/* Giant Dotted Guide Letters Behind Canvas */}
              <div
                dir="ltr"
                className="pointer-events-none absolute inset-0 flex items-center justify-center gap-2 px-2 sm:gap-8"
              >
                {(traceMode === 'both' || traceMode === 'upper') && (
                  <StrokeGuide
                    strokes={letter.upperStrokes}
                    color={letter.color}
                    size={calmMode ? 360 : 340}
                    className={
                      traceMode === 'both'
                        ? 'w-[175px] sm:w-[255px] md:w-[310px] lg:w-[350px]'
                        : 'w-[255px] sm:w-[350px] md:w-[410px] lg:w-[450px]'
                    }
                    showNumbers
                    dotted
                  />
                )}
                {(traceMode === 'both' || traceMode === 'lower') && (
                  <StrokeGuide
                    strokes={letter.lowerStrokes}
                    color={letter.color}
                    size={calmMode ? 360 : 340}
                    className={
                      traceMode === 'both'
                        ? 'w-[175px] sm:w-[255px] md:w-[310px] lg:w-[350px]'
                        : 'w-[255px] sm:w-[350px] md:w-[410px] lg:w-[450px]'
                    }
                    showNumbers
                    dotted
                  />
                )}
              </div>

              <TracingCanvas
                storageKey={`interactive-trace-${letter.upper}-${traceMode}`}
                penColor={traceColor}
                penWidth={thickBrush ? 18 : 10}
                eraser={eraser}
                enabled
                clearSignal={clearSignal}
                onHasDrawing={setHasInk}
                onStrokeEnd={handleTraceStrokeEnd}
                className="relative z-10 h-full w-full"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs font-bold text-slate-500">
                اكتب بإصبعك أو القلم أو الفأرة فوق النقاط — ينطق الحرف تلقائياً عند إتمام التتبع! ({Math.min(strokeCount, expectedStrokes)}/{expectedStrokes})
              </p>
              <button
                type="button"
                onClick={() =>
                  celebrate(
                    `خطّك رائع جداً! أتممت تتبع حرف ${letter.upper}${letter.lower} وحصلت على نجمة!`,
                    'trace'
                  )
                }
                className="flex items-center gap-2 rounded-2xl bg-emerald-600 px-6 py-3 text-sm font-extrabold text-white shadow-sm hover:bg-emerald-700 cursor-pointer"
              >
                <Star className="h-5 w-5 fill-yellow-300 text-yellow-200" />
                <span>{hasInk ? 'أحسنت! سجّل النجمة' : 'سجّل نجمة التتبع'}</span>
              </button>
            </div>
          </div>
        )}

        {/* ---------- 3. REAL BRUSH LETTER COLORING + BONUS SHAPES ---------- */}
        {activeTab === 'color' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-2">
              <button
                type="button"
                onClick={() => {
                  playPop(soundEnabled);
                  setColorSubMode('brush');
                }}
                className={`rounded-xl px-4 py-2 text-xs font-extrabold cursor-pointer transition-all ${
                  colorSubMode === 'brush'
                    ? 'bg-pink-600 text-white shadow-xs'
                    : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                🖌️ تلوين الحرف بالفرشاة الحقيقية
              </button>
              <button
                type="button"
                onClick={() => {
                  playPop(soundEnabled);
                  setColorSubMode('shapes');
                }}
                className={`rounded-xl px-4 py-2 text-xs font-extrabold cursor-pointer transition-all ${
                  colorSubMode === 'shapes'
                    ? 'bg-violet-600 text-white shadow-xs'
                    : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                🎨 لعبة تلوين الأشكال ({shapeMeta.nameAr})
              </button>
            </div>

            {colorSubMode === 'brush' ? (
              <BrushLetterColoringGame
                letter={letter}
                soundEnabled={soundEnabled}
                calmMode={calmMode}
                embedded
                onLetterComplete={() => {
                  celebrate(
                    `فنان رائع! لوّنت حرف ${letter.upper}${letter.lower} بالفرشاة وحصلت على نجمة!`,
                    'color'
                  );
                }}
              />
            ) : (
              <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  لوّن كل <span style={{ color: letter.color }}>{shapeMeta.nameAr}</span> باللون المخصّص للحرف!
                </h3>
                <p className="text-xs font-semibold text-slate-500">
                  اختر لوناً من الأعلى ثم اضغط على الشكل المطابق لتلوينه.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setFreePaint((v) => !v);
                    setColorHint(null);
                  }}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-extrabold cursor-pointer ${
                    freePaint
                      ? 'border-violet-500 bg-violet-600 text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-700'
                  }`}
                >
                  {freePaint ? 'تلوين حر مفعّل ✓' : 'تحويل لتلوين حر'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFills({});
                    setColorHint(null);
                  }}
                  className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-extrabold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>إعادة</span>
                </button>
              </div>
            </div>

            {/* Progressive Interactive Color Legend (2, 3, or 4 learned letters only) */}
            <div
              className={`grid gap-2.5 ${
                colorLegend.length === 2
                  ? 'grid-cols-2'
                  : colorLegend.length === 3
                    ? 'grid-cols-3'
                    : 'grid-cols-2 sm:grid-cols-4'
              }`}
              dir="ltr"
            >
              {colorLegend.map((entry) => {
                const selected = selectedSwatch === entry.color;
                return (
                  <button
                    key={entry.char}
                    type="button"
                    onClick={() => {
                      playPop(soundEnabled);
                      setSelectedSwatch(entry.color);
                      setColorHint(null);
                    }}
                    className={`flex items-center justify-between rounded-2xl border-2 px-4 py-2.5 transition-all cursor-pointer ${
                      selected ? 'border-slate-900 bg-slate-50 ring-2 ring-slate-300 scale-[1.03]' : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <span className="font-en-display text-2xl font-bold text-slate-900">
                      {entry.char}
                    </span>
                    <div className="flex items-center gap-2" dir="rtl">
                      <span
                        className="h-7 w-7 rounded-full border-2 border-white shadow-sm ring-1 ring-slate-300"
                        style={{ backgroundColor: entry.color }}
                      />
                      <span className="text-xs font-extrabold text-slate-700">{entry.colorName}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {colorHint && (
              <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 text-center text-xs font-extrabold text-amber-900">
                {colorHint}
              </p>
            )}

            {/* Giant Unique Shape Grid (Responsive Phone/Tablet/Desktop) */}
            <div className="grid grid-cols-3 gap-2 rounded-3xl border-2 border-slate-100 bg-slate-50/70 p-3 sm:grid-cols-4 sm:gap-3 sm:p-4">
              {shapePool.map((ch, idx) => {
                const fill = fills[idx] || '#FFFFFF';
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleShapeTap(idx, ch)}
                    className="mx-auto flex aspect-square w-full max-w-[128px] items-center justify-center transition-transform hover:scale-105 active:scale-95 cursor-pointer"
                  >
                    <ColoringShapeSvg
                      shapeKey={letter.upper}
                      char={ch}
                      fill={fill}
                      isDarkFill={fill !== '#FFFFFF'}
                    />
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between text-xs font-extrabold text-slate-600">
              <span>تم تلوين {Object.keys(fills).length} من {shapePool.length} شكل</span>
              <span className="text-emerald-700">
                {Object.keys(fills).length === shapePool.length ? 'ممتاز! اكتمل التلوين ⭐' : 'كمّل التلوين لتربح النجمة!'}
              </span>
            </div>
              </>
            )}
          </div>
        )}

        {/* ---------- 4. LETTER HUNT GAME ---------- */}
        {activeTab === 'hunt' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  ابحث واضغط على كل حرف{' '}
                  <span dir="ltr" className="font-en-display text-xl" style={{ color: letter.color }}>
                    {letter.upper}
                  </span>{' '}
                  أو{' '}
                  <span dir="ltr" className="font-en-display text-xl" style={{ color: letter.color }}>
                    {letter.lower}
                  </span>
                </h3>
                <p className="text-xs font-semibold text-slate-500">
                  {(() => {
                    const left = totalTargets - foundIdx.length;
                    if (left <= 0) return 'أحسنت! وجدت كل الحروف المطلوبة!';
                    if (left === 1) return 'تبقى لك حرف واحد فقط!';
                    if (left === 2) return 'تبقى لك حرفان فقط!';
                    return `تبقى لك ${left} حروف فقط!`;
                  })()}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-emerald-50 px-3.5 py-1.5 text-xs font-extrabold text-emerald-800 border border-emerald-200 tabular-nums">
                  {foundIdx.length} / {totalTargets}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setFoundIdx([]);
                    setWrongIdx(null);
                  }}
                  className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-extrabold text-slate-700 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>إعادة</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4" dir="ltr">
              {huntTiles.map((ch, idx) => {
                const isFound = foundIdx.includes(idx);
                const isWrong = wrongIdx === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleHuntTap(idx, ch)}
                    className={`relative flex h-20 sm:h-28 items-center justify-center rounded-2xl sm:rounded-3xl border-4 font-en-display text-4xl sm:text-5xl font-bold shadow-xs transition-all cursor-pointer ${
                      isFound
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-700 scale-95'
                        : isWrong
                          ? 'border-amber-400 bg-amber-50 text-amber-800 -rotate-2'
                          : 'border-slate-200 bg-white text-slate-800 hover:border-sky-400 hover:scale-105'
                    }`}
                  >
                    <span>{ch}</span>
                    {isFound && (
                      <CheckCircle2 className="absolute right-2 top-2 h-6 w-6 text-emerald-600" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* ---------- 5. QUICK AUDIO QUIZ ---------- */}
        {activeTab === 'quiz' && (
          <div className="space-y-5">
            {quizDone ? (
              <div className="flex flex-col items-center gap-3 rounded-3xl border-2 border-emerald-200 bg-emerald-50/70 py-10 px-4 text-center">
                <Trophy className="h-16 w-16 text-amber-500" />
                <h3 className="text-2xl font-extrabold text-emerald-950">
                  أنت بطل حقيقي في حرف {letter.upper}!
                </h3>
                <p className="text-sm font-bold text-emerald-800">
                  حصلت على {qScore} / {quizQuestions.length} وأضفت نجمة جديدة إلى خريطتك!
                </p>
                <div className="mt-2 flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setQStep(0);
                      setQScore(0);
                      setQuizDone(false);
                      setQStatus('idle');
                    }}
                    className="rounded-xl border border-emerald-300 bg-white px-5 py-2.5 text-xs font-extrabold text-emerald-900 cursor-pointer"
                  >
                    إعادة الاختبار
                  </button>
                  {nextLetter && (
                    <button
                      type="button"
                      onClick={() => {
                        onSelectLetter(nextLetter.upper);
                        setActiveTab('learn');
                      }}
                      className="rounded-xl bg-emerald-600 px-6 py-2.5 text-xs font-extrabold text-white hover:bg-emerald-700 cursor-pointer"
                    >
                      انتقل لحرف {nextLetter.upper} ←
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-violet-100 px-3.5 py-1 text-xs font-extrabold text-violet-900">
                    سؤال {qStep + 1} من {quizQuestions.length}
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        speakLetterPhonics(letter.upper, soundEnabled, false, calmMode)
                      }
                      className="flex items-center gap-1.5 rounded-xl border border-pink-300 bg-pink-50 px-3 py-2 text-xs font-extrabold text-pink-900 hover:bg-pink-100 cursor-pointer"
                    >
                      <Volume2 className="h-4 w-4" />
                      <span>صوت الحرف ({phonics?.soundLabelAr || letter.upper})</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        speakEnglish(quizQuestions[qStep].speakText, soundEnabled, calmMode)
                      }
                      className="flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-sky-700 cursor-pointer"
                    >
                      <Volume2 className="h-4 w-4" />
                      <span>اسمع السؤال</span>
                    </button>
                  </div>
                </div>

                <div className="flex flex-col items-center gap-3 rounded-3xl border-2 border-slate-100 bg-slate-50/70 p-6 text-center">
                  {quizQuestions[qStep].showPicture && (
                    <LetterIllustration letter={letter.upper} size={104} />
                  )}
                  <h3 className="text-lg sm:text-xl font-extrabold text-slate-900">
                    {quizQuestions[qStep].promptAr}
                  </h3>
                  {qStatus === 'wrong' && (
                    <p className="text-xs font-extrabold text-amber-700">
                      محاولة قريبة جداً! جرّب خياراً آخر.
                    </p>
                  )}
                  {qStatus === 'right' && (
                    <p className="text-sm font-extrabold text-emerald-700">
                      إجابة صحيحة! أحسنت يا بطل!
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4" dir="ltr">
                  {quizQuestions[qStep].options.map((opt) => {
                    const isCorrect = opt === quizQuestions[qStep].correct;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => handleAnswerQuiz(opt)}
                        className={`flex h-20 sm:h-24 items-center justify-center rounded-2xl sm:rounded-3xl border-4 font-en-display text-4xl sm:text-5xl font-bold shadow-xs transition-transform cursor-pointer ${
                          qStatus === 'right' && isCorrect
                            ? 'border-emerald-500 bg-emerald-100 text-emerald-800 scale-105'
                            : 'border-slate-200 bg-white text-slate-900 hover:border-sky-400 hover:scale-105'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* Bottom Prev / Next Letter Bar */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          disabled={!prevLetter}
          onClick={() => prevLetter && onSelectLetter(prevLetter.upper)}
          className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3 text-xs font-extrabold text-slate-700 shadow-xs hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
        >
          <ChevronRight className="h-4 w-4" />
          <span>{prevLetter ? `الحرف السابق: ${prevLetter.upper}` : 'البداية'}</span>
        </button>

        <button
          type="button"
          disabled={!nextLetter}
          onClick={() => nextLetter && onSelectLetter(nextLetter.upper)}
          className="flex items-center gap-2 rounded-2xl bg-sky-600 px-5 py-3 text-xs font-extrabold text-white shadow-xs hover:bg-sky-700 disabled:opacity-40 cursor-pointer"
        >
          <span>{nextLetter ? `الحرف التالي: ${nextLetter.upper}` : 'النهاية'}</span>
          <ChevronLeft className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
