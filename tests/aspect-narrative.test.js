import { test } from 'node:test';
import assert from 'node:assert/strict';
import {buildAspectNarrative,supportedAspectNarratives,aspectOrbText} from '../public/aspect-narrative.js';
import {pointReading} from '../public/point-reading.js';
import {studyChapters} from '../lib/natal-study.js';
import {calculateNatalChart} from '../lib/natal-chart.js';
import {natalSynopsis} from '../lib/natal-reading.js';
import {buildPersonalNatalPortrait} from '../public/personal-natal-portrait.js';
const context=(a,b)=>[{body:a,id:'placement-'+a.toLowerCase(),sign:'Leo',house:11},{body:b,id:'placement-'+b.toLowerCase(),sign:'Sagittarius',house:3}];
const house=(number,sign)=>({kind:'house',id:'house-'+number,number,sign,label:'House '+number});
const houses=[house(11,'Leo'),house(3,'Sagittarius')];
const aspect=(a,b,type,orb=.8)=>({kind:'aspect',id:'aspect-'+a.toLowerCase()+'-'+b.toLowerCase(),label:a+' '+type+' '+b,bodies:[a,b],type,orb});
test('all 45 unordered pairs cover the 214 potentially available major aspect combinations; no generic fallback for impossible inner-planet separations',()=>{
 assert.equal(Object.keys(supportedAspectNarratives).length,45);
 assert.equal(Object.values(supportedAspectNarratives).flat().length,214);
 const seen=new Set();
 for(const [pair,kinds] of Object.entries(supportedAspectNarratives)){
  const [a,b]=pair.split(' '),members=context(a,b);
  for(const type of kinds){
   const f=aspect(a,b,type),r=buildAspectNarrative(f,members,houses);
   assert.ok(r,pair+' '+type);
   assert.equal(r.paragraphs.length,4);
   const prose=r.paragraphs.join(' ');
   assert.doesNotMatch(prose,/\bundefined\b|\bnull\b|guaranteed|\?/i);
   assert.ok(prose.split(/\s+/).length>=90&&prose.split(/\s+/).length<=280,pair+' '+type);
   assert.ok(r.evidence.houseIds.includes('house-11')&&r.evidence.houseIds.includes('house-3'));
   assert.deepEqual(r.paragraphs,buildAspectNarrative({...f,bodies:[b,a]},[...members].reverse(),houses).paragraphs);
   seen.add(prose);
  }
 }
 assert.equal(seen.size,214);
 for(const [a,b,type] of [['Sun','Mercury','square'],['Sun','Venus','sextile'],['Mercury','Venus','trine']])assert.equal(buildAspectNarrative(aspect(a,b,type),context(a,b),houses),null);
});
test('Mars–Neptune geometry differentiates real interaction: expressive action, deliberate opening, confrontation, friction and blending',()=>{
 const m=context('Mars','Neptune');
 const types=['conjunction','sextile','square','trine','opposition'];
 const r=types.map(t=>buildAspectNarrative(aspect('Mars','Neptune',t),m,houses));
 assert.equal(new Set(r.map(x=>x.paragraphs[0])).size,5);
 assert.equal(new Set(r.map(x=>x.paragraphs[2])).size,5);
 assert.match(r[3].expression,/dance.*music.*sculpture/);
 assert.match(r[3].expression,/ethical or creative cause/);
 assert.match(r[3].expression,/consent/);
 assert.match(r[3].shadow,/carrying responsibilities/);
 const other=buildAspectNarrative(aspect('Mars','Saturn','trine'),context('Mars','Saturn'),houses);
 assert.notEqual(other.expression,r[3].expression);
 assert.notEqual(other.shadow,r[3].shadow);
 assert.doesNotMatch(other.expression,/consent/);
});
test('verified chart context and signs alter the integrated example; withheld or mismatched houses stay absent',()=>{
 const f=aspect('Mars','Neptune','trine'),members=context('Mars','Neptune');
 const known=buildAspectNarrative(f,members,houses);
 const partial=buildAspectNarrative(f,members,[houses[0]]);
 assert.deepEqual(partial.evidence.houseIds,['house-11']);
 assert.doesNotMatch(partial.context,/House 3|everyday learning and communication/);
 const none=buildAspectNarrative(f,members,[]);
 assert.equal(none.evidence.houseIds.length,0);assert.doesNotMatch(none.context,/House \d/);
 const changed=buildAspectNarrative(f,[{...members[0],sign:'Aries',house:1},members[1]],[house(1,'Aries'),houses[1]]);
 assert.notEqual(changed.context,known.context);assert.equal(changed.expression,known.expression);
 assert.equal(buildAspectNarrative({...f,orb:7.5},members,houses),null);
 assert.equal(buildAspectNarrative({...f,type:'quincunx'},members,houses),null);
 assert.equal(buildAspectNarrative(f,[members[0]],houses),null);
 assert.equal(aspectOrbText(1.004),'1.004°');
});
test('Chronosphere, Compass aspect theme and full portrait aside share one original pair narrative',async()=>{
 const chart=calculateNatalChart({date:'2000-01-01',time:'12:00',timeZone:'UTC',coordinates:{latitude:0,longitude:0}});
 const result=await natalSynopsis(chart),portrait=buildPersonalNatalPortrait(chart,result);
 const model={placements:chart.facts.filter(f=>f.kind==='placement'),aspects:chart.facts.filter(f=>f.kind==='aspect')};
 const sectors=chart.facts.filter(f=>f.kind==='house');
 for(const chapter of portrait.chapters.filter(c=>c.aspect)){
  const f=chart.facts.find(item=>item.id===chapter.aspect.id),theme=result.reading.themes.find(item=>item.focusId===f.id);
  const read=pointReading(f,model,sectors,theme);
  assert.deepEqual(read.narrative,chapter.aspect.narrative);
  assert.equal(read.sections.length,0);
  assert.equal(theme.gift,read.narrative[1]);
  assert.ok(theme.alchemy.startsWith(read.narrative[2]));
 }
 const unknown=calculateNatalChart({date:'2000-01-01',time:null,timePrecision:'unknown',timeZone:'UTC'});
 assert.equal(unknown.facts.filter(f=>f.kind==='aspect').length,0);
});
