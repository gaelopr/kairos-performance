import type { AppLanguage, WorkoutItem } from '../../types/domain.ts';

export type TrainingRankTier =
  | 'bronze'
  | 'silver'
  | 'gold'
  | 'platinum'
  | 'diamond'
  | 'master'
  | 'grandmaster';

export interface RankTierDefinition {
  tier: TrainingRankTier;
  minXp: number;
  accentHex: string;
  labels: Record<AppLanguage, string>;
}

export const RANK_TIERS: RankTierDefinition[] = [
  {
    tier: 'bronze',
    minXp: 0,
    accentHex: '#B45309',
    labels: {
      en: 'Bronze',
      es: 'Bronce',
      pt: 'Bronze',
      fr: 'Bronze',
      de: 'Bronze',
      it: 'Bronzo',
    },
  },
  {
    tier: 'silver',
    minXp: 500,
    accentHex: '#6B6A64',
    labels: {
      en: 'Silver',
      es: 'Plata',
      pt: 'Prata',
      fr: 'Argent',
      de: 'Silber',
      it: 'Argento',
    },
  },
  {
    tier: 'gold',
    minXp: 1500,
    accentHex: '#D97706',
    labels: {
      en: 'Gold',
      es: 'Oro',
      pt: 'Ouro',
      fr: 'Or',
      de: 'Gold',
      it: 'Oro',
    },
  },
  {
    tier: 'platinum',
    minXp: 3500,
    accentHex: '#0D7A5F',
    labels: {
      en: 'Platinum',
      es: 'Platino',
      pt: 'Platina',
      fr: 'Platine',
      de: 'Platin',
      it: 'Platino',
    },
  },
  {
    tier: 'diamond',
    minXp: 7000,
    accentHex: '#2563EB',
    labels: {
      en: 'Diamond',
      es: 'Diamante',
      pt: 'Diamante',
      fr: 'Diamant',
      de: 'Diamant',
      it: 'Diamante',
    },
  },
  {
    tier: 'master',
    minXp: 12000,
    accentHex: '#7C3AED',
    labels: {
      en: 'Master',
      es: 'Maestro',
      pt: 'Mestre',
      fr: 'Maître',
      de: 'Meister',
      it: 'Maestro',
    },
  },
  {
    tier: 'grandmaster',
    minXp: 20000,
    accentHex: '#BE123C',
    labels: {
      en: 'Grandmaster',
      es: 'Gran Maestro',
      pt: 'Grão-Mestre',
      fr: 'Grand Maître',
      de: 'Großmeister',
      it: 'Gran Maestro',
    },
  },
];

export function getRankLabel(tier: TrainingRankTier, lang: AppLanguage): string {
  const found = RANK_TIERS.find((t) => t.tier === tier);
  return found ? found.labels[lang] || found.labels.en : 'Bronze';
}

export function getRankTierColor(tier: TrainingRankTier): string {
  return RANK_TIERS.find((t) => t.tier === tier)?.accentHex ?? '#B45309';
}

export function calculateTrainingXp(metrics: {
  workoutsCount: number;
  workingSetsCount: number;
  prsCount: number;
  totalVolume: number;
  activeDays: number;
}): number {
  return Math.max(
    0,
    Math.round(
      metrics.workoutsCount * 120 +
        metrics.workingSetsCount * 12 +
        metrics.prsCount * 55 +
        metrics.totalVolume / 150 +
        metrics.activeDays * 25
    )
  );
}

export interface RankProgress {
  xp: number;
  current: RankTierDefinition;
  next: RankTierDefinition | null;
  progressPct: number;
  xpToNext: number;
}

export function getRankProgressFromXp(xp: number): RankProgress {
  let current = RANK_TIERS[0]!;
  let next: RankTierDefinition | null = RANK_TIERS[1] ?? null;

  for (let i = 0; i < RANK_TIERS.length; i += 1) {
    const tierDef = RANK_TIERS[i];
    if (tierDef && xp >= tierDef.minXp) {
      current = tierDef;
      next = RANK_TIERS[i + 1] ?? null;
    }
  }

  if (!next) {
    return { xp, current, next: null, progressPct: 100, xpToNext: 0 };
  }

  const span = Math.max(1, next.minXp - current.minXp);
  const progressPct = Math.min(100, Math.max(0, Math.round(((xp - current.minXp) / span) * 100)));
  const xpToNext = Math.max(0, next.minXp - xp);

  return { xp, current, next, progressPct, xpToNext };
}

export function computeUserWorkoutXpSummary(workouts: WorkoutItem[]) {
  const activeDates = new Set<string>();
  let workingSetsCount = 0;
  let prsCount = 0;
  let totalVolume = 0;

  for (const w of workouts) {
    activeDates.add(w.performedOn);
    totalVolume += w.totalVolume;
    for (const s of w.sets ?? []) {
      if ((s.setType ?? 'normal') !== 'warmup') {
        workingSetsCount += 1;
      }
      if (s.isPr) {
        prsCount += 1;
      }
    }
  }

  const xp = calculateTrainingXp({
    workoutsCount: workouts.length,
    workingSetsCount,
    prsCount,
    totalVolume,
    activeDays: activeDates.size,
  });

  return {
    workoutsCount: workouts.length,
    workingSetsCount,
    prsCount,
    totalVolume: Math.round(totalVolume),
    activeDays: activeDates.size,
    ...getRankProgressFromXp(xp),
  };
}

export interface MuscleRankBreakdown {
  muscleGroup: 'Chest' | 'Back' | 'Shoulders' | 'Arms' | 'Legs' | 'Core';
  workingSets: number;
  volume: number;
  bestExercise: string | null;
  bestEst1RM: number;
  tier: TrainingRankTier;
  nextTier: TrainingRankTier | null;
  progressPct: number;
}

const MUSCLE_STRENGTH_BENCHMARKS_BW_RATIO: Record<
  'Chest' | 'Back' | 'Shoulders' | 'Arms' | 'Legs' | 'Core',
  number
> = {
  Chest: 1.4, // e.g., ~105kg bench @ 75kg BW for Master/Grandmaster scale
  Back: 1.8, // e.g., ~135kg deadlift/row scale
  Shoulders: 0.95,
  Arms: 0.75,
  Legs: 2.0,
  Core: 0.85,
};

function epley1rm(weightKg: number, reps: number): number {
  if (weightKg <= 0 || reps <= 0) return 0;
  if (reps === 1) return Math.round(weightKg * 10) / 10;
  return Math.round(weightKg * (1 + reps / 30) * 10) / 10;
}

export function computeMuscleGroupRanks(
  workouts: WorkoutItem[],
  bodyWeightKg: number | null
): MuscleRankBreakdown[] {
  const bw = bodyWeightKg && bodyWeightKg > 35 ? bodyWeightKg : 75;
  const groups: Array<'Chest' | 'Back' | 'Shoulders' | 'Arms' | 'Legs' | 'Core'> = [
    'Chest',
    'Back',
    'Shoulders',
    'Arms',
    'Legs',
    'Core',
  ];

  const stats = new Map<
    string,
    { workingSets: number; volume: number; bestExercise: string | null; bestEst1RM: number }
  >();
  for (const g of groups) {
    stats.set(g, { workingSets: 0, volume: 0, bestExercise: null, bestEst1RM: 0 });
  }

  for (const w of workouts) {
    for (const s of w.sets ?? []) {
      const entry = stats.get(s.muscleGroup);
      if (!entry) continue;
      if ((s.setType ?? 'normal') !== 'warmup') {
        entry.workingSets += 1;
        entry.volume += s.weightKg * s.reps;
      }
      const e1 = epley1rm(s.weightKg, s.reps);
      if (e1 > entry.bestEst1RM) {
        entry.bestEst1RM = e1;
        entry.bestExercise = s.exerciseName;
      } else if (!entry.bestExercise) {
        entry.bestExercise = s.exerciseName;
      }
    }
  }

  const tierOrder: TrainingRankTier[] = [
    'bronze',
    'silver',
    'gold',
    'platinum',
    'diamond',
    'master',
    'grandmaster',
  ];
  const scoreThresholds = [0, 20, 38, 56, 74, 88, 96];

  return groups.map((g) => {
    const info = stats.get(g)!;
    const target1rm = bw * MUSCLE_STRENGTH_BENCHMARKS_BW_RATIO[g];
    const strengthComponent = info.bestEst1RM > 0 ? Math.min(60, (info.bestEst1RM / target1rm) * 60) : 0;
    const masteryComponent = Math.min(40, (info.workingSets / 120) * 40);
    const totalScore = Math.round(strengthComponent + masteryComponent);

    let tierIdx = 0;
    for (let i = 0; i < scoreThresholds.length; i += 1) {
      const threshold = scoreThresholds[i];
      if (threshold !== undefined && totalScore >= threshold) tierIdx = i;
    }

    const tier = tierOrder[tierIdx] ?? 'bronze';
    const nextTier = (tierIdx < tierOrder.length - 1 ? tierOrder[tierIdx + 1] : null) ?? null;
    const curThresh = scoreThresholds[tierIdx] ?? 0;
    const nextThresh = (tierIdx < scoreThresholds.length - 1 ? scoreThresholds[tierIdx + 1] : 100) ?? 100;
    const progressPct = nextTier
      ? Math.min(100, Math.max(0, Math.round(((totalScore - curThresh) / Math.max(1, nextThresh - curThresh)) * 100)))
      : 100;

    return {
      muscleGroup: g,
      workingSets: info.workingSets,
      volume: Math.round(info.volume),
      bestExercise: info.bestExercise,
      bestEst1RM: info.bestEst1RM,
      tier,
      nextTier,
      progressPct,
    };
  });
}

export interface LeaderboardEntry {
  rank: number;
  userId: number;
  displayLabel: string;
  isCurrentUser: boolean;
  workoutsCount: number;
  workingSetsCount: number;
  totalVolume: number;
  prsCount: number;
  activeDays: number;
  trainingScore: number;
  rankTier: TrainingRankTier;
}
