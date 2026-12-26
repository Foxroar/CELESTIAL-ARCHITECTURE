const planetaryBodies = new Set(['Sun','Moon','Mercury','Venus','Mars','Jupiter','Saturn','Uranus','Neptune','Pluto']);
const personal = new Set(['Sun', 'Moon', 'Mercury', 'Venus', 'Mars']);
export const patternOrb = 5;

function pattern(type, label, placements, aspects, extra = {}) {
  return {
    id: 'pattern-' + type + '-' + placements.map(({ body }) => body.toLowerCase()).sort().join('-'),
    kind: 'pattern', type, label,
    bodies: placements.map(({ body }) => body),
    aspectIds: aspects.map(({ id }) => id),
    evidenceIds: [...placements, ...aspects].map(({ id }) => id),
    description: placements.map(({ label }) => label).join(' · '),
    ...extra,
  };
}

function combinations(items, size) {
  if (size === 0) return [[]];
  return items.flatMap((item, i) => combinations(items.slice(i + 1), size - 1).map(group => [item, ...group]));
}

export function findChartPatterns(facts, {birthTimeKnown = facts.some(f => f.kind === 'placement' && Number.isFinite(f.longitude))} = {}) {
  const placements = [...new Map(facts.filter(({ kind, body }) => kind === 'placement' && planetaryBodies.has(body))
    .map(f => [f.body, f])).values()];
  const aspects = birthTimeKnown ? facts.filter(({ kind, bodies, orb }) => kind === 'aspect' &&
    Array.isArray(bodies) && bodies.length === 2 && bodies[0] !== bodies[1] &&
    Number.isFinite(orb) && orb >= 0 && orb <= patternOrb) : [];
  const byPair = new Map(aspects.map(fact => [[...fact.bodies].sort().join('|'), fact]));
  const edgesFor = group => combinations(group, 2).map(pair => byPair.get(pair.map(f=>f.body).sort().join('|')));
  const orbText=orb=>{
    if(orb>0&&orb<.01)return '<0.01°';
    if(orb!==1&&orb.toFixed(2)==='1.00'){
      for(let digits=3;digits<=12;digits++){
        const shown=orb.toFixed(digits);
        if(Number(shown)!==1)return shown+'°';
      }
      return String(orb)+'°';
    }
    return orb.toFixed(2)+'°';
  };
  const descriptionFor = edges => edges.map(({ label, orb }) => label + ' (' + orbText(orb) + ' orb)').join(' · ');
  const timed = birthTimeKnown ? placements.filter(p => Number.isFinite(p.longitude)) : [];
  const crosses = [];
  for (const group of combinations(timed, 4)) {
    const edges = edgesFor(group);
    if (edges.some(edge => !edge)) continue;
    const oppositions = edges.filter(edge => edge.type === 'opposition');
    if (oppositions.length !== 2 || new Set(oppositions.flatMap(edge => edge.bodies)).size !== 4 ||
      edges.filter(edge => edge.type === 'square').length !== 4) continue;
    crosses.push(pattern('grand-cross', 'Grand Cross · ' + group.map(({body})=>body).join(', '), group, edges, {
      requiresBirthTime: true,
      description: descriptionFor(edges),
      criteria: 'Four distinct planetary placements, four squares and two disjoint oppositions; every edge has an orb of 5° or less. The four component T-squares are not counted separately.',
    }));
  }

  const figures = [];
  for (const group of combinations(timed, 3)) {
    const edges = edgesFor(group);
    if (edges.some(edge => !edge)) continue;
    let type;
    let apex;
    if (edges.every(({ type }) => type === 'trine')) type = 'grand-trine';
    else if (edges.filter(({ type }) => type === 'square').length === 2 && edges.some(({ type }) => type === 'opposition')) {
      type = 't-square';
      // A complete Grand Cross is one signature, not four separate T-squares.
      if (crosses.some(cross => group.every(({body}) => cross.bodies.includes(body)))) continue;
      apex = group.find(({ body }) => !edges.find((edge) => edge.type === 'opposition').bodies.includes(body));
    }
    if (!type) continue;
    const label = (type === 't-square' ? 'T-square' : 'Grand Trine') + ' · ' + group.map(({ body }) => body).join(', ');
    figures.push(pattern(type, label, group, edges, {
      requiresBirthTime: true, apexId: apex?.id,
      criteria: type === 't-square' ? 'Three distinct planetary placements, two squares and one opposition; all three orbs at most 5°.' :
        'Three distinct planetary placements and three trines; all three orbs at most 5°.',
      description: descriptionFor(edges),
    }));
  }
  const score = figure => figure.aspectIds.reduce((sum,id) => sum + aspects.find(item=>item.id===id).orb,0);
  crosses.sort((a,b)=>score(a)-score(b));
  figures.sort((a,b)=>score(a)-score(b));

  // Concentration membership is independent of aspects. Attach only actual,
  // verified internal edges within the existing 5° convention; no new geometry.
  const internalEdges = group => {
    const bodies = new Set(group.map(p=>p.body));
    return aspects.filter(e=>e.bodies.every(b=>bodies.has(b)));
  };
  const groups = [];
  const houses = birthTimeKnown ? facts.filter(f=>f.kind==='house' && Number.isInteger(f.number)) : [];
  for (const sign of new Set(placements.map(item=>item.sign).filter(Boolean))) {
    const group = placements.filter(item=>item.sign===sign);
    if (group.length < 3) continue;
    const house = houses.find(f=>f.sign===sign && group.every(item=>item.house===f.number));
    const match = pattern('sign-cluster', 'Sign stellium · ' + group.length + ' placements in ' + sign, group, internalEdges(group), {
      sign, ...(house ? {house:house.number} : {}),
      criteria: 'This app uses “stellium” for three or more distinct planets or luminaries in one sign. That is concentration, not proof of a tight conjunction.' +
        (house ? ' The same placements occupy one verified Whole Sign house; this is one signature, not two.' : '') +
        (!birthTimeKnown ? ' Only signs stable throughout the birth-date window are counted; the full concentration may be incomplete.' : ''),
    });
    if (house) match.evidenceIds.push(house.id);
    if(match.aspectIds.length)match.description+=' · Measured internal edges: '+descriptionFor(internalEdges(group));
    groups.push(match);
  }
  for (const house of houses) {
    const group = placements.filter(item=>item.house===house.number);
    if (group.length < 3 || groups.some(signature=>signature.bodies.length===group.length && group.every(({body})=>signature.bodies.includes(body)))) continue;
    const match=pattern('house-cluster','House stellium · '+group.length+' placements in House '+house.number,group,internalEdges(group),{
      house:house.number,requiresBirthTime:true,
      criteria:'This app uses “stellium” for three or more distinct planets or luminaries in one verified house. A house concentration is not proof of a tight conjunction.',
    });
    match.evidenceIds.push(house.id);
    if(match.aspectIds.length)match.description+=' · Measured internal edges: '+descriptionFor(internalEdges(group));
    groups.push(match);
  }
  groups.sort((a,b)=>b.bodies.length-a.bodies.length);
  const signatures=[...crosses,...figures,...groups];
  if(signatures.length)return signatures;

  const hub = timed.filter(({ body }) => personal.has(body)).map(({body,...focal}) => ({
    focal:{body,...focal}, edges: aspects.filter(({ bodies }) => bodies.includes(body))
      .sort((a, b) => a.orb - b.orb).slice(0, 3),
  })).filter(({ edges }) => edges.length >= 2)
    .sort((a, b) => b.edges.length - a.edges.length || a.edges[0].orb - b.edges[0].orb)[0];
  if (!hub) return [];
  const members = new Set(hub.edges.flatMap(({ bodies }) => bodies));
  return [pattern('aspect-hub', hub.focal.body + ' as an aspect hub',
    [hub.focal, ...placements.filter(({ body }) => body !== hub.focal.body && members.has(body))],
    hub.edges, {
      requiresBirthTime: true, apexId: hub.focal.id,
      criteria:'A fallback point of interest: a personal planet or luminary with at least two aspects within 5°. This is not a named rare configuration.',
      description: descriptionFor(hub.edges),
    })];
}
