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

test('an empty Scorpio second house gives both sign and house readers contextual examples', () => {
  const house = { kind: 'house', sign: 'Scorpio', number: 2 };
  for (const fact of [house, { kind: 'sign', sign: 'Scorpio' }]) {
    const article = pointReading(fact, { placements: [] }, [house], theme);
    assert.match(JSON.stringify(article), /Trust and obligations/);
    assert.match(JSON.stringify(article), /No calculated planet/);
  }
});
