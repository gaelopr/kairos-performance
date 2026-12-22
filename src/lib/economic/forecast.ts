import { addCents, multiplyCentsByFactor } from '../utils/money.ts';

export interface ForecastInput {
  currentNetWorthCents: number;
  monthlyIncomeCents: number;
  monthlyExpenseCents: number;
  incomeAdjustPct: number; // -50 .. +100
  expenseTrimPct: number; // 0 .. 50
  expectedAnnualReturnPct: number; // 0 .. 15
  horizonMonths: number; // 6 | 12 | 24 | 60
  currentMonthKey: string; // YYYY-MM
}

export interface ForecastPoint {
  monthIndex: number;
  monthKey: string;
  baselineNetWorthCents: number;
  optimizedNetWorthCents: number;
  baselineCashflowCents: number;
  optimizedCashflowCents: number;
}

export interface ForecastSummary {
  points: ForecastPoint[];
  baselineMonthlyCashflowCents: number;
  optimizedMonthlyCashflowCents: number;
  monthlyBoostCents: number;
  endBaselineNetWorthCents: number;
  endOptimizedNetWorthCents: number;
  netWorthDeltaCents: number;
  optimizedSavingsRatePct: number;
  baselineSavingsRatePct: number;
  payoffMonthsToNextMilestone: number | null;
  nextMilestoneCents: number;
}

export function advanceMonthKey(monthKey: string, offsetMonths: number): string {
  const [yStr = '2026', mStr = '1'] = monthKey.split('-');
  const y = Number(yStr) || 2026;
  const m = (Number(mStr) || 1) - 1;
  const d = new Date(Date.UTC(y, m + offsetMonths, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
}

export function pickNextNetWorthMilestoneCents(currentNetWorthCents: number): number {
  const thresholds = [
    100_000, // 1,000
    500_000, // 5,000
    1_000_000, // 10,000
    2_500_000, // 25,000
    5_000_000, // 50,000
    10_000_000, // 100,000
    25_000_000, // 250,000
    50_000_000, // 500,000
    100_000_000, // 1,000,000
  ];
  for (const t of thresholds) {
    if (t > currentNetWorthCents) return t;
  }
  const step = 50_000_000;
  return (Math.floor(Math.max(0, currentNetWorthCents) / step) + 1) * step;
}

export function computeCashflowForecast(input: ForecastInput): ForecastSummary {
  const safeHorizon = Math.max(1, Math.min(120, Math.round(input.horizonMonths || 12)));
  const monthlyRate = Math.max(0, Math.min(0.25, input.expectedAnnualReturnPct / 100)) / 12;

  const baseIncome = Math.max(0, Math.round(input.monthlyIncomeCents));
  const baseExpense = Math.max(0, Math.round(input.monthlyExpenseCents));
  const optIncome = Math.max(
    0,
    multiplyCentsByFactor(baseIncome, 1 + Math.max(-0.5, Math.min(1.0, input.incomeAdjustPct / 100)))
  );
  const optExpense = Math.max(
    0,
    multiplyCentsByFactor(baseExpense, 1 - Math.max(0, Math.min(0.5, input.expenseTrimPct / 100)))
  );

  const baselineCashflowCents = baseIncome - baseExpense;
  const optimizedCashflowCents = optIncome - optExpense;
  const monthlyBoostCents = optimizedCashflowCents - baselineCashflowCents;

  const points: ForecastPoint[] = [];
  let baseNw = Math.round(input.currentNetWorthCents);
  let optNw = Math.round(input.currentNetWorthCents);
  const nextMilestoneCents = pickNextNetWorthMilestoneCents(input.currentNetWorthCents);
  let payoffMonthsToNextMilestone: number | null = null;

  points.push({
    monthIndex: 0,
    monthKey: input.currentMonthKey,
    baselineNetWorthCents: baseNw,
    optimizedNetWorthCents: optNw,
    baselineCashflowCents,
    optimizedCashflowCents,
  });

  for (let i = 1; i <= safeHorizon; i++) {
    const baseGrowth = baseNw > 0 ? Math.round(baseNw * monthlyRate) : 0;
    const optGrowth = optNw > 0 ? Math.round(optNw * monthlyRate) : 0;
    baseNw = addCents(addCents(baseNw, baseGrowth), baselineCashflowCents);
    optNw = addCents(addCents(optNw, optGrowth), optimizedCashflowCents);

    if (payoffMonthsToNextMilestone === null && optNw >= nextMilestoneCents) {
      payoffMonthsToNextMilestone = i;
    }

    points.push({
      monthIndex: i,
      monthKey: advanceMonthKey(input.currentMonthKey, i),
      baselineNetWorthCents: baseNw,
      optimizedNetWorthCents: optNw,
      baselineCashflowCents,
      optimizedCashflowCents,
    });
  }

  return {
    points,
    baselineMonthlyCashflowCents: baselineCashflowCents,
    optimizedMonthlyCashflowCents: optimizedCashflowCents,
    monthlyBoostCents,
    endBaselineNetWorthCents: baseNw,
    endOptimizedNetWorthCents: optNw,
    netWorthDeltaCents: optNw - baseNw,
    baselineSavingsRatePct: baseIncome > 0 ? Math.round((baselineCashflowCents / baseIncome) * 100) : 0,
    optimizedSavingsRatePct: optIncome > 0 ? Math.round((optimizedCashflowCents / optIncome) * 100) : 0,
    payoffMonthsToNextMilestone,
    nextMilestoneCents,
  };
}
