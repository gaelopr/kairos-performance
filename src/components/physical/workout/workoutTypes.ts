import type { WorkoutSetType } from '../../../types/domain.ts';

export type WorkoutSubTab = 'train' | 'history' | 'analytics' | 'ranking' | 'exercises';

export interface ActiveSetDraft {
  id: string;
  setType: WorkoutSetType;
  reps: number;
  weightKg: number;
  rpe: number | null;
  completed: boolean;
}

export interface ActiveExerciseDraft {
  id: string;
  name: string;
  muscleGroup: string;
  equipment: string;
  restSeconds: number;
  supersetGroup: string;
  notes: string;
  showRpe: boolean;
  sets: ActiveSetDraft[];
}

export interface ActiveSessionState {
  programId: number | null;
  title: string;
  startedAtMs: number;
  notes: string;
  exercises: ActiveExerciseDraft[];
}

export interface RoutineBuilderExercise {
  name: string;
  muscleGroup: string;
  equipment: string;
  sets: number;
  reps: string;
  restSeconds: number;
}

export interface GuideExerciseTarget {
  name: string;
  muscleGroup: string;
  equipment: string;
}

export function uid(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function formatDurationClock(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function roundDropsetWeight(weightKg: number): number {
  if (weightKg <= 0) return 0;
  return Math.max(0, Math.round((weightKg * 0.8) / 2.5) * 2.5);
}

export const SET_TYPE_BADGES: Record<WorkoutSetType, { code: string; className: string }> = {
  normal: {
    code: '',
    className: 'bg-[var(--pe-surface)] border-[var(--pe-border)] text-[var(--pe-text)]',
  },
  warmup: {
    code: 'W',
    className: 'bg-amber-50 border-[#B45309]/45 text-[#92400E] dark:bg-[#261F13] dark:border-[#E6B86A]/50 dark:text-[#E6B86A]',
  },
  dropset: {
    code: 'D',
    className: 'bg-sky-50 border-[#0369A1]/40 text-[#0369A1] dark:bg-[#132030] dark:border-[#6BA4E8]/45 dark:text-[#6BA4E8]',
  },
  restpause: {
    code: 'RP',
    className: 'bg-[var(--pe-inset)] border-[var(--pe-accent-teal)]/45 text-[var(--pe-accent-teal)]',
  },
  failure: {
    code: 'F',
    className: 'bg-rose-50 border-rose-600/40 text-rose-700 dark:bg-[#2A161B] dark:border-rose-400/45 dark:text-rose-300',
  },
  myoreps: {
    code: 'M',
    className: 'bg-indigo-50 border-indigo-600/40 text-indigo-700 dark:bg-[#1B1D33] dark:border-indigo-400/45 dark:text-indigo-300',
  },
};
