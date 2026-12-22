import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildOnboardingApiPayload,
  computePersonalizedMacroTargets,
  createDefaultQuizDraft,
  parseCanonicalBodyMetrics,
} from '../quizDraft.ts';

test('parseCanonicalBodyMetrics normalizes metric and imperial inputs accurately', () => {
  const metric = parseCanonicalBodyMetrics({
    age: '28',
    unitSystem: 'metric',
    weightInput: '75',
    heightCmInput: '180',
    heightFeetInput: '',
    heightInchesInput: '',
  });
  assert.equal(metric.parsedAge, 28);
  assert.equal(metric.canonicalWeightKg, 75);
  assert.equal(metric.canonicalHeightCm, 180);

  const imperial = parseCanonicalBodyMetrics({
    age: '30',
    unitSystem: 'imperial',
    weightInput: '165.3',
    heightCmInput: '',
    heightFeetInput: '5',
    heightInchesInput: '10',
  });
  assert.equal(imperial.parsedAge, 30);
  assert.equal(imperial.canonicalWeightKg, 75);
  assert.equal(imperial.canonicalHeightCm, 177.8);
});

test('computePersonalizedMacroTargets adjusts calories for muscle gain vs fat loss', () => {
  const muscle = computePersonalizedMacroTargets({
    weightKg: 75,
    heightCm: 178,
    age: 26,
    weeklyWorkoutTarget: 5,
    fitnessGoal: 'Build muscle',
  });
  const fatLoss = computePersonalizedMacroTargets({
    weightKg: 75,
    heightCm: 178,
    age: 26,
    weeklyWorkoutTarget: 5,
    fitnessGoal: 'Lose fat & tone',
  });

  assert.ok(muscle && fatLoss);
  assert.ok(muscle.calories > fatLoss.calories);
  assert.equal(muscle.protein, Math.round(75 * 1.8));
});

test('buildOnboardingApiPayload filters starter habits to active pillars and sets welcome XP flag', () => {
  const draft = {
    ...createDefaultQuizDraft('es'),
    firstName: 'Sofía',
    lastName: 'Mendoza',
    age: '25',
    weightInput: '62',
    heightCmInput: '166',
    activePillars: ['physical', 'mental'] as Array<'economic' | 'physical' | 'mental'>,
    selectedHabitIds: ['hydrate_2l', 'track_spending', 'deep_focus'],
    creatorCodeInput: 'kairos20',
  };

  const payload = buildOnboardingApiPayload(draft, 'es', 'TikTok / Instagram Reels');
  assert.equal(payload.fullName, 'Sofía Mendoza');
  assert.equal(payload.awardWelcomeXp, true);
  assert.equal(payload.referredBy, 'KAIROS20');
  assert.equal(payload.seedSampleGoal, undefined); // economic pillar is inactive
  assert.deepEqual(
    payload.starterHabits?.map((h) => h.pillar),
    ['physical', 'mental'] // 'track_spending' excluded since economic is inactive
  );
});
