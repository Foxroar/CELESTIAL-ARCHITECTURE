import {test} from 'node:test';
import assert from 'node:assert/strict';
import {findChartPatterns} from '../lib/chart-patterns.js';
import {calculateNatalChart,findMajorAspect} from '../lib/natal-chart.js';
import {natalSynopsis} from '../lib/natal-reading.js';
import {chartSignatureCards} from '../public/chart-signatures.js';
import {readFileSync} from 'node:fs';

const signs=['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
const synthetic=(positions)=>{
 const planets=Object.entries(positions).map(([body,longitude])=>({body,longitude,kind:'placement',id:'placement-'+body.toLowerCase(),sign:signs[Math.floor(longitude/30)],label:body+' in '+signs[Math.floor(longitude/30)],degree:longitude%30}));
 const aspects=planets.flatMap((left,i)=>planets.slice(i+1).flatMap(right=>{
  const edge=findMajorAspect(left.longitude,right.longitude);
  return edge?[{...edge,kind:'aspect',id:'aspect-'+left.body+'-'+right.body,bodies:[left.body,right.body],label:left.body+' '+edge.type+' '+right.body}]:[];
 }));
 return [...planets,...aspects];
};
const detect=(facts,birthTimeKnown=true)=>findChartPatterns(facts,{birthTimeKnown});
test('Grand Cross requires all six edges, four squares plus two disjoint oppositions, and suppresses its four component T-squares',()=>{
 const facts=synthetic({Sun:0,Moon:90,Mercury:180,Venus:270});
 const found=detect(facts);const cross=found[0];
 assert.equal(cross.type,'grand-cross');
 assert.equal(new Set(cross.bodies).size,4);
 assert.equal(new Set(cross.aspectIds).size,6);
 const edges=cross.aspectIds.map(id=>facts.find(f=>f.id===id));
 assert.deepEqual(edges.map(e=>e.type).sort(),['opposition','opposition','square','square','square','square']);
 assert.equal(new Set(edges.filter(e=>e.type==='opposition').flatMap(e=>e.bodies)).size,4);
 assert.equal(found.filter(f=>f.type==='t-square').length,0);
 assert.equal(cross.evidenceIds.length,10);
 const missing=facts.filter(f=>f.id!==cross.aspectIds[0]);
 assert.equal(detect(missing).some(f=>f.type==='grand-cross'),false);
});
test('Grand Cross threshold: exact 5° boundary qualifies; 5.01° near-miss does not; unknown and approximate times withhold it',()=>{
 assert.ok(detect(synthetic({Sun:0,Moon:90,Mercury:180,Venus:275})).some(f=>f.type==='grand-cross'));
 const near=synthetic({Sun:0,Moon:90,Mercury:180,Venus:275.01});
 assert.equal(detect(near).some(f=>f.type==='grand-cross'),false);
 const timed=synthetic({Sun:0,Moon:90,Mercury:180,Venus:270});
 assert.equal(detect(timed,false).some(f=>f.type==='grand-cross'),false);
 const malformed=[...timed.filter(f=>f.id!=='placement-venus'),{...timed.find(f=>f.id==='placement-sun')}];
 assert.equal(detect(malformed).some(f=>f.type==='grand-cross'),false);
});
test('standalone T-square and Grand Trine remain available',()=>{
 assert.ok(detect(synthetic({Sun:0,Moon:90,Mercury:180})).some(f=>f.type==='t-square'));
 assert.ok(detect(synthetic({Sun:0,Moon:120,Mercury:240})).some(f=>f.type==='grand-trine'));
});
test('three widely spaced sign members are a concentration, not a conjunction; same house evidence counted once',()=>{
 const planets=synthetic({Sun:1,Moon:14,Mercury:28}).filter(f=>f.kind==='placement').map(f=>({...f,house:1}));
 const house={kind:'house',number:1,id:'house-1',sign:'Aries',label:'House 1 in Aries'};
 const signatures=detect([...planets,house]);
 assert.equal(signatures.length,1);
 const s=signatures[0];
 assert.equal(s.type,'sign-cluster');assert.match(s.label,/stellium/i);assert.deepEqual(s.bodies,['Sun','Moon','Mercury']);
 assert.equal(s.house,1);assert.equal(s.aspectIds.length,0);assert.ok(s.evidenceIds.includes(house.id));assert.match(s.criteria,/not proof of a tight conjunction/);
 const two=detect(planets.slice(0,2));assert.equal(two.some(f=>f.type==='sign-cluster'),false);
 const untimed=detect([...planets,house],false)[0];assert.equal(untimed.house,undefined);assert.match(untimed.criteria,/stable/);
});
test('real public-date synthetic chart yields a Grand Cross and reviewed strength-shadow-integration with exact measured evidence in both report and Chart',async()=>{
 const chart=calculateNatalChart({date:'2000-08-16',time:'12:00',timeZone:'UTC',coordinates:{latitude:0,longitude:0}});
 const cross=chart.facts.find(f=>f.type==='grand-cross');assert.ok(cross);assert.equal(cross.aspectIds.length,6);
 const reading=await natalSynopsis(chart);assert.equal(reading.status,'ready');
 const focus=reading.reading.themes.find(theme=>theme.focusId===cross.id);assert.ok(focus);assert.ok(focus.gift && focus.shadow && focus.alchemy);
 assert.ok(cross.evidenceIds.every(id=>focus.evidenceReferences.includes(id)));
 const card=chartSignatureCards(chart,reading).find(item=>item.id===cross.id);assert.equal(card.members.length,4);assert.equal(card.aspects.length,6);
 assert.ok(card.aspects.every(a=>a.includes('orb')));assert.equal(card.theme.focusId,cross.id);
 for(const timePrecision of ['unknown','approximate']){
  const uncertain=calculateNatalChart({date:'2000-08-16',time:timePrecision==='unknown'?null:'12:00',timePrecision,timeZone:'UTC'});
  const uncertainReading=await natalSynopsis(uncertain);
  assert.ok(uncertain.facts.filter(f=>f.kind==='pattern').every(f=>f.type==='sign-cluster'&&!f.house&&!f.aspectIds.length));
  assert.ok(chartSignatureCards(uncertain,uncertainReading).every(c=>!c.house&&!c.aspects.length&&c.members.every(p=>!p.includes('°'))));
 }
});
test('Chart and Portrait both mount signature cards, preserving measured-fact and Compass navigation',()=>{
 const app=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
 const portrait=readFileSync(new URL('../public/personal-natal-portrait.js',import.meta.url),'utf8');
 assert.match(app,/renderChartSignatures\(\{root:patternPanel, chart, result, openChartReading, traceChartFact\}\)/);
 assert.match(portrait,/renderChartSignatures\(\{root:signatures,chart,result,openChartReading,traceChartFact\}\)/);
});

test('signature geometry exposes exact range, very close convention and overlapping measured evidence',()=>{
 const facts=synthetic({Sun:0,Moon:90.004,Mercury:180,Venus:274});
 const patterns=detect(facts);
 const card=chartSignatureCards({birthTimeKnown:true,facts:[...facts,...patterns]},null).find(c=>c.type==='grand-cross');
 assert.ok(card);
 assert.match(card.geometry,/Tightest orb 0\.00° · widest 4\.00°/);
 assert.ok(card.aspects.some(a=>a.includes('<0.01° orb')));
 assert.match(card.geometry,/Very close/);
 const extra=synthetic({Sun:0,Moon:2,Mercury:15,Venus:120,Mars:240});
 const shared=detect(extra);
 const cards=chartSignatureCards({birthTimeKnown:true,facts:[...extra,...shared]},null);
 assert.ok(cards.some(c=>c.overlap.length>0));
 assert.ok(cards.some(c=>c.type==='sign-cluster'&&c.aspects.some(a=>a.includes('conjunction'))));
 const hidden=chartSignatureCards({birthTimeKnown:false,facts:[...extra,...detect(extra,false)]},null);
 assert.ok(hidden.every(c=>!c.geometry&&!c.aspects.length));
});

test('edge-level close indicator and adaptive precision agree across the 1 degree convention',()=>{
 const facts=synthetic({Sun:0,Moon:91.004,Mercury:180,Venus:271});
 const patterns=detect(facts);
 const card=chartSignatureCards({birthTimeKnown:true,facts:[...facts,...patterns]},null).find(c=>c.type==='grand-cross');
 assert.ok(card);
 assert.ok(card.aspects.some(a=>a.includes('1.004° orb')&&!a.includes('Very close')));
 assert.ok(card.aspects.some(a=>a.includes('Very close')));
 assert.ok(card.aspects.every(a=>!a.includes('1.00° orb')||a.includes('Very close')));
});
