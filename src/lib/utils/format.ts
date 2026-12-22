import { parseMoneyToCents, toSafeCents } from './money.ts';
import {
  dayKeyForUser,
  detectBrowserTimeZone,
  monthKeyForUser,
  resolveValidTimeZone,
  type TimeZoneInput,
} from './day.ts';

const DATE_LOCALE_MAP: Record<string, string> = {
  es: 'es-ES',
  en: 'en-US',
  pt: 'pt-BR',
  fr: 'fr-FR',
  de: 'de-DE',
  it: 'it-IT',
};

let activeClientTimeZone: string | null = null;
let activeClientLanguage: string | null = null;

export function setActiveClientTimeZone(timeZone?: string | null): void {
  activeClientTimeZone =
    typeof timeZone === 'string' && timeZone.trim() ? resolveValidTimeZone(timeZone) : null;
}

export function getActiveClientTimeZone(): string {
  if (activeClientTimeZone) return activeClientTimeZone;
  if (typeof window !== 'undefined') return detectBrowserTimeZone();
  return 'UTC';
}

export function setActiveClientLanguage(language?: string | null): void {
  activeClientLanguage =
    typeof language === 'string' && language.trim() ? language.trim() : null;
}

export function resolveIntlLocale(language?: string | null): string {
  const lang = (language ?? activeClientLanguage ?? 'en').trim() || 'en';
  return DATE_LOCALE_MAP[lang] || lang || 'en-US';
}

export function formatCents(
  cents: number,
  currency = 'USD',
  language?: string,
  options?: { maximumFractionDigits?: number }
): string {
  const locale = resolveIntlLocale(language);
  const safeCents = toSafeCents(cents);
  const decimalAmount = safeCents / 100;
  const maxDigits =
    options?.maximumFractionDigits ?? (Math.abs(safeCents) >= 100_000 ? 0 : 2);
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      maximumFractionDigits: maxDigits,
    }).format(decimalAmount);
  } catch {
    return `$${decimalAmount.toLocaleString(locale, { maximumFractionDigits: maxDigits })}`;
  }
}

export function formatCompactCents(
  cents: number,
  currency = 'USD',
  language?: string
): string {
  const locale = resolveIntlLocale(language);
  const safeCents = toSafeCents(cents);
  const decimalAmount = safeCents / 100;
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      notation: 'compact',
      maximumFractionDigits: 1,
    }).format(decimalAmount);
  } catch {
    return `$${Math.round(decimalAmount / 1000)}k`;
  }
}

export function formatCurrency(amount: number, currency = 'USD', language?: string): string {
  return formatCents(parseMoneyToCents(amount), currency, language);
}

export function formatNumber(value: number, decimals = 1, language?: string): string {
  const locale = resolveIntlLocale(language);
  return value.toLocaleString(locale, {
    minimumFractionDigits: 0,
    maximumFractionDigits: decimals,
  });
}

export function todayIso(timeZoneOverride?: TimeZoneInput): string {
  const tz = timeZoneOverride !== undefined ? timeZoneOverride : getActiveClientTimeZone();
  return dayKeyForUser(tz);
}

export function currentMonthKey(timeZoneOverride?: TimeZoneInput): string {
  const tz = timeZoneOverride !== undefined ? timeZoneOverride : getActiveClientTimeZone();
  return monthKeyForUser(tz);
}

export function formatDisplayDate(iso: string, language?: string): string {
  if (!iso) return '—';
  const isCalendarDate = /^\d{4}-\d{2}-\d{2}$/.test(iso);
  const d = new Date(isCalendarDate ? `${iso}T00:00:00Z` : iso);
  if (Number.isNaN(d.getTime())) return iso;
  const locale = resolveIntlLocale(language);
  return d.toLocaleDateString(locale, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    ...(isCalendarDate ? { timeZone: 'UTC' } : {}),
  });
}

export const PILLAR_STYLES = {
  economic: {
    label: 'Economic',
    accentText: 'text-[#3F705C]',
    accentBg: 'bg-[#EEF3F0]',
    stroke: '#3F705C',
    barFill: '#151B27',
  },
  physical: {
    label: 'Physical',
    accentText: 'text-[#4A786D]',
    accentBg: 'bg-[#EDF3F2]',
    stroke: '#6C9C91',
    barFill: '#4A786D',
  },
  mental: {
    label: 'Mental',
    accentText: 'text-[#486581]',
    accentBg: 'bg-[#EEF2F6]',
    stroke: '#486581',
    barFill: '#303743',
  },
  integrated: {
    label: 'Integrated',
    accentText: 'text-[#9A6F28]',
    accentBg: 'bg-[#F8F3EA]',
    stroke: '#D5A65A',
    barFill: '#D5A65A',
  },
} as const;
