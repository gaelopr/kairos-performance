import React, { Suspense, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { AuthProvider, useAuth } from './contexts/AuthContext.tsx';
import { AppPreferencesProvider, useAppPreferences } from './contexts/AppPreferencesContext.tsx';
import { ConfettiProvider } from './contexts/ConfettiContext.tsx';
import { BillingProvider } from './contexts/BillingContext.tsx';
import { createFadeSlideVariants } from './lib/motion/presets.ts';
import { PaywallModal } from './components/billing/PaywallModal.tsx';
import { AppShell, type NavView } from './components/layout/AppShell.tsx';
import type { NavigationIntent } from './components/layout/NavView.ts';
import { ReportContentModal } from './components/legal/ReportContentModal.tsx';
import { LegalQuickSheet } from './components/legal/LegalQuickSheet.tsx';
import { FeedbackModal } from './components/support/FeedbackModal.tsx';
import { ErrorBoundary } from './components/ui/ErrorBoundary.tsx';
import { OfflineIndicator } from './components/pwa/OfflineIndicator.tsx';
import { BiometricLockGate } from './components/security/BiometricLockGate.tsx';
import { FocusTimerAudioController } from './components/mental/FocusTimerAudioController.tsx';
import { PeriodicAdController } from './components/ads/PeriodicAdController.tsx';

const LandingPage = React.lazy(() => import('./pages/LandingPage.tsx').then((m) => ({ default: m.LandingPage })));
const OnboardingPage = React.lazy(() => import('./pages/OnboardingPage.tsx').then((m) => ({ default: m.OnboardingPage })));
const DashboardPage = React.lazy(() => import('./pages/DashboardPage.tsx').then((m) => ({ default: m.DashboardPage })));
const EconomicPage = React.lazy(() => import('./pages/EconomicPage.tsx').then((m) => ({ default: m.EconomicPage })));
const PhysicalPage = React.lazy(() => import('./pages/PhysicalPage.tsx').then((m) => ({ default: m.PhysicalPage })));
const MentalPage = React.lazy(() => import('./pages/MentalPage.tsx').then((m) => ({ default: m.MentalPage })));
const GoalsPage = React.lazy(() => import('./pages/GoalsPage.tsx').then((m) => ({ default: m.GoalsPage })));
const ReviewsPage = React.lazy(() => import('./pages/ReviewsPage.tsx').then((m) => ({ default: m.ReviewsPage })));
const SettingsPage = React.lazy(() => import('./pages/SettingsPage.tsx').then((m) => ({ default: m.SettingsPage })));
import { apiRequest } from './lib/api.ts';
import {
  captureReferralParamsFromUrl,
  clearPendingInviteUsername,
  readPendingInviteUsername,
} from './lib/retention/referrals.ts';
import { checkAndFireWebReminderTick, syncLocalReminders } from './lib/notifications/localReminders.ts';
import type { WorkspacePatch } from './types/domain.ts';

const ProgressEngineRouter: React.FC = () => {
  const { firebaseUser, authLoading, workspaceLoading, workspaceError, data, applyWorkspacePatch, refreshWorkspace, logout } = useAuth();
  const { language, accessibility, t } = useAppPreferences();
  const osReduced =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const reducedMotion = accessibility.reducedMotion || osReduced;
  const viewVariants = createFadeSlideVariants({
    yOffset: 8,
    reducedMotion,
    enterDuration: 0.2,
    exitDuration: 0.12,
  });
  const [activeView, setActiveView] = useState<NavView>(() => {
    if (typeof window === 'undefined') return 'dashboard';
    const param = new URLSearchParams(window.location.search).get('view');
    if (
      param === 'dashboard' ||
      param === 'economic' ||
      param === 'physical' ||
      param === 'mental' ||
      param === 'goals' ||
      param === 'reviews' ||
      param === 'analytics' ||
      param === 'settings'
    ) {
      return param;
    }
    return 'dashboard';
  });
  const inviteProcessedRef = useRef(false);

  useEffect(() => {
    captureReferralParamsFromUrl();
  }, []);

  useEffect(() => {
    const handleNavigateEvent = (event: Event) => {
      const detail = (event as CustomEvent<NavigationIntent>).detail;
      if (!detail?.view) return;
      setActiveView(detail.view);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('kairos:navigate', handleNavigateEvent);
    return () => window.removeEventListener('kairos:navigate', handleNavigateEvent);
  }, []);

  useEffect(() => {
    if (!data || !data.profile.onboardingCompleted || inviteProcessedRef.current) return;
    const pendingInvite = readPendingInviteUsername();
    if (!pendingInvite) return;
    inviteProcessedRef.current = true;

    const alreadyConnected =
      data.profile.username === pendingInvite ||
      data.friendsLeaderboard.some((entry) => entry.username === pendingInvite);

    if (alreadyConnected) {
      clearPendingInviteUsername();
      return;
    }

    apiRequest<WorkspacePatch>('/api/social/friends', {
      method: 'POST',
      body: JSON.stringify({ usernameOrInvite: pendingInvite }),
    })
      .then((updated) => {
        applyWorkspacePatch(updated);
      })
      .catch(() => {
        // invalid or missing invite username should not block workspace
      })
      .finally(() => {
        clearPendingInviteUsername();
      });
  }, [applyWorkspacePatch, data]);

  useEffect(() => {
    const reminderSettings = data?.preferences?.reminderSettings;
    if (!reminderSettings?.enabled) return;

    void syncLocalReminders(reminderSettings, language, data?.streakSummary.currentStreak ?? 0);
    const interval = window.setInterval(() => {
      checkAndFireWebReminderTick(reminderSettings, language, data?.streakSummary.currentStreak ?? 0);
    }, 30_000);
    return () => window.clearInterval(interval);
  }, [data?.preferences?.reminderSettings, data?.streakSummary?.currentStreak, language]);

  const pageFallback = (
    <div className="min-h-dvh bg-[#F8F7F4] dark:bg-navy flex items-center justify-center pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)]">
      <div className="text-sm text-[#6F6F6A] dark:text-gray-soft">
        {t.core.app.loading}
      </div>
    </div>
  );

  const viewFallback = (
    <div className="py-16 flex items-center justify-center">
      <div className="text-sm text-[#6F6F6A] dark:text-gray-soft">
        {t.core.app.loading}
      </div>
    </div>
  );

  if (authLoading) {
    return pageFallback;
  }

  if (!firebaseUser) {
    return (
      <Suspense fallback={pageFallback}>
        <LandingPage />
      </Suspense>
    );
  }

  if (workspaceLoading && !data) {
    return (
      <div className="min-h-dvh bg-[#F8F7F4] dark:bg-navy flex items-center justify-center pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)]">
        <div className="text-sm text-[#6F6F6A] dark:text-gray-soft">
          {t.core.app.openingWorkspace}
        </div>
      </div>
    );
  }

  if (workspaceError && !data) {
    return (
      <div className="min-h-dvh bg-[#F8F7F4] dark:bg-navy flex items-center justify-center px-6 pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] pl-[max(1.5rem,env(safe-area-inset-left))] pr-[max(1.5rem,env(safe-area-inset-right))]">
        <div className="max-w-md w-full bg-white dark:bg-[#18181B] border border-[#E4E2DC] dark:border-[#27272A] rounded-xl p-6 space-y-4">
          <h1 className="font-display text-lg font-semibold text-[#161615] dark:text-ivory">
            {t.core.app.loadErrorTitle}
          </h1>
          <p className="text-sm text-[#6F6F6A] dark:text-gray-soft">{workspaceError}</p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => void refreshWorkspace({ forceTokenRefresh: true })}
              className="min-h-[44px] px-4 py-2 rounded-lg bg-[#161615] text-white dark:bg-ivory dark:text-navy text-xs font-semibold"
            >
              {t.core.app.retry}
            </button>
            <button
              type="button"
              onClick={logout}
              className="min-h-[44px] px-4 py-2 rounded-lg border border-[#E4E2DC] dark:border-[#27272A] text-xs font-medium text-[#454542] dark:text-graphite"
            >
              {t.core.app.signOut}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (data && !data.profile.onboardingCompleted) {
    return (
      <Suspense fallback={pageFallback}>
        <OnboardingPage />
      </Suspense>
    );
  }

  const viewTitleMap: Record<NavView, string> = t.core.app.viewTitles;

  return (
    <AppShell activeView={activeView} onNavigate={setActiveView}>
      <ErrorBoundary key={activeView} scope="view" viewName={viewTitleMap[activeView]}>
        <Suspense fallback={viewFallback}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeView}
              variants={viewVariants}
              initial="initial"
              animate="animate"
              exit="exit"
            >
              {activeView === 'dashboard' && <DashboardPage onNavigate={setActiveView} />}
              {activeView === 'economic' && <EconomicPage />}
              {activeView === 'physical' && <PhysicalPage />}
              {activeView === 'mental' && <MentalPage />}
              {activeView === 'goals' && <GoalsPage />}
              {activeView === 'reviews' && <ReviewsPage />}
              {activeView === 'analytics' && <ReviewsPage initialTab="trends" />}
              {activeView === 'settings' && <SettingsPage />}
            </motion.div>
          </AnimatePresence>
        </Suspense>
      </ErrorBoundary>
      <PeriodicAdController activeView={activeView} />
    </AppShell>
  );
};

const MotionConfiguredApp: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { accessibility } = useAppPreferences();
  return (
    <MotionConfig reducedMotion={accessibility.reducedMotion ? 'always' : 'user'}>
      {children}
    </MotionConfig>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <AppPreferencesProvider>
        <MotionConfiguredApp>
          <ConfettiProvider>
            <BillingProvider>
              <ErrorBoundary scope="root">
                <ProgressEngineRouter />
              </ErrorBoundary>
              <PaywallModal />
              <ReportContentModal />
              <LegalQuickSheet />
              <FeedbackModal />
              <OfflineIndicator />
              <BiometricLockGate />
              <FocusTimerAudioController />
            </BillingProvider>
          </ConfettiProvider>
        </MotionConfiguredApp>
      </AppPreferencesProvider>
    </AuthProvider>
  );
}
