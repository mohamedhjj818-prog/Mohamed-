import {
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  type Timestamp,
} from 'firebase/firestore';
import { db, OperationType, handleFirestoreError } from '../lib/firebase';
import { detectDeviceType, type DeviceType } from './analytics';

export type LicenseStatus = 'unused' | 'active' | 'revoked';

export interface LicenseRecord {
  code: string;
  status: LicenseStatus;
  buyerLabel?: string;
  boundDeviceId?: string;
  deviceType?: DeviceType;
  lastBrowser?: string;
  blockedAttempts?: number;
  createdAt?: Timestamp;
  activatedAt?: Timestamp;
  lastSeenAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface LicenseDeviceRecord {
  deviceId: string;
  deviceType: DeviceType;
  browserName: string;
  status: 'primary' | 'blocked';
  openCount: number;
  firstSeenAt?: Timestamp;
  lastSeenAt?: Timestamp;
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

export function normalizeLicenseCode(raw: string): string {
  return raw.trim().toUpperCase().replace(/\s+/g, '');
}

export function isValidLicenseCodeFormat(raw: string): boolean {
  return LICENSE_CODE_PATTERN.test(normalizeLicenseCode(raw));
}

export function detectBrowserName(): string {
  if (typeof navigator === 'undefined') return 'Other';
  const ua = navigator.userAgent || '';
  if (/Edg\//i.test(ua)) return 'Edge';
  if (/SamsungBrowser/i.test(ua)) return 'Samsung';
  if (/OPR\/|Opera/i.test(ua)) return 'Opera';
  if (/Firefox|FxiOS/i.test(ua)) return 'Firefox';
  if (/Chrome|CriOS/i.test(ua)) return 'Chrome';
  if (/Safari/i.test(ua)) return 'Safari';
  return 'Other';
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

/**
 * Atomically activates an unused license code on this single device,
 * verifies an active code, OR logs a blocked attempt from a second device/browser.
 */
export async function activateOrVerifyLicense(
  rawCode: string
): Promise<LicenseCheckResult> {
  const code = normalizeLicenseCode(rawCode);
  if (!LICENSE_CODE_PATTERN.test(code)) {
    return { ok: false, reason: 'invalid_format' };
  }

  const deviceId = getOrCreateDeviceId();
  const deviceType = detectDeviceType();
  const browserName = detectBrowserName();
  const licenseRef = doc(db, 'licenses', code);
  const deviceRef = doc(db, 'licenses', code, 'devices', deviceId);
  const path = `licenses/${code}`;

  try {
    const result = await runTransaction(db, async (tx) => {
      // Firestore transactions require all reads before any writes
      const snap = await tx.get(licenseRef);
      const devSnap = snap.exists() ? await tx.get(deviceRef) : null;

      if (!snap.exists()) {
        return { ok: false as const, reason: 'not_found' as const };
      }

      const data = snap.data() as LicenseRecord;
      if (data.status === 'revoked') {
        return { ok: false as const, reason: 'revoked' as const };
      }

      const prevOpens =
        devSnap && devSnap.exists()
          ? Number((devSnap.data() as LicenseDeviceRecord).openCount || 0)
          : 0;

      if (data.status === 'active') {
        if (data.boundDeviceId === deviceId) {
          // Authorized same device: refresh lastSeenAt & increment device openCount
          tx.update(licenseRef, {
            lastBrowser: browserName,
            lastSeenAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          if (devSnap && devSnap.exists()) {
            tx.update(deviceRef, {
              browserName,
              deviceType,
              status: 'primary',
              openCount: prevOpens + 1,
              lastSeenAt: serverTimestamp(),
            });
          } else {
            tx.set(deviceRef, {
              deviceId,
              deviceType,
              browserName,
              status: 'primary',
              openCount: 1,
              firstSeenAt: serverTimestamp(),
              lastSeenAt: serverTimestamp(),
            });
          }
          return {
            ok: true as const,
            code,
            buyerLabel: data.buyerLabel,
            freshlyActivated: false,
          };
        }

        // DIFFERENT browser or device: BLOCK & log attempt count + browser/device record!
        const prevBlocked =
          typeof data.blockedAttempts === 'number' && data.blockedAttempts >= 0
            ? data.blockedAttempts
            : 0;
        if (prevBlocked < 5000) {
          tx.update(licenseRef, {
            blockedAttempts: prevBlocked + 1,
            updatedAt: serverTimestamp(),
          });
        }
        if (devSnap && devSnap.exists()) {
          tx.update(deviceRef, {
            browserName,
            deviceType,
            status: 'blocked',
            openCount: Math.min(10000, prevOpens + 1),
            lastSeenAt: serverTimestamp(),
          });
        } else {
          tx.set(deviceRef, {
            deviceId,
            deviceType,
            browserName,
            status: 'blocked',
            openCount: 1,
            firstSeenAt: serverTimestamp(),
            lastSeenAt: serverTimestamp(),
          });
        }
        return { ok: false as const, reason: 'bound_other_device' as const };
      }

      // First-time atomic lock to THIS device only
      tx.update(licenseRef, {
        status: 'active',
        boundDeviceId: deviceId,
        deviceType,
        lastBrowser: browserName,
        activatedAt: serverTimestamp(),
        lastSeenAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      tx.set(deviceRef, {
        deviceId,
        deviceType,
        browserName,
        status: 'primary',
        openCount: 1,
        firstSeenAt: serverTimestamp(),
        lastSeenAt: serverTimestamp(),
      });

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
 * Lightweight single-doc re-check so owner revocations/resets take effect immediately.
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
      return { ok: false, reason: 'revoked' };
    }
    if (data.status === 'active' && data.boundDeviceId === deviceId) {
      return { ok: true, code, buyerLabel: data.buyerLabel };
    }
    clearSavedLicenseCode();
    return { ok: false, reason: data.status === 'unused' ? 'not_found' : 'bound_other_device' };
  } catch {
    return { ok: true, code, offlineFallback: true };
  }
}

/* ---------- OWNER-ONLY ADMIN LICENSE MANAGEMENT ---------- */

export async function createOwnerLicense(
  buyerLabel?: string
): Promise<LicenseRecord> {
  const code = generateLicenseCode();
  const cleanLabel = (buyerLabel || '').trim().slice(0, 80);
  const path = `licenses/${code}`;

  const payload: Record<string, unknown> = {
    code,
    status: 'unused',
    blockedAttempts: 0,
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
      blockedAttempts: 0,
      buyerLabel: cleanLabel || undefined,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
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
      limit(25)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({
        ...(d.data() as LicenseDeviceRecord),
        deviceId: d.id,
      }))
      .sort((a, b) => (b.lastSeenAt?.toMillis?.() || 0) - (a.lastSeenAt?.toMillis?.() || 0));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, `licenses/${normalized}/devices`);
  }
}

export async function resetLicenseDevice(code: string): Promise<void> {
  const normalized = normalizeLicenseCode(code);
  const path = `licenses/${normalized}`;
  try {
    await updateDoc(doc(db, 'licenses', normalized), {
      status: 'unused',
      boundDeviceId: deleteField(),
      deviceType: deleteField(),
      lastBrowser: deleteField(),
      activatedAt: deleteField(),
      lastSeenAt: deleteField(),
      blockedAttempts: 0,
      updatedAt: serverTimestamp(),
    });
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
  try {
    const updates: Record<string, unknown> = {
      status: revoked ? 'revoked' : 'unused',
      updatedAt: serverTimestamp(),
    };
    if (!revoked) {
      updates.boundDeviceId = deleteField();
      updates.deviceType = deleteField();
      updates.lastBrowser = deleteField();
      updates.activatedAt = deleteField();
      updates.lastSeenAt = deleteField();
      updates.blockedAttempts = 0;
    }
    await updateDoc(doc(db, 'licenses', normalized), updates);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteOwnerLicense(code: string): Promise<void> {
  const normalized = normalizeLicenseCode(code);
  const path = `licenses/${normalized}`;
  try {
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
