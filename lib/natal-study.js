import { roles, signs } from './pattern-reading.js';
import { signReadings } from './sign-reading.js';
import { houseExpression, placementExpression } from '../public/placement-expression.js';

const uncertainty = 'Compare this symbolic reading with a specific experience. Keep what helps you reflect.';
const signsSource = 'traditional-signs';
export const houses = [
  'how you enter a situation', 'resources and priorities', 'ordinary learning and conversation',
  'home and belonging', 'play and creative expression', 'daily work and upkeep', 'one-to-one commitments',
  'shared resources and vulnerability', 'study and worldview', 'public responsibilities',
  'community and shared aims', 'solitude and what happens out of public view',
];

export const dynamics = {
  conjunction: {
    lens: 'may operate as one impulse',
    gift: 'They may reinforce one another and give a response coherence.',
    shadow: 'One impulse can do the work of both even when each concern needs a different response.',
    alchemy: 'Name what each capacity wants before choosing a response that involves both.',
    practice: 'Write one action for each concern independently. Then decide which parts belong together.',
    question: 'When these concerns arrive together, which one is easiest to overlook?',
  },
  sextile: {
    lens: 'may support one another when deliberately paired',
    gift: 'One capacity may open a practical opportunity to use the other.',
    shadow: 'The connection can remain an unused option if you wait for circumstances to make it obvious.',
    alchemy: 'Pick a moment to use the connection deliberately and observe the result.',
    practice: 'At the next opportunity, use the first capacity to make one small opening for the second.',
    question: 'What would make this connection easier to choose deliberately?',
  },
  square: {
    lens: 'may call for different responses at the same moment',
    gift: 'The friction can show where two legitimate concerns both need attention.',
    shadow: 'Trying to resolve the tension quickly can let one capacity overrule the other.',
    alchemy: 'Give each concern its own turn before deciding what they can do together.',
    practice: 'Write one need on each side and try a response that gives both needs some room.',
    question: 'What changes when you treat both sides of the tension as worth hearing?',
  },
  trine: {
    lens: 'may work together with relatively little friction',
    gift: 'A familiar capacity can give you an easy way into the other.',
    shadow: 'An easy response can become automatic, even when the situation needs a new approach.',
    alchemy: 'Notice the ease and give it a purpose before reaching for it out of habit.',
    practice: 'Use the familiar pairing once on purpose, then try a different response and compare.',
    question: 'When does this ease help you stretch, and when does it keep you comfortable?',
  },
  opposition: {
    lens: 'may feel like two poles of the same decision',
    gift: 'Holding both concerns in view may reveal an option neither side would find alone.',
    shadow: 'Swinging between the poles can bring momentary relief while leaving the tradeoff unresolved.',
    alchemy: 'Describe what is legitimate on each side before you choose where to act.',
    practice: 'For one choice, give each side a sentence and pick a small step that acknowledges both.',
    question: 'Which concern do you recognize more readily in someone else than in yourself?',
  },
};

const otherRoles = {
  ascendant: 'how you meet a new situation',
  midheaven: 'how you engage with public responsibility',
};

const areas = [
  { id: 'decisions', title: 'Decision-making and creative work', bodies: ['Mercury', 'Mars', 'Sun'],
    scene: 'deciding how to move an idea into action', question: 'Where would one small trial tell you more than another round of deliberation?' },
  { id: 'emotions', title: 'Emotional needs and responses', bodies: ['Moon', 'Saturn', 'Venus'],
    scene: 'recognizing a need before choosing how to respond', question: 'What need might be easier to express before a situation becomes urgent?' },
  { id: 'relationships', title: 'Relationships and values', bodies: ['Venus', 'Moon', 'Mercury'],
    scene: 'expressing a preference while listening to someone else', question: 'Which preference could you state more plainly while staying open to the other person?' },
  { id: 'growth', title: 'Growth and recurring tensions', bodies: ['Jupiter', 'Saturn', 'Sun'],
    scene: 'choosing what to expand and what to sustain', question: 'Which commitment gives your exploration room to deepen?' },
];

function placementStyle(fact) {
  return `${fact.label} brings ${roles[fact.body] ?? otherRoles[fact.id]} into the symbolic style of ${signs[fact.sign]}`;
}

const houseScenes = [
  'introducing yourself to a new group', 'deciding what deserves your time or money',
  'trying to explain something to a neighbor', 'negotiating a change at home',
  'sharing a piece of work made for pleasure', 'adjusting a daily routine',
  'making a commitment with another person', 'working out how to share a responsibility',
  'encountering an idea that challenges your assumptions', 'taking responsibility for a public decision',
  'finding your part in a group project', 'spending time alone after a demanding day',
];

const placementPractices = {
  Sun: 'Name one intention before you begin. Afterward, identify the choice that best expressed it.',
  Moon: 'Name one thing that would help you feel settled. Try asking for it and notice what changes.',
  Mercury: 'Say what you understood in your own words. Ask the other person which part you missed.',
  Venus: 'State one preference openly and invite another. Which part of the answer surprised you?',
  Mars: 'Make one specific request and leave room for a reply. Write down what happened next.',
  Jupiter: 'Choose one small opportunity to explore. Compare what you learned with what you expected.',
  Saturn: 'Agree on one manageable commitment. Check afterward whether the limit you set helped.',
  Uranus: 'Change one familiar step. Observe which part worked better and which you want to restore.',
  Neptune: 'Write down one impression and one thing you actually observed. What would clarify the difference?',
  Pluto: 'Notice who sets the terms. Name one choice you would like to make for yourself and observe the response.',
};

export function placementChapter(fact, sources) {
  const house = sources.find(({ id }) => id === 'house-' + fact.house);
  const scene = house ? 'Consider a situation such as ' + houseScenes[fact.house - 1] + '. ' : '';
  const style = signReadings[fact.sign];
  const specific=placementExpression[fact.body]?.[fact.sign];
  const home=house&&houseExpression[fact.body]?.[fact.house-1];
  const specificReading=specific?` ${fact.body} in ${fact.sign} may express this as a tendency to ${specific}.`:'';
  return {
    focusId: fact.id, focusLabel: fact.body ? 'Planetary placement' : 'Chart angle', title: fact.label,
    revelation: `Traditionally, ${roles[fact.body] ?? otherRoles[fact.id]} is the function explored here. ` + placementStyle(fact) + `. ${fact.sign} combines ${style.modality.toLowerCase()} modality with ${style.element.toLowerCase()} symbolism.` + specificReading + (house ? ` House ${fact.house} brings in ${houses[fact.house - 1]}.`+(home?' '+home:'') : ''),
    gift: `${scene}${style.gift} This may be a useful expression of ${roles[fact.body] ?? otherRoles[fact.id]}.`,
    shadow: `${style.shadow} Applied to ${roles[fact.body] ?? otherRoles[fact.id]}, this describes a possible overextension.`,
    blindSpot: style.blindSpot,
    alchemy: style.alchemy,
    direction: [placementPractices[fact.body] ?? `In one situation involving ${house ? houses[fact.house - 1] : roles[fact.body] ?? otherRoles[fact.id]}, compare your usual response with a small alternative.`, style.practice],
    reflection: style.reflection,
    uncertainty,
    evidenceReferences: [fact.id, signsSource, style.sourceId, fact.body ? 'traditional-planets' : 'traditional-angles',
      ...(house ? [house.id, 'traditional-houses'] : [])],
  };
}

function houseChapter(house, sources) {
  const placements = sources.filter(({ body, house: number }) => body && number === house.number);
  const area = houses[house.number - 1];
  const style=signReadings[house.sign];
  const occupants=placements.map(f=>roles[f.body]).filter(Boolean);
  return {
    focusId: house.id, focusLabel: 'Chart house', title: house.label,
    revelation: `In the Whole Sign framework, this house considers ${area} through ${signs[house.sign]}.` +
      (placements.length ? ' Its calculated occupants are ' + placements.map(({ label }) => label).join(', ') + '.' : ''),
    gift: `${style.gift} In the context of ${area}, ${occupants.length?'this may connect '+occupants.join('; ')+'.':'the house’s symbolic style is available without assuming an occupant.'}`,
    shadow: `${style.shadow} In this house the possible cost concerns ${area}.`,
    blindSpot: style.blindSpot,
    alchemy: style.alchemy,
    direction: [`During one situation involving ${area}, change a single part of your usual response and observe what follows.`],
    reflection: `What has helped you make a more deliberate choice about ${area}?`,
    uncertainty,
    evidenceReferences: [house.id, ...placements.map(({ id }) => id), signsSource, 'traditional-houses', style.sourceId],
  };
}

function aspectChapter(aspect, placements, sources) {
  const endpoints = aspect.bodies.map((body) => placements.get(body));
  if (!endpoints.every(Boolean)) return;
  const [left, right] = endpoints;
  const dynamic = dynamics[aspect.type];
  const leftExpression=placementExpression[left.body]?.[left.sign],rightExpression=placementExpression[right.body]?.[right.sign];
  const leftHouse=sources.find(f=>f.id==='house-'+left.house),rightHouse=sources.find(f=>f.id==='house-'+right.house);
  const areas=leftHouse&&rightHouse&&houses[left.house-1]&&houses[right.house-1]?
    ` In verified houses ${left.house} and ${right.house}, the relationship combines ${houses[left.house-1]} with ${houses[right.house-1]}.`:'';
  return {
    focusId: aspect.id, focusLabel: 'Major aspect', title: aspect.label,
    revelation: `This ${aspect.type} is ${aspect.orb.toFixed(2)}° from exact. ${placementStyle(left)}, while ${placementStyle(right)}. These capacities ${dynamic.lens}.${areas}`,
    gift: `${dynamic.gift} Here the potential is for ${roles[left.body]} and ${roles[right.body]} to become more consciously related.`,
    shadow: `${dynamic.shadow} In this chart the overextension concerns the relationship between ${roles[left.body]} and ${roles[right.body]}, rather than either placement alone.`,
    blindSpot: `Consider how ${roles[left.body]} and ${roles[right.body]} differ in the situation you have in mind.`,
    alchemy: `${dynamic.alchemy}${leftExpression&&rightExpression?' For example, '+left.body+' in '+left.sign+' may '+leftExpression+', while '+right.body+' in '+right.sign+' may '+rightExpression+'.':''}`,
    direction: [dynamic.practice],
    reflection: dynamic.question,
    uncertainty,
    evidenceReferences: [aspect.id, left.id, right.id, 'traditional-aspects', signsSource, 'traditional-planets', ...(areas?[...new Set([leftHouse.id,rightHouse.id]),'traditional-houses']:[])],
  };
}

export function rankedAspects(sources) {
  return sources.filter((fact) => fact.bodies?.length === 2 && Object.hasOwn(dynamics, fact.type))
    .sort((a, b) => a.orb - b.orb);
}

export function studyChapters(sources) {
  const placements = new Map(sources.filter(({ body }) => Object.hasOwn(roles, body)).map((fact) => [fact.body, fact]));
  const aspectThemes = rankedAspects(sources).map((aspect) => aspectChapter(aspect, placements, sources)).filter(Boolean);
  const synthesis = areas.flatMap((area) => {
    const related = area.bodies.map((body) => placements.get(body)).filter(Boolean);
    if (related.length < 2) return [];
    const tie = aspectThemes.find((theme) => related.filter(({ id }) => theme.evidenceReferences.includes(id)).length >= 2);
    const pair = tie ? related.filter(({ id }) => tie.evidenceReferences.includes(id)) : related.slice(0, 2);
    const [left, right] = pair;
    const dynamic = tie && dynamics[sources.find(({ id }) => id === tie.focusId).type];
    return [{
      focusId: 'synthesis-' + area.id, focusLabel: 'Life synthesis', title: area.title,
      revelation: `${placementStyle(left)}, while ${placementStyle(right)}. Consider how the two meet when ${area.scene}.` +
        (tie ? ` The calculated ${tie.title} connects them, suggesting these capacities ${dynamic.lens}.` : ''),
      gift: tie?.gift ?? `Considering both ${roles[left.body]} and ${roles[right.body]} can reveal a choice you might otherwise miss.`,
      shadow: tie?.shadow ?? `In the moment, you may give ${roles[left.body]} more attention and leave less room for ${roles[right.body]}.`,
      blindSpot: 'Check whether the pattern changes across settings. One example may say more about the situation than a recurring habit.',
      alchemy: tie?.alchemy ?? 'Give each concern a separate sentence before choosing one next step.',
      direction: [`The next time you are ${area.scene}, note one observation about ${roles[left.body]} and one about ${roles[right.body]}. Try a small response and revisit the observation after a week.`],
      reflection: area.question,
      uncertainty,
      evidenceReferences: [left.id, right.id, signsSource, 'traditional-planets',
        ...(tie ? [tie.focusId, 'traditional-aspects'] : [])],
    }];
  });
  const otherPlacements = sources.filter(({ body, id }) =>
    ['Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'].includes(body) || Object.hasOwn(otherRoles, id));
  const houseThemes = sources.filter(({ number, id }) => number && id === 'house-' + number)
    .map((fact) => houseChapter(fact, sources));
  return [...otherPlacements.map((fact) => placementChapter(fact, sources)), ...aspectThemes, ...synthesis, ...houseThemes];
}
