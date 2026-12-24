import React, { useEffect, useMemo, useState } from 'react';
import { Palette, RotateCcw } from 'lucide-react';
import { ALPHABET, ALPHABET_GROUPS, type LetterData } from '../../data/alphabet';
import { LetterIllustration } from '../LetterIllustration';
import { formatLetterSpeech, playPop, playSuccess, speakEnglish } from '../../utils/interactiveAudio';
import type { BookSettings } from './CoverPage';
import { getPreviousLetters } from '../../utils/letterSequence';

interface ShapeMeta {
  nameAr: string;
  nameEn: string;
  /** Y center (0-100 viewBox) where the letter sits optically centered inside the shape */
  textY: number;
  /** Font size inside the 120×110 SVG viewBox */
  fontSize: number;
}

export const LETTER_SHAPES: Record<string, ShapeMeta> = {
  A: { nameAr: 'بالونة', nameEn: 'Balloon', textY: 46, fontSize: 40 },
  B: { nameAr: 'فراشة', nameEn: 'Butterfly', textY: 58, fontSize: 36 },
  C: { nameAr: 'سحابة', nameEn: 'Cloud', textY: 62, fontSize: 38 },
  D: { nameAr: 'قلب', nameEn: 'Heart', textY: 55, fontSize: 38 },
  E: { nameAr: 'نجمة', nameEn: 'Star', textY: 62, fontSize: 34 },
  F: { nameAr: 'سمكة', nameEn: 'Fish', textY: 58, fontSize: 36 },
  G: { nameAr: 'زهرة', nameEn: 'Flower', textY: 59, fontSize: 36 },
  H: { nameAr: 'بيت', nameEn: 'House', textY: 70, fontSize: 36 },
  I: { nameAr: 'آيس كريم', nameEn: 'Ice Cream', textY: 42, fontSize: 34 },
  J: { nameAr: 'مظلة', nameEn: 'Umbrella', textY: 49, fontSize: 36 },
  K: { nameAr: 'طائرة ورقية', nameEn: 'Kite', textY: 49, fontSize: 36 },
  L: { nameAr: 'ورقة شجر', nameEn: 'Leaf', textY: 54, fontSize: 36 },
  M: { nameAr: 'فطر', nameEn: 'Mushroom', textY: 46, fontSize: 36 },
  N: { nameAr: 'جرس', nameEn: 'Bell', textY: 60, fontSize: 36 },
  O: { nameAr: 'تفاحة', nameEn: 'Apple', textY: 62, fontSize: 38 },
  P: { nameAr: 'تاج', nameEn: 'Crown', textY: 68, fontSize: 36 },
  Q: { nameAr: 'صدفة بحر', nameEn: 'Seashell', textY: 64, fontSize: 36 },
  R: { nameAr: 'صاروخ', nameEn: 'Rocket', textY: 58, fontSize: 34 },
  S: { nameAr: 'شمس', nameEn: 'Sun', textY: 58, fontSize: 36 },
  T: { nameAr: 'تيشيرت', nameEn: 'T-Shirt', textY: 60, fontSize: 36 },
  U: { nameAr: 'كوب', nameEn: 'Cup', textY: 60, fontSize: 38 },
  V: { nameAr: 'ماسة', nameEn: 'Diamond', textY: 56, fontSize: 36 },
  W: { nameAr: 'علبة هدية', nameEn: 'Gift Box', textY: 68, fontSize: 36 },
  X: { nameAr: 'درع البطل', nameEn: 'Shield', textY: 54, fontSize: 38 },
  Y: { nameAr: 'مصاصة', nameEn: 'Lollipop', textY: 44, fontSize: 38 },
  Z: { nameAr: 'قارب شراعي', nameEn: 'Sailboat', textY: 54, fontSize: 34 },
};

export const COLOR_SWATCHES = [
  { hex: '#EF4444', nameAr: 'أحمر' },
  { hex: '#F59E0B', nameAr: 'أصفر' },
  { hex: '#3B82F6', nameAr: 'أزرق' },
  { hex: '#10B981', nameAr: 'أخضر' },
  { hex: '#EC4899', nameAr: 'وردي' },
  { hex: '#8B5CF6', nameAr: 'بنفسجي' },
  { hex: '#F97316', nameAr: 'برتقالي' },
  { hex: '#06B6D4', nameAr: 'سماوي' },
];

function seededHash(str: string, salt: number): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h * 37 + str.charCodeAt(i)) % 100003;
  }
  return Math.abs(h + salt * 97 + salt * salt * 23);
}

/**
 * Renders 26 distinct bold-outline coloring SVG shapes — one unique shape per letter A–Z.
 * ViewBox: 0 0 120 110. Clean crisp stroke for paper coloring + full fill interactivity on screen.
 */
export const ColoringShapeSvg: React.FC<{
  shapeKey: string;
  char: string;
  fill: string;
  isDarkFill: boolean;
}> = ({ shapeKey, char, fill, isDarkFill }) => {
  const meta = LETTER_SHAPES[shapeKey] || LETTER_SHAPES.A;
  const stroke = '#1E293B';
  const sw = 2.8;
  const textColor = isDarkFill ? '#FFFFFF' : '#1E293B';

  const renderShape = () => {
    switch (shapeKey) {
      case 'A': // Party Balloon
        return (
          <>
            <path d="M60 80 Q54 90 62 98 Q56 104 60 108" fill="none" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" />
            <ellipse cx="60" cy="43" rx="34" ry="36" fill={fill} stroke={stroke} strokeWidth={sw} />
            <polygon points="55,78 65,78 62,84 58,84" fill={fill} stroke={stroke} strokeWidth="2.2" strokeLinejoin="round" />
            <path d="M38 26 Q42 17 50 15" fill="none" stroke={isDarkFill ? 'rgba(255,255,255,0.45)' : 'rgba(148,163,184,0.45)'} strokeWidth="2.6" strokeLinecap="round" />
          </>
        );
      case 'B': // Butterfly
        return (
          <>
            <path d="M55 24 Q48 10 42 12" fill="none" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" />
            <path d="M65 24 Q72 10 78 12" fill="none" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" />
            <path
              d="M60 32 C42 6 8 14 14 48 C18 66 36 62 42 58 C24 68 20 96 42 96 C54 96 58 84 60 76 C62 84 66 96 78 96 C100 96 96 68 78 58 C84 62 102 66 106 48 C112 14 78 6 60 32 Z"
              fill={fill}
              stroke={stroke}
              strokeWidth={sw}
              strokeLinejoin="round"
            />
          </>
        );
      case 'C': // Fluffy Cloud
        return (
          <path
            d="M28 84 H92 C104 84 111 75 110 64 C109 54 100 47 91 47 C90 32 78 21 63 22 C51 23 42 30 38 40 C26 39 14 48 13 61 C12 74 18 84 28 84 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
        );
      case 'D': // Cute Heart
        return (
          <path
            d="M60 96 C54 91 14 66 14 38 C14 21 27 12 40 12 C50 12 56 18 60 26 C64 18 70 12 80 12 C93 12 106 21 106 38 C106 66 66 91 60 96 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
        );
      case 'E': // Chubby 5-Point Star
        return (
          <path
            d="M60 10 L74 37 L104 41 L82 62 L87 92 L60 78 L33 92 L38 62 L16 41 L46 37 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
        );
      case 'F': // Happy Fish
        return (
          <>
            <polygon points="90,55 112,34 112,76" fill={fill} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
            <ellipse cx="52" cy="55" rx="40" ry="31" fill={fill} stroke={stroke} strokeWidth={sw} />
            <circle cx="24" cy="46" r="3" fill={stroke} />
          </>
        );
      case 'G': // Blooming Flower
        return (
          <>
            {[0, 60, 120, 180, 240, 300].map((deg) => (
              <circle
                key={deg}
                cx={60 + 28 * Math.cos((deg * Math.PI) / 180)}
                cy={55 + 28 * Math.sin((deg * Math.PI) / 180)}
                r="17"
                fill={fill}
                stroke={stroke}
                strokeWidth="2.4"
              />
            ))}
            <circle cx="60" cy="55" r="24" fill={fill} stroke={stroke} strokeWidth="2.6" />
          </>
        );
      case 'H': // Cozy House
        return (
          <>
            <polygon points="60,12 108,48 12,48" fill={fill} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
            <rect x="24" y="48" width="72" height="50" rx="4" fill={fill} stroke={stroke} strokeWidth={sw} />
          </>
        );
      case 'I': // Ice Cream Cone
        return (
          <>
            <polygon points="34,54 86,54 60,104" fill="#FEF3C7" stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
            <path d="M44 72 L76 72 M51 86 L69 86" stroke={stroke} strokeWidth="1.6" strokeOpacity="0.45" />
            <path
              d="M28 54 C24 30 39 10 60 10 C81 10 96 30 92 54 C88 60 76 60 72 54 C68 60 52 60 48 54 C44 60 32 60 28 54 Z"
              fill={fill}
              stroke={stroke}
              strokeWidth={sw}
              strokeLinejoin="round"
            />
          </>
        );
      case 'J': // Cute Umbrella
        return (
          <>
            <path d="M60 66 V92 C60 100 48 100 48 92" fill="none" stroke={stroke} strokeWidth="3.2" strokeLinecap="round" />
            <path d="M60 14 V10" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
            <path
              d="M12 64 C12 32 34 14 60 14 C86 14 108 32 108 64 Q96 56 84 64 Q72 56 60 64 Q48 56 36 64 Q24 56 12 64 Z"
              fill={fill}
              stroke={stroke}
              strokeWidth={sw}
              strokeLinejoin="round"
            />
          </>
        );
      case 'K': // Kite
        return (
          <>
            <path d="M60 88 Q70 96 58 102 Q50 106 60 109" fill="none" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" />
            <polygon points="60,8 100,45 60,88 20,45" fill={fill} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
            <line x1="20" y1="45" x2="100" y2="45" stroke={stroke} strokeWidth="1.5" strokeOpacity="0.3" />
          </>
        );
      case 'L': // Leaf
        return (
          <>
            <path d="M60 92 V105" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
            <path
              d="M60 10 C98 22 106 58 84 82 C74 92 64 93 60 93 C56 93 46 92 36 82 C14 58 22 22 60 10 Z"
              fill={fill}
              stroke={stroke}
              strokeWidth={sw}
              strokeLinejoin="round"
            />
          </>
        );
      case 'M': // Mushroom
        return (
          <>
            <rect x="42" y="60" width="36" height="36" rx="10" fill="#FFFBEB" stroke={stroke} strokeWidth={sw} />
            <path
              d="M14 64 C14 28 34 12 60 12 C86 12 106 28 106 64 Q60 72 14 64 Z"
              fill={fill}
              stroke={stroke}
              strokeWidth={sw}
              strokeLinejoin="round"
            />
          </>
        );
      case 'N': // Bell
        return (
          <>
            <circle cx="60" cy="92" r="9" fill="#FEF3C7" stroke={stroke} strokeWidth="2.5" />
            <path
              d="M52 18 A8 8 0 0 1 68 18 C82 22 92 36 92 56 L102 82 H18 L28 56 C28 36 38 22 52 18 Z"
              fill={fill}
              stroke={stroke}
              strokeWidth={sw}
              strokeLinejoin="round"
            />
          </>
        );
      case 'O': // Apple
        return (
          <>
            <path d="M60 22 Q62 10 70 10" fill="none" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
            <ellipse cx="76" cy="18" rx="10" ry="5" transform="rotate(-22 76 18)" fill="#DCFCE7" stroke={stroke} strokeWidth="2.2" />
            <path
              d="M60 28 C44 16 18 28 18 58 C18 84 36 98 50 96 C56 95 58 92 60 92 C62 92 64 95 70 96 C84 98 102 84 102 58 C102 28 76 16 60 28 Z"
              fill={fill}
              stroke={stroke}
              strokeWidth={sw}
              strokeLinejoin="round"
            />
          </>
        );
      case 'P': // Royal Crown
        return (
          <path
            d="M16 90 L14 34 L38 52 L60 18 L82 52 L106 34 L104 90 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
        );
      case 'Q': // Seashell
        return (
          <>
            <path d="M40 94 H80 L74 82 H46 Z" fill={fill} stroke={stroke} strokeWidth="2.4" strokeLinejoin="round" />
            <path
              d="M44 82 C16 74 10 42 28 24 C42 12 78 12 92 24 C110 42 104 74 76 82 Z"
              fill={fill}
              stroke={stroke}
              strokeWidth={sw}
              strokeLinejoin="round"
            />
          </>
        );
      case 'R': // Rocket
        return (
          <>
            <polygon points="36,72 16,92 38,88" fill="#FEF3C7" stroke={stroke} strokeWidth="2.4" strokeLinejoin="round" />
            <polygon points="84,72 104,92 82,88" fill="#FEF3C7" stroke={stroke} strokeWidth="2.4" strokeLinejoin="round" />
            <path d="M48 92 L60 106 L72 92 Z" fill="#FED7AA" stroke={stroke} strokeWidth="2.2" strokeLinejoin="round" />
            <path
              d="M60 8 C84 26 88 58 84 92 H36 C32 58 36 26 60 8 Z"
              fill={fill}
              stroke={stroke}
              strokeWidth={sw}
              strokeLinejoin="round"
            />
          </>
        );
      case 'S': // Smiling Sunburst
        return (
          <>
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <line
                key={deg}
                x1={60 + 36 * Math.cos((deg * Math.PI) / 180)}
                y1={55 + 36 * Math.sin((deg * Math.PI) / 180)}
                x2={60 + 48 * Math.cos((deg * Math.PI) / 180)}
                y2={55 + 48 * Math.sin((deg * Math.PI) / 180)}
                stroke={stroke}
                strokeWidth="3.2"
                strokeLinecap="round"
              />
            ))}
            <circle cx="60" cy="55" r="32" fill={fill} stroke={stroke} strokeWidth={sw} />
          </>
        );
      case 'T': // Kids T-Shirt
        return (
          <path
            d="M36 16 Q60 30 84 16 L110 34 L96 54 L86 46 V96 H34 V46 L24 54 L10 34 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
        );
      case 'U': // Mug / Cup
        return (
          <>
            <path d="M88 38 C108 38 108 72 88 72" fill="none" stroke={stroke} strokeWidth="6" strokeLinecap="round" />
            <path d="M88 38 C108 38 108 72 88 72" fill="none" stroke={fill} strokeWidth="2.5" strokeLinecap="round" />
            <path
              d="M22 22 H88 V68 C88 86 74 96 55 96 C36 96 22 86 22 68 Z"
              fill={fill}
              stroke={stroke}
              strokeWidth={sw}
              strokeLinejoin="round"
            />
          </>
        );
      case 'V': // Diamond Gem
        return (
          <polygon
            points="32,16 88,16 108,42 60,98 12,42"
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
        );
      case 'W': // Gift Box
        return (
          <>
            <path d="M60 28 C44 6 24 14 38 28" fill="none" stroke={stroke} strokeWidth="2.6" strokeLinecap="round" />
            <path d="M60 28 C76 6 96 14 82 28" fill="none" stroke={stroke} strokeWidth="2.6" strokeLinecap="round" />
            <rect x="22" y="42" width="76" height="54" rx="5" fill={fill} stroke={stroke} strokeWidth={sw} />
            <rect x="16" y="28" width="88" height="16" rx="4" fill={fill} stroke={stroke} strokeWidth={sw} />
          </>
        );
      case 'X': // Hero Shield
        return (
          <path
            d="M20 18 H100 V54 C100 78 78 92 60 100 C42 92 20 78 20 54 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
        );
      case 'Y': // Lollipop
        return (
          <>
            <rect x="55" y="72" width="10" height="32" rx="4" fill="#FFFBEB" stroke={stroke} strokeWidth="2.4" />
            <circle cx="60" cy="41" r="32" fill={fill} stroke={stroke} strokeWidth={sw} />
          </>
        );
      case 'Z': // Sailboat
        return (
          <>
            <path d="M18 76 H102 L88 96 H32 Z" fill="#FEF3C7" stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
            <line x1="60" y1="12" x2="60" y2="76" stroke={stroke} strokeWidth="3" />
            <path d="M58 14 L22 70 H58 Z" fill={fill} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
            <path d="M62 20 L98 70 H62 Z" fill={fill} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
          </>
        );
      default:
        return <circle cx="60" cy="55" r="38" fill={fill} stroke={stroke} strokeWidth={sw} />;
    }
  };

  return (
    <svg viewBox="0 0 120 110" className="h-full w-full overflow-visible">
      {renderShape()}
      <text
        x="60"
        y={meta.textY}
        textAnchor="middle"
        dominantBaseline="central"
        fontFamily="Fredoka, Nunito, sans-serif"
        fontWeight="700"
        fontSize={meta.fontSize}
        fill={textColor}
      >
        {char}
      </text>
    </svg>
  );
};

/* ==================== ACTIVITY PAGE 5 PER LETTER: COLOR LETTERS IN UNIQUE SHAPES ==================== */
export const LetterShapeColorPage: React.FC<{
  letter: LetterData;
  pageNumber: number;
  totalPages: number;
  settings: BookSettings;
  isPrint?: boolean;
}> = ({ letter, pageNumber, totalPages, settings, isPrint = false }) => {
  const groupInfo = ALPHABET_GROUPS.find((g) => g.id === letter.group)!;
  const shapeMeta = LETTER_SHAPES[letter.upper] || LETTER_SHAPES.A;
  const letterIdx = ALPHABET.findIndex((a) => a.upper === letter.upper);

  // Strictly progressive distractors: ONLY previously learned letters!
  const { legend, items, counts } = useMemo(() => {
    const prevLetters = getPreviousLetters(letter.upper);
    const prev1 = prevLetters.length >= 1 ? prevLetters[prevLetters.length - 1] : null;
    const prev2 = prevLetters.length >= 2 ? prevLetters[prevLetters.length - 2] : null;
    const startColor = letterIdx % COLOR_SWATCHES.length;
    const c1 = COLOR_SWATCHES[startColor];
    const c2 = COLOR_SWATCHES[(startColor + 1) % COLOR_SWATCHES.length];
    const c3 = COLOR_SWATCHES[(startColor + 2) % COLOR_SWATCHES.length];
    const c4 = COLOR_SWATCHES[(startColor + 4) % COLOR_SWATCHES.length];

    const key = [
      { char: letter.upper, color: c1.hex, colorName: c1.nameAr, isTarget: true },
      { char: letter.lower, color: c2.hex, colorName: c2.nameAr, isTarget: true },
    ];
    if (prev1) {
      key.push({ char: prev1.upper, color: c3.hex, colorName: c3.nameAr, isTarget: false });
    }
    if (prev2) {
      key.push({ char: prev2.lower, color: c4.hex, colorName: c4.nameAr, isTarget: false });
    }

    // Exactly 12 balanced items split strictly among learned letters in `key`
    const pool: string[] = [];
    if (!prev1) {
      // Letter A: 6 uppercase + 6 lowercase = 12
      pool.push(...Array(6).fill(letter.upper), ...Array(6).fill(letter.lower));
    } else if (!prev2) {
      // Letter B: 4 B + 4 b + 4 A = 12
      pool.push(...Array(4).fill(letter.upper), ...Array(4).fill(letter.lower), ...Array(4).fill(prev1.upper));
    } else {
      // Letters C..Z: 4 target upper, 3 target lower, 3 prev1 upper, 2 prev2 lower = 12
      pool.push(
        letter.upper, letter.upper, letter.upper, letter.upper,
        letter.lower, letter.lower, letter.lower,
        prev1.upper, prev1.upper, prev1.upper,
        prev2.lower, prev2.lower
      );
    }
    // Deterministic Fisher-Yates shuffle
    for (let i = pool.length - 1; i > 0; i--) {
      const j = seededHash(letter.upper, i + 17) % (i + 1);
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }

    const freq: Record<string, number> = {};
    pool.forEach((ch) => {
      freq[ch] = (freq[ch] || 0) + 1;
    });

    return { legend: key, items: pool, counts: freq };
  }, [letter, letterIdx]);

  const [activeColor, setActiveColor] = useState<string>(legend[0].color);
  const [fills, setFills] = useState<Record<number, string>>({});
  const [userCounts, setUserCounts] = useState<Record<string, string>>({});

  useEffect(() => {
    setActiveColor(legend[0].color);
    setFills({});
    setUserCounts({});
  }, [letter.upper, legend]);

  const colorForChar = (ch: string) =>
    legend.find((l) => l.char === ch)?.color || '#FFFFFF';

  const handlePaint = (idx: number) => {
    if (isPrint) return;
    const ch = items[idx];
    const expectedColor = colorForChar(ch);
    const paintingOn = fills[idx] !== activeColor;
    setFills((prev) => ({
      ...prev,
      [idx]: prev[idx] === activeColor ? '#FFFFFF' : activeColor,
    }));
    if (!paintingOn) return;
    if (activeColor === expectedColor) {
      playSuccess(true);
      const matched = ALPHABET.find((a) => a.upper === ch || a.lower === ch);
      if (ch === letter.upper || ch === letter.lower) {
        speakEnglish(formatLetterSpeech(letter.upper, letter.word), true);
      } else if (matched) {
        speakEnglish(formatLetterSpeech(matched.upper, matched.word), true);
      } else {
        speakEnglish(ch, true);
      }
    } else {
      playPop(true);
    }
  };

  return (
    <div
      className="a4-sheet flex flex-col px-7 py-6 print-page-break"
      style={{ backgroundColor: letter.softBg }}
    >
      <div
        className="flex h-full flex-col rounded-[26px] border-2 bg-white px-6 py-5 shadow-sm"
        style={{ borderColor: letter.borderHex }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between border-b pb-3"
          style={{ borderColor: letter.accentBg }}
        >
          <div className="flex items-center gap-3 text-right" dir="rtl">
            <span
              className="flex h-10 w-10 items-center justify-center rounded-xl font-en-display text-xl font-bold text-white"
              style={{ backgroundColor: letter.color }}
            >
              {letter.upper}
            </span>
            <div>
              <p className="text-xs font-bold" style={{ color: letter.color }}>
                {groupInfo.title} · نشاط 5 من 5 · تلوين الأشكال ({shapeMeta.nameAr})
              </p>
              <h2 className="text-xl font-extrabold text-slate-900">
                لوّن الحروف داخل كل{' '}
                <span style={{ color: letter.color }}>{shapeMeta.nameAr}</span>{' '}
                بلون مختلف!
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {!isPrint && (
              <button
                type="button"
                onClick={() => {
                  setFills({});
                  setUserCounts({});
                }}
                className="no-print flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                <span>إعادة</span>
              </button>
            )}
            <LetterIllustration letter={letter.upper} size={46} />
          </div>
        </div>

        {/* 4-Color Legend Bar */}
        <div
          className="mt-3.5 rounded-2xl border-2 border-dashed px-4 py-3"
          style={{ borderColor: letter.borderHex, backgroundColor: letter.softBg }}
          dir="rtl"
        >
          <div className="mb-2 flex items-center gap-2 text-xs font-extrabold text-slate-800">
            <Palette className="h-4 w-4 shrink-0" style={{ color: letter.color }} />
            <span>دليل الألوان: لوّن كل حرف باللون المخصّص له!</span>
          </div>
          <div
            className={`grid gap-2.5 ${
              legend.length === 2
                ? 'grid-cols-2'
                : legend.length === 3
                  ? 'grid-cols-3'
                  : 'grid-cols-4'
            }`}
            dir="ltr"
          >
            {legend.map((entry) => {
              const selected = !isPrint && activeColor === entry.color;
              return (
                <button
                  key={entry.char}
                  type="button"
                  disabled={isPrint}
                  onClick={() => setActiveColor(entry.color)}
                  className={`flex items-center justify-between rounded-xl border-2 bg-white px-3 py-2 transition-all ${
                    selected ? 'border-slate-900 ring-2 ring-slate-300 shadow-xs' : 'border-slate-200'
                  } ${isPrint ? '' : 'cursor-pointer hover:border-slate-400'}`}
                >
                  <span className="font-en-display text-2xl font-bold text-slate-900">
                    {entry.char}
                  </span>
                  <div className="flex items-center gap-1.5" dir="rtl">
                    <span
                      className="h-6 w-6 rounded-full border-2 border-white shadow-xs ring-1 ring-slate-300"
                      style={{ backgroundColor: entry.color }}
                    />
                    <span className="text-[11px] font-extrabold text-slate-700">
                      {entry.colorName}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Main 3×4 Giant Unique-Shape Coloring Grid */}
        <div className="mt-4 flex flex-1 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50/45 px-5 py-4">
          <div className="grid h-full w-full grid-cols-3 grid-rows-4 place-items-center gap-x-5 gap-y-2">
            {items.map((ch, idx) => {
              const autoFill = colorForChar(ch);
              const fill = isPrint
                ? settings.showAnswersInPrint
                  ? autoFill
                  : '#FFFFFF'
                : fills[idx] || '#FFFFFF';
              const isDarkFill = fill !== '#FFFFFF';
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={isPrint}
                  onClick={() => handlePaint(idx)}
                  className={`flex h-[142px] w-[158px] items-center justify-center transition-transform ${
                    isPrint ? '' : 'hover:scale-105 active:scale-95 cursor-pointer'
                  }`}
                  aria-label={`${shapeMeta.nameEn} ${ch}`}
                >
                  <ColoringShapeSvg
                    shapeKey={letter.upper}
                    char={ch}
                    fill={fill}
                    isDarkFill={isDarkFill}
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* Bottom Count & Reward Strip */}
        <div className="mt-3.5 grid grid-cols-12 items-center gap-2.5" dir="rtl">
          <div className="col-span-9 rounded-2xl border border-slate-200 bg-white px-4 py-2.5">
            <p className="mb-1.5 text-[11px] font-extrabold text-slate-700">
              كم {shapeMeta.nameAr} لوّنت من كل حرف؟ اكتب الرقم:
            </p>
            <div
              className={`grid gap-2 ${
                legend.length === 2
                  ? 'grid-cols-2'
                  : legend.length === 3
                    ? 'grid-cols-3'
                    : 'grid-cols-4'
              }`}
              dir="ltr"
            >
              {legend.map((entry) => (
                <div
                  key={entry.char}
                  className="flex items-center justify-between rounded-xl border px-2.5 py-1.5"
                  style={{ borderColor: entry.color }}
                >
                  <span className="font-en-display text-lg font-bold" style={{ color: entry.color }}>
                    {entry.char}
                  </span>
                  {isPrint ? (
                    <span className="font-en-display flex h-7 w-9 items-center justify-center rounded-md border border-dashed border-slate-400 text-base font-bold text-emerald-700">
                      {settings.showAnswersInPrint ? counts[entry.char] : ''}
                    </span>
                  ) : (
                    <input
                      type="text"
                      maxLength={2}
                      value={userCounts[entry.char] || ''}
                      onChange={(e) =>
                        setUserCounts((p) => ({ ...p, [entry.char]: e.target.value }))
                      }
                      className="font-en-display h-7 w-9 rounded-md border border-dashed border-slate-400 text-center text-base font-bold outline-none focus:border-sky-500"
                    />
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="col-span-3 flex h-full flex-col items-center justify-center rounded-2xl border border-amber-200 bg-amber-50/75 px-3 py-2 text-center">
            <p className="text-[11px] font-extrabold text-amber-900">مكافأة الفنان</p>
            <p className="mt-0.5 text-xl tracking-widest text-amber-400">☆ ☆ ☆</p>
            <p className="text-[10px] font-semibold text-amber-800">لوّن النجوم</p>
          </div>
        </div>

        <div className="mt-2.5 flex items-center justify-between border-t border-slate-100 pt-2 text-[11px] font-semibold text-slate-400">
          <span dir="ltr" className="font-en-kid">
            Little Stars ABC · Color the {shapeMeta.nameEn}s · {letter.upper}{letter.lower}
          </span>
          <span>صفحة {pageNumber} من {totalPages}</span>
        </div>
      </div>
    </div>
  );
};
