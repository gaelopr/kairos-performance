import React, { useState } from 'react';
import { Check, CheckSquare, Copy, Crown, Dumbbell, Lock, Send, Sparkles, Utensils, Wallet } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.tsx';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import { useBilling } from '../../contexts/BillingContext.tsx';
import { useConfetti } from '../../contexts/ConfettiContext.tsx';
import { ApiError, apiRequest } from '../../lib/api.ts';
import { getPlanEntitlements } from '../../lib/billing/plans.ts';
import { hourForUser } from '../../lib/utils/day.ts';
import { formatCents, todayIso } from '../../lib/utils/format.ts';
import { Panel } from '../ui/Primitives.tsx';
import type { AppLanguage, SmartAssistantCheckInResponse, SmartAssistantResult } from '../../types/domain.ts';

const CHECKIN_STARTER_PROMPTS: Record<AppLanguage, string[]> = {
  es: [
    '3 huevos y avena, gasté $12 en comida',
    '45m de fuerza y leí 20 páginas',
    '60m trabajo profundo, ahorré $50',
  ],
  en: [
    '3 eggs & oats, spent $12 lunch',
    '45m strength training, read 20 pages',
    '60m deep work block, saved $50',
  ],
  pt: [
    '3 ovos e aveia, gastei $12 no almoço',
    '45m de treino e li 20 páginas',
    '60m foco profundo, poupei $50',
  ],
  fr: [
    '3 œufs et avoine, dépensé 12€ déjeuner',
    '45m musculation, lu 20 pages',
    '60m focus profond, épargné 50€',
  ],
  de: [
    '3 Eier & Haferflocken, 12€ Mittagessen',
    '45m Krafttraining, 20 Seiten gelesen',
    '60m Deep Work, 50€ gespart',
  ],
  it: [
    '3 uova e avena, speso 12€ pranzo',
    '45m allenamento, lette 20 pagine',
    '60m focus profondo, risparmiati 50€',
  ],
};

export const SmartCheckInCard: React.FC = () => {
  const { data, applyWorkspacePatch } = useAuth();
  const { language, t } = useAppPreferences();
  const { openPaywall } = useBilling();
  const { celebrate } = useConfetti();
  const sc = t.core.dashboard.smartCheckIn;
  const currency = data?.profile.currency || 'USD';
  const entitlements = getPlanEntitlements(data?.profile.planTier);
  const canUseAiCoach = entitlements.aiCoachQuickLog;
  const starterPrompts = CHECKIN_STARTER_PROMPTS[language] ?? CHECKIN_STARTER_PROMPTS.en;

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SmartAssistantResult | null>(null);
  const [copiedShare, setCopiedShare] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canUseAiCoach) {
      openPaywall('ai_coach');
      return;
    }
    const trimmed = input.trim();
    if (trimmed.length < 2 || loading) return;

    setLoading(true);
    setError(null);
    setCopiedShare(false);
    try {
      const response = await apiRequest<SmartAssistantCheckInResponse>('/api/assistant/checkin', {
        method: 'POST',
        body: JSON.stringify({
          input: trimmed,
          date: todayIso(),
          localHour: hourForUser(data?.profile),
          language,
        }),
      });
      setResult(response.assistant);
      applyWorkspacePatch(response.workspacePatch);
      setInput('');
      celebrate({ xp: 20, sound: 'habit' });
    } catch (err: any) {
      const isProRequired =
        (err instanceof ApiError && (err.status === 403 || err.code === 'PRO_REQUIRED')) ||
        err?.code === 'PRO_REQUIRED';
      if (isProRequired) {
        openPaywall('ai_coach');
        return;
      }
      setError(err?.message || sc.errorFallback);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyShare = async () => {
    if (!result?.share_card) return;
    try {
      await navigator.clipboard.writeText(result.share_card);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2000);
    } catch {
      // clipboard unavailable
    }
  };

  return (
    <Panel className="p-5 sm:p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-teal-deep dark:text-teal-muted shrink-0" />
          <div>
            <h2 className="font-display text-base font-semibold text-[#161615] dark:text-ivory">
              {sc.title}
            </h2>
            <p className="text-xs text-[#6F6F6A] dark:text-gray-soft">
              {sc.subtitle}
            </p>
          </div>
        </div>
        {!canUseAiCoach && (
          <button
            type="button"
            onClick={() => openPaywall('ai_coach')}
            className="inline-flex items-center gap-1.5 self-start sm:self-auto px-3 py-1.5 rounded-lg border border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4] dark:bg-navy text-xs font-semibold text-[#161615] dark:text-ivory hover:border-teal-deep dark:hover:border-teal-muted whitespace-nowrap shrink-0 transition-colors"
          >
            <Crown className="w-3.5 h-3.5 text-[#D97706] dark:text-[#FBBF24]" />
            <span>{sc.proLabel}</span>
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5">
        <input
          type="text"
          data-smart-checkin-input="true"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onClick={() => {
            if (!canUseAiCoach) openPaywall('ai_coach');
          }}
          readOnly={!canUseAiCoach}
          disabled={loading}
          placeholder={canUseAiCoach ? sc.placeholderPro : sc.placeholderLocked}
          className={`flex-1 min-h-[44px] px-3.5 py-2.5 text-sm border border-[#E4E2DC] dark:border-[#2E2E34] bg-[#F8F7F4] dark:bg-navy rounded-xl focus:outline-none focus:border-teal-deep dark:focus:border-teal-muted ${
            !canUseAiCoach ? 'cursor-pointer text-[#6F6F6A] dark:text-gray-soft' : ''
          }`}
        />
        {canUseAiCoach ? (
          <button
            type="submit"
            disabled={loading || input.trim().length < 2}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-xl bg-teal-deep text-white hover:bg-[#0A624C] dark:bg-teal-muted dark:text-navy dark:hover:bg-[#25AA82] text-xs font-semibold whitespace-nowrap shrink-0 transition-colors disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{loading ? sc.analyzing : sc.logAnalyze}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => openPaywall('ai_coach')}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-xl bg-[#161615] text-white hover:bg-[#2E2E2B] dark:bg-ivory dark:text-navy dark:hover:bg-[#E4E4E7] text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>{sc.unlockAiCoach}</span>
          </button>
        )}
      </form>

      {canUseAiCoach && !loading && input.trim().length === 0 && !result && (
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide pb-0.5">
          {starterPrompts.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => setInput(prompt)}
              className="min-h-[36px] px-3 py-1.5 rounded-lg bg-[var(--pe-inset)] border border-[var(--pe-border)] hover:border-teal-deep/50 dark:hover:border-teal-muted/50 text-xs text-[var(--pe-text-secondary)] hover:text-[var(--pe-text)] whitespace-nowrap shrink-0 transition-colors"
            >
              {prompt}
            </button>
          ))}
        </div>
      )}

      {error && (
        <div className="p-3 rounded-lg border border-[#B45309]/50 bg-amber-50 text-[#92400E] dark:border-[#FBBF24]/50 dark:bg-[#261F13] text-xs dark:text-[#FBBF24]">
          {error}
        </div>
      )}

      {result && (
        <div className="pt-4 border-t border-[var(--pe-border)] space-y-4">
          {/* Headline + Readiness Score */}
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1 min-w-0">
              <div className="font-display text-base sm:text-lg font-semibold text-[#161615] dark:text-ivory">
                {result.headline}
              </div>
              <p className="text-xs sm:text-sm text-[#454542] dark:text-graphite leading-relaxed">
                {result.smart_insight}
              </p>
            </div>
            <div className="text-right shrink-0">
              <div className="text-[11px] font-medium text-[#6F6F6A] dark:text-gray-soft">
                {sc.readiness}
              </div>
              <div className="font-mono text-2xl font-bold tabular-nums text-teal-deep dark:text-teal-muted">
                {result.readiness_score}
              </div>
            </div>
          </div>

          {/* Extracted & Auto-logged Items */}
          {(result.logged_items.meals.length > 0 ||
            result.logged_items.workouts.length > 0 ||
            result.logged_items.tasks.length > 0 ||
            (result.logged_items.transactions?.length ?? 0) > 0) && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs rounded-xl bg-[var(--pe-inset)]/60 border border-[var(--pe-border)] p-3.5">
              {result.logged_items.meals.length > 0 && (
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5 font-semibold text-[#161615] dark:text-ivory">
                    <Utensils className="w-3.5 h-3.5 text-teal-deep dark:text-teal-muted" />
                    <span>{sc.loggedMeals}</span>
                  </div>
                  {result.logged_items.meals.map((m, idx) => (
                    <div key={idx} className="text-[#5C5B56] dark:text-[#A1A1AA] tabular-nums">
                      <span className="font-medium text-[#161615] dark:text-ivory">{m.name}</span> · {m.calories} kcal ·{' '}
                      {m.protein_g}g P
                    </div>
                  ))}
                </div>
              )}

              {(result.logged_items.transactions?.length ?? 0) > 0 && (
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5 font-semibold text-[#161615] dark:text-ivory">
                    <Wallet className="w-3.5 h-3.5 text-[#15803D] dark:text-[#34D399]" />
                    <span>{sc.loggedMoney}</span>
                  </div>
                  {result.logged_items.transactions.map((tx, idx) => (
                    <div key={idx} className="text-[#5C5B56] dark:text-[#A1A1AA] tabular-nums">
                      <span
                        className={`font-semibold ${
                          tx.type === 'income'
                            ? 'text-[#15803D] dark:text-[#34D399]'
                            : 'text-[#161615] dark:text-ivory'
                        }`}
                      >
                        {tx.type === 'income' ? '+' : '-'}
                        {formatCents(tx.amountCents, currency, language)}
                      </span>{' '}
                      · {tx.category} ({tx.description})
                    </div>
                  ))}
                </div>
              )}

              {result.logged_items.workouts.length > 0 && (
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5 font-semibold text-[#161615] dark:text-ivory">
                    <Dumbbell className="w-3.5 h-3.5 text-teal-deep dark:text-teal-muted" />
                    <span>{sc.loggedWorkouts}</span>
                  </div>
                  {result.logged_items.workouts.map((w, idx) => (
                    <div key={idx} className="text-[#5C5B56] dark:text-[#A1A1AA]">
                      <span className="font-medium text-[#161615] dark:text-ivory">{w.exercise}</span> ·{' '}
                      {w.sets_or_duration}
                    </div>
                  ))}
                </div>
              )}

              {result.logged_items.tasks.length > 0 && (
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5 font-semibold text-[#161615] dark:text-ivory">
                    <CheckSquare className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#60A5FA]" />
                    <span>{sc.loggedTasks}</span>
                  </div>
                  {result.logged_items.tasks.map((tItem, idx) => (
                    <div key={idx} className="text-[#5C5B56] dark:text-[#A1A1AA]">
                      <span className="font-medium text-[#161615] dark:text-ivory">{tItem.title}</span> ·{' '}
                      {tItem.status === 'completed' ? sc.statusCompleted : sc.statusPending}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Shareable 1-line summary */}
          {result.share_card && (
            <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border border-[var(--pe-border)] bg-[var(--pe-inset)]/60">
              <span className="text-xs font-medium text-[#454542] dark:text-graphite truncate">
                {result.share_card}
              </span>
              <button
                type="button"
                onClick={handleCopyShare}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--pe-border)] bg-[var(--pe-surface)] text-[11px] font-semibold text-[var(--pe-text)] hover:bg-[var(--pe-control)] shrink-0"
              >
                {copiedShare ? <Check className="w-3 h-3 text-teal-deep dark:text-teal-muted" /> : <Copy className="w-3 h-3" />}
                <span>{copiedShare ? sc.copied : sc.copyWin}</span>
              </button>
            </div>
          )}
        </div>
      )}
    </Panel>
  );
};
