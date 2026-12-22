import type { AppLanguage, BootstrapPayload, Pillar } from '../../types/domain.ts';
import { shiftIsoDate } from '../utils/day.ts';
import { sumCents } from '../utils/money.ts';
import {
  computeWeightedPillarScoreSummary,
  type WeightedPillarScoreSummary,
} from './pillarScoring.ts';

export type QuickAnalyticsWindowDays = 7 | 14 | 30;

export interface DailyPillarActivityPoint {
  date: string;
  shortDate: string;
  economic: number;
  physical: number;
  mental: number;
  total: number;
}

export interface QuickAnalyticsSnapshot {
  windowDays: QuickAnalyticsWindowDays;
  series: DailyPillarActivityPoint[];
  totalEvents: number;
  priorEvents: number;
  deltaPct: number | null;
  activeDays: number;
  consistencyPct: number;
  pillarEvents: Record<Pillar, number>;
  workoutsCount: number;
  workoutMinutes: number;
  focusHours: number;
  focusSessionsCount: number;
  monthIncomeCents: number;
  monthExpensesCents: number;
  monthNetCashflowCents: number;
  savingsRatePct: number | null;
  weightedGoals: WeightedPillarScoreSummary;
}

function addPillarEvent(
  map: Map<string, { economic: number; physical: number; mental: number }>,
  isoDate: string | null | undefined,
  pillar: Pillar
) {
  if (!isoDate || isoDate.length < 10) return;
  const key = isoDate.slice(0, 10);
  const bucket = map.get(key);
  if (bucket) {
    bucket[pillar] += 1;
  } else {
    map.set(key, {
      economic: pillar === 'economic' ? 1 : 0,
      physical: pillar === 'physical' ? 1 : 0,
      mental: pillar === 'mental' ? 1 : 0,
    });
  }
}

export function buildQuickAnalyticsSnapshot(
  data: BootstrapPayload,
  todayIso: string,
  windowDays: QuickAnalyticsWindowDays,
  language: AppLanguage = 'en'
): QuickAnalyticsSnapshot {
  const countsByDay = new Map<string, { economic: number; physical: number; mental: number }>();

  const habitPillarMap = new Map<number, Pillar>();
  for (const h of data.habits) {
    if (h.pillar === 'economic' || h.pillar === 'physical' || h.pillar === 'mental') {
      habitPillarMap.set(h.id, h.pillar);
    }
  }

  for (const hc of data.habitCompletions) {
    const pillar = habitPillarMap.get(hc.habitId);
    if (pillar) {
      addPillarEvent(countsByDay, hc.completedOn, pillar);
    }
  }

  for (const tx of data.transactions) {
    addPillarEvent(countsByDay, tx.occurredOn, 'economic');
  }

  for (const w of data.workouts) {
    addPillarEvent(countsByDay, w.performedOn, 'physical');
  }

  for (const n of data.nutritionEntries) {
    if (n.calories > 0) {
      addPillarEvent(countsByDay, n.loggedOn, 'physical');
    }
  }

  for (const sl of data.sleepEntries) {
    addPillarEvent(countsByDay, sl.sleepDate, 'physical');
  }

  for (const st of data.studySessions) {
    addPillarEvent(countsByDay, st.sessionDate, 'mental');
  }

  for (const wk of data.workSessions) {
    addPillarEvent(countsByDay, wk.sessionDate, 'mental');
  }

  for (const rd of data.readingSessions) {
    addPillarEvent(countsByDay, rd.sessionDate, 'mental');
  }

  for (const jr of data.journalEntries) {
    addPillarEvent(countsByDay, jr.entryDate, 'mental');
  }

  const windowStart = shiftIsoDate(todayIso, -(windowDays - 1));
  const priorStart = shiftIsoDate(todayIso, -(windowDays * 2 - 1));
  const priorEnd = shiftIsoDate(todayIso, -windowDays);

  const series: DailyPillarActivityPoint[] = [];
  const pillarEvents: Record<Pillar, number> = {
    economic: 0,
    physical: 0,
    mental: 0,
  };

  let activeDays = 0;

  for (let i = 0; i < windowDays; i += 1) {
    const iso = shiftIsoDate(windowStart, i);
    const bucket = countsByDay.get(iso) ?? { economic: 0, physical: 0, mental: 0 };
    const total = bucket.economic + bucket.physical + bucket.mental;
    if (total > 0) activeDays += 1;

    pillarEvents.economic += bucket.economic;
    pillarEvents.physical += bucket.physical;
    pillarEvents.mental += bucket.mental;

    const [y = 1970, m = 1, dayNum = 1] = iso.split('-').map(Number);
    const shortDate = new Date(Date.UTC(y, m - 1, dayNum)).toLocaleDateString(language || 'en', {
      month: 'short',
      day: 'numeric',
      timeZone: 'UTC',
    });

    series.push({
      date: iso,
      shortDate,
      economic: bucket.economic,
      physical: bucket.physical,
      mental: bucket.mental,
      total,
    });
  }

  let priorEvents = 0;
  for (let i = 0; i < windowDays; i += 1) {
    const iso = shiftIsoDate(priorStart, i);
    if (iso > priorEnd) break;
    const bucket = countsByDay.get(iso);
    if (bucket) {
      priorEvents += bucket.economic + bucket.physical + bucket.mental;
    }
  }

  const totalEvents = pillarEvents.economic + pillarEvents.physical + pillarEvents.mental;
  const deltaPct =
    priorEvents > 0 ? Math.round(((totalEvents - priorEvents) / priorEvents) * 100) : null;
  const consistencyPct = Math.round((activeDays / Math.max(1, windowDays)) * 100);

  const windowWorkouts = data.workouts.filter(
    (w) => w.performedOn >= windowStart && w.performedOn <= todayIso
  );
  const workoutsCount = windowWorkouts.length;
  const workoutMinutes = windowWorkouts.reduce((acc, w) => acc + (w.durationMinutes || 0), 0);

  const windowStudy = data.studySessions.filter(
    (s) => s.sessionDate >= windowStart && s.sessionDate <= todayIso
  );
  const windowWork = data.workSessions.filter(
    (w) => w.sessionDate >= windowStart && w.sessionDate <= todayIso
  );
  const windowReading = data.readingSessions.filter(
    (r) => r.sessionDate >= windowStart && r.sessionDate <= todayIso
  );

  const totalFocusMinutes =
    windowStudy.reduce((acc, s) => acc + (s.durationMinutes || 0), 0) +
    windowWork.reduce((acc, w) => acc + (w.durationMinutes || 0), 0) +
    windowReading.reduce((acc, r) => acc + (r.durationMinutes || 0), 0);
  const focusHours = Math.round((totalFocusMinutes / 60) * 10) / 10;
  const focusSessionsCount = windowStudy.length + windowWork.length + windowReading.length;

  const monthKey = todayIso.slice(0, 7);
  const monthIncomeCents = sumCents(
    data.transactions
      .filter((tx) => tx.type === 'income' && tx.occurredOn.startsWith(monthKey))
      .map((tx) => tx.amountCents)
  );
  const monthExpensesCents = sumCents(
    data.transactions
      .filter((tx) => tx.type === 'expense' && tx.occurredOn.startsWith(monthKey))
      .map((tx) => tx.amountCents)
  );
  const monthNetCashflowCents = monthIncomeCents - monthExpensesCents;
  const savingsRatePct =
    monthIncomeCents > 0
      ? Math.round((monthNetCashflowCents / monthIncomeCents) * 100)
      : null;

  const weightedGoals = computeWeightedPillarScoreSummary(
    data.goals,
    data.preferences.pillarScoring
  );

  return {
    windowDays,
    series,
    totalEvents,
    priorEvents,
    deltaPct,
    activeDays,
    consistencyPct,
    pillarEvents,
    workoutsCount,
    workoutMinutes,
    focusHours,
    focusSessionsCount,
    monthIncomeCents,
    monthExpensesCents,
    monthNetCashflowCents,
    savingsRatePct,
    weightedGoals,
  };
}
