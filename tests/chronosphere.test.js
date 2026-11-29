import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculateNatalChart } from '../lib/natal-chart.js';
import { getChronosphereGeometry, projectLongitude } from '../public/chronosphere.js';

test('Chronosphere draws placements and joins only calculated aspect endpoints', () => {
  const chart = calculateNatalChart({ date: '2000-01-01', time: '12:00', timeZone: 'UTC' });
  const model = getChronosphereGeometry(chart);
  assert.equal(model.points.length, 10);
  assert.equal(model.signBands.length, 0);
  const bodies = new Set(model.points.map(({ body }) => body));
  assert.ok(model.aspects.length > 0);
  assert.ok(model.aspects.every(({ bodies: endpoints }) => endpoints.every((body) => bodies.has(body))));
  const sun = model.points.find(({ body }) => body === 'Sun');
  assert.equal(sun.longitude, chart.facts.find(({ id }) => id === 'placement-sun').longitude);
});

test('an unknown time yields stable sign bands with no degree markers or aspect lines', () => {
  const chart = calculateNatalChart({ date: '2000-01-02', time: null, timeZone: 'UTC' });
  const model = getChronosphereGeometry(chart);
  assert.ok(model.signBands.length > 0);
  assert.deepEqual(model.points, []);
  assert.deepEqual(model.aspects, []);
  assert.ok(model.placements.every(({ longitude }) => longitude === undefined));
});

test('rotation, tilt, and separation project chart bearings without changing their source', () => {
  assert.deepEqual(projectLongitude(0, 120, { rotation: 0, tilt: 0 }), { x: 300, y: 180 });
  assert.deepEqual(projectLongitude(0, 120, { rotation: 90, tilt: 0 }), { x: 420, y: 300 });
  const tilted = projectLongitude(0, 120, { rotation: 0, tilt: 60 }, 30);
  assert.equal(tilted.x, 300);
  assert.ok(Math.abs(tilted.y - 270) < 1e-9);
});
