export type ActivityKey = 'learn' | 'trace' | 'color' | 'hunt' | 'quiz';
export type CharacterVoiceId = 'girl' | 'child' | 'owl' | 'hero';
export type SpeakMode = 'both' | 'letter' | 'word';

export type LetterProgress = Partial<Record<ActivityKey, boolean>>;

export interface InteractiveProgressData {
  letters: Record<string, LetterProgress>;
  soundEnabled: boolean;
  calmMode: boolean;
  volume: number; // 0 to 1 (default 1 = loud & clear)
  characterVoice: CharacterVoiceId;
  useNaturalVoice: boolean; // uses /api/tts HD character voices with instant cache + Web Speech fallback
  speakMode: SpeakMode; // 'both' (letter + word), 'letter' (letter only), 'word' (word only)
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
    pitch: 1.2,
    rate: 0.9,
    preferGender: 'female',
  },
  {
    id: 'child',
    nameAr: 'نجم صغير',
    roleAr: 'صوت طفل لطيف ومشجّع',
    emoji: '🧒',
    color: '#0284C7',
    softBg: '#F0F9FF',
    pitch: 1.32,
    rate: 0.93,
    preferGender: 'female',
  },
  {
    id: 'owl',
    nameAr: 'البومة الحكيمة',
    roleAr: 'صوت هادئ وبطيء (مثالي لصعوبات التعلّم)',
    emoji: '🦉',
    color: '#7C3AED',
    softBg: '#F5F3FF',
    pitch: 0.82,
    rate: 0.78,
    preferGender: 'male',
  },
  {
    id: 'hero',
    nameAr: 'الكابتن نجم',
    roleAr: 'صوت حماسي قوي ومرتفع',
    emoji: '🦸',
    color: '#059669',
    softBg: '#ECFDF5',
    pitch: 0.98,
    rate: 0.92,
    preferGender: 'male',
  },
];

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
  if (speakMode === 'both' || speakMode === 'letter' || speakMode === 'word') {
    liveSpeakMode = speakMode;
  }
}

export function getLiveSpeakMode(): SpeakMode {
  return liveSpeakMode;
}

/**
 * Formats what should be spoken for a letter according to the user's global speakMode setting:
 * - 'letter': speaks ONLY the letter (e.g. "A")
 * - 'word': speaks ONLY the word (e.g. "Apple")
 * - 'both': speaks letter + word (e.g. "A, Apple")
 */
export function formatLetterSpeech(
  upper: string,
  word: string,
  overrideMode?: SpeakMode
): string {
  const mode = overrideMode || liveSpeakMode;
  if (mode === 'letter') return upper;
  if (mode === 'word') return word;
  return `${upper}, ${word}`;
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
      parsed.speakMode === 'letter' || parsed.speakMode === 'word' || parsed.speakMode === 'both'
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

function pickBestSystemVoice(preferGender: 'female' | 'male'): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  const enVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('en'));
  if (!enVoices.length) return voices[0] || null;

  const femaleHints = ['samantha', 'aria', 'zira', 'victoria', 'google us english', 'karen', 'ava', 'jenny'];
  const maleHints = ['daniel', 'alex', 'david', 'mark', 'fred', 'guy', 'google uk english male', 'ryan'];
  const hints = preferGender === 'female' ? femaleHints : maleHints;

  const match = enVoices.find((v) =>
    hints.some((h) => v.name.toLowerCase().includes(h))
  );
  return match || enVoices[0] || null;
}

function speakWithBrowser(text: string, character: CharacterVoiceMeta, slow: boolean): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window) || liveVolume <= 0.01) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'en-US';
    const sysVoice = pickBestSystemVoice(character.preferGender);
    if (sysVoice) utter.voice = sysVoice;
    utter.volume = Math.max(0.15, Math.min(1, liveVolume));
    utter.rate = slow ? Math.min(0.68, character.rate * 0.78) : character.rate;
    utter.pitch = character.pitch;
    window.speechSynthesis.speak(utter);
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
 * Plays crisp character speech for English letters/words (or Arabic character intros).
 * Uses high-volume cached HD voice from /api/tts when enabled, with instant Web Speech fallback.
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

  // Play instant browser speech if network request takes a moment? Better: try HD TTS and fallback on error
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
    girl: 'أهلاً يا بطل! أنا نجمة، هساعدك تتعلم الحروف الإنجليزية بصوت واضح وممتع!',
    child: 'يلا بينا نلعب ونتعلم حروف إيه بي سي سوا يا صاحبي!',
    owl: 'مرحباً يا صغيري، أنا البومة الحكيمة. سنتعلم الحروف بهدوء وخطوة بخطوة!',
    hero: 'استعد يا بطل! النهاردة هنتعلم الحروف ونكسب نجوم كتير جداً!',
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
      speakEnglish('Hello little star! Let us learn ABC together!', enabled, false, charId);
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
      speakEnglish('Hello little star! Let us learn ABC together!', enabled, false, charId);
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
