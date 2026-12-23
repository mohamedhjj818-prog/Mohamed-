import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Download,
  Eraser,
  Paintbrush,
  PencilRuler,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {
  playFanfare,
  playPop,
  playSuccess,
} from '../../utils/interactiveAudio';

interface DotDrawAndColorGameProps {
  soundEnabled: boolean;
  calmMode: boolean;
  onGameCompleted: () => void;
}

interface DotScene {
  id: string;
  nameAr: string;
  emoji: string;
  /** Dots in 0..400 x 0..320 coordinate space */
  dots: [number, number][];
  /** Close the last dot back to dot 1? */
  closeLoop: boolean;
  /** Clean crisp decorative SVG details shown in full after tracing */
  detailSvg: React.ReactNode;
  /** Same details drawn cleanly on export canvas */
  exportDetails: (ctx: CanvasRenderingContext2D) => void;
  /** Accent line color during tracing */
  accentColor: string;
}

const W = 400;
const H = 320;

const PAINT_COLORS = [
  '#EF4444',
  '#F97316',
  '#FACC15',
  '#22C55E',
  '#10B981',
  '#06B6D4',
  '#3B82F6',
  '#8B5CF6',
  '#EC4899',
  '#92400E',
  '#0F172A',
];

const SCENES: DotScene[] = [
  {
    id: 'fish',
    nameAr: 'سمكة البحر',
    emoji: '🐟',
    accentColor: '#0284C7',
    closeLoop: true,
    dots: [
      [85, 160],
      [130, 108],
      [205, 92],
      [268, 128],
      [328, 92],
      [318, 160],
      [328, 228],
      [268, 192],
      [205, 228],
      [130, 212],
    ],
    detailSvg: (
      <>
        <circle cx="138" cy="144" r="10" fill="#FFFFFF" stroke="#0F172A" strokeWidth="4" />
        <circle cx="134" cy="144" r="4.5" fill="#0F172A" />
        <path d="M 96 174 Q 112 186 128 175" fill="none" stroke="#0F172A" strokeWidth="4" strokeLinecap="round" />
        <path d="M 192 128 Q 178 160 192 192" fill="none" stroke="#0F172A" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M 225 135 Q 214 160 225 185" fill="none" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" />
        <circle cx="62" cy="112" r="9" fill="none" stroke="#0EA5E9" strokeWidth="3" />
        <circle cx="48" cy="82" r="6" fill="none" stroke="#0EA5E9" strokeWidth="3" />
        <circle cx="66" cy="56" r="4.5" fill="none" stroke="#0EA5E9" strokeWidth="2.5" />
      </>
    ),
    exportDetails: (ctx) => {
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(138, 144, 10, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(134, 144, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = '#0F172A';
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(96, 174);
      ctx.quadraticCurveTo(112, 186, 128, 175);
      ctx.stroke();
    },
  },
  {
    id: 'cat',
    nameAr: 'قطة لطيفة',
    emoji: '🐱',
    accentColor: '#9333EA',
    closeLoop: true,
    dots: [
      [126, 118],
      [122, 54],
      [172, 92],
      [228, 92],
      [278, 54],
      [274, 118],
      [292, 176],
      [262, 232],
      [200, 250],
      [138, 232],
      [108, 176],
    ],
    detailSvg: (
      <>
        <circle cx="164" cy="158" r="10" fill="#0F172A" />
        <circle cx="236" cy="158" r="10" fill="#0F172A" />
        <circle cx="167" cy="154" r="3" fill="#FFFFFF" />
        <circle cx="239" cy="154" r="3" fill="#FFFFFF" />
        <polygon points="190,180 210,180 200,192" fill="#EC4899" stroke="#0F172A" strokeWidth="2.5" />
        <path d="M 200 192 Q 186 210 172 198 M 200 192 Q 214 210 228 198" fill="none" stroke="#0F172A" strokeWidth="4" strokeLinecap="round" />
        <path d="M 122 178 L 76 170 M 122 194 L 74 198 M 278 178 L 324 170 M 278 194 L 326 198" stroke="#0F172A" strokeWidth="3.5" strokeLinecap="round" />
      </>
    ),
    exportDetails: (ctx) => {
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.arc(164, 158, 10, 0, Math.PI * 2);
      ctx.arc(236, 158, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(122, 178);
      ctx.lineTo(76, 170);
      ctx.moveTo(122, 194);
      ctx.lineTo(74, 198);
      ctx.moveTo(278, 178);
      ctx.lineTo(324, 170);
      ctx.moveTo(278, 194);
      ctx.lineTo(326, 198);
      ctx.stroke();
    },
  },
  {
    id: 'butterfly',
    nameAr: 'فراشة جميلة',
    emoji: '🦋',
    accentColor: '#EC4899',
    closeLoop: true,
    dots: [
      [200, 128],
      [130, 62],
      [70, 96],
      [96, 166],
      [126, 224],
      [176, 250],
      [200, 206],
      [224, 250],
      [274, 224],
      [304, 166],
      [330, 96],
      [270, 62],
    ],
    detailSvg: (
      <>
        <ellipse cx="200" cy="166" rx="14" ry="52" fill="#FFFFFF" stroke="#0F172A" strokeWidth="4" />
        <circle cx="200" cy="108" r="14" fill="#FFFFFF" stroke="#0F172A" strokeWidth="4" />
        <path d="M 192 96 Q 178 60 162 56 M 208 96 Q 222 60 238 56" fill="none" stroke="#0F172A" strokeWidth="4" strokeLinecap="round" />
        <circle cx="132" cy="122" r="16" fill="none" stroke="#0F172A" strokeWidth="3.5" />
        <circle cx="268" cy="122" r="16" fill="none" stroke="#0F172A" strokeWidth="3.5" />
        <circle cx="152" cy="204" r="10" fill="none" stroke="#0F172A" strokeWidth="3" />
        <circle cx="248" cy="204" r="10" fill="none" stroke="#0F172A" strokeWidth="3" />
      </>
    ),
    exportDetails: (ctx) => {
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(200, 166, 14, 52, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(200, 108, 14, 0, Math.PI * 2);
      ctx.stroke();
    },
  },
  {
    id: 'turtle',
    nameAr: 'سلحفاة سعيدة',
    emoji: '🐢',
    accentColor: '#059669',
    closeLoop: true,
    dots: [
      [112, 198],
      [130, 134],
      [182, 98],
      [244, 102],
      [288, 142],
      [300, 196],
      [338, 178],
      [346, 150],
      [318, 146],
      [300, 196],
      [272, 232],
      [140, 232],
    ],
    detailSvg: (
      <>
        <circle cx="328" cy="160" r="4.5" fill="#0F172A" />
        <path d="M 112 198 Q 84 202 88 216 Q 108 220 140 218" fill="none" stroke="#0F172A" strokeWidth="4" strokeLinecap="round" />
        <rect x="148" y="218" width="28" height="28" rx="10" fill="none" stroke="#0F172A" strokeWidth="4" />
        <rect x="242" y="218" width="28" height="28" rx="10" fill="none" stroke="#0F172A" strokeWidth="4" />
        <polygon points="182,140 232,140 250,176 232,208 182,208 164,176" fill="none" stroke="#0F172A" strokeWidth="3.5" />
      </>
    ),
    exportDetails: (ctx) => {
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(328, 160, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = '#0F172A';
      ctx.fill();
      ctx.strokeRect(148, 218, 28, 28);
      ctx.strokeRect(242, 218, 28, 28);
    },
  },
  {
    id: 'house',
    nameAr: 'بيت وحديقة وشمس',
    emoji: '🏡',
    accentColor: '#D97706',
    closeLoop: true,
    dots: [
      [110, 250],
      [110, 152],
      [88, 152],
      [200, 68],
      [312, 152],
      [290, 152],
      [290, 250],
      [224, 250],
      [224, 192],
      [176, 192],
      [176, 250],
    ],
    detailSvg: (
      <>
        <rect x="130" y="168" width="32" height="32" rx="4" fill="none" stroke="#0F172A" strokeWidth="4" />
        <rect x="238" y="168" width="32" height="32" rx="4" fill="none" stroke="#0F172A" strokeWidth="4" />
        <line x1="146" y1="168" x2="146" y2="200" stroke="#0F172A" strokeWidth="3" />
        <line x1="254" y1="168" x2="254" y2="200" stroke="#0F172A" strokeWidth="3" />
        <circle cx="338" cy="54" r="24" fill="none" stroke="#F59E0B" strokeWidth="4" />
        <path d="M 338 18 L 338 26 M 338 82 L 338 90 M 302 54 L 310 54 M 366 54 L 374 54" stroke="#F59E0B" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M 28 250 Q 200 242 372 250" fill="none" stroke="#16A34A" strokeWidth="4" strokeLinecap="round" />
        <circle cx="56" cy="182" r="26" fill="none" stroke="#0F172A" strokeWidth="3.5" />
        <line x1="56" y1="208" x2="56" y2="250" stroke="#0F172A" strokeWidth="4" />
      </>
    ),
    exportDetails: (ctx) => {
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 4;
      ctx.strokeRect(130, 168, 32, 32);
      ctx.strokeRect(238, 168, 32, 32);
      ctx.strokeStyle = '#F59E0B';
      ctx.beginPath();
      ctx.arc(338, 54, 24, 0, Math.PI * 2);
      ctx.stroke();
    },
  },
  {
    id: 'boat',
    nameAr: 'قارب في البحر',
    emoji: '⛵',
    accentColor: '#2563EB',
    closeLoop: true,
    dots: [
      [76, 206],
      [324, 206],
      [288, 256],
      [112, 256],
      [76, 206],
      [196, 206],
      [196, 56],
      [294, 186],
      [196, 186],
      [196, 86],
      [118, 186],
    ],
    detailSvg: (
      <>
        <path d="M 30 264 Q 80 248 130 264 T 230 264 T 330 264 T 375 256" fill="none" stroke="#0EA5E9" strokeWidth="4" strokeLinecap="round" />
        <path d="M 48 286 Q 98 270 148 286 T 248 286 T 348 286" fill="none" stroke="#0284C7" strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="80" cy="68" r="22" fill="none" stroke="#F59E0B" strokeWidth="4" />
        <path d="M 294 64 Q 308 50 322 64 Q 336 50 350 64" fill="none" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" />
      </>
    ),
    exportDetails: (ctx) => {
      ctx.strokeStyle = '#0EA5E9';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(30, 264);
      ctx.quadraticCurveTo(100, 246, 200, 264);
      ctx.quadraticCurveTo(300, 282, 375, 256);
      ctx.stroke();
      ctx.strokeStyle = '#F59E0B';
      ctx.beginPath();
      ctx.arc(80, 68, 22, 0, Math.PI * 2);
      ctx.stroke();
    },
  },
];

export const DotDrawAndColorGame: React.FC<DotDrawAndColorGameProps> = ({
  soundEnabled,
  onGameCompleted,
}) => {
  const [sceneIdx, setSceneIdx] = useState<number>(0);
  const [phase, setPhase] = useState<'dots' | 'color'>('dots');
  const [nextDotIdx, setNextDotIdx] = useState<number>(1);
  const [connectedCount, setConnectedCount] = useState<number>(1);
  const [paintColor, setPaintColor] = useState<string>(PAINT_COLORS[2]);
  const [brushPx, setBrushPx] = useState<number>(20);
  const [eraser, setEraser] = useState<boolean>(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef<boolean>(false);
  const lastPtRef = useRef<{ x: number; y: number } | null>(null);

  const scene = SCENES[sceneIdx];

  const clearPaintCanvas = useCallback(() => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);
  }, []);

  useEffect(() => {
    setPhase('dots');
    setNextDotIdx(1);
    setConnectedCount(1);
    clearPaintCanvas();
  }, [sceneIdx, clearPaintCanvas]);

  const finishDots = useCallback(() => {
    setConnectedCount(scene.dots.length + (scene.closeLoop ? 1 : 0));
    setPhase('color');
    playFanfare(soundEnabled);
    onGameCompleted();
  }, [onGameCompleted, scene.closeLoop, scene.dots.length, soundEnabled]);

  const handleDotClick = (idx: number) => {
    if (phase !== 'dots') return;
    // Allow tapping dot 0 at end to close the loop
    if (nextDotIdx >= scene.dots.length && scene.closeLoop && idx === 0) {
      finishDots();
      return;
    }
    if (idx === nextDotIdx) {
      playSuccess(soundEnabled);
      const next = nextDotIdx + 1;
      setNextDotIdx(next);
      setConnectedCount(next);
      if (next >= scene.dots.length && !scene.closeLoop) {
        finishDots();
      }
    } else {
      playPop(soundEnabled);
    }
  };

  // Drag-to-connect helper for smooth tracing
  const handleSvgPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (phase !== 'dots' || e.buttons === 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * W;
    const y = ((e.clientY - rect.top) / rect.height) * H;

    const targetIdx =
      nextDotIdx >= scene.dots.length && scene.closeLoop ? 0 : nextDotIdx;
    const targetDot = scene.dots[targetIdx];
    if (!targetDot) return;
    const dist = Math.hypot(x - targetDot[0], y - targetDot[1]);
    if (dist < 26) {
      handleDotClick(targetIdx);
    }
  };

  /* ---------- PHASE 2: FREE BRUSH COLORING ---------- */
  const getPt = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * W,
      y: ((e.clientY - rect.top) / rect.height) * H,
    };
  };

  const drawStroke = (a: { x: number; y: number }, b: { x: number; y: number }) => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = brushPx;
    if (eraser) {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.strokeStyle = 'rgba(0,0,0,1)';
    } else {
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = paintColor;
    }
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x + 0.1, b.y + 0.1);
    ctx.stroke();
    ctx.restore();
  };

  const handleDownloadPng = () => {
    const exportC = document.createElement('canvas');
    exportC.width = W * 2;
    exportC.height = H * 2;
    const ctx = exportC.getContext('2d');
    if (!ctx) return;
    ctx.scale(2, 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, W, H);
    if (canvasRef.current) ctx.drawImage(canvasRef.current, 0, 0, W, H);

    // Draw crisp outline on top
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 4.5;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.beginPath();
    scene.dots.forEach(([x, y], i) => {
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    if (scene.closeLoop) ctx.closePath();
    ctx.stroke();
    scene.exportDetails(ctx);

    const a = document.createElement('a');
    a.href = exportC.toDataURL('image/png');
    a.download = `my-drawing-${scene.id}.png`;
    a.click();
    playPop(soundEnabled);
  };

  // Build traced polyline string
  const tracedPoints = scene.dots
    .slice(0, Math.min(connectedCount, scene.dots.length))
    .map(([x, y]) => `${x},${y}`)
    .concat(connectedCount > scene.dots.length && scene.closeLoop ? [`${scene.dots[0][0]},${scene.dots[0][1]}`] : [])
    .join(' ');

  const targetDotIdx =
    nextDotIdx >= scene.dots.length && scene.closeLoop ? 0 : nextDotIdx;

  return (
    <div className="rounded-3xl border-2 border-amber-200 bg-white p-4 sm:p-6 shadow-sm space-y-4" dir="rtl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-extrabold text-slate-900">
            ارسم بالنقط ثم لوّن: {scene.emoji} {scene.nameAr}
          </h3>
          <p className="text-xs font-semibold text-slate-500">
            {phase === 'dots'
              ? `الخطوة 1: اضغط أو اسحب بين النقط المرقّمة بالترتيب (1 ← 2 ← 3 ...) لإكمال الرسم!`
              : 'الخطوة 2: أحسنت! الآن استخدم الألوان والفرشاة لتلوين رسمتك الجميلة بحرية!'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {phase === 'dots' ? (
            <button
              type="button"
              onClick={finishDots}
              className="flex items-center gap-1 rounded-xl bg-pink-600 px-3 py-1.5 text-xs font-extrabold text-white hover:bg-pink-700 cursor-pointer"
            >
              <Paintbrush className="h-3.5 w-3.5" />
              <span>انتقل للتلوين مباشرة</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                playPop(soundEnabled);
                setPhase('dots');
                setNextDotIdx(1);
                setConnectedCount(1);
                clearPaintCanvas();
              }}
              className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-extrabold text-slate-700 cursor-pointer"
            >
              <PencilRuler className="h-3.5 w-3.5" />
              <span>إعادة تتبع النقط</span>
            </button>
          )}
        </div>
      </div>

      {/* Scene Picker */}
      <div className="flex flex-wrap gap-2">
        {SCENES.map((s, idx) => (
          <button
            key={s.id}
            type="button"
            onClick={() => {
              playPop(soundEnabled);
              setSceneIdx(idx);
            }}
            className={`flex items-center gap-1.5 rounded-xl border-2 px-3 py-1.5 text-xs font-extrabold cursor-pointer ${
              idx === sceneIdx
                ? 'border-amber-500 bg-amber-500 text-white shadow-xs'
                : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-white'
            }`}
          >
            <span className="text-base">{s.emoji}</span>
            <span>{s.nameAr}</span>
          </button>
        ))}
      </div>

      {phase === 'color' && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {PAINT_COLORS.map((hex) => (
              <button
                key={hex}
                type="button"
                aria-label={hex}
                onClick={() => {
                  playPop(soundEnabled);
                  setPaintColor(hex);
                  setEraser(false);
                }}
                className={`h-7 w-7 rounded-full border-2 cursor-pointer transition-transform ${
                  !eraser && paintColor === hex
                    ? 'scale-115 border-slate-900 ring-2 ring-slate-300'
                    : 'border-white shadow-xs'
                }`}
                style={{ backgroundColor: hex }}
              />
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { px: 10, label: 'رفيع' },
              { px: 20, label: 'متوسط' },
              { px: 34, label: 'عريض' },
            ].map((b) => (
              <button
                key={b.px}
                type="button"
                onClick={() => {
                  playPop(soundEnabled);
                  setBrushPx(b.px);
                  setEraser(false);
                }}
                className={`rounded-xl border px-2.5 py-1 text-xs font-extrabold cursor-pointer ${
                  !eraser && brushPx === b.px
                    ? 'border-amber-500 bg-amber-500 text-white'
                    : 'border-slate-200 bg-white text-slate-700'
                }`}
              >
                {b.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setEraser((v) => !v)}
              className={`flex items-center gap-1 rounded-xl border px-2.5 py-1 text-xs font-extrabold cursor-pointer ${
                eraser ? 'border-amber-500 bg-amber-200 text-amber-950' : 'border-slate-200 bg-white text-slate-700'
              }`}
            >
              <Eraser className="h-3.5 w-3.5" />
              <span>ممحاة</span>
            </button>
            <button
              type="button"
              onClick={() => {
                playPop(soundEnabled);
                clearPaintCanvas();
              }}
              className="flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-extrabold text-rose-700 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>مسح اللون</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadPng}
              className="flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1 text-xs font-extrabold text-white hover:bg-emerald-700 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>حفظ رسمتي</span>
            </button>
          </div>
        </div>
      )}

      {phase === 'color' && (
        <p className="flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-extrabold text-emerald-900">
          <Sparkles className="h-4 w-4 text-amber-500" />
          اكتمل الرسم! لوّن {scene.nameAr} بإصبعك أو القلم ثم اضغط «حفظ رسمتي»!
        </p>
      )}

      {/* Layered Drawing & Coloring Board */}
      <div className="relative mx-auto w-full max-w-2xl overflow-hidden rounded-3xl border-4 border-amber-100 bg-white shadow-inner touch-none overscroll-none select-none">
        {/* Paint canvas sits underneath the crisp black outline overlay */}
        <canvas
          ref={canvasRef}
          width={W}
          height={H}
          onPointerDown={(e) => {
            if (phase !== 'color') return;
            e.preventDefault();
            e.currentTarget.setPointerCapture(e.pointerId);
            const pt = getPt(e);
            isDrawingRef.current = true;
            lastPtRef.current = pt;
            drawStroke(pt, pt);
          }}
          onPointerMove={(e) => {
            if (phase !== 'color' || !isDrawingRef.current || !lastPtRef.current) return;
            e.preventDefault();
            const pt = getPt(e);
            drawStroke(lastPtRef.current, pt);
            lastPtRef.current = pt;
          }}
          onPointerUp={(e) => {
            isDrawingRef.current = false;
            lastPtRef.current = null;
            try {
              e.currentTarget.releasePointerCapture(e.pointerId);
            } catch {
              // ignore
            }
          }}
          onPointerCancel={() => {
            isDrawingRef.current = false;
            lastPtRef.current = null;
          }}
          className={`block h-auto w-full touch-none ${phase === 'color' ? 'cursor-crosshair' : 'pointer-events-none'}`}
        />

        {/* SVG Outline & Connect-the-Dots Layer */}
        <svg
          viewBox={`0 0 ${W} ${H}`}
          onPointerMove={handleSvgPointerMove}
          className={`absolute inset-0 h-full w-full ${phase === 'dots' ? 'pointer-events-auto' : 'pointer-events-none'}`}
        >
          {/* Faint dotted guide path during Phase 1 */}
          {phase === 'dots' && (
            <polygon
              points={scene.dots.map(([x, y]) => `${x},${y}`).join(' ')}
              fill="none"
              stroke="#CBD5E1"
              strokeWidth="3"
              strokeDasharray="6 8"
              strokeLinejoin="round"
            />
          )}

          {/* Completed traced segments */}
          {tracedPoints && (
            <polyline
              points={tracedPoints}
              fill="none"
              stroke={phase === 'color' ? '#0F172A' : scene.accentColor}
              strokeWidth={phase === 'color' ? 4.5 : 5}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Crisp animal/nature details shown cleanly in Phase 2 */}
          {phase === 'color' && scene.detailSvg}

          {/* Numbered Connect-the-Dots markers during Phase 1 */}
          {phase === 'dots' &&
            scene.dots.map(([x, y], idx) => {
              const isNext = idx === targetDotIdx;
              const isDone = idx < nextDotIdx && !(idx === 0 && targetDotIdx === 0);
              return (
                <g
                  key={idx}
                  onClick={() => handleDotClick(idx)}
                  className="cursor-pointer"
                >
                  {isNext && (
                    <circle
                      cx={x}
                      cy={y}
                      r={20}
                      fill={scene.accentColor}
                      fillOpacity="0.22"
                    />
                  )}
                  <circle
                    cx={x}
                    cy={y}
                    r={isNext ? 14 : 11}
                    fill={isNext ? scene.accentColor : isDone ? '#10B981' : '#FFFFFF'}
                    stroke={isNext ? '#FFFFFF' : isDone ? '#FFFFFF' : '#475569'}
                    strokeWidth="2.5"
                  />
                  <text
                    x={x}
                    y={y + 4.5}
                    textAnchor="middle"
                    fontSize="12"
                    fontWeight="900"
                    fill={isNext || isDone ? '#FFFFFF' : '#0F172A'}
                  >
                    {idx + 1}
                  </text>
                </g>
              );
            })}
        </svg>
      </div>
    </div>
  );
};
