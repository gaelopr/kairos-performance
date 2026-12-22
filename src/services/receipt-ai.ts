import { GoogleGenAI } from '@google/genai';
import { tryParseMoneyToCents } from '../lib/utils/money.ts';
import { inferTransactionCategory } from '../lib/economic/csvImport.ts';

let cachedClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    const err = new Error('GEMINI_API_KEY is not configured in server secrets.') as Error & { status?: number };
    err.status = 500;
    throw err;
  }
  if (!cachedClient) {
    cachedClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: { 'User-Agent': 'aistudio-build' },
      },
    });
  }
  return cachedClient;
}

const VALID_EXPENSE_CATEGORIES = new Set([
  'Housing',
  'Food',
  'Transportation',
  'Education',
  'Entertainment',
  'Subscriptions',
  'Health',
  'Other',
]);

const VALID_INCOME_CATEGORIES = new Set([
  'Salary',
  'Freelance',
  'Business',
  'Investments',
  'Other',
]);

export interface ReceiptAnalysisInput {
  imageBase64: string;
  imageMimeType: string;
  currency: string;
  todayDate: string;
  language?: string;
}

export interface ReceiptExtractedItem {
  occurredOn: string;
  type: 'income' | 'expense';
  category: string;
  amountCents: number;
  description: string;
}

export interface ReceiptAnalysisResult {
  items: ReceiptExtractedItem[];
  merchant: string;
}

export async function analyzeReceiptWithGemini(
  input: ReceiptAnalysisInput
): Promise<ReceiptAnalysisResult> {
  const ai = getGeminiClient();
  const cleanBase64 = input.imageBase64.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '');
  const mimeType = /^image\/(png|jpeg|jpg|webp|heic|heif)$/i.test(input.imageMimeType)
    ? input.imageMimeType.toLowerCase() === 'image/jpg'
      ? 'image/jpeg'
      : input.imageMimeType.toLowerCase()
    : 'image/jpeg';

  const systemInstruction = `You extract financial transactions from photos of paper receipts, digital invoices, or bank app screenshots for Kairos Performance.
Rules:
- For a single store receipt, return ONE transaction for the final GRAND TOTAL paid (not every individual line item, unless the screenshot is a bank statement listing multiple separate transactions).
- For a bank app screenshot listing multiple transactions, extract each visible transaction separately (up to 30).
- Set type to "expense" for purchases/charges/bills and "income" for deposits/refunds/salary/transfers received.
- Convert amount to a positive decimal number (e.g. 24.50).
- Normalize date to YYYY-MM-DD (if missing or illegible, use ${input.todayDate}).
- Category must be one of: Housing, Food, Transportation, Education, Entertainment, Subscriptions, Health, Salary, Freelance, Business, Investments, Other.
- Keep description concise (merchant name + short note, max 80 chars).
- Default currency if ambiguous: ${input.currency}. Respond in JSON matching the requested schema.`;

  const interaction = await ai.interactions.create({
    model: 'gemini-helium',
    system_instruction: systemInstruction,
    input: [
      {
        type: 'image',
        mime_type: mimeType,
        data: cleanBase64,
      },
      {
        type: 'text',
        text: `Extract transactions from this receipt or bank screenshot. Today is ${input.todayDate}. Language preference: ${input.language || 'en'}.`,
      },
    ],
    generation_config: {
      thinking_level: 'low',
    },
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: {
        type: 'object',
        properties: {
          merchant: { type: 'string' },
          items: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                occurredOn: { type: 'string', description: 'YYYY-MM-DD date' },
                type: { type: 'string', enum: ['expense', 'income'] },
                category: { type: 'string' },
                amount: { type: 'number', description: 'Positive total amount' },
                description: { type: 'string' },
              },
              required: ['occurredOn', 'type', 'category', 'amount', 'description'],
            },
          },
        },
        required: ['merchant', 'items'],
      },
    },
    store: false,
  });

  const rawText = (interaction.output_text || '').trim();
  if (!rawText) {
    throw new Error('Could not read transactions from this image.');
  }

  let parsed: {
    merchant?: string;
    items?: Array<{
      occurredOn?: string;
      type?: string;
      category?: string;
      amount?: number | string;
      description?: string;
    }>;
  };
  try {
    parsed = JSON.parse(rawText);
  } catch {
    const cleaned = rawText.replace(/^```json\s*/i, '').replace(/```\s*$/, '').trim();
    parsed = JSON.parse(cleaned);
  }

  const rawItems = Array.isArray(parsed.items) ? parsed.items : [];
  const items: ReceiptExtractedItem[] = [];

  for (const row of rawItems.slice(0, 30)) {
    const cents = tryParseMoneyToCents(String(row.amount ?? ''));
    if (cents === null || cents <= 0) continue;
    const type: 'income' | 'expense' = row.type === 'income' ? 'income' : 'expense';
    const description = String(row.description || parsed.merchant || '').trim().slice(0, 120);
    const candidateCat = String(row.category || '').trim();
    const validSet = type === 'income' ? VALID_INCOME_CATEGORIES : VALID_EXPENSE_CATEGORIES;
    const category = validSet.has(candidateCat)
      ? candidateCat
      : inferTransactionCategory(description, type);
    const rawDate = String(row.occurredOn || '').trim();
    const occurredOn = /^\d{4}-\d{2}-\d{2}$/.test(rawDate) ? rawDate : input.todayDate;

    items.push({
      occurredOn,
      type,
      category,
      amountCents: cents,
      description,
    });
  }

  return {
    merchant: String(parsed.merchant || '').trim().slice(0, 80),
    items,
  };
}
