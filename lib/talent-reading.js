import { roles, signs } from './pattern-reading.js';
import { dynamics, houses, rankedAspects } from './natal-study.js';

const methodology = {
  id: 'symbolic-talent-study',
  label: 'Symbolic talent study',
  description: 'A planetary function is read alongside its sign, any close aspect, and a calculated house or sign concentration when available. Talent hypotheses are evaluated through lived examples.',
};
const nodeSymbolism = {
  id: 'traditional-mean-node-axis',
  label: 'Traditional lunar node symbolism',
  description: 'The South Node can suggest a familiar approach and the North Node a direction to explore. The study looks at North Node conjunctions within 3°.',
};
export const talentSymbolism = [methodology, nodeSymbolism];

const talents = [
  {
    body: 'Mercury', title: 'Turning observations into a usable system',
    gift: 'Writing down the steps behind something you already do well may make the skill easier to repeat or teach.',
    shadow: 'Refining the plan may feel productive long after a rough test would teach you more.',
    alchemy: 'Give the system just enough structure for someone to try it, then revise whatever makes them hesitate.',
    draft: 'Explain one process in three steps using a real example.',
    review: 'Give it to one willing person and note the first step they need clarified.',
    question: 'What do people already ask you to explain that you consider obvious?',
  },
  {
    body: 'Venus', title: 'Giving unusual ideas a form people can experience',
    gift: 'Making a concrete example can help someone else experience a quality you already sense.',
    shadow: 'A pursuit of refinement can keep a promising draft from reaching anyone who could respond to it.',
    alchemy: 'Finish one version with a clear intention and use the response to decide what to refine.',
    draft: 'Make one small object, image, phrase, or arrangement that expresses a specific intention.',
    review: 'Ask a willing person what they noticed before explaining your intention.',
    question: 'What quality do you bring to ordinary things that other people notice before you do?',
  },
  {
    body: 'Moon', title: 'Designing environments that support daily life',
    gift: 'Attention to the conditions where you feel settled may help you create a routine or space that supports you and others.',
    shadow: 'A comfortable arrangement can become a default long after people’s needs have changed.',
    alchemy: 'Try an adjustment you can undo and check whose needs it serves.',
    draft: 'Change one part of a daily routine or shared space for three days.',
    review: 'Record when it made the activity easier and ask anyone affected how it worked for them.',
    question: 'What have you quietly arranged so daily life works better?',
  },
  {
    body: 'Mars', title: 'Making an idea visible through action',
    gift: 'A first attempt can give an idea enough shape for others to respond to it.',
    shadow: 'The rush of starting a new idea can leave the promising one without a finish line.',
    alchemy: 'Define one small finish before starting and give the attempt time to teach you something.',
    draft: 'Pick one idea and name a version you can finish by the end of a session.',
    review: 'Finish that version and ask which part made the intention clearest.',
    question: 'Where has your willingness to go first helped someone else begin?',
  },
  {
    body: 'Saturn', title: 'Building skill through quiet repetition',
    gift: 'Making small corrections across several attempts may build a capability you have started to take for granted.',
    shadow: 'Private practice can become an indefinite rehearsal if there is no way to discover when the work is ready.',
    alchemy: 'Keep the useful rehearsal and define a small, safe point where someone else can see the work.',
    draft: 'Choose one technique and make three short attempts under the same constraint.',
    review: 'Compare the first and third attempt and show one example to a willing reviewer.',
    question: 'Which ability seems ordinary to you because you have practiced it for a long time?',
  },
  {
    body: 'Jupiter', title: 'Making what you learn useful to others',
    gift: 'Sharing a trial or an example may help people turn broad ideas into choices they can act on.',
    shadow: 'Expanding the idea too soon can multiply promises before you have learned what helps.',
    alchemy: 'Let one person’s experience tell you what is ready to grow.',
    draft: 'Turn one thing you have learned into a short example someone else can try.',
    review: 'Ask what they could use right away and keep that part for the next version.',
    question: 'When has something you learned become clearer because you shared it?',
  },
  {
    body: 'Sun', title: 'Making choices around a clear intention',
    gift: 'Naming what a project is for may help you decide where your effort belongs.',
    shadow: 'An intention can become a rigid rule as new information makes the work more specific.',
    alchemy: 'Give the intention a chance to guide one choice, then check whether that choice serves the work.',
    draft: 'Give a current task a one-sentence purpose and use it to choose one next step.',
    review: 'Review whether the finished step served that purpose and what you would change.',
    question: 'What do you help clarify when a project has too many competing directions?',
  },
];

function buildTalent(lens, sources, aspects) {
  const anchor = sources.find(({ body }) => body === lens.body);
  if (!anchor) return null;
  const aspect = aspects.find(({ orb, bodies }) => orb <= 4 && bodies.includes(lens.body));
  const companion = aspect && sources.find(({ body }) => body === aspect.bodies.find((name) => name !== lens.body));
  const cluster = sources.find(({ type, bodies }) => type === 'sign-cluster' && bodies.includes(lens.body));
  const house = sources.find(({ id }) => id === 'house-' + anchor.house);
  const contact = companion && `${aspect.label} (${aspect.orb.toFixed(2)}° orb) brings in ${roles[companion.body]}. These two functions ${dynamics[aspect.type].lens}.`;
  const repetition = cluster && `The concentration in ${cluster.sign} repeats this style across ${cluster.bodies.length} placements.`;
  const location = house && `The calculated ${house.label} adds the context of ${houses[house.number - 1]}.`;
  const theme = {
    focusId: 'talent-' + lens.body.toLowerCase(), focusLabel: 'Hidden talent', title: lens.title,
    revelation: [`${anchor.label} connects ${roles[lens.body]} with ${signs[anchor.sign]}.`, contact, repetition, location].filter(Boolean).join(' '),
    gift: lens.gift, shadow: lens.shadow,
    blindSpot: 'Look for a specific instance before calling this a talent. A familiar skill may go unnoticed, or the example may depend on the setting.',
    alchemy: lens.alchemy,
    direction: [lens.draft, lens.review], reflection: lens.question,
    uncertainty: 'Use your own observations to decide whether this possibility fits.',
    evidenceReferences: [...new Set([anchor.id, methodology.id, 'traditional-planets', 'traditional-signs',
      ...(companion ? [aspect.id, companion.id, 'traditional-aspects'] : []),
      ...(cluster ? [cluster.id, ...cluster.evidenceIds, 'traditional-patterns'] : []),
      ...(house ? [house.id, 'traditional-houses'] : [])])],
  };
  return { theme, weight: Number(Boolean(companion)) * 2 + Number(Boolean(cluster)) + Number(Boolean(house)), orb: aspect?.orb ?? 360 };
}

function growthTheme(axis, sources, lead) {
  const conjunction = axis.northConjunctions[0];
  const planet = conjunction && sources.find(({ id }) => id === conjunction.id);
  const houseNote = axis.north.house ? ` In Whole Sign houses, the North Node falls in House ${axis.north.house} and the South Node in House ${axis.south.house}.` : '';
  return {
    focusId: axis.id, focusLabel: 'Growth direction', title: 'The lunar nodes as a growth experiment',
    revelation: `The mean South Node in ${axis.south.sign} offers a familiar symbolic approach: ${signs[axis.south.sign]}. The opposite mean North Node in ${axis.north.sign} invites an experiment with ${signs[axis.north.sign]}.` +
      houseNote + (planet ? ` ${planet.body} is conjunct the North Node within ${conjunction.orb.toFixed(2)}°, bringing in ${roles[planet.body]}.` : ''),
    gift: 'A familiar capability can give you a stable starting point for an unfamiliar practice.',
    shadow: 'A comfortable routine can keep you repeating the part you know even after you have learned everything that repetition offers.',
    blindSpot: 'Notice if you are measuring a growing skill by the standards of one you have already practiced for years.',
    alchemy: 'Keep the part of your familiar approach that works and vary only one step.',
    direction: [lead.direction[0], `Try ${signs[axis.north.sign]} in one step. Define what would count as done and review what that step changed.`],
    reflection: 'What is one familiar capability you could carry into a small experiment with a different approach?',
    uncertainty: 'Lunar nodes are calculated points. Assess the symbolic reading against your own experience.',
    evidenceReferences: [...new Set([axis.id, nodeSymbolism.id, 'traditional-signs', ...lead.evidenceReferences,
      ...(planet ? [planet.id, 'traditional-planets', 'traditional-aspects'] : []),
      ...(axis.north.houseId ? [axis.north.houseId, axis.south.houseId, 'traditional-houses'] : [])])],
  };
}

export function createTalentThemes(sources) {
  const aspects = rankedAspects(sources);
  const strongest = talents.map((lens) => buildTalent(lens, sources, aspects)).filter(Boolean)
    .sort((a, b) => b.weight - a.weight || a.orb - b.orb).slice(0, 3).map(({ theme }) => theme);
  const axis = sources.find(({ id }) => id === 'mean-lunar-node-axis');
  return axis && strongest.length ? [...strongest, growthTheme(axis, sources, strongest[0])] : strongest;
}

// Use existing reviewed aspect chapters. Tightest orb wins, then stable fact ID.
export function selectTalentCard(chart, reading) {
  const fact = chart.facts.filter(({ kind }) => kind === 'aspect')
    .sort((a, b) => a.orb - b.orb || (a.id < b.id ? -1 : Number(a.id > b.id)))[0];
  const theme = reading?.themes.find(({ focusId }) => focusId === fact?.id);
  if (!theme) return null;
  return {
    factId: fact.id,
    label: fact.label,
    orb: fact.orb,
    placements: fact.bodies.map((body) => {
      const { sign, degree, house } = chart.facts.find((item) => item.kind === 'placement' && item.body === body);
      return { body, sign, degree, house };
    }),
    strength: theme.gift, tension: theme.shadow, potential: theme.alchemy,
    question: theme.reflection, experiment: theme.direction[0],
  };
}
