export type CelebrationSoundKind =
  | 'xp'
  | 'habit'
  | 'milestone'
  | 'goal'
  | 'chest'
  | 'levelUp'
  | 'freeze'
  | 'focusStart'
  | 'focusComplete'
  | 'breakComplete';

export type FocusCueKind = 'focusStart' | 'focusComplete' | 'breakComplete';

export interface ToneStepSpec {
  freq: number;
  offsetSec: number;
  durationSec: number;
  gainPeak: number;
  type: OscillatorType;
  attackSec?: number;
}

let sharedAudioCtx: AudioContext | null = null;

export function getSharedAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx) {
    try {
      sharedAudioCtx = new AudioCtx();
    } catch {
      return null;
    }
  }
  if (sharedAudioCtx.state === 'suspended') {
    void sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

export function getToneSpecsForSoundKind(kind: CelebrationSoundKind): ToneStepSpec[] {
  switch (kind) {
    case 'xp':
      return [
        { freq: 587.33, offsetSec: 0, durationSec: 0.12, gainPeak: 0.065, type: 'sine' },
        { freq: 880.0, offsetSec: 0.06, durationSec: 0.18, gainPeak: 0.075, type: 'triangle' },
      ];
    case 'habit':
      return [
        { freq: 523.25, offsetSec: 0, durationSec: 0.12, gainPeak: 0.065, type: 'triangle' },
        { freq: 659.25, offsetSec: 0.055, durationSec: 0.15, gainPeak: 0.075, type: 'triangle' },
        { freq: 783.99, offsetSec: 0.11, durationSec: 0.22, gainPeak: 0.07, type: 'sine' },
      ];
    case 'milestone':
      return [
        { freq: 523.25, offsetSec: 0, durationSec: 0.16, gainPeak: 0.065, type: 'sine' },
        { freq: 659.25, offsetSec: 0.07, durationSec: 0.19, gainPeak: 0.07, type: 'triangle' },
        { freq: 783.99, offsetSec: 0.14, durationSec: 0.28, gainPeak: 0.075, type: 'sine' },
        { freq: 987.77, offsetSec: 0.21, durationSec: 0.34, gainPeak: 0.05, type: 'sine' },
      ];
    case 'goal':
      return [
        { freq: 261.63, offsetSec: 0, durationSec: 0.55, gainPeak: 0.045, type: 'sine', attackSec: 0.03 },
        { freq: 523.25, offsetSec: 0.01, durationSec: 0.22, gainPeak: 0.07, type: 'sine' },
        { freq: 659.25, offsetSec: 0.085, durationSec: 0.26, gainPeak: 0.075, type: 'triangle' },
        { freq: 783.99, offsetSec: 0.16, durationSec: 0.32, gainPeak: 0.075, type: 'sine' },
        { freq: 1046.5, offsetSec: 0.24, durationSec: 0.48, gainPeak: 0.08, type: 'sine' },
        { freq: 1174.66, offsetSec: 0.31, durationSec: 0.56, gainPeak: 0.045, type: 'sine', attackSec: 0.03 },
      ];
    case 'chest':
      return [
        { freq: 440.0, offsetSec: 0, durationSec: 0.12, gainPeak: 0.07, type: 'triangle' },
        { freq: 554.37, offsetSec: 0.07, durationSec: 0.14, gainPeak: 0.075, type: 'triangle' },
        { freq: 659.25, offsetSec: 0.14, durationSec: 0.18, gainPeak: 0.08, type: 'triangle' },
        { freq: 880.0, offsetSec: 0.22, durationSec: 0.28, gainPeak: 0.09, type: 'sine' },
        { freq: 1108.73, offsetSec: 0.3, durationSec: 0.38, gainPeak: 0.065, type: 'sine' },
      ];
    case 'levelUp':
      return [
        { freq: 523.25, offsetSec: 0, durationSec: 0.13, gainPeak: 0.075, type: 'triangle' },
        { freq: 659.25, offsetSec: 0.08, durationSec: 0.14, gainPeak: 0.075, type: 'triangle' },
        { freq: 783.99, offsetSec: 0.16, durationSec: 0.16, gainPeak: 0.085, type: 'triangle' },
        { freq: 1046.5, offsetSec: 0.24, durationSec: 0.42, gainPeak: 0.09, type: 'sine' },
      ];
    case 'freeze':
      return [
        { freq: 783.99, offsetSec: 0, durationSec: 0.16, gainPeak: 0.055, type: 'sine' },
        { freq: 1174.66, offsetSec: 0.08, durationSec: 0.26, gainPeak: 0.06, type: 'sine' },
      ];
    case 'focusStart':
      return [
        { freq: 293.66, offsetSec: 0, durationSec: 0.42, gainPeak: 0.045, type: 'sine', attackSec: 0.04 },
        { freq: 440.0, offsetSec: 0.07, durationSec: 0.52, gainPeak: 0.05, type: 'sine', attackSec: 0.04 },
      ];
    case 'focusComplete':
      return [
        { freq: 261.63, offsetSec: 0, durationSec: 0.85, gainPeak: 0.045, type: 'sine', attackSec: 0.035 },
        { freq: 523.25, offsetSec: 0.01, durationSec: 0.72, gainPeak: 0.065, type: 'sine', attackSec: 0.025 },
        { freq: 783.99, offsetSec: 0.12, durationSec: 0.78, gainPeak: 0.055, type: 'sine', attackSec: 0.03 },
        { freq: 1046.5, offsetSec: 0.24, durationSec: 0.88, gainPeak: 0.04, type: 'sine', attackSec: 0.035 },
      ];
    case 'breakComplete':
      return [
        { freq: 440.0, offsetSec: 0, durationSec: 0.28, gainPeak: 0.055, type: 'sine', attackSec: 0.025 },
        { freq: 587.33, offsetSec: 0.12, durationSec: 0.44, gainPeak: 0.06, type: 'sine', attackSec: 0.025 },
      ];
  }
}

function scheduleTone(ctx: AudioContext, step: ToneStepSpec) {
  const now = ctx.currentTime + step.offsetSec;
  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc.type = step.type;
  osc.frequency.setValueAtTime(step.freq, now);

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(Math.min(4200, step.freq * 3.5), now);

  const attack = Math.min(step.durationSec * 0.4, step.attackSec ?? 0.015);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(step.gainPeak, now + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + step.durationSec);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + step.durationSec + 0.03);
}

export function playCelebrationSound(kind: CelebrationSoundKind, enabled: boolean): void {
  if (!enabled) return;
  const ctx = getSharedAudioContext();
  if (!ctx) return;

  try {
    const specs = getToneSpecsForSoundKind(kind);
    for (const step of specs) {
      scheduleTone(ctx, step);
    }
  } catch {
    // ignore Web Audio autoplay blocks cleanly
  }
}

export function playFocusCue(cue: FocusCueKind, enabled: boolean): void {
  playCelebrationSound(cue, enabled);
}

export function triggerHapticFeedback(kind: CelebrationSoundKind, enabled: boolean): void {
  if (!enabled || typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
  try {
    if (kind === 'goal' || kind === 'chest' || kind === 'levelUp' || kind === 'focusComplete') {
      navigator.vibrate([20, 35, 35]);
    } else if (kind === 'habit' || kind === 'milestone') {
      navigator.vibrate([16, 20, 16]);
    } else {
      navigator.vibrate(14);
    }
  } catch {
    // ignore platforms without vibration permissions
  }
}
