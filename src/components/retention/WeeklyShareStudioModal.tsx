import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  Copy,
  Film,
  Flame,
  Image as ImageIcon,
  Loader2,
  Share2,
  Snowflake,
  Sparkles,
  X,
} from 'lucide-react';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import {
  isAnimatedVideoExportSupported,
  renderWeeklyAnimatedVideoBlob,
  renderWeeklyVisualPngBlob,
  type WeeklyVisualSharePayload,
} from '../../lib/retention/storyImageRenderer.ts';
import {
  getWeeklyShareTheme,
  WEEKLY_SHARE_THEMES,
  type ShareAspect,
  type WeeklyProgressSnapshot,
  type WeeklyThemeId,
} from '../../lib/retention/weeklyShare.ts';
import { KairoMascot } from '../gamification/KairoMascot.tsx';
import { LivingNatureCanvas } from '../gamification/LivingNatureCanvas.tsx';

interface WeeklyShareStudioModalProps {
  open: boolean;
  onClose: () => void;
  snapshot: WeeklyProgressSnapshot;
  username?: string | null;
  inviteUrl: string;
  shareText: string;
  initialThemeId: WeeklyThemeId;
  initialAspect: ShareAspect;
  onThemeChange?: (themeId: WeeklyThemeId) => void;
  onAspectChange?: (aspect: ShareAspect) => void;
}

export const WeeklyShareStudioModal: React.FC<WeeklyShareStudioModalProps> = ({
  open,
  onClose,
  snapshot,
  username,
  inviteUrl,
  shareText,
  initialThemeId,
  initialAspect,
  onThemeChange,
  onAspectChange,
}) => {
  const { accessibility, t } = useAppPreferences();
  const sc = t.core.retention.shareCard;
  const sh = t.core.retention.streakHeader;
  const levelPrefix = t.core.shell.levelPrefix;

  const osReduced =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const reducedMotion = accessibility.reducedMotion || osReduced;

  const [themeId, setThemeId] = useState<WeeklyThemeId>(initialThemeId);
  const [aspect, setAspect] = useState<ShareAspect>(initialAspect);
  const [exportStatus, setExportStatus] = useState<'idle' | 'png' | 'video'>('idle');
  const [videoProgress, setVideoProgress] = useState(0);
  const [feedback, setFeedback] = useState<{
    kind: 'idle' | 'saved' | 'clip' | 'shared' | 'copied' | 'note';
    text?: string;
  }>({ kind: 'idle' });
  const [previewKey, setPreviewKey] = useState(0);

  useEffect(() => {
    if (!open) return;
    setThemeId(initialThemeId);
    setAspect(initialAspect);
    setFeedback({ kind: 'idle' });
    setPreviewKey((k) => k + 1);
  }, [open, initialThemeId, initialAspect]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const activeTheme = getWeeklyShareTheme(themeId);
  const pillarLabels: Record<'economic' | 'physical' | 'mental', string> = {
    economic: t.dailyHabits.economic,
    physical: t.dailyHabits.physical,
    mental: t.dailyHabits.mental,
  };

  const buildPayload = (): WeeklyVisualSharePayload => {
    const streakLabel =
      snapshot.streakDays === 1 ? sh.dayStreakSingular : sh.dayStreakPlural;
    const habitsTasksTotal = snapshot.habitsCount + snapshot.tasksCompletedCount;
    return {
      aspect,
      themeId,
      headline: sc.weeklyHeadline,
      title: sc.weeklyTitle,
      dateRangeLabel: snapshot.dateRangeLabel,
      streakDays: snapshot.streakDays,
      streakLabel,
      activeDaysCount: snapshot.activeDaysCount,
      activeDaysLabel: sc.activeDaysLabel,
      overallPct: snapshot.overallGoalPct,
      overallLabel: sc.overallLabel,
      pillars: snapshot.pillars.map((p) => ({
        label: pillarLabels[p.id],
        pct: p.pct,
        color: p.color,
      })),
      metrics: [
        {
          label: sc.workoutsStat,
          value: `${snapshot.workoutsCount}`,
          accent: '#2CC295',
        },
        {
          label: sc.focusHoursStat,
          value: `${snapshot.focusHours}h`,
          accent: '#38BDF8',
        },
        {
          label: sc.habitsTasksStat,
          value: `${habitsTasksTotal}`,
          accent: '#F8FAFC',
        },
        {
          label: sc.avgNutritionStat,
          value: snapshot.avgProteinG > 0 ? `${snapshot.avgProteinG}g` : `${snapshot.activeDaysCount}/7`,
          accent: '#FBBF24',
        },
      ],
      days: snapshot.days.map((d) => ({
        label: d.shortLabel,
        active: d.active,
        frozen: d.frozen,
      })),
      kairo: {
        skinId: snapshot.kairo.skinId,
        hatId: snapshot.kairo.hatId,
        auraId: snapshot.kairo.auraId,
        levelLabel: `${levelPrefix} ${snapshot.level}`,
      },
      username,
      invitePrompt: sc.storyInvitePrompt,
      inviteUrl,
    };
  };

  const triggerDownload = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 1800);
  };

  const handleDownloadPng = async () => {
    if (exportStatus !== 'idle') return;
    setExportStatus('png');
    try {
      const blob = await renderWeeklyVisualPngBlob(buildPayload());
      triggerDownload(blob, `kairos-weekly-${aspect}-${snapshot.weekEndIso}.png`);
      setFeedback({ kind: 'saved', text: sc.storySaved });
      window.setTimeout(() => setFeedback({ kind: 'idle' }), 2600);
    } catch {
      // ignore export errors
    } finally {
      setExportStatus('idle');
    }
  };

  const handleDownloadAnimatedClip = async () => {
    if (exportStatus !== 'idle') return;
    setExportStatus('video');
    setVideoProgress(5);
    try {
      if (!isAnimatedVideoExportSupported()) {
        const pngBlob = await renderWeeklyVisualPngBlob(buildPayload());
        triggerDownload(pngBlob, `kairos-weekly-${aspect}-${snapshot.weekEndIso}.png`);
        setFeedback({ kind: 'note', text: sc.clipUnsupported });
        window.setTimeout(() => setFeedback({ kind: 'idle' }), 3400);
        return;
      }

      const result = await renderWeeklyAnimatedVideoBlob(buildPayload(), (pct) => {
        setVideoProgress(pct);
      });
      triggerDownload(
        result.blob,
        `kairos-weekly-${aspect}-${snapshot.weekEndIso}.${result.extension}`
      );
      setFeedback({ kind: 'clip', text: sc.clipSaved });
      window.setTimeout(() => setFeedback({ kind: 'idle' }), 2800);
    } catch {
      try {
        const pngBlob = await renderWeeklyVisualPngBlob(buildPayload());
        triggerDownload(pngBlob, `kairos-weekly-${aspect}-${snapshot.weekEndIso}.png`);
        setFeedback({ kind: 'note', text: sc.clipUnsupported });
      } catch {
        // ignore fallback error
      }
    } finally {
      setExportStatus('idle');
      setVideoProgress(0);
    }
  };

  const handleShareNow = async () => {
    if (exportStatus !== 'idle') return;
    setExportStatus('png');
    try {
      const blob = await renderWeeklyVisualPngBlob(buildPayload());
      const file = new File([blob], `kairos-weekly-${aspect}-${snapshot.weekEndIso}.png`, {
        type: 'image/png',
      });
      const nav = navigator as Navigator & {
        canShare?: (d: ShareData) => boolean;
      };
      if (
        typeof nav.share === 'function' &&
        typeof nav.canShare === 'function' &&
        nav.canShare({ files: [file] })
      ) {
        await nav.share({
          title: sc.shareTitle,
          text: shareText,
          files: [file],
        });
        setFeedback({ kind: 'shared', text: sc.shared });
        window.setTimeout(() => setFeedback({ kind: 'idle' }), 2600);
        return;
      }

      if (typeof nav.share === 'function') {
        await nav.share({
          title: sc.shareTitle,
          text: shareText,
          url: inviteUrl || undefined,
        });
        setFeedback({ kind: 'shared', text: sc.shared });
        window.setTimeout(() => setFeedback({ kind: 'idle' }), 2600);
        return;
      }

      triggerDownload(blob, `kairos-weekly-${aspect}-${snapshot.weekEndIso}.png`);
      await navigator.clipboard.writeText(shareText);
      setFeedback({ kind: 'copied', text: sc.copied });
      window.setTimeout(() => setFeedback({ kind: 'idle' }), 2600);
    } catch (err: any) {
      if (err?.name !== 'AbortError') {
        try {
          await navigator.clipboard.writeText(shareText);
          setFeedback({ kind: 'copied', text: sc.copied });
        } catch {
          // ignore
        }
      }
    } finally {
      setExportStatus('idle');
    }
  };

  const ringSize = aspect === 'post' ? 76 : 84;
  const ringRadius = 33;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringSector = (104 / 360) * ringCircumference;
  const habitsTasksTotal = snapshot.habitsCount + snapshot.tasksCompletedCount;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="weekly-studio-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0.08 : 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))] bg-[#161615]/60 dark:bg-black/80 backdrop-blur-xs"
        >
          <motion.div
            key="weekly-studio-panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="weekly-studio-title"
            onClick={(e) => e.stopPropagation()}
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 12 }}
            animate={reducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: reducedMotion ? 0.08 : 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-4xl max-h-[92dvh] rounded-2xl border border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4] dark:bg-[#121215] shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Modal Header */}
            <div className="px-4 sm:px-6 py-4 bg-white dark:bg-[#18181B] border-b border-[#E4E2DC] dark:border-[#27272A] flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-teal-deep dark:text-teal-muted shrink-0" />
                  <h2
                    id="weekly-studio-title"
                    className="font-display text-lg font-bold text-[#161615] dark:text-ivory truncate"
                  >
                    {sc.studioTitle}
                  </h2>
                </div>
                <p className="text-xs text-[#6F6F6A] dark:text-gray-soft mt-0.5">
                  {sc.studioSubtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={sc.closeStudioAria}
                className="min-h-[44px] min-w-[44px] rounded-xl border border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4] dark:bg-[#121215] text-[#6F6F6A] dark:text-gray-soft hover:text-[#161615] dark:hover:text-ivory flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 min-h-0 flex flex-col md:flex-row overflow-y-auto md:overflow-hidden">
              {/* Animated Visual Card Stage */}
              <div className="flex-1 p-4 sm:p-6 flex items-center justify-center bg-[#EFECE5] dark:bg-[#0D0F14] overflow-y-auto">
                <div
                  key={`${themeId}_${aspect}_${previewKey}`}
                  style={{ background: activeTheme.fallbackGradient }}
                  className={`relative w-full overflow-hidden rounded-2xl border border-white/15 shadow-2xl text-white flex flex-col justify-between transition-all duration-200 ${
                    aspect === 'post'
                      ? 'max-w-[340px] aspect-square p-4'
                      : 'max-w-[285px] aspect-[9/16] p-4 sm:p-5'
                  }`}
                >
                  {/* Real Generated Nature Picture Backdrop */}
                  <img
                    src={activeTheme.imageUrl}
                    alt={sc.themes[themeId]}
                    referrerPolicy="no-referrer"
                    className="pointer-events-none absolute inset-0 w-full h-full object-cover"
                  />

                  {/* Atmospheric High-Contrast Scrim */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#070B12]/75 via-[#070B12]/48 to-[#070B12]/90"
                  />

                  {/* Live 60fps Canvas Leaves, Fireflies & Butterfly */}
                  <LivingNatureCanvas
                    theme={activeTheme.canvasTheme}
                    density="rich"
                    showButterfly
                  />

                  {/* Top Brand + Animated Kairo */}
                  <div className="relative z-10 flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div
                        className="text-[9px] font-bold tracking-[0.14em] uppercase"
                        style={{ color: activeTheme.accentHex }}
                      >
                        {sc.weeklyHeadline}
                      </div>
                      <div className="font-display text-lg font-extrabold tracking-wider leading-tight">
                        KAIRÓS
                      </div>
                      <div className="text-[10px] text-[#CBD5E1] font-mono tabular-nums">
                        {snapshot.dateRangeLabel}
                      </div>
                    </div>

                    <div className="flex flex-col items-center shrink-0">
                      <KairoMascot
                        mood={snapshot.streakDays >= 7 ? 'crown' : snapshot.activeDaysCount >= 4 ? 'fire' : 'happy'}
                        size="sm"
                        animate={!reducedMotion}
                        reaction="celebrate"
                        reactionKey={previewKey}
                        skinId={snapshot.kairo.skinId}
                        hatId={snapshot.kairo.hatId}
                        auraId={snapshot.kairo.auraId}
                      />
                      <span
                        className="mt-0.5 text-[9px] font-mono font-semibold tabular-nums"
                        style={{ color: activeTheme.secondaryHex }}
                      >
                        {levelPrefix} {snapshot.level}
                      </span>
                    </div>
                  </div>

                  {/* Middle Frosted Hero Card (Rings + Streak + 7-Day Activity) */}
                  <div className="relative z-10 rounded-xl bg-[#0B101A]/75 border border-white/15 p-3 space-y-2.5 backdrop-blur-xs">
                    <div className="flex items-center gap-3">
                      <div
                        className="relative inline-flex items-center justify-center shrink-0"
                        style={{ width: ringSize, height: ringSize }}
                      >
                        <svg width={ringSize} height={ringSize} viewBox={`0 0 ${ringSize} ${ringSize}`}>
                          {snapshot.pillars.map((pillar, idx) => {
                            const startDeg = -82 + idx * 120;
                            const fillLen = Math.max(0.01, (pillar.pct / 100) * ringSector);
                            const c = ringSize / 2;
                            return (
                              <g key={pillar.id}>
                                <circle
                                  cx={c}
                                  cy={c}
                                  r={ringRadius}
                                  fill="none"
                                  stroke="rgba(255,255,255,0.16)"
                                  strokeWidth={6}
                                  strokeLinecap="round"
                                  strokeDasharray={`${ringSector} ${ringCircumference}`}
                                  transform={`rotate(${startDeg} ${c} ${c})`}
                                />
                                {pillar.pct > 0 && (
                                  <motion.circle
                                    cx={c}
                                    cy={c}
                                    r={ringRadius}
                                    fill="none"
                                    stroke={pillar.color}
                                    strokeWidth={6}
                                    strokeLinecap="round"
                                    initial={
                                      reducedMotion
                                        ? { strokeDasharray: `${fillLen} ${ringCircumference}` }
                                        : { strokeDasharray: `0 ${ringCircumference}` }
                                    }
                                    animate={{ strokeDasharray: `${fillLen} ${ringCircumference}` }}
                                    transition={{
                                      duration: reducedMotion ? 0 : 0.85,
                                      delay: idx * 0.08,
                                      ease: [0.16, 1, 0.3, 1],
                                    }}
                                    transform={`rotate(${startDeg} ${c} ${c})`}
                                  />
                                )}
                              </g>
                            );
                          })}
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                          <span className="font-display text-base font-extrabold tabular-nums leading-none">
                            {snapshot.overallGoalPct}%
                          </span>
                          <span className="text-[8px] text-[#94A3B8] mt-0.5">{sc.overallLabel}</span>
                        </div>
                      </div>

                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-baseline gap-1.5">
                          <Flame className="w-3.5 h-3.5 text-amber-400 shrink-0 self-center" />
                          <span
                            className="font-mono text-lg font-extrabold tabular-nums"
                            style={{ color: activeTheme.secondaryHex }}
                          >
                            {snapshot.streakDays}d
                          </span>
                          <span className="text-[10px] text-[#CBD5E1] tabular-nums truncate">
                            · {snapshot.activeDaysCount}/7 {sc.activeDaysLabel}
                          </span>
                        </div>

                        {snapshot.pillars.map((pillar) => (
                          <div key={pillar.id} className="flex items-center justify-between gap-2 text-[10px]">
                            <span className="text-[#CBD5E1] truncate">{pillarLabels[pillar.id]}</span>
                            <span
                              className="font-mono font-bold tabular-nums shrink-0"
                              style={{ color: pillar.color }}
                            >
                              {pillar.pct}%
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* 7-Day Dots Strip */}
                    <div className="grid grid-cols-7 gap-1 pt-1.5 border-t border-white/10">
                      {snapshot.days.map((d) => (
                        <div
                          key={d.iso}
                          className={`py-1 rounded-md text-center text-[9px] font-mono font-bold border ${
                            d.frozen
                              ? 'border-sky-400/70 bg-sky-400/20 text-sky-200'
                              : d.active
                                ? 'border-emerald-400/65 bg-emerald-400/20 text-white'
                                : 'border-white/10 bg-white/5 text-[#94A3B8]'
                          }`}
                        >
                          {d.frozen ? <Snowflake className="w-2.5 h-2.5 mx-auto" /> : d.shortLabel}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* 2x2 Weekly Metrics Grid */}
                  <div className="relative z-10 grid grid-cols-2 gap-1.5">
                    <div className="rounded-xl bg-[#0B101A]/75 border border-white/15 px-2.5 py-2 backdrop-blur-xs">
                      <div className="text-[9px] text-[#94A3B8] truncate">{sc.workoutsStat}</div>
                      <div className="font-mono text-sm font-bold text-[#2CC295] tabular-nums">
                        {snapshot.workoutsCount}
                      </div>
                    </div>
                    <div className="rounded-xl bg-[#0B101A]/75 border border-white/15 px-2.5 py-2 backdrop-blur-xs">
                      <div className="text-[9px] text-[#94A3B8] truncate">{sc.focusHoursStat}</div>
                      <div className="font-mono text-sm font-bold text-[#38BDF8] tabular-nums">
                        {snapshot.focusHours}h
                      </div>
                    </div>
                    <div className="rounded-xl bg-[#0B101A]/75 border border-white/15 px-2.5 py-2 backdrop-blur-xs">
                      <div className="text-[9px] text-[#94A3B8] truncate">{sc.habitsTasksStat}</div>
                      <div className="font-mono text-sm font-bold text-white tabular-nums">
                        {habitsTasksTotal}
                      </div>
                    </div>
                    <div className="rounded-xl bg-[#0B101A]/75 border border-white/15 px-2.5 py-2 backdrop-blur-xs">
                      <div className="text-[9px] text-[#94A3B8] truncate">{sc.avgNutritionStat}</div>
                      <div className="font-mono text-sm font-bold text-[#FBBF24] tabular-nums">
                        {snapshot.avgProteinG > 0
                          ? `${snapshot.avgProteinG}g`
                          : `${snapshot.activeDaysCount}/7`}
                      </div>
                    </div>
                  </div>

                  {/* Footer */}
                  <div className="relative z-10 pt-2 border-t border-white/15 flex items-center justify-between gap-2 text-[9px]">
                    <span
                      className="font-mono font-semibold truncate"
                      style={{ color: activeTheme.accentHex }}
                    >
                      {username ? `@${username}` : 'kairos'}
                    </span>
                    <span className="text-[#CBD5E1] truncate">{sc.storyInvitePrompt} Kairós</span>
                  </div>
                </div>
              </div>

              {/* Controls Sidebar */}
              <div className="md:w-[330px] shrink-0 p-4 sm:p-5 pb-[max(1rem,env(safe-area-inset-bottom))] md:pb-5 bg-white dark:bg-[#18181B] border-t md:border-t-0 md:border-l border-[#E4E2DC] dark:border-[#27272A] flex flex-col justify-between gap-4">
                <div className="space-y-4">
                  {/* Format Picker */}
                  <div className="space-y-1.5">
                    <div className="text-xs font-semibold text-[#161615] dark:text-ivory">
                      {sc.sceneThemeLabel}
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {WEEKLY_SHARE_THEMES.map((item) => {
                        const selected = themeId === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                              setThemeId(item.id);
                              onThemeChange?.(item.id);
                              setPreviewKey((k) => k + 1);
                            }}
                            className={`min-h-[60px] rounded-xl border p-1.5 flex items-center gap-2 text-left transition-colors cursor-pointer ${
                              selected
                                ? 'border-teal-deep bg-teal-deep/10 dark:border-teal-muted dark:bg-teal-muted/15'
                                : 'border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4] dark:bg-[#121215] hover:border-[#C9C6BE] dark:hover:border-[#3F3F46]'
                            }`}
                          >
                            <div
                              style={{ background: item.fallbackGradient }}
                              className="w-10 h-11 rounded-lg overflow-hidden shrink-0 border border-black/10 dark:border-white/10"
                            >
                              <img
                                src={item.imageUrl}
                                alt={sc.themes[item.id]}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <span className="text-xs font-semibold text-[#161615] dark:text-ivory leading-tight">
                              {sc.themes[item.id]}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Aspect Ratio Switcher */}
                  <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#ECEAE4] dark:bg-[#1F1F24]">
                    {(
                      [
                        { id: 'story', label: sc.formatStory },
                        { id: 'post', label: sc.formatPost },
                      ] as const
                    ).map((fmt) => {
                      const active = aspect === fmt.id;
                      return (
                        <button
                          key={fmt.id}
                          type="button"
                          onClick={() => {
                            setAspect(fmt.id);
                            onAspectChange?.(fmt.id);
                            setPreviewKey((k) => k + 1);
                          }}
                          className={`min-h-[44px] rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                            active
                              ? 'bg-white dark:bg-[#27272A] text-[#161615] dark:text-ivory shadow-xs'
                              : 'text-[#6F6F6A] dark:text-gray-soft hover:text-[#161615] dark:hover:text-ivory'
                          }`}
                        >
                          {fmt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Export Actions */}
                <div className="space-y-2.5 pt-3 border-t border-[#E4E2DC] dark:border-[#27272A]">
                  <button
                    type="button"
                    disabled={exportStatus !== 'idle'}
                    onClick={() => void handleShareNow()}
                    className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-teal-deep dark:bg-teal-muted text-white dark:text-navy font-semibold text-xs inline-flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-60 transition-opacity cursor-pointer"
                  >
                    {exportStatus === 'png' ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : typeof navigator !== 'undefined' && typeof navigator.share === 'function' ? (
                      <Share2 className="w-4 h-4" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                    <span>
                      {typeof navigator !== 'undefined' && typeof navigator.share === 'function'
                        ? sc.share
                        : sc.shareCardBtn}
                    </span>
                  </button>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      disabled={exportStatus !== 'idle'}
                      onClick={() => void handleDownloadPng()}
                      className="min-h-[44px] px-3 py-2 rounded-xl border border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4] dark:bg-[#121215] text-[#161615] dark:text-ivory hover:border-teal-deep dark:hover:border-teal-muted font-semibold text-xs inline-flex items-center justify-center gap-1.5 disabled:opacity-50 transition-colors cursor-pointer"
                    >
                      <ImageIcon className="w-3.5 h-3.5 text-teal-deep dark:text-teal-muted shrink-0" />
                      <span className="truncate">{sc.downloadPngBtn}</span>
                    </button>

                    <button
                      type="button"
                      disabled={exportStatus !== 'idle'}
                      onClick={() => void handleDownloadAnimatedClip()}
                      className="min-h-[44px] px-3 py-2 rounded-xl border border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4] dark:bg-[#121215] text-[#161615] dark:text-ivory hover:border-teal-deep dark:hover:border-teal-muted font-semibold text-xs inline-flex items-center justify-center gap-1.5 disabled:opacity-50 transition-colors cursor-pointer"
                    >
                      {exportStatus === 'video' ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-teal-deep dark:text-teal-muted shrink-0" />
                          <span className="truncate tabular-nums">
                            {sc.renderingClip.replace('{pct}', String(videoProgress))}
                          </span>
                        </>
                      ) : (
                        <>
                          <Film className="w-3.5 h-3.5 text-teal-deep dark:text-teal-muted shrink-0" />
                          <span className="truncate">{sc.downloadClipBtn}</span>
                        </>
                      )}
                    </button>
                  </div>

                  {feedback.kind !== 'idle' && feedback.text && (
                    <div className="px-3 py-2 rounded-xl bg-teal-deep/10 dark:bg-teal-muted/15 border border-teal-deep/30 dark:border-teal-muted/30 text-teal-deep dark:text-teal-muted text-xs font-medium flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 shrink-0" />
                      <span>{feedback.text}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
