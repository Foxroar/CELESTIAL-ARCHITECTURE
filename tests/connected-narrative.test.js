import {test} from 'node:test';
import assert from 'node:assert/strict';
import {calculateNatalChart} from '../lib/natal-chart.js';
import {natalSynopsis} from '../lib/natal-reading.js';
import {buildConnectedNarrative} from '../public/connected-narrative.js';
import {buildPersonalNatalPortrait} from '../public/personal-natal-portrait.js';
const make=(date,override={})=>calculateNatalChart({date,time:'12:00',timeZone:'UTC',coordinates:{latitude:0,longitude:0},...override});
test('real distinct calculated configurations produce distinct connected stories with exact external aspect',async()=>{
  const a=make('2000-08-16'), b=make('1996-04-18');
  const results=await Promise.all([natalSynopsis(a),natalSynopsis(b)]);
  const [x,y]=[a,b].map((c,i)=>buildConnectedNarrative(c,results[i]));
  assert.equal(x.patternId,'pattern-grand-cross-jupiter-moon-pluto-venus');
  assert.equal(x.aspectId,'aspect-mars-pluto');
  assert.equal(x.kind,'Possible resource');
  assert.equal(y.patternId,'pattern-sign-cluster-mars-saturn-sun');
  assert.equal(y.aspectId,'aspect-sun-neptune');
  assert.equal(y.kind,'Additional tension');
  assert.notEqual(x.integration,y.integration);
  for(const [n,c,r] of [[x,a,results[0]],[y,b,results[1]]]){
    const p=c.facts.find(f=>f.id===n.patternId),e=c.facts.find(f=>f.id===n.aspectId);
    assert.equal(e.bodies.filter(z=>p.bodies.includes(z)).length,1);
    assert.ok(n.aspectTitle.includes(e.orb.toFixed(2)+'°'));
    assert.ok(n.evidenceIds.every(id=>c.facts.some(f=>f.id===id)&&r.reading.sourceReferences.some(s=>s.id===id&&s.kind==='calculated')));
    assert.deepEqual(buildPersonalNatalPortrait(c,r).connectedNarrative,n);
  }
});
test('no bridge or unreviewed evidence never invents a connection',async()=>{
 const c=make('2000-08-16'),r=await natalSynopsis(c);
 const noAspects={...c,facts:c.facts.filter(f=>f.kind!=='aspect')};
 assert.equal(buildConnectedNarrative(noAspects,r),null);
 const limited={...r,reading:{...r.reading,sourceReferences:r.reading.sourceReferences.filter(s=>!s.id.startsWith('aspect-'))}};
 assert.equal(buildConnectedNarrative(c,limited),null);
 assert.equal(buildConnectedNarrative(c,{status:'limited'}),null);
 for(const override of [{time:null,timePrecision:'unknown'},{timePrecision:'approximate'}]){
  const uncertain=make('2000-08-16',override);
  assert.equal(buildConnectedNarrative(uncertain,await natalSynopsis(uncertain)),null);
 }
});
