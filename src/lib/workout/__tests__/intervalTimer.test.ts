import assert from 'node:assert/strict';
import test from 'node:test';
import {
  clampRestDuration,
  computeLapSplit,
  formatStopwatchClock,
  getFastestLapId,
  type StopwatchSplit,
} from '../intervalTimer.ts';

test('formatStopwatchClock formats sub-minute, multi-minute, and hour durations with tenths', () => {
  assert.equal(formatStopwatchClock(0), '00:00.0');
  assert.equal(formatStopwatchClock(-250), '00:00.0');
  assert.equal(formatStopwatchClock(9450), '00:09.4');
  assert.equal(formatStopwatchClock(84320), '01:24.3');
  assert.equal(formatStopwatchClock(3665910), '1:01:05.9');
});

test('clampRestDuration clamps within 5s..900s and handles invalid numbers', () => {
  assert.equal(clampRestDuration(2), 5);
  assert.equal(clampRestDuration(90.4), 90);
  assert.equal(clampRestDuration(1200), 900);
  assert.equal(clampRestDuration(Number.NaN), 90);
});

test('computeLapSplit calculates incremental split duration from newest-first splits list', () => {
  const first = computeLapSplit([], 18400, 'lap-1');
  assert.deepEqual(first, {
    id: 'lap-1',
    lapNumber: 1,
    splitMs: 18400,
    totalMs: 18400,
  });

  const second = computeLapSplit([first], 41200, 'lap-2');
  assert.deepEqual(second, {
    id: 'lap-2',
    lapNumber: 2,
    splitMs: 22800,
    totalMs: 41200,
  });

  const third = computeLapSplit([second, first], 55900, 'lap-3');
  assert.deepEqual(third, {
    id: 'lap-3',
    lapNumber: 3,
    splitMs: 14700,
    totalMs: 55900,
  });
});

test('getFastestLapId returns null for fewer than 2 laps and identifies fastest split otherwise', () => {
  assert.equal(getFastestLapId([]), null);
  const single: StopwatchSplit[] = [{ id: 'lap-1', lapNumber: 1, splitMs: 15000, totalMs: 15000 }];
  assert.equal(getFastestLapId(single), null);

  const multi: StopwatchSplit[] = [
    { id: 'lap-3', lapNumber: 3, splitMs: 14700, totalMs: 55900 },
    { id: 'lap-2', lapNumber: 2, splitMs: 22800, totalMs: 41200 },
    { id: 'lap-1', lapNumber: 1, splitMs: 18400, totalMs: 18400 },
  ];
  assert.equal(getFastestLapId(multi), 'lap-3');
});
