import type { AppLanguage } from '../../../types/domain.ts';

export type WorkoutMotionCueKey =
  | 'bench-press'
  | 'incline-press'
  | 'chest-fly'
  | 'pullup'
  | 'lat-pulldown'
  | 'barbell-row'
  | 'cable-row'
  | 'deadlift'
  | 'squat'
  | 'lunge'
  | 'overhead-press'
  | 'lateral-raise'
  | 'bicep-curl'
  | 'tricep-pushdown'
  | 'overhead-tricep';

export interface PhysicalSuiteTranslations {
  common: {
    todayWord: string;
    loading: string;
    loadingHistory: string;
    wkShort: string;
    deleteItemPrefix: string;
    toggleHabitOn: string;
    onDateWord: string;
    moreWord: string;
  };
  page: {
    bodyHabitsTab: string;
    weeklyWorkoutsLabel: string;
    todayCaloriesLabel: string;
    waterTodayLabel: string;
    bodyWeightLabel: string;
    latestEntryLabel: string;
    todayMacrosTitle: string;
    openDiaryLabel: string;
    barcodeShortLabel: string;
    volumeTrendTitle: string;
    volumeTrendSubtitle: string;
    volumeChartName: string;
    noWorkoutsTitle: string;
    noWorkoutsDesc: string;
    logWorkoutBtn: string;
    logMeasurementsTitle: string;
    weightLabel: string;
    waistPlaceholder: string;
    chestPlaceholder: string;
    armPlaceholder: string;
    waistShort: string;
    chestShort: string;
    armShort: string;
    cardioPlaceholder: string;
    saveMeasurementsBtn: string;
    measurementHistoryTitle: string;
    observedOverTime: string;
    logTwoWeightsHint: string;
    newBadgeUnlocked: string;
    habitUpdateError: string;
    measurementRequiredError: string;
    measurementSaveError: string;
    fitnessGoals: {
      buildStrengthConsistency: string;
      buildMuscle: string;
      improveCardio: string;
      improveMobility: string;
      manageWeight: string;
    };
    trainingLevels: {
      beginner: string;
      intermediate: string;
      advanced: string;
    };
  };
  habits: {
    createHabitError: string;
    updateHabitError: string;
    deleteHabitError: string;
    hydrationLogError: string;
    allDailyHabitsComplete: string;
    todayOnlyBtn: string;
    grid7dBtn: string;
    freePlanLimitPrefix: string;
    freePlanActiveHabitsSuffix: string;
    unlimitedHabitsPro: string;
    weeklyLabel: string;
  };
  calorieRing: {
    consumedOfPrefix: string;
    ofWord: string;
    kcalConsumedSuffix: string;
    kcalOver: string;
    kcalLeft: string;
  };
  barcode: {
    sampleWaterLabel: string;
    sampleNutellaLabel: string;
    sampleColaLabel: string;
    invalidCodeError: string;
    notFoundError: string;
    cameraUnavailable: string;
    cameraDenied: string;
    foodLoggedNotice: string;
    productSavedNotice: string;
    saveEntryError: string;
    modalAria: string;
    title: string;
    subtitle: string;
    closeAria: string;
    alignHint: string;
    flashlightAria: string;
    switchCameraAria: string;
    stopBtn: string;
    cameraIdleHint: string;
    openCameraBtn: string;
    manualPlaceholder: string;
    lookupBtn: string;
    tryCodeLabel: string;
    quickLogTitlePrefix: string;
    productNamePlaceholder: string;
    proteinPlaceholder: string;
    saveToDiaryBtn: string;
    scanNextBtn: string;
    protShort: string;
    carbsShort: string;
    fatShort: string;
    amountConsumedLabel: string;
    mealSlotLabel: string;
    saveWord: string;
  };
  nutrition: {
    aiVisionNote: string;
    commaSeparatedHint: string;
    unableLogPlannedMeal: string;
    reportContentAria: string;
    weekdays: {
      Monday: string;
      Tuesday: string;
      Wednesday: string;
      Thursday: string;
      Friday: string;
      Saturday: string;
      Sunday: string;
    };
    searchPanel: {
      heicUnsupported: string;
      imageFormatError: string;
      canvasUnavailable: string;
      analyzePhotoError: string;
      noFoodsInPhoto: string;
      noFoodsInText: string;
      takeOrChooseHint: string;
      takePhotoBtn: string;
      choosePhotoBtn: string;
      scanBarcodeBtn: string;
      loadingCatalog: string;
      inspectMatch: string;
      showMoreBtn: string;
      remainingSuffix: string;
      useMatch: string;
      manualFoodPlaceholder: string;
      retryAnalysis: string;
    };
    catalog: {
      saveCustomFoodError: string;
      saveCustomRecipeError: string;
      logFoodError: string;
      logRecipeError: string;
      loadingFoodCatalog: string;
      loadingRecipeCatalog: string;
      updateFavoriteError: string;
      deleteFoodError: string;
      deleteRecipeError: string;
      addPlannerError: string;
      freeLimitPrefix: string;
      customFoodsSuffix: string;
      customRecipesSuffix: string;
      unlimitedLibraryPro: string;
    };
    diaryErrors: {
      deleteEntryError: string;
      copyRepeatError: string;
      clearEntriesError: string;
      logHydrationError: string;
      saveTargetsError: string;
      saveMealPlanError: string;
      deleteMealPlanError: string;
    };
    combos: {
      highProtein: string;
      balancedPlate: string;
      eveningRecovery: string;
    };
  };
  nutritionAiErrors: {
    missingApiKey: string;
    invalidApiKey: string;
    rateLimit: string;
    serviceUnavailable: string;
    badImage: string;
    fallback: string;
  };
  workouts: {
    todayWorkoutTitle: string;
    workoutLoggedBanner: string;
    workoutPrBannerPrefix: string;
    workoutPrSingular: string;
    workoutPrPlural: string;
    saveWorkoutError: string;
    localizedCatalogMatch: string;
    sessionsLabel: string;
    sessionsLoadingHistory: string;
  };
  workoutCues: {
    byMotion: Record<WorkoutMotionCueKey, [string, string, string]>;
    fallback: [string, string, string];
  };
}

const es: PhysicalSuiteTranslations = {
  common: {
    todayWord: 'Hoy',
    loading: 'Cargando...',
    loadingHistory: 'Cargando historial...',
    wkShort: 'sem',
    deleteItemPrefix: 'Eliminar',
    toggleHabitOn: 'Marcar',
    onDateWord: 'el',
    moreWord: 'más',
  },
  page: {
    bodyHabitsTab: 'Cuerpo y Hábitos',
    weeklyWorkoutsLabel: 'Entrenos semanales',
    todayCaloriesLabel: 'Calorías hoy',
    waterTodayLabel: 'Agua hoy',
    bodyWeightLabel: 'Peso actual',
    latestEntryLabel: 'Último registro',
    todayMacrosTitle: 'Calorías y Macros de hoy',
    openDiaryLabel: 'Abrir diario',
    barcodeShortLabel: 'Código',
    volumeTrendTitle: 'Tendencia de Volumen de Entreno',
    volumeTrendSubtitle: 'Últimas sesiones registradas (carga × repeticiones)',
    volumeChartName: 'Volumen',
    noWorkoutsTitle: 'Aún no hay entrenamientos registrados',
    noWorkoutsDesc: 'Registra tu primera sesión en Entrenos para ver la evolución del volumen y frecuencia.',
    logWorkoutBtn: 'Registrar Entreno',
    logMeasurementsTitle: 'Registrar Medidas',
    weightLabel: 'Peso',
    waistPlaceholder: 'Cintura (cm)',
    chestPlaceholder: 'Pecho (cm)',
    armPlaceholder: 'Brazo (cm)',
    waistShort: 'Cintura',
    chestShort: 'Pecho',
    armShort: 'Brazo',
    cardioPlaceholder: 'Marca de cardio (ej. 5 km en 24:10)',
    saveMeasurementsBtn: 'Guardar Medidas',
    measurementHistoryTitle: 'Historial de Peso y Medidas',
    observedOverTime: 'Evolución registrada',
    logTwoWeightsHint: 'Registra al menos dos pesos para ver el gráfico.',
    newBadgeUnlocked: '¡Nuevo logro desbloqueado!',
    habitUpdateError: 'No se pudo actualizar el hábito.',
    measurementRequiredError: 'Ingresa al menos una medida o marca de cardio.',
    measurementSaveError: 'No se pudieron guardar las medidas.',
    fitnessGoals: {
      buildStrengthConsistency: 'Ganar fuerza y constancia',
      buildMuscle: 'Ganar masa muscular',
      improveCardio: 'Mejorar resistencia cardiovascular',
      improveMobility: 'Mejorar movilidad y recuperación',
      manageWeight: 'Subir o controlar peso corporal',
    },
    trainingLevels: {
      beginner: 'Principiante',
      intermediate: 'Intermedio',
      advanced: 'Avanzado',
    },
  },
  habits: {
    createHabitError: 'No se pudo crear el hábito.',
    updateHabitError: 'No se pudo actualizar el hábito.',
    deleteHabitError: 'No se pudo eliminar el hábito.',
    hydrationLogError: 'No se pudo registrar la hidratación.',
    allDailyHabitsComplete: '¡Todos los hábitos del día listos!',
    todayOnlyBtn: 'Solo hoy',
    grid7dBtn: 'Vista 7d',
    freePlanLimitPrefix: 'Plan gratuito:',
    freePlanActiveHabitsSuffix: 'hábitos activos.',
    unlimitedHabitsPro: 'Hábitos ilimitados en Pro',
    weeklyLabel: 'semanal',
  },
  calorieRing: {
    consumedOfPrefix: '',
    ofWord: 'de',
    kcalConsumedSuffix: 'kcal consumidas',
    kcalOver: 'kcal de más',
    kcalLeft: 'kcal rest.',
  },
  barcode: {
    sampleWaterLabel: 'Ejemplo agua/bebida',
    sampleNutellaLabel: 'Nutella (ejemplo)',
    sampleColaLabel: 'Coca-Cola 330ml',
    invalidCodeError: 'Ingresa un código de barras válido de 8 a 14 dígitos.',
    notFoundError: 'No encontramos ese código en la base nutricional. Puedes registrarlo rápido abajo.',
    cameraUnavailable: 'Tu navegador no permite cámara aquí. Escribe o pega el número debajo del código de barras.',
    cameraDenied: 'Permiso de cámara denegado o no disponible. Escribe el número del código manualmente abajo.',
    foodLoggedNotice: 'Alimento agregado al diario.',
    productSavedNotice: 'Producto registrado.',
    saveEntryError: 'No se pudo guardar.',
    modalAria: 'Escáner de código de barras',
    title: 'Código de barras nutricional',
    subtitle: 'Escanea empaques con cámara o escribe EAN / UPC',
    closeAria: 'Cerrar',
    alignHint: 'Apunta al código de barras',
    flashlightAria: 'Linterna',
    switchCameraAria: 'Cambiar cámara',
    stopBtn: 'Pausar',
    cameraIdleHint: 'Activa la cámara trasera para leer cualquier producto empacado en segundos.',
    openCameraBtn: 'Reintentar cámara',
    manualPlaceholder: 'Ej. 7501055300075 (8–14 dígitos)',
    lookupBtn: 'Buscar',
    tryCodeLabel: 'Probar código:',
    quickLogTitlePrefix: 'Registrar etiqueta para #',
    productNamePlaceholder: 'Nombre del producto',
    proteinPlaceholder: 'Proteína (g)',
    saveToDiaryBtn: 'Guardar en diario',
    scanNextBtn: 'Escanear otro',
    protShort: 'Prot',
    carbsShort: 'Carbs',
    fatShort: 'Grasas',
    amountConsumedLabel: 'Cantidad consumida (g / ml)',
    mealSlotLabel: 'Comida del día',
    saveWord: 'Guardar',
  },
  nutrition: {
    aiVisionNote: 'La estimación de comidas por cámara y texto se adapta automáticamente a tu idioma. Revisa los macros antes de guardar.',
    commaSeparatedHint: 'separados por coma',
    unableLogPlannedMeal: 'No se pudo registrar comida planeada.',
    reportContentAria: 'Reportar contenido / DMCA',
    weekdays: {
      Monday: 'Lunes',
      Tuesday: 'Martes',
      Wednesday: 'Miércoles',
      Thursday: 'Jueves',
      Friday: 'Viernes',
      Saturday: 'Sábado',
      Sunday: 'Domingo',
    },
    searchPanel: {
      heicUnsupported: 'Tu navegador no puede leer fotos HEIC directamente. Cambia la cámara a formato "Más compatible" (JPG) o toma una captura de pantalla.',
      imageFormatError: 'No pudimos leer esa imagen. Prueba con una foto JPG, PNG o WebP.',
      canvasUnavailable: 'No se pudo procesar la imagen en este dispositivo. Intenta de nuevo.',
      analyzePhotoError: 'No se pudo analizar la foto de la comida.',
      noFoodsInPhoto: 'No identificamos alimentos claros en la foto. Intenta con más luz o describe qué contiene tu plato abajo.',
      noFoodsInText: 'No pudimos identificar alimentos específicos. Agrega un poco más de detalle.',
      takeOrChooseHint: 'Toma una foto o súbela de tu galería',
      takePhotoBtn: 'Usar cámara',
      choosePhotoBtn: 'Subir imagen',
      scanBarcodeBtn: 'Escanear código de barras con cámara',
      loadingCatalog: 'Cargando catálogo...',
      inspectMatch: 'Ajustar porción',
      showMoreBtn: 'Mostrar más',
      remainingSuffix: 'restantes',
      useMatch: 'Autocompletar',
      manualFoodPlaceholder: 'ej. Pechuga de Pollo',
      retryAnalysis: 'Reintentar análisis',
    },
    catalog: {
      saveCustomFoodError: 'No se pudo guardar el alimento.',
      saveCustomRecipeError: 'No se pudo guardar la receta.',
      logFoodError: 'No se pudo registrar el alimento.',
      logRecipeError: 'No se pudo registrar la receta.',
      loadingFoodCatalog: 'Cargando catálogo de alimentos...',
      loadingRecipeCatalog: 'Cargando catálogo de recetas...',
      updateFavoriteError: 'No se pudo actualizar favorito.',
      deleteFoodError: 'No se pudo eliminar el alimento.',
      deleteRecipeError: 'No se pudo eliminar la receta.',
      addPlannerError: 'No se pudo añadir al planificador.',
      freeLimitPrefix: 'Límite gratuito alcanzado:',
      customFoodsSuffix: 'alimentos propios.',
      customRecipesSuffix: 'recetas propias.',
      unlimitedLibraryPro: 'Biblioteca ilimitada en Pro',
    },
    diaryErrors: {
      deleteEntryError: 'No se pudo eliminar el alimento.',
      copyRepeatError: 'No se pudieron copiar o repetir los alimentos.',
      clearEntriesError: 'No se pudieron limpiar los registros.',
      logHydrationError: 'No se pudo registrar la hidratación.',
      saveTargetsError: 'No se pudieron guardar los objetivos.',
      saveMealPlanError: 'No se pudo guardar en el plan semanal.',
      deleteMealPlanError: 'No se pudo eliminar comida planeada.',
    },
    combos: {
      highProtein: 'Cierre Alto en Proteína',
      balancedPlate: 'Plato Completo Balanceado',
      eveningRecovery: 'Combo Ligero Nocturno',
    },
  },
  nutritionAiErrors: {
    missingApiKey: 'Falta configurar GEMINI_API_KEY en Settings > Secrets para analizar fotos.',
    invalidApiKey: 'La clave de Gemini API no es válida o no tiene permisos. Revísala en Settings > Secrets.',
    rateLimit: 'Se alcanzó temporalmente el límite de solicitudes de IA. Intenta de nuevo en unos segundos.',
    serviceUnavailable: 'El servicio de análisis visual está saturado temporalmente. Reintenta en unos segundos.',
    badImage: 'No pudimos procesar esa imagen. Prueba con otra foto JPG o PNG más clara.',
    fallback: 'No se pudo analizar la comida en este momento.',
  },
  workouts: {
    todayWorkoutTitle: 'Entrenamiento de Hoy',
    workoutLoggedBanner: '¡Entreno registrado!',
    workoutPrBannerPrefix: '¡Entreno +',
    workoutPrSingular: 'Récord Personal!',
    workoutPrPlural: 'Récords Personal!',
    saveWorkoutError: 'Error al guardar el entrenamiento',
    localizedCatalogMatch: 'Equivalente normalizado:',
    sessionsLabel: 'sesiones',
    sessionsLoadingHistory: 'sesiones · Cargando historial...',
  },
  workoutCues: {
    byMotion: {
      'bench-press': ['Fija las escápulas atrás y abajo', 'Desciende en 2 segundos controlados', 'Empuja firme manteniendo muñecas neutras'],
      'incline-press': ['Mantén el pecho alto sobre el banco inclinado', 'Lleva los codos a 45° al descender', 'Extiende por encima del pecho superior'],
      'chest-fly': ['Mantén una leve flexión fija en los codos', 'Busca estiramiento profundo en pectorales', 'Junta al centro sin encoger los hombros'],
      pullup: ['Inicia activando dorsales desde abajo', 'Acerca el pecho hacia la barra', 'Controla toda la bajada sin impulso'],
      'lat-pulldown': ['Inclina ligeramente el torso (~15°)', 'Tira hacia la parte alta del pecho', 'Estira por completo los dorsales arriba'],
      'barbell-row': ['Mantén la espalda neutra en bisagra de cadera', 'Tira hacia las costillas bajas o el ombligo', 'Pausa breve arriba apretando la espalda'],
      'cable-row': ['Mantén el torso erguido y firme', 'Junta las escápulas al final de cada repetición', 'Extiende los brazos de forma controlada'],
      deadlift: ['Empuja la cadera atrás manteniendo espalda recta', 'Activa dorsales pegando el peso al cuerpo', 'Bloquea con glúteos firmes arriba'],
      squat: ['Activa el core antes de iniciar el descenso', 'Mantén talones pegados al suelo', 'Empuja rodillas hacia afuera al subir'],
      lunge: ['Alinea la rodilla delantera sobre el pie', 'Desciende controlado con torso erguido', 'Sube empujando desde el talón delantero'],
      'overhead-press': ['Contrae glúteos y abdomen para proteger lumbar', 'Empuja verticalmente sobre la cabeza', 'Alinea brazos sobre hombros al final'],
      'lateral-raise': ['Mantén los trapecios relajados abajo', 'Eleva en arco hacia los lados hasta el hombro', 'Controla la bajada manteniendo tensión'],
      'bicep-curl': ['Fija los codos cerca de los costados', 'Sube sin balancear la espalda', 'Aprieta arriba y desciende lento'],
      'tricep-pushdown': ['Mantén los codos pegados al torso', 'Extiende por completo los tríceps abajo', 'Sube controlado hasta 90° sin abrir codos'],
      'overhead-tricep': ['Apunta los codos hacia arriba/adelante', 'Estira profundo detrás de la cabeza', 'Extiende por completo sin arquear espalda'],
    },
    fallback: [
      'Mantén el control técnico en la fase excéntrica',
      'Respira de forma rítmica y estabiliza el tronco',
      'Prioriza rango de movimiento completo y limpio',
    ],
  },
};

const en: PhysicalSuiteTranslations = {
  common: {
    todayWord: 'Today',
    loading: 'Loading...',
    loadingHistory: 'Loading history...',
    wkShort: 'wk',
    deleteItemPrefix: 'Delete',
    toggleHabitOn: 'Toggle',
    onDateWord: 'on',
    moreWord: 'more',
  },
  page: {
    bodyHabitsTab: 'Body & Habits',
    weeklyWorkoutsLabel: 'Weekly Workouts',
    todayCaloriesLabel: 'Today’s Calories',
    waterTodayLabel: 'Water Today',
    bodyWeightLabel: 'Body Weight',
    latestEntryLabel: 'Latest entry',
    todayMacrosTitle: 'Today’s Calories & Macros',
    openDiaryLabel: 'Open Diary',
    barcodeShortLabel: 'Barcode',
    volumeTrendTitle: 'Training Volume Trend',
    volumeTrendSubtitle: 'Recent logged workouts (total load × reps)',
    volumeChartName: 'Volume',
    noWorkoutsTitle: 'No workouts recorded yet',
    noWorkoutsDesc: 'Log your first session in Workouts & Sets to see training volume and frequency trends.',
    logWorkoutBtn: 'Log a Workout',
    logMeasurementsTitle: 'Log Measurements',
    weightLabel: 'Weight',
    waistPlaceholder: 'Waist (cm)',
    chestPlaceholder: 'Chest (cm)',
    armPlaceholder: 'Arm (cm)',
    waistShort: 'Waist',
    chestShort: 'Chest',
    armShort: 'Arm',
    cardioPlaceholder: 'Cardio benchmark (e.g., 5km in 24:10)',
    saveMeasurementsBtn: 'Save Measurements',
    measurementHistoryTitle: 'Weight & Measurement History',
    observedOverTime: 'Observed values over time',
    logTwoWeightsHint: 'Log at least two weight entries to see the trend.',
    newBadgeUnlocked: 'New Badge Unlocked!',
    habitUpdateError: 'Unable to update habit.',
    measurementRequiredError: 'Enter at least one measurement or cardio benchmark.',
    measurementSaveError: 'Unable to save measurements.',
    fitnessGoals: {
      buildStrengthConsistency: 'Build strength & consistency',
      buildMuscle: 'Build muscle',
      improveCardio: 'Improve cardiovascular fitness',
      improveMobility: 'Improve mobility & recovery',
      manageWeight: 'Gain or manage body weight',
    },
    trainingLevels: {
      beginner: 'Beginner',
      intermediate: 'Intermediate',
      advanced: 'Advanced',
    },
  },
  habits: {
    createHabitError: 'Unable to create habit.',
    updateHabitError: 'Unable to update habit completion.',
    deleteHabitError: 'Unable to delete habit.',
    hydrationLogError: 'Unable to log hydration.',
    allDailyHabitsComplete: 'All Daily Habits Complete!',
    todayOnlyBtn: 'Today only',
    grid7dBtn: '7d grid',
    freePlanLimitPrefix: 'Free plan:',
    freePlanActiveHabitsSuffix: 'active habits used.',
    unlimitedHabitsPro: 'Unlimited habits with Pro',
    weeklyLabel: 'weekly',
  },
  calorieRing: {
    consumedOfPrefix: '',
    ofWord: 'of',
    kcalConsumedSuffix: 'calories consumed',
    kcalOver: 'kcal over',
    kcalLeft: 'kcal left',
  },
  barcode: {
    sampleWaterLabel: 'Sample item',
    sampleNutellaLabel: 'Nutella (sample)',
    sampleColaLabel: 'Coca-Cola 330ml',
    invalidCodeError: 'Enter a valid 8 to 14 digit barcode.',
    notFoundError: 'Barcode not found in the food database. You can log its calories manually below.',
    cameraUnavailable: 'Camera is unavailable in this browser context. Type the barcode digits below.',
    cameraDenied: 'Camera permission denied or unavailable. Enter the barcode number manually below.',
    foodLoggedNotice: 'Food logged to diary.',
    productSavedNotice: 'Product saved.',
    saveEntryError: 'Could not save entry.',
    modalAria: 'Barcode food scanner',
    title: 'Nutrition Barcode Scanner',
    subtitle: 'Scan packaged foods with camera or enter EAN / UPC',
    closeAria: 'Close',
    alignHint: 'Align barcode inside frame',
    flashlightAria: 'Flashlight',
    switchCameraAria: 'Switch camera',
    stopBtn: 'Stop',
    cameraIdleHint: 'Open your rear camera to scan packaged labels in seconds.',
    openCameraBtn: 'Open camera',
    manualPlaceholder: 'e.g. 5449000000996 (8–14 digits)',
    lookupBtn: 'Lookup',
    tryCodeLabel: 'Try code:',
    quickLogTitlePrefix: 'Quick log nutrition for #',
    productNamePlaceholder: 'Product name',
    proteinPlaceholder: 'Protein (g)',
    saveToDiaryBtn: 'Save to diary',
    scanNextBtn: 'Scan next',
    protShort: 'Prot',
    carbsShort: 'Carbs',
    fatShort: 'Fat',
    amountConsumedLabel: 'Amount consumed (g / ml)',
    mealSlotLabel: 'Meal slot',
    saveWord: 'Save',
  },
  nutrition: {
    aiVisionNote: 'AI vision & text meal estimation adapts automatically to your chosen language. Review macros anytime before saving.',
    commaSeparatedHint: 'comma-separated',
    unableLogPlannedMeal: 'Unable to log planned meal.',
    reportContentAria: 'Report content / DMCA',
    weekdays: {
      Monday: 'Monday',
      Tuesday: 'Tuesday',
      Wednesday: 'Wednesday',
      Thursday: 'Thursday',
      Friday: 'Friday',
      Saturday: 'Saturday',
      Sunday: 'Sunday',
    },
    searchPanel: {
      heicUnsupported: 'Your browser cannot decode HEIC photos directly. Switch camera capture to JPG or pick a JPEG/PNG image.',
      imageFormatError: 'Could not read that image format. Please select a JPG, PNG, or WebP photo.',
      canvasUnavailable: 'Unable to process the image on this device. Please try again.',
      analyzePhotoError: 'Could not analyze meal photo.',
      noFoodsInPhoto: 'Could not spot clear food items in this photo. Try better lighting or describe your meal below.',
      noFoodsInText: 'Could not identify specific foods. Try adding a bit more detail.',
      takeOrChooseHint: 'Take a photo or choose from your library',
      takePhotoBtn: 'Take photo',
      choosePhotoBtn: 'Choose photo',
      scanBarcodeBtn: 'Scan product barcode with camera',
      loadingCatalog: 'Loading catalog...',
      inspectMatch: 'Inspect',
      showMoreBtn: 'Show more',
      remainingSuffix: 'remaining',
      useMatch: 'Use match',
      manualFoodPlaceholder: 'e.g., Chicken Bowl',
      retryAnalysis: 'Retry analysis',
    },
    catalog: {
      saveCustomFoodError: 'Unable to save custom food.',
      saveCustomRecipeError: 'Unable to save recipe.',
      logFoodError: 'Unable to log food.',
      logRecipeError: 'Unable to log recipe.',
      loadingFoodCatalog: 'Loading food catalog...',
      loadingRecipeCatalog: 'Loading recipe catalog...',
      updateFavoriteError: 'Unable to update favorite.',
      deleteFoodError: 'Unable to delete custom food.',
      deleteRecipeError: 'Unable to delete recipe.',
      addPlannerError: 'Unable to add recipe to meal planner.',
      freeLimitPrefix: 'Free limit reached:',
      customFoodsSuffix: 'custom foods.',
      customRecipesSuffix: 'custom recipes.',
      unlimitedLibraryPro: 'Unlimited library with Pro',
    },
    diaryErrors: {
      deleteEntryError: 'Unable to delete entry.',
      copyRepeatError: 'Unable to copy or repeat items.',
      clearEntriesError: 'Unable to clear entries.',
      logHydrationError: 'Unable to log hydration.',
      saveTargetsError: 'Unable to save macro targets.',
      saveMealPlanError: 'Unable to save planned meal.',
      deleteMealPlanError: 'Unable to delete planned meal.',
    },
    combos: {
      highProtein: 'High-Protein Finish',
      balancedPlate: 'Balanced Whole-Food Plate',
      eveningRecovery: 'Light Recovery Combo',
    },
  },
  nutritionAiErrors: {
    missingApiKey: 'GEMINI_API_KEY is not set in Settings > Secrets for photo analysis.',
    invalidApiKey: 'Gemini API key is invalid or lacks permission. Please check Settings > Secrets.',
    rateLimit: 'AI request quota was temporarily reached. Please try again in a few seconds.',
    serviceUnavailable: 'The vision analysis service is temporarily busy. Please try again in a few seconds.',
    badImage: 'Unable to process that image. Please try another clear JPG or PNG photo.',
    fallback: 'Unable to analyze meal right now.',
  },
  workouts: {
    todayWorkoutTitle: 'Today’s Workout',
    workoutLoggedBanner: 'Workout Logged!',
    workoutPrBannerPrefix: 'Workout +',
    workoutPrSingular: 'PR!',
    workoutPrPlural: 'PRs!',
    saveWorkoutError: 'Failed to save workout',
    localizedCatalogMatch: 'Localized catalog match:',
    sessionsLabel: 'sessions',
    sessionsLoadingHistory: 'sessions · Loading history...',
  },
  workoutCues: {
    byMotion: {
      'bench-press': ['Pin shoulder blades down and back', 'Lower bar with a 2-second eccentric', 'Press straight up with locked wrists'],
      'incline-press': ['Keep ribcage lifted against the incline pad', 'Control elbows at 45° angle', 'Lock out above upper chest'],
      'chest-fly': ['Maintain a soft, fixed bend at the elbows', 'Feel a deep stretch across the chest', 'Squeeze hands together without shrugging'],
      pullup: ['Start from a dead hang with active lats', 'Drive chest toward the bar', 'Lower smoothly without kipping'],
      'lat-pulldown': ['Lean back slightly (~15°) and keep chest proud', 'Pull bar toward upper collarbone', 'Let lats stretch fully at the top'],
      'barbell-row': ['Hinge at hips keeping a neutral spine', 'Pull weight toward lower ribs/navel', 'Pause briefly at peak contraction'],
      'cable-row': ['Sit tall with neutral lumbar curve', 'Draw shoulder blades together on every rep', 'Extend arms forward with control'],
      deadlift: ['Hinge hips back while keeping shins vertical', 'Engage lats to keep bar close to body', 'Stand tall and squeeze glutes at lockout'],
      squat: ['Brace core before initiating knee and hip bend', 'Keep heels flat and chest proud', 'Drive knees outward on the way up'],
      lunge: ['Control front knee tracking over mid-foot', 'Lower back knee smoothly toward the floor', 'Drive up through front heel and glute'],
      'overhead-press': ['Squeeze glutes and brace abs to prevent arching', 'Press vertically clearing your chin', 'Lock arms directly over mid-foot'],
      'lateral-raise': ['Keep traps relaxed down away from ears', 'Sweep weights outward in an arc', 'Control the descent to maintain tension'],
      'bicep-curl': ['Pin upper arms gently against ribs', 'Curl smoothly without leaning back', 'Squeeze biceps at peak and lower slowly'],
      'tricep-pushdown': ['Keep elbows locked at your sides', 'Extend wrists fully at the bottom', 'Return smoothly to 90° elbow bend'],
      'overhead-tricep': ['Keep elbows pointing forward/upward', 'Stretch triceps behind head under control', 'Extend cleanly to full lockout'],
    },
    fallback: [
      'Control the eccentric phase with steady tempo',
      'Brace your core and keep joints stacked',
      'Use a full, repeatable range of motion',
    ],
  },
};

const pt: PhysicalSuiteTranslations = {
  common: {
    todayWord: 'Hoje',
    loading: 'Carregando...',
    loadingHistory: 'Carregando histórico...',
    wkShort: 'sem',
    deleteItemPrefix: 'Excluir',
    toggleHabitOn: 'Alternar',
    onDateWord: 'em',
    moreWord: 'mais',
  },
  page: {
    bodyHabitsTab: 'Corpo e Hábitos',
    weeklyWorkoutsLabel: 'Treinos semanais',
    todayCaloriesLabel: 'Calorias hoje',
    waterTodayLabel: 'Água hoje',
    bodyWeightLabel: 'Peso atual',
    latestEntryLabel: 'Último registro',
    todayMacrosTitle: 'Calorias e Macros de hoje',
    openDiaryLabel: 'Abrir diário',
    barcodeShortLabel: 'Código',
    volumeTrendTitle: 'Tendência de Volume de Treino',
    volumeTrendSubtitle: 'Sessões recentes registradas (carga total × repetições)',
    volumeChartName: 'Volume',
    noWorkoutsTitle: 'Nenhum treino registrado ainda',
    noWorkoutsDesc: 'Registre sua primeira sessão em Treinos para acompanhar a evolução de volume e frequência.',
    logWorkoutBtn: 'Registrar Treino',
    logMeasurementsTitle: 'Registrar Medidas',
    weightLabel: 'Peso',
    waistPlaceholder: 'Cintura (cm)',
    chestPlaceholder: 'Peito (cm)',
    armPlaceholder: 'Braço (cm)',
    waistShort: 'Cintura',
    chestShort: 'Peito',
    armShort: 'Braço',
    cardioPlaceholder: 'Marca de cardio (ex.: 5 km em 24:10)',
    saveMeasurementsBtn: 'Salvar Medidas',
    measurementHistoryTitle: 'Histórico de Peso e Medidas',
    observedOverTime: 'Evolução registrada ao longo do tempo',
    logTwoWeightsHint: 'Registre pelo menos dois pesos para visualizar o gráfico.',
    newBadgeUnlocked: 'Nova conquista desbloqueada!',
    habitUpdateError: 'Não foi possível atualizar o hábito.',
    measurementRequiredError: 'Informe pelo menos uma medida ou marca de cardio.',
    measurementSaveError: 'Não foi possível salvar as medidas.',
    fitnessGoals: {
      buildStrengthConsistency: 'Ganhar força e consistência',
      buildMuscle: 'Ganhar massa muscular',
      improveCardio: 'Melhorar resistência cardiovascular',
      improveMobility: 'Melhorar mobilidade e recuperação',
      manageWeight: 'Ganhar ou controlar peso corporal',
    },
    trainingLevels: {
      beginner: 'Iniciante',
      intermediate: 'Intermediário',
      advanced: 'Avançado',
    },
  },
  habits: {
    createHabitError: 'Não foi possível criar o hábito.',
    updateHabitError: 'Não foi possível atualizar o hábito.',
    deleteHabitError: 'Não foi possível excluir o hábito.',
    hydrationLogError: 'Não foi possível registrar a hidratação.',
    allDailyHabitsComplete: 'Todos os hábitos do dia concluídos!',
    todayOnlyBtn: 'Somente hoje',
    grid7dBtn: 'Grade 7d',
    freePlanLimitPrefix: 'Plano gratuito:',
    freePlanActiveHabitsSuffix: 'hábitos ativos.',
    unlimitedHabitsPro: 'Hábitos ilimitados no Pro',
    weeklyLabel: 'semanal',
  },
  calorieRing: {
    consumedOfPrefix: '',
    ofWord: 'de',
    kcalConsumedSuffix: 'kcal consumidas',
    kcalOver: 'kcal acima',
    kcalLeft: 'kcal rest.',
  },
  barcode: {
    sampleWaterLabel: 'Item de exemplo',
    sampleNutellaLabel: 'Nutella (exemplo)',
    sampleColaLabel: 'Coca-Cola 330ml',
    invalidCodeError: 'Digite um código de barras válido com 8 a 14 dígitos.',
    notFoundError: 'Código não encontrado na base alimentar. Você pode registrar as calorias manualmente abaixo.',
    cameraUnavailable: 'Câmera indisponível neste navegador. Digite os dígitos do código abaixo.',
    cameraDenied: 'Permissão da câmera negada ou indisponível. Digite o código manualmente abaixo.',
    foodLoggedNotice: 'Alimento registrado no diário.',
    productSavedNotice: 'Produto salvo.',
    saveEntryError: 'Não foi possível salvar.',
    modalAria: 'Leitor de código de barras',
    title: 'Leitor de Código de Barras Nutricional',
    subtitle: 'Escaneie embalagens com a câmera ou digite EAN / UPC',
    closeAria: 'Fechar',
    alignHint: 'Alinhe o código na moldura',
    flashlightAria: 'Lanterna',
    switchCameraAria: 'Trocar câmera',
    stopBtn: 'Parar',
    cameraIdleHint: 'Abra a câmera traseira para ler rótulos embalados em segundos.',
    openCameraBtn: 'Abrir câmera',
    manualPlaceholder: 'Ex.: 5449000000996 (8–14 dígitos)',
    lookupBtn: 'Buscar',
    tryCodeLabel: 'Testar código:',
    quickLogTitlePrefix: 'Registro rápido para #',
    productNamePlaceholder: 'Nome do produto',
    proteinPlaceholder: 'Proteína (g)',
    saveToDiaryBtn: 'Salvar no diário',
    scanNextBtn: 'Escanear outro',
    protShort: 'Prot',
    carbsShort: 'Carbs',
    fatShort: 'Gord.',
    amountConsumedLabel: 'Quantidade consumida (g / ml)',
    mealSlotLabel: 'Refeição',
    saveWord: 'Salvar',
  },
  nutrition: {
    aiVisionNote: 'A estimativa por visão e texto adapta-se automaticamente ao seu idioma. Revise os macros antes de salvar.',
    commaSeparatedHint: 'separados por vírgula',
    unableLogPlannedMeal: 'Não foi possível registrar a refeição planejada.',
    reportContentAria: 'Denunciar conteúdo / DMCA',
    weekdays: {
      Monday: 'Segunda-feira',
      Tuesday: 'Terça-feira',
      Wednesday: 'Quarta-feira',
      Thursday: 'Quinta-feira',
      Friday: 'Sexta-feira',
      Saturday: 'Sábado',
      Sunday: 'Domingo',
    },
    searchPanel: {
      heicUnsupported: 'Seu navegador não decodifica fotos HEIC diretamente. Mude a câmera para JPG ou escolha uma imagem JPEG/PNG.',
      imageFormatError: 'Não foi possível ler essa imagem. Selecione uma foto JPG, PNG ou WebP.',
      canvasUnavailable: 'Não foi possível processar a imagem neste dispositivo. Tente novamente.',
      analyzePhotoError: 'Não foi possível analisar a foto da refeição.',
      noFoodsInPhoto: 'Não identificamos alimentos claros na foto. Tente com mais luz ou descreva o prato abaixo.',
      noFoodsInText: 'Não foi possível identificar alimentos específicos. Adicione um pouco mais de detalhe.',
      takeOrChooseHint: 'Tire uma foto ou escolha da sua galeria',
      takePhotoBtn: 'Tirar foto',
      choosePhotoBtn: 'Escolher foto',
      scanBarcodeBtn: 'Escanear código de barras com câmera',
      loadingCatalog: 'Carregando catálogo...',
      inspectMatch: 'Ajustar',
      showMoreBtn: 'Mostrar mais',
      remainingSuffix: 'restantes',
      useMatch: 'Usar sugestão',
      manualFoodPlaceholder: 'ex.: Peito de Frango',
      retryAnalysis: 'Tentar análise novamente',
    },
    catalog: {
      saveCustomFoodError: 'Não foi possível salvar o alimento.',
      saveCustomRecipeError: 'Não foi possível salvar a receita.',
      logFoodError: 'Não foi possível registrar o alimento.',
      logRecipeError: 'Não foi possível registrar a receita.',
      loadingFoodCatalog: 'Carregando catálogo de alimentos...',
      loadingRecipeCatalog: 'Carregando catálogo de receitas...',
      updateFavoriteError: 'Não foi possível atualizar favorito.',
      deleteFoodError: 'Não foi possível excluir o alimento.',
      deleteRecipeError: 'Não foi possível excluir a receita.',
      addPlannerError: 'Não foi possível adicionar ao planejador.',
      freeLimitPrefix: 'Limite gratuito atingido:',
      customFoodsSuffix: 'alimentos próprios.',
      customRecipesSuffix: 'receitas próprias.',
      unlimitedLibraryPro: 'Biblioteca ilimitada no Pro',
    },
    diaryErrors: {
      deleteEntryError: 'Não foi possível excluir o alimento.',
      copyRepeatError: 'Não foi possível copiar ou repetir os itens.',
      clearEntriesError: 'Não foi possível limpar os registros.',
      logHydrationError: 'Não foi possível registrar a hidratação.',
      saveTargetsError: 'Não foi possível salvar as metas de macros.',
      saveMealPlanError: 'Não foi possível salvar no plano semanal.',
      deleteMealPlanError: 'Não foi possível excluir a refeição planejada.',
    },
    combos: {
      highProtein: 'Fechamento Rico em Proteína',
      balancedPlate: 'Prato Completo Balanceado',
      eveningRecovery: 'Combo Leve Noturno',
    },
  },
  nutritionAiErrors: {
    missingApiKey: 'GEMINI_API_KEY não configurada em Settings > Secrets para análise de fotos.',
    invalidApiKey: 'A chave da Gemini API é inválida ou sem permissão. Verifique Settings > Secrets.',
    rateLimit: 'Limite temporário de solicitações de IA atingido. Tente novamente em alguns segundos.',
    serviceUnavailable: 'O serviço de análise visual está temporariamente ocupado. Tente novamente em alguns segundos.',
    badImage: 'Não foi possível processar essa imagem. Tente outra foto JPG ou PNG nítida.',
    fallback: 'Não foi possível analisar a refeição agora.',
  },
  workouts: {
    todayWorkoutTitle: 'Treino de Hoje',
    workoutLoggedBanner: 'Treino registrado!',
    workoutPrBannerPrefix: 'Treino +',
    workoutPrSingular: 'Recorde!',
    workoutPrPlural: 'Recordes!',
    saveWorkoutError: 'Falha ao salvar o treino',
    localizedCatalogMatch: 'Equivalente localizado:',
    sessionsLabel: 'sessões',
    sessionsLoadingHistory: 'sessões · Carregando histórico...',
  },
  workoutCues: {
    byMotion: {
      'bench-press': ['Fixe as escápulas para baixo e para trás', 'Desça a barra em 2 segundos controlados', 'Empurre firme mantendo punhos neutros'],
      'incline-press': ['Mantenha o peito elevado no banco inclinado', 'Controle os cotovelos a 45° na descida', 'Estenda acima da parte superior do peito'],
      'chest-fly': ['Mantenha leve flexão fixa nos cotovelos', 'Sinta alongamento profundo no peitoral', 'Aproxime as mãos sem encolher os ombros'],
      pullup: ['Inicie pendurado ativando os dorsais', 'Aproxime o peito em direção à barra', 'Desça com controle sem balanço'],
      'lat-pulldown': ['Incline o tronco levemente (~15°)', 'Puxe a barra em direção à clavícula', 'Alongue os dorsais totalmente no topo'],
      'barbell-row': ['Mantenha a coluna neutra na flexão do quadril', 'Puxe a carga em direção às costelas baixas', 'Faça breve pausa no pico de contração'],
      'cable-row': ['Sente-se ereto com lombar estável', 'Junte as escápulas em cada repetição', 'Estenda os braços à frente com controle'],
      deadlift: ['Empurre o quadril para trás mantendo coluna neutra', 'Ative os dorsais mantendo a barra junto ao corpo', 'Finalize contraindo os glúteos no topo'],
      squat: ['Ative o core antes de dobrar joelhos e quadril', 'Mantenha calcanhares firmes no chão', 'Direcione os joelhos para fora ao subir'],
      lunge: ['Alinhe o joelho da frente sobre o pé', 'Desça com o tronco estável e controlado', 'Suba empurrando pelo calcanhar da frente'],
      'overhead-press': ['Contraia glúteos e abdômen para não arquear', 'Empurre verticalmente acima da cabeça', 'Alinhe os braços sobre os ombros no topo'],
      'lateral-raise': ['Mantenha os trapézios relaxados', 'Eleve os pesos em arco até a linha dos ombros', 'Controle a descida mantendo tensão'],
      'bicep-curl': ['Mantenha os cotovelos junto ao tronco', 'Suba sem balançar as costas', 'Contraia no topo e desça devagar'],
      'tricep-pushdown': ['Fixe os cotovelos ao lado do corpo', 'Estenda completamente os tríceps embaixo', 'Retorne com controle até 90°'],
      'overhead-tricep': ['Mantenha cotovelos apontando para cima/frente', 'Alongue os tríceps atrás da cabeça com controle', 'Estenda totalmente sem arquear a lombar'],
    },
    fallback: [
      'Controle a fase excêntrica com ritmo estável',
      'Estabilize o core e mantenha as articulações alinhadas',
      'Execute a amplitude completa com técnica limpa',
    ],
  },
};

const fr: PhysicalSuiteTranslations = {
  common: {
    todayWord: 'Auj.',
    loading: 'Chargement...',
    loadingHistory: 'Chargement de l’historique...',
    wkShort: 'sem',
    deleteItemPrefix: 'Supprimer',
    toggleHabitOn: 'Basculer',
    onDateWord: 'le',
    moreWord: 'plus',
  },
  page: {
    bodyHabitsTab: 'Corps & Habitudes',
    weeklyWorkoutsLabel: 'Séances hebdo',
    todayCaloriesLabel: 'Calories auj.',
    waterTodayLabel: 'Eau auj.',
    bodyWeightLabel: 'Poids actuel',
    latestEntryLabel: 'Dernière entrée',
    todayMacrosTitle: 'Calories & Macros du jour',
    openDiaryLabel: 'Ouvrir le journal',
    barcodeShortLabel: 'Code-barres',
    volumeTrendTitle: 'Tendance du volume d’entraînement',
    volumeTrendSubtitle: 'Dernières séances (charge × répétitions)',
    volumeChartName: 'Volume',
    noWorkoutsTitle: 'Aucune séance enregistrée',
    noWorkoutsDesc: 'Enregistrez votre première séance dans Entraînements pour suivre volume et fréquence.',
    logWorkoutBtn: 'Enregistrer une séance',
    logMeasurementsTitle: 'Enregistrer des mesures',
    weightLabel: 'Poids',
    waistPlaceholder: 'Tour de taille (cm)',
    chestPlaceholder: 'Poitrine (cm)',
    armPlaceholder: 'Bras (cm)',
    waistShort: 'Taille',
    chestShort: 'Poitrine',
    armShort: 'Bras',
    cardioPlaceholder: 'Repère cardio (ex. 5 km en 24:10)',
    saveMeasurementsBtn: 'Enregistrer les mesures',
    measurementHistoryTitle: 'Historique poids & mesures',
    observedOverTime: 'Évolution enregistrée',
    logTwoWeightsHint: 'Ajoutez au moins deux pesées pour afficher le graphique.',
    newBadgeUnlocked: 'Nouveau badge débloqué !',
    habitUpdateError: 'Impossible de mettre à jour l’habitude.',
    measurementRequiredError: 'Saisissez au moins une mesure ou un repère cardio.',
    measurementSaveError: 'Impossible d’enregistrer les mesures.',
    fitnessGoals: {
      buildStrengthConsistency: 'Gagner en force et régularité',
      buildMuscle: 'Prendre de la masse musculaire',
      improveCardio: 'Améliorer l’endurance cardio',
      improveMobility: 'Améliorer la mobilité et récupération',
      manageWeight: 'Prendre ou gérer le poids corporel',
    },
    trainingLevels: {
      beginner: 'Débutant',
      intermediate: 'Intermédiaire',
      advanced: 'Avancé',
    },
  },
  habits: {
    createHabitError: 'Impossible de créer l’habitude.',
    updateHabitError: 'Impossible de mettre à jour l’habitude.',
    deleteHabitError: 'Impossible de supprimer l’habitude.',
    hydrationLogError: 'Impossible d’enregistrer l’hydratation.',
    allDailyHabitsComplete: 'Toutes les habitudes du jour terminées !',
    todayOnlyBtn: 'Aujourd’hui',
    grid7dBtn: 'Grille 7j',
    freePlanLimitPrefix: 'Offre gratuite :',
    freePlanActiveHabitsSuffix: 'habitudes actives.',
    unlimitedHabitsPro: 'Habitudes illimitées avec Pro',
    weeklyLabel: 'hebdo',
  },
  calorieRing: {
    consumedOfPrefix: '',
    ofWord: 'sur',
    kcalConsumedSuffix: 'kcal consommées',
    kcalOver: 'kcal en trop',
    kcalLeft: 'kcal rest.',
  },
  barcode: {
    sampleWaterLabel: 'Article exemple',
    sampleNutellaLabel: 'Nutella (exemple)',
    sampleColaLabel: 'Coca-Cola 330ml',
    invalidCodeError: 'Saisissez un code-barres valide de 8 à 14 chiffres.',
    notFoundError: 'Code introuvable dans la base alimentaire. Saisissez les valeurs manuellement ci-dessous.',
    cameraUnavailable: 'Caméra indisponible dans ce navigateur. Saisissez les chiffres ci-dessous.',
    cameraDenied: 'Accès caméra refusé ou indisponible. Saisissez le code manuellement ci-dessous.',
    foodLoggedNotice: 'Aliment ajouté au journal.',
    productSavedNotice: 'Produit enregistré.',
    saveEntryError: 'Impossible d’enregistrer.',
    modalAria: 'Scanner de code-barres',
    title: 'Scanner nutritionnel',
    subtitle: 'Scannez les emballages ou saisissez EAN / UPC',
    closeAria: 'Fermer',
    alignHint: 'Alignez le code dans le cadre',
    flashlightAria: 'Lampe torche',
    switchCameraAria: 'Changer de caméra',
    stopBtn: 'Arrêter',
    cameraIdleHint: 'Activez la caméra arrière pour scanner vos produits en quelques secondes.',
    openCameraBtn: 'Ouvrir la caméra',
    manualPlaceholder: 'ex. 5449000000996 (8–14 chiffres)',
    lookupBtn: 'Chercher',
    tryCodeLabel: 'Tester un code :',
    quickLogTitlePrefix: 'Ajout rapide pour #',
    productNamePlaceholder: 'Nom du produit',
    proteinPlaceholder: 'Protéines (g)',
    saveToDiaryBtn: 'Enregistrer au journal',
    scanNextBtn: 'Scanner un autre',
    protShort: 'Prot',
    carbsShort: 'Gluc',
    fatShort: 'Lip',
    amountConsumedLabel: 'Quantité consommée (g / ml)',
    mealSlotLabel: 'Repas',
    saveWord: 'Enregistrer',
  },
  nutrition: {
    aiVisionNote: 'L’estimation par photo et texte s’adapte automatiquement à votre langue. Vérifiez les macros avant d’enregistrer.',
    commaSeparatedHint: 'séparés par virgule',
    unableLogPlannedMeal: 'Impossible d’enregistrer ce repas planifié.',
    reportContentAria: 'Signaler un contenu / DMCA',
    weekdays: {
      Monday: 'Lundi',
      Tuesday: 'Mardi',
      Wednesday: 'Mercredi',
      Thursday: 'Jeudi',
      Friday: 'Vendredi',
      Saturday: 'Samedi',
      Sunday: 'Dimanche',
    },
    searchPanel: {
      heicUnsupported: 'Votre navigateur ne lit pas directement les photos HEIC. Passez l’appareil photo en JPG ou choisissez une image JPEG/PNG.',
      imageFormatError: 'Impossible de lire cette image. Choisissez un fichier JPG, PNG ou WebP.',
      canvasUnavailable: 'Impossible de traiter l’image sur cet appareil. Réessayez.',
      analyzePhotoError: 'Impossible d’analyser la photo du repas.',
      noFoodsInPhoto: 'Aucun aliment clair détecté. Améliorez l’éclairage ou décrivez votre plat ci-dessous.',
      noFoodsInText: 'Impossible d’identifier des aliments précis. Ajoutez plus de détails.',
      takeOrChooseHint: 'Prenez une photo ou choisissez depuis la galerie',
      takePhotoBtn: 'Prendre une photo',
      choosePhotoBtn: 'Choisir une image',
      scanBarcodeBtn: 'Scanner un code-barres avec la caméra',
      loadingCatalog: 'Chargement du catalogue...',
      inspectMatch: 'Ajuster',
      showMoreBtn: 'Voir plus',
      remainingSuffix: 'restants',
      useMatch: 'Appliquer',
      manualFoodPlaceholder: 'ex. Blanc de poulet',
      retryAnalysis: 'Relancer l’analyse',
    },
    catalog: {
      saveCustomFoodError: 'Impossible d’enregistrer l’aliment.',
      saveCustomRecipeError: 'Impossible d’enregistrer la recette.',
      logFoodError: 'Impossible d’ajouter l’aliment.',
      logRecipeError: 'Impossible d’ajouter la recette.',
      loadingFoodCatalog: 'Chargement du catalogue alimentaire...',
      loadingRecipeCatalog: 'Chargement du catalogue de recettes...',
      updateFavoriteError: 'Impossible de mettre à jour le favori.',
      deleteFoodError: 'Impossible de supprimer l’aliment.',
      deleteRecipeError: 'Impossible de supprimer la recette.',
      addPlannerError: 'Impossible d’ajouter au planificateur.',
      freeLimitPrefix: 'Limite gratuite atteinte :',
      customFoodsSuffix: 'aliments personnalisés.',
      customRecipesSuffix: 'recettes personnalisées.',
      unlimitedLibraryPro: 'Bibliothèque illimitée avec Pro',
    },
    diaryErrors: {
      deleteEntryError: 'Impossible de supprimer l’entrée.',
      copyRepeatError: 'Impossible de copier ou répéter les éléments.',
      clearEntriesError: 'Impossible de vider les entrées.',
      logHydrationError: 'Impossible d’enregistrer l’hydratation.',
      saveTargetsError: 'Impossible d’enregistrer les objectifs macros.',
      saveMealPlanError: 'Impossible d’enregistrer le repas planifié.',
      deleteMealPlanError: 'Impossible de supprimer le repas planifié.',
    },
    combos: {
      highProtein: 'Finition riche en protéines',
      balancedPlate: 'Assiette complète équilibrée',
      eveningRecovery: 'Combo léger du soir',
    },
  },
  nutritionAiErrors: {
    missingApiKey: 'GEMINI_API_KEY n’est pas définie dans Settings > Secrets.',
    invalidApiKey: 'Clé Gemini API invalide ou sans autorisation. Vérifiez Settings > Secrets.',
    rateLimit: 'Quota temporaire de requêtes IA atteint. Réessayez dans quelques secondes.',
    serviceUnavailable: 'Service d’analyse visuelle temporairement saturé. Réessayez dans quelques secondes.',
    badImage: 'Impossible de traiter cette image. Essayez une photo JPG ou PNG plus nette.',
    fallback: 'Impossible d’analyser ce repas pour le moment.',
  },
  workouts: {
    todayWorkoutTitle: 'Séance du jour',
    workoutLoggedBanner: 'Séance enregistrée !',
    workoutPrBannerPrefix: 'Séance +',
    workoutPrSingular: 'Record !',
    workoutPrPlural: 'Records !',
    saveWorkoutError: 'Échec de l’enregistrement de la séance',
    localizedCatalogMatch: 'Équivalent catalogue :',
    sessionsLabel: 'séances',
    sessionsLoadingHistory: 'séances · Chargement de l’historique...',
  },
  workoutCues: {
    byMotion: {
      'bench-press': ['Fixez les omoplates en bas et en arrière', 'Descendez la barre en 2 secondes contrôlées', 'Poussez droit avec poignets verrouillés'],
      'incline-press': ['Gardez la poitrine haute sur le banc incliné', 'Contrôlez les coudes à 45° à la descente', 'Verrouillez au-dessus du haut des pectoraux'],
      'chest-fly': ['Gardez une légère flexion fixe des coudes', 'Ressentez l’étirement profond des pectoraux', 'Rapprochez les mains sans hausser les épaules'],
      pullup: ['Démarrez suspendu en activant les dorsaux', 'Montez la poitrine vers la barre', 'Redescendez sans élan'],
      'lat-pulldown': ['Inclinez légèrement le buste (~15°)', 'Tirez vers le haut de la clavicule', 'Étirez complètement les dorsaux en haut'],
      'barbell-row': ['Gardez le dos neutre en charnière de hanche', 'Tirez vers les côtes basses / le nombril', 'Marquez une courte pause en contraction'],
      'cable-row': ['Asseyez-vous droit avec dos gainé', 'Resserrez les omoplates à chaque répétition', 'Tendez les bras devant avec contrôle'],
      deadlift: ['Poussez les hanches en arrière, tibias verticaux', 'Engagez les dorsaux pour garder la barre proche', 'Verrouillez en serrant les fessiers en haut'],
      squat: ['Gainez le tronc avant de fléchir', 'Gardez les talons à plat au sol', 'Poussez les genoux vers l’extérieur en montant'],
      lunge: ['Gardez le genou avant aligné sur le pied', 'Descendez le genou arrière avec contrôle', 'Poussez via le talon avant'],
      'overhead-press': ['Contractez fessiers et abdos pour éviter de cambrer', 'Poussez verticalement au-dessus de la tête', 'Verrouillez les bras au-dessus des épaules'],
      'lateral-raise': ['Relâchez les trapèzes loin des oreilles', 'Élevez en arc jusqu’à hauteur d’épaule', 'Contrôlez la descente sous tension'],
      'bicep-curl': ['Collez les coudes près des côtes', 'Montez sans balancer le dos', 'Contractez en haut et descendez lentement'],
      'tricep-pushdown': ['Gardez les coudes fixes contre les flancs', 'Tendez complètement les bras en bas', 'Revenez à 90° avec contrôle'],
      'overhead-tricep': ['Pointez les coudes vers le haut et l’avant', 'Étirez les triceps derrière la tête', 'Tendez sans cambrer le bas du dos'],
    },
    fallback: [
      'Contrôlez la phase excentrique avec un tempo régulier',
      'Gainez le tronc et gardez les articulations alignées',
      'Privilégiez une amplitude complète et propre',
    ],
  },
};

const de: PhysicalSuiteTranslations = {
  common: {
    todayWord: 'Heute',
    loading: 'Lädt...',
    loadingHistory: 'Verlauf wird geladen...',
    wkShort: 'Wo.',
    deleteItemPrefix: 'Löschen',
    toggleHabitOn: 'Umschalten',
    onDateWord: 'am',
    moreWord: 'mehr',
  },
  page: {
    bodyHabitsTab: 'Körper & Gewohnheiten',
    weeklyWorkoutsLabel: 'Workouts / Woche',
    todayCaloriesLabel: 'Kalorien heute',
    waterTodayLabel: 'Wasser heute',
    bodyWeightLabel: 'Körpergewicht',
    latestEntryLabel: 'Letzter Eintrag',
    todayMacrosTitle: 'Kalorien & Makros heute',
    openDiaryLabel: 'Tagebuch öffnen',
    barcodeShortLabel: 'Barcode',
    volumeTrendTitle: 'Trainingsvolumen-Trend',
    volumeTrendSubtitle: 'Letzte protokollierte Einheiten (Last × Wdh.)',
    volumeChartName: 'Volumen',
    noWorkoutsTitle: 'Noch keine Workouts erfasst',
    noWorkoutsDesc: 'Erfasse deine erste Einheit unter Workouts, um Volumen und Frequenz zu verfolgen.',
    logWorkoutBtn: 'Workout erfassen',
    logMeasurementsTitle: 'Maße erfassen',
    weightLabel: 'Gewicht',
    waistPlaceholder: 'Taille (cm)',
    chestPlaceholder: 'Brust (cm)',
    armPlaceholder: 'Arm (cm)',
    waistShort: 'Taille',
    chestShort: 'Brust',
    armShort: 'Arm',
    cardioPlaceholder: 'Cardio-Benchmark (z. B. 5 km in 24:10)',
    saveMeasurementsBtn: 'Maße speichern',
    measurementHistoryTitle: 'Gewichts- & Maßverlauf',
    observedOverTime: 'Erfasste Entwicklung',
    logTwoWeightsHint: 'Erfasse mindestens zwei Gewichtswerte für den Trend.',
    newBadgeUnlocked: 'Neues Abzeichen freigeschaltet!',
    habitUpdateError: 'Gewohnheit konnte nicht aktualisiert werden.',
    measurementRequiredError: 'Gib mindestens ein Maß oder eine Cardio-Marke ein.',
    measurementSaveError: 'Maße konnten nicht gespeichert werden.',
    fitnessGoals: {
      buildStrengthConsistency: 'Kraft & Konstanz aufbauen',
      buildMuscle: 'Muskelmasse aufbauen',
      improveCardio: 'Herz-Kreislauf-Ausdauer verbessern',
      improveMobility: 'Mobilität & Regeneration verbessern',
      manageWeight: 'Körpergewicht aufbauen oder steuern',
    },
    trainingLevels: {
      beginner: 'Anfänger',
      intermediate: 'Fortgeschritten',
      advanced: 'Profi',
    },
  },
  habits: {
    createHabitError: 'Gewohnheit konnte nicht erstellt werden.',
    updateHabitError: 'Gewohnheit konnte nicht aktualisiert werden.',
    deleteHabitError: 'Gewohnheit konnte nicht gelöscht werden.',
    hydrationLogError: 'Flüssigkeit konnte nicht erfasst werden.',
    allDailyHabitsComplete: 'Alle heutigen Gewohnheiten erledigt!',
    todayOnlyBtn: 'Nur heute',
    grid7dBtn: '7T-Raster',
    freePlanLimitPrefix: 'Gratis-Tarif:',
    freePlanActiveHabitsSuffix: 'aktive Gewohnheiten.',
    unlimitedHabitsPro: 'Unbegrenzte Gewohnheiten mit Pro',
    weeklyLabel: 'wöchentlich',
  },
  calorieRing: {
    consumedOfPrefix: '',
    ofWord: 'von',
    kcalConsumedSuffix: 'kcal aufgenommen',
    kcalOver: 'kcal über Ziel',
    kcalLeft: 'kcal übrig',
  },
  barcode: {
    sampleWaterLabel: 'Beispielprodukt',
    sampleNutellaLabel: 'Nutella (Beispiel)',
    sampleColaLabel: 'Coca-Cola 330ml',
    invalidCodeError: 'Gib einen gültigen Barcode mit 8 bis 14 Ziffern ein.',
    notFoundError: 'Barcode nicht gefunden. Du kannst die Nährwerte unten manuell erfassen.',
    cameraUnavailable: 'Kamera in diesem Browser nicht verfügbar. Gib die Ziffern unten ein.',
    cameraDenied: 'Kamerazugriff verweigert oder nicht verfügbar. Code bitte unten eingeben.',
    foodLoggedNotice: 'Eintrag im Tagebuch gespeichert.',
    productSavedNotice: 'Produkt gespeichert.',
    saveEntryError: 'Konnte nicht gespeichert werden.',
    modalAria: 'Barcode-Scanner',
    title: 'Nährwert-Barcode-Scanner',
    subtitle: 'Verpackungen per Kamera scannen oder EAN / UPC eingeben',
    closeAria: 'Schließen',
    alignHint: 'Barcode im Rahmen ausrichten',
    flashlightAria: 'Taschenlampe',
    switchCameraAria: 'Kamera wechseln',
    stopBtn: 'Stopp',
    cameraIdleHint: 'Öffne die Rückkamera, um Etiketten in Sekunden zu scannen.',
    openCameraBtn: 'Kamera öffnen',
    manualPlaceholder: 'z. B. 5449000000996 (8–14 Ziffern)',
    lookupBtn: 'Suchen',
    tryCodeLabel: 'Testcode:',
    quickLogTitlePrefix: 'Schnellerfassung für #',
    productNamePlaceholder: 'Produktname',
    proteinPlaceholder: 'Protein (g)',
    saveToDiaryBtn: 'Im Tagebuch speichern',
    scanNextBtn: 'Weiter scannen',
    protShort: 'Prot',
    carbsShort: 'KH',
    fatShort: 'Fett',
    amountConsumedLabel: 'Verzehrte Menge (g / ml)',
    mealSlotLabel: 'Mahlzeit',
    saveWord: 'Speichern',
  },
  nutrition: {
    aiVisionNote: 'Die KI-Analyse per Foto und Text passt sich automatisch deiner Sprache an. Prüfe die Makros vor dem Speichern.',
    commaSeparatedHint: 'kommagetrennt',
    unableLogPlannedMeal: 'Geplante Mahlzeit konnte nicht erfasst werden.',
    reportContentAria: 'Inhalt melden / DMCA',
    weekdays: {
      Monday: 'Montag',
      Tuesday: 'Dienstag',
      Wednesday: 'Mittwoch',
      Thursday: 'Donnerstag',
      Friday: 'Freitag',
      Saturday: 'Samstag',
      Sunday: 'Sonntag',
    },
    searchPanel: {
      heicUnsupported: 'Dein Browser unterstützt HEIC-Fotos nicht direkt. Stelle die Kamera auf JPG um oder wähle ein JPEG/PNG-Bild.',
      imageFormatError: 'Bildformat nicht lesbar. Bitte wähle JPG, PNG oder WebP.',
      canvasUnavailable: 'Bild konnte auf diesem Gerät nicht verarbeitet werden. Bitte erneut versuchen.',
      analyzePhotoError: 'Mahlzeitenfoto konnte nicht analysiert werden.',
      noFoodsInPhoto: 'Keine klaren Lebensmittel erkannt. Bessere Beleuchtung nutzen oder Gericht unten beschreiben.',
      noFoodsInText: 'Keine konkreten Lebensmittel erkannt. Bitte etwas genauer beschreiben.',
      takeOrChooseHint: 'Foto aufnehmen oder aus der Galerie wählen',
      takePhotoBtn: 'Foto aufnehmen',
      choosePhotoBtn: 'Bild wählen',
      scanBarcodeBtn: 'Barcode per Kamera scannen',
      loadingCatalog: 'Katalog wird geladen...',
      inspectMatch: 'Anpassen',
      showMoreBtn: 'Mehr anzeigen',
      remainingSuffix: 'übrig',
      useMatch: 'Übernehmen',
      manualFoodPlaceholder: 'z. B. Hähnchenbrust',
      retryAnalysis: 'Analyse wiederholen',
    },
    catalog: {
      saveCustomFoodError: 'Eigenes Lebensmittel konnte nicht gespeichert werden.',
      saveCustomRecipeError: 'Rezept konnte nicht gespeichert werden.',
      logFoodError: 'Lebensmittel konnte nicht erfasst werden.',
      logRecipeError: 'Rezept konnte nicht erfasst werden.',
      loadingFoodCatalog: 'Lebensmittelkatalog wird geladen...',
      loadingRecipeCatalog: 'Rezeptkatalog wird geladen...',
      updateFavoriteError: 'Favorit konnte nicht aktualisiert werden.',
      deleteFoodError: 'Lebensmittel konnte nicht gelöscht werden.',
      deleteRecipeError: 'Rezept konnte nicht gelöscht werden.',
      addPlannerError: 'Konnte nicht zum Wochenplaner hinzugefügt werden.',
      freeLimitPrefix: 'Gratis-Limit erreicht:',
      customFoodsSuffix: 'eigene Lebensmittel.',
      customRecipesSuffix: 'eigene Rezepte.',
      unlimitedLibraryPro: 'Unbegrenzte Bibliothek mit Pro',
    },
    diaryErrors: {
      deleteEntryError: 'Eintrag konnte nicht gelöscht werden.',
      copyRepeatError: 'Einträge konnten nicht kopiert oder wiederholt werden.',
      clearEntriesError: 'Einträge konnten nicht geleert werden.',
      logHydrationError: 'Flüssigkeit konnte nicht erfasst werden.',
      saveTargetsError: 'Makroziele konnten nicht gespeichert werden.',
      saveMealPlanError: 'Geplante Mahlzeit konnte nicht gespeichert werden.',
      deleteMealPlanError: 'Geplante Mahlzeit konnte nicht gelöscht werden.',
    },
    combos: {
      highProtein: 'Proteinreicher Abschluss',
      balancedPlate: 'Ausgewogener Vollwert-Teller',
      eveningRecovery: 'Leichte Abend-Kombi',
    },
  },
  nutritionAiErrors: {
    missingApiKey: 'GEMINI_API_KEY fehlt unter Settings > Secrets.',
    invalidApiKey: 'Gemini API-Schlüssel ungültig oder ohne Berechtigung. Prüfe Settings > Secrets.',
    rateLimit: 'Temporäres KI-Anfragelimit erreicht. Bitte in wenigen Sekunden erneut versuchen.',
    serviceUnavailable: 'Der Bildanalysedienst ist vorübergehend ausgelastet. Bitte gleich erneut versuchen.',
    badImage: 'Bild konnte nicht verarbeitet werden. Bitte ein klareres JPG oder PNG wählen.',
    fallback: 'Mahlzeit konnte gerade nicht analysiert werden.',
  },
  workouts: {
    todayWorkoutTitle: 'Heutiges Workout',
    workoutLoggedBanner: 'Workout erfasst!',
    workoutPrBannerPrefix: 'Workout +',
    workoutPrSingular: 'Rekord!',
    workoutPrPlural: 'Rekorde!',
    saveWorkoutError: 'Workout konnte nicht gespeichert werden',
    localizedCatalogMatch: 'Katalog-Treffer:',
    sessionsLabel: 'Einheiten',
    sessionsLoadingHistory: 'Einheiten · Verlauf wird geladen...',
  },
  workoutCues: {
    byMotion: {
      'bench-press': ['Schulterblätter nach unten und hinten fixieren', 'Stange 2 Sekunden kontrolliert absenken', 'Mit stabilen Handgelenken sauber hochdrücken'],
      'incline-press': ['Brustkorb auf der Schrägbank angehoben halten', 'Ellbogen im 45°-Winkel absenken', 'Über der oberen Brust ausstrecken'],
      'chest-fly': ['Ellbogen leicht und konstant gebeugt halten', 'Tiefe Dehnung in der Brust spüren', 'Ohne Schulterzucken zusammenführen'],
      pullup: ['Aus dem vollen Hang mit aktiven Lats starten', 'Brust Richtung Stange ziehen', 'Ohne Schwung kontrolliert ablassen'],
      'lat-pulldown': ['Oberkörper leicht zurücklehnen (~15°)', 'Stange zum oberen Schlüsselbein ziehen', 'Lats oben vollständig dehnen'],
      'barbell-row': ['Neutrale Wirbelsäule in der Hüftbeuge halten', 'Gewicht zu den unteren Rippen/Bauchnabel ziehen', 'Oben kurz in voller Spannung pausieren'],
      'cable-row': ['Aufrecht sitzen mit stabiler Lendenwirbelsäule', 'Schulterblätter bei jeder Wdh. zusammenziehen', 'Arme kontrolliert nach vorn strecken'],
      deadlift: ['Hüfte nach hinten schieben, Schienbeine vertikal', 'Lats aktivieren, Stange eng am Körper halten', 'Oben mit festem Gesäß aufrichten'],
      squat: ['Rumpf vor Knie- und Hüftbeugung anspannen', 'Fersen flach auf dem Boden lassen', 'Knie beim Aufstehen nach außen drücken'],
      lunge: ['Vorderes Knie sauber über dem Fuß führen', 'Hinteres Knie ruhig zum Boden senken', 'Über vordere Ferse und Gesäß hochdrücken'],
      'overhead-press': ['Gesäß und Bauch anspannen gegen Hohlkreuz', 'Senkrecht über Kopf drücken', 'Arme oben direkt über Schultern ausrichten'],
      'lateral-raise': ['Trapezmuskel locker unten halten', 'Gewichte bogenförmig bis Schulterhöhe heben', 'Absenken sauber unter Spannung kontrollieren'],
      'bicep-curl': ['Oberarme ruhig an den Rippen halten', 'Ohne Schwung aus dem Rücken beugen', 'Oben anspannen und langsam ablassen'],
      'tricep-pushdown': ['Ellbogen seitlich am Körper fixieren', 'Unten komplett in den Trizeps strecken', 'Kontrolliert bis 90° zurückführen'],
      'overhead-tricep': ['Ellbogen nach oben/vorne richten', 'Trizeps hinter dem Kopf sauber dehnen', 'Vollständig ohne Hohlkreuz strecken'],
    },
    fallback: [
      'Exzentrische Phase mit ruhigem Tempo kontrollieren',
      'Rumpf stabilisieren und Gelenke sauber ausrichten',
      'Vollen, wiederholbaren Bewegungsumfang nutzen',
    ],
  },
};

const it: PhysicalSuiteTranslations = {
  common: {
    todayWord: 'Oggi',
    loading: 'Caricamento...',
    loadingHistory: 'Caricamento cronologia...',
    wkShort: 'sett',
    deleteItemPrefix: 'Elimina',
    toggleHabitOn: 'Attiva/disattiva',
    onDateWord: 'il',
    moreWord: 'altro',
  },
  page: {
    bodyHabitsTab: 'Corpo e Abitudini',
    weeklyWorkoutsLabel: 'Allenamenti sett.',
    todayCaloriesLabel: 'Calorie oggi',
    waterTodayLabel: 'Acqua oggi',
    bodyWeightLabel: 'Peso attuale',
    latestEntryLabel: 'Ultimo dato',
    todayMacrosTitle: 'Calorie e Macro di oggi',
    openDiaryLabel: 'Apri diario',
    barcodeShortLabel: 'Codice',
    volumeTrendTitle: 'Trend Volume di Allenamento',
    volumeTrendSubtitle: 'Sessioni recenti registrate (carico × ripetizioni)',
    volumeChartName: 'Volume',
    noWorkoutsTitle: 'Nessun allenamento registrato',
    noWorkoutsDesc: 'Registra la prima sessione in Allenamenti per monitorare volume e frequenza.',
    logWorkoutBtn: 'Registra Allenamento',
    logMeasurementsTitle: 'Registra Misure',
    weightLabel: 'Peso',
    waistPlaceholder: 'Vita (cm)',
    chestPlaceholder: 'Petto (cm)',
    armPlaceholder: 'Braccio (cm)',
    waistShort: 'Vita',
    chestShort: 'Petto',
    armShort: 'Braccio',
    cardioPlaceholder: 'Test cardio (es. 5 km in 24:10)',
    saveMeasurementsBtn: 'Salva Misure',
    measurementHistoryTitle: 'Storico Peso e Misure',
    observedOverTime: 'Valori osservati nel tempo',
    logTwoWeightsHint: 'Registra almeno due pesate per vedere il grafico.',
    newBadgeUnlocked: 'Nuovo traguardo sbloccato!',
    habitUpdateError: 'Impossibile aggiornare l’abitudine.',
    measurementRequiredError: 'Inserisci almeno una misura o un dato cardio.',
    measurementSaveError: 'Impossibile salvare le misure.',
    fitnessGoals: {
      buildStrengthConsistency: 'Aumentare forza e costanza',
      buildMuscle: 'Aumentare massa muscolare',
      improveCardio: 'Migliorare resistenza cardio',
      improveMobility: 'Migliorare mobilità e recupero',
      manageWeight: 'Aumentare o gestire il peso',
    },
    trainingLevels: {
      beginner: 'Principiante',
      intermediate: 'Intermedio',
      advanced: 'Avanzato',
    },
  },
  habits: {
    createHabitError: 'Impossibile creare l’abitudine.',
    updateHabitError: 'Impossibile aggiornare l’abitudine.',
    deleteHabitError: 'Impossibile eliminare l’abitudine.',
    hydrationLogError: 'Impossibile registrare l’idratazione.',
    allDailyHabitsComplete: 'Tutte le abitudini di oggi completate!',
    todayOnlyBtn: 'Solo oggi',
    grid7dBtn: 'Griglia 7g',
    freePlanLimitPrefix: 'Piano gratuito:',
    freePlanActiveHabitsSuffix: 'abitudini attive.',
    unlimitedHabitsPro: 'Abitudini illimitate con Pro',
    weeklyLabel: 'settimanale',
  },
  calorieRing: {
    consumedOfPrefix: '',
    ofWord: 'su',
    kcalConsumedSuffix: 'kcal consumate',
    kcalOver: 'kcal in più',
    kcalLeft: 'kcal rim.',
  },
  barcode: {
    sampleWaterLabel: 'Prodotto di esempio',
    sampleNutellaLabel: 'Nutella (esempio)',
    sampleColaLabel: 'Coca-Cola 330ml',
    invalidCodeError: 'Inserisci un codice a barre valido di 8-14 cifre.',
    notFoundError: 'Codice non trovato nel database. Puoi registrare i valori manualmente qui sotto.',
    cameraUnavailable: 'Fotocamera non disponibile in questo browser. Inserisci le cifre sotto.',
    cameraDenied: 'Permesso fotocamera negato o non disponibile. Inserisci il codice sotto.',
    foodLoggedNotice: 'Alimento aggiunto al diario.',
    productSavedNotice: 'Prodotto salvato.',
    saveEntryError: 'Impossibile salvare.',
    modalAria: 'Scanner codice a barre',
    title: 'Scanner Nutrizionale',
    subtitle: 'Scansiona confezioni con fotocamera o inserisci EAN / UPC',
    closeAria: 'Chiudi',
    alignHint: 'Allinea il codice nel riquadro',
    flashlightAria: 'Torcia',
    switchCameraAria: 'Cambia fotocamera',
    stopBtn: 'Ferma',
    cameraIdleHint: 'Apri la fotocamera posteriore per leggere etichette in pochi secondi.',
    openCameraBtn: 'Apri fotocamera',
    manualPlaceholder: 'es. 5449000000996 (8–14 cifre)',
    lookupBtn: 'Cerca',
    tryCodeLabel: 'Prova codice:',
    quickLogTitlePrefix: 'Registro rapido per #',
    productNamePlaceholder: 'Nome prodotto',
    proteinPlaceholder: 'Proteine (g)',
    saveToDiaryBtn: 'Salva nel diario',
    scanNextBtn: 'Scansiona altro',
    protShort: 'Prot',
    carbsShort: 'Carb',
    fatShort: 'Grassi',
    amountConsumedLabel: 'Quantità consumata (g / ml)',
    mealSlotLabel: 'Pasto',
    saveWord: 'Salva',
  },
  nutrition: {
    aiVisionNote: 'La stima AI da foto e testo si adatta automaticamente alla lingua scelta. Controlla i macro prima di salvare.',
    commaSeparatedHint: 'separati da virgola',
    unableLogPlannedMeal: 'Impossibile registrare il pasto pianificato.',
    reportContentAria: 'Segnala contenuto / DMCA',
    weekdays: {
      Monday: 'Lunedì',
      Tuesday: 'Martedì',
      Wednesday: 'Mercoledì',
      Thursday: 'Giovedì',
      Friday: 'Venerdì',
      Saturday: 'Sabato',
      Sunday: 'Domenica',
    },
    searchPanel: {
      heicUnsupported: 'Il browser non supporta foto HEIC dirette. Imposta la fotocamera su JPG o scegli JPEG/PNG.',
      imageFormatError: 'Impossibile leggere questa immagine. Seleziona JPG, PNG o WebP.',
      canvasUnavailable: 'Impossibile elaborare l’immagine su questo dispositivo. Riprova.',
      analyzePhotoError: 'Impossibile analizzare la foto del pasto.',
      noFoodsInPhoto: 'Nessun alimento chiaro individuato. Prova con più luce o descrivi il piatto qui sotto.',
      noFoodsInText: 'Impossibile identificare alimenti specifici. Aggiungi maggiori dettagli.',
      takeOrChooseHint: 'Scatta una foto o scegli dalla galleria',
      takePhotoBtn: 'Scatta foto',
      choosePhotoBtn: 'Scegli foto',
      scanBarcodeBtn: 'Scansiona codice a barre con fotocamera',
      loadingCatalog: 'Caricamento catalogo...',
      inspectMatch: 'Adatta',
      showMoreBtn: 'Mostra altro',
      remainingSuffix: 'rimanenti',
      useMatch: 'Usa risultato',
      manualFoodPlaceholder: 'es. Petto di pollo',
      retryAnalysis: 'Riprova analisi',
    },
    catalog: {
      saveCustomFoodError: 'Impossibile salvare l’alimento.',
      saveCustomRecipeError: 'Impossibile salvare la ricetta.',
      logFoodError: 'Impossibile registrare l’alimento.',
      logRecipeError: 'Impossibile registrare la ricetta.',
      loadingFoodCatalog: 'Caricamento catalogo alimenti...',
      loadingRecipeCatalog: 'Caricamento catalogo ricette...',
      updateFavoriteError: 'Impossibile aggiornare i preferiti.',
      deleteFoodError: 'Impossibile eliminare l’alimento.',
      deleteRecipeError: 'Impossibile eliminare la ricetta.',
      addPlannerError: 'Impossibile aggiungere al pianificatore.',
      freeLimitPrefix: 'Limite gratuito raggiunto:',
      customFoodsSuffix: 'alimenti personali.',
      customRecipesSuffix: 'ricette personali.',
      unlimitedLibraryPro: 'Libreria illimitata con Pro',
    },
    diaryErrors: {
      deleteEntryError: 'Impossibile eliminare l’alimento.',
      copyRepeatError: 'Impossibile copiare o ripetere gli elementi.',
      clearEntriesError: 'Impossibile svuotare le voci.',
      logHydrationError: 'Impossibile registrare l’idratazione.',
      saveTargetsError: 'Impossibile salvare gli obiettivi macro.',
      saveMealPlanError: 'Impossibile salvare nel piano settimanale.',
      deleteMealPlanError: 'Impossibile eliminare il pasto pianificato.',
    },
    combos: {
      highProtein: 'Chiusura Alta in Proteine',
      balancedPlate: 'Piatto Completo Bilanciato',
      eveningRecovery: 'Mix Leggero Serale',
    },
  },
  nutritionAiErrors: {
    missingApiKey: 'GEMINI_API_KEY non impostata in Settings > Secrets.',
    invalidApiKey: 'Chiave Gemini API non valida o senza permessi. Controlla Settings > Secrets.',
    rateLimit: 'Limite temporaneo di richieste AI raggiunto. Riprova tra qualche secondo.',
    serviceUnavailable: 'Servizio di analisi visiva temporaneamente occupato. Riprova tra qualche secondo.',
    badImage: 'Impossibile elaborare l’immagine. Prova con un’altra foto JPG o PNG chiara.',
    fallback: 'Impossibile analizzare il pasto al momento.',
  },
  workouts: {
    todayWorkoutTitle: 'Allenamento di oggi',
    workoutLoggedBanner: 'Allenamento registrato!',
    workoutPrBannerPrefix: 'Allenamento +',
    workoutPrSingular: 'Record!',
    workoutPrPlural: 'Record!',
    saveWorkoutError: 'Salvataggio allenamento non riuscito',
    localizedCatalogMatch: 'Risultato catalogo:',
    sessionsLabel: 'sessioni',
    sessionsLoadingHistory: 'sessioni · Caricamento cronologia...',
  },
  workoutCues: {
    byMotion: {
      'bench-press': ['Blocca le scapole indietro e in basso', 'Scendi con il bilanciere in 2 secondi controllati', 'Spingi dritto con polsi neutri'],
      'incline-press': ['Mantieni il petto alto sulla panca inclinata', 'Controlla i gomiti a 45° in discesa', 'Estendi sopra il petto alto'],
      'chest-fly': ['Mantieni una leggera flessione fissa ai gomiti', 'Cerca allungamento profondo del pettorale', 'Avvicina le mani senza alzare le spalle'],
      pullup: ['Parti da braccia tese attivando i dorsali', 'Porta il petto verso la sbarra', 'Scendi con controllo senza slancio'],
      'lat-pulldown': ['Inclina leggermente il busto (~15°)', 'Tira verso la parte alta del petto', 'Allunga completamente i dorsali in alto'],
      'barbell-row': ['Mantieni la schiena neutra in cerniera d’anca', 'Tira verso le coste basse o l’ombelico', 'Breve pausa in contrazione'],
      'cable-row': ['Siedi dritto con zona lombare stabile', 'Unisci le scapole a ogni ripetizione', 'Stendi le braccia in avanti con controllo'],
      deadlift: ['Porta i fianchi indietro con tibie verticali', 'Attiva i dorsali tenendo il bilanciere vicino', 'Chiudi contraendo i glutei in alto'],
      squat: ['Attiva il core prima di piegare ginocchia e fianchi', 'Mantieni i talloni a terra', 'Spingi le ginocchia verso l’esterno in risalita'],
      lunge: ['Allinea il ginocchio anteriore sopra il piede', 'Scendi con controllo tenendo il busto eretto', 'Risali spingendo dal tallone anteriore'],
      'overhead-press': ['Contrai glutei e addome per non inarcare', 'Spingi verticalmente sopra la testa', 'Allinea le braccia sopra le spalle in alto'],
      'lateral-raise': ['Mantieni i trapezi rilassati in basso', 'Solleva ad arco fino all’altezza spalle', 'Controlla la discesa mantenendo tensione'],
      'bicep-curl': ['Tieni i gomiti aderenti ai fianchi', 'Solleva senza dondolare la schiena', 'Contrai in alto e scendi lentamente'],
      'tricep-pushdown': ['Blocca i gomiti lungo i fianchi', 'Estendi completamente i tricipiti in basso', 'Risali con controllo fino a 90°'],
      'overhead-tricep': ['Punta i gomiti verso l’alto e in avanti', 'Allunga i tricipiti dietro la testa', 'Estendi senza inarcare la schiena'],
    },
    fallback: [
      'Controlla la fase eccentrica con ritmo costante',
      'Stabilizza il core e allinea le articolazioni',
      'Mantieni un’escursione articolare completa e pulita',
    ],
  },
};

const bundles: Record<AppLanguage, PhysicalSuiteTranslations> = { es, en, pt, fr, de, it };

export function getPhysicalSuiteTranslations(language: AppLanguage | string = 'en'): PhysicalSuiteTranslations {
  if (language in bundles) {
    return bundles[language as AppLanguage];
  }
  return bundles.en;
}
