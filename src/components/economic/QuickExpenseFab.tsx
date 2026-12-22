import React, { useEffect, useState } from 'react';
import { Crown, Plus, X } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.tsx';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import { useBilling } from '../../contexts/BillingContext.tsx';
import { apiRequest } from '../../lib/api.ts';
import { getPlanEntitlements } from '../../lib/billing/plans.ts';
import { formatCents, todayIso } from '../../lib/utils/format.ts';
import { tryParseMoneyToCents } from '../../lib/utils/money.ts';
import { getQuickMoneyPresets } from '../mobile/QuickAddSheet.tsx';
import type { TransactionItem } from '../../types/domain.ts';

interface QuickExpenseFabProps {
  categories: string[];
  categoryNames: Record<string, string>;
  currency: string;
  onExpenseAdded?: (created: TransactionItem) => void;
}

export const QuickExpenseFab: React.FC<QuickExpenseFabProps> = ({
  categories,
  categoryNames,
  currency,
  onExpenseAdded,
}) => {
  const { data, setData } = useAuth();
  const { language, t } = useAppPreferences();
  const { openPaywall } = useBilling();
  const q = t.economic.quickExpense;
  const canUseQuickLog = getPlanEntitlements(data?.profile.planTier).quickLogAccess;

  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState(categories[1] || categories[0] || 'Food');
  const [date, setDate] = useState(todayIso());
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const previewCents = tryParseMoneyToCents(amount);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open]);

  const openModal = () => {
    if (!canUseQuickLog) {
      openPaywall('quick_log');
      return;
    }
    setErrorMsg(null);
    setDate(todayIso());
    setOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const amountCents = tryParseMoneyToCents(amount);
    if (amountCents === null || amountCents <= 0) {
      setErrorMsg(q.invalidAmount);
      return;
    }

    setSaving(true);
    setErrorMsg(null);
    try {
      const created = await apiRequest<TransactionItem>('/api/economic/transactions', {
        method: 'POST',
        body: JSON.stringify({
          type: 'expense',
          category,
          amountCents,
          description: note.trim(),
          occurredOn: date || todayIso(),
          isRecurring: false,
          recurringInterval: null,
        }),
      });
      setData((prev) =>
        prev ? { ...prev, transactions: [created, ...prev.transactions] } : prev
      );
      onExpenseAdded?.(created);
      setAmount('');
      setNote('');
      setOpen(false);
    } catch (err: any) {
      setErrorMsg(err?.message || q.saveError);
    } finally {
      setSaving(false);
    }
  };

  const modalSubtitle = q.modalSubtitleSuffix
    ? `${q.modalSubtitlePrefix} ${currency} ${q.modalSubtitleSuffix}`
    : `${q.modalSubtitlePrefix} ${currency}`;

  return (
    <>
      <button
        type="button"
        onClick={openModal}
        aria-label={canUseQuickLog ? q.fabAria : q.fabProAria}
        className="fixed right-[max(1rem,env(safe-area-inset-right))] bottom-[calc(env(safe-area-inset-bottom)+4.5rem)] lg:bottom-6 lg:right-6 z-40 inline-flex items-center gap-2 min-h-[52px] px-4 py-3 rounded-2xl bg-[#161615] text-white hover:bg-[#2E2E2B] dark:bg-teal-muted dark:text-navy dark:hover:bg-[#24AD84] text-xs sm:text-sm font-semibold shadow-lg transition-transform active:scale-[0.98] whitespace-nowrap"
      >
        {canUseQuickLog ? (
          <Plus className="w-4 h-4 shrink-0" />
        ) : (
          <Crown className="w-4 h-4 text-[#FBBF24] dark:text-navy shrink-0" />
        )}
        <span>{canUseQuickLog ? q.fabLabel : q.fabProLabel}</span>
      </button>

      {open && canUseQuickLog && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 pt-[max(0.75rem,env(safe-area-inset-top))] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] sm:p-4 sm:pt-[max(1rem,env(safe-area-inset-top))] sm:pb-[max(1rem,env(safe-area-inset-bottom))] bg-black/50 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="quick-expense-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget && !saving) setOpen(false);
          }}
        >
          <div className="w-full max-w-md bg-white dark:bg-[#18181B] border border-[#E4E2DC] dark:border-[#27272A] rounded-t-3xl sm:rounded-2xl p-5 sm:p-6 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:pb-6 max-h-[90dvh] overflow-y-auto space-y-4">
            <div className="sm:hidden -mt-2 pb-1 flex justify-center">
              <div className="w-10 h-1.5 rounded-full bg-[#D4D2CA] dark:bg-[#3F3F46]" />
            </div>
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2
                  id="quick-expense-modal-title"
                  className="font-display text-base sm:text-lg font-semibold text-[#161615] dark:text-ivory"
                >
                  {q.modalTitle}
                </h2>
                <p className="text-xs text-[#6F6F6A] dark:text-gray-soft mt-0.5">
                  {modalSubtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={q.closeAria}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-[#6F6F6A] hover:text-[#161615] hover:bg-[#F2F0EB] dark:text-gray-soft dark:hover:text-ivory dark:hover:bg-[#202024]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {errorMsg && (
              <div className="p-2.5 rounded-lg border border-[#B45309]/40 bg-amber-50 text-xs text-[#92400E] dark:border-[#FBBF24]/40 dark:bg-[#261F13] dark:text-[#FBBF24]">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-[#5C5B56] dark:text-[#A1A1AA]">
                    {q.amountLabel} ({currency})
                  </span>
                  <input
                    type="number"
                    required
                    min="0.01"
                    step="0.01"
                    inputMode="decimal"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0.00"
                    className="w-full min-h-[44px] px-3 py-2 text-sm border rounded-lg font-mono tabular-nums"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-medium text-[#5C5B56] dark:text-[#A1A1AA]">
                    {q.dateLabel}
                  </span>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full min-h-[44px] px-3 py-2 text-sm border rounded-lg font-mono tabular-nums"
                  />
                </label>
              </div>

              <div className="grid grid-cols-4 gap-1.5">
                {getQuickMoneyPresets(currency).map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setAmount(String(preset))}
                    className={`min-h-[44px] sm:min-h-[38px] px-2 py-1 rounded-lg border text-xs font-mono font-semibold tabular-nums transition-colors ${
                      amount === String(preset)
                        ? 'bg-[#161615] text-white border-[#161615] dark:bg-ivory dark:text-navy dark:border-ivory'
                        : 'bg-[#F8F7F4] text-[#454542] border-[#E4E2DC] hover:bg-[#EFECE6] dark:bg-navy dark:text-graphite dark:border-[#27272A]'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>

              <label className="block space-y-1">
                <span className="text-xs font-medium text-[#5C5B56] dark:text-[#A1A1AA]">
                  {q.categoryLabel}
                </span>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2 text-sm border rounded-lg"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {categoryNames[cat] || cat}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-medium text-[#5C5B56] dark:text-[#A1A1AA]">
                  {q.noteLabel}
                </span>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder={q.notePlaceholder}
                  className="w-full min-h-[44px] px-3 py-2 text-sm border rounded-lg"
                />
              </label>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="min-h-[44px] px-4 py-2 rounded-lg border border-[#E4E2DC] bg-white text-xs font-medium text-[#161615] hover:bg-[#F2F0EB] dark:border-[#27272A] dark:bg-transparent dark:text-ivory dark:hover:bg-[#202024]"
                >
                  {q.cancel}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="min-h-[44px] px-4 py-2 rounded-lg bg-[#161615] text-white hover:bg-[#2E2E2B] dark:bg-ivory dark:text-navy dark:hover:bg-[#E4E4E7] text-xs font-semibold whitespace-nowrap disabled:opacity-50"
                >
                  {saving
                    ? q.saving
                    : previewCents !== null && previewCents > 0
                      ? `${q.savePrefix} ${formatCents(previewCents, currency, language)}`
                      : q.saveDefault}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
