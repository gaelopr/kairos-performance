import { relations } from 'drizzle-orm';
import type { DashboardLayoutConfig, GamificationState, NutritionDetail } from '../types/domain.ts';
import {
  bigint,
  boolean,
  doublePrecision,
  index,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name'),
  avatarUrl: text('avatar_url'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const profiles = pgTable(
  'profiles',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull()
      .unique(),
    username: text('username'),
    firstName: text('first_name').default('').notNull(),
    lastName: text('last_name').default('').notNull(),
    fullName: text('full_name').default('').notNull(),
    age: integer('age'),
    heightCm: doublePrecision('height_cm'),
    weightKg: doublePrecision('weight_kg'),
    referralSource: text('referral_source').default('').notNull(),
    referredBy: text('referred_by').default('').notNull(),
    promoCode: text('promo_code').default('').notNull(),
    currentStreak: integer('current_streak').default(0).notNull(),
    longestStreak: integer('longest_streak').default(0).notNull(),
    lastActiveDate: text('last_active_date'),
    streakFreezeWeek: text('streak_freeze_week'),
    streakFreezeUsedOn: text('streak_freeze_used_on'),
    currency: text('currency').default('USD').notNull(),
    planTier: text('plan_tier').default('free').notNull(), // 'free' | 'pro'
    onboardingCompleted: boolean('onboarding_completed').default(false).notNull(),
    activePillars: jsonb('active_pillars').$type<string[]>().default(['economic', 'physical', 'mental']).notNull(),
    timezone: text('timezone').default('UTC').notNull(),
    preferredLanguage: text('preferred_language').default('en').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [index('profiles_username_idx').on(table.username)]
);

export const userPreferences = pgTable('user_preferences', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull()
    .unique(),
  weightUnit: text('weight_unit').default('kg').notNull(),
  heightUnit: text('height_unit').default('cm').notNull(),
  sleepGoalHours: doublePrecision('sleep_goal_hours').default(8).notNull(),
  weeklyWorkTargetHours: doublePrecision('weekly_work_target_hours').default(40).notNull(),
  weeklyStudyTargetHours: doublePrecision('weekly_study_target_hours').default(10).notNull(),
  yearlyBooksGoal: integer('yearly_books_goal').default(12).notNull(),
  monthlyReadingGoalPages: integer('monthly_reading_goal_pages').default(400).notNull(),
  dailyCalorieTarget: integer('daily_calorie_target').default(2200).notNull(),
  dailyProteinTarget: integer('daily_protein_target').default(140).notNull(),
  dailyCarbsTarget: integer('daily_carbs_target').default(240).notNull(),
  dailyFatTarget: integer('daily_fat_target').default(70).notNull(),
  weeklyWorkoutTarget: integer('weekly_workout_target').default(4).notNull(),
  fitnessGoal: text('fitness_goal').default('Build strength & consistency').notNull(),
  trainingExperience: text('training_experience').default('Intermediate').notNull(),
  availableEquipment: text('available_equipment').default('Full gym').notNull(),
  dietaryPreferences: text('dietary_preferences').default('').notNull(),
  allergies: text('allergies').default('').notNull(),
  mentalFocusMetrics: jsonb('mental_focus_metrics').$type<string[]>().default(['study', 'work', 'reading', 'sleep', 'habits']).notNull(),
  accessibilitySettings: jsonb('accessibility_settings')
    .$type<{
      theme?: 'system' | 'dark' | 'light';
      natureTheme?: 'forest_green' | 'deep_ocean' | 'sunset_desert';
      fontScale: 'normal' | 'large' | 'xlarge';
      highContrast: boolean;
      reducedMotion: boolean;
      largeTouchTargets: boolean;
      dyslexiaFriendly: boolean;
    }>()
    .default({
      theme: 'system',
      fontScale: 'normal',
      highContrast: false,
      reducedMotion: false,
      largeTouchTargets: false,
      dyslexiaFriendly: false,
    })
    .notNull(),
  pillarScoring: jsonb('pillar_scoring')
    .$type<{
      weights: { economic: number; physical: number; mental: number };
      thresholds: { overall: number; economic: number; physical: number; mental: number };
    }>()
    .default({
      weights: { economic: 34, physical: 33, mental: 33 },
      thresholds: { overall: 80, economic: 75, physical: 75, mental: 75 },
    })
    .notNull(),
  reminderSettings: jsonb('reminder_settings')
    .$type<{
      enabled: boolean;
      streakReminderTime: string;
      habitReminderTime: string;
      weeklyReviewReminder: boolean;
      streakProtectionAlert: boolean;
    }>()
    .default({
      enabled: false,
      streakReminderTime: '20:00',
      habitReminderTime: '08:00',
      weeklyReviewReminder: true,
      streakProtectionAlert: true,
    })
    .notNull(),
  securitySettings: jsonb('security_settings')
    .$type<{
      biometricLockEnabled: boolean;
      biometricLockTimeoutMinutes: number;
    }>()
    .default({
      biometricLockEnabled: false,
      biometricLockTimeoutMinutes: 0,
    })
    .notNull(),
  gamificationState: jsonb('gamification_state')
    .$type<GamificationState>()
    .default({
      soundEnabled: true,
      hapticsEnabled: true,
      bonusXp: 0,
      claimedQuestDates: [],
      extraFreezeShields: 0,
    })
    .notNull(),
  debtPayoffConfig: jsonb('debt_payoff_config')
    .$type<{
      strategy: 'avalanche' | 'snowball';
      extraMonthlyCents: number;
    }>()
    .default({
      strategy: 'avalanche',
      extraMonthlyCents: 20000,
    })
    .notNull(),
  dashboardLayout: jsonb('dashboard_layout')
    .$type<DashboardLayoutConfig>()
    .default({
      widgets: [
        { id: 'streak_header', visible: true, zone: 'top', order: 0 },
        { id: 'today_summary', visible: true, zone: 'top', order: 1 },
        { id: 'daily_affirmation', visible: true, zone: 'top', order: 2 },
        { id: 'daily_quests', visible: true, zone: 'top', order: 3 },
        { id: 'smart_checkin', visible: true, zone: 'top', order: 4 },
        { id: 'focus_execution', visible: true, zone: 'main', order: 0 },
        { id: 'streak_calendar', visible: true, zone: 'main', order: 1 },
        { id: 'cross_pillar_insights', visible: true, zone: 'main', order: 2 },
        { id: 'weekly_progress', visible: true, zone: 'sidebar', order: 0 },
        { id: 'progress_share', visible: true, zone: 'sidebar', order: 1 },
        { id: 'friends_leaderboard', visible: true, zone: 'sidebar', order: 2 },
      ],
    })
    .notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const goals = pgTable(
  'goals',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    pillar: text('pillar').notNull(), // 'economic' | 'physical' | 'mental' | 'integrated'
    title: text('title').notNull(),
    description: text('description').default('').notNull(),
    startingValue: doublePrecision('starting_value').default(0).notNull(),
    targetValue: doublePrecision('target_value').notNull(),
    currentValue: doublePrecision('current_value').default(0).notNull(),
    unit: text('unit').default('units').notNull(),
    targetDate: text('target_date').notNull(),
    status: text('status').default('active').notNull(), // 'active' | 'completed' | 'paused'
    priority: text('priority').default('high').notNull(), // 'high' | 'medium' | 'low'
    evidenceNotes: text('evidence_notes').default('').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [index('goals_user_idx').on(table.userId)]
);

export const milestones = pgTable(
  'milestones',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    goalId: integer('goal_id')
      .references(() => goals.id, { onDelete: 'cascade' })
      .notNull(),
    title: text('title').notNull(),
    targetValue: doublePrecision('target_value'),
    targetDate: text('target_date'),
    completed: boolean('completed').default(false).notNull(),
    completedAt: timestamp('completed_at'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('milestones_goal_idx').on(table.goalId)]
);

export const tasks = pgTable(
  'tasks',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    goalId: integer('goal_id').references(() => goals.id, { onDelete: 'set null' }),
    pillar: text('pillar').default('mental').notNull(),
    title: text('title').notNull(),
    dueDate: text('due_date'),
    priority: text('priority').default('medium').notNull(),
    estimatedMinutes: integer('estimated_minutes').default(30).notNull(),
    completed: boolean('completed').default(false).notNull(),
    completedAt: timestamp('completed_at'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    index('tasks_user_idx').on(table.userId),
    index('tasks_user_completed_idx').on(table.userId, table.completed, table.createdAt),
  ]
);

// Monetary columns across net_worth_items, transactions, budgets, savings_goals,
// investment_holdings, and investment_contributions are stored as exact 64-bit
// integer centavos (*_cents, bigint mode 'number') to prevent IEEE-754 float drift.
// Existing decimal values were migrated via ROUND(legacy_amount * 100)::bigint.
export const netWorthItems = pgTable(
  'net_worth_items',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    itemType: text('item_type').notNull(), // 'asset' | 'liability'
    name: text('name').notNull(),
    category: text('category').notNull(),
    amountCents: bigint('amount_cents', { mode: 'number' }).notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [index('net_worth_user_idx').on(table.userId)]
);

export const debtAccounts = pgTable(
  'debt_accounts',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    name: text('name').notNull(),
    category: text('category').default('Credit Card').notNull(),
    balanceCents: bigint('balance_cents', { mode: 'number' }).notNull(),
    aprBps: integer('apr_bps').default(1999).notNull(),
    minPaymentCents: bigint('min_payment_cents', { mode: 'number' }).notNull(),
    active: boolean('active').default(true).notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [index('debt_accounts_user_idx').on(table.userId)]
);

export const recurringTransactions = pgTable(
  'recurring_transactions',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    type: text('type').notNull(), // 'income' | 'expense'
    category: text('category').notNull(),
    amountCents: bigint('amount_cents', { mode: 'number' }).notNull(),
    description: text('description').default('').notNull(),
    frequency: text('frequency').default('monthly').notNull(), // 'monthly' | 'weekly' | 'yearly'
    dayOfMonth: integer('day_of_month').default(1).notNull(),
    startDate: text('start_date').notNull(), // YYYY-MM-DD
    nextRunDate: text('next_run_date').notNull(), // YYYY-MM-DD
    lastRunDate: text('last_run_date'),
    endDate: text('end_date'),
    isSubscription: boolean('is_subscription').default(false).notNull(),
    active: boolean('active').default(true).notNull(),
    autoPost: boolean('auto_post').default(true).notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('recurring_tx_user_idx').on(table.userId),
    index('recurring_tx_user_next_idx').on(table.userId, table.active, table.nextRunDate),
  ]
);

export const transactions = pgTable(
  'transactions',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    type: text('type').notNull(), // 'income' | 'expense'
    category: text('category').notNull(),
    amountCents: bigint('amount_cents', { mode: 'number' }).notNull(),
    description: text('description').default('').notNull(),
    occurredOn: text('occurred_on').notNull(), // YYYY-MM-DD
    isRecurring: boolean('is_recurring').default(false).notNull(),
    recurringInterval: text('recurring_interval'), // 'monthly' | 'weekly' | 'yearly'
    recurringRuleId: integer('recurring_rule_id').references(() => recurringTransactions.id, {
      onDelete: 'set null',
    }),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('transactions_user_date_idx').on(table.userId, table.occurredOn)]
);

export const budgets = pgTable(
  'budgets',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    category: text('category').notNull(),
    monthlyLimitCents: bigint('monthly_limit_cents', { mode: 'number' }).notNull(),
    monthKey: text('month_key').notNull(), // YYYY-MM
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    index('budgets_user_idx').on(table.userId),
    index('budgets_user_month_idx').on(table.userId, table.monthKey),
  ]
);

export const savingsGoals = pgTable(
  'savings_goals',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    name: text('name').notNull(),
    category: text('category').default('Emergency Fund').notNull(),
    targetAmountCents: bigint('target_amount_cents', { mode: 'number' }).notNull(),
    currentAmountCents: bigint('current_amount_cents', { mode: 'number' }).default(0).notNull(),
    monthlyContributionCents: bigint('monthly_contribution_cents', { mode: 'number' }).default(0).notNull(),
    targetDate: text('target_date').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('savings_goals_user_idx').on(table.userId)]
);

export const investmentPortfolios = pgTable(
  'investment_portfolios',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    name: text('name').default('Core Portfolio').notNull(),
    description: text('description').default('').notNull(),
    currency: text('currency').default('USD').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('portfolios_user_idx').on(table.userId)]
);

export const investmentHoldings = pgTable(
  'investment_holdings',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    portfolioId: integer('portfolio_id')
      .references(() => investmentPortfolios.id, { onDelete: 'cascade' })
      .notNull(),
    assetName: text('asset_name').notNull(),
    ticker: text('ticker').notNull(),
    assetType: text('asset_type').notNull(), // 'ETF' | 'Index Fund' | 'Stock' | 'Bond' | 'Cash' | 'Other'
    quantity: doublePrecision('quantity').notNull(),
    avgPurchasePriceCents: bigint('avg_purchase_price_cents', { mode: 'number' }).notNull(),
    currentPriceCents: bigint('current_price_cents', { mode: 'number' }).notNull(),
    purchaseDate: text('purchase_date').notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [index('holdings_user_idx').on(table.userId)]
);

export const investmentContributions = pgTable(
  'investment_contributions',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    portfolioId: integer('portfolio_id')
      .references(() => investmentPortfolios.id, { onDelete: 'cascade' })
      .notNull(),
    holdingId: integer('holding_id').references(() => investmentHoldings.id, { onDelete: 'set null' }),
    amountCents: bigint('amount_cents', { mode: 'number' }).notNull(),
    contributedOn: text('contributed_on').notNull(),
    notes: text('notes').default('').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('contributions_user_idx').on(table.userId)]
);

export const workoutPrograms = pgTable(
  'workout_programs',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    name: text('name').notNull(),
    goal: text('goal').default('Build strength').notNull(),
    daysPerWeek: integer('days_per_week').default(4).notNull(),
    scheduleJson: jsonb('schedule_json').$type<Array<{ day: string; focus: string; exercises: Array<{ name: string; muscleGroup: string; equipment: string; sets: number; reps: string; targetWeightKg?: number; restSeconds?: number }> }>>().default([]).notNull(),
    isActive: boolean('is_active').default(true).notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('workout_programs_user_idx').on(table.userId)]
);

export const exercises = pgTable(
  'exercises',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id').references(() => users.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    muscleGroup: text('muscle_group').notNull(), // 'Chest' | 'Back' | 'Shoulders' | 'Arms' | 'Legs' | 'Core' | 'Cardiovascular' | 'Mobility'
    equipment: text('equipment').default('Barbell').notNull(),
    notes: text('notes').default('').notNull(),
    isCustom: boolean('is_custom').default(true).notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('exercises_user_idx').on(table.userId)]
);

export const workouts = pgTable(
  'workouts',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    programId: integer('program_id').references(() => workoutPrograms.id, { onDelete: 'set null' }),
    title: text('title').notNull(),
    performedOn: text('performed_on').notNull(),
    durationMinutes: integer('duration_minutes').default(45).notNull(),
    totalVolume: doublePrecision('total_volume').default(0).notNull(),
    notes: text('notes').default('').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('workouts_user_date_idx').on(table.userId, table.performedOn)]
);

export const workoutSets = pgTable(
  'workout_sets',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    workoutId: integer('workout_id')
      .references(() => workouts.id, { onDelete: 'cascade' })
      .notNull(),
    exerciseId: integer('exercise_id').references(() => exercises.id, { onDelete: 'set null' }),
    exerciseName: text('exercise_name').notNull(),
    muscleGroup: text('muscle_group').notNull(),
    setNumber: integer('set_number').default(1).notNull(),
    reps: integer('reps').default(0).notNull(),
    weightKg: doublePrecision('weight_kg').default(0).notNull(),
    durationSeconds: integer('duration_seconds').default(0).notNull(),
    restSeconds: integer('rest_seconds').default(90).notNull(),
    setType: text('set_type').default('normal').notNull(), // 'normal' | 'warmup' | 'dropset' | 'restpause' | 'failure' | 'myoreps'
    rpe: doublePrecision('rpe'),
    supersetGroup: text('superset_group').default('').notNull(),
    isPr: boolean('is_pr').default(false).notNull(),
    notes: text('notes').default('').notNull(),
  },
  (table) => [
    index('workout_sets_workout_idx').on(table.workoutId),
    index('workout_sets_user_workout_idx').on(table.userId, table.workoutId),
  ]
);

export const foodItems = pgTable(
  'food_items',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    name: text('name').notNull(),
    brand: text('brand').default('').notNull(),
    category: text('category').default('custom').notNull(),
    servingSize: text('serving_size').default('100g').notNull(),
    calories: integer('calories').notNull(),
    proteinG: doublePrecision('protein_g').default(0).notNull(),
    carbsG: doublePrecision('carbs_g').default(0).notNull(),
    fatG: doublePrecision('fat_g').default(0).notNull(),
    fiberG: doublePrecision('fiber_g').default(0).notNull(),
    language: text('language').default('en').notNull(),
    aliasesJson: jsonb('aliases_json').$type<string[]>().default([]).notNull(),
    nutritionDetail: jsonb('nutrition_detail').$type<NutritionDetail | null>().default(null),
    isFavorite: boolean('is_favorite').default(false).notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('food_items_user_idx').on(table.userId)]
);

export const recipes = pgTable(
  'recipes',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    title: text('title').notNull(),
    category: text('category').default('lunch').notNull(),
    cuisine: text('cuisine').default('International').notNull(),
    servings: integer('servings').default(1).notNull(),
    prepMinutes: integer('prep_minutes').default(15).notNull(),
    caloriesPerServing: integer('calories_per_serving').notNull(),
    proteinG: doublePrecision('protein_g').default(0).notNull(),
    carbsG: doublePrecision('carbs_g').default(0).notNull(),
    fatG: doublePrecision('fat_g').default(0).notNull(),
    fiberG: doublePrecision('fiber_g').default(0).notNull(),
    ingredientsJson: jsonb('ingredients_json')
      .$type<Array<{ name: string; amount: string; calories: number; proteinG: number; carbsG: number; fatG: number }>>()
      .default([])
      .notNull(),
    instructions: text('instructions').default('').notNull(),
    language: text('language').default('en').notNull(),
    isFavorite: boolean('is_favorite').default(false).notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('recipes_user_idx').on(table.userId)]
);

export const nutritionEntries = pgTable(
  'nutrition_entries',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    foodItemId: integer('food_item_id').references(() => foodItems.id, { onDelete: 'set null' }),
    loggedOn: text('logged_on').notNull(),
    mealType: text('meal_type').notNull(), // 'breakfast' | 'lunch' | 'dinner' | 'snack'
    foodName: text('food_name').notNull(),
    calories: integer('calories').notNull(),
    proteinG: doublePrecision('protein_g').default(0).notNull(),
    carbsG: doublePrecision('carbs_g').default(0).notNull(),
    fatG: doublePrecision('fat_g').default(0).notNull(),
    fiberG: doublePrecision('fiber_g').default(0).notNull(),
    waterMl: integer('water_ml').default(0).notNull(),
    notes: text('notes').default('').notNull(),
    nutritionDetail: jsonb('nutrition_detail').$type<NutritionDetail | null>().default(null),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('nutrition_entries_user_date_idx').on(table.userId, table.loggedOn)]
);

export const mealPlans = pgTable(
  'meal_plans',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    dayOfWeek: text('day_of_week').notNull(),
    mealType: text('meal_type').notNull(),
    mealName: text('meal_name').notNull(),
    calories: integer('calories').default(0).notNull(),
    proteinG: doublePrecision('protein_g').default(0).notNull(),
    carbsG: doublePrecision('carbs_g').default(0).notNull(),
    fatG: doublePrecision('fat_g').default(0).notNull(),
    ingredients: jsonb('ingredients').$type<string[]>().default([]).notNull(),
    isFavorite: boolean('is_favorite').default(false).notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('meal_plans_user_idx').on(table.userId)]
);

export const bodyMeasurements = pgTable(
  'body_measurements',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    measuredOn: text('measured_on').notNull(),
    weightKg: doublePrecision('weight_kg'),
    waistCm: doublePrecision('waist_cm'),
    chestCm: doublePrecision('chest_cm'),
    armCm: doublePrecision('arm_cm'),
    cardioMetric: text('cardio_metric').default('').notNull(),
    notes: text('notes').default('').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    index('body_measurements_user_idx').on(table.userId),
    index('body_measurements_user_date_idx').on(table.userId, table.measuredOn),
  ]
);

export const workSessions = pgTable(
  'work_sessions',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    projectTitle: text('project_title').notNull(),
    category: text('category').default('Deep Work').notNull(),
    durationMinutes: integer('duration_minutes').notNull(),
    deliverable: text('deliverable').default('').notNull(),
    isCompletedProject: boolean('is_completed_project').default(false).notNull(),
    sessionDate: text('session_date').notNull(),
    notes: text('notes').default('').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    index('work_sessions_user_idx').on(table.userId),
    index('work_sessions_user_date_idx').on(table.userId, table.sessionDate),
  ]
);

export const studySessions = pgTable(
  'study_sessions',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    subject: text('subject').notNull(),
    topic: text('topic').default('').notNull(),
    durationMinutes: integer('duration_minutes').notNull(),
    lessonsCompleted: integer('lessons_completed').default(0).notNull(),
    distractionNotes: text('distraction_notes').default('').notNull(),
    sessionDate: text('session_date').notNull(),
    notes: text('notes').default('').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    index('study_sessions_user_idx').on(table.userId),
    index('study_sessions_user_date_idx').on(table.userId, table.sessionDate),
  ]
);

export const books = pgTable(
  'books',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    title: text('title').notNull(),
    author: text('author').default('').notNull(),
    totalPages: integer('total_pages').default(250).notNull(),
    pagesRead: integer('pages_read').default(0).notNull(),
    status: text('status').default('reading').notNull(), // 'reading' | 'completed' | 'queued'
    keyTakeaways: text('key_takeaways').default('').notNull(),
    startedOn: text('started_on'),
    completedOn: text('completed_on'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('books_user_idx').on(table.userId)]
);

export const readingSessions = pgTable(
  'reading_sessions',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    bookId: integer('book_id')
      .references(() => books.id, { onDelete: 'cascade' })
      .notNull(),
    pagesRead: integer('pages_read').notNull(),
    durationMinutes: integer('duration_minutes').default(25).notNull(),
    sessionDate: text('session_date').notNull(),
    notes: text('notes').default('').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    index('reading_sessions_user_idx').on(table.userId),
    index('reading_sessions_user_date_idx').on(table.userId, table.sessionDate),
  ]
);

export const sleepEntries = pgTable(
  'sleep_entries',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    sleepDate: text('sleep_date').notNull(),
    bedtime: text('bedtime').notNull(), // HH:MM
    wakeTime: text('wake_time').notNull(), // HH:MM
    durationHours: doublePrecision('duration_hours').notNull(),
    qualityRating: integer('quality_rating').default(4).notNull(), // 1-5
    notes: text('notes').default('').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    index('sleep_entries_user_idx').on(table.userId),
    index('sleep_entries_user_date_idx').on(table.userId, table.sleepDate),
  ]
);

export const habits = pgTable(
  'habits',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    pillar: text('pillar').default('mental').notNull(),
    name: text('name').notNull(),
    frequencyTargetPerWeek: integer('frequency_target_per_week').default(5).notNull(),
    isActive: boolean('is_active').default(true).notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('habits_user_idx').on(table.userId)]
);

export const habitCompletions = pgTable(
  'habit_completions',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    habitId: integer('habit_id')
      .references(() => habits.id, { onDelete: 'cascade' })
      .notNull(),
    completedOn: text('completed_on').notNull(),
    notes: text('notes').default('').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    index('habit_completions_habit_idx').on(table.habitId, table.completedOn),
    index('habit_completions_user_date_idx').on(table.userId, table.completedOn),
  ]
);

export const weeklyReviews = pgTable(
  'weekly_reviews',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    weekStartDate: text('week_start_date').notNull(),
    wentWell: text('went_well').default('').notNull(),
    didNotGoWell: text('did_not_go_well').default('').notNull(),
    blockers: text('blockers').default('').notNull(),
    nextWeekChanges: text('next_week_changes').default('').notNull(),
    snapshotJson: jsonb('snapshot_json').$type<Record<string, unknown>>().default({}).notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    index('weekly_reviews_user_idx').on(table.userId),
    index('weekly_reviews_user_date_idx').on(table.userId, table.weekStartDate),
  ]
);

export const progressEvents = pgTable(
  'progress_events',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    pillar: text('pillar').notNull(),
    eventType: text('event_type').notNull(),
    title: text('title').notNull(),
    summary: text('summary').default('').notNull(),
    occurredAt: timestamp('occurred_at').defaultNow().notNull(),
  },
  (table) => [index('progress_events_user_idx').on(table.userId)]
);

export const userAchievements = pgTable(
  'user_achievements',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    badgeKey: text('badge_key').notNull(),
    unlockedAt: timestamp('unlocked_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('user_achievements_user_badge_uidx').on(table.userId, table.badgeKey),
    index('user_achievements_user_idx').on(table.userId),
  ]
);

export const journalEntries = pgTable(
  'journal_entries',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    entryDate: text('entry_date').notNull(),
    promptKey: text('prompt_key').notNull(),
    promptText: text('prompt_text').notNull(),
    promptTheme: text('prompt_theme').default('Reflection').notNull(),
    content: text('content').notNull(),
    moodRating: integer('mood_rating'),
    wordCount: integer('word_count').default(0).notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [index('journal_entries_user_date_idx').on(table.userId, table.entryDate)]
);

export const dailyAffirmations = pgTable(
  'daily_affirmations',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    affirmationDate: text('affirmation_date').notNull(), // YYYY-MM-DD
    text: text('text').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('daily_affirmations_user_date_uidx').on(table.userId, table.affirmationDate),
    index('daily_affirmations_user_idx').on(table.userId),
  ]
);

export const friendships = pgTable(
  'friendships',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    friendUserId: integer('friend_user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    status: text('status').default('accepted').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('friendships_user_friend_uidx').on(table.userId, table.friendUserId),
    index('friendships_user_idx').on(table.userId),
  ]
);

export const friendNudges = pgTable(
  'friend_nudges',
  {
    id: serial('id').primaryKey(),
    fromUserId: integer('from_user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    toUserId: integer('to_user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    message: text('message').default('Keep your streak alive!').notNull(),
    acknowledged: boolean('acknowledged').default(false).notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('friend_nudges_to_user_idx').on(table.toUserId, table.acknowledged)]
);

export const referralAttributions = pgTable(
  'referral_attributions',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull()
      .unique(),
    creatorCode: text('creator_code').notNull(),
    promoCode: text('promo_code').default('').notNull(),
    sourceUrl: text('source_url').default('').notNull(),
    subscriptionTier: text('subscription_tier').default('free').notNull(),
    convertedToPaidAt: timestamp('converted_to_paid_at'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('referral_attributions_creator_idx').on(table.creatorCode)]
);

export const subscriptions = pgTable(
  'subscriptions',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull()
      .unique(),
    provider: text('provider').default('none').notNull(), // 'none' | 'stripe' | 'apple_app_store' | 'google_play' | 'revenuecat'
    planInterval: text('plan_interval').default('free').notNull(), // 'free' | 'monthly' | 'annual'
    status: text('status').default('free').notNull(), // 'free' | 'trialing' | 'active' | 'past_due' | 'canceled' | 'expired'
    currency: text('currency').default('USD').notNull(),
    amountCents: integer('amount_cents').default(0).notNull(),
    externalCustomerId: text('external_customer_id').default('').notNull(),
    externalSubscriptionId: text('external_subscription_id').default('').notNull(),
    productId: text('product_id').default('').notNull(),
    trialEndsAt: timestamp('trial_ends_at'),
    currentPeriodEnd: timestamp('current_period_end'),
    cancelAtPeriodEnd: boolean('cancel_at_period_end').default(false).notNull(),
    lastSyncedAt: timestamp('last_synced_at').defaultNow().notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('subscriptions_customer_idx').on(table.externalCustomerId),
    index('subscriptions_sub_idx').on(table.externalSubscriptionId),
  ]
);

export const billingEvents = pgTable(
  'billing_events',
  {
    id: serial('id').primaryKey(),
    eventId: text('event_id').notNull().unique(),
    provider: text('provider').notNull(), // 'stripe' | 'paypal' | 'revenuecat'
    eventType: text('event_type').notNull(),
    userId: integer('user_id').references(() => users.id, { onDelete: 'set null' }),
    payloadSummary: jsonb('payload_summary').$type<Record<string, unknown>>().default({}).notNull(),
    processedAt: timestamp('processed_at').defaultNow().notNull(),
  },
  (table) => [index('billing_events_provider_idx').on(table.provider, table.processedAt)]
);

export const affiliateCreators = pgTable(
  'affiliate_creators',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'set null' })
      .unique(),
    creatorName: text('creator_name').notNull(),
    email: text('email').default('').notNull(),
    referralCode: text('referral_code').notNull().unique(),
    compCode: text('comp_code').notNull().unique(),
    compRedeemedAt: timestamp('comp_redeemed_at'),
    commissionCents: integer('commission_cents').default(1000).notNull(), // $10.00 per non-refunded annual sale
    refundHoldDays: integer('refund_hold_days').default(30).notNull(),
    payoutMethod: text('payout_method').default('paypal').notNull(), // 'stripe_connect' | 'paypal' | 'manual'
    payoutDestination: text('payout_destination').default('').notNull(),
    stripeConnectAccountId: text('stripe_connect_account_id').default('').notNull(),
    stripeConnectOnboarded: boolean('stripe_connect_onboarded').default(false).notNull(),
    stripePromoCodeId: text('stripe_promo_code_id').default('').notNull(),
    status: text('status').default('active').notNull(), // 'active' | 'paused' | 'revoked'
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('affiliate_creators_status_idx').on(table.status),
    index('affiliate_creators_email_idx').on(table.email),
  ]
);

export const affiliatePayoutBatches = pgTable(
  'affiliate_payout_batches',
  {
    id: serial('id').primaryKey(),
    creatorId: integer('creator_id')
      .references(() => affiliateCreators.id, { onDelete: 'cascade' })
      .notNull(),
    payoutMonth: text('payout_month').notNull(), // YYYY-MM
    totalCents: integer('total_cents').notNull(),
    commissionCount: integer('commission_count').notNull(),
    method: text('method').notNull(), // 'stripe_connect' | 'paypal' | 'manual'
    status: text('status').default('ready').notNull(), // 'ready' | 'processing' | 'paid' | 'failed'
    externalTransferId: text('external_transfer_id').default('').notNull(),
    notes: text('notes').default('').notNull(),
    paidAt: timestamp('paid_at'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('affiliate_payout_batches_creator_idx').on(table.creatorId),
    index('affiliate_payout_batches_month_idx').on(table.payoutMonth),
  ]
);

export const affiliateCommissions = pgTable(
  'affiliate_commissions',
  {
    id: serial('id').primaryKey(),
    creatorId: integer('creator_id')
      .references(() => affiliateCreators.id, { onDelete: 'cascade' })
      .notNull(),
    referralCode: text('referral_code').notNull(),
    referredUserId: integer('referred_user_id').references(() => users.id, { onDelete: 'set null' }),
    provider: text('provider').notNull(), // 'stripe' | 'paypal' | 'revenuecat'
    sourceTransactionId: text('source_transaction_id').notNull().unique(),
    externalSubscriptionId: text('external_subscription_id').default('').notNull(),
    grossAmountCents: integer('gross_amount_cents').default(0).notNull(),
    commissionCents: integer('commission_cents').default(1000).notNull(),
    currency: text('currency').default('USD').notNull(),
    status: text('status').default('pending_hold').notNull(), // 'pending_hold' | 'eligible' | 'paid' | 'voided_refunded'
    occurredAt: timestamp('occurred_at').notNull(),
    holdUntil: timestamp('hold_until').notNull(),
    payoutMonth: text('payout_month').notNull(), // YYYY-MM
    payoutBatchId: integer('payout_batch_id').references(() => affiliatePayoutBatches.id, { onDelete: 'set null' }),
    voidReason: text('void_reason').default('').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('affiliate_commissions_creator_status_idx').on(table.creatorId, table.status),
    index('affiliate_commissions_sub_idx').on(table.externalSubscriptionId),
    index('affiliate_commissions_hold_idx').on(table.status, table.holdUntil),
  ]
);

export const contentReports = pgTable(
  'content_reports',
  {
    id: serial('id').primaryKey(),
    reporterUserId: integer('reporter_user_id').references(() => users.id, { onDelete: 'set null' }),
    category: text('category').default('ugc_abuse').notNull(), // 'ugc_abuse' | 'dmca' | 'contact'
    targetRef: text('target_ref').default('').notNull(),
    reporterEmail: text('reporter_email').default('').notNull(),
    details: text('details').notNull(),
    acceptedTerms: boolean('accepted_terms').default(true).notNull(),
    status: text('status').default('open').notNull(), // 'open' | 'reviewed' | 'resolved'
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    index('content_reports_status_idx').on(table.status, table.createdAt),
    index('content_reports_user_idx').on(table.reporterUserId),
  ]
);

export const webauthnCredentials = pgTable(
  'webauthn_credentials',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    credentialId: text('credential_id').notNull().unique(),
    publicKeySpki: text('public_key_spki').notNull(),
    algorithm: integer('algorithm').default(-7).notNull(),
    signCount: bigint('sign_count', { mode: 'number' }).default(0).notNull(),
    transports: jsonb('transports').$type<string[]>().default([]).notNull(),
    deviceLabel: text('device_label').default('Mobile device').notNull(),
    lastUsedAt: timestamp('last_used_at'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('webauthn_credentials_user_idx').on(table.userId)]
);

export const feedbackEntries = pgTable(
  'feedback_entries',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id').references(() => users.id, { onDelete: 'set null' }),
    category: text('category').default('bug').notNull(), // 'bug' | 'feature' | 'question'
    message: text('message').notNull(),
    rating: integer('rating'),
    pagePath: text('page_path').default('/').notNull(),
    contactEmail: text('contact_email').default('').notNull(),
    status: text('status').default('open').notNull(), // 'open' | 'resolved'
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    index('feedback_entries_status_idx').on(table.status, table.createdAt),
    index('feedback_entries_user_idx').on(table.userId),
  ]
);

export const appTelemetryEvents = pgTable(
  'app_telemetry_events',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id').references(() => users.id, { onDelete: 'set null' }),
    kind: text('kind').notNull(), // 'error' | 'event'
    name: text('name').notNull(),
    message: text('message').default('').notNull(),
    path: text('path').default('/').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('app_telemetry_events_kind_created_idx').on(table.kind, table.createdAt)]
);

export const usersRelations = relations(users, ({ one, many }) => ({
  profile: one(profiles),
  preferences: one(userPreferences),
  subscription: one(subscriptions),
  webauthnCredentials: many(webauthnCredentials),
  goals: many(goals),
  tasks: many(tasks),
  transactions: many(transactions),
  savingsGoals: many(savingsGoals),
  workouts: many(workouts),
  habits: many(habits),
  achievements: many(userAchievements),
  journalEntries: many(journalEntries),
  dailyAffirmations: many(dailyAffirmations),
  friendships: many(friendships),
}));
