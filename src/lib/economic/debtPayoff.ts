import type {
  AppLanguage,
  DebtAccountItem,
  DebtPayoffStrategy,
  NetWorthItem,
} from '../../types/domain.ts';
import { shiftMonthKey } from '../utils/day.ts';
import { sumCents } from '../utils/money.ts';

export const DEBT_CATEGORIES = [
  'Credit Card',
  'Auto Loan',
  'Student Loan',
  'Personal Loan',
  'Mortgage',
  'Medical / Tax',
  'Other',
] as const;

export interface DebtStarterPackTemplate {
  id: string;
  labels: Record<AppLanguage, string>;
  debts: Array<{
    name: Record<AppLanguage, string>;
    category: string;
    balanceCents: number;
    aprBps: number;
    minPaymentCents: number;
  }>;
}

export const DEBT_STARTER_PACKS: DebtStarterPackTemplate[] = [
  {
    id: 'balanced-multi-debt',
    labels: {
      en: 'Credit Card + Auto + Student Sample',
      es: 'Ejemplo Tarjeta + Auto + Estudios',
      pt: 'Exemplo Cartão + Auto + Estudantil',
      fr: 'Exemple Carte + Auto + Étudiant',
      de: 'Beispiel Kreditkarte + Auto + Studium',
      it: 'Esempio Carta + Auto + Studio',
    },
    debts: [
      {
        name: {
          en: 'Rewards Credit Card',
          es: 'Tarjeta de Crédito',
          pt: 'Cartão de Crédito',
          fr: 'Carte de Crédit',
          de: 'Kreditkarte',
          it: 'Carta di Credito',
        },
        category: 'Credit Card',
        balanceCents: 420000,
        aprBps: 2190,
        minPaymentCents: 13000,
      },
      {
        name: {
          en: 'Store Financing Card',
          es: 'Tarjeta Departamental',
          pt: 'Cartão Parcelado',
          fr: 'Crédit Renouvelable',
          de: 'Ratenkauf / Karte',
          it: 'Carta Rateale',
        },
        category: 'Credit Card',
        balanceCents: 145000,
        aprBps: 1790,
        minPaymentCents: 5500,
      },
      {
        name: {
          en: 'Auto Loan',
          es: 'Préstamo Vehículo',
          pt: 'Financiamento Veículo',
          fr: 'Crédit Auto',
          de: 'Autokredit',
          it: 'Prestito Auto',
        },
        category: 'Auto Loan',
        balanceCents: 1180000,
        aprBps: 640,
        minPaymentCents: 28500,
      },
      {
        name: {
          en: 'Student Loan',
          es: 'Préstamo Universitario',
          pt: 'Financiamento Estudantil',
          fr: 'Prêt Étudiant',
          de: 'Studienkredit',
          it: 'Prestito Studio',
        },
        category: 'Student Loan',
        balanceCents: 890000,
        aprBps: 490,
        minPaymentCents: 11500,
      },
    ],
  },
];

export function inferDebtTermsForLiability(
  item: Pick<NetWorthItem, 'name' | 'category' | 'amountCents'>
): {
  category: string;
  aprBps: number;
  minPaymentCents: number;
} {
  const haystack = `${item.category} ${item.name}`.toLowerCase();
  const balance = Math.max(100, item.amountCents);

  if (/card|tarjeta|cart[aã]o|carte|kreditkarte|carta/.test(haystack)) {
    return {
      category: 'Credit Card',
      aprBps: 2190,
      minPaymentCents: Math.max(2500, Math.round(balance * 0.03)),
    };
  }
  if (/auto|car|vehicle|veh[ií]culo|coche|carro|voiture/.test(haystack)) {
    return {
      category: 'Auto Loan',
      aprBps: 650,
      minPaymentCents: Math.max(5000, Math.round(balance * 0.022)),
    };
  }
  if (/student|study|educa|tuition|estudi|univers/.test(haystack)) {
    return {
      category: 'Student Loan',
      aprBps: 520,
      minPaymentCents: Math.max(3500, Math.round(balance * 0.012)),
    };
  }
  if (/mortgage|home|house|hipoteca|vivienda|im[oó]vel|maison|haus|mutuo/.test(haystack)) {
    return {
      category: 'Mortgage',
      aprBps: 620,
      minPaymentCents: Math.max(20000, Math.round(balance * 0.007)),
    };
  }
  if (/medical|tax|m[eé]dic|impuesto/.test(haystack)) {
    return {
      category: 'Medical / Tax',
      aprBps: 400,
      minPaymentCents: Math.max(2500, Math.round(balance * 0.025)),
    };
  }

  return {
    category: 'Personal Loan',
    aprBps: 1150,
    minPaymentCents: Math.max(3500, Math.round(balance * 0.028)),
  };
}

export interface DebtPayoffMilestone {
  debtId: number;
  name: string;
  category: string;
  startingBalanceCents: number;
  aprBps: number;
  minPaymentCents: number;
  payoffMonthIndex: number | null;
  payoffMonthKey: string | null;
  totalInterestPaidCents: number;
  totalPaidCents: number;
  priorityOrder: number;
}

export interface DebtMonthlyPoint {
  monthIndex: number;
  monthKey: string;
  remainingBalanceCents: number;
  cumulativeInterestCents: number;
  cumulativePrincipalPaidCents: number;
  debtsRemainingCount: number;
}

export interface DebtPayoffPlanResult {
  strategy: DebtPayoffStrategy;
  totalStartingBalanceCents: number;
  totalMinPaymentCents: number;
  totalMonthlyBudgetCents: number;
  weightedAvgAprBps: number;
  monthsToPayoff: number;
  debtFreeMonthKey: string;
  totalInterestCents: number;
  totalPaidCents: number;
  stalled: boolean;
  firstPayoffMonthIndex: number | null;
  firstPayoffMonthKey: string | null;
  milestones: DebtPayoffMilestone[];
  timeline: DebtMonthlyPoint[];
}

export interface DebtStrategyComparison {
  avalanche: DebtPayoffPlanResult;
  snowball: DebtPayoffPlanResult;
  baselineMinOnly: DebtPayoffPlanResult;
  activePlan: DebtPayoffPlanResult;
  avalancheInterestSavingsCents: number;
  avalancheMonthsSavedVsSnowball: number;
  monthsSavedVsMinimum: number;
  interestSavedVsMinimumCents: number;
  chartSeries: Array<{
    monthIndex: number;
    monthKey: string;
    avalancheBalanceCents: number;
    snowballBalanceCents: number;
    baselineBalanceCents: number;
  }>;
}

export function sortDebtsByStrategy<T extends Pick<DebtAccountItem, 'id' | 'balanceCents' | 'aprBps'>>(
  debts: ReadonlyArray<T>,
  strategy: DebtPayoffStrategy
): T[] {
  const copy = [...debts];
  copy.sort((a, b) => {
    if (strategy === 'avalanche') {
      if (b.aprBps !== a.aprBps) return b.aprBps - a.aprBps;
      if (a.balanceCents !== b.balanceCents) return a.balanceCents - b.balanceCents;
      return a.id - b.id;
    }
    // Snowball: smallest remaining balance first
    if (a.balanceCents !== b.balanceCents) return a.balanceCents - b.balanceCents;
    if (b.aprBps !== a.aprBps) return b.aprBps - a.aprBps;
    return a.id - b.id;
  });
  return copy;
}

export function computeWeightedAprBps(debts: ReadonlyArray<Pick<DebtAccountItem, 'balanceCents' | 'aprBps'>>): number {
  const totalBalance = sumCents(debts.map((d) => Math.max(0, d.balanceCents)));
  if (totalBalance <= 0) return 0;
  let weightedSum = 0;
  for (const d of debts) {
    if (d.balanceCents > 0) {
      weightedSum += d.balanceCents * d.aprBps;
    }
  }
  return Math.round(weightedSum / totalBalance);
}

/**
 * Simulates debt amortization & rollover payments month-by-month in integer centavos.
 * Interest is compounded monthly as round(balance * (aprBps / 10000 / 12)).
 * Whenever an account reaches $0, its minimum payment rolls into the next priority target.
 */
export function simulateDebtPayoffPlan(params: {
  debts: ReadonlyArray<DebtAccountItem>;
  strategy: DebtPayoffStrategy;
  extraMonthlyCents: number;
  lumpSumCents?: number;
  startMonthKey: string;
  maxMonths?: number;
}): DebtPayoffPlanResult {
  const maxMonths = Math.max(12, Math.min(600, params.maxMonths ?? 480));
  const activeDebts = params.debts.filter((d) => d.active && d.balanceCents > 0);
  const totalStartingBalanceCents = sumCents(activeDebts.map((d) => d.balanceCents));
  const totalMinPaymentCents = sumCents(activeDebts.map((d) => Math.max(0, d.minPaymentCents)));
  const extraMonthlyCents = Math.max(0, Math.round(params.extraMonthlyCents));
  const lumpSumCents = Math.max(0, Math.round(params.lumpSumCents ?? 0));
  const totalMonthlyBudgetCents = totalMinPaymentCents + extraMonthlyCents;
  const weightedAvgAprBps = computeWeightedAprBps(activeDebts);

  if (activeDebts.length === 0) {
    return {
      strategy: params.strategy,
      totalStartingBalanceCents: 0,
      totalMinPaymentCents: 0,
      totalMonthlyBudgetCents: extraMonthlyCents,
      weightedAvgAprBps: 0,
      monthsToPayoff: 0,
      debtFreeMonthKey: params.startMonthKey,
      totalInterestCents: 0,
      totalPaidCents: 0,
      stalled: false,
      firstPayoffMonthIndex: null,
      firstPayoffMonthKey: null,
      milestones: [],
      timeline: [
        {
          monthIndex: 0,
          monthKey: params.startMonthKey,
          remainingBalanceCents: 0,
          cumulativeInterestCents: 0,
          cumulativePrincipalPaidCents: 0,
          debtsRemainingCount: 0,
        },
      ],
    };
  }

  const ordered = sortDebtsByStrategy(activeDebts, params.strategy);
  const state = ordered.map((d, idx) => ({
    id: d.id,
    name: d.name,
    category: d.category,
    startingBalanceCents: d.balanceCents,
    balanceCents: d.balanceCents,
    aprBps: Math.max(0, d.aprBps),
    minPaymentCents: Math.max(0, d.minPaymentCents),
    priorityOrder: idx + 1,
    totalInterestPaidCents: 0,
    totalPaidCents: 0,
    payoffMonthIndex: null as number | null,
    payoffMonthKey: null as string | null,
  }));

  let cumulativeInterestCents = 0;
  let cumulativePrincipalPaidCents = 0;
  let totalPaidCents = 0;
  let firstPayoffMonthIndex: number | null = null;
  let firstPayoffMonthKey: string | null = null;

  const timeline: DebtMonthlyPoint[] = [
    {
      monthIndex: 0,
      monthKey: params.startMonthKey,
      remainingBalanceCents: totalStartingBalanceCents,
      cumulativeInterestCents: 0,
      cumulativePrincipalPaidCents: 0,
      debtsRemainingCount: state.length,
    },
  ];

  let monthIndex = 0;
  let stalled = false;

  while (monthIndex < maxMonths) {
    const open = state.filter((d) => d.balanceCents > 0);
    if (open.length === 0) break;

    monthIndex += 1;
    const monthKey = shiftMonthKey(params.startMonthKey, monthIndex);

    // 1. Accrue monthly interest
    for (const debt of open) {
      const interest =
        debt.aprBps > 0 ? Math.round((debt.balanceCents * debt.aprBps) / 120_000) : 0;
      debt.balanceCents += interest;
      debt.totalInterestPaidCents += interest;
      cumulativeInterestCents += interest;
    }

    const budgetThisMonth = totalMonthlyBudgetCents + (monthIndex === 1 ? lumpSumCents : 0);
    let remainingBudget = budgetThisMonth;

    // 2. Apply required minimum payments to all open debts (capped at remaining balance)
    for (const debt of open) {
      if (remainingBudget <= 0) break;
      const minDue = Math.min(debt.balanceCents, debt.minPaymentCents, remainingBudget);
      debt.balanceCents -= minDue;
      debt.totalPaidCents += minDue;
      totalPaidCents += minDue;
      remainingBudget -= minDue;
    }

    // 3. Roll over leftover extra + freed minimums onto highest-priority remaining debts
    if (remainingBudget > 0) {
      for (const debt of open) {
        if (debt.balanceCents <= 0 || remainingBudget <= 0) continue;
        const extraApplied = Math.min(debt.balanceCents, remainingBudget);
        debt.balanceCents -= extraApplied;
        debt.totalPaidCents += extraApplied;
        totalPaidCents += extraApplied;
        remainingBudget -= extraApplied;
      }
    }

    // 4. Record any newly paid-off milestones this month
    for (const debt of state) {
      if (debt.balanceCents === 0 && debt.payoffMonthIndex === null) {
        debt.payoffMonthIndex = monthIndex;
        debt.payoffMonthKey = monthKey;
        if (firstPayoffMonthIndex === null) {
          firstPayoffMonthIndex = monthIndex;
          firstPayoffMonthKey = monthKey;
        }
      }
    }

    const remainingTotal = sumCents(state.map((d) => d.balanceCents));
    cumulativePrincipalPaidCents = Math.max(0, totalStartingBalanceCents - remainingTotal);
    const debtsRemainingCount = state.filter((d) => d.balanceCents > 0).length;

    timeline.push({
      monthIndex,
      monthKey,
      remainingBalanceCents: remainingTotal,
      cumulativeInterestCents,
      cumulativePrincipalPaidCents,
      debtsRemainingCount,
    });

    if (remainingTotal === 0) break;

    // Detect negative amortization or zero-budget stall early
    if (budgetThisMonth === 0 && monthIndex >= 1) {
      stalled = true;
      break;
    }
    if (monthIndex >= 2 && remainingTotal > totalStartingBalanceCents * 1.5 && monthIndex >= 24) {
      stalled = true;
      break;
    }
  }

  if (state.some((d) => d.balanceCents > 0)) {
    stalled = true;
  }

  const lastPoint = timeline[timeline.length - 1];
  const monthsToPayoff = stalled ? maxMonths : monthIndex;
  const debtFreeMonthKey = lastPoint?.monthKey ?? params.startMonthKey;

  return {
    strategy: params.strategy,
    totalStartingBalanceCents,
    totalMinPaymentCents,
    totalMonthlyBudgetCents,
    weightedAvgAprBps,
    monthsToPayoff,
    debtFreeMonthKey,
    totalInterestCents: cumulativeInterestCents,
    totalPaidCents,
    stalled,
    firstPayoffMonthIndex,
    firstPayoffMonthKey,
    milestones: state.map((d) => ({
      debtId: d.id,
      name: d.name,
      category: d.category,
      startingBalanceCents: d.startingBalanceCents,
      aprBps: d.aprBps,
      minPaymentCents: d.minPaymentCents,
      payoffMonthIndex: d.payoffMonthIndex,
      payoffMonthKey: d.payoffMonthKey,
      totalInterestPaidCents: d.totalInterestPaidCents,
      totalPaidCents: d.totalPaidCents,
      priorityOrder: d.priorityOrder,
    })),
    timeline,
  };
}

export function compareDebtPayoffStrategies(params: {
  debts: ReadonlyArray<DebtAccountItem>;
  activeStrategy: DebtPayoffStrategy;
  extraMonthlyCents: number;
  lumpSumCents?: number;
  startMonthKey: string;
}): DebtStrategyComparison {
  const avalanche = simulateDebtPayoffPlan({
    debts: params.debts,
    strategy: 'avalanche',
    extraMonthlyCents: params.extraMonthlyCents,
    lumpSumCents: params.lumpSumCents,
    startMonthKey: params.startMonthKey,
  });

  const snowball = simulateDebtPayoffPlan({
    debts: params.debts,
    strategy: 'snowball',
    extraMonthlyCents: params.extraMonthlyCents,
    lumpSumCents: params.lumpSumCents,
    startMonthKey: params.startMonthKey,
  });

  const baselineMinOnly = simulateDebtPayoffPlan({
    debts: params.debts,
    strategy: 'avalanche',
    extraMonthlyCents: 0,
    lumpSumCents: 0,
    startMonthKey: params.startMonthKey,
  });

  const activePlan = params.activeStrategy === 'snowball' ? snowball : avalanche;

  // Build aligned chart trajectory up to the longest non-baseline (or capped baseline) horizon
  const maxAcceleratedMonths = Math.max(avalanche.timeline.length, snowball.timeline.length);
  const maxChartPoints = Math.min(
    baselineMinOnly.timeline.length,
    Math.max(maxAcceleratedMonths + 6, maxAcceleratedMonths)
  );

  const chartSeries: DebtStrategyComparison['chartSeries'] = [];
  for (let i = 0; i < maxChartPoints; i++) {
    const basePt = baselineMinOnly.timeline[i];
    const avPt = avalanche.timeline[i];
    const snPt = snowball.timeline[i];
    const monthKey =
      avPt?.monthKey ?? snPt?.monthKey ?? basePt?.monthKey ?? shiftMonthKey(params.startMonthKey, i);
    chartSeries.push({
      monthIndex: i,
      monthKey,
      avalancheBalanceCents: avPt ? avPt.remainingBalanceCents : 0,
      snowballBalanceCents: snPt ? snPt.remainingBalanceCents : 0,
      baselineBalanceCents: basePt ? basePt.remainingBalanceCents : 0,
    });
  }

  return {
    avalanche,
    snowball,
    baselineMinOnly,
    activePlan,
    avalancheInterestSavingsCents: snowball.totalInterestCents - avalanche.totalInterestCents,
    avalancheMonthsSavedVsSnowball: snowball.monthsToPayoff - avalanche.monthsToPayoff,
    monthsSavedVsMinimum: Math.max(0, baselineMinOnly.monthsToPayoff - activePlan.monthsToPayoff),
    interestSavedVsMinimumCents: Math.max(
      0,
      baselineMinOnly.totalInterestCents - activePlan.totalInterestCents
    ),
    chartSeries,
  };
}
