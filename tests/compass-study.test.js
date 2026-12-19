import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compassInscription, compassStudy } from '../public/compass-study.js';
import { calculateNatalChart } from '../lib/natal-chart.js';
import { natalSynopsis } from '../lib/natal-reading.js';

const birth = { date: '1990-01-15', time: '10:30', timeZone: 'UTC', coordinates: { latitude: 51.5, longitude: 0 } };

test('each natal focus exposes connected strengths, challenges and integration without hiding content', async () => {
  const { reading } = await natalSynopsis(calculateNatalChart(birth));
  for (const theme of reading.themes) {
    const study = compassStudy(theme, reading);
    assert.deepEqual(study.groups.map(({ id }) => id), ['strength', 'shadow', 'integration']);
    for (const group of study.groups) assert.ok(group.narrative.length + group.items.map(({ text }) => text).join(' ').length > 200, theme.title);
    assert.ok(study.groups[1].narrative.length > 100);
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

test('stellium study states shared context once and gives every member a distinct contribution', async () => {
  const { reading } = await natalSynopsis(calculateNatalChart({date:'1979-10-28',time:'04:23',timeZone:'America/New_York',coordinates:{latitude:27.64,longitude:-80.4}}));
  const theme = reading.themes.find(({focusId})=>focusId.startsWith('pattern-sign-cluster'));
  const study = compassStudy(theme,reading);
  const strength = study.groups[0];
  assert.equal(strength.items.filter(({title})=>title==='Scorpio · shared expression').length,1);
  const paragraphs = strength.items.filter(({title})=>/^(Sun|Mercury|Venus|Uranus) in Scorpio · House 2$/.test(title)).map(({text})=>text);
  assert.equal(paragraphs.length,4);
  assert.equal(new Set(paragraphs).size,4);
  assert.ok(paragraphs.every(text=>!text.includes('Expressed through')&&!text.includes('This is the particular resource')));
  assert.equal(study.foundations.length,0,'A stellium is not a two-planet aspect');
});
