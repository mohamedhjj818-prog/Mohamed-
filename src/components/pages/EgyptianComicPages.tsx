import React from 'react';
import { Coffee, Heart, Laugh, MessageCircle, PartyPopper, Phone, ShieldCheck, Sparkles, Star, Trophy } from 'lucide-react';
import { LetterIllustration } from '../LetterIllustration';
import { SocialQrRow, buildWhatsAppUrl } from '../SocialQrCodes';
import type { BookSettings } from './CoverPage';

/* -------------------- COMEDIC EGYPTIAN GUIDE (PAGE 3) -------------------- */
export const EgyptianGuidePage: React.FC<{
  pageNumber: number;
  totalPages: number;
  settings: BookSettings;
  isPrint?: boolean;
}> = ({ pageNumber, totalPages, settings, isPrint = false }) => {
  const presenterName = settings.teacherName.trim() || 'Ms. Mai Elshaboury';
  const phone = settings.contactPhone?.trim() || '01022504397';

  const rounds = [
    {
      num: '1',
      title: 'الجولة الأولى: تعلّم وتلوين (فرفشة وتدليع)',
      desc: 'سيب البطل يلوّن الحرف على مزاجه.. بس بالذوق كده، بلاش يلوّن كل الحروف أسود كأننا داخلين عزاء! المهم يستمتع ويعرف شكل الحرف.',
      color: '#E11D48',
      bg: '#FFF1F2',
      border: '#FECDD3',
    },
    {
      num: '2',
      title: 'الجولة التانية: التتبع الكامل (يا مسهّل الحال)',
      desc: '8 سطور تتبع حلوين وكبار في صفحة لوحدها. ولو أول سطر طلع كأنه خريطة المترو.. عادي جداً، إحنا بنأسس بطل مش بنفتح مكتب خطاط!',
      color: '#2563EB',
      bg: '#EFF6FF',
      border: '#BFDBFE',
    },
    {
      num: '3',
      title: 'الجولة التالتة: المتاهة والعدّ (شغل مباحث)',
      desc: 'خليه يطلع الحرف المستخبي كأنه بيدوّر على فردة الشراب الضايعة من الصبح. ولو عدّ غلط قول له بحماس: «قرّبت جداً يا عبقري!»',
      color: '#059669',
      bg: '#ECFDF5',
      border: '#A7F3D0',
    },
    {
      num: '4',
      title: 'الجولة الرابعة: تلوين وتوصيل والمختلف',
      desc: 'يوصل الكبير بالصغير ويصطاد الحرف المختلف. نصيحة ذهبية: إياك تمد إيدك وتحل بداله عشان بتغلي! سيبه يعصر دماغه شوية.',
      color: '#D97706',
      bg: '#FFFBEB',
      border: '#FDE68A',
    },
    {
      num: '5',
      title: 'الجولة الخامسة: تلوين البالونات والأشكال (فرحة الألوان!)',
      desc: 'كل حرف له شكل جديد (بالونة، فراشة، قلب، نجمة، سمكة، تاج...) والبطل يلوّن كل حرف بلون مختلف ويعدّهم في الآخر. يعني حروف + ألوان + تركيز في صفحة واحدة!',
      color: '#7C3AED',
      bg: '#F5F3FF',
      border: '#DDD6FE',
    },
  ];

  const survivalTips = [
    { icon: Coffee, text: '15 دقيقة كل يوم كفاية أوي — بلاش حصة 3 ساعات تقلب بنكد على البيت كله!', color: 'text-amber-700' },
    { icon: ShieldCheck, text: 'لو لخبط بين الـ b والـ d.. متتخضش! كلنا عشنا اللحظة دي وكبرنا وبقينا زي الفل.', color: 'text-emerald-700' },
    { icon: Trophy, text: 'خريطة النجوم أهم من الأوسكار: نجمة صغيرة بعد كل حرف = حماس يعيش للأسبوع الجاي.', color: 'text-sky-700' },
    { icon: Heart, text: 'ممنوع المقارنة بـ«ابن خالتك اللي بيقرا إنجليزي» — كل بطل وله سرعته، والمهم يوصل وهو مبسوط.', color: 'text-rose-600' },
  ];

  return (
    <div className="a4-sheet flex flex-col bg-[#FFFBEB] px-7 py-6 print-page-break">
      <div className="flex h-full flex-col rounded-[26px] border-[3px] border-amber-300 bg-white px-6 py-5 shadow-sm">
        {/* Fun Header */}
        <div className="flex items-start justify-between gap-3 border-b-2 border-dashed border-amber-200 pb-3" dir="rtl">
          <div className="text-right">
            <p className="flex items-center gap-1.5 text-xs font-extrabold text-amber-600">
              <Laugh className="h-4 w-4" />
              <span>النسخة الصريحة · للمدرسين وأولياء الأمور</span>
            </p>
            <h2 className="mt-0.5 text-[27px] leading-tight font-extrabold text-slate-900">
              يا أهلاً بيكم في معركة الحروف!
            </h2>
            <p className="mt-0.5 text-xs font-bold text-slate-500">
              دليل النجاة الكوميدي عشان نخلص الكتاب كلنا بنفس مفتوحة وبأقل خسائر في الأعصاب.
            </p>
          </div>
          <div className="shrink-0 rounded-2xl border-2 border-amber-300 bg-amber-50 p-2">
            <LetterIllustration letter="A" size={50} animated={!isPrint} />
          </div>
        </div>

        {/* Egyptian Welcome Speech Bubble */}
        <div className="mt-4 rounded-2xl border-2 border-rose-200 bg-gradient-to-l from-rose-50 via-amber-50/70 to-white px-5 py-3.5" dir="rtl">
          <p className="text-xs font-extrabold text-rose-800">
            كلمة من القلب (وبضحكة خفيفة) من <span dir="ltr" className="font-en-display text-sm text-rose-700">{presenterName}</span>:
          </p>
          <p className="mt-1.5 text-[12px] font-bold leading-relaxed text-slate-800">
            «يا ماما، يا بابا، يا ميس أو يا مستر اللي فاتحين الكتاب دلوقتي ولسه بتاخدوا نفس عميق... خلّوني أقولكم سر:
            الكتاب ده مش معمول عشان نطلع من المذاكرة كلنا شعرنا أبيض! إحنا عملناه عشان البطل الصغير يتعلّم الحروف
            وهو بيضحك ومبسوط، وإنتو تكمّلوا كوباية الشاي أو القهوة بتاعتكم وهي لسه سخنة!»
          </p>
        </div>

        {/* 5 Fun Rounds Explaining the Book */}
        <div className="mt-3.5" dir="rtl">
          <h3 className="mb-2 flex items-center gap-1.5 text-sm font-extrabold text-slate-900">
            <Sparkles className="h-4 w-4 text-amber-500" />
            <span>الروشتة السريعة: إزاي نمشي في الـ 5 صفحات بتوع كل حرف؟</span>
          </h3>
          <div className="space-y-2">
            {rounds.map((r) => (
              <div
                key={r.num}
                className="flex items-center gap-3 rounded-2xl border px-3.5 py-2.5"
                style={{ backgroundColor: r.bg, borderColor: r.border }}
              >
                <span
                  className="font-en-display flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-base font-bold text-white shadow-xs"
                  style={{ backgroundColor: r.color }}
                >
                  {r.num}
                </span>
                <div className="text-right">
                  <p className="text-[12px] font-extrabold text-slate-900">{r.title}</p>
                  <p className="mt-0.5 text-[11px] font-semibold leading-snug text-slate-700">{r.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Group Activities Fun Box */}
        <div className="mt-2.5 rounded-2xl border-2 border-dashed border-sky-300 bg-sky-50/70 px-4 py-2.5" dir="rtl">
          <p className="text-xs font-extrabold text-sky-950">
            طب والمحطات اللي بعد كل مجموعة حروف؟ دي الفُسحة يا جماعة!
          </p>
          <p className="mt-0.5 text-[10.8px] font-semibold leading-relaxed text-sky-900">
            بعد كل 5 حروف هتلاقوا <strong>قطار، طيارة، سمكة، صاروخ، متاهات، بالونات، وتوصيل واختبار مراجعة</strong> — يعني البطل يراجع كل اللي فاته وهو فاكر إنه بيلعب وبس! (ماتقولولوش إن دي مراجعة، خلوها سر بينا!).
          </p>
        </div>

        {/* Survival Rules */}
        <div className="mt-2.5 rounded-2xl border border-emerald-200 bg-emerald-50/55 px-4 py-2.5" dir="rtl">
          <h3 className="text-xs font-extrabold text-emerald-950">
            قواعد السلامة والأمان في المذاكرة (عشان المركب توصل البر):
          </h3>
          <div className="mt-1.5 grid grid-cols-2 gap-2">
            {survivalTips.map((tip, idx) => {
              const Icon = tip.icon;
              return (
                <div key={idx} className="flex items-start gap-2 rounded-xl border border-white bg-white/90 px-2.5 py-1.5">
                  <Icon className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${tip.color}`} />
                  <p className="text-[10.3px] font-bold leading-snug text-slate-700">{tip.text}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Quick Scannable QR Codes for YouTube, Facebook & WhatsApp */}
        <div className="mt-2.5 rounded-2xl border border-slate-200 bg-slate-50/70 px-3 py-2" dir="rtl">
          <p className="mb-1.5 text-[10.5px] font-extrabold text-slate-700">
            امسح الكود بالكاميرا وتابعنا للشرح والتواصل السريع (يوتيوب · فيسبوك · واتس أب):
          </p>
          <SocialQrRow phone={phone} size={58} />
        </div>

        {/* Egyptian Teaser for Part 2 */}
        <div className="mt-auto pt-2.5">
          <div className="flex items-center justify-between gap-3 rounded-2xl border-2 border-violet-300 bg-gradient-to-l from-violet-100/90 to-indigo-50 px-4 py-2.5" dir="rtl">
            <div className="text-right">
              <p className="text-xs font-extrabold text-violet-950">
                وأهم حاجة... استنوا المفاجأة اللي في آخر الكتاب!
              </p>
              <p className="mt-0.5 text-[10.8px] font-bold text-indigo-800">
                الجزء التاني <span dir="ltr" className="font-en-display text-violet-900">Little Stars Phonics</span> جاي في السكة عشان البطل يقرا أول كلمات إنجليزي ويشبّعكم فرحة وفخر!
              </p>
            </div>
            <LetterIllustration letter="Z" size={34} animated={!isPrint} />
          </div>

          <div className="mt-2 flex items-center justify-between border-t border-slate-100 pt-2 text-[11px] font-semibold text-slate-400">
            <span dir="ltr" className="font-en-kid">Little Stars ABC · Egyptian Survival Guide</span>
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

/* -------------------- COMEDIC EGYPTIAN PART 2 ANNOUNCEMENT (PAGE 161) -------------------- */
export const EgyptianPart2Page: React.FC<{
  pageNumber: number;
  totalPages: number;
  settings?: BookSettings;
  isPrint?: boolean;
}> = ({ pageNumber, totalPages, settings, isPrint = false }) => {
  const presenterName = settings?.teacherName.trim() || 'Ms. Mai Elshaboury';
  const phone = settings?.contactPhone?.trim() || '01022504397';

  const insidePart2 = [
    {
      num: '1',
      title: 'أصوات الحروف (Phonics)',
      desc: 'الحرف مش بس اسمه إيه.. ده كمان بيتكلم إزاي! زي ما الـ C ساعات بيقول كـ.. وساعات يغيّر رأيه ويقول سـ!',
      bg: '#FFF1F2',
      border: '#FECDD3',
      badge: '#E11D48',
    },
    {
      num: '2',
      title: 'دمج الحروف (Blending)',
      desc: 'نلزّق حرف جنب حرف فتطلع كلمة لوحدها! سحر مش شعوذة.. وهتشوفوا لمعة عين البطل لما يقراها!',
      bg: '#EFF6FF',
      border: '#BFDBFE',
      badge: '#2563EB',
    },
    {
      num: '3',
      title: 'أول كلمات قصيرة (CVC)',
      desc: 'cat · dog · sun · cup · pen — كلمات خفيفة ولذيذة ومعاها صور 3D تخليه ينسى الموبايل ربع ساعة كاملة!',
      bg: '#ECFDF5',
      border: '#A7F3D0',
      badge: '#059669',
    },
    {
      num: '4',
      title: 'لعب وأنشطة من غير زَعل',
      desc: 'نفس روح الهزار والتلوين والمتاهات والألغاز.. عشان لو بقت جد زيادة البطل هيزوغ منكم تحت الترابيزة!',
      bg: '#FFFBEB',
      border: '#FDE68A',
      badge: '#D97706',
    },
  ];

  return (
    <div className="a4-sheet flex flex-col bg-[#FFF1F2] px-7 py-6 print-page-break">
      <div className="flex h-full flex-col justify-between rounded-[28px] border-[3px] border-rose-300 bg-white px-6 py-5 shadow-sm">
        {/* Comedic Hero Banner */}
        <div className="rounded-2xl bg-gradient-to-l from-rose-600 via-orange-500 to-amber-500 px-6 py-5 text-center text-white" dir="rtl">
          <p className="flex items-center justify-center gap-1.5 text-xs font-extrabold tracking-wide text-amber-100">
            <PartyPopper className="h-4 w-4" />
            <span>بث مباشر من آخر صفحة · لأولياء الأمور والمدرسين</span>
          </p>
          <h2 className="mt-1.5 text-[30px] leading-tight font-extrabold">
            ألف مبروك.. عدّينا المرحلة الأولى بسلام!
          </h2>
          <p className="mt-1.5 text-[12.5px] font-bold text-white/95">
            بس إحنا لسه ما خلصناش يا جماعة... استعدوا للجزء التاني على السُخن!
          </p>
        </div>

        {/* Egyptian Congratulation Note */}
        <div className="mt-3.5 rounded-2xl border-2 border-amber-200 bg-amber-50/75 px-5 py-3.5" dir="rtl">
          <p className="text-[12px] font-bold leading-relaxed text-slate-800">
            لو وصلتوا للصفحة دي وإنتو لسه بكامل قواكم العقلية، والبطل حافظ الـ{' '}
            <span dir="ltr" className="font-en-display text-sky-700">A–Z</span>{' '}
            ومش بيلخبط بين الـ <span dir="ltr" className="font-en-display text-rose-600">b</span> والـ{' '}
            <span dir="ltr" className="font-en-display text-emerald-600">d</span> غير مرتين تلاتة بس في اليوم...
            يبقى بصراحة <strong>تستاهلوا تكريم قومي وكوباية قهوة مظبوطة!</strong>
          </p>
        </div>

        {/* 3-Step Hilarious Journey */}
        <div className="mt-3.5 grid grid-cols-3 gap-2.5 text-center" dir="rtl">
          <div className="rounded-2xl border-2 border-emerald-300 bg-emerald-50 p-3">
            <p className="text-xs font-extrabold text-emerald-900">الجزء 1 (تمّ بحمد الله!)</p>
            <p dir="ltr" className="font-en-display mt-0.5 text-[13px] font-bold text-emerald-700">Little Stars ABC</p>
            <p className="mt-1 text-[10.5px] font-semibold leading-snug text-emerald-900">
              عرفنا الحروف، تتبعناها، وطلعنا من المتاهات على قيد الحياة!
            </p>
          </div>
          <div className="rounded-2xl border-2 border-rose-400 bg-rose-50 p-3 shadow-xs">
            <p className="flex items-center justify-center gap-1 text-xs font-extrabold text-rose-900">
              <Sparkles className="h-3.5 w-3.5 text-rose-600" />
              <span>الجزء 2 (جاي في السكة!)</span>
            </p>
            <p dir="ltr" className="font-en-display mt-0.5 text-[13px] font-bold text-rose-700">Little Stars Phonics</p>
            <p className="mt-1 text-[10.5px] font-semibold leading-snug text-rose-900">
              هيخلّيه يقرا أول كلمات، ومش بعيد يقرا لافتات المحلات وهو في العربية!
            </p>
          </div>
          <div className="rounded-2xl border-2 border-violet-300 bg-violet-50 p-3">
            <p className="flex items-center justify-center gap-1 text-xs font-extrabold text-violet-900">
              <Star className="h-3.5 w-3.5 text-violet-600" />
              <span>الجزء 3 (الحلم الكبير!)</span>
            </p>
            <p dir="ltr" className="font-en-display mt-0.5 text-[13px] font-bold text-violet-700">Little Readers</p>
            <p className="mt-1 text-[10.5px] font-semibold leading-snug text-violet-900">
              لما يقرا قصة كاملة لوحده.. ساعتها اتفشخروا بيه في العزومة براحتكم!
            </p>
          </div>
        </div>

        {/* What's Inside Part 2 (Comedic) */}
        <div className="mt-3.5" dir="rtl">
          <h3 className="mb-2 text-sm font-extrabold text-slate-900">
            طب الجزء التاني هيبقى فيه إيه عشان نتحمّس؟
          </h3>
          <div className="grid grid-cols-2 gap-2.5">
            {insidePart2.map((item) => (
              <div
                key={item.num}
                className="rounded-2xl border p-3"
                style={{ backgroundColor: item.bg, borderColor: item.border }}
              >
                <div className="flex items-center gap-2">
                  <span
                    className="font-en-display flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-white"
                    style={{ backgroundColor: item.badge }}
                  >
                    {item.num}
                  </span>
                  <p className="text-[12px] font-extrabold text-slate-900">{item.title}</p>
                </div>
                <p className="mt-1.5 text-[11px] font-semibold leading-relaxed text-slate-700">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Cute Preview Card */}
        <div className="mt-3.5 flex items-center justify-between gap-4 rounded-2xl border-2 border-dashed border-sky-300 bg-sky-50/75 px-5 py-3.5" dir="rtl">
          <div className="text-right">
            <p className="text-xs font-extrabold text-sky-950">
              عينة من سحر الجزء التاني (جاهزين؟):
            </p>
            <p dir="ltr" className="font-en-display mt-1 text-2xl font-bold text-sky-900">
              d + o + g = <span className="text-rose-600">dog</span>
              <span className="mx-3 text-slate-300">|</span>
              s + u + n = <span className="text-amber-600">sun</span>
            </p>
            <p className="mt-1 text-[11px] font-bold text-sky-800">
              يومين راحة، وحتة شوكولاتة للبطل، وشوفوا إيه اللي هيحصل بعد كده!
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <LetterIllustration letter="D" size={46} animated={!isPrint} />
            <LetterIllustration letter="S" size={46} animated={!isPrint} />
          </div>
        </div>

        {/* Warm Comedic Sign-Off + WhatsApp Contact */}
        <div className="mt-3 rounded-2xl border border-indigo-200 bg-gradient-to-l from-indigo-50 to-purple-50/70 px-5 py-3 text-center" dir="rtl">
          <p className="text-[11.5px] font-extrabold leading-relaxed text-indigo-950">
            خدوا نفس عميق، ارتاحوا يومين، وعلّقوا شهادة البطل على الحيطة عشان الضيوف يشوفوها...
            <br />
            وخلّوا عنيكم مفتحة على الجزء التاني من{' '}
            <span dir="ltr" className="font-en-display text-sm text-rose-700">{presenterName}</span>{' '}
            — راجعلكم أقوى وأحلى وأكثر فرفشة!
          </p>
          <div className="mt-2 flex items-center justify-center gap-2.5">
            <span className="text-[11px] font-extrabold text-emerald-900">
              عايز تحجز الجزء التاني أو تسأل في حاجة؟ كلّمنا أو واتس أب على:
            </span>
            <a
              href={buildWhatsAppUrl(phone)}
              target="_blank"
              rel="noopener noreferrer"
              dir="ltr"
              aria-label={`فتح واتس أب مباشرة على ${phone}`}
              className="font-en-display inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1 text-sm font-bold tracking-wider text-white shadow-xs transition-transform hover:scale-105 hover:bg-emerald-700 cursor-pointer"
            >
              <Phone className="h-3.5 w-3.5" />
              <MessageCircle className="h-3.5 w-3.5" />
              <span>{phone}</span>
            </a>
          </div>
        </div>

        <div className="mt-2 flex items-center justify-between border-t border-slate-100 pt-2 text-[11px] font-semibold text-slate-400">
          <span dir="ltr" className="font-en-kid">Little Stars Series · Egyptian Part 2 Teaser</span>
          <span>صفحة {pageNumber} من {totalPages}</span>
        </div>
      </div>
    </div>
  );
};
