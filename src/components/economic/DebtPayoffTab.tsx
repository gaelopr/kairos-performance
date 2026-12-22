import React, { useEffect, useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  ArrowDownToLine,
  CalendarCheck2,
  ChevronDown,
  Flame,
  Pause,
  Pencil,
  Play,
  Plus,
  Snowflake,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.tsx';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import { useConfetti } from '../../contexts/ConfettiContext.tsx';
import { apiRequest } from '../../lib/api.ts';
import {
  compareDebtPayoffStrategies,
  DEBT_CATEGORIES,
  DEBT_STARTER_PACKS,
} from '../../lib/economic/debtPayoff.ts';
import type { TemplateLang } from '../../lib/economic/financeTemplates.ts';
import type { EconomicTranslations } from '../../lib/i18n/bundles/economic.ts';
import {
  currentMonthKey,
  formatCents,
  formatCompactCents,
  resolveIntlLocale,
} from '../../lib/utils/format.ts';
import { centsToInputValue, tryParseMoneyToCents } from '../../lib/utils/money.ts';
import type {
  DebtAccountItem,
  DebtPayoffConfig,
  DebtPayoffStrategy,
} from '../../types/domain.ts';
import { EmptyBlock, Panel } from '../ui/Primitives.tsx';

interface DebtPayoffTabProps {
  c: EconomicTranslations;
  lang: TemplateLang;
  currency: string;
  onNotice: (msg: string | null) => void;
  onError: (msg: string | null) => void;
}

function formatMonthKeyDisplay(
  monthKey: string,
  language?: string,
  monthFormat: 'short' | 'long' = 'short'
): string {
  const [yStr, mStr] = monthKey.split('-');
  const y = Number(yStr);
  const m = Number(mStr);
  if (!Number.isFinite(y) || !Number.isFinite(m) || m < 1 || m > 12) return monthKey;
  const dt = new Date(Date.UTC(y, m - 1, 1));
  return dt.toLocaleDateString(resolveIntlLocale(language), {
    month: monthFormat,
    year: 'numeric',
    timeZone: 'UTC',
  });
}

function formatAprPct(aprBps: number): string {
  return `${(aprBps / 100).toFixed(aprBps % 100 === 0 ? 1 : 2)}%`;
}

export const DebtPayoffTab: React.FC<DebtPayoffTabProps> = ({
  c,
  lang,
  currency,
  onNotice,
  onError,
}) => {
  const { data, setData } = useAuth();
  const { language } = useAppPreferences();
  const { celebrate } = useConfetti();

  const dCopy = c.debtPayoff;
  const debts = data?.debtAccounts ?? [];
  const savedConfig: DebtPayoffConfig = data?.preferences.debtPayoffConfig ?? {
    strategy: 'avalanche',
    extraMonthlyCents: 20000,
  };

  const [strategy, setStrategy] = useState<DebtPayoffStrategy>(savedConfig.strategy);
  const [extraInput, setExtraInput] = useState<string>(() =>
    centsToInputValue(savedConfig.extraMonthlyCents)
  );
  const [lumpSumInput, setLumpSumInput] = useState<string>('0');
  const [savingConfig, setSavingConfig] = useState(false);

  const [showStarterPack, setShowStarterPack] = useState(false);
  const [applyingStarter, setApplyingStarter] = useState(false);
  const [importingLiabilities, setImportingLiabilities] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [editingDebtId, setEditingDebtId] = useState<number | null>(null);
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState<string>('Credit Card');
  const [formBalance, setFormBalance] = useState('');
  const [formAprPct, setFormAprPct] = useState('19.99');
  const [formMinPayment, setFormMinPayment] = useState('');
  const [savingDebt, setSavingDebt] = useState(false);
  const [busyDebtId, setBusyDebtId] = useState<number | null>(null);

  useEffect(() => {
    setStrategy(savedConfig.strategy);
    setExtraInput(centsToInputValue(savedConfig.extraMonthlyCents));
  }, [savedConfig.strategy, savedConfig.extraMonthlyCents]);

  const startMonthKey = currentMonthKey(data?.profile?.timezone);
  const extraMonthlyCents = Math.max(0, tryParseMoneyToCents(extraInput) ?? 0);
  const lumpSumCents = Math.max(0, tryParseMoneyToCents(lumpSumInput) ?? 0);
  const hasUnsavedConfigChanges =
    strategy !== savedConfig.strategy || extraMonthlyCents !== savedConfig.extraMonthlyCents;

  const comparison = useMemo(
    () =>
      compareDebtPayoffStrategies({
        debts,
        activeStrategy: strategy,
        extraMonthlyCents,
        lumpSumCents,
        startMonthKey,
      }),
    [debts, strategy, extraMonthlyCents, lumpSumCents, startMonthKey]
  );

  const unimportedLiabilities = useMemo(() => {
    const existingNames = new Set(debts.map((d) => d.name.trim().toLowerCase()));
    return (data?.netWorthItems ?? []).filter(
      (item) =>
        item.itemType === 'liability' &&
        item.amountCents > 0 &&
        !existingNames.has(item.name.trim().toLowerCase())
    );
  }, [data?.netWorthItems, debts]);

  if (!data) return null;

  const persistConfig = async (nextStrategy: DebtPayoffStrategy, nextExtraCents: number) => {
    setSavingConfig(true);
    onError(null);
    try {
      const res = await apiRequest<{ debtPayoffConfig: DebtPayoffConfig }>(
        '/api/economic/debt-config',
        {
          method: 'PATCH',
          body: JSON.stringify({
            strategy: nextStrategy,
            extraMonthlyCents: Math.max(0, Math.round(nextExtraCents)),
          }),
        }
      );
      setData((prev) =>
        prev
          ? {
              ...prev,
              preferences: {
                ...prev.preferences,
                debtPayoffConfig: res.debtPayoffConfig,
              },
            }
          : prev
      );
      onNotice(dCopy.strategySavedNotice);
    } catch (err: unknown) {
      onError((err as { message?: string })?.message || dCopy.saveConfigError);
    } finally {
      setSavingConfig(false);
    }
  };

  const handleSelectStrategy = (nextStrategy: DebtPayoffStrategy) => {
    setStrategy(nextStrategy);
    void persistConfig(nextStrategy, extraMonthlyCents);
  };

  const handleQuickBoost = (boostCents: number) => {
    setExtraInput(centsToInputValue(boostCents));
    void persistConfig(strategy, boostCents);
  };

  const openCreateForm = () => {
    if (showForm && editingDebtId === null) {
      setShowForm(false);
      return;
    }
    setEditingDebtId(null);
    setFormName('');
    setFormCategory('Credit Card');
    setFormBalance('');
    setFormAprPct('19.99');
    setFormMinPayment('');
    setShowForm(true);
  };

  const startEditDebt = (debt: DebtAccountItem) => {
    setEditingDebtId(debt.id);
    setFormName(debt.name);
    setFormCategory(debt.category);
    setFormBalance(centsToInputValue(debt.balanceCents));
    setFormAprPct((debt.aprBps / 100).toFixed(2));
    setFormMinPayment(centsToInputValue(debt.minPaymentCents));
    setShowForm(true);
  };

  const handleSubmitDebt = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = formName.trim();
    const parsedBalance = tryParseMoneyToCents(formBalance);
    const parsedMin = tryParseMoneyToCents(formMinPayment);
    const parsedApr = Number(formAprPct.replace(',', '.'));

    if (!trimmedName || parsedBalance === null || parsedMin === null || parsedMin <= 0) {
      onError(dCopy.saveError);
      return;
    }
    if (editingDebtId === null && parsedBalance <= 0) {
      onError(dCopy.saveError);
      return;
    }
    if (!Number.isFinite(parsedApr) || parsedApr < 0 || parsedApr > 99.99) {
      onError(dCopy.saveError);
      return;
    }

    const aprBps = Math.round(parsedApr * 100);
    setSavingDebt(true);
    onError(null);
    try {
      if (editingDebtId !== null) {
        const updated = await apiRequest<DebtAccountItem>(`/api/economic/debts/${editingDebtId}`, {
          method: 'PATCH',
          body: JSON.stringify({
            name: trimmedName,
            category: formCategory,
            balanceCents: parsedBalance,
            aprBps,
            minPaymentCents: parsedMin,
          }),
        });
        setData((prev) =>
          prev
            ? {
                ...prev,
                debtAccounts: (prev.debtAccounts ?? []).map((item) =>
                  item.id === updated.id ? updated : item
                ),
              }
            : prev
        );
      } else {
        const created = await apiRequest<DebtAccountItem>('/api/economic/debts', {
          method: 'POST',
          body: JSON.stringify({
            name: trimmedName,
            category: formCategory,
            balanceCents: parsedBalance,
            aprBps,
            minPaymentCents: parsedMin,
            active: true,
          }),
        });
        setData((prev) =>
          prev
            ? {
                ...prev,
                debtAccounts: [created, ...(prev.debtAccounts ?? [])],
              }
            : prev
        );
        celebrate({ xp: 10, confetti: false, label: created.name });
      }
      setShowForm(false);
      setEditingDebtId(null);
    } catch (err: unknown) {
      onError((err as { message?: string })?.message || dCopy.saveError);
    } finally {
      setSavingDebt(false);
    }
  };

  const handleToggleActive = async (debt: DebtAccountItem) => {
    setBusyDebtId(debt.id);
    onError(null);
    try {
      const updated = await apiRequest<DebtAccountItem>(`/api/economic/debts/${debt.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ active: !debt.active }),
      });
      setData((prev) =>
        prev
          ? {
              ...prev,
              debtAccounts: (prev.debtAccounts ?? []).map((item) =>
                item.id === updated.id ? updated : item
              ),
            }
          : prev
      );
    } catch (err: unknown) {
      onError((err as { message?: string })?.message || dCopy.saveError);
    } finally {
      setBusyDebtId(null);
    }
  };

  const handleDeleteDebt = async (id: number) => {
    setBusyDebtId(id);
    onError(null);
    try {
      await apiRequest(`/api/economic/debts/${id}`, { method: 'DELETE' });
      setData((prev) =>
        prev
          ? {
              ...prev,
              debtAccounts: (prev.debtAccounts ?? []).filter((item) => item.id !== id),
            }
          : prev
      );
      if (editingDebtId === id) {
        setShowForm(false);
        setEditingDebtId(null);
      }
    } catch (err: unknown) {
      onError((err as { message?: string })?.message || dCopy.deleteError);
    } finally {
      setBusyDebtId(null);
    }
  };

  const handleImportLiabilities = async () => {
    setImportingLiabilities(true);
    onError(null);
    try {
      const res = await apiRequest<{ imported: number; debtAccounts: DebtAccountItem[] }>(
        '/api/economic/debts/import-liabilities',
        { method: 'POST' }
      );
      setData((prev) =>
        prev
          ? {
              ...prev,
              debtAccounts: res.debtAccounts,
            }
          : prev
      );
      if (res.imported > 0) {
        celebrate({ xp: 15, confetti: false });
        onNotice(`${dCopy.importedNoticePrefix} ${res.imported} ${dCopy.importedNoticeSuffix}`);
      } else {
        onNotice(dCopy.noNewLiabilitiesNotice);
      }
    } catch (err: unknown) {
      onError((err as { message?: string })?.message || dCopy.importError);
    } finally {
      setImportingLiabilities(false);
    }
  };

  const handleApplyStarterPack = async () => {
    const pack = DEBT_STARTER_PACKS[0];
    if (!pack) return;
    setApplyingStarter(true);
    onError(null);
    try {
      const createdList: DebtAccountItem[] = [];
      for (const tpl of pack.debts) {
        const created = await apiRequest<DebtAccountItem>('/api/economic/debts', {
          method: 'POST',
          body: JSON.stringify({
            name: tpl.name[lang],
            category: tpl.category,
            balanceCents: tpl.balanceCents,
            aprBps: tpl.aprBps,
            minPaymentCents: tpl.minPaymentCents,
            active: true,
          }),
        });
        createdList.push(created);
      }
      setData((prev) =>
        prev
          ? {
              ...prev,
              debtAccounts: [...createdList, ...(prev.debtAccounts ?? [])],
            }
          : prev
      );
      setShowStarterPack(false);
      celebrate({ xp: 15, confetti: false });
      onNotice(dCopy.starterAppliedNotice);
    } catch (err: unknown) {
      onError((err as { message?: string })?.message || dCopy.saveError);
    } finally {
      setApplyingStarter(false);
    }
  };

  const { activePlan, avalanche, snowball, avalancheInterestSavingsCents, monthsSavedVsMinimum, interestSavedVsMinimumCents } = comparison;
  const activeCount = debts.filter((d) => d.active && d.balanceCents > 0).length;

  const formatDurationLabel = (months: number) =>
    `${months} ${months === 1 ? dCopy.monthSingular : dCopy.monthsWord}`;

  return (
    <div className="space-y-6">
      {/* 1. Debt-Free Date Projector & Strategy Controls */}
      <Panel className="p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="min-w-0">
            <h2 className="font-display text-lg font-semibold tracking-tight text-[var(--pe-text)]">
              {dCopy.title}
            </h2>
            <p className="text-xs sm:text-sm text-[var(--pe-text-muted)] mt-0.5">
              {dCopy.subtitle}
            </p>
          </div>

          <div
            role="radiogroup"
            aria-label={dCopy.title}
            className="inline-flex items-center gap-1 p-1 rounded-xl bg-[var(--pe-inset)] border border-[var(--pe-border)] shrink-0 self-start"
          >
            <button
              type="button"
              role="radio"
              aria-checked={strategy === 'avalanche'}
              onClick={() => handleSelectStrategy('avalanche')}
              className={`min-h-[44px] sm:min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                strategy === 'avalanche'
                  ? 'bg-[#161615] text-white dark:bg-ivory dark:text-navy shadow-xs'
                  : 'text-[var(--pe-text-muted)] hover:text-[var(--pe-text)]'
              }`}
            >
              <Flame className="w-3.5 h-3.5" />
              <span>{dCopy.avalancheLabel}</span>
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={strategy === 'snowball'}
              onClick={() => handleSelectStrategy('snowball')}
              className={`min-h-[44px] sm:min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                strategy === 'snowball'
                  ? 'bg-[#161615] text-white dark:bg-ivory dark:text-navy shadow-xs'
                  : 'text-[var(--pe-text-muted)] hover:text-[var(--pe-text)]'
              }`}
            >
              <Snowflake className="w-3.5 h-3.5" />
              <span>{dCopy.snowballLabel}</span>
            </button>
          </div>
        </div>

        <p className="text-xs text-[var(--pe-text-muted)]">
          {strategy === 'avalanche' ? dCopy.avalancheDesc : dCopy.snowballDesc}
        </p>

        {/* Controls Bar: Extra Monthly Payment + Quick Boosts + One-time Windfall */}
        <div className="pt-4 border-t border-[var(--pe-border)] grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="debt-extra-monthly"
                className="text-xs font-medium text-[var(--pe-text-secondary)]"
              >
                {dCopy.extraMonthlyLabel}
              </label>
              <span className="text-[11px] font-mono tabular-nums text-[var(--pe-text-muted)]">
                {formatCents(extraMonthlyCents, currency, language)}/mo
              </span>
            </div>
            <div className="flex items-center gap-2">
              <input
                id="debt-extra-monthly"
                type="number"
                min={0}
                step="10"
                value={extraInput}
                onChange={(e) => setExtraInput(e.target.value)}
                className="w-28 px-3 py-2 min-h-[44px] sm:min-h-[40px] text-sm font-mono tabular-nums border border-[var(--pe-input-border)] bg-[var(--pe-input-bg)] text-[var(--pe-text)] rounded-lg"
              />
              <input
                type="range"
                aria-label={dCopy.extraMonthlyLabel}
                min={0}
                max={200000}
                step={2500}
                value={Math.min(200000, extraMonthlyCents)}
                onChange={(e) => setExtraInput(centsToInputValue(Number(e.target.value)))}
                className="flex-1 min-h-[44px] sm:min-h-0 accent-[var(--pe-accent-teal)] cursor-pointer"
              />
            </div>
          </div>

          <div className="md:col-span-4 space-y-1.5">
            <div className="text-xs font-medium text-[var(--pe-text-secondary)]">
              {dCopy.quickBoostLabel}
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {[0, 10000, 25000, 50000].map((boostCents) => {
                const isSelected = extraMonthlyCents === boostCents;
                return (
                  <button
                    key={boostCents}
                    type="button"
                    onClick={() => handleQuickBoost(boostCents)}
                    className={`min-h-[44px] sm:min-h-[40px] px-2.5 py-1.5 rounded-lg text-xs font-mono tabular-nums border transition-colors ${
                      isSelected
                        ? 'border-[var(--pe-accent-teal)] bg-[var(--pe-control)] text-[var(--pe-text)] font-semibold'
                        : 'border-[var(--pe-border)] bg-[var(--pe-inset)] text-[var(--pe-text-muted)] hover:text-[var(--pe-text)]'
                    }`}
                  >
                    +{formatCompactCents(boostCents, currency, language)}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="md:col-span-3 flex items-end gap-2">
            <label className="flex-1 block min-w-0">
              <span className="text-xs font-medium text-[var(--pe-text-secondary)] block truncate">
                {dCopy.lumpSumLabel}
              </span>
              <input
                type="number"
                min={0}
                step="50"
                value={lumpSumInput}
                onChange={(e) => setLumpSumInput(e.target.value)}
                className="mt-1 w-full px-3 py-2 min-h-[44px] sm:min-h-[40px] text-sm font-mono tabular-nums border border-[var(--pe-input-border)] bg-[var(--pe-input-bg)] text-[var(--pe-text)] rounded-lg"
              />
            </label>
            {hasUnsavedConfigChanges && (
              <button
                type="button"
                disabled={savingConfig}
                onClick={() => void persistConfig(strategy, extraMonthlyCents)}
                className="min-h-[44px] sm:min-h-[40px] px-3.5 py-2 rounded-lg bg-teal-deep text-white hover:bg-[#0A634D] dark:bg-teal-muted dark:text-navy text-xs font-semibold whitespace-nowrap disabled:opacity-60"
              >
                {savingConfig ? dCopy.savingPlanBtn : dCopy.savePlanBtn}
              </button>
            )}
          </div>
        </div>

        {/* Unboxed 4-Column Hairline KPI Strip */}
        <div className="pt-4 border-t border-[var(--pe-border)] grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[var(--pe-border)]">
          <div className="py-3 sm:py-0 sm:pr-4 min-w-0">
            <div className="text-xs font-medium text-[var(--pe-text-muted)] flex items-center gap-1.5">
              <CalendarCheck2 className="w-3.5 h-3.5 text-[var(--pe-accent-teal)] shrink-0" />
              <span className="truncate">{dCopy.debtFreeDateLabel}</span>
            </div>
            <div className="mt-1 font-display text-2xl font-semibold tabular-nums tracking-tight text-[var(--pe-accent-teal)] truncate">
              {activeCount === 0
                ? dCopy.debtFreeNow
                : activePlan.stalled
                ? '—'
                : formatMonthKeyDisplay(activePlan.debtFreeMonthKey, language, 'long')}
            </div>
            <div className="mt-1 text-xs font-mono tabular-nums text-[var(--pe-text-muted)] truncate">
              {activeCount === 0
                ? '0 ' + dCopy.monthsWord
                : activePlan.stalled
                ? dCopy.stalledBadge
                : `${formatDurationLabel(activePlan.monthsToPayoff)}${
                    monthsSavedVsMinimum > 0
                      ? ` · -${monthsSavedVsMinimum} ${dCopy.fasterVsMinSuffix}`
                      : ` · ${dCopy.baselineOnlyHint}`
                  }`}
            </div>
          </div>

          <div className="py-3 sm:py-0 sm:px-4 min-w-0">
            <div className="text-xs font-medium text-[var(--pe-text-muted)] truncate">
              {dCopy.totalDebtLabel}
            </div>
            <div className="mt-1 font-display text-2xl font-semibold font-mono tabular-nums tracking-tight text-[var(--pe-text)] truncate">
              {formatCents(activePlan.totalStartingBalanceCents, currency, language)}
            </div>
            <div className="mt-1 text-xs font-mono tabular-nums text-[var(--pe-text-muted)] truncate">
              {formatAprPct(activePlan.weightedAvgAprBps)} {dCopy.weightedAprSuffix} ·{' '}
              {formatCents(activePlan.totalMinPaymentCents, currency, language)}
              {dCopy.minMonthlySuffix}
            </div>
          </div>

          <div className="py-3 sm:py-0 sm:px-4 min-w-0">
            <div className="text-xs font-medium text-[var(--pe-text-muted)] truncate">
              {dCopy.totalInterestLabel}
            </div>
            <div className="mt-1 font-display text-2xl font-semibold font-mono tabular-nums tracking-tight text-[var(--pe-text)] truncate">
              {formatCents(activePlan.totalInterestCents, currency, language)}
            </div>
            <div className="mt-1 text-xs font-mono tabular-nums text-[var(--pe-accent-emerald)] truncate">
              {interestSavedVsMinimumCents > 0
                ? `${dCopy.interestSavedPrefix} ${formatCents(interestSavedVsMinimumCents, currency, language)} ${dCopy.minOnlyLabel}`
                : formatCents(activePlan.totalMonthlyBudgetCents, currency, language) + '/mo'}
            </div>
          </div>

          <div className="py-3 sm:py-0 sm:pl-4 min-w-0">
            <div className="text-xs font-medium text-[var(--pe-text-muted)] truncate">
              {dCopy.comparisonLabel}
            </div>
            <div className="mt-1 font-display text-xl sm:text-2xl font-semibold font-mono tabular-nums tracking-tight text-[var(--pe-text)] truncate">
              {activeCount === 0
                ? '—'
                : avalancheInterestSavingsCents > 0
                ? `${dCopy.avalancheSavesPrefix} ${formatCents(avalancheInterestSavingsCents, currency, language)}`
                : avalancheInterestSavingsCents < 0
                ? `${formatCents(Math.abs(avalancheInterestSavingsCents), currency, language)}`
                : dCopy.strategiesTie}
            </div>
            <div className="mt-1 text-xs font-mono tabular-nums text-[var(--pe-text-muted)] truncate">
              {snowball.firstPayoffMonthKey
                ? `${dCopy.snowballFirstWinPrefix} ${formatMonthKeyDisplay(
                    snowball.firstPayoffMonthKey,
                    language,
                    'short'
                  )}`
                : `${dCopy.avalancheSeries}: ${formatDurationLabel(avalanche.monthsToPayoff)}`}
            </div>
          </div>
        </div>

        {activePlan.stalled && activeCount > 0 && (
          <div className="p-3.5 rounded-xl border border-[var(--pe-accent-amber)]/50 bg-[var(--pe-inset)] flex items-start gap-2.5 text-xs text-[var(--pe-text)]">
            <AlertTriangle className="w-4 h-4 text-[var(--pe-accent-amber)] shrink-0 mt-0.5" />
            <span>{dCopy.stalledWarning}</span>
          </div>
        )}
      </Panel>

      {/* 2. Trajectory Comparison Chart */}
      {activeCount > 0 && comparison.chartSeries.length > 1 && (
        <Panel className="p-5 space-y-4">
          <div>
            <h3 className="font-display text-base font-semibold text-[var(--pe-text)]">
              {dCopy.chartTitle}
            </h3>
            <p className="text-xs text-[var(--pe-text-muted)] mt-0.5">{dCopy.chartSubtitle}</p>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={comparison.chartSeries}
                margin={{ top: 10, right: 16, left: 8, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="var(--pe-chart-grid)" />
                <XAxis
                  dataKey="monthKey"
                  tick={{ fontSize: 11, fill: 'var(--pe-chart-tick)' }}
                  tickFormatter={(value) => formatMonthKeyDisplay(String(value), language, 'short')}
                  minTickGap={28}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: 'var(--pe-chart-tick)' }}
                  tickFormatter={(value) => formatCompactCents(Number(value), currency, language)}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--pe-chart-tooltip-bg)',
                    borderColor: 'var(--pe-chart-tooltip-border)',
                    color: 'var(--pe-chart-tooltip-text)',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                  formatter={(value: unknown) => formatCents(Number(value), currency, language)}
                  labelFormatter={(label) => formatMonthKeyDisplay(String(label), language, 'long')}
                />
                <Legend wrapperStyle={{ fontSize: 12, color: 'var(--pe-text-secondary)' }} />
                <Area
                  type="monotone"
                  dataKey="baselineBalanceCents"
                  name={dCopy.baselineSeries}
                  stroke="var(--pe-text-muted)"
                  fill="var(--pe-text-muted)"
                  fillOpacity={0.05}
                  strokeDasharray="4 4"
                  strokeWidth={1.75}
                />
                <Area
                  type="monotone"
                  dataKey="snowballBalanceCents"
                  name={dCopy.snowballSeries}
                  stroke="var(--pe-accent-blue)"
                  fill="var(--pe-accent-blue)"
                  fillOpacity={strategy === 'snowball' ? 0.16 : 0.06}
                  strokeWidth={strategy === 'snowball' ? 2.5 : 1.75}
                />
                <Area
                  type="monotone"
                  dataKey="avalancheBalanceCents"
                  name={dCopy.avalancheSeries}
                  stroke="var(--pe-accent-teal)"
                  fill="var(--pe-accent-teal)"
                  fillOpacity={strategy === 'avalanche' ? 0.18 : 0.06}
                  strokeWidth={strategy === 'avalanche' ? 2.5 : 1.75}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      )}

      {/* 3. Payoff Sequence & Rollover Milestones */}
      {activePlan.milestones.length > 0 && (
        <Panel className="p-5 space-y-4">
          <div>
            <h3 className="font-display text-base font-semibold text-[var(--pe-text)]">
              {dCopy.ladderTitle}
            </h3>
            <p className="text-xs text-[var(--pe-text-muted)] mt-0.5">{dCopy.ladderSubtitle}</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--pe-border)] text-[11px] uppercase tracking-wider text-[var(--pe-text-muted)]">
                  <th className="py-2 pr-3 font-medium">{dCopy.colPriority}</th>
                  <th className="py-2 pr-3 font-medium">{dCopy.colAccount}</th>
                  <th className="py-2 pr-3 font-medium text-right">{dCopy.colBalance}</th>
                  <th className="py-2 pr-3 font-medium text-right">{dCopy.colApr}</th>
                  <th className="py-2 pr-3 font-medium text-right">{dCopy.colMinPayment}</th>
                  <th className="py-2 pr-3 font-medium text-right">{dCopy.colTotalInterest}</th>
                  <th className="py-2 font-medium text-right">{dCopy.colPayoffDate}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--pe-border)] text-xs sm:text-sm">
                {activePlan.milestones.map((m) => (
                  <tr key={m.debtId}>
                    <td className="py-3 pr-3 font-mono font-semibold text-[var(--pe-accent-teal)] tabular-nums">
                      #{m.priorityOrder}
                    </td>
                    <td className="py-3 pr-3 min-w-[160px]">
                      <div className="font-medium text-[var(--pe-text)]">{m.name}</div>
                      <div className="text-xs text-[var(--pe-text-muted)]">
                        {dCopy.categoryNames[m.category] || m.category}
                      </div>
                    </td>
                    <td className="py-3 pr-3 text-right font-mono tabular-nums text-[var(--pe-text)]">
                      {formatCents(m.startingBalanceCents, currency, language)}
                    </td>
                    <td className="py-3 pr-3 text-right font-mono tabular-nums text-[var(--pe-text-secondary)]">
                      {formatAprPct(m.aprBps)}
                    </td>
                    <td className="py-3 pr-3 text-right font-mono tabular-nums text-[var(--pe-text-secondary)]">
                      {formatCents(m.minPaymentCents, currency, language)}
                    </td>
                    <td className="py-3 pr-3 text-right font-mono tabular-nums text-[var(--pe-text-muted)]">
                      {formatCents(m.totalInterestPaidCents, currency, language)}
                    </td>
                    <td className="py-3 text-right font-mono tabular-nums">
                      {m.payoffMonthKey ? (
                        <div>
                          <span className="font-medium text-[var(--pe-text)]">
                            {formatMonthKeyDisplay(m.payoffMonthKey, language, 'short')}
                          </span>
                          {m.payoffMonthIndex !== null && (
                            <span className="block text-[11px] text-[var(--pe-text-muted)]">
                              {dCopy.monthAxisPrefix} {m.payoffMonthIndex}
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="text-[var(--pe-accent-amber)] font-medium">
                          {dCopy.stalledBadge}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      {/* 4. Debt Accounts CRUD & Net Worth Liability Importer */}
      <Panel className="p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-base font-semibold text-[var(--pe-text)]">
              {dCopy.accountsTitle}
            </h3>
            <p className="text-xs text-[var(--pe-text-muted)] mt-0.5">{dCopy.accountsSubtitle}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {unimportedLiabilities.length > 0 && (
              <button
                type="button"
                disabled={importingLiabilities}
                onClick={() => void handleImportLiabilities()}
                className="min-h-[44px] sm:min-h-[40px] px-3 py-2 rounded-lg border border-[var(--pe-border-strong)] bg-[var(--pe-inset)] text-xs font-medium text-[var(--pe-text)] hover:bg-[var(--pe-control)] inline-flex items-center gap-1.5 whitespace-nowrap disabled:opacity-60"
              >
                <ArrowDownToLine className="w-3.5 h-3.5" />
                <span>
                  {dCopy.importLiabilitiesBtn} ({unimportedLiabilities.length})
                </span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowStarterPack((v) => !v)}
              className="min-h-[44px] sm:min-h-[40px] px-3 py-2 rounded-lg border border-[var(--pe-border)] text-xs font-medium text-[var(--pe-accent-teal)] hover:bg-[var(--pe-inset)] inline-flex items-center gap-1 whitespace-nowrap"
            >
              <span>{dCopy.templatesBtn}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${showStarterPack ? 'rotate-180' : ''}`}
              />
            </button>
            <button
              type="button"
              onClick={openCreateForm}
              className="min-h-[44px] sm:min-h-[40px] px-3.5 py-2 rounded-lg bg-[#161615] text-white hover:bg-[#2E2E2B] dark:bg-ivory dark:text-navy dark:hover:bg-[#E4E4E7] text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{showForm && editingDebtId === null ? dCopy.cancelBtn : dCopy.addDebtBtn}</span>
            </button>
          </div>
        </div>

        {showStarterPack && DEBT_STARTER_PACKS[0] && (
          <div className="p-4 rounded-xl bg-[var(--pe-inset)] border border-[var(--pe-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="min-w-0 space-y-1">
              <div className="text-xs font-semibold text-[var(--pe-text)]">
                {DEBT_STARTER_PACKS[0].labels[lang]}
              </div>
              <div className="text-xs text-[var(--pe-text-muted)]">
                {DEBT_STARTER_PACKS[0].debts
                  .map(
                    (tpl) =>
                      `${tpl.name[lang]} (${formatCents(tpl.balanceCents, currency, language)} · ${formatAprPct(tpl.aprBps)})`
                  )
                  .join(' · ')}
              </div>
            </div>
            <button
              type="button"
              disabled={applyingStarter}
              onClick={() => void handleApplyStarterPack()}
              className="min-h-[44px] sm:min-h-[40px] px-3.5 py-2 rounded-lg bg-teal-deep text-white hover:bg-[#0A634D] dark:bg-teal-muted dark:text-navy text-xs font-semibold whitespace-nowrap shrink-0 disabled:opacity-60"
            >
              {dCopy.templatesBtn}
            </button>
          </div>
        )}

        {showForm && (
          <form
            onSubmit={handleSubmitDebt}
            className="p-4 rounded-xl bg-[var(--pe-inset)] border border-[var(--pe-border)] space-y-3"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <label className="block lg:col-span-2">
                <span className="text-xs text-[var(--pe-text-muted)]">{dCopy.colAccount}</span>
                <input
                  type="text"
                  required
                  maxLength={120}
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder={dCopy.namePh}
                  className="mt-1 w-full px-3 py-2 min-h-[44px] sm:min-h-[40px] text-sm border border-[var(--pe-input-border)] bg-[var(--pe-input-bg)] text-[var(--pe-text)] rounded-lg"
                />
              </label>
              <label className="block">
                <span className="text-xs text-[var(--pe-text-muted)]">{dCopy.categoryLabel}</span>
                <select
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value)}
                  className="mt-1 w-full px-3 py-2 min-h-[44px] sm:min-h-[40px] text-sm border border-[var(--pe-input-border)] bg-[var(--pe-input-bg)] text-[var(--pe-text)] rounded-lg"
                >
                  {DEBT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {dCopy.categoryNames[cat] || cat}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="text-xs text-[var(--pe-text-muted)]">{dCopy.balanceLabel}</span>
                <input
                  type="number"
                  required
                  min={editingDebtId !== null ? 0 : 0.01}
                  step="0.01"
                  value={formBalance}
                  onChange={(e) => setFormBalance(e.target.value)}
                  className="mt-1 w-full px-3 py-2 min-h-[44px] sm:min-h-[40px] text-sm font-mono tabular-nums border border-[var(--pe-input-border)] bg-[var(--pe-input-bg)] text-[var(--pe-text)] rounded-lg"
                />
              </label>
              <div className="grid grid-cols-2 gap-2">
                <label className="block">
                  <span className="text-xs text-[var(--pe-text-muted)]">{dCopy.aprLabel}</span>
                  <input
                    type="number"
                    required
                    min={0}
                    max={99.99}
                    step="0.01"
                    value={formAprPct}
                    onChange={(e) => setFormAprPct(e.target.value)}
                    className="mt-1 w-full px-2.5 py-2 min-h-[44px] sm:min-h-[40px] text-sm font-mono tabular-nums border border-[var(--pe-input-border)] bg-[var(--pe-input-bg)] text-[var(--pe-text)] rounded-lg"
                  />
                </label>
                <label className="block">
                  <span className="text-xs text-[var(--pe-text-muted)]">
                    {dCopy.minPaymentLabel}
                  </span>
                  <input
                    type="number"
                    required
                    min={1}
                    step="0.01"
                    value={formMinPayment}
                    onChange={(e) => setFormMinPayment(e.target.value)}
                    className="mt-1 w-full px-2.5 py-2 min-h-[44px] sm:min-h-[40px] text-sm font-mono tabular-nums border border-[var(--pe-input-border)] bg-[var(--pe-input-bg)] text-[var(--pe-text)] rounded-lg"
                  />
                </label>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingDebtId(null);
                }}
                className="min-h-[44px] sm:min-h-[40px] px-3.5 py-2 rounded-lg border border-[var(--pe-border)] text-xs font-medium text-[var(--pe-text-secondary)] hover:bg-[var(--pe-control)]"
              >
                {dCopy.cancelBtn}
              </button>
              <button
                type="submit"
                disabled={savingDebt}
                className="min-h-[44px] sm:min-h-[40px] px-4 py-2 rounded-lg bg-teal-deep text-white hover:bg-[#0A634D] dark:bg-teal-muted dark:text-navy text-xs font-semibold disabled:opacity-60"
              >
                {editingDebtId !== null ? dCopy.saveChangesBtn : dCopy.saveDebtBtn}
              </button>
            </div>
          </form>
        )}

        {debts.length === 0 ? (
          <EmptyBlock
            title={dCopy.emptyTitle}
            description={dCopy.emptyDesc}
            actionLabel={dCopy.emptyCta}
            onAction={openCreateForm}
          />
        ) : (
          <div className="divide-y divide-[var(--pe-border)]">
            {debts.map((debt) => (
              <div
                key={debt.id}
                className={`py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  !debt.active ? 'opacity-65' : ''
                }`}
              >
                <div className="min-w-0">
                  <div className="text-sm font-medium text-[var(--pe-text)] truncate">
                    {debt.name}
                  </div>
                  <div className="text-xs text-[var(--pe-text-muted)] mt-0.5">
                    {dCopy.categoryNames[debt.category] || debt.category} ·{' '}
                    <span
                      className={
                        debt.active
                          ? 'text-[var(--pe-accent-teal)] font-medium'
                          : 'text-[var(--pe-text-muted)]'
                      }
                    >
                      {debt.active ? dCopy.activeTag : dCopy.pausedTag}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between sm:justify-end gap-4">
                  <div className="flex items-center gap-4 font-mono tabular-nums text-xs sm:text-sm">
                    <div className="text-right">
                      <div className="font-semibold text-[var(--pe-text)]">
                        {formatCents(debt.balanceCents, currency, language)}
                      </div>
                      <div className="text-[11px] text-[var(--pe-text-muted)]">
                        {formatAprPct(debt.aprBps)} APR
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-[var(--pe-text-secondary)]">
                        {formatCents(debt.minPaymentCents, currency, language)}
                      </div>
                      <div className="text-[11px] text-[var(--pe-text-muted)]">
                        {dCopy.colMinPayment}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={busyDebtId === debt.id}
                      onClick={() => void handleToggleActive(debt)}
                      aria-label={debt.active ? dCopy.pauseAria : dCopy.resumeAria}
                      title={debt.active ? dCopy.pauseAria : dCopy.resumeAria}
                      className="min-w-[44px] min-h-[44px] sm:min-w-[40px] sm:min-h-[40px] inline-flex items-center justify-center rounded-lg text-[var(--pe-text-muted)] hover:text-[var(--pe-text)] hover:bg-[var(--pe-control)] transition-colors"
                    >
                      {debt.active ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    </button>
                    <button
                      type="button"
                      disabled={busyDebtId === debt.id}
                      onClick={() => startEditDebt(debt)}
                      aria-label={dCopy.editAria}
                      title={dCopy.editAria}
                      className="min-w-[44px] min-h-[44px] sm:min-w-[40px] sm:min-h-[40px] inline-flex items-center justify-center rounded-lg text-[var(--pe-text-muted)] hover:text-[var(--pe-text)] hover:bg-[var(--pe-control)] transition-colors"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={busyDebtId === debt.id}
                      onClick={() => void handleDeleteDebt(debt.id)}
                      aria-label={dCopy.deleteAria}
                      title={dCopy.deleteAria}
                      className="min-w-[44px] min-h-[44px] sm:min-w-[40px] sm:min-h-[40px] inline-flex items-center justify-center rounded-lg text-[var(--pe-text-muted)] hover:text-[#B91C1C] dark:hover:text-[#F87171] hover:bg-[var(--pe-control)] transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Panel>
    </div>
  );
};
