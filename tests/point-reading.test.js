import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pointReading } from '../public/point-reading.js';

const moon = { body: 'Moon', sign: 'Aquarius', house: 4, kind: 'placement', label: 'Moon in Aquarius' };
const home = { kind: 'house', sign: 'Aquarius', number: 4 };

test('a timed Aquarius Moon gets an integrated home reading while an uncertain one omits house scenes', () => {
  const timed = pointReading(moon, { placements: [moon] }, [home]);
  assert.match(timed.intro, /fourth house/);
  assert.deepEqual(timed.sections.map(s => s.title), ['Moon in Aquarius', 'House 4 · Home and living space', 'Strength and tension']);
  const uncertain = pointReading({ ...moon, house: undefined }, { placements: [moon] }, []);
  assert.doesNotMatch(JSON.stringify(uncertain), /fourth house|House 4/);
});

test('an empty Scorpio second house gives both sign and house readers contextual examples', () => {
  const house = { kind: 'house', sign: 'Scorpio', number: 2 };
  for (const fact of [house, { kind: 'sign', sign: 'Scorpio' }]) {
    const article = pointReading(fact, { placements: [] }, [house]);
    assert.match(JSON.stringify(article), /Trust and obligations/);
    assert.match(JSON.stringify(article), /No calculated planet/);
  }
});

test('the selected placement reads as an explanation, including when its house cannot be established', () => {
  const pluto = { kind: 'placement', label: 'Pluto in Sagittarius', body: 'Pluto', sign: 'Sagittarius', house: 9 };
  const house = { kind: 'house', number: 9, sign: pluto.sign };
  const model = { placements: [pluto] };
  const reading = pointReading(pluto, model, [house]);
  assert.match(reading.intro, /ninth house/);
  assert.match(JSON.stringify(reading.sections), /question inherited authority/);
  for (const fact of [pluto, house, { kind: 'sign', sign: pluto.sign }]) {
    assert.doesNotMatch(JSON.stringify(pointReading(fact, model, [house])), /\?|check-in|experiment/i);
  }
  assert.doesNotMatch(pointReading(pluto, model, []).intro, /ninth house/i);
});


test('all supported planets have distinct sign lenses and use only a verified house', () => {
  const signs = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
    'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
  const bodies = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'];
  const prose = new Set();
  for (const body of bodies) {
    for (const sign of signs) {
      const point = { kind: 'placement', body, sign, degree: 12.125, house: 7, label: body + ' in ' + sign };
      const model = { placements: [point] };
      const house = { kind: 'house', number: 7, sign };
      const reading = pointReading(point, model, [house]);
      assert.deepEqual(reading.facts, [point.label + ' · 12.13° · House 7']);
      assert.match(reading.sections[1].items[0][1], /revisiting an agreement/);
      prose.add(reading.sections[0].items[0][1]);
      const missing = pointReading(point, model, [{ ...house, sign: 'Unsupported' }]);
      assert.doesNotMatch(JSON.stringify(missing), /House 7|revisiting an agreement/);
    }
  }
  assert.equal(prose.size, 120);
});

test('a natal aspect identifies both placements, their verified houses and the calculated orb', () => {
  const placements = [
    { kind: 'placement', body: 'Pluto', label: 'Pluto in Scorpio', sign: 'Scorpio', degree: 4.24, house: 8 },
    { kind: 'placement', body: 'Mars', label: 'Mars in Virgo', sign: 'Virgo', degree: 3.15, house: 6 },
    { kind: 'placement', body: 'Neptune', label: 'Neptune in Capricorn', sign: 'Capricorn', degree: 5.9, house: 10 },
  ];
  const sectors = placements.map(({ sign, house }) => ({ kind: 'house', number: house, sign }));
  const model = { placements };
  const mars = pointReading({ kind: 'aspect', type: 'sextile', orb: 1.09, bodies: ['Pluto', 'Mars'] }, model, sectors);
  assert.deepEqual(mars.facts, ['60° aspect · 1.09° orb']);
  assert.deepEqual(mars.sections.slice(0, 2).map(({ title }) => title),
    ['Pluto in Scorpio · 4.24° · House 8', 'Mars in Virgo · 3.15° · House 6']);
  assert.match(JSON.stringify(mars), /decisive intervention/);
  const neptune = pointReading({ kind: 'aspect', type: 'sextile', orb: 1.66, bodies: ['Neptune', 'Pluto'] }, model, []);
  assert.match(JSON.stringify(neptune), /shared by many people/);
  assert.doesNotMatch(JSON.stringify(neptune), /House 8|House 10|Mars|intervention/);
  assert.equal(pointReading({ kind: 'aspect', type: 'sextile', orb: 2, bodies: ['Sun', 'Moon'] }, model, sectors), undefined);
});
