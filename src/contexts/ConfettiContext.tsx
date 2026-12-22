import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Share2, Sparkles, Star, X } from 'lucide-react';
import { useAuth } from './AuthContext.tsx';
import { useAppPreferences } from './AppPreferencesContext.tsx';
import { buildFriendInviteUrl } from '../lib/retention/referrals.ts';
import { apiRequest } from '../lib/api.ts';
import {
  type CelebrationSoundKind,
  playCelebrationSound,
  triggerHapticFeedback,
} from '../lib/gamification/soundAndHaptics.ts';
import {
  computeXpSummary,
  DEFAULT_GAMIFICATION_STATE,
  normalizeGamificationState,
  type XpSummary,
} from '../lib/gamification/xpAndQuests.ts';
import {
  KairoMascot,
  type KairoMood,
  type KairoReactionKind,
} from '../components/gamification/KairoMascot.tsx';
import type { WorkspacePatch } from '../types/domain.ts';

export interface CelebrateOptions {
  xp?: number;
  label?: string;
  sublabel?: string;
  confetti?: boolean;
  confettiPalette?: 'default' | 'gold' | 'ice';
  sound?: CelebrationSoundKind;
  mood?: KairoMood;
  banner?: boolean;
  originX?: number;
  originY?: number;
}

interface FloatingXpItem {
  id: number;
  xp: number;
  x: number;
  y: number;
  label?: string;
}

interface CelebrationBannerItem {
  id: number;
  title: string;
  sublabel?: string;
  xp?: number;
  mood: KairoMood;
  reaction?: KairoReactionKind;
}

export interface MascotPulse {
  id: number;
  mood: KairoMood;
  reaction: 'celebrate' | 'xp' | 'streak' | 'focus';
  label?: string;
}

interface ConfettiContextValue {
  triggerConfetti: (palette?: 'default' | 'gold' | 'ice') => void;
  celebrate: (options?: CelebrateOptions) => void;
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  toggleSound: () => Promise<void>;
  xpSummary: XpSummary;
  mascotPulse: MascotPulse | null;
}

const ConfettiContext = createContext<ConfettiContextValue>({
  triggerConfetti: () => {},
  celebrate: () => {},
  soundEnabled: true,
  hapticsEnabled: true,
  toggleSound: async () => {},
  xpSummary: computeXpSummary(null, 'es'),
  mascotPulse: null,
});

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
  color: string;
  shape: 'ribbon' | 'leaf' | 'petal';
  rotation: number;
  rotationSpeed: number;
  tiltAngle: number;
  tiltSpeed: number;
  opacity: number;
}

const PALETTES: Record<'default' | 'gold' | 'ice', string[]> = {
  default: ['#0D7A5F', '#2CC295', '#4ADE80', '#15803D', '#E5B45D', '#F9A8D4'],
  gold: ['#F59E0B', '#FBBF24', '#FDE68A', '#0D7A5F', '#4ADE80', '#D97706'],
  ice: ['#0284C7', '#38BDF8', '#7DD3FC', '#0D7A5F', '#2CC295', '#E0F2FE'],
};

const SOUND_STORAGE_KEY = 'kairos_sound_enabled';
const REVIEW_PROMPT_STORAGE_KEY = 'kairos_review_prompt_last_v1';
const REVIEW_PROMPT_COOLDOWN_MS = 30 * 24 * 60 * 60 * 1000;

function readEnvStoreUrl(key: 'VITE_APP_STORE_URL' | 'VITE_PLAY_STORE_URL'): string {
  try {
    const metaEnv = (import.meta as unknown as { env?: Record<string, string | undefined> })?.env;
    return (metaEnv?.[key] || '').trim();
  } catch {
    return '';
  }
}

function getPlatformStoreUrl(): string {
  if (typeof navigator === 'undefined') return '';
  const ua = navigator.userAgent || '';
  if (/iPhone|iPad|iPod|Macintosh/i.test(ua)) {
    return readEnvStoreUrl('VITE_APP_STORE_URL');
  }
  if (/Android/i.test(ua)) {
    return readEnvStoreUrl('VITE_PLAY_STORE_URL');
  }
  return readEnvStoreUrl('VITE_APP_STORE_URL') || readEnvStoreUrl('VITE_PLAY_STORE_URL');
}

function canShowReviewPromptNow(): boolean {
  try {
    const raw = localStorage.getItem(REVIEW_PROMPT_STORAGE_KEY);
    if (!raw) return true;
    const lastMs = Number(raw);
    return Number.isFinite(lastMs) ? Date.now() - lastMs >= REVIEW_PROMPT_COOLDOWN_MS : true;
  } catch {
    return false;
  }
}

function markReviewPromptShown(): void {
  try {
    localStorage.setItem(REVIEW_PROMPT_STORAGE_KEY, String(Date.now()));
  } catch {
    // ignore storage errors
  }
}

export const ConfettiProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { data, setData, applyWorkspacePatch } = useAuth();
  const { accessibility, language, t } = useAppPreferences();
  const gCopy = t.core.gamification;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const rafRef = useRef<number | null>(null);
  const nextIdRef = useRef(1);
  const bannerTimerRef = useRef<number | null>(null);
  const mascotPulseTimerRef = useRef<number | null>(null);
  const levelUpTimerRef = useRef<number | null>(null);
  const xpTimersRef = useRef<Set<number>>(new Set());
  const lastLevelRef = useRef<number | null>(null);
  const lastUserIdRef = useRef<number | null>(null);

  const [active, setActive] = useState(false);
  const [floatingXps, setFloatingXps] = useState<FloatingXpItem[]>([]);
  const [banner, setBanner] = useState<CelebrationBannerItem | null>(null);
  const [mascotPulse, setMascotPulse] = useState<MascotPulse | null>(null);
  const [reviewPromptOpen, setReviewPromptOpen] = useState(false);
  const [reviewCopied, setReviewCopied] = useState(false);
  const reviewPromptTimerRef = useRef<number | null>(null);
  const [localSoundOverride, setLocalSoundOverride] = useState<boolean | null>(() => {
    try {
      const raw = localStorage.getItem(SOUND_STORAGE_KEY);
      if (raw === 'true') return true;
      if (raw === 'false') return false;
    } catch {
      // ignore
    }
    return null;
  });

  const gamification = useMemo(
    () => normalizeGamificationState(data?.preferences?.gamificationState),
    [data?.preferences?.gamificationState]
  );

  const soundEnabled = localSoundOverride ?? gamification.soundEnabled;
  const hapticsEnabled = gamification.hapticsEnabled;

  const xpSummary = useMemo(() => computeXpSummary(data, language), [data, language]);

  const isReducedMotion = useCallback(() => {
    if (typeof window === 'undefined') return false;
    const osReduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    return accessibility.reducedMotion || osReduced;
  }, [accessibility.reducedMotion]);

  const stopAnimation = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    particlesRef.current = [];
    setActive(false);
  }, []);

  const stepAnimation = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      stopAnimation();
      return;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      stopAnimation();
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;
    if (canvas.width !== Math.floor(width * dpr) || canvas.height !== Math.floor(height * dpr)) {
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const alive: Particle[] = [];
    for (const p of particlesRef.current) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.28;
      p.vx *= 0.985;
      p.vy *= 0.99;
      p.rotation += p.rotationSpeed;
      p.tiltAngle += p.tiltSpeed;

      if (p.y > height * 0.72) {
        p.opacity -= 0.025;
      }

      if (p.opacity > 0.02 && p.y < height + 40) {
        alive.push(p);
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, p.opacity));
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        const scaleY = Math.cos(p.tiltAngle);
        ctx.scale(1, Math.abs(scaleY) < 0.2 ? 0.2 : scaleY);
        ctx.fillStyle = p.color;
        if (p.shape === 'leaf') {
          const w = p.width * 0.72;
          const h = p.height * 0.88;
          ctx.beginPath();
          ctx.moveTo(0, -h);
          ctx.quadraticCurveTo(w, 0, 0, h);
          ctx.quadraticCurveTo(-w, 0, 0, -h);
          ctx.fill();
        } else if (p.shape === 'petal') {
          ctx.beginPath();
          ctx.ellipse(0, 0, p.width * 0.56, p.height * 0.72, 0, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.width / 2, -p.height / 2, p.width, p.height);
        }
        ctx.restore();
      }
    }

    particlesRef.current = alive;

    if (alive.length > 0) {
      rafRef.current = requestAnimationFrame(stepAnimation);
    } else {
      ctx.clearRect(0, 0, width, height);
      rafRef.current = null;
      setActive(false);
    }
  }, [stopAnimation]);

  const triggerConfetti = useCallback(
    (palette: 'default' | 'gold' | 'ice' = 'default') => {
      if (typeof window === 'undefined' || isReducedMotion()) return;

      const width = window.innerWidth;
      const height = window.innerHeight;
      const burstCount = 92;
      const colors = PALETTES[palette] ?? PALETTES.default;
      const spawned: Particle[] = [];

      const origins = [
        { x: width * 0.34, y: height * 0.62, angleBias: 0.22 },
        { x: width * 0.66, y: height * 0.62, angleBias: -0.22 },
      ];

      for (let i = 0; i < burstCount; i++) {
        const origin = origins[i % 2]!;
        const angle = -Math.PI / 2 + origin.angleBias + (Math.random() - 0.5) * 0.95;
        const speed = 7 + Math.random() * 9.5;
        const shape: Particle['shape'] =
          i % 3 === 0 ? 'leaf' : i % 5 === 0 ? 'petal' : 'ribbon';
        spawned.push({
          x: origin.x + (Math.random() - 0.5) * 32,
          y: origin.y + (Math.random() - 0.5) * 16,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 2,
          width: 6 + Math.random() * 5,
          height: 4 + Math.random() * 4,
          color: colors[i % colors.length] ?? '#0D7A5F',
          shape,
          rotation: Math.random() * Math.PI * 2,
          rotationSpeed: (Math.random() - 0.5) * 0.18,
          tiltAngle: Math.random() * Math.PI,
          tiltSpeed: 0.08 + Math.random() * 0.08,
          opacity: 1,
        });
      }

      particlesRef.current = [...particlesRef.current.slice(-120), ...spawned];
      setActive(true);
    },
    [isReducedMotion]
  );

  const showBanner = useCallback((item: Omit<CelebrationBannerItem, 'id'>) => {
    const id = nextIdRef.current++;
    setBanner({ id, ...item });
    if (bannerTimerRef.current !== null) {
      window.clearTimeout(bannerTimerRef.current);
    }
    bannerTimerRef.current = window.setTimeout(() => {
      setBanner((curr) => (curr?.id === id ? null : curr));
    }, 3600);
  }, []);

  const triggerMascotPulse = useCallback((pulse: Omit<MascotPulse, 'id'>) => {
    const id = nextIdRef.current++;
    setMascotPulse({ id, ...pulse });
    if (mascotPulseTimerRef.current !== null) {
      window.clearTimeout(mascotPulseTimerRef.current);
    }
    mascotPulseTimerRef.current = window.setTimeout(() => {
      setMascotPulse((curr) => (curr?.id === id ? null : curr));
    }, 3200);
  }, []);

  const maybeScheduleReviewPrompt = useCallback(() => {
    if (typeof window === 'undefined' || !data?.profile?.onboardingCompleted) return;
    if (!canShowReviewPromptNow()) return;
    markReviewPromptShown();
    if (reviewPromptTimerRef.current !== null) {
      window.clearTimeout(reviewPromptTimerRef.current);
    }
    reviewPromptTimerRef.current = window.setTimeout(() => {
      reviewPromptTimerRef.current = null;
      setReviewCopied(false);
      setReviewPromptOpen(true);
    }, 1800);
  }, [data?.profile?.onboardingCompleted]);

  const celebrate = useCallback(
    (options: CelebrateOptions = {}) => {
      const {
        xp = 0,
        label,
        sublabel,
        confetti = false,
        confettiPalette = 'default',
        sound = confetti ? 'goal' : 'xp',
        mood = confetti ? 'fire' : 'happy',
        banner: shouldShowBanner = Boolean(label),
        originX,
        originY,
      } = options;

      if (confetti) {
        triggerConfetti(confettiPalette);
      }

      playCelebrationSound(sound, soundEnabled);
      triggerHapticFeedback(sound, hapticsEnabled && !isReducedMotion());

      if (xp > 0 && typeof window !== 'undefined') {
        const id = nextIdRef.current++;
        const x =
          typeof originX === 'number'
            ? Math.max(64, Math.min(window.innerWidth - 64, originX))
            : Math.round(window.innerWidth * 0.5 + (Math.random() - 0.5) * 80);
        const y =
          typeof originY === 'number'
            ? Math.max(88, Math.min(window.innerHeight - 120, originY))
            : Math.round(window.innerHeight * 0.28);

        setFloatingXps((prev) => [...prev.slice(-4), { id, xp, x, y, label }]);
        const xpTimer = window.setTimeout(() => {
          xpTimersRef.current.delete(xpTimer);
          setFloatingXps((prev) => prev.filter((item) => item.id !== id));
        }, 1250);
        xpTimersRef.current.add(xpTimer);
      }

      const reactionKind: KairoReactionKind =
        confetti || sound === 'chest' || sound === 'levelUp'
          ? 'celebrate'
          : sound === 'milestone' || sound === 'goal'
            ? 'streak'
            : sound === 'focusStart' || sound === 'focusComplete'
              ? 'focus'
              : 'xp';

      triggerMascotPulse({
        mood:
          confetti && mood === 'happy'
            ? 'excited'
            : sound === 'focusStart' || sound === 'focusComplete'
              ? 'focus'
              : mood,
        reaction: reactionKind,
        label,
      });

      if (shouldShowBanner && label) {
        showBanner({
          title: label,
          sublabel,
          xp: xp > 0 ? xp : undefined,
          mood,
          reaction: reactionKind,
        });
      }

      if (confetti && (sound === 'goal' || sound === 'levelUp')) {
        maybeScheduleReviewPrompt();
      }
    },
    [
      hapticsEnabled,
      isReducedMotion,
      maybeScheduleReviewPrompt,
      showBanner,
      soundEnabled,
      triggerConfetti,
      triggerMascotPulse,
    ]
  );

  // Automatic Level-Up Detection when user data progresses
  useEffect(() => {
    const currentUid = data?.user?.id ?? null;
    if (!currentUid) {
      lastUserIdRef.current = null;
      lastLevelRef.current = null;
      return;
    }

    if (lastUserIdRef.current !== currentUid) {
      lastUserIdRef.current = currentUid;
      lastLevelRef.current = xpSummary.level;
      return;
    }

    if (lastLevelRef.current !== null && xpSummary.level > lastLevelRef.current) {
      const nextLv = xpSummary.level;
      lastLevelRef.current = nextLv;
      if (levelUpTimerRef.current !== null) {
        window.clearTimeout(levelUpTimerRef.current);
      }
      levelUpTimerRef.current = window.setTimeout(() => {
        levelUpTimerRef.current = null;
        triggerConfetti('gold');
        playCelebrationSound('levelUp', soundEnabled);
        triggerHapticFeedback('levelUp', hapticsEnabled && !isReducedMotion());
        triggerMascotPulse({
          mood: 'crown',
          reaction: 'celebrate',
          label: gCopy.levelUpTitle.replace('{level}', String(nextLv)),
        });
        showBanner({
          title: gCopy.levelUpTitle.replace('{level}', String(nextLv)),
          sublabel: `${xpSummary.levelTitle} · ${xpSummary.totalXp} XP`,
          mood: 'crown',
          reaction: 'celebrate',
        });
        maybeScheduleReviewPrompt();
      }, 260);
    } else {
      lastLevelRef.current = xpSummary.level;
    }
  }, [
    data?.user?.id,
    gCopy.levelUpTitle,
    hapticsEnabled,
    isReducedMotion,
    maybeScheduleReviewPrompt,
    showBanner,
    soundEnabled,
    triggerConfetti,
    triggerMascotPulse,
    xpSummary.level,
    xpSummary.levelTitle,
    xpSummary.totalXp,
  ]);

  const toggleSound = useCallback(async () => {
    const nextEnabled = !soundEnabled;
    setLocalSoundOverride(nextEnabled);
    try {
      localStorage.setItem(SOUND_STORAGE_KEY, String(nextEnabled));
    } catch {
      // ignore
    }

    if (nextEnabled) {
      playCelebrationSound('xp', true);
    }

    const nextGamification = {
      ...DEFAULT_GAMIFICATION_STATE,
      ...gamification,
      soundEnabled: nextEnabled,
    };

    setData((prev) =>
      prev
        ? {
            ...prev,
            preferences: {
              ...prev.preferences,
              gamificationState: nextGamification,
            },
          }
        : prev
    );

    if (data?.user?.id) {
      try {
        const updated = await apiRequest<WorkspacePatch>('/api/settings', {
          method: 'PATCH',
          body: JSON.stringify({
            preferences: {
              gamificationState: {
                soundEnabled: nextEnabled,
                hapticsEnabled: nextGamification.hapticsEnabled,
              },
            },
          }),
        });
        applyWorkspacePatch(updated);
      } catch {
        // keep optimistic local sound preference
      }
    }
  }, [applyWorkspacePatch, data?.user?.id, gamification, soundEnabled]);

  useEffect(() => {
    if (active && rafRef.current === null) {
      rafRef.current = requestAnimationFrame(stepAnimation);
    }
  }, [active, stepAnimation]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
      if (bannerTimerRef.current !== null) {
        window.clearTimeout(bannerTimerRef.current);
      }
      if (mascotPulseTimerRef.current !== null) {
        window.clearTimeout(mascotPulseTimerRef.current);
      }
      if (levelUpTimerRef.current !== null) {
        window.clearTimeout(levelUpTimerRef.current);
      }
      if (reviewPromptTimerRef.current !== null) {
        window.clearTimeout(reviewPromptTimerRef.current);
      }
      xpTimersRef.current.forEach((timerId) => window.clearTimeout(timerId));
      xpTimersRef.current.clear();
    };
  }, []);

  return (
    <ConfettiContext.Provider
      value={{
        triggerConfetti,
        celebrate,
        soundEnabled,
        hapticsEnabled,
        toggleSound,
        xpSummary,
        mascotPulse,
      }}
    >
      {children}

      {/* Confetti Canvas Overlay */}
      {active && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="fixed inset-0 pointer-events-none z-[100]"
        />
      )}

      {/* Floating +XP Popups */}
      <div className="fixed inset-0 pointer-events-none z-[95] overflow-hidden" aria-hidden="true">
        <AnimatePresence>
          {floatingXps.map((item) => (
            <div
              key={item.id}
              style={{ left: item.x, top: item.y }}
              className="fixed -translate-x-1/2 -translate-y-1/2 pointer-events-none"
            >
              <motion.div
                initial={{ opacity: 0, y: 12, scale: 0.8 }}
                animate={{ opacity: 1, y: -38, scale: 1 }}
                exit={{ opacity: 0, y: -74, scale: 0.92 }}
                transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1] }}
                className="px-3 py-1.5 rounded-xl bg-[#161615] text-white dark:bg-teal-muted dark:text-navy shadow-lg border border-teal-deep/40 flex items-center gap-1.5 font-mono text-xs font-bold tabular-nums whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#FBBF24] dark:text-navy" />
                <span>+{item.xp} XP</span>
              </motion.div>
            </div>
          ))}
        </AnimatePresence>
      </div>

      {/* Minimal Mascot & Goal Celebration Banner */}
      <div className="fixed top-[calc(4rem+env(safe-area-inset-top))] left-0 right-0 z-[90] flex justify-center pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] pointer-events-none">
        <AnimatePresence>
          {banner && (
            <motion.div
              key={banner.id}
              role="status"
              initial={{ opacity: 0, y: -18, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -14, scale: 0.96 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-auto max-w-md w-full bg-white/95 dark:bg-[#18181B]/95 backdrop-blur-md border border-teal-deep/35 dark:border-teal-muted/40 rounded-2xl shadow-xl px-4 py-3 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <KairoMascot
                  mood={banner.mood}
                  size="md"
                  reaction={
                    banner.reaction ??
                    (banner.mood === 'crown' || banner.mood === 'fire' || banner.mood === 'excited'
                      ? 'celebrate'
                      : 'xp')
                  }
                  reactionKey={banner.id}
                />
                <div className="min-w-0">
                  <div className="font-display text-sm font-bold text-[#161615] dark:text-ivory truncate">
                    {banner.title}
                  </div>
                  {(banner.sublabel || banner.xp) && (
                    <div className="text-xs text-[#6F6F6A] dark:text-[#A1A1AA] truncate font-mono tabular-nums">
                      {banner.xp ? `+${banner.xp} XP` : ''}
                      {banner.xp && banner.sublabel ? ' · ' : ''}
                      {banner.sublabel ?? ''}
                    </div>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setBanner(null)}
                aria-label={gCopy.dismissBannerAria}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-[#6F6F6A] hover:text-[#161615] dark:text-gray-soft dark:hover:text-ivory"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Gentle Post-Win Review / Share Nudge */}
      <AnimatePresence>
        {reviewPromptOpen && (
          <motion.div
            key="kairos-post-win-review"
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] sm:bottom-[max(1.5rem,env(safe-area-inset-bottom))] right-[max(1rem,env(safe-area-inset-right))] left-[max(1rem,env(safe-area-inset-left))] sm:left-auto z-[85] sm:max-w-sm bg-white dark:bg-[#18181B] border border-[#E4E2DC] dark:border-[#27272A] rounded-2xl shadow-xl p-4 space-y-3"
            role="dialog"
            aria-label={t.core.dashboard.reviewPrompt.title}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-0.5 min-w-0">
                <h4 className="font-display text-sm font-semibold text-[#161615] dark:text-ivory">
                  {t.core.dashboard.reviewPrompt.title}
                </h4>
                <p className="text-xs text-[#6F6F6A] dark:text-gray-soft leading-relaxed">
                  {t.core.dashboard.reviewPrompt.subtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReviewPromptOpen(false)}
                aria-label={t.core.dashboard.reviewPrompt.dismissBtn}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-[#6F6F6A] hover:text-[#161615] dark:text-gray-soft dark:hover:text-ivory shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-2">
              {getPlatformStoreUrl() && (
                <a
                  href={getPlatformStoreUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setReviewPromptOpen(false)}
                  className="flex-1 min-h-[44px] px-3 py-2 rounded-xl bg-[#161615] text-white hover:bg-[#2E2E2B] dark:bg-ivory dark:text-navy dark:hover:bg-[#E4E4E7] text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                >
                  <Star className="w-3.5 h-3.5" />
                  <span>{t.core.dashboard.reviewPrompt.rateStoreBtn}</span>
                </a>
              )}
              <button
                type="button"
                onClick={async () => {
                  const inviteUrl = data?.profile?.username
                    ? buildFriendInviteUrl(data.profile.username)
                    : window.location.origin;
                  if (typeof navigator.share === 'function') {
                    try {
                      await navigator.share({
                        title: t.core.retention.shareCard.shareTitle,
                        url: inviteUrl,
                      });
                      setReviewPromptOpen(false);
                      return;
                    } catch {
                      // fallback to clipboard
                    }
                  }
                  try {
                    await navigator.clipboard.writeText(inviteUrl);
                    setReviewCopied(true);
                    window.setTimeout(() => setReviewPromptOpen(false), 1200);
                  } catch {
                    setReviewPromptOpen(false);
                  }
                }}
                className="flex-1 min-h-[44px] px-3 py-2 rounded-xl bg-teal-deep text-white hover:bg-[#0B6650] dark:bg-teal-muted dark:text-navy dark:hover:bg-[#24AA83] text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>
                  {reviewCopied
                    ? t.core.dashboard.reviewPrompt.copiedMsg
                    : t.core.dashboard.reviewPrompt.shareBtn}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setReviewPromptOpen(false)}
                className="min-h-[44px] px-3 py-2 rounded-xl border border-[#E4E2DC] dark:border-[#27272A] text-xs font-medium text-[#6F6F6A] dark:text-gray-soft hover:text-[#161615] dark:hover:text-ivory whitespace-nowrap"
              >
                {t.core.dashboard.reviewPrompt.dismissBtn}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </ConfettiContext.Provider>
  );
};

export function useConfetti() {
  return useContext(ConfettiContext);
}
