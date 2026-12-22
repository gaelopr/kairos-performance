import assert from 'node:assert/strict';
import test from 'node:test';
import { computeCashflowForecast, pickNextNetWorthMilestoneCents } from '../forecast.ts';
import {
  buildExistingTxKeySet,
  inferTransactionCategory,
  normalizeImportDate,
  parseBankStatementCsv,
  parseLocalizedAmountCents,
} from '../csvImport.ts';

test('computeCashflowForecast projects baseline and optimized net worth accurately', () => {
  const result = computeCashflowForecast({
    currentNetWorthCents: 1_000_000, // $10,000
    monthlyIncomeCents: 400_000, // $4,000
    monthlyExpenseCents: 300_000, // $3,000
    incomeAdjustPct: 10, // $4,400
    expenseTrimPct: 10, // $2,700
    expectedAnnualReturnPct: 0,
    horizonMonths: 12,
    currentMonthKey: '2026-12',
  });

  assert.equal(result.points.length, 13);
  assert.equal(result.baselineMonthlyCashflowCents, 100_000);
  assert.equal(result.optimizedMonthlyCashflowCents, 170_000);
  assert.equal(result.monthlyBoostCents, 70_000);
  assert.equal(result.endBaselineNetWorthCents, 2_200_000);
  assert.equal(result.endOptimizedNetWorthCents, 3_040_000);
  assert.equal(result.netWorthDeltaCents, 840_000);
  assert.equal(result.nextMilestoneCents, 2_500_000);
  assert.equal(result.payoffMonthsToNextMilestone, 9);
});

test('pickNextNetWorthMilestoneCents advances past current balance', () => {
  assert.equal(pickNextNetWorthMilestoneCents(0), 100_000);
  assert.equal(pickNextNetWorthMilestoneCents(1_000_000), 2_500_000);
  assert.equal(pickNextNetWorthMilestoneCents(100_000_000), 150_000_000);
});

test('parseLocalizedAmountCents parses US, European, and parenthetical negative amounts', () => {
  assert.equal(parseLocalizedAmountCents('$1,234.56'), 123456);
  assert.equal(parseLocalizedAmountCents('1.234,56 €'), 123456);
  assert.equal(parseLocalizedAmountCents('-42.50'), -4250);
  assert.equal(parseLocalizedAmountCents('(19.99)'), -1999);
  assert.equal(parseLocalizedAmountCents(''), null);
});

test('normalizeImportDate handles ISO, DMY, and MDY strings', () => {
  assert.equal(normalizeImportDate('2026-12-05T10:00:00Z', '2026-12-18'), '2026-12-05');
  assert.equal(normalizeImportDate('25/11/2026', '2026-12-18'), '2026-11-25');
  assert.equal(normalizeImportDate('11/05/2026', '2026-12-18'), '2026-11-05');
});

test('parseBankStatementCsv detects headers, infers categories, and flags duplicates', () => {
  const csv = [
    'Date,Description,Amount',
    '2026-12-10,"Whole Foods Market",-64.20',
    '2026-12-11,"Monthly Payroll",2500.00',
    '2026-12-12,"Netflix Subscription",-15.99',
  ].join('\n');

  const existing = buildExistingTxKeySet([
    {
      occurredOn: '2026-12-10',
      type: 'expense',
      amountCents: 6420,
      description: 'Whole Foods Market',
    },
  ]);

  const parsed = parseBankStatementCsv(csv, '2026-12-18', existing);
  assert.equal(parsed.length, 3);
  assert.equal(parsed[0]!.category, 'Food');
  assert.equal(parsed[0]!.isDuplicate, true);
  assert.equal(parsed[0]!.selected, false);
  assert.equal(parsed[1]!.type, 'income');
  assert.equal(parsed[1]!.category, 'Salary');
  assert.equal(parsed[1]!.selected, true);
  assert.equal(parsed[2]!.category, 'Subscriptions');
  assert.equal(inferTransactionCategory('Shell Gas Station', 'expense'), 'Transportation');
});
