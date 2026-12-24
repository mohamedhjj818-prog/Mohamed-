import React, { useCallback, useEffect, useRef, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  Download,
  Loader2,
  Mic,
  Music,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  VolumeX,
} from 'lucide-react';
import { BOOK_IMAGES } from '../data/alphabet';
import { buildWhatsAppUrl } from './SocialQrCodes';
import type { BookSettings } from './pages/CoverPage';

type VideoFormat = 'vertical' | 'square';
type VoiceMode = 'girl' | 'child' | 'music' | 'mute';
type VideoTemplate = 'interactive' | 'full';

interface PromoVideoStudioProps {
  settings: BookSettings;
  totalPages: number;
  initialTemplate?: VideoTemplate;
}

const DURATION_FULL_MS = 18500;
const DURATION_INTERACTIVE_MS = 28000;

function base64ToUint8Array(base64: string): Uint8Array {
  const binary = window.atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}
const SCENE_LABELS_FULL = [
  'الغلاف',
  'محتوى الكتاب',
  'النسخ الثلاث',
  'الجزء الثاني',
  'التواصل والحجز',
];
const SCENE_LABELS_INTERACTIVE = [
  'طفل يستخدم الكتاب',
  'محتويات الكتاب',
  'تتبّع ونطق حيّ',
  'تلوين ورسم بالنقط',
  '11 لعبة تفاعلية',
  'النسخ والجزء الثاني',
  'التجربة والحجز',
];
const SCENE_STARTS_FULL = [0, 3500, 7500, 11500, 15000];
const SCENE_STARTS_INTERACTIVE = [0, 3600, 7600, 11800, 16000, 20200, 24200];

function easeOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - c, 3);
}

function easeOutBack(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(c - 1, 3) + c1 * Math.pow(c - 1, 2);
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
  anchor: 'center' | 'bottom' = 'bottom'
) {
  ctx.save();
  drawRoundedRect(ctx, x, y, w, h, radius);
  ctx.clip();
  const imgRatio = img.width / img.height;
  const boxRatio = w / h;
  let dw = w;
  let dh = h;
  let dx = x;
  let dy = y;
  if (imgRatio > boxRatio) {
    dw = h * imgRatio;
    dx = x - (dw - w) / 2;
  } else {
    dh = w / imgRatio;
    dy = anchor === 'bottom' ? y + h - dh : y - (dh - h) / 2;
  }
  ctx.drawImage(img, dx, dy, dw, dh);
  ctx.restore();
}

function drawStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  fill: string,
  alpha = 1
) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = fill;
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const a1 = ((i * 72 - 90) * Math.PI) / 180;
    const a2 = (((i * 72 + 36) - 90) * Math.PI) / 180;
    const x1 = cx + Math.cos(a1) * r;
    const y1 = cy + Math.sin(a1) * r;
    const x2 = cx + Math.cos(a2) * (r * 0.45);
    const y2 = cy + Math.sin(a2) * (r * 0.45);
    if (i === 0) ctx.moveTo(x1, y1);
    else ctx.lineTo(x1, y1);
    ctx.lineTo(x2, y2);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function pickSupportedMimeType(): string {
  const candidates = [
    'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
    'video/mp4',
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/webm;codecs=vp9',
    'video/webm;codecs=vp8',
    'video/webm',
  ];
  for (const t of candidates) {
    if (typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(t)) {
      return t;
    }
  }
  return '';
}

/**
 * Generates a gentle cheerful kids' music-box arpeggio loop using Web Audio API.
 */
function startCheerfulJingle(
  ctx: AudioContext,
  dest: MediaStreamAudioDestinationNode | AudioNode
): () => void {
  const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 659.25, 587.33, 783.99]; // C5 E5 G5 C6 G5 E5 D5 G5
  const master = ctx.createGain();
  master.gain.value = 0.08;
  master.connect(dest);

  let step = 0;
  let stopped = false;

  const tick = () => {
    if (stopped) return;
    const freq = notes[step % notes.length];
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.6, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
    osc.connect(gain);
    gain.connect(master);
    osc.start(now);
    osc.stop(now + 0.45);
    step++;
  };

  tick();
  const id = window.setInterval(tick, 460);
  return () => {
    stopped = true;
    window.clearInterval(id);
    try {
      master.disconnect();
    } catch {
      // ignore
    }
  };
}

export const PromoVideoStudio: React.FC<PromoVideoStudioProps> = ({
  settings,
  totalPages,
  initialTemplate = 'interactive',
}) => {
  const presenterName = settings.teacherName.trim() || 'Ms. Mai Elshaboury';
  const phone = settings.contactPhone?.trim() || '01022504397';
  const waUrl = buildWhatsAppUrl(phone);

  const [template, setTemplate] = useState<VideoTemplate>(initialTemplate);
  const [format, setFormat] = useState<VideoFormat>('vertical');
  const [voiceMode, setVoiceMode] = useState<VoiceMode>('girl');

  const interactiveScript = `أهلاً بيكم! ده كتاب ليتل ستارز إيه بي سي من تقديم ميس مي الشابوري. ${totalPages} صفحة تأسيس كاملة من إيه لـ زد، خمس أنشطة لكل حرف: تعلّم ونطق الحرف وصوته داخل الكلمة، تتبّع كبير وواضح، متاهة، توصيل، وتلوين، مع مراجعات واختبارات وشهادة بطل ودليل لولي الأمر، ومناسب جداً لأطفال صعوبات التعلّم! وفي الكتاب التفاعلي طفلك يكتب بالإصبع أو القلم، يلوّن بالفرشاة الحقيقية، يرسم حيوانات بالنقط، ويلعب ١١ لعبة ممتعة زي المتاهة والتوصيل والبالونات وقطار الترتيب! متوفر تفاعلي وورقي وبي دي إف، واستنوا الجزء التاني ليتل ستارز فونكس! للحجز واتس أب على ${phone}.`;
  const fullScript = `أهلاً بيكم! وصل كتاب ليتل ستارز إيه بي سي، من تقديم ميس مي الشابوري! ${totalPages} صفحة تأسيس كاملة وممتعة، ومناسب جداً كمان لأطفال صعوبات التعلّم بخطوط واضحة وتدرّج هادئ، وخمس أنشطة مختلفة لكل حرف بالتلوين والتتبع والمتاهة والتوصيل والألعاب، مع اختبارات ومراجعات وشهادة بطل ودليل لولي الأمر! متوفر بنسخة رقمية تفاعلية، ونسخة ورقية، وملف بي دي إف. واستنوا قريباً الجزء التاني ليتل ستارز فونكس! للحجز والاستفسار واتس أب على ${phone}.`;

  const [voiceScript, setVoiceScript] = useState<string>(
    () => (initialTemplate === 'interactive' ? interactiveScript : fullScript)
  );
  const [browserSpeaking, setBrowserSpeaking] = useState(false);
  const [voiceFallbackAvailable, setVoiceFallbackAvailable] = useState(false);
  const [voiceLoading, setVoiceLoading] = useState(false);
  const [voiceAudioUrl, setVoiceAudioUrl] = useState<string | null>(null);
  const [voiceCacheKey, setVoiceCacheKey] = useState<string>('');
  const voiceBase64Ref = useRef<string | null>(null);
  const voiceAudioUrlRef = useRef<string | null>(null);
  const previewAudioElRef = useRef<HTMLAudioElement | null>(null);

  const [playing, setPlaying] = useState(true);
  const [progressMs, setProgressMs] = useState(0);
  const [recording, setRecording] = useState(false);
  const [recordPct, setRecordPct] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [assetsReady, setAssetsReady] = useState(false);
  const [lastVideo, setLastVideo] = useState<{ url: string; filename: string; sizeMb: string } | null>(null);
  const detectedMime = typeof window !== 'undefined' ? pickSupportedMimeType() : '';
  const detectedExt = detectedMime.startsWith('video/mp4') ? 'MP4' : 'WebM';

  const DURATION_MS = template === 'interactive' ? DURATION_INTERACTIVE_MS : DURATION_FULL_MS;
  const activeSceneLabels = template === 'interactive' ? SCENE_LABELS_INTERACTIVE : SCENE_LABELS_FULL;
  const activeSceneStarts = template === 'interactive' ? SCENE_STARTS_INTERACTIVE : SCENE_STARTS_FULL;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const qrWrapRef = useRef<HTMLDivElement | null>(null);
  const coverImgRef = useRef<HTMLImageElement | null>(null);
  const owlImgRef = useRef<HTMLImageElement | null>(null);
  const childTabletImgRef = useRef<HTMLImageElement | null>(null);
  const momChildImgRef = useRef<HTMLImageElement | null>(null);
  const qrImgRef = useRef<HTMLImageElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const pausedAtRef = useRef<number>(0);
  const stopAudioRef = useRef<(() => void) | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const W = 720;
  const H = format === 'vertical' ? 1280 : 720;

  useEffect(() => {
    return () => {
      if (voiceAudioUrl) URL.revokeObjectURL(voiceAudioUrl);
    };
  }, [voiceAudioUrl]);

  const fetchVoiceover = async (
    mode: 'girl' | 'child'
  ): Promise<{ base64: string; url: string }> => {
    const trimmed = voiceScript.trim();
    const key = `${mode}::${trimmed}`;
    if (voiceBase64Ref.current && voiceAudioUrlRef.current && voiceCacheKey === key) {
      return { base64: voiceBase64Ref.current, url: voiceAudioUrlRef.current };
    }

    const res = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ voiceMode: mode, script: trimmed }),
    });
    const data = (await res.json()) as { audioBase64?: string; mimeType?: string; error?: string };
    if (!res.ok || !data.audioBase64) {
      throw new Error(data.error || 'تعذّر توليد الصوت.');
    }

    voiceBase64Ref.current = data.audioBase64;
    setVoiceCacheKey(key);
    const bytes = base64ToUint8Array(data.audioBase64);
    const blob = new Blob([bytes.buffer as ArrayBuffer], { type: data.mimeType || 'audio/wav' });
    const url = URL.createObjectURL(blob);
    voiceAudioUrlRef.current = url;
    setVoiceAudioUrl((prev) => {
      if (prev && prev !== url) URL.revokeObjectURL(prev);
      return url;
    });
    return { base64: data.audioBase64, url };
  };

  const handleGenerateAndPreviewVoice = async () => {
    if (voiceLoading || recording) return;
    setErrorMsg(null);

    if (voiceMode === 'music') {
      stopPreviewAudio();
      if (previewAudioElRef.current) previewAudioElRef.current.pause();
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const ctx = new AudioCtx();
        if (ctx.state === 'suspended') {
          await ctx.resume().catch(() => {});
        }
        audioCtxRef.current = ctx;
        stopAudioRef.current = startCheerfulJingle(ctx, ctx.destination);
        pausedAtRef.current = 0;
        setProgressMs(0);
        setPlaying(true);
      } catch {
        setErrorMsg('اضغط مرة أخرى لتفعيل الصوت في المتصفح.');
      }
      return;
    }

    if (voiceMode !== 'girl' && voiceMode !== 'child') return;

    stopPreviewAudio();
    setVoiceLoading(true);
    setVoiceFallbackAvailable(false);
    try {
      const { url } = await fetchVoiceover(voiceMode);
      // Restart animated video cleanly from scene 1 in sync with voiceover
      pausedAtRef.current = 0;
      setProgressMs(0);
      setPlaying(true);

      const audioEl = previewAudioElRef.current;
      if (audioEl) {
        if (audioEl.src !== url) {
          audioEl.src = url;
        }
        audioEl.currentTime = 0;
        audioEl.muted = false;
        audioEl.volume = 1;
        await audioEl.play().catch(() => {
          // Audio element remains visible with native Play button if browser blocks async autoplay
        });
      }
    } catch (e: unknown) {
      setVoiceFallbackAvailable(true);
      setErrorMsg(
        e instanceof Error
          ? `${e.message} — يمكنك الضغط على «سماع بالصوت الاحتياطي للمتصفح» بالأسفل أو استخدام الموسيقى.`
          : 'تعذّر توليد الصوت من الخادم الآن. يمكنك استخدام الصوت الاحتياطي للمتصفح بالأسفل.'
      );
    } finally {
      setVoiceLoading(false);
    }
  };

  const handleBrowserSpeechPreview = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setErrorMsg('المتصفح الحالي لا يدعم القراءة الصوتية المباشرة.');
      return;
    }
    const synth = window.speechSynthesis;
    if (browserSpeaking) {
      synth.cancel();
      setBrowserSpeaking(false);
      return;
    }
    stopPreviewAudio();
    if (previewAudioElRef.current) previewAudioElRef.current.pause();
    synth.cancel();

    const text = voiceScript.trim();
    if (!text) return;
    const utter = new SpeechSynthesisUtterance(text);
    const voices = synth.getVoices();
    const arVoice =
      voices.find((v) => v.lang.toLowerCase().startsWith('ar-eg')) ||
      voices.find((v) => v.lang.toLowerCase().startsWith('ar'));
    if (arVoice) utter.voice = arVoice;
    utter.lang = arVoice?.lang || 'ar-EG';
    utter.rate = 1.0;
    utter.pitch = voiceMode === 'child' ? 1.2 : 1.08;
    utter.onend = () => setBrowserSpeaking(false);
    utter.onerror = () => setBrowserSpeaking(false);

    pausedAtRef.current = 0;
    setProgressMs(0);
    setPlaying(true);
    setBrowserSpeaking(true);
    synth.speak(utter);
  };

  // Load images & inline QR SVG onto Image object for crisp canvas drawing
  useEffect(() => {
    let active = true;
    let loadedCount = 0;
    const totalToLoad = 4;
    const check = () => {
      loadedCount++;
      if (loadedCount >= totalToLoad && active) setAssetsReady(true);
    };

    const loadImg = (src: string, target: React.MutableRefObject<HTMLImageElement | null>) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        target.current = img;
        check();
      };
      img.onerror = check;
      img.src = src;
    };

    loadImg(BOOK_IMAGES.cover, coverImgRef);
    loadImg(BOOK_IMAGES.backCover, owlImgRef);
    loadImg(BOOK_IMAGES.childTablet, childTabletImgRef);
    loadImg(BOOK_IMAGES.momChildTablet, momChildImgRef);

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const svgEl = qrWrapRef.current?.querySelector('svg');
    if (!svgEl) return;
    const serialized = new XMLSerializer().serializeToString(svgEl);
    const dataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(serialized)}`;
    const img = new Image();
    img.onload = () => {
      qrImgRef.current = img;
    };
    img.src = dataUrl;
  }, [waUrl]);

  const drawFrame = useCallback(
    (ctx: CanvasRenderingContext2D, tMs: number) => {
      const w = ctx.canvas.width;
      const h = ctx.canvas.height;
      const isVert = h > w;
      const tSec = tMs / 1000;

      // Determine active scene
      const sceneBg =
        tMs < 3500
          ? ['#0284C7', '#0EA5E9', '#2563EB']
          : tMs < 7500
            ? ['#0F766E', '#0891B2', '#0284C7']
            : tMs < 11500
              ? ['#1D4ED8', '#0284C7', '#0D9488']
              : tMs < 15000
                ? ['#4C1D95', '#6D28D9', '#0284C7']
                : ['#0369A1', '#0EA5E9', '#1E3A8A'];

      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, sceneBg[0]);
      grad.addColorStop(0.55, sceneBg[1]);
      grad.addColorStop(1, sceneBg[2]);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Animated soft floating bokeh glow circles
      ctx.save();
      for (let i = 0; i < 6; i++) {
        const bx = ((i * 197 + tSec * (18 + i * 5)) % (w + 220)) - 110;
        const by = (i * 213 + Math.sin(tSec + i) * 36) % h;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,228,94,0.12)' : 'rgba(255,255,255,0.10)';
        ctx.beginPath();
        ctx.arc(bx, by, 70 + (i % 3) * 32, 0, Math.PI * 2);
        ctx.fill();
      }
      // Subtle twinkling stars
      for (let i = 0; i < 10; i++) {
        const sx = (i * 83 + 50) % (w - 60) + 30;
        const sy = (i * 137 + 60) % (h - 60) + 30;
        const pulse = 0.35 + 0.65 * Math.abs(Math.sin(tSec * 2 + i));
        drawStar(ctx, sx, sy, 8 + (i % 3) * 3, '#FFE45E', pulse * 0.65);
      }
      ctx.restore();

      // Clean rounded inner border frame
      ctx.save();
      ctx.strokeStyle = 'rgba(255,255,255,0.35)';
      ctx.lineWidth = 4;
      drawRoundedRect(ctx, 22, 22, w - 44, h - 44, 34);
      ctx.stroke();
      ctx.restore();

      const drawPill = (
        text: string,
        cx: number,
        cy: number,
        pw: number,
        ph: number,
        bg: string,
        fg: string,
        font = '800 22px Cairo, sans-serif'
      ) => {
        ctx.save();
        ctx.fillStyle = bg;
        drawRoundedRect(ctx, cx - pw / 2, cy - ph / 2, pw, ph, ph / 2);
        ctx.fill();
        ctx.fillStyle = fg;
        ctx.font = font;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, cx, cy + 1);
        ctx.restore();
      };

      const drawCard = (
        x: number,
        y: number,
        cw: number,
        ch: number,
        bg: string,
        borderColor?: string,
        radius = 24
      ) => {
        ctx.save();
        ctx.shadowColor = 'rgba(15,23,42,0.22)';
        ctx.shadowBlur = 18;
        ctx.shadowOffsetY = 8;
        ctx.fillStyle = bg;
        drawRoundedRect(ctx, x, y, cw, ch, radius);
        ctx.fill();
        if (borderColor) {
          ctx.shadowBlur = 0;
          ctx.shadowOffsetY = 0;
          ctx.strokeStyle = borderColor;
          ctx.lineWidth = 4;
          ctx.stroke();
        }
        ctx.restore();
      };

      // -------------------- INTERACTIVE BOOK FULL EXPLAINER PROMO (7 LIVE SCENES, 28s) --------------------
      if (template === 'interactive') {
        const iBg =
          tMs < 3600
            ? ['#0284C7', '#0EA5E9', '#4F46E5']
            : tMs < 7600
              ? ['#0F766E', '#0891B2', '#1D4ED8']
              : tMs < 11800
                ? ['#0369A1', '#0284C7', '#2563EB']
                : tMs < 16000
                  ? ['#BE185D', '#7C3AED', '#2563EB']
                  : tMs < 20200
                    ? ['#047857', '#0D9488', '#0284C7']
                    : tMs < 24200
                      ? ['#4C1D95', '#6D28D9', '#0284C7']
                      : ['#0369A1', '#2563EB', '#1E3A8A'];

        const ig = ctx.createLinearGradient(0, 0, w, h);
        ig.addColorStop(0, iBg[0]);
        ig.addColorStop(0.55, iBg[1]);
        ig.addColorStop(1, iBg[2]);
        ctx.fillStyle = ig;
        ctx.fillRect(0, 0, w, h);

        // Soft animated sparkles
        ctx.save();
        for (let i = 0; i < 10; i++) {
          const sx = ((i * 97 + 40) % (w - 60)) + 30;
          const sy = ((i * 151 + 60) % (h - 60)) + 30;
          const pulse = 0.35 + 0.65 * Math.abs(Math.sin(tSec * 2.2 + i));
          drawStar(ctx, sx, sy, 8 + (i % 3) * 3, '#FFE45E', pulse * 0.6);
        }
        ctx.restore();

        // Outer soft frame
        ctx.save();
        ctx.strokeStyle = 'rgba(255,255,255,0.34)';
        ctx.lineWidth = 4;
        drawRoundedRect(ctx, 22, 22, w - 44, h - 44, 34);
        ctx.stroke();
        ctx.restore();

        // Brand badge
        drawPill(
          `الكتاب التفاعلي · ${presenterName}`,
          w / 2,
          isVert ? 82 : 56,
          Math.min(440, w - 100),
          44,
          '#FEF3C7',
          '#9F1239',
          '800 20px Cairo, sans-serif'
        );

        // SCENE 1: Real child using tablet with stylus (0 - 3.6s)
        if (tMs < 3600) {
          const p = easeOutCubic(tMs / 750);
          const photo = childTabletImgRef.current;
          const pw = isVert ? 600 : 380;
          const ph = isVert ? 540 : 410;
          const px = isVert ? (w - pw) / 2 : w - pw - 46;
          const py = isVert ? 150 : 148;

          drawCard(px - 10, py - 10, pw + 20, ph + 20, '#FFFFFF', '#FFE45E', 34);
          if (photo) {
            ctx.save();
            drawRoundedRect(ctx, px, py, pw, ph, 26);
            ctx.clip();
            const zoomK = 1 + (tMs / 3600) * 0.08;
            ctx.translate(px + pw / 2, py + ph / 2);
            ctx.scale(zoomK, zoomK);
            drawCoverImage(ctx, photo, -pw / 2, -ph / 2, pw, ph, 0, 'center');
            ctx.restore();
          }
          drawPill(
            'تعلّم وكتابة وتلوين ولعب مباشر!',
            px + pw / 2,
            py + ph - 34,
            Math.min(pw - 36, 420),
            44,
            'rgba(15,23,42,0.84)',
            '#FFE45E',
            `800 ${isVert ? 20 : 16}px Cairo, sans-serif`
          );

          const tx = isVert ? w / 2 : 164;
          const ty = isVert ? 800 : 275;
          ctx.save();
          ctx.globalAlpha = p;
          ctx.direction = 'rtl';
          ctx.textAlign = 'center';
          ctx.fillStyle = '#FFFFFF';
          ctx.font = `800 ${isVert ? 56 : 40}px Cairo, sans-serif`;
          ctx.fillText('الكتاب التفاعلي', tx, ty);
          ctx.fillStyle = '#FFE45E';
          ctx.font = `700 ${isVert ? 58 : 42}px Fredoka, sans-serif`;
          ctx.fillText('Little Stars ABC', tx, ty + (isVert ? 74 : 58));

          drawPill(
            `${totalPages} صفحة تأسيس · من A إلى Z`,
            tx,
            ty + (isVert ? 156 : 124),
            isVert ? 470 : 270,
            50,
            'rgba(255,255,255,0.2)',
            '#FFFFFF',
            `800 ${isVert ? 22 : 15}px Cairo, sans-serif`
          );
          drawPill(
            'للهاتف · التابلت · الكمبيوتر · السبورة',
            tx,
            ty + (isVert ? 228 : 184),
            isVert ? 470 : 270,
            46,
            '#10B981',
            '#FFFFFF',
            `800 ${isVert ? 21 : 14}px Cairo, sans-serif`
          );
          ctx.restore();
        }
        // SCENE 2: Detailed Book Contents (3.6 - 7.6s)
        else if (tMs < 7600) {
          const local = tMs - 3600;
          const titleP = easeOutCubic(local / 600);
          ctx.save();
          ctx.globalAlpha = titleP;
          ctx.direction = 'rtl';
          ctx.textAlign = 'center';
          ctx.fillStyle = '#FFE45E';
          ctx.font = `800 ${isVert ? 27 : 20}px Cairo, sans-serif`;
          ctx.fillText('ماذا يوجد داخل الكتاب؟', w / 2, isVert ? 162 : 118);
          ctx.fillStyle = '#FFFFFF';
          ctx.font = `800 ${isVert ? 46 : 36}px Cairo, sans-serif`;
          ctx.fillText('منهج تأسيس كامل وممتع!', w / 2, isVert ? 222 : 162);
          ctx.restore();

          const contents = [
            { num: `${totalPages}`, title: 'صفحة ملوّنة وجاهزة', sub: `${Math.round(totalPages / 2)} ورقة طباعة وش وضهر`, color: '#E11D48', bg: '#FFF1F2' },
            { num: '5×26', title: '5 أنشطة لكل حرف A–Z', sub: 'تعلّم · تتبع · متاهة · توصيل · تلوين', color: '#2563EB', bg: '#EFF6FF' },
            { num: 'A–Z', title: 'مراجعات واختبارات وشهادة', sub: 'بعد كل مجموعة حروف + بوستر أبجدية', color: '#7C3AED', bg: '#F5F3FF' },
            { num: '♥', title: 'مناسب لصعوبات التعلّم', sub: 'خطوط كبيرة وتدرّج هادئ + دليل لولي الأمر', color: '#059669', bg: '#ECFDF5' },
          ];

          const cols = isVert ? 1 : 2;
          const cardW = isVert ? 600 : 310;
          const cardH = isVert ? 156 : 168;
          const gap = isVert ? 26 : 22;
          const startX = (w - (cols * cardW + (cols - 1) * gap)) / 2;
          const startY = isVert ? 290 : 218;

          contents.forEach((f, idx) => {
            const itemP = easeOutBack((local - idx * 240) / 560);
            if (itemP <= 0) return;
            const r = Math.floor(idx / cols);
            const c = idx % cols;
            const x = startX + c * (cardW + gap);
            const y = startY + r * (cardH + gap);

            ctx.save();
            ctx.translate(x + cardW / 2, y + cardH / 2);
            ctx.scale(0.82 + 0.18 * itemP, 0.82 + 0.18 * itemP);
            ctx.globalAlpha = Math.min(1, itemP);
            drawCard(-cardW / 2, -cardH / 2, cardW, cardH, f.bg, '#FFFFFF', 26);

            ctx.fillStyle = f.color;
            drawRoundedRect(ctx, cardW / 2 - 122, -50, 100, 100, 20);
            ctx.fill();
            ctx.fillStyle = '#FFFFFF';
            ctx.font = `700 ${f.num.length > 3 ? 28 : 38}px Fredoka, sans-serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(f.num, cardW / 2 - 72, 0);

            ctx.direction = 'rtl';
            ctx.textAlign = 'right';
            ctx.fillStyle = '#0F172A';
            ctx.font = `800 ${isVert ? 29 : 21}px Cairo, sans-serif`;
            ctx.fillText(f.title, cardW / 2 - 140, -16);
            ctx.fillStyle = '#475569';
            ctx.font = `700 ${isVert ? 20 : 14}px Cairo, sans-serif`;
            ctx.fillText(f.sub, cardW / 2 - 140, 24);
            ctx.restore();
          });

          drawPill(
            '26 شكلاً مختلفاً للتلوين + أكواد QR لشروحات يوتيوب',
            w / 2,
            isVert ? 1086 : 626,
            isVert ? 580 : 540,
            56,
            'rgba(15,23,42,0.82)',
            '#FFE45E',
            `800 ${isVert ? 21 : 17}px Cairo, sans-serif`
          );
        }
        // SCENE 3: Live animated stylus tracing dotted "A a" + Phonics cues (7.6 - 11.8s)
        else if (tMs < 11800) {
          const local = tMs - 7600;
          const tp = Math.min(1, local / 2900);
          ctx.save();
          ctx.direction = 'rtl';
          ctx.textAlign = 'center';
          ctx.fillStyle = '#FFE45E';
          ctx.font = `800 ${isVert ? 26 : 20}px Cairo, sans-serif`;
          ctx.fillText('تعلّم الكتابة والنطق الصحيح معاً', w / 2, isVert ? 158 : 114);
          ctx.fillStyle = '#FFFFFF';
          ctx.font = `800 ${isVert ? 44 : 34}px Cairo, sans-serif`;
          ctx.fillText('تتبّع الحروف بحجم كبير + نطق الصوت!', w / 2, isVert ? 216 : 158);
          ctx.restore();

          // Tablet Frame
          const tw = isVert ? 610 : 590;
          const th = isVert ? 545 : 370;
          const tx = (w - tw) / 2;
          const ty = isVert ? 266 : 196;
          drawCard(tx - 16, ty - 16, tw + 32, th + 32, '#0F172A', '#38BDF8', 42);
          drawCard(tx, ty, tw, th, '#FFFFFF', undefined, 26);

          // Ruled lines
          ctx.save();
          ctx.setLineDash([10, 10]);
          ctx.lineWidth = 3;
          ctx.strokeStyle = '#BAE6FD';
          ctx.beginPath();
          ctx.moveTo(tx + 34, ty + th * 0.22);
          ctx.lineTo(tx + tw - 34, ty + th * 0.22);
          ctx.stroke();
          ctx.strokeStyle = '#FDA4AF';
          ctx.beginPath();
          ctx.moveTo(tx + 34, ty + th * 0.54);
          ctx.lineTo(tx + tw - 34, ty + th * 0.54);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.strokeStyle = '#34D399';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(tx + 34, ty + th * 0.84);
          ctx.lineTo(tx + tw - 34, ty + th * 0.84);
          ctx.stroke();
          ctx.restore();

          // Dotted big "A"
          const ax = tx + tw * 0.34;
          const topY = ty + th * 0.2;
          const botY = ty + th * 0.82;
          const legW = tw * 0.16;
          const segs: [[number, number], [number, number]][] = [
            [[ax, topY], [ax - legW, botY]],
            [[ax, topY], [ax + legW, botY]],
            [[ax - legW * 0.58, (topY + botY) * 0.54], [ax + legW * 0.58, (topY + botY) * 0.54]],
          ];

          ctx.save();
          ctx.strokeStyle = '#CBD5E1';
          ctx.lineWidth = 22;
          ctx.lineCap = 'round';
          ctx.setLineDash([6, 26]);
          segs.forEach(([[x1, y1], [x2, y2]]) => {
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.stroke();
          });
          ctx.restore();

          // Dotted small "a"
          const sax = tx + tw * 0.72;
          const say = ty + th * 0.64;
          const sr = Math.min(tw, th) * 0.16;
          ctx.save();
          ctx.strokeStyle = '#CBD5E1';
          ctx.lineWidth = 18;
          ctx.setLineDash([5, 22]);
          ctx.beginPath();
          ctx.arc(sax, say, sr, 0, Math.PI * 2);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(sax + sr, say - sr);
          ctx.lineTo(sax + sr, botY);
          ctx.stroke();
          ctx.restore();

          // Live animated ink strokes
          let stylusX = ax;
          let stylusY = topY;
          ctx.save();
          ctx.strokeStyle = '#E11D48';
          ctx.lineWidth = 24;
          ctx.lineCap = 'round';
          segs.forEach(([[x1, y1], [x2, y2]], i) => {
            const sp = Math.max(0, Math.min(1, (tp - i * 0.22) / 0.22));
            if (sp > 0) {
              const ex = x1 + (x2 - x1) * sp;
              const ey = y1 + (y2 - y1) * sp;
              ctx.beginPath();
              ctx.moveTo(x1, y1);
              ctx.lineTo(ex, ey);
              ctx.stroke();
              if (tp >= i * 0.22 && tp <= (i + 1) * 0.22) {
                stylusX = ex;
                stylusY = ey;
              }
            }
          });
          const ap = Math.max(0, Math.min(1, (tp - 0.66) / 0.34));
          if (ap > 0) {
            ctx.strokeStyle = '#2563EB';
            ctx.lineWidth = 20;
            const ang = -Math.PI / 2 + ap * Math.PI * 2;
            ctx.beginPath();
            ctx.arc(sax, say, sr, -Math.PI / 2, ang);
            ctx.stroke();
            stylusX = sax + Math.cos(ang) * sr;
            stylusY = say + Math.sin(ang) * sr;
          }
          ctx.restore();

          // Animated stylus pen
          ctx.save();
          ctx.translate(stylusX, stylusY);
          ctx.rotate(-0.58);
          ctx.fillStyle = 'rgba(250,204,21,0.38)';
          ctx.beginPath();
          ctx.arc(0, 0, 22, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#0F172A';
          drawRoundedRect(ctx, -10, -104, 20, 88, 9);
          ctx.fill();
          ctx.fillStyle = '#38BDF8';
          drawRoundedRect(ctx, -10, -82, 20, 44, 4);
          ctx.fill();
          ctx.fillStyle = '#FACC15';
          ctx.beginPath();
          ctx.moveTo(-10, -16);
          ctx.lineTo(10, -16);
          ctx.lineTo(0, 2);
          ctx.closePath();
          ctx.fill();
          ctx.restore();

          if (tp > 0.72) {
            drawStar(ctx, tx + 92, ty + 78, 28, '#FACC15', 1);
            drawStar(ctx, tx + tw - 92, ty + 78, 26, '#FACC15', 1);
          }

          // Example Phonics sound chips
          const phonicsExamples = [
            { txt: 'A · Apple', col: '#E11D48' },
            { txt: 'B · Ball', col: '#2563EB' },
            { txt: 'C · Cat', col: '#059669' },
          ];
          phonicsExamples.forEach((ex, i) => {
            const p = easeOutBack((local - 600 - i * 180) / 500);
            if (p <= 0) return;
            const bw = isVert ? 182 : 165;
            const gap = isVert ? 20 : 18;
            const bx = (w - (3 * bw + 2 * gap)) / 2 + i * (bw + gap);
            const by = isVert ? 892 : 616;
            ctx.save();
            ctx.globalAlpha = Math.min(1, p);
            drawPill(ex.txt, bx + bw / 2, by, bw, isVert ? 54 : 44, ex.col, '#FFFFFF', `700 ${isVert ? 23 : 19}px Fredoka, sans-serif`);
            ctx.restore();
          });

          if (isVert) {
            drawPill(
              'ينطق اسم الحرف وصوته الحقيقي داخل الكلمة!',
              w / 2,
              998,
              560,
              56,
              '#FFE45E',
              '#0F172A',
              '800 22px Cairo, sans-serif'
            );
            drawPill(
              'بالإصبع · القلم · الفأرة · السبورة الذكية',
              w / 2,
              1078,
              520,
              50,
              'rgba(255,255,255,0.2)',
              '#FFFFFF',
              '800 21px Cairo, sans-serif'
            );
          }
        }
        // SCENE 4: Real brush letter coloring (C) + Connect-the-dots fish (11.8 - 16.0s)
        else if (tMs < 16000) {
          const local = tMs - 11800;
          const cp = Math.min(1, local / 2900);
          ctx.save();
          ctx.direction = 'rtl';
          ctx.textAlign = 'center';
          ctx.fillStyle = '#FFE45E';
          ctx.font = `800 ${isVert ? 26 : 20}px Cairo, sans-serif`;
          ctx.fillText('ليست مجرد ضغطة وتلوين تلقائي!', w / 2, isVert ? 158 : 118);
          ctx.fillStyle = '#FFFFFF';
          ctx.font = `800 ${isVert ? 42 : 33}px Cairo, sans-serif`;
          ctx.fillText('تلوين بالفرشاة + رسم بالنقط!', w / 2, isVert ? 218 : 162);
          ctx.restore();

          const cardW = isVert ? 590 : 300;
          const cardH = isVert ? 375 : 370;
          const c1x = isVert ? (w - cardW) / 2 : w - cardW - 44;
          const c1y = isVert ? 275 : 214;
          const c2x = isVert ? (w - cardW) / 2 : 44;
          const c2y = isVert ? 688 : 214;

          drawCard(c1x, c1y, cardW, cardH, '#FFFFFF', '#F472B6', 30);
          const offC = document.createElement('canvas');
          offC.width = cardW;
          offC.height = cardH;
          const oCtx = offC.getContext('2d');
          if (oCtx) {
            oCtx.font = `900 ${isVert ? 280 : 210}px Fredoka, sans-serif`;
            oCtx.textAlign = 'center';
            oCtx.textBaseline = 'middle';
            oCtx.fillStyle = '#F1F5F9';
            oCtx.fillText('C', cardW / 2, cardH / 2 - 12);

            oCtx.globalCompositeOperation = 'source-atop';
            const stripes = ['#E11D48', '#F97316', '#FACC15', '#10B981', '#0EA5E9', '#7C3AED'];
            const maxX = cardW * cp;
            stripes.forEach((col, i) => {
              oCtx.fillStyle = col;
              const y0 = 36 + i * ((cardH - 96) / stripes.length);
              oCtx.fillRect(0, y0, maxX, (cardH - 96) / stripes.length + 2);
            });
            oCtx.globalCompositeOperation = 'source-over';
            oCtx.strokeStyle = '#0F172A';
            oCtx.lineWidth = 7;
            oCtx.strokeText('C', cardW / 2, cardH / 2 - 12);
            ctx.drawImage(offC, c1x, c1y);
          }
          drawPill(
            'تلوين حر داخل الحرف بالفرشاة',
            c1x + cardW / 2,
            c1y + cardH - 36,
            Math.min(cardW - 30, 340),
            42,
            '#DB2777',
            '#FFFFFF',
            `800 ${isVert ? 19 : 15}px Cairo, sans-serif`
          );

          drawCard(c2x, c2y, cardW, cardH, '#F0F9FF', '#38BDF8', 30);
          const fishDots: [number, number][] = [
            [0.2, 0.45], [0.34, 0.27], [0.54, 0.24], [0.69, 0.36],
            [0.84, 0.24], [0.81, 0.45], [0.84, 0.66], [0.69, 0.54],
            [0.54, 0.66], [0.34, 0.63],
          ].map(([rx, ry]) => [c2x + rx * cardW, c2y + ry * cardH]);

          const shownDots = Math.max(1, Math.min(fishDots.length, Math.floor(cp * (fishDots.length + 2))));
          if (cp > 0.85) {
            ctx.save();
            ctx.fillStyle = '#38BDF8';
            ctx.beginPath();
            fishDots.forEach(([dx, dy], i) => (i === 0 ? ctx.moveTo(dx, dy) : ctx.lineTo(dx, dy)));
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          }
          ctx.save();
          ctx.strokeStyle = '#0284C7';
          ctx.lineWidth = 6;
          ctx.lineJoin = 'round';
          ctx.lineCap = 'round';
          ctx.beginPath();
          for (let i = 0; i < shownDots; i++) {
            const [dx, dy] = fishDots[i];
            if (i === 0) ctx.moveTo(dx, dy);
            else ctx.lineTo(dx, dy);
          }
          if (cp > 0.85) ctx.closePath();
          ctx.stroke();
          if (cp > 0.85) {
            ctx.fillStyle = '#FFFFFF';
            ctx.beginPath();
            ctx.arc(c2x + 0.33 * cardW, c2y + 0.4 * cardH, 11, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#0F172A';
            ctx.beginPath();
            ctx.arc(c2x + 0.32 * cardW, c2y + 0.4 * cardH, 5, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
          fishDots.forEach(([dx, dy], i) => {
            if (cp > 0.9) return;
            ctx.save();
            ctx.fillStyle = i < shownDots ? '#10B981' : '#FFFFFF';
            ctx.strokeStyle = '#0284C7';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(dx, dy, 12, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = i < shownDots ? '#FFFFFF' : '#0F172A';
            ctx.font = '800 12px Fredoka, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(String(i + 1), dx, dy + 1);
            ctx.restore();
          });

          drawPill(
            'رسم حيوانات ومناظر بالنقط ثم تلوينها',
            c2x + cardW / 2,
            c2y + cardH - 36,
            Math.min(cardW - 30, 380),
            42,
            '#0284C7',
            '#FFFFFF',
            `800 ${isVert ? 19 : 14}px Cairo, sans-serif`
          );

          if (isVert) {
            drawPill(
              'سمكة · قطة · فراشة · سلحفاة · بيت · قارب!',
              w / 2,
              1126,
              520,
              48,
              '#FFE45E',
              '#0F172A',
              '800 21px Cairo, sans-serif'
            );
          }
        }
        // SCENE 5: Real mother & child playing + ALL 11 interactive games (16.0 - 20.2s)
        else if (tMs < 20200) {
          const local = tMs - 16000;
          const photo = momChildImgRef.current;
          const pw = isVert ? 600 : 350;
          const ph = isVert ? 390 : 365;
          const px = isVert ? (w - pw) / 2 : w - pw - 40;
          const py = isVert ? 142 : 162;

          drawCard(px - 10, py - 10, pw + 20, ph + 20, '#FFFFFF', '#FFE45E', 32);
          if (photo) {
            ctx.save();
            drawRoundedRect(ctx, px, py, pw, ph, 24);
            ctx.clip();
            const zk = 1 + (local / 4200) * 0.06;
            ctx.translate(px + pw / 2, py + ph / 2);
            ctx.scale(zk, zk);
            drawCoverImage(ctx, photo, -pw / 2, -ph / 2, pw, ph, 0, 'center');
            ctx.restore();
          }

          const games = [
            { label: 'متاهة الحروف', color: '#0F766E' },
            { label: 'توصيل بالخطوط', color: '#4F46E5' },
            { label: 'تلوين بالفرشاة', color: '#DB2777' },
            { label: 'رسم بالنقط', color: '#0284C7' },
            { label: 'بالونات وذاكرة', color: '#EA580C' },
            { label: 'قطار الترتيب A–Z', color: '#65A30D' },
            { label: 'تحدّي b / d / p / q', color: '#7C3AED' },
            { label: 'اصطد الحرف والصوت', color: '#E11D48' },
          ];

          ctx.save();
          ctx.direction = 'rtl';
          ctx.textAlign = 'center';
          ctx.fillStyle = '#FFFFFF';
          ctx.font = `800 ${isVert ? 46 : 32}px Cairo, sans-serif`;
          ctx.fillText('11 لعبة تفاعلية متنوعة!', isVert ? w / 2 : 185, isVert ? 622 : 158);
          ctx.restore();

          games.forEach((g, i) => {
            const p = easeOutBack((local - i * 130) / 480);
            if (p <= 0) return;
            const col = i % 2;
            const row = Math.floor(i / 2);
            const bw = isVert ? 280 : 148;
            const bh = isVert ? 74 : 58;
            const gapX = isVert ? 20 : 12;
            const gapY = isVert ? 20 : 14;
            const gx = isVert ? (w - (2 * bw + gapX)) / 2 + col * (bw + gapX) : 34 + col * (bw + gapX);
            const gy = isVert ? 674 + row * (bh + gapY) : 204 + row * (bh + gapY);

            ctx.save();
            ctx.globalAlpha = Math.min(1, p);
            drawPill(
              g.label,
              gx + bw / 2,
              gy + bh / 2,
              bw,
              bh,
              g.color,
              '#FFFFFF',
              `800 ${isVert ? 21 : 13}px Cairo, sans-serif`
            );
            ctx.restore();
          });

          if (isVert) {
            drawPill(
              'بالإضافة إلى: عدّ وأشكال · سماع صوت الحرف · كتابة حرة',
              w / 2,
              1098,
              580,
              54,
              '#FFE45E',
              '#0F172A',
              '800 20px Cairo, sans-serif'
            );
          } else {
            drawPill(
              'تعليم هادئ بدون ضغط — مناسب لصعوبات التعلّم!',
              w / 2,
              612,
              520,
              46,
              '#FFE45E',
              '#0F172A',
              '800 18px Cairo, sans-serif'
            );
          }
        }
        // SCENE 6: 3 Available Editions + Part 2 Little Stars Phonics Teaser (20.2 - 24.2s)
        else if (tMs < 24200) {
          const local = tMs - 20200;
          const owl = owlImgRef.current;

          ctx.save();
          ctx.direction = 'rtl';
          ctx.textAlign = 'center';
          ctx.fillStyle = '#FFE45E';
          ctx.font = `800 ${isVert ? 27 : 20}px Cairo, sans-serif`;
          ctx.fillText('اختر النسخة الأنسب لطفلك', w / 2, isVert ? 160 : 118);
          ctx.fillStyle = '#FFFFFF';
          ctx.font = `800 ${isVert ? 46 : 36}px Cairo, sans-serif`;
          ctx.fillText('متوفر الآن بـ 3 نسخ!', w / 2, isVert ? 222 : 162);
          ctx.restore();

          const editions = [
            { title: 'نسخة رقمية تفاعلية', sub: 'كتابة وتلوين وألعاب وصوت على الشاشة', bg: '#E0F2FE', fg: '#0369A1', border: '#38BDF8' },
            { title: 'نسخة ورقية فاخرة', sub: `${totalPages} صفحة مطبوعة ألوان وش وضهر`, bg: '#FEF3C7', fg: '#B45309', border: '#FBBF24' },
            { title: 'نسخة PDF فورية', sub: 'جاهزة للتحميل والطباعة في أي وقت', bg: '#D1FAE5', fg: '#047857', border: '#34D399' },
          ];

          editions.forEach((ed, idx) => {
            const p = easeOutBack((local - idx * 180) / 520);
            if (p <= 0) return;
            const ew = isVert ? 590 : 204;
            const eh = isVert ? 120 : 155;
            const ex = isVert ? (w - ew) / 2 : 34 + idx * (ew + 20);
            const ey = isVert ? 286 + idx * 144 : 206;
            ctx.save();
            ctx.translate(ex + ew / 2, ey + eh / 2);
            ctx.scale(0.86 + 0.14 * p, 0.86 + 0.14 * p);
            ctx.globalAlpha = Math.min(1, p);
            drawCard(-ew / 2, -eh / 2, ew, eh, ed.bg, ed.border, 24);
            ctx.direction = 'rtl';
            ctx.textAlign = 'center';
            ctx.fillStyle = ed.fg;
            ctx.font = `800 ${isVert ? 29 : 19}px Cairo, sans-serif`;
            ctx.fillText(ed.title, 0, isVert ? -14 : -22);
            ctx.fillStyle = '#334155';
            ctx.font = `700 ${isVert ? 20 : 13}px Cairo, sans-serif`;
            ctx.fillText(ed.sub, 0, isVert ? 26 : 22);
            ctx.restore();
          });

          // Part 2 Teaser Card
          const p2 = easeOutBack((local - 560) / 600);
          if (p2 > 0) {
            const tw = isVert ? 590 : 652;
            const th = isVert ? 330 : 225;
            const tx = (w - tw) / 2;
            const ty = isVert ? 768 : 408;
            ctx.save();
            ctx.globalAlpha = Math.min(1, p2);
            drawCard(tx, ty, tw, th, '#312E81', '#FDE047', 28);
            if (owl) {
              const os = isVert ? 190 : 165;
              drawCoverImage(ctx, owl, tx + 26, ty + (th - os) / 2, os, os, 20, 'center');
            }
            ctx.direction = 'rtl';
            ctx.textAlign = 'right';
            ctx.fillStyle = '#FFE45E';
            ctx.font = `800 ${isVert ? 22 : 19}px Cairo, sans-serif`;
            ctx.fillText('وترقّبوا قريباً الجزء الثاني!', tx + tw - 28, ty + (isVert ? 78 : 62));
            ctx.direction = 'ltr';
            ctx.fillStyle = '#FFFFFF';
            ctx.font = `700 ${isVert ? 38 : 34}px Fredoka, sans-serif`;
            ctx.fillText('Little Stars Phonics', tx + tw - 28, ty + (isVert ? 140 : 114));
            ctx.direction = 'rtl';
            ctx.fillStyle = '#E0E7FF';
            ctx.font = `700 ${isVert ? 20 : 17}px Cairo, sans-serif`;
            ctx.fillText('أصوات الحروف + الدمج + أول كلمات', tx + tw - 28, ty + (isVert ? 198 : 160));
            ctx.direction = 'ltr';
            ctx.fillStyle = '#FDE047';
            ctx.font = `700 ${isVert ? 28 : 24}px Fredoka, sans-serif`;
            ctx.fillText('c + a + t = cat', tx + tw - 28, ty + (isVert ? 260 : 198));
            ctx.restore();
          }
        }
        // SCENE 7: CTA with WhatsApp QR + Live Website URL (24.2 - 28.0s)
        else {
          const local = tMs - 24200;
          const p = easeOutBack(local / 600);
          const cover = coverImgRef.current;

          ctx.save();
          ctx.direction = 'rtl';
          ctx.textAlign = 'center';
          ctx.fillStyle = '#FFE45E';
          ctx.font = `800 ${isVert ? 30 : 24}px Cairo, sans-serif`;
          ctx.fillText('جاهزين تبدأوا رحلة طفلكم اليوم؟', w / 2, isVert ? 175 : 128);
          ctx.fillStyle = '#FFFFFF';
          ctx.font = `800 ${isVert ? 50 : 40}px Cairo, sans-serif`;
          ctx.fillText('جرّب الكتاب التفاعلي الآن!', w / 2, isVert ? 242 : 182);
          ctx.restore();

          if (cover) {
            const cw = isVert ? 250 : 180;
            const ch = isVert ? 315 : 228;
            const cx = isVert ? (w - cw) / 2 : w - cw - 72;
            const cy = isVert ? 300 : 225;
            ctx.save();
            ctx.translate(cx + cw / 2, cy + ch / 2);
            ctx.scale(0.88 + 0.12 * p, 0.88 + 0.12 * p);
            ctx.fillStyle = '#FFFFFF';
            drawRoundedRect(ctx, -cw / 2 - 6, -ch / 2 - 6, cw + 12, ch + 12, 22);
            ctx.fill();
            drawCoverImage(ctx, cover, -cw / 2, -ch / 2, cw, ch, 18, 'bottom');
            ctx.restore();
          }

          const cardW = isVert ? 590 : 395;
          const cardH = isVert ? 270 : 228;
          const cardX = isVert ? (w - cardW) / 2 : 52;
          const cardY = isVert ? 672 : 225;
          drawCard(cardX, cardY, cardW, cardH, '#FFFFFF', '#10B981', 28);

          const qr = qrImgRef.current;
          if (qr) {
            const qs = isVert ? 160 : 132;
            ctx.drawImage(qr, cardX + 26, cardY + (cardH - qs) / 2, qs, qs);
          }

          ctx.save();
          ctx.direction = 'rtl';
          ctx.textAlign = 'right';
          ctx.fillStyle = '#059669';
          ctx.font = `800 ${isVert ? 24 : 18}px Cairo, sans-serif`;
          ctx.fillText('للحجز والتفعيل واتس أب', cardX + cardW - 28, cardY + (isVert ? 78 : 66));
          ctx.direction = 'ltr';
          ctx.fillStyle = '#0F172A';
          ctx.font = `700 ${isVert ? 44 : 32}px Fredoka, sans-serif`;
          ctx.fillText(phone, cardX + cardW - 28, cardY + (isVert ? 140 : 118));
          ctx.direction = 'rtl';
          ctx.fillStyle = '#64748B';
          ctx.font = `700 ${isVert ? 19 : 15}px Cairo, sans-serif`;
          ctx.fillText('امسح الكود للتواصل المباشر', cardX + cardW - 28, cardY + (isVert ? 196 : 164));
          ctx.restore();

          drawPill(
            'mai-elshaboury-academy.web.app',
            w / 2,
            isVert ? 1030 : 540,
            isVert ? 540 : 480,
            56,
            '#FFE45E',
            '#0F172A',
            `700 ${isVert ? 26 : 22}px Fredoka, sans-serif`
          );
          drawPill(
            'تفاعلي · ورقي مطبوع · PDF جاهز للطباعة',
            w / 2,
            isVert ? 1118 : 614,
            isVert ? 520 : 460,
            48,
            'rgba(255,255,255,0.2)',
            '#FFFFFF',
            `800 ${isVert ? 22 : 19}px Cairo, sans-serif`
          );
        }

        // Bottom subtle video progress bar inside frame
        const pctI = Math.max(0, Math.min(1, tMs / DURATION_MS));
        ctx.fillStyle = 'rgba(255,255,255,0.25)';
        drawRoundedRect(ctx, 48, h - 42, w - 96, 6, 3);
        ctx.fill();
        ctx.fillStyle = '#FFE45E';
        drawRoundedRect(ctx, 48, h - 42, Math.max(12, (w - 96) * pctI), 6, 3);
        ctx.fill();
        return;
      }

      // Top Brand Header (subtle across all scenes of Full Book Promo)
      drawPill(
        `By ${presenterName}`,
        w / 2,
        isVert ? 86 : 64,
        Math.min(340, w - 120),
        44,
        '#FEF3C7',
        '#9F1239',
        '700 21px Fredoka, Nunito, sans-serif'
      );

      // -------------------- SCENE 1: COVER REVEAL (0 - 3.5s) --------------------
      if (tMs < 3500) {
        const p = easeOutBack(tMs / 900);
        const p2 = easeOutCubic((tMs - 300) / 800);
        const cover = coverImgRef.current;

        const cw = isVert ? 440 : 275;
        const ch = isVert ? 540 : 375;
        const cx = isVert ? (w - cw) / 2 : w - cw - 62;
        const cy = isVert ? 150 : 190;

        if (cover) {
          ctx.save();
          ctx.translate(cx + cw / 2, cy + ch / 2);
          ctx.scale(0.84 + 0.16 * p, 0.84 + 0.16 * p);
          ctx.rotate(Math.sin(tSec * 1.6) * 0.025);
          ctx.shadowColor = 'rgba(15,23,42,0.42)';
          ctx.shadowBlur = 28;
          ctx.shadowOffsetY = 16;
          ctx.fillStyle = '#FFFFFF';
          drawRoundedRect(ctx, -cw / 2 - 8, -ch / 2 - 8, cw + 16, ch + 16, 28);
          ctx.fill();
          ctx.shadowBlur = 0;
          ctx.shadowOffsetY = 0;
          drawCoverImage(ctx, cover, -cw / 2, -ch / 2, cw, ch, 22, 'bottom');
          ctx.restore();
        }

        // Title block
        const tx = isVert ? w / 2 : 210;
        const ty = isVert ? 785 : 290;
        ctx.save();
        ctx.globalAlpha = p2;
        ctx.textAlign = 'center';
        ctx.fillStyle = '#FFFFFF';
        ctx.font = `700 ${isVert ? 74 : 58}px Fredoka, sans-serif`;
        ctx.shadowColor = 'rgba(15,23,42,0.34)';
        ctx.shadowBlur = 12;
        ctx.shadowOffsetY = 5;
        ctx.fillText('Little Stars', tx, ty);
        ctx.fillStyle = '#FFE45E';
        ctx.fillText('ABC', tx, ty + (isVert ? 72 : 60));

        ctx.shadowBlur = 0;
        ctx.shadowOffsetY = 0;
        ctx.direction = 'rtl';
        ctx.fillStyle = '#FEF9C3';
        ctx.font = `800 ${isVert ? 34 : 26}px Cairo, sans-serif`;
        ctx.fillText('نجوم الإنجليزية الصغار', tx, ty + (isVert ? 132 : 114));

        drawPill(
          `رحلة تأسيس الحروف · ${totalPages} صفحة`,
          tx,
          ty + (isVert ? 200 : 172),
          isVert ? 420 : 300,
          52,
          'rgba(255,255,255,0.2)',
          '#FFFFFF',
          `800 ${isVert ? 24 : 18}px Cairo, sans-serif`
        );
        drawPill(
          'مناسب أيضاً لأطفال صعوبات التعلّم',
          tx,
          ty + (isVert ? 266 : 232),
          isVert ? 420 : 300,
          46,
          '#FFE45E',
          '#0F172A',
          `800 ${isVert ? 22 : 17}px Cairo, sans-serif`
        );
        ctx.restore();
      }

      // -------------------- SCENE 2: INSIDE THE BOOK (3.5s - 7.5s) --------------------
      else if (tMs < 7500) {
        const local = tMs - 3500;
        const titleP = easeOutCubic(local / 600);
        ctx.save();
        ctx.globalAlpha = titleP;
        ctx.direction = 'rtl';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#FFE45E';
        ctx.font = `800 ${isVert ? 28 : 22}px Cairo, sans-serif`;
        ctx.fillText('ليه الكتاب ده هيبهر طفلك؟', w / 2, isVert ? 175 : 132);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = `800 ${isVert ? 48 : 38}px Cairo, sans-serif`;
        ctx.fillText('كل اللي يحتاجه في التأسيس!', w / 2, isVert ? 236 : 182);
        ctx.restore();

        const features = [
          { num: `${totalPages}`, unit: 'صفحة ملوّنة', sub: `${totalPages / 2} ورقة للطباعة وش وضهر`, color: '#E11D48', bg: '#FFF1F2' },
          { num: '5', unit: 'أنشطة لكل حرف', sub: 'تعلّم · تتبع كامل · متاهة · توصيل · تلوين', color: '#2563EB', bg: '#EFF6FF' },
          { num: '26', unit: 'شكلاً للتلوين', sub: 'بالونة · فراشة · قلب · نجمة · سمكة...', color: '#059669', bg: '#ECFDF5' },
          { num: 'A–Z', unit: 'اختبارات وشهادة', sub: 'مراجعة بعد كل مجموعة + شهادة بطل', color: '#7C3AED', bg: '#F5F3FF' },
        ];

        const cols = isVert ? 1 : 2;
        const cardW = isVert ? 580 : 300;
        const cardH = isVert ? 156 : 165;
        const gap = isVert ? 28 : 26;
        const startX = (w - (cols * cardW + (cols - 1) * gap)) / 2;
        const startY = isVert ? 315 : 240;

        features.forEach((f, idx) => {
          const itemP = easeOutBack((local - idx * 280) / 600);
          if (itemP <= 0) return;
          const r = Math.floor(idx / cols);
          const c = idx % cols;
          const x = startX + c * (cardW + gap);
          const y = startY + r * (cardH + gap);

          ctx.save();
          ctx.translate(x + cardW / 2, y + cardH / 2);
          ctx.scale(0.8 + 0.2 * itemP, 0.8 + 0.2 * itemP);
          ctx.globalAlpha = Math.min(1, itemP);
          drawCard(-cardW / 2, -cardH / 2, cardW, cardH, f.bg, '#FFFFFF', 26);

          // Number badge
          ctx.fillStyle = f.color;
          drawRoundedRect(ctx, cardW / 2 - 118, -50, 96, 100, 20);
          ctx.fill();
          ctx.fillStyle = '#FFFFFF';
          ctx.font = '700 38px Fredoka, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(f.num, cardW / 2 - 70, 0);

          // Arabic text
          ctx.direction = 'rtl';
          ctx.textAlign = 'right';
          ctx.fillStyle = '#0F172A';
          ctx.font = `800 ${isVert ? 30 : 23}px Cairo, sans-serif`;
          ctx.fillText(f.unit, cardW / 2 - 138, -16);
          ctx.fillStyle = '#475569';
          ctx.font = `700 ${isVert ? 20 : 15}px Cairo, sans-serif`;
          ctx.fillText(f.sub, cardW / 2 - 138, 22);
          ctx.restore();
        });

        // Fun badge at bottom highlighting learning difficulties + QR
        if (isVert) {
          drawPill(
            'مناسب لصعوبات التعلّم · خطوط واضحة + أكواد QR!',
            w / 2,
            1095,
            560,
            60,
            'rgba(15,23,42,0.78)',
            '#FFE45E',
            '800 22px Cairo, sans-serif'
          );
        } else {
          drawPill(
            'مناسب أيضاً لصعوبات التعلّم · تدرّج هادئ وتعلّم بصري ممتع!',
            w / 2,
            636,
            560,
            44,
            'rgba(15,23,42,0.78)',
            '#FFE45E',
            '800 18px Cairo, sans-serif'
          );
        }
      }

      // -------------------- SCENE 3: 3 AVAILABLE EDITIONS (7.5s - 11.5s) --------------------
      else if (tMs < 11500) {
        const local = tMs - 7500;
        ctx.save();
        ctx.direction = 'rtl';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#FFE45E';
        ctx.font = `800 ${isVert ? 28 : 22}px Cairo, sans-serif`;
        ctx.fillText('اختار اللي يناسب طفلك!', w / 2, isVert ? 185 : 138);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = `800 ${isVert ? 50 : 40}px Cairo, sans-serif`;
        ctx.fillText('متوفر بـ 3 نسخ مختلفة', w / 2, isVert ? 248 : 192);
        ctx.restore();

        const editions = [
          {
            num: '1',
            title: 'نسخة رقمية تفاعلية',
            desc: 'تلوين وتتبع وكتابة مباشرة على التابلت والكمبيوتر',
            badge: '#0284C7',
            bg: '#F0F9FF',
          },
          {
            num: '2',
            title: 'نسخة ورقية فاخرة',
            desc: 'مطبوعة ألوان زاهية وش وضهر وجاهزة للتسليم',
            badge: '#D97706',
            bg: '#FFFBEB',
          },
          {
            num: '3',
            title: 'نسخة PDF عالية الجودة',
            desc: 'تحميل فوري وجاهزة للطباعة في أي وقت وأي مكان',
            badge: '#059669',
            bg: '#ECFDF5',
          },
        ];

        const cw = isVert ? 590 : 600;
        const ch = isVert ? 186 : 118;
        const gap = isVert ? 34 : 20;
        const startY = isVert ? 350 : 246;

        editions.forEach((ed, idx) => {
          const p = easeOutBack((local - idx * 320) / 620);
          if (p <= 0) return;
          const x = (w - cw) / 2 + (1 - p) * 120 * (idx % 2 === 0 ? 1 : -1);
          const y = startY + idx * (ch + gap);

          ctx.save();
          ctx.globalAlpha = Math.min(1, p);
          drawCard(x, y, cw, ch, ed.bg, '#FFFFFF', 28);

          // Badge circle
          ctx.fillStyle = ed.badge;
          drawRoundedRect(ctx, x + cw - (isVert ? 116 : 94), y + ch / 2 - (isVert ? 46 : 36), isVert ? 92 : 72, isVert ? 92 : 72, 22);
          ctx.fill();
          ctx.fillStyle = '#FFFFFF';
          ctx.font = `700 ${isVert ? 46 : 36}px Fredoka, sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(ed.num, x + cw - (isVert ? 70 : 58), y + ch / 2);

          // Text
          ctx.direction = 'rtl';
          ctx.textAlign = 'right';
          ctx.fillStyle = '#0F172A';
          ctx.font = `800 ${isVert ? 34 : 27}px Cairo, sans-serif`;
          ctx.fillText(ed.title, x + cw - (isVert ? 140 : 112), y + ch / 2 - (isVert ? 18 : 14));
          ctx.fillStyle = '#475569';
          ctx.font = `700 ${isVert ? 21 : 17}px Cairo, sans-serif`;
          ctx.fillText(ed.desc, x + cw - (isVert ? 140 : 112), y + ch / 2 + (isVert ? 24 : 20));
          ctx.restore();
        });
      }

      // -------------------- SCENE 4: PART 2 COMING SOON (11.5s - 15s) --------------------
      else if (tMs < 15000) {
        const local = tMs - 11500;
        const p = easeOutBack(local / 750);
        const owl = owlImgRef.current;

        drawPill(
          'COMING SOON · الجزء الثاني قريباً',
          w / 2,
          isVert ? 185 : 138,
          410,
          50,
          '#FFE45E',
          '#4C1D95',
          '800 22px Cairo, sans-serif'
        );

        const ow = isVert ? 400 : 255;
        const oh = isVert ? 420 : 285;
        const ox = isVert ? (w - ow) / 2 : 66;
        const oy = isVert ? 260 : 200;

        if (owl) {
          ctx.save();
          ctx.translate(ox + ow / 2, oy + oh / 2);
          ctx.scale(0.84 + 0.16 * p, 0.84 + 0.16 * p);
          ctx.shadowColor = 'rgba(15,23,42,0.45)';
          ctx.shadowBlur = 28;
          ctx.fillStyle = '#FEF08A';
          drawRoundedRect(ctx, -ow / 2 - 8, -oh / 2 - 8, ow + 16, oh + 16, 28);
          ctx.fill();
          ctx.shadowBlur = 0;
          drawCoverImage(ctx, owl, -ow / 2, -oh / 2, ow, oh, 22, 'center');
          ctx.restore();
        }

        const tx = isVert ? w / 2 : 508;
        const ty = isVert ? 775 : 275;
        ctx.save();
        ctx.textAlign = 'center';
        ctx.fillStyle = '#FFFFFF';
        ctx.font = `700 ${isVert ? 66 : 50}px Fredoka, sans-serif`;
        ctx.fillText('Little Stars', tx, ty);
        ctx.fillStyle = '#FFE45E';
        ctx.fillText('Phonics', tx, ty + (isVert ? 66 : 52));

        ctx.direction = 'rtl';
        ctx.fillStyle = '#FEF9C3';
        ctx.font = `800 ${isVert ? 28 : 22}px Cairo, sans-serif`;
        ctx.fillText('أصوات الحروف · الدمج · أول كلمات', tx, ty + (isVert ? 128 : 112));

        drawCard(tx - 155, ty + (isVert ? 166 : 148), 310, 74, '#FFFFFF', '#FEF08A', 22);
        ctx.direction = 'ltr';
        ctx.fillStyle = '#0F172A';
        ctx.font = '700 34px Fredoka, sans-serif';
        ctx.fillText('c + a + t = cat', tx, ty + (isVert ? 215 : 196));
        ctx.restore();

        if (isVert) {
          drawPill(
            'بعد ما أتقنا الحروف.. حان وقت القراءة!',
            w / 2,
            1105,
            510,
            58,
            'rgba(255,255,255,0.2)',
            '#FFFFFF',
            '800 23px Cairo, sans-serif'
          );
        }
      }

      // -------------------- SCENE 5: CTA & CONTACT (15s - 18.5s) --------------------
      else {
        const local = tMs - 15000;
        const p = easeOutBack(local / 650);
        const cover = coverImgRef.current;

        ctx.save();
        ctx.direction = 'rtl';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#FFE45E';
        ctx.font = `800 ${isVert ? 32 : 25}px Cairo, sans-serif`;
        ctx.fillText('جاهزين تبدأوا رحلة طفلكم؟', w / 2, isVert ? 185 : 138);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = `800 ${isVert ? 54 : 42}px Cairo, sans-serif`;
        ctx.fillText('احجز نسختك الآن!', w / 2, isVert ? 250 : 192);
        ctx.restore();

        // Compact cover thumbnail
        if (cover) {
          const cw = isVert ? 270 : 185;
          const ch = isVert ? 330 : 230;
          const cx = isVert ? (w - cw) / 2 : w - cw - 82;
          const cy = isVert ? 305 : 235;
          ctx.save();
          ctx.translate(cx + cw / 2, cy + ch / 2);
          ctx.scale(0.88 + 0.12 * p, 0.88 + 0.12 * p);
          ctx.fillStyle = '#FFFFFF';
          drawRoundedRect(ctx, -cw / 2 - 6, -ch / 2 - 6, cw + 12, ch + 12, 22);
          ctx.fill();
          drawCoverImage(ctx, cover, -cw / 2, -ch / 2, cw, ch, 18, 'bottom');
          ctx.restore();
        }

        // Giant WhatsApp Contact Card
        const cardW = isVert ? 590 : 380;
        const cardH = isVert ? 280 : 230;
        const cardX = isVert ? (w - cardW) / 2 : 66;
        const cardY = isVert ? 690 : 235;
        drawCard(cardX, cardY, cardW, cardH, '#FFFFFF', '#10B981', 28);

        const qr = qrImgRef.current;
        if (qr) {
          const qs = isVert ? 160 : 130;
          ctx.drawImage(qr, cardX + 26, cardY + (cardH - qs) / 2, qs, qs);
        }

        ctx.save();
        ctx.direction = 'rtl';
        ctx.textAlign = 'right';
        ctx.fillStyle = '#059669';
        ctx.font = `800 ${isVert ? 24 : 18}px Cairo, sans-serif`;
        ctx.fillText('هاتف / واتس أب مباشر', cardX + cardW - 28, cardY + (isVert ? 78 : 66));

        ctx.direction = 'ltr';
        ctx.textAlign = 'right';
        ctx.fillStyle = '#0F172A';
        ctx.font = `700 ${isVert ? 44 : 31}px Fredoka, sans-serif`;
        ctx.fillText(phone, cardX + cardW - 28, cardY + (isVert ? 142 : 118));

        ctx.direction = 'rtl';
        ctx.fillStyle = '#64748B';
        ctx.font = `700 ${isVert ? 19 : 15}px Cairo, sans-serif`;
        ctx.fillText('امسح الكود للتواصل الفوري', cardX + cardW - 28, cardY + (isVert ? 198 : 164));
        ctx.restore();

        // Editions & Social footer strip
        drawPill(
          'رقمية تفاعلية · ورقية مطبوعة · PDF فورية',
          w / 2,
          isVert ? 1055 : 548,
          isVert ? 540 : 490,
          56,
          'rgba(255,255,255,0.2)',
          '#FFFFFF',
          `800 ${isVert ? 23 : 20}px Cairo, sans-serif`
        );
        drawPill(
          `YouTube & Facebook · ${presenterName}`,
          w / 2,
          isVert ? 1138 : 618,
          isVert ? 520 : 460,
          48,
          '#FFE45E',
          '#0F172A',
          `700 ${isVert ? 21 : 19}px Fredoka, sans-serif`
        );
      }

      // Bottom subtle video progress bar inside frame
      const pct = Math.max(0, Math.min(1, tMs / DURATION_MS));
      ctx.fillStyle = 'rgba(255,255,255,0.25)';
      drawRoundedRect(ctx, 48, h - 42, w - 96, 6, 3);
      ctx.fill();
      ctx.fillStyle = '#FFE45E';
      drawRoundedRect(ctx, 48, h - 42, Math.max(12, (w - 96) * pct), 6, 3);
      ctx.fill();
    },
    [DURATION_MS, phone, presenterName, template, totalPages]
  );

  // Live preview animation loop
  useEffect(() => {
    if (!assetsReady || recording) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (!playing) {
      drawFrame(ctx, pausedAtRef.current);
      return;
    }

    startTimeRef.current = performance.now() - pausedAtRef.current;

    const loop = (now: number) => {
      const elapsed = (now - startTimeRef.current) % DURATION_MS;
      pausedAtRef.current = elapsed;
      setProgressMs(elapsed);
      drawFrame(ctx, elapsed);
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [assetsReady, playing, format, recording, drawFrame]);

  const stopPreviewAudio = () => {
    if (stopAudioRef.current) {
      stopAudioRef.current();
      stopAudioRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setBrowserSpeaking(false);
  };

  useEffect(() => () => stopPreviewAudio(), []);

  const currentVoiceReady =
    Boolean(voiceAudioUrl) &&
    (voiceMode === 'girl' || voiceMode === 'child') &&
    voiceCacheKey === `${voiceMode}::${voiceScript.trim()}`;

  const handleTogglePlay = () => {
    if (recording) return;
    setPlaying((p) => {
      const next = !p;
      if (!next) {
        stopPreviewAudio();
        if (previewAudioElRef.current) previewAudioElRef.current.pause();
      } else if (currentVoiceReady && previewAudioElRef.current) {
        previewAudioElRef.current.play().catch(() => {});
      }
      return next;
    });
  };

  const handleReplay = () => {
    if (recording) return;
    pausedAtRef.current = 0;
    setProgressMs(0);
    setPlaying(true);
    if (currentVoiceReady && previewAudioElRef.current) {
      previewAudioElRef.current.currentTime = 0;
      previewAudioElRef.current.play().catch(() => {});
    }
  };

  const handleDownloadVideo = async () => {
    const canvas = canvasRef.current;
    if (!canvas || recording || !assetsReady) return;
    if (typeof MediaRecorder === 'undefined' || !canvas.captureStream) {
      setErrorMsg('متصفحك الحالي لا يدعم تسجيل الفيديو مباشرة. جرّب فتحه من Chrome أو Edge.');
      return;
    }

    setErrorMsg(null);
    setPlaying(false);
    stopPreviewAudio();
    setRecording(true);
    setRecordPct(0);

    try {
      if (document.fonts?.ready) {
        await document.fonts.ready;
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas unavailable');

      const stream = canvas.captureStream(30);
      let cleanupAudio: (() => void) | null = null;
      let recAudioCtx: AudioContext | null = null;
      let voiceSource: AudioBufferSourceNode | null = null;
      let exportDurationMs = DURATION_MS;

      if (voiceMode !== 'mute') {
        try {
          const AudioCtx =
            window.AudioContext ||
            (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
          recAudioCtx = new AudioCtx();
          const dest = recAudioCtx.createMediaStreamDestination();

          if (voiceMode === 'girl' || voiceMode === 'child') {
            setVoiceLoading(true);
            const { base64: b64 } = await fetchVoiceover(voiceMode);
            setVoiceLoading(false);
            const wavBytes = base64ToUint8Array(b64);
            const audioBuffer = await recAudioCtx.decodeAudioData(wavBytes.buffer.slice(0) as ArrayBuffer);
            exportDurationMs = Math.max(DURATION_MS, Math.round(audioBuffer.duration * 1000) + 600);

            // Soft music bed underneath voiceover
            cleanupAudio = startCheerfulJingle(recAudioCtx, dest);
            // Boost voiceover cleanly on top
            const voiceGain = recAudioCtx.createGain();
            voiceGain.gain.value = 1.05;
            voiceSource = recAudioCtx.createBufferSource();
            voiceSource.buffer = audioBuffer;
            voiceSource.connect(voiceGain);
            voiceGain.connect(dest);
          } else {
            cleanupAudio = startCheerfulJingle(recAudioCtx, dest);
          }

          dest.stream.getAudioTracks().forEach((tr) => stream.addTrack(tr));
        } catch (audioErr: unknown) {
          setVoiceLoading(false);
          if (voiceMode === 'girl' || voiceMode === 'child') {
            throw audioErr;
          }
        }
      }

      const mimeType = pickSupportedMimeType();
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 3500000 })
        : new MediaRecorder(stream);

      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunks.push(ev.data);
      };

      const done = new Promise<Blob>((resolve) => {
        recorder.onstop = () => {
          resolve(new Blob(chunks, { type: mimeType || 'video/webm' }));
        };
      });

      drawFrame(ctx, 0);
      recorder.start(120);
      if (voiceSource) {
        try {
          voiceSource.start(0);
        } catch {
          // ignore
        }
      }

      const recStart = performance.now();
      await new Promise<void>((resolve) => {
        const step = (now: number) => {
          const elapsed = now - recStart;
          if (elapsed >= exportDurationMs) {
            drawFrame(ctx, DURATION_MS);
            setProgressMs(DURATION_MS);
            setRecordPct(100);
            resolve();
            return;
          }
          // Map video elapsed smoothly across all 5 visual scenes so voice never cuts off
          const mappedMs = (elapsed / exportDurationMs) * DURATION_MS;
          drawFrame(ctx, mappedMs);
          setProgressMs(mappedMs);
          setRecordPct(Math.round((elapsed / exportDurationMs) * 100));
          requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });

      recorder.stop();
      if (voiceSource) {
        try {
          voiceSource.stop();
        } catch {
          // ignore
        }
      }
      if (cleanupAudio) cleanupAudio();
      if (recAudioCtx) recAudioCtx.close().catch(() => {});

      const blob = await done;
      if (lastVideo?.url) {
        URL.revokeObjectURL(lastVideo.url);
      }
      const ext = mimeType.startsWith('video/mp4') ? 'mp4' : 'webm';
      const tplTag = template === 'interactive' ? '-Interactive' : '';
      const suffix = voiceMode === 'child' ? '-ChildVoice' : voiceMode === 'girl' ? '-GirlVoice' : '';
      const filename =
        format === 'vertical'
          ? `Little-Stars-ABC${tplTag}-9x16${suffix}.${ext}`
          : `Little-Stars-ABC${tplTag}-1x1${suffix}.${ext}`;
      const url = URL.createObjectURL(blob);
      const sizeMb = (blob.size / (1024 * 1024)).toFixed(1);
      setLastVideo({ url, filename, sizeMb });

      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : 'تعذّر تسجيل الفيديو. يرجى المحاولة مرة أخرى.'
      );
    } finally {
      setVoiceLoading(false);
      setRecording(false);
      pausedAtRef.current = 0;
      setPlaying(true);
    }
  };

  const activeSceneIdx = activeSceneStarts.reduce(
    (acc, start, idx) => (progressMs >= start ? idx : acc),
    0
  );

  const previewW = format === 'vertical' ? 248 : 360;
  const previewH = format === 'vertical' ? 440 : 360;

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12" dir="rtl">
      {/* Hidden inline QR SVG for clean rasterization onto canvas */}
      <div ref={qrWrapRef} className="pointer-events-none fixed -left-[9999px] top-0">
        <QRCodeSVG value={waUrl} size={200} level="M" bgColor="#FFFFFF" fgColor="#0F172A" />
      </div>

      {/* RIGHT COLUMN: Template, Voiceover, Script, Audio Player & Export */}
      <div className="flex flex-col gap-3.5 lg:col-span-6">
        {/* Video Template Switcher */}
        <div className="rounded-2xl border-2 border-sky-200 bg-sky-50/80 p-3.5 text-right">
          <p className="mb-2 text-xs font-extrabold text-sky-950">
            اختر نوع الفيديو الإعلاني:
          </p>
          <div className="grid grid-cols-2 gap-2">
            {[
              { id: 'interactive', label: 'الكتاب التفاعلي (شرح شامل 28 ثانية)' },
              { id: 'full', label: `الكتاب الشامل (${totalPages} صفحة)` },
            ].map((tpl) => {
              const active = template === tpl.id;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  disabled={recording}
                  onClick={() => {
                    const next = tpl.id as VideoTemplate;
                    setTemplate(next);
                    setVoiceScript(next === 'interactive' ? interactiveScript : fullScript);
                    pausedAtRef.current = 0;
                    setProgressMs(0);
                    setPlaying(true);
                  }}
                  className={`rounded-xl border-2 px-3 py-2 text-xs font-extrabold transition-all cursor-pointer ${
                    active
                      ? 'border-sky-600 bg-sky-600 text-white shadow-xs'
                      : 'border-sky-200 bg-white text-slate-700 hover:bg-sky-50'
                  }`}
                >
                  {tpl.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Voiceover Mode Selector */}
        <div className="rounded-2xl border-2 border-violet-200 bg-violet-50/80 p-4 text-right">
          <p className="mb-2.5 flex items-center gap-2 text-sm font-extrabold text-violet-950">
            <Mic className="h-4 w-4 text-violet-600" />
            <span>1. اختر الصوت (صوت بنت أو طفل أو موسيقى):</span>
          </p>
          <div className="grid grid-cols-2 gap-2">
            {[
              { id: 'girl', label: 'صوت بنت مرحة', icon: Mic },
              { id: 'child', label: 'صوت طفل لطيف', icon: Sparkles },
              { id: 'music', label: 'موسيقى هادئة فقط', icon: Music },
              { id: 'mute', label: 'بدون صوت', icon: VolumeX },
            ].map((opt) => {
              const Icon = opt.icon;
              const active = voiceMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={recording || voiceLoading}
                  onClick={() => {
                    stopPreviewAudio();
                    if (previewAudioElRef.current) previewAudioElRef.current.pause();
                    setVoiceMode(opt.id as VoiceMode);
                    setErrorMsg(null);
                  }}
                  className={`flex items-center justify-center gap-1.5 rounded-xl border-2 px-3 py-2.5 text-xs font-bold transition-all cursor-pointer ${
                    active
                      ? 'border-violet-600 bg-violet-600 text-white shadow-xs'
                      : 'border-violet-200 bg-white text-slate-700 hover:bg-violet-50'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>

          {(voiceMode === 'girl' || voiceMode === 'child') && (
            <div className="mt-3 space-y-2.5">
              <label className="block text-[11px] font-bold text-violet-900">
                النص الصوتي الذي يشرح محتويات الكتاب بالكامل (يمكنك تعديله):
              </label>
              <textarea
                value={voiceScript}
                onChange={(e) => setVoiceScript(e.target.value)}
                rows={4}
                disabled={recording || voiceLoading}
                className="w-full resize-none rounded-xl border border-violet-200 bg-white p-3 text-xs font-semibold leading-relaxed text-slate-800 outline-none focus:border-violet-500"
                placeholder="اكتب الكلام اللي هيقوله الصوت..."
              />
            </div>
          )}

          {voiceMode !== 'mute' && (
            <button
              type="button"
              disabled={recording || voiceLoading || (voiceMode !== 'music' && !voiceScript.trim())}
              onClick={handleGenerateAndPreviewVoice}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-violet-700 px-4 py-3 text-sm font-extrabold text-white shadow-sm transition-colors hover:bg-violet-800 disabled:opacity-60 cursor-pointer"
            >
              {voiceLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>جارٍ توليد الصوت العربي الآن (ثوانٍ قليلة)...</span>
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" />
                  <span>
                    {voiceMode === 'child'
                      ? 'توليد وسماع صوت الطفل مع الفيديو الآن'
                      : voiceMode === 'girl'
                        ? 'توليد وسماع صوت البنت مع الفيديو الآن'
                        : 'تشغيل الموسيقى مع الفيديو الآن'}
                  </span>
                </>
              )}
            </button>
          )}

          {(voiceMode === 'girl' || voiceMode === 'child') && (
            <button
              type="button"
              disabled={recording || !voiceScript.trim()}
              onClick={handleBrowserSpeechPreview}
              className={`mt-2 flex w-full items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold transition-colors cursor-pointer ${
                browserSpeaking
                  ? 'border-amber-500 bg-amber-100 text-amber-900'
                  : voiceFallbackAvailable
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                    : 'border-violet-200 bg-white text-violet-800 hover:bg-violet-100'
              }`}
            >
              <Mic className="h-3.5 w-3.5" />
              <span>
                {browserSpeaking
                  ? 'إيقاف القراءة الصوتية للمتصفح'
                  : 'سماع سريع بالصوت الاحتياطي للمتصفح (فوري وبدون خادم)'}
              </span>
            </button>
          )}

          {/* Always-mounted audio player so browser plays reliably inside click gesture */}
          <div className={currentVoiceReady ? 'mt-3 rounded-xl border border-emerald-200 bg-emerald-50 p-2.5' : 'hidden'}>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <p className="text-[11px] font-extrabold text-emerald-900">
                {voiceMode === 'child'
                  ? 'صوت الطفل جاهز! اضغط تشغيل للاستماع:'
                  : 'صوت البنت جاهز! اضغط تشغيل للاستماع:'}
              </p>
              {voiceAudioUrl && (
                <a
                  href={voiceAudioUrl}
                  download={`Little-Stars-ABC-Voiceover-${voiceMode}.wav`}
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[10.5px] font-bold text-white hover:bg-emerald-700"
                >
                  <Download className="h-3 w-3" />
                  <span>حفظ الصوت</span>
                </a>
              )}
            </div>
            <audio
              ref={previewAudioElRef}
              controls
              src={voiceAudioUrl || undefined}
              className="h-9 w-full"
            />
          </div>
        </div>

        {/* Format Switcher */}
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5">
          <p className="mb-2 text-xs font-extrabold text-slate-800">2. مقاس الفيديو:</p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={recording}
              onClick={() => {
                setFormat('vertical');
                pausedAtRef.current = 0;
              }}
              className={`rounded-xl border px-3 py-2 text-xs font-bold cursor-pointer ${
                format === 'vertical'
                  ? 'border-sky-600 bg-sky-600 text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
              }`}
            >
              رأسي 9:16 (ريلز / ستوري)
            </button>
            <button
              type="button"
              disabled={recording}
              onClick={() => {
                setFormat('square');
                pausedAtRef.current = 0;
              }}
              className={`rounded-xl border px-3 py-2 text-xs font-bold cursor-pointer ${
                format === 'square'
                  ? 'border-sky-600 bg-sky-600 text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
              }`}
            >
              مربع 1:1 (فيسبوك / إنستجرام)
            </button>
          </div>
        </div>

        {/* Export Button */}
        <button
          type="button"
          disabled={recording || voiceLoading || !assetsReady}
          onClick={handleDownloadVideo}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 py-3 text-sm font-extrabold text-white shadow-sm hover:bg-rose-700 disabled:opacity-70 cursor-pointer"
        >
          {recording ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>جارٍ تسجيل الفيديو بالصوت {recordPct}%...</span>
            </>
          ) : voiceLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>جارٍ تجهيز الصوت...</span>
            </>
          ) : (
            <>
              <Download className="h-4 w-4" />
              <span>3. تنزيل الفيديو الكامل بالصوت ({detectedExt})</span>
            </>
          )}
        </button>

        {recording && (
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full rounded-full bg-rose-600 transition-all"
              style={{ width: `${recordPct}%` }}
            />
          </div>
        )}

        {lastVideo && !recording && (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2.5 text-xs">
            <span className="font-bold text-emerald-900">
              الفيديو جاهز بالصوت! ({lastVideo.sizeMb} MB)
            </span>
            <a
              href={lastVideo.url}
              download={lastVideo.filename}
              className="rounded-lg bg-emerald-600 px-3.5 py-1.5 font-bold text-white hover:bg-emerald-700"
            >
              حفظ الفيديو
            </a>
          </div>
        )}

        {errorMsg && (
          <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700">
            {errorMsg}
          </p>
        )}
      </div>

      {/* LEFT COLUMN: Live Video Canvas Preview */}
      <div className="flex flex-col items-center gap-3 lg:col-span-6">
        <div
          className="overflow-hidden rounded-2xl border-2 border-slate-200 bg-slate-900 shadow-xl"
          style={{ width: previewW, height: previewH }}
        >
          <canvas
            ref={canvasRef}
            width={W}
            height={H}
            className="h-full w-full block"
          />
        </div>

        {/* Scene Timeline Pills */}
        <div className="flex flex-wrap justify-center gap-1.5 text-[11px] font-bold">
          {activeSceneLabels.map((lbl, idx) => (
            <button
              key={lbl}
              type="button"
              disabled={recording}
              onClick={() => {
                const startMs = activeSceneStarts[idx] ?? 0;
                pausedAtRef.current = startMs;
                setProgressMs(startMs);
                if (!playing && canvasRef.current) {
                  const ctx = canvasRef.current.getContext('2d');
                  if (ctx) drawFrame(ctx, startMs);
                }
              }}
              className={`rounded-full px-3 py-1 transition-colors cursor-pointer ${
                activeSceneIdx === idx
                  ? 'bg-sky-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {idx + 1}. {lbl}
            </button>
          ))}
        </div>

        {/* Preview Play / Pause / Replay */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={recording}
            onClick={handleTogglePlay}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            <span>{playing ? 'إيقاف مؤقت' : 'تشغيل'}</span>
          </button>
          <button
            type="button"
            disabled={recording}
            onClick={handleReplay}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            <span>من البداية</span>
          </button>
        </div>
      </div>
    </div>
  );
};
