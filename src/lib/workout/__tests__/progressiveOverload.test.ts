import assert from 'node:assert/strict';
import test from 'node:test';
import { computeProgressiveOverloadSuggestion } from '../progressiveOverload.ts';
import type { WorkoutItem } from '../../../types/domain.ts';

function makeWorkout(
  id: number,
  performedOn: string,
  sets: Array<{
    exerciseName: string;
    reps: number;
    weightKg: number;
    setType?: 'normal' | 'warmup' | 'dropset' | 'restpause' | 'failure' | 'myoreps';
  }>
): WorkoutItem {
  return {
    id,
    programId: null,
    title: 'Upper Body',
    performedOn,
    durationMinutes: 45,
    totalVolume: 0,
    notes: '',
    sets: sets.map((s, idx) => ({
      id: id * 100 + idx,
      workoutId: id,
      exerciseName: s.exerciseName,
      muscleGroup: 'Chest',
      setNumber: idx + 1,
      reps: s.reps,
      weightKg: s.weightKg,
      durationSeconds: 0,
      restSeconds: 90,
      setType: s.setType ?? 'normal',
      isPr: false,
      notes: '',
    })),
  };
}

test('computeProgressiveOverloadSuggestion returns null when exercise has no logged working sets', () => {
  const workouts = [
    makeWorkout(1, '2026-12-01', [{ exerciseName: 'Bench Press', reps: 10, weightKg: 80, setType: 'warmup' }]),
  ];
  assert.equal(computeProgressiveOverloadSuggestion(workouts, 'Bench Press', 'kg', 'en'), null);
  assert.equal(computeProgressiveOverloadSuggestion(workouts, 'Squat', 'kg', 'en'), null);
});

test('computeProgressiveOverloadSuggestion bumps weight when top working set hits >=10 reps', () => {
  const workouts = [
    makeWorkout(1, '2026-12-01', [
      { exerciseName: 'Bench Press', reps: 8, weightKg: 60, setType: 'warmup' },
      { exerciseName: 'Bench Press', reps: 10, weightKg: 80 },
      { exerciseName: 'Bench Press', reps: 9, weightKg: 80 },
    ]),
  ];

  const suggestion = computeProgressiveOverloadSuggestion(workouts, 'Bench Press', 'kg', 'en');
  assert.ok(suggestion);
  assert.equal(suggestion.strategy, 'add_weight');
  assert.equal(suggestion.previousWeight, 80);
  assert.equal(suggestion.suggestedWeight, 82.5);
  assert.equal(suggestion.suggestedReps, 8);
  assert.match(suggestion.headline, /82\.5 kg/);
});

test('computeProgressiveOverloadSuggestion adds +1 rep when top set is below 10 reps', () => {
  const workouts = [
    makeWorkout(1, '2026-12-01', [{ exerciseName: 'Dumbbell Row', reps: 7, weightKg: 14 }]),
  ];

  const suggestion = computeProgressiveOverloadSuggestion(workouts, 'Dumbbell Row', 'kg', 'es');
  assert.ok(suggestion);
  assert.equal(suggestion.strategy, 'add_rep');
  assert.equal(suggestion.suggestedWeight, 14);
  assert.equal(suggestion.suggestedReps, 8);
  assert.match(suggestion.headline, /14 kg/);
});

test('computeProgressiveOverloadSuggestion recommends +1 rep for bodyweight movements', () => {
  const workouts = [
    makeWorkout(1, '2026-12-01', [{ exerciseName: 'Pull-Up', reps: 11, weightKg: 0 }]),
  ];

  const suggestion = computeProgressiveOverloadSuggestion(workouts, 'Pull-Up', 'kg', 'en');
  assert.ok(suggestion);
  assert.equal(suggestion.strategy, 'bodyweight_rep');
  assert.equal(suggestion.suggestedWeight, 0);
  assert.equal(suggestion.suggestedReps, 12);
});
