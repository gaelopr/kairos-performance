import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Film,
  Flame,
  Loader2,
  Maximize2,
  Share2,
  Snowflake,
} from 'lucide-react';
import type { BootstrapPayload } from '../../types/domain.ts';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import { buildFriendInviteUrl } from '../../lib/retention/referrals.ts';
import {
  isAnimatedVideoExportSupported,
  renderProgressStoryPngBlob,
  renderWeeklyAnimatedVideoBlob,
  renderWeeklyVisualPngBlob,
  type WeeklyVisualSharePayload,
} from '../../lib/retention/storyImageRenderer.ts';
import {
  computeWeeklyProgressSnapshot,
  getWeeklyShareTheme,
  WEEKLY_SHARE_THEMES,
  type ShareAspect,
  type ShareTimeframe,
  type WeeklyThemeId,
} from '../../lib/retention/weeklyShare.ts';
import { todayIso } from '../../lib/utils/format.ts';
import { KairoMascot } from '../gamification/KairoMascot.tsx';
import { LivingNatureCanvas } from '../gamification/LivingNatureCanvas.tsx';
import { WeeklyShareStudioModal } from './WeeklyShareStudioModal.tsx';

interface ProgressShareCardProps {
  data: BootstrapPayload;
}

type DailyFormatMode = 'compact' | 'story';

export const ProgressShareCard: React.FC<ProgressShareCardProps> = ({ data }) => {
  const { accessibility, language, timezone, t } = useAppPreferences();
  const sc = t.core.retention.shareCard;
  const sh = t.core.retention.streakHeader;
  const levelPrefix = t.core.shell.levelPrefix;

  const osReduced =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const reducedMotion = accessibility.reducedMotion || osReduced;

  const [timeframe, setTimeframe] = useState<ShareTimeframe>('weekly');
  const [dailyFormat, setDailyFormat] = useState<DailyFormatMode>('compact');
  const [weeklyAspect, setWeeklyAspect] = useState<ShareAspect>('story');
  const [weeklyThemeId, setWeeklyThemeId] = useState<WeeklyThemeId>('forest_sunrise');
  const [studioOpen, setStudioOpen] = useState(false);

  const [shareFeedback, setShareFeedback] = useState<
    'idle' | 'shared' | 'copied' | 'saved' | 'clip'
  >('idle');
  const [exporting, setExporting] = useState<'idle' | 'png' | 'clip'>('idle');
  const [clipPct, setClipPct] = useState(0);

  const today = todayIso(timezone);

  useEffect(() => {
    const onOpenStudio = () => {
      setTimeframe('weekly');
      setStudioOpen(true);
    };
    window.addEventListener('kairos:open-weekly-share', onOpenStudio);
    return () => window.removeEventListener('kairos:open-weekly-share', onOpenStudio);
  }, []);

  const inviteUrl = useMemo(() => {
    if (data.profile.username) {
      return buildFriendInviteUrl(data.profile.username);
    }
    return typeof window !== 'undefined' ? window.location.origin : '';
  }, [data.profile.username]);

  const weeklySnapshot = useMemo(
    () => computeWeeklyProgressSnapshot(data, timezone, language),
    [data, timezone, language]
  );

  const dailySummary = useMemo(() => {
    const todayEntries = data.nutritionEntries.filter((n) => n.loggedOn === today);
    const todayCalories = Math.round(todayEntries.reduce((s, n) => s + n.calories, 0));
    const todayProtein = Math.round(todayEntries.reduce((s, n) => s + n.proteinG, 0));
    const calorieTarget = data.preferences.dailyCalorieTarget || 2200;
    const proteinTarget = data.preferences.dailyProteinTarget || 140;

    const todayWorkouts = data.workouts.filter((w) => w.performedOn === today);
    const completedTasksCount = data.tasks.filter(
      (task) => task.completed && (!task.dueDate || task.dueDate === today)
    ).length;

    const workoutLabel = todayWorkouts[0] ? todayWorkouts[0].title : sc.pendingRest;

    const shareText = sc.shareText
      .replace('{streak}', String(data.streakSummary.currentStreak))
      .replace('{cal}', String(todayCalories))
      .replace('{calTarget}', String(calorieTarget))
      .replace('{prot}', String(todayProtein))
      .replace('{workout}', todayWorkouts.length > 0 ? workoutLabel : sc.restWord)
      .replace('{tasks}', String(completedTasksCount))
      .replace('{url}', inviteUrl);

    return {
      todayCalories,
      calorieTarget,
      todayProtein,
      proteinTarget,
      workoutDone: todayWorkouts.length > 0,
      workoutLabel,
      completedTasksCount,
      shareText,
    };
  }, [data, today, inviteUrl, sc]);

  const weeklyShareText = useMemo(
    () =>
      sc.weeklyShareText
        .replace('{activeDays}', String(weeklySnapshot.activeDaysCount))
        .replace('{workouts}', String(weeklySnapshot.workoutsCount))
        .replace('{focusHours}', String(weeklySnapshot.focusHours))
        .replace('{pct}', String(weeklySnapshot.overallGoalPct))
        .replace('{url}', inviteUrl),
    [sc.weeklyShareText, weeklySnapshot, inviteUrl]
  );

  const activeTheme = getWeeklyShareTheme(weeklyThemeId);
  const pillarLabels: Record<'economic' | 'physical' | 'mental', string> = {
    economic: t.dailyHabits.economic,
    physical: t.dailyHabits.physical,
    mental: t.dailyHabits.mental,
  };

  const buildWeeklyPayload = (): WeeklyVisualSharePayload => {
    const streakLabel =
      weeklySnapshot.streakDays === 1 ? sh.dayStreakSingular : sh.dayStreakPlural;
    const habitsTasksTotal = weeklySnapshot.habitsCount + weeklySnapshot.tasksCompletedCount;
    return {
      aspect: weeklyAspect,
      themeId: weeklyThemeId,
      headline: sc.weeklyHeadline,
      title: sc.weeklyTitle,
      dateRangeLabel: weeklySnapshot.dateRangeLabel,
      streakDays: weeklySnapshot.streakDays,
      streakLabel,
      activeDaysCount: weeklySnapshot.activeDaysCount,
      activeDaysLabel: sc.activeDaysLabel,
      overallPct: weeklySnapshot.overallGoalPct,
      overallLabel: sc.overallLabel,
      pillars: weeklySnapshot.pillars.map((p) => ({
        label: pillarLabels[p.id],
        pct: p.pct,
        color: p.color,
      })),
      metrics: [
        {
          label: sc.workoutsStat,
          value: `${weeklySnapshot.workoutsCount}`,
          accent: '#2CC295',
        },
        {
          label: sc.focusHoursStat,
          value: `${weeklySnapshot.focusHours}h`,
          accent: '#38BDF8',
        },
        {
          label: sc.habitsTasksStat,
          value: `${habitsTasksTotal}`,
          accent: '#F8FAFC',
        },
        {
          label: sc.avgNutritionStat,
          value:
            weeklySnapshot.avgProteinG > 0
              ? `${weeklySnapshot.avgProteinG}g`
              : `${weeklySnapshot.activeDaysCount}/7`,
          accent: '#FBBF24',
        },
      ],
      days: weeklySnapshot.days.map((d) => ({
        label: d.shortLabel,
        active: d.active,
        frozen: d.frozen,
      })),
      kairo: {
        skinId: weeklySnapshot.kairo.skinId,
        hatId: weeklySnapshot.kairo.hatId,
        auraId: weeklySnapshot.kairo.auraId,
        levelLabel: `${levelPrefix} ${weeklySnapshot.level}`,
      },
      username: data.profile.username,
      invitePrompt: sc.storyInvitePrompt,
      inviteUrl,
    };
  };

  const createDailyStoryBlob = async (): Promise<Blob> => {
    const streakLabel =
      data.streakSummary.currentStreak === 1 ? sh.dayStreakSingular : sh.dayStreakPlural;
    return renderProgressStoryPngBlob({
      dateIso: today,
      headline: sc.storyHeadline,
      title: sc.title,
      streakDays: data.streakSummary.currentStreak,
      streakSuffix: streakLabel,
      caloriesLabel: sc.calories,
      caloriesValue: `${dailySummary.todayCalories}/${dailySummary.calorieTarget}`,
      proteinLabel: sc.protein,
      proteinValue: `${dailySummary.todayProtein}g/${dailySummary.proteinTarget}g`,
      workoutLabel: sc.workout,
      workoutValue: dailySummary.workoutDone ? dailySummary.workoutLabel : sc.restWord,
      tasksLabel: sc.tasks,
      tasksValue: `${dailySummary.completedTasksCount} ${sc.doneSuffix}`,
      username: data.profile.username,
      invitePrompt: sc.storyInvitePrompt,
      inviteUrl,
    });
  };

  const triggerDownload = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
  };

  const handleDownloadPicture = async () => {
    if (exporting !== 'idle') return;
    setExporting('png');
    try {
      if (timeframe === 'weekly') {
        const blob = await renderWeeklyVisualPngBlob(buildWeeklyPayload());
        triggerDownload(blob, `kairos-weekly-${weeklyAspect}-${today}.png`);
      } else {
        const blob = await createDailyStoryBlob();
        triggerDownload(blob, `kairos-story-${today}.png`);
      }
      setShareFeedback('saved');
      window.setTimeout(() => setShareFeedback('idle'), 2400);
    } catch {
      // ignore
    } finally {
      setExporting('idle');
    }
  };

  const handleDownloadAnimatedClip = async () => {
    if (exporting !== 'idle') return;
    setExporting('clip');
    setClipPct(5);
    try {
      if (!isAnimatedVideoExportSupported()) {
        const blob = await renderWeeklyVisualPngBlob(buildWeeklyPayload());
        triggerDownload(blob, `kairos-weekly-${weeklyAspect}-${today}.png`);
        setShareFeedback('saved');
        window.setTimeout(() => setShareFeedback('idle'), 2400);
        return;
      }

      const res = await renderWeeklyAnimatedVideoBlob(buildWeeklyPayload(), (pct) => {
        setClipPct(pct);
      });
      triggerDownload(res.blob, `kairos-weekly-${weeklyAspect}-${today}.${res.extension}`);
      setShareFeedback('clip');
      window.setTimeout(() => setShareFeedback('idle'), 2600);
    } catch {
      try {
        const blob = await renderWeeklyVisualPngBlob(buildWeeklyPayload());
        triggerDownload(blob, `kairos-weekly-${weeklyAspect}-${today}.png`);
        setShareFeedback('saved');
      } catch {
        // ignore
      }
    } finally {
      setExporting('idle');
      setClipPct(0);
    }
  };

  const handleNativeShare = async () => {
    if (exporting !== 'idle') return;
    const activeText = timeframe === 'weekly' ? weeklyShareText : dailySummary.shareText;

    if (timeframe === 'weekly' || dailyFormat === 'story') {
      setExporting('png');
      try {
        const blob =
          timeframe === 'weekly'
            ? await renderWeeklyVisualPngBlob(buildWeeklyPayload())
            : await createDailyStoryBlob();
        const filename =
          timeframe === 'weekly'
            ? `kairos-weekly-${weeklyAspect}-${today}.png`
            : `kairos-story-${today}.png`;
        const file = new File([blob], filename, { type: 'image/png' });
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
            text: activeText,
            files: [file],
          });
          setShareFeedback('shared');
          window.setTimeout(() => setShareFeedback('idle'), 2400);
          return;
        }
      } catch (err: any) {
        if (err?.name === 'AbortError') {
          setExporting('idle');
          return;
        }
      } finally {
        setExporting('idle');
      }
    }

    const canNativeShare =
      typeof navigator !== 'undefined' && typeof navigator.share === 'function';
    if (canNativeShare) {
      try {
        await navigator.share({
          title: sc.shareTitle,
          text: activeText,
          url: inviteUrl || undefined,
        });
        setShareFeedback('shared');
        window.setTimeout(() => setShareFeedback('idle'), 2400);
        return;
      } catch (err: any) {
        if (err?.name === 'AbortError') return;
      }
    }

    try {
      await navigator.clipboard.writeText(activeText);
      setShareFeedback('copied');
      window.setTimeout(() => setShareFeedback('idle'), 2400);
    } catch {
      // ignore clipboard errors
    }
  };

  const habitsTasksTotal =
    weeklySnapshot.habitsCount + weeklySnapshot.tasksCompletedCount;

  return (
    <>
      <section
        aria-label={sc.ariaLabel}
        className="bg-navy text-ivory border border-[#27272A] rounded-2xl p-4 sm:p-5 space-y-3.5"
      >
        {/* Top Row: Weekly | Today Switcher + Expand Studio */}
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex items-center p-0.5 rounded-lg bg-[#131A26] border border-[#27272A]">
            {(
              [
                { id: 'weekly', label: sc.modeWeekly },
                { id: 'daily', label: sc.modeDaily },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setTimeframe(tab.id)}
                className={`min-h-[44px] sm:min-h-[32px] px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  timeframe === tab.id
                    ? 'bg-teal-muted text-navy'
                    : 'text-[#A1A1AA] hover:text-ivory'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {timeframe === 'weekly' ? (
            <button
              type="button"
              onClick={() => setStudioOpen(true)}
              className="min-h-[44px] sm:min-h-[32px] px-2.5 py-1 rounded-lg border border-[#27272A] bg-[#131A26] hover:border-teal-muted/60 text-[11px] font-medium text-teal-muted inline-flex items-center gap-1 transition-colors cursor-pointer"
            >
              <Maximize2 className="w-3 h-3" />
              <span>{sc.openStudioBtn}</span>
            </button>
          ) : (
            <div className="inline-flex items-center p-0.5 rounded-lg bg-[#131A26] border border-[#27272A]">
              {(
                [
                  { id: 'compact', label: sc.formatCompact },
                  { id: 'story', label: sc.formatStory },
                ] as const
              ).map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setDailyFormat(mode.id)}
                  className={`min-h-[44px] sm:min-h-[32px] px-2 py-1 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    dailyFormat === mode.id
                      ? 'bg-[#27272A] text-ivory'
                      : 'text-[#A1A1AA] hover:text-ivory'
                  }`}
                >
                  {mode.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {timeframe === 'weekly' ? (
          /* Interactive Animated Scenic Weekly Share Preview */
          <div className="space-y-3">
            <div
              onClick={() => setStudioOpen(true)}
              style={{ background: activeTheme.fallbackGradient }}
              className="relative overflow-hidden rounded-xl border border-white/15 p-3.5 text-white space-y-3 cursor-pointer group"
            >
              {/* Generated Nature Picture Backdrop */}
              <img
                src={activeTheme.imageUrl}
                alt={sc.themes[weeklyThemeId]}
                referrerPolicy="no-referrer"
                className="pointer-events-none absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#070B12]/72 via-[#070B12]/48 to-[#070B12]/88"
              />
              <LivingNatureCanvas theme={activeTheme.canvasTheme} density="normal" showButterfly />

              {/* Header */}
              <div className="relative z-10 flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div
                    className="text-[9px] font-bold tracking-[0.14em] uppercase"
                    style={{ color: activeTheme.accentHex }}
                  >
                    {sc.weeklyHeadline} · {weeklySnapshot.dateRangeLabel}
                  </div>
                  <div className="mt-0.5 font-display text-base font-bold leading-snug">
                    {weeklySnapshot.overallGoalPct}% {sc.overallLabel}
                  </div>
                  <div className="text-[11px] text-[#CBD5E1] tabular-nums">
                    {weeklySnapshot.activeDaysCount}/7 {sc.activeDaysLabel} ·{' '}
                    {weeklySnapshot.streakDays}d {sh.dayStreakPlural}
                  </div>
                </div>

                <div className="shrink-0">
                  <KairoMascot
                    mood={
                      weeklySnapshot.streakDays >= 7
                        ? 'crown'
                        : weeklySnapshot.activeDaysCount >= 4
                          ? 'fire'
                          : 'happy'
                    }
                    size="sm"
                    animate={!reducedMotion}
                    skinId={weeklySnapshot.kairo.skinId}
                    hatId={weeklySnapshot.kairo.hatId}
                    auraId={weeklySnapshot.kairo.auraId}
                  />
                </div>
              </div>

              {/* 7-Day Mini Consistency Strip */}
              <div className="relative z-10 grid grid-cols-7 gap-1">
                {weeklySnapshot.days.map((d) => (
                  <div
                    key={d.iso}
                    className={`py-1 rounded-md text-center text-[9px] font-mono font-bold border ${
                      d.frozen
                        ? 'border-sky-400/70 bg-sky-400/20 text-sky-200'
                        : d.active
                          ? 'border-emerald-400/65 bg-emerald-400/20 text-white'
                          : 'border-white/10 bg-black/25 text-[#94A3B8]'
                    }`}
                  >
                    {d.frozen ? <Snowflake className="w-2.5 h-2.5 mx-auto" /> : d.shortLabel}
                  </div>
                ))}
              </div>

              {/* Quick 3-Stat Bar */}
              <div className="relative z-10 grid grid-cols-3 gap-1.5">
                <div className="rounded-lg bg-[#0B101A]/75 border border-white/12 px-2 py-1.5 backdrop-blur-xs">
                  <div className="text-[9px] text-[#94A3B8] truncate">{sc.workoutsStat}</div>
                  <div className="font-mono text-xs font-bold text-[#2CC295] tabular-nums">
                    {weeklySnapshot.workoutsCount}
                  </div>
                </div>
                <div className="rounded-lg bg-[#0B101A]/75 border border-white/12 px-2 py-1.5 backdrop-blur-xs">
                  <div className="text-[9px] text-[#94A3B8] truncate">{sc.focusHoursStat}</div>
                  <div className="font-mono text-xs font-bold text-[#38BDF8] tabular-nums">
                    {weeklySnapshot.focusHours}h
                  </div>
                </div>
                <div className="rounded-lg bg-[#0B101A]/75 border border-white/12 px-2 py-1.5 backdrop-blur-xs">
                  <div className="text-[9px] text-[#94A3B8] truncate">{sc.habitsTasksStat}</div>
                  <div className="font-mono text-xs font-bold text-white tabular-nums">
                    {habitsTasksTotal}
                  </div>
                </div>
              </div>
            </div>

            {/* Nature Scene Thumbnail Strip + Story/Post Toggle */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                {WEEKLY_SHARE_THEMES.map((item) => {
                  const selected = weeklyThemeId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setWeeklyThemeId(item.id)}
                      title={sc.themes[item.id]}
                      aria-label={sc.themes[item.id]}
                      style={{ background: item.fallbackGradient }}
                      className={`w-11 h-11 sm:w-9 sm:h-9 rounded-lg overflow-hidden border transition-all cursor-pointer ${
                        selected
                          ? 'border-teal-muted ring-2 ring-teal-muted/40 scale-105'
                          : 'border-[#27272A] opacity-75 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={item.imageUrl}
                        alt={sc.themes[item.id]}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>

              <div className="inline-flex items-center p-0.5 rounded-lg bg-[#131A26] border border-[#27272A]">
                {(
                  [
                    { id: 'story', label: '9:16' },
                    { id: 'post', label: '1:1' },
                  ] as const
                ).map((fmt) => (
                  <button
                    key={fmt.id}
                    type="button"
                    onClick={() => setWeeklyAspect(fmt.id)}
                    className={`min-h-[44px] sm:min-h-0 px-3 sm:px-2 py-1 rounded-md text-[10px] font-mono font-semibold transition-colors cursor-pointer ${
                      weeklyAspect === fmt.id
                        ? 'bg-[#27272A] text-ivory'
                        : 'text-[#A1A1AA] hover:text-ivory'
                    }`}
                  >
                    {fmt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : dailyFormat === 'compact' ? (
          <>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-medium text-gray-soft tabular-nums">{today}</p>
                <h2 className="font-display text-base font-semibold tracking-tight text-ivory">
                  {sc.title}
                </h2>
              </div>

              <div className="flex items-center gap-1.5 text-right">
                <Flame className="w-4 h-4 text-amber-400 shrink-0" />
                <span className="font-display text-xl font-bold text-ivory tabular-nums">
                  {data.streakSummary.currentStreak}d
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-x-4 gap-y-3 pt-3 border-t border-[#27272A]">
              <div>
                <div className="text-[11px] text-gray-soft">{sc.calories}</div>
                <div className="mt-0.5 font-mono text-sm font-semibold text-ivory tabular-nums">
                  {dailySummary.todayCalories}{' '}
                  <span className="text-xs font-normal text-[#71717A]">
                    / {dailySummary.calorieTarget}
                  </span>
                </div>
              </div>

              <div>
                <div className="text-[11px] text-gray-soft">{sc.protein}</div>
                <div className="mt-0.5 font-mono text-sm font-semibold text-teal-muted tabular-nums">
                  {dailySummary.todayProtein}g{' '}
                  <span className="text-xs font-normal text-[#71717A]">
                    / {dailySummary.proteinTarget}g
                  </span>
                </div>
              </div>

              <div>
                <div className="text-[11px] text-gray-soft">{sc.workout}</div>
                <div className="mt-0.5 text-sm font-medium text-ivory truncate">
                  {dailySummary.workoutDone ? (
                    <span className="text-teal-muted">{dailySummary.workoutLabel}</span>
                  ) : (
                    <span className="text-[#A1A1AA]">{dailySummary.workoutLabel}</span>
                  )}
                </div>
              </div>

              <div>
                <div className="text-[11px] text-gray-soft">{sc.tasks}</div>
                <div className="mt-0.5 font-mono text-sm font-semibold text-ivory tabular-nums">
                  {dailySummary.completedTasksCount} {sc.doneSuffix}
                </div>
              </div>
            </div>
          </>
        ) : (
          /* Daily Vertical 9:16 Story Preview */
          <div className="mx-auto w-full max-w-[230px] aspect-[9/16] rounded-2xl bg-[#0B0F17] border border-[#263144] p-4 flex flex-col justify-between">
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[10px] text-[#94A3B8] font-mono tabular-nums">
                <span>{sc.storyHeadline}</span>
                <span className="text-teal-muted">{today}</span>
              </div>
              <div className="font-display text-lg font-bold tracking-wider text-ivory">
                KAIRÓS
              </div>
              <div className="text-[11px] text-[#CBD5E1]">{sc.title}</div>
            </div>

            <div className="rounded-xl bg-[#131A26] border border-[#263144] px-3 py-2.5 flex items-center justify-between">
              <div>
                <div className="font-mono text-2xl font-bold text-amber-400 tabular-nums">
                  {data.streakSummary.currentStreak}d
                </div>
                <div className="text-[10px] text-[#94A3B8]">
                  {data.streakSummary.currentStreak === 1
                    ? sh.dayStreakSingular
                    : sh.dayStreakPlural}
                </div>
              </div>
              <Flame className="w-5 h-5 text-amber-400 shrink-0" />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-xl bg-[#131A26] border border-[#263144] p-2">
                <div className="text-[9px] text-[#94A3B8]">{sc.calories}</div>
                <div className="font-mono text-xs font-bold text-ivory tabular-nums mt-0.5">
                  {dailySummary.todayCalories}
                </div>
              </div>
              <div className="rounded-xl bg-[#131A26] border border-[#263144] p-2">
                <div className="text-[9px] text-[#94A3B8]">{sc.protein}</div>
                <div className="font-mono text-xs font-bold text-teal-muted tabular-nums mt-0.5">
                  {dailySummary.todayProtein}g
                </div>
              </div>
              <div className="rounded-xl bg-[#131A26] border border-[#263144] p-2">
                <div className="text-[9px] text-[#94A3B8]">{sc.workout}</div>
                <div className="text-[11px] font-semibold text-teal-muted truncate mt-0.5">
                  {dailySummary.workoutDone ? dailySummary.workoutLabel : sc.restWord}
                </div>
              </div>
              <div className="rounded-xl bg-[#131A26] border border-[#263144] p-2">
                <div className="text-[9px] text-[#94A3B8]">{sc.tasks}</div>
                <div className="font-mono text-xs font-bold text-ivory tabular-nums mt-0.5">
                  {dailySummary.completedTasksCount} {sc.doneSuffix}
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-[#263144] space-y-0.5">
              {data.profile.username && (
                <div className="font-mono text-[10px] text-teal-muted truncate">
                  @{data.profile.username}
                </div>
              )}
              <div className="text-[9px] text-[#94A3B8] truncate">
                {sc.storyInvitePrompt} Kairós
              </div>
            </div>
          </div>
        )}

        {/* Footer: Export PNG / Animated Video Clip / Share */}
        <div className="pt-3 border-t border-[#27272A] flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 shrink-0">
            {(timeframe === 'weekly' || dailyFormat === 'story') && (
              <button
                type="button"
                disabled={exporting !== 'idle'}
                onClick={() => void handleDownloadPicture()}
                aria-label={sc.downloadPngBtn}
                title={sc.downloadPngBtn}
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 py-2 rounded-xl border border-[#27272A] bg-[#131A26] text-ivory hover:bg-[#1E293B] text-xs font-medium transition-colors whitespace-nowrap disabled:opacity-50 cursor-pointer"
              >
                {exporting === 'png' ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Download className="w-3.5 h-3.5" />
                )}
                <span>PNG</span>
              </button>
            )}

            {timeframe === 'weekly' && (
              <button
                type="button"
                disabled={exporting !== 'idle'}
                onClick={() => void handleDownloadAnimatedClip()}
                aria-label={sc.downloadClipBtn}
                title={sc.downloadClipBtn}
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 py-2 rounded-xl border border-[#27272A] bg-[#131A26] text-ivory hover:bg-[#1E293B] text-xs font-medium transition-colors whitespace-nowrap disabled:opacity-50 cursor-pointer"
              >
                {exporting === 'clip' ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-teal-muted" />
                    <span className="tabular-nums">{clipPct}%</span>
                  </>
                ) : (
                  <>
                    <Film className="w-3.5 h-3.5 text-teal-muted" />
                    <span className="hidden sm:inline">{sc.downloadClipBtn}</span>
                  </>
                )}
              </button>
            )}
          </div>

          <button
            type="button"
            disabled={exporting !== 'idle'}
            onClick={() => void handleNativeShare()}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-teal-muted text-navy hover:bg-[#25AA82] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 cursor-pointer ml-auto"
          >
            {exporting === 'png' ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : shareFeedback === 'copied' ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>{sc.copied}</span>
              </>
            ) : shareFeedback === 'saved' ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>{sc.storySaved}</span>
              </>
            ) : shareFeedback === 'clip' ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>{sc.clipSaved}</span>
              </>
            ) : shareFeedback === 'shared' ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>{sc.shared}</span>
              </>
            ) : typeof navigator !== 'undefined' && typeof navigator.share === 'function' ? (
              <>
                <Share2 className="w-3.5 h-3.5" />
                <span>{sc.share}</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>{sc.shareCardBtn}</span>
              </>
            )}
          </button>
        </div>
      </section>

      <WeeklyShareStudioModal
        open={studioOpen}
        onClose={() => setStudioOpen(false)}
        snapshot={weeklySnapshot}
        username={data.profile.username}
        inviteUrl={inviteUrl}
        shareText={weeklyShareText}
        initialThemeId={weeklyThemeId}
        initialAspect={weeklyAspect}
        onThemeChange={setWeeklyThemeId}
        onAspectChange={setWeeklyAspect}
      />
    </>
  );
};
