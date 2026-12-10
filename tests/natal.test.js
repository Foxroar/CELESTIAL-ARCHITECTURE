import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculateNatalChart } from '../lib/natal-chart.js';
import { natalSynopsis } from '../lib/natal-reading.js';
import handler from '../api/natal.js';
import placesHandler from '../api/places.js';

const j2000 = { date: '2000-01-01', time: '12:00', timeZone: 'UTC' };
const compare = (actual, expected, tolerance) => assert.ok(Math.abs(actual - expected) < tolerance);
const fakeResponse = () => ({
  headers: {},
  setHeader(key, value) { this.headers[key] = value; },
  end(body) { this.body = JSON.parse(body); },
});
const post = (body) => ({ method: 'POST', headers: { 'content-type': 'application/json' }, body });

test('J2000 positions agree with Swiss Ephemeris geocentric tropical reference values', () => {
  const { facts } = calculateNatalChart(j2000);
  const [sun, moon] = facts;
  assert.equal(sun.sign, 'Capricorn');
  assert.equal(moon.sign, 'Scorpio');
  compare(sun.longitude, 280.3689, 0.025);
  compare(moon.longitude, 223.3238, 0.025);
  assert.equal(facts.filter(({ kind }) => kind === 'placement').length, 10);
  assert.ok(facts.some(({ kind }) => kind === 'aspect'));
});

test('local times resolve to the same chart as their UTC equivalents', () => {
  const local = calculateNatalChart({ ...j2000, time: '07:00', timeZone: 'America/Toronto' });
  assert.deepEqual(local.facts, calculateNatalChart(j2000).facts);
  const dst = calculateNatalChart({ date: '2024-07-21', time: '08:00', timeZone: 'America/Toronto' });
  assert.deepEqual(dst.facts, calculateNatalChart({ date: '2024-07-21', time: '12:00', timeZone: 'UTC' }).facts);
});

test('an unknown time withholds aspects, precise degrees and the cusp-crossing Moon', () => {
  const unknown = calculateNatalChart({ date: '2000-01-02', time: null, timeZone: 'UTC' });
  assert.equal(unknown.birthTimeKnown, false);
  assert.ok(unknown.facts.some(({ body }) => body === 'Sun'));
  assert.ok(!unknown.facts.some(({ body }) => body === 'Moon'));
  assert.ok(unknown.facts.every(({ kind, degree, longitude }) =>
    kind === 'placement' && degree === undefined && longitude === undefined));
});

test('invalid inputs and skipped or repeated local clock times are rejected', () => {
  for (const input of [
    { ...j2000, date: '2000-02-30' }, { ...j2000, time: '25:00' },
    { ...j2000, date: '1801-01-01' }, { ...j2000, timeZone: 'Fake/Zone' },
    { date: '2024-03-10', time: '02:30', timeZone: 'America/Toronto' },
    { date: '2024-11-03', time: '01:30', timeZone: 'America/Toronto' },
    { date: '2011-12-30', time: null, timeZone: 'Pacific/Apia' },
  ]) assert.throws(() => calculateNatalChart(input), { name: 'Error' });
});

test('a well-supported synopsis carries all dimensions and resolvable evidence', async () => {
  const result = await natalSynopsis(calculateNatalChart(j2000));
  assert.equal(result.status, 'ready');
  assert.equal(result.reading.scope, 'individual');
  const [theme] = result.reading.themes;
  assert.match(theme.revelation, /Sun in Capricorn/);
  for (const k of ['revelation', 'gift', 'shadow', 'blindSpot', 'alchemy', 'direction', 'reflection']) assert.ok(theme[k]);
  assert.ok(theme.evidenceReferences.every((id) => result.reading.sourceReferences.some((source) => source.id === id)));
  assert.equal(Object.values(result.reading.qualityReview).filter(({ pass }) => pass).length, 6);
});

test('an uncertain Sun falls back to a verified personal placement', async () => {
  const chart = calculateNatalChart({ date: '2024-03-20', time: null, timeZone: 'UTC' });
  assert.ok(!chart.facts.some(({ body }) => body === 'Sun'));
  const result = await natalSynopsis(chart);
  assert.equal(result.status, 'ready');
  assert.ok(result.reading.themes[0].evidenceReferences.some((id) => id.startsWith('placement-')));
  const outerOnly = { ...chart, facts: chart.facts.filter(({ body }) => body === 'Jupiter') };
  assert.equal((await natalSynopsis(outerOnly)).status, 'limited');
});

test('natal endpoint handles a valid request and keeps gate notes internal', async () => {
  const res = fakeResponse();
  await handler(post(j2000), res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.headers['Cache-Control'], 'no-store');
  assert.equal(res.body.result.reading.qualityReview, undefined);
  await handler(post({ ...j2000, timeZone: 'Not/AZone' }), res);
  assert.equal(res.statusCode, 400);
  await handler({ method: 'GET', headers: {} }, res);
  assert.equal(res.statusCode, 405);
});

test('place lookup sends only the search query and preserves disambiguated matches', async (t) => {
  t.mock.method(globalThis, 'fetch', async (url) => {
    assert.equal(url.host, 'geocoding-api.open-meteo.com');
    assert.equal(url.searchParams.get('name'), 'Toronto, Ontario, Canada');
    assert.equal(url.searchParams.has('date'), false);
    return Response.json({ results: [
      { name: 'Toronto', admin1: 'Ontario', country: 'Canada', timezone: 'America/Toronto' },
      { name: 'Toronto', admin1: 'Ohio', country: 'United States', timezone: 'America/New_York' },
    ] });
  });
  const res = fakeResponse();
  await placesHandler(post({ place: 'Toronto, Ontario, Canada', date: j2000.date }), res);
  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body.places.map(({ timeZone }) => timeZone), ['America/Toronto', 'America/New_York']);
});

test('postal-code matches include the confirmed code and suitable time zone', async (t) => {
  t.mock.method(globalThis, 'fetch', async (url) => {
    assert.equal(url.searchParams.get('name'), '34102');
    return Response.json({ results: [
      { name: 'Naples', admin1: 'Florida', country: 'United States', timezone: 'America/New_York',
        postcodes: ['34101', '34102'] },
    ] });
  });
  const res = fakeResponse();
  await placesHandler(post({ place: '34102' }), res);
  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body.places, [{
    label: 'Naples, Florida, United States, 34102', postalCode: '34102', timeZone: 'America/New_York',
  }]);
});

test('place lookup falls back to the city for unsupported qualifiers without guessing a match', async (t) => {
  const queries = [];
  t.mock.method(globalThis, 'fetch', async (url) => {
    queries.push(url.searchParams.get('name'));
    return Response.json(queries.length === 1 ? {} : { results: [
      { name: 'Naples', admin1: 'Florida', country: 'United States', timezone: 'America/New_York' },
      { name: 'Naples', admin1: 'Campania', country: 'Italy', timezone: 'Europe/Rome' },
    ] });
  });
  const res = fakeResponse();
  await placesHandler(post({ place: 'Naples, custom district' }), res);
  assert.deepEqual(queries, ['Naples, custom district', 'Naples']);
  assert.equal(res.body.places.length, 2);
});

test('Compass focus options use distinct chart-supported personal placements', async () => {
  const chart = calculateNatalChart(j2000);
  const result = await natalSynopsis(chart);
  assert.equal(result.status, 'ready');
  const personalThemes = result.reading.themes.filter(({ focusLabel, focusId }) =>
    focusId.startsWith('placement-') && focusLabel !== 'Planetary placement');
  assert.deepEqual(personalThemes.map(({ focusId }) => focusId),
    ['placement-sun', 'placement-moon', 'placement-mercury', 'placement-venus', 'placement-mars']);
  assert.equal(new Set(personalThemes.map(({ direction }) => direction[0])).size, 5);
  assert.ok(result.reading.themes.every(({ focusId, evidenceReferences }) =>
    (focusId.startsWith('synthesis-') || focusId.startsWith('talent-') || evidenceReferences.includes(focusId)) && evidenceReferences.every((id) =>
      result.reading.sourceReferences.some((source) => source.id === id))));
});

test('Whole Sign cusps, Ascendant, and Midheaven match independent Swiss Ephemeris references', () => {
  const cases = [
    ['2000-01-01', '12:00', 51.4779, 0, 24.2661892, 279.6110878, 0],
    ['1988-10-28', '17:00', 26.142, -81.795, 287.3813919, 212.6600306, 270],
    ['2024-04-08', '18:15', 69.6492, 18.9553, 200.0020910, 127.7872136, 180],
  ];
  for (const [date, time, latitude, longitude, ascendant, midheaven, firstCusp] of cases) {
    const chart = calculateNatalChart({ date, time, timeZone: 'UTC', coordinates: { latitude, longitude } });
    assert.equal(chart.houseSystem, 'Whole Sign');
    compare(chart.facts.find(({ id }) => id === 'ascendant').longitude, ascendant, .002);
    compare(chart.facts.find(({ id }) => id === 'midheaven').longitude, midheaven, .002);
    assert.deepEqual(chart.facts.filter(({ kind }) => kind === 'house').map(({ longitude }) => longitude),
      Array.from({ length: 12 }, (_, index) => (firstCusp + index * 30) % 360));
    assert.ok(chart.facts.filter(({ kind }) => kind === 'placement').every(({ house }) => house >= 1 && house <= 12));
  }
});

test('unknown time or missing coordinates withhold houses and angles', () => {
  for (const input of [j2000, { ...j2000, time: null, coordinates: { latitude: 51.4779, longitude: 0 } }]) {
    const chart = calculateNatalChart(input);
    assert.equal(chart.houseSystem, null);
    assert.ok(chart.facts.every(({ kind, house }) => kind !== 'house' && kind !== 'angle' && house === undefined));
  }
});

test('chart patterns cite the exact figure edges and deepen the symbolic synopsis', async () => {
  const chart = calculateNatalChart({
    ...j2000, coordinates: { latitude: 51.4779, longitude: 0 },
  });
  const figure = chart.facts.find(({ type }) => type === 't-square');
  assert.ok(figure);
  assert.equal(figure.apexId, 'placement-uranus');
  const edges = figure.aspectIds.map((id) => chart.facts.find((fact) => fact.id === id));
  assert.deepEqual(edges.map(({ type }) => type).sort(), ['opposition', 'square', 'square']);
  assert.ok(edges.every(({ orb }) => orb <= 5));
  const reading = (await natalSynopsis(chart)).reading;
  const focus = reading.themes.find(({ focusId }) => focusId === figure.id);
  assert.match(focus.revelation, /Both square Uranus/);
  assert.ok(figure.evidenceIds.every((id) => focus.evidenceReferences.includes(id)));
  const concentration = chart.facts.find(({ type }) => type === 'sign-cluster');
  assert.ok(concentration.house);
  assert.equal(chart.facts.filter(({ type, sign }) => type === 'sign-cluster' && sign === concentration.sign).length, 1);
});

test('unknown birth times never generate angle-dependent visual figures', () => {
  const chart = calculateNatalChart({ ...j2000, time: null });
  assert.ok(chart.facts.filter(({ kind }) => kind === 'pattern').every(({ type, aspectIds, house, requiresBirthTime }) =>
    type === 'sign-cluster' && !aspectIds.length && house === undefined && !requiresBirthTime));
});


test('historical standard time and summer daylight time match independent ten-planet reference positions', () => {
  // Swiss Ephemeris 2.10.03, Moshier, tropical geocentric of date (degrees).
  const references = [
    ['1988-10-30', '06:15', '1988-10-30T11:15:00.000Z',
      [217.253452, 104.999927, 199.512332, 180.598429, 359.911630, 64.056946, 268.787432, 268.292203, 277.890560, 222.297701]],
    ['2024-07-21', '08:00', '2024-07-21T12:00:00.000Z',
      [119.215048, 300.168844, 146.125521, 132.066217, 60.440878, 72.442167, 349.042723, 56.532099, 359.834602, 300.911369]],
  ];
  for (const [date, time, utc, longitudes] of references) {
    const chart = calculateNatalChart({ date, time, timeZone: 'America/New_York' });
    assert.equal(chart.calculation.momentUtc, utc);
    assert.equal(chart.calculation.zodiac, 'Tropical');
    assert.equal(chart.calculation.frame, 'Geocentric');
    const placements = chart.facts.filter(({ kind }) => kind === 'placement');
    assert.equal(placements.length, longitudes.length);
    placements.forEach(({ longitude }, i) => compare(longitude, longitudes[i], 0.01));
  }
});

test('the reading covers calculated placements, angles, houses and all major aspects in orb order', async () => {
  const chart = calculateNatalChart({ ...j2000, coordinates: { latitude: 51.4779, longitude: 0 } });
  const { reading } = await natalSynopsis(chart);
  const byFocus = new Map(reading.themes.map((theme) => [theme.focusId, theme]));
  for (const fact of chart.facts) assert.ok(byFocus.get(fact.id)?.evidenceReferences.includes(fact.id), fact.id);
  const aspects = chart.facts.filter(({ kind }) => kind === 'aspect').sort((a, b) => a.orb - b.orb);
  assert.deepEqual(reading.themes.filter(({ focusLabel }) => focusLabel === 'Major aspect').map(({ focusId }) => focusId),
    aspects.map(({ id }) => id));
  for (const { id, bodies, orb, type } of aspects) {
    const theme = byFocus.get(id);
    assert.ok(orb <= chart.calculation.aspectOrbs[type]);
    assert.ok(theme.revelation.includes(orb.toFixed(2) + '°'));
    assert.ok(bodies.every((body) => theme.evidenceReferences.includes('placement-' + body.toLowerCase())));
  }
});

test('life synthesis cites multiple placements and only uses aspects when both endpoints are cited', async () => {
  for (const time of [j2000.time, null]) {
    const chart = calculateNatalChart({ ...j2000, time, coordinates: { latitude: 51.4779, longitude: 0 } });
    const { reading } = await natalSynopsis(chart);
    const synthesis = reading.themes.filter(({ focusLabel }) => focusLabel === 'Life synthesis');
    assert.ok(synthesis.length >= 3);
    for (const { evidenceReferences, reflection, direction } of synthesis) {
      assert.ok(evidenceReferences.filter((id) => id.startsWith('placement-')).length >= 2);
      assert.ok(reflection.endsWith('?'));
      assert.ok(direction.length);
      for (const id of evidenceReferences.filter((ref) => ref.startsWith('aspect-'))) {
        const aspect = chart.facts.find((fact) => fact.id === id);
        assert.ok(aspect.bodies.every((body) => evidenceReferences.includes('placement-' + body.toLowerCase())));
      }
    }
    if (!time) {
      assert.equal(chart.calculation.momentUtc, null);
      assert.ok(!reading.themes.some(({ focusLabel }) => ['Chart angle', 'Chart house', 'Major aspect'].includes(focusLabel)));
    }
  }
});

test('tropical mean lunar nodes match independent mean-equinox references', () => {
  // Swiss Ephemeris 2.10.03, Moshier, FLG_NONUT, mean tropical ecliptic of date.
  for (const [date, reference] of [['2000-01-01', 125.04451592429585], ['1996-04-18', 196.69096584694532],
    ['2002-09-18', 72.56733463648787]]) {
    const chart = calculateNatalChart({ date, time: '12:00', timeZone: 'UTC', coordinates: { latitude: 40, longitude: -74 } });
    const axis = chart.facts.find(({ kind }) => kind === 'node-axis');
    compare(axis.north.longitude, reference, 0.001);
    compare(axis.south.longitude, (axis.north.longitude + 180) % 360, 0.000001);
    for (const point of [axis.north, axis.south]) {
      assert.equal(chart.facts.find(({ id }) => id === point.houseId).sign, point.sign);
    }
  }
});

test('talent hypotheses cite available chart evidence and lead to a trial and review', async () => {
  const chart = calculateNatalChart({ ...j2000, date: '2000-01-21', coordinates: { latitude: 40, longitude: -74 } });
  const { reading } = await natalSynopsis(chart);
  const talents = reading.themes.filter(({ focusLabel }) => focusLabel === 'Hidden talent');
  assert.equal(talents.length, 3);
  const byId = new Map(chart.facts.map((fact) => [fact.id, fact]));
  for (const talent of talents) {
    const anchor = talent.focusId.replace('talent-', 'placement-');
    assert.ok(talent.evidenceReferences.includes(anchor));
    assert.ok(talent.direction.length === 2);
    const aspect = talent.evidenceReferences.map((id) => byId.get(id)).find((fact) => fact?.kind === 'aspect');
    if (aspect) {
      assert.ok(aspect.orb <= 4);
      assert.ok(aspect.bodies.includes(byId.get(anchor).body));
    }
  }
  const growth = reading.themes.find(({ focusLabel }) => focusLabel === 'Growth direction');
  const axis = byId.get(growth.focusId);
  assert.ok(axis.northConjunctions[0].orb < 1.1);
  assert.ok(growth.evidenceReferences.includes('placement-moon'));
  assert.match(growth.revelation, /Moon is conjunct the North Node/);
});

test('an untimed talent study offers stable placements without nodes or unsupported aspects', async () => {
  const chart = calculateNatalChart({ ...j2000, time: null });
  const { reading } = await natalSynopsis(chart);
  assert.ok(!reading.themes.some(({ focusLabel }) => focusLabel === 'Growth direction'));
  const talents = reading.themes.filter(({ focusLabel }) => focusLabel === 'Hidden talent');
  assert.ok(talents.length);
  assert.ok(talents.every(({ evidenceReferences }) => evidenceReferences.every((id) =>
    !/^(?:aspect-|house-|mean-lunar-node)/.test(id))));
});

test('Phase 1 resolves and labels a verified fall-back morning', () => {
  const input = { date: '2023-11-05', time: '04:23', timeZone: 'America/New_York' };
  const chart = calculateNatalChart(input);
  assert.equal(chart.calculation.momentUtc, '2023-11-05T09:23:00.000Z');
  assert.equal(chart.calculation.timing.offset, '-05:00');
  assert.equal(chart.calculation.timing.zoneLabel, 'EST');
  assert.equal(chart.calculation.timing.extraHour, true);
  for (const [time, extraHour] of [['00:30', false], ['12:01', false]]) {
    assert.equal(calculateNatalChart({ ...input, time }).calculation.timing.extraHour, extraHour);
  }
  assert.throws(() => calculateNatalChart({ ...input, time: '01:30' }), (error) => {
    assert.deepEqual(error.occurrences.map(({ utc }) => utc), ['2023-11-05T05:30:00Z', '2023-11-05T06:30:00Z']);
    return true;
  });
  for (const [occurrence, hour] of [['earlier', '05'], ['later', '06']]) {
    const resolved = calculateNatalChart({ ...input, time: '01:30', occurrence });
    assert.equal(resolved.calculation.momentUtc, '2023-11-05T' + hour + ':30:00.000Z');
    assert.equal(resolved.calculation.timing.extraHour, false);
  }
  assert.throws(() => calculateNatalChart({ ...input, date: '2023-03-12', time: '02:30' }), /skipped/);
});

test('Phase 1 serves one deterministic card grounded in the selected chart aspect', async () => {
  const input = { ...j2000, coordinates: { latitude: 51.4779, longitude: 0 } };
  const first = fakeResponse();
  const second = fakeResponse();
  await handler(post(input), first);
  await handler(post(input), second);
  const { chart, talentCard } = first.body;
  assert.equal(chart.calculation.timing.extraHour, false);
  assert.deepEqual(talentCard, second.body.talentCard);
  const fact = chart.facts.find(({ id }) => id === talentCard.factId);
  assert.equal(talentCard.orb, fact.orb);
  assert.deepEqual(talentCard.placements.map(({ body }) => body), fact.bodies);
  for (const point of talentCard.placements) {
    const placement = chart.facts.find(({ body }) => body === point.body);
    assert.equal(point.house, placement.house);
  }
  assert.ok(talentCard.tension && talentCard.experiment);
  await handler(post({ date: '2000-01-02', time: null, timeZone: 'UTC' }), second);
  assert.equal(second.body.talentCard, null);
  assert.ok(!second.body.chart.facts.some(({ body }) => body === 'Moon'));
});
