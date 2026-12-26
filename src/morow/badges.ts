import { useEffect, useState } from '../lib/teact/teact';

import { callApi } from '../api/gramjs';
import { MOROW_BADGES_IDB_STORE } from '../util/browser/idb';

export type MorowBadgeRecord = {
  userId: string;
  number: number;
  customText?: string;
  expiresAt: number;
};

export type MorowBadgeSyncResult = {
  ok: boolean;
  activeCount: number;
  error?: string;
};

export type MorowSupporterModalMode = 'supporter' | 'developer' | 'channel';

export type MorowSupporterModalEvent = {
  isOpen: boolean;
  userId?: string;
  mode?: MorowSupporterModalMode;
  peerTitle?: string;
};

export type RgbTuple = [number, number, number];

export const MOROW_BADGE_BOT_ID = '9236677479';
export const MOROW_BADGE_BOT_USERNAME = 'mg_badges_bot';
// 7th emoji from https://t.me/addemoji/AdaptivePixelEmoji (animated, needs_repainting pixel crown)
export const MOROW_CROWN_EMOJI_ID = '5373346752671804066';
export const MOROW_DEV_BADGE_EMOJI_ID = '5359407509327085568';
export const MOROW_DEV_USERNAME = 'th3red';
export const MOROW_OFFICIAL_CHANNEL = 'morowgram';

function peerHasUsername(peer: { usernames?: { username: string }[] } | undefined, target: string): boolean {
  if (!peer?.usernames?.length) return false;
  const lower = target.toLowerCase();
  return peer.usernames.some((item) => item.username.toLowerCase() === lower);
}

export function isMorowDeveloperPeer(peer: { usernames?: { username: string }[] } | undefined): boolean {
  return peerHasUsername(peer, MOROW_DEV_USERNAME);
}

export function isMorowOfficialChannelPeer(peer: { usernames?: { username: string }[] } | undefined): boolean {
  return peerHasUsername(peer, MOROW_OFFICIAL_CHANNEL);
}

const IDB_RECORDS_KEY = 'records';
const LS_FIRST_LAUNCH_DONE = 'morow_badges_first_launch_done';
const LS_LAST_UPDATED = 'morow_badges_last_updated';
const MAX_PAGES = 50;
const SYNC_INTERVAL_MS = 15 * 60 * 1000;
const RETRY_BASE_MS = 15_000;

const cache = new Map<string, MorowBadgeRecord>();
const listeners = new Set<() => void>();
const modalListeners = new Set<(event: MorowSupporterModalEvent) => void>();

export function openMorowSupporterModal(
  userId?: string,
  mode: MorowSupporterModalMode = 'supporter',
  peerTitle?: string,
) {
  const event: MorowSupporterModalEvent = {
    isOpen: true,
    userId,
    mode,
    peerTitle,
  };
  modalListeners.forEach((listener) => {
    try {
      listener(event);
    } catch {
      // ignore subscriber errors
    }
  });
}

export function closeMorowSupporterModal() {
  const event: MorowSupporterModalEvent = { isOpen: false };
  modalListeners.forEach((listener) => {
    try {
      listener(event);
    } catch {
      // ignore subscriber errors
    }
  });
}

export function subscribeMorowSupporterModal(listener: (event: MorowSupporterModalEvent) => void) {
  modalListeners.add(listener);
  return () => {
    modalListeners.delete(listener);
  };
}

function parseColorToRgb(input: string): RgbTuple | undefined {
  const raw = input.trim();
  if (!raw) return undefined;

  if (raw.startsWith('#')) {
    const hex = raw.slice(1);
    if (hex.length === 3) {
      return [
        parseInt(hex[0] + hex[0], 16),
        parseInt(hex[1] + hex[1], 16),
        parseInt(hex[2] + hex[2], 16),
      ];
    }
    if (hex.length >= 6) {
      return [
        parseInt(hex.slice(0, 2), 16),
        parseInt(hex.slice(2, 4), 16),
        parseInt(hex.slice(4, 6), 16),
      ];
    }
    return undefined;
  }

  const rgbMatch = raw.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/i);
  if (rgbMatch) {
    return [
      Math.max(0, Math.min(255, Math.round(Number(rgbMatch[1])))),
      Math.max(0, Math.min(255, Math.round(Number(rgbMatch[2])))),
      Math.max(0, Math.min(255, Math.round(Number(rgbMatch[3])))),
    ];
  }

  return undefined;
}

function rgbToHsv([rRaw, gRaw, bRaw]: RgbTuple): [number, number, number] {
  const r = rRaw / 255;
  const g = gRaw / 255;
  const b = bRaw / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;

  let h = 0;
  if (d !== 0) {
    if (max === r) {
      h = ((g - b) / d) % 6;
    } else if (max === g) {
      h = (b - r) / d + 2;
    } else {
      h = (r - g) / d + 4;
    }
    h *= 60;
    if (h < 0) h += 360;
  }

  const s = max === 0 ? 0 : d / max;
  return [h, s, max];
}

function hsvToRgb(hRaw: number, sRaw: number, vRaw: number): RgbTuple {
  const h = ((hRaw % 360) + 360) % 360;
  const s = Math.max(0, Math.min(1, sRaw));
  const v = Math.max(0, Math.min(1, vRaw));
  const c = v * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = v - c;

  let r = 0;
  let g = 0;
  let b = 0;
  if (h < 60) {
    r = c; g = x;
  } else if (h < 120) {
    r = x; g = c;
  } else if (h < 180) {
    g = c; b = x;
  } else if (h < 240) {
    g = x; b = c;
  } else if (h < 300) {
    r = x; b = c;
  } else {
    r = c; b = x;
  }

  return [
    Math.round((r + m) * 255),
    Math.round((g + m) * 255),
    Math.round((b + m) * 255),
  ];
}

export function rgbToHex([r, g, b]: RgbTuple): string {
  const toHex = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function blendRgb(a: RgbTuple, b: RgbTuple, ratio: number): RgbTuple {
  const t = Math.max(0, Math.min(1, ratio));
  return [
    Math.round(a[0] + (b[0] - a[0]) * t),
    Math.round(a[1] + (b[1] - a[1]) * t),
    Math.round(a[2] + (b[2] - a[2]) * t),
  ];
}

export function shiftHexColor(
  input: string | RgbTuple,
  hueShift: number,
  saturationScale: number,
  valueScale: number,
): string {
  const rgb = typeof input === 'string' ? (parseColorToRgb(input) || [51, 144, 236]) : input;
  const [h, s, v] = rgbToHsv(rgb);
  const shifted = hsvToRgb(h + hueShift, Math.min(1, s * saturationScale), Math.min(1, v * valueScale));
  return rgbToHex(shifted);
}

export function getCssAccentRgb(): RgbTuple {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return [51, 144, 236];
  }
  const style = window.getComputedStyle(document.documentElement);
  const value = style.getPropertyValue('--color-primary') || style.getPropertyValue('--accent-color');
  return parseColorToRgb(value) || [51, 144, 236];
}

export function getCssSurfaceRgb(): RgbTuple {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return [255, 255, 255];
  }
  const style = window.getComputedStyle(document.documentElement);
  const value = style.getPropertyValue('--color-background');
  return parseColorToRgb(value) || [255, 255, 255];
}

export function getMorowCrownPalette() {
  const accent = getCssAccentRgb();
  const surface = getCssSurfaceRgb();
  const color1 = shiftHexColor(accent, -10, 0.75, 1.15);
  const color2 = shiftHexColor(accent, 18, 0.6, 1.1);
  const color3 = shiftHexColor(accent, -22, 0.85, 0.92);
  const color1Rgb = parseColorToRgb(color1) || accent;
  const color2Rgb = parseColorToRgb(color2) || accent;
  const midRgb = blendRgb(color1Rgb, color2Rgb, 0.5);
  const luminance = (0.299 * midRgb[0] + 0.587 * midRgb[1] + 0.114 * midRgb[2]) / 255;
  const pillTextColor = luminance > 0.66 ? '#1c1c1e' : '#ffffff';

  return {
    accentRgb: accent,
    accentHex: rgbToHex(accent),
    surfaceRgb: surface,
    color1,
    color2,
    color3,
    color1Rgb,
    color2Rgb,
    edgeRgb: blendRgb(accent, surface, 0.5),
    bannerEdgeRgb: blendRgb(accent, surface, 0.35),
    bannerWhite2Rgb: blendRgb([255, 255, 255], color2Rgb, 0.35),
    pillTextColor,
  };
}

let isInitialized = false;
let isSyncInFlight = false;
let isAutoStarted = false;
let failures = 0;
let lastAttempt = 0;
let syncTimer: number | undefined;

function nowSec() {
  return Math.floor(Date.now() / 1000);
}

function isRecordActive(rec: MorowBadgeRecord, currentSec = nowSec()) {
  return rec.expiresAt > currentSec;
}

function notifyListeners() {
  listeners.forEach((listener) => {
    try {
      listener();
    } catch {
      // ignore subscriber errors
    }
  });
}

function readMeta() {
  try {
    const firstLaunchDone = localStorage.getItem(LS_FIRST_LAUNCH_DONE) === '1';
    const rawLastUpdated = Number(localStorage.getItem(LS_LAST_UPDATED) || '0');
    const lastUpdated = Number.isFinite(rawLastUpdated) && rawLastUpdated > 0 ? Math.floor(rawLastUpdated) : 0;
    return { firstLaunchDone, lastUpdated };
  } catch {
    return { firstLaunchDone: false, lastUpdated: 0 };
  }
}

function writeMeta(firstLaunchDone: boolean, lastUpdated: number) {
  try {
    localStorage.setItem(LS_FIRST_LAUNCH_DONE, firstLaunchDone ? '1' : '0');
    localStorage.setItem(LS_LAST_UPDATED, String(Math.max(0, Math.floor(lastUpdated))));
  } catch {
    // ignore storage errors
  }
}

async function persistCache() {
  try {
    const currentSec = nowSec();
    const active = Array.from(cache.values()).filter((rec) => isRecordActive(rec, currentSec));
    await MOROW_BADGES_IDB_STORE.set(IDB_RECORDS_KEY, active);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.warn('Failed to persist morowGram badges:', err);
  }
}

function scheduleNextTick(delayMs: number) {
  if (typeof window === 'undefined') return;
  if (syncTimer !== undefined) {
    window.clearTimeout(syncTimer);
  }
  syncTimer = window.setTimeout(() => {
    runAutoTick();
  }, delayMs);
}

function runAutoTick() {
  lastAttempt = Date.now();
  void syncMorowBadges(false).then((result) => {
    if (result.ok) {
      failures = 0;
      scheduleNextTick(SYNC_INTERVAL_MS);
    } else {
      failures += 1;
      const delay = failures <= 8 ? RETRY_BASE_MS * Math.min(failures, 4) : SYNC_INTERVAL_MS;
      scheduleNextTick(delay);
    }
  });
}

function startAutoSync() {
  if (isAutoStarted || typeof window === 'undefined') return;
  isAutoStarted = true;
  scheduleNextTick(3000);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && Date.now() - lastAttempt >= SYNC_INTERVAL_MS) {
      scheduleNextTick(1000);
    }
  });
}

export function initMorowBadges() {
  if (isInitialized) return;
  isInitialized = true;

  void MOROW_BADGES_IDB_STORE.get<MorowBadgeRecord[]>(IDB_RECORDS_KEY)
    .then((rows) => {
      if (!Array.isArray(rows)) return;
      const currentSec = nowSec();
      cache.clear();
      rows.forEach((rec) => {
        if (rec && rec.userId && Number.isFinite(rec.number) && isRecordActive(rec, currentSec)) {
          cache.set(String(rec.userId), rec);
        }
      });
      notifyListeners();
    })
    .catch((err) => {
      // eslint-disable-next-line no-console
      console.warn('Failed to load morowGram badges from IDB:', err);
    });

  startAutoSync();
}

export function subscribeMorowBadges(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getMorowBadgeRecord(userId: string | undefined): MorowBadgeRecord | undefined {
  if (!userId) return undefined;
  const rec = cache.get(userId);
  if (!rec) return undefined;
  if (!isRecordActive(rec)) {
    cache.delete(userId);
    return undefined;
  }
  return rec;
}

export function getMorowBadgesActiveCount(): number {
  const currentSec = nowSec();
  let count = 0;
  cache.forEach((rec) => {
    if (isRecordActive(rec, currentSec)) {
      count += 1;
    }
  });
  return count;
}

export function formatMorowBadgeNumber(num: number) {
  return `#${num}`;
}

export function useMorowBadge(userId: string | undefined): MorowBadgeRecord | undefined {
  const [record, setRecord] = useState<MorowBadgeRecord | undefined>(() => getMorowBadgeRecord(userId));

  useEffect(() => {
    setRecord(getMorowBadgeRecord(userId));
    return subscribeMorowBadges(() => {
      setRecord(getMorowBadgeRecord(userId));
    });
  }, [userId]);

  return record;
}

export function useMorowBadgesCount(): number {
  const [count, setCount] = useState<number>(() => getMorowBadgesActiveCount());

  useEffect(() => {
    setCount(getMorowBadgesActiveCount());
    return subscribeMorowBadges(() => {
      setCount(getMorowBadgesActiveCount());
    });
  }, []);

  return count;
}

type SyncJsonPayload = {
  m?: 'full' | 'diff' | 'noop';
  t?: number;
  b?: unknown[];
  d?: unknown[];
  next?: string;
};

function parseRecordItems(items: unknown[] | undefined, out: MorowBadgeRecord[]) {
  if (!Array.isArray(items)) return;
  for (const item of items) {
    if (!Array.isArray(item) || item.length < 3) continue;
    const uid = String(item[0]);
    const num = Number(item[1]);
    const exp = Number(item[2]);
    const txt = item.length >= 4 && typeof item[3] === 'string' && item[3].length > 0
      ? item[3]
      : undefined;
    if (uid && uid !== '0' && Number.isFinite(num) && num >= 0 && Number.isFinite(exp)) {
      out.push({
        userId: uid,
        number: Math.floor(num),
        customText: txt,
        expiresAt: Math.floor(exp),
      });
    }
  }
}

export async function syncMorowBadges(forceFull = false): Promise<MorowBadgeSyncResult> {
  initMorowBadges();
  if (isSyncInFlight) {
    return { ok: false, activeCount: getMorowBadgesActiveCount(), error: 'BUSY' };
  }

  isSyncInFlight = true;
  try {
    const meta = readMeta();
    const isFirstLaunch = forceFull || !meta.firstLaunchDone;
    const lastUpdated = isFirstLaunch ? 0 : meta.lastUpdated;
    const query = `sync f=${isFirstLaunch ? 1 : 0} t=${lastUpdated}`;

    let offset = '';
    let detectedMode: 'full' | 'diff' | 'noop' | undefined;
    let serverTime = 0;
    const accRecords: MorowBadgeRecord[] = [];
    const accDeletes: string[] = [];

    for (let page = 0; page < MAX_PAGES; page += 1) {
      const response = await callApi('fetchMorowBadgesSyncPage', {
        botUsername: MOROW_BADGE_BOT_USERNAME,
        query,
        offset,
      });

      if (!response || response.error || !response.payload) {
        return {
          ok: false,
          activeCount: getMorowBadgesActiveCount(),
          error: response?.error || 'EMPTY_RESPONSE',
        };
      }

      let parsed: SyncJsonPayload;
      try {
        parsed = JSON.parse(response.payload) as SyncJsonPayload;
      } catch {
        return { ok: false, activeCount: getMorowBadgesActiveCount(), error: 'PARSE_ERROR' };
      }

      const mode = parsed.m || detectedMode || 'noop';
      detectedMode = mode;
      if (typeof parsed.t === 'number' && Number.isFinite(parsed.t)) {
        serverTime = Math.floor(parsed.t);
      }

      parseRecordItems(parsed.b, accRecords);
      if (Array.isArray(parsed.d)) {
        for (const id of parsed.d) {
          accDeletes.push(String(id));
        }
      }

      const nextOffset = response.nextOffset || (typeof parsed.next === 'string' && parsed.next ? parsed.next : '');
      if (nextOffset && mode !== 'noop') {
        offset = nextOffset;
      } else {
        break;
      }
    }

    const currentSec = nowSec();
    const mode = detectedMode || 'noop';

    if (mode === 'full') {
      cache.clear();
      accRecords.forEach((rec) => {
        if (isRecordActive(rec, currentSec)) {
          cache.set(rec.userId, rec);
        }
      });
      await persistCache();
    } else if (mode === 'diff') {
      accDeletes.forEach((id) => {
        cache.delete(id);
      });
      accRecords.forEach((rec) => {
        if (isRecordActive(rec, currentSec)) {
          cache.set(rec.userId, rec);
        } else {
          cache.delete(rec.userId);
        }
      });
      await persistCache();
    } else {
      cache.forEach((rec, key) => {
        if (!isRecordActive(rec, currentSec)) {
          cache.delete(key);
        }
      });
    }

    writeMeta(true, serverTime > 0 ? serverTime : currentSec);
    notifyListeners();

    return { ok: true, activeCount: getMorowBadgesActiveCount() };
  } catch (err) {
    return {
      ok: false,
      activeCount: getMorowBadgesActiveCount(),
      error: err instanceof Error ? err.message : 'SYNC_ERROR',
    };
  } finally {
    isSyncInFlight = false;
  }
}
