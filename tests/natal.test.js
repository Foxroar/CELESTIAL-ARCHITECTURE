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
