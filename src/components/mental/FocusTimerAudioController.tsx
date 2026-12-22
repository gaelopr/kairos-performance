import React, { useEffect, useRef } from 'react';
import { useConfetti } from '../../contexts/ConfettiContext.tsx';
import {
  startAmbientSoundscape,
  stopAmbientSoundscape,
  syncAmbientMuteState,
} from '../../lib/audio/ambientSoundscapes.ts';
import { type FocusTimerState, useFocusTimer } from '../../lib/focus/focusTimer.ts';
import { playFocusCue, triggerHapticFeedback } from '../../lib/gamification/soundAndHaptics.ts';

export const FocusTimerAudioController: React.FC = () => {
  const focusTimer = useFocusTimer();
  const { soundEnabled, hapticsEnabled } = useConfetti();
  const prevStatusRef = useRef<FocusTimerState['status']>(focusTimer.status);

  useEffect(() => {
    syncAmbientMuteState(soundEnabled);
  }, [soundEnabled]);

  useEffect(() => {
    const prevStatus = prevStatusRef.current;
    const nextStatus = focusTimer.status;
    prevStatusRef.current = nextStatus;

    if (prevStatus === nextStatus) return;

    if (nextStatus === 'running') {
      playFocusCue('focusStart', soundEnabled);
      startAmbientSoundscape(soundEnabled);
      return;
    }

    if (prevStatus === 'running' && nextStatus === 'completed') {
      stopAmbientSoundscape();
      playFocusCue('focusComplete', soundEnabled);
      triggerHapticFeedback('focusComplete', hapticsEnabled);
      return;
    }

    if (prevStatus === 'running' && (nextStatus === 'paused' || nextStatus === 'idle')) {
      stopAmbientSoundscape();
    }
  }, [focusTimer.status, hapticsEnabled, soundEnabled]);

  return null;
};
