import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Check, Globe, X } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.tsx';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import { useConfetti } from '../../contexts/ConfettiContext.tsx';
import { apiRequest } from '../../lib/api.ts';
import {
  GROWTH_SETTINGS_BUNDLES,
  getGrowthSettingsTranslations,
} from '../../lib/i18n/bundles/growthSettings.ts';
import { LANGUAGE_OPTIONS } from '../../lib/i18n/translations.ts';
import { playCelebrationSound, triggerHapticFeedback } from '../../lib/gamification/soundAndHaptics.ts';
import {
  buildOnboardingApiPayload,
  clearQuizDraft,
  computePersonalizedMacroTargets,
  createDefaultQuizDraft,
  type FocusArchetype,
  type OnboardingQuizDraft,
  parseCanonicalBodyMetrics,
  readQuizDraft,
  saveQuizDraft,
  STARTER_HABIT_PRESETS,
} from '../../lib/onboarding/quizDraft.ts';
import { detectBrowserTimeZone } from '../../lib/utils/day.ts';
import { normalizeReferralCode } from '../../lib/retention/referrals.ts';
import type { AppLanguage, BootstrapPayload, Pillar } from '../../types/domain.ts';
import { KairoMascot } from '../gamification/KairoMascot.tsx';
import { ARCHETYPE_OPTIONS, resolveReferralLabel } from './quizOptions.ts';
import { QuizSteps1To3 } from './QuizSteps1To3.tsx';
import { QuizSteps4To7 } from './QuizSteps4To7.tsx';

export { resolveReferralLabel };

export type QuizMode = 'pre_signup' | 'post_auth' | 'reconfigure';

interface PersonalizationQuizProps {
  mode: QuizMode;
  onClose?: () => void;
  onSwitchToSignIn?: () => void;
}

export const PersonalizationQuiz: React.FC<PersonalizationQuizProps> = ({
  mode,
  onClose,
  onSwitchToSignIn,
}) => {
  const { data, setData, logout, signInWithGoogle, signUpWithEmail } = useAuth();
  const { language, setLanguage, accessibility, t } = useAppPreferences();
  const { celebrate } = useConfetti();
  const onbT = t.growthSettings.onboarding;

  const totalSteps = 3;
  const [step, setStep] = useState<number>(1);

  const [draft, setDraft] = useState<OnboardingQuizDraft>(() => {
    const base = createDefaultQuizDraft(language);
    if (mode !== 'reconfigure') {
      const saved = readQuizDraft();
      if (saved) return saved;
    }

    if (data?.profile) {
      const seedFull = (data.profile.fullName || data.user.displayName || '').trim();
      const seedParts = seedFull ? seedFull.split(/\s+/) : [];
      const firstName = data.profile.firstName || seedParts[0] || '';
      const lastName = data.profile.lastName || (seedParts.length > 1 ? seedParts.slice(1).join(' ') : '');
      const unitSystem = data.preferences.weightUnit === 'lbs' ? 'imperial' : 'metric';
      const weightInput = data.profile.weightKg
        ? unitSystem === 'imperial'
          ? String(Math.round(data.profile.weightKg * 2.20462 * 10) / 10)
          : String(data.profile.weightKg)
        : '';
      const heightCmInput = data.profile.heightCm ? String(Math.round(data.profile.heightCm)) : '';
      const heightFeetInput = data.profile.heightCm ? String(Math.floor(data.profile.heightCm / 30.48)) : '';
      const heightInchesInput = data.profile.heightCm ? String(Math.round((data.profile.heightCm / 2.54) % 12)) : '';

      return {
        ...base,
        firstName,
        lastName,
        age: data.profile.age ? String(data.profile.age) : '',
        unitSystem,
        weightInput,
        heightCmInput,
        heightFeetInput,
        heightInchesInput,
        activePillars: data.profile.activePillars?.length ? data.profile.activePillars : base.activePillars,
        currency: data.profile.currency || base.currency,
        fitnessGoal: data.preferences.fitnessGoal || base.fitnessGoal,
        weeklyWorkoutTarget: data.preferences.weeklyWorkoutTarget ?? base.weeklyWorkoutTarget,
        trainingExperience: data.preferences.trainingExperience || base.trainingExperience,
        availableEquipment: data.preferences.availableEquipment || base.availableEquipment,
        dietaryPreferences: data.preferences.dietaryPreferences || '',
        sleepGoalHours: data.preferences.sleepGoalHours ?? base.sleepGoalHours,
        weeklyStudyTargetHours: data.preferences.weeklyStudyTargetHours ?? base.weeklyStudyTargetHours,
        weeklyWorkTargetHours: data.preferences.weeklyWorkTargetHours ?? base.weeklyWorkTargetHours,
        yearlyBooksGoal: data.preferences.yearlyBooksGoal ?? base.yearlyBooksGoal,
        creatorCodeInput: data.profile.referredBy || data.profile.promoCode || base.creatorCodeInput,
      };
    }

    return base;
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [showEmailForm, setShowEmailForm] = useState(false);

  const updateDraft = (patch: Partial<OnboardingQuizDraft>, persist = true) => {
    setDraft((prev) => {
      const next = { ...prev, ...patch, updatedAt: Date.now() };
      if (persist && mode !== 'reconfigure') {
        saveQuizDraft(next);
      }
      return next;
    });
  };

  const { parsedAge, canonicalWeightKg, canonicalHeightCm } = useMemo(
    () => parseCanonicalBodyMetrics(draft),
    [draft]
  );

  const estimatedTargets = useMemo(
    () =>
      computePersonalizedMacroTargets({
        weightKg: canonicalWeightKg,
        heightCm: canonicalHeightCm,
        age: parsedAge,
        weeklyWorkoutTarget: draft.weeklyWorkoutTarget,
        fitnessGoal: draft.fitnessGoal,
      }),
    [canonicalWeightKg, canonicalHeightCm, parsedAge, draft.weeklyWorkoutTarget, draft.fitnessGoal]
  );

  const resolvedReferralSource = useMemo(
    () => resolveReferralLabel(draft.referralChoice, draft.referralOther, language),
    [draft.referralChoice, draft.referralOther, language]
  );

  const playTap = (kind: 'xp' | 'habit' | 'milestone' | 'goal' = 'xp') => {
    const soundEnabled = data?.preferences?.gamificationState?.soundEnabled ?? true;
    const hapticsEnabled = data?.preferences?.gamificationState?.hapticsEnabled ?? true;
    playCelebrationSound(kind, soundEnabled);
    triggerHapticFeedback(kind, hapticsEnabled);
  };

  const selectArchetype = (archetypeId: FocusArchetype) => {
    const found = ARCHETYPE_OPTIONS.find((item) => item.id === archetypeId);
    if (!found) return;
    playTap('habit');
    updateDraft({
      focusArchetype: archetypeId,
      activePillars: [...found.pillars],
      selectedHabitIds: [...found.defaultHabits],
    });
  };

  const togglePillar = (p: Pillar) => {
    playTap('xp');
    setDraft((prev) => {
      const exists = prev.activePillars.includes(p);
      const nextPillars = exists
        ? prev.activePillars.length === 1
          ? prev.activePillars
          : prev.activePillars.filter((item) => item !== p)
        : [...prev.activePillars, p];
      const next = { ...prev, activePillars: nextPillars, updatedAt: Date.now() };
      if (mode !== 'reconfigure') saveQuizDraft(next);
      return next;
    });
  };

  const toggleStarterHabit = (id: string) => {
    playTap('xp');
    setDraft((prev) => {
      const exists = prev.selectedHabitIds.includes(id);
      const nextIds = exists
        ? prev.selectedHabitIds.filter((x) => x !== id)
        : prev.selectedHabitIds.length < 6
          ? [...prev.selectedHabitIds, id]
          : prev.selectedHabitIds;
      const next = { ...prev, selectedHabitIds: nextIds, updatedAt: Date.now() };
      if (mode !== 'reconfigure') saveQuizDraft(next);
      return next;
    });
  };

  const toggleUnitSystem = (nextUnit: 'metric' | 'imperial') => {
    if (nextUnit === draft.unitSystem) return;
    playTap('xp');
    if (nextUnit === 'imperial') {
      const kg = Number(draft.weightInput);
      const cm = Number(draft.heightCmInput);
      const totalIn = Number.isFinite(cm) && cm > 0 ? Math.round(cm / 2.54) : 0;
      updateDraft({
        unitSystem: 'imperial',
        ...(Number.isFinite(kg) && kg > 0
          ? { weightInput: String(Math.round(kg * 2.20462 * 10) / 10) }
          : {}),
        ...(totalIn > 0
          ? {
              heightFeetInput: String(Math.floor(totalIn / 12)),
              heightInchesInput: String(totalIn % 12),
            }
          : {}),
      });
    } else {
      const lbs = Number(draft.weightInput);
      const ft = Number(draft.heightFeetInput || 0);
      const inches = Number(draft.heightInchesInput || 0);
      updateDraft({
        unitSystem: 'metric',
        ...(Number.isFinite(lbs) && lbs > 0
          ? { weightInput: String(Math.round((lbs / 2.20462) * 10) / 10) }
          : {}),
        ...(ft > 0 || inches > 0
          ? { heightCmInput: String(Math.round((ft * 12 + inches) * 2.54)) }
          : {}),
      });
    }
  };

  const validateAndAdvance = () => {
    setError(null);
    if (step === 1) {
      if (!draft.firstName.trim()) {
        setError(onbT.valEnterFirstName);
        return;
      }
      if (draft.age.trim() !== '' && parsedAge === null) {
        setError(onbT.valInvalidAge);
        return;
      }
      if (draft.weightInput.trim() !== '' && canonicalWeightKg === null) {
        setError(onbT.valInvalidWeight);
        return;
      }
      const hasHeightInput =
        draft.unitSystem === 'metric'
          ? draft.heightCmInput.trim() !== ''
          : draft.heightFeetInput.trim() !== '' || draft.heightInchesInput.trim() !== '';
      if (hasHeightInput && canonicalHeightCm === null) {
        setError(onbT.valInvalidHeight);
        return;
      }
    }

    if (step < totalSteps) {
      const nextStep = step + 1;
      if (mode === 'pre_signup' && nextStep === totalSteps) {
        saveQuizDraft({ ...draft, readyToSubmit: true });
        playTap('milestone');
      } else {
        playTap('habit');
      }
      setStep(nextStep);
    }
  };

  const handleBack = () => {
    setError(null);
    if (step > 1) {
      setStep((prev) => prev - 1);
    }
  };

  const submitAuthenticatedOnboarding = async (skipAll = false) => {
    setSaving(true);
    setError(null);
    const normalizedCreatorCode = normalizeReferralCode(draft.creatorCodeInput);
    const fullNameCombined = [draft.firstName.trim(), draft.lastName.trim()].filter(Boolean).join(' ').trim();

    try {
      const bodyPayload = skipAll
        ? {
            firstName: draft.firstName.trim(),
            lastName: draft.lastName.trim(),
            fullName: fullNameCombined,
            ...(normalizedCreatorCode
              ? { referredBy: normalizedCreatorCode, promoCode: normalizedCreatorCode }
              : {}),
            currency: draft.currency,
            preferredLanguage: language,
            timezone: detectBrowserTimeZone(),
            activePillars: draft.activePillars,
          }
        : buildOnboardingApiPayload(draft, language, resolvedReferralSource);

      const payload = await apiRequest<BootstrapPayload>('/api/onboarding', {
        method: 'POST',
        body: JSON.stringify(bodyPayload),
      });
      clearQuizDraft();
      setData(payload);

      if (!skipAll) {
        celebrate({
          xp: mode === 'reconfigure' ? 20 : 50,
          sound: 'goal',
          mood: 'crown',
          confetti: true,
          confettiPalette: 'gold',
          banner: true,
          label:
            mode === 'reconfigure'
              ? onbT.celebrateUpdatedLabel
              : onbT.celebratePersonalizedLabel,
          sublabel: onbT.celebrateSublabel,
        });
      }

      if (onClose) onClose();
    } catch (err: any) {
      setError(err?.message || onbT.valProfileSaveError);
    } finally {
      setSaving(false);
    }
  };

  const handleGoogleSignUpWithDraft = async () => {
    setSaving(true);
    setError(null);
    saveQuizDraft({ ...draft, readyToSubmit: true });
    try {
      await signInWithGoogle();
    } catch (err: any) {
      setError(err?.message || onbT.valGoogleConnectError);
      setSaving(false);
    }
  };

  const handleEmailSignUpWithDraft = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleanEmail = emailInput.trim();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setError(onbT.valInvalidEmail);
      return;
    }
    if (passwordInput.length < 6) {
      setError(onbT.valPasswordMin);
      return;
    }
    setSaving(true);
    saveQuizDraft({ ...draft, readyToSubmit: true });
    const fullNameCombined = [draft.firstName.trim(), draft.lastName.trim()].filter(Boolean).join(' ').trim();
    try {
      await signUpWithEmail(cleanEmail, passwordInput, fullNameCombined);
    } catch (err: any) {
      const code = String(err?.code || '');
      if (code === 'auth/email-already-in-use') {
        setError(onbT.valEmailInUse);
      } else if (code === 'auth/operation-not-allowed') {
        setError(onbT.valEmailDisabled);
      } else if (code === 'auth/weak-password') {
        setError(onbT.valWeakPassword);
      } else {
        setError(err?.message || onbT.valSignupGenericError);
      }
      setSaving(false);
    }
  };

  const handleFormKeyDown = (e: React.KeyboardEvent) => {
    if (
      e.key === 'Enter' &&
      (e.target as HTMLElement).tagName !== 'TEXTAREA' &&
      !(mode === 'pre_signup' && step === totalSteps)
    ) {
      e.preventDefault();
      if (step < totalSteps) {
        validateAndAdvance();
      } else {
        void submitAuthenticatedOnboarding(false);
      }
    }
  };

  const progressPercent = Math.round((step / totalSteps) * 100);
  const mascotMood = step === 3 ? 'crown' : step === 2 ? 'fire' : 'happy';

  const visibleHabitPresets = useMemo(
    () => STARTER_HABIT_PRESETS.filter((h) => draft.activePillars.includes(h.pillar)),
    [draft.activePillars]
  );

  return (
    <div className="min-h-[100dvh] bg-[#F8F7F4] text-[#161615] dark:bg-navy dark:text-ivory pt-[max(1.25rem,env(safe-area-inset-top))] sm:pt-[max(2.25rem,env(safe-area-inset-top))] pl-[max(0.875rem,env(safe-area-inset-left))] pr-[max(0.875rem,env(safe-area-inset-right))] pb-[calc(2rem+env(safe-area-inset-bottom))] flex flex-col justify-center">
      <div className="max-w-2xl w-full mx-auto">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <KairoMascot mood={mascotMood} size="sm" />
            <div className="min-w-0">
              <div className="font-display text-base sm:text-lg font-bold tracking-tight text-[#161615] dark:text-ivory truncate">
                Kairos Performance
              </div>
              <p className="text-xs text-[#6B6A64] dark:text-gray-soft tabular-nums">
                {onbT.headerSubtitle
                  .replace('{step}', String(step))
                  .replace('{total}', String(totalSteps))}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <select
              value={language}
              aria-label={onbT.languageAria}
              onChange={(e) => {
                const nextLang = e.target.value as AppLanguage;
                setLanguage(nextLang);
                const defaultSavingsNames = Object.values(GROWTH_SETTINGS_BUNDLES).map(
                  (bundle) => bundle.onboarding.defaultSavingsName
                );
                if (!draft.savingsName.trim() || defaultSavingsNames.includes(draft.savingsName)) {
                  updateDraft({
                    savingsName: getGrowthSettingsTranslations(nextLang).onboarding.defaultSavingsName,
                  });
                }
              }}
              className="min-h-[44px] sm:min-h-[40px] px-2.5 py-1 text-xs font-semibold rounded-lg border border-[#E4E2DC] bg-white text-[#161615] dark:border-[#27272A] dark:bg-[#18181B] dark:text-ivory focus:outline-none focus:border-teal-deep dark:focus:border-teal-muted"
            >
              {LANGUAGE_OPTIONS.map((opt) => (
                <option key={opt.code} value={opt.code}>
                  {opt.nativeLabel}
                </option>
              ))}
            </select>

            {mode === 'post_auth' && (
              <>
                <button
                  type="button"
                  onClick={() => void submitAuthenticatedOnboarding(true)}
                  disabled={saving}
                  className="min-h-[44px] px-2 text-xs font-medium text-[#6B6A64] hover:text-[#161615] dark:text-gray-soft dark:hover:text-ivory"
                >
                  {onbT.skipBtn}
                </button>
                <button
                  type="button"
                  onClick={logout}
                  className="min-h-[44px] px-2 text-xs font-medium text-[#6B6A64] hover:text-[#161615] dark:text-gray-soft dark:hover:text-ivory"
                >
                  {onbT.signOutBtn}
                </button>
              </>
            )}

            {(mode === 'pre_signup' || mode === 'reconfigure') && onClose && (
              <button
                type="button"
                onClick={onClose}
                aria-label={onbT.closeQuizAria}
                className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-[#6B6A64] hover:text-[#161615] hover:bg-[#ECEAE4] dark:text-gray-soft dark:hover:text-ivory dark:hover:bg-[#27272A]"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        <div
          onKeyDown={handleFormKeyDown}
          className="bg-white dark:bg-[#18181B] border border-[#E4E2DC] dark:border-[#27272A] rounded-2xl overflow-hidden"
        >
          <div className="w-full h-1.5 bg-[#ECEAE4] dark:bg-[#27272A]">
            <div
              className="h-full bg-teal-deep dark:bg-teal-muted transition-all duration-300 ease-out"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div className="p-5 sm:p-8 space-y-6">
            {error && (
              <div className="p-3 rounded-xl border border-[#B45309]/50 bg-amber-50 text-[#92400E] dark:border-[#FBBF24]/50 dark:bg-[#261F13] text-xs dark:text-[#FBBF24]">
                {error}
              </div>
            )}

            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={accessibility.reducedMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={accessibility.reducedMotion ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
              >
                {(step === 1 || step === 2) && (
                  <QuizSteps1To3
                    step={step}
                    draft={draft}
                    estimatedTargets={estimatedTargets}
                    visibleHabitPresets={visibleHabitPresets}
                    updateDraft={updateDraft}
                    playTap={playTap}
                    selectArchetype={selectArchetype}
                    togglePillar={togglePillar}
                    toggleUnitSystem={toggleUnitSystem}
                    toggleStarterHabit={toggleStarterHabit}
                  />
                )}

                {step === 3 && (
                  <QuizSteps4To7
                    step={3}
                    mode={mode}
                    draft={draft}
                    estimatedTargets={estimatedTargets}
                    visibleHabitPresets={visibleHabitPresets}
                    saving={saving}
                    emailInput={emailInput}
                    passwordInput={passwordInput}
                    showEmailForm={showEmailForm}
                    onEmailInputChange={setEmailInput}
                    onPasswordInputChange={setPasswordInput}
                    onShowEmailForm={() => setShowEmailForm(true)}
                    onGoogleSignUp={handleGoogleSignUpWithDraft}
                    onEmailSignUp={handleEmailSignUpWithDraft}
                    onSwitchToSignIn={onSwitchToSignIn}
                    updateDraft={updateDraft}
                    playTap={playTap}
                    toggleStarterHabit={toggleStarterHabit}
                  />
                )}
              </motion.div>
            </AnimatePresence>

            <div className="flex items-center justify-between gap-3 pt-4 border-t border-[#E4E2DC] dark:border-[#27272A]">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={handleBack}
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 min-h-[48px] px-4 py-2.5 rounded-xl text-sm font-medium text-[#5C5B56] hover:text-[#161615] hover:bg-[#F2F0EB] dark:text-[#A1A1AA] dark:hover:text-ivory dark:hover:bg-[#202024] transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>{onbT.backBtn}</span>
                </button>
              ) : (
                <div className="flex items-center gap-1.5 text-xs text-[#6B6A64] dark:text-gray-soft">
                  <Globe className="w-3.5 h-3.5" />
                  <span>{onbT.quizTag}</span>
                </div>
              )}

              {step < totalSteps ? (
                <button
                  type="button"
                  onClick={validateAndAdvance}
                  className="inline-flex items-center gap-2 min-h-[48px] px-6 py-3 rounded-xl bg-[#161615] text-white hover:bg-[#2C2C2A] dark:bg-ivory dark:text-navy dark:hover:bg-[#E4E4E7] text-sm font-semibold active:scale-[0.98] transition-all"
                >
                  <span>
                    {mode === 'pre_signup' && step === 2
                      ? onbT.saveCreateAccountBtn
                      : onbT.nextBtn}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : mode !== 'pre_signup' ? (
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void submitAuthenticatedOnboarding(false)}
                  className="inline-flex items-center gap-2 min-h-[48px] px-6 py-3 rounded-xl bg-teal-deep text-white hover:bg-[#0A624C] dark:bg-teal-muted dark:text-navy dark:hover:bg-[#25AA82] text-sm font-semibold active:scale-[0.98] transition-all disabled:opacity-60"
                >
                  <span>
                    {saving
                      ? onbT.savingBtn
                      : mode === 'reconfigure'
                        ? onbT.updatePlanBtn
                        : onbT.startPlanBtn}
                  </span>
                  <Check className="w-4 h-4" />
                </button>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
