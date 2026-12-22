import React, { useCallback, useEffect, useState } from 'react';
import { Check, Copy, Flag, Flame, Link2, RefreshCw, Sparkles, Swords, Trophy, UserPlus, X } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.tsx';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import { apiRequest } from '../../lib/api.ts';
import { HOME_TABS_COPY } from '../../lib/dashboard/homeTabs.ts';
import { ECONOMIC_UPGRADE_COPY } from '../../lib/economic/upgradesCopy.ts';
import { buildFriendInviteUrl } from '../../lib/retention/referrals.ts';
import type { WorkspacePatch } from '../../types/domain.ts';
import { openReportModal } from '../legal/ReportContentModal.tsx';
import { EmailVerificationNotice } from '../auth/EmailVerificationNotice.tsx';
import { Panel } from '../ui/Primitives.tsx';

export const FriendsLeaderboardCard: React.FC = () => {
  const { data, firebaseUser, applyWorkspacePatch } = useAuth();
  const { language, t } = useAppPreferences();
  const f = t.core.retention.friends;
  const duel = (HOME_TABS_COPY[language] || HOME_TABS_COPY.en).duel;
  const sx = ECONOMIC_UPGRADE_COPY[language].socialExtra;
  const emailVerified = !firebaseUser || firebaseUser.emailVerified;

  const [friendInput, setFriendInput] = useState('');
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedInvite, setCopiedInvite] = useState(false);
  const [hypedUserId, setHypedUserId] = useState<number | null>(null);
  const [duelUserId, setDuelUserId] = useState<number | null>(null);
  const [nudgeCount, setNudgeCount] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [challengeMode, setChallengeMode] = useState<'streak' | 'focus' | 'workout'>('streak');
  const [cheeredNudgeId, setCheeredNudgeId] = useState<number | null>(null);

  const refreshLeaderboard = useCallback(async () => {
    setRefreshing(true);
    try {
      const patch = await apiRequest<WorkspacePatch>('/api/social/refresh');
      applyWorkspacePatch(patch);
    } catch {
      // ignore transient network errors during background poll
    } finally {
      setRefreshing(false);
    }
  }, [applyWorkspacePatch]);

  useEffect(() => {
    const id = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void refreshLeaderboard();
      }
    }, 30_000);
    return () => window.clearInterval(id);
  }, [refreshLeaderboard]);

  if (!data) return null;

  const incomingNudges = data.incomingNudges || [];

  const username = data.profile.username || '';
  const inviteUrl = username ? buildFriendInviteUrl(username) : '';
  const entries = data.friendsLeaderboard || [];
  const youEntry = entries.find((entry) => entry.isCurrentUser);
  const topRival = entries.find((entry) => !entry.isCurrentUser);

  const handleCopyInvite = async () => {
    if (!inviteUrl) return;
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopiedInvite(true);
      setTimeout(() => setCopiedInvite(false), 2000);
    } catch {
      // ignore clipboard restrictions
    }
  };

  const handleAddFriend = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = friendInput.trim();
    if (!cleaned) return;
    setAdding(true);
    setError(null);
    try {
      const updated = await apiRequest<WorkspacePatch>('/api/social/friends', {
        method: 'POST',
        body: JSON.stringify({ usernameOrInvite: cleaned }),
      });
      applyWorkspacePatch(updated);
      setFriendInput('');
    } catch (err: any) {
      setError(err?.message || f.addError);
    } finally {
      setAdding(false);
    }
  };

  const handleHypeFriend = async (toUserId: number) => {
    const pool = f.hypeMessages;
    const message = pool[nudgeCount % pool.length] ?? pool[0];
    setNudgeCount((c) => c + 1);
    setHypedUserId(toUserId);
    try {
      await apiRequest('/api/social/nudge', {
        method: 'POST',
        body: JSON.stringify({ toUserId, message }),
      });
      setTimeout(() => {
        setHypedUserId((cur) => (cur === toUserId ? null : cur));
      }, 2200);
    } catch {
      setHypedUserId(null);
    }
  };

  const handleDuelFriend = async (toUserId: number) => {
    setDuelUserId(toUserId);
    const modeLabel =
      challengeMode === 'focus'
        ? sx.modeFocus
        : challengeMode === 'workout'
          ? sx.modeWorkout
          : sx.modeStreak;
    try {
      await apiRequest('/api/social/nudge', {
        method: 'POST',
        body: JSON.stringify({
          toUserId,
          message: `${duel.prefixTag} [${modeLabel}] ${duel.incomingLabel}!`,
        }),
      });
      setTimeout(() => {
        setDuelUserId((cur) => (cur === toUserId ? null : cur));
      }, 3000);
    } catch {
      setDuelUserId(null);
    }
  };

  const handleDismissNudges = async () => {
    try {
      await apiRequest('/api/social/nudges/ack', { method: 'POST' });
      applyWorkspacePatch({ incomingNudges: [] });
    } catch {
      // ignore
    }
  };

  const handleCheerBack = async (nudgeId: number, fromUserId: number) => {
    setCheeredNudgeId(nudgeId);
    try {
      await apiRequest('/api/social/nudge', {
        method: 'POST',
        body: JSON.stringify({
          toUserId: fromUserId,
          message: f.hypeMessages[0] || 'Keep going!',
        }),
      });
    } catch {
      setCheeredNudgeId(null);
    }
  };

  const handleRemoveFriend = async (friendUserId: number) => {
    try {
      const updated = await apiRequest<WorkspacePatch>(`/api/social/friends/${friendUserId}`, {
        method: 'DELETE',
      });
      applyWorkspacePatch(updated);
    } catch {
      // ignore
    }
  };

  return (
    <Panel className="p-5 space-y-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-1.5">
            <Trophy className="w-4 h-4 text-teal-deep dark:text-teal-muted" />
            <h2 className="font-display text-base font-semibold text-[#161615] dark:text-ivory">
              {f.title}
            </h2>
          </div>
          {username && (
            <p className="text-xs text-[#6F6F6A] dark:text-gray-soft mt-0.5">
              {f.yourHandle}{' '}
              <span className="font-mono font-medium text-[#161615] dark:text-ivory">@{username}</span>
            </p>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => void refreshLeaderboard()}
            disabled={refreshing}
            aria-label={sx.liveRefreshAria}
            title={sx.liveRefreshAria}
            className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg border border-[var(--pe-border)] text-[var(--pe-text-muted)] hover:text-[var(--pe-text)] hover:bg-[var(--pe-inset)] transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          </button>
          {inviteUrl && (
            <button
              type="button"
              onClick={handleCopyInvite}
              className="inline-flex items-center gap-1.5 min-h-[36px] px-2.5 py-1.5 rounded-lg border border-[#E4E2DC] bg-[#F8F7F4] text-[#161615] hover:bg-[#ECEAE4] dark:border-[#27272A] dark:bg-navy dark:text-ivory dark:hover:bg-[#202024] text-xs font-medium whitespace-nowrap shrink-0"
            >
              {copiedInvite ? (
                <>
                  <Check className="w-3.5 h-3.5 text-teal-deep dark:text-teal-muted" />
                  <span>{f.copied}</span>
                </>
              ) : (
                <>
                  <Link2 className="w-3.5 h-3.5" />
                  <span>{f.invite}</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      <EmailVerificationNotice />

      {incomingNudges.length > 0 && (
        <div className="p-3.5 rounded-xl bg-[var(--pe-inset)] border border-teal-deep/30 dark:border-teal-muted/30 space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-[var(--pe-text)]">{sx.inboxTitle}</span>
            <button
              type="button"
              onClick={() => void handleDismissNudges()}
              className="text-[11px] font-medium text-[var(--pe-text-muted)] hover:text-[var(--pe-text)]"
            >
              {sx.dismissAll}
            </button>
          </div>
          <div className="divide-y divide-[var(--pe-border)]">
            {incomingNudges.slice(0, 3).map((n) => (
              <div key={n.id} className="py-2 flex items-center justify-between gap-2 text-xs">
                <div className="min-w-0">
                  <span className="font-semibold text-[var(--pe-text)]">{n.fromName}: </span>
                  <span className="text-[var(--pe-text-muted)]">{n.message}</span>
                </div>
                <button
                  type="button"
                  disabled={!emailVerified || cheeredNudgeId === n.id}
                  onClick={() => void handleCheerBack(n.id, n.fromUserId)}
                  className="min-h-[30px] px-2.5 py-1 rounded-lg border border-[var(--pe-border)] bg-[var(--pe-surface)] text-[11px] font-semibold text-teal-deep dark:text-teal-muted whitespace-nowrap shrink-0 disabled:opacity-60"
                >
                  {cheeredNudgeId === n.id ? sx.cheered : sx.cheerBack}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add friend form */}
      <form onSubmit={handleAddFriend} className="flex gap-2">
        <input
          type="text"
          value={friendInput}
          disabled={!emailVerified}
          onChange={(e) => setFriendInput(e.target.value)}
          placeholder={f.inputPlaceholder}
          className="flex-1 min-w-0 min-h-[44px] sm:min-h-[42px] px-3 py-2 text-xs sm:text-sm border rounded-lg disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={!emailVerified || adding || !friendInput.trim()}
          className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[42px] px-3.5 py-2 rounded-lg bg-[#161615] text-white hover:bg-[#2E2E2B] dark:bg-ivory dark:text-navy dark:hover:bg-[#E4E4E7] text-xs font-semibold whitespace-nowrap shrink-0 disabled:opacity-50"
        >
          <UserPlus className="w-3.5 h-3.5" />
          <span>{adding ? '...' : f.add}</span>
        </button>
      </form>

      {error && (
        <div className="text-xs text-[#B45309] dark:text-[#FBBF24]">{error}</div>
      )}

      {youEntry && topRival && (
        <div className="p-3.5 rounded-xl bg-[var(--pe-inset)] border border-[var(--pe-border)] space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-[#161615] dark:text-ivory inline-flex items-center gap-1.5">
              <Swords className="w-3.5 h-3.5 text-teal-deep dark:text-teal-muted shrink-0" />
              <span>{duel.headToHeadTitle}</span>
            </span>
            <div className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-[var(--pe-surface)] border border-[var(--pe-border)]">
              {(
                [
                  { id: 'streak', label: sx.modeStreak },
                  { id: 'focus', label: sx.modeFocus },
                  { id: 'workout', label: sx.modeWorkout },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setChallengeMode(m.id)}
                  className={`px-2 py-1 rounded-md text-[10px] font-medium transition-colors whitespace-nowrap ${
                    challengeMode === m.id
                      ? 'bg-[var(--pe-text)] text-[var(--pe-surface)]'
                      : 'text-[var(--pe-text-muted)] hover:text-[var(--pe-text)]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-1">
                <span className="font-semibold text-teal-deep dark:text-teal-muted truncate">
                  {duel.youLabel}
                </span>
                <span className="font-mono font-bold text-[#161615] dark:text-ivory tabular-nums">
                  {youEntry.currentStreak}d
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-[#E4E2DC] dark:bg-[#27272A] overflow-hidden">
                <div
                  className="h-full rounded-full bg-teal-deep dark:bg-teal-muted transition-all"
                  style={{ width: `${Math.min(100, Math.round((youEntry.currentStreak / 7) * 100))}%` }}
                />
              </div>
            </div>
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-1">
                <span className="font-semibold text-[#161615] dark:text-ivory truncate">
                  {topRival.displayName}
                </span>
                <span className="font-mono font-bold text-[#161615] dark:text-ivory tabular-nums">
                  {topRival.currentStreak}d
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-[#E4E2DC] dark:bg-[#27272A] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#D97706] dark:bg-[#FBBF24] transition-all"
                  style={{ width: `${Math.min(100, Math.round((topRival.currentStreak / 7) * 100))}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Ranked Leaderboard */}
      <div className="divide-y divide-[#E4E2DC] dark:divide-[#27272A]">
        {entries.map((entry, idx) => (
          <div
            key={entry.userId}
            className={`py-2.5 flex items-center justify-between gap-2 ${
              entry.isCurrentUser ? 'font-medium' : ''
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-5 text-xs font-mono text-[#6F6F6A] dark:text-gray-soft tabular-nums shrink-0">
                #{idx + 1}
              </span>
              <div className="min-w-0">
                <div className="text-xs sm:text-sm text-[#161615] dark:text-ivory truncate">
                  {entry.displayName}{' '}
                  {entry.isCurrentUser && (
                    <span className="text-[11px] font-normal text-teal-deep dark:text-teal-muted">
                      ({f.you})
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-[#6F6F6A] dark:text-gray-soft font-mono truncate tabular-nums">
                  @{entry.username} · {f.best} {entry.longestStreak}d
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <div className="inline-flex items-center gap-1 text-xs font-mono font-semibold text-[#161615] dark:text-ivory tabular-nums">
                <Flame className="w-3.5 h-3.5 text-amber-500" />
                <span>{entry.currentStreak}d</span>
              </div>

              {!entry.isCurrentUser && (
                <>
                  <button
                    type="button"
                    disabled={!emailVerified}
                    onClick={() => handleHypeFriend(entry.userId)}
                    className={`inline-flex items-center gap-1 min-h-[44px] sm:min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap disabled:opacity-50 ${
                      hypedUserId === entry.userId
                        ? 'bg-teal-deep text-white dark:bg-teal-muted dark:text-navy'
                        : 'border border-[#E4E2DC] bg-[#F8F7F4] text-[#161615] hover:bg-[#ECEAE4] dark:border-[#27272A] dark:bg-navy dark:text-ivory dark:hover:bg-[#202024]'
                    }`}
                  >
                    {hypedUserId === entry.userId ? (
                      <>
                        <Check className="w-3 h-3" />
                        <span>{f.hyped}</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3 h-3 text-teal-deep dark:text-teal-muted" />
                        <span>{f.hype}</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    disabled={!emailVerified}
                    onClick={() => void handleDuelFriend(entry.userId)}
                    className={`inline-flex items-center gap-1 min-h-[44px] sm:min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap disabled:opacity-50 ${
                      duelUserId === entry.userId
                        ? 'bg-[#161615] text-white dark:bg-ivory dark:text-navy'
                        : 'border border-[#E4E2DC] bg-[#F8F7F4] text-[#161615] hover:bg-[#ECEAE4] dark:border-[#27272A] dark:bg-navy dark:text-ivory dark:hover:bg-[#202024]'
                    }`}
                  >
                    {duelUserId === entry.userId ? (
                      <>
                        <Check className="w-3 h-3" />
                        <span>{duel.duelSent}</span>
                      </>
                    ) : (
                      <>
                        <Swords className="w-3 h-3 text-[#D97706] dark:text-[#FBBF24]" />
                        <span>{duel.challengeBtn}</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    aria-label={f.reportAria}
                    title={f.reportAria}
                    onClick={() =>
                      openReportModal({
                        defaultCategory: 'ugc_abuse',
                        targetContext: `${f.reportContextPrefix} @${entry.username}`,
                      })
                    }
                    className="min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0 inline-flex items-center justify-center p-2 sm:p-1.5 rounded-lg text-gray-soft hover:text-[#B91C1C] dark:hover:text-[#FCA5A5] transition-colors"
                  >
                    <Flag className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label={f.removeAria}
                    onClick={() => handleRemoveFriend(entry.userId)}
                    className="min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0 inline-flex items-center justify-center p-2 sm:p-1.5 rounded-lg text-gray-soft hover:text-[#161615] dark:hover:text-ivory transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>

      {entries.length <= 1 && (
        <div className="pt-2 border-t border-[#E4E2DC] dark:border-[#27272A] flex items-center justify-between gap-2 text-xs text-[#6F6F6A] dark:text-gray-soft">
          <span>{f.emptyHint}</span>
          {inviteUrl && (
            <button
              type="button"
              onClick={handleCopyInvite}
              className="inline-flex items-center gap-1 min-h-[44px] sm:min-h-0 px-2 sm:px-0 text-xs font-medium text-teal-deep dark:text-teal-muted hover:underline shrink-0 whitespace-nowrap"
            >
              <Copy className="w-3 h-3" />
              <span>{f.copyLink}</span>
            </button>
          )}
        </div>
      )}
    </Panel>
  );
};
