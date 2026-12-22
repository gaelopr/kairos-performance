import { useEffect, useState } from 'react';

export type FocusTimerMode = 'work' | 'study';

export interface FocusTimerState {
  status: 'idle' | 'running' | 'paused' | 'completed';
  mode: FocusTimerMode;
  label: string;
  targetMinutes: number;
  remainingSeconds: number;
  startedAtMs: number | null;
  accumulatedSeconds: number;
}

const STORAGE_KEY = 'kairos_focus_timer_v1';
const EVENT_NAME = 'kairos:focus-timer-updated';

const DEFAULT_STATE: FocusTimerState = {
  status: 'idle',
  mode: 'work',
  label: 'Deep Focus',
  targetMinutes: 25,
  remainingSeconds: 25 * 60,
  startedAtMs: null,
  accumulatedSeconds: 0,
};

function computeSnapshot(raw: FocusTimerState): FocusTimerState {
  if (raw.status !== 'running' || !raw.startedAtMs) return raw;
  const elapsedSinceStart = Math.max(0, Math.floor((Date.now() - raw.startedAtMs) / 1000));
  const totalElapsed = raw.accumulatedSeconds + elapsedSinceStart;
  const targetSec = raw.targetMinutes * 60;
  const remaining = Math.max(0, targetSec - totalElapsed);
  if (remaining === 0) {
    return {
      ...raw,
      status: 'completed',
      remainingSeconds: 0,
      startedAtMs: null,
      accumulatedSeconds: targetSec,
    };
  }
  return {
    ...raw,
    remainingSeconds: remaining,
  };
}

export function readFocusTimerState(): FocusTimerState {
  if (typeof window === 'undefined') return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<FocusTimerState>;
    const normalized: FocusTimerState = {
      status:
        parsed.status === 'running' || parsed.status === 'paused' || parsed.status === 'completed'
          ? parsed.status
          : 'idle',
      mode: parsed.mode === 'study' ? 'study' : 'work',
      label: typeof parsed.label === 'string' && parsed.label.trim() ? parsed.label : 'Deep Focus',
      targetMinutes: Number(parsed.targetMinutes) > 0 ? Number(parsed.targetMinutes) : 25,
      remainingSeconds:
        Number.isFinite(Number(parsed.remainingSeconds)) && Number(parsed.remainingSeconds) >= 0
          ? Number(parsed.remainingSeconds)
          : 25 * 60,
      startedAtMs: typeof parsed.startedAtMs === 'number' ? parsed.startedAtMs : null,
      accumulatedSeconds:
        Number.isFinite(Number(parsed.accumulatedSeconds)) && Number(parsed.accumulatedSeconds) >= 0
          ? Number(parsed.accumulatedSeconds)
          : 0,
    };
    const snapped = computeSnapshot(normalized);
    if (snapped.status !== normalized.status) {
      writeFocusTimerState(snapped);
    }
    return snapped;
  } catch {
    return DEFAULT_STATE;
  }
}

function writeFocusTimerState(next: FocusTimerState) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: next }));
  } catch {
    // ignore storage errors
  }
}

export function startFocusTimer(options?: {
  targetMinutes?: number;
  mode?: FocusTimerMode;
  label?: string;
}) {
  const current = readFocusTimerState();
  if (current.status === 'paused' && (!options?.targetMinutes || options.targetMinutes === current.targetMinutes)) {
    const resumed: FocusTimerState = {
      ...current,
      status: 'running',
      startedAtMs: Date.now(),
    };
    writeFocusTimerState(resumed);
    return resumed;
  }

  const targetMinutes = options?.targetMinutes ?? current.targetMinutes ?? 25;
  const next: FocusTimerState = {
    status: 'running',
    mode: options?.mode ?? current.mode ?? 'work',
    label: options?.label?.trim() || current.label || 'Deep Focus',
    targetMinutes,
    remainingSeconds: targetMinutes * 60,
    startedAtMs: Date.now(),
    accumulatedSeconds: 0,
  };
  writeFocusTimerState(next);
  return next;
}

export function pauseFocusTimer() {
  const current = readFocusTimerState();
  if (current.status !== 'running' || !current.startedAtMs) return current;
  const elapsed = Math.max(0, Math.floor((Date.now() - current.startedAtMs) / 1000));
  const accumulated = Math.min(current.targetMinutes * 60, current.accumulatedSeconds + elapsed);
  const next: FocusTimerState = {
    ...current,
    status: 'paused',
    startedAtMs: null,
    accumulatedSeconds: accumulated,
    remainingSeconds: Math.max(0, current.targetMinutes * 60 - accumulated),
  };
  writeFocusTimerState(next);
  return next;
}

export function resetFocusTimer(targetMinutes?: number) {
  const current = readFocusTimerState();
  const mins = targetMinutes ?? current.targetMinutes ?? 25;
  const next: FocusTimerState = {
    ...DEFAULT_STATE,
    mode: current.mode,
    label: current.label,
    targetMinutes: mins,
    remainingSeconds: mins * 60,
  };
  writeFocusTimerState(next);
  return next;
}

export function getElapsedMinutes(state: FocusTimerState): number {
  const snapped = computeSnapshot(state);
  const totalSec = snapped.targetMinutes * 60 - snapped.remainingSeconds;
  return Math.max(1, Math.round(totalSec / 60));
}

export function formatCountdown(seconds: number): string {
  const clamped = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function useFocusTimer(): FocusTimerState {
  const [state, setState] = useState<FocusTimerState>(() => readFocusTimerState());

  useEffect(() => {
    const sync = () => setState(readFocusTimerState());
    window.addEventListener(EVENT_NAME, sync);
    window.addEventListener('storage', sync);

    const interval = window.setInterval(() => {
      setState((prev) => (prev.status === 'running' ? readFocusTimerState() : prev));
    }, 1000);

    return () => {
      window.removeEventListener(EVENT_NAME, sync);
      window.removeEventListener('storage', sync);
      window.clearInterval(interval);
    };
  }, []);

  return state;
}
