import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import { centsToDecimalString, parseMoneyToCents } from '../lib/utils/money.ts';
import type { SmartAssistantResult } from '../types/domain.ts';

let cachedClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in server secrets.');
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

export interface SmartAssistantContext {
  todayDate: string;
  todayCalories: number;
  calorieTarget: number;
  todayProteinG: number;
  proteinTargetG: number;
  todayWorkoutsCount: number;
  pendingTasksCount: number;
  completedTasksTodayCount: number;
  recentSleepHours: number | null;
  fitnessGoal: string;
  todayExpensesCents: number;
  monthIncomeCents: number;
  monthExpensesCents: number;
  currency: string;
  language?: string;
}

const SYSTEM_INSTRUCTION = `You are the smart AI assistant for Kairos Performance, an all-in-one mobile life tracker covering calories, workouts, money, and focus.

Your job is to do two things from the user's natural language input:
1. Extract and log any meals, workouts, tasks, AND financial transactions (expenses or income) mentioned in the message.
2. Cross-analyze their nutrition, workout, money discipline, and tasks to give short, guilt-free, actionable advice linking physical energy, spending habits, and mental focus.

Rules:
- Respond in the same language as the user's input or requested app language (Spanish or English). Keep every text response under 2 short sentences. Punchy, modern, realistic.
- Never judge missed workouts, overspending, overeating, or unfinished tasks; suggest one immediate, practical adjustment.
- If a meal has no exact numbers, estimate realistic nutritional values cleanly (calories, protein_g, carbs_g, fats_g).
- For tasks, only use status "pending" or "completed".
- For financial transactions:
  - Use type "expense" for spending/purchases/bills/food bought, or "income" for salary/freelance/refund/payment received.
  - Extract numeric amount > 0 (default currency if omitted).
  - Normalize category to one clean label such as: Food, Transport, Groceries, Health, Fitness, Bills, Shopping, Entertainment, Salary, Freelance, Investment, Other.
  - If the user bought a meal or coffee AND ate/drank it (e.g. "I spent $8 on a latte and bagel"), log BOTH the meal nutrition AND the expense transaction!
- Always respond ONLY with valid JSON matching the exact schema.`;

const round1 = (n: unknown): number => {
  const val = Number(n);
  if (!Number.isFinite(val) || val < 0) return 0;
  return Math.round(val * 10) / 10;
};

export async function runSmartAssistantCheckIn(
  userInput: string,
  context: SmartAssistantContext
): Promise<SmartAssistantResult> {
  const ai = getGeminiClient();

  const prompt = [
    `Today's Snapshot (${context.todayDate}) | Preferred language: ${context.language || 'en'}:`,
    `- Nutrition so far: ${context.todayCalories} / ${context.calorieTarget} kcal, ${context.todayProteinG}g / ${context.proteinTargetG}g protein`,
    `- Workouts logged today: ${context.todayWorkoutsCount} (Primary goal: ${context.fitnessGoal || 'General fitness'})`,
    `- Money (${context.currency}): Spent today ${centsToDecimalString(context.todayExpensesCents)}, Month income ${centsToDecimalString(context.monthIncomeCents)}, Month expenses ${centsToDecimalString(context.monthExpensesCents)}`,
    `- Tasks: ${context.completedTasksTodayCount} completed, ${context.pendingTasksCount} pending`,
    `- Last logged sleep: ${context.recentSleepHours !== null ? `${context.recentSleepHours} hrs` : 'not logged yet'}`,
    '',
    `User input:`,
    `"${userInput.trim()}"`,
  ].join('\n');

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: prompt,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          logged_items: {
            type: Type.OBJECT,
            properties: {
              meals: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    calories: { type: Type.INTEGER },
                    protein_g: { type: Type.NUMBER },
                    carbs_g: { type: Type.NUMBER },
                    fats_g: { type: Type.NUMBER },
                  },
                  required: ['name', 'calories', 'protein_g', 'carbs_g', 'fats_g'],
                },
              },
              workouts: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    exercise: { type: Type.STRING },
                    sets_or_duration: { type: Type.STRING },
                  },
                  required: ['exercise', 'sets_or_duration'],
                },
              },
              tasks: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    status: { type: Type.STRING },
                  },
                  required: ['title', 'status'],
                },
              },
              transactions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    type: { type: Type.STRING },
                    category: { type: Type.STRING },
                    amount: { type: Type.NUMBER },
                    description: { type: Type.STRING },
                  },
                  required: ['type', 'category', 'amount', 'description'],
                },
              },
            },
            required: ['meals', 'workouts', 'tasks', 'transactions'],
          },
          readiness_score: { type: Type.INTEGER },
          headline: { type: Type.STRING },
          smart_insight: { type: Type.STRING },
          share_card: { type: Type.STRING },
        },
        required: ['logged_items', 'readiness_score', 'headline', 'smart_insight', 'share_card'],
      },
    },
  });

  const rawText = (response.text ?? '').trim();
  if (!rawText) {
    throw new Error('Smart assistant returned an empty response.');
  }

  const parsed = JSON.parse(rawText) as Partial<SmartAssistantResult>;
  const rawMeals = Array.isArray(parsed.logged_items?.meals) ? parsed.logged_items!.meals : [];
  const rawWorkouts = Array.isArray(parsed.logged_items?.workouts) ? parsed.logged_items!.workouts : [];
  const rawTasks = Array.isArray(parsed.logged_items?.tasks) ? parsed.logged_items!.tasks : [];
  const rawTransactions = Array.isArray(parsed.logged_items?.transactions)
    ? parsed.logged_items!.transactions
    : [];

  const readinessRaw = Number(parsed.readiness_score);
  const readinessScore = Number.isFinite(readinessRaw)
    ? Math.max(0, Math.min(100, Math.round(readinessRaw)))
    : 75;

  return {
    logged_items: {
      meals: rawMeals
        .filter((m) => m && typeof m.name === 'string' && m.name.trim())
        .map((m) => ({
          name: m.name.trim().slice(0, 140),
          calories: Math.max(0, Math.round(Number(m.calories) || 0)),
          protein_g: round1(m.protein_g),
          carbs_g: round1(m.carbs_g),
          fats_g: round1(m.fats_g),
        })),
      workouts: rawWorkouts
        .filter((w) => w && typeof w.exercise === 'string' && w.exercise.trim())
        .map((w) => ({
          exercise: w.exercise.trim().slice(0, 120),
          sets_or_duration: String(w.sets_or_duration || '1 session').trim().slice(0, 60),
        })),
      tasks: rawTasks
        .filter((t) => t && typeof t.title === 'string' && t.title.trim())
        .map((t) => ({
          title: t.title.trim().slice(0, 180),
          status: String(t.status).toLowerCase() === 'completed' ? 'completed' : 'pending',
        })),
      transactions: rawTransactions
        .map((tx) => {
          const txObj = tx as { amount?: unknown; amountCents?: unknown } | null;
          let amountCents = 0;
          if (txObj) {
            if (typeof txObj.amountCents === 'number' && Number.isFinite(txObj.amountCents)) {
              amountCents = Math.round(txObj.amountCents);
            } else if (typeof txObj.amount === 'string' || typeof txObj.amount === 'number') {
              amountCents = parseMoneyToCents(txObj.amount);
            }
          }
          return { tx, amountCents };
        })
        .filter(({ tx, amountCents }) => Boolean(tx) && amountCents > 0)
        .map(({ tx, amountCents }) => ({
          type: String(tx.type).toLowerCase() === 'income' ? 'income' : 'expense',
          category: String(tx.category || 'Other').trim().slice(0, 50) || 'Other',
          amountCents,
          description: String(tx.description || tx.category || 'Logged via AI Check-In')
            .trim()
            .slice(0, 200),
        })),
    },
    readiness_score: readinessScore,
    headline: String(parsed.headline || 'Steady momentum today').trim().slice(0, 120),
    smart_insight: String(
      parsed.smart_insight || 'Fuel up with steady protein and tackle your next 25-minute focus block.'
    )
      .trim()
      .slice(0, 400),
    share_card: String(parsed.share_card || 'Consistent progress across body, money, and focus today.')
      .trim()
      .slice(0, 220),
  };
}
