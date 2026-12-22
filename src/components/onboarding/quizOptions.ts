import type React from 'react';
import {
  Brain,
  Compass,
  Dumbbell,
  Search,
  Sparkles,
  Target,
  Users,
  Video,
  Wallet,
} from 'lucide-react';
import {
  getGrowthSettingsTranslations,
  type GrowthSettingsTranslations,
} from '../../lib/i18n/bundles/growthSettings.ts';
import type { FocusArchetype } from '../../lib/onboarding/quizDraft.ts';
import type { AppLanguage, Pillar } from '../../types/domain.ts';

type ReferralOptionId = keyof GrowthSettingsTranslations['onboarding']['referrals'];
type FitnessGoalValue = keyof GrowthSettingsTranslations['onboarding']['fitnessGoals'];

export const REFERRAL_OPTIONS: ReadonlyArray<{
  id: ReferralOptionId;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'social_short', icon: Video },
  { id: 'youtube', icon: Video },
  { id: 'friend', icon: Users },
  { id: 'google', icon: Search },
  { id: 'ai_assistant', icon: Sparkles },
  { id: 'other', icon: Compass },
];

export const CURRENCY_OPTIONS = ['USD', 'MXN', 'EUR', 'COP', 'ARS', 'CLP', 'PEN', 'GBP', 'CAD'] as const;

export const ARCHETYPE_OPTIONS: Array<{
  id: FocusArchetype;
  pillars: Pillar[];
  defaultHabits: string[];
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: 'all_in_one',
    pillars: ['economic', 'physical', 'mental'],
    defaultHabits: ['hydrate_2l', 'track_spending', 'deep_focus'],
    icon: Target,
  },
  {
    id: 'body',
    pillars: ['physical', 'mental'],
    defaultHabits: ['hydrate_2l', 'train_move', 'protein_goal'],
    icon: Dumbbell,
  },
  {
    id: 'money',
    pillars: ['economic', 'mental'],
    defaultHabits: ['track_spending', 'no_impulse', 'deep_focus'],
    icon: Wallet,
  },
  {
    id: 'mind',
    pillars: ['mental', 'physical'],
    defaultHabits: ['deep_focus', 'read_20', 'sleep_schedule'],
    icon: Brain,
  },
];

export const FITNESS_GOAL_OPTIONS: ReadonlyArray<{ value: FitnessGoalValue }> = [
  { value: 'Build muscle' },
  { value: 'Lose fat & tone' },
  { value: 'Build strength & consistency' },
  { value: 'Improve cardiovascular fitness' },
];

export function resolveReferralLabel(
  choice: string,
  otherText: string,
  languageOrIsEs: AppLanguage | boolean = 'es'
): string {
  if (!choice) return '';
  const lang: AppLanguage =
    typeof languageOrIsEs === 'boolean' ? (languageOrIsEs ? 'es' : 'en') : languageOrIsEs;
  const onbT = getGrowthSettingsTranslations(lang).onboarding;
  if (choice === 'other') {
    return otherText.trim() || onbT.referralOtherFallback;
  }
  const found = REFERRAL_OPTIONS.find((opt) => opt.id === choice);
  return found ? onbT.referrals[found.id] : choice;
}
