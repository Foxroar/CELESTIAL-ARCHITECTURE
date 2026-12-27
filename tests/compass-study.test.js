import { test } from 'node:test';
import { measuredAspectNarrativeFromReading } from '../public/aspect-narrative.js';
import assert from 'node:assert/strict';
import { compassInscription, compassStudy, compassEvidence } from '../public/compass-study.js';
import { calculateNatalChart } from '../lib/natal-chart.js';
import { natalSynopsis } from '../lib/natal-reading.js';

const birth = { date: '1990-01-15', time: '10:30', timeZone: 'UTC', coordinates: { latitude: 51.5, longitude: 0 } };

test('each natal focus exposes connected strengths, challenges and integration without hiding content', async () => {
  const { reading } = await natalSynopsis(calculateNatalChart(birth));
  for (const theme of reading.themes) {
    const study = compassStudy(theme, reading);
    assert.deepEqual(study.groups.map(({ id }) => id), ['strength', 'shadow', 'integration']);
    const aspect=measuredAspectNarrativeFromReading(theme,reading);
    if(aspect){
      assert.deepEqual(study.groups.map(g=>g.narrative),[aspect.paragraphs[0]+' '+aspect.paragraphs[1],aspect.shadow,aspect.context+' '+aspect.integration]);
      assert.ok(study.groups.every(g=>g.items.length===0));
      assert.equal(study.foundations.length,0);
    }else{
      for (const group of study.groups) assert.ok(group.narrative.length + group.items.map(({ text }) => text).join(' ').length > 200, theme.title);
      assert.ok(study.groups[1].narrative.length > 100);
    }
    assert.ok(!JSON.stringify(study).includes('undefined'));
  }
  const a = reading.themes.find(({ focusId }) => focusId === 'aspect-mercury-saturn');
  const b = reading.themes.find(({ focusId }) => focusId === 'aspect-mercury-neptune');
  assert.notDeepEqual(compassStudy(a, reading), compassStudy(b, reading));
  assert.match(compassInscription(a, reading).lines.join(' '), /Saturn.*Orb 5.92°/);
  assert.match(compassInscription(b, reading).lines.join(' '), /Neptune/);
});

test('all ten planets, twelve signs and twelve houses keep their own context in the study', () => {
  const signs = ['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
  for (const body of ['Sun','Moon','Mercury','Venus','Mars','Jupiter','Saturn','Uranus','Neptune','Pluto']) {
    for (const sign of signs) for (let house=1; house<=12; house++) {
      const placement = { id:'p', kind:'calculated', body, sign, house, degree:15, label: `${body} in ${sign}` };
      const theme = { focusId:'p', title:placement.label, evidenceReferences:['p'], gift:'A resource.', shadow:'A cost.', blindSpot:'An overlooked cost.', alchemy:'A balance.', direction:[] };
      const reading = { sourceReferences:[placement, { id:'h',kind:'calculated',number:house,sign,label:`House ${house}` }] };
      const study = compassStudy(theme,reading);
      const foundation = JSON.stringify(study.foundations);
      assert.ok(foundation.includes(body) && foundation.includes(sign) && foundation.includes('House '+house));
      assert.ok(study.groups[0].items.some(({ title }) => title==='A possible strength'));
      assert.ok(study.groups[1].items.some(({ title }) => title==='A possible shadow'));
      assert.ok(study.groups[2].items.some(({ title }) => title==='Integration'));
      assert.ok(!JSON.stringify(study).includes('undefined'));
    }
  }
});

test('unknown time never invents degrees, houses or a decan; illustrations get no calculated inscription', async () => {
  const { reading } = await natalSynopsis(calculateNatalChart({date:'1990-01-15',time:null,timePrecision:'unknown',timeZone:'UTC'}));
  for (const theme of reading.themes) {
    assert.doesNotMatch(compassInscription(theme,reading).lines.join(' '), /°|House \d/);
    assert.ok(!compassStudy(theme,reading).foundations.some(({ title }) => /decan/.test(title)));
  }
  const theme = {title:'Illustration', evidenceReferences:[]};
  assert.deepEqual(compassInscription(theme,{scope:'illustrative', sourceReferences:[]}), {title:'Illustration',lines:[],illustrative:true});
  const fact={id:'p',kind:'calculated',body:'Sun',sign:'Aries',degree:29.99999,label:'Sun in Aries'};
  assert.match(compassInscription({...theme,focusId:'p'},{sourceReferences:[fact]}).lines[0],/29° 59′/);
});

test('synthetic stellium study gives each member a distinct contribution and exact cited positions', () => {
  const bodies = ['Sun','Mercury','Venus','Uranus'];
  const points = bodies.map((body, index) => ({id:'placement-' + body.toLowerCase(), kind:'calculated',
    label:body + ' in Scorpio', body, sign:'Scorpio', house:2, degree:5+index*2}));
  const pattern = {id:'pattern-sign-cluster-scorpio',kind:'calculated',label:'Scorpio concentration',type:'sign-cluster',
    bodies,sign:'Scorpio',house:2};
  const unrelated = {id:'placement-mars',kind:'calculated',label:'Mars in Taurus',body:'Mars',sign:'Taurus',degree:15,house:8};
  const theme = {focusId:pattern.id,title:pattern.label,evidenceReferences:[pattern.id,...points.map(({id})=>id)],
    gift:'A repeated strategy can link several functions.',shadow:'The same assumption can narrow the choices.',blindSpot:'Compare a contrasting approach.',
    alchemy:'Retain what works and test a different response.',direction:['Try one small alternative.'],reflection:'What did you observe?'};
  const reading = {scope:'individual',sourceReferences:[pattern,...points,unrelated]};
  const study = compassStudy(theme,reading);
  const strength = study.groups[0];
  assert.equal(strength.items.filter(({title})=>title==='Scorpio · shared expression').length,1);
  const paragraphs = strength.items.filter(({title})=>/^(Sun|Mercury|Venus|Uranus) in Scorpio · House 2$/.test(title)).map(({text})=>text);
  assert.equal(paragraphs.length,4);
  assert.equal(new Set(paragraphs).size,4);
  assert.equal(study.foundations.length,0,'A stellium is not a two-planet aspect');
  assert.match(study.evidence.map(({label})=>label).join(' '), /Mercury in Scorpio · 7° 00′ · House 2/);
  assert.doesNotMatch(study.evidence.map(({label})=>label).join(' '), /Mars/);
  assert.deepEqual(study.evidence.map(({id})=>id),theme.evidenceReferences);
});

test('precise focus produces three different planet-sign-house leads and no unsupported chart claims', async () => {
  const result = await natalSynopsis(calculateNatalChart(birth));
  const {reading} = result;
  const theme = reading.themes.find(({focusId})=>focusId==='placement-mercury');
  const study = compassStudy(theme,reading);
  assert.ok(study.groups.every(group=> typeof group.lead==='string' && group.lead.length>60));
  assert.equal(new Set(study.groups.map(({lead})=>lead)).size,3);
  const fact=reading.sourceReferences.find(({id})=>id===theme.focusId);
  assert.ok(study.evidence.some(({id,label})=>id===fact.id && label.includes(fact.label) && label.includes('House '+fact.house)));
  assert.ok(study.evidence.every(({id})=>theme.evidenceReferences.includes(id)));
  assert.deepEqual(compassEvidence(theme,{...reading,scope:'illustrative'}),[]);
});
