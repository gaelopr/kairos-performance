import type {
  BodyMeasurementItem,
  BootstrapPayload,
  DailyAffirmationItem,
  HabitCompletionItem,
  JournalEntryItem,
  NutritionEntryItem,
  ReadingSessionItem,
  SleepEntryItem,
  StudySessionItem,
  TaskItem,
  TransactionItem,
  WeeklyReviewItem,
  WorkSessionItem,
  WorkoutItem,
  WorkspacePatch,
} from '../../types/domain.ts';

export type { WorkspacePatch };

export interface ParsedHistoryCursor {
  date: string;
  id: number;
}

export function parseHistoryCursor(cursor?: string | null): ParsedHistoryCursor | null {
  if (!cursor) return null;
  const match = /^(\d{4}-\d{2}-\d{2}):(\d+)$/.exec(cursor.trim());
  if (!match) return null;
  const date = match[1];
  const id = Number(match[2]);
  if (!date || !Number.isSafeInteger(id) || id <= 0) return null;
  return { date, id };
}

export function formatHistoryCursor(date: string, id: number): string {
  return `${date}:${id}`;
}

export function mergeDatedRecords<T extends { id: number }>(
  existing: T[],
  incoming: T[],
  getDate: (item: T) => string
): T[] {
  if (incoming.length === 0) return existing;
  const byId = new Map<number, T>();
  for (const item of existing) {
    byId.set(item.id, item);
  }
  for (const item of incoming) {
    byId.set(item.id, item);
  }
  return Array.from(byId.values()).sort((a, b) => {
    const dateDiff = getDate(b).localeCompare(getDate(a));
    if (dateDiff !== 0) return dateDiff;
    return b.id - a.id;
  });
}

function mergeTasksById(existing: TaskItem[], incoming: TaskItem[]): TaskItem[] {
  if (incoming.length === 0) return existing;
  const byId = new Map<number, TaskItem>();
  for (const t of existing) {
    byId.set(t.id, t);
  }
  for (const t of incoming) {
    byId.set(t.id, t);
  }
  return Array.from(byId.values()).sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    return b.id - a.id;
  });
}

export interface WorkspaceHistoryChunk {
  domain: 'economic' | 'physical' | 'mental' | 'reviews';
  isFullRange?: boolean;
  transactions?: TransactionItem[];
  workouts?: WorkoutItem[];
  nutritionEntries?: NutritionEntryItem[];
  bodyMeasurements?: BodyMeasurementItem[];
  workSessions?: WorkSessionItem[];
  studySessions?: StudySessionItem[];
  readingSessions?: ReadingSessionItem[];
  sleepEntries?: SleepEntryItem[];
  habitCompletions?: HabitCompletionItem[];
  journalEntries?: JournalEntryItem[];
  weeklyReviews?: WeeklyReviewItem[];
  dailyAffirmations?: DailyAffirmationItem[];
}

export function mergeWorkspacePatch(
  prev: BootstrapPayload | null,
  patch: WorkspacePatch | null | undefined
): BootstrapPayload | null {
  if (!prev || !patch) return prev;

  const next: BootstrapPayload = { ...prev };

  if (patch.profile) next.profile = patch.profile;
  if (patch.preferences) next.preferences = patch.preferences;
  if (patch.tasks) next.tasks = mergeTasksById(prev.tasks, patch.tasks);
  if (patch.transactions) {
    next.transactions = mergeDatedRecords(prev.transactions, patch.transactions, (t) => t.occurredOn);
  }
  if (patch.workouts) {
    next.workouts = mergeDatedRecords(prev.workouts, patch.workouts, (w) => w.performedOn);
  }
  if (patch.nutritionEntries) {
    next.nutritionEntries = mergeDatedRecords(
      prev.nutritionEntries,
      patch.nutritionEntries,
      (n) => n.loggedOn
    );
  }
  if (patch.bodyMeasurements) {
    next.bodyMeasurements = mergeDatedRecords(
      prev.bodyMeasurements,
      patch.bodyMeasurements,
      (m) => m.measuredOn
    );
  }
  if (patch.workSessions) {
    next.workSessions = mergeDatedRecords(prev.workSessions, patch.workSessions, (w) => w.sessionDate);
  }
  if (patch.studySessions) {
    next.studySessions = mergeDatedRecords(prev.studySessions, patch.studySessions, (s) => s.sessionDate);
  }
  if (patch.readingSessions) {
    next.readingSessions = mergeDatedRecords(
      prev.readingSessions,
      patch.readingSessions,
      (r) => r.sessionDate
    );
  }
  if (patch.sleepEntries) {
    next.sleepEntries = mergeDatedRecords(prev.sleepEntries, patch.sleepEntries, (s) => s.sleepDate);
  }
  if (patch.habitCompletions) {
    next.habitCompletions = mergeDatedRecords(
      prev.habitCompletions,
      patch.habitCompletions,
      (c) => c.completedOn
    );
  }
  if (patch.journalEntries) {
    next.journalEntries = mergeDatedRecords(
      prev.journalEntries,
      patch.journalEntries,
      (j) => j.entryDate
    );
  }
  if (patch.weeklyReviews) {
    next.weeklyReviews = mergeDatedRecords(
      prev.weeklyReviews,
      patch.weeklyReviews,
      (r) => r.weekStartDate
    );
  }
  if (patch.dailyAffirmations) {
    next.dailyAffirmations = mergeDatedRecords(
      prev.dailyAffirmations,
      patch.dailyAffirmations,
      (a) => a.affirmationDate
    );
  }
  if (patch.achievements) next.achievements = patch.achievements;
  if (patch.streakSummary) next.streakSummary = patch.streakSummary;
  if (patch.friendsLeaderboard) next.friendsLeaderboard = patch.friendsLeaderboard;
  if (patch.incomingNudges) next.incomingNudges = patch.incomingNudges;
  if (patch.subscription) next.subscription = patch.subscription;
  if (patch.billingCapabilities) next.billingCapabilities = patch.billingCapabilities;
  if (patch.webauthnCredentials) next.webauthnCredentials = patch.webauthnCredentials;

  if (patch.bootstrapMeta) {
    const prevLoaded = prev.bootstrapMeta?.loadedDomains;
    const nextLoaded = patch.bootstrapMeta.loadedDomains;
    next.bootstrapMeta = {
      ...patch.bootstrapMeta,
      loadedDomains: {
        economic: Boolean(prevLoaded?.economic || nextLoaded.economic),
        physical: Boolean(prevLoaded?.physical || nextLoaded.physical),
        mental: Boolean(prevLoaded?.mental || nextLoaded.mental),
        reviews: Boolean(prevLoaded?.reviews || nextLoaded.reviews),
      },
    };
  } else if ((patch.counts || patch.historicalXpByDomain) && prev.bootstrapMeta) {
    next.bootstrapMeta = {
      ...prev.bootstrapMeta,
      counts: patch.counts ?? prev.bootstrapMeta.counts,
      historicalXpByDomain: patch.historicalXpByDomain ?? prev.bootstrapMeta.historicalXpByDomain,
    };
  }

  return next;
}

export function mergeWorkspaceHistoryChunk(
  prev: BootstrapPayload,
  chunk: WorkspaceHistoryChunk
): BootstrapPayload {
  const next: BootstrapPayload = { ...prev };

  if (chunk.transactions) {
    next.transactions = mergeDatedRecords(prev.transactions, chunk.transactions, (t) => t.occurredOn);
  }
  if (chunk.workouts) {
    next.workouts = mergeDatedRecords(prev.workouts, chunk.workouts, (w) => w.performedOn);
  }
  if (chunk.nutritionEntries) {
    next.nutritionEntries = mergeDatedRecords(
      prev.nutritionEntries,
      chunk.nutritionEntries,
      (n) => n.loggedOn
    );
  }
  if (chunk.bodyMeasurements) {
    next.bodyMeasurements = mergeDatedRecords(
      prev.bodyMeasurements,
      chunk.bodyMeasurements,
      (m) => m.measuredOn
    );
  }
  if (chunk.workSessions) {
    next.workSessions = mergeDatedRecords(prev.workSessions, chunk.workSessions, (w) => w.sessionDate);
  }
  if (chunk.studySessions) {
    next.studySessions = mergeDatedRecords(prev.studySessions, chunk.studySessions, (s) => s.sessionDate);
  }
  if (chunk.readingSessions) {
    next.readingSessions = mergeDatedRecords(
      prev.readingSessions,
      chunk.readingSessions,
      (r) => r.sessionDate
    );
  }
  if (chunk.sleepEntries) {
    next.sleepEntries = mergeDatedRecords(prev.sleepEntries, chunk.sleepEntries, (s) => s.sleepDate);
  }
  if (chunk.habitCompletions) {
    next.habitCompletions = mergeDatedRecords(
      prev.habitCompletions,
      chunk.habitCompletions,
      (c) => c.completedOn
    );
  }
  if (chunk.journalEntries) {
    next.journalEntries = mergeDatedRecords(
      prev.journalEntries,
      chunk.journalEntries,
      (j) => j.entryDate
    );
  }
  if (chunk.weeklyReviews) {
    next.weeklyReviews = mergeDatedRecords(
      prev.weeklyReviews,
      chunk.weeklyReviews,
      (r) => r.weekStartDate
    );
  }
  if (chunk.dailyAffirmations) {
    next.dailyAffirmations = mergeDatedRecords(
      prev.dailyAffirmations,
      chunk.dailyAffirmations,
      (a) => a.affirmationDate
    );
  }

  if (prev.bootstrapMeta && chunk.isFullRange) {
    const loaded = { ...prev.bootstrapMeta.loadedDomains };
    if (chunk.domain === 'economic') loaded.economic = true;
    if (chunk.domain === 'physical') loaded.physical = true;
    if (chunk.domain === 'mental') loaded.mental = true;
    if (chunk.domain === 'reviews') {
      loaded.economic = true;
      loaded.physical = true;
      loaded.mental = true;
      loaded.reviews = true;
    }
    next.bootstrapMeta = {
      ...prev.bootstrapMeta,
      loadedDomains: loaded,
    };
  }

  return next;
}
