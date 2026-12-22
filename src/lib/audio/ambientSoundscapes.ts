import { useEffect, useState } from 'react';
import { getSharedAudioContext } from '../gamification/soundAndHaptics.ts';

export type AmbientSoundscapeId = 'none' | 'rain' | 'brown_noise' | 'forest' | 'focus_pad';

export const AMBIENT_SOUNDSCAPE_IDS: readonly AmbientSoundscapeId[] = [
  'none',
  'rain',
  'brown_noise',
  'forest',
  'focus_pad',
];

export interface AmbientSoundscapePrefs {
  soundscape: AmbientSoundscapeId;
  volume: number;
}

export interface AmbientSoundscapeState extends AmbientSoundscapePrefs {
  isPlaying: boolean;
}

const STORAGE_KEY = 'kairos_ambient_soundscape_v1';
const EVENT_NAME = 'kairos:ambient-soundscape-updated';
const DEFAULT_VOLUME = 0.35;
const MAX_MASTER_GAIN = 0.24;

export function normalizeAmbientSoundscapeId(value: unknown): AmbientSoundscapeId {
  if (
    value === 'none' ||
    value === 'rain' ||
    value === 'brown_noise' ||
    value === 'forest' ||
    value === 'focus_pad'
  ) {
    return value;
  }
  return 'none';
}

export function clampAmbientVolume(value: unknown, fallback = DEFAULT_VOLUME): number {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return fallback;
  return Math.max(0.05, Math.min(1, Math.round(numeric * 100) / 100));
}

export function normalizeAmbientPrefs(raw: unknown): AmbientSoundscapePrefs {
  const input = (raw && typeof raw === 'object' ? raw : {}) as Partial<AmbientSoundscapePrefs>;
  return {
    soundscape: normalizeAmbientSoundscapeId(input.soundscape),
    volume: clampAmbientVolume(input.volume, DEFAULT_VOLUME),
  };
}

export function readStoredAmbientPrefs(): AmbientSoundscapePrefs {
  if (typeof window === 'undefined') {
    return { soundscape: 'none', volume: DEFAULT_VOLUME };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { soundscape: 'none', volume: DEFAULT_VOLUME };
    return normalizeAmbientPrefs(JSON.parse(raw));
  } catch {
    return { soundscape: 'none', volume: DEFAULT_VOLUME };
  }
}

function saveStoredAmbientPrefs(prefs: AmbientSoundscapePrefs): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // ignore storage failures
  }
}

export function createSeamlessNoiseSamples(
  sampleCount: number,
  mode: 'pink' | 'brown',
  rng: () => number = Math.random
): Float32Array<ArrayBuffer> {
  const safeCount = Math.max(256, Math.floor(sampleCount));
  const data = new Float32Array(new ArrayBuffer(safeCount * 4));

  if (mode === 'brown') {
    let lastOut = 0;
    for (let i = 0; i < safeCount; i += 1) {
      const white = rng() * 2 - 1;
      lastOut = (lastOut + 0.02 * white) / 1.02;
      data[i] = Math.max(-1, Math.min(1, lastOut * 3.1));
    }
  } else {
    // Paul Kellet's refined pink noise approximation
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let b3 = 0;
    let b4 = 0;
    let b5 = 0;
    let b6 = 0;
    for (let i = 0; i < safeCount; i += 1) {
      const white = rng() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.969 * b2 + white * 0.153852;
      b3 = 0.8665 * b3 + white * 0.3104856;
      b4 = 0.55 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.016898;
      const sample = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
      b6 = white * 0.115926;
      data[i] = Math.max(-1, Math.min(1, sample));
    }
  }

  // Raised-cosine crossfade across loop boundary so looping has zero audible click
  const fadeLen = Math.min(Math.floor(safeCount * 0.1), 8192);
  if (fadeLen > 8) {
    for (let i = 0; i < fadeLen; i += 1) {
      const t = i / (fadeLen - 1);
      const fadeIn = Math.sin((t * Math.PI) / 2);
      const fadeOut = Math.cos((t * Math.PI) / 2);
      const tailIdx = safeCount - fadeLen + i;
      const headVal = data[i]!;
      const tailVal = data[tailIdx]!;
      data[i] = headVal * fadeIn + tailVal * fadeOut;
      data[tailIdx] = tailVal * fadeIn + headVal * fadeOut;
    }
  }

  return data;
}

interface ActiveAudioEngine {
  id: number;
  preset: AmbientSoundscapeId;
  masterGain: GainNode;
  cleanup: () => void;
}

let currentPrefs: AmbientSoundscapePrefs = readStoredAmbientPrefs();
let activeEngine: ActiveAudioEngine | null = null;
let stopTimeoutId: number | null = null;
let nextEngineId = 1;
let isCurrentlyPlaying = false;

function emitAmbientState(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent<AmbientSoundscapeState>(EVENT_NAME, {
      detail: getAmbientSoundscapeState(),
    })
  );
}

export function getAmbientSoundscapeState(): AmbientSoundscapeState {
  return {
    ...currentPrefs,
    isPlaying: isCurrentlyPlaying,
  };
}

function buildAudioBuffer(ctx: AudioContext, seconds: number, mode: 'pink' | 'brown'): AudioBuffer {
  const sampleCount = Math.max(256, Math.floor(ctx.sampleRate * seconds));
  const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
  const samples = createSeamlessNoiseSamples(sampleCount, mode);
  buffer.copyToChannel(samples, 0);
  return buffer;
}

function teardownEngineNow(engine: ActiveAudioEngine | null): void {
  if (!engine) return;
  try {
    engine.cleanup();
  } catch {
    // ignore cleanup errors
  }
}

function createPresetEngine(
  ctx: AudioContext,
  preset: Exclude<AmbientSoundscapeId, 'none'>,
  volume: number
): ActiveAudioEngine {
  const masterGain = ctx.createGain();
  const now = ctx.currentTime;
  const targetGain = volume * MAX_MASTER_GAIN;
  masterGain.gain.setValueAtTime(0.0001, now);
  masterGain.gain.setTargetAtTime(targetGain, now, 0.25);
  masterGain.connect(ctx.destination);

  const stoppers: Array<() => void> = [];

  if (preset === 'brown_noise') {
    const src = ctx.createBufferSource();
    src.buffer = buildAudioBuffer(ctx, 4, 'brown');
    src.loop = true;

    const lpf = ctx.createBiquadFilter();
    lpf.type = 'lowpass';
    lpf.frequency.setValueAtTime(460, now);
    lpf.Q.setValueAtTime(0.65, now);

    const warmth = ctx.createBiquadFilter();
    warmth.type = 'lowshelf';
    warmth.frequency.setValueAtTime(140, now);
    warmth.gain.setValueAtTime(3.5, now);

    const trim = ctx.createGain();
    trim.gain.setValueAtTime(0.95, now);

    src.connect(lpf);
    lpf.connect(warmth);
    warmth.connect(trim);
    trim.connect(masterGain);
    src.start(now);
    stoppers.push(() => {
      src.stop();
      src.disconnect();
    });
  } else if (preset === 'rain') {
    const baseSrc = ctx.createBufferSource();
    baseSrc.buffer = buildAudioBuffer(ctx, 4, 'pink');
    baseSrc.loop = true;

    const rainLpf = ctx.createBiquadFilter();
    rainLpf.type = 'lowpass';
    rainLpf.frequency.setValueAtTime(1350, now);
    rainLpf.Q.setValueAtTime(0.7, now);

    const bodyDip = ctx.createBiquadFilter();
    bodyDip.type = 'peaking';
    bodyDip.frequency.setValueAtTime(420, now);
    bodyDip.gain.setValueAtTime(2.0, now);

    const dropSrc = ctx.createBufferSource();
    dropSrc.buffer = buildAudioBuffer(ctx, 3.5, 'pink');
    dropSrc.loop = true;

    const dropBp = ctx.createBiquadFilter();
    dropBp.type = 'bandpass';
    dropBp.frequency.setValueAtTime(2400, now);
    dropBp.Q.setValueAtTime(1.8, now);

    const dropGain = ctx.createGain();
    dropGain.gain.setValueAtTime(0.18, now);

    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(0.11, now);
    const lfoGain = ctx.createGain();
    lfoGain.gain.setValueAtTime(0.08, now);
    lfo.connect(lfoGain);
    lfoGain.connect(dropGain.gain);

    baseSrc.connect(rainLpf);
    rainLpf.connect(bodyDip);
    bodyDip.connect(masterGain);

    dropSrc.connect(dropBp);
    dropBp.connect(dropGain);
    dropGain.connect(masterGain);

    baseSrc.start(now);
    dropSrc.start(now);
    lfo.start(now);

    stoppers.push(() => {
      baseSrc.stop();
      dropSrc.stop();
      lfo.stop();
      baseSrc.disconnect();
      dropSrc.disconnect();
      lfo.disconnect();
    });
  } else if (preset === 'forest') {
    const breezeSrc = ctx.createBufferSource();
    breezeSrc.buffer = buildAudioBuffer(ctx, 4.5, 'pink');
    breezeSrc.loop = true;

    const windBp1 = ctx.createBiquadFilter();
    windBp1.type = 'bandpass';
    windBp1.frequency.setValueAtTime(340, now);
    windBp1.Q.setValueAtTime(1.4, now);

    const windBp2 = ctx.createBiquadFilter();
    windBp2.type = 'bandpass';
    windBp2.frequency.setValueAtTime(840, now);
    windBp2.Q.setValueAtTime(1.9, now);

    const lfo1 = ctx.createOscillator();
    lfo1.type = 'sine';
    lfo1.frequency.setValueAtTime(0.065, now);
    const lfo1Depth = ctx.createGain();
    lfo1Depth.gain.setValueAtTime(130, now);
    lfo1.connect(lfo1Depth);
    lfo1Depth.connect(windBp1.frequency);

    const lfo2 = ctx.createOscillator();
    lfo2.type = 'sine';
    lfo2.frequency.setValueAtTime(0.105, now);
    const lfo2Depth = ctx.createGain();
    lfo2Depth.gain.setValueAtTime(240, now);
    lfo2.connect(lfo2Depth);
    lfo2Depth.connect(windBp2.frequency);

    const leafGain = ctx.createGain();
    leafGain.gain.setValueAtTime(0.32, now);

    breezeSrc.connect(windBp1);
    windBp1.connect(masterGain);

    breezeSrc.connect(windBp2);
    windBp2.connect(leafGain);
    leafGain.connect(masterGain);

    // Subtle organic harmonic undertone
    const hum = ctx.createOscillator();
    hum.type = 'sine';
    hum.frequency.setValueAtTime(196.0, now);
    const humGain = ctx.createGain();
    humGain.gain.setValueAtTime(0.045, now);
    hum.connect(humGain);
    humGain.connect(masterGain);

    breezeSrc.start(now);
    lfo1.start(now);
    lfo2.start(now);
    hum.start(now);

    stoppers.push(() => {
      breezeSrc.stop();
      lfo1.stop();
      lfo2.stop();
      hum.stop();
      breezeSrc.disconnect();
      lfo1.disconnect();
      lfo2.disconnect();
      hum.disconnect();
    });
  } else {
    // focus_pad: D-major-9 meditative warm pad
    const padFilter = ctx.createBiquadFilter();
    padFilter.type = 'lowpass';
    padFilter.frequency.setValueAtTime(420, now);
    padFilter.Q.setValueAtTime(0.8, now);
    padFilter.connect(masterGain);

    const breatheLfo = ctx.createOscillator();
    breatheLfo.type = 'sine';
    breatheLfo.frequency.setValueAtTime(0.08, now);
    const breatheDepth = ctx.createGain();
    breatheDepth.gain.setValueAtTime(130, now);
    breatheLfo.connect(breatheDepth);
    breatheDepth.connect(padFilter.frequency);
    breatheLfo.start(now);

    const notes: Array<{ freq: number; gain: number; type: OscillatorType }> = [
      { freq: 146.83, gain: 0.24, type: 'sine' }, // D3
      { freq: 220.0, gain: 0.16, type: 'sine' }, // A3
      { freq: 329.63, gain: 0.08, type: 'triangle' }, // E4
      { freq: 73.42, gain: 0.14, type: 'sine' }, // D2
    ];

    const oscNodes: OscillatorNode[] = [breatheLfo];
    for (const note of notes) {
      const osc = ctx.createOscillator();
      osc.type = note.type;
      osc.frequency.setValueAtTime(note.freq, now);
      const voiceGain = ctx.createGain();
      voiceGain.gain.setValueAtTime(note.gain, now);
      osc.connect(voiceGain);
      voiceGain.connect(padFilter);
      osc.start(now);
      oscNodes.push(osc);
    }

    stoppers.push(() => {
      for (const osc of oscNodes) {
        osc.stop();
        osc.disconnect();
      }
      padFilter.disconnect();
    });
  }

  return {
    id: nextEngineId++,
    preset,
    masterGain,
    cleanup: () => {
      for (const stopFn of stoppers) {
        try {
          stopFn();
        } catch {
          // ignore already-stopped nodes
        }
      }
      try {
        masterGain.disconnect();
      } catch {
        // ignore
      }
    },
  };
}

export function stopAmbientSoundscape(): void {
  if (stopTimeoutId !== null && typeof window !== 'undefined') {
    window.clearTimeout(stopTimeoutId);
    stopTimeoutId = null;
  }

  const engine = activeEngine;
  activeEngine = null;
  isCurrentlyPlaying = false;
  emitAmbientState();

  if (!engine) return;

  const ctx = getSharedAudioContext();
  if (ctx && typeof window !== 'undefined') {
    try {
      engine.masterGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.12);
      stopTimeoutId = window.setTimeout(() => {
        stopTimeoutId = null;
        teardownEngineNow(engine);
      }, 420);
      return;
    } catch {
      // fallback to immediate cleanup
    }
  }
  teardownEngineNow(engine);
}

export function startAmbientSoundscape(soundEnabled = true): boolean {
  if (!soundEnabled || currentPrefs.soundscape === 'none') {
    if (isCurrentlyPlaying || activeEngine) {
      stopAmbientSoundscape();
    }
    return false;
  }

  if (activeEngine && activeEngine.preset === currentPrefs.soundscape && isCurrentlyPlaying) {
    const ctx = getSharedAudioContext();
    if (ctx) {
      activeEngine.masterGain.gain.setTargetAtTime(
        currentPrefs.volume * MAX_MASTER_GAIN,
        ctx.currentTime,
        0.1
      );
    }
    return true;
  }

  const ctx = getSharedAudioContext();
  if (!ctx) return false;

  if (stopTimeoutId !== null && typeof window !== 'undefined') {
    window.clearTimeout(stopTimeoutId);
    stopTimeoutId = null;
  }
  if (activeEngine) {
    teardownEngineNow(activeEngine);
    activeEngine = null;
  }

  try {
    activeEngine = createPresetEngine(ctx, currentPrefs.soundscape, currentPrefs.volume);
    isCurrentlyPlaying = true;
    emitAmbientState();
    return true;
  } catch {
    activeEngine = null;
    isCurrentlyPlaying = false;
    emitAmbientState();
    return false;
  }
}

export function selectAmbientSoundscape(
  id: AmbientSoundscapeId,
  options?: { autoPlay?: boolean; soundEnabled?: boolean }
): AmbientSoundscapeState {
  const normalized = normalizeAmbientSoundscapeId(id);
  currentPrefs = { ...currentPrefs, soundscape: normalized };
  saveStoredAmbientPrefs(currentPrefs);

  if (normalized === 'none') {
    stopAmbientSoundscape();
    return getAmbientSoundscapeState();
  }

  const shouldPlay = options?.autoPlay ?? true;
  const soundEnabled = options?.soundEnabled ?? true;

  if (shouldPlay && soundEnabled) {
    if (activeEngine) {
      teardownEngineNow(activeEngine);
      activeEngine = null;
      isCurrentlyPlaying = false;
    }
    startAmbientSoundscape(soundEnabled);
  } else {
    emitAmbientState();
  }

  return getAmbientSoundscapeState();
}

export function setAmbientVolume(volume: number, soundEnabled = true): AmbientSoundscapeState {
  const clamped = clampAmbientVolume(volume, currentPrefs.volume);
  currentPrefs = { ...currentPrefs, volume: clamped };
  saveStoredAmbientPrefs(currentPrefs);

  if (activeEngine && isCurrentlyPlaying && soundEnabled) {
    const ctx = getSharedAudioContext();
    if (ctx) {
      activeEngine.masterGain.gain.setTargetAtTime(
        clamped * MAX_MASTER_GAIN,
        ctx.currentTime,
        0.06
      );
    }
  }
  emitAmbientState();
  return getAmbientSoundscapeState();
}

export function toggleAmbientPlayback(soundEnabled = true): boolean {
  if (!soundEnabled || currentPrefs.soundscape === 'none') {
    stopAmbientSoundscape();
    return false;
  }
  if (isCurrentlyPlaying) {
    stopAmbientSoundscape();
    return false;
  }
  return startAmbientSoundscape(soundEnabled);
}

export function syncAmbientMuteState(soundEnabled: boolean): void {
  if (!soundEnabled && (isCurrentlyPlaying || activeEngine)) {
    stopAmbientSoundscape();
  }
}

export function useAmbientSoundscape(): AmbientSoundscapeState {
  const [state, setState] = useState<AmbientSoundscapeState>(() => getAmbientSoundscapeState());

  useEffect(() => {
    const onCustom = (event: Event) => {
      const detail = (event as CustomEvent<AmbientSoundscapeState>).detail;
      if (detail) {
        setState(detail);
      } else {
        setState(getAmbientSoundscapeState());
      }
    };
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) {
        currentPrefs = readStoredAmbientPrefs();
        setState(getAmbientSoundscapeState());
      }
    };

    window.addEventListener(EVENT_NAME, onCustom);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(EVENT_NAME, onCustom);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  return state;
}
