import crypto from 'node:crypto';
import {
  Environment,
  EventName,
  Paddle,
  type AdjustmentNotification,
  type Subscription as PaddleSubscription,
  type SubscriptionNotification,
  type Transaction as PaddleTransaction,
  type TransactionNotification,
} from '@paddle/paddle-node-sdk';
import Stripe from 'stripe';
import { and, eq, or } from 'drizzle-orm';
import { db } from '../db/index.ts';
import {
  billingEvents,
  profiles,
  referralAttributions,
  subscriptions,
  users,
} from '../db/schema.ts';
import {
  derivePlanTierFromStatus,
  inferBillingIntervalFromProductId,
  KAIROS_PRICING,
  mapPaddleStatusToBillingStatus,
  mapPayPalStatusToBillingStatus,
  mapRevenueCatEventToBillingState,
  mapStripeStatusToBillingStatus,
} from '../lib/billing/plans.ts';
import {
  runIdempotentWebhook,
  type WebhookEventStore,
} from '../lib/billing/webhookIdempotency.ts';
import { withUserKeyLock } from '../lib/security/http.ts';
import {
  recordAffiliateAnnualPurchase,
  voidAffiliateCommissionForRefund,
} from './affiliates.ts';
import type {
  BillingConfigStatus,
  BillingConnectionsTestResponse,
  BillingInterval,
  BillingProvider,
  BillingStatus,
  ProviderConnectionTestResult,
  SubscriptionSummary,
} from '../types/domain.ts';

let cachedStripe: Stripe | null = null;
let cachedStripeKey = '';

function getStripeClient(): Stripe | null {
  const key = (process.env.STRIPE_SECRET_KEY || '').trim();
  if (!key) return null;
  if (!cachedStripe || cachedStripeKey !== key) {
    cachedStripe = new Stripe(key);
    cachedStripeKey = key;
  }
  return cachedStripe;
}

function getPayPalConfig() {
  const clientId = (process.env.PAYPAL_CLIENT_ID || '').trim();
  const clientSecret = (process.env.PAYPAL_CLIENT_SECRET || '').trim();
  const webhookId = (process.env.PAYPAL_WEBHOOK_ID || '').trim();
  const monthlyPlanId = (process.env.PAYPAL_PLAN_PRO_MONTHLY || '').trim();
  const annualPlanId = (process.env.PAYPAL_PLAN_PRO_ANNUAL || '').trim();
  const rawMode = (process.env.PAYPAL_MODE || '').trim().toLowerCase();

  const hasCredentials = Boolean(clientId && clientSecret);
  let mode: 'unconfigured' | 'sandbox' | 'live' = 'unconfigured';
  if (hasCredentials) {
    mode = rawMode === 'live' || rawMode === 'production' ? 'live' : 'sandbox';
  }

  return {
    clientId,
    clientSecret,
    webhookId,
    monthlyPlanId,
    annualPlanId,
    mode,
    baseUrl: mode === 'live' ? 'https://api-m.paypal.com' : 'https://api-m.sandbox.paypal.com',
  };
}

let cachedPaddle: Paddle | null = null;
let cachedPaddleKey = '';
const cachedPaddlePriceIds = new Map<string, string>();

function getPaddleConfig() {
  const apiKey = (process.env.PADDLE_API_KEY || '').trim();
  const clientToken = (
    process.env.VITE_PADDLE_CLIENT_TOKEN ||
    process.env.PADDLE_CLIENT_TOKEN ||
    ''
  ).trim();
  const webhookSecret = (process.env.PADDLE_WEBHOOK_SECRET || '').trim();
  const monthlyPriceId = (process.env.PADDLE_PRICE_PRO_MONTHLY || '').trim();
  const annualPriceId = (process.env.PADDLE_PRICE_PRO_ANNUAL || '').trim();
  const rawEnv = (process.env.PADDLE_ENVIRONMENT || '').trim().toLowerCase();

  let mode: 'unconfigured' | 'sandbox' | 'live' = 'unconfigured';
  if (apiKey) {
    if (
      apiKey.startsWith('pdl_live_') ||
      (!apiKey.startsWith('pdl_sdbx_') && (rawEnv === 'live' || rawEnv === 'production'))
    ) {
      mode = 'live';
    } else {
      mode = 'sandbox';
    }
  }

  return {
    apiKey,
    clientToken,
    webhookSecret,
    monthlyPriceId,
    annualPriceId,
    mode,
  };
}

function getPaddleClient(): Paddle | null {
  const cfg = getPaddleConfig();
  if (!cfg.apiKey) return null;
  const cacheTag = `${cfg.mode}:${cfg.apiKey}`;
  if (!cachedPaddle || cachedPaddleKey !== cacheTag) {
    cachedPaddle = new Paddle(cfg.apiKey, {
      environment: cfg.mode === 'live' ? Environment.production : Environment.sandbox,
    });
    cachedPaddleKey = cacheTag;
  }
  return cachedPaddle;
}

export function getStripePublishableKey(): string {
  const raw = (
    process.env.VITE_STRIPE_PUBLISHABLE_KEY ||
    process.env.STRIPE_PUBLISHABLE_KEY ||
    ''
  ).trim();
  // Strictly allow only public Stripe publishable keys (`pk_test_` / `pk_live_`)
  return raw.startsWith('pk_') ? raw : '';
}

export function getBillingCapabilities(): BillingConfigStatus {
  const paddleCfg = getPaddleConfig();
  const stripeKey = (process.env.STRIPE_SECRET_KEY || '').trim();
  const hasStripeSecretKey = Boolean(stripeKey);
  const stripePublishableKey = getStripePublishableKey();
  const hasStripePublishableKey = Boolean(stripePublishableKey);
  const hasStripeMonthlyPrice = Boolean((process.env.STRIPE_PRICE_PRO_MONTHLY || '').trim());
  const hasStripeAnnualPrice = Boolean((process.env.STRIPE_PRICE_PRO_ANNUAL || '').trim());
  const hasStripeWebhookSecret = Boolean((process.env.STRIPE_WEBHOOK_SECRET || '').trim());
  const pp = getPayPalConfig();
  const hasRevenuecatWebhookAuth = Boolean((process.env.REVENUECAT_WEBHOOK_AUTH || '').trim());
  const hasRevenuecatSecretApiKey = Boolean((process.env.REVENUECAT_SECRET_API_KEY || '').trim());
  const nativeIosEnabled = Boolean((process.env.VITE_REVENUECAT_IOS_API_KEY || '').trim());
  const nativeAndroidEnabled = Boolean((process.env.VITE_REVENUECAT_ANDROID_API_KEY || '').trim());
  const publicAppUrlConfigured = Boolean(
    (
      process.env.PUBLIC_APP_URL ||
      process.env.VITE_PUBLIC_APP_URL ||
      process.env.APP_URL ||
      ''
    ).trim()
  );
  const appUrl = (
    process.env.PUBLIC_APP_URL ||
    process.env.APP_URL ||
    ''
  )
    .trim()
    .replace(/\/$/, '');

  let stripeMode: 'unconfigured' | 'test' | 'live' = 'unconfigured';
  if (stripeKey.startsWith('sk_live_') || stripeKey.startsWith('rk_live_')) {
    stripeMode = 'live';
  } else if (hasStripeSecretKey) {
    stripeMode = 'test';
  }

  return {
    paddleCheckoutEnabled: Boolean(paddleCfg.apiKey),
    paddleWebhookEnabled: Boolean(paddleCfg.apiKey && paddleCfg.webhookSecret),
    paddleMode: paddleCfg.mode,
    hasPaddleApiKey: Boolean(paddleCfg.apiKey),
    hasPaddleClientToken: Boolean(paddleCfg.clientToken),
    paddleClientToken: paddleCfg.clientToken,
    hasPaddleWebhookSecret: Boolean(paddleCfg.webhookSecret),
    hasPaddleMonthlyPrice: Boolean(paddleCfg.monthlyPriceId),
    hasPaddleAnnualPrice: Boolean(paddleCfg.annualPriceId),
    stripeCheckoutEnabled: hasStripeSecretKey,
    stripeExpressCheckoutEnabled: hasStripeSecretKey && hasStripePublishableKey,
    stripeWebhookEnabled: hasStripeSecretKey && hasStripeWebhookSecret,
    paypalCheckoutEnabled: pp.mode !== 'unconfigured',
    paypalWebhookEnabled: pp.mode !== 'unconfigured' && Boolean(pp.webhookId),
    revenuecatWebhookEnabled: hasRevenuecatWebhookAuth,
    nativeIosEnabled,
    nativeAndroidEnabled,
    stripeMode,
    paypalMode: pp.mode,
    hasStripeSecretKey,
    hasStripePublishableKey,
    stripePublishableKey,
    hasStripeMonthlyPrice,
    hasStripeAnnualPrice,
    hasStripeWebhookSecret,
    hasPaypalClientId: Boolean(pp.clientId),
    hasPaypalClientSecret: Boolean(pp.clientSecret),
    hasPaypalWebhookId: Boolean(pp.webhookId),
    hasPaypalMonthlyPlan: Boolean(pp.monthlyPlanId),
    hasPaypalAnnualPlan: Boolean(pp.annualPlanId),
    hasRevenuecatSecretApiKey,
    publicAppUrlConfigured,
    appUrl,
  };
}

export function serializeSubscriptionRow(
  row: typeof subscriptions.$inferSelect | undefined
): SubscriptionSummary {
  if (!row) {
    return {
      provider: 'none',
      planInterval: 'free',
      status: 'free',
      currency: KAIROS_PRICING.currency,
      amountCents: 0,
      productId: '',
      trialEndsAt: null,
      currentPeriodEnd: null,
      cancelAtPeriodEnd: false,
      lastSyncedAt: null,
    };
  }
  return {
    provider: row.provider as BillingProvider,
    planInterval: row.planInterval as BillingInterval,
    status: row.status as BillingStatus,
    currency: row.currency,
    amountCents: row.amountCents,
    productId: row.productId,
    trialEndsAt: row.trialEndsAt instanceof Date ? row.trialEndsAt.toISOString() : null,
    currentPeriodEnd: row.currentPeriodEnd instanceof Date ? row.currentPeriodEnd.toISOString() : null,
    cancelAtPeriodEnd: row.cancelAtPeriodEnd,
    lastSyncedAt: row.lastSyncedAt instanceof Date ? row.lastSyncedAt.toISOString() : null,
  };
}

export async function expireLocalTrialIfNeeded(
  userId: number,
  row: typeof subscriptions.$inferSelect | undefined
): Promise<typeof subscriptions.$inferSelect | undefined> {
  if (
    !row ||
    row.status !== 'trialing' ||
    row.provider !== 'none' ||
    !(row.trialEndsAt instanceof Date) ||
    row.trialEndsAt.getTime() > Date.now()
  ) {
    return row;
  }

  const now = new Date();
  const [expiredRow] = await db
    .update(subscriptions)
    .set({
      status: 'expired',
      planInterval: 'free',
      cancelAtPeriodEnd: false,
      lastSyncedAt: now,
      updatedAt: now,
    })
    .where(eq(subscriptions.userId, userId))
    .returning();

  await db
    .update(profiles)
    .set({
      planTier: 'free',
      updatedAt: now,
    })
    .where(eq(profiles.userId, userId));

  return expiredRow ?? row;
}

export async function getUserSubscriptionSummary(userId: number): Promise<SubscriptionSummary> {
  const [rawRow] = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.userId, userId));
  const row = await expireLocalTrialIfNeeded(userId, rawRow);
  return serializeSubscriptionRow(row);
}

export async function startSevenDayPreviewTrial(userId: number): Promise<SubscriptionSummary> {
  const [rawExisting] = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.userId, userId));
  const existing = await expireLocalTrialIfNeeded(userId, rawExisting);

  if (existing && (existing.status === 'active' || existing.status === 'trialing')) {
    const err = new Error('Your account already has an active Kairos Performance Pro subscription.') as Error & {
      code?: string;
      status?: number;
    };
    err.code = 'ALREADY_SUBSCRIBED';
    err.status = 409;
    throw err;
  }

  if (existing && (existing.trialEndsAt !== null || existing.provider !== 'none' || existing.status !== 'free')) {
    const err = new Error('Your 7-day free trial has already been used on this account.') as Error & {
      code?: string;
      status?: number;
    };
    err.code = 'TRIAL_ALREADY_USED';
    err.status = 409;
    throw err;
  }

  const trialEndsAt = new Date(Date.now() + KAIROS_PRICING.annual.trialDays * 24 * 60 * 60 * 1000);
  return upsertUserSubscriptionAndEntitlement({
    userId,
    provider: 'none',
    planInterval: 'annual',
    status: 'trialing',
    currency: KAIROS_PRICING.currency,
    amountCents: 0,
    productId: 'kairos_pro_7d_trial',
    trialEndsAt,
    currentPeriodEnd: trialEndsAt,
    cancelAtPeriodEnd: true,
  });
}

interface UpsertSubscriptionInput {
  userId: number;
  provider: BillingProvider;
  planInterval: BillingInterval;
  status: BillingStatus;
  currency?: string;
  amountCents?: number;
  externalCustomerId?: string;
  externalSubscriptionId?: string;
  productId?: string;
  trialEndsAt?: Date | null;
  currentPeriodEnd?: Date | null;
  cancelAtPeriodEnd?: boolean;
}

export async function upsertUserSubscriptionAndEntitlement(input: UpsertSubscriptionInput) {
  return withUserKeyLock(`billing_user:${input.userId}`, async () => {
    const targetTier = derivePlanTierFromStatus(input.status);
    const now = new Date();

    const saved = await db.transaction(async (tx) => {
      const [existing] = await tx
        .select()
        .from(subscriptions)
        .where(eq(subscriptions.userId, input.userId));

      const mergedCustomerId = input.externalCustomerId ?? existing?.externalCustomerId ?? '';
      const mergedSubscriptionId = input.externalSubscriptionId ?? existing?.externalSubscriptionId ?? '';
      const mergedProductId = input.productId ?? existing?.productId ?? '';

      const [row] = await tx
        .insert(subscriptions)
        .values({
          userId: input.userId,
          provider: input.provider,
          planInterval: input.planInterval,
          status: input.status,
          currency: (input.currency || KAIROS_PRICING.currency).toUpperCase(),
          amountCents:
            typeof input.amountCents === 'number'
              ? input.amountCents
              : input.planInterval === 'annual'
                ? KAIROS_PRICING.annual.amountCents
                : input.planInterval === 'monthly'
                  ? KAIROS_PRICING.monthly.amountCents
                  : 0,
          externalCustomerId: mergedCustomerId,
          externalSubscriptionId: mergedSubscriptionId,
          productId: mergedProductId,
          trialEndsAt: input.trialEndsAt ?? null,
          currentPeriodEnd: input.currentPeriodEnd ?? null,
          cancelAtPeriodEnd: Boolean(input.cancelAtPeriodEnd),
          lastSyncedAt: now,
          updatedAt: now,
        })
        .onConflictDoUpdate({
          target: subscriptions.userId,
          set: {
            provider: input.provider,
            planInterval: input.planInterval,
            status: input.status,
            currency: (input.currency || KAIROS_PRICING.currency).toUpperCase(),
            amountCents:
              typeof input.amountCents === 'number'
                ? input.amountCents
                : input.planInterval === 'annual'
                  ? KAIROS_PRICING.annual.amountCents
                  : input.planInterval === 'monthly'
                    ? KAIROS_PRICING.monthly.amountCents
                    : 0,
            externalCustomerId: mergedCustomerId,
            externalSubscriptionId: mergedSubscriptionId,
            productId: mergedProductId,
            trialEndsAt: input.trialEndsAt ?? null,
            currentPeriodEnd: input.currentPeriodEnd ?? null,
            cancelAtPeriodEnd: Boolean(input.cancelAtPeriodEnd),
            lastSyncedAt: now,
            updatedAt: now,
          },
        })
        .returning();

      await tx
        .update(profiles)
        .set({
          planTier: targetTier,
          updatedAt: now,
        })
        .where(eq(profiles.userId, input.userId));

      if (targetTier === 'pro') {
        const [attr] = await tx
          .select()
          .from(referralAttributions)
          .where(eq(referralAttributions.userId, input.userId));
        if (attr && !attr.convertedToPaidAt) {
          await tx
            .update(referralAttributions)
            .set({
              subscriptionTier: 'pro',
              convertedToPaidAt: now,
            })
            .where(eq(referralAttributions.userId, input.userId));
        } else if (attr && attr.subscriptionTier !== 'pro') {
          await tx
            .update(referralAttributions)
            .set({ subscriptionTier: 'pro' })
            .where(eq(referralAttributions.userId, input.userId));
        }
      }

      return row;
    });

    return serializeSubscriptionRow(saved);
  });
}

const cachedLookupPriceIds = new Map<string, string>();

const STRIPE_LOOKUP_KEYS = {
  monthly: 'kairos_pro_monthly_usd_15',
  annual: 'kairos_pro_annual_usd_7999',
} as const;

async function resolveOrProvisionStripePriceId(
  stripe: Stripe,
  interval: 'monthly' | 'annual'
): Promise<string> {
  const explicitEnv =
    interval === 'annual'
      ? (process.env.STRIPE_PRICE_PRO_ANNUAL || '').trim()
      : (process.env.STRIPE_PRICE_PRO_MONTHLY || '').trim();
  if (explicitEnv) return explicitEnv;

  const mode = getBillingCapabilities().stripeMode;
  const cacheKey = `${mode}:${interval}`;
  const cached = cachedLookupPriceIds.get(cacheKey);
  if (cached) return cached;

  const lookupKey = STRIPE_LOOKUP_KEYS[interval];
  const existingPrices = await stripe.prices.list({
    lookup_keys: [lookupKey],
    active: true,
    limit: 1,
  });
  const firstPrice = existingPrices.data[0];
  if (firstPrice) {
    const resolvedId = firstPrice.id;
    cachedLookupPriceIds.set(cacheKey, resolvedId);
    return resolvedId;
  }

  // Find or create the Kairos Performance Pro product cleanly
  const products = await stripe.products.list({ active: true, limit: 25 });
  let productId =
    products.data.find((p) => p.metadata?.kairosTier === 'pro' || p.name === 'Kairos Performance Pro')?.id || '';

  if (!productId) {
    const createdProduct = await stripe.products.create({
      name: 'Kairos Performance Pro',
      description: 'Unified Economic, Physical & Mental performance tracking, AI meal photo scanning, FI scenarios & +25% XP boost.',
      metadata: {
        kairosTier: 'pro',
        appId: 'studio.kairos.app',
      },
    });
    productId = createdProduct.id;
  }

  const createdPrice = await stripe.prices.create({
    product: productId,
    currency: 'usd',
    unit_amount: interval === 'annual' ? KAIROS_PRICING.annual.amountCents : KAIROS_PRICING.monthly.amountCents,
    recurring: {
      interval: interval === 'annual' ? 'year' : 'month',
    },
    lookup_key: lookupKey,
    transfer_lookup_key: true,
    metadata: {
      interval,
      kairosTier: 'pro',
    },
  });

  cachedLookupPriceIds.set(cacheKey, createdPrice.id);
  return createdPrice.id;
}

function inferIntervalFromStripePriceId(priceId: string | null | undefined): BillingInterval {
  if (!priceId) return 'free';
  const annualPrice = (process.env.STRIPE_PRICE_PRO_ANNUAL || '').trim();
  const monthlyPrice = (process.env.STRIPE_PRICE_PRO_MONTHLY || '').trim();
  if (annualPrice && priceId === annualPrice) return 'annual';
  if (monthlyPrice && priceId === monthlyPrice) return 'monthly';
  return inferBillingIntervalFromProductId(priceId);
}

async function syncFromStripeSubscriptionObject(
  sub: Stripe.Subscription,
  fallbackUserId?: number
) {
  const metaUserId = Number(sub.metadata?.userId || fallbackUserId || 0);
  const customerId = typeof sub.customer === 'string' ? sub.customer : sub.customer?.id || '';

  let resolvedUserId = Number.isInteger(metaUserId) && metaUserId > 0 ? metaUserId : 0;
  if (!resolvedUserId && customerId) {
    const [existingByCustomer] = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.externalCustomerId, customerId));
    if (existingByCustomer) {
      resolvedUserId = existingByCustomer.userId;
    }
  }
  if (!resolvedUserId && sub.id) {
    const [existingBySub] = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.externalSubscriptionId, sub.id));
    if (existingBySub) {
      resolvedUserId = existingBySub.userId;
    }
  }
  if (!resolvedUserId) {
    throw new Error('Unable to resolve userId for Stripe subscription event');
  }

  const firstItem = sub.items?.data?.[0];
  const priceId = firstItem?.price?.id || '';
  const unitAmount = firstItem?.price?.unit_amount ?? undefined;
  const intervalFromStripeRecurring =
    firstItem?.price?.recurring?.interval === 'year'
      ? 'annual'
      : firstItem?.price?.recurring?.interval === 'month'
        ? 'monthly'
        : inferIntervalFromStripePriceId(priceId);

  const status = mapStripeStatusToBillingStatus(sub.status);
  const periodEndUnix = (sub as any).current_period_end ?? firstItem?.current_period_end ?? null;
  const trialEndUnix = sub.trial_end ?? null;

  const summary = await upsertUserSubscriptionAndEntitlement({
    userId: resolvedUserId,
    provider: 'stripe',
    planInterval: status === 'expired' || status === 'canceled' ? 'free' : intervalFromStripeRecurring,
    status,
    currency: (firstItem?.price?.currency || KAIROS_PRICING.currency).toUpperCase(),
    amountCents: typeof unitAmount === 'number' ? unitAmount : undefined,
    externalCustomerId: customerId,
    externalSubscriptionId: sub.id,
    productId: priceId,
    trialEndsAt: typeof trialEndUnix === 'number' ? new Date(trialEndUnix * 1000) : null,
    currentPeriodEnd: typeof periodEndUnix === 'number' ? new Date(periodEndUnix * 1000) : null,
    cancelAtPeriodEnd: Boolean(sub.cancel_at_period_end),
  });

  if (
    sub.latest_invoice &&
    typeof sub.latest_invoice === 'object' &&
    sub.latest_invoice.id &&
    sub.latest_invoice.status === 'paid' &&
    typeof sub.latest_invoice.amount_paid === 'number' &&
    sub.latest_invoice.amount_paid > 0 &&
    intervalFromStripeRecurring === 'annual' &&
    status === 'active'
  ) {
    const paidAtUnix = sub.latest_invoice.status_transitions?.paid_at;
    await recordAffiliateAnnualPurchase({
      referredUserId: resolvedUserId,
      provider: 'stripe',
      sourceTransactionId: `stripe_inv_${sub.latest_invoice.id}`,
      externalSubscriptionId: sub.id,
      planInterval: 'annual',
      grossAmountCents: sub.latest_invoice.amount_paid,
      currency: (sub.latest_invoice.currency || KAIROS_PRICING.currency).toUpperCase(),
      subscriptionStatus: status,
      occurredAt: typeof paidAtUnix === 'number' ? new Date(paidAtUnix * 1000) : new Date(),
      explicitReferralCode: sub.metadata?.referredBy || sub.metadata?.promoCode || null,
    });
  }

  return summary;
}

const registeredStripeDomains = new Set<string>();

async function ensureStripeCustomerForUser(
  stripe: Stripe,
  params: { userId: number; uid: string; email: string }
) {
  return withUserKeyLock(`stripe_customer:${params.userId}`, async () => {
    const [profile] = await db.select().from(profiles).where(eq(profiles.userId, params.userId));
    const [existingSub] = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.userId, params.userId));

    let customerId = existingSub?.externalCustomerId || '';
    if (!customerId) {
      const customer = await stripe.customers.create({
        email: params.email || undefined,
        name: profile?.fullName || undefined,
        metadata: {
          userId: String(params.userId),
          appUserId: params.uid,
          referredBy: profile?.referredBy || '',
        },
      });
      customerId = customer.id;
      await db
        .insert(subscriptions)
        .values({
          userId: params.userId,
          provider: existingSub?.provider || 'none',
          planInterval: existingSub?.planInterval || 'free',
          status: existingSub?.status || 'free',
          externalCustomerId: customerId,
        })
        .onConflictDoUpdate({
          target: subscriptions.userId,
          set: { externalCustomerId: customerId, updatedAt: new Date() },
        });
    }

    return { customerId, profile };
  });
}

export async function ensureStripePaymentMethodDomain(stripe: Stripe, origin: string) {
  let hostname = '';
  try {
    hostname = new URL(origin).hostname.toLowerCase();
  } catch {
    return null;
  }
  if (
    !hostname ||
    hostname === 'localhost' ||
    hostname === '127.0.0.1' ||
    hostname === '::1' ||
    /^\d+\.\d+\.\d+\.\d+$/.test(hostname)
  ) {
    return null;
  }

  const mode = getBillingCapabilities().stripeMode;
  const cacheKey = `${mode}:${hostname}`;
  if (registeredStripeDomains.has(cacheKey)) {
    return { domainName: hostname, cached: true };
  }

  try {
    const existing = await stripe.paymentMethodDomains.list({
      domain_name: hostname,
      limit: 1,
    });
    const domainObj =
      existing.data[0] ||
      (await stripe.paymentMethodDomains.create({
        domain_name: hostname,
      }));
    registeredStripeDomains.add(cacheKey);
    return {
      domainName: domainObj.domain_name,
      enabled: domainObj.enabled,
      applePayStatus: domainObj.apple_pay?.status,
      googlePayStatus: domainObj.google_pay?.status,
      linkStatus: domainObj.link?.status,
    };
  } catch {
    return null;
  }
}

export async function createStripeCheckoutSession(params: {
  userId: number;
  uid: string;
  email: string;
  interval: 'monthly' | 'annual';
  origin: string;
}) {
  const stripe = getStripeClient();
  if (!stripe) {
    const err = new Error(
      'Stripe billing credentials are not configured yet on this server.'
    ) as Error & { code?: string; status?: number };
    err.code = 'BILLING_NOT_CONFIGURED';
    err.status = 503;
    throw err;
  }
  const priceId = await resolveOrProvisionStripePriceId(stripe, params.interval);
  const { customerId, profile } = await ensureStripeCustomerForUser(stripe, params);

  const cleanOrigin = params.origin.replace(/\/$/, '');
  const trialDays = params.interval === 'annual' ? KAIROS_PRICING.annual.trialDays : 0;

  const session = await stripe.checkout.sessions.create({
    mode: 'subscription',
    customer: customerId,
    client_reference_id: String(params.userId),
    line_items: [
      {
        price: priceId,
        quantity: 1,
      },
    ],
    allow_promotion_codes: true,
    subscription_data: {
      ...(trialDays > 0 ? { trial_period_days: trialDays } : {}),
      metadata: {
        userId: String(params.userId),
        appUserId: params.uid,
        interval: params.interval,
        referredBy: profile?.referredBy || '',
        promoCode: profile?.promoCode || '',
      },
    },
    metadata: {
      userId: String(params.userId),
      appUserId: params.uid,
      interval: params.interval,
      referredBy: profile?.referredBy || '',
      promoCode: profile?.promoCode || '',
    },
    success_url: `${cleanOrigin}/?billing=success&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${cleanOrigin}/?billing=canceled`,
  });

  if (!session.url) {
    throw new Error('Stripe did not return a checkout URL');
  }

  return {
    url: session.url,
    sessionId: session.id,
  };
}

export async function createStripeExpressSubscriptionIntent(params: {
  userId: number;
  uid: string;
  email: string;
  interval: 'monthly' | 'annual';
  origin: string;
}) {
  const stripe = getStripeClient();
  if (!stripe) {
    const err = new Error(
      'Stripe billing credentials are not configured yet on this server.'
    ) as Error & { code?: string; status?: number };
    err.code = 'BILLING_NOT_CONFIGURED';
    err.status = 503;
    throw err;
  }

  const [priceId, customerBundle] = await Promise.all([
    resolveOrProvisionStripePriceId(stripe, params.interval),
    ensureStripeCustomerForUser(stripe, params),
    ensureStripePaymentMethodDomain(stripe, params.origin),
  ]);

  const { customerId, profile } = customerBundle;
  const trialDays = params.interval === 'annual' ? KAIROS_PRICING.annual.trialDays : 0;

  const subscription = await stripe.subscriptions.create({
    customer: customerId,
    items: [{ price: priceId, quantity: 1 }],
    ...(trialDays > 0 ? { trial_period_days: trialDays } : {}),
    payment_behavior: 'default_incomplete',
    payment_settings: {
      save_default_payment_method: 'on_subscription',
    },
    expand: ['latest_invoice.confirmation_secret', 'pending_setup_intent'],
    metadata: {
      userId: String(params.userId),
      appUserId: params.uid,
      interval: params.interval,
      checkoutType: 'express_wallet',
      referredBy: profile?.referredBy || '',
      promoCode: profile?.promoCode || '',
    },
  });

  let clientSecret = '';
  let intentType: 'payment' | 'setup' = 'payment';

  if (subscription.pending_setup_intent) {
    intentType = 'setup';
    if (typeof subscription.pending_setup_intent === 'string') {
      const setupIntent = await stripe.setupIntents.retrieve(subscription.pending_setup_intent);
      clientSecret = setupIntent.client_secret || '';
    } else {
      clientSecret = subscription.pending_setup_intent.client_secret || '';
    }
  }

  if (!clientSecret && subscription.latest_invoice) {
    intentType = 'payment';
    const latestInvoice =
      typeof subscription.latest_invoice === 'string'
        ? await stripe.invoices.retrieve(subscription.latest_invoice, {
            expand: ['confirmation_secret'],
          })
        : subscription.latest_invoice;
    clientSecret =
      latestInvoice.confirmation_secret?.client_secret ||
      ((latestInvoice as any)?.payment_intent?.client_secret as string | undefined) ||
      '';
  }

  if (!clientSecret) {
    throw new Error('Stripe did not return a payment confirmation secret for this subscription.');
  }

  return {
    subscriptionId: subscription.id,
    clientSecret,
    intentType,
    amountCents:
      params.interval === 'annual'
        ? KAIROS_PRICING.annual.amountCents
        : KAIROS_PRICING.monthly.amountCents,
    currency: KAIROS_PRICING.currency.toLowerCase(),
  };
}

export async function verifyStripeCheckoutSession(userId: number, sessionId: string) {
  const stripe = getStripeClient();
  if (!stripe) {
    const err = new Error('Stripe is not configured on this server.') as Error & { code?: string; status?: number };
    err.code = 'BILLING_NOT_CONFIGURED';
    err.status = 503;
    throw err;
  }

  const session = await stripe.checkout.sessions.retrieve(sessionId, {
    expand: ['subscription', 'subscription.latest_invoice'],
  });

  const ownerMatch =
    session.client_reference_id === String(userId) ||
    session.metadata?.userId === String(userId);
  if (!ownerMatch) {
    const err = new Error('Checkout session does not belong to this account.') as Error & { status?: number };
    err.status = 403;
    throw err;
  }

  if (session.subscription && typeof session.subscription !== 'string') {
    return syncFromStripeSubscriptionObject(session.subscription, userId);
  }
  if (typeof session.subscription === 'string') {
    const sub = await stripe.subscriptions.retrieve(session.subscription, {
      expand: ['latest_invoice'],
    });
    return syncFromStripeSubscriptionObject(sub, userId);
  }
  return getUserSubscriptionSummary(userId);
}

export async function verifyStripeSubscriptionById(userId: number, subscriptionId: string) {
  const stripe = getStripeClient();
  if (!stripe) {
    const err = new Error('Stripe is not configured on this server.') as Error & {
      code?: string;
      status?: number;
    };
    err.code = 'BILLING_NOT_CONFIGURED';
    err.status = 503;
    throw err;
  }

  const sub = await stripe.subscriptions.retrieve(subscriptionId, {
    expand: ['latest_invoice'],
  });
  const customerId = typeof sub.customer === 'string' ? sub.customer : sub.customer?.id || '';

  const [existingRow] = await db
    .select({
      externalCustomerId: subscriptions.externalCustomerId,
      externalSubscriptionId: subscriptions.externalSubscriptionId,
    })
    .from(subscriptions)
    .where(eq(subscriptions.userId, userId));

  const ownerMatch =
    sub.metadata?.userId === String(userId) ||
    Boolean(existingRow?.externalCustomerId && customerId === existingRow.externalCustomerId) ||
    Boolean(existingRow?.externalSubscriptionId && sub.id === existingRow.externalSubscriptionId);

  if (!ownerMatch) {
    const err = new Error('Stripe subscription does not belong to this account.') as Error & {
      status?: number;
    };
    err.status = 403;
    throw err;
  }

  return syncFromStripeSubscriptionObject(sub, userId);
}

export async function createStripePortalSession(userId: number, origin: string) {
  const stripe = getStripeClient();
  if (!stripe) {
    const err = new Error('Stripe is not configured on this server.') as Error & { code?: string; status?: number };
    err.code = 'BILLING_NOT_CONFIGURED';
    err.status = 503;
    throw err;
  }

  const [subRow] = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.userId, userId));

  if (!subRow?.externalCustomerId) {
    const err = new Error('No Stripe billing profile found for this account yet.') as Error & {
      code?: string;
      status?: number;
    };
    err.code = 'NO_STRIPE_CUSTOMER';
    err.status = 404;
    throw err;
  }

  const portalSession = await stripe.billingPortal.sessions.create({
    customer: subRow.externalCustomerId,
    return_url: origin.replace(/\/$/, ''),
  });

  return { url: portalSession.url };
}

const drizzleWebhookEventStore: WebhookEventStore = {
  async tryClaim(input) {
    const [inserted] = await db
      .insert(billingEvents)
      .values({
        eventId: input.eventId,
        provider: input.provider,
        eventType: input.eventType,
        userId: null,
        payloadSummary: input.payloadSummary ?? {},
      })
      .onConflictDoNothing({ target: billingEvents.eventId })
      .returning({ id: billingEvents.id });
    return {
      claimed: Boolean(inserted),
      claimRecordId: inserted?.id,
    };
  },
  async finalizeClaim(input) {
    const whereClause = input.claimRecordId
      ? and(eq(billingEvents.id, input.claimRecordId), eq(billingEvents.eventId, input.eventId))
      : eq(billingEvents.eventId, input.eventId);
    await db
      .update(billingEvents)
      .set({
        userId: input.userId,
        payloadSummary: input.payloadSummary ?? {},
        processedAt: new Date(),
      })
      .where(whereClause);
  },
  async releaseClaim(input) {
    const whereClause = input.claimRecordId
      ? and(eq(billingEvents.id, input.claimRecordId), eq(billingEvents.eventId, input.eventId))
      : eq(billingEvents.eventId, input.eventId);
    await db.delete(billingEvents).where(whereClause);
  },
};

export async function handleStripeWebhook(rawBody: Buffer, signature: string | undefined) {
  const stripe = getStripeClient();
  const webhookSecret = (process.env.STRIPE_WEBHOOK_SECRET || '').trim();
  if (!stripe || !webhookSecret) {
    const err = new Error('Stripe webhook secret is not configured.') as Error & { status?: number };
    err.status = 503;
    throw err;
  }
  if (!signature) {
    const err = new Error('Missing Stripe-Signature header.') as Error & { status?: number };
    err.status = 400;
    throw err;
  }

  const event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);

  return runIdempotentWebhook({
    eventId: event.id,
    provider: 'stripe',
    eventType: event.type,
    initialSummary: { livemode: event.livemode },
    store: drizzleWebhookEventStore,
    process: async () => {
      let resolvedUserId: number | null = null;

      switch (event.type) {
        case 'checkout.session.completed': {
          const session = event.data.object as Stripe.Checkout.Session;
          const uidNum = Number(session.client_reference_id || session.metadata?.userId || 0);
          if (Number.isInteger(uidNum) && uidNum > 0) {
            resolvedUserId = uidNum;
          }
          if (typeof session.subscription === 'string') {
            const sub = await stripe.subscriptions.retrieve(session.subscription);
            await syncFromStripeSubscriptionObject(sub, resolvedUserId ?? undefined);
          }
          break;
        }
        case 'customer.subscription.created':
        case 'customer.subscription.updated':
        case 'customer.subscription.deleted': {
          const sub = event.data.object as Stripe.Subscription;
          const metaUser = Number(sub.metadata?.userId || 0);
          resolvedUserId = Number.isInteger(metaUser) && metaUser > 0 ? metaUser : null;
          await syncFromStripeSubscriptionObject(sub, resolvedUserId ?? undefined);
          break;
        }
        case 'invoice.payment_failed': {
          const invoice = event.data.object as Stripe.Invoice & { subscription?: string | { id: string } };
          const subId = typeof invoice.subscription === 'string' ? invoice.subscription : invoice.subscription?.id;
          if (subId) {
            const sub = await stripe.subscriptions.retrieve(subId);
            await syncFromStripeSubscriptionObject(sub);
          }
          break;
        }
        case 'invoice.paid': {
          const invoice = event.data.object as Stripe.Invoice & { subscription?: string | { id: string } };
          const subId = typeof invoice.subscription === 'string' ? invoice.subscription : invoice.subscription?.id;
          if (subId) {
            const sub = await stripe.subscriptions.retrieve(subId);
            const synced = await syncFromStripeSubscriptionObject(sub);
            const customerId = typeof sub.customer === 'string' ? sub.customer : sub.customer?.id || '';
            let invUserId = Number(sub.metadata?.userId || 0);
            if ((!Number.isInteger(invUserId) || invUserId <= 0) && customerId) {
              const [subRow] = await db
                .select({ userId: subscriptions.userId })
                .from(subscriptions)
                .where(eq(subscriptions.externalCustomerId, customerId))
                .limit(1);
              if (subRow) invUserId = subRow.userId;
            }
            if (Number.isInteger(invUserId) && invUserId > 0) {
              resolvedUserId = invUserId;
              if (invoice.id && invoice.amount_paid > 0 && synced.planInterval === 'annual') {
                const paidAtUnix = invoice.status_transitions?.paid_at;
                await recordAffiliateAnnualPurchase({
                  referredUserId: invUserId,
                  provider: 'stripe',
                  sourceTransactionId: `stripe_inv_${invoice.id}`,
                  externalSubscriptionId: sub.id,
                  planInterval: 'annual',
                  grossAmountCents: invoice.amount_paid,
                  currency: (invoice.currency || KAIROS_PRICING.currency).toUpperCase(),
                  subscriptionStatus: synced.status,
                  occurredAt: typeof paidAtUnix === 'number' ? new Date(paidAtUnix * 1000) : new Date(),
                  explicitReferralCode: sub.metadata?.referredBy || sub.metadata?.promoCode || null,
                });
              }
            }
          }
          break;
        }
        case 'charge.refunded': {
          const charge = event.data.object as Stripe.Charge & { invoice?: string | { id: string } };
          let invoiceId = typeof charge.invoice === 'string' ? charge.invoice : charge.invoice?.id || '';
          if (!invoiceId && typeof charge.payment_intent === 'string') {
            const invList = await stripe.invoices.list({ payment_intent: charge.payment_intent, limit: 1 } as any);
            invoiceId = invList.data[0]?.id || '';
          }
          if (invoiceId && (charge.refunded || charge.amount_refunded > 0)) {
            await voidAffiliateCommissionForRefund({
              sourceTransactionId: `stripe_inv_${invoiceId}`,
              reason: 'Stripe charge refunded',
            });
          }
          break;
        }
        case 'charge.dispute.created': {
          const dispute = event.data.object as Stripe.Dispute;
          const chargeId = typeof dispute.charge === 'string' ? dispute.charge : dispute.charge?.id;
          if (chargeId) {
            const charge = (await stripe.charges.retrieve(chargeId)) as Stripe.Charge & {
              invoice?: string | { id: string };
            };
            let invoiceId = typeof charge.invoice === 'string' ? charge.invoice : charge.invoice?.id || '';
            if (!invoiceId && typeof charge.payment_intent === 'string') {
              const invList = await stripe.invoices.list({ payment_intent: charge.payment_intent, limit: 1 } as any);
              invoiceId = invList.data[0]?.id || '';
            }
            if (invoiceId) {
              await voidAffiliateCommissionForRefund({
                sourceTransactionId: `stripe_inv_${invoiceId}`,
                reason: `Stripe dispute (${dispute.reason || 'chargeback'})`,
              });
            }
          }
          break;
        }
        case 'invoice.voided': {
          const invoice = event.data.object as Stripe.Invoice;
          if (invoice.id) {
            await voidAffiliateCommissionForRefund({
              sourceTransactionId: `stripe_inv_${invoice.id}`,
              reason: 'Stripe invoice voided',
            });
          }
          break;
        }
        default:
          break;
      }

      return {
        userId: resolvedUserId,
        payloadSummary: { livemode: event.livemode },
      };
    },
  });
}

function timingSafeSecretMatch(provided: string, expected: string): boolean {
  const a = Buffer.from(provided, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

async function resolveUserIdFromRevenueCatAppUserIds(candidates: Array<string | null | undefined>) {
  const cleanIds = Array.from(
    new Set(candidates.map((c) => (c || '').trim()).filter((c) => Boolean(c) && !c.startsWith('$RCAnonymousID:')))
  );
  if (cleanIds.length === 0) return null;

  const matchedUsers = await db
    .select({ id: users.id, uid: users.uid })
    .from(users)
    .where(or(...cleanIds.map((uid) => eq(users.uid, uid))));

  const firstMatched = matchedUsers[0];
  if (firstMatched) return firstMatched.id;

  for (const raw of cleanIds) {
    const numericId = Number(raw);
    if (Number.isInteger(numericId) && numericId > 0) {
      const [userById] = await db.select({ id: users.id }).from(users).where(eq(users.id, numericId));
      if (userById) return userById.id;
    }
  }
  return null;
}

export async function handleRevenueCatWebhook(
  authorizationHeader: string | undefined,
  body: Record<string, any>
) {
  const configuredSecret = (process.env.REVENUECAT_WEBHOOK_AUTH || '').trim();
  if (!configuredSecret) {
    const err = new Error('RevenueCat webhook authorization is not configured.') as Error & { status?: number };
    err.status = 503;
    throw err;
  }

  const rawHeader = (authorizationHeader || '').trim();
  const normalizedToken = rawHeader.toLowerCase().startsWith('bearer ')
    ? rawHeader.slice(7).trim()
    : rawHeader;

  if (!normalizedToken || !timingSafeSecretMatch(normalizedToken, configuredSecret)) {
    const err = new Error('Invalid RevenueCat webhook authorization token.') as Error & { status?: number };
    err.status = 401;
    throw err;
  }

  const event = body?.event ?? body;
  const eventId = String(event?.id || '');
  const eventType = String(event?.type || '');
  if (!eventId || !eventType) {
    const err = new Error('Malformed RevenueCat webhook event.') as Error & { status?: number };
    err.status = 400;
    throw err;
  }

  return runIdempotentWebhook({
    eventId: `rc_${eventId}`,
    provider: 'revenuecat',
    eventType,
    initialSummary: {
      store: event.store ?? null,
      product_id: event.product_id ?? null,
      environment: event.environment ?? null,
    },
    store: drizzleWebhookEventStore,
    process: async () => {
      const candidateIds: Array<string | null | undefined> = [
        event.app_user_id,
        event.original_app_user_id,
        ...(Array.isArray(event.aliases) ? event.aliases : []),
      ];

      const userId = await resolveUserIdFromRevenueCatAppUserIds(candidateIds);
      if (userId) {
        const mapped = mapRevenueCatEventToBillingState(eventType, event);
        const amountUsd = typeof event.price === 'number' ? Math.round(event.price * 100) : undefined;
        const extSubId = String(event.original_transaction_id || event.transaction_id || '');
        await upsertUserSubscriptionAndEntitlement({
          userId,
          provider: mapped.provider,
          planInterval: mapped.planInterval,
          status: mapped.status,
          currency: typeof event.currency === 'string' ? event.currency : KAIROS_PRICING.currency,
          amountCents: amountUsd,
          externalCustomerId: String(event.app_user_id || ''),
          externalSubscriptionId: extSubId,
          productId: String(event.product_id || ''),
          currentPeriodEnd: mapped.currentPeriodEnd,
          cancelAtPeriodEnd: mapped.cancelAtPeriodEnd,
        });

        const upperType = eventType.toUpperCase();
        if (
          (upperType === 'INITIAL_PURCHASE' || upperType === 'RENEWAL' || upperType === 'NON_RENEWING_PURCHASE') &&
          mapped.status === 'active' &&
          mapped.planInterval === 'annual' &&
          typeof amountUsd === 'number' &&
          amountUsd > 0
        ) {
          await recordAffiliateAnnualPurchase({
            referredUserId: userId,
            provider: 'revenuecat',
            sourceTransactionId: `rc_tx_${String(event.transaction_id || event.id)}`,
            externalSubscriptionId: extSubId,
            planInterval: 'annual',
            grossAmountCents: amountUsd,
            currency: typeof event.currency === 'string' ? event.currency : KAIROS_PRICING.currency,
            subscriptionStatus: 'active',
          });
        } else if (
          (upperType === 'CANCELLATION' || upperType === 'EXPIRATION') &&
          String(event.cancel_reason || '').toUpperCase() === 'CUSTOMER_SUPPORT' &&
          extSubId
        ) {
          await voidAffiliateCommissionForRefund({
            externalSubscriptionId: extSubId,
            reason: 'App Store / Google Play customer support refund',
          });
        }
      }

      return {
        userId,
        result: { userMatched: Boolean(userId) },
      };
    },
  });
}

export async function syncNativeMobileEntitlement(params: {
  userId: number;
  uid: string;
  platform: 'ios' | 'android';
  isProActive: boolean;
  planInterval: 'free' | 'monthly' | 'annual';
  productId: string;
  expirationDate: string | null;
  willRenew: boolean;
}) {
  const rcSecretApiKey = (process.env.REVENUECAT_SECRET_API_KEY || '').trim();
  const entitlementId = (process.env.VITE_REVENUECAT_ENTITLEMENT_ID || 'pro').trim();
  const defaultProvider: BillingProvider =
    params.platform === 'ios' ? 'apple_app_store' : 'google_play';

  // If RevenueCat secret REST key is present, query RevenueCat directly as server SSOT
  if (rcSecretApiKey) {
    const resp = await fetch(
      `https://api.revenuecat.com/v1/subscribers/${encodeURIComponent(params.uid)}`,
      {
        headers: {
          Authorization: `Bearer ${rcSecretApiKey}`,
          'Content-Type': 'application/json',
        },
      }
    );
    if (!resp.ok) {
      throw new Error(`RevenueCat verification failed (${resp.status})`);
    }
    const payload: any = await resp.json();
    const entitlement = payload?.subscriber?.entitlements?.[entitlementId];
    const expiresDateStr: string | null = entitlement?.expires_date ?? null;
    const expiresAt = expiresDateStr ? new Date(expiresDateStr) : null;
    const isActive = Boolean(entitlement && (!expiresAt || expiresAt.getTime() > Date.now()));
    const productIdentifier: string = entitlement?.product_identifier || '';
    const subMeta = productIdentifier ? payload?.subscriber?.subscriptions?.[productIdentifier] : null;
    const isTrial = (subMeta?.period_type || '').toLowerCase() === 'trial';
    const hasUnsubscribed = Boolean(subMeta?.unsubscribe_detected_at);

    return upsertUserSubscriptionAndEntitlement({
      userId: params.userId,
      provider:
        subMeta?.store === 'app_store'
          ? 'apple_app_store'
          : subMeta?.store === 'play_store'
            ? 'google_play'
            : subMeta?.store === 'stripe'
              ? 'stripe'
              : defaultProvider,
      planInterval: isActive ? inferBillingIntervalFromProductId(productIdentifier) : 'free',
      status: isActive ? (isTrial ? 'trialing' : 'active') : 'expired',
      productId: productIdentifier,
      trialEndsAt: isTrial ? expiresAt : null,
      currentPeriodEnd: expiresAt,
      cancelAtPeriodEnd: hasUnsubscribed,
    });
  }

  // Never trust client-supplied isProActive when REVENUECAT_SECRET_API_KEY is unconfigured.
  const [existing] = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.userId, params.userId));
  if (
    existing &&
    (existing.provider === 'paddle' ||
      existing.provider === 'stripe' ||
      existing.provider === 'paypal' ||
      existing.provider === 'affiliate' ||
      existing.provider === 'apple_app_store' ||
      existing.provider === 'google_play' ||
      existing.provider === 'revenuecat') &&
    (existing.status === 'active' || existing.status === 'trialing')
  ) {
    return serializeSubscriptionRow(existing);
  }

  if (params.isProActive) {
    const err = new Error(
      'Server-side RevenueCat verification key (REVENUECAT_SECRET_API_KEY) is required to activate mobile purchases.'
    ) as Error & { code?: string; status?: number };
    err.code = 'REVENUECAT_NOT_CONFIGURED';
    err.status = 503;
    throw err;
  }

  return serializeSubscriptionRow(existing);
}

// ---------------------------------------------------------------------------
// PayPal Subscriptions REST API v1 (Sandbox & Live)
// ---------------------------------------------------------------------------

let cachedPayPalToken: {
  cacheKey: string;
  accessToken: string;
  expiresAtMs: number;
} | null = null;

const cachedPayPalPlanIds = new Map<string, string>();

async function getPayPalAccessToken(options?: { forceRefresh?: boolean }): Promise<string> {
  const cfg = getPayPalConfig();
  if (cfg.mode === 'unconfigured') {
    const err = new Error(
      'PayPal billing credentials are not configured yet on this server.'
    ) as Error & { code?: string; status?: number };
    err.code = 'BILLING_NOT_CONFIGURED';
    err.status = 503;
    throw err;
  }

  const cacheKey = `${cfg.mode}:${cfg.clientId}`;
  if (
    !options?.forceRefresh &&
    cachedPayPalToken &&
    cachedPayPalToken.cacheKey === cacheKey &&
    cachedPayPalToken.expiresAtMs > Date.now() + 60_000
  ) {
    return cachedPayPalToken.accessToken;
  }

  const authBasic = Buffer.from(`${cfg.clientId}:${cfg.clientSecret}`, 'utf8').toString('base64');
  const resp = await fetch(`${cfg.baseUrl}/v1/oauth2/token`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${authBasic}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials',
  });

  const payload: any = await resp.json().catch(() => ({}));
  if (!resp.ok || !payload?.access_token) {
    const msg =
      payload?.error_description ||
      payload?.message ||
      `PayPal OAuth failed (${resp.status})`;
    const err = new Error(msg) as Error & { status?: number; code?: string };
    err.status = resp.status === 401 ? 502 : resp.status || 502;
    err.code = 'PAYPAL_AUTH_FAILED';
    throw err;
  }

  const expiresSec = Number(payload.expires_in) || 300;
  cachedPayPalToken = {
    cacheKey,
    accessToken: String(payload.access_token),
    expiresAtMs: Date.now() + expiresSec * 1000,
  };
  return cachedPayPalToken.accessToken;
}

async function paypalApiRequest<T = any>(
  path: string,
  init: { method?: string; body?: unknown } = {}
): Promise<T> {
  const cfg = getPayPalConfig();
  const token = await getPayPalAccessToken();
  const resp = await fetch(`${cfg.baseUrl}${path}`, {
    method: init.method || 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    ...(init.body !== undefined ? { body: JSON.stringify(init.body) } : {}),
  });

  if (resp.status === 204) {
    return {} as T;
  }

  const data: any = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    const detailMsg = Array.isArray(data?.details) && data.details[0]?.description
      ? data.details[0].description
      : data?.message || data?.error_description || `PayPal API error (${resp.status})`;
    const err = new Error(detailMsg) as Error & { status?: number };
    err.status = resp.status >= 400 && resp.status < 500 ? resp.status : 502;
    throw err;
  }
  return data as T;
}

const PAYPAL_PLAN_NAMES = {
  monthly: 'Kairos Performance Pro Monthly',
  annual: 'Kairos Performance Pro Annual',
} as const;

async function resolveOrProvisionPayPalPlanId(interval: 'monthly' | 'annual'): Promise<string> {
  const cfg = getPayPalConfig();
  const explicit = interval === 'annual' ? cfg.annualPlanId : cfg.monthlyPlanId;
  if (explicit) return explicit;

  const cacheKey = `${cfg.mode}:${interval}`;
  const cached = cachedPayPalPlanIds.get(cacheKey);
  if (cached) return cached;

  const targetName = PAYPAL_PLAN_NAMES[interval];
  const plansList: any = await paypalApiRequest('/v1/billing/plans?page_size=20&page=1&total_required=false');
  const existingPlan = Array.isArray(plansList?.plans)
    ? plansList.plans.find((p: any) => p.status === 'ACTIVE' && p.name === targetName)
    : null;
  if (existingPlan?.id) {
    cachedPayPalPlanIds.set(cacheKey, existingPlan.id);
    return existingPlan.id;
  }

  // Ensure Kairos Performance Pro catalog product exists
  const productsList: any = await paypalApiRequest('/v1/catalogs/products?page_size=20&page=1');
  let productId: string =
    (Array.isArray(productsList?.products)
      ? productsList.products.find((p: any) => p.name === 'Kairos Performance Pro')?.id
      : '') || '';

  if (!productId) {
    const createdProduct: any = await paypalApiRequest('/v1/catalogs/products', {
      method: 'POST',
      body: {
        name: 'Kairos Performance Pro',
        description:
          'Unified Economic, Physical & Mental performance tracking, AI meal photo scanning, FI scenarios & +25% XP boost.',
        type: 'SERVICE',
        category: 'SOFTWARE',
      },
    });
    productId = createdProduct.id;
  }

  const billingCycles =
    interval === 'annual'
      ? [
          {
            frequency: { interval_unit: 'DAY', interval_count: KAIROS_PRICING.annual.trialDays },
            tenure_type: 'TRIAL',
            sequence: 1,
            total_cycles: 1,
            pricing_scheme: { fixed_price: { value: '0.00', currency_code: 'USD' } },
          },
          {
            frequency: { interval_unit: 'YEAR', interval_count: 1 },
            tenure_type: 'REGULAR',
            sequence: 2,
            total_cycles: 0,
            pricing_scheme: {
              fixed_price: { value: KAIROS_PRICING.annual.priceUsd.toFixed(2), currency_code: 'USD' },
            },
          },
        ]
      : [
          {
            frequency: { interval_unit: 'MONTH', interval_count: 1 },
            tenure_type: 'REGULAR',
            sequence: 1,
            total_cycles: 0,
            pricing_scheme: {
              fixed_price: { value: KAIROS_PRICING.monthly.priceUsd.toFixed(2), currency_code: 'USD' },
            },
          },
        ];

  const createdPlan: any = await paypalApiRequest('/v1/billing/plans', {
    method: 'POST',
    body: {
      product_id: productId,
      name: targetName,
      description:
        interval === 'annual'
          ? 'Annual Kairos Performance Pro subscription with 7-day free trial ($79.99/year)'
          : 'Monthly Kairos Performance Pro subscription ($15.00/month)',
      status: 'ACTIVE',
      billing_cycles: billingCycles,
      payment_preferences: {
        auto_bill_outstanding: true,
        setup_fee: { value: '0.00', currency_code: 'USD' },
        setup_fee_failure_action: 'CONTINUE',
        payment_failure_threshold: 3,
      },
    },
  });

  if (!createdPlan?.id) {
    throw new Error('PayPal did not return a billing plan ID.');
  }
  cachedPayPalPlanIds.set(cacheKey, createdPlan.id);
  return createdPlan.id;
}

export async function createPayPalSubscriptionCheckout(params: {
  userId: number;
  email: string;
  fullName?: string;
  interval: 'monthly' | 'annual';
  origin: string;
}) {
  const planId = await resolveOrProvisionPayPalPlanId(params.interval);
  const cleanOrigin = params.origin.replace(/\/$/, '');
  const nameParts = (params.fullName || '').trim().split(/\s+/).filter(Boolean);
  const givenName = nameParts[0];
  const surname = nameParts.length > 1 ? nameParts.slice(1).join(' ') : undefined;

  const created: any = await paypalApiRequest('/v1/billing/subscriptions', {
    method: 'POST',
    body: {
      plan_id: planId,
      custom_id: String(params.userId),
      ...(params.email
        ? {
            subscriber: {
              ...(givenName ? { name: { given_name: givenName, ...(surname ? { surname } : {}) } } : {}),
              email_address: params.email,
            },
          }
        : {}),
      application_context: {
        brand_name: 'Kairos Performance',
        shipping_preference: 'NO_SHIPPING',
        user_action: 'SUBSCRIBE_NOW',
        return_url: `${cleanOrigin}/?billing=paypal_success&interval=${params.interval}`,
        cancel_url: `${cleanOrigin}/?billing=paypal_canceled`,
      },
    },
  });

  const approveLink: string | undefined = Array.isArray(created?.links)
    ? created.links.find((l: any) => l.rel === 'approve')?.href
    : undefined;

  if (!approveLink) {
    throw new Error('PayPal did not return an approval redirect URL.');
  }

  return {
    url: approveLink,
    subscriptionId: String(created.id || ''),
  };
}

function inferIntervalFromPayPalPlan(
  planId: string | null | undefined,
  fallbackInterval?: 'monthly' | 'annual' | null
): 'monthly' | 'annual' {
  const cfg = getPayPalConfig();
  if (planId && cfg.annualPlanId && planId === cfg.annualPlanId) return 'annual';
  if (planId && cfg.monthlyPlanId && planId === cfg.monthlyPlanId) return 'monthly';
  if (planId && cachedPayPalPlanIds.get(`${cfg.mode}:annual`) === planId) return 'annual';
  if (planId && cachedPayPalPlanIds.get(`${cfg.mode}:monthly`) === planId) return 'monthly';
  if (fallbackInterval === 'monthly' || fallbackInterval === 'annual') return fallbackInterval;
  if (planId && (planId.toLowerCase().includes('month') || planId.toLowerCase().includes('1m'))) {
    return 'monthly';
  }
  return 'annual';
}

async function syncFromPayPalSubscriptionObject(
  subObj: any,
  fallbackUserId?: number,
  fallbackInterval?: 'monthly' | 'annual'
) {
  const customUidNum = Number(subObj?.custom_id || fallbackUserId || 0);
  let resolvedUserId = Number.isInteger(customUidNum) && customUidNum > 0 ? customUidNum : 0;
  const subId = String(subObj?.id || '');

  if (!resolvedUserId && subId) {
    const [existingBySub] = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.externalSubscriptionId, subId));
    if (existingBySub) {
      resolvedUserId = existingBySub.userId;
    }
  }

  if (!resolvedUserId) {
    throw new Error('Unable to resolve userId for PayPal subscription.');
  }

  const [existingRow] = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.userId, resolvedUserId));

  const planId = String(subObj?.plan_id || existingRow?.productId || '');
  const lastAmountVal = Number(subObj?.billing_info?.last_payment?.amount?.value);
  const inferredFromAmount: 'monthly' | 'annual' | undefined = Number.isFinite(lastAmountVal)
    ? lastAmountVal >= 50
      ? 'annual'
      : lastAmountVal > 0
        ? 'monthly'
        : undefined
    : undefined;
  const existingInterval =
    existingRow?.planInterval === 'monthly' || existingRow?.planInterval === 'annual'
      ? existingRow.planInterval
      : undefined;

  const interval = inferIntervalFromPayPalPlan(
    planId,
    fallbackInterval || inferredFromAmount || existingInterval
  );

  const cycleExecutions = Array.isArray(subObj?.billing_info?.cycle_executions)
    ? subObj.billing_info.cycle_executions
    : [];
  const trialCycle = cycleExecutions.find((c: any) => c.tenure_type === 'TRIAL');
  const regularCycle = cycleExecutions.find((c: any) => c.tenure_type === 'REGULAR');
  const isInTrialCycle = Boolean(
    trialCycle &&
      Number(trialCycle.cycles_completed || 0) >= 1 &&
      (!regularCycle || Number(regularCycle.cycles_completed || 0) === 0)
  );

  const status = mapPayPalStatusToBillingStatus(subObj?.status, { isInTrialCycle });
  const nextBillingRaw = subObj?.billing_info?.next_billing_time;
  const nextBillingDate =
    typeof nextBillingRaw === 'string' && !Number.isNaN(Date.parse(nextBillingRaw))
      ? new Date(nextBillingRaw)
      : null;

  const payerId = String(subObj?.subscriber?.payer_id || existingRow?.externalCustomerId || '');

  return upsertUserSubscriptionAndEntitlement({
    userId: resolvedUserId,
    provider: 'paypal',
    planInterval: status === 'expired' || status === 'canceled' ? 'free' : interval,
    status,
    currency: (subObj?.billing_info?.last_payment?.amount?.currency_code || KAIROS_PRICING.currency).toUpperCase(),
    amountCents:
      interval === 'annual' ? KAIROS_PRICING.annual.amountCents : KAIROS_PRICING.monthly.amountCents,
    externalCustomerId: payerId,
    externalSubscriptionId: subId,
    productId: planId,
    trialEndsAt: isInTrialCycle ? nextBillingDate : null,
    currentPeriodEnd: nextBillingDate,
    cancelAtPeriodEnd: status === 'canceled',
  });
}

export async function verifyPayPalSubscriptionReturn(
  userId: number,
  subscriptionId: string,
  fallbackInterval?: 'monthly' | 'annual'
) {
  const subObj = await paypalApiRequest(
    `/v1/billing/subscriptions/${encodeURIComponent(subscriptionId)}`
  );

  const [existingBySub] = await db
    .select({ userId: subscriptions.userId })
    .from(subscriptions)
    .where(eq(subscriptions.externalSubscriptionId, subscriptionId));

  const ownerMatch =
    String(subObj?.custom_id || '') === String(userId) || existingBySub?.userId === userId;
  if (!ownerMatch) {
    const err = new Error('PayPal subscription does not belong to this account.') as Error & {
      status?: number;
    };
    err.status = 403;
    throw err;
  }

  const synced = await syncFromPayPalSubscriptionObject(subObj, userId, fallbackInterval);

  if (synced.status === 'active' && synced.planInterval === 'annual') {
    try {
      const endIso = new Date().toISOString();
      const startIso = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString();
      const txResp: any = await paypalApiRequest(
        `/v1/billing/subscriptions/${encodeURIComponent(subscriptionId)}/transactions?start_time=${encodeURIComponent(startIso)}&end_time=${encodeURIComponent(endIso)}`
      );
      const txs = Array.isArray(txResp?.transactions) ? txResp.transactions : [];
      for (const tx of txs) {
        const grossStr = tx?.amount_with_breakdown?.gross_amount?.value;
        const grossUsd = Number(grossStr);
        if (
          tx?.id &&
          String(tx?.status || '').toUpperCase() === 'COMPLETED' &&
          Number.isFinite(grossUsd) &&
          grossUsd > 0
        ) {
          await recordAffiliateAnnualPurchase({
            referredUserId: userId,
            provider: 'paypal',
            sourceTransactionId: `paypal_sale_${String(tx.id)}`,
            externalSubscriptionId: subscriptionId,
            planInterval: 'annual',
            grossAmountCents: Math.round(grossUsd * 100),
            currency: String(tx?.amount_with_breakdown?.gross_amount?.currency_code || 'USD').toUpperCase(),
            subscriptionStatus: 'active',
            occurredAt: tx.time ? new Date(tx.time) : new Date(),
          });
        }
      }
    } catch {
      // PayPal webhook PAYMENT.SALE.COMPLETED serves as authoritative fallback
    }
  }

  return synced;
}

export async function cancelPayPalSubscriptionForUser(
  userId: number,
  reason = 'Customer canceled subscription from Kairos Performance Settings'
) {
  const [subRow] = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.userId, userId));

  if (!subRow || subRow.provider !== 'paypal' || !subRow.externalSubscriptionId) {
    const err = new Error('No active PayPal subscription found on this account.') as Error & {
      status?: number;
      code?: string;
    };
    err.status = 404;
    err.code = 'NO_PAYPAL_SUBSCRIPTION';
    throw err;
  }

  await paypalApiRequest(
    `/v1/billing/subscriptions/${encodeURIComponent(subRow.externalSubscriptionId)}/cancel`,
    {
      method: 'POST',
      body: { reason: reason.slice(0, 128) },
    }
  );

  return upsertUserSubscriptionAndEntitlement({
    userId,
    provider: 'paypal',
    planInterval: 'free',
    status: 'canceled',
    externalCustomerId: subRow.externalCustomerId,
    externalSubscriptionId: subRow.externalSubscriptionId,
    productId: subRow.productId,
    trialEndsAt: null,
    currentPeriodEnd: subRow.currentPeriodEnd,
    cancelAtPeriodEnd: true,
  });
}

export async function handlePayPalWebhook(
  headers: Record<string, string | string[] | undefined>,
  rawBody: Buffer
) {
  const cfg = getPayPalConfig();
  if (cfg.mode === 'unconfigured' || !cfg.webhookId) {
    const err = new Error('PayPal webhook verification is not configured.') as Error & {
      status?: number;
    };
    err.status = 503;
    throw err;
  }

  const getHeader = (name: string) => {
    const val = headers[name.toLowerCase()];
    return Array.isArray(val) ? val[0] : val;
  };

  const authAlgo = getHeader('paypal-auth-algo');
  const certUrl = getHeader('paypal-cert-url');
  const transmissionId = getHeader('paypal-transmission-id');
  const transmissionSig = getHeader('paypal-transmission-sig');
  const transmissionTime = getHeader('paypal-transmission-time');

  if (!authAlgo || !certUrl || !transmissionId || !transmissionSig || !transmissionTime) {
    const err = new Error('Missing PayPal webhook signature headers.') as Error & { status?: number };
    err.status = 400;
    throw err;
  }

  let event: any;
  try {
    event = JSON.parse(rawBody.toString('utf8'));
  } catch {
    const err = new Error('Invalid PayPal JSON webhook payload.') as Error & { status?: number };
    err.status = 400;
    throw err;
  }

  const verifyResp: any = await paypalApiRequest('/v1/notifications/verify-webhook-signature', {
    method: 'POST',
    body: {
      auth_algo: authAlgo,
      cert_url: certUrl,
      transmission_id: transmissionId,
      transmission_sig: transmissionSig,
      transmission_time: transmissionTime,
      webhook_id: cfg.webhookId,
      webhook_event: event,
    },
  });

  if (verifyResp?.verification_status !== 'SUCCESS') {
    const err = new Error('PayPal webhook signature verification failed.') as Error & {
      status?: number;
    };
    err.status = 401;
    throw err;
  }

  const eventId = String(event?.id || transmissionId);
  const eventType = String(event?.event_type || '');

  return runIdempotentWebhook({
    eventId: `pp_${eventId}`,
    provider: 'paypal',
    eventType,
    initialSummary: { mode: cfg.mode },
    store: drizzleWebhookEventStore,
    process: async () => {
      let resolvedUserId: number | null = null;
      const resource = event?.resource ?? {};
      const subscriptionId =
        eventType.startsWith('BILLING.SUBSCRIPTION.')
          ? String(resource?.id || '')
          : String(resource?.billing_agreement_id || '');

      let syncedSummary: SubscriptionSummary | null = null;
      if (subscriptionId) {
        try {
          const freshSub = await paypalApiRequest(
            `/v1/billing/subscriptions/${encodeURIComponent(subscriptionId)}`
          );
          const customNum = Number(freshSub?.custom_id || 0);
          if (Number.isInteger(customNum) && customNum > 0) resolvedUserId = customNum;
          syncedSummary = await syncFromPayPalSubscriptionObject(freshSub);
        } catch {
          if (eventType.startsWith('BILLING.SUBSCRIPTION.') && resource?.id) {
            const customNum = Number(resource?.custom_id || 0);
            if (Number.isInteger(customNum) && customNum > 0) resolvedUserId = customNum;
            syncedSummary = await syncFromPayPalSubscriptionObject(resource);
          }
        }
      }

      if (eventType === 'PAYMENT.SALE.COMPLETED' && resolvedUserId && syncedSummary) {
        const saleId = String(resource?.id || '');
        const amountTotalUsd = Number(resource?.amount?.total || 0);
        if (
          saleId &&
          Number.isFinite(amountTotalUsd) &&
          amountTotalUsd > 0 &&
          syncedSummary.planInterval === 'annual' &&
          syncedSummary.status === 'active'
        ) {
          await recordAffiliateAnnualPurchase({
            referredUserId: resolvedUserId,
            provider: 'paypal',
            sourceTransactionId: `paypal_sale_${saleId}`,
            externalSubscriptionId: subscriptionId,
            planInterval: 'annual',
            grossAmountCents: Math.round(amountTotalUsd * 100),
            currency: String(resource?.amount?.currency || KAIROS_PRICING.currency).toUpperCase(),
            subscriptionStatus: syncedSummary.status,
          });
        }
      } else if (eventType === 'PAYMENT.SALE.REFUNDED' || eventType === 'PAYMENT.CAPTURE.REFUNDED') {
        const saleId = String(resource?.sale_id || '');
        await voidAffiliateCommissionForRefund({
          sourceTransactionId: saleId ? `paypal_sale_${saleId}` : undefined,
          externalSubscriptionId: subscriptionId || undefined,
          reason: `PayPal ${eventType.toLowerCase()}`,
        });
      }

      return {
        userId: resolvedUserId,
        payloadSummary: {
          mode: cfg.mode,
          subscriptionId: subscriptionId || null,
        },
      };
    },
  });
}

// ---------------------------------------------------------------------------
// Paddle Billing (Merchant of Record — Sandbox & Live)
// ---------------------------------------------------------------------------

async function resolveOrProvisionPaddlePriceId(
  paddle: Paddle,
  interval: 'monthly' | 'annual'
): Promise<string> {
  const cfg = getPaddleConfig();
  const explicit = interval === 'annual' ? cfg.annualPriceId : cfg.monthlyPriceId;
  if (explicit) return explicit;

  const cacheKey = `${cfg.mode}:${interval}`;
  const cached = cachedPaddlePriceIds.get(cacheKey);
  if (cached) return cached;

  const productsPage = await paddle.products.list({ status: ['active'], perPage: 25 }).next();
  let productId =
    productsPage.find(
      (p) => (p.customData as any)?.kairosTier === 'pro' || p.name === 'Kairos Performance Pro'
    )?.id || '';

  if (!productId) {
    const createdProduct = await paddle.products.create({
      name: 'Kairos Performance Pro',
      taxCategory: 'saas',
      description:
        'Unified Economic, Physical & Mental performance tracking, AI meal photo scanning, FI scenarios & +25% XP boost.',
      customData: {
        kairosTier: 'pro',
        appId: 'studio.kairos.app',
      },
    });
    productId = createdProduct.id;
  }

  const pricesPage = await paddle.prices
    .list({ productId: [productId], status: ['active'], perPage: 25 })
    .next();
  const targetCycleInterval = interval === 'annual' ? 'year' : 'month';
  const existingPrice = pricesPage.find(
    (pr) =>
      (pr.customData as any)?.interval === interval ||
      pr.billingCycle?.interval === targetCycleInterval
  );
  if (existingPrice?.id) {
    cachedPaddlePriceIds.set(cacheKey, existingPrice.id);
    return existingPrice.id;
  }

  const createdPrice = await paddle.prices.create({
    productId,
    name: interval === 'annual' ? 'Kairos Pro Annual' : 'Kairos Pro Monthly',
    description:
      interval === 'annual'
        ? 'Annual Kairos Performance Pro subscription with 7-day free trial ($79.99/year)'
        : 'Monthly Kairos Performance Pro subscription ($15.00/month)',
    unitPrice: {
      amount: String(
        interval === 'annual'
          ? KAIROS_PRICING.annual.amountCents
          : KAIROS_PRICING.monthly.amountCents
      ),
      currencyCode: 'USD',
    },
    billingCycle: {
      interval: targetCycleInterval,
      frequency: 1,
    },
    trialPeriod:
      interval === 'annual'
        ? {
            interval: 'day',
            frequency: KAIROS_PRICING.annual.trialDays,
          }
        : null,
    taxMode: 'account_setting',
    customData: {
      interval,
      kairosTier: 'pro',
    },
  });

  cachedPaddlePriceIds.set(cacheKey, createdPrice.id);
  return createdPrice.id;
}

function inferIntervalFromPaddleData(
  items: Array<{ price?: { id?: string | null; billingCycle?: { interval?: string | null } | null } | null }> | undefined,
  customData?: Record<string, unknown> | null,
  fallback?: 'monthly' | 'annual'
): BillingInterval {
  const customInt = customData?.interval;
  if (customInt === 'annual' || customInt === 'monthly') return customInt;

  const firstItem = items?.[0];
  const cycleInterval = firstItem?.price?.billingCycle?.interval;
  if (cycleInterval === 'year') return 'annual';
  if (cycleInterval === 'month') return 'monthly';

  const priceId = firstItem?.price?.id || '';
  const cfg = getPaddleConfig();
  if (priceId && cfg.annualPriceId && priceId === cfg.annualPriceId) return 'annual';
  if (priceId && cfg.monthlyPriceId && priceId === cfg.monthlyPriceId) return 'monthly';
  if (priceId && cachedPaddlePriceIds.get(`${cfg.mode}:annual`) === priceId) return 'annual';
  if (priceId && cachedPaddlePriceIds.get(`${cfg.mode}:monthly`) === priceId) return 'monthly';
  if (fallback === 'annual' || fallback === 'monthly') return fallback;
  return inferBillingIntervalFromProductId(priceId);
}

async function resolveUserIdForPaddleEvent(params: {
  customData?: Record<string, unknown> | null;
  customerId?: string | null;
  subscriptionId?: string | null;
  fallbackUserId?: number;
}): Promise<number> {
  const metaUid = Number((params.customData as any)?.userId || params.fallbackUserId || 0);
  if (Number.isInteger(metaUid) && metaUid > 0) return metaUid;

  if (params.subscriptionId) {
    const [bySub] = await db
      .select({ userId: subscriptions.userId })
      .from(subscriptions)
      .where(eq(subscriptions.externalSubscriptionId, params.subscriptionId))
      .limit(1);
    if (bySub) return bySub.userId;
  }

  if (params.customerId) {
    const [byCust] = await db
      .select({ userId: subscriptions.userId })
      .from(subscriptions)
      .where(eq(subscriptions.externalCustomerId, params.customerId))
      .limit(1);
    if (byCust) return byCust.userId;
  }

  return 0;
}

async function syncFromPaddleSubscriptionObject(
  sub: PaddleSubscription | SubscriptionNotification,
  fallbackUserId?: number,
  fallbackInterval?: 'monthly' | 'annual'
) {
  const customData = (sub.customData || null) as Record<string, unknown> | null;
  const resolvedUserId = await resolveUserIdForPaddleEvent({
    customData,
    customerId: sub.customerId,
    subscriptionId: sub.id,
    fallbackUserId,
  });

  if (!resolvedUserId) {
    throw new Error('Unable to resolve userId for Paddle subscription event.');
  }

  const interval = inferIntervalFromPaddleData(sub.items as any, customData, fallbackInterval);
  const status = mapPaddleStatusToBillingStatus(sub.status);
  const firstPrice = sub.items?.[0]?.price;
  const unitAmountRaw = Number(firstPrice?.unitPrice?.amount);
  const periodEndIso = sub.currentBillingPeriod?.endsAt || sub.nextBilledAt || null;
  const periodEndDate =
    typeof periodEndIso === 'string' && !Number.isNaN(Date.parse(periodEndIso))
      ? new Date(periodEndIso)
      : null;

  return upsertUserSubscriptionAndEntitlement({
    userId: resolvedUserId,
    provider: 'paddle',
    planInterval: status === 'expired' || status === 'canceled' ? 'free' : interval,
    status,
    currency: (sub.currencyCode || KAIROS_PRICING.currency).toUpperCase(),
    amountCents: Number.isFinite(unitAmountRaw) && unitAmountRaw >= 0 ? unitAmountRaw : undefined,
    externalCustomerId: sub.customerId || '',
    externalSubscriptionId: sub.id,
    productId: firstPrice?.id || '',
    trialEndsAt: status === 'trialing' ? periodEndDate : null,
    currentPeriodEnd: periodEndDate,
    cancelAtPeriodEnd:
      Boolean(sub.scheduledChange?.action === 'cancel') || status === 'canceled',
  });
}

async function syncFromPaddleTransactionObject(
  tx: PaddleTransaction | TransactionNotification,
  fallbackUserId?: number,
  fallbackInterval?: 'monthly' | 'annual'
) {
  const paddle = getPaddleClient();
  const customData = (tx.customData || null) as Record<string, unknown> | null;
  const resolvedUserId = await resolveUserIdForPaddleEvent({
    customData,
    customerId: tx.customerId,
    subscriptionId: tx.subscriptionId,
    fallbackUserId,
  });

  if (!resolvedUserId) {
    throw new Error('Unable to resolve userId for Paddle transaction.');
  }

  const interval = inferIntervalFromPaddleData(tx.items as any, customData, fallbackInterval);
  let summary: SubscriptionSummary | null = null;

  if (tx.subscriptionId && paddle) {
    try {
      const sub = await paddle.subscriptions.get(tx.subscriptionId);
      summary = await syncFromPaddleSubscriptionObject(sub, resolvedUserId, interval === 'free' ? undefined : interval);
    } catch {
      // Fallback below if subscription lookup isn't ready yet
    }
  }

  const txStatusLower = String(tx.status || '').toLowerCase();
  const isCompletedOrPaid =
    txStatusLower === 'completed' || txStatusLower === 'paid' || txStatusLower === 'billed';

  if (!summary && isCompletedOrPaid) {
    const firstPrice = tx.items?.[0]?.price;
    const totalAmountRaw = Number(tx.details?.totals?.grandTotal ?? firstPrice?.unitPrice?.amount);
    const periodEndIso = tx.billingPeriod?.endsAt || null;
    const periodEndDate =
      typeof periodEndIso === 'string' && !Number.isNaN(Date.parse(periodEndIso))
        ? new Date(periodEndIso)
        : null;

    summary = await upsertUserSubscriptionAndEntitlement({
      userId: resolvedUserId,
      provider: 'paddle',
      planInterval: interval === 'free' ? 'annual' : interval,
      status: 'active',
      currency: (tx.currencyCode || KAIROS_PRICING.currency).toUpperCase(),
      amountCents:
        Number.isFinite(totalAmountRaw) && totalAmountRaw >= 0 ? totalAmountRaw : undefined,
      externalCustomerId: tx.customerId || '',
      externalSubscriptionId: tx.subscriptionId || tx.id,
      productId: firstPrice?.id || '',
      trialEndsAt: null,
      currentPeriodEnd: periodEndDate,
      cancelAtPeriodEnd: false,
    });
  }

  const grandTotalCents = Number(tx.details?.totals?.grandTotal ?? tx.details?.totals?.total ?? 0);
  if (
    isCompletedOrPaid &&
    tx.id &&
    Number.isFinite(grandTotalCents) &&
    grandTotalCents > 0 &&
    (summary?.planInterval === 'annual' || interval === 'annual')
  ) {
    await recordAffiliateAnnualPurchase({
      referredUserId: resolvedUserId,
      provider: 'paddle',
      sourceTransactionId: `paddle_tx_${tx.id}`,
      externalSubscriptionId: tx.subscriptionId || '',
      planInterval: 'annual',
      grossAmountCents: Math.round(grandTotalCents),
      currency: (tx.currencyCode || KAIROS_PRICING.currency).toUpperCase(),
      subscriptionStatus: summary?.status || 'active',
      occurredAt: tx.billedAt ? new Date(tx.billedAt) : new Date(),
      explicitReferralCode:
        typeof customData?.referredBy === 'string'
          ? customData.referredBy
          : typeof customData?.promoCode === 'string'
            ? customData.promoCode
            : null,
    });
  }

  return summary ?? getUserSubscriptionSummary(resolvedUserId);
}

export async function createPaddleCheckoutTransaction(params: {
  userId: number;
  uid: string;
  email: string;
  interval: 'monthly' | 'annual';
  origin: string;
}) {
  const paddle = getPaddleClient();
  const cfg = getPaddleConfig();
  if (!paddle) {
    const err = new Error(
      'Paddle billing credentials are not configured yet on this server.'
    ) as Error & { code?: string; status?: number };
    err.code = 'BILLING_NOT_CONFIGURED';
    err.status = 503;
    throw err;
  }

  const priceId = await resolveOrProvisionPaddlePriceId(paddle, params.interval);
  const [profile] = await db
    .select({ referredBy: profiles.referredBy, promoCode: profiles.promoCode })
    .from(profiles)
    .where(eq(profiles.userId, params.userId))
    .limit(1);
  const [existingSub] = await db
    .select({ externalCustomerId: subscriptions.externalCustomerId })
    .from(subscriptions)
    .where(eq(subscriptions.userId, params.userId))
    .limit(1);

  const paddleCustomerId = existingSub?.externalCustomerId?.startsWith('ctm_')
    ? existingSub.externalCustomerId
    : undefined;
  const cleanOrigin = params.origin.replace(/\/$/, '');

  const tx = await paddle.transactions.create({
    items: [{ priceId, quantity: 1 }],
    ...(paddleCustomerId ? { customerId: paddleCustomerId } : {}),
    customData: {
      userId: String(params.userId),
      appUserId: params.uid,
      interval: params.interval,
      referredBy: profile?.referredBy || '',
      promoCode: profile?.promoCode || '',
    },
    checkout: {
      url: `${cleanOrigin}/?billing=paddle_success&interval=${params.interval}`,
    },
  });

  return {
    transactionId: tx.id,
    priceId,
    clientToken: cfg.clientToken,
    environment: cfg.mode === 'live' ? ('production' as const) : ('sandbox' as const),
    checkoutUrl: tx.checkout?.url || null,
  };
}

export async function verifyPaddleTransaction(
  userId: number,
  transactionId: string,
  fallbackInterval?: 'monthly' | 'annual'
) {
  const paddle = getPaddleClient();
  if (!paddle) {
    const err = new Error('Paddle is not configured on this server.') as Error & {
      code?: string;
      status?: number;
    };
    err.code = 'BILLING_NOT_CONFIGURED';
    err.status = 503;
    throw err;
  }

  const tx = await paddle.transactions.get(transactionId);
  const [existingRow] = await db
    .select({
      externalCustomerId: subscriptions.externalCustomerId,
      externalSubscriptionId: subscriptions.externalSubscriptionId,
    })
    .from(subscriptions)
    .where(eq(subscriptions.userId, userId))
    .limit(1);

  const customUserId = String((tx.customData as any)?.userId || '');
  const ownerMatch =
    customUserId === String(userId) ||
    Boolean(existingRow?.externalCustomerId && tx.customerId === existingRow.externalCustomerId) ||
    Boolean(
      existingRow?.externalSubscriptionId &&
        tx.subscriptionId === existingRow.externalSubscriptionId
    );

  if (!ownerMatch) {
    const err = new Error('Paddle transaction does not belong to this account.') as Error & {
      status?: number;
    };
    err.status = 403;
    throw err;
  }

  return syncFromPaddleTransactionObject(tx, userId, fallbackInterval);
}

export async function createPaddlePortalSession(userId: number) {
  const paddle = getPaddleClient();
  if (!paddle) {
    const err = new Error('Paddle is not configured on this server.') as Error & {
      code?: string;
      status?: number;
    };
    err.code = 'BILLING_NOT_CONFIGURED';
    err.status = 503;
    throw err;
  }

  const [subRow] = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.userId, userId))
    .limit(1);

  if (!subRow || subRow.provider !== 'paddle' || !subRow.externalCustomerId) {
    const err = new Error('No Paddle customer billing profile found for this account yet.') as Error & {
      code?: string;
      status?: number;
    };
    err.code = 'NO_PADDLE_CUSTOMER';
    err.status = 404;
    throw err;
  }

  const subIds =
    subRow.externalSubscriptionId && subRow.externalSubscriptionId.startsWith('sub_')
      ? [subRow.externalSubscriptionId]
      : [];
  const portal = await paddle.customerPortalSessions.create(
    subRow.externalCustomerId,
    subIds
  );

  const portalUrl = portal.urls.general.overview || portal.urls.subscriptions[0]?.cancelSubscription || '';
  if (!portalUrl) {
    throw new Error('Paddle did not return a customer portal URL.');
  }

  return { url: portalUrl };
}

export async function handlePaddleWebhook(rawBody: Buffer, signature: string | undefined) {
  const paddle = getPaddleClient();
  const cfg = getPaddleConfig();
  if (!paddle || !cfg.webhookSecret) {
    const err = new Error('Paddle webhook secret is not configured.') as Error & {
      status?: number;
    };
    err.status = 503;
    throw err;
  }
  if (!signature) {
    const err = new Error('Missing Paddle-Signature header.') as Error & { status?: number };
    err.status = 400;
    throw err;
  }

  let event;
  try {
    event = await paddle.webhooks.unmarshal(
      rawBody.toString('utf8'),
      cfg.webhookSecret,
      signature
    );
  } catch (error: any) {
    const err = new Error(error?.message || 'Invalid Paddle webhook signature.') as Error & {
      status?: number;
    };
    err.status = 401;
    throw err;
  }

  return runIdempotentWebhook({
    eventId: `pdl_${event.eventId}`,
    provider: 'paddle',
    eventType: event.eventType,
    initialSummary: { mode: cfg.mode },
    store: drizzleWebhookEventStore,
    process: async () => {
      let resolvedUserId: number | null = null;

      switch (event.eventType) {
        case EventName.SubscriptionCreated:
        case EventName.SubscriptionActivated:
        case EventName.SubscriptionUpdated:
        case EventName.SubscriptionTrialing:
        case EventName.SubscriptionPastDue:
        case EventName.SubscriptionPaused:
        case EventName.SubscriptionCanceled:
        case EventName.SubscriptionResumed: {
          const sub = event.data as SubscriptionNotification;
          const uid = await resolveUserIdForPaddleEvent({
            customData: (sub.customData || null) as Record<string, unknown> | null,
            customerId: sub.customerId,
            subscriptionId: sub.id,
          });
          if (uid > 0) resolvedUserId = uid;
          await syncFromPaddleSubscriptionObject(sub, uid || undefined);
          break;
        }
        case EventName.TransactionCompleted:
        case EventName.TransactionPaid: {
          const tx = event.data as TransactionNotification;
          const uid = await resolveUserIdForPaddleEvent({
            customData: (tx.customData || null) as Record<string, unknown> | null,
            customerId: tx.customerId,
            subscriptionId: tx.subscriptionId,
          });
          if (uid > 0) resolvedUserId = uid;
          await syncFromPaddleTransactionObject(tx, uid || undefined);
          break;
        }
        case EventName.AdjustmentCreated: {
          const adj = event.data as AdjustmentNotification;
          const action = String(adj.action || '').toLowerCase();
          if (
            action === 'refund' ||
            action === 'chargeback' ||
            action === 'chargeback_warning' ||
            action === 'credit'
          ) {
            await voidAffiliateCommissionForRefund({
              sourceTransactionId: adj.transactionId
                ? `paddle_tx_${adj.transactionId}`
                : undefined,
              externalSubscriptionId: adj.subscriptionId || undefined,
              reason: `Paddle ${action}${adj.reason ? `: ${adj.reason}` : ''}`,
            });
          }
          break;
        }
        default:
          break;
      }

      return {
        userId: resolvedUserId,
        payloadSummary: { mode: cfg.mode },
      };
    },
  });
}

export async function testSandboxConnections(): Promise<BillingConnectionsTestResponse> {
  const caps = getBillingCapabilities();

  let paddleResult: ProviderConnectionTestResult;
  const paddle = getPaddleClient();
  const paddleCfg = getPaddleConfig();
  if (!paddle) {
    paddleResult = {
      configured: false,
      connected: false,
      mode: 'unconfigured',
      webhookConfigured: false,
      message: 'Add PADDLE_API_KEY and VITE_PADDLE_CLIENT_TOKEN in Secrets to enable Paddle.',
    };
  } else {
    try {
      await paddle.products.list({ perPage: 1 }).next();
      const clientNote = caps.hasPaddleClientToken
        ? 'Client overlay token is ready.'
        : 'Add VITE_PADDLE_CLIENT_TOKEN for overlay checkout.';
      paddleResult = {
        configured: true,
        connected: true,
        mode: paddleCfg.mode,
        webhookConfigured: caps.paddleWebhookEnabled,
        message: caps.paddleWebhookEnabled
          ? `Connected to Paddle (${paddleCfg.mode}) and webhook secret is set. ${clientNote}`
          : `Connected to Paddle (${paddleCfg.mode}). Add PADDLE_WEBHOOK_SECRET for renewals. ${clientNote}`,
      };
    } catch (error: any) {
      paddleResult = {
        configured: true,
        connected: false,
        mode: paddleCfg.mode,
        webhookConfigured: caps.paddleWebhookEnabled,
        message:
          error?.message || 'Paddle rejected PADDLE_API_KEY. Verify your Sandbox/Live API key.',
      };
    }
  }

  let stripeResult: ProviderConnectionTestResult;
  const stripe = getStripeClient();
  if (!stripe) {
    stripeResult = {
      configured: false,
      connected: false,
      mode: 'unconfigured',
      webhookConfigured: false,
      message: 'STRIPE_SECRET_KEY is not set in server Secrets yet.',
    };
  } else {
    try {
      await stripe.products.list({ limit: 1 });
      const expressNote = caps.hasStripePublishableKey
        ? 'One-tap Apple Pay / Google Pay / Link is enabled.'
        : 'Add VITE_STRIPE_PUBLISHABLE_KEY (pk_test_...) to enable one-tap Apple Pay / Google Pay / Link.';
      stripeResult = {
        configured: true,
        connected: true,
        mode: caps.stripeMode,
        webhookConfigured: caps.stripeWebhookEnabled,
        message: caps.stripeWebhookEnabled
          ? `Connected to Stripe (${caps.stripeMode}) and webhook secret is set. ${expressNote}`
          : `Connected to Stripe (${caps.stripeMode}). Add STRIPE_WEBHOOK_SECRET for renewals. ${expressNote}`,
      };
    } catch (error: any) {
      stripeResult = {
        configured: true,
        connected: false,
        mode: caps.stripeMode,
        webhookConfigured: caps.stripeWebhookEnabled,
        message: error?.message || 'Stripe rejected STRIPE_SECRET_KEY. Verify your Test/Live key.',
      };
    }
  }

  let paypalResult: ProviderConnectionTestResult;
  const pp = getPayPalConfig();
  if (pp.mode === 'unconfigured') {
    paypalResult = {
      configured: false,
      connected: false,
      mode: 'unconfigured',
      webhookConfigured: false,
      message: 'Add PAYPAL_CLIENT_ID and PAYPAL_CLIENT_SECRET in server Secrets to enable PayPal.',
    };
  } else {
    try {
      await getPayPalAccessToken({ forceRefresh: true });
      paypalResult = {
        configured: true,
        connected: true,
        mode: pp.mode,
        webhookConfigured: caps.paypalWebhookEnabled,
        message: caps.paypalWebhookEnabled
          ? `Connected to PayPal (${pp.mode}) OAuth and PAYPAL_WEBHOOK_ID is set.`
          : `Connected to PayPal (${pp.mode}) OAuth. Add PAYPAL_WEBHOOK_ID to verify incoming webhook events.`,
      };
    } catch (error: any) {
      paypalResult = {
        configured: true,
        connected: false,
        mode: pp.mode,
        webhookConfigured: caps.paypalWebhookEnabled,
        message:
          error?.message ||
          `PayPal (${pp.mode}) authentication failed. Ensure PAYPAL_MODE matches your Sandbox/Live app credentials.`,
      };
    }
  }

  return {
    checkedAt: new Date().toISOString(),
    paddle: paddleResult,
    stripe: stripeResult,
    paypal: paypalResult,
  };
}
