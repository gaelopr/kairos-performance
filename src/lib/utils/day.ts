export type TimeZoneInput = { timezone?: string | null } | string | null | undefined;

const dayFormatterCache = new Map<string, Intl.DateTimeFormat>();
const hourFormatterCache = new Map<string, Intl.DateTimeFormat>();

function getDayFormatter(timeZone: string): Intl.DateTimeFormat {
  let fmt = dayFormatterCache.get(timeZone);
  if (!fmt) {
    fmt = new Intl.DateTimeFormat('en-CA', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
    dayFormatterCache.set(timeZone, fmt);
  }
  return fmt;
}

function getHourFormatter(timeZone: string): Intl.DateTimeFormat {
  let fmt = hourFormatterCache.get(timeZone);
  if (!fmt) {
    fmt = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hour: '2-digit',
      hourCycle: 'h23',
    });
    hourFormatterCache.set(timeZone, fmt);
  }
  return fmt;
}

export function extractTimeZoneString(profileOrTz?: TimeZoneInput): string | null {
  if (!profileOrTz) return null;
  const raw = typeof profileOrTz === 'string' ? profileOrTz : profileOrTz.timezone;
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  return trimmed.length > 0 ? trimmed : null;
}

/**
 * Validates an IANA timezone string or profile.timezone, falling back to 'UTC' if invalid or missing.
 */
export function resolveValidTimeZone(profileOrTz?: TimeZoneInput): string {
  const candidate = extractTimeZoneString(profileOrTz);
  if (!candidate) return 'UTC';
  try {
    getDayFormatter(candidate);
    return candidate;
  } catch {
    return 'UTC';
  }
}

export function detectBrowserTimeZone(): string {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return resolveValidTimeZone(tz);
  } catch {
    return 'UTC';
  }
}

/**
 * Returns the YYYY-MM-DD calendar date in the user's configured timezone.
 * Falls back to UTC when timezone is missing or invalid.
 */
export function dayKeyForUser(profileOrTz?: TimeZoneInput, at: Date = new Date()): string {
  const safeDate = Number.isNaN(at.getTime()) ? new Date() : at;
  const timeZone = resolveValidTimeZone(profileOrTz);
  return getDayFormatter(timeZone).format(safeDate);
}

/**
 * Returns the YYYY-MM month key in the user's configured timezone.
 */
export function monthKeyForUser(profileOrTz?: TimeZoneInput, at: Date = new Date()): string {
  return dayKeyForUser(profileOrTz, at).slice(0, 7);
}

/**
 * Returns the local hour (0-23) in the user's configured timezone.
 */
export function hourForUser(profileOrTz?: TimeZoneInput, at: Date = new Date()): number {
  const safeDate = Number.isNaN(at.getTime()) ? new Date() : at;
  const timeZone = resolveValidTimeZone(profileOrTz);
  const formatted = getHourFormatter(timeZone).format(safeDate);
  const parsed = Number.parseInt(formatted, 10);
  return Number.isFinite(parsed) ? parsed % 24 : safeDate.getUTCHours();
}

export function formatUtcDateKey(dt: Date): string {
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatUtcMonthKey(dt: Date): string {
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

/**
 * Shifts a YYYY-MM-DD calendar date string by deltaDays using calendar arithmetic.
 */
export function shiftIsoDate(baseIso: string, deltaDays: number): string {
  const [y = 1970, m = 1, d = 1] = baseIso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
  return formatUtcDateKey(dt);
}

/**
 * Shifts a YYYY-MM-DD calendar date string by deltaMonths.
 */
export function addMonthsIso(baseIso: string, deltaMonths: number): string {
  const [y = 1970, m = 1, d = 1] = baseIso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1 + deltaMonths, d));
  return formatUtcDateKey(dt);
}

/**
 * Shifts a YYYY-MM month key string by deltaMonths.
 */
export function shiftMonthKey(monthKey: string, deltaMonths: number): string {
  const [y = 1970, m = 1] = monthKey.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1 + deltaMonths, 1));
  return formatUtcMonthKey(dt);
}

/**
 * Returns Monday (YYYY-MM-DD) of the ISO week containing anchorIso (YYYY-MM-DD).
 */
export function startOfWeekIso(anchorIso: string): string {
  const [y = 1970, m = 1, d = 1] = anchorIso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const day = dt.getUTCDay();
  const diffToMonday = (day + 6) % 7;
  dt.setUTCDate(dt.getUTCDate() - diffToMonday);
  return formatUtcDateKey(dt);
}

/**
 * Returns ISO weekday 1 (Monday) .. 7 (Sunday) for a YYYY-MM-DD calendar key.
 */
export function weekdayIsoNumber(isoDate: string): number {
  const [y = 1970, m = 1, d = 1] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const day = dt.getUTCDay();
  return day === 0 ? 7 : day;
}
