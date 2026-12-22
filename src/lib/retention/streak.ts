import { shiftIsoDate, startOfWeekIso } from '../utils/day.ts';

export interface DailyStreakSignals {
  hasNutritionLog: boolean;
  hasWorkoutLog: boolean;
  hasCompletedTask: boolean;
}

export interface DailyQualificationResult {
  todayNutritionDone: boolean;
  todayWorkoutDone: boolean;
  todayTasksDone: boolean;
  todayGoalsCompleted: number;
  qualifiesForStreak: boolean;
}

export interface PersistedStreakState {
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string | null;
  streakFreezeWeek: string | null;
  streakFreezeUsedOn: string | null;
}

export interface EvaluatedStreakResult extends PersistedStreakState {
  freezeAvailableThisWeek: boolean;
  freezeUsedOn: string | null;
}

export interface NutritionSignalEntry {
  foodName?: string | null;
  calories?: number | null;
  proteinG?: number | null;
  carbsG?: number | null;
  fatG?: number | null;
  waterMl?: number | null;
}

/**
 * Hydration-only quick logs ("Water" with 0 kcal/macros and >0ml water)
 * should count toward water intake, not as a logged meal for daily streak goals.
 */
export function isActualMealEntry(entry: NutritionSignalEntry): boolean {
  const calories = Number(entry.calories ?? 0);
  const proteinG = Number(entry.proteinG ?? 0);
  const carbsG = Number(entry.carbsG ?? 0);
  const fatG = Number(entry.fatG ?? 0);
  const waterMl = Number(entry.waterMl ?? 0);
  const name = (entry.foodName ?? '').trim().toLowerCase();

  if (
    calories <= 0 &&
    proteinG <= 0 &&
    carbsG <= 0 &&
    fatG <= 0 &&
    waterMl > 0 &&
    (name === 'water' || name === 'agua')
  ) {
    return false;
  }
  return true;
}

export function getDailyGoalCompletionStatus(signals: DailyStreakSignals): DailyQualificationResult {
  const count =
    (signals.hasNutritionLog ? 1 : 0) +
    (signals.hasWorkoutLog ? 1 : 0) +
    (signals.hasCompletedTask ? 1 : 0);

  return {
    todayNutritionDone: signals.hasNutritionLog,
    todayWorkoutDone: signals.hasWorkoutLog,
    todayTasksDone: signals.hasCompletedTask,
    todayGoalsCompleted: count,
    qualifiesForStreak: count >= 2,
  };
}

export function shiftIsoDay(isoDate: string, deltaDays: number): string {
  return shiftIsoDate(isoDate, deltaDays);
}

export function getIsoWeekStart(isoDate: string): string {
  return startOfWeekIso(isoDate);
}

/**
 * Computes daily streak with weekly freeze protection from daily activity dates.
 * - A day qualifies when the user completes at least 2 of 3 daily goals (nutrition, workout, tasks).
 * - Includes 1 automatic weekly Streak Freeze per ISO week (Monday-Sunday) so a single rest day
 *   does not break an active streak.
 */
export function evaluateUserStreak(
  previous: PersistedStreakState,
  qualifyingDates: Set<string>,
  todayIso: string
): EvaluatedStreakResult {
  const currentWeek = getIsoWeekStart(todayIso);
  const yesterdayIso = shiftIsoDay(todayIso, -1);

  const todayQualified = qualifyingDates.has(todayIso);
  const yesterdayQualified = qualifyingDates.has(yesterdayIso);

  let streak = 0;
  let lastActiveDate: string | null = null;

  // Pick the most recent qualifying anchor (today, yesterday, or 2 days ago if weekly freeze bridges yesterday)
  let cursor: string | null = null;
  let usedFreezeWeek: string | null = previous.streakFreezeWeek;
  let usedFreezeOn: string | null = previous.streakFreezeUsedOn;

  const twoDaysAgoIso = shiftIsoDay(todayIso, -2);
  const currentWeekFreezeUnused = usedFreezeWeek !== currentWeek || usedFreezeOn === yesterdayIso;

  if (todayQualified) {
    cursor = todayIso;
    lastActiveDate = todayIso;
  } else if (yesterdayQualified) {
    cursor = yesterdayIso;
    lastActiveDate = yesterdayIso;
  } else if (qualifyingDates.has(twoDaysAgoIso) && currentWeekFreezeUnused) {
    // Yesterday was a rest day; automatic weekly freeze protects the streak
    cursor = twoDaysAgoIso;
    lastActiveDate = twoDaysAgoIso;
    usedFreezeWeek = getIsoWeekStart(yesterdayIso);
    usedFreezeOn = yesterdayIso;
  }

  if (cursor) {
    const freezeWeeksConsumed = new Map<string, string>();
    if (usedFreezeWeek && usedFreezeOn && usedFreezeOn > cursor) {
      freezeWeeksConsumed.set(usedFreezeWeek, usedFreezeOn);
    }

    let walk = cursor;
    // Walk backward up to 730 days safely
    for (let i = 0; i < 730; i++) {
      if (qualifyingDates.has(walk)) {
        streak += 1;
        walk = shiftIsoDay(walk, -1);
        continue;
      }

      // Check if this single missed day can be bridged by that week's automatic freeze
      const prevDay = shiftIsoDay(walk, -1);
      const weekOfGap = getIsoWeekStart(walk);
      const alreadyUsedForWeek = freezeWeeksConsumed.get(weekOfGap);
      if (qualifyingDates.has(prevDay) && (!alreadyUsedForWeek || alreadyUsedForWeek === walk)) {
        freezeWeeksConsumed.set(weekOfGap, walk);
        if (weekOfGap === currentWeek) {
          usedFreezeWeek = weekOfGap;
          usedFreezeOn = walk;
        }
        walk = prevDay;
        continue;
      }

      break;
    }
  } else {
    // No active streak today or protected by freeze; keep historical lastActiveDate if any
    const sortedDates = Array.from(qualifyingDates).filter((d) => d <= todayIso).sort();
    lastActiveDate = sortedDates[sortedDates.length - 1] ?? previous.lastActiveDate;
  }

  // Keep freeze state cleared cleanly if it belonged to a previous week and didn't trigger this week
  const freezeWeekEffective =
    usedFreezeWeek === currentWeek ? currentWeek : previous.streakFreezeWeek === currentWeek ? currentWeek : null;
  const freezeDateEffective =
    freezeWeekEffective === currentWeek ? (usedFreezeOn ?? previous.streakFreezeUsedOn) : null;

  const longestStreak = Math.max(previous.longestStreak || 0, streak);
  const freezeAvailableThisWeek = freezeWeekEffective !== currentWeek;

  return {
    currentStreak: streak,
    longestStreak,
    lastActiveDate,
    streakFreezeWeek: freezeWeekEffective,
    streakFreezeUsedOn: freezeDateEffective,
    freezeAvailableThisWeek,
    freezeUsedOn: freezeDateEffective,
  };
}
