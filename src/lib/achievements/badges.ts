import type {
  AppLanguage,
  UserAchievementItem,
} from '../../types/domain.ts';

export type BadgeCategory = 'habits' | 'hydration' | 'workouts' | 'nutrition';

export interface BadgeDefinition {
  key: string;
  category: BadgeCategory;
  target: number;
  icon: 'check' | 'flame' | 'crown' | 'droplet' | 'waves' | 'sparkles' | 'dumbbell' | 'trophy' | 'medal' | 'utensils';
  titles: Record<AppLanguage, string>;
  descriptions: Record<AppLanguage, string>;
}

export interface BadgeProgressSnapshot {
  definition: BadgeDefinition;
  current: number;
  target: number;
  percent: number;
  unlocked: boolean;
  unlockedAt: string | null;
}

const DAILY_WATER_GOAL_ML = 2500;

export const BADGE_CATALOG: BadgeDefinition[] = [
  {
    key: 'first_habit',
    category: 'habits',
    target: 1,
    icon: 'check',
    titles: {
      en: 'First Step',
      es: 'Primer Paso',
      pt: 'Primeiro Passo',
      fr: 'Premier Pas',
      de: 'Erster Schritt',
      it: 'Primo Passo',
    },
    descriptions: {
      en: 'Log your first daily habit completion',
      es: 'Registra tu primer hábito diario completado',
      pt: 'Registre seu primeiro hábito diário concluído',
      fr: 'Enregistrez votre première habitude quotidienne',
      de: 'Erste tägliche Gewohnheit abgeschlossen',
      it: 'Registra la tua prima abitudine quotidiana',
    },
  },
  {
    key: 'habit_streak_7',
    category: 'habits',
    target: 7,
    icon: 'flame',
    titles: {
      en: '7-Day Habit Streak',
      es: 'Racha de 7 Días',
      pt: 'Sequência de 7 Dias',
      fr: 'Série de 7 Jours',
      de: '7-Tage-Serie',
      it: 'Serie di 7 Giorni',
    },
    descriptions: {
      en: 'Complete any habit 7 consecutive days in a row',
      es: 'Completa cualquier hábito durante 7 días seguidos',
      pt: 'Complete qualquer hábito por 7 dias seguidos',
      fr: 'Complétez une habitude 7 jours consécutifs',
      de: 'Schließe eine Gewohnheit 7 Tage in Folge ab',
      it: 'Completa un’abitudine per 7 giorni consecutivi',
    },
  },
  {
    key: 'habit_streak_21',
    category: 'habits',
    target: 21,
    icon: 'crown',
    titles: {
      en: '21-Day Habit Forge',
      es: 'Forja de 21 Días',
      pt: 'Forja de 21 Dias',
      fr: 'Forge de 21 Jours',
      de: '21-Tage-Meister',
      it: 'Forgia di 21 Giorni',
    },
    descriptions: {
      en: 'Sustain a 21-day consecutive streak on a habit',
      es: 'Mantén una racha de 21 días consecutivos en un hábito',
      pt: 'Mantenha uma sequência de 21 dias em um hábito',
      fr: 'Maintenez une série de 21 jours consécutifs',
      de: 'Halte eine Serie von 21 Tagen am Stück',
      it: 'Mantieni una serie consecutiva di 21 giorni',
    },
  },
  {
    key: 'hydration_goal_1',
    category: 'hydration',
    target: 1,
    icon: 'droplet',
    titles: {
      en: 'Hydration Kickoff',
      es: 'Hidratación Inicial',
      pt: 'Hidratação Inicial',
      fr: 'Hydratation Initiale',
      de: 'Hydration-Start',
      it: 'Idratazione Iniziale',
    },
    descriptions: {
      en: 'Reach 2,500 ml of water intake in a single day',
      es: 'Alcanza 2,500 ml de agua en un solo día',
      pt: 'Atinja 2.500 ml de água em um único dia',
      fr: 'Atteignez 2 500 ml d’eau en une journée',
      de: 'Erreiche 2.500 ml Wasser an einem Tag',
      it: 'Raggiungi 2.500 ml d’acqua in un giorno',
    },
  },
  {
    key: 'hydration_streak_5',
    category: 'hydration',
    target: 5,
    icon: 'waves',
    titles: {
      en: '5-Day Hydration Flow',
      es: '5 Días Bien Hidratado',
      pt: '5 Dias Hidratado',
      fr: '5 Jours d’Hydratation',
      de: '5-Tage-Hydration',
      it: '5 Giorni di Idratazione',
    },
    descriptions: {
      en: 'Hit your 2,500 ml daily water target 5 days in a row',
      es: 'Cumple tu meta de 2,500 ml de agua 5 días seguidos',
      pt: 'Bata a meta de 2.500 ml de água por 5 dias seguidos',
      fr: 'Atteignez 2 500 ml d’eau 5 jours consécutifs',
      de: 'Erreiche 5 Tage in Folge 2.500 ml Wasser',
      it: 'Raggiungi 2.500 ml d’acqua per 5 giorni di fila',
    },
  },
  {
    key: 'hydration_days_14',
    category: 'hydration',
    target: 14,
    icon: 'sparkles',
    titles: {
      en: 'Consistent Hydration',
      es: 'Hidratación Constante',
      pt: 'Hidratação Consistente',
      fr: 'Hydratation Régulière',
      de: 'Konstante Hydration',
      it: 'Idratazione Costante',
    },
    descriptions: {
      en: 'Hit your 2,500 ml water intake goal on 14 total days',
      es: 'Alcanza los 2,500 ml de agua en 14 días acumulados',
      pt: 'Atinja 2.500 ml de água em 14 dias acumulados',
      fr: 'Atteignez 2 500 ml d’eau sur 14 jours au total',
      de: 'Erreiche 2.500 ml Wasser an insgesamt 14 Tagen',
      it: 'Raggiungi 2.500 ml d’acqua per 14 giorni totali',
    },
  },
  {
    key: 'first_workout',
    category: 'workouts',
    target: 1,
    icon: 'dumbbell',
    titles: {
      en: 'Iron Foundation',
      es: 'Base de Hierro',
      pt: 'Base de Ferro',
      fr: 'Fondation Force',
      de: 'Eisen-Basis',
      it: 'Base di Ferro',
    },
    descriptions: {
      en: 'Complete and log your first workout session',
      es: 'Completa y registra tu primera sesión de entreno',
      pt: 'Complete e registre seu primeiro treino',
      fr: 'Terminez votre première séance d’entraînement',
      de: 'Schließe dein erstes Training ab',
      it: 'Completa il tuo primo allenamento',
    },
  },
  {
    key: 'workouts_10',
    category: 'workouts',
    target: 10,
    icon: 'medal',
    titles: {
      en: '10 Sessions Strong',
      es: '10 Sesiones Fuertes',
      pt: '10 Treinos Fortes',
      fr: '10 Séances Solides',
      de: '10 Starke Einheiten',
      it: '10 Sessioni Forti',
    },
    descriptions: {
      en: 'Log 10 completed workout sessions',
      es: 'Registra 10 sesiones de entrenamiento completadas',
      pt: 'Registre 10 treinos concluídos',
      fr: 'Enregistrez 10 séances d’entraînement',
      de: 'Protokolliere 10 Trainingseinheiten',
      it: 'Registra 10 allenamenti completati',
    },
  },
  {
    key: 'first_pr',
    category: 'workouts',
    target: 1,
    icon: 'trophy',
    titles: {
      en: 'Record Breaker',
      es: 'Rompe Récords',
      pt: 'Quebra Recordes',
      fr: 'Briseur de Records',
      de: 'Rekordbrecher',
      it: 'Battitore di Record',
    },
    descriptions: {
      en: 'Set a Personal Record (PR) on any exercise set',
      es: 'Logra un Récord Personal (PR) en cualquier serie',
      pt: 'Conquiste um Recorde Pessoal (PR) em uma série',
      fr: 'Établissez un Record Personnel (PR) sur une série',
      de: 'Stelle einen persönlichen Rekord (PR) auf',
      it: 'Stabilisci un Record Personale (PR) in una serie',
    },
  },
  {
    key: 'nutrition_streak_7',
    category: 'nutrition',
    target: 7,
    icon: 'utensils',
    titles: {
      en: '7-Day Nutrition Logger',
      es: '7 Días de Nutrición',
      pt: '7 Dias de Nutrição',
      fr: '7 Jours de Nutrition',
      de: '7-Tage-Ernährungslog',
      it: '7 Giorni di Nutrizione',
    },
    descriptions: {
      en: 'Log meals for 7 consecutive days',
      es: 'Registra tus comidas durante 7 días consecutivos',
      pt: 'Registre suas refeições por 7 dias seguidos',
      fr: 'Enregistrez vos repas 7 jours consécutifs',
      de: 'Protokolliere Mahlzeiten 7 Tage in Folge',
      it: 'Registra i pasti per 7 giorni consecutivi',
    },
  },
];

function computeLongestConsecutiveRun(isoDates: string[]): number {
  if (isoDates.length === 0) return 0;
  const uniqueSorted = Array.from(new Set(isoDates)).sort();
  let best = 1;
  let current = 1;

  for (let i = 1; i < uniqueSorted.length; i++) {
    const prevIso = uniqueSorted[i - 1];
    const currIso = uniqueSorted[i];
    if (!prevIso || !currIso) continue;
    const prevMs = Date.parse(`${prevIso}T00:00:00Z`);
    const currMs = Date.parse(`${currIso}T00:00:00Z`);
    const diffDays = Math.round((currMs - prevMs) / 86_400_000);
    if (diffDays === 1) {
      current++;
      if (current > best) best = current;
    } else if (diffDays > 1) {
      current = 1;
    }
  }
  return best;
}

export interface AchievementEvalInput {
  habits: Array<{ id: number }>;
  habitCompletions: Array<{ habitId: number; completedOn: string }>;
  nutritionEntries: Array<{
    loggedOn: string;
    waterMl: number;
    calories: number;
    foodName: string;
  }>;
  workouts: Array<{ sets?: Array<{ isPr: boolean }> }>;
  earnedAchievements?: UserAchievementItem[];
}

export function evaluateBadgeMetrics(input: AchievementEvalInput): Record<string, number> {
  const { habitCompletions, nutritionEntries, workouts } = input;

  // Group habit completions by habitId to find max consecutive streak on any habit
  const datesByHabit = new Map<number, string[]>();
  for (const c of habitCompletions) {
    const arr = datesByHabit.get(c.habitId) ?? [];
    arr.push(c.completedOn);
    datesByHabit.set(c.habitId, arr);
  }
  let maxHabitStreak = 0;
  for (const dates of datesByHabit.values()) {
    const run = computeLongestConsecutiveRun(dates);
    if (run > maxHabitStreak) maxHabitStreak = run;
  }

  // Group water intake by loggedOn date
  const waterByDay = new Map<string, number>();
  const mealDays: string[] = [];
  for (const n of nutritionEntries) {
    if (n.waterMl > 0) {
      waterByDay.set(n.loggedOn, (waterByDay.get(n.loggedOn) ?? 0) + n.waterMl);
    }
    if (!(n.calories === 0 && n.waterMl > 0 && n.foodName.toLowerCase() === 'water')) {
      mealDays.push(n.loggedOn);
    }
  }

  const hydrationGoalDays: string[] = [];
  for (const [day, ml] of waterByDay.entries()) {
    if (ml >= DAILY_WATER_GOAL_ML) hydrationGoalDays.push(day);
  }
  const longestHydrationStreak = computeLongestConsecutiveRun(hydrationGoalDays);
  const longestNutritionStreak = computeLongestConsecutiveRun(mealDays);

  const prCount = workouts.reduce(
    (sum, w) => sum + (w.sets ?? []).filter((s) => s.isPr).length,
    0
  );

  return {
    first_habit: habitCompletions.length,
    habit_streak_7: maxHabitStreak,
    habit_streak_21: maxHabitStreak,
    hydration_goal_1: hydrationGoalDays.length,
    hydration_streak_5: longestHydrationStreak,
    hydration_days_14: hydrationGoalDays.length,
    first_workout: workouts.length,
    workouts_10: workouts.length,
    first_pr: prCount,
    nutrition_streak_7: longestNutritionStreak,
  };
}

export function computeBadgeStatuses(input: AchievementEvalInput): BadgeProgressSnapshot[] {
  const metrics = evaluateBadgeMetrics(input);
  const earnedMap = new Map<string, string>();
  for (const a of input.earnedAchievements ?? []) {
    earnedMap.set(a.badgeKey, a.unlockedAt);
  }

  return BADGE_CATALOG.map((def) => {
    const rawCurrent = metrics[def.key] ?? 0;
    const persistedAt = earnedMap.get(def.key) ?? null;
    const unlocked = persistedAt !== null || rawCurrent >= def.target;
    const cappedCurrent = unlocked ? def.target : Math.min(rawCurrent, def.target);
    const percent = Math.min(100, Math.round((cappedCurrent / def.target) * 100));

    return {
      definition: def,
      current: cappedCurrent,
      target: def.target,
      percent,
      unlocked,
      unlockedAt: persistedAt,
    };
  });
}

export function findBadgeDefinition(key: string): BadgeDefinition | undefined {
  return BADGE_CATALOG.find((b) => b.key === key);
}
