import assert from 'node:assert/strict';
import test from 'node:test';
import { computeNetWorthOverview, isLiquidNetWorthItem } from '../netWorth.ts';
import { ECONOMIC_TRANSLATIONS } from '../../i18n/bundles/economic.ts';
import { netWorthItemUpdateSchema } from '../../validation/schemas.ts';
import type {
  InvestmentHoldingItem,
  NetWorthItem,
  SavingsGoalItem,
} from '../../../types/domain.ts';

test('computeNetWorthOverview consolidates manual items, portfolio holdings, and savings goals accurately', () => {
  const netWorthItems: NetWorthItem[] = [
    { id: 1, itemType: 'asset', name: 'Checking', category: 'Cash & Checking', amountCents: 500000 },
    { id: 2, itemType: 'asset', name: 'Home Equity', category: 'Real Estate', amountCents: 2000000 },
    { id: 3, itemType: 'liability', name: 'Auto Loan', category: 'Installment Loan', amountCents: 400000 },
    { id: 4, itemType: 'liability', name: 'Credit Card', category: 'Credit Card', amountCents: 100000 },
  ];

  const holdings: InvestmentHoldingItem[] = [
    {
      id: 10,
      portfolioId: 1,
      assetName: 'Vanguard S&P 500 ETF',
      ticker: 'VOO',
      assetType: 'ETF',
      quantity: 2,
      avgPurchasePriceCents: 45000,
      currentPriceCents: 50000,
      purchaseDate: '2026-01-01',
    },
  ];

  const savingsGoals: SavingsGoalItem[] = [
    {
      id: 20,
      name: 'Emergency Fund',
      category: 'Reserve',
      targetAmountCents: 1000000,
      currentAmountCents: 300000,
      monthlyContributionCents: 50000,
      targetDate: '2027-01-01',
    },
  ];

  const result = computeNetWorthOverview({
    netWorthItems,
    holdings,
    savingsGoals,
    monthlyExpensesCents: 200000,
    portfolioCategoryLabel: 'Portfolio',
    savingsCategoryLabel: 'Savings',
  });

  // Assets: 500000 + 2000000 + 100000 (2*50000) + 300000 = 2,900,000
  // Liabilities: 400000 + 100000 = 500,000
  // Net worth: 2,400,000
  assert.equal(result.manualAssetsCents, 2500000);
  assert.equal(result.portfolioValueCents, 100000);
  assert.equal(result.savingsValueCents, 300000);
  assert.equal(result.totalAssetsCents, 2900000);
  assert.equal(result.totalLiabilitiesCents, 500000);
  assert.equal(result.netWorthCents, 2400000);

  // Liquid buffer = Checking (500000) + Savings (300000) = 800000 => 4.0 months runway
  assert.equal(result.liquidBufferCents, 800000);
  assert.equal(result.runwayMonths, 4);
  assert.equal(result.debtToAssetPct, 17);
  assert.equal(result.equityPct, 83);
  assert.equal(result.assetCount, 4);
  assert.equal(result.liabilityCount, 2);
  assert.equal(result.rows.length, 6);

  assert.equal(result.assetMix[0]?.label, 'Real Estate');
  assert.equal(result.liabilityMix[0]?.label, 'Installment Loan');
  assert.equal(isLiquidNetWorthItem(netWorthItems[0]!), true);
  assert.equal(isLiquidNetWorthItem(netWorthItems[1]!), false);
});

test('computeNetWorthOverview handles negative net worth and empty datasets cleanly', () => {
  const negative = computeNetWorthOverview({
    netWorthItems: [
      { id: 1, itemType: 'asset', name: 'Checking', category: 'Cash', amountCents: 100000 },
      { id: 2, itemType: 'liability', name: 'Student Loan', category: 'Loan', amountCents: 400000 },
    ],
    holdings: [],
    savingsGoals: [],
    monthlyExpensesCents: 0,
    portfolioCategoryLabel: 'Portfolio',
    savingsCategoryLabel: 'Savings',
  });

  assert.equal(negative.netWorthCents, -300000);
  assert.equal(negative.equityPct, -300);
  assert.equal(negative.debtToAssetPct, 400);
  assert.equal(negative.runwayMonths, null);

  const empty = computeNetWorthOverview({
    netWorthItems: [],
    holdings: [],
    savingsGoals: [],
    portfolioCategoryLabel: 'Portfolio',
    savingsCategoryLabel: 'Savings',
  });

  assert.equal(empty.netWorthCents, 0);
  assert.equal(empty.rows.length, 0);
  assert.equal(empty.assetMix.length, 0);
});

test('netWorthItemUpdateSchema validates partial updates and rejects empty payloads', () => {
  assert.equal(netWorthItemUpdateSchema.safeParse({ amountCents: 125000 }).success, true);
  assert.equal(netWorthItemUpdateSchema.safeParse({ name: 'Updated Checking' }).success, true);
  assert.equal(netWorthItemUpdateSchema.safeParse({}).success, false);
  assert.equal(netWorthItemUpdateSchema.safeParse({ amountCents: -10 }).success, false);
});

test('all 6 languages provide complete non-empty netWorthTracker translations', () => {
  const langs = ['es', 'en', 'pt', 'fr', 'de', 'it'] as const;
  for (const lang of langs) {
    const nw = ECONOMIC_TRANSLATIONS[lang].netWorthTracker;
    for (const [key, val] of Object.entries(nw)) {
      assert.equal(typeof val, 'string', `${lang}.netWorthTracker.${key} should be a string`);
      assert.ok(val.trim().length > 0, `${lang}.netWorthTracker.${key} should not be empty`);
    }
  }
});
