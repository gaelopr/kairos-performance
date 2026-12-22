import React from 'react';
import {
  Bell,
  BellOff,
  BellRing,
  Flag,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  Timer,
  Volume2,
  VolumeX,
  Watch,
} from 'lucide-react';
import { useAppPreferences } from '../../../contexts/AppPreferencesContext.tsx';
import { formatStopwatchClock, getFastestLapId } from '../../../lib/workout/intervalTimer.ts';
import { ProgressBar } from '../../ui/Primitives.tsx';
import { getTimerWidgetCopy } from './timerCopy.ts';
import type { RestTimerController } from './useRestTimer.ts';
import { formatDurationClock } from './workoutTypes.ts';

interface RestTimerPanelProps {
  timer: RestTimerController;
  hasActiveSession: boolean;
}

const RING_RADIUS = 28;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export const RestTimerPanel: React.FC<RestTimerPanelProps> = ({ timer, hasActiveSession }) => {
  const { language, t } = useAppPreferences();
  const wt = t.physical.workoutSuite;
  const copy = getTimerWidgetCopy(language);

  const {
    timerMode,
    setTimerMode,
    restRemaining,
    restTotal,
    restPaused,
    restExerciseContext,
    restCompletedAlert,
    dismissRestCompletedAlert,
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
    toggleStopwatch,
    lapStopwatch,
    resetStopwatch,
  } = timer;

  const restProgress = restRemaining > 0 ? Math.min(1, Math.max(0, restRemaining / Math.max(1, restTotal))) : 0;
  const strokeDashoffset = RING_CIRCUMFERENCE * (1 - restProgress);

  const fastestLapId = getFastestLapId(swSplits);
  const currentSplitElapsedMs = Math.max(0, swElapsedMs - (swSplits[0]?.totalMs ?? 0));

  return (
    <div className="p-3.5 sm:p-4 rounded-xl bg-[var(--pe-inset)] border border-[var(--pe-border)] space-y-3">
      {/* Top Mode Switcher & Utility Toggles */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          role="tablist"
          aria-label={`${wt.restTimer} / ${copy.stopwatch}`}
          className="inline-flex items-center p-1 rounded-lg bg-[var(--pe-surface)] border border-[var(--pe-border)] gap-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={timerMode === 'rest'}
            onClick={() => setTimerMode('rest')}
            className={`min-h-[44px] sm:min-h-[36px] px-3 rounded-md text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
              timerMode === 'rest'
                ? 'bg-[var(--pe-accent-teal)] text-white dark:text-[#08120F]'
                : 'text-[var(--pe-text-secondary)] hover:text-[var(--pe-text)] hover:bg-[var(--pe-control)]'
            }`}
          >
            <Timer className="w-3.5 h-3.5 shrink-0" />
            <span>{wt.restTimer}</span>
            {timerMode !== 'rest' && restRemaining > 0 && (
              <span className="font-mono text-[11px] font-bold tabular-nums text-[var(--pe-accent-teal)]">
                {formatDurationClock(restRemaining)}
              </span>
            )}
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={timerMode === 'stopwatch'}
            onClick={() => setTimerMode('stopwatch')}
            className={`min-h-[44px] sm:min-h-[36px] px-3 rounded-md text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
              timerMode === 'stopwatch'
                ? 'bg-[var(--pe-accent-teal)] text-white dark:text-[#08120F]'
                : 'text-[var(--pe-text-secondary)] hover:text-[var(--pe-text)] hover:bg-[var(--pe-control)]'
            }`}
          >
            <Watch className="w-3.5 h-3.5 shrink-0" />
            <span>{copy.stopwatch}</span>
            {timerMode !== 'stopwatch' && (swRunning || swElapsedMs > 0) && (
              <span className="font-mono text-[11px] font-bold tabular-nums text-[var(--pe-accent-teal)]">
                {formatStopwatchClock(swElapsedMs)}
              </span>
            )}
          </button>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {hasActiveSession && (
            <button
              type="button"
              onClick={() => setAutoRestEnabled((v) => !v)}
              className={`min-h-[44px] sm:min-h-[36px] px-2.5 py-1 rounded-lg border text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                autoRestEnabled
                  ? 'bg-[var(--pe-surface)] border-[var(--pe-accent-teal)]/50 text-[var(--pe-accent-teal)]'
                  : 'bg-[var(--pe-surface)] border-[var(--pe-border)] text-[var(--pe-text-muted)] hover:bg-[var(--pe-control)]'
              }`}
            >
              {wt.restAutoStart}
            </button>
          )}

          <button
            type="button"
            onClick={handleToggleSound}
            className={`min-h-[44px] sm:min-h-[36px] px-2.5 py-1 rounded-lg border text-[11px] font-medium inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors ${
              restSoundEnabled
                ? 'bg-[var(--pe-surface)] border-[var(--pe-accent-teal)]/50 text-[var(--pe-accent-teal)]'
                : 'bg-[var(--pe-surface)] border-[var(--pe-border)] text-[var(--pe-text-muted)] hover:bg-[var(--pe-control)]'
            }`}
          >
            {restSoundEnabled ? <Volume2 className="w-3.5 h-3.5 shrink-0" /> : <VolumeX className="w-3.5 h-3.5 shrink-0" />}
            <span>{wt.restSoundOn}</span>
          </button>

          <button
            type="button"
            onClick={handleToggleBrowserNotify}
            className={`min-h-[44px] sm:min-h-[36px] px-2.5 py-1 rounded-lg border text-[11px] font-medium inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors ${
              notifyPermission === 'denied'
                ? 'bg-[var(--pe-surface)] border-[var(--pe-accent-amber)]/50 text-[var(--pe-accent-amber)]'
                : notifyPermission === 'granted' && restBrowserNotify
                  ? 'bg-[var(--pe-surface)] border-[var(--pe-accent-teal)]/50 text-[var(--pe-accent-teal)]'
                  : 'bg-[var(--pe-surface)] border-[var(--pe-border)] text-[var(--pe-text-muted)] hover:bg-[var(--pe-control)]'
            }`}
          >
            {notifyPermission === 'granted' && restBrowserNotify ? (
              <Bell className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <BellOff className="w-3.5 h-3.5 shrink-0" />
            )}
            <span>
              {notifyPermission === 'denied'
                ? wt.restAlertsBlocked
                : notifyPermission === 'granted' && restBrowserNotify
                  ? wt.restAlertsOn
                  : wt.restEnableAlerts}
            </span>
          </button>
        </div>
      </div>

      {/* Rest Completed Alert Banner (visible regardless of current tab) */}
      {restCompletedAlert && (
        <div className="p-2.5 rounded-xl bg-[var(--pe-surface)] border border-[var(--pe-accent-teal)]/55 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <BellRing className="w-4 h-4 text-[var(--pe-accent-teal)] shrink-0" />
            <div className="text-xs min-w-0">
              <span className="font-bold text-[var(--pe-text)]">{wt.restCompletedTitle}</span>
              <span className="text-[var(--pe-text-secondary)] ml-1.5">{restCompletedAlert}</span>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => triggerRestTimer(60)}
              className="min-h-[44px] sm:min-h-[36px] px-2.5 rounded-lg bg-[var(--pe-inset)] border border-[var(--pe-border)] text-[11px] font-mono font-semibold text-[var(--pe-text)] tabular-nums whitespace-nowrap"
            >
              +60s
            </button>
            <button
              type="button"
              onClick={dismissRestCompletedAlert}
              className="min-h-[44px] sm:min-h-[36px] px-3 rounded-lg bg-[var(--pe-accent-teal)] text-white dark:text-[#08120F] text-[11px] font-bold whitespace-nowrap"
            >
              {wt.restDismiss}
            </button>
          </div>
        </div>
      )}

      {timerMode === 'rest' ? (
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            {/* Circular Countdown Ring + Tabular Readout */}
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
                <svg viewBox="0 0 72 72" className="w-16 h-16 -rotate-90" aria-hidden="true">
                  <circle
                    cx="36"
                    cy="36"
                    r={RING_RADIUS}
                    fill="none"
                    stroke="var(--pe-track)"
                    strokeWidth="5"
                  />
                  <circle
                    cx="36"
                    cy="36"
                    r={RING_RADIUS}
                    fill="none"
                    stroke={
                      restRemaining === 0
                        ? 'var(--pe-border-strong)'
                        : restPaused
                          ? 'var(--pe-accent-amber)'
                          : 'var(--pe-accent-teal)'
                    }
                    strokeWidth="5"
                    strokeLinecap="round"
                    strokeDasharray={RING_CIRCUMFERENCE}
                    strokeDashoffset={restRemaining > 0 ? strokeDashoffset : RING_CIRCUMFERENCE}
                    className="transition-[stroke-dashoffset] duration-200 motion-reduce:transition-none"
                  />
                </svg>
                <Timer
                  className={`w-4 h-4 absolute ${
                    restRemaining > 0 && !restPaused
                      ? 'text-[var(--pe-accent-teal)]'
                      : restPaused && restRemaining > 0
                        ? 'text-[var(--pe-accent-amber)]'
                        : 'text-[var(--pe-text-muted)]'
                  }`}
                />
              </div>

              <div className="min-w-0">
                <div
                  className={`font-mono text-2xl sm:text-3xl font-bold tabular-nums leading-none ${
                    restRemaining > 0
                      ? restPaused
                        ? 'text-[var(--pe-accent-amber)]'
                        : 'text-[var(--pe-accent-teal)]'
                      : 'text-[var(--pe-text)]'
                  }`}
                >
                  {restRemaining > 0 ? formatDurationClock(restRemaining) : '00:00'}
                </div>
                <div className="text-xs text-[var(--pe-text-muted)] mt-1 truncate">
                  {restRemaining > 0
                    ? restExerciseContext || wt.restTimer
                    : copy.readyPrompt}
                </div>
              </div>
            </div>

            {/* Active Countdown Controls or Preset Picker */}
            {restRemaining > 0 ? (
              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  type="button"
                  onClick={toggleRestPause}
                  className="min-h-[44px] sm:min-h-[38px] px-3.5 rounded-lg bg-[var(--pe-surface)] border border-[var(--pe-input-border)] text-xs font-semibold text-[var(--pe-text)] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 hover:bg-[var(--pe-control)] transition-colors"
                >
                  {restPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                  <span>{restPaused ? wt.restResume : wt.restTimerPause}</span>
                </button>
                <button
                  type="button"
                  onClick={() => adjustRestTimer(-15)}
                  className="min-h-[44px] sm:min-h-[38px] px-3 rounded-lg bg-[var(--pe-surface)] border border-[var(--pe-input-border)] text-xs font-mono font-semibold text-[var(--pe-text)] tabular-nums whitespace-nowrap shrink-0 hover:bg-[var(--pe-control)] transition-colors"
                >
                  -15s
                </button>
                <button
                  type="button"
                  onClick={() => adjustRestTimer(15)}
                  className="min-h-[44px] sm:min-h-[38px] px-3 rounded-lg bg-[var(--pe-surface)] border border-[var(--pe-input-border)] text-xs font-mono font-semibold text-[var(--pe-text)] tabular-nums whitespace-nowrap shrink-0 hover:bg-[var(--pe-control)] transition-colors"
                >
                  +15s
                </button>
                <button
                  type="button"
                  onClick={skipRestTimer}
                  className="min-h-[44px] sm:min-h-[38px] px-3.5 rounded-lg bg-[var(--pe-accent-teal)] text-white dark:text-[#08120F] text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 hover:opacity-90 transition-opacity"
                >
                  <SkipForward className="w-3.5 h-3.5" />
                  <span>{wt.skipRest}</span>
                </button>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-1.5">
                {[30, 45, 60, 90, 120, 180].map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => triggerRestTimer(sec)}
                    className="min-h-[44px] sm:min-h-[36px] px-2.5 rounded-lg bg-[var(--pe-surface)] border border-[var(--pe-border)] text-xs font-mono font-semibold text-[var(--pe-text-secondary)] hover:text-[var(--pe-text)] hover:bg-[var(--pe-control)] transition-colors tabular-nums whitespace-nowrap shrink-0"
                  >
                    {sec}s
                  </button>
                ))}
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    min={5}
                    max={900}
                    step={5}
                    value={customRestInput}
                    onChange={(e) => setCustomRestInput(Math.max(5, Math.min(900, Number(e.target.value) || 60)))}
                    aria-label={wt.restCustomSec}
                    className="pe-num-input w-16 min-h-[44px] sm:min-h-[36px] px-2 text-center text-xs font-mono border border-[var(--pe-input-border)] rounded-lg tabular-nums"
                  />
                  <button
                    type="button"
                    onClick={() => triggerRestTimer(customRestInput)}
                    className="min-h-[44px] sm:min-h-[36px] px-3.5 rounded-lg bg-[var(--pe-accent-teal)] text-white dark:text-[#08120F] text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap shrink-0 hover:opacity-90 transition-opacity"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>{wt.restStart}</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {restRemaining > 0 && (
            <ProgressBar
              percent={restProgress * 100}
              colorHex={restPaused ? 'var(--pe-accent-amber)' : 'var(--pe-accent-teal)'}
            />
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {/* Precision Stopwatch Readout & Action Controls */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="min-w-0">
              <div
                className={`font-mono text-2xl sm:text-3xl font-bold tabular-nums leading-none ${
                  swRunning ? 'text-[var(--pe-accent-teal)]' : 'text-[var(--pe-text)]'
                }`}
              >
                {formatStopwatchClock(swElapsedMs)}
              </div>
              <div className="text-xs text-[var(--pe-text-muted)] mt-1 font-mono tabular-nums">
                {swSplits.length > 0
                  ? `${copy.currentLap}: +${formatStopwatchClock(currentSplitElapsedMs)}`
                  : copy.readyPrompt}
              </div>
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              <button
                type="button"
                onClick={toggleStopwatch}
                className={`min-h-[44px] sm:min-h-[38px] px-4 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-opacity ${
                  swRunning
                    ? 'bg-[var(--pe-surface)] border border-[var(--pe-input-border)] text-[var(--pe-text)] hover:bg-[var(--pe-control)]'
                    : 'bg-[var(--pe-accent-teal)] text-white dark:text-[#08120F] hover:opacity-90'
                }`}
              >
                {swRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>
                  {swRunning ? copy.pause : swElapsedMs > 0 ? copy.resume : copy.start}
                </span>
              </button>

              <button
                type="button"
                disabled={!swRunning && swElapsedMs <= 0}
                onClick={lapStopwatch}
                className="min-h-[44px] sm:min-h-[38px] px-3.5 rounded-lg bg-[var(--pe-surface)] border border-[var(--pe-input-border)] text-xs font-semibold text-[var(--pe-text)] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 hover:bg-[var(--pe-control)] disabled:opacity-40 transition-colors"
              >
                <Flag className="w-3.5 h-3.5" />
                <span>{copy.lap}</span>
              </button>

              <button
                type="button"
                disabled={swElapsedMs <= 0 && swSplits.length === 0}
                onClick={resetStopwatch}
                aria-label={copy.reset}
                className="min-h-[44px] sm:min-h-[38px] px-3 rounded-lg bg-[var(--pe-surface)] border border-[var(--pe-border)] text-xs font-semibold text-[var(--pe-text-secondary)] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 hover:text-[var(--pe-text)] hover:bg-[var(--pe-control)] disabled:opacity-40 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{copy.reset}</span>
              </button>
            </div>
          </div>

          {/* Hairline Interval Splits Log */}
          {swSplits.length > 0 && (
            <div className="pt-2.5 border-t border-[var(--pe-border)] space-y-1.5">
              <div className="grid grid-cols-12 px-2 text-[10px] font-semibold uppercase tracking-wider text-[var(--pe-text-muted)]">
                <div className="col-span-4">{copy.lapCol}</div>
                <div className="col-span-4 text-right">{copy.splitCol}</div>
                <div className="col-span-4 text-right">{copy.totalCol}</div>
              </div>
              <div className="max-h-[164px] overflow-y-auto divide-y divide-[var(--pe-border)]">
                {swSplits.map((split) => {
                  const isBest = split.id === fastestLapId;
                  return (
                    <div
                      key={split.id}
                      className="grid grid-cols-12 items-center px-2 py-1.5 text-xs font-mono tabular-nums"
                    >
                      <div className="col-span-4 flex items-center gap-1.5 text-[var(--pe-text)] font-semibold">
                        <span>#{split.lapNumber}</span>
                        {isBest && (
                          <span className="font-sans text-[10px] font-bold uppercase tracking-wider text-[var(--pe-accent-teal)]">
                            {copy.bestLap}
                          </span>
                        )}
                      </div>
                      <div
                        className={`col-span-4 text-right font-semibold ${
                          isBest ? 'text-[var(--pe-accent-teal)]' : 'text-[var(--pe-text-secondary)]'
                        }`}
                      >
                        +{formatStopwatchClock(split.splitMs)}
                      </div>
                      <div className="col-span-4 text-right text-[var(--pe-text-muted)]">
                        {formatStopwatchClock(split.totalMs)}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quick Rest Bridge */}
          <div className="pt-2 border-t border-[var(--pe-border)] flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-medium text-[var(--pe-text-muted)]">
              {copy.quickRest}:
            </span>
            <div className="flex items-center gap-1.5 flex-wrap">
              {[45, 60, 90, 120].map((sec) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => {
                    triggerRestTimer(sec);
                    setTimerMode('rest');
                  }}
                  className="min-h-[44px] sm:min-h-[34px] px-2.5 rounded-lg bg-[var(--pe-surface)] border border-[var(--pe-border)] text-[11px] font-mono font-semibold text-[var(--pe-text-secondary)] hover:text-[var(--pe-text)] hover:bg-[var(--pe-control)] tabular-nums whitespace-nowrap shrink-0 transition-colors"
                >
                  {sec}s
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
