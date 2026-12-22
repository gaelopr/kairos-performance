import assert from 'node:assert/strict';
import test from 'node:test';
import { formatCents } from '../../utils/format.ts';
import {
  addCents,
  centsToDecimalString,
  centsToInputValue,
  multiplyCentsByFactor,
  parseMoneyToCents,
  percentageOfCents,
  subtractCents,
  sumCents,
  tryParseMoneyToCents,
} from '../../utils/money.ts';
import { analyzeSavingsGoal } from '../savings.ts';
import { compileMonthlySummary } from '../../reports/monthlySummary.ts';
import { KAIROS_PRICING } from '../../billing/plans.ts';
import type { BootstrapPayload } from '../../../types/domain.ts';

test('integer cents arithmetic avoids IEEE-754 drift across 0.1 + 0.2 and 10,000 movements of 0.01', () => {
  const c1 = parseMoneyToCents('0.1');
  const c2 = parseMoneyToCents('0.2');
  assert.equal(c1, 10);
  assert.equal(c2, 20);
  assert.equal(addCents(c1, c2), 30);
  assert.equal(centsToDecimalString(addCents(c1, c2)), '0.30');

  // 10,000 movements of $0.01 must equal exact $100.00 (10,000 cents)
  const pennyMovements = Array.from({ length: 10_000 }, () => parseMoneyToCents('0.01'));
  const totalPennyCents = sumCents(pennyMovements);
  assert.equal(totalPennyCents, 10_000);
  assert.equal(centsToDecimalString(totalPennyCents), '100.00');

  // 10,000 movements of $19.99 must equal exact $199,900.00 (19,990,000 cents)
  const retailMovements = Array.from({ length: 10_000 }, () => parseMoneyToCents('19.99'));
  const totalRetailCents = sumCents(retailMovements);
  assert.equal(totalRetailCents, 19_990_000);
  assert.equal(centsToDecimalString(totalRetailCents), '199900.00');
});

test('tryParseMoneyToCents parses half-cent rounding, currency glyphs, comma decimals, and rejects invalid input', () => {
  assert.equal(tryParseMoneyToCents('1.005'), 101);
  assert.equal(tryParseMoneyToCents('0.005'), 1);
  assert.equal(tryParseMoneyToCents('0.004'), 0);
  assert.equal(tryParseMoneyToCents('$1,250.99'), 125099);
  assert.equal(tryParseMoneyToCents('12,50'), 1250);
  assert.equal(tryParseMoneyToCents('-42.10'), -4210);
  assert.equal(tryParseMoneyToCents(''), null);
  assert.equal(tryParseMoneyToCents('abc'), null);
  assert.equal(tryParseMoneyToCents(Number.NaN), null);
  assert.equal(tryParseMoneyToCents(Number.POSITIVE_INFINITY), null);

  assert.equal(centsToInputValue(2500), '25');
  assert.equal(centsToInputValue(2550), '25.50');
  assert.equal(subtractCents(1000, 350), 650);
  assert.equal(multiplyCentsByFactor(1999, 3), 5997);
  assert.equal(percentageOfCents(300000, 20), 60000);
});

test('subscription catalog pricing and currency formatting match integer cents cleanly', () => {
  assert.equal(parseMoneyToCents(KAIROS_PRICING.monthly.priceUsd), KAIROS_PRICING.monthly.amountCents);
  assert.equal(parseMoneyToCents(KAIROS_PRICING.annual.priceUsd), KAIROS_PRICING.annual.amountCents);
  assert.equal(formatCents(KAIROS_PRICING.annual.amountCents, 'USD', 'en'), '$79.99');
});

test('analyzeSavingsGoal computes finite, non-negative progress and remaining cents with exact centavos', () => {
  const ref = new Date('2026-01-01T00:00:00Z');
  const analysis = analyzeSavingsGoal(
    {
      targetAmountCents: 100030,
      currentAmountCents: 33310,
      monthlyContributionCents: 10025,
      targetDate: '2026-08-01',
    },
    ref
  );

  assert.equal(Number.isSafeInteger(analysis.remainingCents), true);
  assert.equal(analysis.remainingCents, 66720);
  assert.ok(analysis.progressPct > 33 && analysis.progressPct < 34);
});

test('compileMonthlySummary sums income, expenses, and net worth in exact centavos without float drift', () => {
  const payload: BootstrapPayload = {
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
      activePillars: ['economic'],
      timezone: 'UTC',
      preferredLanguage: 'es',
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
    },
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
    transactions: [
      {
        id: 1,
        type: 'income',
        category: 'Salary',
        amountCents: parseMoneyToCents('0.10'),
        description: 'Part A',
        occurredOn: '2026-05-01',
        isRecurring: false,
        recurringInterval: null,
      },
      {
        id: 2,
        type: 'income',
        category: 'Freelance',
        amountCents: parseMoneyToCents('0.20'),
        description: 'Part B',
        occurredOn: '2026-05-02',
        isRecurring: false,
        recurringInterval: null,
      },
      ...Array.from({ length: 100 }, (_, idx) => ({
        id: 10 + idx,
        type: 'expense' as const,
        category: 'Food',
        amountCents: parseMoneyToCents('0.01'),
        description: 'Micro',
        occurredOn: '2026-05-03',
        isRecurring: false,
        recurringInterval: null,
      })),
    ],
    budgets: [],
    savingsGoals: [
      {
        id: 1,
        name: 'Emergency',
        category: 'Reserve',
        targetAmountCents: 100000,
        currentAmountCents: 25050,
        monthlyContributionCents: 10000,
        targetDate: '2027-01-01',
      },
    ],
    netWorthItems: [
      {
        id: 1,
        itemType: 'asset',
        name: 'Checking',
        category: 'Cash',
        amountCents: 150025,
      },
      {
        id: 2,
        itemType: 'liability',
        name: 'Card',
        category: 'Credit',
        amountCents: 50025,
      },
    ],
    holdings: [
      {
        id: 1,
        portfolioId: 1,
        assetName: 'S&P 500 ETF',
        ticker: 'VOO',
        assetType: 'ETF',
        quantity: 2,
        avgPurchasePriceCents: 40000,
        currentPriceCents: 50010,
        purchaseDate: '2026-01-15',
      },
    ],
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
  };

  const summary = compileMonthlySummary(payload, '2026-05', 'es');
  assert.equal(summary.economic.incomeCents, 30);
  assert.equal(summary.economic.expensesCents, 100);
  assert.equal(summary.economic.netCashflowCents, -70);
  assert.equal(summary.economic.portfolioValueCents, 100020);
  // netWorth = assets (150025) + portfolio (100020) + savings (25050) - liabilities (50025) = 225070
  assert.equal(summary.economic.netWorthCents, 225070);
});
