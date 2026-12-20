const personal = new Set(['Sun', 'Moon', 'Mercury', 'Venus', 'Mars']);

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

export function findChartPatterns(facts) {
  const placements = facts.filter(({ kind }) => kind === 'placement');
  const aspects = facts.filter(({ kind }) => kind === 'aspect');
  const byPair = new Map(aspects.map((fact) => [[...fact.bodies].sort().join('|'), fact]));
  const figures = [];

  for (let i = 0; i < placements.length; i += 1) {
    for (let j = i + 1; j < placements.length; j += 1) {
      for (const third of placements.slice(j + 1)) {
        const group = [placements[i], placements[j], third];
        if (!group.some(({ body }) => personal.has(body))) continue;
        const [a, b, c] = group.map(({ body }) => body);
        const edges = [[a, b], [a, c], [b, c]].map((pair) => byPair.get(pair.sort().join('|')));
        if (edges.some((edge) => !edge || edge.orb > 5)) continue;
        let type;
        let apex;
        if (edges.every(({ type }) => type === 'trine')) type = 'grand-trine';
        else if (edges.filter(({ type }) => type === 'square').length === 2 &&
            edges.some(({ type }) => type === 'opposition')) {
          type = 't-square';
          apex = group.find(({ body }) => !edges.find((edge) => edge.type === 'opposition').bodies.includes(body));
        }
        if (!type) continue;
        const label = (type === 't-square' ? 'T-square' : 'Grand trine') + ' · ' + group.map(({ body }) => body).join(', ');
        figures.push(pattern(type, label, group, edges, {
          requiresBirthTime: true, apexId: apex?.id,
          description: edges.map(({ label, orb }) => label + ' (' + orb.toFixed(1) + '° orb)').join(' · '),
        }));
      }
    }
  }
  figures.sort((a, b) => {
    const score = (figure) => figure.aspectIds.reduce((sum, id) => sum + aspects.find((item) => item.id === id).orb, 0);
    return score(a) - score(b);
  });

  const groups = [];
  for (const sign of new Set(placements.map((item) => item.sign))) {
    const group = placements.filter((item) => item.sign === sign);
    if (group.length < 3 || !group.some(({ body }) => personal.has(body))) continue;
    const house = group.every(({ house }) => house === group[0].house)
      ? facts.find(({ kind, number }) => kind === 'house' && number === group[0].house) : undefined;
    const match = pattern('sign-cluster', sign + ' stellium', group, [], {
      sign, house: house?.number,
      definition: `A sign stellium groups several planets in one zodiac sign. This app uses three or more, including at least one personal planet or luminary; some astrologers require four. The ${group.length} bodies here are ${group.map(({ body }) => body).join(', ')}. Sharing a sign does not establish a conjunction; aspects are measured separately.`,
    });
    if (house) match.evidenceIds.push(house.id);
    groups.push(match);
  }
  groups.sort((a, b) => b.bodies.length - a.bodies.length);
  const strongest = [...figures.slice(0, 2), ...groups].slice(0, 3);
  if (strongest.length) return strongest;

  const hub = placements.filter(({ body }) => personal.has(body)).map((focal) => ({
    focal, edges: aspects.filter(({ bodies, orb }) => orb <= 5 && bodies.includes(focal.body))
      .sort((a, b) => a.orb - b.orb).slice(0, 3),
  })).filter(({ edges }) => edges.length >= 2)
    .sort((a, b) => b.edges.length - a.edges.length || a.edges[0].orb - b.edges[0].orb)[0];
  if (!hub) return [];
  const members = new Set(hub.edges.flatMap(({ bodies }) => bodies));
  return [pattern('aspect-hub', hub.focal.body + ' as an aspect hub',
    [hub.focal, ...placements.filter(({ body }) => body !== hub.focal.body && members.has(body))],
    hub.edges, {
      requiresBirthTime: true, apexId: hub.focal.id,
      description: hub.edges.map(({ label, orb }) => label + ' (' + orb.toFixed(1) + '° orb)').join(' · '),
    })];
}
