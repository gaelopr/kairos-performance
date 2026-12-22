import assert from 'node:assert/strict';
import test from 'node:test';
import {
  evaluateDailyAdRewardQuota,
  getDailyAdRewardProgress,
  resolveAdRewardDateKey,
} from '../../ads/adConfig.ts';
import { evaluateUserStreak } from '../../retention/streak.ts';
import { buildStreakHeatmapModel } from '../../retention/streakCalendar.ts';
import {
  addMonthsIso,
  dayKeyForUser,
  hourForUser,
  monthKeyForUser,
  resolveValidTimeZone,
  shiftIsoDate,
  shiftMonthKey,
  startOfWeekIso,
} from '../day.ts';
import {
  currentMonthKey,
  formatCurrency,
  formatDisplayDate,
  setActiveClientLanguage,
  setActiveClientTimeZone,
  todayIso,
} from '../format.ts';

test('dayKeyForUser and monthKeyForUser respect UTC-6, UTC+2, and UTC-12 day boundaries and fallback to UTC', () => {
  // 2026-12-04T05:30:00Z -> 2026-12-03 23:30 in America/Mexico_City (UTC-6)
  const lateMexicoNight = new Date('2026-12-04T05:30:00Z');
  assert.equal(dayKeyForUser('UTC', lateMexicoNight), '2026-12-04');
  assert.equal(dayKeyForUser({ timezone: 'America/Mexico_City' }, lateMexicoNight), '2026-12-03');
  assert.equal(monthKeyForUser({ timezone: 'America/Mexico_City' }, lateMexicoNight), '2026-12');
  assert.equal(hourForUser({ timezone: 'America/Mexico_City' }, lateMexicoNight), 23);

  // 2026-12-03T22:30:00Z -> 2026-12-04 00:30 in Europe/Athens (UTC+2)
  const earlyAthensMorning = new Date('2026-12-03T22:30:00Z');
  assert.equal(dayKeyForUser('UTC', earlyAthensMorning), '2026-12-03');
  assert.equal(dayKeyForUser({ timezone: 'Europe/Athens' }, earlyAthensMorning), '2026-12-04');
  assert.equal(hourForUser({ timezone: 'Europe/Athens' }, earlyAthensMorning), 0);

  // 2026-12-04T11:30:00Z -> 2026-12-03 23:30 in Etc/GMT+12 (UTC-12)
  const lateUtcMinus12 = new Date('2026-12-04T11:30:00Z');
  assert.equal(dayKeyForUser('UTC', lateUtcMinus12), '2026-12-04');
  assert.equal(dayKeyForUser({ timezone: 'Etc/GMT+12' }, lateUtcMinus12), '2026-12-03');
  assert.equal(hourForUser({ timezone: 'Etc/GMT+12' }, lateUtcMinus12), 23);

  // Invalid or empty timezones fall back safely to UTC
  assert.equal(resolveValidTimeZone('Invalid/Zone_XYZ'), 'UTC');
  assert.equal(resolveValidTimeZone(null), 'UTC');
  assert.equal(dayKeyForUser('Invalid/Zone_XYZ', lateMexicoNight), '2026-12-04');
  assert.equal(dayKeyForUser(undefined, lateMexicoNight), '2026-12-04');
});

test('todayIso and currentMonthKey read active client timezone context cleanly', () => {
  try {
    setActiveClientTimeZone('America/Mexico_City');
    const iso = todayIso();
    const monthKey = currentMonthKey();
    assert.match(iso, /^\d{4}-\d{2}-\d{2}$/);
    assert.match(monthKey, /^\d{4}-\d{2}$/);
    assert.equal(iso.slice(0, 7), monthKey);
    assert.equal(iso, dayKeyForUser('America/Mexico_City'));
  } finally {
    setActiveClientTimeZone(null);
  }
});

test('calendar date arithmetic helpers shift days, months, and weeks cleanly across boundaries', () => {
  assert.equal(shiftIsoDate('2026-03-01', -1), '2026-02-28');
  assert.equal(shiftIsoDate('2026-12-31', 1), '2027-01-01');
  assert.equal(addMonthsIso('2026-06-15', 12), '2027-06-15');
  assert.equal(shiftMonthKey('2026-01', -2), '2025-11');
  assert.equal(startOfWeekIso('2026-12-06'), '2026-11-30');
});

test('America/Mexico_City at 23:30 local counts task completion, streak, and ad reward quota on local day (UI == Server)', () => {
  const profile = { timezone: 'America/Mexico_City' };
  const lateLocalNight = new Date('2026-12-04T05:30:00Z'); // 2026-12-03 23:30 CST (UTC-6)
  const localDay = dayKeyForUser(profile, lateLocalNight);
  assert.equal(localDay, '2026-12-03');

  // 1) Task completed at 23:30 local counts on 2026-12-03 in heatmap and streak
  const heatmap = buildStreakHeatmapModel({
    todayIso: localDay,
    timeZone: profile,
    weeksCount: 4,
    streakSummary: {
      currentStreak: 1,
      longestStreak: 1,
      lastActiveDate: localDay,
      todayNutritionDone: true,
      todayWorkoutDone: false,
      todayTasksDone: true,
      todayGoalsCompleted: 2,
      freezeAvailableThisWeek: true,
      freezeUsedOn: null,
    },
    activity: {
      nutritionEntries: [
        {
          loggedOn: localDay,
          foodName: 'Dinner',
          calories: 500,
          proteinG: 30,
          carbsG: 45,
          fatG: 18,
          waterMl: 0,
        },
      ],
      tasks: [{ completed: true, dueDate: null, completedAt: lateLocalNight }],
    },
  });
  const localCell = heatmap.weeks.flatMap((w) => w.days).find((d) => d.iso === '2026-12-03');
  assert.ok(localCell);
  assert.equal(localCell.tasksDone, true);
  assert.equal(localCell.goalsCompleted, 2);
  assert.equal(localCell.inCurrentStreak, true);

  const streakEval = evaluateUserStreak(
    {
      currentStreak: 0,
      longestStreak: 0,
      lastActiveDate: null,
      streakFreezeWeek: null,
      streakFreezeUsedOn: null,
    },
    new Set([localDay]),
    localDay
  );
  assert.equal(streakEval.currentStreak, 1);
  assert.equal(streakEval.lastActiveDate, '2026-12-03');

  // 2) Ad reward quota UI and Server agree on 2026-12-03 at 23:30 local
  const gamificationState = {
    adRewards: {
      date: '2026-12-03',
      count: 2,
      lastClaimedAt: '2026-12-04T04:00:00Z', // 22:00 local, outside 10s cooldown
    },
  };
  const uiDateKey = resolveAdRewardDateKey(profile, lateLocalNight);
  const uiQuota = getDailyAdRewardProgress(gamificationState, uiDateKey, lateLocalNight);
  const serverQuota = evaluateDailyAdRewardQuota(gamificationState, profile, lateLocalNight);

  assert.equal(uiDateKey, '2026-12-03');
  assert.equal(serverQuota.dateKey, uiDateKey);
  assert.equal(uiQuota.remainingToday, 1);
  assert.equal(serverQuota.remainingToday, uiQuota.remainingToday);
  assert.equal(serverQuota.canClaimQuota, true);
  assert.equal(serverQuota.inCooldown, false);

  // After local midnight (2026-12-04 00:05 local = 2026-12-04T06:05:00Z), both reset cleanly
  const afterLocalMidnight = new Date('2026-12-04T06:05:00Z');
  const nextUiDateKey = resolveAdRewardDateKey(profile, afterLocalMidnight);
  const nextUiQuota = getDailyAdRewardProgress(
    { adRewards: { date: '2026-12-03', count: 3 } },
    nextUiDateKey,
    afterLocalMidnight
  );
  const nextServerQuota = evaluateDailyAdRewardQuota(
    { adRewards: { date: '2026-12-03', count: 3 } },
    profile,
    afterLocalMidnight
  );
  assert.equal(nextUiDateKey, '2026-12-04');
  assert.equal(nextServerQuota.dateKey, '2026-12-04');
  assert.equal(nextUiQuota.remainingToday, 3);
  assert.equal(nextServerQuota.remainingToday, 3);
  assert.equal(nextServerQuota.canClaimQuota, true);
});

test('formatDisplayDate handles YYYY-MM-DD strings without NaN across supported languages', () => {
  assert.equal(formatDisplayDate('', 'es'), '—');
  const esText = formatDisplayDate('2026-12-03', 'es');
  const enText = formatDisplayDate('2026-12-03', 'en');
  assert.ok(esText.includes('2026'));
  assert.ok(enText.includes('2026'));
});

test('formatCurrency uses active language locale and falls back on invalid currency codes', () => {
  try {
    setActiveClientLanguage(null);
    assert.equal(formatCurrency(0, 'USD'), '$0.00');
    assert.equal(formatCurrency(79.99, 'USD'), '$79.99');
    assert.equal(formatCurrency(1500, 'USD'), '$1,500');

    setActiveClientLanguage('es');
    const esFormatted = formatCurrency(79.99, 'USD');
    assert.ok(esFormatted.includes('79,99'), `Expected Spanish comma decimal in "${esFormatted}"`);

    const ptFormatted = formatCurrency(79.99, 'USD', 'pt');
    assert.ok(ptFormatted.includes('79,99'), `Expected Portuguese comma decimal in "${ptFormatted}"`);

    const fallback = formatCurrency(42.5, 'INVALID_CCY', 'en');
    assert.ok(fallback.includes('42.5'));
  } finally {
    setActiveClientLanguage(null);
  }
});
