export type ParsedTxType = 'income' | 'expense';

export interface ParsedImportTransaction {
  tempId: string;
  occurredOn: string;
  type: ParsedTxType;
  category: string;
  amountCents: number;
  description: string;
  selected: boolean;
  isDuplicate?: boolean;
  source: 'csv' | 'receipt';
}

const KNOWN_EXPENSE_KEYWORDS: Array<{ category: string; re: RegExp }> = [
  { category: 'Housing', re: /\b(rent|mortgage|alquiler|renta|hipoteca|electric|water|gas bill|utility|internet|wifi|comcast|verizon|at&t)\b/i },
  { category: 'Food', re: /\b(grocery|groceries|supermarket|whole foods|trader joe|walmart|costco|carrefour|mercadona|oxxo|restaurant|cafe|coffee|starbucks|uber eats|doordash|rappi|chipotle|burger|pizza|bakery|panaderia|comida|restaurante|super)\b/i },
  { category: 'Transportation', re: /\b(uber|lyft|taxi|cabify|metro|bus|train|transit|shell|chevron|gas station|fuel|gasolina|parking|toll|peaje|airline|flight)\b/i },
  { category: 'Subscriptions', re: /\b(netflix|spotify|apple\.com|icloud|youtube|amazon prime|disney|hulu|hbo|openai|chatgpt|github|notion|figma|adobe|subscription|suscripci[oó]n)\b/i },
  { category: 'Health', re: /\b(pharmacy|farmacia|cvs|walgreens|doctor|hospital|dental|dentist|clinic|gym|fitness|equinox|planet fitness|health|medicina|salud)\b/i },
  { category: 'Education', re: /\b(tuition|university|school|course|udemy|coursera|book|amazon books|kindle|educaci[oó]n|curso|libro)\b/i },
  { category: 'Entertainment', re: /\b(cinema|movie|cine|concert|ticketmaster|steam|playstation|xbox|nintendo|bar|club|bowling)\b/i },
];

const KNOWN_INCOME_KEYWORDS: Array<{ category: string; re: RegExp }> = [
  { category: 'Salary', re: /\b(payroll|salary|salario|n[oó]mina|sueldo|direct deposit|employer|paycheck)\b/i },
  { category: 'Freelance', re: /\b(freelance|stripe payout|upwork|fiverr|client|invoice|consult|honorarios)\b/i },
  { category: 'Investments', re: /\b(dividend|interest|dividendo|inter[eé]s|yield|etf|capital gain|refund|reembolso)\b/i },
];

export function inferTransactionCategory(description: string, type: ParsedTxType): string {
  const text = description.trim();
  if (!text) return type === 'income' ? 'Other' : 'Other';
  const rules = type === 'income' ? KNOWN_INCOME_KEYWORDS : KNOWN_EXPENSE_KEYWORDS;
  for (const rule of rules) {
    if (rule.re.test(text)) return rule.category;
  }
  return type === 'income' ? 'Other' : 'Other';
}

function splitCsvLine(line: string, delimiter: string): string[] {
  const out: string[] = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]!;
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      out.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  out.push(cur.trim());
  return out;
}

function detectDelimiter(headerLine: string): string {
  const counts: Array<[string, number]> = [
    [',', (headerLine.match(/,/g) || []).length],
    [';', (headerLine.match(/;/g) || []).length],
    ['\t', (headerLine.match(/\t/g) || []).length],
  ];
  counts.sort((a, b) => b[1] - a[1]);
  return counts[0] && counts[0][1] > 0 ? counts[0][0] : ',';
}

export function normalizeImportDate(raw: string, fallbackIso: string): string {
  const cleaned = raw.trim().replace(/^["']|["']$/g, '');
  if (!cleaned) return fallbackIso;
  if (/^\d{4}-\d{2}-\d{2}/.test(cleaned)) {
    return cleaned.slice(0, 10);
  }
  // YYYY/MM/DD
  const ymd = /^(\d{4})[/.](\d{1,2})[/.](\d{1,2})/.exec(cleaned);
  if (ymd) {
    const [, y, m, d] = ymd;
    return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  }
  // DD/MM/YYYY or MM/DD/YYYY (prefer DD/MM when first > 12, else MM/DD for US banks)
  const dmy = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})/.exec(cleaned);
  if (dmy) {
    const a = Number(dmy[1]);
    const b = Number(dmy[2]);
    let y = Number(dmy[3]);
    if (y < 100) y += 2000;
    const isDayFirst = a > 12;
    const month = isDayFirst ? b : a;
    const day = isDayFirst ? a : b;
    if (month >= 1 && month <= 12 && day >= 1 && day <= 31) {
      return `${y}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    }
  }
  const parsed = Date.parse(cleaned);
  if (Number.isFinite(parsed)) {
    const dt = new Date(parsed);
    return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(dt.getUTCDate()).padStart(2, '0')}`;
  }
  return fallbackIso;
}

export function parseLocalizedAmountCents(raw: string): number | null {
  let s = raw.trim().replace(/^["']|["']$/g, '');
  if (!s) return null;
  let negative = false;
  if (/^\(.*\)$/.test(s)) {
    negative = true;
    s = s.slice(1, -1);
  }
  s = s.replace(/[^\d.,+\-]/g, '');
  if (!s) return null;
  if (s.startsWith('-')) {
    negative = true;
    s = s.slice(1);
  } else if (s.startsWith('+')) {
    s = s.slice(1);
  }

  const lastComma = s.lastIndexOf(',');
  const lastDot = s.lastIndexOf('.');
  if (lastComma > -1 && lastDot > -1) {
    if (lastComma > lastDot) {
      // European: 1.234,56
      s = s.replace(/\./g, '').replace(',', '.');
    } else {
      // US: 1,234.56
      s = s.replace(/,/g, '');
    }
  } else if (lastComma > -1) {
    const afterComma = s.slice(lastComma + 1);
    if (afterComma.length === 2 || afterComma.length === 1) {
      s = s.replace(',', '.');
    } else {
      s = s.replace(/,/g, '');
    }
  }

  const value = Number(s);
  if (!Number.isFinite(value) || value === 0) return null;
  const cents = Math.round(value * 100);
  if (cents <= 0) return null;
  return negative ? -cents : cents;
}

function findColumnIndex(headers: string[], patterns: RegExp[]): number {
  for (const re of patterns) {
    const idx = headers.findIndex((h) => re.test(h));
    if (idx !== -1) return idx;
  }
  return -1;
}

export function parseBankStatementCsv(
  csvText: string,
  fallbackDateIso: string,
  existingKeys?: Set<string>
): ParsedImportTransaction[] {
  const lines = csvText
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);
  if (lines.length === 0) return [];

  const delimiter = detectDelimiter(lines[0]!);
  const firstCols = splitCsvLine(lines[0]!, delimiter);
  const normalizedHeaders = firstCols.map((h) => h.toLowerCase().trim());

  const dateCol = findColumnIndex(normalizedHeaders, [/date|fecha|data|datum/]);
  const descCol = findColumnIndex(normalizedHeaders, [/desc|memo|merchant|payee|concept|detail|name|descrip/]);
  const amountCol = findColumnIndex(normalizedHeaders, [/^(amount|importe|monto|valor|betrag|total)/, /amount|importe|monto|value/]);
  const debitCol = findColumnIndex(normalizedHeaders, [/debit|cargo|withdrawal|outflow|egreso|gasto|spent/]);
  const creditCol = findColumnIndex(normalizedHeaders, [/credit|abono|deposit|inflow|ingreso|received/]);
  const typeCol = findColumnIndex(normalizedHeaders, [/^type|tipo|kind/]);
  const catCol = findColumnIndex(normalizedHeaders, [/categor/]);

  const hasHeader =
    dateCol !== -1 || descCol !== -1 || amountCol !== -1 || debitCol !== -1 || creditCol !== -1;

  const dataLines = hasHeader ? lines.slice(1) : lines;
  const results: ParsedImportTransaction[] = [];

  dataLines.slice(0, 200).forEach((line, idx) => {
    const cols = splitCsvLine(line, delimiter);
    if (cols.length < 2) return;

    const rawDate = cols[dateCol !== -1 ? dateCol : 0] ?? '';
    const occurredOn = normalizeImportDate(rawDate, fallbackDateIso);

    let signedCents: number | null = null;
    if (hasHeader && amountCol !== -1) {
      signedCents = parseLocalizedAmountCents(cols[amountCol] ?? '');
    } else if (hasHeader && (debitCol !== -1 || creditCol !== -1)) {
      const deb = debitCol !== -1 ? parseLocalizedAmountCents(cols[debitCol] ?? '') : null;
      const cred = creditCol !== -1 ? parseLocalizedAmountCents(cols[creditCol] ?? '') : null;
      if (deb && Math.abs(deb) > 0) signedCents = -Math.abs(deb);
      else if (cred && Math.abs(cred) > 0) signedCents = Math.abs(cred);
    } else {
      // Headerless fallback: locate first numeric amount column (skipping date col)
      for (let cIdx = 1; cIdx < cols.length; cIdx++) {
        const candidate = parseLocalizedAmountCents(cols[cIdx] ?? '');
        if (candidate !== null) {
          signedCents = candidate;
          break;
        }
      }
    }

    if (signedCents === null || signedCents === 0) return;

    let type: ParsedTxType = signedCents > 0 ? 'income' : 'expense';
    if (typeCol !== -1) {
      const rawType = (cols[typeCol] ?? '').toLowerCase();
      if (/exp|debit|cargo|gasto|out|purchase/.test(rawType)) type = 'expense';
      else if (/inc|credit|abono|ingreso|deposit|salary/.test(rawType)) type = 'income';
    } else if (!hasHeader && signedCents > 0 && cols.join(' ').toLowerCase().includes('refund') === false) {
      // Many card exports list positive numbers as expenses when there's no sign
      type = 'expense';
    }

    const amountCents = Math.abs(signedCents);
    const description = (
      cols[descCol !== -1 ? descCol : cols.length > 2 ? 1 : cols.length - 1] ?? ''
    )
      .slice(0, 180)
      .trim();

    const rawCat = catCol !== -1 ? (cols[catCol] ?? '').trim() : '';
    const category = rawCat || inferTransactionCategory(description, type);

    const dupKey = `${occurredOn}|${type}|${amountCents}|${description.toLowerCase().slice(0, 24)}`;
    const isDuplicate = existingKeys ? existingKeys.has(dupKey) : false;

    results.push({
      tempId: `csv-${idx}-${Date.now()}`,
      occurredOn,
      type,
      category,
      amountCents,
      description,
      selected: !isDuplicate,
      isDuplicate,
      source: 'csv',
    });
  });

  return results;
}

export function buildExistingTxKeySet(
  transactions: Array<{ occurredOn: string; type: string; amountCents: number; description: string }>
): Set<string> {
  const keys = new Set<string>();
  for (const tx of transactions) {
    keys.add(`${tx.occurredOn}|${tx.type}|${tx.amountCents}|${tx.description.toLowerCase().slice(0, 24)}`);
  }
  return keys;
}
