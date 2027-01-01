import { test } from 'node:test';
import assert from 'node:assert/strict';
import { planChronosphere, projectLongitude, chartPointAt } from '../public/chronosphere.js';

const zodiac = 'Aries Taurus Gemini Cancer Leo Virgo Libra Scorpio Sagittarius Capricorn Aquarius Pisces'.split(' ');
for (const firstSign of [0, 2, 11]) {
 test('House 1 starts at nine and advances counterclockwise from ' + zodiac[firstSign], () => {
  const facts = Array.from({ length: 12 }, (_, i) => ({ kind: 'house', id: 'house-' + (i + 1), number: i + 1, longitude: ((firstSign + i) % 12) * 30, sign: zodiac[(firstSign + i) % 12] }));
  const { model, phases } = planChronosphere({ facts, birthTimeKnown: true }, { status: 'limited' });
  const view = phases[0].view;
  const cusp = projectLongitude(facts[0].longitude, 200, view);
  assert.ok(Math.abs(cusp.x - 100) < 1e-8 && Math.abs(cusp.y - 300) < 1e-8);
  const first = projectLongitude(facts[0].longitude + 15, 203, view);
  const twelfth = projectLongitude(facts[11].longitude + 15, 203, view);
  assert.ok(first.x < 300 && first.y > 300);
  assert.ok(twelfth.x < 300 && twelfth.y < 300);
  for (const house of facts) {
   assert.equal(chartPointAt(projectLongitude(house.longitude + 15, 203, view), model, facts, view), house);
   assert.equal(chartPointAt(projectLongitude(house.longitude + 15, 221, view), model, facts, view).sign, house.sign);
  }
  assert.ok(phases.every(p => p.view.rotation === view.rotation && p.view.direction === -1));
 });
}
test('no verified houses does not invent a horizon', () => {
 const { phases } = planChronosphere({ facts: [], birthTimeKnown: false }, { status: 'limited' });
 assert.equal(phases[0].view.rotation, 0);
 assert.equal(phases[0].view.direction, 1);
});
