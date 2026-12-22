import { createHash } from 'node:crypto';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type { NutritionDetail } from '../types/domain.ts';
import { getPhysicalSuiteTranslations } from '../lib/i18n/bundles/physicalSuite.ts';
import { inferFoodCategoryFromName, inferNutritionDetail } from '../lib/nutrition/nutritionMetrics.ts';

export interface AnalyzedFoodItem {
  foodName: string;
  portionLabel: string;
  estimatedGrams: number;
  category: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number;
  sugarG: number;
  saturatedFatG: number;
  monounsaturatedFatG: number;
  polyunsaturatedFatG: number;
  omega3G: number;
  waterG: number;
  antioxidantPct: number;
  nutritionDetail: NutritionDetail;
}

export interface AnalyzedMealResult {
  items: AnalyzedFoodItem[];
  notes: string;
}

const PRIMARY_MEAL_MODEL = 'gemini-4-hydrogen';
const FALLBACK_MEAL_MODEL = 'gemini-3.1-flash-lite';
const FAST_PHOTO_MEAL_MODEL = 'gemini-3.1-flash-lite';
const PRIMARY_TIMEOUT_MS = 10_000;
const FALLBACK_TIMEOUT_MS = 14_000;
const PHOTO_PRIMARY_TIMEOUT_MS = 8_500;
const PHOTO_FALLBACK_TIMEOUT_MS = 12_000;
const MEAL_ANALYSIS_CACHE_TTL_MS = 10 * 60 * 1000;
const MEAL_ANALYSIS_CACHE_MAX = 100;

const mealAnalysisCache = new Map<string, { expiresAt: number; value: AnalyzedMealResult }>();

function readCachedMealAnalysis(cacheKey: string): AnalyzedMealResult | null {
  const entry = mealAnalysisCache.get(cacheKey);
  if (!entry) return null;
  if (entry.expiresAt <= Date.now()) {
    mealAnalysisCache.delete(cacheKey);
    return null;
  }
  return entry.value;
}

function writeCachedMealAnalysis(cacheKey: string, value: AnalyzedMealResult): void {
  if (mealAnalysisCache.size >= MEAL_ANALYSIS_CACHE_MAX) {
    const oldestKey = mealAnalysisCache.keys().next().value;
    if (oldestKey) mealAnalysisCache.delete(oldestKey);
  }
  mealAnalysisCache.set(cacheKey, {
    expiresAt: Date.now() + MEAL_ANALYSIS_CACHE_TTL_MS,
    value,
  });
}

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
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return cachedClient;
}

const LANGUAGE_NAMES: Record<string, string> = {
  es: 'Spanish',
  en: 'English',
  pt: 'Portuguese',
  fr: 'French',
  de: 'German',
  it: 'Italian',
};

const CANONICAL_CATEGORIES = new Set([
  'protein',
  'carbs',
  'dairy',
  'fruit',
  'vegetable',
  'fats',
  'legumes',
  'dishes',
  'drinks',
  'snacks',
]);

const round1 = (n: number) => Math.max(0, Math.round(n * 10) / 10);

export function normalizeFoodCategory(rawCategory: unknown, foodName: string): string {
  const c = String(rawCategory || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

  if (CANONICAL_CATEGORIES.has(c)) return c;
  if (/(protein|proteina|meat|carne|pollo|fish|pescado|egg|huevo)/.test(c)) return 'protein';
  if (/(carb|carbohidrato|grain|cereal|bread|pan|rice|arroz|pasta)/.test(c)) return 'carbs';
  if (/(dairy|lacteo|milk|leche|cheese|queso|yogur)/.test(c)) return 'dairy';
  if (/(fruit|fruta|berry)/.test(c)) return 'fruit';
  if (/(veg|verdura|vegetal|salad|ensalada|hortaliza)/.test(c)) return 'vegetable';
  if (/(fat|grasa|oil|aceite|nut|nuez|seed|semilla|avocado|aguacate)/.test(c)) return 'fats';
  if (/(legume|legumbre|bean|frijol|lentil|lenteja)/.test(c)) return 'legumes';
  if (/(drink|bebida|beverage|juice|jugo|water|agua|coffee|cafe|tea)/.test(c)) return 'drinks';
  if (/(snack|botana|sweet|dulce|dessert|postre)/.test(c)) return 'snacks';
  if (/(dish|plato|meal|comida|recipe)/.test(c)) return 'dishes';

  const inferred = inferFoodCategoryFromName(foodName, 'dishes');
  return inferred === 'custom' ? 'dishes' : inferred;
}

export function parseGeminiMealJson(rawText: string): { items?: Array<Record<string, unknown>>; notes?: string } {
  const trimmed = String(rawText || '').trim();
  if (!trimmed) {
    throw new Error('Model returned an empty nutrition estimate.');
  }

  const stripped = trimmed
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  try {
    return JSON.parse(stripped) as { items?: Array<Record<string, unknown>>; notes?: string };
  } catch {
    const startIdx = stripped.indexOf('{');
    const endIdx = stripped.lastIndexOf('}');
    if (startIdx >= 0 && endIdx > startIdx) {
      return JSON.parse(stripped.slice(startIdx, endIdx + 1)) as {
        items?: Array<Record<string, unknown>>;
        notes?: string;
      };
    }
    throw new Error('Could not parse nutrition JSON returned by the AI model.');
  }
}

export function extractGeminiStatusCode(err: unknown): number {
  const anyErr = err as { status?: number; code?: number; message?: string } | null;
  if (typeof anyErr?.status === 'number' && anyErr.status >= 400) {
    return anyErr.status;
  }
  if (typeof anyErr?.code === 'number' && anyErr.code >= 400) {
    return anyErr.code;
  }
  const msg = String(anyErr?.message || '');
  try {
    const startIdx = msg.indexOf('{');
    if (startIdx >= 0) {
      const parsed = JSON.parse(msg.slice(startIdx)) as { error?: { code?: number } };
      if (typeof parsed?.error?.code === 'number') {
        return parsed.error.code;
      }
    }
  } catch {
    // ignore non-json message
  }
  if (/timed out|timeout|ABORT_ERR/i.test(msg)) return 504;
  return 500;
}

export function isTransientGeminiError(err: unknown): boolean {
  const status = extractGeminiStatusCode(err);
  const msg = String((err as { message?: string } | null)?.message || '');
  return (
    status === 429 ||
    status === 500 ||
    status === 502 ||
    status === 503 ||
    status === 504 ||
    /UNAVAILABLE|RESOURCE_EXHAUSTED|high demand|overloaded|timed out|timeout|fetch failed|ECONNRESET/i.test(msg)
  );
}

export function formatGeminiErrorMessage(err: unknown, language = 'en'): { status: number; message: string } {
  const errs = getPhysicalSuiteTranslations(language).nutritionAiErrors;
  const status = extractGeminiStatusCode(err);
  const rawMsg = String((err as { message?: string } | null)?.message || '');

  if (rawMsg.includes('GEMINI_API_KEY is not configured')) {
    return { status: 500, message: errs.missingApiKey };
  }

  if (status === 401 || status === 403 || /PERMISSION_DENIED|API_KEY_INVALID|API key not valid/i.test(rawMsg)) {
    return { status: status === 403 ? 403 : 400, message: errs.invalidApiKey };
  }

  if (status === 429 || /RESOURCE_EXHAUSTED/i.test(rawMsg)) {
    return { status: 429, message: errs.rateLimit };
  }

  if (status === 503 || status === 504 || /UNAVAILABLE|high demand|timed out|timeout/i.test(rawMsg)) {
    return { status: 503, message: errs.serviceUnavailable };
  }

  if (status === 400) {
    return { status: 400, message: errs.badImage };
  }

  // Extract inner error.message if rawMsg contains JSON from SDK
  try {
    const startIdx = rawMsg.indexOf('{');
    if (startIdx >= 0) {
      const parsed = JSON.parse(rawMsg.slice(startIdx)) as { error?: { message?: string } };
      if (parsed?.error?.message) {
        return { status, message: parsed.error.message };
      }
    }
  } catch {
    // ignore
  }

  return {
    status,
    message: rawMsg || errs.fallback,
  };
}

function withTimeout<T>(promise: Promise<T>, timeoutMs: number, label: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      const err = new Error(`${label} timed out after ${timeoutMs}ms`) as Error & { status?: number };
      err.status = 504;
      reject(err);
    }, timeoutMs);

    promise
      .then((value) => {
        clearTimeout(timer);
        resolve(value);
      })
      .catch((err) => {
        clearTimeout(timer);
        reject(err);
      });
  });
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function generateWithRetryAndFallback<T>(
  runner: (model: string, attempt: number) => Promise<T>,
  options: {
    primaryModel?: string;
    fallbackModel?: string;
    primaryTimeoutMs?: number;
    fallbackTimeoutMs?: number;
  } = {}
): Promise<T> {
  const primaryModel = options.primaryModel ?? PRIMARY_MEAL_MODEL;
  const fallbackModel = options.fallbackModel ?? FALLBACK_MEAL_MODEL;
  const primaryTimeoutMs = options.primaryTimeoutMs ?? PRIMARY_TIMEOUT_MS;
  const fallbackTimeoutMs = options.fallbackTimeoutMs ?? FALLBACK_TIMEOUT_MS;

  const plan: Array<{ model: string; timeoutMs: number; delayBeforeMs: number }> = [
    { model: primaryModel, timeoutMs: primaryTimeoutMs, delayBeforeMs: 0 },
    { model: fallbackModel, timeoutMs: fallbackTimeoutMs, delayBeforeMs: 100 },
    { model: fallbackModel, timeoutMs: fallbackTimeoutMs, delayBeforeMs: 350 },
  ];

  let lastError: unknown;
  for (let i = 0; i < plan.length; i += 1) {
    const step = plan[i];
    if (!step) continue;
    if (step.delayBeforeMs > 0) {
      await sleep(step.delayBeforeMs);
    }
    try {
      return await withTimeout(runner(step.model, i + 1), step.timeoutMs, step.model);
    } catch (err) {
      lastError = err;
      if (!isTransientGeminiError(err)) {
        throw err;
      }
    }
  }

  throw lastError;
}

export async function analyzeMealWithGemini(input: {
  description?: string;
  imageBase64?: string;
  mimeType?: 'image/jpeg' | 'image/png' | 'image/webp';
  mealType?: string;
  language?: string;
}): Promise<AnalyzedMealResult> {
  const ai = getGeminiClient();
  const targetLang = LANGUAGE_NAMES[input.language || 'en'] || 'English';
  const cleanBase64 = input.imageBase64
    ? input.imageBase64.replace(/^data:[^;]+;base64,/, '').trim()
    : '';

  const cacheKey = createHash('sha256')
    .update(cleanBase64)
    .update('|')
    .update(input.description?.trim() || '')
    .update('|')
    .update(input.mealType || 'meal')
    .update('|')
    .update(targetLang)
    .digest('hex');

  const cached = readCachedMealAnalysis(cacheKey);
  if (cached) {
    return cached;
  }

  const parts: Array<
    | { text: string }
    | { inlineData: { mimeType: string; data: string } }
  > = [];

  if (cleanBase64) {
    parts.push({
      inlineData: {
        mimeType: input.mimeType || 'image/jpeg',
        data: cleanBase64,
      },
    });
  }

  const promptLines = [
    `Identify all realistic foods in this ${input.mealType || 'meal'} with USDA macro estimates.`,
    input.description?.trim() ? `Notes: "${input.description.trim()}".` : '',
    `Output foodName, portionLabel, and 1-sentence notes in ${targetLang}; keep category strictly one of: protein, carbs, dairy, fruit, vegetable, fats, legumes, dishes, drinks, snacks.`,
    'If no food is visible or described, return items: [] and explain briefly in notes.',
  ].filter(Boolean);

  parts.push({ text: promptLines.join('\n') });

  const hasPhoto = Boolean(cleanBase64);
  let rawText = '';
  try {
    const response = await generateWithRetryAndFallback(
      async (model) => {
        const config: Record<string, unknown> = {
          systemInstruction:
            'Precision nutritionist JSON extractor. Estimate realistic visible or described serving grams and USDA calories/macros concisely.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              items: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    foodName: { type: Type.STRING },
                    portionLabel: { type: Type.STRING },
                    estimatedGrams: { type: Type.NUMBER },
                    category: { type: Type.STRING },
                    calories: { type: Type.INTEGER },
                    proteinG: { type: Type.NUMBER },
                    carbsG: { type: Type.NUMBER },
                    fatG: { type: Type.NUMBER },
                    fiberG: { type: Type.NUMBER },
                  },
                  required: [
                    'foodName',
                    'portionLabel',
                    'estimatedGrams',
                    'category',
                    'calories',
                    'proteinG',
                    'carbsG',
                    'fatG',
                  ],
                },
              },
              notes: { type: Type.STRING },
            },
            required: ['items', 'notes'],
          },
          thinkingConfig: {
            thinkingLevel:
              model === FAST_PHOTO_MEAL_MODEL ? ThinkingLevel.MINIMAL : ThinkingLevel.LOW,
          },
        };

        return ai.models.generateContent({
          model,
          contents: { parts },
          config,
        });
      },
      hasPhoto
        ? {
            primaryModel: FAST_PHOTO_MEAL_MODEL,
            fallbackModel: PRIMARY_MEAL_MODEL,
            primaryTimeoutMs: PHOTO_PRIMARY_TIMEOUT_MS,
            fallbackTimeoutMs: PHOTO_FALLBACK_TIMEOUT_MS,
          }
        : undefined
    );

    rawText = (response.text ?? '').trim();
  } catch (err) {
    const formatted = formatGeminiErrorMessage(err, input.language || 'en');
    const wrapped = new Error(formatted.message) as Error & { status?: number };
    wrapped.status = formatted.status;
    throw wrapped;
  }

  const parsed = parseGeminiMealJson(rawText);
  const normalizedItems: AnalyzedFoodItem[] = Array.isArray(parsed.items)
    ? parsed.items.map((raw) => {
        const foodName = String(raw.foodName || 'Food item').slice(0, 140);
        const portionLabel = String(raw.portionLabel || '1 serving').slice(0, 80);
        const grams = Math.max(1, Math.round(Number(raw.estimatedGrams) || 100));
        const category = normalizeFoodCategory(raw.category, foodName);
        const calories = Math.max(0, Math.round(Number(raw.calories) || 0));
        const proteinG = round1(Number(raw.proteinG) || 0);
        const carbsG = round1(Number(raw.carbsG) || 0);
        const fatG = round1(Number(raw.fatG) || 0);
        const fiberG = round1(Number(raw.fiberG) || 0);

        const inferred = inferNutritionDetail({
          foodName,
          category,
          baseGrams: grams,
          servingLabel: portionLabel,
          calories,
          proteinG,
          carbsG,
          fatG,
          fiberG,
          waterMl: Number(raw.waterG) || undefined,
        });

        const sugarG = raw.sugarG !== undefined ? round1(Math.min(carbsG, Number(raw.sugarG) || 0)) : inferred.sugarG;
        const complexCarbsG = round1(Math.max(0, carbsG - fiberG - sugarG));
        const saturatedFatG =
          raw.saturatedFatG !== undefined
            ? round1(Math.min(fatG, Number(raw.saturatedFatG) || 0))
            : inferred.saturatedFatG;
        const mono = inferred.monounsaturatedFatG;
        const poly = inferred.polyunsaturatedFatG;
        const omega3G = inferred.omega3G;
        const waterG = raw.waterG !== undefined ? round1(Number(raw.waterG) || grams * 0.45) : inferred.waterG;
        const antioxidantPct =
          raw.antioxidantPct !== undefined
            ? Math.max(0, Math.min(100, Math.round(Number(raw.antioxidantPct) || 28)))
            : inferred.antioxidantPct;

        const detail: NutritionDetail = {
          ...inferred,
          category,
          baseGrams: grams,
          loggedGrams: grams,
          quantity: grams,
          unit: category === 'drinks' ? 'ml' : 'g',
          servingLabel: portionLabel,
          sugarG,
          complexCarbsG,
          saturatedFatG,
          monounsaturatedFatG: mono,
          polyunsaturatedFatG: poly,
          omega3G,
          waterG,
          antioxidantPct,
        };

        return {
          foodName,
          portionLabel,
          estimatedGrams: grams,
          category,
          calories,
          proteinG,
          carbsG,
          fatG,
          fiberG,
          sugarG,
          saturatedFatG,
          monounsaturatedFatG: mono,
          polyunsaturatedFatG: poly,
          omega3G,
          waterG,
          antioxidantPct,
          nutritionDetail: detail,
        };
      })
    : [];

  const finalResult: AnalyzedMealResult = {
    items: normalizedItems,
    notes: String(parsed.notes || '').slice(0, 240),
  };
  writeCachedMealAnalysis(cacheKey, finalResult);
  return finalResult;
}
