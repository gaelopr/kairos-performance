import assert from 'node:assert/strict';
import test from 'node:test';
import {
  compareDebtPayoffStrategies,
  computeWeightedAprBps,
  DEBT_CATEGORIES,
  inferDebtTermsForLiability,
  simulateDebtPayoffPlan,
  sortDebtsByStrategy,
} from '../debtPayoff.ts';
import { ECONOMIC_TRANSLATIONS } from '../../i18n/bundles/economic.ts';
import {
  debtAccountCreateSchema,
  debtAccountUpdateSchema,
  debtPayoffConfigSchema,
} from '../../validation/schemas.ts';
import type { DebtAccountItem, NetWorthItem } from '../../../types/domain.ts';

const SAMPLE_DEBTS: DebtAccountItem[] = [
  {
    id: 1,
    name: 'High-APR Rewards Card',
    category: 'Credit Card',
    balanceCents: 600000, // $6,000
    aprBps: 2490, // 24.90%
    minPaymentCents: 18000, // $180
    active: true,
  },
  {
    id: 2,
    name: 'Small Store Card',
    category: 'Credit Card',
    balanceCents: 120000, // $1,200
    aprBps: 1490, // 14.90%
    minPaymentCents: 4500, // $45
    active: true,
  },
  {
    id: 3,
    name: 'Auto Loan',
    category: 'Auto Loan',
    balanceCents: 950000, // $9,500
    aprBps: 620, // 6.20%
    minPaymentCents: 24000, // $240
    active: true,
  },
];

test('sortDebtsByStrategy orders Avalanche by highest APR and Snowball by smallest balance', () => {
  const avalancheOrder = sortDebtsByStrategy(SAMPLE_DEBTS, 'avalanche').map((d) => d.id);
  const snowballOrder = sortDebtsByStrategy(SAMPLE_DEBTS, 'snowball').map((d) => d.id);

  assert.deepEqual(avalancheOrder, [1, 2, 3]);
  assert.deepEqual(snowballOrder, [2, 1, 3]);
});

test('compareDebtPayoffStrategies proves Avalanche saves more total interest while Snowball wins first payoff sooner', () => {
  const result = compareDebtPayoffStrategies({
    debts: SAMPLE_DEBTS,
    activeStrategy: 'avalanche',
    extraMonthlyCents: 30000, // +$300/mo
    startMonthKey: '2026-12',
  });

  assert.equal(result.activePlan.strategy, 'avalanche');
  assert.equal(result.avalanche.stalled, false);
  assert.equal(result.snowball.stalled, false);
  assert.equal(result.avalanche.totalStartingBalanceCents, 1_670_000);
  assert.ok(
    result.avalancheInterestSavingsCents > 0,
    `Expected Avalanche to save interest vs Snowball, got ${result.avalancheInterestSavingsCents}`
  );
  assert.ok(
    (result.snowball.firstPayoffMonthIndex ?? 999) < (result.avalanche.firstPayoffMonthIndex ?? 999),
    'Expected Snowball to achieve its first debt payoff earlier than Avalanche'
  );
  assert.ok(result.monthsSavedVsMinimum > 0, 'Extra $300/mo should beat minimum-only timeline');
  assert.ok(result.interestSavedVsMinimumCents > 0, 'Extra $300/mo should save interest vs minimums');
  assert.equal(result.chartSeries[0]?.monthKey, '2026-12');
  assert.equal(result.chartSeries[0]?.avalancheBalanceCents, 1_670_000);

  const lastPoint = result.avalanche.timeline[result.avalanche.timeline.length - 1];
  assert.equal(lastPoint?.remainingBalanceCents, 0);
  assert.equal(result.avalanche.debtFreeMonthKey, lastPoint?.monthKey);
});

test('minimum payment rollover and optional lump sum accelerate debt-free month', () => {
  const withoutWindfall = simulateDebtPayoffPlan({
    debts: SAMPLE_DEBTS,
    strategy: 'avalanche',
    extraMonthlyCents: 20000,
    lumpSumCents: 0,
    startMonthKey: '2026-12',
  });

  const withWindfall = simulateDebtPayoffPlan({
    debts: SAMPLE_DEBTS,
    strategy: 'avalanche',
    extraMonthlyCents: 20000,
    lumpSumCents: 300000, // $3,000 one-time windfall
    startMonthKey: '2026-12',
  });

  assert.ok(withWindfall.monthsToPayoff < withoutWindfall.monthsToPayoff);
  assert.ok(withWindfall.totalInterestCents < withoutWindfall.totalInterestCents);
});

test('handles zero active debts and negative-amortization stalled plans cleanly', () => {
  const pausedOnly: DebtAccountItem[] = [
    { ...SAMPLE_DEBTS[0]!, active: false },
  ];
  const emptyPlan = simulateDebtPayoffPlan({
    debts: pausedOnly,
    strategy: 'snowball',
    extraMonthlyCents: 10000,
    startMonthKey: '2026-12',
  });
  assert.equal(emptyPlan.totalStartingBalanceCents, 0);
  assert.equal(emptyPlan.monthsToPayoff, 0);
  assert.equal(emptyPlan.debtFreeMonthKey, '2026-12');
  assert.equal(emptyPlan.stalled, false);

  const underfundedDebt: DebtAccountItem[] = [
    {
      id: 99,
      name: 'High Balance Low Min',
      category: 'Personal Loan',
      balanceCents: 5_000_000, // $50,000
      aprBps: 2400, // $1,000/mo accruing interest
      minPaymentCents: 25000, // $250/mo < interest
      active: true,
    },
  ];
  const stalledPlan = simulateDebtPayoffPlan({
    debts: underfundedDebt,
    strategy: 'avalanche',
    extraMonthlyCents: 0,
    startMonthKey: '2026-12',
    maxMonths: 120,
  });
  assert.equal(stalledPlan.stalled, true);
});

test('computeWeightedAprBps and inferDebtTermsForLiability work accurately', () => {
  const weighted = computeWeightedAprBps([
    { balanceCents: 100000, aprBps: 2000 },
    { balanceCents: 300000, aprBps: 800 },
  ]);
  assert.equal(weighted, 1100); // (1*2000 + 3*800) / 4 = 1100 bps (11.0%)

  const cardItem: NetWorthItem = {
    id: 10,
    itemType: 'liability',
    name: 'Sapphire Credit Card',
    category: 'Credit Card',
    amountCents: 250000,
  };
  const mortgageItem: NetWorthItem = {
    id: 11,
    itemType: 'liability',
    name: 'Primary Mortgage',
    category: 'Real Estate Loan',
    amountCents: 25000000,
  };
  assert.equal(inferDebtTermsForLiability(cardItem).category, 'Credit Card');
  assert.equal(inferDebtTermsForLiability(cardItem).aprBps, 2190);
  assert.equal(inferDebtTermsForLiability(mortgageItem).category, 'Mortgage');
  assert.ok(inferDebtTermsForLiability(mortgageItem).minPaymentCents >= 20000);
});

test('validation schemas enforce valid ranges for debts and payoff strategy config', () => {
  assert.equal(
    debtAccountCreateSchema.safeParse({
      name: 'Visa Card',
      category: 'Credit Card',
      balanceCents: 150000,
      aprBps: 1999,
      minPaymentCents: 4500,
    }).success,
    true
  );
  assert.equal(
    debtAccountCreateSchema.safeParse({
      name: 'Zero Balance',
      category: 'Credit Card',
      balanceCents: 0,
      aprBps: 1999,
      minPaymentCents: 4500,
    }).success,
    false
  );
  assert.equal(debtAccountUpdateSchema.safeParse({}).success, false);
  assert.equal(debtAccountUpdateSchema.safeParse({ active: false }).success, true);
  assert.equal(
    debtPayoffConfigSchema.safeParse({ strategy: 'snowball', extraMonthlyCents: 15000 }).success,
    true
  );
  assert.equal(
    debtPayoffConfigSchema.safeParse({ strategy: 'invalid', extraMonthlyCents: 0 }).success,
    false
  );
});

test('all 6 languages provide complete non-empty debtPayoff translations and category labels', () => {
  const langs = ['es', 'en', 'pt', 'fr', 'de', 'it'] as const;
  for (const lang of langs) {
    const bundle = ECONOMIC_TRANSLATIONS[lang];
    assert.ok(bundle.tabs.debt.trim().length > 0, `${lang}.tabs.debt missing`);
    const dp = bundle.debtPayoff;
    for (const [key, val] of Object.entries(dp)) {
      if (key === 'categoryNames') {
        for (const cat of DEBT_CATEGORIES) {
          assert.ok(
            typeof dp.categoryNames[cat] === 'string' && dp.categoryNames[cat]!.trim().length > 0,
            `${lang}.debtPayoff.categoryNames.${cat} missing`
          );
        }
      } else {
        assert.equal(typeof val, 'string', `${lang}.debtPayoff.${key} should be a string`);
        assert.ok(
          (val as string).trim().length > 0,
          `${lang}.debtPayoff.${key} should not be empty`
        );
      }
    }
  }
});
