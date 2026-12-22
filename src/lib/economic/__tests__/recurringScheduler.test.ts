import assert from 'node:assert/strict';
import test from 'node:test';
import {
  advanceScheduleDate,
  collectDueOccurrences,
  computeRecurringCashflowSummary,
  normalizeToMonthlyCents,
  RECURRING_SCHEDULE_TEMPLATES,
  resolveInitialNextRunDate,
} from '../recurringScheduler.ts';
import { ECONOMIC_TRANSLATIONS } from '../../i18n/bundles/economic.ts';
import { recurringRuleCreateSchema, recurringRuleUpdateSchema } from '../../validation/schemas.ts';
import type { RecurringRuleItem } from '../../../types/domain.ts';

test('advanceScheduleDate preserves anchor dayOfMonth across short months and leap years without drift', () => {
  // 31st of January -> Feb 28 (non-leap) -> Mar 31 -> Apr 30 -> May 31
  const febNonLeap = advanceScheduleDate('2026-01-31', 'monthly', 31);
  assert.equal(febNonLeap, '2026-02-28');
  const marAfter = advanceScheduleDate(febNonLeap, 'monthly', 31);
  assert.equal(marAfter, '2026-03-31');
  const aprAfter = advanceScheduleDate(marAfter, 'monthly', 31);
  assert.equal(aprAfter, '2026-04-30');
  const mayAfter = advanceScheduleDate(aprAfter, 'monthly', 31);
  assert.equal(mayAfter, '2026-05-31');

  // Leap year February 2028
  assert.equal(advanceScheduleDate('2028-01-31', 'monthly', 31), '2028-02-29');

  // Weekly (+7 days) & Yearly (Feb 29 -> Feb 28 non-leap)
  assert.equal(advanceScheduleDate('2026-02-25', 'weekly', 25), '2026-03-04');
  assert.equal(advanceScheduleDate('2028-02-29', 'yearly', 29), '2029-02-28');
});

test('resolveInitialNextRunDate aligns monthly run date cleanly >= startDate', () => {
  assert.equal(resolveInitialNextRunDate('2026-05-03', 'monthly', 15), '2026-05-15');
  assert.equal(resolveInitialNextRunDate('2026-05-20', 'monthly', 15), '2026-06-15');
  assert.equal(resolveInitialNextRunDate('2026-02-10', 'monthly', 31), '2026-02-28');
  assert.equal(resolveInitialNextRunDate('2026-05-03', 'weekly', 15), '2026-05-03');
});

test('collectDueOccurrences handles multi-month catch-up, endDate deactivation, and paused/manual rules', () => {
  const plan = collectDueOccurrences(
    {
      active: true,
      autoPost: true,
      nextRunDate: '2026-01-31',
      lastRunDate: null,
      endDate: '2026-03-31',
      frequency: 'monthly',
      dayOfMonth: 31,
    },
    '2026-05-15'
  );

  assert.deepEqual(plan.dueDates, ['2026-01-31', '2026-02-28', '2026-03-31']);
  assert.equal(plan.lastRunDateAfter, '2026-03-31');
  assert.equal(plan.nextRunDateAfter, '2026-04-30');
  assert.equal(plan.exhaustedEndDate, true);

  const pausedPlan = collectDueOccurrences(
    {
      active: false,
      autoPost: true,
      nextRunDate: '2026-01-01',
      lastRunDate: null,
      endDate: null,
      frequency: 'monthly',
      dayOfMonth: 1,
    },
    '2026-05-15'
  );
  assert.deepEqual(pausedPlan.dueDates, []);

  const manualPlan = collectDueOccurrences(
    {
      active: true,
      autoPost: false,
      nextRunDate: '2026-01-01',
      lastRunDate: null,
      endDate: null,
      frequency: 'monthly',
      dayOfMonth: 1,
    },
    '2026-05-15'
  );
  assert.deepEqual(manualPlan.dueDates, []);
});

test('computeRecurringCashflowSummary normalizes frequencies and tracks subscriptions vs fixed expenses', () => {
  const rules: RecurringRuleItem[] = [
    {
      id: 1,
      type: 'income',
      category: 'Salary',
      amountCents: 400000,
      description: 'Monthly Salary',
      frequency: 'monthly',
      dayOfMonth: 1,
      startDate: '2026-01-01',
      nextRunDate: '2026-06-01',
      lastRunDate: '2026-05-01',
      endDate: null,
      isSubscription: false,
      active: true,
      autoPost: true,
    },
    {
      id: 2,
      type: 'expense',
      category: 'Subscriptions',
      amountCents: 12000,
      description: 'Annual Software Suite',
      frequency: 'yearly',
      dayOfMonth: 15,
      startDate: '2026-01-15',
      nextRunDate: '2026-05-15',
      lastRunDate: null,
      endDate: null,
      isSubscription: true,
      active: true,
      autoPost: true,
    },
    {
      id: 3,
      type: 'expense',
      category: 'Food',
      amountCents: 5000,
      description: 'Weekly Meal Box',
      frequency: 'weekly',
      dayOfMonth: 1,
      startDate: '2026-05-01',
      nextRunDate: '2026-05-22',
      lastRunDate: '2026-05-15',
      endDate: null,
      isSubscription: false,
      active: true,
      autoPost: true,
    },
    {
      id: 4,
      type: 'expense',
      category: 'Subscriptions',
      amountCents: 2000,
      description: 'Paused Streaming',
      frequency: 'monthly',
      dayOfMonth: 5,
      startDate: '2026-01-05',
      nextRunDate: '2026-06-05',
      lastRunDate: '2026-05-05',
      endDate: null,
      isSubscription: true,
      active: false,
      autoPost: true,
    },
  ];

  const summary = computeRecurringCashflowSummary(rules, '2026-05-18');
  const weeklyMonthlyCents = normalizeToMonthlyCents(5000, 'weekly'); // round(5000*52/12) = 21667
  const yearlyMonthlyCents = normalizeToMonthlyCents(12000, 'yearly'); // 1000

  assert.equal(summary.monthlyRecurringIncomeCents, 400000);
  assert.equal(summary.monthlySubscriptionsCents, yearlyMonthlyCents);
  assert.equal(summary.annualSubscriptionsCents, yearlyMonthlyCents * 12);
  assert.equal(summary.monthlyRecurringExpensesCents, yearlyMonthlyCents + weeklyMonthlyCents);
  assert.equal(
    summary.netMonthlyRecurringCents,
    400000 - (yearlyMonthlyCents + weeklyMonthlyCents)
  );
  assert.equal(summary.activeCount, 3);
  assert.equal(summary.pausedCount, 1);
  assert.equal(summary.subscriptionCount, 1);
  assert.equal(summary.dueTodayOrPastCount, 1);
  assert.equal(summary.upcomingRules[0]?.id, 2);
});

test('recurring validation schemas enforce bounds and reject empty patch payloads', () => {
  assert.equal(
    recurringRuleCreateSchema.safeParse({
      type: 'expense',
      category: 'Subscriptions',
      amountCents: 1599,
      description: 'Music Plus',
      frequency: 'monthly',
      dayOfMonth: 5,
      startDate: '2026-05-05',
      isSubscription: true,
    }).success,
    true
  );

  assert.equal(
    recurringRuleCreateSchema.safeParse({
      type: 'expense',
      category: 'Subscriptions',
      amountCents: 0,
      startDate: '2026-05-05',
    }).success,
    false
  );

  assert.equal(recurringRuleUpdateSchema.safeParse({ active: false }).success, true);
  assert.equal(recurringRuleUpdateSchema.safeParse({}).success, false);
});

test('all 6 languages provide complete non-empty recurring translations and starter templates', () => {
  const langs = ['es', 'en', 'pt', 'fr', 'de', 'it'] as const;
  for (const lang of langs) {
    const rec = ECONOMIC_TRANSLATIONS[lang].recurring;
    for (const [key, val] of Object.entries(rec)) {
      assert.equal(typeof val, 'string', `${lang}.recurring.${key} should be a string`);
      assert.ok(val.trim().length > 0, `${lang}.recurring.${key} should not be empty`);
    }
    for (const tpl of RECURRING_SCHEDULE_TEMPLATES) {
      assert.ok(tpl.labels[lang].trim().length > 0);
      assert.ok(tpl.descriptions[lang].trim().length > 0);
    }
  }
});
