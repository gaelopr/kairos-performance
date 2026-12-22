import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildAffiliateChartSeries,
  buildAffiliateMonthlyBreakdown,
  buildMonthlyPayoutBuckets,
  computeHoldUntilAndPayoutMonth,
  formatAffiliatePayoutCsv,
  generateVipCompCode,
  isQualifyingAnnualPurchase,
  normalizeAffiliateReferralCode,
  normalizeVipCompCode,
} from '../affiliates.ts';

test('code normalization & distinct VIP code generation', () => {
  assert.equal(normalizeAffiliateReferralCode(' alex_fit 20 '), 'ALEX_FIT20');
  assert.equal(normalizeVipCompCode(' vip-alex-9f1a '), 'VIP-ALEX-9F1A');
  const vip = generateVipCompCode('ALEX10');
  assert.match(vip, /^VIP-ALEX10-[A-F0-9]{6}$/);
});

test('only paid non-trial annual purchases qualify for $10 affiliate commissions', () => {
  assert.equal(
    isQualifyingAnnualPurchase({ planInterval: 'annual', amountPaidCents: 7999, subscriptionStatus: 'active' }),
    true
  );
  // $0 7-day free trial must NOT trigger payout commission
  assert.equal(
    isQualifyingAnnualPurchase({ planInterval: 'annual', amountPaidCents: 0, subscriptionStatus: 'trialing' }),
    false
  );
  // Monthly $15 subscription does NOT pay $10
  assert.equal(
    isQualifyingAnnualPurchase({ planInterval: 'monthly', amountPaidCents: 1500, subscriptionStatus: 'active' }),
    false
  );
  // Free or canceled status does not qualify
  assert.equal(
    isQualifyingAnnualPurchase({ planInterval: 'annual', amountPaidCents: 7999, subscriptionStatus: 'canceled' }),
    false
  );
});

test('refund hold window & monthly payout bucketing exclude refunded and unmatured sales', () => {
  const purchaseDate = new Date('2026-05-05T12:00:00Z');
  const { holdUntil, payoutMonth } = computeHoldUntilAndPayoutMonth(purchaseDate, 30);
  assert.equal(holdUntil.toISOString(), '2026-06-04T12:00:00.000Z');
  assert.equal(payoutMonth, '2026-06');

  const now = new Date('2026-06-30T23:59:59Z');
  const buckets = buildMonthlyPayoutBuckets({
    now,
    maxPayoutMonth: '2026-06',
    commissions: [
      {
        id: 1,
        creatorId: 10,
        commissionCents: 1000,
        status: 'pending_hold',
        holdUntil: new Date('2026-06-04T12:00:00Z'),
        payoutMonth: '2026-06',
      },
      {
        id: 2,
        creatorId: 10,
        commissionCents: 1000,
        status: 'eligible',
        holdUntil: new Date('2026-06-15T12:00:00Z'),
        payoutMonth: '2026-06',
      },
      // Voided due to refund -> must NOT be paid
      {
        id: 3,
        creatorId: 10,
        commissionCents: 1000,
        status: 'voided_refunded',
        holdUntil: new Date('2026-06-02T12:00:00Z'),
        payoutMonth: '2026-06',
      },
      // Already paid -> must NOT be paid again
      {
        id: 4,
        creatorId: 10,
        commissionCents: 1000,
        status: 'paid',
        holdUntil: new Date('2026-05-20T12:00:00Z'),
        payoutMonth: '2026-05',
      },
      // Still inside 30-day refund window -> wait for next month
      {
        id: 5,
        creatorId: 11,
        commissionCents: 1000,
        status: 'pending_hold',
        holdUntil: new Date('2026-07-10T12:00:00Z'),
        payoutMonth: '2026-07',
      },
    ],
  });

  assert.equal(buckets.length, 1);
  assert.deepEqual(buckets[0], {
    creatorId: 10,
    totalCents: 2000,
    commissionCount: 2,
    commissionIds: [1, 2],
  });
});

test('CSV export neutralizes formula injection and formats USD cleanly', () => {
  const csv = formatAffiliatePayoutCsv([
    {
      payoutMonth: '2026-06',
      creatorName: '=SUM(A1:A2)',
      referralCode: 'ALEX10',
      method: 'paypal',
      payoutDestination: 'alex@example.com',
      commissionCount: 3,
      totalCents: 3000,
      status: 'ready',
      externalTransferId: '',
      paidAt: null,
    },
  ]);
  assert.match(csv, /'=SUM\(A1:A2\),ALEX10,paypal,alex@example\.com,3,30\.00,ready,,/);
});

test('buildAffiliateMonthlyBreakdown groups annual conversions, holds, paid totals, and refunds by month', () => {
  const breakdown = buildAffiliateMonthlyBreakdown(
    [
      { payoutMonth: '2026-12', commissionCents: 1000, status: 'pending_hold' },
      { payoutMonth: '2026-12', commissionCents: 1000, status: 'eligible' },
      { payoutMonth: '2026-12', commissionCents: 1000, status: 'voided_refunded' },
      { payoutMonth: '2026-11', commissionCents: 1000, status: 'paid' },
      { payoutMonth: '2026-11', commissionCents: 1000, status: 'paid' },
    ],
    [{ payoutMonth: '2026-11', status: 'paid' }]
  );

  assert.equal(breakdown.length, 2);
  assert.deepEqual(breakdown[0], {
    monthKey: '2026-12',
    annualConversions: 2,
    pendingHoldCount: 1,
    pendingHoldCents: 1000,
    eligibleCount: 1,
    eligibleCents: 1000,
    paidCount: 0,
    paidCents: 0,
    voidedRefundCount: 1,
    totalEarnedCents: 2000,
    batchStatus: 'unbatched',
  });
  assert.deepEqual(breakdown[1], {
    monthKey: '2026-11',
    annualConversions: 2,
    pendingHoldCount: 0,
    pendingHoldCents: 0,
    eligibleCount: 0,
    eligibleCents: 0,
    paidCount: 2,
    paidCents: 2000,
    voidedRefundCount: 0,
    totalEarnedCents: 2000,
    batchStatus: 'paid',
  });
});

test('buildAffiliateChartSeries builds chronological window with lifetime cumulative totals and next-month holds', () => {
  const series = buildAffiliateChartSeries({
    monthWindow: 6,
    now: new Date('2026-12-10T12:00:00Z'),
    locale: 'en-US',
    monthlyBreakdown: [
      {
        monthKey: '2026-01', // older than 6M window -> should seed cumulative baseline
        annualConversions: 3,
        pendingHoldCount: 0,
        pendingHoldCents: 0,
        eligibleCount: 0,
        eligibleCents: 0,
        paidCount: 3,
        paidCents: 3000,
        voidedRefundCount: 0,
        totalEarnedCents: 3000,
        batchStatus: 'paid',
      },
      {
        monthKey: '2026-12',
        annualConversions: 2,
        pendingHoldCount: 0,
        pendingHoldCents: 0,
        eligibleCount: 2,
        eligibleCents: 2000,
        paidCount: 0,
        paidCents: 0,
        voidedRefundCount: 0,
        totalEarnedCents: 2000,
        batchStatus: 'unbatched',
      },
      {
        monthKey: '2027-01', // 30-day hold crossing into next month -> window ends at 2027-01
        annualConversions: 1,
        pendingHoldCount: 1,
        pendingHoldCents: 1000,
        eligibleCount: 0,
        eligibleCents: 0,
        paidCount: 0,
        paidCents: 0,
        voidedRefundCount: 0,
        totalEarnedCents: 1000,
        batchStatus: 'unbatched',
      },
    ],
  });

  assert.equal(series.length, 6);
  const firstMonth = series[0];
  assert.ok(firstMonth);
  assert.equal(firstMonth.monthKey, '2026-08');
  assert.equal(firstMonth.cumulativeConversions, 3);
  assert.equal(firstMonth.cumulativeCommissionUsd, 30);

  const dec = series.find((p) => p.monthKey === '2026-12');
  assert.ok(dec);
  assert.equal(dec.conversions, 2);
  assert.equal(dec.eligibleUsd, 20);
  assert.equal(dec.cumulativeConversions, 5);
  assert.equal(dec.cumulativeCommissionUsd, 50);

  const jan = series[5];
  assert.ok(jan);
  assert.equal(jan.monthKey, '2027-01');
  assert.equal(jan.conversions, 1);
  assert.equal(jan.holdUsd, 10);
  assert.equal(jan.cumulativeConversions, 6);
  assert.equal(jan.cumulativeCommissionUsd, 60);
});

