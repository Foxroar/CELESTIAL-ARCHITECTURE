import {test} from 'node:test';
import assert from 'node:assert/strict';
import {buildPlacementNarrative,placementNarrativeEvidence,westernSignCondition,placementConventionSource} from '../public/placement-narrative.js';
import {pointReading} from '../public/point-reading.js';
const signs='Aries Taurus Gemini Cancer Leo Virgo Libra Scorpio Sagittarius Capricorn Aquarius Pisces'.split(' ');
const planets='Sun Moon Mercury Venus Mars Jupiter Saturn Uranus Neptune Pluto'.split(' ');
const ordinals='first second third fourth fifth sixth seventh eighth ninth tenth eleventh twelfth'.split(' ');
test('all 1,440 verified planet-sign-house combinations are substantial and differentiated original prose',()=>{
 const seen=new Set();
 for(const body of planets)for(const sign of signs)for(let house=1;house<=12;house++){
  const paragraphs=buildPlacementNarrative({body,sign,house},{verifiedHouse:true});
  assert.equal(paragraphs.length,3);
  const prose=paragraphs.join(' ');
  assert.ok(paragraphs[0].startsWith(body+' in '+sign+' in your '+ordinals[house-1]+' house'));
  const evidence=placementNarrativeEvidence({body,sign,house},{verifiedHouse:true});
  assert.match(evidence.convention,/traditionally ruled by/);
  assert.equal(evidence.passages.length,3);
  assert.ok(evidence.passages.every(p=>p.factors.includes('House '+house)));
  assert.doesNotMatch(prose,/traditionally ruled by|exaltation|detriment/);
  assert.doesNotMatch(prose,/undefined|null|guaranteed wealth|natural friend|Jyotish|\?/i);
  const length=prose.split(/\s+/).length;
  assert.ok(length>=65&&length<=170,body+' '+sign+' '+house+' '+length);
  seen.add(prose);
 }
 assert.equal(seen.size,1440);
});
test('same sign, different planets and house produce genuinely different expressions without unverified houses',()=>{
 const mars={kind:'placement',body:'Mars',sign:'Leo',house:11,label:'Mars in Leo'};
 const m=buildPlacementNarrative(mars,{verifiedHouse:true}).join(' ');
 assert.match(m,/Mars in Leo in your eleventh house/);
 assert.match(m,/friendships, alliances and shared goals/);
 assert.match(placementNarrativeEvidence(mars,{verifiedHouse:true}).convention,/Sun.*creative self-expression/);
 assert.match(m,/Pride can turn a disagreement/);
 const second=buildPlacementNarrative({...mars,house:2},{verifiedHouse:true}).join(' ');
 assert.match(second,/resources, earning and the defense of personal values/);
 assert.notEqual(m,second);
 const sun=buildPlacementNarrative({...mars,body:'Sun'},{verifiedHouse:true});
 assert.notEqual(sun[0],buildPlacementNarrative(mars,{verifiedHouse:true})[0]);
 const unknown=buildPlacementNarrative(mars,{verifiedHouse:false}).join(' ');
 assert.doesNotMatch(unknown,/your eleventh house|friendships, alliances, shared ambitions/);
 assert.equal(buildPlacementNarrative({body:'North Node',sign:'Leo'}),null);
 const point=pointReading(mars,{placements:[mars],aspects:[]},[{kind:'house',number:11,sign:'Leo'}],null,{includeConnections:false});
 assert.deepEqual(point.narrative,buildPlacementNarrative(mars,{verifiedHouse:true}));
 assert.equal(point.conventionSource.url,placementConventionSource.url);
 assert.equal(point.narrativeEvidence.summary,placementNarrativeEvidence(mars,{verifiedHouse:true}).summary);
 assert.ok(placementNarrativeEvidence(mars,{verifiedHouse:false}).passages.every(p=>p.factors.length===1));
});
test('historical Western sign rulership and classical sign dignity flags stay separate from Jyotish friendships and outer planets',()=>{
 assert.equal(westernSignCondition('Mars','Leo').ruler,'Sun');
 assert.equal(westernSignCondition('Mars','Leo').domicile,false);
 assert.equal(westernSignCondition('Mars','Capricorn').exalted,true);
 assert.equal(westernSignCondition('Mars','Cancer').fall,true);
 assert.equal(westernSignCondition('Mars','Taurus').detriment,true);
 assert.equal(westernSignCondition('Mercury','Virgo').domicile,true);
 assert.equal(westernSignCondition('Mercury','Virgo').exalted,true);
 assert.equal(westernSignCondition('Mercury','Pisces').detriment,true);
 assert.equal(westernSignCondition('Mercury','Pisces').fall,true);
 for(const body of ['Uranus','Neptune','Pluto'])for(const sign of signs){
  const condition=westernSignCondition(body,sign);
  assert.ok(!condition.classical&&!condition.domicile&&!condition.exalted&&!condition.detriment&&!condition.fall);
 }
});

test('controlled editorial contrasts alter all house paragraphs, body-specific response and sign-specific integration',()=>{
 const sample=(body,sign,house)=>buildPlacementNarrative({body,sign,house},{verifiedHouse:true});
 const a=sample('Mars','Aquarius',11), b=sample('Mars','Aquarius',7);
 for(let i=0;i<3;i++)assert.notEqual(a[i],b[i]);
 assert.match(a[2],/collaborators shape the outcome/);
 assert.match(b[2],/other person to shape the agreement/);
 const moon=sample('Moon','Aquarius',11),saturn=sample('Saturn','Aquarius',11);
 assert.match(moon[2],/belonging survives/);
 assert.match(saturn[2],/group rule/);
 assert.equal(new Set([a[2],moon[2],saturn[2]]).size,3);
 const cap=sample('Mars','Capricorn',10),can=sample('Mars','Cancer',4);
 assert.match(cap[2],/limits of your time and energy/);
 assert.match(can[2],/hurt or need beneath a defensive impulse/);
 assert.equal((cap.join(' ').match(/sequence of steps/g)||[]).length,1);
 const leo=sample('Mars','Leo',11);
 assert.notEqual(leo[0],a[0]);assert.notEqual(leo[2],a[2]);assert.notEqual(leo[1],a[1]);
 assert.match(leo[2],/credit you receive/);
});

test('Mars eleventh-house manifestations distinguish every sign without changing measured evidence',()=>{
 const examples=signs.map(sign=>buildPlacementNarrative({body:'Mars',sign,house:11},{verifiedHouse:true})[1]);
 assert.equal(new Set(examples).size,12);
 assert.match(examples[4],/confidence.*collective ambition/);
 assert.match(examples[10],/existing rules/);
 assert.match(buildPlacementNarrative({body:'Jupiter',sign:'Cancer',house:9},{verifiedHouse:true})[2],/invitation to grow/);
});
