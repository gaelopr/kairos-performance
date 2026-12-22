import test from 'node:test';
import assert from 'node:assert/strict';
import {
  classifyThresholdStatus,
  computeWeightedPillarScoreSummary,
  DEFAULT_PILLAR_SCORING_SETTINGS,
  normalizePillarScoringSettings,
  normalizeWeightsTo100,
} from '../pillarScoring.ts';
import { settingsUpdateSchema } from '../../validation/schemas.ts';
import { MENTAL_GOALS_REVIEWS_BUNDLES } from '../../i18n/bundles/mentalGoalsReviews.ts';
import type { GoalItem } from '../../../types/domain.ts';

function makeGoal(partial: Partial<GoalItem>): GoalItem {
  return {
    id: 1,
    pillar: 'economic',
    title: 'Sample Goal',
    description: '',
    startingValue: 0,
    targetValue: 100,
    currentValue: 50,
    unit: '%',
    targetDate: '2026-12-31',
    status: 'active',
    priority: 'high',
    evidenceNotes: '',
    ...partial,
  };
}

test('normalizeWeightsTo100 preserves exact sum of 100 and falls back on all-zero weights', () => {
  const equal = normalizeWeightsTo100({ economic: 1, physical: 1, mental: 1 });
  assert.equal(equal.economic + equal.physical + equal.mental, 100);
  assert.deepEqual(equal, { economic: 34, physical: 33, mental: 33 });

  const scaled = normalizeWeightsTo100({ economic: 80, physical: 40, mental: 40 });
  assert.deepEqual(scaled, { economic: 50, physical: 25, mental: 25 });

  const zeroFallback = normalizeWeightsTo100({ economic: 0, physical: 0, mental: 0 });
  assert.deepEqual(zeroFallback, { economic: 34, physical: 33, mental: 33 });
});

test('normalizePillarScoringSettings clamps invalid thresholds and weights cleanly', () => {
  const normalized = normalizePillarScoringSettings({
    weights: { economic: 150, physical: -10, mental: 50 },
    thresholds: { overall: 5, economic: 120, physical: 65, mental: 88 },
  });

  assert.deepEqual(normalized.weights, { economic: 100, physical: 0, mental: 50 });
  assert.deepEqual(normalized.thresholds, {
    overall: 10,
    economic: 100,
    physical: 65,
    mental: 88,
  });
});

test('computeWeightedPillarScoreSummary applies custom pillar weights and thresholds accurately', () => {
  const goals: GoalItem[] = [
    makeGoal({ id: 1, pillar: 'economic', currentValue: 90, targetValue: 100 }),
    makeGoal({ id: 2, pillar: 'physical', currentValue: 40, targetValue: 100 }),
    makeGoal({ id: 3, pillar: 'mental', currentValue: 70, targetValue: 100 }),
  ];

  const econHeavy = computeWeightedPillarScoreSummary(goals, {
    weights: { economic: 60, physical: 20, mental: 20 },
    thresholds: { overall: 75, economic: 85, physical: 60, mental: 65 },
  });

  // 0.60*90 + 0.20*40 + 0.20*70 = 54 + 8 + 14 = 76
  assert.equal(econHeavy.weightedAggregatePct, 76);
  assert.equal(econHeavy.overallStatus, 'met');
  assert.equal(econHeavy.byPillar.economic.status, 'met');
  assert.equal(econHeavy.byPillar.physical.status, 'below');
  assert.equal(econHeavy.byPillar.mental.status, 'met');

  const physHeavy = computeWeightedPillarScoreSummary(goals, {
    weights: { economic: 10, physical: 80, mental: 10 },
    thresholds: { overall: 75, economic: 85, physical: 50, mental: 80 },
  });

  // 0.10*90 + 0.80*40 + 0.10*70 = 9 + 32 + 7 = 48
  assert.equal(physHeavy.weightedAggregatePct, 48);
  assert.equal(physHeavy.overallStatus, 'below');
  assert.equal(physHeavy.byPillar.physical.status, 'close'); // 40 vs threshold 50 -> delta -10
  assert.equal(physHeavy.byPillar.mental.status, 'close'); // 70 vs threshold 80 -> delta -10
});

test('classifyThresholdStatus categorizes met, near, and below bands cleanly', () => {
  assert.equal(classifyThresholdStatus(80, 80), 'met');
  assert.equal(classifyThresholdStatus(95, 80), 'met');
  assert.equal(classifyThresholdStatus(65, 80), 'close');
  assert.equal(classifyThresholdStatus(64, 80), 'below');
});

test('settingsUpdateSchema validates pillarScoring weights and thresholds', () => {
  const valid = settingsUpdateSchema.safeParse({
    preferences: {
      pillarScoring: DEFAULT_PILLAR_SCORING_SETTINGS,
    },
  });
  assert.equal(valid.success, true);

  const zeroWeights = settingsUpdateSchema.safeParse({
    preferences: {
      pillarScoring: {
        weights: { economic: 0, physical: 0, mental: 0 },
        thresholds: { overall: 80, economic: 75, physical: 75, mental: 75 },
      },
    },
  });
  assert.equal(zeroWeights.success, false);

  const invalidThreshold = settingsUpdateSchema.safeParse({
    preferences: {
      pillarScoring: {
        weights: { economic: 50, physical: 25, mental: 25 },
        thresholds: { overall: 5, economic: 75, physical: 75, mental: 75 },
      },
    },
  });
  assert.equal(invalidThreshold.success, false);
});

test('all 6 languages define complete localized copy for Goals pillar weights and thresholds', () => {
  const langs = ['es', 'en', 'pt', 'fr', 'de', 'it'] as const;
  for (const lang of langs) {
    const gr = MENTAL_GOALS_REVIEWS_BUNDLES[lang].goalsRing;
    assert.ok(gr.customizeBtn.trim().length > 0);
    assert.ok(gr.editorTitle.trim().length > 0);
    assert.ok(gr.overallThresholdLabel.trim().length > 0);
    assert.ok(gr.saveBtn.trim().length > 0);
    assert.ok(gr.statusMet.trim().length > 0);
  }
});
