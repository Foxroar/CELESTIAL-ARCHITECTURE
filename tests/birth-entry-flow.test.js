import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { canAutoOpenChart } from '../public/birth-entry-flow.js';
import { reviewNatalBirth } from '../lib/natal-chart.js';
const ready = {
  route: '#birth-details', secondary: false, busy: false, openFace: 2,
  fieldsValid: true, manualZone: false, selectedPlace: { timeZone: 'America/New_York' }
};
test('chart automatically opens only for explicit, complete primary intake', () => {
  assert.equal(canAutoOpenChart(ready), true);
  for (const changes of [{route:'#forge'}, {secondary:true}, {busy:true}, {openFace:null}, {fieldsValid:false}, {selectedPlace:undefined}]) {
    assert.equal(canAutoOpenChart({...ready, ...changes}), false);
  }
  assert.equal(canAutoOpenChart({...ready,manualZone:true,zoneValue:'America/Chicago'}), true);
  assert.equal(canAutoOpenChart({...ready,manualZone:true,zoneValue:'America/'}), false);
});
test('automatic clock review still rejects DST gaps and requests explicit repeat choice', () => {
  assert.throws(()=>reviewNatalBirth({date:'2023-11-05',time:'01:30',timeZone:'America/New_York'}), {code:'repeated-time'});
  assert.equal(reviewNatalBirth({date:'2023-11-05',time:'01:30',timeZone:'America/New_York',occurrence:'earlier'}).offset,'-04:00');
  assert.equal(reviewNatalBirth({date:'2023-11-05',time:'01:30',timeZone:'America/New_York',occurrence:'later'}).offset,'-05:00');
  assert.throws(()=>reviewNatalBirth({date:'2023-03-12',time:'02:30',timeZone:'America/New_York'}), {code:'skipped-time'});
  assert.equal(reviewNatalBirth({date:'2023-11-05',time:null,timePrecision:'unknown',timeZone:'America/New_York'}).timeZone,'America/New_York');
});
test('selection triggers automatic flow and no regular review/calculate button is displayed', () => {
  const html = readFileSync(new URL('../public/index.html',import.meta.url),'utf8');
  const app = readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
  assert.match(html,/id="birth-submit"[^>]*hidden/);
  assert.match(app,/onSelect: \(place\) => \{[\s\S]*?maybeAutoOpenChart\(\);/);
  assert.match(app,/if \(error.code === 'repeated-time'\) \{[\s\S]*?updateBirthReview/);
  assert.match(app,/if \(controller.signal.aborted\) return;\s*const response = await postBirth\('\/api\/natal', request/);
  assert.match(app,/finishBirthRequest\(controller\);\s*renderNatal\(response\)/);
});
