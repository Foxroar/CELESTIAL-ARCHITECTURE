import { jupiterConjunction, majorContact, saturnSunGeometry, transitLimit, transitTargets } from './transit-aspects.js';

export const reflectionVersion = 'mars-sun-square/1';

// Original Western symbolic readings reviewed for the named contact and natal contexts below.
const readings = {
  'transit-mars-conjunction-natal-sun-taurus-10': {
    version: 'mars-sun-conjunction/1',
    passage: 'A Taurus Sun in the tenth house can speak to the standard of work you want your name to stand for. In this reading, a conjunction gathers the push of Mars around that same commitment. Imagine signing off on something you have made. With the pen already in your hand, the wish to finish can feel a lot like readiness. Turning that energy toward one final test gives it a precise job. You get to see whether the thing you are about to sign actually does what you promised.',
    question: 'Before you put your name to the work, what one test would tell you it is ready?',
  },
  'transit-moon-sextile-natal-sun-taurus-10': {
    version: 'moon-sun-sextile/1',
    passage: 'A Taurus Sun in the tenth house can describe the trust that grows when people see you turn up for a responsibility again and again. A sextile from the moving Moon offers an image of how that steadiness might be supported. Picture someone offering to sit beside you while you prepare for a difficult conversation. They need no part in the conversation itself. Their company might make the preparation feel a little less lonely. In this reading the opening is small, and you can decide whether that kind of company suits you.',
    question: 'If someone offered to keep you company while you prepared, what kind of presence would feel welcome?',
  },
  'transit-moon-trine-natal-sun-taurus-10': {
    version: 'moon-sun-trine/1',
    passage: 'A Taurus Sun in the tenth house can speak to the steady care you bring to work others count on. In a symbolic reading, the Moon trine offers an image of that care coming easily. Picture preparing a room for a gathering you lead. You know where the chairs go, and setting them out feels almost restful. If there’s time left before people arrive, you might sit in the room you’ve made ready and enjoy the quiet.',
    question: 'Where does your work already have an easy rhythm, and what would it feel like to leave a little room around it?',
  },
  'transit-moon-opposition-natal-sun-taurus-10': {
    version: 'moon-sun-opposition/1',
    passage: 'A Taurus Sun in the tenth house can speak to the reliability people know you for. The Moon’s opposition offers a way to look at that public role alongside a need you might express more easily in private. Imagine people turning to you for reassurance at the end of a difficult project, just when you wish someone would ask how you’re doing. You might keep the check-in you promised and tell someone you trust what you’d like for yourself afterward. Both kinds of care can matter.',
    question: 'What would you like someone to ask you after a day when others have counted on you?',
  },
  'moon-taurus-10': {
    version: 'moon-sun-square/1',
    passage: 'A Taurus Sun in the tenth house can give public commitments a steady rhythm. Others may know your work by the care you bring to it each time. In a symbolic reading, the moving Moon brings a shorter rhythm into that same scene. Imagine arriving to lead a familiar meeting on a morning when you would welcome a few quiet minutes before anyone needs your attention. The square gives that small, immediate need a place beside the role you have built over years. Taking a moment to settle can be part of how you show up for the work.',
    question: 'What small comfort would help you feel present before the next thing people count on you for?',
  },
  'taurus-10': {
    version: reflectionVersion,
    passage: 'Reliability has a public face here. A Taurus Sun in the tenth house can give lasting weight to work that others come to rely on. In this snapshot, the square from moving Mars brings the urge to intervene into the picture. Imagine noticing a flaw in a process you helped establish. Fixing it quietly might keep things running today, yet leave everyone dependent on you for the next repair. Showing one other person how the fix works could give that same impulse a more lasting use.',
    question: 'If a responsibility like that comes to mind, what would you want someone else to be able to carry on without you?',
  },
  'taurus-4': {
    version: reflectionVersion,
    passage: 'At home, a small repetition can hold a great deal of meaning. A Taurus Sun in the fourth house can speak to the comfort of finding a familiar place or ritual waiting for you. The square from moving Mars puts a temporary wish for change alongside that attachment. Clearing a crowded table, for example, could make room to sit together again. Clearing away the objects someone associates with those evenings could also undo part of what made the table feel like home. One corner is enough space to try the change and discover what is worth keeping.',
    question: 'If you could change one part of a familiar space, what would you leave in place so it still felt like yours?',
  },
};

export const personalSquaresVersion = 'personal-squares/2';

function hasMeasuredSeparation(evidence) {
  const { fixed, moving, separation } = evidence ?? {};
  if (![fixed?.longitude, moving?.longitude].every(value => Number.isFinite(value) && value >= 0 && value < 360)) return false;
  const gap = Math.abs(moving.longitude - fixed.longitude);
  return separation === Math.min(gap, 360 - gap);
}

export function hasMeasuredSquareGeometry(evidence) {
  if (!hasMeasuredSeparation(evidence)) return false;
  const { separation, orb } = evidence;
  return evidence.units === 'degrees' && evidence.targetDegrees === transitTargets.square && evidence.limitDegrees === transitLimit &&
    evidence.phase === 'indeterminate' &&
    orb === Math.abs(separation - transitTargets.square) && evidence.status === (orb <= transitLimit ? 'square' : 'outside-orb');
}

export function reviewedContext(evidence) {
  const { source, fixed, moving } = evidence ?? {};
  if (source?.houseSystem !== 'Whole Sign' || !source.coordinates ||
      source.zodiac !== 'Tropical' || source.frame !== 'Geocentric' || fixed?.layer !== 'natal' ||
      fixed.body !== 'Sun' || fixed.factId !== 'placement-sun' || fixed.sign !== 'Taurus' ||
      moving?.layer !== 'transit' || !['Mars', 'Moon'].includes(moving.body)) return null;
  if (evidence.status !== 'square') {
    if (fixed.house !== 10 || evidence.phase !== 'indeterminate' || !hasMeasuredSeparation(evidence)) return null;
    const expected = majorContact(moving.body, evidence.separation);
    if (!expected || evidence.status !== expected.aspect ||
        !Object.entries(expected).every(([key, value]) => evidence[key] === value)) return null;
    const key = expected.id + '-taurus-10';
    return Object.hasOwn(readings, key) ? key : null;
  }
  if (!hasMeasuredSquareGeometry(evidence)) return null;
  const key = (moving.body === 'Moon' ? 'moon-taurus-' : 'taurus-') + fixed.house;
  return Object.hasOwn(readings, key) ? key : null;
}

export function citePersonalContact(evidence) {
  const context = reviewedContext(evidence);
  if (!context) return { evidence };
  const version = readings[context].version;
  return { evidence, reflection: { version, context, evidence } };
}

export function readPersonalReflection(citation, evidence) {
  if (!citation || !Object.hasOwn(readings, citation.context) ||
      citation.context !== reviewedContext(evidence) ||
      JSON.stringify(citation.evidence) !== JSON.stringify(evidence)) return null;
  const { version, passage, question } = readings[citation.context];
  return citation.version === version ? { passage, question } : null;
}

const pairedReadings = {
  'two-currents/1': {
    marsContext: 'transit-mars-conjunction-natal-sun-taurus-10',
    moonContext: 'transit-moon-sextile-natal-sun-taurus-10',
      passage: 'Picture a piece of work you’re almost ready to put your name to. You might know exactly which detail deserves one last check. Someone who has watched you work might offer to sit with you while you make it. There can be room for both gestures at the same table. You keep the care and judgment that make the work yours, and you get to accept a little company for the final stretch.',
      question: 'What part would you like to see through yourself, and what kind of company would feel welcome?',
  },
  'two-currents-dual-square/1': {
    marsContext: 'taurus-10',
    moonContext: 'moon-taurus-10',
    passage: 'Picture the same snag turning up in work people rely on you to keep steady. You can already see how to fix it, but after a long meeting you may need a moment before you can explain what keeps going wrong. Give yourself that pause. When you come back, you could show a colleague where the snag begins and agree on who will take the next repair. You can care about the work and still be clear about how much of it you can carry.',
    question: 'After you have had a moment to settle, what part of the next repair could you ask someone else to take on?',
  },
};

// Each component carries the full-precision evidence used by its own reviewed reading.
export function citePairedReflection({ Mars, Moon }) {
  const match = Object.entries(pairedReadings).find(([, reading]) =>
    Mars?.context === reading.marsContext && Moon?.context === reading.moonContext);
  if (!match || !readPersonalReflection(Mars, Mars.evidence) ||
      !readPersonalReflection(Moon, Moon.evidence)) return null;
  const a = Mars.evidence, b = Moon.evidence;
  if (a.moving.instantUtc !== b.moving.instantUtc ||
      JSON.stringify(a.fixed) !== JSON.stringify(b.fixed) ||
      JSON.stringify(a.source) !== JSON.stringify(b.source)) return null;
  return { version: match[0], Mars, Moon };
}

export function readPairedReflection(citation, contacts) {
  if (!citation || !contacts?.Mars || !contacts.Moon) return null;
  const { Mars, Moon } = contacts;
  if (!readPersonalReflection(Mars.reflection, Mars.evidence) ||
      !readPersonalReflection(Moon.reflection, Moon.evidence)) return null;
  const expected = citePairedReflection({ Mars: Mars.reflection, Moon: Moon.reflection });
  if (!expected || JSON.stringify(citation) !== JSON.stringify(expected)) return null;
  const { passage, question } = pairedReadings[expected.version];
  return { passage, question };
}

const jupiterReflectionVersion = 'jupiter-sun-conjunction-taurus-10/1';

export function citeJupiterReflection(evidence) {
  const { fixed, moving, source } = evidence ?? {};
  if (moving?.body !== 'Jupiter' || moving.layer !== 'transit' ||
      fixed?.body !== 'Sun' || fixed.layer !== 'natal' || fixed.factId !== 'placement-sun' ||
      fixed.sign !== 'Taurus' || fixed.house !== 10 || !source?.coordinates ||
      source.zodiac !== 'Tropical' || source.frame !== 'Geocentric' || source.houseSystem !== 'Whole Sign') return null;
  const geometry = jupiterConjunction(moving.longitude, fixed.longitude);
  if (!geometry || !Object.entries(geometry).every(([key, value]) => evidence[key] === value)) return null;
  return { version: jupiterReflectionVersion, evidence };
}

// The caller supplies Jupiter evidence already verified against the active chart and snapshot.
export function readJupiterReflection(citation, evidence) {
  if (!citation || citation.version !== jupiterReflectionVersion ||
      !citeJupiterReflection(evidence) || JSON.stringify(citation.evidence) !== JSON.stringify(evidence)) return null;
  return {
    passage: 'Picture closing up a repair workshop you’ve helped run for years. A librarian asks if you’d ever help set up a tool-lending shelf. As a symbolic lens, Jupiter’s conjunction with your tenth-house Taurus Sun makes room to imagine where else your steady care could matter. You might visit once and see what the work asks of people before you decide how much of yourself to give.',
    question: 'What would you want to see firsthand before making room for a new responsibility?',
  };
}

const saturnReadings = {
  conjunction: {
    passage: 'Imagine a café owner asking if you can make a set of cups like the one you made for a friend. For a Taurus Sun in the tenth house, there is something personal in the weight of a handle that feels right in someone’s hand. Read symbolically, Saturn’s conjunction asks what it would take to keep that care in a promise other people can count on. A batch of six leaves room to shape each handle yourself and see how the cups stand up to daily use. The size of the promise can be part of the craft.',
    question: 'What is one promise you would feel good putting your name to, and how small could you make it and still mean it?',
  },
  opposition: {
    passage: 'Picture a neighborhood group asking you to chair its meetings because you have kept the garden going for years. You might value their trust and still want your Saturday mornings for the beds you planted. With a tenth-house Taurus Sun, the garden offers an image of purpose made visible through steady work. Saturn across from the Sun gives the group’s request a voice in the picture too. You could ask what they most need from a chair. Perhaps offering a grower’s report leaves the meeting in someone else’s hands and keeps your own contribution clear.',
    question: 'If someone asked you to take on a larger role, which part would you offer and which part would you ask them to place elsewhere?',
  },
};

export function citeSaturnReflection(evidence) {
  const { fixed, moving, source } = evidence ?? {};
  if (moving?.body !== 'Saturn' || moving.layer !== 'transit' ||
      fixed?.body !== 'Sun' || fixed.layer !== 'natal' || fixed.factId !== 'placement-sun' ||
      fixed.sign !== 'Taurus' || fixed.house !== 10 || !source?.coordinates ||
      source.zodiac !== 'Tropical' || source.frame !== 'Geocentric' || source.houseSystem !== 'Whole Sign') return null;
  const geometry = saturnSunGeometry(moving.longitude, fixed.longitude);
  if (!geometry || !Object.entries(geometry).every(([key, value]) => evidence[key] === value)) return null;
  return { version: 'saturn-sun-' + geometry.status + '-taurus-10/1', evidence };
}

// The selected Saturn contact has already passed the active chart and instant checks.
export function readSaturnReflection(citation, evidence) {
  if (!citation) return null;
  const expected = citeSaturnReflection(evidence);
  if (!expected || citation.version !== expected.version ||
      JSON.stringify(citation.evidence) !== JSON.stringify(evidence)) return null;
  return saturnReadings[evidence.status];
}

// The API supplies measured evidence; the browser reader receives only a verified lunar return.
const lunarReturnReadings = {
  'Aries-1': {
    passage: 'Imagine arriving for your first rehearsal. There is a part you want to try, and you hear yourself volunteering to stack chairs. Both are ways to get moving. With an Aries Moon in the first house, the useful distinction may be whose wish that first move expresses. Asking to read one line gives a private preference a voice, even if you decide afterward that the part is a poor fit. A lunar return offers a chance to recognize that moment between wanting something and finding a job to do. There is room to leave the chairs for a minute.',
    question: 'When you next feel the urge to volunteer, what small thing would you like to try on your own terms?',
  },
  'Gemini-1': {
    passage: 'At a gathering, someone asks how your week went. You start with “busy,” then hear yourself say, “Actually, I think I missed having someone to talk it over with.” A Gemini Moon in the first house offers a way to understand that second sentence. Trying a word aloud can help you discover what you need while you are introducing yourself. The return to the natal Moon invites another look at a familiar conversational habit. Sometimes a question opens the exchange. Sometimes the kindest thing is to let your own unfinished answer stay on the table long enough for someone to hear it.',
    question: 'What could you add after your usual answer to “How are you?” that would make it feel a little more accurate?',
  },
  'Cancer-1': {
    passage: 'Picture walking into a neighborhood supper with a dish you learned to make at home. You could spend the evening serving it and go home without anyone knowing why you brought it. A Cancer Moon in the first house offers a different possibility for that first hello: telling one person whose kitchen the recipe came from. The memory gives you a place to begin, and you decide how much of it to share. A lunar return can bring the familiar gesture of looking after others into focus. Pulling up a chair while someone else serves you is also a way to belong.',
    question: 'At the next table you join, what small piece of your own story would you feel comfortable bringing into the conversation?',
  },
  'Aries-4': {
    passage: 'Imagine coming home to find that your usual quiet corner has become the place where everyone drops their bags. You could clear it all in a minute. With an Aries Moon in the fourth house, the urge to move the first bag might tell you something worth saying out loud: “I miss having somewhere to sit when I get home.” A lunar return invites you to notice what that first impulse is trying to protect. Moving one chair and asking the household to try it there for an evening gives you a hand in making room for yourself.',
    question: 'What small change at home would help you settle, and how would you explain why it matters to you?',
  },
  'Cancer-10': {
    passage: 'Picture preparing to welcome a new volunteer. You remember your own first shift, when everyone else seemed to know where to go. A Cancer Moon in the tenth house offers a way to read that memory as part of how you lead. A lunar return invites a second look at the welcome you give: perhaps walking someone to their station matters more than giving them a folder. You could teach the next shift leader to offer that walk, too. Something you once wished for can become part of the care people count on here, even on your day off.',
    question: 'What kindness from your own first days would you like people to be able to count on from anyone in your role?',
  },
  'Taurus-1': {
    passage: 'Imagine arriving at a gathering and finding a seat where you can take in the room before joining a conversation. A Taurus Moon in the first house offers a way to read that small choice: a familiar pace can give you room to decide how you want to show up. The moving Moon meeting your natal Moon brings the gesture itself back into view. On one visit, settling in quietly might be just what you need. On another, you might already know whom you want to greet. The seat is still there, and you get to choose.',
    question: 'The next time you enter a room, what familiar first step would you keep, and what might you do differently if you already feel at ease?',
  },
  'Taurus-4': {
    passage: 'Picture unpacking in a new place. There are boxes in every room, but you know which one holds the quilt you used to read under. With a Taurus Moon in the fourth house, that familiar weight can be a way into the question of what makes a space feel like yours. A lunar return invites another look at what you brought from home. You might spread the quilt across the bed, shut the door, and leave the rest packed for one evening. You get to decide which pieces of an earlier home belong in this one.',
    question: 'Which small comfort would you unpack first, even if you were the only person who ever saw it?',
  },
  'Taurus-10': {
    passage: 'Imagine you keep the key to a community hall. People know the door will be open when you say it will. With a Taurus Moon in the tenth house, a familiar act of care can become the thing a whole room counts on you for. A lunar return offers a chance to notice how that promise feels from your side of the door. Perhaps you still love unlocking it on Saturdays, and would gladly teach someone else the closing routine. You have a say in the responsibility your name comes to stand for.',
    question: 'If you could make one promise clearer to the people who count on you, what would you be glad to put your name to?',
  },
  'Taurus-7': {
    passage: 'Picture two people who always cook the same supper when they meet. With a Taurus Moon in the seventh house, the meal offers an image of care that has become easy to recognize between people. A lunar return gives you a reason to look again at what makes the ritual welcome. Perhaps the part you treasure is standing at the counter together. If one person has quietly taken on all the cooking, making a simpler supper side by side could bring that part back. A familiar way of caring can change by agreement.',
    question: 'In one routine you share with someone, which part would you ask to keep, and which part would you invite them to change?',
  },
  'Aries-7': {
    passage: 'On a walk you take together every week, you reach the corner where you usually choose the route. The Aries Moon in the seventh house gives that decisive step a relational question to sit with: do you both want the same walk today? In the symbolism of a lunar return, the familiar turn is worth noticing. You could say you feel like taking the hill and give the other person time to say they were hoping for the river. Then there are two actual wishes to work with.',
    question: 'Where would telling someone what you want make it easier to ask what they want, too?',
  },
  'Aries-10': {
    passage: 'The sound cuts out at a recital you’re responsible for. You know how to fill the silence, and you’re already halfway to the microphone. An Aries Moon in the tenth house can bring a measure of relief in being able to act when people are looking to you. The lunar return is an invitation to revisit that move. A plain announcement and a hand signal to the sound crew may be all the situation needs from you. The crew can do its work while the audience knows it has been noticed.',
    question: 'When people look to you in an awkward moment, what first action would help others do their part?',
  },
  'Gemini-4': {
    passage: 'Someone at home tells a story you’ve heard since childhood. You remember the ending a little differently. In the lunar-return symbolism of a Gemini Moon in the fourth house, asking about that difference can be a way of finding your place in the story. You might sit at the kitchen table and ask who was there that afternoon. There may still be two versions when you get up. Hearing how each of you remembers it can make the familiar room feel a little more spacious.',
    question: 'What household story would you like to hear in someone else’s words, and what part would you tell in yours?',
  },
  'Gemini-7': {
    passage: 'One of you texts, “Let’s do something soon,” and the other takes it as a plan. By Saturday, you’ve both made different assumptions. A Gemini Moon in the seventh house can use the small relief of finding better words to give a shared agreement some shape. A lunar return invites you to revisit the phrases you both lean on. Asking whether “soon” means this weekend or sometime this month gives each person a chance to make an offer they can keep.',
    question: 'Which phrase in a relationship could you ask about before either of you makes plans around it?',
  },
  'Gemini-10': {
    passage: 'At the end of a meeting you lead, someone asks whether the deadline has really moved. You’ve talked through several versions, and each made sense at the time. A Gemini Moon in the tenth house can find footing by making a moving conversation usable for the people who depend on it. The lunar return invites you to reconsider the familiar closing words you reach for. Try saying which date is settled and which question is still open. People can carry that distinction back to their work.',
    question: 'What could you say in two plain sentences so people know what they can act on and what they should leave open?',
  },
  'Cancer-4': {
    passage: 'The front door closes after a family visit, and you start doing the dishes before you’ve had a moment to yourself. With a Cancer Moon in the fourth house, the sound of the tap might bring back the way someone in your childhood kitchen always made sure everyone else felt at home. A lunar return invites you to notice what you carry forward from that scene. You might leave the cups in the sink and spend a few minutes by the window first. The care you remember can include the person who lives here now.',
    question: 'What familiar way of caring at home would feel different if you gave yourself a little of it first?',
  },
  'Cancer-7': {
    passage: 'You remember that someone close to you once wanted company on a hard anniversary, so you start clearing your calendar. A Cancer Moon in the seventh house can give remembered care a place in how two people show up for each other. The lunar return invites a fresh look at the offer you are about to make. You could ask how they’d like to spend the day this year, then say when you’re free. Their answer gets to shape what happens, and what you can offer gets a place in it too.',
    question: 'What act of care would you like to offer again, and what would you ask before arranging it?',
  },
};

export const generalLunarReturnNote = 'A lunar return is a conjunction of the moving Moon with its natal position. In symbolic readings, the natal Moon represents familiar ways of finding comfort. Revisiting the same point offers a chance to notice a habit of care and consider whether it still feels welcome.';

export function citeLunarReturnReflection(evidence) {
  const { fixed, moving, source } = evidence ?? {};
  if (evidence?.status !== 'conjunction' || moving?.body !== 'Moon' || moving.layer !== 'transit' ||
      fixed?.body !== 'Moon' || fixed.layer !== 'natal' || fixed.factId !== 'placement-moon' ||
      typeof fixed.sign !== 'string' || !Number.isInteger(fixed.house) ||
      !Object.hasOwn(lunarReturnReadings, fixed.sign + '-' + fixed.house) || !source?.coordinates ||
      source.zodiac !== 'Tropical' || source.frame !== 'Geocentric' || source.houseSystem !== 'Whole Sign') return null;
  return { version: 'moon-conjunction-natal-moon-' + fixed.sign.toLowerCase() + '-' + fixed.house + '/1', evidence };
}

export function readLunarReturnReflection(citation, verifiedEvidence) {
  if (!citation) return null;
  const expected = citeLunarReturnReflection(verifiedEvidence);
  if (!expected || citation.version !== expected.version ||
      JSON.stringify(citation.evidence) !== JSON.stringify(verifiedEvidence)) return null;
  return lunarReturnReadings[verifiedEvidence.fixed.sign + '-' + verifiedEvidence.fixed.house];
}
