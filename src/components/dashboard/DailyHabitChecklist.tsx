import React, { useMemo, useState } from 'react';
import { Check, Plus } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.tsx';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import {
  applyCreatedHabit,
  applyToggledHabit,
  createHabitRequest,
  toggleHabitRequest,
} from '../../lib/habits/habitActions.ts';
import { shiftIsoDate } from '../../lib/utils/day.ts';
import { todayIso } from '../../lib/utils/format.ts';
import type {
  AppLanguage,
  HabitCompletionItem,
  HabitItem,
} from '../../types/domain.ts';
import { Panel, ProgressBar } from '../ui/Primitives.tsx';

type MicroPillar = 'physical' | 'mental';
type FilterMode = 'all' | MicroPillar;

interface MicroHabitStarter {
  pillar: MicroPillar;
  frequencyTargetPerWeek: number;
  names: Record<AppLanguage, string>;
}

const MICRO_STARTERS: MicroHabitStarter[] = [
  {
    pillar: 'physical',
    frequencyTargetPerWeek: 7,
    names: {
      en: 'Drink 500ml water on waking',
      es: 'Beber 500ml de agua al despertar',
      pt: 'Beber 500ml de água ao acordar',
      fr: 'Boire 500ml d’eau au réveil',
      de: '500ml Wasser nach dem Aufwachen trinken',
      it: 'Bere 500ml d’acqua al risveglio',
    },
  },
  {
    pillar: 'physical',
    frequencyTargetPerWeek: 6,
    names: {
      en: '10m mobility or brisk walk',
      es: '10m de movilidad o caminata rápida',
      pt: '10m de mobilidade ou caminhada',
      fr: '10m de mobilité ou marche rapide',
      de: '10 Min. Mobilität oder zügiges Gehen',
      it: '10m di mobilità o camminata veloce',
    },
  },
  {
    pillar: 'mental',
    frequencyTargetPerWeek: 7,
    names: {
      en: '5m breathing or quiet reset',
      es: '5m de respiración o pausa consciente',
      pt: '5m de respiração ou pausa consciente',
      fr: '5m de respiration ou pause calme',
      de: '5 Min. Atemübung oder ruhige Pause',
      it: '5m di respirazione o pausa consapevole',
    },
  },
  {
    pillar: 'mental',
    frequencyTargetPerWeek: 5,
    names: {
      en: 'Read 10 pages without phone',
      es: 'Leer 10 páginas sin distracciones',
      pt: 'Ler 10 páginas sem distrações',
      fr: 'Lire 10 pages sans téléphone',
      de: '10 Seiten ohne Handy lesen',
      it: 'Leggere 10 pagine senza telefono',
    },
  },
];

function computeStreak(
  habitIds: Set<number>,
  completions: HabitCompletionItem[],
  referenceDate: string
): number {
  if (habitIds.size === 0) return 0;
  const activeDates = new Set(
    completions.filter((c) => habitIds.has(c.habitId)).map((c) => c.completedOn)
  );
  let cursor = referenceDate;
  if (!activeDates.has(cursor)) {
    const yesterday = shiftIsoDate(referenceDate, -1);
    if (!activeDates.has(yesterday)) return 0;
    cursor = yesterday;
  }
  let streak = 0;
  while (activeDates.has(cursor) && streak < 365) {
    streak++;
    cursor = shiftIsoDate(cursor, -1);
  }
  return streak;
}

export const DailyHabitChecklist: React.FC = () => {
  const { data, setData } = useAuth();
  const { language, t } = useAppPreferences();
  const dh = t.dailyHabits;
  const mh = t.core.dashboard.microHabits;
  const today = todayIso();

  const [filter, setFilter] = useState<FilterMode>('all');
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPillar, setNewPillar] = useState<MicroPillar>('physical');
  const [saving, setSaving] = useState(false);
  const [togglingId, setTogglingId] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const microHabits = useMemo(() => {
    return (data?.habits ?? []).filter(
      (h) => h.isActive && (h.pillar === 'physical' || h.pillar === 'mental')
    );
  }, [data?.habits]);

  const completions = data?.habitCompletions ?? [];

  const todayDoneSet = useMemo(() => {
    const set = new Set<number>();
    for (const c of completions) {
      if (c.completedOn === today) set.add(c.habitId);
    }
    return set;
  }, [completions, today]);

  const visibleHabits = useMemo(() => {
    if (filter === 'all') return microHabits;
    return microHabits.filter((h) => h.pillar === filter);
  }, [microHabits, filter]);

  const stats = useMemo(() => {
    const ids = new Set(visibleHabits.map((h) => h.id));
    const doneCount = visibleHabits.filter((h) => todayDoneSet.has(h.id)).length;
    const total = visibleHabits.length;
    const pct = total > 0 ? Math.round((doneCount / total) * 100) : 0;
    const streak = computeStreak(ids, completions, today);
    return { doneCount, total, pct, streak };
  }, [visibleHabits, todayDoneSet, completions, today]);

  if (!data) return null;

  const toggleHabit = async (habitId: number) => {
    setTogglingId(habitId);
    setErrorMsg(null);
    try {
      const res = await toggleHabitRequest(habitId, { completedOn: today, notes: '' });
      setData((prev) => applyToggledHabit(prev, habitId, today, res));
    } catch (err: any) {
      setErrorMsg(err?.message || mh.toggleError);
    } finally {
      setTogglingId(null);
    }
  };

  const handleCreateHabit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    setSaving(true);
    setErrorMsg(null);
    try {
      const created = await createHabitRequest({
        pillar: newPillar,
        name: trimmed,
        frequencyTargetPerWeek: 7,
      });
      setData((prev) => applyCreatedHabit(prev, created));
      setNewName('');
      setShowQuickAdd(false);
    } catch (err: any) {
      setErrorMsg(err?.message || mh.createError);
    } finally {
      setSaving(false);
    }
  };

  const handleLoadMicroStarters = async () => {
    const existingSet = new Set(
      microHabits.map((h) => `${h.pillar}:${h.name.trim().toLowerCase()}`)
    );
    const missing = MICRO_STARTERS.filter((tpl) => {
      if (filter !== 'all' && tpl.pillar !== filter) return false;
      const label = tpl.names[language] || tpl.names.en;
      return !existingSet.has(`${tpl.pillar}:${label.trim().toLowerCase()}`);
    });
    if (missing.length === 0) return;

    setSaving(true);
    setErrorMsg(null);
    try {
      const createdList: HabitItem[] = [];
      for (const tpl of missing) {
        const label = tpl.names[language] || tpl.names.en;
        const created = await createHabitRequest({
          pillar: tpl.pillar,
          name: label,
          frequencyTargetPerWeek: tpl.frequencyTargetPerWeek,
        });
        createdList.push(created);
      }
      setData((prev) =>
        prev ? { ...prev, habits: [...prev.habits, ...createdList] } : prev
      );
    } catch (err: any) {
      setErrorMsg(err?.message || mh.startersError);
    } finally {
      setSaving(false);
    }
  };

  const pillarLabel = (p: string) => (p === 'physical' ? dh.physical : dh.mental);

  return (
    <Panel className="p-5 space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-display text-base font-semibold text-[#161615] dark:text-ivory">
            {mh.title}
          </h2>
          <p className="text-xs text-[#6F6F6A] dark:text-gray-soft font-mono tabular-nums mt-0.5">
            {stats.doneCount}/{stats.total} {mh.today}
            <span aria-hidden="true"> · </span>
            {stats.streak}
            {dh.daysUnit} {mh.streak}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowQuickAdd((v) => !v)}
          className="inline-flex items-center gap-1 min-h-[44px] sm:min-h-[32px] px-3 sm:px-2.5 py-1 rounded-lg border border-[#E4E2DC] bg-[#F2F0EB] text-[#161615] hover:bg-[#E7E4DC] dark:border-[#27272A] dark:bg-[#202024] dark:text-ivory dark:hover:bg-[#29292E] text-xs font-medium whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{mh.add}</span>
        </button>
      </div>

      <div className="space-y-2.5">
        <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-[#F2F0EB] border border-[#E4E2DC] dark:bg-[#131316] dark:border-[#27272A]">
          {(
            [
              { id: 'all', label: dh.allPillars },
              { id: 'physical', label: dh.physical },
              { id: 'mental', label: dh.mental },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                setFilter(opt.id);
                if (opt.id !== 'all') setNewPillar(opt.id);
              }}
              className={`min-h-[44px] sm:min-h-[32px] px-2 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap truncate ${
                filter === opt.id
                  ? 'bg-white text-[#161615] dark:bg-[#27272A] dark:text-ivory'
                  : 'text-[#6F6F6A] hover:text-[#161615] dark:text-gray-soft dark:hover:text-ivory'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {stats.total > 0 && (
          <ProgressBar
            percent={stats.pct}
            colorHex={
              filter === 'mental' ? 'var(--pe-accent-blue)' : 'var(--pe-accent-teal)'
            }
          />
        )}
      </div>

      {errorMsg && (
        <p className="text-xs text-[#B45309] dark:text-[#FBBF24]">{errorMsg}</p>
      )}

      {showQuickAdd && (
        <form onSubmit={handleCreateHabit} className="space-y-2 pt-1">
          <input
            type="text"
            required
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder={mh.placeholder}
            className="w-full min-h-[44px] sm:min-h-[38px] px-3 py-1.5 text-xs border rounded-lg"
          />
          <div className="flex items-center gap-2">
            <select
              value={newPillar}
              onChange={(e) => setNewPillar(e.target.value as MicroPillar)}
              aria-label={mh.pillarAria}
              className="flex-1 min-h-[44px] sm:min-h-[36px] px-2.5 py-1.5 text-xs font-medium border rounded-lg"
            >
              <option value="physical">{dh.physical}</option>
              <option value="mental">{dh.mental}</option>
            </select>
            <button
              type="submit"
              disabled={saving}
              className="min-h-[44px] sm:min-h-[36px] px-3.5 py-1.5 rounded-lg bg-[#161615] text-white hover:bg-[#2E2E2B] dark:bg-ivory dark:text-navy dark:hover:bg-[#E4E4E7] text-xs font-semibold whitespace-nowrap disabled:opacity-50"
            >
              {mh.save}
            </button>
          </div>
        </form>
      )}

      {visibleHabits.length === 0 ? (
        <div className="space-y-2.5 py-1">
          <p className="text-xs text-[#6F6F6A] dark:text-gray-soft">
            {mh.emptyHint}
          </p>
          <button
            type="button"
            disabled={saving}
            onClick={handleLoadMicroStarters}
            className="min-h-[44px] sm:min-h-[36px] px-3 py-1.5 rounded-lg bg-teal-deep text-white hover:bg-[#0B664F] dark:bg-teal-muted dark:text-navy dark:hover:bg-[#24AD84] text-xs font-semibold whitespace-nowrap disabled:opacity-50"
          >
            + {mh.loadStarters}
          </button>
        </div>
      ) : (
        <div className="divide-y divide-[#E4E2DC] dark:divide-[#27272A]">
          {visibleHabits.map((habit) => {
            const done = todayDoneSet.has(habit.id);
            const isPhysical = habit.pillar === 'physical';
            const habitStreak = computeStreak(new Set([habit.id]), completions, today);
            const checkedBoxClass = isPhysical
              ? 'bg-teal-deep border-teal-deep text-white dark:bg-teal-muted dark:border-teal-muted dark:text-navy'
              : 'bg-[#2563EB] border-[#2563EB] text-white dark:bg-[#60A5FA] dark:border-[#60A5FA] dark:text-navy';
            const pillarTextClass = isPhysical
              ? 'text-teal-deep dark:text-teal-muted'
              : 'text-[#2563EB] dark:text-[#60A5FA]';

            return (
              <button
                key={habit.id}
                type="button"
                disabled={togglingId === habit.id}
                onClick={() => toggleHabit(habit.id)}
                className="w-full min-h-[44px] py-2.5 flex items-center justify-between gap-3 text-left hover:bg-[#F2F0EB]/60 dark:hover:bg-[#202024] px-1.5 -mx-1.5 rounded-md transition-colors disabled:opacity-60"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                      done
                        ? checkedBoxClass
                        : 'bg-[#F2F0EB] border-[#C9C6BE] text-transparent dark:bg-[#202024] dark:border-[#3F3F46]'
                    }`}
                  >
                    <Check className="w-3 h-3" />
                  </span>
                  <div className="min-w-0">
                    <div
                      className={`text-xs sm:text-sm font-medium truncate ${
                        done
                          ? 'line-through text-[#6F6F6A] dark:text-gray-soft'
                          : 'text-[#161615] dark:text-ivory'
                      }`}
                    >
                      {habit.name}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 text-[11px] shrink-0 whitespace-nowrap">
                  <span className={`font-medium ${pillarTextClass}`}>
                    {pillarLabel(habit.pillar)}
                  </span>
                  {habitStreak > 0 && (
                    <>
                      <span aria-hidden="true" className="text-[#C9C6BE] dark:text-[#52525B]">
                        ·
                      </span>
                      <span className="font-mono tabular-nums text-[#6F6F6A] dark:text-gray-soft">
                        {habitStreak}
                        {dh.daysUnit}
                      </span>
                    </>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </Panel>
  );
};
