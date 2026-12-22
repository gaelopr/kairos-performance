import React, { useMemo, useState } from 'react';
import {
  Award,
  Check,
  Crown,
  Droplets,
  Dumbbell,
  Flame,
  Lock,
  Medal,
  Sparkles,
  Trophy,
  Utensils,
  Waves,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.tsx';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import {
  type BadgeDefinition,
  type BadgeProgressSnapshot,
  computeBadgeStatuses,
} from '../../lib/achievements/badges.ts';
import { Panel, ProgressBar, SectionTitle } from '../ui/Primitives.tsx';

type BadgeFilter = 'all' | 'unlocked' | 'in_progress';

function renderBadgeIcon(icon: BadgeDefinition['icon'], unlocked: boolean) {
  const cls = `w-5 h-5 shrink-0 ${
    unlocked ? 'text-[#B45309] dark:text-[#FBBF24]' : 'text-[#6B6A64] dark:text-[#8E8E98]'
  }`;
  switch (icon) {
    case 'check':
      return <Check className={cls} />;
    case 'flame':
      return <Flame className={cls} />;
    case 'crown':
      return <Crown className={cls} />;
    case 'droplet':
      return <Droplets className={cls} />;
    case 'waves':
      return <Waves className={cls} />;
    case 'sparkles':
      return <Sparkles className={cls} />;
    case 'dumbbell':
      return <Dumbbell className={cls} />;
    case 'trophy':
      return <Trophy className={cls} />;
    case 'medal':
      return <Medal className={cls} />;
    case 'utensils':
      return <Utensils className={cls} />;
    default:
      return <Award className={cls} />;
  }
}

export const AchievementsGallery: React.FC<{ compact?: boolean; onOpenFull?: () => void }> = ({
  compact = false,
  onOpenFull,
}) => {
  const { data } = useAuth();
  const { language, t } = useAppPreferences();
  const at = t.physical.achievements;
  const [filter, setFilter] = useState<BadgeFilter>('all');

  const snapshots = useMemo<BadgeProgressSnapshot[]>(() => {
    if (!data) return [];
    return computeBadgeStatuses({
      habits: data.habits,
      habitCompletions: data.habitCompletions,
      nutritionEntries: data.nutritionEntries,
      workouts: data.workouts,
      earnedAchievements: data.achievements,
    });
  }, [data]);

  const summary = useMemo(() => {
    const unlockedList = snapshots.filter((s) => s.unlocked);
    const inProgressList = snapshots.filter((s) => !s.unlocked);
    const closestNext = [...inProgressList].sort((a, b) => b.percent - a.percent)[0] ?? null;
    const totalCount = snapshots.length;
    const unlockedCount = unlockedList.length;
    const completionPct = totalCount > 0 ? Math.round((unlockedCount / totalCount) * 100) : 0;

    return {
      unlockedList,
      inProgressList,
      closestNext,
      totalCount,
      unlockedCount,
      completionPct,
    };
  }, [snapshots]);

  const filtered = useMemo(() => {
    if (filter === 'unlocked') return summary.unlockedList;
    if (filter === 'in_progress') return summary.inProgressList;
    return snapshots;
  }, [filter, snapshots, summary.inProgressList, summary.unlockedList]);

  if (!data) return null;

  if (compact) {
    const previewBadges = [
      ...summary.unlockedList.slice(0, 3),
      ...summary.inProgressList.slice(0, Math.max(0, 3 - summary.unlockedList.length)),
    ];

    return (
      <Panel className="p-5 sm:p-6 space-y-4">
        <SectionTitle
          title={at.badgesTitle}
          subtitle={`${summary.unlockedCount} / ${summary.totalCount} ${at.unlockedCountOfTotal}`}
          action={
            onOpenFull && (
              <button
                type="button"
                onClick={onOpenFull}
                className="min-h-[44px] sm:min-h-0 px-1 inline-flex items-center text-xs font-medium text-[#0D7A5F] dark:text-[#2CC295] hover:underline whitespace-nowrap"
              >
                {at.viewBadges}
              </button>
            )
          }
        />

        <ProgressBar percent={summary.completionPct} colorHex="var(--pe-accent-amber)" />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {previewBadges.map((item) => {
            const title = item.definition.titles[language] || item.definition.titles.en;
            const catLabel = at.categories[item.definition.category];
            return (
              <div
                key={item.definition.key}
                className={`p-3.5 rounded-xl border flex items-start gap-3 ${
                  item.unlocked
                    ? 'bg-amber-50 border-[#B45309]/40 dark:bg-[#1D1910] dark:border-[#FBBF24]/40'
                    : 'bg-[#F2F0EB] border-[#E4E2DC] dark:bg-[#141417] dark:border-[#27272A]'
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                    item.unlocked
                      ? 'bg-amber-100 dark:bg-[#FBBF24]/15'
                      : 'bg-[#E7E4DC] dark:bg-[#202024]'
                  }`}
                >
                  {renderBadgeIcon(item.definition.icon, item.unlocked)}
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="text-xs font-semibold text-[#161615] dark:text-[#F4F4F5] truncate">{title}</div>
                  <div className="text-[11px] text-[#6B6A64] dark:text-[#8E8E98] font-mono tabular-nums truncate">
                    {item.unlocked
                      ? `${at.unlockedLabel} · ${catLabel}`
                      : `${item.current}/${item.target} · ${catLabel}`}
                  </div>
                  <ProgressBar
                    percent={item.percent}
                    colorHex={item.unlocked ? 'var(--pe-accent-amber)' : 'var(--pe-accent-teal)'}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </Panel>
    );
  }

  return (
    <div id="achievements-gallery" className="space-y-5">
      {/* Overview Strip + Filter Segmented Tabs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
        <Panel className="lg:col-span-6 p-5 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-[#B45309] dark:text-[#FBBF24] shrink-0" />
                <h2 className="font-display text-base sm:text-lg font-bold text-[#161615] dark:text-[#F4F4F5]">
                  {at.badgesTitle}
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-[#6B6A64] dark:text-[#8E8E98] mt-0.5">{at.badgesSubtitle}</p>
            </div>
            <div className="font-display text-xl sm:text-2xl font-bold text-[#B45309] dark:text-[#FBBF24] tabular-nums shrink-0">
              {summary.unlockedCount} / {summary.totalCount}
            </div>
          </div>
          <ProgressBar percent={summary.completionPct} colorHex="var(--pe-accent-amber)" />
          <div className="text-xs text-[#6B6A64] dark:text-[#8E8E98] font-mono tabular-nums">
            {summary.completionPct}% · {summary.unlockedCount} {at.unlockedCountOfTotal}
          </div>
        </Panel>

        <Panel className="lg:col-span-6 p-5 flex flex-col justify-between gap-3">
          <div className="text-xs font-semibold text-[#6B6A64] dark:text-[#8E8E98]">{at.nextMilestone}</div>
          {summary.closestNext ? (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-[#F2F0EB] dark:bg-[#202024] flex items-center justify-center shrink-0">
                    {renderBadgeIcon(summary.closestNext.definition.icon, false)}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[#161615] dark:text-[#F4F4F5] truncate">
                      {summary.closestNext.definition.titles[language] ||
                        summary.closestNext.definition.titles.en}
                    </div>
                    <div className="text-xs text-[#6B6A64] dark:text-[#8E8E98] truncate">
                      {summary.closestNext.definition.descriptions[language] ||
                        summary.closestNext.definition.descriptions.en}
                    </div>
                  </div>
                </div>
                <span className="font-mono text-xs font-bold text-[#0D7A5F] dark:text-[#2CC295] tabular-nums shrink-0">
                  {summary.closestNext.current}/{summary.closestNext.target}
                </span>
              </div>
              <ProgressBar percent={summary.closestNext.percent} colorHex="var(--pe-accent-teal)" />
            </div>
          ) : (
            <div className="flex items-center gap-2.5 text-sm font-semibold text-[#B45309] dark:text-[#FBBF24]">
              <Trophy className="w-5 h-5 shrink-0" />
              <span>{at.allEarnedTitle}</span>
            </div>
          )}
        </Panel>
      </div>

      {/* Filter Bar */}
      <div className="flex items-center gap-1 p-1 bg-[#F2F0EB] dark:bg-[#18181B] border border-[#E4E2DC] dark:border-[#27272A] rounded-xl w-fit max-w-full overflow-x-auto scrollbar-hide">
        {(
          [
            { id: 'all', label: `${at.filterAll} (${summary.totalCount})` },
            { id: 'unlocked', label: `${at.filterUnlocked} (${summary.unlockedCount})` },
            {
              id: 'in_progress',
              label: `${at.filterInProgress} (${summary.inProgressList.length})`,
            },
          ] as Array<{ id: BadgeFilter; label: string }>
        ).map((tabItem) => (
          <button
            key={tabItem.id}
            type="button"
            onClick={() => setFilter(tabItem.id)}
            className={`min-h-[44px] px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 tabular-nums transition-colors ${
              filter === tabItem.id
                ? 'bg-[#0D7A5F] text-white dark:bg-[#2CC295] dark:text-[#111113]'
                : 'text-[#6B6A64] hover:text-[#161615] dark:text-[#8E8E98] dark:hover:text-[#F4F4F5]'
            }`}
          >
            {tabItem.label}
          </button>
        ))}
      </div>

      {/* Badges Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4">
        {filtered.map((item) => {
          const def = item.definition;
          const title = def.titles[language] || def.titles.en;
          const description = def.descriptions[language] || def.descriptions.en;
          const catLabel = at.categories[def.category];
          const dateLabel = item.unlockedAt ? item.unlockedAt.slice(0, 10) : null;

          return (
            <Panel
              key={def.key}
              className={`p-4 sm:p-5 flex items-start gap-4 transition-colors ${
                item.unlocked
                  ? 'border-[#B45309]/40 bg-amber-50/70 dark:border-[#FBBF24]/40 dark:bg-[#1C1914]'
                  : 'opacity-95'
              }`}
            >
              <div
                className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                  item.unlocked
                    ? 'bg-amber-100 dark:bg-[#FBBF24]/15'
                    : 'bg-[#F2F0EB] dark:bg-[#202024]'
                }`}
              >
                {renderBadgeIcon(def.icon, item.unlocked)}
              </div>

              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="font-display text-sm sm:text-base font-semibold text-[#161615] dark:text-[#F4F4F5] truncate">
                      {title}
                    </h3>
                    <p className="text-xs text-[#6B6A64] dark:text-[#8E8E98] mt-0.5 leading-relaxed">{description}</p>
                  </div>
                  {item.unlocked ? (
                    <Award className="w-4 h-4 text-[#B45309] dark:text-[#FBBF24] shrink-0 mt-0.5" aria-hidden="true" />
                  ) : (
                    <Lock className="w-4 h-4 text-[#6B6A64] dark:text-[#8E8E98]/60 shrink-0 mt-0.5" aria-hidden="true" />
                  )}
                </div>

                <ProgressBar
                  percent={item.percent}
                  colorHex={item.unlocked ? 'var(--pe-accent-amber)' : 'var(--pe-accent-teal)'}
                />

                <div className="flex items-center justify-between gap-2 text-xs font-mono tabular-nums">
                  <span className={item.unlocked ? 'text-[#B45309] dark:text-[#FBBF24]' : 'text-[#6B6A64] dark:text-[#8E8E98]'}>
                    {item.unlocked
                      ? dateLabel
                        ? `${at.unlockedLabel} ${dateLabel} · ${catLabel}`
                        : `${at.unlockedLabel} · ${catLabel}`
                      : `${at.inProgressLabel} · ${catLabel}`}
                  </span>
                  <span className="text-[#5C5B56] dark:text-[#A1A1AA] shrink-0">
                    {item.current} / {item.target} ({item.percent}%)
                  </span>
                </div>
              </div>
            </Panel>
          );
        })}
      </div>
    </div>
  );
};
