import type { AppLanguage } from '../../types/domain.ts';

export interface SleepInsightsCopy {
  title: string;
  subtitle: string;
  avgSleep: string;
  sleepDebt: string;
  consistency: string;
  nightsLabel: string;
  hoursSeries: string;
  focusSeries: string;
  bucketsTitle: string;
  bucketShort: string;
  bucketMid: string;
  bucketOptimal: string;
  avgFocus: string;
  workoutRate: string;
  habitRate: string;
  emptyTitle: string;
  emptyDesc: string;
  onTarget: string;
  behindTarget: string;
  steady: string;
  variable: string;
}

export const SLEEP_INSIGHTS_COPY: Record<AppLanguage, SleepInsightsCopy> = {
  en: {
    title: 'Sleep & recovery correlation',
    subtitle: 'How last night’s sleep aligns with next-day deep focus, workouts, and habits.',
    avgSleep: 'Avg sleep',
    sleepDebt: '7d sleep balance',
    consistency: 'Consistency',
    nightsLabel: 'nights',
    hoursSeries: 'Sleep (h)',
    focusSeries: 'Next-day focus (m)',
    bucketsTitle: 'Next-day performance by sleep band',
    bucketShort: 'Under 6.5h',
    bucketMid: '6.5h – 7.5h',
    bucketOptimal: '7.5h+',
    avgFocus: 'Avg focus',
    workoutRate: 'Workout rate',
    habitRate: 'Habits hit',
    emptyTitle: 'Log 2+ nights to unlock correlations',
    emptyDesc: 'Once you track a couple of nights, we map your sleep duration against focus minutes and workouts.',
    onTarget: 'On target',
    behindTarget: 'Deficit',
    steady: 'Steady rhythm',
    variable: 'Shifting schedule',
  },
  es: {
    title: 'Correlación de sueño y recuperación',
    subtitle: 'Cómo se relaciona tu sueño con tu enfoque, entrenamientos y hábitos del día siguiente.',
    avgSleep: 'Sueño promedio',
    sleepDebt: 'Balance 7 días',
    consistency: 'Constancia',
    nightsLabel: 'noches',
    hoursSeries: 'Sueño (h)',
    focusSeries: 'Enfoque sig. día (m)',
    bucketsTitle: 'Rendimiento al día siguiente según tus horas de sueño',
    bucketShort: 'Menos de 6.5h',
    bucketMid: '6.5h – 7.5h',
    bucketOptimal: '7.5h+',
    avgFocus: 'Enfoque prom.',
    workoutRate: 'Entrenos',
    habitRate: 'Hábitos',
    emptyTitle: 'Registra 2+ noches para ver correlaciones',
    emptyDesc: 'Con un par de noches registradas, conectamos tu descanso con minutos de enfoque y entrenos.',
    onTarget: 'En meta',
    behindTarget: 'Déficit',
    steady: 'Ritmo estable',
    variable: 'Horario variable',
  },
  pt: {
    title: 'Correlação de sono e recuperação',
    subtitle: 'Como o sono influencia seu foco, treinos e hábitos no dia seguinte.',
    avgSleep: 'Sono médio',
    sleepDebt: 'Saldo 7 dias',
    consistency: 'Consistência',
    nightsLabel: 'noites',
    hoursSeries: 'Sono (h)',
    focusSeries: 'Foco dia seg. (m)',
    bucketsTitle: 'Desempenho no dia seguinte por faixa de sono',
    bucketShort: 'Menos de 6.5h',
    bucketMid: '6.5h – 7.5h',
    bucketOptimal: '7.5h+',
    avgFocus: 'Foco médio',
    workoutRate: 'Treinos',
    habitRate: 'Hábitos',
    emptyTitle: 'Registre 2+ noites para ver correlações',
    emptyDesc: 'Com mais noites registradas, comparamos seu sono com foco e treinos.',
    onTarget: 'No alvo',
    behindTarget: 'Déficit',
    steady: 'Ritmo firme',
    variable: 'Horário variável',
  },
  fr: {
    title: 'Corrélation sommeil & récupération',
    subtitle: 'Impact de votre sommeil sur votre concentration, vos séances et vos habitudes.',
    avgSleep: 'Sommeil moy.',
    sleepDebt: 'Bilan 7 jours',
    consistency: 'Régularité',
    nightsLabel: 'nuits',
    hoursSeries: 'Sommeil (h)',
    focusSeries: 'Focus J+1 (m)',
    bucketsTitle: 'Performance le lendemain selon la durée de sommeil',
    bucketShort: 'Moins de 6.5h',
    bucketMid: '6.5h – 7.5h',
    bucketOptimal: '7.5h+',
    avgFocus: 'Focus moy.',
    workoutRate: 'Séances',
    habitRate: 'Habitudes',
    emptyTitle: 'Ajoutez 2+ nuits pour voir les corrélations',
    emptyDesc: 'Nous relions votre durée de sommeil à vos minutes de focus et vos entraînements.',
    onTarget: 'Atteint',
    behindTarget: 'Déficit',
    steady: 'Rythme stable',
    variable: 'Horaire variable',
  },
  de: {
    title: 'Schlaf- & Erholungskorrelation',
    subtitle: 'Wie dein Schlaf Fokus, Training und Gewohnheiten am nächsten Tag beeinflusst.',
    avgSleep: 'Ø Schlaf',
    sleepDebt: '7T-Bilanz',
    consistency: 'Konstanz',
    nightsLabel: 'Nächte',
    hoursSeries: 'Schlaf (h)',
    focusSeries: 'Fokus Folgetag (m)',
    bucketsTitle: 'Leistung am Folgetag nach Schlafdauer',
    bucketShort: 'Unter 6.5h',
    bucketMid: '6.5h – 7.5h',
    bucketOptimal: '7.5h+',
    avgFocus: 'Ø Fokus',
    workoutRate: 'Training',
    habitRate: 'Gewohnheiten',
    emptyTitle: 'Trage 2+ Nächte ein für Korrelationen',
    emptyDesc: 'Wir verbinden deine Schlafdauer mit Fokusminuten und Trainings.',
    onTarget: 'Im Ziel',
    behindTarget: 'Defizit',
    steady: 'Stabiler Rhythmus',
    variable: 'Schwankend',
  },
  it: {
    title: 'Correlazione sonno e recupero',
    subtitle: 'Come il sonno si lega a focus, allenamenti e abitudini del giorno successivo.',
    avgSleep: 'Sonno medio',
    sleepDebt: 'Bilancio 7g',
    consistency: 'Costanza',
    nightsLabel: 'notti',
    hoursSeries: 'Sonno (h)',
    focusSeries: 'Focus giorno dopo (m)',
    bucketsTitle: 'Rendimento il giorno successivo per fascia di sonno',
    bucketShort: 'Sotto 6.5h',
    bucketMid: '6.5h – 7.5h',
    bucketOptimal: '7.5h+',
    avgFocus: 'Focus medio',
    workoutRate: 'Workout',
    habitRate: 'Abitudini',
    emptyTitle: 'Registra 2+ notti per vedere le correlazioni',
    emptyDesc: 'Colleghiamo le ore dormite a focus e allenamenti.',
    onTarget: 'In target',
    behindTarget: 'Deficit',
    steady: 'Ritmo stabile',
    variable: 'Orario variabile',
  },
};
