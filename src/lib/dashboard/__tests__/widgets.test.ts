import assert from 'node:assert/strict';
import test from 'node:test';
import {
  DASHBOARD_WIDGET_IDS,
  DASHBOARD_ZONES,
  DEFAULT_DASHBOARD_LAYOUT,
  getDashboardPresetLayout,
  getWidgetsForZone,
  moveWidgetToTarget,
  moveWidgetWithinZone,
  normalizeDashboardLayout,
  setWidgetVisibility,
  setWidgetZone,
} from '../widgets.ts';
import { CORE_TRANSLATIONS } from '../../i18n/bundles/core.ts';
import { settingsUpdateSchema } from '../../validation/schemas.ts';
import type { AppLanguage, DashboardLayoutConfig } from '../../../types/domain.ts';

test('normalizeDashboardLayout returns all 11 default widgets when given null or undefined', () => {
  const fromNull = normalizeDashboardLayout(null);
  const fromUndef = normalizeDashboardLayout(undefined);

  assert.equal(fromNull.widgets.length, DASHBOARD_WIDGET_IDS.length);
  assert.deepEqual(fromNull, DEFAULT_DASHBOARD_LAYOUT);
  assert.deepEqual(fromUndef, DEFAULT_DASHBOARD_LAYOUT);
});

test('normalizeDashboardLayout deduplicates repeated IDs, appends missing widgets, and clamps orders', () => {
  const dirty = {
    widgets: [
      { id: 'focus_execution', visible: false, zone: 'top', order: -10 },
      { id: 'focus_execution', visible: true, zone: 'sidebar', order: 99 }, // duplicate ignored
      { id: 'weekly_progress', visible: true, zone: 'main', order: 500 },
      // Cast intentionally invalid runtime input to verify sanitizer fallbacks
      { id: 'unknown_widget', visible: true, zone: 'top', order: 0 },
    ],
  } as unknown as Partial<DashboardLayoutConfig>;

  const normalized = normalizeDashboardLayout(dirty);

  assert.equal(normalized.widgets.length, DASHBOARD_WIDGET_IDS.length);
  assert.equal(new Set(normalized.widgets.map((w) => w.id)).size, DASHBOARD_WIDGET_IDS.length);

  const focus = normalized.widgets.find((w) => w.id === 'focus_execution');
  assert.ok(focus);
  assert.equal(focus.visible, false);
  assert.equal(focus.zone, 'top');
  assert.equal(focus.order, 0);

  const weekly = normalized.widgets.find((w) => w.id === 'weekly_progress');
  assert.ok(weekly);
  assert.equal(weekly.zone, 'main');

  // Every zone has contiguous 0..n-1 order indices
  for (const zone of DASHBOARD_ZONES) {
    const inZone = getWidgetsForZone(normalized, zone, { includeHidden: true });
    assert.deepEqual(
      inZone.map((w) => w.order),
      inZone.map((_, idx) => idx)
    );
  }
});

test('getWidgetsForZone filters hidden widgets unless includeHidden is true', () => {
  const layout = setWidgetVisibility(DEFAULT_DASHBOARD_LAYOUT, 'daily_quests', false);
  const visibleTop = getWidgetsForZone(layout, 'top');
  const allTop = getWidgetsForZone(layout, 'top', { includeHidden: true });

  assert.equal(visibleTop.some((w) => w.id === 'daily_quests'), false);
  assert.equal(allTop.some((w) => w.id === 'daily_quests'), true);
  assert.equal(allTop.length, visibleTop.length + 1);
});

test('moveWidgetWithinZone swaps adjacent widgets and ignores out-of-bounds moves', () => {
  const initialMain = getWidgetsForZone(DEFAULT_DASHBOARD_LAYOUT, 'main').map((w) => w.id);
  assert.deepEqual(initialMain, ['focus_execution', 'streak_calendar', 'cross_pillar_insights']);

  // Boundary no-op: first widget up
  const noOpTop = moveWidgetWithinZone(DEFAULT_DASHBOARD_LAYOUT, 'focus_execution', 'up');
  assert.deepEqual(
    getWidgetsForZone(noOpTop, 'main').map((w) => w.id),
    ['focus_execution', 'streak_calendar', 'cross_pillar_insights']
  );

  // Move middle widget up
  const movedUp = moveWidgetWithinZone(DEFAULT_DASHBOARD_LAYOUT, 'streak_calendar', 'up');
  assert.deepEqual(
    getWidgetsForZone(movedUp, 'main').map((w) => w.id),
    ['streak_calendar', 'focus_execution', 'cross_pillar_insights']
  );

  // Move first widget down
  const movedDown = moveWidgetWithinZone(movedUp, 'streak_calendar', 'down');
  assert.deepEqual(
    getWidgetsForZone(movedDown, 'main').map((w) => w.id),
    ['focus_execution', 'streak_calendar', 'cross_pillar_insights']
  );
});

test('moveWidgetToTarget moves widgets across zones at a specific position or appends to end', () => {
  // Move weekly_progress (sidebar) into main before streak_calendar
  const inserted = moveWidgetToTarget(
    DEFAULT_DASHBOARD_LAYOUT,
    'weekly_progress',
    'main',
    'streak_calendar'
  );

  assert.deepEqual(
    getWidgetsForZone(inserted, 'main').map((w) => w.id),
    ['focus_execution', 'weekly_progress', 'streak_calendar', 'cross_pillar_insights']
  );
  assert.deepEqual(
    getWidgetsForZone(inserted, 'sidebar').map((w) => w.id),
    ['progress_share', 'friends_leaderboard']
  );

  // Append focus_execution to end of sidebar (targetBeforeId = null)
  const appended = moveWidgetToTarget(inserted, 'focus_execution', 'sidebar', null);
  assert.deepEqual(
    getWidgetsForZone(appended, 'sidebar').map((w) => w.id),
    ['progress_share', 'friends_leaderboard', 'focus_execution']
  );

  // Self-drop is a no-op
  const selfDrop = moveWidgetToTarget(appended, 'progress_share', 'sidebar', 'progress_share');
  assert.deepEqual(selfDrop, appended);
});

test('setWidgetZone relocates widget to destination zone and preserves visibility', () => {
  const hiddenFirst = setWidgetVisibility(DEFAULT_DASHBOARD_LAYOUT, 'daily_affirmation', false);
  const moved = setWidgetZone(hiddenFirst, 'daily_affirmation', 'sidebar');

  const item = moved.widgets.find((w) => w.id === 'daily_affirmation');
  assert.ok(item);
  assert.equal(item.zone, 'sidebar');
  assert.equal(item.visible, false);

  // Same zone is no-op
  const sameZone = setWidgetZone(moved, 'daily_affirmation', 'sidebar');
  assert.deepEqual(sameZone, moved);
});

test('getDashboardPresetLayout generates valid complete layouts for balanced, focus_first, and minimal', () => {
  for (const preset of ['balanced', 'focus_first', 'minimal'] as const) {
    const layout = getDashboardPresetLayout(preset);
    assert.equal(layout.widgets.length, DASHBOARD_WIDGET_IDS.length);
    assert.equal(new Set(layout.widgets.map((w) => w.id)).size, DASHBOARD_WIDGET_IDS.length);
    assert.ok(layout.widgets.some((w) => w.visible));
  }

  const minimalVisible = getDashboardPresetLayout('minimal')
    .widgets.filter((w) => w.visible)
    .map((w) => w.id)
    .sort();
  assert.deepEqual(minimalVisible, ['focus_execution', 'today_summary', 'weekly_progress']);
});

test('settingsUpdateSchema validates preferences.dashboardLayout payloads', () => {
  const valid = settingsUpdateSchema.safeParse({
    preferences: {
      dashboardLayout: DEFAULT_DASHBOARD_LAYOUT,
    },
  });
  assert.equal(valid.success, true);

  const unknownWidget = settingsUpdateSchema.safeParse({
    preferences: {
      dashboardLayout: {
        widgets: [{ id: 'bogus_widget', visible: true, zone: 'top', order: 0 }],
      },
    },
  });
  assert.equal(unknownWidget.success, false);

  const emptyWidgets = settingsUpdateSchema.safeParse({
    preferences: {
      dashboardLayout: {
        widgets: [],
      },
    },
  });
  assert.equal(emptyWidgets.success, false);
});

test('CORE_TRANSLATIONS provides complete dashboard customizer copy in all 6 languages', () => {
  const languages: AppLanguage[] = ['es', 'en', 'pt', 'fr', 'de', 'it'];
  const stringKeys = [
    'customizeBtn',
    'doneBtn',
    'panelTitle',
    'panelSubtitle',
    'presetsLabel',
    'presetBalanced',
    'presetFocus',
    'presetMinimal',
    'resetBtn',
    'zoneTop',
    'zoneMain',
    'zoneSidebar',
    'moveUpAria',
    'moveDownAria',
    'dragHandleAria',
    'showAria',
    'hideAria',
    'visibleStatus',
    'hiddenStatus',
    'saveError',
    'savedNotice',
    'allHiddenTitle',
    'allHiddenDesc',
  ] as const;

  for (const lang of languages) {
    const customizer = CORE_TRANSLATIONS[lang].dashboard.customizer;
    for (const key of stringKeys) {
      assert.equal(typeof customizer[key], 'string', `${lang}.dashboard.customizer.${key} missing`);
      assert.ok(customizer[key].trim().length > 0, `${lang}.dashboard.customizer.${key} empty`);
    }
    for (const widgetId of DASHBOARD_WIDGET_IDS) {
      const entry = customizer.widgets[widgetId];
      assert.ok(entry, `${lang}.dashboard.customizer.widgets.${widgetId} missing`);
      assert.ok(entry.title.trim().length > 0, `${lang}.${widgetId}.title empty`);
      assert.ok(entry.desc.trim().length > 0, `${lang}.${widgetId}.desc empty`);
    }
  }
});
