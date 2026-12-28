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

test('controlled geometry fixture: same signature and pair, trine versus square has discriminable unlabeled prose',async()=>{
 const c=make('2000-08-16'),r=await natalSynopsis(c),original=buildConnectedNarrative(c,r);
 const p=c.facts.find(f=>f.id===original.patternId);
 const anchor=c.facts.find(f=>f.id==='placement-pluto'), partner=c.facts.find(f=>f.id==='placement-mars');
 const signs=['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
 // Fixture ONLY: keep the four Grand Cross placements fixed and move the
 // external planet to an exact square. This is not an astronomical ephemeris.
 const lon=(anchor.longitude+90)%360;
 const adjusted={...partner,longitude:lon,degree:lon%30,sign:signs[Math.floor(lon/30)],label:'Mars in '+signs[Math.floor(lon/30)]};
 const edge={...c.facts.find(f=>f.id===original.aspectId),type:'square',label:'Mars square Pluto',orb:0};
 const raw=Math.abs(adjusted.longitude-anchor.longitude);
 assert.equal(Math.min(raw,360-raw),90);
 const keep=c.facts.filter(f=>f.kind!=='pattern'||f.id===p.id).filter(f=>f.kind!=='aspect'||!f.bodies.includes('Mars'));
 const fixture={...c,facts:keep.map(f=>f.id===partner.id?adjusted:f).concat(edge)};
 const fixtureResult={...r,reading:{...r.reading,sourceReferences:r.reading.sourceReferences.map(s=>s.id===edge.id?{...s,type:'square',label:edge.label,orb:0}:s.id===partner.id?{...s,...adjusted,kind:'calculated'}:s),themes:r.reading.themes.map(t=>t.focusId===edge.id?{...t,title:edge.label}:t)}};
 const contrast=buildConnectedNarrative(fixture,fixtureResult);
 assert.equal(contrast.patternId,original.patternId);assert.equal(contrast.aspectId,original.aspectId);
 assert.equal(contrast.kind,'Additional tension');
 // Compare prose alone, with no titles, planet labels or orbs.
 const a=original.livedExample+' '+original.integration,b=contrast.livedExample+' '+contrast.integration;
 assert.match(a,/easy way.*familiar response.*comfortable response/);
 assert.match(b,/compete.*competing impulse.*separately.*conflict/);
 assert.doesNotMatch(a,/competing impulse/);assert.notEqual(original.integration,contrast.integration);
 assert.equal(original.anchor,contrast.anchor);assert.match(original.partner,/Mars/);assert.match(contrast.partner,/Mars/);
});

test('a thread carries the bridge’s sign and verified house context and rejects stale endpoints', async () => {
  const chart = make('2000-08-16');
  const result = await natalSynopsis(chart);
  const thread = buildConnectedNarrative(chart, result);
  const body = chart.facts.find(fact => fact.id === 'placement-mars');
  assert.ok(thread.placementContext.includes(body.label));
  assert.ok(thread.placementContext.includes('House ' + body.house));
  assert.ok(thread.evidenceIds.includes('house-' + body.house));
  const stale = structuredClone(result);
  stale.reading.sourceReferences.find(fact => fact.id === body.id).longitude += 1;
  assert.notEqual(buildConnectedNarrative(chart, stale)?.aspectId, thread.aspectId);
});

test('three-planet readings distinguish four calculated scenes, including a chart without houses', async () => {
  const specimens = [
    ['2003-04-10', {}, ['Sun trine Pluto', 'Sun square Mars'], /first to commit/, /sequence of steps/, /under pressure/, 'House 10'],
    ['2003-01-12', {}, ['Moon square Jupiter', 'Moon square Neptune'], /familiar meal/, /wholehearted encouragement/, /what each response would protect/, 'House 2'],
    ['2003-06-04', {}, ['Sun sextile Jupiter', 'Sun trine Neptune'], /comparing two convincing accounts/, /imagine a community/, /One route may prepare the ground/, 'House 10'],
    ['2002-04-08', {coordinates:undefined}, ['Sun conjunction Mercury', 'Sun trine Pluto'], /first idea into circulation/, /whose authority/, /separate your own response/, null],
  ];
  for (const [date, options, labels, center, partner, interplay, house] of specimens) {
    const chart = make(date, options), result = await natalSynopsis(chart);
    const thread = buildPersonalNatalPortrait(chart, result).connectedNarrative;
    assert.deepEqual(thread.edges.map(edge => edge.label), labels);
    for (const phrase of [center, partner, interplay]) assert.match(thread.livedExample, phrase);
    for (const {id,label,orb,theme} of thread.edges) {
      const fact = chart.facts.find(f => f.id === id);
      assert.equal(fact.label, label);
      assert.equal(orb, fact.orb.toFixed(2) + '°');
      assert.equal(theme.focusId, id);
    }
    assert.equal(thread.evidenceIds.filter(id => id.startsWith('placement-')).length, 3);
    assert.ok(thread.evidenceIds.every(id => result.reading.sourceReferences.some(f => f.id === id && f.kind === 'calculated')));
    if (house) assert.ok(thread.placementContext.includes(house));
    else assert.doesNotMatch(thread.placementContext, /House/);
    const reversed = {...chart, facts:[...chart.facts].reverse()};
    assert.deepEqual(buildConnectedNarrative(reversed, result), thread);
  }
});

test('a measured chain requires two distinct close edges and all three cited timed placements', async () => {
  const chart = make('2003-04-10'), result = await natalSynopsis(chart);
  const edgeIds = ['aspect-sun-mars','aspect-sun-pluto'];
  const isolated = {...chart, facts:chart.facts.filter(f => f.kind !== 'pattern' && (f.kind !== 'aspect' || edgeIds.includes(f.id)))};
  assert.equal(buildConnectedNarrative(isolated, result).edges.length, 2);
  const without = id => ({...isolated, facts:isolated.facts.filter(f => f.id !== id)});
  for (const id of [...edgeIds,'placement-sun','placement-pluto']) assert.equal(buildConnectedNarrative(without(id), result), null);
  const single = without(edgeIds[0]);
  const duplicate = single.facts.find(f => f.id === edgeIds[1]);
  assert.equal(buildConnectedNarrative({...single, facts:[...single.facts,duplicate]}, result), null);
  for (const mutate of [
    r => {r.sourceReferences.find(f => f.id === edgeIds[0]).type = 'trine';},
    r => {r.sourceReferences.find(f => f.id === edgeIds[1]).orb += 0.1;},
    r => {r.sourceReferences.find(f => f.body === 'Sun').longitude += 1;},
    r => {r.sourceReferences = r.sourceReferences.filter(f => f.id !== 'placement-mars');},
    r => {r.themes.find(t => t.focusId === edgeIds[1]).evidenceReferences = [edgeIds[1],'placement-sun'];},
  ]) {
    const stale = structuredClone(result);
    mutate(stale.reading);
    assert.equal(buildConnectedNarrative(isolated, stale), null);
  }
  for (const orb of [4,4.0001]) {
    const changed = structuredClone(isolated), updated = structuredClone(result);
    changed.facts.find(f => f.id === edgeIds[0]).orb = orb;
    updated.reading.sourceReferences.find(f => f.id === edgeIds[0]).orb = orb;
    assert.equal(Boolean(buildConnectedNarrative(changed, updated)), orb === 4);
  }
  const missingHouse = without('house-10');
  const partial = buildConnectedNarrative(missingHouse,result);
  assert.doesNotMatch(partial.placementContext, /House 10/);
  assert.ok(!partial.evidenceIds.includes('house-10'));
});

test('the personal shared actor takes precedence over a tighter outer-planet chain', async () => {
  const chart = make('2003-01-01'), result = await natalSynopsis(chart);
  const selected = buildConnectedNarrative(chart,result);
  assert.equal(selected.title, 'Uranus and Saturn meet through the Moon');
  const keep = ['aspect-jupiter-pluto','aspect-mars-jupiter'];
  const outerOnly = {...chart, facts:chart.facts.filter(f => f.kind !== 'pattern' && (f.kind !== 'aspect' || keep.includes(f.id)))};
  const alternative = buildConnectedNarrative(outerOnly,result);
  assert.equal(alternative.edges.length, 2);
  const widestOrb = thread => Math.max(...thread.edges.map(e => chart.facts.find(f => f.id === e.id).orb));
  assert.ok(widestOrb(alternative) < widestOrb(selected));
  const disjoint = {...chart, facts: chart.facts.filter(f => f.kind !== 'pattern' &&
    (f.kind !== 'aspect' || ['aspect-moon-uranus','aspect-mars-jupiter'].includes(f.id)))};
  assert.equal(buildConnectedNarrative(disjoint,result),null);
});
