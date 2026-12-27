import { test } from 'node:test';
import assert from 'node:assert/strict';
import { angleTheme, nodeTheme } from '../lib/axis-reading.js';
import { calculateNatalChart } from '../lib/natal-chart.js';
import { natalSynopsis } from '../lib/natal-reading.js';
import { compassStudy } from '../public/compass-study.js';
import { pointReading } from '../public/point-reading.js';

const birth = { date: '2000-01-01', time: '12:00', timeZone: 'UTC',
  coordinates: { latitude: 51.4779, longitude: 0 } };
const angle = (id, sign) => ({ id, sign, kind:'calculated', degree: 10,
  label: (id==='ascendant'?'Ascendant':'Midheaven') + ' in ' + sign, description:'Calculated angle.' });
const placement = (body, sign) => ({ id:'placement-'+body.toLowerCase(), kind:'calculated', body, sign, degree:10, label:body+' in '+sign });
const house = (number, sign) => ({ id:'house-'+number, kind:'calculated', number, sign });
const paragraphs = ({revelation,gift,shadow,alchemy}) => [revelation,gift,shadow,alchemy];

test('supported angles respond to sign and measured ruler while keeping distinct roles', () => {
  const sources=[placement('Mars','Aquarius'),placement('Venus','Pisces')];
  for (const id of ['ascendant','midheaven']) {
    const aries=angleTheme(angle(id,'Aries'),sources), libra=angleTheme(angle(id,'Libra'),sources);
    assert.match(aries.gift,/Mars in Aquarius/);
    assert.match(libra.gift,/Venus in Pisces/);
    assert.notEqual(aries.alchemy,libra.alchemy);
    assert.doesNotMatch(angleTheme(angle(id,'Aries'),[]).gift,/Mars/);
  }
  assert.match(angleTheme(angle('ascendant','Aries'),sources).gift,/uncertain encounter/);
  assert.match(angleTheme(angle('midheaven','Aries'),sources).gift,/difficult job/);
  for (const id of ['descendant','imum-coeli']) assert.equal(angleTheme(angle(id,'Aries'),sources),null);
});

test('one mean node reading changes with verified arenas and actual contacts', () => {
  const moon=placement('Moon','Leo'), mercury=placement('Mercury','Leo');
  const endpoint=(sign,number)=>({sign,degree:10,house:number,houseId:'house-'+number});
  const axis={id:'mean-lunar-node-axis',kind:'calculated',north:endpoint('Leo',5),south:endpoint('Aquarius',11),
    northConjunctions:[{id:moon.id,orb:0},{id:mercury.id,orb:0.5}]};
  const sources=[house(5,'Leo'),house(11,'Aquarius'),moon,mercury];
  const reading=nodeTheme(axis,sources);
  assert.match(reading.revelation,/shared project.*creative project/);
  assert.match(reading.gift,/Moon is conjunct/);
  const relocated=nodeTheme({...axis,north:endpoint('Leo',10),south:endpoint('Aquarius',4),
    northConjunctions:[{id:mercury.id,orb:0.5}]},[house(10,'Leo'),house(4,'Aquarius'),mercury]);
  assert.match(relocated.revelation,/arrangement at home.*visible responsibility/);
  assert.match(relocated.gift,/Mercury is conjunct/);
  const reversed=nodeTheme({...axis,south:axis.south,north:axis.north,northConjunctions:[...axis.northConjunctions].reverse()},[...sources].reverse());
  assert.deepEqual(reversed,reading);
  const unverified=nodeTheme(axis,[house(5,'Virgo'),house(11,'Pisces')]);
  assert.doesNotMatch(paragraphs(unverified).join(' '),/creative project|shared project|conjunct/);
  assert.doesNotMatch(unverified.axisEvidence,/Whole Sign House/);
  assert.ok(!unverified.evidenceReferences.includes(moon.id));
});

test('chart and Compass agree on calculated angles and the one paired node fact',async()=>{
  const ids=['ascendant','midheaven','mean-lunar-node-axis'];
  const exact=calculateNatalChart(birth);
  const { reading }=await natalSynopsis(exact);
  for(const id of ids){
    const fact=exact.facts.find(f=>f.id===id),theme=reading.themes.find(t=>t.focusId===id);
    const article=pointReading(fact,{},[],theme);
    assert.deepEqual(article.narrative,paragraphs(theme));
    const study=compassStudy(theme,reading);
    assert.deepEqual(study.groups.map(g=>g.narrative),[theme.revelation+' '+theme.gift,theme.shadow,theme.alchemy]);
    assert.ok(study.groups.every(g=>!g.items.length));
  }
  const untimed=[{time:null,timePrecision:'unknown'},{time:'12:00',timePrecision:'approximate'}];
  for(const fields of untimed){
    const chart=calculateNatalChart({...birth,...fields}), result=await natalSynopsis(chart);
    assert.ok(ids.every(id=>!chart.facts.some(f=>f.id===id)&&!result.reading.themes.some(t=>t.focusId===id)));
  }
  const locationless=calculateNatalChart({...birth,coordinates:undefined});
  const result=await natalSynopsis(locationless);
  assert.ok(ids.slice(0,2).every(id=>!result.reading.themes.some(t=>t.focusId===id)));
  assert.doesNotMatch(result.reading.themes.find(t=>t.focusId===ids[2]).axisEvidence,/Whole Sign House/);
});
