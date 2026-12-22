import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { RotateCcw } from 'lucide-react';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import { computeCashflowForecast } from '../../lib/economic/forecast.ts';
import { ECONOMIC_UPGRADE_COPY } from '../../lib/economic/upgradesCopy.ts';
import { formatCents, formatCompactCents, resolveIntlLocale } from '../../lib/utils/format.ts';
import { Panel } from '../ui/Primitives.tsx';

interface CashflowForecastCardProps {
  currency: string;
  monthKey: string;
  currentNetWorthCents: number;
  monthlyIncomeCents: number;
  monthlyExpenseCents: number;
}

const HORIZONS = [6, 12, 24, 60] as const;

function formatShortMonth(monthKey: string, language: string): string {
  const [y = 2026, m = 1] = monthKey.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, 15));
  return dt.toLocaleDateString(resolveIntlLocale(language), {
    month: 'short',
    year: '2-digit',
    timeZone: 'UTC',
  });
}

export const CashflowForecastCard: React.FC<CashflowForecastCardProps> = ({
  currency,
  monthKey,
  currentNetWorthCents,
  monthlyIncomeCents,
  monthlyExpenseCents,
}) => {
  const { language } = useAppPreferences();
  const fc = ECONOMIC_UPGRADE_COPY[language].forecast;

  const [horizonMonths, setHorizonMonths] = useState<number>(12);
  const [incomeAdjustPct, setIncomeAdjustPct] = useState<number>(0);
  const [expenseTrimPct, setExpenseTrimPct] = useState<number>(10);
  const [expectedAnnualReturnPct, setExpectedAnnualReturnPct] = useState<number>(6);

  const forecast = useMemo(
    () =>
      computeCashflowForecast({
        currentNetWorthCents,
        monthlyIncomeCents,
        monthlyExpenseCents,
        incomeAdjustPct,
        expenseTrimPct,
        expectedAnnualReturnPct,
        horizonMonths,
        currentMonthKey: monthKey,
      }),
    [
      currentNetWorthCents,
      monthlyIncomeCents,
      monthlyExpenseCents,
      incomeAdjustPct,
      expenseTrimPct,
      expectedAnnualReturnPct,
      horizonMonths,
      monthKey,
    ]
  );

  const chartData = useMemo(
    () =>
      forecast.points.map((pt) => ({
        label: pt.monthIndex === 0 ? formatShortMonth(pt.monthKey, language) : formatShortMonth(pt.monthKey, language),
        baseline: pt.baselineNetWorthCents,
        optimized: pt.optimizedNetWorthCents,
      })),
    [forecast.points, language]
  );

  const isAdjusted = incomeAdjustPct !== 0 || expenseTrimPct !== 0;

  return (
    <Panel className="p-5 sm:p-6 space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-display text-base sm:text-lg font-semibold tracking-tight text-[var(--pe-text)]">
            {fc.title}
          </h2>
          <p className="text-xs sm:text-sm text-[var(--pe-text-muted)] mt-0.5">
            {fc.subtitle}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[var(--pe-inset)] border border-[var(--pe-border)]">
            {HORIZONS.map((h) => (
              <button
                key={h}
                type="button"
                onClick={() => setHorizonMonths(h)}
                className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-mono font-medium transition-colors whitespace-nowrap ${
                  horizonMonths === h
                    ? 'bg-[var(--pe-text)] text-[var(--pe-surface)]'
                    : 'text-[var(--pe-text-muted)] hover:text-[var(--pe-text)]'
                }`}
              >
                {h}
                {fc.monthsShort}
              </button>
            ))}
          </div>
          {isAdjusted && (
            <button
              type="button"
              onClick={() => {
                setIncomeAdjustPct(0);
                setExpenseTrimPct(0);
                setExpectedAnnualReturnPct(6);
              }}
              className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 rounded-lg border border-[var(--pe-border)] text-xs font-medium text-[var(--pe-text-muted)] hover:text-[var(--pe-text)] hover:bg-[var(--pe-inset)] transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{fc.reset}</span>
            </button>
          )}
        </div>
      </div>

      {/* Hairline-divided KPI strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 border-y border-[var(--pe-border)] divide-y sm:divide-y-0 sm:divide-x divide-[var(--pe-border)]">
        <div className="py-3.5 pr-4">
          <div className="text-xs text-[var(--pe-text-muted)]">{fc.currentPace}</div>
          <div className="mt-1 font-display text-lg sm:text-xl font-bold text-[var(--pe-text)] tabular-nums">
            {formatCents(forecast.endBaselineNetWorthCents, currency, language)}
          </div>
          <div className="mt-0.5 text-[11px] font-mono text-[var(--pe-text-muted)] tabular-nums">
            {fc.savingsRateLabel}: {forecast.baselineSavingsRatePct}%
          </div>
        </div>
        <div className="py-3.5 sm:px-4">
          <div className="text-xs text-[var(--pe-text-muted)]">{fc.optimizedPlan}</div>
          <div className="mt-1 font-display text-lg sm:text-xl font-bold text-teal-deep dark:text-teal-muted tabular-nums">
            {formatCents(forecast.endOptimizedNetWorthCents, currency, language)}
          </div>
          <div className="mt-0.5 text-[11px] font-mono text-teal-deep dark:text-teal-muted tabular-nums">
            {forecast.netWorthDeltaCents >= 0 ? '+' : ''}
            {formatCents(forecast.netWorthDeltaCents, currency, language)} {fc.deltaVsPace}
          </div>
        </div>
        <div className="py-3.5 pr-4 sm:px-4">
          <div className="text-xs text-[var(--pe-text-muted)]">{fc.monthlyBoost}</div>
          <div className="mt-1 font-display text-lg sm:text-xl font-bold text-[var(--pe-text)] tabular-nums">
            {forecast.monthlyBoostCents >= 0 ? '+' : ''}
            {formatCents(forecast.monthlyBoostCents, currency, language)}
          </div>
          <div className="mt-0.5 text-[11px] font-mono text-[var(--pe-text-muted)] tabular-nums">
            {fc.savingsRateLabel}: {forecast.optimizedSavingsRatePct}%
          </div>
        </div>
        <div className="py-3.5 sm:pl-4">
          <div className="text-xs text-[var(--pe-text-muted)]">{fc.nextMilestone}</div>
          <div className="mt-1 font-display text-lg sm:text-xl font-bold text-[var(--pe-text)] tabular-nums">
            {formatCompactCents(forecast.nextMilestoneCents, currency, language)}
          </div>
          <div className="mt-0.5 text-[11px] text-[var(--pe-text-muted)] tabular-nums">
            {forecast.payoffMonthsToNextMilestone !== null
              ? `${fc.reachedIn} ${forecast.payoffMonthsToNextMilestone}${fc.monthsShort}`
              : fc.beyondHorizon}
          </div>
        </div>
      </div>

      {/* Controls + Chart split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-4 space-y-4">
          <div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-[var(--pe-text-secondary)] font-medium">{fc.incomeDelta}</span>
              <span className="font-mono font-semibold text-[var(--pe-text)] tabular-nums">
                {incomeAdjustPct > 0 ? `+${incomeAdjustPct}%` : `${incomeAdjustPct}%`}
              </span>
            </div>
            <input
              type="range"
              min={-25}
              max={60}
              step={5}
              value={incomeAdjustPct}
              onChange={(e) => setIncomeAdjustPct(Number(e.target.value))}
              className="mt-2 w-full min-h-[40px] sm:min-h-[24px] accent-teal-deep dark:accent-teal-muted"
            />
          </div>

          <div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-[var(--pe-text-secondary)] font-medium">{fc.expenseTrim}</span>
              <span className="font-mono font-semibold text-[var(--pe-text)] tabular-nums">
                -{expenseTrimPct}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={40}
              step={2}
              value={expenseTrimPct}
              onChange={(e) => setExpenseTrimPct(Number(e.target.value))}
              className="mt-2 w-full min-h-[40px] sm:min-h-[24px] accent-teal-deep dark:accent-teal-muted"
            />
          </div>

          <div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-[var(--pe-text-secondary)] font-medium">{fc.annualReturn}</span>
              <span className="font-mono font-semibold text-[var(--pe-text)] tabular-nums">
                {expectedAnnualReturnPct.toFixed(1)}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={12}
              step={0.5}
              value={expectedAnnualReturnPct}
              onChange={(e) => setExpectedAnnualReturnPct(Number(e.target.value))}
              className="mt-2 w-full min-h-[40px] sm:min-h-[24px] accent-teal-deep dark:accent-teal-muted"
            />
          </div>

          <p className="text-[11px] text-[var(--pe-text-muted)] pt-1">
            {fc.baseNote}
          </p>
        </div>

        <div className="lg:col-span-8 h-60 sm:h-64 min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 8, right: 12, left: 4, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--pe-chart-grid)" />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: 'var(--pe-chart-tick)' }}
                interval="preserveStartEnd"
              />
              <YAxis
                tick={{ fontSize: 11, fill: 'var(--pe-chart-tick)' }}
                tickFormatter={(v) => formatCompactCents(Number(v), currency, language)}
                width={64}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--pe-chart-tooltip-bg)',
                  borderColor: 'var(--pe-chart-tooltip-border)',
                  color: 'var(--pe-chart-tooltip-text)',
                  borderRadius: '12px',
                }}
                formatter={(val: any, name: any) => [
                  formatCents(Number(val), currency, language),
                  name,
                ]}
              />
              <Area
                type="monotone"
                dataKey="optimized"
                name={fc.optimizedPlan}
                stroke="var(--pe-accent-teal)"
                fill="var(--pe-accent-teal)"
                fillOpacity={0.18}
                strokeWidth={2.25}
              />
              <Area
                type="monotone"
                dataKey="baseline"
                name={fc.currentPace}
                stroke="var(--pe-text-muted)"
                fill="var(--pe-text-muted)"
                fillOpacity={0.08}
                strokeDasharray="4 4"
                strokeWidth={1.75}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </Panel>
  );
};
