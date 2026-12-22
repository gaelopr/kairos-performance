import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertCircle,
  AlertTriangle,
  Calendar,
  Check,
  CheckCircle2,
  CircleDashed,
  Pencil,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.tsx';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import { apiRequest } from '../../lib/api.ts';
import {
  type CategoryBreakdownRow,
  type CategoryBudgetStatus,
  computeMonthlyBudgetOverview,
  getAvailableBudgetMonths,
} from '../../lib/economic/budgetOverview.ts';
import type { EconomicTranslations } from '../../lib/i18n/bundles/economic.ts';
import {
  currentMonthKey,
  formatCents,
  formatCompactCents,
  resolveIntlLocale,
  todayIso,
} from '../../lib/utils/format.ts';
import { centsToInputValue, tryParseMoneyToCents } from '../../lib/utils/money.ts';
import type { BudgetItem } from '../../types/domain.ts';
import { EmptyBlock, Panel, ProgressBar } from '../ui/Primitives.tsx';
import { EXPENSE_CATEGORIES } from './economicCopy.ts';

interface MonthlyBudgetBreakdownSectionProps {
  c: EconomicTranslations;
  currency: string;
  onOpenTransactions: () => void;
  onError: (msg: string | null) => void;
  onNotice?: (msg: string | null) => void;
}

type ChartMode = 'breakdown' | 'comparison';

function formatMonthDisplay(monthKey: string, language: string): string {
  const [y = 1970, m = 1] = monthKey.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, 15));
  return dt.toLocaleDateString(resolveIntlLocale(language), {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export const MonthlyBudgetBreakdownSection: React.FC<MonthlyBudgetBreakdownSectionProps> = ({
  c,
  currency,
  onOpenTransactions,
  onError,
  onNotice,
}) => {
  const { data, setData, ensureDomainHistory } = useAuth();
  const { language, timezone } = useAppPreferences();
  const bo = c.budgetOverview;

  const activeCurrentMonth = currentMonthKey(timezone);
  const activeTodayIso = todayIso(timezone);

  const [selectedMonth, setSelectedMonth] = useState<string>(activeCurrentMonth);
  const [chartMode, setChartMode] = useState<ChartMode>('breakdown');
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);

  const [editingCategory, setEditingCategory] = useState<string | null>(null);
  const [editingLimitInput, setEditingLimitInput] = useState<string>('');
  const [savingLimit, setSavingLimit] = useState(false);

  const transactions = data?.transactions ?? [];
  const budgets = data?.budgets ?? [];

  const availableMonths = useMemo(
    () => getAvailableBudgetMonths(transactions, budgets, activeCurrentMonth),
    [transactions, budgets, activeCurrentMonth]
  );

  const effectiveMonthKey = availableMonths.includes(selectedMonth)
    ? selectedMonth
    : activeCurrentMonth;

  const overview = useMemo(
    () =>
      computeMonthlyBudgetOverview({
        transactions,
        budgets,
        monthKey: effectiveMonthKey,
        currentMonthKey: activeCurrentMonth,
        todayIso: activeTodayIso,
        categoryNames: c.categoryNames,
        knownCategories: EXPENSE_CATEGORIES,
      }),
    [transactions, budgets, effectiveMonthKey, activeCurrentMonth, activeTodayIso, c.categoryNames]
  );

  if (!data) return null;

  const focusedCategoryKey = hoveredCategory ?? activeCategory;
  const focusedRow: CategoryBreakdownRow | null =
    focusedCategoryKey
      ? overview.rows.find((r) => r.category === focusedCategoryKey) ?? null
      : null;

  const handleMonthSelect = (nextMonth: string) => {
    setSelectedMonth(nextMonth);
    setActiveCategory(null);
    setHoveredCategory(null);
    setEditingCategory(null);
    if (nextMonth !== activeCurrentMonth) {
      void ensureDomainHistory('economic', { all: true });
    }
  };

  const beginEditLimit = (row: CategoryBreakdownRow) => {
    setEditingCategory(row.category);
    setEditingLimitInput(
      row.budgetCents > 0 ? centsToInputValue(row.budgetCents) : ''
    );
  };

  const handleSaveLimit = async (category: string) => {
    const monthlyLimitCents = tryParseMoneyToCents(editingLimitInput);
    if (monthlyLimitCents === null || monthlyLimitCents <= 0) return;
    setSavingLimit(true);
    onError(null);
    try {
      const saved = await apiRequest<BudgetItem>('/api/economic/budgets', {
        method: 'POST',
        body: JSON.stringify({
          category,
          monthlyLimitCents,
          monthKey: effectiveMonthKey,
        }),
      });
      setData((prev) => {
        if (!prev) return prev;
        const filtered = prev.budgets.filter(
          (b) => !(b.category === saved.category && b.monthKey === saved.monthKey)
        );
        return { ...prev, budgets: [saved, ...filtered] };
      });
      setEditingCategory(null);
      setEditingLimitInput('');
      onNotice?.(
        `${c.categoryNames[category] || category}: ${formatCents(saved.monthlyLimitCents, currency, language)}`
      );
    } catch (err: unknown) {
      onError((err as { message?: string })?.message || bo.saveLimitError);
    } finally {
      setSavingLimit(false);
    }
  };

  const getStatusMeta = (
    status: CategoryBudgetStatus
  ): { label: string; textClass: string; Icon: React.FC<{ className?: string }> } => {
    switch (status) {
      case 'over_budget':
        return {
          label: bo.statusOverBudget,
          textClass: 'text-[#B45309] dark:text-[#E5B45D]',
          Icon: AlertCircle,
        };
      case 'near_limit':
        return {
          label: bo.statusNearLimit,
          textClass: 'text-[#B45309] dark:text-[#E5B45D]',
          Icon: AlertTriangle,
        };
      case 'on_track':
        return {
          label: bo.statusOnTrack,
          textClass: 'text-[var(--pe-accent-teal)]',
          Icon: CheckCircle2,
        };
      case 'unused':
        return {
          label: bo.statusUnused,
          textClass: 'text-[var(--pe-text-muted)]',
          Icon: CircleDashed,
        };
      case 'unbudgeted':
      default:
        return {
          label: bo.statusUnbudgeted,
          textClass: 'text-[var(--pe-text-muted)]',
          Icon: CircleDashed,
        };
    }
  };

  const isOverOverall =
    overview.totalBudgetedCents > 0 && overview.remainingBudgetCents < 0;

  return (
    <Panel className="p-5 sm:p-6 space-y-5">
      {/* Header Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-display text-base sm:text-lg font-semibold tracking-tight text-[var(--pe-text)]">
            {bo.title}
          </h2>
          <p className="text-xs sm:text-sm text-[var(--pe-text-muted)] mt-0.5">
            {bo.subtitle} ·{' '}
            <span className="capitalize font-medium text-[var(--pe-text-secondary)]">
              {formatMonthDisplay(effectiveMonthKey, language)}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <label className="inline-flex items-center gap-2 min-h-[44px] sm:min-h-[38px] px-3 py-1.5 rounded-lg border border-[var(--pe-border-strong)] bg-[var(--pe-input-bg)] text-xs font-medium text-[var(--pe-text)]">
            <Calendar className="w-3.5 h-3.5 text-[var(--pe-text-muted)] shrink-0" />
            <span className="sr-only">{bo.monthLabel}</span>
            <select
              value={effectiveMonthKey}
              onChange={(e) => handleMonthSelect(e.target.value)}
              aria-label={bo.monthLabel}
              className="bg-transparent text-xs font-medium text-[var(--pe-text)] focus:outline-none pr-1 cursor-pointer capitalize"
            >
              {availableMonths.map((mk) => (
                <option key={mk} value={mk}>
                  {formatMonthDisplay(mk, language)}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={onOpenTransactions}
            className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[38px] px-3 py-1.5 rounded-lg border border-[var(--pe-border-strong)] bg-[var(--pe-inset)] hover:bg-[var(--pe-control)] text-xs font-medium text-[var(--pe-text)] transition-colors whitespace-nowrap"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-[var(--pe-accent-teal)]" />
            {bo.manageBudgetsCta}
          </button>
        </div>
      </div>

      {overview.rows.length === 0 ? (
        <EmptyBlock
          title={bo.emptyTitle}
          description={bo.emptyDesc}
          actionLabel={bo.emptyCta}
          onAction={onOpenTransactions}
        />
      ) : (
        <>
          {/* Summary KPI Strip — hairline-divided columns, no nested cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t border-[var(--pe-border)]">
            <div className="min-w-0 space-y-1">
              <div className="text-xs font-medium text-[var(--pe-text-muted)] truncate">
                {bo.totalSpent}
              </div>
              <div className="font-display text-lg sm:text-xl font-semibold text-[var(--pe-text)] tabular-nums truncate">
                {formatCents(overview.totalSpentCents, currency, language)}
              </div>
              <div className="text-xs text-[var(--pe-text-muted)] font-mono tabular-nums truncate">
                {overview.totalTxCount} {bo.entriesLabel}
                {overview.recurringTotalCents > 0
                  ? ` · ${formatCents(overview.recurringTotalCents, currency, language)} ${bo.recurringLabel}`
                  : ''}
              </div>
            </div>

            <div className="min-w-0 space-y-1">
              <div className="text-xs font-medium text-[var(--pe-text-muted)] truncate">
                {bo.totalBudgeted}
              </div>
              <div className="font-display text-lg sm:text-xl font-semibold text-[var(--pe-text)] tabular-nums truncate">
                {overview.totalBudgetedCents > 0
                  ? formatCents(overview.totalBudgetedCents, currency, language)
                  : '—'}
              </div>
              {overview.totalBudgetedCents > 0 ? (
                <div className="space-y-1.5 pt-0.5">
                  <div className="flex items-center justify-between text-xs font-mono tabular-nums text-[var(--pe-text-muted)]">
                    <span>
                      {overview.utilizationPct}% {bo.ofBudgetUsed}
                    </span>
                    <span>
                      {overview.pacing.elapsedMonthPct}% {bo.monthElapsed}
                    </span>
                  </div>
                  <div className="relative">
                    <ProgressBar
                      percent={Math.min(100, overview.utilizationPct)}
                      colorHex={
                        isOverOverall || overview.utilizationPct >= 90
                          ? 'var(--pe-accent-amber)'
                          : 'var(--pe-accent-teal)'
                      }
                    />
                    {overview.pacing.periodState === 'current' &&
                      overview.pacing.elapsedMonthPct > 0 &&
                      overview.pacing.elapsedMonthPct < 100 && (
                        <span
                          aria-hidden="true"
                          style={{ left: `${overview.pacing.elapsedMonthPct}%` }}
                          className="absolute -top-0.5 w-0.5 h-2.5 bg-[var(--pe-text)]/60 rounded-full pointer-events-none"
                        />
                      )}
                  </div>
                </div>
              ) : (
                <div className="text-xs text-[var(--pe-text-muted)]">{bo.noBudgetSet}</div>
              )}
            </div>

            <div className="min-w-0 space-y-1">
              <div className="text-xs font-medium text-[var(--pe-text-muted)] truncate">
                {isOverOverall ? bo.overBudgetBy : bo.remainingBudget}
              </div>
              <div
                className={`font-display text-lg sm:text-xl font-semibold tabular-nums truncate ${
                  overview.totalBudgetedCents === 0
                    ? 'text-[var(--pe-text-muted)]'
                    : isOverOverall
                      ? 'text-[#B45309] dark:text-[#E5B45D]'
                      : 'text-[#15803D] dark:text-[#34D399]'
                }`}
              >
                {overview.totalBudgetedCents > 0
                  ? `${isOverOverall ? '-' : ''}${formatCents(
                      Math.abs(overview.remainingBudgetCents),
                      currency,
                      language
                    )}`
                  : '—'}
              </div>
              <div className="text-xs text-[var(--pe-text-muted)] font-mono tabular-nums truncate">
                {overview.totalBudgetedCents > 0 &&
                overview.pacing.recommendedDailyAllowanceCents !== null
                  ? `${formatCents(
                      overview.pacing.recommendedDailyAllowanceCents,
                      currency,
                      language
                    )} ${bo.dailyAllowance}`
                  : overview.pacing.periodState === 'past'
                    ? bo.monthComplete
                    : overview.pacing.periodState === 'future'
                      ? bo.upcomingMonth
                      : `${overview.pacing.remainingDays}d`}
              </div>
            </div>

            <div className="min-w-0 space-y-1">
              <div className="text-xs font-medium text-[var(--pe-text-muted)] truncate">
                {bo.dailyPace}
              </div>
              <div className="font-display text-lg sm:text-xl font-semibold text-[var(--pe-text)] tabular-nums truncate">
                {overview.pacing.elapsedDays > 0
                  ? `${formatCents(overview.pacing.dailyAvgSpentCents, currency, language)}${bo.perDay}`
                  : '—'}
              </div>
              <div className="text-xs text-[var(--pe-text-muted)] font-mono tabular-nums truncate">
                {overview.pacing.periodState === 'current'
                  ? `${bo.projectedEnd}: ${formatCents(
                      overview.pacing.projectedMonthEndCents,
                      currency,
                      language
                    )}`
                  : `${overview.pacing.elapsedDays}/${overview.pacing.daysInMonth}d`}
              </div>
            </div>
          </div>

          {/* Inline Category Status Summary Strip (zero-pill, icon + text) */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[var(--pe-text-muted)] pt-3 border-t border-[var(--pe-border)] font-medium">
            {overview.statusCounts.onTrack > 0 && (
              <span className="inline-flex items-center gap-1.5 text-[var(--pe-accent-teal)]">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span className="tabular-nums">
                  {overview.statusCounts.onTrack} {bo.onTrackCount}
                </span>
              </span>
            )}
            {overview.statusCounts.nearLimit > 0 && (
              <span className="inline-flex items-center gap-1.5 text-[#B45309] dark:text-[#E5B45D]">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span className="tabular-nums">
                  {overview.statusCounts.nearLimit} {bo.nearLimitCount}
                </span>
              </span>
            )}
            {overview.statusCounts.overBudget > 0 && (
              <span className="inline-flex items-center gap-1.5 text-[#B45309] dark:text-[#E5B45D] font-semibold">
                <AlertCircle className="w-3.5 h-3.5" />
                <span className="tabular-nums">
                  {overview.statusCounts.overBudget} {bo.overBudgetCount}
                </span>
              </span>
            )}
            {overview.statusCounts.unbudgeted > 0 && (
              <span className="inline-flex items-center gap-1.5 text-[var(--pe-text-muted)]">
                <CircleDashed className="w-3.5 h-3.5" />
                <span className="tabular-nums">
                  {overview.statusCounts.unbudgeted} {bo.unbudgetedCount} (
                  {formatCents(overview.unbudgetedSpentCents, currency, language)})
                </span>
              </span>
            )}
          </div>

          {/* 2-Column Analytical Grid: Interactive Chart + Hairline Category Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-4 border-t border-[var(--pe-border)] items-start">
            {/* Left Column: Chart */}
            <div className="lg:col-span-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[var(--pe-inset)] border border-[var(--pe-border)]">
                  <button
                    type="button"
                    onClick={() => setChartMode('breakdown')}
                    className={`min-h-[44px] sm:min-h-[32px] px-3 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                      chartMode === 'breakdown'
                        ? 'bg-[var(--pe-surface)] text-[var(--pe-text)] shadow-xs'
                        : 'text-[var(--pe-text-muted)] hover:text-[var(--pe-text)]'
                    }`}
                  >
                    {bo.modeBreakdown}
                  </button>
                  <button
                    type="button"
                    onClick={() => setChartMode('comparison')}
                    className={`min-h-[44px] sm:min-h-[32px] px-3 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                      chartMode === 'comparison'
                        ? 'bg-[var(--pe-surface)] text-[var(--pe-text)] shadow-xs'
                        : 'text-[var(--pe-text-muted)] hover:text-[var(--pe-text)]'
                    }`}
                  >
                    {bo.modeBudgetVsSpent}
                  </button>
                </div>

                {activeCategory && (
                  <button
                    type="button"
                    onClick={() => setActiveCategory(null)}
                    className="min-h-[44px] sm:min-h-0 px-2 sm:px-0 inline-flex items-center text-xs font-medium text-[var(--pe-accent-teal)] hover:underline whitespace-nowrap"
                  >
                    {bo.allExpensesLabel}
                  </button>
                )}
              </div>

              {chartMode === 'breakdown' ? (
                overview.expenseSlices.length > 0 ? (
                  <div className="space-y-4">
                    <div className="relative h-64 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={overview.expenseSlices}
                            dataKey="actualCents"
                            nameKey="displayCategory"
                            cx="50%"
                            cy="50%"
                            innerRadius="62%"
                            outerRadius="88%"
                            paddingAngle={2}
                            stroke="var(--pe-surface)"
                            strokeWidth={2}
                            onMouseEnter={(_, index) => {
                              const slice = overview.expenseSlices[index];
                              if (slice) setHoveredCategory(slice.category);
                            }}
                            onMouseLeave={() => setHoveredCategory(null)}
                            onClick={(_, index) => {
                              const slice = overview.expenseSlices[index];
                              if (!slice) return;
                              setActiveCategory((prev) =>
                                prev === slice.category ? null : slice.category
                              );
                            }}
                          >
                            {overview.expenseSlices.map((slice) => {
                              const dimmed =
                                focusedCategoryKey !== null &&
                                focusedCategoryKey !== slice.category;
                              return (
                                <Cell
                                  key={slice.category}
                                  fill={slice.colorHex}
                                  fillOpacity={dimmed ? 0.35 : 1}
                                  className="cursor-pointer transition-opacity duration-150 outline-none"
                                />
                              );
                            })}
                          </Pie>
                          <Tooltip
                            content={({ active, payload }) => {
                              if (!active || !payload || payload.length === 0) return null;
                              const row = payload[0]?.payload as CategoryBreakdownRow | undefined;
                              if (!row) return null;
                              return (
                                <div
                                  style={{
                                    backgroundColor: 'var(--pe-chart-tooltip-bg)',
                                    borderColor: 'var(--pe-chart-tooltip-border)',
                                    color: 'var(--pe-chart-tooltip-text)',
                                  }}
                                  className="rounded-xl border px-3 py-2 text-xs shadow-md space-y-0.5"
                                >
                                  <div className="font-semibold flex items-center gap-1.5">
                                    <span
                                      className="w-2 h-2 rounded-xs inline-block shrink-0"
                                      style={{ backgroundColor: row.colorHex }}
                                    />
                                    {row.displayCategory}
                                  </div>
                                  <div className="font-mono tabular-nums">
                                    {formatCents(row.actualCents, currency, language)} ·{' '}
                                    {row.shareOfSpendPct}%
                                  </div>
                                  {row.budgetCents > 0 && (
                                    <div className="text-[11px] opacity-80 font-mono tabular-nums">
                                      {bo.budgetLabel}:{' '}
                                      {formatCents(row.budgetCents, currency, language)}
                                    </div>
                                  )}
                                </div>
                              );
                            }}
                          />
                        </PieChart>
                      </ResponsiveContainer>

                      {/* Center Donut Callout */}
                      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-10">
                        {focusedRow ? (
                          <>
                            <span className="text-[11px] font-medium text-[var(--pe-text-muted)] truncate max-w-full">
                              {focusedRow.displayCategory}
                            </span>
                            <span className="font-display text-lg font-semibold text-[var(--pe-text)] tabular-nums mt-0.5">
                              {formatCents(focusedRow.actualCents, currency, language)}
                            </span>
                            <span className="text-[11px] font-mono tabular-nums text-[var(--pe-text-muted)]">
                              {focusedRow.shareOfSpendPct}% {bo.shareOfSpend}
                            </span>
                          </>
                        ) : (
                          <>
                            <span className="text-[11px] font-medium text-[var(--pe-text-muted)]">
                              {bo.totalSpent}
                            </span>
                            <span className="font-display text-lg font-semibold text-[var(--pe-text)] tabular-nums mt-0.5">
                              {formatCents(overview.totalSpentCents, currency, language)}
                            </span>
                            {overview.topCategory && (
                              <span className="text-[11px] text-[var(--pe-text-muted)] truncate max-w-full">
                                {bo.topCategoryLabel}: {overview.topCategory.displayCategory} (
                                <span className="font-mono tabular-nums">
                                  {overview.topCategory.shareOfSpendPct}%
                                </span>
                                )
                              </span>
                            )}
                          </>
                        )}
                      </div>
                    </div>

                    {/* Compact Chart Legend */}
                    <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs pt-1">
                      {overview.expenseSlices.map((slice) => {
                        const isSelected = activeCategory === slice.category;
                        return (
                          <button
                            key={slice.category}
                            type="button"
                            onClick={() =>
                              setActiveCategory((prev) =>
                                prev === slice.category ? null : slice.category
                              )
                            }
                            onMouseEnter={() => setHoveredCategory(slice.category)}
                            onMouseLeave={() => setHoveredCategory(null)}
                            className={`min-h-[44px] sm:min-h-0 flex items-center justify-between gap-2 py-1 px-2 sm:px-1.5 rounded-md text-left transition-colors ${
                              isSelected
                                ? 'bg-[var(--pe-inset)] text-[var(--pe-text)] font-semibold'
                                : 'text-[var(--pe-text-secondary)] hover:bg-[var(--pe-inset)]/60'
                            }`}
                          >
                            <span className="flex items-center gap-1.5 min-w-0">
                              <span
                                className="w-2.5 h-2.5 rounded-xs shrink-0"
                                style={{ backgroundColor: slice.colorHex }}
                              />
                              <span className="truncate">{slice.displayCategory}</span>
                            </span>
                            <span className="font-mono tabular-nums text-[11px] text-[var(--pe-text-muted)] shrink-0">
                              {slice.shareOfSpendPct}%
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="border border-dashed border-[var(--pe-border-strong)] rounded-xl p-6 text-center bg-[var(--pe-inset)]/50">
                    <p className="text-sm font-medium text-[var(--pe-text)]">
                      {bo.noExpensesChartTitle}
                    </p>
                    <p className="text-xs text-[var(--pe-text-muted)] mt-1">
                      {bo.noExpensesChartDesc}
                    </p>
                  </div>
                )
              ) : (
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={overview.rows}
                      margin={{ top: 8, right: 8, left: 0, bottom: 8 }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="var(--pe-chart-grid)"
                        vertical={false}
                      />
                      <XAxis
                        dataKey="displayCategory"
                        tick={{ fontSize: 11, fill: 'var(--pe-chart-tick)' }}
                        tickLine={false}
                        interval={0}
                        angle={overview.rows.length > 5 ? -20 : 0}
                        textAnchor={overview.rows.length > 5 ? 'end' : 'middle'}
                        height={overview.rows.length > 5 ? 48 : 28}
                      />
                      <YAxis
                        tick={{ fontSize: 11, fill: 'var(--pe-chart-tick)' }}
                        tickLine={false}
                        axisLine={false}
                        width={52}
                        tickFormatter={(v) => formatCompactCents(Number(v), currency, language)}
                      />
                      <Tooltip
                        content={({ active, payload }) => {
                          if (!active || !payload || payload.length === 0) return null;
                          const row = payload[0]?.payload as CategoryBreakdownRow | undefined;
                          if (!row) return null;
                          const over = row.budgetCents > 0 && row.actualCents > row.budgetCents;
                          return (
                            <div
                              style={{
                                backgroundColor: 'var(--pe-chart-tooltip-bg)',
                                borderColor: 'var(--pe-chart-tooltip-border)',
                                color: 'var(--pe-chart-tooltip-text)',
                              }}
                              className="rounded-xl border px-3 py-2 text-xs shadow-md space-y-1"
                            >
                              <div className="font-semibold">{row.displayCategory}</div>
                              <div className="font-mono tabular-nums">
                                {bo.spentLabel}:{' '}
                                {formatCents(row.actualCents, currency, language)}
                              </div>
                              {row.budgetCents > 0 && (
                                <>
                                  <div className="font-mono tabular-nums opacity-85">
                                    {bo.budgetLabel}:{' '}
                                    {formatCents(row.budgetCents, currency, language)}
                                  </div>
                                  <div
                                    className={`font-mono tabular-nums font-medium ${
                                      over
                                        ? 'text-[#B45309] dark:text-[#E5B45D]'
                                        : 'text-[var(--pe-accent-teal)]'
                                    }`}
                                  >
                                    {over
                                      ? `${formatCents(
                                          Math.abs(row.remainingCents),
                                          currency,
                                          language
                                        )} ${bo.overShort}`
                                      : `${formatCents(row.remainingCents, currency, language)} ${bo.remainingShort}`}
                                  </div>
                                </>
                              )}
                            </div>
                          );
                        }}
                      />
                      <Bar
                        dataKey="budgetCents"
                        name={bo.budgetLabel}
                        fill="var(--pe-border-strong)"
                        radius={[4, 4, 0, 0]}
                      />
                      <Bar
                        dataKey="actualCents"
                        name={bo.spentLabel}
                        radius={[4, 4, 0, 0]}
                      >
                        {overview.rows.map((row) => (
                          <Cell
                            key={row.category}
                            fill={
                              row.status === 'over_budget'
                                ? 'var(--pe-accent-amber)'
                                : row.colorHex
                            }
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            {/* Right Column: Detailed Category Budget & Expense Breakdown */}
            <div className="lg:col-span-7 divide-y divide-[var(--pe-border)]">
              {overview.rows.map((row) => {
                const { label: statusLabel, textClass, Icon } = getStatusMeta(row.status);
                const isHighlighted = focusedCategoryKey === row.category;
                const isEditing = editingCategory === row.category;
                const barPercent =
                  row.budgetCents > 0
                    ? Math.min(100, row.budgetUsedPct ?? 0)
                    : Math.min(100, Math.round(row.shareOfSpendPct));
                const barColor =
                  row.status === 'over_budget' || row.status === 'near_limit'
                    ? 'var(--pe-accent-amber)'
                    : row.budgetCents > 0
                      ? 'var(--pe-accent-teal)'
                      : row.colorHex;

                return (
                  <div
                    key={row.category}
                    onMouseEnter={() => setHoveredCategory(row.category)}
                    onMouseLeave={() => setHoveredCategory(null)}
                    className={`py-3 first:pt-0 last:pb-0 transition-colors rounded-lg px-2 -mx-2 ${
                      isHighlighted ? 'bg-[var(--pe-inset)]/80' : ''
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span
                            className="w-2.5 h-2.5 rounded-xs shrink-0"
                            style={{ backgroundColor: row.colorHex }}
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setActiveCategory((prev) =>
                                prev === row.category ? null : row.category
                              )
                            }
                            className="min-h-[44px] sm:min-h-0 inline-flex items-center font-medium text-sm text-[var(--pe-text)] hover:underline truncate text-left"
                          >
                            {row.displayCategory}
                          </button>
                          <span className={`inline-flex items-center gap-1 text-[11px] font-medium shrink-0 ${textClass}`}>
                            <Icon className="w-3.5 h-3.5" />
                            <span>{statusLabel}</span>
                          </span>
                        </div>
                        <div className="text-xs text-[var(--pe-text-muted)] font-mono tabular-nums mt-0.5 pl-4.5">
                          {row.txCount} {bo.entriesLabel}
                          {overview.totalSpentCents > 0 && row.actualCents > 0
                            ? ` · ${row.shareOfSpendPct}% ${bo.shareOfSpend}`
                            : ''}
                          {row.recurringCents > 0
                            ? ` · ${formatCents(row.recurringCents, currency, language)} ${bo.recurringLabel}`
                            : ''}
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 pl-4.5 sm:pl-0">
                        <div className="text-left sm:text-right font-mono tabular-nums">
                          <div className="text-sm font-semibold text-[var(--pe-text)]">
                            {formatCents(row.actualCents, currency, language)}
                            {row.budgetCents > 0 && (
                              <span className="font-normal text-xs text-[var(--pe-text-muted)]">
                                {' '}
                                / {formatCents(row.budgetCents, currency, language)}
                              </span>
                            )}
                          </div>
                          {row.budgetCents > 0 && (
                            <div className={`text-[11px] ${textClass}`}>
                              {row.budgetUsedPct}% ·{' '}
                              {row.remainingCents < 0
                                ? `${formatCents(
                                    Math.abs(row.remainingCents),
                                    currency,
                                    language
                                  )} ${bo.overShort}`
                                : `${formatCents(row.remainingCents, currency, language)} ${bo.remainingShort}`}
                            </div>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            isEditing ? setEditingCategory(null) : beginEditLimit(row)
                          }
                          title={row.budgetCents > 0 ? bo.editLimit : bo.setLimit}
                          aria-label={row.budgetCents > 0 ? bo.editLimit : bo.setLimit}
                          className="min-h-[44px] min-w-[44px] sm:min-h-[34px] sm:min-w-[34px] px-2 inline-flex items-center justify-center rounded-md border border-[var(--pe-border)] text-xs text-[var(--pe-text-muted)] hover:text-[var(--pe-text)] hover:bg-[var(--pe-control)] transition-colors"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="mt-2 pl-4.5">
                      <ProgressBar percent={barPercent} colorHex={barColor} />
                    </div>

                    {isEditing && (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          void handleSaveLimit(row.category);
                        }}
                        className="mt-2.5 pl-4.5 flex flex-wrap items-center gap-2"
                      >
                        <input
                          type="number"
                          min={1}
                          step="1"
                          required
                          value={editingLimitInput}
                          onChange={(e) => setEditingLimitInput(e.target.value)}
                          placeholder={bo.limitPlaceholder}
                          className="w-36 min-h-[44px] sm:min-h-[36px] px-2.5 py-1 text-xs border rounded-lg tabular-nums"
                        />
                        <button
                          type="submit"
                          disabled={savingLimit}
                          className="inline-flex items-center gap-1 min-h-[44px] sm:min-h-[36px] px-3 py-1 rounded-lg bg-[#161615] text-white hover:bg-[#2D2C2A] dark:bg-ivory dark:text-navy text-xs font-semibold disabled:opacity-50"
                        >
                          <Check className="w-3.5 h-3.5" />
                          {bo.saveLimit}
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingCategory(null)}
                          className="inline-flex items-center gap-1 min-h-[44px] sm:min-h-[36px] px-2.5 py-1 rounded-lg border border-[var(--pe-border)] text-xs text-[var(--pe-text-muted)] hover:text-[var(--pe-text)]"
                        >
                          <X className="w-3.5 h-3.5" />
                          {bo.cancel}
                        </button>
                      </form>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {overview.unbudgetedSpentCents > 0 && overview.totalBudgetedCents > 0 && (
            <p className="text-xs text-[var(--pe-text-muted)] pt-2 border-t border-[var(--pe-border)]">
              {bo.unbudgetedWarningPrefix}{' '}
              <span className="font-mono tabular-nums font-medium text-[var(--pe-text)]">
                {formatCents(overview.unbudgetedSpentCents, currency, language)}
              </span>
            </p>
          )}
        </>
      )}
    </Panel>
  );
};
