import type { AppLanguage, Pillar } from '../../types/domain.ts';
import { getGrowthSettingsTranslations } from '../i18n/bundles/growthSettings.ts';
import { normalizeReferralCode, readPendingReferralCode } from '../retention/referrals.ts';
import { detectBrowserTimeZone } from '../utils/day.ts';
import { parseMoneyToCents } from '../utils/money.ts';

export type FocusArchetype = 'all_in_one' | 'body' | 'money' | 'mind';

export interface StarterHabitSelection {
  id: string;
  pillar: Pillar;
}

export interface OnboardingQuizDraft {
  focusArchetype: FocusArchetype;
  firstName: string;
  lastName: string;
  age: string;
  unitSystem: 'metric' | 'imperial';
  weightInput: string;
  heightCmInput: string;
  heightFeetInput: string;
  heightInchesInput: string;
  activePillars: Pillar[];
  currency: string;
  savingsName: string;
  savingsTarget: string;
  monthlyInvestment: string;
  fitnessGoal: string;
  weeklyWorkoutTarget: number;
  trainingExperience: string;
  availableEquipment: string;
  dietaryPreferences: string;
  sleepGoalHours: number;
  weeklyStudyTargetHours: number;
  weeklyWorkTargetHours: number;
  yearlyBooksGoal: number;
  selectedHabitIds: string[];
  referralChoice: string;
  referralOther: string;
  creatorCodeInput: string;
  readyToSubmit: boolean;
  updatedAt: number;
}

export const QUIZ_DRAFT_STORAGE_KEY = 'kairos_onboarding_quiz_draft_v1';

export const STARTER_HABIT_PRESETS: StarterHabitSelection[] = [
  { id: 'hydrate_2l', pillar: 'physical' },
  { id: 'train_move', pillar: 'physical' },
  { id: 'protein_goal', pillar: 'physical' },
  { id: 'track_spending', pillar: 'economic' },
  { id: 'no_impulse', pillar: 'economic' },
  { id: 'deep_focus', pillar: 'mental' },
  { id: 'read_20', pillar: 'mental' },
  { id: 'sleep_schedule', pillar: 'mental' },
];

export function createDefaultQuizDraft(language: AppLanguage = 'es'): OnboardingQuizDraft {
  const onbT = getGrowthSettingsTranslations(language).onboarding;
  return {
    focusArchetype: 'all_in_one',
    firstName: '',
    lastName: '',
    age: '',
    unitSystem: 'metric',
    weightInput: '',
    heightCmInput: '',
    heightFeetInput: '',
    heightInchesInput: '',
    activePillars: ['economic', 'physical', 'mental'],
    currency: 'USD',
    savingsName: onbT.defaultSavingsName,
    savingsTarget: '5000',
    monthlyInvestment: '300',
    fitnessGoal: 'Build strength & consistency',
    weeklyWorkoutTarget: 4,
    trainingExperience: 'Intermediate',
    availableEquipment: 'Full gym',
    dietaryPreferences: '',
    sleepGoalHours: 8,
    weeklyStudyTargetHours: 8,
    weeklyWorkTargetHours: 35,
    yearlyBooksGoal: 12,
    selectedHabitIds: ['hydrate_2l', 'track_spending', 'deep_focus'],
    referralChoice: '',
    referralOther: '',
    creatorCodeInput: readPendingReferralCode(),
    readyToSubmit: false,
    updatedAt: Date.now(),
  };
}

export function saveQuizDraft(draft: OnboardingQuizDraft): void {
  try {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(
      QUIZ_DRAFT_STORAGE_KEY,
      JSON.stringify({ ...draft, updatedAt: Date.now() })
    );
  } catch {
    // ignore storage quota failures
  }
}

export function readQuizDraft(): OnboardingQuizDraft | null {
  try {
    if (typeof window === 'undefined') return null;
    const raw = window.localStorage.getItem(QUIZ_DRAFT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<OnboardingQuizDraft>;
    if (!parsed || typeof parsed !== 'object') return null;
    // Discard stale drafts older than 24h
    if (typeof parsed.updatedAt === 'number' && Date.now() - parsed.updatedAt > 24 * 60 * 60 * 1000) {
      window.localStorage.removeItem(QUIZ_DRAFT_STORAGE_KEY);
      return null;
    }
    return {
      ...createDefaultQuizDraft(),
      ...parsed,
    };
  } catch {
    return null;
  }
}

export function clearQuizDraft(): void {
  try {
    if (typeof window === 'undefined') return;
    window.localStorage.removeItem(QUIZ_DRAFT_STORAGE_KEY);
  } catch {
    // ignore
  }
}

export function parseCanonicalBodyMetrics(draft: Pick<
  OnboardingQuizDraft,
  'age' | 'unitSystem' | 'weightInput' | 'heightCmInput' | 'heightFeetInput' | 'heightInchesInput'
>) {
  const ageNum = Number(draft.age);
  const parsedAge = Number.isInteger(ageNum) && ageNum >= 13 && ageNum <= 110 ? ageNum : null;

  let canonicalWeightKg: number | null = null;
  const wNum = Number(draft.weightInput);
  if (Number.isFinite(wNum) && wNum > 0) {
    const kg = draft.unitSystem === 'imperial' ? wNum / 2.20462 : wNum;
    if (kg >= 25 && kg <= 350) {
      canonicalWeightKg = Math.round(kg * 10) / 10;
    }
  }

  let canonicalHeightCm: number | null = null;
  if (draft.unitSystem === 'metric') {
    const hNum = Number(draft.heightCmInput);
    if (Number.isFinite(hNum) && hNum >= 80 && hNum <= 260) {
      canonicalHeightCm = Math.round(hNum * 10) / 10;
    }
  } else {
    const ft = Number(draft.heightFeetInput || 0);
    const inches = Number(draft.heightInchesInput || 0);
    if (Number.isFinite(ft) && Number.isFinite(inches) && (ft > 0 || inches > 0)) {
      const cm = (ft * 12 + inches) * 2.54;
      if (cm >= 80 && cm <= 260) {
        canonicalHeightCm = Math.round(cm * 10) / 10;
      }
    }
  }

  return { parsedAge, canonicalWeightKg, canonicalHeightCm };
}

export function computePersonalizedMacroTargets(params: {
  weightKg: number | null;
  heightCm: number | null;
  age: number | null;
  weeklyWorkoutTarget: number;
  fitnessGoal: string;
}) {
  if (!params.weightKg || !params.heightCm || !params.age) return null;
  const bmr = 10 * params.weightKg + 6.25 * params.heightCm - 5 * params.age - 40;
  const activityFactor = params.weeklyWorkoutTarget >= 5 ? 1.55 : params.weeklyWorkoutTarget >= 3 ? 1.42 : 1.28;
  let tdee = Math.round(bmr * activityFactor);
  const goalLower = params.fitnessGoal.toLowerCase();
  if (goalLower.includes('muscle')) {
    tdee += 250;
  } else if (goalLower.includes('fat') || goalLower.includes('lose') || goalLower.includes('manage body weight')) {
    tdee -= 300;
  }
  const calories = Math.min(4500, Math.max(1300, Math.round(tdee / 10) * 10));
  const protein = Math.min(320, Math.max(60, Math.round(params.weightKg * 1.8)));
  const fat = Math.min(180, Math.max(40, Math.round((calories * 0.27) / 9)));
  const carbs = Math.max(50, Math.round((calories - protein * 4 - fat * 9) / 4));
  return { calories, protein, carbs, fat };
}

export function buildOnboardingApiPayload(
  draft: OnboardingQuizDraft,
  language: AppLanguage,
  resolvedReferralSource: string
) {
  const onbT = getGrowthSettingsTranslations(language).onboarding;
  const { parsedAge, canonicalWeightKg, canonicalHeightCm } = parseCanonicalBodyMetrics(draft);
  const fullNameCombined = [draft.firstName.trim(), draft.lastName.trim()].filter(Boolean).join(' ').trim();
  const normalizedCreatorCode = normalizeReferralCode(draft.creatorCodeInput);

  const starterHabits = STARTER_HABIT_PRESETS.filter(
    (h) => draft.selectedHabitIds.includes(h.id) && draft.activePillars.includes(h.pillar)
  )
    .slice(0, 6)
    .map((h) => ({
      name: onbT.starterHabits[h.id as keyof typeof onbT.starterHabits] ?? h.id,
      pillar: h.pillar,
    }));

  return {
    firstName: draft.firstName.trim(),
    lastName: draft.lastName.trim(),
    fullName: fullNameCombined,
    age: parsedAge,
    heightCm: canonicalHeightCm,
    weightKg: canonicalWeightKg,
    weightUnit: draft.unitSystem === 'imperial' ? ('lbs' as const) : ('kg' as const),
    heightUnit: draft.unitSystem === 'imperial' ? ('in' as const) : ('cm' as const),
    referralSource: resolvedReferralSource,
    ...(normalizedCreatorCode
      ? { referredBy: normalizedCreatorCode, promoCode: normalizedCreatorCode }
      : {}),
    currency: draft.currency,
    preferredLanguage: language,
    timezone: detectBrowserTimeZone(),
    activePillars: draft.activePillars,
    fitnessGoal: draft.fitnessGoal,
    trainingExperience: draft.trainingExperience,
    availableEquipment: draft.availableEquipment,
    weeklyWorkoutTarget: draft.weeklyWorkoutTarget,
    dietaryPreferences: draft.dietaryPreferences.trim(),
    sleepGoalHours: draft.sleepGoalHours,
    weeklyStudyTargetHours: draft.weeklyStudyTargetHours,
    weeklyWorkTargetHours: draft.weeklyWorkTargetHours,
    yearlyBooksGoal: draft.yearlyBooksGoal,
    seedSampleGoal:
      draft.activePillars.includes('economic') && parseMoneyToCents(draft.savingsTarget) > 0
        ? {
            savingsName: draft.savingsName.trim() || onbT.defaultSavingsName,
            savingsTargetCents: parseMoneyToCents(draft.savingsTarget),
            monthlyInvestmentCents: Math.max(0, parseMoneyToCents(draft.monthlyInvestment)),
          }
        : undefined,
    starterHabits,
    awardWelcomeXp: true,
  };
}
