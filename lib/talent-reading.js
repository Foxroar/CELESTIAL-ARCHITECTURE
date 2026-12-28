import { nodeTheme } from './axis-reading.js';
import { roles, signs } from './pattern-reading.js';
import { houses, rankedAspects } from './natal-study.js';
import { buildAspectNarrative } from '../public/aspect-narrative.js';
import { placementExpression } from '../public/placement-expression.js';

const methodology = {
  id: 'symbolic-talent-study',
  label: 'Symbolic talent study',
  description: 'A planetary function is read alongside its sign, any close aspect, and verified house context when available. Talent hypotheses are evaluated through lived examples.',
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

const trialQuestions = {
  conjunction: 'Note whether the two impulses appeared together or at separate moments.',
  sextile: 'Note what changed after you deliberately made room for the second approach.',
  square: 'Note where the two approaches asked for different things and which tradeoff you made.',
  trine: 'Note which part came easily and where a deliberate change made the result more useful.',
  opposition: 'Note what each approach contributed and what you would have missed by using only one.',
};

function buildTalent(lens, sources, aspects) {
  const placements = sources.filter(fact => fact.kind === 'calculated' &&
    fact.body && fact.id === 'placement-' + fact.body.toLowerCase());
  const anchor = placements.find(({ body }) => body === lens.body);
  if (!anchor) return null;
  const sectors = sources.filter(fact => fact.kind === 'calculated' && fact.number && fact.id === 'house-' + fact.number);
  const house = sectors.find(fact => fact.number === anchor.house && fact.sign === anchor.sign);
  let connection;
  for (const aspect of aspects) {
    if (aspect.kind !== 'calculated' || !aspect.id.startsWith('aspect-') || aspect.orb > 4 ||
        !aspect.bodies.includes(anchor.body)) continue;
    const companion = placements.find(point => point.body !== anchor.body && aspect.bodies.includes(point.body));
    if (![anchor, companion].every(point => Number.isFinite(point?.longitude))) continue;
    const reading = buildAspectNarrative(aspect, [anchor, companion], sectors);
    if (reading) {
      connection = { aspect, companion, reading };
      break;
    }
  }
  const { aspect, companion, reading } = connection ?? {};
  const contact = reading && `${aspect.label} (${aspect.orb.toFixed(2)}° orb). ${reading.context}`;
  const location = !reading && house && `The calculated ${house.label} adds the context of ${houses[house.number - 1]}.`;
  const individual = placementExpression[anchor.body]?.[anchor.sign];
  const theme = {
    focusId: 'talent-' + lens.body.toLowerCase(), focusLabel: 'Hidden talent', title: lens.title,
    revelation: [`${anchor.label} connects ${roles[lens.body]} with ${signs[anchor.sign]}.`, contact, location].filter(Boolean).join(' '),
    gift: reading?.expression ?? (individual ? lens.gift + ` You may ${individual}.` : lens.gift),
    shadow: reading?.shadow ?? lens.shadow,
    blindSpot: 'Look for a specific instance before calling this a talent. A familiar skill may go unnoticed, or the example may depend on the setting.',
    alchemy: reading?.integration ?? lens.alchemy,
    direction: [lens.draft, [lens.review, aspect && trialQuestions[aspect.type]].filter(Boolean).join(' ')], reflection: lens.question,
    uncertainty: 'Use your own observations to decide whether this possibility fits.',
    evidenceReferences: [...new Set([anchor.id, methodology.id, 'traditional-planets', 'traditional-signs',
      ...(companion ? [aspect.id, companion.id, 'traditional-aspects'] : []),
      ...(reading?.evidence.houseIds ?? (house ? [house.id] : [])),
      ...(house || reading?.evidence.houseIds.length ? ['traditional-houses'] : [])])],
  };
  return { theme, weight: Number(Boolean(companion)) * 2 + Number(Boolean(house)), orb: aspect?.orb ?? 360 };
}

export function createTalentThemes(sources) {
  const aspects = rankedAspects(sources);
  const strongest = talents.map((lens) => buildTalent(lens, sources, aspects)).filter(Boolean)
    .sort((a, b) => b.weight - a.weight || a.orb - b.orb).slice(0, 3).map(({ theme }) => theme);
  const axis = sources.find(({ id }) => id === 'mean-lunar-node-axis');
  const growth = axis && nodeTheme(axis, sources);
  return growth ? [...strongest, growth] : strongest;
}
