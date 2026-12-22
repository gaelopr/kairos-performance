import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Camera } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext.tsx';
import { useAppPreferences } from '../contexts/AppPreferencesContext.tsx';
import { currentMonthKey, formatCents } from '../lib/utils/format.ts';
import { multiplyCentsByFactor, sumCents } from '../lib/utils/money.ts';
import { ECONOMIC_UPGRADE_COPY } from '../lib/economic/upgradesCopy.ts';
import { SPRING_SNAPPY } from '../lib/motion/presets.ts';
import { AdBannerSlot } from '../components/ads/AdBannerSlot.tsx';
import { DebtPayoffTab } from '../components/economic/DebtPayoffTab.tsx';
import { EconomicOverviewTab } from '../components/economic/EconomicOverviewTab.tsx';
import { EconomicPortfolioTab } from '../components/economic/EconomicPortfolioTab.tsx';
import { EconomicSavingsTab } from '../components/economic/EconomicSavingsTab.tsx';
import { EconomicTransactionsTab } from '../components/economic/EconomicTransactionsTab.tsx';
import {
  type EcoTab,
  type EconomicSummary,
  EXPENSE_CATEGORIES,
} from '../components/economic/economicCopy.ts';
import { InvestmentSimulator } from '../components/economic/InvestmentSimulator.tsx';
import { QuickExpenseFab } from '../components/economic/QuickExpenseFab.tsx';
import { TransactionImportModal } from '../components/economic/TransactionImportModal.tsx';
import {
  consumePendingSubTab,
  subscribeSubTabNavigation,
} from '../components/layout/NavView.ts';

const ECO_TABS: readonly EcoTab[] = [
  'overview',
  'transactions',
  'savings',
  'debt',
  'simulator',
  'portfolio',
];

export const EconomicPage: React.FC = () => {
  const { data, ensureDomainHistory } = useAuth();
  const { language, timezone, t } = useAppPreferences();
  const c = t.economic;
  const up = ECONOMIC_UPGRADE_COPY[language];

  const [tab, setTab] = useState<EcoTab>(
    () => consumePendingSubTab('economic', ECO_TABS) ?? 'overview'
  );
  const [importOpen, setImportOpen] = useState(false);
  const [importMode, setImportMode] = useState<'receipt' | 'csv'>('receipt');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const openImport = (mode: 'receipt' | 'csv' = 'receipt') => {
    setImportMode(mode);
    setImportOpen(true);
  };

  useEffect(() => {
    return subscribeSubTabNavigation('economic', ECO_TABS, (subTab) => {
      setTab(subTab);
    });
  }, []);

  useEffect(() => {
    if (tab === 'overview') {
      void ensureDomainHistory('economic', { days: 365 });
    } else if (tab === 'transactions') {
      void ensureDomainHistory('economic', { all: true });
    }
  }, [tab, ensureDomainHistory]);

  const monthKey = currentMonthKey(timezone);
  const yearPrefix = monthKey.slice(0, 4);

  const summary = useMemo<EconomicSummary | null>(() => {
    if (!data) return null;
    const manualAssetsCents = sumCents(
      data.netWorthItems.filter((i) => i.itemType === 'asset').map((i) => i.amountCents)
    );
    const manualLiabilitiesCents = sumCents(
      data.netWorthItems.filter((i) => i.itemType === 'liability').map((i) => i.amountCents)
    );
    const portfolioValueCents = sumCents(
      data.holdings.map((h) => multiplyCentsByFactor(h.currentPriceCents, h.quantity))
    );
    const portfolioCostCents = sumCents(
      data.holdings.map((h) => multiplyCentsByFactor(h.avgPurchasePriceCents, h.quantity))
    );
    const savingsValueCents = sumCents(data.savingsGoals.map((g) => g.currentAmountCents));
    const liquidAssetsCents = sumCents(
      data.netWorthItems
        .filter(
          (i) =>
            i.itemType === 'asset' &&
            /cash|checking|saving|efectivo|corriente|ahorro|liquid/i.test(`${i.category} ${i.name}`)
        )
        .map((i) => i.amountCents)
    );

    const totalAssetsCents = manualAssetsCents + portfolioValueCents + savingsValueCents;
    const netWorthCents = totalAssetsCents - manualLiabilitiesCents;

    const monthlyIncomeCents = sumCents(
      data.transactions
        .filter((tx) => tx.type === 'income' && tx.occurredOn.startsWith(monthKey))
        .map((tx) => tx.amountCents)
    );
    const monthlyExpensesCents = sumCents(
      data.transactions
        .filter((tx) => tx.type === 'expense' && tx.occurredOn.startsWith(monthKey))
        .map((tx) => tx.amountCents)
    );
    const monthlySavingsCents = monthlyIncomeCents - monthlyExpensesCents;
    const savingsRate = monthlyIncomeCents > 0 ? Math.round((monthlySavingsCents / monthlyIncomeCents) * 100) : 0;

    const yearlyIncomeCents = sumCents(
      data.transactions
        .filter((tx) => tx.type === 'income' && tx.occurredOn.startsWith(yearPrefix))
        .map((tx) => tx.amountCents)
    );
    const yearlyExpensesCents = sumCents(
      data.transactions
        .filter((tx) => tx.type === 'expense' && tx.occurredOn.startsWith(yearPrefix))
        .map((tx) => tx.amountCents)
    );

    const categoryOrder = [
      ...EXPENSE_CATEGORIES,
      ...Array.from(
        new Set([
          ...data.transactions
            .filter((tx) => tx.type === 'expense' && tx.occurredOn.startsWith(monthKey))
            .map((tx) => tx.category),
          ...data.budgets.filter((b) => b.monthKey === monthKey).map((b) => b.category),
        ])
      ).filter((cat) => !EXPENSE_CATEGORIES.includes(cat)),
    ];

    const expensesByCategory = categoryOrder
      .map((cat) => {
        const actualCents = sumCents(
          data.transactions
            .filter((tx) => tx.type === 'expense' && tx.category === cat && tx.occurredOn.startsWith(monthKey))
            .map((tx) => tx.amountCents)
        );
        const budgetCents =
          data.budgets.find((b) => b.category === cat && b.monthKey === monthKey)?.monthlyLimitCents ?? 0;
        return {
          category: cat,
          displayCategory: c.categoryNames[cat] || cat,
          actualCents,
          budgetCents,
          pct: budgetCents > 0 ? Math.round((actualCents / budgetCents) * 100) : actualCents > 0 ? 100 : 0,
        };
      })
      .filter((row) => row.actualCents > 0 || row.budgetCents > 0);

    const totalBudgetedCents = sumCents(expensesByCategory.map((r) => r.budgetCents));
    const budgetUsedPct =
      totalBudgetedCents > 0 ? Math.round((monthlyExpensesCents / totalBudgetedCents) * 100) : 0;
    const liquidBufferCents = liquidAssetsCents + savingsValueCents;
    const runwayMonths =
      monthlyExpensesCents > 0 ? Math.round((liquidBufferCents / monthlyExpensesCents) * 10) / 10 : null;
    const debtToAssetPct =
      totalAssetsCents > 0 ? Math.round((manualLiabilitiesCents / totalAssetsCents) * 100) : 0;

    return {
      totalAssetsCents,
      manualLiabilitiesCents,
      netWorthCents,
      portfolioValueCents,
      portfolioCostCents,
      portfolioGainCents: portfolioValueCents - portfolioCostCents,
      savingsValueCents,
      liquidBufferCents,
      runwayMonths,
      debtToAssetPct,
      monthlyIncomeCents,
      monthlyExpensesCents,
      monthlySavingsCents,
      savingsRate,
      yearlyIncomeCents,
      yearlyExpensesCents,
      totalBudgetedCents,
      budgetUsedPct,
      expensesByCategory,
    };
  }, [data, monthKey, yearPrefix, c.categoryNames]);

  if (!data || !summary) return null;
  const currency = data.profile.currency || 'USD';

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[var(--pe-text)]">
              {c.title}
            </h1>
            <p className="text-xs sm:text-sm text-[var(--pe-text-muted)]">{c.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={() => openImport('receipt')}
            className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl border border-[var(--pe-border)] bg-[var(--pe-surface)] text-xs font-semibold text-[var(--pe-text)] hover:border-teal-deep dark:hover:border-teal-muted hover:bg-[var(--pe-inset)] transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            <Camera className="w-3.5 h-3.5 text-teal-deep dark:text-teal-muted" />
            <span>{up.quickBar.importBtn}</span>
          </button>
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-[var(--pe-inset)] border border-[var(--pe-border)] rounded-xl overflow-x-auto scrollbar-hide max-w-full self-start">
          {(
            [
              { id: 'overview', label: c.tabs.overview },
              { id: 'transactions', label: c.tabs.transactions },
              { id: 'savings', label: c.tabs.savings },
              { id: 'debt', label: c.tabs.debt },
              { id: 'simulator', label: c.tabs.simulator },
              { id: 'portfolio', label: c.tabs.portfolio },
            ] as Array<{ id: EcoTab; label: string }>
          ).map((tabBtn) => {
            const active = tab === tabBtn.id;
            return (
              <button
                key={tabBtn.id}
                type="button"
                onClick={() => setTab(tabBtn.id)}
                className={`relative px-3.5 py-2 min-h-[40px] sm:min-h-[36px] text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'text-[var(--pe-surface)]'
                    : 'text-[var(--pe-text-muted)] hover:text-[var(--pe-text)]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="economic-tab-pill"
                    transition={SPRING_SNAPPY}
                    className="absolute inset-0 rounded-lg bg-[var(--pe-text)]"
                  />
                )}
                <span className="relative z-10">{tabBtn.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {errorMsg && (
        <div className="p-3 rounded-xl border border-[#B45309]/40 bg-amber-50 text-xs text-[#92400E] dark:border-amber-accent/50 dark:bg-[#261F13] dark:text-ivory">
          {errorMsg}
        </div>
      )}

      {statusNotice && (
        <div className="p-3 rounded-xl border border-teal-deep/40 bg-[#ECFDF5] text-xs font-medium text-teal-deep dark:border-teal-muted/40 dark:bg-[#122620] dark:text-teal-muted">
          {statusNotice}
        </div>
      )}

      {tab === 'overview' && (
        <EconomicOverviewTab
          c={c}
          lang={language}
          currency={currency}
          monthKey={monthKey}
          summary={summary}
          onOpenTransactions={() => setTab('transactions')}
          onOpenPortfolio={() => setTab('portfolio')}
          onOpenSavings={() => setTab('savings')}
          onOpenImport={openImport}
          onNotice={setStatusNotice}
          onError={setErrorMsg}
        />
      )}

      {tab === 'transactions' && (
        <EconomicTransactionsTab
          c={c}
          lang={language}
          currency={currency}
          monthKey={monthKey}
          summary={summary}
          onOpenImport={openImport}
          onNotice={setStatusNotice}
          onError={setErrorMsg}
        />
      )}

      {tab === 'savings' && (
        <EconomicSavingsTab c={c} lang={language} currency={currency} onError={setErrorMsg} />
      )}

      {tab === 'debt' && (
        <DebtPayoffTab
          c={c}
          lang={language}
          currency={currency}
          onNotice={setStatusNotice}
          onError={setErrorMsg}
        />
      )}

      {tab === 'simulator' && (
        <InvestmentSimulator
          currency={currency}
          defaultNetWorthCents={Math.max(0, summary.netWorthCents)}
          defaultMonthlyInvestmentCents={Math.max(
            20000,
            summary.monthlySavingsCents > 0 ? summary.monthlySavingsCents : 50000
          )}
        />
      )}

      {tab === 'portfolio' && (
        <EconomicPortfolioTab
          c={c}
          lang={language}
          currency={currency}
          portfolioValueCents={summary.portfolioValueCents}
          assetTypeLabels={c.assetTypeLabels}
          onNotice={setStatusNotice}
          onError={setErrorMsg}
        />
      )}

      <AdBannerSlot placement="economic" compact />

      <TransactionImportModal
        open={importOpen}
        initialMode={importMode}
        currency={currency}
        categoryNames={c.categoryNames}
        onClose={() => setImportOpen(false)}
        onImported={(count) =>
          setStatusNotice(up.importModal.importedNotice.replace('{count}', String(count)))
        }
      />

      <QuickExpenseFab
        categories={EXPENSE_CATEGORIES}
        categoryNames={c.categoryNames}
        currency={currency}
        onExpenseAdded={(created) =>
          setStatusNotice(
            `-${formatCents(created.amountCents, currency, language)} · ${c.categoryNames[created.category] || created.category}`
          )
        }
      />
    </div>
  );
};
