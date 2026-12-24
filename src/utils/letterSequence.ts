import { ALPHABET, type LetterData } from '../data/alphabet';

/** Friendly non-letter symbols used gently when a child is still on letter A (index 0) and knows no other letters yet. */
export const EARLY_SHAPES = ['★', '●', '▲', '◆'] as const;

export function seededIndex(seedStr: string, max: number, salt: number): number {
  if (max <= 0) return 0;
  let h = 0;
  for (let i = 0; i < seedStr.length; i++) {
    h = (h * 31 + seedStr.charCodeAt(i)) % 100000;
  }
  return Math.abs(h + salt * 73 + salt * salt * 19) % max;
}

export function getLetterIndex(upper: string): number {
  const idx = ALPHABET.findIndex((a) => a.upper === upper.toUpperCase());
  return idx >= 0 ? idx : 0;
}

/** Returns ONLY letters strictly before the given letter (already learned). */
export function getPreviousLetters(upper: string): LetterData[] {
  const idx = getLetterIndex(upper);
  return ALPHABET.slice(0, idx);
}

/** Returns all letters learned up to and including the given letter (A .. current). */
export function getLearnedLettersUpTo(upper: string): LetterData[] {
  const idx = getLetterIndex(upper);
  return ALPHABET.slice(0, idx + 1);
}

/**
 * Picks up to `count` distinct distractor LetterData items strictly from previously learned letters.
 * Never returns any letter appearing after `upper` in the alphabet!
 */
export function getSafeDistractorLetters(
  upper: string,
  count: number,
  preferredChars: string[] = [],
  seed = upper
): LetterData[] {
  const learned = getPreviousLetters(upper);
  if (learned.length === 0) return [];

  const chosen: LetterData[] = [];
  const addIfLearned = (ch: string) => {
    const match = learned.find((l) => l.upper === ch.toUpperCase());
    if (match && !chosen.some((c) => c.upper === match.upper)) {
      chosen.push(match);
    }
  };

  // Prefer pedagogically similar or curated distractors ONLY if already learned
  for (const ch of preferredChars) {
    if (chosen.length >= count) break;
    addIfLearned(ch);
  }

  // Fill remaining slots with nearest already-learned letters (backwards from target)
  const remaining = [...learned].reverse().filter(
    (l) => !chosen.some((c) => c.upper === l.upper)
  );
  // Deterministic soft ordering
  for (let i = 0; i < remaining.length && chosen.length < count; i++) {
    const pick = remaining[(i + seededIndex(seed, remaining.length, i + 7)) % remaining.length];
    if (!chosen.some((c) => c.upper === pick.upper)) {
      chosen.push(pick);
    }
  }
  // Safety pass to guarantee up to min(count, learned.length)
  for (const l of remaining) {
    if (chosen.length >= count) break;
    if (!chosen.some((c) => c.upper === l.upper)) chosen.push(l);
  }
  return chosen.slice(0, count);
}

/**
 * Returns a single distractor character strictly from already-learned letters (upper or lower).
 * For letter A (no previous letters yet), returns a friendly non-letter symbol (★, ●, ▲, ◆).
 */
export function pickSafeDistractorChar(
  upper: string,
  salt: number,
  mode: 'upper' | 'lower' | 'mixed' = 'upper',
  preferredChars: string[] = []
): string {
  const pool = getSafeDistractorLetters(upper, 6, preferredChars, `${upper}-${salt}`);
  if (pool.length === 0) {
    return EARLY_SHAPES[seededIndex(upper, EARLY_SHAPES.length, salt)];
  }
  const chosen = pool[seededIndex(upper, pool.length, salt)];
  if (mode === 'upper') return chosen.upper;
  if (mode === 'lower') return chosen.lower;
  return salt % 2 === 0 ? chosen.upper : chosen.lower;
}

/**
 * Returns matching/review pairs containing ONLY learned letters up to `upper` (max `maxPairs`),
 * always including `upper` itself.
 * Example: for A -> [A]; for B -> [A, B]; for C -> [A, B, C]; for F -> [B, C, D, E, F].
 */
export function getSafeMatchingPool(upper: string, maxPairs = 5): LetterData[] {
  const idx = getLetterIndex(upper);
  const start = Math.max(0, idx + 1 - maxPairs);
  return ALPHABET.slice(start, idx + 1);
}

/**
 * Returns a progressive alphabet sequence ending at `idx` (never asking for an unlearned future letter!).
 * - A (0): [A, _] (write A again)
 * - B (1): [A, _] (only A and B)
 * - C..Z (2+): [prev2, prev1, current] with already-learned letters
 */
export function getSafeLetterSequence(
  idx: number,
  isUpper: boolean
): { value: string; blank: boolean; isRepeatA?: boolean }[] {
  const pick = (i: number) => (isUpper ? ALPHABET[i].upper : ALPHABET[i].lower);
  if (idx <= 0) {
    return [
      { value: pick(0), blank: false, isRepeatA: true },
      { value: pick(0), blank: true, isRepeatA: true },
    ];
  }
  if (idx === 1) {
    return [
      { value: pick(0), blank: false },
      { value: pick(1), blank: true },
    ];
  }
  return [
    { value: pick(idx - 2), blank: false },
    { value: pick(idx - 1), blank: true },
    { value: pick(idx), blank: true },
  ];
}
