import type { BudgetItem, TransactionItem } from '../../types/domain.ts';
import { addCents, sumCents } from '../utils/money.ts';

export type CategoryBudgetStatus =
  | 'on_track'
  | 'near_limit'
  | 'over_budget'
  | 'unbudgeted'
  | 'unused';

export type MonthPeriodState = 'current' | 'past' | 'future';

export interface CategoryBreakdownRow {
  category: string;
  displayCategory: string;
  colorHex: string;
  actualCents: number;
  budgetCents: number;
  remainingCents: number;
  shareOfSpendPct: number;
  budgetUsedPct: number | null;
  txCount: number;
  recurringCents: number;
  discretionaryCents: number;
  status: CategoryBudgetStatus;
}

export interface MonthPacingSummary {
  periodState: MonthPeriodState;
  daysInMonth: number;
  elapsedDays: number;
  remainingDays: number;
  elapsedMonthPct: number;
  dailyAvgSpentCents: number;
  projectedMonthEndCents: number;
  recommendedDailyAllowanceCents: number | null;
}

export interface MonthlyBudgetOverview {
  monthKey: string;
  totalBudgetedCents: number;
  totalSpentCents: number;
  budgetedSpentCents: number;
  unbudgetedSpentCents: number;
  remainingBudgetCents: number;
  utilizationPct: number;
  recurringTotalCents: number;
  discretionaryTotalCents: number;
  totalTxCount: number;
  rows: CategoryBreakdownRow[];
  expenseSlices: CategoryBreakdownRow[];
  topCategory: CategoryBreakdownRow | null;
  statusCounts: {
    onTrack: number;
    nearLimit: number;
    overBudget: number;
    unbudgeted: number;
    unused: number;
  };
  pacing: MonthPacingSummary;
}

const KNOWN_CATEGORY_COLORS: Record<string, string> = {
  Housing: '#0D7A5F',
  Food: '#2563EB',
  Transportation: '#D97706',
  Education: '#7C3AED',
  Entertainment: '#DB2777',
  Subscriptions: '#0891B2',
  Health: '#16A34A',
  Other: '#64748B',
};

const FALLBACK_CATEGORY_PALETTE = [
  '#0D7A5F',
  '#2563EB',
  '#D97706',
  '#7C3AED',
  '#DB2777',
  '#0891B2',
  '#16A34A',
  '#64748B',
  '#EA580C',
  '#4F46E5',
];

const MONTH_KEY_RE = /^\d{4}-(0[1-9]|1[0-2])$/;

export function isValidMonthKey(value: string): boolean {
  return MONTH_KEY_RE.test(value);
}

export function getCategoryColorHex(category: string, index = 0): string {
  const known = KNOWN_CATEGORY_COLORS[category];
  if (known) return known;
  return FALLBACK_CATEGORY_PALETTE[Math.abs(index) % FALLBACK_CATEGORY_PALETTE.length] ?? '#0D7A5F';
}

export function getDaysInMonth(monthKey: string): number {
  if (!isValidMonthKey(monthKey)) return 30;
  const [yStr, mStr] = monthKey.split('-');
  const year = Number(yStr);
  const month = Number(mStr);
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export function getAvailableBudgetMonths(
  transactions: ReadonlyArray<Pick<TransactionItem, 'occurredOn' | 'type'>>,
  budgets: ReadonlyArray<Pick<BudgetItem, 'monthKey'>>,
  activeMonthKey: string
): string[] {
  const months = new Set<string>();
  if (isValidMonthKey(activeMonthKey)) {
    months.add(activeMonthKey);
  }
  for (const tx of transactions) {
    if (tx.type !== 'expense') continue;
    const mk = tx.occurredOn.slice(0, 7);
    if (isValidMonthKey(mk)) {
      months.add(mk);
    }
  }
  for (const b of budgets) {
    if (isValidMonthKey(b.monthKey)) {
      months.add(b.monthKey);
    }
  }
  return Array.from(months).sort((a, b) => b.localeCompare(a));
}

export function computeMonthPacing(params: {
  monthKey: string;
  currentMonthKey: string;
  todayIso: string;
  totalSpentCents: number;
  totalBudgetedCents: number;
}): MonthPacingSummary {
  const { monthKey, currentMonthKey, todayIso, totalSpentCents, totalBudgetedCents } = params;
  const daysInMonth = getDaysInMonth(monthKey);

  let periodState: MonthPeriodState = 'current';
  if (monthKey < currentMonthKey) {
    periodState = 'past';
  } else if (monthKey > currentMonthKey) {
    periodState = 'future';
  }

  let elapsedDays = daysInMonth;
  if (periodState === 'future') {
    elapsedDays = 0;
  } else if (periodState === 'current') {
    const dayPart = todayIso.startsWith(monthKey) ? Number(todayIso.slice(8, 10)) : 1;
    const safeDay = Number.isFinite(dayPart) && dayPart >= 1 ? dayPart : 1;
    elapsedDays = Math.min(daysInMonth, Math.max(1, safeDay));
  }

  const remainingDays = Math.max(0, daysInMonth - elapsedDays);
  const elapsedMonthPct = daysInMonth > 0 ? Math.round((elapsedDays / daysInMonth) * 100) : 0;
  const dailyAvgSpentCents =
    elapsedDays > 0 ? Math.round(totalSpentCents / elapsedDays) : 0;

  let projectedMonthEndCents = totalSpentCents;
  if (periodState === 'current' && elapsedDays > 0) {
    projectedMonthEndCents = Math.round((totalSpentCents / elapsedDays) * daysInMonth);
  } else if (periodState === 'future') {
    projectedMonthEndCents = 0;
  }

  const recommendedDailyAllowanceCents =
    periodState !== 'past' && totalBudgetedCents > 0 && remainingDays > 0
      ? Math.max(0, Math.round((totalBudgetedCents - totalSpentCents) / remainingDays))
      : null;

  return {
    periodState,
    daysInMonth,
    elapsedDays,
    remainingDays,
    elapsedMonthPct,
    dailyAvgSpentCents,
    projectedMonthEndCents,
    recommendedDailyAllowanceCents,
  };
}

export function computeMonthlyBudgetOverview(params: {
  transactions: ReadonlyArray<TransactionItem>;
  budgets: ReadonlyArray<BudgetItem>;
  monthKey: string;
  currentMonthKey: string;
  todayIso: string;
  categoryNames: Record<string, string>;
  knownCategories: ReadonlyArray<string>;
}): MonthlyBudgetOverview {
  const {
    transactions,
    budgets,
    monthKey,
    currentMonthKey,
    todayIso,
    categoryNames,
    knownCategories,
  } = params;

  const expenseAgg = new Map<
    string,
    { actualCents: number; recurringCents: number; txCount: number }
  >();
  const budgetMap = new Map<string, number>();

  for (const tx of transactions) {
    if (tx.type !== 'expense' || !tx.occurredOn.startsWith(monthKey)) continue;
    const current = expenseAgg.get(tx.category) ?? {
      actualCents: 0,
      recurringCents: 0,
      txCount: 0,
    };
    expenseAgg.set(tx.category, {
      actualCents: addCents(current.actualCents, tx.amountCents),
      recurringCents: tx.isRecurring
        ? addCents(current.recurringCents, tx.amountCents)
        : current.recurringCents,
      txCount: current.txCount + 1,
    });
  }

  for (const b of budgets) {
    if (b.monthKey !== monthKey) continue;
    const prev = budgetMap.get(b.category) ?? 0;
    budgetMap.set(b.category, Math.max(prev, b.monthlyLimitCents));
  }

  const orderedCategories: string[] = [];
  const seen = new Set<string>();

  for (const cat of knownCategories) {
    if (!seen.has(cat)) {
      seen.add(cat);
      orderedCategories.push(cat);
    }
  }

  const extraCategories = Array.from(
    new Set([...expenseAgg.keys(), ...budgetMap.keys()])
  )
    .filter((cat) => !seen.has(cat))
    .sort((a, b) => a.localeCompare(b));

  for (const cat of extraCategories) {
    orderedCategories.push(cat);
  }

  const totalSpentCents = sumCents(
    Array.from(expenseAgg.values()).map((entry) => entry.actualCents)
  );
  const recurringTotalCents = sumCents(
    Array.from(expenseAgg.values()).map((entry) => entry.recurringCents)
  );
  const totalTxCount = Array.from(expenseAgg.values()).reduce(
    (acc, entry) => acc + entry.txCount,
    0
  );

  const rawRows: CategoryBreakdownRow[] = [];

  orderedCategories.forEach((category, idx) => {
    const agg = expenseAgg.get(category) ?? {
      actualCents: 0,
      recurringCents: 0,
      txCount: 0,
    };
    const budgetCents = budgetMap.get(category) ?? 0;

    if (agg.actualCents <= 0 && budgetCents <= 0) return;

    const remainingCents = budgetCents - agg.actualCents;
    const shareOfSpendPct =
      totalSpentCents > 0
        ? Math.round((agg.actualCents / totalSpentCents) * 1000) / 10
        : 0;
    const budgetUsedPct =
      budgetCents > 0 ? Math.round((agg.actualCents / budgetCents) * 100) : null;

    let status: CategoryBudgetStatus = 'on_track';
    if (budgetCents === 0) {
      status = 'unbudgeted';
    } else if (agg.actualCents > budgetCents) {
      status = 'over_budget';
    } else if (agg.actualCents === 0) {
      status = 'unused';
    } else if (agg.actualCents >= budgetCents * 0.85) {
      status = 'near_limit';
    }

    rawRows.push({
      category,
      displayCategory: categoryNames[category] || category,
      colorHex: getCategoryColorHex(category, idx),
      actualCents: agg.actualCents,
      budgetCents,
      remainingCents,
      shareOfSpendPct,
      budgetUsedPct,
      txCount: agg.txCount,
      recurringCents: agg.recurringCents,
      discretionaryCents: Math.max(0, agg.actualCents - agg.recurringCents),
      status,
    });
  });

  const rows = [...rawRows].sort((a, b) => {
    if (b.actualCents !== a.actualCents) return b.actualCents - a.actualCents;
    return b.budgetCents - a.budgetCents;
  });

  const expenseSlices = rows.filter((row) => row.actualCents > 0);
  const totalBudgetedCents = sumCents(rows.map((row) => row.budgetCents));
  const budgetedSpentCents = sumCents(
    rows.filter((row) => row.budgetCents > 0).map((row) => row.actualCents)
  );
  const unbudgetedSpentCents = Math.max(0, totalSpentCents - budgetedSpentCents);
  const remainingBudgetCents = totalBudgetedCents - totalSpentCents;
  const utilizationPct =
    totalBudgetedCents > 0
      ? Math.round((totalSpentCents / totalBudgetedCents) * 100)
      : 0;

  const statusCounts = {
    onTrack: rows.filter((r) => r.status === 'on_track').length,
    nearLimit: rows.filter((r) => r.status === 'near_limit').length,
    overBudget: rows.filter((r) => r.status === 'over_budget').length,
    unbudgeted: rows.filter((r) => r.status === 'unbudgeted').length,
    unused: rows.filter((r) => r.status === 'unused').length,
  };

  const pacing = computeMonthPacing({
    monthKey,
    currentMonthKey,
    todayIso,
    totalSpentCents,
    totalBudgetedCents,
  });

  return {
    monthKey,
    totalBudgetedCents,
    totalSpentCents,
    budgetedSpentCents,
    unbudgetedSpentCents,
    remainingBudgetCents,
    utilizationPct,
    recurringTotalCents,
    discretionaryTotalCents: Math.max(0, totalSpentCents - recurringTotalCents),
    totalTxCount,
    rows,
    expenseSlices,
    topCategory: expenseSlices[0] ?? null,
    statusCounts,
    pacing,
  };
}
