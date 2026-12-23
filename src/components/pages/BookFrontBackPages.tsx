import React, { useState } from 'react';
import { BookOpen, CheckCircle2, Heart, MessageCircle, Phone, Sparkles, Star } from 'lucide-react';
import { ALPHABET, BOOK_IMAGES } from '../../data/alphabet';
import { LetterIllustration } from '../LetterIllustration';
import { SocialQrRow, SocialQrStack, buildWhatsAppUrl } from '../SocialQrCodes';
import type { BookSettings } from './CoverPage';

/* -------------------- PAGE 2: PARENT & TEACHER GUIDE -------------------- */
export const GuidePage: React.FC<{
  pageNumber: number;
  totalPages: number;
  settings: BookSettings;
  isPrint?: boolean;
}> = ({ pageNumber, totalPages, settings, isPrint = false }) => {
  const presenterName = settings.teacherName.trim() || 'Ms. Mai Elshaboury';
  const phone = settings.contactPhone?.trim() || '01022504397';

  const steps = [
    { num: '1', title: 'استمع وانطق الحرف', desc: 'انطق اسم الحرف وصوته بصوت واضح ومرح مع الإشارة إلى الصورة التوضيحية.', color: '#E11D48', bg: '#FFF1F2' },
    { num: '2', title: 'لوّن الحرف الكبير والصغير', desc: 'دع الطفل يلوّن الحرف المفرّغ لتثبيت شكله البصري بطريقة ممتعة ومريحة.', color: '#2563EB', bg: '#EFF6FF' },
    { num: '3', title: 'تتبّع على الصفحة الكاملة', desc: 'ساعده في البدء من النقطة المرقّمة ومتابعة الأسهم داخل السطور الأربعة الملوّنة.', color: '#059669', bg: '#ECFDF5' },
    { num: '4', title: 'العب الأنشطة بعد كل مجموعة', desc: 'أنشطة القطار والطائرة والسمكة والمتاهات والتلوين تراجع الحفظ دون ملل.', color: '#D97706', bg: '#FFFBEB' },
    { num: '5', title: 'كافئ بطلك في خريطة النجوم', desc: 'بعد إنهاء كل حرف، لوّن نجمته في صفحة الإنجاز لتشجيعه على الاستمرار.', color: '#7C3AED', bg: '#F5F3FF' },
  ];

  const schedule = [
    { week: 'الأسبوع 1', group: 'المجموعة 1 (A – E)', activity: 'نشاط القطار + التلوين حسب الحرف' },
    { week: 'الأسبوع 2', group: 'المجموعة 2 (F – J)', activity: 'نشاط الطائرة + متاهة الحروف والتوصيل' },
    { week: 'الأسبوع 3', group: 'المجموعة 3 (K – O)', activity: 'نشاط السمكة + تلوين البالونات' },
    { week: 'الأسبوع 4', group: 'المجموعة 4 (P – T)', activity: 'نشاط الصاروخ + متاهة القطار والصور' },
    { week: 'الأسبوع 5', group: 'المجموعة 5 (U – Z)', activity: 'فرز المتحرك والساكن + الاختبارات والشهادة' },
  ];

  return (
    <div className="a4-sheet flex flex-col bg-[#F8FBFF] px-7 py-6 print-page-break">
      <div className="flex h-full flex-col rounded-[26px] border-2 border-sky-200 bg-white px-6 py-5 shadow-sm">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-200 pb-3">
          <div className="text-right" dir="rtl">
            <p className="text-xs font-bold text-sky-600">صفحة {pageNumber} · دليلك قبل البدء</p>
            <h2 className="mt-0.5 text-[26px] font-extrabold text-slate-900">
              إرشادات استخدام الكتاب للوالدين والمعلمين
            </h2>
            <p className="mt-0.5 text-xs font-medium text-slate-500">
              خطوات عملية بسيطة لتأسيس طفلك في الحروف الإنجليزية (A–Z) بمتعة وثقة.
            </p>
          </div>
          <BookOpen className="h-9 w-9 text-sky-500 shrink-0" />
        </div>

        {/* Welcome Message from Author */}
        <div className="mt-4 flex items-center justify-between gap-4 rounded-2xl border border-amber-200 bg-gradient-to-l from-amber-50 to-orange-50/60 px-5 py-3.5" dir="rtl">
          <div className="text-right">
            <p className="text-xs font-extrabold text-amber-950">
              رسالة ترحيب إلى كل ولي أمر ومعلم
            </p>
            <p className="mt-1 text-[11.5px] font-medium leading-relaxed text-amber-900">
              مرحباً بكم في سلسلة <strong dir="ltr" className="font-en-display">Little Stars</strong>! صُمّم هذا الكتاب بحب ليجعل خطوات طفلكم الأولى مع اللغة الإنجليزية مليئة بالمرح والاكتشاف، بعيداً عن الحفظ الجاف أو الملل.
            </p>
          </div>
          <div dir="ltr" className="shrink-0 text-center rounded-xl border border-amber-300 bg-white/90 px-3.5 py-2 shadow-sm">
            <p className="font-en-kid text-[9px] font-extrabold tracking-widest text-amber-700 uppercase">By</p>
            <p className="font-en-display text-sm font-bold text-rose-700 whitespace-nowrap">{presenterName}</p>
          </div>
        </div>

        {/* 5 Golden Steps */}
        <div className="mt-4 space-y-2" dir="rtl">
          <h3 className="text-sm font-extrabold text-slate-800">
            أولاً: كيف تتعلّم مع طفلك كل حرف؟ (5 خطوات ذهبية)
          </h3>
          <div className="space-y-2">
            {steps.map((s) => (
              <div
                key={s.num}
                className="flex items-center gap-3 rounded-2xl border border-slate-100 px-3.5 py-2.5"
                style={{ backgroundColor: s.bg }}
              >
                <span
                  className="font-en-display flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-base font-bold text-white"
                  style={{ backgroundColor: s.color }}
                >
                  {s.num}
                </span>
                <div>
                  <p className="text-xs font-extrabold text-slate-900">{s.title}</p>
                  <p className="text-[11px] font-medium text-slate-600">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Lines + Schedule (Left/Right) + Stacked 3 QR Codes Column */}
        <div className="mt-3.5 grid grid-cols-12 items-stretch gap-3" dir="rtl">
          <div className="col-span-8 flex flex-col gap-3">
            {/* Visual Explanation of the 4 Writing Lines */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5">
              <h3 className="text-[13px] font-extrabold text-slate-800">
                ثانياً: دليل سطور الكتابة الإنجليزية الملوّنة
              </h3>
              <div className="mt-2 grid grid-cols-12 items-center gap-3">
                <div dir="ltr" className="writing-rules col-span-5 flex h-[68px] items-center justify-around rounded-md bg-white px-2">
                  <span className="font-en-display text-[48px] leading-none font-bold text-sky-700">A</span>
                  <span className="font-en-display text-[48px] leading-none font-bold text-slate-800">a</span>
                  <span className="font-en-display text-[48px] leading-none font-bold text-rose-600">b</span>
                </div>
                <div className="col-span-7 space-y-1 text-[10px] font-bold text-slate-700">
                  <p className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-blue-400 shrink-0" />
                    <span><strong>خط السماء (الأزرق):</strong> الحروف الكبيرة والطويلة.</span>
                  </p>
                  <p className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-rose-400 shrink-0" />
                    <span><strong>خط الوسط (الأحمر):</strong> بداية الحروف الصغيرة.</span>
                  </p>
                  <p className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-emerald-400 shrink-0" />
                    <span><strong>خط العشب (الأخضر):</strong> تستقر عليه جميع الحروف.</span>
                  </p>
                  <p className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-slate-400 shrink-0" />
                    <span><strong>الخط السفلي (الرمادي):</strong> ذيول (g, j, p, q, y).</span>
                  </p>
                </div>
              </div>
            </div>

            {/* 5-Week Study Schedule */}
            <div className="flex-1 rounded-2xl border border-slate-200 bg-white p-3.5">
              <h3 className="text-[13px] font-extrabold text-slate-800">
                ثالثاً: خطة التأسيس المقترحة (5 أسابيع)
              </h3>
              <div className="mt-1.5 divide-y divide-slate-100 text-[10.8px]">
                {schedule.map((row) => (
                  <div key={row.week} className="grid grid-cols-12 items-center py-1.5">
                    <span className="col-span-3 font-extrabold text-sky-700">{row.week}</span>
                    <span className="col-span-4 font-bold text-slate-800">{row.group}</span>
                    <span className="col-span-5 text-[10px] font-medium text-slate-500">{row.activity}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Stacked Scannable QR Codes (YouTube -> Facebook -> WhatsApp) */}
          <div className="col-span-4 flex flex-col rounded-2xl border-2 border-dashed border-sky-200 bg-sky-50/55 p-2.5">
            <p className="mb-2 text-center text-[11px] font-extrabold text-sky-900">
              تابع الشرح وتواصل معنا مباشرة
            </p>
            <div className="flex-1">
              <SocialQrStack phone={phone} size={74} />
            </div>
          </div>
        </div>

        {/* Warm Series Teaser Footer (NO printer notes!) */}
        <div className="mt-auto pt-3">
          <div className="flex items-center justify-between rounded-2xl border border-violet-200 bg-violet-50/75 px-4 py-3" dir="rtl">
            <p className="flex items-center gap-2 text-xs font-extrabold text-violet-950">
              <Sparkles className="h-4 w-4 text-violet-600 shrink-0" />
              <span>
                بعد إتمام هذا الجزء، استعدوا للجزء الثاني:{' '}
                <strong dir="ltr" className="font-en-display text-indigo-700">Little Stars Phonics</strong>{' '}
                (الأصوات والدمج وأول كلمات إنجليزية)!
              </span>
            </p>
            <LetterIllustration letter="S" size={34} animated={!isPrint} />
          </div>

          <div className="mt-2 flex items-center justify-between border-t border-slate-100 pt-2 text-[11px] font-semibold text-slate-400">
            <span dir="ltr" className="font-en-kid">Little Stars ABC · Parent &amp; Teacher Guide</span>
            <span dir="ltr" className="flex items-center gap-1.5 font-en-display text-xs font-bold text-emerald-700">
              <Phone className="h-3 w-3" />
              <MessageCircle className="h-3 w-3" />
              <span>{phone}</span>
            </span>
            <span>صفحة {pageNumber} من {totalPages}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

/* -------------------- PAGE 4: 26-STAR PROGRESS MAP -------------------- */
export const ProgressMapPage: React.FC<{
  pageNumber: number;
  totalPages: number;
  settings: BookSettings;
  isPrint?: boolean;
}> = ({ pageNumber, totalPages, settings, isPrint = false }) => {
  const [done, setDone] = useState<Record<string, boolean>>({});

  return (
    <div className="a4-sheet flex flex-col bg-[#FFFBEB] px-7 py-6 print-page-break">
      <div className="flex h-full flex-col rounded-[26px] border-2 border-amber-300 bg-white px-6 py-5 shadow-sm">
        <div className="flex items-start justify-between border-b border-slate-200 pb-3">
          <div className="text-right" dir="rtl">
            <p className="text-xs font-bold text-amber-600">صفحة {pageNumber} · خريطة إنجاز البطل</p>
            <h2 className="mt-0.5 text-2xl font-extrabold text-slate-900">
              لوّن نجمة كل حرف تتقنه!
            </h2>
            <p className="mt-0.5 text-xs font-medium text-slate-500">
              {settings.childName.trim()
                ? `هيا يا ${settings.childName.trim()}! اجمع جميع النجوم الـ 26 لتحصل على شهادة التميّز.`
                : 'اجمع جميع النجوم الـ 26 لتحصل على شهادة التميّز في نهاية الكتاب!'}
            </p>
          </div>
          <span dir="ltr" className="font-en-display text-2xl font-bold text-amber-600">
            My Stars
          </span>
        </div>

        <div dir="ltr" className="mt-4 grid flex-1 grid-cols-5 gap-2.5">
          {ALPHABET.map((item) => {
            const isChecked = !!done[item.upper];
            return (
              <button
                key={item.upper}
                type="button"
                disabled={isPrint}
                onClick={() =>
                  setDone((prev) => ({ ...prev, [item.upper]: !prev[item.upper] }))
                }
                className={`flex flex-col items-center justify-center gap-1 rounded-2xl border-2 p-2.5 transition-all ${
                  isChecked
                    ? 'border-amber-400 bg-amber-50 shadow-sm'
                    : 'border-dashed border-slate-300 bg-white hover:border-amber-300'
                } ${isPrint ? '' : 'cursor-pointer'}`}
              >
                <span
                  className="font-en-display text-3xl font-bold leading-none"
                  style={{ color: item.color }}
                >
                  {item.upper}
                  <span className="text-xl text-slate-600">{item.lower}</span>
                </span>
                <Star
                  className={`h-8 w-8 transition-colors ${
                    isChecked
                      ? 'fill-amber-400 text-amber-500'
                      : 'text-slate-300'
                  }`}
                />
                <span className="font-en-kid text-[10px] font-bold text-slate-500">
                  {item.word}
                </span>
              </button>
            );
          })}

          <div
            dir="rtl"
            className="col-span-4 flex items-center justify-between rounded-2xl border-2 border-emerald-200 bg-emerald-50/70 px-5 py-3"
          >
            <div>
              <p className="text-sm font-extrabold text-emerald-900">
                هدفك: 26 نجمة ذهبية!
              </p>
              <p className="mt-0.5 text-xs font-medium text-emerald-800">
                مع كل حرف جديد، لوّن الحرف أولاً ثم تدرب على كتابته على صفحته الكاملة!
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0 mr-4">
              <LetterIllustration letter="A" size={44} animated={!isPrint} />
              <LetterIllustration letter="Z" size={44} animated={!isPrint} />
            </div>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2 text-[11px] font-semibold text-slate-400">
          <span dir="ltr" className="font-en-kid">Little Stars ABC · Progress Map</span>
          <span>صفحة {pageNumber} من {totalPages}</span>
        </div>
      </div>
    </div>
  );
};

/* -------------------- PAGE 72: MEMORY & ENCOURAGEMENT PAGE -------------------- */
export const MemoryNotesPage: React.FC<{
  pageNumber: number;
  totalPages: number;
  settings: BookSettings;
  isPrint?: boolean;
}> = ({ pageNumber, totalPages, settings }) => {
  return (
    <div className="a4-sheet flex flex-col bg-[#FDF2F8] px-7 py-6 print-page-break">
      <div className="flex h-full flex-col rounded-[26px] border-2 border-pink-200 bg-white px-7 py-6 shadow-sm">
        <div className="flex items-center justify-between border-b border-pink-100 pb-4">
          <div className="text-right" dir="rtl">
            <p className="text-xs font-bold text-pink-600">صفحة {pageNumber} · ذكرى جميلة</p>
            <h2 className="mt-0.5 text-2xl font-extrabold text-slate-900">
              ذكريات رحلتي مع الحروف الإنجليزية
            </h2>
            <p className="mt-0.5 text-xs font-medium text-slate-500">
              احتفظ بهذه الصفحة كذكرى رائعة لخطّك الأول وأول إنجاز في اللغة الإنجليزية.
            </p>
          </div>
          <Heart className="h-8 w-8 text-pink-500 shrink-0" />
        </div>

        <div className="mt-5 grid grid-cols-2 gap-4" dir="rtl">
          <div className="rounded-2xl border-2 border-dashed border-pink-300 bg-pink-50/40 p-5 text-center">
            <p className="text-sm font-extrabold text-pink-900">حرفي المفضّل في الكتاب:</p>
            <div className="mx-auto mt-4 flex h-28 w-28 items-center justify-center rounded-2xl border-2 border-pink-200 bg-white font-en-display text-6xl font-bold text-pink-300">
              ?
            </div>
          </div>
          <div className="rounded-2xl border-2 border-dashed border-sky-300 bg-sky-50/40 p-5 text-center">
            <p className="text-sm font-extrabold text-sky-900">أجمل كلمة تعلّمتها:</p>
            <div className="writing-rules mx-auto mt-7 flex h-20 w-full items-center justify-center rounded-md bg-white" />
          </div>
        </div>

        <div className="mt-5 flex-1 rounded-2xl border border-slate-200 bg-slate-50/60 p-5" dir="rtl">
          <p className="text-sm font-extrabold text-slate-800">
            كلمة تشجيعية من المعلمة أو ولي الأمر إلى {settings.childName.trim() || 'بطلنا الرائع'}:
          </p>
          <div className="mt-4 space-y-8">
            <div className="border-b-2 border-dashed border-slate-300" />
            <div className="border-b-2 border-dashed border-slate-300" />
            <div className="border-b-2 border-dashed border-slate-300" />
            <div className="border-b-2 border-dashed border-slate-300" />
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-8 border-t border-pink-100 pt-5 text-center" dir="rtl">
          <div>
            <p className="text-xs font-bold text-slate-400">توقيع ولي الأمر</p>
            <div className="mt-6 border-b-2 border-dashed border-slate-300" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400">توقيع المعلمة</p>
            <p dir="ltr" className="font-en-display mt-3 text-base font-bold text-rose-700">
              {settings.teacherName.trim() || 'Ms. Mai Elshaboury'}
            </p>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2 text-[11px] font-semibold text-slate-400">
          <span dir="ltr" className="font-en-kid">Little Stars ABC · Memories</span>
          <span>صفحة {pageNumber} من {totalPages}</span>
        </div>
      </div>
    </div>
  );
};

/* -------------------- PAGE 73: PART 2 COMING SOON ANNOUNCEMENT -------------------- */
export const Part2AnnouncementPage: React.FC<{
  pageNumber: number;
  totalPages: number;
  settings?: BookSettings;
  isPrint?: boolean;
}> = ({ pageNumber, totalPages, settings, isPrint = false }) => {
  const presenterName = settings?.teacherName.trim() || 'Ms. Mai Elshaboury';
  const phone = settings?.contactPhone?.trim() || '01022504397';

  const topics = [
    { title: 'أصوات الحروف والدمج (Phonics)', desc: 'كيف تدمج حرفين وثلاثة حروف وتقرأها بسهولة وثقة.' },
    { title: 'أول كلمات قصيرة (CVC Words)', desc: 'كلمات ممتعة مثل: cat, dog, sun, pen, cup مع صور 3D.' },
    { title: 'الألوان والأرقام والأشكال', desc: 'تأسيس شامل للمفردات الأساسية الأولى للطفل.' },
    { title: 'قراءة جمل وقصص قصيرة', desc: 'بداية رحلة القراءة المستقلة بخطوات بسيطة وممتعة.' },
  ];

  return (
    <div className="a4-sheet flex flex-col bg-[#F5F3FF] px-7 py-6 print-page-break">
      <div className="flex h-full flex-col justify-between rounded-[28px] border-[3px] border-violet-300 bg-white px-7 py-6 shadow-sm">
        {/* Top Hero Banner */}
        <div className="rounded-2xl bg-gradient-to-l from-violet-600 via-indigo-600 to-sky-600 px-6 py-6 text-center text-white">
          <p dir="ltr" className="font-en-kid text-xs font-extrabold tracking-[0.22em] text-amber-200 uppercase">
            Coming Soon · Little Stars Phonics
          </p>
          <h2 className="mt-2 text-[34px] leading-tight font-extrabold">
            ترقّبوا قريباً... الجزء الثاني!
          </h2>
          <p className="mt-2 text-sm font-semibold text-white/90">
            من تقديم <span dir="ltr" className="font-en-display text-amber-200">{presenterName}</span> — رحلة التأسيس مستمرة نحو القراءة والكتابة!
          </p>
        </div>

        {/* 3-Step Series Roadmap */}
        <div className="mt-4 grid grid-cols-3 gap-3 text-center" dir="rtl">
          <div className="rounded-2xl border-2 border-emerald-300 bg-emerald-50 p-3.5">
            <CheckCircle2 className="mx-auto h-6 w-6 text-emerald-600" />
            <p className="mt-1.5 text-sm font-extrabold text-emerald-900">الجزء 1: Little Stars ABC</p>
            <p className="mt-0.5 text-[11px] font-medium text-emerald-800">الحروف A–Z · التلوين · التتبع</p>
          </div>
          <div className="rounded-2xl border-2 border-amber-400 bg-amber-50 p-3.5 shadow-sm">
            <Sparkles className="mx-auto h-6 w-6 text-amber-600" />
            <p className="mt-1.5 text-sm font-extrabold text-amber-900">الجزء 2: Phonics (قريباً)</p>
            <p className="mt-0.5 text-[11px] font-medium text-amber-800">الأصوات والدمج وتكوين الكلمات</p>
          </div>
          <div className="rounded-2xl border-2 border-slate-200 bg-slate-50 p-3.5">
            <Star className="mx-auto h-6 w-6 text-violet-500" />
            <p className="mt-1.5 text-sm font-extrabold text-slate-800">الجزء 3: Little Readers</p>
            <p className="mt-0.5 text-[11px] font-medium text-slate-500">الجمل البسيطة وقصص القراءة</p>
          </div>
        </div>

        {/* What's Inside Part 2 */}
        <div className="mt-4 rounded-2xl border border-violet-200 bg-violet-50/50 p-5" dir="rtl">
          <h3 className="text-base font-extrabold text-violet-950">
            ماذا سيتعلّم طفلك في الجزء الثاني؟
          </h3>
          <div className="mt-3 grid grid-cols-2 gap-3">
            {topics.map((t, idx) => (
              <div key={idx} className="rounded-xl border border-violet-100 bg-white p-3.5">
                <p className="text-xs font-extrabold text-indigo-800">{idx + 1}. {t.title}</p>
                <p className="mt-1 text-[11px] font-medium leading-relaxed text-slate-600">{t.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Cute Preview Characters */}
        <div className="mt-4 flex flex-col items-center rounded-2xl border-2 border-dashed border-sky-300 bg-sky-50/60 px-5 py-4 text-center">
          <div className="flex items-center justify-center gap-6">
            <LetterIllustration letter="C" size={56} animated={!isPrint} />
            <LetterIllustration letter="A" size={56} animated={!isPrint} />
            <LetterIllustration letter="T" size={56} animated={!isPrint} />
          </div>
          <p dir="ltr" className="font-en-display mt-2 text-2xl font-bold tracking-wide text-sky-900">
            c + a + t = <span className="text-rose-600">cat</span>
          </p>
          <p className="mt-1 text-xs font-bold text-slate-600">
            سيتدرّب طفلك في الجزء الثاني على دمج الحروف لقراءة وكتابة أول كلمات إنجليزية بسهولة!
          </p>
        </div>

        {/* Contact Phone & WhatsApp Strip */}
        <div className="mt-3 flex items-center justify-center gap-4 rounded-2xl border-2 border-emerald-300 bg-emerald-50/90 px-5 py-2.5" dir="rtl">
          <p className="text-xs font-extrabold text-emerald-950">
            للطلب والاستفسار وحجز الجزء الثاني (هاتف / واتس أب):
          </p>
          <a
            href={buildWhatsAppUrl(phone)}
            target="_blank"
            rel="noopener noreferrer"
            dir="ltr"
            aria-label={`فتح واتس أب للتواصل على ${phone}`}
            className="font-en-display inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-3.5 py-1 text-base font-bold tracking-wider text-white shadow-xs transition-transform hover:scale-105 hover:bg-emerald-700 cursor-pointer"
          >
            <Phone className="h-3.5 w-3.5" />
            <MessageCircle className="h-3.5 w-3.5" />
            <span>{phone}</span>
          </a>
        </div>

        <div className="mt-2 flex items-center justify-between border-t border-slate-100 pt-2 text-[11px] font-semibold text-slate-400">
          <span dir="ltr" className="font-en-kid">Little Stars Series · Part 2 Coming Soon</span>
          <span>صفحة {pageNumber} من {totalPages}</span>
        </div>
      </div>
    </div>
  );
};

/* -------------------- PAGE 74: REWRITTEN VIVID 3D BACK COVER -------------------- */
export const BackCoverPage: React.FC<{
  settings: BookSettings;
  totalPages: number;
  showQr?: boolean;
}> = ({ settings, showQr = true }) => {
  const presenterName = settings.teacherName.trim() || 'Ms. Mai Elshaboury';
  const phone = settings.contactPhone?.trim() || '01022504397';

  return (
    <div className="a4-sheet relative flex flex-col justify-between overflow-hidden bg-[#DCF0FC] print-page-break">
      {/* Full-bleed cohesive 3D Owl & Library Cottage Back Cover Art */}
      <img
        src={BOOK_IMAGES.backCover}
        alt="Cute 3D baby owl wearing glasses beside colorful books and wooden pencils along a sunny path to a storybook cottage"
        referrerPolicy="no-referrer"
        className="absolute inset-0 h-full w-full object-cover object-center"
      />

      {/* Soft top scrim for crisp text legibility */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[56%] bg-gradient-to-b from-white/94 via-white/80 to-transparent" />
      <div
        className={`pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t ${
          showQr
            ? 'h-[25%] from-slate-900/60 via-slate-900/24 to-transparent'
            : 'h-[16%] from-slate-900/55 via-slate-900/22 to-transparent'
        }`}
      />
      <div className="pointer-events-none absolute inset-3.5 rounded-[28px] border-[3px] border-white/70" />

      {/* Rewritten Warm Published-Book Back Cover Copy */}
      <div className="relative z-10 px-12 pt-11 text-center" dir="rtl">
        <p dir="ltr" className="font-en-display text-sm font-bold tracking-wide text-sky-700">
          Little Stars ABC · Part 1
        </p>

        <h2 className="mt-2 text-[32px] leading-snug font-extrabold text-slate-900">
          كل نجم صغير يبدأ بخطوة...
          <br />
          وهنا تبدأ حكايته مع اللغة الإنجليزية!
        </h2>

        <p className="mx-auto mt-3 max-w-lg text-[14.5px] font-semibold leading-relaxed text-slate-700">
          بين دفتي هذا الكتاب عالمٌ مليء بالألوان والرسوم الجذّابة، يأخذ طفلك في مغامرة شيّقة
          يتعرّف فيها على الحروف الكبيرة والصغيرة، ويلوّنها بيديه، ويتدرّب على كتابتها بخطٍ واثقٍ وجميل،
          ثم يختبر مهاراته مع القطار والطائرة والسمكة ومتاهات الحروف الممتعة!
        </p>

        {/* Highlights row — clean story-style value points */}
        <div className="mx-auto mt-4 flex max-w-lg items-center justify-center gap-3 text-xs font-extrabold text-sky-900">
          <span>تعليم باللعب</span>
          <span aria-hidden="true">·</span>
          <span>تلوين وتتبع متكامل</span>
          <span aria-hidden="true">·</span>
          <span>أنشطة واختبارات مشوّقة</span>
          <span aria-hidden="true">·</span>
          <span>شهادة إنجاز للبطل</span>
        </div>

        {/* Exciting Part 2 Coming Soon Card */}
        <div className="mx-auto mt-5 inline-block rounded-2xl border-2 border-amber-300 bg-amber-50/96 px-7 py-3 shadow-md">
          <p className="text-[15px] font-extrabold text-amber-950">
            والمغامرة مستمرة في الجزء الثاني قريباً!
          </p>
          <p dir="ltr" className="font-en-display mt-0.5 text-base font-bold text-rose-700">
            Little Stars Phonics · Coming Soon
          </p>
        </div>
      </div>

      {/* Bottom Area: Scannable QR Codes + Presenter Credit & WhatsApp */}
      <div className="relative z-10 mx-auto mb-6 flex w-[90%] flex-col gap-2.5" dir="rtl">
        {/* Printable Vector QR Codes Card (YouTube, Facebook, WhatsApp) */}
        {showQr && (
          <div className="rounded-2xl border border-white/85 bg-white/94 px-3.5 py-2.5 shadow-lg backdrop-blur-xs">
            <p className="mb-1.5 text-center text-[10.5px] font-extrabold text-slate-700">
              امسح الكود بكاميرا الهاتف لمتابعة الشروحات والتواصل المباشر معنا
            </p>
            <SocialQrRow phone={phone} size={58} />
          </div>
        )}

        {/* 3D Presenter Credit, Phone/WhatsApp & Series Signature */}
        <div className="flex items-center justify-between gap-4 rounded-2xl border border-white/85 bg-white/95 px-6 py-3 shadow-lg backdrop-blur-xs">
          <div className="text-right">
            <p className="text-sm font-extrabold text-slate-900">
              سلسلة نجوم الإنجليزية الصغار
            </p>
            <p dir="ltr" className="font-en-kid text-[11px] font-bold text-slate-500 text-right">
              First Edition · Learning Journey Series
            </p>
          </div>

          {/* Clean Clickable Phone & WhatsApp Support Badge */}
          <a
            href={buildWhatsAppUrl(phone)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`فتح دعم واتس أب مباشرة على ${phone}`}
            className="flex flex-col items-center rounded-xl border border-emerald-200 bg-emerald-50/95 px-3.5 py-1.5 transition-transform hover:scale-105 hover:bg-emerald-100 cursor-pointer"
          >
            <p className="text-[9.5px] font-extrabold text-emerald-800">
              للتواصل · هاتف / واتس أب
            </p>
            <div dir="ltr" className="mt-0.5 flex items-center gap-1.5 text-emerald-700">
              <Phone className="h-3.5 w-3.5 shrink-0" />
              <MessageCircle className="h-3.5 w-3.5 shrink-0" />
              <span className="font-en-display text-base font-bold tracking-wider text-emerald-900">
                {phone}
              </span>
            </div>
          </a>

          <div dir="ltr" className="text-left">
            <p className="font-en-kid text-[9.5px] font-extrabold tracking-[0.2em] text-amber-700 uppercase">
              Presented by
            </p>
            <p className="font-en-display text-xl leading-tight font-bold text-[#9F1239]">
              {presenterName}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
