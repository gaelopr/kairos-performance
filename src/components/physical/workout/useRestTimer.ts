import { useEffect, useRef, useState } from 'react';
import {
  clampRestDuration,
  computeLapSplit,
  formatStopwatchClock,
  type StopwatchSplit,
} from '../../../lib/workout/intervalTimer.ts';
import {
  fireRestCompleteAlert,
  getBrowserNotificationPermission,
  requestBrowserNotificationPermission,
  unlockRestAudio,
} from '../../../lib/workout/restTimerAlert.ts';
import { formatDurationClock, uid } from './workoutTypes.ts';

export type RestTimerMode = 'rest' | 'stopwatch';

interface UseRestTimerLabels {
  restTimer: string;
  stopwatch?: string;
  restCompletedTitle: string;
  restCompletedBody: string;
}

export function useRestTimer(labels: UseRestTimerLabels) {
  const [timerMode, setTimerMode] = useState<RestTimerMode>('rest');

  // Countdown rest timer state
  const [restRemaining, setRestRemaining] = useState(0);
  const [restTotal, setRestTotal] = useState(90);
  const [restEndsAtMs, setRestEndsAtMs] = useState<number | null>(null);
  const [restPaused, setRestPaused] = useState(false);
  const [restExerciseContext, setRestExerciseContext] = useState<string | null>(null);
  const [restCompletedAlert, setRestCompletedAlert] = useState<string | null>(null);
  const [customRestInput, setCustomRestInput] = useState<number>(75);
  const [autoRestEnabled, setAutoRestEnabled] = useState<boolean>(true);
  const [restSoundEnabled, setRestSoundEnabled] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('kairos_rest_sound');
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });
  const [restBrowserNotify, setRestBrowserNotify] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('kairos_rest_notify');
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });
  const [notifyPermission, setNotifyPermission] = useState<NotificationPermission | 'unsupported'>(() =>
    getBrowserNotificationPermission()
  );

  // Precision stopwatch & interval splits state
  const [swRunning, setSwRunning] = useState(false);
  const [swElapsedMs, setSwElapsedMs] = useState(0);
  const [swSplits, setSwSplits] = useState<StopwatchSplit[]>([]);
  const swAccumulatedMsRef = useRef<number>(0);
  const swStartedAtMsRef = useRef<number | null>(null);

  const baseTitleRef = useRef<string>(typeof document !== 'undefined' ? document.title : 'Kairos Performance');

  useEffect(() => {
    try {
      localStorage.setItem('kairos_rest_sound', String(restSoundEnabled));
      localStorage.setItem('kairos_rest_notify', String(restBrowserNotify));
    } catch {
      // ignore
    }
  }, [restSoundEnabled, restBrowserNotify]);

  // Countdown tick
  useEffect(() => {
    if (!restEndsAtMs || restPaused) return;
    const tick = () => {
      const secs = Math.max(0, Math.ceil((restEndsAtMs - Date.now()) / 1000));
      if (secs <= 0) {
        setRestRemaining(0);
        setRestEndsAtMs(null);
        const contextLabel = restExerciseContext
          ? `${restExerciseContext} — ${labels.restCompletedBody}`
          : labels.restCompletedBody;
        setRestCompletedAlert(contextLabel);
        void fireRestCompleteAlert({
          title: labels.restCompletedTitle,
          body: contextLabel,
          soundEnabled: restSoundEnabled,
          browserNotifyEnabled: restBrowserNotify,
        });
      } else {
        setRestRemaining(secs);
      }
    };
    tick();
    const id = window.setInterval(tick, 250);
    document.addEventListener('visibilitychange', tick);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [
    restEndsAtMs,
    restPaused,
    restSoundEnabled,
    restBrowserNotify,
    restExerciseContext,
    labels.restCompletedTitle,
    labels.restCompletedBody,
  ]);

  // Stopwatch tick (timestamp-anchored, drift-free)
  useEffect(() => {
    if (!swRunning) return;
    const tick = () => {
      const startedAt = swStartedAtMsRef.current;
      if (startedAt === null) return;
      const total = swAccumulatedMsRef.current + Math.max(0, Date.now() - startedAt);
      setSwElapsedMs(total);
    };
    tick();
    const id = window.setInterval(tick, 100);
    document.addEventListener('visibilitychange', tick);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [swRunning]);

  // Live document title sync
  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (restRemaining > 0) {
      document.title = `${formatDurationClock(restRemaining)} · ${labels.restTimer}`;
    } else if (swRunning) {
      document.title = `${formatStopwatchClock(swElapsedMs)} · ${labels.stopwatch || 'Stopwatch'}`;
    } else {
      document.title = baseTitleRef.current;
    }
  }, [restRemaining, swRunning, swElapsedMs, labels.restTimer, labels.stopwatch]);

  useEffect(() => {
    return () => {
      if (typeof document !== 'undefined') {
        document.title = baseTitleRef.current;
      }
    };
  }, []);

  const triggerRestTimer = (seconds: number, contextLabel?: string) => {
    unlockRestAudio();
    const dur = clampRestDuration(seconds);
    setRestCompletedAlert(null);
    setRestPaused(false);
    setRestTotal(dur);
    setRestRemaining(dur);
    setRestEndsAtMs(Date.now() + dur * 1000);
    setRestExerciseContext(contextLabel ?? null);
  };

  const skipRestTimer = () => {
    setRestEndsAtMs(null);
    setRestPaused(false);
    setRestRemaining(0);
    setRestCompletedAlert(null);
  };

  const adjustRestTimer = (deltaSec: number) => {
    unlockRestAudio();
    const next = restRemaining + deltaSec;
    if (next <= 0) {
      skipRestTimer();
      return;
    }
    setRestRemaining(next);
    setRestTotal((prev) => Math.max(prev, next));
    if (!restPaused) {
      setRestEndsAtMs(Date.now() + next * 1000);
    }
  };

  const toggleRestPause = () => {
    unlockRestAudio();
    if (restPaused) {
      setRestPaused(false);
      setRestEndsAtMs(Date.now() + Math.max(1, restRemaining) * 1000);
    } else {
      const currentLeft = restEndsAtMs
        ? Math.max(1, Math.ceil((restEndsAtMs - Date.now()) / 1000))
        : restRemaining;
      setRestRemaining(currentLeft);
      setRestEndsAtMs(null);
      setRestPaused(true);
    }
  };

  const startStopwatch = () => {
    if (swRunning) return;
    swStartedAtMsRef.current = Date.now();
    setSwRunning(true);
  };

  const pauseStopwatch = () => {
    if (!swRunning) return;
    const startedAt = swStartedAtMsRef.current;
    if (startedAt !== null) {
      swAccumulatedMsRef.current += Math.max(0, Date.now() - startedAt);
    }
    swStartedAtMsRef.current = null;
    setSwElapsedMs(swAccumulatedMsRef.current);
    setSwRunning(false);
  };

  const toggleStopwatch = () => {
    if (swRunning) {
      pauseStopwatch();
    } else {
      startStopwatch();
    }
  };

  const lapStopwatch = () => {
    const startedAt = swStartedAtMsRef.current;
    const currentTotalMs =
      swRunning && startedAt !== null
        ? swAccumulatedMsRef.current + Math.max(0, Date.now() - startedAt)
        : swAccumulatedMsRef.current;
    if (currentTotalMs <= 0) return;
    setSwElapsedMs(currentTotalMs);
    setSwSplits((prev) => [computeLapSplit(prev, currentTotalMs, uid()), ...prev]);
  };

  const resetStopwatch = () => {
    swAccumulatedMsRef.current = 0;
    swStartedAtMsRef.current = null;
    setSwRunning(false);
    setSwElapsedMs(0);
    setSwSplits([]);
  };

  const handleToggleSound = () => {
    unlockRestAudio();
    setRestSoundEnabled((v) => !v);
  };

  const handleToggleBrowserNotify = async () => {
    unlockRestAudio();
    const current = getBrowserNotificationPermission();
    setNotifyPermission(current);
    if (current === 'unsupported' || current === 'denied') {
      setRestBrowserNotify((prev) => !prev);
      return;
    }
    if (current === 'default') {
      const granted = await requestBrowserNotificationPermission();
      setNotifyPermission(granted);
      if (granted === 'granted') {
        setRestBrowserNotify(true);
      }
      return;
    }
    setRestBrowserNotify((prev) => !prev);
  };

  return {
    timerMode,
    setTimerMode,
    restRemaining,
    restTotal,
    restPaused,
    restExerciseContext,
    restCompletedAlert,
    dismissRestCompletedAlert: () => setRestCompletedAlert(null),
    customRestInput,
    setCustomRestInput,
    autoRestEnabled,
    setAutoRestEnabled,
    restSoundEnabled,
    restBrowserNotify,
    notifyPermission,
    triggerRestTimer,
    skipRestTimer,
    adjustRestTimer,
    toggleRestPause,
    handleToggleSound,
    handleToggleBrowserNotify,
    swRunning,
    swElapsedMs,
    swSplits,
    startStopwatch,
    pauseStopwatch,
    toggleStopwatch,
    lapStopwatch,
    resetStopwatch,
  };
}

export type RestTimerController = ReturnType<typeof useRestTimer>;
