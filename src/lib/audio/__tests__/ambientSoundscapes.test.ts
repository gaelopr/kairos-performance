import assert from 'node:assert/strict';
import test from 'node:test';
import {
  AMBIENT_SOUNDSCAPE_IDS,
  clampAmbientVolume,
  createSeamlessNoiseSamples,
  normalizeAmbientPrefs,
  normalizeAmbientSoundscapeId,
} from '../ambientSoundscapes.ts';
import { getToneSpecsForSoundKind } from '../../gamification/soundAndHaptics.ts';

test('ambient soundscape preference normalizers validate IDs and clamp volume safely', () => {
  for (const id of AMBIENT_SOUNDSCAPE_IDS) {
    assert.equal(normalizeAmbientSoundscapeId(id), id);
  }
  assert.equal(normalizeAmbientSoundscapeId('invalid_preset'), 'none');
  assert.equal(normalizeAmbientSoundscapeId(null), 'none');

  assert.equal(clampAmbientVolume(0), 0.05);
  assert.equal(clampAmbientVolume(-10), 0.05);
  assert.equal(clampAmbientVolume(1.8), 1);
  assert.equal(clampAmbientVolume(Number.NaN, 0.4), 0.4);
  assert.equal(clampAmbientVolume(0.425), 0.43);

  assert.deepEqual(normalizeAmbientPrefs({ soundscape: 'rain', volume: 2.5 }), {
    soundscape: 'rain',
    volume: 1,
  });
  assert.deepEqual(normalizeAmbientPrefs('bad'), {
    soundscape: 'none',
    volume: 0.35,
  });
});

test('createSeamlessNoiseSamples produces bounded pink and brown noise with smooth loop boundaries', () => {
  let seed = 1337;
  const deterministicRng = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (const mode of ['pink', 'brown'] as const) {
    const samples = createSeamlessNoiseSamples(4096, mode, deterministicRng);
    assert.equal(samples.length, 4096);

    let maxAbs = 0;
    for (let i = 0; i < samples.length; i += 1) {
      const val = samples[i]!;
      assert.ok(Number.isFinite(val), `Sample ${i} must be finite`);
      assert.ok(val >= -1 && val <= 1, `Sample ${i} out of [-1, 1] bounds: ${val}`);
      if (Math.abs(val) > maxAbs) maxAbs = Math.abs(val);
    }
    assert.ok(maxAbs > 0.01, `${mode} noise buffer should contain audible non-zero signal`);

    // Verify boundary crossfade continuity (tail-to-head jump stays subtle)
    const boundaryDelta = Math.abs(samples[0]! - samples[samples.length - 1]!);
    assert.ok(boundaryDelta < 0.25, `Boundary jump too large for ${mode}: ${boundaryDelta}`);
  }
});

test('focus timer and goal audio cue specs have subtle peak gains and valid timings', () => {
  const cues = ['focusStart', 'focusComplete', 'breakComplete', 'goal', 'milestone'] as const;
  for (const cue of cues) {
    const steps = getToneSpecsForSoundKind(cue);
    assert.ok(steps.length >= 2, `${cue} should contain harmonic sequence`);
    for (const step of steps) {
      assert.ok(step.freq > 50 && step.freq < 5000);
      assert.ok(step.durationSec > 0.05 && step.durationSec <= 1.2);
      assert.ok(step.gainPeak > 0 && step.gainPeak <= 0.1);
    }
  }
});
