import type { BootstrapPayload, GamificationState } from '../../types/domain.ts';
import { dayKeyForUser, type TimeZoneInput } from '../utils/day.ts';

export const DAILY_AD_REWARD_LIMIT = 3;
export const DAILY_AI_SCAN_UNLOCK_LIMIT = 2;
export const AD_REWARD_XP = 15;
export const REWARDED_AD_DURATION_SECONDS = 15;
export const AD_REWARD_COOLDOWN_MS = 10_000;

export const INTERSTITIAL_SKIP_SECONDS = 5;
export const INTERSTITIAL_COOLDOWN_MS = 5 * 60 * 1000;
export const INTERSTITIAL_INITIAL_GRACE_MS = 90 * 1000;
export const INTERSTITIAL_MIN_NAVIGATIONS = 3;
export const DAILY_INTERSTITIAL_LIMIT = 4;

export type AdPlacement =
  | 'dashboard'
  | 'physical'
  | 'nutrition'
  | 'economic'
  | 'daily_boost'
  | 'interstitial';

export interface AdConfigStatus {
  adsenseClientId: string;
  adsenseSlotBanner: string;
  adsenseSlotNative: string;
  adsenseSlotInterstitial: string;
  admobAndroidBannerId: string;
  admobIosBannerId: string;
  admobRewardedId: string;
  admobAndroidInterstitialId: string;
  admobIosInterstitialId: string;
  webAdsenseReady: boolean;
  nativeAdmobReady: boolean;
}

export interface InterstitialHistoryState {
  date: string;
  count: number;
  lastShownAtMs: number;
}

const INTERSTITIAL_STORAGE_KEY = 'kairos_interstitial_history_v1';

declare global {
  interface Window {
    adsbygoogle?: Array<Record<string, unknown>>;
  }
}

function readEnv(key: string): string {
  try {
    const metaEnv = (import.meta as unknown as { env?: Record<string, string | undefined> })?.env;
    return (metaEnv?.[key] || '').trim();
  } catch {
    return '';
  }
}

export function isUserPremium(
  data?: Pick<BootstrapPayload, 'profile' | 'subscription'> | null
): boolean {
  if (!data) return false;
  if (data.profile?.planTier === 'pro') return true;
  const subStatus = data.subscription?.status;
  return subStatus === 'active' || subStatus === 'trialing';
}

export function getAdConfigStatus(): AdConfigStatus {
  const adsenseClientId =
    readEnv('VITE_ADSENSE_CLIENT_ID') ||
    readEnv('VITE_GOOGLE_ADSENSE_CLIENT_ID') ||
    readEnv('VITE_ADSENSE_PUBLISHER_ID');
  const adsenseSlotBanner =
    readEnv('VITE_ADSENSE_SLOT_BANNER') || readEnv('VITE_ADSENSE_SLOT_ID');
  const adsenseSlotNative =
    readEnv('VITE_ADSENSE_SLOT_NATIVE') || adsenseSlotBanner;
  const adsenseSlotInterstitial =
    readEnv('VITE_ADSENSE_SLOT_INTERSTITIAL') || adsenseSlotNative || adsenseSlotBanner;
  const admobAndroidBannerId = readEnv('VITE_ADMOB_ANDROID_BANNER_ID');
  const admobIosBannerId = readEnv('VITE_ADMOB_IOS_BANNER_ID');
  const admobRewardedId = readEnv('VITE_ADMOB_REWARDED_ID');
  const admobAndroidInterstitialId = readEnv('VITE_ADMOB_ANDROID_INTERSTITIAL_ID');
  const admobIosInterstitialId = readEnv('VITE_ADMOB_IOS_INTERSTITIAL_ID');

  const validAdsenseClient = /^ca-pub-\d{10,20}$/.test(adsenseClientId);

  return {
    adsenseClientId,
    adsenseSlotBanner,
    adsenseSlotNative,
    adsenseSlotInterstitial,
    admobAndroidBannerId,
    admobIosBannerId,
    admobRewardedId,
    admobAndroidInterstitialId,
    admobIosInterstitialId,
    webAdsenseReady:
      validAdsenseClient && Boolean(adsenseSlotBanner || adsenseSlotNative || adsenseSlotInterstitial),
    nativeAdmobReady: Boolean(
      admobAndroidBannerId ||
        admobIosBannerId ||
        admobRewardedId ||
        admobAndroidInterstitialId ||
        admobIosInterstitialId
    ),
  };
}

export function resolveAdSenseSlot(
  placement: AdPlacement,
  config: Pick<AdConfigStatus, 'adsenseSlotBanner' | 'adsenseSlotNative'> &
    Partial<Pick<AdConfigStatus, 'adsenseSlotInterstitial'>>,
  overrideSlotId?: string
): string {
  if (overrideSlotId && overrideSlotId.trim()) return overrideSlotId.trim();
  if (placement === 'interstitial') {
    return config.adsenseSlotInterstitial || config.adsenseSlotNative || config.adsenseSlotBanner;
  }
  if (placement === 'dashboard' || placement === 'physical') {
    return config.adsenseSlotBanner || config.adsenseSlotNative;
  }
  return config.adsenseSlotNative || config.adsenseSlotBanner;
}

let adsenseScriptInjected = false;

export function ensureAdSenseScriptLoaded(clientId: string): boolean {
  if (typeof document === 'undefined') return false;
  if (!/^ca-pub-\d{10,20}$/.test(clientId)) return false;

  const existing = document.querySelector('script[data-kairos-adsense="true"]');
  if (existing || adsenseScriptInjected) {
    adsenseScriptInjected = true;
    return true;
  }

  try {
    const script = document.createElement('script');
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(clientId)}`;
    script.setAttribute('data-kairos-adsense', 'true');
    document.head.appendChild(script);
    adsenseScriptInjected = true;
    return true;
  } catch {
    return false;
  }
}

export function normalizeInterstitialHistory(
  raw: unknown,
  dateKey: string
): InterstitialHistoryState {
  const input = (raw && typeof raw === 'object' ? raw : {}) as Partial<InterstitialHistoryState>;
  if (input.date !== dateKey) {
    return { date: dateKey, count: 0, lastShownAtMs: 0 };
  }
  const count = Math.max(0, Math.min(20, Math.floor(Number(input.count) || 0)));
  const lastShownAtMs =
    Number.isFinite(Number(input.lastShownAtMs)) && Number(input.lastShownAtMs) > 0
      ? Number(input.lastShownAtMs)
      : 0;
  return { date: dateKey, count, lastShownAtMs };
}

export function readInterstitialHistory(dateKey: string): InterstitialHistoryState {
  if (typeof window === 'undefined') {
    return { date: dateKey, count: 0, lastShownAtMs: 0 };
  }
  try {
    const raw = window.localStorage.getItem(INTERSTITIAL_STORAGE_KEY);
    if (!raw) return { date: dateKey, count: 0, lastShownAtMs: 0 };
    return normalizeInterstitialHistory(JSON.parse(raw), dateKey);
  } catch {
    return { date: dateKey, count: 0, lastShownAtMs: 0 };
  }
}

export function recordInterstitialShown(
  dateKey: string,
  nowMs: number = Date.now()
): InterstitialHistoryState {
  const current = readInterstitialHistory(dateKey);
  const next: InterstitialHistoryState = {
    date: dateKey,
    count: current.count + 1,
    lastShownAtMs: nowMs,
  };
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(INTERSTITIAL_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  }
  return next;
}

export function shouldTriggerPeriodicInterstitial(params: {
  isPremium: boolean;
  onboardingCompleted: boolean;
  navigationCount: number;
  sessionStartedAtMs: number;
  nowMs: number;
  dateKey: string;
  focusTimerRunning: boolean;
  hasBlockingOverlay?: boolean;
  history?: InterstitialHistoryState | null;
}): boolean {
  if (params.isPremium || !params.onboardingCompleted) return false;
  if (params.focusTimerRunning || params.hasBlockingOverlay) return false;
  if (params.navigationCount < INTERSTITIAL_MIN_NAVIGATIONS) return false;
  if (params.nowMs - params.sessionStartedAtMs < INTERSTITIAL_INITIAL_GRACE_MS) return false;

  const history = normalizeInterstitialHistory(params.history, params.dateKey);
  if (history.count >= DAILY_INTERSTITIAL_LIMIT) return false;
  if (history.lastShownAtMs > 0 && params.nowMs - history.lastShownAtMs < INTERSTITIAL_COOLDOWN_MS) {
    return false;
  }

  return true;
}

/**
 * Single source of truth for the calendar day key used by both UI quota display
 * and server-side POST /api/ads/reward enforcement.
 */
export function resolveAdRewardDateKey(profileOrTz?: TimeZoneInput, at: Date = new Date()): string {
  return dayKeyForUser(profileOrTz, at);
}

export function getDailyAdRewardProgress(
  gamificationState?: Partial<GamificationState> | null,
  dateIsoOrProfile?: string | { timezone?: string | null } | null,
  at: Date = new Date()
): { usedToday: number; remainingToday: number; limit: number } {
  const dateKey =
    typeof dateIsoOrProfile === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateIsoOrProfile)
      ? dateIsoOrProfile
      : resolveAdRewardDateKey(dateIsoOrProfile, at);
  const rec = gamificationState?.adRewards;
  const usedToday = rec && rec.date === dateKey ? Math.max(0, Number(rec.count) || 0) : 0;
  return {
    usedToday,
    remainingToday: Math.max(0, DAILY_AD_REWARD_LIMIT - usedToday),
    limit: DAILY_AD_REWARD_LIMIT,
  };
}

export function evaluateDailyAdRewardQuota(
  gamificationState: Partial<GamificationState> | null | undefined,
  profileOrTz: TimeZoneInput,
  at: Date = new Date()
): {
  dateKey: string;
  usedToday: number;
  remainingToday: number;
  limit: number;
  canClaimQuota: boolean;
  inCooldown: boolean;
} {
  const dateKey = resolveAdRewardDateKey(profileOrTz, at);
  const progress = getDailyAdRewardProgress(gamificationState, dateKey, at);
  const lastClaimedAt = gamificationState?.adRewards?.lastClaimedAt;
  const lastMs = lastClaimedAt ? Date.parse(lastClaimedAt) : Number.NaN;
  const inCooldown = Number.isFinite(lastMs) && at.getTime() - lastMs < AD_REWARD_COOLDOWN_MS;
  return {
    dateKey,
    ...progress,
    canClaimQuota: progress.remainingToday > 0,
    inCooldown,
  };
}

export function getDailyAiScanUnlockProgress(
  gamificationState?: Partial<GamificationState> | null,
  dateIsoOrProfile?: string | { timezone?: string | null } | null,
  at: Date = new Date()
): {
  dateKey: string;
  grantedToday: number;
  usedToday: number;
  availableScans: number;
  remainingUnlockableToday: number;
  limit: number;
} {
  const dateKey =
    typeof dateIsoOrProfile === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateIsoOrProfile)
      ? dateIsoOrProfile
      : resolveAdRewardDateKey(dateIsoOrProfile, at);
  const rec = gamificationState?.aiScanUnlocks;
  const isSameDay = Boolean(rec && rec.date === dateKey);
  const grantedToday = isSameDay
    ? Math.max(0, Math.min(DAILY_AI_SCAN_UNLOCK_LIMIT, Math.floor(Number(rec?.granted) || 0)))
    : 0;
  const usedToday = isSameDay
    ? Math.max(0, Math.min(grantedToday, Math.floor(Number(rec?.used) || 0)))
    : 0;
  return {
    dateKey,
    grantedToday,
    usedToday,
    availableScans: Math.max(0, grantedToday - usedToday),
    remainingUnlockableToday: Math.max(0, DAILY_AI_SCAN_UNLOCK_LIMIT - grantedToday),
    limit: DAILY_AI_SCAN_UNLOCK_LIMIT,
  };
}
