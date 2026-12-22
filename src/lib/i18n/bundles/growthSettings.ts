import type { AppLanguage } from '../../../types/domain.ts';

export interface GrowthSettingsTranslations {
  landing: {
    navOverview: string;
    navPillars: string;
    navSimulator: string;
    navPlans: string;
    languageAria: string;
    signInBtn: string;
    createAccountBtn: string;
    heroTag: string;
    heroTitle: string;
    heroSubtitle: string;
    heroPrimaryCta: string;
    heroSecondaryCta: string;
    heroAlt: string;
    systemAlt: string;
    pillarMoneyTitle: string;
    pillarMoneyDesc: string;
    pillarBodyTitle: string;
    pillarBodyDesc: string;
    pillarMindTitle: string;
    pillarMindDesc: string;
    systemTag: string;
    systemTitle: string;
    systemSubtitle: string;
    systemMoneyDesc: string;
    systemBodyDesc: string;
    systemMindDesc: string;
    simulatorTag: string;
    simulatorTitle: string;
    simulatorSubtitle: string;
    plansTag: string;
    plansTitle: string;
    plansSubtitle: string;
    freePlanTitle: string;
    freePlanSubtitle: string;
    freeForever: string;
    startFreeBtn: string;
    proMonthlyTitle: string;
    proMonthlySubtitle: string;
    perMonthUsd: string;
    chooseProMonthlyBtn: string;
    proAnnualBadge: string;
    proAnnualTitle: string;
    proAnnualSub: string;
    perYearUsd: string;
    startTrialBtn: string;
    transparentBilling: string;
    signInModalTitle: string;
    signInModalSubtitle: string;
    closeAria: string;
    signInLegalRequired: string;
    googleCancelledError: string;
    emailInvalidError: string;
    connecting: string;
    continueGoogle: string;
    orWithEmail: string;
    emailLabel: string;
    passwordLabel: string;
    signInEmailBtn: string;
    newHereQuizBtn: string;
  };
  onboarding: {
    headerSubtitle: string;
    languageAria: string;
    skipBtn: string;
    signOutBtn: string;
    closeQuizAria: string;
    quizTag: string;
    backBtn: string;
    saveCreateAccountBtn: string;
    nextBtn: string;
    savingBtn: string;
    updatePlanBtn: string;
    startPlanBtn: string;
    step1Title: string;
    step1Subtitle: string;
    activePillarsLabel: string;
    pillarBody: string;
    pillarMoney: string;
    pillarMind: string;
    pillarMindFull: string;
    step2Title: string;
    step2Subtitle: string;
    firstNameLabel: string;
    firstNamePlaceholder: string;
    lastNameLabel: string;
    lastNamePlaceholder: string;
    ageLabel: string;
    decreaseAgeAria: string;
    increaseAgeAria: string;
    weightLabel: string;
    heightCmLabel: string;
    heightFtInLabel: string;
    liveBaselineLabel: string;
    step3TitleNamed: string;
    step3TitleUnnamed: string;
    step3Subtitle: string;
    workoutsPerWeek: string;
    currentLevel: string;
    levels: {
      Beginner: string;
      Intermediate: string;
      Advanced: string;
    };
    availableEquipment: string;
    equipment: {
      'Full gym': string;
      'Home dumbbells': string;
      Bodyweight: string;
    };
    dietPreferenceLabel: string;
    dietPreferencePlaceholder: string;
    step4Title: string;
    step4Subtitle: string;
    initialFinancialGoal: string;
    currencyAria: string;
    defaultSavingsName: string;
    sleepTargetLabel: string;
    weeklyFocusLabel: string;
    starterHabitsLabel: string;
    daysPerWeekSuffix: string;
    activeSuffix: string;
    step5Title: string;
    step5Subtitle: string;
    whereFoundLabel: string;
    whereFoundPlaceholder: string;
    creatorCodeLabel: string;
    creatorCodePlaceholder: string;
    step6TitleNamed: string;
    step6TitleUnnamed: string;
    step6Subtitle: string;
    dailyCalories: string;
    protein: string;
    carbs: string;
    fats: string;
    activePillarsSummary: string;
    trainingPlanSummary: string;
    savingsGoalSummary: string;
    starterHabitsSummary: string;
    step7Title: string;
    step7Subtitle: string;
    creatingWorkspace: string;
    createWithGoogle: string;
    orSignUpEmail: string;
    emailLabel: string;
    passwordMinLabel: string;
    creatingAccount: string;
    createAndOpenPlan: string;
    alreadyHaveAccount: string;
    valEnterFirstName: string;
    valInvalidAge: string;
    valInvalidWeight: string;
    valInvalidHeight: string;
    valProfileSaveError: string;
    valAcceptTerms: string;
    valGoogleConnectError: string;
    valInvalidEmail: string;
    valPasswordMin: string;
    valEmailInUse: string;
    valEmailDisabled: string;
    valWeakPassword: string;
    valSignupGenericError: string;
    celebrateUpdatedLabel: string;
    celebratePersonalizedLabel: string;
    celebrateSublabel: string;
    autoApplyingTitle: string;
    autoApplyingSubtitle: string;
    autoApplyingFallbackError: string;
    archetypes: Record<'all_in_one' | 'body' | 'money' | 'mind', { title: string; desc: string }>;
    referrals: Record<'social_short' | 'youtube' | 'friend' | 'google' | 'ai_assistant' | 'other', string>;
    referralOtherFallback: string;
    fitnessGoals: Record<
      'Build muscle' | 'Lose fat & tone' | 'Build strength & consistency' | 'Improve cardiovascular fitness',
      { label: string; sub: string }
    >;
    starterHabits: Record<
      | 'hydrate_2l'
      | 'train_move'
      | 'protein_goal'
      | 'track_spending'
      | 'no_impulse'
      | 'deep_focus'
      | 'read_20'
      | 'sleep_schedule',
      string
    >;
  };
  settingsExtra: {
    saveSettingsError: string;
    exportBackupError: string;
    invalidBackupError: string;
    resetScopeError: string;
    deleteAccountError: string;
    unitKg: string;
    unitLbs: string;
    unitCm: string;
    unitIn: string;
    firstName: string;
    lastName: string;
    age: string;
    heightCm: string;
    publicUsernameLabel: string;
    referredByLabel: string;
    recalibratePrompt: string;
    openQuizBtn: string;
    providerAffiliateComp: string;
    providerTrial7d: string;
    providerFreeTier: string;
    trialDaySingular: string;
    trialDayPlural: string;
    trialStatusText: string;
    proAnnualInterval: string;
    proMonthlyInterval: string;
    billingSourceLabel: string;
    endsOn: string;
    renewsOn: string;
    startTrialBtn: string;
    choosePlanBtn: string;
    upgradeProBtn: string;
    manageBillingBtn: string;
    cancelingBtn: string;
    confirmPaypalCancelBtn: string;
    keepPlanBtn: string;
    cancelPaypalBtn: string;
    restorePurchasesBtn: string;
    freeLimitsTitle: string;
    freeLimitsDesc: string;
    readyTestMode: string;
    readyMode: string;
    pendingStripeKey: string;
    readySandbox: string;
    readyLive: string;
    pendingCredentials: string;
    connected: string;
    keysPending: string;
  };
  reminders: {
    panelTitle: string;
    panelSubtitle: string;
    enableAria: string;
    morningLabel: string;
    eveningLabel: string;
    streakProtection: string;
    weeklyReviewSunday: string;
    saving: string;
    saveTimesBtn: string;
    testAlertBtn: string;
    permissionLabel: string;
    noticeSavedBlocked: string;
    noticeScheduled: string;
    noticePaused: string;
    noticeSaveError: string;
    noticeTestSent: string;
    noticeTestBlocked: string;
    notifHabitTitle: string;
    notifHabitBody: string;
    notifStreakActiveTitle: string;
    notifStreakKeepTitle: string;
    notifStreakBody: string;
    notifWeeklyTitle: string;
    notifWeeklyBody: string;
    notifTestTitle: string;
    notifTestBody: string;
    webHabitTitle: string;
    webHabitBody: string;
    webStreakBody: string;
  };
  biometricSecurity: {
    panelTitle: string;
    panelSubtitle: string;
    enableAria: string;
    enabledBadge: string;
    disabledBadge: string;
    setupDeviceBtn: string;
    addDeviceBtn: string;
    registeringBtn: string;
    testBiometricBtn: string;
    verifyingBtn: string;
    deviceLabelInput: string;
    deviceLabelPlaceholder: string;
    timeoutLabel: string;
    timeoutImmediate: string;
    timeout1Min: string;
    timeout5Min: string;
    timeout15Min: string;
    registeredDevicesTitle: string;
    noDevicesYet: string;
    addedOnLabel: string;
    lastUsedLabel: string;
    neverUsed: string;
    removeDeviceAria: string;
    removingBtn: string;
    unsupportedTitle: string;
    unsupportedDesc: string;
    platformReadyHint: string;
    noPlatformSensorHint: string;
    noticeRegistered: string;
    noticeEnabled: string;
    noticeDisabled: string;
    noticeTimeoutSaved: string;
    noticeTestPassed: string;
    noticeRemoved: string;
    errorCancelled: string;
    errorAlreadyRegistered: string;
    errorSecurity: string;
    errorUnsupported: string;
    errorGeneric: string;
    lockTitle: string;
    lockSubtitle: string;
    unlockBtn: string;
    unlockingBtn: string;
    signOutFallbackBtn: string;
  };
  affiliates: {
    programTitle: string;
    programSubtitle: string;
    viewPartner: string;
    viewAdmin: string;
    refreshBtn: string;
    stripeConnectVerifiedNotice: string;
    enrollTermsError: string;
    celebrateEnrollTitle: string;
    celebrateEnrollSub: string;
    enrollSuccessNotice: string;
    enrollError: string;
    celebrateRedeemTitle: string;
    celebrateRedeemSub: string;
    redeemSuccessNotice: string;
    redeemError: string;
    payoutSavedNotice: string;
    payoutSaveError: string;
    stripeConnectStartError: string;
    creatorCreatedNotice: string;
    creatorCreateError: string;
    creatorStatusUpdatedNotice: string;
    creatorStatusError: string;
    batchCreatedNotice: string;
    batchNoEligibleNotice: string;
    batchRunError: string;
    commissionReleasedNotice: string;
    commissionReleaseError: string;
    paypalBatchSentNotice: string;
    paypalBatchError: string;
    stripeBatchSentNotice: string;
    stripeBatchError: string;
    batchMarkedPaidNotice: string;
    batchMarkPaidError: string;
    exportCsvError: string;
    charts: {
      defaultTitle: string;
      adminTitle: string;
      conversionsLabel: string;
      generatedLabel: string;
      refundedSuffix: string;
      annualTitle: string;
      annualSubtitle: string;
      monthlyLegend: string;
      cumulativeLegend: string;
      tooltipMonthlyConversions: string;
      tooltipCumulativeTotal: string;
      commissionsTitle: string;
      commissionsSubtitle: string;
      legendPaid: string;
      legendReady: string;
      legendHold: string;
      legendCumulative: string;
      tooltipPaid: string;
      tooltipReady: string;
      tooltipHold: string;
      tooltipCumulativeUsd: string;
      emptyActivityNote: string;
    };
    enroll: {
      title: string;
      subtitle: string;
      preferredCodeLabel: string;
      preferredCodePlaceholder: string;
      payoutMethodLabel: string;
      paypalOption: string;
      stripeOption: string;
      manualOption: string;
      paypalDestLabel: string;
      stripeDestLabel: string;
      manualDestLabel: string;
      manualDestPlaceholder: string;
      cycleNote: string;
      generating: string;
      generateBtn: string;
      vipPrompt: string;
      redeemSaving: string;
      redeemBtn: string;
    };
    partner: {
      codeLabel: string;
      perConversionSuffix: string;
      statusActive: string;
      statusPaused: string;
      statusRevoked: string;
      codeCopied: string;
      copyCode: string;
      linkCopied: string;
      copyRefLink: string;
      peopleReferred: string;
      onMonthlyPlanSuffix: string;
      peoplePaidAnnual: string;
      voidSuffix: string;
      grossBilledSuffix: string;
      refundHoldLabel: string;
      readyPaidLabel: string;
      payoutHeader: string;
      payoutStripeReady: string;
      payoutPaypalReady: string;
      payoutManualReady: string;
      payoutActionRequired: string;
      bankConnected: string;
      connectBank: string;
      optPaypalTitle: string;
      optPaypalDesc: string;
      optStripeTitle: string;
      optStripeDesc: string;
      optManualTitle: string;
      optManualDesc: string;
      destPaypalLabel: string;
      destStripeLabel: string;
      destManualLabel: string;
      destManualPlaceholder: string;
      saving: string;
      saveMethodBtn: string;
      trackerTitle: string;
      trackerSubtitle: string;
      filterMonthAria: string;
      allMonths: string;
      noConversionsTitle: string;
      noConversionsDesc: string;
      copiedShort: string;
      copyReferralLinkBtn: string;
      colPayoutMonth: string;
      colAnnuals: string;
      colHold: string;
      colReady: string;
      colPaid: string;
      colNetTotal: string;
      colBatchStatus: string;
      batchPaidOut: string;
      batchReady: string;
      batchRetryPending: string;
      batchPendingCut: string;
      batchInHold: string;
      ledgerTitle: string;
      filterAll: string;
      filterHold: string;
      filterReady: string;
      filterPaid: string;
      filterVoided: string;
      colDate: string;
      colProvider: string;
      colCutMonth: string;
      colStatus: string;
      colCommission: string;
      emptyFilterMsg: string;
      statusVoided: string;
      statusPaid: string;
      statusReady: string;
      statusHoldUntil: string;
      payoutsTitle: string;
      payoutsSubtitle: string;
      colMonth: string;
      colMethodDest: string;
      colSales: string;
      colAmount: string;
      colStatusRef: string;
      statusRetry: string;
      statusScheduled: string;
    };
    admin: {
      title: string;
      subtitle: string;
      includeHeldLabel: string;
      exportCsvBtn: string;
      createBatchBtn: string;
      peopleReferred: string;
      activeAffiliatesSuffix: string;
      peoplePaidAnnual: string;
      grossRevenueSuffix: string;
      owedAffiliates: string;
      inHoldSuffix: string;
      paidAffiliates: string;
      refundedVoidedSuffix: string;
      inviteTitle: string;
      creatorNamePlaceholder: string;
      creatorEmailPlaceholder: string;
      publicCodePlaceholder: string;
      hold30Option: string;
      hold14Option: string;
      hold0Option: string;
      syncStripePromo: string;
      generateVipRefBtn: string;
      readyToSendPrefix: string;
      singleUseVipLabel: string;
      copied: string;
      copyVip: string;
      publicLinkLabel: string;
      copyLink: string;
      partnersSectionTitle: string;
      colPartner: string;
      colPublicCode: string;
      colTierVip: string;
      colSignupsPaid: string;
      colHoldReadyPaid: string;
      colActions: string;
      stripeVerified: string;
      stripeIncomplete: string;
      missingPayoutDetails: string;
      selfEnrolled: string;
      ofWord: string;
      grossSuffix: string;
      payNowBtn: string;
      pauseBtn: string;
      activateBtn: string;
      revokeBtn: string;
      conversionsTitle: string;
      conversionsSubtitle: string;
      emptyConversionsDesc: string;
      colDatePaid: string;
      colCustomer: string;
      colPaidPlan: string;
      colAffiliate: string;
      colStatus: string;
      colCommission: string;
      colAction: string;
      statusVoidedShort: string;
      statusPaidShort: string;
      statusReadyShort: string;
      statusHoldUntilShort: string;
      releaseHoldBtn: string;
      batchesTitle: string;
      batchesSubtitle: string;
      colMonth: string;
      colPartnerDest: string;
      colSales: string;
      colTotalUsd: string;
      colPayAffiliate: string;
      copyEmail: string;
      noPayoutDest: string;
      copyUsd: string;
      sendPaypalApi: string;
      sendStripeConnect: string;
      openPaypalWeb: string;
      transferRefPlaceholder: string;
      confirmPaidBtn: string;
    };
  };
}

const en: GrowthSettingsTranslations = {
  landing: {
    navOverview: 'Overview',
    navPillars: 'Pillars',
    navSimulator: 'Simulator',
    navPlans: 'Plans',
    languageAria: 'Select language',
    signInBtn: 'Sign in',
    createAccountBtn: 'Create account',
    heroTag: 'Kairos Performance · Personal Tracker',
    heroTitle: 'Track your money, body, and focus in one place.',
    heroSubtitle:
      'See your net worth, training volume, nutrition, and daily focus habits side by side. Clear numbers, zero clutter.',
    heroPrimaryCta: 'Create account & personalize',
    heroSecondaryCta: 'I already have an account',
    heroAlt: 'Kairós workspace desk with journal and brass calipers',
    systemAlt: 'Minimalist desk representing physical training, reading, and structured planning',
    pillarMoneyTitle: 'Money',
    pillarMoneyDesc: 'Cashflow, budgets, savings, portfolio, and forecasts',
    pillarBodyTitle: 'Body & Health',
    pillarBodyDesc: 'Workouts, rest timer, macros, micros, and measurements',
    pillarMindTitle: 'Mind & Focus',
    pillarMindDesc: 'Deep work, study timers, journal, reading, and sleep',
    systemTag: 'One Connected View',
    systemTitle: 'Three areas that shape your week',
    systemSubtitle:
      'Investing monthly, training consistently, sleeping well, and reading regularly belong together. Kairos Performance keeps your daily logs and long-term goals side by side without noise.',
    systemMoneyDesc:
      'Net worth ledger, monthly budgets, savings plans, portfolio holdings, and compound growth forecasts.',
    systemBodyDesc:
      'Training routines, rest timer, macro & micronutrient tracking, international foods, and body measurements.',
    systemMindDesc:
      'Deep work logs, focus timer, daily reflection journal, reading tracker, sleep, and daily habits.',
    simulatorTag: 'Compound Calculator',
    simulatorTitle: 'Preview long-term growth in real time',
    simulatorSubtitle:
      'Adjust contributions, return assumptions, annual fees, and inflation below to compare nominal growth versus real purchasing power.',
    plansTag: 'USD Plans · Web, iOS & Android',
    plansTitle: 'Start free. Expand anytime.',
    plansSubtitle: 'One unified subscription across your web workspace, Apple App Store, and Google Play.',
    freePlanTitle: 'Free Plan',
    freePlanSubtitle: 'For building steady daily habits',
    freeForever: 'forever',
    startFreeBtn: 'Start Free',
    proMonthlyTitle: 'Pro Monthly',
    proMonthlySubtitle: 'Monthly USD billing · Cancel anytime',
    perMonthUsd: '/ month USD',
    chooseProMonthlyBtn: 'Choose Pro Monthly ($15/mo)',
    proAnnualBadge: 'Best value · Save {pct}%',
    proAnnualTitle: 'Pro Annual',
    proAnnualSub: '{price}/mo equivalent · 7-day free trial',
    perYearUsd: '/ year USD',
    startTrialBtn: 'Start 7-Day Free Trial',
    transparentBilling:
      'Transparent billing: Monthly Plan $15 USD/month or Annual Plan $79.99 USD/year (7-day free trial). Cancel anytime in Settings > Subscription, Stripe/PayPal, or your mobile app store.',
    signInModalTitle: 'Sign in to Kairos',
    signInModalSubtitle: 'Open your workspace or create an account via quiz.',
    closeAria: 'Close',
    signInLegalRequired: 'You must accept the Terms and Conditions and Privacy Policy to continue.',
    googleCancelledError: 'Sign-in was cancelled or failed. Please try again.',
    emailInvalidError: 'Invalid email or password. Please check and try again.',
    connecting: 'Connecting...',
    continueGoogle: 'Continue with Google',
    orWithEmail: 'or with email',
    emailLabel: 'Email',
    passwordLabel: 'Password',
    signInEmailBtn: 'Sign in with email',
    newHereQuizBtn: 'New here? Take the quiz & personalize your plan →',
  },
  onboarding: {
    headerSubtitle: 'Personal quiz · Step {step} of {total}',
    languageAria: 'Select language',
    skipBtn: 'Skip',
    signOutBtn: 'Sign out',
    closeQuizAria: 'Close quiz',
    quizTag: 'Personalization quiz',
    backBtn: 'Back',
    saveCreateAccountBtn: 'Save & create account',
    nextBtn: 'Next',
    savingBtn: 'Saving...',
    updatePlanBtn: 'Update my plan',
    startPlanBtn: 'Start with my plan',
    step1Title: 'What is your top priority in Kairos?',
    step1Subtitle:
      'Pick your primary focus so we tailor your dashboard, macros, habits, and targets from day one.',
    activePillarsLabel: 'Active pillars in your workspace',
    pillarBody: 'Body',
    pillarMoney: 'Money',
    pillarMind: 'Mind',
    pillarMindFull: 'Mind',
    step2Title: 'Tell us about yourself',
    step2Subtitle: "We'll calculate your daily calories, protein target, and starting baseline.",
    firstNameLabel: 'First Name *',
    firstNamePlaceholder: 'e.g., Alex',
    lastNameLabel: 'Last Name (optional)',
    lastNamePlaceholder: 'e.g., Rivera',
    ageLabel: 'Age (years)',
    decreaseAgeAria: 'Decrease age',
    increaseAgeAria: 'Increase age',
    weightLabel: 'Weight ({unit})',
    heightCmLabel: 'Height (cm)',
    heightFtInLabel: 'Height (ft / in)',
    liveBaselineLabel: 'Live baseline estimate',
    step3TitleNamed: '{name}, how do you want to train & fuel?',
    step3TitleUnnamed: 'How do you want to train & fuel?',
    step3Subtitle: 'Select your training goal, weekly cadence, and current experience level.',
    workoutsPerWeek: 'Workouts per week',
    currentLevel: 'Current level',
    levels: {
      Beginner: 'Beginner',
      Intermediate: 'Interm.',
      Advanced: 'Advanced',
    },
    availableEquipment: 'Available equipment',
    equipment: {
      'Full gym': 'Full gym',
      'Home dumbbells': 'Home',
      Bodyweight: 'Bodyweight',
    },
    dietPreferenceLabel: 'Diet preference (optional)',
    dietPreferencePlaceholder: 'e.g., High-protein, Vegetarian...',
    step4Title: 'Money, recovery & daily habits',
    step4Subtitle: 'Set your currency, first savings goal, and daily habits to track starting today.',
    initialFinancialGoal: 'Initial financial goal',
    currencyAria: 'Currency',
    defaultSavingsName: 'Emergency Fund',
    sleepTargetLabel: 'Sleep target (hrs/night)',
    weeklyFocusLabel: 'Weekly focus / study',
    starterHabitsLabel: 'Starter daily habits (pick up to 6)',
    daysPerWeekSuffix: 'days/wk',
    activeSuffix: 'active',
    step5Title: 'How did you discover Kairos?',
    step5Subtitle: 'Quick tap—and optionally apply a creator or invite code.',
    whereFoundLabel: 'Where did you find us? (optional)',
    whereFoundPlaceholder: 'e.g., Podcast, event, community...',
    creatorCodeLabel: 'Creator / promo code (optional)',
    creatorCodePlaceholder: 'e.g., CREATOR20',
    step6TitleNamed: 'Your plan is ready, {name}',
    step6TitleUnnamed: 'Your personalized plan is ready',
    step6Subtitle: 'We configured your daily targets, macros, and starter habits with +50 welcome XP.',
    dailyCalories: 'Daily calories',
    protein: 'Protein',
    carbs: 'Carbs',
    fats: 'Fats',
    activePillarsSummary: 'Active pillars',
    trainingPlanSummary: 'Training plan',
    savingsGoalSummary: 'Savings goal',
    starterHabitsSummary: 'Starter daily habits',
    step7Title: 'Create your account to save your plan',
    step7Subtitle: 'Your personalized plan applies automatically the moment your account is created.',
    creatingWorkspace: 'Creating workspace...',
    createWithGoogle: 'Create account with Google',
    orSignUpEmail: 'Or sign up with email & password',
    emailLabel: 'Email address',
    passwordMinLabel: 'Password (min. 6 characters)',
    creatingAccount: 'Creating account...',
    createAndOpenPlan: 'Create account & open plan',
    alreadyHaveAccount: 'Already have an account? Sign in here',
    valEnterFirstName: 'Please enter your first name to personalize your plan.',
    valInvalidAge: 'Please enter a valid age between 13 and 110.',
    valInvalidWeight: 'Please enter a valid weight (25–350 kg / 55–770 lbs).',
    valInvalidHeight: 'Please enter a valid height (80–260 cm / 31–102 in).',
    valProfileSaveError: 'Unable to save your profile. Please try again.',
    valAcceptTerms: 'You must accept the Terms and Conditions and Privacy Policy to create an account.',
    valGoogleConnectError: 'Could not connect with Google. Please try again.',
    valInvalidEmail: 'Please enter a valid email address.',
    valPasswordMin: 'Password must be at least 6 characters.',
    valEmailInUse: 'This email is already registered. Use "Sign in" instead.',
    valEmailDisabled:
      'Email sign-up is disabled for this project; use "Continue with Google" above to create your account instantly.',
    valWeakPassword: 'Please choose a stronger password (6+ chars).',
    valSignupGenericError: 'Could not create your account. Please try again.',
    celebrateUpdatedLabel: 'Plan updated!',
    celebratePersonalizedLabel: 'Workspace personalized!',
    celebrateSublabel: 'Targets, macros, and starter habits are live.',
    autoApplyingTitle: 'Applying your personalized plan...',
    autoApplyingSubtitle: 'Saving your daily calories, financial target, and starter habits.',
    autoApplyingFallbackError: 'Review your quiz answers to finish setup.',
    archetypes: {
      all_in_one: {
        title: '360° All-In-One',
        desc: 'Track calories, workouts, money, and daily focus side by side.',
      },
      body: {
        title: 'Body & Fitness',
        desc: 'Prioritize strength training, macros, calories, and workout streaks.',
      },
      money: {
        title: 'Money & Wealth',
        desc: 'Master daily expenses, budgets, savings targets, and net worth.',
      },
      mind: {
        title: 'Focus & Habits',
        desc: 'Build daily discipline with focus sessions, reading, and better sleep.',
      },
    },
    referrals: {
      social_short: 'TikTok / Instagram Reels',
      youtube: 'YouTube',
      friend: 'Friend or colleague',
      google: 'Google Search',
      ai_assistant: 'ChatGPT / AI Assistant',
      other: 'Other source',
    },
    referralOtherFallback: 'Other',
    fitnessGoals: {
      'Build muscle': { label: 'Build muscle', sub: 'Lean surplus and progressive overload' },
      'Lose fat & tone': { label: 'Lose fat & lean out', sub: 'Sustainable deficit preserving muscle' },
      'Build strength & consistency': {
        label: 'Strength & consistency',
        sub: 'Maintenance fuel and steady progression',
      },
      'Improve cardiovascular fitness': {
        label: 'Endurance & energy',
        sub: 'Cardio capacity and recovery',
      },
    },
    starterHabits: {
      hydrate_2l: 'Drink 2L of water',
      train_move: 'Train or walk 30 min',
      protein_goal: 'Hit daily protein target',
      track_spending: 'Log daily expenses',
      no_impulse: 'Zero impulse spending',
      deep_focus: 'Distraction-free focus block',
      read_20: 'Read for 20 minutes',
      sleep_schedule: 'Keep target bedtime',
    },
  },
  settingsExtra: {
    saveSettingsError: 'Unable to save settings.',
    exportBackupError: 'Unable to export backup.',
    invalidBackupError: 'Invalid backup JSON file.',
    resetScopeError: 'Unable to reset selected data.',
    deleteAccountError: 'Unable to delete account.',
    unitKg: 'Kilograms (kg)',
    unitLbs: 'Pounds (lbs)',
    unitCm: 'Centimeters (cm)',
    unitIn: 'Inches (in)',
    firstName: 'First Name',
    lastName: 'Last Name',
    age: 'Age',
    heightCm: 'Height (cm)',
    publicUsernameLabel: 'Public @username (for friend leaderboard)',
    referredByLabel: 'Creator / Promo attribution',
    recalibratePrompt: 'Want to recalibrate your targets, calories, and starter habits step by step?',
    openQuizBtn: 'Personalization quiz',
    providerAffiliateComp: 'Affiliate Creator Comp',
    providerTrial7d: '7-day free trial',
    providerFreeTier: 'Free tier',
    trialDaySingular: 'day left',
    trialDayPlural: 'days left',
    trialStatusText: 'Pro Trial ({count} {unit})',
    proAnnualInterval: 'Pro Annual ({price}/yr)',
    proMonthlyInterval: 'Pro Monthly ({price}/mo)',
    billingSourceLabel: 'Billing source:',
    endsOn: 'Ends on {date}',
    renewsOn: 'Renews on {date}',
    startTrialBtn: 'Start 7-day free trial',
    choosePlanBtn: 'Choose Plan',
    upgradeProBtn: 'Upgrade to Kairos Performance Pro',
    manageBillingBtn: 'Manage Billing',
    cancelingBtn: 'Canceling...',
    confirmPaypalCancelBtn: 'Confirm PayPal Cancel',
    keepPlanBtn: 'Keep Plan',
    cancelPaypalBtn: 'Cancel PayPal Subscription',
    restorePurchasesBtn: 'Restore Purchases',
    freeLimitsTitle: 'Current Free Plan Limits',
    freeLimitsDesc:
      'Standard manual logging included (2-Tap Quick Log & AI Coach require Pro). Up to {goals} active goal/pillar · {habits} habits · {foods} custom foods · {recipes} recipes · AI photo meal scan requires Pro.',
    readyTestMode: 'Ready (Test Mode)',
    readyMode: 'Ready',
    pendingStripeKey: 'STRIPE_SECRET_KEY pending',
    readySandbox: 'Ready (Sandbox)',
    readyLive: 'Ready (Live)',
    pendingCredentials: 'Credentials pending',
    connected: 'Connected',
    keysPending: 'Keys pending',
  },
  reminders: {
    panelTitle: 'Mobile Streak & Habit Reminders',
    panelSubtitle: 'Local alerts on iOS, Android, and Web to protect your streak and daily habits.',
    enableAria: 'Enable reminders',
    morningLabel: 'Morning habits & affirmation',
    eveningLabel: 'Evening streak check-in',
    streakProtection: 'Streak protection nudge',
    weeklyReviewSunday: 'Sunday weekly review alert',
    saving: 'Saving...',
    saveTimesBtn: 'Save reminder times',
    testAlertBtn: 'Send test alert',
    permissionLabel: 'Permission:',
    noticeSavedBlocked: 'Saved to your profile, though device notifications are currently blocked.',
    noticeScheduled: 'Daily streak and habit reminders scheduled.',
    noticePaused: 'Reminders paused.',
    noticeSaveError: 'Unable to save reminder preferences.',
    noticeTestSent: 'Test reminder dispatched.',
    noticeTestBlocked: 'Allow notifications in your device or browser to receive alerts.',
    notifHabitTitle: 'Kairos · Morning habits & focus',
    notifHabitBody: 'Check today’s habits, review your affirmation, and lock in your focus block.',
    notifStreakActiveTitle: 'Protect your {streak}-day streak',
    notifStreakKeepTitle: 'Keep your daily streak alive',
    notifStreakBody: 'Log a meal, expense, or workout in 2 taps before the day ends.',
    notifWeeklyTitle: 'Kairos Weekly Review',
    notifWeeklyBody: 'Take 5 minutes to review your weekly calories, spending, workouts, and focus.',
    notifTestTitle: 'Kairos Performance · Test reminder',
    notifTestBody: 'Your daily streak and habit reminders are active.',
    webHabitTitle: 'Kairos · Habits & Affirmation',
    webHabitBody: 'Review today’s habits and start your focus block.',
    webStreakBody: 'Log a meal, expense, or workout in 2 taps.',
  },
  biometricSecurity: {
    panelTitle: 'Biometric App Lock & Quick Access',
    panelSubtitle: 'Require Face ID, Touch ID, or device biometrics when opening Kairos on mobile.',
    enableAria: 'Enable biometric app lock',
    enabledBadge: 'Protected',
    disabledBadge: 'Off',
    setupDeviceBtn: 'Enable & register this device',
    addDeviceBtn: 'Add this device',
    registeringBtn: 'Waiting for biometrics...',
    testBiometricBtn: 'Test biometrics',
    verifyingBtn: 'Verifying...',
    deviceLabelInput: 'Device name',
    deviceLabelPlaceholder: 'e.g., iPhone 16 Pro · Face ID',
    timeoutLabel: 'Re-lock after leaving the app',
    timeoutImmediate: 'Every time app opens',
    timeout1Min: 'After 1 minute away',
    timeout5Min: 'After 5 minutes away',
    timeout15Min: 'After 15 minutes away',
    registeredDevicesTitle: 'Registered devices',
    noDevicesYet: 'No biometric devices registered yet. Register this device to enable biometric lock.',
    addedOnLabel: 'Added',
    lastUsedLabel: 'Last used',
    neverUsed: 'Never',
    removeDeviceAria: 'Remove biometric device',
    removingBtn: 'Removing...',
    unsupportedTitle: 'Biometric unlock unavailable here',
    unsupportedDesc: 'WebAuthn requires HTTPS (or localhost) and a browser with biometric passkey support.',
    platformReadyHint: 'Device biometrics ready (Face ID / Touch ID / Fingerprint).',
    noPlatformSensorHint: 'No built-in platform biometric sensor detected, though an external passkey may work.',
    noticeRegistered: 'Device registered and biometric app lock enabled.',
    noticeEnabled: 'Biometric app lock enabled.',
    noticeDisabled: 'Biometric app lock disabled.',
    noticeTimeoutSaved: 'Auto-lock timing updated.',
    noticeTestPassed: 'Biometric identity verified successfully.',
    noticeRemoved: 'Biometric device removed.',
    errorCancelled: 'Biometric prompt was cancelled or timed out.',
    errorAlreadyRegistered: 'This device already has an active biometric key for your account.',
    errorSecurity: 'Biometric authentication is blocked on this origin or non-HTTPS connection.',
    errorUnsupported: 'This browser or device does not support WebAuthn biometrics.',
    errorGeneric: 'Could not complete biometric verification.',
    lockTitle: 'Kairos is locked',
    lockSubtitle: 'Verify with Face ID, Touch ID, or device biometrics to continue.',
    unlockBtn: 'Unlock with Biometrics',
    unlockingBtn: 'Verifying biometrics...',
    signOutFallbackBtn: 'Sign out instead',
  },
  affiliates: {
    programTitle: 'Affiliate Program',
    programSubtitle:
      'Generate your unique referral code and track monthly $10.00 USD commissions for every annual Pro conversion.',
    viewPartner: 'Partner View',
    viewAdmin: 'Admin Payouts',
    refreshBtn: 'Refresh',
    stripeConnectVerifiedNotice: 'Stripe Connect payout account verified.',
    enrollTermsError: 'You must accept the Terms and Conditions and Privacy Policy to enroll in the affiliate program.',
    celebrateEnrollTitle: 'Affiliate Code Created!',
    celebrateEnrollSub: 'Earn $10.00 USD monthly per annual Pro conversion',
    enrollSuccessNotice:
      'Your unique referral code {code} is active and tracking $10.00 USD annual conversions.',
    enrollError: 'Unable to generate your referral code.',
    celebrateRedeemTitle: 'Creator Pro Activated!',
    celebrateRedeemSub: 'Your affiliate referral link is live ($10 USD per non-refunded annual sale)',
    redeemSuccessNotice: 'Complimentary Creator Pro activated and affiliate partner dashboard unlocked.',
    redeemError: 'Unable to redeem affiliate VIP code.',
    payoutSavedNotice: 'Monthly payout preference saved.',
    payoutSaveError: 'Failed to save payout preference.',
    stripeConnectStartError: 'Unable to start Stripe Connect onboarding.',
    creatorCreatedNotice:
      'Creator "{name}" created with public code {code} and VIP code {vip}.',
    creatorCreateError: 'Failed to create affiliate creator.',
    creatorStatusUpdatedNotice: 'Updated {name} status to {status}.',
    creatorStatusError: 'Failed to update creator status.',
    batchCreatedNotice:
      'Payout batch {month} created ({count} batch(es)). Send payment below via PayPal, Stripe Connect, or manual transfer.',
    batchNoEligibleNotice:
      'No unbatched eligible commissions found. If conversions are still in the 30-day refund hold, enable "Include 30d held commissions" or release the hold below.',
    batchRunError: 'Failed to run monthly payouts.',
    commissionReleasedNotice: 'Commission #{id} released from hold and ready to pay.',
    commissionReleaseError: 'Failed to release commission hold.',
    paypalBatchSentNotice: 'Payout #{id} sent to the affiliate via PayPal Payouts.',
    paypalBatchError: 'PayPal payout failed.',
    stripeBatchSentNotice: 'Transfer #{id} sent to the affiliate via Stripe Connect.',
    stripeBatchError: 'Stripe Connect payout failed.',
    batchMarkedPaidNotice: 'Payout batch #{id} confirmed as paid.',
    batchMarkPaidError: 'Failed to mark payout batch paid.',
    exportCsvError: 'Unable to export affiliate CSV.',
    charts: {
      defaultTitle: 'Premium Conversions & Commissions',
      adminTitle: 'Program-Wide Conversions & Commissions',
      conversionsLabel: 'Conversions:',
      generatedLabel: 'Commissions generated:',
      refundedSuffix: 'refunded',
      annualTitle: 'Annual Premium Conversions',
      annualSubtitle: 'Monthly volume & cumulative total',
      monthlyLegend: 'Monthly',
      cumulativeLegend: 'Cumulative',
      tooltipMonthlyConversions: 'Monthly Conversions',
      tooltipCumulativeTotal: 'Cumulative Total',
      commissionsTitle: 'Generated Commissions ($ USD)',
      commissionsSubtitle: 'Breakdown by payout stage & cumulative',
      legendPaid: 'Paid',
      legendReady: 'Ready',
      legendHold: 'Hold',
      legendCumulative: 'Cumulative',
      tooltipPaid: 'Paid',
      tooltipReady: 'Ready for Payout',
      tooltipHold: 'In 30d Hold',
      tooltipCumulativeUsd: 'Cumulative Generated ($)',
      emptyActivityNote:
        'Every non-refunded annual Pro conversion automatically adds +1 conversion and +$10.00 USD across these charts.',
    },
    enroll: {
      title: 'Generate your unique referral code',
      subtitle:
        'Create your custom referral code to share Kairos Performance. You earn $10.00 USD for every paid annual Pro conversion that clears the 30-day refund window, tracked and batched monthly.',
      preferredCodeLabel: 'Preferred code (optional)',
      preferredCodePlaceholder: 'Auto if blank (e.g. ALEX2026)',
      payoutMethodLabel: 'How do you want to get paid?',
      paypalOption: 'PayPal (automated payout)',
      stripeOption: 'Stripe Connect (bank deposit)',
      manualOption: 'Wise / Bank Transfer / Zelle',
      paypalDestLabel: 'Your PayPal email',
      stripeDestLabel: 'Contact email (connect bank next)',
      manualDestLabel: 'Wise / Bank IBAN / Zelle handle',
      manualDestPlaceholder: 'Wise email, IBAN/CLABE, or @handle',
      cycleNote: 'Commission: $10.00 USD / paid annual upgrade · Automated monthly cycle',
      generating: 'Generating...',
      generateBtn: 'Generate Referral Code',
      vipPrompt: 'Have an invited Creator VIP code (complimentary Pro)?',
      redeemSaving: 'Activating...',
      redeemBtn: 'Redeem VIP Pro',
    },
    partner: {
      codeLabel: 'Code:',
      perConversionSuffix: 'non-refunded annual conversion',
      statusActive: 'Active',
      statusPaused: 'Paused',
      statusRevoked: 'Revoked',
      codeCopied: 'Code copied',
      copyCode: 'Copy code',
      linkCopied: 'Link copied',
      copyRefLink: 'Copy ?ref= link',
      peopleReferred: 'People Referred',
      onMonthlyPlanSuffix: 'on monthly plan',
      peoplePaidAnnual: 'People Who Paid (Annual)',
      voidSuffix: 'void',
      grossBilledSuffix: 'gross billed',
      refundHoldLabel: 'Refund Hold ({days}d)',
      readyPaidLabel: 'Ready / Paid',
      payoutHeader: 'Where You Receive Payouts ($10 USD per annual conversion)',
      payoutStripeReady: 'Bank account verified via Stripe Connect Express — ready for automatic deposits.',
      payoutPaypalReady: 'Ready for PayPal transfer to {dest}',
      payoutManualReady: 'Payout destination saved: {dest}',
      payoutActionRequired:
        'Action required: enter your PayPal email, connect your bank account, or add Wise/Bank details so payouts can be transferred to you.',
      bankConnected: 'Bank Connected (Stripe)',
      connectBank: 'Connect Bank (Stripe Express)',
      optPaypalTitle: 'PayPal',
      optPaypalDesc: 'Direct transfer to your PayPal email',
      optStripeTitle: 'Stripe Connect',
      optStripeDesc: 'Automated bank deposit via Stripe',
      optManualTitle: 'Wise / Bank Wire / Zelle',
      optManualDesc: 'IBAN, CLABE, Wise, or @handle',
      destPaypalLabel: 'PayPal account email address *',
      destStripeLabel: 'Contact email (also click "Connect Bank" above)',
      destManualLabel: 'Payout account details (Wise email, Bank IBAN/CLABE, or Zelle) *',
      destManualPlaceholder: 'e.g. Wise: you@mail.com, Zelle: @tag, or IBAN/CLABE',
      saving: 'Saving...',
      saveMethodBtn: 'Save Payout Method',
      trackerTitle: 'Monthly $10 Commission Tracker',
      trackerSubtitle: 'Every annual Pro conversion accrues $10.00 USD into your monthly payout cycle.',
      filterMonthAria: 'Filter by month',
      allMonths: 'All Months',
      noConversionsTitle: 'No annual conversions tracked yet',
      noConversionsDesc:
        'Share {url} to start earning $10.00 USD monthly for every user who upgrades to Kairos Pro Annual.',
      copiedShort: 'Copied',
      copyReferralLinkBtn: 'Copy Referral Link',
      colPayoutMonth: 'Payout Month',
      colAnnuals: 'Annuals',
      colHold: 'Hold',
      colReady: 'Ready',
      colPaid: 'Paid',
      colNetTotal: 'Net Total',
      colBatchStatus: 'Batch Status',
      batchPaidOut: 'Paid Out',
      batchReady: 'Batch Ready',
      batchRetryPending: 'Retry Pending',
      batchPendingCut: 'Pending Cut',
      batchInHold: 'In Hold Window',
      ledgerTitle: 'Annual Conversion Ledger',
      filterAll: 'All',
      filterHold: 'Hold',
      filterReady: 'Ready',
      filterPaid: 'Paid',
      filterVoided: 'Voided',
      colDate: 'Date',
      colProvider: 'Provider',
      colCutMonth: 'Payout Month',
      colStatus: 'Status',
      colCommission: 'Commission',
      emptyFilterMsg: 'No annual conversions match the selected filter.',
      statusVoided: 'Voided (refunded)',
      statusPaid: 'Paid',
      statusReady: 'Ready for payout',
      statusHoldUntil: 'Hold until {date}',
      payoutsTitle: 'Payout Transfers Sent to You',
      payoutsSubtitle: 'Monthly payout batches scheduled or transferred to your saved payout destination.',
      colMonth: 'Month',
      colMethodDest: 'Method & Destination',
      colSales: 'Sales',
      colAmount: 'Amount',
      colStatusRef: 'Status / Reference',
      statusRetry: 'Retry Pending',
      statusScheduled: 'Scheduled for payout',
    },
    admin: {
      title: 'Admin Affiliate & Monthly Payout Console',
      subtitle:
        'Track paying subscribers, optionally release 30-day holds, and pay affiliates via PayPal, Stripe Connect, or manual transfer.',
      includeHeldLabel: 'Include 30d held commissions (pay now)',
      exportCsvBtn: 'Export CSV',
      createBatchBtn: 'Create Payout Batch ({month})',
      peopleReferred: 'People Referred',
      activeAffiliatesSuffix: 'active affiliates',
      peoplePaidAnnual: 'People Who Paid (Annual)',
      grossRevenueSuffix: 'gross revenue',
      owedAffiliates: 'Owed to Affiliates',
      inHoldSuffix: 'in 30d hold',
      paidAffiliates: 'Paid to Affiliates',
      refundedVoidedSuffix: 'refunded voided',
      inviteTitle: 'Invite VIP Creator (Free Pro + ?ref=)',
      creatorNamePlaceholder: 'Creator name (e.g. Alex Fit)',
      creatorEmailPlaceholder: 'Creator email (optional)',
      publicCodePlaceholder: 'Public code (auto if blank)',
      hold30Option: '30-day refund hold',
      hold14Option: '14-day refund hold',
      hold0Option: '0-day immediate eligibility',
      syncStripePromo: 'Also create 10% Stripe Promotion Code',
      generateVipRefBtn: 'Generate VIP + Referral Codes',
      readyToSendPrefix: 'Ready to send to {name}:',
      singleUseVipLabel: '1) Single-use VIP Free Pro code:',
      copied: 'Copied',
      copyVip: 'Copy VIP',
      publicLinkLabel: '2) Public audience link:',
      copyLink: 'Copy link',
      partnersSectionTitle: 'Affiliate Partners & Paying Referrals',
      colPartner: 'Partner',
      colPublicCode: 'Public Code',
      colTierVip: 'Tier / VIP',
      colSignupsPaid: 'Signups / Paid',
      colHoldReadyPaid: 'Hold / Ready / Paid',
      colActions: 'Actions',
      stripeVerified: 'Stripe Connect Verified',
      stripeIncomplete: 'Stripe onboarding incomplete',
      missingPayoutDetails: 'Missing affiliate payout details',
      selfEnrolled: 'Self-enrolled',
      ofWord: 'of',
      grossSuffix: 'gross',
      payNowBtn: 'Pay Now',
      pauseBtn: 'Pause',
      activateBtn: 'Activate',
      revokeBtn: 'Revoke',
      conversionsTitle: 'People Who Paid — Annual Conversions',
      conversionsSubtitle:
        'Every annual checkout attributed to an affiliate. Release any 30-day refund hold here if you want to pay out immediately.',
      emptyConversionsDesc:
        'No referred users have completed an annual Pro purchase yet. Once a customer pays through Stripe, PayPal, or mobile with a ?ref= or promo code, they appear here automatically.',
      colDatePaid: 'Date Paid',
      colCustomer: 'Customer',
      colPaidPlan: 'Paid Plan',
      colAffiliate: 'Affiliate',
      colStatus: 'Status',
      colCommission: 'Commission',
      colAction: 'Action',
      statusVoidedShort: 'Voided',
      statusPaidShort: 'Paid',
      statusReadyShort: 'Ready',
      statusHoldUntilShort: 'Hold until {date}',
      releaseHoldBtn: 'Release Hold',
      batchesTitle: 'Affiliate Payout Batches (Pay Affiliates)',
      batchesSubtitle:
        'Send directly via PayPal Payouts API or Stripe Connect Express, or send manually on PayPal.com and confirm with a transfer reference.',
      colMonth: 'Month',
      colPartnerDest: 'Partner & Destination',
      colSales: 'Sales',
      colTotalUsd: 'Amount',
      colPayAffiliate: 'Pay Affiliate',
      copyEmail: 'Copy email',
      noPayoutDest: 'No payout destination set',
      copyUsd: 'Copy USD',
      sendPaypalApi: 'Pay via PayPal API',
      sendStripeConnect: 'Pay via Stripe Connect',
      openPaypalWeb: 'Send on PayPal.com',
      transferRefPlaceholder: 'Transfer / receipt ID (optional)',
      confirmPaidBtn: 'Confirm Paid',
    },
  },
};

const es: GrowthSettingsTranslations = {
  landing: {
    navOverview: 'Resumen',
    navPillars: 'Pilares',
    navSimulator: 'Simulador',
    navPlans: 'Planes',
    languageAria: 'Seleccionar idioma',
    signInBtn: 'Entrar',
    createAccountBtn: 'Crear cuenta',
    heroTag: 'Kairos Performance · Sistema Personal',
    heroTitle: 'Controla tu dinero, cuerpo y enfoque en un solo lugar.',
    heroSubtitle:
      'Visualiza tu patrimonio, volumen de entreno, nutrición y hábitos diarios lado a lado. Números claros, cero ruido.',
    heroPrimaryCta: 'Crear cuenta y personalizar',
    heroSecondaryCta: 'Ya tengo cuenta',
    heroAlt: 'Escritorio de Kairós con diario y calibrador',
    systemAlt: 'Escritorio minimalista de entrenamiento, lectura y planificación',
    pillarMoneyTitle: 'Finanzas',
    pillarMoneyDesc: 'Flujo mensual, presupuestos, ahorro, cartera y proyecciones',
    pillarBodyTitle: 'Cuerpo y Salud',
    pillarBodyDesc: 'Entrenos, temporizador, macros, micros y medidas',
    pillarMindTitle: 'Mente y Enfoque',
    pillarMindDesc: 'Trabajo profundo, estudio, diario, lectura y sueño',
    systemTag: 'Una Vista Conectada',
    systemTitle: 'Tres áreas que moldean tu semana',
    systemSubtitle:
      'Invertir cada mes, entrenar con constancia, dormir bien y leer a diario van de la mano. Kairos Performance mantiene tus registros diarios y metas a largo plazo lado a lado sin distracciones.',
    systemMoneyDesc:
      'Libro de patrimonio neto, presupuestos mensuales, planes de ahorro, cartera y proyecciones compuestas.',
    systemBodyDesc:
      'Rutinas de fuerza, temporizador de descanso, macros y micronutrientes, alimentos locales y medidas corporales.',
    systemMindDesc:
      'Registros de trabajo profundo, temporizador Pomodoro, diario reflexivo, lectura, sueño y hábitos.',
    simulatorTag: 'Calculadora Compuesta',
    simulatorTitle: 'Visualiza tu crecimiento a largo plazo en tiempo real',
    simulatorSubtitle:
      'Ajusta aportes, retornos estimados, comisiones e inflación para comparar el crecimiento nominal frente al poder adquisitivo real.',
    plansTag: 'Planes en USD · Web, iOS y Android',
    plansTitle: 'Empieza gratis. Escala cuando quieras.',
    plansSubtitle: 'Una sola suscripción unificada para tu cuenta en navegador, App Store y Google Play.',
    freePlanTitle: 'Plan Gratuito',
    freePlanSubtitle: 'Para construir hábitos diarios sólidos',
    freeForever: 'para siempre',
    startFreeBtn: 'Empezar Gratis',
    proMonthlyTitle: 'Pro Mensual',
    proMonthlySubtitle: 'Facturación mensual USD · Cancela cuando quieras',
    perMonthUsd: '/ mes USD',
    chooseProMonthlyBtn: 'Elegir Pro Mensual ($15/mes)',
    proAnnualBadge: 'Recomendado · Ahorra {pct}%',
    proAnnualTitle: 'Pro Anual',
    proAnnualSub: 'Equivale a {price}/mes · 7 días gratis',
    perYearUsd: '/ año USD',
    startTrialBtn: 'Comenzar 7 días gratis',
    transparentBilling:
      'Facturación transparente: Plan Mensual $15 USD/mes o Plan Anual $79.99 USD/año (7 días de prueba gratis). Cancela en cualquier momento desde Ajustes > Suscripción, Stripe/PayPal o tu tienda móvil.',
    signInModalTitle: 'Inicia sesión en Kairos',
    signInModalSubtitle: 'Accede a tu espacio o crea tu cuenta con el quiz.',
    closeAria: 'Cerrar',
    signInLegalRequired: 'Debes aceptar los Términos y Condiciones y la Política de Privacidad para continuar.',
    googleCancelledError: 'Se canceló o falló el inicio de sesión. Intenta de nuevo.',
    emailInvalidError: 'Correo o contraseña incorrectos. Verifica e intenta de nuevo.',
    connecting: 'Conectando...',
    continueGoogle: 'Continuar con Google',
    orWithEmail: 'o con correo',
    emailLabel: 'Correo electrónico',
    passwordLabel: 'Contraseña',
    signInEmailBtn: 'Entrar con correo',
    newHereQuizBtn: '¿Cuenta nueva? Haz el quiz y personaliza tu plan →',
  },
  onboarding: {
    headerSubtitle: 'Quiz personal · Paso {step} de {total}',
    languageAria: 'Seleccionar idioma',
    skipBtn: 'Omitir',
    signOutBtn: 'Salir',
    closeQuizAria: 'Cerrar quiz',
    quizTag: 'Quiz de personalización',
    backBtn: 'Atrás',
    saveCreateAccountBtn: 'Guardar y crear cuenta',
    nextBtn: 'Siguiente',
    savingBtn: 'Guardando...',
    updatePlanBtn: 'Actualizar mi plan',
    startPlanBtn: 'Empezar con mi plan',
    step1Title: '¿Qué quieres lograr primero en Kairos?',
    step1Subtitle:
      'Elige tu enfoque principal para adaptar tu panel, calorías, hábitos y metas desde el día uno.',
    activePillarsLabel: 'Pilares activos en tu espacio (puedes combinar varios)',
    pillarBody: 'Cuerpo',
    pillarMoney: 'Dinero',
    pillarMind: 'Enfoque',
    pillarMindFull: 'Mente',
    step2Title: 'Cuéntanos sobre ti',
    step2Subtitle: 'Calcularemos tus calorías diarias, proteína ideal y punto de partida corporal.',
    firstNameLabel: 'Nombre *',
    firstNamePlaceholder: 'Ej. Sofía',
    lastNameLabel: 'Apellido (opcional)',
    lastNamePlaceholder: 'Ej. Mendoza',
    ageLabel: 'Edad (años)',
    decreaseAgeAria: 'Disminuir edad',
    increaseAgeAria: 'Aumentar edad',
    weightLabel: 'Peso ({unit})',
    heightCmLabel: 'Altura (cm)',
    heightFtInLabel: 'Altura (ft / in)',
    liveBaselineLabel: 'Estimación inicial en vivo',
    step3TitleNamed: '{name}, ¿cómo quieres entrenar y comer?',
    step3TitleUnnamed: '¿Cómo quieres entrenar y comer?',
    step3Subtitle: 'Elige tu objetivo físico, frecuencia semanal y nivel actual.',
    workoutsPerWeek: 'Días de entreno por semana',
    currentLevel: 'Nivel actual',
    levels: {
      Beginner: 'Inicial',
      Intermediate: 'Medio',
      Advanced: 'Pro',
    },
    availableEquipment: 'Equipo disponible',
    equipment: {
      'Full gym': 'Gimnasio',
      'Home dumbbells': 'Casa',
      Bodyweight: 'Sin equipo',
    },
    dietPreferenceLabel: 'Estilo de alimentación (opcional)',
    dietPreferencePlaceholder: 'Ej. Alta en proteína, sin lácteos...',
    step4Title: 'Finanzas, descanso y hábitos diarios',
    step4Subtitle: 'Define tu moneda, meta inicial de ahorro y hábitos que quieres construir desde hoy.',
    initialFinancialGoal: 'Meta financiera inicial',
    currencyAria: 'Moneda',
    defaultSavingsName: 'Fondo de Emergencia',
    sleepTargetLabel: 'Meta de sueño (horas/noche)',
    weeklyFocusLabel: 'Enfoque / estudio semanal',
    starterHabitsLabel: 'Hábitos iniciales (elige hasta 6)',
    daysPerWeekSuffix: 'días/sem',
    activeSuffix: 'activos',
    step5Title: '¿Cómo descubriste Kairos?',
    step5Subtitle: 'Un toque rápido y opcionalmente aplica tu código de creador o invitación.',
    whereFoundLabel: '¿Dónde nos viste? (opcional)',
    whereFoundPlaceholder: 'Ej. Podcast, evento, comunidad...',
    creatorCodeLabel: 'Código de creador o promo (opcional)',
    creatorCodePlaceholder: 'Ej. KAIROS20',
    step6TitleNamed: 'Tu plan está listo, {name}',
    step6TitleUnnamed: 'Tu plan personalizado está listo',
    step6Subtitle: 'Configuramos tus objetivos, macros y hábitos base con +50 XP de bienvenida.',
    dailyCalories: 'Calorías / día',
    protein: 'Proteína',
    carbs: 'Carbohidratos',
    fats: 'Grasas',
    activePillarsSummary: 'Pilares activos',
    trainingPlanSummary: 'Frecuencia de entreno',
    savingsGoalSummary: 'Meta de ahorro',
    starterHabitsSummary: 'Hábitos diarios listos',
    step7Title: 'Crea tu cuenta para guardar tu plan',
    step7Subtitle: 'Tu plan personalizado se aplicará automáticamente en cuanto crees tu cuenta.',
    creatingWorkspace: 'Creando tu espacio...',
    createWithGoogle: 'Crear cuenta con Google',
    orSignUpEmail: 'O registrarme con correo y contraseña',
    emailLabel: 'Correo electrónico',
    passwordMinLabel: 'Contraseña (mín. 6 caracteres)',
    creatingAccount: 'Creando cuenta...',
    createAndOpenPlan: 'Crear cuenta y abrir mi plan',
    alreadyHaveAccount: '¿Ya tienes una cuenta? Inicia sesión aquí',
    valEnterFirstName: 'Escribe tu nombre para personalizar tu plan.',
    valInvalidAge: 'Ingresa una edad válida entre 13 y 110 años.',
    valInvalidWeight: 'Ingresa un peso válido (25–350 kg / 55–770 lbs).',
    valInvalidHeight: 'Ingresa una altura válida (80–260 cm).',
    valProfileSaveError: 'No se pudo guardar tu perfil. Intenta de nuevo.',
    valAcceptTerms: 'Debes aceptar los Términos y Condiciones y la Política de Privacidad para crear tu cuenta.',
    valGoogleConnectError: 'No se pudo conectar con Google. Intenta de nuevo.',
    valInvalidEmail: 'Ingresa un correo electrónico válido.',
    valPasswordMin: 'La contraseña debe tener al menos 6 caracteres.',
    valEmailInUse: 'Ese correo ya tiene cuenta. Usa "Entrar" para iniciar sesión.',
    valEmailDisabled:
      'El registro con correo está deshabilitado temporalmente; usa "Continuar con Google" arriba para crear tu cuenta al instante.',
    valWeakPassword: 'Elige una contraseña más segura (mínimo 6 caracteres).',
    valSignupGenericError: 'No pudimos crear tu cuenta. Intenta de nuevo.',
    celebrateUpdatedLabel: '¡Plan actualizado!',
    celebratePersonalizedLabel: '¡Cuenta personalizada!',
    celebrateSublabel: 'Metas, macros y hábitos listos para hoy.',
    autoApplyingTitle: 'Aplicando tu plan personalizado...',
    autoApplyingSubtitle: 'Guardando calorías, metas de ahorro y hábitos diarios.',
    autoApplyingFallbackError: 'Revisa tus respuestas para finalizar la configuración.',
    archetypes: {
      all_in_one: {
        title: 'Equilibrio 360°',
        desc: 'Controla calorías, entrenos, dinero y enfoque diario en un solo lugar.',
      },
      body: {
        title: 'Transformación Física',
        desc: 'Prioriza fuerza, calorías, macros y constancia entrenando.',
      },
      money: {
        title: 'Control Financiero',
        desc: 'Domina tus gastos, presupuestos, metas de ahorro y patrimonio.',
      },
      mind: {
        title: 'Enfoque y Hábitos',
        desc: 'Construye disciplina con bloques de enfoque, lectura y mejor descanso.',
      },
    },
    referrals: {
      social_short: 'TikTok / Instagram Reels',
      youtube: 'YouTube',
      friend: 'Recomendación de alguien',
      google: 'Búsqueda en Google',
      ai_assistant: 'ChatGPT / Asistente IA',
      other: 'Otro medio',
    },
    referralOtherFallback: 'Otro',
    fitnessGoals: {
      'Build muscle': { label: 'Ganar masa muscular', sub: 'Superávit ligero y sobrecarga progresiva' },
      'Lose fat & tone': { label: 'Reducir grasa y definir', sub: 'Déficit sostenible protegiendo músculo' },
      'Build strength & consistency': {
        label: 'Fuerza y constancia',
        sub: 'Balance calórico y progreso semanal',
      },
      'Improve cardiovascular fitness': {
        label: 'Resistencia y energía',
        sub: 'Más capacidad aeróbica y recuperación',
      },
    },
    starterHabits: {
      hydrate_2l: 'Tomar 2L de agua',
      train_move: 'Entrenar o caminar 30 min',
      protein_goal: 'Cumplir meta de proteína',
      track_spending: 'Registrar gastos del día',
      no_impulse: 'Cero compras por impulso',
      deep_focus: 'Bloque de enfoque sin distracciones',
      read_20: 'Leer 20 minutos',
      sleep_schedule: 'Dormir a la hora meta',
    },
  },
  settingsExtra: {
    saveSettingsError: 'No se pudieron guardar los ajustes.',
    exportBackupError: 'No se pudo exportar el respaldo.',
    invalidBackupError: 'Archivo JSON de respaldo inválido.',
    resetScopeError: 'No se pudieron limpiar los datos.',
    deleteAccountError: 'No se pudo eliminar la cuenta.',
    unitKg: 'Kilogramos (kg)',
    unitLbs: 'Libras (lbs)',
    unitCm: 'Centímetros (cm)',
    unitIn: 'Pulgadas (in)',
    firstName: 'Nombre',
    lastName: 'Apellido',
    age: 'Edad',
    heightCm: 'Altura (cm)',
    publicUsernameLabel: 'Usuario público (@handle para amigos)',
    referredByLabel: 'Referido por creador / promo',
    recalibratePrompt: '¿Quieres recalibrar tus metas, calorías y hábitos paso a paso?',
    openQuizBtn: 'Quiz de personalización',
    providerAffiliateComp: 'Creador afiliado (Pro cortesía)',
    providerTrial7d: 'Prueba gratis 7 días',
    providerFreeTier: 'Plan gratuito',
    trialDaySingular: 'día restante',
    trialDayPlural: 'días restantes',
    trialStatusText: 'Prueba Pro ({count} {unit})',
    proAnnualInterval: 'Pro Anual ({price}/año)',
    proMonthlyInterval: 'Pro Mensual ({price}/mes)',
    billingSourceLabel: 'Método:',
    endsOn: 'Finaliza el {date}',
    renewsOn: 'Renueva el {date}',
    startTrialBtn: 'Probar 7 días gratis',
    choosePlanBtn: 'Elegir suscripción',
    upgradeProBtn: 'Pasar a Kairos Performance Pro',
    manageBillingBtn: 'Administrar facturación',
    cancelingBtn: 'Cancelando...',
    confirmPaypalCancelBtn: 'Confirmar cancelación PayPal',
    keepPlanBtn: 'Volver',
    cancelPaypalBtn: 'Cancelar suscripción PayPal',
    restorePurchasesBtn: 'Restaurar compras',
    freeLimitsTitle: 'Límites actuales del Plan Gratuito',
    freeLimitsDesc:
      'Registro manual estándar activo (Registro rápido 2-toques y Coach IA son Pro). Hasta {goals} meta activa/pilar · {habits} hábitos · {foods} alimentos propios · {recipes} recetas · Escaneo de comida con foto IA es Pro.',
    readyTestMode: 'Activo (Modo Pruebas)',
    readyMode: 'Activo',
    pendingStripeKey: 'Pendiente de STRIPE_SECRET_KEY',
    readySandbox: 'Activo (Sandbox)',
    readyLive: 'Activo (Live)',
    pendingCredentials: 'Pendiente de credenciales',
    connected: 'Conectado',
    keysPending: 'Pendiente de claves',
  },
  reminders: {
    panelTitle: 'Recordatorios móviles de racha y hábitos',
    panelSubtitle: 'Alertas locales para proteger tu racha diaria y retomar tus hábitos.',
    enableAria: 'Activar recordatorios',
    morningLabel: 'Aviso matutino de hábitos y afirmación',
    eveningLabel: 'Recordatorio nocturno de racha',
    streakProtection: 'Alerta de protección de racha',
    weeklyReviewSunday: 'Revisión semanal los domingos',
    saving: 'Guardando...',
    saveTimesBtn: 'Guardar horarios',
    testAlertBtn: 'Probar alerta',
    permissionLabel: 'Permiso:',
    noticeSavedBlocked: 'Guardado en tu perfil, pero los avisos están bloqueados en este dispositivo.',
    noticeScheduled: 'Recordatorios diarios programados correctamente.',
    noticePaused: 'Recordatorios pausados.',
    noticeSaveError: 'No se pudo guardar la configuración.',
    noticeTestSent: 'Notificación de prueba enviada.',
    noticeTestBlocked: 'Activa permisos de notificación en tu dispositivo o navegador para recibir alertas.',
    notifHabitTitle: 'Kairos · Tu mañana y afirmación',
    notifHabitBody: 'Revisa tus hábitos de hoy, tu afirmación diaria y planea tus bloques clave.',
    notifStreakActiveTitle: 'Protege tu racha de {streak} días',
    notifStreakKeepTitle: 'Mantén tu racha viva hoy',
    notifStreakBody: 'Registra tu última comida, gasto o entreno en 2 toques antes de dormir.',
    notifWeeklyTitle: 'Revisión Semanal Kairos',
    notifWeeklyBody: 'Tómate 5 minutos para revisar calorías, ahorros, entrenos y enfoque semanal.',
    notifTestTitle: 'Kairos Performance · Recordatorio de prueba',
    notifTestBody: 'Tus recordatorios diarios de racha y hábitos están activos.',
    webHabitTitle: 'Kairos · Hábitos y Afirmación',
    webHabitBody: 'Revisa tus hábitos de hoy y define tu bloque de enfoque.',
    webStreakBody: 'Registra comida, gasto o entreno en 2 toques desde Hoy.',
  },
  biometricSecurity: {
    panelTitle: 'Bloqueo biométrico y acceso rápido',
    panelSubtitle: 'Solicita Face ID, Touch ID o huella al abrir Kairos en tus dispositivos móviles.',
    enableAria: 'Activar bloqueo biométrico',
    enabledBadge: 'Protegido',
    disabledBadge: 'Desactivado',
    setupDeviceBtn: 'Activar y registrar este dispositivo',
    addDeviceBtn: 'Agregar este dispositivo',
    registeringBtn: 'Esperando biometría...',
    testBiometricBtn: 'Probar biometría',
    verifyingBtn: 'Verificando...',
    deviceLabelInput: 'Nombre del dispositivo',
    deviceLabelPlaceholder: 'Ej. iPhone 16 Pro · Face ID',
    timeoutLabel: 'Volver a bloquear al salir de la app',
    timeoutImmediate: 'Cada vez que se abre la app',
    timeout1Min: 'Tras 1 minuto fuera',
    timeout5Min: 'Tras 5 minutos fuera',
    timeout15Min: 'Tras 15 minutos fuera',
    registeredDevicesTitle: 'Dispositivos registrados',
    noDevicesYet: 'Aún no hay dispositivos biométricos registrados. Registra este equipo para activar el bloqueo.',
    addedOnLabel: 'Agregado',
    lastUsedLabel: 'Último uso',
    neverUsed: 'Nunca',
    removeDeviceAria: 'Eliminar dispositivo biométrico',
    removingBtn: 'Eliminando...',
    unsupportedTitle: 'Biometría no disponible aquí',
    unsupportedDesc: 'WebAuthn requiere conexión HTTPS (o localhost) y un navegador compatible con biometría.',
    platformReadyHint: 'Sensor biométrico del dispositivo listo (Face ID / Touch ID / Huella).',
    noPlatformSensorHint: 'No se detectó sensor biométrico integrado; puedes intentar con una llave de acceso compatible.',
    noticeRegistered: 'Dispositivo registrado y bloqueo biométrico activado.',
    noticeEnabled: 'Bloqueo biométrico activado.',
    noticeDisabled: 'Bloqueo biométrico desactivado.',
    noticeTimeoutSaved: 'Tiempo de bloqueo actualizado.',
    noticeTestPassed: 'Identidad biométrica verificada correctamente.',
    noticeRemoved: 'Dispositivo biométrico eliminado.',
    errorCancelled: 'La verificación biométrica fue cancelada o expiró.',
    errorAlreadyRegistered: 'Este dispositivo ya tiene una credencial biométrica activa en tu cuenta.',
    errorSecurity: 'La autenticación biométrica está bloqueada en este origen o conexión.',
    errorUnsupported: 'Este navegador o dispositivo no soporta biometría WebAuthn.',
    errorGeneric: 'No se pudo completar la verificación biométrica.',
    lockTitle: 'Kairos está bloqueado',
    lockSubtitle: 'Verifica con Face ID, Touch ID o tu huella para acceder rápidamente.',
    unlockBtn: 'Desbloquear con biometría',
    unlockingBtn: 'Verificando biometría...',
    signOutFallbackBtn: 'Cerrar sesión',
  },
  affiliates: {
    programTitle: 'Programa de Afiliados',
    programSubtitle:
      'Genera tu código de referido único y rastrea tus comisiones mensuales de $10.00 USD por cada conversión anual a Pro.',
    viewPartner: 'Mi Panel',
    viewAdmin: 'Admin y Pagos',
    refreshBtn: 'Actualizar',
    stripeConnectVerifiedNotice: 'Cuenta de Stripe Connect verificada para liquidaciones automáticas.',
    enrollTermsError:
      'Debes aceptar los Términos y Condiciones y la Política de Privacidad para unirte al programa de afiliados.',
    celebrateEnrollTitle: '¡Código de Afiliado Listo!',
    celebrateEnrollSub: 'Gana $10.00 USD cada mes por cada conversión anual Pro',
    enrollSuccessNotice:
      'Tu código único {code} ya está activo para rastrear comisiones anuales de $10.00 USD.',
    enrollError: 'No se pudo generar tu código único de afiliado.',
    celebrateRedeemTitle: '¡Pro de Creador Activado!',
    celebrateRedeemSub: 'Tu enlace de afiliado ya está listo ($10 USD por compra anual no reembolsada)',
    redeemSuccessNotice: 'Acceso Pro de creador activado correctamente y panel de afiliado habilitado.',
    redeemError: 'No se pudo validar el código VIP de creador.',
    payoutSavedNotice: 'Preferencia de cobro mensual guardada.',
    payoutSaveError: 'No se pudo guardar el método de pago.',
    stripeConnectStartError: 'No se pudo iniciar Stripe Connect.',
    creatorCreatedNotice:
      'Afiliado "{name}" creado con código público {code} y llave VIP {vip}.',
    creatorCreateError: 'Error al crear afiliado.',
    creatorStatusUpdatedNotice: 'Estado de {name} actualizado a {status}.',
    creatorStatusError: 'Error al actualizar estado del afiliado.',
    batchCreatedNotice:
      'Lote de pago {month} generado ({count} lote(s)). Ahora puedes enviarlo por PayPal, Stripe Connect o transferencia.',
    batchNoEligibleNotice:
      'No hay comisiones elegibles sin lote. Si están en retención de 30 días, activa "Incluir comisiones en espera" o libera el hold en la tabla de conversiones.',
    batchRunError: 'No se pudieron generar los lotes mensuales.',
    commissionReleasedNotice: 'Comisión #{id} liberada y lista para incluir en un lote de pago.',
    commissionReleaseError: 'No se pudo liberar la retención de la comisión.',
    paypalBatchSentNotice: 'Pago #{id} enviado al afiliado mediante PayPal Payouts.',
    paypalBatchError: 'Error al enviar el pago por PayPal.',
    stripeBatchSentNotice: 'Transferencia #{id} enviada al banco del afiliado vía Stripe Connect.',
    stripeBatchError: 'Error al enviar el pago por Stripe Connect.',
    batchMarkedPaidNotice: 'Lote #{id} confirmado como pagado.',
    batchMarkPaidError: 'No se pudo confirmar el lote como pagado.',
    exportCsvError: 'No se pudo exportar el CSV de afiliados.',
    charts: {
      defaultTitle: 'Gráficas de conversiones Premium y comisiones',
      adminTitle: 'Rendimiento global de afiliados (Conversiones y Comisiones)',
      conversionsLabel: 'Conversiones:',
      generatedLabel: 'Comisiones generadas:',
      refundedSuffix: 'reembolsadas',
      annualTitle: 'Conversiones Premium anuales',
      annualSubtitle: 'Mensuales y total acumulado',
      monthlyLegend: 'Mes',
      cumulativeLegend: 'Acumulado',
      tooltipMonthlyConversions: 'Conversiones del mes',
      tooltipCumulativeTotal: 'Total acumulado',
      commissionsTitle: 'Comisiones generadas ($ USD)',
      commissionsSubtitle: 'Desglose por estado y acumulado',
      legendPaid: 'Pagado',
      legendReady: 'Listo',
      legendHold: 'Espera 30d',
      legendCumulative: 'Acumulado',
      tooltipPaid: 'Pagado',
      tooltipReady: 'Listo para cobro',
      tooltipHold: 'En espera (30d)',
      tooltipCumulativeUsd: 'Total acumulado ($)',
      emptyActivityNote:
        'Cada conversión anual Pro no reembolsada suma +1 conversión y +$10.00 USD en estas gráficas automáticamente.',
    },
    enroll: {
      title: 'Generar mi código único de referido',
      subtitle:
        'Crea tu código personalizable para compartir Kairos Performance. Recibirás $10.00 USD por cada suscripción anual pagada que complete la ventana de reembolso de 30 días, acumulados cada mes.',
      preferredCodeLabel: 'Código deseado (opcional)',
      preferredCodePlaceholder: 'Auto si queda vacío (ej. ALEX2026)',
      payoutMethodLabel: '¿Cómo quieres cobrar?',
      paypalOption: 'PayPal (transferencia automática)',
      stripeOption: 'Stripe Connect (depósito bancario)',
      manualOption: 'Wise / Banco / Zelle',
      paypalDestLabel: 'Tu correo de PayPal',
      stripeDestLabel: 'Correo de contacto (conectarás banco luego)',
      manualDestLabel: 'Cuenta Wise / CLABE / Zelle / Venmo',
      manualDestPlaceholder: 'Wise email, CLABE o @usuario',
      cycleNote: 'Comisión: $10.00 USD / anual pagado · Liquidación mensual automática',
      generating: 'Generando...',
      generateBtn: 'Generar código único',
      vipPrompt: '¿Recibiste un código VIP de creador invitado (Pro gratis)?',
      redeemSaving: 'Validando...',
      redeemBtn: 'Canjear VIP Pro',
    },
    partner: {
      codeLabel: 'Código:',
      perConversionSuffix: 'conversión anual no reembolsada',
      statusActive: 'Activo',
      statusPaused: 'Pausado',
      statusRevoked: 'Revocado',
      codeCopied: 'Código copiado',
      copyCode: 'Copiar código',
      linkCopied: 'Enlace copiado',
      copyRefLink: 'Copiar enlace ?ref=',
      peopleReferred: 'Personas referidas',
      onMonthlyPlanSuffix: 'en plan mensual',
      peoplePaidAnnual: 'Personas que pagaron (Anual)',
      voidSuffix: 'reemb.',
      grossBilledSuffix: 'facturado',
      refundHoldLabel: 'En garantía ({days}d)',
      readyPaidLabel: 'Listo / Pagado',
      payoutHeader: 'Dónde te depositamos tus comisiones ($10 USD)',
      payoutStripeReady: 'Cuenta bancaria conectada vía Stripe Express — lista para transferencias automáticas.',
      payoutPaypalReady: 'Listo para transferir por PayPal a {dest}',
      payoutManualReady: 'Destino guardado: {dest}',
      payoutActionRequired:
        'Acción requerida: agrega tu cuenta PayPal, conecta tu banco o indica tu método de cobro para poder enviarte el dinero.',
      bankConnected: 'Banco Stripe conectado',
      connectBank: 'Conectar banco (Stripe Express)',
      optPaypalTitle: 'PayPal',
      optPaypalDesc: 'Envío automático a tu email PayPal',
      optStripeTitle: 'Stripe Connect',
      optStripeDesc: 'Depósito directo a cuenta bancaria',
      optManualTitle: 'Wise / Banco / Zelle',
      optManualDesc: 'CLABE, IBAN, Wise o handle',
      destPaypalLabel: 'Correo electrónico de tu cuenta PayPal *',
      destStripeLabel: 'Correo de contacto (además usa "Conectar banco" arriba)',
      destManualLabel: 'Datos de depósito (Wise email, CLABE/IBAN, banco o Zelle) *',
      destManualPlaceholder: 'Ej: Wise you@mail.com o CLABE 012...',
      saving: 'Guardando...',
      saveMethodBtn: 'Guardar método de cobro',
      trackerTitle: 'Resumen mensual de comisiones ($10 USD / anual)',
      trackerSubtitle: 'Cada compra anual suma $10.00 USD tras superar el periodo de garantía de reembolso.',
      filterMonthAria: 'Filtrar por mes',
      allMonths: 'Todos los meses',
      noConversionsTitle: 'Aún no hay conversiones anuales registradas',
      noConversionsDesc:
        'Comparte tu enlace {url} para recibir $10.00 USD cada mes por cada usuario que actualice al plan anual.',
      copiedShort: 'Enlace copiado',
      copyReferralLinkBtn: 'Copiar enlace',
      colPayoutMonth: 'Mes de pago',
      colAnnuals: 'Anuales',
      colHold: 'En espera',
      colReady: 'Listo',
      colPaid: 'Pagado',
      colNetTotal: 'Total neto',
      colBatchStatus: 'Estado',
      batchPaidOut: 'Liquidado',
      batchReady: 'Lote listo',
      batchRetryPending: 'Reintento pendiente',
      batchPendingCut: 'Corte pendiente',
      batchInHold: 'En garantía',
      ledgerTitle: 'Historial de conversiones anuales',
      filterAll: 'Todas',
      filterHold: 'En espera',
      filterReady: 'Listas',
      filterPaid: 'Pagadas',
      filterVoided: 'Reembolsos',
      colDate: 'Fecha',
      colProvider: 'Pasarela',
      colCutMonth: 'Mes de corte',
      colStatus: 'Estado',
      colCommission: 'Comisión',
      emptyFilterMsg: 'No hay conversiones que coincidan con este filtro.',
      statusVoided: 'Anulado (reembolso)',
      statusPaid: 'Pagado',
      statusReady: 'Listo para pago mensual',
      statusHoldUntil: 'Retenido hasta {date}',
      payoutsTitle: 'Pagos transferidos a tu cuenta',
      payoutsSubtitle: 'Historial de liquidaciones enviadas a tu método de cobro configurado.',
      colMonth: 'Mes',
      colMethodDest: 'Método y destino',
      colSales: 'Anuales',
      colAmount: 'Monto',
      colStatusRef: 'Estado / Referencia',
      statusRetry: 'En revisión',
      statusScheduled: 'Programado para pago',
    },
    admin: {
      title: 'Consola Admin de Afiliados y Pagos Mensuales',
      subtitle:
        'Consulta cuántas personas pagaron, libera retenciones de 30 días si deseas pagar hoy y liquida a cada afiliado.',
      includeHeldLabel: 'Incluir comisiones en espera (30d)',
      exportCsvBtn: 'Exportar CSV',
      createBatchBtn: 'Crear lote de pago ({month})',
      peopleReferred: 'Personas referidas',
      activeAffiliatesSuffix: 'afiliados activos',
      peoplePaidAnnual: 'Personas que pagaron (Anual)',
      grossRevenueSuffix: 'ingresos brutos',
      owedAffiliates: 'Pendiente a afiliados',
      inHoldSuffix: 'en espera (30d)',
      paidAffiliates: 'Pagado a afiliados',
      refundedVoidedSuffix: 'reembolsos anulados',
      inviteTitle: 'Invitar creador VIP (Pro gratis + ?ref=)',
      creatorNamePlaceholder: 'Nombre del creador (ej. Alex Fit)',
      creatorEmailPlaceholder: 'Email del creador (opcional)',
      publicCodePlaceholder: 'Código público (ej. ALEX10)',
      hold30Option: 'Espera 30 días (seguro reembolso)',
      hold14Option: 'Espera 14 días',
      hold0Option: '0 días (liquidación inmediata)',
      syncStripePromo: 'Sincronizar código promo en Stripe (10% dto. primer pago)',
      generateVipRefBtn: 'Generar códigos VIP + ?ref=',
      readyToSendPrefix: 'Listo para enviar a {name}:',
      singleUseVipLabel: '1) Código VIP Pro gratis:',
      copied: 'Copiado',
      copyVip: 'Copiar VIP',
      publicLinkLabel: '2) Enlace público:',
      copyLink: 'Copiar enlace',
      partnersSectionTitle: 'Socios afiliados y rendimiento por referido',
      colPartner: 'Afiliado',
      colPublicCode: 'Código público',
      colTierVip: 'Tipo / VIP',
      colSignupsPaid: 'Registros / Pagaron',
      colHoldReadyPaid: 'Espera / Listo / Pagado',
      colActions: 'Acciones',
      stripeVerified: 'Stripe Connect Verificado',
      stripeIncomplete: 'Stripe Connect sin completar',
      missingPayoutDetails: 'Falta método de cobro del afiliado',
      selfEnrolled: 'Auto-registro',
      ofWord: 'de',
      grossSuffix: 'bruto',
      payNowBtn: 'Pagar ahora',
      pauseBtn: 'Pausar',
      activateBtn: 'Activar',
      revokeBtn: 'Revocar',
      conversionsTitle: 'Personas que pagaron con código de afiliado',
      conversionsSubtitle:
        'Cada compra anual registrada automáticamente con su afiliado. Puedes liberar la retención de 30 días si quieres pagarlo de inmediato.',
      emptyConversionsDesc:
        'Aún no hay usuarios que hayan completado una suscripción anual mediante un código de afiliado.',
      colDatePaid: 'Fecha pago',
      colCustomer: 'Cliente',
      colPaidPlan: 'Plan pagado',
      colAffiliate: 'Afiliado',
      colStatus: 'Estado',
      colCommission: 'Comisión',
      colAction: 'Acción',
      statusVoidedShort: 'Anulado',
      statusPaidShort: 'Pagado',
      statusReadyShort: 'Listo para pagar',
      statusHoldUntilShort: 'Espera hasta {date}',
      releaseHoldBtn: 'Liberar hold',
      batchesTitle: 'Lotes de pago a afiliados (Enviar pago)',
      batchesSubtitle:
        'Envía automáticamente por PayPal Payouts o Stripe Connect, o usa el enlace directo a PayPal y confirma con tu ID de transferencia.',
      colMonth: 'Mes',
      colPartnerDest: 'Afiliado y destino',
      colSales: 'Ventas',
      colTotalUsd: 'Total USD',
      colPayAffiliate: 'Pagar al afiliado',
      copyEmail: 'Copiar correo',
      noPayoutDest: 'Sin destino de pago guardado',
      copyUsd: 'Copiar monto',
      sendPaypalApi: 'Enviar por PayPal API',
      sendStripeConnect: 'Enviar vía Stripe Connect',
      openPaypalWeb: 'Abrir PayPal.com',
      transferRefPlaceholder: 'ID recibo / transferencia (opcional)',
      confirmPaidBtn: 'Confirmar pagado',
    },
  },
};

const pt: GrowthSettingsTranslations = {
  ...en,
  landing: {
    ...en.landing,
    navOverview: 'Resumo',
    navPillars: 'Pilares',
    navSimulator: 'Simulador',
    navPlans: 'Planos',
    languageAria: 'Selecionar idioma',
    signInBtn: 'Entrar',
    createAccountBtn: 'Criar conta',
    heroTag: 'Kairos Performance · Sistema Pessoal',
    heroTitle: 'Acompanhe seu dinheiro, corpo e foco em um só lugar.',
    heroSubtitle:
      'Veja seu patrimônio, volume de treino, nutrição e hábitos diários lado a lado. Números claros, zero ruído.',
    heroPrimaryCta: 'Criar conta e personalizar',
    heroSecondaryCta: 'Já tenho uma conta',
    pillarMoneyTitle: 'Finanças',
    pillarMoneyDesc: 'Fluxo de caixa, orçamentos, metas, carteira e previsões',
    pillarBodyTitle: 'Corpo e Saúde',
    pillarBodyDesc: 'Treinos, timer de descanso, macros, micros e medidas',
    pillarMindTitle: 'Mente e Foco',
    pillarMindDesc: 'Foco profundo, estudo, diário, leitura e sono',
    systemTag: 'Uma Visão Conectada',
    systemTitle: 'Três áreas que moldam sua semana',
    simulatorTag: 'Calculadora Composta',
    simulatorTitle: 'Visualize seu crescimento em tempo real',
    plansTag: 'Planos em USD · Web, iOS e Android',
    plansTitle: 'Comece grátis. Evolua quando quiser.',
    freePlanTitle: 'Plano Gratuito',
    freeForever: 'para sempre',
    startFreeBtn: 'Começar Grátis',
    proMonthlyTitle: 'Pro Mensal',
    perMonthUsd: '/ mês USD',
    chooseProMonthlyBtn: 'Escolher Pro Mensal ($15/mês)',
    proAnnualBadge: 'Melhor valor · Economize {pct}%',
    proAnnualTitle: 'Pro Anual',
    proAnnualSub: '{price}/mês equivalente · 7 dias grátis',
    perYearUsd: '/ ano USD',
    startTrialBtn: 'Iniciar 7 dias grátis',
    signInModalTitle: 'Entrar no Kairos',
    closeAria: 'Fechar',
    connecting: 'Conectando...',
    continueGoogle: 'Continuar com o Google',
    orWithEmail: 'ou com e-mail',
    emailLabel: 'E-mail',
    passwordLabel: 'Senha',
    signInEmailBtn: 'Entrar com e-mail',
  },
  onboarding: {
    ...en.onboarding,
    headerSubtitle: 'Quiz pessoal · Passo {step} de {total}',
    languageAria: 'Selecionar idioma',
    skipBtn: 'Pular',
    signOutBtn: 'Sair',
    closeQuizAria: 'Fechar quiz',
    backBtn: 'Voltar',
    saveCreateAccountBtn: 'Salvar e criar conta',
    nextBtn: 'Próximo',
    savingBtn: 'Salvando...',
    updatePlanBtn: 'Atualizar meu plano',
    startPlanBtn: 'Começar com meu plano',
    step1Title: 'Qual é sua prioridade no Kairos?',
    step2Title: 'Conte sobre você',
    firstNameLabel: 'Nome *',
    lastNameLabel: 'Sobrenome (opcional)',
    ageLabel: 'Idade (anos)',
    weightLabel: 'Peso ({unit})',
    heightCmLabel: 'Altura (cm)',
    defaultSavingsName: 'Reserva de Emergência',
    step5Title: 'Como você conheceu o Kairos?',
    step7Title: 'Crie sua conta para salvar seu plano',
    createWithGoogle: 'Criar conta com o Google',
    orSignUpEmail: 'Ou cadastrar com e-mail e senha',
    celebrateUpdatedLabel: 'Plano atualizado!',
    celebratePersonalizedLabel: 'Conta personalizada!',
    starterHabits: {
      hydrate_2l: 'Beber 2L de água',
      train_move: 'Treinar ou caminhar 30 min',
      protein_goal: 'Bater meta de proteína',
      track_spending: 'Registrar gastos diários',
      no_impulse: 'Zero compras por impulso',
      deep_focus: 'Bloco de foco sem distrações',
      read_20: 'Ler por 20 minutos',
      sleep_schedule: 'Dormir no horário meta',
    },
  },
  settingsExtra: {
    ...en.settingsExtra,
    unitKg: 'Quilogramas (kg)',
    unitLbs: 'Libras (lbs)',
    unitCm: 'Centímetros (cm)',
    unitIn: 'Polegadas (in)',
    firstName: 'Nome',
    lastName: 'Sobrenome',
    age: 'Idade',
    heightCm: 'Altura (cm)',
    openQuizBtn: 'Quiz de personalização',
    startTrialBtn: 'Testar 7 dias grátis',
    choosePlanBtn: 'Escolher plano',
    upgradeProBtn: 'Assinar Kairos Performance Pro',
    manageBillingBtn: 'Gerenciar assinatura',
    restorePurchasesBtn: 'Restaurar compras',
  },
  reminders: {
    ...en.reminders,
    panelTitle: 'Lembretes móveis de sequência e hábitos',
    saveTimesBtn: 'Salvar horários',
    testAlertBtn: 'Enviar alerta teste',
  },
  biometricSecurity: {
    ...en.biometricSecurity,
    panelTitle: 'Bloqueio biométrico e acesso rápido',
    panelSubtitle: 'Exige Face ID, Touch ID ou digital ao abrir o Kairos no celular.',
    enableAria: 'Ativar bloqueio biométrico',
    enabledBadge: 'Protegido',
    disabledBadge: 'Desativado',
    setupDeviceBtn: 'Ativar e registrar este dispositivo',
    addDeviceBtn: 'Adicionar este dispositivo',
    testBiometricBtn: 'Testar biometria',
    lockTitle: 'Kairos está bloqueado',
    lockSubtitle: 'Verifique com Face ID, Touch ID ou biometria do dispositivo para continuar.',
    unlockBtn: 'Desbloquear com biometria',
    signOutFallbackBtn: 'Sair da conta',
  },
  affiliates: {
    ...en.affiliates,
    programTitle: 'Programa de Afiliados',
    viewPartner: 'Meu Painel',
    viewAdmin: 'Admin e Pagamentos',
    refreshBtn: 'Atualizar',
  },
};

const fr: GrowthSettingsTranslations = {
  ...en,
  landing: {
    ...en.landing,
    navOverview: 'Aperçu',
    navPillars: 'Piliers',
    navSimulator: 'Simulateur',
    navPlans: 'Offres',
    languageAria: 'Choisir la langue',
    signInBtn: 'Connexion',
    createAccountBtn: 'Créer un compte',
    heroTag: 'Kairos Performance · Espace Personnel',
    heroTitle: 'Suivez vos finances, votre corps et votre concentration au même endroit.',
    heroSubtitle:
      'Visualisez votre patrimoine, volume d’entraînement, nutrition et habitudes quotidiennes côte à côte.',
    heroPrimaryCta: 'Créer un compte et personnaliser',
    heroSecondaryCta: 'J’ai déjà un compte',
    pillarMoneyTitle: 'Finances',
    pillarBodyTitle: 'Corps & Santé',
    pillarMindTitle: 'Esprit & Focus',
    plansTitle: 'Commencez gratuitement. Évoluez à tout moment.',
    freePlanTitle: 'Offre Gratuite',
    freeForever: 'pour toujours',
    startFreeBtn: 'Commencer Gratuitement',
    proMonthlyTitle: 'Pro Mensuel',
    perMonthUsd: '/ mois USD',
    chooseProMonthlyBtn: 'Choisir Pro Mensuel ($15/mois)',
    proAnnualBadge: 'Meilleur choix · Économisez {pct}%',
    proAnnualTitle: 'Pro Annuel',
    perYearUsd: '/ an USD',
    startTrialBtn: 'Essayer 7 jours gratuits',
    signInModalTitle: 'Connexion à Kairos',
    closeAria: 'Fermer',
    connecting: 'Connexion...',
    continueGoogle: 'Continuer avec Google',
    orWithEmail: 'ou par e-mail',
    emailLabel: 'E-mail',
    passwordLabel: 'Mot de passe',
    signInEmailBtn: 'Connexion par e-mail',
  },
  onboarding: {
    ...en.onboarding,
    headerSubtitle: 'Quiz personnel · Étape {step} sur {total}',
    languageAria: 'Choisir la langue',
    skipBtn: 'Passer',
    signOutBtn: 'Déconnexion',
    closeQuizAria: 'Fermer le quiz',
    backBtn: 'Retour',
    saveCreateAccountBtn: 'Enregistrer et créer le compte',
    nextBtn: 'Suivant',
    savingBtn: 'Enregistrement...',
    updatePlanBtn: 'Mettre à jour mon plan',
    startPlanBtn: 'Démarrer avec mon plan',
    firstNameLabel: 'Prénom *',
    lastNameLabel: 'Nom (optionnel)',
    ageLabel: 'Âge (ans)',
    weightLabel: 'Poids ({unit})',
    heightCmLabel: 'Taille (cm)',
    defaultSavingsName: 'Fonds d’urgence',
    celebrateUpdatedLabel: 'Plan mis à jour !',
    celebratePersonalizedLabel: 'Espace personnalisé !',
    starterHabits: {
      hydrate_2l: 'Boire 2L d’eau',
      train_move: 'S’entraîner ou marcher 30 min',
      protein_goal: 'Atteindre l’objectif protéines',
      track_spending: 'Noter ses dépenses du jour',
      no_impulse: 'Zéro achat impulsif',
      deep_focus: 'Bloc de concentration sans distraction',
      read_20: 'Lire 20 minutes',
      sleep_schedule: 'Respecter l’heure du coucher',
    },
  },
  settingsExtra: {
    ...en.settingsExtra,
    unitKg: 'Kilogrammes (kg)',
    unitLbs: 'Livres (lbs)',
    unitCm: 'Centimètres (cm)',
    unitIn: 'Pouces (in)',
    firstName: 'Prénom',
    lastName: 'Nom',
    age: 'Âge',
    heightCm: 'Taille (cm)',
    openQuizBtn: 'Quiz de personnalisation',
    startTrialBtn: 'Essai gratuit 7 jours',
    choosePlanBtn: 'Choisir une offre',
    upgradeProBtn: 'Passer à Kairos Performance Pro',
    manageBillingBtn: 'Gérer la facturation',
    restorePurchasesBtn: 'Restaurer les achats',
  },
  reminders: {
    ...en.reminders,
    panelTitle: 'Rappels mobiles de série et d’habitudes',
    saveTimesBtn: 'Enregistrer les horaires',
    testAlertBtn: 'Envoyer un test',
  },
  biometricSecurity: {
    ...en.biometricSecurity,
    panelTitle: 'Verrouillage biométrique & accès rapide',
    panelSubtitle: 'Exiger Face ID, Touch ID ou l’empreinte à l’ouverture de Kairos sur mobile.',
    enableAria: 'Activer le verrouillage biométrique',
    enabledBadge: 'Protégé',
    disabledBadge: 'Désactivé',
    setupDeviceBtn: 'Activer et enregistrer cet appareil',
    addDeviceBtn: 'Ajouter cet appareil',
    testBiometricBtn: 'Tester la biométrie',
    lockTitle: 'Kairos est verrouillé',
    lockSubtitle: 'Vérifiez avec Face ID, Touch ID ou votre biométrie pour continuer.',
    unlockBtn: 'Déverrouiller par biométrie',
    signOutFallbackBtn: 'Se déconnecter',
  },
  affiliates: {
    ...en.affiliates,
    programTitle: 'Programme d’affiliation',
    viewPartner: 'Vue Partenaire',
    viewAdmin: 'Admin & Paiements',
    refreshBtn: 'Actualiser',
  },
};

const de: GrowthSettingsTranslations = {
  ...en,
  landing: {
    ...en.landing,
    navOverview: 'Übersicht',
    navPillars: 'Bereiche',
    navSimulator: 'Rechner',
    navPlans: 'Pläne',
    languageAria: 'Sprache wählen',
    signInBtn: 'Anmelden',
    createAccountBtn: 'Konto erstellen',
    heroTag: 'Kairos Performance · Persönliches System',
    heroTitle: 'Behalte Geld, Körper und Fokus an einem Ort im Blick.',
    heroSubtitle:
      'Sieh Nettovermögen, Trainingsvolumen, Ernährung und tägliche Gewohnheiten nebeneinander. Klare Zahlen, null Ablenkung.',
    heroPrimaryCta: 'Konto erstellen & anpassen',
    heroSecondaryCta: 'Ich habe schon ein Konto',
    pillarMoneyTitle: 'Finanzen',
    pillarBodyTitle: 'Körper & Gesundheit',
    pillarMindTitle: 'Geist & Fokus',
    plansTitle: 'Kostenlos starten. Jederzeit erweitern.',
    freePlanTitle: 'Gratis-Plan',
    freeForever: 'für immer',
    startFreeBtn: 'Kostenlos starten',
    proMonthlyTitle: 'Pro Monatlich',
    perMonthUsd: '/ Monat USD',
    chooseProMonthlyBtn: 'Pro Monatlich wählen ($15/Mo)',
    proAnnualBadge: 'Beste Wahl · {pct}% sparen',
    proAnnualTitle: 'Pro Jährlich',
    perYearUsd: '/ Jahr USD',
    startTrialBtn: '7 Tage gratis testen',
    signInModalTitle: 'Bei Kairos anmelden',
    closeAria: 'Schließen',
    connecting: 'Verbinde...',
    continueGoogle: 'Mit Google fortfahren',
    orWithEmail: 'oder per E-Mail',
    emailLabel: 'E-Mail',
    passwordLabel: 'Passwort',
    signInEmailBtn: 'Mit E-Mail anmelden',
  },
  onboarding: {
    ...en.onboarding,
    headerSubtitle: 'Persönliches Quiz · Schritt {step} von {total}',
    languageAria: 'Sprache wählen',
    skipBtn: 'Überspringen',
    signOutBtn: 'Abmelden',
    closeQuizAria: 'Quiz schließen',
    backBtn: 'Zurück',
    saveCreateAccountBtn: 'Speichern & Konto erstellen',
    nextBtn: 'Weiter',
    savingBtn: 'Speichere...',
    updatePlanBtn: 'Plan aktualisieren',
    startPlanBtn: 'Mit meinem Plan starten',
    firstNameLabel: 'Vorname *',
    lastNameLabel: 'Nachname (optional)',
    ageLabel: 'Alter (Jahre)',
    weightLabel: 'Gewicht ({unit})',
    heightCmLabel: 'Größe (cm)',
    defaultSavingsName: 'Notgroschen',
    celebrateUpdatedLabel: 'Plan aktualisiert!',
    celebratePersonalizedLabel: 'Bereich personalisiert!',
    starterHabits: {
      hydrate_2l: '2L Wasser trinken',
      train_move: '30 Min trainieren oder gehen',
      protein_goal: 'Tagesziel Protein erreichen',
      track_spending: 'Tagesausgaben erfassen',
      no_impulse: 'Keine Impulskäufe',
      deep_focus: 'Ablenkungsfreier Fokusblock',
      read_20: '20 Minuten lesen',
      sleep_schedule: 'Ziel-Schlafenszeit einhalten',
    },
  },
  settingsExtra: {
    ...en.settingsExtra,
    unitKg: 'Kilogramm (kg)',
    unitLbs: 'Pfund (lbs)',
    unitCm: 'Zentimeter (cm)',
    unitIn: 'Zoll (in)',
    firstName: 'Vorname',
    lastName: 'Nachname',
    age: 'Alter',
    heightCm: 'Größe (cm)',
    openQuizBtn: 'Personalisierungs-Quiz',
    startTrialBtn: '7 Tage gratis testen',
    choosePlanBtn: 'Plan wählen',
    upgradeProBtn: 'Auf Kairos Performance Pro upgraden',
    manageBillingBtn: 'Abrechnung verwalten',
    restorePurchasesBtn: 'Käufe wiederherstellen',
  },
  reminders: {
    ...en.reminders,
    panelTitle: 'Mobile Serien- & Gewohnheitserinnerungen',
    saveTimesBtn: 'Zeiten speichern',
    testAlertBtn: 'Testbenachrichtigung',
  },
  biometricSecurity: {
    ...en.biometricSecurity,
    panelTitle: 'Biometrische Sperre & Schnellzugriff',
    panelSubtitle: 'Erfordert Face ID, Touch ID oder Fingerabdruck beim Öffnen von Kairos auf Mobilgeräten.',
    enableAria: 'Biometrische Sperre aktivieren',
    enabledBadge: 'Geschützt',
    disabledBadge: 'Aus',
    setupDeviceBtn: 'Aktivieren & dieses Gerät registrieren',
    addDeviceBtn: 'Dieses Gerät hinzufügen',
    testBiometricBtn: 'Biometrie testen',
    lockTitle: 'Kairos ist gesperrt',
    lockSubtitle: 'Mit Face ID, Touch ID oder Gerätebiometrie bestätigen, um fortzufahren.',
    unlockBtn: 'Biometrisch entsperren',
    signOutFallbackBtn: 'Abmelden',
  },
  affiliates: {
    ...en.affiliates,
    programTitle: 'Partnerprogramm',
    viewPartner: 'Partneransicht',
    viewAdmin: 'Admin-Auszahlungen',
    refreshBtn: 'Aktualisieren',
  },
};

const it: GrowthSettingsTranslations = {
  ...en,
  landing: {
    ...en.landing,
    navOverview: 'Panoramica',
    navPillars: 'Pilastri',
    navSimulator: 'Simulatore',
    navPlans: 'Piani',
    languageAria: 'Seleziona lingua',
    signInBtn: 'Accedi',
    createAccountBtn: 'Crea account',
    heroTag: 'Kairos Performance · Sistema Personale',
    heroTitle: 'Tieni sotto controllo denaro, corpo e concentrazione in un unico posto.',
    heroSubtitle:
      'Visualizza patrimonio, volume di allenamento, nutrizione e abitudini quotidiane fianco a fianco.',
    heroPrimaryCta: 'Crea account e personalizza',
    heroSecondaryCta: 'Ho già un account',
    pillarMoneyTitle: 'Finanze',
    pillarBodyTitle: 'Corpo e Salute',
    pillarMindTitle: 'Mente e Focus',
    plansTitle: 'Inizia gratis. Espandi quando vuoi.',
    freePlanTitle: 'Piano Gratuito',
    freeForever: 'per sempre',
    startFreeBtn: 'Inizia Gratis',
    proMonthlyTitle: 'Pro Mensile',
    perMonthUsd: '/ mese USD',
    chooseProMonthlyBtn: 'Scegli Pro Mensile ($15/mese)',
    proAnnualBadge: 'Miglior valore · Risparmia {pct}%',
    proAnnualTitle: 'Pro Annuale',
    perYearUsd: '/ anno USD',
    startTrialBtn: 'Prova 7 giorni gratis',
    signInModalTitle: 'Accedi a Kairos',
    closeAria: 'Chiudi',
    connecting: 'Connessione...',
    continueGoogle: 'Continua con Google',
    orWithEmail: 'o con e-mail',
    emailLabel: 'E-mail',
    passwordLabel: 'Password',
    signInEmailBtn: 'Accedi con e-mail',
  },
  onboarding: {
    ...en.onboarding,
    headerSubtitle: 'Quiz personale · Passo {step} di {total}',
    languageAria: 'Seleziona lingua',
    skipBtn: 'Salta',
    signOutBtn: 'Esci',
    closeQuizAria: 'Chiudi quiz',
    backBtn: 'Indietro',
    saveCreateAccountBtn: 'Salva e crea account',
    nextBtn: 'Avanti',
    savingBtn: 'Salvataggio...',
    updatePlanBtn: 'Aggiorna il mio piano',
    startPlanBtn: 'Inizia con il mio piano',
    firstNameLabel: 'Nome *',
    lastNameLabel: 'Cognome (opzionale)',
    ageLabel: 'Età (anni)',
    weightLabel: 'Peso ({unit})',
    heightCmLabel: 'Altezza (cm)',
    defaultSavingsName: 'Fondo di emergenza',
    celebrateUpdatedLabel: 'Piano aggiornato!',
    celebratePersonalizedLabel: 'Spazio personalizzato!',
    starterHabits: {
      hydrate_2l: 'Bere 2L d’acqua',
      train_move: 'Allenarsi o camminare 30 min',
      protein_goal: 'Raggiungere obiettivo proteine',
      track_spending: 'Registrare spese quotidiane',
      no_impulse: 'Zero acquisti d’impulso',
      deep_focus: 'Blocco di focus senza distrazioni',
      read_20: 'Leggere 20 minuti',
      sleep_schedule: 'Mantenere l’orario del sonno',
    },
  },
  settingsExtra: {
    ...en.settingsExtra,
    unitKg: 'Chilogrammi (kg)',
    unitLbs: 'Libbre (lbs)',
    unitCm: 'Centimetri (cm)',
    unitIn: 'Pollici (in)',
    firstName: 'Nome',
    lastName: 'Cognome',
    age: 'Età',
    heightCm: 'Altezza (cm)',
    openQuizBtn: 'Quiz di personalizzazione',
    startTrialBtn: 'Inizia prova gratuita di 7 giorni',
    choosePlanBtn: 'Scegli piano',
    upgradeProBtn: 'Passa a Kairos Performance Pro',
    manageBillingBtn: 'Gestisci fatturazione',
    restorePurchasesBtn: 'Ripristina acquisti',
  },
  reminders: {
    ...en.reminders,
    panelTitle: 'Promemoria mobili di serie e abitudini',
    saveTimesBtn: 'Salva orari',
    testAlertBtn: 'Invia avviso di prova',
  },
  biometricSecurity: {
    ...en.biometricSecurity,
    panelTitle: 'Blocco biometrico e accesso rapido',
    panelSubtitle: 'Richiedi Face ID, Touch ID o impronta digitale all’apertura di Kairos su mobile.',
    enableAria: 'Attiva blocco biometrico',
    enabledBadge: 'Protetto',
    disabledBadge: 'Disattivo',
    setupDeviceBtn: 'Attiva e registra questo dispositivo',
    addDeviceBtn: 'Aggiungi questo dispositivo',
    testBiometricBtn: 'Testa biometria',
    lockTitle: 'Kairos è bloccato',
    lockSubtitle: 'Verifica con Face ID, Touch ID o biometria del dispositivo per continuare.',
    unlockBtn: 'Sblocca con biometria',
    signOutFallbackBtn: 'Esci dall’account',
  },
  affiliates: {
    ...en.affiliates,
    programTitle: 'Programma Affiliati',
    viewPartner: 'Vista Partner',
    viewAdmin: 'Admin e Pagamenti',
    refreshBtn: 'Aggiorna',
  },
};

export const GROWTH_SETTINGS_BUNDLES: Record<AppLanguage, GrowthSettingsTranslations> = {
  es,
  en,
  pt,
  fr,
  de,
  it,
};

export function getGrowthSettingsTranslations(language: AppLanguage | string = 'es'): GrowthSettingsTranslations {
  if (language === 'es' || language === 'en' || language === 'pt' || language === 'fr' || language === 'de' || language === 'it') {
    return GROWTH_SETTINGS_BUNDLES[language];
  }
  return GROWTH_SETTINGS_BUNDLES.es;
}
