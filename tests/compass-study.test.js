import { test } from 'node:test';
import { measuredAspectNarrativeFromReading } from '../public/aspect-narrative.js';
import assert from 'node:assert/strict';
import { compassInscription, compassStudy, compassEvidence } from '../public/compass-study.js';
import { calculateNatalChart } from '../lib/natal-chart.js';
import { pointReading } from '../public/point-reading.js';
import { buildPersonalNatalPortrait } from '../public/personal-natal-portrait.js';
import { chartSignatureCards } from '../public/chart-signatures.js';
import { findChartPatterns } from '../lib/chart-patterns.js';
import { createPatternThemes } from '../lib/pattern-reading.js';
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
    }else if(study.personal){
      assert.ok(study.groups.every(({narrative,items})=>narrative.length>40 && items.length===0));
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

const position=(body,sign,house)=>({id:'placement-'+body.toLowerCase(),kind:'placement',body,sign,house,label:body+' in '+sign});
const sector=(number,sign)=>({id:'house-'+number,kind:'house',number,sign,label:'House '+number+' in '+sign});
const cited=facts=>facts.map(fact=>({...fact,kind:'calculated'}));
const prose=study=>study.groups.map(({narrative})=>narrative);
const joinPlacement=([strength,shadow,integration])=>[strength,[shadow,integration].filter(Boolean).join(' ')];

test('planetary Compass copy preserves the shared chart and Portrait interpretation across every sign and house', async () => {
  const signs = ['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
  for (const body of ['Sun','Moon','Mercury','Venus','Mars','Jupiter','Saturn','Uranus','Neptune','Pluto']) {
    for (const sign of signs) for (let house=1; house<=12; house++) {
      const fact=position(body,sign,house), verified=sector(house,sign), refs=cited([fact,verified]);
      const theme={focusId:fact.id,evidenceReferences:refs.map(({id})=>id)};
      const study=compassStudy(theme,{sourceReferences:refs});
      const chart=pointReading(fact,{placements:[fact]},[verified],theme);
      assert.deepEqual(joinPlacement(prose(study)),[chart.narrative.slice(0,2).join(' '),chart.narrative[2]]);
      assert.ok(study.groups.every(({narrative,items})=>narrative && !items.length));
      assert.ok(study.convention);
    }
  }
  const chart=calculateNatalChart(birth), result=await natalSynopsis(chart);
  const portrait=buildPersonalNatalPortrait(chart,result);
  const mercury=portrait.chapters.find(({id})=>id==='placement-mercury');
  assert.deepEqual(joinPlacement(prose(compassStudy(mercury.theme,result.reading))),
    [mercury.narrative.slice(0,2).join(' '),mercury.narrative[2]]);
});

test('placement examples change with sign and house, and a mismatched house is withheld',()=>{
  const study=(sign,house,houseSign=sign)=>{
    const fact=position('Venus',sign,house);
    const refs=cited([fact,...(house?[sector(house,houseSign)]:[])]);
    return {theme:{focusId:fact.id,evidenceReferences:refs.map(({id})=>id)},reading:{sourceReferences:refs}};
  };
  const render=fixture=>compassStudy(fixture.theme,fixture.reading);
  const base=render(study('Taurus',4));
  const shift=render(study('Taurus',11));
  const contrast=render(study('Aries',11));
  assert.notDeepEqual(prose(base),prose(shift));
  assert.notDeepEqual(prose(shift),prose(contrast));
  const mismatch=study('Taurus',4,'Virgo');
  assert.deepEqual(prose(render(mismatch)),prose(render(study('Taurus'))));
  assert.doesNotMatch(compassInscription(mismatch.theme,mismatch.reading).lines.join(' '),/House 4/);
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

test('signature perspectives reuse the calculated figure, including its actual apex and changed roles',()=>{
  const figure=(apex,rotated=false)=>{
    const legs=['Sun','Moon','Mars'].filter(body=>body!==apex);
    const members=[{...position(legs[0],'Aries'),longitude:1},
      {...position(apex,'Cancer'),longitude:91}, {...position(legs[1],'Libra'),longitude:181}];
    const edge=(type,a,b)=>({id:'aspect-'+[a,b].sort().join('-'),kind:'aspect',type,
      bodies:rotated?[b,a]:[a,b],label:a+' '+type+' '+b,orb:.5});
    const facts=[...members,edge('opposition',...legs),...legs.map(body=>edge('square',apex,body))];
    const patterns=findChartPatterns(facts,{birthTimeKnown:true});
    const reading={sourceReferences:cited([...facts,...patterns])};
    reading.themes=createPatternThemes(reading.sourceReferences);
    const theme=reading.themes.find(t=>t.title.startsWith('T-square'));
    const card=chartSignatureCards({facts:[...facts,...patterns],birthTimeKnown:true},{status:'ready',reading}).find(c=>c.id===theme.focusId);
    const study=compassStudy(theme,reading);
    assert.deepEqual(prose(study),[card.theme.revelation+' '+card.theme.gift,card.theme.shadow,card.theme.alchemy]);
    assert.ok(study.groups.every(({items})=>!items.length));
    return prose(study);
  };
  const cancerApex=figure('Moon');
  assert.match(cancerApex[0],/Both square Moon/);
  const reversed=figure('Moon',true);
  assert.match(reversed[0],/Both square Moon/);
  assert.match(reversed[1],/Pressure on Moon/);
  assert.match(reversed[2],/two measured squares make Moon a possible outlet/);
  const sunApex=figure('Sun');
  assert.match(sunApex[0],/Both square Sun/);
  assert.notEqual(sunApex[2],cancerApex[2]);
});
