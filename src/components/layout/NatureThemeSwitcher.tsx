import React, { useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, ChevronDown, Moon, Sparkles, Sun, Trees, Waves } from 'lucide-react';
import { createPopoverVariants, EASE_OUT_EXPO, staggerDelay } from '../../lib/motion/presets.ts';
import { useAuth } from '../../contexts/AuthContext.tsx';
import {
  DEFAULT_ACCESSIBILITY,
  useAppPreferences,
} from '../../contexts/AppPreferencesContext.tsx';
import { apiRequest } from '../../lib/api.ts';
import {
  NATURE_THEME_IDS,
  NATURE_THEME_PRESETS,
} from '../../lib/theme/natureTheme.ts';
import type {
  AccessibilitySettings,
  NatureTheme,
  WorkspacePatch,
} from '../../types/domain.ts';

interface NatureThemeSwitcherProps {
  variant?: 'popover' | 'cards';
  onSelectTheme?: (theme: NatureTheme) => void;
}

const ThemeFloraIcon: React.FC<{ theme: NatureTheme; className?: string }> = ({
  theme,
  className = 'w-4 h-4',
}) => {
  if (theme === 'deep_ocean') return <Waves className={className} />;
  if (theme === 'sunset_desert') return <Sun className={className} />;
  return <Trees className={className} />;
};

const BotanicalBannerArt: React.FC<{
  theme: NatureTheme;
  isDark: boolean;
}> = ({ theme, isDark }) => {
  const gradId = useId();

  if (theme === 'deep_ocean') {
    return (
      <svg
        viewBox="0 0 240 96"
        aria-hidden="true"
        className="w-full h-full block"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={isDark ? '#061120' : '#E0F2FE'} />
            <stop offset="55%" stopColor={isDark ? '#0C243D' : '#CBEAF8'} />
            <stop offset="100%" stopColor={isDark ? '#0E3446' : '#CCFBF1'} />
          </linearGradient>
        </defs>
        <rect width="240" height="96" fill={`url(#${gradId})`} />
        <circle
          cx="188"
          cy="26"
          r="15"
          fill={isDark ? '#38BDF8' : '#0284C7'}
          fillOpacity={isDark ? 0.25 : 0.16}
        />
        <circle cx="188" cy="26" r="7" fill={isDark ? '#7DD3FC' : '#0369A1'} fillOpacity="0.65" />
        <path
          d="M0 64 Q48 48 96 62 T192 58 T240 66 L240 96 L0 96 Z"
          fill={isDark ? '#123857' : '#7DD3FC'}
          fillOpacity="0.38"
        />
        <path
          d="M0 74 Q60 62 120 75 T240 70 L240 96 L0 96 Z"
          fill={isDark ? '#0D4A5E' : '#2DD4BF'}
          fillOpacity="0.32"
        />
        <path
          d="M36 96 C32 76 42 58 34 38 C42 54 44 74 44 96 Z"
          fill={isDark ? '#2DD4BF' : '#0369A1'}
          fillOpacity="0.45"
        />
        <path
          d="M52 96 C54 78 62 64 56 48 C63 62 62 78 60 96 Z"
          fill={isDark ? '#38BDF8' : '#0EA5E9'}
          fillOpacity="0.40"
        />
      </svg>
    );
  }

  if (theme === 'sunset_desert') {
    return (
      <svg
        viewBox="0 0 240 96"
        aria-hidden="true"
        className="w-full h-full block"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={isDark ? '#1A0F13' : '#FDE8D3'} />
            <stop offset="55%" stopColor={isDark ? '#31191A' : '#FAD5BE'} />
            <stop offset="100%" stopColor={isDark ? '#42221B' : '#F7DFD4'} />
          </linearGradient>
        </defs>
        <rect width="240" height="96" fill={`url(#${gradId})`} />
        <circle
          cx="182"
          cy="34"
          r="18"
          fill={isDark ? '#FB923C' : '#EA580C'}
          fillOpacity={isDark ? 0.25 : 0.18}
        />
        <circle cx="182" cy="34" r="9" fill={isDark ? '#FBBF24' : '#C2410C'} fillOpacity="0.72" />
        <path
          d="M0 68 Q65 48 135 66 T240 60 L240 96 L0 96 Z"
          fill={isDark ? '#542A23' : '#FDBA74'}
          fillOpacity="0.42"
        />
        <path
          d="M0 78 Q72 68 150 80 T240 74 L240 96 L0 96 Z"
          fill={isDark ? '#3B1E1B' : '#C2410C'}
          fillOpacity="0.28"
        />
        <path
          d="M42 96 L35 54 L46 96 L48 44 L52 96 L64 56 L55 96 Z"
          fill={isDark ? '#FB923C' : '#9A3412'}
          fillOpacity="0.48"
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 240 96"
      aria-hidden="true"
      className="w-full h-full block"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={isDark ? '#071410' : '#E3F4EA'} />
          <stop offset="55%" stopColor={isDark ? '#102920' : '#D5EDE0'} />
          <stop offset="100%" stopColor={isDark ? '#15362A' : '#E7F5DC'} />
        </linearGradient>
      </defs>
      <rect width="240" height="96" fill={`url(#${gradId})`} />
      <circle
        cx="188"
        cy="28"
        r="16"
        fill={isDark ? '#2CC295' : '#10B981'}
        fillOpacity={isDark ? 0.24 : 0.16}
      />
      <circle cx="188" cy="28" r="7.5" fill={isDark ? '#6EE7B7' : '#0D7A5F'} fillOpacity="0.68" />
      <path
        d="M0 68 Q62 46 130 66 T240 58 L240 96 L0 96 Z"
        fill={isDark ? '#14382B' : '#86EFAC'}
        fillOpacity="0.34"
      />
      <path
        d="M0 78 Q82 64 162 78 T240 72 L240 96 L0 96 Z"
        fill={isDark ? '#0D261D' : '#0D7A5F'}
        fillOpacity="0.24"
      />
      <path
        d="M34 96 C36 72 48 52 62 36 C50 56 45 76 44 96 Z"
        fill={isDark ? '#2CC295' : '#0D7A5F'}
        fillOpacity="0.50"
      />
      <path
        d="M28 96 C24 76 28 58 38 44 C33 62 34 78 36 96 Z"
        fill={isDark ? '#4ADE80' : '#15803D'}
        fillOpacity="0.42"
      />
    </svg>
  );
};

export const NatureThemeSwitcher: React.FC<NatureThemeSwitcherProps> = ({
  variant = 'popover',
  onSelectTheme,
}) => {
  const { data, applyWorkspacePatch } = useAuth();
  const {
    accessibility,
    setAccessibility,
    natureTheme,
    setNatureTheme,
    resolvedTheme,
    setThemeMode,
    t,
  } = useAppPreferences();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const isDark = resolvedTheme === 'dark';
  const copy = t.settings;
  const osReduced =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const reducedMotion = accessibility.reducedMotion || osReduced;
  const popoverVariants = createPopoverVariants(reducedMotion);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const handleChooseTheme = async (themeId: NatureTheme) => {
    if (onSelectTheme) {
      onSelectTheme(themeId);
      setOpen(false);
      return;
    }

    const nextAccessibility: AccessibilitySettings = {
      ...DEFAULT_ACCESSIBILITY,
      ...accessibility,
      natureTheme: themeId,
    };
    setNatureTheme(themeId);
    setAccessibility(nextAccessibility);
    setOpen(false);

    if (data?.user) {
      try {
        const updated = await apiRequest<WorkspacePatch>('/api/settings', {
          method: 'PATCH',
          body: JSON.stringify({
            preferences: { accessibilitySettings: nextAccessibility },
          }),
        });
        applyWorkspacePatch(updated);
      } catch {
        // Local theme preference remains active seamlessly offline
      }
    }
  };

  if (variant === 'cards') {
    return (
      <div
        className="grid grid-cols-1 sm:grid-cols-3 gap-3"
        role="radiogroup"
        aria-label={copy.natureThemeTitle}
      >
        {NATURE_THEME_IDS.map((id) => {
          const preset = NATURE_THEME_PRESETS[id];
          const themeMeta = copy.natureThemes[id];
          const active = natureTheme === id;
          const swatches = isDark ? preset.swatchHex.dark : preset.swatchHex.light;

          return (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => void handleChooseTheme(id)}
              className={`group relative flex flex-col overflow-hidden rounded-2xl border text-left transition-all duration-150 ${
                active
                  ? 'border-teal-deep dark:border-teal-muted ring-2 ring-teal-deep/25 dark:ring-teal-muted/25 bg-[var(--pe-surface)]'
                  : 'border-[var(--pe-border)] bg-[var(--pe-inset)] hover:border-[var(--pe-border-strong)]'
              }`}
            >
              <div className="relative h-24 w-full overflow-hidden border-b border-[var(--pe-border)]">
                <BotanicalBannerArt theme={id} isDark={isDark} />
                <div className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-semibold bg-white/85 text-[#161615] dark:bg-black/55 dark:text-ivory backdrop-blur-xs border border-black/10 dark:border-white/15">
                  <ThemeFloraIcon theme={id} className="w-3 h-3" />
                  <span>{themeMeta.flora}</span>
                </div>
                {active && (
                  <div className="absolute top-2.5 right-2.5 w-6 h-6 rounded-md bg-teal-deep text-white dark:bg-teal-muted dark:text-navy flex items-center justify-center shadow-xs">
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  </div>
                )}
              </div>

              <div className="p-3.5 flex-1 flex flex-col justify-between gap-2.5">
                <div>
                  <div className="font-display text-sm font-bold text-[var(--pe-text)] leading-snug">
                    {themeMeta.name}
                  </div>
                  <p className="text-[11px] text-[var(--pe-text-muted)] mt-0.5 leading-relaxed">
                    {themeMeta.tagline}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 pt-1">
                  {swatches.map((hex) => (
                    <span
                      key={hex}
                      aria-hidden="true"
                      className="h-3.5 w-5 rounded-sm border border-black/15 dark:border-white/20"
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    );
  }

  const activePreset = NATURE_THEME_PRESETS[natureTheme];
  const activeCopy = copy.natureThemes[natureTheme];
  const activeSwatches = isDark ? activePreset.swatchHex.dark : activePreset.swatchHex.light;

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`${copy.natureSwitcherLabel}: ${activeCopy.name}`}
        title={`${copy.natureSwitcherLabel}: ${activeCopy.name}`}
        className="min-h-[44px] min-w-[44px] px-2.5 sm:px-3 flex items-center justify-center gap-2 rounded-lg border border-[var(--pe-border)] bg-[var(--pe-surface)] text-[var(--pe-text)] hover:bg-[var(--pe-inset)] transition-colors whitespace-nowrap"
      >
        <span
          aria-hidden="true"
          className={`w-4 h-4 rounded-sm border border-black/15 dark:border-white/20 bg-gradient-to-br shrink-0 ${
            isDark ? activePreset.darkGradientClass : activePreset.lightGradientClass
          }`}
          style={{
            boxShadow: `inset 0 0 0 2px ${activeSwatches[1]}55`,
          }}
        />
        <span className="hidden lg:inline text-xs font-medium">{activeCopy.name}</span>
        <ChevronDown
          className={`hidden sm:block w-3.5 h-3.5 text-[var(--pe-text-muted)] transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            key="nature-theme-popover"
            role="menu"
            aria-label={copy.natureThemeTitle}
            variants={popoverVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            style={{ transformOrigin: 'top right' }}
            className="absolute right-0 mt-2 w-72 sm:w-80 max-w-[calc(100vw-1.5rem-env(safe-area-inset-left)-env(safe-area-inset-right))] z-50 rounded-2xl border border-[var(--pe-border-strong)] bg-[var(--pe-surface)] shadow-2xl backdrop-blur-xl p-2 space-y-1.5 will-change-transform"
          >
            <div className="px-2.5 pt-1.5 pb-1 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--pe-text-muted)]">
                <Sparkles className="w-3.5 h-3.5 text-teal-deep dark:text-teal-muted" />
                <span>{copy.natureSwitcherLabel}</span>
              </div>
              <button
                type="button"
                onClick={() => setThemeMode(isDark ? 'light' : 'dark')}
                className="min-h-[44px] sm:min-h-[34px] px-3 sm:px-2.5 rounded-lg border border-[var(--pe-border)] bg-[var(--pe-inset)] text-[11px] font-medium text-[var(--pe-text)] hover:bg-[var(--pe-control)] inline-flex items-center gap-1 transition-colors duration-150"
                aria-label={t.core.spotlight.actions.toggleTheme}
              >
                {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                <span>{isDark ? copy.themeLight.split(' ')[0] : copy.themeDark.split(' ')[0]}</span>
              </button>
            </div>

            <div className="space-y-1.5">
              {NATURE_THEME_IDS.map((id, idx) => {
                const preset = NATURE_THEME_PRESETS[id];
                const themeMeta = copy.natureThemes[id];
                const active = natureTheme === id;
                const swatches = isDark ? preset.swatchHex.dark : preset.swatchHex.light;

                return (
                  <motion.button
                    key={id}
                    type="button"
                    role="menuitemradio"
                    aria-checked={active}
                    initial={reducedMotion ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: reducedMotion ? 0 : 0.22,
                      delay: staggerDelay(idx, 0.04, 3),
                      ease: EASE_OUT_EXPO,
                    }}
                    onClick={() => void handleChooseTheme(id)}
                    className={`w-full min-h-[56px] p-2 rounded-xl border text-left flex items-center gap-3 transition-colors duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      active
                        ? 'border-teal-deep dark:border-teal-muted bg-teal-deep/8 dark:bg-teal-muted/12'
                        : 'border-transparent hover:border-[var(--pe-border)] hover:bg-[var(--pe-inset)]'
                    }`}
                  >
                    <div className="relative w-12 h-10 rounded-lg overflow-hidden shrink-0 border border-[var(--pe-border)]">
                      <BotanicalBannerArt theme={id} isDark={isDark} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-[var(--pe-text)] truncate">
                          {themeMeta.name}
                        </span>
                        <span className="inline-flex items-center gap-0.5 text-[10px] font-medium text-[var(--pe-text-muted)]">
                          · {themeMeta.flora}
                        </span>
                      </div>
                      <div className="text-[11px] text-[var(--pe-text-muted)] truncate mt-0.5">
                        {themeMeta.tagline}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span
                        aria-hidden="true"
                        className="w-2.5 h-2.5 rounded-xs border border-black/15 dark:border-white/20"
                        style={{ backgroundColor: swatches[1] }}
                      />
                      {active && (
                        <Check className="w-4 h-4 text-teal-deep dark:text-teal-muted stroke-[2.5]" />
                      )}
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
