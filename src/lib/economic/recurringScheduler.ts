import type { AppLanguage, RecurringFrequency, RecurringRuleItem } from '../../types/domain.ts';
import { formatUtcDateKey, shiftIsoDate } from '../utils/day.ts';
import { addCents } from '../utils/money.ts';

export interface RecurringScheduleTemplate {
  id: string;
  type: 'income' | 'expense';
  category: string;
  amountCents: number;
  frequency: RecurringFrequency;
  dayOfMonth: number;
  isSubscription: boolean;
  labels: Record<AppLanguage, string>;
  descriptions: Record<AppLanguage, string>;
}

export const RECURRING_SCHEDULE_TEMPLATES: RecurringScheduleTemplate[] = [
  {
    id: 'rec-salary',
    type: 'income',
    category: 'Salary',
    amountCents: 320000,
    frequency: 'monthly',
    dayOfMonth: 1,
    isSubscription: false,
    labels: {
      en: 'Monthly Salary',
      es: 'Nómina Mensual',
      pt: 'Salário Mensal',
      fr: 'Salaire Mensuel',
      de: 'Monatsgehalt',
      it: 'Stipendio Mensile',
    },
    descriptions: {
      en: 'Primary monthly salary deposit',
      es: 'Depósito mensual de salario',
      pt: 'Depósito mensal de salário',
      fr: 'Versement mensuel du salaire',
      de: 'Monatliche Gehaltsüberweisung',
      it: 'Accredito stipendio mensile',
    },
  },
  {
    id: 'rec-retainer',
    type: 'income',
    category: 'Freelance',
    amountCents: 85000,
    frequency: 'monthly',
    dayOfMonth: 15,
    isSubscription: false,
    labels: {
      en: 'Client Retainer',
      es: 'Igualas / Retainer',
      pt: 'Contrato Mensal',
      fr: 'Forfait Client',
      de: 'Monatlicher Retainer',
      it: 'Consulenza Mensile',
    },
    descriptions: {
      en: 'Recurring monthly consulting retainer',
      es: 'Pago mensual recurrente de asesoría',
      pt: 'Recebimento recorrente de consultoria',
      fr: 'Honoraires mensuels récurrents',
      de: 'Wiederkehrendes Beratungshonorar',
      it: 'Compenso mensile ricorrente',
    },
  },
  {
    id: 'rec-rent',
    type: 'expense',
    category: 'Housing',
    amountCents: 110000,
    frequency: 'monthly',
    dayOfMonth: 1,
    isSubscription: false,
    labels: {
      en: 'Rent / Mortgage',
      es: 'Alquiler / Hipoteca',
      pt: 'Aluguel / Financiamento',
      fr: 'Loyer / Crédit',
      de: 'Miete / Hypothek',
      it: 'Affitto / Mutuo',
    },
    descriptions: {
      en: 'Scheduled monthly housing payment',
      es: 'Pago mensual programado de vivienda',
      pt: 'Pagamento mensal programado de moradia',
      fr: 'Prélèvement mensuel logement',
      de: 'Monatliche Wohnzahlung',
      it: 'Pagamento mensile abitazione',
    },
  },
  {
    id: 'rec-streaming',
    type: 'expense',
    category: 'Subscriptions',
    amountCents: 1699,
    frequency: 'monthly',
    dayOfMonth: 5,
    isSubscription: true,
    labels: {
      en: 'Streaming Bundle',
      es: 'Streaming Video / Música',
      pt: 'Streaming Vídeo / Música',
      fr: 'Streaming Vidéo / Musique',
      de: 'Streaming-Abo',
      it: 'Abbonamento Streaming',
    },
    descriptions: {
      en: 'Monthly media & music subscription',
      es: 'Suscripción mensual de video y música',
      pt: 'Assinatura mensal de mídia e música',
      fr: 'Abonnement mensuel vidéo et musique',
      de: 'Monatliches Medien- & Musik-Abo',
      it: 'Abbonamento mensile video e musica',
    },
  },
  {
    id: 'rec-cloud-saas',
    type: 'expense',
    category: 'Subscriptions',
    amountCents: 2000,
    frequency: 'monthly',
    dayOfMonth: 12,
    isSubscription: true,
    labels: {
      en: 'Cloud & Productivity',
      es: 'Nube y Software SaaS',
      pt: 'Nuvem e Software SaaS',
      fr: 'Cloud & Productivité',
      de: 'Cloud & Software-Abo',
      it: 'Cloud & Produttività',
    },
    descriptions: {
      en: 'Cloud storage and productivity tools',
      es: 'Almacenamiento en la nube y apps',
      pt: 'Armazenamento em nuvem e ferramentas',
      fr: 'Stockage cloud et outils de travail',
      de: 'Cloud-Speicher & Produktivitäts-Tools',
      it: 'Archiviazione cloud e app lavoro',
    },
  },
  {
    id: 'rec-gym',
    type: 'expense',
    category: 'Health',
    amountCents: 4500,
    frequency: 'monthly',
    dayOfMonth: 3,
    isSubscription: true,
    labels: {
      en: 'Gym Membership',
      es: 'Membresía Gimnasio',
      pt: 'Mensalidade Academia',
      fr: 'Abonnement Sport',
      de: 'Fitnessstudio-Abo',
      it: 'Abbonamento Palestra',
    },
    descriptions: {
      en: 'Monthly fitness & wellness membership',
      es: 'Cuota mensual de gimnasio y bienestar',
      pt: 'Assinatura mensal de academia',
      fr: 'Abonnement mensuel salle de sport',
      de: 'Monatliche Fitness-Mitgliedschaft',
      it: 'Abbonamento mensile palestra',
    },
  },
];

export function daysInCalendarMonth(year: number, month1To12: number): number {
  return new Date(Date.UTC(year, month1To12, 0)).getUTCDate();
}

export function clampDayOfMonth(dayOfMonth: number): number {
  if (!Number.isFinite(dayOfMonth)) return 1;
  return Math.max(1, Math.min(31, Math.trunc(dayOfMonth)));
}

export function buildClampedMonthDate(year: number, month1To12: number, anchorDay: number): string {
  const maxDay = daysInCalendarMonth(year, month1To12);
  const clampedDay = Math.min(clampDayOfMonth(anchorDay), maxDay);
  return `${year}-${String(month1To12).padStart(2, '0')}-${String(clampedDay).padStart(2, '0')}`;
}

/**
 * Computes the first scheduled run date >= startDate aligned to anchorDayOfMonth when monthly.
 */
export function resolveInitialNextRunDate(
  startDate: string,
  frequency: RecurringFrequency,
  anchorDayOfMonth?: number
): string {
  const [y = 1970, m = 1, d = 1] = startDate.split('-').map(Number);
  if (frequency !== 'monthly' || anchorDayOfMonth === undefined) {
    return formatUtcDateKey(new Date(Date.UTC(y, m - 1, d)));
  }
  const desiredDay = clampDayOfMonth(anchorDayOfMonth);
  const candidateCurrentMonth = buildClampedMonthDate(y, m, desiredDay);
  if (candidateCurrentMonth >= startDate) {
    return candidateCurrentMonth;
  }
  const nextMonthDt = new Date(Date.UTC(y, m, 1));
  return buildClampedMonthDate(
    nextMonthDt.getUTCFullYear(),
    nextMonthDt.getUTCMonth() + 1,
    desiredDay
  );
}

/**
 * Advances a schedule date cleanly by one interval while preserving anchorDayOfMonth
 * (e.g., 31st -> Feb 28/29 -> Mar 31) to eliminate end-of-month date drift.
 */
export function advanceScheduleDate(
  currentDateIso: string,
  frequency: RecurringFrequency,
  anchorDayOfMonth: number
): string {
  if (frequency === 'weekly') {
    return shiftIsoDate(currentDateIso, 7);
  }
  const [y = 1970, m = 1, d = 1] = currentDateIso.split('-').map(Number);
  if (frequency === 'yearly') {
    const targetYear = y + 1;
    const maxDay = daysInCalendarMonth(targetYear, m);
    return `${targetYear}-${String(m).padStart(2, '0')}-${String(Math.min(d, maxDay)).padStart(2, '0')}`;
  }
  const nextMonthDt = new Date(Date.UTC(y, m, 1));
  return buildClampedMonthDate(
    nextMonthDt.getUTCFullYear(),
    nextMonthDt.getUTCMonth() + 1,
    anchorDayOfMonth
  );
}

export interface DueOccurrencesPlan {
  dueDates: string[];
  nextRunDateAfter: string;
  lastRunDateAfter: string | null;
  exhaustedEndDate: boolean;
}

export function collectDueOccurrences(
  rule: Pick<
    RecurringRuleItem,
    'active' | 'autoPost' | 'nextRunDate' | 'lastRunDate' | 'endDate' | 'frequency' | 'dayOfMonth'
  >,
  upToDateIso: string,
  maxCatchUpOccurrences = 24
): DueOccurrencesPlan {
  if (!rule.active || !rule.autoPost) {
    return {
      dueDates: [],
      nextRunDateAfter: rule.nextRunDate,
      lastRunDateAfter: rule.lastRunDate,
      exhaustedEndDate: false,
    };
  }

  const dueDates: string[] = [];
  let cursor = rule.nextRunDate;
  let lastRun = rule.lastRunDate;

  while (
    cursor <= upToDateIso &&
    (!rule.endDate || cursor <= rule.endDate) &&
    dueDates.length < maxCatchUpOccurrences
  ) {
    dueDates.push(cursor);
    lastRun = cursor;
    cursor = advanceScheduleDate(cursor, rule.frequency, rule.dayOfMonth);
  }

  const exhaustedEndDate = Boolean(rule.endDate && cursor > rule.endDate);

  return {
    dueDates,
    nextRunDateAfter: cursor,
    lastRunDateAfter: lastRun,
    exhaustedEndDate,
  };
}

export function normalizeToMonthlyCents(
  amountCents: number,
  frequency: RecurringFrequency
): number {
  if (frequency === 'weekly') {
    return Math.round((amountCents * 52) / 12);
  }
  if (frequency === 'yearly') {
    return Math.round(amountCents / 12);
  }
  return amountCents;
}

export function diffCalendarDays(fromIso: string, toIso: string): number {
  const [fy = 1970, fm = 1, fd = 1] = fromIso.split('-').map(Number);
  const [ty = 1970, tm = 1, td = 1] = toIso.split('-').map(Number);
  const fromUtc = Date.UTC(fy, fm - 1, fd);
  const toUtc = Date.UTC(ty, tm - 1, td);
  return Math.round((toUtc - fromUtc) / 86_400_000);
}

export interface RecurringCashflowSummary {
  monthlyRecurringIncomeCents: number;
  monthlyRecurringExpensesCents: number;
  monthlySubscriptionsCents: number;
  annualSubscriptionsCents: number;
  netMonthlyRecurringCents: number;
  activeCount: number;
  pausedCount: number;
  subscriptionCount: number;
  incomeRuleCount: number;
  dueTodayOrPastCount: number;
  upcomingRules: Array<RecurringRuleItem & { daysUntilDue: number; monthlyEquivalentCents: number }>;
}

export function computeRecurringCashflowSummary(
  rules: ReadonlyArray<RecurringRuleItem>,
  todayIso: string
): RecurringCashflowSummary {
  let monthlyRecurringIncomeCents = 0;
  let monthlyRecurringExpensesCents = 0;
  let monthlySubscriptionsCents = 0;
  let activeCount = 0;
  let pausedCount = 0;
  let subscriptionCount = 0;
  let incomeRuleCount = 0;
  let dueTodayOrPastCount = 0;

  const upcomingRules: Array<
    RecurringRuleItem & { daysUntilDue: number; monthlyEquivalentCents: number }
  > = [];

  for (const rule of rules) {
    const monthlyEquivalentCents = normalizeToMonthlyCents(rule.amountCents, rule.frequency);
    const daysUntilDue = diffCalendarDays(todayIso, rule.nextRunDate);

    if (rule.active) {
      activeCount += 1;
      if (daysUntilDue <= 0) dueTodayOrPastCount += 1;
      if (rule.type === 'income') {
        incomeRuleCount += 1;
        monthlyRecurringIncomeCents = addCents(monthlyRecurringIncomeCents, monthlyEquivalentCents);
      } else {
        monthlyRecurringExpensesCents = addCents(
          monthlyRecurringExpensesCents,
          monthlyEquivalentCents
        );
        if (rule.isSubscription || rule.category === 'Subscriptions') {
          subscriptionCount += 1;
          monthlySubscriptionsCents = addCents(monthlySubscriptionsCents, monthlyEquivalentCents);
        }
      }
      upcomingRules.push({
        ...rule,
        daysUntilDue,
        monthlyEquivalentCents,
      });
    } else {
      pausedCount += 1;
    }
  }

  upcomingRules.sort((a, b) => a.nextRunDate.localeCompare(b.nextRunDate));

  return {
    monthlyRecurringIncomeCents,
    monthlyRecurringExpensesCents,
    monthlySubscriptionsCents,
    annualSubscriptionsCents: monthlySubscriptionsCents * 12,
    netMonthlyRecurringCents: monthlyRecurringIncomeCents - monthlyRecurringExpensesCents,
    activeCount,
    pausedCount,
    subscriptionCount,
    incomeRuleCount,
    dueTodayOrPastCount,
    upcomingRules,
  };
}
