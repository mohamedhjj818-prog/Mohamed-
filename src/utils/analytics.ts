import { doc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { db, OperationType, handleFirestoreError } from '../lib/firebase';

export type DeviceType = 'mobile' | 'tablet' | 'desktop';
export type AppOpenMode = 'interactive' | 'creator' | 'locked';
export type SentimentType = 'happy' | 'neutral' | 'sad';

const VISITOR_KEY = 'ls-visitor-id-v1';
const RATED_KEY = 'ls-feedback-submitted-v1';
const ACTIVE_SESSION_KEY = 'ls-active-session-v1';
const OWNER_DEVICE_KEY = 'ls-owner-device-v1';
const ID_PATTERN = /^[a-zA-Z0-9_-]{4,80}$/;

// Reuse the same Firestore session document for reopens/refreshes within 12 hours
const SESSION_REUSE_MS = 12 * 60 * 60 * 1000;

interface StoredSessionState {
  sessionId: string;
  visitorId: string;
  mode: AppOpenMode;
  durationSec: number;
  viewsVisited: number;
  calmModeUsed: boolean;
  lastActiveAt: number;
}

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

export function markOwnerDevice(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(OWNER_DEVICE_KEY, '1');
  } catch {
    // ignore storage errors
  }
}

export function isOwnerDevice(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(OWNER_DEVICE_KEY) === '1';
  } catch {
    return false;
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

function readStoredSession(): StoredSessionState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(ACTIVE_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredSessionState>;
    if (
      !parsed ||
      typeof parsed.sessionId !== 'string' ||
      !ID_PATTERN.test(parsed.sessionId) ||
      typeof parsed.visitorId !== 'string' ||
      !ID_PATTERN.test(parsed.visitorId) ||
      (parsed.mode !== 'interactive' &&
        parsed.mode !== 'creator' &&
        parsed.mode !== 'locked') ||
      typeof parsed.lastActiveAt !== 'number'
    ) {
      return null;
    }
    return {
      sessionId: parsed.sessionId,
      visitorId: parsed.visitorId,
      mode: parsed.mode,
      durationSec: typeof parsed.durationSec === 'number' ? Math.max(0, parsed.durationSec) : 0,
      viewsVisited: typeof parsed.viewsVisited === 'number' ? Math.max(1, parsed.viewsVisited) : 1,
      calmModeUsed: Boolean(parsed.calmModeUsed),
      lastActiveAt: parsed.lastActiveAt,
    };
  } catch {
    return null;
  }
}

function writeStoredSession(state: StoredSessionState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ACTIVE_SESSION_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

function clearStoredSession(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(ACTIVE_SESSION_KEY);
  } catch {
    // ignore
  }
}

let activeSessionId: string | null = null;
let sessionCreated = false;
let sessionMode: AppOpenMode = 'creator';
let sessionVisitorId = '';
let sessionViews = 1;
let sessionCalmUsed = false;
let baseDurationSec = 0;
let lastDurationSent = 0;

export function getCurrentSessionId(): string | null {
  return activeSessionId;
}

/**
 * Starts or cleanly reuses an anonymous visitor session record (no PII stored).
 * - Reuses the same sessionId within 12 hours on the same browser/mode so
 *   refreshes and reopens do NOT inflate session/user counts.
 * - Skips tracking on the verified owner's device so self-checks don't skew analytics.
 */
export async function startAnalyticsSession(mode: AppOpenMode): Promise<string | null> {
  if (typeof window === 'undefined') return null;
  if (isOwnerDevice()) return null;
  if (activeSessionId && sessionCreated && sessionMode === mode) return activeSessionId;

  const visitorId = getOrCreateVisitorId();
  const now = Date.now();
  const stored = readStoredSession();
  const canReuse =
    stored &&
    stored.visitorId === visitorId &&
    stored.mode === mode &&
    now - stored.lastActiveAt < SESSION_REUSE_MS;

  if (canReuse) {
    activeSessionId = stored.sessionId;
    sessionVisitorId = visitorId;
    sessionMode = mode;
    baseDurationSec = clamp(stored.durationSec, 0, 86400);
    lastDurationSent = baseDurationSec;
    sessionViews = clamp(stored.viewsVisited + 1, 1, 500);
    sessionCalmUsed = stored.calmModeUsed;
    sessionCreated = true;

    writeStoredSession({
      sessionId: stored.sessionId,
      visitorId,
      mode,
      durationSec: baseDurationSec,
      viewsVisited: sessionViews,
      calmModeUsed: sessionCalmUsed,
      lastActiveAt: now,
    });

    const path = `sessions/${stored.sessionId}`;
    try {
      await updateDoc(doc(db, 'sessions', stored.sessionId), {
        durationSec: baseDurationSec,
        viewsVisited: sessionViews,
        calmModeUsed: sessionCalmUsed,
        updatedAt: serverTimestamp(),
      });
      return stored.sessionId;
    } catch {
      // If the previous session doc was deleted by admin, fall through and create a fresh one
      clearStoredSession();
      sessionCreated = false;
      activeSessionId = null;
    }
  }

  const sessionId = generateSafeId('ses');
  const deviceType = detectDeviceType();
  const screenWidth = clamp(window.innerWidth, 100, 10000);
  const screenHeight = clamp(window.innerHeight, 100, 10000);

  activeSessionId = sessionId;
  sessionVisitorId = visitorId;
  sessionMode = mode;
  baseDurationSec = 0;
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
    writeStoredSession({
      sessionId,
      visitorId,
      mode,
      durationSec: 0,
      viewsVisited: 1,
      calmModeUsed: sessionCalmUsed,
      lastActiveAt: now,
    });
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
  currentTabDurationSec: number,
  calmMode: boolean
): Promise<void> {
  if (!activeSessionId || !sessionCreated || isOwnerDevice()) return;
  if (calmMode) sessionCalmUsed = true;

  const nextDuration = clamp(baseDurationSec + Math.max(0, currentTabDurationSec), 0, 86400);
  if (nextDuration <= lastDurationSent) return;

  lastDurationSent = nextDuration;
  writeStoredSession({
    sessionId: activeSessionId,
    visitorId: sessionVisitorId || getOrCreateVisitorId(),
    mode: sessionMode,
    durationSec: nextDuration,
    viewsVisited: clamp(sessionViews, 1, 500),
    calmModeUsed: sessionCalmUsed,
    lastActiveAt: Date.now(),
  });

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
