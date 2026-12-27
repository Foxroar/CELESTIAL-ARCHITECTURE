import { oppositeAngle } from './natal-chart.js';
import { placementExpression } from '../public/placement-expression.js';
import { westernSignCondition } from '../public/placement-narrative.js';
import { aspectOrbText } from '../public/aspect-narrative.js';
import { roles } from './pattern-reading.js';

// Original symbolic contrasts. The first two columns treat the same sign in
// different roles: entering an exchange and accepting a visible responsibility.
const voices = {
  Aries: ['Making a first move can give an uncertain encounter a direction.', 'Taking the first shift on a difficult job can show people how to begin.', 'move before everyone agrees', 'leave room for a reply before taking the next step'],
  Taurus: ['Setting an unhurried pace can make an unfamiliar place easier to settle into.', 'Choosing materials or routines that hold up over time can make your work dependable.', 'keep the arrangement that has proven dependable', 'revise one part without giving up what still holds'],
  Gemini: ['A well-placed question can turn a room of strangers into a conversation.', 'Comparing accounts can help people understand a decision they had been arguing past.', 'compare explanations and keep several options open', 'name which idea is worth testing first'],
  Cancer: ['Noticing who is still on the edge of a group can change the way you introduce yourself.', 'Building continuity into a handover can help people keep doing good work during a change.', 'look after what gives people a sense of belonging', 'state what you can offer without taking on every need'],
  Leo: ['Offering a personal example can give others permission to bring something of their own.', 'Putting your name to an idea can make it easier for others to see what the work stands for.', 'give an idea a visible and personal form', 'share the work before you know how it will be received'],
  Virgo: ['Finding one practical way to help can make an unfamiliar encounter more manageable.', 'Finding where a process repeatedly breaks down can turn criticism into a useful repair.', 'look for the detail that can be improved', 'set a stopping point that lets the result be used'],
  Libra: ['Making space for an overlooked preference can establish a fairer conversation from the start.', 'Making the terms of a shared decision explicit can build trust in a visible role.', 'weigh different preferences before choosing', 'put your own preference into the conversation early'],
  Scorpio: ['Listening for what people are reluctant to name can help you choose how much to share.', 'Following an uncomfortable inconsistency can bring a public problem into focus.', 'look beneath the stated reason for a choice', 'check an impression against something you can observe'],
  Sagittarius: ['Offering a larger frame can help strangers find a common interest beyond their immediate differences.', 'Showing people why a task matters can make a shared undertaking worth their sustained effort.', 'look for a wider meaning or possibility', 'let one concrete counterexample revise the larger account'],
  Capricorn: ['Clarifying what the situation calls for can give an unfamiliar encounter a workable boundary.', 'Breaking an obligation into dependable steps can make your contribution useful beyond the first success.', 'give an intention a structure that can last', 'fit the commitment to the time and support you actually have'],
  Aquarius: ['Offering a different way to participate can make a room less dependent on its usual roles.', 'Questioning an inherited procedure can make a public responsibility more accessible to others.', 'look for an alternative to the customary approach', 'ask the people affected what the alternative makes possible for them'],
  Pisces: ['Allowing a pause can make room for a feeling others have yet to put into words.', 'Giving an impression a usable form can make an otherwise overlooked concern visible.', 'take an impression or possibility seriously', 'give it a small form that someone else can respond to'],
};

const houseScenes = [
  'entering an unfamiliar situation', 'choosing what deserves your own time or money',
  'putting an idea into words in an everyday conversation', 'making an arrangement at home',
  'making time for play or a creative project', 'adjusting a routine that others depend on',
  'negotiating a commitment with someone close', 'agreeing on the use of shared resources',
  'testing an idea you encountered through study', 'taking on a visible responsibility',
  'contributing to a shared project', 'making space for rest or private reflection',
];

const common = {
  uncertainty: 'This is a symbolic interpretation of calculated chart facts. Keep only what helps you reflect.',
};

function measuredHouse(point, sources) {
  if (!Number.isInteger(point.house) || !houseScenes[point.house - 1] || point.houseId !== 'house-' + point.house) return;
  return sources.find(fact => fact.kind === 'calculated' && fact.id === point.houseId &&
    fact.number === point.house && fact.sign === point.sign);
}

// Original paired examples, keyed by the far endpoint's sign. Each describes
// a possible exchange or private routine, never a partner's traits or a past event.
const partnerships = {
  Aries: ['A direct invitation gives the other person something clear to accept or change.', 'A quick offer can quietly become a decision for two.', 'Say which part you want to take on, then leave the other person free to propose a different split.'],
  Taurus: ['A promise kept at an ordinary moment can make trust easier to feel than a long discussion about loyalty.', 'A dependable arrangement can outlive the reasons you both chose it.', 'Keep one reliable part of a shared routine and make the rest open to negotiation.'],
  Gemini: ['Trading accounts of the same moment can reveal two different meanings behind a word like “support.”', 'An interesting exchange can end before either person knows what was agreed.', 'Give each person a turn to describe the agreement in their own words.'],
  Cancer: ['Remembering a small preference can make an agreement feel like an act of care.', 'Anticipating every need can leave little room for the other person to offer care in return.', 'Pair an offer of help with a specific request of your own.'],
  Leo: ['Naming what you admire in someone’s contribution can make the partnership feel personal, even in a group.', 'Generosity can turn into a quiet wait for equal recognition.', 'Give credit for one choice the other person made and name the contribution you would like them to see.'],
  Virgo: ['Turning a vague offer into a specific task can make support easier to accept.', 'Improving someone’s method without an invitation can feel like criticism.', 'Agree on the help that would be welcome and leave the method to whoever takes the task.'],
  Libra: ['Making room for a counterproposal can turn your first move into a plan you both recognize as yours.', 'A polite yes can sound like agreement while one preference is still missing.', 'Put both preferences on the table before choosing where to compromise.'],
  Scorpio: ['An honest conversation about what stays private can make it easier to risk sharing something important.', 'A search for reassurance can become a test the other person never agreed to take.', 'Name the boundary that would make sharing easier and give each person the same right to pause.'],
  Sagittarius: ['A shared adventure can bring two very different ideas of freedom into conversation.', 'Enthusiasm for the destination can obscure how much time each person can give.', 'Choose a small first outing together and leave room for different reasons to go.'],
  Capricorn: ['Clear commitments can turn a wish to look after each other into dependable support.', 'A division of labor can harden into roles neither person has chosen lately.', 'Give one recurring responsibility a review date so either person can ask for a change.'],
  Aquarius: ['An arrangement you design together can leave each person room for friendships and interests of their own.', 'Assuming that space feels equally welcome to both people can make distance hard to discuss.', 'Agree on one way to stay in touch while each person pursues a separate interest.'],
  Pisces: ['Listening for the feeling behind an imperfect explanation can soften a disagreement about details.', 'A vivid sense of what someone might need can be mistaken for their actual request.', 'Offer your impression tentatively and let the other person correct it before you act.'],
};

const foundations = {
  Aries: ['A small decision that belongs entirely to you can restore a sense of independence at home.', 'Rushing to reclaim your time can turn an evening into another race.', 'Choose the first few minutes of your evening for yourself and let the rest unfold at a different pace.'],
  Taurus: ['A familiar meal or the feel of a favorite chair can mark the moment your workday ends.', 'Waiting for familiar conditions can make rest feel out of reach in a new place.', 'Keep one portable comfort, such as a favorite piece of music, for evenings away from home.'],
  Gemini: ['Talking through the day in unfinished sentences can help you find your own account of it.', 'Replaying every conversation can keep a busy day going long after you get home.', 'Write down one thought worth returning to tomorrow and give the rest of the evening a different subject.'],
  Cancer: ['A familiar recipe or a regular call can give you a sense of continuity when responsibilities change.', 'Keeping a tradition alive can become another obligation if all the care flows outward.', 'Keep the part of a ritual that comforts you and let someone else take a turn arranging it.'],
  Leo: ['A corner for something you enjoy making can give your private life a personal stamp.', 'Even a favorite pastime can start to feel like a performance if it needs an audience.', 'Give one evening to making something you have no obligation to show.'],
  Virgo: ['Putting one small part of your space in order can make it easier to settle after an uncertain day.', 'If every unfinished job feels urgent, the work of making a home can crowd out being at home.', 'Choose one task that makes tonight easier and give everything else a stopping point.'],
  Libra: ['A quiet conversation about how to share a room can make home feel hospitable to different needs.', 'Keeping the peace can mean repeatedly giving up your own preferred way to unwind.', 'Include your own comfort when agreeing on a time for company or quiet.'],
  Scorpio: ['A place where you can choose what to share may give a difficult feeling time to become clear.', 'Protecting that privacy too thoroughly can also keep welcome support at a distance.', 'Decide which detail to keep private and which small request for support feels safe to make.'],
  Sagittarius: ['A book, a walk or a change of scenery can give a crowded day a wider horizon.', 'Looking ahead to the next escape can leave the daily conditions of home unattended.', 'Bring one pleasure of being away into an ordinary evening at home.'],
  Capricorn: ['A dependable end to the day can give you somewhere to set down responsibility.', 'If rest has to be earned, a growing list of duties can keep postponing it.', 'Give the day a closing time and leave one nonessential task for tomorrow.'],
  Aquarius: ['A home routine of your own invention can give you room to step out of a visible role.', 'Protecting your independence can make even a welcome invitation feel like another demand.', 'Reserve some time without an audience and choose when to reconnect on your own terms.'],
  Pisces: ['A little unstructured time with music or a sketchbook can let impressions from the day settle.', 'Without a clear transition, other people’s concerns may follow you into every quiet moment.', 'Use the end of a song or a page as a gentle boundary between the day’s concerns and your own rest.'],
};

function oppositeTheme(fact, sources, rulerText, rulerRefs) {
  const parent = sources.find(item => item.kind === 'calculated' && item.id === fact.derivedFrom);
  const expected = oppositeAngle(parent);
  if (!expected || !fact.requiresBirthTime || expected.id !== fact.id || expected.longitude !== fact.longitude ||
      expected.sign !== fact.sign || expected.degree !== fact.degree) return null;
  const partnership = fact.id === 'descendant';
  const [example, shadow, alchemy] = (partnership ? partnerships : foundations)[fact.sign];
  const tendency = voices[parent.sign][2];
  return {
    ...common, focusId: fact.id, focusLabel: 'Chart angle', title: fact.label,
    axisEvidence: positionText(partnership ? 'Descendant' : 'Imum Coeli', fact) + ' · ' +
      positionText(partnership ? 'Ascendant' : 'Midheaven', parent) + '. These are two ends of one axis.',
    revelation: partnership
      ? `With the Ascendant in ${parent.sign}, you may ${tendency} as you enter an exchange. Across that same axis, the Descendant in ${fact.sign} suggests how you might share the next decision with a partner.`
      : `With the Midheaven in ${parent.sign}, you may ${tendency} when others depend on you. At the other end of this axis, the Imum Coeli in ${fact.sign} points to what may help you feel rooted in private.`,
    gift: example + rulerText, shadow, alchemy,
    blindSpot: partnership ? 'A response can be sincere and still leave part of the agreement undecided.'
      : 'The conditions that help you contribute may differ from the ones that help you rest.',
    direction: [alchemy],
    reflection: partnership ? 'What did each of you get to shape in the agreement?' : 'What helped you feel at home once the day’s duties were over?',
    evidenceReferences: [fact.id, parent.id, 'traditional-angles', 'traditional-signs', ...rulerRefs],
  };
}

export function angleTheme(fact, sources) {
  const { id, sign } = fact;
  const rising = id === 'ascendant';
  const voice = Object.hasOwn(voices, sign) && voices[sign];
  if (fact.kind !== 'calculated' || !['ascendant', 'midheaven', 'descendant', 'imum-coeli'].includes(id) || !voice || !Number.isFinite(fact.degree)) return null;
  const [, , tendency, action] = voice;
  const ruler = westernSignCondition('Sun', sign).ruler;
  const related = sources.find(item => item.kind === 'calculated' && item.id === 'placement-' + ruler.toLowerCase() &&
    item.body === ruler && Number.isFinite(item.degree) && item.degree >= 0 && item.degree < 30 && Object.hasOwn(voices, item.sign));
  const expression = related && placementExpression[ruler][related.sign];
  const rulerText = expression ? ` Under traditional sign rulership, ${related.label} gives that approach another outlet: you may ${expression}.` : '';
  const rulerRefs = expression ? [related.id, 'traditional-planets', 'traditional-western-rulership'] : [];
  if (id === 'descendant' || id === 'imum-coeli') {
    const context = expression ? ` ${ruler} traditionally rules ${sign}. With ${related.label}, you may ${expression}.` : '';
    return oppositeTheme(fact, sources, context, rulerRefs);
  }
  const alchemy = rising
    ? `Let your first response open the exchange. You can then ${action} and see how the other person responds.`
    : `Choose a contribution you want to be accountable for. Make it practical by finding a way to ${action}.`;
  return {
    ...common, focusId: id, focusLabel: 'Chart angle', title: fact.label, axisEvidence: fact.description,
    revelation: rising
      ? `The Ascendant in ${sign} describes how you enter an unfamiliar situation. You may ${tendency} while you are still working out where you stand with the people there.`
      : `The Midheaven in ${sign} describes how you take on visible responsibility. You may ${tendency} when people are relying on what you contribute.`,
    gift: voice[rising ? 0 : 1] + rulerText,
    shadow: rising ? `The impulse to ${tendency} can set the terms before anyone else has had a chance to respond.`
      : `If the impulse to ${tendency} becomes the standard for every piece of work, it can narrow what you let yourself contribute in public.`,
    alchemy, blindSpot: rising ? 'A useful first response may still need revising once you know the situation.' : 'What makes a contribution visible can differ from what makes it useful.',
    direction: [`In one ${rising ? 'new exchange' : 'visible responsibility'}, ${action}.`],
    reflection: rising ? 'What changed after you let the other person shape the exchange?' : 'What did people rely on, and what part of the work mattered to you?',
    evidenceReferences: [id, 'traditional-angles', 'traditional-signs', ...rulerRefs],
  };
}

function positionText(label, point, house) {
  const minutes = Math.floor(point.degree * 60);
  return `${label} in ${point.sign} · ${Math.floor(minutes / 60)}°${String(minutes % 60).padStart(2, '0')}′` +
    (house ? ` · Whole Sign House ${house.number}` : '');
}

export function nodeTheme(axis, sources) {
  const { north, south } = axis;
  if (axis.kind !== 'calculated' || ![north, south].every(point => Object.hasOwn(voices, point?.sign) && Number.isFinite(point.degree))) return null;
  const southStyle = voices[south.sign][2], northStyle = voices[north.sign][2], action = voices[north.sign][3];
  const northHouse = measuredHouse(north, sources), southHouse = measuredHouse(south, sources);
  const contact = (axis.northConjunctions ?? []).filter(({ orb }) => Number.isFinite(orb) && orb >= 0 && orb <= 3)
    .map(edge => ({ ...edge, planet: sources.find(fact => fact.id === edge.id && fact.kind === 'calculated' &&
      Number.isFinite(fact.degree) && Object.hasOwn(roles, fact.body)) }))
    .filter(({ planet }) => planet).sort((a, b) => a.orb - b.orb || a.id.localeCompare(b.id))[0];
  const planet = contact?.planet;
  const contactText = planet ? ` ${planet.body} is conjunct the North Node (${aspectOrbText(contact.orb)} orb), so ${roles[planet.body]} may offer a way to try this less familiar approach.` : '';
  const setting = northHouse ? ` when ${houseScenes[northHouse.number - 1]}` : '';
  const startingPoint = southHouse ? ` when ${houseScenes[southHouse.number - 1]}` : '';
  const integration = `Keep enough of the familiar approach to stay oriented, then ${action}${setting}. A small change gives you a way to see what the second approach contributes.`;
  return {
    ...common, focusId: axis.id, focusLabel: 'Growth direction', title: 'The mean lunar node axis',
    axisEvidence: [
      positionText('Mean North Node', north, northHouse), positionText('Mean South Node', south, southHouse),
      planet && `${planet.label} conjunct the mean North Node · ${aspectOrbText(contact.orb)} orb`,
      'These are opposite endpoints of a single axis. The mean calculation smooths short-term variation.',
    ].filter(Boolean).join(' — '),
    revelation: `The mean South Node in ${south.sign} symbolizes a familiar way to ${southStyle}${startingPoint}. The opposite mean North Node in ${north.sign} invites you to ${northStyle}${setting}.`,
    gift: `The familiar approach can give you a starting point. Its value here is that it can support a second response: you can ${action} without discarding what already works.` + contactText,
    shadow: `Under pressure, the impulse to ${southStyle} can take over the whole decision, leaving little room to ${northStyle}.`,
    alchemy: integration, blindSpot: 'A familiar response can be useful and still leave part of the situation unanswered.',
    direction: [`In one small decision, ${action}${setting}, then notice what that made possible.`],
    reflection: 'What part of your familiar approach helped you try something different?',
    evidenceReferences: [axis.id, 'traditional-mean-node-axis', 'traditional-signs',
      ...(planet ? [planet.id, 'traditional-planets', 'traditional-aspects'] : []),
      ...[northHouse, southHouse].filter(Boolean).map(({ id }) => id),
      ...(northHouse || southHouse ? ['traditional-houses'] : [])],
  };
}
