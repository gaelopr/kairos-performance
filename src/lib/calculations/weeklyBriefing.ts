import type { AppLanguage, BootstrapPayload, Pillar } from '../../types/domain.ts';
import { isActualMealEntry } from '../retention/streak.ts';
import { dayKeyForUser, shiftIsoDate } from '../utils/day.ts';
import { formatCents } from '../utils/format.ts';

export interface WeeklyBriefingAction {
  pillar: Pillar;
  title: string;
}

export interface WeeklyBriefingStats {
  periodStart: string;
  periodEnd: string;
  currency: string;
  weekExpensesCents: number;
  weekIncomeCents: number;
  weekNetSavedCents: number;
  prevExpensesCents: number;
  expenseDeltaPct: number | null;
  topSpendCategory: string | null;
  workoutsCompleted: number;
  workoutTarget: number;
  avgDailyCalories: number;
  avgDailyProteinG: number;
  calorieTarget: number;
  proteinTarget: number;
  totalFocusMinutes: number;
  focusSessionsCount: number;
  avgSleepHours: number | null;
  habitsCompletedCount: number;
  tasksCompletedCount: number;
  readingPages: number;
  momentumScore: number;
}

export interface WeeklyBriefingSnapshot {
  stats: WeeklyBriefingStats;
  headline: string;
  synthesis: string;
  highlights: string[];
  actions: WeeklyBriefingAction[];
}

interface BriefingCopy {
  strongHeadline: string;
  steadyHeadline: string;
  resetHeadline: string;
  synthesisTemplate: string;
  highlightMoneyDown: string;
  highlightMoneyUp: string;
  highlightMoneySteady: string;
  highlightTraining: string;
  highlightFocusSleep: string;
  highlightFocusNoSleep: string;
  actionWorkout: string;
  actionProtein: string;
  actionMoney: string;
  actionFocus: string;
  actionSleep: string;
}

const BRIEFING_COPY: Record<AppLanguage, BriefingCopy> = {
  es: {
    strongHeadline: 'Semana equilibrada: impulso alto en dinero, físico y foco',
    steadyHeadline: 'Ritmo estable esta semana — un ajuste clave desbloquea más avance',
    resetHeadline: 'Semana ligera: momento ideal para simplificar y recuperar tracción',
    synthesisTemplate:
      'Completaste {workouts}/{workoutTarget} entrenos, acumulaste {focusHrs}h de foco y registraste {spent} en gastos ({netLabel}).',
    highlightMoneyDown: 'Gasto semanal {pct}% menor que la semana pasada ({topCat}).',
    highlightMoneyUp: 'El gasto subió {pct}% vs la semana pasada — mayor peso en {topCat}.',
    highlightMoneySteady: 'Flujo semanal: +{income} / -{spent}.',
    highlightTraining: '{workouts}/{workoutTarget} sesiones físicas · promedio {protein}g proteína/día.',
    highlightFocusSleep: '{focusHrs}h de trabajo/estudio profundo · promedio {sleep}h sueño.',
    highlightFocusNoSleep: '{focusHrs}h de foco profundo y {habits} hábitos completados.',
    actionWorkout: 'Agenda tu próxima sesión corta de 35 min para acercarte a {target}/semana.',
    actionProtein: 'Sube la proteína diaria hacia {target}g en tu primera comida.',
    actionMoney: 'Revisa la categoría "{cat}" y fija un tope rápido para los próximos 3 días.',
    actionFocus: 'Bloquea 2 sesiones de 25 min sin distracciones antes del mediodía.',
    actionSleep: 'Asegura una ventana fija de {sleepTarget}h de sueño hoy para proteger tu foco.',
  },
  en: {
    strongHeadline: 'Balanced week: strong momentum across money, fitness, and focus',
    steadyHeadline: 'Steady week — one targeted tweak unlocks the next level',
    resetHeadline: 'Light week: great moment to simplify and rebuild daily traction',
    synthesisTemplate:
      'You logged {workouts}/{workoutTarget} workouts, banked {focusHrs}h of deep focus, and tracked {spent} in spending ({netLabel}).',
    highlightMoneyDown: 'Weekly spending ran {pct}% lower than last week ({topCat}).',
    highlightMoneyUp: 'Weekly spending rose {pct}% vs last week, led by {topCat}.',
    highlightMoneySteady: 'Weekly cashflow: +{income} / -{spent}.',
    highlightTraining: '{workouts}/{workoutTarget} training sessions · {protein}g avg daily protein.',
    highlightFocusSleep: '{focusHrs}h deep work & study · {sleep}h avg sleep.',
    highlightFocusNoSleep: '{focusHrs}h of deep focus across {habits} completed habits.',
    actionWorkout: 'Lock in one focused 35-min workout to close the gap to {target}/wk.',
    actionProtein: 'Anchor breakfast around protein to push daily avg toward {target}g.',
    actionMoney: 'Trim "{cat}" impulse spend with a simple 3-day cap.',
    actionFocus: 'Run two 25-min focus blocks before noon to anchor your mental output.',
    actionSleep: 'Protect a {sleepTarget}h sleep window tonight to boost tomorrow’s readiness.',
  },
  pt: {
    strongHeadline: 'Semana equilibrada: forte ritmo em dinheiro, treino e foco',
    steadyHeadline: 'Ritmo estável — um ajuste simples destrava a próxima fase',
    resetHeadline: 'Semana leve: hora de simplificar e retomar tração diária',
    synthesisTemplate:
      'Você registrou {workouts}/{workoutTarget} treinos, {focusHrs}h de foco profundo e {spent} em gastos ({netLabel}).',
    highlightMoneyDown: 'Gastos {pct}% menores que na semana passada ({topCat}).',
    highlightMoneyUp: 'Gastos subiram {pct}% vs semana passada, puxados por {topCat}.',
    highlightMoneySteady: 'Fluxo da semana: +{income} / -{spent}.',
    highlightTraining: '{workouts}/{workoutTarget} treinos · média de {protein}g proteína/dia.',
    highlightFocusSleep: '{focusHrs}h de foco profundo · média de {sleep}h de sono.',
    highlightFocusNoSleep: '{focusHrs}h de foco profundo e {habits} hábitos concluídos.',
    actionWorkout: 'Garanta uma sessão rápida de 35 min rumo à meta de {target}/sem.',
    actionProtein: 'Reforce a proteína na primeira refeição rumo a {target}g/dia.',
    actionMoney: 'Defina um limite para "{cat}" nos próximos 3 dias.',
    actionFocus: 'Faça 2 blocos de 25 min de foco pela manhã.',
    actionSleep: 'Garanta {sleepTarget}h de sono hoje para sustentar energia e foco.',
  },
  fr: {
    strongHeadline: 'Semaine équilibrée : bel élan entre finances, sport et concentration',
    steadyHeadline: 'Rythme régulier — un ajustement ciblé fait passer un cap',
    resetHeadline: 'Semaine calme : le bon moment pour simplifier et relancer la dynamique',
    synthesisTemplate:
      '{workouts}/{workoutTarget} séances validées, {focusHrs}h de focus et {spent} de dépenses ({netLabel}).',
    highlightMoneyDown: 'Dépenses en baisse de {pct}% par rapport à la semaine passée ({topCat}).',
    highlightMoneyUp: 'Dépenses en hausse de {pct}% cette semaine, portées par {topCat}.',
    highlightMoneySteady: 'Flux de la semaine : +{income} / -{spent}.',
    highlightTraining: '{workouts}/{workoutTarget} entraînements · {protein}g protéines/j.',
    highlightFocusSleep: '{focusHrs}h de travail profond · {sleep}h de sommeil moyen.',
    highlightFocusNoSleep: '{focusHrs}h de concentration et {habits} habitudes validées.',
    actionWorkout: 'Planifiez une séance courte de 35 min pour viser {target}/sem.',
    actionProtein: 'Ajoutez une source protéinée dès le matin vers {target}g/j.',
    actionMoney: 'Fixez un plafond simple sur « {cat} » pendant 3 jours.',
    actionFocus: 'Lancez 2 blocs de 25 min de focus avant midi.',
    actionSleep: 'Protégez une nuit de {sleepTarget}h pour recharger votre attention.',
  },
  de: {
    strongHeadline: 'Starke Woche: klares Momentum bei Finanzen, Training & Fokus',
    steadyHeadline: 'Solider Kurs — ein gezielter Impuls hebt die Woche aufs nächste Level',
    resetHeadline: 'Ruhige Woche: ideal, um zu vereinfachen und neu durchzustarten',
    synthesisTemplate:
      '{workouts}/{workoutTarget} Workouts, {focusHrs}h Deep Focus und {spent} Ausgaben ({netLabel}).',
    highlightMoneyDown: 'Ausgaben {pct}% niedriger als letzte Woche ({topCat}).',
    highlightMoneyUp: 'Ausgaben +{pct}% vs. Vorwoche, vor allem durch {topCat}.',
    highlightMoneySteady: 'Wochen-Cashflow: +{income} / -{spent}.',
    highlightTraining: '{workouts}/{workoutTarget} Einheiten · Ø {protein}g Protein/Tag.',
    highlightFocusSleep: '{focusHrs}h Deep Work/Lernen · Ø {sleep}h Schlaf.',
    highlightFocusNoSleep: '{focusHrs}h tiefer Fokus bei {habits} erledigten Gewohnheiten.',
    actionWorkout: 'Plane heute ein kurzes 35-Min-Workout Richtung {target}/Woche ein.',
    actionProtein: 'Starte proteinreich in den Tag Richtung {target}g/Tag.',
    actionMoney: 'Setze für „{cat}“ ein klares 3-Tage-Limit.',
    actionFocus: 'Blocke vormittags 2× 25 Min ungestörten Fokus.',
    actionSleep: 'Sichere heute {sleepTarget}h Schlaf für volle Leistungsfähigkeit.',
  },
  it: {
    strongHeadline: 'Settimana equilibrata: ottimo slancio tra finanze, fitness e focus',
    steadyHeadline: 'Andamento stabile — una mossa mirata sblocca il prossimo salto',
    resetHeadline: 'Settimana leggera: momento ideale per semplificare e ripartire',
    synthesisTemplate:
      '{workouts}/{workoutTarget} allenamenti, {focusHrs}h di focus profondo e {spent} di spese ({netLabel}).',
    highlightMoneyDown: 'Spese settimanali inferiori del {pct}% rispetto alla scorsa ({topCat}).',
    highlightMoneyUp: 'Spese in aumento del {pct}% rispetto alla scorsa settimana ({topCat}).',
    highlightMoneySteady: 'Flusso settimanale: +{income} / -{spent}.',
    highlightTraining: '{workouts}/{workoutTarget} sessioni · media {protein}g proteine/giorno.',
    highlightFocusSleep: '{focusHrs}h di focus profondo · media {sleep}h di sonno.',
    highlightFocusNoSleep: '{focusHrs}h di focus profondo e {habits} abitudini completate.',
    actionWorkout: 'Programma una sessione rapida da 35 min verso {target}/sett.',
    actionProtein: 'Aumenta le proteine al mattino per avvicinarti a {target}g/giorno.',
    actionMoney: 'Imposta un tetto rapido di 3 giorni per la categoria "{cat}".',
    actionFocus: 'Esegui 2 blocchi da 25 min di focus prima di pranzo.',
    actionSleep: 'Proteggi {sleepTarget}h di sonno stanotte per massimizzare energia e lucidità.',
  },
};

function interpolate(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(vars[key] ?? ''));
}

export function computeWeeklyBriefingSnapshot(
  data: BootstrapPayload,
  now: Date = new Date(),
  language: AppLanguage = 'en'
): WeeklyBriefingSnapshot {
  const periodEnd = dayKeyForUser(data.profile, now);
  const periodStart = shiftIsoDate(periodEnd, -6);
  const prevEnd = shiftIsoDate(periodStart, -1);
  const prevStart = shiftIsoDate(prevEnd, -6);

  const currency = data.profile.currency || 'USD';
  const copy = BRIEFING_COPY[language] || BRIEFING_COPY.en;

  let weekExpensesCents = 0;
  let weekIncomeCents = 0;
  let prevExpensesCents = 0;
  const spendByCat = new Map<string, number>();

  for (const tx of data.transactions) {
    if (tx.occurredOn >= periodStart && tx.occurredOn <= periodEnd) {
      if (tx.type === 'expense') {
        weekExpensesCents += tx.amountCents;
        const cat = tx.category || 'Other';
        spendByCat.set(cat, (spendByCat.get(cat) ?? 0) + tx.amountCents);
      } else {
        weekIncomeCents += tx.amountCents;
      }
    } else if (tx.occurredOn >= prevStart && tx.occurredOn <= prevEnd && tx.type === 'expense') {
      prevExpensesCents += tx.amountCents;
    }
  }

  let topSpendCategory: string | null = null;
  let topCatCents = 0;
  for (const [cat, cents] of spendByCat.entries()) {
    if (cents > topCatCents) {
      topCatCents = cents;
      topSpendCategory = cat;
    }
  }

  const expenseDeltaPct =
    prevExpensesCents > 0
      ? Math.round(((weekExpensesCents - prevExpensesCents) / prevExpensesCents) * 100)
      : null;

  const weekWorkouts = data.workouts.filter(
    (w) => w.performedOn >= periodStart && w.performedOn <= periodEnd
  );
  const workoutTarget = Math.max(1, data.preferences.weeklyWorkoutTarget || 4);

  const mealDays = new Map<string, { calories: number; proteinG: number }>();
  for (const n of data.nutritionEntries) {
    if (!isActualMealEntry(n)) continue;
    if (n.loggedOn < periodStart || n.loggedOn > periodEnd) continue;
    const cur = mealDays.get(n.loggedOn) ?? { calories: 0, proteinG: 0 };
    cur.calories += n.calories;
    cur.proteinG += n.proteinG;
    mealDays.set(n.loggedOn, cur);
  }
  const loggedMealDays = Math.max(1, mealDays.size);
  const avgDailyCalories =
    mealDays.size > 0
      ? Math.round(
          Array.from(mealDays.values()).reduce((s, d) => s + d.calories, 0) / loggedMealDays
        )
      : 0;
  const avgDailyProteinG =
    mealDays.size > 0
      ? Math.round(
          Array.from(mealDays.values()).reduce((s, d) => s + d.proteinG, 0) / loggedMealDays
        )
      : 0;

  const work7d = data.workSessions.filter(
    (w) => w.sessionDate >= periodStart && w.sessionDate <= periodEnd
  );
  const study7d = data.studySessions.filter(
    (s) => s.sessionDate >= periodStart && s.sessionDate <= periodEnd
  );
  const totalFocusMinutes =
    work7d.reduce((s, w) => s + w.durationMinutes, 0) +
    study7d.reduce((s, x) => s + x.durationMinutes, 0);
  const focusSessionsCount = work7d.length + study7d.length;

  const sleep7d = data.sleepEntries.filter(
    (s) => s.sleepDate >= periodStart && s.sleepDate <= periodEnd
  );
  const avgSleepHours =
    sleep7d.length > 0
      ? Math.round((sleep7d.reduce((s, x) => s + x.durationHours, 0) / sleep7d.length) * 10) / 10
      : null;

  const habitsCompletedCount = data.habitCompletions.filter(
    (c) => c.completedOn >= periodStart && c.completedOn <= periodEnd
  ).length;

  const tasksCompletedCount = data.tasks.filter(
    (t) => t.completed && t.dueDate !== null && t.dueDate >= periodStart && t.dueDate <= periodEnd
  ).length;

  const readingPages = data.readingSessions
    .filter((r) => r.sessionDate >= periodStart && r.sessionDate <= periodEnd)
    .reduce((s, r) => s + r.pagesRead, 0);

  // Balanced 0-100 momentum score across physical, focus, habits, and money discipline
  const workoutScore = Math.min(30, Math.round((weekWorkouts.length / workoutTarget) * 30));
  const focusScore = Math.min(30, Math.round((totalFocusMinutes / 300) * 30));
  const habitScore = Math.min(25, Math.round((habitsCompletedCount / 14) * 25));
  const moneyActivityScore =
    weekIncomeCents > 0 && weekExpensesCents <= weekIncomeCents
      ? 15
      : weekExpensesCents > 0 || weekIncomeCents > 0
        ? 10
        : 5;
  const momentumScore = Math.max(15, Math.min(100, workoutScore + focusScore + habitScore + moneyActivityScore));

  const stats: WeeklyBriefingStats = {
    periodStart,
    periodEnd,
    currency,
    weekExpensesCents,
    weekIncomeCents,
    weekNetSavedCents: weekIncomeCents - weekExpensesCents,
    prevExpensesCents,
    expenseDeltaPct,
    topSpendCategory,
    workoutsCompleted: weekWorkouts.length,
    workoutTarget,
    avgDailyCalories,
    avgDailyProteinG,
    calorieTarget: data.preferences.dailyCalorieTarget || 2200,
    proteinTarget: data.preferences.dailyProteinTarget || 140,
    totalFocusMinutes,
    focusSessionsCount,
    avgSleepHours,
    habitsCompletedCount,
    tasksCompletedCount,
    readingPages,
    momentumScore,
  };

  const headline =
    momentumScore >= 72
      ? copy.strongHeadline
      : momentumScore >= 45
        ? copy.steadyHeadline
        : copy.resetHeadline;

  const focusHrs = (totalFocusMinutes / 60).toFixed(1);
  const spentFmt = formatCents(weekExpensesCents, currency, language);
  const incomeFmt = formatCents(weekIncomeCents, currency, language);
  const netFmt = formatCents(Math.abs(stats.weekNetSavedCents), currency, language);
  const netLabel = stats.weekNetSavedCents >= 0 ? `+${netFmt}` : `-${netFmt}`;

  const synthesis = interpolate(copy.synthesisTemplate, {
    workouts: weekWorkouts.length,
    workoutTarget,
    focusHrs,
    spent: spentFmt,
    netLabel,
  });

  const highlights: string[] = [];
  if (expenseDeltaPct !== null && expenseDeltaPct <= -8 && topSpendCategory) {
    highlights.push(
      interpolate(copy.highlightMoneyDown, {
        pct: Math.abs(expenseDeltaPct),
        topCat: topSpendCategory,
      })
    );
  } else if (expenseDeltaPct !== null && expenseDeltaPct >= 8 && topSpendCategory) {
    highlights.push(
      interpolate(copy.highlightMoneyUp, {
        pct: expenseDeltaPct,
        topCat: topSpendCategory,
      })
    );
  } else {
    highlights.push(
      interpolate(copy.highlightMoneySteady, {
        income: incomeFmt,
        spent: spentFmt,
      })
    );
  }

  highlights.push(
    interpolate(copy.highlightTraining, {
      workouts: weekWorkouts.length,
      workoutTarget,
      protein: avgDailyProteinG,
    })
  );

  highlights.push(
    avgSleepHours !== null
      ? interpolate(copy.highlightFocusSleep, {
          focusHrs,
          sleep: avgSleepHours.toFixed(1),
        })
      : interpolate(copy.highlightFocusNoSleep, {
          focusHrs,
          habits: habitsCompletedCount,
        })
  );

  const actions: WeeklyBriefingAction[] = [];
  if (weekWorkouts.length < workoutTarget) {
    actions.push({
      pillar: 'physical',
      title: interpolate(copy.actionWorkout, { target: workoutTarget }),
    });
  } else if (avgDailyProteinG > 0 && avgDailyProteinG < stats.proteinTarget * 0.85) {
    actions.push({
      pillar: 'physical',
      title: interpolate(copy.actionProtein, { target: stats.proteinTarget }),
    });
  }

  if (topSpendCategory) {
    actions.push({
      pillar: 'economic',
      title: interpolate(copy.actionMoney, { cat: topSpendCategory }),
    });
  }

  if (avgSleepHours !== null && avgSleepHours < (data.preferences.sleepGoalHours || 7.5)) {
    actions.push({
      pillar: 'mental',
      title: interpolate(copy.actionSleep, { sleepTarget: data.preferences.sleepGoalHours || 8 }),
    });
  } else {
    actions.push({
      pillar: 'mental',
      title: copy.actionFocus,
    });
  }

  return {
    stats,
    headline,
    synthesis,
    highlights: highlights.slice(0, 3),
    actions: actions.slice(0, 3),
  };
}
