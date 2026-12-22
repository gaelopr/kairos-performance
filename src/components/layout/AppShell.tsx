import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  EASE_IN_FAST,
  EASE_OUT_EXPO,
  SPRING_SNAPPY,
} from '../../lib/motion/presets.ts';
import {
  Activity,
  Brain,
  CalendarCheck2,
  Crown,
  Landmark,
  LayoutDashboard,
  LogOut,
  Menu,
  Pause,
  Play,
  Plus,
  Search,
  Settings,
  Target,
  Timer,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.tsx';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import { useBilling } from '../../contexts/BillingContext.tsx';
import { useConfetti } from '../../contexts/ConfettiContext.tsx';
import {
  formatCountdown,
  pauseFocusTimer,
  startFocusTimer,
  useFocusTimer,
} from '../../lib/focus/focusTimer.ts';
import type { AppLanguage } from '../../types/domain.ts';
import type { NavView } from './NavView.ts';
import { CommandSpotlightModal } from './CommandSpotlightModal.tsx';
import { NatureThemeSwitcher } from './NatureThemeSwitcher.tsx';
import { PWAInstallButton } from '../pwa/PWAInstallButton.tsx';
import { QuickAddSheet, triggerQuickAddSheet } from '../mobile/QuickAddSheet.tsx';
import { KairoMascot } from '../gamification/KairoMascot.tsx';
import { KairoShopModal } from '../gamification/KairoShopModal.tsx';

export type { NavView };

type ShellGroupLabels = { overview: string; pillars: string; progress: string; quickLog: string; quickLogAria: string };

const SHELL_GROUPS_EN: ShellGroupLabels = {
  overview: 'Today',
  pillars: 'Pillars',
  progress: 'Progress',
  quickLog: 'Quick log',
  quickLogAria: 'Open quick log',
};

const SHELL_GROUPS_I18N: Record<AppLanguage, ShellGroupLabels> = {
  es: { overview: 'Hoy', pillars: 'Pilares', progress: 'Progreso', quickLog: 'Registrar', quickLogAria: 'Registro rápido' },
  en: SHELL_GROUPS_EN,
  pt: { overview: 'Hoje', pillars: 'Pilares', progress: 'Progresso', quickLog: 'Registrar', quickLogAria: 'Registro rápido' },
  fr: { overview: 'Aujourd’hui', pillars: 'Piliers', progress: 'Progrès', quickLog: 'Ajouter', quickLogAria: 'Ajout rapide' },
  de: { overview: 'Heute', pillars: 'Bereiche', progress: 'Fortschritt', quickLog: 'Erfassen', quickLogAria: 'Schnelleintrag öffnen' },
  it: { overview: 'Oggi', pillars: 'Pilastri', progress: 'Progressi', quickLog: 'Registra', quickLogAria: 'Apri registro rapido' },
};

interface AppShellProps {
  activeView: NavView;
  onNavigate: (view: NavView) => void;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ activeView, onNavigate, children }) => {
  const { data, logout } = useAuth();
  const { accessibility, language, t } = useAppPreferences();
  const { openPaywall } = useBilling();
  const { soundEnabled, toggleSound, xpSummary } = useConfetti();
  const osReduced =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const reducedMotion = accessibility.reducedMotion || osReduced;
  const sh = t.core.shell;
  const shellGroups: ShellGroupLabels = SHELL_GROUPS_I18N[language] ?? SHELL_GROUPS_EN;
  const [mobileOpen, setMobileOpen] = useState(false);
  const [spotlightOpen, setSpotlightOpen] = useState(false);
  const [kairoShopOpen, setKairoShopOpen] = useState(false);
  const focusTimer = useFocusTimer();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSpotlightOpen((prev) => !prev);
        return;
      }
      const target = e.target as HTMLElement | null;
      const isEditable =
        !target ||
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT' ||
        target.isContentEditable;
      if (
        !isEditable &&
        !spotlightOpen &&
        !kairoShopOpen &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        !e.shiftKey &&
        e.key.toLowerCase() === 'q'
      ) {
        e.preventDefault();
        triggerQuickAddSheet('menu');
      }
    };
    const onOpenSpotlight = () => setSpotlightOpen(true);
    const onOpenKairoShop = () => setKairoShopOpen(true);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('kairos:open-spotlight', onOpenSpotlight);
    window.addEventListener('kairos:open-kairo-shop', onOpenKairoShop);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('kairos:open-spotlight', onOpenSpotlight);
      window.removeEventListener('kairos:open-kairo-shop', onOpenKairoShop);
    };
  }, [spotlightOpen, kairoShopOpen]);

  const activePillars = data?.profile.activePillars ?? ['economic', 'physical', 'mental'];

  const VIEW_LABELS: Record<NavView, string> = {
    dashboard: t.nav.dashboard,
    economic: t.nav.economic,
    physical: t.nav.physical,
    mental: t.nav.mental,
    goals: t.nav.goals,
    reviews: t.nav.reviews,
    analytics: t.nav.reviews,
    settings: t.nav.settings,
  };

  const navItems: Array<{
    id: NavView;
    group: 'overview' | 'pillars' | 'progress';
    label: string;
    shortLabel: string;
    icon: React.ComponentType<{ className?: string }>;
    visible: boolean;
  }> = [
    { id: 'dashboard', group: 'overview', label: t.nav.dashboard, shortLabel: t.nav.homeShort, icon: LayoutDashboard, visible: true },
    { id: 'economic', group: 'pillars', label: t.nav.economic, shortLabel: t.nav.economicShort, icon: Landmark, visible: activePillars.includes('economic') },
    { id: 'physical', group: 'pillars', label: t.nav.physical, shortLabel: t.nav.physicalShort, icon: Activity, visible: activePillars.includes('physical') },
    { id: 'mental', group: 'pillars', label: t.nav.mental, shortLabel: t.nav.mentalShort, icon: Brain, visible: activePillars.includes('mental') },
    { id: 'goals', group: 'progress', label: t.nav.goals, shortLabel: t.nav.goalsShort, icon: Target, visible: true },
    { id: 'reviews', group: 'progress', label: t.nav.reviews, shortLabel: t.nav.reviewsShort, icon: CalendarCheck2, visible: true },
  ];

  const mobileTabs = navItems.filter((item) => item.visible).slice(0, 5);
  const groupedSections: Array<{
    key: 'overview' | 'pillars' | 'progress';
    title: string;
    items: typeof navItems;
  }> = [
    { key: 'overview' as const, title: shellGroups.overview, items: navItems.filter((i) => i.visible && i.group === 'overview') },
    { key: 'pillars' as const, title: shellGroups.pillars, items: navItems.filter((i) => i.visible && i.group === 'pillars') },
    { key: 'progress' as const, title: shellGroups.progress, items: navItems.filter((i) => i.visible && i.group === 'progress') },
  ].filter((sec) => sec.items.length > 0);

  const handleSelect = (id: NavView) => {
    onNavigate(id);
    setMobileOpen(false);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full justify-between pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))] pr-4 bg-[var(--pe-sidebar-bg)] text-[var(--pe-text)] border-r border-[var(--pe-border)] backdrop-blur-md">
      <div>
        <div className="px-2 pb-5 border-b border-[var(--pe-border)] flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <KairoMascot mood="happy" size="sm" animate={false} />
            <span className="font-display text-sm font-bold tracking-tight text-[var(--pe-text)] whitespace-nowrap truncate">
              Kairos Performance
            </span>
          </div>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-[var(--pe-text-muted)] hover:text-[var(--pe-text)]"
            aria-label={sh.closeNavAria}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="mt-5 space-y-4">
          {groupedSections.map((section) => (
            <div key={section.key} className="space-y-1">
              <div className="px-3 text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--pe-text-muted)]">
                {section.title}
              </div>
              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive =
                  activeView === item.id || (item.id === 'reviews' && activeView === 'analytics');
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelect(item.id)}
                    className={`relative w-full flex items-center gap-3 px-3 py-2.5 min-h-[44px] lg:min-h-[40px] rounded-lg text-sm font-medium transition-colors duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] whitespace-nowrap ${
                      isActive
                        ? 'text-white dark:text-navy'
                        : 'text-[var(--pe-text-secondary)] hover:text-[var(--pe-text)] hover:bg-[var(--pe-inset)]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="shell-nav-active-desktop"
                        transition={SPRING_SNAPPY}
                        aria-hidden="true"
                        className="absolute inset-0 rounded-lg bg-[var(--pe-accent-teal)]"
                      />
                    )}
                    <Icon className="relative z-10 w-4 h-4 shrink-0" />
                    <span className="relative z-10">{item.label}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </nav>
      </div>

      <div className="pt-4 border-t border-[var(--pe-border)] space-y-1">
        <button
          type="button"
          onClick={() => handleSelect('settings')}
          className={`relative w-full flex items-center gap-3 px-3 py-2 min-h-[44px] lg:min-h-[40px] rounded-lg text-sm font-medium transition-colors duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] whitespace-nowrap ${
            activeView === 'settings'
              ? 'text-white dark:text-navy'
              : 'text-[var(--pe-text-secondary)] hover:text-[var(--pe-text)] hover:bg-[var(--pe-inset)]'
          }`}
        >
          {activeView === 'settings' && (
            <motion.span
              layoutId="shell-nav-active-desktop"
              transition={SPRING_SNAPPY}
              aria-hidden="true"
              className="absolute inset-0 rounded-lg bg-[var(--pe-accent-teal)]"
            />
          )}
          <Settings className="relative z-10 w-4 h-4 shrink-0" />
          <span className="relative z-10">{t.nav.settings}</span>
        </button>

        <div className="px-3 py-2 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-xs font-medium text-[var(--pe-text)] truncate">
              {data?.profile.fullName || data?.user.displayName || data?.user.email}
            </div>
            <div className="text-[11px] text-[var(--pe-text-muted)] mt-0.5 tabular-nums">
              {`${sh.levelPrefix} ${xpSummary.level}`} ·{' '}
              {data?.profile.planTier === 'pro'
                ? data.subscription?.status === 'trialing'
                  ? sh.proTrial
                  : sh.proLabel
                : sh.freeTier}
            </div>
          </div>
          {data?.profile.planTier !== 'pro' ? (
            <button
              type="button"
              onClick={() => openPaywall('general')}
              className="px-3 py-1.5 min-h-[44px] sm:min-h-[34px] rounded-md bg-[var(--pe-text)] text-[var(--pe-canvas)] text-[10px] font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0 hover:opacity-90 transition-opacity"
            >
              <Crown className="w-3 h-3" />
              <span>{sh.proLabel}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleSelect('settings')}
              className="px-2.5 py-1 min-h-[44px] sm:min-h-[30px] rounded bg-[var(--pe-control)] text-[var(--pe-accent-teal)] text-[10px] font-bold inline-flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              <Crown className="w-3 h-3" />
              <span>{sh.proLabel.toUpperCase()}</span>
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={logout}
          className="w-full flex items-center gap-3 px-3 py-2 min-h-[44px] lg:min-h-[40px] rounded-lg text-xs font-medium text-[var(--pe-text-muted)] hover:text-[var(--pe-text)] hover:bg-[var(--pe-inset)] transition-colors"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>{t.nav.signOut}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-[100dvh] pe-botanical-canvas text-[var(--pe-text)] flex overflow-x-clip">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-[224px] shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              key="mobile-drawer"
              initial={reducedMotion ? { opacity: 0 } : { x: '-100%' }}
              animate={reducedMotion ? { opacity: 1 } : { x: 0 }}
              exit={
                reducedMotion
                  ? { opacity: 0, transition: { duration: 0.1 } }
                  : { x: '-100%', transition: { duration: 0.16, ease: EASE_IN_FAST } }
              }
              transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
              className="w-68 max-w-[82vw] h-full will-change-transform"
            >
              {sidebarContent}
            </motion.div>
            <motion.button
              key="mobile-drawer-backdrop"
              type="button"
              aria-label={sh.closeNavAria}
              onClick={() => setMobileOpen(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.14, ease: EASE_IN_FAST } }}
              transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
              className="flex-1 bg-black/50 backdrop-blur-xs"
            />
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Viewport */}
      <div className="flex-1 min-w-0 flex flex-col pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)]">
        <header className="sticky top-0 z-20 bg-[var(--pe-header-bg)] backdrop-blur-md border-b border-[var(--pe-border)] pt-[env(safe-area-inset-top)] transition-colors duration-200">
          <div className="h-14 px-3.5 sm:px-8 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="lg:hidden min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-[var(--pe-text-secondary)] hover:text-[var(--pe-text)] hover:bg-[var(--pe-inset)] transition-colors"
                aria-label={sh.openMenuAria}
              >
                <Menu className="w-4 h-4" />
              </button>
              <span className="font-display text-sm sm:text-base font-semibold text-[var(--pe-text)] truncate">
                {VIEW_LABELS[activeView]}
              </span>
            </div>

            <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
              {(focusTimer.status === 'running' || focusTimer.status === 'paused') && (
                <div className="inline-flex items-center rounded-lg border border-[var(--pe-accent-blue)]/35 bg-[var(--pe-inset)] overflow-hidden shrink-0 mr-0.5">
                  <button
                    type="button"
                    onClick={() => triggerQuickAddSheet('focus')}
                    aria-label={t.core.dashboard.focusOptionsAria}
                    className="min-h-[44px] sm:min-h-[36px] px-2.5 flex items-center gap-1.5 text-xs font-mono font-semibold text-[var(--pe-accent-blue)] hover:bg-[var(--pe-control)] transition-colors tabular-nums"
                  >
                    <Timer className="w-3.5 h-3.5 shrink-0" />
                    <span>{formatCountdown(focusTimer.remainingSeconds)}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (focusTimer.status === 'running') {
                        pauseFocusTimer();
                      } else {
                        startFocusTimer();
                      }
                    }}
                    aria-label={
                      focusTimer.status === 'running'
                        ? t.core.dashboard.pause
                        : t.core.quickAdd.focus.start
                    }
                    className="min-h-[44px] min-w-[38px] sm:min-h-[36px] sm:min-w-[32px] flex items-center justify-center border-l border-[var(--pe-border)] text-[var(--pe-text)] hover:bg-[var(--pe-control)] transition-colors"
                  >
                    {focusTimer.status === 'running' ? (
                      <Pause className="w-3.5 h-3.5" />
                    ) : (
                      <Play className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              )}
              <button
                type="button"
                onClick={() => triggerQuickAddSheet('menu')}
                aria-label={shellGroups.quickLogAria}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-lg bg-[var(--pe-accent-teal)] text-white dark:text-navy text-xs font-semibold hover:opacity-90 active:scale-[0.98] transition-all whitespace-nowrap shrink-0 mr-1"
              >
                <Plus className="w-3.5 h-3.5 shrink-0" />
                <span>{shellGroups.quickLog}</span>
                <span className="hidden md:inline font-mono text-[10px] opacity-80 ml-0.5">
                  Q
                </span>
              </button>
              <button
                type="button"
                onClick={() => setSpotlightOpen(true)}
                aria-label={sh.searchAria}
                className="min-h-[44px] min-w-[44px] sm:min-h-[38px] sm:min-w-0 sm:px-2.5 flex items-center justify-center gap-1.5 rounded-lg text-[var(--pe-text-secondary)] hover:text-[var(--pe-text)] hover:bg-[var(--pe-inset)] transition-colors whitespace-nowrap shrink-0"
              >
                <Search className="w-4 h-4 shrink-0" />
                <span className="hidden sm:inline text-xs font-medium">{sh.searchShort}</span>
                <span className="hidden md:inline font-mono text-[10px] text-[var(--pe-text-muted)]">
                  ⌘K
                </span>
              </button>
              <NatureThemeSwitcher variant="popover" />
              <button
                type="button"
                onClick={() => void toggleSound()}
                aria-label={soundEnabled ? sh.muteSounds : sh.enableSounds}
                title={soundEnabled ? sh.soundOn : sh.muted}
                className={`min-h-[44px] min-w-[44px] sm:min-h-[38px] sm:min-w-[38px] flex items-center justify-center rounded-lg transition-colors shrink-0 ${
                  soundEnabled
                    ? 'text-[var(--pe-accent-teal)] hover:bg-[var(--pe-inset)]'
                    : 'text-[var(--pe-text-muted)] hover:text-[var(--pe-text)] hover:bg-[var(--pe-inset)]'
                }`}
              >
                {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </button>
              <PWAInstallButton compactMobile />
              <button
                type="button"
                onClick={() => handleSelect('reviews')}
                className="hidden sm:inline-flex items-center px-2.5 py-1.5 min-h-[38px] rounded-lg text-xs font-medium text-[var(--pe-text-secondary)] hover:text-[var(--pe-text)] hover:bg-[var(--pe-inset)] transition-colors whitespace-nowrap shrink-0"
              >
                {t.nav.weeklyReviewBtn}
              </button>
              <button
                type="button"
                onClick={() => handleSelect('settings')}
                className="sm:hidden min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-[var(--pe-text-secondary)] hover:text-[var(--pe-text)] hover:bg-[var(--pe-inset)] shrink-0 transition-colors"
                aria-label={t.nav.settings}
              >
                <Settings className="w-4 h-4" />
              </button>
            </div>
          </div>
        </header>

        <main className="relative flex-1 px-3.5 py-5 sm:p-8 pb-[calc(5.5rem+env(safe-area-inset-bottom))] lg:pb-8 max-w-[1200px] w-full mx-auto">
          <div className="relative z-10">{children}</div>
        </main>
      </div>

      {/* Fixed Mobile Bottom Tab Bar */}
      <nav
        aria-label={sh.mobileNavAria}
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[var(--pe-sidebar-bg)] backdrop-blur-md border-t border-[var(--pe-border)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)]"
      >
        <div
          className="grid items-center h-14"
          style={{ gridTemplateColumns: `repeat(${mobileTabs.length}, minmax(0, 1fr))` }}
        >
          {mobileTabs.map((item) => {
            const Icon = item.icon;
            const isActive =
              activeView === item.id || (item.id === 'reviews' && activeView === 'analytics');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`relative flex flex-col items-center justify-center min-h-[52px] py-1 transition-colors duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  isActive ? 'text-[var(--pe-accent-teal)]' : 'text-[var(--pe-text-muted)]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="shell-nav-active-mobile"
                    transition={SPRING_SNAPPY}
                    className="absolute top-0 w-7 h-0.5 rounded-full bg-[var(--pe-accent-teal)]"
                  />
                )}
                <Icon className={`w-5 h-5 transition-transform duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] ${isActive ? 'stroke-[2.2] scale-105' : 'stroke-[1.7]'}`} />
                <span className={`text-[10px] mt-0.5 leading-tight tracking-tight ${isActive ? 'font-semibold' : 'font-medium'}`}>
                  {item.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      <QuickAddSheet onNavigate={onNavigate} hideFloatingTrigger={activeView === 'economic'} />
      <CommandSpotlightModal open={spotlightOpen} onClose={() => setSpotlightOpen(false)} />
      <KairoShopModal open={kairoShopOpen} onClose={() => setKairoShopOpen(false)} />
    </div>
  );
};
