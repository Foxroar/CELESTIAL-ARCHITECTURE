import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculateNatalChart } from '../lib/natal-chart.js';
import { natalSynopsis } from '../lib/natal-reading.js';
import { compareNatalCharts } from '../lib/synastry.js';
import { developTheme, developmentSymbolism } from '../lib/reading-development.js';
import { validateThemes, synthesize } from '../lib/interpretation.js';
import { developmentSections, practiceOptions, compassSections } from '../public/reading-practice.js';

const birth = { date: '2000-01-01', time: '12:00', timeZone: 'UTC', coordinates: { latitude: 51.4779, longitude: 0 } };

test('development reaches every supported natal chapter with traceable calculated context', async () => {
  const result = await natalSynopsis(calculateNatalChart(birth));
  assert.equal(result.status, 'ready');
  const { themes, sourceReferences } = result.reading;
  for (const label of ['Chart pattern', 'Life synthesis', 'Hidden talent', 'Growth direction', 'Major aspect', 'Chart house', 'Chart angle']) {
    const chapter = themes.find(({ focusLabel }) => focusLabel === label);
    assert.ok(chapter?.development?.length, label);
  }
  for (const theme of themes) {
    assert.ok(theme.development?.length, theme.title);
    for (const context of theme.development) {
      assert.ok(theme.evidenceReferences.includes(context.factId));
      assert.ok(theme.evidenceReferences.includes(context.sourceId));
      assert.equal(sourceReferences.find(({ id }) => id === context.factId).kind, 'calculated');
    }
  }
});

test('second-series gaps keep first-series provenance and never claim a new source', async () => {
  for (const sign of ['Capricorn', 'Aquarius', 'Pisces']) {
    const result = await natalSynopsis({ version: 'fixture', birthTimeKnown: false, facts: [
      { id: 'placement-sun', kind: 'placement', body: 'Sun', sign, label: 'Sun in ' + sign },
    ] });
    const context = result.reading.themes[0].development[0];
    assert.equal(context.sourceId, 'reading-source-' + sign.toLowerCase());
    assert.ok(!result.reading.sourceReferences.some(({ id }) => id === 'development-source-' + sign.toLowerCase()));
  }
});

test('known-time relationship contacts retain separate people even with the same sign', async () => {
  const result = await compareNatalCharts([birth, birth]);
  assert.equal(result.result.status, 'ready');
  const sun = result.result.reading.themes.find(({ title }) => title === 'A Sun conjunction B Sun');
  assert.equal(sun.development.length, 2);
  assert.deepEqual(sun.development.map(({ factId }) => factId), ['A-placement-sun', 'B-placement-sun']);
  assert.ok(sun.development[0].label.startsWith('A'));
  assert.ok(sun.development[1].label.startsWith('B'));
});

test('a house takes its calculated sign and never borrows Aries from its house number', () => {
  const house = { id: 'house-1', kind: 'calculated', number: 1, sign: 'Libra', label: 'House 1 in Libra' };
  const sources = [house, ...developmentSymbolism.map((source) => ({ ...source, kind: 'symbolism' }))];
  const theme = developTheme({ evidenceReferences: [house.id] }, sources);
  assert.equal(theme.development[0].sourceId, 'development-source-libra');
  assert.equal(theme.development[0].factId, house.id);
});

test('Compass states expose distinct cues and offer every practice without duplicates', async () => {
  const result = await natalSynopsis(calculateNatalChart(birth));
  const theme = result.reading.themes.find(({ focusId }) => focusId === 'placement-mars');
  const strength = developmentSections(theme, 'strength');
  const shadow = developmentSections(theme, 'shadow');
  const integration = developmentSections(theme, 'integration');
  assert.ok(strength.every(({ title }) => title.startsWith('What this may support')));
  assert.ok(shadow.every(({ title }) => title.startsWith('When to pause')));
  assert.ok(integration.some(({ title }) => title.startsWith('Uplifting insight')));
  assert.notDeepEqual(strength, shadow);
  assert.notDeepEqual(shadow, integration);
  const options = practiceOptions(theme);
  assert.ok(theme.direction.every((action) => options.includes(action)));
  assert.ok(theme.development.every(({ practice }) => options.includes(practice)));
  assert.equal(options.length, new Set(options).size);
  assert.deepEqual(developmentSections({ direction: ['example'] }, 'full'), []);
});

test('fabricated development evidence is rejected and yields a transparent limited result', async () => {
  const result = await natalSynopsis(calculateNatalChart(birth));
  const theme = structuredClone(result.reading.themes[0]);
  theme.development[0].factId = 'invented';
  assert.equal(validateThemes([theme], result.reading.sourceReferences, 'individual'), false);
  const limited = await synthesize({ chart: calculateNatalChart(birth), scope: 'individual',
    symbolism: developmentSymbolism, generate: async () => [theme],
    critique: async () => { throw new Error('Invalid evidence must not reach critique'); },
  });
  assert.equal(limited.status, 'limited');
  assert.equal(limited.reading, undefined);
});


test('Compass leads with explicit strengths, shadows, integration benefit and insight', async () => {
  const result = await natalSynopsis(calculateNatalChart(birth));
  const theme = result.reading.themes.find(({ focusId }) => focusId === 'placement-mars');
  assert.deepEqual(compassSections(theme, 'strength'), [{ title: 'Key strengths', text: theme.gift }]);
  assert.equal(compassSections(theme, 'shadow')[0].text, theme.shadow);
  const sections = compassSections(theme, 'integration');
  assert.equal(sections[0].text, theme.alchemy);
  assert.ok(sections.some(({ title, text }) => title.startsWith('Benefit of integration') && text.includes('integration may support')));
  assert.ok(sections.some(({ title, text }) => title.startsWith('Uplifting insight') && text.length > 30));
  assert.ok(!sections.some(({ text }) => theme.direction.includes(text)));
});

test('connected Compass prose distinguishes Mercury harmony from Mercury restraint', async () => {
  const { compassNarrative } = await import('../public/reading-practice.js');
  const read = (type, other) => {
    const fact = { id: 'aspect', bodies: ['Mercury', other], type };
    return compassNarrative({ focusId: fact.id }, { sourceReferences: [fact] });
  };
  const harmony = read('conjunction', 'Venus');
  const restraint = read('square', 'Saturn');
  assert.equal(harmony.length, 3);
  assert.equal(restraint.length, 3);
  assert.match(harmony.join(' '), /soften a point|warmth/);
  assert.match(restraint.join(' '), /precision, limits and responsibility/);
  assert.match(restraint.join(' '), /silence the other/);
  assert.notDeepEqual(harmony, restraint);
});

test('Compass applications follow cited planets and leave unsupported facts out', async () => {
  const { compassNarrative } = await import('../public/reading-practice.js');
  const base = { gift: 'An idea can have form.', shadow: 'A concern can grow costly.', blindSpot: 'Its cost can escape notice.', alchemy: 'A flexible response can help.' };
  const read = (other) => {
    const fact = { id: 'contact', bodies: ['Mercury', other], type: 'conjunction' };
    return compassNarrative({ ...base, focusId: fact.id, evidenceReferences: [fact.id] }, { sourceReferences: [fact] });
  };
  const venus = read('Venus').join(' ');
  const saturn = read('Saturn').join(' ');
  assert.match(venus, /value may be easy to overlook/);
  assert.match(venus, /recognizing value and helping people feel heard/);
  assert.match(saturn, /making a commitment dependable/);
  assert.doesNotMatch(venus, /making a commitment dependable/);
  const unsupported = compassNarrative({ ...base, focusId: 'missing', evidenceReferences: [] }, { sourceReferences: [] });
  assert.doesNotMatch(unsupported.join(' '), /One place to direct your energy/);
  assert.equal(unsupported.length, 3);
});
