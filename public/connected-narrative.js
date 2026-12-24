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

export function buildConnectedNarrative(chart,result){
  if(chart?.birthTimeKnown!==true || result?.status!=='ready')return null;
  const facts=chart.facts, byId=new Map(facts.map(f=>[f.id,f]));
  const source=new Map(result.reading.sourceReferences.map(s=>[s.id,s]));
  const themes=new Map(result.reading.themes.map(t=>[t.focusId,t]));
  const measured=id=>byId.has(id)&&source.get(id)?.kind==='calculated';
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
      const kind=['trine','sextile'].includes(edge.type)?'Possible resource':['square','opposition'].includes(edge.type)?'Additional tension':'Closely linked concerns';
      const setting=situations[anchor][0], step=situations[partner][1];
      return {
        patternId:pattern.id, aspectId:edge.id, patternTitle:pattern.label, aspectTitle:edge.label+' · '+edge.orb.toFixed(2)+'° orb',
        anchor:anchorFact.label, partner:partnerFact.label, kind,
        configuration:patternTheme.revelation,
        connection:bridgeTheme.revelation,
        livedExample:'As an example, consider '+setting+'. If the themes of '+anchor+' in '+anchorFact.sign+' feel familiar, notice whether '+partner+' in '+partnerFact.sign+' offers a different way to approach the same situation.',
        resource:kind==='Additional tension'?patternTheme.gift:bridgeTheme.gift,
        tension:kind==='Additional tension'?bridgeTheme.shadow:patternTheme.shadow,
        integration:'Try this in that situation: '+step+'. Then ask what became easier for '+anchor+' and what still needs attention in the original configuration. Keep what fits your experience; discard what does not.',
        evidenceIds:[...new Set([pattern.id,...pattern.evidenceIds,edge.id,partnerFact.id,anchorFact.id])],
        patternTheme,bridgeTheme,
      };
    }
  }
  return null;
}
