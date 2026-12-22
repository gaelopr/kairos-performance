export function formatCentsUsd(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

export function formatMonthLabel(monthKey: string, localeOrIsEs: string | boolean = 'es-ES'): string {
  const [y, m] = monthKey.split('-').map(Number);
  if (!y || !m) return monthKey;
  const dt = new Date(Date.UTC(y, m - 1, 1));
  const locale =
    typeof localeOrIsEs === 'boolean' ? (localeOrIsEs ? 'es-ES' : 'en-US') : localeOrIsEs;
  return dt.toLocaleDateString(locale, {
    year: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  });
}
