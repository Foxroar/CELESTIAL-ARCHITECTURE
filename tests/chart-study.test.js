import { test } from 'node:test';
import assert from 'node:assert/strict';
import { findChartPatterns } from '../lib/chart-patterns.js';
import { compareNatalCharts } from '../lib/synastry.js';
import { buildSynastryReading } from '../public/synastry-reading.js';
const a={date:'2000-01-01',time:'12:00',timeZone:'UTC',coordinates:{latitude:51.5,longitude:0}};
const b={date:'1996-04-18',time:'08:20',timeZone:'America/Toronto',coordinates:{latitude:43.65,longitude:-79.38}};

test('stellium convention preserves membership and never implies conjunction or common house',()=>{
 const points=['Sun','Mercury','Venus','Uranus'].map((body,i)=>({id:'placement-'+body.toLowerCase(),kind:'placement',body,sign:'Scorpio',house:i===0?1:2,label:body+' in Scorpio'}));
 const figures=findChartPatterns([...points,{id:'house-1',kind:'house',number:1},{id:'house-2',kind:'house',number:2}]);
 assert.equal(figures[0].label,'Scorpio stellium'); assert.equal(figures[0].house,undefined);
 assert.equal(figures[0].bodies.length,4); assert.equal(figures[0].aspectIds.length,0);
 assert.match(figures[0].definition,/does not establish a conjunction/);
 assert.equal(findChartPatterns(points.slice(0,2)).length,0);
 assert.equal(findChartPatterns(points.slice(0,3))[0].bodies.length,3);
});

test('connected synastry uses validated contacts and preserves directional overlay references',async()=>{
 const comparison=await compareNatalCharts([a,b]);
 const reading=buildSynastryReading(comparison);
 assert.ok(reading.paragraphs.length>=4 && reading.summary.length>=2);
 const allowed=new Set([...comparison.aspects,...comparison.overlays,...comparison.profiles.flatMap(p=>[...p.points,...p.houses])].map(f=>f.id));
 assert.ok(reading.sources.every(({id})=>allowed.has(id)));
 const overlays=reading.sources.filter(({pointId})=>pointId);
 assert.equal(overlays.length,2);
 assert.ok(overlays.some(({pointId,houseId})=>pointId.startsWith('A-')&&houseId.startsWith('B-')));
 assert.ok(overlays.some(({pointId,houseId})=>pointId.startsWith('B-')&&houseId.startsWith('A-')));
 assert.doesNotMatch(JSON.stringify(reading),/undefined/);
 const reversed=buildSynastryReading(await compareNatalCharts([b,a]));
 assert.notDeepEqual(reading.paragraphs,reversed.paragraphs);
 const unknown=await compareNatalCharts([{...a,time:null},b]);
 assert.equal(buildSynastryReading(unknown),null);
 const noHouses=buildSynastryReading(await compareNatalCharts([{...a,coordinates:undefined},{...b,coordinates:undefined}]));
 assert.match(noHouses.paragraphs.join(' '),/house overlays are unavailable/);
});
