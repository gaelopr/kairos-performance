import assert from 'node:assert/strict';
import test from 'node:test';
import {
  formatGeminiErrorMessage,
  generateWithRetryAndFallback,
  normalizeFoodCategory,
  parseGeminiMealJson,
} from '../nutrition-ai.ts';

test('normalizeFoodCategory maps localized categories and falls back cleanly by food name', () => {
  assert.equal(normalizeFoodCategory('Proteína', 'Pechuga de pollo'), 'protein');
  assert.equal(normalizeFoodCategory('Carbohidratos', 'Arroz blanco'), 'carbs');
  assert.equal(normalizeFoodCategory('Verdura', 'Brócoli'), 'vegetable');
  assert.equal(normalizeFoodCategory('Grasa saludable', 'Aguacate'), 'fats');
  assert.equal(normalizeFoodCategory('', 'Salmón a la plancha'), 'protein');
  assert.equal(normalizeFoodCategory('', 'Jugo de naranja'), 'drinks');
});

test('parseGeminiMealJson strips markdown fences and recovers JSON cleanly', () => {
  const fenced = '```json\n{"items":[{"foodName":"Pollo","calories":240}],"notes":"Estimado"}\n```';
  const parsed = parseGeminiMealJson(fenced);
  assert.equal(parsed.items?.length, 1);
  assert.equal(parsed.items?.[0]?.foodName, 'Pollo');
  assert.equal(parsed.notes, 'Estimado');

  const withPrefix = 'Here is the result:\n{"items":[],"notes":"No food detected"}';
  const recovered = parseGeminiMealJson(withPrefix);
  assert.deepEqual(recovered.items, []);
  assert.equal(recovered.notes, 'No food detected');

  assert.throws(() => parseGeminiMealJson('   '), /empty nutrition estimate/i);
});

test('formatGeminiErrorMessage extracts clean Spanish and English messages from SDK JSON errors', () => {
  const sdk503 = Object.assign(
    new Error('{"error":{"code":503,"message":"This model is currently experiencing high demand.","status":"UNAVAILABLE"}}'),
    { status: 503 }
  );

  const esMsg = formatGeminiErrorMessage(sdk503, 'es');
  assert.equal(esMsg.status, 503);
  assert.ok(!esMsg.message.includes('{"error"'));
  assert.match(esMsg.message, /saturado/i);

  const enMsg = formatGeminiErrorMessage(sdk503, 'en');
  assert.equal(enMsg.status, 503);
  assert.match(enMsg.message, /temporarily busy/i);

  const missingKey = formatGeminiErrorMessage(new Error('GEMINI_API_KEY is not configured in server secrets.'), 'es');
  assert.equal(missingKey.status, 500);
  assert.match(missingKey.message, /Secrets/i);
});

test('generateWithRetryAndFallback falls back to flash-lite on 503 and does not retry non-transient 400 errors', async () => {
  const calledModels: string[] = [];
  const recovered = await generateWithRetryAndFallback(
    async (model) => {
      calledModels.push(model);
      if (model === 'gemini-4-hydrogen') {
        const err = new Error('{"error":{"code":503,"status":"UNAVAILABLE"}}') as Error & { status?: number };
        err.status = 503;
        throw err;
      }
      return { ok: true, model };
    },
    { primaryTimeoutMs: 500, fallbackTimeoutMs: 500 }
  );

  assert.deepEqual(calledModels, ['gemini-4-hydrogen', 'gemini-3.1-flash-lite']);
  assert.deepEqual(recovered, { ok: true, model: 'gemini-3.1-flash-lite' });

  const nonRetryCalls: string[] = [];
  await assert.rejects(
    () =>
      generateWithRetryAndFallback(
        async (model) => {
          nonRetryCalls.push(model);
          const err = new Error('Bad image request') as Error & { status?: number };
          err.status = 400;
          throw err;
        },
        { primaryTimeoutMs: 500, fallbackTimeoutMs: 500 }
      ),
    /Bad image request/
  );
  assert.deepEqual(nonRetryCalls, ['gemini-4-hydrogen']);
});
