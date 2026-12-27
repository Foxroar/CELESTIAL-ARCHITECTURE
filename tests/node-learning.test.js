import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nodeAxisId, nodeLearningEvidence } from '../public/node-learning.js';
import { calculateNatalChart } from '../lib/natal-chart.js';
import { natalSynopsis } from '../lib/natal-reading.js';

const input = { date:'2000-08-16', time:'12:00', timeZone:'UTC', coordinates:{ latitude:0, longitude:0 } };
test('lesson resolves both ends of the cited axis and only verified house IDs', async () => {
  for (const coordinates of [input.coordinates, undefined]) {
    const chart = calculateNatalChart({ ...input, coordinates }), result = await natalSynopsis(chart);
    const axis = chart.facts.find(fact => fact.id === nodeAxisId);
    const bridge = nodeLearningEvidence(chart,result);
    assert.equal(bridge.id, axis.id);
    assert.equal(bridge.convention, result.reading.sourceReferences.find(f=>f.id==='traditional-mean-node-axis').description);
    for (const [i, node] of [axis.north,axis.south].entries()) {
      assert.ok(bridge.endpoints[i].startsWith((i ? '☋ South Node' : '☊ North Node') + ' in ' + node.sign));
      assert.equal(bridge.endpoints[i].includes('House '), !!coordinates);
      if (coordinates) assert.ok(bridge.endpoints[i].endsWith('House '+node.house));
    }
    if (coordinates) {
      chart.facts = chart.facts.filter(fact => fact.id !== axis.north.houseId);
      assert.doesNotMatch(nodeLearningEvidence(chart,result).endpoints[0], /House/);
    }
  }
});
test('missing or mismatched axis, tradition or time leaves a general lesson', async () => {
  const chart = calculateNatalChart(input), result = await natalSynopsis(chart);
  const other = calculateNatalChart({...input,date:'2004-08-16'});
  assert.equal(nodeLearningEvidence(other,result),null);
  assert.equal(nodeLearningEvidence({...chart,birthTimeKnown:false},result),null);
  assert.equal(nodeLearningEvidence(chart,{status:'limited'}),null);
  for (const id of [nodeAxisId, 'traditional-mean-node-axis']) {
    const copy = structuredClone(result);
    copy.reading.sourceReferences = copy.reading.sourceReferences.filter(f=>f.id !== id);
    assert.equal(nodeLearningEvidence(chart,copy),null);
  }
  const copy = structuredClone(chart);
  copy.facts.find(f=>f.id===nodeAxisId).south.longitude += 1;
  assert.equal(nodeLearningEvidence(copy,result),null);
});
