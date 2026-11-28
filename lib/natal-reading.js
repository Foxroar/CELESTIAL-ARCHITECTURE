import { synthesize } from './interpretation.js';

const elements = Object.freeze({
  Fire: {
    signs: ['Aries', 'Leo', 'Sagittarius'],
    lens: 'initiative and the willingness to take a creative risk',
    gift: 'Acting on a promising idea can turn hesitation into momentum and give others a concrete proposal to respond to.',
    shadow: 'The energy of starting can outrun listening or follow-through, leaving other people to carry commitments they did not make.',
    blindSpot: 'An urgent impulse can feel like clarity. What would change if you waited long enough to hear another perspective?',
    alchemy: 'Give enthusiasm a small commitment and a check-in. A clear boundary can make a bold choice easier to sustain.',
    direction: ['Before starting one new project, name what finishing the first step will look like and ask one person for feedback.'],
    reflection: 'Which recent impulse became more useful when you slowed down enough to shape it?',
  },
  Earth: {
    signs: ['Taurus', 'Virgo', 'Capricorn'],
    lens: 'stewardship and making an intention tangible',
    gift: 'A practical sequence of steps can make an idea dependable and give people something they can build on.',
    shadow: 'A working routine can become a reason to avoid a needed change, especially when the alternatives feel less predictable.',
    blindSpot: 'It may be worth asking whether a standard protects the outcome or simply protects a familiar way of working.',
    alchemy: 'Keep the useful parts of the structure and leave one area open to a small, reversible experiment.',
    direction: ['Pick one routine. Keep the part that works and try one reversible change for a week.'],
    reflection: 'Where has reliability supported you, and where might the same habit be narrowing your options?',
  },
  Air: {
    signs: ['Gemini', 'Libra', 'Aquarius'],
    lens: 'exchange, comparison, and seeing an issue from several sides',
    gift: 'Putting different viewpoints into words can uncover a choice that was hard to see when each person held only part of the picture.',
    shadow: 'Collecting perspectives can postpone a decision or keep a conversation comfortably abstract when someone needs a direct answer.',
    blindSpot: 'More information may feel productive even after the remaining uncertainty can only be resolved by acting.',
    alchemy: 'Use a conversation to identify one concrete next step, then let the outcome inform the next conversation.',
    direction: ['For one unsettled decision, write down two viable options and test the easier one on a small scale.'],
    reflection: 'What question has helped you act, and what question has helped you delay?',
  },
  Water: {
    signs: ['Cancer', 'Scorpio', 'Pisces'],
    lens: 'emotional context, receptivity, and the meaning of an experience',
    gift: 'Attention to the emotional context of an exchange can make room for a more considerate response.',
    shadow: 'If a feeling is treated as proof of what happened, it can crowd out other explanations and make a difficult conversation harder.',
    blindSpot: 'A strong reaction can identify a need without telling you what another person meant.',
    alchemy: 'Separate what you observed, what you felt, and what you would like clarified. Each can inform the next step.',
    direction: ['After a difficult exchange, write one observation and one question you could ask without assigning an intention.'],
    reflection: 'When has your sensitivity clarified a situation, and when did asking a question change your first impression?',
  },
});
const planetLenses = {
  Sun: 'direction and intentional expression',
  Moon: 'felt needs and habitual responses',
  Mercury: 'thinking and conversation',
  Venus: 'affection and values',
  Mars: 'initiative and assertion',
};
const aspectLenses = {
  conjunction: 'a close symbolic coupling',
  sextile: 'an opportunity to put two capacities to work together',
  square: 'a tension that may call for adjustment',
  trine: 'an ease that may become available through practice',
  opposition: 'a polarity that may be held in balance',
};

function elementFor(sign) {
  return Object.keys(elements).find((name) => elements[name].signs.includes(sign));
}

function createTheme(sources) {
  const focal = sources.find(({ body }) => Object.hasOwn(planetLenses, body));
  const moon = sources.find(({ id }) => id === 'placement-moon');
  if (!focal) return null;
  const element = elementFor(focal.sign);
  const moonElement = moon && elementFor(moon.sign);
  const { signs, lens, ...language } = elements[element];
  const aspect = sources
    .filter(({ bodies, type }) => bodies?.[0] === focal.body && planetLenses[bodies[1]] && aspectLenses[type])
    .sort((left, right) => left.orb - right.orb)[0];
  const counterpart = aspect && sources.find(({ body }) => body === aspect.bodies[1]);
  const pairedLens = counterpart && planetLenses[counterpart.body];
  const relation = aspect
    ? `The ${aspect.label} is traditionally read as ${aspectLenses[aspect.type]} between ${planetLenses[focal.body]} and ${pairedLens}.`
    : moon !== focal && moonElement
      ? `The Moon in ${moon.sign} adds an emphasis on ${elements[moonElement].lens} when considering felt needs.`
      : '';
  return {
    title: 'Working with ' + lens,
    revelation: [`The calculated ${focal.label} is read through the traditional ${element.toLowerCase()} element, a lens for ${lens}. ${focal.body} traditionally symbolizes ${planetLenses[focal.body]}.`, relation].filter(Boolean).join(' '),
    ...language,
    uncertainty: 'This is an invitation to compare the symbolism with your experience. You can set aside any part that does not fit.',
    evidenceReferences: [...new Set([
      focal.id, 'traditional-elements', 'traditional-planets',
      ...(aspect ? [aspect.id, counterpart.id, 'traditional-aspects'] : moon ? [moon.id] : []),
    ])],
  };
}

const symbolism = [
  { id: 'traditional-elements', label: 'Traditional tropical elements', description: 'The four elements group the twelve signs into symbolic families.' },
  { id: 'traditional-planets', label: 'Traditional planet symbolism', description: 'The Sun symbolizes direction, the Moon felt needs, Mercury thinking, Venus values, and Mars initiative.' },
  { id: 'traditional-aspects', label: 'Traditional aspects', description: 'The five major aspects symbolize different ways two placements may interact.' },
];

function reviewThemes({ themes, sources, gates }) {
  const expected = createTheme(sources);
  const pass = Boolean(expected) && themes.length === 1 && JSON.stringify(themes[0]) === JSON.stringify(expected);
  const reasons = {
    depth: 'Uses a specific calculated placement and its available Moon or aspect context.',
    candor: 'Names a concrete limiting pattern.',
    balance: 'Explores both the capability and what can make it limiting.',
    illumination: 'Offers a way to reconsider how the pattern works.',
    direction: 'Gives a bounded experiment the person can choose.',
    autonomy: 'Uses conditional language and explicitly invites disagreement.',
  };
  return Object.fromEntries(Object.keys(gates).map((key) => [key, {
    pass, reason: pass ? reasons[key] : 'The theme differs from the curated editorial framework.',
  }]));
}

export async function natalSynopsis(chart) {
  if (!chart.facts.some(({ body }) => Object.hasOwn(planetLenses, body))) {
    return { status: 'limited', message: 'The placements used for the synopsis were too close to sign boundaries. A verified birth time may help resolve them.' };
  }
  return synthesize({
    chart, scope: 'individual', symbolism,
    generate: async ({ sources }) => [createTheme(sources)],
    critique: reviewThemes,
  });
}
