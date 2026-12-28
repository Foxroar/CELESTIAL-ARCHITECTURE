import browserSample from '../public/sky-lens-sample.js';
import { pinnedMarsSunEvidence, reflectPinnedMarsSun } from '../lib/living-sky-specimen.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculateNatalChart, shortestSeparation } from '../lib/natal-chart.js';
import { measureMarsSun, measureTransitSquare, transitSquareLimit } from '../lib/living-sky.js';

const birth = { date: '1996-05-18', time: '12:00', timeZone: 'UTC', coordinates: { latitude: 0, longitude: 0 } };
const sky = new Date('2000-01-01T12:00:00Z');

test('production ephemeris reproduces the pinned transit and leaves the natal chart invariant', () => {
  const before = calculateNatalChart(birth);
  const evidence = measureMarsSun(birth, sky);
  assert.equal(evidence.status, 'square');
  assert.deepEqual([evidence.moving.layer, evidence.moving.body, evidence.fixed.layer, evidence.fixed.body],
    ['transit', 'Mars', 'natal', 'Sun']);
  assert.equal(evidence.source.natalUtc, '1996-05-18T12:00:00.000Z');
  assert.equal(evidence.moving.instantUtc, sky.toISOString());
  assert.deepEqual(evidence.source.coordinates, birth.coordinates);
  // The independent #82 reference values were rounded to six decimal places.
  for (const [actual, reference] of [[evidence.moving.longitude,327.963899], [evidence.fixed.longitude,57.818217],
    [evidence.separation,89.854318], [evidence.orb,0.145682]]) {
    assert.ok(Math.abs(actual-reference) <= 0.0000005, String(actual));
  }
  assert.equal(evidence.fixed.longitude, before.facts.find(f => f.id === evidence.fixed.factId).longitude);
  assert.equal(evidence.phase, 'indeterminate');
  assert.deepEqual(calculateNatalChart(birth), before);
});

test('profile and sky instant vary independently and a wide natal square is excluded', () => {
  const original = measureMarsSun(birth, sky);
  const different = measureMarsSun({ ...birth, date:'1996-05-23' }, sky);
  assert.deepEqual(original.moving, different.moving);
  assert.notEqual(original.fixed.longitude, different.fixed.longitude);
  assert.ok(different.orb > transitSquareLimit && different.orb < 6);
  assert.equal(different.status, 'outside-orb');
  const later = measureMarsSun(birth, new Date('2000-02-01T12:00:00Z'));
  assert.deepEqual(later.fixed, original.fixed);
  assert.notEqual(later.moving.longitude, original.moving.longitude);
  assert.equal(later.status, 'outside-orb');
});

test('uncertain profiles yield no precise personal evidence; shortest arc crosses zero symmetrically', () => {
  for (const patch of [{time:null},{timePrecision:'approximate'}]) {
    assert.deepEqual(measureMarsSun({...birth,...patch}, sky), {status:'uncertain-birth-time'});
  }
  assert.throws(() => measureMarsSun(birth, new Date(NaN)), TypeError);
  assert.equal(shortestSeparation(359,1),2);
  assert.equal(shortestSeparation(1,359),2);
});

test('both sides of the one-degree square window are inclusive', () => {
  for (const separation of [89, 91]) assert.equal(measureTransitSquare(0, separation).status, 'square');
  for (const separation of [88.999999, 91.000001]) assert.equal(measureTransitSquare(0, separation).status, 'outside-orb');
  assert.deepEqual(measureTransitSquare(359, 89), { separation:90, orb:0, status:'square' });
});

test('the single reviewed reflection is bound to the calculated natal context, directed endpoints and instant', async () => {
  const evidence = measureMarsSun(birth, sky);
  const reading = reflectPinnedMarsSun(evidence);
  assert.deepEqual(reading.evidence, evidence);
  assert.match(reading.interpretation, /Taurus Sun in the tenth house/);
  assert.match(reading.interpretation, /square from moving Mars/);
  assert.match(reading.question, /\?$/);

  // Still inside the window an hour later, but the original passage cites a different instant.
  const later = measureMarsSun(birth, new Date('2000-01-01T13:00:00Z'));
  assert.equal(later.status, 'square');
  for (const unsupported of [
    later, measureMarsSun({...birth, date:'1996-05-23'}, sky),
    measureMarsSun({...birth, time:null}, sky), measureMarsSun({...birth, coordinates:undefined}, sky),
    { ...evidence, moving:evidence.fixed, fixed:evidence.moving },
    { ...evidence, fixed:{...evidence.fixed, house:4} }, { ...evidence, orb:0 },
    { ...evidence, source:{...evidence.source, coordinates:{latitude:1,longitude:0}} },
  ]) assert.equal(reflectPinnedMarsSun(unsupported), null);
});

test('the served sample matches all pinned evidence, its version and reviewed wording', () => {
  const evidence = pinnedMarsSunEvidence();
  const reflection = reflectPinnedMarsSun(evidence);
  assert.ok(reflection);
  assert.deepEqual(browserSample, {
    evidence, symbolicInterpretation: reflection.interpretation, optionalQuestion: reflection.question,
  });
});
