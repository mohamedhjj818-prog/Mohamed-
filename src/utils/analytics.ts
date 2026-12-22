import { doc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { db, OperationType, handleFirestoreError } from '../lib/firebase';

export type DeviceType = 'mobile' | 'tablet' | 'desktop';
export type AppOpenMode = 'interactive' | 'creator' | 'locked';
export type SentimentType = 'happy' | 'neutral' | 'sad';

const VISITOR_KEY = 'ls-visitor-id-v1';
const RATED_KEY = 'ls-feedback-submitted-v1';
const ID_PATTERN = /^[a-zA-Z0-9_-]{4,80}$/;

function generateSafeId(prefix: string): string {
  const rand =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 16)
      : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
  return `${prefix}_${rand}`.slice(0, 72);
}

export function getOrCreateVisitorId(): string {
  if (typeof window === 'undefined') return 'v_server_0000';
  try {
    const existing = window.localStorage.getItem(VISITOR_KEY);
    if (existing && ID_PATTERN.test(existing)) return existing;
    const next = generateSafeId('vis');
    window.localStorage.setItem(VISITOR_KEY, next);
    return next;
  } catch {
    return generateSafeId('vis');
  }
}

export function detectDeviceType(): DeviceType {
  if (typeof window === 'undefined') return 'desktop';
  const w = window.innerWidth;
  if (w < 640) return 'mobile';
  if (w <= 1024) return 'tablet';
  return 'desktop';
}

export function hasSubmittedFeedback(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(RATED_KEY) === '1';
  } catch {
    return false;
  }
}

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(n)));
}

let activeSessionId: string | null = null;
let sessionCreated = false;
let sessionViews = 1;
let sessionCalmUsed = false;
let lastDurationSent = 0;

export function getCurrentSessionId(): string | null {
  return activeSessionId;
}

/**
 * Starts a single anonymous visitor session record (no PII stored).
 */
export async function startAnalyticsSession(mode: AppOpenMode): Promise<string | null> {
  if (typeof window === 'undefined') return null;
  if (activeSessionId && sessionCreated) return activeSessionId;

  const sessionId = activeSessionId || generateSafeId('ses');
  const visitorId = getOrCreateVisitorId();
  const deviceType = detectDeviceType();
  const screenWidth = clamp(window.innerWidth, 100, 10000);
  const screenHeight = clamp(window.innerHeight, 100, 10000);

  activeSessionId = sessionId;
  sessionViews = 1;
  lastDurationSent = 0;

  const path = `sessions/${sessionId}`;
  try {
    await setDoc(doc(db, 'sessions', sessionId), {
      sessionId,
      visitorId,
      deviceType,
      screenWidth,
      screenHeight,
      mode,
      durationSec: 0,
      viewsVisited: 1,
      calmModeUsed: sessionCalmUsed,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    sessionCreated = true;
    return sessionId;
  } catch (err) {
    // Non-blocking for visitors if offline or blocked; log structured info quietly
    try {
      handleFirestoreError(err, OperationType.CREATE, path);
    } catch {
      return null;
    }
  }
}

export function markSessionViewChange(calmMode: boolean): void {
  sessionViews = Math.min(500, sessionViews + 1);
  if (calmMode) sessionCalmUsed = true;
}

/**
 * Quota-friendly monotonic heartbeat update (called on visibility hide or 60s active timer).
 */
export async function flushAnalyticsDuration(
  durationSec: number,
  calmMode: boolean
): Promise<void> {
  if (!activeSessionId || !sessionCreated) return;
  if (calmMode) sessionCalmUsed = true;

  const nextDuration = clamp(durationSec, 0, 86400);
  if (nextDuration <= lastDurationSent) return;

  lastDurationSent = nextDuration;
  const path = `sessions/${activeSessionId}`;
  try {
    await updateDoc(doc(db, 'sessions', activeSessionId), {
      durationSec: nextDuration,
      viewsVisited: clamp(sessionViews, 1, 500),
      calmModeUsed: sessionCalmUsed,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    try {
      handleFirestoreError(err, OperationType.UPDATE, path);
    } catch {
      // swallow gracefully so kids/parents never see tracking errors
    }
  }
}

/**
 * Submits an immutable visitor satisfaction rating directly to Firestore.
 */
export async function submitSatisfactionFeedback(params: {
  rating: number;
  sentiment: SentimentType;
  comment?: string;
}): Promise<void> {
  const feedbackId = generateSafeId('fb');
  const visitorId = getOrCreateVisitorId();
  const sessionId = activeSessionId || generateSafeId('ses');
  const deviceType = detectDeviceType();
  const cleanRating = clamp(params.rating, 1, 5);
  const cleanComment = (params.comment || '').trim().slice(0, 400);

  const payload: Record<string, unknown> = {
    feedbackId,
    sessionId,
    visitorId,
    rating: cleanRating,
    sentiment: params.sentiment,
    deviceType,
    createdAt: serverTimestamp(),
  };
  if (cleanComment.length > 0) {
    payload.comment = cleanComment;
  }

  const path = `feedback/${feedbackId}`;
  try {
    await setDoc(doc(db, 'feedback', feedbackId), payload);
    try {
      window.localStorage.setItem(RATED_KEY, '1');
    } catch {
      // ignore storage errors
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}
