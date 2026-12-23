import React, { useEffect, useState } from 'react';
import {
  Maximize2,
  Minimize2,
  MonitorDown,
  Share,
  Smartphone,
  WifiOff,
  X,
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, isOnline, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Safari iOS fallback: show Add to Home Screen instructions for fullscreen
      setShowGuide(true);
    }
  };

  return (
    <>
      <div className="flex shrink-0 items-center gap-1 whitespace-nowrap">
        {/* Instant Fullscreen Button */}
        <button
          type="button"
          onClick={() => void toggleFullscreen()}
          className="flex shrink-0 items-center gap-1 rounded-xl border border-slate-200 bg-white px-2 py-1.5 text-[11px] font-extrabold text-slate-700 hover:bg-slate-50 cursor-pointer"
          title={isFullscreen ? 'إنهاء ملء الشاشة' : 'فتح بشاشة كاملة'}
          aria-label={isFullscreen ? 'إنهاء ملء الشاشة' : 'فتح بشاشة كاملة'}
        >
          {isFullscreen ? (
            <Minimize2 className="h-3.5 w-3.5 text-sky-600" />
          ) : (
            <Maximize2 className="h-3.5 w-3.5 text-sky-600" />
          )}
        </button>

        {/* Add to Home Screen / Desktop Install Button (hidden once already installed) */}
        {!isInstalled && (
          <button
            type="button"
            onClick={() => {
              if (isInstallable) {
                void install();
              } else {
                setShowGuide(true);
              }
            }}
            className="flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-xl border border-indigo-400/50 bg-gradient-to-l from-sky-600 to-indigo-600 px-3 py-1.5 text-[11px] font-extrabold text-white shadow-sm transition-all hover:from-sky-700 hover:to-indigo-700 active:scale-95 cursor-pointer"
            title="تثبيت التطبيق على سطح المكتب أو شاشة الهاتف (شاشة كاملة)"
            aria-label="تثبيت على سطح المكتب"
          >
            <MonitorDown className="h-3.5 w-3.5 shrink-0" />
            <span className="sm:hidden">تثبيت التطبيق</span>
            <span className="hidden sm:inline">تثبيت على سطح المكتب</span>
          </button>
        )}
      </div>

      {/* Offline Toast */}
      {!isOnline && (
        <div
          dir="rtl"
          className="fixed bottom-4 right-4 z-50 flex items-center gap-2 rounded-2xl bg-amber-500 px-3.5 py-2 text-xs font-extrabold text-white shadow-lg"
        >
          <WifiOff className="h-4 w-4" />
          <span>وضع عدم الاتصال — تم تحميل الصفحات المحفوظة</span>
        </div>
      )}

      {/* Guided Install Modal (iOS Safari / Desktop manual fallback) */}
      {showGuide && (
        <div
          dir="rtl"
          onClick={() => setShowGuide(false)}
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-100 text-sky-700">
                  <Smartphone className="h-5 w-5" />
                </span>
                <h3 className="text-base font-extrabold text-slate-900">
                  تثبيت التطبيق على سطح المكتب أو الهاتف
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 cursor-pointer"
                aria-label="إغلاق"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {isIOS ? (
              <ol className="mt-4 space-y-2.5 rounded-2xl bg-sky-50 p-4 text-xs font-bold leading-relaxed text-slate-800">
                <li className="flex items-start gap-2">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sky-600 text-[10px] text-white">1</span>
                  <span>
                    اضغط زر <strong>المشاركة</strong> <Share className="inline h-3.5 w-3.5 text-sky-700" /> أسفل متصفح Safari.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sky-600 text-[10px] text-white">2</span>
                  <span>اختر <strong>إضافة إلى الشاشة الرئيسية (Add to Home Screen)</strong>.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sky-600 text-[10px] text-white">3</span>
                  <span>سيفتح الكتاب من أيقونته في شاشة كاملة كأي تطبيق!</span>
                </li>
              </ol>
            ) : (
              <ol className="mt-4 space-y-2.5 rounded-2xl bg-sky-50 p-4 text-xs font-bold leading-relaxed text-slate-800">
                <li className="flex items-start gap-2">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sky-600 text-[10px] text-white">1</span>
                  <span>افتح قائمة المتصفح (⋮ أعلى اليمين أو اليسار).</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sky-600 text-[10px] text-white">2</span>
                  <span>اختر <strong>تثبيت التطبيق</strong> أو <strong>إضافة إلى الشاشة الرئيسية / سطح المكتب</strong>.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sky-600 text-[10px] text-white">3</span>
                  <span>بعد التثبيت سيظهر بأيقونته الخاصة ويفتح في شاشة كاملة بسرعة عالية!</span>
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-4 w-full rounded-2xl bg-slate-900 py-2.5 text-xs font-extrabold text-white hover:bg-slate-800 cursor-pointer"
            >
              فهمت، شكراً
            </button>
          </div>
        </div>
      )}
    </>
  );
};
