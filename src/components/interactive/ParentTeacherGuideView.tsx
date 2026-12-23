import React from 'react';
import {
  BookOpen,
  GraduationCap,
  Heart,
  Home,
  Lightbulb,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { ALPHABET_GROUPS } from '../../data/alphabet';
import { SupportLinksRow } from '../SocialQrCodes';

interface ParentTeacherGuideViewProps {
  presenterName: string;
  contactPhone?: string;
  onOpenBookPage: (pageId: string) => void;
}

export const ParentTeacherGuideView: React.FC<ParentTeacherGuideViewProps> = ({
  presenterName,
  contactPhone = '01022504397',
  onOpenBookPage,
}) => {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-5 px-3 py-5 sm:px-6" dir="rtl">
      {/* Header Banner */}
      <div className="rounded-3xl border-2 border-indigo-200 bg-gradient-to-l from-indigo-600 via-sky-600 to-teal-600 p-6 text-white shadow-md">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-extrabold">
              <Sparkles className="h-3.5 w-3.5 text-yellow-300" />
              <span>دليل النجاح السريع — {presenterName}</span>
            </span>
            <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold">
              إرشادات المعلّم وولي الأمر (ودعم صعوبات التعلّم)
            </h2>
            <p className="mt-1.5 max-w-2xl text-xs sm:text-sm font-semibold text-white/90 leading-relaxed">
              خطوات عملية ومجرّبة تساعدك على تحقيق أعلى استفادة من الكتاب الرقمي التفاعلي والمطبوع مع طفلك دون ملل أو ضغط.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onOpenBookPage('guide')}
              className="flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-extrabold text-sky-900 shadow-xs hover:bg-sky-50 cursor-pointer"
            >
              <BookOpen className="h-4 w-4" />
              <span>افتح الدليل الرسمي (ص2)</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenBookPage('guide-eg')}
              className="flex items-center gap-1.5 rounded-xl bg-yellow-300 px-4 py-2 text-xs font-extrabold text-slate-900 shadow-xs hover:bg-yellow-200 cursor-pointer"
            >
              <Lightbulb className="h-4 w-4" />
              <span>الدليل الكوميدي بالمصري (ص3)</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2-Column Core Guides: Parents & Teachers */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {/* Parents Guide */}
        <section className="rounded-3xl border-2 border-rose-200 bg-white p-5 shadow-xs space-y-3">
          <div className="flex items-center gap-2.5 border-b border-rose-100 pb-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-100 text-rose-600">
              <Home className="h-5 w-5" />
            </span>
            <div>
              <h3 className="text-base font-extrabold text-slate-900">إرشادات ولي الأمر في المنزل</h3>
              <p className="text-[11px] font-bold text-rose-600">10 دقائق يومياً تكفي لبناء تأسيس قوي!</p>
            </div>
          </div>

          <ul className="space-y-2.5 text-xs font-semibold leading-relaxed text-slate-700">
            <li className="rounded-xl bg-rose-50/70 p-3">
              <strong className="text-rose-900">1. ابدأ بالاستماع والمرح:</strong> افتح «خريطة الحروف» واضغط على الحرف ليُنطق بصوت الشخصية المفضلة لدى طفلك، واجعله يكرّر الصوت 3 مرات دون ضغط.
            </li>
            <li className="rounded-xl bg-rose-50/70 p-3">
              <strong className="text-rose-900">2. اربط الحرف بصوته لا اسمه فقط:</strong> ذكّر طفلك دائمًا بالصوت الأول للكلمة (مثال: C في Cat صوتها «ك»، وA في Apple صوتها «آ»، وG في Giraffe صوتها «دج»، بينما في Goat صوتها «جـ قاهرية»).
            </li>
            <li className="rounded-xl bg-rose-50/70 p-3">
              <strong className="text-rose-900">3. لا تُكثر من الحروف في يوم واحد:</strong> يكفي حرف واحد يومياً أو حرفان في الأسبوع مع مراجعة الحرف السابق في اليوم التالي.
            </li>
            <li className="rounded-xl bg-rose-50/70 p-3">
              <strong className="text-rose-900">4. امدح المحاولة والنجوم:</strong> كافئ طفلك عند إكمال كل نشاط بوضع النجمة الذهبية، وتذكّر طباعة شهادة الإنجاز عند إنهاء كل مجموعة!
            </li>
          </ul>
        </section>

        {/* Teacher Guide */}
        <section className="rounded-3xl border-2 border-sky-200 bg-white p-5 shadow-xs space-y-3">
          <div className="flex items-center gap-2.5 border-b border-sky-100 pb-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-100 text-sky-700">
              <GraduationCap className="h-5 w-5" />
            </span>
            <div>
              <h3 className="text-base font-extrabold text-slate-900">إرشادات المعلّم داخل الحصة أو الكورس</h3>
              <p className="text-[11px] font-bold text-sky-700">خطة تدريس منظّمة للحضانة والصفوف الأولى</p>
            </div>
          </div>

          <ul className="space-y-2.5 text-xs font-semibold leading-relaxed text-slate-700">
            <li className="rounded-xl bg-sky-50/70 p-3">
              <strong className="text-sky-950">1. التدرّج في 5 خطوات ثابتة:</strong> خصّص الأنشطة الخمسة لكل حرف (تعلّم ونطق ← تتبع حركي ← متاهة وبحث ← توصيل وتمييز ← تلوين الأشكال).
            </li>
            <li className="rounded-xl bg-sky-50/70 p-3">
              <strong className="text-sky-950">2. التنويع بين السبورة الرقمية والورقة:</strong> اعرض حركة رسم الحرف وصوت الشخصية الرقمي على الشاشة، ثم اجعل الطلاب يطبّقون على الصفحات المطبوعة.
            </li>
            <li className="rounded-xl bg-sky-50/70 p-3">
              <strong className="text-sky-950">3. استخدام الاختبار المرح بعد كل مجموعة:</strong> في نهاية كل 5 حروف افتح أنشطة القطار والطائرة والسمكة والصاروخ واختبار الـ 10 درجات لقياس الإتقان.
            </li>
            <li className="rounded-xl bg-sky-50/70 p-3">
              <strong className="text-sky-950">4. ختام الحصة بالألعاب التفاعلية:</strong> خصّص آخر 3 دقائق للعب لعبة الذاكرة أو تحدّي الصوت السريع أو سلال المتحرك والساكن لرفع الحماس والتركيز!
            </li>
          </ul>
        </section>
      </div>

      {/* Special Section: Learning Difficulties Support */}
      <section className="rounded-3xl border-2 border-emerald-300 bg-emerald-50/75 p-5 shadow-xs">
        <div className="mb-3 flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white">
            <Heart className="h-5 w-5" />
          </span>
          <div>
            <h3 className="text-base font-extrabold text-emerald-950">
              نصائح ذهبية للتعامل مع أطفال صعوبات التعلّم
            </h3>
            <p className="text-[11px] font-bold text-emerald-800">
              مصمّم ليمنح كل طفل ثقة ونجاحًا حسب سرعته الخاصة
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-3 text-xs font-semibold text-emerald-950 sm:grid-cols-3">
          <div className="rounded-2xl bg-white p-3.5 shadow-xs">
            <p className="mb-1 flex items-center gap-1.5 font-extrabold text-emerald-800">
              <Volume2 className="h-4 w-4" />
              فعّل «وضع صعوبات التعلّم»
            </p>
            <p className="text-slate-600 leading-relaxed">
              من الشريط العلوي: يهدّئ الألوان والخلفيات، ويكبّر مساحة الكتابة، ويُبطئ النطق تلقائياً مع صوت <strong>البومة الحكيمة</strong>.
            </p>
          </div>
          <div className="rounded-2xl bg-white p-3.5 shadow-xs">
            <p className="mb-1 font-extrabold text-emerald-800">
              فرّق بين b / d و p / q بصرياً
            </p>
            <p className="text-slate-600 leading-relaxed">
              استخدم التلوين الحسي وتتبع الأسهم المرقّمة: D الكبير بطنه للأمام والصغير بطنه للخلف (يسار)، مع قراءة الاتجاه دائماً من اليسار لليمين.
            </p>
          </div>
          <div className="rounded-2xl bg-white p-3.5 shadow-xs">
            <p className="mb-1 font-extrabold text-emerald-800">
              استخدم التكرار القصير واللطيف
            </p>
            <p className="text-slate-600 leading-relaxed">
              ابدأ دائماً بنمط «الحرف فقط» ودرجة صوت واضحة ومرتفعة، ولا تنتقل للمجموعة التالية قبل أن يستقر الحرف بالصورة والصوت.
            </p>
          </div>
        </div>
      </section>

      {/* Recommended Weekly Plan */}
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
        <h3 className="mb-3 text-base font-extrabold text-slate-900">
          خطة التدرّج المقترحة (المجموعات الخمس)
        </h3>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-5">
          {ALPHABET_GROUPS.map((g, idx) => (
            <div
              key={g.id}
              className="rounded-2xl border-2 p-3 text-center"
              style={{ borderColor: g.color, backgroundColor: '#FFFFFF' }}
            >
              <span
                className="inline-block rounded-full px-2.5 py-0.5 text-[10px] font-extrabold text-white"
                style={{ backgroundColor: g.color }}
              >
                الأسبوع {idx + 1}
              </span>
              <p dir="ltr" className="mt-1.5 font-en-display text-lg font-bold text-slate-900">
                {g.range}
              </p>
              <p className="mt-0.5 text-[10.5px] font-bold text-slate-500">
                {g.activityTitle}
              </p>
            </div>
          ))}
        </div>
      </section>
      {/* Direct Support & Community Links */}
      <section className="rounded-3xl border-2 border-emerald-200 bg-gradient-to-l from-emerald-50 via-white to-sky-50 p-5 text-center shadow-xs">
        <h3 className="text-base font-extrabold text-slate-900">
          هل تحتاج دعماً أو متابعة خاصة لطفلك؟
        </h3>
        <p className="mt-1 text-xs font-semibold text-slate-600">
          اضغط مباشرة للتواصل مع <strong>{presenterName}</strong> عبر واتس أب أو متابعة الشروحات على فيسبوك ويوتيوب:
        </p>
        <div className="mt-3">
          <SupportLinksRow phone={contactPhone} />
        </div>
      </section>
    </div>
  );
};
