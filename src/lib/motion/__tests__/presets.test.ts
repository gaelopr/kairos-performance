import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createFadeSlideVariants,
  createPopoverVariants,
  createSheetVariants,
  DURATION,
  EASE_IN_FAST,
  EASE_IN_OUT_WEIGHTED,
  EASE_ORGANIC_BREATHE,
  EASE_ORBITAL_DRIFT,
  EASE_OUT_EXPO,
  SPRING_LAYOUT,
  SPRING_SHEET,
  SPRING_SNAPPY,
  SPRING_TACTILE,
  staggerDelay,
} from '../presets.ts';

function isLinearCurve(curve: readonly [number, number, number, number]): boolean {
  return curve[0] === curve[1] && curve[2] === curve[3];
}

test('custom cubic-bezier curves are valid 4-point tuples and never generic linear', () => {
  const curves = [
    EASE_OUT_EXPO,
    EASE_IN_FAST,
    EASE_IN_OUT_WEIGHTED,
    EASE_ORGANIC_BREATHE,
    EASE_ORBITAL_DRIFT,
  ];

  for (const curve of curves) {
    assert.equal(curve.length, 4);
    assert.ok(curve[0] >= 0 && curve[0] <= 1, 'x1 must be in [0, 1]');
    assert.ok(curve[2] >= 0 && curve[2] <= 1, 'x2 must be in [0, 1]');
    assert.equal(isLinearCurve(curve), false, 'curve must not collapse to linear');
  }
});

test('durations and spring configs stay within snappy UI ranges', () => {
  assert.ok(DURATION.micro >= 0.14 && DURATION.micro <= 0.25);
  assert.ok(DURATION.fast >= 0.15 && DURATION.fast <= 0.26);
  assert.ok(DURATION.panel >= 0.3 && DURATION.panel <= 0.5);
  assert.ok(DURATION.scene >= 0.35 && DURATION.scene <= 0.7);

  for (const spring of [SPRING_SNAPPY, SPRING_LAYOUT, SPRING_SHEET, SPRING_TACTILE]) {
    assert.equal(spring.type, 'spring');
  }
});

test('staggerDelay clamps negative indices and caps list delay smoothly', () => {
  assert.equal(staggerDelay(-3), 0);
  assert.equal(staggerDelay(0), 0);
  assert.equal(staggerDelay(2, 0.045, 7), 0.09);
  assert.equal(staggerDelay(15, 0.045, 7), 0.315);
  assert.equal(staggerDelay(4, 0.05, 3), 0.15);
});

test('variant factories honor reducedMotion with opacity-only transforms', () => {
  const reducedFade = createFadeSlideVariants({ yOffset: 16, reducedMotion: true });
  assert.deepEqual(reducedFade.initial, { opacity: 0 });
  assert.equal('y' in (reducedFade.initial as Record<string, unknown>), false);

  const fullFade = createFadeSlideVariants({ yOffset: 12, reducedMotion: false });
  assert.deepEqual(fullFade.initial, { opacity: 0, y: 12 });

  const reducedPopover = createPopoverVariants(true);
  assert.deepEqual(reducedPopover.initial, { opacity: 0 });

  const fullPopover = createPopoverVariants(false);
  assert.equal('scale' in (fullPopover.initial as Record<string, unknown>), true);

  const reducedSheet = createSheetVariants(true);
  assert.deepEqual(reducedSheet.initial, { opacity: 0 });

  const fullSheet = createSheetVariants(false);
  assert.equal('y' in (fullSheet.initial as Record<string, unknown>), true);
});
