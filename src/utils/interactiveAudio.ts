export type ActivityKey = 'learn' | 'trace' | 'color' | 'hunt' | 'quiz';
export type CharacterVoiceId = 'girl' | 'child' | 'owl' | 'hero';
export type SpeakMode = 'both' | 'letter' | 'phonics' | 'word';

export type LetterProgress = Partial<Record<ActivityKey, boolean>>;

export interface InteractiveProgressData {
  letters: Record<string, LetterProgress>;
  soundEnabled: boolean;
  calmMode: boolean;
  volume: number; // 0 to 1 (default 1 = loud & clear)
  characterVoice: CharacterVoiceId;
  useNaturalVoice: boolean; // uses /api/tts HD character voices with instant cache + Web Speech fallback
  speakMode: SpeakMode; // 'both' (letter + word), 'letter' (letter name), 'phonics' (letter sound), 'word' (word only)
  gamesPlayed: number;
  bestQuizStreak: number;
}

export interface CharacterVoiceMeta {
  id: CharacterVoiceId;
  nameAr: string;
  roleAr: string;
  emoji: string;
  color: string;
  softBg: string;
  pitch: number;
  rate: number;
  preferGender: 'female' | 'male';
}

export const CHARACTER_VOICES: CharacterVoiceMeta[] = [
  {
    id: 'girl',
    nameAr: 'نجمة مرحة',
    roleAr: 'صوت بنت واضحة ومبهجة',
    emoji: '👧',
    color: '#E11D48',
    softBg: '#FFF1F2',
    pitch: 1.08,
    rate: 0.88,
    preferGender: 'female',
  },
  {
    id: 'child',
    nameAr: 'نجم صغير',
    roleAr: 'صوت طفل لطيف ومشجّع',
    emoji: '🧒',
    color: '#0284C7',
    softBg: '#F0F9FF',
    pitch: 1.18,
    rate: 0.9,
    preferGender: 'female',
  },
  {
    id: 'owl',
    nameAr: 'البومة الحكيمة',
    roleAr: 'صوت هادئ وبطيء (مثالي لصعوبات التعلّم)',
    emoji: '🦉',
    color: '#7C3AED',
    softBg: '#F5F3FF',
    pitch: 0.9,
    rate: 0.76,
    preferGender: 'male',
  },
  {
    id: 'hero',
    nameAr: 'الكابتن نجم',
    roleAr: 'صوت واضح وحماسي',
    emoji: '🦸',
    color: '#059669',
    softBg: '#ECFDF5',
    pitch: 0.98,
    rate: 0.88,
    preferGender: 'male',
  },
];

/**
 * Accurate English Phonics pronunciation map for every letter A–Z.
 *
 * IMPORTANT: Browser Web Speech TTS mispronounces fake phonetic spellings like
 * "kuh", "buh", "fff", "sss", "mmm" (often spelling them out as "F-F-F" or saying
 * gibberish). Instead, we pair each letter with a crisp, real English anchor word
 * that genuinely starts with (or clearly demonstrates) its primary phonics sound,
 * spoken ONCE cleanly with zero awkward repetition.
 */
export interface LetterPhonicsInfo {
  soundLabelAr: string; // Short Arabic sound cue shown to kids (e.g., "كْـ")
  explainAr: string; // Concise Arabic phonics explanation
  exampleWord: string; // Real English word that accurately demonstrates the primary sound
  speakCue: string; // Clean non-repetitive phrase for isolated phonics listening
  speakWithWord: string; // Clear letter + real sound anchor word ("C, as in cat")
  ipa: string;
}

export const LETTER_PHONICS_MAP: Record<string, LetterPhonicsInfo> = {
  A: { soundLabelAr: 'آ / أَ', explainAr: 'صوت حرف A القصير مفتوح مثل بداية كلمة Apple', exampleWord: 'Apple', speakCue: 'Apple', speakWithWord: 'A, as in apple', ipa: '/æ/' },
  B: { soundLabelAr: 'بْـ', explainAr: 'صوت حرف B مثل بداية كلمة Ball', exampleWord: 'Ball', speakCue: 'Ball', speakWithWord: 'B, as in ball', ipa: '/b/' },
  C: { soundLabelAr: 'كْـ', explainAr: 'صوت حرف C الأساسي يُنطق (ك) مثل بداية Cat', exampleWord: 'Cat', speakCue: 'Cat', speakWithWord: 'C, as in cat', ipa: '/k/' },
  D: { soundLabelAr: 'دْ', explainAr: 'صوت حرف D مثل بداية كلمة Dog', exampleWord: 'Dog', speakCue: 'Dog', speakWithWord: 'D, as in dog', ipa: '/d/' },
  E: { soundLabelAr: 'إِ / إِه', explainAr: 'صوت حرف E القصير مثل بداية كلمة Elephant', exampleWord: 'Elephant', speakCue: 'Elephant', speakWithWord: 'E, as in elephant', ipa: '/ɛ/' },
  F: { soundLabelAr: 'فْـ', explainAr: 'صوت حرف F يُنطق بهواء خفيف مثل بداية Fish', exampleWord: 'Fish', speakCue: 'Fish', speakWithWord: 'F, as in fish', ipa: '/f/' },
  G: { soundLabelAr: 'جـ قاهرية / دج', explainAr: 'صوته الأساسي (جـ قاهرية) مثل Goat، ويُنطق (دج) في Giraffe', exampleWord: 'Goat', speakCue: 'Goat', speakWithWord: 'G, as in goat', ipa: '/ɡ/ · /dʒ/' },
  H: { soundLabelAr: 'هْـ', explainAr: 'صوت حرف H مثل نفس خفيف في بداية House', exampleWord: 'House', speakCue: 'House', speakWithWord: 'H, as in house', ipa: '/h/' },
  I: { soundLabelAr: 'إِ قصيرة / آي', explainAr: 'صوته القصير (إِ) مثل Ink، والطويل (آي) مثل Ice Cream', exampleWord: 'Ink', speakCue: 'Ink', speakWithWord: 'I, as in ink', ipa: '/ɪ/ · /aɪ/' },
  J: { soundLabelAr: 'دج', explainAr: 'صوت حرف J مثل الجيم المعطّشة في بداية Juice', exampleWord: 'Juice', speakCue: 'Juice', speakWithWord: 'J, as in juice', ipa: '/dʒ/' },
  K: { soundLabelAr: 'كْـ', explainAr: 'صوت حرف K مثل بداية كلمة Kite', exampleWord: 'Kite', speakCue: 'Kite', speakWithWord: 'K, as in kite', ipa: '/k/' },
  L: { soundLabelAr: 'لْـ', explainAr: 'صوت حرف L بطرف اللسان للأعلى مثل بداية Lion', exampleWord: 'Lion', speakCue: 'Lion', speakWithWord: 'L, as in lion', ipa: '/l/' },
  M: { soundLabelAr: 'مْـ', explainAr: 'صوت حرف M بإغلاق الشفتين مثل بداية Monkey', exampleWord: 'Monkey', speakCue: 'Monkey', speakWithWord: 'M, as in monkey', ipa: '/m/' },
  N: { soundLabelAr: 'نْـ', explainAr: 'صوت حرف N من الأنف مثل بداية Nest', exampleWord: 'Nest', speakCue: 'Nest', speakWithWord: 'N, as in nest', ipa: '/n/' },
  O: { soundLabelAr: 'أو / آ', explainAr: 'صوت حرف O القصير مفتوح ودائري مثل بداية Orange', exampleWord: 'Orange', speakCue: 'Orange', speakWithWord: 'O, as in orange', ipa: '/ɒ/ · /ɔː/' },
  P: { soundLabelAr: 'بْـ بهواء', explainAr: 'صوت حرف P بدفعة هواء خفيفة من الشفتين مثل Penguin', exampleWord: 'Penguin', speakCue: 'Penguin', speakWithWord: 'P, as in penguin', ipa: '/p/' },
  Q: { soundLabelAr: 'كْو', explainAr: 'صوت حرف Q يُنطق (كْو) مع حرف U مثل Queen', exampleWord: 'Queen', speakCue: 'Queen', speakWithWord: 'Q, as in queen', ipa: '/kw/' },
  R: { soundLabelAr: 'رْ', explainAr: 'صوت حرف R بتدوير الشفتين قليلًا مثل Rabbit', exampleWord: 'Rabbit', speakCue: 'Rabbit', speakWithWord: 'R, as in rabbit', ipa: '/r/' },
  S: { soundLabelAr: 'سْـ', explainAr: 'صوت حرف S مثل بداية كلمة Sun', exampleWord: 'Sun', speakCue: 'Sun', speakWithWord: 'S, as in sun', ipa: '/s/' },
  T: { soundLabelAr: 'تْـ', explainAr: 'صوت حرف T واضح وقصير مثل بداية Train', exampleWord: 'Train', speakCue: 'Train', speakWithWord: 'T, as in train', ipa: '/t/' },
  U: { soundLabelAr: 'أَ قصيرة', explainAr: 'صوت حرف U القصير مثل بداية كلمة Umbrella', exampleWord: 'Umbrella', speakCue: 'Umbrella', speakWithWord: 'U, as in umbrella', ipa: '/ʌ/' },
  V: { soundLabelAr: 'فـ ثقيلة بهواء', explainAr: 'صوت حرف V باهتزاز الشفة السفلى مثل بداية Violin', exampleWord: 'Violin', speakCue: 'Violin', speakWithWord: 'V, as in violin', ipa: '/v/' },
  W: { soundLabelAr: 'وْ', explainAr: 'صوت حرف W بضم الشفتين مثل بداية Whale', exampleWord: 'Whale', speakCue: 'Whale', speakWithWord: 'W, as in whale', ipa: '/w/' },
  X: { soundLabelAr: 'كْس / زْ', explainAr: 'يُنطق (كْس) في آخر Box، و(زْ) في أول Xylophone', exampleWord: 'Box', speakCue: 'Box', speakWithWord: 'X, as in box', ipa: '/ks/ · /z/' },
  Y: { soundLabelAr: 'يْـ', explainAr: 'صوت حرف Y في أول الكلمة يُنطق (يْـ) مثل Yacht', exampleWord: 'Yacht', speakCue: 'Yacht', speakWithWord: 'Y, as in yacht', ipa: '/j/' },
  Z: { soundLabelAr: 'زْ', explainAr: 'صوت حرف Z مثل بداية كلمة Zebra', exampleWord: 'Zebra', speakCue: 'Zebra', speakWithWord: 'Z, as in zebra', ipa: '/z/' },
};

const STORAGE_KEY = 'little-stars-interactive-progress-v1';

export const ACTIVITY_KEYS: ActivityKey[] = ['learn', 'trace', 'color', 'hunt', 'quiz'];

export const DEFAULT_PROGRESS: InteractiveProgressData = {
  letters: {},
  soundEnabled: true,
  calmMode: false,
  volume: 1,
  characterVoice: 'girl',
  useNaturalVoice: false,
  speakMode: 'both',
  gamesPlayed: 0,
  bestQuizStreak: 0,
};

// Runtime audio state kept in sync so every button/game automatically respects volume, character & speakMode choice
let liveVolume = 1;
let liveCharacter: CharacterVoiceId = 'girl';
let liveNaturalVoice = false;
let liveSpeakMode: SpeakMode = 'both';

export function syncAudioPreferences(
  volume: number,
  characterVoice: CharacterVoiceId,
  useNaturalVoice: boolean,
  speakMode?: SpeakMode
): void {
  liveVolume = Math.max(0, Math.min(1, volume));
  liveCharacter = characterVoice;
  liveNaturalVoice = useNaturalVoice;
  if (
    speakMode === 'both' ||
    speakMode === 'letter' ||
    speakMode === 'phonics' ||
    speakMode === 'word'
  ) {
    liveSpeakMode = speakMode;
  }
}

export function getLiveSpeakMode(): SpeakMode {
  return liveSpeakMode;
}

/**
 * Formats what should be spoken for a letter according to the user's global speakMode setting:
 * - 'letter': speaks ONLY the letter name (e.g. "C")
 * - 'phonics': speaks the letter with its real sound anchor word (e.g. "C, as in cat")
 * - 'word': speaks ONLY the word (e.g. "Cat")
 * - 'both': speaks letter name + word cleanly (e.g. "C, Cat") — never inserts repeated fake cues!
 */
export function formatLetterSpeech(
  upper: string,
  word: string,
  overrideMode?: SpeakMode
): string {
  const mode = overrideMode || liveSpeakMode;
  const key = upper.toUpperCase();
  const phonics = LETTER_PHONICS_MAP[key];
  if (mode === 'letter') return key;
  if (mode === 'phonics') return phonics ? phonics.speakWithWord : `${key}, as in ${word}`;
  if (mode === 'word') return word;
  return `${key}, ${word}`;
}

export function loadInteractiveProgress(): InteractiveProgressData {
  if (typeof window === 'undefined') return DEFAULT_PROGRESS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<InteractiveProgressData>;
    const vol =
      typeof parsed.volume === 'number'
        ? Math.max(0, Math.min(1, parsed.volume))
        : 1;
    const voice: CharacterVoiceId = CHARACTER_VOICES.some((v) => v.id === parsed.characterVoice)
      ? (parsed.characterVoice as CharacterVoiceId)
      : 'girl';
    const speakMode: SpeakMode =
      parsed.speakMode === 'letter' ||
      parsed.speakMode === 'phonics' ||
      parsed.speakMode === 'word' ||
      parsed.speakMode === 'both'
        ? parsed.speakMode
        : 'both';
    const data: InteractiveProgressData = {
      letters: parsed.letters && typeof parsed.letters === 'object' ? parsed.letters : {},
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
      calmMode: typeof parsed.calmMode === 'boolean' ? parsed.calmMode : false,
      volume: vol,
      characterVoice: voice,
      useNaturalVoice: typeof parsed.useNaturalVoice === 'boolean' ? parsed.useNaturalVoice : false,
      speakMode,
      gamesPlayed: typeof parsed.gamesPlayed === 'number' ? parsed.gamesPlayed : 0,
      bestQuizStreak: typeof parsed.bestQuizStreak === 'number' ? parsed.bestQuizStreak : 0,
    };
    syncAudioPreferences(data.volume, data.characterVoice, data.useNaturalVoice, data.speakMode);
    return data;
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveInteractiveProgress(data: InteractiveProgressData): void {
  syncAudioPreferences(data.volume, data.characterVoice, data.useNaturalVoice, data.speakMode);
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // ignore quota errors
  }
}

export function getLetterStarCount(progress: InteractiveProgressData, upper: string): number {
  const lp = progress.letters[upper];
  if (!lp) return 0;
  return ACTIVITY_KEYS.filter((k) => Boolean(lp[k])).length;
}

export function getTotalStars(progress: InteractiveProgressData): number {
  return Object.keys(progress.letters).reduce(
    (sum, upper) => sum + getLetterStarCount(progress, upper),
    0
  );
}

export function getCompletedLettersCount(progress: InteractiveProgressData): number {
  return Object.keys(progress.letters).filter(
    (upper) => getLetterStarCount(progress, upper) === ACTIVITY_KEYS.length
  ).length;
}

let sharedAudioCtx: AudioContext | null = null;
const ttsBlobUrlCache = new Map<string, string>();
let activeHtmlAudio: HTMLAudioElement | null = null;

// Pre-warm speech synthesis voice list on load so the very first click gets a crisp natural voice
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  try {
    window.speechSynthesis.getVoices();
    window.speechSynthesis.onvoiceschanged = () => {
      window.speechSynthesis.getVoices();
    };
  } catch {
    // ignore
  }
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  try {
    if (!sharedAudioCtx) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return null;
      sharedAudioCtx = new Ctx();
    }
    if (sharedAudioCtx.state === 'suspended') {
      sharedAudioCtx.resume().catch(() => {});
    }
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

function playTone(
  freq: number,
  durationSec: number,
  type: OscillatorType = 'sine',
  gainPeak = 0.28,
  delaySec = 0
) {
  if (liveVolume <= 0.01) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const scaledPeak = Math.min(0.45, gainPeak * liveVolume);
  const now = ctx.currentTime + delaySec;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.002, scaledPeak), now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, now + durationSec);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + durationSec + 0.02);
}

export function playPop(enabled: boolean): void {
  if (!enabled) return;
  playTone(587.33, 0.1, 'sine', 0.26, 0);
  playTone(880, 0.09, 'triangle', 0.2, 0.03);
}

export function playSuccess(enabled: boolean): void {
  if (!enabled) return;
  playTone(523.25, 0.18, 'triangle', 0.3, 0);
  playTone(659.25, 0.18, 'triangle', 0.3, 0.08);
  playTone(783.99, 0.28, 'triangle', 0.32, 0.16);
}

export function playTryAgain(enabled: boolean): void {
  if (!enabled) return;
  playTone(293.66, 0.16, 'sine', 0.2, 0);
  playTone(246.94, 0.24, 'sine', 0.18, 0.11);
}

export function playFanfare(enabled: boolean): void {
  if (!enabled) return;
  const seq = [523.25, 659.25, 783.99, 1046.5];
  seq.forEach((f, idx) => {
    playTone(f, idx === seq.length - 1 ? 0.4 : 0.18, 'triangle', 0.32, idx * 0.09);
  });
}

function scoreVoice(v: SpeechSynthesisVoice, preferGender: 'female' | 'male'): number {
  const name = v.name.toLowerCase();
  const lang = v.lang.toLowerCase();
  if (!lang.startsWith('en')) return -1000;

  let score = 0;
  if (lang === 'en-us') score += 30;
  else if (lang === 'en-gb') score += 26;
  else score += 12;

  // Strongly prefer natural/neural/cloud-quality voices
  if (name.includes('natural')) score += 45;
  if (name.includes('neural')) score += 40;
  if (name.includes('online')) score += 25;
  if (name.includes('enhanced')) score += 22;
  if (name.includes('premium')) score += 20;
  if (name.includes('google us english')) score += 38;
  if (name.includes('google uk english')) score += 30;

  // Avoid robotic/novelty voices
  if (
    name.includes('espeak') ||
    name.includes('compact') ||
    name.includes('zarvox') ||
    name.includes('albert') ||
    name.includes('boing') ||
    name.includes('whisper') ||
    name.includes('bahh')
  ) {
    score -= 80;
  }

  const femaleHints = ['samantha', 'aria', 'jenny', 'ava', 'allison', 'zira', 'victoria', 'karen', 'google us english', 'sonia', 'libby'];
  const maleHints = ['daniel', 'alex', 'guy', 'ryan', 'andrew', 'david', 'mark', 'google uk english male'];
  const preferred = preferGender === 'female' ? femaleHints : maleHints;
  if (preferred.some((h) => name.includes(h))) score += 22;

  return score;
}

function pickBestSystemVoice(preferGender: 'female' | 'male'): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  const ranked = voices
    .map((v) => ({ v, score: scoreVoice(v, preferGender) }))
    .filter((item) => item.score > -500)
    .sort((a, b) => b.score - a.score);
  return ranked[0]?.v || voices.find((v) => v.lang.toLowerCase().startsWith('en')) || voices[0] || null;
}

let lastSpokenAt = 0;
let lastSpokenText = '';

function speakWithBrowser(text: string, character: CharacterVoiceMeta, slow: boolean): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window) || liveVolume <= 0.01) return;
  const clean = text.trim();
  if (!clean) return;
  // Prevent accidental double-trigger repetition when a button/drag fires twice rapidly
  const now = Date.now();
  if (clean === lastSpokenText && now - lastSpokenAt < 380) return;
  lastSpokenAt = now;
  lastSpokenText = clean;

  try {
    const synth = window.speechSynthesis;
    if (synth.speaking || synth.pending) {
      synth.cancel();
    }
    const utter = new SpeechSynthesisUtterance(clean);
    utter.lang = 'en-US';
    const sysVoice = pickBestSystemVoice(character.preferGender);
    if (sysVoice) {
      utter.voice = sysVoice;
      utter.lang = sysVoice.lang || 'en-US';
    }
    utter.volume = Math.max(0.25, Math.min(1, liveVolume));
    utter.rate = slow ? Math.min(0.72, character.rate * 0.8) : character.rate;
    // Keep pitch natural so pronunciation stays crisp and accurate
    utter.pitch = Math.max(0.92, Math.min(1.12, character.pitch));
    if (synth.paused) synth.resume();
    synth.speak(utter);
  } catch {
    // ignore speech errors on restricted devices
  }
}

function base64ToBlobUrl(b64: string, mime: string): string {
  const binary = window.atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  const blob = new Blob([bytes.buffer], { type: mime || 'audio/wav' });
  return URL.createObjectURL(blob);
}

/**
 * Plays crisp character speech for English letters/words.
 * Uses high-volume cached HD voice from /api/tts when enabled, with scored natural Web Speech fallback.
 */
export function speakEnglish(
  text: string,
  enabled: boolean,
  slow = false,
  overrideCharacter?: CharacterVoiceId
): void {
  if (!enabled || liveVolume <= 0.01 || typeof window === 'undefined') return;
  const charId = overrideCharacter || liveCharacter;
  const meta = CHARACTER_VOICES.find((v) => v.id === charId) || CHARACTER_VOICES[0];

  if (activeHtmlAudio) {
    activeHtmlAudio.pause();
    activeHtmlAudio = null;
  }

  if (!liveNaturalVoice) {
    speakWithBrowser(text, meta, slow);
    return;
  }

  const cacheKey = `${charId}::en-US::${text}`;
  const cachedUrl = ttsBlobUrlCache.get(cacheKey);
  if (cachedUrl) {
    const audio = new Audio(cachedUrl);
    audio.volume = Math.max(0.1, Math.min(1, liveVolume));
    audio.playbackRate = slow ? 0.8 : 1.0;
    activeHtmlAudio = audio;
    audio.play().catch(() => speakWithBrowser(text, meta, slow));
    return;
  }

  fetch('/api/tts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ voiceMode: charId, language: 'en-US', script: text }),
  })
    .then(async (res) => {
      if (!res.ok) throw new Error('TTS unavailable');
      const data = (await res.json()) as { audioBase64?: string; mimeType?: string };
      if (!data.audioBase64) throw new Error('Empty audio');
      const url = base64ToBlobUrl(data.audioBase64, data.mimeType || 'audio/wav');
      ttsBlobUrlCache.set(cacheKey, url);
      const audio = new Audio(url);
      audio.volume = Math.max(0.1, Math.min(1, liveVolume));
      audio.playbackRate = slow ? 0.8 : 1.0;
      activeHtmlAudio = audio;
      await audio.play();
    })
    .catch(() => {
      speakWithBrowser(text, meta, slow);
    });
}

/**
 * Plays a single, accurate, non-repetitive English phonics pronunciation for a letter.
 * Uses a real example word (e.g. "C, as in cat", "G, as in goat", "X, as in box")
 * so browser TTS never spells out fake letter strings like "F-F-F" or says "kuh".
 */
export function speakLetterPhonics(
  upper: string,
  enabled: boolean,
  withExampleWord = true,
  slow = false
): void {
  const info = LETTER_PHONICS_MAP[upper.toUpperCase()];
  if (!info) {
    speakEnglish(upper, enabled, slow);
    return;
  }
  speakEnglish(withExampleWord ? info.speakWithWord : info.speakCue, enabled, slow);
}

/**
 * Plays a short lively Arabic greeting from any book character (used in Character Voice Picker preview).
 */
export function previewCharacterGreeting(
  charId: CharacterVoiceId,
  enabled: boolean,
  onDone?: () => void
): void {
  if (!enabled || liveVolume <= 0.01) {
    onDone?.();
    return;
  }
  const greetings: Record<CharacterVoiceId, string> = {
    girl: 'أهلًا يا بطل! أنا نجمة، سأساعدك على تعلّم الحروف الإنجليزية بصوت واضح وممتع!',
    child: 'هيّا نلعب ونتعلّم حروف إيه بي سي معًا يا صديقي!',
    owl: 'مرحبًا يا صغيري، أنا البومة الحكيمة. سنتعلّم الحروف بهدوء وخطوة بخطوة!',
    hero: 'استعد يا بطل! اليوم سنتعلّم الحروف وأصواتها ونجمع نجومًا كثيرة!',
  };
  const cacheKey = `${charId}::ar-EG::${greetings[charId]}`;
  const cachedUrl = ttsBlobUrlCache.get(cacheKey);
  if (cachedUrl) {
    if (activeHtmlAudio) activeHtmlAudio.pause();
    const audio = new Audio(cachedUrl);
    audio.volume = Math.max(0.1, Math.min(1, liveVolume));
    audio.onended = () => onDone?.();
    activeHtmlAudio = audio;
    audio.play().catch(() => {
      speakEnglish('Hello little star! Let us learn ABC sounds together!', enabled, false, charId);
      onDone?.();
    });
    return;
  }

  fetch('/api/tts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ voiceMode: charId, language: 'ar-EG', script: greetings[charId] }),
  })
    .then(async (res) => {
      if (!res.ok) throw new Error('TTS unavailable');
      const data = (await res.json()) as { audioBase64?: string; mimeType?: string };
      if (!data.audioBase64) throw new Error('Empty audio');
      const url = base64ToBlobUrl(data.audioBase64, data.mimeType || 'audio/wav');
      ttsBlobUrlCache.set(cacheKey, url);
      if (activeHtmlAudio) activeHtmlAudio.pause();
      const audio = new Audio(url);
      audio.volume = Math.max(0.1, Math.min(1, liveVolume));
      audio.onended = () => onDone?.();
      activeHtmlAudio = audio;
      await audio.play();
    })
    .catch(() => {
      speakEnglish('Hello little star! Let us learn ABC sounds together!', enabled, false, charId);
      onDone?.();
    });
}

export function deterministicShuffle<T>(arr: T[], seedStr: string): T[] {
  const out = [...arr];
  let h = 0;
  for (let i = 0; i < seedStr.length; i++) {
    h = (h * 37 + seedStr.charCodeAt(i)) % 100003;
  }
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.abs(h + i * 97 + i * i * 23) % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
