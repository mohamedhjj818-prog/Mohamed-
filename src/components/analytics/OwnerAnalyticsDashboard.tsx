import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  getDocs,
  limit,
  orderBy,
  query,
  type Timestamp,
} from 'firebase/firestore';
import {
  ArrowRight,
  BarChart3,
  Check,
  Clock,
  Copy,
  Heart,
  KeyRound,
  Loader2,
  LogOut,
  Monitor,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Smile,
  Star,
  Tablet,
  Users,
} from 'lucide-react';
import { LicenseManagerPanel } from './LicenseManagerPanel';
import {
  OWNER_ADMIN_EMAIL,
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
} from '../../lib/firebase';

interface SessionRow {
  id: string;
  visitorId: string;
  deviceType: 'mobile' | 'tablet' | 'desktop';
  screenWidth: number;
  screenHeight: number;
  mode: 'interactive' | 'creator' | 'locked';
  durationSec: number;
  viewsVisited: number;
  calmModeUsed: boolean;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

interface FeedbackRow {
  id: string;
  rating: number;
  sentiment: 'happy' | 'neutral' | 'sad';
  deviceType: 'mobile' | 'tablet' | 'desktop';
  comment?: string;
  createdAt?: Timestamp;
}

interface OwnerAnalyticsDashboardProps {
  onExit: () => void;
}

function formatDuration(sec: number): string {
  const s = Math.max(0, Math.round(sec));
  if (s < 60) return `${s} ث`;
  const m = Math.floor(s / 60);
  const rem = s % 60;
  if (m < 60) return rem > 0 ? `${m} د ${rem} ث` : `${m} د`;
  const h = Math.floor(m / 60);
  const rm = m % 60;
  return `${h} س ${rm} د`;
}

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

export const OwnerAnalyticsDashboard: React.FC<OwnerAnalyticsDashboardProps> = ({
  onExit,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [sessions, setSessions] = useState<SessionRow[]>([]);
  const [feedback, setFeedback] = useState<FeedbackRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [activeTab, setActiveTab] = useState<'analytics' | 'licenses'>('analytics');

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const isAuthorizedAdmin =
    Boolean(user) &&
    Boolean(user?.emailVerified) &&
    user?.email?.toLowerCase() === OWNER_ADMIN_EMAIL.toLowerCase();

  const loadAnalytics = useCallback(async () => {
    if (!auth.currentUser) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const sesQ = query(
        collection(db, 'sessions'),
        orderBy('updatedAt', 'desc'),
        limit(200)
      );
      const fbQ = query(
        collection(db, 'feedback'),
        orderBy('createdAt', 'desc'),
        limit(100)
      );

      const [sesSnap, fbSnap] = await Promise.all([
        getDocs(sesQ),
        getDocs(fbQ),
      ]);

      setSessions(
        sesSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<SessionRow, 'id'>),
        }))
      );
      setFeedback(
        fbSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<FeedbackRow, 'id'>),
        }))
      );
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.LIST, 'sessions|feedback');
      } catch {
        setErrorMsg(
          'لا توجد صلاحية لعرض الإحصائيات. تأكد من تسجيل الدخول بحساب المالك المعتمد.'
        );
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authReady && isAuthorizedAdmin) {
      void loadAnalytics();
    }
  }, [authReady, isAuthorizedAdmin, loadAnalytics]);

  const handleSignIn = async () => {
    setErrorMsg(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch {
      setErrorMsg('تعذّر تسجيل الدخول بحساب Google، يرجى المحاولة مرة أخرى.');
    }
  };

  const stats = useMemo(() => {
    const uniqueVisitors = new Set(sessions.map((s) => s.visitorId)).size;
    const totalSessions = sessions.length;
    const totalSec = sessions.reduce((acc, s) => acc + (s.durationSec || 0), 0);
    const avgSec = totalSessions > 0 ? totalSec / totalSessions : 0;
    const calmCount = sessions.filter((s) => s.calmModeUsed).length;
    const mobileCount = sessions.filter((s) => s.deviceType === 'mobile').length;
    const tabletCount = sessions.filter((s) => s.deviceType === 'tablet').length;
    const desktopCount = sessions.filter((s) => s.deviceType === 'desktop').length;

    const avgRating =
      feedback.length > 0
        ? feedback.reduce((acc, f) => acc + (f.rating || 0), 0) / feedback.length
        : 0;
    const happyCount = feedback.filter((f) => f.sentiment === 'happy' || f.rating >= 4).length;
    const happyPct = feedback.length > 0 ? Math.round((happyCount / feedback.length) * 100) : 0;

    return {
      uniqueVisitors,
      totalSessions,
      totalSec,
      avgSec,
      calmCount,
      calmPct: totalSessions > 0 ? Math.round((calmCount / totalSessions) * 100) : 0,
      mobileCount,
      tabletCount,
      desktopCount,
      avgRating,
      happyPct,
    };
  }, [sessions, feedback]);

  const adminUrl =
    typeof window !== 'undefined' ? `${window.location.origin}/?mode=admin` : '';

  const copyAdminLink = async () => {
    try {
      await navigator.clipboard.writeText(adminUrl);
    } catch {
      // ignore
    }
    setCopiedUrl(true);
    window.setTimeout(() => setCopiedUrl(false), 2000);
  };

  if (!authReady) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-slate-50 p-6" dir="rtl">
        <Loader2 className="h-8 w-8 animate-spin text-sky-600" />
      </div>
    );
  }

  /* ---------- SIGN-IN GATE ---------- */
  if (!user || !isAuthorizedAdmin) {
    return (
      <div
        dir="rtl"
        className="flex min-h-[100dvh] items-center justify-center bg-gradient-to-br from-slate-900 via-sky-950 to-slate-900 p-4"
      >
        <div className="w-full max-w-md rounded-3xl border border-white/15 bg-white p-7 text-center shadow-2xl">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-sky-100 text-sky-700">
            <ShieldCheck className="h-8 w-8" />
          </span>
          <h1 className="mt-4 text-2xl font-extrabold text-slate-900">
            لوحة المتابعة المستقلة
          </h1>
          <p className="mt-1.5 text-xs font-semibold text-slate-500 leading-relaxed">
            صفحة خاصة بالمالك فقط لمتابعة عدد المستخدمين الحقيقيين، والوقت الذي يقضونه في الكتاب، والأجهزة المستخدمة، وتقييمات رضاهم.
          </p>

          {user && !isAuthorizedAdmin && (
            <div className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 p-3 text-xs font-bold text-rose-800">
              أنت مسجّل حالياً بحساب ({user.email}) وهذا الحساب غير مصرح له بعرض اللوحة الخاصة.
            </div>
          )}

          {errorMsg && (
            <p className="mt-3 rounded-xl bg-amber-50 p-2.5 text-xs font-bold text-amber-900">
              {errorMsg}
            </p>
          )}

          <div className="mt-5 flex flex-col gap-2.5">
            {!user ? (
              <button
                type="button"
                onClick={handleSignIn}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-sky-600 py-3.5 text-sm font-extrabold text-white shadow-md hover:bg-sky-700 cursor-pointer"
              >
                <ShieldCheck className="h-5 w-5" />
                <span>تسجيل الدخول بحساب Google المعتمد</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => signOut(auth)}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-rose-600 py-3 text-sm font-extrabold text-white hover:bg-rose-700 cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                <span>تسجيل الخروج والتبديل لحساب المالك</span>
              </button>
            )}

            <button
              type="button"
              onClick={onExit}
              className="flex w-full items-center justify-center gap-1.5 rounded-2xl border border-slate-200 bg-slate-50 py-2.5 text-xs font-extrabold text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <ArrowRight className="h-4 w-4" />
              <span>العودة إلى الكتاب</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* ---------- AUTHORIZED LIVE ANALYTICS DASHBOARD ---------- */
  const deviceBars = [
    { label: 'هواتف', count: stats.mobileCount, icon: Smartphone, color: '#0284C7' },
    { label: 'تابلت', count: stats.tabletCount, icon: Tablet, color: '#7C3AED' },
    { label: 'كمبيوتر', count: stats.desktopCount, icon: Monitor, color: '#059669' },
  ];

  return (
    <div dir="rtl" className="min-h-[100dvh] bg-[#F4F7FB] pb-12 text-slate-900">
      {/* Top Bar */}
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 px-4 py-3 shadow-xs backdrop-blur-xs sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-sky-600 to-emerald-500 text-white shadow-xs">
              <BarChart3 className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-base sm:text-lg font-extrabold leading-tight">
                لوحة متابعة Little Stars ABC
              </h1>
              <p className="text-[11px] font-semibold text-emerald-700">
                بيانات حقيقية ومباشرة · {user.email}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={copyAdminLink}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-extrabold text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              {copiedUrl ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copiedUrl ? 'تم النسخ!' : 'نسخ رابط اللوحة'}</span>
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={loadAnalytics}
              className="flex items-center gap-1.5 rounded-xl bg-sky-600 px-3.5 py-2 text-xs font-extrabold text-white hover:bg-sky-700 disabled:opacity-60 cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>تحديث</span>
            </button>
            <button
              type="button"
              onClick={onExit}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-extrabold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <ArrowRight className="h-3.5 w-3.5" />
              <span>الكتاب</span>
            </button>
            <button
              type="button"
              onClick={() => signOut(auth)}
              className="flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-extrabold text-rose-700 hover:bg-rose-100 cursor-pointer"
              title="تسجيل الخروج"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto mt-5 flex max-w-6xl flex-col gap-5 px-4 sm:px-6">
        {/* Tab Switcher: Analytics vs Single-Device Licenses */}
        <div className="flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xs">
          <button
            type="button"
            onClick={() => setActiveTab('analytics')}
            className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold transition-colors cursor-pointer sm:flex-none ${
              activeTab === 'analytics'
                ? 'bg-sky-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <BarChart3 className="h-4 w-4" />
            <span>الإحصائيات والرضا</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('licenses')}
            className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold transition-colors cursor-pointer sm:flex-none ${
              activeTab === 'licenses'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <KeyRound className="h-4 w-4" />
            <span>تراخيص النسخ (جهاز واحد)</span>
          </button>
        </div>

        {activeTab === 'licenses' ? (
          <LicenseManagerPanel />
        ) : (
          <>
        {errorMsg && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs font-extrabold text-rose-800">
            {errorMsg}
          </div>
        )}

        {/* Primary KPI Cards */}
        <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="rounded-3xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs">
            <div className="flex items-center justify-between text-sky-600">
              <span className="text-xs font-extrabold text-slate-500">مستخدمون فريدون</span>
              <Users className="h-5 w-5" />
            </div>
            <p className="mt-2 font-en-display text-3xl sm:text-4xl font-bold text-slate-900 tabular-nums">
              {stats.uniqueVisitors}
            </p>
            <p className="mt-1 text-[11px] font-bold text-slate-400">
              إجمالي الجلسات: {stats.totalSessions}
            </p>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs">
            <div className="flex items-center justify-between text-emerald-600">
              <span className="text-xs font-extrabold text-slate-500">متوسط الوقت بالجلسة</span>
              <Clock className="h-5 w-5" />
            </div>
            <p className="mt-2 text-2xl sm:text-3xl font-extrabold text-slate-900 tabular-nums">
              {formatDuration(stats.avgSec)}
            </p>
            <p className="mt-1 text-[11px] font-bold text-slate-400">
              مجموع الوقت: {formatDuration(stats.totalSec)}
            </p>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs">
            <div className="flex items-center justify-between text-amber-500">
              <span className="text-xs font-extrabold text-slate-500">متوسط الرضا والتقييم</span>
              <Smile className="h-5 w-5" />
            </div>
            <p className="mt-2 flex items-baseline gap-1 font-en-display text-3xl sm:text-4xl font-bold text-slate-900 tabular-nums">
              <span>{feedback.length > 0 ? stats.avgRating.toFixed(1) : '—'}</span>
              <span className="text-base text-slate-400">/ 5</span>
            </p>
            <p className="mt-1 text-[11px] font-bold text-emerald-700">
              {feedback.length > 0
                ? `${stats.happyPct}% راضون جداً (${feedback.length} تقييم)`
                : 'بانتظار أول تقييم'}
            </p>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs">
            <div className="flex items-center justify-between text-rose-500">
              <span className="text-xs font-extrabold text-slate-500">وضع صعوبات التعلّم</span>
              <Heart className="h-5 w-5" />
            </div>
            <p className="mt-2 font-en-display text-3xl sm:text-4xl font-bold text-slate-900 tabular-nums">
              {stats.calmPct}%
            </p>
            <p className="mt-1 text-[11px] font-bold text-slate-400">
              {stats.calmCount} جلسة استخدمت الوضع الهادئ
            </p>
          </div>
        </section>

        {/* Device Breakdown & Recent Satisfaction Reviews */}
        <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Devices */}
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5 space-y-4">
            <h2 className="text-base font-extrabold text-slate-900">
              الأجهزة المستخدمة (هاتف / تابلت / كمبيوتر)
            </h2>
            <div className="space-y-3.5">
              {deviceBars.map((d) => {
                const Icon = d.icon;
                const pct =
                  stats.totalSessions > 0
                    ? Math.round((d.count / stats.totalSessions) * 100)
                    : 0;
                return (
                  <div key={d.label} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-extrabold">
                      <span className="flex items-center gap-2 text-slate-800">
                        <Icon className="h-4 w-4" style={{ color: d.color }} />
                        <span>{d.label}</span>
                      </span>
                      <span className="tabular-nums text-slate-600">
                        {d.count} ({pct}%)
                      </span>
                    </div>
                    <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${pct}%`, backgroundColor: d.color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Feedback List */}
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-7">
            <h2 className="mb-3 text-base font-extrabold text-slate-900">
              آراء وتقييمات المستخدمين ({feedback.length})
            </h2>
            {feedback.length === 0 ? (
              <p className="rounded-2xl bg-slate-50 py-8 text-center text-xs font-bold text-slate-400">
                لم يتم إرسال تقييمات بعد. بمجرد أن يضغط أي مستخدم على «قيّم التجربة» ستظهر هنا فوراً.
              </p>
            ) : (
              <div className="max-h-72 space-y-2.5 overflow-y-auto pl-1">
                {feedback.map((f) => (
                  <div
                    key={f.id}
                    className="rounded-2xl border border-slate-100 bg-slate-50/75 p-3.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1" dir="ltr">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <Star
                            key={n}
                            className={`h-4 w-4 ${
                              n <= f.rating
                                ? 'fill-amber-400 text-amber-500'
                                : 'text-slate-200'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-[10.5px] font-bold text-slate-400">
                        {f.deviceType === 'mobile'
                          ? '📱 هاتف'
                          : f.deviceType === 'tablet'
                            ? '📲 تابلت'
                            : '💻 كمبيوتر'}{' '}
                        · {formatDate(f.createdAt)}
                      </span>
                    </div>
                    {f.comment && (
                      <p className="mt-2 text-xs font-semibold leading-relaxed text-slate-700">
                        {f.comment}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Recent Sessions Table */}
        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 className="mb-3 text-base font-extrabold text-slate-900">
            آخر الجلسات المسجّلة ({Math.min(sessions.length, 30)})
          </h2>
          {sessions.length === 0 ? (
            <p className="rounded-2xl bg-slate-50 py-8 text-center text-xs font-bold text-slate-400">
              لا توجد جلسات مسجّلة بعد — بمجرد فتح التطبيق من أي جهاز ستبدأ الأرقام بالظهور تلقائياً.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-right text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2.5 px-3 font-extrabold">الجهاز</th>
                    <th className="py-2.5 px-3 font-extrabold">دقة الشاشة</th>
                    <th className="py-2.5 px-3 font-extrabold">الوقت المقضي</th>
                    <th className="py-2.5 px-3 font-extrabold">الأقسام</th>
                    <th className="py-2.5 px-3 font-extrabold">الوضع</th>
                    <th className="py-2.5 px-3 font-extrabold">آخر نشاط</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-semibold">
                  {sessions.slice(0, 30).map((s) => (
                    <tr key={s.id} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3">
                        {s.deviceType === 'mobile'
                          ? '📱 هاتف'
                          : s.deviceType === 'tablet'
                            ? '📲 تابلت'
                            : '💻 كمبيوتر'}
                      </td>
                      <td dir="ltr" className="py-2.5 px-3 text-right font-en-display text-slate-600 tabular-nums">
                        {s.screenWidth} × {s.screenHeight}
                      </td>
                      <td className="py-2.5 px-3 font-extrabold text-emerald-700 tabular-nums">
                        {formatDuration(s.durationSec)}
                      </td>
                      <td className="py-2.5 px-3 tabular-nums text-slate-700">
                        {s.viewsVisited}
                      </td>
                      <td className="py-2.5 px-3">
                        {s.calmModeUsed ? (
                          <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10.5px] font-extrabold text-emerald-800">
                            صعوبات التعلّم
                          </span>
                        ) : (
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10.5px] font-bold text-slate-600">
                            {s.mode === 'locked' ? 'نسخة محمية' : s.mode === 'interactive' ? 'تفاعلي' : 'المالك'}
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-slate-500">
                        {formatDate(s.updatedAt || s.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
          </>
        )}
      </main>
    </div>
  );
};
