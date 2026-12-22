import React, { useMemo, useState } from 'react';
import { Check, CheckSquare, Plus, Square, Trash2, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext.tsx';
import { useAppPreferences } from '../contexts/AppPreferencesContext.tsx';
import { useBilling } from '../contexts/BillingContext.tsx';
import { useConfetti } from '../contexts/ConfettiContext.tsx';
import { ApiError, apiRequest } from '../lib/api.ts';
import { addMonthsIso } from '../lib/utils/day.ts';
import { formatDisplayDate, todayIso } from '../lib/utils/format.ts';
import { EmptyBlock, MetricRing, Panel, ProgressBar, SectionTitle } from '../components/ui/Primitives.tsx';
import { GoalsProgressRing } from '../components/goals/GoalsProgressRing.tsx';
import { normalizePillarScoringSettings } from '../lib/calculations/pillarScoring.ts';
import { ECONOMIC_UPGRADE_COPY } from '../lib/economic/upgradesCopy.ts';
import type {
  GoalItem,
  GoalPillar,
  MilestoneItem,
  PillarScoringSettings,
  WorkspacePatch,
} from '../types/domain.ts';

const PILLAR_SCORING_STORAGE_KEY = 'kairos_pillar_scoring';

export const GoalsPage: React.FC = () => {
  const { data, setData, applyWorkspacePatch } = useAuth();
  const { language, timezone, t } = useAppPreferences();
  const { openPaywall } = useBilling();
  const { celebrate } = useConfetti();
  const gp = t.mentalGoalsReviews.goalsPage;
  const gx = ECONOMIC_UPGRADE_COPY[language].goalsExtra;
  const [proPromptError, setProPromptError] = useState(false);
  const [pillarFilter, setPillarFilter] = useState<'all' | GoalPillar>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'completed'>('all');

  const formatPillar = (p: string) => {
    if (p === 'economic') return t.nav.economic;
    if (p === 'physical') return t.nav.physical;
    if (p === 'mental') return t.nav.mental;
    return gp.integratedPillar;
  };

  const formatStatus = (s: string) => {
    if (s === 'completed') return gp.statusCompleted;
    if (s === 'paused') return gp.statusPaused;
    return gp.statusActive;
  };

  const [showCreate, setShowCreate] = useState(false);
  const [pillar, setPillar] = useState<GoalPillar>('economic');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [targetValue, setTargetValue] = useState('10000');
  const [currentValue, setCurrentValue] = useState('0');
  const [unit, setUnit] = useState('USD');
  const [targetDate, setTargetDate] = useState(() => addMonthsIso(todayIso(timezone), 6));
  const [priority, setPriority] = useState<'high' | 'medium' | 'low'>('high');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [milestoneDraft, setMilestoneDraft] = useState<Record<number, string>>({});

  const todayStr = todayIso(timezone);
  const daysUntil = (isoDate: string): number => {
    const t0 = Date.parse(`${todayStr}T00:00:00Z`);
    const t1 = Date.parse(`${isoDate}T00:00:00Z`);
    if (!Number.isFinite(t0) || !Number.isFinite(t1)) return 0;
    return Math.round((t1 - t0) / 86_400_000);
  };

  const pillarColorVar = (p: string) => {
    if (p === 'economic') return 'var(--pe-accent-teal)';
    if (p === 'physical') return 'var(--pe-accent-blue)';
    if (p === 'mental') return 'var(--pe-accent-amber)';
    return 'var(--pe-text)';
  };

  const filteredGoals = useMemo(() => {
    if (!data) return [];
    return data.goals.filter((g) => {
      if (pillarFilter !== 'all' && g.pillar !== pillarFilter) return false;
      if (statusFilter === 'active' && g.status === 'completed') return false;
      if (statusFilter === 'completed' && g.status !== 'completed') return false;
      return true;
    });
  }, [data, pillarFilter, statusFilter]);

  const timelineEvents = useMemo(() => {
    if (!data) return [];
    const items: Array<{ date: string; kind: string; pillar: string; title: string; pct: number }> = [];

    for (const g of data.goals) {
      if (pillarFilter !== 'all' && g.pillar !== pillarFilter) continue;
      if (statusFilter === 'active' && g.status === 'completed') continue;
      if (statusFilter === 'completed' && g.status !== 'completed') continue;
      const pct = g.targetValue > 0 ? Math.min(100, Math.round((g.currentValue / g.targetValue) * 100)) : 0;
      items.push({
        date: g.targetDate,
        kind: gp.goalWord,
        pillar: g.pillar,
        title: `${g.title} (${g.currentValue}/${g.targetValue} ${g.unit})`,
        pct,
      });
    }
    for (const sg of data.savingsGoals) {
      if (pillarFilter !== 'all' && pillarFilter !== 'economic') continue;
      if (statusFilter === 'completed' && sg.currentAmountCents < sg.targetAmountCents) continue;
      if (statusFilter === 'active' && sg.currentAmountCents >= sg.targetAmountCents) continue;
      const pct =
        sg.targetAmountCents > 0
          ? Math.min(100, Math.round((sg.currentAmountCents / sg.targetAmountCents) * 100))
          : 0;
      items.push({
        date: sg.targetDate,
        kind: gp.savingsWord,
        pillar: 'economic',
        title: sg.name,
        pct,
      });
    }
    for (const task of data.tasks.filter((x) => !x.completed && x.dueDate)) {
      if (pillarFilter !== 'all' && task.pillar !== pillarFilter) continue;
      if (statusFilter === 'completed') continue;
      items.push({
        date: task.dueDate!,
        kind: gp.taskWord,
        pillar: task.pillar,
        title: task.title,
        pct: task.completed ? 100 : 0,
      });
    }

    return items.sort((a, b) => a.date.localeCompare(b.date));
  }, [data, gp.goalWord, gp.savingsWord, gp.taskWord, pillarFilter, statusFilter]);

  if (!data) return null;

  const isDrawerOpen = showCreate || data.goals.length === 0;

  const handleCreateGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setErrorMsg(null);
    try {
      const created = await apiRequest<GoalItem>('/api/goals', {
        method: 'POST',
        body: JSON.stringify({
          pillar,
          title: title.trim(),
          description: description.trim(),
          startingValue: Number(currentValue) || 0,
          currentValue: Number(currentValue) || 0,
          targetValue: Number(targetValue) || 100,
          unit: unit.trim() || gp.unitsFallback,
          targetDate,
          priority,
        }),
      });
      setData((prev) => (prev ? { ...prev, goals: [created, ...prev.goals] } : prev));
      setTitle('');
      setDescription('');
      setShowCreate(false);
      setProPromptError(false);
    } catch (err: any) {
      const isProRequired =
        (err instanceof ApiError && (err.code === 'PRO_REQUIRED' || err.status === 403)) ||
        err?.code === 'PRO_REQUIRED';
      setProPromptError(isProRequired);
      setErrorMsg(err?.message || gp.createError);
      if (isProRequired) {
        openPaywall('unlimited_goals');
      }
    }
  };

  const handleAddMilestone = async (goalId: number) => {
    const mTitle = milestoneDraft[goalId]?.trim();
    if (!mTitle) return;
    setErrorMsg(null);
    try {
      const created = await apiRequest<MilestoneItem>(`/api/goals/${goalId}/milestones`, {
        method: 'POST',
        body: JSON.stringify({ title: mTitle }),
      });
      setData((prev) => (prev ? { ...prev, milestones: [...prev.milestones, created] } : prev));
      setMilestoneDraft((p) => ({ ...p, [goalId]: '' }));
    } catch (err: any) {
      setErrorMsg(err?.message || gp.addMilestoneError);
    }
  };

  const toggleMilestone = async (m: MilestoneItem, event?: React.MouseEvent<HTMLButtonElement>) => {
    const rect = event?.currentTarget?.getBoundingClientRect();
    setErrorMsg(null);
    try {
      const updated = await apiRequest<MilestoneItem>(`/api/milestones/${m.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ completed: !m.completed }),
      });
      const nextMilestones = data.milestones.map((x) => (x.id === updated.id ? updated : x));
      setData((prev) => (prev ? { ...prev, milestones: nextMilestones } : prev));
      if (updated.completed) {
        const goalMilestones = nextMilestones.filter((x) => x.goalId === updated.goalId);
        const allMilestonesDone = goalMilestones.length > 0 && goalMilestones.every((x) => x.completed);
        celebrate({
          xp: 25,
          confetti: allMilestonesDone,
          sound: allMilestonesDone ? 'goal' : 'milestone',
          mood: allMilestonesDone ? 'crown' : 'happy',
          label: allMilestonesDone ? gp.allMilestonesCelebration : undefined,
          originX: rect ? rect.left + rect.width / 2 : undefined,
          originY: rect ? rect.top : undefined,
        });
      }
    } catch (err: any) {
      setErrorMsg(err?.message || gp.updateMilestoneError);
    }
  };

  const activePillarScoring = useMemo(() => {
    if (data.preferences?.pillarScoring) {
      return normalizePillarScoringSettings(data.preferences.pillarScoring);
    }
    try {
      const raw = window.localStorage.getItem(PILLAR_SCORING_STORAGE_KEY);
      if (raw) {
        return normalizePillarScoringSettings(JSON.parse(raw) as Partial<PillarScoringSettings>);
      }
    } catch {
      // ignore storage errors
    }
    return normalizePillarScoringSettings(undefined);
  }, [data.preferences?.pillarScoring]);

  const handleSavePillarScoring = async (next: PillarScoringSettings) => {
    const normalized = normalizePillarScoringSettings(next);
    try {
      window.localStorage.setItem(PILLAR_SCORING_STORAGE_KEY, JSON.stringify(normalized));
    } catch {
      // ignore storage errors
    }
    setData((prev) =>
      prev
        ? {
            ...prev,
            preferences: {
              ...prev.preferences,
              pillarScoring: normalized,
            },
          }
        : prev
    );
    const updated = await apiRequest<WorkspacePatch>('/api/settings', {
      method: 'PATCH',
      body: JSON.stringify({
        preferences: {
          pillarScoring: normalized,
        },
      }),
    });
    applyWorkspacePatch(updated);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#161615] dark:text-ivory">
            {gp.pageTitle}
          </h1>
          <p className="text-xs sm:text-sm text-[#5C5B56] dark:text-gray-soft">
            {gp.pageSubtitle}
          </p>
        </div>
        {data.goals.length > 0 && (
          <button
            type="button"
            onClick={() => setShowCreate((v) => !v)}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 min-h-[44px] sm:min-h-[38px] rounded-xl bg-[#161615] text-white hover:bg-[#2D2C2A] dark:bg-ivory dark:text-navy dark:hover:bg-[#E4E4E7] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            {showCreate ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
            {showCreate ? gp.closeBtn : gp.newGoalBtn}
          </button>
        )}
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-xl border border-[#B45309]/40 bg-amber-50 text-[#92400E] dark:border-amber-accent/50 dark:bg-[#261F13] text-xs dark:text-ivory flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <span>{errorMsg}</span>
          {proPromptError && (
            <button
              type="button"
              onClick={() => openPaywall('unlimited_goals')}
              className="min-h-[44px] sm:min-h-[36px] px-3.5 py-1.5 rounded-lg bg-[#161615] text-white dark:bg-ivory dark:text-navy text-xs font-semibold whitespace-nowrap self-start sm:self-auto"
            >
              {gp.upgradeProBtn}
            </button>
          )}
        </div>
      )}

      <GoalsProgressRing
        goals={data.goals}
        pillarScoring={activePillarScoring}
        onSavePillarScoring={handleSavePillarScoring}
      />

      {data.goals.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[var(--pe-inset)] border border-[var(--pe-border)] overflow-x-auto scrollbar-hide max-w-full">
            {(
              [
                { id: 'all', label: gx.filterAll },
                { id: 'economic', label: t.nav.economic },
                { id: 'physical', label: t.nav.physical },
                { id: 'mental', label: t.nav.mental },
                { id: 'integrated', label: gp.integratedPillar },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setPillarFilter(f.id)}
                className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  pillarFilter === f.id
                    ? 'bg-[var(--pe-text)] text-[var(--pe-surface)]'
                    : 'text-[var(--pe-text-muted)] hover:text-[var(--pe-text)]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[var(--pe-inset)] border border-[var(--pe-border)]">
            {(
              [
                { id: 'all', label: gx.filterAll },
                { id: 'active', label: gx.filterActive },
                { id: 'completed', label: gx.filterCompleted },
              ] as const
            ).map((sf) => (
              <button
                key={sf.id}
                type="button"
                onClick={() => setStatusFilter(sf.id)}
                className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  statusFilter === sf.id
                    ? 'bg-[var(--pe-surface)] text-[var(--pe-text)] shadow-xs'
                    : 'text-[var(--pe-text-muted)] hover:text-[var(--pe-text)]'
                }`}
              >
                {sf.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {isDrawerOpen && (
          <Panel className="lg:col-span-4 p-5 space-y-4 self-start">
            <h3 className="font-display text-base font-semibold text-[#161615] dark:text-ivory">
              {gp.createPanelTitle}
            </h3>
            <form onSubmit={handleCreateGoal} className="space-y-3">
              <select
                value={pillar}
                onChange={(e) => setPillar(e.target.value as GoalPillar)}
                className="w-full min-h-[44px] sm:min-h-[40px] px-3 py-2 text-sm border rounded-lg"
              >
                <option value="economic">{t.nav.economic}</option>
                <option value="physical">{t.nav.physical}</option>
                <option value="mental">{t.nav.mental}</option>
                <option value="integrated">{gp.integratedPillar}</option>
              </select>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={gp.goalTitlePh}
                className="w-full min-h-[44px] sm:min-h-[40px] px-3 py-2 text-sm border rounded-lg"
              />
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={gp.descriptionPh}
                className="w-full min-h-[44px] px-3 py-2 text-sm border rounded-lg"
              />
              <div className="grid grid-cols-3 gap-2">
                <label className="block">
                  <span className="text-[11px] text-[#5C5B56] dark:text-gray-soft">{gp.currentLabel}</span>
                  <input
                    type="number"
                    value={currentValue}
                    onChange={(e) => setCurrentValue(e.target.value)}
                    className="mt-1 w-full min-h-[44px] sm:min-h-[38px] px-2.5 py-1.5 text-sm border rounded-lg tabular-nums"
                  />
                </label>
                <label className="block">
                  <span className="text-[11px] text-[#5C5B56] dark:text-gray-soft">{gp.targetLabel}</span>
                  <input
                    type="number"
                    required
                    value={targetValue}
                    onChange={(e) => setTargetValue(e.target.value)}
                    className="mt-1 w-full min-h-[44px] sm:min-h-[38px] px-2.5 py-1.5 text-sm border rounded-lg tabular-nums"
                  />
                </label>
                <label className="block">
                  <span className="text-[11px] text-[#5C5B56] dark:text-gray-soft">{gp.unitLabel}</span>
                  <input
                    type="text"
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    className="mt-1 w-full min-h-[44px] sm:min-h-[38px] px-2.5 py-1.5 text-sm border rounded-lg"
                  />
                </label>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="date"
                  value={targetDate}
                  onChange={(e) => setTargetDate(e.target.value)}
                  className="min-h-[44px] sm:min-h-[40px] px-3 py-2 text-sm border rounded-lg tabular-nums"
                />
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as 'high' | 'medium' | 'low')}
                  className="min-h-[44px] sm:min-h-[40px] px-3 py-2 text-sm border rounded-lg"
                >
                  <option value="high">{gp.priorityHigh}</option>
                  <option value="medium">{gp.priorityMedium}</option>
                  <option value="low">{gp.priorityLow}</option>
                </select>
              </div>
              <button
                type="submit"
                className="w-full min-h-[48px] py-2.5 rounded-lg bg-[#161615] text-white hover:bg-[#2D2C2A] dark:bg-ivory dark:text-navy dark:hover:bg-[#E4E4E7] text-xs font-semibold"
              >
                {gp.saveGoalBtn}
              </button>
            </form>
          </Panel>
        )}

        <div className={`${isDrawerOpen ? 'lg:col-span-8' : 'lg:col-span-12'} space-y-4`}>
          {filteredGoals.length === 0 ? (
            <EmptyBlock title={gp.emptyTitle} description={gp.emptyDesc} />
          ) : (
            <div className={`grid grid-cols-1 ${!isDrawerOpen ? 'md:grid-cols-2' : ''} gap-4`}>
              {filteredGoals.map((g) => {
                const valuePct = g.targetValue > 0 ? Math.min(100, Math.round((g.currentValue / g.targetValue) * 100)) : 0;
                const goalMilestones = data.milestones.filter((m) => m.goalId === g.id);
                const doneMilestones = goalMilestones.filter((m) => m.completed).length;
                const pct =
                  goalMilestones.length > 0 && valuePct === 0
                    ? Math.round((doneMilestones / goalMilestones.length) * 100)
                    : valuePct;
                const dLeft = daysUntil(g.targetDate);
                const dueLabel =
                  g.status === 'completed'
                    ? gp.statusCompleted
                    : dLeft === 0
                      ? gx.dueToday
                      : dLeft > 0
                        ? `${dLeft}${gx.daysLeft}`
                        : `${Math.abs(dLeft)}${gx.overdue}`;
                return (
                  <Panel key={g.id} className="p-5 space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="relative flex items-center justify-center shrink-0">
                          <MetricRing
                            percent={pct}
                            size={44}
                            strokeWidth={4}
                            colorVar={pillarColorVar(g.pillar)}
                          />
                          <span className="absolute text-[10px] font-mono font-bold tabular-nums text-[var(--pe-text)]">
                            {pct}%
                          </span>
                        </div>
                        <div className="min-w-0">
                          <h4 className="font-display text-base font-semibold text-[var(--pe-text)] truncate">
                            {g.title}
                          </h4>
                          <div className="text-xs text-[var(--pe-text-muted)] mt-0.5 tabular-nums">
                            {formatPillar(g.pillar)} · {dueLabel}
                            {goalMilestones.length > 0
                              ? ` · ${doneMilestones}/${goalMilestones.length} ${gx.milestonesLabel}`
                              : ` · ${formatStatus(g.status)}`}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {g.status !== 'completed' && (
                          <button
                            type="button"
                            onClick={async (e) => {
                              const rect = e.currentTarget.getBoundingClientRect();
                              setErrorMsg(null);
                              try {
                                const updated = await apiRequest<GoalItem>(`/api/goals/${g.id}`, {
                                  method: 'PATCH',
                                  body: JSON.stringify({
                                    currentValue: Math.max(g.currentValue, g.targetValue),
                                    status: 'completed',
                                  }),
                                });
                                setData((prev) =>
                                  prev ? { ...prev, goals: prev.goals.map((x) => (x.id === updated.id ? updated : x)) } : prev
                                );
                                celebrate({
                                  xp: 100,
                                  confetti: true,
                                  confettiPalette: 'gold',
                                  sound: 'goal',
                                  mood: 'crown',
                                  label: gp.goalCompletedCelebration.replace('{title}', g.title),
                                  originX: rect.left + rect.width / 2,
                                  originY: rect.top,
                                });
                              } catch (err: any) {
                                setErrorMsg(err?.message || gp.completeError);
                              }
                            }}
                            className="inline-flex items-center gap-1 min-h-[44px] sm:min-h-[38px] px-3 py-1.5 rounded-lg border border-teal-deep/40 bg-[#E8F5F0]/60 text-teal-deep hover:bg-[#E8F5F0] dark:border-teal-muted/40 dark:bg-[#13251E] dark:text-teal-muted dark:hover:bg-[#1A332A] text-xs font-semibold active:scale-[0.98] transition-all"
                          >
                            <Check className="w-3.5 h-3.5" />
                            {gp.completeBtn}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={async (e) => {
                            const rect = e.currentTarget.getBoundingClientRect();
                            setErrorMsg(null);
                            try {
                              const step = Math.max(1, Math.round(g.targetValue * 0.1));
                              const nextVal = Math.min(g.targetValue, g.currentValue + step);
                              const willComplete = nextVal >= g.targetValue;
                              const updated = await apiRequest<GoalItem>(`/api/goals/${g.id}`, {
                                method: 'PATCH',
                                body: JSON.stringify({
                                  currentValue: nextVal,
                                  status: willComplete ? 'completed' : 'active',
                                }),
                              });
                              setData((prev) =>
                                prev ? { ...prev, goals: prev.goals.map((x) => (x.id === updated.id ? updated : x)) } : prev
                              );
                              if (g.status !== 'completed' && updated.status === 'completed') {
                                celebrate({
                                  xp: 100,
                                  confetti: true,
                                  confettiPalette: 'gold',
                                  sound: 'goal',
                                  mood: 'crown',
                                  label: gp.goalCompletedCelebration.replace('{title}', g.title),
                                  originX: rect.left + rect.width / 2,
                                  originY: rect.top,
                                });
                              } else {
                                celebrate({
                                  xp: 10,
                                  sound: 'xp',
                                  originX: rect.left + rect.width / 2,
                                  originY: rect.top,
                                });
                              }
                            } catch (err: any) {
                              setErrorMsg(err?.message || gp.progressError);
                            }
                          }}
                          className="min-h-[44px] sm:min-h-[38px] px-3 py-1.5 rounded-lg border border-[#E4E2DC] text-[#161615] hover:bg-[#F2F0EB] dark:border-[#27272A] text-xs font-medium dark:text-ivory dark:hover:bg-[#202024] active:scale-[0.98] transition-all"
                        >
                          + {gp.progressBtn}
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            setErrorMsg(null);
                            try {
                              await apiRequest(`/api/goals/${g.id}`, { method: 'DELETE' });
                              setData((prev) => (prev ? { ...prev, goals: prev.goals.filter((x) => x.id !== g.id) } : prev));
                            } catch (err: any) {
                              setErrorMsg(err?.message || gp.deleteError);
                            }
                          }}
                          className="min-h-[44px] min-w-[44px] sm:min-h-[38px] sm:min-w-[38px] flex items-center justify-center rounded-lg text-[#5C5B56] hover:text-[#161615] dark:text-gray-soft dark:hover:text-ivory"
                          aria-label={gp.deleteAria}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    {g.description && <p className="text-xs text-[#5C5B56] dark:text-[#A1A1AA]">{g.description}</p>}
                    <div className="flex justify-between text-xs font-mono tabular-nums text-[#5C5B56] dark:text-[#A1A1AA]">
                      <span>
                        {g.currentValue} / {g.targetValue} {g.unit}
                      </span>
                      <span>{pct}%</span>
                    </div>
                    <ProgressBar percent={pct} colorHex="var(--pe-accent-teal)" />

                    <div className="pt-2 border-t border-[#E4E2DC] dark:border-[#27272A] space-y-2">
                      {goalMilestones.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={(e) => toggleMilestone(m, e)}
                          className="w-full min-h-[44px] sm:min-h-[36px] py-1 flex items-center gap-2.5 text-xs text-left text-[#5C5B56] dark:text-[#A1A1AA]"
                        >
                          {m.completed ? (
                            <CheckSquare className="w-4 h-4 text-[#15803D] dark:text-[#3DD68C] shrink-0" />
                          ) : (
                            <Square className="w-4 h-4 text-[#5C5B56] dark:text-gray-soft shrink-0" />
                          )}
                          <span className={m.completed ? 'line-through text-[#8E8B82] dark:text-[#71717A]' : ''}>{m.title}</span>
                        </button>
                      ))}
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={milestoneDraft[g.id] ?? ''}
                          onChange={(e) => setMilestoneDraft((p) => ({ ...p, [g.id]: e.target.value }))}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              void handleAddMilestone(g.id);
                            }
                          }}
                          placeholder={gp.milestonePh}
                          className="flex-1 min-h-[44px] sm:min-h-[38px] px-3 py-1.5 text-xs border rounded-lg"
                        />
                        <button
                          type="button"
                          onClick={() => handleAddMilestone(g.id)}
                          className="inline-flex items-center justify-center gap-1 min-h-[44px] sm:min-h-[38px] px-3 py-1.5 rounded-lg bg-[#F2F0EB] border border-[#E4E2DC] text-[#161615] hover:bg-[#EAE7E0] dark:bg-[#202024] dark:border-[#27272A] text-xs font-medium dark:text-ivory dark:hover:bg-[#27272D]"
                        >
                          <Plus className="w-3.5 h-3.5" /> {gp.addMilestoneBtn}
                        </button>
                      </div>
                    </div>
                  </Panel>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Life Timeline */}
      <Panel className="p-6">
        <SectionTitle title={gp.timelineTitle} subtitle={gp.timelineSubtitle} />
        {timelineEvents.length === 0 ? (
          <p className="text-xs text-[var(--pe-text-muted)]">
            {data.goals.length === 0 ? gp.timelineEmpty : gx.roadmapEmpty}
          </p>
        ) : (
          <div className="relative pl-6 space-y-0">
            <div className="absolute left-[13px] top-3 bottom-3 w-px bg-[var(--pe-border)]" aria-hidden="true" />
            {timelineEvents.map((ev, idx) => (
              <div key={idx} className="relative py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm border-b border-[var(--pe-border)]/50 last:border-b-0">
                <div className="absolute -left-6 top-1/2 -translate-y-1/2 bg-[var(--pe-surface)] rounded-full p-0.5">
                  <MetricRing
                    percent={ev.pct}
                    size={22}
                    strokeWidth={2.5}
                    colorVar={pillarColorVar(ev.pillar)}
                  />
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 min-w-0">
                  <span className="font-mono text-xs text-[var(--pe-text-muted)] tabular-nums w-28 shrink-0">
                    {formatDisplayDate(ev.date, language)}
                  </span>
                  <span className="font-medium text-[var(--pe-text)] truncate">{ev.title}</span>
                </div>
                <span className="text-xs text-[var(--pe-text-muted)] whitespace-nowrap shrink-0 tabular-nums">
                  {formatPillar(ev.pillar)} · {ev.kind}
                  {ev.pct > 0 ? ` · ${ev.pct}%` : ''}
                </span>
              </div>
            ))}
          </div>
        )}
      </Panel>
    </div>
  );
};
