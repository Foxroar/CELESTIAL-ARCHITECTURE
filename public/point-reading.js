// Short editorial examples for the Western tropical chart. The caller supplies
// calculated facts separately so a scene never supplies a missing placement.
const signStyles = {
  Aries: ['taking the first step', 'A small trial can make a vague idea easier to discuss.', 'Who else needs a turn before the pace is set?'],
  Taurus: ['finding a dependable rhythm', 'A familiar ritual can make change easier to approach.', 'Which part still feels worth keeping?'],
  Gemini: ['comparing ideas aloud', 'Asking two people the same question may reveal an assumption neither had named.', 'Which answer would you like to test?'],
  Cancer: ['protecting a sense of belonging', 'Remembering a small preference can make someone feel welcome.', 'Have you asked what would help this time?'],
  Leo: ['giving something personal a visible form', 'Sharing an unfinished idea may give someone else permission to contribute.', 'Whose contribution would you like to acknowledge?'],
  Virgo: ['working through particulars', 'One careful adjustment may ease a recurring frustration.', 'When would the result be good enough to use?'],
  Libra: ['making room for more than one perspective', 'Hearing both preferences can reveal an agreement neither person had considered.', 'What would you choose before trying to meet halfway?'],
  Scorpio: ['looking beneath the surface', 'You might want to understand what an arrangement asks of you before agreeing to it.', 'Which unanswered question matters enough to ask directly?'],
  Sagittarius: ['seeking a larger perspective', 'An unfamiliar example may loosen a conclusion that felt settled.', 'Which detail could change your understanding?'],
  Capricorn: ['building something that can hold up over time', 'Naming a realistic commitment can make an intention easier to trust.', 'Which responsibility is actually yours?'],
  Aquarius: ['making room for independent thought', 'A familiar arrangement may feel more welcoming once everyone can question how it works.', 'Where would a little space help you return to the conversation?'],
  Pisces: ['listening for feeling and possibility', 'An image or a story might help express something that is hard to say directly.', 'What could you ask to check your impression?'],
};

const bodyTopics = {
  Sun: ['Direction and identity', 'what you choose to stand for', 'Which choice felt like your own, even if nobody noticed it?'],
  Moon: ['Emotions and inner security', 'what helps you feel settled and cared for', 'After a difficult day, do you want company, time alone, or a little of each?'],
  Mercury: ['Thinking and conversation', 'how you arrive at an understanding', 'What did the other person hear when you put the idea into words?'],
  Venus: ['Affection and values', 'what makes an exchange feel worthwhile', 'Which small gesture would actually feel like care to you?'],
  Mars: ['Action and boundaries', 'how you act on a preference', 'Where could a clear request make the next step easier?'],
  Jupiter: ['Growth and discovery', 'what draws you toward a wider experience', 'Which small trial could tell you whether an opportunity fits?'],
  Saturn: ['Limits and commitments', 'what you can realistically sustain', 'Which promise still feels workable on an ordinary week?'],
  Uranus: ['Freedom and change', 'where you want room to do things differently', 'Which rule could you question without losing what already works?'],
  Neptune: ['Imagination and ideals', 'how you picture what might be possible', 'What part of the picture comes from experience and what remains a hope?'],
  Pluto: ['Power and renewal', 'how you respond when the terms of a situation change', 'Who gets to set the terms, and where would you like more say?'],
};

// Each house has two distinct topics so an empty house still has a useful reading.
const houseTopics = [
  ['First impressions', 'entering an unfamiliar situation', 'Introductions', 'Think of joining a group where nobody knows you yet. Which part of yourself do you bring forward first?', 'Personal agency', 'Setting the pace', 'Notice whether you get to choose your role or simply take the one that is offered.'],
  ['Money and everyday choices', 'what you keep, spend, and share', 'Privacy', 'A request to split a cost can reveal how much you want to explain about your own priorities.', 'Values and self-worth', 'What earns its place', 'Think of an object you keep for its history. What makes it valuable to you even if someone else would give it away?'],
  ['Learning and conversation', 'how ideas travel in daily life', 'Asking again', 'Recall the question that finally made an unfamiliar idea click.', 'Your local world', 'Small exchanges', 'Which passing conversation changed how you saw a familiar place?'],
  ['Home and living space', 'home, family ties, and private life', 'Room of your own', 'Think of the part of your home where you can set the pace. What makes it easier to unwind there?', 'Family and roots', 'Customs you choose', 'Consider one household tradition you would keep and one you might adapt. How would you explain the difference to someone you love?'],
  ['Play and creative work', 'making things for the pleasure of it', 'Experimenting', 'Which idea would you try if it never had to become a finished piece?', 'Joy and recognition', 'Finding an audience', 'Notice whether sharing your work adds pleasure or changes what you make.'],
  ['Daily rhythms', 'the routines that sustain everyday life', 'A workable habit', 'Think of one repeated task. Where could a small adjustment make it easier to return tomorrow?', 'Care and contribution', 'Invisible work', 'Which bit of upkeep goes unnoticed until someone stops doing it?'],
  ['One-to-one relationships', 'how two people make an agreement', 'Naming preferences', 'Recall a small agreement that worked because both people said what they wanted.', 'Commitments', 'Revisiting the terms', 'Which expectation could use a fresh conversation now that circumstances have changed?'],
  ['Shared resources', 'what people entrust to each other', 'Clear agreements', 'Think about lending something important. What would you like both people to understand beforehand?', 'Trust and privacy', 'Choosing what to share', 'Where does an explicit invitation make disclosure feel easier?'],
  ['Learning and exploration', 'encounters that widen your perspective', 'A different account', 'When did another person’s experience change a question you were asking?', 'Beliefs and meaning', 'Revising an idea', 'Which belief has become more nuanced with experience?'],
  ['Public responsibilities', 'the work others rely on you to do', 'Being accountable', 'Which responsibility would you want someone to explain before you took it on?', 'Reputation and direction', 'Being seen', 'What do you want others to understand about the effort behind a visible result?'],
  ['Friendships and groups', 'your place among people with shared interests', 'Belonging', 'Recall a group that made joining easy. What did someone actually do?', 'Shared aims', 'Making a contribution', 'Which common goal gives you a reason to return even when the task is ordinary?'],
  ['Solitude and reflection', 'what unfolds away from an audience', 'Time to yourself', 'What becomes easier to notice when you have an unclaimed hour?', 'Private creative life', 'Quiet beginnings', 'Is there an idea you would like to develop a little further before showing it to anyone?'],
];

export function pointReading(fact, model, sectors, theme) {
  const section = (title, ...items) => ({ title, items });
  if (fact.kind === 'aspect') {
    if (!theme) return;
    const members = fact.bodies.map(body => model.placements.find(p => p.body === body));
    if (members.some(p => !p)) return;
    return { intro: theme.revelation, sections: [
      ...members.map(p => section(bodyTopics[p.body][0],
        [p.label, 'One question here is ' + bodyTopics[p.body][1] + '. ' + signStyles[p.sign][1]],
        ['In daily life', bodyTopics[p.body][2]])),
      section('How the two can interact', ['A possibility', theme.gift], ['A tension', theme.shadow], ['Try it', theme.direction[0]]),
    ] };
  }
  if (!['placement', 'house', 'sign'].includes(fact.kind)) return;
  const house = fact.kind === 'house' ? fact : sectors.find(s => s.kind === 'house' &&
    (fact.kind === 'sign' ? s.sign === fact.sign : s.number === fact.house));
  const sign = fact.sign;
  const [style, example, question] = signStyles[sign];
  const area = house && houseTopics[house.number - 1];
  const body = fact.kind === 'placement' && bodyTopics[fact.body];
  const context = area ? ' In House ' + house.number + ', that question plays out around ' + area[1] + '.' : '';
  let intro = body ? fact.label + ' brings ' + style + ' into ' + body[1] + '.' + context :
    sign + ' offers a symbolic lens of ' + style + (area ? ' in matters of ' + area[1] : '') + '.';
  const sections = [];
  if (area) {
    sections.push(section(area[0], [area[2], area[3]], [sign + ' in this setting', example]),
      section(area[4], [area[5], area[6]], ['A question to explore', question]));
  } else {
    sections.push(section(sign + ' in daily life', ['One possible expression', example], ['Something to notice', question]));
  }
  if (body) {
    sections.push(section(body[0], ['A personal check-in', body[2]], ['Small experiment', theme.direction[0]]));
  } else {
    const occupants = model.placements.filter(p => p.sign === sign);
    sections.push(section('Connections in your chart', ...(occupants.length ? occupants.map(p =>
      [p.label, 'Here the same style colors ' + bodyTopics[p.body][1] + '. ' + bodyTopics[p.body][2]]) :
      [['An unoccupied sign', 'No calculated planet is shown here. You can still use the questions above to explore this symbolism.']])));
  }
  if (body && fact.body === 'Moon' && sign === 'Aquarius' && house?.number === 4) {
    intro = 'An Aquarius Moon in the fourth house puts two needs in conversation: having a place to belong and having room to think for yourself. Home might feel especially restful when you can take time apart and still know you are welcome back.';
    sections[0].items[1] = ['Living together', 'Separate corners or different evening routines might make shared time more enjoyable. Which arrangement lets you seek company freely?'];
    sections[1].items[1] = ['Making a custom your own', 'A regular meal with friends might offer the same familiarity as a family ritual. Notice which part makes you feel at home: the people, the repetition, or the freedom to turn up as yourself.'];
    sections[2].items[0] = ['Coming back into contact', 'Thinking a feeling through alone may help you find words for it. If someone reads that pause as distance, would it help to tell them when you want to talk again?'];
  }
  if (area && sign === 'Scorpio' && house.number === 2) {
    sections[0].items[1] = ['Trust and obligations', 'A gift with unclear expectations might feel less comfortable than a smaller gift with clear terms. What would you want to know before accepting?'];
    sections[1].items[1] = ['What is yours to define', 'An object can matter because it marks a hard-won choice. If it disappeared, which part of its meaning would still belong to you?'];
  }
  return { intro, sections };
}
