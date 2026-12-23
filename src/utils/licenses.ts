import {
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
  type Timestamp,
  type Unsubscribe,
} from 'firebase/firestore';
import { auth, db, OperationType, handleFirestoreError } from '../lib/firebase';
import { detectDeviceType, type DeviceType } from './analytics';

export type LicenseStatus = 'unused' | 'active' | 'revoked';
export type DisplayModeType = 'browser' | 'standalone';
export type BlockReasonType = 'none' | 'device_mismatch' | 'revoked';
export type LicenseEventAction =
  | 'activated'
  | 'opened'
  | 'blocked_device'
  | 'blocked_revoked'
  | 'admin_reset'
  | 'admin_revoked'
  | 'admin_restored';

export interface LicenseRecord {
  code: string;
  status: LicenseStatus;
  buyerLabel?: string;
  boundDeviceId?: string;
  deviceType?: DeviceType;
  primaryOs?: string;
  primaryScreen?: string;
  primaryDisplayMode?: DisplayModeType;
  primaryHardwareSig?: string;
  lastBrowser?: string;
  totalOpens?: number;
  blockedAttempts?: number;
  uniqueBlockedDevices?: number;
  revokedAttempts?: number;
  lastBlockedBrowser?: string;
  lastBlockedOs?: string;
  lastBlockedAt?: Timestamp;
  createdAt?: Timestamp;
  activatedAt?: Timestamp;
  lastSeenAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface LicenseDeviceRecord {
  deviceId: string;
  deviceType: DeviceType;
  osName?: string;
  browserName: string;
  inAppBrowser?: boolean;
  displayMode?: DisplayModeType;
  screenLabel?: string;
  hardwareSig?: string;
  status: 'primary' | 'blocked';
  blockReason?: BlockReasonType;
  openCount: number;
  firstSeenAt?: Timestamp;
  lastSeenAt?: Timestamp;
}

export interface LicenseEventRecord {
  eventId: string;
  action: LicenseEventAction;
  deviceId: string;
  deviceType?: DeviceType;
  osName?: string;
  browserName?: string;
  inAppBrowser?: boolean;
  displayMode?: DisplayModeType;
  screenLabel?: string;
  hardwareSig?: string;
  sameHardware?: boolean;
  createdAt?: Timestamp;
}

export interface DeviceProfile {
  deviceId: string;
  deviceType: DeviceType;
  osName: string;
  browserName: string;
  inAppBrowser: boolean;
  inAppAppName: string | null;
  displayMode: DisplayModeType;
  screenLabel: string;
  hardwareSig: string;
}

export type LicenseFailReason =
  | 'invalid_format'
  | 'not_found'
  | 'bound_other_device'
  | 'revoked'
  | 'network_error';

export type LicenseCheckResult =
  | {
      ok: true;
      code: string;
      buyerLabel?: string;
      freshlyActivated?: boolean;
      offlineFallback?: boolean;
    }
  | {
      ok: false;
      reason: LicenseFailReason;
    };

export const LICENSE_CODE_PATTERN = /^LS-[A-Z2-9]{4}-[A-Z2-9]{4}$/;
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const DEVICE_KEY = 'ls-device-lock-id-v1';
const SAVED_LICENSE_KEY = 'ls-active-license-v1';
const EVENT_COOLDOWN_PREFIX = 'ls-lic-cd-';
const OPEN_COOLDOWN_MS = 20_000;
const BLOCKED_COOLDOWN_MS = 15_000;

export function normalizeLicenseCode(raw: string): string {
  return raw.trim().toUpperCase().replace(/\s+/g, '');
}

export function isValidLicenseCodeFormat(raw: string): boolean {
  return LICENSE_CODE_PATTERN.test(normalizeLicenseCode(raw));
}

function hashShort(input: string): string {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
}

function extractMajorVersion(ua: string, regex: RegExp): string {
  const m = ua.match(regex);
  return m && m[1] ? ` ${m[1]}` : '';
}

export function detectInAppBrowser(): { inApp: boolean; name: string | null } {
  if (typeof navigator === 'undefined') return { inApp: false, name: null };
  const ua = navigator.userAgent || '';
  if (/WhatsApp/i.test(ua)) return { inApp: true, name: 'WhatsApp' };
  if (/FBAN|FBAV|FB_IAB/i.test(ua)) return { inApp: true, name: 'Facebook' };
  if (/Instagram/i.test(ua)) return { inApp: true, name: 'Instagram' };
  if (/Telegram/i.test(ua)) return { inApp: true, name: 'Telegram' };
  if (/BytedanceWebview|musical_ly|TikTok/i.test(ua)) return { inApp: true, name: 'TikTok' };
  if (/Snapchat/i.test(ua)) return { inApp: true, name: 'Snapchat' };
  return { inApp: false, name: null };
}

export function detectBrowserName(): string {
  if (typeof navigator === 'undefined') return 'Other';
  const ua = navigator.userAgent || '';
  const inApp = detectInAppBrowser();
  if (inApp.inApp && inApp.name) return `${inApp.name} WebView`.slice(0, 48);
  if (/EdgA?\//i.test(ua)) return `Edge${extractMajorVersion(ua, /EdgA?\/(\d+)/i)}`.slice(0, 48);
  if (/SamsungBrowser\//i.test(ua)) {
    return `Samsung${extractMajorVersion(ua, /SamsungBrowser\/(\d+)/i)}`.slice(0, 48);
  }
  if (/OPR\/|Opera/i.test(ua)) return `Opera${extractMajorVersion(ua, /OPR\/(\d+)/i)}`.slice(0, 48);
  if (/Firefox\/|FxiOS\//i.test(ua)) {
    return `Firefox${extractMajorVersion(ua, /(?:Firefox|FxiOS)\/(\d+)/i)}`.slice(0, 48);
  }
  if (/Chrome\/|CriOS\//i.test(ua)) {
    return `Chrome${extractMajorVersion(ua, /(?:Chrome|CriOS)\/(\d+)/i)}`.slice(0, 48);
  }
  if (/Safari\//i.test(ua)) {
    return `Safari${extractMajorVersion(ua, /Version\/(\d+)/i)}`.slice(0, 48);
  }
  return 'Other';
}

export function detectOsName(): string {
  if (typeof navigator === 'undefined') return 'Unknown';
  const ua = navigator.userAgent || '';
  const touchPoints = navigator.maxTouchPoints || 0;
  if (/Android/i.test(ua)) {
    return `Android${extractMajorVersion(ua, /Android\s+(\d+)/i)}`.slice(0, 40);
  }
  if (/iPad/i.test(ua) || (/Macintosh/i.test(ua) && touchPoints > 1)) {
    return `iPadOS${extractMajorVersion(ua, /OS\s+(\d+)/i)}`.slice(0, 40);
  }
  if (/iPhone|iPod/i.test(ua)) {
    return `iOS${extractMajorVersion(ua, /OS\s+(\d+)/i)}`.slice(0, 40);
  }
  if (/CrOS/i.test(ua)) return 'ChromeOS';
  if (/Windows NT 10/i.test(ua)) return 'Windows 10/11';
  if (/Windows/i.test(ua)) return 'Windows';
  if (/Mac OS X|Macintosh/i.test(ua)) return 'macOS';
  if (/Linux/i.test(ua)) return 'Linux';
  return 'Unknown';
}

export function detectDisplayMode(): DisplayModeType {
  if (typeof window === 'undefined') return 'browser';
  try {
    const standaloneMq = window.matchMedia?.('(display-mode: standalone)')?.matches;
    const fullscreenMq = window.matchMedia?.('(display-mode: fullscreen)')?.matches;
    const iosStandalone = Boolean(
      (window.navigator as Navigator & { standalone?: boolean }).standalone
    );
    return standaloneMq || fullscreenMq || iosStandalone ? 'standalone' : 'browser';
  } catch {
    return 'browser';
  }
}

export function collectDeviceProfile(): DeviceProfile {
  const deviceId = getOrCreateDeviceId();
  const deviceType = detectDeviceType();
  const osName = detectOsName();
  const inApp = detectInAppBrowser();
  const browserName = detectBrowserName();
  const displayMode = detectDisplayMode();

  const screenW = typeof window !== 'undefined' ? window.screen?.width || window.innerWidth : 0;
  const screenH = typeof window !== 'undefined' ? window.screen?.height || window.innerHeight : 0;
  const screenLabel =
    screenW > 0 && screenH > 0 ? `${Math.round(screenW)}x${Math.round(screenH)}`.slice(0, 24) : 'unknown';

  const tz = (() => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    } catch {
      return '';
    }
  })();
  const cores = typeof navigator !== 'undefined' ? navigator.hardwareConcurrency || 0 : 0;
  const touchPts = typeof navigator !== 'undefined' ? navigator.maxTouchPoints || 0 : 0;
  const lang = typeof navigator !== 'undefined' ? navigator.language || '' : '';
  const dpr = typeof window !== 'undefined' ? Math.round((window.devicePixelRatio || 1) * 10) : 10;

  // Non-PII hardware characteristic hash to help owners distinguish
  // same physical device switching browser/WebView vs a genuinely different device.
  const sigSource = [
    osName.split(' ')[0],
    Math.min(screenW, screenH),
    Math.max(screenW, screenH),
    dpr,
    cores,
    touchPts > 0 ? 'T' : 'N',
    tz,
    lang.split('-')[0],
  ].join('|');
  const hardwareSig = `hw_${hashShort(sigSource)}`.slice(0, 32);

  return {
    deviceId,
    deviceType,
    osName,
    browserName,
    inAppBrowser: inApp.inApp,
    inAppAppName: inApp.name,
    displayMode,
    screenLabel,
    hardwareSig,
  };
}

function randomChunk(len: number): string {
  const arr = new Uint8Array(len);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(arr);
  } else {
    for (let i = 0; i < len; i++) arr[i] = Math.floor(Math.random() * 256);
  }
  let out = '';
  for (let i = 0; i < len; i++) {
    out += CODE_ALPHABET[arr[i] % CODE_ALPHABET.length];
  }
  return out;
}

function generateEventId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${randomChunk(6)}`.slice(0, 72);
}

export function generateLicenseCode(): string {
  return `LS-${randomChunk(4)}-${randomChunk(4)}`;
}

export function getOrCreateDeviceId(): string {
  if (typeof window === 'undefined') return 'dev_server_0000';
  try {
    const existing = window.localStorage.getItem(DEVICE_KEY);
    if (existing && /^[a-zA-Z0-9_-]{8,80}$/.test(existing)) {
      return existing;
    }
    const raw =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID().replace(/-/g, '')
        : `${Date.now().toString(36)}${randomChunk(12)}`;
    const next = `dev_${raw}`.slice(0, 64);
    window.localStorage.setItem(DEVICE_KEY, next);
    return next;
  } catch {
    return `dev_${randomChunk(16)}`;
  }
}

export function getSavedLicenseCode(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const val = window.localStorage.getItem(SAVED_LICENSE_KEY);
    if (val && isValidLicenseCodeFormat(val)) return normalizeLicenseCode(val);
    return null;
  } catch {
    return null;
  }
}

export function saveLicenseCode(code: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SAVED_LICENSE_KEY, normalizeLicenseCode(code));
  } catch {
    // ignore storage errors
  }
}

export function clearSavedLicenseCode(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(SAVED_LICENSE_KEY);
  } catch {
    // ignore storage errors
  }
}

function isWithinCooldown(code: string, actionKey: string, windowMs: number): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const key = `${EVENT_COOLDOWN_PREFIX}${code}_${actionKey}`;
    const lastStr = window.sessionStorage.getItem(key);
    if (!lastStr) return false;
    const elapsed = Date.now() - Number(lastStr);
    return Number.isFinite(elapsed) && elapsed >= 0 && elapsed < windowMs;
  } catch {
    return false;
  }
}

function markCooldown(code: string, actionKey: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(
      `${EVENT_COOLDOWN_PREFIX}${code}_${actionKey}`,
      String(Date.now())
    );
  } catch {
    // ignore sessionStorage limits
  }
}

function buildEventPayload(
  eventId: string,
  action: LicenseEventAction,
  profile: DeviceProfile,
  sameHardware?: boolean
): Record<string, unknown> {
  const payload: Record<string, unknown> = {
    eventId,
    action,
    deviceId: profile.deviceId,
    deviceType: profile.deviceType,
    osName: profile.osName,
    browserName: profile.browserName,
    inAppBrowser: profile.inAppBrowser,
    displayMode: profile.displayMode,
    screenLabel: profile.screenLabel,
    hardwareSig: profile.hardwareSig,
    createdAt: serverTimestamp(),
  };
  if (typeof sameHardware === 'boolean') {
    payload.sameHardware = sameHardware;
  }
  return payload;
}

/**
 * Atomically activates an unused license code on this single device,
 * verifies an active code (with deduplicated open tracking),
 * OR accurately logs a blocked attempt from a second device/browser or revoked code.
 */
export async function activateOrVerifyLicense(
  rawCode: string,
  options?: { forceRecord?: boolean }
): Promise<LicenseCheckResult> {
  const code = normalizeLicenseCode(rawCode);
  if (!LICENSE_CODE_PATTERN.test(code)) {
    return { ok: false, reason: 'invalid_format' };
  }

  const profile = collectDeviceProfile();
  const forceRecord = Boolean(options?.forceRecord);
  const licenseRef = doc(db, 'licenses', code);
  const deviceRef = doc(db, 'licenses', code, 'devices', profile.deviceId);
  const path = `licenses/${code}`;

  try {
    const result = await runTransaction(db, async (tx) => {
      // All reads MUST happen before any writes in Firestore transactions
      const snap = await tx.get(licenseRef);
      const devSnap = snap.exists() ? await tx.get(deviceRef) : null;

      if (!snap.exists()) {
        return { ok: false as const, reason: 'not_found' as const };
      }

      const data = snap.data() as LicenseRecord;
      const existingDev =
        devSnap && devSnap.exists() ? (devSnap.data() as LicenseDeviceRecord) : null;
      const prevOpens = existingDev ? Number(existingDev.openCount || 0) : 0;

      // ---------- CASE 1: REVOKED CODE (now accurately logged!) ----------
      if (data.status === 'revoked') {
        const shouldRecordRevoked =
          forceRecord || !isWithinCooldown(code, 'blocked_revoked', BLOCKED_COOLDOWN_MS);
        if (shouldRecordRevoked) {
          const prevRevoked =
            typeof data.revokedAttempts === 'number' && data.revokedAttempts >= 0
              ? data.revokedAttempts
              : 0;
          if (prevRevoked < 10000) {
            tx.update(licenseRef, {
              revokedAttempts: prevRevoked + 1,
              lastBlockedBrowser: profile.browserName,
              lastBlockedOs: profile.osName,
              lastBlockedAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
          if (existingDev) {
            tx.update(deviceRef, {
              deviceType: profile.deviceType,
              osName: profile.osName,
              browserName: profile.browserName,
              inAppBrowser: profile.inAppBrowser,
              displayMode: profile.displayMode,
              screenLabel: profile.screenLabel,
              hardwareSig: profile.hardwareSig,
              status: 'blocked',
              blockReason: 'revoked',
              openCount: Math.min(10000, prevOpens + 1),
              lastSeenAt: serverTimestamp(),
            });
          } else {
            tx.set(deviceRef, {
              deviceId: profile.deviceId,
              deviceType: profile.deviceType,
              osName: profile.osName,
              browserName: profile.browserName,
              inAppBrowser: profile.inAppBrowser,
              displayMode: profile.displayMode,
              screenLabel: profile.screenLabel,
              hardwareSig: profile.hardwareSig,
              status: 'blocked',
              blockReason: 'revoked',
              openCount: 1,
              firstSeenAt: serverTimestamp(),
              lastSeenAt: serverTimestamp(),
            });
          }
          const evId = generateEventId('rev');
          tx.set(
            doc(db, 'licenses', code, 'events', evId),
            buildEventPayload(
              evId,
              'blocked_revoked',
              profile,
              Boolean(data.primaryHardwareSig && data.primaryHardwareSig === profile.hardwareSig)
            )
          );
          markCooldown(code, 'blocked_revoked');
        }
        return { ok: false as const, reason: 'revoked' as const };
      }

      // ---------- CASE 2: ACTIVE CODE ----------
      if (data.status === 'active') {
        if (data.boundDeviceId === profile.deviceId) {
          // AUTHORIZED same device/browser
          const shouldRecordOpen =
            forceRecord || !isWithinCooldown(code, 'opened', OPEN_COOLDOWN_MS);

          if (shouldRecordOpen) {
            const prevTotalOpens =
              typeof data.totalOpens === 'number' && data.totalOpens >= 0 ? data.totalOpens : 0;
            const licenseUpdate: Record<string, unknown> = {
              lastBrowser: profile.browserName,
              primaryOs: profile.osName,
              primaryScreen: profile.screenLabel,
              primaryDisplayMode: profile.displayMode,
              totalOpens: Math.min(50000, prevTotalOpens + 1),
              lastSeenAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            };
            if (!data.primaryHardwareSig) {
              licenseUpdate.primaryHardwareSig = profile.hardwareSig;
            }
            tx.update(licenseRef, licenseUpdate);

            if (existingDev) {
              tx.update(deviceRef, {
                deviceType: profile.deviceType,
                osName: profile.osName,
                browserName: profile.browserName,
                inAppBrowser: profile.inAppBrowser,
                displayMode: profile.displayMode,
                screenLabel: profile.screenLabel,
                hardwareSig: profile.hardwareSig,
                status: 'primary',
                blockReason: 'none',
                openCount: Math.min(10000, prevOpens + 1),
                lastSeenAt: serverTimestamp(),
              });
            } else {
              tx.set(deviceRef, {
                deviceId: profile.deviceId,
                deviceType: profile.deviceType,
                osName: profile.osName,
                browserName: profile.browserName,
                inAppBrowser: profile.inAppBrowser,
                displayMode: profile.displayMode,
                screenLabel: profile.screenLabel,
                hardwareSig: profile.hardwareSig,
                status: 'primary',
                blockReason: 'none',
                openCount: 1,
                firstSeenAt: serverTimestamp(),
                lastSeenAt: serverTimestamp(),
              });
            }

            const evId = generateEventId('opn');
            tx.set(
              doc(db, 'licenses', code, 'events', evId),
              buildEventPayload(evId, 'opened', profile, true)
            );
            markCooldown(code, 'opened');
          }

          return {
            ok: true as const,
            code,
            buyerLabel: data.buyerLabel,
            freshlyActivated: false,
          };
        }

        // DIFFERENT browser/device: BLOCK & record deduplicated rejection + unique device count!
        const shouldRecordBlock =
          forceRecord || !isWithinCooldown(code, 'blocked_device', BLOCKED_COOLDOWN_MS);
        const sameHardware = Boolean(
          data.primaryHardwareSig && data.primaryHardwareSig === profile.hardwareSig
        );

        if (shouldRecordBlock) {
          const prevBlocked =
            typeof data.blockedAttempts === 'number' && data.blockedAttempts >= 0
              ? data.blockedAttempts
              : 0;
          const prevUnique =
            typeof data.uniqueBlockedDevices === 'number' && data.uniqueBlockedDevices >= 0
              ? data.uniqueBlockedDevices
              : 0;
          const isNewBlockedDevice = !existingDev || existingDev.status !== 'blocked';

          if (prevBlocked < 10000) {
            const licenseBlockUpdate: Record<string, unknown> = {
              blockedAttempts: prevBlocked + 1,
              uniqueBlockedDevices: isNewBlockedDevice
                ? Math.min(1000, prevUnique + 1)
                : prevUnique,
              lastBlockedBrowser: profile.browserName,
              lastBlockedOs: profile.osName,
              lastBlockedAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            };
            tx.update(licenseRef, licenseBlockUpdate);
          }

          if (existingDev) {
            tx.update(deviceRef, {
              deviceType: profile.deviceType,
              osName: profile.osName,
              browserName: profile.browserName,
              inAppBrowser: profile.inAppBrowser,
              displayMode: profile.displayMode,
              screenLabel: profile.screenLabel,
              hardwareSig: profile.hardwareSig,
              status: 'blocked',
              blockReason: 'device_mismatch',
              openCount: Math.min(10000, prevOpens + 1),
              lastSeenAt: serverTimestamp(),
            });
          } else {
            tx.set(deviceRef, {
              deviceId: profile.deviceId,
              deviceType: profile.deviceType,
              osName: profile.osName,
              browserName: profile.browserName,
              inAppBrowser: profile.inAppBrowser,
              displayMode: profile.displayMode,
              screenLabel: profile.screenLabel,
              hardwareSig: profile.hardwareSig,
              status: 'blocked',
              blockReason: 'device_mismatch',
              openCount: 1,
              firstSeenAt: serverTimestamp(),
              lastSeenAt: serverTimestamp(),
            });
          }

          const evId = generateEventId('blk');
          tx.set(
            doc(db, 'licenses', code, 'events', evId),
            buildEventPayload(evId, 'blocked_device', profile, sameHardware)
          );
          markCooldown(code, 'blocked_device');
        }

        return { ok: false as const, reason: 'bound_other_device' as const };
      }

      // ---------- CASE 3: FIRST-TIME ATOMIC ACTIVATION ----------
      tx.update(licenseRef, {
        status: 'active',
        boundDeviceId: profile.deviceId,
        deviceType: profile.deviceType,
        primaryOs: profile.osName,
        primaryScreen: profile.screenLabel,
        primaryDisplayMode: profile.displayMode,
        primaryHardwareSig: profile.hardwareSig,
        lastBrowser: profile.browserName,
        totalOpens: 1,
        activatedAt: serverTimestamp(),
        lastSeenAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      tx.set(deviceRef, {
        deviceId: profile.deviceId,
        deviceType: profile.deviceType,
        osName: profile.osName,
        browserName: profile.browserName,
        inAppBrowser: profile.inAppBrowser,
        displayMode: profile.displayMode,
        screenLabel: profile.screenLabel,
        hardwareSig: profile.hardwareSig,
        status: 'primary',
        blockReason: 'none',
        openCount: 1,
        firstSeenAt: serverTimestamp(),
        lastSeenAt: serverTimestamp(),
      });

      const evId = generateEventId('act');
      tx.set(
        doc(db, 'licenses', code, 'events', evId),
        buildEventPayload(evId, 'activated', profile, true)
      );
      markCooldown(code, 'opened');

      return {
        ok: true as const,
        code,
        buyerLabel: data.buyerLabel,
        freshlyActivated: true,
      };
    });

    if (result.ok) {
      saveLicenseCode(code);
    } else if (
      result.reason === 'bound_other_device' ||
      result.reason === 'revoked' ||
      result.reason === 'not_found'
    ) {
      if (getSavedLicenseCode() === code) {
        clearSavedLicenseCode();
      }
    }

    return result;
  } catch (err) {
    try {
      handleFirestoreError(err, OperationType.WRITE, path);
    } catch {
      return { ok: false, reason: 'network_error' };
    }
  }
}

/**
 * Verifies a cached license code while also accurately refreshing open/revoked tracking.
 */
export async function verifySavedLicenseSilently(
  rawCode: string
): Promise<LicenseCheckResult> {
  const code = normalizeLicenseCode(rawCode);
  if (!LICENSE_CODE_PATTERN.test(code)) {
    return { ok: false, reason: 'invalid_format' };
  }

  const deviceId = getOrCreateDeviceId();
  const ref = doc(db, 'licenses', code);
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      clearSavedLicenseCode();
      return { ok: false, reason: 'not_found' };
    }
    const data = snap.data() as LicenseRecord;
    if (data.status === 'revoked') {
      clearSavedLicenseCode();
      // Record the blocked attempt against the revoked license
      await activateOrVerifyLicense(code);
      return { ok: false, reason: 'revoked' };
    }
    if (data.status === 'active' && data.boundDeviceId === deviceId) {
      // Refresh lastSeenAt + deduplicated open log so dashboard stays accurate
      if (!isWithinCooldown(code, 'opened', OPEN_COOLDOWN_MS)) {
        void activateOrVerifyLicense(code);
      }
      return { ok: true, code, buyerLabel: data.buyerLabel };
    }
    clearSavedLicenseCode();
    if (data.status === 'active') {
      await activateOrVerifyLicense(code);
      return { ok: false, reason: 'bound_other_device' };
    }
    return { ok: false, reason: 'not_found' };
  } catch {
    return { ok: true, code, offlineFallback: true };
  }
}

/* ---------- OWNER-ONLY ADMIN LICENSE MANAGEMENT ---------- */

export function subscribeOwnerLicenses(
  onData: (rows: LicenseRecord[]) => void,
  onError: (err: unknown) => void
): Unsubscribe {
  const q = query(
    collection(db, 'licenses'),
    orderBy('createdAt', 'desc'),
    limit(200)
  );
  return onSnapshot(
    q,
    (snap) => {
      onData(
        snap.docs.map((d) => ({
          ...(d.data() as LicenseRecord),
          code: d.id,
        }))
      );
    },
    (err) => {
      try {
        handleFirestoreError(err, OperationType.LIST, 'licenses');
      } catch (wrapped) {
        onError(wrapped);
      }
    }
  );
}

export async function listOwnerLicenses(): Promise<LicenseRecord[]> {
  try {
    const q = query(
      collection(db, 'licenses'),
      orderBy('createdAt', 'desc'),
      limit(200)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      ...(d.data() as LicenseRecord),
      code: d.id,
    }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'licenses');
  }
}

export async function listLicenseDevices(
  code: string
): Promise<LicenseDeviceRecord[]> {
  const normalized = normalizeLicenseCode(code);
  try {
    const q = query(
      collection(db, 'licenses', normalized, 'devices'),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({
        ...(d.data() as LicenseDeviceRecord),
        deviceId: d.id,
      }))
      .sort((a, b) => {
        if (a.status !== b.status) return a.status === 'primary' ? -1 : 1;
        return (b.lastSeenAt?.toMillis?.() || 0) - (a.lastSeenAt?.toMillis?.() || 0);
      });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, `licenses/${normalized}/devices`);
  }
}

export async function listLicenseEvents(
  code: string
): Promise<LicenseEventRecord[]> {
  const normalized = normalizeLicenseCode(code);
  try {
    const q = query(
      collection(db, 'licenses', normalized, 'events'),
      orderBy('createdAt', 'desc'),
      limit(80)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      ...(d.data() as LicenseEventRecord),
      eventId: d.id,
    }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, `licenses/${normalized}/events`);
  }
}

export async function createOwnerLicense(
  buyerLabel?: string
): Promise<LicenseRecord> {
  const code = generateLicenseCode();
  const cleanLabel = (buyerLabel || '').trim().slice(0, 80);
  const path = `licenses/${code}`;

  const payload: Record<string, unknown> = {
    code,
    status: 'unused',
    totalOpens: 0,
    blockedAttempts: 0,
    uniqueBlockedDevices: 0,
    revokedAttempts: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  if (cleanLabel.length > 0) {
    payload.buyerLabel = cleanLabel;
  }

  try {
    await setDoc(doc(db, 'licenses', code), payload);
    return {
      code,
      status: 'unused',
      totalOpens: 0,
      blockedAttempts: 0,
      uniqueBlockedDevices: 0,
      revokedAttempts: 0,
      buyerLabel: cleanLabel || undefined,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

async function deleteSubcollectionDocs(code: string, sub: 'devices' | 'events'): Promise<void> {
  const snap = await getDocs(query(collection(db, 'licenses', code, sub), limit(200)));
  if (snap.empty) return;
  const batch = writeBatch(db);
  snap.docs.forEach((d) => batch.delete(d.ref));
  await batch.commit();
}

export async function resetLicenseDevice(code: string): Promise<void> {
  const normalized = normalizeLicenseCode(code);
  const path = `licenses/${normalized}`;
  const adminUid = auth.currentUser?.uid || 'owner_admin';
  const safeAdminId = `adm_${adminUid}`.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);

  try {
    // Delete old ghost device records so counts restart 100% accurately
    await deleteSubcollectionDocs(normalized, 'devices');

    const batch = writeBatch(db);
    batch.update(doc(db, 'licenses', normalized), {
      status: 'unused',
      boundDeviceId: deleteField(),
      deviceType: deleteField(),
      primaryOs: deleteField(),
      primaryScreen: deleteField(),
      primaryDisplayMode: deleteField(),
      primaryHardwareSig: deleteField(),
      lastBrowser: deleteField(),
      activatedAt: deleteField(),
      lastSeenAt: deleteField(),
      lastBlockedBrowser: deleteField(),
      lastBlockedOs: deleteField(),
      lastBlockedAt: deleteField(),
      totalOpens: 0,
      blockedAttempts: 0,
      uniqueBlockedDevices: 0,
      revokedAttempts: 0,
      updatedAt: serverTimestamp(),
    });
    const evId = generateEventId('rst');
    batch.set(doc(db, 'licenses', normalized, 'events', evId), {
      eventId: evId,
      action: 'admin_reset',
      deviceId: safeAdminId.length >= 4 ? safeAdminId : 'adm_owner',
      createdAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function setLicenseRevoked(
  code: string,
  revoked: boolean
): Promise<void> {
  const normalized = normalizeLicenseCode(code);
  const path = `licenses/${normalized}`;
  const adminUid = auth.currentUser?.uid || 'owner_admin';
  const safeAdminId = `adm_${adminUid}`.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);

  try {
    if (!revoked) {
      await deleteSubcollectionDocs(normalized, 'devices');
    }

    const batch = writeBatch(db);
    const updates: Record<string, unknown> = {
      status: revoked ? 'revoked' : 'unused',
      updatedAt: serverTimestamp(),
    };
    if (!revoked) {
      updates.boundDeviceId = deleteField();
      updates.deviceType = deleteField();
      updates.primaryOs = deleteField();
      updates.primaryScreen = deleteField();
      updates.primaryDisplayMode = deleteField();
      updates.primaryHardwareSig = deleteField();
      updates.lastBrowser = deleteField();
      updates.activatedAt = deleteField();
      updates.lastSeenAt = deleteField();
      updates.lastBlockedBrowser = deleteField();
      updates.lastBlockedOs = deleteField();
      updates.lastBlockedAt = deleteField();
      updates.totalOpens = 0;
      updates.blockedAttempts = 0;
      updates.uniqueBlockedDevices = 0;
      updates.revokedAttempts = 0;
    }
    batch.update(doc(db, 'licenses', normalized), updates);
    const evId = generateEventId(revoked ? 'rvk' : 'res');
    batch.set(doc(db, 'licenses', normalized, 'events', evId), {
      eventId: evId,
      action: revoked ? 'admin_revoked' : 'admin_restored',
      deviceId: safeAdminId.length >= 4 ? safeAdminId : 'adm_owner',
      createdAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteOwnerLicense(code: string): Promise<void> {
  const normalized = normalizeLicenseCode(code);
  const path = `licenses/${normalized}`;
  try {
    await deleteSubcollectionDocs(normalized, 'devices');
    await deleteSubcollectionDocs(normalized, 'events');
    await deleteDoc(doc(db, 'licenses', normalized));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export function buildLicensedShareUrl(code: string): string {
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const params = new URLSearchParams();
  params.set('mode', 'interactive');
  params.set('lock', '1');
  params.set('license', normalizeLicenseCode(code));
  return `${origin}/?${params.toString()}`;
}

export function buildGenericLicensedUrl(): string {
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const params = new URLSearchParams();
  params.set('mode', 'interactive');
  params.set('lock', '1');
  params.set('license', 'required');
  return `${origin}/?${params.toString()}`;
}
