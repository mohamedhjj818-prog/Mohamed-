import React, { useEffect, useMemo, useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import { QRCodeSVG } from 'qrcode.react';
import {
  BookOpen,
  Check,
  Copy,
  Download,
  FileDown,
  Film,
  Image as ImageIcon,
  Loader2,
  Megaphone,
  MessageCircle,
  MonitorSmartphone,
  Phone,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { BOOK_IMAGES } from '../data/alphabet';
import { LetterIllustration } from './LetterIllustration';
import { PromoVideoStudio } from './PromoVideoStudio';
import { buildWhatsAppUrl, YOUTUBE_URL } from './SocialQrCodes';
import type { BookSettings } from './pages/CoverPage';

type PosterVariant = 'square-main' | 'story-vertical' | 'part2-teaser';
type CopyTone = 'egyptian' | 'formal';

interface PromoAdModalProps {
  open: boolean;
  onClose: () => void;
  settings: BookSettings;
  totalPages: number;
  initialMode?: 'poster' | 'video';
}

export const PromoAdModal: React.FC<PromoAdModalProps> = ({
  open,
  onClose,
  settings,
  totalPages,
  initialMode = 'poster',
}) => {
  const [mediaMode, setMediaMode] = useState<'poster' | 'video'>(initialMode);

  useEffect(() => {
    if (open) {
      setMediaMode(initialMode);
    }
  }, [open, initialMode]);
  const [variant, setVariant] = useState<PosterVariant>('square-main');
  const [copyTone, setCopyTone] = useState<CopyTone>('egyptian');
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const captureRef = useRef<HTMLDivElement | null>(null);

  const presenterName = settings.teacherName.trim() || 'Ms. Mai Elshaboury';
  const phone = settings.contactPhone?.trim() || '01022504397';
  const waUrl = buildWhatsAppUrl(phone);

  const adTexts = useMemo<Record<CopyTone, string>>(() => {
    return {
      egyptian: `بتأسسي ابنك في الإنجليزي وعايزة بداية صح ومن غير صداع؟
وصل كتاب: Little Stars ABC — نجوم الإنجليزية الصغار
من تقديم: ${presenterName}

ليه الكتاب ده مختلف وهيفرح طفلك جداً؟
• ${totalPages} صفحة تأسيس كاملة وممتعة (${totalPages / 2} ورقة وش وضهر)
• مناسب جداً كمان لأطفال صعوبات التعلّم (خطوط كبيرة وواضحة، وتدرّج هادئ، وتكرار مريح، وأنشطة بصرية وحركية بالتلوين والتتبع من غير ضغط أو ملل!)
• كل حرف من A إلى Z له 5 صفحات أنشطة متنوعة (تعلّم وتلوين، تتبع كامل، متاهة وعدّ، توصيل والمختلف، وتلوين 12 شكلاً مختلفاً لكل حرف!)
• أنشطة ومراجعات واختبارات بين كل مجموعة حروف (قطار، طيارة، سمكة، صاروخ، بالونات)
• اختبارات شاملة + شهادة إنجاز وتكريم للبطل
• صفحة إرشادات رسمية + دليل كوميدي بالعامية المصرية لأولياء الأمور والمدرسين
• أكواد QR مباشرة لقناة اليوتيوب وفيسبوك وواتس أب

متوفر الآن بـ 3 نسخ تختاري منها اللي يناسبك:
1) نسخة رقمية تفاعلية (للتلوين والكتابة على التابلت والكمبيوتر)
2) نسخة ورقية مطبوعة فاخرة (جاهزة للتسليم وش وضهر)
3) نسخة PDF فورية (جاهزة للتحميل والطباعة في أي وقت)

واستنوا قريباً جداً الجزء الثاني: Little Stars Phonics
(أصوات الحروف + الدمج + أول كلمات إنجليزية CVC + قصص قصيرة)

للحجز والاستفسار (هاتف أو واتس أب): ${phone}
أو ابعتولنا رسالة مباشرة على واتس أب: ${waUrl}
قناة اليوتيوب للشروحات: ${YOUTUBE_URL}`,

      formal: `ابدأ رحلة طفلك الأولى مع اللغة الإنجليزية بثقة ومتعة!
يسرّنا تقديم الجزء الأول من سلسلة التأسيس الشاملة:
Little Stars ABC — نجوم الإنجليزية الصغار
إعداد وتقديم: ${presenterName}

محتويات الكتاب (${totalPages} صفحة تعليمية متكاملة):
• مصمّم بأسلوب مبسّط يناسب أيضاً أطفال صعوبات التعلّم (خطوط واضحة وكبيرة، وتدرّج هادئ، وتعلّم بصري وحركي بالتلوين والتتبع دون ضغط)
• 5 صفحات أنشطة متنوعة لكل حرف من A إلى Z (تعلّم وتلوين، تتبع كامل بمسارات واضحة، متاهة وعدّ، توصيل والمختلف، وتلوين أشكال مخصصة لكل حرف)
• أنشطة مصوّرة ثلاثية الأبعاد واختبارات مراجعة بعد كل مجموعة حروف
• اختبارات ختامية شاملة + بوستر تلوين الأبجدية + شهادة تميّز للطفل
• دليل استخدام للوالدين والمعلمين + أكواد QR مباشرة لمتابعة الشروحات

الكتاب متوفر الآن بـ 3 صيغ مرنة:
1) نسخة رقمية تفاعلية للعمل مباشرة على الشاشة
2) نسخة ورقية مطبوعة بجودة عالية على الوجهين
3) نسخة PDF رقمية جاهزة للتحميل والطباعة الفورية

قريباً — الجزء الثاني: Little Stars Phonics
لتعليم أصوات الحروف والدمج وقراءة أول الكلمات الإنجليزية.

للطلب والاستفسار (هاتف / واتس أب): ${phone}
واتس أب مباشر: ${waUrl}
قناة اليوتيوب: ${YOUTUBE_URL}`,
    };
  }, [phone, presenterName, totalPages, waUrl]);

  if (!open) return null;

  const isVertical = variant === 'story-vertical';
  const posterW = isVertical ? 540 : 720;
  const posterH = isVertical ? 960 : 720;
  const previewScale = isVertical ? 0.56 : 0.64;

  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(adTexts[copyTone]);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for restricted iframe clipboard
      const ta = document.createElement('textarea');
      ta.value = adTexts[copyTone];
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownloadPng = async () => {
    if (!captureRef.current || downloading) return;
    setDownloading(true);
    setDownloadError(null);
    try {
      let dataUrl: string;
      try {
        dataUrl = await toPng(captureRef.current, {
          width: posterW,
          height: posterH,
          pixelRatio: 2,
          cacheBust: true,
        });
      } catch {
        dataUrl = await toPng(captureRef.current, {
          width: posterW,
          height: posterH,
          pixelRatio: 2,
          skipFonts: true,
          cacheBust: true,
        });
      }
      const link = document.createElement('a');
      const nameMap: Record<PosterVariant, string> = {
        'square-main': 'Little-Stars-ABC-Ad-Square-1x1.png',
        'story-vertical': 'Little-Stars-ABC-Ad-Story-9x16.png',
        'part2-teaser': 'Little-Stars-Phonics-Part2-Teaser.png',
      };
      link.download = nameMap[variant];
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch {
      setDownloadError('تعذّر تصدير الصورة الآن. يمكنك المحاولة مرة أخرى.');
    } finally {
      setDownloading(false);
    }
  };

  const renderPosterContent = () => {
    if (variant === 'square-main') {
      return (
        <div
          dir="rtl"
          className="relative flex h-[720px] w-[720px] flex-col justify-between overflow-hidden bg-gradient-to-br from-[#0284C7] via-[#0EA5E9] to-[#2563EB] p-7 text-white select-none"
        >
          {/* Decorative soft glow circles */}
          <div className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-[#FFE45E]/25 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-rose-400/25 blur-2xl" />
          <div className="pointer-events-none absolute inset-3 rounded-[28px] border-2 border-white/30" />

          {/* Top Bar: Series Tag + Presenter */}
          <div className="relative z-10 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/18 px-3.5 py-1 text-xs font-extrabold backdrop-blur-xs">
              <Sparkles className="h-3.5 w-3.5 text-[#FFE45E]" />
              <span>تأسيس ممتع ومناسب أيضاً لصعوبات التعلّم</span>
            </span>
            <span
              dir="ltr"
              className="font-en-display rounded-full border border-[#FEF08A] bg-gradient-to-b from-[#FFFBEB] to-[#FDE68A] px-4 py-1 text-sm font-bold text-[#9F1239] shadow-sm"
            >
              By {presenterName}
            </span>
          </div>

          {/* Main Split Hero */}
          <div className="relative z-10 my-3 grid grid-cols-12 items-center gap-5">
            {/* Left Copy */}
            <div className="col-span-7 text-right">
              <h2
                dir="ltr"
                className="font-en-display text-right text-[46px] leading-[1.02] font-bold text-white"
                style={{ textShadow: '0 4px 0 rgba(15,23,42,0.28)' }}
              >
                Little <span className="text-[#FFE45E]">Stars</span> ABC
              </h2>
              <p className="mt-1.5 text-[22px] font-extrabold text-[#FEF9C3]">
                نجوم الإنجليزية الصغار — رحلة الحروف
              </p>
              <p className="mt-2 text-[12.5px] font-semibold leading-relaxed text-white/92">
                تأسيس متكامل للحروف (A–Z) بـ <strong>{totalPages} صفحة ملوّنة</strong> تجمع بين التلوين والتتبع والمتاهات والألعاب — <strong>مناسب أيضاً لصعوبات التعلّم</strong> بخطوط واضحة وتدرّج هادئ!
              </p>

              {/* 4 Key Highlights */}
              <div className="mt-3 grid grid-cols-2 gap-2 text-[11.5px] font-extrabold">
                {[
                  `${totalPages} صفحة (${totalPages / 2} ورقة)`,
                  '5 أنشطة لكل حرف A–Z',
                  '26 شكلاً مختلفاً للتلوين',
                  'اختبارات + شهادة للبطل',
                ].map((item) => (
                  <div
                    key={item}
                    className="flex items-center gap-1.5 rounded-xl bg-white/16 px-2.5 py-1.5 backdrop-blur-xs"
                  >
                    <Star className="h-3.5 w-3.5 shrink-0 fill-[#FFE45E] text-[#FFE45E]" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Real 3D Cover Mockup */}
            <div className="col-span-5 flex justify-center">
              <div className="relative -rotate-3 overflow-hidden rounded-2xl border-4 border-white shadow-[0_20px_38px_rgba(15,23,42,0.38)]">
                <img
                  src={BOOK_IMAGES.cover}
                  alt="Little Stars ABC Book Cover"
                  className="h-[296px] w-[214px] object-cover object-bottom"
                />
                <div className="absolute inset-x-0 top-0 bg-gradient-to-b from-[#0284C7]/90 via-[#0EA5E9]/70 to-transparent px-2 pt-2.5 pb-6 text-center">
                  <p dir="ltr" className="font-en-display text-lg font-bold leading-none text-white">
                    Little <span className="text-[#FFE45E]">Stars</span>
                  </p>
                  <p dir="ltr" className="font-en-display text-xl font-bold leading-none text-white">
                    ABC
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 3 Available Editions Banner */}
          <div className="relative z-10 rounded-2xl border-2 border-white/50 bg-white/96 p-3 text-slate-900 shadow-md">
            <p className="mb-2 text-center text-xs font-extrabold text-sky-900">
              متوفر الآن بـ 3 نسخ لتختار الأنسب لك:
            </p>
            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="rounded-xl border border-sky-200 bg-sky-50 px-2 py-2">
                <MonitorSmartphone className="mx-auto h-5 w-5 text-sky-600" />
                <p className="mt-1 text-xs font-extrabold text-sky-950">نسخة رقمية تفاعلية</p>
                <p className="text-[10px] font-semibold text-sky-700">للتلوين والكتابة على الشاشة</p>
              </div>
              <div className="rounded-xl border border-amber-200 bg-amber-50 px-2 py-2">
                <BookOpen className="mx-auto h-5 w-5 text-amber-600" />
                <p className="mt-1 text-xs font-extrabold text-amber-950">نسخة ورقية فاخرة</p>
                <p className="text-[10px] font-semibold text-amber-700">مطبوعة وش وضهر بألوان زاهية</p>
              </div>
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-2 py-2">
                <FileDown className="mx-auto h-5 w-5 text-emerald-600" />
                <p className="mt-1 text-xs font-extrabold text-emerald-950">نسخة PDF فورية</p>
                <p className="text-[10px] font-semibold text-emerald-700">جاهزة للتحميل والطباعة</p>
              </div>
            </div>
          </div>

          {/* Part 2 Coming Soon Teaser */}
          <div className="relative z-10 mt-2.5 flex items-center justify-between rounded-2xl border-2 border-[#FEF08A] bg-gradient-to-l from-violet-700 to-indigo-700 px-4 py-2.5 shadow-sm">
            <div>
              <p className="text-xs font-extrabold text-[#FFE45E]">
                وترقّبوا قريباً الجزء الثاني!
              </p>
              <p className="text-[12px] font-bold text-white">
                <span dir="ltr" className="font-en-display text-sm text-[#FEF08A]">Little Stars Phonics</span>{' '}
                — أصوات الحروف والدمج وأول كلمات إنجليزية
              </p>
            </div>
            <p dir="ltr" className="font-en-display shrink-0 rounded-xl bg-white/15 px-3 py-1 text-base font-bold text-white">
              c + a + t = <span className="text-[#FFE45E]">cat</span>
            </p>
          </div>

          {/* Bottom Contact Bar with Real Scannable WhatsApp QR */}
          <div className="relative z-10 mt-2.5 flex items-center justify-between rounded-2xl bg-slate-900/85 px-4 py-2.5 backdrop-blur-xs">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-white p-1">
                <QRCodeSVG value={waUrl} size={52} level="M" fgColor="#0F172A" bgColor="#FFFFFF" />
              </div>
              <div>
                <p className="text-[11px] font-bold text-emerald-300">
                  احجز نسختك الآن أو تواصل معنا واتس أب
                </p>
                <div dir="ltr" className="mt-0.5 flex items-center gap-2 text-white">
                  <Phone className="h-4 w-4 text-emerald-400" />
                  <MessageCircle className="h-4 w-4 text-emerald-400" />
                  <span className="font-en-display text-2xl font-bold tracking-wider">{phone}</span>
                </div>
              </div>
            </div>
            <div className="text-left text-[10.5px] font-bold text-white/85">
              <p>YouTube · Facebook</p>
              <p dir="ltr" className="font-en-display text-xs text-[#FFE45E]">
                {presenterName}
              </p>
            </div>
          </div>
        </div>
      );
    }

    if (variant === 'story-vertical') {
      return (
        <div
          dir="rtl"
          className="relative flex h-[960px] w-[540px] flex-col justify-between overflow-hidden bg-gradient-to-b from-[#0369A1] via-[#0EA5E9] to-[#1E3A8A] p-6 text-white select-none"
        >
          <div className="pointer-events-none absolute -top-20 right-1/2 h-64 w-64 translate-x-1/2 rounded-full bg-[#FFE45E]/25 blur-2xl" />
          <div className="pointer-events-none absolute inset-3 rounded-[28px] border-2 border-white/30" />

          {/* Header */}
          <div className="relative z-10 text-center">
            <span
              dir="ltr"
              className="font-en-display inline-block rounded-full border border-[#FEF08A] bg-gradient-to-b from-[#FFFBEB] to-[#FDE68A] px-5 py-1 text-sm font-bold text-[#9F1239] shadow-sm"
            >
              Presented by {presenterName}
            </span>
            <h2
              dir="ltr"
              className="font-en-display mt-3 text-[52px] leading-[1.0] font-bold text-white"
              style={{ textShadow: '0 4px 0 rgba(15,23,42,0.3)' }}
            >
              Little <span className="text-[#FFE45E]">Stars</span> ABC
            </h2>
            <p className="mt-1.5 text-[22px] font-extrabold text-[#FEF9C3]">
              أقوى كتاب تأسيس حروف إنجليزية للأطفال!
            </p>
          </div>

          {/* 3D Cover Centerpiece */}
          <div className="relative z-10 my-2 flex justify-center">
            <div className="relative overflow-hidden rounded-2xl border-4 border-white shadow-[0_22px_40px_rgba(15,23,42,0.4)]">
              <img
                src={BOOK_IMAGES.cover}
                alt="Little Stars ABC Book Cover"
                className="h-[268px] w-[360px] object-cover object-bottom"
              />
              <div className="absolute right-3 top-3 rounded-xl bg-rose-600 px-3 py-1.5 text-center text-white shadow-md">
                <p className="font-en-display text-lg font-bold leading-none">{totalPages}</p>
                <p className="text-[10px] font-extrabold">صفحة ملوّنة</p>
              </div>
            </div>
          </div>

          {/* Short Summary */}
          <div className="relative z-10 space-y-2 text-center">
            <p className="text-[13px] font-bold leading-relaxed text-white/95">
              5 أنشطة مختلفة لكل حرف (تعلّم وتلوين · تتبع كامل · متاهة وعدّ · توصيل والمختلف · 26 شكلاً للتلوين) + اختبارات ومراجعات + شهادة تقدير!
            </p>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFE45E] px-4 py-1 text-[11.5px] font-extrabold text-slate-900 shadow-xs">
              <Sparkles className="h-3.5 w-3.5 text-amber-700" />
              <span>مناسب أيضاً لأطفال صعوبات التعلّم بخطوط واضحة وتدرّج مريح</span>
            </span>
          </div>

          {/* 3 Editions Stacked Cards */}
          <div className="relative z-10 space-y-2 text-slate-900">
            <div className="flex items-center gap-3 rounded-2xl bg-white/96 px-4 py-2.5 shadow-sm">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-100 text-sky-700">
                <MonitorSmartphone className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-extrabold text-sky-950">نسخة رقمية تفاعلية</p>
                <p className="text-[11px] font-semibold text-slate-600">تلوين وتتبع وتفاعل مباشر على التابلت والكمبيوتر</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-2xl bg-white/96 px-4 py-2.5 shadow-sm">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                <BookOpen className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-extrabold text-amber-950">نسخة ورقية مطبوعة فاخرة</p>
                <p className="text-[11px] font-semibold text-slate-600">طباعة ألوان وش وضهر جاهزة للتسليم والعمل فوراً</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-2xl bg-white/96 px-4 py-2.5 shadow-sm">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                <FileDown className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-extrabold text-emerald-950">نسخة PDF عالية الجودة</p>
                <p className="text-[11px] font-semibold text-slate-600">تحميل فوري وجاهزة للطباعة في أي وقت</p>
              </div>
            </div>
          </div>

          {/* Part 2 Coming Soon Card */}
          <div className="relative z-10 flex items-center justify-between gap-3 rounded-2xl border-2 border-[#FEF08A] bg-gradient-to-l from-violet-700 to-purple-800 px-4 py-3 shadow-md">
            <div>
              <p className="text-[11px] font-extrabold text-[#FFE45E]">قريباً جداً · الجزء الثاني!</p>
              <p dir="ltr" className="font-en-display text-right text-lg font-bold text-white">
                Little Stars Phonics
              </p>
              <p className="text-[10.5px] font-semibold text-white/90">
                الأصوات والدمج وتكوين أول كلمات إنجليزية
              </p>
            </div>
            <img
              src={BOOK_IMAGES.backCover}
              alt="Part 2 Owl"
              className="h-16 w-16 shrink-0 rounded-xl border-2 border-white/80 object-cover"
            />
          </div>

          {/* CTA + QR Codes */}
          <div className="relative z-10 flex items-center justify-between rounded-2xl bg-slate-900/90 px-4 py-3">
            <div>
              <p className="text-[11px] font-extrabold text-emerald-300">احجز الآن (هاتف / واتس أب)</p>
              <div dir="ltr" className="mt-0.5 flex items-center gap-1.5 text-white">
                <Phone className="h-4 w-4 text-emerald-400" />
                <MessageCircle className="h-4 w-4 text-emerald-400" />
                <span className="font-en-display text-2xl font-bold tracking-wider">{phone}</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="rounded-lg bg-white p-1 text-center">
                <QRCodeSVG value={waUrl} size={48} level="M" fgColor="#0F172A" bgColor="#FFFFFF" />
              </div>
              <div className="rounded-lg bg-white p-1 text-center">
                <QRCodeSVG value={YOUTUBE_URL} size={48} level="M" fgColor="#0F172A" bgColor="#FFFFFF" />
              </div>
            </div>
          </div>
        </div>
      );
    }

    // Variant 3: Part 2 Teaser Square (1:1)
    return (
      <div
        dir="rtl"
        className="relative flex h-[720px] w-[720px] flex-col justify-between overflow-hidden bg-gradient-to-br from-[#4C1D95] via-[#5B21B6] to-[#0284C7] p-7 text-white select-none"
      >
        <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[#FFE45E]/25 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-pink-400/25 blur-2xl" />
        <div className="pointer-events-none absolute inset-3 rounded-[28px] border-2 border-white/30" />

        {/* Header */}
        <div className="relative z-10 flex items-center justify-between">
          <span className="rounded-full bg-[#FFE45E] px-4 py-1 text-xs font-extrabold text-violet-950 shadow-sm">
            COMING SOON · الجزء الثاني قريباً
          </span>
          <span
            dir="ltr"
            className="font-en-display rounded-full border border-[#FEF08A] bg-white/95 px-4 py-1 text-sm font-bold text-[#9F1239]"
          >
            {presenterName}
          </span>
        </div>

        {/* Hero Row */}
        <div className="relative z-10 my-2 grid grid-cols-12 items-center gap-5">
          <div className="col-span-7">
            <h2
              dir="ltr"
              className="font-en-display text-right text-[46px] leading-[1.03] font-bold text-white"
              style={{ textShadow: '0 4px 0 rgba(15,23,42,0.3)' }}
            >
              Little <span className="text-[#FFE45E]">Stars</span>
              <br />
              Phonics
            </h2>
            <p className="mt-2 text-[20px] font-extrabold text-[#FEF9C3]">
              بعد ما أتقنا الحروف... حان وقت القراءة!
            </p>
            <div className="mt-3 space-y-2 text-[12.5px] font-bold">
              {[
                'أصوات الحروف والدمج (Blending) بطريقة ممتعة وبسيطة',
                'تكوين وقراءة أول كلمات إنجليزية قصيرة (CVC Words)',
                'أنشطة تلوين وألعاب 3D وقصص قصيرة تمهيدية',
              ].map((line) => (
                <div key={line} className="flex items-center gap-2 rounded-xl bg-white/14 px-3 py-2">
                  <Sparkles className="h-4 w-4 shrink-0 text-[#FFE45E]" />
                  <span>{line}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="col-span-5 flex flex-col items-center">
            <div className="overflow-hidden rounded-2xl border-4 border-[#FEF08A] shadow-[0_20px_38px_rgba(15,23,42,0.4)]">
              <img
                src={BOOK_IMAGES.backCover}
                alt="Little Stars Phonics Owl"
                className="h-[250px] w-[225px] object-cover"
              />
            </div>
            <div className="mt-3 flex items-center gap-2 rounded-2xl bg-white px-4 py-2 text-slate-900 shadow-md">
              <LetterIllustration letter="C" size={32} />
              <LetterIllustration letter="A" size={32} />
              <LetterIllustration letter="T" size={32} />
              <span dir="ltr" className="font-en-display text-xl font-bold text-rose-600">
                = cat
              </span>
            </div>
          </div>
        </div>

        {/* Part 1 Available Now Strip */}
        <div className="relative z-10 rounded-2xl border-2 border-white/50 bg-white/95 px-5 py-3 text-slate-900 shadow-md">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-extrabold text-violet-900">
                متاح الآن للطلب — الجزء الأول: Little Stars ABC ({totalPages} صفحة)
              </p>
              <p className="mt-0.5 text-[11px] font-bold text-slate-600">
                تأسيس مبسّط ومناسب أيضاً لصعوبات التعلّم — ابدأ به لتجهيز طفلك للجزء الثاني!
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-1.5 text-[10.5px] font-extrabold">
              <span className="rounded-lg bg-sky-100 px-2.5 py-1 text-sky-900">رقمية تفاعلية</span>
              <span className="rounded-lg bg-amber-100 px-2.5 py-1 text-amber-900">ورقية</span>
              <span className="rounded-lg bg-emerald-100 px-2.5 py-1 text-emerald-900">PDF</span>
            </div>
          </div>
        </div>

        {/* Bottom Contact Bar */}
        <div className="relative z-10 flex items-center justify-between rounded-2xl bg-slate-900/85 px-4 py-2.5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-white p-1">
              <QRCodeSVG value={waUrl} size={50} level="M" fgColor="#0F172A" bgColor="#FFFFFF" />
            </div>
            <div>
              <p className="text-[11px] font-bold text-emerald-300">
                سجّل اهتمامك بالجزء الثاني واحجز الجزء الأول الآن
              </p>
              <div dir="ltr" className="mt-0.5 flex items-center gap-2 text-white">
                <Phone className="h-4 w-4 text-emerald-400" />
                <MessageCircle className="h-4 w-4 text-emerald-400" />
                <span className="font-en-display text-2xl font-bold tracking-wider">{phone}</span>
              </div>
            </div>
          </div>
          <span className="text-xs font-extrabold text-[#FFE45E]">
            هاتف / واتس أب
          </span>
        </div>
      </div>
    );
  };

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
    >
      <div className="flex max-h-[94vh] w-full max-w-6xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-100 text-rose-600">
              <Megaphone className="h-5 w-5" />
            </span>
            <div>
              <h3 className="text-base font-extrabold text-slate-900">
                استوديو الإعلان الدعائي للكتاب والجزء الثاني
              </h3>
              <p className="text-xs font-medium text-slate-500">
                بوسترات جاهزة للتنزيل بدقة عالية + نص إعلاني جاهز للنسخ والنشر على فيسبوك وواتس أب وإنستجرام.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Mode Switcher Bar: Posters vs Video */}
        <div className="flex items-center justify-center gap-2 border-b border-slate-100 bg-slate-50 px-6 py-2.5">
          <button
            type="button"
            onClick={() => setMediaMode('poster')}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-colors cursor-pointer ${
              mediaMode === 'poster'
                ? 'bg-sky-600 text-white shadow-xs'
                : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
            }`}
          >
            <ImageIcon className="h-4 w-4" />
            <span>بوسترات وصور (PNG)</span>
          </button>
          <button
            type="button"
            onClick={() => setMediaMode('video')}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-colors cursor-pointer ${
              mediaMode === 'video'
                ? 'bg-rose-600 text-white shadow-xs'
                : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
            }`}
          >
            <Film className="h-4 w-4" />
            <span>فيديو دعائي متحرك (ريلز / ستوري)</span>
          </button>
        </div>

        {/* Body */}
        {mediaMode === 'video' ? (
          <div className="flex-1 overflow-y-auto p-5">
            <PromoVideoStudio settings={settings} totalPages={totalPages} />
          </div>
        ) : (
        <div className="grid flex-1 grid-cols-1 gap-6 overflow-y-auto p-6 lg:grid-cols-12">
          {/* Preview Column */}
          <div className="flex flex-col items-center lg:col-span-7">
            <>
                {/* Variant Switcher */}
                <div className="mb-4 flex flex-wrap justify-center gap-2">
                  {[
                    { id: 'square-main', label: 'بوستر رئيسي (1:1)' },
                    { id: 'story-vertical', label: 'ستوري / حالة واتس (9:16)' },
                    { id: 'part2-teaser', label: 'تشويقي الجزء الثاني (1:1)' },
                  ].map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setVariant(t.id as PosterVariant)}
                      className={`rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer ${
                        variant === t.id
                          ? 'border-sky-600 bg-sky-600 text-white'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>

                {/* Scaled Live Preview */}
                <div
                  className="relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-lg"
                  style={{
                    width: Math.round(posterW * previewScale),
                    height: Math.round(posterH * previewScale),
                  }}
                >
                  <div
                    style={{
                      width: posterW,
                      height: posterH,
                      transform: `scale(${previewScale})`,
                      transformOrigin: 'top right',
                    }}
                  >
                    {renderPosterContent()}
                  </div>
                </div>

                {/* Download PNG Action */}
                <div className="mt-4 flex flex-col items-center gap-2">
                  <button
                    type="button"
                    disabled={downloading}
                    onClick={handleDownloadPng}
                    className="flex items-center gap-2 rounded-xl bg-rose-600 px-6 py-2.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-rose-700 disabled:opacity-70 cursor-pointer"
                  >
                    {downloading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>جارٍ تجهيز الصورة...</span>
                      </>
                    ) : (
                      <>
                        <Download className="h-4 w-4" />
                        <span>تنزيل البوستر كصورة عالية الجودة (PNG)</span>
                      </>
                    )}
                  </button>
                  {downloadError && (
                    <p className="text-xs font-semibold text-rose-600">{downloadError}</p>
                  )}
                </div>
              </>
          </div>

          {/* Ready-to-Post Copy Column */}
          <div className="flex flex-col rounded-2xl border border-slate-200 bg-slate-50 p-4 lg:col-span-5">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h4 className="text-sm font-extrabold text-slate-900">نص الإعلان الجاهز للنشر</h4>
              <div className="flex rounded-lg border border-slate-200 bg-white p-0.5 text-[11px] font-bold">
                <button
                  type="button"
                  onClick={() => setCopyTone('egyptian')}
                  className={`rounded-md px-2.5 py-1 cursor-pointer ${
                    copyTone === 'egyptian' ? 'bg-amber-500 text-white' : 'text-slate-600'
                  }`}
                >
                  مصري جذّاب
                </button>
                <button
                  type="button"
                  onClick={() => setCopyTone('formal')}
                  className={`rounded-md px-2.5 py-1 cursor-pointer ${
                    copyTone === 'formal' ? 'bg-sky-600 text-white' : 'text-slate-600'
                  }`}
                >
                  فصحى احترافي
                </button>
              </div>
            </div>

            <textarea
              readOnly
              value={adTexts[copyTone]}
              className="min-h-[340px] flex-1 resize-none rounded-xl border border-slate-200 bg-white p-3.5 text-xs font-semibold leading-relaxed text-slate-800 outline-none"
            />

            <button
              type="button"
              onClick={handleCopyText}
              className={`mt-3 flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold transition-colors cursor-pointer ${
                copied
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-900 text-white hover:bg-slate-800'
              }`}
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4" />
                  <span>تم نسخ النص بنجاح!</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  <span>نسخ نص الإعلان</span>
                </>
              )}
            </button>
          </div>
        </div>
        )}
      </div>

      {/* Off-screen 1:1 unscaled capture container for crisp 2x PNG export */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -left-[9999px] top-0 overflow-hidden"
        style={{ width: posterW, height: posterH }}
      >
        <div ref={captureRef} style={{ width: posterW, height: posterH }}>
          {renderPosterContent()}
        </div>
      </div>
    </div>
  );
};
