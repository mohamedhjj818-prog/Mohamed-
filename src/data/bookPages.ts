import { ALPHABET, type LetterData } from './alphabet';

export type PageCategory = 'intro' | 'color' | 'tracing' | 'activity' | 'test';

export interface BookPageMeta {
  pageNumber: number;
  id: string;
  title: string;
  shortLabel: string;
  category: PageCategory;
  groupTag?: 1 | 2 | 3 | 4 | 5 | 'final';
  isCover?: boolean;
  kind:
    | 'cover'
    | 'guide'
    | 'guide-eg'
    | 'chart'
    | 'progress'
    | 'letter-color'
    | 'letter-trace'
    | 'letter-maze'
    | 'letter-match'
    | 'letter-quiz'
    | 'group-activity'
    | 'extra-activity'
    | 'group-review'
    | 'color-poster'
    | 'drawing'
    | 'final-match'
    | 'final-maze'
    | 'final-neighbors'
    | 'test-train'
    | 'test-quiz'
    | 'certificate'
    | 'memory'
    | 'part2'
    | 'part2-eg'
    | 'back-cover';
  letter?: LetterData;
  groupId?: 1 | 2 | 3 | 4 | 5;
}

/**
 * Exact 162 even A4 pages (81 double-sided sheets):
 * - Intro (5 pages)
 * - 26 Letters × 5 activities (130 pages)
 * - 5 Groups × 3 review/activity/test pages (15 pages)
 * - Final activities, exams, certificate, memories, Part 2 & back cover (12 pages)
 */
export function buildBookPages(): BookPageMeta[] {
  const pages: BookPageMeta[] = [];
  let p = 1;

  pages.push({ pageNumber: p++, id: 'cover', title: 'الغلاف الأمامي', shortLabel: 'غلاف', category: 'intro', kind: 'cover', isCover: true });
  pages.push({ pageNumber: p++, id: 'guide', title: 'إرشادات الاستخدام وخطة التعلّم', shortLabel: 'إرشادات', category: 'intro', kind: 'guide' });
  pages.push({ pageNumber: p++, id: 'guide-eg', title: 'دليل النجاة الكوميدي (بالمصري)', shortLabel: 'بالمصري', category: 'intro', kind: 'guide-eg' });
  pages.push({ pageNumber: p++, id: 'chart', title: 'خريطة الحروف A–Z', shortLabel: 'A–Z', category: 'intro', kind: 'chart' });
  pages.push({ pageNumber: p++, id: 'progress', title: 'خريطة النجوم (26 نجمة)', shortLabel: 'النجوم', category: 'intro', kind: 'progress' });

  const groupMeta: {
    id: 1 | 2 | 3 | 4 | 5;
    slice: [number, number];
    activityLabel: string;
    extraLabel: string;
    reviewLabel: string;
  }[] = [
    { id: 1, slice: [0, 5], activityLabel: 'نشاط القطار (A–E)', extraLabel: 'تلوين حسب الحرف والمختلف (A–E)', reviewLabel: 'اختبار وتوصيل المجموعة 1 (A–E)' },
    { id: 2, slice: [5, 10], activityLabel: 'نشاط الطائرة (F–J)', extraLabel: 'متاهة الحروف والتوصيل (F–J)', reviewLabel: 'اختبار وتوصيل المجموعة 2 (F–J)' },
    { id: 3, slice: [10, 15], activityLabel: 'نشاط السمكة (K–O)', extraLabel: 'تلوين البالونات (K–O)', reviewLabel: 'اختبار وتوصيل المجموعة 3 (K–O)' },
    { id: 4, slice: [15, 20], activityLabel: 'نشاط الصاروخ والقطار (P–T)', extraLabel: 'متاهة القطار والصور (P–T)', reviewLabel: 'اختبار وتوصيل المجموعة 4 (P–T)' },
    { id: 5, slice: [20, 26], activityLabel: 'نشاط الحروف الأخيرة (U–Z)', extraLabel: 'سلال المتحرك والساكن (U–Z)', reviewLabel: 'اختبار وتوصيل المجموعة 5 (U–Z)' },
  ];

  for (const grp of groupMeta) {
    const letters = ALPHABET.slice(grp.slice[0], grp.slice[1]);
    for (const l of letters) {
      pages.push({ pageNumber: p++, id: `color-${l.upper}`, title: `1. تعلّم وتلوين ${l.upper}${l.lower}`, shortLabel: `${l.upper}1`, category: 'color', groupTag: grp.id, kind: 'letter-color', letter: l });
      pages.push({ pageNumber: p++, id: `trace-${l.upper}`, title: `2. تتبع كامل ${l.upper}${l.lower}`, shortLabel: `${l.upper}2`, category: 'tracing', groupTag: grp.id, kind: 'letter-trace', letter: l });
      pages.push({ pageNumber: p++, id: `maze-${l.upper}`, title: `3. متاهة وعدّ ${l.upper}${l.lower}`, shortLabel: `${l.upper}3`, category: 'activity', groupTag: grp.id, kind: 'letter-maze', letter: l });
      pages.push({ pageNumber: p++, id: `match-${l.upper}`, title: `4. تلوين وتوصيل ${l.upper}${l.lower}`, shortLabel: `${l.upper}4`, category: 'activity', groupTag: grp.id, kind: 'letter-match', letter: l });
      pages.push({ pageNumber: p++, id: `quiz-${l.upper}`, title: `5. تلوين أشكال ${l.upper}${l.lower}`, shortLabel: `${l.upper}5`, category: 'color', groupTag: grp.id, kind: 'letter-quiz', letter: l });
    }
    pages.push({ pageNumber: p++, id: `activity-${grp.id}`, title: grp.activityLabel, shortLabel: `م${grp.id}أ`, category: 'activity', groupTag: grp.id, kind: 'group-activity', groupId: grp.id });
    pages.push({ pageNumber: p++, id: `extra-${grp.id}`, title: grp.extraLabel, shortLabel: `م${grp.id}ب`, category: 'activity', groupTag: grp.id, kind: 'extra-activity', groupId: grp.id });
    pages.push({ pageNumber: p++, id: `review-${grp.id}`, title: grp.reviewLabel, shortLabel: `م${grp.id}ت`, category: 'test', groupTag: grp.id, kind: 'group-review', groupId: grp.id });
  }

  pages.push({ pageNumber: p++, id: 'color-poster', title: 'بوستر تلوين الأبجدية (A–Z)', shortLabel: 'بوستر', category: 'color', groupTag: 'final', kind: 'color-poster' });
  pages.push({ pageNumber: p++, id: 'drawing', title: 'رسم وتحويل الحروف', shortLabel: 'رسم', category: 'activity', groupTag: 'final', kind: 'drawing' });
  pages.push({ pageNumber: p++, id: 'final-match', title: 'توصيل الأبجدية الكاملة (A–Z)', shortLabel: 'توصيل', category: 'activity', groupTag: 'final', kind: 'final-match' });
  pages.push({ pageNumber: p++, id: 'final-maze', title: 'طريق الكنز (A–Z) وتلوين المتحرك', shortLabel: 'الكنز', category: 'activity', groupTag: 'final', kind: 'final-maze' });
  pages.push({ pageNumber: p++, id: 'final-neighbors', title: 'الحروف المتجاورة و10 صور', shortLabel: 'صور', category: 'activity', groupTag: 'final', kind: 'final-neighbors' });
  pages.push({ pageNumber: p++, id: 'test-train', title: 'اختبار القطار الكامل (A–Z)', shortLabel: 'قطار', category: 'test', groupTag: 'final', kind: 'test-train' });
  pages.push({ pageNumber: p++, id: 'test-quiz', title: 'الاختبار الشامل (20 درجة)', shortLabel: 'اختبار', category: 'test', groupTag: 'final', kind: 'test-quiz' });
  pages.push({ pageNumber: p++, id: 'certificate', title: 'شهادة التميّز والإنجاز', shortLabel: 'شهادة', category: 'test', groupTag: 'final', kind: 'certificate' });
  pages.push({ pageNumber: p++, id: 'memory', title: 'ذكريات رحلتي مع الحروف', shortLabel: 'ذكريات', category: 'test', groupTag: 'final', kind: 'memory' });
  pages.push({ pageNumber: p++, id: 'part2', title: 'إعلان الجزء الثاني (قريباً)', shortLabel: 'الجزء 2', category: 'intro', groupTag: 'final', kind: 'part2' });
  pages.push({ pageNumber: p++, id: 'part2-eg', title: 'إعلان الجزء التاني بالمصري الكوميدي', shortLabel: 'تاني مصري', category: 'intro', groupTag: 'final', kind: 'part2-eg' });
  pages.push({ pageNumber: p++, id: 'back-cover', title: 'الغلاف الخلفي', shortLabel: 'خلفي', category: 'intro', groupTag: 'final', kind: 'back-cover', isCover: true });

  return pages;
}
