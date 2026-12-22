import assert from 'node:assert/strict';
import test from 'node:test';
import {
  evaluateUserStreak,
  getDailyGoalCompletionStatus,
  getIsoWeekStart,
  isActualMealEntry,
  shiftIsoDay,
} from '../streak.ts';
import {
  extractInviteUsernameFromInput,
  normalizeReferralCode,
  normalizeUsername,
} from '../referrals.ts';
import { buildStreakHeatmapModel } from '../streakCalendar.ts';

test('getDailyGoalCompletionStatus requires at least 2 of 3 daily goals', () => {
  const zero = getDailyGoalCompletionStatus({
    hasNutritionLog: false,
    hasWorkoutLog: false,
    hasCompletedTask: false,
  });
  assert.equal(zero.todayGoalsCompleted, 0);
  assert.equal(zero.qualifiesForStreak, false);

  const one = getDailyGoalCompletionStatus({
    hasNutritionLog: true,
    hasWorkoutLog: false,
    hasCompletedTask: false,
  });
  assert.equal(one.todayGoalsCompleted, 1);
  assert.equal(one.qualifiesForStreak, false);

  const two = getDailyGoalCompletionStatus({
    hasNutritionLog: true,
    hasWorkoutLog: true,
    hasCompletedTask: false,
  });
  assert.equal(two.todayGoalsCompleted, 2);
  assert.equal(two.qualifiesForStreak, true);

  const three = getDailyGoalCompletionStatus({
    hasNutritionLog: true,
    hasWorkoutLog: true,
    hasCompletedTask: true,
  });
  assert.equal(three.todayGoalsCompleted, 3);
  assert.equal(three.qualifiesForStreak, true);
});

test('evaluateUserStreak increments across consecutive qualifying days and tracks longestStreak', () => {
  const today = '2026-11-26'; // Thursday
  const qualifyingDates = new Set<string>([
    shiftIsoDay(today, -3),
    shiftIsoDay(today, -2),
    shiftIsoDay(today, -1),
    today,
  ]);

  const res = evaluateUserStreak(
    {
      currentStreak: 2,
      longestStreak: 2,
      lastActiveDate: shiftIsoDay(today, -1),
      streakFreezeWeek: null,
      streakFreezeUsedOn: null,
    },
    qualifyingDates,
    today
  );

  assert.equal(res.currentStreak, 4);
  assert.equal(res.longestStreak, 4);
  assert.equal(res.lastActiveDate, today);
  assert.equal(res.freezeAvailableThisWeek, true);
});

test('evaluateUserStreak uses 1 automatic weekly Streak Freeze for a single rest day', () => {
  const today = '2026-11-26'; // Thursday
  const yesterday = shiftIsoDay(today, -1); // Wednesday (rest day)
  const twoDaysAgo = shiftIsoDay(today, -2); // Tuesday
  const threeDaysAgo = shiftIsoDay(today, -3); // Monday

  const qualifyingDates = new Set<string>([threeDaysAgo, twoDaysAgo, today]);

  const res = evaluateUserStreak(
    {
      currentStreak: 2,
      longestStreak: 2,
      lastActiveDate: twoDaysAgo,
      streakFreezeWeek: null,
      streakFreezeUsedOn: null,
    },
    qualifyingDates,
    today
  );

  assert.equal(res.currentStreak, 3);
  assert.equal(res.longestStreak, 3);
  assert.equal(res.freezeAvailableThisWeek, false);
  assert.equal(res.streakFreezeWeek, getIsoWeekStart(today));
  assert.equal(res.freezeUsedOn, yesterday);
});

test('evaluateUserStreak breaks streak if user misses 2 separate rest days in the same week', () => {
  const today = '2026-11-28'; // Saturday
  // Active Mon (Nov 23) and Tue (Nov 24), missed Wed (Nov 25), active Thu (Nov 26), missed Fri (Nov 27), active Sat (Nov 28)
  const qualifyingDates = new Set<string>([
    '2026-11-23',
    '2026-11-24',
    '2026-11-26',
    '2026-11-28',
  ]);

  const res = evaluateUserStreak(
    {
      currentStreak: 3,
      longestStreak: 5,
      lastActiveDate: '2026-11-26',
      streakFreezeWeek: getIsoWeekStart(today),
      streakFreezeUsedOn: '2026-11-25',
    },
    qualifyingDates,
    today
  );

  // One freeze protects Friday (2026-11-27), second gap in same week (2026-11-25) cannot be bridged twice
  assert.equal(res.currentStreak, 2);
  assert.equal(res.longestStreak, 5);
});

test('evaluateUserStreak grants a fresh freeze in a new ISO week', () => {
  const today = '2026-12-02'; // Wednesday of next week
  // Previous week: active Mon 11/23..Sat 11/28 (missed Sun 11/29 -> week 11/23 freeze), active Mon 11/30, missed Tue 12/01 -> week 11/30 freeze, active Wed 12/02
  const qualifyingDates = new Set<string>([
    '2026-11-27',
    '2026-11-28',
    '2026-11-30',
    '2026-12-02',
  ]);

  const res = evaluateUserStreak(
    {
      currentStreak: 3,
      longestStreak: 3,
      lastActiveDate: '2026-11-30',
      streakFreezeWeek: '2026-11-23',
      streakFreezeUsedOn: '2026-11-29',
    },
    qualifyingDates,
    today
  );

  assert.equal(res.currentStreak, 4);
  assert.equal(res.streakFreezeWeek, '2026-11-30');
  assert.equal(res.freezeUsedOn, '2026-12-01');
  assert.equal(res.freezeAvailableThisWeek, false);
});

test('referral and username normalization helpers handle URLs, handles, and codes cleanly', () => {
  assert.equal(normalizeReferralCode('  alex_creator-20! '), 'ALEX_CREATOR-20');
  assert.equal(normalizeUsername(' @Alex.Fit_99 '), 'alex.fit_99');
  assert.equal(
    extractInviteUsernameFromInput('https://app.kairos.dev/?invite=Maria_G'),
    'maria_g'
  );
  assert.equal(extractInviteUsernameFromInput('@CarlosFit'), 'carlosfit');
});

test('isActualMealEntry excludes water-only hydration logs from nutrition streaks', () => {
  assert.equal(
    isActualMealEntry({
      foodName: 'Water',
      calories: 0,
      proteinG: 0,
      carbsG: 0,
      fatG: 0,
      waterMl: 250,
    }),
    false
  );
  assert.equal(
    isActualMealEntry({
      foodName: 'Agua',
      calories: 0,
      proteinG: 0,
      carbsG: 0,
      fatG: 0,
      waterMl: 500,
    }),
    false
  );
  assert.equal(
    isActualMealEntry({
      foodName: 'Eggs & Avocado',
      calories: 340,
      proteinG: 20,
      carbsG: 6,
      fatG: 26,
      waterMl: 0,
    }),
    true
  );
});

test('buildStreakHeatmapModel highlights consecutive days and freeze bridge from streakSummary', () => {
  const today = '2026-12-03';
  const freezeDay = '2026-12-01';

  const model = buildStreakHeatmapModel({
    todayIso: today,
    weeksCount: 12,
    language: 'es',
    streakSummary: {
      currentStreak: 4,
      longestStreak: 9,
      lastActiveDate: today,
      todayNutritionDone: true,
      todayWorkoutDone: true,
      todayTasksDone: false,
      todayGoalsCompleted: 2,
      freezeAvailableThisWeek: false,
      freezeUsedOn: freezeDay,
    },
  });

  const cells = model.weeks.flatMap((w) => w.days);
  const byIso = new Map(cells.map((c) => [c.iso, c]));

  assert.equal(model.consecutiveStreakDays, 4);
  assert.equal(model.longestStreakDays, 9);
  assert.equal(byIso.get(today)?.inCurrentStreak, true);
  assert.equal(byIso.get(today)?.streakDayNumber, 4);
  assert.equal(byIso.get(today)?.nutritionDone, true);
  assert.equal(byIso.get(today)?.workoutDone, true);
  assert.equal(byIso.get(today)?.tasksDone, false);

  // Freeze bridge day is marked frozen and does not break numbering
  assert.equal(byIso.get(freezeDay)?.isFrozen, true);
  assert.equal(byIso.get(freezeDay)?.inCurrentStreak, false);
  assert.equal(byIso.get('2026-12-02')?.streakDayNumber, 3);
  assert.equal(byIso.get('2026-11-30')?.streakDayNumber, 2);
  assert.equal(byIso.get('2026-11-29')?.streakDayNumber, 1);
  assert.equal(byIso.get('2026-11-28')?.inCurrentStreak, false);
});
