import type {
  GoalItem,
  Pillar,
  PillarScoringSettings,
  PillarTargetThresholds,
  PillarWeights,
} from '../../types/domain.ts';

export const CORE_PILLARS: readonly Pillar[] = ['economic', 'physical', 'mental'];

export const DEFAULT_PILLAR_WEIGHTS: PillarWeights = {
  economic: 34,
  physical: 33,
  mental: 33,
};

export const DEFAULT_PILLAR_THRESHOLDS: PillarTargetThresholds = {
  overall: 80,
  economic: 75,
  physical: 75,
  mental: 75,
};

export const DEFAULT_PILLAR_SCORING_SETTINGS: PillarScoringSettings = {
  weights: { ...DEFAULT_PILLAR_WEIGHTS },
  thresholds: { ...DEFAULT_PILLAR_THRESHOLDS },
};

export type PillarWeightPresetId =
  | 'balanced'
  | 'economic_focus'
  | 'physical_focus'
  | 'mental_focus';

export const PILLAR_WEIGHT_PRESETS: Record<PillarWeightPresetId, PillarWeights> = {
  balanced: { economic: 34, physical: 33, mental: 33 },
  economic_focus: { economic: 50, physical: 25, mental: 25 },
  physical_focus: { economic: 25, physical: 50, mental: 25 },
  mental_focus: { economic: 25, physical: 25, mental: 50 },
};

function clampInt(value: unknown, min: number, max: number, fallback: number): number {
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, Math.round(num)));
}

/**
 * Proportionally scales any non-negative triple of pillar weights so that
 * their integer values sum to exactly 100 using largest-remainder rounding.
 */
export function normalizeWeightsTo100(weights: Partial<PillarWeights> | null | undefined): PillarWeights {
  const rawEcon = clampInt(weights?.economic, 0, 100, DEFAULT_PILLAR_WEIGHTS.economic);
  const rawPhys = clampInt(weights?.physical, 0, 100, DEFAULT_PILLAR_WEIGHTS.physical);
  const rawMent = clampInt(weights?.mental, 0, 100, DEFAULT_PILLAR_WEIGHTS.mental);
  const sum = rawEcon + rawPhys + rawMent;

  if (sum <= 0) {
    return { ...DEFAULT_PILLAR_WEIGHTS };
  }

  const entries: Array<{ key: Pillar; raw: number }> = [
    { key: 'economic', raw: rawEcon },
    { key: 'physical', raw: rawPhys },
    { key: 'mental', raw: rawMent },
  ];

  const exact = entries.map((e) => ({
    key: e.key,
    floored: Math.floor((e.raw / sum) * 100),
    remainder: ((e.raw / sum) * 100) - Math.floor((e.raw / sum) * 100),
  }));

  const currentTotal = exact.reduce((acc, item) => acc + item.floored, 0);
  const deficit = 100 - currentTotal;

  const sortedByRemainder = [...exact].sort((a, b) => b.remainder - a.remainder);
  const out: PillarWeights = {
    economic: exact[0]?.floored ?? 34,
    physical: exact[1]?.floored ?? 33,
    mental: exact[2]?.floored ?? 33,
  };

  for (let i = 0; i < deficit; i += 1) {
    const pick = sortedByRemainder[i % sortedByRemainder.length];
    if (pick) {
      out[pick.key] += 1;
    }
  }

  return out;
}

export function normalizePillarScoringSettings(
  input?: Partial<PillarScoringSettings> | null
): PillarScoringSettings {
  const wInput = input?.weights;
  const rawEcon = clampInt(wInput?.economic, 0, 100, DEFAULT_PILLAR_WEIGHTS.economic);
  const rawPhys = clampInt(wInput?.physical, 0, 100, DEFAULT_PILLAR_WEIGHTS.physical);
  const rawMent = clampInt(wInput?.mental, 0, 100, DEFAULT_PILLAR_WEIGHTS.mental);

  const weights =
    rawEcon + rawPhys + rawMent > 0
      ? { economic: rawEcon, physical: rawPhys, mental: rawMent }
      : { ...DEFAULT_PILLAR_WEIGHTS };

  const tInput = input?.thresholds;
  const thresholds: PillarTargetThresholds = {
    overall: clampInt(tInput?.overall, 10, 100, DEFAULT_PILLAR_THRESHOLDS.overall),
    economic: clampInt(tInput?.economic, 10, 100, DEFAULT_PILLAR_THRESHOLDS.economic),
    physical: clampInt(tInput?.physical, 10, 100, DEFAULT_PILLAR_THRESHOLDS.physical),
    mental: clampInt(tInput?.mental, 10, 100, DEFAULT_PILLAR_THRESHOLDS.mental),
  };

  return { weights, thresholds };
}

export function computeGoalPercent(goal: Pick<GoalItem, 'currentValue' | 'targetValue'>): number {
  if (!Number.isFinite(goal.targetValue) || goal.targetValue <= 0) return 0;
  const raw = (goal.currentValue / goal.targetValue) * 100;
  return Math.max(0, Math.min(100, raw));
}

export type ThresholdStatus = 'met' | 'close' | 'below';

export function classifyThresholdStatus(scorePct: number, thresholdPct: number): ThresholdStatus {
  if (scorePct >= thresholdPct) return 'met';
  if (scorePct >= thresholdPct - 15) return 'close';
  return 'below';
}

export interface PillarScoreBreakdown {
  id: Pillar;
  avgPct: number;
  rawWeight: number;
  normalizedWeightPct: number;
  thresholdPct: number;
  deltaPct: number;
  status: ThresholdStatus;
  activeCount: number;
  completedCount: number;
}

export interface WeightedPillarScoreSummary {
  weightedAggregatePct: number;
  overallThresholdPct: number;
  overallDeltaPct: number;
  overallStatus: ThresholdStatus;
  rawWeightTotal: number;
  isExactSum100: boolean;
  activeCount: number;
  activeIntegratedCount: number;
  byPillar: Record<Pillar, PillarScoreBreakdown>;
}

export function computeWeightedPillarScoreSummary(
  goals: GoalItem[],
  config?: Partial<PillarScoringSettings> | null
): WeightedPillarScoreSummary {
  const settings = normalizePillarScoringSettings(config);
  const normalizedWeights = normalizeWeightsTo100(settings.weights);
  const rawWeightTotal =
    settings.weights.economic + settings.weights.physical + settings.weights.mental;

  const activePillarGoals = goals.filter(
    (g) =>
      g.status === 'active' &&
      (g.pillar === 'economic' || g.pillar === 'physical' || g.pillar === 'mental')
  );

  const makeBreakdown = (pillar: Pillar): PillarScoreBreakdown => {
    const activeList = activePillarGoals.filter((g) => g.pillar === pillar);
    const completedCount = goals.filter(
      (g) => g.pillar === pillar && g.status === 'completed'
    ).length;

    const avgPct =
      activeList.length > 0
        ? Math.round(
            activeList.reduce((sum, g) => sum + computeGoalPercent(g), 0) / activeList.length
          )
        : completedCount > 0
          ? 100
          : 0;

    const thresholdPct = settings.thresholds[pillar];
    const deltaPct = avgPct - thresholdPct;

    return {
      id: pillar,
      avgPct,
      rawWeight: settings.weights[pillar],
      normalizedWeightPct: normalizedWeights[pillar],
      thresholdPct,
      deltaPct,
      status: classifyThresholdStatus(avgPct, thresholdPct),
      activeCount: activeList.length,
      completedCount,
    };
  };

  const economic = makeBreakdown('economic');
  const physical = makeBreakdown('physical');
  const mental = makeBreakdown('mental');

  const hasAnyScoredPillarGoal =
    economic.activeCount + physical.activeCount + mental.activeCount > 0 ||
    economic.completedCount + physical.completedCount + mental.completedCount > 0;

  const weightedAggregatePct = hasAnyScoredPillarGoal
    ? Math.round(
        (economic.avgPct * normalizedWeights.economic +
          physical.avgPct * normalizedWeights.physical +
          mental.avgPct * normalizedWeights.mental) /
          100
      )
    : 0;

  const overallThresholdPct = settings.thresholds.overall;
  const overallDeltaPct = weightedAggregatePct - overallThresholdPct;
  const activeIntegratedCount = goals.filter(
    (g) => g.status === 'active' && g.pillar === 'integrated'
  ).length;

  return {
    weightedAggregatePct,
    overallThresholdPct,
    overallDeltaPct,
    overallStatus: classifyThresholdStatus(weightedAggregatePct, overallThresholdPct),
    rawWeightTotal,
    isExactSum100: rawWeightTotal === 100,
    activeCount: activePillarGoals.length,
    activeIntegratedCount,
    byPillar: {
      economic,
      physical,
      mental,
    },
  };
}
