import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  Ban,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Globe,
  KeyRound,
  Loader2,
  Plus,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  Trash2,
} from 'lucide-react';
import type { Timestamp } from 'firebase/firestore';
import {
  buildGenericLicensedUrl,
  buildLicensedShareUrl,
  createOwnerLicense,
  deleteOwnerLicense,
  listLicenseDevices,
  listOwnerLicenses,
  resetLicenseDevice,
  setLicenseRevoked,
  type LicenseDeviceRecord,
  type LicenseRecord,
} from '../../utils/licenses';

function formatDate(ts?: Timestamp): string {
  if (!ts || typeof ts.toDate !== 'function') return 'الآن';
  try {
    return ts.toDate().toLocaleString('ar-EG', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

function deviceLabelAr(type: string): string {
  if (type === 'mobile') return 'هاتف';
  if (type === 'tablet') return 'تابلت';
  return 'كمبيوتر';
}

export const LicenseManagerPanel: React.FC = () => {
  const [licenses, setLicenses] = useState<LicenseRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [busyCode, setBusyCode] = useState<string | null>(null);
  const [buyerLabel, setBuyerLabel] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [expandedCode, setExpandedCode] = useState<string | null>(null);
  const [devicesByCode, setDevicesByCode] = useState<Record<string, LicenseDeviceRecord[]>>({});
  const [loadingDevicesFor, setLoadingDevicesFor] = useState<string | null>(null);

  const loadLicenses = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const rows = await listOwnerLicenses();
      setLicenses(rows);
    } catch {
      setErrorMsg('تعذّر تحميل قائمة التراخيص حالياً، حاول التحديث.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadLicenses();
  }, [loadLicenses]);

  const toggleDevicesView = async (code: string) => {
    if (expandedCode === code) {
      setExpandedCode(null);
      return;
    }
    setExpandedCode(code);
    setLoadingDevicesFor(code);
    try {
      const devs = await listLicenseDevices(code);
      setDevicesByCode((prev) => ({ ...prev, [code]: devs }));
    } catch {
      setErrorMsg('تعذّر تحميل قائمة الأجهزة والمتصفحات لهذا الكود.');
    } finally {
      setLoadingDevicesFor(null);
    }
  };

  const copySafe = async (txt: string, key: string) => {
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
    setCopiedKey(key);
    window.setTimeout(() => {
      setCopiedKey((curr) => (curr === key ? null : curr));
    }, 2000);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (creating) return;
    setCreating(true);
    setErrorMsg(null);
    try {
      const created = await createOwnerLicense(buyerLabel);
      setLicenses((prev) => [created, ...prev]);
      setBuyerLabel('');
      const waMsg = `أهلاً بيكم! 🎉\nدي نسختكم الشخصية المحمية من كتاب Little Stars ABC (تعمل على جهاز واحد فقط ولا يمكن مشاركتها):\n\nكود التفعيل الخاص بكم:\n${created.code}\n\nرابط الفتح المباشر:\n${buildLicensedShareUrl(created.code)}\n\n⚠️ بمجرد الفتح لأول مرة سيتم ربط النسخة بهذا الجهاز تلقائياً.`;
      void copySafe(waMsg, `created-${created.code}`);
    } catch {
      setErrorMsg('تعذّر إنشاء الكود الجديد، تأكد من الاتصال بالإنترنت.');
    } finally {
      setCreating(false);
    }
  };

  const handleReset = async (code: string) => {
    setBusyCode(code);
    setErrorMsg(null);
    try {
      await resetLicenseDevice(code);
      setLicenses((prev) =>
        prev.map((row) =>
          row.code === code
            ? {
                ...row,
                status: 'unused',
                boundDeviceId: undefined,
                deviceType: undefined,
                lastBrowser: undefined,
                activatedAt: undefined,
                lastSeenAt: undefined,
                blockedAttempts: 0,
              }
            : row
        )
      );
      setDevicesByCode((prev) => {
        const copy = { ...prev };
        delete copy[code];
        return copy;
      });
    } catch {
      setErrorMsg('تعذّر فك ارتباط الجهاز، حاول مرة أخرى.');
    } finally {
      setBusyCode(null);
    }
  };

  const handleToggleRevoke = async (row: LicenseRecord) => {
    const nextRevoked = row.status !== 'revoked';
    setBusyCode(row.code);
    setErrorMsg(null);
    try {
      await setLicenseRevoked(row.code, nextRevoked);
      setLicenses((prev) =>
        prev.map((item) =>
          item.code === row.code
            ? {
                ...item,
                status: nextRevoked ? 'revoked' : 'unused',
                boundDeviceId: nextRevoked ? item.boundDeviceId : undefined,
                deviceType: nextRevoked ? item.deviceType : undefined,
                lastBrowser: nextRevoked ? item.lastBrowser : undefined,
                blockedAttempts: nextRevoked ? item.blockedAttempts : 0,
              }
            : item
        )
      );
    } catch {
      setErrorMsg('تعذّر تحديث حالة الكود، حاول مرة أخرى.');
    } finally {
      setBusyCode(null);
    }
  };

  const handleDelete = async (code: string) => {
    setBusyCode(code);
    setErrorMsg(null);
    try {
      await deleteOwnerLicense(code);
      setLicenses((prev) => prev.filter((item) => item.code !== code));
    } catch {
      setErrorMsg('تعذّر حذف الكود، حاول مرة أخرى.');
    } finally {
      setBusyCode(null);
    }
  };

  const unusedCount = licenses.filter((l) => l.status === 'unused').length;
  const activeCount = licenses.filter((l) => l.status === 'active').length;
  const sharedWarningCount = licenses.filter((l) => (l.blockedAttempts || 0) > 0).length;

  return (
    <div className="space-y-5">
      {/* Explanation & Generator Card */}
      <section className="rounded-3xl border-2 border-emerald-200 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
              <ShieldCheck className="h-6 w-6" />
            </span>
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
                حماية النسخة الواحدة وكشف تعدد الأجهزة والمتصفحات
              </h2>
              <p className="mt-1 text-xs font-semibold leading-relaxed text-slate-600">
                كل كود يعمل على <strong>جهاز ومتصفح واحد فقط</strong> — وأي محاولة لفتح نفس النسخة من متصفح أو جهاز آخر تُرفض فوراً وتُسجَّل لك هنا بالعدد ونوع الجهاز والمتصفح!
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void copySafe(buildGenericLicensedUrl(), 'generic')}
            className="flex shrink-0 items-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-extrabold text-sky-900 hover:bg-sky-100 cursor-pointer"
          >
            {copiedKey === 'generic' ? (
              <Check className="h-3.5 w-3.5 text-emerald-600" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            <span>
              {copiedKey === 'generic' ? 'تم نسخ الرابط العام!' : 'نسخ رابط بوابة الأكواد'}
            </span>
          </button>
        </div>

        {/* Summary Counters */}
        <div className="mt-4 grid grid-cols-3 gap-2.5 text-center">
          <div className="rounded-2xl bg-sky-50 p-3">
            <p className="font-en-display text-2xl font-bold text-sky-800 tabular-nums">
              {unusedCount}
            </p>
            <p className="text-[11px] font-bold text-sky-700">متاح للتسليم</p>
          </div>
          <div className="rounded-2xl bg-emerald-50 p-3">
            <p className="font-en-display text-2xl font-bold text-emerald-800 tabular-nums">
              {activeCount}
            </p>
            <p className="text-[11px] font-bold text-emerald-700">مفعّل (جهاز واحد)</p>
          </div>
          <div className={`rounded-2xl p-3 ${sharedWarningCount > 0 ? 'bg-amber-100' : 'bg-slate-50'}`}>
            <p className={`font-en-display text-2xl font-bold tabular-nums ${sharedWarningCount > 0 ? 'text-amber-900' : 'text-slate-700'}`}>
              {sharedWarningCount}
            </p>
            <p className={`text-[11px] font-bold ${sharedWarningCount > 0 ? 'text-amber-900' : 'text-slate-500'}`}>
              تنبيه محاولة مشاركة
            </p>
          </div>
        </div>

        {/* Create New License Form */}
        <form onSubmit={handleCreate} className="mt-4 flex flex-col gap-2.5 sm:flex-row">
          <input
            type="text"
            maxLength={80}
            value={buyerLabel}
            onChange={(e) => setBuyerLabel(e.target.value)}
            placeholder="اسم الطالب أو رقم الطلب (اختياري، مثل: طالب أحمد - طلب 12)"
            className="flex-1 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs font-bold text-slate-900 outline-none focus:border-emerald-500 focus:bg-white"
          />
          <button
            type="submit"
            disabled={creating}
            className="flex shrink-0 items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-5 py-3 text-xs font-extrabold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-60 cursor-pointer"
          >
            {creating ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Plus className="h-4 w-4" />
            )}
            <span>إنشاء نسخة شخصية جديدة</span>
          </button>
        </form>

        {copiedKey?.startsWith('created-') && (
          <p className="mt-2.5 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-extrabold text-emerald-800">
            تم إنشاء الكود ونسخ رسالة الواتس أب الجاهزة برابط النسخة الشخصية! الصقها مباشرة للمشتري.
          </p>
        )}

        {errorMsg && (
          <p className="mt-2.5 rounded-xl bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700">
            {errorMsg}
          </p>
        )}
      </section>

      {/* Issued Licenses List */}
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 text-base font-extrabold text-slate-900">
            <KeyRound className="h-4 w-4 text-sky-600" />
            <span>قائمة الأكواد والأجهزة ({licenses.length})</span>
          </h3>
          <button
            type="button"
            disabled={loading}
            onClick={() => void loadLicenses()}
            className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>تحديث</span>
          </button>
        </div>

        {licenses.length === 0 ? (
          <p className="rounded-2xl bg-slate-50 py-10 text-center text-xs font-bold text-slate-400">
            لم تُصدر أي نسخ شخصية بعد — اكتب اسم الطالب بالأعلى واضغط «إنشاء نسخة شخصية جديدة».
          </p>
        ) : (
          <div className="space-y-3">
            {licenses.map((row) => {
              const isBusy = busyCode === row.code;
              const isExpanded = expandedCode === row.code;
              const devs = devicesByCode[row.code] || [];
              const blockedCount = row.blockedAttempts || 0;
              const personalUrl = buildLicensedShareUrl(row.code);
              const waMessage = `أهلاً بيكم! 🎉\nدي نسختكم الشخصية المحمية من كتاب Little Stars ABC (مربوطة بجهاز واحد فقط ولا يمكن مشاركتها):\n\nكود التفعيل الخاص بكم:\n${row.code}\n\nرابط الفتح المباشر:\n${personalUrl}\n\n⚠️ بمجرد الفتح لأول مرة سيتم ربط النسخة بهذا الجهاز تلقائياً.`;

              return (
                <div
                  key={row.code}
                  className={`rounded-2xl border p-3.5 ${
                    blockedCount > 0
                      ? 'border-amber-300 bg-amber-50/40'
                      : 'border-slate-200 bg-slate-50/70'
                  }`}
                >
                  <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          dir="ltr"
                          className="rounded-lg bg-slate-900 px-2.5 py-1 font-en-display text-xs font-bold tracking-wider text-yellow-300"
                        >
                          {row.code}
                        </span>

                        {row.status === 'unused' && (
                          <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-[10.5px] font-extrabold text-sky-800">
                            متاح لم يُستخدم بعد
                          </span>
                        )}
                        {row.status === 'active' && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10.5px] font-extrabold text-emerald-800">
                            <Smartphone className="h-3 w-3" />
                            <span>
                              مفعّل ({deviceLabelAr(row.deviceType || 'desktop')}
                              {row.lastBrowser ? ` · ${row.lastBrowser}` : ''})
                            </span>
                          </span>
                        )}
                        {row.status === 'revoked' && (
                          <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-[10.5px] font-extrabold text-rose-800">
                            موقوف
                          </span>
                        )}

                        {blockedCount > 0 && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-rose-600 px-2.5 py-0.5 text-[10.5px] font-extrabold text-white">
                            <AlertTriangle className="h-3 w-3" />
                            <span>{blockedCount} محاولة مرفوضة من جهاز/متصفح آخر!</span>
                          </span>
                        )}
                      </div>

                      <p className="text-xs font-bold text-slate-700">
                        {row.buyerLabel ? row.buyerLabel : 'بدون اسم مخصّص'}
                        <span className="mx-1.5 text-slate-300">·</span>
                        <span className="text-[11px] font-semibold text-slate-400">
                          أُنشئ: {formatDate(row.createdAt)}
                          {row.lastSeenAt
                            ? ` · آخر فتح: ${formatDate(row.lastSeenAt)}`
                            : row.activatedAt
                              ? ` · فُعّل: ${formatDate(row.activatedAt)}`
                              : ''}
                        </span>
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {row.status !== 'unused' && (
                        <button
                          type="button"
                          onClick={() => void toggleDevicesView(row.code)}
                          className="flex items-center gap-1 rounded-xl border border-sky-200 bg-sky-50 px-2.5 py-1.5 text-[11px] font-extrabold text-sky-900 hover:bg-sky-100 cursor-pointer"
                        >
                          <Globe className="h-3.5 w-3.5" />
                          <span>الأجهزة والمتصفحات</span>
                          {isExpanded ? (
                            <ChevronUp className="h-3.5 w-3.5" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5" />
                          )}
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => void copySafe(waMessage, `wa-${row.code}`)}
                        className="flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-[11px] font-extrabold text-white hover:bg-emerald-700 cursor-pointer"
                      >
                        {copiedKey === `wa-${row.code}` ? (
                          <Check className="h-3.5 w-3.5" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                        <span>
                          {copiedKey === `wa-${row.code}` ? 'تم نسخ الرسالة!' : 'واتس أب'}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => void copySafe(personalUrl, `url-${row.code}`)}
                        className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
                      >
                        {copiedKey === `url-${row.code}` ? (
                          <Check className="h-3.5 w-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                        <span>{copiedKey === `url-${row.code}` ? 'تم!' : 'الرابط'}</span>
                      </button>

                      {row.status === 'active' && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleReset(row.code)}
                          className="flex items-center gap-1 rounded-xl border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-[11px] font-extrabold text-amber-900 hover:bg-amber-100 disabled:opacity-50 cursor-pointer"
                          title="فك الارتباط لنقل النسخة لجهاز جديد"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          <span>فك الارتباط</span>
                        </button>
                      )}

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleToggleRevoke(row)}
                        className={`flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-extrabold disabled:opacity-50 cursor-pointer ${
                          row.status === 'revoked'
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                            : 'border-rose-200 bg-rose-50 text-rose-800 hover:bg-rose-100'
                        }`}
                      >
                        <Ban className="h-3.5 w-3.5" />
                        <span>{row.status === 'revoked' ? 'تفعيل' : 'إيقاف'}</span>
                      </button>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleDelete(row.code)}
                        className="rounded-xl border border-slate-200 bg-white p-1.5 text-slate-400 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50 cursor-pointer"
                        aria-label="حذف الكود"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Expanded Multi-Browser / Multi-Device Audit List */}
                  {isExpanded && (
                    <div className="mt-3 rounded-2xl border border-slate-200 bg-white p-3">
                      {loadingDevicesFor === row.code ? (
                        <div className="flex items-center justify-center gap-2 py-4 text-xs font-bold text-slate-500">
                          <Loader2 className="h-4 w-4 animate-spin text-sky-600" />
                          <span>جارٍ تحميل الأجهزة والمتصفحات...</span>
                        </div>
                      ) : devs.length === 0 ? (
                        <p className="py-3 text-center text-xs font-bold text-slate-400">
                          لا توجد سجلات أجهزة تفصيلية بعد لهذا الكود.
                        </p>
                      ) : (
                        <div className="space-y-2">
                          <p className="text-[11px] font-extrabold text-slate-600">
                            إجمالي المتصفحات/الأجهزة التي حاولت فتح هذه النسخة:{' '}
                            <span className="text-slate-900 tabular-nums">{devs.length}</span>
                          </p>
                          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                            {devs.map((d) => (
                              <div
                                key={d.deviceId}
                                className={`flex items-center justify-between rounded-xl border p-2.5 text-xs ${
                                  d.status === 'primary'
                                    ? 'border-emerald-200 bg-emerald-50/70'
                                    : 'border-rose-200 bg-rose-50/70'
                                }`}
                              >
                                <div className="space-y-0.5">
                                  <p className="font-extrabold text-slate-900">
                                    {deviceLabelAr(d.deviceType)} · {d.browserName}
                                  </p>
                                  <p className="text-[10.5px] font-semibold text-slate-500">
                                    مرات الفتح/المحاولة: {d.openCount} · {formatDate(d.lastSeenAt)}
                                  </p>
                                </div>
                                <span
                                  className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                                    d.status === 'primary'
                                      ? 'bg-emerald-600 text-white'
                                      : 'bg-rose-600 text-white'
                                  }`}
                                >
                                  {d.status === 'primary' ? 'الجهاز المصرّح' : 'مرفوض (مشاركة)'}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
