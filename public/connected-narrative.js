import { buildAspectNarrative } from './aspect-narrative.js';

// One evidence-linked reflection, not a diagnosis, forecast or rarity ranking.
// This presentation does not calculate any new chart geometry.
const situations={
  Sun:['choosing a goal','name the goal you would choose without an audience'],
  Moon:['deciding whether you need quiet or company','name one concrete need for feeling settled'],
  Mercury:['working through a misunderstanding','ask one clarifying question before explaining your own view'],
  Venus:['negotiating a preference with someone','state one preference without treating it as an obligation'],
  Mars:['making a decision that requires action','take one reversible step or state one clear boundary'],
  Jupiter:['considering a new opportunity','try one small version before committing to the full opportunity'],
  Saturn:['working out what you can commit to','set one realistic limit and a time to revisit it'],
  Uranus:['reconsidering a familiar arrangement','offer one alternative and invite the others to question it'],
  Neptune:['turning an appealing idea into a plan','describe one concrete observation that would test the idea'],
  Pluto:['reviewing an agreement whose terms have changed','identify who can change one term and ask whether they agree'],
};
const patterns=new Set(['grand-cross','t-square','grand-trine','sign-cluster','house-cluster']);
const aspectKinds=new Set(['trine','sextile','square','opposition','conjunction']);
const configurationContext={
  'grand-cross':'several competing needs may need separate attention instead of one sweeping decision',
  't-square':'two needs may pull in different directions and put pressure on a third concern',
  'grand-trine':'a familiar reinforcing cycle may be useful, without having to become the only way forward',
  'sign-cluster':'a repeated symbolic style may give several impulses coherence, yet make alternatives harder to notice',
  'house-cluster':'several concerns may converge in one area of life without all needing the same response',
};
const relation={
  trine:{kind:'Possible resource',describe:step=>'A relatively easy way to approach this may be to '+step+'. That familiar response could give you room to hear the other concerns rather than settle them all immediately.',practice:step=>'Try to '+step+' once, deliberately and without committing to a larger decision. Did it make the original dilemma easier to understand, or did it merely repeat a comfortable response?'},
  sextile:{kind:'Possible resource',describe:step=>'An available but not automatic opening may be to '+step+'. The benefit depends on choosing to use that opportunity alongside the original concerns.',practice:step=>'Look for one opening to '+step+' on a small scale. What changed in the dilemma once you tried it, and what still needed attention?'},
  square:{kind:'Additional tension',describe:step=>'The impulse to '+step+' could compete with the original concern, especially when both feel urgent. A quick answer on either side might leave the other issue unexamined.',practice:step=>'Before committing, name the original need and your competing impulse to '+step+'. Test one small response to each separately. Which need did each address, and where did they conflict?'},
  opposition:{kind:'Additional tension',describe:step=>'The wish to '+step+' may pull attention toward an opposite side of the decision. Both sides can contain a legitimate need rather than a winner and loser.',practice:step=>'Write one sentence for the original concern and another for the wish to '+step+'. Try a provisional agreement which leaves room for both. What did you understand differently afterward?'},
  conjunction:{kind:'Closely linked concerns',describe:step=>'The wish to '+step+' may feel inseparable from the original concern. Distinguishing them can help you avoid treating two impulses as one inevitable decision.',practice:step=>'Pause before acting. Separately name the original need and the urge to '+step+'. Try one reversible action on only one need and notice whether the other still asks for attention.'},
};

export function buildConnectedNarrative(chart,result){
  if(chart?.birthTimeKnown!==true || result?.status!=='ready')return null;
  const facts=chart.facts, byId=new Map(facts.map(f=>[f.id,f]));
  const source=new Map(result.reading.sourceReferences.map(s=>[s.id,s]));
  const themes=new Map(result.reading.themes.map(t=>[t.focusId,t]));
  const measured = id => {
    const fact = byId.get(id), reference = source.get(id);
    if (!fact || reference?.kind !== 'calculated') return false;
    const fields = ['body', 'sign', 'longitude', 'degree', 'house', 'number', 'type', 'orb', 'bodies', 'evidenceIds'];
    return fields.every(key => JSON.stringify(fact[key]) === JSON.stringify(reference[key]));
  };
  const sectors = chart.houseSystem === 'Whole Sign'
    ? facts.filter(fact => fact.kind === 'house' && measured(fact.id)) : [];
  for(const pattern of facts.filter(f=>f.kind==='pattern'&&patterns.has(f.type))){
    const patternTheme=themes.get(pattern.id);
    if(!patternTheme||!measured(pattern.id)||!pattern.evidenceIds.every(measured))continue;
    const members=new Set(pattern.bodies);
    // Count only a genuine bridge to a planet outside the configuration; not a
    // second retelling of an internal aspect. Tightest reviewed bridge first.
    const bridges=facts.filter(f=>f.kind==='aspect'&&aspectKinds.has(f.type)&&Number.isFinite(f.orb)&&f.orb>=0&&f.orb<=5&&f.bodies.length===2&&f.bodies.filter(b=>members.has(b)).length===1&&measured(f.id)&&themes.has(f.id))
      .sort((a,b)=>a.orb-b.orb||a.id.localeCompare(b.id));
    for(const edge of bridges){
      const partner=edge.bodies.find(b=>!members.has(b)), anchor=edge.bodies.find(b=>members.has(b));
      const partnerFact=facts.find(f=>f.kind==='placement'&&f.body===partner), anchorFact=facts.find(f=>f.kind==='placement'&&f.body===anchor);
      if(!situations[partner]||!situations[anchor]||!partnerFact||!anchorFact||!measured(partnerFact.id)||!measured(anchorFact.id))continue;
      const bridgeTheme=themes.get(edge.id);
      if (![edge.id, anchorFact.id, partnerFact.id].every(id => bridgeTheme.evidenceReferences?.includes(id))) continue;
      const reading = buildAspectNarrative(edge, [anchorFact, partnerFact], sectors);
      if (!reading) continue;
      const bridge=relation[edge.type];
      const [setting]=situations[anchor], step=situations[partner][1];
      return {
        patternId:pattern.id, aspectId:edge.id, patternTitle:pattern.label, aspectTitle:edge.label+' · '+edge.orb.toFixed(2)+'° orb',
        anchor:anchorFact.label, partner:partnerFact.label, kind:bridge.kind,
        why:'This measured signature shares '+anchor+' with the external aspect to '+partner+'. The bridge is within the pilot’s 5° orb limit; this is one eligible connection, not a ranking of personal importance.',
        livedExample:'Consider '+setting+'. In the symbolic reading of this configuration, '+configurationContext[pattern.type]+'. '+bridge.describe(step),
        placementContext: reading.context,
        integration:bridge.practice(step)+' Use this as a reflection, not a personality verdict or prediction.',
        evidenceIds:[...new Set([pattern.id,...pattern.evidenceIds,edge.id,partnerFact.id,anchorFact.id,...reading.evidence.houseIds])],
        patternTheme,bridgeTheme,
      };
    }
  }
  return null;
}
