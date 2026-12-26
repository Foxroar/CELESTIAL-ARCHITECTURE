import { placementExpression, houseExpression } from '../public/placement-expression.js';
export const roles = {
  Sun: 'the direction you choose', Moon: 'what helps you feel secure', Mercury: 'how you make sense of things',
  Venus: 'what you value and how you connect', Mars: 'how you act or assert a boundary',
  Jupiter: 'where you seek growth', Saturn: 'the limits and commitments you take seriously',
  Uranus: 'where you seek change or independence', Neptune: 'what you imagine or idealize',
  Pluto: 'how you approach power and renewal',
};
export const signs = {
  Aries: 'acting first and learning through initiative', Taurus: 'building slowly around what feels durable',
  Gemini: 'learning through conversation and comparison', Cancer: 'protecting continuity and belonging',
  Leo: 'giving visible form to what matters', Virgo: 'improving something through careful adjustment',
  Libra: 'weighing perspectives and negotiating balance', Scorpio: 'probing what sits beneath the surface',
  Sagittarius: 'seeking perspective through exploration', Capricorn: 'structuring effort around a long-term aim',
  Aquarius: 'questioning conventions and envisioning alternatives', Pisces: 'responding to the atmosphere and imagining possibilities',
};

// Original editorial synthesis. Labels and house/edge relationships always come
// from calculated facts. Interpretive lenses never create additional chart facts.
const bodyFunctions = {
  Sun:'purpose and self-definition', Moon:'emotional security', Mercury:'thought and communication',
  Venus:'values and affection', Mars:'initiative and boundaries', Jupiter:'growth and belief',
  Saturn:'commitment and restraint', Uranus:'freedom and innovation', Neptune:'ideals and imagination',
  Pluto:'power and renewal',
};
const signDepth = {
  Aries: ['the instinct to meet uncertainty through action','courage that turns an unresolved situation into something concrete','speed can turn a difference of pace into an unnecessary contest','initiative has more force when it can absorb feedback'],
  Taurus: ['the need to give experience a durable foundation','patience that makes values tangible, dependable and worth tending','protecting the known can become more important than protecting what actually matters','stability is strongest when it can change form without losing its purpose'],
  Gemini: ['the search for meaning through comparison and exchange','a flexible intelligence that connects details, viewpoints and possibilities','another explanation can become a substitute for deciding what the evidence supports','curiosity becomes understanding when it stays with one thread long enough to test it'],
  Cancer: ['the need to establish emotional continuity and belonging','a sensitivity to what makes care reciprocal and a place feel like home','protectiveness can preserve an old expectation after the present need has changed','care can hold boundaries without treating every difference as a loss of belonging'],
  Leo: ['the desire to give an inner conviction visible form','creative courage that makes an idea personal, memorable and generous','the response of an audience can become mistaken for the value of the expression','self-expression gains freedom when it can be meaningful without applause'],
  Virgo: ['the drive to make experience more workable through discernment','a fine-grained attention to patterns, exceptions and practical improvements','analysis can become an endless threshold before something is allowed to be good enough','precision is useful when it serves a living purpose rather than demanding perfection'],
  Libra: ['the search for a relationship between apparently competing perspectives','a capacity to recognize the terms on which a fair agreement becomes possible','the appearance of harmony can conceal an unspoken disagreement or preference','balance can make room for a clear difference without sacrificing respect'],
  Scorpio: ['the urge to understand what lies beneath the apparent story, especially around trust, power and vulnerability','depth of attention that can hold complexity, follow an inconsistency and stay present through difficult change','the search for truth can become a demand for certainty; interpretation may grow more intense than the available evidence','discernment becomes richer when depth can coexist with direct questions, chosen vulnerability and a willingness to revise'],
  Sagittarius: ['the impulse to place experience inside a wider meaningful horizon','an ability to connect unfamiliar experiences and renew a sense of possibility','an elegant belief can outrun the particulars or make another viewpoint seem smaller than it is','conviction remains expansive when a counterexample can change the story'],
  Capricorn: ['the drive to give intention a structure that endures','a capacity to turn ambition and responsibility into a sustained commitment','an obligation can become an identity, and an achievement can become the measure of personal worth','discipline can protect the purpose of work without demanding that work consume the person'],
  Aquarius: ['the impulse to see beyond inherited systems and conventions','independent thought that can identify an alternative no one has considered','distance from convention can become distance from the people affected by a new idea','originality becomes contribution when it listens to the lives it intends to improve'],
  Pisces: ['the search for meaning through feeling, imagination and interconnectedness','a receptive imagination that can give language or shape to what is difficult to name','an impression can feel like certainty, or compassion can absorb responsibilities that belong elsewhere','sensitivity has room to flourish when it can distinguish imagination, observation and chosen commitments'],
};
const houseDepth = [
  ['identity, first impressions and personal agency','how experience is approached before it is explained','the need to appear consistent can restrict the freedom to respond differently','authenticity need not mean remaining the same'],
  ['money, possessions, self-defined values and material security','how priorities become time, effort and tangible resources','security can become confused with accumulation or an unchanging measure of worth','a dependable foundation can support rather than dictate a choice'],
  ['everyday communication, immediate surroundings and learning','how observations become conversations and shared understanding','an explanation can substitute for listening to the experience it describes','a useful idea connects careful observation with an exchange that can change it'],
  ['home, family of origin, private life and belonging','what helps a private world feel safe and rooted','loyalty to the familiar can narrow the room for a new need or way of belonging','rootedness can make room for growth without requiring the past to be repeated'],
  ['creativity, play, pleasure and visible personal expression','what deserves expression simply because it matters','recognition can become the condition for allowing a creative impulse to exist','joy and craft can remain worthwhile apart from their reception'],
  ['daily work, habits, upkeep and practical service','how repeated small choices shape a sustainable life','usefulness can become relentless correction or obligation','a steady rhythm can support life without making productivity its measure'],
  ['close partnerships, agreements and one-to-one commitments','how individual needs meet another person’s autonomy','keeping an agreement intact can obscure whether it still represents both voices','mutuality can include candid preferences and room for disagreement'],
  ['trust, shared resources, intimacy and vulnerability','where closeness meets consent, dependence and boundaries','a desire for security can turn into control of an uncertainty that is shared','trust grows more informed when openness remains a choice and agreements stay explicit'],
  ['worldview, belief, higher learning and exploration','how experience can expand or challenge a guiding perspective','certainty in a guiding story can obscure contradictory experience','a meaningful belief can guide while remaining revisable'],
  ['career, public contribution and responsibility','how a private intention becomes visible through commitments','a public role can begin to define worth beyond what that role can reasonably carry','contribution can have structure without becoming the whole identity'],
  ['friendships, networks, community and shared aspirations','how personal capacities contribute to a larger aim','a collective ideal can lose touch with the particular people it affects','a shared vision can remain strong while accommodating individual differences'],
  ['solitude, inner reflection, rest and what is kept private','how private experience is given time and language','withdrawal can preserve an untested interpretation or an unspoken need','a reflective inner life can coexist with direct contact and support'],
];
const briefRoles={Sun:'purpose',Moon:'emotional security',Mercury:'thought',Venus:'values',Mars:'assertion',Jupiter:'growth',Saturn:'commitment',Uranus:'independence',Neptune:'imagination',Pluto:'renewal'};
const list = values => new Intl.ListFormat('en',{style:'long',type:'conjunction'}).format(values);
const symbols = bodies => list(bodies.map(body => bodyFunctions[body]).filter(Boolean));
const role = body => bodyFunctions[body] ?? roles[body];
const expression = fact => placementExpression[fact.body]?.[fact.sign] ?? 'reflect on '+role(fact.body);
const membersOf = (pattern,sources) => (pattern.evidenceIds??[]).map(id=>sources.get(id))
  .filter(f=>f?.body && Object.hasOwn(bodyFunctions,f.body));
const verifiedHouse = (pattern,sources,members) => {
  const house=(pattern.evidenceIds??[]).map(id=>sources.get(id)).find(f=>f?.number===pattern.house&&f.id==='house-'+f.number);
  return house&&houseDepth[house.number-1]&&members.length&&members.every(f=>f.house===house.number)?house:null;
};
const roleScenes = {
  Sun:'deciding what is worth committing to', Moon:'choosing when and how to express a need',
  Mercury:'deciding which explanation the evidence supports', Venus:'weighing what a relationship or exchange is worth',
  Mars:'choosing how directly to act or set a limit', Jupiter:'testing an opportunity or belief',
  Saturn:'deciding what responsibility can be sustained', Uranus:'questioning a familiar arrangement',
  Neptune:'distinguishing an ideal from what is actually known', Pluto:'deciding what to retain and what to release',
};
const signScenes = {
  Aries:'a proposal that needs a first move', Taurus:'a change to a familiar arrangement', Gemini:'a conversation with two plausible explanations',
  Cancer:'an exchange about care or belonging', Leo:'sharing work that matters personally', Virgo:'a task that needs improvement but also a stopping point',
  Libra:'an agreement with competing preferences', Scorpio:'a difficult exchange where trust depends on what can actually be established',
  Sagittarius:'an unfamiliar experience that challenges a belief', Capricorn:'a commitment that will take time to fulfill',
  Aquarius:'an inherited rule that no longer serves its purpose', Pisces:'a vivid impression that still needs a tangible expression',
};
const houseScenes = ['entering a new situation','deciding how to use time or money','clarifying a daily misunderstanding','negotiating a change at home','sharing creative work','adjusting a daily routine','making an agreement with someone close','discussing shared resources or a boundary','examining a belief you have held for years','choosing what public responsibility to take on','contributing to a shared project','giving a private concern room for reflection'];
const edgeKinds = {
  conjunction:'can fuse concerns into one impulse', sextile:'can invite deliberate cooperation',
  square:'can bring competing demands into focus', trine:'can offer a familiar path between capacities',
  opposition:'can reveal two legitimate poles of one choice',
};
// Verified house facts are distinct evidence; do not infer an arena from a body
// or sign, and do not reuse a placement's unverified house attribute.
const houseOf=(member,sources)=>Number.isInteger(member?.house)&&houseDepth[member.house-1]&&
 sources.get('house-'+member.house)?.number===member.house&&sources.get('house-'+member.house)?.kind==='calculated'?member.house:null;
const arenaNames=['in decisions about your independence','with your own resources','in ordinary conversation','at home and with family','in creative work','in daily responsibilities','in a close partnership','around shared resources and trust','in study and beliefs','in public responsibilities','within a community or shared project','away from public expectations'];
const axisScenes={
 '1-7':'making a personal commitment that would change the balance of a close partnership',
 '2-8':'considering a shared investment that would change the resources you can keep as your own',
 '3-9':'deciding whether a new belief should change how you communicate with the people around you',
 '4-10':'accepting a public responsibility that would change the time and energy you can give to home and family',
 '5-11':'bringing a personal creative project into a group with its own expectations',
 '6-12':'making changes to a daily routine that must leave room for private rest and reflection',
};
const axisScene=(pair,sources)=>{
 const numbers=pair.map(m=>houseOf(m,sources)).filter(Boolean).sort((a,b)=>a-b);
 return numbers.length===2?axisScenes[numbers.join('-')]:null;
};
const decisionNeeds={
 Sun:'the direction you genuinely want to take', Moon:'the emotional security you need to preserve',
 Mercury:'what the available information actually supports', Venus:'what would make the exchange valuable and reciprocal',
 Mars:'where you need to act or set a limit', Jupiter:'which possibility deserves room to grow',
 Saturn:'what you can realistically commit to', Uranus:'where a different arrangement would offer more freedom',
 Neptune:'whether an appealing ideal corresponds to the situation', Pluto:'who has influence over the choice and what can be released'
};
const decisionActions={
 Sun:'choose a purpose you can freely stand behind', Moon:'name the need that would make the choice emotionally sustainable',
 Mercury:'clarify the assumption or evidence the decision depends on', Venus:'make the terms reflect what each person actually values',
 Mars:'agree on one concrete action or boundary', Jupiter:'leave room for an opportunity without promising more than you can deliver',
 Saturn:'set a realistic limit on the commitment', Uranus:'test a different arrangement without discarding what still works',
 Neptune:'give the ideal a practical form while checking what is known', Pluto:'make the terms of influence explicit and preserve room to choose'
};
// Use the actual sign style in second person, always in the context of a
// shared choice. The parenthesized actor remains a clear chart reference.
const choice=(member,sources)=>decisionNeeds[member.body]+(houseOf(member,sources)?' '+arenaNames[member.house-1]:'')+' ('+member.body+')';
const response=(member,sources)=>decisionActions[member.body]+(houseOf(member,sources)?' '+arenaNames[member.house-1]:'');
const action=member=>'you may '+expression(member)+' ('+member.body+')';
const scene=(member,sources)=>houseOf(member,sources)?houseScenes[member.house-1]:roleScenes[member.body];
function contextForFigure(members,sources) {
  const placements=members.map(f=>f.body+' in '+f.sign).filter((_,i)=>!!signDepth[members[i].sign]);
  if(!placements.length)return '';
  const houses=members.map(f=>houseOf(f,sources)).filter(Boolean);
  return ' The placements are '+list(placements)+(houses.length===members.length?' (verified houses '+list([...new Set(houses.map(String))])+')':'')+'.';
}
const axisText=(edge,members)=>edge.bodies.map(body=>body+' ('+role(body)+')').join(' opposite ');
const axisNeeds=(edge,byBody,sources)=>list(edge.bodies.map(body=>choice(byBody.get(body),sources)));
function interpretFigure(pattern, sources, members) {
  const edges=(pattern.aspectIds??[]).map(id=>sources.get(id));
  if(!edges.length||edges.some(e=>!e||!Number.isFinite(e.orb)||!edgeKinds[e.type]||!e.bodies?.every(b=>members.some(m=>m.body===b))))return;
  const focus=sources.get(pattern.apexId);
  const [a,b,c]=pattern.bodies;
  const context=contextForFigure(members,sources);
  const rolesOf=edge=>symbols(edge.bodies);
  const byBody=new Map(members.map(f=>[f.body,f]));
  const sceneFor=body=>action(byBody.get(body));
  if(pattern.type==='t-square'){
    const opposition=edges.find(e=>e.type==='opposition');
    if(!opposition||!focus)return;
    const [left,right]=opposition.bodies;
    return {
      revelation:`The measured opposition connects ${rolesOf(opposition)}. Both square ${focus.body} (${role(focus.body)}). This is a tension with an outlet: meeting one need may make the other more pressing, then call for a response through ${focus.body}.${context}`,
      gift:`The difficult coordination of ${role(left)} and ${role(right)} may sharpen your sense of when and how to use ${role(focus.body)}, especially where two reasonable demands cannot both be met immediately.`,
      shadow:`Pressure on ${focus.body} may feel like the whole problem. A quick solution through ${role(focus.body)} can leave the original conflict between ${rolesOf(opposition)} unresolved.`,
      blindSpot:`The most visible pressure may be an effect of the ${left}–${right} opposition, not its cause.`,
      alchemy:`Imagine ${scene(focus,sources)}. The decision pulls between ${choice(byBody.get(left),sources)} and ${choice(byBody.get(right),sources)}. As you consider the first, ${sceneFor(left)}; to protect the other concern, ${sceneFor(right)}. Rather than settle the opposition by silencing either side, the two measured squares make ${focus.body} a possible outlet: ${sceneFor(focus.body)}. A constructive next step is to ${response(focus,sources)} on terms that leave room for both needs.`,
      direction:['Choose one recurring dilemma. Name a legitimate need on each side and try one response through the apex small enough to revise.'],
      reflection:'Where does tension become visible, and where does it begin?',
    };
  }
  if(pattern.type==='grand-cross'){
    const oppositions=edges.filter(e=>e.type==='opposition');
    if(oppositions.length!==2||edges.length!==6)return;
    const [axis1,axis2]=oppositions.map(e=>axisText(e,members));
    const [first,second]=oppositions.map(e=>e.bodies.map(body=>byBody.get(body)));
    const anchor=first[0];
    const situation=axisScene(second,sources)??axisScene(first,sources)??scene(anchor,sources);
    return {
      revelation:`Two measured oppositions, ${axis1} and ${axis2}, are joined by four squares. Each axis describes a distinct negotiation; changing a choice on either axis can affect the other because the squares join them into one structure.${context}`,
      gift:`Balancing ${axisNeeds(oppositions[0],byBody,sources)} can sharpen your awareness of ${axisNeeds(oppositions[1],byBody,sources)}. The strength lies in finding a response that accommodates both negotiations, rather than demanding one perfect answer.`,
      shadow:`A solution that serves ${choice(first[0],sources)} can still create pressure on ${choice(second[0],sources)} or ${choice(second[1],sources)}. Treating every conflict as something to settle simultaneously can turn thoughtful persistence into exhaustion.`,
      blindSpot:'A decision can be right for one axis and still leave the other unattended; progress need not mean all pressures disappear at once.',
      alchemy:`Imagine ${situation}. One negotiation concerns ${choice(first[0],sources)} and ${choice(first[1],sources)}. You might first ${expression(first[0])}, yet the opposition invites you to ${expression(first[1])} before the choice is settled. The other axis makes that decision consequential: ${choice(second[0],sources)} and ${choice(second[1],sources)} both matter. As you weigh it, you may ${expression(second[0])} (${second[0].body}) and reconsider the plan through the impulse to ${expression(second[1])} (${second[1].body}). Because four squares link the two axes, an answer on one can put pressure on the other. The constructive possibility is to ${decisionActions[first[0].body]} and ${decisionActions[first[1].body]}. With that agreement in place, you can ${decisionActions[second[0].body]} and ${decisionActions[second[1].body]}. No single decision has to erase all four demands.`,
      direction:['Map the two competing axes in one situation, then choose a reversible step that gives both sets of concerns some room.'],
      reflection:'What becomes clearer when each axis receives its own attention?',
    };
  }
  if(pattern.type==='grand-trine'){
    return {
      revelation:`Three measured trines form a continuous circuit connecting ${symbols(pattern.bodies)}. One capacity may provide a natural point of entry to the others: the emphasis is on a recurring pattern of ease, not an inevitable talent.${context}`,
      gift:`${a} (${role(a)}) may open a familiar route into ${b} (${role(b)}), while ${c} (${role(c)}) helps sustain the connection. These can strengthen one another without needing constant conscious coordination.`,
      shadow:`The familiar circuit may become self-confirming. Ease in ${symbols(pattern.bodies)} does not guarantee that it is the most suitable response when something requires a different skill.`,
      blindSpot:'What comes readily may remain unrecognized or underdeveloped precisely because little friction calls attention to it.',
      alchemy:`Imagine ${scene(byBody.get(a),sources)}. ${upper(sceneFor(a))}, which may make it easier to consider ${choice(byBody.get(b),sources)}. As that concern becomes clearer, ${sceneFor(b)}, opening room for ${choice(byBody.get(c),sources)}. In turn, ${sceneFor(c)}. The third measured trine links back to ${a}: the experience can feed your original approach rather than leaving the three capacities isolated. Ease becomes useful when you deliberately ${response(byBody.get(c),sources)} instead of treating the familiar response as the only one.`,
      direction:['Use one familiar capacity to begin a task, then deliberately invite a less familiar approach and compare.'],
      reflection:'When does ease give you freedom, and when does it keep you inside a comfortable circuit?',
    };
  }
  if(pattern.type!=='aspect-hub'||!focus)return;
  const partners=edges.map(edge=>({edge,other:edge.bodies.find(body=>body!==focus.body)}));
  const descriptions=partners.map(({edge,other})=>`${edge.type} with ${other} (${role(other)}), which ${edgeKinds[edge.type]}`);
  const closest=partners.slice().sort((a,b)=>a.edge.orb-b.edge.orb)[0];
  return {
    revelation:`Several measured relationships converge on ${focus.body} (${role(focus.body)}): ${descriptions.join('; ')}. Each connection describes a distinct exchange; the shared placement is an entry point, not a verdict about the whole chart.${context}`,
    gift:`Attending to ${role(focus.body)} may clarify its relationship to ${symbols(partners.map(p=>p.other))}. The closest measured edge here is the ${closest.edge.type} with ${closest.other} (${orbLabel(closest.edge.orb)} orb), not proof that it is your most important personal theme.`,
    shadow:`Because different concerns meet at ${focus.body}, a useful response in one relationship might be misplaced in another. ${role(focus.body)} need not solve every question at once.`,
    blindSpot:'The fact that a relationship shares a focal planet does not mean its demands or opportunities are identical.',
    alchemy:`Imagine ${scene(focus,sources)}. ${upper(sceneFor(focus.body))}. ${partners.map(({edge,other})=>{const m=byBody.get(other);const bridge={conjunction:'This close association brings',sextile:'A possible opening lies in',square:'A competing demand comes from',trine:'A more familiar path may involve',opposition:'A different pole of the decision concerns'}[edge.type];return bridge+' '+choice(m,sources)+': '+sceneFor(other)+'.';}).join(' ')} Rather than apply the same response to every relationship, you can ${response(focus,sources)} while accounting for each actual connection.`,
    direction:['Choose two situations involving the shared concern and try a separate, reversible response to each.'],
    reflection:'What changes when the common focal placement is not treated as the whole story?',
  };
}

const upper=value=>value[0].toUpperCase()+value.slice(1);
const actorContribution={
 Sun:'a purpose you can freely endorse',Moon:'a sense of emotional continuity',
 Mercury:'an explanation you can examine',Venus:'a reason for the exchange to feel worthwhile',
 Mars:'a practical action or boundary',Jupiter:'an opening that could support growth',
 Saturn:'a commitment that can be sustained',Uranus:'a workable alternative to an inherited rule',
 Neptune:'an imaginative possibility that can take form',Pluto:'a clearer understanding of who has influence',
};
const actorTransitions={
 Sun:'The purpose of the agreement deserves a closer look:',
 Moon:'The emotional cost of that choice matters too:',
 Mercury:'Before settling the terms, examine the assumption:',
 Venus:'Consider what would make the result valuable to both sides:',
 Mars:'That may call for a concrete action or boundary:',
 Jupiter:'The choice may open a wider possibility:',
 Saturn:'Before committing, consider what the arrangement can sustain:',
 Uranus:'An alternative arrangement may change what is possible:',
 Neptune:'A compelling ideal still has to take a practical form:',
 Pluto:'The ability to make or change the decision also matters:',
};
const actualConjunctions=(pattern,sources,members)=>{
 const names=new Set(members.map(m=>m.body));
 return (pattern.aspectIds??[]).map(id=>sources.get(id)).filter(e=>e?.type==='conjunction'&&Number.isFinite(e.orb)&&e.orb>=0&&e.orb<=5&&e.bodies?.every(b=>names.has(b))).sort((a,b)=>a.orb-b.orb||a.id.localeCompare(b.id));
};
function groupDecision(pattern,sources,members,setting,integration){
 const conjunction=actualConjunctions(pattern,sources,members)[0];
 const primary=conjunction?conjunction.bodies.map(body=>members.find(m=>m.body===body)):members.slice(0,2);
 const [a,b]=primary,rest=members.filter(m=>!primary.includes(m));
 if(!a||!b)return '';
 // The shared situation supplies the house/sign once; repeating the arena
 // after every actor would turn the passage back into a catalog.
 const first='Imagine '+setting+'. '+upper(action(a))+'. '+(conjunction?
  'The measured '+a.body+'–'+b.body+' conjunction may bind that impulse closely to '+decisionNeeds[b.body]+'; ':
  'That choice still has to account for '+decisionNeeds[b.body]+', even without a measured conjunction. In the same situation, ')+action(b)+'.';
 const follow=rest.map(m=>actorTransitions[m.body]+' '+action(m)+'.').join(' ');
 const resolutions=members.map(m=>decisionActions[m.body]);
 return first+(follow?' '+follow:'')+' A workable expression is to '+list(resolutions)+'. '+upper(integration)+'.';
}
const orbLabel=orb=>{
 if(orb>0&&orb<.01)return '<0.01°';
 // Never present a rounded value of 1.00° on the opposite side of the
 // actual <=1° edge convention. Add the precision required to distinguish it.
 if(orb!==1&&orb.toFixed(2)==='1.00'){
  for(let digits=3;digits<=12;digits++){
   const shown=orb.toFixed(digits);
   if(Number(shown)!==1)return shown+'°';
  }
  return String(orb)+'°';
 }
 return orb.toFixed(2)+'°';
};
function concentrationGeometry(pattern,sources,members){
 const bodies=new Set(members.map(f=>f.body));
 const edges=(pattern.aspectIds??[]).map(id=>sources.get(id)).filter(e=>e&&Number.isFinite(e.orb)&&e.orb>=0&&e.orb<=5&&edgeKinds[e.type]&&e.bodies?.every(b=>bodies.has(b)));
 const conjunctions=edges.filter(e=>e.type==='conjunction');
 // Mere sign/house membership never implies a conjunction. Only explicit measured edges.
 const text=conjunctions.length
  ? 'The measured conjunction'+(conjunctions.length===1?' is ':'s are ')+list(conjunctions.map(e=>e.bodies.join('–')+' ('+orbLabel(e.orb)+' orb)'))+'. These particular impulses may act closely together; the rest of the concentration need not be conjunct.'
  : 'This is a concentration of style or setting, not a claim that the planets form a close conjunction.';
 const other=edges.filter(e=>e.type!=='conjunction');
 return text+(other.length?' Other measured links: '+list(other.map(e=>e.bodies.join('–')+' '+e.type+' ('+orbLabel(e.orb)+' orb)'))+'.':'');
}
function concentration(pattern,sources,members){
 const house=verifiedHouse(pattern,sources,members),field=house&&houseDepth[house.number-1];
 const named=list(members.map(f=>f.body)),functions=list(members.map(f=>briefRoles[f.body]));
 if(members.length<3)return;
 const roles=members.map(f=>role(f.body));
 const geometry=concentrationGeometry(pattern,sources,members);
 const family=pattern.type==='sign-cluster';
 const sign=family?signDepth[pattern.sign]:null;
 if(family&&(!sign||!members.every(f=>f.sign===pattern.sign)))return;
 if(!family&&(pattern.type!=='house-cluster'||!field))return;
 const setting=field?houseScenes[house.number-1]:'navigating '+signScenes[pattern.sign];
 const signStyles=list([...new Set(members.map(f=>f.sign).filter(s=>signDepth[s]))]);
 const location=field?'Their verified House '+house.number+' locates the emphasis in '+field[0]+'.':'';
 // Each actual member receives an active contribution to the same situation.
 // The shared style/arena joins them; they are not assumed to all agree.
 const shared=family?sign[2]:field[2];
 const integration=family?sign[3]:field[3];
 const memberRoles=list(members.map(f=>f.body+' ('+briefRoles[f.body]+')'));
 const contributionLine=list(members.map(f=>actorContribution[f.body]+' ('+f.body+')'))+'.';
 return {
  revelation:family
   ? named+' bring '+functions+' into '+pattern.sign+'’s symbolic landscape: '+sign[0]+'. '+location+' '+geometry
   : named+' bring '+functions+' into verified House '+house.number+': '+field[0]+'. Their distinct sign styles ('+signStyles+') need not express that shared setting alike. '+geometry,
  gift:family
   ? 'The shared style may bring '+sign[1]+'. Together, the placements can bring '+contributionLine
   : 'One shared setting can bring distinct capacities into the same undertaking: '+contributionLine,
  shadow:upper(shared)+'. '+(family&&field?upper(field[2])+'. ':'')+'When '+functions+' all receive emphasis, one preferred response can eclipse a genuinely different need.',
  blindSpot:'The shared '+(family?'sign':'house')+' is one context, not independent confirmation from '+members.length+' different sources. '+list(roles)+' are distinguishable even when they converge.',
  alchemy:groupDecision(pattern,sources,members,setting,integration),
  direction:['In one situation, distinguish the needs of '+memberRoles+' and try a small response that gives each some room.'],
  reflection:'Where does concentration create coherence, and where might a different approach give you more room?',
 };
}

export function createPatternThemes(sources) {
  const byId=new Map(sources.map(f=>[f.id,f]));
  return sources.filter(f=>f.kind==='calculated'&&f.id.startsWith('pattern-')).flatMap(pattern=>{
    if(!Array.isArray(pattern.evidenceIds)||!pattern.evidenceIds.every(id=>byId.get(id)?.kind==='calculated'))return [];
    const members=membersOf(pattern,byId);
    if(!Array.isArray(pattern.bodies)||members.length!==pattern.bodies.length||!pattern.bodies.every(body=>members.some(f=>f.body===body)))return [];
    const prose=pattern.type==='sign-cluster'||pattern.type==='house-cluster'?concentration(pattern,byId,members):interpretFigure(pattern,byId,members);
    if(!prose)return [];
    const symbolism=['traditional-patterns','traditional-planets','traditional-signs',
      ...(pattern.house||members.some(f=>houseOf(f,byId))?['traditional-houses']:[]),
      ...(pattern.aspectIds?.length?['traditional-aspects']:[])].filter(id=>byId.get(id)?.kind==='symbolism');
    return [{focusId:pattern.id,focusLabel:'Chart pattern',title:pattern.label,...prose,
      uncertainty:'Use this as a symbolic hypothesis, not a prediction or fixed personality description. Keep only what helps you understand your experience.',
      evidenceReferences:[...new Set([pattern.id,...pattern.evidenceIds,...members.map(m=>houseOf(m,byId)).filter(Boolean).map(h=>'house-'+h),...symbolism])]}];
  });
}
