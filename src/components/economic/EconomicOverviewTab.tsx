import React from 'react';
import { useAuth } from '../../contexts/AuthContext.tsx';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import type { TemplateLang } from '../../lib/economic/financeTemplates.ts';
import type { EconomicTranslations } from '../../lib/i18n/bundles/economic.ts';
import { formatCents } from '../../lib/utils/format.ts';
import { MetricRing } from '../ui/Primitives.tsx';
import { CashflowForecastCard } from './CashflowForecastCard.tsx';
import { MonthlyBudgetBreakdownSection } from './MonthlyBudgetBreakdownSection.tsx';
import { MonthlySpendingTrendsChart } from './MonthlySpendingTrendsChart.tsx';
import { NetWorthTrackerSection } from './NetWorthTrackerSection.tsx';
import { QuickCashflowBar } from './QuickCashflowBar.tsx';
import type { EconomicSummary } from './economicCopy.ts';

interface EconomicOverviewTabProps {
  c: EconomicTranslations;
  lang: TemplateLang;
  currency: string;
  monthKey: string;
  summary: EconomicSummary;
  onOpenTransactions: () => void;
  onOpenPortfolio: () => void;
  onOpenSavings: () => void;
  onOpenImport: (mode: 'receipt' | 'csv') => void;
  onNotice: (msg: string | null) => void;
  onError: (msg: string | null) => void;
}

export const EconomicOverviewTab: React.FC<EconomicOverviewTabProps> = ({
  c,
  lang,
  currency,
  monthKey,
  summary,
  onOpenTransactions,
  onOpenPortfolio,
  onOpenSavings,
  onOpenImport,
  onNotice,
  onError,
}) => {
  const { data, ensureDomainHistory, historyLoading } = useAuth();
  const { language } = useAppPreferences();

  if (!data) return null;

  const runwayPct =
    summary.runwayMonths !== null ? Math.min(100, Math.round((summary.runwayMonths / 6) * 100)) : 0;
  const budgetRingPct =
    summary.totalBudgetedCents > 0 ? Math.min(100, summary.budgetUsedPct) : Math.max(0, Math.min(100, summary.savingsRate));
  const portfolioSharePct =
    summary.totalAssetsCents > 0
      ? Math.min(100, Math.round((summary.portfolioValueCents / summary.totalAssetsCents) * 100))
      : 0;

  return (
    <div className="space-y-6">
      {/* Clickable 4-KPI Strip with MetricRings */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <button
          type="button"
          onClick={onOpenPortfolio}
          style={{ boxShadow: 'var(--pe-card-shadow)' }}
          className="text-left p-4 sm:p-5 bg-[var(--pe-surface)] border border-[var(--pe-border)] hover:border-teal-deep/50 dark:hover:border-teal-muted/50 rounded-2xl transition-colors min-w-0 flex flex-col justify-between gap-2"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[var(--pe-text-muted)] truncate">
              {c.stats.netWorth}
            </span>
            <MetricRing
              percent={runwayPct}
              size={28}
              strokeWidth={3}
              colorVar="var(--pe-accent-teal)"
            />
          </div>
          <div>
            <div className="font-display text-xl sm:text-2xl font-semibold tabular-nums tracking-tight text-[var(--pe-text)] truncate">
              {formatCents(summary.netWorthCents, currency, language)}
            </div>
            <div className="mt-1 text-xs text-[var(--pe-text-muted)] tabular-nums truncate">
              {summary.runwayMonths !== null
                ? `${summary.runwayMonths} ${c.stats.months} ${c.stats.runway}`
                : `${formatCents(summary.totalAssetsCents, currency, language)} · -${formatCents(summary.manualLiabilitiesCents, currency, language)}`}
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={onOpenTransactions}
          style={{ boxShadow: 'var(--pe-card-shadow)' }}
          className="text-left p-4 sm:p-5 bg-[var(--pe-surface)] border border-[var(--pe-border)] hover:border-teal-deep/50 dark:hover:border-teal-muted/50 rounded-2xl transition-colors min-w-0 flex flex-col justify-between gap-2"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[var(--pe-text-muted)] truncate">
              {c.stats.monthlyCashflow}
            </span>
            <MetricRing
              percent={summary.monthlyIncomeCents > 0 ? Math.min(100, Math.round((summary.monthlyExpensesCents / summary.monthlyIncomeCents) * 100)) : 0}
              size={28}
              strokeWidth={3}
              colorVar={
                summary.monthlySavingsCents >= 0
                  ? 'var(--pe-accent-emerald)'
                  : 'var(--pe-accent-amber)'
              }
            />
          </div>
          <div>
            <div
              className={`font-display text-xl sm:text-2xl font-semibold tabular-nums tracking-tight truncate ${
                summary.monthlySavingsCents >= 0
                  ? 'text-[#15803D] dark:text-[#3DD68C]'
                  : 'text-[#B45309] dark:text-amber-accent'
              }`}
            >
              {formatCents(summary.monthlySavingsCents, currency, language)}
            </div>
            <div className="mt-1 text-xs text-[var(--pe-text-muted)] tabular-nums truncate">
              +{formatCents(summary.monthlyIncomeCents, currency, language)} · -{formatCents(summary.monthlyExpensesCents, currency, language)}
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={onOpenSavings}
          style={{ boxShadow: 'var(--pe-card-shadow)' }}
          className="text-left p-4 sm:p-5 bg-[var(--pe-surface)] border border-[var(--pe-border)] hover:border-teal-deep/50 dark:hover:border-teal-muted/50 rounded-2xl transition-colors min-w-0 flex flex-col justify-between gap-2"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[var(--pe-text-muted)] truncate">
              {c.stats.savingsRate}
            </span>
            <MetricRing
              percent={budgetRingPct}
              size={28}
              strokeWidth={3}
              colorVar={
                summary.budgetUsedPct > 100
                  ? 'var(--pe-accent-amber)'
                  : 'var(--pe-accent-blue)'
              }
            />
          </div>
          <div>
            <div className="font-display text-xl sm:text-2xl font-semibold tabular-nums tracking-tight text-[var(--pe-text)] truncate">
              {summary.savingsRate}%
            </div>
            <div className="mt-1 text-xs text-[var(--pe-text-muted)] tabular-nums truncate">
              {summary.totalBudgetedCents > 0
                ? `${summary.budgetUsedPct}% ${c.stats.budgetPace}`
                : formatCents(summary.yearlyIncomeCents - summary.yearlyExpensesCents, currency, language)}
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={onOpenPortfolio}
          style={{ boxShadow: 'var(--pe-card-shadow)' }}
          className="text-left p-4 sm:p-5 bg-[var(--pe-surface)] border border-[var(--pe-border)] hover:border-teal-deep/50 dark:hover:border-teal-muted/50 rounded-2xl transition-colors min-w-0 flex flex-col justify-between gap-2"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[var(--pe-text-muted)] truncate">
              {c.stats.portfolio}
            </span>
            <MetricRing
              percent={portfolioSharePct}
              size={28}
              strokeWidth={3}
              colorVar="var(--pe-accent-blue)"
            />
          </div>
          <div>
            <div className="font-display text-xl sm:text-2xl font-semibold tabular-nums tracking-tight text-[var(--pe-text)] truncate">
              {formatCents(summary.portfolioValueCents, currency, language)}
            </div>
            <div className="mt-1 text-xs text-[var(--pe-text-muted)] tabular-nums truncate">
              P/L: {summary.portfolioGainCents >= 0 ? '+' : ''}
              {formatCents(summary.portfolioGainCents, currency, language)}
            </div>
          </div>
        </button>
      </div>

      {/* Inline 2-tap Quick Cashflow Bar + Receipt/CSV trigger */}
      <QuickCashflowBar
        currency={currency}
        categoryNames={c.categoryNames}
        onOpenImport={onOpenImport}
        onNotice={onNotice}
        onError={onError}
      />

      {/* Interactive Net Worth & Cashflow Forecast */}
      <CashflowForecastCard
        currency={currency}
        monthKey={monthKey}
        currentNetWorthCents={summary.netWorthCents}
        monthlyIncomeCents={summary.monthlyIncomeCents}
        monthlyExpenseCents={summary.monthlyExpensesCents}
      />

      <NetWorthTrackerSection
        c={c}
        lang={lang}
        currency={currency}
        monthlyExpensesCents={summary.monthlyExpensesCents}
        onOpenPortfolio={onOpenPortfolio}
        onOpenSavings={onOpenSavings}
        onNotice={onNotice}
        onError={onError}
      />

      <MonthlyBudgetBreakdownSection
        c={c}
        currency={currency}
        onOpenTransactions={onOpenTransactions}
        onNotice={onNotice}
        onError={onError}
      />

      <MonthlySpendingTrendsChart
        transactions={data.transactions}
        currency={currency}
        onLogTransactions={onOpenTransactions}
        onWindowChange={(win) => {
          if (win === 12) {
            void ensureDomainHistory('economic', { days: 400 });
          }
        }}
        loadingHistory={historyLoading.economic}
      />
    </div>
  );
};
