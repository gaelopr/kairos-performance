import React from 'react';
import {
  CloudRain,
  Headphones,
  Pause,
  Play,
  Sparkles,
  Trees,
  Volume2,
  VolumeX,
  Waves,
} from 'lucide-react';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import { useConfetti } from '../../contexts/ConfettiContext.tsx';
import {
  AMBIENT_SOUNDSCAPE_IDS,
  type AmbientSoundscapeId,
  selectAmbientSoundscape,
  setAmbientVolume,
  toggleAmbientPlayback,
  useAmbientSoundscape,
} from '../../lib/audio/ambientSoundscapes.ts';

interface AmbientSoundscapeBarProps {
  compact?: boolean;
}

function getPresetIcon(id: AmbientSoundscapeId) {
  switch (id) {
    case 'none':
      return VolumeX;
    case 'rain':
      return CloudRain;
    case 'brown_noise':
      return Waves;
    case 'forest':
      return Trees;
    case 'focus_pad':
      return Sparkles;
  }
}

export const AmbientSoundscapeBar: React.FC<AmbientSoundscapeBarProps> = ({
  compact = false,
}) => {
  const { t } = useAppPreferences();
  const { soundEnabled, toggleSound } = useConfetti();
  const ambient = useAmbientSoundscape();
  const dwt = t.mentalGoalsReviews.deepWorkTimer;

  const isMuted = !soundEnabled;
  const activePreset = ambient.soundscape;

  return (
    <div
      className={`rounded-xl border border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4] dark:bg-[#141417] ${
        compact ? 'p-3 space-y-2.5' : 'p-3.5 space-y-3'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <Headphones className="w-3.5 h-3.5 text-teal-deep dark:text-teal-muted shrink-0" />
          <span className="text-[11px] font-semibold text-[#454542] dark:text-graphite truncate">
            {dwt.ambientLabel}
          </span>
        </div>

        {isMuted ? (
          <button
            type="button"
            onClick={() => void toggleSound()}
            className="min-h-[44px] sm:min-h-[28px] px-2 text-[11px] font-medium text-amber-deep dark:text-amber-accent hover:underline inline-flex items-center gap-1 shrink-0"
          >
            <VolumeX className="w-3 h-3" />
            <span>{dwt.ambientMutedHint}</span>
          </button>
        ) : (
          activePreset !== 'none' && (
            <button
              type="button"
              onClick={() => toggleAmbientPlayback(soundEnabled)}
              aria-label={ambient.isPlaying ? dwt.ambientStopAria : dwt.ambientPlayAria}
              className={`min-h-[44px] sm:min-h-[28px] px-3 sm:px-2 py-1 sm:py-0.5 rounded-md border text-[11px] font-medium inline-flex items-center gap-1 transition-colors shrink-0 ${
                ambient.isPlaying
                  ? 'border-teal-deep/40 bg-[#E8F5F0] text-teal-deep dark:border-teal-muted/40 dark:bg-[#132A24] dark:text-teal-muted'
                  : 'border-[#E4E2DC] bg-white text-[#454542] hover:text-[#161615] dark:border-[#27272A] dark:bg-[#18181B] dark:text-gray-soft dark:hover:text-ivory'
              }`}
            >
              {ambient.isPlaying ? (
                <Pause className="w-3 h-3" />
              ) : (
                <Play className="w-3 h-3" />
              )}
              <span className="font-mono tabular-nums">
                {Math.round(ambient.volume * 100)}%
              </span>
            </button>
          )
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-1">
        {AMBIENT_SOUNDSCAPE_IDS.map((id) => {
          const Icon = getPresetIcon(id);
          const selected = activePreset === id;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={selected}
              onClick={() =>
                selectAmbientSoundscape(id, {
                  autoPlay: id !== 'none',
                  soundEnabled,
                })
              }
              className={`min-h-[44px] sm:min-h-[34px] px-2 py-1 rounded-lg border text-[11px] font-medium inline-flex items-center justify-center gap-1 transition-colors whitespace-nowrap truncate ${
                selected
                  ? 'border-teal-deep bg-white text-[#161615] shadow-2xs dark:border-teal-muted dark:bg-[#202024] dark:text-ivory'
                  : 'border-transparent bg-transparent text-[#6F6F6A] hover:bg-white/70 hover:text-[#161615] dark:text-gray-soft dark:hover:bg-[#202024] dark:hover:text-ivory'
              }`}
            >
              <Icon
                className={`w-3 h-3 shrink-0 ${
                  selected ? 'text-teal-deep dark:text-teal-muted' : ''
                }`}
              />
              <span className="truncate">{dwt.ambientPresets[id]}</span>
            </button>
          );
        })}
      </div>

      {activePreset !== 'none' && (
        <div className="flex items-center gap-2.5 min-h-[44px] sm:min-h-[28px]">
          <Volume2 className="w-3.5 h-3.5 text-[#6F6F6A] dark:text-gray-soft shrink-0" />
          <input
            type="range"
            min={5}
            max={100}
            step={5}
            aria-label={dwt.ambientVolumeAria}
            value={Math.round(ambient.volume * 100)}
            onChange={(e) => setAmbientVolume(Number(e.target.value) / 100, soundEnabled)}
            className="flex-1 min-h-[44px] sm:min-h-[24px] py-2 sm:py-0 accent-teal-deep dark:accent-teal-muted cursor-pointer"
          />
          <span className="text-[11px] font-mono tabular-nums text-[#6F6F6A] dark:text-gray-soft w-8 text-right shrink-0">
            {Math.round(ambient.volume * 100)}%
          </span>
        </div>
      )}
    </div>
  );
};
