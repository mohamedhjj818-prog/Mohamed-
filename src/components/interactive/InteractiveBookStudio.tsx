import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Check,
  ChevronRight,
  ChevronUp,
  Copy,
  Eye,
  Gamepad2,
  GraduationCap,
  Heart,
  KeyRound,
  Lock,
  Map,
  MessageSquareHeart,
  Play,
  Printer,
  RotateCcw,
  Share2,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Square,
  Star,
  Trophy,
  Volume1,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { ALPHABET, ALPHABET_GROUPS } from '../../data/alphabet';
import { LetterIllustration } from '../LetterIllustration';
import { CoverPage, type BookSettings } from '../pages/CoverPage';
import {
  type ActivityKey,
  type CharacterVoiceId,
  type InteractiveProgressData,
  CHARACTER_VOICES,
  DEFAULT_PROGRESS,
  getCompletedLettersCount,
  getLetterStarCount,
  getTotalStars,
  loadInteractiveProgress,
  playFanfare,
  playPop,
  playSuccess,
  playTryAgain,
  previewCharacterGreeting,
  saveInteractiveProgress,
  speakEnglish,
  speakLetterPhonics,
  syncAudioPreferences,
} from '../../utils/interactiveAudio';
import { PWAInstallButton } from '../PWAInstallButton';
import { SupportLinksRow, buildWhatsAppUrl } from '../SocialQrCodes';
import { SatisfactionFeedbackModal } from '../analytics/SatisfactionFeedbackModal';

const InteractiveLetterStudio = lazy(() =>
  import('./InteractiveLetterStudio').then((m) => ({ default: m.InteractiveLetterStudio }))
);
const InteractiveGamesHub = lazy(() =>
  import('./InteractiveGamesHub').then((m) => ({ default: m.InteractiveGamesHub }))
);
const InteractiveBookFlipbook = lazy(() =>
  import('./InteractiveBookFlipbook').then((m) => ({ default: m.InteractiveBookFlipbook }))
);
const ParentTeacherGuideView = lazy(() =>
  import('./ParentTeacherGuideView').then((m) => ({ default: m.ParentTeacherGuideView }))
);
import {
  hasSubmittedFeedback,
  markSessionViewChange,
} from '../../utils/analytics';
import {
  activateOrVerifyLicense,
  detectInAppBrowser,
  getSavedLicenseCode,
  isValidLicenseCodeFormat,
  normalizeLicenseCode,
  verifySavedLicenseSilently,
  type LicenseFailReason,
} from '../../utils/licenses';

type DigitalView = 'cover' | 'map' | 'letter' | 'book' | 'games' | 'guide' | 'certificate';

const CONFUSABLE_CUES: Record<string, string> = {
  B: 'بطن لليمين →',
  D: 'الكبير أمام / الصغير d خلف ←',
  P: 'رأس أعلى اليمين',
  Q: 'ذيل أسفل اليمين',
};
type MapFilter = 'all' | 1 | 2 | 3 | 4 | 5 | 'vowels';

interface InteractiveBookStudioProps {
  open: boolean;
  settings: BookSettings;
  onUpdateChildName: (name: string) => void;
  onClose: () => void;
  /** True when opened from a protected shared link (?mode=interactive&lock=1) */
  lockedMode?: boolean;
  /** Optional hashed access code from URL (?code=...) */
  requiredCodeHash?: string;
  /** Optional single-device license param from URL (?license=required or ?license=LS-XXXX-XXXX) */
  licenseParam?: string;
  /** Optional callback to inform analytics about calm mode usage */
  onCalmModeChange?: (calm: boolean) => void;
}

/** Lightweight deterministic hash so student access codes are not placed in plain text inside the URL. */
export function hashAccessCode(raw: string): string {
  const normalized = raw.trim().toLowerCase();
  let h = 2166136261;
  for (let i = 0; i < normalized.length; i++) {
    h ^= normalized.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
}

export const InteractiveBookStudio: React.FC<InteractiveBookStudioProps> = ({
  open,
  settings,
  onUpdateChildName,
  onClose,
  lockedMode = false,
  requiredCodeHash = '',
  licenseParam = '',
  onCalmModeChange,
}) => {
  const [progress, setProgress] = useState<InteractiveProgressData>(() =>
    loadInteractiveProgress()
  );
  const [view, setView] = useState<DigitalView>('cover');
  const [bookInitialPageId, setBookInitialPageId] = useState<string>('guide');
  const coverDragRef = useRef<{ x: number; y: number } | null>(null);
  const [coverOpening, setCoverOpening] = useState<boolean>(false);
  const [selectedUpper, setSelectedUpper] = useState<string>('A');
  const [mapFilter, setMapFilter] = useState<MapFilter>('all');
  const [speakingUpper, setSpeakingUpper] = useState<string | null>(null);
  const [chanting, setChanting] = useState(false);
  const chantTimerRef = useRef<number | null>(null);
  const speakFlashTimerRef = useRef<number | null>(null);

  const [confirmReset, setConfirmReset] = useState(false);
  const [previewLocked, setPreviewLocked] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [sharePin, setSharePin] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedWa, setCopiedWa] = useState(false);
  const [soundPanelOpen, setSoundPanelOpen] = useState(false);
  const [previewingVoice, setPreviewingVoice] = useState<CharacterVoiceId | null>(null);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [feedbackSubmitted, setFeedbackSubmitted] = useState<boolean>(() =>
    hasSubmittedFeedback()
  );
  const [viewport, setViewport] = useState<{ w: number; h: number }>(() =>
    typeof window === 'undefined'
      ? { w: 1024, h: 768 }
      : { w: window.innerWidth, h: window.innerHeight }
  );
  const mountedViewRef = useRef(false);

  useEffect(() => {
    const updateViewport = () => {
      setViewport({ w: window.innerWidth, h: window.innerHeight });
    };
    window.addEventListener('resize', updateViewport);
    window.addEventListener('orientationchange', updateViewport);
    return () => {
      window.removeEventListener('resize', updateViewport);
      window.removeEventListener('orientationchange', updateViewport);
    };
  }, []);

  useEffect(() => {
    onCalmModeChange?.(progress.calmMode);
  }, [progress.calmMode, onCalmModeChange]);

  useEffect(() => {
    if (!mountedViewRef.current) {
      mountedViewRef.current = true;
      return;
    }
    markSessionViewChange(progress.calmMode);
  }, [view, progress.calmMode]);

  // Access code gate when opened via protected URL with ?code=...
  const [gateInput, setGateInput] = useState('');
  const [gateError, setGateError] = useState(false);
  const [gateUnlocked, setGateUnlocked] = useState<boolean>(() => {
    if (!requiredCodeHash) return true;
    try {
      return window.sessionStorage.getItem(`ls-unlock-${requiredCodeHash}`) === '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (!requiredCodeHash) {
      setGateUnlocked(true);
    } else {
      try {
        setGateUnlocked(
          window.sessionStorage.getItem(`ls-unlock-${requiredCodeHash}`) === '1'
        );
      } catch {
        setGateUnlocked(false);
      }
    }
  }, [requiredCodeHash]);

  // Optional single-device license enforcement (locks copy to 1 device in Firestore!)
  const requiresSingleDeviceLicense = Boolean(lockedMode && licenseParam.trim().length > 0);
  const [licenseChecking, setLicenseChecking] = useState<boolean>(requiresSingleDeviceLicense);
  const [licenseVerified, setLicenseVerified] = useState<boolean>(!requiresSingleDeviceLicense);
  const [activeLicenseCode, setActiveLicenseCode] = useState<string>('');
  const [licenseInput, setLicenseInput] = useState<string>(() =>
    isValidLicenseCodeFormat(licenseParam) ? normalizeLicenseCode(licenseParam) : ''
  );
  const [licenseError, setLicenseError] = useState<string | null>(null);
  const [licenseSubmitting, setLicenseSubmitting] = useState(false);
  const inAppInfo = useMemo(() => detectInAppBrowser(), []);
  const [dismissedInAppWarning, setDismissedInAppWarning] = useState(false);
  const [copiedCurrentLink, setCopiedCurrentLink] = useState(false);
  const lastAutoCheckKeyRef = useRef<string>('');

  const mapLicenseErrorAr = (reason: LicenseFailReason): string => {
    switch (reason) {
      case 'bound_other_device':
        return 'هذه النسخة مُفعّلة بالفعل على جهاز أو متصفح آخر. إذا كنت فتحتها سابقاً داخل واتس أب/فيسبوك فافتحها من نفس المتصفح، أو تواصل مع المعلّمة لفك الارتباط.';
      case 'revoked':
        return 'تم إيقاف هذه النسخة من قِبل المعلّمة، يرجى التواصل للدعم.';
      case 'not_found':
        return 'كود التفعيل غير موجود، تأكد من كتابته بدقة (مثال: LS-7K4M-9X2P).';
      case 'invalid_format':
        return 'صيغة الكود غير صحيحة — يجب أن يكون بهذا الشكل: LS-XXXX-XXXX.';
      case 'network_error':
      default:
        return 'تعذّر التحقق من الكود الآن، تأكد من الاتصال بالإنترنت وحاول مرة أخرى.';
    }
  };

  useEffect(() => {
    if (!requiresSingleDeviceLicense) {
      setLicenseChecking(false);
      setLicenseVerified(true);
      return;
    }

    // Hold auto-lock when opened inside WhatsApp/Facebook/Instagram WebView
    // so buyers don't accidentally burn their single-device lock on a temporary browser!
    if (inAppInfo.inApp && !dismissedInAppWarning) {
      setLicenseChecking(false);
      setLicenseVerified(false);
      return;
    }

    const checkKey = `${licenseParam.trim().toUpperCase()}|${dismissedInAppWarning ? '1' : '0'}`;
    if (lastAutoCheckKeyRef.current === checkKey) return;
    lastAutoCheckKeyRef.current = checkKey;

    let cancelled = false;
    const runInitialCheck = async () => {
      setLicenseChecking(true);
      setLicenseError(null);
      const paramTrim = licenseParam.trim();
      if (isValidLicenseCodeFormat(paramTrim)) {
        const res = await activateOrVerifyLicense(paramTrim);
        if (cancelled) return;
        if (res.ok) {
          setActiveLicenseCode(res.code);
          setLicenseVerified(true);
        } else {
          setLicenseVerified(false);
          setLicenseError(mapLicenseErrorAr(res.reason));
        }
        setLicenseChecking(false);
        return;
      }

      const saved = getSavedLicenseCode();
      if (saved) {
        const res = await verifySavedLicenseSilently(saved);
        if (cancelled) return;
        if (res.ok) {
          setActiveLicenseCode(res.code);
          setLicenseVerified(true);
        } else {
          setLicenseVerified(false);
          setLicenseError(mapLicenseErrorAr(res.reason));
        }
      } else {
        setLicenseVerified(false);
      }
      setLicenseChecking(false);
    };

    void runInitialCheck();
    return () => {
      cancelled = true;
    };
  }, [requiresSingleDeviceLicense, licenseParam, inAppInfo.inApp, dismissedInAppWarning]);

  const effectiveLocked = lockedMode || previewLocked;
  const presenterName = settings.teacherName.trim() || 'Ms. Mai Elshaboury';
  const contactPhone = settings.contactPhone?.trim() || '01022504397';
  const childDisplay = settings.childName.trim() || 'البطل الصغير';

  const activeVoiceMeta = useMemo(
    () =>
      CHARACTER_VOICES.find((v) => v.id === progress.characterVoice) || CHARACTER_VOICES[0],
    [progress.characterVoice]
  );

  useEffect(() => {
    saveInteractiveProgress(progress);
  }, [progress]);

  const updateSpeakMode = (mode: 'both' | 'letter' | 'phonics' | 'word') => {
    syncAudioPreferences(
      progress.volume,
      progress.characterVoice,
      progress.useNaturalVoice,
      mode
    );
    setProgress((p) => ({ ...p, speakMode: mode }));
    playPop(progress.soundEnabled);
  };

  const updateVolume = (nextVol: number) => {
    const clamped = Math.max(0, Math.min(1, Number(nextVol.toFixed(2))));
    syncAudioPreferences(
      clamped,
      progress.characterVoice,
      progress.useNaturalVoice,
      progress.speakMode
    );
    setProgress((p) => ({
      ...p,
      volume: clamped,
      soundEnabled: clamped > 0.01 ? true : p.soundEnabled,
    }));
  };

  const selectCharacterVoice = (voiceId: CharacterVoiceId) => {
    const effectiveVol = progress.volume <= 0.01 ? 0.9 : progress.volume;
    syncAudioPreferences(
      effectiveVol,
      voiceId,
      progress.useNaturalVoice,
      progress.speakMode
    );
    setProgress((p) => ({
      ...p,
      soundEnabled: true,
      volume: effectiveVol,
      characterVoice: voiceId,
    }));
    setPreviewingVoice(voiceId);
    previewCharacterGreeting(voiceId, true, () => {
      setPreviewingVoice((curr) => (curr === voiceId ? null : curr));
    });
  };

  // Stop auto-chant cleanly on view change or unmount
  const stopChant = () => {
    if (chantTimerRef.current) {
      window.clearInterval(chantTimerRef.current);
      chantTimerRef.current = null;
    }
    setChanting(false);
  };

  useEffect(() => {
    return () => {
      stopChant();
      if (speakFlashTimerRef.current) window.clearTimeout(speakFlashTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (view !== 'map') stopChant();
  }, [view]);

  const totalStars = useMemo(() => getTotalStars(progress), [progress]);
  const completedLetters = useMemo(() => getCompletedLettersCount(progress), [progress]);
  const maxStars = ALPHABET.length * 5; // 130 stars
  const pct = Math.round((totalStars / maxStars) * 100);

  const visibleLetters = useMemo(() => {
    return ALPHABET.filter((l) => {
      if (mapFilter === 'all') return true;
      if (mapFilter === 'vowels') return l.isVowel;
      return l.group === mapFilter;
    });
  }, [mapFilter]);

  const selectedLetter = useMemo(
    () => ALPHABET.find((l) => l.upper === selectedUpper) || ALPHABET[0],
    [selectedUpper]
  );

  const pronounceLetterCard = (upper: string, word: string) => {
    setSpeakingUpper(upper);
    if (speakFlashTimerRef.current) window.clearTimeout(speakFlashTimerRef.current);
    speakFlashTimerRef.current = window.setTimeout(() => {
      setSpeakingUpper((curr) => (curr === upper ? null : curr));
    }, 1250);

    playPop(progress.soundEnabled);
    if (progress.speakMode === 'phonics') {
      speakLetterPhonics(upper, progress.soundEnabled, true, progress.calmMode);
      return;
    }
    const text =
      progress.speakMode === 'letter'
        ? upper
        : progress.speakMode === 'word'
          ? word
          : `${upper}, ${word}`;

    speakEnglish(text, progress.soundEnabled, progress.calmMode);
  };

  const handleToggleChant = () => {
    if (chanting) {
      stopChant();
      return;
    }
    if (visibleLetters.length === 0) return;

    setChanting(true);
    let idx = 0;
    const playStep = () => {
      const target = visibleLetters[idx];
      if (!target) {
        stopChant();
        return;
      }
      setSpeakingUpper(target.upper);
      if (progress.speakMode === 'phonics') {
        speakLetterPhonics(target.upper, progress.soundEnabled, true, progress.calmMode);
      } else {
        const phrase =
          progress.speakMode === 'letter'
            ? target.upper
            : progress.speakMode === 'word'
              ? target.word
              : `${target.upper}, ${target.word}`;
        speakEnglish(phrase, progress.soundEnabled, progress.calmMode);
      }
      idx += 1;
      if (idx >= visibleLetters.length) {
        window.setTimeout(() => {
          stopChant();
          setSpeakingUpper(null);
        }, 1900);
      }
    };

    playStep();
    const intervalMs = progress.calmMode ? 2800 : 2100;
    chantTimerRef.current = window.setInterval(() => {
      if (idx >= visibleLetters.length) {
        stopChant();
        return;
      }
      playStep();
    }, intervalMs);
  };

  const handleCompleteActivity = (upper: string, key: ActivityKey) => {
    setProgress((prev) => {
      const current = prev.letters[upper] || {};
      if (current[key]) return prev;
      return {
        ...prev,
        letters: {
          ...prev.letters,
          [upper]: { ...current, [key]: true },
        },
      };
    });
  };

  const handleGameCompleted = (newStreak?: number) => {
    setProgress((prev) => ({
      ...prev,
      gamesPlayed: prev.gamesPlayed + 1,
      bestQuizStreak:
        typeof newStreak === 'number'
          ? Math.max(prev.bestQuizStreak, newStreak)
          : prev.bestQuizStreak,
    }));
  };

  const badges = useMemo(() => {
    const colorCount = ALPHABET.filter((l) => progress.letters[l.upper]?.color).length;
    const traceCount = ALPHABET.filter((l) => progress.letters[l.upper]?.trace).length;
    return [
      { id: 'first', title: 'أول خطوة', desc: 'اجمع 5 نجوم', unlocked: totalStars >= 5, color: '#0284C7' },
      { id: 'artist', title: 'فنان الألوان', desc: 'لوّن أشكال 5 حروف', unlocked: colorCount >= 5, color: '#EC4899' },
      { id: 'writer', title: 'خطّاط صغير', desc: 'تتبّع 5 حروف كاملة', unlocked: traceCount >= 5, color: '#059669' },
      { id: 'gamer', title: 'بطل الألعاب', desc: 'أنهِ 3 ألعاب تفاعلية', unlocked: progress.gamesPlayed >= 3, color: '#7C3AED' },
      { id: 'half', title: 'نصف الرحلة', desc: 'أكمل 13 حرفاً', unlocked: completedLetters >= 13, color: '#D97706' },
      { id: 'champion', title: 'نجم الأبجدية', desc: 'أكمل 26 حرفاً (A–Z)', unlocked: completedLetters >= 26, color: '#E11D48' },
    ];
  }, [progress, totalStars, completedLetters]);

  const protectedShareUrl = useMemo(() => {
    if (typeof window === 'undefined') return '';
    const params = new URLSearchParams();
    params.set('mode', 'interactive');
    params.set('lock', '1');
    if (presenterName) params.set('brand', presenterName);
    if (contactPhone) params.set('phone', contactPhone);
    if (sharePin.trim()) params.set('code', hashAccessCode(sharePin));
    return `${window.location.origin}/?${params.toString()}`;
  }, [presenterName, contactPhone, sharePin]);

  const whatsappShareMessage = useMemo(() => {
    const pinLine = sharePin.trim() ? `\nرمز الدخول الخاص بيكم: ${sharePin.trim()}\n` : '\n';
    return `أهلاً بيكم! 🎉\nدي النسخة الرقمية التفاعلية الكاملة (المحمية) من كتاب:\nLittle Stars ABC — نجوم الإنجليزية الصغار\nتقديم: ${presenterName}\n\n• اضغط على أي حرف ليُنطق فوراً (مناسبة أيضاً لأطفال صعوبات التعلّم)\n• 5 أنشطة وألعاب وتلوين وتتبع لكل حرف A–Z\n• شهادات وأوسمة ونجوم تُحفظ تلقائياً على جهاز الطفل\n${pinLine}افتح الكتاب مباشرة من الرابط ده:\n${protectedShareUrl}\n\nللاستفسار (هاتف / واتس أب): ${contactPhone}`;
  }, [presenterName, contactPhone, sharePin, protectedShareUrl]);

  const copyTextSafe = async (txt: string, onDone: () => void) => {
    try {
      await navigator.clipboard.writeText(txt);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = txt;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    onDone();
  };

  if (!open) return null;

  /* ---------- SINGLE-DEVICE LICENSE GATE (PREVENTS SHARING A COPY) ---------- */
  if (requiresSingleDeviceLicense && (licenseChecking || !licenseVerified)) {
    const handleActivateSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      if (licenseSubmitting) return;
      setLicenseSubmitting(true);
      setLicenseError(null);
      const res = await activateOrVerifyLicense(licenseInput);
      setLicenseSubmitting(false);
      if (res.ok) {
        playSuccess(progress.soundEnabled);
        setActiveLicenseCode(res.code);
        setLicenseVerified(true);
      } else {
        playTryAgain(progress.soundEnabled);
        setLicenseError(mapLicenseErrorAr(res.reason));
      }
    };

    return (
      <div
        dir="rtl"
        onContextMenu={(e) => e.preventDefault()}
        className="fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-br from-slate-900 via-sky-900 to-emerald-900 p-4 select-none"
      >
        <div className="w-full max-w-md rounded-3xl border-4 border-white bg-white p-7 text-center shadow-2xl">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
            <ShieldCheck className="h-8 w-8" />
          </span>
          <h1 dir="ltr" className="mt-4 font-en-display text-3xl font-bold text-slate-900">
            Little Stars ABC
          </h1>
          <p className="mt-1 text-sm font-extrabold text-emerald-700">
            نسخة شخصية محمية (جهاز واحد فقط)
          </p>

          {licenseChecking ? (
            <div className="mt-6 flex flex-col items-center gap-2 py-4 text-xs font-extrabold text-slate-600">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-sky-200 border-t-sky-600" />
              <span>جارٍ التحقق من ملكية هذه النسخة...</span>
            </div>
          ) : inAppInfo.inApp && !dismissedInAppWarning ? (
            <div className="mt-5 space-y-3 rounded-2xl border-2 border-amber-300 bg-amber-50 p-4 text-right">
              <p className="text-sm font-extrabold text-amber-950">
                تنبيه مهم قبل التفعيل ({inAppInfo.name})
              </p>
              <p className="text-xs font-bold leading-relaxed text-amber-900">
                أنت تفتح الرابط الآن من داخل متصفح تطبيق <strong>{inAppInfo.name}</strong> المؤقت. حتى لا تُقفل نسختك عليه ثم تُرفض عند فتحها من Chrome أو Safari: اضغط النقاط <strong>⋮</strong> بالأعلى واختر <strong>«فتح في المتصفح»</strong>.
              </p>
              <button
                type="button"
                onClick={() =>
                  void copyTextSafe(window.location.href, () => {
                    setCopiedCurrentLink(true);
                    window.setTimeout(() => setCopiedCurrentLink(false), 2000);
                  })
                }
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-sky-600 py-2.5 text-xs font-extrabold text-white hover:bg-sky-700 cursor-pointer"
              >
                {copiedCurrentLink ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                <span>
                  {copiedCurrentLink ? 'تم نسخ الرابط — الصقه في Chrome أو Safari!' : 'نسخ الرابط لفتحه في المتصفح الأساسي'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setDismissedInAppWarning(true)}
                className="w-full rounded-xl border border-amber-300 bg-white py-2 text-[11px] font-extrabold text-amber-950 hover:bg-amber-100 cursor-pointer"
              >
                متابعة التفعيل داخل هذا المتصفح على أي حال
              </button>
            </div>
          ) : (
            <form onSubmit={handleActivateSubmit} className="mt-5 space-y-3 text-right">
              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-extrabold text-slate-700">
                  <KeyRound className="h-4 w-4 text-emerald-600" />
                  <span>أدخل كود التفعيل الشخصي الخاص بك:</span>
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={licenseInput}
                  onChange={(e) => {
                    setLicenseInput(e.target.value.toUpperCase());
                    setLicenseError(null);
                  }}
                  placeholder="LS-XXXX-XXXX"
                  className="w-full rounded-2xl border-2 border-slate-200 bg-slate-50 px-4 py-3 text-center font-en-display text-lg font-bold tracking-widest text-slate-900 outline-none focus:border-emerald-500 focus:bg-white"
                  autoFocus
                />
                {licenseError && (
                  <p className="mt-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-center text-xs font-extrabold leading-relaxed text-rose-700">
                    {licenseError}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={licenseSubmitting}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 py-3.5 text-sm font-extrabold text-white shadow-md hover:bg-emerald-700 disabled:opacity-60 cursor-pointer"
              >
                <Lock className="h-4 w-4" />
                <span>{licenseSubmitting ? 'جارٍ التفعيل...' : 'تفعيل وربط النسخة بهذا الجهاز'}</span>
              </button>

              <p className="text-center text-[10.5px] font-semibold leading-relaxed text-slate-400">
                بمجرد التفعيل يُربط الكود بهذا الجهاز والمتصفح فقط ولا يمكن استخدامه أو إرساله لجهاز آخر.
              </p>
            </form>
          )}

          <p className="mt-4 text-[11px] font-bold text-slate-400">
            للحصول على نسخة شخصية أو نقل نسختك لجهاز جديد تواصل مباشرة:
          </p>
          <div className="mt-2">
            <SupportLinksRow phone={contactPhone} compact includeYouTube={false} />
          </div>
          <p dir="ltr" className="mt-2 font-en-display text-xs font-bold text-slate-500">
            {contactPhone}
          </p>
        </div>
      </div>
    );
  }

  /* ---------- OPTIONAL ACCESS CODE GATE FOR PROTECTED SHARED LINKS ---------- */
  if (effectiveLocked && requiredCodeHash && !gateUnlocked) {
    const handleUnlock = (e: React.FormEvent) => {
      e.preventDefault();
      if (hashAccessCode(gateInput) === requiredCodeHash) {
        try {
          window.sessionStorage.setItem(`ls-unlock-${requiredCodeHash}`, '1');
        } catch {
          // ignore
        }
        playSuccess(progress.soundEnabled);
        setGateError(false);
        setGateUnlocked(true);
      } else {
        playTryAgain(progress.soundEnabled);
        setGateError(true);
      }
    };

    return (
      <div
        dir="rtl"
        onContextMenu={(e) => e.preventDefault()}
        className="fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-br from-sky-600 via-sky-500 to-teal-500 p-4 select-none"
      >
        <form
          onSubmit={handleUnlock}
          className="w-full max-w-md rounded-3xl border-4 border-white bg-white p-7 text-center shadow-2xl"
        >
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-sky-100 text-sky-700">
            <Lock className="h-8 w-8" />
          </span>
          <h1 dir="ltr" className="mt-4 font-en-display text-3xl font-bold text-slate-900">
            Little Stars ABC
          </h1>
          <p className="mt-1 text-sm font-extrabold text-emerald-700">
            النسخة الرقمية التفاعلية المحمية
          </p>
          <p className="mt-2 text-xs font-bold text-slate-500">
            مقدّمة من: <strong className="text-slate-800">{presenterName}</strong>
          </p>

          <div className="mt-5 text-right">
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-extrabold text-slate-700">
              <KeyRound className="h-4 w-4 text-sky-600" />
              <span>أدخل رمز الدخول الخاص بالكتاب:</span>
            </label>
            <input
              type="text"
              value={gateInput}
              onChange={(e) => {
                setGateInput(e.target.value);
                setGateError(false);
              }}
              placeholder="مثال: 2026"
              className="w-full rounded-2xl border-2 border-slate-200 bg-slate-50 px-4 py-3 text-center text-lg font-extrabold tracking-widest text-slate-900 outline-none focus:border-sky-500 focus:bg-white"
              autoFocus
            />
            {gateError && (
              <p className="mt-2 text-center text-xs font-bold text-rose-600">
                الرمز غير صحيح، تأكد من الرمز المرسل إليك.
              </p>
            )}
          </div>

          <button
            type="submit"
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-sky-600 py-3.5 text-sm font-extrabold text-white shadow-md hover:bg-sky-700 cursor-pointer"
          >
            <ShieldCheck className="h-5 w-5" />
            <span>فتح الكتاب التفاعلي</span>
          </button>

          <p className="mt-4 text-[11px] font-bold text-slate-400">
            للحصول على الرمز أو الدعم الفني تواصل مباشرة:
          </p>
          <div className="mt-2">
            <SupportLinksRow phone={contactPhone} compact includeYouTube={false} />
          </div>
          <p dir="ltr" className="mt-2 font-en-display text-xs font-bold text-slate-500">
            {contactPhone}
          </p>
        </form>
      </div>
    );
  }

  return (
    <div
      dir="rtl"
      onContextMenu={(e) => {
        if (effectiveLocked) e.preventDefault();
      }}
      className={`fixed inset-x-0 top-0 z-50 flex h-[100dvh] w-full flex-col overflow-hidden print:static print:h-auto print:overflow-visible print:bg-white ${
        effectiveLocked ? 'select-none' : ''
      } ${
        progress.calmMode
          ? 'bg-[#F8FAFC]'
          : 'bg-gradient-to-br from-[#F0F9FF] via-[#FDF2F8]/35 to-[#ECFDF5]/60'
      }`}
    >
      {/* Subtle Anti-Copy Brand Watermark in Protected Mode */}
      {effectiveLocked && (
        <div
          aria-hidden="true"
          dir="ltr"
          className="no-print gpu-layer pointer-events-none fixed inset-0 z-40 flex flex-col items-center justify-around overflow-hidden opacity-[0.045]"
        >
          {[0, 1, 2].map((row) => (
            <div
              key={row}
              className="flex w-[140%] -rotate-[22deg] items-center justify-around"
            >
              <span className="font-en-display whitespace-nowrap text-3xl font-bold text-slate-900">
                {presenterName}{activeLicenseCode ? ` · ${activeLicenseCode}` : ''}
              </span>
              <span className="font-en-display whitespace-nowrap text-3xl font-bold text-slate-900">
                Little Stars ABC · {contactPhone}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Preview Mode Exit Ribbon (only when creator clicked "معاينة كما يراها الطالب") */}
      {previewLocked && !lockedMode && (
        <div className="no-print flex shrink-0 items-center justify-between bg-slate-900 px-4 py-1.5 text-xs font-bold text-white">
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            أنت الآن في وضع المعاينة المحمية كما يراها الطالب/العميل تماماً (التعديل والطباعة مخفية).
          </span>
          <button
            type="button"
            onClick={() => setPreviewLocked(false)}
            className="rounded-lg bg-white/15 px-3 py-1 text-[11px] font-extrabold hover:bg-white/25 cursor-pointer"
          >
            إنهاء المعاينة
          </button>
        </div>
      )}

      {/* Top Interactive Navigation Bar */}
      <header className="no-print relative z-20 shrink-0 border-b border-slate-200 bg-white px-3 py-2.5 shadow-xs sm:bg-white/95 sm:backdrop-blur-xs sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2.5">
          {/* Left: Back (Creator only) + Brand */}
          <div className="flex items-center gap-2.5">
            {!effectiveLocked && (
              <button
                type="button"
                onClick={onClose}
                className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-extrabold text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <ArrowRight className="h-4 w-4" />
                <span className="sm:hidden">المطبوع</span>
                <span className="hidden sm:inline">الكتاب المطبوع</span>
              </button>
            )}
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-emerald-500 text-white shadow-xs">
                <BookOpen className="h-5 w-5" />
              </span>
              <div>
                <p dir="ltr" className="font-en-display text-sm font-bold leading-none text-slate-900">
                  Little Stars ABC
                </p>
                <p className="text-[10.5px] font-extrabold text-emerald-700">
                  {effectiveLocked ? `تقديم: ${presenterName}` : 'النسخة الرقمية التفاعلية'}
                </p>
              </div>
            </div>
          </div>

          {/* Center: 6 Main Views starting with Cover (smooth single-row scroll on mobile) */}
          <nav className="no-scrollbar order-3 flex w-full flex-nowrap items-center gap-1 overflow-x-auto rounded-2xl bg-slate-100 p-1 lg:order-2 lg:w-auto lg:overflow-visible">
            {[
              { id: 'cover', label: 'الغلاف', icon: Sparkles },
              { id: 'book', label: 'الكتاب (162)', icon: BookOpen },
              { id: 'map', label: 'خريطة الحروف', icon: Map },
              { id: 'games', label: 'الألعاب', icon: Gamepad2 },
              { id: 'guide', label: 'إرشادات', icon: GraduationCap },
              { id: 'certificate', label: 'شهادتي', icon: Award },
            ].map((item) => {
              const Icon = item.icon;
              const active = view === item.id || (view === 'letter' && item.id === 'map');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    playPop(progress.soundEnabled);
                    setView(item.id as DigitalView);
                  }}
                  className={`flex shrink-0 whitespace-nowrap items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] sm:px-3 sm:text-xs font-extrabold transition-all cursor-pointer ${
                    active
                      ? 'bg-white text-sky-700 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right: Share (Creator only) + Star Counter + Calm Mode + Feedback + Sound */}
          <div className="order-2 flex items-center gap-1.5 sm:gap-2 lg:order-3">
            {!effectiveLocked && (
              <button
                type="button"
                onClick={() => setShareOpen(true)}
                className="flex items-center gap-1.5 rounded-xl bg-slate-900 px-2.5 py-1.5 text-[11px] font-extrabold text-white shadow-xs hover:bg-slate-800 cursor-pointer"
                title="مشاركة النسخة المحمية"
              >
                <Share2 className="h-3.5 w-3.5 text-emerald-400" />
                <span className="hidden md:inline">مشاركة محمية</span>
              </button>
            )}

            <div className="hidden sm:flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1.5">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
              <span className="text-[11px] font-extrabold text-amber-950 tabular-nums">
                {totalStars}/{maxStars}
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                setProgress((p) => {
                  const nextCalm = !p.calmMode;
                  // Auto-suggest calm owl voice when enabling learning-difficulties mode
                  const nextVoice = nextCalm ? 'owl' : p.characterVoice;
                  syncAudioPreferences(p.volume, nextVoice, p.useNaturalVoice);
                  return { ...p, calmMode: nextCalm, characterVoice: nextVoice };
                });
              }}
              className={`flex items-center gap-1 rounded-xl border px-2 py-1.5 text-[11px] font-extrabold cursor-pointer sm:px-2.5 ${
                progress.calmMode
                  ? 'border-emerald-500 bg-emerald-600 text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
              title="وضع هادئ وصوت أبطأ مناسب لأطفال صعوبات التعلّم"
            >
              <Heart className="h-3.5 w-3.5" />
              <span className="hidden md:inline">
                {progress.calmMode ? 'صعوبات التعلّم ✓' : 'صعوبات التعلّم'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setFeedbackOpen(true)}
              className={`flex items-center gap-1 rounded-xl border px-2 py-1.5 text-[11px] font-extrabold cursor-pointer sm:px-2.5 ${
                feedbackSubmitted
                  ? 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100'
                  : 'border-amber-300 bg-amber-400/20 text-amber-950 hover:bg-amber-100'
              }`}
              title="قيّم تجربتك مع الكتاب"
              aria-label="تقييم الكتاب"
            >
              <MessageSquareHeart className="h-3.5 w-3.5 text-amber-600" />
              <span className="hidden xl:inline">{feedbackSubmitted ? 'تقييمك ✓' : 'قيّم'}</span>
            </button>

            <button
              type="button"
              onClick={() => setSoundPanelOpen(true)}
              className={`flex items-center gap-1 rounded-xl border px-2 py-1.5 text-[11px] font-extrabold transition-colors cursor-pointer sm:gap-1.5 sm:px-2.5 ${
                progress.soundEnabled && progress.volume > 0.01
                  ? 'border-sky-300 bg-sky-50 text-sky-900 hover:bg-sky-100'
                  : 'border-slate-200 bg-slate-100 text-slate-500 hover:bg-slate-200'
              }`}
              title="التحكم في مستوى الصوت واختيار صوت الشخصية"
              aria-label="إعدادات الصوت وأصوات الشخصيات"
            >
              <span className="text-sm leading-none">{activeVoiceMeta.emoji}</span>
              {!progress.soundEnabled || progress.volume <= 0.01 ? (
                <VolumeX className="h-3.5 w-3.5 text-rose-600" />
              ) : progress.volume < 0.5 ? (
                <Volume1 className="h-3.5 w-3.5 text-sky-700" />
              ) : (
                <Volume2 className="h-3.5 w-3.5 text-sky-700" />
              )}
              <span className="hidden sm:inline tabular-nums">
                {progress.soundEnabled ? `${Math.round(progress.volume * 100)}%` : 'كتم'}
              </span>
            </button>

            <PWAInstallButton />
          </div>
        </div>
      </header>

      {/* Scrollable Stage (locks to exact remaining viewport height in Book mode so full A4 page fits cleanly!) */}
      <div
        className={`relative z-10 flex-1 min-h-0 print:overflow-visible print:pb-0 ${
          view === 'book' ? 'flex flex-col overflow-hidden pb-0' : 'overflow-y-auto pb-10'
        }`}
      >
        {/* ---------- VIEW 0: INTERACTIVE FRONT COVER WITH SWIPE/TAP TO OPEN ---------- */}
        {view === 'cover' && (() => {
          const triggerOpenBook = () => {
            if (coverOpening) return;
            setCoverOpening(true);
            playFanfare(progress.soundEnabled);
            window.setTimeout(() => {
              setBookInitialPageId('guide');
              setView('book');
              setCoverOpening(false);
            }, 340);
          };

          const maxCoverW = Math.max(240, viewport.w - 40);
          const maxCoverH = Math.max(320, viewport.h - 270);
          const coverScale = Number(
            Math.max(0.3, Math.min(0.6, maxCoverW / 794, maxCoverH / 1123)).toFixed(3)
          );
          const cw = Math.round(794 * coverScale);
          const ch = Math.round(1123 * coverScale);

          return (
            <div
              onPointerDown={(e) => {
                coverDragRef.current = { x: e.clientX, y: e.clientY };
              }}
              onPointerUp={(e) => {
                if (!coverDragRef.current) return;
                const dx = e.clientX - coverDragRef.current.x;
                const dy = e.clientY - coverDragRef.current.y;
                coverDragRef.current = null;
                // Swipe right, swipe left, or swipe up opens the book smoothly
                if (dx > 45 || dx < -45 || dy < -45) {
                  triggerOpenBook();
                }
              }}
              onPointerCancel={() => {
                coverDragRef.current = null;
              }}
              className="mx-auto flex min-h-full max-w-4xl flex-col items-center justify-center gap-5 px-4 py-6 touch-pan-x select-none"
            >
              {/* Animated Up/Right Open Hint Indicator */}
              <button
                type="button"
                onClick={triggerOpenBook}
                className="group flex items-center gap-2.5 rounded-full border-2 border-amber-300 bg-white/95 px-5 py-2 text-xs sm:text-sm font-extrabold text-slate-900 shadow-md transition-transform hover:scale-105 cursor-pointer"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-amber-400 text-slate-900 animate-bounce">
                  <ChevronUp className="h-4 w-4" />
                </span>
                <span>اسحب للأعلى أو لليمين أو اضغط الغلاف لفتح الكتاب</span>
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-sky-600 text-white animate-pulse">
                  <ChevronRight className="h-4 w-4" />
                </span>
              </button>

              {/* Tactile 3D Front Cover Book Preview */}
              <div
                role="button"
                tabIndex={0}
                onClick={triggerOpenBook}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') triggerOpenBook();
                }}
                aria-label="افتح كتاب Little Stars ABC"
                className={`gpu-layer group relative cursor-pointer overflow-hidden rounded-2xl border-4 border-white shadow-[0_28px_60px_-14px_rgba(15,23,42,0.42)] transition-transform duration-300 ${
                  coverOpening
                    ? 'scale-105 -translate-y-4 opacity-0'
                    : 'hover:-translate-y-1.5 hover:shadow-[0_34px_66px_-12px_rgba(15,23,42,0.5)]'
                }`}
                style={{ width: `${cw}px`, height: `${ch}px` }}
              >
                {/* Realistic subtle book spine edge */}
                <div className="pointer-events-none absolute inset-y-0 left-0 z-20 w-3 bg-gradient-to-r from-slate-900/25 via-white/15 to-transparent" />
                <div
                  style={{
                    transform: `scale(${coverScale})`,
                    transformOrigin: 'top right',
                    width: '210mm',
                    height: '297mm',
                  }}
                >
                  <CoverPage settings={settings} isPrint={false} totalPages={162} />
                </div>

                {/* Soft floating bottom corner open badge */}
                <div className="pointer-events-none absolute inset-x-0 bottom-4 z-20 flex justify-center">
                  <span className="inline-flex items-center gap-2 rounded-full bg-slate-900/85 px-5 py-2 text-xs font-extrabold text-yellow-300 shadow-lg backdrop-blur-xs">
                    <BookOpen className="h-4 w-4" />
                    <span>اضغط هنا لفتح الكتاب (162 صفحة)</span>
                  </span>
                </div>
              </div>

              {/* Direct Quick Action Buttons Under Cover */}
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={triggerOpenBook}
                  className="flex items-center gap-2 rounded-2xl bg-sky-600 px-7 py-3 text-sm font-extrabold text-white shadow-md transition-transform hover:scale-[1.03] hover:bg-sky-700 cursor-pointer"
                >
                  <BookOpen className="h-5 w-5" />
                  <span>افتح الكتاب من البداية (162 صفحة)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playPop(progress.soundEnabled);
                    setView('map');
                  }}
                  className="flex items-center gap-2 rounded-2xl border-2 border-emerald-300 bg-emerald-50 px-5 py-3 text-sm font-extrabold text-emerald-900 shadow-xs hover:bg-emerald-100 cursor-pointer"
                >
                  <Volume2 className="h-5 w-5 text-emerald-700" />
                  <span>خريطة الحروف الناطقة</span>
                </button>
              </div>
            </div>
          );
        })()}

        {/* ---------- VIEW 1: ALPHABET INTERACTIVE MAP (TAP = SPEAK IMMEDIATELY!) ---------- */}
        {view === 'map' && (
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-3 py-5 sm:px-6">
            {/* Welcome & Progress Hero */}
            <div className="grid grid-cols-1 items-center gap-4 rounded-3xl border-2 border-sky-200 bg-gradient-to-l from-sky-600 via-sky-500 to-teal-500 p-5 text-white shadow-md md:grid-cols-12">
              <div className="md:col-span-8 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-3 py-1 text-[11px] font-extrabold">
                    <Sparkles className="h-3.5 w-3.5 text-yellow-300" />
                    <span>تقديم: {presenterName}</span>
                  </span>
                  <span className="rounded-full bg-yellow-300 px-3 py-1 text-[11px] font-extrabold text-slate-900">
                    مناسب للجميع ولأطفال صعوبات التعلّم
                  </span>
                  {effectiveLocked && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-900/35 px-3 py-1 text-[11px] font-bold">
                      <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" />
                      <span>نسخة أصلية محمية</span>
                    </span>
                  )}
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold leading-tight">
                  أهلاً يا{' '}
                  <span className="text-yellow-300">{childDisplay}</span>! اضغط على أي حرف لتسمعه فوراً
                </h1>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <input
                    type="text"
                    value={settings.childName}
                    onChange={(e) => onUpdateChildName(e.target.value)}
                    placeholder="اكتب اسم الطفل هنا لتخصيص الشهادة..."
                    className="w-full max-w-xs rounded-xl border border-white/40 bg-white/95 px-3.5 py-2 text-xs font-bold text-slate-900 outline-none placeholder:text-slate-400 select-text"
                  />
                  <span className="text-xs font-bold text-white/90">
                    النجوم والكتابات تُحفظ تلقائياً على جهازك!
                  </span>
                </div>
              </div>

              <div className="md:col-span-4 rounded-2xl bg-white/18 p-4 backdrop-blur-xs">
                <div className="flex items-center justify-between text-xs font-extrabold">
                  <span>تقدّمك الكامل</span>
                  <span className="tabular-nums">{pct}%</span>
                </div>
                <div className="mt-2 h-3.5 w-full overflow-hidden rounded-full bg-white/30">
                  <div
                    className="h-full rounded-full bg-yellow-300 transition-all duration-300"
                    style={{ width: `${Math.max(pct, 3)}%` }}
                  />
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2 text-center text-[11px] font-extrabold">
                  <div className="rounded-xl bg-white/15 py-2">
                    <p className="text-lg font-en-display leading-none">{completedLetters}/26</p>
                    <p className="mt-0.5 text-white/85">حروف مكتملة</p>
                  </div>
                  <div className="rounded-xl bg-white/15 py-2">
                    <p className="text-lg font-en-display leading-none">{totalStars}</p>
                    <p className="mt-0.5 text-white/85">نجمة ذهبية</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Speech Control Bar + Auto-Read All A–Z */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-xs">
              <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold">
                <span className="text-slate-600">عند الضغط على الحرف ينطق:</span>
                {[
                  { id: 'both', label: 'الحرف والكلمة' },
                  { id: 'phonics', label: 'صوت الحرف (Phonics)' },
                  { id: 'letter', label: 'الحرف فقط' },
                  { id: 'word', label: 'الكلمة فقط' },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => updateSpeakMode(m.id as 'both' | 'letter' | 'phonics' | 'word')}
                    className={`rounded-xl border px-3 py-1.5 cursor-pointer ${
                      progress.speakMode === m.id
                        ? 'border-sky-600 bg-sky-600 text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSoundPanelOpen(true)}
                  className="flex items-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-extrabold text-sky-900 hover:bg-sky-100 cursor-pointer"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5 text-sky-700" />
                  <span>{activeVoiceMeta.emoji} {activeVoiceMeta.nameAr}</span>
                  <span className="rounded-md bg-white px-1.5 py-0.5 text-[10px] text-sky-700 tabular-nums">
                    {Math.round(progress.volume * 100)}%
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleToggleChant}
                  className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-extrabold shadow-xs cursor-pointer ${
                    chanting
                      ? 'bg-rose-600 text-white hover:bg-rose-700'
                      : 'bg-emerald-600 text-white hover:bg-emerald-700'
                  }`}
                >
                  {chanting ? <Square className="h-3.5 w-3.5 fill-white" /> : <Play className="h-3.5 w-3.5" />}
                  <span>{chanting ? 'إيقاف القراءة التلقائية' : 'اقرأ كل الحروف بالترتيب'}</span>
                </button>
              </div>
            </div>

            {/* Learning Difficulties Active Helper Strip */}
            {progress.calmMode && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-emerald-300 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-950">
                <div className="flex items-center gap-2">
                  <Heart className="h-4 w-4 shrink-0 text-emerald-700" />
                  <span>
                    وضع <strong>صعوبات التعلّم</strong> مفعّل: ألوان هادئة، نطق أبطأ بصوت البومة الحكيمة، ومساحة مريحة مع تلميحات للتمييز بين <strong>b / d</strong> و <strong>p / q</strong>.
                  </span>
                </div>
                <span className="rounded-full bg-white px-2.5 py-0.5 text-[10.5px] font-extrabold text-emerald-800 border border-emerald-200">
                  اضغط على الحرف فقط ليُنطق دون انتقال
                </span>
              </div>
            )}

            {/* Group Filter Pills */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'all', label: 'كل الحروف (A–Z)' },
                  ...ALPHABET_GROUPS.map((g) => ({ id: g.id, label: g.range })),
                  { id: 'vowels', label: 'الحروف المتحركة (Vowels)' },
                ].map((f) => (
                  <button
                    key={String(f.id)}
                    type="button"
                    onClick={() => {
                      stopChant();
                      playPop(progress.soundEnabled);
                      setMapFilter(f.id as MapFilter);
                    }}
                    className={`rounded-xl border px-3.5 py-2 text-xs font-extrabold cursor-pointer ${
                      mapFilter === f.id
                        ? 'border-sky-600 bg-sky-600 text-white shadow-xs'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    stopChant();
                    playPop(progress.soundEnabled);
                    setView('book');
                  }}
                  className="flex items-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2 text-xs font-extrabold text-white shadow-xs hover:bg-sky-700 cursor-pointer"
                >
                  <BookOpen className="h-4 w-4" />
                  <span>تصفّح الكتاب الكامل (162 صفحة)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playPop(progress.soundEnabled);
                    setView('games');
                  }}
                  className="flex items-center gap-1.5 rounded-xl bg-violet-600 px-4 py-2 text-xs font-extrabold text-white shadow-xs hover:bg-violet-700 cursor-pointer"
                >
                  <Gamepad2 className="h-4 w-4" />
                  <span>الألعاب التفاعلية</span>
                </button>
              </div>
            </div>

            {/* Giant Tactile 26-Letter Grid: CLICK CARD = SPEAK ONLY (NO NAVIGATION!) */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {visibleLetters.map((l) => {
                const stars = getLetterStarCount(progress, l.upper);
                const complete = stars === 5;
                const isSpeaking = speakingUpper === l.upper;
                return (
                  <div
                    key={l.upper}
                    className={`relative flex flex-col justify-between rounded-3xl border-2 bg-white p-3.5 shadow-xs transition-all ${
                      isSpeaking
                        ? 'scale-[1.04] shadow-lg ring-4'
                        : complete
                          ? 'border-emerald-400 bg-emerald-50/35 hover:shadow-md'
                          : 'hover:-translate-y-0.5 hover:shadow-md'
                    }`}
                    style={
                      isSpeaking
                        ? { borderColor: l.color, boxShadow: `0 0 0 4px ${l.borderHex}` }
                        : !complete
                          ? { borderColor: l.borderHex }
                          : undefined
                    }
                  >
                    {/* Main clickable card surface: ONLY SPEAKS, stays on Map! */}
                    <button
                      type="button"
                      onClick={() => pronounceLetterCard(l.upper, l.word)}
                      className="flex flex-col items-center gap-1 text-center cursor-pointer active:scale-95 transition-transform"
                      aria-label={`اضغط لنطق حرف ${l.upper} وكلمة ${l.word}`}
                    >
                      <span
                        className={`absolute left-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full transition-colors ${
                          isSpeaking
                            ? 'text-white animate-pulse'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                        style={isSpeaking ? { backgroundColor: l.color } : undefined}
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                      </span>

                      <div className="flex items-center justify-center pt-1" dir="ltr">
                        <span
                          className="font-en-display text-4xl font-bold leading-none"
                          style={{ color: l.color }}
                        >
                          {l.upper}
                          {l.lower}
                        </span>
                      </div>
                      <LetterIllustration letter={l.upper} size={58} />
                      <p dir="ltr" className="font-en-kid text-sm font-bold text-slate-800">
                        {l.word}
                      </p>
                      <span
                        className="rounded-full px-2.5 py-0.5 text-[10.5px] font-extrabold"
                        style={{ backgroundColor: l.softBg, color: l.color }}
                      >
                        {l.arabicWord} · «{l.arabicSound}»
                      </span>
                      {progress.calmMode && CONFUSABLE_CUES[l.upper] && (
                        <span className="mt-0.5 rounded-lg bg-emerald-100 px-2 py-0.5 text-[10px] font-extrabold text-emerald-900">
                          {CONFUSABLE_CUES[l.upper]}
                        </span>
                      )}
                    </button>

                    {/* Stars + Separate Explicit Button to Open the 5 Activities */}
                    <div className="mt-2.5 space-y-2 border-t border-slate-100 pt-2">
                      <div className="flex items-center justify-center gap-1">
                        {[0, 1, 2, 3, 4].map((i) => (
                          <Star
                            key={i}
                            className={`h-3.5 w-3.5 ${
                              i < stars
                                ? 'fill-amber-400 text-amber-500'
                                : 'text-slate-200'
                            }`}
                          />
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          stopChant();
                          playPop(progress.soundEnabled);
                          setSelectedUpper(l.upper);
                          setView('letter');
                        }}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 py-1.5 text-[11px] font-extrabold text-slate-700 hover:border-sky-300 hover:bg-sky-50 hover:text-sky-800 cursor-pointer"
                      >
                        الأنشطة (5) ←
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ---------- VIEW 2: FULL 162-PAGE INTERACTIVE BOOK FLIPBOOK ---------- */}
        {view === 'book' && (
          <Suspense
            fallback={
              <div className="flex min-h-[50vh] items-center justify-center text-sm font-extrabold text-sky-700">
                جارٍ فتح الكتاب (162 صفحة)...
              </div>
            }
          >
            <InteractiveBookFlipbook
              settings={settings}
              soundEnabled={progress.soundEnabled}
              calmMode={progress.calmMode}
              initialPageId={bookInitialPageId}
            />
          </Suspense>
        )}

        {/* ---------- VIEW 2B: PARENT & TEACHER GUIDE (+ LEARNING DIFFICULTIES) ---------- */}
        {view === 'guide' && (
          <Suspense
            fallback={
              <div className="flex min-h-[50vh] items-center justify-center text-sm font-extrabold text-sky-700">
                جارٍ تحميل الإرشادات...
              </div>
            }
          >
            <ParentTeacherGuideView
              presenterName={presenterName}
              contactPhone={contactPhone}
              onOpenBookPage={(pageId) => {
                playPop(progress.soundEnabled);
                setBookInitialPageId(pageId);
                setView('book');
              }}
            />
          </Suspense>
        )}

        {/* ---------- VIEW 3: 5 INTERACTIVE ACTIVITIES FOR SELECTED LETTER ---------- */}
        {view === 'letter' && (
          <Suspense
            fallback={
              <div className="flex min-h-[50vh] items-center justify-center text-sm font-extrabold text-sky-700">
                جارٍ تحميل أنشطة الحرف...
              </div>
            }
          >
            <InteractiveLetterStudio
              letter={selectedLetter}
              letterProgress={progress.letters[selectedLetter.upper] || {}}
              soundEnabled={progress.soundEnabled}
              calmMode={progress.calmMode}
              onCompleteActivity={handleCompleteActivity}
              onSelectLetter={(upper) => setSelectedUpper(upper)}
              onBackToMap={() => setView('map')}
            />
          </Suspense>
        )}

        {/* ---------- VIEW 3: BONUS GAMES HUB ---------- */}
        {view === 'games' && (
          <Suspense
            fallback={
              <div className="flex min-h-[50vh] items-center justify-center text-sm font-extrabold text-sky-700">
                جارٍ تحميل الألعاب...
              </div>
            }
          >
            <InteractiveGamesHub
              soundEnabled={progress.soundEnabled}
              calmMode={progress.calmMode}
              bestQuizStreak={progress.bestQuizStreak}
              onGameCompleted={handleGameCompleted}
            />
          </Suspense>
        )}

        {/* ---------- VIEW 4: BADGES & PRINTABLE CERTIFICATE ---------- */}
        {view === 'certificate' && (
          <div className="mx-auto flex w-full max-w-4xl flex-col gap-5 px-3 py-6 sm:px-6">
            {/* Badges Grid */}
            <div className="no-print rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="mb-3 flex items-center gap-2 text-lg font-extrabold text-slate-900">
                <Trophy className="h-5 w-5 text-amber-500" />
                <span>أوسمة الإنجاز ({badges.filter((b) => b.unlocked).length} / {badges.length})</span>
              </h2>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {badges.map((b) => (
                  <div
                    key={b.id}
                    className={`flex flex-col items-center rounded-2xl border-2 p-3.5 text-center transition-all ${
                      b.unlocked
                        ? 'border-amber-300 bg-amber-50/70'
                        : 'border-slate-200 bg-slate-50 opacity-60'
                    }`}
                  >
                    <span
                      className="flex h-11 w-11 items-center justify-center rounded-2xl text-white shadow-xs"
                      style={{ backgroundColor: b.unlocked ? b.color : '#94A3B8' }}
                    >
                      <Star className={`h-6 w-6 ${b.unlocked ? 'fill-yellow-200' : ''}`} />
                    </span>
                    <p className="mt-2 text-sm font-extrabold text-slate-900">{b.title}</p>
                    <p className="text-[11px] font-semibold text-slate-500">{b.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Live Printable Certificate */}
            <div className="rounded-[32px] border-8 border-amber-300 bg-gradient-to-b from-amber-50 via-white to-sky-50 p-8 text-center shadow-lg">
              <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-amber-400 text-white shadow-md">
                <Award className="h-10 w-10" />
              </div>
              <p dir="ltr" className="font-en-display text-sm font-bold tracking-widest text-amber-700 uppercase">
                Certificate of Achievement
              </p>
              <h3 className="mt-1 text-3xl font-extrabold text-slate-900">
                شهادة تميّز ونجومية!
              </h3>
              <p className="mt-3 text-sm font-bold text-slate-600">
                تُمنح هذه الشهادة بكل فخر إلى البطل / البطلة:
              </p>
              <p className="mx-auto mt-2 max-w-md border-b-2 border-dashed border-amber-400 pb-2 text-4xl font-extrabold text-sky-700">
                {childDisplay}
              </p>
              <p className="mt-4 text-sm font-bold text-slate-700">
                لإتقانه التعلّم التفاعلي في كتاب{' '}
                <span dir="ltr" className="font-en-display font-bold text-rose-600">
                  Little Stars ABC
                </span>{' '}
                وجمعه <strong className="text-amber-700">{totalStars} نجمة ذهبية</strong> من أصل {maxStars} نجمة!
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-around gap-4 border-t border-slate-200 pt-5 text-xs font-extrabold text-slate-700">
                <div>
                  <p className="text-slate-400">مقدّم من</p>
                  <p dir="ltr" className="mt-1 font-en-display text-base text-slate-900">
                    {presenterName}
                  </p>
                </div>
                <div>
                  <p className="text-slate-400">الحروف المكتملة</p>
                  <p className="mt-1 text-base text-emerald-700">{completedLetters} / 26 حرف</p>
                </div>
                <div>
                  <p className="text-slate-400">الألعاب المنجزة</p>
                  <p className="mt-1 text-base text-violet-700">{progress.gamesPlayed} لعبة</p>
                </div>
              </div>
            </div>

            <div className="no-print flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    playFanfare(progress.soundEnabled);
                    window.print();
                  }}
                  className="flex items-center gap-2 rounded-2xl bg-sky-600 px-6 py-3 text-sm font-extrabold text-white shadow-sm hover:bg-sky-700 cursor-pointer"
                >
                  <Printer className="h-4 w-4" />
                  <span>طباعة الشهادة</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFeedbackOpen(true)}
                  className="flex items-center gap-2 rounded-2xl border-2 border-amber-300 bg-amber-50 px-4 py-3 text-sm font-extrabold text-amber-900 hover:bg-amber-100 cursor-pointer"
                >
                  <MessageSquareHeart className="h-4 w-4 text-amber-600" />
                  <span>{feedbackSubmitted ? 'تحديث تقييمك' : 'قيّم تجربتك'}</span>
                </button>
              </div>

              {!effectiveLocked && (
                !confirmReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="flex items-center gap-1.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-extrabold text-rose-700 hover:bg-rose-100 cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>بدء تقدّم جديد</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-2 rounded-2xl border border-rose-300 bg-rose-50 px-3 py-2 text-xs font-bold">
                    <span className="text-rose-900">هل أنت متأكد من مسح النجوم؟</span>
                    <button
                      type="button"
                      onClick={() => {
                        setProgress(DEFAULT_PROGRESS);
                        setConfirmReset(false);
                      }}
                      className="rounded-lg bg-rose-600 px-3 py-1 text-white cursor-pointer"
                    >
                      نعم، امسح
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="rounded-lg bg-white px-3 py-1 text-slate-700 border border-slate-200 cursor-pointer"
                    >
                      إلغاء
                    </button>
                  </div>
                )
              )}
            </div>
          </div>
        )}
      </div>

      {/* Persistent Read-Only Rights & Direct Support Footer in Protected Mode */}
      {effectiveLocked && view !== 'book' && (
        <footer className="pb-safe no-print relative z-20 flex shrink-0 flex-wrap items-center justify-center gap-x-4 gap-y-2 border-t border-slate-200 bg-white/95 px-4 py-2 text-center text-[11px] font-bold text-slate-500">
          <span>
            جميع الحقوق محفوظة ©{' '}
            <strong dir="ltr" className="font-en-display text-slate-800">{presenterName}</strong>
            {' · '}
            <a
              href={buildWhatsAppUrl(contactPhone)}
              target="_blank"
              rel="noopener noreferrer"
              dir="ltr"
              className="font-en-display font-bold text-emerald-700 hover:underline"
            >
              {contactPhone}
            </a>
          </span>
          <SupportLinksRow phone={contactPhone} compact />
          <button
            type="button"
            onClick={() => setFeedbackOpen(true)}
            className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-[10.5px] font-extrabold text-amber-900 hover:bg-amber-100 cursor-pointer"
          >
            <MessageSquareHeart className="h-3.5 w-3.5 text-amber-600" />
            <span>{feedbackSubmitted ? 'شكراً لتقييمك' : 'قيّم التجربة'}</span>
          </button>
        </footer>
      )}

      {/* ---------- CREATOR SHARE & PROTECTION MODAL ---------- */}
      {shareOpen && !effectiveLocked && (
        <div
          dir="rtl"
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
        >
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                  <ShieldCheck className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">
                    إرسال ومشاركة النسخة التفاعلية المحمية
                  </h3>
                  <p className="text-xs font-medium text-slate-500">
                    هذا الرابط يفتح الكتاب التفاعلي فقط، ويُخفي أدوات التعديل والطباعة ويُثبّت اسمك والعلامة المائية.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShareOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-12">
              <div className="space-y-4 sm:col-span-8">
                {/* Optional Student Access PIN */}
                <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-3.5">
                  <label className="mb-1.5 flex items-center gap-1.5 text-xs font-extrabold text-amber-950">
                    <KeyRound className="h-4 w-4 text-amber-700" />
                    <span>رمز دخول للطلاب (اختياري):</span>
                  </label>
                  <input
                    type="text"
                    value={sharePin}
                    onChange={(e) => setSharePin(e.target.value)}
                    placeholder="اتركه فارغاً للفتح المباشر، أو اكتب رمزاً مثل: 2026"
                    className="w-full rounded-xl border border-amber-200 bg-white px-3 py-2 text-xs font-bold text-slate-900 outline-none focus:border-amber-500"
                  />
                  <p className="mt-1 text-[10.5px] font-semibold text-amber-900/80">
                    عند كتابة رمز، لن يُفتح الكتاب إلا لمن ترسل له الرمز مع الرابط.
                  </p>
                </div>

                {/* Single-Device Per-Buyer License Info */}
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-3.5 text-[11px] font-bold leading-relaxed text-emerald-950">
                  <p className="flex items-center gap-1.5 font-extrabold text-emerald-900">
                    <ShieldCheck className="h-4 w-4 text-emerald-600" />
                    <span>تريد نسخة واحدة لكل شخص لا يمكن مشاركتها؟</span>
                  </p>
                  <p className="mt-1 text-emerald-800">
                    من <strong>لوحة المتابعة الخاصة (/?mode=admin)</strong> افتح تبويب <strong>«تراخيص النسخ (جهاز واحد)»</strong> وأنشئ كوداً فريداً لكل مشترٍ — يُقفل تلقائياً على أول جهاز يفتحه ويرفض أي جهاز ثانٍ فوراً!
                  </p>
                </div>

                {/* Protected Link Box */}
                <div className="space-y-2">
                  <p className="text-xs font-extrabold text-slate-800">رابط النسخة التفاعلية المحمية:</p>
                  <input
                    type="text"
                    readOnly
                    dir="ltr"
                    value={protectedShareUrl}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-left text-[11px] font-bold text-slate-700 outline-none"
                  />
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        copyTextSafe(protectedShareUrl, () => {
                          setCopiedLink(true);
                          window.setTimeout(() => setCopiedLink(false), 2000);
                        })
                      }
                      className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-extrabold text-white cursor-pointer ${
                        copiedLink ? 'bg-emerald-600' : 'bg-sky-600 hover:bg-sky-700'
                      }`}
                    >
                      {copiedLink ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                      <span>{copiedLink ? 'تم نسخ الرابط!' : 'نسخ الرابط المحمي'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        copyTextSafe(whatsappShareMessage, () => {
                          setCopiedWa(true);
                          window.setTimeout(() => setCopiedWa(false), 2000);
                        })
                      }
                      className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl border px-4 py-2.5 text-xs font-extrabold cursor-pointer ${
                        copiedWa
                          ? 'border-emerald-600 bg-emerald-600 text-white'
                          : 'border-emerald-300 bg-emerald-50 text-emerald-900 hover:bg-emerald-100'
                      }`}
                    >
                      {copiedWa ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                      <span>{copiedWa ? 'تم نسخ الرسالة!' : 'نسخ رسالة واتس أب'}</span>
                    </button>
                  </div>
                </div>

                {/* Preview Locked View */}
                <button
                  type="button"
                  onClick={() => {
                    setShareOpen(false);
                    setPreviewLocked(true);
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-slate-200 bg-white py-2.5 text-xs font-extrabold text-slate-800 hover:bg-slate-50 cursor-pointer"
                >
                  <Eye className="h-4 w-4 text-sky-600" />
                  <span>معاينة الكتاب الآن كما يراه الطالب/العميل</span>
                </button>
              </div>

              {/* Scannable QR Code */}
              <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-center sm:col-span-4">
                <div className="rounded-xl bg-white p-2 shadow-xs">
                  <QRCodeSVG
                    value={protectedShareUrl || 'https://little-stars-abc'}
                    size={132}
                    level="M"
                    bgColor="#FFFFFF"
                    fgColor="#0F172A"
                  />
                </div>
                <p className="text-[11px] font-extrabold text-slate-800">
                  كود QR للنسخة المحمية
                </p>
                <p className="text-[10px] font-semibold text-slate-500">
                  يمكن لأولياء الأمور مسحه بالكاميرا مباشرة!
                </p>
              </div>
            </div>

            <div className="mt-4 rounded-2xl border border-sky-200 bg-sky-50/70 p-3.5 text-[11px] font-bold leading-relaxed text-sky-950">
              <strong>معلومة هامة للحماية:</strong> هذا الوضع يمنع أي مستخدم من تغيير اسمك أو رقمك أو إزالة العلامة المائية أو الدخول لأدوات التعديل والطباعة. ولإرسال الرابط للآخرين خارج هذه الصفحة تأكّد من نشر التطبيق أولاً عبر زر <strong>Publish</strong> ثم شارك الرابط المنسوخ. (إذا أردت مستقبلاً حماية أقوى بحسابات وكلمات سر لكل طالب على السيرفر، يمكننا إضافتها بسهولة!)
            </div>
          </div>
        </div>
      )}

      {/* ---------- SOUND VOLUME & CHARACTER VOICES MODAL ---------- */}
      {soundPanelOpen && (
        <div
          dir="rtl"
          onClick={() => setSoundPanelOpen(false)}
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-5 sm:p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3.5">
              <div className="flex items-center gap-2.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-100 text-sky-700">
                  <Volume2 className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">
                    التحكم في الصوت وأصوات الشخصيات
                  </h3>
                  <p className="text-xs font-medium text-slate-500">
                    ارفع الصوت لوضوح أعلى واختر الشخصية المحبّبة لطفلك
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSoundPanelOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                aria-label="إغلاق نافذة الصوت"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Volume Slider & Quick Controls */}
            <div className="mt-4 rounded-2xl border-2 border-sky-100 bg-sky-50/60 p-4">
              <div className="mb-2.5 flex items-center justify-between">
                <span className="text-xs font-extrabold text-slate-900">مستوى الصوت</span>
                <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-extrabold text-sky-700 shadow-xs tabular-nums">
                  {progress.soundEnabled ? `${Math.round(progress.volume * 100)}%` : 'مكتوم (0%)'}
                </span>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => updateVolume(progress.volume - 0.1)}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-sky-200 bg-white text-sm font-extrabold text-sky-800 hover:bg-sky-100 cursor-pointer"
                  aria-label="خفض الصوت"
                >
                  −
                </button>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={progress.soundEnabled ? Math.round(progress.volume * 100) : 0}
                  onChange={(e) => updateVolume(Number(e.target.value) / 100)}
                  className="h-2.5 w-full cursor-pointer accent-sky-600"
                  aria-label="شريط التحكم في ارتفاع الصوت"
                />
                <button
                  type="button"
                  onClick={() => updateVolume(progress.volume + 0.1)}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-sky-200 bg-white text-sm font-extrabold text-sky-800 hover:bg-sky-100 cursor-pointer"
                  aria-label="رفع الصوت"
                >
                  +
                </button>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setProgress((p) => {
                      const nextEnabled = !p.soundEnabled;
                      const nextVol = nextEnabled && p.volume <= 0.01 ? 0.9 : p.volume;
                      syncAudioPreferences(nextVol, p.characterVoice, p.useNaturalVoice);
                      return { ...p, soundEnabled: nextEnabled, volume: nextVol };
                    })
                  }
                  className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-extrabold cursor-pointer ${
                    progress.soundEnabled
                      ? 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      : 'border-rose-300 bg-rose-600 text-white hover:bg-rose-700'
                  }`}
                >
                  {progress.soundEnabled ? (
                    <VolumeX className="h-3.5 w-3.5" />
                  ) : (
                    <Volume2 className="h-3.5 w-3.5" />
                  )}
                  <span>{progress.soundEnabled ? 'كتم الصوت' : 'تشغيل الصوت'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const testVol = progress.volume <= 0.01 ? 1 : progress.volume;
                    syncAudioPreferences(testVol, progress.characterVoice, progress.useNaturalVoice);
                    setProgress((p) => ({ ...p, soundEnabled: true, volume: testVol }));
                    playFanfare(true);
                    speakEnglish('A, Apple! Great job little star!', true, progress.calmMode);
                  }}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-sky-600 px-3 py-1.5 text-xs font-extrabold text-white shadow-xs hover:bg-sky-700 cursor-pointer"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  <span>جرّب مستوى الصوت الآن</span>
                </button>
              </div>
            </div>

            {/* Global Letter Speech Mode (applies across Map, Flipbook, Activities & Quizzes!) */}
            <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50/70 p-3.5">
              <p className="mb-2 text-xs font-extrabold text-amber-950">
                طريقة نطق الحروف في كل الكتاب والاختبارات:
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { id: 'phonics', label: 'صوت الحرف', hint: 'C → ك' },
                  { id: 'letter', label: 'الحرف فقط', hint: 'A' },
                  { id: 'both', label: 'الحرف والكلمة', hint: 'A, Apple' },
                  { id: 'word', label: 'الكلمة فقط', hint: 'Apple' },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      const mode = m.id as 'both' | 'letter' | 'phonics' | 'word';
                      updateSpeakMode(mode);
                      if (mode === 'phonics') {
                        speakLetterPhonics('C', true, true, progress.calmMode);
                      } else {
                        speakEnglish(
                          mode === 'letter' ? 'A' : mode === 'word' ? 'Apple' : 'A, Apple',
                          true,
                          progress.calmMode
                        );
                      }
                    }}
                    className={`rounded-xl border-2 px-2 py-2 text-center transition-all cursor-pointer ${
                      progress.speakMode === m.id
                        ? 'border-amber-500 bg-amber-500 text-white shadow-xs'
                        : 'border-amber-200 bg-white text-slate-800 hover:bg-amber-100'
                    }`}
                  >
                    <p className="text-[11px] font-extrabold">{m.label}</p>
                    <p dir="ltr" className={`mt-0.5 text-[10px] font-bold ${progress.speakMode === m.id ? 'text-amber-100' : 'text-slate-400'}`}>
                      {m.hint}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            {/* 4 Character Voices Selector */}
            <div className="mt-4">
              <div className="mb-2 flex items-center justify-between">
                <p className="text-xs font-extrabold text-slate-900">
                  اختر صوت الشخصية (اضغط للاستماع لتعريفها):
                </p>
                {previewingVoice && (
                  <span className="text-[11px] font-extrabold text-emerald-700 animate-pulse">
                    جاري التحدث...
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {CHARACTER_VOICES.map((v) => {
                  const selected = progress.characterVoice === v.id;
                  const isPreviewing = previewingVoice === v.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => selectCharacterVoice(v.id)}
                      className={`flex items-center gap-3 rounded-2xl border-2 p-3 text-right transition-all cursor-pointer ${
                        selected
                          ? 'shadow-sm ring-2 ring-offset-1'
                          : 'border-slate-200 bg-white hover:bg-slate-50'
                      }`}
                      style={
                        selected
                          ? {
                              borderColor: v.color,
                              backgroundColor: v.softBg,
                            }
                          : undefined
                      }
                    >
                      <span
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-2xl shadow-xs bg-white"
                      >
                        {v.emoji}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1">
                          <p className="text-xs font-extrabold text-slate-900">{v.nameAr}</p>
                          {selected && (
                            <span
                              className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-white"
                              style={{ backgroundColor: v.color }}
                            >
                              <Check className="h-3 w-3" />
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-[10.5px] font-semibold leading-snug text-slate-600">
                          {isPreviewing ? '🔊 اسمع ترحيب الشخصية...' : v.roleAr}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Natural HD AI Voice Toggle */}
            <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3.5">
              <input
                type="checkbox"
                checked={progress.useNaturalVoice}
                onChange={(e) => {
                  const next = e.target.checked;
                  syncAudioPreferences(progress.volume, progress.characterVoice, next);
                  setProgress((p) => ({ ...p, useNaturalVoice: next }));
                }}
                className="mt-0.5 h-4 w-4 accent-emerald-600 cursor-pointer"
              />
              <div>
                <p className="text-xs font-extrabold text-emerald-950">
                  تفعيل أصوات الشخصيات الطبيعية عالية الدقة (HD)
                </p>
                <p className="mt-0.5 text-[11px] font-semibold leading-relaxed text-emerald-800">
                  عند التفعيل ينطق الحروف والكلمات بصوت طبيعي أوضح لكل شخصية مع حفظ تلقائي على الجهاز. (بدون تفعيل يعمل الصوت الفوري من الجهاز حتى بدون إنترنت).
                </p>
              </div>
            </label>

            <button
              type="button"
              onClick={() => setSoundPanelOpen(false)}
              className="mt-4 w-full rounded-2xl bg-slate-900 py-2.5 text-xs font-extrabold text-white hover:bg-slate-800 cursor-pointer"
            >
              تم وحفظ الإعدادات
            </button>
          </div>
        </div>
      )}

      <SatisfactionFeedbackModal
        open={feedbackOpen}
        soundEnabled={progress.soundEnabled}
        onClose={() => setFeedbackOpen(false)}
        onSubmitted={() => setFeedbackSubmitted(true)}
      />
    </div>
  );
};
