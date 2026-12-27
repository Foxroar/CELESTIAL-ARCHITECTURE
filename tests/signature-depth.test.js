import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createPatternThemes} from '../lib/pattern-reading.js';
import {findChartPatterns} from '../lib/chart-patterns.js';
import {placementChapter,studyChapters} from '../lib/natal-study.js';
import {placementExpression,houseExpression} from '../public/placement-expression.js';
import {pointReading} from '../public/point-reading.js';

const signs=['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
const referenceIds=['traditional-patterns','traditional-planets','traditional-signs','traditional-houses','traditional-aspects'];
const sources=facts=>[...facts.map(f=>({...f,kind:'calculated'})),...referenceIds.map(id=>({id,kind:'symbolism'}))];
const place=(body,sign,house,degree=3)=>({kind:'placement',id:'placement-'+body.toLowerCase(),body,sign,house,degree,longitude:signs.indexOf(sign)*30+degree,label:body+' in '+sign});
const home=(number,sign)=>({kind:'house',id:'house-'+number,number,sign,label:'House '+number+' in '+sign});
const edge=(left,right,type,orb=.5)=>({kind:'aspect',id:'aspect-'+left+'-'+right,bodies:[left,right],type,orb,label:left+' '+type+' '+right});
const read=(facts,exact=true)=>createPatternThemes(sources([...facts,...findChartPatterns(facts,{birthTimeKnown:exact})]));
const copy=t=>[t.revelation,t.gift,t.shadow,t.blindSpot,t.alchemy].join(' ');
const assertTheme=(t,facts)=>{
  assert.ok(t);assert.ok(t.gift&&t.shadow&&t.alchemy&&t.direction.length&&t.reflection&&t.uncertainty);
  const prose=copy(t);assert.doesNotMatch(prose,/undefined|NaN|\bnull\b/);
  assert.ok(t.evidenceReferences.filter(id=>!referenceIds.includes(id)).every(id=>facts.some(f=>f.id===id)));
  assert.ok(t.evidenceReferences.includes('traditional-patterns'));
};
test('every sign and verified house creates distinct concentrated meaning, actual members and a vivid example',()=>{
  const gifts=new Set(),shadows=new Set(),examples=new Set(),houseExamples=new Set();
  for(const sign of signs){
    const facts=[place('Sun',sign,8,1),place('Mercury',sign,8,15),place('Venus',sign,8,27),home(8,sign)];
    const patterns=findChartPatterns(facts,{birthTimeKnown:true});
    const t=read(facts)[0];assertTheme(t,[...facts,...patterns]);
    for(const member of ['Sun','Mercury','Venus'])assert.ok(t.revelation.includes(member));
    assert.ok(t.revelation.includes(sign));assert.match(t.revelation,/verified House 8/);
    assert.ok(t.alchemy.includes(placementExpression.Sun[sign])&&t.alchemy.includes(placementExpression.Mercury[sign]));
    gifts.add(t.gift);shadows.add(t.shadow);examples.add(t.alchemy);
  }
  assert.equal(gifts.size,12);assert.equal(shadows.size,12);assert.equal(examples.size,12);
  for(let i=1;i<=12;i++){
    const facts=[place('Sun','Scorpio',i,1),place('Mercury','Scorpio',i,14),place('Venus','Scorpio',i,28),home(i,'Scorpio')];
    const t=read(facts)[0];assert.ok(t.revelation.includes('House '+i));houseExamples.add(t.alchemy);
  }
  assert.equal(houseExamples.size,12);
});
test('Scorpio depth adapts to actual bodies; sign concentration without birth time never introduces house or conjunction',()=>{
  const make=(bodies)=>bodies.map((b,i)=>place(b,'Scorpio',undefined,[1,15,28][i]));
  const a=read(make(['Sun','Mercury','Venus']),false)[0],b=read(make(['Moon','Mars','Saturn']),false)[0];
  for(const t of [a,b]){
    assert.match(t.revelation,/trust, power and vulnerability/);
    assert.match(t.shadow,/certainty/);assert.doesNotMatch(copy(t),/House \d|°/);
    assert.match(t.revelation,/not a claim that the planets form a close conjunction/);
  }
  assert.notEqual(a.gift,b.gift);assert.notEqual(a.alchemy,b.alchemy);
  assert.match(a.alchemy,/Mercury/);assert.match(b.alchemy,/Mars/);
  assert.doesNotMatch(copy(a),/Saturn/);assert.doesNotMatch(copy(b),/Mercury/);
});
test('exact figures retain distinction between friction, ease and converging relationships',()=>{
  const sameBodies=[place('Sun','Aries'),place('Moon','Cancer'),place('Mars','Libra')];
  const t=read([...sameBodies,edge('Sun','Moon','square'),edge('Moon','Mars','square'),edge('Sun','Mars','opposition')])[0];
  const g=read([...sameBodies,edge('Sun','Moon','trine'),edge('Moon','Mars','trine'),edge('Sun','Mars','trine')])[0];
  assert.match(t.revelation,/opposition.*square Moon/);assert.match(g.revelation,/continuous circuit/);
  assert.notEqual(t.gift,g.gift);assert.notEqual(t.shadow,g.shadow);assert.notEqual(t.alchemy,g.alchemy);
  const hub=read([...sameBodies,edge('Sun','Moon','sextile',.23),edge('Sun','Mars','square',1.05)])[0];
  assert.match(hub.revelation,/sextile.*Moon.*square.*Mars/);
  assert.match(hub.gift,/0\.23° orb/);
  const four=[...sameBodies,place('Venus','Capricorn'),edge('Sun','Moon','square'),edge('Moon','Mars','square'),edge('Sun','Mars','opposition'),edge('Sun','Venus','square'),edge('Venus','Mars','square'),edge('Moon','Venus','opposition')];
  const cross=read(four)[0];
  assert.match(cross.revelation,/Two measured oppositions.*four squares/);
  assert.ok(cross.alchemy.includes('axes'));
});
test('all planetary sign and house expressions enrich the existing placement chapter, with conditional wording',()=>{
  for(const [body,signMap] of Object.entries(placementExpression)){
    for(const [sign,expression] of Object.entries(signMap)){
      for(let house=1;house<=12;house++){
        const fact=place(body,sign,house);
        const exact=placementChapter({...fact,kind:'calculated'},sources([fact,home(house,sign)]));
        assert.ok(exact.revelation.includes(expression));assert.ok(exact.revelation.includes(houseExpression[body][house-1]));
        assert.ok(exact.evidenceReferences.includes('house-'+house));
      }
      const fact=place(body,sign,undefined);
      const approximate=placementChapter({...fact,house:undefined,kind:'calculated'},sources([fact]));
      assert.ok(approximate.revelation.includes(expression));assert.doesNotMatch(approximate.revelation,/House \d/);
      assert.ok(!approximate.evidenceReferences.some(id=>id.startsWith('house-')));
    }
  }
});
test('major aspect themes distinguish the five relationship types and cite both placement and house facts',()=>{
  const sun=place('Sun','Aries',1),moon=place('Moon','Cancer',4),facts=[sun,moon,home(1,'Aries'),home(4,'Cancer')];
  const prose=new Set();
  for(const type of ['conjunction','sextile','square','trine','opposition']){
    const connection=edge('Sun','Moon',type);
    const all=sources([...facts,connection]);
    const theme=studyChapters(all).find(t=>t.focusId===connection.id);
    assert.ok(theme);assert.match(theme.revelation,/verified houses 1 and 4/);
    assert.ok(theme.evidenceReferences.includes('house-1')&&theme.evidenceReferences.includes('house-4'));
    assert.ok(theme.alchemy.includes(placementExpression.Sun.Aries)&&theme.alchemy.includes(placementExpression.Moon.Cancer));
    prose.add(copy(theme));
    const point=pointReading(connection,{placements:[sun,moon]},[],theme);
    assert.match(point.intro,/Sun in Aries.*Moon in Cancer/);
  }
  assert.equal(prose.size,5);
});
test('house-cluster reading requires actual shared verified house, not merely a pattern label',()=>{
  // Synthetic non-Whole-Sign grouping exercises the existing house-cluster branch.
  const facts=[place('Sun','Aries',1),place('Moon','Taurus',1),place('Mercury','Gemini',1),home(1,'Aries')];
  const theme=read(facts)[0];assert.match(theme.revelation,/verified House 1/);
  const pattern=findChartPatterns(facts,{birthTimeKnown:true})[0];
  assert.equal(pattern.type,'house-cluster');
  const missing=sources([...facts.filter(f=>f.kind!=='house'),{...pattern,evidenceIds:pattern.evidenceIds.filter(id=>id!=='house-1')}]);
  assert.deepEqual(createPatternThemes(missing),[]);
});
test('card remains source-based, unavailability transparent and no exercises in chart signatures',()=>{
  const js=readFileSync(new URL('../public/chart-signatures.js',import.meta.url),'utf8');
  for(const label of ['Potential strength','When overextended','How it may express itself'])assert.ok(js.includes(label));
  assert.match(js,/fuller symbolic reading is unavailable/);
  assert.doesNotMatch(js,/card\.theme\.(?:direction|reflection)/);
});

test('a third or fourth stellar member changes active contributions and constructive interaction, not merely labels',()=>{
 const base=[place('Sun','Scorpio',8,1),place('Moon','Scorpio',8,14),home(8,'Scorpio')];
 const trio=read([...base,place('Mercury','Scorpio',8,26)])[0];
 const changed=read([...base,place('Saturn','Scorpio',8,26)])[0];
 const quartet=read([...base,place('Mercury','Scorpio',8,23),place('Saturn','Scorpio',8,29)])[0];
 assert.notEqual(trio.gift,changed.gift);
 assert.notEqual(trio.alchemy,changed.alchemy);
 assert.notEqual(trio.alchemy,quartet.alchemy);
 for(const member of ['Sun','Moon','Mercury','Saturn']){
  assert.ok(quartet.gift.includes('('+member+')'));
  assert.ok(quartet.alchemy.includes(placementExpression[member].Scorpio));
 }
 assert.doesNotMatch(trio.alchemy,/Saturn/);
 assert.match(changed.alchemy,/Saturn/);
});
test('same sign concentration distinguishes measured internal conjunctions and never invents a missing edge',()=>{
 const facts=[place('Sun','Scorpio',8,2),place('Moon','Scorpio',8,2.005),place('Mercury','Scorpio',8,22),home(8,'Scorpio')];
 const conjunction=edge('Sun','Moon','conjunction',.005);
 const measured=read([...facts,conjunction])[0],unmeasured=read(facts)[0];
 assert.match(measured.revelation,/Sun–Moon \(<0\.01° orb\)/);
 assert.ok(measured.evidenceReferences.includes(conjunction.id));
 assert.doesNotMatch(measured.revelation,/Mercury–/);
 assert.match(unmeasured.revelation,/not a claim that the planets form a close conjunction/);
 const unknown=read([...facts,conjunction],false)[0];
 assert.doesNotMatch(copy(unknown),/°|verified House \d/);
 assert.ok(!unknown.evidenceReferences.includes(conjunction.id));
});
test('cross and trine narratives reflect every participant and change when one member changes',()=>{
 const make=(last)=>{
  const facts=[place('Sun','Aries'),place('Moon','Cancer'),place('Mars','Libra'),place(last,'Capricorn')];
  return read([...facts,edge('Sun','Moon','square'),edge('Moon','Mars','square'),edge('Sun','Mars','opposition'),edge('Sun',last,'square'),edge(last,'Mars','square'),edge('Moon',last,'opposition')])[0];
 };
 const venus=make('Venus'),saturn=make('Saturn');
 assert.notEqual(venus.alchemy,saturn.alchemy);
 for(const member of ['Sun','Moon','Mars','Saturn'])assert.ok(saturn.alchemy.includes('('+member+')'));
 assert.doesNotMatch(saturn.alchemy,/Venus/);
});

test('a situated Grand Cross connects two verified house axes and cites the house facts it uses',()=>{
 const base=[place('Sun','Aries',1),place('Moon','Cancer',4),place('Mars','Libra',7),place('Saturn','Capricorn',10),home(1,'Aries'),home(4,'Cancer'),home(7,'Libra'),home(10,'Capricorn')];
 const edges=[edge('Sun','Mars','opposition'),edge('Moon','Saturn','opposition'),edge('Sun','Moon','square'),edge('Moon','Mars','square'),edge('Sun','Saturn','square'),edge('Saturn','Mars','square')];
 const t=read([...base,...edges])[0];
 assert.match(t.alchemy,/public responsibility.*home and family/);
 assert.match(t.alchemy,/close partnership/);
 for(const n of [1,4,7,10])assert.ok(t.evidenceReferences.includes('house-'+n));
 assert.doesNotMatch(t.alchemy,/Sun may .*your|Mars may .*your/);
 const noHouses=read([...base.filter(f=>f.kind!=='house'),...edges])[0];
 assert.doesNotMatch(noHouses.alchemy,/public responsibility.*home and family/);
 assert.ok(!noHouses.evidenceReferences.some(id=>id.startsWith('house-')));
});
