import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculateNatalChart } from '../lib/natal-chart.js';
import { natalSynopsis } from '../lib/natal-reading.js';
import { buildPersonalNatalPortrait } from '../public/personal-natal-portrait.js';
const input={date:'2000-01-01',time:'12:00',timeZone:'America/New_York',coordinates:{latitude:27.5885,longitude:-80.3923}};
test('the continuous portrait keeps calculated facts and traditional source references', async ()=>{
  const chart=calculateNatalChart(input), result=await natalSynopsis(chart), report=buildPersonalNatalPortrait(chart,result);
  assert.deepEqual(report.chapters.map(x=>x.name),['Ascendant','Sun','Moon','Mercury','Venus','Mars','Jupiter','Saturn','Uranus','Neptune','Pluto','North Node']);
  for(const chapter of report.chapters){
    const fact=chart.facts.find(x=>x.id===chapter.id), point=fact.north??fact;
    assert.equal(chapter.sign,point.sign);
    assert.equal(chapter.house,point.house??null);
    assert.ok(chapter.degree.includes('°')&&chapter.overview&&chapter.opportunity&&chapter.approach);
    assert.equal(Boolean(chapter.houseText),Boolean(chapter.house));
    if(chapter.houseText)assert.ok(chapter.houseText.startsWith('House '+chapter.house+' concerns '));
    assert.ok(chapter.evidence.some(x=>x.id===fact.id));
    if(chapter.aspect){
      assert.ok(chart.facts.some(x=>x.kind==='aspect'&&x.label===chapter.aspect.label&&x.bodies.includes(chapter.name)));
      assert.ok(chapter.evidence.some(x=>x.label===chapter.aspect.label));
    }
  }
});
test('unknown and approximate time report never invents degrees, houses, angles or aspects', async ()=>{
  for(const partial of [{time:null,timePrecision:'unknown'},{time:'12:00',timePrecision:'approximate'}]){
    const chart=calculateNatalChart({...input,...partial}), result=await natalSynopsis(chart), report=buildPersonalNatalPortrait(chart,result);
    assert.ok(report.chapters.length);
    assert.ok(report.chapters.every(c=>!c.degree&&!c.house&&!c.houseText&&!c.aspect&&!['Ascendant','North Node'].includes(c.name)));
  }
});
test('two different charts cannot silently share the same report facts', async ()=>{
  const chartA=calculateNatalChart(input), chartB=calculateNatalChart({...input,date:'1996-04-18',time:'08:20'});
  const a=buildPersonalNatalPortrait(chartA,await natalSynopsis(chartA)),b=buildPersonalNatalPortrait(chartB,await natalSynopsis(chartB));
  assert.notEqual(a.chapters.find(x=>x.name==='Sun').sign,b.chapters.find(x=>x.name==='Sun').sign);
  assert.notEqual(a.chapters.find(x=>x.name==='Sun').overview,b.chapters.find(x=>x.name==='Sun').overview);
  assert.equal(buildPersonalNatalPortrait(chartA,{status:'limited'}),null);
});

test('individual planet readings use identical narrative in Chronosphere and portrait; angles and nodes stay distinct',async()=>{
 const {pointReading}=await import('../public/point-reading.js');
 const chart=calculateNatalChart(input),report=buildPersonalNatalPortrait(chart,await natalSynopsis(chart));
 const model={placements:chart.facts.filter(f=>f.kind==='placement'),aspects:chart.facts.filter(f=>f.kind==='aspect')};
 for(const chapter of report.chapters){
   if(['Ascendant','North Node'].includes(chapter.name)){assert.equal(chapter.narrative,null);continue;}
   const actual=chart.facts.find(f=>f.id===chapter.id);
   const article=pointReading(actual,model,chart.facts.filter(f=>f.kind==='house'),chapter.theme,{includeConnections:false});
   assert.deepEqual(chapter.narrative,article.narrative);
   assert.deepEqual(chapter.narrativeEvidence,article.narrativeEvidence);
   assert.ok(chapter.evidence.some(e=>e.id==='traditional-western-rulership'));
 }
 const unknown=calculateNatalChart({...input,time:null,timePrecision:'unknown'});
 const limited=buildPersonalNatalPortrait(unknown,await natalSynopsis(unknown));
 assert.ok(limited.chapters.every(ch=>!ch.narrative[0].includes('in your ')&&!ch.house));
});
