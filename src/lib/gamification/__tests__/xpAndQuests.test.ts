import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computeDailyQuests,
  computeXpSummary,
  normalizeGamificationState,
  xpRequiredForLevel,
} from '../xpAndQuests.ts';
import type { BootstrapPayload, UserPreferences } from '../../../types/domain.ts';

function createBasePreferences(overrides?: Partial<UserPreferences>): UserPreferences {
  return {
    id: 1,
    userId: 1,
    weightUnit: 'kg',
    heightUnit: 'cm',
    sleepGoalHours: 8,
    weeklyWorkTargetHours: 40,
    weeklyStudyTargetHours: 10,
    yearlyBooksGoal: 12,
    monthlyReadingGoalPages: 300,
    dailyCalorieTarget: 2200,
    dailyProteinTarget: 160,
    dailyCarbsTarget: 220,
    dailyFatTarget: 70,
    weeklyWorkoutTarget: 4,
    fitnessGoal: 'hypertrophy',
    trainingExperience: 'intermediate',
    availableEquipment: 'full_gym',
    dietaryPreferences: '',
    allergies: '',
    mentalFocusMetrics: ['work', 'study'],
    accessibilitySettings: {
      theme: 'dark',
      fontScale: 'normal',
      highContrast: false,
      reducedMotion: false,
      largeTouchTargets: false,
      dyslexiaFriendly: false,
    },
    ...overrides,
  };
}

function createEmptyBootstrap(overrides?: Partial<BootstrapPayload>): BootstrapPayload {
  return {
    user: { id: 1, email: 'test@kairos.app', displayName: 'Alex', avatarUrl: null },
    profile: {
      id: 1,
      userId: 1,
      username: 'alex',
      firstName: 'Alex',
      lastName: 'Reyes',
      fullName: 'Alex Reyes',
      age: 28,
      heightCm: 178,
      weightKg: 76,
      referralSource: '',
      referredBy: '',
      promoCode: '',
      currentStreak: 0,
      longestStreak: 0,
      lastActiveDate: null,
      streakFreezeWeek: null,
      streakFreezeUsedOn: null,
      currency: 'USD',
      planTier: 'free',
      onboardingCompleted: true,
      activePillars: ['physical', 'mental', 'economic'],
      timezone: 'UTC',
      preferredLanguage: 'es',
    },
    preferences: createBasePreferences(),
    streakSummary: {
      currentStreak: 0,
      longestStreak: 0,
      lastActiveDate: null,
      todayNutritionDone: false,
      todayWorkoutDone: false,
      todayTasksDone: false,
      todayGoalsCompleted: 0,
      freezeAvailableThisWeek: true,
      freezeUsedOn: null,
    },
    habits: [],
    habitCompletions: [],
    tasks: [],
    goals: [],
    milestones: [],
    workouts: [],
    exercises: [],
    workoutPrograms: [],
    nutritionEntries: [],
    customFoods: [],
    recipes: [],
    mealPlans: [],
    bodyMeasurements: [],
    sleepEntries: [],
    journalEntries: [],
    dailyAffirmations: [],
    books: [],
    readingSessions: [],
    workSessions: [],
    studySessions: [],
    transactions: [],
    budgets: [],
    savingsGoals: [],
    netWorthItems: [],
    holdings: [],
    achievements: [],
    weeklyReviews: [],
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
    ...overrides,
  };
}

test('normalizeGamificationState safely defaults missing or out-of-range fields', () => {
  const defaulted = normalizeGamificationState(undefined);
  assert.deepEqual(defaulted, {
    soundEnabled: true,
    hapticsEnabled: true,
    bonusXp: 0,
    claimedQuestDates: [],
    extraFreezeShields: 0,
  });

  const clamped = normalizeGamificationState({
    soundEnabled: false,
    hapticsEnabled: true,
    bonusXp: -20,
    claimedQuestDates: ['2026-11-30', 123 as unknown as string],
    extraFreezeShields: 9,
  });
  assert.equal(clamped.soundEnabled, false);
  assert.equal(clamped.bonusXp, 0);
  assert.deepEqual(clamped.claimedQuestDates, ['2026-11-30']);
  assert.equal(clamped.extraFreezeShields, 5);
});

test('computeXpSummary accumulates cross-pillar XP and advances levels cleanly', () => {
  const empty = computeXpSummary(createEmptyBootstrap(), 'es');
  assert.equal(empty.level, 1);
  assert.equal(empty.totalXp, 0);
  assert.equal(empty.nextLevelXp, xpRequiredForLevel(1));

  const levelUpThreshold = xpRequiredForLevel(1); // 100 XP
  const leveled = computeXpSummary(
    createEmptyBootstrap({
      habitCompletions: [
        { id: 1, habitId: 1, completedOn: '2026-11-30', notes: '' },
        { id: 2, habitId: 2, completedOn: '2026-11-30', notes: '' },
      ], // 30 XP
      tasks: [
        {
          id: 1,
          goalId: null,
          pillar: 'mental',
          title: 'Deep work',
          completed: true,
          dueDate: '2026-11-30',
          priority: 'high',
          estimatedMinutes: 45,
        },
      ], // 20 XP
      workouts: [
        {
          id: 1,
          programId: null,
          title: 'Push day',
          performedOn: '2026-11-30',
          durationMinutes: 45,
          totalVolume: 640,
          notes: '',
          sets: [
            {
              id: 1,
              workoutId: 1,
              exerciseName: 'Bench Press',
              muscleGroup: 'chest',
              setNumber: 1,
              reps: 8,
              weightKg: 80,
              durationSeconds: 0,
              restSeconds: 90,
              isPr: true,
              notes: '',
            },
          ],
        },
      ], // 45 + 20 = 65 XP
      preferences: createBasePreferences({
        gamificationState: {
          soundEnabled: true,
          hapticsEnabled: true,
          bonusXp: 100,
          claimedQuestDates: ['2026-11-30'],
          extraFreezeShields: 1,
        },
      }),
    }),
    'en'
  );

  // Total = 30 + 20 + 65 + 100 = 215 XP
  // L1 needs 100 -> rem 115; L2 needs 145 -> level 2, currentLevelXp 115
  assert.equal(leveled.totalXp, 215);
  assert.equal(leveled.level, 2);
  assert.equal(leveled.currentLevelXp, 215 - levelUpThreshold);
  assert.equal(leveled.nextLevelXp, xpRequiredForLevel(2));
  assert.equal(leveled.levelTitle, 'Rising');
});

test('computeDailyQuests unlocks chest at 3/3 and marks claimed once date is recorded', () => {
  const today = '2026-11-30';
  const payload = createEmptyBootstrap({
    habits: [
      { id: 1, name: 'Read', pillar: 'mental', frequencyTargetPerWeek: 7, isActive: true },
      { id: 2, name: 'Hydrate', pillar: 'physical', frequencyTargetPerWeek: 7, isActive: true },
    ],
    habitCompletions: [
      { id: 1, habitId: 1, completedOn: today, notes: '' },
      { id: 2, habitId: 2, completedOn: today, notes: '' },
    ],
    nutritionEntries: [
      {
        id: 1,
        loggedOn: today,
        mealType: 'lunch',
        foodName: 'Chicken Rice Bowl',
        calories: 620,
        proteinG: 45,
        carbsG: 70,
        fatG: 14,
        fiberG: 4,
        waterMl: 0,
        notes: '',
      },
      {
        id: 2,
        loggedOn: today,
        mealType: 'snack',
        foodName: 'Water',
        calories: 0,
        proteinG: 0,
        carbsG: 0,
        fatG: 0,
        fiberG: 0,
        waterMl: 500,
        notes: '',
      },
    ],
    transactions: [
      {
        id: 1,
        type: 'expense',
        category: 'Food',
        amountCents: 1450,
        description: 'Lunch',
        occurredOn: today,
        isRecurring: false,
        recurringInterval: null,
      },
    ],
  });

  const ready = computeDailyQuests(payload, today, 'es');
  assert.equal(ready.completedCount, 3);
  assert.equal(ready.allCompleted, true);
  assert.equal(ready.chestClaimed, false);
  assert.equal(ready.canClaimChest, true);

  const claimedPayload = createEmptyBootstrap({
    ...payload,
    preferences: createBasePreferences({
      gamificationState: {
        soundEnabled: true,
        hapticsEnabled: true,
        bonusXp: 100,
        claimedQuestDates: [today],
        extraFreezeShields: 1,
      },
    }),
  });

  const claimed = computeDailyQuests(claimedPayload, today, 'es');
  assert.equal(claimed.allCompleted, true);
  assert.equal(claimed.chestClaimed, true);
  assert.equal(claimed.canClaimChest, false);
  assert.equal(claimed.chestRewardXp, 100);
});

test('Pro tier applies +25% XP multiplier and +125 XP daily chest reward', () => {
  const today = '2026-11-30';
  const base = createEmptyBootstrap({
    habitCompletions: [
      { id: 1, habitId: 1, completedOn: today, notes: '' },
      { id: 2, habitId: 2, completedOn: today, notes: '' },
    ], // 30 base XP
    tasks: [
      {
        id: 1,
        goalId: null,
        pillar: 'mental',
        title: 'Review portfolio',
        completed: true,
        dueDate: today,
        priority: 'high',
        estimatedMinutes: 30,
      },
    ], // 20 base XP -> 50 base XP
  });

  const freeSummary = computeXpSummary(base, 'es');
  assert.equal(freeSummary.xpMultiplier, 1);
  assert.equal(freeSummary.proBonusXp, 0);
  assert.equal(freeSummary.totalXp, 50);

  const proPayload = createEmptyBootstrap({
    ...base,
    profile: {
      ...base.profile,
      planTier: 'pro',
    },
  });

  const proSummary = computeXpSummary(proPayload, 'es');
  assert.equal(proSummary.xpMultiplier, 1.25);
  assert.equal(proSummary.proBonusXp, 13); // round(50 * 0.25)
  assert.equal(proSummary.totalXp, 63);

  const proQuests = computeDailyQuests(proPayload, today, 'es');
  assert.equal(proQuests.chestRewardXp, 125);
});
