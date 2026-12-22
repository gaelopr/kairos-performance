import type {
  DashboardLayoutConfig,
  DashboardWidgetConfig,
  DashboardWidgetId,
  DashboardWidgetZone,
} from '../../types/domain.ts';

export const DASHBOARD_WIDGET_IDS: readonly DashboardWidgetId[] = [
  'streak_header',
  'today_summary',
  'daily_affirmation',
  'daily_quests',
  'smart_checkin',
  'focus_execution',
  'streak_calendar',
  'cross_pillar_insights',
  'weekly_progress',
  'progress_share',
  'friends_leaderboard',
] as const;

export const DASHBOARD_ZONES: readonly DashboardWidgetZone[] = ['top', 'main', 'sidebar'] as const;

export const DEFAULT_DASHBOARD_WIDGETS: readonly DashboardWidgetConfig[] = [
  { id: 'streak_header', visible: true, zone: 'top', order: 0 },
  { id: 'today_summary', visible: true, zone: 'top', order: 1 },
  { id: 'daily_affirmation', visible: true, zone: 'top', order: 2 },
  { id: 'daily_quests', visible: true, zone: 'top', order: 3 },
  { id: 'smart_checkin', visible: true, zone: 'top', order: 4 },
  { id: 'focus_execution', visible: true, zone: 'main', order: 0 },
  { id: 'streak_calendar', visible: true, zone: 'main', order: 1 },
  { id: 'cross_pillar_insights', visible: true, zone: 'main', order: 2 },
  { id: 'weekly_progress', visible: true, zone: 'sidebar', order: 0 },
  { id: 'progress_share', visible: true, zone: 'sidebar', order: 1 },
  { id: 'friends_leaderboard', visible: true, zone: 'sidebar', order: 2 },
];

export const DEFAULT_DASHBOARD_LAYOUT: DashboardLayoutConfig = {
  widgets: DEFAULT_DASHBOARD_WIDGETS.map((w) => ({ ...w })),
};

export type DashboardPresetId = 'balanced' | 'focus_first' | 'minimal';

const DASHBOARD_PRESETS: Record<DashboardPresetId, DashboardWidgetConfig[]> = {
  balanced: DEFAULT_DASHBOARD_WIDGETS.map((w) => ({ ...w })),
  focus_first: [
    { id: 'today_summary', visible: true, zone: 'top', order: 0 },
    { id: 'smart_checkin', visible: true, zone: 'top', order: 1 },
    { id: 'streak_header', visible: true, zone: 'top', order: 2 },
    { id: 'daily_quests', visible: true, zone: 'top', order: 3 },
    { id: 'daily_affirmation', visible: false, zone: 'top', order: 4 },
    { id: 'focus_execution', visible: true, zone: 'main', order: 0 },
    { id: 'cross_pillar_insights', visible: true, zone: 'main', order: 1 },
    { id: 'streak_calendar', visible: true, zone: 'main', order: 2 },
    { id: 'weekly_progress', visible: true, zone: 'sidebar', order: 0 },
    { id: 'friends_leaderboard', visible: true, zone: 'sidebar', order: 1 },
    { id: 'progress_share', visible: false, zone: 'sidebar', order: 2 },
  ],
  minimal: [
    { id: 'today_summary', visible: true, zone: 'top', order: 0 },
    { id: 'streak_header', visible: false, zone: 'top', order: 1 },
    { id: 'daily_affirmation', visible: false, zone: 'top', order: 2 },
    { id: 'daily_quests', visible: false, zone: 'top', order: 3 },
    { id: 'smart_checkin', visible: false, zone: 'top', order: 4 },
    { id: 'focus_execution', visible: true, zone: 'main', order: 0 },
    { id: 'streak_calendar', visible: false, zone: 'main', order: 1 },
    { id: 'cross_pillar_insights', visible: false, zone: 'main', order: 2 },
    { id: 'weekly_progress', visible: true, zone: 'sidebar', order: 0 },
    { id: 'progress_share', visible: false, zone: 'sidebar', order: 1 },
    { id: 'friends_leaderboard', visible: false, zone: 'sidebar', order: 2 },
  ],
};

export function getDashboardPresetLayout(presetId: DashboardPresetId): DashboardLayoutConfig {
  return normalizeDashboardLayout({
    widgets: DASHBOARD_PRESETS[presetId].map((w) => ({ ...w })),
  });
}

function isValidWidgetId(value: unknown): value is DashboardWidgetId {
  return typeof value === 'string' && (DASHBOARD_WIDGET_IDS as readonly string[]).includes(value);
}

function isValidZone(value: unknown): value is DashboardWidgetZone {
  return value === 'top' || value === 'main' || value === 'sidebar';
}

function reindexZones(widgets: DashboardWidgetConfig[]): DashboardWidgetConfig[] {
  const result: DashboardWidgetConfig[] = [];
  for (const zone of DASHBOARD_ZONES) {
    const inZone = widgets
      .filter((w) => w.zone === zone)
      .sort((a, b) => a.order - b.order);
    inZone.forEach((w, idx) => {
      result.push({
        id: w.id,
        visible: w.visible,
        zone: w.zone,
        order: idx,
      });
    });
  }
  return result;
}

export function normalizeDashboardLayout(
  input?: Partial<DashboardLayoutConfig> | null
): DashboardLayoutConfig {
  const defaultMap = new Map<DashboardWidgetId, DashboardWidgetConfig>(
    DEFAULT_DASHBOARD_WIDGETS.map((w) => [w.id, w])
  );
  const seen = new Set<DashboardWidgetId>();
  const normalized: DashboardWidgetConfig[] = [];

  if (input && Array.isArray(input.widgets)) {
    for (const raw of input.widgets) {
      if (!raw || !isValidWidgetId(raw.id) || seen.has(raw.id)) continue;
      seen.add(raw.id);
      const fallback = defaultMap.get(raw.id)!;
      normalized.push({
        id: raw.id,
        visible: typeof raw.visible === 'boolean' ? raw.visible : fallback.visible,
        zone: isValidZone(raw.zone) ? raw.zone : fallback.zone,
        order:
          typeof raw.order === 'number' && Number.isFinite(raw.order)
            ? Math.max(0, Math.round(raw.order))
            : fallback.order,
      });
    }
  }

  for (const def of DEFAULT_DASHBOARD_WIDGETS) {
    if (!seen.has(def.id)) {
      normalized.push({
        id: def.id,
        visible: def.visible,
        zone: def.zone,
        order: def.order + 100,
      });
    }
  }

  return {
    widgets: reindexZones(normalized),
  };
}

export function getWidgetsForZone(
  layout: DashboardLayoutConfig,
  zone: DashboardWidgetZone,
  options?: { includeHidden?: boolean }
): DashboardWidgetConfig[] {
  const includeHidden = options?.includeHidden ?? false;
  return layout.widgets
    .filter((w) => w.zone === zone && (includeHidden || w.visible))
    .sort((a, b) => a.order - b.order);
}

export function setWidgetVisibility(
  layout: DashboardLayoutConfig,
  widgetId: DashboardWidgetId,
  visible: boolean
): DashboardLayoutConfig {
  const next = layout.widgets.map((w) => (w.id === widgetId ? { ...w, visible } : w));
  return { widgets: reindexZones(next) };
}

export function moveWidgetWithinZone(
  layout: DashboardLayoutConfig,
  widgetId: DashboardWidgetId,
  direction: 'up' | 'down'
): DashboardLayoutConfig {
  const target = layout.widgets.find((w) => w.id === widgetId);
  if (!target) return layout;

  const zoneList = getWidgetsForZone(layout, target.zone, { includeHidden: true });
  const idx = zoneList.findIndex((w) => w.id === widgetId);
  if (idx === -1) return layout;

  const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
  if (swapIdx < 0 || swapIdx >= zoneList.length) return layout;

  const reordered = [...zoneList];
  const [moved] = reordered.splice(idx, 1);
  if (!moved) return layout;
  reordered.splice(swapIdx, 0, moved);

  const updatedOrders = new Map<DashboardWidgetId, number>();
  reordered.forEach((item, i) => updatedOrders.set(item.id, i));

  return {
    widgets: reindexZones(
      layout.widgets.map((w) =>
        w.zone === target.zone ? { ...w, order: updatedOrders.get(w.id) ?? w.order } : w
      )
    ),
  };
}

export function moveWidgetToTarget(
  layout: DashboardLayoutConfig,
  sourceId: DashboardWidgetId,
  targetZone: DashboardWidgetZone,
  targetBeforeId?: DashboardWidgetId | null
): DashboardLayoutConfig {
  const source = layout.widgets.find((w) => w.id === sourceId);
  if (!source) return layout;
  if (sourceId === targetBeforeId) return layout;

  const withoutSource = layout.widgets.filter((w) => w.id !== sourceId);
  const destinationList = withoutSource
    .filter((w) => w.zone === targetZone)
    .sort((a, b) => a.order - b.order);

  const movedItem: DashboardWidgetConfig = {
    ...source,
    zone: targetZone,
  };

  if (targetBeforeId) {
    const insertIdx = destinationList.findIndex((w) => w.id === targetBeforeId);
    if (insertIdx >= 0) {
      destinationList.splice(insertIdx, 0, movedItem);
    } else {
      destinationList.push(movedItem);
    }
  } else {
    destinationList.push(movedItem);
  }

  const otherWidgets = withoutSource.filter((w) => w.zone !== targetZone);
  const reassignedDestination = destinationList.map((w, idx) => ({ ...w, order: idx }));

  return {
    widgets: reindexZones([...otherWidgets, ...reassignedDestination]),
  };
}

export function setWidgetZone(
  layout: DashboardLayoutConfig,
  widgetId: DashboardWidgetId,
  zone: DashboardWidgetZone
): DashboardLayoutConfig {
  const current = layout.widgets.find((w) => w.id === widgetId);
  if (!current || current.zone === zone) return layout;
  return moveWidgetToTarget(layout, widgetId, zone, null);
}
