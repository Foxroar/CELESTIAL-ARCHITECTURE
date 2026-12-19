import { houseInsights, houseSources } from './house-insights.js';
// Curated Western tropical symbolism. Calculated positions remain the caller's data.
const planets = {
  Sun: ['Identity, vitality and conscious direction', 'identity and the organizing sense of purpose', 'The Sun symbolizes the principle through which a life acquires a recognizable center. It concerns conscious identification, creative authorship and the direction around which other interests are organized. Solar symbolism describes a way of expressing significance; it does not establish personal worth or require public prominence.', 'define a direction and give it personal expression'],
  Moon: ['Emotional needs, memory and habitual response', 'emotional security and the regulation of closeness', 'The Moon symbolizes receptive and habitual life: felt needs, memory, rhythms of comfort and responses that may precede deliberate explanation. Its symbolism concerns both receiving care and making an environment feel familiar. It is distinct from a diagnosis, a claim about a parent or a complete account of emotional development.', 'find familiarity, respond to needs and establish a sense of belonging'],
  Mercury: ['Perception, thought and communication', 'perception, interpretation and the exchange of information', 'Mercury symbolizes the mediation between an impression and an account of it. Its functions include noticing distinctions, forming associations, naming, learning and exchanging meanings. A Mercury placement concerns a symbolic manner of processing and conveying information; it is not a measure of intelligence or educational ability.', 'observe, interpret and communicate meaning'],
  Venus: ['Value, attraction and relationship', 'valuation, attraction and the terms of connection', 'Venus symbolizes how something becomes desirable, pleasing or worth preserving. It encompasses aesthetic preference, affection, receptivity and the negotiation of value in an exchange. Venus therefore concerns both relationship and resources, while remaining distinct from a prediction of beauty, wealth, fidelity or a particular relationship structure.', 'recognize value, form preferences and seek connection'],
  Mars: ['Initiative, desire and assertion', 'initiative, desire and the assertion of a boundary', 'Mars symbolizes directed effort: the movement from preference to action, the assertion of a separate will and the energy involved in meeting resistance. It concerns pursuit, differentiation and confrontation when something matters. Its symbolism does not establish aggression, violence, sexuality or an inevitable style of conflict.', 'act on a desire and establish a position'],
  Jupiter: ['Expansion, meaning and confidence', 'growth, interpretation and the search for a larger meaning', 'Jupiter symbolizes expansion beyond a present frame of reference. It connects learning, belief, opportunity and the confidence required to engage with something larger. The same principle can widen understanding or exaggerate a conclusion. Jupiter is an interpretive symbol of growth, not a guarantee of luck, prosperity or moral authority.', 'expand experience and develop a wider understanding'],
  Saturn: ['Structure, limits and sustained responsibility', 'structure, limits and the development of durable capability', 'Saturn symbolizes form acquired through limitation, time and sustained effort. It concerns boundaries, commitments, accountability and the distinction between a wish and an undertaking that can be maintained. Its symbolism includes the costs of excessive restriction as well as the value of structure; it does not mean that hardship is deserved or destined.', 'establish limits and build something sustainable'],
  Uranus: ['Disruption, differentiation and renewal', 'autonomy, innovation and the revision of established arrangements', 'Uranus symbolizes discontinuity: a break in an established pattern that makes an alternative visible. It concerns experimentation, independence, unconventional organization and the demand to separate a living principle from an inherited form. Change may be liberating or destabilizing within this symbolism; neither disruption nor exceptional ability is guaranteed.', 'question an inherited arrangement and create room for a different one'],
  Neptune: ['Imagination, ideals and permeable boundaries', 'imagination, idealization and the permeability of boundaries', 'Neptune symbolizes the loosening of a fixed distinction between self and other, image and reality, or an existing form and an imagined possibility. It concerns art, ideals, identification and experiences of unity. Its ambiguity can sustain meaning or obscure a limit. It does not establish psychic perception, deception, addiction or an obligation to heal others.', 'imagine beyond an existing boundary and give meaning to experience'],
  Pluto: ['Power, exposure and profound reorganization', 'power, attachment and the reorganization of what feels essential', 'Pluto symbolizes processes through which an apparently stable arrangement reveals its underlying dependencies, exclusions or concentrations of power. Its themes include intensity, relinquishment and renewal after an old form no longer holds. Pluto is a dwarf planet used in modern astrology; its symbolism does not establish trauma, dangerousness or inevitable crisis.', 'examine an underlying attachment and reorganize its terms'],
};

const signs = {
  Aries: ['cardinal fire', 'direct initiative, differentiation and the emergence of a separate will', 'Aries describes an initiating movement toward an encounter. Cardinal modality emphasizes beginning; fire emphasizes impetus, animation and a sense of possibility. The symbolic priority is direct engagement rather than waiting for complete certainty. Its tension lies between decisive self-assertion and insufficient room for consequence or another perspective.', 'direct initiative'],
  Taurus: ['fixed earth', 'continuity, embodiment and the preservation of what has demonstrable value', 'Taurus describes sustained engagement with what can be experienced, maintained and relied upon. Fixed modality concentrates and preserves; earth emphasizes tangible conditions and practical support. Security and pleasure can share a foundation in dependable value. The tension is between conserving what sustains life and treating familiarity itself as sufficient justification.', 'durable value and continuity'],
  Gemini: ['mutable air', 'comparison, curiosity and movement among multiple interpretations', 'Gemini describes differentiation through language, exchange and the comparison of alternatives. Mutable modality allows revision and adaptation; air emphasizes concepts and relationships among ideas. Its strength is keeping interpretation open to new information. Its tension is between intellectual mobility and the sustained attention required for understanding or commitment.', 'curiosity and comparative understanding'],
  Cancer: ['cardinal water', 'the creation of belonging, emotional continuity and a protective boundary', 'Cancer describes an initiating response to the need for shelter and connection. Cardinal modality establishes a direction; water emphasizes emotional significance and receptivity. The symbolism concerns the making and protecting of a place of belonging. Its tension lies between care that supports development and protection that constricts movement or assumes another person’s needs.', 'emotional safety and belonging'],
  Leo: ['fixed fire', 'creative authorship, wholehearted expression and sustained personal significance', 'Leo describes the concentration of creative energy into an expression that can be recognized as one’s own. Fixed modality sustains; fire animates and brings something into visibility. Recognition and generosity can reinforce a meaningful contribution. Its tension is between expression arising from an inner purpose and expression dependent upon an audience’s confirmation.', 'creative expression and recognition'],
  Virgo: ['mutable earth', 'discernment, refinement and the adjustment of a working whole', 'Virgo describes the analysis of particulars in relation to usefulness. Mutable modality revises; earth brings that revision to practical conditions, methods and maintenance. The symbolic aim is functional coherence rather than perfection for its own sake. Its tension is between discriminating care and correction that continues after its purpose has been served.', 'discernment and practical refinement'],
  Libra: ['cardinal air', 'relationship, proportion and the deliberate negotiation of competing perspectives', 'Libra describes the establishment of a relationship among separate positions. Cardinal modality initiates an arrangement; air compares perspectives and considers their terms. Fairness and aesthetic proportion are related symbolic concerns. Its tension is between creating an agreement that includes each party and preserving apparent harmony by suppressing a real difference.', 'reciprocity and considered balance'],
  Scorpio: ['fixed water', 'depth, emotional investment and the examination of concealed dependencies', 'Scorpio describes sustained engagement with what is consequential beneath a surface arrangement: trust, attachment, privacy, power and the conditions of vulnerability. Fixed modality concentrates; water emphasizes emotional significance. Its tension is between the capacity to remain with complexity and a search for certainty that becomes control or suspicion without evidence.', 'depth, trust and underlying power'],
  Sagittarius: ['mutable fire', 'exploration, conviction and the revision of experience into a larger worldview', 'Sagittarius describes the movement from an immediate experience toward an account of what it means. Mutable modality expands or revises the frame; fire supplies confidence and a forward impulse. Its tension is between openness to discovery and conviction that makes a framework harder to question than the experience it was meant to explain.', 'exploration and larger meaning'],
  Capricorn: ['cardinal earth', 'the organization of effort into a durable structure with visible responsibilities', 'Capricorn describes the initiation of structures capable of enduring practical demands. Cardinal modality establishes direction; earth emphasizes material conditions, consequence and support. Time, accountability and achieved form belong to this symbolism. Its tension is between purposeful discipline and a structure that requires achievement at the expense of its human purpose.', 'responsibility and durable structure'],
  Aquarius: ['fixed air', 'independent principles, collective organization and the examination of convention', 'Aquarius describes sustained identification with a principle or possible system that can be considered beyond personal habit. Fixed modality maintains coherence; air emphasizes conceptual relationships and collective patterns. Its tension is between independence that improves a shared arrangement and distance that fails to register the particular people within it.', 'independent thought and collective patterns'],
  Pisces: ['mutable water', 'imagination, receptivity and the movement beyond a sharply bounded identity', 'Pisces describes openness to meanings, feelings and images that resist a single definition. Mutable modality allows form to change; water emphasizes identification and emotional significance. Its tension is between compassionate imaginative participation and a loss of distinction between understanding another person and assuming responsibility for them.', 'imagination and receptive connection'],
};

const houses = [
  ['First', 'embodiment, approach and personal agency', 'The first house concerns the embodied point of entry into an experience: manner of approach, immediate orientation and the emergence of personal agency. It is associated with the Ascendant but is not identical to a Sun sign, a diagnosis of personality or an account of physical appearance.'],
  ['Second', 'personal resources, ownership, values and material continuity', 'The second house concerns resources under personal stewardship, including earnings, possessions, practical means of support and the priorities through which value is assigned. Self-worth enters as a symbolic question of valuation, not a monetary assessment of a person. It differs from the eighth house’s emphasis on shared obligations and resources entrusted between people.'],
  ['Third', 'ordinary learning, language and the immediate environment', 'The third house concerns the circulation of information within everyday life: learning, conversation, writing, nearby movement and relationships in the immediate environment. Its emphasis is the means by which experience becomes familiar and communicable, rather than the ninth house’s broader systems of meaning.'],
  ['Fourth', 'home, roots, private foundations and belonging', 'The fourth house concerns the private foundation from which life is organized: home, roots, ancestry and the experience of belonging. It can describe a symbolic relationship to origins and a place of retreat. It does not establish a childhood history, family role or the quality of a relationship with a parent.'],
  ['Fifth', 'creative expression, play, pleasure and personally authored work', 'The fifth house concerns activities valued for the expression and pleasure involved in them: creative work, play, romance and relationships with children where relevant. Its emphasis is participation and authorship rather than productivity alone. It does not predict fertility, parenthood, sexual behavior or creative achievement.'],
  ['Sixth', 'daily work, maintenance, service and practical routines', 'The sixth house concerns the repeated work that keeps daily life functioning: tasks, service, maintenance and the organization of routines. Traditional health symbolism belongs here, but a chart cannot establish symptoms, medical needs or a suitable treatment. Its interpretive focus is the relation between a working method and the life it supports.'],
  ['Seventh', 'one-to-one relationships, agreements and negotiated commitment', 'The seventh house concerns encounters in which another person participates as a separate party: partnership, agreement, negotiation and open disagreement. Its symbolism examines the terms of an ongoing relationship rather than another person’s hidden intentions. No placement establishes compatibility, fidelity or a required relationship structure.'],
  ['Eighth', 'shared resources, obligations, vulnerability and relinquishment', 'The eighth house concerns the conditions under which resources, responsibilities or intimate knowledge pass between people. Trust, debt, inheritance and the limits of control may enter that symbolism. It does not predict death, trauma, loss or sexual behavior. Its focus differs from the second house’s personal stewardship.'],
  ['Ninth', 'worldview, advanced study and encounters beyond a familiar frame', 'The ninth house concerns frameworks that organize meaning: philosophy, religion where relevant, advanced learning, publication and encounters with other cultures. Its emphasis is the interpretation of experience through a larger perspective. It does not establish spiritual rank, the truth of a belief or a predetermined educational path.'],
  ['Tenth', 'public contribution, responsibility and recognized direction', 'The tenth house concerns the visible position a person occupies through work, responsibility and contribution. It includes reputation and relationships to institutions or authority, without determining a profession or guaranteeing status. The Midheaven is a related calculated angle and need not fall in the tenth Whole Sign house.'],
  ['Eleventh', 'friendship, networks and participation in shared aims', 'The eleventh house concerns participation beyond a private partnership: friendships, associations, networks and shared hopes. It considers how an individual contribution enters a collective undertaking. It does not assign a fixed group role or establish which friends are trustworthy.'],
  ['Twelfth', 'seclusion, withdrawal, hidden processes and life outside public view', 'The twelfth house concerns experiences outside ordinary visibility or direct control, including retreat, seclusion and processes that take shape privately. It can symbolize both restoration and difficulty articulating what is happening. It does not establish mental illness, hidden enemies, spiritual attainment or a required life of sacrifice.'],
];

const precise = {
  'Sun/Scorpio/2': 'The Sun in Scorpio in the second house connects a sense of authorship with the sustained examination of personal values, resources and dependencies. The Sun asks what gives life a recognizable center; Scorpio brings fixed-water depth, commitment and sensitivity to what an arrangement requires beneath its surface. The second house makes stewardship and valuation the setting for that process. A possible strength is the capacity to invest wholeheartedly in what has lasting personal meaning. A possible difficulty is allowing the need for security to narrow into possession or certainty, so that changing a resource or a priority feels like losing oneself. Integration can preserve depth of commitment while distinguishing personal worth from what can be owned, controlled or kept unchanged. This symbolism does not establish income, financial behavior or a fixed personality.',
  'Uranus/Scorpio/2': 'Uranus in Scorpio in the second house places the principle of autonomy and structural change within the domain of personal resources and values, expressed through Scorpio’s sustained attention to dependency and control. The interpretive emphasis is on the terms under which something can genuinely be called one’s own. Independence may involve examining the obligations attached to security, while continuity may require a willingness to revise an arrangement that has become restrictive. This combines Uranian discontinuity with fixed-water investment: change and attachment are in a productive but potentially difficult relationship. It does not predict unstable income or financial loss.',
  'Moon/Aquarius/4': 'The Moon in Aquarius in the fourth house combines emotional belonging with a fixed-air need for an independent organizing principle. The private foundation of life is interpreted through both familiarity and differentiation: a place can be sustaining because it allows connection without requiring identical feelings or constant proximity. The tension is between emotional responsiveness and the distance needed to formulate experience. The position does not establish emotional coldness, a particular family structure or a history of childhood difficulty.',
  'Pluto/Sagittarius/9': 'Pluto in Sagittarius in the ninth house concentrates the symbolism of power and profound revision in the domain of worldview, advanced learning and meaning. Sagittarius seeks a larger account of experience; Pluto draws attention to the authority, attachment and exclusion that can sit beneath such an account. The resulting interpretation concerns the difference between conviction that deepens understanding and conviction that becomes resistant to contrary evidence. Transformation here means a possible reorganization of how meaning is authorized, rather than a prediction of crisis or the rejection of a particular tradition.',
};

const decanExpressions = {
  Aries: ['direct emergence', 'creative assertion', 'principled pursuit'],
  Taurus: ['establishing stability', 'sustaining pleasure', 'making value durable'],
  Gemini: ['opening a question', 'comparing perspectives', 'connecting distinct ideas'],
  Cancer: ['forming shelter', 'deepening attachment', 'extending care'],
  Leo: ['claiming expression', 'sustaining authorship', 'sharing a creative vision'],
  Virgo: ['noticing detail', 'refining a method', 'integrating useful change'],
  Libra: ['initiating dialogue', 'negotiating balance', 'clarifying a commitment'],
  Scorpio: ['recognizing depth', 'testing trust', 'reorganizing an attachment'],
  Sagittarius: ['seeking horizons', 'testing a conviction', 'translating discovery into meaning'],
  Capricorn: ['establishing a structure', 'carrying responsibility', 'revising a lasting aim'],
  Aquarius: ['questioning convention', 'organizing a principle', 'sharing a broader possibility'],
  Pisces: ['receiving impressions', 'giving imagination form', 'releasing a fixed boundary'],
};

const planetaryDynamics = {
  Sun: ['a coherent sense of authorship', 'identifying so completely with one chosen role that other capacities have little room'],
  Moon: ['a recognizable rhythm of need and response', 'repeating an old comfort strategy even when present conditions differ'],
  Mercury: ['a characteristic way to select and organize information', 'treating a preferred interpretation as the whole account'],
  Venus: ['a deliberate understanding of what is attractive and valuable', 'seeking agreement or pleasure at the expense of a necessary distinction'],
  Mars: ['directed energy and a clearer boundary', 'acting before the desire or its consequences are fully understood'],
  Jupiter: ['an enlarging perspective that makes new experience possible', 'extending a belief further than the evidence supports'],
  Saturn: ['a reliable form for effort, commitment and accountability', 'confusing protection with a limit that can no longer change'],
  Uranus: ['freedom to revise a limiting arrangement', 'disrupting continuity before knowing what ought to be preserved'],
  Neptune: ['imaginative access to meanings beyond a literal account', 'allowing an ideal to obscure a necessary boundary or fact'],
  Pluto: ['the capacity to recognize and reorganize a deep attachment', 'reading every uncertainty as a contest of power'],
};

export function placementDecan(fact) {
  if (!Number.isFinite(fact.degree) || fact.degree < 0 || fact.degree >= 30 || !decanExpressions[fact.sign]) return null;
  const number = Math.floor(fact.degree / 10) + 1;
  return { number, expression: decanExpressions[fact.sign][number - 1] };
}

export function definitionReading(fact, model, sectors, examples) {
  const section = (title, ...items) => ({ title, items });
  if (fact.kind === 'aspect') {
    const members = fact.bodies?.map((body) => model.placements.find((placement) => placement.body === body));
    if (members?.length === 2 && members.every(Boolean)) {
      const [first, second] = members;
      const relation = {
        conjunction: 'operate in close proximity and may become difficult to distinguish',
        sextile: 'can be deliberately brought into a supportive exchange',
        square: 'place different demands on attention and invite adjustment',
        trine: 'may cooperate readily, while still requiring conscious use',
        opposition: 'pull toward distinct poles that need recognition together',
      }[fact.type] ?? 'form a measured relationship';
      const sections = [section('The planetary relationship', ['Functions in contact',
        `${first.body} concerns ${planets[first.body]?.[1] ?? 'one chart function'}; ${second.body} concerns ${planets[second.body]?.[1] ?? 'another chart function'}. In a ${fact.type}, these functions ${relation}. The aspect is ${Number.isFinite(fact.orb) ? fact.orb.toFixed(2) + '° from exact' : 'calculated from their positions'}, so this reading concerns a measured relationship between two placements.`])];
      for (const member of members) {
        const house = sectors.find((sector) => sector.kind === 'house' && sector.number === member.house);
        sections.push(section(member.body + ' in ' + member.sign, ['Its contribution',
          `${member.body} brings ${planets[member.body]?.[1] ?? 'its planetary function'} through ${signs[member.sign]?.[1] ?? 'its sign'}${house ? ' in the domain of ' + houses[house.number - 1][1] : ''}. ${signs[member.sign]?.[2] ?? ''}`]));
      }
      sections.push(section('How the aspect shapes personality', ['The combined pattern',
        `The interaction between ${first.body} and ${second.body} can become a recurring way of organizing experience: ${relation}. ${first.sign} gives one function its particular style while ${second.sign} gives the other a different emphasis. The challenge is to notice which function leads, what the other contributes, and whether their relationship is being used with awareness. The same aspect in different signs or houses has a different meaning because its constituent functions and lived domains change.`]));
      return { intro: [`${fact.label} connects ${first.body} in ${first.sign} with ${second.body} in ${second.sign}.`, examples?.intro].filter(Boolean).join(" "),
        sections: sections.map((part) => ({ ...part, format: 'prose' })) };
    }
  }
  const sign = signs[fact.sign];
  if (!sign) return examples;
  const planet = fact.kind === 'placement' && planets[fact.body];
  const house = fact.kind === 'house' ? fact : sectors.find((sector) => sector.kind === 'house' &&
    (fact.kind === 'sign' ? sector.sign === fact.sign : sector.number === fact.house));
  const area = house && houses[house.number - 1];
  const sections = [];
  if (planet) sections.push(section(fact.body + ' · planetary function', [planet[0], planet[2]]));
  sections.push(section(fact.sign + ' · sign expression', [sign[0], sign[2]]));
  if (area) sections.push(section('House ' + house.number + ' · area of life', [area[0] + ' house', area[2]]));
  const intro = planet
    ? `${fact.body} in ${fact.sign}${area ? ' in the ' + area[0].toLowerCase() + ' house' : ''} combines ${planet[1]} with ${sign[1]}${area ? ', focused on ' + area[1] : ''}.`
    : `${fact.kind === 'house' ? 'House ' + house.number + ' in ' : ''}${fact.sign} describes ${sign[1]}${area ? ' in the domain of ' + area[1] : ''}.`;
  if (planet) {
    const combined = precise[[fact.body, fact.sign, house?.number].join('/')] ??
      `In ${fact.body} in ${fact.sign}, the capacity to ${planet[3]} develops through ${sign[3]}. This gives ${planet[1]} a distinct tone: ${sign[1]}. ${area ? `In the ${area[0].toLowerCase()} house, this pattern is especially concerned with ${area[1]}. The person may notice that this domain draws out both the resource and the tension of ${fact.sign}: ${sign[2]} The planetary function determines what is being expressed, while the house shows where its expression can become visible.` : `Without a verified house, the reading describes this psychological style without placing it in a specific life domain.`} The placement is one symbolic strand of personality, whose expression can be developed rather than assumed to be fixed.`;
    sections.push(section('The combined placement', ['Function, expression and context', combined]));
    sections.push(section('Personality pattern', ['Inner orientation',
      `${fact.body} symbolizes a way of ${planet[3]}. In ${fact.sign}, that function may repeatedly return to ${sign[1]}, giving the person a characteristic way of deciding what deserves attention. ${area ? `The ${area[0].toLowerCase()} house places this pattern amid ${area[1]}, where it can become part of how the person understands their role and choices.` : ''} The gift is a fuller expression of the function; its shadow can arise when the sign’s familiar strategy is used regardless of context. This is an interpretive possibility, not a settled trait.`]));
    sections.push(section('Strength, shadow and integration', ['A possible strength',
      `Expressed through ${sign[3]}, ${fact.body} can support ${planetaryDynamics[fact.body][0]}${area ? ` in matters of ${area[1]}` : ''}. This is the particular resource that the planet’s function may find in this sign.`],
      ['A possible shadow', `The same combination can lean toward ${planetaryDynamics[fact.body][1]}. ${sign[2]} This tension belongs to the relationship between the planetary function and the sign’s strategy, rather than to a fixed judgement about the person.`],
      ['Integration', `A more flexible expression can keep ${planetaryDynamics[fact.body][0]} while noticing when ${planetaryDynamics[fact.body][1]}. ${area ? `In the ${area[0].toLowerCase()} house, this means bringing the insight to ${area[1]}.` : 'The specific life setting remains open until a house can be calculated.'}`]));
    const decan = placementDecan(fact);
    if (decan) sections.push(section(`${fact.sign} · decan ${decan.number}`, ['Degree and emphasis',
      `At ${fact.degree.toFixed(2)}° of ${fact.sign}, this placement falls in the ${decan.number === 1 ? 'first' : decan.number === 2 ? 'second' : 'third'} decan (${(decan.number - 1) * 10}°–${decan.number * 10}°). A decan is one of three ten-degree subdivisions of a zodiac sign. In this reading convention, it shades ${fact.sign}'s expression toward ${decan.expression}. It refines the sign interpretation; it does not replace the planet, house or measured aspects.`]));
    const houseInsight = area && houseInsights[house.number]?.[fact.body];
    if (houseInsight) sections.push(section('The planet in this house', [fact.body + ' in House ' + house.number, houseInsight]));
    const connections = (model.aspects ?? []).filter(({ bodies }) => bodies?.includes(fact.body));
    if (connections.length) sections.push(section('Aspects modifying this placement', ...connections.map((aspect) =>
      [aspect.label, `This calculated ${aspect.type} connects ${aspect.bodies.join(' and ')}${Number.isFinite(aspect.orb) ? ' within ' + aspect.orb.toFixed(2) + '° of exact' : ''}. It modifies how the planetary functions are read together; it is not established merely by their signs.`])));
    sections.push(section('Interpretive scope', ['Individual and shared symbolism',
      ['Uranus', 'Neptune', 'Pluto'].includes(fact.body)
        ? 'This slow-moving body shares its sign with many people born across a period of years. The calculated house and aspects add individual context when available; the sign alone is not a complete personal description.'
        : 'This definition concerns one function in a larger chart. Other calculated placements and aspects can reinforce, complicate or qualify it; it does not define the whole person.'],
      ['Available birth information', area ? 'The house context uses the calculated house shown in this chart.' : 'No verified house is available for this selection. The definition therefore covers the planet and sign without assigning a house.']));
  } else {
    if (area) sections.push(section(fact.sign + ' in House ' + house.number, ['The sign–house relationship',
      `${fact.sign} gives the house a symbolic orientation toward ${sign[3]}. The house itself concerns ${area[1]}; it is not replaced by the sign’s meaning. Together they describe the manner in which this area is approached. A planet occupying this house adds its own function, and an unoccupied house does not acquire an invented planetary influence.`]));
    const occupants = model.placements.filter((placement) => placement.sign === fact.sign && (!area || placement.house === house.number));
    sections.push(section('Calculated occupants', ...(occupants.length ? occupants.map((placement) =>
      [placement.label, planets[placement.body]?.[2] ?? 'This point is shown in the calculated chart.']) :
      [['No calculated planet', 'An unoccupied house or sign remains part of the chart. No planetary function is invented to fill it.']])));
  }
  const closest = examples?.sections.find(part => part.title === "Closest major aspect");
  if (closest) sections.push(closest);
  const application = examples?.sections.flatMap(({ items }) => items).filter(([label]) =>
    !['An unoccupied sign', 'No calculated planet'].includes(label)).slice(0, 3) ?? [];
  if (application.length) sections.push(section('Real-life applications · illustrative examples', ...application));
  return { intro: planet && examples?.intro ? intro + " " + examples.intro : intro, sources: planet && area && houseInsights[house.number]?.[fact.body] ? [houseSources[house.number]] : [], sections: sections.map((section) => ({ ...section, format: section.title.startsWith('Real-life applications') ? 'examples' : 'prose' })) };
}

export { planets as planetDefinitions, signs as signDefinitions, houses as houseDefinitions };
