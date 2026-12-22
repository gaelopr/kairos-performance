import React, { useMemo, useState } from 'react';
import {
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  Pause,
  PauseCircle,
  Pencil,
  Play,
  Plus,
  RefreshCw,
  Repeat,
  Trash2,
  Zap,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.tsx';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import { useConfetti } from '../../contexts/ConfettiContext.tsx';
import { apiRequest } from '../../lib/api.ts';
import type { TemplateLang } from '../../lib/economic/financeTemplates.ts';
import {
  computeRecurringCashflowSummary,
  diffCalendarDays,
  RECURRING_SCHEDULE_TEMPLATES,
} from '../../lib/economic/recurringScheduler.ts';
import type { EconomicTranslations } from '../../lib/i18n/bundles/economic.ts';
import { formatCents, todayIso } from '../../lib/utils/format.ts';
import { centsToInputValue, tryParseMoneyToCents } from '../../lib/utils/money.ts';
import type { RecurringFrequency, RecurringRuleItem, TransactionItem } from '../../types/domain.ts';
import { EmptyBlock, Panel } from '../ui/Primitives.tsx';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from './economicCopy.ts';

interface RecurringCashflowSectionProps {
  c: EconomicTranslations;
  lang: TemplateLang;
  currency: string;
  onNotice: (msg: string | null) => void;
  onError: (msg: string | null) => void;
}

type RuleFilter = 'all' | 'subscriptions' | 'income' | 'expenses';

interface RecurringMutationResponse {
  rule: RecurringRuleItem;
  createdTransactions: TransactionItem[];
  rules: RecurringRuleItem[];
}

interface RecurringBatchResponse {
  createdTransactions: TransactionItem[];
  rules: RecurringRuleItem[];
}

interface RecurringRunNowResponse {
  transaction: TransactionItem;
  rule: RecurringRuleItem;
}

function mergeCreatedTransactions(
  existing: ReadonlyArray<TransactionItem>,
  created: ReadonlyArray<TransactionItem>
): TransactionItem[] {
  if (created.length === 0) return [...existing];
  const byId = new Map<number, TransactionItem>();
  for (const tx of existing) byId.set(tx.id, tx);
  for (const tx of created) byId.set(tx.id, tx);
  return Array.from(byId.values()).sort((a, b) => {
    if (b.occurredOn !== a.occurredOn) return b.occurredOn.localeCompare(a.occurredOn);
    return b.id - a.id;
  });
}

export const RecurringCashflowSection: React.FC<RecurringCashflowSectionProps> = ({
  c,
  lang,
  currency,
  onNotice,
  onError,
}) => {
  const { data, setData } = useAuth();
  const { language } = useAppPreferences();
  const { celebrate } = useConfetti();

  const rCopy = c.recurring;
  const userToday = todayIso(data?.profile?.timezone);
  const rules = data?.recurringRules ?? [];

  const [filter, setFilter] = useState<RuleFilter>('all');
  const [showTemplates, setShowTemplates] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingRuleId, setEditingRuleId] = useState<number | null>(null);

  const [formType, setFormType] = useState<'income' | 'expense'>('expense');
  const [formCategory, setFormCategory] = useState('Subscriptions');
  const [formDesc, setFormDesc] = useState('');
  const [formAmount, setFormAmount] = useState('');
  const [formFreq, setFormFreq] = useState<RecurringFrequency>('monthly');
  const [formDayOfMonth, setFormDayOfMonth] = useState<string>(String(Number(userToday.slice(8, 10)) || 1));
  const [formStartDate, setFormStartDate] = useState<string>(userToday);
  const [formEndDate, setFormEndDate] = useState<string>('');
  const [formIsSubscription, setFormIsSubscription] = useState(true);
  const [formAutoPost, setFormAutoPost] = useState(true);

  const [savingForm, setSavingForm] = useState(false);
  const [runningDue, setRunningDue] = useState(false);
  const [busyRuleId, setBusyRuleId] = useState<number | null>(null);

  const summary = useMemo(
    () => computeRecurringCashflowSummary(rules, userToday),
    [rules, userToday]
  );

  const filteredRules = useMemo(() => {
    return rules.filter((rule) => {
      if (filter === 'subscriptions') {
        return rule.type === 'expense' && (rule.isSubscription || rule.category === 'Subscriptions');
      }
      if (filter === 'income') return rule.type === 'income';
      if (filter === 'expenses') return rule.type === 'expense';
      return true;
    });
  }, [rules, filter]);

  if (!data) return null;

  const resetForm = () => {
    setEditingRuleId(null);
    setFormType('expense');
    setFormCategory('Subscriptions');
    setFormDesc('');
    setFormAmount('');
    setFormFreq('monthly');
    setFormDayOfMonth(String(Number(userToday.slice(8, 10)) || 1));
    setFormStartDate(userToday);
    setFormEndDate('');
    setFormIsSubscription(true);
    setFormAutoPost(true);
  };

  const openNewForm = () => {
    if (showForm && editingRuleId === null) {
      setShowForm(false);
      return;
    }
    resetForm();
    setShowForm(true);
  };

  const startEditingRule = (rule: RecurringRuleItem) => {
    setEditingRuleId(rule.id);
    setFormType(rule.type);
    setFormCategory(rule.category);
    setFormDesc(rule.description);
    setFormAmount(centsToInputValue(rule.amountCents));
    setFormFreq(rule.frequency);
    setFormDayOfMonth(String(rule.dayOfMonth));
    setFormStartDate(rule.startDate);
    setFormEndDate(rule.endDate ?? '');
    setFormIsSubscription(rule.isSubscription);
    setFormAutoPost(rule.autoPost);
    setShowTemplates(false);
    setShowForm(true);
  };

  const applyTemplate = (tpl: (typeof RECURRING_SCHEDULE_TEMPLATES)[number]) => {
    setEditingRuleId(null);
    setFormType(tpl.type);
    setFormCategory(tpl.category);
    setFormDesc(tpl.labels[lang]);
    setFormAmount(centsToInputValue(tpl.amountCents));
    setFormFreq(tpl.frequency);
    setFormDayOfMonth(String(tpl.dayOfMonth));
    setFormStartDate(userToday);
    setFormEndDate('');
    setFormIsSubscription(tpl.isSubscription);
    setFormAutoPost(true);
    setShowTemplates(false);
    setShowForm(true);
  };

  const handleSaveRule = async (e: React.FormEvent) => {
    e.preventDefault();
    const amountCents = tryParseMoneyToCents(formAmount);
    if (amountCents === null || amountCents <= 0) return;

    const parsedDay = Math.max(1, Math.min(31, Number.parseInt(formDayOfMonth, 10) || 1));
    onError(null);
    onNotice(null);
    setSavingForm(true);
    try {
      if (editingRuleId !== null) {
        const res = await apiRequest<RecurringMutationResponse>(`/api/economic/recurring/${editingRuleId}`, {
          method: 'PATCH',
          body: JSON.stringify({
            type: formType,
            category: formCategory,
            amountCents,
            description: formDesc.trim(),
            frequency: formFreq,
            dayOfMonth: parsedDay,
            endDate: formEndDate.trim() ? formEndDate.trim() : null,
            isSubscription: formType === 'expense' ? formIsSubscription : false,
            autoPost: formAutoPost,
          }),
        });
        setData((prev) =>
          prev
            ? {
                ...prev,
                recurringRules: res.rules,
                transactions: mergeCreatedTransactions(prev.transactions, res.createdTransactions),
              }
            : prev
        );
        if (res.createdTransactions.length > 0) {
          celebrate({ xp: 10, sound: 'xp' });
        }
        onNotice(rCopy.updatedNotice);
      } else {
        const res = await apiRequest<RecurringMutationResponse>('/api/economic/recurring', {
          method: 'POST',
          body: JSON.stringify({
            type: formType,
            category: formCategory,
            amountCents,
            description: formDesc.trim(),
            frequency: formFreq,
            dayOfMonth: parsedDay,
            startDate: formStartDate || userToday,
            endDate: formEndDate.trim() ? formEndDate.trim() : null,
            isSubscription: formType === 'expense' ? formIsSubscription : false,
            active: true,
            autoPost: formAutoPost,
          }),
        });
        setData((prev) =>
          prev
            ? {
                ...prev,
                recurringRules: res.rules,
                transactions: mergeCreatedTransactions(prev.transactions, res.createdTransactions),
              }
            : prev
        );
        if (res.createdTransactions.length > 0) {
          celebrate({ xp: 10, sound: 'xp' });
          onNotice(`${rCopy.createdNotice} · +${res.createdTransactions.length} ${rCopy.postedCountNotice}`);
        } else {
          onNotice(rCopy.createdNotice);
        }
      }
      resetForm();
      setShowForm(false);
    } catch (err: unknown) {
      onError((err as { message?: string })?.message || rCopy.saveError);
    } finally {
      setSavingForm(false);
    }
  };

  const handleRunDueNow = async () => {
    onError(null);
    onNotice(null);
    setRunningDue(true);
    try {
      const res = await apiRequest<RecurringBatchResponse>('/api/economic/recurring/run-due', {
        method: 'POST',
      });
      setData((prev) =>
        prev
          ? {
              ...prev,
              recurringRules: res.rules,
              transactions: mergeCreatedTransactions(prev.transactions, res.createdTransactions),
            }
          : prev
      );
      if (res.createdTransactions.length > 0) {
        celebrate({ xp: 10, sound: 'xp' });
        onNotice(`${res.createdTransactions.length}× ${rCopy.postedCountNotice}`);
      } else {
        onNotice(rCopy.upToDateNotice);
      }
    } catch (err: unknown) {
      onError((err as { message?: string })?.message || rCopy.runDueError);
    } finally {
      setRunningDue(false);
    }
  };

  const handlePostRuleNow = async (rule: RecurringRuleItem) => {
    onError(null);
    onNotice(null);
    setBusyRuleId(rule.id);
    try {
      const res = await apiRequest<RecurringRunNowResponse>(`/api/economic/recurring/${rule.id}/run-now`, {
        method: 'POST',
      });
      setData((prev) => {
        if (!prev) return prev;
        const currentRules = prev.recurringRules ?? [];
        const updatedRules = currentRules.map((item) => (item.id === res.rule.id ? res.rule : item));
        return {
          ...prev,
          recurringRules: updatedRules,
          transactions: mergeCreatedTransactions(prev.transactions, [res.transaction]),
        };
      });
      celebrate({ xp: 10, sound: 'xp' });
      onNotice(`${rCopy.postedSingleNotice}: ${rule.description || c.categoryNames[rule.category] || rule.category}`);
    } catch (err: unknown) {
      onError((err as { message?: string })?.message || rCopy.postNowError);
    } finally {
      setBusyRuleId(null);
    }
  };

  const handleToggleActive = async (rule: RecurringRuleItem) => {
    onError(null);
    onNotice(null);
    setBusyRuleId(rule.id);
    try {
      const res = await apiRequest<RecurringMutationResponse>(`/api/economic/recurring/${rule.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ active: !rule.active }),
      });
      setData((prev) =>
        prev
          ? {
              ...prev,
              recurringRules: res.rules,
              transactions: mergeCreatedTransactions(prev.transactions, res.createdTransactions),
            }
          : prev
      );
      if (res.createdTransactions.length > 0) {
        celebrate({ xp: 10, sound: 'xp' });
      }
    } catch (err: unknown) {
      onError((err as { message?: string })?.message || rCopy.saveError);
    } finally {
      setBusyRuleId(null);
    }
  };

  const handleDeleteRule = async (id: number) => {
    onError(null);
    onNotice(null);
    setBusyRuleId(id);
    try {
      await apiRequest(`/api/economic/recurring/${id}`, { method: 'DELETE' });
      setData((prev) =>
        prev
          ? {
              ...prev,
              recurringRules: (prev.recurringRules ?? []).filter((r) => r.id !== id),
            }
          : prev
      );
      if (editingRuleId === id) {
        resetForm();
        setShowForm(false);
      }
    } catch (err: unknown) {
      onError((err as { message?: string })?.message || rCopy.deleteError);
    } finally {
      setBusyRuleId(null);
    }
  };

  const formatFrequencyLabel = (freq: RecurringFrequency, dayOfMonth: number): string => {
    if (freq === 'weekly') return rCopy.freqWeekly;
    if (freq === 'yearly') return rCopy.freqYearly;
    return `${rCopy.freqMonthly} · ${rCopy.dayPrefix} ${dayOfMonth}`;
  };

  const formatCountdown = (rule: RecurringRuleItem): { text: string; toneClass: string } => {
    if (!rule.active) {
      return { text: rCopy.pausedTag, toneClass: 'text-[var(--pe-text-muted)]' };
    }
    const diff = diffCalendarDays(userToday, rule.nextRunDate);
    if (diff < 0) {
      return { text: rCopy.overdueTag, toneClass: 'text-[var(--pe-accent-amber)] font-medium' };
    }
    if (diff === 0) {
      return { text: rCopy.dueToday, toneClass: 'text-[var(--pe-accent-teal)] font-medium' };
    }
    return {
      text: `${rCopy.inDaysPrefix} ${diff}${rCopy.inDaysSuffix}`,
      toneClass: 'text-[var(--pe-text-muted)]',
    };
  };

  return (
    <Panel className="p-6 space-y-5">
      {/* Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[var(--pe-inset)] border border-[var(--pe-border)] flex items-center justify-center shrink-0">
            <Repeat className="w-5 h-5 text-[var(--pe-accent-teal)]" />
          </div>
          <div>
            <h3 className="font-display text-base font-semibold text-[var(--pe-text)]">
              {rCopy.title}
            </h3>
            <p className="text-xs text-[var(--pe-text-muted)] mt-0.5">{rCopy.subtitle}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowTemplates((v) => !v)}
            className="min-h-[44px] sm:min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[var(--pe-border)] text-xs font-medium text-[var(--pe-text)] hover:bg-[var(--pe-inset)] transition-colors"
          >
            {rCopy.templatesBtn}
            <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showTemplates ? 'rotate-180' : ''}`} />
          </button>

          {rules.length > 0 && (
            <button
              type="button"
              disabled={runningDue}
              onClick={() => void handleRunDueNow()}
              className="min-h-[44px] sm:min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[var(--pe-border)] text-xs font-medium text-[var(--pe-text)] hover:bg-[var(--pe-inset)] transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${runningDue ? 'animate-spin' : ''}`} />
              <span>{runningDue ? rCopy.runningDueBtn : rCopy.runDueBtn}</span>
              {summary.dueTodayOrPastCount > 0 && (
                <span className="font-mono tabular-nums text-[var(--pe-accent-amber)]">
                  ({summary.dueTodayOrPastCount})
                </span>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={openNewForm}
            className="min-h-[44px] sm:min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#161615] text-white hover:bg-[#2D2C2A] dark:bg-ivory dark:text-navy dark:hover:bg-[#E4E4E7] text-xs font-semibold transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{rCopy.newScheduleBtn}</span>
          </button>
        </div>
      </div>

      {/* Monthly Scheduled Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 border border-[var(--pe-border)] rounded-xl divide-y lg:divide-y-0 lg:divide-x divide-[var(--pe-border)] bg-[var(--pe-inset)]">
        <div className="p-3.5">
          <div className="text-[11px] font-medium text-[var(--pe-text-muted)]">
            {rCopy.monthlyIncomeLabel}
          </div>
          <div className="mt-1 font-mono text-base font-semibold tabular-nums text-[var(--pe-accent-emerald)]">
            +{formatCents(summary.monthlyRecurringIncomeCents, currency, language)}
          </div>
          <div className="text-[11px] text-[var(--pe-text-muted)] font-mono tabular-nums mt-0.5">
            {summary.incomeRuleCount} {rCopy.activeTag.toLowerCase()}
          </div>
        </div>

        <div className="p-3.5">
          <div className="text-[11px] font-medium text-[var(--pe-text-muted)]">
            {rCopy.subscriptionsLabel}
          </div>
          <div className="mt-1 font-mono text-base font-semibold tabular-nums text-[var(--pe-text)]">
            -{formatCents(summary.monthlySubscriptionsCents, currency, language)}
          </div>
          <div className="text-[11px] text-[var(--pe-text-muted)] font-mono tabular-nums mt-0.5">
            {formatCents(summary.annualSubscriptionsCents, currency, language)}
            {rCopy.annualSuffix} · {summary.subscriptionCount}
          </div>
        </div>

        <div className="p-3.5">
          <div className="text-[11px] font-medium text-[var(--pe-text-muted)]">
            {rCopy.totalExpensesLabel}
          </div>
          <div className="mt-1 font-mono text-base font-semibold tabular-nums text-[var(--pe-text)]">
            -{formatCents(summary.monthlyRecurringExpensesCents, currency, language)}
          </div>
          <div className="text-[11px] text-[var(--pe-text-muted)] font-mono tabular-nums mt-0.5">
            {summary.activeCount - summary.incomeRuleCount} {rCopy.activeTag.toLowerCase()}
          </div>
        </div>

        <div className="p-3.5">
          <div className="text-[11px] font-medium text-[var(--pe-text-muted)]">
            {rCopy.netScheduledLabel}
          </div>
          <div
            className={`mt-1 font-mono text-base font-semibold tabular-nums ${
              summary.netMonthlyRecurringCents >= 0
                ? 'text-[var(--pe-accent-emerald)]'
                : 'text-[var(--pe-accent-amber)]'
            }`}
          >
            {summary.netMonthlyRecurringCents >= 0 ? '+' : ''}
            {formatCents(summary.netMonthlyRecurringCents, currency, language)}
          </div>
          <div className="text-[11px] text-[var(--pe-text-muted)] font-mono tabular-nums mt-0.5">
            {summary.activeCount} {rCopy.activeTag.toLowerCase()} · {summary.pausedCount} {rCopy.pausedTag.toLowerCase()}
          </div>
        </div>
      </div>

      {/* Collapsible Starter Templates */}
      {showTemplates && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {RECURRING_SCHEDULE_TEMPLATES.map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              onClick={() => applyTemplate(tpl)}
              className="min-h-[48px] px-3 py-2.5 rounded-xl border border-[var(--pe-border)] bg-[var(--pe-inset)] text-left hover:border-[var(--pe-accent-teal)] transition-colors flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="text-xs font-semibold text-[var(--pe-text)] truncate">
                  {tpl.labels[lang]}
                </div>
                <div className="text-[11px] text-[var(--pe-text-muted)] truncate">
                  {c.categoryNames[tpl.category] || tpl.category} · {rCopy.dayPrefix} {tpl.dayOfMonth}
                </div>
              </div>
              <span
                className={`font-mono text-xs font-semibold tabular-nums shrink-0 ${
                  tpl.type === 'income' ? 'text-[var(--pe-accent-emerald)]' : 'text-[var(--pe-text)]'
                }`}
              >
                {tpl.type === 'income' ? '+' : '-'}
                {formatCents(tpl.amountCents, currency, language)}
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Collapsible Create / Edit Form */}
      {showForm && (
        <form
          onSubmit={handleSaveRule}
          className="p-4 rounded-xl border border-[var(--pe-border)] bg-[var(--pe-inset)] space-y-3"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setFormType('expense');
                if (INCOME_CATEGORIES.includes(formCategory)) setFormCategory('Subscriptions');
                setFormIsSubscription(true);
              }}
              className={`min-h-[44px] sm:min-h-[40px] py-2 px-3 text-xs font-medium rounded-lg border ${
                formType === 'expense'
                  ? 'bg-[#161615] text-white border-[#161615] dark:bg-ivory dark:text-navy dark:border-ivory'
                  : 'border-[var(--pe-border)] text-[var(--pe-text-muted)]'
              }`}
            >
              {rCopy.expenseType}
            </button>
            <button
              type="button"
              onClick={() => {
                setFormType('income');
                if (EXPENSE_CATEGORIES.includes(formCategory)) setFormCategory('Salary');
                setFormIsSubscription(false);
              }}
              className={`min-h-[44px] sm:min-h-[40px] py-2 px-3 text-xs font-medium rounded-lg border ${
                formType === 'income'
                  ? 'bg-[#15803D] text-white border-[#15803D] dark:bg-[#3DD68C] dark:text-navy dark:border-[#3DD68C]'
                  : 'border-[var(--pe-border)] text-[var(--pe-text-muted)]'
              }`}
            >
              {rCopy.incomeType}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            <label className="block">
              <span className="text-[11px] font-medium text-[var(--pe-text-muted)]">
                {rCopy.categoryLabel}
              </span>
              <select
                value={formCategory}
                onChange={(e) => {
                  const nextCat = e.target.value;
                  setFormCategory(nextCat);
                  if (formType === 'expense' && nextCat === 'Subscriptions') {
                    setFormIsSubscription(true);
                  }
                }}
                className="mt-1 w-full min-h-[44px] sm:min-h-[40px] px-3 py-2 text-sm border rounded-lg"
              >
                {(formType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES).map((catKey) => (
                  <option key={catKey} value={catKey}>
                    {c.categoryNames[catKey] || catKey}
                  </option>
                ))}
              </select>
            </label>

            <label className="block sm:col-span-2 lg:col-span-2">
              <span className="text-[11px] font-medium text-[var(--pe-text-muted)]">
                {c.cashflow.description}
              </span>
              <input
                type="text"
                required
                maxLength={240}
                value={formDesc}
                onChange={(e) => setFormDesc(e.target.value)}
                placeholder={rCopy.descPh}
                className="mt-1 w-full min-h-[44px] sm:min-h-[40px] px-3 py-2 text-sm border rounded-lg"
              />
            </label>

            <label className="block">
              <span className="text-[11px] font-medium text-[var(--pe-text-muted)]">
                {c.cashflow.amount} ({currency})
              </span>
              <input
                type="number"
                step="0.01"
                min={0.01}
                required
                value={formAmount}
                onChange={(e) => setFormAmount(e.target.value)}
                placeholder={rCopy.amountPh}
                className="mt-1 w-full min-h-[44px] sm:min-h-[40px] px-3 py-2 text-sm border rounded-lg font-mono tabular-nums"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            <label className="block">
              <span className="text-[11px] font-medium text-[var(--pe-text-muted)]">
                {rCopy.frequencyLabel}
              </span>
              <select
                value={formFreq}
                onChange={(e) => setFormFreq(e.target.value as RecurringFrequency)}
                className="mt-1 w-full min-h-[44px] sm:min-h-[40px] px-3 py-2 text-sm border rounded-lg"
              >
                <option value="monthly">{rCopy.freqMonthly}</option>
                <option value="weekly">{rCopy.freqWeekly}</option>
                <option value="yearly">{rCopy.freqYearly}</option>
              </select>
            </label>

            <label className="block">
              <span className="text-[11px] font-medium text-[var(--pe-text-muted)]">
                {rCopy.dayOfMonthLabel}
              </span>
              <input
                type="number"
                min={1}
                max={31}
                value={formDayOfMonth}
                onChange={(e) => setFormDayOfMonth(e.target.value)}
                className="mt-1 w-full min-h-[44px] sm:min-h-[40px] px-3 py-2 text-sm border rounded-lg font-mono tabular-nums"
              />
            </label>

            <label className="block">
              <span className="text-[11px] font-medium text-[var(--pe-text-muted)]">
                {rCopy.startDateLabel}
              </span>
              <input
                type="date"
                required
                disabled={editingRuleId !== null}
                value={formStartDate}
                onChange={(e) => setFormStartDate(e.target.value)}
                className="mt-1 w-full min-h-[44px] sm:min-h-[40px] px-3 py-2 text-sm border rounded-lg font-mono tabular-nums disabled:opacity-60"
              />
            </label>

            <label className="block">
              <span className="text-[11px] font-medium text-[var(--pe-text-muted)]">
                {rCopy.endDateLabel}
              </span>
              <input
                type="date"
                value={formEndDate}
                onChange={(e) => setFormEndDate(e.target.value)}
                className="mt-1 w-full min-h-[44px] sm:min-h-[40px] px-3 py-2 text-sm border rounded-lg font-mono tabular-nums"
              />
            </label>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-1">
            <div className="flex flex-wrap items-center gap-4">
              {formType === 'expense' && (
                <label className="min-h-[44px] sm:min-h-0 inline-flex items-center gap-2 text-xs text-[var(--pe-text-secondary)]">
                  <input
                    type="checkbox"
                    checked={formIsSubscription}
                    onChange={(e) => setFormIsSubscription(e.target.checked)}
                    className="rounded"
                  />
                  <span>{rCopy.subscriptionToggle}</span>
                </label>
              )}

              <label className="min-h-[44px] sm:min-h-0 inline-flex items-center gap-2 text-xs text-[var(--pe-text-secondary)]">
                <input
                  type="checkbox"
                  checked={formAutoPost}
                  onChange={(e) => setFormAutoPost(e.target.checked)}
                  className="rounded"
                />
                <span>{rCopy.autoPostLabel}</span>
              </label>
            </div>

            <div className="flex items-center gap-2 self-end sm:self-auto">
              <button
                type="button"
                onClick={() => {
                  resetForm();
                  setShowForm(false);
                }}
                className="min-h-[44px] sm:min-h-[40px] px-3.5 py-2 rounded-lg border border-[var(--pe-border)] text-xs font-medium text-[var(--pe-text-muted)] hover:text-[var(--pe-text)]"
              >
                {rCopy.cancelBtn}
              </button>
              <button
                type="submit"
                disabled={savingForm}
                className="min-h-[44px] sm:min-h-[40px] px-4 py-2 rounded-lg bg-[var(--pe-accent-teal)] text-white dark:text-navy text-xs font-semibold hover:opacity-90 disabled:opacity-50"
              >
                {editingRuleId !== null ? rCopy.saveChangesBtn : rCopy.createBtn}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Filter Tabs + Rules List */}
      {rules.length === 0 ? (
        <EmptyBlock
          title={rCopy.emptyTitle}
          description={rCopy.emptyDesc}
          actionLabel={rCopy.emptyCta}
          onAction={openNewForm}
        />
      ) : (
        <div className="space-y-3">
          <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[var(--pe-inset)] border border-[var(--pe-border)] rounded-xl">
            {(
              [
                { id: 'all', label: `${rCopy.filterAll} (${rules.length})` },
                { id: 'subscriptions', label: rCopy.filterSubscriptions },
                { id: 'income', label: rCopy.filterIncome },
                { id: 'expenses', label: rCopy.filterExpenses },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`min-h-[44px] sm:min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap transition-colors ${
                  filter === tab.id
                    ? 'bg-[#161615] text-white dark:bg-ivory dark:text-navy'
                    : 'text-[var(--pe-text-muted)] hover:text-[var(--pe-text)]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {filteredRules.length === 0 ? (
            <p className="py-6 text-xs text-center text-[var(--pe-text-muted)]">{rCopy.noMatches}</p>
          ) : (
            <>
              {/* Mobile Stacked List */}
              <div className="md:hidden divide-y divide-[var(--pe-border)]">
                {filteredRules.map((rule) => {
                  const countdown = formatCountdown(rule);
                  const isBusy = busyRuleId === rule.id;
                  const localizedCat = c.categoryNames[rule.category] || rule.category;
                  return (
                    <div key={rule.id} className="py-3.5 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-sm font-medium text-[var(--pe-text)] truncate">
                            {rule.description || localizedCat}
                          </div>
                          <div className="text-xs text-[var(--pe-text-muted)] mt-0.5">
                            {localizedCat}
                            {rule.isSubscription ? ` · ${rCopy.subscriptionTag}` : ''}
                            {` · ${formatFrequencyLabel(rule.frequency, rule.dayOfMonth)}`}
                          </div>
                        </div>
                        <div
                          className={`font-mono text-sm font-semibold tabular-nums shrink-0 ${
                            rule.type === 'income'
                              ? 'text-[var(--pe-accent-emerald)]'
                              : 'text-[var(--pe-text)]'
                          }`}
                        >
                          {rule.type === 'income' ? '+' : '-'}
                          {formatCents(rule.amountCents, currency, language)}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2 font-mono tabular-nums text-[var(--pe-text-muted)]">
                          <CalendarClock className="w-3.5 h-3.5 text-[var(--pe-accent-teal)]" />
                          <span>{rule.nextRunDate}</span>
                          <span className={`font-sans ${countdown.toneClass}`}>· {countdown.text}</span>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handlePostRuleNow(rule)}
                            className="min-h-[44px] sm:min-h-[40px] px-2.5 text-xs font-medium text-[var(--pe-accent-teal)] hover:underline disabled:opacity-50"
                          >
                            {rCopy.postNowBtn}
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleToggleActive(rule)}
                            aria-label={rule.active ? rCopy.pauseAria : rCopy.resumeAria}
                            className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[var(--pe-text-muted)] hover:text-[var(--pe-text)]"
                          >
                            {rule.active ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => startEditingRule(rule)}
                            aria-label={rCopy.editAria}
                            className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[var(--pe-text-muted)] hover:text-[var(--pe-text)]"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleDeleteRule(rule.id)}
                            aria-label={rCopy.deleteAria}
                            className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[var(--pe-text-muted)] hover:text-[var(--pe-text)]"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Desktop Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-[var(--pe-border)] text-left text-xs text-[var(--pe-text-muted)]">
                      <th className="py-2.5 font-medium">{rCopy.colItem}</th>
                      <th className="py-2.5 font-medium">{rCopy.colCadence}</th>
                      <th className="py-2.5 font-medium">{rCopy.colNextRun}</th>
                      <th className="py-2.5 font-medium">{rCopy.colStatus}</th>
                      <th className="py-2.5 font-medium text-right">{rCopy.colAmount}</th>
                      <th className="py-2.5 font-medium text-right">{rCopy.colActions}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--pe-border)]">
                    {filteredRules.map((rule) => {
                      const countdown = formatCountdown(rule);
                      const isBusy = busyRuleId === rule.id;
                      const localizedCat = c.categoryNames[rule.category] || rule.category;
                      return (
                        <tr
                          key={rule.id}
                          className={`hover:bg-[var(--pe-inset)] transition-colors ${
                            !rule.active ? 'opacity-65' : ''
                          }`}
                        >
                          <td className="py-3 pr-3">
                            <div className="font-medium text-[var(--pe-text)]">
                              {rule.description || localizedCat}
                            </div>
                            <div className="text-xs text-[var(--pe-text-muted)] mt-0.5">
                              {localizedCat}
                              {rule.isSubscription ? ` · ${rCopy.subscriptionTag}` : ''}
                            </div>
                          </td>

                          <td className="py-3 pr-3 text-xs text-[var(--pe-text-secondary)] font-mono tabular-nums whitespace-nowrap">
                            {formatFrequencyLabel(rule.frequency, rule.dayOfMonth)}
                          </td>

                          <td className="py-3 pr-3">
                            <div className="text-xs font-mono tabular-nums text-[var(--pe-text)]">
                              {rule.nextRunDate}{' '}
                              <span className={`font-sans ${countdown.toneClass}`}>· {countdown.text}</span>
                            </div>
                            {(rule.lastRunDate || rule.endDate) && (
                              <div className="text-[11px] font-mono tabular-nums text-[var(--pe-text-muted)] mt-0.5">
                                {rule.lastRunDate ? `${rCopy.lastPostedPrefix} ${rule.lastRunDate}` : ''}
                                {rule.lastRunDate && rule.endDate ? ' · ' : ''}
                                {rule.endDate ? `${rCopy.endsPrefix} ${rule.endDate}` : ''}
                              </div>
                            )}
                          </td>

                          <td className="py-3 pr-3 text-xs whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5 text-[var(--pe-text-secondary)]">
                              {rule.active ? (
                                <CheckCircle2 className="w-3.5 h-3.5 text-[var(--pe-accent-emerald)]" />
                              ) : (
                                <PauseCircle className="w-3.5 h-3.5 text-[var(--pe-text-muted)]" />
                              )}
                              <span>{rule.active ? rCopy.activeTag : rCopy.pausedTag}</span>
                              <span className="text-[var(--pe-text-muted)]">·</span>
                              <span className="inline-flex items-center gap-1 text-[var(--pe-text-muted)]">
                                {rule.autoPost && <Zap className="w-3 h-3 text-[var(--pe-accent-teal)]" />}
                                {rule.autoPost ? rCopy.autoTag : rCopy.manualTag}
                              </span>
                            </div>
                          </td>

                          <td
                            className={`py-3 pl-3 text-right font-mono font-semibold tabular-nums whitespace-nowrap ${
                              rule.type === 'income'
                                ? 'text-[var(--pe-accent-emerald)]'
                                : 'text-[var(--pe-text)]'
                            }`}
                          >
                            {rule.type === 'income' ? '+' : '-'}
                            {formatCents(rule.amountCents, currency, language)}
                          </td>

                          <td className="py-3 pl-3 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => void handlePostRuleNow(rule)}
                                className="min-h-[40px] px-2.5 text-xs font-medium text-[var(--pe-accent-teal)] hover:underline disabled:opacity-50"
                              >
                                {rCopy.postNowBtn}
                              </button>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => void handleToggleActive(rule)}
                                title={rule.active ? rCopy.pauseAria : rCopy.resumeAria}
                                aria-label={rule.active ? rCopy.pauseAria : rCopy.resumeAria}
                                className="min-h-[40px] min-w-[34px] flex items-center justify-center text-[var(--pe-text-muted)] hover:text-[var(--pe-text)] disabled:opacity-50"
                              >
                                {rule.active ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                              </button>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => startEditingRule(rule)}
                                title={rCopy.editAria}
                                aria-label={rCopy.editAria}
                                className="min-h-[40px] min-w-[34px] flex items-center justify-center text-[var(--pe-text-muted)] hover:text-[var(--pe-text)] disabled:opacity-50"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => void handleDeleteRule(rule.id)}
                                title={rCopy.deleteAria}
                                aria-label={rCopy.deleteAria}
                                className="min-h-[40px] min-w-[34px] flex items-center justify-center text-[var(--pe-text-muted)] hover:text-[var(--pe-text)] disabled:opacity-50"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      )}
    </Panel>
  );
};
