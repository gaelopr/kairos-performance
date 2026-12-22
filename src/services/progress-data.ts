import { and, asc, desc, eq, gte, inArray, isNull, lt, lte, or, sql } from 'drizzle-orm';
import { db } from '../db/index.ts';
import {
  bodyMeasurements,
  books,
  budgets,
  dailyAffirmations,
  debtAccounts,
  exercises,
  foodItems,
  friendNudges,
  friendships,
  goals,
  habitCompletions,
  habits,
  investmentHoldings,
  investmentPortfolios,
  journalEntries,
  mealPlans,
  milestones,
  netWorthItems,
  nutritionEntries,
  profiles,
  progressEvents,
  readingSessions,
  recipes,
  recurringTransactions,
  savingsGoals,
  sleepEntries,
  studySessions,
  subscriptions,
  tasks,
  transactions,
  userAchievements,
  userPreferences,
  users,
  webauthnCredentials,
  weeklyReviews,
  workSessions,
  workoutPrograms,
  workoutSets,
  workouts,
} from '../db/schema.ts';
import { BADGE_CATALOG, computeBadgeStatuses } from '../lib/achievements/badges.ts';
import { getPlanEntitlements } from '../lib/billing/plans.ts';
import { evaluateUserStreak, getDailyGoalCompletionStatus, isActualMealEntry } from '../lib/retention/streak.ts';
import { dayKeyForUser, shiftIsoDate } from '../lib/utils/day.ts';
import { formatHistoryCursor, parseHistoryCursor } from '../lib/workspace/historyMerge.ts';
import type {
  BootstrapCounts,
  BootstrapHistoricalXpByDomain,
  BootstrapMeta,
  RecurringRuleItem,
  StreakCalendarDayActivity,
} from '../types/domain.ts';
import {
  expireLocalTrialIfNeeded,
  getBillingCapabilities,
  getUserSubscriptionSummary,
  serializeSubscriptionRow,
} from './billing.ts';
import { isAdminEmail } from './affiliates.ts';
import { processDueRecurringTransactions, serializeRecurringRuleRow } from './recurring-scheduler.ts';

export const BOOTSTRAP_WINDOW_DAYS = 30;
const STREAK_LOOKBACK_DAYS = 400;
const HEATMAP_LOOKBACK_DAYS = 145;

function toIsoString(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : String(value);
}

function serializeAchievements(rows: Array<typeof userAchievements.$inferSelect>) {
  return rows.map((r) => ({
    id: r.id,
    badgeKey: r.badgeKey,
    unlockedAt: toIsoString(r.unlockedAt),
  }));
}

function serializeJournalRow(j: typeof journalEntries.$inferSelect) {
  return {
    id: j.id,
    entryDate: j.entryDate,
    promptKey: j.promptKey,
    promptText: j.promptText,
    promptTheme: j.promptTheme,
    content: j.content,
    moodRating: j.moodRating,
    wordCount: j.wordCount,
    createdAt: toIsoString(j.createdAt),
    updatedAt: toIsoString(j.updatedAt),
  };
}

function serializeAffirmationRow(a: typeof dailyAffirmations.$inferSelect) {
  return {
    id: a.id,
    affirmationDate: a.affirmationDate,
    text: a.text,
    createdAt: toIsoString(a.createdAt),
    updatedAt: toIsoString(a.updatedAt),
  };
}

function serializeWeeklyReviewRow(r: typeof weeklyReviews.$inferSelect) {
  return {
    id: r.id,
    weekStartDate: r.weekStartDate,
    wentWell: r.wentWell,
    didNotGoWell: r.didNotGoWell,
    blockers: r.blockers,
    nextWeekChanges: r.nextWeekChanges,
    snapshotJson: r.snapshotJson,
    createdAt: toIsoString(r.createdAt),
  };
}

interface SqlBootstrapStats {
  counts: BootstrapCounts;
  historicalXpByDomain: BootstrapHistoricalXpByDomain;
  hasAnyPrTotal: boolean;
  hydrationGoalDaysTotal: number;
  affirmationsTotal: number;
}

async function fetchBootstrapSqlStats(
  userId: number,
  cutoffIso: string,
  taskCutoffTs: Date
): Promise<SqlBootstrapStats> {
  const taskCutoffIsoTs = taskCutoffTs.toISOString();
  const result = await db.execute(sql`
    SELECT
      (SELECT COUNT(*)::int FROM transactions WHERE user_id = ${userId}) AS tx_total,
      (SELECT COUNT(*)::int FROM transactions WHERE user_id = ${userId} AND occurred_on < ${cutoffIso}) AS tx_hist,

      (SELECT COUNT(*)::int FROM workouts WHERE user_id = ${userId}) AS workouts_total,
      (SELECT COUNT(*)::int FROM workouts WHERE user_id = ${userId} AND performed_on < ${cutoffIso}) AS workouts_hist,
      (SELECT COUNT(*)::int
         FROM workout_sets ws
         INNER JOIN workouts w ON w.id = ws.workout_id
        WHERE ws.user_id = ${userId} AND ws.is_pr = true AND w.performed_on < ${cutoffIso}
      ) AS workout_prs_hist,
      (SELECT EXISTS(SELECT 1 FROM workout_sets WHERE user_id = ${userId} AND is_pr = true)) AS has_any_pr,

      (SELECT COUNT(*)::int FROM nutrition_entries WHERE user_id = ${userId}) AS nutrition_total,
      (SELECT COALESCE(SUM(
        CASE
          WHEN calories <= 0 AND protein_g <= 0 AND carbs_g <= 0 AND fat_g <= 0
               AND water_ml > 0 AND LOWER(TRIM(food_name)) IN ('water', 'agua')
          THEN 5
          ELSE 10
        END
      ), 0)::int FROM nutrition_entries WHERE user_id = ${userId} AND logged_on < ${cutoffIso}) AS nutrition_hist_xp,
      (SELECT COUNT(*)::int FROM (
        SELECT logged_on
        FROM nutrition_entries
        WHERE user_id = ${userId} AND water_ml > 0
        GROUP BY logged_on
        HAVING SUM(water_ml) >= 2500
      ) hydro_days) AS hydration_goal_days_total,

      (SELECT COUNT(*)::int FROM body_measurements WHERE user_id = ${userId}) AS measurements_total,

      (SELECT COUNT(*)::int FROM work_sessions WHERE user_id = ${userId}) AS work_total,
      (SELECT COUNT(*)::int FROM work_sessions WHERE user_id = ${userId} AND session_date < ${cutoffIso}) AS work_hist,

      (SELECT COUNT(*)::int FROM study_sessions WHERE user_id = ${userId}) AS study_total,
      (SELECT COUNT(*)::int FROM study_sessions WHERE user_id = ${userId} AND session_date < ${cutoffIso}) AS study_hist,

      (SELECT COUNT(*)::int FROM reading_sessions WHERE user_id = ${userId}) AS reading_total,
      (SELECT COUNT(*)::int FROM reading_sessions WHERE user_id = ${userId} AND session_date < ${cutoffIso}) AS reading_hist,

      (SELECT COUNT(*)::int FROM sleep_entries WHERE user_id = ${userId}) AS sleep_total,
      (SELECT COUNT(*)::int FROM sleep_entries WHERE user_id = ${userId} AND sleep_date < ${cutoffIso}) AS sleep_hist,

      (SELECT COUNT(*)::int FROM habit_completions WHERE user_id = ${userId}) AS habit_comp_total,
      (SELECT COUNT(*)::int FROM habit_completions WHERE user_id = ${userId} AND completed_on < ${cutoffIso}) AS habit_comp_hist,

      (SELECT COUNT(*)::int FROM journal_entries WHERE user_id = ${userId}) AS journal_total,
      (SELECT COUNT(*)::int FROM journal_entries WHERE user_id = ${userId} AND entry_date < ${cutoffIso}) AS journal_hist,

      (SELECT COUNT(*)::int FROM weekly_reviews WHERE user_id = ${userId}) AS weekly_reviews_total,

      (SELECT COUNT(*)::int FROM tasks WHERE user_id = ${userId} AND completed = true) AS completed_tasks_total,
      (SELECT COUNT(*)::int FROM tasks WHERE user_id = ${userId} AND completed = true AND (completed_at IS NULL OR completed_at < ${taskCutoffIsoTs}::timestamptz)) AS completed_tasks_hist,

      (SELECT COUNT(*)::int FROM daily_affirmations WHERE user_id = ${userId}) AS affirmations_total,
      (SELECT COUNT(*)::int FROM daily_affirmations WHERE user_id = ${userId} AND affirmation_date < ${cutoffIso}) AS affirmations_hist
  `);

  const row = (result.rows[0] ?? {}) as Record<string, unknown>;
  const n = (key: string) => Number(row[key] ?? 0) || 0;
  const affirmationsTotal = n('affirmations_total');
  const affirmationsHistCount = n('affirmations_hist');

  return {
    counts: {
      transactions: n('tx_total'),
      workouts: n('workouts_total'),
      nutritionEntries: n('nutrition_total'),
      bodyMeasurements: n('measurements_total'),
      workSessions: n('work_total'),
      studySessions: n('study_total'),
      readingSessions: n('reading_total'),
      sleepEntries: n('sleep_total'),
      habitCompletions: n('habit_comp_total'),
      journalEntries: n('journal_total'),
      weeklyReviews: n('weekly_reviews_total'),
      completedTasks: n('completed_tasks_total'),
    },
    historicalXpByDomain: {
      economic: n('tx_hist') * 10,
      physical: n('workouts_hist') * 45 + n('workout_prs_hist') * 20 + n('nutrition_hist_xp'),
      mental:
        n('habit_comp_hist') * 15 +
        n('work_hist') * 25 +
        n('study_hist') * 25 +
        n('reading_hist') * 15 +
        n('sleep_hist') * 15 +
        n('journal_hist') * 15,
      tasks: n('completed_tasks_hist') * 20,
      affirmations: affirmationsHistCount * 15,
    },
    hasAnyPrTotal: Boolean(row.has_any_pr),
    hydrationGoalDaysTotal: n('hydration_goal_days_total'),
    affirmationsTotal,
  };
}

async function persistNewlyQualifiedBadges(
  userId: number,
  input: {
    habits: Array<{ id: number }>;
    habitCompletions: Array<{ habitId: number; completedOn: string }>;
    nutritionEntries: Array<{ loggedOn: string; waterMl: number; calories: number; foodName: string }>;
    workouts: Array<{ sets?: Array<{ isPr: boolean }> }>;
    existingRows: Array<typeof userAchievements.$inferSelect>;
    lifetimeOverrides?: {
      habitCompletionsCount: number;
      workoutsCount: number;
      hasAnyPr: boolean;
      hydrationGoalDaysCount: number;
    };
  }
) {
  const existingKeys = new Set(input.existingRows.map((r) => r.badgeKey));
  const serializedExisting = serializeAchievements(input.existingRows);

  // Fast path: all badges already unlocked
  if (existingKeys.size >= BADGE_CATALOG.length) {
    return { achievements: serializedExisting, newlyUnlocked: [] as string[] };
  }

  const statuses = computeBadgeStatuses({
    habits: input.habits,
    habitCompletions: input.habitCompletions,
    nutritionEntries: input.nutritionEntries,
    workouts: input.workouts,
    earnedAchievements: serializedExisting,
  });

  const keysToInsertSet = new Set(
    statuses.filter((s) => s.unlocked && !existingKeys.has(s.definition.key)).map((s) => s.definition.key)
  );

  // Supplement count-based badges from lifetime SQL stats when windowed rows are passed
  if (input.lifetimeOverrides) {
    const ov = input.lifetimeOverrides;
    if (!existingKeys.has('first_habit') && ov.habitCompletionsCount >= 1) keysToInsertSet.add('first_habit');
    if (!existingKeys.has('first_workout') && ov.workoutsCount >= 1) keysToInsertSet.add('first_workout');
    if (!existingKeys.has('workouts_10') && ov.workoutsCount >= 10) keysToInsertSet.add('workouts_10');
    if (!existingKeys.has('first_pr') && ov.hasAnyPr) keysToInsertSet.add('first_pr');
    if (!existingKeys.has('hydration_goal_1') && ov.hydrationGoalDaysCount >= 1) keysToInsertSet.add('hydration_goal_1');
    if (!existingKeys.has('hydration_days_14') && ov.hydrationGoalDaysCount >= 14) keysToInsertSet.add('hydration_days_14');
  }

  const keysToInsert = Array.from(keysToInsertSet);
  if (keysToInsert.length === 0) {
    return { achievements: serializedExisting, newlyUnlocked: [] as string[] };
  }

  await db
    .insert(userAchievements)
    .values(keysToInsert.map((badgeKey) => ({ userId, badgeKey })))
    .onConflictDoNothing();

  for (const key of keysToInsert) {
    await recordProgressEvent(userId, 'physical', 'achievement_unlocked', `Unlocked badge: ${key}`);
  }

  const updatedRows = await db
    .select()
    .from(userAchievements)
    .where(eq(userAchievements.userId, userId))
    .orderBy(desc(userAchievements.unlockedAt));

  return {
    achievements: serializeAchievements(updatedRows),
    newlyUnlocked: keysToInsert,
  };
}

export async function syncUserAchievements(userId: number) {
  const existingRows = await db
    .select()
    .from(userAchievements)
    .where(eq(userAchievements.userId, userId))
    .orderBy(desc(userAchievements.unlockedAt));

  if (existingRows.length >= BADGE_CATALOG.length) {
    return { achievements: serializeAchievements(existingRows), newlyUnlocked: [] as string[] };
  }

  const [habitRows, habitCompletionRows, nutritionRows, workoutRows, prSetRows] = await Promise.all([
    db.select({ id: habits.id }).from(habits).where(eq(habits.userId, userId)),
    db
      .select({ habitId: habitCompletions.habitId, completedOn: habitCompletions.completedOn })
      .from(habitCompletions)
      .where(eq(habitCompletions.userId, userId)),
    db
      .select({
        loggedOn: nutritionEntries.loggedOn,
        waterMl: nutritionEntries.waterMl,
        calories: nutritionEntries.calories,
        foodName: nutritionEntries.foodName,
      })
      .from(nutritionEntries)
      .where(eq(nutritionEntries.userId, userId)),
    db.select({ id: workouts.id }).from(workouts).where(eq(workouts.userId, userId)),
    db
      .select({ workoutId: workoutSets.workoutId, isPr: workoutSets.isPr })
      .from(workoutSets)
      .where(and(eq(workoutSets.userId, userId), eq(workoutSets.isPr, true))),
  ]);

  const prByWorkout = new Map<number, Array<{ isPr: boolean }>>();
  for (const s of prSetRows) {
    const list = prByWorkout.get(s.workoutId) ?? [];
    list.push({ isPr: s.isPr });
    prByWorkout.set(s.workoutId, list);
  }
  const enrichedWorkouts = workoutRows.map((w) => ({
    ...w,
    sets: prByWorkout.get(w.id) ?? [],
  }));

  return persistNewlyQualifiedBadges(userId, {
    habits: habitRows,
    habitCompletions: habitCompletionRows,
    nutritionEntries: nutritionRows,
    workouts: enrichedWorkouts,
    existingRows,
  });
}

async function ensureProfileUserContext(userId: number) {
  const [userRows, profileRows, prefRows, subscriptionRows] = await Promise.all([
    db.select().from(users).where(eq(users.id, userId)).limit(1),
    db.select().from(profiles).where(eq(profiles.userId, userId)).limit(1),
    db.select().from(userPreferences).where(eq(userPreferences.userId, userId)).limit(1),
    db.select().from(subscriptions).where(eq(subscriptions.userId, userId)).limit(1),
  ]);

  const checkedSubscriptionRow = await expireLocalTrialIfNeeded(userId, subscriptionRows[0]);
  let profileRow = profileRows[0];
  if (
    profileRow &&
    checkedSubscriptionRow &&
    checkedSubscriptionRow.status === 'expired' &&
    checkedSubscriptionRow.provider === 'none' &&
    profileRow.planTier === 'pro'
  ) {
    profileRow = { ...profileRow, planTier: 'free' };
  }

  const currentUserRow = userRows[0];
  if (profileRow && !profileRow.username) {
    const baseHandle =
      (profileRow.firstName || currentUserRow?.email.split('@')[0] || 'kairos')
        .toLowerCase()
        .replace(/[^a-z0-9_]/g, '')
        .slice(0, 18) || 'user';
    const generatedUsername = `${baseHandle}_${userId}`;
    const [patched] = await db
      .update(profiles)
      .set({ username: generatedUsername, updatedAt: new Date() })
      .where(eq(profiles.userId, userId))
      .returning();
    if (patched) profileRow = patched;
  }

  return {
    currentUserRow,
    profileRow,
    prefRow: prefRows[0],
    checkedSubscriptionRow,
  };
}

async function evaluateStreakAndCalendar(
  userId: number,
  profileRow: typeof profiles.$inferSelect | undefined,
  todayDate: string,
  windowedData?: {
    cutoffIso: string;
    nutritionRows: Array<typeof nutritionEntries.$inferSelect>;
    workoutRows: Array<typeof workouts.$inferSelect>;
    taskRows: Array<typeof tasks.$inferSelect>;
    habitCompletionRows: Array<typeof habitCompletions.$inferSelect>;
  }
) {
  const streakStartIso = shiftIsoDate(todayDate, -(STREAK_LOOKBACK_DAYS - 1));
  const heatmapStartIso = shiftIsoDate(todayDate, -(HEATMAP_LOOKBACK_DAYS - 1));
  const streakStartTs = new Date(`${shiftIsoDate(streakStartIso, -1)}T00:00:00.000Z`);

  const nutritionDates = new Set<string>();
  const workoutDates = new Set<string>();
  const taskCompletedDates = new Set<string>();
  const habitCountByDate = new Map<string, number>();

  // Populate recent window from in-memory rows if provided, otherwise query compactly from streakStartIso
  const preWindowUpperBound = windowedData ? windowedData.cutoffIso : shiftIsoDate(todayDate, 1);

  if (windowedData) {
    for (const n of windowedData.nutritionRows) {
      if (isActualMealEntry(n)) nutritionDates.add(n.loggedOn);
    }
    for (const w of windowedData.workoutRows) {
      workoutDates.add(w.performedOn);
    }
    for (const t of windowedData.taskRows) {
      if (!t.completed) continue;
      if (t.completedAt instanceof Date) {
        taskCompletedDates.add(dayKeyForUser(profileRow, t.completedAt));
      } else if (t.dueDate) {
        taskCompletedDates.add(t.dueDate);
      } else {
        taskCompletedDates.add(todayDate);
      }
    }
    for (const c of windowedData.habitCompletionRows) {
      habitCountByDate.set(c.completedOn, (habitCountByDate.get(c.completedOn) ?? 0) + 1);
    }
  }

  const preWindowTaskUpperTs = windowedData
    ? new Date(`${shiftIsoDate(windowedData.cutoffIso, -1)}T00:00:00.000Z`)
    : new Date(Date.now() + 86_400_000);

  const [preNutritionRes, preWorkoutRes, preTaskRows, preHabitRes] = await Promise.all([
    db.execute(sql`
      SELECT DISTINCT logged_on AS dt
      FROM nutrition_entries
      WHERE user_id = ${userId}
        AND logged_on >= ${streakStartIso}
        AND logged_on < ${preWindowUpperBound}
        AND NOT (
          calories <= 0 AND protein_g <= 0 AND carbs_g <= 0 AND fat_g <= 0
          AND water_ml > 0 AND LOWER(TRIM(food_name)) IN ('water', 'agua')
        )
    `),
    db.execute(sql`
      SELECT DISTINCT performed_on AS dt
      FROM workouts
      WHERE user_id = ${userId}
        AND performed_on >= ${streakStartIso}
        AND performed_on < ${preWindowUpperBound}
    `),
    db
      .select({ dueDate: tasks.dueDate, completedAt: tasks.completedAt })
      .from(tasks)
      .where(
        and(
          eq(tasks.userId, userId),
          eq(tasks.completed, true),
          or(
            and(gte(tasks.completedAt, streakStartTs), lt(tasks.completedAt, preWindowTaskUpperTs)),
            and(
              isNull(tasks.completedAt),
              gte(tasks.dueDate, streakStartIso),
              lt(tasks.dueDate, preWindowUpperBound)
            )
          )
        )
      ),
    db.execute(sql`
      SELECT completed_on AS dt, COUNT(*)::int AS cnt
      FROM habit_completions
      WHERE user_id = ${userId}
        AND completed_on >= ${heatmapStartIso}
        AND completed_on < ${preWindowUpperBound}
      GROUP BY completed_on
    `),
  ]);

  for (const r of preNutritionRes.rows as Array<{ dt?: string }>) {
    if (r.dt) nutritionDates.add(String(r.dt));
  }
  for (const r of preWorkoutRes.rows as Array<{ dt?: string }>) {
    if (r.dt) workoutDates.add(String(r.dt));
  }
  for (const t of preTaskRows) {
    if (t.completedAt instanceof Date) {
      taskCompletedDates.add(dayKeyForUser(profileRow, t.completedAt));
    } else if (t.dueDate) {
      taskCompletedDates.add(t.dueDate);
    }
  }
  for (const r of preHabitRes.rows as Array<{ dt?: string; cnt?: number }>) {
    if (r.dt) {
      habitCountByDate.set(String(r.dt), Number(r.cnt ?? 0) || 0);
    }
  }

  const candidateDates = new Set<string>([...nutritionDates, ...workoutDates, ...taskCompletedDates]);
  const qualifyingDates = new Set<string>();
  for (const dt of candidateDates) {
    const status = getDailyGoalCompletionStatus({
      hasNutritionLog: nutritionDates.has(dt),
      hasWorkoutLog: workoutDates.has(dt),
      hasCompletedTask: taskCompletedDates.has(dt),
    });
    if (status.qualifiesForStreak) {
      qualifyingDates.add(dt);
    }
  }

  const todayQualification = getDailyGoalCompletionStatus({
    hasNutritionLog: nutritionDates.has(todayDate),
    hasWorkoutLog: workoutDates.has(todayDate),
    hasCompletedTask: taskCompletedDates.has(todayDate),
  });

  const evaluatedStreak = evaluateUserStreak(
    {
      currentStreak: profileRow?.currentStreak ?? 0,
      longestStreak: profileRow?.longestStreak ?? 0,
      lastActiveDate: profileRow?.lastActiveDate ?? null,
      streakFreezeWeek: profileRow?.streakFreezeWeek ?? null,
      streakFreezeUsedOn: profileRow?.streakFreezeUsedOn ?? null,
    },
    qualifyingDates,
    todayDate
  );

  let nextProfileRow = profileRow;
  if (
    profileRow &&
    (profileRow.currentStreak !== evaluatedStreak.currentStreak ||
      profileRow.longestStreak !== evaluatedStreak.longestStreak ||
      profileRow.lastActiveDate !== evaluatedStreak.lastActiveDate ||
      profileRow.streakFreezeWeek !== evaluatedStreak.streakFreezeWeek ||
      profileRow.streakFreezeUsedOn !== evaluatedStreak.streakFreezeUsedOn)
  ) {
    const [updatedProfile] = await db
      .update(profiles)
      .set({
        currentStreak: evaluatedStreak.currentStreak,
        longestStreak: evaluatedStreak.longestStreak,
        lastActiveDate: evaluatedStreak.lastActiveDate,
        streakFreezeWeek: evaluatedStreak.streakFreezeWeek,
        streakFreezeUsedOn: evaluatedStreak.streakFreezeUsedOn,
        updatedAt: new Date(),
      })
      .where(eq(profiles.userId, userId))
      .returning();
    if (updatedProfile) nextProfileRow = updatedProfile;
  }

  const allHeatmapDates = new Set<string>([
    ...nutritionDates,
    ...workoutDates,
    ...taskCompletedDates,
    ...habitCountByDate.keys(),
  ]);
  const calendarActivity: StreakCalendarDayActivity[] = Array.from(allHeatmapDates)
    .filter((d) => d >= heatmapStartIso && d <= todayDate)
    .sort()
    .map((dt) => ({
      date: dt,
      nutritionDone: nutritionDates.has(dt),
      workoutDone: workoutDates.has(dt),
      tasksDone: taskCompletedDates.has(dt),
      habitCount: habitCountByDate.get(dt) ?? 0,
    }));

  return {
    profileRow: nextProfileRow,
    streakSummary: {
      currentStreak: evaluatedStreak.currentStreak,
      longestStreak: evaluatedStreak.longestStreak,
      lastActiveDate: evaluatedStreak.lastActiveDate,
      todayNutritionDone: todayQualification.todayNutritionDone,
      todayWorkoutDone: todayQualification.todayWorkoutDone,
      todayTasksDone: todayQualification.todayTasksDone,
      todayGoalsCompleted: todayQualification.todayGoalsCompleted,
      freezeAvailableThisWeek: evaluatedStreak.freezeAvailableThisWeek,
      freezeUsedOn: evaluatedStreak.freezeUsedOn,
      calendarActivity,
    },
  };
}

async function fetchSocialBoardAndNudges(userId: number) {
  const [friendshipRows, nudgeRows] = await Promise.all([
    db.select().from(friendships).where(eq(friendships.userId, userId)),
    db
      .select()
      .from(friendNudges)
      .where(and(eq(friendNudges.toUserId, userId), eq(friendNudges.acknowledged, false)))
      .orderBy(desc(friendNudges.createdAt))
      .limit(10),
  ]);

  const friendUserIds = friendshipRows.map((f) => f.friendUserId);
  const nudgeSenderIds = nudgeRows.map((n) => n.fromUserId);
  const relatedIds = Array.from(new Set([userId, ...friendUserIds, ...nudgeSenderIds]));

  const [relatedUsers, relatedProfiles] =
    relatedIds.length > 0
      ? await Promise.all([
          db
            .select({ id: users.id, displayName: users.displayName })
            .from(users)
            .where(inArray(users.id, relatedIds)),
          db
            .select({
              userId: profiles.userId,
              username: profiles.username,
              firstName: profiles.firstName,
              lastName: profiles.lastName,
              fullName: profiles.fullName,
              currentStreak: profiles.currentStreak,
              longestStreak: profiles.longestStreak,
              lastActiveDate: profiles.lastActiveDate,
            })
            .from(profiles)
            .where(inArray(profiles.userId, relatedIds)),
        ])
      : [[], []];

  const userById = new Map(relatedUsers.map((u) => [u.id, u]));
  const profileById = new Map(relatedProfiles.map((p) => [p.userId, p]));

  const leaderboardIds = Array.from(new Set([userId, ...friendUserIds]));
  const friendsLeaderboard = leaderboardIds
    .map((uid) => {
      const p = profileById.get(uid);
      const u = userById.get(uid);
      const displayName =
        (p?.fullName || [p?.firstName, p?.lastName].filter(Boolean).join(' ') || u?.displayName || '').trim() ||
        (p?.username ?? `User ${uid}`);
      return {
        userId: uid,
        username: p?.username || `user_${uid}`,
        displayName,
        currentStreak: p?.currentStreak ?? 0,
        longestStreak: p?.longestStreak ?? 0,
        lastActiveDate: p?.lastActiveDate ?? null,
        isCurrentUser: uid === userId,
      };
    })
    .sort(
      (a, b) =>
        b.currentStreak - a.currentStreak ||
        b.longestStreak - a.longestStreak ||
        a.displayName.localeCompare(b.displayName)
    );

  const incomingNudges = nudgeRows.map((n) => {
    const p = profileById.get(n.fromUserId);
    const u = userById.get(n.fromUserId);
    const fromName =
      (p?.fullName || [p?.firstName, p?.lastName].filter(Boolean).join(' ') || u?.displayName || '').trim() ||
      (p?.username ?? 'Friend');
    return {
      id: n.id,
      fromUserId: n.fromUserId,
      fromName,
      fromUsername: p?.username || `user_${n.fromUserId}`,
      message: n.message,
      createdAt: toIsoString(n.createdAt),
    };
  });

  return { friendsLeaderboard, incomingNudges };
}

export async function getBootstrapData(
  userId: number,
  options?: { emailVerified?: boolean }
) {
  try {
    const { currentUserRow, profileRow: initialProfileRow, prefRow, checkedSubscriptionRow } =
      await ensureProfileUserContext(userId);

    const todayDate = dayKeyForUser(initialProfileRow);
    const cutoffIso = shiftIsoDate(todayDate, -(BOOTSTRAP_WINDOW_DAYS - 1));
    const taskCutoffTs = new Date(`${shiftIsoDate(cutoffIso, -1)}T00:00:00.000Z`);

    let recurringRuleRows: RecurringRuleItem[] = [];
    try {
      const scheduled = await processDueRecurringTransactions(userId, todayDate);
      recurringRuleRows = scheduled.rules;
    } catch (recurringErr) {
      console.error('Recurring transaction processing failed during bootstrap:', recurringErr);
    }

    const [
      goalRows,
      milestoneRows,
      taskRows,
      netWorthRows,
      debtAccountRows,
      txRows,
      budgetRows,
      savingsRows,
      holdingRows,
      programRows,
      workoutRows,
      exerciseRows,
      nutritionRows,
      customFoodRows,
      recipeRows,
      mealPlanRows,
      measurementRows,
      workRows,
      studyRows,
      bookRows,
      readingRows,
      sleepRows,
      habitRows,
      habitCompletionRows,
      achievementRows,
      reviewRows,
      journalRows,
      affirmationRows,
      socialData,
      webauthnRows,
    ] = await Promise.all([
      db.select().from(goals).where(eq(goals.userId, userId)).orderBy(desc(goals.createdAt)),
      db.select().from(milestones).where(eq(milestones.userId, userId)).orderBy(milestones.id),
      db
        .select()
        .from(tasks)
        .where(
          and(
            eq(tasks.userId, userId),
            or(eq(tasks.completed, false), gte(tasks.completedAt, taskCutoffTs))
          )
        )
        .orderBy(tasks.completed, desc(tasks.createdAt)),
      db.select().from(netWorthItems).where(eq(netWorthItems.userId, userId)).orderBy(desc(netWorthItems.updatedAt)),
      db
        .select()
        .from(debtAccounts)
        .where(eq(debtAccounts.userId, userId))
        .orderBy(desc(debtAccounts.active), desc(debtAccounts.aprBps), asc(debtAccounts.id)),
      db
        .select()
        .from(transactions)
        .where(and(eq(transactions.userId, userId), gte(transactions.occurredOn, cutoffIso)))
        .orderBy(desc(transactions.occurredOn), desc(transactions.id)),
      db.select().from(budgets).where(eq(budgets.userId, userId)).orderBy(desc(budgets.monthKey)),
      db.select().from(savingsGoals).where(eq(savingsGoals.userId, userId)).orderBy(desc(savingsGoals.createdAt)),
      db.select().from(investmentHoldings).where(eq(investmentHoldings.userId, userId)).orderBy(desc(investmentHoldings.updatedAt)),
      db.select().from(workoutPrograms).where(eq(workoutPrograms.userId, userId)).orderBy(desc(workoutPrograms.createdAt)),
      db
        .select()
        .from(workouts)
        .where(and(eq(workouts.userId, userId), gte(workouts.performedOn, cutoffIso)))
        .orderBy(desc(workouts.performedOn), desc(workouts.id)),
      db
        .select()
        .from(exercises)
        .where(or(eq(exercises.userId, userId), isNull(exercises.userId)))
        .orderBy(exercises.muscleGroup, exercises.name),
      db
        .select()
        .from(nutritionEntries)
        .where(and(eq(nutritionEntries.userId, userId), gte(nutritionEntries.loggedOn, cutoffIso)))
        .orderBy(desc(nutritionEntries.loggedOn), desc(nutritionEntries.id)),
      db
        .select()
        .from(foodItems)
        .where(eq(foodItems.userId, userId))
        .orderBy(desc(foodItems.isFavorite), desc(foodItems.createdAt)),
      db
        .select()
        .from(recipes)
        .where(eq(recipes.userId, userId))
        .orderBy(desc(recipes.isFavorite), desc(recipes.createdAt)),
      db.select().from(mealPlans).where(eq(mealPlans.userId, userId)).orderBy(mealPlans.id),
      db
        .select()
        .from(bodyMeasurements)
        .where(and(eq(bodyMeasurements.userId, userId), gte(bodyMeasurements.measuredOn, cutoffIso)))
        .orderBy(desc(bodyMeasurements.measuredOn), desc(bodyMeasurements.id)),
      db
        .select()
        .from(workSessions)
        .where(and(eq(workSessions.userId, userId), gte(workSessions.sessionDate, cutoffIso)))
        .orderBy(desc(workSessions.sessionDate), desc(workSessions.id)),
      db
        .select()
        .from(studySessions)
        .where(and(eq(studySessions.userId, userId), gte(studySessions.sessionDate, cutoffIso)))
        .orderBy(desc(studySessions.sessionDate), desc(studySessions.id)),
      db.select().from(books).where(eq(books.userId, userId)).orderBy(desc(books.createdAt)),
      db
        .select()
        .from(readingSessions)
        .where(and(eq(readingSessions.userId, userId), gte(readingSessions.sessionDate, cutoffIso)))
        .orderBy(desc(readingSessions.sessionDate), desc(readingSessions.id)),
      db
        .select()
        .from(sleepEntries)
        .where(and(eq(sleepEntries.userId, userId), gte(sleepEntries.sleepDate, cutoffIso)))
        .orderBy(desc(sleepEntries.sleepDate), desc(sleepEntries.id)),
      db.select().from(habits).where(eq(habits.userId, userId)).orderBy(habits.id),
      db
        .select()
        .from(habitCompletions)
        .where(and(eq(habitCompletions.userId, userId), gte(habitCompletions.completedOn, cutoffIso)))
        .orderBy(desc(habitCompletions.completedOn), desc(habitCompletions.id)),
      db
        .select()
        .from(userAchievements)
        .where(eq(userAchievements.userId, userId))
        .orderBy(desc(userAchievements.unlockedAt)),
      db
        .select()
        .from(weeklyReviews)
        .where(eq(weeklyReviews.userId, userId))
        .orderBy(desc(weeklyReviews.weekStartDate))
        .limit(12),
      db
        .select()
        .from(journalEntries)
        .where(and(eq(journalEntries.userId, userId), gte(journalEntries.entryDate, cutoffIso)))
        .orderBy(desc(journalEntries.entryDate), desc(journalEntries.updatedAt)),
      db
        .select()
        .from(dailyAffirmations)
        .where(and(eq(dailyAffirmations.userId, userId), gte(dailyAffirmations.affirmationDate, cutoffIso)))
        .orderBy(desc(dailyAffirmations.affirmationDate), desc(dailyAffirmations.updatedAt)),
      fetchSocialBoardAndNudges(userId),
      db
        .select({
          id: webauthnCredentials.id,
          credentialId: webauthnCredentials.credentialId,
          deviceLabel: webauthnCredentials.deviceLabel,
          lastUsedAt: webauthnCredentials.lastUsedAt,
          createdAt: webauthnCredentials.createdAt,
        })
        .from(webauthnCredentials)
        .where(eq(webauthnCredentials.userId, userId))
        .orderBy(desc(webauthnCredentials.createdAt)),
    ]);

    const workoutIds = workoutRows.map((w) => w.id);
    const [setRows, sqlStats, streakState] = await Promise.all([
      workoutIds.length > 0
        ? db
            .select()
            .from(workoutSets)
            .where(and(eq(workoutSets.userId, userId), inArray(workoutSets.workoutId, workoutIds)))
            .orderBy(workoutSets.setNumber)
        : Promise.resolve([] as Array<typeof workoutSets.$inferSelect>),
      fetchBootstrapSqlStats(userId, cutoffIso, taskCutoffTs),
      evaluateStreakAndCalendar(userId, initialProfileRow, todayDate, {
        cutoffIso,
        nutritionRows,
        workoutRows,
        taskRows,
        habitCompletionRows,
      }),
    ]);

    const setsByWorkout = new Map<number, typeof setRows>();
    for (const s of setRows) {
      const list = setsByWorkout.get(s.workoutId) ?? [];
      list.push(s);
      setsByWorkout.set(s.workoutId, list);
    }
    const enrichedWorkouts = workoutRows.map((w) => ({
      ...w,
      sets: setsByWorkout.get(w.id) ?? [],
    }));

    const { achievements } = await persistNewlyQualifiedBadges(userId, {
      habits: habitRows,
      habitCompletions: habitCompletionRows,
      nutritionEntries: nutritionRows,
      workouts: enrichedWorkouts,
      existingRows: achievementRows,
      lifetimeOverrides: {
        habitCompletionsCount: sqlStats.counts.habitCompletions,
        workoutsCount: sqlStats.counts.workouts,
        hasAnyPr: sqlStats.hasAnyPrTotal,
        hydrationGoalDaysCount: sqlStats.hydrationGoalDaysTotal,
      },
    });

    const bootstrapMeta: BootstrapMeta = {
      windowDays: BOOTSTRAP_WINDOW_DAYS,
      cutoffIso,
      counts: sqlStats.counts,
      historicalXpByDomain: sqlStats.historicalXpByDomain,
      loadedDomains: {
        economic: sqlStats.counts.transactions <= txRows.length,
        physical:
          sqlStats.counts.workouts <= workoutRows.length &&
          sqlStats.counts.nutritionEntries <= nutritionRows.length &&
          sqlStats.counts.bodyMeasurements <= measurementRows.length,
        mental:
          sqlStats.counts.workSessions <= workRows.length &&
          sqlStats.counts.studySessions <= studyRows.length &&
          sqlStats.counts.readingSessions <= readingRows.length &&
          sqlStats.counts.sleepEntries <= sleepRows.length &&
          sqlStats.counts.habitCompletions <= habitCompletionRows.length &&
          sqlStats.counts.journalEntries <= journalRows.length &&
          sqlStats.counts.completedTasks <= taskRows.filter((t) => t.completed).length &&
          sqlStats.affirmationsTotal <= affirmationRows.length,
        reviews: sqlStats.counts.weeklyReviews <= reviewRows.length,
      },
    };

    return {
      user: currentUserRow,
      profile: streakState.profileRow,
      preferences: prefRow,
      goals: goalRows,
      milestones: milestoneRows,
      tasks: taskRows,
      netWorthItems: netWorthRows,
      debtAccounts: debtAccountRows,
      transactions: txRows,
      recurringRules: recurringRuleRows,
      budgets: budgetRows,
      savingsGoals: savingsRows,
      holdings: holdingRows,
      workoutPrograms: programRows,
      workouts: enrichedWorkouts,
      exercises: exerciseRows,
      nutritionEntries: nutritionRows,
      customFoods: customFoodRows,
      recipes: recipeRows,
      mealPlans: mealPlanRows,
      bodyMeasurements: measurementRows,
      workSessions: workRows,
      studySessions: studyRows,
      books: bookRows,
      readingSessions: readingRows,
      sleepEntries: sleepRows,
      habits: habitRows,
      habitCompletions: habitCompletionRows,
      achievements,
      weeklyReviews: reviewRows.map(serializeWeeklyReviewRow),
      journalEntries: journalRows.map(serializeJournalRow),
      dailyAffirmations: affirmationRows.map(serializeAffirmationRow),
      streakSummary: streakState.streakSummary,
      friendsLeaderboard: socialData.friendsLeaderboard,
      incomingNudges: socialData.incomingNudges,
      subscription: serializeSubscriptionRow(checkedSubscriptionRow),
      billingCapabilities: getBillingCapabilities(),
      webauthnCredentials: webauthnRows.map((c) => ({
        id: c.id,
        credentialId: c.credentialId,
        deviceLabel: c.deviceLabel,
        lastUsedAt: c.lastUsedAt instanceof Date ? c.lastUsedAt.toISOString() : null,
        createdAt: c.createdAt instanceof Date ? c.createdAt.toISOString() : new Date().toISOString(),
      })),
      isAdmin: isAdminEmail(currentUserRow?.email, options?.emailVerified),
      bootstrapMeta,
    };
  } catch (error) {
    console.error('Bootstrap data query failed:', error);
    throw new Error('Unable to load user workspace data.', { cause: error });
  }
}

export async function getWorkspaceSummaryData(userId: number) {
  const { profileRow: initialProfileRow, prefRow, checkedSubscriptionRow } =
    await ensureProfileUserContext(userId);
  const todayDate = dayKeyForUser(initialProfileRow);
  const cutoffIso = shiftIsoDate(todayDate, -(BOOTSTRAP_WINDOW_DAYS - 1));
  const taskCutoffTs = new Date(`${shiftIsoDate(cutoffIso, -1)}T00:00:00.000Z`);

  const [streakState, achievementRows, socialData, sqlStats] = await Promise.all([
    evaluateStreakAndCalendar(userId, initialProfileRow, todayDate),
    db
      .select()
      .from(userAchievements)
      .where(eq(userAchievements.userId, userId))
      .orderBy(desc(userAchievements.unlockedAt)),
    fetchSocialBoardAndNudges(userId),
    fetchBootstrapSqlStats(userId, cutoffIso, taskCutoffTs),
  ]);

  return {
    profile: streakState.profileRow,
    preferences: prefRow,
    streakSummary: streakState.streakSummary,
    achievements: serializeAchievements(achievementRows),
    friendsLeaderboard: socialData.friendsLeaderboard,
    incomingNudges: socialData.incomingNudges,
    subscription: serializeSubscriptionRow(checkedSubscriptionRow),
    billingCapabilities: getBillingCapabilities(),
    bootstrapMeta: {
      windowDays: BOOTSTRAP_WINDOW_DAYS,
      cutoffIso,
      counts: sqlStats.counts,
      historicalXpByDomain: sqlStats.historicalXpByDomain,
      loadedDomains: {
        economic: false,
        physical: false,
        mental: false,
        reviews: false,
      },
    },
  };
}

export async function getSettingsPatchData(
  userId: number,
  options?: { includeStreakSummary?: boolean }
) {
  const [profileRows, prefRows] = await Promise.all([
    db.select().from(profiles).where(eq(profiles.userId, userId)).limit(1),
    db.select().from(userPreferences).where(eq(userPreferences.userId, userId)).limit(1),
  ]);
  const profileRow = profileRows[0];
  if (options?.includeStreakSummary && profileRow) {
    const todayDate = dayKeyForUser(profileRow);
    const streakState = await evaluateStreakAndCalendar(userId, profileRow, todayDate);
    return {
      profile: streakState.profileRow,
      preferences: prefRows[0],
      streakSummary: streakState.streakSummary,
    };
  }
  return {
    profile: profileRow,
    preferences: prefRows[0],
  };
}

export async function getBillingPatchData(userId: number) {
  const checkedSubscriptionRow = await getUserSubscriptionSummary(userId);
  const [profileRows] = await Promise.all([
    db.select().from(profiles).where(eq(profiles.userId, userId)).limit(1),
  ]);
  return {
    profile: profileRows[0],
    subscription: checkedSubscriptionRow,
    billingCapabilities: getBillingCapabilities(),
  };
}

export async function getSocialPatchData(userId: number) {
  return fetchSocialBoardAndNudges(userId);
}

export async function getAssistantCheckInWorkspacePatch(userId: number) {
  const { profileRow: initialProfileRow } = await ensureProfileUserContext(userId);
  const todayDate = dayKeyForUser(initialProfileRow);
  const cutoffIso = shiftIsoDate(todayDate, -(BOOTSTRAP_WINDOW_DAYS - 1));
  const taskCutoffTs = new Date(`${shiftIsoDate(cutoffIso, -1)}T00:00:00.000Z`);

  const [txRows, workoutRows, nutritionRows, taskRows, achievementRows] = await Promise.all([
    db
      .select()
      .from(transactions)
      .where(and(eq(transactions.userId, userId), gte(transactions.occurredOn, cutoffIso)))
      .orderBy(desc(transactions.occurredOn), desc(transactions.id)),
    db
      .select()
      .from(workouts)
      .where(and(eq(workouts.userId, userId), gte(workouts.performedOn, cutoffIso)))
      .orderBy(desc(workouts.performedOn), desc(workouts.id)),
    db
      .select()
      .from(nutritionEntries)
      .where(and(eq(nutritionEntries.userId, userId), gte(nutritionEntries.loggedOn, cutoffIso)))
      .orderBy(desc(nutritionEntries.loggedOn), desc(nutritionEntries.id)),
    db
      .select()
      .from(tasks)
      .where(
        and(
          eq(tasks.userId, userId),
          or(eq(tasks.completed, false), gte(tasks.completedAt, taskCutoffTs))
        )
      )
      .orderBy(tasks.completed, desc(tasks.createdAt)),
    db
      .select()
      .from(userAchievements)
      .where(eq(userAchievements.userId, userId))
      .orderBy(desc(userAchievements.unlockedAt)),
  ]);

  const workoutIds = workoutRows.map((w) => w.id);
  const [setRows, streakState, sqlStats] = await Promise.all([
    workoutIds.length > 0
      ? db
          .select()
          .from(workoutSets)
          .where(and(eq(workoutSets.userId, userId), inArray(workoutSets.workoutId, workoutIds)))
          .orderBy(workoutSets.setNumber)
      : Promise.resolve([] as Array<typeof workoutSets.$inferSelect>),
    evaluateStreakAndCalendar(userId, initialProfileRow, todayDate),
    fetchBootstrapSqlStats(userId, cutoffIso, taskCutoffTs),
  ]);

  const setsByWorkout = new Map<number, typeof setRows>();
  for (const s of setRows) {
    const list = setsByWorkout.get(s.workoutId) ?? [];
    list.push(s);
    setsByWorkout.set(s.workoutId, list);
  }

  return {
    profile: streakState.profileRow,
    transactions: txRows,
    workouts: workoutRows.map((w) => ({ ...w, sets: setsByWorkout.get(w.id) ?? [] })),
    nutritionEntries: nutritionRows,
    tasks: taskRows,
    achievements: serializeAchievements(achievementRows),
    streakSummary: streakState.streakSummary,
    counts: sqlStats.counts,
    historicalXpByDomain: sqlStats.historicalXpByDomain,
  };
}

export async function getFullAccountExportData(userId: number) {
  const { currentUserRow, profileRow, prefRow, checkedSubscriptionRow } =
    await ensureProfileUserContext(userId);
  const todayDate = dayKeyForUser(profileRow);

  const [
    goalRows,
    milestoneRows,
    taskRows,
    netWorthRows,
    txRows,
    budgetRows,
    savingsRows,
    holdingRows,
    programRows,
    workoutRows,
    setRows,
    exerciseRows,
    nutritionRows,
    customFoodRows,
    recipeRows,
    mealPlanRows,
    measurementRows,
    workRows,
    studyRows,
    bookRows,
    readingRows,
    sleepRows,
    habitRows,
    habitCompletionRows,
    achievementRows,
    reviewRows,
    journalRows,
    affirmationRows,
    recurringRuleRows,
    debtAccountRows,
    socialData,
  ] = await Promise.all([
    db.select().from(goals).where(eq(goals.userId, userId)).orderBy(desc(goals.createdAt)),
    db.select().from(milestones).where(eq(milestones.userId, userId)).orderBy(milestones.id),
    db.select().from(tasks).where(eq(tasks.userId, userId)).orderBy(tasks.completed, desc(tasks.createdAt)),
    db.select().from(netWorthItems).where(eq(netWorthItems.userId, userId)).orderBy(desc(netWorthItems.updatedAt)),
    db.select().from(transactions).where(eq(transactions.userId, userId)).orderBy(desc(transactions.occurredOn), desc(transactions.id)),
    db.select().from(budgets).where(eq(budgets.userId, userId)).orderBy(desc(budgets.monthKey)),
    db.select().from(savingsGoals).where(eq(savingsGoals.userId, userId)).orderBy(desc(savingsGoals.createdAt)),
    db.select().from(investmentHoldings).where(eq(investmentHoldings.userId, userId)).orderBy(desc(investmentHoldings.updatedAt)),
    db.select().from(workoutPrograms).where(eq(workoutPrograms.userId, userId)).orderBy(desc(workoutPrograms.createdAt)),
    db.select().from(workouts).where(eq(workouts.userId, userId)).orderBy(desc(workouts.performedOn), desc(workouts.id)),
    db.select().from(workoutSets).where(eq(workoutSets.userId, userId)).orderBy(workoutSets.setNumber),
    db.select().from(exercises).where(or(eq(exercises.userId, userId), isNull(exercises.userId))).orderBy(exercises.muscleGroup, exercises.name),
    db.select().from(nutritionEntries).where(eq(nutritionEntries.userId, userId)).orderBy(desc(nutritionEntries.loggedOn), desc(nutritionEntries.id)),
    db.select().from(foodItems).where(eq(foodItems.userId, userId)).orderBy(desc(foodItems.isFavorite), desc(foodItems.createdAt)),
    db.select().from(recipes).where(eq(recipes.userId, userId)).orderBy(desc(recipes.isFavorite), desc(recipes.createdAt)),
    db.select().from(mealPlans).where(eq(mealPlans.userId, userId)).orderBy(mealPlans.id),
    db.select().from(bodyMeasurements).where(eq(bodyMeasurements.userId, userId)).orderBy(desc(bodyMeasurements.measuredOn), desc(bodyMeasurements.id)),
    db.select().from(workSessions).where(eq(workSessions.userId, userId)).orderBy(desc(workSessions.sessionDate), desc(workSessions.id)),
    db.select().from(studySessions).where(eq(studySessions.userId, userId)).orderBy(desc(studySessions.sessionDate), desc(studySessions.id)),
    db.select().from(books).where(eq(books.userId, userId)).orderBy(desc(books.createdAt)),
    db.select().from(readingSessions).where(eq(readingSessions.userId, userId)).orderBy(desc(readingSessions.sessionDate), desc(readingSessions.id)),
    db.select().from(sleepEntries).where(eq(sleepEntries.userId, userId)).orderBy(desc(sleepEntries.sleepDate), desc(sleepEntries.id)),
    db.select().from(habits).where(eq(habits.userId, userId)).orderBy(habits.id),
    db.select().from(habitCompletions).where(eq(habitCompletions.userId, userId)).orderBy(desc(habitCompletions.completedOn)),
    db.select().from(userAchievements).where(eq(userAchievements.userId, userId)).orderBy(desc(userAchievements.unlockedAt)),
    db.select().from(weeklyReviews).where(eq(weeklyReviews.userId, userId)).orderBy(desc(weeklyReviews.weekStartDate)),
    db.select().from(journalEntries).where(eq(journalEntries.userId, userId)).orderBy(desc(journalEntries.entryDate), desc(journalEntries.updatedAt)),
    db.select().from(dailyAffirmations).where(eq(dailyAffirmations.userId, userId)).orderBy(desc(dailyAffirmations.affirmationDate), desc(dailyAffirmations.updatedAt)),
    db.select().from(recurringTransactions).where(eq(recurringTransactions.userId, userId)).orderBy(desc(recurringTransactions.active), desc(recurringTransactions.id)),
    db.select().from(debtAccounts).where(eq(debtAccounts.userId, userId)).orderBy(desc(debtAccounts.active), desc(debtAccounts.aprBps), asc(debtAccounts.id)),
    fetchSocialBoardAndNudges(userId),
  ]);

  const setsByWorkout = new Map<number, typeof setRows>();
  for (const s of setRows) {
    const list = setsByWorkout.get(s.workoutId) ?? [];
    list.push(s);
    setsByWorkout.set(s.workoutId, list);
  }

  const streakState = await evaluateStreakAndCalendar(userId, profileRow, todayDate);

  return {
    user: currentUserRow,
    profile: streakState.profileRow,
    preferences: prefRow,
    goals: goalRows,
    milestones: milestoneRows,
    tasks: taskRows,
    netWorthItems: netWorthRows,
    debtAccounts: debtAccountRows,
    transactions: txRows,
    recurringRules: recurringRuleRows.map(serializeRecurringRuleRow),
    budgets: budgetRows,
    savingsGoals: savingsRows,
    holdings: holdingRows,
    workoutPrograms: programRows,
    workouts: workoutRows.map((w) => ({ ...w, sets: setsByWorkout.get(w.id) ?? [] })),
    exercises: exerciseRows,
    nutritionEntries: nutritionRows,
    customFoods: customFoodRows,
    recipes: recipeRows,
    mealPlans: mealPlanRows,
    bodyMeasurements: measurementRows,
    workSessions: workRows,
    studySessions: studyRows,
    books: bookRows,
    readingSessions: readingRows,
    sleepEntries: sleepRows,
    habits: habitRows,
    habitCompletions: habitCompletionRows,
    achievements: serializeAchievements(achievementRows),
    weeklyReviews: reviewRows.map(serializeWeeklyReviewRow),
    journalEntries: journalRows.map(serializeJournalRow),
    dailyAffirmations: affirmationRows.map(serializeAffirmationRow),
    streakSummary: streakState.streakSummary,
    friendsLeaderboard: socialData.friendsLeaderboard,
    incomingNudges: socialData.incomingNudges,
    subscription: serializeSubscriptionRow(checkedSubscriptionRow),
    billingCapabilities: getBillingCapabilities(),
  };
}

export interface HistoryPageParams {
  from?: string;
  to?: string;
  cursor?: string;
  limit: number;
}

function finalizePage<T extends { id: number }>(
  rows: T[],
  limit: number,
  getDate: (item: T) => string
) {
  const hasMore = rows.length > limit;
  const items = hasMore ? rows.slice(0, limit) : rows;
  const last = items[items.length - 1];
  const nextCursor = hasMore && last ? formatHistoryCursor(getDate(last), last.id) : null;
  return { items, nextCursor, hasMore };
}

export async function getPaginatedTransactions(userId: number, params: HistoryPageParams) {
  const parsedCursor = parseHistoryCursor(params.cursor);
  const conditions = [eq(transactions.userId, userId)];
  if (params.from) conditions.push(gte(transactions.occurredOn, params.from));
  if (params.to) conditions.push(lte(transactions.occurredOn, params.to));
  if (parsedCursor) {
    conditions.push(
      or(
        lt(transactions.occurredOn, parsedCursor.date),
        and(eq(transactions.occurredOn, parsedCursor.date), lt(transactions.id, parsedCursor.id))
      )!
    );
  }
  const rows = await db
    .select()
    .from(transactions)
    .where(and(...conditions))
    .orderBy(desc(transactions.occurredOn), desc(transactions.id))
    .limit(params.limit + 1);
  return finalizePage(rows, params.limit, (r) => r.occurredOn);
}

export async function getPaginatedNutritionEntries(userId: number, params: HistoryPageParams) {
  const parsedCursor = parseHistoryCursor(params.cursor);
  const conditions = [eq(nutritionEntries.userId, userId)];
  if (params.from) conditions.push(gte(nutritionEntries.loggedOn, params.from));
  if (params.to) conditions.push(lte(nutritionEntries.loggedOn, params.to));
  if (parsedCursor) {
    conditions.push(
      or(
        lt(nutritionEntries.loggedOn, parsedCursor.date),
        and(eq(nutritionEntries.loggedOn, parsedCursor.date), lt(nutritionEntries.id, parsedCursor.id))
      )!
    );
  }
  const rows = await db
    .select()
    .from(nutritionEntries)
    .where(and(...conditions))
    .orderBy(desc(nutritionEntries.loggedOn), desc(nutritionEntries.id))
    .limit(params.limit + 1);
  return finalizePage(rows, params.limit, (r) => r.loggedOn);
}

export async function getPaginatedWorkouts(userId: number, params: HistoryPageParams) {
  const parsedCursor = parseHistoryCursor(params.cursor);
  const conditions = [eq(workouts.userId, userId)];
  if (params.from) conditions.push(gte(workouts.performedOn, params.from));
  if (params.to) conditions.push(lte(workouts.performedOn, params.to));
  if (parsedCursor) {
    conditions.push(
      or(
        lt(workouts.performedOn, parsedCursor.date),
        and(eq(workouts.performedOn, parsedCursor.date), lt(workouts.id, parsedCursor.id))
      )!
    );
  }
  const rows = await db
    .select()
    .from(workouts)
    .where(and(...conditions))
    .orderBy(desc(workouts.performedOn), desc(workouts.id))
    .limit(params.limit + 1);

  const page = finalizePage(rows, params.limit, (r) => r.performedOn);
  const workoutIds = page.items.map((w) => w.id);
  const setRows =
    workoutIds.length > 0
      ? await db
          .select()
          .from(workoutSets)
          .where(and(eq(workoutSets.userId, userId), inArray(workoutSets.workoutId, workoutIds)))
          .orderBy(workoutSets.setNumber)
      : [];
  const setsByWorkout = new Map<number, typeof setRows>();
  for (const s of setRows) {
    const list = setsByWorkout.get(s.workoutId) ?? [];
    list.push(s);
    setsByWorkout.set(s.workoutId, list);
  }
  return {
    items: page.items.map((w) => ({ ...w, sets: setsByWorkout.get(w.id) ?? [] })),
    nextCursor: page.nextCursor,
    hasMore: page.hasMore,
  };
}

export async function getPaginatedBodyMeasurements(userId: number, params: HistoryPageParams) {
  const parsedCursor = parseHistoryCursor(params.cursor);
  const conditions = [eq(bodyMeasurements.userId, userId)];
  if (params.from) conditions.push(gte(bodyMeasurements.measuredOn, params.from));
  if (params.to) conditions.push(lte(bodyMeasurements.measuredOn, params.to));
  if (parsedCursor) {
    conditions.push(
      or(
        lt(bodyMeasurements.measuredOn, parsedCursor.date),
        and(eq(bodyMeasurements.measuredOn, parsedCursor.date), lt(bodyMeasurements.id, parsedCursor.id))
      )!
    );
  }
  const rows = await db
    .select()
    .from(bodyMeasurements)
    .where(and(...conditions))
    .orderBy(desc(bodyMeasurements.measuredOn), desc(bodyMeasurements.id))
    .limit(params.limit + 1);
  return finalizePage(rows, params.limit, (r) => r.measuredOn);
}

export async function getPaginatedMentalSessions(
  userId: number,
  params: HistoryPageParams & { kind: 'work' | 'study' | 'reading' | 'sleep' | 'habits' | 'journal' }
) {
  const parsedCursor = parseHistoryCursor(params.cursor);
  if (params.kind === 'work') {
    const conditions = [eq(workSessions.userId, userId)];
    if (params.from) conditions.push(gte(workSessions.sessionDate, params.from));
    if (params.to) conditions.push(lte(workSessions.sessionDate, params.to));
    if (parsedCursor) {
      conditions.push(
        or(
          lt(workSessions.sessionDate, parsedCursor.date),
          and(eq(workSessions.sessionDate, parsedCursor.date), lt(workSessions.id, parsedCursor.id))
        )!
      );
    }
    const rows = await db
      .select()
      .from(workSessions)
      .where(and(...conditions))
      .orderBy(desc(workSessions.sessionDate), desc(workSessions.id))
      .limit(params.limit + 1);
    return finalizePage(rows, params.limit, (r) => r.sessionDate);
  }

  if (params.kind === 'study') {
    const conditions = [eq(studySessions.userId, userId)];
    if (params.from) conditions.push(gte(studySessions.sessionDate, params.from));
    if (params.to) conditions.push(lte(studySessions.sessionDate, params.to));
    if (parsedCursor) {
      conditions.push(
        or(
          lt(studySessions.sessionDate, parsedCursor.date),
          and(eq(studySessions.sessionDate, parsedCursor.date), lt(studySessions.id, parsedCursor.id))
        )!
      );
    }
    const rows = await db
      .select()
      .from(studySessions)
      .where(and(...conditions))
      .orderBy(desc(studySessions.sessionDate), desc(studySessions.id))
      .limit(params.limit + 1);
    return finalizePage(rows, params.limit, (r) => r.sessionDate);
  }

  if (params.kind === 'reading') {
    const conditions = [eq(readingSessions.userId, userId)];
    if (params.from) conditions.push(gte(readingSessions.sessionDate, params.from));
    if (params.to) conditions.push(lte(readingSessions.sessionDate, params.to));
    if (parsedCursor) {
      conditions.push(
        or(
          lt(readingSessions.sessionDate, parsedCursor.date),
          and(eq(readingSessions.sessionDate, parsedCursor.date), lt(readingSessions.id, parsedCursor.id))
        )!
      );
    }
    const rows = await db
      .select()
      .from(readingSessions)
      .where(and(...conditions))
      .orderBy(desc(readingSessions.sessionDate), desc(readingSessions.id))
      .limit(params.limit + 1);
    return finalizePage(rows, params.limit, (r) => r.sessionDate);
  }

  if (params.kind === 'sleep') {
    const conditions = [eq(sleepEntries.userId, userId)];
    if (params.from) conditions.push(gte(sleepEntries.sleepDate, params.from));
    if (params.to) conditions.push(lte(sleepEntries.sleepDate, params.to));
    if (parsedCursor) {
      conditions.push(
        or(
          lt(sleepEntries.sleepDate, parsedCursor.date),
          and(eq(sleepEntries.sleepDate, parsedCursor.date), lt(sleepEntries.id, parsedCursor.id))
        )!
      );
    }
    const rows = await db
      .select()
      .from(sleepEntries)
      .where(and(...conditions))
      .orderBy(desc(sleepEntries.sleepDate), desc(sleepEntries.id))
      .limit(params.limit + 1);
    return finalizePage(rows, params.limit, (r) => r.sleepDate);
  }

  if (params.kind === 'habits') {
    const conditions = [eq(habitCompletions.userId, userId)];
    if (params.from) conditions.push(gte(habitCompletions.completedOn, params.from));
    if (params.to) conditions.push(lte(habitCompletions.completedOn, params.to));
    if (parsedCursor) {
      conditions.push(
        or(
          lt(habitCompletions.completedOn, parsedCursor.date),
          and(eq(habitCompletions.completedOn, parsedCursor.date), lt(habitCompletions.id, parsedCursor.id))
        )!
      );
    }
    const rows = await db
      .select()
      .from(habitCompletions)
      .where(and(...conditions))
      .orderBy(desc(habitCompletions.completedOn), desc(habitCompletions.id))
      .limit(params.limit + 1);
    return finalizePage(rows, params.limit, (r) => r.completedOn);
  }

  const conditions = [eq(journalEntries.userId, userId)];
  if (params.from) conditions.push(gte(journalEntries.entryDate, params.from));
  if (params.to) conditions.push(lte(journalEntries.entryDate, params.to));
  if (parsedCursor) {
    conditions.push(
      or(
        lt(journalEntries.entryDate, parsedCursor.date),
        and(eq(journalEntries.entryDate, parsedCursor.date), lt(journalEntries.id, parsedCursor.id))
      )!
    );
  }
  const rows = await db
    .select()
    .from(journalEntries)
    .where(and(...conditions))
    .orderBy(desc(journalEntries.entryDate), desc(journalEntries.id))
    .limit(params.limit + 1);
  return finalizePage(rows.map(serializeJournalRow), params.limit, (r) => r.entryDate);
}

export async function getScopedWorkspaceHistory(
  userId: number,
  query: {
    domain: 'economic' | 'physical' | 'mental' | 'reviews';
    from?: string;
    to?: string;
    limit: number;
  }
) {
  const baseParams: HistoryPageParams = {
    from: query.from,
    to: query.to,
    limit: query.limit,
  };
  const isFullRange = !query.from;

  if (query.domain === 'economic') {
    const txPage = await getPaginatedTransactions(userId, baseParams);
    return {
      domain: 'economic' as const,
      isFullRange: isFullRange && !txPage.hasMore,
      transactions: txPage.items,
    };
  }

  if (query.domain === 'physical') {
    const [workoutsPage, nutritionPage, measurementsPage] = await Promise.all([
      getPaginatedWorkouts(userId, baseParams),
      getPaginatedNutritionEntries(userId, baseParams),
      getPaginatedBodyMeasurements(userId, baseParams),
    ]);
    return {
      domain: 'physical' as const,
      isFullRange:
        isFullRange && !workoutsPage.hasMore && !nutritionPage.hasMore && !measurementsPage.hasMore,
      workouts: workoutsPage.items,
      nutritionEntries: nutritionPage.items,
      bodyMeasurements: measurementsPage.items,
    };
  }

  if (query.domain === 'mental') {
    const [workPage, studyPage, readingPage, sleepPage, habitPage, journalPage, affirmationRows] =
      await Promise.all([
        getPaginatedMentalSessions(userId, { ...baseParams, kind: 'work' }),
        getPaginatedMentalSessions(userId, { ...baseParams, kind: 'study' }),
        getPaginatedMentalSessions(userId, { ...baseParams, kind: 'reading' }),
        getPaginatedMentalSessions(userId, { ...baseParams, kind: 'sleep' }),
        getPaginatedMentalSessions(userId, { ...baseParams, kind: 'habits' }),
        getPaginatedMentalSessions(userId, { ...baseParams, kind: 'journal' }),
        isFullRange
          ? db
              .select()
              .from(dailyAffirmations)
              .where(eq(dailyAffirmations.userId, userId))
              .orderBy(desc(dailyAffirmations.affirmationDate), desc(dailyAffirmations.updatedAt))
              .limit(query.limit)
          : Promise.resolve([] as Array<typeof dailyAffirmations.$inferSelect>),
      ]);
    return {
      domain: 'mental' as const,
      isFullRange:
        isFullRange &&
        !workPage.hasMore &&
        !studyPage.hasMore &&
        !readingPage.hasMore &&
        !sleepPage.hasMore &&
        !habitPage.hasMore &&
        !journalPage.hasMore,
      workSessions: workPage.items,
      studySessions: studyPage.items,
      readingSessions: readingPage.items,
      sleepEntries: sleepPage.items,
      habitCompletions: habitPage.items,
      journalEntries: journalPage.items,
      ...(affirmationRows.length > 0
        ? { dailyAffirmations: affirmationRows.map(serializeAffirmationRow) }
        : {}),
    };
  }

  // 'reviews' hydrates economic + physical + mental + weeklyReviews for historical reports/trends
  const [
    txPage,
    workoutsPage,
    nutritionPage,
    measurementsPage,
    workPage,
    studyPage,
    readingPage,
    sleepPage,
    habitPage,
    journalPage,
    affirmationRows,
    reviewRows,
  ] = await Promise.all([
    getPaginatedTransactions(userId, baseParams),
    getPaginatedWorkouts(userId, baseParams),
    getPaginatedNutritionEntries(userId, baseParams),
    getPaginatedBodyMeasurements(userId, baseParams),
    getPaginatedMentalSessions(userId, { ...baseParams, kind: 'work' }),
    getPaginatedMentalSessions(userId, { ...baseParams, kind: 'study' }),
    getPaginatedMentalSessions(userId, { ...baseParams, kind: 'reading' }),
    getPaginatedMentalSessions(userId, { ...baseParams, kind: 'sleep' }),
    getPaginatedMentalSessions(userId, { ...baseParams, kind: 'habits' }),
    getPaginatedMentalSessions(userId, { ...baseParams, kind: 'journal' }),
    isFullRange
      ? db
          .select()
          .from(dailyAffirmations)
          .where(eq(dailyAffirmations.userId, userId))
          .orderBy(desc(dailyAffirmations.affirmationDate), desc(dailyAffirmations.updatedAt))
          .limit(query.limit)
      : Promise.resolve([] as Array<typeof dailyAffirmations.$inferSelect>),
    db
      .select()
      .from(weeklyReviews)
      .where(eq(weeklyReviews.userId, userId))
      .orderBy(desc(weeklyReviews.weekStartDate))
      .limit(query.limit),
  ]);

  return {
    domain: 'reviews' as const,
    isFullRange:
      isFullRange &&
      !txPage.hasMore &&
      !workoutsPage.hasMore &&
      !nutritionPage.hasMore &&
      !measurementsPage.hasMore &&
      !workPage.hasMore &&
      !studyPage.hasMore &&
      !readingPage.hasMore &&
      !sleepPage.hasMore &&
      !habitPage.hasMore &&
      !journalPage.hasMore,
    transactions: txPage.items,
    workouts: workoutsPage.items,
    nutritionEntries: nutritionPage.items,
    bodyMeasurements: measurementsPage.items,
    workSessions: workPage.items,
    studySessions: studyPage.items,
    readingSessions: readingPage.items,
    sleepEntries: sleepPage.items,
    habitCompletions: habitPage.items,
    journalEntries: journalPage.items,
    ...(affirmationRows.length > 0
      ? { dailyAffirmations: affirmationRows.map(serializeAffirmationRow) }
      : {}),
    weeklyReviews: reviewRows.map(serializeWeeklyReviewRow),
  };
}

export async function getDefaultPortfolioId(userId: number): Promise<number> {
  try {
    const existing = await db
      .select()
      .from(investmentPortfolios)
      .where(eq(investmentPortfolios.userId, userId));
    const firstExisting = existing[0];
    if (firstExisting) return firstExisting.id;
    const inserted = await db
      .insert(investmentPortfolios)
      .values({ userId, name: 'Core Portfolio', currency: 'USD' })
      .returning();
    const firstInserted = inserted[0];
    if (!firstInserted) {
      throw new Error('Failed to create default investment portfolio.');
    }
    return firstInserted.id;
  } catch (error) {
    console.error('Portfolio lookup failed:', error);
    throw new Error('Unable to resolve investment portfolio.', { cause: error });
  }
}

export async function recordProgressEvent(
  userId: number,
  pillar: string,
  eventType: string,
  title: string,
  summary = ''
) {
  try {
    await db.insert(progressEvents).values({
      userId,
      pillar,
      eventType,
      title,
      summary,
    });
  } catch (error) {
    console.error('Progress event log failed:', error);
  }
}

export async function getUserEffectiveEntitlements(userId: number) {
  await getUserSubscriptionSummary(userId);
  const [profile] = await db
    .select({ planTier: profiles.planTier })
    .from(profiles)
    .where(eq(profiles.userId, userId))
    .limit(1);
  return getPlanEntitlements(profile?.planTier);
}

export async function verifyGoalLimitForFreePlan(userId: number, pillar: string): Promise<boolean> {
  try {
    const ent = await getUserEffectiveEntitlements(userId);
    if (!Number.isFinite(ent.maxActiveGoalsPerPillar)) return true;
    const activeInPillar = await db
      .select({ id: goals.id })
      .from(goals)
      .where(and(eq(goals.userId, userId), eq(goals.pillar, pillar), eq(goals.status, 'active')));
    return activeInPillar.length < ent.maxActiveGoalsPerPillar;
  } catch (error) {
    console.error('Plan limit check failed:', error);
    throw new Error('Unable to verify plan limits.', { cause: error });
  }
}

export async function verifyAiCoachAccessForUser(userId: number): Promise<boolean> {
  const ent = await getUserEffectiveEntitlements(userId);
  return ent.aiCoachQuickLog;
}

export async function verifyHabitLimitForFreePlan(
  userId: number
): Promise<{ allowed: boolean; limit: number }> {
  const ent = await getUserEffectiveEntitlements(userId);
  if (!Number.isFinite(ent.maxHabitsTotal)) return { allowed: true, limit: ent.maxHabitsTotal };
  const existing = await db
    .select({ id: habits.id })
    .from(habits)
    .where(eq(habits.userId, userId));
  return { allowed: existing.length < ent.maxHabitsTotal, limit: ent.maxHabitsTotal };
}

export async function verifyCustomFoodLimitForFreePlan(
  userId: number
): Promise<{ allowed: boolean; limit: number }> {
  const ent = await getUserEffectiveEntitlements(userId);
  if (!Number.isFinite(ent.maxCustomFoods)) return { allowed: true, limit: ent.maxCustomFoods };
  const existing = await db
    .select({ id: foodItems.id })
    .from(foodItems)
    .where(eq(foodItems.userId, userId));
  return { allowed: existing.length < ent.maxCustomFoods, limit: ent.maxCustomFoods };
}

export async function verifyCustomRecipeLimitForFreePlan(
  userId: number
): Promise<{ allowed: boolean; limit: number }> {
  const ent = await getUserEffectiveEntitlements(userId);
  if (!Number.isFinite(ent.maxCustomRecipes)) return { allowed: true, limit: ent.maxCustomRecipes };
  const existing = await db
    .select({ id: recipes.id })
    .from(recipes)
    .where(eq(recipes.userId, userId));
  return { allowed: existing.length < ent.maxCustomRecipes, limit: ent.maxCustomRecipes };
}
