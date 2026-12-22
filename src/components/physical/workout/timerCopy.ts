import type { AppLanguage } from '../../../types/domain.ts';

export interface TimerWidgetCopy {
  stopwatch: string;
  lap: string;
  reset: string;
  start: string;
  pause: string;
  resume: string;
  lapsTitle: string;
  lapCol: string;
  splitCol: string;
  totalCol: string;
  bestLap: string;
  currentLap: string;
  readyPrompt: string;
  quickRest: string;
  openTimer: string;
  triggerRestLabel: string;
}

const TIMER_WIDGET_COPY: Record<AppLanguage, TimerWidgetCopy> = {
  es: {
    stopwatch: 'Cronómetro',
    lap: 'Vuelta',
    reset: 'Reiniciar',
    start: 'Iniciar',
    pause: 'Pausar',
    resume: 'Reanudar',
    lapsTitle: 'Parciales',
    lapCol: 'Serie',
    splitCol: 'Parcial',
    totalCol: 'Total',
    bestLap: 'Mejor',
    currentLap: 'Parcial actual',
    readyPrompt: 'Listo entre series',
    quickRest: 'Descanso rápido',
    openTimer: 'Abrir reloj',
    triggerRestLabel: 'Iniciar descanso',
  },
  en: {
    stopwatch: 'Stopwatch',
    lap: 'Lap',
    reset: 'Reset',
    start: 'Start',
    pause: 'Pause',
    resume: 'Resume',
    lapsTitle: 'Interval splits',
    lapCol: 'Lap',
    splitCol: 'Split',
    totalCol: 'Total',
    bestLap: 'Best',
    currentLap: 'Current lap',
    readyPrompt: 'Ready between sets',
    quickRest: 'Quick rest',
    openTimer: 'Open timer',
    triggerRestLabel: 'Start rest',
  },
  pt: {
    stopwatch: 'Cronômetro',
    lap: 'Volta',
    reset: 'Zerar',
    start: 'Iniciar',
    pause: 'Pausar',
    resume: 'Retomar',
    lapsTitle: 'Parciais',
    lapCol: 'Série',
    splitCol: 'Parcial',
    totalCol: 'Total',
    bestLap: 'Melhor',
    currentLap: 'Parcial atual',
    readyPrompt: 'Pronto entre séries',
    quickRest: 'Descanso rápido',
    openTimer: 'Abrir relógio',
    triggerRestLabel: 'Iniciar descanso',
  },
  fr: {
    stopwatch: 'Chronomètre',
    lap: 'Tour',
    reset: 'Réinit.',
    start: 'Démarrer',
    pause: 'Pause',
    resume: 'Reprendre',
    lapsTitle: 'Intervalles',
    lapCol: 'Tour',
    splitCol: 'Écart',
    totalCol: 'Total',
    bestLap: 'Meilleur',
    currentLap: 'Tour en cours',
    readyPrompt: 'Prêt entre les séries',
    quickRest: 'Repos rapide',
    openTimer: 'Ouvrir chrono',
    triggerRestLabel: 'Lancer le repos',
  },
  de: {
    stopwatch: 'Stoppuhr',
    lap: 'Runde',
    reset: 'Zurücksetzen',
    start: 'Start',
    pause: 'Pause',
    resume: 'Fortsetzen',
    lapsTitle: 'Zwischenzeiten',
    lapCol: 'Runde',
    splitCol: 'Split',
    totalCol: 'Gesamt',
    bestLap: 'Beste',
    currentLap: 'Aktuelle Runde',
    readyPrompt: 'Bereit zwischen Sätzen',
    quickRest: 'Kurze Pause',
    openTimer: 'Timer öffnen',
    triggerRestLabel: 'Pause starten',
  },
  it: {
    stopwatch: 'Cronometro',
    lap: 'Giro',
    reset: 'Azzera',
    start: 'Avvia',
    pause: 'Pausa',
    resume: 'Riprendi',
    lapsTitle: 'Intertempi',
    lapCol: 'Giro',
    splitCol: 'Parziale',
    totalCol: 'Totale',
    bestLap: 'Migliore',
    currentLap: 'Giro attuale',
    readyPrompt: 'Pronto tra le serie',
    quickRest: 'Recupero rapido',
    openTimer: 'Apri timer',
    triggerRestLabel: 'Avvia recupero',
  },
};

export function getTimerWidgetCopy(language: AppLanguage): TimerWidgetCopy {
  return TIMER_WIDGET_COPY[language] ?? TIMER_WIDGET_COPY.en;
}
