import { houseScenes } from './house-scenes.js';
import { houseExpression, placementExpression } from '../public/placement-expression.js';
import { westernSignCondition } from '../public/placement-narrative.js';
import { signReadings } from './sign-reading.js';

// A concrete decision in each arena gives the occupants a common subject.
const decisions = [
  'how to introduce yourself', 'what you can afford to call your own', 'how to explain a misunderstanding',
  'what would make home feel livable', 'what to make for pleasure', 'how to share the daily workload',
  'what you can promise a partner', 'what each person may do with a shared resource',
  'whether a principle holds up in practice', 'what you can publicly answer for',
  'what a group should work toward', 'what deserves your attention when you are alone',
];
const contributions = {
  Sun: 'what you want to stand for', Moon: 'what would help you feel settled',
  Mercury: 'what needs saying aloud', Venus: 'what feels worth keeping',
  Mars: 'where you want to act or draw a line', Jupiter: 'what else might be possible',
  Saturn: 'what you can realistically sustain', Uranus: 'which assumption you could change',
  Neptune: 'what you can imagine before it has a definite shape', Pluto: 'who has the power to decide',
};
const jointChoices = [
  'An introduction can show both the role you would like and what you need to take it on.',
  'When you set a price, leave room for what the work takes from you as well as what it means to you.',
  'Try both concerns in the same conversation before deciding how to word the message.',
  'An arrangement at home can meet different needs at different hours of the day.',
  'Let one impulse start the piece and another decide what would make it worth returning to.',
  'Design one ordinary working day with both the task and the person doing it in mind.',
  'Give each concern a place in the agreement before saying yes to the whole of it.',
  'Separate deciding what to pool from deciding how either person can get it back.',
  'Carry both concerns into one example that could change your mind.',
  'Make a promise you can stand behind both when announcing it and when delivering it.',
  'Consider what each concern would change about the next meeting, including who gets to decide.',
  'Let a quiet interval hold more than one response before deciding what to carry back into the day.',
];
const signOrder = 'Aries Taurus Gemini Cancer Leo Virgo Libra Scorpio Sagittarius Capricorn Aquarius Pisces'.split(' ');
const list = new Intl.ListFormat('en', { type: 'conjunction' });
const signIndex = point => signOrder.indexOf(point?.sign);

function verifiedHouse(house, rising) {
  return house?.kind === 'calculated' && house.requiresBirthTime === true &&
    Number.isInteger(house.number) && house.number >= 1 && house.number <= 12 &&
    house.id === 'house-' + house.number && signIndex(house) >= 0 &&
    house.longitude === signIndex(house) * 30 &&
    rising?.kind === 'calculated' && signIndex(rising) >= 0 &&
    Number.isFinite(rising.longitude) && Math.floor(rising.longitude / 30) === signIndex(rising) &&
    (signIndex(rising) + house.number - 1) % 12 === signIndex(house);
}

export function houseChapter(house, sources) {
  const rising = sources.find(fact => fact.id === 'ascendant');
  if (!verifiedHouse(house, rising)) return null;
  const i = house.number - 1;
  const [scene, shadow, alchemy] = houseScenes[i][house.sign];
  const planets = sources.filter(fact => fact.kind === 'calculated' &&
    Object.hasOwn(contributions, fact.body) && fact.id === 'placement-' + fact.body.toLowerCase() &&
    Number.isFinite(fact.degree) && fact.degree >= 0 && fact.degree < 30 &&
    signIndex(fact) >= 0 && Math.floor(fact.longitude / 30) === signIndex(fact));
  const occupants = planets.filter(fact => fact.house === house.number && fact.sign === house.sign);
  const rulerName = westernSignCondition('Sun', house.sign).ruler;
  const ruler = planets.find(fact => fact.body === rulerName);
  const rulerHouse = ruler && sources.find(fact => fact.id === 'house-' + ruler.house &&
    verifiedHouse(fact, rising) && fact.sign === ruler.sign);
  const refs = new Set([house.id, rising.id, 'traditional-houses', 'traditional-signs', signReadings[house.sign].sourceId]);
  let gift = '';
  if (occupants.length) {
    for (const { id } of occupants) refs.add(id);
    refs.add('traditional-planets');
    const first = occupants[0].body;
    gift = occupants.length === 1 ? 'With ' + first + ' here, ' +
      houseExpression[first][i].replace(/^./, letter => letter.toLowerCase()) :
      'In deciding ' + decisions[i] + ', ' + first + ' draws attention to ' + contributions[first] +
      '. ' + list.format(occupants.slice(1).map(({ body }) => body + ' brings in ' + contributions[body])) +
      '. ' + jointChoices[i];
  }
  const evidence = [house.label + ' · Whole Sign, counted from ' + rising.label + '.',
    occupants.length ? 'Occupants: ' + list.format(occupants.map(fact => fact.body)) + '.' : 'No calculated planet occupies this house.'];
  if (ruler) {
    refs.add(ruler.id);
    refs.add('traditional-planets');
    refs.add('traditional-western-rulership');
    if (rulerHouse) refs.add(rulerHouse.id);
    const home = rulerHouse?.id === house.id;
    const location = ruler.body + ' in ' + ruler.sign + (rulerHouse ? ', House ' + rulerHouse.number : '');
    evidence.push('Traditional ruler: ' + location + (home ? ' (also an occupant).' : '.'));
    const bridge = home ? ruler.body + ' also rules ' + house.sign + ', bringing the choice back to ' + decisions[i] + '.' :
      'In traditional rulership, ' + ruler.body + ' links this part of your chart to ' +
      (rulerHouse ? 'House ' + rulerHouse.number + '. When you consider ' + decisions[rulerHouse.number - 1] +
        ', its placement in ' + ruler.sign + ' suggests you may ' : ruler.sign + ', where you may ') +
      placementExpression[ruler.body][ruler.sign] + '.';
    gift = [gift, bridge].filter(Boolean).join(' ');
  }
  return {
    focusId: house.id, focusLabel: 'Chart house', title: house.label, houseSign: house.sign,
    houseEvidence: evidence.join(' '), revelation: scene, gift: gift || 'Even without a planet here, the sign offers a way to consider ' + decisions[i] + '.',
    shadow, alchemy, blindSpot: shadow, direction: [alchemy],
    reflection: 'When you consider ' + decisions[i] + ', what part of this reading fits your experience?',
    uncertainty: 'This is a symbolic reading. Your experience may suggest another interpretation.',
    evidenceReferences: [...refs],
  };
}
