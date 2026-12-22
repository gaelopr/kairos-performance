import test from 'node:test';
import assert from 'node:assert/strict';
import { computeWeeklyProgressSnapshot, WEEKLY_SHARE_THEMES } from '../weeklyShare.ts';
import type { BootstrapPayload } from '../../../types/domain.ts';

function buildFixtureBootstrap(): BootstrapPayload {
  const now = new Date();
  const isoAt = (offsetDays: number) => {
    const d = new Date(now.getTime() + offsetDays * 86_400_000);
    return d.toISOString().slice(0, 10);
  };

  const today = isoAt(0);
  const yesterday = isoAt(-1);
  const threeDaysAgo = isoAt(-3);
  const tenDaysAgo = isoAt(-10);

  return {
    user: { id: 1, email: 'test@kairos.app', displayName: 'Alex', avatarUrl: null },
    profile: {
      id: 1,
      userId: 1,
      username: 'alex_kairos',
      firstName: 'Alex',
      lastName: 'V',
      fullName: 'Alex V',
      age: 29,
      heightCm: 178,
      weightKg: 75,
      referralSource: '',
      referredBy: '',
      promoCode: '',
      currentStreak: 5,
      longestStreak: 12,
      lastActiveDate: today,
      streakFreezeWeek: null,
      streakFreezeUsedOn: null,
      currency: 'USD',
      planTier: 'pro',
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
      weeklyStudyTargetHours: 6,
      yearlyBooksGoal: 12,
      monthlyReadingGoalPages: 300,
      dailyCalorieTarget: 2300,
      dailyProteinTarget: 150,
      dailyCarbsTarget: 230,
      dailyFatTarget: 75,
      weeklyWorkoutTarget: 4,
      fitnessGoal: 'strength',
      trainingExperience: 'intermediate',
      availableEquipment: 'full_gym',
      dietaryPreferences: '',
      allergies: '',
      mentalFocusMetrics: ['deep_work'],
      accessibilitySettings: {
        theme: 'system',
        fontScale: 'normal',
        highContrast: false,
        reducedMotion: false,
        largeTouchTargets: false,
        dyslexiaFriendly: false,
      },
      gamificationState: {
        soundEnabled: true,
        hapticsEnabled: true,
        bonusXp: 120,
        claimedQuestDates: [],
        extraFreezeShields: 1,
        kairoShop: {
          spentPoints: 150,
          unlockedIds: ['forest_fern', 'sprout', 'firefly_glade'],
          equippedSkin: 'forest_fern',
          equippedHat: 'sprout',
          equippedAura: 'firefly_glade',
        },
      },
    },
    goals: [
      {
        id: 1,
        pillar: 'economic',
        title: 'Save $5k',
        description: '',
        startingValue: 0,
        targetValue: 5000,
        currentValue: 4000,
        unit: 'USD',
        targetDate: isoAt(30),
        status: 'active',
        priority: 'high',
        evidenceNotes: '',
      },
      {
        id: 2,
        pillar: 'physical',
        title: 'Workouts',
        description: '',
        startingValue: 0,
        targetValue: 10,
        currentValue: 6,
        unit: 'sessions',
        targetDate: isoAt(14),
        status: 'active',
        priority: 'high',
        evidenceNotes: '',
      },
      {
        id: 3,
        pillar: 'mental',
        title: 'Study Hours',
        description: '',
        startingValue: 0,
        targetValue: 20,
        currentValue: 10,
        unit: 'hrs',
        targetDate: isoAt(20),
        status: 'active',
        priority: 'medium',
        evidenceNotes: '',
      },
    ],
    milestones: [],
    tasks: [
      { id: 1, goalId: null, pillar: 'mental', title: 'Review budget', dueDate: today, priority: 'high', estimatedMinutes: 20, completed: true },
      { id: 2, goalId: null, pillar: 'physical', title: 'Old task', dueDate: tenDaysAgo, priority: 'low', estimatedMinutes: 10, completed: true },
    ],
    netWorthItems: [],
    transactions: [],
    budgets: [],
    savingsGoals: [],
    holdings: [],
    workoutPrograms: [],
    workouts: [
      { id: 1, programId: null, title: 'Upper Body', performedOn: today, durationMinutes: 50, totalVolume: 4200, notes: '' },
      { id: 2, programId: null, title: 'Lower Body', performedOn: threeDaysAgo, durationMinutes: 45, totalVolume: 5000, notes: '' },
      { id: 3, programId: null, title: 'Out of window', performedOn: tenDaysAgo, durationMinutes: 60, totalVolume: 4000, notes: '' },
    ],
    exercises: [],
    nutritionEntries: [
      { id: 1, loggedOn: today, mealType: 'lunch', foodName: 'Chicken & Rice', calories: 800, proteinG: 60, carbsG: 85, fatG: 18, fiberG: 6, waterMl: 500, notes: '' },
      { id: 2, loggedOn: today, mealType: 'dinner', foodName: 'Salmon Bowl', calories: 700, proteinG: 50, carbsG: 60, fatG: 22, fiberG: 5, waterMl: 500, notes: '' },
      { id: 3, loggedOn: yesterday, mealType: 'lunch', foodName: 'Oats & Whey', calories: 900, proteinG: 70, carbsG: 90, fatG: 20, fiberG: 8, waterMl: 500, notes: '' },
      { id: 4, loggedOn: tenDaysAgo, mealType: 'lunch', foodName: 'Old entry', calories: 3000, proteinG: 200, carbsG: 300, fatG: 90, fiberG: 10, waterMl: 500, notes: '' },
    ],
    customFoods: [],
    recipes: [],
    mealPlans: [],
    bodyMeasurements: [],
    workSessions: [
      { id: 1, projectTitle: 'API Sprint', category: 'deep_work', durationMinutes: 90, deliverable: '', isCompletedProject: false, sessionDate: today, notes: '' },
    ],
    studySessions: [
      { id: 1, subject: 'Spanish', topic: 'Verbs', durationMinutes: 60, lessonsCompleted: 2, distractionNotes: '', sessionDate: yesterday, notes: '' },
    ],
    books: [],
    readingSessions: [
      { id: 1, bookId: 1, pagesRead: 25, durationMinutes: 30, sessionDate: threeDaysAgo, notes: '' },
    ],
    sleepEntries: [],
    habits: [],
    habitCompletions: [
      { id: 1, habitId: 1, completedOn: today, notes: '' },
      { id: 2, habitId: 2, completedOn: yesterday, notes: '' },
      { id: 3, habitId: 1, completedOn: tenDaysAgo, notes: '' },
    ],
    achievements: [],
    weeklyReviews: [],
    journalEntries: [],
    dailyAffirmations: [],
    streakSummary: {
      currentStreak: 5,
      longestStreak: 12,
      lastActiveDate: today,
      todayNutritionDone: true,
      todayWorkoutDone: true,
      todayTasksDone: true,
      todayGoalsCompleted: 3,
      freezeAvailableThisWeek: true,
      freezeUsedOn: null,
    },
    friendsLeaderboard: [],
    incomingNudges: [],
    subscription: {
      provider: 'stripe',
      planInterval: 'annual',
      status: 'active',
      currency: 'USD',
      amountCents: 6900,
      productId: 'pro_annual',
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
      appUrl: 'https://kairos.example.com',
    },
  };
}

test('computeWeeklyProgressSnapshot aggregates strictly 7-day rolling window metrics', () => {
  const snapshot = computeWeeklyProgressSnapshot(buildFixtureBootstrap(), 'UTC', 'en');

  assert.equal(snapshot.days.length, 7);
  assert.equal(snapshot.workoutsCount, 2);
  assert.equal(snapshot.workoutMinutes, 95);
  assert.equal(snapshot.focusMinutes, 180);
  assert.equal(snapshot.focusHours, 3);
  assert.equal(snapshot.habitsCount, 2);
  assert.equal(snapshot.tasksCompletedCount, 1);

  // Average calories/protein across the 2 logged days inside the 7-day window (1500 + 900) / 2 = 1200 kcal, (110 + 70) / 2 = 90g
  assert.equal(snapshot.nutritionDaysLogged, 2);
  assert.equal(snapshot.avgCalories, 1200);
  assert.equal(snapshot.avgProteinG, 90);

  // Active pillar percentages: economic 80%, physical 60%, mental 50% -> average 63%
  assert.equal(snapshot.overallGoalPct, 63);
  assert.equal(snapshot.pillars[0]?.pct, 80);
  assert.equal(snapshot.pillars[1]?.pct, 60);
  assert.equal(snapshot.pillars[2]?.pct, 50);

  // Equipped Kairo look preserved
  assert.equal(snapshot.kairo.skinId, 'forest_fern');
  assert.equal(snapshot.kairo.hatId, 'sprout');
  assert.equal(snapshot.kairo.auraId, 'firefly_glade');
});

test('WEEKLY_SHARE_THEMES provides four valid scenic nature picture paths', () => {
  assert.equal(WEEKLY_SHARE_THEMES.length, 4);
  for (const theme of WEEKLY_SHARE_THEMES) {
    assert.ok(theme.imageUrl.startsWith('/src/assets/images/weekly_'));
    assert.ok(theme.imageUrl.endsWith('.jpg'));
  }
});
