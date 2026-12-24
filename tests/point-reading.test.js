import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pointReading } from '../public/point-reading.js';

const moon = { body: 'Moon', sign: 'Aquarius', house: 4, kind: 'placement', label: 'Moon in Aquarius' };
const home = { kind: 'house', sign: 'Aquarius', number: 4 };
const theme = { direction: ['Name what feels restful.'] };

test('a timed Aquarius Moon gets an integrated home reading while an uncertain one omits house scenes', () => {
  const timed = pointReading(moon, { placements: [moon] }, [home], theme);
  assert.match(timed.intro, /fourth house/);
  assert.deepEqual(timed.sections.slice(0, 4).map(s => s.title), ['Moon · planetary function', 'Aquarius · sign expression', 'House 4 · area of life', 'The combined placement']);
  assert.match(timed.sections.at(-1).title, /Real-life applications/);
  const uncertain = pointReading({ ...moon, house: undefined }, { placements: [moon] }, [], theme);
  assert.doesNotMatch(JSON.stringify(uncertain), /fourth house|Family and roots/);
});

test('an empty Scorpio second house gives both sign and house readers contextual examples', () => {
  const house = { kind: 'house', sign: 'Scorpio', number: 2 };
  for (const fact of [house, { kind: 'sign', sign: 'Scorpio' }]) {
    const article = pointReading(fact, { placements: [] }, [house], theme);
    assert.match(JSON.stringify(article), /Trust and obligations/);
    assert.match(JSON.stringify(article), /No calculated planet/);
  }
});

test('the selected placement reads as an explanation, including when its house cannot be established', () => {
  const pluto = { kind: 'placement', label: 'Pluto in Sagittarius', body: 'Pluto', sign: 'Sagittarius', house: 9 };
  const house = { kind: 'house', number: 9, sign: pluto.sign };
  const model = { placements: [pluto] };
  const reading = pointReading(pluto, model, [house], theme);
  assert.match(reading.intro, /ninth house/);
  assert.match(JSON.stringify(reading.sections), /Conviction and authority/);
  for (const fact of [pluto, house, { kind: 'sign', sign: pluto.sign }]) {
    assert.doesNotMatch(JSON.stringify(pointReading(fact, model, [house], theme)), /\?|check-in|experiment/i);
  }
  assert.doesNotMatch(pointReading(pluto, model, [], theme).intro, /ninth house/i);
});


test('Uranus in Scorpio in House 2 defines the combination before giving examples', () => {
  const fact = { kind: 'placement', body: 'Uranus', sign: 'Scorpio', house: 2, label: 'Uranus in Scorpio' };
  const model = { placements: [fact], aspects: [] };
  const result = pointReading(fact, model, [{ kind: 'house', number: 2, sign: 'Scorpio' }], theme);
  assert.match(result.intro, /autonomy.*personal resources/);
  const synthesis = result.sections.find(({ title }) => title === 'The combined placement');
  assert.match(synthesis.items[0][1], /Uranian discontinuity with fixed-water investment/);
  assert.match(JSON.stringify(result), /shares its sign with many people/);
  assert.match(result.sections.at(-1).title, /Real-life applications/);
  assert.ok(result.sections.slice(0, -1).every(({ title }) => !/everyday|daily life|applications/i.test(title)));
  assert.doesNotMatch(JSON.stringify(result), /\?/);
});

test('different planets and houses change the definition without altering the input facts', () => {
  const base = { kind: 'placement', body: 'Uranus', sign: 'Scorpio', house: 2, label: 'Uranus in Scorpio' };
  const original = structuredClone(base);
  const sectors = [{ kind: 'house', number: 2, sign: 'Scorpio' }, { kind: 'house', number: 9, sign: 'Scorpio' }];
  const read = (fact) => pointReading(fact, { placements: [fact] }, sectors, theme);
  assert.notDeepEqual(read(base), read({ ...base, body: 'Moon', label: 'Moon in Scorpio' }));
  assert.notDeepEqual(read(base), read({ ...base, house: 9 }));
  const untimed = pointReading(base, { placements: [base] }, [], theme);
  assert.ok(!untimed.sections.some(({ title }) => title.startsWith('House ')));
  assert.match(JSON.stringify(untimed), /No verified house/);
  assert.deepEqual(base, original);
});

test('a known degree adds a decan interpretation while an uncertain degree does not', () => {
  const fact = { ...moon, degree: 23.5 };
  const model = { placements: [fact], aspects: [] };
  const reading = pointReading(fact, model, [home], theme);
  assert.match(JSON.stringify(reading), /Aquarius · decan 3/);
  assert.match(JSON.stringify(reading), /20°–30°/);
  assert.doesNotMatch(JSON.stringify(pointReading(moon, model, [home], theme)), /decan 3/);
});

test('an aspect explains both actual placements and their relationship', () => {
  const sun = { kind: 'placement', body: 'Sun', sign: 'Scorpio', house: 2 };
  const jupiter = { kind: 'placement', body: 'Jupiter', sign: 'Virgo', house: 12 };
  const fact = { kind: 'aspect', type: 'sextile', bodies: ['Sun', 'Jupiter'], orb: .8, label: 'Sun sextile Jupiter' };
  const article = pointReading(fact, { placements: [sun, jupiter], aspects: [fact] },
    [{ kind: 'house', number: 2 }, { kind: 'house', number: 12 }]);
  assert.match(JSON.stringify(article), /Sun in Scorpio/);
  assert.match(JSON.stringify(article), /Jupiter in Virgo/);
  assert.match(JSON.stringify(article), /How the aspect shapes personality/);
  assert.doesNotMatch(JSON.stringify(article), /Direction and identity/);
});

test('source-informed house details require a verified house and preserve sign context', () => {
  const fact = { kind: 'placement', body: 'Venus', sign: 'Scorpio', house: 2, label: 'Venus in Scorpio' };
  const model = { placements: [fact], aspects: [] };
  const reading = pointReading(fact, model, [{ kind: 'house', number: 2, sign: 'Scorpio' }], theme);
  assert.match(JSON.stringify(reading), /ownership into relationship/);
  assert.equal(reading.sources[0].video, 'inS54KFPg7E');
  const uncertain = pointReading(fact, model, [], theme);
  assert.deepEqual(uncertain.sources, []);
  assert.doesNotMatch(JSON.stringify(uncertain), /ownership into relationship/);
});

test('personal readings distinguish Scorpio planets and withhold unsupported house context', () => {
  const sectors = [{ kind: 'house', number: 2, sign: 'Scorpio' }];
  const read = body => pointReading({ kind: 'placement', body, sign: 'Scorpio', house: 2 }, { placements: [] }, sectors).personal;
  assert.match(read('Mercury').join(' '), /terms beneath a promise/);
  assert.match(read('Venus').join(' '), /test of love/);
  assert.notDeepEqual(read('Sun'), read('Uranus'));
  const fact = { kind: 'placement', body: 'Mercury', sign: 'Scorpio', house: 2 };
  assert.doesNotMatch(pointReading(fact, { placements: [] }, []).personal.join(' '), /second house|money/);
});

test('personal stellium reading names only its actual members', () => {
  const fact = { kind: 'pattern', sign: 'Scorpio', house: 2, bodies: ['Sun', 'Mercury', 'Venus'] };
  const model = { placements: fact.bodies.map(body => ({ body, sign: 'Scorpio', house: 2 })) };
  const article = pointReading(fact, model, [{ kind: 'house', number: 2, sign: 'Scorpio' }]);
  assert.match(article.personal.join(' '), /Your Scorpio stellium/);
  assert.match(article.personal.join(' '), /Mercury brings attention/);
  assert.doesNotMatch(article.personal.join(' '), /Uranus/);
});
