import React, { useMemo, useState } from 'react';
import { ArrowRight, BarChart3 } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import {
  buildQuickAnalyticsSnapshot,
  type QuickAnalyticsWindowDays,
} from '../../lib/calculations/dashboardAnalytics.ts';
import { formatCents } from '../../lib/utils/format.ts';
import type { AppLanguage, BootstrapPayload, Pillar } from '../../types/domain.ts';
import { triggerQuickAddSheet } from '../mobile/QuickAddSheet.tsx';
import type { NavView } from '../layout/NavView.ts';
import { EmptyBlock, Panel, ProgressBar } from '../ui/Primitives.tsx';

interface QuickAnalyticsOverviewCardProps {
  data: BootstrapPayload;
  todayIso: string;
  onNavigate: (view: NavView) => void;
}

interface OverviewCopy {
  title: string;
  fullAnalytics: string;
  activeDays: string;
  actionsLogged: string;
  vsPriorPrefix: string;
  newActivity: string;
  steadyPace: string;
  consistencyLabel: string;
  daysUnit: string;
  goalAlignmentLabel: string;
  noGoalsYet: string;
  setGoalsCta: string;
  statusMet: string;
  statusClose: string;
  statusBelow: string;
  dailyMomentum: string;
  actionsShort: string;
  goalsShort: string;
  workoutsLabel: string;
  focusLabel: string;
  savingsLabel: string;
  netFlowLabel: string;
  sessionsShort: string;
  emptyTitle: string;
  emptyDesc: string;
  logFirstAction: string;
}

const OVERVIEW_COPY: Record<AppLanguage, OverviewCopy> = {
  es: {
    title: 'Resumen Analítico Rápido',
    fullAnalytics: 'Analítica completa',
    activeDays: 'días activos',
    actionsLogged: 'registros',
    vsPriorPrefix: 'vs',
    newActivity: 'Nueva actividad',
    steadyPace: 'Ritmo estable',
    consistencyLabel: 'Consistencia',
    daysUnit: 'días',
    goalAlignmentLabel: 'Progreso de metas',
    noGoalsYet: 'Sin metas activas',
    setGoalsCta: 'Definir metas',
    statusMet: 'En objetivo',
    statusClose: 'Cerca',
    statusBelow: 'Por mejorar',
    dailyMomentum: 'Actividad diaria por pilar',
    actionsShort: 'reg.',
    goalsShort: 'metas',
    workoutsLabel: 'Entrenos',
    focusLabel: 'Enfoque',
    savingsLabel: 'Tasa ahorro',
    netFlowLabel: 'Flujo mes',
    sessionsShort: 'ses.',
    emptyTitle: 'Sin registros en este periodo',
    emptyDesc: 'Registra un entreno, comida, sesión de enfoque o movimiento para ver tu ritmo diario.',
    logFirstAction: 'Registrar actividad',
  },
  en: {
    title: 'Quick Analytics Overview',
    fullAnalytics: 'Full Analytics',
    activeDays: 'active days',
    actionsLogged: 'actions',
    vsPriorPrefix: 'vs prior',
    newActivity: 'New activity',
    steadyPace: 'Steady pace',
    consistencyLabel: 'Consistency',
    daysUnit: 'days',
    goalAlignmentLabel: 'Goal Progress',
    noGoalsYet: 'No active goals',
    setGoalsCta: 'Set goals',
    statusMet: 'On target',
    statusClose: 'Close',
    statusBelow: 'Behind target',
    dailyMomentum: 'Daily activity by pillar',
    actionsShort: 'logs',
    goalsShort: 'goals',
    workoutsLabel: 'Workouts',
    focusLabel: 'Focus',
    savingsLabel: 'Savings rate',
    netFlowLabel: 'Month net',
    sessionsShort: 'sess.',
    emptyTitle: 'No activity logged in this window',
    emptyDesc: 'Log a workout, meal, focus session, or transaction to visualize daily momentum.',
    logFirstAction: 'Log First Entry',
  },
  pt: {
    title: 'Resumo Analítico Rápido',
    fullAnalytics: 'Análise completa',
    activeDays: 'dias ativos',
    actionsLogged: 'registros',
    vsPriorPrefix: 'vs ant.',
    newActivity: 'Nova atividade',
    steadyPace: 'Ritmo estável',
    consistencyLabel: 'Consistência',
    daysUnit: 'dias',
    goalAlignmentLabel: 'Progresso das metas',
    noGoalsYet: 'Sem metas ativas',
    setGoalsCta: 'Definir metas',
    statusMet: 'No alvo',
    statusClose: 'Perto',
    statusBelow: 'Abaixo',
    dailyMomentum: 'Atividade diária por pilar',
    actionsShort: 'reg.',
    goalsShort: 'metas',
    workoutsLabel: 'Treinos',
    focusLabel: 'Foco',
    savingsLabel: 'Taxa poupança',
    netFlowLabel: 'Fluxo mês',
    sessionsShort: 'sess.',
    emptyTitle: 'Sem registros neste período',
    emptyDesc: 'Registre um treino, refeição, sessão de foco ou transação para ver seu ritmo.',
    logFirstAction: 'Registrar atividade',
  },
  fr: {
    title: 'Aperçu Analytique Rapide',
    fullAnalytics: 'Analyse complète',
    activeDays: 'jours actifs',
    actionsLogged: 'actions',
    vsPriorPrefix: 'vs préc.',
    newActivity: 'Nouvelle activité',
    steadyPace: 'Rythme stable',
    consistencyLabel: 'Régularité',
    daysUnit: 'jours',
    goalAlignmentLabel: 'Progrès objectifs',
    noGoalsYet: 'Aucun objectif actif',
    setGoalsCta: 'Définir objectifs',
    statusMet: 'Atteint',
    statusClose: 'Proche',
    statusBelow: 'En retard',
    dailyMomentum: 'Activité quotidienne par pilier',
    actionsShort: 'entrées',
    goalsShort: 'obj.',
    workoutsLabel: 'Séances',
    focusLabel: 'Focus',
    savingsLabel: 'Taux d’épargne',
    netFlowLabel: 'Solde mois',
    sessionsShort: 'sess.',
    emptyTitle: 'Aucune donnée sur cette période',
    emptyDesc: 'Enregistrez une séance, un repas, du focus ou une transaction pour suivre votre élan.',
    logFirstAction: 'Ajouter une entrée',
  },
  de: {
    title: 'Schnelle Analyse-Übersicht',
    fullAnalytics: 'Vollständige Analyse',
    activeDays: 'aktive Tage',
    actionsLogged: 'Einträge',
    vsPriorPrefix: 'vs Vorp.',
    newActivity: 'Neue Aktivität',
    steadyPace: 'Konstant',
    consistencyLabel: 'Beständigkeit',
    daysUnit: 'Tage',
    goalAlignmentLabel: 'Zielfortschritt',
    noGoalsYet: 'Keine aktiven Ziele',
    setGoalsCta: 'Ziele festlegen',
    statusMet: 'Im Ziel',
    statusClose: 'Nah dran',
    statusBelow: 'Rückstand',
    dailyMomentum: 'Tägliche Aktivität nach Säule',
    actionsShort: 'Eintr.',
    goalsShort: 'Ziele',
    workoutsLabel: 'Workouts',
    focusLabel: 'Fokus',
    savingsLabel: 'Sparquote',
    netFlowLabel: 'Monatsfluss',
    sessionsShort: 'Einh.',
    emptyTitle: 'Keine Einträge in diesem Zeitraum',
    emptyDesc: 'Erfasse ein Training, eine Mahlzeit, Fokuszeit oder Buchung für deine Übersicht.',
    logFirstAction: 'Eintrag erfassen',
  },
  it: {
    title: 'Panoramica Analitica Rapida',
    fullAnalytics: 'Analisi completa',
    activeDays: 'giorni attivi',
    actionsLogged: 'azioni',
    vsPriorPrefix: 'vs prec.',
    newActivity: 'Nuova attività',
    steadyPace: 'Ritmo stabile',
    consistencyLabel: 'Costanza',
    daysUnit: 'giorni',
    goalAlignmentLabel: 'Progresso obiettivi',
    noGoalsYet: 'Nessun obiettivo attivo',
    setGoalsCta: 'Imposta obiettivi',
    statusMet: 'In linea',
    statusClose: 'Vicino',
    statusBelow: 'In ritardo',
    dailyMomentum: 'Attività giornaliera per pilastro',
    actionsShort: 'reg.',
    goalsShort: 'obiett.',
    workoutsLabel: 'Allenamenti',
    focusLabel: 'Focus',
    savingsLabel: 'Tasso risparmio',
    netFlowLabel: 'Flusso mese',
    sessionsShort: 'sess.',
    emptyTitle: 'Nessun dato in questo periodo',
    emptyDesc: 'Registra un allenamento, un pasto, una sessione di focus o una spesa per iniziare.',
    logFirstAction: 'Registra attività',
  },
};

const PILLAR_STYLES: Record<
  Pillar,
  { colorVar: string; textClass: string }
> = {
  economic: {
    colorVar: 'var(--pe-accent-emerald)',
    textClass: 'text-[var(--pe-accent-emerald)]',
  },
  physical: {
    colorVar: 'var(--pe-accent-teal)',
    textClass: 'text-[var(--pe-accent-teal)]',
  },
  mental: {
    colorVar: 'var(--pe-accent-blue)',
    textClass: 'text-[var(--pe-accent-blue)]',
  },
};

export const QuickAnalyticsOverviewCard: React.FC<QuickAnalyticsOverviewCardProps> = ({
  data,
  todayIso,
  onNavigate,
}) => {
  const { language, t } = useAppPreferences();
  const [windowDays, setWindowDays] = useState<QuickAnalyticsWindowDays>(7);
  const copy = OVERVIEW_COPY[language] || OVERVIEW_COPY.en;
  const currency = data.profile.currency || 'USD';

  const snapshot = useMemo(
    () => buildQuickAnalyticsSnapshot(data, todayIso, windowDays, language),
    [data, todayIso, windowDays, language]
  );

  const visiblePillars: Pillar[] = useMemo(() => {
    const allowed: Pillar[] = ['economic', 'physical', 'mental'];
    const filtered = data.profile.activePillars.filter((p): p is Pillar =>
      allowed.includes(p as Pillar)
    );
    return filtered.length > 0 ? filtered : allowed;
  }, [data.profile.activePillars]);

  const pillarLabel = (p: Pillar) => {
    if (p === 'economic') return t.dailyHabits.economic;
    if (p === 'physical') return t.dailyHabits.physical;
    return t.dailyHabits.mental;
  };

  const maxPillarActions = Math.max(
    1,
    ...visiblePillars.map((p) => snapshot.pillarEvents[p])
  );

  const goalStatusLabel =
    snapshot.weightedGoals.overallStatus === 'met'
      ? copy.statusMet
      : snapshot.weightedGoals.overallStatus === 'close'
        ? copy.statusClose
        : copy.statusBelow;

  const goalStatusTone =
    snapshot.weightedGoals.overallStatus === 'met'
      ? 'text-[var(--pe-accent-teal)]'
      : snapshot.weightedGoals.overallStatus === 'close'
        ? 'text-[var(--pe-accent-blue)]'
        : 'text-[var(--pe-accent-amber)]';

  const deltaLabel =
    snapshot.deltaPct !== null
      ? `${snapshot.deltaPct > 0 ? '+' : ''}${snapshot.deltaPct}% ${copy.vsPriorPrefix} ${windowDays}d`
      : snapshot.totalEvents > 0
        ? copy.newActivity
        : copy.steadyPace;

  const deltaColor =
    snapshot.deltaPct === null
      ? snapshot.totalEvents > 0
        ? 'text-[var(--pe-accent-teal)]'
        : 'text-[var(--pe-text-muted)]'
      : snapshot.deltaPct >= 0
        ? 'text-[var(--pe-accent-teal)]'
        : 'text-[var(--pe-accent-amber)]';

  return (
    <Panel className="p-5 sm:p-6 space-y-5">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-[var(--pe-accent-teal)] shrink-0" />
            <h2 className="font-display text-base sm:text-lg font-semibold tracking-tight text-[var(--pe-text)] truncate">
              {copy.title}
            </h2>
          </div>
          <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[var(--pe-text-muted)] tabular-nums">
            <span>
              {snapshot.activeDays}/{windowDays} {copy.activeDays}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {snapshot.totalEvents} {copy.actionsLogged}
            </span>
            <span aria-hidden="true">·</span>
            <span className={`font-mono font-semibold ${deltaColor}`}>{deltaLabel}</span>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap shrink-0">
          <div
            role="group"
            aria-label={copy.dailyMomentum}
            className="inline-flex items-center gap-1 p-1 rounded-lg bg-[var(--pe-inset)] border border-[var(--pe-border)]"
          >
            {([7, 14, 30] as const).map((days) => {
              const active = windowDays === days;
              return (
                <button
                  key={days}
                  type="button"
                  onClick={() => setWindowDays(days)}
                  className={`min-h-[44px] sm:min-h-[34px] px-3 sm:px-2.5 py-1 rounded-md font-mono text-xs font-semibold whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-[var(--pe-surface)] text-[var(--pe-text)] shadow-xs'
                      : 'text-[var(--pe-text-muted)] hover:text-[var(--pe-text)]'
                  }`}
                >
                  {days}D
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => onNavigate('analytics')}
            className="min-h-[44px] sm:min-h-[40px] px-3 py-1.5 rounded-lg border border-[var(--pe-border)] bg-[var(--pe-inset)] hover:bg-[var(--pe-control)] text-xs font-semibold text-[var(--pe-text)] inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
          >
            <span>{copy.fullAnalytics}</span>
            <ArrowRight className="w-3.5 h-3.5 text-[var(--pe-accent-teal)]" />
          </button>
        </div>
      </div>

      {/* Main Analytics Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch pt-1">
        {/* Left: Core Metrics + Pillar Breakdown */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-4">
          {/* Headline KPI Pair */}
          <div className="grid grid-cols-2 gap-4 pb-4 border-b border-[var(--pe-border)]">
            <div className="min-w-0">
              <div className="text-xs text-[var(--pe-text-muted)]">{copy.consistencyLabel}</div>
              <div className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[var(--pe-text)] tabular-nums leading-none">
                {snapshot.consistencyPct}%
              </div>
              <div className="mt-1.5 font-mono text-[11px] text-[var(--pe-text-muted)] tabular-nums">
                {snapshot.activeDays}/{windowDays} {copy.daysUnit}
              </div>
            </div>

            <div className="min-w-0">
              <div className="text-xs text-[var(--pe-text-muted)]">{copy.goalAlignmentLabel}</div>
              {snapshot.weightedGoals.activeCount > 0 ? (
                <>
                  <div className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[var(--pe-text)] tabular-nums leading-none">
                    {snapshot.weightedGoals.weightedAggregatePct}%
                  </div>
                  <div className={`mt-1.5 text-[11px] font-semibold ${goalStatusTone}`}>
                    {goalStatusLabel} · {snapshot.weightedGoals.activeCount} {copy.goalsShort}
                  </div>
                </>
              ) : (
                <div className="mt-1.5 space-y-1">
                  <div className="text-xs font-medium text-[var(--pe-text-secondary)]">
                    {copy.noGoalsYet}
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('goals')}
                    className="min-h-[44px] sm:min-h-0 text-xs font-semibold text-[var(--pe-accent-teal)] hover:underline inline-flex items-center gap-1"
                  >
                    <span>{copy.setGoalsCta}</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Pillar Progress & Activity Bars */}
          <div className="space-y-3">
            {visiblePillars.map((pillar) => {
              const style = PILLAR_STYLES[pillar];
              const breakdown = snapshot.weightedGoals.byPillar[pillar];
              const actions = snapshot.pillarEvents[pillar];
              const hasGoals = breakdown.activeCount > 0 || breakdown.completedCount > 0;
              const barPct = hasGoals
                ? breakdown.avgPct
                : snapshot.totalEvents > 0
                  ? Math.round((actions / maxPillarActions) * 100)
                  : 0;

              return (
                <div key={pillar} className="space-y-1.5">
                  <div className="flex items-baseline justify-between gap-2 text-xs">
                    <span className={`font-semibold truncate ${style.textClass}`}>
                      {pillarLabel(pillar)}
                    </span>
                    <span className="font-mono text-[11px] text-[var(--pe-text-muted)] tabular-nums shrink-0">
                      <span className="font-semibold text-[var(--pe-text)]">
                        {actions} {copy.actionsShort}
                      </span>
                      {hasGoals && (
                        <span>
                          {' '}
                          · {breakdown.avgPct}% {copy.goalsShort}
                        </span>
                      )}
                    </span>
                  </div>
                  <ProgressBar percent={barPct} colorHex={style.colorVar} />
                </div>
              );
            })}
          </div>

          {/* Bottom Tabular Micro-Metrics */}
          <div className="pt-3 border-t border-[var(--pe-border)] grid grid-cols-3 gap-3">
            <div className="min-w-0">
              <div className="text-[11px] text-[var(--pe-text-muted)] truncate">
                {copy.workoutsLabel}
              </div>
              <div className="mt-0.5 font-mono text-sm font-semibold text-[var(--pe-text)] tabular-nums truncate">
                {snapshot.workoutsCount}
              </div>
              <div className="text-[11px] font-mono text-[var(--pe-text-muted)] tabular-nums truncate">
                {snapshot.workoutMinutes}m
              </div>
            </div>

            <div className="min-w-0">
              <div className="text-[11px] text-[var(--pe-text-muted)] truncate">
                {copy.focusLabel}
              </div>
              <div className="mt-0.5 font-mono text-sm font-semibold text-[var(--pe-text)] tabular-nums truncate">
                {snapshot.focusHours}h
              </div>
              <div className="text-[11px] font-mono text-[var(--pe-text-muted)] tabular-nums truncate">
                {snapshot.focusSessionsCount} {copy.sessionsShort}
              </div>
            </div>

            <div className="min-w-0">
              <div className="text-[11px] text-[var(--pe-text-muted)] truncate">
                {snapshot.savingsRatePct !== null ? copy.savingsLabel : copy.netFlowLabel}
              </div>
              <div className="mt-0.5 font-mono text-sm font-semibold text-[var(--pe-text)] tabular-nums truncate">
                {snapshot.savingsRatePct !== null
                  ? `${snapshot.savingsRatePct}%`
                  : formatCents(snapshot.monthNetCashflowCents, currency, language)}
              </div>
              <div className="text-[11px] font-mono text-[var(--pe-text-muted)] tabular-nums truncate">
                {formatCents(snapshot.monthNetCashflowCents, currency, language)}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Daily Stacked Pillar Activity Chart */}
        <div className="lg:col-span-7 flex flex-col justify-between gap-3 lg:pl-5 lg:border-l lg:border-[var(--pe-border)]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium text-[var(--pe-text-secondary)]">
              {copy.dailyMomentum}
            </span>
            <div className="flex items-center gap-3 text-[11px] text-[var(--pe-text-muted)]">
              {visiblePillars.map((pillar) => (
                <span key={pillar} className="inline-flex items-center gap-1.5 whitespace-nowrap">
                  <span
                    className="w-2.5 h-2.5 rounded-[2px] shrink-0"
                    style={{ backgroundColor: PILLAR_STYLES[pillar].colorVar }}
                  />
                  <span>{pillarLabel(pillar)}</span>
                </span>
              ))}
            </div>
          </div>

          {snapshot.totalEvents > 0 ? (
            <div className="h-48 sm:h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={snapshot.series}
                  margin={{ top: 8, right: 6, left: -18, bottom: 0 }}
                  barCategoryGap={windowDays === 30 ? '18%' : '28%'}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="var(--pe-chart-grid)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="shortDate"
                    tick={{ fontSize: 11, fill: 'var(--pe-chart-tick)' }}
                    tickLine={false}
                    axisLine={false}
                    minTickGap={windowDays === 7 ? 8 : 22}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: 'var(--pe-chart-tick)' }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: 'var(--pe-inset)', opacity: 0.65 }}
                    contentStyle={{
                      backgroundColor: 'var(--pe-chart-tooltip-bg)',
                      borderColor: 'var(--pe-chart-tooltip-border)',
                      color: 'var(--pe-chart-tooltip-text)',
                      borderRadius: '10px',
                      fontSize: '12px',
                    }}
                  />
                  {visiblePillars.includes('economic') && (
                    <Bar
                      dataKey="economic"
                      name={pillarLabel('economic')}
                      stackId="pillar"
                      fill="var(--pe-accent-emerald)"
                      radius={
                        !visiblePillars.includes('physical') && !visiblePillars.includes('mental')
                          ? [3, 3, 0, 0]
                          : [0, 0, 0, 0]
                      }
                    />
                  )}
                  {visiblePillars.includes('physical') && (
                    <Bar
                      dataKey="physical"
                      name={pillarLabel('physical')}
                      stackId="pillar"
                      fill="var(--pe-accent-teal)"
                      radius={!visiblePillars.includes('mental') ? [3, 3, 0, 0] : [0, 0, 0, 0]}
                    />
                  )}
                  {visiblePillars.includes('mental') && (
                    <Bar
                      dataKey="mental"
                      name={pillarLabel('mental')}
                      stackId="pillar"
                      fill="var(--pe-accent-blue)"
                      radius={[3, 3, 0, 0]}
                    />
                  )}
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyBlock
              title={copy.emptyTitle}
              description={copy.emptyDesc}
              actionLabel={copy.logFirstAction}
              onAction={() => triggerQuickAddSheet('workout')}
            />
          )}
        </div>
      </div>
    </Panel>
  );
};
