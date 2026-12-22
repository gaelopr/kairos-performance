export type Pillar = 'economic' | 'physical' | 'mental';
export type GoalPillar = Pillar | 'integrated';
export type PlanTier = 'free' | 'pro';
export type BillingInterval = 'free' | 'monthly' | 'annual';
export type BillingProvider = 'none' | 'paddle' | 'stripe' | 'paypal' | 'apple_app_store' | 'google_play' | 'revenuecat' | 'affiliate';
export type BillingStatus = 'free' | 'trialing' | 'active' | 'past_due' | 'canceled' | 'expired';
export type AppLanguage = 'es' | 'en' | 'pt' | 'fr' | 'de' | 'it';

export type ThemeMode = 'system' | 'dark' | 'light';
export type NatureTheme = 'forest_green' | 'deep_ocean' | 'sunset_desert';

export interface AccessibilitySettings {
  theme?: ThemeMode;
  natureTheme?: NatureTheme;
  fontScale: 'normal' | 'large' | 'xlarge';
  highContrast: boolean;
  reducedMotion: boolean;
  largeTouchTargets: boolean;
  dyslexiaFriendly: boolean;
}

export interface PillarWeights {
  economic: number;
  physical: number;
  mental: number;
}

export interface PillarTargetThresholds {
  overall: number;
  economic: number;
  physical: number;
  mental: number;
}

export interface PillarScoringSettings {
  weights: PillarWeights;
  thresholds: PillarTargetThresholds;
}

export interface ReminderSettings {
  enabled: boolean;
  streakReminderTime: string;
  habitReminderTime: string;
  weeklyReviewReminder: boolean;
  streakProtectionAlert: boolean;
}

export interface SecuritySettings {
  biometricLockEnabled: boolean;
  biometricLockTimeoutMinutes: number;
}

export interface WebAuthnCredentialSummary {
  id: number;
  credentialId: string;
  deviceLabel: string;
  lastUsedAt: string | null;
  createdAt: string;
}

export interface AdRewardQuotaState {
  date: string;
  count: number;
  lastClaimedAt?: string;
}

export interface AiScanUnlockQuotaState {
  date: string;
  granted: number;
  used: number;
}

export type KairoSkinId =
  | 'classic_emerald'
  | 'forest_fern'
  | 'obsidian_gold'
  | 'arctic_frost'
  | 'solar_amber'
  | 'sakura_dawn'
  | 'tropical_macaw'
  | 'celestial_indigo';

export type KairoHatId =
  | 'none'
  | 'sprout'
  | 'headband'
  | 'visor'
  | 'beret'
  | 'flower_crown'
  | 'wizard'
  | 'laurel'
  | 'royal_crown';

export type KairoAuraId =
  | 'none'
  | 'pulse_emerald'
  | 'firefly_glade'
  | 'orbit_sparks'
  | 'aurora_veil'
  | 'petal_breeze'
  | 'flame_halo'
  | 'cosmic_rings';

export interface KairoShopState {
  spentPoints: number;
  unlockedIds: string[];
  equippedSkin: KairoSkinId;
  equippedHat: KairoHatId;
  equippedAura: KairoAuraId;
}

export interface GamificationState {
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  bonusXp: number;
  claimedQuestDates: string[];
  extraFreezeShields: number;
  adRewards?: AdRewardQuotaState;
  aiScanUnlocks?: AiScanUnlockQuotaState;
  kairoShop?: KairoShopState;
}

export interface UserProfile {
  id: number;
  userId: number;
  username: string | null;
  firstName: string;
  lastName: string;
  fullName: string;
  age: number | null;
  heightCm: number | null;
  weightKg: number | null;
  referralSource: string;
  referredBy: string;
  promoCode: string;
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string | null;
  streakFreezeWeek: string | null;
  streakFreezeUsedOn: string | null;
  currency: string;
  planTier: PlanTier;
  onboardingCompleted: boolean;
  activePillars: Pillar[];
  timezone: string;
  preferredLanguage: AppLanguage;
}

export type DashboardWidgetId =
  | 'streak_header'
  | 'today_summary'
  | 'daily_affirmation'
  | 'daily_quests'
  | 'smart_checkin'
  | 'focus_execution'
  | 'streak_calendar'
  | 'cross_pillar_insights'
  | 'weekly_progress'
  | 'progress_share'
  | 'friends_leaderboard';

export type DashboardWidgetZone = 'top' | 'main' | 'sidebar';

export interface DashboardWidgetConfig {
  id: DashboardWidgetId;
  visible: boolean;
  zone: DashboardWidgetZone;
  order: number;
}

export interface DashboardLayoutConfig {
  widgets: DashboardWidgetConfig[];
}

export interface UserPreferences {
  id: number;
  userId: number;
  weightUnit: string;
  heightUnit: string;
  sleepGoalHours: number;
  weeklyWorkTargetHours: number;
  weeklyStudyTargetHours: number;
  yearlyBooksGoal: number;
  monthlyReadingGoalPages: number;
  dailyCalorieTarget: number;
  dailyProteinTarget: number;
  dailyCarbsTarget: number;
  dailyFatTarget: number;
  weeklyWorkoutTarget: number;
  fitnessGoal: string;
  trainingExperience: string;
  availableEquipment: string;
  dietaryPreferences: string;
  allergies: string;
  mentalFocusMetrics: string[];
  accessibilitySettings: AccessibilitySettings;
  pillarScoring?: PillarScoringSettings;
  reminderSettings?: ReminderSettings;
  securitySettings?: SecuritySettings;
  gamificationState?: GamificationState;
  debtPayoffConfig?: DebtPayoffConfig;
  dashboardLayout?: DashboardLayoutConfig;
}

export interface GoalItem {
  id: number;
  pillar: GoalPillar;
  title: string;
  description: string;
  startingValue: number;
  targetValue: number;
  currentValue: number;
  unit: string;
  targetDate: string;
  status: string;
  priority: string;
  evidenceNotes: string;
}

export interface MilestoneItem {
  id: number;
  goalId: number;
  title: string;
  targetValue: number | null;
  targetDate: string | null;
  completed: boolean;
}

export interface TaskItem {
  id: number;
  goalId: number | null;
  pillar: string;
  title: string;
  dueDate: string | null;
  priority: string;
  estimatedMinutes: number;
  completed: boolean;
}

export interface NetWorthItem {
  id: number;
  itemType: 'asset' | 'liability';
  name: string;
  category: string;
  amountCents: number;
}

export type DebtPayoffStrategy = 'avalanche' | 'snowball';

export interface DebtPayoffConfig {
  strategy: DebtPayoffStrategy;
  extraMonthlyCents: number;
}

export interface DebtAccountItem {
  id: number;
  name: string;
  category: string;
  balanceCents: number;
  aprBps: number;
  minPaymentCents: number;
  active: boolean;
}

export type RecurringFrequency = 'monthly' | 'weekly' | 'yearly';

export interface RecurringRuleItem {
  id: number;
  type: 'income' | 'expense';
  category: string;
  amountCents: number;
  description: string;
  frequency: RecurringFrequency;
  dayOfMonth: number;
  startDate: string;
  nextRunDate: string;
  lastRunDate: string | null;
  endDate: string | null;
  isSubscription: boolean;
  active: boolean;
  autoPost: boolean;
}

export interface TransactionItem {
  id: number;
  type: 'income' | 'expense';
  category: string;
  amountCents: number;
  description: string;
  occurredOn: string;
  isRecurring: boolean;
  recurringInterval: string | null;
  recurringRuleId?: number | null;
}

export interface BudgetItem {
  id: number;
  category: string;
  monthlyLimitCents: number;
  monthKey: string;
}

export interface SavingsGoalItem {
  id: number;
  name: string;
  category: string;
  targetAmountCents: number;
  currentAmountCents: number;
  monthlyContributionCents: number;
  targetDate: string;
}

export interface InvestmentHoldingItem {
  id: number;
  portfolioId: number;
  assetName: string;
  ticker: string;
  assetType: string;
  quantity: number;
  avgPurchasePriceCents: number;
  currentPriceCents: number;
  purchaseDate: string;
}

export interface WorkoutProgramItem {
  id: number;
  name: string;
  goal: string;
  daysPerWeek: number;
  scheduleJson: Array<{
    day: string;
    focus: string;
    exercises: Array<{
      name: string;
      muscleGroup: string;
      equipment: string;
      sets: number;
      reps: string;
      targetWeightKg?: number;
      restSeconds?: number;
    }>;
  }>;
  isActive: boolean;
}

export type WorkoutSetType = 'normal' | 'warmup' | 'dropset' | 'restpause' | 'failure' | 'myoreps';

export interface WorkoutSetItem {
  id: number;
  workoutId: number;
  exerciseName: string;
  muscleGroup: string;
  setNumber: number;
  reps: number;
  weightKg: number;
  durationSeconds: number;
  restSeconds: number;
  setType?: WorkoutSetType;
  rpe?: number | null;
  supersetGroup?: string;
  isPr: boolean;
  notes: string;
}

export interface WorkoutItem {
  id: number;
  programId: number | null;
  title: string;
  performedOn: string;
  durationMinutes: number;
  totalVolume: number;
  notes: string;
  sets?: WorkoutSetItem[];
}

export interface ExerciseItem {
  id: number;
  name: string;
  muscleGroup: string;
  equipment: string;
  notes: string;
  isCustom: boolean;
}

export type FoodUnit = 'g' | 'ml' | 'oz' | 'serving';

export interface MicronutrientProfile {
  vitaminAMcg: number;
  vitaminCMg: number;
  vitaminDMcg: number;
  vitaminEMg: number;
  vitaminB12Mcg: number;
  folateMcg: number;
  calciumMg: number;
  ironMg: number;
  magnesiumMg: number;
  potassiumMg: number;
  zincMg: number;
  sodiumMg: number;
}

export interface NutritionDetail {
  foodId?: string;
  category?: string;
  illustrationKey?: string;
  baseGrams: number;
  loggedGrams: number;
  quantity: number;
  unit: FoodUnit;
  servingLabel?: string;
  sugarG: number;
  complexCarbsG: number;
  saturatedFatG: number;
  monounsaturatedFatG: number;
  polyunsaturatedFatG: number;
  omega3G: number;
  cholesterolMg: number;
  waterG: number;
  antioxidantPct: number;
  glycemicIndex?: number;
  micronutrients: MicronutrientProfile;
}

export interface NutritionEntryItem {
  id: number;
  loggedOn: string;
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  foodName: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number;
  waterMl: number;
  notes: string;
  nutritionDetail?: NutritionDetail | null;
}

export interface MealPlanItem {
  id: number;
  dayOfWeek: string;
  mealType: string;
  mealName: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  ingredients: string[];
  isFavorite: boolean;
}

export interface CustomFoodItem {
  id: number;
  name: string;
  brand: string;
  category: string;
  servingSize: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number;
  language: string;
  aliasesJson: string[];
  isFavorite: boolean;
  nutritionDetail?: NutritionDetail | null;
}

export interface RecipeIngredient {
  name: string;
  amount: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
}

export interface RecipeItem {
  id: number;
  title: string;
  category: string;
  cuisine: string;
  servings: number;
  prepMinutes: number;
  caloriesPerServing: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number;
  ingredientsJson: RecipeIngredient[];
  instructions: string;
  language: string;
  isFavorite: boolean;
}

export interface BodyMeasurementItem {
  id: number;
  measuredOn: string;
  weightKg: number | null;
  waistCm: number | null;
  chestCm: number | null;
  armCm: number | null;
  cardioMetric: string;
  notes: string;
}

export interface WorkSessionItem {
  id: number;
  projectTitle: string;
  category: string;
  durationMinutes: number;
  deliverable: string;
  isCompletedProject: boolean;
  sessionDate: string;
  notes: string;
}

export interface StudySessionItem {
  id: number;
  subject: string;
  topic: string;
  durationMinutes: number;
  lessonsCompleted: number;
  distractionNotes: string;
  sessionDate: string;
  notes: string;
}

export interface BookItem {
  id: number;
  title: string;
  author: string;
  totalPages: number;
  pagesRead: number;
  status: 'reading' | 'completed' | 'queued';
  keyTakeaways: string;
  startedOn: string | null;
  completedOn: string | null;
}

export interface ReadingSessionItem {
  id: number;
  bookId: number;
  pagesRead: number;
  durationMinutes: number;
  sessionDate: string;
  notes: string;
}

export interface SleepEntryItem {
  id: number;
  sleepDate: string;
  bedtime: string;
  wakeTime: string;
  durationHours: number;
  qualityRating: number;
  notes: string;
}

export interface HabitItem {
  id: number;
  pillar: string;
  name: string;
  frequencyTargetPerWeek: number;
  isActive: boolean;
}

export interface HabitCompletionItem {
  id: number;
  habitId: number;
  completedOn: string;
  notes: string;
}

export interface UserAchievementItem {
  id: number;
  badgeKey: string;
  unlockedAt: string;
}

export interface WeeklyReviewItem {
  id: number;
  weekStartDate: string;
  wentWell: string;
  didNotGoWell: string;
  blockers: string;
  nextWeekChanges: string;
  snapshotJson: Record<string, unknown>;
  createdAt: string;
}

export interface JournalEntryItem {
  id: number;
  entryDate: string;
  promptKey: string;
  promptText: string;
  promptTheme: string;
  content: string;
  moodRating: number | null;
  wordCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface DailyAffirmationItem {
  id: number;
  affirmationDate: string;
  text: string;
  createdAt: string;
  updatedAt: string;
}

export interface BootstrapHistoricalXpByDomain {
  economic: number;
  physical: number;
  mental: number;
  tasks: number;
  affirmations: number;
}

export interface BootstrapCounts {
  transactions: number;
  workouts: number;
  nutritionEntries: number;
  bodyMeasurements: number;
  workSessions: number;
  studySessions: number;
  readingSessions: number;
  sleepEntries: number;
  habitCompletions: number;
  journalEntries: number;
  weeklyReviews: number;
  completedTasks: number;
}

export interface BootstrapMeta {
  windowDays: number;
  cutoffIso: string;
  counts: BootstrapCounts;
  historicalXpByDomain: BootstrapHistoricalXpByDomain;
  loadedDomains: {
    economic: boolean;
    physical: boolean;
    mental: boolean;
    reviews: boolean;
  };
}

export interface PaginatedHistoryResponse<T> {
  items: T[];
  nextCursor: string | null;
  hasMore: boolean;
}

export interface WorkspaceSummaryPayload {
  profile: UserProfile;
  preferences: UserPreferences;
  streakSummary: StreakSummary;
  achievements: UserAchievementItem[];
  friendsLeaderboard: FriendLeaderboardEntry[];
  incomingNudges: IncomingNudgeItem[];
  subscription: SubscriptionSummary;
  billingCapabilities: BillingConfigStatus;
  bootstrapMeta?: BootstrapMeta;
}

export interface BootstrapPayload {
  user: {
    id: number;
    email: string;
    displayName: string | null;
    avatarUrl: string | null;
  };
  profile: UserProfile;
  preferences: UserPreferences;
  goals: GoalItem[];
  milestones: MilestoneItem[];
  tasks: TaskItem[];
  netWorthItems: NetWorthItem[];
  debtAccounts?: DebtAccountItem[];
  transactions: TransactionItem[];
  recurringRules?: RecurringRuleItem[];
  budgets: BudgetItem[];
  savingsGoals: SavingsGoalItem[];
  holdings: InvestmentHoldingItem[];
  workoutPrograms: WorkoutProgramItem[];
  workouts: WorkoutItem[];
  exercises: ExerciseItem[];
  nutritionEntries: NutritionEntryItem[];
  customFoods: CustomFoodItem[];
  recipes: RecipeItem[];
  mealPlans: MealPlanItem[];
  bodyMeasurements: BodyMeasurementItem[];
  workSessions: WorkSessionItem[];
  studySessions: StudySessionItem[];
  books: BookItem[];
  readingSessions: ReadingSessionItem[];
  sleepEntries: SleepEntryItem[];
  habits: HabitItem[];
  habitCompletions: HabitCompletionItem[];
  achievements: UserAchievementItem[];
  weeklyReviews: WeeklyReviewItem[];
  journalEntries: JournalEntryItem[];
  dailyAffirmations: DailyAffirmationItem[];
  streakSummary: StreakSummary;
  friendsLeaderboard: FriendLeaderboardEntry[];
  incomingNudges: IncomingNudgeItem[];
  subscription: SubscriptionSummary;
  billingCapabilities: BillingConfigStatus;
  webauthnCredentials?: WebAuthnCredentialSummary[];
  isAdmin?: boolean;
  bootstrapMeta?: BootstrapMeta;
}

export type AffiliateCreatorStatus = 'active' | 'paused' | 'revoked';
export type AffiliatePayoutMethod = 'stripe_connect' | 'paypal' | 'manual';
export type AffiliateCommissionStatus = 'pending_hold' | 'eligible' | 'paid' | 'voided_refunded';
export type AffiliatePayoutBatchStatus = 'ready' | 'processing' | 'paid' | 'failed';

export interface AffiliateCreatorSummary {
  id: number;
  userId: number | null;
  creatorName: string;
  email: string;
  referralCode: string;
  compCode: string;
  compRedeemed: boolean;
  compRedeemedAt: string | null;
  commissionCents: number;
  refundHoldDays: number;
  payoutMethod: AffiliatePayoutMethod;
  payoutDestination: string;
  stripeConnectAccountId: string;
  stripeConnectOnboarded: boolean;
  stripePromoCodeId: string;
  status: AffiliateCreatorStatus;
  isVipCreator?: boolean;
  createdAt: string;
}

export interface AffiliateMonthlySummary {
  monthKey: string;
  annualConversions: number;
  pendingHoldCount: number;
  pendingHoldCents: number;
  eligibleCount: number;
  eligibleCents: number;
  paidCount: number;
  paidCents: number;
  voidedRefundCount: number;
  totalEarnedCents: number;
  batchStatus: AffiliatePayoutBatchStatus | 'unbatched';
}

export interface AffiliateCommissionRecord {
  id: number;
  creatorId: number;
  referralCode: string;
  provider: 'stripe' | 'paypal' | 'revenuecat' | 'paddle';
  grossAmountCents: number;
  commissionCents: number;
  currency: string;
  status: AffiliateCommissionStatus;
  occurredAt: string;
  holdUntil: string;
  payoutMonth: string;
  payoutBatchId: number | null;
  voidReason: string;
}

export interface AffiliatePayoutBatchRecord {
  id: number;
  creatorId: number;
  creatorName?: string;
  referralCode?: string;
  payoutDestination?: string;
  payoutMonth: string;
  totalCents: number;
  commissionCount: number;
  method: AffiliatePayoutMethod;
  status: AffiliatePayoutBatchStatus;
  externalTransferId: string;
  notes: string;
  paidAt: string | null;
  createdAt: string;
}

export interface AffiliatePortalResponse {
  creator: AffiliateCreatorSummary | null;
  stats: {
    totalReferrals: number;
    uniquePayingUsers: number;
    otherPaidSignups: number;
    grossRevenueCents: number;
    annualConversions: number;
    pendingHoldCount: number;
    pendingHoldCents: number;
    eligibleCount: number;
    eligibleCents: number;
    paidCents: number;
    voidedRefundCount: number;
  };
  monthlyBreakdown: AffiliateMonthlySummary[];
  commissions: AffiliateCommissionRecord[];
  payouts: AffiliatePayoutBatchRecord[];
  stripeConnectAvailable: boolean;
}

export interface AdminAffiliateCreatorRow extends AffiliateCreatorSummary {
  totalReferrals: number;
  payingUsersCount: number;
  grossRevenueCents: number;
  annualConversions: number;
  pendingHoldCents: number;
  eligibleCents: number;
  paidCents: number;
  voidedRefundCount: number;
}

export interface AdminAffiliateCommissionRow extends AffiliateCommissionRecord {
  creatorName: string;
  referredUserId: number | null;
  referredUserName: string;
  referredUserEmail: string;
}

export interface AdminAffiliatesResponse {
  currentMonthKey: string;
  summary: {
    activeCreators: number;
    redeemedCreators: number;
    totalReferrals: number;
    uniquePayingUsers: number;
    grossRevenueCents: number;
    pendingHoldCents: number;
    eligibleForPayoutCents: number;
    paidTotalCents: number;
    voidedRefundCount: number;
  };
  creators: AdminAffiliateCreatorRow[];
  recentCommissions: AdminAffiliateCommissionRow[];
  payoutBatches: AffiliatePayoutBatchRecord[];
  stripeConnectReady: boolean;
  paypalPayoutsReady: boolean;
  paypalMode: 'unconfigured' | 'sandbox' | 'live';
  cronSecretConfigured: boolean;
}

export interface SubscriptionSummary {
  provider: BillingProvider;
  planInterval: BillingInterval;
  status: BillingStatus;
  currency: string;
  amountCents: number;
  productId: string;
  trialEndsAt: string | null;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
  lastSyncedAt: string | null;
}

export interface BillingConfigStatus {
  paddleCheckoutEnabled: boolean;
  paddleWebhookEnabled: boolean;
  paddleMode: 'unconfigured' | 'sandbox' | 'live';
  hasPaddleApiKey: boolean;
  hasPaddleClientToken: boolean;
  paddleClientToken: string;
  hasPaddleWebhookSecret: boolean;
  hasPaddleMonthlyPrice: boolean;
  hasPaddleAnnualPrice: boolean;
  stripeCheckoutEnabled: boolean;
  stripeExpressCheckoutEnabled: boolean;
  stripeWebhookEnabled: boolean;
  paypalCheckoutEnabled: boolean;
  paypalWebhookEnabled: boolean;
  revenuecatWebhookEnabled: boolean;
  nativeIosEnabled: boolean;
  nativeAndroidEnabled: boolean;
  stripeMode: 'unconfigured' | 'test' | 'live';
  paypalMode: 'unconfigured' | 'sandbox' | 'live';
  hasStripeSecretKey: boolean;
  hasStripePublishableKey: boolean;
  stripePublishableKey: string;
  hasStripeMonthlyPrice: boolean;
  hasStripeAnnualPrice: boolean;
  hasStripeWebhookSecret: boolean;
  hasPaypalClientId: boolean;
  hasPaypalClientSecret: boolean;
  hasPaypalWebhookId: boolean;
  hasPaypalMonthlyPlan: boolean;
  hasPaypalAnnualPlan: boolean;
  hasRevenuecatSecretApiKey: boolean;
  publicAppUrlConfigured: boolean;
  appUrl: string;
}

export interface ProviderConnectionTestResult {
  configured: boolean;
  connected: boolean;
  mode: 'unconfigured' | 'test' | 'sandbox' | 'live';
  message: string;
  webhookConfigured: boolean;
}

export interface BillingConnectionsTestResponse {
  checkedAt: string;
  paddle: ProviderConnectionTestResult;
  stripe: ProviderConnectionTestResult;
  paypal: ProviderConnectionTestResult;
}

export interface StreakCalendarDayActivity {
  date: string;
  nutritionDone: boolean;
  workoutDone: boolean;
  tasksDone: boolean;
  habitCount: number;
}

export interface StreakSummary {
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string | null;
  todayNutritionDone: boolean;
  todayWorkoutDone: boolean;
  todayTasksDone: boolean;
  todayGoalsCompleted: number;
  freezeAvailableThisWeek: boolean;
  freezeUsedOn: string | null;
  calendarActivity?: StreakCalendarDayActivity[];
}

export interface FriendLeaderboardEntry {
  userId: number;
  username: string;
  displayName: string;
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string | null;
  isCurrentUser: boolean;
}

export interface IncomingNudgeItem {
  id: number;
  fromUserId: number;
  fromName: string;
  fromUsername: string;
  message: string;
  createdAt: string;
}

export interface SmartAssistantMeal {
  name: string;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fats_g: number;
}

export interface SmartAssistantWorkout {
  exercise: string;
  sets_or_duration: string;
}

export interface SmartAssistantTask {
  title: string;
  status: 'pending' | 'completed';
}

export interface SmartAssistantTransaction {
  type: 'income' | 'expense';
  category: string;
  amountCents: number;
  description: string;
}

export interface SmartAssistantResult {
  logged_items: {
    meals: SmartAssistantMeal[];
    workouts: SmartAssistantWorkout[];
    tasks: SmartAssistantTask[];
    transactions: SmartAssistantTransaction[];
  };
  readiness_score: number;
  headline: string;
  smart_insight: string;
  share_card: string;
}

export interface BarcodeProductInfo {
  barcode: string;
  productName: string;
  brand: string;
  servingLabel: string;
  servingGrams: number;
  caloriesPer100g: number;
  proteinPer100g: number;
  carbsPer100g: number;
  fatPer100g: number;
  fiberPer100g: number;
  sugarPer100g: number;
  saturatedFatPer100g: number;
  sodiumMgPer100g: number;
  imageUrl?: string | null;
}

export interface WorkspacePatch {
  profile?: UserProfile;
  preferences?: UserPreferences;
  tasks?: TaskItem[];
  transactions?: TransactionItem[];
  workouts?: WorkoutItem[];
  nutritionEntries?: NutritionEntryItem[];
  bodyMeasurements?: BodyMeasurementItem[];
  workSessions?: WorkSessionItem[];
  studySessions?: StudySessionItem[];
  readingSessions?: ReadingSessionItem[];
  sleepEntries?: SleepEntryItem[];
  habitCompletions?: HabitCompletionItem[];
  journalEntries?: JournalEntryItem[];
  weeklyReviews?: WeeklyReviewItem[];
  dailyAffirmations?: DailyAffirmationItem[];
  achievements?: UserAchievementItem[];
  streakSummary?: StreakSummary;
  friendsLeaderboard?: FriendLeaderboardEntry[];
  incomingNudges?: IncomingNudgeItem[];
  subscription?: SubscriptionSummary;
  billingCapabilities?: BillingConfigStatus;
  webauthnCredentials?: WebAuthnCredentialSummary[];
  counts?: BootstrapCounts;
  historicalXpByDomain?: BootstrapHistoricalXpByDomain;
  bootstrapMeta?: BootstrapMeta;
}

export interface SmartAssistantCheckInResponse {
  assistant: SmartAssistantResult;
  workspacePatch: WorkspacePatch;
}
