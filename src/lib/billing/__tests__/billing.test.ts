import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeAnnualSavingsPercent,
  derivePlanTierFromStatus,
  formatUsd,
  FREE_MAX_ACTIVE_GOALS_PER_PILLAR,
  FREE_MAX_CUSTOM_FOODS,
  FREE_MAX_CUSTOM_RECIPES,
  FREE_MAX_HABITS_TOTAL,
  getPlanEntitlements,
  getRemainingTrialDays,
  inferBillingIntervalFromProductId,
  isFreeTrialEligible,
  KAIROS_PRICING,
  mapPayPalStatusToBillingStatus,
  mapRevenueCatEventToBillingState,
  mapStripeStatusToBillingStatus,
  PLAN_COMPARISON_ROWS,
} from '../plans.ts';
import {
  dailyAffirmationUpsertSchema,
  settingsUpdateSchema,
  stripeExpressSubscriptionCreateSchema,
  stripeSubscriptionVerifySchema,
} from '../../validation/schemas.ts';
import { getBillingCapabilities } from '../../../services/billing.ts';

test('annual plan savings calculation computes exact percentage discount', () => {
  assert.equal(computeAnnualSavingsPercent(15, 79.99), 56);
  assert.equal(KAIROS_PRICING.monthly.priceUsd, 15);
  assert.equal(KAIROS_PRICING.monthly.amountCents, 1500);
  assert.equal(KAIROS_PRICING.annual.trialDays, 7);
  assert.equal(formatUsd(KAIROS_PRICING.monthly.priceUsd), '$15');
  assert.equal(formatUsd(KAIROS_PRICING.annual.priceUsd), '$79.99');
});

test('Stripe subscription statuses map accurately to normalized entitlement tiers', () => {
  assert.equal(mapStripeStatusToBillingStatus('active'), 'active');
  assert.equal(mapStripeStatusToBillingStatus('trialing'), 'trialing');
  assert.equal(mapStripeStatusToBillingStatus('past_due'), 'past_due');
  assert.equal(mapStripeStatusToBillingStatus('canceled'), 'canceled');
  assert.equal(mapStripeStatusToBillingStatus('incomplete_expired'), 'expired');

  assert.equal(derivePlanTierFromStatus('active'), 'pro');
  assert.equal(derivePlanTierFromStatus('trialing'), 'pro');
  assert.equal(derivePlanTierFromStatus('past_due'), 'free');
  assert.equal(derivePlanTierFromStatus('canceled'), 'free');
  assert.equal(derivePlanTierFromStatus('expired'), 'free');
});

test('RevenueCat events map store providers, intervals, trials, and cancellations accurately', () => {
  const futureExpMs = Date.now() + 7 * 24 * 60 * 60 * 1000;
  const pastExpMs = Date.now() - 24 * 60 * 60 * 1000;

  const trialPurchase = mapRevenueCatEventToBillingState('INITIAL_PURCHASE', {
    period_type: 'TRIAL',
    product_id: 'kairos_pro_annual',
    store: 'APP_STORE',
    expiration_at_ms: futureExpMs,
  });
  assert.equal(trialPurchase.status, 'trialing');
  assert.equal(trialPurchase.planTier, 'pro');
  assert.equal(trialPurchase.provider, 'apple_app_store');
  assert.equal(trialPurchase.planInterval, 'annual');
  assert.equal(trialPurchase.cancelAtPeriodEnd, false);

  const renewalPlay = mapRevenueCatEventToBillingState('RENEWAL', {
    period_type: 'NORMAL',
    product_id: 'kairos_pro_monthly',
    store: 'PLAY_STORE',
    expiration_at_ms: futureExpMs,
  });
  assert.equal(renewalPlay.status, 'active');
  assert.equal(renewalPlay.planTier, 'pro');
  assert.equal(renewalPlay.provider, 'google_play');
  assert.equal(renewalPlay.planInterval, 'monthly');

  // Cancelled before period end keeps Pro until expiration_at_ms
  const cancelledInPeriod = mapRevenueCatEventToBillingState('CANCELLATION', {
    period_type: 'NORMAL',
    product_id: 'kairos_pro_annual',
    store: 'APP_STORE',
    expiration_at_ms: futureExpMs,
  });
  assert.equal(cancelledInPeriod.planTier, 'pro');
  assert.equal(cancelledInPeriod.cancelAtPeriodEnd, true);

  const expiredSub = mapRevenueCatEventToBillingState('EXPIRATION', {
    product_id: 'kairos_pro_annual',
    store: 'PLAY_STORE',
    expiration_at_ms: pastExpMs,
  });
  assert.equal(expiredSub.status, 'expired');
  assert.equal(expiredSub.planTier, 'free');
  assert.equal(expiredSub.planInterval, 'free');
});

test('inferBillingIntervalFromProductId detects monthly and annual product IDs cleanly', () => {
  assert.equal(inferBillingIntervalFromProductId('kairos_pro_annual_7999'), 'annual');
  assert.equal(inferBillingIntervalFromProductId('studio.kairos.pro.yearly'), 'annual');
  assert.equal(inferBillingIntervalFromProductId('kairos_pro_monthly_1500'), 'monthly');
  assert.equal(inferBillingIntervalFromProductId(''), 'free');
});

test('settingsUpdateSchema strips client-injected planTier attempts', () => {
  const parsed = settingsUpdateSchema.safeParse({
    profile: {
      currency: 'USD',
      planTier: 'pro',
    },
  });
  assert.equal(parsed.success, true);
  if (parsed.success) {
    assert.equal('planTier' in (parsed.data.profile ?? {}), false);
  }
});

test('dailyAffirmationUpsertSchema validates non-empty text up to 240 chars and YYYY-MM-DD dates', () => {
  assert.equal(dailyAffirmationUpsertSchema.safeParse({ text: '   ' }).success, false);
  assert.equal(dailyAffirmationUpsertSchema.safeParse({ text: 'a'.repeat(241) }).success, false);
  const ok = dailyAffirmationUpsertSchema.safeParse({
    affirmationDate: '2026-11-29',
    text: '  Ejecuto lo esencial hoy con claridad.  ',
  });
  assert.equal(ok.success, true);
  if (ok.success) {
    assert.equal(ok.data.text, 'Ejecuto lo esencial hoy con claridad.');
  }
});

test('getBillingCapabilities detects unconfigured, test, and live Stripe modes without returning secret values', () => {
  const prevKey = process.env.STRIPE_SECRET_KEY;
  try {
    delete process.env.STRIPE_SECRET_KEY;
    assert.equal(getBillingCapabilities().stripeMode, 'unconfigured');

    process.env.STRIPE_SECRET_KEY = 'sk_test_example_not_real';
    const testCaps = getBillingCapabilities();
    assert.equal(testCaps.stripeMode, 'test');
    assert.equal(testCaps.hasStripeSecretKey, true);
    assert.equal(testCaps.stripeCheckoutEnabled, true);
    assert.equal(JSON.stringify(testCaps).includes('sk_test_example_not_real'), false);

    process.env.STRIPE_SECRET_KEY = 'sk_live_example_not_real';
    assert.equal(getBillingCapabilities().stripeMode, 'live');
  } finally {
    if (prevKey === undefined) delete process.env.STRIPE_SECRET_KEY;
    else process.env.STRIPE_SECRET_KEY = prevKey;
  }
});

test('getPlanEntitlements, isFreeTrialEligible, and getRemainingTrialDays compute Pro perks and trial rules accurately', () => {
  const freeEnt = getPlanEntitlements('free');
  assert.equal(freeEnt.isPro, false);
  assert.equal(freeEnt.maxActiveGoalsPerPillar, FREE_MAX_ACTIVE_GOALS_PER_PILLAR);
  assert.equal(freeEnt.maxHabitsTotal, FREE_MAX_HABITS_TOTAL);
  assert.equal(freeEnt.maxCustomFoods, FREE_MAX_CUSTOM_FOODS);
  assert.equal(freeEnt.maxCustomRecipes, FREE_MAX_CUSTOM_RECIPES);
  assert.equal(freeEnt.quickLogAccess, true);
  assert.equal(freeEnt.aiCoachQuickLog, false);
  assert.equal(freeEnt.aiMealPhotoScan, false);
  assert.equal(freeEnt.fiSimulator, false);
  assert.equal(freeEnt.xpMultiplier, 1);
  assert.equal(freeEnt.extraFreezeShieldCap, 3);

  const proEnt = getPlanEntitlements('pro');
  assert.equal(proEnt.isPro, true);
  assert.equal(proEnt.maxActiveGoalsPerPillar, Number.POSITIVE_INFINITY);
  assert.equal(proEnt.maxHabitsTotal, Number.POSITIVE_INFINITY);
  assert.equal(proEnt.maxCustomFoods, Number.POSITIVE_INFINITY);
  assert.equal(proEnt.maxCustomRecipes, Number.POSITIVE_INFINITY);
  assert.equal(proEnt.quickLogAccess, true);
  assert.equal(proEnt.aiCoachQuickLog, true);
  assert.equal(proEnt.aiMealPhotoScan, true);
  assert.equal(proEnt.advancedInvestmentScenarios, true);
  assert.equal(proEnt.fiSimulator, true);
  assert.equal(proEnt.executiveAnalyticsInsights, true);
  assert.equal(proEnt.xpMultiplier, 1.25);
  assert.equal(proEnt.extraFreezeShieldCap, 5);

  assert.ok(PLAN_COMPARISON_ROWS.some((row) => row.id === 'quick_log_coach'));
  assert.ok(PLAN_COMPARISON_ROWS.some((row) => row.id === 'habits_library'));

  assert.equal(isFreeTrialEligible(null), true);
  assert.equal(isFreeTrialEligible({ provider: 'none', status: 'free', trialEndsAt: null }), true);
  assert.equal(isFreeTrialEligible({ provider: 'none', status: 'trialing', trialEndsAt: '2026-12-08T00:00:00Z' }), false);
  assert.equal(isFreeTrialEligible({ provider: 'none', status: 'expired', trialEndsAt: '2026-11-20T00:00:00Z' }), false);
  assert.equal(isFreeTrialEligible({ provider: 'stripe', status: 'active', trialEndsAt: null }), false);

  const nowMs = Date.UTC(2026, 11, 1, 0, 0, 0);
  const inThreeDays = new Date(nowMs + 3 * 24 * 60 * 60 * 1000).toISOString();
  const expiredYesterday = new Date(nowMs - 24 * 60 * 60 * 1000).toISOString();
  assert.equal(getRemainingTrialDays(inThreeDays, nowMs), 3);
  assert.equal(getRemainingTrialDays(expiredYesterday, nowMs), 0);
});

test('mapPayPalStatusToBillingStatus maps PayPal subscription statuses including trial cycles', () => {
  assert.equal(mapPayPalStatusToBillingStatus('ACTIVE'), 'active');
  assert.equal(mapPayPalStatusToBillingStatus('ACTIVE', { isInTrialCycle: true }), 'trialing');
  assert.equal(mapPayPalStatusToBillingStatus('APPROVAL_PENDING'), 'free');
  assert.equal(mapPayPalStatusToBillingStatus('SUSPENDED'), 'past_due');
  assert.equal(mapPayPalStatusToBillingStatus('CANCELLED'), 'canceled');
  assert.equal(mapPayPalStatusToBillingStatus('EXPIRED'), 'expired');
});

test('getBillingCapabilities detects unconfigured, sandbox, and live PayPal modes without exposing secrets', () => {
  const prevId = process.env.PAYPAL_CLIENT_ID;
  const prevSecret = process.env.PAYPAL_CLIENT_SECRET;
  const prevMode = process.env.PAYPAL_MODE;
  const prevWebhook = process.env.PAYPAL_WEBHOOK_ID;
  try {
    delete process.env.PAYPAL_CLIENT_ID;
    delete process.env.PAYPAL_CLIENT_SECRET;
    delete process.env.PAYPAL_MODE;
    delete process.env.PAYPAL_WEBHOOK_ID;
    assert.equal(getBillingCapabilities().paypalMode, 'unconfigured');
    assert.equal(getBillingCapabilities().paypalCheckoutEnabled, false);

    process.env.PAYPAL_CLIENT_ID = 'paypal_client_sandbox_test';
    process.env.PAYPAL_CLIENT_SECRET = 'paypal_secret_sandbox_test';
    process.env.PAYPAL_MODE = 'sandbox';
    process.env.PAYPAL_WEBHOOK_ID = 'WH-123456';
    const sandboxCaps = getBillingCapabilities();
    assert.equal(sandboxCaps.paypalMode, 'sandbox');
    assert.equal(sandboxCaps.paypalCheckoutEnabled, true);
    assert.equal(sandboxCaps.paypalWebhookEnabled, true);
    assert.equal(JSON.stringify(sandboxCaps).includes('paypal_secret_sandbox_test'), false);

    process.env.PAYPAL_MODE = 'live';
    assert.equal(getBillingCapabilities().paypalMode, 'live');
  } finally {
    if (prevId === undefined) delete process.env.PAYPAL_CLIENT_ID;
    else process.env.PAYPAL_CLIENT_ID = prevId;
    if (prevSecret === undefined) delete process.env.PAYPAL_CLIENT_SECRET;
    else process.env.PAYPAL_CLIENT_SECRET = prevSecret;
    if (prevMode === undefined) delete process.env.PAYPAL_MODE;
    else process.env.PAYPAL_MODE = prevMode;
    if (prevWebhook === undefined) delete process.env.PAYPAL_WEBHOOK_ID;
    else process.env.PAYPAL_WEBHOOK_ID = prevWebhook;
  }
});

test('getBillingCapabilities strictly requires pk_ publishable key for Express Checkout and rejects secret keys', () => {
  const prevSecret = process.env.STRIPE_SECRET_KEY;
  const prevVitePk = process.env.VITE_STRIPE_PUBLISHABLE_KEY;
  const prevPk = process.env.STRIPE_PUBLISHABLE_KEY;
  try {
    process.env.STRIPE_SECRET_KEY = 'sk_test_example_not_real';
    delete process.env.VITE_STRIPE_PUBLISHABLE_KEY;
    delete process.env.STRIPE_PUBLISHABLE_KEY;

    const withoutPk = getBillingCapabilities();
    assert.equal(withoutPk.hasStripePublishableKey, false);
    assert.equal(withoutPk.stripePublishableKey, '');
    assert.equal(withoutPk.stripeExpressCheckoutEnabled, false);

    // Reject a secret key accidentally placed into VITE_STRIPE_PUBLISHABLE_KEY
    process.env.VITE_STRIPE_PUBLISHABLE_KEY = 'sk_test_wrong_key_type';
    const leakedSecretGuard = getBillingCapabilities();
    assert.equal(leakedSecretGuard.hasStripePublishableKey, false);
    assert.equal(leakedSecretGuard.stripePublishableKey, '');
    assert.equal(leakedSecretGuard.stripeExpressCheckoutEnabled, false);

    // Allow genuine pk_test_ publishable key
    process.env.VITE_STRIPE_PUBLISHABLE_KEY = 'pk_test_example_public_key';
    const withPk = getBillingCapabilities();
    assert.equal(withPk.hasStripePublishableKey, true);
    assert.equal(withPk.stripePublishableKey, 'pk_test_example_public_key');
    assert.equal(withPk.stripeExpressCheckoutEnabled, true);
  } finally {
    if (prevSecret === undefined) delete process.env.STRIPE_SECRET_KEY;
    else process.env.STRIPE_SECRET_KEY = prevSecret;
    if (prevVitePk === undefined) delete process.env.VITE_STRIPE_PUBLISHABLE_KEY;
    else process.env.VITE_STRIPE_PUBLISHABLE_KEY = prevVitePk;
    if (prevPk === undefined) delete process.env.STRIPE_PUBLISHABLE_KEY;
    else process.env.STRIPE_PUBLISHABLE_KEY = prevPk;
  }
});

test('stripeExpressSubscriptionCreateSchema and stripeSubscriptionVerifySchema validate Express Checkout inputs', () => {
  assert.equal(stripeExpressSubscriptionCreateSchema.safeParse({ interval: 'annual' }).success, true);
  assert.equal(stripeExpressSubscriptionCreateSchema.safeParse({ interval: 'monthly' }).success, true);
  assert.equal(stripeExpressSubscriptionCreateSchema.safeParse({ interval: 'weekly' }).success, false);

  assert.equal(
    stripeSubscriptionVerifySchema.safeParse({ subscriptionId: 'sub_123456789' }).success,
    true
  );
  assert.equal(stripeSubscriptionVerifySchema.safeParse({ subscriptionId: 'abc' }).success, false);
});

