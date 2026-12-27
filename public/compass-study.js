import { measuredAspectNarrativeFromReading, aspectConventionSource, aspectOrbText } from './aspect-narrative.js';
import { placementNarrativeParts, placementNarrativeEvidence, placementConventionSource } from './placement-narrative.js';
import { compassNarrative } from './reading-practice.js';
import { definitionReading, signDefinitions, houseDefinitions } from './placement-definitions.js';

const kindOf = (fact) => fact.id?.startsWith('pattern-') ? 'pattern' : fact.bodies && fact.type ? 'aspect' : fact.body ? 'placement' : fact.number ? 'house' : 'angle';
const minutes = (degree) => {
  const total = Math.floor(degree * 60);
  return `${Math.floor(total / 60)}° ${String(total % 60).padStart(2, '0')}′`;
};
const factLine = (fact) => [fact.label,
  Number.isFinite(fact.degree) && fact.degree >= 0 && fact.degree < 30 ? minutes(fact.degree) : null,
  Number.isInteger(fact.house) ? `House ${fact.house}` : null,
  Number.isFinite(fact.orb) ? `Orb ${aspectOrbText(fact.orb)}` : null,
].filter(Boolean).join(' · ');

function citedChartFacts(theme, reading) {
  if (reading.scope === 'illustrative') return [];
  const cited = new Set(theme.evidenceReferences ?? []);
  return reading.sourceReferences.filter(({ id, kind }) => kind === 'calculated' && cited.has(id));
}

function hasVerifiedHouse(fact, facts) {
  return Number.isInteger(fact.house) && facts.some(({ id, number, sign }) =>
    id === 'house-' + fact.house && number === fact.house && sign === fact.sign);
}

function personalChartStudy(theme, reading) {
  const facts = citedChartFacts(theme, reading);
  const selected = facts.find(({ id }) => id === theme.focusId);
  if (selected?.id.startsWith('placement-')) {
    const context = { verifiedHouse: hasVerifiedHouse(selected, facts) };
    const parts = placementNarrativeParts(selected, context);
    if (parts) return {
      narrative: [parts.opening + ' ' + parts.manifestation, parts.shadow, parts.integration],
      convention: placementNarrativeEvidence(selected, context).convention,
      sources: [placementConventionSource],
    };
  }
  if (selected && (theme.axisEvidence || (theme.houseEvidence && selected.sign === theme.houseSign &&
      selected.id === 'house-' + selected.number))) {
    return {
      narrative: [theme.revelation + ' ' + theme.gift, theme.shadow, theme.alchemy],
      convention: theme.houseEvidence ?? theme.axisEvidence,
      sources: [],
    };
  }
  if (selected?.id.startsWith('pattern-') && theme.focusLabel === 'Chart pattern' &&
      selected.evidenceIds?.length && selected.evidenceIds.every(id => facts.some(fact => fact.id === id))) {
    return {
      narrative: [theme.revelation + ' ' + theme.gift, theme.shadow, theme.alchemy],
      sources: [],
    };
  }
  return null;
}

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
    lines: (selected ? [selected, ...context] : cited.slice(0, 3)).map((fact) =>
      factLine(fact.body && !hasVerifiedHouse(fact, cited) ? { ...fact, house: undefined } : fact)),
    illustrative: reading.scope === 'illustrative' || !facts.length,
  };
}

// A placement anchor is a chart measurement, not a trait. Preserve the exact
// body/sign, verified degree, house and measured aspect orb when supplied.
export function compassEvidence(theme, reading) {
  if (reading.scope === 'illustrative') return [];
  const facts = citedChartFacts(theme, reading);
  const focal = facts.find(({ id }) => id === theme.focusId);
  const related = facts.filter(({ id, number }) => id !== focal?.id &&
    (!focal?.id.startsWith('placement-') || !number || (number === focal.house && hasVerifiedHouse(focal, facts))));
  const prioritized = [...(focal ? [focal] : []), ...related.filter(({ body }) => body),
    ...related.filter(({ body, bodies }) => !body && bodies), ...related.filter(({ body, bodies }) => !body && !bodies)];
  return prioritized.filter((fact, i, all) => all.findIndex(({ id }) => id === fact.id) === i)
    .map((fact) => ({ id: fact.id, label: factLine(fact.body && !hasVerifiedHouse(fact, facts) ? { ...fact, house: undefined } : fact) }));
}

// The same supported material is connected in prose and expanded for study.
// No additional birth facts, video coverage or psychological findings are inferred.
export function compassStudy(theme, reading) {
  const personal = personalChartStudy(theme, reading);
  if (theme.houseEvidence && !personal) return { unavailable: 'A verified Whole Sign house is needed for this reading.' };
  const narrative = personal?.narrative ?? compassNarrative(theme, reading);
  const evidence = compassEvidence(theme, reading);
  const groups = [
    { id: 'strength', title: 'Strengths', subtitle: 'Recognize the capacity', narrative: narrative[0], items: [] },
    { id: 'shadow', title: 'Weaknesses · Shadow', subtitle: 'Understand the possible cost', narrative: narrative[1], items: [] },
    { id: 'integration', title: 'Integration', subtitle: 'Give the capacity a conscious direction', narrative: narrative[2], items: [] },
  ];
  if (personal) return { ...personal, personal: true, groups, foundations: [], evidence };
  const aspect=measuredAspectNarrativeFromReading(theme,reading);
  // Measured aspect: the same substantive reading in the three existing
  // perspectives. Foundations stay available in Learn; do not reintroduce
  // generic per-planet definition blocks into a personal aspect reading.
  if(aspect)return {groups,foundations:[],sources:[aspectConventionSource],evidence};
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
  const definition = selected && selected.kind !== 'pattern' && definitionReading(selected,
    { placements: facts.filter(({ kind }) => kind === 'placement'), aspects: facts.filter(({ kind }) => kind === 'aspect') },
    facts.filter(({ kind }) => kind === 'house'));
  if (selected?.bodies) {
    const members = facts.filter((fact) => fact.kind === 'placement' && selected.bodies.includes(fact.body));
    const sharedSign = members.length > 1 && members.every(({ sign }) => sign === members[0].sign) && members[0].sign;
    const sharedHouse = members.length > 1 && members.every(({ house }) => house === members[0].house) && members[0].house;
    if (sharedSign) add(0, sharedSign + ' · shared expression', signDefinitions[sharedSign]?.[2]);
    if (sharedHouse) add(0, 'House ' + sharedHouse + ' · shared setting', houseDefinitions[sharedHouse - 1]?.[2]);
    for (const member of members) {
      const contribution = planetContributions[member.body];
      if (!contribution) continue;
      contribution.forEach((text, index) => add(index, member.label + (member.house ? ' · House ' + member.house : ''), text));
      if (!sharedSign && signDefinitions[member.sign]) add(0, member.sign + ' · expression of ' + member.body, signDefinitions[member.sign][2]);
      if (!sharedHouse && member.house) add(0, 'House ' + member.house + ' · setting for ' + member.body, houseDefinitions[member.house - 1]?.[2]);
    }
  }
  const foundations = [];
  for (const section of definition?.sections ?? []) {
    if (section.title === 'Strength, shadow and integration') {
      section.items.forEach(([title, text], index) => {
        groups[index].lead = text;
        add(index, title, text);
      });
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
  return { groups, foundations, sources, evidence };
}

// Distinct planetary contributions; shared sign/house context is stated once above.
const planetContributions = {
 Sun: ['The Sun gives the grouping a center of purpose. Its contribution is the ability to decide what deserves sustained personal commitment and to recognize yourself in what you build.', 'Identification with a chosen purpose can become so complete that changing direction feels like losing yourself. A useful role may begin to crowd out other capacities.', 'Keep the commitment while allowing its form to evolve. A changed priority can express a more considered sense of purpose rather than a failure of identity.'],
 Moon: ['The Moon registers needs, familiar rhythms and emotional significance. It can help the other functions recognize what makes an arrangement feel sustaining.', 'A familiar response can persist after the situation has changed. Comfort may be mistaken for evidence that an arrangement still meets a present need.', 'Give the feeling time to become clear, then distinguish the need from the familiar way of meeting it. That preserves emotional continuity while widening your choices.'],
 Mercury: ['Mercury contributes investigation, language and discrimination. It can separate a complicated situation into understandable parts and give an unspoken concern a precise name.', 'Interpretation can outrun observation. A persuasive explanation may become difficult to revise, especially when further thinking replaces a direct conversation or a useful test.', 'Separate what you observed from what you inferred. Let questions, evidence and another person’s account refine the explanation before you act on it.'],
 Venus: ['Venus identifies what feels valuable and worth nurturing. Its contribution is discernment about affection, reciprocity and the quality of an exchange, including what you genuinely wish to preserve.', 'The wish to preserve connection or pleasure can make an unequal exchange harder to acknowledge. Agreement may conceal a preference that has not been given a voice.', 'Name what you value and what you can freely offer. Warmth becomes more sustainable when consent, preference and reciprocity remain visible.'],
 Mars: ['Mars turns preference into movement. It contributes initiative, the willingness to meet resistance and the ability to make a boundary clear.', 'Urgency can make action feel necessary before its purpose is understood. The effort to establish a position may become more important than the outcome it was meant to serve.', 'Identify the desired outcome before choosing the force or pace of your response. A clear boundary can be firm while leaving room to hear the effect it has.'],
 Jupiter: ['Jupiter connects the immediate situation with a larger possibility. Its contribution is perspective, encouragement and willingness to learn beyond the familiar frame.', 'An appealing larger story can obscure particulars. Confidence may expand faster than the evidence or practical support available to sustain a commitment.', 'Let a promising idea meet a small, concrete test. Experience can refine the vision without taking away the enthusiasm that made exploration possible.'],
 Saturn: ['Saturn contributes structure, patience and realistic commitment. It can give the grouping a form that survives changing moods and makes responsibility dependable.', 'A protective limit can become a permanent prohibition. Preparation may turn into postponement when nothing is allowed to be useful until it is beyond criticism.', 'Choose a workable standard and let capability develop through practice. Boundaries can support effort while still making room for rest, help and revision.'],
 Uranus: ['Uranus notices where an inherited arrangement can be redesigned. It contributes independence and the ability to imagine alternatives when the other functions have become invested in keeping things familiar.', 'The wish for freedom can make disruption feel valuable in itself. Rejecting a convention may still let that convention determine the direction of your choices.', 'Identify the freedom you actually need, then test a change that preserves what still supports you. Originality gains purpose when it improves the arrangement it questions.'],
 Neptune: ['Neptune brings imagination, sensitivity to atmosphere and openness to meanings that literal language may miss. It can give the grouping an image or ideal worth expressing.', 'A vivid impression can feel like a confirmed fact. An ideal may blur the distinction between understanding another person and taking responsibility for their experience.', 'Give imagination a tangible form and keep observations separate from hopes. Clear agreements allow sensitivity to contribute without carrying every uncertainty.'],
 Pluto: ['Pluto draws attention to deep investment and the terms of power. Its contribution is sustained examination of attachments and the capacity to reconsider an arrangement at its roots.', 'Uncertainty can be interpreted as a threat to control. Investigation may become a search for confirmation after the available evidence has run out.', 'Distinguish chosen privacy from attempts to control an outcome. Depth can include an honest question, a revisable interpretation and another person’s freedom to answer differently.'],
};
