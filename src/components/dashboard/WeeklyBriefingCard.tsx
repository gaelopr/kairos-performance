import React, { useMemo, useState } from 'react';
import { ArrowRight, Brain, Dumbbell, Loader2, Sparkles, Wallet } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.tsx';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import { useBilling } from '../../contexts/BillingContext.tsx';
import { ApiError, apiRequest } from '../../lib/api.ts';
import { getPlanEntitlements } from '../../lib/billing/plans.ts';
import { computeWeeklyBriefingSnapshot } from '../../lib/calculations/weeklyBriefing.ts';
import { formatCents } from '../../lib/utils/format.ts';
import type { AppLanguage, Pillar } from '../../types/domain.ts';
import { navigateToSection } from '../layout/NavView.ts';
import { Panel } from '../ui/Primitives.tsx';

interface AiWeeklyBriefingResponse {
  briefing: {
    headline: string;
    synthesis: string;
    moneyFitnessConnection: string;
    focusConnection: string;
    nextWeekActions: Array<{ pillar: Pillar; title: string }>;
  };
}

interface BriefingCardCopy {
  kicker: string;
  generateAi: string;
  generating: string;
  aiGeneratedTag: string;
  localSnapshotTag: string;
  workoutsStat: string;
  focusStat: string;
  spentStat: string;
  nextMovesLabel: string;
  connectionsLabel: string;
  errorFallback: string;
}

const CARD_COPY: Record<AppLanguage, BriefingCardCopy> = {
  es: {
    kicker: 'Briefing semanal · Dinero, físico y foco',
    generateAi: 'Generar análisis con IA',
    generating: 'Analizando semana...',
    aiGeneratedTag: 'Síntesis IA',
    localSnapshotTag: 'Resumen 7 días',
    workoutsStat: 'Entrenos',
    focusStat: 'Foco profundo',
    spentStat: 'Gasto 7d',
    nextMovesLabel: '3 ajustes clave',
    connectionsLabel: 'Conexiones entre pilares',
    errorFallback: 'No se pudo generar el briefing con IA en este momento.',
  },
  en: {
    kicker: 'Weekly Briefing · Money, Fitness & Focus',
    generateAi: 'Generate AI Briefing',
    generating: 'Synthesizing week...',
    aiGeneratedTag: 'AI Synthesis',
    localSnapshotTag: '7-Day Snapshot',
    workoutsStat: 'Workouts',
    focusStat: 'Deep Focus',
    spentStat: '7d Spend',
    nextMovesLabel: 'Key Adjustments',
    connectionsLabel: 'Cross-Pillar Signals',
    errorFallback: 'Unable to generate the AI weekly briefing right now.',
  },
  pt: {
    kicker: 'Resumo semanal · Dinheiro, treino e foco',
    generateAi: 'Gerar análise com IA',
    generating: 'Analisando semana...',
    aiGeneratedTag: 'Síntese IA',
    localSnapshotTag: 'Resumo 7 dias',
    workoutsStat: 'Treinos',
    focusStat: 'Foco profundo',
    spentStat: 'Gastos 7d',
    nextMovesLabel: 'Ajustes-chave',
    connectionsLabel: 'Conexões entre pilares',
    errorFallback: 'Não foi possível gerar o resumo com IA agora.',
  },
  fr: {
    kicker: 'Bilan hebdo · Finances, sport & focus',
    generateAi: 'Générer l’analyse IA',
    generating: 'Analyse de la semaine...',
    aiGeneratedTag: 'Synthèse IA',
    localSnapshotTag: 'Bilan 7 jours',
    workoutsStat: 'Séances',
    focusStat: 'Focus profond',
    spentStat: 'Dépenses 7j',
    nextMovesLabel: 'Actions clés',
    connectionsLabel: 'Liens inter-piliers',
    errorFallback: 'Impossible de générer le bilan IA pour le moment.',
  },
  de: {
    kicker: 'Wochen-Briefing · Finanzen, Fitness & Fokus',
    generateAi: 'KI-Briefing erstellen',
    generating: 'Woche wird analysiert...',
    aiGeneratedTag: 'KI-Synthese',
    localSnapshotTag: '7-Tage-Überblick',
    workoutsStat: 'Workouts',
    focusStat: 'Deep Focus',
    spentStat: 'Ausgaben 7T',
    nextMovesLabel: 'Nächste Schritte',
    connectionsLabel: 'Säulen-Verbindungen',
    errorFallback: 'KI-Wochenbriefing konnte gerade nicht erstellt werden.',
  },
  it: {
    kicker: 'Briefing settimanale · Denaro, fitness e focus',
    generateAi: 'Genera briefing IA',
    generating: 'Analisi settimana...',
    aiGeneratedTag: 'Sintesi IA',
    localSnapshotTag: 'Riepilogo 7 giorni',
    workoutsStat: 'Allenamenti',
    focusStat: 'Focus profondo',
    spentStat: 'Spese 7g',
    nextMovesLabel: 'Prossime mosse',
    connectionsLabel: 'Connessioni tra pilastri',
    errorFallback: 'Impossibile generare il briefing IA al momento.',
  },
};

export const WeeklyBriefingCard: React.FC = () => {
  const { data } = useAuth();
  const { language, t } = useAppPreferences();
  const { openPaywall } = useBilling();
  const copy = CARD_COPY[language] || CARD_COPY.en;
  const isPro = getPlanEntitlements(data?.profile.planTier).aiCoachQuickLog;

  const [aiBriefing, setAiBriefing] = useState<AiWeeklyBriefingResponse['briefing'] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const snapshot = useMemo(
    () => (data ? computeWeeklyBriefingSnapshot(data, new Date(), language) : null),
    [data, language]
  );

  if (!data || !snapshot) return null;

  const { stats } = snapshot;

  const handleGenerateAi = async () => {
    if (!isPro) {
      openPaywall('ai_coach');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest<AiWeeklyBriefingResponse>('/api/ai/weekly-briefing', {
        method: 'POST',
        body: JSON.stringify({ language }),
      });
      setAiBriefing(res.briefing);
    } catch (err: any) {
      if (
        (err instanceof ApiError && (err.status === 403 || err.code === 'PRO_REQUIRED')) ||
        err?.code === 'PRO_REQUIRED'
      ) {
        openPaywall('ai_coach');
        return;
      }
      setError(err?.message || copy.errorFallback);
    } finally {
      setLoading(false);
    }
  };

  const pillarIcon = (pillar: Pillar) => {
    if (pillar === 'economic') return <Wallet className="w-3.5 h-3.5 text-[var(--pe-accent-emerald)] shrink-0" />;
    if (pillar === 'physical') return <Dumbbell className="w-3.5 h-3.5 text-[var(--pe-accent-teal)] shrink-0" />;
    return <Brain className="w-3.5 h-3.5 text-[var(--pe-accent-blue)] shrink-0" />;
  };

  const pillarName = (pillar: Pillar) => {
    if (pillar === 'economic') return t.dailyHabits.economic;
    if (pillar === 'physical') return t.dailyHabits.physical;
    return t.dailyHabits.mental;
  };

  const headline = aiBriefing?.headline || snapshot.headline;
  const synthesis = aiBriefing?.synthesis || snapshot.synthesis;
  const signals = aiBriefing
    ? [aiBriefing.moneyFitnessConnection, aiBriefing.focusConnection].filter(Boolean)
    : snapshot.highlights;
  const actions = aiBriefing?.nextWeekActions?.length ? aiBriefing.nextWeekActions : snapshot.actions;

  return (
    <Panel className="p-5 sm:p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="text-[11px] font-medium text-[var(--pe-accent-teal)] flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span>
              {copy.kicker} · {aiBriefing ? copy.aiGeneratedTag : copy.localSnapshotTag} ·{' '}
              <span className="font-mono tabular-nums">{stats.momentumScore}/100</span>
            </span>
          </div>
          <h2 className="font-display text-base sm:text-lg font-semibold text-[var(--pe-text)] mt-1">
            {headline}
          </h2>
        </div>

        <button
          type="button"
          disabled={loading}
          onClick={() => void handleGenerateAi()}
          className="min-h-[44px] sm:min-h-[38px] px-3.5 py-2 rounded-xl bg-[var(--pe-inset)] border border-[var(--pe-border)] hover:border-[var(--pe-accent-teal)] text-xs font-semibold text-[var(--pe-text)] inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors disabled:opacity-60"
        >
          {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5 text-[var(--pe-accent-teal)]" />}
          <span>{loading ? copy.generating : copy.generateAi}</span>
        </button>
      </div>

      <p className="text-xs sm:text-sm text-[var(--pe-text-secondary)] leading-relaxed">
        {synthesis}
      </p>

      {/* Compact 3-pillar numeric hairline bar */}
      <div className="grid grid-cols-3 divide-x divide-[var(--pe-border)] rounded-xl bg-[var(--pe-inset)]/60 border border-[var(--pe-border)]">
        <div className="p-3 min-w-0">
          <div className="text-[11px] text-[var(--pe-text-muted)] truncate">{copy.workoutsStat}</div>
          <div className="font-mono text-base font-semibold tabular-nums text-[var(--pe-text)] mt-0.5">
            {stats.workoutsCompleted}/{stats.workoutTarget}
          </div>
        </div>
        <div className="p-3 min-w-0">
          <div className="text-[11px] text-[var(--pe-text-muted)] truncate">{copy.focusStat}</div>
          <div className="font-mono text-base font-semibold tabular-nums text-[var(--pe-accent-blue)] mt-0.5">
            {(stats.totalFocusMinutes / 60).toFixed(1)}h
          </div>
        </div>
        <div className="p-3 min-w-0">
          <div className="text-[11px] text-[var(--pe-text-muted)] truncate">{copy.spentStat}</div>
          <div className="font-mono text-base font-semibold tabular-nums text-[var(--pe-accent-emerald)] mt-0.5 truncate">
            {formatCents(stats.weekExpensesCents, stats.currency, language)}
          </div>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-xl border border-[#B45309]/40 bg-amber-50 text-[#92400E] dark:border-[#FBBF24]/40 dark:bg-[#261F13] dark:text-[#FBBF24] text-xs">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-[var(--pe-border)]">
        <div className="space-y-2">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--pe-text-muted)]">
            {copy.connectionsLabel}
          </div>
          <ul className="space-y-1.5 text-xs text-[var(--pe-text-secondary)]">
            {signals.map((sig, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[var(--pe-accent-teal)] shrink-0" />
                <span>{sig}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-2">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--pe-text-muted)]">
            {copy.nextMovesLabel}
          </div>
          <ul className="space-y-1 text-xs text-[var(--pe-text)]">
            {actions.map((act, i) => (
              <li key={i}>
                <button
                  type="button"
                  onClick={() => navigateToSection(act.pillar)}
                  className="w-full min-h-[36px] px-2 py-1.5 -mx-2 rounded-lg flex items-start gap-2 text-left hover:bg-[var(--pe-inset)] transition-colors group"
                >
                  <span className="mt-0.5">{pillarIcon(act.pillar)}</span>
                  <div className="min-w-0 flex-1">
                    <span className="font-semibold text-[var(--pe-text-muted)] mr-1">
                      {pillarName(act.pillar)}:
                    </span>
                    <span>{act.title}</span>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-[var(--pe-text-muted)] shrink-0 mt-0.5 opacity-60 group-hover:translate-x-0.5 transition-transform" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Panel>
  );
};
