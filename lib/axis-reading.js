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

export function angleTheme(fact, sources) {
  const { id, sign } = fact;
  const rising = id === 'ascendant';
  const voice = Object.hasOwn(voices, sign) && voices[sign];
  if (fact.kind !== 'calculated' || (!rising && id !== 'midheaven') || !voice || !Number.isFinite(fact.degree)) return null;
  const [, , tendency, action] = voice;
  const ruler = westernSignCondition('Sun', sign).ruler;
  const related = sources.find(item => item.kind === 'calculated' && item.id === 'placement-' + ruler.toLowerCase() &&
    item.body === ruler && Number.isFinite(item.degree));
  const expression = related && placementExpression[ruler][related.sign];
  const rulerText = expression ? ` Under traditional sign rulership, ${related.label} gives that approach another outlet: you may ${expression}.` : '';
  const name = rising ? 'Ascendant' : 'Midheaven';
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
    evidenceReferences: [id, 'traditional-angles', 'traditional-signs', ...(expression ?
      [related.id, 'traditional-planets', 'traditional-western-rulership'] : [])],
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
