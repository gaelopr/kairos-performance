import assert from 'node:assert/strict';
import test from 'node:test';
import { computeWeeklyBriefingSnapshot } from '../weeklyBriefing.ts';
import type { BootstrapPayload } from '../../../types/domain.ts';

function makeTestPayload(overrides: Partial<BootstrapPayload> = {}): BootstrapPayload {
  return {
    user: { id: 1, email: 'test@kairos.app', displayName: 'Test', avatarUrl: null },
    profile: {
      id: 1,
      userId: 1,
      username: 'tester',
      firstName: 'Test',
      lastName: 'User',
      fullName: 'Test User',
      age: 29,
      heightCm: 176,
      weightKg: 75,
      referralSource: '',
      referredBy: '',
      promoCode: '',
      currentStreak: 4,
      longestStreak: 10,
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
      dailyProteinTarget: 150,
      dailyCarbsTarget: 220,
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
      currentStreak: 4,
      longestStreak: 10,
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

test('computeWeeklyBriefingSnapshot aggregates money, fitness, and focus metrics across 7 days', () => {
  const data = makeTestPayload({
    transactions: [
      { id: 1, type: 'income', category: 'Salary', amountCents: 300000, description: 'Paycheck', occurredOn: '2026-12-04', isRecurring: false, recurringInterval: null },
      { id: 2, type: 'expense', category: 'Dining', amountCents: 12000, description: 'Dinner', occurredOn: '2026-12-06', isRecurring: false, recurringInterval: null },
      { id: 3, type: 'expense', category: 'Dining', amountCents: 18000, description: 'Groceries', occurredOn: '2026-11-30', isRecurring: false, recurringInterval: null },
    ],
    workouts: [
      { id: 1, programId: null, title: 'Push', performedOn: '2026-12-04', durationMinutes: 50, totalVolume: 0, notes: '', sets: [] },
      { id: 2, programId: null, title: 'Pull', performedOn: '2026-12-06', durationMinutes: 50, totalVolume: 0, notes: '', sets: [] },
      { id: 3, programId: null, title: 'Legs', performedOn: '2026-12-08', durationMinutes: 55, totalVolume: 0, notes: '', sets: [] },
    ],
    workSessions: [
      { id: 1, projectTitle: 'Launch', category: 'Deep Work', durationMinutes: 180, deliverable: '', isCompletedProject: false, sessionDate: '2026-12-05', notes: '' },
    ],
    studySessions: [
      { id: 1, subject: 'Spanish', topic: 'Verbs', durationMinutes: 60, lessonsCompleted: 2, distractionNotes: '', sessionDate: '2026-12-07', notes: '' },
    ],
    sleepEntries: [
      { id: 1, sleepDate: '2026-12-07', bedtime: '23:00', wakeTime: '06:30', durationHours: 7.5, qualityRating: 4, notes: '' },
    ],
  });

  const snapshot = computeWeeklyBriefingSnapshot(data, new Date('2026-12-08T12:00:00.000Z'), 'en');
  assert.equal(snapshot.stats.periodStart, '2026-12-02');
  assert.equal(snapshot.stats.periodEnd, '2026-12-08');
  assert.equal(snapshot.stats.weekExpensesCents, 12000);
  assert.equal(snapshot.stats.weekIncomeCents, 300000);
  assert.equal(snapshot.stats.expenseDeltaPct, -33);
  assert.equal(snapshot.stats.topSpendCategory, 'Dining');
  assert.equal(snapshot.stats.workoutsCompleted, 3);
  assert.equal(snapshot.stats.totalFocusMinutes, 240);
  assert.equal(snapshot.stats.avgSleepHours, 7.5);
  assert.equal(snapshot.highlights.length, 3);
  assert.ok(snapshot.actions.length >= 2);
});

test('computeWeeklyBriefingSnapshot localizes copy for Spanish', () => {
  const snapshot = computeWeeklyBriefingSnapshot(
    makeTestPayload(),
    new Date('2026-12-08T12:00:00.000Z'),
    'es'
  );
  assert.match(snapshot.synthesis, /entrenos/i);
});
