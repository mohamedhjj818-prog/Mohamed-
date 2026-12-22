import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { MessageCircle } from 'lucide-react';

export const YOUTUBE_URL = 'https://youtube.com/@maielshabouryacademy?si=FuLSPr79WdoU6Cbv';
export const FACEBOOK_URL = 'https://www.facebook.com/share/151pB1BufEn/';

export function buildWhatsAppUrl(rawPhone: string): string {
  const digits = (rawPhone || '01022504397').replace(/\D/g, '');
  if (!digits) return 'https://wa.me/201022504397';
  if (digits.startsWith('20')) return `https://wa.me/${digits}`;
  if (digits.startsWith('0')) return `https://wa.me/20${digits.slice(1)}`;
  return `https://wa.me/20${digits}`;
}

interface QrItem {
  id: 'youtube' | 'facebook' | 'whatsapp';
  title: string;
  subtitle: string;
  url: string;
  accent: string;
  softBg: string;
  border: string;
}

function getQrItems(phone: string): QrItem[] {
  const cleanPhone = phone.trim() || '01022504397';
  return [
    {
      id: 'youtube',
      title: 'قناة اليوتيوب',
      subtitle: 'Ms. Mai Academy',
      url: YOUTUBE_URL,
      accent: '#DC2626',
      softBg: '#FEF2F2',
      border: '#FECACA',
    },
    {
      id: 'facebook',
      title: 'صفحة الفيسبوك',
      subtitle: 'تابعنا للشروحات',
      url: FACEBOOK_URL,
      accent: '#1D4ED8',
      softBg: '#EFF6FF',
      border: '#BFDBFE',
    },
    {
      id: 'whatsapp',
      title: 'واتس أب مباشر',
      subtitle: cleanPhone,
      url: buildWhatsAppUrl(cleanPhone),
      accent: '#059669',
      softBg: '#ECFDF5',
      border: '#A7F3D0',
    },
  ];
}

const BrandMiniIcon: React.FC<{ id: QrItem['id']; color: string }> = ({ id, color }) => {
  if (id === 'youtube') {
    return (
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0" fill={color} aria-hidden="true">
        <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2C0 8.1 0 12 0 12s0 3.9.5 5.8a3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1c.5-1.9.5-5.8.5-5.8s0-3.9-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z" />
      </svg>
    );
  }
  if (id === 'facebook') {
    return (
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0" fill={color} aria-hidden="true">
        <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.9h2.54V9.85c0-2.52 1.49-3.91 3.77-3.91 1.09 0 2.24.2 2.24.2v2.47h-1.26c-1.24 0-1.63.78-1.63 1.57v1.89h2.78l-.44 2.9h-2.34V22c4.78-.76 8.44-4.92 8.44-9.94Z" />
      </svg>
    );
  }
  return <MessageCircle className="h-3.5 w-3.5 shrink-0" style={{ color }} />;
};

/**
 * Vertical stacked column of 3 scannable vector QR codes (YouTube, Facebook, WhatsApp).
 * Ideal for placing inside the Parent & Teacher Guide side-by-side with study info.
 */
export const SocialQrStack: React.FC<{ phone: string; size?: number }> = ({
  phone,
  size = 76,
}) => {
  const items = getQrItems(phone);
  return (
    <div className="flex h-full flex-col justify-between gap-2" dir="rtl">
      {items.map((item) => (
        <a
          key={item.id}
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between gap-2 rounded-2xl border px-2.5 py-2 transition-transform hover:scale-[1.02] hover:shadow-xs cursor-pointer"
          style={{ backgroundColor: item.softBg, borderColor: item.border }}
          aria-label={`${item.title} - فتح الرابط مباشرة`}
        >
          <div className="min-w-0 flex-1 text-right">
            <div className="flex items-center gap-1">
              <BrandMiniIcon id={item.id} color={item.accent} />
              <p
                className="truncate text-[11px] font-extrabold leading-tight"
                style={{ color: item.accent }}
              >
                {item.title}
              </p>
            </div>
            <p
              dir="ltr"
              className="mt-1 truncate text-right font-en-display text-[10px] font-bold text-slate-700"
            >
              {item.subtitle}
            </p>
            <p className="mt-0.5 text-[9px] font-bold text-slate-500">اضغط أو امسح الكود</p>
          </div>
          <div className="shrink-0 rounded-lg border border-slate-200 bg-white p-1 shadow-2xs">
            <QRCodeSVG
              value={item.url}
              size={size}
              level="M"
              includeMargin={false}
              bgColor="#FFFFFF"
              fgColor="#0F172A"
            />
          </div>
        </a>
      ))}
    </div>
  );
};

/**
 * Compact 3-column horizontal strip of clickable & scannable vector QR codes for the Egyptian Guide page.
 */
export const SocialQrRow: React.FC<{ phone: string; size?: number }> = ({
  phone,
  size = 66,
}) => {
  const items = getQrItems(phone);
  return (
    <div className="grid grid-cols-3 gap-2" dir="rtl">
      {items.map((item) => (
        <a
          key={item.id}
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between gap-2 rounded-2xl border px-2.5 py-1.5 transition-transform hover:scale-[1.02] hover:shadow-xs cursor-pointer"
          style={{ backgroundColor: item.softBg, borderColor: item.border }}
          aria-label={`${item.title} - فتح الرابط مباشرة`}
        >
          <div className="min-w-0 text-right">
            <div className="flex items-center gap-1">
              <BrandMiniIcon id={item.id} color={item.accent} />
              <p
                className="truncate text-[10.5px] font-extrabold leading-tight"
                style={{ color: item.accent }}
              >
                {item.title}
              </p>
            </div>
            <p
              dir="ltr"
              className="mt-0.5 truncate text-right font-en-display text-[9.5px] font-bold text-slate-700"
            >
              {item.subtitle}
            </p>
          </div>
          <div className="shrink-0 rounded-lg border border-slate-200 bg-white p-1 shadow-2xs">
            <QRCodeSVG
              value={item.url}
              size={size}
              level="M"
              includeMargin={false}
              bgColor="#FFFFFF"
              fgColor="#0F172A"
            />
          </div>
        </a>
      ))}
    </div>
  );
};

/**
 * Direct clickable Support & Community buttons (WhatsApp, Facebook, YouTube).
 */
export const SupportLinksRow: React.FC<{
  phone: string;
  compact?: boolean;
  includeYouTube?: boolean;
}> = ({ phone, compact = false, includeYouTube = true }) => {
  const waUrl = buildWhatsAppUrl(phone);
  const items = [
    {
      id: 'whatsapp' as const,
      label: compact ? 'واتس أب' : 'دعم واتس أب مباشر',
      url: waUrl,
      className: 'bg-emerald-600 text-white hover:bg-emerald-700 border-emerald-600',
      iconColor: '#FFFFFF',
    },
    {
      id: 'facebook' as const,
      label: compact ? 'فيسبوك' : 'صفحة الفيسبوك',
      url: FACEBOOK_URL,
      className: 'bg-[#1877F2] text-white hover:bg-[#166FE5] border-[#1877F2]',
      iconColor: '#FFFFFF',
    },
    ...(includeYouTube
      ? [
          {
            id: 'youtube' as const,
            label: compact ? 'يوتيوب' : 'قناة اليوتيوب',
            url: YOUTUBE_URL,
            className: 'bg-red-600 text-white hover:bg-red-700 border-red-600',
            iconColor: '#FFFFFF',
          },
        ]
      : []),
  ];

  return (
    <div className="flex flex-wrap items-center justify-center gap-2" dir="rtl">
      {items.map((item) => (
        <a
          key={item.id}
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          className={`inline-flex items-center gap-1.5 rounded-xl border font-extrabold shadow-xs transition-transform hover:scale-[1.03] active:scale-95 cursor-pointer ${
            compact ? 'px-2.5 py-1 text-[11px]' : 'px-3.5 py-2 text-xs'
          } ${item.className}`}
        >
          <BrandMiniIcon id={item.id} color={item.iconColor} />
          <span>{item.label}</span>
        </a>
      ))}
    </div>
  );
};
