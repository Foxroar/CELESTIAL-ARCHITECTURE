import { planetDefinitions, signDefinitions, houseDefinitions, definitionReading } from './placement-definitions.js';

export const signRulers = {
  Aries: ['Mars'], Taurus: ['Venus'], Gemini: ['Mercury'], Cancer: ['Moon'], Leo: ['Sun'], Virgo: ['Mercury'],
  Libra: ['Venus'], Scorpio: ['Mars', 'Pluto'], Sagittarius: ['Jupiter'], Capricorn: ['Saturn'], Aquarius: ['Saturn', 'Uranus'], Pisces: ['Jupiter', 'Neptune'],
};
const rulership = (sign) => signRulers[sign].length === 1 ? `${signRulers[sign][0]} rules ${sign}.`
  : `${signRulers[sign][0]} is the traditional ruler of ${sign}; ${signRulers[sign][1]} is its modern ruler.`;
const section = (title, ...paragraphs) => ({ title, paragraphs });
const lesson = (id, title, concept, sections) => ({ id, title, concept, sections });

export const foundationModules = [
  lesson('planet-functions', 'The planets · ten distinct functions',
    'Planets describe what is operating in a reading. In astrological usage the Sun and Moon are luminaries and are read alongside the planets. Rulership connects a sign to a planet; a planet’s dispositor is the ruler of the sign it occupies. A planet does not have one permanent “ruler” regardless of its sign.',
    Object.entries(planetDefinitions).map(([name, definition]) => {
      const traditional = Object.entries(signRulers).filter(([, rulers]) => rulers[0] === name).map(([sign]) => sign);
      const modern = Object.entries(signRulers).filter(([, rulers]) => rulers[1] === name).map(([sign]) => sign);
      return section(name + ' · ' + definition[0], definition[2],
        traditional.length ? `Traditional domicile rulership: ${traditional.join(' and ')}. In these signs, the planet is described as operating in its own domicile.` : `Modern rulership: ${modern.join(' and ')}. Traditional astrology assigns this sign to ${signRulers[modern[0]][0]}; both conventions should be named when used.`);
    })),
  lesson('zodiac-signs', 'The twelve signs · styles of expression',
    'The tropical zodiac consists of twelve 30° signs. Elements describe orientation: fire animates, earth gives form, air relates ideas, and water responds to emotional significance. Modalities describe movement: cardinal initiates, fixed sustains, and mutable adapts. These are symbolic classifications, not personality measurements.',
    Object.entries(signDefinitions).map(([sign, definition]) => section(sign + ' · ' + definition[0], definition[2], rulership(sign)))),
  lesson('twelve-houses', 'The twelve houses · areas of life',
    'A house describes where a planetary function is interpreted. Celestial Architecture uses Whole Sign houses: the entire rising sign is the first house, and each following sign supplies the next house. A house is not interchangeable with the same-numbered sign. An empty house still has topics and a ruler through the sign on that house.',
    houseDefinitions.map(([name, topics, text], index) => section(`House ${index + 1} · ${name}`, topics.charAt(0).toUpperCase() + topics.slice(1) + '.', text))),
  lesson('rulers-and-dispositors', 'Rulership, domicile and dispositors',
    'Rulership supplies a connection between placements. The ruler of a house is the planet ruling that house’s sign. The dispositor of a planet is the ruler of its occupied sign. These describe interpretive relationships; they do not transfer a planet into another sign or house.', [
      section('A worked chain', 'Sun in Scorpio has Mars as its traditional dispositor, with Pluto used as the modern ruler. The Sun still describes purpose and authorship in Scorpio’s fixed-water style. Mars’s actual natal sign, house and aspects add context to how that solar expression can find an outlet. If Mars is in Virgo, Mercury disposits Mars. No part of this chain can be assumed without the relevant placements.'),
      section('Domicile and other dignities', 'Domicile places a planet in a sign it rules; detriment is the opposite sign. Exaltation and fall are a separate traditional pair of dignities. These describe a planet’s symbolic relationship to its setting, not a person’s virtue, strength of character or likelihood of success. Different systems of dignity need their own explicit rules.'),
      section('House ruler versus house occupant', 'If Scorpio is the second Whole Sign house, Mars rules that house traditionally. A Sun placed there occupies the house and brings solar themes into resources and values; it does not become the house ruler. House rulership and occupancy are separate layers of interpretation.'),
    ]),
];

function workedPlacement(id, body, sign, house) {
  const fact = { id, kind:'placement', body, sign, house, label:`${body} in ${sign} · House ${house}` };
  const definition = definitionReading(fact, { placements:[fact], aspects:[] }, [{kind:'house', number:house, sign}]);
  return lesson(id, `${body} in ${sign} in the ${houseDefinitions[house-1][0].toLowerCase()} house`,
    'Illustrative teaching placement. The planet supplies a function, the sign modifies its expression, and the house gives that expression a specific area of life.',
    definition.sections.map(({ title, items }) => section(title, ...items.map(([, text]) => text))));
}
export const advancedModules = [
  workedPlacement('sun-scorpio-second', 'Sun', 'Scorpio', 2),
  workedPlacement('moon-aquarius-fourth', 'Moon', 'Aquarius', 4),
  workedPlacement('mars-virgo-sixth', 'Mars', 'Virgo', 6),
  lesson('integrated-placement', 'Synthesis · combine without collapsing the parts',
    'A complete placement interpretation preserves the distinctions between planet, sign, house, ruler and aspects. It connects these layers in an account of one capacity rather than adding unrelated adjectives.', [
      section('Sun in Scorpio in the second house', 'The Sun’s organizing purpose is expressed through Scorpio’s sustained emotional investment and attention to what lies beneath appearances. The second house gives that purpose a setting in personal resources, stewardship and chosen values. A coherent reading explores building a sense of authorship through what one values and sustains. Its potential resource is depth of commitment; its possible cost is making security dependent on absolute control. A more flexible expression can preserve commitment while allowing values and arrangements to evolve.'),
      section('Moon in Aquarius in the fourth house', 'The Moon concerns emotional continuity and belonging; Aquarius introduces a fixed-air orientation toward independence and an organizing principle. The fourth house locates the pattern in home, roots and private foundations. The combination can symbolize belonging that allows difference and space. Its resource is making room for distinct ways of living together; its possible cost is explaining a feeling from a distance before allowing it to be felt or communicated. Integration can give both emotional responsiveness and personal autonomy a place in the home.'),
      section('Add measured aspects', 'A Sun–Saturn square would introduce tension between purpose and structure; a Sun–Jupiter sextile would introduce an available relationship between purpose and growth. Neither follows automatically from Sun in Scorpio. The exact partner, sign, house and orb must come from the chart. A tight orb establishes proximity to the aspect angle, not the importance of a life event.'),
    ]),
];
export const aspectModule = lesson('aspect-language', 'Conjunctions, sextiles, squares, trines and oppositions',
  'Aspects describe measured angular relationships between chart positions. The orb is how far the separation lies from the exact aspect angle. A 93° separation has a 3° orb from a 90° square. The app’s settings specify the permitted orb for each aspect.', [
    section('Conjunction · 0°', 'Two functions occupy nearby zodiac positions. Their expression can become closely linked, amplifying a common direction or making the functions hard to separate. The participating planets determine what is combining. A conjunction is not automatically easy or difficult.'),
    section('Sextile · 60°', 'Two functions can offer one another an opening. The traditional interpretation emphasizes cooperation that often benefits from deliberate participation. It describes a potential working relationship rather than an outcome that occurs without effort.'),
    section('Square · 90°', 'Two functions can make competing demands on attention. Friction can expose a tradeoff and motivate adjustment. The interpretive work is to identify what each function needs and what changes when one repeatedly overrides the other.'),
    section('Trine · 120°', 'Two functions may cooperate readily. Ease can support confidence and fluency, while an automatic response can remain underused or unexamined. A trine does not establish moral superiority or guarantee a talent will be developed.'),
    section('Opposition · 180°', 'Two functions occupy opposing positions on the zodiac. The symbolism emphasizes polarity, awareness through contrast and the possibility of projecting one side onto someone else. Integration involves recognizing both needs rather than deciding one side must disappear.'),
    section('Orb and sign boundaries', 'Positions at 359° and 1° are only 2° apart across the zodiac boundary. The aspect uses the shorter arc, not the difference between sign names. Co-presence in a sign or house alone is insufficient to establish a conjunction.'),
  ]);
