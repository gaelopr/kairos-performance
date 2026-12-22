import React, { useEffect, useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Crown, Lock, Sparkles } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext.tsx';
import { useAppPreferences } from '../contexts/AppPreferencesContext.tsx';
import { useBilling } from '../contexts/BillingContext.tsx';
import { isActualMealEntry } from '../lib/retention/streak.ts';
import { shiftIsoDate } from '../lib/utils/day.ts';
import { formatCents, formatCompactCents, todayIso } from '../lib/utils/format.ts';
import { addCents, sumCents } from '../lib/utils/money.ts';
import { Panel, SectionTitle } from '../components/ui/Primitives.tsx';

export const AnalyticsPage: React.FC<{ embedded?: boolean }> = ({ embedded = false }) => {
  const { data, ensureDomainHistory, historyLoading } = useAuth();
  const { language, t } = useAppPreferences();
  const { openPaywall } = useBilling();
  const ap = t.mentalGoalsReviews.analyticsPage;

  useEffect(() => {
    void ensureDomainHistory('reviews', { all: true });
  }, [ensureDomainHistory]);

  const analytics = useMemo(() => {
    if (!data) return null;

    const monthsMap = new Map<string, { month: string; incomeCents: number; expensesCents: number }>();
    for (const tx of data.transactions) {
      const m = tx.occurredOn.slice(0, 7);
      const entry = monthsMap.get(m) ?? { month: m, incomeCents: 0, expensesCents: 0 };
      if (tx.type === 'income') entry.incomeCents = addCents(entry.incomeCents, tx.amountCents);
      else entry.expensesCents = addCents(entry.expensesCents, tx.amountCents);
      monthsMap.set(m, entry);
    }
    const monthlyCashflow = Array.from(monthsMap.values()).sort((a, b) => a.month.localeCompare(b.month));

    const pillars = ['economic', 'physical', 'mental', 'integrated'] as const;
    const goalProgressByPillar = pillars.map((p) => {
      const list = data.goals.filter((g) => g.pillar === p);
      const avgPct =
        list.length > 0
          ? Math.round(
              list.reduce((acc, g) => acc + Math.min(100, (g.currentValue / g.targetValue) * 100), 0) / list.length
            )
          : 0;
      const label =
        p === 'economic'
          ? t.dailyHabits.economic
          : p === 'physical'
            ? t.dailyHabits.physical
            : p === 'mental'
              ? t.dailyHabits.mental
              : ap.integratedPillar;
      return { pillar: label, avgProgressPct: avgPct, count: list.length };
    });

    // Pro Executive Metrics
    const totalIncomeCents = sumCents(monthlyCashflow.map((m) => m.incomeCents));
    const totalExpensesCents = sumCents(monthlyCashflow.map((m) => m.expensesCents));
    const savingsRatePct =
      totalIncomeCents > 0
        ? Math.max(-100, Math.round(((totalIncomeCents - totalExpensesCents) / totalIncomeCents) * 100))
        : 0;

    const totalAssetsCents = sumCents(
      data.netWorthItems.filter((n) => n.itemType === 'asset').map((n) => n.amountCents)
    );
    const totalLiabilitiesCents = sumCents(
      data.netWorthItems.filter((n) => n.itemType === 'liability').map((n) => n.amountCents)
    );
    const netWorthCents = totalAssetsCents - totalLiabilitiesCents;
    const avgMonthlyExpenseCents =
      monthlyCashflow.length > 0 ? Math.round(totalExpensesCents / monthlyCashflow.length) : 0;
    const runwayMonths =
      avgMonthlyExpenseCents > 0 && netWorthCents > 0
        ? Number((netWorthCents / avgMonthlyExpenseCents).toFixed(1))
        : null;

    // Macro & Calorie Adherence across logged meal days
    const dailyCalories = new Map<string, { calories: number; protein: number }>();
    for (const entry of data.nutritionEntries) {
      if (!isActualMealEntry(entry)) continue;
      const curr = dailyCalories.get(entry.loggedOn) ?? { calories: 0, protein: 0 };
      curr.calories += entry.calories || 0;
      curr.protein += entry.proteinG || 0;
      dailyCalories.set(entry.loggedOn, curr);
    }
    const loggedDays = Array.from(dailyCalories.values());
    const targetCals = data.preferences?.dailyCalorieTarget || 2200;
    const targetProtein = data.preferences?.dailyProteinTarget || 140;
    const adherentDays = loggedDays.filter(
      (d) => d.calories >= targetCals * 0.8 && d.calories <= targetCals * 1.15
    ).length;
    const macroAdherencePct =
      loggedDays.length > 0 ? Math.round((adherentDays / loggedDays.length) * 100) : 0;
    const avgProteinG =
      loggedDays.length > 0
        ? Math.round(loggedDays.reduce((s, d) => s + d.protein, 0) / loggedDays.length)
        : 0;

    // Training & Deep Focus pace (last 30 days)
    const cutoffIso = shiftIsoDate(todayIso(data.profile), -30);
    const workouts30d = data.workouts.filter((w) => w.performedOn >= cutoffIso).length;
    const weeklyWorkoutPace = Number((workouts30d / 4.28).toFixed(1));
    const focusHours30d = Number(
      (
        (data.workSessions
          .filter((w) => w.sessionDate >= cutoffIso)
          .reduce((s, w) => s + (w.durationMinutes || 0), 0) +
          data.studySessions
            .filter((st) => st.sessionDate >= cutoffIso)
            .reduce((s, st) => s + (st.durationMinutes || 0), 0)) /
        60
      ).toFixed(1)
    );

    return {
      monthlyCashflow,
      goalProgressByPillar,
      proMetrics: {
        savingsRatePct,
        netWorthCents,
        runwayMonths,
        macroAdherencePct,
        avgProteinG,
        targetProtein,
        loggedNutritionDays: loggedDays.length,
        weeklyWorkoutPace,
        targetWeeklyWorkouts: data.preferences?.weeklyWorkoutTarget || 4,
        focusHours30d,
      },
    };
  }, [data, t.dailyHabits, ap.integratedPillar]);

  if (!data || !analytics) return null;
  const currency = data.profile.currency || 'USD';
  const isPro = data.profile.planTier === 'pro';

  return (
    <div className="space-y-6">
      {!embedded && (
        <div>
          <h1 className="font-display text-2xl font-semibold text-[#161615] dark:text-ivory">
            {t.reports.trendsTab}
          </h1>
        </div>
      )}

      {historyLoading.reviews && !data.bootstrapMeta?.loadedDomains?.reviews && (
        <div className="text-xs text-[#6F6F6A] dark:text-gray-soft animate-pulse">
          {ap.loadingHistory}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Panel className="p-6">
          <SectionTitle title={ap.incomeVsExpensesTitle} />
          {analytics.monthlyCashflow.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.monthlyCashflow}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--pe-chart-grid)" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: 'var(--pe-chart-tick)' }} />
                  <YAxis
                    tick={{ fontSize: 12, fill: 'var(--pe-chart-tick)' }}
                    tickFormatter={(v) => formatCompactCents(Number(v), currency, language)}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--pe-chart-tooltip-bg)',
                      borderColor: 'var(--pe-chart-tooltip-border)',
                      color: 'var(--pe-chart-tooltip-text)',
                      borderRadius: '10px',
                    }}
                    formatter={(v: any) => formatCents(Number(v), currency, language)}
                  />
                  <Bar dataKey="incomeCents" name={ap.incomeLabel} fill="var(--pe-accent-emerald)" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="expensesCents" name={ap.expensesLabel} fill="var(--pe-accent-blue)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-xs text-[#6F6F6A] dark:text-gray-soft py-10 text-center">
              {ap.emptyCashflow}
            </p>
          )}
        </Panel>

        <Panel className="p-6">
          <SectionTitle title={ap.goalCompletionTitle} />
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.goalProgressByPillar}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--pe-chart-grid)" vertical={false} />
                <XAxis dataKey="pillar" tick={{ fontSize: 12, fill: 'var(--pe-chart-tick)' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: 'var(--pe-chart-tick)' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--pe-chart-tooltip-bg)',
                    borderColor: 'var(--pe-chart-tooltip-border)',
                    color: 'var(--pe-chart-tooltip-text)',
                    borderRadius: '10px',
                  }}
                />
                <Bar dataKey="avgProgressPct" name="%" fill="var(--pe-accent-teal)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>

      {/* Kairos Pro Executive Runway & Adherence Panel */}
      <Panel className="p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B45309] dark:text-[#FBBF24]">
              <Crown className="w-3.5 h-3.5" />
              <span>Kairos Pro · {ap.proBadge}</span>
            </div>
            <h3 className="font-display text-base font-semibold text-[#161615] dark:text-ivory mt-0.5">
              {ap.proHeading}
            </h3>
          </div>
          {!isPro && (
            <button
              type="button"
              onClick={() => openPaywall('analytics')}
              className="min-h-[44px] sm:min-h-[40px] px-4 py-2 rounded-xl bg-teal-deep text-white hover:bg-[#0A634D] dark:bg-teal-muted dark:text-navy dark:hover:bg-[#22AA81] text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{ap.unlockProBtn}</span>
            </button>
          )}
        </div>

        {isPro ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl border border-[#E4E2DC] bg-[#F8F7F4] dark:border-[#27272A] dark:bg-[#141417] space-y-1">
              <div className="text-xs text-[#6F6F6A] dark:text-gray-soft">
                {ap.savingsRunwayTitle}
              </div>
              <div className="font-display text-xl font-bold text-[#161615] dark:text-ivory tabular-nums">
                {analytics.proMetrics.savingsRatePct}%
                {analytics.proMetrics.runwayMonths !== null && (
                  <span className="text-sm font-mono text-teal-deep dark:text-teal-muted ml-2">
                    · {analytics.proMetrics.runwayMonths} {ap.monthsUnit}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-[#6F6F6A] dark:text-gray-soft tabular-nums">
                {ap.netWorthPrefix}{' '}
                {formatCents(analytics.proMetrics.netWorthCents, currency, language)}
              </p>
            </div>

            <div className="p-4 rounded-xl border border-[#E4E2DC] bg-[#F8F7F4] dark:border-[#27272A] dark:bg-[#141417] space-y-1">
              <div className="text-xs text-[#6F6F6A] dark:text-gray-soft">
                {ap.calorieAdherenceTitle}
              </div>
              <div className="font-display text-xl font-bold text-[#161615] dark:text-ivory tabular-nums">
                {analytics.proMetrics.macroAdherencePct}%
              </div>
              <p className="text-[11px] text-[#6F6F6A] dark:text-gray-soft tabular-nums">
                {ap.proteinSummary
                  .replace('{avg}', String(analytics.proMetrics.avgProteinG))
                  .replace('{target}', String(analytics.proMetrics.targetProtein))
                  .replace('{days}', String(analytics.proMetrics.loggedNutritionDays))}
              </p>
            </div>

            <div className="p-4 rounded-xl border border-[#E4E2DC] bg-[#F8F7F4] dark:border-[#27272A] dark:bg-[#141417] space-y-1">
              <div className="text-xs text-[#6F6F6A] dark:text-gray-soft">
                {ap.trainingFocusTitle}
              </div>
              <div className="font-display text-xl font-bold text-[#161615] dark:text-ivory tabular-nums">
                {analytics.proMetrics.weeklyWorkoutPace}/{analytics.proMetrics.targetWeeklyWorkouts}
                <span className="text-xs font-normal text-[#6F6F6A] dark:text-gray-soft ml-1">
                  /{ap.wkShort}
                </span>
              </div>
              <p className="text-[11px] text-[#6F6F6A] dark:text-gray-soft tabular-nums">
                {analytics.proMetrics.focusHours30d}h {ap.deepFocus30d}
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {ap.lockedCards.map((card) => (
              <div
                key={card.title}
                className="p-4 rounded-xl border border-dashed border-[#D6D3CB] bg-[#F8F7F4] dark:border-[#323238] dark:bg-[#141417] space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#161615] dark:text-ivory">
                  <span>{card.title}</span>
                  <Lock className="w-3.5 h-3.5 text-[#B45309] dark:text-[#FBBF24] shrink-0" />
                </div>
                <p className="text-[11px] text-[#6F6F6A] dark:text-gray-soft leading-snug">{card.desc}</p>
              </div>
            ))}
          </div>
        )}
      </Panel>
    </div>
  );
};
