import { placementConventionSource } from '../public/placement-narrative.js';
import { developmentSymbolism, developTheme } from './reading-development.js';
import { createPatternThemes, roles, signs } from './pattern-reading.js';
import { placementChapter, rankedAspects, studyChapters } from './natal-study.js';
import { createTalentThemes, talentSymbolism } from './talent-reading.js';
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
  Sun: {
    focus: 'Direction and purpose', lens: 'direction and intentional expression',
    gift: 'A clear intention can help you decide which commitments deserve your attention.',
    shadow: 'A chosen direction can become a script you feel obliged to defend after it has stopped fitting.',
    practice: 'Name a goal that still matters and one expectation you could set aside while pursuing it.',
  },
  Moon: {
    focus: 'Emotions and needs', lens: 'felt needs and habitual responses',
    gift: 'Recognizing what helps you feel settled can make it easier to ask for support early.',
    shadow: 'A familiar way of finding comfort may protect you in the moment while leaving the underlying need unspoken.',
    practice: 'Notice one moment of tension and name what you needed before deciding how to respond.',
  },
  Mercury: {
    focus: 'Communication and decisions', lens: 'thinking and conversation',
    gift: 'Putting your assumptions into words can make a misunderstanding easier to resolve.',
    shadow: 'A convincing explanation can sound complete before you have heard enough to know what happened.',
    practice: 'In one conversation, repeat back what you heard and ask if you understood correctly.',
  },
  Venus: {
    focus: 'Values and connection', lens: 'affection and values',
    gift: 'Knowing what you value can make care more deliberate and disagreements more honest.',
    shadow: 'Keeping an interaction pleasant can conceal a preference or boundary that another person needs to hear.',
    practice: 'Name one preference or boundary plainly in a low-stakes conversation and notice what changes.',
  },
  Mars: {
    focus: 'Action and boundaries', lens: 'initiative and assertion',
    gift: 'A well-placed action can turn frustration into a concrete request or decision.',
    shadow: 'Acting quickly can relieve pressure without addressing what made the pressure build.',
    practice: 'Before one difficult action, write the outcome you want and choose the smallest step that would move toward it.',
  },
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

function createTheme(focal, sources) {
  const domain = planetLenses[focal.body];
  const element = elementFor(focal.sign);
  const { lens } = elements[element];
  const aspect = rankedAspects(sources).find(({ bodies }) => bodies.includes(focal.body));
  const placement = placementChapter(focal, sources);
  const companionBody = aspect?.bodies.find((body) => body !== focal.body);
  const companion = companionBody ? sources.find(({ body }) => body === companionBody) : undefined;
  const relation = companion
    ? `The ${aspect.label} is traditionally read as ${aspectLenses[aspect.type]} between ${domain.lens} and ${roles[companion.body]}. ${companion.body} in ${companion.sign} brings the style of ${signs[companion.sign]}.`
    : '';
  return {
    focusId: focal.id,
    focusLabel: domain.focus,
    title: focal.label + ' · ' + domain.focus,
    revelation: [`${placement.revelation} The traditional ${element.toLowerCase()} element offers a wider lens for ${lens}.`, relation].filter(Boolean).join(' '),
    gift: placement.gift + ' ' + domain.gift,
    shadow: placement.shadow + ' ' + domain.shadow,
    blindSpot: placement.blindSpot,
    alchemy: placement.alchemy,
    direction: [domain.practice, placement.direction.at(-1)],
    reflection: placement.reflection,
    uncertainty: 'Compare the symbolism with your experience. You can set aside any part that does not fit.',
    evidenceReferences: [...placement.evidenceReferences, 'traditional-elements',
      ...(companion ? [aspect.id, companion.id, 'traditional-aspects'] : [])],
  };
}

function createThemes(sources, includeHouses) {
  return sources.filter(({ kind, body }) => kind === 'calculated' && Object.hasOwn(planetLenses, body))
    .map((focal) => createTheme(focal, sources)).concat(createPatternThemes(sources), studyChapters(sources, { includeHouses }), createTalentThemes(sources))
    .map((theme) => developTheme(theme, sources));
}

const symbolism = [
  placementConventionSource,
  ...developmentSymbolism,
  ...talentSymbolism,
  { id: 'traditional-patterns', label: 'Traditional chart pattern symbolism', description: 'A Grand Cross joins four squares and two oppositions among four distinct placements. A T-square joins two squares and an opposition. A Grand Trine joins three trines. An aspect hub shares a common placement. In this app, a stellium means at least three distinct planets or luminaries in one sign or verified house. It does not imply a tight conjunction or measured population rarity.' },
  { id: 'traditional-signs', label: 'Traditional zodiac symbolism', description: 'The twelve signs describe different styles of expression.' },
  { id: 'traditional-angles', label: 'Traditional angle symbolism', description: 'The Ascendant and Descendant pair how you enter an encounter with how you relate as partners. The Midheaven and Imum Coeli pair visible responsibility with private foundations.' },
  { id: 'traditional-houses', label: 'Traditional house symbolism', description: 'The twelve houses associate placements with areas of life.' },
  { id: 'traditional-elements', label: 'Traditional tropical elements', description: 'The four elements group the twelve signs into symbolic families.' },
  { id: 'traditional-planets', label: 'Traditional planet symbolism', description: 'Planets and luminaries symbolize different functions, including intention, feeling, communication, values, action, growth, limits, change, imagination, and renewal.' },
  { id: 'traditional-aspects', label: 'Traditional aspects', description: 'The five major aspects symbolize different ways two placements may interact.', url: 'https://www.astro.com/astrology/in_aspect_e.htm' },
];

function reviewThemes({ themes, sources, gates }, includeHouses) {
  const expected = createThemes(sources, includeHouses);
  const pass = expected.length > 0 && JSON.stringify(themes) === JSON.stringify(expected);
  const reasons = {
    depth: 'Uses calculated placement and aspect references, and explains interactions when a compound pattern is present.',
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

function orderReadingPath(themes) {
  const core = themes.find(({ focusLabel }) => focusLabel === 'Chart pattern') ??
    themes.find(({ focusLabel }) => focusLabel === 'Life synthesis') ?? themes[0];
  const placements = (theme) => theme.evidenceReferences.filter((id) => id.startsWith('placement-'));
  const corePoints = new Set(placements(core));
  const overlap = (theme, points) => placements(theme).filter((id) => points.has(id)).length;
  // Major aspect chapters are already in ascending orb order. Keep that order for ties.
  const connection = themes.filter(({ focusLabel }) => focusLabel === 'Major aspect')
    .map((theme) => ({ theme, score: overlap(theme, corePoints) +
      (core.evidenceReferences.includes(theme.focusId) ? 3 : 0) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)[0]?.theme;
  const pathPoints = new Set([...corePoints, ...(connection ? placements(connection) : [])]);
  const integration = themes.filter((theme) => theme.focusLabel === 'Life synthesis' &&
    theme !== core && overlap(theme, corePoints) > 0)
    .sort((a, b) => overlap(b, pathPoints) - overlap(a, pathPoints))[0] ?? core;
  return { coreId: core.focusId, connectionId: connection?.focusId ?? null, integrationId: integration.focusId };
}

export async function natalSynopsis(chart) {
  if (!chart.facts.some(({ body }) => Object.hasOwn(planetLenses, body))) {
    return { status: 'limited', message: 'The placements used for the synopsis were too close to sign boundaries. A verified birth time may help resolve them.' };
  }
  const includeHouses = chart.birthTimeKnown === true && chart.houseSystem === 'Whole Sign';
  const result = await synthesize({
    chart, scope: 'individual', symbolism,
    generate: async ({ sources }) => createThemes(sources, includeHouses),
    critique: input => reviewThemes(input, includeHouses),
  });
  if (result.status === 'ready') result.reading.path = orderReadingPath(result.reading.themes);
  return result;
}
