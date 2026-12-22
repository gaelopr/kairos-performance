import { apiRequest } from '../api.ts';
import type {
  BootstrapPayload,
  HabitCompletionItem,
  HabitItem,
  UserAchievementItem,
} from '../../types/domain.ts';

export type HabitPillar = 'economic' | 'physical' | 'mental';

export interface ToggleHabitResponse {
  completed: boolean;
  completion?: HabitCompletionItem;
  completedOn?: string;
  achievements?: UserAchievementItem[];
  newlyUnlocked?: string[];
}

export function createHabitRequest(payload: {
  pillar: HabitPillar;
  name: string;
  frequencyTargetPerWeek: number;
}): Promise<HabitItem> {
  return apiRequest<HabitItem>('/api/habits', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function toggleHabitRequest(
  habitId: number,
  payload: { completedOn: string; notes?: string }
): Promise<ToggleHabitResponse> {
  return apiRequest<ToggleHabitResponse>(`/api/habits/${habitId}/toggle`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function deleteHabitRequest(habitId: number): Promise<{ deleted: boolean }> {
  return apiRequest<{ deleted: boolean }>(`/api/habits/${habitId}`, {
    method: 'DELETE',
  });
}

export function applyCreatedHabit(
  prev: BootstrapPayload | null,
  created: HabitItem
): BootstrapPayload | null {
  return prev ? { ...prev, habits: [...prev.habits, created] } : prev;
}

export function applyToggledHabit(
  prev: BootstrapPayload | null,
  habitId: number,
  completedOn: string,
  res: ToggleHabitResponse
): BootstrapPayload | null {
  if (!prev) return prev;
  const nextCompletions =
    res.completed && res.completion
      ? [res.completion, ...prev.habitCompletions]
      : prev.habitCompletions.filter(
          (c) => !(c.habitId === habitId && c.completedOn === completedOn)
        );
  return {
    ...prev,
    habitCompletions: nextCompletions,
    ...(res.achievements ? { achievements: res.achievements } : {}),
  };
}

export function applyDeletedHabit(
  prev: BootstrapPayload | null,
  habitId: number
): BootstrapPayload | null {
  if (!prev) return prev;
  return {
    ...prev,
    habits: prev.habits.filter((h) => h.id !== habitId),
    habitCompletions: prev.habitCompletions.filter((c) => c.habitId !== habitId),
  };
}
