import assert from 'node:assert/strict';
import test from 'node:test';
import {
  sanitizeMultilineText,
  sanitizeSingleLineText,
  sanitizeUserText,
} from '../../security/sanitize.ts';
import {
  customFoodCreateSchema,
  goalCreateSchema,
  moderationReportSchema,
  transactionCreateSchema,
} from '../../validation/schemas.ts';

test('XSS sanitization strips script/iframe tags, event handlers, javascript: URIs, and angle brackets', () => {
  const single = sanitizeSingleLineText('  <script>Hello</script> \n World  ');
  assert.equal(single.includes('<'), false);
  assert.equal(single.includes('>'), false);
  assert.equal(single.toLowerCase().includes('<script'), false);
  assert.equal(single, 'Hello World');

  const cleaned = sanitizeUserText('<img src=x onerror=alert(1)>javascript:evil()<iframe>Ok</iframe>');
  assert.equal(cleaned.includes('<'), false);
  assert.equal(cleaned.includes('>'), false);
  assert.equal(cleaned.toLowerCase().includes('onerror='), false);
  assert.equal(cleaned.toLowerCase().includes('javascript:'), false);
  assert.equal(cleaned.toLowerCase().includes('<iframe'), false);

  const multiline = sanitizeMultilineText('Line 1\n<script>Line 2</script>');
  assert.equal(multiline, 'Line 1\nLine 2');
});

test('moderationReportSchema and domain Zod schemas validate and sanitize user inputs', () => {
  const rejected = moderationReportSchema.safeParse({
    category: 'dmca',
    targetRef: 'recipe-1',
    details: 'short',
  });
  assert.equal(rejected.success, false);

  const accepted = moderationReportSchema.safeParse({
    category: 'ugc_abuse',
    targetRef: '<script>Plato 1</script>',
    details: 'Este contenido contiene <script>texto</script> no permitido.',
    reporterEmail: 'user@example.com',
  });
  assert.equal(accepted.success, true);
  if (accepted.success) {
    assert.equal(accepted.data.targetRef, 'Plato 1');
    assert.equal(accepted.data.details.includes('<script>'), false);
    assert.equal(accepted.data.acceptedTerms, true);
  }

  const goal = goalCreateSchema.safeParse({
    pillar: 'economic',
    title: '<script></script>Ahorro Q1',
    targetValue: 5000,
    targetDate: '2026-12-31',
    unit: 'USD',
  });
  assert.equal(goal.success, true);
  if (goal.success) {
    assert.equal(goal.data.title, 'Ahorro Q1');
  }

  const tx = transactionCreateSchema.safeParse({
    type: 'expense',
    category: 'Food',
    amountCents: 2500,
    occurredOn: '2026-12-03',
    description: 'Lunch <iframe src="x"></iframe> today',
  });
  assert.equal(tx.success, true);
  if (tx.success) {
    assert.equal(tx.data.description, 'Lunch today');
  }

  const food = customFoodCreateSchema.safeParse({
    name: 'Avena <script></script>',
    servingLabel: '100g',
    calories: 380,
    proteinG: 13,
    carbsG: 66,
    fatG: 7,
  });
  assert.equal(food.success, true);
  if (food.success) {
    assert.equal(food.data.name, 'Avena');
  }
});
