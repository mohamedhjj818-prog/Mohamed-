export interface LetterData {
  upper: string;
  lower: string;
  word: string;
  arabicWord: string;
  arabicSound: string;
  phoneticHint: string;
  group: 1 | 2 | 3 | 4 | 5;
  isVowel: boolean;
  color: string;
  softBg: string;
  accentBg: string;
  borderHex: string;
  funFactAr: string;
  drawingIdeaAr: string;
  findDistractors: string[];
  /** Numbered SVG stroke paths in a 0..100 x 0..100 box for uppercase */
  upperStrokes: { d: string; start: [number, number] }[];
  /** Numbered SVG stroke paths in a 0..100 x 0..100 box for lowercase */
  lowerStrokes: { d: string; start: [number, number] }[];
}

export const BOOK_IMAGES = {
  cover: '/src/assets/images/cover_front_vivid_3d_1797834661118.jpg',
  backCover: '/src/assets/images/cover_back_part2_3d_1797834661730.jpg',
  train: '/src/assets/images/activity_train_3d_1797832402821.jpg',
  airplane: '/src/assets/images/activity_airplane_3d_1797832403517.jpg',
  fish: '/src/assets/images/activity_fish_3d_1797832405220.jpg',
  rocket: '/src/assets/images/activity_rocket_garden_3d_1797832404611.jpg',
  drawing: '/src/assets/images/drawing_art_3d_1797832403074.jpg',
  childTablet: '/src/assets/images/child_tablet_abc_1798013655765.jpg',
  momChildTablet: '/src/assets/images/mom_child_single_tablet_1798013668469.jpg',
};

export const ALPHABET_GROUPS = [
  { id: 1, title: 'المجموعة الأولى', range: 'A – E', letters: ['A', 'B', 'C', 'D', 'E'], color: '#E11D48', activityTitle: 'نشاط القطار السريع (A–E)' },
  { id: 2, title: 'المجموعة الثانية', range: 'F – J', letters: ['F', 'G', 'H', 'I', 'J'], color: '#0284C7', activityTitle: 'نشاط الطائرة في السماء (F–J)' },
  { id: 3, title: 'المجموعة الثالثة', range: 'K – O', letters: ['K', 'L', 'M', 'N', 'O'], color: '#0D9488', activityTitle: 'نشاط السمكة والبحر (K–O)' },
  { id: 4, title: 'المجموعة الرابعة', range: 'P – T', letters: ['P', 'Q', 'R', 'S', 'T'], color: '#EA580C', activityTitle: 'نشاط الصاروخ والقطار (P–T)' },
  { id: 5, title: 'المجموعة الخامسة', range: 'U – Z', letters: ['U', 'V', 'W', 'X', 'Y', 'Z'], color: '#4F46E5', activityTitle: 'نشاط الحروف الأخيرة (U–Z)' },
] as const;

export const ALPHABET: LetterData[] = [
  {
    upper: 'A', lower: 'a', word: 'Apple', arabicWord: 'تفاحة', arabicSound: 'آ / أ', phoneticHint: '/æ/',
    group: 1, isVowel: true, color: '#E11D48', softBg: '#FFF1F2', accentBg: '#FFE4E6', borderHex: '#FDA4AF',
    funFactAr: 'حرف A حرف متحرك (Vowel) ويُسمع في بداية كلمة Apple.',
    drawingIdeaAr: 'حوّل حرف A إلى خيمة أو صاروخ جميل!',
    findDistractors: ['A', 'V', 'H', 'a', 'A', 'M', 'o', 'a', 'E', 'A'],
    upperStrokes: [
      { d: 'M 50 14 L 22 86', start: [50, 14] },
      { d: 'M 50 14 L 78 86', start: [50, 14] },
      { d: 'M 32 60 L 68 60', start: [32, 60] },
    ],
    lowerStrokes: [
      { d: 'M 64 52 C 58 38, 30 38, 28 62 C 26 84, 54 88, 65 72', start: [64, 52] },
      { d: 'M 65 40 L 65 86', start: [65, 40] },
    ],
  },
  {
    upper: 'B', lower: 'b', word: 'Ball', arabicWord: 'كرة', arabicSound: 'ب', phoneticHint: '/b/',
    group: 1, isVowel: false, color: '#2563EB', softBg: '#EFF6FF', accentBg: '#DBEAFE', borderHex: '#93C5FD',
    funFactAr: 'حرف B يشبه كرتين فوق بعضهما، مثل كلمة Ball.',
    drawingIdeaAr: 'ارسم جناح فراشة ملوّنة داخل بطن حرف B!',
    findDistractors: ['B', 'D', 'P', 'b', 'd', 'B', 'R', 'b', 'B', 'p'],
    upperStrokes: [
      { d: 'M 28 14 L 28 86', start: [28, 14] },
      { d: 'M 28 14 C 66 14, 70 48, 28 48', start: [28, 14] },
      { d: 'M 28 48 C 72 48, 74 86, 28 86', start: [28, 48] },
    ],
    lowerStrokes: [
      { d: 'M 32 14 L 32 86', start: [32, 14] },
      { d: 'M 32 54 C 46 38, 72 46, 70 68 C 68 88, 44 90, 32 76', start: [32, 54] },
    ],
  },
  {
    upper: 'C', lower: 'c', word: 'Cat', arabicWord: 'قطة', arabicSound: 'ك', phoneticHint: '/k/',
    group: 1, isVowel: false, color: '#D97706', softBg: '#FFFBEB', accentBg: '#FEF3C7', borderHex: '#FCD34D',
    funFactAr: 'حرف C يُنطق صوته الأساسي غالبًا (ك) كما في كلمة Cat اللطيفة.',
    drawingIdeaAr: 'ارسم قطة نائمة أو هلالاً سحرياً من حرف C!',
    findDistractors: ['C', 'G', 'O', 'c', 'C', 'e', 'Q', 'c', 'C', 'o'],
    upperStrokes: [
      { d: 'M 74 28 C 60 10, 24 16, 24 50 C 24 84, 60 90, 74 72', start: [74, 28] },
    ],
    lowerStrokes: [
      { d: 'M 68 48 C 56 36, 30 40, 30 62 C 30 84, 56 88, 68 74', start: [68, 48] },
    ],
  },
  {
    upper: 'D', lower: 'd', word: 'Dog', arabicWord: 'كلب', arabicSound: 'د', phoneticHint: '/d/',
    group: 1, isVowel: false, color: '#059669', softBg: '#ECFDF5', accentBg: '#D1FAE5', borderHex: '#6EE7B7',
    funFactAr: 'حرف D الكبير له بطن كبيرة أمامه (على اليمين)، والصغير بطنه خلفه (على اليسار)!',
    drawingIdeaAr: 'حوّل حرف D إلى قارب شراعي أو نصف بطيخة!',
    findDistractors: ['D', 'B', 'O', 'd', 'b', 'D', 'p', 'd', 'D', 'q'],
    upperStrokes: [
      { d: 'M 28 14 L 28 86', start: [28, 14] },
      { d: 'M 28 14 C 82 14, 82 86, 28 86', start: [28, 14] },
    ],
    lowerStrokes: [
      { d: 'M 66 54 C 52 38, 28 46, 30 68 C 32 88, 54 90, 66 76', start: [66, 54] },
      { d: 'M 66 14 L 66 86', start: [66, 14] },
    ],
  },
  {
    upper: 'E', lower: 'e', word: 'Elephant', arabicWord: 'فيل', arabicSound: 'إ / إه', phoneticHint: '/ɛ/',
    group: 1, isVowel: true, color: '#7C3AED', softBg: '#F5F3FF', accentBg: '#EDE9FE', borderHex: '#C4B5FD',
    funFactAr: 'حرف E متحرك (Vowel) وله ثلاث درجات تشبه السُّلم.',
    drawingIdeaAr: 'أضف خرطوماً وأذنين لتجعل من E فيلاً مبتسماً!',
    findDistractors: ['E', 'F', 'L', 'e', 'c', 'E', 'e', 'B', 'E', 'a'],
    upperStrokes: [
      { d: 'M 30 14 L 30 86', start: [30, 14] },
      { d: 'M 30 14 L 74 14', start: [30, 14] },
      { d: 'M 30 50 L 66 50', start: [30, 50] },
      { d: 'M 30 86 L 74 86', start: [30, 86] },
    ],
    lowerStrokes: [
      { d: 'M 28 62 L 70 62 C 70 42, 46 38, 32 50 C 24 60, 28 84, 52 86 C 62 86, 68 82, 70 76', start: [28, 62] },
    ],
  },
  {
    upper: 'F', lower: 'f', word: 'Fish', arabicWord: 'سمكة', arabicSound: 'ف', phoneticHint: '/f/',
    group: 2, isVowel: false, color: '#0284C7', softBg: '#F0F9FF', accentBg: '#E0F2FE', borderHex: '#7DD3FC',
    funFactAr: 'حرف F يشبه حرف E لكن بدرجتين فقط، كما في Fish.',
    drawingIdeaAr: 'ارسم سمكة تسبح بجوار حرف F مع فقاعات الماء!',
    findDistractors: ['F', 'E', 'T', 'f', 't', 'F', 'P', 'f', 'F', 'L'],
    upperStrokes: [
      { d: 'M 30 14 L 30 86', start: [30, 14] },
      { d: 'M 30 14 L 74 14', start: [30, 14] },
      { d: 'M 30 50 L 64 50', start: [30, 50] },
    ],
    lowerStrokes: [
      { d: 'M 66 20 C 56 12, 44 16, 44 32 L 44 86', start: [66, 20] },
      { d: 'M 28 48 L 62 48', start: [28, 48] },
    ],
  },
  {
    upper: 'G', lower: 'g', word: 'Giraffe', arabicWord: 'زرافة', arabicSound: 'دج / جـ قاهرية', phoneticHint: '/dʒ/ · /ɡ/',
    group: 2, isVowel: false, color: '#CA8A04', softBg: '#FEFCE8', accentBg: '#FEF9C3', borderHex: '#FDE047',
    funFactAr: 'حرف G له صوتان: يُنطق (دج) خفيفة مثل Giraffe، ويُنطق (جـ قاهرية) مثل Girl وGoat.',
    drawingIdeaAr: 'مدّ طرف حرف G ليصبح رقبة زرافة جميلة!',
    findDistractors: ['G', 'C', 'O', 'g', 'q', 'G', 'y', 'g', 'G', 'p'],
    upperStrokes: [
      { d: 'M 74 28 C 60 10, 24 16, 24 50 C 24 84, 62 90, 74 72 L 74 52 L 52 52', start: [74, 28] },
    ],
    lowerStrokes: [
      { d: 'M 64 46 C 50 34, 28 42, 30 60 C 32 76, 54 78, 64 64', start: [64, 46] },
      { d: 'M 64 42 L 64 78 C 64 94, 40 96, 32 88', start: [64, 42] },
    ],
  },
  {
    upper: 'H', lower: 'h', word: 'House', arabicWord: 'منزل', arabicSound: 'هـ', phoneticHint: '/h/',
    group: 2, isVowel: false, color: '#EA580C', softBg: '#FFF7ED', accentBg: '#FFEDD5', borderHex: '#FDBA74',
    funFactAr: 'حرف H يشبه عمودين بينهما جسر صغير مثل بوابة المنزل!',
    drawingIdeaAr: 'ارسم سقفاً مثلثاً فوق حرف H ليصبح بيتاً!',
    findDistractors: ['H', 'A', 'N', 'h', 'n', 'H', 'b', 'h', 'H', 'K'],
    upperStrokes: [
      { d: 'M 26 14 L 26 86', start: [26, 14] },
      { d: 'M 74 14 L 74 86', start: [74, 14] },
      { d: 'M 26 50 L 74 50', start: [26, 50] },
    ],
    lowerStrokes: [
      { d: 'M 32 14 L 32 86', start: [32, 14] },
      { d: 'M 32 56 C 42 40, 68 42, 68 62 L 68 86', start: [32, 56] },
    ],
  },
  {
    upper: 'I', lower: 'i', word: 'Ice Cream', arabicWord: 'آيس كريم', arabicSound: 'آي / إِ', phoneticHint: '/aɪ/ · /ɪ/',
    group: 2, isVowel: true, color: '#DB2777', softBg: '#FDF2F8', accentBg: '#FCE7F3', borderHex: '#F9A8D4',
    funFactAr: 'حرف I متحرك: يُنطق (آي) مثل Ice Cream، و(إِ) قصيرة مثل Ink، وفوقه نقطة جميلة!',
    drawingIdeaAr: 'ارسم كرة آيس كريم فوق حرف I!',
    findDistractors: ['I', 'L', 'T', 'i', 'l', 'I', 'j', 'i', 'I', 'J'],
    upperStrokes: [
      { d: 'M 34 14 L 66 14', start: [34, 14] },
      { d: 'M 50 14 L 50 86', start: [50, 14] },
      { d: 'M 34 86 L 66 86', start: [34, 86] },
    ],
    lowerStrokes: [
      { d: 'M 50 42 L 50 86', start: [50, 42] },
      { d: 'M 50 26 L 50 28', start: [50, 26] },
    ],
  },
  {
    upper: 'J', lower: 'j', word: 'Juice', arabicWord: 'عصير', arabicSound: 'دج (ج معطّشة)', phoneticHint: '/dʒ/',
    group: 2, isVowel: false, color: '#0891B2', softBg: '#ECFEFF', accentBg: '#CFFAFE', borderHex: '#67E8F9',
    funFactAr: 'حرف J يشبه عصا المظلة أو شفاطة العصير المنحنية.',
    drawingIdeaAr: 'حوّل حرف J إلى مصاصة عصير داخل كوب بارد!',
    findDistractors: ['J', 'I', 'L', 'j', 'i', 'J', 'U', 'j', 'J', 'y'],
    upperStrokes: [
      { d: 'M 32 14 L 74 14', start: [32, 14] },
      { d: 'M 58 14 L 58 68 C 58 88, 30 90, 24 72', start: [58, 14] },
    ],
    lowerStrokes: [
      { d: 'M 56 42 L 56 76 C 56 92, 34 94, 28 84', start: [56, 42] },
      { d: 'M 56 26 L 56 28', start: [56, 26] },
    ],
  },
  {
    upper: 'K', lower: 'k', word: 'Kite', arabicWord: 'طائرة ورقية', arabicSound: 'ك', phoneticHint: '/k/',
    group: 3, isVowel: false, color: '#0D9488', softBg: '#F0FDFA', accentBg: '#CCFBF1', borderHex: '#5EEAD4',
    funFactAr: 'حرف K يمد ذراعيه في الهواء مثل طائرة ورقية Kite!',
    drawingIdeaAr: 'ارسم ذيلاً ملوّناً لطائرة ورقية بجانب حرف K!',
    findDistractors: ['K', 'H', 'X', 'k', 'h', 'K', 'R', 'k', 'K', 'x'],
    upperStrokes: [
      { d: 'M 28 14 L 28 86', start: [28, 14] },
      { d: 'M 72 14 L 28 54', start: [72, 14] },
      { d: 'M 42 42 L 74 86', start: [42, 42] },
    ],
    lowerStrokes: [
      { d: 'M 32 14 L 32 86', start: [32, 14] },
      { d: 'M 64 42 L 32 66', start: [64, 42] },
      { d: 'M 44 58 L 66 86', start: [44, 58] },
    ],
  },
  {
    upper: 'L', lower: 'l', word: 'Lion', arabicWord: 'أسد', arabicSound: 'ل', phoneticHint: '/l/',
    group: 3, isVowel: false, color: '#D97706', softBg: '#FFFBEB', accentBg: '#FEF3C7', borderHex: '#FCD34D',
    funFactAr: 'حرف L أسهل حرف: خط طويل لأسفل وخط صغير لليمين!',
    drawingIdeaAr: 'ارسم وجهاً مبتسماً للأسد فوق حرف L!',
    findDistractors: ['L', 'I', 'T', 'l', 'i', 'L', 'E', 'l', 'L', 'F'],
    upperStrokes: [
      { d: 'M 32 14 L 32 86 L 72 86', start: [32, 14] },
    ],
    lowerStrokes: [
      { d: 'M 50 14 L 50 86', start: [50, 14] },
    ],
  },
  {
    upper: 'M', lower: 'm', word: 'Monkey', arabicWord: 'قرد', arabicSound: 'م', phoneticHint: '/m/',
    group: 3, isVowel: false, color: '#9333EA', softBg: '#FAF5FF', accentBg: '#F3E8FF', borderHex: '#D8B4FE',
    funFactAr: 'حرف M يشبه جبلين عاليين أو أذني القرد اللطيف!',
    drawingIdeaAr: 'حوّل حرف M إلى جبال وشمس مشرقة خلفها!',
    findDistractors: ['M', 'W', 'N', 'm', 'n', 'M', 'w', 'm', 'M', 'V'],
    upperStrokes: [
      { d: 'M 18 86 L 18 14 L 50 62 L 82 14 L 82 86', start: [18, 86] },
    ],
    lowerStrokes: [
      { d: 'M 18 42 L 18 86', start: [18, 42] },
      { d: 'M 18 54 C 24 38, 48 38, 50 58 L 50 86', start: [18, 54] },
      { d: 'M 50 54 C 56 38, 80 38, 82 58 L 82 86', start: [50, 54] },
    ],
  },
  {
    upper: 'N', lower: 'n', word: 'Nest', arabicWord: 'عش', arabicSound: 'ن', phoneticHint: '/n/',
    group: 3, isVowel: false, color: '#16A34A', softBg: '#F0FDF4', accentBg: '#DCFCE7', borderHex: '#86EFAC',
    funFactAr: 'حرف N الصغير يشبه بوابة نفق أو عش طائر صغير.',
    drawingIdeaAr: 'ارسم عصافير صغيرة حول حرف N!',
    findDistractors: ['N', 'M', 'H', 'n', 'm', 'N', 'u', 'n', 'N', 'Z'],
    upperStrokes: [
      { d: 'M 24 86 L 24 14 L 76 86 L 76 14', start: [24, 86] },
    ],
    lowerStrokes: [
      { d: 'M 30 42 L 30 86', start: [30, 42] },
      { d: 'M 30 56 C 40 38, 70 40, 70 62 L 70 86', start: [30, 56] },
    ],
  },
  {
    upper: 'O', lower: 'o', word: 'Orange', arabicWord: 'برتقالة', arabicSound: 'أو / أُ', phoneticHint: '/ɔː/ · /ɒ/',
    group: 3, isVowel: true, color: '#EA580C', softBg: '#FFF7ED', accentBg: '#FFEDD5', borderHex: '#FDBA74',
    funFactAr: 'حرف O حرف متحرك مدوّر يشبه البرتقالة اللذيذة!',
    drawingIdeaAr: 'حوّل حرف O إلى شمس ساطعة أو برتقالة أو وجه ضاحك!',
    findDistractors: ['O', 'Q', 'C', 'o', 'c', 'O', 'a', 'o', 'O', 'G'],
    upperStrokes: [
      { d: 'M 50 14 C 18 14, 18 86, 50 86 C 82 86, 82 14, 50 14', start: [50, 14] },
    ],
    lowerStrokes: [
      { d: 'M 50 40 C 26 40, 26 86, 50 86 C 74 86, 74 40, 50 40', start: [50, 40] },
    ],
  },
  {
    upper: 'P', lower: 'p', word: 'Penguin', arabicWord: 'بطريق', arabicSound: 'بـ هوائية خفيفة', phoneticHint: '/p/',
    group: 4, isVowel: false, color: '#2563EB', softBg: '#EFF6FF', accentBg: '#DBEAFE', borderHex: '#93C5FD',
    funFactAr: 'عند نطق P يخرج هواء خفيف من الفم، كما في Penguin!',
    drawingIdeaAr: 'ارسم عينين ومنقاراً لحرف P ليصبح بطريقاً لطيفاً!',
    findDistractors: ['P', 'B', 'R', 'p', 'q', 'P', 'b', 'p', 'P', 'd'],
    upperStrokes: [
      { d: 'M 30 14 L 30 86', start: [30, 14] },
      { d: 'M 30 14 C 76 14, 76 54, 30 54', start: [30, 14] },
    ],
    lowerStrokes: [
      { d: 'M 32 40 L 32 94', start: [32, 40] },
      { d: 'M 32 52 C 44 38, 70 44, 70 62 C 70 80, 44 86, 32 72', start: [32, 52] },
    ],
  },
  {
    upper: 'Q', lower: 'q', word: 'Queen', arabicWord: 'ملكة', arabicSound: 'كْو', phoneticHint: '/kw/',
    group: 4, isVowel: false, color: '#BE185D', softBg: '#FDF2F8', accentBg: '#FCE7F3', borderHex: '#F9A8D4',
    funFactAr: 'حرف Q هو حرف O مع تاج أو ذيل صغير أنيق!',
    drawingIdeaAr: 'ضع تاجاً ذهبياً صغيراً فوق حرف Q!',
    findDistractors: ['Q', 'O', 'G', 'q', 'p', 'Q', 'g', 'q', 'Q', 'd'],
    upperStrokes: [
      { d: 'M 50 14 C 18 14, 18 82, 50 82 C 82 82, 82 14, 50 14', start: [50, 14] },
      { d: 'M 56 64 L 78 88', start: [56, 64] },
    ],
    lowerStrokes: [
      { d: 'M 64 52 C 52 38, 28 44, 28 62 C 28 80, 52 86, 64 72', start: [64, 52] },
      { d: 'M 64 40 L 64 94', start: [64, 40] },
    ],
  },
  {
    upper: 'R', lower: 'r', word: 'Rabbit', arabicWord: 'أرنب', arabicSound: 'ر', phoneticHint: '/r/',
    group: 4, isVowel: false, color: '#E11D48', softBg: '#FFF1F2', accentBg: '#FFE4E6', borderHex: '#FDA4AF',
    funFactAr: 'حرف R يشبه حرف P لكن له رجل صغيرة يقفز بها مثل الأرنب!',
    drawingIdeaAr: 'أضف أذنين طويلتين فوق حرف R ليصبح أرنباً!',
    findDistractors: ['R', 'P', 'B', 'r', 'n', 'R', 'K', 'r', 'R', 'v'],
    upperStrokes: [
      { d: 'M 28 14 L 28 86', start: [28, 14] },
      { d: 'M 28 14 C 74 14, 74 52, 28 52', start: [28, 14] },
      { d: 'M 48 52 L 74 86', start: [48, 52] },
    ],
    lowerStrokes: [
      { d: 'M 36 42 L 36 86', start: [36, 42] },
      { d: 'M 36 56 C 42 42, 60 38, 70 46', start: [36, 56] },
    ],
  },
  {
    upper: 'S', lower: 's', word: 'Sun', arabicWord: 'شمس', arabicSound: 'س', phoneticHint: '/s/',
    group: 4, isVowel: false, color: '#CA8A04', softBg: '#FEFCE8', accentBg: '#FEF9C3', borderHex: '#FDE047',
    funFactAr: 'حرف S يتلوّى كأفعى لطيفة أو موجة بحر جميلة.',
    drawingIdeaAr: 'حوّل حرف S إلى بجعة تسبح أو ثعبان مبتسم!',
    findDistractors: ['S', 'Z', 'C', 's', 'z', 'S', 'G', 's', 'S', 'c'],
    upperStrokes: [
      { d: 'M 70 24 C 58 10, 26 14, 28 32 C 30 50, 74 48, 72 70 C 70 88, 36 90, 24 76', start: [70, 24] },
    ],
    lowerStrokes: [
      { d: 'M 66 48 C 56 36, 30 40, 32 52 C 34 64, 68 62, 66 76 C 64 88, 38 88, 30 78', start: [66, 48] },
    ],
  },
  {
    upper: 'T', lower: 't', word: 'Train', arabicWord: 'قطار', arabicSound: 'ت', phoneticHint: '/t/',
    group: 4, isVowel: false, color: '#059669', softBg: '#ECFDF5', accentBg: '#D1FAE5', borderHex: '#6EE7B7',
    funFactAr: 'حرف T يشبه القطار الذي يحمل الحروف فوق سكته الحديدية!',
    drawingIdeaAr: 'ارسم عجلات ونافذة لتجعل حرف T شجرة أو قطاراً!',
    findDistractors: ['T', 'I', 'F', 't', 'f', 'T', 'L', 't', 'T', 'i'],
    upperStrokes: [
      { d: 'M 20 14 L 80 14', start: [20, 14] },
      { d: 'M 50 14 L 50 86', start: [50, 14] },
    ],
    lowerStrokes: [
      { d: 'M 48 16 L 48 76 C 48 86, 62 88, 68 82', start: [48, 16] },
      { d: 'M 30 42 L 66 42', start: [30, 42] },
    ],
  },
  {
    upper: 'U', lower: 'u', word: 'Umbrella', arabicWord: 'مظلة', arabicSound: 'أَ / يو', phoneticHint: '/ʌ/',
    group: 5, isVowel: true, color: '#4F46E5', softBg: '#EEF2FF', accentBg: '#E0E7FF', borderHex: '#A5B4FC',
    funFactAr: 'حرف U حرف متحرك (Vowel) يشبه الابتسامة أو المظلة المقلوبة.',
    drawingIdeaAr: 'ارسم قبعة مظلة وقطرات مطر حول حرف U!',
    findDistractors: ['U', 'V', 'N', 'u', 'n', 'U', 'v', 'u', 'U', 'W'],
    upperStrokes: [
      { d: 'M 26 14 L 26 62 C 26 90, 74 90, 74 62 L 74 14', start: [26, 14] },
    ],
    lowerStrokes: [
      { d: 'M 30 42 L 30 68 C 30 88, 66 88, 66 68 L 66 42', start: [30, 42] },
      { d: 'M 66 42 L 66 86', start: [66, 42] },
    ],
  },
  {
    upper: 'V', lower: 'v', word: 'Violin', arabicWord: 'كمان', arabicSound: 'فـ ثقيلة بهواء', phoneticHint: '/v/',
    group: 5, isVowel: false, color: '#7C3AED', softBg: '#F5F3FF', accentBg: '#EDE9FE', borderHex: '#C4B5FD',
    funFactAr: 'حرف V يشبه إشارة النصر أو قمة الجبل المقلوبة.',
    drawingIdeaAr: 'حوّل حرف V إلى قمع آيس كريم أو أذني ثعلب!',
    findDistractors: ['V', 'U', 'W', 'v', 'u', 'V', 'Y', 'v', 'V', 'A'],
    upperStrokes: [
      { d: 'M 22 14 L 50 86', start: [22, 14] },
      { d: 'M 78 14 L 50 86', start: [78, 14] },
    ],
    lowerStrokes: [
      { d: 'M 28 42 L 50 86', start: [28, 42] },
      { d: 'M 72 42 L 50 86', start: [72, 42] },
    ],
  },
  {
    upper: 'W', lower: 'w', word: 'Whale', arabicWord: 'حوت', arabicSound: 'و', phoneticHint: '/w/',
    group: 5, isVowel: false, color: '#0284C7', softBg: '#F0F9FF', accentBg: '#E0F2FE', borderHex: '#7DD3FC',
    funFactAr: 'حرف W يشبه حرفي V معاً وأمواج البحر التي يسبح فيها الحوت.',
    drawingIdeaAr: 'ارسم أمواجاً زرقاء وحوتاً صغيراً فوق حرف W!',
    findDistractors: ['W', 'M', 'V', 'w', 'm', 'W', 'v', 'w', 'W', 'U'],
    upperStrokes: [
      { d: 'M 14 14 L 30 86 L 50 40 L 70 86 L 86 14', start: [14, 14] },
    ],
    lowerStrokes: [
      { d: 'M 18 42 L 32 86 L 50 52 L 68 86 L 82 42', start: [18, 42] },
    ],
  },
  {
    upper: 'X', lower: 'x', word: 'Xylophone', arabicWord: 'زيلوفون (آلة موسيقية)', arabicSound: 'كس / ز', phoneticHint: '/ks/ · /z/',
    group: 5, isVowel: false, color: '#DB2777', softBg: '#FDF2F8', accentBg: '#FCE7F3', borderHex: '#F9A8D4',
    funFactAr: 'حرف X يُنطق (كس) مثل Box، وفي أول كلمة Xylophone يُنطق (ز)!',
    drawingIdeaAr: 'ارسم نجمةً أو عصا موسيقى فوق تقاطع حرف X!',
    findDistractors: ['X', 'K', 'Z', 'x', 'k', 'X', 'v', 'x', 'X', 'Y'],
    upperStrokes: [
      { d: 'M 24 14 L 76 86', start: [24, 14] },
      { d: 'M 76 14 L 24 86', start: [76, 14] },
    ],
    lowerStrokes: [
      { d: 'M 30 42 L 70 86', start: [30, 42] },
      { d: 'M 70 42 L 30 86', start: [70, 42] },
    ],
  },
  {
    upper: 'Y', lower: 'y', word: 'Yacht', arabicWord: 'يخت', arabicSound: 'ي', phoneticHint: '/j/',
    group: 5, isVowel: false, color: '#0D9488', softBg: '#F0FDFA', accentBg: '#CCFBF1', borderHex: '#5EEAD4',
    funFactAr: 'حرف Y يشبه أغصان الشجرة التي ترفع ذراعيها للسماء.',
    drawingIdeaAr: 'أضف أوراقاً خضراء ليصبح حرف Y شجرة صغيرة!',
    findDistractors: ['Y', 'V', 'X', 'y', 'v', 'Y', 'g', 'y', 'Y', 'j'],
    upperStrokes: [
      { d: 'M 24 14 L 50 52', start: [24, 14] },
      { d: 'M 76 14 L 50 52', start: [76, 14] },
      { d: 'M 50 52 L 50 86', start: [50, 52] },
    ],
    lowerStrokes: [
      { d: 'M 28 42 L 50 74', start: [28, 42] },
      { d: 'M 72 42 L 42 94', start: [72, 42] },
    ],
  },
  {
    upper: 'Z', lower: 'z', word: 'Zebra', arabicWord: 'حمار وحشي', arabicSound: 'ز', phoneticHint: '/z/',
    group: 5, isVowel: false, color: '#334155', softBg: '#F8FAFC', accentBg: '#E2E8F0', borderHex: '#CBD5E1',
    funFactAr: 'آخر حرف في الأبجدية! خطوطه تشبه خطوط الحمار الوحشي Zebra.',
    drawingIdeaAr: 'لوّن خطوط حرف Z بالأبيض والأسود مثل Zebra!',
    findDistractors: ['Z', 'S', 'N', 'z', 's', 'Z', 'x', 'z', 'Z', 'X'],
    upperStrokes: [
      { d: 'M 24 14 L 76 14 L 24 86 L 76 86', start: [24, 14] },
    ],
    lowerStrokes: [
      { d: 'M 30 42 L 70 42 L 30 86 L 70 86', start: [30, 42] },
    ],
  },
];

export const LETTER_MAP: Record<string, LetterData> = Object.fromEntries(
  ALPHABET.map((l) => [l.upper, l])
);

export function speakLetter(text: string) {
  if (typeof window === 'undefined') return;
  import('../utils/interactiveAudio')
    .then((mod) => {
      mod.speakEnglish(text, true);
    })
    .catch(() => {
      if (!('speechSynthesis' in window)) return;
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = 'en-US';
        utter.rate = 0.85;
        utter.pitch = 1.1;
        utter.volume = 1;
        window.speechSynthesis.speak(utter);
      } catch {
        // ignore speech errors on restricted devices
      }
    });
}
