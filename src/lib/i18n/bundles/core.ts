import type { AppLanguage, DashboardWidgetId } from '../../../types/domain.ts';

export interface CoreTranslations {
  app: {
    loading: string;
    openingWorkspace: string;
    loadErrorTitle: string;
    retry: string;
    signOut: string;
    viewTitles: {
      dashboard: string;
      economic: string;
      physical: string;
      mental: string;
      goals: string;
      reviews: string;
      analytics: string;
      settings: string;
    };
  };
  shell: {
    closeNavAria: string;
    openMenuAria: string;
    mobileNavAria: string;
    levelPrefix: string;
    proTrial: string;
    proLabel: string;
    freeTier: string;
    muteSounds: string;
    enableSounds: string;
    soundOn: string;
    muted: string;
    searchAria: string;
    searchShort: string;
  };
  dashboard: {
    greetingPrefix: string;
    upNext: string;
    todaySummaryAria: string;
    dismissErrorAria: string;
    calories: string;
    kcalLeft: string;
    meal: string;
    addWaterAria: string;
    scanBarcodeAria: string;
    waterGoalHit: string;
    waterLogError: string;
    workouts: string;
    wkShort: string;
    loggedTodaySuffix: string;
    noSessionToday: string;
    logWorkout: string;
    moneyToday: string;
    savedRate: string;
    netWorthLabel: string;
    expenseCash: string;
    focus: string;
    minToday: string;
    thisWk: string;
    sleep: string;
    pause: string;
    focus25m: string;
    focusOptionsAria: string;
    save: string;
    tasksTab: string;
    trend30dTab: string;
    taskPlaceholder: string;
    addBtn: string;
    taskAddError: string;
    taskUpdateError: string;
    allTasksCompleted: string;
    emptyTasks: string;
    last30Days: string;
    completedCountSuffix: string;
    emptyTrendTitle: string;
    emptyTrendDesc: string;
    affirmation: {
      ariaLabel: string;
      badge: string;
      loadError: string;
      emptyHint: string;
      editBtn: string;
      writeBtn: string;
    };
    microHabits: {
      title: string;
      today: string;
      streak: string;
      add: string;
      placeholder: string;
      pillarAria: string;
      save: string;
      emptyHint: string;
      loadStarters: string;
      toggleError: string;
      createError: string;
      startersError: string;
    };
    smartCheckIn: {
      title: string;
      subtitle: string;
      proLabel: string;
      placeholderPro: string;
      placeholderLocked: string;
      analyzing: string;
      logAnalyze: string;
      unlockAiCoach: string;
      errorFallback: string;
      readiness: string;
      loggedMeals: string;
      loggedMoney: string;
      loggedWorkouts: string;
      loggedTasks: string;
      statusCompleted: string;
      statusPending: string;
      copied: string;
      copyWin: string;
    };
    weeklyProgress: {
      title: string;
      ariaSummary: string;
      goalSingular: string;
      goalPlural: string;
      setGoalsCta: string;
      needsAttention: string;
      shareRecapBtn: string;
    };
    firstWin: {
      kicker: string;
      title: string;
      subtitle: string;
      progressTemplate: string;
      completedTitle: string;
      dismissAria: string;
      stepMealTitle: string;
      stepMealAction: string;
      stepFocusTitle: string;
      stepFocusAction: string;
      stepMoneyTitle: string;
      stepMoneyAction: string;
      stepHabitTitle: string;
      stepHabitAction: string;
    };
    crossPillar: {
      title: string;
      subtitle: string;
      emptyTitle: string;
      emptyDesc: string;
      spendLowerHeadline: string;
      spendHigherHeadline: string;
      spendSteadyHeadline: string;
      spendDetail: string;
      sleepBetterHeadline: string;
      sleepSteadyHeadline: string;
      sleepDetail: string;
      proteinHeadline: string;
      proteinDetail: string;
      habitsFocusHeadline: string;
      habitsFocusDetail: string;
    };
    biometricNudge: {
      title: string;
      subtitle: string;
      enableBtn: string;
      enablingBtn: string;
      dismissBtn: string;
      enabledSuccess: string;
      errorMsg: string;
    };
    reviewPrompt: {
      title: string;
      subtitle: string;
      rateStoreBtn: string;
      shareBtn: string;
      dismissBtn: string;
      copiedMsg: string;
    };
    customizer: {
      customizeBtn: string;
      doneBtn: string;
      panelTitle: string;
      panelSubtitle: string;
      presetsLabel: string;
      presetBalanced: string;
      presetFocus: string;
      presetMinimal: string;
      resetBtn: string;
      zoneTop: string;
      zoneMain: string;
      zoneSidebar: string;
      moveUpAria: string;
      moveDownAria: string;
      dragHandleAria: string;
      showAria: string;
      hideAria: string;
      visibleStatus: string;
      hiddenStatus: string;
      saveError: string;
      savedNotice: string;
      allHiddenTitle: string;
      allHiddenDesc: string;
      widgets: Record<DashboardWidgetId, { title: string; desc: string }>;
    };
  };
  gamification: {
    levelTitles: {
      l20: string;
      l15: string;
      l10: string;
      l7: string;
      l4: string;
      l2: string;
      l1: string;
    };
    dailyQuests: {
      ariaLabel: string;
      title: string;
      subtitleTemplate: string;
      chestClaimed: string;
      openChest: string;
      chestLocked: string;
      chestOpenedTitle: string;
      shieldAdded: string;
      allQuestsDone: string;
      openChestError: string;
      logCta: string;
      fuelTitle: string;
      fuelSubtitle: string;
      disciplineTitle: string;
      disciplineSubtitleOne: string;
      disciplineSubtitleMany: string;
      momentumTitle: string;
      momentumSubtitle: string;
    };
    levelUpTitle: string;
    dismissBannerAria: string;
    shop: {
      openShopBtn: string;
      spotlightLabel: string;
      title: string;
      subtitle: string;
      availablePointsLabel: string;
      totalXpNote: string;
      closeAria: string;
      tabSkin: string;
      tabHat: string;
      tabAura: string;
      previewTitle: string;
      tryReactionBtn: string;
      moodHappy: string;
      moodFocus: string;
      moodFire: string;
      moodExcited: string;
      moodSleepy: string;
      unlockBtn: string;
      equipBtn: string;
      equippedLabel: string;
      ownedLabel: string;
      freeLabel: string;
      needMorePts: string;
      unlockSuccess: string;
      equipSuccess: string;
      errorFallback: string;
      items: Record<
        | 'classic_emerald'
        | 'forest_fern'
        | 'obsidian_gold'
        | 'arctic_frost'
        | 'solar_amber'
        | 'sakura_dawn'
        | 'tropical_macaw'
        | 'celestial_indigo'
        | 'hat_none'
        | 'sprout'
        | 'headband'
        | 'visor'
        | 'beret'
        | 'flower_crown'
        | 'wizard'
        | 'laurel'
        | 'royal_crown'
        | 'aura_none'
        | 'pulse_emerald'
        | 'firefly_glade'
        | 'orbit_sparks'
        | 'aurora_veil'
        | 'petal_breeze'
        | 'flame_halo'
        | 'cosmic_rings',
        { name: string; desc: string }
      >;
    };
  };
  retention: {
    streakHeader: {
      more: string;
      thanksCta: string;
      dayStreakSingular: string;
      dayStreakPlural: string;
      bestLabel: string;
      shieldSingular: string;
      shieldPlural: string;
      autoProtection: string;
      usedOn: string;
      streakLocked: string;
      todayProgressLeft: string;
      nutrition: string;
      workout: string;
      tasks: string;
      freezeActiveTitle: string;
      freezeActiveDesc: string;
      expandShieldsPro: string;
      mascotAria: string;
      mascotMoodHappy: string;
      mascotMoodFire: string;
      mascotMoodShield: string;
      mascotMoodCrown: string;
      mascotMoodFocus: string;
      mascotMoodSleepy: string;
      mascotMoodExcited: string;
      mascotTapCheer: string;
    };
    heatmap: {
      title: string;
      daySingular: string;
      dayPlural: string;
      best: string;
      goalDays: string;
      today: string;
      rangeAria: string;
      weeks12: string;
      weeks20: string;
      gridAria: string;
      todayTag: string;
      nutrition: string;
      workout: string;
      tasks: string;
      habitSingular: string;
      habitPlural: string;
      less: string;
      activeStreak: string;
      freeze: string;
      statusFrozen: string;
      statusStreak: string;
      statusQualified: string;
      statusPartial: string;
      statusNone: string;
      weekdays: [string, string, string, string, string, string, string];
    };
    shareCard: {
      ariaLabel: string;
      title: string;
      calories: string;
      protein: string;
      workout: string;
      pendingRest: string;
      tasks: string;
      doneSuffix: string;
      copied: string;
      shared: string;
      share: string;
      shareCardBtn: string;
      shareTitle: string;
      shareText: string;
      restWord: string;
      formatCompact: string;
      formatStory: string;
      formatPost: string;
      downloadPngBtn: string;
      storySaved: string;
      storyHeadline: string;
      storyInvitePrompt: string;
      modeWeekly: string;
      modeDaily: string;
      openStudioBtn: string;
      weeklyHeadline: string;
      weeklyTitle: string;
      activeDaysLabel: string;
      overallLabel: string;
      workoutsStat: string;
      focusHoursStat: string;
      habitsTasksStat: string;
      avgNutritionStat: string;
      weeklyShareText: string;
      sceneThemeLabel: string;
      themes: {
        forest_sunrise: string;
        alpine_meadow: string;
        sakura_twilight: string;
        aurora_ridge: string;
      };
      downloadClipBtn: string;
      renderingClip: string;
      clipSaved: string;
      clipUnsupported: string;
      studioTitle: string;
      studioSubtitle: string;
      closeStudioAria: string;
    };
    friends: {
      title: string;
      yourHandle: string;
      copied: string;
      invite: string;
      inputPlaceholder: string;
      add: string;
      addError: string;
      you: string;
      best: string;
      hyped: string;
      hype: string;
      reportAria: string;
      reportContextPrefix: string;
      removeAria: string;
      emptyHint: string;
      copyLink: string;
      hypeMessages: [string, string, string];
    };
  };
  quickAdd: {
    fabAria: string;
    fabAriaPro: string;
    fabLabel: string;
    fabLabelPro: string;
    dialogAria: string;
    back: string;
    closeAria: string;
    tabTitles: {
      menu: string;
      nutrition: string;
      money: string;
      workout: string;
      focus: string;
    };
    menu: {
      foodWater: string;
      foodWaterSub: string;
      moneyLog: string;
      moneyLogSub: string;
      workout: string;
      workoutSub: string;
      focus25m: string;
      startTimer: string;
      waterBtn: string;
      scanBarcode: string;
    };
    nutrition: {
      barcode: string;
      mealPlaceholder: string;
      proteinPh: string;
      breakfast: string;
      lunch: string;
      dinner: string;
      snack: string;
      saveMeal: string;
      openFull: string;
      validationError: string;
      waterError: string;
      waterToast: string;
      kcalToast: string;
      mealError: string;
    };
    money: {
      expenseBtn: string;
      incomeBtn: string;
      notePlaceholder: string;
      saveTx: string;
      openFull: string;
      validationError: string;
      saveError: string;
      savedToast: string;
      expenseWord: string;
      incomeWord: string;
      expenseCategories: Array<{ value: string; label: string }>;
      incomeCategories: Array<{ value: string; label: string }>;
    };
    workout: {
      presets: Array<{ title: string; mins: number }>;
      customPlaceholder: string;
      durationAria: string;
      defaultTitle: string;
      quickFallbackTitle: string;
      logBtn: string;
      openFull: string;
      completeLabel: string;
      savedToast: string;
      saveError: string;
    };
    focus: {
      pause: string;
      start: string;
      resetAria: string;
      deepFocusDefault: string;
      deepWork: string;
      study: string;
      topicPlaceholder: string;
      saveBlock: string;
      openFull: string;
      deepFocusDone: string;
      savedToast: string;
      saveError: string;
    };
    undoBtn: string;
    undoneToast: string;
    repeatLabel: string;
    repeatAgainBtn: string;
    quickAmounts: string;
    water500Btn: string;
    aiCoachShortcut: string;
  };
  spotlight: {
    dialogAria: string;
    placeholder: string;
    emptyTitle: string;
    emptyDesc: string;
    actionsGroup: string;
    sectionsGroup: string;
    personalGroup: string;
    closeAria: string;
    escHint: string;
    habitTag: string;
    goalTag: string;
    actions: {
      water250: string;
      water500: string;
      focus25: string;
      focusPause: string;
      quickMeal: string;
      quickMoney: string;
      quickWorkout: string;
      scanBarcode: string;
      toggleTheme: string;
      toggleSound: string;
    };
    sections: {
      dashboard: string;
      nutrition: string;
      workouts: string;
      bodyHabits: string;
      deepWork: string;
      sleep: string;
      journal: string;
      reading: string;
      transactions: string;
      savings: string;
      simulator: string;
      portfolio: string;
      goals: string;
      reviews: string;
      settings: string;
    };
  };
  pwa: {
    installAria: string;
    installBtn: string;
    installIphoneAria: string;
    iosTitle: string;
    iosStep1Before: string;
    iosStep1Bold: string;
    iosStep1After: string;
    iosStep2Before: string;
    iosStep2Bold: string;
    iosStep2After: string;
    iosStep3Before: string;
    iosStep3Bold: string;
    iosStep3After: string;
    gotIt: string;
    offlineNotice: string;
  };
  insights: {
    nextMove: {
      highPriorityDueReason: string;
      highPriorityActiveReason: string;
      workoutTitle: string;
      workoutReason: string;
      studyTitle: string;
      studyReason: string;
      savingsTitle: string;
      savingsReason: string;
      nextPendingReason: string;
      caughtUpTitle: string;
      caughtUpReason: string;
    };
    adaptive: {
      savingsTitle: string;
      savingsEtaExplanation: string;
      savingsNoMonthlyExplanation: string;
      savingsSuggestion: string;
      freqTitle: string;
      freqExplanation: string;
      freqSuggestion: string;
      sleepTitle: string;
      sleepExplanation: string;
      sleepSuggestion: string;
      studyTitle: string;
      studyExplanation: string;
      studySuggestion: string;
    };
  };
}

const es: CoreTranslations = {
  app: {
    loading: 'Cargando...',
    openingWorkspace: 'Abriendo tu espacio...',
    loadErrorTitle: 'No se pudo cargar el espacio',
    retry: 'Reintentar',
    signOut: 'Cerrar sesión',
    viewTitles: {
      dashboard: 'Dashboard',
      economic: 'Economía',
      physical: 'Físico',
      mental: 'Mental',
      goals: 'Metas',
      reviews: 'Revisiones',
      analytics: 'Tendencias',
      settings: 'Ajustes',
    },
  },
  shell: {
    closeNavAria: 'Cerrar navegación',
    openMenuAria: 'Abrir menú',
    mobileNavAria: 'Navegación móvil',
    levelPrefix: 'Nv.',
    proTrial: 'Pro Prueba',
    proLabel: 'Pro',
    freeTier: 'Gratis',
    muteSounds: 'Silenciar sonidos',
    enableSounds: 'Activar sonidos',
    soundOn: 'Sonido activado',
    muted: 'Silenciado',
    searchAria: 'Buscar acción o sección',
    searchShort: 'Buscar',
  },
  dashboard: {
    greetingPrefix: 'Hola,',
    upNext: 'Siguiente paso',
    todaySummaryAria: 'Resumen de hoy',
    dismissErrorAria: 'Cerrar error',
    calories: 'Calorías',
    kcalLeft: 'kcal restan',
    meal: 'Comida',
    addWaterAria: 'Sumar 250 ml de agua',
    scanBarcodeAria: 'Escanear código de barras',
    waterGoalHit: '¡Meta de 2.5L de agua cumplida!',
    waterLogError: 'No se pudo registrar el agua.',
    workouts: 'Entrenos',
    wkShort: 'sem',
    loggedTodaySuffix: 'completado hoy',
    noSessionToday: 'Sin sesión hoy aún',
    logWorkout: 'Registrar entreno',
    moneyToday: 'Dinero hoy',
    savedRate: 'Ahorro mes',
    netWorthLabel: 'Patrimonio',
    expenseCash: 'Gasto / Ingreso',
    focus: 'Enfoque',
    minToday: 'min hoy',
    thisWk: 'semana',
    sleep: 'sueño',
    pause: 'Pausar',
    focus25m: '25m Enfoque',
    focusOptionsAria: 'Abrir opciones de enfoque',
    save: 'Guardar',
    tasksTab: 'Pendientes',
    trend30dTab: 'Tendencia 30d',
    taskPlaceholder: 'Agregar pendiente para hoy...',
    addBtn: 'Agregar',
    taskAddError: 'No se pudo agregar la tarea.',
    taskUpdateError: 'No se pudo actualizar la tarea.',
    allTasksCompleted: '¡Lista de pendientes al 100%!',
    emptyTasks: 'No tienes tareas pendientes hoy.',
    last30Days: 'Últimos 30 días',
    completedCountSuffix: 'completados',
    emptyTrendTitle: 'Sin registros en los últimos 30 días',
    emptyTrendDesc: 'Marca tus hábitos diarios para ver tu constancia.',
    affirmation: {
      ariaLabel: 'Afirmación diaria',
      badge: 'Mente · Afirmación del día',
      loadError: 'No se pudo cargar tu afirmación ahora. Ábrela en Mente para escribirla.',
      emptyHint: 'Define tu afirmación mental de hoy para mantener el foco en tus prioridades.',
      editBtn: 'Editar en Mente',
      writeBtn: 'Escribir en Mente',
    },
    microHabits: {
      title: 'Micro-hábitos diarios',
      today: 'hoy',
      streak: 'racha',
      add: 'Agregar',
      placeholder: 'Ej. 10m estiramiento o leer 10 páginas',
      pillarAria: 'Pilar del hábito',
      save: 'Guardar',
      emptyHint: 'Agrega micro-hábitos físicos o mentales para marcar en un toque cada día.',
      loadStarters: 'Cargar micro-hábitos sugeridos',
      toggleError: 'No se pudo actualizar el hábito.',
      createError: 'No se pudo crear el micro-hábito.',
      startersError: 'No se pudieron cargar los hábitos.',
    },
    smartCheckIn: {
      title: 'Registro Rápido y Coach IA',
      subtitle: 'Escribe comidas, gastos, ingresos, entrenos o tareas en lenguaje natural para registrar todo al instante.',
      proLabel: 'Kairos Pro',
      placeholderPro: 'Ej. Comí 2 huevos, gasté $14 en comida, hice 40m de pesas y me falta cerrar el reporte',
      placeholderLocked: 'Función Kairos Pro · Desbloquea el Coach IA y registro en lenguaje natural',
      analyzing: 'Analizando...',
      logAnalyze: 'Registrar y Analizar',
      unlockAiCoach: 'Desbloquear Coach IA',
      errorFallback: 'No se pudo procesar el registro inteligente.',
      readiness: 'Preparación',
      loggedMeals: 'Comidas registradas',
      loggedMoney: 'Dinero registrado',
      loggedWorkouts: 'Entrenos registrados',
      loggedTasks: 'Tareas actualizadas',
      statusCompleted: 'Completada',
      statusPending: 'Pendiente',
      copied: 'Copiado',
      copyWin: 'Copiar resumen',
    },
    weeklyProgress: {
      title: 'Progreso semanal',
      ariaSummary: '{pct}% de progreso semanal en {count} metas activas',
      goalSingular: 'meta',
      goalPlural: 'metas',
      setGoalsCta: 'Crear metas por pilar',
      needsAttention: 'Atención',
      shareRecapBtn: 'Compartir semana',
    },
    firstWin: {
      kicker: 'Inicio rápido · Días 1–3',
      title: 'Tu primera victoria en 60 segundos',
      subtitle: 'Completa 3 micro-acciones hoy para desbloquear tu ritmo inicial y sumar XP.',
      progressTemplate: '{done}/{total} completadas',
      completedTitle: '¡Arranque inicial completado!',
      dismissAria: 'Ocultar guía de inicio',
      stepMealTitle: 'Registra hidratación o tu primera comida',
      stepMealAction: 'Registrar comida',
      stepFocusTitle: 'Completa un hábito o bloque de enfoque de 25m',
      stepFocusAction: 'Enfoque / Hábito',
      stepMoneyTitle: 'Anota un movimiento o meta de ahorro',
      stepMoneyAction: 'Registrar dinero',
      stepHabitTitle: 'Marca un hábito diario clave',
      stepHabitAction: 'Abrir hábitos',
    },
    crossPillar: {
      title: 'Conexiones entre pilares',
      subtitle: 'Patrones reales calculados con tu historial de los últimos 45 días.',
      emptyTitle: 'Desbloqueando correlaciones personales',
      emptyDesc: 'Registra al menos 2 días de entrenamiento, descanso, gastos o comidas para cruzar tus hábitos entre pilares.',
      spendLowerHeadline: 'En días de entreno gastas {pct}% menos',
      spendHigherHeadline: 'En días de entreno tu gasto sube {pct}%',
      spendSteadyHeadline: 'Gasto estable entre días de entreno y descanso',
      spendDetail: 'Promedio diario: {train} al entrenar vs. {rest} en descanso.',
      sleepBetterHeadline: 'Dormir +7h suma +{diff} min de enfoque al día',
      sleepSteadyHeadline: 'Descanso y enfoque profundo por día',
      sleepDetail: '{good} min promedio con ≥7h de sueño vs. {short} min con <7h.',
      proteinHeadline: 'Días de entreno vs. adherencia proteica',
      proteinDetail: '{workout}g proteína promedio al entrenar vs. {rest}g en descanso (meta {target}g).',
      habitsFocusHeadline: 'Días con 2+ hábitos duplican tu ritmo',
      habitsFocusDetail: '{high} min de enfoque cuando cumples ≥2 hábitos vs. {low} min otros días.',
    },
    biometricNudge: {
      title: 'Protege y abre Kairós con biometría',
      subtitle: 'Activa Face ID, Touch ID o huella digital en este dispositivo para entrar en 1 toque.',
      enableBtn: 'Activar biometría ahora',
      enablingBtn: 'Activando...',
      dismissBtn: 'Ahora no',
      enabledSuccess: 'Acceso biométrico activado',
      errorMsg: 'No se pudo activar la biometría en este navegador.',
    },
    reviewPrompt: {
      title: '¿Te está impulsando Kairós?',
      subtitle: 'Acabas de lograr un gran avance. Comparte tu enlace o deja una valoración.',
      rateStoreBtn: 'Valorar app',
      shareBtn: 'Compartir Kairós',
      dismissBtn: 'Luego',
      copiedMsg: 'Enlace copiado',
    },
    customizer: {
      customizeBtn: 'Personalizar',
      doneBtn: 'Listo',
      panelTitle: 'Personalizar Panel',
      panelSubtitle: 'Arrastra bloques o usa las flechas para reordenar, cambiar columna u ocultar',
      presetsLabel: 'Diseños',
      presetBalanced: 'Equilibrado',
      presetFocus: 'Enfoque primero',
      presetMinimal: 'Minimalista',
      resetBtn: 'Restablecer',
      zoneTop: 'Ancho completo',
      zoneMain: 'Columna principal',
      zoneSidebar: 'Columna lateral',
      moveUpAria: 'Subir widget',
      moveDownAria: 'Bajar widget',
      dragHandleAria: 'Arrastrar para reordenar',
      showAria: 'Mostrar widget',
      hideAria: 'Ocultar widget',
      visibleStatus: 'Visible',
      hiddenStatus: 'Oculto',
      saveError: 'No se pudo guardar la distribución.',
      savedNotice: 'Distribución del panel guardada',
      allHiddenTitle: 'Todos los widgets están ocultos',
      allHiddenDesc: 'Abre Personalizar para volver a activar bloques o restaurar el diseño.',
      widgets: {
        streak_header: { title: 'Racha y XP', desc: 'Racha diaria, nivel y saludos' },
        today_summary: { title: 'Resumen de Hoy', desc: 'Calorías, entreno, gastos y enfoque' },
        daily_affirmation: { title: 'Afirmación Diaria', desc: 'Recordatorio de enfoque mental' },
        daily_quests: { title: 'Misiones Diarias', desc: 'Retos y cofre de recompensa' },
        smart_checkin: { title: 'Check-In Inteligente', desc: 'Registro rápido con lenguaje natural' },
        focus_execution: { title: 'Hábitos, Tareas y Tendencia', desc: 'Ejecución diaria y gráfica de 30 días' },
        streak_calendar: { title: 'Mapa de Actividad', desc: 'Calendario visual de constancia' },
        cross_pillar_insights: { title: 'Patrones entre Pilares', desc: 'Correlaciones entre sueño, dinero y hábitos' },
        weekly_progress: { title: 'Metas y Ritmo Semanal', desc: 'Avance de objetivos por pilar' },
        progress_share: { title: 'Resumen Visual Compartible', desc: 'Tarjetas animadas para redes sociales' },
        friends_leaderboard: { title: 'Tabla de Amigos', desc: 'Clasificación y ánimos semanales' },
      },
    },
  },
  gamification: {
    levelTitles: {
      l20: 'Leyenda Kairos',
      l15: 'Gran Maestro',
      l10: 'Imparable',
      l7: 'En Racha',
      l4: 'Constante',
      l2: 'En Marcha',
      l1: 'Iniciado',
    },
    dailyQuests: {
      ariaLabel: 'Misiones diarias',
      title: 'Misiones del Día',
      subtitleTemplate: 'Completa las 3 misiones al 100% para abrir el cofre y ganar +{xp} XP + escudo.',
      chestClaimed: 'Cofre abierto (+{xp} XP)',
      openChest: 'Abrir cofre (+{xp} XP)',
      chestLocked: 'Cofre ({pct}%)',
      chestOpenedTitle: '¡Cofre Diario Desbloqueado!',
      shieldAdded: '+1 Escudo congelador de racha añadido',
      allQuestsDone: '3 de 3 misiones completadas hoy',
      openChestError: 'No se pudo abrir el cofre.',
      logCta: 'Registrar →',
      fuelTitle: 'Combustible e hidratación',
      fuelSubtitle: 'Registra 2 acciones hoy (comidas o 500ml de agua)',
      disciplineTitle: 'Disciplina diaria',
      disciplineSubtitleOne: 'Completa 1 hábito o tarea hoy',
      disciplineSubtitleMany: 'Completa {n} hábitos o tareas hoy',
      momentumTitle: 'Impulso integral',
      momentumSubtitle: 'Registra 1 entreno, sesión de enfoque o movimiento económico',
    },
    levelUpTitle: '¡Subiste al Nivel {level}!',
    dismissBannerAria: 'Cerrar notificación',
    shop: {
      openShopBtn: 'Taller de Kairo',
      spotlightLabel: 'Abrir taller de Kairo (aspecto, gorros y auras)',
      title: 'Taller de Kairo',
      subtitle: 'Canjea tus puntos ganados sin perder tu nivel ni XP acumulado.',
      availablePointsLabel: 'Puntos disponibles',
      totalXpNote: '{total} XP ganados · {spent} gastados',
      closeAria: 'Cerrar taller de Kairo',
      tabSkin: 'Aspecto',
      tabHat: 'Gorros',
      tabAura: 'Auras',
      previewTitle: 'Vista previa animada',
      tryReactionBtn: 'Animar',
      moodHappy: 'Alegre',
      moodFocus: 'Enfoque',
      moodFire: 'Racha',
      moodExcited: 'Euforia',
      moodSleepy: 'Descanso',
      unlockBtn: 'Desbloquear · {cost} pts',
      equipBtn: 'Equipar',
      equippedLabel: 'Equipado',
      ownedLabel: 'Adquirido',
      freeLabel: 'Base',
      needMorePts: 'Faltan {n} pts',
      unlockSuccess: '¡{name} desbloqueado!',
      equipSuccess: 'Aspecto actualizado',
      errorFallback: 'No se pudo actualizar el taller. Inténtalo de nuevo.',
      items: {
        classic_emerald: { name: 'Esmeralda Clásico', desc: 'Plumaje original de Kairós en verde jade.' },
        forest_fern: { name: 'Helecho Vivo', desc: 'Plumaje de bosque húmedo con brotes lima.' },
        obsidian_gold: { name: 'Obsidiana Dorada', desc: 'Plumas grafito nocturno con ribetes áureos.' },
        arctic_frost: { name: 'Escarcha Ártica', desc: 'Tonos glaciales luminosos y alas zafiro.' },
        solar_amber: { name: 'Ámbar Solar', desc: 'Plumaje cálido de amanecer y destellos oro.' },
        sakura_dawn: { name: 'Alba Sakura', desc: 'Rosa mineral suave inspirado en la primavera.' },
        tropical_macaw: { name: 'Guacamayo Selva', desc: 'Turquesa tropical vivo con alas sol dorado.' },
        celestial_indigo: { name: 'Índigo Celestial', desc: 'Azabache cósmico con reflejos violeta.' },
        hat_none: { name: 'Sin gorro', desc: 'Cresta natural de Kairo al descubierto.' },
        sprout: { name: 'Brote Tierno', desc: 'Dos hojitas frescas que bailan con la brisa.' },
        headband: { name: 'Cinta de Enfoque', desc: 'Banda deportiva verde para sesiones intensas.' },
        visor: { name: 'Visera Ciber', desc: 'Visor traslúcido de alto contraste.' },
        beret: { name: 'Boina de Estudio', desc: 'Corte clásico pizarra con broche dorado.' },
        flower_crown: { name: 'Corona Silvestre', desc: 'Guirnalda viva de flores y pétalos al viento.' },
        wizard: { name: 'Sombrero Arcano', desc: 'Cónico estrellado para rachas legendarias.' },
        laurel: { name: 'Corona de Laurel', desc: 'Hojas doradas de constancia y victoria.' },
        royal_crown: { name: 'Corona Real', desc: 'Oro forjado con gema esmeralda central.' },
        aura_none: { name: 'Sin aura', desc: 'Presencia serena sin efectos orbitales.' },
        pulse_emerald: { name: 'Pulso Esmeralda', desc: 'Onda vital que respira al ritmo de Kairo.' },
        firefly_glade: { name: 'Claro de Luciérnagas', desc: 'Luciérnagas cálidas danzando en el bosque.' },
        orbit_sparks: { name: 'Chispas Orbitales', desc: 'Destellos dorados girando sin cesar.' },
        aurora_veil: { name: 'Velo Aurora', desc: 'Halo polar bicromático en movimiento suave.' },
        petal_breeze: { name: 'Brisa de Pétalos', desc: 'Hojas y pétalos flotando en remolino suave.' },
        flame_halo: { name: 'Anillo Ígneo', desc: 'Brasas ascendentes para días imparables.' },
        cosmic_rings: { name: 'Anillos Cósmicos', desc: 'Doble órbita estelar con giro inverso.' },
      },
    },
  },
  retention: {
    streakHeader: {
      more: 'más',
      thanksCta: '¡Gracias!',
      dayStreakSingular: 'día de racha',
      dayStreakPlural: 'días de racha',
      bestLabel: 'Mejor:',
      shieldSingular: 'Escudo',
      shieldPlural: 'Escudos',
      autoProtection: 'Racha protegida',
      usedOn: 'Activado el',
      streakLocked: 'Racha asegurada',
      todayProgressLeft: '{done}/3 hoy · falta {left}',
      nutrition: 'Nutrición',
      workout: 'Entreno',
      tasks: 'Tareas',
      freezeActiveTitle: 'Escudo Congelador de Racha activo',
      freezeActiveDesc: 'Incluye 1 protector automático semanal + {extra}/{max} escudos extra ganados en Cofres Diarios. Si descansas 1 día, tu racha queda congelada e intacta.',
      expandShieldsPro: 'Amplía hasta 5 escudos y +25% XP con Kairos Pro',
      mascotAria: 'Interactuar con tu compañero Kairo',
      mascotMoodHappy: 'Listo para hoy',
      mascotMoodFire: 'Racha encendida',
      mascotMoodShield: 'Protegido hoy',
      mascotMoodCrown: 'Impulso máximo',
      mascotMoodFocus: 'Enfoque profundo',
      mascotMoodSleepy: 'Modo descanso',
      mascotMoodExcited: '¡Logro celebrado!',
      mascotTapCheer: '¡A por un gran día!',
    },
    heatmap: {
      title: 'Calendario de constancia',
      daySingular: 'día consecutivo',
      dayPlural: 'días consecutivos',
      best: 'Récord',
      goalDays: 'días meta',
      today: 'Hoy',
      rangeAria: 'Rango del calendario',
      weeks12: '12 sem',
      weeks20: '20 sem',
      gridAria: 'Mapa de calor de días consecutivos de actividad',
      todayTag: '(Hoy)',
      nutrition: 'Nutrición',
      workout: 'Entreno',
      tasks: 'Tareas',
      habitSingular: 'hábito',
      habitPlural: 'hábitos',
      less: 'Menos',
      activeStreak: 'Racha activa',
      freeze: 'Escudo',
      statusFrozen: 'Día protegido con escudo',
      statusStreak: 'Racha activa · Día {n} de {total}',
      statusQualified: 'Día completo (2+ metas)',
      statusPartial: 'Actividad parcial',
      statusNone: 'Sin actividad registrada',
      weekdays: ['L', 'M', 'X', 'J', 'V', 'S', 'D'],
    },
    shareCard: {
      ariaLabel: 'Tarjeta para compartir progreso',
      title: 'Resumen de hoy',
      calories: 'Calorías',
      protein: 'Proteína',
      workout: 'Entreno',
      pendingRest: 'Pendiente / Descanso',
      tasks: 'Tareas',
      doneSuffix: 'listas',
      copied: 'Copiado',
      shared: 'Compartido',
      share: 'Compartir',
      shareCardBtn: 'Compartir tarjeta',
      shareTitle: 'Mi progreso hoy en Kairos Performance',
      shareText: 'Día {streak} en racha · {cal}/{calTarget} kcal · {prot}g proteína · Entreno: {workout} · {tasks} tareas listas. Únete en Kairos Performance: {url}',
      restWord: 'Descanso',
      formatCompact: 'Tarjeta',
      formatStory: 'Story 9:16',
      formatPost: 'Post 1:1',
      downloadPngBtn: 'Imagen PNG',
      storySaved: 'Imagen guardada',
      storyHeadline: 'PROGRESO DIARIO',
      storyInvitePrompt: 'Construye tu racha en',
      modeWeekly: 'Semanal',
      modeDaily: 'Hoy',
      openStudioBtn: 'Estudio visual',
      weeklyHeadline: 'RESUMEN SEMANAL',
      weeklyTitle: 'Balance de los últimos 7 días',
      activeDaysLabel: 'días activos',
      overallLabel: 'Global',
      workoutsStat: 'Entrenos',
      focusHoursStat: 'Enfoque',
      habitsTasksStat: 'Hábitos y tareas',
      avgNutritionStat: 'Prot. diaria',
      weeklyShareText: 'Mi semana en Kairós: {activeDays}/7 días activos · {workouts} entrenos · {focusHours}h enfoque · {pct}% avance en pilares. Únete: {url}',
      sceneThemeLabel: 'Paisaje natural',
      themes: {
        forest_sunrise: 'Bosque Alba',
        alpine_meadow: 'Lago Alpino',
        sakura_twilight: 'Sakura Ocaso',
        aurora_ridge: 'Aurora Boreal',
      },
      downloadClipBtn: 'Clip animado',
      renderingClip: 'Creando video… {pct}%',
      clipSaved: 'Video animado guardado',
      clipUnsupported: 'Grabación no disponible aquí — descargamos la imagen PNG.',
      studioTitle: 'Estudio de Progreso Semanal',
      studioSubtitle: 'Escenas animadas e imágenes listas para compartir en Stories, Reels y publicaciones.',
      closeStudioAria: 'Cerrar estudio visual',
    },
    friends: {
      title: 'Ranking de Amigos',
      yourHandle: 'Tu usuario:',
      copied: 'Copiado',
      invite: 'Invitar',
      inputPlaceholder: '@usuario o enlace de invitación',
      add: 'Agregar',
      addError: 'No se encontró ese usuario.',
      you: 'Tú',
      best: 'Mejor',
      hyped: '¡Enviado!',
      hype: 'Animar',
      reportAria: 'Reportar contenido / DMCA',
      reportContextPrefix: 'Perfil amigo:',
      removeAria: 'Quitar amigo',
      emptyHint: 'Comparte tu enlace para competir con amigos y enviarse ánimos.',
      copyLink: 'Copiar enlace',
      hypeMessages: [
        '¡Mantén tu racha viva hoy!',
        '¡Dos metas hoy y aseguras el día!',
        '¡Gran constancia, sigue sumando!',
      ],
    },
  },
  quickAdd: {
    fabAria: 'Registro rápido',
    fabAriaPro: 'Registro rápido (Kairos Pro)',
    fabLabel: 'Registrar',
    fabLabelPro: 'Registro rápido · Pro',
    dialogAria: 'Registro rápido en 2 toques',
    back: 'Volver',
    closeAria: 'Cerrar',
    tabTitles: {
      menu: 'Registro rápido en 2 toques',
      nutrition: 'Calorías y Agua',
      money: 'Gasto o Ingreso',
      workout: 'Entreno rápido',
      focus: 'Enfoque y Timer',
    },
    menu: {
      foodWater: 'Comida / Agua',
      foodWaterSub: 'Kcal y +250 ml',
      moneyLog: 'Gasto / Ingreso',
      moneyLogSub: 'Control diario',
      workout: 'Entreno',
      workoutSub: 'Sesión en 1 toque',
      focus25m: 'Enfoque 25m',
      startTimer: 'Iniciar temporizador',
      waterBtn: 'Agua',
      scanBarcode: 'Escanear código',
    },
    nutrition: {
      barcode: 'Código de barras',
      mealPlaceholder: 'Ej. Pollo con arroz o Café + pan',
      proteinPh: 'Prot (g)',
      breakfast: 'Desayuno',
      lunch: 'Almuerzo',
      dinner: 'Cena',
      snack: 'Snack',
      saveMeal: 'Registrar comida',
      openFull: 'Abrir catálogo completo de nutrición',
      validationError: 'Escribe el nombre y las calorías.',
      waterError: 'No se pudo registrar el agua.',
      waterToast: '+{ml} ml de agua registrado',
      kcalToast: '{kcal} kcal registradas',
      mealError: 'No se pudo guardar la comida.',
    },
    money: {
      expenseBtn: 'Gasto (-)',
      incomeBtn: 'Ingreso (+)',
      notePlaceholder: 'Nota opcional (ej. Café, Uber)',
      saveTx: 'Guardar movimiento',
      openFull: 'Ver presupuesto y finanzas',
      validationError: 'Ingresa un monto válido.',
      saveError: 'No se pudo guardar el movimiento.',
      savedToast: '{kind} de {amount} guardado',
      expenseWord: 'Gasto',
      incomeWord: 'Ingreso',
      expenseCategories: [
        { value: 'Food', label: 'Comida' },
        { value: 'Groceries', label: 'Súper' },
        { value: 'Transport', label: 'Transporte' },
        { value: 'Health', label: 'Salud' },
        { value: 'Shopping', label: 'Compras' },
        { value: 'Other', label: 'Otro' },
      ],
      incomeCategories: [
        { value: 'Salary', label: 'Salario' },
        { value: 'Freelance', label: 'Freelance' },
        { value: 'Business', label: 'Negocio' },
        { value: 'Other', label: 'Extra' },
      ],
    },
    workout: {
      presets: [
        { title: 'Entreno de fuerza', mins: 45 },
        { title: 'Cardio / Caminata rápida', mins: 30 },
        { title: 'Movilidad y core', mins: 15 },
      ],
      customPlaceholder: 'Otro entreno (ej. Pierna)',
      durationAria: 'Duración en minutos',
      defaultTitle: 'Sesión diaria',
      quickFallbackTitle: 'Entreno rápido',
      logBtn: 'Registrar sesión',
      openFull: 'Ir a entrenamientos completos',
      completeLabel: '¡Entreno completado!',
      savedToast: 'Entreno guardado',
      saveError: 'No se pudo guardar el entreno.',
    },
    focus: {
      pause: 'Pausar',
      start: 'Iniciar',
      resetAria: 'Reiniciar',
      deepFocusDefault: 'Enfoque profundo',
      deepWork: 'Trabajo profundo',
      study: 'Estudio',
      topicPlaceholder: 'Tema o proyecto (opcional)',
      saveBlock: 'Guardar bloque ({mins}m)',
      openFull: 'Abrir pilar mental y estudio',
      deepFocusDone: '¡{mins} min de enfoque profundo!',
      savedToast: '{mins} min de enfoque guardados',
      saveError: 'No se pudo guardar el enfoque.',
    },
    undoBtn: 'Deshacer',
    undoneToast: 'Registro deshecho',
    repeatLabel: 'Repetir reciente en 1 toque',
    repeatAgainBtn: 'Repetir',
    quickAmounts: 'Montos rápidos',
    water500Btn: '+500 ml',
    aiCoachShortcut: 'Usar Coach IA por texto (Pro)',
  },
  spotlight: {
    dialogAria: 'Búsqueda rápida de acciones y secciones',
    placeholder: 'Ir a sueño, registrar comida, escanear, 25m enfoque...',
    emptyTitle: 'Sin coincidencias exactas',
    emptyDesc: 'Prueba buscar "comida", "sueño", "enfoque", "ahorro" o el nombre de un hábito.',
    actionsGroup: 'Acciones en 1 toque',
    sectionsGroup: 'Saltar directo a',
    personalGroup: 'Tus hábitos y metas',
    closeAria: 'Cerrar búsqueda',
    escHint: 'Esc para cerrar',
    habitTag: 'Hábito',
    goalTag: 'Meta',
    actions: {
      water250: 'Sumar +250 ml de agua',
      water500: 'Sumar +500 ml de agua',
      focus25: 'Iniciar enfoque de 25m',
      focusPause: 'Pausar temporizador de enfoque',
      quickMeal: 'Registrar comida rápida',
      quickMoney: 'Registrar gasto o ingreso',
      quickWorkout: 'Registrar entrenamiento rápido',
      scanBarcode: 'Escanear código de barras',
      toggleTheme: 'Cambiar tema claro / oscuro',
      toggleSound: 'Activar o silenciar sonidos',
    },
    sections: {
      dashboard: 'Panel principal',
      nutrition: 'Nutrición y calorías',
      workouts: 'Entrenamientos y rutinas',
      bodyHabits: 'Hábitos físicos y medidas',
      deepWork: 'Trabajo profundo y estudio',
      sleep: 'Registro de sueño',
      journal: 'Diario y reflexión',
      reading: 'Lectura y libros',
      transactions: 'Movimientos y presupuestos',
      savings: 'Metas de ahorro',
      simulator: 'Simulador de independencia financiera',
      portfolio: 'Portafolio de inversiones',
      goals: 'Metas e hitos',
      reviews: 'Revisiones semanal y mensual',
      settings: 'Ajustes, biometría y cuenta',
    },
  },
  pwa: {
    installAria: 'Instalar App Móvil',
    installBtn: 'Instalar App',
    installIphoneAria: 'Instalar en iPhone',
    iosTitle: 'Instalar en iPhone / iPad',
    iosStep1Before: 'Pulsa el ícono de',
    iosStep1Bold: 'Compartir',
    iosStep1After: 'en la barra de Safari.',
    iosStep2Before: 'Desliza hacia abajo y elige',
    iosStep2Bold: 'Añadir a pantalla de inicio',
    iosStep2After: '.',
    iosStep3Before: 'Pulsa',
    iosStep3Bold: 'Añadir',
    iosStep3After: 'para abrir Kairos Performance como aplicación nativa.',
    gotIt: 'Entendido',
    offlineNotice: 'Modo sin conexión — Interfaz en caché activa. Los cambios requieren conexión.',
  },
  insights: {
    nextMove: {
      highPriorityDueReason: 'Prioridad alta con fecha objetivo {date}.',
      highPriorityActiveReason: 'Marcada como tarea activa de prioridad alta en tu lista.',
      workoutTitle: 'Completa el entrenamiento {next} de {target} esta semana',
      workoutReason: 'Llevas {done} de {target} sesiones planeadas desde {weekStart}. Aún no registras entrenamiento hoy.',
      studyTitle: 'Haz una sesión de estudio de 45 min',
      studyReason: 'Llevas {done}h de tu meta semanal de {target}h ({remaining}h restantes).',
      savingsTitle: 'Revisa el aporte mensual de "{name}"',
      savingsReason: 'Tu ritmo actual ({pace}/mes) deja una brecha de {gap}/mes hacia {targetDate}.',
      nextPendingReason: 'Siguiente pendiente en tu lista personal de prioridades.',
      caughtUpTitle: 'Registra tu avance de hoy o haz tu revisión semanal',
      caughtUpReason: 'Tus metas semanales activas van al día. Registrar sueño, lectura o movimientos mantiene las métricas precisas.',
    },
    adaptive: {
      savingsTitle: 'Desfase de ahorro en "{name}"',
      savingsEtaExplanation: 'Con {pace}/mes, se completará el {eta} en lugar del {targetDate}.',
      savingsNoMonthlyExplanation: 'No hay aporte mensual definido para "{name}" (faltan {remaining}).',
      savingsSuggestion: 'Sube tu aporte mensual en {gap}/mes o ajusta categorías en Presupuestos.',
      freqTitle: 'Frecuencia de entreno debajo del plan ({done}/{target})',
      freqExplanation: 'Completaste {done} sesión(es) esta semana frente a tu meta de {target}.',
      freqSuggestion: 'Programa dos sesiones cortas de 30 min o ajusta tu meta semanal a tu recuperación actual.',
      sleepTitle: 'Sueño reciente promedio de {avg}h (meta {target}h)',
      sleepExplanation: 'Las horas de sueño registradas recientemente están por debajo de tu meta.',
      sleepSuggestion: 'Prioriza una carga ligera o un día de recuperación antes de aumentar volumen de fuerza.',
      studyTitle: 'Brecha de estudio ({done}h de {target}h)',
      studyExplanation: 'Te quedan {remaining} horas antes de terminar la semana.',
      studySuggestion: 'Distribuye las horas restantes en bloques de 45–60 min por la mañana.',
    },
  },
};

const en: CoreTranslations = {
  app: {
    loading: 'Loading...',
    openingWorkspace: 'Opening your workspace...',
    loadErrorTitle: 'Could not load workspace',
    retry: 'Retry',
    signOut: 'Sign out',
    viewTitles: {
      dashboard: 'Dashboard',
      economic: 'Economic',
      physical: 'Physical',
      mental: 'Mental',
      goals: 'Goals',
      reviews: 'Reviews',
      analytics: 'Trends',
      settings: 'Settings',
    },
  },
  shell: {
    closeNavAria: 'Close navigation',
    openMenuAria: 'Open menu',
    mobileNavAria: 'Mobile navigation',
    levelPrefix: 'Lv.',
    proTrial: 'Pro Trial',
    proLabel: 'Pro',
    freeTier: 'Free',
    muteSounds: 'Mute sounds',
    enableSounds: 'Enable sounds',
    soundOn: 'Sound on',
    muted: 'Muted',
    searchAria: 'Quick jump search',
    searchShort: 'Search',
  },
  dashboard: {
    greetingPrefix: 'Hi,',
    upNext: 'Up next',
    todaySummaryAria: 'Today summary',
    dismissErrorAria: 'Dismiss error',
    calories: 'Calories',
    kcalLeft: 'kcal left',
    meal: 'Meal',
    addWaterAria: 'Add 250ml water',
    scanBarcodeAria: 'Scan barcode',
    waterGoalHit: '2.5L Water Goal Hit!',
    waterLogError: 'Failed to log water.',
    workouts: 'Workouts',
    wkShort: 'wk',
    loggedTodaySuffix: 'logged today',
    noSessionToday: 'No session today yet',
    logWorkout: 'Log workout',
    moneyToday: 'Money today',
    savedRate: 'Saved',
    netWorthLabel: 'Net worth',
    expenseCash: 'Expense / Cash',
    focus: 'Focus',
    minToday: 'min today',
    thisWk: 'this wk',
    sleep: 'sleep',
    pause: 'Pause',
    focus25m: '25m Focus',
    focusOptionsAria: 'Open focus timer controls',
    save: 'Save',
    tasksTab: 'Tasks',
    trend30dTab: '30d Trend',
    taskPlaceholder: 'Add a priority task for today...',
    addBtn: 'Add',
    taskAddError: 'Could not add task.',
    taskUpdateError: 'Could not update task.',
    allTasksCompleted: 'All Tasks Completed!',
    emptyTasks: 'Nothing on your task list yet.',
    last30Days: 'Last 30 Days',
    completedCountSuffix: 'completed',
    emptyTrendTitle: 'No completed habits in the past 30 days',
    emptyTrendDesc: 'Check off habits in Daily Habits to see your trend here.',
    affirmation: {
      ariaLabel: 'Daily affirmation',
      badge: 'Mind · Daily Affirmation',
      loadError: 'Could not refresh today’s affirmation. Open Mind to write or view it.',
      emptyHint: 'Set today’s mental affirmation to anchor your focus and daily priorities.',
      editBtn: 'Edit in Mind',
      writeBtn: 'Write in Mind',
    },
    microHabits: {
      title: 'Daily Habit Checklist',
      today: 'today',
      streak: 'streak',
      add: 'Add',
      placeholder: 'e.g. 10m walk or read 10 pages',
      pillarAria: 'Habit pillar',
      save: 'Save',
      emptyHint: 'Add Physical or Mental micro-habits to check off in one tap each day.',
      loadStarters: 'Load starter micro-habits',
      toggleError: 'Unable to update habit.',
      createError: 'Unable to create micro-habit.',
      startersError: 'Unable to add starter habits.',
    },
    smartCheckIn: {
      title: 'Smart Daily Check-In',
      subtitle: 'Type meals, expenses, income, workouts, or tasks naturally to log everything in one step.',
      proLabel: 'Kairos Pro',
      placeholderPro: 'e.g. Had eggs & toast, spent $14 on lunch, hit 40m lifting, need to finish Q4 deck',
      placeholderLocked: 'Kairos Pro feature · Unlock AI Coach & natural-language logging',
      analyzing: 'Analyzing...',
      logAnalyze: 'Log & Analyze',
      unlockAiCoach: 'Unlock AI Coach',
      errorFallback: 'Unable to process smart check-in right now.',
      readiness: 'Readiness',
      loggedMeals: 'Logged Meals',
      loggedMoney: 'Logged Money',
      loggedWorkouts: 'Logged Workouts',
      loggedTasks: 'Logged Tasks',
      statusCompleted: 'Completed',
      statusPending: 'Pending',
      copied: 'Copied',
      copyWin: 'Copy win',
    },
    weeklyProgress: {
      title: 'Weekly Progress',
      ariaSummary: '{pct}% weekly goal completion across {count} active goals',
      goalSingular: 'goal',
      goalPlural: 'goals',
      setGoalsCta: 'Set goals across pillars',
      needsAttention: 'Needs attention',
      shareRecapBtn: 'Share Recap',
    },
    firstWin: {
      kicker: 'Quick Start · Days 1–3',
      title: 'Your first win in 60 seconds',
      subtitle: 'Complete 3 quick starter actions today to lock your rhythm and earn early XP.',
      progressTemplate: '{done}/{total} completed',
      completedTitle: 'Starter momentum unlocked!',
      dismissAria: 'Dismiss quick start',
      stepMealTitle: 'Log hydration or your first meal',
      stepMealAction: 'Log meal',
      stepFocusTitle: 'Finish 1 habit or a 25m focus sprint',
      stepFocusAction: 'Focus / Habit',
      stepMoneyTitle: 'Track 1 transaction or savings target',
      stepMoneyAction: 'Log money',
      stepHabitTitle: 'Check off a daily keystone habit',
      stepHabitAction: 'Open habits',
    },
    crossPillar: {
      title: 'Cross-Pillar Insights',
      subtitle: 'Real patterns calculated from your last 45 days across pillars.',
      emptyTitle: 'Unlocking personal correlations',
      emptyDesc: 'Log at least 2 days across workouts, sleep, spending, or meals to uncover how your pillars interact.',
      spendLowerHeadline: 'You spend {pct}% less on workout days',
      spendHigherHeadline: 'Spending runs {pct}% higher on workout days',
      spendSteadyHeadline: 'Steady spending across workout and rest days',
      spendDetail: 'Daily average: {train} on training days vs. {rest} on rest days.',
      sleepBetterHeadline: '7h+ sleep adds +{diff} min of deep focus',
      sleepSteadyHeadline: 'Sleep duration vs. daily focus output',
      sleepDetail: '{good} min avg after ≥7h sleep vs. {short} min under 7h.',
      proteinHeadline: 'Training days vs. protein adherence',
      proteinDetail: '{workout}g protein avg on workout days vs. {rest}g on rest days (target {target}g).',
      habitsFocusHeadline: '2+ daily habits lift focus output',
      habitsFocusDetail: '{high} min avg focus on 2+ habit days vs. {low} min otherwise.',
    },
    biometricNudge: {
      title: 'Unlock faster with device biometrics',
      subtitle: 'Turn on Face ID, Touch ID, or fingerprint lock on this device for 1-tap privacy.',
      enableBtn: 'Enable biometrics',
      enablingBtn: 'Enabling...',
      dismissBtn: 'Not now',
      enabledSuccess: 'Biometric lock enabled',
      errorMsg: 'Could not enable biometrics in this browser.',
    },
    reviewPrompt: {
      title: 'Enjoying your momentum in Kairós?',
      subtitle: 'Nice milestone! Share Kairós with a friend or rate the app.',
      rateStoreBtn: 'Rate app',
      shareBtn: 'Share Kairós',
      dismissBtn: 'Maybe later',
      copiedMsg: 'Invite link copied',
    },
    customizer: {
      customizeBtn: 'Customize',
      doneBtn: 'Done',
      panelTitle: 'Customize Dashboard',
      panelSubtitle: 'Drag widgets or use arrows to reorder, switch columns, or toggle visibility',
      presetsLabel: 'Layouts',
      presetBalanced: 'Balanced',
      presetFocus: 'Focus First',
      presetMinimal: 'Minimal',
      resetBtn: 'Reset',
      zoneTop: 'Full Width',
      zoneMain: 'Main Column',
      zoneSidebar: 'Side Column',
      moveUpAria: 'Move widget up',
      moveDownAria: 'Move widget down',
      dragHandleAria: 'Drag to reorder',
      showAria: 'Show widget',
      hideAria: 'Hide widget',
      visibleStatus: 'Visible',
      hiddenStatus: 'Hidden',
      saveError: 'Unable to save dashboard layout.',
      savedNotice: 'Dashboard layout saved',
      allHiddenTitle: 'All dashboard widgets are hidden',
      allHiddenDesc: 'Open Customize to turn widgets back on or restore the default layout.',
      widgets: {
        streak_header: { title: 'Streak & XP Banner', desc: 'Daily streak, level, and nudges' },
        today_summary: { title: 'Today at a Glance', desc: 'Calories, workouts, spending, and focus timer' },
        daily_affirmation: { title: 'Daily Affirmation', desc: 'Daily mental focus anchor' },
        daily_quests: { title: 'Daily Quests', desc: 'Today targets and reward chest' },
        smart_checkin: { title: 'Smart Check-In', desc: 'Natural-language quick logger' },
        focus_execution: { title: 'Habits, Tasks & 30d Trend', desc: 'Daily execution and 30-day completion chart' },
        streak_calendar: { title: 'Activity Heatmap', desc: 'Multi-week consistency calendar' },
        cross_pillar_insights: { title: 'Cross-Pillar Insights', desc: 'Correlations across sleep, money, and habits' },
        weekly_progress: { title: 'Weekly Goals & Pace', desc: 'Active pillar progress and weekly targets' },
        progress_share: { title: 'Weekly Visual Share', desc: 'Animated scenic recap cards' },
        friends_leaderboard: { title: 'Friends Leaderboard', desc: 'Weekly rankings and friend hype' },
      },
    },
  },
  gamification: {
    levelTitles: {
      l20: 'Kairos Legend',
      l15: 'Grandmaster',
      l10: 'Unstoppable',
      l7: 'On Fire',
      l4: 'Consistent',
      l2: 'Rising',
      l1: 'Starter',
    },
    dailyQuests: {
      ariaLabel: 'Daily Quests',
      title: 'Daily Quests',
      subtitleTemplate: 'Complete all 3 quests to unlock the chest for +{xp} XP and a Streak Freeze shield.',
      chestClaimed: 'Chest claimed (+{xp} XP)',
      openChest: 'Open chest (+{xp} XP)',
      chestLocked: 'Chest ({pct}%)',
      chestOpenedTitle: 'Daily Quest Chest Opened!',
      shieldAdded: '+1 Streak Freeze Shield added',
      allQuestsDone: '3 of 3 daily quests completed',
      openChestError: 'Could not open chest.',
      logCta: 'Log →',
      fuelTitle: 'Fuel & Hydration',
      fuelSubtitle: 'Log 2 actions today (meals or 500ml water)',
      disciplineTitle: 'Daily Discipline',
      disciplineSubtitleOne: 'Complete 1 habit or task today',
      disciplineSubtitleMany: 'Complete {n} habits or tasks today',
      momentumTitle: 'All-In-One Momentum',
      momentumSubtitle: 'Log 1 workout, focus block, or money check-in',
    },
    levelUpTitle: 'Level {level} Unlocked!',
    dismissBannerAria: 'Dismiss banner',
    shop: {
      openShopBtn: 'Kairo Shop',
      spotlightLabel: 'Open Kairo companion shop (skins, hats & auras)',
      title: 'Kairo Companion Shop',
      subtitle: 'Spend earned optimization points without lowering your lifetime XP or level.',
      availablePointsLabel: 'Available points',
      totalXpNote: '{total} XP earned · {spent} spent',
      closeAria: 'Close Kairo shop',
      tabSkin: 'Appearance',
      tabHat: 'Hats',
      tabAura: 'Aura Effects',
      previewTitle: 'Live animated preview',
      tryReactionBtn: 'Animate',
      moodHappy: 'Happy',
      moodFocus: 'Focus',
      moodFire: 'Streak',
      moodExcited: 'Cheer',
      moodSleepy: 'Rest',
      unlockBtn: 'Unlock · {cost} pts',
      equipBtn: 'Equip',
      equippedLabel: 'Equipped',
      ownedLabel: 'Owned',
      freeLabel: 'Default',
      needMorePts: 'Need {n} more pts',
      unlockSuccess: 'Unlocked {name}!',
      equipSuccess: 'Look updated',
      errorFallback: 'Could not update Kairo shop. Please try again.',
      items: {
        classic_emerald: { name: 'Classic Emerald', desc: 'Original Kairós jade plumage and soft ivory chest.' },
        forest_fern: { name: 'Living Fern', desc: 'Mossy woodland plumage accented with fresh lime shoots.' },
        obsidian_gold: { name: 'Obsidian Gold', desc: 'Midnight slate feathers accented with warm gold.' },
        arctic_frost: { name: 'Arctic Frost', desc: 'Crisp glacier cyan tones with sapphire wings.' },
        solar_amber: { name: 'Solar Amber', desc: 'Sunlit copper feathers with bright amber highlights.' },
        sakura_dawn: { name: 'Sakura Dawn', desc: 'Soft blossom rose plumage for calm momentum.' },
        tropical_macaw: { name: 'Rainforest Canopy', desc: 'Vivid jungle turquoise with sunlit golden wingtips.' },
        celestial_indigo: { name: 'Celestial Indigo', desc: 'Deep twilight indigo with luminous violet sheen.' },
        hat_none: { name: 'No Hat', desc: 'Classic Kairo crest with clean natural silhouette.' },
        sprout: { name: 'Spring Sprout', desc: 'Twin lively forest leaves swaying gently on top.' },
        headband: { name: 'Focus Headband', desc: 'Emerald athletic band built for deep work.' },
        visor: { name: 'Cyber Visor', desc: 'Translucent cobalt HUD visor for high-focus blocks.' },
        beret: { name: 'Scholar Beret', desc: 'Tailored slate beret finished with a gold pin.' },
        flower_crown: { name: 'Meadow Crown', desc: 'Woven wildflower wreath with swaying petals.' },
        wizard: { name: 'Arcane Hat', desc: 'Star-kissed midnight cap for discipline mastery.' },
        laurel: { name: 'Victory Laurel', desc: 'Woven golden leaves celebrating consistency.' },
        royal_crown: { name: 'Royal Crown', desc: 'Forged gold crown set with an emerald crest.' },
        aura_none: { name: 'No Aura', desc: 'Clean presentation without orbital particle effects.' },
        pulse_emerald: { name: 'Emerald Pulse', desc: 'Gentle breathing energy waves around Kairo.' },
        firefly_glade: { name: 'Firefly Glade', desc: 'Warm woodland fireflies blinking and drifting alive.' },
        orbit_sparks: { name: 'Orbit Sparks', desc: 'Four sunlit motes circling in smooth orbit.' },
        aurora_veil: { name: 'Aurora Veil', desc: 'Flowing bi-tone northern light glow.' },
        petal_breeze: { name: 'Petal Breeze', desc: 'Botanical blossoms and emerald leaves swirling gracefully.' },
        flame_halo: { name: 'Flame Halo', desc: 'Rising ember sparks radiating streak heat.' },
        cosmic_rings: { name: 'Cosmic Rings', desc: 'Counter-rotating starlight rings with orbital nodes.' },
      },
    },
  },
  retention: {
    streakHeader: {
      more: 'more',
      thanksCta: 'Let’s go',
      dayStreakSingular: 'day streak',
      dayStreakPlural: 'day streak',
      bestLabel: 'Best:',
      shieldSingular: 'Freeze Shield',
      shieldPlural: 'Freeze Shields',
      autoProtection: 'Auto-protection active',
      usedOn: 'Used on',
      streakLocked: 'Streak locked',
      todayProgressLeft: '{done}/3 today · {left} left',
      nutrition: 'Nutrition',
      workout: 'Workout',
      tasks: 'Tasks',
      freezeActiveTitle: 'Active Streak Freeze Protection',
      freezeActiveDesc: 'Includes 1 free weekly freeze + {extra}/{max} bonus shield(s) from Daily Chests. Missing a rest day keeps your streak frozen safely.',
      expandShieldsPro: 'Expand to 5 extra shields & +25% XP with Kairos Pro',
      mascotAria: 'Interact with Kairo companion',
      mascotMoodHappy: 'Ready for today',
      mascotMoodFire: 'Streak on fire',
      mascotMoodShield: 'Protected today',
      mascotMoodCrown: 'Peak momentum',
      mascotMoodFocus: 'Deep focus',
      mascotMoodSleepy: 'Evening wind-down',
      mascotMoodExcited: 'Win celebrated!',
      mascotTapCheer: 'Keep the momentum going!',
    },
    heatmap: {
      title: 'Streak Calendar',
      daySingular: 'consecutive day',
      dayPlural: 'consecutive days',
      best: 'Best',
      goalDays: 'goal days',
      today: 'Today',
      rangeAria: 'Calendar range',
      weeks12: '12w',
      weeks20: '20w',
      gridAria: 'Consecutive activity days heatmap',
      todayTag: '(Today)',
      nutrition: 'Nutrition',
      workout: 'Workout',
      tasks: 'Tasks',
      habitSingular: 'habit',
      habitPlural: 'habits',
      less: 'Less',
      activeStreak: 'Active streak',
      freeze: 'Freeze',
      statusFrozen: 'Protected by Freeze Shield',
      statusStreak: 'Active streak · Day {n} of {total}',
      statusQualified: 'Qualifying day (2+ goals)',
      statusPartial: 'Partial activity',
      statusNone: 'No activity logged',
      weekdays: ['M', 'T', 'W', 'T', 'F', 'S', 'S'],
    },
    shareCard: {
      ariaLabel: 'Progress Share Card',
      title: "Today's Snapshot",
      calories: 'Calories',
      protein: 'Protein',
      workout: 'Workout',
      pendingRest: 'Pending / Rest',
      tasks: 'Tasks',
      doneSuffix: 'done',
      copied: 'Copied',
      shared: 'Shared',
      share: 'Share',
      shareCardBtn: 'Share Card',
      shareTitle: 'My Kairos Performance Progress',
      shareText: 'Day {streak} streak · {cal}/{calTarget} kcal · {prot}g protein · Workout: {workout} · {tasks} tasks done. Join me on Kairos Performance: {url}',
      restWord: 'Rest',
      formatCompact: 'Card',
      formatStory: 'Story 9:16',
      formatPost: 'Post 1:1',
      downloadPngBtn: 'Picture PNG',
      storySaved: 'Picture saved',
      storyHeadline: 'DAILY PROGRESS',
      storyInvitePrompt: 'Build your streak on',
      modeWeekly: 'Weekly',
      modeDaily: 'Today',
      openStudioBtn: 'Share Studio',
      weeklyHeadline: 'WEEKLY RECAP',
      weeklyTitle: '7-Day Balance & Momentum',
      activeDaysLabel: 'active days',
      overallLabel: 'Overall',
      workoutsStat: 'Workouts',
      focusHoursStat: 'Deep Focus',
      habitsTasksStat: 'Habits & Tasks',
      avgNutritionStat: 'Avg Protein',
      weeklyShareText: 'My 7-day recap on Kairós: {activeDays}/7 active days · {workouts} workouts · {focusHours}h deep focus · {pct}% pillar momentum. Join me: {url}',
      sceneThemeLabel: 'Nature backdrop',
      themes: {
        forest_sunrise: 'Forest Dawn',
        alpine_meadow: 'Alpine Lake',
        sakura_twilight: 'Sakura Dusk',
        aurora_ridge: 'Aurora Ridge',
      },
      downloadClipBtn: 'Animated Clip',
      renderingClip: 'Creating clip… {pct}%',
      clipSaved: 'Animated clip saved',
      clipUnsupported: 'Video capture unavailable here — downloaded high-res PNG instead.',
      studioTitle: 'Weekly Social Share Studio',
      studioSubtitle: 'Animated nature scenes and crisp pictures ready for Stories, Reels, and social posts.',
      closeStudioAria: 'Close share studio',
    },
    friends: {
      title: 'Friends Streak Board',
      yourHandle: 'Your handle:',
      copied: 'Copied',
      invite: 'Invite',
      inputPlaceholder: '@username or invite link',
      add: 'Add',
      addError: 'Could not add that friend username.',
      you: 'You',
      best: 'Best',
      hyped: 'Hyped!',
      hype: 'Hype',
      reportAria: 'Report content / DMCA',
      reportContextPrefix: 'Friend profile:',
      removeAria: 'Remove friend',
      emptyHint: 'Share your invite link to compare streaks and send 1-tap hype.',
      copyLink: 'Copy link',
      hypeMessages: [
        'Keep your streak alive today!',
        'Two quick wins today and you lock the day!',
        'Respect the consistency — keep pushing!',
      ],
    },
  },
  quickAdd: {
    fabAria: 'Quick Add',
    fabAriaPro: 'Quick Add (Kairos Pro)',
    fabLabel: 'Quick Log',
    fabLabelPro: 'Quick Log · Pro',
    dialogAria: '2-Tap Quick Add',
    back: 'Back',
    closeAria: 'Close',
    tabTitles: {
      menu: '2-Tap Quick Log',
      nutrition: 'Calories & Water',
      money: 'Expense or Income',
      workout: 'Quick Workout',
      focus: 'Focus Timer',
    },
    menu: {
      foodWater: 'Food / Water',
      foodWaterSub: 'Kcal & +250ml',
      moneyLog: 'Money Log',
      moneyLogSub: 'Fast cash log',
      workout: 'Workout',
      workoutSub: '1-tap session',
      focus25m: 'Focus 25m',
      startTimer: 'Start timer',
      waterBtn: 'Water',
      scanBarcode: 'Scan Barcode',
    },
    nutrition: {
      barcode: 'Barcode',
      mealPlaceholder: 'e.g. Chicken bowl or Yogurt',
      proteinPh: 'Prot (g)',
      breakfast: 'Breakfast',
      lunch: 'Lunch',
      dinner: 'Dinner',
      snack: 'Snack',
      saveMeal: 'Save Meal',
      openFull: 'Open full nutrition tracker',
      validationError: 'Enter meal name and calories.',
      waterError: 'Failed to log water.',
      waterToast: '+{ml}ml water logged',
      kcalToast: '{kcal} kcal logged',
      mealError: 'Could not log food.',
    },
    money: {
      expenseBtn: 'Expense (-)',
      incomeBtn: 'Income (+)',
      notePlaceholder: 'Optional note (e.g. Coffee, Uber)',
      saveTx: 'Save Transaction',
      openFull: 'Open full financial view',
      validationError: 'Enter a valid amount.',
      saveError: 'Could not save transaction.',
      savedToast: '{kind} of {amount} saved',
      expenseWord: 'Expense',
      incomeWord: 'Income',
      expenseCategories: [
        { value: 'Food', label: 'Dining' },
        { value: 'Groceries', label: 'Groceries' },
        { value: 'Transport', label: 'Transport' },
        { value: 'Health', label: 'Health' },
        { value: 'Shopping', label: 'Shopping' },
        { value: 'Other', label: 'Other' },
      ],
      incomeCategories: [
        { value: 'Salary', label: 'Salary' },
        { value: 'Freelance', label: 'Freelance' },
        { value: 'Business', label: 'Business' },
        { value: 'Other', label: 'Bonus' },
      ],
    },
    workout: {
      presets: [
        { title: 'Strength Training', mins: 45 },
        { title: 'Cardio / Brisk Walk', mins: 30 },
        { title: 'Mobility & Core', mins: 15 },
      ],
      customPlaceholder: 'Custom workout (e.g. Upper body)',
      durationAria: 'Duration minutes',
      defaultTitle: 'Daily session',
      quickFallbackTitle: 'Quick workout',
      logBtn: 'Log Workout',
      openFull: 'Open full workouts tracker',
      completeLabel: 'Workout Complete!',
      savedToast: 'Workout saved',
      saveError: 'Could not save workout.',
    },
    focus: {
      pause: 'Pause',
      start: 'Start',
      resetAria: 'Reset',
      deepFocusDefault: 'Deep Focus',
      deepWork: 'Deep Work',
      study: 'Study',
      topicPlaceholder: 'Topic or project (optional)',
      saveBlock: 'Save block ({mins}m)',
      openFull: 'Open mental & focus workspace',
      deepFocusDone: '{mins}m Deep Focus Done!',
      savedToast: '{mins}m focus session saved',
      saveError: 'Could not save focus session.',
    },
    undoBtn: 'Undo',
    undoneToast: 'Entry undone',
    repeatLabel: '1-tap repeat recent',
    repeatAgainBtn: 'Repeat',
    quickAmounts: 'Quick amounts',
    water500Btn: '+500 ml',
    aiCoachShortcut: 'Use AI text Coach (Pro)',
  },
  spotlight: {
    dialogAria: 'Quick jump and action search',
    placeholder: 'Jump to sleep, log meal, barcode, 25m focus...',
    emptyTitle: 'No matching results',
    emptyDesc: 'Try searching "food", "sleep", "focus", "savings", or one of your habits.',
    actionsGroup: '1-tap actions',
    sectionsGroup: 'Jump directly to',
    personalGroup: 'Your habits & goals',
    closeAria: 'Close search',
    escHint: 'Esc to close',
    habitTag: 'Habit',
    goalTag: 'Goal',
    actions: {
      water250: 'Log +250 ml water',
      water500: 'Log +500 ml water',
      focus25: 'Start 25m focus timer',
      focusPause: 'Pause active focus timer',
      quickMeal: 'Quick log meal',
      quickMoney: 'Quick log expense or income',
      quickWorkout: 'Quick log workout',
      scanBarcode: 'Scan barcode',
      toggleTheme: 'Toggle light / dark theme',
      toggleSound: 'Toggle focus & cue sounds',
    },
    sections: {
      dashboard: 'Dashboard overview',
      nutrition: 'Nutrition & calorie diary',
      workouts: 'Workouts & routines',
      bodyHabits: 'Body habits & measurements',
      deepWork: 'Deep work & study',
      sleep: 'Sleep log',
      journal: 'Daily journal',
      reading: 'Reading & books',
      transactions: 'Transactions & budgets',
      savings: 'Savings goals',
      simulator: 'FI wealth simulator',
      portfolio: 'Investment portfolio',
      goals: 'Goals & milestones',
      reviews: 'Weekly & monthly reviews',
      settings: 'Settings, biometrics & account',
    },
  },
  pwa: {
    installAria: 'Install Mobile App',
    installBtn: 'Install App',
    installIphoneAria: 'Install on iPhone',
    iosTitle: 'Install on iPhone / iPad',
    iosStep1Before: 'Tap the',
    iosStep1Bold: 'Share',
    iosStep1After: 'icon in Safari’s bottom or top bar.',
    iosStep2Before: 'Scroll down and choose',
    iosStep2Bold: 'Add to Home Screen',
    iosStep2After: '.',
    iosStep3Before: 'Tap',
    iosStep3Bold: 'Add',
    iosStep3After: 'to open Kairos Performance full-screen like a native app.',
    gotIt: 'Got it',
    offlineNotice: 'Offline Mode — Cached interface active. Changes require connection to sync.',
  },
  insights: {
    nextMove: {
      highPriorityDueReason: 'Marked high priority with target date {date}.',
      highPriorityActiveReason: 'Marked as a high-priority active task on your execution list.',
      workoutTitle: 'Complete Workout {next} of {target} this week',
      workoutReason: 'You have logged {done} of {target} planned sessions since {weekStart}. No workout recorded today yet.',
      studyTitle: 'Run a 45-minute focused study session',
      studyReason: 'You have logged {done}h of your {target}h weekly study target ({remaining}h remaining).',
      savingsTitle: 'Review monthly allocation for "{name}"',
      savingsReason: 'Current pace ({pace}/mo) leaves a {gap}/mo gap against your {targetDate} target.',
      nextPendingReason: 'Next pending item from your personal priority queue.',
      caughtUpTitle: 'Log today’s progress or run a weekly reflection',
      caughtUpReason: 'Your active weekly targets are currently caught up. Capturing daily sleep, reading, or transactions keeps projections accurate.',
    },
    adaptive: {
      savingsTitle: 'Savings pace gap on "{name}"',
      savingsEtaExplanation: 'At {pace}/mo, completion shifts to {eta} instead of {targetDate}.',
      savingsNoMonthlyExplanation: 'No monthly contribution is set for "{name}" ({remaining} remaining).',
      savingsSuggestion: 'Increase monthly contribution by {gap}/mo or review discretionary categories in Budgets.',
      freqTitle: 'Training frequency behind weekly plan ({done}/{target})',
      freqExplanation: 'You completed {done} workout(s) this week compared with your {target}-session target.',
      freqSuggestion: 'Consider scheduling two shorter 30-minute sessions or adjusting your weekly target to match current recovery.',
      sleepTitle: 'Recent sleep averaging {avg}h vs {target}h target',
      sleepExplanation: 'Logged sleep duration over recent entries is below your personal target.',
      sleepSuggestion: 'Prioritize lighter intensity or an explicit recovery day before pushing new strength volume.',
      studyTitle: 'Study time gap ({done}h of {target}h)',
      studyExplanation: 'You have {remaining} hours remaining before the end of the week.',
      studySuggestion: 'Redistribute remaining hours into 45–60 minute morning blocks rather than cramming.',
    },
  },
};

const pt: CoreTranslations = {
  app: {
    loading: 'Carregando...',
    openingWorkspace: 'Abrindo seu espaço...',
    loadErrorTitle: 'Não foi possível carregar o espaço',
    retry: 'Tentar novamente',
    signOut: 'Sair',
    viewTitles: {
      dashboard: 'Painel',
      economic: 'Finanças',
      physical: 'Físico',
      mental: 'Mental',
      goals: 'Metas',
      reviews: 'Revisões',
      analytics: 'Tendências',
      settings: 'Ajustes',
    },
  },
  shell: {
    closeNavAria: 'Fechar navegação',
    openMenuAria: 'Abrir menu',
    mobileNavAria: 'Navegação móvel',
    levelPrefix: 'Nv.',
    proTrial: 'Pro Teste',
    proLabel: 'Pro',
    freeTier: 'Grátis',
    muteSounds: 'Silenciar sons',
    enableSounds: 'Ativar sons',
    soundOn: 'Som ligado',
    muted: 'Silenciado',
    searchAria: 'Busca rápida de ações e seções',
    searchShort: 'Buscar',
  },
  dashboard: {
    greetingPrefix: 'Olá,',
    upNext: 'Próximo passo',
    todaySummaryAria: 'Resumo de hoje',
    dismissErrorAria: 'Fechar erro',
    calories: 'Calorias',
    kcalLeft: 'kcal restantes',
    meal: 'Refeição',
    addWaterAria: 'Adicionar 250 ml de água',
    scanBarcodeAria: 'Ler código de barras',
    waterGoalHit: 'Meta de 2,5L de água batida!',
    waterLogError: 'Não foi possível registrar a água.',
    workouts: 'Treinos',
    wkShort: 'sem',
    loggedTodaySuffix: 'feito hoje',
    noSessionToday: 'Sem sessão hoje ainda',
    logWorkout: 'Registrar treino',
    moneyToday: 'Dinheiro hoje',
    savedRate: 'Poupança mês',
    netWorthLabel: 'Patrimônio',
    expenseCash: 'Gasto / Receita',
    focus: 'Foco',
    minToday: 'min hoje',
    thisWk: 'semana',
    sleep: 'sono',
    pause: 'Pausar',
    focus25m: '25m Foco',
    focusOptionsAria: 'Abrir opções de foco',
    save: 'Salvar',
    tasksTab: 'Tarefas',
    trend30dTab: 'Tendência 30d',
    taskPlaceholder: 'Adicionar tarefa prioritária para hoje...',
    addBtn: 'Adicionar',
    taskAddError: 'Não foi possível adicionar a tarefa.',
    taskUpdateError: 'Não foi possível atualizar a tarefa.',
    allTasksCompleted: 'Todas as tarefas concluídas!',
    emptyTasks: 'Você ainda não tem tarefas pendentes hoje.',
    last30Days: 'Últimos 30 dias',
    completedCountSuffix: 'concluídos',
    emptyTrendTitle: 'Sem registros nos últimos 30 dias',
    emptyTrendDesc: 'Marque seus hábitos diários para ver sua consistência.',
    affirmation: {
      ariaLabel: 'Afirmação diária',
      badge: 'Mente · Afirmação do dia',
      loadError: 'Não foi possível carregar sua afirmação. Abra Mente para escrever.',
      emptyHint: 'Defina sua afirmação mental de hoje para manter o foco nas prioridades.',
      editBtn: 'Editar em Mente',
      writeBtn: 'Escrever em Mente',
    },
    microHabits: {
      title: 'Micro-hábitos diários',
      today: 'hoje',
      streak: 'sequência',
      add: 'Adicionar',
      placeholder: 'Ex. 10m de caminhada ou ler 10 páginas',
      pillarAria: 'Pilar do hábito',
      save: 'Salvar',
      emptyHint: 'Adicione micro-hábitos físicos ou mentais para marcar com um toque por dia.',
      loadStarters: 'Carregar micro-hábitos sugeridos',
      toggleError: 'Não foi possível atualizar o hábito.',
      createError: 'Não foi possível criar o micro-hábito.',
      startersError: 'Não foi possível carregar os hábitos.',
    },
    smartCheckIn: {
      title: 'Registro Rápido e Coach IA',
      subtitle: 'Digite refeições, gastos, receitas, treinos ou tarefas naturalmente para registrar tudo de uma vez.',
      proLabel: 'Kairos Pro',
      placeholderPro: 'Ex. Comi 2 ovos, gastei $14 no almoço, treinei 40m e preciso fechar o relatório',
      placeholderLocked: 'Recurso Kairos Pro · Desbloqueie o Coach IA e registro natural',
      analyzing: 'Analisando...',
      logAnalyze: 'Registrar e Analisar',
      unlockAiCoach: 'Desbloquear Coach IA',
      errorFallback: 'Não foi possível processar o registro inteligente agora.',
      readiness: 'Prontidão',
      loggedMeals: 'Refeições registradas',
      loggedMoney: 'Dinheiro registrado',
      loggedWorkouts: 'Treinos registrados',
      loggedTasks: 'Tarefas atualizadas',
      statusCompleted: 'Concluída',
      statusPending: 'Pendente',
      copied: 'Copiado',
      copyWin: 'Copiar resumo',
    },
    weeklyProgress: {
      title: 'Progresso semanal',
      ariaSummary: '{pct}% de progresso semanal em {count} metas ativas',
      goalSingular: 'meta',
      goalPlural: 'metas',
      setGoalsCta: 'Criar metas por pilar',
      needsAttention: 'Atenção',
      shareRecapBtn: 'Compartilhar semana',
    },
    firstWin: {
      kicker: 'Início rápido · Dias 1–3',
      title: 'Sua primeira vitória em 60 segundos',
      subtitle: 'Conclua 3 ações iniciais hoje para firmar seu ritmo e ganhar XP.',
      progressTemplate: '{done}/{total} concluídas',
      completedTitle: 'Ritmo inicial desbloqueado!',
      dismissAria: 'Ocultar início rápido',
      stepMealTitle: 'Registre hidratação ou sua primeira refeição',
      stepMealAction: 'Registrar refeição',
      stepFocusTitle: 'Conclua 1 hábito ou bloco de foco de 25m',
      stepFocusAction: 'Foco / Hábito',
      stepMoneyTitle: 'Registre 1 lançamento ou meta financeira',
      stepMoneyAction: 'Registrar finanças',
      stepHabitTitle: 'Marque um hábito diário principal',
      stepHabitAction: 'Abrir hábitos',
    },
    crossPillar: {
      title: 'Conexões entre pilares',
      subtitle: 'Padrões reais calculados nos últimos 45 dias entre seus pilares.',
      emptyTitle: 'Desbloqueando correlações pessoais',
      emptyDesc: 'Registre pelo menos 2 dias entre treinos, sono, gastos ou refeições para cruzar seus resultados.',
      spendLowerHeadline: 'Nos dias de treino você gasta {pct}% menos',
      spendHigherHeadline: 'Gastos sobem {pct}% nos dias de treino',
      spendSteadyHeadline: 'Gastos estáveis entre treino e descanso',
      spendDetail: 'Média diária: {train} no treino vs. {rest} no descanso.',
      sleepBetterHeadline: 'Dormir +7h gera +{diff} min de foco',
      sleepSteadyHeadline: 'Duração do sono vs. foco diário',
      sleepDetail: '{good} min médios com ≥7h de sono vs. {short} min abaixo de 7h.',
      proteinHeadline: 'Dias de treino vs. meta de proteína',
      proteinDetail: '{workout}g proteína em média no treino vs. {rest}g no descanso (meta {target}g).',
      habitsFocusHeadline: '2+ hábitos diários elevam seu foco',
      habitsFocusDetail: '{high} min de foco com ≥2 hábitos vs. {low} min nos demais dias.',
    },
    biometricNudge: {
      title: 'Acesso rápido com biometria',
      subtitle: 'Ative Face ID, Touch ID ou impressão digital neste aparelho para desbloquear em 1 toque.',
      enableBtn: 'Ativar biometria',
      enablingBtn: 'Ativando...',
      dismissBtn: 'Agora não',
      enabledSuccess: 'Bloqueio biométrico ativado',
      errorMsg: 'Não foi possível ativar a biometria neste navegador.',
    },
    reviewPrompt: {
      title: 'Curtindo seu ritmo no Kairós?',
      subtitle: 'Ótima conquista! Compartilhe com um amigo ou avalie o app.',
      rateStoreBtn: 'Avaliar app',
      shareBtn: 'Compartilhar Kairós',
      dismissBtn: 'Depois',
      copiedMsg: 'Link copiado',
    },
    customizer: {
      customizeBtn: 'Personalizar',
      doneBtn: 'Concluir',
      panelTitle: 'Personalizar Painel',
      panelSubtitle: 'Arraste os blocos ou use as setas para reordenar, trocar colunas ou ocultar',
      presetsLabel: 'Modelos',
      presetBalanced: 'Equilibrado',
      presetFocus: 'Foco Primeiro',
      presetMinimal: 'Minimalista',
      resetBtn: 'Restaurar',
      zoneTop: 'Largura total',
      zoneMain: 'Coluna principal',
      zoneSidebar: 'Coluna lateral',
      moveUpAria: 'Mover widget para cima',
      moveDownAria: 'Mover widget para baixo',
      dragHandleAria: 'Arrastar para reordenar',
      showAria: 'Mostrar widget',
      hideAria: 'Ocultar widget',
      visibleStatus: 'Visível',
      hiddenStatus: 'Oculto',
      saveError: 'Não foi possível salvar o layout do painel.',
      savedNotice: 'Layout do painel salvo',
      allHiddenTitle: 'Todos os widgets estão ocultos',
      allHiddenDesc: 'Abra Personalizar para reativar blocos ou restaurar o layout padrão.',
      widgets: {
        streak_header: { title: 'Sequência e XP', desc: 'Ofensiva diária, nível e estímulos' },
        today_summary: { title: 'Resumo de Hoje', desc: 'Calorias, treinos, gastos e foco' },
        daily_affirmation: { title: 'Afirmação Diária', desc: 'Âncora mental do dia' },
        daily_quests: { title: 'Missões Diárias', desc: 'Metas de hoje e baú de recompensa' },
        smart_checkin: { title: 'Check-In Inteligente', desc: 'Registro rápido em linguagem natural' },
        focus_execution: { title: 'Hábitos, Tarefas e Tendência', desc: 'Execução diária e gráfico de 30 dias' },
        streak_calendar: { title: 'Mapa de Atividade', desc: 'Calendário de consistência' },
        cross_pillar_insights: { title: 'Insights entre Pilares', desc: 'Correlações entre sono, finanças e hábitos' },
        weekly_progress: { title: 'Metas e Ritmo Semanal', desc: 'Progresso dos pilares e metas' },
        progress_share: { title: 'Resumo Visual Compartilhável', desc: 'Cartões animados para redes sociais' },
        friends_leaderboard: { title: 'Ranking de Amigos', desc: 'Classificação semanal e incentivos' },
      },
    },
  },
  gamification: {
    levelTitles: {
      l20: 'Lenda Kairos',
      l15: 'Grão-Mestre',
      l10: 'Imparável',
      l7: 'Em Chamas',
      l4: 'Consistente',
      l2: 'Em Evolução',
      l1: 'Iniciante',
    },
    dailyQuests: {
      ariaLabel: 'Missões Diárias',
      title: 'Missões do Dia',
      subtitleTemplate: 'Conclua as 3 missões para abrir o baú e ganhar +{xp} XP e um escudo.',
      chestClaimed: 'Baú aberto (+{xp} XP)',
      openChest: 'Abrir baú (+{xp} XP)',
      chestLocked: 'Baú ({pct}%)',
      chestOpenedTitle: 'Baú Diário Desbloqueado!',
      shieldAdded: '+1 Escudo de proteção adicionado',
      allQuestsDone: '3 de 3 missões concluídas hoje',
      openChestError: 'Não foi possível abrir o baú.',
      logCta: 'Registrar →',
      fuelTitle: 'Energia e hidratação',
      fuelSubtitle: 'Registre 2 ações hoje (refeições ou 500ml de água)',
      disciplineTitle: 'Disciplina diária',
      disciplineSubtitleOne: 'Conclua 1 hábito ou tarefa hoje',
      disciplineSubtitleMany: 'Conclua {n} hábitos ou tarefas hoje',
      momentumTitle: 'Impulso total',
      momentumSubtitle: 'Registre 1 treino, bloco de foco ou movimento financeiro',
    },
    levelUpTitle: 'Nível {level} Desbloqueado!',
    dismissBannerAria: 'Fechar notificação',
    shop: {
      openShopBtn: 'Loja do Kairo',
      spotlightLabel: 'Abrir loja do Kairo (visuais, chapéus e auras)',
      title: 'Loja do Kairo',
      subtitle: 'Use seus pontos conquistados sem reduzir seu XP total ou nível.',
      availablePointsLabel: 'Pontos disponíveis',
      totalXpNote: '{total} XP ganhos · {spent} gastos',
      closeAria: 'Fechar loja do Kairo',
      tabSkin: 'Visual',
      tabHat: 'Chapéus',
      tabAura: 'Auras',
      previewTitle: 'Prévia animada',
      tryReactionBtn: 'Animar',
      moodHappy: 'Feliz',
      moodFocus: 'Foco',
      moodFire: 'Sequência',
      moodExcited: 'Festa',
      moodSleepy: 'Descanso',
      unlockBtn: 'Desbloquear · {cost} pts',
      equipBtn: 'Equipar',
      equippedLabel: 'Equipado',
      ownedLabel: 'Adquirido',
      freeLabel: 'Padrão',
      needMorePts: 'Faltam {n} pts',
      unlockSuccess: '{name} desbloqueado!',
      equipSuccess: 'Visual atualizado',
      errorFallback: 'Não foi possível atualizar a loja. Tente novamente.',
      items: {
        classic_emerald: { name: 'Esmeralda Clássico', desc: 'Plumagem original Kairós em verde-jade.' },
        forest_fern: { name: 'Samambaia Viva', desc: 'Plumagem de floresta úmida com brotos lima.' },
        obsidian_gold: { name: 'Obsidiana Dourada', desc: 'Penas grafite noturno com detalhes em ouro.' },
        arctic_frost: { name: 'Geada Ártica', desc: 'Tons glaciais luminosos e asas safira.' },
        solar_amber: { name: 'Âmbar Solar', desc: 'Plumagem quente de amanhecer e brilho dourado.' },
        sakura_dawn: { name: 'Aurora Sakura', desc: 'Rosa suave inspirado na primavera.' },
        tropical_macaw: { name: 'Arara Tropical', desc: 'Turquesa vibrante da mata com asas douradas.' },
        celestial_indigo: { name: 'Índigo Celestial', desc: 'Azul cósmico profundo com reflexos violeta.' },
        hat_none: { name: 'Sem chapéu', desc: 'Crista natural do Kairo à mostra.' },
        sprout: { name: 'Broto Vivo', desc: 'Duas folhinhas frescas balançando na brisa.' },
        headband: { name: 'Faixa de Foco', desc: 'Faixa esportiva verde para sessões intensas.' },
        visor: { name: 'Visor Ciber', desc: 'Visor translúcido de alto contraste.' },
        beret: { name: 'Boina Acadêmica', desc: 'Corte clássico em ardósia com broche dourado.' },
        flower_crown: { name: 'Coroa Silvestre', desc: 'Guirlanda viva de flores e pétalas suaves.' },
        wizard: { name: 'Chapéu Arcano', desc: 'Chapéu estrelado para sequências lendárias.' },
        laurel: { name: 'Coroa de Louros', desc: 'Folhas douradas celebrando sua constância.' },
        royal_crown: { name: 'Coroa Real', desc: 'Ouro forjado com gema esmeralda central.' },
        aura_none: { name: 'Sem aura', desc: 'Visual limpo sem partículas orbitais.' },
        pulse_emerald: { name: 'Pulso Esmeralda', desc: 'Ondas suaves respirando ao redor do Kairo.' },
        firefly_glade: { name: 'Vaga-lumes da Mata', desc: 'Vaga-lumes dourados pulsando no bosque.' },
        orbit_sparks: { name: 'Faíscas Orbitais', desc: 'Centelhas douradas girando em órbita contínua.' },
        aurora_veil: { name: 'Véu Aurora', desc: 'Brilho polar bicromático em movimento fluido.' },
        petal_breeze: { name: 'Brisa de Pétalas', desc: 'Pétalas e folhas verdes girando com leveza.' },
        flame_halo: { name: 'Halo de Chamas', desc: 'Brasas ascendentes para dias imparáveis.' },
        cosmic_rings: { name: 'Anéis Cósmicos', desc: 'Órbita dupla estelar com giro inverso.' },
      },
    },
  },
  retention: {
    streakHeader: {
      more: 'mais',
      thanksCta: 'Vamos lá!',
      dayStreakSingular: 'dia seguido',
      dayStreakPlural: 'dias seguidos',
      bestLabel: 'Recorde:',
      shieldSingular: 'Escudo',
      shieldPlural: 'Escudos',
      autoProtection: 'Proteção ativa',
      usedOn: 'Usado em',
      streakLocked: 'Sequência garantida',
      todayProgressLeft: '{done}/3 hoje · falta {left}',
      nutrition: 'Nutrição',
      workout: 'Treino',
      tasks: 'Tarefas',
      freezeActiveTitle: 'Proteção de Sequência Ativa',
      freezeActiveDesc: 'Inclui 1 proteção semanal grátis + {extra}/{max} escudo(s) bônus dos Baús Diários. Um dia de descanso mantém sua sequência intacta.',
      expandShieldsPro: 'Expanda para 5 escudos e +25% XP com Kairos Pro',
      mascotAria: 'Interagir com o companheiro Kairo',
      mascotMoodHappy: 'Pronto para hoje',
      mascotMoodFire: 'Sequência em alta',
      mascotMoodShield: 'Protegido hoje',
      mascotMoodCrown: 'Ritmo máximo',
      mascotMoodFocus: 'Foco profundo',
      mascotMoodSleepy: 'Modo descanso',
      mascotMoodExcited: 'Conquista celebrada!',
      mascotTapCheer: 'Continue firme!',
    },
    heatmap: {
      title: 'Calendário de constância',
      daySingular: 'dia consecutivo',
      dayPlural: 'dias consecutivos',
      best: 'Recorde',
      goalDays: 'dias meta',
      today: 'Hoje',
      rangeAria: 'Período do calendário',
      weeks12: '12 sem',
      weeks20: '20 sem',
      gridAria: 'Mapa de calor de dias consecutivos de atividade',
      todayTag: '(Hoje)',
      nutrition: 'Nutrição',
      workout: 'Treino',
      tasks: 'Tarefas',
      habitSingular: 'hábito',
      habitPlural: 'hábitos',
      less: 'Menos',
      activeStreak: 'Sequência ativa',
      freeze: 'Escudo',
      statusFrozen: 'Protegido por Escudo',
      statusStreak: 'Sequência ativa · Dia {n} de {total}',
      statusQualified: 'Dia qualificado (2+ metas)',
      statusPartial: 'Atividade parcial',
      statusNone: 'Sem atividade registrada',
      weekdays: ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'],
    },
    shareCard: {
      ariaLabel: 'Cartão para compartilhar progresso',
      title: 'Resumo de Hoje',
      calories: 'Calorias',
      protein: 'Proteína',
      workout: 'Treino',
      pendingRest: 'Pendente / Descanso',
      tasks: 'Tarefas',
      doneSuffix: 'feitas',
      copied: 'Copiado',
      shared: 'Compartilhado',
      share: 'Compartilhar',
      shareCardBtn: 'Compartilhar Cartão',
      shareTitle: 'Meu progresso diário no Kairos Performance',
      shareText: 'Dia {streak} de sequência · {cal}/{calTarget} kcal · {prot}g proteína · Treino: {workout} · {tasks} tarefas feitas. Junte-se ao Kairos Performance: {url}',
      restWord: 'Descanso',
      formatCompact: 'Cartão',
      formatStory: 'Story 9:16',
      formatPost: 'Post 1:1',
      downloadPngBtn: 'Imagem PNG',
      storySaved: 'Imagem salva',
      storyHeadline: 'PROGRESSO DIÁRIO',
      storyInvitePrompt: 'Construa sua sequência em',
      modeWeekly: 'Semanal',
      modeDaily: 'Hoje',
      openStudioBtn: 'Estúdio visual',
      weeklyHeadline: 'RESUMO SEMANAL',
      weeklyTitle: 'Equilíbrio dos últimos 7 dias',
      activeDaysLabel: 'dias ativos',
      overallLabel: 'Geral',
      workoutsStat: 'Treinos',
      focusHoursStat: 'Foco',
      habitsTasksStat: 'Hábitos e tarefas',
      avgNutritionStat: 'Prot. média',
      weeklyShareText: 'Minha semana no Kairós: {activeDays}/7 dias ativos · {workouts} treinos · {focusHours}h de foco · {pct}% avanço nos pilares. Vem: {url}',
      sceneThemeLabel: 'Cenário natural',
      themes: {
        forest_sunrise: 'Bosque Aurora',
        alpine_meadow: 'Lago Alpino',
        sakura_twilight: 'Sakura Crepúsculo',
        aurora_ridge: 'Aurora Boreal',
      },
      downloadClipBtn: 'Clipe animado',
      renderingClip: 'Gerando vídeo… {pct}%',
      clipSaved: 'Vídeo animado salvo',
      clipUnsupported: 'Gravação indisponível aqui — baixamos a imagem PNG.',
      studioTitle: 'Estúdio de Progresso Semanal',
      studioSubtitle: 'Cenas animadas e imagens nítidas prontas para Stories, Reels e posts.',
      closeStudioAria: 'Fechar estúdio',
    },
    friends: {
      title: 'Ranking de Amigos',
      yourHandle: 'Seu usuário:',
      copied: 'Copiado',
      invite: 'Convidar',
      inputPlaceholder: '@usuário ou link de convite',
      add: 'Adicionar',
      addError: 'Não foi possível encontrar esse usuário.',
      you: 'Você',
      best: 'Recorde',
      hyped: 'Enviado!',
      hype: 'Incentivar',
      reportAria: 'Denunciar conteúdo / DMCA',
      reportContextPrefix: 'Perfil amigo:',
      removeAria: 'Remover amigo',
      emptyHint: 'Compartilhe seu link de convite para comparar sequências com amigos.',
      copyLink: 'Copiar link',
      hypeMessages: [
        'Mantenha sua sequência viva hoje!',
        'Duas metas hoje e você garante o dia!',
        'Respeito pela constância — continue!',
      ],
    },
  },
  quickAdd: {
    fabAria: 'Registro rápido',
    fabAriaPro: 'Registro rápido (Kairos Pro)',
    fabLabel: 'Registrar',
    fabLabelPro: 'Registro rápido · Pro',
    dialogAria: 'Registro rápido em 2 toques',
    back: 'Voltar',
    closeAria: 'Fechar',
    tabTitles: {
      menu: 'Registro rápido em 2 toques',
      nutrition: 'Calorias e Água',
      money: 'Gasto ou Receita',
      workout: 'Treino rápido',
      focus: 'Timer de Foco',
    },
    menu: {
      foodWater: 'Comida / Água',
      foodWaterSub: 'Kcal e +250 ml',
      moneyLog: 'Finanças',
      moneyLogSub: 'Registro rápido',
      workout: 'Treino',
      workoutSub: 'Sessão em 1 toque',
      focus25m: 'Foco 25m',
      startTimer: 'Iniciar timer',
      waterBtn: 'Água',
      scanBarcode: 'Ler código',
    },
    nutrition: {
      barcode: 'Código de barras',
      mealPlaceholder: 'Ex. Frango com arroz ou Iogurte',
      proteinPh: 'Prot (g)',
      breakfast: 'Café da manhã',
      lunch: 'Almoço',
      dinner: 'Jantar',
      snack: 'Lanche',
      saveMeal: 'Salvar refeição',
      openFull: 'Abrir diário completo de nutrição',
      validationError: 'Informe o nome e as calorias.',
      waterError: 'Não foi possível registrar a água.',
      waterToast: '+{ml} ml de água registrado',
      kcalToast: '{kcal} kcal registradas',
      mealError: 'Não foi possível salvar a refeição.',
    },
    money: {
      expenseBtn: 'Despesa (-)',
      incomeBtn: 'Receita (+)',
      notePlaceholder: 'Nota opcional (ex. Café, Uber)',
      saveTx: 'Salvar movimento',
      openFull: 'Abrir finanças completas',
      validationError: 'Informe um valor válido.',
      saveError: 'Não foi possível salvar o movimento.',
      savedToast: '{kind} de {amount} salvo',
      expenseWord: 'Gasto',
      incomeWord: 'Receita',
      expenseCategories: [
        { value: 'Food', label: 'Alimentação' },
        { value: 'Groceries', label: 'Mercado' },
        { value: 'Transport', label: 'Transporte' },
        { value: 'Health', label: 'Saúde' },
        { value: 'Shopping', label: 'Compras' },
        { value: 'Other', label: 'Outro' },
      ],
      incomeCategories: [
        { value: 'Salary', label: 'Salário' },
        { value: 'Freelance', label: 'Freelance' },
        { value: 'Business', label: 'Negócio' },
        { value: 'Other', label: 'Extra' },
      ],
    },
    workout: {
      presets: [
        { title: 'Treino de força', mins: 45 },
        { title: 'Cardio / Caminhada rápida', mins: 30 },
        { title: 'Mobilidade e core', mins: 15 },
      ],
      customPlaceholder: 'Outro treino (ex. Superiores)',
      durationAria: 'Duração em minutos',
      defaultTitle: 'Sessão diária',
      quickFallbackTitle: 'Treino rápido',
      logBtn: 'Registrar treino',
      openFull: 'Abrir treinos completos',
      completeLabel: 'Treino Concluído!',
      savedToast: 'Treino salvo',
      saveError: 'Não foi possível salvar o treino.',
    },
    focus: {
      pause: 'Pausar',
      start: 'Iniciar',
      resetAria: 'Reiniciar',
      deepFocusDefault: 'Foco profundo',
      deepWork: 'Trabalho profundo',
      study: 'Estudo',
      topicPlaceholder: 'Tema ou projeto (opcional)',
      saveBlock: 'Salvar bloco ({mins}m)',
      openFull: 'Abrir área mental e estudo',
      deepFocusDone: '{mins}m de Foco Profundo concluído!',
      savedToast: 'Sessão de {mins}m salva',
      saveError: 'Não foi possível salvar a sessão.',
    },
    undoBtn: 'Desfazer',
    undoneToast: 'Registro desfeito',
    repeatLabel: 'Repetir recente em 1 toque',
    repeatAgainBtn: 'Repetir',
    quickAmounts: 'Valores rápidos',
    water500Btn: '+500 ml',
    aiCoachShortcut: 'Usar Coach IA por texto (Pro)',
  },
  spotlight: {
    dialogAria: 'Busca rápida de ações e seções',
    placeholder: 'Ir para sono, refeição, código de barras, foco 25m...',
    emptyTitle: 'Sem resultados exatos',
    emptyDesc: 'Tente buscar "comida", "sono", "foco", "poupança" ou um hábito seu.',
    actionsGroup: 'Ações em 1 toque',
    sectionsGroup: 'Ir direto para',
    personalGroup: 'Seus hábitos e metas',
    closeAria: 'Fechar busca',
    escHint: 'Esc para fechar',
    habitTag: 'Hábito',
    goalTag: 'Meta',
    actions: {
      water250: 'Somar +250 ml de água',
      water500: 'Somar +500 ml de água',
      focus25: 'Iniciar timer de foco 25m',
      focusPause: 'Pausar timer de foco',
      quickMeal: 'Registrar refeição rápida',
      quickMoney: 'Registrar gasto ou receita',
      quickWorkout: 'Registrar treino rápido',
      scanBarcode: 'Ler código de barras',
      toggleTheme: 'Alternar tema claro / escuro',
      toggleSound: 'Ativar ou silenciar sons',
    },
    sections: {
      dashboard: 'Painel principal',
      nutrition: 'Nutrição e calorias',
      workouts: 'Treinos e rotinas',
      bodyHabits: 'Hábitos físicos e medidas',
      deepWork: 'Trabalho profundo e estudo',
      sleep: 'Registro de sono',
      journal: 'Diário e reflexão',
      reading: 'Leitura e livros',
      transactions: 'Movimentos e orçamentos',
      savings: 'Metas de poupança',
      simulator: 'Simulador de independência financeira',
      portfolio: 'Portfólio de investimentos',
      goals: 'Metas e marcos',
      reviews: 'Revisões semanal e mensal',
      settings: 'Ajustes, biometria e conta',
    },
  },
  pwa: {
    installAria: 'Instalar App Móvel',
    installBtn: 'Instalar App',
    installIphoneAria: 'Instalar no iPhone',
    iosTitle: 'Instalar no iPhone / iPad',
    iosStep1Before: 'Toque no ícone de',
    iosStep1Bold: 'Compartilhar',
    iosStep1After: 'na barra do Safari.',
    iosStep2Before: 'Role para baixo e escolha',
    iosStep2Bold: 'Adicionar à Tela de Início',
    iosStep2After: '.',
    iosStep3Before: 'Toque em',
    iosStep3Bold: 'Adicionar',
    iosStep3After: 'para abrir o Kairos Performance como um app nativo.',
    gotIt: 'Entendi',
    offlineNotice: 'Modo offline — Interface em cache ativa. Alterações precisam de conexão.',
  },
  insights: {
    nextMove: {
      highPriorityDueReason: 'Prioridade alta com data alvo {date}.',
      highPriorityActiveReason: 'Marcada como tarefa ativa de prioridade alta.',
      workoutTitle: 'Conclua o treino {next} de {target} esta semana',
      workoutReason: 'Você registrou {done} de {target} sessões planejadas desde {weekStart}. Nenhum treino hoje ainda.',
      studyTitle: 'Faça uma sessão de estudo focada de 45 min',
      studyReason: 'Você registrou {done}h da sua meta semanal de {target}h ({remaining}h restantes).',
      savingsTitle: 'Revise o aporte mensal de "{name}"',
      savingsReason: 'O ritmo atual ({pace}/mês) deixa uma lacuna de {gap}/mês para {targetDate}.',
      nextPendingReason: 'Próximo item pendente na sua fila pessoal de prioridades.',
      caughtUpTitle: 'Registre o progresso de hoje ou faça sua revisão semanal',
      caughtUpReason: 'Suas metas semanais estão em dia. Registrar sono, leitura ou finanças mantém as métricas precisas.',
    },
    adaptive: {
      savingsTitle: 'Defasagem de poupança em "{name}"',
      savingsEtaExplanation: 'Com {pace}/mês, a conclusão passa para {eta} em vez de {targetDate}.',
      savingsNoMonthlyExplanation: 'Sem aporte mensal definido para "{name}" (faltam {remaining}).',
      savingsSuggestion: 'Aumente o aporte em {gap}/mês ou revise categorias em Orçamentos.',
      freqTitle: 'Frequência de treino abaixo do plano ({done}/{target})',
      freqExplanation: 'Você concluiu {done} treino(s) esta semana contra sua meta de {target}.',
      freqSuggestion: 'Considere agendar duas sessões curtas de 30 min ou ajustar sua meta semanal.',
      sleepTitle: 'Média recente de sono de {avg}h vs meta de {target}h',
      sleepExplanation: 'As horas de sono registradas recentemente estão abaixo da sua meta.',
      sleepSuggestion: 'Priorize intensidade leve ou um dia de recuperação antes de aumentar o volume.',
      studyTitle: 'Lacuna de estudo ({done}h de {target}h)',
      studyExplanation: 'Restam {remaining} horas antes do fim da semana.',
      studySuggestion: 'Redistribua as horas restantes em blocos matinais de 45–60 min.',
    },
  },
};

const fr: CoreTranslations = {
  app: {
    loading: 'Chargement...',
    openingWorkspace: 'Ouverture de votre espace...',
    loadErrorTitle: 'Impossible de charger l’espace',
    retry: 'Réessayer',
    signOut: 'Déconnexion',
    viewTitles: {
      dashboard: 'Tableau de bord',
      economic: 'Finances',
      physical: 'Physique',
      mental: 'Mental',
      goals: 'Objectifs',
      reviews: 'Bilans',
      analytics: 'Tendances',
      settings: 'Paramètres',
    },
  },
  shell: {
    closeNavAria: 'Fermer la navigation',
    openMenuAria: 'Ouvrir le menu',
    mobileNavAria: 'Navigation mobile',
    levelPrefix: 'Niv.',
    proTrial: 'Pro Essai',
    proLabel: 'Pro',
    freeTier: 'Gratuit',
    muteSounds: 'Couper les sons',
    enableSounds: 'Activer les sons',
    soundOn: 'Son activé',
    muted: 'Muet',
    searchAria: 'Recherche rapide',
    searchShort: 'Chercher',
  },
  dashboard: {
    greetingPrefix: 'Bonjour,',
    upNext: 'À suivre',
    todaySummaryAria: 'Résumé du jour',
    dismissErrorAria: 'Fermer l’erreur',
    calories: 'Calories',
    kcalLeft: 'kcal restantes',
    meal: 'Repas',
    addWaterAria: 'Ajouter 250 ml d’eau',
    scanBarcodeAria: 'Scanner un code-barres',
    waterGoalHit: 'Objectif 2,5 L d’eau atteint !',
    waterLogError: 'Échec de l’ajout d’eau.',
    workouts: 'Séances',
    wkShort: 'sem',
    loggedTodaySuffix: 'fait aujourd’hui',
    noSessionToday: 'Aucune séance aujourd’hui',
    logWorkout: 'Ajouter séance',
    moneyToday: 'Budget du jour',
    savedRate: 'Épargne',
    netWorthLabel: 'Patrimoine',
    expenseCash: 'Dépense / Revenu',
    focus: 'Focus',
    minToday: 'min auj.',
    thisWk: 'cette sem.',
    sleep: 'sommeil',
    pause: 'Pause',
    focus25m: '25m Focus',
    focusOptionsAria: 'Ouvrir les options du minuteur',
    save: 'Enregistrer',
    tasksTab: 'Tâches',
    trend30dTab: 'Tendance 30j',
    taskPlaceholder: 'Ajouter une tâche prioritaire pour aujourd’hui...',
    addBtn: 'Ajouter',
    taskAddError: 'Impossible d’ajouter la tâche.',
    taskUpdateError: 'Impossible de mettre à jour la tâche.',
    allTasksCompleted: 'Toutes les tâches terminées !',
    emptyTasks: 'Aucune tâche sur votre liste.',
    last30Days: '30 derniers jours',
    completedCountSuffix: 'terminés',
    emptyTrendTitle: 'Aucune habitude cochée sur 30 jours',
    emptyTrendDesc: 'Cochez vos habitudes quotidiennes pour voir votre tendance.',
    affirmation: {
      ariaLabel: 'Affirmation du jour',
      badge: 'Mental · Affirmation du jour',
      loadError: 'Impossible de rafraîchir l’affirmation. Ouvrez Mental pour l’écrire.',
      emptyHint: 'Définissez votre affirmation du jour pour garder le cap sur vos priorités.',
      editBtn: 'Modifier dans Mental',
      writeBtn: 'Écrire dans Mental',
    },
    microHabits: {
      title: 'Micro-habitudes quotidiennes',
      today: 'aujourd’hui',
      streak: 'série',
      add: 'Ajouter',
      placeholder: 'ex. 10m de marche ou lire 10 pages',
      pillarAria: 'Pilier de l’habitude',
      save: 'Enregistrer',
      emptyHint: 'Ajoutez des micro-habitudes physiques ou mentales à valider en un geste.',
      loadStarters: 'Charger des micro-habitudes suggérées',
      toggleError: 'Impossible de mettre à jour l’habitude.',
      createError: 'Impossible de créer la micro-habitude.',
      startersError: 'Impossible d’ajouter les modèles.',
    },
    smartCheckIn: {
      title: 'Bilan Rapide & Coach IA',
      subtitle: 'Saisissez repas, dépenses, revenus, séances ou tâches en langage naturel pour tout enregistrer.',
      proLabel: 'Kairos Pro',
      placeholderPro: 'ex. Mangé 2 œufs, dépensé 14 € au déjeuner, 40m de muscu, finir le rapport',
      placeholderLocked: 'Fonction Kairos Pro · Débloquez le Coach IA',
      analyzing: 'Analyse...',
      logAnalyze: 'Enregistrer & Analyser',
      unlockAiCoach: 'Débloquer Coach IA',
      errorFallback: 'Impossible de traiter la saisie intelligente.',
      readiness: 'Disponibilité',
      loggedMeals: 'Repas enregistrés',
      loggedMoney: 'Mouvements enregistrés',
      loggedWorkouts: 'Séances enregistrées',
      loggedTasks: 'Tâches mises à jour',
      statusCompleted: 'Terminée',
      statusPending: 'En attente',
      copied: 'Copié',
      copyWin: 'Copier le résumé',
    },
    weeklyProgress: {
      title: 'Progrès hebdomadaire',
      ariaSummary: '{pct}% d’avancement hebdomadaire sur {count} objectifs actifs',
      goalSingular: 'objectif',
      goalPlural: 'objectifs',
      setGoalsCta: 'Définir des objectifs',
      needsAttention: 'À surveiller',
      shareRecapBtn: 'Partager bilan',
    },
    firstWin: {
      kicker: 'Démarrage rapide · Jours 1–3',
      title: 'Votre première victoire en 60 secondes',
      subtitle: 'Validez 3 actions rapides aujourd’hui pour lancer votre régularité et gagner des XP.',
      progressTemplate: '{done}/{total} validées',
      completedTitle: 'Élan de départ débloqué !',
      dismissAria: 'Masquer le démarrage rapide',
      stepMealTitle: 'Enregistrez votre hydratation ou 1er repas',
      stepMealAction: 'Ajouter repas',
      stepFocusTitle: 'Validez 1 habitude ou session focus de 25m',
      stepFocusAction: 'Focus / Habitude',
      stepMoneyTitle: 'Notez 1 dépense ou objectif d’épargne',
      stepMoneyAction: 'Budget',
      stepHabitTitle: 'Cochez une habitude clé du jour',
      stepHabitAction: 'Habitudes',
    },
    crossPillar: {
      title: 'Connexions entre piliers',
      subtitle: 'Tendances réelles calculées sur vos 45 derniers jours.',
      emptyTitle: 'Corrélations personnelles en préparation',
      emptyDesc: 'Enregistrez au moins 2 jours de sport, sommeil, dépenses ou repas pour croiser vos piliers.',
      spendLowerHeadline: 'Vous dépensez {pct}% de moins les jours de sport',
      spendHigherHeadline: 'Les dépenses augmentent de {pct}% les jours de sport',
      spendSteadyHeadline: 'Dépenses stables entre jours de sport et repos',
      spendDetail: 'Moyenne par jour : {train} avec séance vs. {rest} au repos.',
      sleepBetterHeadline: 'Dormir +7h ajoute +{diff} min de focus',
      sleepSteadyHeadline: 'Sommeil vs. temps de focus quotidien',
      sleepDetail: '{good} min moy. après ≥7h de sommeil vs. {short} min sous 7h.',
      proteinHeadline: 'Jours d’entraînement vs. protéines',
      proteinDetail: '{workout}g protéines/j avec sport vs. {rest}g au repos (objectif {target}g).',
      habitsFocusHeadline: '2+ habitudes boostent votre concentration',
      habitsFocusDetail: '{high} min de focus avec ≥2 habitudes vs. {low} min les autres jours.',
    },
    biometricNudge: {
      title: 'Déverrouillage biométrique rapide',
      subtitle: 'Activez Face ID, Touch ID ou l’empreinte sur cet appareil pour un accès en 1 geste.',
      enableBtn: 'Activer la biométrie',
      enablingBtn: 'Activation...',
      dismissBtn: 'Plus tard',
      enabledSuccess: 'Verrou biométrique activé',
      errorMsg: 'Impossible d’activer la biométrie sur ce navigateur.',
    },
    reviewPrompt: {
      title: 'Votre élan sur Kairós vous plaît ?',
      subtitle: 'Belle étape franchie ! Partagez Kairós ou notez l’application.',
      rateStoreBtn: 'Noter l’app',
      shareBtn: 'Partager Kairós',
      dismissBtn: 'Plus tard',
      copiedMsg: 'Lien copié',
    },
    customizer: {
      customizeBtn: 'Personnaliser',
      doneBtn: 'Terminer',
      panelTitle: 'Personnaliser le Tableau de bord',
      panelSubtitle: 'Glissez les blocs ou utilisez les flèches pour réorganiser, changer de colonne ou masquer',
      presetsLabel: 'Dispositions',
      presetBalanced: 'Équilibré',
      presetFocus: 'Focus d’abord',
      presetMinimal: 'Minimaliste',
      resetBtn: 'Réinitialiser',
      zoneTop: 'Pleine largeur',
      zoneMain: 'Colonne principale',
      zoneSidebar: 'Colonne latérale',
      moveUpAria: 'Monter le widget',
      moveDownAria: 'Descendre le widget',
      dragHandleAria: 'Glisser pour réorganiser',
      showAria: 'Afficher le widget',
      hideAria: 'Masquer le widget',
      visibleStatus: 'Visible',
      hiddenStatus: 'Masqué',
      saveError: 'Impossible d’enregistrer la disposition.',
      savedNotice: 'Disposition enregistrée',
      allHiddenTitle: 'Tous les widgets sont masqués',
      allHiddenDesc: 'Ouvrez Personnaliser pour réafficher des blocs ou restaurer la vue par défaut.',
      widgets: {
        streak_header: { title: 'Série & XP', desc: 'Série quotidienne, niveau et encouragements' },
        today_summary: { title: 'Aperçu du Jour', desc: 'Calories, séances, dépenses et minuteur' },
        daily_affirmation: { title: 'Affirmation du Jour', desc: 'Ancrage mental quotidien' },
        daily_quests: { title: 'Quêtes du Jour', desc: 'Objectifs quotidiens et coffre' },
        smart_checkin: { title: 'Check-In Intelligent', desc: 'Saisie rapide en langage naturel' },
        focus_execution: { title: 'Habitudes, Tâches & Tendance', desc: 'Exécution quotidienne et suivi 30 jours' },
        streak_calendar: { title: 'Carte d’Activité', desc: 'Calendrier de régularité' },
        cross_pillar_insights: { title: 'Analyses Croisées', desc: 'Corrélations sommeil, finances et habitudes' },
        weekly_progress: { title: 'Objectifs & Rythme Hebdo', desc: 'Progression par pilier' },
        progress_share: { title: 'Partage Visuel Hebdo', desc: 'Cartes animées à partager' },
        friends_leaderboard: { title: 'Classement Amis', desc: 'Classement hebdomadaire' },
      },
    },
  },
  gamification: {
    levelTitles: {
      l20: 'Légende Kairos',
      l15: 'Grand Maître',
      l10: 'Inarrêtable',
      l7: 'En Feu',
      l4: 'Régulier',
      l2: 'En Progression',
      l1: 'Débutant',
    },
    dailyQuests: {
      ariaLabel: 'Quêtes du jour',
      title: 'Quêtes du Jour',
      subtitleTemplate: 'Terminez les 3 quêtes pour ouvrir le coffre : +{xp} XP et un bouclier.',
      chestClaimed: 'Coffre ouvert (+{xp} XP)',
      openChest: 'Ouvrir le coffre (+{xp} XP)',
      chestLocked: 'Coffre ({pct}%)',
      chestOpenedTitle: 'Coffre Quotidien Ouvert !',
      shieldAdded: '+1 Bouclier de série ajouté',
      allQuestsDone: '3 quêtes sur 3 terminées aujourd’hui',
      openChestError: 'Impossible d’ouvrir le coffre.',
      logCta: 'Ajouter →',
      fuelTitle: 'Énergie & Hydratation',
      fuelSubtitle: 'Enregistrez 2 actions aujourd’hui (repas ou 500 ml d’eau)',
      disciplineTitle: 'Discipline quotidienne',
      disciplineSubtitleOne: 'Complétez 1 habitude ou tâche aujourd’hui',
      disciplineSubtitleMany: 'Complétez {n} habitudes ou tâches aujourd’hui',
      momentumTitle: 'Élan global',
      momentumSubtitle: 'Enregistrez 1 séance, bloc focus ou mouvement financier',
    },
    levelUpTitle: 'Niveau {level} Débloqué !',
    dismissBannerAria: 'Fermer la notification',
    shop: {
      openShopBtn: 'Atelier Kairo',
      spotlightLabel: 'Ouvrir l’atelier Kairo (apparences, chapeaux et auras)',
      title: 'Atelier de Kairo',
      subtitle: 'Dépensez vos points gagnés sans réduire votre XP cumulé ni votre niveau.',
      availablePointsLabel: 'Points disponibles',
      totalXpNote: '{total} XP gagnés · {spent} dépensés',
      closeAria: 'Fermer l’atelier Kairo',
      tabSkin: 'Apparence',
      tabHat: 'Chapeaux',
      tabAura: 'Auras',
      previewTitle: 'Aperçu animé',
      tryReactionBtn: 'Animer',
      moodHappy: 'Joyeux',
      moodFocus: 'Focus',
      moodFire: 'Série',
      moodExcited: 'Fête',
      moodSleepy: 'Repos',
      unlockBtn: 'Débloquer · {cost} pts',
      equipBtn: 'Équiper',
      equippedLabel: 'Équipé',
      ownedLabel: 'Acquis',
      freeLabel: 'Base',
      needMorePts: '{n} pts manquants',
      unlockSuccess: '{name} débloqué !',
      equipSuccess: 'Style mis à jour',
      errorFallback: 'Impossible de mettre à jour l’atelier. Réessayez.',
      items: {
        classic_emerald: { name: 'Émeraude Classique', desc: 'Plumage jade original de Kairós.' },
        forest_fern: { name: 'Fougère Vivante', desc: 'Plumage sylvestre mousse et jeunes pousses.' },
        obsidian_gold: { name: 'Obsidienne Dorée', desc: 'Plumes ardoise nuit rehaussées d’or.' },
        arctic_frost: { name: 'Givre Arctique', desc: 'Nuances glaciaires et ailes saphir.' },
        solar_amber: { name: 'Ambre Solaire', desc: 'Plumage cuivré lumineux aux reflets or.' },
        sakura_dawn: { name: 'Aube Sakura', desc: 'Rose floral doux pour un élan serein.' },
        tropical_macaw: { name: 'Canopée Tropicale', desc: 'Turquoise vibrant de jungle aux reflets d’or.' },
        celestial_indigo: { name: 'Indigo Céleste', desc: 'Indigo nocturne aux éclats violets.' },
        hat_none: { name: 'Sans chapeau', desc: 'Crête naturelle de Kairo sans accessoire.' },
        sprout: { name: 'Jeune Pousse', desc: 'Deux petites feuilles vibrant doucement au vent.' },
        headband: { name: 'Bandeau Focus', desc: 'Bandeau sportif émeraude pour travailler.' },
        visor: { name: 'Visière Cyber', desc: 'Visière translucide bleu cobalt haute netteté.' },
        beret: { name: 'Béret d’Étude', desc: 'Béret ardoise orné d’un insigne doré.' },
        flower_crown: { name: 'Couronne Champêtre', desc: 'Couronne fleurie aux pétales dansants.' },
        wizard: { name: 'Chapeau Arcanique', desc: 'Chapeau étoilé pour les longues séries.' },
        laurel: { name: 'Couronne de Laurier', desc: 'Feuilles dorées célébrant votre régularité.' },
        royal_crown: { name: 'Couronne Royale', desc: 'Or forgé serti d’une gemme émeraude.' },
        aura_none: { name: 'Sans aura', desc: 'Silhouette épurée sans particules orbitales.' },
        pulse_emerald: { name: 'Onde Émeraude', desc: 'Vagues d’énergie douces autour de Kairo.' },
        firefly_glade: { name: 'Clairière aux Lucioles', desc: 'Lucioles dorées scintillant dans la nature.' },
        orbit_sparks: { name: 'Étincelles Orbitales', desc: 'Quatre éclats dorés en orbite fluide.' },
        aurora_veil: { name: 'Voile d’Aurore', desc: 'Lueur polaire bicolore en mouvement.' },
        petal_breeze: { name: 'Brise de Pétales', desc: 'Pétales et feuilles légères en tourbillon.' },
        flame_halo: { name: 'Halo de Flammes', desc: 'Braises montantes pour les jours intenses.' },
        cosmic_rings: { name: 'Anneaux Cosmiques', desc: 'Doubles anneaux stellaires contrarotatifs.' },
      },
    },
  },
  retention: {
    streakHeader: {
      more: 'de plus',
      thanksCta: 'C’est parti !',
      dayStreakSingular: 'jour de série',
      dayStreakPlural: 'jours de série',
      bestLabel: 'Record :',
      shieldSingular: 'Bouclier',
      shieldPlural: 'Boucliers',
      autoProtection: 'Protection active',
      usedOn: 'Utilisé le',
      streakLocked: 'Série validée',
      todayProgressLeft: '{done}/3 auj. · {left} restant',
      nutrition: 'Nutrition',
      workout: 'Sport',
      tasks: 'Tâches',
      freezeActiveTitle: 'Protection de Série Active',
      freezeActiveDesc: 'Inclut 1 bouclier hebdo gratuit + {extra}/{max} bouclier(s) bonus des Coffres. Un jour de repos préserve votre série.',
      expandShieldsPro: 'Passez à 5 boucliers et +25% XP avec Kairos Pro',
      mascotAria: 'Interagir avec le compagnon Kairo',
      mascotMoodHappy: 'Prêt pour aujourd’hui',
      mascotMoodFire: 'Série en feu',
      mascotMoodShield: 'Protégé aujourd’hui',
      mascotMoodCrown: 'Élan maximal',
      mascotMoodFocus: 'Concentration intense',
      mascotMoodSleepy: 'Mode repos',
      mascotMoodExcited: 'Victoire célébrée !',
      mascotTapCheer: 'Continue sur ta lancée !',
    },
    heatmap: {
      title: 'Calendrier de régularité',
      daySingular: 'jour consécutif',
      dayPlural: 'jours consécutifs',
      best: 'Record',
      goalDays: 'jours validés',
      today: 'Aujourd’hui',
      rangeAria: 'Plage du calendrier',
      weeks12: '12 sem',
      weeks20: '20 sem',
      gridAria: 'Carte thermique des jours consécutifs',
      todayTag: '(Aujourd’hui)',
      nutrition: 'Nutrition',
      workout: 'Sport',
      tasks: 'Tâches',
      habitSingular: 'habitude',
      habitPlural: 'habitudes',
      less: 'Moins',
      activeStreak: 'Série active',
      freeze: 'Bouclier',
      statusFrozen: 'Protégé par un bouclier',
      statusStreak: 'Série active · Jour {n} sur {total}',
      statusQualified: 'Journée validée (2+ objectifs)',
      statusPartial: 'Activité partielle',
      statusNone: 'Aucune activité enregistrée',
      weekdays: ['L', 'M', 'M', 'J', 'V', 'S', 'D'],
    },
    shareCard: {
      ariaLabel: 'Carte de partage',
      title: 'Bilan du Jour',
      calories: 'Calories',
      protein: 'Protéines',
      workout: 'Séance',
      pendingRest: 'En attente / Repos',
      tasks: 'Tâches',
      doneSuffix: 'faites',
      copied: 'Copié',
      shared: 'Partagé',
      share: 'Partager',
      shareCardBtn: 'Partager la carte',
      shareTitle: 'Mon progrès quotidien Kairos Performance',
      shareText: 'Jour {streak} de série · {cal}/{calTarget} kcal · {prot}g protéines · Séance : {workout} · {tasks} tâches faites. Rejoins-moi sur Kairos Performance : {url}',
      restWord: 'Repos',
      formatCompact: 'Carte',
      formatStory: 'Story 9:16',
      formatPost: 'Post 1:1',
      downloadPngBtn: 'Image PNG',
      storySaved: 'Image enregistrée',
      storyHeadline: 'PROGRÈS DU JOUR',
      storyInvitePrompt: 'Construis ta série sur',
      modeWeekly: 'Hebdo',
      modeDaily: 'Aujourd’hui',
      openStudioBtn: 'Studio visuel',
      weeklyHeadline: 'BILAN HEBDO',
      weeklyTitle: 'Équilibre sur 7 jours',
      activeDaysLabel: 'jours actifs',
      overallLabel: 'Global',
      workoutsStat: 'Séances',
      focusHoursStat: 'Focus',
      habitsTasksStat: 'Habitudes & Tâches',
      avgNutritionStat: 'Prot. moy.',
      weeklyShareText: 'Mon bilan 7j sur Kairós : {activeDays}/7 jours actifs · {workouts} séances · {focusHours}h focus · {pct}% progression. Rejoins-moi : {url}',
      sceneThemeLabel: 'Décor naturel',
      themes: {
        forest_sunrise: 'Forêt Aube',
        alpine_meadow: 'Lac Alpin',
        sakura_twilight: 'Sakura Soir',
        aurora_ridge: 'Aurore Polaire',
      },
      downloadClipBtn: 'Clip animé',
      renderingClip: 'Création… {pct}%',
      clipSaved: 'Clip animé enregistré',
      clipUnsupported: 'Vidéo indisponible ici — image PNG téléchargée à la place.',
      studioTitle: 'Studio Bilan Hebdomadaire',
      studioSubtitle: 'Scènes animées et visuels haute netteté pour Stories, Reels et publications.',
      closeStudioAria: 'Fermer le studio',
    },
    friends: {
      title: 'Classement des Amis',
      yourHandle: 'Votre pseudo :',
      copied: 'Copié',
      invite: 'Inviter',
      inputPlaceholder: '@pseudo ou lien d’invitation',
      add: 'Ajouter',
      addError: 'Impossible d’ajouter cet utilisateur.',
      you: 'Vous',
      best: 'Record',
      hyped: 'Envoyé !',
      hype: 'Encourager',
      reportAria: 'Signaler un contenu / DMCA',
      reportContextPrefix: 'Profil ami :',
      removeAria: 'Retirer l’ami',
      emptyHint: 'Partagez votre lien d’invitation pour comparer vos séries.',
      copyLink: 'Copier le lien',
      hypeMessages: [
        'Garde ta série vivante aujourd’hui !',
        'Deux victoires aujourd’hui et la journée est validée !',
        'Bravo pour la régularité — continue !',
      ],
    },
  },
  quickAdd: {
    fabAria: 'Ajout rapide',
    fabAriaPro: 'Ajout rapide (Kairos Pro)',
    fabLabel: 'Ajout rapide',
    fabLabelPro: 'Ajout rapide · Pro',
    dialogAria: 'Ajout rapide en 2 gestes',
    back: 'Retour',
    closeAria: 'Fermer',
    tabTitles: {
      menu: 'Ajout rapide en 2 gestes',
      nutrition: 'Calories & Eau',
      money: 'Dépense ou Revenu',
      workout: 'Séance rapide',
      focus: 'Minuteur Focus',
    },
    menu: {
      foodWater: 'Repas / Eau',
      foodWaterSub: 'Kcal & +250 ml',
      moneyLog: 'Finances',
      moneyLogSub: 'Saisie rapide',
      workout: 'Séance',
      workoutSub: 'En 1 geste',
      focus25m: 'Focus 25m',
      startTimer: 'Lancer le chrono',
      waterBtn: 'Eau',
      scanBarcode: 'Code-barres',
    },
    nutrition: {
      barcode: 'Code-barres',
      mealPlaceholder: 'ex. Poulet riz ou Yaourt',
      proteinPh: 'Prot (g)',
      breakfast: 'Petit-déj',
      lunch: 'Déjeuner',
      dinner: 'Dîner',
      snack: 'Collation',
      saveMeal: 'Enregistrer repas',
      openFull: 'Ouvrir le suivi nutritionnel complet',
      validationError: 'Entrez le nom et les calories.',
      waterError: 'Échec de l’ajout d’eau.',
      waterToast: '+{ml} ml d’eau enregistré',
      kcalToast: '{kcal} kcal enregistrées',
      mealError: 'Impossible d’enregistrer le repas.',
    },
    money: {
      expenseBtn: 'Dépense (-)',
      incomeBtn: 'Revenu (+)',
      notePlaceholder: 'Note optionnelle (ex. Café, Uber)',
      saveTx: 'Enregistrer',
      openFull: 'Ouvrir la vue finances complète',
      validationError: 'Entrez un montant valide.',
      saveError: 'Impossible d’enregistrer la transaction.',
      savedToast: '{kind} de {amount} enregistré',
      expenseWord: 'Dépense',
      incomeWord: 'Revenu',
      expenseCategories: [
        { value: 'Food', label: 'Repas' },
        { value: 'Groceries', label: 'Courses' },
        { value: 'Transport', label: 'Transport' },
        { value: 'Health', label: 'Santé' },
        { value: 'Shopping', label: 'Achats' },
        { value: 'Other', label: 'Autre' },
      ],
      incomeCategories: [
        { value: 'Salary', label: 'Salaire' },
        { value: 'Freelance', label: 'Freelance' },
        { value: 'Business', label: 'Entreprise' },
        { value: 'Other', label: 'Prime' },
      ],
    },
    workout: {
      presets: [
        { title: 'Musculation', mins: 45 },
        { title: 'Cardio / Marche rapide', mins: 30 },
        { title: 'Mobilité & Gainage', mins: 15 },
      ],
      customPlaceholder: 'Autre séance (ex. Haut du corps)',
      durationAria: 'Durée en minutes',
      defaultTitle: 'Séance du jour',
      quickFallbackTitle: 'Séance rapide',
      logBtn: 'Enregistrer séance',
      openFull: 'Ouvrir le suivi sportif complet',
      completeLabel: 'Séance Terminée !',
      savedToast: 'Séance enregistrée',
      saveError: 'Impossible d’enregistrer la séance.',
    },
    focus: {
      pause: 'Pause',
      start: 'Démarrer',
      resetAria: 'Réinitialiser',
      deepFocusDefault: 'Focus profond',
      deepWork: 'Travail profond',
      study: 'Étude',
      topicPlaceholder: 'Sujet ou projet (optionnel)',
      saveBlock: 'Enregistrer bloc ({mins}m)',
      openFull: 'Ouvrir l’espace mental',
      deepFocusDone: '{mins}m de Focus Profond terminé !',
      savedToast: 'Session de {mins}m enregistrée',
      saveError: 'Impossible d’enregistrer la session.',
    },
    undoBtn: 'Annuler',
    undoneToast: 'Saisie annulée',
    repeatLabel: 'Répéter en 1 geste',
    repeatAgainBtn: 'Répéter',
    quickAmounts: 'Montants rapides',
    water500Btn: '+500 ml',
    aiCoachShortcut: 'Utiliser Coach IA par texte (Pro)',
  },
  spotlight: {
    dialogAria: 'Recherche rapide d’actions et sections',
    placeholder: 'Aller au sommeil, repas, code-barres, focus 25m...',
    emptyTitle: 'Aucun résultat',
    emptyDesc: 'Essayez « repas », « sommeil », « focus », « épargne » ou une habitude.',
    actionsGroup: 'Actions en 1 geste',
    sectionsGroup: 'Aller directement à',
    personalGroup: 'Vos habitudes & objectifs',
    closeAria: 'Fermer la recherche',
    escHint: 'Échap pour fermer',
    habitTag: 'Habitude',
    goalTag: 'Objectif',
    actions: {
      water250: 'Ajouter +250 ml d’eau',
      water500: 'Ajouter +500 ml d’eau',
      focus25: 'Lancer minuteur focus 25m',
      focusPause: 'Mettre le focus en pause',
      quickMeal: 'Saisir un repas rapide',
      quickMoney: 'Saisir dépense ou revenu',
      quickWorkout: 'Saisir séance rapide',
      scanBarcode: 'Scanner un code-barres',
      toggleTheme: 'Basculer thème clair / sombre',
      toggleSound: 'Activer ou couper les sons',
    },
    sections: {
      dashboard: 'Vue générale',
      nutrition: 'Nutrition & calories',
      workouts: 'Séances & routines',
      bodyHabits: 'Habitudes & mesures',
      deepWork: 'Travail profond & étude',
      sleep: 'Suivi du sommeil',
      journal: 'Journal quotidien',
      reading: 'Lecture & livres',
      transactions: 'Transactions & budgets',
      savings: 'Objectifs d’épargne',
      simulator: 'Simulateur IF',
      portfolio: 'Portefeuille',
      goals: 'Objectifs & jalons',
      reviews: 'Bilans hebdo & mensuel',
      settings: 'Paramètres & biométrie',
    },
  },
  pwa: {
    installAria: 'Installer l’app mobile',
    installBtn: 'Installer l’app',
    installIphoneAria: 'Installer sur iPhone',
    iosTitle: 'Installer sur iPhone / iPad',
    iosStep1Before: 'Appuyez sur l’icône',
    iosStep1Bold: 'Partager',
    iosStep1After: 'dans Safari.',
    iosStep2Before: 'Faites défiler et choisissez',
    iosStep2Bold: 'Sur l’écran d’accueil',
    iosStep2After: '.',
    iosStep3Before: 'Appuyez sur',
    iosStep3Bold: 'Ajouter',
    iosStep3After: 'pour utiliser Kairos Performance en plein écran.',
    gotIt: 'Compris',
    offlineNotice: 'Mode hors ligne — Interface en cache active. Connexion requise pour synchroniser.',
  },
  insights: {
    nextMove: {
      highPriorityDueReason: 'Priorité haute avec échéance au {date}.',
      highPriorityActiveReason: 'Marquée comme tâche prioritaire active.',
      workoutTitle: 'Complétez la séance {next} sur {target} cette semaine',
      workoutReason: 'Vous avez enregistré {done} sur {target} séances depuis {weekStart}. Aucune séance aujourd’hui.',
      studyTitle: 'Lancez une session d’étude de 45 min',
      studyReason: '{done}h enregistrées sur votre objectif hebdo de {target}h ({remaining}h restantes).',
      savingsTitle: 'Vérifiez l’apport mensuel pour "{name}"',
      savingsReason: 'Le rythme actuel ({pace}/mois) laisse un écart de {gap}/mois avant {targetDate}.',
      nextPendingReason: 'Prochaine tâche dans votre file de priorités.',
      caughtUpTitle: 'Enregistrez vos progrès du jour ou faites le bilan',
      caughtUpReason: 'Vos objectifs hebdomadaires sont à jour. Saisir sommeil, lecture ou finances garde vos stats exactes.',
    },
    adaptive: {
      savingsTitle: 'Écart d’épargne sur "{name}"',
      savingsEtaExplanation: 'À {pace}/mois, l’objectif glisse au {eta} au lieu du {targetDate}.',
      savingsNoMonthlyExplanation: 'Aucun apport mensuel défini pour "{name}" ({remaining} restant).',
      savingsSuggestion: 'Augmentez l’apport de {gap}/mois ou ajustez vos budgets.',
      freqTitle: 'Fréquence d’entraînement en retard ({done}/{target})',
      freqExplanation: 'Vous avez fait {done} séance(s) cette semaine contre {target} prévues.',
      freqSuggestion: 'Planifiez deux séances courtes de 30 min ou ajustez votre objectif.',
      sleepTitle: 'Sommeil récent moyen de {avg}h (objectif {target}h)',
      sleepExplanation: 'La durée de sommeil récente est inférieure à votre objectif.',
      sleepSuggestion: 'Privilégiez une intensité modérée ou un jour de récupération.',
      studyTitle: 'Écart de temps d’étude ({done}h sur {target}h)',
      studyExplanation: 'Il vous reste {remaining} heures avant la fin de semaine.',
      studySuggestion: 'Répartissez les heures restantes en blocs matinaux de 45–60 min.',
    },
  },
};

const de: CoreTranslations = {
  app: {
    loading: 'Wird geladen...',
    openingWorkspace: 'Arbeitsbereich wird geöffnet...',
    loadErrorTitle: 'Arbeitsbereich konnte nicht geladen werden',
    retry: 'Erneut versuchen',
    signOut: 'Abmelden',
    viewTitles: {
      dashboard: 'Übersicht',
      economic: 'Finanzen',
      physical: 'Körper',
      mental: 'Mental',
      goals: 'Ziele',
      reviews: 'Rückblicke',
      analytics: 'Trends',
      settings: 'Einstellungen',
    },
  },
  shell: {
    closeNavAria: 'Navigation schließen',
    openMenuAria: 'Menü öffnen',
    mobileNavAria: 'Mobile Navigation',
    levelPrefix: 'Lv.',
    proTrial: 'Pro Test',
    proLabel: 'Pro',
    freeTier: 'Gratis',
    muteSounds: 'Töne stummschalten',
    enableSounds: 'Töne aktivieren',
    soundOn: 'Ton an',
    muted: 'Stumm',
    searchAria: 'Schnellsuche',
    searchShort: 'Suche',
  },
  dashboard: {
    greetingPrefix: 'Hallo,',
    upNext: 'Als Nächstes',
    todaySummaryAria: 'Tagesübersicht',
    dismissErrorAria: 'Fehler schließen',
    calories: 'Kalorien',
    kcalLeft: 'kcal übrig',
    meal: 'Mahlzeit',
    addWaterAria: '250 ml Wasser hinzufügen',
    scanBarcodeAria: 'Barcode scannen',
    waterGoalHit: '2,5L-Wasserziel erreicht!',
    waterLogError: 'Wasser konnte nicht gespeichert werden.',
    workouts: 'Trainings',
    wkShort: 'Wo.',
    loggedTodaySuffix: 'heute erfasst',
    noSessionToday: 'Heute noch kein Training',
    logWorkout: 'Training erfassen',
    moneyToday: 'Geld heute',
    savedRate: 'Sparquote',
    netWorthLabel: 'Vermögen',
    expenseCash: 'Ausgabe / Einnahme',
    focus: 'Fokus',
    minToday: 'Min. heute',
    thisWk: 'diese Wo.',
    sleep: 'Schlaf',
    pause: 'Pause',
    focus25m: '25m Fokus',
    focusOptionsAria: 'Fokus-Timer öffnen',
    save: 'Speichern',
    tasksTab: 'Aufgaben',
    trend30dTab: '30T-Trend',
    taskPlaceholder: 'Prioritätsaufgabe für heute hinzufügen...',
    addBtn: 'Hinzufügen',
    taskAddError: 'Aufgabe konnte nicht hinzugefügt werden.',
    taskUpdateError: 'Aufgabe konnte nicht aktualisiert werden.',
    allTasksCompleted: 'Alle Aufgaben erledigt!',
    emptyTasks: 'Noch keine Aufgaben auf deiner Liste.',
    last30Days: 'Letzte 30 Tage',
    completedCountSuffix: 'erledigt',
    emptyTrendTitle: 'Keine abgehakten Gewohnheiten in 30 Tagen',
    emptyTrendDesc: 'Hake tägliche Gewohnheiten ab, um deinen Trend zu sehen.',
    affirmation: {
      ariaLabel: 'Tagesaffirmation',
      badge: 'Mental · Tagesaffirmation',
      loadError: 'Affirmation konnte nicht geladen werden. Öffne Mental zum Schreiben.',
      emptyHint: 'Lege deine heutige Affirmation fest, um deinen Fokus zu verankern.',
      editBtn: 'In Mental bearbeiten',
      writeBtn: 'In Mental schreiben',
    },
    microHabits: {
      title: 'Tägliche Mikro-Gewohnheiten',
      today: 'heute',
      streak: 'Serie',
      add: 'Neu',
      placeholder: 'z.B. 10 Min. gehen oder 10 Seiten lesen',
      pillarAria: 'Gewohnheits-Bereich',
      save: 'Speichern',
      emptyHint: 'Füge physische oder mentale Mikro-Gewohnheiten zum Abhaken hinzu.',
      loadStarters: 'Starter-Gewohnheiten laden',
      toggleError: 'Gewohnheit konnte nicht aktualisiert werden.',
      createError: 'Mikro-Gewohnheit konnte nicht erstellt werden.',
      startersError: 'Vorlagen konnten nicht geladen werden.',
    },
    smartCheckIn: {
      title: 'Schneller KI-Check-in',
      subtitle: 'Tippe Mahlzeiten, Ausgaben, Einnahmen, Trainings oder Aufgaben natürlich ein, um alles sofort zu erfassen.',
      proLabel: 'Kairos Pro',
      placeholderPro: 'z.B. 2 Eier gegessen, 14 € fürs Mittagessen, 40m Krafttraining, Bericht fertigstellen',
      placeholderLocked: 'Kairos Pro-Funktion · KI-Coach freischalten',
      analyzing: 'Analysiere...',
      logAnalyze: 'Erfassen & Analysieren',
      unlockAiCoach: 'KI-Coach freischalten',
      errorFallback: 'Check-in konnte gerade nicht verarbeitet werden.',
      readiness: 'Bereitschaft',
      loggedMeals: 'Erfasste Mahlzeiten',
      loggedMoney: 'Erfasste Finanzen',
      loggedWorkouts: 'Erfasste Trainings',
      loggedTasks: 'Aktualisierte Aufgaben',
      statusCompleted: 'Erledigt',
      statusPending: 'Offen',
      copied: 'Kopiert',
      copyWin: 'Zusammenfassung kopieren',
    },
    weeklyProgress: {
      title: 'Wochenfortschritt',
      ariaSummary: '{pct}% Wochenfortschritt bei {count} aktiven Zielen',
      goalSingular: 'Ziel',
      goalPlural: 'Ziele',
      setGoalsCta: 'Ziele festlegen',
      needsAttention: 'Aufmerksamkeit nötig',
      shareRecapBtn: 'Woche teilen',
    },
    firstWin: {
      kicker: 'Schnellstart · Tage 1–3',
      title: 'Dein erster Erfolg in 60 Sekunden',
      subtitle: 'Erledige heute 3 kurze Aktionen für deinen ersten Schwung und XP.',
      progressTemplate: '{done}/{total} erledigt',
      completedTitle: 'Start-Schwung freigeschaltet!',
      dismissAria: 'Schnellstart ausblenden',
      stepMealTitle: 'Trage Wasser oder deine erste Mahlzeit ein',
      stepMealAction: 'Mahlzeit erfassen',
      stepFocusTitle: 'Schließe 1 Gewohnheit oder 25m Fokus ab',
      stepFocusAction: 'Fokus / Gewohnheit',
      stepMoneyTitle: 'Erfasse 1 Ausgabe oder Sparziel',
      stepMoneyAction: 'Finanzen',
      stepHabitTitle: 'Hake eine tägliche Gewohnheit ab',
      stepHabitAction: 'Gewohnheiten',
    },
    crossPillar: {
      title: 'Säulen-Verbindungen',
      subtitle: 'Echte Muster aus deinen Daten der letzten 45 Tage.',
      emptyTitle: 'Persönliche Korrelationen werden freigeschaltet',
      emptyDesc: 'Erfasse mindestens 2 Tage Training, Schlaf, Ausgaben oder Mahlzeiten, um Zusammenhänge zu sehen.',
      spendLowerHeadline: 'An Trainingstagen gibst du {pct}% weniger aus',
      spendHigherHeadline: 'Ausgaben sind an Trainingstagen {pct}% höher',
      spendSteadyHeadline: 'Ausgaben bleiben an Trainings- und Ruhetagen stabil',
      spendDetail: 'Tagesdurchschnitt: {train} am Trainingstag vs. {rest} am Ruhetag.',
      sleepBetterHeadline: '7h+ Schlaf bringen +{diff} Min. Fokus',
      sleepSteadyHeadline: 'Schlafdauer vs. tägliche Fokuszeit',
      sleepDetail: '{good} Min. Schnitt nach ≥7h Schlaf vs. {short} Min. unter 7h.',
      proteinHeadline: 'Trainingstage vs. Proteinzufuhr',
      proteinDetail: '{workout}g Protein im Schnitt am Trainingstag vs. {rest}g sonst (Ziel {target}g).',
      habitsFocusHeadline: '2+ Gewohnheiten steigern deinen Fokus',
      habitsFocusDetail: '{high} Min. Fokus an Tagen mit ≥2 Gewohnheiten vs. {low} Min. sonst.',
    },
    biometricNudge: {
      title: 'Schneller Schutz mit Biometrie',
      subtitle: 'Aktiviere Face ID, Touch ID oder Fingerabdruck auf diesem Gerät für 1-Tipp-Zugriff.',
      enableBtn: 'Biometrie aktivieren',
      enablingBtn: 'Aktiviere...',
      dismissBtn: 'Später',
      enabledSuccess: 'Biometrie-Sperre aktiviert',
      errorMsg: 'Biometrie konnte in diesem Browser nicht aktiviert werden.',
    },
    reviewPrompt: {
      title: 'Gefällt dir dein Schwung in Kairós?',
      subtitle: 'Starker Meilenstein! Teile Kairós mit Freunden oder bewerte die App.',
      rateStoreBtn: 'App bewerten',
      shareBtn: 'Kairós teilen',
      dismissBtn: 'Später',
      copiedMsg: 'Link kopiert',
    },
    customizer: {
      customizeBtn: 'Anpassen',
      doneBtn: 'Fertig',
      panelTitle: 'Dashboard anpassen',
      panelSubtitle: 'Widgets ziehen oder mit Pfeilen sortieren, Spalte wechseln oder ausblenden',
      presetsLabel: 'Vorlagen',
      presetBalanced: 'Ausgewogen',
      presetFocus: 'Fokus zuerst',
      presetMinimal: 'Minimal',
      resetBtn: 'Zurücksetzen',
      zoneTop: 'Volle Breite',
      zoneMain: 'Hauptspalte',
      zoneSidebar: 'Seitenspalte',
      moveUpAria: 'Widget nach oben',
      moveDownAria: 'Widget nach unten',
      dragHandleAria: 'Zum Sortieren ziehen',
      showAria: 'Widget einblenden',
      hideAria: 'Widget ausblenden',
      visibleStatus: 'Sichtbar',
      hiddenStatus: 'Versteckt',
      saveError: 'Dashboard-Layout konnte nicht gespeichert werden.',
      savedNotice: 'Dashboard-Layout gespeichert',
      allHiddenTitle: 'Alle Dashboard-Widgets sind ausgeblendet',
      allHiddenDesc: 'Öffne Anpassen, um Widgets wieder einzublenden oder den Standard wiederherzustellen.',
      widgets: {
        streak_header: { title: 'Serie & XP-Banner', desc: 'Tages-Serie, Level und Hinweise' },
        today_summary: { title: 'Heute im Überblick', desc: 'Kalorien, Training, Ausgaben und Fokus-Timer' },
        daily_affirmation: { title: 'Tages-Affirmation', desc: 'Mentaler Tagesanker' },
        daily_quests: { title: 'Tages-Quests', desc: 'Heutige Ziele und Belohnungstruhe' },
        smart_checkin: { title: 'Smart Check-In', desc: 'Schnelleingabe in Alltagssprache' },
        focus_execution: { title: 'Gewohnheiten, Aufgaben & Trend', desc: 'Tägliche Umsetzung und 30-Tage-Verlauf' },
        streak_calendar: { title: 'Aktivitäts-Heatmap', desc: 'Konstanzkalender über mehrere Wochen' },
        cross_pillar_insights: { title: 'Säulen-Einblicke', desc: 'Zusammenhänge zwischen Schlaf, Geld & Gewohnheiten' },
        weekly_progress: { title: 'Wochenziele & Tempo', desc: 'Fortschritt nach Säulen' },
        progress_share: { title: 'Visueller Wochenrückblick', desc: 'Animierte Karten zum Teilen' },
        friends_leaderboard: { title: 'Freunde-Rangliste', desc: 'Wöchentliches Ranking' },
      },
    },
  },
  gamification: {
    levelTitles: {
      l20: 'Kairos-Legende',
      l15: 'Großmeister',
      l10: 'Unaufhaltbar',
      l7: 'In Fahrt',
      l4: 'Beständig',
      l2: 'Aufstrebend',
      l1: 'Starter',
    },
    dailyQuests: {
      ariaLabel: 'Tagesquests',
      title: 'Tagesquests',
      subtitleTemplate: 'Schließe alle 3 Quests ab für +{xp} XP und einen Schutzschild.',
      chestClaimed: 'Truhe geöffnet (+{xp} XP)',
      openChest: 'Truhe öffnen (+{xp} XP)',
      chestLocked: 'Truhe ({pct}%)',
      chestOpenedTitle: 'Tagestruhe geöffnet!',
      shieldAdded: '+1 Serien-Schutzschild hinzugefügt',
      allQuestsDone: '3 von 3 Quests heute erledigt',
      openChestError: 'Truhe konnte nicht geöffnet werden.',
      logCta: 'Erfassen →',
      fuelTitle: 'Energie & Hydration',
      fuelSubtitle: 'Erfasse 2 Aktionen heute (Mahlzeiten oder 500ml Wasser)',
      disciplineTitle: 'Tagesdisziplin',
      disciplineSubtitleOne: 'Erledige heute 1 Gewohnheit oder Aufgabe',
      disciplineSubtitleMany: 'Erledige heute {n} Gewohnheiten oder Aufgaben',
      momentumTitle: 'Ganzheitlicher Schwung',
      momentumSubtitle: 'Erfasse 1 Training, Fokusblock oder Geldbewegung',
    },
    levelUpTitle: 'Level {level} freigeschaltet!',
    dismissBannerAria: 'Banner schließen',
    shop: {
      openShopBtn: 'Kairo-Shop',
      spotlightLabel: 'Kairo-Begleitershop öffnen (Looks, Hüte & Auren)',
      title: 'Kairo-Begleitershop',
      subtitle: 'Löse verdiente Punkte ein, ohne dein Gesamt-XP oder Level zu senken.',
      availablePointsLabel: 'Verfügbare Punkte',
      totalXpNote: '{total} XP verdient · {spent} eingelöst',
      closeAria: 'Kairo-Shop schließen',
      tabSkin: 'Aussehen',
      tabHat: 'Hüte',
      tabAura: 'Auren',
      previewTitle: 'Animierte Vorschau',
      tryReactionBtn: 'Animieren',
      moodHappy: 'Froh',
      moodFocus: 'Fokus',
      moodFire: 'Serie',
      moodExcited: 'Jubel',
      moodSleepy: 'Ruhe',
      unlockBtn: 'Freischalten · {cost} Pkt',
      equipBtn: 'Ausrüsten',
      equippedLabel: 'Aktiv',
      ownedLabel: 'Freigeschaltet',
      freeLabel: 'Standard',
      needMorePts: 'Noch {n} Pkt nötig',
      unlockSuccess: '{name} freigeschaltet!',
      equipSuccess: 'Look aktualisiert',
      errorFallback: 'Shop konnte nicht aktualisiert werden. Bitte erneut versuchen.',
      items: {
        classic_emerald: { name: 'Klassisch Smaragd', desc: 'Das originale jadegrüne Kairós-Gefieder.' },
        forest_fern: { name: 'Lebender Farn', desc: 'Moosgrünes Waldgefieder mit frischen Trieben.' },
        obsidian_gold: { name: 'Obsidian & Gold', desc: 'Nachtgraue Federn mit warmem Goldakzent.' },
        arctic_frost: { name: 'Arktis-Frost', desc: 'Klare Eistöne mit saphirblauen Flügeln.' },
        solar_amber: { name: 'Solar-Bernstein', desc: 'Sonnige Kupferfedern mit Goldschimmer.' },
        sakura_dawn: { name: 'Sakura-Morgen', desc: 'Sanftes Blütenrosa für ruhigen Schwung.' },
        tropical_macaw: { name: 'Regenwald-Ara', desc: 'Kräftiges Dschungel-Türkis mit Goldspitzen.' },
        celestial_indigo: { name: 'Himmels-Indigo', desc: 'Tiefes Nachtindigo mit violettem Glanz.' },
        hat_none: { name: 'Kein Hut', desc: 'Natürliche Kairo-Silhouette ohne Kopfbedeckung.' },
        sprout: { name: 'Frühlings-Spross', desc: 'Zwei zarte grüne Blätter im sanften Wind.' },
        headband: { name: 'Fokus-Stirnband', desc: 'Smaragdgrünes Band für tiefe Konzentration.' },
        visor: { name: 'Cyber-Visier', desc: 'Halbtransparentes Kobalt-Visier.' },
        beret: { name: 'Gelehrten-Barett', desc: 'Schlichtes Schieferbarett mit Goldnadel.' },
        flower_crown: { name: 'Blütenkranz', desc: 'Geflochtener Wildblumenkranz mit zarten Blüten.' },
        wizard: { name: 'Sternen-Spitzhut', desc: 'Magischer Hut für legendäre Serien.' },
        laurel: { name: 'Sieger-Lorbeer', desc: 'Goldene Blätter als Zeichen der Ausdauer.' },
        royal_crown: { name: 'Königskrone', desc: 'Geschmiedetes Gold mit Smaragd-Juwel.' },
        aura_none: { name: 'Keine Aura', desc: 'Ruhige Darstellung ohne Orbitaleffekte.' },
        pulse_emerald: { name: 'Smaragd-Puls', desc: 'Sanft atmende Energiewellen um Kairo.' },
        firefly_glade: { name: 'Glühwürmchen-Lichtung', desc: 'Warme Waldlichter tanzen lebendig umher.' },
        orbit_sparks: { name: 'Orbit-Funken', desc: 'Vier goldene Lichtpunkte im ruhigen Orbit.' },
        aurora_veil: { name: 'Polarlicht-Schleier', desc: 'Fließender zweifarbiger Nordlicht-Schein.' },
        petal_breeze: { name: 'Blütenbrise', desc: 'Zarte Blütenblätter und Laub im sanften Wirbel.' },
        flame_halo: { name: 'Flammenring', desc: 'Aufsteigende Funken für starke Tage.' },
        cosmic_rings: { name: 'Kosmische Ringe', desc: 'Gegenläufige Sternenringe mit Lichtknoten.' },
      },
    },
  },
  retention: {
    streakHeader: {
      more: 'weitere',
      thanksCta: 'Los geht’s!',
      dayStreakSingular: 'Tag Serie',
      dayStreakPlural: 'Tage Serie',
      bestLabel: 'Rekord:',
      shieldSingular: 'Schutzschild',
      shieldPlural: 'Schutzschilde',
      autoProtection: 'Auto-Schutz aktiv',
      usedOn: 'Genutzt am',
      streakLocked: 'Serie gesichert',
      todayProgressLeft: '{done}/3 heute · noch {left}',
      nutrition: 'Ernährung',
      workout: 'Training',
      tasks: 'Aufgaben',
      freezeActiveTitle: 'Aktiver Serien-Schutz',
      freezeActiveDesc: 'Enthält 1 wöchentlichen Gratis-Schutz + {extra}/{max} Bonus-Schilde aus Tagestruhen. Ein Ruhetag erhält deine Serie.',
      expandShieldsPro: 'Erweitern auf 5 Schilde & +25% XP mit Kairos Pro',
      mascotAria: 'Mit Begleiter Kairo interagieren',
      mascotMoodHappy: 'Bereit für heute',
      mascotMoodFire: 'Serie brennt',
      mascotMoodShield: 'Heute geschützt',
      mascotMoodCrown: 'Spitzenform',
      mascotMoodFocus: 'Tiefer Fokus',
      mascotMoodSleepy: 'Abendruhe',
      mascotMoodExcited: 'Erfolg gefeiert!',
      mascotTapCheer: 'Bleib dran!',
    },
    heatmap: {
      title: 'Beständigkeitskalender',
      daySingular: 'Tag in Folge',
      dayPlural: 'Tage in Folge',
      best: 'Bestwert',
      goalDays: 'Zieltage',
      today: 'Heute',
      rangeAria: 'Kalenderzeitraum',
      weeks12: '12 Wo.',
      weeks20: '20 Wo.',
      gridAria: 'Heatmap aufeinanderfolgender Aktivitätstage',
      todayTag: '(Heute)',
      nutrition: 'Ernährung',
      workout: 'Training',
      tasks: 'Aufgaben',
      habitSingular: 'Gewohnheit',
      habitPlural: 'Gewohnheiten',
      less: 'Weniger',
      activeStreak: 'Aktive Serie',
      freeze: 'Schild',
      statusFrozen: 'Durch Schutzschild gesichert',
      statusStreak: 'Aktive Serie · Tag {n} von {total}',
      statusQualified: 'Qualifizierter Tag (2+ Ziele)',
      statusPartial: 'Teilweise aktiv',
      statusNone: 'Keine Aktivität erfasst',
      weekdays: ['M', 'D', 'M', 'D', 'F', 'S', 'S'],
    },
    shareCard: {
      ariaLabel: 'Fortschrittskarte teilen',
      title: 'Heutige Übersicht',
      calories: 'Kalorien',
      protein: 'Protein',
      workout: 'Training',
      pendingRest: 'Offen / Ruhetag',
      tasks: 'Aufgaben',
      doneSuffix: 'erledigt',
      copied: 'Kopiert',
      shared: 'Geteilt',
      share: 'Teilen',
      shareCardBtn: 'Karte teilen',
      shareTitle: 'Mein täglicher Fortschritt bei Kairos Performance',
      shareText: 'Tag {streak} Serie · {cal}/{calTarget} kcal · {prot}g Protein · Training: {workout} · {tasks} Aufgaben erledigt. Mach mit bei Kairos Performance: {url}',
      restWord: 'Ruhetag',
      formatCompact: 'Karte',
      formatStory: 'Story 9:16',
      formatPost: 'Post 1:1',
      downloadPngBtn: 'Bild PNG',
      storySaved: 'Bild gespeichert',
      storyHeadline: 'TAGESFORTSCHRITT',
      storyInvitePrompt: 'Starte deine Serie auf',
      modeWeekly: 'Woche',
      modeDaily: 'Heute',
      openStudioBtn: 'Share Studio',
      weeklyHeadline: 'WOCHENRÜCKBLICK',
      weeklyTitle: '7-Tage-Bilanz & Schwung',
      activeDaysLabel: 'aktive Tage',
      overallLabel: 'Gesamt',
      workoutsStat: 'Trainings',
      focusHoursStat: 'Tiefer Fokus',
      habitsTasksStat: 'Gewohnheiten',
      avgNutritionStat: 'Ø Protein',
      weeklyShareText: 'Mein 7-Tage-Rückblick in Kairós: {activeDays}/7 aktive Tage · {workouts} Trainings · {focusHours}h Fokus · {pct}% Fortschritt. Mach mit: {url}',
      sceneThemeLabel: 'Natur-Szene',
      themes: {
        forest_sunrise: 'Waldmorgen',
        alpine_meadow: 'Alpensee',
        sakura_twilight: 'Sakura-Abend',
        aurora_ridge: 'Polarlicht',
      },
      downloadClipBtn: 'Animierter Clip',
      renderingClip: 'Clip wird erstellt… {pct}%',
      clipSaved: 'Animierter Clip gespeichert',
      clipUnsupported: 'Videoaufnahme nicht verfügbar — stattdessen PNG heruntergeladen.',
      studioTitle: 'Wochenrückblick-Studio',
      studioSubtitle: 'Animierte Naturszenen und hochauflösende Bilder für Stories, Reels und Posts.',
      closeStudioAria: 'Studio schließen',
    },
    friends: {
      title: 'Freunde-Rangliste',
      yourHandle: 'Dein Kürzel:',
      copied: 'Kopiert',
      invite: 'Einladen',
      inputPlaceholder: '@benutzername oder Einladungslink',
      add: 'Hinzufügen',
      addError: 'Benutzer konnte nicht hinzugefügt werden.',
      you: 'Du',
      best: 'Rekord',
      hyped: 'Gesendet!',
      hype: 'Anfeuern',
      reportAria: 'Inhalt melden / DMCA',
      reportContextPrefix: 'Freundesprofil:',
      removeAria: 'Freund entfernen',
      emptyHint: 'Teile deinen Einladungslink, um Serien mit Freunden zu vergleichen.',
      copyLink: 'Link kopieren',
      hypeMessages: [
        'Halte deine Serie heute am Laufen!',
        'Zwei Erfolge heute und der Tag gehört dir!',
        'Starke Konstanz — weiter so!',
      ],
    },
  },
  quickAdd: {
    fabAria: 'Schnellerfassung',
    fabAriaPro: 'Schnellerfassung (Kairos Pro)',
    fabLabel: 'Erfassen',
    fabLabelPro: 'Erfassen · Pro',
    dialogAria: '2-Tipp-Schnellerfassung',
    back: 'Zurück',
    closeAria: 'Schließen',
    tabTitles: {
      menu: '2-Tipp-Schnellerfassung',
      nutrition: 'Kalorien & Wasser',
      money: 'Ausgabe oder Einnahme',
      workout: 'Schnelles Training',
      focus: 'Fokus-Timer',
    },
    menu: {
      foodWater: 'Essen / Wasser',
      foodWaterSub: 'Kcal & +250 ml',
      moneyLog: 'Finanzen',
      moneyLogSub: 'Schnell erfassen',
      workout: 'Training',
      workoutSub: '1-Tipp-Einheit',
      focus25m: 'Fokus 25m',
      startTimer: 'Timer starten',
      waterBtn: 'Wasser',
      scanBarcode: 'Barcode scannen',
    },
    nutrition: {
      barcode: 'Barcode',
      mealPlaceholder: 'z.B. Hähnchen mit Reis oder Joghurt',
      proteinPh: 'Prot (g)',
      breakfast: 'Frühstück',
      lunch: 'Mittagessen',
      dinner: 'Abendessen',
      snack: 'Snack',
      saveMeal: 'Mahlzeit speichern',
      openFull: 'Vollständiges Ernährungstagebuch öffnen',
      validationError: 'Name und Kalorien eingeben.',
      waterError: 'Wasser konnte nicht erfasst werden.',
      waterToast: '+{ml} ml Wasser erfasst',
      kcalToast: '{kcal} kcal erfasst',
      mealError: 'Mahlzeit konnte nicht gespeichert werden.',
    },
    money: {
      expenseBtn: 'Ausgabe (-)',
      incomeBtn: 'Einnahme (+)',
      notePlaceholder: 'Optionale Notiz (z.B. Kaffee, Bahn)',
      saveTx: 'Buchung speichern',
      openFull: 'Finanzübersicht öffnen',
      validationError: 'Gültigen Betrag eingeben.',
      saveError: 'Buchung konnte nicht gespeichert werden.',
      savedToast: '{kind} ({amount}) gespeichert',
      expenseWord: 'Ausgabe',
      incomeWord: 'Einnahme',
      expenseCategories: [
        { value: 'Food', label: 'Essen' },
        { value: 'Groceries', label: 'Einkauf' },
        { value: 'Transport', label: 'Verkehr' },
        { value: 'Health', label: 'Gesundheit' },
        { value: 'Shopping', label: 'Shopping' },
        { value: 'Other', label: 'Sonstiges' },
      ],
      incomeCategories: [
        { value: 'Salary', label: 'Gehalt' },
        { value: 'Freelance', label: 'Freelance' },
        { value: 'Business', label: 'Business' },
        { value: 'Other', label: 'Bonus' },
      ],
    },
    workout: {
      presets: [
        { title: 'Krafttraining', mins: 45 },
        { title: 'Cardio / Zügiges Gehen', mins: 30 },
        { title: 'Mobilität & Core', mins: 15 },
      ],
      customPlaceholder: 'Anderes Training (z.B. Oberkörper)',
      durationAria: 'Dauer in Minuten',
      defaultTitle: 'Tageseinheit',
      quickFallbackTitle: 'Schnelles Training',
      logBtn: 'Training speichern',
      openFull: 'Alle Trainings öffnen',
      completeLabel: 'Training abgeschlossen!',
      savedToast: 'Training gespeichert',
      saveError: 'Training konnte nicht gespeichert werden.',
    },
    focus: {
      pause: 'Pause',
      start: 'Start',
      resetAria: 'Zurücksetzen',
      deepFocusDefault: 'Tiefer Fokus',
      deepWork: 'Deep Work',
      study: 'Lernen',
      topicPlaceholder: 'Thema oder Projekt (optional)',
      saveBlock: 'Block speichern ({mins}m)',
      openFull: 'Mental-Bereich öffnen',
      deepFocusDone: '{mins}m tiefer Fokus abgeschlossen!',
      savedToast: '{mins}m Fokus gespeichert',
      saveError: 'Fokussitzung konnte nicht gespeichert werden.',
    },
    undoBtn: 'Rückgängig',
    undoneToast: 'Eintrag rückgängig',
    repeatLabel: 'Letzte Eingabe per 1-Tipp',
    repeatAgainBtn: 'Wiederholen',
    quickAmounts: 'Schnellbeträge',
    water500Btn: '+500 ml',
    aiCoachShortcut: 'KI-Textcoach nutzen (Pro)',
  },
  spotlight: {
    dialogAria: 'Schnellsuche für Aktionen & Bereiche',
    placeholder: 'Zu Schlaf, Mahlzeit, Barcode, 25m Fokus springen...',
    emptyTitle: 'Keine Treffer',
    emptyDesc: 'Suche z.B. nach „Essen“, „Schlaf“, „Fokus“, „Sparen“ oder einer Gewohnheit.',
    actionsGroup: '1-Tipp-Aktionen',
    sectionsGroup: 'Direkt springen zu',
    personalGroup: 'Deine Gewohnheiten & Ziele',
    closeAria: 'Suche schließen',
    escHint: 'Esc zum Schließen',
    habitTag: 'Gewohnheit',
    goalTag: 'Ziel',
    actions: {
      water250: '+250 ml Wasser erfassen',
      water500: '+500 ml Wasser erfassen',
      focus25: '25m Fokus-Timer starten',
      focusPause: 'Fokus-Timer pausieren',
      quickMeal: 'Mahlzeit schnell erfassen',
      quickMoney: 'Ausgabe oder Einnahme erfassen',
      quickWorkout: 'Training schnell erfassen',
      scanBarcode: 'Barcode scannen',
      toggleTheme: 'Helles / Dunkles Design wechseln',
      toggleSound: 'Fokus- & Signaltöne umschalten',
    },
    sections: {
      dashboard: 'Übersicht',
      nutrition: 'Ernährung & Kalorien',
      workouts: 'Trainings & Routinen',
      bodyHabits: 'Gewohnheiten & Maße',
      deepWork: 'Deep Work & Lernen',
      sleep: 'Schlafprotokoll',
      journal: 'Tagebuch',
      reading: 'Lesen & Bücher',
      transactions: 'Buchungen & Budgets',
      savings: 'Sparziele',
      simulator: 'FI-Vermögenssimulator',
      portfolio: 'Investment-Portfolio',
      goals: 'Ziele & Meilensteine',
      reviews: 'Wochen- & Monatsrückblick',
      settings: 'Einstellungen & Biometrie',
    },
  },
  pwa: {
    installAria: 'Mobile App installieren',
    installBtn: 'App installieren',
    installIphoneAria: 'Auf iPhone installieren',
    iosTitle: 'Auf iPhone / iPad installieren',
    iosStep1Before: 'Tippe auf das',
    iosStep1Bold: 'Teilen',
    iosStep1After: '-Symbol in Safari.',
    iosStep2Before: 'Scrolle nach unten und wähle',
    iosStep2Bold: 'Zum Home-Bildschirm',
    iosStep2After: '.',
    iosStep3Before: 'Tippe auf',
    iosStep3Bold: 'Hinzufügen',
    iosStep3After: ', um Kairos Performance wie eine native App zu nutzen.',
    gotIt: 'Verstanden',
    offlineNotice: 'Offline-Modus — Zwischengespeicherte Oberfläche aktiv. Änderungen erfordern Verbindung.',
  },
  insights: {
    nextMove: {
      highPriorityDueReason: 'Hohe Priorität mit Zieldatum {date}.',
      highPriorityActiveReason: 'Als aktive Aufgabe mit hoher Priorität markiert.',
      workoutTitle: 'Training {next} von {target} diese Woche abschließen',
      workoutReason: '{done} von {target} geplanten Einheiten seit {weekStart} erfasst. Heute noch kein Training.',
      studyTitle: '45-minütige konzentrierte Lerneinheit starten',
      studyReason: '{done}h deines {target}h-Wochenziels erfasst ({remaining}h übrig).',
      savingsTitle: 'Monatsrate für "{name}" prüfen',
      savingsReason: 'Aktuelles Tempo ({pace}/Mo.) lässt eine Lücke von {gap}/Mo. bis {targetDate}.',
      nextPendingReason: 'Nächster offener Punkt in deiner Prioritätenliste.',
      caughtUpTitle: 'Heutigen Fortschritt erfassen oder Wochenrückblick starten',
      caughtUpReason: 'Aktive Wochenziele sind im Plan. Schlaf, Lesen oder Buchungen halten Metriken genau.',
    },
    adaptive: {
      savingsTitle: 'Sparlücke bei "{name}"',
      savingsEtaExplanation: 'Bei {pace}/Mo. verschiebt sich das Ziel auf {eta} statt {targetDate}.',
      savingsNoMonthlyExplanation: 'Keine Monatsrate für "{name}" festgelegt ({remaining} offen).',
      savingsSuggestion: 'Monatsrate um {gap}/Mo. erhöhen oder Budgets anpassen.',
      freqTitle: 'Trainingsfrequenz unter Plan ({done}/{target})',
      freqExplanation: 'Du hast diese Woche {done} Einheit(en) gegenüber dem Ziel {target} absolviert.',
      freqSuggestion: 'Plane zwei kurze 30-Min.-Einheiten oder passe dein Wochenziel an.',
      sleepTitle: 'Aktueller Schlafschnitt {avg}h vs. Ziel {target}h',
      sleepExplanation: 'Die zuletzt erfasste Schlafdauer liegt unter deinem Zielwert.',
      sleepSuggestion: 'Priorisiere leichte Intensität oder einen Erholungstag.',
      studyTitle: 'Lernzeit-Rückstand ({done}h von {target}h)',
      studyExplanation: 'Dir bleiben noch {remaining} Stunden bis Wochenende.',
      studySuggestion: 'Verteile die Restzeit auf 45–60 Min. Blöcke am Morgen.',
    },
  },
};

const it: CoreTranslations = {
  app: {
    loading: 'Caricamento...',
    openingWorkspace: 'Apertura dello spazio di lavoro...',
    loadErrorTitle: 'Impossibile caricare lo spazio',
    retry: 'Riprova',
    signOut: 'Esci',
    viewTitles: {
      dashboard: 'Dashboard',
      economic: 'Finanze',
      physical: 'Fisico',
      mental: 'Mentale',
      goals: 'Obiettivi',
      reviews: 'Revisioni',
      analytics: 'Tendenze',
      settings: 'Impostazioni',
    },
  },
  shell: {
    closeNavAria: 'Chiudi navigazione',
    openMenuAria: 'Apri menu',
    mobileNavAria: 'Navigazione mobile',
    levelPrefix: 'Lv.',
    proTrial: 'Pro Prova',
    proLabel: 'Pro',
    freeTier: 'Gratis',
    muteSounds: 'Silenzia suoni',
    enableSounds: 'Attiva suoni',
    soundOn: 'Audio attivo',
    muted: 'Muto',
    searchAria: 'Ricerca rapida',
    searchShort: 'Cerca',
  },
  dashboard: {
    greetingPrefix: 'Ciao,',
    upNext: 'Prossimo passo',
    todaySummaryAria: 'Riepilogo di oggi',
    dismissErrorAria: 'Chiudi errore',
    calories: 'Calorie',
    kcalLeft: 'kcal rimaste',
    meal: 'Pasto',
    addWaterAria: 'Aggiungi 250 ml di acqua',
    scanBarcodeAria: 'Scansiona codice a barre',
    waterGoalHit: 'Obiettivo 2,5L acqua raggiunto!',
    waterLogError: 'Impossibile registrare l’acqua.',
    workouts: 'Allenamenti',
    wkShort: 'sett',
    loggedTodaySuffix: 'registrato oggi',
    noSessionToday: 'Nessuna sessione oggi',
    logWorkout: 'Registra allenamento',
    moneyToday: 'Spese oggi',
    savedRate: 'Risparmio',
    netWorthLabel: 'Patrimonio',
    expenseCash: 'Spesa / Entrata',
    focus: 'Focus',
    minToday: 'min oggi',
    thisWk: 'questa sett.',
    sleep: 'sonno',
    pause: 'Pausa',
    focus25m: '25m Focus',
    focusOptionsAria: 'Apri opzioni timer focus',
    save: 'Salva',
    tasksTab: 'Attività',
    trend30dTab: 'Trend 30g',
    taskPlaceholder: 'Aggiungi un’attività prioritaria per oggi...',
    addBtn: 'Aggiungi',
    taskAddError: 'Impossibile aggiungere l’attività.',
    taskUpdateError: 'Impossibile aggiornare l’attività.',
    allTasksCompleted: 'Tutte le attività completate!',
    emptyTasks: 'Nessuna attività in lista.',
    last30Days: 'Ultimi 30 giorni',
    completedCountSuffix: 'completati',
    emptyTrendTitle: 'Nessuna abitudine registrata negli ultimi 30 giorni',
    emptyTrendDesc: 'Spunta le abitudini quotidiane per vedere il trend.',
    affirmation: {
      ariaLabel: 'Affermazione del giorno',
      badge: 'Mente · Affermazione del giorno',
      loadError: 'Impossibile aggiornare l’affermazione. Apri Mente per scriverla.',
      emptyHint: 'Imposta la tua affermazione mentale di oggi per focalizzare le priorità.',
      editBtn: 'Modifica in Mente',
      writeBtn: 'Scrivi in Mente',
    },
    microHabits: {
      title: 'Micro-abitudini quotidiane',
      today: 'oggi',
      streak: 'serie',
      add: 'Aggiungi',
      placeholder: 'es. 10m di camminata o 10 pagine',
      pillarAria: 'Pilastro abitudine',
      save: 'Salva',
      emptyHint: 'Aggiungi micro-abitudini fisiche o mentali da spuntare con un tocco.',
      loadStarters: 'Carica micro-abitudini suggerite',
      toggleError: 'Impossibile aggiornare l’abitudine.',
      createError: 'Impossibile creare la micro-abitudine.',
      startersError: 'Impossibile caricare le abitudini.',
    },
    smartCheckIn: {
      title: 'Check-in Rapido & Coach IA',
      subtitle: 'Scrivi pasti, spese, entrate, allenamenti o attività in linguaggio naturale per registrare tutto.',
      proLabel: 'Kairos Pro',
      placeholderPro: 'es. 2 uova a colazione, speso 14€ a pranzo, 40m pesi, chiudere il report',
      placeholderLocked: 'Funzione Kairos Pro · Sblocca Coach IA e log naturale',
      analyzing: 'Analisi...',
      logAnalyze: 'Registra e Analizza',
      unlockAiCoach: 'Sblocca Coach IA',
      errorFallback: 'Impossibile elaborare il check-in intelligente.',
      readiness: 'Prontezza',
      loggedMeals: 'Pasti registrati',
      loggedMoney: 'Movimenti registrati',
      loggedWorkouts: 'Allenamenti registrati',
      loggedTasks: 'Attività aggiornate',
      statusCompleted: 'Completata',
      statusPending: 'In sospeso',
      copied: 'Copiato',
      copyWin: 'Copia riepilogo',
    },
    weeklyProgress: {
      title: 'Progresso settimanale',
      ariaSummary: '{pct}% progresso settimanale su {count} obiettivi attivi',
      goalSingular: 'obiettivo',
      goalPlural: 'obiettivi',
      setGoalsCta: 'Crea obiettivi per pilastro',
      needsAttention: 'Attenzione',
      shareRecapBtn: 'Condividi settimana',
    },
    firstWin: {
      kicker: 'Avvio rapido · Giorni 1–3',
      title: 'La tua prima vittoria in 60 secondi',
      subtitle: 'Completa 3 micro-azioni oggi per attivare il ritmo e guadagnare subito XP.',
      progressTemplate: '{done}/{total} completate',
      completedTitle: 'Slancio iniziale sbloccato!',
      dismissAria: 'Nascondi guida rapida',
      stepMealTitle: 'Registra acqua o il tuo primo pasto',
      stepMealAction: 'Registra pasto',
      stepFocusTitle: 'Completa 1 abitudine o sessione focus di 25m',
      stepFocusAction: 'Focus / Abitudine',
      stepMoneyTitle: 'Annota 1 movimento o obiettivo di risparmio',
      stepMoneyAction: 'Finanze',
      stepHabitTitle: 'Spunta un’abitudine chiave di oggi',
      stepHabitAction: 'Abitudini',
    },
    crossPillar: {
      title: 'Connessioni tra pilastri',
      subtitle: 'Pattern reali calcolati sui tuoi ultimi 45 giorni.',
      emptyTitle: 'Sblocco delle correlazioni personali',
      emptyDesc: 'Registra almeno 2 giorni tra allenamenti, sonno, spese o pasti per incrociare i tuoi dati.',
      spendLowerHeadline: 'Nei giorni di allenamento spendi {pct}% in meno',
      spendHigherHeadline: 'La spesa sale del {pct}% nei giorni di allenamento',
      spendSteadyHeadline: 'Spesa stabile tra allenamento e riposo',
      spendDetail: 'Media giornaliera: {train} con allenamento vs. {rest} a riposo.',
      sleepBetterHeadline: 'Dormire +7h aggiunge +{diff} min di focus',
      sleepSteadyHeadline: 'Durata del sonno vs. focus giornaliero',
      sleepDetail: '{good} min medi con ≥7h di sonno vs. {short} min sotto 7h.',
      proteinHeadline: 'Allenamento vs. aderenza proteica',
      proteinDetail: '{workout}g proteine medie nei giorni attivi vs. {rest}g a riposo (target {target}g).',
      habitsFocusHeadline: '2+ abitudini aumentano la concentrazione',
      habitsFocusDetail: '{high} min di focus con ≥2 abitudini vs. {low} min negli altri giorni.',
    },
    biometricNudge: {
      title: 'Accesso rapido con biometria',
      subtitle: 'Attiva Face ID, Touch ID o impronta su questo dispositivo per entrare in 1 tocco.',
      enableBtn: 'Attiva biometria',
      enablingBtn: 'Attivazione...',
      dismissBtn: 'Non ora',
      enabledSuccess: 'Blocco biometrico attivato',
      errorMsg: 'Impossibile attivare la biometria su questo browser.',
    },
    reviewPrompt: {
      title: 'Ti sta aiutando Kairós?',
      subtitle: 'Ottimo traguardo! Condividi Kairós con un amico o lascia una valutazione.',
      rateStoreBtn: 'Valuta app',
      shareBtn: 'Condividi Kairós',
      dismissBtn: 'Più tardi',
      copiedMsg: 'Link copiato',
    },
    customizer: {
      customizeBtn: 'Personalizza',
      doneBtn: 'Fine',
      panelTitle: 'Personalizza Dashboard',
      panelSubtitle: 'Trascina i widget o usa le frecce per riordinare, cambiare colonna o nascondere',
      presetsLabel: 'Layout',
      presetBalanced: 'Bilanciato',
      presetFocus: 'Focus Prima',
      presetMinimal: 'Minimale',
      resetBtn: 'Ripristina',
      zoneTop: 'Larghezza piena',
      zoneMain: 'Colonna principale',
      zoneSidebar: 'Colonna laterale',
      moveUpAria: 'Sposta widget su',
      moveDownAria: 'Sposta widget giù',
      dragHandleAria: 'Trascina per riordinare',
      showAria: 'Mostra widget',
      hideAria: 'Nascondi widget',
      visibleStatus: 'Visibile',
      hiddenStatus: 'Nascosto',
      saveError: 'Impossibile salvare il layout della dashboard.',
      savedNotice: 'Layout della dashboard salvato',
      allHiddenTitle: 'Tutti i widget sono nascosti',
      allHiddenDesc: 'Apri Personalizza per riattivare i widget o ripristinare il layout predefinito.',
      widgets: {
        streak_header: { title: 'Serie e XP', desc: 'Serie giornaliera, livello e stimoli' },
        today_summary: { title: 'Oggi in Breve', desc: 'Calorie, allenamenti, spese e timer focus' },
        daily_affirmation: { title: 'Affermazione del Giorno', desc: 'Ancora mentale quotidiana' },
        daily_quests: { title: 'Missioni Giornaliere', desc: 'Obiettivi di oggi e forziere premi' },
        smart_checkin: { title: 'Check-In Rapido', desc: 'Registrazione rapida in linguaggio naturale' },
        focus_execution: { title: 'Abitudini, Compiti e Trend', desc: 'Esecuzione quotidiana e grafico 30 giorni' },
        streak_calendar: { title: 'Mappa Attività', desc: 'Calendario di costanza' },
        cross_pillar_insights: { title: 'Analisi Trasversali', desc: 'Correlazioni tra sonno, finanze e abitudini' },
        weekly_progress: { title: 'Obiettivi e Ritmo Settimanale', desc: 'Avanzamento dei pilastri' },
        progress_share: { title: 'Condivisione Visiva', desc: 'Schede animate per i social' },
        friends_leaderboard: { title: 'Classifica Amici', desc: 'Classifica settimanale' },
      },
    },
  },
  gamification: {
    levelTitles: {
      l20: 'Leggenda Kairos',
      l15: 'Gran Maestro',
      l10: 'Inarrestabile',
      l7: 'In Fiamme',
      l4: 'Costante',
      l2: 'In Crescita',
      l1: 'Iniziato',
    },
    dailyQuests: {
      ariaLabel: 'Missioni Giornaliere',
      title: 'Missioni del Giorno',
      subtitleTemplate: 'Completa tutte e 3 le missioni per aprire il forziere: +{xp} XP e uno scudo.',
      chestClaimed: 'Forziere aperto (+{xp} XP)',
      openChest: 'Apri forziere (+{xp} XP)',
      chestLocked: 'Forziere ({pct}%)',
      chestOpenedTitle: 'Forziere Giornaliero Aperto!',
      shieldAdded: '+1 Scudo salva-serie aggiunto',
      allQuestsDone: '3 missioni su 3 completate oggi',
      openChestError: 'Impossibile aprire il forziere.',
      logCta: 'Registra →',
      fuelTitle: 'Energia e Idratazione',
      fuelSubtitle: 'Registra 2 azioni oggi (pasti o 500 ml d’acqua)',
      disciplineTitle: 'Disciplina quotidiana',
      disciplineSubtitleOne: 'Completa 1 abitudine o attività oggi',
      disciplineSubtitleMany: 'Completa {n} abitudini o attività oggi',
      momentumTitle: 'Slancio totale',
      momentumSubtitle: 'Registra 1 allenamento, blocco focus o movimento economico',
    },
    levelUpTitle: 'Livello {level} Sbloccato!',
    dismissBannerAria: 'Chiudi notifica',
    shop: {
      openShopBtn: 'Negozio Kairo',
      spotlightLabel: 'Apri negozio Kairo (aspetti, cappelli e aure)',
      title: 'Negozio di Kairo',
      subtitle: 'Spendi i punti guadagnati senza ridurre il tuo XP totale o il livello.',
      availablePointsLabel: 'Punti disponibili',
      totalXpNote: '{total} XP guadagnati · {spent} spesi',
      closeAria: 'Chiudi negozio Kairo',
      tabSkin: 'Aspetto',
      tabHat: 'Cappelli',
      tabAura: 'Aure',
      previewTitle: 'Anteprima animata',
      tryReactionBtn: 'Anima',
      moodHappy: 'Felice',
      moodFocus: 'Focus',
      moodFire: 'Serie',
      moodExcited: 'Festa',
      moodSleepy: 'Riposo',
      unlockBtn: 'Sblocca · {cost} pt',
      equipBtn: 'Equipaggia',
      equippedLabel: 'Attivo',
      ownedLabel: 'Sbloccato',
      freeLabel: 'Base',
      needMorePts: 'Servono altri {n} pt',
      unlockSuccess: '{name} sbloccato!',
      equipSuccess: 'Stile aggiornato',
      errorFallback: 'Impossibile aggiornare il negozio. Riprova.',
      items: {
        classic_emerald: { name: 'Smeraldo Classico', desc: 'Piumaggio giada originale di Kairós.' },
        forest_fern: { name: 'Felce Viva', desc: 'Piumaggio di bosco muschiato con germogli lime.' },
        obsidian_gold: { name: 'Ossidiana Oro', desc: 'Piume grafite scuro con finiture dorate.' },
        arctic_frost: { name: 'Gelo Artico', desc: 'Tonalità glaciali luminose e ali zaffiro.' },
        solar_amber: { name: 'Ambra Solare', desc: 'Piumaggio rame caldo con riflessi dorati.' },
        sakura_dawn: { name: 'Alba Sakura', desc: 'Rosa delicato per una spinta serena.' },
        tropical_macaw: { name: 'Ara Tropicale', desc: 'Turchese vivo della giungla con punte dorate.' },
        celestial_indigo: { name: 'Indaco Celeste', desc: 'Indaco notturno con bagliori viola.' },
        hat_none: { name: 'Nessun cappello', desc: 'Cresta naturale di Kairo al naturale.' },
        sprout: { name: 'Germoglio Vivo', desc: 'Due foglioline fresche che ondeggiano alla brezza.' },
        headband: { name: 'Fascia Focus', desc: 'Fascia sportiva verde per sessioni intense.' },
        visor: { name: 'Visiera Cyber', desc: 'Visiera traslucida cobalto ad alto contrasto.' },
        beret: { name: 'Basco da Studio', desc: 'Taglio classico ardesia con spilla d’oro.' },
        flower_crown: { name: 'Corona di Fiori', desc: 'Ghirlanda naturale di fiori e petali leggeri.' },
        wizard: { name: 'Cappello Arcano', desc: 'Cappello stellato per serie leggendarie.' },
        laurel: { name: 'Corona d’Alloro', desc: 'Foglie dorate simbolo di costanza.' },
        royal_crown: { name: 'Corona Reale', desc: 'Oro forgiato con gemma smeraldo centrale.' },
        aura_none: { name: 'Nessun’aura', desc: 'Aspetto pulito senza effetti orbitali.' },
        pulse_emerald: { name: 'Impulso Smeraldo', desc: 'Onde vitali che respirano con Kairo.' },
        firefly_glade: { name: 'Radura delle Lucciole', desc: 'Lucciole dorate che danzano vive nel bosco.' },
        orbit_sparks: { name: 'Scintille Orbitali', desc: 'Quattro bagliori dorati in orbita continua.' },
        aurora_veil: { name: 'Velo Aurora', desc: 'Bagliore polare bicolore dal moto fluido.' },
        petal_breeze: { name: 'Brezza di Petali', desc: 'Petali e foglioline verdi in dolce vortice.' },
        flame_halo: { name: 'Cerchio di Fiamme', desc: 'Braci ascendenti per giornate inarrestabili.' },
        cosmic_rings: { name: 'Anelli Cosmici', desc: 'Doppia orbita stellare a rotazione inversa.' },
      },
    },
  },
  retention: {
    streakHeader: {
      more: 'altri',
      thanksCta: 'Andiamo!',
      dayStreakSingular: 'giorno di serie',
      dayStreakPlural: 'giorni di serie',
      bestLabel: 'Record:',
      shieldSingular: 'Scudo',
      shieldPlural: 'Scudi',
      autoProtection: 'Protezione attiva',
      usedOn: 'Usato il',
      streakLocked: 'Serie al sicuro',
      todayProgressLeft: '{done}/3 oggi · manca {left}',
      nutrition: 'Nutrizione',
      workout: 'Allenamento',
      tasks: 'Attività',
      freezeActiveTitle: 'Protezione Serie Attiva',
      freezeActiveDesc: 'Include 1 scudo settimanale gratis + {extra}/{max} scudi bonus dai Forzieri. Un giorno di riposo mantiene intatta la tua serie.',
      expandShieldsPro: 'Espandi a 5 scudi e +25% XP con Kairos Pro',
      mascotAria: 'Interagisci con il compagno Kairo',
      mascotMoodHappy: 'Pronto per oggi',
      mascotMoodFire: 'Serie infuocata',
      mascotMoodShield: 'Protetto oggi',
      mascotMoodCrown: 'Slancio massimo',
      mascotMoodFocus: 'Focus profondo',
      mascotMoodSleepy: 'Modalità riposo',
      mascotMoodExcited: 'Traguardo festeggiato!',
      mascotTapCheer: 'Continua così!',
    },
    heatmap: {
      title: 'Calendario di costanza',
      daySingular: 'giorno consecutivo',
      dayPlural: 'giorni consecutivi',
      best: 'Record',
      goalDays: 'giorni target',
      today: 'Oggi',
      rangeAria: 'Intervallo calendario',
      weeks12: '12 sett',
      weeks20: '20 sett',
      gridAria: 'Mappa termica dei giorni consecutivi',
      todayTag: '(Oggi)',
      nutrition: 'Nutrizione',
      workout: 'Allenamento',
      tasks: 'Attività',
      habitSingular: 'abitudine',
      habitPlural: 'abitudini',
      less: 'Meno',
      activeStreak: 'Serie attiva',
      freeze: 'Scudo',
      statusFrozen: 'Protetto da Scudo',
      statusStreak: 'Serie attiva · Giorno {n} di {total}',
      statusQualified: 'Giorno valido (2+ obiettivi)',
      statusPartial: 'Attività parziale',
      statusNone: 'Nessuna attività registrata',
      weekdays: ['L', 'M', 'M', 'G', 'V', 'S', 'D'],
    },
    shareCard: {
      ariaLabel: 'Scheda di condivisione',
      title: 'Istantanea di Oggi',
      calories: 'Calorie',
      protein: 'Proteine',
      workout: 'Allenamento',
      pendingRest: 'In sospeso / Riposo',
      tasks: 'Attività',
      doneSuffix: 'fatte',
      copied: 'Copiato',
      shared: 'Condiviso',
      share: 'Condividi',
      shareCardBtn: 'Condividi Scheda',
      shareTitle: 'I miei progressi su Kairos Performance',
      shareText: 'Giorno {streak} di serie · {cal}/{calTarget} kcal · {prot}g proteine · Allenamento: {workout} · {tasks} attività completate. Unisciti su Kairos Performance: {url}',
      restWord: 'Riposo',
      formatCompact: 'Scheda',
      formatStory: 'Story 9:16',
      formatPost: 'Post 1:1',
      downloadPngBtn: 'Immagine PNG',
      storySaved: 'Immagine salvata',
      storyHeadline: 'PROGRESSO GIORNALIERO',
      storyInvitePrompt: 'Costruisci la tua serie su',
      modeWeekly: 'Settimana',
      modeDaily: 'Oggi',
      openStudioBtn: 'Studio visivo',
      weeklyHeadline: 'RIEPILOGO SETTIMANALE',
      weeklyTitle: 'Equilibrio degli ultimi 7 giorni',
      activeDaysLabel: 'giorni attivi',
      overallLabel: 'Globale',
      workoutsStat: 'Allenamenti',
      focusHoursStat: 'Focus',
      habitsTasksStat: 'Abitudini',
      avgNutritionStat: 'Prot. media',
      weeklyShareText: 'Il mio riepilogo di 7 giorni su Kairós: {activeDays}/7 giorni attivi · {workouts} allenamenti · {focusHours}h focus · {pct}% avanzamento. Unisciti: {url}',
      sceneThemeLabel: 'Sfondo naturale',
      themes: {
        forest_sunrise: 'Alba nel Bosco',
        alpine_meadow: 'Lago Alpino',
        sakura_twilight: 'Sakura Sera',
        aurora_ridge: 'Aurora Boreale',
      },
      downloadClipBtn: 'Clip animata',
      renderingClip: 'Creazione… {pct}%',
      clipSaved: 'Clip animata salvata',
      clipUnsupported: 'Registrazione video non supportata — scaricata immagine PNG.',
      studioTitle: 'Studio Riepilogo Settimanale',
      studioSubtitle: 'Scene animate e immagini ad alta definizione pronte per Stories, Reels e post.',
      closeStudioAria: 'Chiudi studio',
    },
    friends: {
      title: 'Classifica Amici',
      yourHandle: 'Il tuo handle:',
      copied: 'Copiato',
      invite: 'Invita',
      inputPlaceholder: '@utente o link di invito',
      add: 'Aggiungi',
      addError: 'Impossibile trovare questo utente.',
      you: 'Tu',
      best: 'Record',
      hyped: 'Inviato!',
      hype: 'Incoraggia',
      reportAria: 'Segnala contenuto / DMCA',
      reportContextPrefix: 'Profilo amico:',
      removeAria: 'Rimuovi amico',
      emptyHint: 'Condividi il link di invito per confrontare le serie con gli amici.',
      copyLink: 'Copia link',
      hypeMessages: [
        'Tieni viva la tua serie oggi!',
        'Due obiettivi oggi e chiudi la giornata!',
        'Ottima costanza — continua così!',
      ],
    },
  },
  quickAdd: {
    fabAria: 'Aggiunta rapida',
    fabAriaPro: 'Aggiunta rapida (Kairos Pro)',
    fabLabel: 'Registra',
    fabLabelPro: 'Registra · Pro',
    dialogAria: 'Aggiunta rapida in 2 tocchi',
    back: 'Indietro',
    closeAria: 'Chiudi',
    tabTitles: {
      menu: 'Aggiunta rapida in 2 tocchi',
      nutrition: 'Calorie e Acqua',
      money: 'Spesa o Entrata',
      workout: 'Allenamento rapido',
      focus: 'Timer Focus',
    },
    menu: {
      foodWater: 'Pasto / Acqua',
      foodWaterSub: 'Kcal e +250 ml',
      moneyLog: 'Finanze',
      moneyLogSub: 'Log rapido',
      workout: 'Allenamento',
      workoutSub: 'Sessione in 1 tocco',
      focus25m: 'Focus 25m',
      startTimer: 'Avvia timer',
      waterBtn: 'Acqua',
      scanBarcode: 'Codice a barre',
    },
    nutrition: {
      barcode: 'Codice a barre',
      mealPlaceholder: 'es. Pollo con riso o Yogurt',
      proteinPh: 'Prot (g)',
      breakfast: 'Colazione',
      lunch: 'Pranzo',
      dinner: 'Cena',
      snack: 'Spuntino',
      saveMeal: 'Salva Pasto',
      openFull: 'Apri diario nutrizionale completo',
      validationError: 'Inserisci nome del pasto e calorie.',
      waterError: 'Impossibile registrare l’acqua.',
      waterToast: '+{ml} ml d’acqua registrato',
      kcalToast: '{kcal} kcal registrate',
      mealError: 'Impossibile salvare il pasto.',
    },
    money: {
      expenseBtn: 'Spesa (-)',
      incomeBtn: 'Entrata (+)',
      notePlaceholder: 'Nota opzionale (es. Caffè, Taxi)',
      saveTx: 'Salva Movimento',
      openFull: 'Apri vista finanze completa',
      validationError: 'Inserisci un importo valido.',
      saveError: 'Impossibile salvare il movimento.',
      savedToast: '{kind} di {amount} salvato',
      expenseWord: 'Spesa',
      incomeWord: 'Entrata',
      expenseCategories: [
        { value: 'Food', label: 'Pasti' },
        { value: 'Groceries', label: 'Spesa' },
        { value: 'Transport', label: 'Trasporti' },
        { value: 'Health', label: 'Salute' },
        { value: 'Shopping', label: 'Acquisti' },
        { value: 'Other', label: 'Altro' },
      ],
      incomeCategories: [
        { value: 'Salary', label: 'Stipendio' },
        { value: 'Freelance', label: 'Freelance' },
        { value: 'Business', label: 'Azienda' },
        { value: 'Other', label: 'Extra' },
      ],
    },
    workout: {
      presets: [
        { title: 'Allenamento forza', mins: 45 },
        { title: 'Cardio / Camminata', mins: 30 },
        { title: 'Mobilità e Core', mins: 15 },
      ],
      customPlaceholder: 'Altro allenamento (es. Parte alta)',
      durationAria: 'Durata in minuti',
      defaultTitle: 'Sessione giornaliera',
      quickFallbackTitle: 'Allenamento rapido',
      logBtn: 'Salva Allenamento',
      openFull: 'Apri tutti gli allenamenti',
      completeLabel: 'Allenamento Completato!',
      savedToast: 'Allenamento salvato',
      saveError: 'Impossibile salvare l’allenamento.',
    },
    focus: {
      pause: 'Pausa',
      start: 'Avvia',
      resetAria: 'Ripristina',
      deepFocusDefault: 'Focus profondo',
      deepWork: 'Lavoro profondo',
      study: 'Studio',
      topicPlaceholder: 'Argomento o progetto (opzionale)',
      saveBlock: 'Salva blocco ({mins}m)',
      openFull: 'Apri area mentale e studio',
      deepFocusDone: '{mins}m di Focus Profondo completati!',
      savedToast: 'Sessione di {mins}m salvata',
      saveError: 'Impossibile salvare la sessione.',
    },
    undoBtn: 'Annulla',
    undoneToast: 'Voce annullata',
    repeatLabel: 'Ripeti recente in 1 tocco',
    repeatAgainBtn: 'Ripeti',
    quickAmounts: 'Importi rapidi',
    water500Btn: '+500 ml',
    aiCoachShortcut: 'Usa Coach IA via testo (Pro)',
  },
  spotlight: {
    dialogAria: 'Ricerca rapida azioni e sezioni',
    placeholder: 'Vai a sonno, pasto, codice a barre, focus 25m...',
    emptyTitle: 'Nessun risultato',
    emptyDesc: 'Prova a cercare "pasto", "sonno", "focus", "risparmi" o un’abitudine.',
    actionsGroup: 'Azioni in 1 tocco',
    sectionsGroup: 'Vai direttamente a',
    personalGroup: 'Le tue abitudini e obiettivi',
    closeAria: 'Chiudi ricerca',
    escHint: 'Esc per chiudere',
    habitTag: 'Abitudine',
    goalTag: 'Obiettivo',
    actions: {
      water250: 'Aggiungi +250 ml d’acqua',
      water500: 'Aggiungi +500 ml d’acqua',
      focus25: 'Avvia timer focus 25m',
      focusPause: 'Metti in pausa il timer focus',
      quickMeal: 'Registra pasto rapido',
      quickMoney: 'Registra spesa o entrata',
      quickWorkout: 'Registra allenamento rapido',
      scanBarcode: 'Scansiona codice a barre',
      toggleTheme: 'Cambia tema chiaro / scuro',
      toggleSound: 'Attiva o silenzia suoni',
    },
    sections: {
      dashboard: 'Panoramica',
      nutrition: 'Nutrizione e calorie',
      workouts: 'Allenamenti e routine',
      bodyHabits: 'Abitudini e misure',
      deepWork: 'Deep work e studio',
      sleep: 'Diario del sonno',
      journal: 'Diario quotidiano',
      reading: 'Lettura e libri',
      transactions: 'Movimenti e budget',
      savings: 'Obiettivi di risparmio',
      simulator: 'Simulatore FI',
      portfolio: 'Portafoglio investimenti',
      goals: 'Obiettivi e traguardi',
      reviews: 'Revisioni settimanale e mensile',
      settings: 'Impostazioni e biometria',
    },
  },
  pwa: {
    installAria: 'Installa App Mobile',
    installBtn: 'Installa App',
    installIphoneAria: 'Installa su iPhone',
    iosTitle: 'Installa su iPhone / iPad',
    iosStep1Before: 'Tocca l’icona',
    iosStep1Bold: 'Condividi',
    iosStep1After: 'nella barra di Safari.',
    iosStep2Before: 'Scorri verso il basso e scegli',
    iosStep2Bold: 'Aggiungi alla schermata Home',
    iosStep2After: '.',
    iosStep3Before: 'Tocca',
    iosStep3Bold: 'Aggiungi',
    iosStep3After: 'per aprire Kairos Performance come app nativa.',
    gotIt: 'Capito',
    offlineNotice: 'Modalità offline — Interfaccia in cache attiva. Connettiti per sincronizzare.',
  },
  insights: {
    nextMove: {
      highPriorityDueReason: 'Alta priorità con scadenza {date}.',
      highPriorityActiveReason: 'Contrassegnata come attività prioritaria.',
      workoutTitle: 'Completa l’allenamento {next} di {target} questa settimana',
      workoutReason: 'Hai registrato {done} di {target} sessioni dal {weekStart}. Nessun allenamento oggi.',
      studyTitle: 'Fai una sessione di studio di 45 min',
      studyReason: '{done}h registrate su {target}h settimanali ({remaining}h rimanenti).',
      savingsTitle: 'Rivedi il contributo mensile per "{name}"',
      savingsReason: 'Il ritmo attuale ({pace}/mese) lascia un divario di {gap}/mese verso {targetDate}.',
      nextPendingReason: 'Prossimo elemento nella tua lista di priorità.',
      caughtUpTitle: 'Registra i progressi di oggi o avvia la revisione',
      caughtUpReason: 'Gli obiettivi settimanali sono in linea. Sonno, lettura o movimenti tengono le metriche precise.',
    },
    adaptive: {
      savingsTitle: 'Ritardo di risparmio su "{name}"',
      savingsEtaExplanation: 'A {pace}/mese il completamento slitta al {eta} anziché {targetDate}.',
      savingsNoMonthlyExplanation: 'Nessun contributo mensile impostato per "{name}" ({remaining} rimanenti).',
      savingsSuggestion: 'Aumenta il contributo di {gap}/mese o rivedi i budget.',
      freqTitle: 'Frequenza allenamenti sotto il piano ({done}/{target})',
      freqExplanation: 'Hai completato {done} sessione/i questa settimana rispetto al target di {target}.',
      freqSuggestion: 'Pianifica due sessioni brevi da 30 min o adegua l’obiettivo.',
      sleepTitle: 'Media sonno recente di {avg}h vs target {target}h',
      sleepExplanation: 'Le ore di sonno recenti sono sotto il tuo obiettivo.',
      sleepSuggestion: 'Dai priorità a un’intensità leggera o a un giorno di recupero.',
      studyTitle: 'Divario tempo di studio ({done}h su {target}h)',
      studyExplanation: 'Ti restano {remaining} ore prima di fine settimana.',
      studySuggestion: 'Distribuisci le ore in blocchi mattutini da 45–60 min.',
    },
  },
};

export const CORE_TRANSLATIONS: Record<AppLanguage, CoreTranslations> = {
  es,
  en,
  pt,
  fr,
  de,
  it,
};

export function getCoreTranslations(language: AppLanguage = 'es'): CoreTranslations {
  return CORE_TRANSLATIONS[language] ?? CORE_TRANSLATIONS.en;
}
