import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { EASE_IN_FAST, EASE_OUT_EXPO } from '../../lib/motion/presets.ts';
import {
  Activity,
  Barcode,
  BookOpen,
  Brain,
  CalendarCheck2,
  Droplets,
  Dumbbell,
  Flame,
  Landmark,
  LayoutDashboard,
  Moon,
  Palette,
  Pause,
  Play,
  Search,
  Settings,
  Sparkles,
  Sun,
  Target,
  Timer,
  TrendingUp,
  Users,
  Utensils,
  Volume2,
  X,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.tsx';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import { useConfetti } from '../../contexts/ConfettiContext.tsx';
import { apiRequest } from '../../lib/api.ts';
import { HOME_TABS_COPY, type DashboardHomeTab } from '../../lib/dashboard/homeTabs.ts';
import { pauseFocusTimer, startFocusTimer, useFocusTimer } from '../../lib/focus/focusTimer.ts';
import { todayIso } from '../../lib/utils/format.ts';
import { triggerQuickAddSheet } from '../mobile/QuickAddSheet.tsx';
import { navigateToSection } from './NavView.ts';
import { NATURE_THEME_IDS } from '../../lib/theme/natureTheme.ts';
import type { NutritionEntryItem } from '../../types/domain.ts';

interface CommandSpotlightModalProps {
  open: boolean;
  onClose: () => void;
}

interface SpotlightItem {
  id: string;
  group: 'actions' | 'sections' | 'personal';
  label: string;
  meta?: string;
  keywords: string;
  icon: React.ComponentType<{ className?: string }>;
  onSelect: () => void;
}

function normalizeSearch(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

export const CommandSpotlightModal: React.FC<CommandSpotlightModalProps> = ({ open, onClose }) => {
  const { data, setData, syncWorkspaceSilent } = useAuth();
  const { language, resolvedTheme, setThemeMode, setNatureTheme, timezone, t } = useAppPreferences();
  const { soundEnabled, toggleSound, celebrate } = useConfetti();
  const focusTimer = useFocusTimer();
  const sp = t.core.spotlight;
  const homeTabsCopy = HOME_TABS_COPY[language] || HOME_TABS_COPY.en;
  const today = todayIso(timezone);

  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [waterBusy, setWaterBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setActiveIndex(0);
    const id = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 30);
    return () => window.clearTimeout(id);
  }, [open]);

  const logWater = async (ml: number, label: string) => {
    if (waterBusy) return;
    setWaterBusy(true);
    try {
      const created = await apiRequest<NutritionEntryItem>('/api/physical/nutrition', {
        method: 'POST',
        body: JSON.stringify({
          loggedOn: today,
          mealType: 'snack',
          foodName: 'Water',
          calories: 0,
          proteinG: 0,
          carbsG: 0,
          fatG: 0,
          fiberG: 0,
          waterMl: ml,
          notes: 'Spotlight',
        }),
      });
      setData((prev) =>
        prev ? { ...prev, nutritionEntries: [created, ...prev.nutritionEntries] } : prev
      );
      void syncWorkspaceSilent();
      celebrate({ xp: 5, sound: 'xp', mood: 'happy', label });
      onClose();
    } catch {
      onClose();
      triggerQuickAddSheet('nutrition');
    } finally {
      setWaterBusy(false);
    }
  };

  const activePillars = useMemo(
    () => new Set(data?.profile.activePillars ?? ['economic', 'physical', 'mental']),
    [data?.profile.activePillars]
  );

  const allItems = useMemo<SpotlightItem[]>(() => {
    if (!data) return [];

    const items: SpotlightItem[] = [
      {
        id: 'act-water-250',
        group: 'actions',
        label: sp.actions.water250,
        keywords: 'water hydration drink ml 250 agua beber hidratacion',
        icon: Droplets,
        onSelect: () => void logWater(250, sp.actions.water250),
      },
      {
        id: 'act-water-500',
        group: 'actions',
        label: sp.actions.water500,
        keywords: 'water hydration bottle ml 500 agua botella',
        icon: Droplets,
        onSelect: () => void logWater(500, sp.actions.water500),
      },
      {
        id: 'act-focus',
        group: 'actions',
        label: focusTimer.status === 'running' ? sp.actions.focusPause : sp.actions.focus25,
        meta: '25m',
        keywords: 'focus timer pomodoro 25m pause enfoque temporizador',
        icon: focusTimer.status === 'running' ? Pause : Play,
        onSelect: () => {
          if (focusTimer.status === 'running') {
            pauseFocusTimer();
          } else {
            startFocusTimer({ targetMinutes: 25 });
          }
          onClose();
        },
      },
      {
        id: 'act-focus-50',
        group: 'actions',
        label: `${t.core.quickAdd.focus.deepWork} · 50m`,
        meta: '50m',
        keywords: 'focus timer deep work 50m pomodoro bloque enfoque largo',
        icon: Timer,
        onSelect: () => {
          startFocusTimer({ targetMinutes: 50, mode: 'work' });
          onClose();
        },
      },
      {
        id: 'act-meal',
        group: 'actions',
        label: sp.actions.quickMeal,
        keywords: 'meal food calories protein comida calorias proteina desayuno almuerzo cena',
        icon: Utensils,
        onSelect: () => {
          onClose();
          triggerQuickAddSheet('nutrition');
        },
      },
      {
        id: 'act-money',
        group: 'actions',
        label: sp.actions.quickMoney,
        keywords: 'money expense income cash transaction gasto ingreso dinero compra',
        icon: Landmark,
        onSelect: () => {
          onClose();
          triggerQuickAddSheet('money');
        },
      },
      {
        id: 'act-workout',
        group: 'actions',
        label: sp.actions.quickWorkout,
        keywords: 'workout gym training strength cardio entreno rutina ejercicio',
        icon: Dumbbell,
        onSelect: () => {
          onClose();
          triggerQuickAddSheet('workout');
        },
      },
      {
        id: 'act-barcode',
        group: 'actions',
        label: sp.actions.scanBarcode,
        keywords: 'barcode scan camera product codigo barras escanear',
        icon: Barcode,
        onSelect: () => {
          onClose();
          triggerQuickAddSheet('nutrition', { openBarcode: true });
        },
      },
      {
        id: 'act-theme',
        group: 'actions',
        label: sp.actions.toggleTheme,
        keywords: 'theme dark light mode appearance tema claro oscuro',
        icon: resolvedTheme === 'dark' ? Sun : Moon,
        onSelect: () => {
          setThemeMode(resolvedTheme === 'dark' ? 'light' : 'dark');
          onClose();
        },
      },
      {
        id: 'act-sound',
        group: 'actions',
        label: sp.actions.toggleSound,
        meta: soundEnabled ? t.core.shell.soundOn : t.core.shell.muted,
        keywords: 'sound audio mute chime efectos sonido silencio',
        icon: Volume2,
        onSelect: () => {
          void toggleSound();
          onClose();
        },
      },
      {
        id: 'act-kairo-shop',
        group: 'actions',
        label: t.core.gamification.shop.spotlightLabel,
        keywords: 'kairo mascot companion shop customize skin hat aura points taller tienda',
        icon: Palette,
        onSelect: () => {
          onClose();
          if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('kairos:open-kairo-shop'));
          }
        },
      },
      ...NATURE_THEME_IDS.map((themeId) => ({
        id: `act-nature-${themeId}`,
        group: 'actions' as const,
        label: `${t.settings.natureSwitcherLabel}: ${t.settings.natureThemes[themeId].name}`,
        meta: t.settings.natureThemes[themeId].flora,
        keywords: `nature theme botanical forest green deep ocean sunset desert gradient ${t.settings.natureThemes[themeId].name}`,
        icon: Palette,
        onSelect: () => {
          setNatureTheme(themeId);
          onClose();
        },
      })),
    ];

    // Section deep links
    const jumpToHomeTab = (tab: DashboardHomeTab) => {
      navigateToSection('dashboard');
      window.setTimeout(() => {
        window.dispatchEvent(new CustomEvent('kairos:set-home-tab', { detail: { tab } }));
      }, 20);
      onClose();
    };

    items.push(
      {
        id: 'sec-dashboard',
        group: 'sections',
        label: sp.sections.dashboard,
        keywords: 'dashboard home inicio resumen hoy',
        icon: LayoutDashboard,
        onSelect: () => jumpToHomeTab('today'),
      },
      {
        id: 'sec-insights-briefing',
        group: 'sections',
        label: homeTabsCopy.insightsTab,
        keywords: 'weekly briefing ai insights analytics resumen ia analisis semanal',
        icon: Sparkles,
        onSelect: () => jumpToHomeTab('insights'),
      },
      {
        id: 'sec-social-quests',
        group: 'sections',
        label: homeTabsCopy.socialTab,
        keywords: 'social friends quests leaderboard challenges duelos amigos retos',
        icon: Users,
        onSelect: () => jumpToHomeTab('social'),
      }
    );

    if (activePillars.has('physical')) {
      items.push(
        {
          id: 'sec-nutrition',
          group: 'sections',
          label: sp.sections.nutrition,
          keywords: 'nutrition diet food macros calories nutricion comida macros',
          icon: Flame,
          onSelect: () => {
            navigateToSection('physical', 'nutrition');
            onClose();
          },
        },
        {
          id: 'sec-workouts',
          group: 'sections',
          label: sp.sections.workouts,
          keywords: 'workouts gym routines exercises entrenamientos ejercicios pesas',
          icon: Dumbbell,
          onSelect: () => {
            navigateToSection('physical', 'workouts');
            onClose();
          },
        },
        {
          id: 'sec-body-habits',
          group: 'sections',
          label: sp.sections.bodyHabits,
          keywords: 'habits measurements badges weight habitos medidas insignias peso',
          icon: Activity,
          onSelect: () => {
            navigateToSection('physical', 'habits');
            onClose();
          },
        }
      );
    }

    if (activePillars.has('mental')) {
      items.push(
        {
          id: 'sec-deep-work',
          group: 'sections',
          label: sp.sections.deepWork,
          keywords: 'deep work study focus timer trabajo profundo estudio enfoque',
          icon: Brain,
          onSelect: () => {
            navigateToSection('mental', 'work');
            onClose();
          },
        },
        {
          id: 'sec-sleep',
          group: 'sections',
          label: sp.sections.sleep,
          keywords: 'sleep rest bedtime sueno descanso dormir',
          icon: Moon,
          onSelect: () => {
            navigateToSection('mental', 'sleep');
            onClose();
          },
        },
        {
          id: 'sec-journal',
          group: 'sections',
          label: sp.sections.journal,
          keywords: 'journal diary reflection gratitude diario reflexion notas',
          icon: BookOpen,
          onSelect: () => {
            navigateToSection('mental', 'journal');
            onClose();
          },
        },
        {
          id: 'sec-reading',
          group: 'sections',
          label: sp.sections.reading,
          keywords: 'reading books pages lectura libros paginas',
          icon: BookOpen,
          onSelect: () => {
            navigateToSection('mental', 'reading');
            onClose();
          },
        }
      );
    }

    if (activePillars.has('economic')) {
      items.push(
        {
          id: 'sec-transactions',
          group: 'sections',
          label: sp.sections.transactions,
          keywords: 'transactions expenses income cashflow movimientos gastos ingresos',
          icon: Landmark,
          onSelect: () => {
            navigateToSection('economic', 'transactions');
            onClose();
          },
        },
        {
          id: 'sec-savings',
          group: 'sections',
          label: sp.sections.savings,
          keywords: 'savings budget envelopes ahorros presupuesto',
          icon: Landmark,
          onSelect: () => {
            navigateToSection('economic', 'savings');
            onClose();
          },
        },
        {
          id: 'sec-debt',
          group: 'sections',
          label: t.economic.tabs.debt,
          keywords: 'debt avalanche snowball payoff calculator deuda bola de nieve avalancha',
          icon: Landmark,
          onSelect: () => {
            navigateToSection('economic', 'debt');
            onClose();
          },
        },
        {
          id: 'sec-simulator',
          group: 'sections',
          label: sp.sections.simulator,
          keywords: 'simulator fi compound interest freedom simulador interes compuesto',
          icon: TrendingUp,
          onSelect: () => {
            navigateToSection('economic', 'simulator');
            onClose();
          },
        },
        {
          id: 'sec-portfolio',
          group: 'sections',
          label: sp.sections.portfolio,
          keywords: 'portfolio investments assets stocks portafolio inversiones activos',
          icon: TrendingUp,
          onSelect: () => {
            navigateToSection('economic', 'portfolio');
            onClose();
          },
        }
      );
    }

    items.push(
      {
        id: 'sec-goals',
        group: 'sections',
        label: sp.sections.goals,
        keywords: 'goals milestones targets objetivos metas',
        icon: Target,
        onSelect: () => {
          navigateToSection('goals');
          onClose();
        },
      },
      {
        id: 'sec-reviews',
        group: 'sections',
        label: sp.sections.reviews,
        keywords: 'reviews monthly weekly reports trends revision reportes tendencias',
        icon: CalendarCheck2,
        onSelect: () => {
          navigateToSection('reviews', 'weekly');
          onClose();
        },
      },
      {
        id: 'sec-settings',
        group: 'sections',
        label: sp.sections.settings,
        keywords: 'settings preferences biometric reminders billing configuracion ajustes biometria',
        icon: Settings,
        onSelect: () => {
          navigateToSection('settings');
          onClose();
        },
      }
    );

    // Personal Habits & Goals
    for (const habit of data.habits.filter((h) => h.isActive).slice(0, 12)) {
      items.push({
        id: `hab-${habit.id}`,
        group: 'personal',
        label: habit.name,
        meta: sp.habitTag,
        keywords: `${habit.name} ${habit.pillar} habit habito`,
        icon: Activity,
        onSelect: () => {
          if (habit.pillar === 'physical') {
            navigateToSection('physical', 'habits');
          } else {
            navigateToSection('dashboard');
          }
          onClose();
        },
      });
    }

    for (const goal of data.goals.filter((g) => g.status !== 'completed').slice(0, 12)) {
      items.push({
        id: `goal-${goal.id}`,
        group: 'personal',
        label: goal.title,
        meta: sp.goalTag,
        keywords: `${goal.title} ${goal.pillar} goal objetivo meta`,
        icon: Target,
        onSelect: () => {
          navigateToSection('goals');
          onClose();
        },
      });
    }

    return items;
  }, [
    data,
    sp,
    homeTabsCopy,
    t.core.quickAdd.focus.deepWork,
    focusTimer.status,
    resolvedTheme,
    soundEnabled,
    t.core.shell.soundOn,
    t.core.shell.muted,
    activePillars,
    setThemeMode,
    setNatureTheme,
    toggleSound,
    onClose,
  ]);

  const filteredItems = useMemo(() => {
    const q = normalizeSearch(query);
    if (!q) {
      // Curated quick-start order when search input is empty
      const defaultActions = allItems.filter((item) => item.group === 'actions').slice(0, 6);
      const defaultSections = allItems.filter((item) => item.group === 'sections').slice(0, 6);
      return [...defaultActions, ...defaultSections];
    }
    const terms = q.split(/\s+/).filter(Boolean);
    return allItems.filter((item) => {
      const haystack = normalizeSearch(`${item.label} ${item.meta ?? ''} ${item.keywords}`);
      return terms.every((term) => haystack.includes(term));
    });
  }, [allItems, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (filteredItems.length === 0) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (prev + 1) % filteredItems.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) => (prev - 1 + filteredItems.length) % filteredItems.length);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        filteredItems[activeIndex]?.onSelect();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, filteredItems, activeIndex, onClose]);

  const groupedOrder: Array<{ key: SpotlightItem['group']; title: string }> = [
    { key: 'actions', title: sp.actionsGroup },
    { key: 'sections', title: sp.sectionsGroup },
    { key: 'personal', title: sp.personalGroup },
  ];

  let runningIndex = -1;

  return (
    <AnimatePresence>
      {open && data && (
        <motion.div
          key="spotlight-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.12, ease: EASE_IN_FAST } }}
          transition={{ duration: 0.16, ease: EASE_OUT_EXPO }}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-start sm:items-center justify-center p-3 sm:p-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))]"
          role="dialog"
          aria-modal="true"
          aria-label={sp.dialogAria}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            key="spotlight-panel"
            initial={{ opacity: 0, y: -10, scale: 0.975 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{
              opacity: 0,
              y: -6,
              scale: 0.98,
              transition: { duration: 0.12, ease: EASE_IN_FAST },
            }}
            transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
            className="w-full max-w-lg bg-white dark:bg-[#18181B] border border-[#E4E2DC] dark:border-[#27272A] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[82dvh] will-change-transform"
          >
        {/* Search Header */}
        <div className="px-4 py-3 border-b border-[#E4E2DC] dark:border-[#27272A] flex items-center gap-2.5">
          <Search className="w-4 h-4 text-[#6F6F6A] dark:text-gray-soft shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={sp.placeholder}
            className="flex-1 min-w-0 bg-transparent text-sm text-[#161615] dark:text-ivory placeholder:text-[#6F6F6A] dark:placeholder:text-gray-soft focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label={sp.closeAria}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-[#6F6F6A] hover:text-[#161615] hover:bg-[#F2F0EB] dark:text-gray-soft dark:hover:text-ivory dark:hover:bg-[#27272A] shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results */}
        <div className="overflow-y-auto p-2.5 space-y-3">
          {filteredItems.length === 0 ? (
            <div className="py-10 px-4 text-center space-y-1">
              <div className="text-sm font-semibold text-[#161615] dark:text-ivory">
                {sp.emptyTitle}
              </div>
              <div className="text-xs text-[#6F6F6A] dark:text-gray-soft">
                {sp.emptyDesc}
              </div>
            </div>
          ) : (
            groupedOrder.map((grp) => {
              const groupRows = filteredItems.filter((item) => item.group === grp.key);
              if (groupRows.length === 0) return null;
              return (
                <div key={grp.key} className="space-y-1">
                  <div className="px-2.5 pt-1 text-[11px] font-medium text-[#6F6F6A] dark:text-gray-soft">
                    {grp.title}
                  </div>
                  {groupRows.map((item) => {
                    runningIndex += 1;
                    const idx = runningIndex;
                    const isActive = idx === activeIndex;
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={item.onSelect}
                        className={`w-full min-h-[44px] px-3 py-2 rounded-xl flex items-center justify-between gap-3 text-left transition-colors ${
                          isActive
                            ? 'bg-[#F2F0EB] text-[#161615] dark:bg-[#27272A] dark:text-ivory'
                            : 'text-[#454542] hover:bg-[#F8F7F4] dark:text-graphite dark:hover:bg-[#202024]'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Icon
                            className={`w-4 h-4 shrink-0 ${
                              isActive
                                ? 'text-teal-deep dark:text-teal-muted'
                                : 'text-[#6F6F6A] dark:text-gray-soft'
                            }`}
                          />
                          <span className="text-sm font-medium truncate">{item.label}</span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          {item.meta && (
                            <span className="text-[11px] font-medium text-[#6F6F6A] dark:text-gray-soft whitespace-nowrap">
                              {item.meta}
                            </span>
                          )}
                          {isActive && (
                            <span className="hidden sm:inline-flex px-1.5 py-0.5 rounded border border-[#D4D2CA] dark:border-[#3F3F46] font-mono text-[10px] text-[#6F6F6A] dark:text-gray-soft">
                              ↵
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              );
            })
          )}
        </div>

        {/* Footer Hint */}
        <div className="hidden sm:flex items-center justify-between px-4 py-2 border-t border-[#E4E2DC] dark:border-[#27272A] text-[11px] text-[#6F6F6A] dark:text-gray-soft">
          <span>↑↓ · Enter</span>
          <span>{sp.escHint}</span>
        </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
