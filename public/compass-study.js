import { compassNarrative } from './reading-practice.js';
import { definitionReading } from './placement-definitions.js';

const kindOf = (fact) => fact.bodies && fact.type ? 'aspect' : fact.body ? 'placement' : fact.number ? 'house' : 'angle';
const minutes = (degree) => {
  const total = Math.floor(degree * 60);
  return `${Math.floor(total / 60)}° ${String(total % 60).padStart(2, '0')}′`;
};
const factLine = (fact) => [fact.label,
  Number.isFinite(fact.degree) && fact.degree >= 0 && fact.degree < 30 ? minutes(fact.degree) : null,
  Number.isInteger(fact.house) ? `House ${fact.house}` : null,
  Number.isFinite(fact.orb) ? `Orb ${fact.orb.toFixed(2)}°` : null,
].filter(Boolean).join(' · ');

// Only calculated facts enter the instrument's numerical inscription.
export function compassInscription(theme, reading) {
  const facts = reading.sourceReferences.filter((fact) => fact.kind === 'calculated');
  const selected = facts.find(({ id }) => id === theme.focusId);
  const context = selected?.bodies
    ? facts.filter(({ body }) => selected.bodies.includes(body))
    : [];
  const cited = facts.filter(({ id }) => theme.evidenceReferences.includes(id));
  return {
    title: selected?.label ?? theme.title,
    lines: (selected ? [selected, ...context] : cited.slice(0, 3)).map(factLine),
    illustrative: reading.scope === 'illustrative' || !facts.length,
  };
}

// The same supported material is connected in prose and expanded for study.
// No additional birth facts, video coverage or psychological findings are inferred.
export function compassStudy(theme, reading) {
  const narrative = compassNarrative(theme, reading);
  const groups = [
    { id: 'strength', title: 'Strengths', subtitle: 'Recognize the capacity', narrative: narrative[0], items: [] },
    { id: 'shadow', title: 'Shadow', subtitle: 'Understand the cost', narrative: narrative[1], items: [] },
    { id: 'integration', title: 'Integration', subtitle: 'Give the capacity a conscious direction', narrative: narrative[2], items: [] },
  ];
  const add = (index, title, text) => {
    if (text && !groups[index].narrative.includes(text) && !groups[index].items.some((item) => item.text === text)) {
      groups[index].items.push({ title, text });
    }
  };
  const selectedSource = reading.sourceReferences.find(({ id }) => id === theme.focusId);
  // Aspect prose already explains the joint mechanism. Expand its actual endpoints
  // below instead of repeating the older generic aspect summaries.
  if (!selectedSource?.bodies || !selectedSource.type) {
    add(0, 'The underlying resource', theme.gift);
    add(1, 'When the pattern becomes costly', theme.shadow);
    add(1, 'What can go unnoticed', theme.blindSpot);
    add(2, 'What reconciliation involves', theme.alchemy);
  }
  for (const context of theme.development ?? []) {
    add(0, context.label + ' · a need this can serve', context.need);
    add(1, context.label + ' · a possible warning sign', context.signal);
    add(2, context.label + ' · a more balanced expression', [context.benefit, context.insight].filter(Boolean).join(' '));
    add(2, context.label + ' · a way to apply it', context.practice);
  }
  const facts = reading.sourceReferences.filter(({ kind }) => kind === 'calculated')
    .map((fact) => ({ ...fact, kind: kindOf(fact) }));
  const selected = facts.find(({ id }) => id === theme.focusId);
  const definition = selected && definitionReading(selected,
    { placements: facts.filter(({ kind }) => kind === 'placement'), aspects: facts.filter(({ kind }) => kind === 'aspect') },
    facts.filter(({ kind }) => kind === 'house'));
  if (selected?.kind === 'aspect') {
    for (const member of facts.filter((fact) => fact.kind === 'placement' && selected.bodies.includes(fact.body))) {
      const memberDefinition = definitionReading(member, { placements: facts.filter(({ kind }) => kind === 'placement'), aspects: [] }, facts.filter(({ kind }) => kind === 'house'));
      const dynamics = memberDefinition?.sections.find(({ title }) => title === 'Strength, shadow and integration');
      dynamics?.items.forEach(([, text], index) => add(index, member.label + (member.house ? ' · House ' + member.house : ''), text));
    }
  }
  const foundations = [];
  for (const section of definition?.sections ?? []) {
    if (section.title === 'Strength, shadow and integration') {
      section.items.forEach(([title, text], index) => add(index, title, text));
    } else {
      foundations.push(section);
    }
  }
  if (!groups[2].items.some(({ title }) => title.endsWith('a way to apply it'))) {
    for (const text of theme.direction ?? []) add(2, 'A way to apply it', text);
  }
  const usedBodies = selected?.bodies ?? (selected?.body ? [selected.body] : []);
  const usedPlacements = facts.filter((fact) => fact.kind === 'placement' && usedBodies.includes(fact.body));
  const usedFacts = facts.filter((fact) => fact.id === selected?.id || usedPlacements.includes(fact) ||
    (fact.kind === 'house' && usedPlacements.some(({ house }) => house === fact.number)) ||
    (selected?.body && fact.kind === 'aspect' && fact.bodies.includes(selected.body)));
  const sources = [
    ...usedFacts.filter(({ id }) => !theme.evidenceReferences.includes(id)),
    ...(definition?.sources ?? []).map(({ video, title }) => ({
      label: 'Astro Finesse · ' + title,
      description: 'Original adaptation of reviewed captions; see the house source review for passage notes.',
      url: 'https://www.youtube.com/watch?v=' + video,
    })),
  ];
  return { groups, foundations, sources };
}
