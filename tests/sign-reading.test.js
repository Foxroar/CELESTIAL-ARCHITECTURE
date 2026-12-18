import { test } from 'node:test';
import assert from 'node:assert/strict';
import { signReadings } from '../lib/sign-reading.js';
import { natalSynopsis } from '../lib/natal-reading.js';
import { calculateNatalChart } from '../lib/natal-chart.js';
import { synthesize } from '../lib/interpretation.js';

test('all twelve signs produce complete, attributed readings with distinct planet practices', async () => {
  assert.equal(Object.keys(signReadings).length, 12);
  for (const sign of Object.keys(signReadings)) {
    const facts = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars'].map((body) => ({
      id: 'placement-' + body.toLowerCase(), kind: 'placement', body, sign, label: body + ' in ' + sign,
    }));
    const result = await natalSynopsis({ version: 'editorial-fixture', birthTimeKnown: false, facts });
    assert.equal(result.status, 'ready', sign);
    const themes = result.reading.themes.filter(({ focusId }) => facts.some(({ id }) => id === focusId));
    assert.equal(themes.length, 5);
    assert.equal(new Set(themes.map(({ direction }) => direction[0])).size, 5);
    for (const theme of themes) {
      for (const key of ['revelation', 'gift', 'shadow', 'blindSpot', 'alchemy', 'reflection', 'uncertainty']) {
        assert.ok(theme[key].length > 0);
      }
      assert.ok(theme.direction.includes(signReadings[sign].practice));
      const references = theme.evidenceReferences.map((id) => result.reading.sourceReferences.find((source) => source.id === id));
      assert.ok(references.every(Boolean));
      const videos = references.filter(({ videoId }) => videoId);
      assert.ok(videos.length >= 1 && videos.length <= 2);
      assert.ok(videos.some(({ videoId }) => videoId === signReadings[sign].source.videoId));
      assert.equal(videos[0].kind, 'symbolism');
      assert.equal(videos[0].evidenceType, 'interpretive-transcript');
      assert.doesNotMatch(theme.revelation + theme.gift, /House \d|Ascendant|Midheaven/);
    }
  }
});

test('sign-specific reflection and integration do not collapse back to element-wide prose', async () => {
  const themes = [];
  for (const sign of ['Aries', 'Leo', 'Sagittarius']) {
    const result = await natalSynopsis({ version: 'fire-fixture', birthTimeKnown: false, facts: [
      { id: 'placement-sun', kind: 'placement', body: 'Sun', sign, label: 'Sun in ' + sign },
    ] });
    themes.push(result.reading.themes[0]);
  }
  for (const key of ['blindSpot', 'alchemy', 'reflection']) assert.equal(new Set(themes.map((theme) => theme[key])).size, 3);
});

test('a time-uncertain real chart adds no inferred Moon, houses, angles or private context', async () => {
  const chart = calculateNatalChart({ date: '2000-01-02', time: null, timeZone: 'UTC' });
  const result = await natalSynopsis({ ...chart, journal: 'PRIVATE REFLECTION SENTINEL' });
  assert.equal(result.status, 'ready');
  assert.ok(!result.reading.themes.some(({ focusId }) => focusId === 'placement-moon'));
  assert.ok(!result.reading.sourceReferences.some(({ id }) => id === 'ascendant' || id === 'midheaven' || id.startsWith('house-')));
  assert.ok(!JSON.stringify(result).includes('PRIVATE REFLECTION SENTINEL'));
});

test('an unresolvable video reference returns the transparent limited response before critique', async () => {
  const result = await natalSynopsis({ version: 'fixture', birthTimeKnown: false, facts: [
    { id: 'placement-sun', kind: 'placement', body: 'Sun', sign: 'Aries', label: 'Sun in Aries' },
  ] });
  let critiques = 0;
  const limited = await synthesize({
    scope: 'individual', chart: { version: 'fixture', birthTimeKnown: false, facts: [] },
    symbolism: [], generate: async () => result.reading.themes,
    critique: async () => { critiques++; return {}; },
  });
  assert.equal(limited.status, 'limited');
  assert.ok(limited.message.includes('did not meet'));
  assert.equal(limited.reading, undefined);
  assert.equal(critiques, 0);
});
