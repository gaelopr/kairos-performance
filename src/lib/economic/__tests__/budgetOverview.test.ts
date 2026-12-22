import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computeMonthlyBudgetOverview,
  computeMonthPacing,
  getAvailableBudgetMonths,
  getDaysInMonth,
} from '../budgetOverview.ts';
import { ECONOMIC_TRANSLATIONS } from '../../i18n/bundles/economic.ts';
import { EXPENSE_CATEGORIES } from '../../../components/economic/economicCopy.ts';
import type { BudgetItem, TransactionItem } from '../../../types/domain.ts';

function makeTx(overrides: Partial<TransactionItem>): TransactionItem {
  return {
    id: overrides.id ?? 1,
    type: overrides.type ?? 'expense',
    category: overrides.category ?? 'Food',
    amountCents: overrides.amountCents ?? 1000,
    description: overrides.description ?? '',
    occurredOn: overrides.occurredOn ?? '2026-12-10',
    isRecurring: overrides.isRecurring ?? false,
    recurringInterval: overrides.recurringInterval ?? null,
  };
}

function makeBudget(overrides: Partial<BudgetItem>): BudgetItem {
  return {
    id: overrides.id ?? 1,
    category: overrides.category ?? 'Food',
    monthlyLimitCents: overrides.monthlyLimitCents ?? 50000,
    monthKey: overrides.monthKey ?? '2026-12',
  };
}

test('computeMonthlyBudgetOverview aggregates category budgets, custom categories, statuses, and recurring breakdown', () => {
  const transactions: TransactionItem[] = [
    makeTx({ id: 1, category: 'Housing', amountCents: 150000, occurredOn: '2026-12-01', isRecurring: true }),
    makeTx({ id: 2, category: 'Food', amountCents: 45000, occurredOn: '2026-12-03' }),
    makeTx({ id: 3, category: 'Food', amountCents: 15000, occurredOn: '2026-12-08' }),
    makeTx({ id: 4, category: 'Transportation', amountCents: 17000, occurredOn: '2026-12-05' }),
    makeTx({ id: 5, category: 'TravelCustom', amountCents: 20000, occurredOn: '2026-12-09' }),
    // Ignored income & prior month transactions
    makeTx({ id: 6, type: 'income', category: 'Salary', amountCents: 500000, occurredOn: '2026-12-01' }),
    makeTx({ id: 7, category: 'Food', amountCents: 99999, occurredOn: '2026-11-28' }),
  ];

  const budgets: BudgetItem[] = [
    makeBudget({ id: 1, category: 'Housing', monthlyLimitCents: 180000, monthKey: '2026-12' }), // 83.3% -> on_track
    makeBudget({ id: 2, category: 'Food', monthlyLimitCents: 50000, monthKey: '2026-12' }), // 120% -> over_budget
    makeBudget({ id: 3, category: 'Transportation', monthlyLimitCents: 20000, monthKey: '2026-12' }), // 85% -> near_limit
    makeBudget({ id: 4, category: 'Health', monthlyLimitCents: 10000, monthKey: '2026-12' }), // 0% -> unused
    makeBudget({ id: 5, category: 'Food', monthlyLimitCents: 30000, monthKey: '2026-11' }), // other month ignored
  ];

  const result = computeMonthlyBudgetOverview({
    transactions,
    budgets,
    monthKey: '2026-12',
    currentMonthKey: '2026-12',
    todayIso: '2026-12-10',
    categoryNames: ECONOMIC_TRANSLATIONS.en.categoryNames,
    knownCategories: EXPENSE_CATEGORIES,
  });

  assert.equal(result.totalSpentCents, 247000);
  assert.equal(result.totalBudgetedCents, 260000);
  assert.equal(result.remainingBudgetCents, 13000);
  assert.equal(result.utilizationPct, 95);
  assert.equal(result.unbudgetedSpentCents, 20000);
  assert.equal(result.recurringTotalCents, 150000);
  assert.equal(result.discretionaryTotalCents, 97000);
  assert.equal(result.totalTxCount, 5);

  assert.equal(result.statusCounts.onTrack, 1);
  assert.equal(result.statusCounts.overBudget, 1);
  assert.equal(result.statusCounts.nearLimit, 1);
  assert.equal(result.statusCounts.unbudgeted, 1);
  assert.equal(result.statusCounts.unused, 1);

  assert.equal(result.topCategory?.category, 'Housing');
  assert.equal(result.expenseSlices.length, 4);

  const foodRow = result.rows.find((r) => r.category === 'Food');
  assert.ok(foodRow);
  assert.equal(foodRow.actualCents, 60000);
  assert.equal(foodRow.budgetCents, 50000);
  assert.equal(foodRow.remainingCents, -10000);
  assert.equal(foodRow.budgetUsedPct, 120);
  assert.equal(foodRow.txCount, 2);
  assert.equal(foodRow.status, 'over_budget');

  const customRow = result.rows.find((r) => r.category === 'TravelCustom');
  assert.ok(customRow);
  assert.equal(customRow.displayCategory, 'TravelCustom');
  assert.equal(customRow.status, 'unbudgeted');
});

test('computeMonthPacing handles current, past, and leap-year February month boundaries accurately', () => {
  assert.equal(getDaysInMonth('2024-02'), 29);
  assert.equal(getDaysInMonth('2026-02'), 28);
  assert.equal(getDaysInMonth('2026-12'), 31);

  const currentPacing = computeMonthPacing({
    monthKey: '2026-12',
    currentMonthKey: '2026-12',
    todayIso: '2026-12-10',
    totalSpentCents: 100000,
    totalBudgetedCents: 310000,
  });

  assert.equal(currentPacing.periodState, 'current');
  assert.equal(currentPacing.elapsedDays, 10);
  assert.equal(currentPacing.remainingDays, 21);
  assert.equal(currentPacing.dailyAvgSpentCents, 10000);
  assert.equal(currentPacing.projectedMonthEndCents, 310000);
  assert.equal(currentPacing.recommendedDailyAllowanceCents, 10000);

  const pastPacing = computeMonthPacing({
    monthKey: '2026-11',
    currentMonthKey: '2026-12',
    todayIso: '2026-12-10',
    totalSpentCents: 90000,
    totalBudgetedCents: 120000,
  });

  assert.equal(pastPacing.periodState, 'past');
  assert.equal(pastPacing.elapsedDays, 30);
  assert.equal(pastPacing.remainingDays, 0);
  assert.equal(pastPacing.projectedMonthEndCents, 90000);
  assert.equal(pastPacing.recommendedDailyAllowanceCents, null);
});

test('getAvailableBudgetMonths deduplicates and sorts descending with current month included', () => {
  const months = getAvailableBudgetMonths(
    [
      { occurredOn: '2026-10-15', type: 'expense' },
      { occurredOn: '2026-11-02', type: 'expense' },
      { occurredOn: '2026-09-01', type: 'income' },
    ],
    [{ monthKey: '2026-08' }, { monthKey: '2026-11' }],
    '2026-12'
  );

  assert.deepEqual(months, ['2026-12', '2026-11', '2026-10', '2026-08']);
});

test('all 6 languages provide complete non-empty budgetOverview translations', () => {
  const langs = ['es', 'en', 'pt', 'fr', 'de', 'it'] as const;
  for (const lang of langs) {
    const bo = ECONOMIC_TRANSLATIONS[lang].budgetOverview;
    for (const [key, val] of Object.entries(bo)) {
      assert.equal(typeof val, 'string', `${lang}.budgetOverview.${key} should be a string`);
      assert.ok(val.trim().length > 0, `${lang}.budgetOverview.${key} should not be empty`);
    }
  }
});
