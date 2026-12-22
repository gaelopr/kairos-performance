import React, { useMemo } from 'react';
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
import { useAuth } from '../../contexts/AuthContext.tsx';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import { SLEEP_INSIGHTS_COPY } from '../../lib/mental/sleepInsightsCopy.ts';
import { shiftIsoDate } from '../../lib/utils/day.ts';
import { EmptyBlock, MetricRing, Panel } from '../ui/Primitives.tsx';

export const SleepRecoveryInsights: React.FC = () => {
  const { data } = useAuth();
  const { language } = useAppPreferences();
  const sc = SLEEP_INSIGHTS_COPY[language];

  const stats = useMemo(() => {
    if (!data || data.sleepEntries.length < 2) return null;

    const goalHours = data.preferences.sleepGoalHours || 8;
    const recent = [...data.sleepEntries]
      .sort((a, b) => a.sleepDate.localeCompare(b.sleepDate))
      .slice(-14);

    const avgSleep =
      Math.round((recent.reduce((acc, s) => acc + s.durationHours, 0) / recent.length) * 10) / 10;

    const last7 = recent.slice(-7);
    const balance7d =
      Math.round(last7.reduce((acc, s) => acc + (s.durationHours - goalHours), 0) * 10) / 10;

    // Bedtime variance (minutes from circular mean)
    const bedtimeMins = recent.map((s) => {
      const [h = 23, m = 0] = s.bedtime.split(':').map(Number);
      let total = h * 60 + m;
      if (total < 12 * 60) total += 24 * 60; // treat 00:30 as 24:30
      return total;
    });
    const meanBed = bedtimeMins.reduce((a, b) => a + b, 0) / bedtimeMins.length;
    const variance =
      bedtimeMins.reduce((acc, val) => acc + (val - meanBed) ** 2, 0) / bedtimeMins.length;
    const stdDevMins = Math.sqrt(variance);
    const consistencyPct = Math.max(20, Math.min(100, Math.round(100 - stdDevMins * 0.7)));

    const totalHabits = Math.max(1, data.habits.length);

    const series = recent.map((entry) => {
      const nextDay = shiftIsoDate(entry.sleepDate, 1);
      const focusMin =
        data.workSessions
          .filter((w) => w.sessionDate === nextDay)
          .reduce((a, w) => a + w.durationMinutes, 0) +
        data.studySessions
          .filter((st) => st.sessionDate === nextDay)
          .reduce((a, st) => a + st.durationMinutes, 0);
      const didWorkout = data.workouts.some((wk) => wk.performedOn === nextDay);
      const habitsDone = data.habitCompletions.filter((hc) => hc.completedOn === nextDay).length;
      const habitPct =
        data.habits.length > 0 ? Math.min(100, Math.round((habitsDone / totalHabits) * 100)) : 0;

      return {
        date: entry.sleepDate.slice(5),
        sleepHours: Math.round(entry.durationHours * 10) / 10,
        focusMin,
        didWorkout,
        habitPct,
      };
    });

    const makeBucket = (rows: typeof series, label: string) => {
      if (rows.length === 0) {
        return { label, count: 0, avgFocus: 0, workoutRate: 0, habitRate: 0 };
      }
      return {
        label,
        count: rows.length,
        avgFocus: Math.round(rows.reduce((a, r) => a + r.focusMin, 0) / rows.length),
        workoutRate: Math.round((rows.filter((r) => r.didWorkout).length / rows.length) * 100),
        habitRate: Math.round(rows.reduce((a, r) => a + r.habitPct, 0) / rows.length),
      };
    };

    const buckets = [
      makeBucket(series.filter((r) => r.sleepHours < 6.5), sc.bucketShort),
      makeBucket(series.filter((r) => r.sleepHours >= 6.5 && r.sleepHours < 7.5), sc.bucketMid),
      makeBucket(series.filter((r) => r.sleepHours >= 7.5), sc.bucketOptimal),
    ];

    return {
      nights: recent.length,
      goalHours,
      avgSleep,
      balance7d,
      consistencyPct,
      series,
      buckets,
    };
  }, [data, sc.bucketShort, sc.bucketMid, sc.bucketOptimal]);

  if (!data) return null;

  if (!stats) {
    return (
      <Panel className="p-5 sm:p-6">
        <EmptyBlock title={sc.emptyTitle} description={sc.emptyDesc} />
      </Panel>
    );
  }

  const sleepPct = Math.min(100, Math.round((stats.avgSleep / stats.goalHours) * 100));

  return (
    <Panel className="p-5 sm:p-6 space-y-5">
      <div>
        <h3 className="font-display text-base sm:text-lg font-semibold text-[var(--pe-text)]">
          {sc.title}
        </h3>
        <p className="text-xs sm:text-sm text-[var(--pe-text-muted)] mt-0.5">{sc.subtitle}</p>
      </div>

      {/* Hairline KPI bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 border-y border-[var(--pe-border)] divide-y sm:divide-y-0 sm:divide-x divide-[var(--pe-border)]">
        <div className="py-3.5 sm:pr-4 flex items-center justify-between gap-3">
          <div>
            <div className="text-xs text-[var(--pe-text-muted)]">{sc.avgSleep}</div>
            <div className="mt-0.5 font-display text-xl font-bold tabular-nums text-[var(--pe-text)]">
              {stats.avgSleep}h
            </div>
            <div className="text-[11px] text-[var(--pe-text-muted)] tabular-nums">
              {stats.nights} {sc.nightsLabel} · {stats.goalHours}h goal
            </div>
          </div>
          <MetricRing percent={sleepPct} size={36} strokeWidth={3.5} colorVar="var(--pe-accent-blue)" />
        </div>

        <div className="py-3.5 sm:px-4">
          <div className="text-xs text-[var(--pe-text-muted)]">{sc.sleepDebt}</div>
          <div
            className={`mt-0.5 font-display text-xl font-bold tabular-nums ${
              stats.balance7d >= 0
                ? 'text-[#15803D] dark:text-[#3DD68C]'
                : 'text-[#B45309] dark:text-amber-accent'
            }`}
          >
            {stats.balance7d > 0 ? '+' : ''}
            {stats.balance7d}h
          </div>
          <div className="text-[11px] text-[var(--pe-text-muted)]">
            {stats.balance7d >= 0 ? sc.onTarget : sc.behindTarget}
          </div>
        </div>

        <div className="py-3.5 sm:pl-4 flex items-center justify-between gap-3">
          <div>
            <div className="text-xs text-[var(--pe-text-muted)]">{sc.consistency}</div>
            <div className="mt-0.5 font-display text-xl font-bold tabular-nums text-[var(--pe-text)]">
              {stats.consistencyPct}%
            </div>
            <div className="text-[11px] text-[var(--pe-text-muted)]">
              {stats.consistencyPct >= 75 ? sc.steady : sc.variable}
            </div>
          </div>
          <MetricRing
            percent={stats.consistencyPct}
            size={36}
            strokeWidth={3.5}
            colorVar="var(--pe-accent-teal)"
          />
        </div>
      </div>

      {/* Dual-axis correlation chart + sleep bands */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 h-56 min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={stats.series} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--pe-chart-grid)" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'var(--pe-chart-tick)' }} />
              <YAxis
                yAxisId="left"
                domain={[0, 12]}
                tick={{ fontSize: 11, fill: 'var(--pe-chart-tick)' }}
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                tick={{ fontSize: 11, fill: 'var(--pe-chart-tick)' }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--pe-chart-tooltip-bg)',
                  borderColor: 'var(--pe-chart-tooltip-border)',
                  color: 'var(--pe-chart-tooltip-text)',
                  borderRadius: '12px',
                }}
              />
              <Bar
                yAxisId="left"
                dataKey="sleepHours"
                name={sc.hoursSeries}
                fill="var(--pe-accent-blue)"
                fillOpacity={0.7}
                radius={[4, 4, 0, 0]}
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="focusMin"
                name={sc.focusSeries}
                stroke="var(--pe-accent-teal)"
                strokeWidth={2}
                dot={{ r: 2.5 }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        <div className="lg:col-span-5 space-y-2.5">
          <div className="text-xs font-semibold text-[var(--pe-text)]">{sc.bucketsTitle}</div>
          <div className="divide-y divide-[var(--pe-border)] border border-[var(--pe-border)] rounded-xl bg-[var(--pe-inset)]/40">
            {stats.buckets.map((b) => (
              <div key={b.label} className="p-3 flex items-center justify-between gap-3 text-xs">
                <div>
                  <div className="font-semibold text-[var(--pe-text)]">{b.label}</div>
                  <div className="text-[11px] text-[var(--pe-text-muted)] tabular-nums">
                    {b.count} {sc.nightsLabel}
                  </div>
                </div>
                <div className="flex items-center gap-4 text-right font-mono tabular-nums">
                  <div>
                    <div className="text-[10px] font-sans text-[var(--pe-text-muted)]">{sc.avgFocus}</div>
                    <div className="font-semibold text-[var(--pe-text)]">{b.avgFocus}m</div>
                  </div>
                  <div>
                    <div className="text-[10px] font-sans text-[var(--pe-text-muted)]">{sc.workoutRate}</div>
                    <div className="font-semibold text-[var(--pe-text)]">{b.workoutRate}%</div>
                  </div>
                  <div>
                    <div className="text-[10px] font-sans text-[var(--pe-text-muted)]">{sc.habitRate}</div>
                    <div className="font-semibold text-teal-deep dark:text-teal-muted">{b.habitRate}%</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Panel>
  );
};
