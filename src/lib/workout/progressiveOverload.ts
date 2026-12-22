import type { AppLanguage, WorkoutItem } from '../../types/domain.ts';

export type OverloadStrategy = 'add_weight' | 'add_rep' | 'bodyweight_rep';

export interface ProgressiveOverloadSuggestion {
  exerciseName: string;
  lastPerformedOn: string;
  previousWeight: number;
  previousReps: number;
  previousSetsCount: number;
  suggestedWeight: number;
  suggestedReps: number;
  strategy: OverloadStrategy;
  headline: string;
  rationale: string;
}

interface OverloadCopy {
  addWeightHeadline: string;
  addRepHeadline: string;
  bodyweightHeadline: string;
  lastSessionPrefix: string;
  addWeightRationale: string;
  addRepRationale: string;
  bodyweightRationale: string;
}

const OVERLOAD_COPY: Record<AppLanguage, OverloadCopy> = {
  es: {
    addWeightHeadline: 'Sube a {weight} {unit} × {reps} reps',
    addRepHeadline: 'Mantén {weight} {unit} y busca {reps} reps',
    bodyweightHeadline: 'Apunta a {reps} reps por serie',
    lastSessionPrefix: 'Última: {weight} {unit} × {reps} ({sets}s)',
    addWeightRationale: 'Alcanzaste el rango alto de reps; sube carga ligeramente.',
    addRepRationale: 'Consolida esta carga sumando +1 rep por serie.',
    bodyweightRationale: 'Suma +1 rep limpia frente a tu sesión anterior.',
  },
  en: {
    addWeightHeadline: 'Bump to {weight} {unit} × {reps} reps',
    addRepHeadline: 'Hold {weight} {unit} and aim for {reps} reps',
    bodyweightHeadline: 'Aim for {reps} reps per set',
    lastSessionPrefix: 'Last: {weight} {unit} × {reps} ({sets}s)',
    addWeightRationale: 'You cleared the upper rep range; add a small weight jump.',
    addRepRationale: 'Build density at this load with +1 rep per working set.',
    bodyweightRationale: 'Add +1 clean rep over your previous bodyweight session.',
  },
  pt: {
    addWeightHeadline: 'Suba para {weight} {unit} × {reps} reps',
    addRepHeadline: 'Mantenha {weight} {unit} e busque {reps} reps',
    bodyweightHeadline: 'Busque {reps} reps por série',
    lastSessionPrefix: 'Última: {weight} {unit} × {reps} ({sets}s)',
    addWeightRationale: 'Você atingiu a faixa alta de reps; faça um pequeno aumento.',
    addRepRationale: 'Consolide esta carga buscando +1 rep por série.',
    bodyweightRationale: 'Adicione +1 rep limpa em relação ao último treino.',
  },
  fr: {
    addWeightHeadline: 'Passez à {weight} {unit} × {reps} reps',
    addRepHeadline: 'Gardez {weight} {unit} et visez {reps} reps',
    bodyweightHeadline: 'Visez {reps} reps par série',
    lastSessionPrefix: 'Dernière : {weight} {unit} × {reps} ({sets}s)',
    addWeightRationale: 'Haut de fourchette atteint ; augmentez légèrement la charge.',
    addRepRationale: 'Consolidez ce poids en ajoutant +1 rep par série.',
    bodyweightRationale: 'Ajoutez +1 rep propre par rapport à la séance précédente.',
  },
  de: {
    addWeightHeadline: 'Steigere auf {weight} {unit} × {reps} Wdh',
    addRepHeadline: 'Halte {weight} {unit} und ziele auf {reps} Wdh',
    bodyweightHeadline: 'Ziele auf {reps} Wdh pro Satz',
    lastSessionPrefix: 'Zuletzt: {weight} {unit} × {reps} ({sets}s)',
    addWeightRationale: 'Oberes Wdh-Ziel erreicht; wähle eine kleine Gewichtssteigerung.',
    addRepRationale: 'Festige dieses Gewicht mit +1 Wdh pro Arbeitssatz.',
    bodyweightRationale: 'Schaffe +1 saubere Wdh mehr als beim letzten Mal.',
  },
  it: {
    addWeightHeadline: 'Sali a {weight} {unit} × {reps} rip',
    addRepHeadline: 'Mantieni {weight} {unit} e punta a {reps} rip',
    bodyweightHeadline: 'Punta a {reps} rip per serie',
    lastSessionPrefix: 'Ultima: {weight} {unit} × {reps} ({sets}s)',
    addWeightRationale: 'Hai raggiunto il limite alto di rip; aumenta leggermente il carico.',
    addRepRationale: 'Consolida questo carico aggiungendo +1 rip per serie.',
    bodyweightRationale: 'Aggiungi +1 rip pulita rispetto alla sessione precedente.',
  },
};

function interpolate(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(vars[key] ?? ''));
}

function roundToIncrement(val: number, increment: number): number {
  const rounded = Math.round(val / increment) * increment;
  return Math.round(rounded * 100) / 100;
}

export function computeProgressiveOverloadSuggestion(
  workouts: WorkoutItem[],
  exerciseName: string,
  weightUnit = 'kg',
  language: AppLanguage = 'en'
): ProgressiveOverloadSuggestion | null {
  const target = exerciseName.trim().toLowerCase();
  if (!target || workouts.length === 0) return null;

  const sorted = [...workouts].sort(
    (a, b) => b.performedOn.localeCompare(a.performedOn) || b.id - a.id
  );

  for (const workout of sorted) {
    const workingSets = (workout.sets ?? []).filter(
      (s) =>
        s.exerciseName.trim().toLowerCase() === target &&
        s.setType !== 'warmup' &&
        (s.reps > 0 || s.weightKg > 0)
    );
    if (workingSets.length === 0) continue;

    const topSet = workingSets.reduce((best, cur) => {
      if (cur.weightKg !== best.weightKg) {
        return cur.weightKg > best.weightKg ? cur : best;
      }
      return cur.reps > best.reps ? cur : best;
    }, workingSets[0]!);

    const previousWeight = Math.round(topSet.weightKg * 10) / 10;
    const avgReps = Math.max(
      1,
      Math.round(workingSets.reduce((sum, s) => sum + s.reps, 0) / workingSets.length)
    );
    const previousReps = Math.max(1, topSet.reps || avgReps);
    const copy = OVERLOAD_COPY[language] || OVERLOAD_COPY.en;
    const isLbs = weightUnit.toLowerCase().startsWith('lb');

    if (previousWeight <= 0) {
      const suggestedReps = Math.min(30, previousReps + 1);
      return {
        exerciseName: topSet.exerciseName,
        lastPerformedOn: workout.performedOn,
        previousWeight: 0,
        previousReps,
        previousSetsCount: workingSets.length,
        suggestedWeight: 0,
        suggestedReps,
        strategy: 'bodyweight_rep',
        headline: interpolate(copy.bodyweightHeadline, { reps: suggestedReps }),
        rationale: copy.bodyweightRationale,
      };
    }

    const baseIncrement = isLbs
      ? previousWeight <= 25
        ? 2.5
        : 5
      : previousWeight <= 15
        ? 1.25
        : 2.5;

    if (previousReps >= 10) {
      const suggestedWeight = roundToIncrement(previousWeight + baseIncrement, baseIncrement);
      const suggestedReps = Math.max(6, Math.min(10, previousReps - 2));
      return {
        exerciseName: topSet.exerciseName,
        lastPerformedOn: workout.performedOn,
        previousWeight,
        previousReps,
        previousSetsCount: workingSets.length,
        suggestedWeight,
        suggestedReps,
        strategy: 'add_weight',
        headline: interpolate(copy.addWeightHeadline, {
          weight: suggestedWeight,
          unit: weightUnit,
          reps: suggestedReps,
        }),
        rationale: `${interpolate(copy.lastSessionPrefix, {
          weight: previousWeight,
          unit: weightUnit,
          reps: previousReps,
          sets: workingSets.length,
        })} · ${copy.addWeightRationale}`,
      };
    }

    const suggestedReps = Math.min(12, previousReps + 1);
    return {
      exerciseName: topSet.exerciseName,
      lastPerformedOn: workout.performedOn,
      previousWeight,
      previousReps,
      previousSetsCount: workingSets.length,
      suggestedWeight: previousWeight,
      suggestedReps,
      strategy: 'add_rep',
      headline: interpolate(copy.addRepHeadline, {
        weight: previousWeight,
        unit: weightUnit,
        reps: suggestedReps,
      }),
      rationale: `${interpolate(copy.lastSessionPrefix, {
        weight: previousWeight,
        unit: weightUnit,
        reps: previousReps,
        sets: workingSets.length,
      })} · ${copy.addRepRationale}`,
    };
  }

  return null;
}
