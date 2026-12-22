import assert from 'node:assert/strict';
import test from 'node:test';
import { computeCrossPillarInsights } from '../crossPillarInsights.ts';
import type { BootstrapPayload } from '../../../types/domain.ts';

function makeBaseBootstrap(overrides: Partial<BootstrapPayload> = {}): BootstrapPayload {
  return {
    user: { id: 1, email: 'test@kairos.app', displayName: 'Test', avatarUrl: null },
    profile: {
      id: 1,
      userId: 1,
      username: 'tester',
      firstName: 'Test',
      lastName: 'User',
      fullName: 'Test User',
      age: 30,
      heightCm: 175,
      weightKg: 74,
      referralSource: '',
      referredBy: '',
      promoCode: '',
      currentStreak: 5,
      longestStreak: 7,
      lastActiveDate: '2026-12-08',
      streakFreezeWeek: null,
      streakFreezeUsedOn: null,
      currency: 'USD',
      planTier: 'free',
      onboardingCompleted: true,
      activePillars: ['economic', 'physical', 'mental'],
      timezone: 'UTC',
      preferredLanguage: 'en',
    },
    preferences: {
      id: 1,
      userId: 1,
      weightUnit: 'kg',
      heightUnit: 'cm',
      sleepGoalHours: 8,
      weeklyWorkTargetHours: 40,
      weeklyStudyTargetHours: 10,
      yearlyBooksGoal: 12,
      monthlyReadingGoalPages: 400,
      dailyCalorieTarget: 2200,
      dailyProteinTarget: 140,
      dailyCarbsTarget: 240,
      dailyFatTarget: 70,
      weeklyWorkoutTarget: 4,
      fitnessGoal: 'Strength',
      trainingExperience: 'Intermediate',
      availableEquipment: 'Gym',
      dietaryPreferences: '',
      allergies: '',
      mentalFocusMetrics: ['study', 'work', 'reading', 'sleep', 'habits'],
      accessibilitySettings: {
        theme: 'system',
        fontScale: 'normal',
        highContrast: false,
        reducedMotion: false,
        largeTouchTargets: false,
        dyslexiaFriendly: false,
      },
    },
    goals: [],
    milestones: [],
    tasks: [],
    netWorthItems: [],
    transactions: [],
    budgets: [],
    savingsGoals: [],
    holdings: [],
    workoutPrograms: [],
    workouts: [],
    exercises: [],
    bodyMeasurements: [],
    customFoods: [],
    recipes: [],
    mealPlans: [],
    nutritionEntries: [],
    workSessions: [],
    studySessions: [],
    books: [],
    readingSessions: [],
    sleepEntries: [],
    journalEntries: [],
    dailyAffirmations: [],
    habits: [],
    habitCompletions: [],
    achievements: [],
    weeklyReviews: [],
    friendsLeaderboard: [],
    incomingNudges: [],
    webauthnCredentials: [],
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
      appUrl: '',
    },
    streakSummary: {
      currentStreak: 5,
      longestStreak: 7,
      lastActiveDate: '2026-12-08',
      todayNutritionDone: false,
      todayWorkoutDone: false,
      todayTasksDone: false,
      todayGoalsCompleted: 1,
      freezeAvailableThisWeek: true,
      freezeUsedOn: null,
    },
    ...overrides,
  };
}

test('computeCrossPillarInsights returns empty array when data lacks minimum 2-day comparison buckets', () => {
  const base = makeBaseBootstrap({
    workouts: [
      { id: 1, programId: null, title: 'Push', performedOn: '2026-12-07', durationMinutes: 50, totalVolume: 0, notes: '', sets: [] },
    ],
    transactions: [
      { id: 1, type: 'expense', category: 'Food', amountCents: 2000, description: 'Lunch', occurredOn: '2026-12-07', isRecurring: false, recurringInterval: null },
    ],
  });

  const insights = computeCrossPillarInsights(base, new Date('2026-12-08T12:00:00.000Z'), 'en');
  assert.deepEqual(insights, []);
});

test('computeCrossPillarInsights detects lower discretionary spend on workout days and excludes recurring bills', () => {
  const data = makeBaseBootstrap({
    workouts: [
      { id: 1, programId: null, title: 'Upper', performedOn: '2026-12-04', durationMinutes: 45, totalVolume: 0, notes: '', sets: [] },
      { id: 2, programId: null, title: 'Lower', performedOn: '2026-12-06', durationMinutes: 45, totalVolume: 0, notes: '', sets: [] },
    ],
    transactions: [
      // Workout days: $15 and $15 -> avg $15
      { id: 1, type: 'expense', category: 'Groceries', amountCents: 1500, description: 'Chicken', occurredOn: '2026-12-04', isRecurring: false, recurringInterval: null },
      { id: 2, type: 'expense', category: 'Groceries', amountCents: 1500, description: 'Eggs', occurredOn: '2026-12-06', isRecurring: false, recurringInterval: null },
      // Recurring rent on workout day should be ignored
      { id: 3, type: 'expense', category: 'Housing', amountCents: 150000, description: 'Rent', occurredOn: '2026-12-04', isRecurring: true, recurringInterval: 'monthly' },
      // Rest days: $50 and $50 -> avg $50
      { id: 4, type: 'expense', category: 'Dining', amountCents: 5000, description: 'Delivery', occurredOn: '2026-12-05', isRecurring: false, recurringInterval: null },
      { id: 5, type: 'expense', category: 'Shopping', amountCents: 5000, description: 'Misc', occurredOn: '2026-12-07', isRecurring: false, recurringInterval: null },
    ],
  });

  const insights = computeCrossPillarInsights(data, new Date('2026-12-08T12:00:00.000Z'), 'en');
  const spendInsight = insights.find((i) => i.id === 'physical_economic');
  assert.ok(spendInsight);
  assert.equal(spendInsight.trend, 'positive');
  assert.equal(spendInsight.sampleDays, 4);
  assert.match(spendInsight.headline, /70%/);
});

test('computeCrossPillarInsights compares >=7h sleep against deep focus output and workout protein adherence', () => {
  const data = makeBaseBootstrap({
    workouts: [
      { id: 1, programId: null, title: 'Pull', performedOn: '2026-12-04', durationMinutes: 50, totalVolume: 0, notes: '', sets: [] },
      { id: 2, programId: null, title: 'Legs', performedOn: '2026-12-06', durationMinutes: 50, totalVolume: 0, notes: '', sets: [] },
    ],
    sleepEntries: [
      { id: 1, sleepDate: '2026-12-04', bedtime: '23:00', wakeTime: '07:00', durationHours: 8, qualityRating: 5, notes: '' },
      { id: 2, sleepDate: '2026-12-05', bedtime: '23:00', wakeTime: '06:30', durationHours: 7.5, qualityRating: 4, notes: '' },
      { id: 3, sleepDate: '2026-12-06', bedtime: '01:30', wakeTime: '07:00', durationHours: 5.5, qualityRating: 2, notes: '' },
      { id: 4, sleepDate: '2026-12-07', bedtime: '01:00', wakeTime: '07:00', durationHours: 6, qualityRating: 3, notes: '' },
    ],
    workSessions: [
      { id: 1, projectTitle: 'Core', category: 'Deep Work', durationMinutes: 120, deliverable: '', isCompletedProject: false, sessionDate: '2026-12-04', notes: '' },
      { id: 2, projectTitle: 'Core', category: 'Deep Work', durationMinutes: 100, deliverable: '', isCompletedProject: false, sessionDate: '2026-12-05', notes: '' },
      { id: 3, projectTitle: 'Core', category: 'Deep Work', durationMinutes: 45, deliverable: '', isCompletedProject: false, sessionDate: '2026-12-06', notes: '' },
      { id: 4, projectTitle: 'Core', category: 'Deep Work', durationMinutes: 55, deliverable: '', isCompletedProject: false, sessionDate: '2026-12-07', notes: '' },
    ],
    nutritionEntries: [
      { id: 1, loggedOn: '2026-12-04', mealType: 'lunch', foodName: 'Steak bowl', calories: 750, proteinG: 150, carbsG: 50, fatG: 20, fiberG: 5, waterMl: 0, notes: '' },
      { id: 2, loggedOn: '2026-12-06', mealType: 'dinner', foodName: 'Salmon rice', calories: 820, proteinG: 140, carbsG: 70, fatG: 22, fiberG: 4, waterMl: 0, notes: '' },
      { id: 3, loggedOn: '2026-12-05', mealType: 'lunch', foodName: 'Pasta', calories: 700, proteinG: 80, carbsG: 90, fatG: 18, fiberG: 3, waterMl: 0, notes: '' },
      { id: 4, loggedOn: '2026-12-07', mealType: 'dinner', foodName: 'Pizza', calories: 900, proteinG: 90, carbsG: 100, fatG: 30, fiberG: 4, waterMl: 0, notes: '' },
    ],
  });

  const esInsights = computeCrossPillarInsights(data, new Date('2026-12-08T12:00:00.000Z'), 'es');
  const sleep = esInsights.find((i) => i.id === 'sleep_focus');
  const protein = esInsights.find((i) => i.id === 'training_nutrition');

  assert.ok(sleep);
  assert.equal(sleep.trend, 'positive');
  assert.match(sleep.headline, /\+60 min/);

  assert.ok(protein);
  assert.equal(protein.trend, 'positive');
  assert.match(protein.detail, /145g/);
  assert.match(protein.detail, /85g/);
});
