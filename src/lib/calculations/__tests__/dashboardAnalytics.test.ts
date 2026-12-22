import assert from 'node:assert/strict';
import test from 'node:test';
import { buildQuickAnalyticsSnapshot } from '../dashboardAnalytics.ts';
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
      lastActiveDate: '2026-12-11',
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
      lastActiveDate: '2026-12-11',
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

test('buildQuickAnalyticsSnapshot aggregates 7D pillar activity, prior-period delta, workouts, focus, and cashflow accurately', () => {
  const payload = makeBaseBootstrap({
    habits: [
      { id: 10, pillar: 'economic', name: 'Log spend', frequencyTargetPerWeek: 7, isActive: true },
      { id: 11, pillar: 'mental', name: 'Read', frequencyTargetPerWeek: 5, isActive: true },
    ],
    habitCompletions: [
      { id: 1, habitId: 10, completedOn: '2026-12-11', notes: '' },
      { id: 2, habitId: 11, completedOn: '2026-12-10', notes: '' },
      // Prior 7d event (2026-12-01)
      { id: 3, habitId: 11, completedOn: '2026-12-01', notes: '' },
    ],
    transactions: [
      { id: 1, type: 'income', category: 'Salary', amountCents: 400000, description: 'Pay', occurredOn: '2026-12-09', isRecurring: false, recurringInterval: null },
      { id: 2, type: 'expense', category: 'Food', amountCents: 100000, description: 'Groceries', occurredOn: '2026-12-11', isRecurring: false, recurringInterval: null },
      // Prior 7d event (2026-12-02)
      { id: 3, type: 'expense', category: 'Food', amountCents: 5000, description: 'Coffee', occurredOn: '2026-12-02', isRecurring: false, recurringInterval: null },
    ],
    workouts: [
      { id: 1, programId: null, title: 'Upper', performedOn: '2026-12-11', durationMinutes: 55, totalVolume: 2000, notes: '', sets: [] },
      { id: 2, programId: null, title: 'Lower', performedOn: '2026-12-08', durationMinutes: 45, totalVolume: 3000, notes: '', sets: [] },
    ],
    nutritionEntries: [
      // Zero-calorie water entry should not inflate activity logs
      { id: 1, loggedOn: '2026-12-11', mealType: 'snack', foodName: 'Water', calories: 0, proteinG: 0, carbsG: 0, fatG: 0, fiberG: 0, waterMl: 250, notes: '' },
      { id: 2, loggedOn: '2026-12-11', mealType: 'lunch', foodName: 'Salmon', calories: 520, proteinG: 42, carbsG: 12, fatG: 28, fiberG: 2, waterMl: 0, notes: '' },
    ],
    studySessions: [
      { id: 1, subject: 'Math', topic: 'Linear', durationMinutes: 90, lessonsCompleted: 2, distractionNotes: '', sessionDate: '2026-12-10', notes: '' },
    ],
    workSessions: [
      { id: 1, projectTitle: 'Build', category: 'Dev', durationMinutes: 60, deliverable: 'PR', isCompletedProject: false, sessionDate: '2026-12-09', notes: '' },
    ],
  });

  const snap = buildQuickAnalyticsSnapshot(payload, '2026-12-11', 7, 'en');

  assert.equal(snap.series.length, 7);
  assert.equal(snap.series[0]?.date, '2026-12-05');
  assert.equal(snap.series[6]?.date, '2026-12-11');

  assert.deepEqual(snap.pillarEvents, {
    economic: 3, // 2 transactions + 1 econ habit
    physical: 3, // 2 workouts + 1 meal (water excluded)
    mental: 3, // 1 study + 1 work + 1 mental habit
  });
  assert.equal(snap.totalEvents, 9);
  assert.equal(snap.priorEvents, 2);
  assert.equal(snap.deltaPct, 350);
  assert.equal(snap.activeDays, 4); // Dec 8, 9, 10, 11
  assert.equal(snap.consistencyPct, 57);
  assert.equal(snap.workoutsCount, 2);
  assert.equal(snap.workoutMinutes, 100);
  assert.equal(snap.focusHours, 2.5);
  assert.equal(snap.focusSessionsCount, 2);
  assert.equal(snap.monthNetCashflowCents, 295000);
  assert.equal(snap.savingsRatePct, 74);
});

test('buildQuickAnalyticsSnapshot handles empty data and 30D window cleanly', () => {
  const empty = makeBaseBootstrap();
  const snap = buildQuickAnalyticsSnapshot(empty, '2026-12-11', 30, 'es');

  assert.equal(snap.series.length, 30);
  assert.equal(snap.totalEvents, 0);
  assert.equal(snap.priorEvents, 0);
  assert.equal(snap.deltaPct, null);
  assert.equal(snap.activeDays, 0);
  assert.equal(snap.consistencyPct, 0);
  assert.equal(snap.savingsRatePct, null);
});
