import type {
  HabitCompletionItem,
  NutritionEntryItem,
  StreakSummary,
  TaskItem,
  WorkoutItem,
} from '../../types/domain.ts';
import { getIsoWeekStart, isActualMealEntry, shiftIsoDay } from './streak.ts';
import { dayKeyForUser, type TimeZoneInput } from '../utils/day.ts';

export type HeatmapIntensity = 0 | 1 | 2 | 3 | 4;

export interface StreakHeatmapCell {
  iso: string;
  dayOfMonth: number;
  isToday: boolean;
  isFuture: boolean;
  isFrozen: boolean;
  inCurrentStreak: boolean;
  isStreakAnchor: boolean;
  streakDayNumber: number | null;
  nutritionDone: boolean;
  workoutDone: boolean;
  tasksDone: boolean;
  goalsCompleted: number;
  habitCompletionsCount: number;
  intensity: HeatmapIntensity;
}

export interface StreakHeatmapWeekColumn {
  weekStartIso: string;
  monthLabel: string | null;
  days: StreakHeatmapCell[];
}

export interface StreakHeatmapModel {
  weeks: StreakHeatmapWeekColumn[];
  totalDaysInWindow: number;
  qualifyingDaysInWindow: number;
  activeDaysInWindow: number;
  consecutiveStreakDays: number;
  longestStreakDays: number;
  streakWindowStartIso: string | null;
  streakWindowEndIso: string | null;
  defaultSelectedIso: string;
}

export interface StreakActivityInputs {
  nutritionEntries?: Array<
    Pick<NutritionEntryItem, 'loggedOn' | 'foodName' | 'calories' | 'proteinG' | 'carbsG' | 'fatG' | 'waterMl'>
  >;
  workouts?: Array<Pick<WorkoutItem, 'performedOn'>>;
  tasks?: Array<Pick<TaskItem, 'completed' | 'dueDate'> & { completedAt?: string | Date | null }>;
  habitCompletions?: Array<Pick<HabitCompletionItem, 'completedOn'>>;
}

function formatShortMonth(iso: string, language: string): string {
  const [y = 1970, m = 1, d = 1] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString(language || 'en', {
    month: 'short',
    timeZone: 'UTC',
  });
}

export function buildStreakHeatmapModel(params: {
  streakSummary: StreakSummary;
  todayIso: string;
  weeksCount?: number;
  activity?: StreakActivityInputs;
  language?: string;
  timeZone?: TimeZoneInput;
}): StreakHeatmapModel {
  const { streakSummary, todayIso, weeksCount = 14, activity = {}, language = 'en', timeZone } = params;
  const clampedWeeks = Math.max(4, Math.min(26, weeksCount));

  const nutritionDates = new Set<string>(
    (activity.nutritionEntries ?? []).filter(isActualMealEntry).map((entry) => entry.loggedOn)
  );
  const workoutDates = new Set<string>(
    (activity.workouts ?? []).map((workout) => workout.performedOn)
  );
  const taskDates = new Set<string>();
  for (const task of activity.tasks ?? []) {
    if (!task.completed) continue;
    if (task.completedAt) {
      if (task.completedAt instanceof Date) {
        taskDates.add(dayKeyForUser(timeZone, task.completedAt));
      } else {
        const raw = String(task.completedAt);
        if (raw.includes('T')) {
          const parsed = new Date(raw);
          taskDates.add(Number.isNaN(parsed.getTime()) ? raw.slice(0, 10) : dayKeyForUser(timeZone, parsed));
        } else {
          taskDates.add(raw.slice(0, 10));
        }
      }
    } else if (task.dueDate) {
      taskDates.add(task.dueDate);
    }
  }

  const habitCountByDate = new Map<string, number>();
  for (const comp of activity.habitCompletions ?? []) {
    habitCountByDate.set(comp.completedOn, (habitCountByDate.get(comp.completedOn) ?? 0) + 1);
  }

  for (const summaryDay of streakSummary.calendarActivity ?? []) {
    if (summaryDay.nutritionDone) nutritionDates.add(summaryDay.date);
    if (summaryDay.workoutDone) workoutDates.add(summaryDay.date);
    if (summaryDay.tasksDone) taskDates.add(summaryDay.date);
    if (summaryDay.habitCount > 0) {
      habitCountByDate.set(
        summaryDay.date,
        Math.max(habitCountByDate.get(summaryDay.date) ?? 0, summaryDay.habitCount)
      );
    }
  }

  // Always synchronize today's 3 daily goals directly from authoritative streakSummary
  if (streakSummary.todayNutritionDone) nutritionDates.add(todayIso);
  if (streakSummary.todayWorkoutDone) workoutDates.add(todayIso);
  if (streakSummary.todayTasksDone) taskDates.add(todayIso);

  const explicitQualifyingDates = new Set<string>();
  const allSignalDates = new Set<string>([...nutritionDates, ...workoutDates, ...taskDates]);
  for (const dt of allSignalDates) {
    if (dt > todayIso) continue;
    const count =
      (nutritionDates.has(dt) ? 1 : 0) +
      (workoutDates.has(dt) ? 1 : 0) +
      (taskDates.has(dt) ? 1 : 0);
    if (count >= 2) {
      explicitQualifyingDates.add(dt);
    }
  }
  if (streakSummary.todayGoalsCompleted >= 2) {
    explicitQualifyingDates.add(todayIso);
  }

  // Determine the consecutive streak run highlighted from streakSummary
  const streakDayNumberByIso = new Map<string, number>();
  const frozenBridgeDates = new Set<string>();
  if (streakSummary.freezeUsedOn) {
    frozenBridgeDates.add(streakSummary.freezeUsedOn);
  }

  const streakCount = Math.max(0, streakSummary.currentStreak || 0);
  const streakAnchor =
    streakCount > 0
      ? streakSummary.todayGoalsCompleted >= 2
        ? todayIso
        : streakSummary.lastActiveDate || todayIso
      : null;

  if (streakAnchor && streakCount > 0) {
    const collectedNewestFirst: string[] = [];
    const freezeBridgedWeek = new Map<string, string>();
    if (streakSummary.freezeUsedOn) {
      freezeBridgedWeek.set(getIsoWeekStart(streakSummary.freezeUsedOn), streakSummary.freezeUsedOn);
    }

    const hasHistoricalSignals =
      (activity.nutritionEntries?.length ?? 0) > 0 ||
      (activity.workouts?.length ?? 0) > 0 ||
      (activity.tasks?.length ?? 0) > 0;

    let walk = streakAnchor;
    for (let step = 0; step < 365 && collectedNewestFirst.length < streakCount; step++) {
      if (walk === streakSummary.freezeUsedOn) {
        frozenBridgeDates.add(walk);
        walk = shiftIsoDay(walk, -1);
        continue;
      }

      if (!hasHistoricalSignals) {
        collectedNewestFirst.push(walk);
        walk = shiftIsoDay(walk, -1);
        continue;
      }

      if (explicitQualifyingDates.has(walk) || walk === streakAnchor) {
        collectedNewestFirst.push(walk);
        walk = shiftIsoDay(walk, -1);
        continue;
      }

      // Check 1-day freeze bridge in that ISO week
      const weekKey = getIsoWeekStart(walk);
      const prevDay = shiftIsoDay(walk, -1);
      const usedInWeek = freezeBridgedWeek.get(weekKey);
      if (explicitQualifyingDates.has(prevDay) && (!usedInWeek || usedInWeek === walk)) {
        freezeBridgedWeek.set(weekKey, walk);
        frozenBridgeDates.add(walk);
        walk = prevDay;
        continue;
      }

      // If historical logs don't extend further back, fill remaining consecutive days from streakSummary
      collectedNewestFirst.push(walk);
      walk = shiftIsoDay(walk, -1);
    }

    const totalCollected = collectedNewestFirst.length;
    for (let i = 0; i < totalCollected; i++) {
      const isoItem = collectedNewestFirst[i];
      if (isoItem) {
        streakDayNumberByIso.set(isoItem, totalCollected - i);
      }
    }
  }

  const currentWeekStart = getIsoWeekStart(todayIso);
  const gridStartIso = shiftIsoDay(currentWeekStart, -(clampedWeeks - 1) * 7);

  const weeks: StreakHeatmapWeekColumn[] = [];
  let lastLabeledMonth: string | null = null;
  let totalDaysInWindow = 0;
  let qualifyingDaysInWindow = 0;
  let activeDaysInWindow = 0;

  for (let w = 0; w < clampedWeeks; w++) {
    const weekStartIso = shiftIsoDay(gridStartIso, w * 7);
    const days: StreakHeatmapCell[] = [];
    let columnMonthLabel: string | null = null;

    for (let d = 0; d < 7; d++) {
      const iso = shiftIsoDay(weekStartIso, d);
      const dayOfMonth = Number(iso.slice(8, 10));
      const monthKey = iso.slice(0, 7);

      if (dayOfMonth <= 7 && monthKey !== lastLabeledMonth && iso <= todayIso) {
        columnMonthLabel = formatShortMonth(iso, language);
        lastLabeledMonth = monthKey;
      } else if (w === 0 && d === 0 && !lastLabeledMonth) {
        columnMonthLabel = formatShortMonth(iso, language);
        lastLabeledMonth = monthKey;
      }

      const isToday = iso === todayIso;
      const isFuture = iso > todayIso;
      const isFrozen = !isFuture && frozenBridgeDates.has(iso);
      const streakDayNumber = !isFuture ? (streakDayNumberByIso.get(iso) ?? null) : null;
      const inCurrentStreak = streakDayNumber !== null;
      const isStreakAnchor = !isFuture && streakAnchor !== null && iso === streakAnchor;

      const nutritionDone = isToday
        ? streakSummary.todayNutritionDone
        : !isFuture && nutritionDates.has(iso);
      const workoutDone = isToday
        ? streakSummary.todayWorkoutDone
        : !isFuture && workoutDates.has(iso);
      const tasksDone = isToday
        ? streakSummary.todayTasksDone
        : !isFuture && taskDates.has(iso);

      const rawGoals =
        (nutritionDone ? 1 : 0) + (workoutDone ? 1 : 0) + (tasksDone ? 1 : 0);
      const goalsCompleted = isToday
        ? Math.max(rawGoals, streakSummary.todayGoalsCompleted)
        : rawGoals;
      const habitCompletionsCount = !isFuture ? (habitCountByDate.get(iso) ?? 0) : 0;

      let intensity: HeatmapIntensity = 0;
      if (!isFuture) {
        if (inCurrentStreak) {
          intensity = goalsCompleted >= 3 || isStreakAnchor ? 4 : 3;
        } else if (goalsCompleted >= 2) {
          intensity = 2;
        } else if (goalsCompleted === 1 || habitCompletionsCount > 0) {
          intensity = 1;
        }

        totalDaysInWindow += 1;
        if (goalsCompleted >= 2 || inCurrentStreak) {
          qualifyingDaysInWindow += 1;
        }
        if (goalsCompleted > 0 || habitCompletionsCount > 0 || inCurrentStreak) {
          activeDaysInWindow += 1;
        }
      }

      days.push({
        iso,
        dayOfMonth,
        isToday,
        isFuture,
        isFrozen,
        inCurrentStreak,
        isStreakAnchor,
        streakDayNumber,
        nutritionDone,
        workoutDone,
        tasksDone,
        goalsCompleted,
        habitCompletionsCount,
        intensity,
      });
    }

    weeks.push({
      weekStartIso,
      monthLabel: columnMonthLabel,
      days,
    });
  }

  const streakDatesSorted = Array.from(streakDayNumberByIso.keys()).sort();
  const streakWindowStartIso = streakDatesSorted[0] ?? null;
  const streakWindowEndIso = streakDatesSorted[streakDatesSorted.length - 1] ?? null;

  return {
    weeks,
    totalDaysInWindow,
    qualifyingDaysInWindow,
    activeDaysInWindow,
    consecutiveStreakDays: streakCount,
    longestStreakDays: Math.max(streakSummary.longestStreak || 0, streakCount),
    streakWindowStartIso,
    streakWindowEndIso,
    defaultSelectedIso: streakAnchor || todayIso,
  };
}
