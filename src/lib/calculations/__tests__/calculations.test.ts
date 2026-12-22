import assert from 'node:assert/strict';
import test from 'node:test';
import {
  simulateFinancialIndependence,
  simulateInvestment,
  simulateScenarios,
} from '../investment.ts';
import { analyzeSavingsGoal } from '../savings.ts';

test('simulateInvestment matches known VOO $500/mo 30y 8% example within compound math tolerance', () => {
  const result = simulateInvestment({
    initialInvestmentCents: 0,
    monthlyContributionCents: 50000,
    years: 30,
    annualReturnPct: 8,
    annualFeePct: 0,
    inflationPct: 2.5,
    contributionFrequency: 'monthly',
    contributionTiming: 'end',
  });

  // Total contributions = $500 * 12 * 30 = $180,000 -> 18,000,000 cents
  assert.equal(result.totalContributionsCents, 18_000_000);
  // With monthly compounding equivalent to 8% EAR, final nominal balance is ~$704,000-$715,000
  assert.ok(result.finalNominalValueCents > 68_000_000 && result.finalNominalValueCents < 75_000_000);
  // Real purchasing power must be strictly less than nominal when inflation > 0
  assert.ok(result.finalRealValueCents < result.finalNominalValueCents);
  assert.equal(result.yearlySeries.length, 31);
});

test('simulateInvestment handles zero and negative returns without NaN', () => {
  const zero = simulateInvestment({
    initialInvestmentCents: 100_000,
    monthlyContributionCents: 10_000,
    years: 5,
    annualReturnPct: 0,
    annualFeePct: 0,
    inflationPct: 0,
  });
  assert.equal(zero.finalNominalValueCents, 100_000 + 10_000 * 60);
  assert.equal(zero.estimatedNominalGainsCents, 0);

  const negative = simulateInvestment({
    initialInvestmentCents: 1_000_000,
    monthlyContributionCents: 0,
    years: 2,
    annualReturnPct: -10,
    annualFeePct: 0.5,
    inflationPct: 2,
  });
  assert.ok(negative.finalNominalValueCents < 1_000_000);
  assert.ok(negative.estimatedNominalGainsCents < 0);
});

test('simulateScenarios preserves Conservative < Base < Optimistic ordering', () => {
  const scenarios = simulateScenarios({
    initialInvestmentCents: 500_000,
    monthlyContributionCents: 40_000,
    years: 20,
    annualReturnPct: 8,
    annualFeePct: 0.1,
    inflationPct: 2.5,
  });

  assert.ok(scenarios.conservative.finalNominalValueCents < scenarios.base.finalNominalValueCents);
  assert.ok(scenarios.base.finalNominalValueCents < scenarios.optimistic.finalNominalValueCents);
});

test('simulateFinancialIndependence computes 4% rule target correctly', () => {
  const fi = simulateFinancialIndependence({
    currentNetWorthCents: 5_000_000,
    annualSpendingCents: 4_000_000,
    monthlyInvestmentCents: 200_000,
    expectedAnnualReturnPct: 7,
    inflationPct: 2.5,
    safeWithdrawalRatePct: 4,
    currentAge: 28,
    targetFiAge: 48,
  });

  assert.equal(fi.fiTargetNumberCents, 100_000_000);
  assert.ok(fi.projectedYearsToFi !== null && fi.projectedYearsToFi > 0);
});

test('analyzeSavingsGoal detects contribution gap accurately', () => {
  const ref = new Date('2026-01-01T00:00:00Z');
  const analysis = analyzeSavingsGoal(
    {
      targetAmountCents: 500_000,
      currentAmountCents: 100_000,
      monthlyContributionCents: 20_000,
      targetDate: '2026-11-01', // 10 months
    },
    ref
  );

  assert.equal(analysis.remainingCents, 400_000);
  assert.equal(analysis.progressPct, 20);
  assert.equal(analysis.requiredMonthlyContributionCents, 40_000);
  assert.equal(analysis.monthlyContributionGapCents, 20_000);
  assert.equal(analysis.onTrack, false);
  assert.equal(analysis.estimatedMonthsAtCurrentPace, 20);
});
