import crypto from 'node:crypto';
import type {
  AffiliateMonthlySummary,
  AffiliatePayoutBatchStatus,
  AffiliatePayoutMethod,
} from '../../types/domain.ts';

export const DEFAULT_AFFILIATE_ANNUAL_COMMISSION_CENTS = 1000; // $10.00 USD
export const DEFAULT_AFFILIATE_REFUND_HOLD_DAYS = 30;

export function normalizeAffiliateReferralCode(raw: string | null | undefined): string {
  if (!raw || typeof raw !== 'string') return '';
  return raw
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, '')
    .slice(0, 32);
}

export function normalizeVipCompCode(raw: string | null | undefined): string {
  if (!raw || typeof raw !== 'string') return '';
  return raw
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, '')
    .slice(0, 48);
}

export function generateReferralCodeFromName(creatorName: string): string {
  const base = creatorName
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '')
    .slice(0, 10);
  const suffix = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `${base || 'CREATOR'}${suffix}`.slice(0, 20);
}

export function generateVipCompCode(referralCode: string): string {
  const cleanRef = normalizeAffiliateReferralCode(referralCode).slice(0, 14) || 'CREATOR';
  const rand = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `VIP-${cleanRef}-${rand}`;
}

export function getUtcMonthKey(date: Date): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

export function isQualifyingAnnualPurchase(params: {
  planInterval: string | null | undefined;
  amountPaidCents: number;
  subscriptionStatus?: string | null;
}): boolean {
  if (params.planInterval !== 'annual') return false;
  if (!Number.isFinite(params.amountPaidCents) || params.amountPaidCents <= 0) return false;
  if (params.subscriptionStatus === 'trialing' || params.subscriptionStatus === 'canceled' || params.subscriptionStatus === 'expired') {
    return false;
  }
  return true;
}

export function computeHoldUntilAndPayoutMonth(
  occurredAt: Date,
  refundHoldDays: number = DEFAULT_AFFILIATE_REFUND_HOLD_DAYS
): {
  holdUntil: Date;
  payoutMonth: string;
} {
  const safeHoldDays = Math.max(0, Math.min(90, Math.floor(refundHoldDays)));
  const holdUntil = new Date(occurredAt.getTime() + safeHoldDays * 24 * 60 * 60 * 1000);
  return {
    holdUntil,
    payoutMonth: getUtcMonthKey(holdUntil),
  };
}

export interface EligibleCommissionInput {
  id: number;
  creatorId: number;
  commissionCents: number;
  status: string;
  holdUntil: Date;
  payoutMonth: string;
}

export interface CreatorPayoutBucket {
  creatorId: number;
  totalCents: number;
  commissionCount: number;
  commissionIds: number[];
}

export function buildMonthlyPayoutBuckets(params: {
  commissions: EligibleCommissionInput[];
  now?: Date;
  maxPayoutMonth?: string;
  filterCreatorId?: number;
}): CreatorPayoutBucket[] {
  const now = params.now ?? new Date();
  const byCreator = new Map<number, CreatorPayoutBucket>();

  for (const row of params.commissions) {
    if (params.filterCreatorId && row.creatorId !== params.filterCreatorId) continue;
    if (row.status === 'paid' || row.status === 'voided_refunded') continue;
    if (row.holdUntil.getTime() > now.getTime()) continue;
    if (params.maxPayoutMonth && row.payoutMonth > params.maxPayoutMonth) continue;

    const bucket = byCreator.get(row.creatorId) ?? {
      creatorId: row.creatorId,
      totalCents: 0,
      commissionCount: 0,
      commissionIds: [],
    };
    bucket.totalCents += Math.max(0, row.commissionCents);
    bucket.commissionCount += 1;
    bucket.commissionIds.push(row.id);
    byCreator.set(row.creatorId, bucket);
  }

  return Array.from(byCreator.values()).filter((b) => b.totalCents > 0);
}

function escapeCsvCell(value: string | number | null | undefined): string {
  const str = String(value ?? '');
  const formulaSafe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  if (/[",\n\r]/.test(formulaSafe)) {
    return `"${formulaSafe.replace(/"/g, '""')}"`;
  }
  return formulaSafe;
}

export function formatAffiliatePayoutCsv(
  batches: Array<{
    payoutMonth: string;
    creatorName: string;
    referralCode: string;
    method: AffiliatePayoutMethod;
    payoutDestination: string;
    commissionCount: number;
    totalCents: number;
    status: string;
    externalTransferId: string;
    paidAt: string | null;
  }>
): string {
  const headers = [
    'Payout Month',
    'Creator Name',
    'Referral Code',
    'Method',
    'Destination',
    'Non-Refunded Annual Sales',
    'Amount USD',
    'Status',
    'Reference / Transfer ID',
    'Paid At',
  ];
  const rows = batches.map((b) => [
    b.payoutMonth,
    b.creatorName,
    b.referralCode,
    b.method,
    b.payoutDestination,
    b.commissionCount,
    (b.totalCents / 100).toFixed(2),
    b.status,
    b.externalTransferId,
    b.paidAt ?? '',
  ]);
  return [headers.map(escapeCsvCell).join(','), ...rows.map((r) => r.map(escapeCsvCell).join(','))].join('\n');
}

export function buildAffiliateMonthlyBreakdown(
  commissions: Array<{
    payoutMonth: string;
    commissionCents: number;
    status: string;
  }>,
  batches: Array<{
    payoutMonth: string;
    status: string;
  }>
): AffiliateMonthlySummary[] {
  const byMonth = new Map<string, AffiliateMonthlySummary>();
  const batchStatusByMonth = new Map<string, AffiliatePayoutBatchStatus>();

  for (const b of batches) {
    if (!b.payoutMonth) continue;
    const prev = batchStatusByMonth.get(b.payoutMonth);
    const next = b.status as AffiliatePayoutBatchStatus;
    if (!prev || next === 'paid' || (prev !== 'paid' && next === 'ready')) {
      batchStatusByMonth.set(b.payoutMonth, next);
    }
  }

  for (const c of commissions) {
    const monthKey = c.payoutMonth;
    if (!monthKey) continue;
    const entry = byMonth.get(monthKey) ?? {
      monthKey,
      annualConversions: 0,
      pendingHoldCount: 0,
      pendingHoldCents: 0,
      eligibleCount: 0,
      eligibleCents: 0,
      paidCount: 0,
      paidCents: 0,
      voidedRefundCount: 0,
      totalEarnedCents: 0,
      batchStatus: batchStatusByMonth.get(monthKey) ?? 'unbatched',
    };

    if (c.status === 'voided_refunded') {
      entry.voidedRefundCount += 1;
    } else {
      entry.annualConversions += 1;
      entry.totalEarnedCents += Math.max(0, c.commissionCents);
      if (c.status === 'pending_hold') {
        entry.pendingHoldCount += 1;
        entry.pendingHoldCents += c.commissionCents;
      } else if (c.status === 'eligible') {
        entry.eligibleCount += 1;
        entry.eligibleCents += c.commissionCents;
      } else if (c.status === 'paid') {
        entry.paidCount += 1;
        entry.paidCents += c.commissionCents;
      }
    }

    byMonth.set(monthKey, entry);
  }

  return Array.from(byMonth.values()).sort((a, b) => b.monthKey.localeCompare(a.monthKey));
}

export interface AffiliateChartPoint {
  monthKey: string;
  label: string;
  conversions: number;
  cumulativeConversions: number;
  holdUsd: number;
  eligibleUsd: number;
  paidUsd: number;
  totalCommissionUsd: number;
  cumulativeCommissionUsd: number;
}

function addMonthsUtc(monthKey: string, delta: number): string {
  const [y, m] = monthKey.split('-').map(Number);
  if (!y || !m) return monthKey;
  const dt = new Date(Date.UTC(y, m - 1 + delta, 1));
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}`;
}

export function buildAffiliateChartSeries(params: {
  monthlyBreakdown: AffiliateMonthlySummary[];
  monthWindow: 6 | 12;
  locale?: string;
  now?: Date;
}): AffiliateChartPoint[] {
  const now = params.now ?? new Date();
  const currentMonthKey = getUtcMonthKey(now);

  let endMonthKey = currentMonthKey;
  for (const row of params.monthlyBreakdown) {
    if (row.monthKey > endMonthKey) {
      endMonthKey = row.monthKey;
    }
  }

  const monthKeys: string[] = [];
  for (let offset = -(params.monthWindow - 1); offset <= 0; offset += 1) {
    monthKeys.push(addMonthsUtc(endMonthKey, offset));
  }

  const firstWindowKey = monthKeys[0] ?? endMonthKey;
  const byMonth = new Map<string, AffiliateMonthlySummary>();
  let runningConversions = 0;
  let runningEarnedCents = 0;

  for (const row of params.monthlyBreakdown) {
    byMonth.set(row.monthKey, row);
    if (row.monthKey < firstWindowKey) {
      runningConversions += row.annualConversions;
      runningEarnedCents += Math.max(0, row.totalEarnedCents);
    }
  }

  return monthKeys.map((mk) => {
    const row = byMonth.get(mk);
    const conversions = row?.annualConversions ?? 0;
    const holdCents = row?.pendingHoldCents ?? 0;
    const eligibleCents = row?.eligibleCents ?? 0;
    const paidCents = row?.paidCents ?? 0;
    const totalEarnedCents = Math.max(0, row?.totalEarnedCents ?? 0);

    runningConversions += conversions;
    runningEarnedCents += totalEarnedCents;

    const [y = 1970, m = 1] = mk.split('-').map(Number);
    const dt = new Date(Date.UTC(y, (m || 1) - 1, 15));
    const label = dt.toLocaleDateString(params.locale || 'en-US', {
      month: 'short',
      ...(params.monthWindow === 12 ? { year: '2-digit' } : {}),
      timeZone: 'UTC',
    });

    return {
      monthKey: mk,
      label,
      conversions,
      cumulativeConversions: runningConversions,
      holdUsd: Math.round(holdCents) / 100,
      eligibleUsd: Math.round(eligibleCents) / 100,
      paidUsd: Math.round(paidCents) / 100,
      totalCommissionUsd: Math.round(totalEarnedCents) / 100,
      cumulativeCommissionUsd: Math.round(runningEarnedCents) / 100,
    };
  });
}

