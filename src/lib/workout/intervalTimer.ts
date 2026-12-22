export interface StopwatchSplit {
  id: string;
  lapNumber: number;
  splitMs: number;
  totalMs: number;
}

export function clampRestDuration(seconds: number): number {
  if (!Number.isFinite(seconds)) return 90;
  return Math.max(5, Math.min(900, Math.round(seconds)));
}

export function formatStopwatchClock(elapsedMs: number): string {
  const safeMs = Math.max(0, Math.floor(elapsedMs));
  const tenths = Math.floor((safeMs % 1000) / 100);
  const totalSeconds = Math.floor(safeMs / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}.${tenths}`;
  }
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}.${tenths}`;
}

export function computeLapSplit(
  existingSplitsNewestFirst: StopwatchSplit[],
  currentElapsedMs: number,
  id: string
): StopwatchSplit {
  const safeTotalMs = Math.max(0, Math.floor(currentElapsedMs));
  const previousTotalMs = existingSplitsNewestFirst[0]?.totalMs ?? 0;
  const splitMs = Math.max(0, safeTotalMs - previousTotalMs);
  return {
    id,
    lapNumber: existingSplitsNewestFirst.length + 1,
    splitMs,
    totalMs: safeTotalMs,
  };
}

export function getFastestLapId(splits: StopwatchSplit[]): string | null {
  if (splits.length < 2) return null;
  let fastest = splits[0];
  for (let i = 1; i < splits.length; i += 1) {
    const candidate = splits[i];
    if (candidate && fastest && candidate.splitMs < fastest.splitMs) {
      fastest = candidate;
    }
  }
  return fastest?.id ?? null;
}
