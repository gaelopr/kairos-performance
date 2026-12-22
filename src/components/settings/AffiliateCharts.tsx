import React, { useMemo, useState } from 'react';
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import { buildAffiliateChartSeries } from '../../lib/billing/affiliates.ts';
import { resolveIntlLocale } from '../../lib/utils/format.ts';
import type { AffiliateMonthlySummary } from '../../types/domain.ts';

interface AffiliateChartsProps {
  monthlyBreakdown: AffiliateMonthlySummary[];
  totalConversions: number;
  totalGeneratedCents: number;
  voidedRefundCount?: number;
  title?: string;
}

function formatUsd(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

export const AffiliateCharts: React.FC<AffiliateChartsProps> = ({
  monthlyBreakdown,
  totalConversions,
  totalGeneratedCents,
  voidedRefundCount = 0,
  title,
}) => {
  const { language, t } = useAppPreferences();
  const chartT = t.growthSettings.affiliates.charts;
  const intlLocale = resolveIntlLocale(language);
  const [monthWindow, setMonthWindow] = useState<6 | 12>(6);

  const series = useMemo(
    () =>
      buildAffiliateChartSeries({
        monthlyBreakdown,
        monthWindow,
        locale: intlLocale,
      }),
    [monthlyBreakdown, monthWindow, intlLocale]
  );

  const hasActivity = totalConversions > 0 || totalGeneratedCents > 0;

  return (
    <div className="space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h3 className="text-xs font-semibold text-[#161615] dark:text-ivory">
            {title || chartT.defaultTitle}
          </h3>
          <div className="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] text-[#6B6A64] dark:text-gray-soft font-mono tabular-nums">
            <span>
              {chartT.conversionsLabel}{' '}
              <strong className="text-[#161615] dark:text-ivory">{totalConversions}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {chartT.generatedLabel}{' '}
              <strong className="text-teal-deep dark:text-teal-muted">
                {formatUsd(totalGeneratedCents / 100)} USD
              </strong>
            </span>
            {voidedRefundCount > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#B45309] dark:text-[#FBBF24]">
                  {voidedRefundCount} {chartT.refundedSuffix}
                </span>
              </>
            )}
          </div>
        </div>

        <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#F2F0EB] border border-[#E4E2DC] dark:bg-[#141417] dark:border-[#27272A] self-start sm:self-center">
          {([6, 12] as const).map((win) => (
            <button
              key={win}
              type="button"
              onClick={() => setMonthWindow(win)}
              className={`min-h-[44px] sm:min-h-[32px] px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                monthWindow === win
                  ? 'bg-white text-[#161615] dark:bg-[#27272A] dark:text-ivory'
                  : 'text-[#6F6F6A] hover:text-[#161615] dark:text-gray-soft dark:hover:text-ivory'
              }`}
            >
              {win}M
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Chart 1: Monthly & Cumulative Premium Conversions */}
        <div className="min-w-0 p-4 rounded-xl border border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4]/50 dark:bg-[#141417]/60 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-xs font-semibold text-[#161615] dark:text-ivory">
                {chartT.annualTitle}
              </div>
              <div className="text-[11px] text-[#6B6A64] dark:text-gray-soft">
                {chartT.annualSubtitle}
              </div>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-[#5C5B56] dark:text-[#A1A1AA]">
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-xs inline-block"
                  style={{ backgroundColor: 'var(--pe-accent-blue)' }}
                />
                <span>{chartT.monthlyLegend}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="w-3 h-0.5 inline-block"
                  style={{ backgroundColor: 'var(--pe-accent-teal)' }}
                />
                <span>{chartT.cumulativeLegend}</span>
              </span>
            </div>
          </div>

          <div className="h-56 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={series} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--pe-chart-grid)" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: 'var(--pe-chart-tick)' }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  domain={[0, (max: number) => Math.max(max, 2)]}
                  tick={{ fontSize: 11, fill: 'var(--pe-chart-tick)' }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--pe-chart-tooltip-bg)',
                    borderColor: 'var(--pe-chart-tooltip-border)',
                    color: 'var(--pe-chart-tooltip-text)',
                    borderRadius: '10px',
                    fontSize: '12px',
                  }}
                  formatter={(value: any, name: any) => [Number(value) || 0, name]}
                />
                <Bar
                  dataKey="conversions"
                  name={chartT.tooltipMonthlyConversions}
                  fill="var(--pe-accent-blue)"
                  radius={[5, 5, 0, 0]}
                  maxBarSize={28}
                />
                <Line
                  type="monotone"
                  dataKey="cumulativeConversions"
                  name={chartT.tooltipCumulativeTotal}
                  stroke="var(--pe-accent-teal)"
                  strokeWidth={2.25}
                  dot={{ r: 3, fill: 'var(--pe-accent-teal)', strokeWidth: 0 }}
                  activeDot={{ r: 5, fill: 'var(--pe-accent-teal)' }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Generated Commissions ($ USD) */}
        <div className="min-w-0 p-4 rounded-xl border border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4]/50 dark:bg-[#141417]/60 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-xs font-semibold text-[#161615] dark:text-ivory">
                {chartT.commissionsTitle}
              </div>
              <div className="text-[11px] text-[#6B6A64] dark:text-gray-soft">
                {chartT.commissionsSubtitle}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 text-[11px] text-[#5C5B56] dark:text-[#A1A1AA]">
              <span className="inline-flex items-center gap-1">
                <span
                  className="w-2.5 h-2.5 rounded-xs inline-block"
                  style={{ backgroundColor: 'var(--pe-accent-emerald)' }}
                />
                <span>{chartT.legendPaid}</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <span
                  className="w-2.5 h-2.5 rounded-xs inline-block"
                  style={{ backgroundColor: 'var(--pe-accent-teal)' }}
                />
                <span>{chartT.legendReady}</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <span
                  className="w-2.5 h-2.5 rounded-xs inline-block"
                  style={{ backgroundColor: 'var(--pe-accent-amber)' }}
                />
                <span>{chartT.legendHold}</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <span
                  className="w-3 h-0.5 inline-block"
                  style={{ backgroundColor: 'var(--pe-accent-blue)' }}
                />
                <span>{chartT.legendCumulative}</span>
              </span>
            </div>
          </div>

          <div className="h-56 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={series} margin={{ top: 8, right: 8, left: -4, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--pe-chart-grid)" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: 'var(--pe-chart-tick)' }}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, (max: number) => Math.max(max, 20)]}
                  tick={{ fontSize: 11, fill: 'var(--pe-chart-tick)' }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => `$${v}`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--pe-chart-tooltip-bg)',
                    borderColor: 'var(--pe-chart-tooltip-border)',
                    color: 'var(--pe-chart-tooltip-text)',
                    borderRadius: '10px',
                    fontSize: '12px',
                  }}
                  formatter={(value: any, name: any) => [formatUsd(Number(value) || 0), name]}
                />
                <Bar
                  dataKey="paidUsd"
                  stackId="commissions"
                  name={chartT.tooltipPaid}
                  fill="var(--pe-accent-emerald)"
                  maxBarSize={28}
                />
                <Bar
                  dataKey="eligibleUsd"
                  stackId="commissions"
                  name={chartT.tooltipReady}
                  fill="var(--pe-accent-teal)"
                  maxBarSize={28}
                />
                <Bar
                  dataKey="holdUsd"
                  stackId="commissions"
                  name={chartT.tooltipHold}
                  fill="var(--pe-accent-amber)"
                  radius={[5, 5, 0, 0]}
                  maxBarSize={28}
                />
                <Line
                  type="monotone"
                  dataKey="cumulativeCommissionUsd"
                  name={chartT.tooltipCumulativeUsd}
                  stroke="var(--pe-accent-blue)"
                  strokeWidth={2}
                  strokeDasharray="4 4"
                  dot={false}
                  activeDot={{ r: 4.5, fill: 'var(--pe-accent-blue)' }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {!hasActivity && (
        <div className="text-[11px] text-[#6B6A64] dark:text-gray-soft">
          {chartT.emptyActivityNote}
        </div>
      )}
    </div>
  );
};

export default AffiliateCharts;
