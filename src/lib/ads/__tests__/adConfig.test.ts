import assert from 'node:assert/strict';
import test from 'node:test';
import {
  AD_REWARD_XP,
  DAILY_AD_REWARD_LIMIT,
  DAILY_AI_SCAN_UNLOCK_LIMIT,
  DAILY_INTERSTITIAL_LIMIT,
  INTERSTITIAL_COOLDOWN_MS,
  INTERSTITIAL_INITIAL_GRACE_MS,
  INTERSTITIAL_MIN_NAVIGATIONS,
  REWARDED_AD_DURATION_SECONDS,
  getAdConfigStatus,
  getDailyAdRewardProgress,
  getDailyAiScanUnlockProgress,
  isUserPremium,
  normalizeInterstitialHistory,
  resolveAdSenseSlot,
  shouldTriggerPeriodicInterstitial,
} from '../adConfig.ts';
import { normalizeGamificationState } from '../../gamification/xpAndQuests.ts';
import { adRewardClaimSchema } from '../../validation/schemas.ts';

test('getDailyAdRewardProgress handles missing, same-day, exhausted, and stale UTC dates', () => {
  const today = '2026-12-02';

  const fresh = getDailyAdRewardProgress(undefined, today);
  assert.deepEqual(fresh, {
    usedToday: 0,
    remainingToday: DAILY_AD_REWARD_LIMIT,
    limit: DAILY_AD_REWARD_LIMIT,
  });

  const partial = getDailyAdRewardProgress(
    {
      adRewards: {
        date: today,
        count: 2,
        lastClaimedAt: '2026-12-02T10:15:00.000Z',
      },
    },
    today
  );
  assert.deepEqual(partial, {
    usedToday: 2,
    remainingToday: 1,
    limit: DAILY_AD_REWARD_LIMIT,
  });

  const exhausted = getDailyAdRewardProgress(
    {
      adRewards: {
        date: today,
        count: 5,
      },
    },
    today
  );
  assert.equal(exhausted.usedToday, 5);
  assert.equal(exhausted.remainingToday, 0);

  const staleDate = getDailyAdRewardProgress(
    {
      adRewards: {
        date: '2026-12-01',
        count: 3,
      },
    },
    today
  );
  assert.deepEqual(staleDate, {
    usedToday: 0,
    remainingToday: DAILY_AD_REWARD_LIMIT,
    limit: DAILY_AD_REWARD_LIMIT,
  });
});

test('isUserPremium accurately detects Pro profile and active/trialing subscription status', () => {
  assert.equal(isUserPremium(null), false);
  assert.equal(
    isUserPremium({
      profile: { planTier: 'free' } as any,
      subscription: { status: 'free' } as any,
    }),
    false
  );
  assert.equal(
    isUserPremium({
      profile: { planTier: 'free' } as any,
      subscription: { status: 'expired' } as any,
    }),
    false
  );
  assert.equal(
    isUserPremium({
      profile: { planTier: 'pro' } as any,
      subscription: { status: 'free' } as any,
    }),
    true
  );
  assert.equal(
    isUserPremium({
      profile: { planTier: 'free' } as any,
      subscription: { status: 'trialing' } as any,
    }),
    true
  );
  assert.equal(
    isUserPremium({
      profile: { planTier: 'free' } as any,
      subscription: { status: 'active' } as any,
    }),
    true
  );
});

test('resolveAdSenseSlot selects banner/native slots cleanly and schema accepts physical placement', () => {
  const cfg = {
    adsenseSlotBanner: '1111111111',
    adsenseSlotNative: '2222222222',
  };

  assert.equal(resolveAdSenseSlot('dashboard', cfg), '1111111111');
  assert.equal(resolveAdSenseSlot('physical', cfg), '1111111111');
  assert.equal(resolveAdSenseSlot('nutrition', cfg), '2222222222');
  assert.equal(resolveAdSenseSlot('economic', cfg), '2222222222');
  assert.equal(resolveAdSenseSlot('physical', cfg, '9999999999'), '9999999999');

  const parsed = adRewardClaimSchema.safeParse({
    placement: 'physical',
    watchedSeconds: 15,
  });
  assert.equal(parsed.success, true);
});

test('normalizeGamificationState sanitizes adRewards fields and drops malformed dates', () => {
  const normalizedValid = normalizeGamificationState({
    bonusXp: 45,
    adRewards: {
      date: '2026-12-02',
      count: 2,
      lastClaimedAt: '2026-12-02T10:00:00.000Z',
    },
  });
  assert.equal(normalizedValid.bonusXp, 45);
  assert.deepEqual(normalizedValid.adRewards, {
    date: '2026-12-02',
    count: 2,
    lastClaimedAt: '2026-12-02T10:00:00.000Z',
  });

  const clampedHighCount = normalizeGamificationState({
    adRewards: {
      date: '2026-12-02',
      count: 99,
    },
  });
  assert.equal(clampedHighCount.adRewards?.count, 20);

  const invalidDate = normalizeGamificationState({
    adRewards: {
      date: 'not-a-date',
      count: 2,
    },
  });
  assert.equal(invalidDate.adRewards, undefined);
});

test('ad reward constants and default unconfigured config status are consistent', () => {
  assert.equal(DAILY_AD_REWARD_LIMIT, 3);
  assert.equal(AD_REWARD_XP, 15);
  assert.equal(REWARDED_AD_DURATION_SECONDS, 15);

  const status = getAdConfigStatus();
  assert.equal(typeof status.webAdsenseReady, 'boolean');
  assert.equal(typeof status.nativeAdmobReady, 'boolean');
});

test('shouldTriggerPeriodicInterstitial enforces Pro exemption, focus timer lock, grace window, cooldown, and daily limit', () => {
  const sessionStart = 1_000_000;
  const eligibleNow = sessionStart + INTERSTITIAL_INITIAL_GRACE_MS + 10_000;
  const dateKey = '2026-12-08';

  const base = {
    isPremium: false,
    onboardingCompleted: true,
    navigationCount: INTERSTITIAL_MIN_NAVIGATIONS,
    sessionStartedAtMs: sessionStart,
    nowMs: eligibleNow,
    dateKey,
    focusTimerRunning: false,
    hasBlockingOverlay: false,
    history: null,
  };

  assert.equal(shouldTriggerPeriodicInterstitial(base), true);
  assert.equal(shouldTriggerPeriodicInterstitial({ ...base, isPremium: true }), false);
  assert.equal(shouldTriggerPeriodicInterstitial({ ...base, onboardingCompleted: false }), false);
  assert.equal(shouldTriggerPeriodicInterstitial({ ...base, focusTimerRunning: true }), false);
  assert.equal(shouldTriggerPeriodicInterstitial({ ...base, hasBlockingOverlay: true }), false);
  assert.equal(
    shouldTriggerPeriodicInterstitial({ ...base, navigationCount: INTERSTITIAL_MIN_NAVIGATIONS - 1 }),
    false
  );
  assert.equal(
    shouldTriggerPeriodicInterstitial({ ...base, nowMs: sessionStart + INTERSTITIAL_INITIAL_GRACE_MS - 1 }),
    false
  );

  // Within cooldown
  assert.equal(
    shouldTriggerPeriodicInterstitial({
      ...base,
      history: {
        date: dateKey,
        count: 1,
        lastShownAtMs: eligibleNow - (INTERSTITIAL_COOLDOWN_MS - 1000),
      },
    }),
    false
  );

  // After cooldown
  assert.equal(
    shouldTriggerPeriodicInterstitial({
      ...base,
      history: {
        date: dateKey,
        count: 1,
        lastShownAtMs: eligibleNow - INTERSTITIAL_COOLDOWN_MS - 1000,
      },
    }),
    true
  );

  // At daily limit
  assert.equal(
    shouldTriggerPeriodicInterstitial({
      ...base,
      history: {
        date: dateKey,
        count: DAILY_INTERSTITIAL_LIMIT,
        lastShownAtMs: eligibleNow - INTERSTITIAL_COOLDOWN_MS - 1000,
      },
    }),
    false
  );

  // Resets on new calendar day
  assert.deepEqual(normalizeInterstitialHistory({ date: '2026-12-07', count: 4, lastShownAtMs: 999 }, dateKey), {
    date: dateKey,
    count: 0,
    lastShownAtMs: 0,
  });

  // Resolves interstitial slot fallback cleanly
  assert.equal(
    resolveAdSenseSlot('interstitial', {
      adsenseSlotBanner: 'banner-1',
      adsenseSlotNative: 'native-2',
      adsenseSlotInterstitial: 'interstitial-3',
    }),
    'interstitial-3'
  );
  assert.equal(
    resolveAdSenseSlot('interstitial', {
      adsenseSlotBanner: 'banner-1',
      adsenseSlotNative: 'native-2',
    }),
    'native-2'
  );
});

test('getDailyAiScanUnlockProgress enforces 2/day limit, available credits, clamping, and stale UTC reset', () => {
  assert.equal(DAILY_AI_SCAN_UNLOCK_LIMIT, 2);
  const today = '2026-12-08';

  assert.deepEqual(getDailyAiScanUnlockProgress(undefined, today), {
    dateKey: today,
    grantedToday: 0,
    usedToday: 0,
    availableScans: 0,
    remainingUnlockableToday: 2,
    limit: 2,
  });

  assert.deepEqual(
    getDailyAiScanUnlockProgress(
      {
        aiScanUnlocks: {
          date: today,
          granted: 2,
          used: 1,
        },
      },
      today
    ),
    {
      dateKey: today,
      grantedToday: 2,
      usedToday: 1,
      availableScans: 1,
      remainingUnlockableToday: 0,
      limit: 2,
    }
  );

  // Oversized values clamp safely and usedToday clamps to grantedToday
  assert.deepEqual(
    getDailyAiScanUnlockProgress(
      {
        aiScanUnlocks: {
          date: today,
          granted: 99,
          used: 50,
        },
      },
      today
    ),
    {
      dateKey: today,
      grantedToday: 2,
      usedToday: 2,
      availableScans: 0,
      remainingUnlockableToday: 0,
      limit: 2,
    }
  );

  assert.deepEqual(
    getDailyAiScanUnlockProgress(
      {
        aiScanUnlocks: {
          date: '2026-12-07',
          granted: 2,
          used: 0,
        },
      },
      today
    ),
    {
      dateKey: today,
      grantedToday: 0,
      usedToday: 0,
      availableScans: 0,
      remainingUnlockableToday: 2,
      limit: 2,
    }
  );
});

test('normalizeGamificationState sanitizes aiScanUnlocks and adRewardClaimSchema accepts ai_scan rewardType', () => {
  const valid = normalizeGamificationState({
    aiScanUnlocks: {
      date: '2026-12-08',
      granted: 2,
      used: 1,
    },
  });
  assert.deepEqual(valid.aiScanUnlocks, {
    date: '2026-12-08',
    granted: 2,
    used: 1,
  });

  const clamped = normalizeGamificationState({
    aiScanUnlocks: {
      date: '2026-12-08',
      granted: 50,
      used: 50,
    },
  });
  assert.equal(clamped.aiScanUnlocks?.granted, 10);
  assert.equal(clamped.aiScanUnlocks?.used, 10);

  const malformed = normalizeGamificationState({
    aiScanUnlocks: {
      date: 'invalid',
      granted: 1,
      used: 0,
    },
  });
  assert.equal(malformed.aiScanUnlocks, undefined);

  const claimDefault = adRewardClaimSchema.safeParse({
    placement: 'physical',
    watchedSeconds: 15,
  });
  assert.equal(claimDefault.success, true);
  if (claimDefault.success) {
    assert.equal(claimDefault.data.rewardType, 'xp');
  }

  const claimAiScan = adRewardClaimSchema.safeParse({
    placement: 'nutrition',
    watchedSeconds: 15,
    rewardType: 'ai_scan',
  });
  assert.equal(claimAiScan.success, true);
  if (claimAiScan.success) {
    assert.equal(claimAiScan.data.rewardType, 'ai_scan');
  }
});

