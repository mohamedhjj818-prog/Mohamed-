import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Eraser,
  Paintbrush,
  RotateCcw,
  Sparkles,
  Star,
  Volume2,
} from 'lucide-react';
import { ALPHABET, type LetterData } from '../../data/alphabet';
import {
  LETTER_PHONICS_MAP,
  playFanfare,
  playPop,
  speakEnglish,
  speakLetterPhonics,
} from '../../utils/interactiveAudio';

interface BrushLetterColoringGameProps {
  /** Optional locked letter (used inside InteractiveLetterStudio Tab 3). */
  letter?: LetterData;
  soundEnabled: boolean;
  calmMode: boolean;
  embedded?: boolean;
  onLetterComplete?: (upper: string) => void;
  onGameCompleted?: () => void;
}

const BRUSH_COLORS = [
  { id: '#E11D48', label: 'أحمر' },
  { id: '#F97316', label: 'برتقالي' },
  { id: '#FACC15', label: 'أصفر' },
  { id: '#10B981', label: 'أخضر' },
  { id: '#0EA5E9', label: 'سماوي' },
  { id: '#2563EB', label: 'أزرق' },
  { id: '#7C3AED', label: 'بنفسجي' },
  { id: '#EC4899', label: 'وردي' },
  { id: 'rainbow', label: 'قوس قزح' },
];

const BRUSH_SIZES = [
  { px: 18, label: 'رفيع' },
  { px: 32, label: 'متوسط' },
  { px: 50, label: 'عريض' },
];

const CANVAS_W = 800;
const CANVAS_H = 440;

function getDisplayText(letter: LetterData, mode: 'both' | 'upper' | 'lower'): string {
  if (mode === 'upper') return letter.upper;
  if (mode === 'lower') return letter.lower;
  return `${letter.upper} ${letter.lower}`;
}

export const BrushLetterColoringGame: React.FC<BrushLetterColoringGameProps> = ({
  letter: lockedLetter,
  soundEnabled,
  calmMode,
  embedded = false,
  onLetterComplete,
  onGameCompleted,
}) => {
  const [pickedUpper, setPickedUpper] = useState<string>(lockedLetter?.upper || 'A');
  const activeLetter =
    lockedLetter || ALPHABET.find((l) => l.upper === pickedUpper) || ALPHABET[0];

  const [caseMode, setCaseMode] = useState<'both' | 'upper' | 'lower'>('both');
  const [brushColor, setBrushColor] = useState<string>(BRUSH_COLORS[0].id);
  const [brushSize, setBrushSize] = useState<number>(32);
  const [eraser, setEraser] = useState<boolean>(false);
  const [coverage, setCoverage] = useState<number>(0);
  const [completed, setCompleted] = useState<boolean>(false);

  const displayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const paintCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const maskCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const outlineCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const isDrawingRef = useRef<boolean>(false);
  const lastPtRef = useRef<{ x: number; y: number } | null>(null);
  const hueRef = useRef<number>(0);
  const maskTotalPixelsRef = useRef<number>(1);
  const completedRef = useRef<boolean>(false);

  const drawTextConfig = useCallback((text: string) => {
    const fontSize = text.length > 1 ? 285 : 345;
    return {
      font: `900 ${fontSize}px "Fredoka", "Nunito", "Arial Rounded MT Bold", system-ui, sans-serif`,
      x: CANVAS_W / 2,
      y: CANVAS_H / 2 + 12,
    };
  }, []);

  const compositeDisplay = useCallback(() => {
    const disp = displayCanvasRef.current;
    const paint = paintCanvasRef.current;
    const mask = maskCanvasRef.current;
    const outline = outlineCanvasRef.current;
    if (!disp || !paint || !mask || !outline) return;
    const ctx = disp.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

    // Subtle light card background
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // Soft dashed primary lines for orientation
    ctx.save();
    ctx.setLineDash([10, 10]);
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#BAE6FD';
    ctx.beginPath();
    ctx.moveTo(28, CANVAS_H * 0.17);
    ctx.lineTo(CANVAS_W - 28, CANVAS_H * 0.17);
    ctx.stroke();

    ctx.strokeStyle = '#FECDD3';
    ctx.beginPath();
    ctx.moveTo(28, CANVAS_H * 0.5);
    ctx.lineTo(CANVAS_W - 28, CANVAS_H * 0.5);
    ctx.stroke();

    ctx.setLineDash([]);
    ctx.strokeStyle = '#86EFAC';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(28, CANVAS_H * 0.84);
    ctx.lineTo(CANVAS_W - 28, CANVAS_H * 0.84);
    ctx.stroke();
    ctx.restore();

    // 1. White interior mask of hollow letter
    ctx.drawImage(mask, 0, 0);

    // 2. User brush strokes clipped strictly inside the letter mask
    ctx.save();
    const temp = document.createElement('canvas');
    temp.width = CANVAS_W;
    temp.height = CANVAS_H;
    const tCtx = temp.getContext('2d');
    if (tCtx) {
      tCtx.drawImage(paint, 0, 0);
      tCtx.globalCompositeOperation = 'destination-in';
      tCtx.drawImage(mask, 0, 0);
      ctx.drawImage(temp, 0, 0);
    }
    ctx.restore();

    // 3. Crisp dark outline on top so brush strokes stay razor-sharp inside
    ctx.drawImage(outline, 0, 0);
  }, []);

  const rebuildLetterLayers = useCallback(
    (resetPaint: boolean) => {
      const text = getDisplayText(activeLetter, caseMode);
      const { font, x, y } = drawTextConfig(text);

      // Mask canvas (solid white fill strictly representing inside of letters)
      const mask = document.createElement('canvas');
      mask.width = CANVAS_W;
      mask.height = CANVAS_H;
      const mCtx = mask.getContext('2d', { willReadFrequently: true });
      if (mCtx) {
        mCtx.clearRect(0, 0, CANVAS_W, CANVAS_H);
        mCtx.font = font;
        mCtx.textAlign = 'center';
        mCtx.textBaseline = 'middle';
        mCtx.fillStyle = '#FFFFFF';
        mCtx.fillText(text, x, y);

        // Count inside pixels (sampling every 4th pixel for speed)
        const data = mCtx.getImageData(0, 0, CANVAS_W, CANVAS_H).data;
        let count = 0;
        for (let i = 3; i < data.length; i += 16) {
          if (data[i] > 180) count++;
        }
        maskTotalPixelsRef.current = Math.max(1, count);
      }
      maskCanvasRef.current = mask;

      // Outline canvas (crisp border around letter + faint inner dots hint)
      const outline = document.createElement('canvas');
      outline.width = CANVAS_W;
      outline.height = CANVAS_H;
      const oCtx = outline.getContext('2d');
      if (oCtx) {
        oCtx.clearRect(0, 0, CANVAS_W, CANVAS_H);
        oCtx.font = font;
        oCtx.textAlign = 'center';
        oCtx.textBaseline = 'middle';
        oCtx.lineJoin = 'round';
        oCtx.lineCap = 'round';
        // Outer colored halo outline
        oCtx.strokeStyle = activeLetter.color;
        oCtx.lineWidth = 10;
        oCtx.strokeText(text, x, y);
        // Inner crisp dark edge
        oCtx.strokeStyle = '#0F172A';
        oCtx.lineWidth = 3.5;
        oCtx.strokeText(text, x, y);
      }
      outlineCanvasRef.current = outline;

      if (resetPaint || !paintCanvasRef.current) {
        const paint = document.createElement('canvas');
        paint.width = CANVAS_W;
        paint.height = CANVAS_H;
        paintCanvasRef.current = paint;
        setCoverage(0);
        setCompleted(false);
        completedRef.current = false;
      }

      compositeDisplay();
    },
    [activeLetter, caseMode, compositeDisplay, drawTextConfig]
  );

  // Rebuild whenever letter or caseMode changes
  useEffect(() => {
    rebuildLetterLayers(true);
    // Ensure Fredoka webfont renders nicely after load
    let cancelled = false;
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) rebuildLetterLayers(false);
      });
    }
    return () => {
      cancelled = true;
    };
  }, [activeLetter.upper, caseMode, rebuildLetterLayers]);

  const computeCoverage = useCallback(() => {
    const mask = maskCanvasRef.current;
    const paint = paintCanvasRef.current;
    if (!mask || !paint) return 0;
    const mCtx = mask.getContext('2d', { willReadFrequently: true });
    const pCtx = paint.getContext('2d', { willReadFrequently: true });
    if (!mCtx || !pCtx) return 0;

    const mData = mCtx.getImageData(0, 0, CANVAS_W, CANVAS_H).data;
    const pData = pCtx.getImageData(0, 0, CANVAS_W, CANVAS_H).data;
    let painted = 0;
    for (let i = 3; i < mData.length; i += 16) {
      if (mData[i] > 180 && pData[i] > 120) painted++;
    }
    const pct = Math.min(100, Math.round((painted / maskTotalPixelsRef.current) * 100));
    setCoverage(pct);

    if (pct >= 55 && !completedRef.current) {
      completedRef.current = true;
      setCompleted(true);
      playFanfare(soundEnabled);
      speakLetterPhonics(activeLetter.upper, soundEnabled, true, calmMode);
      onLetterComplete?.(activeLetter.upper);
      onGameCompleted?.();
    }
    return pct;
  }, [activeLetter.upper, calmMode, onGameCompleted, onLetterComplete, soundEnabled]);

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * CANVAS_W,
      y: ((e.clientY - rect.top) / rect.height) * CANVAS_H,
    };
  };

  const paintSegment = (
    from: { x: number; y: number },
    to: { x: number; y: number }
  ) => {
    const paint = paintCanvasRef.current;
    if (!paint) return;
    const ctx = paint.getContext('2d');
    if (!ctx) return;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = brushSize;

    if (eraser) {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.strokeStyle = 'rgba(0,0,0,1)';
    } else {
      ctx.globalCompositeOperation = 'source-over';
      if (brushColor === 'rainbow') {
        hueRef.current = (hueRef.current + 6) % 360;
        ctx.strokeStyle = `hsl(${hueRef.current}, 92%, 52%)`;
      } else {
        ctx.strokeStyle = brushColor;
      }
    }

    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x + 0.1, to.y + 0.1);
    ctx.stroke();
    ctx.restore();

    compositeDisplay();
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = getCanvasPoint(e);
    isDrawingRef.current = true;
    lastPtRef.current = pt;
    paintSegment(pt, pt);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || !lastPtRef.current) return;
    e.preventDefault();
    const pt = getCanvasPoint(e);
    paintSegment(lastPtRef.current, pt);
    lastPtRef.current = pt;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    isDrawingRef.current = false;
    lastPtRef.current = null;
    computeCoverage();
  };

  const handleClear = () => {
    playPop(soundEnabled);
    rebuildLetterLayers(true);
  };

  const handleManualAward = () => {
    if (!completedRef.current) {
      completedRef.current = true;
      setCompleted(true);
    }
    playFanfare(soundEnabled);
    speakLetterPhonics(activeLetter.upper, soundEnabled, true, calmMode);
    onLetterComplete?.(activeLetter.upper);
    onGameCompleted?.();
  };

  const phonics = LETTER_PHONICS_MAP[activeLetter.upper];

  return (
    <div
      className={
        embedded
          ? 'space-y-4'
          : 'rounded-3xl border-2 border-pink-200 bg-white p-4 sm:p-6 shadow-sm space-y-4'
      }
      dir="rtl"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="flex items-center gap-2 text-base sm:text-lg font-extrabold text-slate-900">
            <Paintbrush className="h-5 w-5 text-pink-600" />
            <span>
              لوّن حرف{' '}
              <span dir="ltr" className="font-en-display text-xl" style={{ color: activeLetter.color }}>
                {activeLetter.upper}{activeLetter.lower}
              </span>{' '}
              بالفرشاة الحقيقية!
            </span>
          </h3>
          <p className="text-xs font-semibold text-slate-500">
            مرّر إصبعك أو الفأرة داخل الحرف لتلوينه بنفسك — اللون لا يخرج أبداً خارج حدود الحرف!
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => speakLetterPhonics(activeLetter.upper, soundEnabled, true, calmMode)}
            className="flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-extrabold text-emerald-900 hover:bg-emerald-100 cursor-pointer"
          >
            <Volume2 className="h-4 w-4" />
            <span>صوت الحرف ({phonics?.soundLabelAr})</span>
          </button>
          <button
            type="button"
            onClick={() => speakEnglish(`${activeLetter.upper}, ${activeLetter.word}`, soundEnabled, calmMode)}
            className="flex items-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-extrabold text-sky-900 hover:bg-sky-100 cursor-pointer"
          >
            <Volume2 className="h-4 w-4" />
            <span>{activeLetter.upper} — {activeLetter.word}</span>
          </button>
        </div>
      </div>

      {/* Standalone Letter Picker */}
      {!lockedLetter && (
        <div className="flex gap-1.5 overflow-x-auto pb-1" dir="ltr">
          {ALPHABET.map((item) => {
            const active = item.upper === activeLetter.upper;
            return (
              <button
                key={item.upper}
                type="button"
                onClick={() => {
                  playPop(soundEnabled);
                  setPickedUpper(item.upper);
                }}
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 font-en-display text-lg font-bold transition-all cursor-pointer ${
                  active
                    ? 'scale-105 border-transparent text-white shadow-sm'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-white'
                }`}
                style={active ? { backgroundColor: item.color } : undefined}
              >
                {item.upper}
              </button>
            );
          })}
        </div>
      )}

      {/* Toolbar: Case Mode + Colors + Brush Size + Eraser + Clear */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3">
        {/* Case selector */}
        <div className="flex items-center gap-1.5" dir="ltr">
          {[
            { id: 'both', label: `${activeLetter.upper}${activeLetter.lower}` },
            { id: 'upper', label: activeLetter.upper },
            { id: 'lower', label: activeLetter.lower },
          ].map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                playPop(soundEnabled);
                setCaseMode(m.id as 'both' | 'upper' | 'lower');
              }}
              className={`rounded-xl px-3 py-1.5 font-en-display text-sm font-bold cursor-pointer ${
                caseMode === m.id
                  ? 'bg-slate-900 text-white'
                  : 'border border-slate-200 bg-white text-slate-700'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        {/* Palette */}
        <div className="flex flex-wrap items-center gap-1.5">
          {BRUSH_COLORS.map((c) => {
            const selected = !eraser && brushColor === c.id;
            return (
              <button
                key={c.id}
                type="button"
                aria-label={c.label}
                title={c.label}
                onClick={() => {
                  playPop(soundEnabled);
                  setBrushColor(c.id);
                  setEraser(false);
                }}
                className={`h-8 w-8 rounded-full border-2 transition-transform cursor-pointer ${
                  selected
                    ? 'scale-115 border-slate-900 ring-2 ring-slate-300'
                    : 'border-white shadow-xs hover:scale-105'
                }`}
                style={{
                  background:
                    c.id === 'rainbow'
                      ? 'conic-gradient(red, orange, yellow, green, cyan, blue, violet, red)'
                      : c.id,
                }}
              />
            );
          })}
        </div>

        {/* Sizes + Tools */}
        <div className="flex flex-wrap items-center gap-1.5">
          {BRUSH_SIZES.map((s) => (
            <button
              key={s.px}
              type="button"
              onClick={() => {
                playPop(soundEnabled);
                setBrushSize(s.px);
                setEraser(false);
              }}
              className={`rounded-xl border px-2.5 py-1.5 text-xs font-extrabold cursor-pointer ${
                !eraser && brushSize === s.px
                  ? 'border-pink-500 bg-pink-600 text-white'
                  : 'border-slate-200 bg-white text-slate-700'
              }`}
            >
              {s.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              playPop(soundEnabled);
              setEraser((v) => !v);
            }}
            className={`flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-extrabold cursor-pointer ${
              eraser
                ? 'border-amber-500 bg-amber-200 text-amber-950'
                : 'border-slate-200 bg-white text-slate-700'
            }`}
          >
            <Eraser className="h-3.5 w-3.5" />
            <span>ممحاة</span>
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-extrabold text-rose-700 hover:bg-rose-100 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>مسح</span>
          </button>
        </div>
      </div>

      {/* Clipped Brush Canvas */}
      <div className="relative overflow-hidden rounded-3xl border-4 border-dashed border-pink-200 bg-slate-50 shadow-inner touch-none overscroll-none select-none">
        <canvas
          ref={displayCanvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="block h-auto w-full cursor-crosshair touch-none"
        />
      </div>

      {/* Progress bar & reward */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-1 min-w-[200px] items-center gap-3">
          <div className="h-3.5 flex-1 overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${coverage}%`,
                backgroundColor: completed ? '#10B981' : activeLetter.color,
              }}
            />
          </div>
          <span className="text-xs font-extrabold text-slate-700 tabular-nums shrink-0">
            نسبة التلوين: {coverage}%
          </span>
        </div>

        <button
          type="button"
          onClick={handleManualAward}
          className={`flex items-center gap-2 rounded-2xl px-5 py-2.5 text-xs font-extrabold text-white shadow-sm cursor-pointer transition-transform hover:scale-[1.02] ${
            completed ? 'bg-emerald-600' : 'bg-pink-600 hover:bg-pink-700'
          }`}
        >
          {completed ? (
            <>
              <Sparkles className="h-4 w-4 text-yellow-200" />
              <span>رائع! اكتمل تلوين الحرف ⭐</span>
            </>
          ) : (
            <>
              <Star className="h-4 w-4 fill-yellow-300 text-yellow-200" />
              <span>أتممت التلوين — سجّل النجمة</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
