import React, { useMemo, useState } from 'react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import { currentMonthKey, formatCents, formatCompactCents } from '../../lib/utils/format.ts';
import { addCents, sumCents } from '../../lib/utils/money.ts';
import type { TransactionItem } from '../../types/domain.ts';
import { EmptyBlock, Panel } from '../ui/Primitives.tsx';

interface MonthlySpendingTrendsChartProps {
  transactions: TransactionItem[];
  currency: string;
  onLogTransactions: () => void;
  onWindowChange?: (months: RangeWindow) => void;
  loadingHistory?: boolean;
}

type RangeWindow = 6 | 12;

function getPastMonthKeys(count: number, endMonthKey: string): string[] {
  const [yStr, mStr] = endMonthKey.split('-');
  const endYear = Number(yStr);
  const endMonthIndex = Number(mStr) - 1;
  const keys: string[] = [];

  for (let i = count - 1; i >= 0; i--) {
    const dt = new Date(Date.UTC(endYear, endMonthIndex - i, 1));
    const y = dt.getUTCFullYear();
    const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
    keys.push(`${y}-${m}`);
  }
  return keys;
}

function formatMonthLabel(monthKey: string, locale: string, includeYear: boolean): string {
  const [y = 1970, m = 1] = monthKey.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, 15));
  return dt.toLocaleDateString(locale || 'en', {
    month: 'short',
    ...(includeYear ? { year: '2-digit' } : {}),
    timeZone: 'UTC',
  });
}

export const MonthlySpendingTrendsChart: React.FC<MonthlySpendingTrendsChartProps> = ({
  transactions,
  currency,
  onLogTransactions,
  onWindowChange,
  loadingHistory = false,
}) => {
  const { language, timezone, t } = useAppPreferences();
  const tr = t.economic.trends;

  const [monthsWindow, setMonthsWindow] = useState<RangeWindow>(6);
  const [showIncomeLine, setShowIncomeLine] = useState(false);

  const endMonthKey = currentMonthKey(timezone);

  const { series, hasExpenses, avgSpendCents, currentSpendCents, prevSpendCents, deltaPct, peakPoint } =
    useMemo(() => {
      const monthKeys = getPastMonthKeys(monthsWindow, endMonthKey);
      const totalsByMonth = new Map<string, { spendingCents: number; incomeCents: number }>();

      for (const key of monthKeys) {
        totalsByMonth.set(key, { spendingCents: 0, incomeCents: 0 });
      }

      for (const tx of transactions) {
        const mk = tx.occurredOn.slice(0, 7);
        const bucket = totalsByMonth.get(mk);
        if (!bucket) continue;
        if (tx.type === 'expense') {
          bucket.spendingCents = addCents(bucket.spendingCents, tx.amountCents);
        } else if (tx.type === 'income') {
          bucket.incomeCents = addCents(bucket.incomeCents, tx.amountCents);
        }
      }

      const dataSeries = monthKeys.map((mk) => {
        const totals = totalsByMonth.get(mk) ?? { spendingCents: 0, incomeCents: 0 };
        return {
          monthKey: mk,
          label: formatMonthLabel(mk, language || 'en', monthsWindow === 12),
          spendingCents: totals.spendingCents,
          incomeCents: totals.incomeCents,
        };
      });

      const activeMonths = dataSeries.filter((p) => p.spendingCents > 0);
      const hasAnyExpenses = activeMonths.length > 0;
      const totalSpendCents = sumCents(activeMonths.map((p) => p.spendingCents));
      const avgCents = activeMonths.length > 0 ? Math.round(totalSpendCents / activeMonths.length) : 0;

      const currentPt = dataSeries[dataSeries.length - 1];
      const prevPt = dataSeries[dataSeries.length - 2];
      const curValCents = currentPt?.spendingCents ?? 0;
      const prevValCents = prevPt?.spendingCents ?? 0;
      const pctChange =
        prevValCents > 0 ? Math.round(((curValCents - prevValCents) / prevValCents) * 100) : null;

      const peak = dataSeries.reduce(
        (best, pt) => (pt.spendingCents > best.spendingCents ? pt : best),
        dataSeries[0] ?? { monthKey: endMonthKey, label: '', spendingCents: 0, incomeCents: 0 }
      );

      return {
        series: dataSeries,
        hasExpenses: hasAnyExpenses,
        avgSpendCents: avgCents,
        currentSpendCents: curValCents,
        prevSpendCents: prevValCents,
        deltaPct: pctChange,
        peakPoint: peak,
      };
    }, [transactions, monthsWindow, endMonthKey, language]);

  return (
    <Panel className="p-6 space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="min-w-0">
          <h2 className="font-display text-base sm:text-lg font-semibold tracking-tight text-[#161615] dark:text-ivory">
            {tr.title}
          </h2>
          {hasExpenses ? (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#6F6F6A] dark:text-gray-soft mt-1 font-mono tabular-nums">
              <span>
                {tr.avgLabel}:{' '}
                <strong className="font-semibold text-[#161615] dark:text-ivory">
                  {formatCents(avgSpendCents, currency, language)}
                </strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {tr.thisMonthLabel}:{' '}
                <strong className="font-semibold text-[#161615] dark:text-ivory">
                  {formatCents(currentSpendCents, currency, language)}
                </strong>
              </span>
              {deltaPct !== null && (
                <>
                  <span aria-hidden="true">·</span>
                  <span
                    className={
                      deltaPct <= 0
                        ? 'text-teal-deep dark:text-teal-muted font-medium'
                        : 'text-[#B45309] dark:text-[#E5B45D] font-medium'
                    }
                  >
                    {deltaPct > 0 ? `+${deltaPct}%` : `${deltaPct}%`} {tr.vsPrevMo}
                  </span>
                </>
              )}
              {peakPoint.spendingCents > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>
                    {tr.peakLabel}: {peakPoint.label} (
                    {formatCents(peakPoint.spendingCents, currency, language)})
                  </span>
                </>
              )}
            </div>
          ) : (
            <p className="text-xs text-[#6F6F6A] dark:text-gray-soft mt-0.5">
              {tr.trajectoryPrefix} {monthsWindow} {tr.monthsSuffix}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2 flex-wrap shrink-0">
          <button
            type="button"
            onClick={() => setShowIncomeLine((v) => !v)}
            className={`min-h-[44px] sm:min-h-[36px] px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              showIncomeLine
                ? 'border-teal-deep text-teal-deep bg-[#ECFDF5] dark:border-teal-muted dark:text-teal-muted dark:bg-[#122620]'
                : 'border-[#E4E2DC] bg-[#F2F0EB] text-[#5C5B56] hover:text-[#161615] dark:border-[#27272A] dark:bg-[#202024] dark:text-[#A1A1AA] dark:hover:text-ivory'
            }`}
          >
            {tr.compareIncome}
          </button>

          <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#F2F0EB] border border-[#E4E2DC] dark:bg-[#141417] dark:border-[#27272A]">
            {([6, 12] as const).map((win) => (
              <button
                key={win}
                type="button"
                onClick={() => {
                  setMonthsWindow(win);
                  onWindowChange?.(win);
                }}
                className={`min-h-[44px] sm:min-h-[30px] px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  monthsWindow === win
                    ? 'bg-white text-[#161615] dark:bg-[#27272A] dark:text-ivory'
                    : 'text-[#6F6F6A] hover:text-[#161615] dark:text-gray-soft dark:hover:text-ivory'
                }`}
              >
                {win}M
              </button>
            ))}
          </div>
          {loadingHistory && (
            <span className="text-[11px] font-medium text-[#6F6F6A] dark:text-gray-soft animate-pulse">
              {tr.loadingHistory}
            </span>
          )}
        </div>
      </div>

      {hasExpenses ? (
        <div className="space-y-3">
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={series} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="var(--pe-chart-grid)"
                  vertical={false}
                />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 12, fill: 'var(--pe-chart-tick)' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 12, fill: 'var(--pe-chart-tick)' }}
                  tickLine={false}
                  axisLine={false}
                  width={56}
                  tickFormatter={(v) => formatCompactCents(Number(v), currency, language)}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--pe-chart-tooltip-bg)',
                    borderColor: 'var(--pe-chart-tooltip-border)',
                    color: 'var(--pe-chart-tooltip-text)',
                    borderRadius: '10px',
                    fontSize: '12px',
                  }}
                  formatter={(val: any, name: any) => [
                    formatCents(Number(val), currency, language),
                    name,
                  ]}
                />
                <Line
                  type="monotone"
                  dataKey="spendingCents"
                  name={tr.spendingSeries}
                  stroke="var(--pe-accent-blue)"
                  strokeWidth={2.25}
                  dot={{ r: 3.5, fill: 'var(--pe-accent-blue)', strokeWidth: 0 }}
                  activeDot={{ r: 5, fill: 'var(--pe-accent-blue)' }}
                />
                {showIncomeLine && (
                  <Line
                    type="monotone"
                    dataKey="incomeCents"
                    name={tr.incomeSeries}
                    stroke="var(--pe-accent-teal)"
                    strokeWidth={2}
                    strokeDasharray="5 4"
                    dot={{ r: 3, fill: 'var(--pe-accent-teal)', strokeWidth: 0 }}
                    activeDot={{ r: 4.5, fill: 'var(--pe-accent-teal)' }}
                  />
                )}
              </LineChart>
            </ResponsiveContainer>
          </div>

          {prevSpendCents > 0 && (
            <div className="flex items-center justify-between text-xs text-[#6F6F6A] dark:text-gray-soft pt-1 border-t border-[#E4E2DC] dark:border-[#27272A] font-mono tabular-nums">
              <span>
                {tr.previousMonth}: {formatCents(prevSpendCents, currency, language)}
              </span>
              <span>
                {tr.netChange}:{' '}
                {currentSpendCents - prevSpendCents >= 0 ? '+' : ''}
                {formatCents(currentSpendCents - prevSpendCents, currency, language)}
              </span>
            </div>
          )}
        </div>
      ) : (
        <EmptyBlock
          title={tr.emptyTitle}
          description={tr.emptyDesc}
          actionLabel={tr.emptyCta}
          onAction={onLogTransactions}
        />
      )}
    </Panel>
  );
};
