import React, { useMemo, useState } from 'react';
import { Camera, ChevronDown, CopyPlus, Download, Search, Trash2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.tsx';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import { useConfetti } from '../../contexts/ConfettiContext.tsx';
import { apiRequest } from '../../lib/api.ts';
import {
  BUDGET_FRAMEWORK_TEMPLATES,
  QUICK_TRANSACTION_TEMPLATES,
  type TemplateLang,
} from '../../lib/economic/financeTemplates.ts';
import { advanceScheduleDate } from '../../lib/economic/recurringScheduler.ts';
import { ECONOMIC_UPGRADE_COPY } from '../../lib/economic/upgradesCopy.ts';
import type { EconomicTranslations } from '../../lib/i18n/bundles/economic.ts';
import { formatCents, todayIso } from '../../lib/utils/format.ts';
import {
  centsToDecimalString,
  centsToInputValue,
  percentageOfCents,
  tryParseMoneyToCents,
} from '../../lib/utils/money.ts';
import type {
  BudgetItem,
  RecurringFrequency,
  RecurringRuleItem,
  TransactionItem,
} from '../../types/domain.ts';
import { EmptyBlock, Panel, ProgressBar, SectionTitle } from '../ui/Primitives.tsx';
import {
  type EconomicSummary,
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
} from './economicCopy.ts';
import { RecurringCashflowSection } from './RecurringCashflowSection.tsx';

interface EconomicTransactionsTabProps {
  c: EconomicTranslations;
  lang: TemplateLang;
  currency: string;
  monthKey: string;
  summary: EconomicSummary;
  onOpenImport?: (mode: 'receipt' | 'csv') => void;
  onNotice: (msg: string | null) => void;
  onError: (msg: string | null) => void;
}

export const EconomicTransactionsTab: React.FC<EconomicTransactionsTabProps> = ({
  c,
  lang,
  currency,
  monthKey,
  summary,
  onOpenImport,
  onNotice,
  onError,
}) => {
  const { data, setData, ensureDomainHistory, historyLoading } = useAuth();
  const { language } = useAppPreferences();
  const { celebrate } = useConfetti();
  const importCopy = ECONOMIC_UPGRADE_COPY[language].quickBar;

  const [showTxTemplates, setShowTxTemplates] = useState(false);
  const [showBudgetTemplates, setShowBudgetTemplates] = useState(false);

  const [txType, setTxType] = useState<'income' | 'expense'>('expense');
  const [txCat, setTxCat] = useState('Food');
  const [txAmount, setTxAmount] = useState('');
  const [txDesc, setTxDesc] = useState('');
  const [txDate, setTxDate] = useState(() => todayIso(data?.profile?.timezone));
  const [txRecurring, setTxRecurring] = useState(false);
  const [txRecurringFreq, setTxRecurringFreq] = useState<RecurringFrequency>('monthly');
  const [ledgerTypeFilter, setLedgerTypeFilter] = useState<'all' | 'income' | 'expense'>('all');
  const [ledgerSearch, setLedgerSearch] = useState('');

  const [budgetCat, setBudgetCat] = useState('Food');
  const [budgetLimit, setBudgetLimit] = useState('');
  const [selectedBudgetTplId, setSelectedBudgetTplId] = useState<string>(BUDGET_FRAMEWORK_TEMPLATES[0]!.id);
  const [budgetIncomeBase, setBudgetIncomeBase] = useState<string>('3000');
  const [applyingBudgetTpl, setApplyingBudgetTpl] = useState(false);

  const filteredTransactions = useMemo(() => {
    if (!data) return [];
    const q = ledgerSearch.trim().toLowerCase();
    return data.transactions.filter((tx) => {
      if (ledgerTypeFilter !== 'all' && tx.type !== ledgerTypeFilter) return false;
      if (!q) return true;
      const localizedCat = (c.categoryNames[tx.category] || tx.category).toLowerCase();
      return (
        tx.category.toLowerCase().includes(q) ||
        localizedCat.includes(q) ||
        tx.description.toLowerCase().includes(q) ||
        tx.occurredOn.includes(q)
      );
    });
  }, [data, ledgerTypeFilter, ledgerSearch, c.categoryNames]);

  if (!data) return null;

  const activeBudgetTemplate =
    BUDGET_FRAMEWORK_TEMPLATES.find((tpl) => tpl.id === selectedBudgetTplId) ?? BUDGET_FRAMEWORK_TEMPLATES[0]!;

  const effectiveIncomeBaseCents = (() => {
    const parsed = tryParseMoneyToCents(budgetIncomeBase);
    return Math.max(
      10000,
      parsed && parsed > 0
        ? parsed
        : summary.monthlyIncomeCents > 0
          ? summary.monthlyIncomeCents
          : 300000
    );
  })();

  const handleAddTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    const amountCents = tryParseMoneyToCents(txAmount);
    if (amountCents === null || amountCents <= 0) return;
    onError(null);
    onNotice(null);
    try {
      const created = await apiRequest<TransactionItem>('/api/economic/transactions', {
        method: 'POST',
        body: JSON.stringify({
          type: txType,
          category: txCat,
          amountCents,
          description: txDesc.trim(),
          occurredOn: txDate,
          isRecurring: txRecurring,
          recurringInterval: txRecurring ? txRecurringFreq : null,
        }),
      });

      let nextRulesPatch: RecurringRuleItem[] | null = null;
      let extraPosted: TransactionItem[] = [];
      if (txRecurring) {
        const anchorDay = Math.max(1, Math.min(31, Number(txDate.slice(8, 10)) || 1));
        const nextIntervalStart = advanceScheduleDate(txDate, txRecurringFreq, anchorDay);
        try {
          const recRes = await apiRequest<{
            rule: RecurringRuleItem;
            createdTransactions: TransactionItem[];
            rules: RecurringRuleItem[];
          }>('/api/economic/recurring', {
            method: 'POST',
            body: JSON.stringify({
              type: txType,
              category: txCat,
              amountCents,
              description: txDesc.trim() || c.categoryNames[txCat] || txCat,
              frequency: txRecurringFreq,
              dayOfMonth: anchorDay,
              startDate: nextIntervalStart,
              isSubscription: txType === 'expense' && txCat === 'Subscriptions',
              active: true,
              autoPost: true,
            }),
          });
          nextRulesPatch = recRes.rules;
          extraPosted = recRes.createdTransactions;
        } catch {
          // Keep the logged transaction even if recurring rule setup fails
        }
      }

      setData((prev) => {
        if (!prev) return prev;
        const mergedMap = new Map<number, TransactionItem>();
        for (const item of prev.transactions) mergedMap.set(item.id, item);
        mergedMap.set(created.id, created);
        for (const item of extraPosted) mergedMap.set(item.id, item);
        const mergedTx = Array.from(mergedMap.values()).sort((a, b) => {
          if (b.occurredOn !== a.occurredOn) return b.occurredOn.localeCompare(a.occurredOn);
          return b.id - a.id;
        });
        return {
          ...prev,
          transactions: mergedTx,
          ...(nextRulesPatch ? { recurringRules: nextRulesPatch } : {}),
        };
      });
      if (nextRulesPatch) {
        onNotice(c.recurring.createdNotice);
      }
      celebrate({ xp: 10, sound: 'xp' });
      setTxAmount('');
      setTxDesc('');
    } catch (err: unknown) {
      onError((err as { message?: string })?.message || 'Error');
    }
  };

  const handleDuplicateTransaction = async (tx: TransactionItem) => {
    onError(null);
    try {
      const created = await apiRequest<TransactionItem>('/api/economic/transactions', {
        method: 'POST',
        body: JSON.stringify({
          type: tx.type,
          category: tx.category,
          amountCents: tx.amountCents,
          description: tx.description,
          occurredOn: todayIso(),
          isRecurring: tx.isRecurring,
          recurringInterval: tx.isRecurring ? 'monthly' : null,
        }),
      });
      setData((prev) => (prev ? { ...prev, transactions: [created, ...prev.transactions] } : prev));
      celebrate({ xp: 10, sound: 'xp' });
      onNotice(`+1× ${c.categoryNames[tx.category] || tx.category}`);
    } catch (err: unknown) {
      onError((err as { message?: string })?.message || 'Error');
    }
  };

  const handleDeleteTransaction = async (id: number) => {
    onError(null);
    try {
      await apiRequest(`/api/economic/transactions/${id}`, { method: 'DELETE' });
      setData((prev) => (prev ? { ...prev, transactions: prev.transactions.filter((tx) => tx.id !== id) } : prev));
    } catch (err: unknown) {
      onError((err as { message?: string })?.message || c.cashflow.deleteError);
    }
  };

  const handleSaveBudget = async (e: React.FormEvent) => {
    e.preventDefault();
    const monthlyLimitCents = tryParseMoneyToCents(budgetLimit);
    if (monthlyLimitCents === null || monthlyLimitCents <= 0) return;
    onError(null);
    try {
      const saved = await apiRequest<BudgetItem>('/api/economic/budgets', {
        method: 'POST',
        body: JSON.stringify({
          category: budgetCat,
          monthlyLimitCents,
          monthKey,
        }),
      });
      setData((prev) => {
        if (!prev) return prev;
        const filtered = prev.budgets.filter((b) => !(b.category === saved.category && b.monthKey === saved.monthKey));
        return { ...prev, budgets: [saved, ...filtered] };
      });
      setBudgetLimit('');
    } catch (err: unknown) {
      onError((err as { message?: string })?.message || c.cashflow.saveBudgetError);
    }
  };

  const handleApplyBudgetFramework = async () => {
    setApplyingBudgetTpl(true);
    onError(null);
    onNotice(null);
    try {
      const savedRows = await Promise.all(
        activeBudgetTemplate.allocations.map((alloc) =>
          apiRequest<BudgetItem>('/api/economic/budgets', {
            method: 'POST',
            body: JSON.stringify({
              category: alloc.category,
              monthlyLimitCents: Math.max(1000, percentageOfCents(effectiveIncomeBaseCents, alloc.pct)),
              monthKey,
            }),
          })
        )
      );
      setData((prev) => {
        if (!prev) return prev;
        const savedMap = new Set(savedRows.map((s) => `${s.category}::${s.monthKey}`));
        const kept = prev.budgets.filter((b) => !savedMap.has(`${b.category}::${b.monthKey}`));
        return { ...prev, budgets: [...savedRows, ...kept] };
      });
      onNotice(`${c.cashflow.appliedNotice}: ${activeBudgetTemplate.names[lang]}`);
    } catch (err: unknown) {
      onError((err as { message?: string })?.message || 'Error');
    } finally {
      setApplyingBudgetTpl(false);
    }
  };

  const exportTransactionsCsv = () => {
    const header = 'date,type,category,amount,description,recurring\n';
    const rows = data.transactions
      .map(
        (tx) =>
          `${tx.occurredOn},${tx.type},${tx.category},${centsToDecimalString(tx.amountCents)},"${tx.description.replace(/"/g, '""')}",${tx.isRecurring}`
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kairos-transactions-${monthKey}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <RecurringCashflowSection
        c={c}
        lang={lang}
        currency={currency}
        onNotice={onNotice}
        onError={onError}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-5 space-y-6">
        <Panel className="p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-base font-semibold text-[#161615] dark:text-ivory">
              {c.cashflow.logTitle}
            </h3>
            <button
              type="button"
              onClick={() => setShowTxTemplates((v) => !v)}
              className="min-h-[44px] sm:min-h-0 px-2 sm:px-0 inline-flex items-center gap-1 text-xs font-medium text-teal-deep dark:text-teal-muted hover:underline whitespace-nowrap"
            >
              {c.templatesBtn}
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showTxTemplates ? 'rotate-180' : ''}`} />
            </button>
          </div>

          {showTxTemplates && (
            <div className="grid grid-cols-2 gap-1.5">
              {QUICK_TRANSACTION_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => {
                    setTxType(tpl.type);
                    setTxCat(tpl.category);
                    setTxAmount(centsToInputValue(tpl.defaultAmountCents));
                    setTxDesc(tpl.descriptions[lang]);
                    setTxRecurring(tpl.isRecurring);
                    setShowTxTemplates(false);
                  }}
                  className="min-h-[44px] px-2.5 py-2 rounded-lg border border-[#E4E2DC] bg-[#F2F0EB] text-left hover:border-teal-deep dark:border-[#27272A] dark:bg-[#202024] dark:hover:border-teal-muted transition-colors"
                >
                  <div className="text-xs font-medium text-[#161615] dark:text-ivory truncate">
                    {tpl.labels[lang]}
                  </div>
                  <div
                    className={`text-[11px] font-mono tabular-nums ${
                      tpl.type === 'income'
                        ? 'text-[#15803D] dark:text-[#3DD68C]'
                        : 'text-[#5C5B56] dark:text-gray-soft'
                    }`}
                  >
                    {tpl.type === 'income' ? '+' : '-'}
                    {formatCents(tpl.defaultAmountCents, currency, language)}
                  </div>
                </button>
              ))}
            </div>
          )}

          <form onSubmit={handleAddTransaction} className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setTxType('expense');
                  setTxCat('Food');
                }}
                className={`min-h-[44px] sm:min-h-[38px] py-2 text-xs font-medium rounded-lg border ${
                  txType === 'expense'
                    ? 'bg-[#161615] text-white border-[#161615] dark:bg-ivory dark:text-navy dark:border-ivory'
                    : 'border-[#E4E2DC] text-[#5C5B56] dark:border-[#27272A] dark:text-gray-soft'
                }`}
              >
                {c.cashflow.expense}
              </button>
              <button
                type="button"
                onClick={() => {
                  setTxType('income');
                  setTxCat('Salary');
                }}
                className={`min-h-[44px] sm:min-h-[38px] py-2 text-xs font-medium rounded-lg border ${
                  txType === 'income'
                    ? 'bg-[#15803D] text-white border-[#15803D] dark:bg-[#3DD68C] dark:text-navy dark:border-[#3DD68C]'
                    : 'border-[#E4E2DC] text-[#5C5B56] dark:border-[#27272A] dark:text-gray-soft'
                }`}
              >
                {c.cashflow.income}
              </button>
            </div>

            <select
              value={txCat}
              onChange={(e) => setTxCat(e.target.value)}
              className="w-full min-h-[44px] sm:min-h-[40px] px-3 py-2 text-sm border rounded-lg"
            >
              {(txType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES).map((catKey) => (
                <option key={catKey} value={catKey}>
                  {c.categoryNames[catKey] || catKey}
                </option>
              ))}
            </select>

            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                step="0.01"
                min={0.01}
                required
                value={txAmount}
                onChange={(e) => setTxAmount(e.target.value)}
                placeholder={`${c.cashflow.amountPh} (${currency})`}
                className="min-h-[44px] sm:min-h-[40px] px-3 py-2 text-sm border rounded-lg tabular-nums"
              />
              <input
                type="date"
                value={txDate}
                onChange={(e) => setTxDate(e.target.value)}
                className="min-h-[44px] sm:min-h-[40px] px-3 py-2 text-sm border rounded-lg tabular-nums"
              />
            </div>

            <input
              type="text"
              value={txDesc}
              onChange={(e) => setTxDesc(e.target.value)}
              placeholder={c.cashflow.descPh}
              className="w-full min-h-[44px] sm:min-h-[40px] px-3 py-2 text-sm border rounded-lg"
            />

            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="min-h-[44px] sm:min-h-0 flex items-center gap-2 text-xs text-[#5C5B56] dark:text-[#A1A1AA]">
                <input
                  type="checkbox"
                  checked={txRecurring}
                  onChange={(e) => setTxRecurring(e.target.checked)}
                  className="rounded"
                />
                {c.cashflow.recurring}
              </label>
              {txRecurring && (
                <select
                  value={txRecurringFreq}
                  onChange={(e) => setTxRecurringFreq(e.target.value as RecurringFrequency)}
                  aria-label={c.recurring.frequencyLabel}
                  className="min-h-[44px] sm:min-h-[36px] px-2.5 py-1 text-xs border rounded-lg"
                >
                  <option value="monthly">{c.recurring.freqMonthly}</option>
                  <option value="weekly">{c.recurring.freqWeekly}</option>
                  <option value="yearly">{c.recurring.freqYearly}</option>
                </select>
              )}
            </div>

            <button
              type="submit"
              className="w-full min-h-[44px] py-2.5 rounded-lg bg-[#161615] text-white hover:bg-[#2D2C2A] dark:bg-ivory dark:text-navy text-xs font-semibold dark:hover:bg-[#E4E4E7]"
            >
              {c.cashflow.recordBtn}
            </button>
          </form>
        </Panel>

        <Panel className="p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-base font-semibold text-[#161615] dark:text-ivory">
              {c.cashflow.budgetTitle} ({monthKey})
            </h3>
            <button
              type="button"
              onClick={() => setShowBudgetTemplates((v) => !v)}
              className="min-h-[44px] sm:min-h-0 px-2 sm:px-0 inline-flex items-center gap-1 text-xs font-medium text-teal-deep dark:text-teal-muted hover:underline whitespace-nowrap"
            >
              {c.templatesBtn}
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showBudgetTemplates ? 'rotate-180' : ''}`} />
            </button>
          </div>

          {showBudgetTemplates && (
            <div className="p-3.5 rounded-xl border border-[#E4E2DC] bg-[#F2F0EB] dark:border-[#27272A] dark:bg-[#131316] space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {BUDGET_FRAMEWORK_TEMPLATES.map((tpl) => {
                  const active = tpl.id === activeBudgetTemplate.id;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => setSelectedBudgetTplId(tpl.id)}
                      className={`min-h-[44px] sm:min-h-[38px] px-2.5 py-2 rounded-lg border text-left transition-colors ${
                        active
                          ? 'bg-teal-deep text-white border-teal-deep dark:bg-teal-muted dark:text-navy dark:border-teal-muted'
                          : 'bg-white border-[#E4E2DC] text-[#161615] dark:bg-[#202024] dark:border-[#27272A] dark:text-ivory'
                      }`}
                    >
                      <div className="text-xs font-semibold truncate">{tpl.names[lang]}</div>
                    </button>
                  );
                })}
              </div>

              <p className="text-[11px] text-[#5C5B56] dark:text-gray-soft">
                {activeBudgetTemplate.descriptions[lang]}
              </p>

              <div className="flex items-end gap-2">
                <label className="flex-1 block">
                  <span className="text-[11px] text-[#5C5B56] dark:text-gray-soft">{c.cashflow.incomeBase}</span>
                  <input
                    type="number"
                    min={100}
                    step={50}
                    value={budgetIncomeBase}
                    onChange={(e) => setBudgetIncomeBase(e.target.value)}
                    className="mt-1 w-full min-h-[44px] sm:min-h-[38px] px-3 py-2 text-sm border rounded-lg tabular-nums"
                  />
                </label>
                <button
                  type="button"
                  disabled={applyingBudgetTpl}
                  onClick={handleApplyBudgetFramework}
                  className="min-h-[44px] sm:min-h-[38px] px-3.5 py-2 rounded-lg bg-teal-deep text-white hover:bg-[#0A624C] dark:bg-teal-muted dark:text-navy dark:hover:bg-[#24A982] text-xs font-semibold whitespace-nowrap shrink-0 disabled:opacity-50"
                >
                  {applyingBudgetTpl ? c.cashflow.applying : c.cashflow.applyFramework}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-1.5 text-[11px] font-mono tabular-nums pt-1">
                {activeBudgetTemplate.allocations.map((alloc) => (
                  <div
                    key={alloc.category}
                    className="flex items-center justify-between px-2 py-1 rounded bg-white/80 dark:bg-[#202024] text-[#5C5B56] dark:text-[#A1A1AA]"
                  >
                    <span className="truncate font-sans">{c.categoryNames[alloc.category] || alloc.category}</span>
                    <span className="shrink-0 ml-1">
                      {formatCents(percentageOfCents(effectiveIncomeBaseCents, alloc.pct), currency, language)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <form onSubmit={handleSaveBudget} className="space-y-3">
            <select
              value={budgetCat}
              onChange={(e) => setBudgetCat(e.target.value)}
              className="w-full min-h-[44px] sm:min-h-[40px] px-3 py-2 text-sm border rounded-lg"
            >
              {EXPENSE_CATEGORIES.map((catKey) => (
                <option key={catKey} value={catKey}>
                  {c.categoryNames[catKey] || catKey}
                </option>
              ))}
            </select>
            <div className="flex gap-2">
              <input
                type="number"
                min={1}
                value={budgetLimit}
                onChange={(e) => setBudgetLimit(e.target.value)}
                placeholder={c.cashflow.monthlyLimitPh}
                className="flex-1 min-h-[44px] sm:min-h-[40px] px-3 py-2 text-sm border rounded-lg tabular-nums"
              />
              <button
                type="submit"
                className="min-h-[44px] sm:min-h-[40px] px-4 py-2 rounded-lg bg-[#161615] text-white hover:bg-[#2D2C2A] dark:bg-ivory dark:text-navy text-xs font-semibold dark:hover:bg-[#E4E4E7]"
              >
                {c.cashflow.save}
              </button>
            </div>
          </form>

          {summary.expensesByCategory.length > 0 && (
            <div className="space-y-2.5 pt-2 border-t border-[#E4E2DC] dark:border-[#27272A]">
              <div className="text-xs font-semibold text-[#5C5B56] dark:text-gray-soft">
                {c.cashflow.activeBudgets}
              </div>
              {summary.expensesByCategory.map((row) => {
                const over = row.budgetCents > 0 && row.actualCents > row.budgetCents;
                return (
                  <div key={row.category} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[#161615] dark:text-ivory">{row.displayCategory}</span>
                      <span
                        className={`font-mono tabular-nums ${
                          over ? 'text-[#B45309] dark:text-amber-accent' : 'text-[#5C5B56] dark:text-gray-soft'
                        }`}
                      >
                        {formatCents(row.actualCents, currency, language)}
                        {row.budgetCents > 0 ? ` / ${formatCents(row.budgetCents, currency, language)}` : ''}
                      </span>
                    </div>
                    <ProgressBar
                      percent={Math.min(100, row.pct)}
                      colorHex={over ? 'var(--pe-accent-amber)' : 'var(--pe-accent-teal)'}
                    />
                  </div>
                );
              })}
            </div>
          )}
        </Panel>
      </div>

      <Panel className="lg:col-span-7 p-6 space-y-4">
        <SectionTitle
          title={c.cashflow.ledgerTitle}
          subtitle={(() => {
            const total = data.bootstrapMeta?.counts.transactions ?? data.transactions.length;
            const countText =
              data.transactions.length < total
                ? `${data.transactions.length} / ${total} ${c.cashflow.entriesCount}`
                : `${data.transactions.length} ${c.cashflow.entriesCount}`;
            return historyLoading.economic
              ? `${countText} · ${c.cashflow.loadingHistory}`
              : countText;
          })()}
          action={
            <div className="flex items-center gap-2 flex-wrap">
              {onOpenImport && (
                <button
                  type="button"
                  onClick={() => onOpenImport('csv')}
                  className="min-h-[44px] sm:min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-teal-deep/40 text-xs font-semibold text-teal-deep hover:bg-teal-deep/10 dark:border-teal-muted/40 dark:text-teal-muted dark:hover:bg-teal-muted/15 whitespace-nowrap"
                >
                  <Camera className="w-3.5 h-3.5" /> {importCopy.importBtn}
                </button>
              )}
              {!data.bootstrapMeta?.loadedDomains?.economic &&
                (data.bootstrapMeta?.counts.transactions ?? 0) > data.transactions.length && (
                  <button
                    type="button"
                    onClick={() => void ensureDomainHistory('economic', { all: true })}
                    disabled={historyLoading.economic}
                    className="min-h-[44px] sm:min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E4E2DC] text-xs font-medium text-[#5C5B56] hover:bg-[#F2F0EB] dark:border-[#27272A] dark:text-[#A1A1AA] dark:hover:bg-[#202024] whitespace-nowrap disabled:opacity-60"
                  >
                    {historyLoading.economic ? c.cashflow.loading : c.cashflow.loadAll}
                  </button>
                )}
              <button
                type="button"
                onClick={exportTransactionsCsv}
                className="min-h-[44px] sm:min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E4E2DC] text-xs font-medium text-[#161615] hover:bg-[#F2F0EB] dark:border-[#27272A] dark:text-ivory dark:hover:bg-[#202024] whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" /> {c.cashflow.exportCsv}
              </button>
            </div>
          }
        />

        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#5C5B56] dark:text-gray-soft absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={ledgerSearch}
              onChange={(e) => setLedgerSearch(e.target.value)}
              placeholder={c.cashflow.searchLedgerPh}
              className="w-full min-h-[44px] sm:min-h-[40px] pl-9 pr-3 py-1.5 text-sm border rounded-xl"
            />
          </div>
          <div className="flex items-center gap-1 p-1 bg-[#F2F0EB] border border-[#E4E2DC] dark:bg-[#18181B] dark:border-[#27272A] rounded-xl self-start">
            {(
              [
                { id: 'all', label: c.cashflow.filterAll },
                { id: 'income', label: c.cashflow.income },
                { id: 'expense', label: c.cashflow.expense },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setLedgerTypeFilter(f.id)}
                className={`min-h-[44px] sm:min-h-[34px] px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap ${
                  ledgerTypeFilter === f.id
                    ? 'bg-[#161615] text-white dark:bg-ivory dark:text-navy'
                    : 'text-[#5C5B56] dark:text-gray-soft'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {data.transactions.length === 0 ? (
          <EmptyBlock title={c.cashflow.emptyTitle} description={c.cashflow.emptyDesc} />
        ) : filteredTransactions.length === 0 ? (
          <p className="py-6 text-xs text-center text-[#5C5B56] dark:text-gray-soft">{c.cashflow.noMatches}</p>
        ) : (
          <>
            <div className="md:hidden divide-y divide-[#E4E2DC] dark:divide-[#27272A]">
              {filteredTransactions.map((tx) => (
                <div key={tx.id} className="py-3 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-[#161615] dark:text-ivory truncate">
                      {c.categoryNames[tx.category] || tx.category}
                      {tx.description ? ` · ${tx.description}` : ''}
                    </div>
                    <div className="text-xs font-mono text-[#5C5B56] dark:text-gray-soft tabular-nums mt-0.5">
                      {tx.occurredOn}
                      {tx.isRecurring ? ` · ${c.cashflow.monthlyTag}` : ''}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <span
                      className={`font-mono text-sm font-semibold tabular-nums ${
                        tx.type === 'income'
                          ? 'text-[#15803D] dark:text-[#3DD68C]'
                          : 'text-[#161615] dark:text-ivory'
                      }`}
                    >
                      {tx.type === 'income' ? '+' : '-'}
                      {formatCents(tx.amountCents, currency, language)}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDuplicateTransaction(tx)}
                      title={c.cashflow.duplicateTitle}
                      aria-label={c.cashflow.duplicateTitle}
                      className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[#5C5B56] hover:text-teal-deep dark:text-gray-soft dark:hover:text-teal-muted"
                    >
                      <CopyPlus className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteTransaction(tx.id)}
                      className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[#5C5B56] hover:text-[#161615] dark:text-gray-soft dark:hover:text-ivory"
                      aria-label={c.cashflow.deleteTransactionAria}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#E4E2DC] dark:border-[#27272A] text-left text-xs text-[#5C5B56] dark:text-gray-soft">
                    <th className="py-2 font-medium">{c.cashflow.date}</th>
                    <th className="py-2 font-medium">{c.cashflow.category}</th>
                    <th className="py-2 font-medium">{c.cashflow.description}</th>
                    <th className="py-2 font-medium text-right">{c.cashflow.amount}</th>
                    <th className="py-2 w-16"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E2DC] dark:divide-[#27272A]">
                  {filteredTransactions.map((tx) => (
                    <tr key={tx.id} className="hover:bg-[#F2F0EB] dark:hover:bg-[#202024]">
                      <td className="py-2.5 font-mono text-xs text-[#5C5B56] dark:text-gray-soft tabular-nums">
                        {tx.occurredOn}
                      </td>
                      <td className="py-2.5 text-[#161615] dark:text-ivory">
                        {c.categoryNames[tx.category] || tx.category}
                        {tx.isRecurring && (
                          <span className="text-xs text-[#5C5B56] dark:text-gray-soft">
                            {' '}
                            · {c.cashflow.monthlyTag}
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 text-[#5C5B56] dark:text-[#A1A1AA]">{tx.description || '—'}</td>
                      <td
                        className={`py-2.5 text-right font-mono font-medium tabular-nums ${
                          tx.type === 'income'
                            ? 'text-[#15803D] dark:text-[#3DD68C]'
                            : 'text-[#161615] dark:text-ivory'
                        }`}
                      >
                        {tx.type === 'income' ? '+' : '-'}
                        {formatCents(tx.amountCents, currency, language)}
                      </td>
                      <td className="py-2.5 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleDuplicateTransaction(tx)}
                            title={c.cashflow.duplicateTitle}
                            aria-label={c.cashflow.duplicateTitle}
                            className="text-[#5C5B56] hover:text-teal-deep dark:text-gray-soft dark:hover:text-teal-muted"
                          >
                            <CopyPlus className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteTransaction(tx.id)}
                            className="text-[#5C5B56] hover:text-[#161615] dark:text-gray-soft dark:hover:text-ivory"
                            aria-label={c.cashflow.deleteTransactionAria}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </Panel>
      </div>
    </div>
  );
};
