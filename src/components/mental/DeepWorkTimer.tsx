import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Pause, Play, RotateCcw, SkipForward } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.tsx';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import { useConfetti } from '../../contexts/ConfettiContext.tsx';
import { apiRequest } from '../../lib/api.ts';
import { startAmbientSoundscape, stopAmbientSoundscape } from '../../lib/audio/ambientSoundscapes.ts';
import { readFocusTimerState } from '../../lib/focus/focusTimer.ts';
import { playFocusCue, triggerHapticFeedback } from '../../lib/gamification/soundAndHaptics.ts';
import { applyToggledHabit, toggleHabitRequest } from '../../lib/habits/habitActions.ts';
import { ECONOMIC_UPGRADE_COPY } from '../../lib/economic/upgradesCopy.ts';
import { todayIso } from '../../lib/utils/format.ts';
import type { WorkSessionItem, StudySessionItem } from '../../types/domain.ts';
import { Panel } from '../ui/Primitives.tsx';
import { AmbientSoundscapeBar } from './AmbientSoundscapeBar.tsx';

type PomodoroPhase = 'focus' | 'shortBreak' | 'longBreak';

interface PomodoroPreset {
  id: 'classic' | 'deep' | 'ultradian';
  focusMin: number;
  shortBreakMin: number;
  longBreakMin: number;
  label: string;
}

const PRESETS: PomodoroPreset[] = [
  { id: 'classic', focusMin: 25, shortBreakMin: 5, longBreakMin: 15, label: '25 / 5' },
  { id: 'deep', focusMin: 50, shortBreakMin: 10, longBreakMin: 20, label: '50 / 10' },
  { id: 'ultradian', focusMin: 90, shortBreakMin: 20, longBreakMin: 30, label: '90 / 20' },
];

const CYCLES_BEFORE_LONG_BREAK = 4;

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

interface DeepWorkTimerProps {
  sessionCategory?: 'work' | 'study';
}

export const DeepWorkTimer: React.FC<DeepWorkTimerProps> = ({
  sessionCategory = 'work',
}) => {
  const { data, setData } = useAuth();
  const { language, timezone, t } = useAppPreferences();
  const { soundEnabled, hapticsEnabled } = useConfetti();
  const dwt = t.mentalGoalsReviews.deepWorkTimer;
  const focusExtra = ECONOMIC_UPGRADE_COPY[language].focusExtra;
  const today = todayIso(timezone);

  const [presetId, setPresetId] = useState<PomodoroPreset['id']>('classic');
  const [phase, setPhase] = useState<PomodoroPhase>('focus');
  const [secondsLeft, setSecondsLeft] = useState<number>(25 * 60);
  const [running, setRunning] = useState(false);
  const [completedPomodoros, setCompletedPomodoros] = useState(0);
  const [sessionTitle, setSessionTitle] = useState('');
  const [linkedHabitId, setLinkedHabitId] = useState<number | ''>('');
  const [autoLogOnComplete, setAutoLogOnComplete] = useState(true);
  const [logging, setLogging] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const availableHabits = useMemo(() => {
    const all = data?.habits ?? [];
    return [...all].sort((a, b) => {
      if (a.pillar === 'mental' && b.pillar !== 'mental') return -1;
      if (b.pillar === 'mental' && a.pillar !== 'mental') return 1;
      return a.name.localeCompare(b.name);
    });
  }, [data?.habits]);

  const preset: PomodoroPreset = useMemo(
    () => PRESETS.find((p) => p.id === presetId) ?? PRESETS[0]!,
    [presetId]
  );

  const phaseDurationSeconds = useMemo(() => {
    if (phase === 'focus') return preset.focusMin * 60;
    if (phase === 'shortBreak') return preset.shortBreakMin * 60;
    return preset.longBreakMin * 60;
  }, [phase, preset]);

  const phaseCompletionHandledRef = useRef(false);
  const endAtMsRef = useRef<number | null>(null);

  const logDeepWorkMinutes = async (minutes: number, titleOverride?: string) => {
    const cleanMinutes = Math.max(1, Math.round(minutes));
    const fallbackTitle = sessionCategory === 'study' ? dwt.studyDefaultTitle : dwt.workDefaultTitle;
    const title = (titleOverride ?? sessionTitle).trim() || fallbackTitle;
    setLogging(true);
    setErrorMsg(null);
    try {
      if (sessionCategory === 'study') {
        const created = await apiRequest<StudySessionItem>('/api/mental/study', {
          method: 'POST',
          body: JSON.stringify({
            subject: title,
            topic: `Pomodoro (${preset.label})`,
            durationMinutes: cleanMinutes,
            lessonsCompleted: 1,
            distractionNotes: '',
            sessionDate: today,
          }),
        });
        setData((prev) =>
          prev ? { ...prev, studySessions: [created, ...prev.studySessions] } : prev
        );
      } else {
        const created = await apiRequest<WorkSessionItem>('/api/mental/work', {
          method: 'POST',
          body: JSON.stringify({
            projectTitle: title,
            category: 'Deep Work',
            durationMinutes: cleanMinutes,
            deliverable: `Pomodoro (${preset.label})`,
            isCompletedProject: false,
            sessionDate: today,
          }),
        });
        setData((prev) =>
          prev ? { ...prev, workSessions: [created, ...prev.workSessions] } : prev
        );
      }
      let extraHabitNote = '';
      if (linkedHabitId !== '') {
        const alreadyDone = data?.habitCompletions.some(
          (hc) => hc.habitId === linkedHabitId && hc.completedOn === today
        );
        if (!alreadyDone) {
          try {
            const toggled = await toggleHabitRequest(linkedHabitId, { completedOn: today });
            setData((prev) => applyToggledHabit(prev, linkedHabitId, today, toggled));
            extraHabitNote = ` · ${focusExtra.habitTickedNotice}`;
          } catch {
            // Keep focus session logged even if habit toggle fails
          }
        }
      }
      setNotice(
        `${dwt.loggedNotice
          .replace('{title}', title)
          .replace('{minutes}', String(cleanMinutes))}${extraHabitNote}`
      );
    } catch (err: any) {
      setErrorMsg(err?.message || dwt.saveError);
    } finally {
      setLogging(false);
    }
  };

  useEffect(() => {
    if (!running) {
      endAtMsRef.current = null;
      return;
    }
    phaseCompletionHandledRef.current = false;
    endAtMsRef.current = Date.now() + Math.max(1, secondsLeft) * 1000;

    const syncRemaining = () => {
      if (endAtMsRef.current === null) return;
      const remaining = Math.max(0, Math.ceil((endAtMsRef.current - Date.now()) / 1000));
      setSecondsLeft(remaining);
    };

    const timerId = window.setInterval(syncRemaining, 500);
    const onVis = () => {
      if (document.visibilityState === 'visible') syncRemaining();
    };
    document.addEventListener('visibilitychange', onVis);

    return () => {
      window.clearInterval(timerId);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [running]);

  useEffect(() => {
    return () => {
      if (readFocusTimerState().status !== 'running') {
        stopAmbientSoundscape();
      }
    };
  }, []);

  useEffect(() => {
    if (!running || secondsLeft > 0 || phaseCompletionHandledRef.current) return;
    phaseCompletionHandledRef.current = true;
    endAtMsRef.current = null;
    setRunning(false);
    stopAmbientSoundscape();

    if (phase === 'focus') {
      playFocusCue('focusComplete', soundEnabled);
      triggerHapticFeedback('focusComplete', hapticsEnabled);
      const nextCompleted = completedPomodoros + 1;
      setCompletedPomodoros(nextCompleted);
      if (autoLogOnComplete) {
        void logDeepWorkMinutes(preset.focusMin);
      }
      const nextPhase: PomodoroPhase =
        nextCompleted % CYCLES_BEFORE_LONG_BREAK === 0 ? 'longBreak' : 'shortBreak';
      setPhase(nextPhase);
      setSecondsLeft(
        (nextPhase === 'longBreak' ? preset.longBreakMin : preset.shortBreakMin) * 60
      );
    } else {
      playFocusCue('breakComplete', soundEnabled);
      triggerHapticFeedback('milestone', hapticsEnabled);
      setPhase('focus');
      setSecondsLeft(preset.focusMin * 60);
    }
  }, [
    running,
    secondsLeft,
    phase,
    completedPomodoros,
    autoLogOnComplete,
    preset,
    soundEnabled,
    hapticsEnabled,
  ]);

  const selectPreset = (nextPreset: PomodoroPreset) => {
    endAtMsRef.current = null;
    setRunning(false);
    stopAmbientSoundscape();
    setPresetId(nextPreset.id);
    if (phase === 'focus') setSecondsLeft(nextPreset.focusMin * 60);
    else if (phase === 'shortBreak') setSecondsLeft(nextPreset.shortBreakMin * 60);
    else setSecondsLeft(nextPreset.longBreakMin * 60);
  };

  const switchPhase = (nextPhase: PomodoroPhase) => {
    endAtMsRef.current = null;
    setRunning(false);
    stopAmbientSoundscape();
    setPhase(nextPhase);
    if (nextPhase === 'focus') setSecondsLeft(preset.focusMin * 60);
    else if (nextPhase === 'shortBreak') setSecondsLeft(preset.shortBreakMin * 60);
    else setSecondsLeft(preset.longBreakMin * 60);
  };

  const resetTimer = () => {
    endAtMsRef.current = null;
    setRunning(false);
    stopAmbientSoundscape();
    setSecondsLeft(phaseDurationSeconds);
  };

  const skipPhase = () => {
    endAtMsRef.current = null;
    setRunning(false);
    stopAmbientSoundscape();
    if (phase === 'focus') {
      const nextPhase: PomodoroPhase =
        (completedPomodoros + 1) % CYCLES_BEFORE_LONG_BREAK === 0
          ? 'longBreak'
          : 'shortBreak';
      switchPhase(nextPhase);
    } else {
      switchPhase('focus');
    }
  };

  const elapsedFocusSeconds = phase === 'focus' ? phaseDurationSeconds - secondsLeft : 0;
  const elapsedFocusMinutes = Math.floor(elapsedFocusSeconds / 60);

  const handleLogCurrentProgress = async () => {
    if (elapsedFocusMinutes < 1) return;
    endAtMsRef.current = null;
    setRunning(false);
    stopAmbientSoundscape();
    await logDeepWorkMinutes(elapsedFocusMinutes);
    playFocusCue('focusComplete', soundEnabled);
    triggerHapticFeedback('focusComplete', hapticsEnabled);
    setCompletedPomodoros((c) => c + 1);
    setSecondsLeft(preset.focusMin * 60);
  };

  const progressRatio =
    phaseDurationSeconds > 0
      ? Math.max(0, Math.min(1, 1 - secondsLeft / phaseDurationSeconds))
      : 0;

  const size = 148;
  const strokeWidth = 8;
  const center = size / 2;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progressRatio);

  const ringColor =
    phase === 'focus'
      ? 'var(--pe-accent-blue)'
      : phase === 'shortBreak'
        ? 'var(--pe-accent-teal)'
        : 'var(--pe-accent-amber)';

  const phaseLabel =
    phase === 'focus'
      ? dwt.focusLabel
      : phase === 'shortBreak'
        ? dwt.shortBreakLabel
        : dwt.longBreakLabel;

  const currentCycleIndex = (completedPomodoros % CYCLES_BEFORE_LONG_BREAK) + 1;

  return (
    <Panel className="p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-base font-semibold text-[#161615] dark:text-ivory">
            {sessionCategory === 'study' ? dwt.studyTimerTitle : dwt.workTimerTitle}
          </h3>
          <p className="text-xs text-[#6F6F6A] dark:text-gray-soft font-mono tabular-nums mt-0.5">
            {phaseLabel}
            <span aria-hidden="true"> · </span>
            {dwt.cycleTemplate
              .replace('{current}', String(currentCycleIndex))
              .replace('{total}', String(CYCLES_BEFORE_LONG_BREAK))}
            {completedPomodoros > 0 && (
              <>
                <span aria-hidden="true"> · </span>
                <span>
                  {completedPomodoros} {dwt.doneSuffix}
                </span>
              </>
            )}
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#F2F0EB] border border-[#E4E2DC] dark:bg-[#141417] dark:border-[#27272A]">
          {PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => selectPreset(p)}
              className={`min-h-[44px] sm:min-h-[30px] px-2.5 sm:px-2 py-1 rounded-md text-[11px] font-mono font-medium transition-colors whitespace-nowrap ${
                presetId === p.id
                  ? 'bg-white text-[#161615] dark:bg-[#27272A] dark:text-ivory'
                  : 'text-[#6F6F6A] hover:text-[#161615] dark:text-gray-soft dark:hover:text-ivory'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Phase selector */}
      <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-[#F2F0EB] border border-[#E4E2DC] dark:bg-[#141417] dark:border-[#27272A]">
        {(
          [
            { id: 'focus', label: dwt.focusLabel },
            { id: 'shortBreak', label: dwt.shortBreakTab },
            { id: 'longBreak', label: dwt.longBreakTab },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => switchPhase(item.id)}
            className={`min-h-[44px] sm:min-h-[34px] px-2 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap truncate ${
              phase === item.id
                ? 'bg-white text-[#161615] dark:bg-[#27272A] dark:text-ivory'
                : 'text-[#6F6F6A] hover:text-[#161615] dark:text-gray-soft dark:hover:text-ivory'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Circular Pomodoro Ring + Controls */}
      <div className="flex flex-col items-center py-2 space-y-4">
        <div
          className="relative inline-flex items-center justify-center"
          style={{ width: size, height: size }}
        >
          <svg width={size} height={size} className="-rotate-90">
            <circle
              cx={center}
              cy={center}
              r={radius}
              fill="none"
              stroke="var(--pe-track)"
              strokeWidth={strokeWidth}
            />
            <circle
              cx={center}
              cy={center}
              r={radius}
              fill="none"
              stroke={ringColor}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              style={{ transition: 'stroke-dashoffset 320ms var(--pe-ease-out)' }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="font-mono text-3xl font-bold text-[#161615] dark:text-ivory tabular-nums tracking-tight">
              {formatClock(secondsLeft)}
            </span>
            <span className="mt-1 text-[11px] font-medium text-[#6F6F6A] dark:text-gray-soft">
              {phaseLabel}
            </span>
          </div>
        </div>

        {/* Cycle progress bars */}
        <div className="flex items-center gap-1.5" aria-hidden="true">
          {Array.from({ length: CYCLES_BEFORE_LONG_BREAK }, (_, idx) => {
            const doneCountInRound = completedPomodoros % CYCLES_BEFORE_LONG_BREAK;
            const filled =
              doneCountInRound === 0 && completedPomodoros > 0
                ? true
                : idx < doneCountInRound;
            return (
              <span
                key={idx}
                className={`h-1.5 w-6 rounded-full transition-colors ${
                  filled
                    ? 'bg-[#2563EB] dark:bg-[#60A5FA]'
                    : idx === doneCountInRound && phase === 'focus'
                      ? 'bg-[#2563EB]/40 dark:bg-[#60A5FA]/40'
                      : 'bg-[#E4E2DC] dark:bg-[#27272A]'
                }`}
              />
            );
          })}
        </div>

        <div className="flex items-center justify-center gap-2 w-full">
          <button
            type="button"
            onClick={() => {
              const nextRunning = !running;
              setNotice(null);
              setRunning(nextRunning);
              if (nextRunning) {
                if (phase === 'focus') {
                  playFocusCue('focusStart', soundEnabled);
                }
                startAmbientSoundscape(soundEnabled);
              } else {
                stopAmbientSoundscape();
              }
            }}
            className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-lg bg-[#161615] text-white hover:bg-[#2D2C2A] dark:bg-ivory dark:text-navy dark:hover:bg-[#E4E4E7] text-xs font-semibold transition-colors whitespace-nowrap"
          >
            {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{running ? dwt.pauseBtn : dwt.startBtn}</span>
          </button>
          <button
            type="button"
            onClick={resetTimer}
            aria-label={dwt.resetAria}
            className="min-h-[44px] min-w-[44px] px-3 py-2 rounded-lg border border-[#E4E2DC] bg-white text-[#161615] hover:bg-[#F2F0EB] dark:border-[#27272A] dark:bg-transparent dark:text-ivory dark:hover:bg-[#202024] inline-flex items-center justify-center"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={skipPhase}
            aria-label={dwt.skipAria}
            className="min-h-[44px] min-w-[44px] px-3 py-2 rounded-lg border border-[#E4E2DC] bg-white text-[#161615] hover:bg-[#F2F0EB] dark:border-[#27272A] dark:bg-transparent dark:text-ivory dark:hover:bg-[#202024] inline-flex items-center justify-center"
          >
            <SkipForward className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Subtle Ambient Soundscapes */}
      <AmbientSoundscapeBar compact />

      {/* Session task + auto-log */}
      <div className="space-y-2.5 pt-2 border-t border-[#E4E2DC] dark:border-[#27272A]">
        <input
          type="text"
          value={sessionTitle}
          onChange={(e) => setSessionTitle(e.target.value)}
          placeholder={dwt.taskPlaceholder}
          className="w-full min-h-[44px] sm:min-h-[38px] px-3 py-1.5 text-xs border rounded-lg"
        />

        {availableHabits.length > 0 && (
          <label className="flex items-center justify-between gap-2 text-xs">
            <span className="text-[var(--pe-text-muted)] shrink-0">{focusExtra.linkHabitLabel}</span>
            <select
              value={linkedHabitId}
              onChange={(e) => setLinkedHabitId(e.target.value ? Number(e.target.value) : '')}
              className="min-w-0 max-w-[220px] min-h-[38px] px-2.5 py-1 text-xs border rounded-lg"
            >
              <option value="">{focusExtra.noLinkedHabit}</option>
              {availableHabits.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.name}
                </option>
              ))}
            </select>
          </label>
        )}

        <div className="flex items-center justify-between gap-2 flex-wrap">
          <label className="inline-flex items-center gap-2 min-h-[44px] sm:min-h-[32px] text-xs text-[#6F6F6A] dark:text-gray-soft cursor-pointer">
            <input
              type="checkbox"
              checked={autoLogOnComplete}
              onChange={(e) => setAutoLogOnComplete(e.target.checked)}
            />
            <span>{dwt.autoLogLabel}</span>
          </label>

          {phase === 'focus' && elapsedFocusMinutes >= 1 && (
            <button
              type="button"
              disabled={logging}
              onClick={handleLogCurrentProgress}
              className="inline-flex items-center gap-1 min-h-[44px] sm:min-h-[32px] px-1 text-xs font-semibold text-teal-deep dark:text-teal-muted hover:underline whitespace-nowrap disabled:opacity-50"
            >
              <Check className="w-3.5 h-3.5" />
              <span>{dwt.logElapsedTemplate.replace('{mins}', String(elapsedFocusMinutes))}</span>
            </button>
          )}
        </div>

        {notice && (
          <p className="text-xs font-medium text-teal-deep dark:text-teal-muted">
            {notice}
          </p>
        )}
        {errorMsg && (
          <p className="text-xs font-medium text-[#B45309] dark:text-[#FBBF24]">
            {errorMsg}
          </p>
        )}
      </div>
    </Panel>
  );
};
