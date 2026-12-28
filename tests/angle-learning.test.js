import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculateNatalChart } from '../lib/natal-chart.js';
import { natalSynopsis } from '../lib/natal-reading.js';
import { angleLearningEvidence, anglePairFor } from '../public/angle-learning.js';

const birth = { date: '2024-04-08', time: '18:15', timeZone: 'UTC', coordinates: { latitude:69.6492, longitude:18.9553 } };
test('all four reading origins retain their IDs and resolve only their measured axis, including longitude wrap', async () => {
  const chart = calculateNatalChart(birth), result = await natalSynopsis(chart);
  const facts = new Map(chart.facts.map(f => [f.id,f]));
  const evidence = angleLearningEvidence(chart,result);
  assert.equal(evidence.size,4);
  for (const [id, e] of evidence) {
    const pair = anglePairFor(id);
    assert.equal(id,e.id);
    assert.deepEqual(e.markers.map(m=>m.longitude),pair.ids.map(key=>facts.get(key).longitude));
    assert.deepEqual(e.markers.map(m=>m.glyph),pair.labels);
    for (const [i, key] of pair.ids.entries()) assert.ok(e.endpoints[i].includes(facts.get(key).label));
    assert.doesNotMatch(e.endpoints.join(' '),/House/);
  }
  assert.ok(facts.get('ascendant').longitude > facts.get('descendant').longitude);
  assert.notEqual(facts.get('midheaven').sign, facts.get('house-10').sign);
  assert.notEqual(facts.get('imum-coeli').sign, facts.get('house-4').sign);
});
test('a missing or mismatched endpoint, origin, source, or derived parent withholds that entire pair', async () => {
  const chart = calculateNatalChart(birth), result = await natalSynopsis(chart);
  for (const change of [
    (c,r)=>{ c.facts = c.facts.filter(f=>f.id!=='descendant'); },
    (c,r)=>{ r.reading.sourceReferences.find(f=>f.id==='ascendant').longitude += 1; },
    (c,r)=>{ r.reading.themes.find(t=>t.focusId==='descendant').evidenceReferences=['descendant','traditional-angles']; },
    (c,r)=>{ c.facts.find(f=>f.id==='descendant').derivedFrom='midheaven'; },
    (c,r)=>{ r.reading.themes=r.reading.themes.filter(t=>t.focusId!=='ascendant'); },
  ]) {
    const c=structuredClone(chart), r=structuredClone(result);
    change(c,r);
    assert.deepEqual([...angleLearningEvidence(c,r).keys()],['midheaven','imum-coeli']);
  }
  const other=calculateNatalChart({...birth,time:'14:00'});
  assert.equal(angleLearningEvidence(other,result).size,0);
  result.reading.sourceReferences=result.reading.sourceReferences.filter(f=>f.id!=='traditional-angles');
  assert.equal(angleLearningEvidence(chart,result).size,0);
});
test('unknown time, approximate time, missing location or unavailable reading supports general Learn only', async()=>{
  for(const fields of [{time:null,timePrecision:'unknown'},{timePrecision:'approximate'},{coordinates:undefined}]){
    const chart=calculateNatalChart({...birth,...fields});
    assert.equal(angleLearningEvidence(chart,await natalSynopsis(chart)).size,0);
  }
  assert.equal(angleLearningEvidence(calculateNatalChart(birth),{status:'limited'}).size,0);
});
