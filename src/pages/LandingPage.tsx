import React, { useState } from 'react';
import { Activity, ArrowRight, Brain, Check, Landmark, Lock, Mail, Sparkles, X } from 'lucide-react';
import heroProgressImg from '../assets/images/hero_progress_os_1795562146994.jpg';
import pillarBalanceImg from '../assets/images/kairos_pillar_balance_1795562147241.jpg';
import { InvestmentSimulator } from '../components/economic/InvestmentSimulator.tsx';
import { PersonalizationQuiz } from '../components/onboarding/PersonalizationQuiz.tsx';
import { MobileAppDownloadOptions } from '../components/pwa/PWAInstallButton.tsx';
import { KairoMascot } from '../components/gamification/KairoMascot.tsx';
import { useAuth } from '../contexts/AuthContext.tsx';
import { useAppPreferences } from '../contexts/AppPreferencesContext.tsx';
import {
  computeAnnualSavingsPercent,
  formatUsd,
  KAIROS_PRICING,
  PLAN_COMPARISON_ROWS,
} from '../lib/billing/plans.ts';
import type { PlanComparisonRowId } from '../lib/i18n/bundles/monetizationLegal.ts';
import { LANGUAGE_OPTIONS } from '../lib/i18n/translations.ts';
import { LAUNCH_COPY } from '../lib/launch/launchCopy.ts';
import { openLegalSheet } from '../components/legal/LegalQuickSheet.tsx';
import { openFeedbackModal } from '../components/support/FeedbackModal.tsx';
import type { AppLanguage } from '../types/domain.ts';

type HeroShowcasePillar = 'economic' | 'physical' | 'mental';

const HERO_PREVIEW_METRICS: Record<
  AppLanguage,
  Record<HeroShowcasePillar, { metric: string; sub: string }>
> = {
  es: {
    economic: { metric: '32% Ahorro · $142k FI', sub: 'Flujo, sobres e interés compuesto' },
    physical: { metric: '165g P · 4/4 Sesiones', sub: 'Macros, agua y sobrecarga progresiva' },
    mental: { metric: '90m Foco · Racha 14d', sub: 'Temporizador, sueño y lectura diaria' },
  },
  en: {
    economic: { metric: '32% Savings · $142k FI', sub: 'Cashflow, Envelopes & Compounding' },
    physical: { metric: '165g P · 4/4 Sessions', sub: 'Macros, Hydration & Overload' },
    mental: { metric: '90m Deep Focus · 14d Streak', sub: 'Focus Timer, Sleep & Reading' },
  },
  pt: {
    economic: { metric: '32% Poupança · $142k FI', sub: 'Fluxo, envelopes e juros compostos' },
    physical: { metric: '165g P · 4/4 Treinos', sub: 'Macros, água e sobrecarga progressiva' },
    mental: { metric: '90m Foco · 14d Ofensiva', sub: 'Temporizador, sono e leitura diária' },
  },
  fr: {
    economic: { metric: '32% Épargne · 142k€ FI', sub: 'Trésorerie, enveloppes & intérêts' },
    physical: { metric: '165g P · 4/4 Séances', sub: 'Macros, hydratation & surcharge' },
    mental: { metric: '90m Focus · Série 14j', sub: 'Minuteur, sommeil & lecture' },
  },
  de: {
    economic: { metric: '32% Sparquote · 142k€ FI', sub: 'Cashflow, Budgets & Zinseszins' },
    physical: { metric: '165g P · 4/4 Einheiten', sub: 'Makros, Wasser & Progression' },
    mental: { metric: '90m Fokus · 14T Serie', sub: 'Fokus-Timer, Schlaf & Lektüre' },
  },
  it: {
    economic: { metric: '32% Risparmio · 142k€ FI', sub: 'Cashflow, budget e interesse composto' },
    physical: { metric: '165g P · 4/4 Sessioni', sub: 'Macro, acqua e sovraccarico' },
    mental: { metric: '90m Focus · Serie 14g', sub: 'Timer focus, sonno e lettura' },
  },
};

const HERO_PREVIEW_STYLE: Record<
  HeroShowcasePillar,
  { icon: React.ComponentType<{ className?: string }>; accentClass: string }
> = {
  economic: { icon: Landmark, accentClass: 'text-[#15803D] dark:text-[#4ADE80]' },
  physical: { icon: Activity, accentClass: 'text-teal-deep dark:text-teal-muted' },
  mental: { icon: Brain, accentClass: 'text-[#2563EB] dark:text-[#60A5FA]' },
};

export const LandingPage: React.FC = () => {
  const { signInWithGoogle, signInWithEmail } = useAuth();
  const { language, setLanguage, t } = useAppPreferences();
  const landT = t.growthSettings.landing;
  const planRowsT = t.monetizationLegal.billing.planComparison;
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [showQuiz, setShowQuiz] = useState(false);
  const [showSignInModal, setShowSignInModal] = useState(false);
  const [signInEmail, setSignInEmail] = useState('');
  const [signInPassword, setSignInPassword] = useState('');
  const [heroPillar, setHeroPillar] = useState<HeroShowcasePillar>('physical');
  const annualSavingsPct = computeAnnualSavingsPercent();

  const handleGoogleSignIn = async () => {
    setSigningIn(true);
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch (err: any) {
      setAuthError(err?.message || landT.googleCancelledError);
    } finally {
      setSigningIn(false);
    }
  };

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setSigningIn(true);
    setAuthError(null);
    try {
      await signInWithEmail(signInEmail, signInPassword);
    } catch (err: any) {
      setAuthError(err?.message || landT.emailInvalidError);
    } finally {
      setSigningIn(false);
    }
  };

  if (showQuiz) {
    return (
      <PersonalizationQuiz
        mode="pre_signup"
        onClose={() => setShowQuiz(false)}
        onSwitchToSignIn={() => {
          setShowQuiz(false);
          setShowSignInModal(true);
        }}
      />
    );
  }

  const activePreviewCopy = (HERO_PREVIEW_METRICS[language] ?? HERO_PREVIEW_METRICS.en)[heroPillar];
  const activePreviewStyle = HERO_PREVIEW_STYLE[heroPillar];
  const ActivePreviewIcon = activePreviewStyle.icon;
  const activePreview = { ...activePreviewCopy, ...activePreviewStyle };

  return (
    <div className="min-h-[100dvh] bg-[#F8F7F4] text-[#161615] dark:bg-navy dark:text-ivory">
      <header className="sticky top-0 z-30 bg-[#FFFFFF]/90 dark:bg-navy/90 backdrop-blur-md border-b border-[#E4E2DC] dark:border-[#27272A] pt-[env(safe-area-inset-top)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 sm:py-3.5 flex items-center justify-between gap-4 sm:gap-8">
          <a
            href="#top"
            className="inline-flex items-center gap-2 font-display text-base sm:text-lg font-bold tracking-tight text-[#161615] dark:text-ivory whitespace-nowrap shrink-0"
          >
            <KairoMascot mood="happy" size="sm" animate={false} />
            <span>Kairos Performance</span>
          </a>
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5C5B56] dark:text-[#A1A1AA]">
            <a href="#system" className="hover:text-[#161615] dark:hover:text-ivory transition-colors whitespace-nowrap shrink-0">
              {landT.navOverview}
            </a>
            <a href="#pillars" className="hover:text-[#161615] dark:hover:text-ivory transition-colors whitespace-nowrap shrink-0">
              {landT.navPillars}
            </a>
            <a href="#simulator" className="hover:text-[#161615] dark:hover:text-ivory transition-colors whitespace-nowrap shrink-0">
              {landT.navSimulator}
            </a>
            <a href="#plans" className="hover:text-[#161615] dark:hover:text-ivory transition-colors whitespace-nowrap shrink-0">
              {landT.navPlans}
            </a>
          </nav>
          <div className="flex items-center gap-2 shrink-0">
            <select
              value={language}
              aria-label={landT.languageAria}
              onChange={(e) => setLanguage(e.target.value as AppLanguage)}
              className="min-h-[44px] sm:min-h-[38px] px-2.5 py-1 text-xs font-semibold rounded-lg border border-[#E4E2DC] bg-[#F2F0EB] text-[#161615] dark:border-[#27272A] dark:bg-[#18181B] dark:text-ivory focus:outline-none focus:border-teal-deep dark:focus:border-teal-muted"
            >
              {LANGUAGE_OPTIONS.map((opt) => (
                <option key={opt.code} value={opt.code}>
                  {opt.nativeLabel}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => {
                setAuthError(null);
                setShowSignInModal(true);
              }}
              className="px-3 py-2 min-h-[44px] sm:min-h-[38px] rounded-lg text-xs font-medium text-[#5C5B56] hover:text-[#161615] dark:text-[#A1A1AA] dark:hover:text-ivory whitespace-nowrap transition-colors"
            >
              {landT.signInBtn}
            </button>
            <button
              type="button"
              onClick={() => setShowQuiz(true)}
              className="px-4 py-2 min-h-[44px] sm:min-h-[38px] rounded-lg bg-[#161615] text-white hover:bg-[#2C2C2A] dark:bg-ivory dark:text-navy dark:hover:bg-[#E4E4E7] text-xs font-semibold active:scale-[0.98] transition-all whitespace-nowrap"
            >
              {landT.createAccountBtn}
            </button>
          </div>
        </div>
      </header>

      <main id="top">
        {authError && (
          <div className="max-w-7xl mx-auto px-6 pt-4">
            <div className="border border-[#B45309]/50 bg-amber-50 text-[#92400E] dark:border-amber-accent/50 dark:bg-[#261F13] dark:text-amber-accent rounded-lg px-4 py-3 text-sm">
              {authError}
            </div>
          </div>
        )}

        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 pb-12 sm:pt-12 sm:pb-16 lg:pt-16 lg:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between py-1 sm:py-2">
              <div>
                <p className="text-xs font-medium tracking-wide uppercase text-teal-deep dark:text-teal-muted">
                  {landT.heroTag}
                </p>
                <h1
                  className="mt-3 sm:mt-4 font-display font-bold tracking-tight text-[#161615] dark:text-ivory leading-[1.06]"
                  style={{ fontSize: 'clamp(2.1rem, 4vw, 3.7rem)', textWrap: 'balance' }}
                >
                  {landT.heroTitle}
                </h1>
                <p className="mt-4 sm:mt-5 text-sm sm:text-base text-[#5C5B56] dark:text-[#A1A1AA] leading-relaxed max-w-xl">
                  {landT.heroSubtitle}
                </p>

                <div className="mt-6 sm:mt-8 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setShowQuiz(true)}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[48px] rounded-xl bg-teal-deep text-white hover:bg-[#0A624C] dark:bg-teal-muted dark:text-navy dark:hover:bg-[#25AA82] text-sm font-semibold active:scale-[0.98] transition-all whitespace-nowrap shadow-sm"
                  >
                    <span>{landT.heroPrimaryCta}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthError(null);
                      setShowSignInModal(true);
                    }}
                    className="inline-flex items-center justify-center px-5 py-3 min-h-[48px] rounded-xl border border-[#E4E2DC] bg-white text-[#161615] hover:bg-[#F2F0EB] dark:border-[#27272A] dark:bg-[#18181B] dark:text-ivory dark:hover:bg-[#202024] text-sm font-medium active:scale-[0.98] transition-all whitespace-nowrap"
                  >
                    {landT.heroSecondaryCta}
                  </button>
                </div>

                <div className="mt-4">
                  <MobileAppDownloadOptions layout="inline" />
                </div>
              </div>

              <div className="mt-8 sm:mt-10 pt-6 border-t border-[#E4E2DC] dark:border-[#27272A] grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
                <button
                  type="button"
                  onClick={() => setHeroPillar('economic')}
                  className={`text-left rounded-xl p-2.5 -m-2.5 transition-colors ${
                    heroPillar === 'economic' ? 'bg-[#F2F0EB]/80 dark:bg-[#18181B]' : 'hover:bg-[#F2F0EB]/40 dark:hover:bg-[#18181B]/50'
                  }`}
                >
                  <div className="font-display text-sm font-semibold text-[#15803D] dark:text-[#4ADE80]">
                    01 · {landT.pillarMoneyTitle}
                  </div>
                  <p className="text-xs text-[#6B6A64] dark:text-gray-soft mt-1 leading-relaxed">
                    {landT.pillarMoneyDesc}
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => setHeroPillar('physical')}
                  className={`text-left rounded-xl p-2.5 -m-2.5 transition-colors ${
                    heroPillar === 'physical' ? 'bg-[#F2F0EB]/80 dark:bg-[#18181B]' : 'hover:bg-[#F2F0EB]/40 dark:hover:bg-[#18181B]/50'
                  }`}
                >
                  <div className="font-display text-sm font-semibold text-teal-deep dark:text-teal-muted">
                    02 · {landT.pillarBodyTitle}
                  </div>
                  <p className="text-xs text-[#6B6A64] dark:text-gray-soft mt-1 leading-relaxed">
                    {landT.pillarBodyDesc}
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => setHeroPillar('mental')}
                  className={`text-left rounded-xl p-2.5 -m-2.5 transition-colors ${
                    heroPillar === 'mental' ? 'bg-[#F2F0EB]/80 dark:bg-[#18181B]' : 'hover:bg-[#F2F0EB]/40 dark:hover:bg-[#18181B]/50'
                  }`}
                >
                  <div className="font-display text-sm font-semibold text-[#2563EB] dark:text-[#60A5FA]">
                    03 · {landT.pillarMindTitle}
                  </div>
                  <p className="text-xs text-[#6B6A64] dark:text-gray-soft mt-1 leading-relaxed">
                    {landT.pillarMindDesc}
                  </p>
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 flex flex-col">
              <div className="relative flex-1 min-h-[260px] sm:min-h-[360px] rounded-2xl overflow-hidden border border-[#E4E2DC] dark:border-[#27272A] bg-white dark:bg-[#18181B] shadow-sm">
                <img
                  src={heroProgressImg}
                  alt={landT.heroAlt}
                  className="w-full h-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent"
                />
                <div className="absolute bottom-3.5 left-3.5 right-3.5 sm:bottom-5 sm:left-5 sm:right-5 rounded-xl bg-white/94 dark:bg-[#141417]/94 backdrop-blur-md border border-[#E4E2DC]/80 dark:border-[#27272A] p-3.5 sm:p-4 space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-[#F2F0EB] dark:bg-[#202024] flex items-center justify-center shrink-0">
                        <ActivePreviewIcon className={`w-4 h-4 ${activePreview.accentClass}`} />
                      </div>
                      <div className="min-w-0">
                        <div className="font-mono text-xs sm:text-sm font-bold text-[#161615] dark:text-ivory tabular-nums truncate">
                          {activePreview.metric}
                        </div>
                        <div className="text-[11px] text-[#6B6A64] dark:text-gray-soft truncate">
                          {activePreview.sub}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 bg-[#F2F0EB] dark:bg-[#202024] p-1 rounded-lg shrink-0">
                      {(
                        [
                          { id: 'economic', label: landT.pillarMoneyTitle },
                          { id: 'physical', label: landT.pillarBodyTitle },
                          { id: 'mental', label: landT.pillarMindTitle },
                        ] as const
                      ).map((tabOpt) => (
                        <button
                          key={tabOpt.id}
                          type="button"
                          onClick={() => setHeroPillar(tabOpt.id)}
                          className={`px-2 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap ${
                            heroPillar === tabOpt.id
                              ? 'bg-white text-[#161615] dark:bg-[#141417] dark:text-ivory shadow-xs'
                              : 'text-[#6B6A64] hover:text-[#161615] dark:text-gray-soft dark:hover:text-ivory'
                          }`}
                        >
                          {tabOpt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* System Architecture */}
        <section id="system" className="border-t border-[#E4E2DC] dark:border-[#27272A] bg-white dark:bg-[#141417] py-16">
          <div className="max-w-7xl mx-auto px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-5">
                <div className="rounded-2xl overflow-hidden border border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4] dark:bg-[#18181B] aspect-4/3">
                  <img
                    src={pillarBalanceImg}
                    alt={landT.systemAlt}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
              <div className="lg:col-span-7 space-y-6">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-teal-deep dark:text-teal-muted">
                    {landT.systemTag}
                  </p>
                  <h2
                    className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#161615] dark:text-ivory"
                    style={{ textWrap: 'balance' }}
                  >
                    {landT.systemTitle}
                  </h2>
                  <p className="mt-3 text-sm sm:text-base text-[#5C5B56] dark:text-[#A1A1AA] leading-relaxed">
                    {landT.systemSubtitle}
                  </p>
                </div>

                <div id="pillars" className="divide-y divide-[#E4E2DC] dark:divide-[#27272A] border-t border-b border-[#E4E2DC] dark:border-[#27272A]">
                  <div className="py-4 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                    <div className="font-display text-base font-semibold text-[#15803D] dark:text-[#4ADE80]">
                      01. {landT.pillarMoneyTitle}
                    </div>
                    <p className="text-sm text-[#6B6A64] dark:text-gray-soft sm:max-w-md">
                      {landT.systemMoneyDesc}
                    </p>
                  </div>
                  <div className="py-4 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                    <div className="font-display text-base font-semibold text-teal-deep dark:text-teal-muted">
                      02. {landT.pillarBodyTitle}
                    </div>
                    <p className="text-sm text-[#6B6A64] dark:text-gray-soft sm:max-w-md">
                      {landT.systemBodyDesc}
                    </p>
                  </div>
                  <div className="py-4 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                    <div className="font-display text-base font-semibold text-[#2563EB] dark:text-[#60A5FA]">
                      03. {landT.pillarMindTitle}
                    </div>
                    <p className="text-sm text-[#6B6A64] dark:text-gray-soft sm:max-w-md">
                      {landT.systemMindDesc}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Interactive Investment Simulator Preview */}
        <section id="simulator" className="py-16 border-t border-[#E4E2DC] dark:border-[#27272A]">
          <div className="max-w-7xl mx-auto px-6">
            <div className="mb-8 max-w-2xl">
              <p className="text-xs font-medium text-[#6B6A64] dark:text-gray-soft">
                {landT.simulatorTag}
              </p>
              <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#161615] dark:text-ivory">
                {landT.simulatorTitle}
              </h2>
              <p className="mt-2 text-sm text-[#5C5B56] dark:text-[#A1A1AA]">
                {landT.simulatorSubtitle}
              </p>
            </div>
            <InvestmentSimulator compact />
          </div>
        </section>

        {/* Free vs Pro Plans */}
        <section id="plans" className="py-16 bg-white dark:bg-[#141417] border-t border-[#E4E2DC] dark:border-[#27272A]">
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
              <div className="max-w-2xl">
                <p className="text-xs font-medium text-[#6B6A64] dark:text-gray-soft">
                  {landT.plansTag}
                </p>
                <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#161615] dark:text-ivory">
                  {landT.plansTitle}
                </h2>
                <p className="mt-2 text-sm text-[#6B6A64] dark:text-gray-soft">
                  {landT.plansSubtitle}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              {/* Free Plan */}
              <div
                className="p-6 rounded-2xl border border-[#E4E2DC] bg-[#F8F7F4] dark:border-[#27272A] dark:bg-[#18181B] flex flex-col justify-between"
                style={{ boxShadow: 'var(--pe-card-shadow)' }}
              >
                <div>
                  <div className="flex items-baseline justify-between gap-4">
                    <div>
                      <h3 className="font-display text-lg font-bold text-[#161615] dark:text-ivory">
                        {landT.freePlanTitle}
                      </h3>
                      <p className="text-xs text-[#6B6A64] dark:text-gray-soft mt-1">
                        {landT.freePlanSubtitle}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="font-mono text-2xl font-bold text-[#161615] dark:text-ivory tabular-nums">
                        $0
                      </span>
                      <div className="text-[11px] text-[#6B6A64] dark:text-gray-soft">
                        {landT.freeForever}
                      </div>
                    </div>
                  </div>
                  <ul className="mt-6 space-y-3 text-xs sm:text-sm text-[#5C5B56] dark:text-[#A1A1AA]">
                    {PLAN_COMPARISON_ROWS.map((row) => {
                      const rowCopy = planRowsT[row.id as PlanComparisonRowId];
                      return (
                        <li key={row.id} className="flex items-center justify-between gap-3">
                          <span className="inline-flex items-center gap-2 min-w-0">
                            <Check className="w-4 h-4 text-teal-deep dark:text-teal-muted shrink-0" />
                            <span className="truncate">{rowCopy.label}</span>
                          </span>
                          <span className="font-mono text-xs text-[#6B6A64] dark:text-gray-soft whitespace-nowrap shrink-0">
                            {rowCopy.freeValue}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
                <button
                  type="button"
                  onClick={() => setShowQuiz(true)}
                  className="mt-8 w-full min-h-[48px] py-3 px-4 rounded-lg border border-[#E4E2DC] bg-white text-[#161615] hover:bg-[#F2F0EB] dark:border-[#27272A] dark:bg-[#202024] dark:text-ivory dark:hover:bg-[#27272A] text-sm font-medium active:scale-[0.98] transition-all"
                >
                  {landT.startFreeBtn}
                </button>
              </div>

              {/* Pro Monthly Plan ($15/mo) */}
              <div
                className="p-6 rounded-2xl border border-[#E4E2DC] bg-white dark:border-[#27272A] dark:bg-[#18181B] flex flex-col justify-between"
                style={{ boxShadow: 'var(--pe-card-shadow)' }}
              >
                <div>
                  <div className="flex items-baseline justify-between gap-4">
                    <div>
                      <h3 className="font-display text-lg font-bold text-[#161615] dark:text-ivory">
                        {landT.proMonthlyTitle}
                      </h3>
                      <p className="text-xs text-[#6B6A64] dark:text-gray-soft mt-1">
                        {landT.proMonthlySubtitle}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="font-mono text-2xl font-bold text-[#161615] dark:text-ivory tabular-nums">
                        {formatUsd(KAIROS_PRICING.monthly.priceUsd)}
                      </span>
                      <div className="text-[11px] text-[#6B6A64] dark:text-gray-soft">
                        {landT.perMonthUsd}
                      </div>
                    </div>
                  </div>
                  <ul className="mt-6 space-y-3 text-xs sm:text-sm text-[#5C5B56] dark:text-[#A1A1AA]">
                    {PLAN_COMPARISON_ROWS.map((row) => {
                      const rowCopy = planRowsT[row.id as PlanComparisonRowId];
                      return (
                        <li key={row.id} className="flex items-center justify-between gap-3">
                          <span className="inline-flex items-center gap-2 min-w-0">
                            <Check className="w-4 h-4 text-teal-deep dark:text-teal-muted shrink-0" />
                            <span className="truncate">{rowCopy.label}</span>
                          </span>
                          <span className="font-mono text-xs font-semibold text-[#161615] dark:text-ivory whitespace-nowrap shrink-0">
                            {rowCopy.proValue}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
                <button
                  type="button"
                  onClick={() => setShowQuiz(true)}
                  className="mt-8 w-full min-h-[48px] py-3 px-4 rounded-lg border border-[#161615] bg-[#161615] text-white hover:bg-[#2C2C2A] dark:border-ivory dark:bg-ivory dark:text-navy dark:hover:bg-[#E4E4E7] text-sm font-semibold active:scale-[0.98] transition-all"
                >
                  {landT.chooseProMonthlyBtn}
                </button>
              </div>

              {/* Pro Annual Plan ($79.99/yr) */}
              <div
                className="p-6 rounded-2xl border border-teal-deep/60 bg-[#F8F7F4] dark:border-teal-muted/50 dark:bg-[#18181B] flex flex-col justify-between"
                style={{ boxShadow: 'var(--pe-card-shadow)' }}
              >
                <div>
                  <div className="flex items-baseline justify-between gap-4">
                    <div>
                      <div className="text-[11px] font-semibold text-teal-deep dark:text-teal-muted tabular-nums">
                        {landT.proAnnualBadge.replace('{pct}', String(annualSavingsPct))}
                      </div>
                      <h3 className="font-display text-lg font-bold text-[#161615] dark:text-ivory mt-0.5">
                        {landT.proAnnualTitle}
                      </h3>
                      <p className="text-xs text-[#6B6A64] dark:text-gray-soft mt-1 tabular-nums">
                        {landT.proAnnualSub.replace(
                          '{price}',
                          formatUsd(KAIROS_PRICING.annual.monthlyEquivalentUsd)
                        )}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="font-mono text-2xl font-bold text-[#161615] dark:text-ivory tabular-nums">
                        {formatUsd(KAIROS_PRICING.annual.priceUsd)}
                      </span>
                      <div className="text-[11px] text-[#6B6A64] dark:text-gray-soft">
                        {landT.perYearUsd}
                      </div>
                    </div>
                  </div>
                  <ul className="mt-6 space-y-3 text-xs sm:text-sm text-[#5C5B56] dark:text-[#A1A1AA]">
                    {PLAN_COMPARISON_ROWS.map((row) => {
                      const rowCopy = planRowsT[row.id as PlanComparisonRowId];
                      return (
                        <li key={row.id} className="flex items-center justify-between gap-3">
                          <span className="inline-flex items-center gap-2 min-w-0">
                            <Check className="w-4 h-4 text-teal-deep dark:text-teal-muted shrink-0" />
                            <span className="truncate">{rowCopy.label}</span>
                          </span>
                          <span className="font-mono text-xs font-semibold text-[#161615] dark:text-ivory whitespace-nowrap shrink-0">
                            {rowCopy.proValue}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
                <button
                  type="button"
                  onClick={() => setShowQuiz(true)}
                  className="mt-8 w-full min-h-[48px] py-3 px-4 rounded-lg bg-teal-deep text-white hover:bg-[#095E49] dark:bg-teal-muted dark:text-navy dark:hover:bg-[#25AD84] text-sm font-semibold active:scale-[0.98] transition-all"
                >
                  {landT.startTrialBtn}
                </button>
              </div>
            </div>

            <div className="mt-6 rounded-xl border border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4] dark:bg-[#141417] p-4 text-xs text-[#5C5B56] dark:text-[#A1A1AA] text-center leading-relaxed">
              {landT.transparentBilling}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4] dark:bg-navy py-8 pb-[calc(2rem+env(safe-area-inset-bottom))]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#6B6A64] dark:text-gray-soft">
          <div className="inline-flex items-center gap-2 font-display font-semibold text-[#161615] dark:text-ivory">
            <KairoMascot mood="happy" size="sm" animate={false} />
            <span>Kairos Performance</span>
          </div>
          <nav className="flex flex-wrap items-center justify-center gap-5">
            <a href="#system" className="hover:text-[#161615] dark:hover:text-ivory transition-colors">
              {landT.navOverview}
            </a>
            <a href="#pillars" className="hover:text-[#161615] dark:hover:text-ivory transition-colors">
              {landT.navPillars}
            </a>
            <a href="#simulator" className="hover:text-[#161615] dark:hover:text-ivory transition-colors">
              {landT.navSimulator}
            </a>
            <a href="#plans" className="hover:text-[#161615] dark:hover:text-ivory transition-colors">
              {landT.navPlans}
            </a>
            <span className="text-[#D4D1C7] dark:text-[#3F3F46]" aria-hidden="true">|</span>
            <button
              type="button"
              onClick={() => openLegalSheet('privacy')}
              className="hover:text-[#161615] dark:hover:text-ivory transition-colors"
            >
              {(LAUNCH_COPY[language] ?? LAUNCH_COPY.en).footer.privacy}
            </button>
            <button
              type="button"
              onClick={() => openLegalSheet('terms')}
              className="hover:text-[#161615] dark:hover:text-ivory transition-colors"
            >
              {(LAUNCH_COPY[language] ?? LAUNCH_COPY.en).footer.terms}
            </button>
            <button
              type="button"
              onClick={() => openLegalSheet('refunds')}
              className="hover:text-[#161615] dark:hover:text-ivory transition-colors"
            >
              {(LAUNCH_COPY[language] ?? LAUNCH_COPY.en).footer.refunds}
            </button>
            <button
              type="button"
              onClick={() => openFeedbackModal({ category: 'question' })}
              className="hover:text-[#161615] dark:hover:text-ivory transition-colors"
            >
              {(LAUNCH_COPY[language] ?? LAUNCH_COPY.en).footer.feedback}
            </button>
          </nav>
        </div>
      </footer>

      {showSignInModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 pt-[max(1rem,env(safe-area-inset-top))] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)]">
          <div className="max-w-md w-full rounded-t-3xl sm:rounded-2xl border border-[#E4E2DC] dark:border-[#27272A] bg-white dark:bg-[#18181B] p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] sm:pb-6 space-y-5 max-h-[90dvh] overflow-y-auto">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-bold text-[#161615] dark:text-ivory">
                  {landT.signInModalTitle}
                </h2>
                <p className="text-xs text-[#6B6A64] dark:text-gray-soft mt-1">
                  {landT.signInModalSubtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowSignInModal(false)}
                aria-label={landT.closeAria}
                className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-[#6B6A64] hover:bg-[#F2F0EB] dark:text-gray-soft dark:hover:bg-[#27272A]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {authError && (
              <div className="p-3 rounded-xl border border-[#B45309]/50 bg-amber-50 text-[#92400E] dark:border-[#FBBF24]/50 dark:bg-[#261F13] text-xs dark:text-[#FBBF24]">
                {authError}
              </div>
            )}

            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={signingIn}
              className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-[#161615] text-white hover:bg-[#2C2C2A] dark:bg-ivory dark:text-navy dark:hover:bg-[#E4E4E7] text-sm font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
            >
              <Sparkles className="w-4 h-4" />
              <span>{signingIn ? landT.connecting : landT.continueGoogle}</span>
            </button>

            <div className="flex items-center gap-3 text-[11px] text-[#6B6A64] dark:text-gray-soft">
              <span className="h-px flex-1 bg-[#E4E2DC] dark:bg-[#27272A]" />
              <span>{landT.orWithEmail}</span>
              <span className="h-px flex-1 bg-[#E4E2DC] dark:bg-[#27272A]" />
            </div>

            <form onSubmit={handleEmailSignIn} className="space-y-3">
              <label className="block">
                <span className="text-xs font-medium text-[#5C5B56] dark:text-[#A1A1AA]">
                  {landT.emailLabel}
                </span>
                <div className="relative mt-1">
                  <Mail className="w-4 h-4 text-[#6B6A64] dark:text-gray-soft absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={signInEmail}
                    onChange={(e) => setSignInEmail(e.target.value)}
                    placeholder="tu@correo.com"
                    className="w-full min-h-[44px] pl-10 pr-3.5 py-2 text-sm border border-[#E4E2DC] dark:border-[#2E2E34] bg-[#F8F7F4] dark:bg-navy rounded-xl"
                  />
                </div>
              </label>
              <label className="block">
                <span className="text-xs font-medium text-[#5C5B56] dark:text-[#A1A1AA]">
                  {landT.passwordLabel}
                </span>
                <div className="relative mt-1">
                  <Lock className="w-4 h-4 text-[#6B6A64] dark:text-gray-soft absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    value={signInPassword}
                    onChange={(e) => setSignInPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full min-h-[44px] pl-10 pr-3.5 py-2 text-sm border border-[#E4E2DC] dark:border-[#2E2E34] bg-[#F8F7F4] dark:bg-navy rounded-xl"
                  />
                </div>
              </label>
              <button
                type="submit"
                disabled={signingIn}
                className="w-full min-h-[44px] px-4 py-2 rounded-xl border border-[#E4E2DC] bg-[#F2F0EB] text-[#161615] hover:bg-[#E7E4DC] dark:border-[#27272A] dark:bg-[#202024] dark:text-ivory dark:hover:bg-[#27272A] text-sm font-semibold transition-colors disabled:opacity-60"
              >
                {landT.signInEmailBtn}
              </button>
            </form>

            <div className="pt-2 border-t border-[#E4E2DC] dark:border-[#27272A] text-center">
              <button
                type="button"
                onClick={() => {
                  setShowSignInModal(false);
                  setShowQuiz(true);
                }}
                className="min-h-[44px] px-3 text-xs font-semibold text-teal-deep dark:text-teal-muted hover:underline"
              >
                {landT.newHereQuizBtn}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
