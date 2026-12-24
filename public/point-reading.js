import { compassNarrative } from './reading-practice.js';
import { definitionReading } from './placement-definitions.js';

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

function placementExamples(fact, model, sectors, theme) {
  const section = (title, ...items) => ({ title, items });
  if (fact.kind === 'aspect') {
    if (!theme) return;
    const members = fact.bodies.map(body => model.placements.find(p => p.body === body));
    if (members.some(p => !p)) return;
    return { intro: theme.revelation, sections: [
      ...members.map(p => section(bodyTopics[p.body][0],
        [p.label, 'This placement describes ' + bodyTopics[p.body][1] + '. ' + signStyles[p.sign][1]],
        ['In daily life', bodyTopics[p.body][2]])),
      section('How the two can interact', ['A possibility', theme.gift], ['A tension', theme.shadow]),
    ] };
  }
  if (!['placement', 'house', 'sign'].includes(fact.kind)) return;
  const house = fact.kind === 'house' ? fact : sectors.find(s => s.kind === 'house' &&
    (fact.kind === 'sign' ? s.sign === fact.sign : s.number === fact.house));
  const sign = fact.sign;
  const [style, example, nuance] = signStyles[sign];
  const area = house && houseTopics[house.number - 1];
  const body = fact.kind === 'placement' && bodyTopics[fact.body];
  const context = area ? ' In House ' + house.number + ', this symbolism centers on ' + area[1] + '.' : '';
  let intro = body ? fact.label + ' brings ' + style + ' into ' + body[1] + '.' + context :
    sign + ' offers a symbolic lens of ' + style + (area ? ' in matters of ' + area[1] : '') + '.';
  const sections = [];
  if (area) {
    sections.push(section(area[0], [area[2], area[3]], [sign + ' in this setting', example]),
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
  return { intro, sections };
}

export function pointReading(fact, model, sectors, theme) {
  const article = definitionReading(fact, model, sectors, placementExamples(fact, model, sectors, theme));
  return article ? { ...article, personal: personalPointReading(fact, model, sectors) } : article;
}

// Original editorial prose. These are symbolic possibilities, not assessments.
const personalSigns = {
  Aries: ['You may discover what you want by taking the first step. Courage grows through movement, and a fresh challenge can bring you back to yourself.', 'Your speed can leave little room to notice hesitation, including your own.', 'Let initiative open the door, then pause long enough to decide whether you want to keep walking through it.'],
  Taurus: ['You may value what has proved dependable: a promise kept, a skill built patiently, or something beautiful enough to live with every day.', 'Endurance can become staying simply because you have already invested so much.', 'Keep your gift for building steadily, while allowing a changed need to be a good enough reason to change course.'],
  Gemini: ['You may come alive when there is something to discover, compare or put into words. Your curiosity can help people see an option they had missed.', 'Keeping every possibility open can scatter attention or delay a decision you are ready to make.', 'Give one promising idea enough time to become useful; choosing it for now does not close your mind.'],
  Cancer: ['You may notice what makes a person feel welcome before they ask for it. Memory, care and a sense of belonging can give your choices emotional depth.', 'Protecting what matters can become anticipating rejection or holding on to an old version of someone.', 'Let care respond to what is happening now. You can be attentive without taking responsibility for every feeling around you.'],
  Leo: ['You may want what you do to carry something unmistakably your own. Warmth, play and the courage to be seen can encourage others to participate too.', 'A muted response can feel like a judgment of you, even when it says little about your worth.', 'Keep creating from what moves you. Appreciation is welcome, but it need not decide whether your contribution deserves to exist.'],
  Virgo: ['You may spot the small adjustment that makes something work. Your attention becomes a gift when it brings order, usefulness or relief to a difficult situation.', 'The search for improvement can make it hard to recognize when enough has already been done.', 'Give precision a purpose and a stopping point. Your care is valuable even when the result remains human and imperfect.'],
  Libra: ['You may be quick to see another side of a situation and find language that lets people meet. Fairness can matter as much as getting your own way.', 'Understanding everyone else can leave your own preference unnamed, or make an uneasy agreement look more settled than it is.', 'Bring your own view into the conversation early. A real balance has room for your needs as well as another person’s.'],
  Scorpio: ['You may want to know what is real beneath a reassuring surface. When something matters, you can bring sustained attention, emotional honesty and a willingness to stay with difficult truths.', 'That depth can become exhausting when uncertainty starts to look like proof that something is being withheld. Protecting trust can turn into testing it.', 'Keep your discernment, but let trust grow from what people actually do. You can name a boundary or ask a direct question without having to uncover every hidden motive.'],
  Sagittarius: ['You may feel most engaged when an experience opens a larger horizon. Your enthusiasm can help you connect a difficult moment with a wider sense of possibility.', 'A compelling explanation can carry you past an inconvenient detail or a promise that needs practical support.', 'Let conviction stay curious. Checking the details can give your vision a stronger chance of becoming something you can live.'],
  Capricorn: ['You may take satisfaction in making something dependable. Patience and a clear sense of responsibility can help you carry an intention through the less exciting work it requires.', 'Competence can become a role you feel unable to put down, even when you need support or rest.', 'Choose responsibilities that serve your values, and share what can be shared. Being reliable does not require being endlessly available.'],
  Aquarius: ['You may need room to think independently and question arrangements that others take for granted. That distance can reveal a fairer or more inventive possibility.', 'Thinking clearly about a situation can sometimes take the place of letting yourself feel involved in it.', 'Keep your independence while staying curious about the people affected. An idea becomes more useful when it can respond to a particular person’s experience.'],
  Pisces: ['You may pick up the mood of a moment and find meaning through images, music, stories or quiet impressions. Imagination can help you understand what literal explanations leave out.', 'An impression can become so vivid that it is difficult to separate what you sensed from what you know.', 'Give your sensitivity a clear boundary and your imagination a form. Checking an impression can protect its value rather than diminish it.'],
};
const personalPlanets = {
  Sun: ['what makes your choices feel like your own', 'Your sense of purpose grows when your commitments express something you actually value.'],
  Moon: ['what helps you feel safe enough to be yourself', 'Your emotional rhythms deserve attention before you reach the point of having nothing left to give.'],
  Mercury: ['how you think, learn and put your experience into words', 'The way you ask a question can matter as much as the answer you reach.'],
  Venus: ['how you give affection and recognize what is worth choosing', 'Pleasure, closeness and your own preferences can all have a place in the same decision.'],
  Mars: ['how you pursue a desire and defend a boundary', 'Your energy becomes more effective when you know what you are acting for, not only what you are reacting to.'],
  Jupiter: ['how you build confidence and make room for a larger life', 'Growth can include revising a belief as well as following it with enthusiasm.'],
  Saturn: ['how you handle responsibility, limits and the work of building confidence', 'A limit can help you focus your effort, but it does not have to become the final definition of your ability.'],
  Uranus: ['where you question expectations and need freedom to find another way', 'A useful change gives you more room to live, while respecting what still supports you.'],
  Neptune: ['how you respond to imagination, longing and ideals', 'You can honor an ideal while asking what it requires in practice.'],
  Pluto: ['how you approach deep attachments and situations where control matters', 'Understanding an attachment can give you choices that trying to control everything cannot.'],
};
const personalHouses = [
  'how you enter a room, take initiative and let others meet you',
  'your money, possessions and the values that help you decide what is worth keeping',
  'your everyday conversations, learning and exchanges with the people nearby',
  'your home, roots and the private space where you can let your guard down',
  'your creative work, pleasure and willingness to share something personal',
  'your daily work, routines and the practical care that keeps life sustainable',
  'your close partnerships and the agreements you make with another person',
  'shared resources, trust and the terms on which you let others close',
  'your beliefs, education and encounters with unfamiliar ways of living',
  'your public responsibilities, ambitions and the work you want to stand behind',
  'friendships, communities and the future you want to help build',
  'solitude, private reflection and what needs room away from an audience',
];

const personalCombinations = {
  'Sun/Scorpio/2': [
    'You may feel most yourself when you know what you stand for and can support it with choices of your own. With your Sun in Scorpio in the second house, security can mean more than having enough: it can mean knowing that what you have built reflects your values and cannot easily be used to direct your life.',
    'Your strength here can be the patience to develop a resource, skill or commitment deeply. The difficult edge appears when a threat to your finances or possessions begins to feel like a threat to who you are. You may hold on harder precisely when a calmer reassessment would give you more freedom.',
    'A steadier expression lets self-respect guide what you earn and keep without asking those things to prove your worth. You can protect what matters while allowing your priorities to change. The question of value becomes something you actively choose rather than something you must continually defend.',
  ],
  'Mercury/Scorpio/2': [
    'You may want to understand the terms beneath a promise before you commit your time, money or trust. Mercury in Scorpio in the second house can bring a searching mind to questions of value: what something costs, what is left unsaid, and whether an agreement actually serves you.',
    'That attention can help you catch an inconsistency or ask the question everyone else has skipped. Under pressure, though, careful analysis can become a search for certainty that no amount of checking will satisfy. A possibility can begin to feel like a fact simply because you have examined it so often.',
    'Give your inquiry a clear purpose. Separate what you know from what you suspect, ask for the missing terms, and decide what information is enough for the choice in front of you. Your mind can protect your interests without having to remain on watch all the time.',
  ],
  'Venus/Scorpio/2': [
    'You may value affection that has substance: loyalty expressed through consistent care, a gift chosen with real attention, or a shared pleasure that feels deeply personal. Venus in Scorpio in the second house brings feeling into what you treasure and whom you allow close.',
    'Your devotion can make care feel wholehearted. The vulnerable edge is that a possession, gift or financial arrangement can become a test of love. If security feels uncertain, holding tightly to what represents the bond may seem easier than naming what you need from the person.',
    'Let closeness be supported by clear agreements and freely chosen generosity. You can appreciate what you share without treating ownership as reassurance. Saying what makes you feel valued gives your depth of affection a more trustworthy place to go.',
  ],
  'Uranus/Scorpio/2': [
    'You may question whether the usual definitions of success and security actually fit you. Uranus in Scorpio in the second house can describe a wish to understand the power attached to money and possessions, then find a way of supporting yourself that leaves room for independence.',
    'Your gift may be seeing an alternative where a familiar arrangement looks fixed. The tension is that escaping a restriction can become more urgent than understanding what the arrangement still provides. A sudden change can create freedom in one area while making another less secure.',
    'Test the alternative before asking it to carry your whole life. Keep what supports your independence and change the terms that compromise it. Uranus shares its sign with a generation; this house gives that shared symbolism a more particular setting, rather than promising disruption or exceptional ability.',
  ],
  'Moon/Aquarius/4': [
    'You may need both a place to belong and enough space within it to think for yourself. With your Moon in Aquarius in the fourth house, home can feel safest when closeness does not require constant togetherness or agreement.',
    'Your ability to step back can bring perspective to a charged family moment. Yet explaining a feeling is not always the same as letting someone know you are having it. A pause that helps you settle may look like withdrawal to a person waiting for contact.',
    'Make your need for space understandable, and give connection a way back in. A simple promise to return to the conversation can protect your independence while reassuring someone you care about. You can build belonging around chosen rhythms rather than an inherited picture of what home must be.',
  ],
};

export function personalPointReading(fact, model, sectors) {
  const house = sectors.find(s => s.kind === 'house' && s.number === (fact.kind === 'house' ? fact.number : fact.house));
  const combination = personalCombinations[[fact.body, fact.sign, house?.number].join('/')];
  if (combination && fact.kind === 'placement') return combination;
  const setting = house ? `This comes into focus through ${personalHouses[house.number - 1]}.` : '';
  if (fact.kind === 'aspect') {
    const members = fact.bodies?.map(body => model.placements.find(p => p.body === body));
    if (members?.length !== 2 || members.some(p => !p || !personalPlanets[p.body] || !personalSigns[p.sign])) return [];
    const theme = { focusId: fact.id || 'selected', evidenceReferences: [], direction: [] };
    const paragraphs = compassNarrative(theme, { sourceReferences: [{ ...fact, id: theme.focusId }], scope: 'natal' });
    return [...paragraphs, ...members.map(p => `${p.body} in ${p.sign} brings this into ${personalPlanets[p.body][0]}. ${personalSigns[p.sign][0]}${sectors.some(s => s.kind === 'house' && s.number === p.house) ? ' Here it touches ' + personalHouses[p.house - 1] + '.' : ''}`)];
  }
  const sign = personalSigns[fact.sign];
  if (!sign) return [];
  if (fact.kind === 'pattern') {
    const members = model.placements.filter(p => fact.bodies?.includes(p.body) && p.sign === fact.sign);
    if (!members.length) return [];
    return [
      `Your ${fact.sign} stellium brings several parts of your chart into the same conversation. ${sign[0]} ${setting}`.trim(),
      members.map(p => `${p.body} brings attention to ${personalPlanets[p.body]?.[0] ?? 'its own part of the chart'}.`).join(' ') + ' Sharing a sign gives these different needs a common style; it does not make them interchangeable or automatically place them in conjunction.',
      `${sign[1]} With several planets here, it may be useful to notice whether one familiar response is trying to solve every kind of problem. ${sign[2]}`,
    ];
  }
  const planet = personalPlanets[fact.body];
  return [planet ? `With ${fact.body} in ${fact.sign}, this reading speaks to ${planet[0]}. ${sign[0]}` : sign[0],
    [setting, planet?.[1]].filter(Boolean).join(' '), sign[1] + ' ' + sign[2]].filter(Boolean);
}
