import type { AppLanguage, BootstrapPayload, Pillar } from '../../types/domain.ts';
import { getCoreTranslations } from '../i18n/bundles/core.ts';
import { isActualMealEntry } from '../retention/streak.ts';
import { dayKeyForUser, shiftIsoDate } from '../utils/day.ts';
import { formatCents } from '../utils/format.ts';

export type CrossPillarInsightId =
  | 'physical_economic'
  | 'sleep_focus'
  | 'training_nutrition'
  | 'habits_focus';

export interface CrossPillarInsight {
  id: CrossPillarInsightId;
  pillars: [Pillar, Pillar];
  trend: 'positive' | 'attention' | 'neutral';
  headline: string;
  detail: string;
  sampleDays: number;
}

function interpolate(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_match, key: string) => String(vars[key] ?? ''));
}

export function computeCrossPillarInsights(
  data: BootstrapPayload,
  now: Date = new Date(),
  language: AppLanguage = 'en'
): CrossPillarInsight[] {
  const cp = getCoreTranslations(language).dashboard.crossPillar;
  const insights: CrossPillarInsight[] = [];

  const today = dayKeyForUser(data.profile, now);
  const cutoffIso = shiftIsoDate(today, -44);
  const activePillars = new Set(data.profile.activePillars);
  const currency = data.profile.currency || 'USD';

  const workoutDates = new Set(
    data.workouts
      .filter((w) => w.performedOn >= cutoffIso && w.performedOn <= today)
      .map((w) => w.performedOn)
  );

  // 1. Physical (Workouts) <-> Economic (Non-recurring daily spending)
  if (activePillars.has('physical') && activePillars.has('economic')) {
    const spendByDay = new Map<string, number>();
    for (const tx of data.transactions) {
      if (tx.type !== 'expense' || tx.isRecurring) continue;
      if (tx.occurredOn < cutoffIso || tx.occurredOn > today) continue;
      spendByDay.set(tx.occurredOn, (spendByDay.get(tx.occurredOn) ?? 0) + tx.amountCents);
    }

    const trainSpends: number[] = [];
    const restSpends: number[] = [];
    for (const [dateKey, totalCents] of spendByDay.entries()) {
      if (workoutDates.has(dateKey)) {
        trainSpends.push(totalCents);
      } else {
        restSpends.push(totalCents);
      }
    }

    if (trainSpends.length >= 2 && restSpends.length >= 2) {
      const avgTrain = Math.round(trainSpends.reduce((a, b) => a + b, 0) / trainSpends.length);
      const avgRest = Math.round(restSpends.reduce((a, b) => a + b, 0) / restSpends.length);
      const trainLabel = formatCents(avgTrain, currency, language);
      const restLabel = formatCents(avgRest, currency, language);

      if (avgRest > 0 && avgTrain < avgRest) {
        const pct = Math.round(((avgRest - avgTrain) / avgRest) * 100);
        if (pct >= 8) {
          insights.push({
            id: 'physical_economic',
            pillars: ['physical', 'economic'],
            trend: 'positive',
            headline: interpolate(cp.spendLowerHeadline, { pct }),
            detail: interpolate(cp.spendDetail, { train: trainLabel, rest: restLabel }),
            sampleDays: trainSpends.length + restSpends.length,
          });
        } else {
          insights.push({
            id: 'physical_economic',
            pillars: ['physical', 'economic'],
            trend: 'neutral',
            headline: cp.spendSteadyHeadline,
            detail: interpolate(cp.spendDetail, { train: trainLabel, rest: restLabel }),
            sampleDays: trainSpends.length + restSpends.length,
          });
        }
      } else if (avgRest > 0 && avgTrain > avgRest) {
        const pct = Math.round(((avgTrain - avgRest) / avgRest) * 100);
        insights.push({
          id: 'physical_economic',
          pillars: ['physical', 'economic'],
          trend: pct >= 8 ? 'attention' : 'neutral',
          headline:
            pct >= 8
              ? interpolate(cp.spendHigherHeadline, { pct })
              : cp.spendSteadyHeadline,
          detail: interpolate(cp.spendDetail, { train: trainLabel, rest: restLabel }),
          sampleDays: trainSpends.length + restSpends.length,
        });
      }
    }
  }

  // Build focus minutes map for Mental correlations
  const focusMinutesByDate = new Map<string, number>();
  for (const ws of data.workSessions) {
    if (ws.sessionDate < cutoffIso || ws.sessionDate > today) continue;
    focusMinutesByDate.set(ws.sessionDate, (focusMinutesByDate.get(ws.sessionDate) ?? 0) + ws.durationMinutes);
  }
  for (const ss of data.studySessions) {
    if (ss.sessionDate < cutoffIso || ss.sessionDate > today) continue;
    focusMinutesByDate.set(ss.sessionDate, (focusMinutesByDate.get(ss.sessionDate) ?? 0) + ss.durationMinutes);
  }

  // 2. Sleep Duration (>=7h vs <7h) <-> Deep Focus Output
  if (activePillars.has('mental')) {
    const sleepByDate = new Map<string, number>();
    for (const s of data.sleepEntries) {
      if (s.sleepDate < cutoffIso || s.sleepDate > today) continue;
      sleepByDate.set(s.sleepDate, (sleepByDate.get(s.sleepDate) ?? 0) + s.durationHours);
    }

    const goodSleepFocus: number[] = [];
    const shortSleepFocus: number[] = [];
    for (const [dateKey, hours] of sleepByDate.entries()) {
      const mins = focusMinutesByDate.get(dateKey) ?? 0;
      if (hours >= 7) {
        goodSleepFocus.push(mins);
      } else {
        shortSleepFocus.push(mins);
      }
    }

    if (goodSleepFocus.length >= 2 && shortSleepFocus.length >= 2) {
      const avgGood = Math.round(goodSleepFocus.reduce((a, b) => a + b, 0) / goodSleepFocus.length);
      const avgShort = Math.round(shortSleepFocus.reduce((a, b) => a + b, 0) / shortSleepFocus.length);
      if (avgGood > 0 || avgShort > 0) {
        const diff = avgGood - avgShort;
        insights.push({
          id: 'sleep_focus',
          pillars: ['mental', 'mental'],
          trend: diff >= 10 ? 'positive' : 'neutral',
          headline:
            diff >= 10
              ? interpolate(cp.sleepBetterHeadline, { diff })
              : cp.sleepSteadyHeadline,
          detail: interpolate(cp.sleepDetail, { good: avgGood, short: avgShort }),
          sampleDays: goodSleepFocus.length + shortSleepFocus.length,
        });
      }
    }
  }

  // 3. Training Days <-> Protein Adherence
  if (activePillars.has('physical')) {
    const macrosByDate = new Map<string, { calories: number; proteinG: number }>();
    for (const n of data.nutritionEntries) {
      if (!isActualMealEntry(n)) continue;
      if (n.loggedOn < cutoffIso || n.loggedOn > today) continue;
      const cur = macrosByDate.get(n.loggedOn) ?? { calories: 0, proteinG: 0 };
      cur.calories += n.calories;
      cur.proteinG += n.proteinG;
      macrosByDate.set(n.loggedOn, cur);
    }

    const workoutDayProt: number[] = [];
    const restDayProt: number[] = [];
    for (const [dateKey, totals] of macrosByDate.entries()) {
      if (totals.calories < 300) continue;
      if (workoutDates.has(dateKey)) {
        workoutDayProt.push(totals.proteinG);
      } else {
        restDayProt.push(totals.proteinG);
      }
    }

    if (workoutDayProt.length >= 2 && restDayProt.length >= 2) {
      const avgWorkoutProt = Math.round(workoutDayProt.reduce((a, b) => a + b, 0) / workoutDayProt.length);
      const avgRestProt = Math.round(restDayProt.reduce((a, b) => a + b, 0) / restDayProt.length);
      const targetProt = data.preferences.dailyProteinTarget || 140;
      insights.push({
        id: 'training_nutrition',
        pillars: ['physical', 'physical'],
        trend: avgWorkoutProt >= avgRestProt + 5 ? 'positive' : 'neutral',
        headline: cp.proteinHeadline,
        detail: interpolate(cp.proteinDetail, {
          workout: avgWorkoutProt,
          rest: avgRestProt,
          target: targetProt,
        }),
        sampleDays: workoutDayProt.length + restDayProt.length,
      });
    }
  }

  // 4. Habit Consistency (2+ habits) <-> Focus Minutes
  if (activePillars.has('mental') && focusMinutesByDate.size >= 4) {
    const habitCountByDate = new Map<string, number>();
    for (const c of data.habitCompletions) {
      if (c.completedOn < cutoffIso || c.completedOn > today) continue;
      habitCountByDate.set(c.completedOn, (habitCountByDate.get(c.completedOn) ?? 0) + 1);
    }

    const highHabitFocus: number[] = [];
    const lowHabitFocus: number[] = [];
    for (const [dateKey, focusMins] of focusMinutesByDate.entries()) {
      const habitsDone = habitCountByDate.get(dateKey) ?? 0;
      if (habitsDone >= 2) {
        highHabitFocus.push(focusMins);
      } else {
        lowHabitFocus.push(focusMins);
      }
    }

    if (highHabitFocus.length >= 2 && lowHabitFocus.length >= 2) {
      const avgHigh = Math.round(highHabitFocus.reduce((a, b) => a + b, 0) / highHabitFocus.length);
      const avgLow = Math.round(lowHabitFocus.reduce((a, b) => a + b, 0) / lowHabitFocus.length);
      if (avgHigh > avgLow + 10) {
        insights.push({
          id: 'habits_focus',
          pillars: ['mental', 'mental'],
          trend: 'positive',
          headline: cp.habitsFocusHeadline,
          detail: interpolate(cp.habitsFocusDetail, { high: avgHigh, low: avgLow }),
          sampleDays: highHabitFocus.length + lowHabitFocus.length,
        });
      }
    }
  }

  return insights;
}
