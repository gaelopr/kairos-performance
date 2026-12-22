import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  formatHistoryCursor,
  mergeDatedRecords,
  mergeWorkspaceHistoryChunk,
  mergeWorkspacePatch,
  parseHistoryCursor,
} from '../historyMerge.ts';
import { computeXpSummary } from '../../gamification/xpAndQuests.ts';
import { buildStreakHeatmapModel } from '../../retention/streakCalendar.ts';
import type { BootstrapPayload, DailyAffirmationItem, TransactionItem } from '../../../types/domain.ts';

function makeBaseWorkspace(): BootstrapPayload {
  return {
    user: {
      id: 1,
      email: 'test@kairos.app',
      displayName: 'Test User',
      avatarUrl: null,
    },
    profile: {
      id: 1,
      userId: 1,
      username: 'tester',
      firstName: 'Test',
      lastName: 'User',
      fullName: 'Test User',
      age: 30,
      heightCm: 175,
      weightKg: 75,
      referralSource: '',
      referredBy: '',
      promoCode: '',
      currentStreak: 35,
      longestStreak: 35,
      lastActiveDate: '2026-06-15',
      streakFreezeWeek: null,
      streakFreezeUsedOn: null,
      currency: 'USD',
      planTier: 'free',
      onboardingCompleted: true,
      activePillars: ['economic', 'physical', 'mental'],
      timezone: 'America/Mexico_City',
      preferredLanguage: 'es',
    },
    preferences: {
      id: 1,
      userId: 1,
      weightUnit: 'kg',
      heightUnit: 'cm',
      sleepGoalHours: 8,
      weeklyWorkTargetHours: 20,
      weeklyStudyTargetHours: 5,
      yearlyBooksGoal: 12,
      monthlyReadingGoalPages: 300,
      dailyCalorieTarget: 2200,
      dailyProteinTarget: 150,
      dailyCarbsTarget: 220,
      dailyFatTarget: 70,
      weeklyWorkoutTarget: 4,
      fitnessGoal: 'hypertrophy',
      trainingExperience: 'intermediate',
      availableEquipment: 'full_gym',
      dietaryPreferences: '',
      allergies: '',
      mentalFocusMetrics: ['deep_work'],
      accessibilitySettings: {
        theme: 'light',
        fontScale: 'normal',
        highContrast: false,
        reducedMotion: false,
        largeTouchTargets: false,
        dyslexiaFriendly: false,
      },
      gamificationState: {
        soundEnabled: true,
        hapticsEnabled: true,
        bonusXp: 50,
        claimedQuestDates: ['2026-06-15'],
        extraFreezeShields: 0,
      },
    },
    goals: [],
    milestones: [],
    tasks: [
      {
        id: 101,
        goalId: null,
        title: 'Recent completed task',
        pillar: 'mental',
        dueDate: '2026-06-10',
        completed: true,
        priority: 'medium',
        estimatedMinutes: 25,
      },
    ],
    netWorthItems: [],
    transactions: [
      {
        id: 10,
        type: 'expense',
        category: 'Food',
        amountCents: 1500,
        description: 'Lunch',
        occurredOn: '2026-06-12',
        isRecurring: false,
        recurringInterval: null,
      },
    ],
    budgets: [],
    savingsGoals: [],
    holdings: [],
    workoutPrograms: [],
    workouts: [
      {
        id: 20,
        programId: null,
        title: 'Push',
        performedOn: '2026-06-12',
        durationMinutes: 50,
        totalVolume: 3500,
        notes: '',
        sets: [
          {
            id: 201,
            workoutId: 20,
            exerciseName: 'Bench Press',
            muscleGroup: 'chest',
            setNumber: 1,
            reps: 8,
            weightKg: 80,
            durationSeconds: 0,
            restSeconds: 90,
            setType: 'normal',
            isPr: true,
            notes: '',
          },
        ],
      },
    ],
    exercises: [],
    nutritionEntries: [
      {
        id: 30,
        mealType: 'lunch',
        foodName: 'Chicken Bowl',
        calories: 620,
        proteinG: 48,
        carbsG: 60,
        fatG: 16,
        fiberG: 8,
        waterMl: 0,
        loggedOn: '2026-06-12',
        notes: '',
      },
      {
        id: 31,
        mealType: 'snack',
        foodName: 'Water',
        calories: 0,
        proteinG: 0,
        carbsG: 0,
        fatG: 0,
        fiberG: 0,
        waterMl: 750,
        loggedOn: '2026-06-12',
        notes: '',
      },
    ],
    customFoods: [],
    recipes: [],
    mealPlans: [],
    bodyMeasurements: [],
    workSessions: [
      {
        id: 40,
        projectTitle: 'Deep work',
        category: 'Engineering',
        durationMinutes: 60,
        deliverable: 'API',
        isCompletedProject: true,
        sessionDate: '2026-06-12',
        notes: '',
      },
    ],
    studySessions: [],
    books: [],
    readingSessions: [],
    sleepEntries: [],
    habits: [],
    habitCompletions: [
      {
        id: 50,
        habitId: 1,
        completedOn: '2026-06-12',
        notes: '',
      },
    ],
    achievements: [],
    weeklyReviews: [],
    journalEntries: [],
    dailyAffirmations: [
      {
        id: 60,
        affirmationDate: '2026-06-12',
        text: 'Focused today',
        createdAt: '2026-06-12T12:00:00.000Z',
        updatedAt: '2026-06-12T12:00:00.000Z',
      },
    ],
    streakSummary: {
      currentStreak: 35,
      longestStreak: 35,
      lastActiveDate: '2026-06-15',
      todayNutritionDone: false,
      todayWorkoutDone: false,
      todayTasksDone: false,
      todayGoalsCompleted: 0,
      freezeAvailableThisWeek: true,
      freezeUsedOn: null,
      calendarActivity: [
        {
          date: '2026-05-01',
          nutritionDone: true,
          workoutDone: true,
          tasksDone: false,
          habitCount: 2,
        },
      ],
    },
    friendsLeaderboard: [],
    incomingNudges: [],
    subscription: {
      provider: 'none',
      planInterval: 'free',
      status: 'free',
      currency: 'USD',
      amountCents: 0,
      productId: '',
      trialEndsAt: null,
      currentPeriodEnd: null,
      cancelAtPeriodEnd: false,
      lastSyncedAt: null,
    },
    billingCapabilities: {
      paddleCheckoutEnabled: false,
      paddleWebhookEnabled: false,
      paddleMode: 'unconfigured',
      hasPaddleApiKey: false,
      hasPaddleClientToken: false,
      paddleClientToken: '',
      hasPaddleWebhookSecret: false,
      hasPaddleMonthlyPrice: false,
      hasPaddleAnnualPrice: false,
      stripeCheckoutEnabled: false,
      stripeExpressCheckoutEnabled: false,
      stripeWebhookEnabled: false,
      paypalCheckoutEnabled: false,
      paypalWebhookEnabled: false,
      revenuecatWebhookEnabled: false,
      nativeIosEnabled: false,
      nativeAndroidEnabled: false,
      stripeMode: 'unconfigured',
      paypalMode: 'unconfigured',
      hasStripeSecretKey: false,
      hasStripePublishableKey: false,
      stripePublishableKey: '',
      hasStripeMonthlyPrice: false,
      hasStripeAnnualPrice: false,
      hasStripeWebhookSecret: false,
      hasPaypalClientId: false,
      hasPaypalClientSecret: false,
      hasPaypalWebhookId: false,
      hasPaypalMonthlyPlan: false,
      hasPaypalAnnualPlan: false,
      hasRevenuecatSecretApiKey: false,
      publicAppUrlConfigured: false,
      appUrl: 'http://localhost:3000',
    },
    isAdmin: false,
    bootstrapMeta: {
      windowDays: 30,
      cutoffIso: '2026-05-17',
      counts: {
        transactions: 2,
        workouts: 2,
        nutritionEntries: 3,
        bodyMeasurements: 0,
        workSessions: 2,
        studySessions: 0,
        readingSessions: 0,
        sleepEntries: 0,
        habitCompletions: 2,
        journalEntries: 0,
        weeklyReviews: 0,
        completedTasks: 1,
      },
      historicalXpByDomain: {
        economic: 10,
        physical: 45 + 20 + 10,
        mental: 15 + 25,
        tasks: 0,
        affirmations: 15,
      },
      loadedDomains: {
        economic: false,
        physical: false,
        mental: false,
        reviews: false,
      },
    },
  };
}

describe('historyMerge & bootstrap windowing', () => {
  it('parses and formats valid history cursors and rejects malformed ones', () => {
    const formatted = formatHistoryCursor('2026-05-16', 42);
    assert.equal(formatted, '2026-05-16:42');
    assert.deepEqual(parseHistoryCursor(formatted), { date: '2026-05-16', id: 42 });
    assert.equal(parseHistoryCursor('not-a-cursor'), null);
    assert.equal(parseHistoryCursor('2026-05-16:0'), null);
    assert.equal(parseHistoryCursor('2026-05-16:-5'), null);
    assert.equal(parseHistoryCursor(null), null);
  });

  it('deduplicates records by id and sorts descending by date then id', () => {
    const existing: TransactionItem[] = [
      {
        id: 10,
        type: 'expense',
        category: 'Food',
        amountCents: 1500,
        description: 'Old label',
        occurredOn: '2026-06-12',
        isRecurring: false,
        recurringInterval: null,
      },
    ];
    const incoming: TransactionItem[] = [
      {
        id: 10,
        type: 'expense',
        category: 'Food',
        amountCents: 1600,
        description: 'Updated label',
        occurredOn: '2026-06-12',
        isRecurring: false,
        recurringInterval: null,
      },
      {
        id: 2,
        type: 'income',
        category: 'Salary',
        amountCents: 100000,
        description: 'Older tx',
        occurredOn: '2026-04-10',
        isRecurring: false,
        recurringInterval: null,
      },
      {
        id: 11,
        type: 'expense',
        category: 'Coffee',
        amountCents: 400,
        description: 'Same day higher id',
        occurredOn: '2026-06-12',
        isRecurring: false,
        recurringInterval: null,
      },
    ];

    const merged = mergeDatedRecords(existing, incoming, (t) => t.occurredOn);
    assert.deepEqual(
      merged.map((t) => ({ id: t.id, amountCents: t.amountCents })),
      [
        { id: 11, amountCents: 400 },
        { id: 10, amountCents: 1600 },
        { id: 2, amountCents: 100000 },
      ]
    );
  });

  it('preserves >30d lazily loaded records and loadedDomains flags when applying summary patches', () => {
    const base = makeBaseWorkspace();
    const olderTx: TransactionItem = {
      id: 3,
      type: 'expense',
      category: 'Housing',
      amountCents: 90000,
      description: 'April rent',
      occurredOn: '2026-04-01',
      isRecurring: true,
      recurringInterval: 'monthly',
    };

    const hydrated = mergeWorkspaceHistoryChunk(base, {
      domain: 'economic',
      isFullRange: true,
      transactions: [olderTx],
    });
    assert.equal(hydrated.bootstrapMeta?.loadedDomains.economic, true);
    assert.equal(hydrated.transactions.length, 2);

    const afterSummaryPatch = mergeWorkspacePatch(hydrated, {
      profile: { ...hydrated.profile, currentStreak: 36 },
      bootstrapMeta: {
        ...hydrated.bootstrapMeta!,
        loadedDomains: {
          economic: false,
          physical: false,
          mental: false,
          reviews: false,
        },
      },
    });

    assert.ok(afterSummaryPatch);
    assert.equal(afterSummaryPatch.profile.currentStreak, 36);
    assert.equal(afterSummaryPatch.transactions.length, 2);
    assert.equal(afterSummaryPatch.bootstrapMeta?.loadedDomains.economic, true);
    assert.equal(afterSummaryPatch.bootstrapMeta?.loadedDomains.physical, false);
  });

  it('computes identical XP & level before and after loading full historical chunks (no double-counting)', () => {
    const oldAffirmation: DailyAffirmationItem = {
      id: 5,
      affirmationDate: '2026-04-15',
      text: 'April intention',
      createdAt: '2026-04-15T10:00:00.000Z',
      updatedAt: '2026-04-15T10:00:00.000Z',
    };

    const windowed = makeBaseWorkspace();
    const windowedXp = computeXpSummary(windowed, 'es');

    const afterEconomic = mergeWorkspaceHistoryChunk(windowed, {
      domain: 'economic',
      isFullRange: true,
      transactions: [
        {
          id: 2,
          type: 'expense',
          category: 'Food',
          amountCents: 1200,
          description: 'April meal',
          occurredOn: '2026-04-15',
          isRecurring: false,
          recurringInterval: null,
        },
      ],
    });

    const afterPhysical = mergeWorkspaceHistoryChunk(afterEconomic, {
      domain: 'physical',
      isFullRange: true,
      workouts: [
        {
          id: 3,
          programId: null,
          title: 'Pull',
          performedOn: '2026-04-15',
          durationMinutes: 45,
          totalVolume: 2800,
          notes: '',
          sets: [
            {
              id: 301,
              workoutId: 3,
              exerciseName: 'Pull Up',
              muscleGroup: 'back',
              setNumber: 1,
              reps: 10,
              weightKg: 0,
              durationSeconds: 0,
              restSeconds: 90,
              setType: 'normal',
              isPr: true,
              notes: '',
            },
          ],
        },
      ],
      nutritionEntries: [
        {
          id: 4,
          mealType: 'dinner',
          foodName: 'Salmon',
          calories: 550,
          proteinG: 42,
          carbsG: 12,
          fatG: 32,
          fiberG: 2,
          waterMl: 0,
          loggedOn: '2026-04-15',
          notes: '',
        },
      ],
      bodyMeasurements: [],
    });

    const afterMental = mergeWorkspaceHistoryChunk(afterPhysical, {
      domain: 'mental',
      isFullRange: true,
      workSessions: [
        {
          id: 6,
          projectTitle: 'April sprint',
          category: 'Deep Work',
          durationMinutes: 90,
          deliverable: 'Spec',
          isCompletedProject: false,
          sessionDate: '2026-04-15',
          notes: '',
        },
      ],
      studySessions: [],
      readingSessions: [],
      sleepEntries: [],
      habitCompletions: [
        {
          id: 7,
          habitId: 1,
          completedOn: '2026-04-15',
          notes: '',
        },
      ],
      journalEntries: [],
      dailyAffirmations: [oldAffirmation],
    });

    const hydratedXp = computeXpSummary(afterMental, 'es');
    assert.equal(hydratedXp.totalXp, windowedXp.totalXp);
    assert.equal(hydratedXp.proBonusXp, windowedXp.proBonusXp);
    assert.equal(hydratedXp.level, windowedXp.level);
  });

  it('merges pre-30d calendarActivity with in-memory recent logs in buildStreakHeatmapModel', () => {
    const base = makeBaseWorkspace();
    const model = buildStreakHeatmapModel({
      streakSummary: base.streakSummary,
      todayIso: '2026-06-15',
      weeksCount: 10,
      activity: {
        nutritionEntries: base.nutritionEntries,
        workouts: base.workouts,
        tasks: base.tasks,
        habitCompletions: base.habitCompletions,
      },
      language: 'es',
      timeZone: 'America/Mexico_City',
    });

    const allCells = model.weeks.flatMap((w) => w.days);
    const preWindowDay = allCells.find((c) => c.iso === '2026-05-01');
    const recentDay = allCells.find((c) => c.iso === '2026-06-12');

    assert.ok(preWindowDay);
    assert.equal(preWindowDay.nutritionDone, true);
    assert.equal(preWindowDay.workoutDone, true);
    assert.equal(preWindowDay.goalsCompleted, 2);
    assert.equal(preWindowDay.habitCompletionsCount, 2);

    assert.ok(recentDay);
    assert.equal(recentDay.nutritionDone, true);
    assert.equal(recentDay.workoutDone, true);
    assert.equal(recentDay.goalsCompleted, 2);
  });
});
