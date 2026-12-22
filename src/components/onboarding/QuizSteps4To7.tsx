import React from 'react';
import { Flame, Lock, Mail, Sparkles } from 'lucide-react';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import { type OnboardingQuizDraft, STARTER_HABIT_PRESETS } from '../../lib/onboarding/quizDraft.ts';
import { resolveIntlLocale } from '../../lib/utils/format.ts';

interface QuizSteps4To7Props {
  step: 3;
  mode: 'pre_signup' | 'post_auth' | 'reconfigure';
  draft: OnboardingQuizDraft;
  estimatedTargets: { calories: number; protein: number; carbs: number; fat: number } | null;
  visibleHabitPresets: typeof STARTER_HABIT_PRESETS;
  saving: boolean;
  emailInput: string;
  passwordInput: string;
  showEmailForm: boolean;
  onEmailInputChange: (val: string) => void;
  onPasswordInputChange: (val: string) => void;
  onShowEmailForm: () => void;
  onGoogleSignUp: () => void;
  onEmailSignUp: (e: React.FormEvent) => void;
  onSwitchToSignIn?: () => void;
  updateDraft: (patch: Partial<OnboardingQuizDraft>, persist?: boolean) => void;
  playTap: (kind?: 'xp' | 'habit' | 'milestone' | 'goal') => void;
  toggleStarterHabit: (id: string) => void;
}

export const QuizSteps4To7: React.FC<QuizSteps4To7Props> = ({
  mode,
  draft,
  estimatedTargets,
  saving,
  emailInput,
  passwordInput,
  showEmailForm,
  onEmailInputChange,
  onPasswordInputChange,
  onShowEmailForm,
  onGoogleSignUp,
  onEmailSignUp,
  onSwitchToSignIn,
}) => {
  const { language, t } = useAppPreferences();
  const onbT = t.growthSettings.onboarding;
  const intlLocale = resolveIntlLocale(language);

  const equipmentLabel =
    onbT.equipment[draft.availableEquipment as keyof typeof onbT.equipment] ?? draft.availableEquipment;

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#161615] dark:text-ivory tracking-tight">
            {draft.firstName.trim()
              ? onbT.step6TitleNamed.replace('{name}', draft.firstName.trim())
              : onbT.step6TitleUnnamed}
          </h1>
          <p className="text-sm text-[#6B6A64] dark:text-gray-soft mt-1">
            {mode === 'pre_signup' ? onbT.step7Subtitle : onbT.step6Subtitle}
          </p>
        </div>
        <div className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-[#B45309] dark:text-[#FBBF24] shrink-0">
          <Flame className="w-4 h-4" />
          <span>+50 XP</span>
        </div>
      </div>

      {estimatedTargets && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className="p-3 rounded-xl border border-teal-deep/40 bg-[#E8F5F0]/60 dark:border-teal-muted/40 dark:bg-[#192823]">
            <div className="text-[11px] text-teal-deep dark:text-teal-muted font-medium">
              {onbT.dailyCalories}
            </div>
            <div className="font-mono text-lg font-bold tabular-nums mt-0.5">
              {estimatedTargets.calories}
            </div>
          </div>
          <div className="p-3 rounded-xl border border-[#E4E2DC] bg-[#F8F7F4] dark:border-[#27272A] dark:bg-navy">
            <div className="text-[11px] text-[#6B6A64] dark:text-gray-soft">
              {onbT.protein}
            </div>
            <div className="font-mono text-lg font-bold tabular-nums mt-0.5">
              {estimatedTargets.protein}g
            </div>
          </div>
          <div className="p-3 rounded-xl border border-[#E4E2DC] bg-[#F8F7F4] dark:border-[#27272A] dark:bg-navy">
            <div className="text-[11px] text-[#6B6A64] dark:text-gray-soft">
              {onbT.carbs}
            </div>
            <div className="font-mono text-lg font-bold tabular-nums mt-0.5">
              {estimatedTargets.carbs}g
            </div>
          </div>
          <div className="p-3 rounded-xl border border-[#E4E2DC] bg-[#F8F7F4] dark:border-[#27272A] dark:bg-navy">
            <div className="text-[11px] text-[#6B6A64] dark:text-gray-soft">
              {onbT.fats}
            </div>
            <div className="font-mono text-lg font-bold tabular-nums mt-0.5">
              {estimatedTargets.fat}g
            </div>
          </div>
        </div>
      )}

      <div className="rounded-xl border border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4] dark:bg-navy divide-y divide-[#E4E2DC] dark:divide-[#27272A]">
        <div className="px-4 py-2.5 flex items-center justify-between text-xs gap-3">
          <span className="text-[#6B6A64] dark:text-gray-soft">{onbT.activePillarsSummary}</span>
          <span className="font-semibold text-[#161615] dark:text-ivory text-right">
            {draft.activePillars
              .map((p) =>
                p === 'economic'
                  ? onbT.pillarMoney
                  : p === 'physical'
                    ? onbT.pillarBody
                    : onbT.pillarMindFull
              )
              .join(' · ')}
          </span>
        </div>

        {draft.activePillars.includes('physical') && (
          <div className="px-4 py-2.5 flex items-center justify-between text-xs gap-3">
            <span className="text-[#6B6A64] dark:text-gray-soft">
              {onbT.trainingPlanSummary}
            </span>
            <span className="font-semibold tabular-nums text-[#161615] dark:text-ivory">
              {draft.weeklyWorkoutTarget} {onbT.daysPerWeekSuffix} · {equipmentLabel}
            </span>
          </div>
        )}

        {draft.activePillars.includes('economic') && Number(draft.savingsTarget) > 0 && (
          <div className="px-4 py-2.5 flex items-center justify-between text-xs gap-3">
            <span className="text-[#6B6A64] dark:text-gray-soft">
              {onbT.savingsGoalSummary}
            </span>
            <span className="font-semibold tabular-nums text-[#15803D] dark:text-[#4ADE80]">
              {draft.savingsName} · {draft.currency} {Number(draft.savingsTarget).toLocaleString(intlLocale)}
            </span>
          </div>
        )}

        <div className="px-4 py-2.5 flex items-center justify-between text-xs gap-3">
          <span className="text-[#6B6A64] dark:text-gray-soft">
            {onbT.starterHabitsSummary}
          </span>
          <span className="font-semibold tabular-nums text-[#161615] dark:text-ivory">
            {
              STARTER_HABIT_PRESETS.filter(
                (h) => draft.selectedHabitIds.includes(h.id) && draft.activePillars.includes(h.pillar)
              ).length
            }{' '}
            {onbT.activeSuffix}
          </span>
        </div>
      </div>

      {mode === 'pre_signup' && (
        <div className="space-y-3 pt-1">
          <button
            type="button"
            onClick={onGoogleSignUp}
            disabled={saving}
            className="w-full min-h-[50px] px-5 py-3 rounded-xl bg-[#161615] text-white hover:bg-[#2C2C2A] dark:bg-ivory dark:text-navy dark:hover:bg-[#E4E4E7] text-sm font-semibold flex items-center justify-center gap-2.5 active:scale-[0.99] transition-all disabled:opacity-60"
          >
            <Sparkles className="w-4 h-4" />
            <span>{saving ? onbT.creatingWorkspace : onbT.createWithGoogle}</span>
          </button>

          {!showEmailForm ? (
            <button
              type="button"
              onClick={onShowEmailForm}
              disabled={saving}
              className="w-full min-h-[48px] px-4 py-2.5 rounded-xl border border-[#E4E2DC] bg-[#F8F7F4] text-[#161615] hover:bg-[#ECEAE4] dark:border-[#27272A] dark:bg-navy dark:text-ivory dark:hover:bg-[#1E1E22] text-sm font-medium flex items-center justify-center gap-2 transition-colors"
            >
              <Mail className="w-4 h-4" />
              <span>{onbT.orSignUpEmail}</span>
            </button>
          ) : (
            <form
              onSubmit={onEmailSignUp}
              className="p-4 rounded-xl border border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4] dark:bg-navy space-y-3"
            >
              <label className="block">
                <span className="text-xs font-medium text-[#5C5B56] dark:text-[#A1A1AA]">
                  {onbT.emailLabel}
                </span>
                <input
                  type="email"
                  required
                  autoFocus
                  value={emailInput}
                  onChange={(e) => onEmailInputChange(e.target.value)}
                  placeholder="tu@correo.com"
                  className="mt-1 w-full min-h-[44px] px-3.5 py-2 text-sm border border-[#E4E2DC] dark:border-[#2E2E34] bg-white dark:bg-[#18181B] rounded-xl focus:outline-none focus:border-teal-deep dark:focus:border-teal-muted"
                />
              </label>
              <label className="block">
                <span className="text-xs font-medium text-[#5C5B56] dark:text-[#A1A1AA]">
                  {onbT.passwordMinLabel}
                </span>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={passwordInput}
                  onChange={(e) => onPasswordInputChange(e.target.value)}
                  placeholder="••••••••"
                  className="mt-1 w-full min-h-[44px] px-3.5 py-2 text-sm border border-[#E4E2DC] dark:border-[#2E2E34] bg-white dark:bg-[#18181B] rounded-xl focus:outline-none focus:border-teal-deep dark:focus:border-teal-muted"
                />
              </label>
              <button
                type="submit"
                disabled={saving}
                className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-teal-deep text-white hover:bg-[#0A624C] dark:bg-teal-muted dark:text-navy dark:hover:bg-[#25AA82] text-sm font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
              >
                <Lock className="w-4 h-4" />
                <span>{saving ? onbT.creatingAccount : onbT.createAndOpenPlan}</span>
              </button>
            </form>
          )}

          {onSwitchToSignIn && (
            <div className="pt-1 text-center">
              <button
                type="button"
                onClick={onSwitchToSignIn}
                className="min-h-[44px] px-3 text-xs font-medium text-[#6B6A64] hover:text-[#161615] dark:text-gray-soft dark:hover:text-ivory underline underline-offset-4"
              >
                {onbT.alreadyHaveAccount}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
