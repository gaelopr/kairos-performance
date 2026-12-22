import React, { useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, Camera, Plus } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.tsx';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import { useConfetti } from '../../contexts/ConfettiContext.tsx';
import { apiRequest } from '../../lib/api.ts';
import { ECONOMIC_UPGRADE_COPY } from '../../lib/economic/upgradesCopy.ts';
import { formatCents, todayIso } from '../../lib/utils/format.ts';
import { tryParseMoneyToCents } from '../../lib/utils/money.ts';
import type { TransactionItem } from '../../types/domain.ts';
import { Panel } from '../ui/Primitives.tsx';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from './economicCopy.ts';

interface QuickCashflowBarProps {
  currency: string;
  categoryNames: Record<string, string>;
  onOpenImport: (mode: 'receipt' | 'csv') => void;
  onNotice: (msg: string | null) => void;
  onError: (msg: string | null) => void;
}

export const QuickCashflowBar: React.FC<QuickCashflowBarProps> = ({
  currency,
  categoryNames,
  onOpenImport,
  onNotice,
  onError,
}) => {
  const { setData } = useAuth();
  const { language, timezone } = useAppPreferences();
  const { celebrate } = useConfetti();
  const qb = ECONOMIC_UPGRADE_COPY[language].quickBar;

  const [type, setType] = useState<'expense' | 'income'>('expense');
  const [category, setCategory] = useState('Food');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);

  const quickCats =
    type === 'expense' ? EXPENSE_CATEGORIES.slice(0, 6) : INCOME_CATEGORIES;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const amountCents = tryParseMoneyToCents(amount);
    if (amountCents === null || amountCents <= 0) return;
    setSaving(true);
    onError(null);
    onNotice(null);
    try {
      const created = await apiRequest<TransactionItem>('/api/economic/transactions', {
        method: 'POST',
        body: JSON.stringify({
          type,
          category,
          amountCents,
          description: note.trim(),
          occurredOn: todayIso(timezone),
          isRecurring: false,
          recurringInterval: null,
        }),
      });
      setData((prev) => (prev ? { ...prev, transactions: [created, ...prev.transactions] } : prev));
      celebrate({ xp: 10, sound: 'xp' });
      onNotice(
        `${qb.savedPrefix}: ${type === 'income' ? '+' : '-'}${formatCents(created.amountCents, currency, language)} · ${categoryNames[created.category] || created.category}`
      );
      setAmount('');
      setNote('');
    } catch (err: any) {
      onError(err?.message || 'Error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Panel className="p-4 sm:p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[var(--pe-inset)] border border-[var(--pe-border)]">
            <button
              type="button"
              onClick={() => {
                setType('expense');
                setCategory('Food');
              }}
              className={`min-h-[34px] px-2.5 py-1 rounded-md text-xs font-medium inline-flex items-center gap-1 transition-colors whitespace-nowrap ${
                type === 'expense'
                  ? 'bg-[var(--pe-text)] text-[var(--pe-surface)]'
                  : 'text-[var(--pe-text-muted)] hover:text-[var(--pe-text)]'
              }`}
            >
              <ArrowUpRight className="w-3.5 h-3.5" />
              <span>{qb.expense}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setType('income');
                setCategory('Salary');
              }}
              className={`min-h-[34px] px-2.5 py-1 rounded-md text-xs font-medium inline-flex items-center gap-1 transition-colors whitespace-nowrap ${
                type === 'income'
                  ? 'bg-[#15803D] text-white dark:bg-[#3DD68C] dark:text-navy'
                  : 'text-[var(--pe-text-muted)] hover:text-[var(--pe-text)]'
              }`}
            >
              <ArrowDownLeft className="w-3.5 h-3.5" />
              <span>{qb.income}</span>
            </button>
          </div>
          <span className="hidden sm:inline text-xs font-medium text-[var(--pe-text-muted)]">
            {qb.title}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onOpenImport('receipt')}
          className="min-h-[36px] px-3 py-1.5 rounded-lg border border-[var(--pe-border)] text-xs font-medium text-[var(--pe-text)] hover:border-teal-deep dark:hover:border-teal-muted hover:bg-[var(--pe-inset)] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
        >
          <Camera className="w-3.5 h-3.5 text-teal-deep dark:text-teal-muted" />
          <span>{qb.importBtn}</span>
        </button>
      </div>

      {/* 1-tap category buttons */}
      <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide pb-0.5">
        {quickCats.map((ck) => (
          <button
            key={ck}
            type="button"
            onClick={() => setCategory(ck)}
            className={`min-h-[34px] px-3 py-1 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              category === ck
                ? 'border-teal-deep bg-teal-deep/10 text-teal-deep dark:border-teal-muted dark:bg-teal-muted/15 dark:text-teal-muted'
                : 'border-[var(--pe-border)] text-[var(--pe-text-muted)] hover:text-[var(--pe-text)]'
            }`}
          >
            {categoryNames[ck] || ck}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-12 gap-2">
        <input
          type="number"
          step="0.01"
          min="0.01"
          required
          inputMode="decimal"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder={`${qb.amountPh} (${currency})`}
          className="col-span-5 sm:col-span-3 min-h-[42px] px-3 py-2 text-sm border rounded-lg font-mono tabular-nums"
        />
        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder={qb.notePh}
          className="col-span-7 sm:col-span-6 min-h-[42px] px-3 py-2 text-sm border rounded-lg"
        />
        <button
          type="submit"
          disabled={saving || !amount}
          className="col-span-12 sm:col-span-3 min-h-[42px] px-4 py-2 rounded-lg bg-[var(--pe-text)] text-[var(--pe-surface)] text-xs font-semibold inline-flex items-center justify-center gap-1.5 disabled:opacity-45 whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{saving ? qb.saving : qb.save}</span>
        </button>
      </form>
    </Panel>
  );
};
