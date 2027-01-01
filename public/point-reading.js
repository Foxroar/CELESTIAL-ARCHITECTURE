import { buildAspectNarrative, aspectConventionSource } from './aspect-narrative.js';
import { houseExpression, placementExpression } from './placement-expression.js';
import { buildPlacementNarrative, marsGroupContext, placementPassages, placementNarrativeEvidence, placementConventionSource } from './placement-narrative.js';

// Short editorial examples for the Western tropical chart. The caller supplies
// calculated facts separately so a scene never supplies a missing placement.
const signStyles = {
  Aries: ['taking the first step', 'A small trial can make a vague idea easier to discuss.', 'Initiative can lend courage to a shared decision. Its urgency can also leave quieter preferences unheard.'],
  Taurus: ['finding a dependable rhythm', 'A familiar ritual can make change easier to approach.', 'Continuity can be a source of comfort. Familiar arrangements may retain their appeal even after circumstances change.'],
  Gemini: ['comparing ideas aloud', 'Asking two people the same question may reveal an assumption neither had named.', 'Curiosity can keep a conversation open. When every explanation suggests another, settling on one can take time.'],
  Cancer: ['protecting a sense of belonging', 'Remembering a small preference can make someone feel welcome.', 'Care often takes the form of remembering small details. An old preference can sometimes be mistaken for a present need.'],
  Leo: ['giving something personal a visible form', 'Sharing an unfinished idea may give someone else permission to contribute.', 'Visible enthusiasm can draw others into an idea. A lukewarm response may feel more personal than its speaker intended.'],
  Virgo: ['working through particulars', 'One careful adjustment may ease a recurring frustration.', 'Precision can turn a vague difficulty into something manageable. Further refinement sometimes consumes more energy than the original problem.'],
  Libra: ['making room for more than one perspective', 'Hearing both preferences can reveal an agreement neither person had considered.', 'Diplomacy can uncover a workable agreement. The cost can be overlooking a preference that has yet to be voiced.'],
  Scorpio: ['looking beneath the surface', 'You might want to understand what an arrangement asks of you before agreeing to it.', 'Attention to unspoken obligations can clarify where trust rests. Ambiguity can also give a minor omission more significance than it deserves.'],
  Sagittarius: ['seeking a larger perspective', 'An unfamiliar example may loosen a conclusion that felt settled.', 'A broad view can connect experiences that once seemed unrelated. Its weakness is that an elegant explanation can obscure an inconvenient detail.'],
  Capricorn: ['building something that can hold up over time', 'Naming a realistic commitment can make an intention easier to trust.', 'A concrete commitment makes progress easier to recognize. Its structure may outlast the purpose it originally served.'],
  Aquarius: ['making room for independent thought', 'A familiar arrangement may feel more welcoming once everyone can question how it works.', 'Independence can make it easier to challenge an inherited rule. A promising alternative can still overlook the comfort others found in the old arrangement.'],
  Pisces: ['listening for feeling and possibility', 'An image or a story might help express something that is hard to say directly.', 'Imagination leaves room for meanings that have yet to be expressed. An impression can feel vivid even when its source is uncertain.'],
};

const bodyTopics = {
  Sun: ['Direction and identity', 'what you choose to stand for', 'A goal often becomes personal through small choices about where to put time and attention. Public recognition may matter less than recognizing oneself in the outcome.'],
  Moon: ['Emotions and inner security', 'what helps you feel settled and cared for', 'Emotional security often shows up in ordinary rhythms, such as how much quiet feels restful or how readily someone can ask for company. A familiar response may surface before a feeling has words.'],
  Mercury: ['Thinking and conversation', 'how you arrive at an understanding', 'Mercury describes how impressions become explanations. A misunderstanding can reveal where two people used the same word for different experiences.'],
  Venus: ['Affection and values', 'what makes an exchange feel worthwhile', 'Venus brings preferences into view through small exchanges. A gesture freely chosen can carry more meaning than an elaborate gesture made from obligation.'],
  Mars: ['Action and boundaries', 'how you act on a preference', 'Mars gives a preference momentum. The same directness that clarifies a boundary can feel abrupt when the other person is still considering the choice.'],
  Jupiter: ['Growth and discovery', 'what draws you toward a wider experience', 'Jupiter connects curiosity with a sense of possibility. A promising opportunity can widen experience even when the first expectation turns out to be too large.'],
  Saturn: ['Limits and commitments', 'what you can realistically sustain', 'Saturn describes the difference between a passing intention and an obligation that can be sustained. Limits may make a promise more dependable.'],
  Uranus: ['Freedom and change', 'where you want room to do things differently', 'Uranus brings attention to arrangements that once seemed inevitable. An unexpected alternative can reveal how much freedom a familiar routine actually allows.'],
  Neptune: ['Imagination and ideals', 'how you picture what might be possible', 'Neptune concerns the pull of an ideal. Imagination can give an experience meaning while leaving uncertainty about how another person sees it.'],
  Pluto: ['Power and renewal', 'how you respond when the terms of a situation change', 'Pluto concerns the influence beneath a visible arrangement. A change in who controls the terms can transform the meaning of an agreement even if its wording stays the same.'],
};

// Each house has two distinct topics so an empty house still has a useful reading.
const houseTopics = [
  ['First impressions', 'entering an unfamiliar situation', 'Introductions', 'A first encounter leaves room to choose which qualities to show before anyone has assigned a role.', 'Personal agency', 'Setting the pace', 'The pace of an introduction can shape whether someone feels free to speak or waits to be invited.'],
  ['Money and everyday choices', 'what you keep, spend, and share', 'Privacy', 'A small decision about splitting a cost can bring very different ideas of privacy and fairness into view.', 'Values and self-worth', 'What earns its place', 'An object kept for its history can embody a value that its price barely captures.'],
  ['Learning and conversation', 'how ideas travel in daily life', 'Asking again', 'A familiar example can give an abstract idea a foothold in ordinary conversation.', 'Your local world', 'Small exchanges', 'Everyday encounters provide a steady source of information about how other people see the same place.'],
  ['Home and living space', 'home, family ties, and private life', 'Room of your own', 'The ability to close a door, invite company, or keep a familiar routine can make a space feel like home.', 'Family and roots', 'Customs you choose', 'Traditions can carry belonging across generations. Adapting a custom can preserve its meaning when family life changes.'],
  ['Play and creative work', 'making things for the pleasure of it', 'Experimenting', 'Creative play leaves space for an idea to develop before anyone decides whether it works.', 'Joy and recognition', 'Finding an audience', 'Sharing a piece can deepen pleasure or shift attention toward the response it receives.'],
  ['Daily rhythms', 'the routines that sustain everyday life', 'A workable habit', 'Small repeated choices shape whether a routine feels sustainable over time.', 'Care and contribution', 'Invisible work', 'Work that keeps a day running often becomes visible only when the routine is interrupted.'],
  ['One-to-one relationships', 'how two people make an agreement', 'Naming preferences', 'Everyday agreements give each person a chance to make a preference clear.', 'Commitments', 'Revisiting the terms', 'An agreement that once suited both people may need a new meaning as their responsibilities change.'],
  ['Shared resources', 'what people entrust to each other', 'Clear agreements', 'Sharing a resource can bring the expectations attached to it into sharper focus.', 'Trust and privacy', 'Choosing what to share', 'An explicit invitation can make disclosure feel voluntary and preserve a sense of privacy.'],
  ['Learning and exploration', 'encounters that widen your perspective', 'A different account', 'An unfamiliar account can reveal where a theory rests on experience and where it rests on assumptions.', 'Beliefs and meaning', 'Revising an idea', 'Study, travel, and encounters with different traditions can give an inherited belief a different meaning.'],
  ['Public responsibilities', 'the work others rely on you to do', 'Being accountable', 'A visible responsibility carries expectations about who can make a decision and who answers for it.', 'Reputation and direction', 'Being seen', 'Reputation can capture the outcome of a choice while leaving the work behind it largely unseen.'],
  ['Friendships and groups', 'your place among people with shared interests', 'Belonging', 'Small gestures of inclusion can shape whether someone feels like a guest or a participant.', 'Shared aims', 'Making a contribution', 'A shared aim gives individual contributions a place in a larger undertaking.'],
  ['Solitude and reflection', 'what unfolds away from an audience', 'Time to yourself', 'Time outside the usual demands of an audience can make subtle feelings easier to recognize.', 'Private creative life', 'Quiet beginnings', 'An idea may take shape in private long before its author feels ready to share it.'],
];

const houseScenes = [
  'When you first join an unfamiliar group', 'When choosing what to keep or give up',
  'When explaining something to someone you see every day', 'When a household custom comes up for discussion',
  'When you have the freedom to make something of your own', 'When a daily routine stops working',
  'When you and a partner decide what each can expect', 'When a shared resource comes with obligations',
  'When experience challenges what you learned from a teacher', 'When other people rely on a decision you must own',
  'When a group has to agree on a common aim', 'When you have time away from other people’s expectations',
];

const aspectDynamics = {
  conjunction: 'can surface as a single impulse. It may take time to distinguish the needs of one from the demands of the other',
  sextile: 'can support each other when there is an occasion to bring them together. The opportunity can remain unused until one concern gives the other a practical opening',
  square: 'can compete for an immediate response. A choice that satisfies one concern may leave the other pressing for attention',
  trine: 'may reinforce each other with little conscious effort. That ease can make a familiar response feel natural even when circumstances call for a different one',
  opposition: 'can draw attention to opposite sides of the same decision. One concern may become easier to recognize through another person’s response',
};

function aspectSynopsis(aspect, members) {
  const [left, right] = members;
  const roles = bodyTopics[left.body][0].toLowerCase() + ' and ' + bodyTopics[right.body][0].toLowerCase();
  if (aspect.type === 'sextile' && aspect.bodies.includes('Pluto')) {
    if (aspect.bodies.includes('Mars')) return 'Mars supplies the impulse to act, while Pluto points to the underlying balance of power. Their sextile can describe knowing where a small, deliberate intervention will have more effect than a show of force. Persistence can become its own pressure when the original goal has already been met.';
    if (aspect.bodies.includes('Neptune')) return 'Neptune gives an ideal imaginative force, while Pluto brings attention to the power an ideal can acquire. Their sextile can describe a vision that gathers enough commitment to change an established arrangement. Both bodies move slowly, so this pairing can be shared across many births. The signs and reliable house positions give it more individual context.';
  }
  const styles=[left,right].map(p=>p.body+' in '+p.sign+' ('+signStyles[p.sign][0]+')');
  return styles.join(' and ')+' connect '+roles+'. These concerns '+aspectDynamics[aspect.type]+'.';
}

export function pointReading(fact, model, sectors, theme, { includeConnections = true, chart } = {}) {
  const section = (title, ...items) => ({ title, items });
  if (fact.kind === 'house') {
    if (!theme?.houseEvidence || theme.focusId !== fact.id || theme.houseSign !== fact.sign ||
        fact.id !== 'house-' + fact.number || !sectors.some(s => s.kind === 'house' &&
          s.id === fact.id && s.number === fact.number && s.sign === fact.sign)) return;
    return { intro: theme.revelation, sections: [], narrative: [theme.revelation, theme.gift, theme.shadow, theme.alchemy],
      narrativeEvidence: { summary: theme.houseEvidence },
      conventionSource: theme.evidenceReferences.includes(placementConventionSource.id) ? placementConventionSource : undefined };
  }
  if (fact.kind === 'angle' || fact.kind === 'node-axis') {
    if (!theme?.axisEvidence || theme.focusId !== fact.id) return;
    const { revelation, gift, shadow, alchemy } = theme;
    return { intro: revelation, sections: [], narrative: [revelation, gift, shadow, alchemy],
      narrativeEvidence: { summary: theme.axisEvidence } };
  }
  if (fact.kind === 'aspect') {
    if (!theme) return;
    const members = fact.bodies.map(body => model.placements.find(p => p.body === body));
    if (members.some(p => !p)) return;
    const reading=buildAspectNarrative(fact,members,sectors);
    if(!reading)return;
    return {intro:reading.intro,sections:[],narrative:reading.paragraphs,narrativeEvidence:reading.evidence,conventionSource:aspectConventionSource};
  }
  if (!['placement', 'sign'].includes(fact.kind)) return;
  const house = sectors.find(s => s.kind === 'house' &&
    (fact.kind === 'sign' ? s.sign === fact.sign : s.number === fact.house));
  const sign = fact.sign;
  const [style, example, nuance] = signStyles[sign];
  const area = house && houseTopics[house.number - 1];
  const body = fact.kind === 'placement' && bodyTopics[fact.body];
  const expression = body && placementExpression[fact.body][sign];
  let intro = body ? fact.label + ' describes ' + body[1] + ' through ' + style + '. ' +
    (area ? houseScenes[house.number - 1] + ', you may ' : 'You may ') + expression + '.' :
    sign + ' offers a symbolic lens of ' + style + (area ? ' in matters of ' + area[1] : '') + '.';
  const sections = [];
  if (area) {
    sections.push(section(area[0], [area[2], body ? houseExpression[fact.body][house.number - 1] : area[3]], [sign + ' in this setting', example]),
      section(area[4], [area[5], area[6]], ['How this can play out', nuance]));
  } else {
    sections.push(section(sign + ' in daily life', ['One possible expression', example], ['Strength and tension', nuance]));
  }
  if (body) {
    sections.push(section(body[0], ['In everyday life', body[2]]));
  } else {
    const occupants = model.placements.filter(p => p.sign === sign);
    sections.push(section('Connections in your chart', ...(occupants.length ? occupants.map(p =>
      [p.label, 'Here the same style colors ' + bodyTopics[p.body][1] + '. ' + bodyTopics[p.body][2]]) :
      [['An unoccupied sign', 'No calculated planet is shown here. The interpretation describes the sign itself.']])));
  }
  if (fact.body === 'Pluto' && sign === 'Sagittarius' && house?.number === 9) {
    intro = 'Pluto in Sagittarius in the ninth house brings power and conviction into the realm of beliefs, education, and encounters with other ways of life. An idea may matter deeply because accepting it would change whose judgment you trust, including your own.';
    sections[0].items = [['Learning through contradiction', 'A teacher, a book, or time spent in another culture may expose a gap between a familiar explanation and lived experience. The encounter can prompt a revision of the framework that made the explanation convincing in the first place.']];
    sections[1].items = [['Conviction and authority', 'This placement can symbolize the courage to challenge an inherited worldview. Its tension appears when a newly chosen belief becomes as difficult to question as the one it replaced.']];
    sections[2].items = [['Reclaiming judgment', 'Renewal here can mean keeping what remains meaningful in a tradition while giving yourself permission to disagree with its authorities. A change of perspective may be gradual even when the decision to speak about it feels decisive.']];
  }
  if (body && fact.body === 'Moon' && sign === 'Aquarius' && house?.number === 4) {
    intro = 'An Aquarius Moon in the fourth house puts two needs in conversation: having a place to belong and having room to think for yourself. Home might feel especially restful when you can take time apart and still know you are welcome back.';
    sections[0].items[1] = ['Living together', 'Separate corners or different evening routines might make shared time more enjoyable. Being able to choose company may be part of what makes it comforting.'];
    sections[1].items[1] = ['Making a custom your own', 'A regular meal with friends might offer the same familiarity as a family ritual. A sense of kinship may grow through repeated, freely chosen time together.'];
    sections[2].items[0] = ['Coming back into contact', 'Thinking a feeling through alone may help you find words for it. A pause can feel calming from the inside yet look like withdrawal to someone waiting for a reply.'];
  }
  if (area && sign === 'Scorpio' && house.number === 2) {
    sections[0].items[1] = ['Trust and obligations', 'A gift with unclear expectations might feel less comfortable than a smaller gift with clear terms. Its emotional cost may depend on whether either person expects something in return.'];
    sections[1].items[1] = ['What is yours to define', 'An object can matter because it marks a hard-won choice. Its significance may lie as much in the freedom it represents as in its practical use.'];
  }
  if (body && includeConnections && model.aspects?.length) {
    const closest = model.aspects.filter(a => a.bodies.includes(fact.body))
      .sort((a, b) => a.orb - b.orb || a.id.localeCompare(b.id))[0];
    if (closest) {
      const members = closest.bodies.map(name => model.placements.find(p => p.body === name));
      sections.push(section('Closest major aspect', [closest.label + ' · ' + closest.orb.toFixed(2) + '° orb',
        buildAspectNarrative(closest,members,sectors)?.intro??aspectSynopsis(closest,members)]));
    }
  }
  // Individual placements have one original integrated reading; the existing
  // educational sections remain available to other callers and aspect reading.
  const context = { verifiedHouse: !!house, group: body && house && marsGroupContext(fact, chart, model.placements, sectors) };
  const passages = body ? placementPassages(fact, context) : null;
  const narrative = passages?.map(passage => passage.text);
  const placementSections = narrative ? [
    { title: fact.body + ' in ' + sign, paragraphs: house
      ? [buildPlacementNarrative(fact, { verifiedHouse: false })[0]]
      : narrative },
    ...(house ? [
      { title: fact.body + ' in the ' + house.number + (house.number === 1 ? 'st' : house.number === 2 ? 'nd' : house.number === 3 ? 'rd' : 'th') + ' House',
        paragraphs: [houseExpression[fact.body][house.number - 1]] },
      { title: 'Integrated interpretation', paragraphs: passages.filter(p => p.role !== 'house').map(p => p.text) },
    ] : []),
  ] : null;
  return { intro, sections, ...(narrative?{narrative,placementSections,narrativeEvidence:placementNarrativeEvidence(fact,context),conventionSource:placementConventionSource}:{}) };
}
