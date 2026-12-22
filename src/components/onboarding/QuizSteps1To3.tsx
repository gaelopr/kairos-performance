import React, { useState } from 'react';
import { Brain, Check, ChevronDown, Dumbbell, MessageSquare, Wallet } from 'lucide-react';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import { resolveIntlLocale } from '../../lib/utils/format.ts';
import {
  type FocusArchetype,
  type OnboardingQuizDraft,
  STARTER_HABIT_PRESETS,
} from '../../lib/onboarding/quizDraft.ts';
import type { Pillar } from '../../types/domain.ts';
import {
  ARCHETYPE_OPTIONS,
  CURRENCY_OPTIONS,
  FITNESS_GOAL_OPTIONS,
  REFERRAL_OPTIONS,
} from './quizOptions.ts';

interface QuizSteps1To3Props {
  step: 1 | 2;
  draft: OnboardingQuizDraft;
  estimatedTargets: { calories: number; protein: number; carbs: number; fat: number } | null;
  visibleHabitPresets: typeof STARTER_HABIT_PRESETS;
  updateDraft: (patch: Partial<OnboardingQuizDraft>, persist?: boolean) => void;
  playTap: (kind?: 'xp' | 'habit' | 'milestone' | 'goal') => void;
  selectArchetype: (archetypeId: FocusArchetype) => void;
  togglePillar: (p: Pillar) => void;
  toggleUnitSystem: (nextUnit: 'metric' | 'imperial') => void;
  toggleStarterHabit: (id: string) => void;
}

export const QuizSteps1To3: React.FC<QuizSteps1To3Props> = ({
  step,
  draft,
  estimatedTargets,
  visibleHabitPresets,
  updateDraft,
  playTap,
  selectArchetype,
  togglePillar,
  toggleUnitSystem,
  toggleStarterHabit,
}) => {
  const { language, t } = useAppPreferences();
  const onbT = t.growthSettings.onboarding;
  const intlLocale = resolveIntlLocale(language);
  const [showOptionalMetrics, setShowOptionalMetrics] = useState(false);
  const [showAttribution, setShowAttribution] = useState(Boolean(draft.creatorCodeInput || draft.referralChoice));

  // Step 1: Archetype, Active Pillars & Essentials
  if (step === 1) {
    return (
      <div className="space-y-5">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#161615] dark:text-ivory tracking-tight">
            {onbT.step1Title}
          </h1>
          <p className="text-sm text-[#6B6A64] dark:text-gray-soft mt-1">
            {onbT.step1Subtitle}
          </p>
        </div>

        {/* Name + Unit Toggle */}
        <div className="flex flex-col sm:flex-row sm:items-end gap-3">
          <label className="flex-1 block">
            <span className="text-xs font-medium text-[#5C5B56] dark:text-[#A1A1AA]">
              {onbT.firstNameLabel}
            </span>
            <input
              type="text"
              autoFocus
              value={draft.firstName}
              onChange={(e) => updateDraft({ firstName: e.target.value })}
              placeholder={onbT.firstNamePlaceholder}
              maxLength={60}
              className="mt-1 w-full min-h-[46px] px-3.5 py-2.5 text-sm border border-[#E4E2DC] dark:border-[#2E2E34] bg-[#F8F7F4] dark:bg-navy rounded-xl focus:outline-none focus:border-teal-deep dark:focus:border-teal-muted"
            />
          </label>
          <div className="inline-flex self-start p-1 rounded-xl border border-[#E4E2DC] dark:border-[#27272A] bg-[#F2F0EB] dark:bg-navy shrink-0">
            <button
              type="button"
              onClick={() => toggleUnitSystem('metric')}
              className={`min-h-[44px] sm:min-h-[38px] px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                draft.unitSystem === 'metric'
                  ? 'bg-white text-[#161615] shadow-xs dark:bg-[#27272A] dark:text-ivory'
                  : 'text-[#6B6A64] dark:text-gray-soft'
              }`}
            >
              kg · cm
            </button>
            <button
              type="button"
              onClick={() => toggleUnitSystem('imperial')}
              className={`min-h-[44px] sm:min-h-[38px] px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                draft.unitSystem === 'imperial'
                  ? 'bg-white text-[#161615] shadow-xs dark:bg-[#27272A] dark:text-ivory'
                  : 'text-[#6B6A64] dark:text-gray-soft'
              }`}
            >
              lbs · ft/in
            </button>
          </div>
        </div>

        {/* Archetype Selection */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {ARCHETYPE_OPTIONS.map((opt) => {
            const selected = draft.focusArchetype === opt.id;
            const Icon = opt.icon;
            const copy = onbT.archetypes[opt.id];
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => selectArchetype(opt.id)}
                className={`text-left p-3.5 min-h-[82px] rounded-xl border transition-all active:scale-[0.99] ${
                  selected
                    ? 'border-teal-deep bg-[#E8F5F0]/70 dark:border-teal-muted dark:bg-[#192823]'
                    : 'border-[#E4E2DC] bg-[#F8F7F4] hover:bg-[#F0EEE8] dark:border-[#27272A] dark:bg-navy dark:hover:bg-[#1C1C20]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        selected ? 'text-teal-deep dark:text-teal-muted' : 'text-[#6B6A64] dark:text-gray-soft'
                      }`}
                    />
                    <span className="font-display text-sm font-semibold text-[#161615] dark:text-ivory">
                      {copy.title}
                    </span>
                  </div>
                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center border shrink-0 ${
                      selected
                        ? 'bg-teal-deep border-teal-deep text-white dark:bg-teal-muted dark:border-teal-muted dark:text-navy'
                        : 'border-[#C9C6BE] dark:border-[#3F3F46]'
                    }`}
                  >
                    {selected && <Check className="w-3 h-3" />}
                  </span>
                </div>
                <p className="text-xs text-[#6B6A64] dark:text-gray-soft mt-1 leading-snug">
                  {copy.desc}
                </p>
              </button>
            );
          })}
        </div>

        {/* Active Pillars */}
        <div className="pt-2 border-t border-[#E4E2DC] dark:border-[#27272A]">
          <div className="text-xs font-medium text-[#5C5B56] dark:text-[#A1A1AA] mb-2">
            {onbT.activePillarsLabel}
          </div>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: 'physical' as Pillar, label: onbT.pillarBody, icon: Dumbbell },
                { id: 'economic' as Pillar, label: onbT.pillarMoney, icon: Wallet },
                { id: 'mental' as Pillar, label: onbT.pillarMind, icon: Brain },
              ] as const
            ).map((pillar) => {
              const active = draft.activePillars.includes(pillar.id);
              const Icon = pillar.icon;
              return (
                <button
                  key={pillar.id}
                  type="button"
                  onClick={() => togglePillar(pillar.id)}
                  className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                    active
                      ? 'border-teal-deep bg-[#E8F5F0]/80 text-teal-deep dark:border-teal-muted dark:bg-[#192823] dark:text-teal-muted'
                      : 'border-[#E4E2DC] bg-[#F8F7F4] text-[#6B6A64] dark:border-[#27272A] dark:bg-navy dark:text-gray-soft'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{pillar.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Collapsible Optional Body Stats for Personalized Calorie Targets */}
        <div className="pt-1">
          <button
            type="button"
            onClick={() => setShowOptionalMetrics((v) => !v)}
            className="min-h-[44px] sm:min-h-[36px] text-xs font-medium text-[#5C5B56] dark:text-[#A1A1AA] hover:text-[#161615] dark:hover:text-ivory inline-flex items-center gap-1.5"
          >
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform ${showOptionalMetrics ? 'rotate-180' : ''}`}
            />
            <span>{onbT.step2Title}</span>
          </button>

          {showOptionalMetrics && (
            <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 rounded-xl border border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4] dark:bg-navy">
              <label className="block">
                <span className="text-xs font-medium text-[#5C5B56] dark:text-[#A1A1AA]">
                  {onbT.ageLabel}
                </span>
                <input
                  type="number"
                  min={13}
                  max={110}
                  value={draft.age}
                  onChange={(e) => updateDraft({ age: e.target.value })}
                  placeholder="26"
                  className="mt-1 w-full min-h-[44px] px-3 py-2 text-sm font-semibold tabular-nums border border-[#E4E2DC] dark:border-[#2E2E34] bg-white dark:bg-[#18181B] rounded-xl"
                />
              </label>

              <label className="block">
                <span className="text-xs font-medium text-[#5C5B56] dark:text-[#A1A1AA]">
                  {onbT.weightLabel.replace('{unit}', draft.unitSystem === 'metric' ? 'kg' : 'lbs')}
                </span>
                <input
                  type="number"
                  step="0.1"
                  min={25}
                  max={770}
                  value={draft.weightInput}
                  onChange={(e) => updateDraft({ weightInput: e.target.value })}
                  placeholder={draft.unitSystem === 'metric' ? '72' : '160'}
                  className="mt-1 w-full min-h-[44px] px-3 py-2 text-sm font-semibold tabular-nums border border-[#E4E2DC] dark:border-[#2E2E34] bg-white dark:bg-[#18181B] rounded-xl"
                />
              </label>

              {draft.unitSystem === 'metric' ? (
                <label className="block">
                  <span className="text-xs font-medium text-[#5C5B56] dark:text-[#A1A1AA]">
                    {onbT.heightCmLabel}
                  </span>
                  <input
                    type="number"
                    step="0.5"
                    min={80}
                    max={260}
                    value={draft.heightCmInput}
                    onChange={(e) => updateDraft({ heightCmInput: e.target.value })}
                    placeholder="175"
                    className="mt-1 w-full min-h-[44px] px-3 py-2 text-sm font-semibold tabular-nums border border-[#E4E2DC] dark:border-[#2E2E34] bg-white dark:bg-[#18181B] rounded-xl"
                  />
                </label>
              ) : (
                <div>
                  <span className="text-xs font-medium text-[#5C5B56] dark:text-[#A1A1AA] block">
                    {onbT.heightFtInLabel}
                  </span>
                  <div className="mt-1 grid grid-cols-2 gap-1.5">
                    <input
                      type="number"
                      min={3}
                      max={8}
                      value={draft.heightFeetInput}
                      onChange={(e) => updateDraft({ heightFeetInput: e.target.value })}
                      placeholder="5 ft"
                      className="w-full min-h-[44px] px-2.5 py-2 text-sm font-semibold tabular-nums border border-[#E4E2DC] dark:border-[#2E2E34] bg-white dark:bg-[#18181B] rounded-xl"
                    />
                    <input
                      type="number"
                      min={0}
                      max={11}
                      value={draft.heightInchesInput}
                      onChange={(e) => updateDraft({ heightInchesInput: e.target.value })}
                      placeholder="9 in"
                      className="w-full min-h-[44px] px-2.5 py-2 text-sm font-semibold tabular-nums border border-[#E4E2DC] dark:border-[#2E2E34] bg-white dark:bg-[#18181B] rounded-xl"
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {estimatedTargets && (
            <div className="mt-2.5 rounded-xl border border-teal-deep/30 bg-[#E8F5F0]/50 dark:border-teal-muted/30 dark:bg-[#192823] px-4 py-2.5 flex items-center justify-between gap-2 text-xs">
              <span className="text-teal-deep dark:text-teal-muted font-medium">
                {onbT.liveBaselineLabel}
              </span>
              <span className="font-mono font-semibold tabular-nums text-[#161615] dark:text-ivory">
                {estimatedTargets.calories} kcal · {estimatedTargets.protein}g P
              </span>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Step 2: Pillar Targets & Starter Habits
  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#161615] dark:text-ivory tracking-tight">
          {draft.firstName.trim()
            ? onbT.step3TitleNamed.replace('{name}', draft.firstName.trim())
            : onbT.step4Title}
        </h1>
        <p className="text-sm text-[#6B6A64] dark:text-gray-soft mt-1">
          {onbT.step4Subtitle}
        </p>
      </div>

      {draft.activePillars.includes('physical') && (
        <div className="space-y-3 p-4 rounded-xl border border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4] dark:bg-navy">
          <div className="grid grid-cols-2 gap-2">
            {FITNESS_GOAL_OPTIONS.map((goal) => {
              const selected = draft.fitnessGoal === goal.value;
              const copy = onbT.fitnessGoals[goal.value];
              return (
                <button
                  key={goal.value}
                  type="button"
                  onClick={() => {
                    playTap('xp');
                    updateDraft({ fitnessGoal: goal.value });
                  }}
                  className={`text-left p-3 min-h-[58px] rounded-xl border transition-colors ${
                    selected
                      ? 'border-teal-deep bg-[#E8F5F0]/70 dark:border-teal-muted dark:bg-[#192823]'
                      : 'border-[#E4E2DC] bg-white hover:bg-[#F0EEE8] dark:border-[#27272A] dark:bg-[#18181B]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="text-xs sm:text-sm font-semibold text-[#161615] dark:text-ivory">
                      {copy.label}
                    </span>
                    {selected && <Check className="w-3.5 h-3.5 text-teal-deep dark:text-teal-muted shrink-0" />}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div>
              <span className="text-[11px] font-medium text-[#5C5B56] dark:text-[#A1A1AA] block mb-1.5">
                {onbT.workoutsPerWeek}
              </span>
              <div className="grid grid-cols-5 gap-1.5">
                {[2, 3, 4, 5, 6].map((days) => (
                  <button
                    key={days}
                    type="button"
                    onClick={() => {
                      playTap('xp');
                      updateDraft({ weeklyWorkoutTarget: days });
                    }}
                    className={`min-h-[40px] rounded-lg border text-xs font-semibold tabular-nums transition-colors ${
                      draft.weeklyWorkoutTarget === days
                        ? 'border-[#161615] bg-[#161615] text-white dark:border-ivory dark:bg-ivory dark:text-navy'
                        : 'border-[#E4E2DC] bg-white text-[#5C5B56] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#A1A1AA]'
                    }`}
                  >
                    {days}d
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="text-[11px] font-medium text-[#5C5B56] dark:text-[#A1A1AA] block mb-1.5">
                {onbT.availableEquipment}
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {(['Full gym', 'Home dumbbells', 'Bodyweight'] as const).map((eq) => (
                  <button
                    key={eq}
                    type="button"
                    onClick={() => updateDraft({ availableEquipment: eq })}
                    className={`min-h-[40px] px-1.5 rounded-lg border text-[11px] font-medium truncate transition-colors ${
                      draft.availableEquipment === eq
                        ? 'border-teal-deep bg-[#E8F5F0]/80 text-teal-deep dark:border-teal-muted dark:bg-[#192823] dark:text-teal-muted'
                        : 'border-[#E4E2DC] bg-white text-[#5C5B56] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#A1A1AA]'
                    }`}
                  >
                    {onbT.equipment[eq]}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {draft.activePillars.includes('economic') && (
        <div className="space-y-2.5 p-4 rounded-xl border border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4] dark:bg-navy">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#15803D] dark:text-[#4ADE80]">
              {onbT.initialFinancialGoal}
            </span>
            <select
              value={draft.currency}
              onChange={(e) => updateDraft({ currency: e.target.value })}
              aria-label={onbT.currencyAria}
              className="min-h-[38px] px-2.5 py-1 text-xs font-semibold border border-[#E4E2DC] dark:border-[#2E2E34] bg-white dark:bg-[#18181B] rounded-lg"
            >
              {CURRENCY_OPTIONS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              type="text"
              value={draft.savingsName}
              onChange={(e) => updateDraft({ savingsName: e.target.value })}
              placeholder={onbT.defaultSavingsName}
              className="w-full min-h-[42px] px-3 py-2 text-sm border border-[#E4E2DC] dark:border-[#2E2E34] bg-white dark:bg-[#18181B] rounded-xl"
            />
            <div className="flex items-center gap-1.5">
              {['1000', '5000', '10000'].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    playTap('xp');
                    updateDraft({ savingsTarget: preset });
                  }}
                  className={`flex-1 min-h-[42px] px-2 rounded-xl border text-xs font-semibold tabular-nums transition-colors ${
                    draft.savingsTarget === preset
                      ? 'border-[#15803D] bg-[#E8F5EC] text-[#15803D] dark:border-[#4ADE80] dark:bg-[#16271D] dark:text-[#4ADE80]'
                      : 'border-[#E4E2DC] bg-white text-[#5C5B56] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#A1A1AA]'
                  }`}
                >
                  ${Number(preset).toLocaleString(intlLocale)}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {draft.activePillars.includes('mental') && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <span className="text-xs font-medium text-[#2563EB] dark:text-[#60A5FA] block mb-1.5">
              {onbT.sleepTargetLabel}
            </span>
            <div className="grid grid-cols-4 gap-1.5">
              {[7, 7.5, 8, 9].map((hrs) => (
                <button
                  key={hrs}
                  type="button"
                  onClick={() => {
                    playTap('xp');
                    updateDraft({ sleepGoalHours: hrs });
                  }}
                  className={`min-h-[42px] rounded-xl border text-xs font-semibold tabular-nums transition-colors ${
                    draft.sleepGoalHours === hrs
                      ? 'border-[#2563EB] bg-[#EFF6FF] text-[#2563EB] dark:border-[#60A5FA] dark:bg-[#17253B] dark:text-[#60A5FA]'
                      : 'border-[#E4E2DC] bg-[#F8F7F4] text-[#5C5B56] dark:border-[#27272A] dark:bg-navy dark:text-[#A1A1AA]'
                  }`}
                >
                  {hrs}h
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="text-xs font-medium text-[#5C5B56] dark:text-[#A1A1AA] block mb-1.5">
              {onbT.weeklyFocusLabel}
            </span>
            <div className="grid grid-cols-4 gap-1.5">
              {[5, 10, 15, 20].map((hrs) => (
                <button
                  key={hrs}
                  type="button"
                  onClick={() => {
                    playTap('xp');
                    updateDraft({ weeklyStudyTargetHours: hrs });
                  }}
                  className={`min-h-[42px] rounded-xl border text-xs font-semibold tabular-nums transition-colors ${
                    draft.weeklyStudyTargetHours === hrs
                      ? 'border-[#161615] bg-[#161615] text-white dark:border-ivory dark:bg-ivory dark:text-navy'
                      : 'border-[#E4E2DC] bg-[#F8F7F4] text-[#5C5B56] dark:border-[#27272A] dark:bg-navy dark:text-[#A1A1AA]'
                  }`}
                >
                  {hrs}h
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <div>
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="text-xs font-medium text-[#5C5B56] dark:text-[#A1A1AA]">
            {onbT.starterHabitsLabel}
          </span>
          <span className="text-xs font-mono tabular-nums text-teal-deep dark:text-teal-muted">
            {draft.selectedHabitIds.length}/6
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {visibleHabitPresets.map((habit) => {
            const checked = draft.selectedHabitIds.includes(habit.id);
            const habitName = onbT.starterHabits[habit.id as keyof typeof onbT.starterHabits] ?? habit.id;
            return (
              <button
                key={habit.id}
                type="button"
                onClick={() => toggleStarterHabit(habit.id)}
                className={`min-h-[44px] px-3 py-2 rounded-xl border text-left flex items-center justify-between gap-2 transition-colors ${
                  checked
                    ? 'border-teal-deep bg-[#E8F5F0]/70 dark:border-teal-muted dark:bg-[#192823]'
                    : 'border-[#E4E2DC] bg-[#F8F7F4] hover:bg-[#F0EEE8] dark:border-[#27272A] dark:bg-navy dark:hover:bg-[#1C1C20]'
                }`}
              >
                <span className="text-xs sm:text-sm font-medium text-[#161615] dark:text-ivory truncate">
                  {habitName}
                </span>
                <span
                  className={`w-5 h-5 rounded flex items-center justify-center border shrink-0 ${
                    checked
                      ? 'bg-teal-deep border-teal-deep text-white dark:bg-teal-muted dark:border-teal-muted dark:text-navy'
                      : 'border-[#C9C6BE] dark:border-[#3F3F46]'
                  }`}
                >
                  {checked && <Check className="w-3.5 h-3.5" />}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Collapsible Creator Code / Referral Source */}
      <div className="pt-1">
        <button
          type="button"
          onClick={() => setShowAttribution((v) => !v)}
          className="min-h-[40px] text-xs font-medium text-[#5C5B56] dark:text-[#A1A1AA] hover:text-[#161615] dark:hover:text-ivory inline-flex items-center gap-1.5"
        >
          <ChevronDown
            className={`w-3.5 h-3.5 transition-transform ${showAttribution ? 'rotate-180' : ''}`}
          />
          <span>{onbT.creatorCodeLabel}</span>
        </button>

        {showAttribution && (
          <div className="mt-2.5 p-3.5 rounded-xl border border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4] dark:bg-navy space-y-3">
            <input
              type="text"
              maxLength={40}
              value={draft.creatorCodeInput}
              onChange={(e) => updateDraft({ creatorCodeInput: e.target.value.toUpperCase() })}
              placeholder={onbT.creatorCodePlaceholder}
              className="w-full min-h-[44px] px-3.5 py-2 text-sm font-mono uppercase border border-[#E4E2DC] dark:border-[#2E2E34] bg-white dark:bg-[#18181B] rounded-xl"
            />
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {REFERRAL_OPTIONS.map((opt) => {
                const selected = draft.referralChoice === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      playTap('xp');
                      updateDraft({ referralChoice: opt.id });
                    }}
                    className={`min-h-[40px] px-2.5 py-1.5 rounded-lg border text-xs font-medium truncate transition-colors ${
                      selected
                        ? 'border-teal-deep bg-[#E8F5F0]/70 text-teal-deep dark:border-teal-muted dark:bg-[#192823] dark:text-teal-muted'
                        : 'border-[#E4E2DC] bg-white text-[#5C5B56] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#A1A1AA]'
                    }`}
                  >
                    {onbT.referrals[opt.id]}
                  </button>
                );
              })}
            </div>
            {draft.referralChoice === 'other' && (
              <label className="block">
                <span className="text-[11px] font-medium text-[#5C5B56] dark:text-[#A1A1AA] flex items-center gap-1">
                  <MessageSquare className="w-3 h-3" />
                  {onbT.whereFoundLabel}
                </span>
                <input
                  type="text"
                  maxLength={100}
                  value={draft.referralOther}
                  onChange={(e) => updateDraft({ referralOther: e.target.value })}
                  placeholder={onbT.whereFoundPlaceholder}
                  className="mt-1 w-full min-h-[42px] px-3 py-2 text-sm border border-[#E4E2DC] dark:border-[#2E2E34] bg-white dark:bg-[#18181B] rounded-xl"
                />
              </label>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
