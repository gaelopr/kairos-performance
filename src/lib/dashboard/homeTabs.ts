import type { AppLanguage } from '../../types/domain.ts';

export type DashboardHomeTab = 'today' | 'insights' | 'social';

export interface HomeTabsCopy {
  tabsAria: string;
  todayTab: string;
  insightsTab: string;
  socialTab: string;
  kairoDailyTips: {
    morning: string;
    locked: string;
    almostLocked: string;
    focusing: string;
    night: string;
    tapCycle: string[];
  };
  duel: {
    challengeBtn: string;
    duelSent: string;
    prefixTag: string;
    incomingLabel: string;
    acceptDuelBtn: string;
    duelAcceptedToast: string;
    headToHeadTitle: string;
    youLabel: string;
    streakTargetLabel: string;
  };
}

export const HOME_TABS_COPY: Record<AppLanguage, HomeTabsCopy> = {
  es: {
    tabsAria: 'Vistas del inicio',
    todayTab: 'Hoy',
    insightsTab: 'Resumen e IA',
    socialTab: 'Social y Retos',
    kairoDailyTips: {
      morning: '2 de 3 bloques bastan para asegurar tu racha hoy.',
      locked: 'Racha asegurada hoy. Gran ritmo entre cuerpo, dinero y foco.',
      almostLocked: 'Solo te falta 1 bloque más para cerrar la racha de hoy.',
      focusing: 'Modo concentración activo. Mantén las distracciones fuera.',
      night: 'Cierra el día ligero y protege tus horas de descanso.',
      tapCycle: [
        '¡Un hábito pequeño hoy suma más que un plan perfecto!',
        '¿Hidratación, gasto o foco? 1 toque y listo.',
        'La consistencia vence a la intensidad cada semana.',
      ],
    },
    duel: {
      challengeBtn: 'Reto 7d',
      duelSent: 'Retado',
      prefixTag: '[DUEL:7D]',
      incomingLabel: 'Reto de racha (7 días)',
      acceptDuelBtn: 'Aceptar reto',
      duelAcceptedToast: 'Reto aceptado — ¡racha en juego!',
      headToHeadTitle: 'Duelo activo (7 días)',
      youLabel: 'Tú',
      streakTargetLabel: 'Racha actual',
    },
  },
  en: {
    tabsAria: 'Home views',
    todayTab: 'Today',
    insightsTab: 'Insights & Briefing',
    socialTab: 'Social & Quests',
    kairoDailyTips: {
      morning: 'Knock out 2 of 3 daily goals to lock today’s streak.',
      locked: 'Today’s streak is locked. Clean momentum across every pillar.',
      almostLocked: 'One more daily check-in locks your streak for today.',
      focusing: 'Deep focus timer running. Protect this block.',
      night: 'Wind down smoothly and protect tonight’s sleep window.',
      tapCycle: [
        'Small daily reps compound faster than perfect plans.',
        'Log water, a meal, or a spend in one tap.',
        'Consistency beats intensity every single week.',
      ],
    },
    duel: {
      challengeBtn: '7d Duel',
      duelSent: 'Challenged',
      prefixTag: '[DUEL:7D]',
      incomingLabel: '7-day Streak Challenge',
      acceptDuelBtn: 'Accept Duel',
      duelAcceptedToast: 'Duel accepted — streak battle live!',
      headToHeadTitle: 'Head-to-head Streak Duel',
      youLabel: 'You',
      streakTargetLabel: 'Current streak',
    },
  },
  pt: {
    tabsAria: 'Visualizações da página inicial',
    todayTab: 'Hoje',
    insightsTab: 'Insights e IA',
    socialTab: 'Social e Missões',
    kairoDailyTips: {
      morning: 'Conclua 2 de 3 blocos para travar sua ofensiva de hoje.',
      locked: 'Ofensiva garantida hoje. Ótimo ritmo nos pilares.',
      almostLocked: 'Falta só 1 bloco para fechar a ofensiva de hoje.',
      focusing: 'Foco profundo ativo. Mantenha o ritmo sem distrações.',
      night: 'Desacelere o ritmo e proteja sua janela de sono hoje.',
      tapCycle: [
        'Pequenos registros diários superam planos perfeitos.',
        'Água, gasto ou treino: 1 toque e pronto.',
        'Consistência vence intensidade toda semana.',
      ],
    },
    duel: {
      challengeBtn: 'Duelo 7d',
      duelSent: 'Desafiado',
      prefixTag: '[DUEL:7D]',
      incomingLabel: 'Desafio de ofensiva (7 dias)',
      acceptDuelBtn: 'Aceitar duelo',
      duelAcceptedToast: 'Duelo aceito — ofensiva em jogo!',
      headToHeadTitle: 'Duelo direto de ofensiva',
      youLabel: 'Você',
      streakTargetLabel: 'Ofensiva atual',
    },
  },
  fr: {
    tabsAria: 'Vues d’accueil',
    todayTab: 'Aujourd’hui',
    insightsTab: 'Bilan & IA',
    socialTab: 'Social & Quêtes',
    kairoDailyTips: {
      morning: 'Validez 2 blocs sur 3 pour verrouiller votre série du jour.',
      locked: 'Série du jour verrouillée. Bel élan sur tous vos piliers.',
      almostLocked: 'Plus qu’un bloc pour valider votre journée.',
      focusing: 'Session focus en cours. Gardez le cap.',
      night: 'Terminez en douceur et protégez votre nuit de sommeil.',
      tapCycle: [
        'La régularité bat l’intensité semaine après semaine.',
        'Eau, dépense ou repas : 1 clic suffit.',
        'Chaque petite action nourrit votre élan.',
      ],
    },
    duel: {
      challengeBtn: 'Défi 7j',
      duelSent: 'Défi envoyé',
      prefixTag: '[DUEL:7D]',
      incomingLabel: 'Défi de série (7 jours)',
      acceptDuelBtn: 'Accepter le défi',
      duelAcceptedToast: 'Défi accepté !',
      headToHeadTitle: 'Duel de série en cours',
      youLabel: 'Vous',
      streakTargetLabel: 'Série actuelle',
    },
  },
  de: {
    tabsAria: 'Startseiten-Ansichten',
    todayTab: 'Heute',
    insightsTab: 'Briefing & Analyse',
    socialTab: 'Social & Quests',
    kairoDailyTips: {
      morning: '2 von 3 Tageszielen sichern heute deine Serie.',
      locked: 'Tages-Serie gesichert. Starker Kurs in allen Bereichen.',
      almostLocked: 'Nur noch 1 Baustein bis zur heutigen Serie.',
      focusing: 'Fokus-Timer läuft. Bleib ungestört dran.',
      night: 'Schalte ruhig ab und schütze dein Schlaf-Fenster.',
      tapCycle: [
        'Kleine tägliche Schritte schlagen jeden perfekten Plan.',
        'Wasser, Ausgabe oder Mahlzeit — 1 Tipp genügt.',
        'Konstanz schlägt Intensität jede Woche.',
      ],
    },
    duel: {
      challengeBtn: '7T-Duell',
      duelSent: 'Gefordert',
      prefixTag: '[DUEL:7D]',
      incomingLabel: '7-Tage-Serien-Duell',
      acceptDuelBtn: 'Duell annehmen',
      duelAcceptedToast: 'Duell angenommen!',
      headToHeadTitle: 'Kopf-an-Kopf-Duell',
      youLabel: 'Du',
      streakTargetLabel: 'Aktuelle Serie',
    },
  },
  it: {
    tabsAria: 'Viste iniziali',
    todayTab: 'Oggi',
    insightsTab: 'Briefing e Analisi',
    socialTab: 'Social e Sfide',
    kairoDailyTips: {
      morning: 'Completa 2 obiettivi su 3 per bloccare la serie di oggi.',
      locked: 'Serie di oggi bloccata. Ottimo ritmo su tutti i pilastri.',
      almostLocked: 'Manca solo 1 blocco per chiudere la serie di oggi.',
      focusing: 'Timer di focus attivo. Proteggi questo blocco.',
      night: 'Rallenta con calma e proteggi le tue ore di sonno.',
      tapCycle: [
        'Piccole azioni quotidiane battono piani perfetti.',
        'Acqua, spesa o pasto: basta 1 tocco.',
        'La costanza batte l’intensità ogni settimana.',
      ],
    },
    duel: {
      challengeBtn: 'Sfida 7g',
      duelSent: 'Sfidato',
      prefixTag: '[DUEL:7D]',
      incomingLabel: 'Sfida serie (7 giorni)',
      acceptDuelBtn: 'Accetta sfida',
      duelAcceptedToast: 'Sfida accettata!',
      headToHeadTitle: 'Testa a testa attivo',
      youLabel: 'Tu',
      streakTargetLabel: 'Serie attuale',
    },
  },
};
