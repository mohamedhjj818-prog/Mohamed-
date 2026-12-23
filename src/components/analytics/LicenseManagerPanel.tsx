import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Ban,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  Globe,
  History,
  KeyRound,
  Loader2,
  Monitor,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Tablet,
  Trash2,
} from 'lucide-react';
import type { Timestamp } from 'firebase/firestore';
import {
  buildGenericLicensedUrl,
  buildLicensedShareUrl,
  createOwnerLicense,
  deleteOwnerLicense,
  listLicenseDevices,
  listLicenseEvents,
  listOwnerLicenses,
  resetLicenseDevice,
  setLicenseRevoked,
  subscribeOwnerLicenses,
  type LicenseDeviceRecord,
  type LicenseEventAction,
  type LicenseEventRecord,
  type LicenseRecord,
} from '../../utils/licenses';

type FilterMode = 'all' | 'alerts' | 'active' | 'unused' | 'revoked';
type DrawerTab = 'devices' | 'events';

function formatDateExact(ts?: Timestamp, includeSeconds = false): string {
  if (!ts || typeof ts.toDate !== 'function') return 'الآن';
  try {
    return ts.toDate().toLocaleString('ar-EG', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      ...(includeSeconds ? { second: '2-digit' } : {}),
    });
  } catch {
    return '';
  }
}

function deviceLabelAr(type?: string): string {
  if (type === 'mobile') return 'هاتف';
  if (type === 'tablet') return 'تابلت';
  return 'كمبيوتر';
}

function DeviceIcon({ type, className = 'h-3.5 w-3.5' }: { type?: string; className?: string }) {
  if (type === 'mobile') return <Smartphone className={className} />;
  if (type === 'tablet') return <Tablet className={className} />;
  return <Monitor className={className} />;
}

function eventMetaAr(action: LicenseEventAction): { label: string; cls: string } {
  switch (action) {
    case 'activated':
      return { label: 'تفعيل أول وربط الجهاز', cls: 'bg-emerald-600 text-white' };
    case 'opened':
      return { label: 'فتح مصرّح به', cls: 'bg-sky-100 text-sky-900' };
    case 'blocked_device':
      return { label: 'رفض: جهاز/متصفح آخر', cls: 'bg-rose-600 text-white' };
    case 'blocked_revoked':
      return { label: 'رفض: كود موقوف', cls: 'bg-amber-600 text-white' };
    case 'admin_reset':
      return { label: 'فك ارتباط (المالك)', cls: 'bg-slate-800 text-yellow-300' };
    case 'admin_revoked':
      return { label: 'إيقاف الكود (المالك)', cls: 'bg-rose-100 text-rose-800' };
    case 'admin_restored':
      return { label: 'إعادة تفعيل (المالك)', cls: 'bg-emerald-100 text-emerald-800' };
  }
}

function csvCell(val: string | number | undefined): string {
  const s = String(val ?? '').replace(/"/g, '""');
  return `"${s}"`;
}

export const LicenseManagerPanel: React.FC = () => {
  const [licenses, setLicenses] = useState<LicenseRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [liveConnected, setLiveConnected] = useState(false);
  const [creating, setCreating] = useState(false);
  const [busyCode, setBusyCode] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] = useState<{
    code: string;
    type: 'reset' | 'delete';
  } | null>(null);

  const [buyerLabel, setBuyerLabel] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<FilterMode>('all');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [expandedCode, setExpandedCode] = useState<string | null>(null);
  const [drawerTab, setDrawerTab] = useState<DrawerTab>('devices');
  const [devicesByCode, setDevicesByCode] = useState<Record<string, LicenseDeviceRecord[]>>({});
  const [eventsByCode, setEventsByCode] = useState<Record<string, LicenseEventRecord[]>>({});
  const [loadingDetailFor, setLoadingDetailFor] = useState<string | null>(null);

  // Real-time live subscription (bounded limit(200) in licenses.ts)
  useEffect(() => {
    setLoading(true);
    const unsub = subscribeOwnerLicenses(
      (rows) => {
        setLicenses(rows);
        setLoading(false);
        setLiveConnected(true);
        setErrorMsg(null);
      },
      () => {
        setLiveConnected(false);
        setLoading(false);
        setErrorMsg('تعذّر الاتصال بالتحديث المباشر للتراخيص — اضغط زر التحديث للمحاولة.');
      }
    );
    return () => unsub();
  }, []);

  const refreshManual = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const rows = await listOwnerLicenses();
      setLicenses(rows);
      if (expandedCode) {
        const [devs, evs] = await Promise.all([
          listLicenseDevices(expandedCode),
          listLicenseEvents(expandedCode),
        ]);
        setDevicesByCode((prev) => ({ ...prev, [expandedCode]: devs }));
        setEventsByCode((prev) => ({ ...prev, [expandedCode]: evs }));
      }
    } catch {
      setErrorMsg('تعذّر تحديث البيانات حالياً، حاول مرة أخرى.');
    } finally {
      setLoading(false);
    }
  }, [expandedCode]);

  const loadDetailsForCode = useCallback(async (code: string) => {
    setLoadingDetailFor(code);
    try {
      const [devs, evs] = await Promise.all([
        listLicenseDevices(code),
        listLicenseEvents(code),
      ]);
      setDevicesByCode((prev) => ({ ...prev, [code]: devs }));
      setEventsByCode((prev) => ({ ...prev, [code]: evs }));
    } catch {
      setErrorMsg('تعذّر تحميل سجل الأجهزة والأحداث لهذا الكود.');
    } finally {
      setLoadingDetailFor(null);
    }
  }, []);

  const toggleDetailsView = async (code: string, preferredTab: DrawerTab = 'devices') => {
    if (expandedCode === code && drawerTab === preferredTab) {
      setExpandedCode(null);
      return;
    }
    setExpandedCode(code);
    setDrawerTab(preferredTab);
    await loadDetailsForCode(code);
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
      setBuyerLabel('');
      const waMsg = `أهلاً بيكم! 🎉\nدي نسختكم الشخصية المحمية من كتاب Little Stars ABC (تعمل على جهاز واحد فقط ولا يمكن مشاركتها):\n\nكود التفعيل الخاص بكم:\n${created.code}\n\nرابط الفتح المباشر:\n${buildLicensedShareUrl(created.code)}\n\n⚠️ مهمة جداً: افتح الرابط في متصفح Chrome أو Safari الأساسي (وليس من داخل واتس أب/فيسبوك)، وبمجرد الفتح لأول مرة سيتم ربط النسخة بهذا الجهاز تلقائياً.`;
      void copySafe(waMsg, `created-${created.code}`);
    } catch {
      setErrorMsg('تعذّر إنشاء الكود الجديد، تأكد من الاتصال بالإنترنت.');
    } finally {
      setCreating(false);
    }
  };

  const handleReset = async (code: string) => {
    setBusyCode(code);
    setConfirmAction(null);
    setErrorMsg(null);
    try {
      await resetLicenseDevice(code);
      setDevicesByCode((prev) => {
        const next = { ...prev };
        delete next[code];
        return next;
      });
      if (expandedCode === code) {
        await loadDetailsForCode(code);
      }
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
      if (!nextRevoked) {
        setDevicesByCode((prev) => {
          const next = { ...prev };
          delete next[row.code];
          return next;
        });
      }
      if (expandedCode === row.code) {
        await loadDetailsForCode(row.code);
      }
    } catch {
      setErrorMsg('تعذّر تحديث حالة الكود، حاول مرة أخرى.');
    } finally {
      setBusyCode(null);
    }
  };

  const handleDelete = async (code: string) => {
    setBusyCode(code);
    setConfirmAction(null);
    setErrorMsg(null);
    try {
      await deleteOwnerLicense(code);
      if (expandedCode === code) setExpandedCode(null);
    } catch {
      setErrorMsg('تعذّر حذف الكود، حاول مرة أخرى.');
    } finally {
      setBusyCode(null);
    }
  };

  const handleExportCsv = () => {
    const header = [
      'الكود',
      'الحالة',
      'اسم الطالب/الطلب',
      'نوع الجهاز',
      'النظام',
      'المتصفح',
      'وضع العرض',
      'مرات الفتح المصرح',
      'أجهزة/متصفحات مرفوضة فريدة',
      'إجمالي محاولات الرفض',
      'محاولات بعد الإيقاف',
      'آخر رفض (نظام/متصفح)',
      'تاريخ الإنشاء',
      'آخر فتح',
    ];
    const lines = [header.map(csvCell).join(',')];
    licenses.forEach((row) => {
      const statusAr =
        row.status === 'active' ? 'مفعّل' : row.status === 'revoked' ? 'موقوف' : 'متاح';
      const lastBlk = row.lastBlockedBrowser
        ? `${row.lastBlockedOs || ''} ${row.lastBlockedBrowser}`.trim()
        : '';
      lines.push(
        [
          row.code,
          statusAr,
          row.buyerLabel || '',
          row.deviceType ? deviceLabelAr(row.deviceType) : '',
          row.primaryOs || '',
          row.lastBrowser || '',
          row.primaryDisplayMode === 'standalone' ? 'تطبيق مثبت PWA' : row.primaryDisplayMode ? 'متصفح' : '',
          row.totalOpens || 0,
          row.uniqueBlockedDevices || 0,
          row.blockedAttempts || 0,
          row.revokedAttempts || 0,
          lastBlk,
          row.createdAt ? formatDateExact(row.createdAt) : '',
          row.lastSeenAt ? formatDateExact(row.lastSeenAt) : '',
        ]
          .map(csvCell)
          .join(',')
      );
    });
    const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `little-stars-licenses-audit.csv`;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const summary = useMemo(() => {
    const unusedCount = licenses.filter((l) => l.status === 'unused').length;
    const activeCount = licenses.filter((l) => l.status === 'active').length;
    const totalUniqueBlocked = licenses.reduce(
      (acc, l) => acc + (l.uniqueBlockedDevices || 0),
      0
    );
    const totalBlockedAttempts = licenses.reduce((acc, l) => acc + (l.blockedAttempts || 0), 0);
    const totalRevokedAttempts = licenses.reduce((acc, l) => acc + (l.revokedAttempts || 0), 0);
    const alertCodesCount = licenses.filter(
      (l) => (l.blockedAttempts || 0) > 0 || (l.revokedAttempts || 0) > 0
    ).length;
    return {
      unusedCount,
      activeCount,
      totalUniqueBlocked,
      totalBlockedAttempts,
      totalRevokedAttempts,
      alertCodesCount,
    };
  }, [licenses]);

  const filteredLicenses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return licenses.filter((row) => {
      if (filterMode === 'alerts' && !(row.blockedAttempts || 0) && !(row.revokedAttempts || 0)) {
        return false;
      }
      if (filterMode === 'active' && row.status !== 'active') return false;
      if (filterMode === 'unused' && row.status !== 'unused') return false;
      if (filterMode === 'revoked' && row.status !== 'revoked') return false;
      if (!q) return true;
      const haystack = [
        row.code,
        row.buyerLabel || '',
        row.primaryOs || '',
        row.lastBrowser || '',
        row.lastBlockedBrowser || '',
        row.lastBlockedOs || '',
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [licenses, filterMode, searchQuery]);

  return (
    <div className="space-y-5">
      {/* Header & Generator Card */}
      <section className="rounded-3xl border-2 border-emerald-200 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
              <ShieldCheck className="h-6 w-6" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
                  مركز حماية النسخ والتدقيق الدقيق للأجهزة
                </h2>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10.5px] font-extrabold ${
                    liveConnected
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  <Activity className="h-3 w-3" />
                  <span>{liveConnected ? 'تحديث لحظي مباشر' : 'جارٍ الاتصال...'}</span>
                </span>
              </div>
              <p className="mt-1 text-xs font-semibold leading-relaxed text-slate-600">
                يفرّق تلقائياً بين <strong>الأجهزة المختلفة فعلياً</strong> وبين <strong>نفس الجهاز في متصفح/تطبيق آخر (مثل واتس أب وChrome)</strong> مع منع التكرار الوهمي وتسجيل كل محاولة رفض أو إيقاف بالثانية.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={licenses.length === 0}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-extrabold text-slate-700 hover:bg-slate-100 disabled:opacity-50 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>تصدير Excel</span>
            </button>
            <button
              type="button"
              onClick={() => void copySafe(buildGenericLicensedUrl(), 'generic')}
              className="flex items-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-extrabold text-sky-900 hover:bg-sky-100 cursor-pointer"
            >
              {copiedKey === 'generic' ? (
                <Check className="h-3.5 w-3.5 text-emerald-600" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>{copiedKey === 'generic' ? 'تم النسخ!' : 'رابط بوابة الأكواد'}</span>
            </button>
          </div>
        </div>

        {/* 5 Accurate KPI Summary Cards */}
        <div className="mt-4 grid grid-cols-2 gap-2.5 text-center sm:grid-cols-3 lg:grid-cols-5">
          <div className="rounded-2xl bg-sky-50 p-3">
            <p className="font-en-display text-2xl font-bold text-sky-800 tabular-nums">
              {summary.unusedCount}
            </p>
            <p className="text-[10.5px] font-bold text-sky-700">متاح للتسليم</p>
          </div>
          <div className="rounded-2xl bg-emerald-50 p-3">
            <p className="font-en-display text-2xl font-bold text-emerald-800 tabular-nums">
              {summary.activeCount}
            </p>
            <p className="text-[10.5px] font-bold text-emerald-700">مفعّل (جهاز واحد)</p>
          </div>
          <div
            className={`rounded-2xl p-3 ${
              summary.totalUniqueBlocked > 0 ? 'bg-rose-100' : 'bg-slate-50'
            }`}
          >
            <p
              className={`font-en-display text-2xl font-bold tabular-nums ${
                summary.totalUniqueBlocked > 0 ? 'text-rose-800' : 'text-slate-700'
              }`}
            >
              {summary.totalUniqueBlocked}
            </p>
            <p
              className={`text-[10.5px] font-bold ${
                summary.totalUniqueBlocked > 0 ? 'text-rose-900' : 'text-slate-500'
              }`}
            >
              أجهزة/متصفحات مرفوضة فريدة
            </p>
          </div>
          <div
            className={`rounded-2xl p-3 ${
              summary.totalBlockedAttempts > 0 ? 'bg-amber-100' : 'bg-slate-50'
            }`}
          >
            <p
              className={`font-en-display text-2xl font-bold tabular-nums ${
                summary.totalBlockedAttempts > 0 ? 'text-amber-900' : 'text-slate-700'
              }`}
            >
              {summary.totalBlockedAttempts}
            </p>
            <p
              className={`text-[10.5px] font-bold ${
                summary.totalBlockedAttempts > 0 ? 'text-amber-900' : 'text-slate-500'
              }`}
            >
              إجمالي محاولات الرفض
            </p>
          </div>
          <div
            className={`col-span-2 rounded-2xl p-3 sm:col-span-1 ${
              summary.totalRevokedAttempts > 0 ? 'bg-orange-100' : 'bg-slate-50'
            }`}
          >
            <p
              className={`font-en-display text-2xl font-bold tabular-nums ${
                summary.totalRevokedAttempts > 0 ? 'text-orange-900' : 'text-slate-700'
              }`}
            >
              {summary.totalRevokedAttempts}
            </p>
            <p
              className={`text-[10.5px] font-bold ${
                summary.totalRevokedAttempts > 0 ? 'text-orange-900' : 'text-slate-500'
              }`}
            >
              محاولات على أكواد موقوفة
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
            {creating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            <span>إنشاء نسخة شخصية جديدة</span>
          </button>
        </form>

        {copiedKey?.startsWith('created-') && (
          <p className="mt-2.5 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-extrabold text-emerald-800">
            تم إنشاء الكود ونسخ رسالة الواتس أب الجاهزة مع تنبيه فتح الرابط في Chrome / Safari!
          </p>
        )}

        {errorMsg && (
          <p className="mt-2.5 rounded-xl bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700">
            {errorMsg}
          </p>
        )}
      </section>

      {/* Search, Filters & Issued Licenses List */}
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="mb-3 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-sky-600" />
            <h3 className="text-base font-extrabold text-slate-900">
              قائمة الأكواد والتدقيق ({filteredLicenses.length} / {licenses.length})
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 sm:w-56 sm:flex-none">
              <Search className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="بحث بالكود أو الاسم أو المتصفح..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-1.5 pr-8 pl-3 text-xs font-bold text-slate-800 outline-none focus:border-sky-400 focus:bg-white"
              />
            </div>
            <button
              type="button"
              disabled={loading}
              onClick={() => void refreshManual()}
              className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>تحديث</span>
            </button>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="no-scrollbar mb-4 flex items-center gap-1.5 overflow-x-auto pb-1">
          {[
            { id: 'all' as FilterMode, label: `الكل (${licenses.length})` },
            { id: 'alerts' as FilterMode, label: `تنبيهات رفض (${summary.alertCodesCount})` },
            { id: 'active' as FilterMode, label: `مفعّل (${summary.activeCount})` },
            { id: 'unused' as FilterMode, label: `متاح (${summary.unusedCount})` },
            {
              id: 'revoked' as FilterMode,
              label: `موقوف (${licenses.filter((l) => l.status === 'revoked').length})`,
            },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilterMode(f.id)}
              className={`shrink-0 whitespace-nowrap rounded-xl px-3 py-1.5 text-[11px] font-extrabold transition-colors cursor-pointer ${
                filterMode === f.id
                  ? f.id === 'alerts'
                    ? 'bg-rose-600 text-white'
                    : 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {filteredLicenses.length === 0 ? (
          <p className="rounded-2xl bg-slate-50 py-10 text-center text-xs font-bold text-slate-400">
            {licenses.length === 0
              ? 'لم تُصدر أي نسخ شخصية بعد — اكتب اسم الطالب بالأعلى واضغط «إنشاء نسخة شخصية جديدة».'
              : 'لا توجد نتائج تطابق الفلتر أو البحث الحالي.'}
          </p>
        ) : (
          <div className="space-y-3">
            {filteredLicenses.map((row) => {
              const isBusy = busyCode === row.code;
              const isExpanded = expandedCode === row.code;
              const devs = devicesByCode[row.code] || [];
              const evs = eventsByCode[row.code] || [];
              const blockedCount = row.blockedAttempts || 0;
              const uniqueBlocked = row.uniqueBlockedDevices || 0;
              const revokedCount = row.revokedAttempts || 0;
              const hasAlerts = blockedCount > 0 || revokedCount > 0;
              const personalUrl = buildLicensedShareUrl(row.code);
              const waMessage = `أهلاً بيكم! 🎉\nدي نسختكم الشخصية المحمية من كتاب Little Stars ABC (مربوطة بجهاز واحد فقط ولا يمكن مشاركتها):\n\nكود التفعيل الخاص بكم:\n${row.code}\n\nرابط الفتح المباشر:\n${personalUrl}\n\n⚠️ مهمة جداً: افتح الرابط في متصفح Chrome أو Safari الأساسي (وليس من داخل واتس أب/فيسبوك)، وبمجرد الفتح لأول مرة سيتم ربط النسخة بهذا الجهاز تلقائياً.`;

              return (
                <div
                  key={row.code}
                  className={`rounded-2xl border p-3.5 transition-colors ${
                    blockedCount > 0
                      ? 'border-rose-300 bg-rose-50/35'
                      : revokedCount > 0
                        ? 'border-amber-300 bg-amber-50/35'
                        : 'border-slate-200 bg-slate-50/70'
                  }`}
                >
                  <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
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
                            <DeviceIcon type={row.deviceType} className="h-3 w-3" />
                            <span>
                              {deviceLabelAr(row.deviceType)}
                              {row.primaryOs ? ` · ${row.primaryOs}` : ''}
                              {row.lastBrowser ? ` · ${row.lastBrowser}` : ''}
                              {row.primaryDisplayMode === 'standalone' ? ' (PWA)' : ''}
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
                            <ShieldAlert className="h-3 w-3" />
                            <span>
                              {uniqueBlocked > 0
                                ? `${uniqueBlocked} جهاز/متصفح مرفوض (${blockedCount} محاولة)`
                                : `${blockedCount} محاولة مرفوضة`}
                            </span>
                          </span>
                        )}

                        {revokedCount > 0 && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-600 px-2.5 py-0.5 text-[10.5px] font-extrabold text-white">
                            <AlertTriangle className="h-3 w-3" />
                            <span>{revokedCount} محاولة بعد الإيقاف</span>
                          </span>
                        )}
                      </div>

                      <p className="text-xs font-bold text-slate-700">
                        {row.buyerLabel ? row.buyerLabel : 'بدون اسم مخصّص'}
                        <span className="mx-1.5 text-slate-300">·</span>
                        <span className="text-[11px] font-semibold text-slate-500">
                          أُنشئ: {formatDateExact(row.createdAt)}
                          {(row.totalOpens || 0) > 0 ? ` · فتح مصرّح: ${row.totalOpens}` : ''}
                          {row.lastSeenAt
                            ? ` · آخر نشاط: ${formatDateExact(row.lastSeenAt)}`
                            : row.activatedAt
                              ? ` · فُعّل: ${formatDateExact(row.activatedAt)}`
                              : ''}
                        </span>
                      </p>

                      {hasAlerts && (row.lastBlockedBrowser || row.lastBlockedAt) && (
                        <p className="text-[10.5px] font-bold text-rose-700">
                          آخر رفض: {row.lastBlockedOs ? `${row.lastBlockedOs} · ` : ''}
                          {row.lastBlockedBrowser || 'متصفح غير معروف'}
                          {row.lastBlockedAt ? ` (${formatDateExact(row.lastBlockedAt, true)})` : ''}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => void toggleDetailsView(row.code, 'devices')}
                        className="flex items-center gap-1 rounded-xl border border-sky-200 bg-sky-50 px-2.5 py-1.5 text-[11px] font-extrabold text-sky-900 hover:bg-sky-100 cursor-pointer"
                      >
                        <Globe className="h-3.5 w-3.5" />
                        <span>الأجهزة</span>
                        {isExpanded && drawerTab === 'devices' ? (
                          <ChevronUp className="h-3.5 w-3.5" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => void toggleDetailsView(row.code, 'events')}
                        className="flex items-center gap-1 rounded-xl border border-violet-200 bg-violet-50 px-2.5 py-1.5 text-[11px] font-extrabold text-violet-900 hover:bg-violet-100 cursor-pointer"
                      >
                        <History className="h-3.5 w-3.5" />
                        <span>السجل الزمني</span>
                        {isExpanded && drawerTab === 'events' ? (
                          <ChevronUp className="h-3.5 w-3.5" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5" />
                        )}
                      </button>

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
                        <span>{copiedKey === `wa-${row.code}` ? 'نُسخت!' : 'واتس أب'}</span>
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
                          onClick={() => setConfirmAction({ code: row.code, type: 'reset' })}
                          className="flex items-center gap-1 rounded-xl border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-[11px] font-extrabold text-amber-900 hover:bg-amber-100 disabled:opacity-50 cursor-pointer"
                          title="فك الارتباط ومسح الأجهزة القديمة لنقل النسخة لجهاز جديد"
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
                        onClick={() => setConfirmAction({ code: row.code, type: 'delete' })}
                        className="rounded-xl border border-slate-200 bg-white p-1.5 text-slate-400 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50 cursor-pointer"
                        aria-label="حذف الكود"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Inline 2-Step Safe Confirm Banner */}
                  {confirmAction?.code === row.code && (
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-950">
                      <span>
                        {confirmAction.type === 'reset'
                          ? 'سيتم فك ارتباط الجهاز ومسح الأجهزة القديمة وتصفير العدادات (مع حفظ عملية فك الارتباط في السجل الزمني). متأكد؟'
                          : 'سيتم حذف الكود مع كل سجلاته وأجهزته نهائياً. متأكد؟'}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            void (confirmAction.type === 'reset'
                              ? handleReset(row.code)
                              : handleDelete(row.code))
                          }
                          className="rounded-lg bg-rose-600 px-3 py-1 text-[11px] font-extrabold text-white hover:bg-rose-700 cursor-pointer"
                        >
                          نعم، نفّذ
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmAction(null)}
                          className="rounded-lg border border-slate-200 bg-white px-3 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
                        >
                          إلغاء
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Expanded Forensic Audit Drawer (Devices + Event Timeline) */}
                  {isExpanded && (
                    <div className="mt-3 rounded-2xl border border-slate-200 bg-white p-3">
                      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setDrawerTab('devices')}
                            className={`rounded-lg px-2.5 py-1 text-[11px] font-extrabold cursor-pointer ${
                              drawerTab === 'devices'
                                ? 'bg-sky-600 text-white'
                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                            }`}
                          >
                            الأجهزة والمتصفحات ({devs.length})
                          </button>
                          <button
                            type="button"
                            onClick={() => setDrawerTab('events')}
                            className={`rounded-lg px-2.5 py-1 text-[11px] font-extrabold cursor-pointer ${
                              drawerTab === 'events'
                                ? 'bg-violet-600 text-white'
                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                            }`}
                          >
                            السجل الزمني الدقيق ({evs.length})
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => void loadDetailsForCode(row.code)}
                          className="flex items-center gap-1 text-[10.5px] font-bold text-sky-700 hover:underline cursor-pointer"
                        >
                          <RefreshCw
                            className={`h-3 w-3 ${loadingDetailFor === row.code ? 'animate-spin' : ''}`}
                          />
                          <span>تحديث التفاصيل</span>
                        </button>
                      </div>

                      {loadingDetailFor === row.code ? (
                        <div className="flex items-center justify-center gap-2 py-5 text-xs font-bold text-slate-500">
                          <Loader2 className="h-4 w-4 animate-spin text-sky-600" />
                          <span>جارٍ قراءة بصمات الأجهزة والسجل الزمني...</span>
                        </div>
                      ) : drawerTab === 'devices' ? (
                        devs.length === 0 ? (
                          <p className="py-4 text-center text-xs font-bold text-slate-400">
                            لا توجد أجهزة مسجّلة حالياً لهذا الكود.
                          </p>
                        ) : (
                          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
                            {devs.map((d) => {
                              const sameHw =
                                d.status === 'blocked' &&
                                Boolean(row.primaryHardwareSig) &&
                                d.hardwareSig === row.primaryHardwareSig;
                              return (
                                <div
                                  key={d.deviceId}
                                  className={`rounded-xl border p-3 text-xs ${
                                    d.status === 'primary'
                                      ? 'border-emerald-200 bg-emerald-50/60'
                                      : sameHw
                                        ? 'border-amber-300 bg-amber-50/70'
                                        : 'border-rose-200 bg-rose-50/60'
                                  }`}
                                >
                                  <div className="flex items-start justify-between gap-2">
                                    <div className="flex items-center gap-1.5 font-extrabold text-slate-900">
                                      <DeviceIcon type={d.deviceType} className="h-4 w-4 text-slate-700" />
                                      <span>
                                        {deviceLabelAr(d.deviceType)} · {d.osName || 'غير محدد'}
                                      </span>
                                    </div>
                                    <span
                                      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                                        d.status === 'primary'
                                          ? 'bg-emerald-600 text-white'
                                          : 'bg-rose-600 text-white'
                                      }`}
                                    >
                                      {d.status === 'primary'
                                        ? 'الجهاز المصرّح'
                                        : d.blockReason === 'revoked'
                                          ? 'مرفوض (موقوف)'
                                          : 'مرفوض (جهاز آخر)'}
                                    </span>
                                  </div>

                                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[10.5px] font-bold">
                                    <span className="rounded-md bg-white/90 px-2 py-0.5 text-slate-800 border border-slate-200">
                                      {d.browserName}
                                    </span>
                                    {d.inAppBrowser && (
                                      <span className="rounded-md bg-amber-200 px-2 py-0.5 text-amber-950">
                                        متصفح داخل تطبيق!
                                      </span>
                                    )}
                                    <span className="rounded-md bg-white/90 px-2 py-0.5 text-slate-600 border border-slate-200">
                                      {d.displayMode === 'standalone' ? 'تطبيق مثبت PWA' : 'تبويب متصفح'}
                                    </span>
                                    {d.screenLabel && (
                                      <span
                                        dir="ltr"
                                        className="rounded-md bg-white/90 px-2 py-0.5 text-slate-500 border border-slate-200 tabular-nums"
                                      >
                                        {d.screenLabel}
                                      </span>
                                    )}
                                  </div>

                                  {d.status === 'blocked' && row.primaryHardwareSig && (
                                    <p
                                      className={`mt-2 rounded-lg px-2 py-1 text-[10.5px] font-extrabold ${
                                        sameHw
                                          ? 'bg-amber-200/70 text-amber-950'
                                          : 'bg-rose-200/70 text-rose-950'
                                      }`}
                                    >
                                      {sameHw
                                        ? 'تحليل ذكي: نفس مواصفات الجهاز الأساسي — غالباً نفس الشخص فتح من متصفح آخر أو داخل واتس أب!'
                                        : 'تحليل ذكي: مواصفات جهاز مختلفة تماماً عن الجهاز الأساسي — محاولة مشاركة محتملة!'}
                                    </p>
                                  )}

                                  <p className="mt-1.5 text-[10.5px] font-semibold text-slate-500">
                                    مرات الفتح/المحاولة (دون تكرار): <strong>{d.openCount}</strong>
                                    {' · '}أول ظهور: {formatDateExact(d.firstSeenAt)}
                                    {' · '}آخر ظهور: {formatDateExact(d.lastSeenAt, true)}
                                  </p>
                                </div>
                              );
                            })}
                          </div>
                        )
                      ) : evs.length === 0 ? (
                        <p className="py-4 text-center text-xs font-bold text-slate-400">
                          لا توجد أحداث مسجّلة في السجل الزمني لهذا الكود بعد.
                        </p>
                      ) : (
                        <div className="max-h-72 space-y-1.5 overflow-y-auto pl-1">
                          {evs.map((ev) => {
                            const meta = eventMetaAr(ev.action);
                            return (
                              <div
                                key={ev.eventId}
                                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2 text-[11px]"
                              >
                                <div className="flex flex-wrap items-center gap-2">
                                  <span
                                    className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${meta.cls}`}
                                  >
                                    {meta.label}
                                  </span>
                                  {ev.browserName && (
                                    <span className="font-bold text-slate-800">
                                      {deviceLabelAr(ev.deviceType)} · {ev.osName || ''} ·{' '}
                                      {ev.browserName}
                                      {ev.displayMode === 'standalone' ? ' (PWA)' : ''}
                                      {ev.inAppBrowser ? ' [داخل تطبيق]' : ''}
                                    </span>
                                  )}
                                  {ev.action === 'blocked_device' &&
                                    typeof ev.sameHardware === 'boolean' && (
                                      <span
                                        className={`rounded-md px-1.5 py-0.5 text-[10px] font-extrabold ${
                                          ev.sameHardware
                                            ? 'bg-amber-200 text-amber-950'
                                            : 'bg-rose-200 text-rose-950'
                                        }`}
                                      >
                                        {ev.sameHardware ? 'نفس الجهاز غالباً' : 'جهاز مختلف'}
                                      </span>
                                    )}
                                </div>
                                <span className="text-[10.5px] font-semibold text-slate-500 tabular-nums">
                                  {formatDateExact(ev.createdAt, true)}
                                </span>
                              </div>
                            );
                          })}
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
