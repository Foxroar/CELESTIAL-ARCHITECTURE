import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pointReading } from '../public/point-reading.js';

const moon = { body: 'Moon', sign: 'Aquarius', house: 4, kind: 'placement', label: 'Moon in Aquarius' };
const home = { kind: 'house', sign: 'Aquarius', number: 4 };
const theme = { direction: ['Name what feels restful.'] };

test('a timed Aquarius Moon gets an integrated home reading while an uncertain one omits house scenes', () => {
  const timed = pointReading(moon, { placements: [moon] }, [home], theme);
  assert.match(timed.intro, /fourth house/);
  assert.deepEqual(timed.sections.map(s => s.title), ['Home and living space', 'Family and roots', 'Emotions and inner security']);
  const uncertain = pointReading({ ...moon, house: undefined }, { placements: [moon] }, [], theme);
  assert.doesNotMatch(JSON.stringify(uncertain), /fourth house|Family and roots/);
});

test('an empty Scorpio sector contextualizes the sign but needs verified evidence for a house reading', () => {
  const house = { kind: 'house', sign: 'Scorpio', number: 2 };
  const article = pointReading({ kind: 'sign', sign: 'Scorpio' }, { placements: [] }, [house], theme);
  assert.match(JSON.stringify(article), /Trust and obligations/);
  assert.match(JSON.stringify(article), /No calculated planet/);
  assert.equal(pointReading(house, { placements: [] }, [house], theme), undefined);
});

test('the selected placement reads as an explanation, including when its house cannot be established', () => {
  const pluto = { kind: 'placement', label: 'Pluto in Sagittarius', body: 'Pluto', sign: 'Sagittarius', house: 9 };
  const house = { kind: 'house', number: 9, sign: pluto.sign };
  const model = { placements: [pluto] };
  const reading = pointReading(pluto, model, [house], theme);
  assert.match(reading.intro, /ninth house/);
  assert.match(JSON.stringify(reading.sections), /Conviction and authority/);
  assert.equal(pointReading(house, model, [house], theme), undefined);
  for (const fact of [pluto, { kind: 'sign', sign: pluto.sign }]) {
    assert.doesNotMatch(JSON.stringify(pointReading(fact, model, [house], theme)), /\?|check-in|experiment/i);
  }
  assert.doesNotMatch(pointReading(pluto, model, [], theme).intro, /ninth house/i);
});

test('changing one coordinate changes the everyday interpretation, and only measured aspects contribute', () => {
  const venus = { kind: 'placement', id: 'placement-venus', body: 'Venus', sign: 'Taurus', house: 8, label: 'Venus in Taurus' };
  function reading(p) {
    return pointReading(p, { placements: [p] }, [{ kind: 'house', number: p.house, sign: p.sign }], theme);
  }
  assert.match(reading(venus).intro, /shared resource.*affection through repeated gestures/);
  assert.match(reading({ ...venus, body: 'Mars', label: 'Mars in Taurus' }).intro, /shared resource.*sustain an effort/);
  assert.match(reading({ ...venus, sign: 'Libra', label: 'Venus in Libra' }).intro, /shared resource.*recognize fairness/);
  assert.match(reading({ ...venus, house: 4 }).intro, /household custom.*affection through repeated gestures/);
  const mars = { ...venus, body: 'Mars', label: 'Mars in Taurus' };
  const pluto = { ...venus, body: 'Pluto', label: 'Pluto in Taurus' };
  const aspect = { id: 'aspect-example', kind: 'aspect', label: 'Mars sextile Pluto', bodies: ['Mars', 'Pluto'], type: 'sextile', orb: 0.42 };
  const known = pointReading(mars, { placements: [mars, pluto], aspects: [aspect] }, [], theme);
  assert.match(JSON.stringify(known.sections.at(-1)), /0.42° orb.*balance of power/);
  const isolated=pointReading(mars,{placements:[mars,pluto],aspects:[aspect]},[],theme,{includeConnections:false});
  assert.doesNotMatch(JSON.stringify(isolated),/Closest major aspect|Mars sextile Pluto|0\.42° orb/);
  assert.match(isolated.intro,/Mars in Taurus/);
  assert.ok(!reading(venus).sections.some(s => s.title === 'Closest major aspect'));
});

test('each supported planet has a distinct sign expression and a scene for every house', () => {
  const signs = 'Aries Taurus Gemini Cancer Leo Virgo Libra Scorpio Sagittarius Capricorn Aquarius Pisces'.split(' ');
  for (const body of 'Sun Moon Mercury Venus Mars Jupiter Saturn Uranus Neptune Pluto'.split(' ')) {
    const expressions = new Set();
    const houseScenes = new Set();
    for (const sign of signs) {
      for (let number = 1; number <= 12; number++) {
        const point = { kind: 'placement', body, sign, label: body + ' in ' + sign, house: number };
        const article = pointReading(point, { placements: [point] }, [{ kind: 'house', number, sign }], theme);
        assert.doesNotMatch(JSON.stringify(article), /undefined|null/);
        if (number === 1) expressions.add(article.intro.split('you may ')[1]);
        if (sign === 'Aries') houseScenes.add(article.sections[0].items[0][1]);
      }
    }
    assert.equal(expressions.size, 12);
    assert.equal(houseScenes.size, 12);
  }
});

test('selected placements separate sign, house and synthesis without inventing an unverified house', () => {
  const sun = { kind: 'placement', body: 'Sun', sign: 'Taurus', house: 11, label: 'Sun in Taurus' };
  const model = { placements: [sun], aspects: [] };
  const verified = pointReading(sun, model, [{ kind: 'house', number: 11, sign: 'Taurus' }], null, { includeConnections: false });
  assert.deepEqual(verified.placementSections.map(s => s.title), ['Sun in Taurus', 'Sun in the 11th House', 'Integrated interpretation']);
  assert.match(verified.placementSections[1].paragraphs[0], /common cause/);
  assert.ok(verified.narrative.every(p => verified.placementSections.some(s => s.paragraphs.includes(p))));
  const unknown = pointReading(sun, model, [], null, { includeConnections: false });
  assert.deepEqual(unknown.placementSections.map(s => s.title), ['Sun in Taurus']);
  assert.doesNotMatch(unknown.placementSections[0].paragraphs.join(' '), /eleventh house|11th House/);
});
