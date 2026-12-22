export type EcoTab = 'overview' | 'transactions' | 'savings' | 'debt' | 'simulator' | 'portfolio';

export const INCOME_CATEGORIES = ['Salary', 'Freelance', 'Business', 'Investments', 'Other'];
export const EXPENSE_CATEGORIES = [
  'Housing',
  'Food',
  'Transportation',
  'Education',
  'Entertainment',
  'Subscriptions',
  'Health',
  'Other',
];

export interface EconomicSummary {
  totalAssetsCents: number;
  manualLiabilitiesCents: number;
  netWorthCents: number;
  portfolioValueCents: number;
  portfolioCostCents: number;
  portfolioGainCents: number;
  savingsValueCents: number;
  liquidBufferCents: number;
  runwayMonths: number | null;
  debtToAssetPct: number;
  monthlyIncomeCents: number;
  monthlyExpensesCents: number;
  monthlySavingsCents: number;
  savingsRate: number;
  yearlyIncomeCents: number;
  yearlyExpensesCents: number;
  totalBudgetedCents: number;
  budgetUsedPct: number;
  expensesByCategory: Array<{
    category: string;
    displayCategory: string;
    actualCents: number;
    budgetCents: number;
    pct: number;
  }>;
}
