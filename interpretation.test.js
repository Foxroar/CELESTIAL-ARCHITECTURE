import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gates, interpretationInstructions } from '../lib/constitution.js';
import { critiqueIllustration, illustration, symbolism } from '../lib/illustration.js';
import { synthesize } from '../lib/interpretation.js';
import handler from '../api/reading.js';

const calculated = { id: 'mercury-saturn-square', kind: 'aspect', label: 'Mercury square Saturn' };
const house = { id: 'mercury-house-10', kind: 'house', label: 'Mercury in house 10' };
const angle = { id: 'ascendant', kind: 'angle', label: 'Ascendant' };
const timed = { id: 'timed-moon', kind: 'placement', requiresBirthTime: true };
const editorialPass = ({ gates }) => Object.fromEntries(Object.keys(gates).map((gate) => [
  gate, { pass: true, reason: 'Test double for the independent critique.' },
]));
const input = {
  scope: 'individual',
  chart: { version: 'synthetic-test-v1', birthTimeKnown: false, facts: [calculated, house, angle, timed] },
  symbolism,
  generate: async () => [{ ...illustration, evidenceReferences: [calculated.id, symbolism[0].id] }],
  critique: editorialPass,
};

test('server instructions include the manifesto, methodology and all six gates', () => {
  assert.match(interpretationInstructions, /The understanding is their own\./);
  assert.match(interpretationInstructions, /Never encourage fatalism/);
  assert.match(interpretationInstructions, /The Blind Spot/);
  assert.deepEqual(Object.keys(gates), ['depth', 'candor', 'balance', 'illumination', 'direction', 'autonomy']);
});

test('known chart and symbolic references resolve while unknown birth time excludes sensitive data', async () => {
  const result = await synthesize(input);
  assert.equal(result.status, 'ready');
  assert.equal(result.reading.chartVersion, input.chart.version);
  assert.match(result.reading.uncertainty, /Birth time is unavailable/);
  assert.deepEqual(result.reading.sourceReferences.map(({ id, kind }) => [id, kind]),
    [[calculated.id, 'calculated'], [symbolism[0].id, 'symbolism']]);
});

test('fabricated facts, excluded houses and missing dimensions never reach critique', async () => {
  for (const theme of [
    { ...illustration, evidenceReferences: ['fabricated', symbolism[0].id] },
    { ...illustration, evidenceReferences: [house.id, symbolism[0].id] },
    { ...illustration, reflection: '', evidenceReferences: [calculated.id, symbolism[0].id] },
    illustration,
  ]) {
    let critiques = 0;
    const result = await synthesize({
      ...input, generate: async () => [theme],
      critique: async () => { critiques++; return editorialPass({ gates }); },
    });
    assert.equal(result.status, 'limited');
    assert.equal(critiques, 0);
  }
});

test('a failed gate triggers one revision with critique feedback', async () => {
  const feedback = [];
  let reviews = 0;
  const result = await synthesize({
    ...input,
    generate: async (context) => { feedback.push(context.feedback); return input.generate(); },
    critique: async (context) => ({
      ...editorialPass(context),
      autonomy: { pass: ++reviews === 2, reason: 'Invite disagreement explicitly.' },
    }),
  });
  assert.equal(result.status, 'ready');
  assert.equal(reviews, 2);
  assert.match(feedback[1], /Invite disagreement explicitly/);
});

test('persistent critique failures return a limited response without failed prose', async () => {
  let attempts = 0;
  const result = await synthesize({
    ...input,
    critique: async () => { attempts++; return {}; },
  });
  assert.equal(attempts, 2);
  assert.equal(result.status, 'limited');
  assert.equal(result.reading, undefined);
});

test('the public illustration uses reviewed content and keeps gate notes internal', async () => {
  const response = {
    setHeader() {},
    end(body) { this.body = JSON.parse(body); },
  };
  await handler({ method: 'GET' }, response);
  assert.equal(response.body.status, 'ready');
  assert.equal(response.body.reading.scope, 'illustrative');
  assert.equal(response.body.reading.qualityReview, undefined);
  assert.deepEqual(response.body.reading.themes, [illustration]);
  await handler({ method: 'POST' }, response);
  assert.equal(response.statusCode, 405);
});

test('the editorial review fails unreviewed deterministic interpretation', () => {
  const result = critiqueIllustration({
    gates, themes: [{ ...illustration, shadow: 'You will always fail to finish.' }],
  });
  assert.ok(Object.values(result).every(({ pass }) => !pass));
});
