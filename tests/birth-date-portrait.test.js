import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calendarMonth } from '../public/birth-date.js';
import { portraitInfluences } from '../public/celestial-portrait.js';
import { calculateNatalChart } from '../lib/natal-chart.js';
import { natalSynopsis } from '../lib/natal-reading.js';

test('October 28 through 31 are independently selectable and future dates stay disabled', () => {
  const dates = calendarMonth(1988, 10, '2026-12-01').days;
  assert.deepEqual(dates.slice(27), [28, 29, 30, 31].map((day) => ({
    day, value: '1988-10-' + day, disabled: false,
  })));
  assert.equal(calendarMonth(2026, 12, '2026-12-01').days[1].disabled, true);
  assert.equal(calendarMonth(2000, 2, '2026-12-01').days.length, 29);
  assert.equal(calendarMonth(1900, 2, '2026-12-01').days.length, 28);
});

test('portrait reuses only the calculated sources cited in the natal reading', async () => {
  const chart = calculateNatalChart({ date: '1988-10-28', time: '12:00', timeZone: 'UTC' });
  const result = await natalSynopsis(chart);
  assert.equal(result.status, 'ready');
  const influences = portraitInfluences(result.reading);
  assert.ok(influences.some(({ body, sign }) => body === 'Sun' && sign === 'Scorpio'));
  assert.ok(influences.every(({ id, kind }) => kind === 'calculated' &&
    result.reading.themes[0].evidenceReferences.includes(id)));
});
