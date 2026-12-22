import React, { useEffect, useRef, useState } from 'react';
import { PersonalizationQuiz, resolveReferralLabel } from '../components/onboarding/PersonalizationQuiz.tsx';
import { KairoMascot } from '../components/gamification/KairoMascot.tsx';
import { useAuth } from '../contexts/AuthContext.tsx';
import { useAppPreferences } from '../contexts/AppPreferencesContext.tsx';
import { useConfetti } from '../contexts/ConfettiContext.tsx';
import { apiRequest } from '../lib/api.ts';
import { buildOnboardingApiPayload, clearQuizDraft, readQuizDraft } from '../lib/onboarding/quizDraft.ts';
import type { BootstrapPayload } from '../types/domain.ts';

export const OnboardingPage: React.FC = () => {
  const { setData } = useAuth();
  const { language, t } = useAppPreferences();
  const { celebrate } = useConfetti();
  const onbT = t.growthSettings.onboarding;

  const autoAppliedRef = useRef(false);
  const [autoApplying, setAutoApplying] = useState<boolean>(() => Boolean(readQuizDraft()?.readyToSubmit));
  const [autoError, setAutoError] = useState<string | null>(null);

  useEffect(() => {
    const saved = readQuizDraft();
    if (!saved?.readyToSubmit || autoAppliedRef.current) {
      setAutoApplying(false);
      return;
    }
    autoAppliedRef.current = true;
    setAutoApplying(true);

    const referralLabel = resolveReferralLabel(saved.referralChoice, saved.referralOther, language);
    const bodyPayload = buildOnboardingApiPayload(saved, language, referralLabel);

    apiRequest<BootstrapPayload>('/api/onboarding', {
      method: 'POST',
      body: JSON.stringify(bodyPayload),
    })
      .then((payload) => {
        clearQuizDraft();
        setData(payload);
        celebrate({
          xp: 50,
          sound: 'goal',
          mood: 'crown',
          confetti: true,
          confettiPalette: 'gold',
          banner: true,
          label: onbT.celebratePersonalizedLabel,
          sublabel: onbT.celebrateSublabel,
        });
      })
      .catch((err: any) => {
        setAutoError(err?.message || onbT.autoApplyingFallbackError);
        setAutoApplying(false);
      });
  }, [celebrate, language, onbT, setData]);

  if (autoApplying && !autoError) {
    return (
      <div className="min-h-[100dvh] bg-[#F8F7F4] dark:bg-navy flex items-center justify-center pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] pl-[max(1.5rem,env(safe-area-inset-left))] pr-[max(1.5rem,env(safe-area-inset-right))]">
        <div className="max-w-sm w-full bg-white dark:bg-[#18181B] border border-[#E4E2DC] dark:border-[#27272A] rounded-2xl p-6 text-center space-y-3">
          <div className="flex justify-center">
            <KairoMascot mood="crown" size="lg" />
          </div>
          <h1 className="font-display text-lg font-bold text-[#161615] dark:text-ivory">
            {onbT.autoApplyingTitle}
          </h1>
          <p className="text-xs text-[#6B6A64] dark:text-gray-soft">
            {onbT.autoApplyingSubtitle}
          </p>
        </div>
      </div>
    );
  }

  return <PersonalizationQuiz mode="post_auth" />;
};
