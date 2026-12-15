import { placementLens } from './placement-lenses.js';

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
  ['joining a new group or stepping into an unfamiliar role', 'the first impression you make and the pace at which you let others respond'],
  ['setting a budget or deciding what is worth keeping', 'the difference between what feels valuable and what you can afford to maintain'],
  ['explaining a misunderstanding to a neighbor, classmate, or sibling', 'how well an idea survives being put in another person’s words'],
  ['negotiating privacy, care, or routines with the people you live with', 'what gives you a sense of home and what that arrangement asks of others'],
  ['showing someone a piece of work you made for pleasure', 'whether the work still feels worth making after someone else reacts to it'],
  ['changing the way a repeated task is done or divided', 'who does the upkeep and whether the routine still serves its purpose'],
  ['revisiting an agreement with a partner, collaborator, or client', 'whether both people can say what they want and decline a term freely'],
  ['sharing money, care, a confidence, or another consequential resource', 'who has access, who carries the risk, and how clearly those terms are understood'],
  ['meeting a teacher, text, or tradition that challenges a settled belief', 'which assumptions come from direct experience and which were inherited'],
  ['taking responsibility for a result that other people will see', 'the terms on which you ask for authority and how you account for the outcome'],
  ['choosing a role in a friendship circle or group project', 'whether the shared goal makes room for different ways of contributing'],
  ['returning to a private practice or idea after the demands of the day subside', 'what becomes easier to notice when there is no audience to satisfy'],
];

const reflectionChecks = {
  Sun: 'which choice would still feel worth making without recognition',
  Moon: 'what helped you settle and whether you were able to ask for it plainly',
  Mercury: 'whether the explanation can be restated accurately by someone who heard it',
  Venus: 'whether each person’s preferences were voiced and the exchange was freely chosen',
  Mars: 'what changed after you acted and whether others still had time to respond',
  Jupiter: 'whether the opportunity produced learning or mostly added commitments',
  Saturn: 'whether the limit you set made a responsibility easier to keep',
  Uranus: 'whose options increased after the change and who lost a useful arrangement',
  Neptune: 'which part of the impression you observed directly and which part still needs to be checked',
  Pluto: 'who had a real choice about the terms before and after the decision',
};

const placementStudies = {
  'Moon Aquarius 4': [
    'An Aquarius Moon in the fourth house puts two needs in conversation. Home may feel especially restful when you have room to think independently and still know you are welcome back.',
    'Separate evening routines or corners of a room can make shared time easier to choose freely. The same principle can apply to family customs. A recurring meal with friends may feel as sustaining as a ritual you inherited.',
    'Taking time alone can help a feeling find words. That pause can look like withdrawal to someone waiting for a reply. Naming when you intend to reconnect gives both needs room.',
  ],
  'Pluto Sagittarius 9': [
    'Pluto in Sagittarius in the ninth house brings power and conviction into the realm of beliefs, education, and encounters with other ways of life. A change of mind may matter because it also changes whose judgment you trust.',
    'A teacher, text, or encounter with another tradition may expose a gap between a familiar explanation and lived experience. The useful work may be recovering your own judgment while keeping what still holds up in the tradition.',
    'Conviction can make it possible to question inherited authority. A new belief can also become as hard to question as the one it replaced. Notice whether it lets you listen to a dissenting account on its own terms.',
  ],
};

const aspectTypes = {
  conjunction: [0, 'In a conjunction the two symbolic functions can arrive as a single impulse.', 'It can help to give each function a separate job when one starts to speak for both.'],
  sextile: [60, 'A sextile can offer a practical opening when you deliberately bring the two functions together.', 'The opening can remain unused if you wait for the pairing to happen by itself.'],
  square: [90, 'A square can feel like two legitimate demands pressing for different responses at the same time.', 'Giving each demand a turn may show which cost you were about to overlook.'],
  trine: [120, 'A trine can symbolize a familiar route from one function to the other.', 'The ease of that route can hide a useful alternative when circumstances change.'],
  opposition: [180, 'An opposition can make the two functions especially visible at opposite ends of a decision.', 'Consider the part of each position worth keeping before trying to settle the whole choice.'],
};

const aspectStudies = {
  'sextile Mars Pluto': 'Mars supplies the will to act. Pluto asks who controls the terms and what must change for an action to matter. Together they may describe the usefulness of a small, decisive intervention. Its test is whether the step gives others room to choose or simply concentrates leverage in your hands.',
  'sextile Neptune Pluto': 'Neptune concerns the ideals a culture can imagine. Pluto concerns the power that lets some ideals reshape institutions and leaves others unheard. This aspect invites a reflection on how a compelling image can mobilize people and on whose interests are served when that image becomes the accepted story.',
  'sextile Jupiter Neptune': 'Jupiter can expand the audience or reach of a possibility imagined by Neptune. Meaningful growth may come from giving the ideal a concrete venue, partner, or deadline. The pairing can also amplify a hope before anyone has checked what it promises in practice.',
  'square Mars Mercury': 'Mercury wants to name the issue accurately. Mars wants a response while the moment is still open. In a fast exchange, a firm answer can move things forward while repeating a misunderstanding. A brief restatement of the other person’s point can preserve both speed and accuracy.',
  'square Saturn Uranus': 'Saturn asks what keeps the arrangement accountable. Uranus asks why the arrangement has to take that particular form. The tension can become useful when you identify which rule protects someone and which rule merely preserves the familiar method.',
  'conjunction Mercury Sun': 'Mercury supplies words and distinctions while the Sun lends them personal direction. An idea can become easier to communicate when you know what you are trying to stand for. A disagreement about the idea may also feel like a judgment about the speaker, even when the two can be considered separately.',
};

const slowPlanets = new Set(['Uranus', 'Neptune', 'Pluto']);
const section = (title, ...items) => ({ title, items });

function verifiedHouse(placement, sectors) {
  return sectors.find(({ kind, number, sign }) => kind === 'house' && number === placement.house && sign === placement.sign);
}

function position(placement, house) {
  const degrees = Number.isFinite(placement.degree) ? ' · ' + placement.degree.toFixed(2) + '°' : '';
  return placement.label + degrees + (house ? ' · House ' + house.number : '');
}

function placementReading(fact, house) {
  const { body, sign } = fact;
  const [topic, functionName, explanation] = bodyTopics[body];
  const [approach, , nuance] = signStyles[sign];
  const lens = placementLens(body, sign);
  const study = placementStudies[[body, sign, house?.number].join(' ')];
  const sections = [section(fact.label, ['', lens])];
  let intro = 'In this symbolic reading, ' + body + ' points to ' + functionName + ', and ' + sign +
    ' describes a style of ' + approach + '.';

  if (house) {
    const area = houseTopics[house.number - 1];
    const [scene, stakes] = houseScenes[house.number - 1];
    intro = study?.[0] ?? intro + ' House ' + house.number + ' gives that combination a setting in ' + area[1] + '.';
    sections.push(section('House ' + house.number + ' · ' + area[0],
      ['', study?.[1] ?? 'Consider ' + scene + '. Here, ' + approach + ' can shape ' + stakes + '.']),
      section('Strength and tension',
        ['', study?.[2] ?? nuance + ' In this setting, notice ' + reflectionChecks[body] + '.']));
  } else {
    sections.push(section(topic, ['', explanation], ['Strength and tension', nuance]));
  }

  return { intro, facts: [position(fact, house)], sections };
}

function aspectReading(fact, model, sectors) {
  const endpoints = fact.bodies.map(body => model.placements.find(p => p.body === body));
  const dynamic = aspectTypes[fact.type];
  if (!dynamic || endpoints.some(p => !p || !placementLens(p.body, p.sign))) return;
  const [angle, meaning, tension] = dynamic;
  const houses = endpoints.map(p => verifiedHouse(p, sectors));
  const [left, right] = endpoints;
  const pair = aspectStudies[[fact.type, ...[...fact.bodies].sort()].join(' ')];
  const sections = endpoints.map((p, index) => {
    const house = houses[index];
    const context = house ? ' In House ' + house.number + ', this can be explored while ' + houseScenes[house.number - 1][0] + '.' : '';
    return section(position(p, house), ['', placementLens(p.body, p.sign) + context]);
  });
  const linkedFunctions = 'Here it connects ' + bodyTopics[left.body][1] + ' (' + left.body + ') with ' +
    bodyTopics[right.body][1] + ' (' + right.body + ').';
  sections.push(section('How the placements interact', ['', meaning + ' ' + linkedFunctions], ['', pair ?? tension]));
  if (fact.bodies.every(body => slowPlanets.has(body))) {
    sections.push(section('Shared context', ['', 'Both planets move slowly, so this contact can be shared by many people born around the same period. The calculated houses give the symbolism more individual context when they are available.']));
  }
  return {
    intro: 'This natal ' + fact.type + ' links ' + left.label + ' with ' + right.label + '.',
    facts: [angle + '° aspect · ' + fact.orb.toFixed(2) + '° orb'],
    sections,
  };
}

export function pointReading(fact, model, sectors) {
  if (fact.kind === 'aspect') return aspectReading(fact, model, sectors);
  if (!Object.hasOwn(signStyles, fact.sign)) return;
  if (fact.kind === 'placement' && placementLens(fact.body, fact.sign)) {
    return placementReading(fact, verifiedHouse(fact, sectors));
  }
  if (!['house', 'sign'].includes(fact.kind)) return;
  const house = fact.kind === 'house' ? fact : sectors.find(s => s.kind === 'house' && s.sign === fact.sign);
  const sign = fact.sign;
  const [style, example, nuance] = signStyles[sign];
  const area = house && houseTopics[house.number - 1];
  const intro = sign + ' offers a symbolic lens of ' + style + (area ? ' in matters of ' + area[1] : '') + '.';
  const sections = [];
  if (area) {
    sections.push(section(area[0], [area[2], area[3]], [sign + ' in this setting', example]),
      section(area[4], [area[5], area[6]], ['How this can play out', nuance]));
    if (sign === 'Scorpio' && house.number === 2) {
      sections[0].items[1] = ['Trust and obligations', 'A gift with unclear expectations might feel less comfortable than a smaller gift with clear terms. Its emotional cost may depend on whether either person expects something in return.'];
      sections[1].items[1] = ['What is yours to define', 'An object can matter because it marks a hard-won choice. Its significance may lie as much in the freedom it represents as in its practical use.'];
    }
  } else {
    sections.push(section(sign + ' in daily life', ['One possible expression', example], ['Strength and tension', nuance]));
  }
  const occupants = model.placements.filter(p => p.sign === sign && (!house || p.house === house.number) && placementLens(p.body, p.sign));
  sections.push(section('Connections in your chart', ...(occupants.length ? occupants.map(p =>
    [p.label, placementLens(p.body, p.sign)]) :
    [['Chart placements', 'No calculated planet is shown here. The interpretation describes the sign itself.']])));
  return { intro, sections };
}
