import { z } from 'zod';
import { sanitizeMultilineText, sanitizeSingleLineText } from '../security/sanitize.ts';

const safeLine = (max: number, min = 0) =>
  z
    .string()
    .max(max * 2)
    .transform((v) => sanitizeSingleLineText(v, max))
    .refine((v) => v.length >= min, {
      message: `Must contain at least ${min} valid character(s).`,
    });

const safeBlock = (max: number) =>
  z
    .string()
    .max(max * 2)
    .transform((v) => sanitizeMultilineText(v, max));

export const onboardingSchema = z.object({
  username: z.string().trim().max(32).transform((v) => sanitizeSingleLineText(v, 32)).optional(),
  firstName: safeLine(60).optional().default(''),
  lastName: safeLine(60).optional().default(''),
  fullName: safeLine(120).optional().default(''),
  age: z.number().int().min(13).max(110).nullable().optional(),
  heightCm: z.number().min(80).max(260).nullable().optional(),
  weightKg: z.number().min(25).max(350).nullable().optional(),
  weightUnit: z.enum(['kg', 'lbs']).optional(),
  heightUnit: z.enum(['cm', 'in']).optional(),
  referralSource: z.string().trim().max(120).optional().default(''),
  referredBy: z.string().trim().max(40).optional().default(''),
  promoCode: z.string().trim().max(40).optional().default(''),
  currency: z.string().min(3).max(5).default('USD'),
  preferredLanguage: z.enum(['es', 'en', 'pt', 'fr', 'de', 'it']).optional(),
  timezone: z.string().max(60).optional(),
  activePillars: z.array(z.enum(['economic', 'physical', 'mental'])).min(1),
  fitnessGoal: z.string().max(120).optional(),
  trainingExperience: z.string().max(60).optional(),
  availableEquipment: z.string().max(120).optional(),
  weeklyWorkoutTarget: z.number().int().min(1).max(14).optional(),
  dietaryPreferences: z.string().max(240).optional(),
  sleepGoalHours: z.number().min(4).max(12).optional(),
  weeklyStudyTargetHours: z.number().min(0).max(80).optional(),
  weeklyWorkTargetHours: z.number().min(0).max(90).optional(),
  yearlyBooksGoal: z.number().int().min(0).max(200).optional(),
  seedSampleGoal: z
    .object({
      savingsName: z.string().max(120).optional(),
      savingsTargetCents: z.number().int().nonnegative().max(100_000_000_000).optional(),
      monthlyInvestmentCents: z.number().int().nonnegative().max(10_000_000_000).optional(),
    })
    .optional(),
  starterHabits: z
    .array(
      z.object({
        name: z.string().trim().min(1).max(100),
        pillar: z.enum(['economic', 'physical', 'mental']),
      })
    )
    .max(6)
    .optional(),
  awardWelcomeXp: z.boolean().optional(),
});

export const goalCreateSchema = z.object({
  pillar: z.enum(['economic', 'physical', 'mental', 'integrated']),
  title: safeLine(160, 1),
  description: safeBlock(1000).optional().default(''),
  startingValue: z.number().default(0),
  targetValue: z.number().positive(),
  currentValue: z.number().default(0),
  unit: safeLine(40, 1).default('units'),
  targetDate: z.string().min(4).max(20),
  priority: z.enum(['high', 'medium', 'low']).default('high'),
  evidenceNotes: safeBlock(500).optional().default(''),
});

export const taskCreateSchema = z.object({
  goalId: z.number().int().nullable().optional(),
  pillar: z.enum(['economic', 'physical', 'mental', 'integrated']).default('mental'),
  title: safeLine(200, 1),
  dueDate: z.string().nullable().optional(),
  priority: z.enum(['high', 'medium', 'low']).default('medium'),
  estimatedMinutes: z.number().int().min(5).max(480).default(30),
});

export const transactionCreateSchema = z.object({
  type: z.enum(['income', 'expense']),
  category: safeLine(60, 1),
  amountCents: z.number().int().positive().max(100_000_000_000),
  description: safeLine(240).optional().default(''),
  occurredOn: z.string().min(8).max(20),
  isRecurring: z.boolean().optional().default(false),
  recurringInterval: z.enum(['monthly', 'weekly', 'yearly']).nullable().optional(),
});

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export const recurringRuleCreateSchema = z.object({
  type: z.enum(['income', 'expense']),
  category: safeLine(60, 1),
  amountCents: z.number().int().positive().max(100_000_000_000),
  description: safeLine(240).optional().default(''),
  frequency: z.enum(['monthly', 'weekly', 'yearly']).default('monthly'),
  dayOfMonth: z.number().int().min(1).max(31).optional(),
  startDate: z.string().regex(ISO_DATE_RE),
  endDate: z.string().regex(ISO_DATE_RE).nullable().optional(),
  isSubscription: z.boolean().optional().default(false),
  active: z.boolean().optional().default(true),
  autoPost: z.boolean().optional().default(true),
});

export const recurringRuleUpdateSchema = z
  .object({
    type: z.enum(['income', 'expense']).optional(),
    category: safeLine(60, 1).optional(),
    amountCents: z.number().int().positive().max(100_000_000_000).optional(),
    description: safeLine(240).optional(),
    frequency: z.enum(['monthly', 'weekly', 'yearly']).optional(),
    dayOfMonth: z.number().int().min(1).max(31).optional(),
    nextRunDate: z.string().regex(ISO_DATE_RE).optional(),
    endDate: z.string().regex(ISO_DATE_RE).nullable().optional(),
    isSubscription: z.boolean().optional(),
    active: z.boolean().optional(),
    autoPost: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field is required',
  });

export const budgetCreateSchema = z.object({
  category: z.string().min(1).max(60),
  monthlyLimitCents: z.number().int().positive().max(100_000_000_000),
  monthKey: z.string().regex(/^\d{4}-\d{2}$/),
});

export const savingsGoalCreateSchema = z.object({
  name: z.string().min(1).max(120),
  category: z.string().min(1).max(60).default('General'),
  targetAmountCents: z.number().int().positive().max(100_000_000_000),
  currentAmountCents: z.number().int().min(0).max(100_000_000_000).default(0),
  monthlyContributionCents: z.number().int().min(0).max(10_000_000_000).default(0),
  targetDate: z.string().min(8).max(20),
});

export const netWorthItemSchema = z.object({
  itemType: z.enum(['asset', 'liability']),
  name: z.string().min(1).max(120),
  category: z.string().min(1).max(60),
  amountCents: z.number().int().min(0).max(1_000_000_000_000),
});

export const netWorthItemUpdateSchema = z
  .object({
    itemType: z.enum(['asset', 'liability']).optional(),
    name: z.string().trim().min(1).max(120).optional(),
    category: z.string().trim().min(1).max(60).optional(),
    amountCents: z.number().int().min(0).max(1_000_000_000_000).optional(),
  })
  .refine(
    (data) =>
      data.itemType !== undefined ||
      data.name !== undefined ||
      data.category !== undefined ||
      data.amountCents !== undefined,
    { message: 'At least one field is required' }
  );

export const debtAccountCreateSchema = z.object({
  name: safeLine(120, 1),
  category: safeLine(60, 1).default('Credit Card'),
  balanceCents: z.number().int().positive().max(1_000_000_000_000),
  aprBps: z.number().int().min(0).max(9999),
  minPaymentCents: z.number().int().positive().max(100_000_000_000),
  active: z.boolean().optional().default(true),
});

export const debtAccountUpdateSchema = z
  .object({
    name: safeLine(120, 1).optional(),
    category: safeLine(60, 1).optional(),
    balanceCents: z.number().int().nonnegative().max(1_000_000_000_000).optional(),
    aprBps: z.number().int().min(0).max(9999).optional(),
    minPaymentCents: z.number().int().positive().max(100_000_000_000).optional(),
    active: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field is required',
  });

export const debtPayoffConfigSchema = z.object({
  strategy: z.enum(['avalanche', 'snowball']),
  extraMonthlyCents: z.number().int().min(0).max(100_000_000_000),
});

export const holdingCreateSchema = z.object({
  assetName: z.string().min(1).max(120),
  ticker: z.string().min(1).max(20),
  assetType: z.enum(['ETF', 'Index Fund', 'Stock', 'Bond', 'Cash', 'Other']),
  quantity: z.number().positive(),
  avgPurchasePriceCents: z.number().int().nonnegative().max(100_000_000_000),
  currentPriceCents: z.number().int().nonnegative().max(100_000_000_000),
  purchaseDate: z.string().min(8).max(20),
});

export const workoutCreateSchema = z.object({
  programId: z.number().int().nullable().optional(),
  title: z.string().min(1).max(120),
  performedOn: z.string().min(8).max(20),
  durationMinutes: z.number().int().min(1).max(600),
  notes: z.string().max(500).optional().default(''),
  sets: z
    .array(
      z.object({
        exerciseName: z.string().min(1).max(120),
        muscleGroup: z.string().min(1).max(60),
        setNumber: z.number().int().min(1),
        reps: z.number().int().min(0),
        weightKg: z.number().min(0),
        durationSeconds: z.number().int().min(0).optional().default(0),
        restSeconds: z.number().int().min(0).optional().default(90),
        setType: z.enum(['normal', 'warmup', 'dropset', 'restpause', 'failure', 'myoreps']).optional().default('normal'),
        rpe: z.number().min(5).max(10).nullable().optional().default(null),
        supersetGroup: z.string().max(12).optional().default(''),
        isPr: z.boolean().optional().default(false),
        notes: z.string().max(240).optional().default(''),
      })
    )
    .default([]),
});

export const micronutrientProfileSchema = z.object({
  vitaminAMcg: z.number().min(0).max(50000).default(0),
  vitaminCMg: z.number().min(0).max(10000).default(0),
  vitaminDMcg: z.number().min(0).max(1000).default(0),
  vitaminEMg: z.number().min(0).max(2000).default(0),
  vitaminB12Mcg: z.number().min(0).max(2000).default(0),
  folateMcg: z.number().min(0).max(10000).default(0),
  calciumMg: z.number().min(0).max(10000).default(0),
  ironMg: z.number().min(0).max(500).default(0),
  magnesiumMg: z.number().min(0).max(5000).default(0),
  potassiumMg: z.number().min(0).max(20000).default(0),
  zincMg: z.number().min(0).max(500).default(0),
  sodiumMg: z.number().min(0).max(30000).default(0),
});

export const nutritionDetailSchema = z.object({
  foodId: z.string().max(100).optional(),
  category: z.string().max(60).optional(),
  illustrationKey: z.string().max(80).optional(),
  baseGrams: z.number().positive().max(20000).default(100),
  loggedGrams: z.number().min(0).max(20000).default(100),
  quantity: z.number().min(0).max(20000).default(100),
  unit: z.enum(['g', 'ml', 'oz', 'serving']).default('g'),
  servingLabel: z.string().max(80).optional(),
  sugarG: z.number().min(0).max(1500).default(0),
  complexCarbsG: z.number().min(0).max(1500).default(0),
  saturatedFatG: z.number().min(0).max(1000).default(0),
  monounsaturatedFatG: z.number().min(0).max(1000).default(0),
  polyunsaturatedFatG: z.number().min(0).max(1000).default(0),
  omega3G: z.number().min(0).max(500).default(0),
  cholesterolMg: z.number().min(0).max(10000).default(0),
  waterG: z.number().min(0).max(15000).default(0),
  antioxidantPct: z.number().min(0).max(100).default(0),
  glycemicIndex: z.number().min(0).max(120).optional(),
  micronutrients: micronutrientProfileSchema.default({
    vitaminAMcg: 0,
    vitaminCMg: 0,
    vitaminDMcg: 0,
    vitaminEMg: 0,
    vitaminB12Mcg: 0,
    folateMcg: 0,
    calciumMg: 0,
    ironMg: 0,
    magnesiumMg: 0,
    potassiumMg: 0,
    zincMg: 0,
    sodiumMg: 0,
  }),
});

export const nutritionCreateSchema = z.object({
  loggedOn: z.string().min(8).max(20),
  mealType: z.enum(['breakfast', 'lunch', 'dinner', 'snack']),
  foodName: safeLine(160, 1),
  calories: z.number().int().min(0).max(15000),
  proteinG: z.number().min(0).max(1000).default(0),
  carbsG: z.number().min(0).max(1500).default(0),
  fatG: z.number().min(0).max(1000).default(0),
  fiberG: z.number().min(0).max(500).default(0),
  waterMl: z.number().int().min(0).max(15000).default(0),
  notes: safeLine(240).optional().default(''),
  nutritionDetail: nutritionDetailSchema.nullable().optional().default(null),
});

export const nutritionUpdateSchema = nutritionCreateSchema.partial();

export const nutritionBatchCreateSchema = z.object({
  items: z.array(nutritionCreateSchema).min(1).max(40),
});

export const nutritionClearSchema = z.object({
  loggedOn: z.string().min(8).max(20),
  mealType: z.enum(['breakfast', 'lunch', 'dinner', 'snack']).optional(),
});

export const nutritionAnalyzeSchema = z
  .object({
    description: safeBlock(600).optional().default(''),
    imageBase64: z.string().max(7_000_000).optional(),
    mimeType: z.enum(['image/jpeg', 'image/png', 'image/webp']).optional().default('image/jpeg'),
    mealType: z.enum(['breakfast', 'lunch', 'dinner', 'snack']).optional().default('lunch'),
    language: z.enum(['es', 'en', 'pt', 'fr', 'de', 'it']).optional().default('en'),
  })
  .refine((v) => Boolean(v.description.trim() || v.imageBase64), {
    message: 'Provide a meal description or photo to analyze.',
  });

export const customFoodCreateSchema = z.object({
  name: safeLine(160, 1),
  brand: safeLine(80).optional().default(''),
  category: safeLine(60, 1).optional().default('custom'),
  servingSize: safeLine(80, 1).default('100g'),
  calories: z.number().int().min(0).max(10000),
  proteinG: z.number().min(0).max(500).default(0),
  carbsG: z.number().min(0).max(1000).default(0),
  fatG: z.number().min(0).max(500).default(0),
  fiberG: z.number().min(0).max(200).default(0),
  language: z.enum(['es', 'en', 'pt', 'fr', 'de', 'it']).optional().default('en'),
  aliasesJson: z.array(safeLine(80)).max(20).optional().default([]),
  nutritionDetail: nutritionDetailSchema.nullable().optional().default(null),
  isFavorite: z.boolean().optional().default(false),
});

export const recipeCreateSchema = z.object({
  title: safeLine(160, 1),
  category: z.enum(['breakfast', 'lunch', 'dinner', 'snack', 'smoothie', 'salad', 'high-protein']).default('lunch'),
  cuisine: safeLine(60).optional().default('International'),
  servings: z.number().int().min(1).max(24).default(1),
  prepMinutes: z.number().int().min(1).max(480).default(15),
  caloriesPerServing: z.number().int().min(0).max(10000),
  proteinG: z.number().min(0).max(500).default(0),
  carbsG: z.number().min(0).max(1000).default(0),
  fatG: z.number().min(0).max(500).default(0),
  fiberG: z.number().min(0).max(200).default(0),
  ingredientsJson: z
    .array(
      z.object({
        name: safeLine(120, 1),
        amount: safeLine(60).default('1 portion'),
        calories: z.number().min(0).max(5000).default(0),
        proteinG: z.number().min(0).max(300).default(0),
        carbsG: z.number().min(0).max(500).default(0),
        fatG: z.number().min(0).max(300).default(0),
      })
    )
    .max(40)
    .default([]),
  instructions: safeBlock(2500).optional().default(''),
  language: z.enum(['es', 'en', 'pt', 'fr', 'de', 'it']).optional().default('en'),
  isFavorite: z.boolean().optional().default(false),
});

export const settingsUpdateSchema = z.object({
  profile: z
    .object({
      firstName: z.string().trim().max(60).optional(),
      lastName: z.string().trim().max(60).optional(),
      fullName: z.string().max(120).optional(),
      age: z.number().int().min(13).max(110).nullable().optional(),
      heightCm: z.number().min(80).max(260).nullable().optional(),
      weightKg: z.number().min(25).max(350).nullable().optional(),
      referralSource: z.string().trim().max(120).optional(),
      referredBy: z.string().trim().max(40).optional(),
      promoCode: z.string().trim().max(40).optional(),
      username: z.string().trim().max(32).optional(),
      currency: z.string().min(3).max(5).optional(),
      activePillars: z.array(z.enum(['economic', 'physical', 'mental'])).min(1).optional(),
      onboardingCompleted: z.boolean().optional(),
      preferredLanguage: z.enum(['es', 'en', 'pt', 'fr', 'de', 'it']).optional(),
      timezone: z.string().max(60).optional(),
    })
    .optional(),
  preferences: z
    .object({
      weightUnit: z.enum(['kg', 'lbs']).optional(),
      heightUnit: z.enum(['cm', 'in']).optional(),
      sleepGoalHours: z.number().min(4).max(14).optional(),
      weeklyWorkTargetHours: z.number().min(0).max(100).optional(),
      weeklyStudyTargetHours: z.number().min(0).max(100).optional(),
      yearlyBooksGoal: z.number().int().min(0).max(300).optional(),
      monthlyReadingGoalPages: z.number().int().min(0).max(10000).optional(),
      dailyCalorieTarget: z.number().int().min(800).max(10000).optional(),
      dailyProteinTarget: z.number().int().min(20).max(600).optional(),
      dailyCarbsTarget: z.number().int().min(10).max(1200).optional(),
      dailyFatTarget: z.number().int().min(10).max(500).optional(),
      weeklyWorkoutTarget: z.number().int().min(1).max(21).optional(),
      fitnessGoal: z.string().max(120).optional(),
      dietaryPreferences: z.string().max(240).optional(),
      allergies: z.string().max(240).optional(),
      mentalFocusMetrics: z.array(z.string().max(40)).max(12).optional(),
      accessibilitySettings: z
        .object({
          theme: z.enum(['system', 'dark', 'light']).optional(),
          natureTheme: z.enum(['forest_green', 'deep_ocean', 'sunset_desert']).optional(),
          fontScale: z.enum(['normal', 'large', 'xlarge']),
          highContrast: z.boolean(),
          reducedMotion: z.boolean(),
          largeTouchTargets: z.boolean(),
          dyslexiaFriendly: z.boolean(),
        })
        .optional(),
      reminderSettings: z
        .object({
          enabled: z.boolean(),
          streakReminderTime: z.string().regex(/^\d{2}:\d{2}$/),
          habitReminderTime: z.string().regex(/^\d{2}:\d{2}$/),
          weeklyReviewReminder: z.boolean(),
          streakProtectionAlert: z.boolean(),
        })
        .optional(),
      securitySettings: z
        .object({
          biometricLockEnabled: z.boolean(),
          biometricLockTimeoutMinutes: z.number().int().min(0).max(60),
        })
        .optional(),
      gamificationState: z
        .object({
          soundEnabled: z.boolean(),
          hapticsEnabled: z.boolean(),
          bonusXp: z.number().int().min(0).max(1_000_000).optional(),
          claimedQuestDates: z.array(z.string().max(20)).max(366).optional(),
          extraFreezeShields: z.number().int().min(0).max(5).optional(),
        })
        .optional(),
      pillarScoring: z
        .object({
          weights: z
            .object({
              economic: z.number().int().min(0).max(100),
              physical: z.number().int().min(0).max(100),
              mental: z.number().int().min(0).max(100),
            })
            .refine((w) => w.economic + w.physical + w.mental > 0, {
              message: 'At least one pillar weight must be greater than 0',
            }),
          thresholds: z.object({
            overall: z.number().int().min(10).max(100),
            economic: z.number().int().min(10).max(100),
            physical: z.number().int().min(10).max(100),
            mental: z.number().int().min(10).max(100),
          }),
        })
        .optional(),
      dashboardLayout: z
        .object({
          widgets: z
            .array(
              z.object({
                id: z.enum([
                  'streak_header',
                  'today_summary',
                  'daily_affirmation',
                  'daily_quests',
                  'smart_checkin',
                  'focus_execution',
                  'streak_calendar',
                  'cross_pillar_insights',
                  'weekly_progress',
                  'progress_share',
                  'friends_leaderboard',
                ]),
                visible: z.boolean(),
                zone: z.enum(['top', 'main', 'sidebar']),
                order: z.number().int().min(0).max(100),
              })
            )
            .min(1)
            .max(20),
        })
        .optional(),
    })
    .optional(),
});

export const measurementCreateSchema = z.object({
  measuredOn: z.string().min(8).max(20),
  weightKg: z.number().positive().max(400).nullable().optional(),
  waistCm: z.number().positive().max(250).nullable().optional(),
  chestCm: z.number().positive().max(250).nullable().optional(),
  armCm: z.number().positive().max(100).nullable().optional(),
  cardioMetric: z.string().max(120).optional().default(''),
  notes: z.string().max(300).optional().default(''),
});

export const workSessionCreateSchema = z.object({
  projectTitle: z.string().min(1).max(160),
  category: z.string().min(1).max(60).default('Deep Work'),
  durationMinutes: z.number().int().min(1).max(960),
  deliverable: z.string().max(240).optional().default(''),
  isCompletedProject: z.boolean().optional().default(false),
  sessionDate: z.string().min(8).max(20),
  notes: z.string().max(500).optional().default(''),
});

export const studySessionCreateSchema = z.object({
  subject: z.string().min(1).max(120),
  topic: z.string().max(160).optional().default(''),
  durationMinutes: z.number().int().min(1).max(960),
  lessonsCompleted: z.number().int().min(0).max(100).optional().default(0),
  distractionNotes: z.string().max(300).optional().default(''),
  sessionDate: z.string().min(8).max(20),
  notes: z.string().max(500).optional().default(''),
});

export const bookCreateSchema = z.object({
  title: z.string().min(1).max(180),
  author: z.string().max(120).optional().default(''),
  totalPages: z.number().int().positive().max(10000),
  pagesRead: z.number().int().min(0).max(10000).optional().default(0),
  status: z.enum(['reading', 'completed', 'queued']).default('reading'),
  keyTakeaways: z.string().max(2000).optional().default(''),
});

export const sleepEntryCreateSchema = z.object({
  sleepDate: z.string().min(8).max(20),
  bedtime: z.string().regex(/^\d{2}:\d{2}$/),
  wakeTime: z.string().regex(/^\d{2}:\d{2}$/),
  durationHours: z.number().min(0.5).max(24),
  qualityRating: z.number().int().min(1).max(5),
  notes: z.string().max(300).optional().default(''),
});

export const habitCreateSchema = z.object({
  pillar: z.enum(['economic', 'physical', 'mental']).default('mental'),
  name: z.string().min(1).max(120),
  frequencyTargetPerWeek: z.number().int().min(1).max(7).default(5),
});

export const habitUpdateSchema = z.object({
  name: z.string().min(1).max(120).optional(),
  frequencyTargetPerWeek: z.number().int().min(1).max(7).optional(),
  isActive: z.boolean().optional(),
});

export const habitToggleSchema = z.object({
  completedOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  notes: z.string().max(240).optional().default(''),
});

export const weeklyReviewCreateSchema = z.object({
  weekStartDate: z.string().min(8).max(20),
  wentWell: z.string().max(2000).default(''),
  didNotGoWell: z.string().max(2000).default(''),
  blockers: z.string().max(2000).default(''),
  nextWeekChanges: z.string().max(2000).default(''),
  snapshotJson: z.record(z.string(), z.unknown()).optional().default({}),
});

export const journalEntryCreateSchema = z.object({
  entryDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  promptKey: z.string().min(1).max(80),
  promptText: z.string().min(1).max(600),
  promptTheme: z.string().min(1).max(80).optional().default('Reflection'),
  content: z.string().trim().max(12000).transform((v) => sanitizeMultilineText(v, 10000)).refine((v) => v.length >= 1, {
    message: 'Journal entry cannot be empty.',
  }),
  moodRating: z.number().int().min(1).max(5).nullable().optional(),
});

export const journalEntryUpdateSchema = z.object({
  content: z.string().trim().max(12000).transform((v) => sanitizeMultilineText(v, 10000)).refine((v) => v.length >= 1, {
    message: 'Journal entry cannot be empty.',
  }).optional(),
  moodRating: z.number().int().min(1).max(5).nullable().optional(),
});

export const smartAssistantInputSchema = z.object({
  input: z.string().trim().max(1400).transform((v) => sanitizeMultilineText(v, 1200)).refine((v) => v.length >= 2, {
    message: 'Describe a meal, workout, expense, income, or task.',
  }),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  localHour: z.number().int().min(0).max(23).optional(),
  language: z.enum(['es', 'en', 'pt', 'fr', 'de', 'it']).optional(),
});

export const addFriendSchema = z.object({
  usernameOrInvite: z.string().trim().min(2, 'Enter a friend username or invite link.').max(160),
});

export const nudgeFriendSchema = z.object({
  toUserId: z.number().int().positive(),
  message: z.string().trim().min(1).max(120).optional(),
});

export const stripeCheckoutCreateSchema = z.object({
  interval: z.enum(['monthly', 'annual']),
});

export const stripeCheckoutVerifySchema = z.object({
  sessionId: z.string().trim().min(10).max(200),
});

export const stripeExpressSubscriptionCreateSchema = z.object({
  interval: z.enum(['monthly', 'annual']),
});

export const stripeSubscriptionVerifySchema = z.object({
  subscriptionId: z.string().trim().min(5).max(200),
});

export const paypalCheckoutCreateSchema = z.object({
  interval: z.enum(['monthly', 'annual']),
});

export const paypalSubscriptionVerifySchema = z.object({
  subscriptionId: z.string().trim().min(5).max(120),
  interval: z.enum(['monthly', 'annual']).optional(),
});

export const paddleCheckoutCreateSchema = z.object({
  interval: z.enum(['monthly', 'annual']),
});

export const paddleTransactionVerifySchema = z.object({
  transactionId: z.string().trim().min(5).max(160),
  interval: z.enum(['monthly', 'annual']).optional(),
});

export const nativeMobileSyncSchema = z.object({
  platform: z.enum(['ios', 'android']),
  isProActive: z.boolean(),
  planInterval: z.enum(['free', 'monthly', 'annual']).optional().default('free'),
  productId: z.string().trim().max(160).optional().default(''),
  expirationDate: z.string().nullable().optional().default(null),
  willRenew: z.boolean().optional().default(true),
  isSandbox: z.boolean().optional().default(false),
});

export const dailyAffirmationUpsertSchema = z.object({
  affirmationDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  text: z.string().trim().min(1, 'Write your daily affirmation.').max(240),
});

export const enrollAffiliatePartnerSchema = z
  .object({
    preferredCode: z.string().trim().max(24).optional().default(''),
    payoutMethod: z.enum(['stripe_connect', 'paypal', 'manual']).optional().default('paypal'),
    payoutDestination: z.string().trim().max(160).optional().default(''),
  })
  .superRefine((data, ctx) => {
    if (data.payoutMethod === 'paypal' && data.payoutDestination) {
      if (!z.string().email().safeParse(data.payoutDestination).success) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['payoutDestination'],
          message: 'Enter a valid PayPal email address.',
        });
      }
    }
    if (data.payoutMethod === 'manual' && data.payoutDestination && data.payoutDestination.length < 3) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['payoutDestination'],
        message: 'Enter your Wise, bank transfer, or payment handle (min 3 characters).',
      });
    }
  });

export const redeemCreatorCodeSchema = z.object({
  code: z.string().trim().min(4, 'Enter your affiliate creator code.').max(48),
});

export const updateCreatorPayoutSchema = z
  .object({
    payoutMethod: z.enum(['stripe_connect', 'paypal', 'manual']),
    payoutDestination: z.string().trim().max(160).optional().default(''),
  })
  .superRefine((data, ctx) => {
    if (data.payoutMethod === 'paypal') {
      if (!z.string().email().safeParse(data.payoutDestination).success) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['payoutDestination'],
          message: 'Enter a valid PayPal email address so payouts can be transferred automatically.',
        });
      }
    } else if (data.payoutMethod === 'manual') {
      if (data.payoutDestination.length < 3) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['payoutDestination'],
          message: 'Enter your bank account / CLABE / Wise / Zelle details (at least 3 characters).',
        });
      }
    }
  });

export const adminCreateCreatorSchema = z.object({
  creatorName: z.string().trim().min(2, 'Creator name is required.').max(100),
  email: z.string().trim().email().or(z.literal('')).optional().default(''),
  referralCode: z.string().trim().max(32).optional().default(''),
  commissionCents: z.number().int().min(100).max(5000).optional().default(1000),
  refundHoldDays: z.number().int().min(0).max(90).optional().default(30),
  payoutMethod: z.enum(['stripe_connect', 'paypal', 'manual']).optional().default('paypal'),
  payoutDestination: z.string().trim().max(160).optional().default(''),
  createStripePromo: z.boolean().optional().default(false),
  stripeDiscountPercent: z.number().int().min(1).max(50).optional().default(10),
});

export const adminUpdateCreatorSchema = z.object({
  status: z.enum(['active', 'paused', 'revoked']).optional(),
  payoutMethod: z.enum(['stripe_connect', 'paypal', 'manual']).optional(),
  payoutDestination: z.string().trim().max(160).optional(),
  refundHoldDays: z.number().int().min(0).max(90).optional(),
  commissionCents: z.number().int().min(100).max(5000).optional(),
});

export const adminRunPayoutsSchema = z.object({
  monthKey: z.string().regex(/^\d{4}-\d{2}$/).optional(),
  creatorId: z.number().int().positive().optional(),
  includeHeld: z.boolean().optional().default(false),
});

export const adminMarkPayoutPaidSchema = z.object({
  externalTransferId: z.string().trim().max(120).optional().default(''),
  notes: z.string().trim().max(300).optional().default(''),
});

export const adRewardClaimSchema = z.object({
  placement: z.enum(['dashboard', 'physical', 'nutrition', 'economic', 'daily_boost']).default('dashboard'),
  watchedSeconds: z.number().int().min(10).max(120),
  rewardType: z.enum(['xp', 'ai_scan']).optional().default('xp'),
});

export const goalUpdateSchema = z
  .object({
    currentValue: z.number().finite().min(0).max(1_000_000_000).optional(),
    targetValue: z.number().finite().positive().max(1_000_000_000).optional(),
    status: z.enum(['active', 'completed', 'paused']).optional(),
    title: z.string().trim().min(1).max(160).optional(),
    targetDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  })
  .strict();

export const milestoneCreateSchema = z.object({
  title: z.string().trim().min(1).max(160),
  targetValue: z.number().finite().min(0).max(1_000_000_000).nullable().optional().default(null),
  targetDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional().default(null),
});

export const completedFlagSchema = z.object({
  completed: z.boolean(),
});

export const savingsGoalUpdateSchema = z
  .object({
    currentAmountCents: z.number().int().finite().min(0).max(100_000_000_000).optional(),
    monthlyContributionCents: z.number().int().finite().min(0).max(10_000_000_000).optional(),
  })
  .refine((v) => v.currentAmountCents !== undefined || v.monthlyContributionCents !== undefined, {
    message: 'Provide currentAmountCents or monthlyContributionCents to update.',
  });

export const holdingUpdateSchema = z
  .object({
    currentPriceCents: z.number().int().finite().min(0).max(100_000_000_000).optional(),
    quantity: z.number().finite().positive().max(100_000_000).optional(),
  })
  .refine((v) => v.currentPriceCents !== undefined || v.quantity !== undefined, {
    message: 'Provide currentPriceCents or quantity to update.',
  });

const programScheduleDaySchema = z.object({
  day: z.string().trim().min(1).max(40),
  focus: z.string().trim().max(120).optional().default(''),
  exercises: z
    .array(
      z.object({
        name: z.string().trim().min(1).max(120),
        muscleGroup: z.string().trim().max(60).optional().default('Full Body'),
        equipment: z.string().trim().max(60).optional().default('Bodyweight'),
        sets: z.number().int().min(1).max(20).optional().default(3),
        reps: z.string().trim().max(40).optional().default('8-12'),
        targetWeightKg: z.number().finite().min(0).max(2000).optional(),
        restSeconds: z.number().int().min(0).max(600).optional().default(90),
      })
    )
    .max(30)
    .optional()
    .default([]),
});

export const workoutProgramCreateSchema = z.object({
  name: z.string().trim().min(1, 'Program name required').max(120),
  goal: z.string().trim().max(120).optional().default('Strength & Consistency'),
  daysPerWeek: z.number().int().min(1).max(7).optional().default(4),
  scheduleJson: z.array(programScheduleDaySchema).max(14).optional().default([]),
});

export const workoutProgramUpdateSchema = z.object({
  name: z.string().trim().min(1).max(120).optional(),
  goal: z.string().trim().max(120).optional(),
  daysPerWeek: z.number().int().min(1).max(7).optional(),
  scheduleJson: z.array(programScheduleDaySchema).max(14).optional(),
  isActive: z.boolean().optional(),
});

export const customExerciseCreateSchema = z.object({
  name: z.string().trim().min(1, 'Exercise name required').max(120),
  muscleGroup: z.string().trim().min(1).max(60).optional().default('Chest'),
  equipment: z.string().trim().min(1).max(60).optional().default('Bodyweight'),
  notes: z.string().trim().max(300).optional().default(''),
});

export const mealPlanCreateSchema = z.object({
  dayOfWeek: z.string().trim().min(1).max(30).optional().default('Monday'),
  mealType: z.enum(['breakfast', 'lunch', 'dinner', 'snack']).optional().default('lunch'),
  mealName: z.string().trim().min(1, 'Meal name required').max(140),
  calories: z.number().int().min(0).max(15000).optional().default(0),
  proteinG: z.number().finite().min(0).max(1000).optional().default(0),
  carbsG: z.number().finite().min(0).max(1500).optional().default(0),
  fatG: z.number().finite().min(0).max(1000).optional().default(0),
  ingredients: z.array(z.string().trim().max(120)).max(40).optional().default([]),
});

export const readingSessionCreateSchema = z.object({
  pagesRead: z.number().int().min(1).max(2000),
  durationMinutes: z.number().int().min(1).max(720).optional().default(20),
  sessionDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  notes: z.string().trim().max(500).optional().default(''),
});

export const claimQuestSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});

export const accountImportSchema = z.object({
  customFoods: z.array(z.unknown()).max(100).optional(),
  recipes: z.array(z.unknown()).max(50).optional(),
  nutritionEntries: z.array(z.unknown()).max(200).optional(),
});

export const moderationReportSchema = z.object({
  category: z.enum(['ugc_abuse', 'dmca', 'contact']),
  targetRef: z
    .string()
    .max(240)
    .optional()
    .default('')
    .transform((v) => sanitizeSingleLineText(v, 180)),
  reporterEmail: z
    .string()
    .trim()
    .max(160)
    .email('Ingresa un correo electrónico válido.')
    .or(z.literal(''))
    .optional()
    .default(''),
  details: z
    .string()
    .max(3000)
    .transform((v) => sanitizeMultilineText(v, 2000))
    .refine((v) => v.length >= 10, {
      message: 'Describe el motivo del reporte con al menos 10 caracteres.',
    }),
  acceptedTerms: z.boolean().optional().default(true),
});

export const historyPaginationQuerySchema = z.object({
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  cursor: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}:\d+$/)
    .optional(),
  limit: z.coerce.number().int().min(1).max(500).optional().default(100),
});

export const mentalSessionHistoryQuerySchema = historyPaginationQuerySchema.extend({
  kind: z.enum(['work', 'study', 'reading', 'sleep', 'habits', 'journal']),
});

export const workspaceHistoryQuerySchema = z.object({
  domain: z.enum(['economic', 'physical', 'mental', 'reviews']),
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  limit: z.coerce.number().int().min(1).max(1000).optional().default(500),
});

export const webauthnRegisterOptionsSchema = z.object({
  deviceLabel: safeLine(80).optional().default('Mobile device'),
});

export const webauthnRegisterVerifySchema = z.object({
  id: z.string().trim().min(8).max(512),
  rawId: z.string().trim().min(8).max(512),
  clientDataJSON: z.string().trim().min(16).max(4096),
  attestationObject: z.string().trim().min(32).max(16384),
  transports: z.array(z.string().trim().max(32)).max(8).optional().default([]),
  deviceLabel: safeLine(80).optional().default('Mobile device'),
  enableLock: z.boolean().optional().default(true),
});

export const webauthnAuthVerifySchema = z.object({
  id: z.string().trim().min(8).max(512),
  rawId: z.string().trim().min(8).max(512),
  clientDataJSON: z.string().trim().min(16).max(4096),
  authenticatorData: z.string().trim().min(32).max(4096),
  signature: z.string().trim().min(16).max(2048),
});

export const kairoShopPurchaseSchema = z.object({
  slot: z.enum(['skin', 'hat', 'aura']),
  itemId: z.string().min(1).max(40),
});

export const kairoShopEquipSchema = z.object({
  slot: z.enum(['skin', 'hat', 'aura']),
  itemId: z.string().min(1).max(40),
});

export const weeklyBriefingRequestSchema = z.object({
  language: z.enum(['es', 'en', 'pt', 'fr', 'de', 'it']).optional(),
});

