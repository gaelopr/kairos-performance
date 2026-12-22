import type { AppLanguage } from '../../types/domain.ts';

export interface EconomicUpgradeCopy {
  quickBar: {
    title: string;
    expense: string;
    income: string;
    amountPh: string;
    notePh: string;
    save: string;
    saving: string;
    importBtn: string;
    savedPrefix: string;
  };
  forecast: {
    title: string;
    subtitle: string;
    currentPace: string;
    optimizedPlan: string;
    monthlyBoost: string;
    projectedIn: string;
    monthsShort: string;
    incomeDelta: string;
    expenseTrim: string;
    annualReturn: string;
    horizonLabel: string;
    savingsRateLabel: string;
    nextMilestone: string;
    reachedIn: string;
    beyondHorizon: string;
    deltaVsPace: string;
    reset: string;
    baseNote: string;
  };
  importModal: {
    title: string;
    subtitle: string;
    tabReceipt: string;
    tabCsv: string;
    uploadReceiptLabel: string;
    uploadReceiptHint: string;
    scanning: string;
    scanBtn: string;
    uploadCsvLabel: string;
    pasteCsvLabel: string;
    pasteCsvPh: string;
    parseCsvBtn: string;
    previewTitle: string;
    selectedCount: string;
    duplicateTag: string;
    inflowLabel: string;
    outflowLabel: string;
    importBtn: string;
    importing: string;
    cancel: string;
    emptyPreview: string;
    noRowsFound: string;
    importedNotice: string;
    errorReceipt: string;
    selectAll: string;
    deselectAll: string;
    colDate: string;
    colDesc: string;
    colCategory: string;
    colAmount: string;
    merchantDetected: string;
  };
  goalsExtra: {
    filterAll: string;
    filterActive: string;
    filterCompleted: string;
    milestonesLabel: string;
    daysLeft: string;
    dueToday: string;
    overdue: string;
    roadmapEmpty: string;
  };
  focusExtra: {
    linkHabitLabel: string;
    noLinkedHabit: string;
    habitTickedNotice: string;
  };
  socialExtra: {
    liveRefreshAria: string;
    updatedLabel: string;
    challengeTypeLabel: string;
    modeStreak: string;
    modeFocus: string;
    modeWorkout: string;
    inboxTitle: string;
    cheerBack: string;
    dismissAll: string;
    cheered: string;
  };
}

const EN: EconomicUpgradeCopy = {
  quickBar: {
    title: 'Quick cashflow entry',
    expense: 'Expense',
    income: 'Income',
    amountPh: 'Amount',
    notePh: 'Note (optional)',
    save: 'Log',
    saving: 'Saving...',
    importBtn: 'Import receipt / CSV',
    savedPrefix: 'Logged',
  },
  forecast: {
    title: 'Net worth & cashflow forecast',
    subtitle: 'Compare your current pace against simple income, spending, and return adjustments.',
    currentPace: 'Current pace',
    optimizedPlan: 'Optimized plan',
    monthlyBoost: 'Monthly boost',
    projectedIn: 'Projected in',
    monthsShort: 'mo',
    incomeDelta: 'Income adjustment',
    expenseTrim: 'Trim spending',
    annualReturn: 'Annual yield',
    horizonLabel: 'Horizon',
    savingsRateLabel: 'Savings rate',
    nextMilestone: 'Next milestone',
    reachedIn: 'Reached in',
    beyondHorizon: 'Adjust sliders to accelerate',
    deltaVsPace: 'vs current pace',
    reset: 'Reset',
    baseNote: 'Based on your real net worth & last 30d cashflow.',
  },
  importModal: {
    title: 'Import transactions',
    subtitle: 'Scan a receipt/bank screenshot or upload a CSV statement and review before saving.',
    tabReceipt: 'Receipt / Screenshot',
    tabCsv: 'Bank CSV',
    uploadReceiptLabel: 'Choose photo or screenshot',
    uploadReceiptHint: 'PNG, JPG, or WebP · single receipt or bank statement list',
    scanning: 'Reading image...',
    scanBtn: 'Extract transactions',
    uploadCsvLabel: 'Upload .csv file',
    pasteCsvLabel: 'Or paste CSV rows',
    pasteCsvPh: 'date,description,amount\n2026-12-10,Whole Foods,-64.20\n2026-12-11,Payroll,2500.00',
    parseCsvBtn: 'Parse rows',
    previewTitle: 'Review & edit before importing',
    selectedCount: 'selected',
    duplicateTag: 'Possible duplicate',
    inflowLabel: 'Income',
    outflowLabel: 'Expenses',
    importBtn: 'Import selected',
    importing: 'Importing...',
    cancel: 'Cancel',
    emptyPreview: 'Upload a receipt or parse CSV rows to preview them here.',
    noRowsFound: 'No valid transactions were detected. Check the format or try a clearer image.',
    importedNotice: 'Imported {count} transactions.',
    errorReceipt: 'Could not extract transactions from this image.',
    selectAll: 'Select all',
    deselectAll: 'Clear',
    colDate: 'Date',
    colDesc: 'Description',
    colCategory: 'Category',
    colAmount: 'Amount',
    merchantDetected: 'Merchant',
  },
  goalsExtra: {
    filterAll: 'All',
    filterActive: 'Active',
    filterCompleted: 'Completed',
    milestonesLabel: 'milestones',
    daysLeft: 'd left',
    dueToday: 'Due today',
    overdue: 'd overdue',
    roadmapEmpty: 'No upcoming milestones match this filter.',
  },
  focusExtra: {
    linkHabitLabel: 'Tie to daily habit',
    noLinkedHabit: 'None',
    habitTickedNotice: 'Habit checked off for today',
  },
  socialExtra: {
    liveRefreshAria: 'Refresh leaderboard',
    updatedLabel: 'Live',
    challengeTypeLabel: 'Challenge',
    modeStreak: '7d Streak',
    modeFocus: 'Deep Focus',
    modeWorkout: 'Workouts',
    inboxTitle: 'Recent nudges & challenges',
    cheerBack: 'Cheer back',
    dismissAll: 'Dismiss',
    cheered: 'Sent',
  },
};

const ES: EconomicUpgradeCopy = {
  quickBar: {
    title: 'Registro rápido de flujo',
    expense: 'Gasto',
    income: 'Ingreso',
    amountPh: 'Monto',
    notePh: 'Nota (opcional)',
    save: 'Registrar',
    saving: 'Guardando...',
    importBtn: 'Importar recibo / CSV',
    savedPrefix: 'Registrado',
  },
  forecast: {
    title: 'Proyección de patrimonio y flujo',
    subtitle: 'Compara tu ritmo actual con ajustes simples de ingreso, gasto y rendimiento.',
    currentPace: 'Ritmo actual',
    optimizedPlan: 'Plan optimizado',
    monthlyBoost: 'Impulso mensual',
    projectedIn: 'Proyectado en',
    monthsShort: 'm',
    incomeDelta: 'Ajuste de ingresos',
    expenseTrim: 'Recortar gastos',
    annualReturn: 'Rendimiento anual',
    horizonLabel: 'Horizonte',
    savingsRateLabel: 'Tasa de ahorro',
    nextMilestone: 'Siguiente hito',
    reachedIn: 'Se alcanza en',
    beyondHorizon: 'Ajusta los controles para acelerar',
    deltaVsPace: 'vs ritmo actual',
    reset: 'Restablecer',
    baseNote: 'Basado en tu patrimonio real y flujo de los últimos 30 días.',
  },
  importModal: {
    title: 'Importar transacciones',
    subtitle: 'Escanea un recibo o captura bancaria, o sube un CSV y revisa antes de guardar.',
    tabReceipt: 'Recibo / Captura',
    tabCsv: 'CSV bancario',
    uploadReceiptLabel: 'Elegir foto o captura',
    uploadReceiptHint: 'PNG, JPG o WebP · ticket único o lista de movimientos',
    scanning: 'Leyendo imagen...',
    scanBtn: 'Extraer movimientos',
    uploadCsvLabel: 'Subir archivo .csv',
    pasteCsvLabel: 'O pega las filas CSV',
    pasteCsvPh: 'fecha,descripcion,monto\n2026-12-10,Supermercado,-64.20\n2026-12-11,Nomina,2500.00',
    parseCsvBtn: 'Procesar filas',
    previewTitle: 'Revisa y edita antes de importar',
    selectedCount: 'seleccionados',
    duplicateTag: 'Posible duplicado',
    inflowLabel: 'Ingresos',
    outflowLabel: 'Gastos',
    importBtn: 'Importar seleccionados',
    importing: 'Importando...',
    cancel: 'Cancelar',
    emptyPreview: 'Sube un recibo o procesa un CSV para previsualizar aquí.',
    noRowsFound: 'No se detectaron movimientos válidos. Revisa el formato o intenta una imagen más nítida.',
    importedNotice: 'Se importaron {count} transacciones.',
    errorReceipt: 'No se pudieron extraer movimientos de esta imagen.',
    selectAll: 'Marcar todos',
    deselectAll: 'Limpiar',
    colDate: 'Fecha',
    colDesc: 'Descripción',
    colCategory: 'Categoría',
    colAmount: 'Monto',
    merchantDetected: 'Comercio',
  },
  goalsExtra: {
    filterAll: 'Todas',
    filterActive: 'Activas',
    filterCompleted: 'Completadas',
    milestonesLabel: 'hitos',
    daysLeft: 'd restantes',
    dueToday: 'Vence hoy',
    overdue: 'd vencida',
    roadmapEmpty: 'No hay hitos próximos para este filtro.',
  },
  focusExtra: {
    linkHabitLabel: 'Vincular a hábito diario',
    noLinkedHabit: 'Ninguno',
    habitTickedNotice: 'Hábito completado por hoy',
  },
  socialExtra: {
    liveRefreshAria: 'Actualizar tabla',
    updatedLabel: 'En vivo',
    challengeTypeLabel: 'Reto',
    modeStreak: 'Racha 7d',
    modeFocus: 'Enfoque',
    modeWorkout: 'Entrenos',
    inboxTitle: 'Avisos y retos recientes',
    cheerBack: 'Responder',
    dismissAll: 'Ocultar',
    cheered: 'Enviado',
  },
};

const PT: EconomicUpgradeCopy = {
  ...EN,
  quickBar: {
    title: 'Registro rápido de caixa',
    expense: 'Despesa',
    income: 'Receita',
    amountPh: 'Valor',
    notePh: 'Nota (opcional)',
    save: 'Salvar',
    saving: 'Salvando...',
    importBtn: 'Importar recibo / CSV',
    savedPrefix: 'Registrado',
  },
  forecast: {
    ...EN.forecast,
    title: 'Previsão de patrimônio e fluxo',
    subtitle: 'Compare seu ritmo atual com ajustes simples de receita, gastos e retorno.',
    currentPace: 'Ritmo atual',
    optimizedPlan: 'Plano otimizado',
    monthlyBoost: 'Ganho mensal',
    projectedIn: 'Projetado em',
    incomeDelta: 'Ajuste de receita',
    expenseTrim: 'Reduzir gastos',
    annualReturn: 'Retorno anual',
    horizonLabel: 'Horizonte',
    savingsRateLabel: 'Taxa de poupança',
    nextMilestone: 'Próximo marco',
    reachedIn: 'Atingido em',
    deltaVsPace: 'vs ritmo atual',
    reset: 'Redefinir',
    baseNote: 'Baseado no seu patrimônio real e fluxo dos últimos 30 dias.',
  },
  importModal: {
    ...EN.importModal,
    title: 'Importar transações',
    tabReceipt: 'Recibo / Print',
    tabCsv: 'CSV bancário',
    scanning: 'Lendo imagem...',
    scanBtn: 'Extrair transações',
    importBtn: 'Importar selecionadas',
    cancel: 'Cancelar',
    importedNotice: '{count} transações importadas.',
  },
  goalsExtra: {
    filterAll: 'Todas',
    filterActive: 'Ativas',
    filterCompleted: 'Concluídas',
    milestonesLabel: 'marcos',
    daysLeft: 'd restantes',
    dueToday: 'Hoje',
    overdue: 'd atrasada',
    roadmapEmpty: 'Nenhum marco neste filtro.',
  },
  focusExtra: {
    linkHabitLabel: 'Vincular hábito diário',
    noLinkedHabit: 'Nenhum',
    habitTickedNotice: 'Hábito concluído hoje',
  },
  socialExtra: {
    liveRefreshAria: 'Atualizar ranking',
    updatedLabel: 'Ao vivo',
    challengeTypeLabel: 'Desafio',
    modeStreak: 'Seq. 7d',
    modeFocus: 'Foco',
    modeWorkout: 'Treinos',
    inboxTitle: 'Avisos e desafios recentes',
    cheerBack: 'Retribuir',
    dismissAll: 'Limpar',
    cheered: 'Enviado',
  },
};

const FR: EconomicUpgradeCopy = {
  ...EN,
  quickBar: {
    title: 'Saisie rapide de trésorerie',
    expense: 'Dépense',
    income: 'Revenu',
    amountPh: 'Montant',
    notePh: 'Note (optionnel)',
    save: 'Enregistrer',
    saving: 'Enregistrement...',
    importBtn: 'Importer reçu / CSV',
    savedPrefix: 'Enregistré',
  },
  forecast: {
    ...EN.forecast,
    title: 'Prévision patrimoine & trésorerie',
    subtitle: 'Comparez votre rythme actuel à des ajustements simples de revenus et dépenses.',
    currentPace: 'Rythme actuel',
    optimizedPlan: 'Plan optimisé',
    monthlyBoost: 'Gain mensuel',
    projectedIn: 'Projeté dans',
    incomeDelta: 'Ajustement revenus',
    expenseTrim: 'Réduire dépenses',
    annualReturn: 'Rendement annuel',
    horizonLabel: 'Horizon',
    savingsRateLabel: 'Taux d’épargne',
    nextMilestone: 'Prochain palier',
    reachedIn: 'Atteint dans',
    deltaVsPace: 'vs rythme actuel',
    reset: 'Réinitialiser',
    baseNote: 'Basé sur votre patrimoine réel et flux des 30 derniers jours.',
  },
  importModal: {
    ...EN.importModal,
    title: 'Importer des transactions',
    tabReceipt: 'Reçu / Capture',
    tabCsv: 'CSV bancaire',
    scanning: 'Analyse de l’image...',
    scanBtn: 'Extraire',
    importBtn: 'Importer la sélection',
    cancel: 'Annuler',
    importedNotice: '{count} transactions importées.',
  },
  goalsExtra: {
    filterAll: 'Toutes',
    filterActive: 'Actives',
    filterCompleted: 'Terminées',
    milestonesLabel: 'étapes',
    daysLeft: 'j restants',
    dueToday: 'Aujourd’hui',
    overdue: 'j de retard',
    roadmapEmpty: 'Aucune étape pour ce filtre.',
  },
  focusExtra: {
    linkHabitLabel: 'Lier une habitude',
    noLinkedHabit: 'Aucune',
    habitTickedNotice: 'Habitude validée aujourd’hui',
  },
  socialExtra: {
    liveRefreshAria: 'Actualiser le classement',
    updatedLabel: 'En direct',
    challengeTypeLabel: 'Défi',
    modeStreak: 'Série 7j',
    modeFocus: 'Focus',
    modeWorkout: 'Sport',
    inboxTitle: 'Encouragements et défis',
    cheerBack: 'Répondre',
    dismissAll: 'Fermer',
    cheered: 'Envoyé',
  },
};

const DE: EconomicUpgradeCopy = {
  ...EN,
  quickBar: {
    title: 'Schnelle Cashflow-Erfassung',
    expense: 'Ausgabe',
    income: 'Einnahme',
    amountPh: 'Betrag',
    notePh: 'Notiz (optional)',
    save: 'Speichern',
    saving: 'Speichert...',
    importBtn: 'Beleg / CSV importieren',
    savedPrefix: 'Erfasst',
  },
  forecast: {
    ...EN.forecast,
    title: 'Vermögens- & Cashflow-Prognose',
    subtitle: 'Vergleiche dein aktuelles Tempo mit einfachen Einkommens- und Sparanpassungen.',
    currentPace: 'Aktuelles Tempo',
    optimizedPlan: 'Optimierter Plan',
    monthlyBoost: 'Monatlicher Vorteil',
    projectedIn: 'Prognose in',
    incomeDelta: 'Einkommen anpassen',
    expenseTrim: 'Ausgaben senken',
    annualReturn: 'Jährliche Rendite',
    horizonLabel: 'Zeitraum',
    savingsRateLabel: 'Sparquote',
    nextMilestone: 'Nächster Meilenstein',
    reachedIn: 'Erreicht in',
    deltaVsPace: 'ggü. aktuellem Tempo',
    reset: 'Zurücksetzen',
    baseNote: 'Basiert auf deinem echten Vermögen & 30-Tage-Cashflow.',
  },
  importModal: {
    ...EN.importModal,
    title: 'Transaktionen importieren',
    tabReceipt: 'Beleg / Screenshot',
    tabCsv: 'Bank-CSV',
    scanning: 'Bild wird gelesen...',
    scanBtn: 'Extrahieren',
    importBtn: 'Auswahl importieren',
    cancel: 'Abbrechen',
    importedNotice: '{count} Transaktionen importiert.',
  },
  goalsExtra: {
    filterAll: 'Alle',
    filterActive: 'Aktiv',
    filterCompleted: 'Erledigt',
    milestonesLabel: 'Meilensteine',
    daysLeft: 'T. übrig',
    dueToday: 'Heute fällig',
    overdue: 'T. überfällig',
    roadmapEmpty: 'Keine Meilensteine für diesen Filter.',
  },
  focusExtra: {
    linkHabitLabel: 'Mit Gewohnheit verknüpfen',
    noLinkedHabit: 'Keine',
    habitTickedNotice: 'Gewohnheit für heute erledigt',
  },
  socialExtra: {
    liveRefreshAria: 'Rangliste aktualisieren',
    updatedLabel: 'Live',
    challengeTypeLabel: 'Challenge',
    modeStreak: '7T Serie',
    modeFocus: 'Fokus',
    modeWorkout: 'Training',
    inboxTitle: 'Aktuelle Nudges & Challenges',
    cheerBack: 'Antworten',
    dismissAll: 'Schließen',
    cheered: 'Gesendet',
  },
};

const IT: EconomicUpgradeCopy = {
  ...EN,
  quickBar: {
    title: 'Inserimento rapido',
    expense: 'Spesa',
    income: 'Entrata',
    amountPh: 'Importo',
    notePh: 'Nota (opzionale)',
    save: 'Salva',
    saving: 'Salvataggio...',
    importBtn: 'Importa ricevuta / CSV',
    savedPrefix: 'Salvato',
  },
  forecast: {
    ...EN.forecast,
    title: 'Previsione patrimonio e flusso',
    subtitle: 'Confronta il ritmo attuale con semplici modifiche di entrate, spese e rendimento.',
    currentPace: 'Ritmo attuale',
    optimizedPlan: 'Piano ottimizzato',
    monthlyBoost: 'Spinta mensile',
    projectedIn: 'Previsto tra',
    incomeDelta: 'Variazione entrate',
    expenseTrim: 'Riduci spese',
    annualReturn: 'Rendimento annuo',
    horizonLabel: 'Orizzonte',
    savingsRateLabel: 'Tasso di risparmio',
    nextMilestone: 'Prossima soglia',
    reachedIn: 'Raggiunta in',
    deltaVsPace: 'vs ritmo attuale',
    reset: 'Reimposta',
    baseNote: 'Basato sul tuo patrimonio reale e flusso ultimi 30 giorni.',
  },
  importModal: {
    ...EN.importModal,
    title: 'Importa transazioni',
    tabReceipt: 'Ricevuta / Screenshot',
    tabCsv: 'CSV bancario',
    scanning: 'Lettura immagine...',
    scanBtn: 'Estrai movimenti',
    importBtn: 'Importa selezionate',
    cancel: 'Annulla',
    importedNotice: '{count} transazioni importate.',
  },
  goalsExtra: {
    filterAll: 'Tutte',
    filterActive: 'Attive',
    filterCompleted: 'Completate',
    milestonesLabel: 'tappe',
    daysLeft: 'g rimasti',
    dueToday: 'Scade oggi',
    overdue: 'g in ritardo',
    roadmapEmpty: 'Nessuna tappa per questo filtro.',
  },
  focusExtra: {
    linkHabitLabel: 'Collega abitudine',
    noLinkedHabit: 'Nessuna',
    habitTickedNotice: 'Abitudine completata oggi',
  },
  socialExtra: {
    liveRefreshAria: 'Aggiorna classifica',
    updatedLabel: 'Live',
    challengeTypeLabel: 'Sfida',
    modeStreak: 'Serie 7g',
    modeFocus: 'Focus',
    modeWorkout: 'Workout',
    inboxTitle: 'Incoraggiamenti e sfide',
    cheerBack: 'Rispondi',
    dismissAll: 'Chiudi',
    cheered: 'Inviato',
  },
};

export const ECONOMIC_UPGRADE_COPY: Record<AppLanguage, EconomicUpgradeCopy> = {
  en: EN,
  es: ES,
  pt: PT,
  fr: FR,
  de: DE,
  it: IT,
};
