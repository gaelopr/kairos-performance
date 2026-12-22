import type { AppLanguage } from '../../types/domain.ts';
import { CORE_TRANSLATIONS, type CoreTranslations } from './bundles/core.ts';
import { ECONOMIC_TRANSLATIONS, type EconomicTranslations } from './bundles/economic.ts';
import {
  MENTAL_GOALS_REVIEWS_BUNDLES,
  type MentalGoalsReviewsTranslations,
} from './bundles/mentalGoalsReviews.ts';
import {
  getPhysicalSuiteTranslations,
  type PhysicalSuiteTranslations,
} from './bundles/physicalSuite.ts';
import {
  MONETIZATION_LEGAL_BUNDLES,
  type MonetizationLegalTranslations,
} from './bundles/monetizationLegal.ts';
import {
  GROWTH_SETTINGS_BUNDLES,
  type GrowthSettingsTranslations,
} from './bundles/growthSettings.ts';

export const LANGUAGE_OPTIONS: Array<{ code: AppLanguage; label: string; nativeLabel: string }> = [
  { code: 'es', label: 'Spanish', nativeLabel: 'Español' },
  { code: 'en', label: 'English', nativeLabel: 'English' },
  { code: 'pt', label: 'Portuguese', nativeLabel: 'Português' },
  { code: 'fr', label: 'French', nativeLabel: 'Français' },
  { code: 'de', label: 'German', nativeLabel: 'Deutsch' },
  { code: 'it', label: 'Italian', nativeLabel: 'Italiano' },
];

export interface TranslationBundle {
  nav: {
    dashboard: string;
    economic: string;
    physical: string;
    mental: string;
    goals: string;
    reviews: string;
    analytics: string;
    settings: string;
    homeShort: string;
    economicShort: string;
    physicalShort: string;
    mentalShort: string;
    goalsShort: string;
    reviewsShort: string;
    analyticsShort: string;
    settingsShort: string;
    signOut: string;
    weeklyReviewBtn: string;
  };
  physical: {
    title: string;
    overview: string;
    workouts: string;
    nutrition: string;
    habits: string;
    measurements: string;
    scanMeal: string;
    addFood: string;
    todayBudget: string;
    consumed: string;
    target: string;
    eaten: string;
    left: string;
    protein: string;
    carbs: string;
    fats: string;
    fiber: string;
    hydration: string;
    targetsBtn: string;
    closeBtn: string;
    saveTargets: string;
    breakfast: string;
    lunch: string;
    dinner: string;
    snack: string;
    diaryTab: string;
    foodsDbTab: string;
    recipesTab: string;
    plannerTab: string;
    searchPlaceholder: string;
    allCategories: string;
    allCountries: string;
    myItems: string;
    createFood: string;
    createRecipe: string;
    foodName: string;
    brandOptional: string;
    servingSize: string;
    calories: string;
    addToMeal: string;
    servingsMultiplier: string;
    ingredients: string;
    instructions: string;
    prepMinutes: string;
    servingsCount: string;
    addIngredient: string;
    autoSumMacros: string;
    saveCustomFood: string;
    saveCustomRecipe: string;
    noResults: string;
    mealPlannerTitle: string;
    mealPlannerSubtitle: string;
    shoppingListTitle: string;
    shoppingListSubtitle: string;
    photoScanTab: string;
    databaseTab: string;
    recipesQuickTab: string;
    manualTab: string;
    proBadge: string;
    proScanTitle: string;
    proScanDesc: string;
    proActivatePreview: string;
    proActivating: string;
    proTextOnlyHint: string;
    categories: Record<string, string>;
    nutritionDetail: {
      inspectAndAdjust: string;
      editLoggedFood: string;
      portionAndUnit: string;
      quantityLabel: string;
      unitLabel: string;
      gramsUnit: string;
      mlUnit: string;
      ozUnit: string;
      servingUnit: string;
      equivalentTo: string;
      macroSubtypes: string;
      sugars: string;
      complexCarbs: string;
      saturatedFat: string;
      monounsaturatedFat: string;
      polyunsaturatedFat: string;
      omega3: string;
      cholesterol: string;
      bioactivesTitle: string;
      antioxidantIndex: string;
      antioxidantHigh: string;
      antioxidantModerate: string;
      antioxidantLow: string;
      foodWaterContent: string;
      totalHydrationWithFood: string;
      drinkWater: string;
      foodWater: string;
      glycemicIndex: string;
      micronutrientsTitle: string;
      dailyMicronutrients: string;
      showMicronutrients: string;
      hideMicronutrients: string;
      dailyValuePct: string;
      vitaminsLabel: string;
      mineralsLabel: string;
      vitA: string;
      vitC: string;
      vitD: string;
      vitE: string;
      vitB12: string;
      folate: string;
      calcium: string;
      iron: string;
      magnesium: string;
      potassium: string;
      zinc: string;
      sodium: string;
      saveChanges: string;
      advancedOptional: string;
      foodGroupLabel: string;
    };
    mealActions: {
      repeatPrevDay: string;
      copyFromDate: string;
      copyDay: string;
      pasteDay: string;
      completeDay: string;
      clearDay: string;
      confirmClear: string;
      cancelClear: string;
      repeatMeal: string;
      copyMeal: string;
      pasteHere: string;
      clearMeal: string;
      duplicateItem: string;
      copyItem: string;
      copiedDayNotice: string;
      copiedMealNotice: string;
      copiedItemNotice: string;
      pastedNotice: string;
      repeatedDayNotice: string;
      repeatedMealNotice: string;
      noPrevDayData: string;
      noPrevMealData: string;
      completeDayTitle: string;
      completeDaySubtitle: string;
      completeDayAlreadyMet: string;
      completeDayTargetMeal: string;
      completeDayApplyBtn: string;
      completeDayAppliedNotice: string;
      remainingGapLabel: string;
    };
    macroBreakdown: {
      title: string;
      selectedTitle: string;
      energyShareLabel: string;
      targetSplitLabel: string;
      ofDailyTarget: string;
      netCarbs: string;
      selectItemsHint: string;
      selectMealBtn: string;
      unselectMealBtn: string;
      selectAllDayBtn: string;
      clearSelectionBtn: string;
      itemsSelectedCount: string;
      balancedStatus: string;
      proteinDenseStatus: string;
      carbDominantStatus: string;
      fatDenseStatus: string;
      emptyStatus: string;
      pairWithPrefix: string;
    };
    workoutSuite: {
      trainTab: string;
      historyTab: string;
      analyticsTab: string;
      rankingTab: string;
      exercisesTab: string;
      startEmpty: string;
      activeWorkout: string;
      finishWorkout: string;
      discardWorkout: string;
      elapsedTime: string;
      restTimer: string;
      skipRest: string;
      myRoutines: string;
      starterTemplates: string;
      newRoutine: string;
      saveRoutine: string;
      startRoutine: string;
      routineName: string;
      routineGoal: string;
      addExercise: string;
      addSet: string;
      setNum: string;
      previous: string;
      weight: string;
      reps: string;
      done: string;
      prBadge: string;
      est1rm: string;
      totalVolume: string;
      completedSets: string;
      repeatWorkout: string;
      exerciseProgress: string;
      selectExercise: string;
      bestWeight: string;
      best1rm: string;
      bestSetVolume: string;
      weeklyMuscleSplit: string;
      setsLabel: string;
      searchExercise: string;
      allMuscles: string;
      createCustomExercise: string;
      exerciseName: string;
      equipment: string;
      muscleGroup: string;
      noWorkoutsYet: string;
      sessionNotes: string;
      emptySessionHint: string;
      setTypeLabel: string;
      normalSet: string;
      warmupSet: string;
      dropset: string;
      restPause: string;
      failureSet: string;
      myoReps: string;
      addDropset: string;
      addRestPause: string;
      rpeLabel: string;
      showRpe: string;
      supersetLabel: string;
      linkSuperset: string;
      unlinkSuperset: string;
      exerciseNotesPlaceholder: string;
      moveUp: string;
      moveDown: string;
      formGuide: string;
      primaryMuscles: string;
      formCues: string;
      playAnimation: string;
      pauseAnimation: string;
      rankingTitle: string;
      rankingSubtitle: string;
      yourRank: string;
      xpLabel: string;
      xpToNext: string;
      maxRankReached: string;
      leaderboardTitle: string;
      leaderboardSubtitle: string;
      muscleRanksTitle: string;
      muscleRanksSubtitle: string;
      rangeWeek: string;
      rangeMonth: string;
      range30d: string;
      rangeAll: string;
      athleteCol: string;
      tierCol: string;
      sessionsCol: string;
      volumeCol: string;
      prsCol: string;
      scoreCol: string;
      youTag: string;
      rankingFormulaNote: string;
      streakDays: string;
      restCompletedTitle: string;
      restCompletedBody: string;
      restSoundOn: string;
      restAlertsOn: string;
      restEnableAlerts: string;
      restAlertsBlocked: string;
      restTimerPause: string;
      restResume: string;
      restCustomSec: string;
      restStart: string;
      restDismiss: string;
      restAutoStart: string;
    };
    habitTracker: {
      title: string;
      subtitle: string;
      todayProgress: string;
      completedCount: string;
      weeklyPace: string;
      currentStreak: string;
      daysUnit: string;
      quickTemplates: string;
      addTemplate: string;
      addedLabel: string;
      createHabit: string;
      habitNamePlaceholder: string;
      daysPerWeek: string;
      addHabitBtn: string;
      dailyChecklist: string;
      showPhysicalOnly: string;
      showAllPillars: string;
      notePlaceholder: string;
      saveNote: string;
      hydrationQuickTitle: string;
      hydrationQuickSub: string;
      weeklyMatrixTitle: string;
      weeklyMatrixSub: string;
      trend14Title: string;
      trend14Sub: string;
      emptyTitle: string;
      emptyDesc: string;
      openHabits: string;
      todayHabitsOverview: string;
    };
    achievements: {
      badgesTitle: string;
      badgesSubtitle: string;
      filterAll: string;
      filterUnlocked: string;
      filterInProgress: string;
      unlockedLabel: string;
      inProgressLabel: string;
      nextMilestone: string;
      newlyUnlockedBanner: string;
      unlockedCountOfTotal: string;
      viewBadges: string;
      allEarnedTitle: string;
      categories: {
        habits: string;
        hydration: string;
        workouts: string;
        nutrition: string;
      };
    };
  };
  mental: {
    title: string;
    subtitle: string;
    tabs: {
      overview: string;
      journal: string;
      work: string;
      study: string;
      reading: string;
      sleep: string;
      habits: string;
    };
    journal: {
      tabLabel: string;
      dailyPromptLabel: string;
      bonusPromptBtn: string;
      backToDailyBtn: string;
      overviewCardTitle: string;
      overviewWritten: string;
      overviewPending: string;
      overviewWriteBtn: string;
      overviewContinueBtn: string;
      placeholder: string;
      moodLabel: string;
      moods: {
        1: string;
        2: string;
        3: string;
        4: string;
        5: string;
      };
      wordsLabel: string;
      saveBtn: string;
      updateBtn: string;
      savingBtn: string;
      savedStatus: string;
      editSavedBanner: string;
      archiveTitle: string;
      archiveSubtitle: string;
      searchPlaceholder: string;
      allEntriesFilter: string;
      thisWeekFilter: string;
      emptyTitle: string;
      emptyDesc: string;
      statEntries: string;
      statStreak: string;
      statWords: string;
      daysUnit: string;
      editAction: string;
      cancelEdit: string;
      deleteAction: string;
      showMore: string;
      showLess: string;
    };
  };
  reports: {
    weeklyTab: string;
    monthlyTab: string;
    trendsTab: string;
    pageTitle: string;
    pageSubtitle: string;
    selectMonth: string;
    printBtn: string;
    shareBtn: string;
    copyBtn: string;
    copiedBtn: string;
    downloadMdBtn: string;
    documentTitle: string;
    preparedFor: string;
    generatedOn: string;
    economicSection: string;
    physicalSection: string;
    mentalSection: string;
    goalsSection: string;
    incomeLabel: string;
    expensesLabel: string;
    netCashflowLabel: string;
    savingsRateLabel: string;
    netWorthLabel: string;
    portfolioLabel: string;
    topExpensesLabel: string;
    noExpensesLabel: string;
    workoutsLabel: string;
    trainingTimeLabel: string;
    trainingVolumeLabel: string;
    prsLabel: string;
    nutritionDaysLabel: string;
    avgCaloriesLabel: string;
    avgProteinLabel: string;
    avgWaterLabel: string;
    physicalHabitsLabel: string;
    badgesUnlockedLabel: string;
    latestWeightLabel: string;
    workHoursLabel: string;
    completedProjectsLabel: string;
    studyHoursLabel: string;
    lessonsLabel: string;
    pagesReadLabel: string;
    booksCompletedLabel: string;
    avgSleepLabel: string;
    journalEntriesLabel: string;
    journalWordsLabel: string;
    mentalHabitsLabel: string;
    closingNoteTitle: string;
    closingNotePlaceholder: string;
    noGoalsLabel: string;
    vsLastMonth: string;
    emptyMonthTitle: string;
    emptyMonthDesc: string;
  };
  settings: {
    title: string;
    subtitle: string;
    languageRegionTitle: string;
    languageRegionSubtitle: string;
    interfaceLanguage: string;
    currency: string;
    weightUnit: string;
    heightUnit: string;
    workspacePillarsTitle: string;
    fullName: string;
    accessibilityTitle: string;
    accessibilitySubtitle: string;
    themeTitle: string;
    themeSubtitle: string;
    themeSystem: string;
    themeDark: string;
    themeLight: string;
    themeSystemResolved: string;
    natureThemeTitle: string;
    natureThemeSubtitle: string;
    natureSwitcherLabel: string;
    natureThemes: {
      forest_green: { name: string; tagline: string; flora: string };
      deep_ocean: { name: string; tagline: string; flora: string };
      sunset_desert: { name: string; tagline: string; flora: string };
    };
    fontScale: string;
    fontNormal: string;
    fontLarge: string;
    fontXlarge: string;
    highContrast: string;
    highContrastDesc: string;
    reducedMotion: string;
    reducedMotionDesc: string;
    largeTouchTargets: string;
    largeTouchTargetsDesc: string;
    dyslexiaFriendly: string;
    dyslexiaFriendlyDesc: string;
    targetsTitle: string;
    sleepHrs: string;
    workoutsWk: string;
    studyHrsWk: string;
    caloriesDay: string;
    proteinDay: string;
    carbsDay: string;
    fatDay: string;
    dietaryPreferences: string;
    allergies: string;
    planTitle: string;
    planSubtitle: string;
    freePlan: string;
    proPlan: string;
    saveChanges: string;
    saving: string;
    savedNotice: string;
    appInstallTitle: string;
    appInstallSubtitle: string;
    dataTitle: string;
    dataSubtitle: string;
    exportJson: string;
    exportNutritionCsv: string;
    exportWorkoutsCsv: string;
    exportFinanceCsv: string;
    importBackup: string;
    importSuccess: string;
    resetSectionTitle: string;
    resetNutrition: string;
    resetWorkouts: string;
    resetFinance: string;
    resetMental: string;
    confirmReset: string;
    deleteAccount: string;
    confirmDelete: string;
    cancel: string;
  };
  dailyHabits: {
    title: string;
    subtitle: string;
    allPillars: string;
    economic: string;
    physical: string;
    mental: string;
    weeklyConsistency: string;
    activeStreak: string;
    todayCheckoffs: string;
    bestHabitStreak: string;
    daysUnit: string;
    addHabit: string;
    templatesBtn: string;
    habitPlaceholder: string;
    perWeekSuffix: string;
    createBtn: string;
    weekStripLabel: string;
    emptyTitle: string;
    emptyDesc: string;
    addStarterBtn: string;
    openPillar: string;
  };
  core: CoreTranslations;
  economic: EconomicTranslations;
  mentalGoalsReviews: MentalGoalsReviewsTranslations;
  physicalSuite: PhysicalSuiteTranslations;
  monetizationLegal: MonetizationLegalTranslations;
  growthSettings: GrowthSettingsTranslations;
}

const en: TranslationBundle = {
  core: CORE_TRANSLATIONS.en,
  economic: ECONOMIC_TRANSLATIONS.en,
  mentalGoalsReviews: MENTAL_GOALS_REVIEWS_BUNDLES.en,
  physicalSuite: getPhysicalSuiteTranslations('en'),
  monetizationLegal: MONETIZATION_LEGAL_BUNDLES.en,
  growthSettings: GROWTH_SETTINGS_BUNDLES.en,
  nav: {
    dashboard: 'Today',
    economic: 'Money',
    physical: 'Body & Health',
    mental: 'Mind & Focus',
    goals: 'Goals',
    reviews: 'Review',
    analytics: 'Charts',
    settings: 'Settings',
    homeShort: 'Today',
    economicShort: 'Money',
    physicalShort: 'Body',
    mentalShort: 'Mind',
    goalsShort: 'Goals',
    reviewsShort: 'Review',
    analyticsShort: 'Charts',
    settingsShort: 'Settings',
    signOut: 'Sign out',
    weeklyReviewBtn: 'Weekly Review',
  },
  physical: {
    title: 'Body & Health',
    overview: 'Overview',
    workouts: 'Workouts',
    nutrition: 'Nutrition',
    habits: 'Body & Habits',
    measurements: 'Measurements',
    scanMeal: 'Scan Meal',
    addFood: 'Add Food',
    todayBudget: 'Today’s Nutrition Budget',
    consumed: 'kcal consumed',
    target: 'kcal target',
    eaten: 'Eaten',
    left: 'left',
    protein: 'Protein',
    carbs: 'Carbohydrates',
    fats: 'Fats',
    fiber: 'fiber',
    hydration: 'Hydration',
    targetsBtn: 'Targets',
    closeBtn: 'Close',
    saveTargets: 'Save Macro Targets',
    breakfast: 'Breakfast',
    lunch: 'Lunch',
    dinner: 'Dinner',
    snack: 'Snacks',
    diaryTab: 'Daily Diary',
    foodsDbTab: 'Food Database',
    recipesTab: 'Recipes',
    plannerTab: 'Weekly Planner',
    searchPlaceholder: 'Search foods or recipes in any language (pollo, chicken, frango...)',
    allCategories: 'All',
    allCountries: 'All Countries & DBs',
    myItems: 'My Custom',
    createFood: 'New Food',
    createRecipe: 'New Recipe',
    foodName: 'Food name',
    brandOptional: 'Brand (optional)',
    servingSize: 'Serving size (e.g., 100g, 1 cup)',
    calories: 'Calories (kcal)',
    addToMeal: 'Log',
    servingsMultiplier: 'Portion',
    ingredients: 'Ingredients',
    instructions: 'Preparation',
    prepMinutes: 'Prep min',
    servingsCount: 'Servings',
    addIngredient: 'Add ingredient',
    autoSumMacros: 'Auto-sum from ingredients',
    saveCustomFood: 'Save Custom Food',
    saveCustomRecipe: 'Save Recipe',
    noResults: 'No matching foods found. Try searching in another language or create a custom food.',
    mealPlannerTitle: 'Saved Meals & Weekly Planner',
    mealPlannerSubtitle: 'Reuse recurring meals with 1-tap logging',
    shoppingListTitle: 'Shopping List',
    shoppingListSubtitle: 'Built automatically from your planned ingredients',
    photoScanTab: 'Photo / AI',
    databaseTab: 'Foods DB',
    recipesQuickTab: 'Recipes',
    manualTab: 'Manual',
    proBadge: 'PRO',
    proScanTitle: 'AI Meal Photo Scanner is a Pro Feature',
    proScanDesc: 'Snap a photo of any plate to detect portions, calories, and macros automatically. Free users can log via Foods DB, Recipes, Manual entry, or text estimation below.',
    proActivatePreview: 'Upgrade to Kairos Performance Pro',
    proActivating: 'Opening checkout...',
    proTextOnlyHint: 'Text estimation (available on Free plan)',
    categories: {
      all: 'All',
      custom: 'My Custom',
      protein: 'Proteins',
      carbs: 'Carbs & Grains',
      dairy: 'Dairy',
      fruit: 'Fruits',
      vegetable: 'Vegetables',
      fats: 'Fats & Nuts',
      legumes: 'Legumes',
      dishes: 'Dishes',
      drinks: 'Drinks',
      snacks: 'Snacks',
      breakfast: 'Breakfast',
      lunch: 'Lunch',
      dinner: 'Dinner',
      snack: 'Snack',
      smoothie: 'Smoothies',
      salad: 'Salads',
      'high-protein': 'High Protein',
    },
    mealActions: {
      repeatPrevDay: 'Repeat Prev. Day',
      copyFromDate: 'Copy from date...',
      copyDay: 'Copy Day',
      pasteDay: 'Paste Day',
      completeDay: 'Complete Day',
      clearDay: 'Clear Day',
      confirmClear: 'Confirm Clear',
      cancelClear: 'Cancel',
      repeatMeal: 'Repeat Last',
      copyMeal: 'Copy',
      pasteHere: 'Paste',
      clearMeal: 'Clear',
      duplicateItem: 'Duplicate (+1×)',
      copyItem: 'Copy food',
      copiedDayNotice: 'Copied full day to clipboard',
      copiedMealNotice: 'Copied meal to clipboard',
      copiedItemNotice: 'Copied food to clipboard',
      pastedNotice: 'Pasted items into diary',
      repeatedDayNotice: 'Repeated meals from',
      repeatedMealNotice: 'Repeated meal from',
      noPrevDayData: 'No previous logged day found before this date.',
      noPrevMealData: 'No previous log found for this meal.',
      completeDayTitle: 'Complete Remaining Daily Macros',
      completeDaySubtitle: 'Balanced food combos scaled automatically to close today’s calorie and protein gap',
      completeDayAlreadyMet: 'Your daily calorie and macro targets are already met or within 120 kcal!',
      completeDayTargetMeal: 'Add into meal',
      completeDayApplyBtn: 'Add Combo to Day',
      completeDayAppliedNotice: 'Day completed with selected combo',
      remainingGapLabel: 'Remaining gap',
    },
    macroBreakdown: {
      title: 'Macro-Nutrient Breakdown',
      selectedTitle: 'Selected Foods Macro Breakdown',
      energyShareLabel: 'Caloric energy split',
      targetSplitLabel: 'Daily target split',
      ofDailyTarget: 'of daily goal',
      netCarbs: 'Net carbs',
      selectItemsHint: 'Check foods in your meals to inspect combined P / C / F balance',
      selectMealBtn: 'Select meal',
      unselectMealBtn: 'Unselect',
      selectAllDayBtn: 'Select all day',
      clearSelectionBtn: 'Clear selection',
      itemsSelectedCount: 'selected',
      balancedStatus: 'Well balanced — closely matches your daily target macro ratio.',
      proteinDenseStatus: 'Protein-forward selection — supports satiety and muscle repair.',
      carbDominantStatus: 'Carbohydrate-led energy — pairs well around active training windows.',
      fatDenseStatus: 'Calorie-dense fat profile — mind remaining fat budget for the day.',
      emptyStatus: 'Log or select foods with macronutrients to view energy distribution.',
      pairWithPrefix: 'To balance your diet, pair next with',
    },
    nutritionDetail: {
      inspectAndAdjust: 'Inspect & Adjust Portion',
      editLoggedFood: 'Edit Logged Food',
      portionAndUnit: 'Portion & Weight',
      quantityLabel: 'Amount',
      unitLabel: 'Unit',
      gramsUnit: 'Grams (g)',
      mlUnit: 'Milliliters (ml)',
      ozUnit: 'Ounces (oz)',
      servingUnit: 'Servings',
      equivalentTo: 'Equivalent weight',
      macroSubtypes: 'Carbohydrate & Fat Subtypes',
      sugars: 'Sugars',
      complexCarbs: 'Complex / Starch',
      saturatedFat: 'Saturated fat',
      monounsaturatedFat: 'Monounsaturated',
      polyunsaturatedFat: 'Polyunsaturated',
      omega3: 'Omega-3',
      cholesterol: 'Cholesterol',
      bioactivesTitle: 'Antioxidants & Hydration',
      antioxidantIndex: 'Antioxidant Index',
      antioxidantHigh: 'High antioxidant density',
      antioxidantModerate: 'Moderate antioxidant density',
      antioxidantLow: 'Low antioxidant density',
      foodWaterContent: 'Water in food',
      totalHydrationWithFood: 'Total Hydration',
      drinkWater: 'Drinks',
      foodWater: 'From food',
      glycemicIndex: 'Glycemic Index',
      micronutrientsTitle: 'Vitamins & Minerals Breakdown',
      dailyMicronutrients: 'Daily Micronutrients & Bioactives',
      showMicronutrients: 'View vitamins & minerals',
      hideMicronutrients: 'Hide micronutrients',
      dailyValuePct: '% DV',
      vitaminsLabel: 'Vitamins',
      mineralsLabel: 'Minerals',
      vitA: 'Vitamin A',
      vitC: 'Vitamin C',
      vitD: 'Vitamin D',
      vitE: 'Vitamin E',
      vitB12: 'Vitamin B12',
      folate: 'Folate (B9)',
      calcium: 'Calcium',
      iron: 'Iron',
      magnesium: 'Magnesium',
      potassium: 'Potassium',
      zinc: 'Zinc',
      sodium: 'Sodium',
      saveChanges: 'Save Changes',
      advancedOptional: 'Advanced (Sugars, Fat Types, Water, Antioxidants & Micros)',
      foodGroupLabel: 'Food group',
    },
    workoutSuite: {
      trainTab: 'Train & Routines',
      historyTab: 'History',
      analyticsTab: 'PRs & Progress',
      rankingTab: 'Ranking',
      exercisesTab: 'Exercises',
      startEmpty: 'Start Empty Workout',
      activeWorkout: 'Active Workout',
      finishWorkout: 'Finish',
      discardWorkout: 'Discard',
      elapsedTime: 'Duration',
      restTimer: 'Rest Timer',
      skipRest: 'Skip',
      myRoutines: 'My Routines',
      starterTemplates: 'Starter Templates',
      newRoutine: 'New Routine',
      saveRoutine: 'Save Routine',
      startRoutine: 'Start Routine',
      routineName: 'Routine name (e.g., Push Hypertrophy)',
      routineGoal: 'Goal (e.g., Hypertrophy, Strength)',
      addExercise: 'Add Exercise',
      addSet: 'Add Set',
      setNum: 'Set',
      previous: 'Previous',
      weight: 'Weight',
      reps: 'Reps',
      done: 'Done',
      prBadge: 'PR',
      est1rm: 'Est. 1RM',
      totalVolume: 'Volume',
      completedSets: 'Sets',
      repeatWorkout: 'Repeat Workout',
      exerciseProgress: 'Exercise Progression (Est. 1RM & Top Weight)',
      selectExercise: 'Inspect Exercise',
      bestWeight: 'Heaviest Weight',
      best1rm: 'Best Est. 1RM',
      bestSetVolume: 'Best Set Volume',
      weeklyMuscleSplit: 'Weekly Working Sets by Muscle Group',
      setsLabel: 'sets',
      searchExercise: 'Search 60+ exercises or custom...',
      allMuscles: 'All',
      createCustomExercise: 'Create Custom Exercise',
      exerciseName: 'Exercise name',
      equipment: 'Equipment',
      muscleGroup: 'Muscle Group',
      noWorkoutsYet: 'No workouts logged yet. Start an empty workout or pick a routine template!',
      sessionNotes: 'Session notes (optional)',
      emptySessionHint: 'Add an exercise to begin logging sets, previous marks, and PRs.',
      setTypeLabel: 'Set type',
      normalSet: 'Working Set',
      warmupSet: 'Warm-up',
      dropset: 'Dropset',
      restPause: 'Rest-Pause',
      failureSet: 'To Failure',
      myoReps: 'Myo-Reps',
      addDropset: '+ Dropset (-20%)',
      addRestPause: '+ Rest-Pause',
      rpeLabel: 'RPE',
      showRpe: 'RPE',
      supersetLabel: 'Superset',
      linkSuperset: 'Superset',
      unlinkSuperset: 'Unlink Superset',
      exerciseNotesPlaceholder: 'Cue or adjustment note for this exercise...',
      moveUp: 'Move up',
      moveDown: 'Move down',
      formGuide: 'Form & Technique Guide',
      primaryMuscles: 'Target Muscles',
      formCues: 'Execution Cues',
      playAnimation: 'Play Motion',
      pauseAnimation: 'Pause Motion',
      rankingTitle: 'Training Rank & Leaderboard',
      rankingSubtitle: 'Earned strictly from logged workouts, working sets, tonnage, and personal records',
      yourRank: 'Your Training Tier',
      xpLabel: 'XP',
      xpToNext: 'to next tier',
      maxRankReached: 'Highest tier achieved',
      leaderboardTitle: 'Athlete Standings',
      leaderboardSubtitle: 'Live ranking across registered workspace athletes',
      muscleRanksTitle: 'Muscle Group Mastery',
      muscleRanksSubtitle: 'Estimated 1RM vs bodyweight ratio paired with working-set volume',
      rangeWeek: 'This Week',
      rangeMonth: 'This Month',
      range30d: '30 Days',
      rangeAll: 'All Time',
      athleteCol: 'Athlete',
      tierCol: 'Tier',
      sessionsCol: 'Sessions',
      volumeCol: 'Volume',
      prsCol: 'PRs',
      scoreCol: 'Score',
      youTag: 'You',
      rankingFormulaNote: 'Score combines sessions (120 XP), working sets (12 XP, warm-ups excluded), PRs (55 XP), active training days (25 XP), and volume.',
      streakDays: 'active days',
      restCompletedTitle: 'Rest Complete!',
      restCompletedBody: 'Time for your next set.',
      restSoundOn: 'Sound',
      restAlertsOn: 'Alerts On',
      restEnableAlerts: 'Notify Me',
      restAlertsBlocked: 'Alerts blocked',
      restTimerPause: 'Pause',
      restResume: 'Resume',
      restCustomSec: 'Custom (s)',
      restStart: 'Start',
      restDismiss: 'Dismiss',
      restAutoStart: 'Auto on set',
    },
    habitTracker: {
      title: 'Daily Physical Habits',
      subtitle: 'Log daily water intake, meditation, steps, mobility, and recovery consistency',
      todayProgress: 'Daily Completion',
      completedCount: 'completed',
      weeklyPace: '7-day pace',
      currentStreak: 'Best streak',
      daysUnit: 'd',
      quickTemplates: 'Quick-Start Templates',
      addTemplate: 'Add',
      addedLabel: 'Active',
      createHabit: 'Add Custom Habit',
      habitNamePlaceholder: 'e.g., Drink 2.5L water, 15m meditation, 8k steps',
      daysPerWeek: 'Days / week',
      addHabitBtn: 'Create Habit',
      dailyChecklist: 'Checklist',
      showPhysicalOnly: 'Physical Only',
      showAllPillars: 'All Pillars',
      notePlaceholder: 'Optional note (e.g. 2.5L, 15 min)',
      saveNote: 'Log',
      hydrationQuickTitle: 'Quick Water Intake',
      hydrationQuickSub: 'Syncs directly with your daily nutrition diary',
      weeklyMatrixTitle: '7-Day Consistency Grid',
      weeklyMatrixSub: 'Tap any day to log or toggle completion',
      trend14Title: '14-Day Habit Completions',
      trend14Sub: 'Daily count of completed habits over the last 2 weeks',
      emptyTitle: 'No physical habits yet',
      emptyDesc: 'Add a preset above like Water Intake or Meditation, or create your own custom daily habit.',
      openHabits: 'Open Habits',
      todayHabitsOverview: 'Today’s Physical Habits',
    },
    achievements: {
      badgesTitle: 'Milestone Badges',
      badgesSubtitle: 'Digital achievements earned automatically from streaks, hydration goals, and training',
      filterAll: 'All',
      filterUnlocked: 'Unlocked',
      filterInProgress: 'In Progress',
      unlockedLabel: 'Unlocked',
      inProgressLabel: 'In progress',
      nextMilestone: 'Closest Next Milestone',
      newlyUnlockedBanner: 'New achievement unlocked',
      unlockedCountOfTotal: 'earned',
      viewBadges: 'All Badges',
      allEarnedTitle: 'Every milestone badge unlocked!',
      categories: {
        habits: 'Habits',
        hydration: 'Hydration',
        workouts: 'Workouts',
        nutrition: 'Nutrition',
      },
    },
  },
  mental: {
    title: 'Mind & Focus',
    subtitle: 'Deep work, study timer, daily journal, reading, and sleep',
    tabs: {
      overview: 'Overview',
      journal: 'Journal',
      work: 'Focus & Work',
      study: 'Study',
      reading: 'Reading',
      sleep: 'Sleep & Habits',
      habits: 'Habits',
    },
    journal: {
      tabLabel: 'Daily Journal',
      dailyPromptLabel: 'Daily Prompt',
      bonusPromptBtn: 'Try another prompt',
      backToDailyBtn: 'Back to today’s prompt',
      overviewCardTitle: 'Today’s Reflective Prompt',
      overviewWritten: 'Today’s reflection saved',
      overviewPending: 'Awaiting today’s reflection',
      overviewWriteBtn: 'Write Reflection',
      overviewContinueBtn: 'Continue Writing',
      placeholder: 'Write freely and honestly. What comes up when you sit with this question today?',
      moodLabel: 'Mental state (optional)',
      moods: {
        1: 'Clouded',
        2: 'Restless',
        3: 'Steady',
        4: 'Focused',
        5: 'Lucid',
      },
      wordsLabel: 'words',
      saveBtn: 'Save Reflection',
      updateBtn: 'Update Reflection',
      savingBtn: 'Saving...',
      savedStatus: 'Saved',
      editSavedBanner: 'Today’s prompt is already logged below — feel free to expand or refine your thoughts.',
      archiveTitle: 'Reflection Archive',
      archiveSubtitle: 'Past prompts and written entries',
      searchPlaceholder: 'Search reflections or prompts...',
      allEntriesFilter: 'All entries',
      thisWeekFilter: 'Last 7 days',
      emptyTitle: 'No journal entries yet',
      emptyDesc: 'Respond to today’s prompt on the left to start building your reflective writing archive.',
      statEntries: 'Reflections',
      statStreak: 'Writing Streak',
      statWords: 'Total Words',
      daysUnit: 'd',
      editAction: 'Edit',
      cancelEdit: 'Cancel',
      deleteAction: 'Delete',
      showMore: 'Read full entry',
      showLess: 'Collapse',
    },
  },
  reports: {
    weeklyTab: 'Weekly Review',
    monthlyTab: 'Monthly Report',
    trendsTab: 'Charts',
    pageTitle: 'Review & Insights',
    pageSubtitle: 'Weekly reflection, monthly summary, and trends across your habits and finances',
    selectMonth: 'Report Month',
    printBtn: 'Print / Save PDF',
    shareBtn: 'Share',
    copyBtn: 'Copy Summary',
    copiedBtn: 'Copied',
    downloadMdBtn: 'Download .md',
    documentTitle: 'Monthly Summary Report',
    preparedFor: 'Prepared for',
    generatedOn: 'Generated',
    economicSection: '01. Economic Pillar',
    physicalSection: '02. Physical Pillar',
    mentalSection: '03. Mental Pillar',
    goalsSection: '04. Goals & Milestones Snapshot',
    incomeLabel: 'Monthly Income',
    expensesLabel: 'Monthly Expenses',
    netCashflowLabel: 'Net Cashflow',
    savingsRateLabel: 'Savings Rate',
    netWorthLabel: 'Current Net Worth',
    portfolioLabel: 'Portfolio Value',
    topExpensesLabel: 'Top Expense Categories',
    noExpensesLabel: 'No expense transactions logged in this month.',
    workoutsLabel: 'Workouts Logged',
    trainingTimeLabel: 'Training Time',
    trainingVolumeLabel: 'Total Volume',
    prsLabel: 'Personal Records',
    nutritionDaysLabel: 'Nutrition Days',
    avgCaloriesLabel: 'Avg Daily Calories',
    avgProteinLabel: 'Avg Daily Protein',
    avgWaterLabel: 'Avg Daily Water',
    physicalHabitsLabel: 'Physical Habits',
    badgesUnlockedLabel: 'Badges Unlocked',
    latestWeightLabel: 'Latest Weight',
    workHoursLabel: 'Deep Work',
    completedProjectsLabel: 'Projects Completed',
    studyHoursLabel: 'Study Hours',
    lessonsLabel: 'Lessons Done',
    pagesReadLabel: 'Pages Read',
    booksCompletedLabel: 'Books Finished',
    avgSleepLabel: 'Avg Sleep',
    journalEntriesLabel: 'Journal Entries',
    journalWordsLabel: 'Words Written',
    mentalHabitsLabel: 'Mental Habits',
    closingNoteTitle: 'Personal Closing Note (optional — included when printing or sharing)',
    closingNotePlaceholder: 'Summarize your key takeaway, win, or adjustment for next month...',
    noGoalsLabel: 'No active goals defined yet.',
    vsLastMonth: 'vs prior month',
    emptyMonthTitle: 'No recorded activity for this month',
    emptyMonthDesc: 'Select another month above or log transactions, workouts, meals, study sessions, or reflections to populate this report.',
  },
  settings: {
    title: 'Settings, Accessibility & Data',
    subtitle: 'Manage language, accessibility preferences, active pillars, baseline targets, backups, and account lifecycle',
    languageRegionTitle: 'Language & Units',
    languageRegionSubtitle: 'Applies across menus, food database, recipes, and AI meal analysis',
    interfaceLanguage: 'App Language',
    currency: 'Currency',
    weightUnit: 'Weight Unit',
    heightUnit: 'Height / Measure Unit',
    workspacePillarsTitle: 'Workspace & Active Pillars',
    fullName: 'Full Name',
    accessibilityTitle: 'Accessibility',
    accessibilitySubtitle: 'Customize readability, contrast, motion, and touch comfort',
    themeTitle: 'Appearance & Theme',
    themeSubtitle: 'Switch between default dark and high-contrast light, or follow your device system theme',
    themeSystem: 'System (Auto)',
    themeDark: 'Dark (Default)',
    themeLight: 'Light (High Contrast)',
    themeSystemResolved: 'Device active',
    natureThemeTitle: 'Botanical Nature Atmosphere',
    natureThemeSubtitle: 'Immerse your workspace in living botanical gradients tuned for both light and dark modes',
    natureSwitcherLabel: 'Nature Theme',
    natureThemes: {
      forest_green: {
        name: 'Forest Green',
        tagline: 'Emerald canopy, wild fern & misty moss',
        flora: 'Canopy Fern',
      },
      deep_ocean: {
        name: 'Deep Ocean',
        tagline: 'Pelagic tide, coastal sea-glass & glowing kelp',
        flora: 'Sea Kelp',
      },
      sunset_desert: {
        name: 'Sunset Desert',
        tagline: 'Warm sandstone, canyon amber & twilight agave',
        flora: 'Canyon Agave',
      },
    },
    fontScale: 'Text Size',
    fontNormal: 'Standard',
    fontLarge: 'Large (+12%)',
    fontXlarge: 'Extra Large (+25%)',
    highContrast: 'High Contrast Borders & Text',
    highContrastDesc: 'Increases contrast on panels, inputs, and outlines for easier reading',
    reducedMotion: 'Reduce Motion & Animations',
    reducedMotionDesc: 'Minimizes transitions and animated movement across screens',
    largeTouchTargets: 'Larger Touch Targets',
    largeTouchTargetsDesc: 'Increases minimum button height and tap spacing on mobile',
    dyslexiaFriendly: 'High-Legibility Letter Spacing',
    dyslexiaFriendlyDesc: 'Increases line height and letter/word spacing for comfortable reading',
    targetsTitle: 'Nutrition & Baseline Targets',
    sleepHrs: 'Sleep (hrs)',
    workoutsWk: 'Workouts / wk',
    studyHrsWk: 'Study hrs / wk',
    caloriesDay: 'Calories / day',
    proteinDay: 'Protein (g/day)',
    carbsDay: 'Carbs (g/day)',
    fatDay: 'Fat (g/day)',
    dietaryPreferences: 'Dietary Preferences (e.g. Mediterranean, Vegetarian, High Protein)',
    allergies: 'Allergies / Intolerances',
    planTitle: 'Subscription & Billing',
    planSubtitle: 'Unified Kairos Performance Pro access across Web (Paddle & PayPal), Apple App Store, and Google Play',
    freePlan: 'Free Plan',
    proPlan: 'Kairos Performance Pro',
    saveChanges: 'Save All Settings',
    saving: 'Saving...',
    savedNotice: 'Settings saved and synced.',
    appInstallTitle: 'Mobile App Installation & Store Packaging',
    appInstallSubtitle: 'Install directly on iOS/Android as a standalone app or package via Capacitor for Google Play and App Store',
    dataTitle: 'Data Export, Backup & Cleanup',
    dataSubtitle: 'Export your history in JSON/CSV, restore custom foods & recipes, or clear specific modules',
    exportJson: 'Export Full JSON Archive',
    exportNutritionCsv: 'Nutrition CSV',
    exportWorkoutsCsv: 'Workouts CSV',
    exportFinanceCsv: 'Finance CSV',
    importBackup: 'Import JSON Backup',
    importSuccess: 'Backup items imported cleanly.',
    resetSectionTitle: 'Selective Data Reset',
    resetNutrition: 'Clear Nutrition & Recipes',
    resetWorkouts: 'Clear Workouts & Body Logs',
    resetFinance: 'Clear Finance Logs',
    resetMental: 'Clear Mental & Habit Logs',
    confirmReset: 'Confirm Clear?',
    deleteAccount: 'Delete my account and all my data',
    confirmDelete: 'Confirm Permanent Deletion',
    cancel: 'Cancel',
  },
  dailyHabits: {
    title: 'Daily Habits',
    subtitle: 'Check off recurring habits across Money, Body, and Mind',
    allPillars: 'All',
    economic: 'Money',
    physical: 'Body',
    mental: 'Mind',
    weeklyConsistency: 'Weekly Pace',
    activeStreak: 'Streak',
    todayCheckoffs: 'Selected Day',
    bestHabitStreak: 'Best',
    daysUnit: 'd',
    addHabit: '+ New Habit',
    templatesBtn: 'Templates',
    habitPlaceholder: 'Recurring habit (e.g., Review budget, 8k steps, Read 20 pages)',
    perWeekSuffix: '× / wk',
    createBtn: 'Save Habit',
    weekStripLabel: '7-Day Consistency',
    emptyTitle: 'No habits yet',
    emptyDesc: 'Add a recurring habit or start from quick templates.',
    addStarterBtn: 'Add Starter Habits',
    openPillar: 'Open',
  },
};

const es: TranslationBundle = {
  core: CORE_TRANSLATIONS.es,
  economic: ECONOMIC_TRANSLATIONS.es,
  mentalGoalsReviews: MENTAL_GOALS_REVIEWS_BUNDLES.es,
  physicalSuite: getPhysicalSuiteTranslations('es'),
  monetizationLegal: MONETIZATION_LEGAL_BUNDLES.es,
  growthSettings: GROWTH_SETTINGS_BUNDLES.es,
  nav: {
    dashboard: 'Hoy',
    economic: 'Finanzas',
    physical: 'Salud y Cuerpo',
    mental: 'Mente y Enfoque',
    goals: 'Metas',
    reviews: 'Revisión',
    analytics: 'Gráficos',
    settings: 'Ajustes',
    homeShort: 'Hoy',
    economicShort: 'Finanzas',
    physicalShort: 'Salud',
    mentalShort: 'Mente',
    goalsShort: 'Metas',
    reviewsShort: 'Revisión',
    analyticsShort: 'Datos',
    settingsShort: 'Ajustes',
    signOut: 'Cerrar sesión',
    weeklyReviewBtn: 'Revisión Semanal',
  },
  physical: {
    title: 'Salud y Cuerpo',
    overview: 'Resumen',
    workouts: 'Entrenos',
    nutrition: 'Nutrición',
    habits: 'Cuerpo y Hábitos',
    measurements: 'Medidas',
    scanMeal: 'Escanear Comida',
    addFood: 'Agregar Alimento',
    todayBudget: 'Presupuesto Nutricional de Hoy',
    consumed: 'kcal consumidas',
    target: 'kcal objetivo',
    eaten: 'Consumido',
    left: 'restantes',
    protein: 'Proteína',
    carbs: 'Carbohidratos',
    fats: 'Grasas',
    fiber: 'fibra',
    hydration: 'Hidratación',
    targetsBtn: 'Objetivos',
    closeBtn: 'Cerrar',
    saveTargets: 'Guardar Macros',
    breakfast: 'Desayuno',
    lunch: 'Almuerzo',
    dinner: 'Cena',
    snack: 'Snacks',
    diaryTab: 'Diario de Hoy',
    foodsDbTab: 'Base de Alimentos',
    recipesTab: 'Recetas',
    plannerTab: 'Plan Semanal',
    searchPlaceholder: 'Busca alimentos o recetas en cualquier idioma (pollo, chicken, frango...)',
    allCategories: 'Todos',
    allCountries: 'Todos los países y bases',
    myItems: 'Mis Alimentos',
    createFood: 'Nuevo Alimento',
    createRecipe: 'Nueva Receta',
    foodName: 'Nombre del alimento',
    brandOptional: 'Marca (opcional)',
    servingSize: 'Porción (ej. 100g, 1 taza)',
    calories: 'Calorías (kcal)',
    addToMeal: 'Registrar',
    servingsMultiplier: 'Porción',
    ingredients: 'Ingredientes',
    instructions: 'Preparación',
    prepMinutes: 'Min. prep',
    servingsCount: 'Porciones',
    addIngredient: 'Agregar ingrediente',
    autoSumMacros: 'Sumar macros de ingredientes',
    saveCustomFood: 'Guardar Alimento',
    saveCustomRecipe: 'Guardar Receta',
    noResults: 'Sin resultados. Prueba buscar en otro idioma o crea un alimento personalizado.',
    mealPlannerTitle: 'Comidas Guardadas y Plan Semanal',
    mealPlannerSubtitle: 'Reutiliza tus comidas recurrentes con 1 toque',
    shoppingListTitle: 'Lista de Compras',
    shoppingListSubtitle: 'Generada automáticamente desde tus comidas planeadas',
    photoScanTab: 'Foto / IA',
    databaseTab: 'Base Alimentos',
    recipesQuickTab: 'Recetas',
    manualTab: 'Manual',
    proBadge: 'PRO',
    proScanTitle: 'El Escáner de Comidas por Foto es Premium (Pro)',
    proScanDesc: 'Toma una foto de tu plato para detectar porciones, calorías y macros al instante. En el plan Gratuito puedes usar la Base de Alimentos, Recetas, Manual o texto abajo.',
    proActivatePreview: 'Pasar a Kairos Performance Pro',
    proActivating: 'Abriendo pago...',
    proTextOnlyHint: 'Estimación por texto (disponible en plan Gratis)',
    categories: {
      all: 'Todos',
      custom: 'Personalizados',
      protein: 'Proteínas',
      carbs: 'Carbohidratos',
      dairy: 'Lácteos',
      fruit: 'Frutas',
      vegetable: 'Verduras',
      fats: 'Grasas y Nueces',
      legumes: 'Legumbres',
      dishes: 'Platillos',
      drinks: 'Bebidas',
      snacks: 'Snacks',
      breakfast: 'Desayuno',
      lunch: 'Almuerzo',
      dinner: 'Cena',
      snack: 'Snack',
      smoothie: 'Batidos',
      salad: 'Ensaladas',
      'high-protein': 'Alta Proteína',
    },
    mealActions: {
      repeatPrevDay: 'Repetir día anterior',
      copyFromDate: 'Copiar de fecha...',
      copyDay: 'Copiar día',
      pasteDay: 'Pegar día',
      completeDay: 'Completar día',
      clearDay: 'Vaciar día',
      confirmClear: '¿Confirmar vaciado?',
      cancelClear: 'Cancelar',
      repeatMeal: 'Repetir anterior',
      copyMeal: 'Copiar',
      pasteHere: 'Pegar',
      clearMeal: 'Vaciar',
      duplicateItem: 'Duplicar (+1×)',
      copyItem: 'Copiar alimento',
      copiedDayNotice: 'Día completo copiado al portapapeles',
      copiedMealNotice: 'Comida copiada al portapapeles',
      copiedItemNotice: 'Alimento copiado al portapapeles',
      pastedNotice: 'Elementos pegados en el diario',
      repeatedDayNotice: 'Día repetido desde',
      repeatedMealNotice: 'Comida repetida desde',
      noPrevDayData: 'No hay un día anterior registrado antes de esta fecha.',
      noPrevMealData: 'No hay registro previo para esta comida.',
      completeDayTitle: 'Completar Macros Restantes del Día',
      completeDaySubtitle: 'Combinaciones reales ajustadas automáticamente para cubrir tus calorías y proteína restantes',
      completeDayAlreadyMet: '¡Ya cubriste tu objetivo diario o estás a menos de 120 kcal!',
      completeDayTargetMeal: 'Agregar en comida',
      completeDayApplyBtn: 'Agregar al Día',
      completeDayAppliedNotice: 'Día completado con la combinación elegida',
      remainingGapLabel: 'Faltante de hoy',
    },
    macroBreakdown: {
      title: 'Desglose de Macronutrientes',
      selectedTitle: 'Desglose de Alimentos Seleccionados',
      energyShareLabel: 'Distribución calórica',
      targetSplitLabel: 'Proporción objetivo',
      ofDailyTarget: 'del objetivo diario',
      netCarbs: 'Carbs netos',
      selectItemsHint: 'Marca alimentos de tus comidas para analizar el balance combinado P / C / G',
      selectMealBtn: 'Seleccionar comida',
      unselectMealBtn: 'Deseleccionar',
      selectAllDayBtn: 'Todo el día',
      clearSelectionBtn: 'Limpiar selección',
      itemsSelectedCount: 'seleccionados',
      balancedStatus: 'Bien equilibrado: se alinea con la proporción diaria de tu dieta.',
      proteinDenseStatus: 'Alto en proteína: favorece saciedad y recuperación muscular.',
      carbDominantStatus: 'Predominio de carbohidratos: útil para energía previa o posterior al entreno.',
      fatDenseStatus: 'Densidad lipídica alta: equilibra el resto del día con fuentes más magras.',
      emptyStatus: 'Registra o selecciona alimentos con macros para ver su reparto calórico.',
      pairWithPrefix: 'Para equilibrar tu dieta, complementa luego con',
    },
    nutritionDetail: {
      inspectAndAdjust: 'Ver Detalle y Ajustar Porción',
      editLoggedFood: 'Editar Alimento Registrado',
      portionAndUnit: 'Cantidad, Gramos y Porciones',
      quantityLabel: 'Cantidad',
      unitLabel: 'Unidad',
      gramsUnit: 'Gramos (g)',
      mlUnit: 'Mililitros (ml)',
      ozUnit: 'Onzas (oz)',
      servingUnit: 'Porciones',
      equivalentTo: 'Peso equivalente',
      macroSubtypes: 'Tipos de Carbohidratos y Grasas',
      sugars: 'Azúcares',
      complexCarbs: 'Complejos / Almidón',
      saturatedFat: 'Grasa saturada',
      monounsaturatedFat: 'Monoinsaturada',
      polyunsaturatedFat: 'Poliinsaturada',
      omega3: 'Omega-3',
      cholesterol: 'Colesterol',
      bioactivesTitle: 'Antioxidantes e Hidratación',
      antioxidantIndex: '% Antioxidantes',
      antioxidantHigh: 'Alta densidad antioxidante',
      antioxidantModerate: 'Densidad antioxidante media',
      antioxidantLow: 'Baja densidad antioxidante',
      foodWaterContent: 'Agua del alimento',
      totalHydrationWithFood: 'Hidratación Total',
      drinkWater: 'Bebidas',
      foodWater: 'De alimentos',
      glycemicIndex: 'Índice Glucémico',
      micronutrientsTitle: 'Vitaminas y Minerales',
      dailyMicronutrients: 'Micronutrientes y Bioactivos de Hoy',
      showMicronutrients: 'Ver vitaminas y minerales',
      hideMicronutrients: 'Ocultar micronutrientes',
      dailyValuePct: '% VD',
      vitaminsLabel: 'Vitaminas',
      mineralsLabel: 'Minerales',
      vitA: 'Vitamina A',
      vitC: 'Vitamina C',
      vitD: 'Vitamina D',
      vitE: 'Vitamina E',
      vitB12: 'Vitamina B12',
      folate: 'Folato (B9)',
      calcium: 'Calcio',
      iron: 'Hierro',
      magnesium: 'Magnesio',
      potassium: 'Potasio',
      zinc: 'Zinc',
      sodium: 'Sodio',
      saveChanges: 'Guardar Cambios',
      advancedOptional: 'Avanzado (Azúcares, Tipos de Grasa, Agua, Antioxidantes y Micros)',
      foodGroupLabel: 'Grupo',
    },
    workoutSuite: {
      trainTab: 'Entrenar y Rutinas',
      historyTab: 'Historial',
      analyticsTab: 'PRs y Progreso',
      rankingTab: 'Ranking',
      exercisesTab: 'Ejercicios',
      startEmpty: 'Iniciar Entreno Libre',
      activeWorkout: 'Entreno en Curso',
      finishWorkout: 'Finalizar',
      discardWorkout: 'Descartar',
      elapsedTime: 'Duración',
      restTimer: 'Descanso',
      skipRest: 'Saltar',
      myRoutines: 'Mis Rutinas',
      starterTemplates: 'Plantillas Base',
      newRoutine: 'Nueva Rutina',
      saveRoutine: 'Guardar Rutina',
      startRoutine: 'Empezar Rutina',
      routineName: 'Nombre de la rutina (ej. Empuje Hipertrofia)',
      routineGoal: 'Objetivo (ej. Hipertrofia, Fuerza)',
      addExercise: 'Agregar Ejercicio',
      addSet: 'Agregar Serie',
      setNum: 'Serie',
      previous: 'Anterior',
      weight: 'Peso',
      reps: 'Reps',
      done: 'Hecho',
      prBadge: 'PR',
      est1rm: '1RM Est.',
      totalVolume: 'Volumen',
      completedSets: 'Series',
      repeatWorkout: 'Repetir Entreno',
      exerciseProgress: 'Progresión por Ejercicio (1RM Est. y Peso Máx.)',
      selectExercise: 'Inspeccionar Ejercicio',
      bestWeight: 'Peso Máximo',
      best1rm: 'Mejor 1RM Est.',
      bestSetVolume: 'Mejor Serie (Vol.)',
      weeklyMuscleSplit: 'Series Semanales por Grupo Muscular',
      setsLabel: 'series',
      searchExercise: 'Buscar entre 60+ ejercicios o propios...',
      allMuscles: 'Todos',
      createCustomExercise: 'Crear Ejercicio Personalizado',
      exerciseName: 'Nombre del ejercicio',
      equipment: 'Equipo',
      muscleGroup: 'Grupo Muscular',
      noWorkoutsYet: 'Aún no hay entrenos registrados. ¡Inicia un entreno libre o usa una rutina!',
      sessionNotes: 'Notas de la sesión (opcional)',
      emptySessionHint: 'Agrega un ejercicio para registrar series, marcas previas y récords (PR).',
      setTypeLabel: 'Tipo de serie',
      normalSet: 'Serie Efectiva',
      warmupSet: 'Calentamiento',
      dropset: 'Dropset',
      restPause: 'Rest-Pause',
      failureSet: 'Al Fallo',
      myoReps: 'Myo-Reps',
      addDropset: '+ Dropset (-20%)',
      addRestPause: '+ Rest-Pause',
      rpeLabel: 'RPE',
      showRpe: 'RPE',
      supersetLabel: 'Superserie',
      linkSuperset: 'Superserie',
      unlinkSuperset: 'Quitar Superserie',
      exerciseNotesPlaceholder: 'Nota técnica o ajuste para este ejercicio...',
      moveUp: 'Subir',
      moveDown: 'Bajar',
      formGuide: 'Guía Visual y Técnica',
      primaryMuscles: 'Músculos Principales',
      formCues: 'Claves de Ejecución',
      playAnimation: 'Reproducir',
      pauseAnimation: 'Pausar',
      rankingTitle: 'Ranking y Nivel de Entreno',
      rankingSubtitle: 'Calculado con tus sesiones reales, series efectivas, volumen levantado y récords',
      yourRank: 'Tu Rango Actual',
      xpLabel: 'XP',
      xpToNext: 'para el siguiente rango',
      maxRankReached: 'Rango máximo alcanzado',
      leaderboardTitle: 'Tabla de Posiciones',
      leaderboardSubtitle: 'Clasificación en vivo de los atletas registrados',
      muscleRanksTitle: 'Dominio por Grupo Muscular',
      muscleRanksSubtitle: 'Relación 1RM estimado / peso corporal junto al volumen de series efectivas',
      rangeWeek: 'Esta Semana',
      rangeMonth: 'Este Mes',
      range30d: '30 Días',
      rangeAll: 'Histórico',
      athleteCol: 'Atleta',
      tierCol: 'Rango',
      sessionsCol: 'Sesiones',
      volumeCol: 'Volumen',
      prsCol: 'PRs',
      scoreCol: 'Puntos',
      youTag: 'Tú',
      rankingFormulaNote: 'La puntuación combina sesiones (120 XP), series efectivas (12 XP, sin calentamiento), PRs (55 XP), días activos (25 XP) y volumen.',
      streakDays: 'días activos',
      restCompletedTitle: '¡Descanso terminado!',
      restCompletedBody: 'Es momento de tu siguiente serie.',
      restSoundOn: 'Sonido',
      restAlertsOn: 'Avisos Activos',
      restEnableAlerts: 'Notificar',
      restAlertsBlocked: 'Alertas bloqueadas',
      restTimerPause: 'Pausar',
      restResume: 'Reanudar',
      restCustomSec: 'Otro (s)',
      restStart: 'Iniciar',
      restDismiss: 'Listo',
      restAutoStart: 'Auto al marcar',
    },
    habitTracker: {
      title: 'Hábitos Diarios Físicos',
      subtitle: 'Registra hidratación, meditación, pasos diarios, movilidad y constancia física',
      todayProgress: 'Cumplimiento del Día',
      completedCount: 'completados',
      weeklyPace: 'Ritmo semanal',
      currentStreak: 'Mejor racha',
      daysUnit: 'd',
      quickTemplates: 'Plantillas Rápidas (1 toque)',
      addTemplate: 'Agregar',
      addedLabel: 'Activo',
      createHabit: 'Nuevo Hábito Diario',
      habitNamePlaceholder: 'ej. Tomar 2.5L de agua, Meditar 15 min, 8,000 pasos',
      daysPerWeek: 'Días / semana',
      addHabitBtn: 'Crear Hábito',
      dailyChecklist: 'Lista del Día',
      showPhysicalOnly: 'Solo Físicos',
      showAllPillars: 'Todos los Pilares',
      notePlaceholder: 'Nota opcional (ej. 2.5L, 15 min)',
      saveNote: 'Registrar',
      hydrationQuickTitle: 'Registro Rápido de Agua',
      hydrationQuickSub: 'Se sincroniza automáticamente con tu diario de nutrición',
      weeklyMatrixTitle: 'Matriz de Consistencia (7 Días)',
      weeklyMatrixSub: 'Toca cualquier día para marcar o desmarcar',
      trend14Title: 'Completados en los Últimos 14 Días',
      trend14Sub: 'Cantidad diaria de hábitos cumplidos en las últimas 2 semanas',
      emptyTitle: 'Sin hábitos físicos aún',
      emptyDesc: 'Agrega una plantilla rápida como Agua o Meditación, o crea tu propio hábito diario.',
      openHabits: 'Ver Hábitos',
      todayHabitsOverview: 'Hábitos Físicos de Hoy',
    },
    achievements: {
      badgesTitle: 'Insignias y Logros',
      badgesSubtitle: 'Logros digitales desbloqueados por rachas de hábitos, hidratación y entreno',
      filterAll: 'Todas',
      filterUnlocked: 'Desbloqueadas',
      filterInProgress: 'En Progreso',
      unlockedLabel: 'Lograda',
      inProgressLabel: 'En progreso',
      nextMilestone: 'Próximo Logro Más Cercano',
      newlyUnlockedBanner: 'Nuevo logro desbloqueado',
      unlockedCountOfTotal: 'logradas',
      viewBadges: 'Ver Insignias',
      allEarnedTitle: '¡Completaste todas las insignias!',
      categories: {
        habits: 'Hábitos',
        hydration: 'Hidratación',
        workouts: 'Entrenos',
        nutrition: 'Nutrición',
      },
    },
  },
  mental: {
    title: 'Mente y Enfoque',
    subtitle: 'Trabajo profundo, estudio, diario reflexivo, lectura y sueño',
    tabs: {
      overview: 'Resumen',
      journal: 'Diario',
      work: 'Enfoque y Trabajo',
      study: 'Estudio',
      reading: 'Lectura',
      sleep: 'Sueño y Hábitos',
      habits: 'Hábitos',
    },
    journal: {
      tabLabel: 'Diario Reflexivo',
      dailyPromptLabel: 'Pregunta del Día',
      bonusPromptBtn: 'Probar otra pregunta',
      backToDailyBtn: 'Volver a la pregunta de hoy',
      overviewCardTitle: 'Pregunta Reflexiva de Hoy',
      overviewWritten: 'Reflexión de hoy guardada',
      overviewPending: 'Pendiente de escribir hoy',
      overviewWriteBtn: 'Escribir Reflexión',
      overviewContinueBtn: 'Seguir Escribiendo',
      placeholder: 'Escribe con libertad y honestidad. ¿Qué surge al reflexionar sobre esta pregunta hoy?',
      moodLabel: 'Estado mental (opcional)',
      moods: {
        1: 'Nublado',
        2: 'Inquieto',
        3: 'Estable',
        4: 'Enfocado',
        5: 'Lúcido',
      },
      wordsLabel: 'palabras',
      saveBtn: 'Guardar Reflexión',
      updateBtn: 'Actualizar Reflexión',
      savingBtn: 'Guardando...',
      savedStatus: 'Guardado',
      editSavedBanner: 'Ya escribiste sobre la pregunta de hoy; puedes ampliar o pulir tu reflexión cuando quieras.',
      archiveTitle: 'Archivo de Reflexiones',
      archiveSubtitle: 'Preguntas pasadas y entradas guardadas',
      searchPlaceholder: 'Buscar reflexiones o preguntas...',
      allEntriesFilter: 'Todas',
      thisWeekFilter: 'Últimos 7 días',
      emptyTitle: 'Sin entradas en el diario aún',
      emptyDesc: 'Responde la pregunta de hoy para comenzar tu archivo de escritura reflexiva.',
      statEntries: 'Reflexiones',
      statStreak: 'Racha Diaria',
      statWords: 'Palabras',
      daysUnit: 'd',
      editAction: 'Editar',
      cancelEdit: 'Cancelar',
      deleteAction: 'Eliminar',
      showMore: 'Leer completo',
      showLess: 'Contraer',
    },
  },
  reports: {
    weeklyTab: 'Revisión Semanal',
    monthlyTab: 'Reporte Mensual',
    trendsTab: 'Gráficos',
    pageTitle: 'Revisión y Progreso',
    pageSubtitle: 'Reflexión semanal, resumen mensual y tendencias de tus finanzas y metas',
    selectMonth: 'Mes del reporte',
    printBtn: 'Imprimir / Guardar PDF',
    shareBtn: 'Compartir',
    copyBtn: 'Copiar Resumen',
    copiedBtn: 'Copiado',
    downloadMdBtn: 'Descargar .md',
    documentTitle: 'Reporte Resumen Mensual',
    preparedFor: 'Preparado para',
    generatedOn: 'Generado',
    economicSection: '01. Pilar Económico',
    physicalSection: '02. Pilar Físico',
    mentalSection: '03. Pilar Mental',
    goalsSection: '04. Estado de Metas',
    incomeLabel: 'Ingresos del Mes',
    expensesLabel: 'Gastos del Mes',
    netCashflowLabel: 'Flujo Neto',
    savingsRateLabel: 'Tasa de Ahorro',
    netWorthLabel: 'Patrimonio Actual',
    portfolioLabel: 'Valor Portafolio',
    topExpensesLabel: 'Principales Categorías de Gasto',
    noExpensesLabel: 'Sin gastos registrados en este mes.',
    workoutsLabel: 'Entrenos',
    trainingTimeLabel: 'Tiempo Total',
    trainingVolumeLabel: 'Volumen Total',
    prsLabel: 'Récords (PRs)',
    nutritionDaysLabel: 'Días con Nutrición',
    avgCaloriesLabel: 'Calorías Promedio/Día',
    avgProteinLabel: 'Proteína Promedio/Día',
    avgWaterLabel: 'Agua Promedio/Día',
    physicalHabitsLabel: 'Hábitos Físicos',
    badgesUnlockedLabel: 'Insignias Logradas',
    latestWeightLabel: 'Último Peso',
    workHoursLabel: 'Trabajo Profundo',
    completedProjectsLabel: 'Proyectos Completados',
    studyHoursLabel: 'Horas de Estudio',
    lessonsLabel: 'Lecciones',
    pagesReadLabel: 'Páginas Leídas',
    booksCompletedLabel: 'Libros Terminados',
    avgSleepLabel: 'Sueño Promedio',
    journalEntriesLabel: 'Entradas de Diario',
    journalWordsLabel: 'Palabras Escritas',
    mentalHabitsLabel: 'Hábitos Mentales',
    closingNoteTitle: 'Nota de Cierre Personal (opcional — se incluye al imprimir o compartir)',
    closingNotePlaceholder: 'Resume tu aprendizaje clave, logro o ajuste para el próximo mes...',
    noGoalsLabel: 'Aún no hay metas definidas.',
    vsLastMonth: 'vs mes anterior',
    emptyMonthTitle: 'Sin actividad registrada en este mes',
    emptyMonthDesc: 'Elige otro mes arriba o registra movimientos, entrenos, comidas, estudio o reflexiones para llenar este reporte.',
  },
  settings: {
    title: 'Configuración, Accesibilidad y Datos',
    subtitle: 'Gestiona idioma, accesibilidad, pilares activos, metas diarias, respaldos y tu cuenta',
    languageRegionTitle: 'Idioma y Unidades',
    languageRegionSubtitle: 'Se aplica en menús, base de alimentos, recetas y análisis con IA',
    interfaceLanguage: 'Idioma de la App',
    currency: 'Moneda',
    weightUnit: 'Unidad de Peso',
    heightUnit: 'Unidad de Medida',
    workspacePillarsTitle: 'Espacio de Trabajo y Pilares',
    fullName: 'Nombre Completo',
    accessibilityTitle: 'Accesibilidad',
    accessibilitySubtitle: 'Personaliza legibilidad, contraste, movimiento y tamaño táctil',
    themeTitle: 'Apariencia y Tema',
    themeSubtitle: 'Cambia entre el tema oscuro predeterminado y claro de alto contraste, o sigue el sistema',
    themeSystem: 'Sistema (Auto)',
    themeDark: 'Oscuro (Base)',
    themeLight: 'Claro (Alto Contraste)',
    themeSystemResolved: 'Sistema activo',
    natureThemeTitle: 'Atmósfera Botánica Natural',
    natureThemeSubtitle: 'Sumerge tu espacio en gradientes botánicos calibrados para modo claro y oscuro',
    natureSwitcherLabel: 'Tema Natural',
    natureThemes: {
      forest_green: {
        name: 'Bosque Verde',
        tagline: 'Dosel esmeralda, helecho silvestre y niebla de musgo',
        flora: 'Helecho de Dosel',
      },
      deep_ocean: {
        name: 'Océano Profundo',
        tagline: 'Marea pelágica, cristal marino y algas luminosas',
        flora: 'Algas Marinas',
      },
      sunset_desert: {
        name: 'Desierto al Atardecer',
        tagline: 'Arenisca cálida, ámbar de cañón y agave crepuscular',
        flora: 'Agave del Cañón',
      },
    },
    fontScale: 'Tamaño de Texto',
    fontNormal: 'Estándar',
    fontLarge: 'Grande (+12%)',
    fontXlarge: 'Muy Grande (+25%)',
    highContrast: 'Alto Contraste en Textos y Bordes',
    highContrastDesc: 'Refuerza el contraste de tarjetas, campos y contornos para leer mejor',
    reducedMotion: 'Reducir Movimiento y Animaciones',
    reducedMotionDesc: 'Minimiza transiciones y efectos visuales en toda la aplicación',
    largeTouchTargets: 'Botones y Áreas Táctiles Amplias',
    largeTouchTargetsDesc: 'Aumenta la altura mínima de botones y controles para uso cómodo',
    dyslexiaFriendly: 'Espaciado de Alta Legibilidad',
    dyslexiaFriendlyDesc: 'Amplía interlineado y espaciado entre letras para lectura cómoda',
    targetsTitle: 'Metas de Nutrición y Hábitos',
    sleepHrs: 'Sueño (hrs)',
    workoutsWk: 'Entrenos / sem',
    studyHrsWk: 'Estudio hrs / sem',
    caloriesDay: 'Calorías / día',
    proteinDay: 'Proteína (g/día)',
    carbsDay: 'Carbos (g/día)',
    fatDay: 'Grasa (g/día)',
    dietaryPreferences: 'Preferencias Alimentarias (ej. Alta proteína, Vegetariana, Sin gluten)',
    allergies: 'Alergias o Intolerancias',
    planTitle: 'Suscripción y Facturación',
    planSubtitle: 'Acceso unificado a Kairos Performance Pro en Web (Paddle y PayPal), Apple App Store y Google Play',
    freePlan: 'Plan Gratuito',
    proPlan: 'Kairos Performance Pro',
    saveChanges: 'Guardar Configuración',
    saving: 'Guardando...',
    savedNotice: 'Configuración guardada y sincronizada.',
    appInstallTitle: 'Instalación Móvil y Tiendas',
    appInstallSubtitle: 'Instala en iOS/Android o empaqueta con Capacitor para Google Play y App Store',
    dataTitle: 'Datos, Exportación y Respaldos',
    dataSubtitle: 'Descarga tu historial en JSON/CSV, importa alimentos/recetas o reinicia módulos',
    exportJson: 'Exportar JSON Completo',
    exportNutritionCsv: 'CSV Nutrición',
    exportWorkoutsCsv: 'CSV Entrenos',
    exportFinanceCsv: 'CSV Finanzas',
    importBackup: 'Importar Respaldo JSON',
    importSuccess: 'Datos importados correctamente.',
    resetSectionTitle: 'Limpieza Selectiva de Datos',
    resetNutrition: 'Borrar Nutrición y Recetas',
    resetWorkouts: 'Borrar Entrenos y Medidas',
    resetFinance: 'Borrar Finanzas',
    resetMental: 'Borrar Datos Mentales',
    confirmReset: '¿Confirmar borrado?',
    deleteAccount: 'Eliminar mi cuenta y todos mis datos',
    confirmDelete: 'Confirmar Eliminación Permanente',
    cancel: 'Cancelar',
  },
  dailyHabits: {
    title: 'Hábitos Diarios',
    subtitle: 'Marca tus hábitos diarios en Finanzas, Salud y Mente',
    allPillars: 'Todos',
    economic: 'Finanzas',
    physical: 'Salud',
    mental: 'Mente',
    weeklyConsistency: 'Ritmo Semanal',
    activeStreak: 'Racha',
    todayCheckoffs: 'Día',
    bestHabitStreak: 'Mejor',
    daysUnit: 'd',
    addHabit: '+ Nuevo Hábito',
    templatesBtn: 'Plantillas',
    habitPlaceholder: 'Hábito diario (ej. Revisar gastos, 8k pasos, Leer 20 págs)',
    perWeekSuffix: '× / sem',
    createBtn: 'Guardar Hábito',
    weekStripLabel: 'Constancia (7 Días)',
    emptyTitle: 'Sin hábitos todavía',
    emptyDesc: 'Crea un hábito arriba o agrega plantillas rápidas.',
    addStarterBtn: 'Agregar Plantillas',
    openPillar: 'Abrir',
  },
};

const pt: TranslationBundle = {
  ...en,
  core: CORE_TRANSLATIONS.pt,
  economic: ECONOMIC_TRANSLATIONS.pt,
  mentalGoalsReviews: MENTAL_GOALS_REVIEWS_BUNDLES.pt,
  physicalSuite: getPhysicalSuiteTranslations('pt'),
  monetizationLegal: MONETIZATION_LEGAL_BUNDLES.pt,
  growthSettings: GROWTH_SETTINGS_BUNDLES.pt,
  nav: {
    dashboard: 'Hoje',
    economic: 'Finanças',
    physical: 'Saúde e Corpo',
    mental: 'Mente e Foco',
    goals: 'Metas',
    reviews: 'Revisão',
    analytics: 'Gráficos',
    settings: 'Ajustes',
    homeShort: 'Hoje',
    economicShort: 'Finanças',
    physicalShort: 'Saúde',
    mentalShort: 'Mente',
    goalsShort: 'Metas',
    reviewsShort: 'Revisão',
    analyticsShort: 'Dados',
    settingsShort: 'Ajustes',
    signOut: 'Sair',
    weeklyReviewBtn: 'Revisão Semanal',
  },
  physical: {
    ...en.physical,
    title: 'Saúde e Corpo',
    overview: 'Resumo',
    workouts: 'Treinos',
    nutrition: 'Nutrição',
    habits: 'Corpo e Hábitos',
    measurements: 'Medidas',
    scanMeal: 'Escanear Refeição',
    addFood: 'Adicionar Alimento',
    todayBudget: 'Meta Nutricional de Hoje',
    consumed: 'kcal consumidas',
    target: 'kcal meta',
    eaten: 'Consumido',
    left: 'restantes',
    protein: 'Proteína',
    carbs: 'Carboidratos',
    fats: 'Gorduras',
    fiber: 'fibras',
    hydration: 'Hidratação',
    breakfast: 'Café da manhã',
    lunch: 'Almoço',
    dinner: 'Jantar',
    snack: 'Lanches',
    diaryTab: 'Diário',
    foodsDbTab: 'Base de Alimentos',
    recipesTab: 'Receitas',
    plannerTab: 'Planejamento',
    allCountries: 'Todos os países e bases',
    createFood: 'Novo Alimento',
    createRecipe: 'Nova Receita',
    saveCustomFood: 'Salvar Alimento',
    saveCustomRecipe: 'Salvar Receita',
    proBadge: 'PRO',
    proScanTitle: 'Scanner de Foto de Refeição é Pro',
    proScanDesc: 'Tire uma foto do prato para estimar macros automaticamente. No plano gratuito, use o banco de alimentos ou texto.',
    proActivatePreview: 'Assinar Kairos Performance Pro',
    categories: {
      ...en.physical.categories,
      all: 'Todos',
      custom: 'Meus Itens',
      protein: 'Proteínas',
      carbs: 'Carboidratos',
      dairy: 'Laticínios',
      fruit: 'Frutas',
      vegetable: 'Vegetais',
      fats: 'Gorduras',
      legumes: 'Leguminosas',
      dishes: 'Pratos',
      drinks: 'Bebidas',
    },
    nutritionDetail: {
      ...en.physical.nutritionDetail,
      inspectAndAdjust: 'Detalhes e Porção',
      editLoggedFood: 'Editar Alimento',
      portionAndUnit: 'Porção e Peso',
      gramsUnit: 'Gramas (g)',
      servingUnit: 'Porções',
      macroSubtypes: 'Tipos de Carboidratos e Gorduras',
      sugars: 'Açúcares',
      complexCarbs: 'Complexos',
      saturatedFat: 'Gordura saturada',
      monounsaturatedFat: 'Monoinsaturada',
      polyunsaturatedFat: 'Poliinsaturada',
      antioxidantIndex: '% Antioxidantes',
      foodWaterContent: 'Água no alimento',
      micronutrientsTitle: 'Vitaminas e Minerais',
      dailyMicronutrients: 'Micronutrientes de Hoje',
      showMicronutrients: 'Ver vitaminas e minerais',
      hideMicronutrients: 'Ocultar micronutrientes',
      saveChanges: 'Salvar Alterações',
    },
    workoutSuite: {
      ...en.physical.workoutSuite,
      trainTab: 'Treinar e Rotinas',
      historyTab: 'Histórico',
      analyticsTab: 'PRs e Progresso',
      rankingTab: 'Ranking',
      exercisesTab: 'Exercícios',
      startEmpty: 'Iniciar Treino Livre',
      finishWorkout: 'Finalizar',
      discardWorkout: 'Descartar',
      myRoutines: 'Minhas Rotinas',
      newRoutine: 'Nova Rotina',
      startRoutine: 'Iniciar Rotina',
      addExercise: 'Adicionar Exercício',
      addSet: 'Adicionar Série',
      previous: 'Anterior',
      weight: 'Peso',
      repeatWorkout: 'Repetir Treino',
      warmupSet: 'Aquecimento',
      dropset: 'Dropset',
      restPause: 'Rest-Pause',
      failureSet: 'Até a Falha',
      myoReps: 'Myo-Reps',
      addDropset: '+ Dropset (-20%)',
      addRestPause: '+ Rest-Pause',
      supersetLabel: 'Supersérie',
      linkSuperset: 'Supersérie',
      formGuide: 'Guia de Execução',
      primaryMuscles: 'Músculos Principais',
      formCues: 'Dicas Técnicas',
      rankingTitle: 'Ranking e Nível de Treino',
      yourRank: 'Seu Nível Atual',
      muscleRanksTitle: 'Domínio por Grupo Muscular',
      youTag: 'Você',
      restCompletedTitle: 'Descanso concluído!',
      restCompletedBody: 'Hora da próxima série.',
      restSoundOn: 'Som',
      restAlertsOn: 'Alertas Ativos',
      restEnableAlerts: 'Notificar',
      restTimerPause: 'Pausar',
      restResume: 'Retomar',
      restCustomSec: 'Outro (s)',
      restStart: 'Iniciar',
      restDismiss: 'Ok',
      restAutoStart: 'Auto na série',
    },
    habitTracker: {
      ...en.physical.habitTracker,
      title: 'Hábitos Físicos Diários',
      subtitle: 'Registre ingestão de água, meditação, passos e mobilidade',
      quickTemplates: 'Modelos Rápidos',
      createHabit: 'Novo Hábito Diário',
      addHabitBtn: 'Criar Hábito',
      dailyChecklist: 'Lista de Hoje',
      hydrationQuickTitle: 'Hidratação Rápida',
      weeklyMatrixTitle: 'Grade de 7 Dias',
      todayHabitsOverview: 'Hábitos Físicos de Hoje',
      openHabits: 'Abrir Hábitos',
    },
    achievements: {
      ...en.physical.achievements,
      badgesTitle: 'Conquistas e Medalhas',
      badgesSubtitle: 'Medalhas digitais desbloqueadas por sequências, hidratação e treinos',
      filterAll: 'Todas',
      filterUnlocked: 'Desbloqueadas',
      filterInProgress: 'Em Progresso',
      unlockedLabel: 'Desbloqueada',
      inProgressLabel: 'Em progresso',
      nextMilestone: 'Próxima Conquista',
      newlyUnlockedBanner: 'Nova conquista desbloqueada',
      unlockedCountOfTotal: 'conquistadas',
      viewBadges: 'Ver Medalhas',
      allEarnedTitle: 'Todas as medalhas conquistadas!',
      categories: {
        habits: 'Hábitos',
        hydration: 'Hidratação',
        workouts: 'Treinos',
        nutrition: 'Nutrição',
      },
    },
  },
  mental: {
    ...en.mental,
    title: 'Mente e Foco',
    tabs: {
      overview: 'Resumo',
      journal: 'Diário',
      work: 'Foco e Trabalho',
      study: 'Estudo',
      reading: 'Leitura',
      sleep: 'Sono e Hábitos',
      habits: 'Hábitos',
    },
    journal: {
      ...en.mental.journal,
      tabLabel: 'Diário Reflexivo',
      dailyPromptLabel: 'Pergunta do Dia',
      bonusPromptBtn: 'Outra pergunta',
      backToDailyBtn: 'Voltar à pergunta de hoje',
      overviewCardTitle: 'Pergunta Reflexiva de Hoje',
      overviewWritten: 'Reflexão de hoje salva',
      overviewPending: 'Aguardando reflexão de hoje',
      overviewWriteBtn: 'Escrever Reflexão',
      overviewContinueBtn: 'Continuar Escrevendo',
      saveBtn: 'Salvar Reflexão',
      updateBtn: 'Atualizar Reflexão',
      archiveTitle: 'Arquivo de Reflexões',
    },
  },
  reports: {
    ...en.reports,
    weeklyTab: 'Revisão Semanal',
    monthlyTab: 'Relatório Mensal',
    pageTitle: 'Revisões e Relatórios Mensais',
    printBtn: 'Imprimir / Salvar PDF',
    shareBtn: 'Compartilhar',
    copyBtn: 'Copiar Resumo',
    copiedBtn: 'Copiado',
    downloadMdBtn: 'Baixar .md',
    documentTitle: 'Relatório Resumo Mensal',
    economicSection: '01. Pilar Econômico',
    physicalSection: '02. Pilar Físico',
    mentalSection: '03. Pilar Mental',
    goalsSection: '04. Metas Ativas',
  },
  settings: {
    ...en.settings,
    title: 'Configurações, Acessibilidade e Dados',
    subtitle: 'Gerencie idioma, acessibilidade, pilares, metas e backups de dados',
    languageRegionTitle: 'Idioma e Unidades',
    interfaceLanguage: 'Idioma do Aplicativo',
    accessibilityTitle: 'Acessibilidade',
    themeTitle: 'Aparência e Tema',
    themeSubtitle: 'Alterne entre escuro padrão e claro de alto contraste, ou siga o sistema',
    themeSystem: 'Sistema (Auto)',
    themeDark: 'Escuro (Padrão)',
    themeLight: 'Claro (Alto Contraste)',
    themeSystemResolved: 'Sistema ativo',
    natureThemeTitle: 'Atmosfera Botânica Natural',
    natureThemeSubtitle: 'Mergulhe seu espaço em gradientes botânicos calibrados para os modos claro e escuro',
    natureSwitcherLabel: 'Tema Natural',
    natureThemes: {
      forest_green: {
        name: 'Floresta Verde',
        tagline: 'Dossel esmeralda, samambaia silvestre e musgo suave',
        flora: 'Samambaia',
      },
      deep_ocean: {
        name: 'Oceano Profundo',
        tagline: 'Maré pelágica, vidro marinho e algas bioluminescentes',
        flora: 'Algas Marinhas',
      },
      sunset_desert: {
        name: 'Deserto ao Pôr do Sol',
        tagline: 'Arenito quente, âmbar do cânion e agave crepuscular',
        flora: 'Agave do Cânion',
      },
    },
    saveChanges: 'Salvar Configurações',
    savedNotice: 'Configurações salvas.',
    planSubtitle: 'Acesso unificado ao Kairos Performance Pro na Web (Paddle e PayPal), Apple App Store e Google Play',
    dataTitle: 'Exportação e Gerenciamento de Dados',
  },
};

const fr: TranslationBundle = {
  ...en,
  core: CORE_TRANSLATIONS.fr,
  economic: ECONOMIC_TRANSLATIONS.fr,
  mentalGoalsReviews: MENTAL_GOALS_REVIEWS_BUNDLES.fr,
  physicalSuite: getPhysicalSuiteTranslations('fr'),
  monetizationLegal: MONETIZATION_LEGAL_BUNDLES.fr,
  growthSettings: GROWTH_SETTINGS_BUNDLES.fr,
  nav: {
    dashboard: 'Aujourd’hui',
    economic: 'Finances',
    physical: 'Santé & Corps',
    mental: 'Esprit & Focus',
    goals: 'Objectifs',
    reviews: 'Bilan',
    analytics: 'Graphiques',
    settings: 'Réglages',
    homeShort: 'Aujourd’hui',
    economicShort: 'Finances',
    physicalShort: 'Santé',
    mentalShort: 'Esprit',
    goalsShort: 'Objectifs',
    reviewsShort: 'Bilan',
    analyticsShort: 'Stats',
    settingsShort: 'Réglages',
    signOut: 'Déconnexion',
    weeklyReviewBtn: 'Bilan Hebdo',
  },
  physical: {
    ...en.physical,
    title: 'Santé & Corps',
    overview: 'Aperçu',
    workouts: 'Entraînements',
    nutrition: 'Nutrition',
    habits: 'Corps & Habitudes',
    measurements: 'Mesures',
    scanMeal: 'Scanner Repas',
    addFood: 'Ajouter Aliment',
    todayBudget: 'Budget Nutrition du Jour',
    protein: 'Protéines',
    carbs: 'Glucides',
    fats: 'Lipides',
    hydration: 'Hydratation',
    breakfast: 'Petit-déjeuner',
    lunch: 'Déjeuner',
    dinner: 'Dîner',
    snack: 'Collations',
    diaryTab: 'Journal',
    foodsDbTab: 'Base Aliments',
    recipesTab: 'Recettes',
    plannerTab: 'Planificateur',
    allCountries: 'Tous les pays et bases',
    createFood: 'Nouvel Aliment',
    createRecipe: 'Nouvelle Recette',
    saveCustomFood: 'Enregistrer',
    saveCustomRecipe: 'Enregistrer Recette',
    proScanTitle: 'Le scan photo IA est une fonction Pro',
    proActivatePreview: 'Passer à Kairos Performance Pro',
    nutritionDetail: {
      ...en.physical.nutritionDetail,
      inspectAndAdjust: 'Détails & Portion',
      editLoggedFood: 'Modifier l’aliment',
      portionAndUnit: 'Quantité et Portion',
      gramsUnit: 'Grammes (g)',
      servingUnit: 'Portions',
      sugars: 'Sucres',
      saturatedFat: 'Graisses saturées',
      antioxidantIndex: '% Antioxydants',
      foodWaterContent: 'Eau contenue',
      micronutrientsTitle: 'Vitamines & Minéraux',
      showMicronutrients: 'Voir vitamines et minéraux',
      hideMicronutrients: 'Masquer micronutriments',
      saveChanges: 'Enregistrer',
    },
    workoutSuite: {
      ...en.physical.workoutSuite,
      trainTab: 'Séances & Routines',
      historyTab: 'Historique',
      analyticsTab: 'Records & Progrès',
      rankingTab: 'Classement',
      exercisesTab: 'Exercices',
      startEmpty: 'Séance Libre',
      finishWorkout: 'Terminer',
      addExercise: 'Ajouter Exercice',
      addSet: 'Ajouter Série',
      previous: 'Précédent',
      weight: 'Poids',
      warmupSet: 'Échauffement',
      dropset: 'Dégressive',
      restPause: 'Rest-Pause',
      failureSet: 'À l’échec',
      myoReps: 'Myo-Reps',
      addDropset: '+ Dégressive (-20%)',
      addRestPause: '+ Rest-Pause',
      supersetLabel: 'Superset',
      linkSuperset: 'Superset',
      formGuide: 'Guide Technique',
      primaryMuscles: 'Muscles Ciblés',
      formCues: 'Repères Techniques',
      rankingTitle: 'Classement & Niveau',
      yourRank: 'Votre Niveau',
      muscleRanksTitle: 'Maîtrise par Groupe Musculaire',
      youTag: 'Vous',
      restCompletedTitle: 'Repos terminé !',
      restCompletedBody: 'Prêt pour la série suivante.',
      restSoundOn: 'Son',
      restAlertsOn: 'Alertes Actives',
      restEnableAlerts: 'Notifier',
      restTimerPause: 'Pause',
      restResume: 'Reprendre',
      restCustomSec: 'Autre (s)',
      restStart: 'Lancer',
      restDismiss: 'Fermer',
      restAutoStart: 'Auto par série',
    },
    habitTracker: {
      ...en.physical.habitTracker,
      title: 'Habitudes Physiques Quotidiennes',
      createHabit: 'Nouvelle Habitude',
      addHabitBtn: 'Créer',
      dailyChecklist: 'Liste du Jour',
      hydrationQuickTitle: 'Hydratation Rapide',
      weeklyMatrixTitle: 'Grille sur 7 Jours',
      todayHabitsOverview: 'Habitudes du Jour',
      openHabits: 'Ouvrir Habitudes',
    },
    achievements: {
      ...en.physical.achievements,
      badgesTitle: 'Badges & Réussites',
      badgesSubtitle: 'Succès débloqués grâce à vos séries, votre hydratation et vos séances',
      filterAll: 'Tous',
      filterUnlocked: 'Débloqués',
      filterInProgress: 'En Cours',
      unlockedLabel: 'Débloqué',
      inProgressLabel: 'En cours',
      nextMilestone: 'Prochain Palier',
      newlyUnlockedBanner: 'Nouveau badge débloqué',
      unlockedCountOfTotal: 'obtenus',
      viewBadges: 'Voir Badges',
      allEarnedTitle: 'Tous les badges sont débloqués !',
      categories: {
        habits: 'Habitudes',
        hydration: 'Hydratation',
        workouts: 'Entraînement',
        nutrition: 'Nutrition',
      },
    },
  },
  mental: {
    ...en.mental,
    title: 'Esprit & Focus',
    tabs: {
      overview: 'Aperçu',
      journal: 'Journal',
      work: 'Focus & Travail',
      study: 'Étude',
      reading: 'Lecture',
      sleep: 'Sommeil & Habitudes',
      habits: 'Habitudes',
    },
    journal: {
      ...en.mental.journal,
      tabLabel: 'Journal Réflexif',
      dailyPromptLabel: 'Question du Jour',
      bonusPromptBtn: 'Autre question',
      backToDailyBtn: 'Retour à la question du jour',
      overviewCardTitle: 'Question Réflexive du Jour',
      overviewWritten: 'Réflexion du jour enregistrée',
      overviewPending: 'En attente de votre réflexion',
      overviewWriteBtn: 'Écrire',
      overviewContinueBtn: 'Continuer',
      saveBtn: 'Enregistrer',
      updateBtn: 'Mettre à jour',
      archiveTitle: 'Archive des Réflexions',
    },
  },
  reports: {
    ...en.reports,
    weeklyTab: 'Bilan Hebdo',
    monthlyTab: 'Rapport Mensuel',
    pageTitle: 'Bilans & Rapports Mensuels',
    printBtn: 'Imprimer / PDF',
    shareBtn: 'Partager',
    copyBtn: 'Copier',
    copiedBtn: 'Copié',
    downloadMdBtn: 'Télécharger .md',
    documentTitle: 'Rapport Mensuel de Synthèse',
    economicSection: '01. Pilier Économique',
    physicalSection: '02. Pilier Physique',
    mentalSection: '03. Pilier Mental',
    goalsSection: '04. Objectifs',
  },
  settings: {
    ...en.settings,
    title: 'Paramètres, Accessibilité & Données',
    languageRegionTitle: 'Langue et Unités',
    interfaceLanguage: 'Langue de l’application',
    accessibilityTitle: 'Accessibilité',
    themeTitle: 'Apparence et Thème',
    themeSubtitle: 'Basculez entre sombre par défaut et clair à contraste élevé, ou suivez le système',
    themeSystem: 'Système (Auto)',
    themeDark: 'Sombre (Défaut)',
    themeLight: 'Clair (Contraste Élevé)',
    themeSystemResolved: 'Système actif',
    natureThemeTitle: 'Atmosphère Botanique Naturelle',
    natureThemeSubtitle: 'Plongez votre espace dans des dégradés botaniques calibrés pour les modes clair et sombre',
    natureSwitcherLabel: 'Thème Nature',
    natureThemes: {
      forest_green: {
        name: 'Forêt Verte',
        tagline: 'Canopée émeraude, fougère sauvage et brume de mousse',
        flora: 'Fougère',
      },
      deep_ocean: {
        name: 'Océan Profond',
        tagline: 'Houle pélagique, verre marin et varech lumineux',
        flora: 'Algues Marines',
      },
      sunset_desert: {
        name: 'Désert au Crépuscule',
        tagline: 'Grès chaud, ambre du canyon et agave du soir',
        flora: 'Agave du Canyon',
      },
    },
    saveChanges: 'Enregistrer',
    savedNotice: 'Paramètres enregistrés.',
    planSubtitle: 'Accès unifié à Kairos Performance Pro sur le Web (Paddle et PayPal), Apple App Store et Google Play',
    dataTitle: 'Exportation & Gestion des Données',
  },
};

const de: TranslationBundle = {
  ...en,
  core: CORE_TRANSLATIONS.de,
  economic: ECONOMIC_TRANSLATIONS.de,
  mentalGoalsReviews: MENTAL_GOALS_REVIEWS_BUNDLES.de,
  physicalSuite: getPhysicalSuiteTranslations('de'),
  monetizationLegal: MONETIZATION_LEGAL_BUNDLES.de,
  growthSettings: GROWTH_SETTINGS_BUNDLES.de,
  nav: {
    dashboard: 'Heute',
    economic: 'Finanzen',
    physical: 'Gesundheit',
    mental: 'Geist & Fokus',
    goals: 'Ziele',
    reviews: 'Rückblick',
    analytics: 'Diagramme',
    settings: 'Einstellungen',
    homeShort: 'Heute',
    economicShort: 'Finanzen',
    physicalShort: 'Körper',
    mentalShort: 'Geist',
    goalsShort: 'Ziele',
    reviewsShort: 'Rückblick',
    analyticsShort: 'Daten',
    settingsShort: 'Optionen',
    signOut: 'Abmelden',
    weeklyReviewBtn: 'Wochenrückblick',
  },
  physical: {
    ...en.physical,
    title: 'Gesundheit & Körper',
    overview: 'Übersicht',
    workouts: 'Training',
    nutrition: 'Ernährung',
    habits: 'Körper & Routinen',
    measurements: 'Messwerte',
    scanMeal: 'Mahlzeit scannen',
    addFood: 'Lebensmittel hinzufügen',
    protein: 'Protein',
    carbs: 'Kohlenhydrate',
    fats: 'Fette',
    hydration: 'Flüssigkeit',
    breakfast: 'Frühstück',
    lunch: 'Mittagessen',
    dinner: 'Abendessen',
    snack: 'Snacks',
    diaryTab: 'Tagebuch',
    foodsDbTab: 'Datenbank',
    recipesTab: 'Rezepte',
    plannerTab: 'Wochenplan',
    allCountries: 'Alle Länder & DBs',
    createFood: 'Neues Lebensmittel',
    createRecipe: 'Neues Rezept',
    proScanTitle: 'KI-Foto-Scan ist eine Pro-Funktion',
    proActivatePreview: 'Auf Kairos Performance Pro upgraden',
    nutritionDetail: {
      ...en.physical.nutritionDetail,
      inspectAndAdjust: 'Details & Portion',
      editLoggedFood: 'Eintrag bearbeiten',
      portionAndUnit: 'Menge & Gewicht',
      gramsUnit: 'Gramm (g)',
      servingUnit: 'Portionen',
      sugars: 'Zucker',
      saturatedFat: 'Gesättigte Fette',
      antioxidantIndex: 'Antioxidantien %',
      foodWaterContent: 'Wassergehalt',
      micronutrientsTitle: 'Vitamine & Mineralstoffe',
      showMicronutrients: 'Vitamine & Mineralien anzeigen',
      hideMicronutrients: 'Mikronährstoffe ausblenden',
      saveChanges: 'Änderungen speichern',
    },
    workoutSuite: {
      ...en.physical.workoutSuite,
      trainTab: 'Training & Routinen',
      historyTab: 'Verlauf',
      analyticsTab: 'PRs & Fortschritt',
      rankingTab: 'Rangliste',
      exercisesTab: 'Übungen',
      startEmpty: 'Freies Training starten',
      finishWorkout: 'Beenden',
      addExercise: 'Übung hinzufügen',
      addSet: 'Satz hinzufügen',
      previous: 'Vorher',
      weight: 'Gewicht',
      warmupSet: 'Aufwärmsatz',
      dropset: 'Dropsatz',
      restPause: 'Rest-Pause',
      failureSet: 'Muskelversagen',
      myoReps: 'Myo-Reps',
      addDropset: '+ Dropsatz (-20%)',
      addRestPause: '+ Rest-Pause',
      supersetLabel: 'Supersatz',
      linkSuperset: 'Supersatz',
      formGuide: 'Übungsanleitung',
      primaryMuscles: 'Zielmuskulatur',
      formCues: 'Ausführungshinweise',
      rankingTitle: 'Trainings-Rangliste',
      yourRank: 'Dein Rang',
      muscleRanksTitle: 'Muskelgruppen-Ränge',
      youTag: 'Du',
      restCompletedTitle: 'Pause beendet!',
      restCompletedBody: 'Bereit für den nächsten Satz.',
      restSoundOn: 'Ton',
      restAlertsOn: 'Hinweise An',
      restEnableAlerts: 'Benachrichtigen',
      restTimerPause: 'Pause',
      restResume: 'Weiter',
      restCustomSec: 'Eigene (s)',
      restStart: 'Start',
      restDismiss: 'Fertig',
      restAutoStart: 'Auto pro Satz',
    },
    habitTracker: {
      ...en.physical.habitTracker,
      title: 'Tägliche Gewohnheiten',
      createHabit: 'Neue Gewohnheit',
      addHabitBtn: 'Erstellen',
      dailyChecklist: 'Heutige Liste',
      hydrationQuickTitle: 'Schnelle Wasserzufuhr',
      weeklyMatrixTitle: '7-Tage-Übersicht',
      todayHabitsOverview: 'Heutige Gewohnheiten',
      openHabits: 'Gewohnheiten öffnen',
    },
    achievements: {
      ...en.physical.achievements,
      badgesTitle: 'Abzeichen & Meilensteine',
      badgesSubtitle: 'Digitale Erfolge für Gewohnheitsserien, Wasserziele und Training',
      filterAll: 'Alle',
      filterUnlocked: 'Freigeschaltet',
      filterInProgress: 'In Arbeit',
      unlockedLabel: 'Erreicht',
      inProgressLabel: 'In Arbeit',
      nextMilestone: 'Nächstes Ziel',
      newlyUnlockedBanner: 'Neues Abzeichen freigeschaltet',
      unlockedCountOfTotal: 'erreicht',
      viewBadges: 'Alle Abzeichen',
      allEarnedTitle: 'Alle Abzeichen freigeschaltet!',
      categories: {
        habits: 'Gewohnheiten',
        hydration: 'Flüssigkeit',
        workouts: 'Training',
        nutrition: 'Ernährung',
      },
    },
  },
  mental: {
    ...en.mental,
    title: 'Geist & Fokus',
    tabs: {
      overview: 'Übersicht',
      journal: 'Tagebuch',
      work: 'Fokus & Arbeit',
      study: 'Lernen',
      reading: 'Lesen',
      sleep: 'Schlaf & Routinen',
      habits: 'Gewohnheiten',
    },
    journal: {
      ...en.mental.journal,
      tabLabel: 'Tagebuch',
      dailyPromptLabel: 'Impuls des Tages',
      bonusPromptBtn: 'Anderen Impuls testen',
      backToDailyBtn: 'Zurück zum Tagesimpuls',
      overviewCardTitle: 'Reflexionsimpuls des Tages',
      overviewWritten: 'Heutiger Eintrag gespeichert',
      overviewPending: 'Bereit für den heutigen Eintrag',
      overviewWriteBtn: 'Jetzt schreiben',
      overviewContinueBtn: 'Weiterschreiben',
      saveBtn: 'Eintrag speichern',
      updateBtn: 'Aktualisieren',
      archiveTitle: 'Reflexionsarchiv',
    },
  },
  reports: {
    ...en.reports,
    weeklyTab: 'Wochenrückblick',
    monthlyTab: 'Monatsbericht',
    pageTitle: 'Rückblick & Monatsberichte',
    printBtn: 'Drucken / PDF',
    shareBtn: 'Teilen',
    copyBtn: 'Kopieren',
    copiedBtn: 'Kopiert',
    downloadMdBtn: 'Als .md laden',
    documentTitle: 'Monatlicher Zusammenfassungsbericht',
    economicSection: '01. Finanz-Säule',
    physicalSection: '02. Körper-Säule',
    mentalSection: '03. Mental-Säule',
    goalsSection: '04. Ziele',
  },
  settings: {
    ...en.settings,
    title: 'Einstellungen, Barrierefreiheit & Daten',
    languageRegionTitle: 'Sprache & Einheiten',
    interfaceLanguage: 'App-Sprache',
    accessibilityTitle: 'Barrierefreiheit',
    themeTitle: 'Darstellung & Design',
    themeSubtitle: 'Zwischen Standard-Dunkel und hellem Hochkontrast wechseln oder System folgen',
    themeSystem: 'System (Auto)',
    themeDark: 'Dunkel (Standard)',
    themeLight: 'Hell (Hoher Kontrast)',
    themeSystemResolved: 'System aktiv',
    natureThemeTitle: 'Botanische Naturatmosphäre',
    natureThemeSubtitle: 'Tauche deinen Workspace in sanfte Naturverläufe für den Hell- und Dunkelmodus',
    natureSwitcherLabel: 'Natur-Design',
    natureThemes: {
      forest_green: {
        name: 'Waldgrün',
        tagline: 'Smaragd-Kronendach, Waldfarn & Moosnebel',
        flora: 'Waldfarn',
      },
      deep_ocean: {
        name: 'Tiefer Ozean',
        tagline: 'Pelagische Strömung, Meerglas & leuchtender Seetang',
        flora: 'Seetang',
      },
      sunset_desert: {
        name: 'Wüstensonnenuntergang',
        tagline: 'Warmer Sandstein, Canyon-Bernstein & Abend-Agave',
        flora: 'Canyon-Agave',
      },
    },
    saveChanges: 'Einstellungen speichern',
    savedNotice: 'Einstellungen gespeichert.',
    planSubtitle: 'Einheitlicher Kairos Performance Pro-Zugang im Web (Paddle & PayPal), Apple App Store und Google Play',
    dataTitle: 'Datenexport & Verwaltung',
  },
};

const it: TranslationBundle = {
  ...en,
  core: CORE_TRANSLATIONS.it,
  economic: ECONOMIC_TRANSLATIONS.it,
  mentalGoalsReviews: MENTAL_GOALS_REVIEWS_BUNDLES.it,
  physicalSuite: getPhysicalSuiteTranslations('it'),
  monetizationLegal: MONETIZATION_LEGAL_BUNDLES.it,
  growthSettings: GROWTH_SETTINGS_BUNDLES.it,
  nav: {
    dashboard: 'Oggi',
    economic: 'Finanze',
    physical: 'Salute & Corpo',
    mental: 'Mente & Focus',
    goals: 'Obiettivi',
    reviews: 'Revisione',
    analytics: 'Grafici',
    settings: 'Impostazioni',
    homeShort: 'Oggi',
    economicShort: 'Finanze',
    physicalShort: 'Salute',
    mentalShort: 'Mente',
    goalsShort: 'Obiettivi',
    reviewsShort: 'Report',
    analyticsShort: 'Dati',
    settingsShort: 'Opzioni',
    signOut: 'Esci',
    weeklyReviewBtn: 'Revisione',
  },
  physical: {
    ...en.physical,
    title: 'Salute & Corpo',
    overview: 'Panoramica',
    workouts: 'Allenamenti',
    nutrition: 'Nutrizione',
    habits: 'Corpo & Abitudini',
    measurements: 'Misure',
    scanMeal: 'Scansiona Pasto',
    addFood: 'Aggiungi Alimento',
    protein: 'Proteine',
    carbs: 'Carboidrati',
    fats: 'Grassi',
    hydration: 'Idratazione',
    breakfast: 'Colazione',
    lunch: 'Pranzo',
    dinner: 'Cena',
    snack: 'Spuntini',
    diaryTab: 'Diario',
    foodsDbTab: 'Database Alimenti',
    recipesTab: 'Ricette',
    plannerTab: 'Piano Settimanale',
    allCountries: 'Tutti i paesi e DB',
    createFood: 'Nuovo Alimento',
    createRecipe: 'Nuova Ricetta',
    proScanTitle: 'La scansione foto IA è una funzione Pro',
    proActivatePreview: 'Passa a Kairos Performance Pro',
    nutritionDetail: {
      ...en.physical.nutritionDetail,
      inspectAndAdjust: 'Dettagli e Porzione',
      editLoggedFood: 'Modifica Alimento',
      portionAndUnit: 'Quantità e Peso',
      gramsUnit: 'Grammi (g)',
      servingUnit: 'Porzioni',
      sugars: 'Zuccheri',
      saturatedFat: 'Grassi saturi',
      antioxidantIndex: '% Antiossidanti',
      foodWaterContent: 'Acqua contenuta',
      micronutrientsTitle: 'Vitamine e Minerali',
      showMicronutrients: 'Vedi vitamine e minerali',
      hideMicronutrients: 'Nascondi micronutrienti',
      saveChanges: 'Salva Modifiche',
    },
    workoutSuite: {
      ...en.physical.workoutSuite,
      trainTab: 'Allena & Routine',
      historyTab: 'Storico',
      analyticsTab: 'PR & Progressi',
      rankingTab: 'Classifica',
      exercisesTab: 'Esercizi',
      startEmpty: 'Allenamento Libero',
      finishWorkout: 'Termina',
      addExercise: 'Aggiungi Esercizio',
      addSet: 'Aggiungi Serie',
      previous: 'Precedente',
      weight: 'Peso',
      warmupSet: 'Riscaldamento',
      dropset: 'Dropset',
      restPause: 'Rest-Pause',
      failureSet: 'Cedimento',
      myoReps: 'Myo-Reps',
      addDropset: '+ Dropset (-20%)',
      addRestPause: '+ Rest-Pause',
      supersetLabel: 'Superset',
      linkSuperset: 'Superset',
      formGuide: 'Guida Tecnica',
      primaryMuscles: 'Muscoli Coinvolti',
      formCues: 'Punti Chiave',
      rankingTitle: 'Classifica Allenamento',
      yourRank: 'Il Tuo Grado',
      muscleRanksTitle: 'Padronanza Gruppi Muscolari',
      youTag: 'Tu',
      restCompletedTitle: 'Recupero terminato!',
      restCompletedBody: 'Pronto per la prossima serie.',
      restSoundOn: 'Suono',
      restAlertsOn: 'Avvisi Attivi',
      restEnableAlerts: 'Notifica',
      restTimerPause: 'Pausa',
      restResume: 'Riprendi',
      restCustomSec: 'Altro (s)',
      restStart: 'Avvia',
      restDismiss: 'Chiudi',
      restAutoStart: 'Auto a serie',
    },
    habitTracker: {
      ...en.physical.habitTracker,
      title: 'Abitudini Fisiche Quotidiane',
      createHabit: 'Nuova Abitudine',
      addHabitBtn: 'Crea Abitudine',
      dailyChecklist: 'Lista del Giorno',
      hydrationQuickTitle: 'Idratazione Rapida',
      weeklyMatrixTitle: 'Griglia 7 Giorni',
      todayHabitsOverview: 'Abitudini di Oggi',
      openHabits: 'Apri Abitudini',
    },
    achievements: {
      ...en.physical.achievements,
      badgesTitle: 'Badge e Traguardi',
      badgesSubtitle: 'Riconoscimenti digitali sbloccati con costanza, idratazione e allenamenti',
      filterAll: 'Tutti',
      filterUnlocked: 'Sbloccati',
      filterInProgress: 'In Corso',
      unlockedLabel: 'Sbloccato',
      inProgressLabel: 'In corso',
      nextMilestone: 'Prossimo Traguardo',
      newlyUnlockedBanner: 'Nuovo badge sbloccato',
      unlockedCountOfTotal: 'ottenuti',
      viewBadges: 'Vedi Badge',
      allEarnedTitle: 'Tutti i badge sbloccati!',
      categories: {
        habits: 'Abitudini',
        hydration: 'Idratazione',
        workouts: 'Allenamenti',
        nutrition: 'Nutrizione',
      },
    },
  },
  mental: {
    ...en.mental,
    title: 'Mente & Focus',
    tabs: {
      overview: 'Panoramica',
      journal: 'Diario',
      work: 'Focus & Lavoro',
      study: 'Studio',
      reading: 'Lettura',
      sleep: 'Sonno & Abitudini',
      habits: 'Abitudini',
    },
    journal: {
      ...en.mental.journal,
      tabLabel: 'Diario Riflessivo',
      dailyPromptLabel: 'Spunto del Giorno',
      bonusPromptBtn: 'Altro spunto',
      backToDailyBtn: 'Torna allo spunto di oggi',
      overviewCardTitle: 'Spunto Riflessivo di Oggi',
      overviewWritten: 'Riflessione di oggi salvata',
      overviewPending: 'In attesa della tua riflessione',
      overviewWriteBtn: 'Scrivi Riflessione',
      overviewContinueBtn: 'Continua a Scrivere',
      saveBtn: 'Salva Riflessione',
      updateBtn: 'Aggiorna Riflessione',
      archiveTitle: 'Archivio Riflessioni',
    },
  },
  reports: {
    ...en.reports,
    weeklyTab: 'Revisione Settimanale',
    monthlyTab: 'Report Mensile',
    pageTitle: 'Revisioni e Report Mensili',
    printBtn: 'Stampa / Salva PDF',
    shareBtn: 'Condividi',
    copyBtn: 'Copia Riepilogo',
    copiedBtn: 'Copiato',
    downloadMdBtn: 'Scarica .md',
    documentTitle: 'Report Mensile Riepilogativo',
    economicSection: '01. Pilastro Economico',
    physicalSection: '02. Pilastro Fisico',
    mentalSection: '03. Pilastro Mentale',
    goalsSection: '04. Obiettivi',
  },
  settings: {
    ...en.settings,
    title: 'Impostazioni, Accessibilità e Dati',
    languageRegionTitle: 'Lingua e Unità',
    interfaceLanguage: 'Lingua dell’App',
    accessibilityTitle: 'Accessibilità',
    themeTitle: 'Aspetto e Tema',
    themeSubtitle: 'Passa tra scuro predefinito e chiaro ad alto contrasto, o segui il sistema',
    themeSystem: 'Sistema (Auto)',
    themeDark: 'Scuro (Base)',
    themeLight: 'Chiaro (Alto Contrasto)',
    themeSystemResolved: 'Sistema attivo',
    natureThemeTitle: 'Atmosfera Botanica Naturale',
    natureThemeSubtitle: 'Immergi il tuo spazio in gradienti botanici calibrati per modalità chiara e scura',
    natureSwitcherLabel: 'Tema Natura',
    natureThemes: {
      forest_green: {
        name: 'Foresta Verde',
        tagline: 'Chioma smeraldo, felce selvatica e bruma di muschio',
        flora: 'Felce',
      },
      deep_ocean: {
        name: 'Oceano Profondo',
        tagline: 'Onda pelagica, vetro marino e alghe bioluminescenti',
        flora: 'Alghe Marine',
      },
      sunset_desert: {
        name: 'Deserto al Tramonto',
        tagline: 'Arenaria calda, ambra del canyon e agave crepuscolare',
        flora: 'Agave del Canyon',
      },
    },
    saveChanges: 'Salva Impostazioni',
    savedNotice: 'Impostazioni salvate.',
    planSubtitle: 'Accesso unificato a Kairos Performance Pro su Web (Paddle e PayPal), Apple App Store e Google Play',
    dataTitle: 'Esportazione e Gestione Dati',
  },
};

export const TRANSLATIONS: Record<AppLanguage, TranslationBundle> = {
  es,
  en,
  pt,
  fr,
  de,
  it,
};
