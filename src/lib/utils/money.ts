/**
 * Exact integer-centavo money utilities.
 * All monetary storage, sums, subtractions, and domain calculations stay in
 * integer cents (e.g. $19.99 === 1999) so IEEE-754 float drift cannot occur.
 * Decimal strings are only parsed at input boundaries and formatted at display boundaries.
 */

export function tryParseMoneyToCents(value: string | number | null | undefined): number | null {
  if (value === null || value === undefined) return null;

  let raw: string;
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) return null;
    raw = String(value);
    if (/[eE]/.test(raw)) {
      raw = value.toFixed(6);
    }
  } else {
    raw = value.trim();
  }

  if (!raw) return null;

  // Strip common currency glyphs and whitespace
  raw = raw.replace(/[\s$€£¥₩฿₫₴₦₱₲₵₡]/g, '');
  if (!raw) return null;

  // Handle decimal comma vs thousands-separator comma
  if (raw.includes(',') && !raw.includes('.')) {
    const parts = raw.split(',');
    if (parts.length === 2 && parts[1] !== undefined && parts[1].length <= 2) {
      raw = `${parts[0]}.${parts[1]}`;
    } else {
      raw = raw.replace(/,/g, '');
    }
  } else {
    raw = raw.replace(/,/g, '');
  }

  const match = raw.match(/^([+-])?(?:(\d+)(?:\.(\d*))?|\.(\d+))$/);
  if (!match) return null;

  const sign = match[1] === '-' ? -1 : 1;
  const intPart = match[2] ?? '0';
  const fracPart = match[3] ?? match[4] ?? '';

  const whole = Number(intPart);
  if (!Number.isSafeInteger(whole)) return null;

  const paddedFrac = fracPart.padEnd(3, '0');
  const twoDigits = Number(paddedFrac.slice(0, 2));
  const thirdDigit = Number(paddedFrac[2] ?? '0');
  const roundCarry = thirdDigit >= 5 ? 1 : 0;

  const absCents = whole * 100 + twoDigits + roundCarry;
  if (!Number.isSafeInteger(absCents)) return null;

  return absCents === 0 ? 0 : sign * absCents;
}

export function parseMoneyToCents(value: string | number | null | undefined): number {
  return tryParseMoneyToCents(value) ?? 0;
}

export function toSafeCents(value: number): number {
  if (!Number.isFinite(value)) return 0;
  const rounded = Math.round(value);
  return rounded === 0 ? 0 : rounded;
}

export function centsToDecimalString(cents: number, decimals = 2): string {
  const safe = toSafeCents(cents);
  const sign = safe < 0 ? '-' : '';
  const abs = Math.abs(safe);
  const whole = Math.trunc(abs / 100);
  if (decimals <= 0) {
    return `${sign}${Math.round(abs / 100)}`;
  }
  const frac = String(abs % 100).padStart(2, '0');
  if (decimals === 2) {
    return `${sign}${whole}.${frac}`;
  }
  return `${sign}${whole}.${frac.padEnd(decimals, '0').slice(0, decimals)}`;
}

export function centsToInputValue(cents: number): string {
  const safe = toSafeCents(cents);
  if (safe % 100 === 0) {
    const whole = Math.trunc(safe / 100);
    return whole === 0 ? '0' : String(whole);
  }
  return centsToDecimalString(safe, 2);
}

export function addCents(a: number, b: number): number {
  const sum = toSafeCents(a) + toSafeCents(b);
  return sum === 0 ? 0 : sum;
}

export function subtractCents(a: number, b: number): number {
  const diff = toSafeCents(a) - toSafeCents(b);
  return diff === 0 ? 0 : diff;
}

export function sumCents(values: readonly number[]): number {
  let total = 0;
  for (let i = 0; i < values.length; i++) {
    total += toSafeCents(values[i] ?? 0);
  }
  return total === 0 ? 0 : total;
}

export function multiplyCentsByFactor(cents: number, factor: number): number {
  if (!Number.isFinite(cents) || !Number.isFinite(factor)) return 0;
  const result = Math.round(toSafeCents(cents) * factor);
  return result === 0 ? 0 : result;
}

export function percentageOfCents(totalCents: number, percent: number): number {
  if (!Number.isFinite(totalCents) || !Number.isFinite(percent)) return 0;
  const result = Math.round((toSafeCents(totalCents) * percent) / 100);
  return result === 0 ? 0 : result;
}

export function centsRatioPercent(partCents: number, totalCents: number): number {
  const denom = toSafeCents(totalCents);
  if (denom <= 0) return 0;
  return (toSafeCents(partCents) / denom) * 100;
}
