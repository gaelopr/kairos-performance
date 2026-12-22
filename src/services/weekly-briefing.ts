import { GoogleGenAI } from '@google/genai';
import type { Pillar } from '../types/domain.ts';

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

export interface WeeklyBriefingPromptContext {
  periodStart: string;
  periodEnd: string;
  language: string;
  currency: string;
  activePillars: Pillar[];
  weekExpensesFormatted: string;
  weekIncomeFormatted: string;
  expenseDeltaPct: number | null;
  topSpendCategory: string | null;
  workoutsCompleted: number;
  workoutTarget: number;
  avgDailyCalories: number;
  calorieTarget: number;
  avgDailyProteinG: number;
  proteinTarget: number;
  totalFocusHours: number;
  avgSleepHours: number | null;
  habitsCompletedCount: number;
  tasksCompletedCount: number;
}

export interface AiWeeklyBriefingResult {
  headline: string;
  synthesis: string;
  moneyFitnessConnection: string;
  focusConnection: string;
  nextWeekActions: Array<{
    pillar: Pillar;
    title: string;
  }>;
}

const WEEKLY_BRIEFING_SYSTEM_INSTRUCTION = `You are the executive weekly coach for Kairos Performance, connecting a user's money discipline, physical training/nutrition, and mental focus/sleep.

Rules:
- Respond ONLY in the user's requested language ("es", "en", "pt", "fr", "de", or "it").
- Connect at least two pillars together explicitly (e.g., how training days or sleep impact spending, nutrition consistency, or deep focus hours).
- Keep the tone encouraging, crisp, specific, and practical — zero guilt or generic fluff.
- Output ONLY valid JSON matching the exact schema.`;

const BRIEFING_RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    headline: { type: 'string' },
    synthesis: { type: 'string' },
    moneyFitnessConnection: { type: 'string' },
    focusConnection: { type: 'string' },
    nextWeekActions: {
      type: 'array',
      minItems: 2,
      maxItems: 3,
      items: {
        type: 'object',
        properties: {
          pillar: { type: 'string', enum: ['economic', 'physical', 'mental'] },
          title: { type: 'string' },
        },
        required: ['pillar', 'title'],
      },
    },
  },
  required: [
    'headline',
    'synthesis',
    'moneyFitnessConnection',
    'focusConnection',
    'nextWeekActions',
  ],
};

export async function generateAiWeeklyBriefing(
  context: WeeklyBriefingPromptContext
): Promise<AiWeeklyBriefingResult> {
  const ai = getGeminiClient();

  const prompt = [
    `Weekly Briefing Request (${context.periodStart} to ${context.periodEnd})`,
    `Language: ${context.language}`,
    `Active Pillars: ${context.activePillars.join(', ')}`,
    `Money (${context.currency}): Income ${context.weekIncomeFormatted}, Expenses ${context.weekExpensesFormatted}, Vs Last Week: ${context.expenseDeltaPct !== null ? `${context.expenseDeltaPct}%` : 'n/a'}, Top Category: ${context.topSpendCategory ?? 'None'}`,
    `Physical: Workouts ${context.workoutsCompleted}/${context.workoutTarget}, Avg Calories ${context.avgDailyCalories}/${context.calorieTarget} kcal, Avg Protein ${context.avgDailyProteinG}/${context.proteinTarget}g`,
    `Mental & Habits: Deep Focus ${context.totalFocusHours.toFixed(1)}h, Avg Sleep ${context.avgSleepHours !== null ? `${context.avgSleepHours}h` : 'n/a'}, Habits Completed ${context.habitsCompletedCount}, Tasks Completed ${context.tasksCompletedCount}`,
    '',
    'Synthesize how money, fitness, and focus interacted this week and give 3 crisp next-week actions.',
  ].join('\n');

  const interaction = await ai.interactions.create({
    model: 'gemini-4-hydrogen',
    system_instruction: WEEKLY_BRIEFING_SYSTEM_INSTRUCTION,
    input: prompt,
    store: false,
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: BRIEFING_RESPONSE_SCHEMA,
    },
  });

  const rawText = (interaction.output_text ?? '').trim();
  if (!rawText) {
    throw new Error('Weekly briefing model returned an empty response.');
  }

  const parsed = JSON.parse(rawText) as Partial<AiWeeklyBriefingResult>;
  const validPillars = new Set<Pillar>(['economic', 'physical', 'mental']);

  const actions = Array.isArray(parsed.nextWeekActions)
    ? parsed.nextWeekActions
        .filter((a) => a && typeof a.title === 'string' && a.title.trim())
        .slice(0, 3)
        .map((a) => ({
          pillar: validPillars.has(a.pillar as Pillar) ? (a.pillar as Pillar) : 'mental',
          title: a.title.trim().slice(0, 140),
        }))
    : [];

  return {
    headline: String(parsed.headline || '').trim().slice(0, 140),
    synthesis: String(parsed.synthesis || '').trim().slice(0, 420),
    moneyFitnessConnection: String(parsed.moneyFitnessConnection || '').trim().slice(0, 260),
    focusConnection: String(parsed.focusConnection || '').trim().slice(0, 260),
    nextWeekActions: actions,
  };
}
