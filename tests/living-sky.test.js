import { serializeSkyReflection } from '../public/sky-reflection-export.js';
import oneSky from '../public/one-sky-sample.js';
import { verifiedJupiterPhase, jupiterVerdict } from '../public/jupiter-phase.js';
import { verifiedTemporalPhase } from '../public/transit-phase.js';
import { conjunctionGeometry, jupiterConjunction, majorContact, saturnSunGeometry } from '../public/transit-aspects.js';
import { verifiedContacts, verifiedJupiterContact, verifiedLunarReturn, verifiedMajorContacts, verifiedNatalAnchor, verifiedOneSky, verifiedSaturnContact } from '../public/sky-lens.js';
import { readLunarReturnReflection, citeSaturnReflection, readSaturnReflection, citePairedReflection, readJupiterReflection, readPairedReflection, readPersonalReflection } from '../public/living-sky-reflection.js';
import snapshotHandler from '../api/living-sky.js';
import browserSample from '../public/sky-lens-sample.js';
import { teachingNote } from '../public/sky-lens-teaching.js';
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

async function requestSnapshot(body, method = 'POST') {
  const response = {
    headers: {},
    setHeader(name, value) { this.headers[name] = value; },
    end(value) { this.body = JSON.parse(value); },
  };
  await snapshotHandler({ method, headers: { 'content-type': 'application/json' }, body }, response);
  return response;
}

test('personal snapshot uses the requested UTC instant and confirmed chart without storing a reading', async () => {
  const instantUtc = sky.toISOString();
  const { body, statusCode, headers } = await requestSnapshot({ birth, instantUtc, privateNote: 'ignored' });
  assert.equal(statusCode, 200);
  assert.equal(headers['Cache-Control'], 'no-store');
  assert.deepEqual(body.evidence, pinnedMarsSunEvidence());
  assert.deepEqual(body.reflection.evidence, body.evidence);
  assert.equal(reflectPinnedMarsSun(body.evidence).evidence.status, 'square');
  const otherChart = await requestSnapshot({ birth: { ...birth, date: '2003-04-10' }, instantUtc });
  const otherTime = await requestSnapshot({ birth, instantUtc: '2000-06-01T12:00:00.000Z' });
  assert.equal(otherChart.body.evidence.status, 'outside-orb');
  assert.equal(otherTime.body.evidence.status, 'outside-orb');
  assert.deepEqual(otherChart.body.evidence.moving, body.evidence.moving);
  assert.deepEqual(otherTime.body.evidence.fixed, body.evidence.fixed);
});

test('snapshot rejects invalid instants and local times and withholds evidence for uncertain birth', async () => {
  for (const instantUtc of [undefined, '2000-02-30T12:00:00.000Z', '2000-01-01T12:00:00-05:00', 'not a date']) {
    assert.equal((await requestSnapshot({ birth, instantUtc })).statusCode, 400);
  }
  assert.equal((await requestSnapshot({ birth, instantUtc: sky.toISOString() }, 'GET')).statusCode, 405);
  for (const uncertain of [{ time: null, timePrecision: 'unknown' }, { timePrecision: 'approximate' }]) {
    const response = await requestSnapshot({ birth: { ...birth, ...uncertain }, instantUtc: sky.toISOString() });
    assert.deepEqual(response.body, { evidence: { status: 'uncertain-birth-time' } });
  }
  const repeated = { date: '2023-11-05', time: '01:30', timeZone: 'America/New_York' };
  const measure = birth => requestSnapshot({ birth, instantUtc: sky.toISOString() });
  assert.equal((await measure(repeated)).body.code, 'repeated-time');
  assert.equal((await measure({ ...repeated, date: '2023-03-12', time: '02:30' })).body.code, 'skipped-time');
  for (const [occurrence, utc] of [['earlier','05:30'], ['later','06:30']]) {
    const response = await measure({ ...repeated, occurrence });
    assert.equal(response.body.evidence.source.natalUtc, '2023-11-05T' + utc + ':00.000Z');
    assert.equal(response.body.evidence.source.coordinates, null);
  }
});

const personalSnapshot = async (input = birth, instantUtc = sky.toISOString()) =>
  (await requestSnapshot({ birth: input, instantUtc })).body;

test('the same measured square changes its symbolic focus with the actual natal house', async () => {
  const publicLife = await personalSnapshot();
  const home = await personalSnapshot({ ...birth, coordinates: { latitude: 0, longitude: 180 } });
  assert.deepEqual(home.evidence.moving, publicLife.evidence.moving);
  assert.equal(home.evidence.fixed.longitude, publicLife.evidence.fixed.longitude);
  assert.equal(home.evidence.orb, publicLife.evidence.orb);
  for (const [snapshot, house, example, question] of [
    [publicLife, 10, /how the fix works/, /carry on without you/],
    [home, 4, /Clearing a crowded table/, /still felt like yours/],
  ]) {
    const { evidence, reflection } = snapshot;
    assert.equal(evidence.fixed.house, house);
    assert.equal(reflection.version, 'mars-sun-square/1');
    assert.deepEqual(reflection.evidence, evidence);
    const text = readPersonalReflection(reflection, evidence);
    assert.match(text.passage, example);
    assert.match(text.question, question);
    assert.notEqual(text.passage, browserSample.symbolicInterpretation);
  }
  assert.equal(readPersonalReflection(home.reflection, publicLife.evidence), null);
  const independent = await personalSnapshot({ ...birth, date: '1997-05-18' });
  assert.equal(independent.evidence.fixed.house, 10);
  assert.notEqual(independent.evidence.fixed.longitude, publicLife.evidence.fixed.longitude);
  assert.match(readPersonalReflection(independent.reflection, independent.evidence).passage, /next repair/);
  assert.equal(readPersonalReflection(publicLife.reflection, independent.evidence), null);
  const later = await personalSnapshot(birth, '2000-01-01T13:00:00.000Z');
  assert.notEqual(later.evidence.moving.longitude, publicLife.evidence.moving.longitude);
  assert.ok(readPersonalReflection(later.reflection, later.evidence));
  assert.equal(readPersonalReflection(publicLife.reflection, later.evidence), null);
});

test('unsupported evidence, swapped roles and altered citations cannot supply a passage', async () => {
  const { evidence, reflection } = await personalSnapshot();
  for (const input of [
    { ...birth, coordinates: undefined }, { ...birth, coordinates: { latitude: 0, longitude: 90 } },
    { ...birth, time: null }, { ...birth, timePrecision: 'approximate' }, { ...birth, date: '1996-05-23' },
  ]) {
    const response = await requestSnapshot({ birth: input, instantUtc: sky.toISOString(), evidence, reflection });
    assert.equal(response.statusCode, 200);
    assert.equal(response.body.reflection, undefined);
    assert.equal(readPersonalReflection(reflection, response.body.evidence), null);
  }
  for (const altered of [
    { ...evidence, fixed: evidence.moving, moving: evidence.fixed },
    { ...evidence, orb: 0 }, { ...evidence, phase: 'applying' },
    { ...evidence, source: { ...evidence.source, coordinates: { latitude: 1, longitude: 0 } } },
    { ...evidence, fixed: { ...evidence.fixed, factId: 'placement-mars' } },
    { ...evidence, moving: { ...evidence.moving, instantUtc: '2000-01-02T12:00:00.000Z' } },
  ]) {
    assert.equal(readPersonalReflection(reflection, altered), null);
    assert.equal(readPersonalReflection({ ...reflection, evidence: altered }, evidence), null);
  }
  assert.equal(readPersonalReflection({ ...reflection, version: 'unreviewed' }, evidence), null);
  assert.equal(readPersonalReflection({ ...reflection, context: 'taurus-4' }, evidence), null);
});

const bothInstant = '2000-09-12T00:00:00.000Z';

test('one natal Sun and one frozen instant yield two independent directed square decisions', async () => {
  const chart = calculateNatalChart(birth);
  for (const [instant, marsStatus, moonStatus] of [
    [bothInstant, 'square', 'square'],
    [sky.toISOString(), 'square', 'outside-orb'],
    ['2000-01-10T04:00:00.000Z', 'outside-orb', 'square'],
    ['2000-01-02T15:00:00.000Z', 'outside-orb', 'outside-orb'],
  ]) {
    const response = await personalSnapshot(birth, instant);
    const { Mars, Moon } = verifiedContacts(response, birth, chart, instant);
    assert.equal(Mars.evidence.status, marsStatus);
    assert.equal(Moon.evidence.status, moonStatus);
    assert.deepEqual(Mars.evidence, measureMarsSun(birth, new Date(instant)));
    assert.deepEqual(Moon.evidence.fixed, Mars.evidence.fixed);
    assert.deepEqual(Moon.evidence.source, Mars.evidence.source);
    assert.equal(Moon.evidence.moving.instantUtc, instant);
    assert.equal(Boolean(Moon.reflection), moonStatus === 'square');
    assert.equal(Boolean(Mars.reflection), marsStatus === 'square');
  }
});

test('the lunar reading cites actual lunar geometry and only its reviewed natal house', async () => {
  const { moonSquareSun: moon, ...mars } = await personalSnapshot(birth, bothInstant);
  // Direct geocentric tropical ephemeris calls independent of the snapshot path; see HANDOFF.
  const e = moon.evidence;
  for (const [actual, reference] of [[e.fixed.longitude, 57.818217], [e.moving.longitude, 328.689248],
    [e.separation, 89.128969], [e.orb, 0.871031]]) assert.ok(Math.abs(actual - reference) <= 0.0000005);
  assert.equal(moon.reflection.version, 'moon-sun-square/1');
  assert.match(readPersonalReflection(moon.reflection, e).passage, /a few quiet minutes/);
  assert.equal(readPersonalReflection(moon.reflection, mars.evidence), null);
  assert.equal(readPersonalReflection(mars.reflection, e), null);
  const later = await personalSnapshot(birth, '2000-01-10T04:00:00.000Z');
  assert.equal(readPersonalReflection(moon.reflection, later.moonSquareSun.evidence), null);
  for (const coordinates of [undefined, { latitude: 0, longitude: 180 }]) {
    const input = { ...birth, coordinates };
    const snapshot = await personalSnapshot(input, bothInstant);
    assert.ok(verifiedContacts(snapshot, input, calculateNatalChart(input), bothInstant));
    assert.equal(snapshot.moonSquareSun.evidence.status, 'square');
    assert.equal(snapshot.moonSquareSun.reflection, undefined);
  }
});

test('the selector rejects incompatible, partial, cross-profile and mixed-instant contact sets', async () => {
  const chart = calculateNatalChart(birth);
  const response = await personalSnapshot(birth, bothInstant);
  const moon = response.moonSquareSun.evidence;
  const verify = data => verifiedContacts(data, birth, chart, bothInstant);
  const other = await personalSnapshot({ ...birth, coordinates: { latitude: 0, longitude: 180 } }, bothInstant);
  const later = await personalSnapshot(birth, sky.toISOString());
  for (const data of [
    { ...response, version: 'unsupported' }, { ...response, moonSquareSun: undefined },
    { ...response, moonSquareSun: other.moonSquareSun }, { ...response, moonSquareSun: later.moonSquareSun },
    { ...response, moonSquareSun: { evidence: response.evidence } },
  ]) assert.equal(verify(data), null);
  for (const changes of [
    { fixed: moon.moving, moving: moon.fixed }, { status: 'outside-orb' }, { separation: 90 }, { orb: 0 },
    { moving: { ...moon.moving, longitude: moon.moving.longitude + 1 } }, { units: 'radians' },
  ]) assert.equal(verify({ ...response, moonSquareSun: { evidence: { ...moon, ...changes } } }), null);
  for (const patch of [{ time: null }, { timePrecision: 'approximate' }]) {
    const input = { ...birth, ...patch };
    assert.equal(verifiedContacts(response, input, calculateNatalChart(input), bothInstant), null);
  }
});

test('major transit windows use the unrounded shorter arc at all centers and inclusive edges', () => {
  const measure = (a, b) => majorContact('Moon', shortestSeparation(a, b));
  for (const [aspect, target] of [['conjunction', 0], ['sextile', 60], ['square', 90], ['trine', 120], ['opposition', 180]]) {
    for (const offset of [-1, 0, 1]) {
      const result = measure(0, (360 + target + offset) % 360);
      assert.equal(result.aspect, aspect);
      assert.equal(result.targetDegrees, target);
      assert.equal(result.orb, Math.abs(offset));
    }
    for (const offset of [-1.0000001, 1.0000001]) assert.equal(measure(0, (360 + target + offset) % 360), null);
  }
  assert.equal(measure(359.75, 0.25).orb, 0.5);
  assert.equal(measure(359.75, 179.75).orb, 0);
  for (const separation of [NaN, null, Infinity, -1, 180.1]) assert.equal(majorContact('Mars', separation), null);
  assert.equal(majorContact('Sun', 90), null);
});

const conjunctionInstant = '2000-04-30T20:00:00.000Z';
test('all thirteen verified contacts have distinct general teaching, without synthesizing natal placement', async () => {
  const chart = calculateNatalChart(birth);
  const notes = new Set();
  for (const [body, aspect, instant] of [
    ['Moon', 'conjunction', '2000-01-16T23:00'],
    ['Moon', 'sextile', '2000-04-30T20:00'],
    ['Moon', 'square', '2000-01-10T04:00'],
    ['Moon', 'trine', '2000-01-07T17:00'],
    ['Moon', 'opposition', '2000-01-02T16:00'],
    ['Mars', 'conjunction', '2000-04-30T20:00'],
    ['Mars', 'sextile', '2000-02-07T22:00'],
    ['Mars', 'square', '2000-01-01T12:00'],
    ['Mars', 'trine', '2000-10-29T23:00'],
    ['Mars', 'opposition', '2001-02-08T21:00'],
    ['Jupiter', 'conjunction', '2000-06-19T16:00'],
    ['Saturn', 'conjunction', '2000-11-15T12:00'],
    ['Saturn', 'opposition', '2014-12-04T12:00'],
  ]) {
    const utc = instant + ':00.000Z';
    const response = await personalSnapshot(birth, utc);
    const contact = body === 'Jupiter' ? verifiedJupiterContact(response.jupiterSun, birth, chart, utc)
      : body === 'Saturn' ? verifiedSaturnContact(response.saturnSun, birth, chart, utc)
      : verifiedMajorContacts(response, birth, chart, utc)[body];
    assert.equal(contact?.evidence.status, aspect);
    const note = teachingNote(contact);
    assert.ok(note?.includes(body) && note.includes(aspect) && note.includes('natal Sun'));
    assert.doesNotMatch(note, /Taurus|tenth house/);
    notes.add(note);
  }
  assert.equal(notes.size, 13);
});

test('teaching lookup excludes absent and unsupported contact types', () => {
  const fixed = { body: 'Sun', layer: 'natal' };
  const moving = { body: 'Moon', layer: 'transit' };
  for (const record of [null, {}, { evidence: { status: 'uncertain-birth-time' } },
    ...[
      { status: 'outside-orb' }, { status: 'quincunx' }, { fixed: { ...fixed, body: 'Mercury' } },
      { moving: { ...moving, body: 'Venus' } },
      { moving: { ...moving, layer: 'natal' } },
      { moving: { ...moving, body: 'Saturn' }, status: 'trine' },
    ].map(changes => ({ evidence: { fixed, moving, status: 'square', ...changes } })),
  ]) assert.equal(teachingNote(record), null);
});

test('production ephemeris yields new directed major contacts while legacy keys remain square-specific', async () => {
  const chart = calculateNatalChart(birth);
  // Independent direct ephemeris calls, rounded to six decimal places. See HANDOFF.
  for (const [instant, fixtures] of [
    [conjunctionInstant, [
      ['Mars', 'conjunction', 57.910307, 0.092090, 0.092090],
      ['Moon', 'sextile', 357.270853, 60.547364, 0.547364],
    ]],
    ['2000-01-02T16:00:00.000Z', [['Moon', 'opposition', 237.263668, 179.445452, 0.554548]]],
    ['2000-01-07T17:00:00.000Z', [['Moon', 'trine', 297.061087, 120.757130, 0.757130]]],
    ['2000-01-02T15:00:00.000Z', []],
  ]) {
    const response = await personalSnapshot(birth, instant);
    assert.equal(response.evidence.status, 'outside-orb');
    assert.equal(response.moonSquareSun.evidence.status, 'outside-orb');
    const contacts = verifiedMajorContacts(response, birth, chart, instant);
    assert.equal(Object.values(contacts).filter(Boolean).length, fixtures.length);
    for (const [body, aspect, longitude, separation, orb] of fixtures) {
      const { evidence, reflection } = contacts[body];
      assert.equal(evidence.status, aspect);
      assert.equal(evidence.id, 'transit-' + body.toLowerCase() + '-' + aspect + '-natal-sun');
      for (const [actual, expected] of [[evidence.moving.longitude, longitude], [evidence.fixed.longitude, 57.818217],
        [evidence.separation, separation], [evidence.orb, orb]]) assert.ok(Math.abs(actual - expected) <= 0.0000005);
      assert.equal(evidence.phase, 'indeterminate');
      assert.equal(reflection.version, body.toLowerCase() + '-sun-' + aspect + '/1');
      assert.deepEqual(reflection.evidence, evidence);
      assert.ok(readPersonalReflection(reflection, evidence));
    }
  }
  const old = await personalSnapshot(birth, bothInstant);
  const { Mars, Moon } = verifiedMajorContacts(old, birth, chart, bothInstant);
  assert.deepEqual(Mars.evidence, old.evidence);
  assert.deepEqual(Moon, old.moonSquareSun);
  for (const record of [Mars, Moon]) assert.ok(readPersonalReflection(record.reflection, record.evidence));
});

test('major contact display rejects stale, malformed and misdirected evidence and never borrows a square reading', async () => {
  const response = await personalSnapshot(birth, conjunctionInstant);
  const chart = calculateNatalChart(birth);
  const verify = data => verifiedMajorContacts(data, birth, chart, conjunctionInstant);
  const c = response.majorContacts;
  for (const collection of [null, { ...c, version: 'future' }, { ...c, Mars: null }, { ...c, Moon: c.Mars },
    { ...c, Venus: c.Mars }, { ...c, Moon: undefined },
    ...Object.entries({ id:'natal-sun-sextile-transit-moon', aspect:'square', targetDegrees:90,
      limitDegrees:6, units:'radians', separation:60, orb:0 }).map(([key, value]) => ({ ...c, Moon:{ ...c.Moon, [key]:value } })),
  ]) assert.equal(verify({ ...response, majorContacts:collection }), null);
  const otherInstant = await personalSnapshot(birth, bothInstant);
  assert.equal(verify({ ...response, majorContacts:otherInstant.majorContacts }), null);
  assert.equal(verify({ ...response, moonSquareSun:otherInstant.moonSquareSun }), null);
  const otherBirth = { ...birth, coordinates:{ latitude:0, longitude:180 } };
  assert.equal(verifiedMajorContacts(response, otherBirth, calculateNatalChart(otherBirth), conjunctionInstant), null);
  for (const patch of [{ time:null }, { timePrecision:'approximate' }]) {
    const uncertain = { ...birth, ...patch };
    assert.equal(verifiedMajorContacts(response, uncertain, calculateNatalChart(uncertain), conjunctionInstant), null);
  }
  const mixed = verify({ ...response, reflection:otherInstant.reflection });
  assert.deepEqual(mixed.Mars.reflection, response.aspectReflections.Mars);
  assert.equal(readPersonalReflection(otherInstant.reflection, mixed.Mars.evidence), null);
});

test('each new rule derives a fresh citation for the same context across independent natal charts', async () => {
  const first = await personalSnapshot(birth, conjunctionInstant);
  const otherBirth = { ...birth, date:'1997-05-18' };
  const other = await personalSnapshot(otherBirth, conjunctionInstant);
  const square = await personalSnapshot(birth, bothInstant);
  const firstContacts = verifiedMajorContacts(first, birth, calculateNatalChart(birth), conjunctionInstant);
  const otherContacts = verifiedMajorContacts(other, otherBirth, calculateNatalChart(otherBirth), conjunctionInstant);
  const squares = verifiedMajorContacts(square, birth, calculateNatalChart(birth), bothInstant);

  for (const [body, aspect, newImage, squareImage] of [
    ['Mars', 'conjunction', /one final test/, /next repair/],
    ['Moon', 'sextile', /company might make the preparation/, /a few quiet minutes/],
  ]) {
    const reference = firstContacts[body], independent = otherContacts[body];
    assert.equal(reference.reflection.version, body.toLowerCase() + '-sun-' + aspect + '/1');
    assert.notEqual(reference.evidence.fixed.longitude, independent.evidence.fixed.longitude);
    assert.deepEqual(reference.evidence.moving, independent.evidence.moving);
    for (const contact of [reference, independent]) {
      assert.equal(contact.evidence.fixed.house, 10);
      assert.deepEqual(contact.reflection.evidence, contact.evidence);
      const reading = readPersonalReflection(contact.reflection, contact.evidence);
      assert.match(reading.passage, newImage);
      assert.match(reading.question, /\?$/);
    }
    assert.equal(readPersonalReflection(reference.reflection, independent.evidence), null);
    assert.match(readPersonalReflection(squares[body].reflection, squares[body].evidence).passage, squareImage);
    assert.equal(readPersonalReflection(reference.reflection, squares[body].evidence), null);
  }
});

test('new passages require the active directed contact, house, instant, source and full-precision citation', async () => {
  const chart = calculateNatalChart(birth);
  const response = await personalSnapshot(birth, conjunctionInstant);
  const verify = data => verifiedMajorContacts(data, birth, chart, conjunctionInstant);
  const contacts = verify(response);
  const later = await personalSnapshot(birth, '2000-04-30T21:00:00.000Z');
  for (const [body, otherBody] of [['Mars','Moon'], ['Moon','Mars']]) {
    const { evidence, reflection } = contacts[body];
    for (const wrong of [undefined, contacts[otherBody].reflection, later.aspectReflections[body],
      { ...reflection, version:'unreviewed' }, { ...reflection, context:'taurus-4' },
      { ...reflection, evidence:{ ...evidence, orb:Number(evidence.orb.toFixed(6)) } },
      { ...reflection, evidence:{ ...evidence, source:{ ...evidence.source, ephemeris:'unknown' } } },
    ]) {
      const record = verify({ ...response, aspectReflections:{ [body]:wrong } })[body];
      assert.deepEqual(record.evidence, evidence);
      assert.equal(readPersonalReflection(record.reflection, record.evidence), null);
    }
    for (const changes of [{ fixed:{ ...evidence.fixed, sign:'Aries' } }, { fixed:{ ...evidence.fixed, house:4 } },
      { fixed:{ ...evidence.fixed, house:null } }, { fixed:evidence.moving, moving:evidence.fixed },
      { status:'opposition' }, { id:contacts[otherBody].evidence.id }, { phase:'applying' }]) {
      const altered = { ...evidence, ...changes };
      assert.equal(readPersonalReflection({ ...reflection, evidence:altered }, altered), null);
    }
    const legacy = verify({ ...response, aspectReflections:undefined })[body];
    assert.equal(readPersonalReflection(legacy.reflection, legacy.evidence), null);
  }
  for (const coordinates of [undefined, { latitude:0, longitude:180 }]) {
    const input = { ...birth, coordinates };
    const unsupported = await personalSnapshot(input, conjunctionInstant);
    assert.deepEqual(unsupported.aspectReflections, {});
    const measured = verifiedMajorContacts(unsupported, input, calculateNatalChart(input), conjunctionInstant);
    assert.equal(measured.Mars.evidence.status, 'conjunction');
    assert.equal(measured.Moon.evidence.status, 'sextile');
  }
  for (const patch of [{ time:null }, { timePrecision:'approximate' }]) {
    assert.deepEqual(await personalSnapshot({ ...birth, ...patch }, conjunctionInstant), { evidence:{ status:'uncertain-birth-time' } });
  }
});

test('temporal evidence follows the selected contact and fixed natal Sun at real sampled instants', async () => {
  // Independent Astronomy Engine calls: Ecliptic(GeoVector(Mars, time, true))
  // and EclipticGeoMoon(time). Each longitude below is rounded to eight decimals.
  for (const [instant, date, cases] of [
    [conjunctionInstant, birth.date, [
      ['Mars','separating',[57.90541440,57.91030696,57.91519949]],
      ['Moon','applying',[357.17850748,357.27085274,357.36321912]]]],
    [bothInstant, birth.date, [
      ['Mars','applying',[146.82855545,146.83294768,146.83733990]],
      ['Moon','separating',[328.60425060,328.68924753,328.77425466]]]],
    ['2003-07-29T07:40:00.000Z','1996-02-29',[
      ['Mars','indeterminate',[340.13408092,340.13408111,340.13408065]]]],
  ]) {
    const input = { ...birth, date };
    const response = await personalSnapshot(input, instant);
    const contacts = verifiedMajorContacts(response, input, calculateNatalChart(input), instant);
    for (const [body, verdict, expected] of cases) {
      const evidence = contacts[body].evidence;
      const phase = verifiedTemporalPhase(response.temporalPhases[body], evidence);
      assert.equal(phase.verdict, verdict);
      for (const [i,sample] of phase.samples.entries()) {
        assert.ok(Math.abs(sample.longitude - expected[i]) <= 0.000000005);
        const separation = 180 - Math.abs(180 - Math.abs(expected[i] - evidence.fixed.longitude));
        assert.ok(Math.abs(sample.separation - separation) <= 0.000000005);
        assert.ok(Math.abs(sample.orb - Math.abs(separation - evidence.targetDegrees)) <= 0.000000005);
        assert.equal(Date.parse(sample.instantUtc), Date.parse(instant) + (i - 1) * 600000);
      }
      assert.equal(evidence.phase, 'indeterminate');
    }
  }
});

test('missing, stale, mixed or corrupted phase sidecars cannot supply a displayed verdict', async () => {
  const response = await personalSnapshot(birth, conjunctionInstant);
  const chart = calculateNatalChart(birth);
  const evidence = verifiedMajorContacts(response, birth, chart, conjunctionInstant).Mars.evidence;
  const good = response.temporalPhases.Mars;
  const later = await personalSnapshot(birth, '2000-04-30T20:01:00.000Z');
  for (const change of [
    x => { x.version = 'future'; }, x => { x.contactId = response.temporalPhases.Moon.contactId; },
    x => { x.source.natalUtc = '1997-05-18T12:00:00.000Z'; }, x => { x.fixed.house = 4; },
    x => { x.samples[0] = later.temporalPhases.Mars.samples[0]; },
    x => { x.samples[2].orb += 0.01; }, x => { x.samples[0].longitude = NaN; },
    x => { x.samples[1].longitude += 0.1; }, x => { x.verdict = 'applying'; },
  ]) {
    const invalid = structuredClone(good);
    change(invalid);
    assert.equal(verifiedTemporalPhase(invalid, evidence), null);
  }
  assert.equal(verifiedTemporalPhase(undefined, evidence), null);
  assert.deepEqual((await personalSnapshot(birth, '2000-01-02T15:00:00.000Z')).temporalPhases, {});
  for (const patch of [{time:null},{timePrecision:'approximate'}]) {
    const result = await requestSnapshot({ birth:{...birth,...patch}, instantUtc:conjunctionInstant });
    assert.equal(result.body.temporalPhases, undefined);
  }
});

test('paired reading cites both reviewed contacts anew for each qualifying profile', async () => {
  for (const [date, orbs] of [[birth.date, ['0.092090','0.547364']], ['1997-05-18',['0.327736','0.311718']]]) {
    const input = { ...birth, date };
    const response = await personalSnapshot(input, conjunctionInstant);
    const contacts = verifiedMajorContacts(response, input, calculateNatalChart(input), conjunctionInstant);
    const citation = response.pairedReflection;
    assert.equal(citation.version, 'two-currents/1');
    for (const [i, body] of ['Mars','Moon'].entries()) {
      assert.deepEqual(citation[body], contacts[body].reflection);
      assert.equal(citation[body].evidence.source.natalUtc.slice(0,10), date);
      assert.equal(citation[body].evidence.orb.toFixed(6), orbs[i]);
    }
    assert.match(readPairedReflection(citation, contacts).question, /company/);
  }
});

test('paired prose requires both current verified citations and never blocks individual readings', async () => {
  const chart = calculateNatalChart(birth);
  const first = await personalSnapshot(birth, conjunctionInstant);
  const other = await personalSnapshot({ ...birth, date: '1997-05-18' }, conjunctionInstant);
  const later = await personalSnapshot(birth, '2000-04-30T20:10:00.000Z');
  const verify = response => verifiedMajorContacts(response, birth, chart, conjunctionInstant);
  const citation = first.pairedReflection;
  const contacts = verify(first);
  for (const candidate of [undefined, other.pairedReflection, later.pairedReflection,
    { ...citation, version: 'future' }, { ...citation, Mars: citation.Moon, Moon: citation.Mars },
    { ...citation, Moon: other.pairedReflection.Moon },
    { ...citation, Moon: { ...citation.Moon, evidence: { ...citation.Moon.evidence, orb: 0 } } },
  ]) assert.equal(readPairedReflection(candidate, contacts), null);
  for (const Moon of [undefined, other.aspectReflections.Moon, first.aspectReflections.Mars]) {
    const mixed = verify({ ...first, aspectReflections: { ...first.aspectReflections, Moon } });
    assert.equal(readPairedReflection(citation, mixed), null);
    assert.ok(readPersonalReflection(mixed.Mars.reflection, mixed.Mars.evidence));
  }
  for (const instant of ['2000-01-07T17:00:00.000Z', '2000-01-02T16:00:00.000Z',
    '2000-01-02T15:00:00.000Z', '2000-09-14T07:00:00.000Z']) {
    const unsupported = await personalSnapshot(birth, instant);
    assert.equal(unsupported.pairedReflection, undefined);
    assert.equal(readPairedReflection(citation, verifiedMajorContacts(unsupported, birth, chart, instant)), null);
  }
  for (const patch of [{ time: null }, { timePrecision: 'approximate' }, { coordinates: undefined },
    { coordinates: { latitude: 0, longitude: 180 } }]) {
    assert.equal((await personalSnapshot({ ...birth, ...patch }, conjunctionInstant)).pairedReflection, undefined);
  }
});

test('dual-square synthesis uses the original square citations and the current profile only', async () => {
  const chart = calculateNatalChart(birth);
  const response = await personalSnapshot(birth, bothInstant);
  const citation = response.pairedReflection;
  const contacts = verifiedMajorContacts(response, birth, chart, bothInstant);
  assert.equal(citation.version, 'two-currents-dual-square/1');
  assert.deepEqual(citation.Mars, response.reflection);
  assert.deepEqual(citation.Moon, response.moonSquareSun.reflection);
  assert.deepEqual(response.aspectReflections, {});
  assert.deepEqual(response.evidence, measureMarsSun(birth, new Date(bothInstant)));
  assert.match(readPairedReflection(citation, contacts).passage, /agree on who will take the next repair/);
  assert.equal(verifiedTemporalPhase(response.temporalPhases.Mars, contacts.Mars.evidence).verdict, 'applying');
  assert.equal(verifiedTemporalPhase(response.temporalPhases.Moon, contacts.Moon.evidence).verdict, 'separating');

  const input = { ...birth, time: '12:10' };
  const other = await personalSnapshot(input, bothInstant);
  const otherContacts = verifiedMajorContacts(other, input, calculateNatalChart(input), bothInstant);
  assert.equal(other.pairedReflection.Mars.evidence.orb.toFixed(6), '0.991958');
  assert.equal(other.pairedReflection.Moon.evidence.orb.toFixed(6), '0.864342');
  assert.deepEqual(readPairedReflection(other.pairedReflection, otherContacts), readPairedReflection(citation, contacts));
  assert.equal(readPairedReflection(citation, otherContacts), null);
  assert.equal(citePairedReflection({ ...citation, Moon: other.pairedReflection.Moon }), null);

  const next = await personalSnapshot(birth, '2000-09-12T00:05:00.000Z');
  assert.ok(next.pairedReflection);
  assert.equal(citePairedReflection({ ...citation, Moon: next.pairedReflection.Moon }), null);
  const original = await personalSnapshot(birth, conjunctionInstant);
  assert.equal(JSON.stringify(original.pairedReflection), JSON.stringify({
    version: 'two-currents/1', Mars: original.aspectReflections.Mars, Moon: original.aspectReflections.Moon,
  }));
  for (const candidate of [original.pairedReflection, { ...citation, version: 'two-currents/1' },
    { ...citation, Mars: citation.Moon, Moon: citation.Mars }, { ...citation, Moon: undefined }]) {
    assert.equal(readPairedReflection(candidate, contacts), null);
  }
  for (const patch of [{ date: '1996-05-23' }, { coordinates: { latitude:0, longitude:180 } }]) {
    assert.equal((await personalSnapshot({ ...birth, ...patch }, bothInstant)).pairedReflection, undefined);
  }
});

test('Moon trine and opposition cite each current chart independently and remain individual readings', async () => {
  const secondBirth = { ...birth, time: '12:10' };
  const chart = calculateNatalChart(birth);
  const secondChart = calculateNatalChart(secondBirth);
  const fixtures = [
    ['trine', '2000-01-07T17:00:00.000Z', 0.7638191012980542, /setting them out feels almost restful/, /easy rhythm/],
    ['opposition', '2000-01-02T16:00:00.000Z', 0.5612376593849149, /how you’re doing/, /others have counted on you/],
  ];
  for (const [aspect, instant, secondOrb, image, question] of fixtures) {
    const response = await personalSnapshot(birth, instant);
    const { Moon: first } = verifiedMajorContacts(response, birth, chart, instant);
    const secondResponse = await personalSnapshot(secondBirth, instant);
    const { Moon: second } = verifiedMajorContacts(secondResponse, secondBirth, secondChart, instant);

    // Direct Astronomy Engine geocentric Sun and Moon calls for the independent birth.
    assert.ok(Math.abs(second.evidence.fixed.longitude - 57.82490587195077) < 1e-10);
    assert.ok(Math.abs(second.evidence.orb - secondOrb) < 1e-10);
    assert.equal(second.evidence.source.natalUtc, '1996-05-18T12:10:00.000Z');
    assert.notDeepEqual(first.reflection, second.reflection);
    for (const record of [first, second]) {
      assert.equal(record.evidence.fixed.house, 10);
      assert.equal(record.evidence.moving.instantUtc, instant);
      assert.equal(record.reflection.version, 'moon-sun-' + aspect + '/1');
      const reading = readPersonalReflection(record.reflection, record.evidence);
      assert.match(reading.passage, image);
      assert.match(reading.question, question);
    }
    assert.equal(response.pairedReflection, undefined);
    assert.equal(secondResponse.pairedReflection, undefined);
    assert.equal(verifiedMajorContacts(secondResponse, birth, chart, instant), null);
    assert.equal(readPersonalReflection(second.reflection, first.evidence), null);

    const { reflection, evidence } = first;
    for (const altered of [
      { ...evidence, moving: { ...evidence.moving, instantUtc: conjunctionInstant } },
      { ...evidence, moving: { ...evidence.moving, body: 'Mars' } },
      { ...evidence, fixed: evidence.moving, moving: evidence.fixed },
      { ...evidence, fixed: { ...evidence.fixed, sign: 'Aries' } },
      { ...evidence, fixed: { ...evidence.fixed, house: 4 } },
      { ...evidence, orb: 0 },
    ]) {
      assert.equal(readPersonalReflection({ ...reflection, evidence: altered }, evidence), null);
    }
    assert.equal(readPersonalReflection(undefined, evidence), null);
    assert.equal(readPersonalReflection({ ...reflection, version: 'future' }, evidence), null);
    for (const patch of [{ time: null }, { timePrecision: 'approximate' },
      { coordinates: undefined }, { coordinates: { latitude: 0, longitude: 180 } }]) {
      const unsupported = await personalSnapshot({ ...birth, ...patch }, instant);
      assert.equal(unsupported.aspectReflections?.Moon, undefined);
    }
  }
});

test('Jupiter conjunction is measured separately against the same fixed Sun', async () => {
  const instant = '2000-06-19T16:00:00.000Z';
  const response = await personalSnapshot(birth, instant);
  const { version, evidence } = response.jupiterSun;
  assert.equal(version, 'jupiter-sun-conjunction/1');
  assert.deepEqual(evidence.fixed, response.evidence.fixed);
  assert.deepEqual(evidence.source, response.evidence.source);
  assert.deepEqual([evidence.moving.body, evidence.moving.layer, evidence.moving.instantUtc], ['Jupiter', 'transit', instant]);
  // Direct Astronomy Engine Ecliptic(GeoVector(body, date, true)) references.
  assert.ok(Math.abs(evidence.fixed.longitude - 57.81821658836558) < 1e-12);
  assert.ok(Math.abs(evidence.moving.longitude - 57.71746746829021) < 1e-12);
  assert.ok(Math.abs(evidence.orb - 0.10074912007537051) < 1e-12);
  assert.equal(evidence.separation, evidence.orb);
  assert.deepEqual(response.jupiterReflection, { version: 'jupiter-sun-conjunction-taurus-10/1', evidence });
  assert.match(readJupiterReflection(response.jupiterReflection, evidence).passage, /visit once/);
  assert.deepEqual(Object.keys(response.majorContacts), ['version', 'Mars', 'Moon']);
  assert.equal(response.temporalPhases.Jupiter, undefined);
  assert.equal(response.aspectReflections.Jupiter, undefined);
  assert.equal(response.pairedReflection, undefined);
  assert.equal((await personalSnapshot()).jupiterSun, null);
});

test('the Jupiter pilot uses an inclusive one-degree conjunction window across the zodiac seam', () => {
  for (const [moving, fixed, orb] of [[22, 22, 0], [0.5, 359.5, 1], [359.5, 0.5, 1], [359.75, 0.25, 0.5]]) {
    assert.deepEqual(jupiterConjunction(moving, fixed), {
      status: 'conjunction', targetDegrees: 0, limitDegrees: 1, units: 'degrees', separation: orb, orb,
    });
  }
  for (const moving of [0.500001, 59.5, NaN, -0.5, 360]) assert.equal(jupiterConjunction(moving, 359.5), null);
});

test('Jupiter evidence is bound to the active exact chart, UTC instant and measured conjunction', async () => {
  const instant = '2000-06-19T16:00:00.000Z';
  const chart = calculateNatalChart(birth);
  const { jupiterSun } = await personalSnapshot(birth, instant);
  const verify = record => verifiedJupiterContact(record, birth, chart, instant);
  assert.deepEqual(verify(jupiterSun), { evidence: jupiterSun.evidence });
  for (const change of [
    r => { r.version = 'future'; },
    r => { r.evidence.orb = 0; },
    r => { r.evidence.targetDegrees = 60; },
    r => { r.evidence.moving.longitude = 360; },
    r => { r.evidence.phase = 'applying'; },
    r => { r.evidence.moving.body = 'Mars'; },
    r => { r.evidence.source.coordinates.longitude = 180; },
    r => { [r.evidence.fixed, r.evidence.moving] = [r.evidence.moving, r.evidence.fixed]; },
  ]) {
    const invalid = structuredClone(jupiterSun);
    change(invalid);
    assert.equal(verify(invalid), null);
  }
  assert.equal(verify(undefined), null);
  assert.equal(verify(null), null);
  const mixedTime = await personalSnapshot(birth, '2000-06-19T12:00:00.000Z');
  assert.ok(mixedTime.jupiterSun);
  assert.equal(verify(mixedTime.jupiterSun), null);
  for (const patch of [{ time: '12:10' }, { time: null }, { timePrecision: 'approximate' }]) {
    const input = { ...birth, ...patch };
    assert.equal(verifiedJupiterContact(jupiterSun, input, calculateNatalChart(input), instant), null);
    const snapshot = await personalSnapshot(input, instant);
    if (patch.time === '12:10') {
      assert.ok(snapshot.jupiterSun);
      assert.equal(verify(snapshot.jupiterSun), null);
    } else {
      assert.equal(snapshot.jupiterSun, undefined);
    }
  }
});

test('each qualifying Jupiter chart has its own citation and other contexts retain geometry only', async () => {
  const instant = '2000-06-19T16:00:00.000Z';
  const first = await personalSnapshot(birth, instant);
  const secondBirth = { ...birth, date:'1997-05-18' };
  const second = await personalSnapshot(secondBirth, instant);
  const { evidence } = verifiedJupiterContact(second.jupiterSun, secondBirth, calculateNatalChart(secondBirth), instant);
  // Independent Astronomy Engine geocentric Sun and Jupiter calls, in degrees.
  assert.ok(Math.abs(evidence.fixed.longitude - 57.5825710644819) < 1e-12);
  assert.ok(Math.abs(evidence.orb - 0.13489640380831247) < 1e-12);
  assert.deepEqual(second.jupiterReflection.evidence, evidence);
  assert.match(readJupiterReflection(second.jupiterReflection, evidence).question, /see firsthand/);
  const later = await personalSnapshot(birth, '2000-06-19T12:00:00.000Z');
  for (const candidate of [undefined, first.jupiterReflection, later.jupiterReflection,
    { ...second.jupiterReflection, version: 'wrong' }]) {
    assert.equal(readJupiterReflection(candidate, evidence), null);
  }
  for (const altered of [
    { ...evidence, orb: Number(evidence.orb.toFixed(6)) },
    { ...evidence, moving: { ...evidence.moving, body:'Moon' } },
    { ...evidence, source: { ...evidence.source, natalUtc:first.jupiterSun.evidence.source.natalUtc } },
    { ...evidence, fixed: { ...evidence.fixed, house:4 } },
    { ...evidence, fixed: { ...evidence.fixed, sign:'Gemini' } },
    { ...evidence, fixed:evidence.moving, moving:evidence.fixed },
  ]) assert.equal(readJupiterReflection({ ...second.jupiterReflection, evidence:altered }, evidence), null);

  const elsewhere = { ...birth, coordinates: { latitude:0, longitude:180 } };
  for (const input of [elsewhere, { ...birth, coordinates:undefined }]) {
    const result = await personalSnapshot(input, instant);
    const contact = verifiedJupiterContact(result.jupiterSun, input, calculateNatalChart(input), instant);
    assert.ok(contact);
    assert.equal(result.jupiterReflection, undefined);
    assert.equal(readJupiterReflection({ ...second.jupiterReflection, evidence:contact.evidence }, contact.evidence), null);
  }
  for (const input of [{ ...birth, time:null }, { ...birth, timePrecision:'approximate' }]) {
    assert.equal((await personalSnapshot(input, instant)).jupiterReflection, undefined);
  }
  assert.equal((await personalSnapshot()).jupiterReflection, undefined);
});

test('Jupiter phase reproduces independent six-hour direct ephemeris samples', async () => {
  for (const [date, instant, expected, verdict] of [
    [birth.date, '2000-06-19T16:00:00.000Z', [57.66262401714671,57.71746746829021,57.77225714585631], 'applying'],
    [birth.date, '2000-06-21T16:00:00.000Z', [58.0998474714115,58.15425164750976,58.20859954516402], 'separating'],
    ['1996-05-30', '2000-11-01T12:00:00.000Z', [69.4952513432035,69.46978185394224,69.4441607285581], 'applying'],
  ]) {
    const input = { ...birth, date };
    const response = await personalSnapshot(input, instant);
    const contact = verifiedJupiterContact(response.jupiterSun, input, calculateNatalChart(input), instant);
    const phase = verifiedJupiterPhase(response.jupiterPhase, contact.evidence);
    assert.equal(phase.verdict, verdict);
    phase.samples.forEach((sample,i) => assert.ok(Math.abs(sample.longitude - expected[i]) < 1e-12));
  }
});

test('Jupiter residuals handle wrap, crossings, near-exact, tiny steps and reversals', () => {
  for (const [longitudes, sun, expected] of [
    [[359.98,0.02,0.06],0.2,'applying'], [[0.06,0.02,359.98],0.2,'separating'],
    [[359.94,359.98,0.02],0,'indeterminate'], [[1.04,1,0.96],1,'indeterminate'],
    [[1.08,1.04,1.0002],1,'indeterminate'], [[1.4,1.3999,1.39],1,'indeterminate'],
    [[1.4,1.39,1.41],1,'indeterminate'], [[1.4,1.2,1.16],1,'indeterminate'],
  ]) assert.equal(jupiterVerdict(longitudes,sun), expected);
});

test('Jupiter direction requires current matching geometry and three consistent samples', async () => {
  const instant = '2000-06-19T16:00:00.000Z';
  const response = await personalSnapshot(birth, instant);
  const { evidence } = verifiedJupiterContact(response.jupiterSun, birth, calculateNatalChart(birth), instant);
  const phase = response.jupiterPhase;
  for (const change of [
    r => { r.version = 'other'; }, r => { r.evidence.moving.body = 'Moon'; },
    r => { r.evidence.fixed.longitude += 0.01; }, r => { r.evidence.source.timeZone = 'other'; },
    r => { r.evidence.moving.instantUtc = bothInstant; }, r => { r.samples[0].instantUtc = instant; },
    r => { r.samples[1].longitude += 0.01; }, r => { r.samples[2].longitude = Infinity; },
    r => { r.samples[0].separation = 0; }, r => { r.samples[2].orb = 0; },
    r => { r.verdict = 'separating'; }, r => { r.samples.pop(); },
  ]) {
    const invalid = structuredClone(phase);
    change(invalid);
    assert.equal(verifiedJupiterPhase(invalid,evidence),null);
  }
  for (const [input, time] of [[{ ...birth,date:'1997-05-18' },instant],[birth,'2000-06-19T12:00:00.000Z']]) {
    const other = await personalSnapshot(input,time);
    assert.equal(verifiedJupiterPhase(other.jupiterPhase,evidence),null);
    assert.equal(verifiedJupiterPhase({ ...phase,samples:other.jupiterPhase.samples },evidence),null);
  }
  assert.equal(verifiedJupiterPhase(undefined,evidence),null);
  for (const input of [birth,{ ...birth,time:null },{ ...birth,timePrecision:'approximate' }]) {
    const result = await personalSnapshot(input,input===birth ? bothInstant : instant);
    assert.equal(result.jupiterPhase,undefined);
  }
});

test('Saturn admits only conjunction and opposition within the inclusive unrounded window', () => {
  for (const [moving, fixed, status, orb] of [
    [0, 0, 'conjunction', 0], [359, 0, 'conjunction', 1], [1, 0, 'conjunction', 1],
    [180, 0, 'opposition', 0], [179, 0, 'opposition', 1], [181, 0, 'opposition', 1],
    [179.5, 359.5, 'opposition', 0],
  ]) {
    const geometry = saturnSunGeometry(moving, fixed);
    assert.equal(geometry.status, status);
    assert.equal(geometry.orb, orb);
  }
  for (const longitude of [1.0000001, 358.9999999, 178.9999999, 181.0000001, 60, 90, 120, 360, -1, NaN]) {
    assert.equal(saturnSunGeometry(longitude, 0), null);
  }
});

const saturnFixtures = [
  ['2000-11-15T12:00:00.000Z', 'conjunction', 57.82150392377984, 0.0032873354142566313, 0.0032873354142566313],
  ['2014-12-04T12:00:00.000Z', 'opposition', 237.8381971230806, 179.98001946528498, 0.019980534715017484],
];

test('both Saturn contacts reproduce direct ephemeris fixtures and stay separate from legacy contracts', async () => {
  for (const [instant, status, longitude, separation, orb] of saturnFixtures) {
    const response = await personalSnapshot(birth, instant);
    const { evidence } = verifiedSaturnContact(response.saturnSun, birth, calculateNatalChart(birth), instant);
    assert.equal(evidence.status, status);
    assert.equal(evidence.targetDegrees, status === 'conjunction' ? 0 : 180);
    assert.equal(evidence.moving.layer, 'transit');
    assert.equal(evidence.fixed.layer, 'natal');
    for (const [actual, reference] of [[evidence.moving.longitude, longitude], [evidence.fixed.longitude, 57.81821658836558],
      [evidence.separation, separation], [evidence.orb, orb]]) assert.ok(Math.abs(actual - reference) < 1e-12);
    assert.deepEqual(Object.keys(response.majorContacts), ['version', 'Mars', 'Moon']);
    for (const key of ['temporalPhases', 'aspectReflections']) assert.equal(response[key].Saturn, undefined);
    assert.deepEqual(response.saturnReflection.evidence, evidence);
    assert.equal(response.saturnPhase, undefined);
  }
  assert.equal((await personalSnapshot()).saturnSun, null);
});

test('Saturn declines mismatched versions, geometry, identities, profiles and instants', async () => {
  const [instant] = saturnFixtures[0];
  const chart = calculateNatalChart(birth);
  const { saturnSun } = await personalSnapshot(birth, instant);
  const verify = record => verifiedSaturnContact(record, birth, chart, instant);
  for (const change of [
    r => { r.version = 'other'; }, r => { delete r.evidence; },
    r => { r.evidence.moving.body = 'Jupiter'; }, r => { r.evidence.moving.layer = 'natal'; },
    r => { r.evidence.fixed.factId = 'placement-moon'; }, r => { r.evidence.fixed.longitude += 1; },
    r => { r.evidence.source.coordinates.latitude = 1; }, r => { r.evidence.source.frame = 'other'; },
    r => { r.evidence.source.natalUtc = bothInstant; }, r => { r.evidence.moving.instantUtc = bothInstant; },
    r => { r.evidence.targetDegrees = 180; }, r => { r.evidence.limitDegrees = 2; },
    r => { r.evidence.units = 'radians'; }, r => { r.evidence.orb = 0; },
    r => { r.evidence.status = 'opposition'; }, r => { r.evidence.separation = 0; },
    r => { r.evidence.phase = 'applying'; },
  ]) {
    const invalid = structuredClone(saturnSun);
    change(invalid);
    assert.equal(verify(invalid), null);
  }
  assert.equal(verify(undefined), null);
  assert.equal(verify((await personalSnapshot(birth, saturnFixtures[1][0])).saturnSun), null);
  const other = { ...birth, coordinates: { latitude: 0, longitude: 180 } };
  assert.equal(verify((await personalSnapshot(other, instant)).saturnSun), null);
  for (const patch of [{ time: null }, { timePrecision: 'approximate' }]) {
    const input = { ...birth, ...patch };
    assert.equal((await personalSnapshot(input, instant)).saturnSun, undefined);
    assert.equal(verifiedSaturnContact(saturnSun, input, calculateNatalChart(input), instant), null);
  }
});

test('Saturn readings distinguish the two actual contacts and cite each qualifying natal chart independently', async () => {
  const independentBirth = { ...birth, date:'1997-05-18' };
  for (const [instant, aspect] of saturnFixtures) {
    const response = await personalSnapshot(birth, instant);
    const second = await personalSnapshot(independentBirth, instant);
    const conjunction = aspect === 'conjunction';
    for (const [input, record] of [[birth,response], [independentBirth,second]]) {
      const { evidence } = verifiedSaturnContact(record.saturnSun, input, calculateNatalChart(input), instant);
      assert.equal(evidence.fixed.sign, 'Taurus');
      assert.equal(evidence.fixed.house, 10);
      assert.equal(record.saturnReflection.version, 'saturn-sun-' + aspect + '-taurus-10/1');
      assert.deepEqual(record.saturnReflection.evidence, evidence);
      const reading = readSaturnReflection(record.saturnReflection, evidence);
      assert.match(reading.passage, conjunction ? /shape each handle/ : /chair its meetings/);
      assert.match(reading.question, conjunction ? /one promise/ : /larger role/);
    }
    const expectedOrb = conjunction ? 0.2389328592979325 : 0.25562605859869336;
    assert.ok(Math.abs(second.saturnSun.evidence.orb - expectedOrb) < 1e-12);
    assert.equal(readSaturnReflection(response.saturnReflection, second.saturnSun.evidence), null);
  }
});

test('Saturn citations fail closed for unsupported natal settings, swapped contacts and mixed records', async () => {
  const [instant] = saturnFixtures[0];
  const response = await personalSnapshot(birth, instant);
  const { evidence } = response.saturnSun;
  const otherAspect = await personalSnapshot(birth, saturnFixtures[1][0]);
  for (const citation of [undefined, otherAspect.saturnReflection, { ...response.saturnReflection, version:'unreviewed' }]) {
    assert.equal(readSaturnReflection(citation, evidence), null);
  }
  for (const changes of [
    { fixed:{ ...evidence.fixed, sign:'Aries' } }, { fixed:{ ...evidence.fixed, house:4 } },
    { fixed:evidence.moving, moving:evidence.fixed }, { moving:{ ...evidence.moving, body:'Mars' } },
    { source:{ ...evidence.source, houseSystem:'other' } }, { status:'opposition' }, { orb:0 },
  ]) assert.equal(citeSaturnReflection({ ...evidence, ...changes }), null);
  for (const changes of [{ source:{ ...evidence.source, natalUtc:instant } },
    { moving:{ ...evidence.moving, instantUtc:bothInstant } }]) {
    const stale = { ...response.saturnReflection, evidence:{ ...evidence, ...changes } };
    assert.equal(readSaturnReflection(stale, evidence), null);
  }
  for (const coordinates of [undefined, { latitude:0, longitude:180 }]) {
    const input = { ...birth, coordinates };
    const record = await personalSnapshot(input, instant);
    assert.ok(verifiedSaturnContact(record.saturnSun, input, calculateNatalChart(input), instant));
    assert.equal(record.saturnReflection, undefined);
  }
  for (const patch of [{ time:null }, { timePrecision:'approximate' }]) {
    assert.equal((await personalSnapshot({ ...birth, ...patch }, instant)).saturnReflection, undefined);
  }
  assert.equal((await personalSnapshot()).saturnReflection, undefined);
});

const lunarBirth = { ...birth, date:'1996-01-27' };
const lunarInstant = '2000-01-15T13:00:00.000Z';

test('one real snapshot verifies both Moon targets against direct ephemeris references', async () => {
  const chart = calculateNatalChart(lunarBirth);
  const response = await personalSnapshot(lunarBirth, lunarInstant);
  const sun = verifiedMajorContacts(response, lunarBirth, chart, lunarInstant).Moon.evidence;
  const moon = verifiedLunarReturn(response.lunarReturn, lunarBirth, chart, lunarInstant, sun.moving.longitude).evidence;
  assert.equal(response.lunarReturn.version, 'moon-conjunction-natal-moon/1');
  assert.deepEqual(sun.moving, moon.moving);
  assert.deepEqual(sun.source, moon.source);
  assert.deepEqual(moon.fixed, {
    body:'Moon', layer:'natal', factId:'placement-moon',
    longitude:chart.facts.find(fact => fact.id === 'placement-moon').longitude, sign:'Taurus', house:1,
  });
  assert.deepEqual([sun.fixed.body, sun.status, moon.status, moon.targetDegrees, moon.limitDegrees, moon.units],
    ['Sun', 'square', 'conjunction', 0, 1, 'degrees']);
  // Direct Astronomy Engine geometric longitude calls and an independent folded arc.
  for (const [actual, reference] of [[sun.fixed.longitude, 306.83066176060396],
    [moon.fixed.longitude, 37.20016370673321], [moon.moving.longitude, 37.15437703826099],
    [sun.orb, 0.3237152776570156], [moon.separation, 0.04578666847220347], [moon.orb, 0.04578666847220347]]) {
    assert.ok(Math.abs(actual - reference) < 1e-12);
  }
  assert.equal(moon.phase, undefined);
  assert.equal(response.lunarReturn.reflection, undefined);
  assert.equal(teachingNote({ evidence:moon }), null);
});

test('the shared conjunction geometry includes the one-degree boundary and wraps through zero', () => {
  for (const [moving, fixed, orb] of [[55, 55, 0], [36, 37, 1], [38, 37, 1], [359.5, .5, 1], [.25, 359.75, .5]]) {
    assert.deepEqual(conjunctionGeometry(moving, fixed),
      { status:'conjunction', targetDegrees:0, limitDegrees:1, units:'degrees', separation:orb, orb });
  }
  for (const [moving, fixed] of [[35.999999,37], [38.000001,37], [359.5,.500001], [NaN,37], [360,37], [37,-1]]) {
    assert.equal(conjunctionGeometry(moving, fixed), null);
  }
});

test('lunar return rejects mixed chart, source, geometry or identity and distinguishes a verified miss', async () => {
  const chart = calculateNatalChart(lunarBirth);
  const response = await personalSnapshot(lunarBirth, lunarInstant);
  const longitude = response.moonSquareSun.evidence.moving.longitude;
  const verify = record => verifiedLunarReturn(record, lunarBirth, chart, lunarInstant, longitude);
  for (const record of [undefined, null, response.moonSquareSun, { ...response.lunarReturn, version:'future' }]) {
    assert.equal(verify(record), undefined);
  }
  for (const damage of [
    e => { delete e.source; },
    e => { e.source.coordinates.longitude = 90; },
    e => { e.source.natalUtc = lunarInstant; },
    e => { e.source.ephemeris = 'unknown'; },
    e => { e.source.houseSystem = 'different'; },
    e => { e.moving.instantUtc = e.source.natalUtc; },
    e => { e.moving.body = 'Mars'; },
    e => { e.moving.layer = 'natal'; },
    e => { e.moving.longitude += .01; },
    e => { e.fixed.layer = 'transit'; },
    e => { e.fixed.factId = 'placement-sun'; },
    e => { e.fixed.sign = 'Gemini'; },
    e => { e.fixed.house = 2; },
    e => { e.fixed.longitude += .01; },
    e => { e.limitDegrees = 2; },
    e => { e.separation = 0; },
    e => { e.orb = 0; },
    e => { e.units = 'radians'; },
    e => { e.phase = 'applying'; },
  ]) {
    const record = structuredClone(response.lunarReturn);
    damage(record.evidence);
    assert.equal(verify(record), undefined);
  }
  for (const patch of [{ date:'1996-01-26' }, { time:null }, { timePrecision:'approximate' }]) {
    const other = { ...lunarBirth, ...patch };
    assert.equal(verifiedLunarReturn(response.lunarReturn, other, calculateNatalChart(other), lunarInstant, longitude), undefined);
    if (!patch.date) assert.equal((await personalSnapshot(other, lunarInstant)).lunarReturn, undefined);
  }
  const outside = '2000-01-15T10:00:00.000Z';
  const miss = await personalSnapshot(lunarBirth, outside);
  assert.equal(miss.lunarReturn, null);
  const outsideLongitude = miss.moonSquareSun.evidence.moving.longitude;
  assert.equal(verifiedLunarReturn(miss.lunarReturn, lunarBirth, chart, outside, outsideLongitude), null);
  assert.equal(verifiedLunarReturn(response.lunarReturn, lunarBirth, chart, outside, outsideLongitude), undefined);
});

test('lunar return passages follow the verified natal Moon house and full snapshot citation', async () => {
  for (const [longitude, house, scene] of [[0, 1, 'finding a seat'], [-90, 4, 'unpacking in a new place'],
    [180, 7, 'cook the same supper'], [90, 10, 'key to a community hall']]) {
    const profile = { ...lunarBirth, coordinates:{ latitude:0, longitude } };
    const chart = calculateNatalChart(profile);
    const snapshot = await personalSnapshot(profile, lunarInstant);
    const { evidence } = verifiedLunarReturn(snapshot.lunarReturn, profile, chart, lunarInstant,
      snapshot.moonSquareSun.evidence.moving.longitude);
    const citation = snapshot.lunarReturnReflection;
    assert.equal(evidence.fixed.house, house);
    assert.equal(citation.version, 'moon-conjunction-natal-moon-taurus-' + house + '/1');
    assert.deepEqual(citation.evidence, evidence);
    const reading = readLunarReturnReflection(citation, evidence);
    assert.ok(reading.passage.includes(scene));
    assert.match(reading.question, /\?$/);
    const sunContact = verifiedMajorContacts(snapshot, profile, chart, lunarInstant).Moon;
    assert.equal(readLunarReturnReflection(citation, sunContact.evidence), null);
    for (const damage of [
      c => { c.version = 'unknown'; }, c => { c.evidence.fixed.house = 3; },
      c => { c.evidence.fixed.factId = 'placement-sun'; }, c => { c.evidence.status = 'square'; },
      c => { c.evidence.source.coordinates.longitude += 1; }, c => { c.evidence.orb = 0; },
      c => { c.evidence.moving.instantUtc = '2000-01-15T14:15:00.000Z'; },
    ]) {
      const damaged = structuredClone(citation);
      damage(damaged);
      assert.equal(readLunarReturnReflection(damaged, evidence), null);
    }
    assert.equal(readLunarReturnReflection(undefined, evidence), null);
  }
});

test('four Taurus houses share the measured return but cannot exchange personal citations', async () => {
  const citations = [];
  // Independent Astronomy Engine ECT -> EQD -> horizontal rotations bracketed the
  // eastern horizon in these one-degree intervals. See the four-corners handoff.
  for (const [longitude, house, lowerBound] of [[0,1,38], [-90,4,303], [180,7,218], [90,10,123]]) {
    const profile = { ...lunarBirth, coordinates:{ latitude:0, longitude } };
    const chart = calculateNatalChart(profile);
    const asc = chart.facts.find(fact => fact.id === 'ascendant');
    assert.ok(asc.longitude > lowerBound && asc.longitude < lowerBound + 1);
    const response = await personalSnapshot(profile, lunarInstant);
    const { evidence } = verifiedLunarReturn(response.lunarReturn, profile, chart, lunarInstant,
      response.moonSquareSun.evidence.moving.longitude);
    assert.deepEqual([evidence.fixed.sign, evidence.fixed.house, evidence.source.coordinates.longitude], ['Taurus',house,longitude]);
    assert.ok(Math.abs(evidence.fixed.longitude - 37.20016370673321) < 1e-12);
    assert.ok(Math.abs(evidence.moving.longitude - 37.15437703826099) < 1e-12);
    assert.ok(Math.abs(evidence.orb - 0.04578666847220347) < 1e-12);
    for (const other of citations) {
      assert.equal(readLunarReturnReflection(other, evidence), null);
      assert.equal(readLunarReturnReflection(response.lunarReturnReflection, other.evidence), null);
    }
    citations.push(response.lunarReturnReflection);
  }
});

test('unreviewed or unavailable lunar placements never receive personal prose', async () => {
  for (const coordinates of [undefined, { latitude:0, longitude:45 }]) {
    const snapshot = await personalSnapshot({ ...lunarBirth, coordinates }, lunarInstant);
    assert.ok(snapshot.lunarReturn);
    assert.equal(snapshot.lunarReturnReflection, undefined);
  }
  for (const patch of [{ time:null }, { timePrecision:'approximate' }]) {
    assert.equal((await personalSnapshot({ ...lunarBirth, ...patch }, lunarInstant)).lunarReturnReflection, undefined);
  }
  assert.equal((await personalSnapshot(lunarBirth, '2000-01-15T10:00:00.000Z')).lunarReturnReflection, undefined);
});

test('three measured first-house returns select only their own sign-specific passage', async () => {
  const specimens = [
    ['Aries', '1995-01-07', '2001-01-29T12:00', 3.6830727917447126, 3.778213417096888, 0.0951406253521756, 'read one line'],
    ['Gemini', '1995-03-08', '2001-01-07T00:00', 67.42665532165103, 67.28972829054032, 0.1369270311107016, 'second sentence'],
    ['Cancer', '1995-04-07', '2001-01-09T04:00', 99.10851356579337, 99.2969604437368, 0.18844687794342008, 'whose kitchen'],
  ];
  const citations = [];
  for (const [sign, date, time, natalLongitude, transitLongitude, orb, scene] of specimens) {
    const profile = { ...birth, date };
    const instant = time + ':00.000Z';
    const chart = calculateNatalChart(profile);
    const response = await personalSnapshot(profile, instant);
    const { evidence } = verifiedLunarReturn(response.lunarReturn, profile, chart, instant, response.moonSquareSun.evidence.moving.longitude);
    const citation = response.lunarReturnReflection;
    assert.deepEqual([evidence.fixed.sign, evidence.fixed.house, evidence.source.houseSystem], [sign, 1, 'Whole Sign']);
    for (const [actual, expected] of [[evidence.fixed.longitude,natalLongitude], [evidence.moving.longitude,transitLongitude], [evidence.orb,orb]]) {
      assert.ok(Math.abs(actual - expected) < 1e-12);
    }
    assert.deepEqual(citation.evidence, evidence);
    assert.equal(citation.version, 'moon-conjunction-natal-moon-' + sign.toLowerCase() + '-1/1');
    const reading = readLunarReturnReflection(citation, evidence);
    assert.ok(reading.passage.includes(scene));
    assert.match(reading.question, /\?$/);
    assert.equal(readLunarReturnReflection(undefined, evidence), null);
    const stale = structuredClone(citation);
    stale.evidence.moving.instantUtc = evidence.source.natalUtc;
    assert.equal(readLunarReturnReflection(stale, evidence), null);
    citations.push(citation);
  }
  for (const citation of citations) {
    for (const other of citations.filter(item => item !== citation)) {
      assert.equal(readLunarReturnReflection(citation, other.evidence), null);
    }
  }
});

test('crossed lunar contexts require the measured Moon, rising sign and matching house citation', async () => {
  // Independent Astronomy Engine Moon longitudes and eastern horizon brackets (HANDOFF).
  for (const [date, instant, longitude, sign, house, ascLower, natal, moving, orb, scene] of [
    ['1995-01-07','2001-01-29T12:00:00.000Z',-90,'Aries',4,285,3.6830727917447126,3.778213417096888,0.0951406253521756,'first bag'],
    ['1995-04-07','2001-01-09T04:00:00.000Z',90,'Cancer',10,196,99.10851356579337,99.2969604437368,0.18844687794342008,'first shift'],
  ]) {
    const profile = { ...birth, date, coordinates:{ latitude:0, longitude } };
    const chart = calculateNatalChart(profile);
    const asc = chart.facts.find(fact => fact.id === 'ascendant').longitude;
    assert.ok(asc > ascLower && asc < ascLower + 1);
    const response = await personalSnapshot(profile, instant);
    const { evidence } = verifiedLunarReturn(response.lunarReturn, profile, chart, instant, response.moonSquareSun.evidence.moving.longitude);
    assert.deepEqual([evidence.fixed.sign, evidence.fixed.house], [sign, house]);
    for (const [actual,expected] of [[evidence.fixed.longitude,natal],[evidence.moving.longitude,moving],[evidence.orb,orb]]) {
      assert.ok(Math.abs(actual - expected) < 1e-12);
    }
    const citation = response.lunarReturnReflection;
    assert.deepEqual(citation.evidence, evidence);
    assert.equal(citation.version, 'moon-conjunction-natal-moon-' + sign.toLowerCase() + '-' + house + '/1');
    const reading = readLunarReturnReflection(citation, evidence);
    assert.ok(reading.passage.includes(scene));
    assert.match(reading.question, /\?$/);
    const sameSign = await personalSnapshot({ ...birth, date }, instant);
    const sameHouse = await personalSnapshot({ ...lunarBirth, coordinates:profile.coordinates }, lunarInstant);
    for (const other of [sameSign, sameHouse]) {
      assert.ok(other.lunarReturnReflection);
      assert.equal(readLunarReturnReflection(other.lunarReturnReflection, evidence), null);
      assert.equal(readLunarReturnReflection(citation, other.lunarReturn.evidence), null);
    }
    assert.equal(readLunarReturnReflection(undefined, evidence), null);
    const altered = structuredClone(citation);
    altered.evidence.moving.instantUtc = evidence.source.natalUtc;
    assert.equal(readLunarReturnReflection(altered, evidence), null);
  }
});

test('all sixteen pilot readings require their own verified lunar-return citation', async () => {
  // Independent EclipticGeoMoon and eastern-horizon brackets are recorded in HANDOFF.
  const rows = [
    ['Aries','1995-01-07','2001-01-29T12:00',3.6830727917447126,3.778213417096888,0.0951406253521756,
      [17,285,197,105], ['read one line','first bag','taking the hill','sound crew']],
    ['Taurus','1996-01-27','2000-01-15T13:00',37.20016370673321,37.15437703826099,0.04578666847220347,
      [38,303,218,123], ['finding a seat','unpacking in a new place','cook the same supper','key to a community hall']],
    ['Gemini','1995-03-08','2001-01-07T00:00',67.42665532165103,67.28972829054032,0.1369270311107016,
      [76,344,256,164], ['second sentence','two versions','By Saturday','deadline has really moved']],
    ['Cancer','1995-04-07','2001-01-09T04:00',99.10851356579337,99.2969604437368,0.18844687794342008,
      [104,16,284,196], ['whose kitchen','leave the cups','hard anniversary','first shift']],
  ];
  const citations = [];
  for (const [sign,date,time,natal,moving,orb,brackets,scenes] of rows) {
    for (const [index,house] of [1,4,7,10].entries()) {
      const longitude = [0,-90,180,90][index];
      const profile = { ...birth,date,coordinates:{ latitude:0,longitude } };
      const instant = time + ':00.000Z';
      const chart = calculateNatalChart(profile);
      const asc = chart.facts.find(fact => fact.id === 'ascendant').longitude;
      assert.ok(asc > brackets[index] && asc < brackets[index] + 1);
      const snapshot = await personalSnapshot(profile,instant);
      const { evidence } = verifiedLunarReturn(snapshot.lunarReturn,profile,chart,instant,snapshot.moonSquareSun.evidence.moving.longitude);
      assert.deepEqual([evidence.fixed.sign,evidence.fixed.house,evidence.source.houseSystem], [sign,house,'Whole Sign']);
      for (const [actual,expected] of [[evidence.fixed.longitude,natal],[evidence.moving.longitude,moving],[evidence.orb,orb]]) {
        assert.ok(Math.abs(actual - expected) < 1e-12);
      }
      const citation = snapshot.lunarReturnReflection;
      assert.equal(citation.version, 'moon-conjunction-natal-moon-' + sign.toLowerCase() + '-' + house + '/1');
      assert.deepEqual(citation.evidence,evidence);
      const reading = readLunarReturnReflection(citation,evidence);
      assert.ok(reading.passage.includes(scenes[index]));
      assert.match(reading.question,/\?$/);
      assert.equal(readLunarReturnReflection(undefined,evidence),null);
      const tampered = structuredClone(citation);
      tampered.evidence.source.coordinates.longitude += 1;
      assert.equal(readLunarReturnReflection(tampered,evidence),null);
      for (const other of citations) {
        assert.equal(readLunarReturnReflection(other,evidence),null);
        assert.equal(readLunarReturnReflection(citation,other.evidence),null);
      }
      citations.push(citation);
    }
  }
  assert.equal(citations.length,16);

  for (const [profile,instant,sign] of [
    [{ ...birth,date:'1995-01-07',coordinates:{ latitude:0,longitude:45 } },'2001-01-29T12:00:00.000Z','Aries'],
    [{ ...birth,date:'1995-05-07' },'2001-01-11T07:00:00.000Z','Leo'],
  ]) {
    const outside = await personalSnapshot(profile,instant);
    const { evidence } = verifiedLunarReturn(outside.lunarReturn,profile,calculateNatalChart(profile),instant,
      outside.moonSquareSun.evidence.moving.longitude);
    assert.equal(evidence.fixed.sign,sign);
    assert.equal(outside.lunarReturnReflection,undefined);
    assert.equal(readLunarReturnReflection(citations[0],evidence),null);
  }
});

test('both fictional contexts match independent pinned lunar geometry and distinct current citations', async () => {
  const instant = '2000-01-15T13:00:00.000Z';
  const comparison = verifiedOneSky(oneSky);
  assert.equal(comparison.length, 2);
  for (const [index, { evidence, reading }] of comparison.entries()) {
    const { birth: profile, citation } = oneSky[index];
    const chart = calculateNatalChart(profile);
    const response = await personalSnapshot(profile, instant);
    assert.deepEqual(response.lunarReturn, oneSky[index].lunarReturn);
    assert.deepEqual(response.lunarReturnReflection, citation);
    assert.deepEqual(chart.facts.filter(fact => fact.id === 'placement-moon'), oneSky[index].chart.facts);
    const asc = chart.facts.find(fact => fact.id === 'ascendant').longitude;
    const easternHorizon = [38, 218][index]; // Independently bracketed in the #104 handoff.
    assert.ok(asc > easternHorizon && asc < easternHorizon + 1);
    assert.deepEqual([evidence.fixed.house, evidence.moving.instantUtc], [[1, 7][index], instant]);
    for (const [actual, expected] of [[evidence.fixed.longitude,37.20016370673321],
      [evidence.moving.longitude,37.15437703826099],[evidence.orb,0.04578666847220347]]) {
      assert.ok(Math.abs(actual - expected) < 1e-12);
    }
    assert.ok(reading.passage.includes(['finding a seat','cook the same supper'][index]));
    assert.match(reading.question, /\?$/);
  }
});

test('fictional comparison withholds both readings if a context or citation fails', () => {
  for (const damage of [
    pair => { pair.pop(); },
    pair => { pair[1].chart = {}; },
    pair => { pair[1].citation = pair[0].citation; },
    pair => { delete pair[0].citation; },
    pair => { pair[1].lunarReturn.evidence.fixed.house = 1; },
    pair => { pair[0].lunarReturn.evidence.orb = 0; },
    pair => { pair[1].lunarReturn.evidence.moving.instantUtc = '2000-01-15T14:00:00.000Z'; },
    pair => { pair[0].moonLongitude += 0.001; },
  ]) {
    const invalid = structuredClone(oneSky);
    damage(invalid);
    assert.equal(verifiedOneSky(invalid), null);
  }
});

test('a trace anchor follows the fixed natal fact in the selected Sun contact or lunar return', async () => {
  const chart = calculateNatalChart(lunarBirth);
  const snapshot = await personalSnapshot(lunarBirth, lunarInstant);
  const sun = verifiedMajorContacts(snapshot, lunarBirth, chart, lunarInstant).Moon.evidence;
  const moon = verifiedLunarReturn(snapshot.lunarReturn, lunarBirth, chart, lunarInstant, sun.moving.longitude).evidence;
  const anchor = evidence => verifiedNatalAnchor(evidence, lunarBirth, chart, lunarInstant);
  assert.equal(anchor(sun), 'placement-sun');
  assert.equal(anchor(moon), 'placement-moon');
  assert.equal(anchor(undefined), null);
  for (const evidence of [sun, moon]) {
    const { fixed, moving } = evidence;
    for (const altered of [
      { ...evidence, fixed: { ...fixed, factId: fixed.factId === 'placement-sun' ? 'placement-moon' : 'placement-sun' } },
      { ...evidence, fixed: { ...fixed, layer: 'transit' } },
      { ...evidence, moving: { ...moving, instantUtc: '2000-01-15T14:15:00.000Z' } },
      { ...evidence, source: { ...evidence.source, coordinates: { latitude: 0, longitude: 180 } } },
    ]) assert.equal(anchor(altered), null);
    const other = { ...lunarBirth, coordinates: { latitude: 0, longitude: 180 } };
    assert.equal(verifiedNatalAnchor(evidence, other, calculateNatalChart(other), lunarInstant), null);
    assert.equal(verifiedNatalAnchor(evidence, lunarBirth, { ...chart, facts: [] }, lunarInstant), null);
  }
});

test('the printable document projects only selected evidence and escapes reflected text', async () => {
  const result = await personalSnapshot(lunarBirth, lunarInstant);
  const evidence = verifiedLunarReturn(result.lunarReturn, lunarBirth, calculateNatalChart(lunarBirth),
    lunarInstant, result.moonSquareSun.evidence.moving.longitude).evidence;
  const reading = readLunarReturnReflection(result.lunarReturnReflection, evidence);
  const decorated = { ...evidence, profileName: 'Private identity', token: 'private-session',
    source: { ...evidence.source, coordinates: { latitude: 40.718, longitude: -99.242 } } };
  const html = serializeSkyReflection(decorated, { reading });
  for (const expected of ['2000-01-15 13:00:00 UTC', '37.200164° · Taurus · Whole Sign house 1',
    '37.154377°', '0.045787°', 'Tropical · Geocentric · Astronomy Engine 2.1.19',
    reading.passage, reading.question]) assert.ok(html.includes(expected));
  for (const absent of ['<script', 'https://', 'Private identity', 'private-session', 'coordinates', '40.718',
    '1996-01-27', 'Motion phase', 'Two currents', 'One Sky, Different Lives']) assert.ok(!html.includes(absent));
  const fallback = serializeSkyReflection(evidence, { teaching: '<script> & " <img src=x onerror=y>' });
  assert.ok(fallback.includes('General symbolism'));
  assert.ok(fallback.includes('&lt;script&gt; &amp; &quot; &lt;img src=x onerror=y&gt;'));
  assert.ok(!fallback.includes('<script') && !fallback.includes('<img') && !fallback.includes('Symbolic reflection'));
});

test('the quiet-sky fixture is a verified miss for every supported contact', async () => {
  const instant = '2000-01-15T10:00:00.000Z';
  const chart = calculateNatalChart(lunarBirth);
  const response = await personalSnapshot(lunarBirth, instant);
  assert.deepEqual(verifiedMajorContacts(response, lunarBirth, chart, instant), { Mars: null, Moon: null });
  assert.equal(response.jupiterSun, null);
  assert.equal(response.saturnSun, null);
  const lunar = record => verifiedLunarReturn(record, lunarBirth, chart, instant, response.moonSquareSun.evidence.moving.longitude);
  assert.equal(lunar(response.lunarReturn), null);
  assert.equal(lunar(undefined), undefined);
  assert.equal(verifiedMajorContacts({ ...response, majorContacts: null }, lunarBirth, chart, instant), null);
});
