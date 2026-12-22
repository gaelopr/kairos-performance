import crypto from 'node:crypto';
import Stripe from 'stripe';
import { and, desc, eq, inArray, isNull, lte, or } from 'drizzle-orm';
import { db } from '../db/index.ts';
import {
  affiliateCommissions,
  affiliateCreators,
  affiliatePayoutBatches,
  profiles,
  referralAttributions,
  subscriptions,
  users,
} from '../db/schema.ts';
import {
  buildAffiliateMonthlyBreakdown,
  buildMonthlyPayoutBuckets,
  computeHoldUntilAndPayoutMonth,
  DEFAULT_AFFILIATE_ANNUAL_COMMISSION_CENTS,
  DEFAULT_AFFILIATE_REFUND_HOLD_DAYS,
  formatAffiliatePayoutCsv,
  generateReferralCodeFromName,
  generateVipCompCode,
  getUtcMonthKey,
  isQualifyingAnnualPurchase,
  normalizeAffiliateReferralCode,
  normalizeVipCompCode,
} from '../lib/billing/affiliates.ts';
import type {
  AdminAffiliateCommissionRow,
  AdminAffiliateCreatorRow,
  AdminAffiliatesResponse,
  AffiliateCommissionRecord,
  AffiliateCommissionStatus,
  AffiliateCreatorStatus,
  AffiliateCreatorSummary,
  AffiliatePayoutBatchRecord,
  AffiliatePayoutBatchStatus,
  AffiliatePayoutMethod,
  AffiliatePortalResponse,
} from '../types/domain.ts';

const BUILTIN_ADMIN_EMAILS = ['gaelobusiness@gmail.com'];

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

function getPayPalPayoutConfig() {
  const clientId = (process.env.PAYPAL_CLIENT_ID || '').trim();
  const clientSecret = (process.env.PAYPAL_CLIENT_SECRET || '').trim();
  const rawMode = (process.env.PAYPAL_MODE || '').trim().toLowerCase();
  const configured = Boolean(clientId && clientSecret);
  const mode: 'unconfigured' | 'sandbox' | 'live' = !configured
    ? 'unconfigured'
    : rawMode === 'live' || rawMode === 'production'
      ? 'live'
      : 'sandbox';
  return {
    configured,
    mode,
    clientId,
    clientSecret,
    baseUrl: mode === 'live' ? 'https://api-m.paypal.com' : 'https://api-m.sandbox.paypal.com',
  };
}

async function fetchPayPalPayoutAccessToken(): Promise<{ token: string; baseUrl: string }> {
  const pp = getPayPalPayoutConfig();
  if (!pp.configured) {
    const err = new Error('PayPal credentials are not configured on this server.') as Error & { status?: number };
    err.status = 503;
    throw err;
  }
  const authHeader = Buffer.from(`${pp.clientId}:${pp.clientSecret}`).toString('base64');
  const res = await fetch(`${pp.baseUrl}/v1/oauth2/token`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${authHeader}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials',
  });
  const data = (await res.json().catch(() => ({}))) as { access_token?: string; error_description?: string };
  if (!res.ok || !data.access_token) {
    const err = new Error(data.error_description || 'Unable to authenticate with PayPal.') as Error & {
      status?: number;
    };
    err.status = 502;
    throw err;
  }
  return { token: data.access_token, baseUrl: pp.baseUrl };
}

export function getAllowedAdminEmails(): Set<string> {
  const envList = (process.env.ADMIN_EMAILS || '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return new Set([...BUILTIN_ADMIN_EMAILS, ...envList]);
}

export function isAdminEmail(email: string | null | undefined, emailVerified?: boolean): boolean {
  if (!email) return false;
  if (emailVerified === false) return false;
  return getAllowedAdminEmails().has(email.trim().toLowerCase());
}

function serializeCreator(
  row: typeof affiliateCreators.$inferSelect,
  options?: { includeCompCode?: boolean }
): AffiliateCreatorSummary {
  const isVip = row.compCode.startsWith('VIP-');
  return {
    id: row.id,
    userId: row.userId ?? null,
    creatorName: row.creatorName,
    email: row.email,
    referralCode: row.referralCode,
    compCode: options?.includeCompCode === false ? '' : isVip ? row.compCode : '',
    compRedeemed: row.userId !== null || row.compRedeemedAt !== null,
    compRedeemedAt: row.compRedeemedAt instanceof Date ? row.compRedeemedAt.toISOString() : null,
    commissionCents: row.commissionCents,
    refundHoldDays: row.refundHoldDays,
    payoutMethod: row.payoutMethod as AffiliatePayoutMethod,
    payoutDestination: row.payoutDestination,
    stripeConnectAccountId: row.stripeConnectAccountId,
    stripeConnectOnboarded: row.stripeConnectOnboarded,
    stripePromoCodeId: row.stripePromoCodeId,
    status: row.status as AffiliateCreatorStatus,
    isVipCreator: isVip,
    createdAt: row.createdAt instanceof Date ? row.createdAt.toISOString() : String(row.createdAt),
  };
}

function serializeCommission(row: typeof affiliateCommissions.$inferSelect): AffiliateCommissionRecord {
  return {
    id: row.id,
    creatorId: row.creatorId,
    referralCode: row.referralCode,
    provider: row.provider as 'stripe' | 'paypal' | 'revenuecat' | 'paddle',
    grossAmountCents: row.grossAmountCents,
    commissionCents: row.commissionCents,
    currency: row.currency,
    status: row.status as AffiliateCommissionStatus,
    occurredAt: row.occurredAt instanceof Date ? row.occurredAt.toISOString() : String(row.occurredAt),
    holdUntil: row.holdUntil instanceof Date ? row.holdUntil.toISOString() : String(row.holdUntil),
    payoutMonth: row.payoutMonth,
    payoutBatchId: row.payoutBatchId ?? null,
    voidReason: row.voidReason,
  };
}

function serializeBatch(
  row: typeof affiliatePayoutBatches.$inferSelect,
  creator?: typeof affiliateCreators.$inferSelect
): AffiliatePayoutBatchRecord {
  return {
    id: row.id,
    creatorId: row.creatorId,
    ...(creator ? { creatorName: creator.creatorName, referralCode: creator.referralCode, payoutDestination: creator.payoutDestination } : {}),
    payoutMonth: row.payoutMonth,
    totalCents: row.totalCents,
    commissionCount: row.commissionCount,
    method: row.method as AffiliatePayoutMethod,
    status: row.status as AffiliatePayoutBatchStatus,
    externalTransferId: row.externalTransferId,
    notes: row.notes,
    paidAt: row.paidAt instanceof Date ? row.paidAt.toISOString() : null,
    createdAt: row.createdAt instanceof Date ? row.createdAt.toISOString() : String(row.createdAt),
  };
}

export async function promoteMaturedAffiliateCommissions(now = new Date()): Promise<number> {
  const updated = await db
    .update(affiliateCommissions)
    .set({
      status: 'eligible',
      updatedAt: now,
    })
    .where(and(eq(affiliateCommissions.status, 'pending_hold'), lte(affiliateCommissions.holdUntil, now)))
    .returning({ id: affiliateCommissions.id });
  return updated.length;
}

export async function grantAffiliateComplimentaryPro(userId: number, referralCode: string) {
  const now = new Date();
  const [existing] = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.userId, userId));

  // Do not clobber an active paid external subscription (Stripe / PayPal / App Store / Google Play)
  if (
    existing &&
    existing.status === 'active' &&
    (existing.provider === 'paddle' ||
      existing.provider === 'stripe' ||
      existing.provider === 'paypal' ||
      existing.provider === 'apple_app_store' ||
      existing.provider === 'google_play' ||
      existing.provider === 'revenuecat')
  ) {
    return { alreadyPaidExternal: true };
  }

  await db
    .insert(subscriptions)
    .values({
      userId,
      provider: 'affiliate',
      planInterval: 'annual',
      status: 'active',
      currency: 'USD',
      amountCents: 0,
      externalCustomerId: existing?.externalCustomerId || '',
      externalSubscriptionId: `creator_${referralCode}`,
      productId: `kairos_creator_comp_${referralCode}`,
      trialEndsAt: null,
      currentPeriodEnd: null,
      cancelAtPeriodEnd: false,
      lastSyncedAt: now,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: subscriptions.userId,
      set: {
        provider: 'affiliate',
        planInterval: 'annual',
        status: 'active',
        currency: 'USD',
        amountCents: 0,
        externalSubscriptionId: `creator_${referralCode}`,
        productId: `kairos_creator_comp_${referralCode}`,
        trialEndsAt: null,
        currentPeriodEnd: null,
        cancelAtPeriodEnd: false,
        lastSyncedAt: now,
        updatedAt: now,
      },
    });

  await db
    .update(profiles)
    .set({
      planTier: 'pro',
      updatedAt: now,
    })
    .where(eq(profiles.userId, userId));

  return { alreadyPaidExternal: false };
}

export async function redeemCreatorCompCode(params: {
  userId: number;
  userEmail: string;
  emailVerified?: boolean;
  code: string;
}) {
  const normalizedVip = normalizeVipCompCode(params.code);
  const normalizedRef = normalizeAffiliateReferralCode(params.code);

  const [creatorByVip] = await db
    .select()
    .from(affiliateCreators)
    .where(eq(affiliateCreators.compCode, normalizedVip));

  if (!creatorByVip || !creatorByVip.compCode.startsWith('VIP-')) {
    // Check if the user accidentally entered a public referral code instead of a private VIP comp code
    if (normalizedRef) {
      const [publicRef] = await db
        .select({ id: affiliateCreators.id })
        .from(affiliateCreators)
        .where(eq(affiliateCreators.referralCode, normalizedRef));
      if (publicRef) {
        const err = new Error(
          'That is a public referral code for checkout tracking, not a Creator VIP Pro activation code.'
        ) as Error & { status?: number };
        err.status = 400;
        throw err;
      }
    }
    const err = new Error('Affiliate creator code not found.') as Error & { status?: number };
    err.status = 404;
    throw err;
  }

  if (creatorByVip.status !== 'active') {
    const err = new Error('This affiliate creator code has been paused or revoked.') as Error & { status?: number };
    err.status = 403;
    throw err;
  }

  if (creatorByVip.userId === params.userId) {
    await grantAffiliateComplimentaryPro(params.userId, creatorByVip.referralCode);
    return {
      portal: await getAffiliatePortalSummary(params.userId),
      alreadyLinkedToUser: true,
    };
  }

  if (creatorByVip.userId !== null || creatorByVip.compRedeemedAt !== null) {
    const err = new Error('This affiliate creator code has already been redeemed by another account.') as Error & {
      status?: number;
    };
    err.status = 409;
    throw err;
  }

  if (creatorByVip.email) {
    if (params.emailVerified === false) {
      const err = new Error('Please verify your email address before claiming this creator code.') as Error & {
        status?: number;
      };
      err.status = 403;
      throw err;
    }
    if (creatorByVip.email.trim().toLowerCase() !== params.userEmail.trim().toLowerCase()) {
      const err = new Error(
        'This creator activation code is assigned to a different email address.'
      ) as Error & { status?: number };
      err.status = 403;
      throw err;
    }
  }

  const now = new Date();
  const [claimed] = await db
    .update(affiliateCreators)
    .set({
      userId: params.userId,
      compRedeemedAt: now,
      payoutDestination: creatorByVip.payoutDestination || params.userEmail,
      updatedAt: now,
    })
    .where(
      and(
        eq(affiliateCreators.id, creatorByVip.id),
        isNull(affiliateCreators.userId),
        eq(affiliateCreators.status, 'active')
      )
    )
    .returning();

  if (!claimed) {
    const err = new Error('Creator code could not be claimed. It may have just been redeemed.') as Error & {
      status?: number;
    };
    err.status = 409;
    throw err;
  }

  await grantAffiliateComplimentaryPro(params.userId, claimed.referralCode);

  return {
    portal: await getAffiliatePortalSummary(params.userId),
    alreadyLinkedToUser: false,
  };
}

export async function enrollExistingUserAffiliate(params: {
  userId: number;
  userEmail: string;
  displayName?: string | null;
  preferredCode?: string;
  payoutMethod?: AffiliatePayoutMethod;
  payoutDestination?: string;
}) {
  const [existing] = await db
    .select()
    .from(affiliateCreators)
    .where(eq(affiliateCreators.userId, params.userId))
    .limit(1);

  if (existing) {
    return {
      portal: await getAffiliatePortalSummary(params.userId),
      alreadyEnrolled: true,
    };
  }

  const [profile] = await db
    .select({
      fullName: profiles.fullName,
      firstName: profiles.firstName,
      username: profiles.username,
    })
    .from(profiles)
    .where(eq(profiles.userId, params.userId))
    .limit(1);

  const creatorName =
    profile?.fullName?.trim() ||
    profile?.firstName?.trim() ||
    params.displayName?.trim() ||
    params.userEmail.split('@')[0] ||
    'Kairos Partner';

  const normalizedCustom = normalizeAffiliateReferralCode(params.preferredCode);
  let chosenCode = '';

  if (params.preferredCode && params.preferredCode.trim().length > 0) {
    if (normalizedCustom.length < 4 || normalizedCustom.length > 24) {
      const err = new Error('Referral code must be 4 to 24 alphanumeric characters.') as Error & { status?: number };
      err.status = 400;
      throw err;
    }
    const [conflict] = await db
      .select({ id: affiliateCreators.id })
      .from(affiliateCreators)
      .where(eq(affiliateCreators.referralCode, normalizedCustom))
      .limit(1);
    if (conflict) {
      const err = new Error(
        `Referral code "${normalizedCustom}" is already taken. Try another code or leave blank to auto-generate.`
      ) as Error & { status?: number };
      err.status = 409;
      throw err;
    }
    chosenCode = normalizedCustom;
  } else {
    const seed = profile?.username?.trim() || creatorName || params.userEmail.split('@')[0] || 'KAIROS';
    for (let attempt = 0; attempt < 6; attempt++) {
      const candidate = generateReferralCodeFromName(seed);
      const [conflict] = await db
        .select({ id: affiliateCreators.id })
        .from(affiliateCreators)
        .where(eq(affiliateCreators.referralCode, candidate))
        .limit(1);
      if (!conflict) {
        chosenCode = candidate;
        break;
      }
    }
    if (!chosenCode) {
      chosenCode = `PARTNER${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    }
  }

  // Self-enrolled partners get a non-redeemable SELF-* internal token so they earn $10/annual conversion
  // without bypassing VIP Creator Pro invitations.
  const selfToken = `SELF-${crypto.randomBytes(6).toString('hex').toUpperCase()}`;

  try {
    await db.insert(affiliateCreators).values({
      userId: params.userId,
      creatorName: creatorName.slice(0, 100),
      email: params.userEmail.trim().toLowerCase(),
      referralCode: chosenCode,
      compCode: selfToken,
      compRedeemedAt: null,
      commissionCents: DEFAULT_AFFILIATE_ANNUAL_COMMISSION_CENTS,
      refundHoldDays: DEFAULT_AFFILIATE_REFUND_HOLD_DAYS,
      payoutMethod: params.payoutMethod || 'paypal',
      payoutDestination: (params.payoutDestination || params.userEmail || '').trim(),
      status: 'active',
    });
  } catch (err: any) {
    // Handle concurrent request race gracefully
    const [recheck] = await db
      .select()
      .from(affiliateCreators)
      .where(eq(affiliateCreators.userId, params.userId))
      .limit(1);
    if (recheck) {
      return {
        portal: await getAffiliatePortalSummary(params.userId),
        alreadyEnrolled: true,
      };
    }
    if (String(err?.code) === '23505') {
      const conflictErr = new Error(
        `Referral code "${chosenCode}" was just claimed. Please submit again.`
      ) as Error & { status?: number };
      conflictErr.status = 409;
      throw conflictErr;
    }
    throw err;
  }

  return {
    portal: await getAffiliatePortalSummary(params.userId),
    alreadyEnrolled: false,
  };
}

export async function getAffiliatePortalSummary(userId: number): Promise<AffiliatePortalResponse> {
  await promoteMaturedAffiliateCommissions();
  const stripeConnectAvailable = Boolean((process.env.STRIPE_SECRET_KEY || '').trim());

  const [creator] = await db
    .select()
    .from(affiliateCreators)
    .where(eq(affiliateCreators.userId, userId));

  if (!creator) {
    return {
      creator: null,
      stats: {
        totalReferrals: 0,
        uniquePayingUsers: 0,
        otherPaidSignups: 0,
        grossRevenueCents: 0,
        annualConversions: 0,
        pendingHoldCount: 0,
        pendingHoldCents: 0,
        eligibleCount: 0,
        eligibleCents: 0,
        paidCents: 0,
        voidedRefundCount: 0,
      },
      monthlyBreakdown: [],
      commissions: [],
      payouts: [],
      stripeConnectAvailable,
    };
  }

  const [attrRows, commissionRows, batchRows] = await Promise.all([
    db
      .select({
        id: referralAttributions.id,
        userId: referralAttributions.userId,
        convertedToPaidAt: referralAttributions.convertedToPaidAt,
      })
      .from(referralAttributions)
      .where(eq(referralAttributions.creatorCode, creator.referralCode)),
    db
      .select()
      .from(affiliateCommissions)
      .where(eq(affiliateCommissions.creatorId, creator.id))
      .orderBy(desc(affiliateCommissions.occurredAt)),
    db
      .select()
      .from(affiliatePayoutBatches)
      .where(eq(affiliatePayoutBatches.creatorId, creator.id))
      .orderBy(desc(affiliatePayoutBatches.payoutMonth), desc(affiliatePayoutBatches.id)),
  ]);

  let pendingHoldCount = 0;
  let pendingHoldCents = 0;
  let eligibleCount = 0;
  let eligibleCents = 0;
  let paidCents = 0;
  let voidedRefundCount = 0;
  let annualConversions = 0;
  let grossRevenueCents = 0;
  const payingUserKeys = new Set<string>();

  for (const c of commissionRows) {
    if (c.status === 'voided_refunded') {
      voidedRefundCount += 1;
      continue;
    }
    annualConversions += 1;
    grossRevenueCents += Math.max(0, c.grossAmountCents);
    payingUserKeys.add(c.referredUserId ? `u:${c.referredUserId}` : `tx:${c.id}`);
    if (c.status === 'pending_hold') {
      pendingHoldCount += 1;
      pendingHoldCents += c.commissionCents;
    } else if (c.status === 'eligible') {
      eligibleCount += 1;
      eligibleCents += c.commissionCents;
    } else if (c.status === 'paid') {
      paidCents += c.commissionCents;
    }
  }

  const nonSelfAttr = attrRows.filter((a) => a.userId !== userId);
  const allConvertedSignups = nonSelfAttr.filter((a) => a.convertedToPaidAt !== null).length;
  const uniquePayingUsers = payingUserKeys.size;
  const otherPaidSignups = Math.max(0, allConvertedSignups - uniquePayingUsers);

  const monthlyBreakdown = buildAffiliateMonthlyBreakdown(commissionRows, batchRows);

  return {
    creator: serializeCreator(creator, { includeCompCode: false }),
    stats: {
      totalReferrals: nonSelfAttr.length,
      uniquePayingUsers,
      otherPaidSignups,
      grossRevenueCents,
      annualConversions,
      pendingHoldCount,
      pendingHoldCents,
      eligibleCount,
      eligibleCents,
      paidCents,
      voidedRefundCount,
    },
    monthlyBreakdown,
    commissions: commissionRows.slice(0, 100).map(serializeCommission),
    payouts: batchRows.map((b) => serializeBatch(b, creator)),
    stripeConnectAvailable,
  };
}

export async function updateCreatorPayoutPreference(params: {
  userId: number;
  payoutMethod: AffiliatePayoutMethod;
  payoutDestination: string;
}) {
  const [creator] = await db
    .select()
    .from(affiliateCreators)
    .where(eq(affiliateCreators.userId, params.userId));
  if (!creator) {
    const err = new Error('Affiliate creator profile not found for this account.') as Error & { status?: number };
    err.status = 404;
    throw err;
  }

  const trimmedDest = params.payoutDestination.trim();
  if (params.payoutMethod === 'paypal' && (!trimmedDest || !trimmedDest.includes('@'))) {
    const err = new Error('Please enter a valid PayPal email address.') as Error & { status?: number };
    err.status = 400;
    throw err;
  }
  if (params.payoutMethod === 'manual' && trimmedDest.length < 3) {
    const err = new Error('Please enter your Wise, bank transfer, or payment handle.') as Error & {
      status?: number;
    };
    err.status = 400;
    throw err;
  }

  await db
    .update(affiliateCreators)
    .set({
      payoutMethod: params.payoutMethod,
      payoutDestination: trimmedDest,
      updatedAt: new Date(),
    })
    .where(eq(affiliateCreators.id, creator.id));

  return getAffiliatePortalSummary(params.userId);
}

export async function createStripeConnectOnboardingUrl(params: { userId: number; email: string; origin: string }) {
  const stripe = getStripeClient();
  if (!stripe) {
    const err = new Error('Stripe is not configured on this server.') as Error & { status?: number };
    err.status = 503;
    throw err;
  }

  const [creator] = await db
    .select()
    .from(affiliateCreators)
    .where(eq(affiliateCreators.userId, params.userId));
  if (!creator) {
    const err = new Error('Redeem an affiliate creator code first.') as Error & { status?: number };
    err.status = 404;
    throw err;
  }

  let accountId = creator.stripeConnectAccountId;
  if (!accountId) {
    const account = await stripe.accounts.create({
      type: 'express',
      email: params.email || creator.email || undefined,
      capabilities: {
        transfers: { requested: true },
      },
      metadata: {
        creatorId: String(creator.id),
        referralCode: creator.referralCode,
      },
    });
    accountId = account.id;
    await db
      .update(affiliateCreators)
      .set({
        stripeConnectAccountId: accountId,
        payoutMethod: 'stripe_connect',
        updatedAt: new Date(),
      })
      .where(eq(affiliateCreators.id, creator.id));
  }

  const cleanOrigin = params.origin.replace(/\/$/, '');
  const accountLink = await stripe.accountLinks.create({
    account: accountId,
    refresh_url: `${cleanOrigin}/?affiliate_connect=refresh`,
    return_url: `${cleanOrigin}/?affiliate_connect=return`,
    type: 'account_onboarding',
  });

  return { url: accountLink.url, accountId };
}

export async function verifyCreatorStripeConnectStatus(userId: number) {
  const stripe = getStripeClient();
  const [creator] = await db
    .select()
    .from(affiliateCreators)
    .where(eq(affiliateCreators.userId, userId));

  if (!creator || !creator.stripeConnectAccountId || !stripe) {
    return getAffiliatePortalSummary(userId);
  }

  const account = await stripe.accounts.retrieve(creator.stripeConnectAccountId);
  const onboarded = Boolean(account.payouts_enabled || account.details_submitted);

  await db
    .update(affiliateCreators)
    .set({
      stripeConnectOnboarded: onboarded,
      payoutMethod: onboarded ? 'stripe_connect' : creator.payoutMethod,
      updatedAt: new Date(),
    })
    .where(eq(affiliateCreators.id, creator.id));

  return getAffiliatePortalSummary(userId);
}

export async function recordAffiliateAnnualPurchase(params: {
  referredUserId: number;
  provider: 'stripe' | 'paypal' | 'revenuecat' | 'paddle';
  sourceTransactionId: string;
  externalSubscriptionId?: string;
  planInterval: string | null | undefined;
  grossAmountCents: number;
  currency?: string;
  subscriptionStatus?: string | null;
  occurredAt?: Date;
  explicitReferralCode?: string | null;
}) {
  try {
    if (
      !params.sourceTransactionId ||
      !isQualifyingAnnualPurchase({
        planInterval: params.planInterval,
        amountPaidCents: params.grossAmountCents,
        subscriptionStatus: params.subscriptionStatus,
      })
    ) {
      return null;
    }

    const [attrRows, profileRows] = await Promise.all([
      db
        .select()
        .from(referralAttributions)
        .where(eq(referralAttributions.userId, params.referredUserId))
        .limit(1),
      db
        .select({ referredBy: profiles.referredBy, promoCode: profiles.promoCode })
        .from(profiles)
        .where(eq(profiles.userId, params.referredUserId))
        .limit(1),
    ]);

    const rawCode =
      attrRows[0]?.creatorCode ||
      attrRows[0]?.promoCode ||
      profileRows[0]?.referredBy ||
      profileRows[0]?.promoCode ||
      params.explicitReferralCode ||
      '';

    const code = normalizeAffiliateReferralCode(rawCode);
    if (!code) return null;

    const [creator] = await db
      .select()
      .from(affiliateCreators)
      .where(and(eq(affiliateCreators.referralCode, code), eq(affiliateCreators.status, 'active')))
      .limit(1);

    if (!creator) return null;

    // Prevent self-referral fraud
    if (creator.userId !== null && creator.userId === params.referredUserId) {
      return null;
    }

    const occurredAt = params.occurredAt ?? new Date();
    const { holdUntil, payoutMonth } = computeHoldUntilAndPayoutMonth(occurredAt, creator.refundHoldDays);

    const [inserted] = await db
      .insert(affiliateCommissions)
      .values({
        creatorId: creator.id,
        referralCode: creator.referralCode,
        referredUserId: params.referredUserId,
        provider: params.provider,
        sourceTransactionId: params.sourceTransactionId,
        externalSubscriptionId: params.externalSubscriptionId || '',
        grossAmountCents: params.grossAmountCents,
        commissionCents: creator.commissionCents || DEFAULT_AFFILIATE_ANNUAL_COMMISSION_CENTS,
        currency: (params.currency || 'USD').toUpperCase(),
        status: holdUntil.getTime() <= Date.now() ? 'eligible' : 'pending_hold',
        occurredAt,
        holdUntil,
        payoutMonth,
      })
      .onConflictDoNothing({ target: affiliateCommissions.sourceTransactionId })
      .returning();

    return inserted ?? null;
  } catch (error) {
    console.error('Failed to record affiliate annual purchase commission:', error);
    return null;
  }
}

export async function voidAffiliateCommissionForRefund(params: {
  sourceTransactionId?: string | null;
  externalSubscriptionId?: string | null;
  reason: string;
}) {
  try {
    const now = new Date();
    const conditions = [];
    if (params.sourceTransactionId) {
      conditions.push(eq(affiliateCommissions.sourceTransactionId, params.sourceTransactionId));
    }
    if (params.externalSubscriptionId) {
      conditions.push(eq(affiliateCommissions.externalSubscriptionId, params.externalSubscriptionId));
    }
    if (conditions.length === 0) return 0;

    const candidates = await db
      .select()
      .from(affiliateCommissions)
      .where(conditions.length === 1 ? conditions[0] : or(...conditions))
      .orderBy(desc(affiliateCommissions.occurredAt));

    let voidedCount = 0;
    for (const row of candidates) {
      if (row.status === 'voided_refunded') continue;
      if (row.status === 'pending_hold' || row.status === 'eligible') {
        const updatedRows = await db
          .update(affiliateCommissions)
          .set({
            status: 'voided_refunded',
            payoutBatchId: null,
            voidReason: params.reason.slice(0, 240),
            updatedAt: now,
          })
          .where(
            and(
              eq(affiliateCommissions.id, row.id),
              inArray(affiliateCommissions.status, ['pending_hold', 'eligible'])
            )
          )
          .returning({ id: affiliateCommissions.id });
        if (updatedRows.length > 0) {
          voidedCount += 1;
        }
      } else if (row.status === 'paid') {
        await db
          .update(affiliateCommissions)
          .set({
            voidReason: `POST_PAYOUT_REFUND: ${params.reason}`.slice(0, 240),
            updatedAt: now,
          })
          .where(and(eq(affiliateCommissions.id, row.id), eq(affiliateCommissions.status, 'paid')));
      }
      // If matching by subscription ID without a specific invoice transaction ID, void only the most recent annual charge
      if (!params.sourceTransactionId) break;
    }

    return voidedCount;
  } catch (error) {
    console.error('Failed to void affiliate commission on refund:', error);
    return 0;
  }
}

export async function listAdminAffiliatesWorkspace(): Promise<AdminAffiliatesResponse> {
  await promoteMaturedAffiliateCommissions();
  const currentMonthKey = getUtcMonthKey(new Date());
  const pp = getPayPalPayoutConfig();

  const [creatorRows, commissionRows, batchRows, attrRows] = await Promise.all([
    db.select().from(affiliateCreators).orderBy(desc(affiliateCreators.createdAt)),
    db.select().from(affiliateCommissions).orderBy(desc(affiliateCommissions.occurredAt)).limit(250),
    db
      .select()
      .from(affiliatePayoutBatches)
      .orderBy(desc(affiliatePayoutBatches.payoutMonth), desc(affiliatePayoutBatches.id))
      .limit(100),
    db
      .select({ creatorCode: referralAttributions.creatorCode, userId: referralAttributions.userId })
      .from(referralAttributions),
  ]);

  const referredIds = Array.from(
    new Set(commissionRows.map((c) => c.referredUserId).filter((id): id is number => typeof id === 'number'))
  );

  const [buyerUserRows, buyerProfileRows] = referredIds.length
    ? await Promise.all([
        db
          .select({ id: users.id, email: users.email, displayName: users.displayName })
          .from(users)
          .where(inArray(users.id, referredIds)),
        db
          .select({ userId: profiles.userId, fullName: profiles.fullName })
          .from(profiles)
          .where(inArray(profiles.userId, referredIds)),
      ])
    : [[], []];

  const buyerUserMap = new Map(buyerUserRows.map((u) => [u.id, u]));
  const buyerProfileMap = new Map(buyerProfileRows.map((p) => [p.userId, p.fullName]));

  const creatorById = new Map(creatorRows.map((c) => [c.id, c]));
  const refCountByCode = new Map<string, number>();
  for (const attr of attrRows) {
    const code = normalizeAffiliateReferralCode(attr.creatorCode);
    if (!code) continue;
    refCountByCode.set(code, (refCountByCode.get(code) ?? 0) + 1);
  }

  const statsByCreator = new Map<
    number,
    {
      payingUserKeys: Set<string>;
      grossRevenueCents: number;
      annualConversions: number;
      pendingHoldCents: number;
      eligibleCents: number;
      paidCents: number;
      voidedRefundCount: number;
    }
  >();

  let totalPendingHoldCents = 0;
  let totalEligibleCents = 0;
  let totalPaidCents = 0;
  let totalVoidedCount = 0;
  let totalGrossRevenueCents = 0;
  const globalPayingUsers = new Set<string>();

  for (const c of commissionRows) {
    const st = statsByCreator.get(c.creatorId) ?? {
      payingUserKeys: new Set<string>(),
      grossRevenueCents: 0,
      annualConversions: 0,
      pendingHoldCents: 0,
      eligibleCents: 0,
      paidCents: 0,
      voidedRefundCount: 0,
    };
    if (c.status === 'voided_refunded') {
      st.voidedRefundCount += 1;
      totalVoidedCount += 1;
    } else {
      st.annualConversions += 1;
      st.grossRevenueCents += Math.max(0, c.grossAmountCents);
      totalGrossRevenueCents += Math.max(0, c.grossAmountCents);
      const payerKey = c.referredUserId ? `u:${c.referredUserId}` : `tx:${c.id}`;
      st.payingUserKeys.add(payerKey);
      globalPayingUsers.add(payerKey);

      if (c.status === 'pending_hold') {
        st.pendingHoldCents += c.commissionCents;
        totalPendingHoldCents += c.commissionCents;
      } else if (c.status === 'eligible') {
        st.eligibleCents += c.commissionCents;
        totalEligibleCents += c.commissionCents;
      } else if (c.status === 'paid') {
        st.paidCents += c.commissionCents;
        totalPaidCents += c.commissionCents;
      }
    }
    statsByCreator.set(c.creatorId, st);
  }

  const creators: AdminAffiliateCreatorRow[] = creatorRows.map((row) => {
    const st = statsByCreator.get(row.id) ?? {
      payingUserKeys: new Set<string>(),
      grossRevenueCents: 0,
      annualConversions: 0,
      pendingHoldCents: 0,
      eligibleCents: 0,
      paidCents: 0,
      voidedRefundCount: 0,
    };
    return {
      ...serializeCreator(row),
      totalReferrals: refCountByCode.get(row.referralCode) ?? 0,
      payingUsersCount: st.payingUserKeys.size,
      grossRevenueCents: st.grossRevenueCents,
      annualConversions: st.annualConversions,
      pendingHoldCents: st.pendingHoldCents,
      eligibleCents: st.eligibleCents,
      paidCents: st.paidCents,
      voidedRefundCount: st.voidedRefundCount,
    };
  });

  const recentCommissions: AdminAffiliateCommissionRow[] = commissionRows.slice(0, 100).map((c) => {
    const creator = creatorById.get(c.creatorId);
    const buyer = c.referredUserId ? buyerUserMap.get(c.referredUserId) : undefined;
    const profileName = c.referredUserId ? buyerProfileMap.get(c.referredUserId) : undefined;
    return {
      ...serializeCommission(c),
      creatorName: creator?.creatorName || `Partner #${c.creatorId}`,
      referredUserId: c.referredUserId ?? null,
      referredUserName: (profileName || buyer?.displayName || '').trim(),
      referredUserEmail: buyer?.email || '',
    };
  });

  return {
    currentMonthKey,
    summary: {
      activeCreators: creatorRows.filter((c) => c.status === 'active').length,
      redeemedCreators: creatorRows.filter((c) => c.userId !== null || c.compRedeemedAt !== null).length,
      totalReferrals: attrRows.length,
      uniquePayingUsers: globalPayingUsers.size,
      grossRevenueCents: totalGrossRevenueCents,
      pendingHoldCents: totalPendingHoldCents,
      eligibleForPayoutCents: totalEligibleCents,
      paidTotalCents: totalPaidCents,
      voidedRefundCount: totalVoidedCount,
    },
    creators,
    recentCommissions,
    payoutBatches: batchRows.map((b) => serializeBatch(b, creatorById.get(b.creatorId))),
    stripeConnectReady: Boolean((process.env.STRIPE_SECRET_KEY || '').trim()),
    paypalPayoutsReady: pp.configured,
    paypalMode: pp.mode,
    cronSecretConfigured: Boolean((process.env.AFFILIATE_CRON_SECRET || '').trim()),
  };
}

export async function createAffiliateCreatorRecord(input: {
  creatorName: string;
  email?: string;
  referralCode?: string;
  commissionCents?: number;
  refundHoldDays?: number;
  payoutMethod?: AffiliatePayoutMethod;
  payoutDestination?: string;
  createStripePromo?: boolean;
  stripeDiscountPercent?: number;
}) {
  const referralCode =
    normalizeAffiliateReferralCode(input.referralCode) || generateReferralCodeFromName(input.creatorName);
  const compCode = generateVipCompCode(referralCode);

  const [existing] = await db
    .select({ id: affiliateCreators.id })
    .from(affiliateCreators)
    .where(eq(affiliateCreators.referralCode, referralCode));
  if (existing) {
    const err = new Error(`Referral code "${referralCode}" is already assigned to another creator.`) as Error & {
      status?: number;
    };
    err.status = 409;
    throw err;
  }

  let stripePromoCodeId = '';
  const stripe = getStripeClient();
  if (input.createStripePromo && stripe) {
    try {
      const coupon = await stripe.coupons.create({
        percent_off: input.stripeDiscountPercent ?? 10,
        duration: 'once',
        name: `Creator ${referralCode}`,
      });
      const promo = await stripe.promotionCodes.create({
        promotion: { type: 'coupon', coupon: coupon.id },
        code: referralCode,
        metadata: {
          creatorName: input.creatorName,
          referralCode,
        },
      });
      stripePromoCodeId = promo.id;
    } catch (stripeErr) {
      console.warn('Stripe Promotion Code sync skipped/failed:', stripeErr);
    }
  }

  const [created] = await db
    .insert(affiliateCreators)
    .values({
      creatorName: input.creatorName.trim(),
      email: (input.email || '').trim().toLowerCase(),
      referralCode,
      compCode,
      commissionCents: input.commissionCents ?? DEFAULT_AFFILIATE_ANNUAL_COMMISSION_CENTS,
      refundHoldDays: input.refundHoldDays ?? DEFAULT_AFFILIATE_REFUND_HOLD_DAYS,
      payoutMethod: input.payoutMethod ?? 'paypal',
      payoutDestination: (input.payoutDestination || input.email || '').trim(),
      stripePromoCodeId,
      status: 'active',
    })
    .returning();

  if (!created) {
    throw new Error('Failed to create affiliate creator record.');
  }
  return serializeCreator(created);
}

export async function updateAffiliateCreatorRecord(
  creatorId: number,
  patch: {
    status?: AffiliateCreatorStatus;
    payoutMethod?: AffiliatePayoutMethod;
    payoutDestination?: string;
    refundHoldDays?: number;
    commissionCents?: number;
  }
) {
  const [existing] = await db
    .select()
    .from(affiliateCreators)
    .where(eq(affiliateCreators.id, creatorId));
  if (!existing) {
    const err = new Error('Affiliate creator not found.') as Error & { status?: number };
    err.status = 404;
    throw err;
  }

  const now = new Date();
  const [updated] = await db
    .update(affiliateCreators)
    .set({
      ...(patch.status !== undefined ? { status: patch.status } : {}),
      ...(patch.payoutMethod !== undefined ? { payoutMethod: patch.payoutMethod } : {}),
      ...(patch.payoutDestination !== undefined ? { payoutDestination: patch.payoutDestination.trim() } : {}),
      ...(patch.refundHoldDays !== undefined ? { refundHoldDays: patch.refundHoldDays } : {}),
      ...(patch.commissionCents !== undefined ? { commissionCents: patch.commissionCents } : {}),
      updatedAt: now,
    })
    .where(eq(affiliateCreators.id, creatorId))
    .returning();

  // Revoke complimentary Pro subscription if creator was revoked and currently using 'affiliate' tier
  if (patch.status === 'revoked' && existing.userId) {
    const [sub] = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.userId, existing.userId));
    if (sub && sub.provider === 'affiliate') {
      await db
        .update(subscriptions)
        .set({
          status: 'canceled',
          planInterval: 'free',
          updatedAt: now,
        })
        .where(eq(subscriptions.userId, existing.userId));
      await db
        .update(profiles)
        .set({
          planTier: 'free',
          updatedAt: now,
        })
        .where(eq(profiles.userId, existing.userId));
    }
  }

  return serializeCreator(updated ?? existing);
}

export async function releaseAffiliateCommissionHold(commissionId: number) {
  const [row] = await db
    .select()
    .from(affiliateCommissions)
    .where(eq(affiliateCommissions.id, commissionId))
    .limit(1);
  if (!row) {
    const err = new Error('Commission record not found.') as Error & { status?: number };
    err.status = 404;
    throw err;
  }
  if (row.status !== 'pending_hold') {
    return serializeCommission(row);
  }
  const now = new Date();
  const [updated] = await db
    .update(affiliateCommissions)
    .set({
      status: 'eligible',
      holdUntil: now,
      payoutMonth: getUtcMonthKey(now),
      updatedAt: now,
    })
    .where(eq(affiliateCommissions.id, row.id))
    .returning();
  return serializeCommission(updated ?? row);
}

export async function runMonthlyAffiliatePayouts(params?: {
  monthKey?: string;
  creatorId?: number;
  includeHeld?: boolean;
}) {
  const now = new Date();
  const payoutMonth = params?.monthKey || getUtcMonthKey(now);

  if (params?.includeHeld) {
    await db
      .update(affiliateCommissions)
      .set({
        status: 'eligible',
        holdUntil: now,
        payoutMonth,
        updatedAt: now,
      })
      .where(
        and(
          eq(affiliateCommissions.status, 'pending_hold'),
          isNull(affiliateCommissions.payoutBatchId),
          ...(params.creatorId ? [eq(affiliateCommissions.creatorId, params.creatorId)] : [])
        )
      );
  } else {
    await promoteMaturedAffiliateCommissions(now);
  }

  const stripe = getStripeClient();

  const [eligibleRows, creatorRows] = await Promise.all([
    db
      .select()
      .from(affiliateCommissions)
      .where(and(eq(affiliateCommissions.status, 'eligible'), isNull(affiliateCommissions.payoutBatchId))),
    db.select().from(affiliateCreators).where(eq(affiliateCreators.status, 'active')),
  ]);

  const activeCreatorMap = new Map(creatorRows.map((c) => [c.id, c]));
  const buckets = buildMonthlyPayoutBuckets({
    commissions: eligibleRows.filter((e) => activeCreatorMap.has(e.creatorId)),
    now,
    maxPayoutMonth: payoutMonth,
    filterCreatorId: params?.creatorId,
  });

  const createdBatches: AffiliatePayoutBatchRecord[] = [];

  for (const bucket of buckets) {
    const creator = activeCreatorMap.get(bucket.creatorId);
    if (!creator) continue;

    const [batch] = await db
      .insert(affiliatePayoutBatches)
      .values({
        creatorId: creator.id,
        payoutMonth,
        totalCents: bucket.totalCents,
        commissionCount: bucket.commissionCount,
        method: creator.payoutMethod,
        status: 'ready',
        notes: `${bucket.commissionCount} non-refunded annual purchases`,
      })
      .returning();

    if (!batch) continue;

    await db
      .update(affiliateCommissions)
      .set({
        payoutBatchId: batch.id,
        updatedAt: now,
      })
      .where(inArray(affiliateCommissions.id, bucket.commissionIds));

    if (
      creator.payoutMethod === 'stripe_connect' &&
      creator.stripeConnectAccountId &&
      creator.stripeConnectOnboarded &&
      stripe
    ) {
      try {
        const transfer = await stripe.transfers.create({
          amount: bucket.totalCents,
          currency: 'usd',
          destination: creator.stripeConnectAccountId,
          description: `Kairos Affiliate Monthly Payout (${payoutMonth}) - ${creator.referralCode}`,
          metadata: {
            payoutBatchId: String(batch.id),
            creatorId: String(creator.id),
            referralCode: creator.referralCode,
            payoutMonth,
          },
        });

        const [paidBatch] = await db
          .update(affiliatePayoutBatches)
          .set({
            status: 'paid',
            externalTransferId: transfer.id,
            paidAt: now,
            updatedAt: now,
          })
          .where(eq(affiliatePayoutBatches.id, batch.id))
          .returning();

        await db
          .update(affiliateCommissions)
          .set({
            status: 'paid',
            updatedAt: now,
          })
          .where(eq(affiliateCommissions.payoutBatchId, batch.id));

        createdBatches.push(serializeBatch(paidBatch ?? batch, creator));
      } catch (transferErr: any) {
        const errMsg = transferErr?.message || 'Stripe Connect transfer failed';
        const [failedBatch] = await db
          .update(affiliatePayoutBatches)
          .set({
            status: 'failed',
            notes: errMsg.slice(0, 280),
            updatedAt: now,
          })
          .where(eq(affiliatePayoutBatches.id, batch.id))
          .returning();

        // Release commissions back into eligible pool so admin can retry cleanly
        await db
          .update(affiliateCommissions)
          .set({
            payoutBatchId: null,
            updatedAt: now,
          })
          .where(eq(affiliateCommissions.payoutBatchId, batch.id));

        createdBatches.push(serializeBatch(failedBatch ?? batch, creator));
      }
    } else if (
      creator.payoutMethod === 'paypal' &&
      getPayPalPayoutConfig().configured &&
      (creator.payoutDestination || creator.email || '').includes('@')
    ) {
      try {
        const paidViaPayPal = await sendAffiliateBatchViaPayPal(batch.id);
        createdBatches.push(paidViaPayPal);
      } catch {
        // PayPal API failure leaves batch in 'ready' status with error note so owner can send manually or retry
        const [refreshedBatch] = await db
          .select()
          .from(affiliatePayoutBatches)
          .where(eq(affiliatePayoutBatches.id, batch.id))
          .limit(1);
        createdBatches.push(serializeBatch(refreshedBatch ?? batch, creator));
      }
    } else {
      createdBatches.push(serializeBatch(batch, creator));
    }
  }

  return {
    payoutMonth,
    batchesCreated: createdBatches.length,
    batches: createdBatches,
  };
}

export async function sendAffiliateBatchViaPayPal(batchId: number) {
  const [batch] = await db
    .select()
    .from(affiliatePayoutBatches)
    .where(eq(affiliatePayoutBatches.id, batchId))
    .limit(1);
  if (!batch) {
    const err = new Error('Payout batch not found.') as Error & { status?: number };
    err.status = 404;
    throw err;
  }
  if (batch.status === 'paid') {
    const err = new Error('This payout batch is already marked as paid.') as Error & { status?: number };
    err.status = 409;
    throw err;
  }

  const [creator] = await db
    .select()
    .from(affiliateCreators)
    .where(eq(affiliateCreators.id, batch.creatorId))
    .limit(1);
  const recipientEmail = (creator?.payoutDestination || creator?.email || '').trim();
  if (!recipientEmail || !recipientEmail.includes('@')) {
    const err = new Error(
      'Affiliate partner does not have a valid PayPal payout email saved. Update their payout email first.'
    ) as Error & { status?: number };
    err.status = 400;
    throw err;
  }

  const { token, baseUrl } = await fetchPayPalPayoutAccessToken();
  const amountUsd = (batch.totalCents / 100).toFixed(2);
  const senderBatchId = `kairos_aff_${batch.id}_${Date.now()}`;

  const res = await fetch(`${baseUrl}/v1/payments/payouts`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      sender_batch_header: {
        sender_batch_id: senderBatchId,
        email_subject: `Kairos Performance Affiliate Payout (${batch.payoutMonth})`,
        email_message: `Thank you for sharing Kairos Performance! Here is your $${amountUsd} USD payout for ${batch.commissionCount} annual conversion(s).`,
      },
      items: [
        {
          recipient_type: 'EMAIL',
          amount: {
            value: amountUsd,
            currency: 'USD',
          },
          note: `Kairos affiliate payout ${batch.payoutMonth} (${creator?.referralCode || ''})`,
          sender_item_id: `batch_${batch.id}`,
          receiver: recipientEmail,
        },
      ],
    }),
  });

  const payload = (await res.json().catch(() => ({}))) as {
    batch_header?: { payout_batch_id?: string; batch_status?: string };
    message?: string;
    name?: string;
  };

  if (!res.ok) {
    const reason =
      payload.message ||
      payload.name ||
      'PayPal Payouts API rejected this transfer. Ensure Payouts API is enabled in your PayPal Developer App or pay manually on PayPal.com and click Confirm Paid.';
    await db
      .update(affiliatePayoutBatches)
      .set({
        notes: `PayPal API: ${reason}`.slice(0, 280),
        updatedAt: new Date(),
      })
      .where(eq(affiliatePayoutBatches.id, batch.id));
    const err = new Error(reason) as Error & { status?: number };
    err.status = 400;
    throw err;
  }

  const transferId = payload.batch_header?.payout_batch_id || senderBatchId;
  const now = new Date();
  const [paidBatch] = await db
    .update(affiliatePayoutBatches)
    .set({
      method: 'paypal',
      status: 'paid',
      externalTransferId: transferId,
      notes: `Sent via PayPal Payouts to ${recipientEmail}`.slice(0, 280),
      paidAt: now,
      updatedAt: now,
    })
    .where(eq(affiliatePayoutBatches.id, batch.id))
    .returning();

  await db
    .update(affiliateCommissions)
    .set({
      status: 'paid',
      updatedAt: now,
    })
    .where(and(eq(affiliateCommissions.payoutBatchId, batch.id), eq(affiliateCommissions.status, 'eligible')));

  return serializeBatch(paidBatch ?? batch, creator);
}

export async function sendAffiliateBatchViaStripeConnect(batchId: number) {
  const stripe = getStripeClient();
  if (!stripe) {
    const err = new Error('Stripe is not configured on this server.') as Error & { status?: number };
    err.status = 503;
    throw err;
  }

  const [batch] = await db
    .select()
    .from(affiliatePayoutBatches)
    .where(eq(affiliatePayoutBatches.id, batchId))
    .limit(1);
  if (!batch) {
    const err = new Error('Payout batch not found.') as Error & { status?: number };
    err.status = 404;
    throw err;
  }
  if (batch.status === 'paid') {
    const err = new Error('This payout batch is already marked as paid.') as Error & { status?: number };
    err.status = 409;
    throw err;
  }

  const [creator] = await db
    .select()
    .from(affiliateCreators)
    .where(eq(affiliateCreators.id, batch.creatorId))
    .limit(1);
  if (!creator || !creator.stripeConnectAccountId || !creator.stripeConnectOnboarded) {
    const err = new Error('Partner has not completed Stripe Connect Express onboarding yet.') as Error & {
      status?: number;
    };
    err.status = 400;
    throw err;
  }

  const now = new Date();
  const transfer = await stripe.transfers.create({
    amount: batch.totalCents,
    currency: 'usd',
    destination: creator.stripeConnectAccountId,
    description: `Kairos Affiliate Monthly Payout (${batch.payoutMonth}) - ${creator.referralCode}`,
    metadata: {
      payoutBatchId: String(batch.id),
      creatorId: String(creator.id),
      referralCode: creator.referralCode,
      payoutMonth: batch.payoutMonth,
    },
  });

  const [paidBatch] = await db
    .update(affiliatePayoutBatches)
    .set({
      method: 'stripe_connect',
      status: 'paid',
      externalTransferId: transfer.id,
      paidAt: now,
      updatedAt: now,
    })
    .where(eq(affiliatePayoutBatches.id, batch.id))
    .returning();

  await db
    .update(affiliateCommissions)
    .set({
      status: 'paid',
      updatedAt: now,
    })
    .where(and(eq(affiliateCommissions.payoutBatchId, batch.id), eq(affiliateCommissions.status, 'eligible')));

  return serializeBatch(paidBatch ?? batch, creator);
}

export async function markAffiliatePayoutBatchPaid(params: {
  batchId: number;
  externalTransferId?: string;
  notes?: string;
}) {
  const [batch] = await db
    .select()
    .from(affiliatePayoutBatches)
    .where(eq(affiliatePayoutBatches.id, params.batchId));
  if (!batch) {
    const err = new Error('Payout batch not found.') as Error & { status?: number };
    err.status = 404;
    throw err;
  }

  const now = new Date();
  const [updated] = await db
    .update(affiliatePayoutBatches)
    .set({
      status: 'paid',
      ...(params.externalTransferId ? { externalTransferId: params.externalTransferId.trim() } : {}),
      ...(params.notes ? { notes: params.notes.trim() } : {}),
      paidAt: now,
      updatedAt: now,
    })
    .where(eq(affiliatePayoutBatches.id, batch.id))
    .returning();

  await db
    .update(affiliateCommissions)
    .set({
      status: 'paid',
      updatedAt: now,
    })
    .where(and(eq(affiliateCommissions.payoutBatchId, batch.id), eq(affiliateCommissions.status, 'eligible')));

  return serializeBatch(updated ?? batch);
}

export async function exportAdminAffiliatePayoutsCsv(monthKey?: string): Promise<string> {
  const [batchRows, creatorRows] = await Promise.all([
    monthKey
      ? db
          .select()
          .from(affiliatePayoutBatches)
          .where(eq(affiliatePayoutBatches.payoutMonth, monthKey))
          .orderBy(desc(affiliatePayoutBatches.id))
      : db.select().from(affiliatePayoutBatches).orderBy(desc(affiliatePayoutBatches.payoutMonth), desc(affiliatePayoutBatches.id)),
    db.select().from(affiliateCreators),
  ]);

  const creatorById = new Map(creatorRows.map((c) => [c.id, c]));
  return formatAffiliatePayoutCsv(
    batchRows.map((b) => {
      const c = creatorById.get(b.creatorId);
      return {
        payoutMonth: b.payoutMonth,
        creatorName: c?.creatorName || `Creator #${b.creatorId}`,
        referralCode: c?.referralCode || '',
        method: b.method as AffiliatePayoutMethod,
        payoutDestination: c?.payoutDestination || c?.email || '',
        commissionCount: b.commissionCount,
        totalCents: b.totalCents,
        status: b.status,
        externalTransferId: b.externalTransferId,
        paidAt: b.paidAt instanceof Date ? b.paidAt.toISOString() : null,
      };
    })
  );
}
