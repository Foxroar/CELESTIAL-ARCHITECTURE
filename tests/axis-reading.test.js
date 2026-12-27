import { test } from 'node:test';
import assert from 'node:assert/strict';
import { angleTheme, nodeTheme } from '../lib/axis-reading.js';
import { calculateNatalChart, oppositeAngle } from '../lib/natal-chart.js';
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
  const ids=['ascendant','midheaven','descendant','imum-coeli','mean-lunar-node-axis'];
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
  assert.ok(ids.slice(0,4).every(id=>!result.reading.themes.some(t=>t.focusId===id)));
  assert.doesNotMatch(result.reading.themes.find(t=>t.focusId==='mean-lunar-node-axis').axisEvidence,/Whole Sign House/);
});

// Antipodes of the independent Swiss Ephemeris ASC/MC references in natal.test.js.
// Allow the same 0.002° ephemeris tolerance, but only 1e-10° arithmetic error.
test('tropical DSC and IC use the actual horizon and meridian, independent of Whole Sign cusps', async () => {
  const polar = { date: '2024-04-08', time: '18:15', timeZone: 'UTC',
    coordinates: { latitude: 69.6492, longitude: 18.9553 } };
  for (const [input, dsc, ic] of [[birth, 204.2661892, 99.6110878], [polar, 20.0020910, 307.7872136]]) {
    const chart = calculateNatalChart(input);
    const { reading } = await natalSynopsis(chart);
    const fact = id => chart.facts.find(f => f.id === id);
    assert.equal(chart.facts.filter(f => f.kind === 'angle').length, 4);
    for (const [id, parent, expected] of [['descendant', 'ascendant', dsc], ['imum-coeli', 'midheaven', ic]]) {
      const endpoint = fact(id);
      assert.equal(endpoint.kind, 'angle');
      assert.equal(endpoint.derivedFrom, parent);
      assert.equal(endpoint.requiresBirthTime, true);
      assert.ok(Math.abs(endpoint.longitude - expected) < .002);
      assert.ok(Math.abs(Math.abs(endpoint.longitude - fact(parent).longitude) - 180) < 1e-10);
      assert.equal(endpoint.degree, endpoint.longitude % 30);
      assert.equal(endpoint.house, undefined);
      const theme = reading.themes.find(t => t.focusId === id);
      assert.ok(theme.evidenceReferences.includes(parent) && theme.evidenceReferences.includes(id));
      assert.ok(theme.axisEvidence.includes(fact(parent).label) && theme.axisEvidence.includes(endpoint.label));
      assert.ok(!theme.evidenceReferences.some(ref => /^(house-|aspect-)/.test(ref)));
      assert.equal(theme.development[0].factId, id);
      assert.ok(!theme.development.some(d => d.factId === parent));
      assert.doesNotMatch(paragraphs(theme).join(' '), /\?|\bhouse\b|\bconjunct/i);
    }
    if (input === polar) {
      assert.equal(chart.houseSystem, 'Whole Sign');
      assert.deepEqual(['midheaven','house-10','imum-coeli','house-4'].map(id => fact(id).sign),
        ['Leo','Cancer','Aquarius','Capricorn']);
    }
  }
});

test('opposite endpoints preserve sign boundaries and wrap at 360 degrees', () => {
  for (const [longitude, sign, target, opposite] of [
    [0, 'Aries', 180, 'Libra'], [29.999999, 'Aries', 209.999999, 'Libra'],
    [30, 'Taurus', 210, 'Scorpio'], [179.99999999999997, 'Virgo', 359.99999999999994, 'Pisces'],
    [180, 'Libra', 0, 'Aries'], [180.000001, 'Libra', .000001, 'Aries'],
    [359.999999, 'Pisces', 179.999999, 'Virgo'],
  ]) {
    for (const id of ['ascendant','midheaven']) {
      const point = oppositeAngle({ id, kind: 'angle', requiresBirthTime: true, longitude, sign, degree: longitude % 30 });
      assert.equal(point.sign, opposite);
      assert.ok(point.longitude >= 0 && point.longitude < 360 && Math.abs(point.longitude - target) < 1e-10);
      assert.ok(Math.abs(point.degree - longitude % 30) < 1e-10);
    }
  }
});

test('unresolved time, missing or invalid coordinates and unavailable parent cannot supply a derived angle', () => {
  const repeated = { ...birth, date:'2023-11-05', time:'01:30', timeZone:'America/New_York' };
  assert.throws(() => calculateNatalChart(repeated), { code: 'repeated-time' });
  assert.throws(() => calculateNatalChart({ ...birth, coordinates: { latitude: 10 } }), /coordinates/);
  for (const coordinates of [undefined, { latitude:90, longitude:0 }]) {
    const chart = calculateNatalChart({ ...birth, coordinates });
    assert.ok(!chart.facts.some(f => f.kind === 'angle'));
  }
  for (const parent of [undefined, house(4,'Cancer'), house(7,'Libra'), { ...angle('ascendant','Aries'), requiresBirthTime:true }]) {
    assert.equal(oppositeAngle(parent), null);
  }
});

test('each opposite reading needs its own measured parent and follows the verified ruler and sign', () => {
  const sources = [placement('Venus','Pisces'), placement('Mars','Aquarius')];
  for (const id of ['ascendant','midheaven']) {
    const examples = [10,190].map(longitude => {
      const parent = { ...angle(id, longitude === 10 ? 'Aries' : 'Libra'), requiresBirthTime: true, longitude };
      const point = { ...oppositeAngle(parent), kind: 'calculated' };
      assert.equal(angleTheme(point, sources), null);
      assert.equal(angleTheme({ ...point, longitude: point.longitude + .1 }, [parent]), null);
      assert.equal(angleTheme({ ...point, derivedFrom: 'house-4' }, [parent, house(4, parent.sign)]), null);
      assert.doesNotMatch(angleTheme(point, [parent]).gift, /Mars|Venus/);
      return angleTheme(point, [parent, ...sources]);
    });
    assert.match(examples[0].gift, /Venus in Pisces/);
    assert.match(examples[1].gift, /Mars in Aquarius/);
    assert.notEqual(examples[0].shadow, examples[1].shadow);
    assert.notEqual(examples[0].alchemy, examples[1].alchemy);
    assert.match(examples[0].revelation, id === 'ascendant' ? /partner/ : /rooted in private/);
  }
});
