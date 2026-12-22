import React, { useEffect, useRef, useState } from 'react';
import { Accessibility, CreditCard, Crown, Download, ExternalLink, Globe, MessageSquarePlus, Monitor, Moon, RotateCcw, ShieldCheck, Sparkles, Sun, Upload } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext.tsx';
import { DEFAULT_ACCESSIBILITY, useAppPreferences } from '../contexts/AppPreferencesContext.tsx';
import { useBilling } from '../contexts/BillingContext.tsx';
import { apiRequest, authorizedFetch } from '../lib/api.ts';
import { auth } from '../lib/firebase.ts';
import { openStoreSubscriptionSettings } from '../lib/billing/capacitorBilling.ts';
import {
  formatUsd,
  FREE_MAX_ACTIVE_GOALS_PER_PILLAR,
  FREE_MAX_CUSTOM_FOODS,
  FREE_MAX_CUSTOM_RECIPES,
  FREE_MAX_HABITS_TOTAL,
  getRemainingTrialDays,
  isFreeTrialEligible,
  KAIROS_PRICING,
} from '../lib/billing/plans.ts';
import { LANGUAGE_OPTIONS } from '../lib/i18n/translations.ts';
import { Panel, SectionTitle } from '../components/ui/Primitives.tsx';
import { NatureThemeSwitcher } from '../components/layout/NatureThemeSwitcher.tsx';
import { MobileAppDownloadOptions } from '../components/pwa/PWAInstallButton.tsx';
import { SandboxCredentialsGuide } from '../components/billing/SandboxCredentialsGuide.tsx';
import { AffiliateProgram } from '../components/settings/AffiliateProgram.tsx';
import { BiometricSecurityPanel } from '../components/settings/BiometricSecurityPanel.tsx';
import { RemindersPanel } from '../components/settings/RemindersPanel.tsx';
import { AdminLaunchPanel } from '../components/settings/AdminLaunchPanel.tsx';
import { openLegalSheet } from '../components/legal/LegalQuickSheet.tsx';
import { openFeedbackModal } from '../components/support/FeedbackModal.tsx';
import { LAUNCH_COPY } from '../lib/launch/launchCopy.ts';
import { PersonalizationQuiz } from '../components/onboarding/PersonalizationQuiz.tsx';
import { buildFriendInviteUrl, normalizeUsername } from '../lib/retention/referrals.ts';
import { resolveIntlLocale } from '../lib/utils/format.ts';
import { centsToDecimalString } from '../lib/utils/money.ts';
import type { AccessibilitySettings, AppLanguage, BootstrapPayload, Pillar, ThemeMode, WorkspacePatch } from '../types/domain.ts';

function downloadCsv(filename: string, headers: string[], rows: Array<Array<string | number | boolean | null | undefined>>) {
  const escapeCell = (val: string | number | boolean | null | undefined) => {
    const str = String(val ?? '');
    if (/[",\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csv = [headers.map(escapeCell).join(','), ...rows.map((r) => r.map(escapeCell).join(','))].join('\n');
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export const SettingsPage: React.FC = () => {
  const { data, setData, applyWorkspacePatch, logout } = useAuth();
  const { language, setLanguage, accessibility, setAccessibility, themeMode, systemTheme, t } = useAppPreferences();
  const sx = t.growthSettings.settingsExtra;
  const {
    platform,
    isNativeMobile,
    billingBusy,
    billingBusySource,
    billingNotice,
    billingError,
    openPaywall,
    startFreeTrial,
    cancelPayPalSubscription,
    openCustomerPortal,
    restorePurchases,
  } = useBilling();

  const [firstName, setFirstName] = useState(
    data?.profile.firstName || (data?.profile.fullName ? data.profile.fullName.split(/\s+/)[0] : '') || ''
  );
  const [lastName, setLastName] = useState(
    data?.profile.lastName ||
      (data?.profile.fullName ? data.profile.fullName.split(/\s+/).slice(1).join(' ') : '') ||
      ''
  );
  const [username, setUsername] = useState(data?.profile.username || '');
  const [age, setAge] = useState(data?.profile.age ? String(data.profile.age) : '');
  const [heightCm, setHeightCm] = useState(data?.profile.heightCm ? String(data.profile.heightCm) : '');
  const [currency, setCurrency] = useState(data?.profile.currency || 'USD');
  const [weightUnit, setWeightUnit] = useState<'kg' | 'lbs'>(
    data?.preferences.weightUnit === 'lbs' ? 'lbs' : 'kg'
  );
  const [heightUnit, setHeightUnit] = useState<'cm' | 'in'>(
    data?.preferences.heightUnit === 'in' ? 'in' : 'cm'
  );
  const [activePillars, setActivePillars] = useState<Pillar[]>(
    data?.profile.activePillars || ['economic', 'physical', 'mental']
  );
  const [sleepGoal, setSleepGoal] = useState(data?.preferences.sleepGoalHours ?? 8);
  const [workoutTarget, setWorkoutTarget] = useState(data?.preferences.weeklyWorkoutTarget ?? 4);
  const [studyTarget, setStudyTarget] = useState(data?.preferences.weeklyStudyTargetHours ?? 10);
  const [calorieTarget, setCalorieTarget] = useState(data?.preferences.dailyCalorieTarget ?? 2200);
  const [proteinTarget, setProteinTarget] = useState(data?.preferences.dailyProteinTarget ?? 140);
  const [carbsTarget, setCarbsTarget] = useState(data?.preferences.dailyCarbsTarget ?? 240);
  const [fatTarget, setFatTarget] = useState(data?.preferences.dailyFatTarget ?? 70);
  const [dietaryPrefs, setDietaryPrefs] = useState(data?.preferences.dietaryPreferences || '');
  const [allergies, setAllergies] = useState(data?.preferences.allergies || '');

  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [dataNotice, setDataNotice] = useState<string | null>(null);
  const [confirmResetScope, setConfirmResetScope] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [confirmCancelPayPal, setConfirmCancelPayPal] = useState(false);
  const [showQuiz, setShowQuiz] = useState(false);
  const importInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!data) return;
    setFirstName(
      data.profile.firstName || (data.profile.fullName ? data.profile.fullName.split(/\s+/)[0] : '') || ''
    );
    setLastName(
      data.profile.lastName ||
        (data.profile.fullName ? data.profile.fullName.split(/\s+/).slice(1).join(' ') : '') ||
        ''
    );
    setUsername(data.profile.username || '');
    setAge(data.profile.age ? String(data.profile.age) : '');
    setHeightCm(data.profile.heightCm ? String(data.profile.heightCm) : '');
    setCurrency(data.profile.currency || 'USD');
    setWeightUnit(data.preferences.weightUnit === 'lbs' ? 'lbs' : 'kg');
    setHeightUnit(data.preferences.heightUnit === 'in' ? 'in' : 'cm');
    setActivePillars(data.profile.activePillars || ['economic', 'physical', 'mental']);
    setSleepGoal(data.preferences.sleepGoalHours ?? 8);
    setWorkoutTarget(data.preferences.weeklyWorkoutTarget ?? 4);
    setStudyTarget(data.preferences.weeklyStudyTargetHours ?? 10);
    setCalorieTarget(data.preferences.dailyCalorieTarget ?? 2200);
    setProteinTarget(data.preferences.dailyProteinTarget ?? 140);
    setCarbsTarget(data.preferences.dailyCarbsTarget ?? 240);
    setFatTarget(data.preferences.dailyFatTarget ?? 70);
    setDietaryPrefs(data.preferences.dietaryPreferences || '');
    setAllergies(data.preferences.allergies || '');
  }, [data?.profile, data?.preferences]);

  if (!data) return null;

  if (showQuiz) {
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-[#F8F7F4] dark:bg-navy pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)]">
        <PersonalizationQuiz mode="reconfigure" onClose={() => setShowQuiz(false)} />
      </div>
    );
  }

  const togglePillar = (p: Pillar) => {
    setActivePillars((prev) =>
      prev.includes(p) ? (prev.length === 1 ? prev : prev.filter((x) => x !== p)) : [...prev, p]
    );
  };

  const handleLanguageChange = async (nextLang: AppLanguage) => {
    setLanguage(nextLang);
    setSavedNotice(null);
    try {
      const updated = await apiRequest<WorkspacePatch>('/api/settings', {
        method: 'PATCH',
        body: JSON.stringify({
          profile: { preferredLanguage: nextLang },
        }),
      });
      applyWorkspacePatch(updated);
      setSavedNotice(t.settings.savedNotice);
    } catch {
      // local language preference remains active even if offline
    }
  };

  const handleAccessibilityUpdate = async (patch: Partial<AccessibilitySettings>) => {
    const next: AccessibilitySettings = { ...DEFAULT_ACCESSIBILITY, ...accessibility, ...patch };
    setAccessibility(next);
    try {
      const updated = await apiRequest<WorkspacePatch>('/api/settings', {
        method: 'PATCH',
        body: JSON.stringify({
          preferences: { accessibilitySettings: next },
        }),
      });
      applyWorkspacePatch(updated);
    } catch {
      // applied immediately via local state
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedNotice(null);
    setSaveError(null);
    try {
      const parsedAgeNum = age.trim() === '' ? null : Number(age);
      const parsedHeightNum = heightCm.trim() === '' ? null : Number(heightCm);
      const updated = await apiRequest<WorkspacePatch>('/api/settings', {
        method: 'PATCH',
        body: JSON.stringify({
          profile: {
            ...(normalizeUsername(username).length >= 3 ? { username: normalizeUsername(username) } : {}),
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            fullName: [firstName.trim(), lastName.trim()].filter(Boolean).join(' ').trim(),
            ...(parsedAgeNum === null || (Number.isInteger(parsedAgeNum) && parsedAgeNum >= 13 && parsedAgeNum <= 110)
              ? { age: parsedAgeNum }
              : {}),
            ...(parsedHeightNum === null || (Number.isFinite(parsedHeightNum) && parsedHeightNum >= 80 && parsedHeightNum <= 260)
              ? { heightCm: parsedHeightNum }
              : {}),
            currency,
            activePillars,
            preferredLanguage: language,
          },
          preferences: {
            weightUnit,
            heightUnit,
            sleepGoalHours: Number(sleepGoal),
            weeklyWorkoutTarget: Number(workoutTarget),
            weeklyStudyTargetHours: Number(studyTarget),
            dailyCalorieTarget: Number(calorieTarget),
            dailyProteinTarget: Number(proteinTarget),
            dailyCarbsTarget: Number(carbsTarget),
            dailyFatTarget: Number(fatTarget),
            dietaryPreferences: dietaryPrefs,
            allergies,
            accessibilitySettings: accessibility,
          },
        }),
      });
      applyWorkspacePatch(updated);
      setSavedNotice(t.settings.savedNotice);
    } catch (err: any) {
      setSaveError(err?.message || sx.saveSettingsError);
    } finally {
      setSaving(false);
    }
  };

  const handleExportJson = async () => {
    setDataNotice(null);
    try {
      const res = await authorizedFetch('/api/account/export');
      if (!res.ok) {
        throw new Error(`Export failed (${res.status})`);
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'kairos-export.json';
      a.click();
      URL.revokeObjectURL(url);
    } catch (err: any) {
      setDataNotice(err?.message || sx.exportBackupError);
    }
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setDataNotice(null);
    try {
      const raw = await file.text();
      const parsed = JSON.parse(raw);
      const updated = await apiRequest<BootstrapPayload>('/api/account/import', {
        method: 'POST',
        body: JSON.stringify({
          customFoods: Array.isArray(parsed.customFoods) ? parsed.customFoods : [],
          recipes: Array.isArray(parsed.recipes) ? parsed.recipes : [],
          nutritionEntries: Array.isArray(parsed.nutritionEntries) ? parsed.nutritionEntries : [],
        }),
      });
      setData(updated);
      setDataNotice(t.settings.importSuccess);
    } catch (err: any) {
      setDataNotice(err?.message || sx.invalidBackupError);
    } finally {
      if (importInputRef.current) importInputRef.current.value = '';
    }
  };

  const handleResetScope = async (scope: 'nutrition' | 'workouts' | 'finance' | 'mental') => {
    setDataNotice(null);
    try {
      const updated = await apiRequest<BootstrapPayload>(`/api/account/data/${scope}`, {
        method: 'DELETE',
      });
      setData(updated);
      setConfirmResetScope(null);
      setDataNotice(t.settings.savedNotice);
    } catch (err: any) {
      setDataNotice(err?.message || sx.resetScopeError);
    }
  };

  const handleDeleteAccount = async () => {
    setDataNotice(null);
    try {
      await apiRequest('/api/account', { method: 'DELETE' });
      try {
        await auth.currentUser?.delete();
      } catch {
        // Ignore requires-recent-login errors; backend DB record is already permanently removed
      }
      try {
        [
          'kairos_preferred_language',
          'kairos_accessibility_settings',
          'kairos_onboarding_quiz_draft_v1',
          'pe_nutrition_day_clipboard',
          'pe_nutrition_meal_clipboard',
          'kairos_cookie_consent_v1',
        ].forEach((k) => window.localStorage.removeItem(k));
      } catch {
        // ignore storage errors
      }
      await logout();
    } catch (err: any) {
      setDataNotice(err?.message || sx.deleteAccountError);
    }
  };

  const themeOptions: Array<{
    id: ThemeMode;
    label: string;
    detail: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    {
      id: 'system',
      label: t.settings.themeSystem,
      detail: `${t.settings.themeSystemResolved}: ${systemTheme === 'light' ? t.settings.themeLight : t.settings.themeDark}`,
      icon: Monitor,
    },
    {
      id: 'dark',
      label: t.settings.themeDark,
      detail: '#111113 · #2CC295',
      icon: Moon,
    },
    {
      id: 'light',
      label: t.settings.themeLight,
      detail: '#F8F7F4 · #161615',
      icon: Sun,
    },
  ];

  return (
    <div className="space-y-6 sm:space-y-8 max-w-4xl">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#161615] dark:text-ivory">{t.settings.title}</h1>
        <p className="text-sm text-[#6B6A64] dark:text-gray-soft">{t.settings.subtitle}</p>
      </div>

      {/* Appearance & Theme Toggle */}
      <Panel className="p-5 sm:p-6 space-y-4">
        <div className="flex items-start gap-3">
          <Sun className="w-5 h-5 text-teal-deep dark:text-teal-muted shrink-0 mt-0.5" />
          <SectionTitle title={t.settings.themeTitle} subtitle={t.settings.themeSubtitle} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5" role="radiogroup" aria-label={t.settings.themeTitle}>
          {themeOptions.map((opt) => {
            const Icon = opt.icon;
            const active = themeMode === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => handleAccessibilityUpdate({ theme: opt.id })}
                className={`min-h-[64px] px-4 py-3 rounded-xl border text-left transition-all flex items-center gap-3 ${
                  active
                    ? 'bg-teal-deep text-white border-teal-deep dark:bg-teal-muted dark:text-navy dark:border-teal-muted shadow-xs'
                    : 'bg-[#F2F0EB] text-[#161615] border-[#E4E2DC] hover:bg-[#E7E4DC] dark:bg-[#202024] dark:text-ivory dark:border-[#27272A] dark:hover:bg-[#29292E]'
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 border ${
                    active
                      ? 'bg-white/15 border-white/25 dark:bg-navy/15 dark:border-navy/20'
                      : 'bg-white border-[#E4E2DC] dark:bg-[#141417] dark:border-[#333338]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold leading-tight">{opt.label}</div>
                  <div
                    className={`text-[11px] mt-0.5 truncate ${
                      active ? 'text-white/85 dark:text-navy/80' : 'text-[#6B6A64] dark:text-gray-soft'
                    }`}
                  >
                    {opt.detail}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
        <div className="pt-3 border-t border-[var(--pe-border)] space-y-3">
          <div>
            <h3 className="font-display text-sm font-semibold text-[var(--pe-text)]">
              {t.settings.natureThemeTitle}
            </h3>
            <p className="text-xs text-[var(--pe-text-muted)] mt-0.5">
              {t.settings.natureThemeSubtitle}
            </p>
          </div>
          <NatureThemeSwitcher
            variant="cards"
            onSelectTheme={(natureTheme) => void handleAccessibilityUpdate({ natureTheme })}
          />
        </div>
      </Panel>

      {/* Language & Units */}
      <Panel className="p-5 sm:p-6 space-y-4">
        <div className="flex items-start gap-3">
          <Globe className="w-5 h-5 text-teal-deep dark:text-teal-muted shrink-0 mt-0.5" />
          <SectionTitle title={t.settings.languageRegionTitle} subtitle={t.settings.languageRegionSubtitle} />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
          {LANGUAGE_OPTIONS.map((opt) => {
            const active = language === opt.code;
            return (
              <button
                key={opt.code}
                type="button"
                onClick={() => handleLanguageChange(opt.code)}
                className={`min-h-[46px] px-3 py-2 rounded-xl border text-left transition-colors ${
                  active
                    ? 'bg-teal-deep text-white border-teal-deep dark:bg-teal-muted dark:text-navy dark:border-teal-muted'
                    : 'bg-[#F2F0EB] text-[#161615] border-[#E4E2DC] hover:bg-[#E7E4DC] dark:bg-[#202024] dark:text-ivory dark:border-[#27272A] dark:hover:bg-[#29292E]'
                }`}
              >
                <div className="text-xs font-bold leading-tight">{opt.nativeLabel}</div>
                <div className={`text-[10px] ${active ? 'text-white/80 dark:text-navy/75' : 'text-[#6B6A64] dark:text-gray-soft'}`}>
                  {opt.code.toUpperCase()}
                </div>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          <label className="block">
            <span className="text-xs text-[#6B6A64] dark:text-gray-soft">{t.settings.currency}</span>
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="mt-1 w-full min-h-[44px] px-3 py-2 text-sm border rounded-xl"
            >
              {['USD', 'EUR', 'MXN', 'GBP', 'CAD', 'BRL', 'ARS', 'COP', 'CLP', 'PEN'].map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="text-xs text-[#6B6A64] dark:text-gray-soft">{t.settings.weightUnit}</span>
            <select
              value={weightUnit}
              onChange={(e) => setWeightUnit(e.target.value === 'lbs' ? 'lbs' : 'kg')}
              className="mt-1 w-full min-h-[44px] px-3 py-2 text-sm border rounded-xl"
            >
              <option value="kg">{sx.unitKg}</option>
              <option value="lbs">{sx.unitLbs}</option>
            </select>
          </label>
          <label className="block">
            <span className="text-xs text-[#6B6A64] dark:text-gray-soft">{t.settings.heightUnit}</span>
            <select
              value={heightUnit}
              onChange={(e) => setHeightUnit(e.target.value === 'in' ? 'in' : 'cm')}
              className="mt-1 w-full min-h-[44px] px-3 py-2 text-sm border rounded-xl"
            >
              <option value="cm">{sx.unitCm}</option>
              <option value="in">{sx.unitIn}</option>
            </select>
          </label>
        </div>
      </Panel>

      {/* Accessibility */}
      <Panel className="p-5 sm:p-6 space-y-4">
        <div className="flex items-start gap-3">
          <Accessibility className="w-5 h-5 text-teal-deep dark:text-teal-muted shrink-0 mt-0.5" />
          <SectionTitle title={t.settings.accessibilityTitle} subtitle={t.settings.accessibilitySubtitle} />
        </div>

        <div className="space-y-2">
          <div className="text-xs font-medium text-[#5C5B56] dark:text-[#A1A1AA]">{t.settings.fontScale}</div>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: 'normal', label: t.settings.fontNormal },
                { id: 'large', label: t.settings.fontLarge },
                { id: 'xlarge', label: t.settings.fontXlarge },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleAccessibilityUpdate({ fontScale: opt.id })}
                className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-semibold transition-colors ${
                  accessibility.fontScale === opt.id
                    ? 'bg-[#161615] text-white border-[#161615] dark:bg-ivory dark:text-navy dark:border-ivory'
                    : 'bg-[#F2F0EB] text-[#5C5B56] border-[#E4E2DC] dark:bg-[#202024] dark:text-[#A1A1AA] dark:border-[#27272A]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          {(
            [
              {
                key: 'highContrast',
                title: t.settings.highContrast,
                desc: t.settings.highContrastDesc,
                val: accessibility.highContrast,
              },
              {
                key: 'reducedMotion',
                title: t.settings.reducedMotion,
                desc: t.settings.reducedMotionDesc,
                val: accessibility.reducedMotion,
              },
              {
                key: 'largeTouchTargets',
                title: t.settings.largeTouchTargets,
                desc: t.settings.largeTouchTargetsDesc,
                val: accessibility.largeTouchTargets,
              },
              {
                key: 'dyslexiaFriendly',
                title: t.settings.dyslexiaFriendly,
                desc: t.settings.dyslexiaFriendlyDesc,
                val: accessibility.dyslexiaFriendly,
              },
            ] as Array<{ key: keyof AccessibilitySettings; title: string; desc: string; val: boolean }>
          ).map((item) => (
            <button
              key={item.key}
              type="button"
              role="switch"
              aria-checked={item.val}
              onClick={() => handleAccessibilityUpdate({ [item.key]: !item.val })}
              className={`p-3.5 rounded-xl border text-left flex items-center justify-between gap-3 transition-colors ${
                item.val
                  ? 'border-teal-deep bg-[#E8F5F0]/60 dark:border-teal-muted dark:bg-[#202024]'
                  : 'border-[#E4E2DC] bg-[#F2F0EB] dark:border-[#27272A] dark:bg-[#141417]'
              }`}
            >
              <div className="min-w-0">
                <div className="text-xs font-semibold text-[#161615] dark:text-ivory">{item.title}</div>
                <div className="text-[11px] text-[#6B6A64] dark:text-gray-soft mt-0.5 leading-snug">{item.desc}</div>
              </div>
              <span
                className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 flex items-center ${
                  item.val ? 'bg-teal-deep dark:bg-teal-muted justify-end' : 'bg-[#C9C6BE] dark:bg-[#3F3F46] justify-start'
                }`}
              >
                <span className="w-5 h-5 rounded-full bg-white dark:bg-navy shadow-xs" />
              </span>
            </button>
          ))}
        </div>
      </Panel>

      {/* Main Profile, Targets & Plan Form */}
      <form onSubmit={handleSave} className="space-y-6">
        <Panel className="p-5 sm:p-6 space-y-4">
          <SectionTitle title={t.settings.workspacePillarsTitle} />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <label className="block">
              <span className="text-xs text-[#6B6A64] dark:text-gray-soft">
                {sx.firstName}
              </span>
              <input
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="mt-1 w-full min-h-[44px] px-3 py-2 text-sm border rounded-xl"
              />
            </label>
            <label className="block">
              <span className="text-xs text-[#6B6A64] dark:text-gray-soft">
                {sx.lastName}
              </span>
              <input
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="mt-1 w-full min-h-[44px] px-3 py-2 text-sm border rounded-xl"
              />
            </label>
            <label className="block">
              <span className="text-xs text-[#6B6A64] dark:text-gray-soft">
                {sx.age}
              </span>
              <input
                type="number"
                min={13}
                max={110}
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className="mt-1 w-full min-h-[44px] px-3 py-2 text-sm border rounded-xl tabular-nums"
              />
            </label>
            <label className="block">
              <span className="text-xs text-[#6B6A64] dark:text-gray-soft">
                {sx.heightCm}
              </span>
              <input
                type="number"
                step="0.5"
                min={80}
                max={260}
                value={heightCm}
                onChange={(e) => setHeightCm(e.target.value)}
                className="mt-1 w-full min-h-[44px] px-3 py-2 text-sm border rounded-xl tabular-nums"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <label className="block">
              <span className="text-xs text-[#6B6A64] dark:text-gray-soft">
                {sx.publicUsernameLabel}
              </span>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(normalizeUsername(e.target.value))}
                placeholder="alex_rivera"
                className="mt-1 w-full min-h-[44px] px-3 py-2 text-sm font-mono border rounded-xl"
              />
              {username.length >= 3 && (
                <span className="mt-1 block text-[11px] text-[#6B6A64] dark:text-gray-soft truncate">
                  {buildFriendInviteUrl(username)}
                </span>
              )}
            </label>
            {data.profile.referredBy && (
              <div className="p-3 rounded-xl border border-[#E4E2DC] bg-[#F8F7F4] dark:border-[#27272A] dark:bg-[#141417] flex flex-col justify-center">
                <span className="text-[11px] text-[#6B6A64] dark:text-gray-soft">
                  {sx.referredByLabel}
                </span>
                <span className="mt-0.5 text-sm font-mono font-semibold text-teal-deep dark:text-teal-muted">
                  {data.profile.referredBy}
                </span>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl border border-[#E4E2DC] bg-[#F8F7F4] dark:border-[#27272A] dark:bg-[#141417]">
            <span className="text-xs text-[#5C5B56] dark:text-[#A1A1AA]">
              {sx.recalibratePrompt}
            </span>
            <button
              type="button"
              onClick={() => setShowQuiz(true)}
              className="min-h-[44px] px-3.5 py-2 rounded-lg border border-teal-deep text-xs font-semibold text-teal-deep hover:bg-[#E8F5F0] dark:border-teal-muted dark:text-teal-muted dark:hover:bg-[#202024]"
            >
              {sx.openQuizBtn}
            </button>
          </div>

          <div className="flex flex-wrap gap-3 pt-1">
            {(['economic', 'physical', 'mental'] as Pillar[]).map((p) => {
              const label =
                p === 'economic' ? t.nav.economic : p === 'physical' ? t.nav.physical : t.nav.mental;
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => togglePillar(p)}
                  className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                    activePillars.includes(p)
                      ? 'bg-[#161615] text-white border-[#161615] dark:bg-ivory dark:text-navy dark:border-ivory'
                      : 'bg-[#F2F0EB] text-[#6B6A64] border-[#E4E2DC] hover:text-[#161615] dark:bg-[#202024] dark:text-gray-soft dark:border-[#27272A] dark:hover:text-ivory'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </Panel>

        <Panel className="p-5 sm:p-6 space-y-4">
          <SectionTitle title={t.settings.targetsTitle} />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <label className="block">
              <span className="text-xs text-[#6B6A64] dark:text-gray-soft">{t.settings.sleepHrs}</span>
              <input
                type="number"
                step="0.5"
                value={sleepGoal}
                onChange={(e) => setSleepGoal(Number(e.target.value))}
                className="mt-1 w-full min-h-[44px] px-3 py-2 text-sm border rounded-xl tabular-nums"
              />
            </label>
            <label className="block">
              <span className="text-xs text-[#6B6A64] dark:text-gray-soft">{t.settings.workoutsWk}</span>
              <input
                type="number"
                value={workoutTarget}
                onChange={(e) => setWorkoutTarget(Number(e.target.value))}
                className="mt-1 w-full min-h-[44px] px-3 py-2 text-sm border rounded-xl tabular-nums"
              />
            </label>
            <label className="block">
              <span className="text-xs text-[#6B6A64] dark:text-gray-soft">{t.settings.studyHrsWk}</span>
              <input
                type="number"
                value={studyTarget}
                onChange={(e) => setStudyTarget(Number(e.target.value))}
                className="mt-1 w-full min-h-[44px] px-3 py-2 text-sm border rounded-xl tabular-nums"
              />
            </label>
            <label className="block">
              <span className="text-xs text-[#6B6A64] dark:text-gray-soft">{t.settings.caloriesDay}</span>
              <input
                type="number"
                value={calorieTarget}
                onChange={(e) => setCalorieTarget(Number(e.target.value))}
                className="mt-1 w-full min-h-[44px] px-3 py-2 text-sm border rounded-xl tabular-nums"
              />
            </label>
            <label className="block">
              <span className="text-xs text-[#6B6A64] dark:text-gray-soft">{t.settings.proteinDay}</span>
              <input
                type="number"
                value={proteinTarget}
                onChange={(e) => setProteinTarget(Number(e.target.value))}
                className="mt-1 w-full min-h-[44px] px-3 py-2 text-sm border rounded-xl tabular-nums"
              />
            </label>
            <label className="block">
              <span className="text-xs text-[#6B6A64] dark:text-gray-soft">{t.settings.carbsDay}</span>
              <input
                type="number"
                value={carbsTarget}
                onChange={(e) => setCarbsTarget(Number(e.target.value))}
                className="mt-1 w-full min-h-[44px] px-3 py-2 text-sm border rounded-xl tabular-nums"
              />
            </label>
            <label className="block">
              <span className="text-xs text-[#6B6A64] dark:text-gray-soft">{t.settings.fatDay}</span>
              <input
                type="number"
                value={fatTarget}
                onChange={(e) => setFatTarget(Number(e.target.value))}
                className="mt-1 w-full min-h-[44px] px-3 py-2 text-sm border rounded-xl tabular-nums"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block">
              <span className="text-xs text-[#6B6A64] dark:text-gray-soft">{t.settings.dietaryPreferences}</span>
              <input
                type="text"
                value={dietaryPrefs}
                onChange={(e) => setDietaryPrefs(e.target.value)}
                className="mt-1 w-full min-h-[44px] px-3 py-2 text-sm border rounded-xl"
              />
            </label>
            <label className="block">
              <span className="text-xs text-[#6B6A64] dark:text-gray-soft">{t.settings.allergies}</span>
              <input
                type="text"
                value={allergies}
                onChange={(e) => setAllergies(e.target.value)}
                className="mt-1 w-full min-h-[44px] px-3 py-2 text-sm border rounded-xl"
              />
            </label>
          </div>
        </Panel>

        <Panel className="p-5 sm:p-6 space-y-4">
          <SectionTitle title={t.settings.planTitle} subtitle={t.settings.planSubtitle} />
          {(() => {
            const sub = data.subscription;
            const isPro = data.profile.planTier === 'pro';
            const trialEligible = !isPro && isFreeTrialEligible(sub);
            const remainingTrialDays = sub?.status === 'trialing' ? getRemainingTrialDays(sub.trialEndsAt) : 0;
            const providerLabel =
              sub?.provider === 'paddle'
                ? 'Paddle (Web · MoR)'
                : sub?.provider === 'stripe'
                  ? 'Stripe (Web)'
                  : sub?.provider === 'paypal'
                    ? 'PayPal (Web)'
                    : sub?.provider === 'apple_app_store'
                      ? 'Apple App Store'
                      : sub?.provider === 'google_play'
                        ? 'Google Play'
                        : sub?.provider === 'revenuecat'
                          ? 'RevenueCat'
                          : sub?.provider === 'affiliate'
                            ? sx.providerAffiliateComp
                            : sub?.status === 'trialing'
                              ? sx.providerTrial7d
                              : sx.providerFreeTier;
            const intervalLabel =
              sub?.status === 'trialing'
                ? sx.trialStatusText
                    .replace('{count}', String(remainingTrialDays))
                    .replace('{unit}', remainingTrialDays === 1 ? sx.trialDaySingular : sx.trialDayPlural)
                : sub?.planInterval === 'annual'
                  ? sx.proAnnualInterval.replace('{price}', formatUsd(KAIROS_PRICING.annual.priceUsd))
                  : sub?.planInterval === 'monthly'
                    ? sx.proMonthlyInterval.replace('{price}', formatUsd(KAIROS_PRICING.monthly.priceUsd))
                    : t.settings.freePlan;
            const renewalDate = sub?.currentPeriodEnd
              ? new Date(sub.currentPeriodEnd).toLocaleDateString(resolveIntlLocale(language))
              : null;

            return (
              <div className="rounded-xl border border-[#E4E2DC] bg-[#F8F7F4] dark:border-[#27272A] dark:bg-[#141417] p-4 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Crown
                        className={`w-4 h-4 ${
                          isPro ? 'text-teal-deep dark:text-teal-muted' : 'text-[#6B6A64] dark:text-gray-soft'
                        }`}
                      />
                      <span className="font-display text-sm font-bold text-[#161615] dark:text-ivory">
                        {isPro ? t.settings.proPlan : t.settings.freePlan}
                      </span>
                      <span className="text-xs font-mono text-[#5C5B56] dark:text-[#A1A1AA]">
                        · {intervalLabel}
                      </span>
                    </div>
                    <div className="text-xs text-[#6B6A64] dark:text-gray-soft">
                      {sx.billingSourceLabel} {providerLabel}
                      {renewalDate && (
                        <>
                          {' · '}
                          {sub?.cancelAtPeriodEnd
                            ? sx.endsOn.replace('{date}', renewalDate)
                            : sx.renewsOn.replace('{date}', renewalDate)}
                        </>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {trialEligible && (
                      <button
                        type="button"
                        disabled={billingBusy}
                        onClick={startFreeTrial}
                        className="min-h-[44px] px-4 py-2 rounded-lg bg-teal-deep text-white hover:bg-[#0A634D] dark:bg-teal-muted dark:text-navy dark:hover:bg-[#22AA81] text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap disabled:opacity-60"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>{sx.startTrialBtn}</span>
                      </button>
                    )}
                    {(!isPro || (isPro && sub?.status === 'trialing' && sub?.provider === 'none')) && (
                      <button
                        type="button"
                        onClick={() => openPaywall('general')}
                        className="min-h-[44px] px-4 py-2 rounded-lg bg-[#161615] text-white hover:bg-[#2C2C2A] dark:bg-ivory dark:text-navy dark:hover:bg-[#E4E4E7] text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                      >
                        <Crown className="w-3.5 h-3.5" />
                        <span>{isPro ? sx.choosePlanBtn : sx.upgradeProBtn}</span>
                      </button>
                    )}
                    {isPro && (sub?.provider === 'paddle' || sub?.provider === 'stripe') && (
                      <button
                        type="button"
                        disabled={billingBusy}
                        onClick={openCustomerPortal}
                        className="min-h-[44px] px-3.5 py-2 rounded-lg border border-[#E4E2DC] bg-white text-[#161615] hover:bg-[#F2F0EB] dark:border-[#27272A] dark:bg-[#202024] dark:text-ivory dark:hover:bg-[#27272A] text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap disabled:opacity-60"
                      >
                        <CreditCard className="w-3.5 h-3.5" />
                        <span>{sx.manageBillingBtn}</span>
                      </button>
                    )}
                    {isPro && sub?.provider === 'paypal' && (
                      confirmCancelPayPal ? (
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            disabled={billingBusy}
                            onClick={async () => {
                              await cancelPayPalSubscription();
                              setConfirmCancelPayPal(false);
                            }}
                            className="min-h-[44px] px-3.5 py-2 rounded-lg bg-[#DC2626] text-white hover:bg-[#B91C1C] text-xs font-semibold whitespace-nowrap disabled:opacity-60"
                          >
                            {billingBusySource === 'cancel_paypal' ? sx.cancelingBtn : sx.confirmPaypalCancelBtn}
                          </button>
                          <button
                            type="button"
                            disabled={billingBusy}
                            onClick={() => setConfirmCancelPayPal(false)}
                            className="min-h-[44px] px-3 py-2 rounded-lg border border-[#E4E2DC] dark:border-[#27272A] text-xs font-medium text-[#5C5B56] dark:text-[#A1A1AA] whitespace-nowrap"
                          >
                            {sx.keepPlanBtn}
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          disabled={billingBusy}
                          onClick={() => setConfirmCancelPayPal(true)}
                          className="min-h-[44px] px-3.5 py-2 rounded-lg border border-[#E4E2DC] bg-white text-[#161615] hover:bg-[#F2F0EB] dark:border-[#27272A] dark:bg-[#202024] dark:text-ivory dark:hover:bg-[#27272A] text-xs font-medium whitespace-nowrap disabled:opacity-60"
                        >
                          {sx.cancelPaypalBtn}
                        </button>
                      )
                    )}
                    {isNativeMobile && (
                      <>
                        <button
                          type="button"
                          disabled={billingBusy}
                          onClick={restorePurchases}
                          className="min-h-[44px] px-3.5 py-2 rounded-lg border border-[#E4E2DC] bg-white text-[#161615] hover:bg-[#F2F0EB] dark:border-[#27272A] dark:bg-[#202024] dark:text-ivory dark:hover:bg-[#27272A] text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap disabled:opacity-60"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>{sx.restorePurchasesBtn}</span>
                        </button>
                        {isPro && (sub?.provider === 'apple_app_store' || sub?.provider === 'google_play') && (
                          <button
                            type="button"
                            onClick={() => openStoreSubscriptionSettings(platform)}
                            className="min-h-[44px] px-3.5 py-2 rounded-lg border border-[#E4E2DC] bg-white text-[#161615] dark:border-[#27272A] dark:bg-[#202024] dark:text-ivory text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            <span>{platform === 'ios' ? 'App Store' : 'Google Play'}</span>
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>

                {(billingError || billingNotice) && (
                  <div
                    className={`text-xs font-medium ${
                      billingError
                        ? 'text-[#B91C1C] dark:text-[#FCA5A5]'
                        : 'text-teal-deep dark:text-teal-muted'
                    }`}
                  >
                    {billingError || billingNotice}
                  </div>
                )}

                {!isPro && (
                  <div className="p-3.5 rounded-xl border border-[#E4E2DC] bg-white dark:border-[#27272A] dark:bg-[#18181B] space-y-1.5">
                    <div className="text-xs font-semibold text-[#161615] dark:text-ivory">
                      {sx.freeLimitsTitle}
                    </div>
                    <p className="text-[11px] text-[#5C5B56] dark:text-[#A1A1AA] leading-relaxed">
                      {sx.freeLimitsDesc
                        .replace('{goals}', String(FREE_MAX_ACTIVE_GOALS_PER_PILLAR))
                        .replace('{habits}', String(FREE_MAX_HABITS_TOTAL))
                        .replace('{foods}', String(FREE_MAX_CUSTOM_FOODS))
                        .replace('{recipes}', String(FREE_MAX_CUSTOM_RECIPES))}
                    </p>
                  </div>
                )}

                {data.isAdmin && <SandboxCredentialsGuide capabilities={data.billingCapabilities} />}
              </div>
            );
          })()}

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
            <div>
              {saveError ? (
                <span className="text-xs text-[#B45309] dark:text-[#FBBF24] font-medium">{saveError}</span>
              ) : (
                <span className="text-xs text-[#15803D] dark:text-[#4ADE80] font-medium">{savedNotice}</span>
              )}
            </div>
            <button
              type="submit"
              disabled={saving}
              className="w-full sm:w-auto min-h-[48px] px-5 py-2.5 rounded-lg bg-[#161615] text-white hover:bg-[#2C2C2A] dark:bg-ivory dark:text-navy dark:hover:bg-[#E4E4E7] text-xs font-semibold active:scale-[0.98] transition-all disabled:opacity-60"
            >
              {saving ? t.settings.saving : t.settings.saveChanges}
            </button>
          </div>
        </Panel>
      </form>

      {/* Affiliate Program & Monthly $10 Commission Tracker */}
      <AffiliateProgram />

      {/* Biometric App Lock & Quick Access (WebAuthn) */}
      <BiometricSecurityPanel />

      {/* Mobile Streak & Habit Reminders */}
      <RemindersPanel />

      {/* Mobile App Installation */}
      <Panel className="p-5 sm:p-6 space-y-4">
        <SectionTitle title={t.settings.appInstallTitle} subtitle={t.settings.appInstallSubtitle} />
        <MobileAppDownloadOptions layout="cards" />
      </Panel>

      {/* Support & Legal */}
      {(() => {
        const sr = (LAUNCH_COPY[language] ?? LAUNCH_COPY.en).supportRow;
        return (
          <Panel className="p-5 sm:p-6 space-y-4">
            <SectionTitle title={sr.title} subtitle={sr.subtitle} />
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => openFeedbackModal({ category: 'feature' })}
                className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-lg bg-[#0D7A5F] hover:bg-[#0A624C] text-white dark:bg-[#2CC295] dark:hover:bg-[#24A982] dark:text-[#111113] text-xs font-semibold transition-colors"
              >
                <MessageSquarePlus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{sr.sendFeedback}</span>
              </button>
              <button
                type="button"
                onClick={() => openFeedbackModal({ category: 'bug' })}
                className="inline-flex items-center gap-2 min-h-[42px] px-3.5 py-2 rounded-lg border border-[#E4E2DC] bg-[#F2F0EB] text-[#161615] hover:bg-[#E7E4DC] dark:border-[#27272A] dark:bg-[#202024] dark:text-ivory dark:hover:bg-[#29292E] text-xs font-medium"
              >
                {sr.reportBug}
              </button>
              <button
                type="button"
                onClick={() => openLegalSheet('privacy')}
                className="inline-flex items-center gap-1.5 min-h-[42px] px-3 py-2 rounded-lg border border-[#E4E2DC] bg-white text-[#5C5B56] hover:text-[#161615] dark:border-[#27272A] dark:bg-[#141417] dark:text-[#A1A1AA] dark:hover:text-ivory text-xs font-medium"
              >
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{sr.privacy}</span>
              </button>
              <button
                type="button"
                onClick={() => openLegalSheet('terms')}
                className="min-h-[42px] px-3 py-2 rounded-lg border border-[#E4E2DC] bg-white text-[#5C5B56] hover:text-[#161615] dark:border-[#27272A] dark:bg-[#141417] dark:text-[#A1A1AA] dark:hover:text-ivory text-xs font-medium"
              >
                {sr.terms}
              </button>
              <button
                type="button"
                onClick={() => openLegalSheet('refunds')}
                className="min-h-[42px] px-3 py-2 rounded-lg border border-[#E4E2DC] bg-white text-[#5C5B56] hover:text-[#161615] dark:border-[#27272A] dark:bg-[#141417] dark:text-[#A1A1AA] dark:hover:text-ivory text-xs font-medium"
              >
                {sr.refunds}
              </button>
            </div>
          </Panel>
        );
      })()}

      {/* Admin Launch & Health Console */}
      {data.isAdmin && <AdminLaunchPanel />}

      {/* Data Ownership, Export, Import & Selective Reset */}
      <Panel className="p-5 sm:p-6 space-y-5">
        <SectionTitle title={t.settings.dataTitle} subtitle={t.settings.dataSubtitle} />

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-lg border border-[#E4E2DC] bg-[#F2F0EB] text-[#161615] hover:bg-[#E7E4DC] dark:border-[#27272A] dark:bg-[#202024] dark:text-ivory dark:hover:bg-[#29292E] text-xs font-medium"
          >
            <Download className="w-3.5 h-3.5" /> {t.settings.exportJson}
          </button>

          <button
            type="button"
            onClick={() =>
              downloadCsv(
                'nutrition-log.csv',
                ['Date', 'Meal', 'Food', 'Calories', 'Protein(g)', 'Carbs(g)', 'Fat(g)', 'Fiber(g)', 'Water(ml)'],
                data.nutritionEntries.map((n) => [
                  n.loggedOn,
                  n.mealType,
                  n.foodName,
                  n.calories,
                  n.proteinG,
                  n.carbsG,
                  n.fatG,
                  n.fiberG,
                  n.waterMl,
                ])
              )
            }
            className="inline-flex items-center gap-2 min-h-[44px] px-3.5 py-2 rounded-lg border border-[#E4E2DC] bg-[#F2F0EB] text-[#161615] hover:bg-[#E7E4DC] dark:border-[#27272A] dark:bg-[#202024] dark:text-ivory dark:hover:bg-[#29292E] text-xs font-medium"
          >
            <Download className="w-3.5 h-3.5" /> {t.settings.exportNutritionCsv}
          </button>

          <button
            type="button"
            onClick={() =>
              downloadCsv(
                'workouts-log.csv',
                ['Date', 'Title', 'Duration(min)', 'Volume', 'Notes'],
                data.workouts.map((w) => [w.performedOn, w.title, w.durationMinutes, w.totalVolume, w.notes])
              )
            }
            className="inline-flex items-center gap-2 min-h-[44px] px-3.5 py-2 rounded-lg border border-[#E4E2DC] bg-[#F2F0EB] text-[#161615] hover:bg-[#E7E4DC] dark:border-[#27272A] dark:bg-[#202024] dark:text-ivory dark:hover:bg-[#29292E] text-xs font-medium"
          >
            <Download className="w-3.5 h-3.5" /> {t.settings.exportWorkoutsCsv}
          </button>

          <button
            type="button"
            onClick={() =>
              downloadCsv(
                'finance-transactions.csv',
                ['Date', 'Type', 'Category', 'Amount', 'Description'],
                data.transactions.map((tx) => [
                  tx.occurredOn,
                  tx.type,
                  tx.category,
                  centsToDecimalString(tx.amountCents),
                  tx.description,
                ])
              )
            }
            className="inline-flex items-center gap-2 min-h-[44px] px-3.5 py-2 rounded-lg border border-[#E4E2DC] bg-[#F2F0EB] text-[#161615] hover:bg-[#E7E4DC] dark:border-[#27272A] dark:bg-[#202024] dark:text-ivory dark:hover:bg-[#29292E] text-xs font-medium"
          >
            <Download className="w-3.5 h-3.5" /> {t.settings.exportFinanceCsv}
          </button>

          <input
            ref={importInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleImportJson}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => importInputRef.current?.click()}
            className="inline-flex items-center gap-2 min-h-[44px] px-3.5 py-2 rounded-lg border border-teal-deep/50 bg-[#F2F0EB] text-teal-deep hover:bg-[#E7E4DC] dark:border-teal-muted/50 dark:bg-[#202024] dark:text-teal-muted dark:hover:bg-[#29292E] text-xs font-medium"
          >
            <Upload className="w-3.5 h-3.5" /> {t.settings.importBackup}
          </button>
        </div>

        {dataNotice && <div className="text-xs text-teal-deep dark:text-teal-muted font-medium">{dataNotice}</div>}

        <div className="pt-3 border-t border-[#E4E2DC] dark:border-[#27272A] space-y-2.5">
          <div className="text-xs font-semibold text-[#5C5B56] dark:text-[#A1A1AA]">{t.settings.resetSectionTitle}</div>
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'nutrition', label: t.settings.resetNutrition },
                { id: 'workouts', label: t.settings.resetWorkouts },
                { id: 'finance', label: t.settings.resetFinance },
                { id: 'mental', label: t.settings.resetMental },
              ] as const
            ).map((scope) =>
              confirmResetScope === scope.id ? (
                <div key={scope.id} className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleResetScope(scope.id)}
                    className="min-h-[44px] sm:min-h-[40px] px-3 py-1.5 rounded-lg bg-[#B45309] text-white dark:bg-[#FBBF24] dark:text-navy text-xs font-semibold"
                  >
                    {t.settings.confirmReset}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmResetScope(null)}
                    className="min-h-[44px] sm:min-h-[40px] px-2.5 py-1.5 text-xs text-[#6B6A64] hover:text-[#161615] dark:text-gray-soft dark:hover:text-ivory"
                  >
                    {t.settings.cancel}
                  </button>
                </div>
              ) : (
                <button
                  key={scope.id}
                  type="button"
                  onClick={() => setConfirmResetScope(scope.id)}
                  className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[40px] px-3 py-1.5 rounded-lg border border-[#E4E2DC] bg-[#F2F0EB] text-[#5C5B56] hover:bg-[#E7E4DC] dark:border-[#27272A] dark:bg-[#141417] dark:text-[#A1A1AA] dark:hover:bg-[#202024] text-xs"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> {scope.label}
                </button>
              )
            )}
          </div>
        </div>

        <div className="pt-3 border-t border-[#E4E2DC] dark:border-[#27272A] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            {!confirmDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="min-h-[44px] px-4 py-2 rounded-lg border border-[#DC2626]/50 text-xs font-semibold text-[#B91C1C] hover:bg-red-50 dark:border-[#F87171]/50 dark:text-[#FCA5A5] dark:hover:bg-[#2A1515]"
              >
                {t.settings.deleteAccount}
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleDeleteAccount}
                  className="min-h-[44px] px-4 py-2 rounded-lg bg-[#DC2626] text-white dark:bg-[#EF4444] dark:text-navy text-xs font-semibold"
                >
                  {t.settings.confirmDelete}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="min-h-[44px] px-3 py-2 text-xs text-[#6B6A64] hover:text-[#161615] dark:text-gray-soft dark:hover:text-ivory"
                >
                  {t.settings.cancel}
                </button>
              </div>
            )}
          </div>
        </div>
      </Panel>
    </div>
  );
};
