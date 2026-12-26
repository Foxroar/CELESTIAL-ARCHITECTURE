import {test} from 'node:test';
import assert from 'node:assert/strict';
import {buildPlacementNarrative,westernSignCondition,placementConventionSource} from '../public/placement-narrative.js';
import {pointReading} from '../public/point-reading.js';
const signs='Aries Taurus Gemini Cancer Leo Virgo Libra Scorpio Sagittarius Capricorn Aquarius Pisces'.split(' ');
const planets='Sun Moon Mercury Venus Mars Jupiter Saturn Uranus Neptune Pluto'.split(' ');
const ordinals='first second third fourth fifth sixth seventh eighth ninth tenth eleventh twelfth'.split(' ');
test('all 1,440 verified planet-sign-house combinations are substantial and differentiated original prose',()=>{
 const seen=new Set();
 for(const body of planets)for(const sign of signs)for(let house=1;house<=12;house++){
  const paragraphs=buildPlacementNarrative({body,sign,house},{verifiedHouse:true});
  assert.equal(paragraphs.length,4);
  const prose=paragraphs.join(' ');
  assert.ok(paragraphs[0].startsWith(body+' in '+sign+' in your '+ordinals[house-1]+' house'));
  assert.ok(prose.includes('traditionally ruled by'));
  assert.doesNotMatch(prose,/undefined|null|guaranteed wealth|natural friend|Jyotish|\?/i);
  const length=prose.split(/\s+/).length;
  assert.ok(length>=100&&length<=280,body+' '+sign+' '+house+' '+length);
  seen.add(prose);
 }
 assert.equal(seen.size,1440);
});
test('same sign, different planets and house produce genuinely different expressions without unverified houses',()=>{
 const mars={kind:'placement',body:'Mars',sign:'Leo',house:11,label:'Mars in Leo'};
 const m=buildPlacementNarrative(mars,{verifiedHouse:true}).join(' ');
 assert.match(m,/Mars in Leo in your eleventh house/);
 assert.match(m,/friendships, alliances, shared ambitions/);
 assert.match(m,/Sun.*creative self-expression/);
 assert.match(m,/Pride can turn a disagreement/);
 const second=buildPlacementNarrative({...mars,house:2},{verifiedHouse:true}).join(' ');
 assert.match(second,/money, possessions, self-worth/);
 assert.notEqual(m,second);
 const sun=buildPlacementNarrative({...mars,body:'Sun'},{verifiedHouse:true});
 assert.notEqual(sun[0],buildPlacementNarrative(mars,{verifiedHouse:true})[0]);
 const unknown=buildPlacementNarrative(mars,{verifiedHouse:false}).join(' ');
 assert.doesNotMatch(unknown,/your eleventh house|friendships, alliances, shared ambitions/);
 assert.equal(buildPlacementNarrative({body:'North Node',sign:'Leo'}),null);
 const point=pointReading(mars,{placements:[mars],aspects:[]},[{kind:'house',number:11,sign:'Leo'}],null,{includeConnections:false});
 assert.deepEqual(point.narrative,buildPlacementNarrative(mars,{verifiedHouse:true}));
 assert.equal(point.conventionSource.url,placementConventionSource.url);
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
