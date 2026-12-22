import { toSafeCents } from '../utils/money.ts';

export type ContributionFrequency = 'monthly' | 'quarterly' | 'annual';
export type ContributionTiming = 'end' | 'beginning';

export interface InvestmentSimulationInput {
  initialInvestmentCents: number;
  monthlyContributionCents: number;
  years: number;
  annualReturnPct: number;
  annualFeePct: number;
  inflationPct: number;
  taxOnGainsPct?: number;
  contributionFrequency?: ContributionFrequency;
  contributionTiming?: ContributionTiming;
}

export interface YearlyProjectionPoint {
  year: number;
  totalContributionsCents: number;
  nominalPortfolioValueCents: number;
  nominalGainsCents: number;
  realPortfolioValueCents: number;
  realGainsCents: number;
  cumulativeFeesDragCents: number;
}

export interface InvestmentSimulationResult {
  finalNominalValueCents: number;
  finalRealValueCents: number;
  totalContributionsCents: number;
  estimatedNominalGainsCents: number;
  estimatedRealGainsCents: number;
  estimatedFeesDragCents: number;
  estimatedAfterTaxNominalValueCents: number;
  yearlySeries: YearlyProjectionPoint[];
}

export interface ScenarioComparisonResult {
  conservative: InvestmentSimulationResult;
  base: InvestmentSimulationResult;
  optimistic: InvestmentSimulationResult;
}

export interface FinancialIndependenceInput {
  currentNetWorthCents: number;
  annualSpendingCents: number;
  monthlyInvestmentCents: number;
  expectedAnnualReturnPct: number;
  inflationPct: number;
  safeWithdrawalRatePct: number;
  currentAge: number;
  targetFiAge: number;
  desiredAnnualPassiveIncomeCents?: number;
}

export interface FinancialIndependenceResult {
  fiTargetNumberCents: number;
  realAnnualReturnPct: number;
  projectedYearsToFi: number | null;
  projectedFiAge: number | null;
  projectedNetWorthAtTargetAgeCents: number;
  onTrackForTargetAge: boolean;
  monthlyRequiredForTargetAgeCents: number;
  yearlyPath: Array<{
    age: number;
    year: number;
    projectedRealNetWorthCents: number;
    fiTargetCents: number;
  }>;
}

export function sanitizeSimulationInput(
  input: InvestmentSimulationInput
): Required<InvestmentSimulationInput> {
  const initialInvestmentCents = Math.max(0, toSafeCents(input.initialInvestmentCents));
  const monthlyContributionCents = Math.max(0, toSafeCents(input.monthlyContributionCents));
  const years = Math.min(60, Math.max(1, Math.round(Number.isFinite(input.years) ? input.years : 10)));
  const annualReturnPct = Math.min(35, Math.max(-50, Number.isFinite(input.annualReturnPct) ? input.annualReturnPct : 0));
  const annualFeePct = Math.min(10, Math.max(0, Number.isFinite(input.annualFeePct) ? input.annualFeePct : 0));
  const inflationPct = Math.min(20, Math.max(0, Number.isFinite(input.inflationPct) ? input.inflationPct : 0));
  const taxOnGainsPct = Math.min(50, Math.max(0, Number.isFinite(input.taxOnGainsPct ?? 0) ? (input.taxOnGainsPct ?? 0) : 0));

  return {
    initialInvestmentCents,
    monthlyContributionCents,
    years,
    annualReturnPct,
    annualFeePct,
    inflationPct,
    taxOnGainsPct,
    contributionFrequency: input.contributionFrequency ?? 'monthly',
    contributionTiming: input.contributionTiming ?? 'end',
  };
}

/**
 * Compound-interest monthly simulation engine operating in integer centavos.
 * Contributions and sums use exact integer centavos; growth rate multipliers
 * round cleanly to the nearest integer centavo in yearly checkpoints.
 */
export function simulateInvestment(
  rawInput: InvestmentSimulationInput
): InvestmentSimulationResult {
  const input = sanitizeSimulationInput(rawInput);

  const grossAnnualDecimal = Math.max(-0.99, input.annualReturnPct / 100);
  const netAnnualDecimal = Math.max(-0.99, (input.annualReturnPct - input.annualFeePct) / 100);
  const inflationDecimal = input.inflationPct / 100;

  const grossMonthlyRate = Math.pow(1 + grossAnnualDecimal, 1 / 12) - 1;
  const netMonthlyRate = Math.pow(1 + netAnnualDecimal, 1 / 12) - 1;

  let nominalBalanceCents = input.initialInvestmentCents;
  let grossNoFeeBalanceCents = input.initialInvestmentCents;
  let totalContributionsCents = input.initialInvestmentCents;

  const yearlySeries: YearlyProjectionPoint[] = [
    {
      year: 0,
      totalContributionsCents,
      nominalPortfolioValueCents: nominalBalanceCents,
      nominalGainsCents: 0,
      realPortfolioValueCents: nominalBalanceCents,
      realGainsCents: 0,
      cumulativeFeesDragCents: 0,
    },
  ];

  const getContributionForMonthCents = (monthIndex1Based: number): number => {
    if (input.contributionFrequency === 'monthly') {
      return input.monthlyContributionCents;
    }
    if (input.contributionFrequency === 'quarterly') {
      return monthIndex1Based % 3 === 1 && input.contributionTiming === 'beginning'
        ? input.monthlyContributionCents * 3
        : monthIndex1Based % 3 === 0 && input.contributionTiming === 'end'
        ? input.monthlyContributionCents * 3
        : 0;
    }
    return monthIndex1Based % 12 === 1 && input.contributionTiming === 'beginning'
      ? input.monthlyContributionCents * 12
      : monthIndex1Based % 12 === 0 && input.contributionTiming === 'end'
      ? input.monthlyContributionCents * 12
      : 0;
  };

  for (let year = 1; year <= input.years; year++) {
    for (let m = 1; m <= 12; m++) {
      const globalMonth = (year - 1) * 12 + m;
      const contribCents = getContributionForMonthCents(globalMonth);

      if (input.contributionTiming === 'beginning') {
        nominalBalanceCents += contribCents;
        grossNoFeeBalanceCents += contribCents;
        totalContributionsCents += contribCents;
        nominalBalanceCents *= 1 + netMonthlyRate;
        grossNoFeeBalanceCents *= 1 + grossMonthlyRate;
      } else {
        nominalBalanceCents *= 1 + netMonthlyRate;
        grossNoFeeBalanceCents *= 1 + grossMonthlyRate;
        nominalBalanceCents += contribCents;
        grossNoFeeBalanceCents += contribCents;
        totalContributionsCents += contribCents;
      }
    }

    const discountFactor = Math.pow(1 + inflationDecimal, year);
    const nominalRoundedCents = Math.round(nominalBalanceCents);
    const grossRoundedCents = Math.round(grossNoFeeBalanceCents);
    const realValueCents = Math.round(nominalBalanceCents / discountFactor);
    const realContributionsCents = Math.round(totalContributionsCents / discountFactor);
    const nominalGainsCents = nominalRoundedCents - totalContributionsCents;
    const realGainsCents = realValueCents - realContributionsCents;
    const feesDragCents = Math.max(0, grossRoundedCents - nominalRoundedCents);

    yearlySeries.push({
      year,
      totalContributionsCents,
      nominalPortfolioValueCents: nominalRoundedCents,
      nominalGainsCents,
      realPortfolioValueCents: realValueCents,
      realGainsCents,
      cumulativeFeesDragCents: feesDragCents,
    });
  }

  const last = yearlySeries[yearlySeries.length - 1];
  if (!last) {
    throw new Error('Investment simulation produced no yearly series points');
  }
  const taxableGainsCents = Math.max(0, last.nominalGainsCents);
  const taxCents = Math.round((taxableGainsCents * input.taxOnGainsPct) / 100);
  const afterTaxValueCents = last.nominalPortfolioValueCents - taxCents;

  return {
    finalNominalValueCents: last.nominalPortfolioValueCents,
    finalRealValueCents: last.realPortfolioValueCents,
    totalContributionsCents: last.totalContributionsCents,
    estimatedNominalGainsCents: last.nominalGainsCents,
    estimatedRealGainsCents: last.realGainsCents,
    estimatedFeesDragCents: last.cumulativeFeesDragCents,
    estimatedAfterTaxNominalValueCents: afterTaxValueCents,
    yearlySeries,
  };
}

export function simulateScenarios(
  baseInput: InvestmentSimulationInput,
  conservativeReturnPct?: number,
  optimisticReturnPct?: number
): ScenarioComparisonResult {
  const consRate = conservativeReturnPct ?? baseInput.annualReturnPct - 2.5;
  const optRate = optimisticReturnPct ?? baseInput.annualReturnPct + 2.5;

  return {
    conservative: simulateInvestment({ ...baseInput, annualReturnPct: consRate }),
    base: simulateInvestment(baseInput),
    optimistic: simulateInvestment({ ...baseInput, annualReturnPct: optRate }),
  };
}

export function simulateFinancialIndependence(
  input: FinancialIndependenceInput
): FinancialIndependenceResult {
  const swr = Math.max(1, Math.min(10, input.safeWithdrawalRatePct || 4)) / 100;
  const passiveIncomeCents = toSafeCents(input.desiredAnnualPassiveIncomeCents ?? 0);
  const targetAnnualIncomeCents =
    passiveIncomeCents > 0 ? passiveIncomeCents : Math.max(0, toSafeCents(input.annualSpendingCents));
  const fiTargetNumberCents = Math.round(targetAnnualIncomeCents / swr);

  const nominalDecimal = input.expectedAnnualReturnPct / 100;
  const inflationDecimal = input.inflationPct / 100;
  const realAnnualDecimal = (1 + nominalDecimal) / (1 + inflationDecimal) - 1;
  const realMonthlyRate = Math.pow(1 + Math.max(-0.99, realAnnualDecimal), 1 / 12) - 1;

  const maxYears = 65;
  const startNetWorthCents = Math.max(0, toSafeCents(input.currentNetWorthCents));
  const monthlyInvestCents = Math.max(0, toSafeCents(input.monthlyInvestmentCents));
  let balance = startNetWorthCents;
  let projectedYearsToFi: number | null = balance >= fiTargetNumberCents ? 0 : null;
  const yearlyPath: FinancialIndependenceResult['yearlyPath'] = [
    {
      age: input.currentAge,
      year: 0,
      projectedRealNetWorthCents: startNetWorthCents,
      fiTargetCents: fiTargetNumberCents,
    },
  ];

  const yearsUntilTargetAge = Math.max(1, input.targetFiAge - input.currentAge);
  let projectedNetWorthAtTargetAgeCents = startNetWorthCents;

  for (let y = 1; y <= maxYears; y++) {
    for (let m = 1; m <= 12; m++) {
      balance = balance * (1 + realMonthlyRate) + monthlyInvestCents;
    }
    const roundedBalanceCents = Math.round(balance);
    if (projectedYearsToFi === null && roundedBalanceCents >= fiTargetNumberCents) {
      projectedYearsToFi = y;
    }
    if (y === yearsUntilTargetAge) {
      projectedNetWorthAtTargetAgeCents = roundedBalanceCents;
    }
    if (y <= Math.max(yearsUntilTargetAge + 5, 35)) {
      yearlyPath.push({
        age: input.currentAge + y,
        year: y,
        projectedRealNetWorthCents: roundedBalanceCents,
        fiTargetCents: fiTargetNumberCents,
      });
    }
  }

  const months = yearsUntilTargetAge * 12;
  let monthlyRequiredCents = 0;
  if (fiTargetNumberCents > startNetWorthCents) {
    if (Math.abs(realMonthlyRate) < 1e-7) {
      monthlyRequiredCents = Math.round((fiTargetNumberCents - startNetWorthCents) / months);
    } else {
      const fvCurrent = startNetWorthCents * Math.pow(1 + realMonthlyRate, months);
      const remaining = Math.max(0, fiTargetNumberCents - fvCurrent);
      const annuityFactor = (Math.pow(1 + realMonthlyRate, months) - 1) / realMonthlyRate;
      monthlyRequiredCents = Math.round(remaining / annuityFactor);
    }
  }

  return {
    fiTargetNumberCents,
    realAnnualReturnPct: Math.round(realAnnualDecimal * 100 * 100) / 100,
    projectedYearsToFi,
    projectedFiAge: projectedYearsToFi !== null ? input.currentAge + projectedYearsToFi : null,
    projectedNetWorthAtTargetAgeCents,
    onTrackForTargetAge: projectedNetWorthAtTargetAgeCents >= fiTargetNumberCents,
    monthlyRequiredForTargetAgeCents: Math.max(0, monthlyRequiredCents),
    yearlyPath,
  };
}
