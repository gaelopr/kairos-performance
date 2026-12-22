import React, { useEffect, useMemo, useState } from 'react';
import { Award, Crown, Dumbbell, Medal, RefreshCw, Shield } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.tsx';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import { apiRequest } from '../../lib/api.ts';
import {
  computeMuscleGroupRanks,
  computeUserWorkoutXpSummary,
  getRankLabel,
  getRankTierColor,
  type LeaderboardEntry,
  RANK_TIERS,
} from '../../lib/workout/ranking.ts';
import { Panel, ProgressBar, SectionTitle } from '../ui/Primitives.tsx';

type RankingRange = 'week' | 'month' | '30d' | 'all';

export const WorkoutRankingView: React.FC = () => {
  const { data } = useAuth();
  const { language, t } = useAppPreferences();
  const wt = t.physical.workoutSuite;

  const [range, setRange] = useState<RankingRange>('month');
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const weightUnit = data?.preferences.weightUnit || 'kg';

  const latestBodyWeightKg = useMemo(() => {
    const sorted = [...(data?.bodyMeasurements ?? [])].sort((a, b) =>
      b.measuredOn.localeCompare(a.measuredOn)
    );
    return sorted[0]?.weightKg ?? null;
  }, [data?.bodyMeasurements]);

  const personalSummary = useMemo(
    () => computeUserWorkoutXpSummary(data?.workouts ?? []),
    [data?.workouts]
  );

  const muscleRanks = useMemo(
    () => computeMuscleGroupRanks(data?.workouts ?? [], latestBodyWeightKg),
    [data?.workouts, latestBodyWeightKg]
  );

  const fetchRanking = async (targetRange: RankingRange) => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest<{ range: string; leaderboard: LeaderboardEntry[] }>(
        `/api/physical/ranking?range=${targetRange}`
      );
      setLeaderboard(res.leaderboard ?? []);
    } catch (err: any) {
      setError(err?.message || 'Unable to load ranking standings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRanking(range);
  }, [range, data?.workouts?.length]);

  const tierHex = getRankTierColor(personalSummary.current.tier);

  return (
    <div className="space-y-6">
      {/* Personal Rank Tier Banner */}
      <Panel className="p-5 sm:p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 border"
              style={{
                backgroundColor: `${tierHex}18`,
                borderColor: `${tierHex}55`,
                color: tierHex,
              }}
            >
              <Crown className="w-7 h-7" />
            </div>
            <div className="space-y-1 min-w-0">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6B6A64] dark:text-[#8E8E98]">
                {wt.yourRank}
              </div>
              <div className="flex flex-wrap items-baseline gap-2.5">
                <h3
                  className="font-display text-2xl font-bold tracking-tight"
                  style={{ color: tierHex }}
                >
                  {getRankLabel(personalSummary.current.tier, language)}
                </h3>
                <span className="font-mono text-sm font-bold text-[#161615] dark:text-[#F4F4F5] tabular-nums">
                  {personalSummary.xp.toLocaleString()} {wt.xpLabel}
                </span>
              </div>
              <p className="text-xs text-[#6B6A64] dark:text-[#8E8E98]">
                {wt.rankingSubtitle}
              </p>
            </div>
          </div>

          {/* Summary KPI Strip */}
          <div className="grid grid-cols-4 gap-2 sm:gap-3 shrink-0">
            <div className="px-3 py-2 rounded-xl bg-[#F2F0EB] dark:bg-[#141417] border border-[#E4E2DC] dark:border-[#27272A] text-center">
              <div className="text-[10px] text-[#6B6A64] dark:text-[#8E8E98]">{wt.sessionsCol}</div>
              <div className="font-mono text-sm font-bold text-[#161615] dark:text-[#F4F4F5] tabular-nums mt-0.5">
                {personalSummary.workoutsCount}
              </div>
            </div>
            <div className="px-3 py-2 rounded-xl bg-[#F2F0EB] dark:bg-[#141417] border border-[#E4E2DC] dark:border-[#27272A] text-center">
              <div className="text-[10px] text-[#6B6A64] dark:text-[#8E8E98]">{wt.completedSets}</div>
              <div className="font-mono text-sm font-bold text-[#161615] dark:text-[#F4F4F5] tabular-nums mt-0.5">
                {personalSummary.workingSetsCount}
              </div>
            </div>
            <div className="px-3 py-2 rounded-xl bg-[#F2F0EB] dark:bg-[#141417] border border-[#E4E2DC] dark:border-[#27272A] text-center">
              <div className="text-[10px] text-[#6B6A64] dark:text-[#8E8E98]">{wt.volumeCol}</div>
              <div className="font-mono text-sm font-bold text-[#0D7A5F] dark:text-[#2CC295] tabular-nums mt-0.5">
                {personalSummary.totalVolume.toLocaleString()}
              </div>
            </div>
            <div className="px-3 py-2 rounded-xl bg-[#F2F0EB] dark:bg-[#141417] border border-[#E4E2DC] dark:border-[#27272A] text-center">
              <div className="text-[10px] text-[#6B6A64] dark:text-[#8E8E98]">{wt.prsCol}</div>
              <div className="font-mono text-sm font-bold text-[#B45309] dark:text-[#FBBF24] tabular-nums mt-0.5">
                {personalSummary.prsCount}
              </div>
            </div>
          </div>
        </div>

        {/* XP Tier Progress Bar & Tier Ladder */}
        <div className="space-y-2 pt-2 border-t border-[#E4E2DC] dark:border-[#27272A]">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-[#161615] dark:text-[#F4F4F5]">
              {getRankLabel(personalSummary.current.tier, language)}
              {personalSummary.next
                ? ` → ${getRankLabel(personalSummary.next.tier, language)}`
                : ''}
            </span>
            <span className="font-mono text-[#6B6A64] dark:text-[#8E8E98] tabular-nums">
              {personalSummary.next
                ? `${personalSummary.xpToNext.toLocaleString()} ${wt.xpLabel} ${wt.xpToNext}`
                : wt.maxRankReached}
            </span>
          </div>
          <ProgressBar percent={personalSummary.progressPct} colorHex={tierHex} />
          <div className="flex items-center justify-between gap-1 pt-1 overflow-x-auto scrollbar-hide text-[11px] font-mono">
            {RANK_TIERS.map((tierDef) => {
              const reached = personalSummary.xp >= tierDef.minXp;
              const isCurrent = personalSummary.current.tier === tierDef.tier;
              return (
                <div
                  key={tierDef.tier}
                  className={`flex items-center gap-1 whitespace-nowrap shrink-0 px-2 py-1 rounded-lg ${
                    isCurrent
                      ? 'bg-[#F2F0EB] dark:bg-[#202024] font-bold text-[#161615] dark:text-[#F4F4F5]'
                      : reached
                        ? 'text-[#5C5B56] dark:text-[#A1A1AA]'
                        : 'text-[#6B6A64] dark:text-[#71717A]'
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: tierDef.accentHex }}
                    aria-hidden="true"
                  />
                  <span>{tierDef.labels[language] || tierDef.labels.en}</span>
                </div>
              );
            })}
          </div>
        </div>
      </Panel>

      {/* Live Community Leaderboard */}
      <Panel className="p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <SectionTitle title={wt.leaderboardTitle} subtitle={wt.leaderboardSubtitle} />

          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex items-center gap-1 p-1 bg-[#F2F0EB] dark:bg-[#141417] border border-[#E4E2DC] dark:border-[#27272A] rounded-xl">
              {(
                [
                  { id: 'week', label: wt.rangeWeek },
                  { id: 'month', label: wt.rangeMonth },
                  { id: '30d', label: wt.range30d },
                  { id: 'all', label: wt.rangeAll },
                ] as Array<{ id: RankingRange; label: string }>
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setRange(opt.id)}
                  className={`min-h-[44px] sm:min-h-[34px] px-3 sm:px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    range === opt.id
                      ? 'bg-[#0D7A5F] text-white dark:bg-[#2CC295] dark:text-[#111113]'
                      : 'text-[#6B6A64] hover:text-[#161615] dark:text-[#8E8E98] dark:hover:text-[#F4F4F5]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => fetchRanking(range)}
              disabled={loading}
              aria-label="Refresh leaderboard"
              className="min-h-[44px] min-w-[44px] sm:min-h-[40px] sm:min-w-[40px] flex items-center justify-center rounded-xl border border-[#E4E2DC] dark:border-[#27272A] bg-white dark:bg-[#202024] text-[#6B6A64] dark:text-[#A1A1AA] hover:text-[#161615] dark:hover:text-[#F4F4F5] disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl border border-[#B45309]/45 bg-amber-50 text-xs text-[#92400E] dark:border-[#FBBF24]/50 dark:bg-[#261F13] dark:text-[#FBBF24]">
            {error}
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E4E2DC] dark:border-[#27272A] text-[11px] font-semibold uppercase tracking-wider text-[#6B6A64] dark:text-[#8E8E98]">
                <th className="py-2.5 pr-3 w-12">#</th>
                <th className="py-2.5 px-2">{wt.athleteCol}</th>
                <th className="py-2.5 px-2">{wt.tierCol}</th>
                <th className="py-2.5 px-2 text-right">{wt.sessionsCol}</th>
                <th className="py-2.5 px-2 text-right">{wt.volumeCol}</th>
                <th className="py-2.5 px-2 text-right">{wt.prsCol}</th>
                <th className="py-2.5 pl-2 text-right">{wt.scoreCol}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E2DC] dark:divide-[#27272A] text-sm">
              {loading && leaderboard.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-xs text-[#6B6A64] dark:text-[#8E8E98]">
                    ...
                  </td>
                </tr>
              ) : leaderboard.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-xs text-[#6B6A64] dark:text-[#8E8E98]">
                    {wt.noWorkoutsYet}
                  </td>
                </tr>
              ) : (
                leaderboard.map((entry) => {
                  const rowColor = getRankTierColor(entry.rankTier);
                  return (
                    <tr
                      key={entry.userId}
                      className={
                        entry.isCurrentUser
                          ? 'bg-emerald-50/70 dark:bg-[#142923]'
                          : 'hover:bg-[#F2F0EB]/60 dark:hover:bg-[#202024]/50'
                      }
                    >
                      <td className="py-3 pr-3 font-mono font-bold tabular-nums">
                        {entry.rank <= 3 ? (
                          <span
                            className="inline-flex items-center gap-1"
                            style={{
                              color:
                                entry.rank === 1
                                  ? '#D97706'
                                  : entry.rank === 2
                                    ? '#6B6A64'
                                    : '#B45309',
                            }}
                          >
                            <Medal className="w-4 h-4" />
                            <span>{entry.rank}</span>
                          </span>
                        ) : (
                          <span className="text-[#6B6A64] dark:text-[#8E8E98]">{entry.rank}</span>
                        )}
                      </td>
                      <td className="py-3 px-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="font-semibold text-[#161615] dark:text-[#F4F4F5] truncate">
                            {entry.displayLabel}
                          </span>
                          {entry.isCurrentUser && (
                            <span className="px-1.5 py-0.5 rounded bg-[#0D7A5F] text-white dark:bg-[#2CC295] dark:text-[#111113] text-[10px] font-bold shrink-0">
                              {wt.youTag}
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] font-mono text-[#6B6A64] dark:text-[#8E8E98] tabular-nums">
                          {entry.activeDays} {wt.streakDays} · {entry.workingSetsCount} {wt.setsLabel}
                        </div>
                      </td>
                      <td className="py-3 px-2 whitespace-nowrap">
                        <span
                          className="inline-flex items-center gap-1.5 text-xs font-bold"
                          style={{ color: rowColor }}
                        >
                          <Shield className="w-3.5 h-3.5" />
                          <span>{getRankLabel(entry.rankTier, language)}</span>
                        </span>
                      </td>
                      <td className="py-3 px-2 text-right font-mono text-[#161615] dark:text-[#F4F4F5] tabular-nums">
                        {entry.workoutsCount}
                      </td>
                      <td className="py-3 px-2 text-right font-mono text-[#5C5B56] dark:text-[#A1A1AA] tabular-nums whitespace-nowrap">
                        {entry.totalVolume.toLocaleString()} {weightUnit}
                      </td>
                      <td className="py-3 px-2 text-right font-mono text-[#B45309] dark:text-[#FBBF24] tabular-nums">
                        {entry.prsCount}
                      </td>
                      <td className="py-3 pl-2 text-right font-mono font-bold text-[#0D7A5F] dark:text-[#2CC295] tabular-nums whitespace-nowrap">
                        {entry.trainingScore.toLocaleString()} {wt.xpLabel}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <p className="text-[11px] text-[#6B6A64] dark:text-[#8E8E98] pt-2 border-t border-[#E4E2DC] dark:border-[#27272A]">
          {wt.rankingFormulaNote}
        </p>
      </Panel>

      {/* Muscle Group Mastery Ranks */}
      <Panel className="p-5 sm:p-6 space-y-4">
        <SectionTitle title={wt.muscleRanksTitle} subtitle={wt.muscleRanksSubtitle} />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {muscleRanks.map((mr) => {
            const color = getRankTierColor(mr.tier);
            return (
              <div
                key={mr.muscleGroup}
                className="p-4 rounded-2xl bg-[#F2F0EB] dark:bg-[#141417] border border-[#E4E2DC] dark:border-[#27272A] space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <Dumbbell className="w-3.5 h-3.5 text-[#0D7A5F] dark:text-[#2CC295]" />
                      <h4 className="font-display text-sm font-bold text-[#161615] dark:text-[#F4F4F5]">
                        {mr.muscleGroup}
                      </h4>
                    </div>
                    <div className="text-[11px] text-[#6B6A64] dark:text-[#8E8E98] mt-0.5 truncate max-w-[180px]">
                      {mr.bestExercise || '—'}
                    </div>
                  </div>
                  <span
                    className="inline-flex items-center gap-1 text-xs font-bold shrink-0"
                    style={{ color }}
                  >
                    <Award className="w-3.5 h-3.5" />
                    {getRankLabel(mr.tier, language)}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2 rounded-lg bg-white dark:bg-[#18181B] border border-[#E4E2DC] dark:border-[#27272A]">
                    <div className="text-[10px] text-[#6B6A64] dark:text-[#8E8E98]">{wt.best1rm}</div>
                    <div className="font-mono font-bold text-[#161615] dark:text-[#F4F4F5] tabular-nums">
                      {mr.bestEst1RM > 0 ? `${mr.bestEst1RM} ${weightUnit}` : '—'}
                    </div>
                  </div>
                  <div className="p-2 rounded-lg bg-white dark:bg-[#18181B] border border-[#E4E2DC] dark:border-[#27272A]">
                    <div className="text-[10px] text-[#6B6A64] dark:text-[#8E8E98]">{wt.completedSets}</div>
                    <div className="font-mono font-bold text-[#0D7A5F] dark:text-[#2CC295] tabular-nums">
                      {mr.workingSets} {wt.setsLabel}
                    </div>
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] font-mono text-[#6B6A64] dark:text-[#8E8E98] tabular-nums">
                    <span>{mr.nextTier ? `→ ${getRankLabel(mr.nextTier, language)}` : wt.maxRankReached}</span>
                    <span>{mr.progressPct}%</span>
                  </div>
                  <ProgressBar percent={mr.progressPct} colorHex={color} />
                </div>
              </div>
            );
          })}
        </div>
      </Panel>
    </div>
  );
};
