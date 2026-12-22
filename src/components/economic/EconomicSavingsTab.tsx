import React, { useState } from 'react';
import { ChevronDown, Trash2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.tsx';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import { useConfetti } from '../../contexts/ConfettiContext.tsx';
import { apiRequest } from '../../lib/api.ts';
import { analyzeSavingsGoal } from '../../lib/calculations/savings.ts';
import { SAVINGS_GOAL_TEMPLATES, type TemplateLang } from '../../lib/economic/financeTemplates.ts';
import type { EconomicTranslations } from '../../lib/i18n/bundles/economic.ts';
import { addMonthsIso } from '../../lib/utils/day.ts';
import { formatCents, todayIso } from '../../lib/utils/format.ts';
import { centsToInputValue, tryParseMoneyToCents } from '../../lib/utils/money.ts';
import type { SavingsGoalItem } from '../../types/domain.ts';
import { EmptyBlock, Panel, ProgressBar } from '../ui/Primitives.tsx';

interface EconomicSavingsTabProps {
  c: EconomicTranslations;
  lang: TemplateLang;
  currency: string;
  onError: (msg: string | null) => void;
}

export const EconomicSavingsTab: React.FC<EconomicSavingsTabProps> = ({
  c,
  lang,
  currency,
  onError,
}) => {
  const { data, setData } = useAuth();
  const { language } = useAppPreferences();
  const { celebrate } = useConfetti();

  const [showSavingsTemplates, setShowSavingsTemplates] = useState(false);
  const [sgName, setSgName] = useState('');
  const [sgCategory, setSgCategory] = useState('Emergency Fund');
  const [sgTarget, setSgTarget] = useState('');
  const [sgCurrent, setSgCurrent] = useState('0');
  const [sgMonthly, setSgMonthly] = useState('300');
  const [sgDate, setSgDate] = useState(() => addMonthsIso(todayIso(), 12));

  if (!data) return null;

  const handleAddSavingsGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetAmountCents = tryParseMoneyToCents(sgTarget);
    if (!sgName.trim() || targetAmountCents === null || targetAmountCents <= 0) return;
    const currentAmountCents = Math.max(0, tryParseMoneyToCents(sgCurrent) ?? 0);
    const monthlyContributionCents = Math.max(0, tryParseMoneyToCents(sgMonthly) ?? 0);
    onError(null);
    try {
      const created = await apiRequest<SavingsGoalItem>('/api/economic/savings', {
        method: 'POST',
        body: JSON.stringify({
          name: sgName.trim(),
          category: sgCategory,
          targetAmountCents,
          currentAmountCents,
          monthlyContributionCents,
          targetDate: sgDate,
        }),
      });
      setData((prev) => (prev ? { ...prev, savingsGoals: [created, ...prev.savingsGoals] } : prev));
      setSgName('');
      setSgTarget('');
    } catch (err: unknown) {
      onError((err as { message?: string })?.message || c.savings.createError);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <Panel className="lg:col-span-4 p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-display text-base font-semibold text-[#161615] dark:text-ivory">
            {c.savings.createTitle}
          </h3>
          <button
            type="button"
            onClick={() => setShowSavingsTemplates((v) => !v)}
            className="inline-flex items-center gap-1 text-xs font-medium text-teal-deep dark:text-teal-muted hover:underline whitespace-nowrap"
          >
            {c.templatesBtn}
            <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showSavingsTemplates ? 'rotate-180' : ''}`} />
          </button>
        </div>

        {showSavingsTemplates && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {SAVINGS_GOAL_TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => {
                  setSgName(tpl.names[lang]);
                  setSgCategory(tpl.category[lang]);
                  setSgTarget(centsToInputValue(tpl.targetAmountCents));
                  setSgMonthly(centsToInputValue(tpl.monthlyContributionCents));
                  setSgDate(addMonthsIso(todayIso(), tpl.monthsAhead));
                  setShowSavingsTemplates(false);
                }}
                className="px-2.5 py-2 rounded-lg border border-[#E4E2DC] bg-[#F2F0EB] text-left hover:border-teal-deep dark:border-[#27272A] dark:bg-[#202024] dark:hover:border-teal-muted"
              >
                <div className="text-xs font-medium text-[#161615] dark:text-ivory truncate">
                  {tpl.names[lang]}
                </div>
                <div className="text-[11px] font-mono text-[#5C5B56] dark:text-gray-soft tabular-nums">
                  {formatCents(tpl.targetAmountCents, currency, language)}
                </div>
              </button>
            ))}
          </div>
        )}

        <form onSubmit={handleAddSavingsGoal} className="space-y-3">
          <input
            type="text"
            required
            value={sgName}
            onChange={(e) => setSgName(e.target.value)}
            placeholder={c.savings.namePh}
            className="w-full px-3 py-2 text-sm border rounded-lg"
          />
          <input
            type="text"
            value={sgCategory}
            onChange={(e) => setSgCategory(e.target.value)}
            placeholder={c.savings.categoryPh}
            className="w-full px-3 py-2 text-sm border rounded-lg"
          />
          <div className="grid grid-cols-2 gap-2">
            <label className="block">
              <span className="text-xs text-[#5C5B56] dark:text-gray-soft">{c.savings.targetAmount}</span>
              <input
                type="number"
                required
                min={1}
                value={sgTarget}
                onChange={(e) => setSgTarget(e.target.value)}
                className="mt-1 w-full px-3 py-2 text-sm border rounded-lg tabular-nums"
              />
            </label>
            <label className="block">
              <span className="text-xs text-[#5C5B56] dark:text-gray-soft">{c.savings.currentSaved}</span>
              <input
                type="number"
                min={0}
                value={sgCurrent}
                onChange={(e) => setSgCurrent(e.target.value)}
                className="mt-1 w-full px-3 py-2 text-sm border rounded-lg tabular-nums"
              />
            </label>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <label className="block">
              <span className="text-xs text-[#5C5B56] dark:text-gray-soft">{c.savings.monthlyContribution}</span>
              <input
                type="number"
                min={0}
                value={sgMonthly}
                onChange={(e) => setSgMonthly(e.target.value)}
                className="mt-1 w-full px-3 py-2 text-sm border rounded-lg tabular-nums"
              />
            </label>
            <label className="block">
              <span className="text-xs text-[#5C5B56] dark:text-gray-soft">{c.savings.targetDate}</span>
              <input
                type="date"
                value={sgDate}
                onChange={(e) => setSgDate(e.target.value)}
                className="mt-1 w-full px-3 py-2 text-sm border rounded-lg tabular-nums"
              />
            </label>
          </div>
          <button
            type="submit"
            className="w-full py-2.5 rounded-lg bg-[#161615] text-white hover:bg-[#2D2C2A] dark:bg-ivory dark:text-navy text-xs font-semibold dark:hover:bg-[#E4E4E7]"
          >
            {c.savings.createBtn}
          </button>
        </form>
      </Panel>

      <div className="lg:col-span-8 space-y-4">
        {data.savingsGoals.length === 0 ? (
          <EmptyBlock title={c.savings.emptyTitle} description={c.savings.emptyDesc} />
        ) : (
          data.savingsGoals.map((goal) => {
            const analysis = analyzeSavingsGoal(goal, new Date(), data.profile);
            const stepCents = goal.monthlyContributionCents || 10000;
            return (
              <Panel key={goal.id} className="p-5 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h4 className="font-display text-base font-semibold text-[#161615] dark:text-ivory">
                      {goal.name}
                    </h4>
                    <div className="text-xs text-[#5C5B56] dark:text-gray-soft mt-0.5">
                      {goal.category} · {c.savings.targetDate} {goal.targetDate} ·{' '}
                      {analysis.onTrack ? c.savings.onTrack : c.savings.paceGap}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        onError(null);
                        try {
                          const nextValCents = Math.min(goal.targetAmountCents, goal.currentAmountCents + stepCents);
                          const updated = await apiRequest<SavingsGoalItem>(`/api/economic/savings/${goal.id}`, {
                            method: 'PATCH',
                            body: JSON.stringify({ currentAmountCents: nextValCents }),
                          });
                          setData((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  savingsGoals: prev.savingsGoals.map((g) => (g.id === updated.id ? updated : g)),
                                }
                              : prev
                          );
                          if (
                            goal.currentAmountCents < goal.targetAmountCents &&
                            updated.currentAmountCents >= updated.targetAmountCents
                          ) {
                            celebrate({
                              xp: 75,
                              confetti: true,
                              confettiPalette: 'gold',
                              sound: 'goal',
                              mood: 'crown',
                              label: `${c.savings.goalReachedPrefix} ${goal.name}!`,
                            });
                          } else {
                            celebrate({ xp: 15, sound: 'xp' });
                          }
                        } catch (err: unknown) {
                          onError((err as { message?: string })?.message || c.savings.contributionError);
                        }
                      }}
                      className="px-3 py-1.5 rounded-lg border border-[#E4E2DC] text-xs font-medium text-[#161615] hover:bg-[#F2F0EB] dark:border-[#27272A] dark:text-ivory dark:hover:bg-[#202024]"
                    >
                      + {c.savings.logContribution} ({formatCents(stepCents, currency, language)})
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        onError(null);
                        try {
                          await apiRequest(`/api/economic/savings/${goal.id}`, { method: 'DELETE' });
                          setData((prev) =>
                            prev ? { ...prev, savingsGoals: prev.savingsGoals.filter((g) => g.id !== goal.id) } : prev
                          );
                        } catch (err: unknown) {
                          onError((err as { message?: string })?.message || c.savings.deleteError);
                        }
                      }}
                      className="p-1.5 text-[#5C5B56] hover:text-[#161615] dark:text-gray-soft dark:hover:text-ivory"
                      aria-label={c.savings.deleteAria}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <ProgressBar percent={analysis.progressPct} colorHex="var(--pe-accent-emerald)" />

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-1">
                  <div>
                    <span className="text-[#5C5B56] dark:text-gray-soft">{c.savings.savedTarget}</span>
                    <div className="font-mono font-semibold text-[#161615] dark:text-ivory tabular-nums mt-0.5">
                      {formatCents(goal.currentAmountCents, currency, language)} /{' '}
                      {formatCents(goal.targetAmountCents, currency, language)}
                    </div>
                  </div>
                  <div>
                    <span className="text-[#5C5B56] dark:text-gray-soft">{c.savings.remaining}</span>
                    <div className="font-mono font-semibold text-[#161615] dark:text-ivory tabular-nums mt-0.5">
                      {formatCents(analysis.remainingCents, currency, language)}
                    </div>
                  </div>
                  <div>
                    <span className="text-[#5C5B56] dark:text-gray-soft">{c.savings.requiredMonthly}</span>
                    <div className="font-mono font-semibold text-[#161615] dark:text-ivory tabular-nums mt-0.5">
                      {formatCents(analysis.requiredMonthlyContributionCents, currency, language)}/
                      {c.savings.monthShort}
                    </div>
                  </div>
                  <div>
                    <span className="text-[#5C5B56] dark:text-gray-soft">{c.savings.projected}</span>
                    <div className="font-mono font-semibold text-[#15803D] dark:text-[#3DD68C] tabular-nums mt-0.5">
                      {analysis.estimatedCompletionDate || c.savings.setMonthly}
                    </div>
                  </div>
                </div>
              </Panel>
            );
          })
        )}
      </div>
    </div>
  );
};
