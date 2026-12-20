import { foundationModules, advancedModules, aspectModule } from './learning-foundations.js';
const learningTracks = [
  {
    id: 'beginner', title: 'Beginner', description: 'Read the main parts of a natal chart.',
    lessons: [
      {
        id: 'birth-chart', title: 'What a birth chart shows',
        concept: 'A natal chart maps the positions of the Sun, Moon, and planets at a birth moment. Celestial Architecture uses the tropical zodiac, which divides the ecliptic into twelve 30° signs measured from the March equinox. The chart records positions. Astrology gives those positions symbolic meanings.',
        example: '“Moon at 12° Taurus” is a position. “Predictable routines may feel grounding” is a symbolic interpretation you could check against your experience.',
        practice: 'Find one placement in the sample chart and write a sentence that states the calculated position. Then write a separate question its symbolism could help you explore.',
        link: ['Open the Chart view', '#natal-chart'],
        check: {
          prompt: 'Which statement is a calculated chart fact?',
          choices: ['The Moon is at 12° Taurus.', 'This person needs a predictable routine.', 'The chart shows what will happen next.'],
          hint: 'Look for the statement that gives a measurable position on the zodiac.',
          correct: 0, explanation: 'A degree and sign describe a computed position. An emotional need is a hypothesis to explore with lived evidence.',
        },
      },
      {
        id: 'planets-signs-houses', title: 'Planets, signs, and houses',
        concept: 'Read the planet as a function, the sign as a style, and the house as an area of life. The app uses Whole Sign houses. The Ascendant marks the ecliptic’s intersection with the eastern horizon. Its sign becomes the first house, starting at 0° of that sign.',
        example: 'In an illustrative Mars in Virgo in the sixth house, Mars describes action, Virgo suggests careful adjustment, and the sixth house points to daily work and upkeep. A useful question is where small changes make a routine easier to use.',
        practice: 'Pick any planet. Name its function, describe the sign’s style, and add the house only if the chart shows one. Turn the combination into a question instead of a label.',
        link: ['Open calculated placements', '#natal-placements'],
        check: {
          prompt: 'Which part of a placement describes an area of life?',
          choices: ['The planet', 'The sign', 'The house'],
          hint: 'Think of the planet as a function and the sign as its style. Which piece supplies the setting?',
          correct: 2, explanation: 'The house gives the area of life. The planet and sign describe the function and its symbolic style.',
        },
      },
      {
        id: 'missing-time', title: 'Working with an unknown birth time',
        concept: 'A recorded local time is converted to UTC using the birthplace’s historical time zone. Houses and angles depend on the time and location. When birth time is unknown, this app reports signs that remain stable across the local day and leaves out exact degrees and time-sensitive details.',
        example: 'Suppose the Moon changes signs during a local birth date. Without a verified time, the reading leaves the Moon sign open and can still discuss a reliably calculated Sun sign.',
        practice: 'Open the sample chart and find its Calculation settings. Identify the zodiac, house system, and UTC moment. Imagine which details the app would withhold if you had only the date and time zone.',
        link: ['Open calculation settings', '#natal-placements'],
        check: {
          prompt: 'What can you responsibly use with an unknown birth time?',
          choices: ['A noon Ascendant as a reliable fact.', 'A sign that stays stable across the birth date.', 'All exact house placements for the birthplace.'],
          hint: 'Look for a fact that remains valid at every possible birth time that day.',
          correct: 1, explanation: 'The stable sign is supported across the possible times. Noon would be an assumption, and house positions require verified time and location.',
        },
      },
    ],
  },
  {
    id: 'intermediate', title: 'Intermediate', description: 'Interpret chart relationships and test them in daily life.',
    lessons: [
      {
        id: 'aspects-and-orbs', title: 'Aspects and orbs',
        concept: 'A major aspect is an angular relationship between two positions. The exact angles are 0° for a conjunction, 60° for a sextile, 90° for a square, 120° for a trine, and 180° for an opposition. The orb is the distance from exactness. Each aspect has a maximum orb in the app’s calculation settings.',
        example: 'A separation of 118° is 2° from the exact 120° trine. To find a separation across the zodiac boundary, use the shorter arc. Positions at 359° and 1° are 2° apart.',
        practice: 'In the Chronosphere, select a major aspect and trace its two endpoints. Find the orb and explain what relationship the aspect connects rather than describing either planet on its own.',
        link: ['Explore an aspect in the Chronosphere', '#chronosphere'],
        check: {
          prompt: 'What is the orb of a square with a measured separation of 93°?',
          choices: ['93°', '3°', '90°'],
          hint: 'Subtract the angle of an exact square from the measured separation.',
          correct: 1, explanation: 'A square is exact at 90°. The 93° measurement is 3° away, so its orb is 3°.',
        },
      },
      {
        id: 'chart-patterns', title: 'Finding a supported pattern',
        concept: 'A pattern uses multiple chart facts. A T-square needs an opposition and two squares to a third point. A grand trine needs all three trines. A sign concentration groups points in one sign, where several functions can share a similar symbolic style.',
        example: 'If Mercury opposes Saturn, and the Moon squares both, the Moon is the T-square apex. A reading could explore when thought and caution interact with emotional needs, then ask for a real example.',
        practice: 'Find a pattern in the Reading view. Name each fact it depends on, then describe one way the facts might work together. Look for a different interpretation that would also fit.',
        link: ['Explore standout chart patterns', '#natal-reading'],
        check: {
          prompt: 'Which evidence supports a grand trine?',
          choices: ['Three verified trines connecting the same three points.', 'Three placements in the same sign.', 'Two trines and a square.'],
          hint: 'Check the aspect for every pair of points. Which answer gives all three required edges?',
          correct: 0, explanation: 'All three pairs must form trines within the chart’s permitted orbs. Sharing a sign is evidence for a different kind of pattern.',
        },
      },
      {
        id: 'compass-practice', title: 'From a strength to a small experiment',
        concept: 'The Alchemical Compass asks what a capacity can do well, how it can become limiting, and what changes when you work with both. Use lived experience to evaluate the reading. Pick a small test before drawing a conclusion about yourself.',
        example: 'Careful editing can make an idea clearer. If you keep editing past the point of usefulness, show one draft to a willing reader and ask where they lost the thread. Notice whether it improves the next revision.',
        practice: 'Open the Compass or Hidden talents section. Pick one strength, name one example where it helped, and define what “done” means for a small trial. Decide what feedback you would accept as evidence.',
        link: ['Open the Alchemical Compass', '#forge'],
        check: {
          prompt: 'Which is the clearest practice to test a possible strength?',
          choices: ['Decide the reading is accurate because it feels familiar.', 'Wait for the chart to tell you when to act.', 'Share one draft and ask where the reader needed clarity.'],
          hint: 'Look for a concrete action with feedback you can observe.',
          correct: 2, explanation: 'A small observable trial gives you feedback you can compare with the hypothesis and use to revise it.',
        },
      },
    ],
  },
  {
    id: 'advanced', title: 'Advanced', description: 'Audit chart evidence and synthesize readings with care.',
    lessons: [
      {
        id: 'audit-a-reading', title: 'Audit the evidence before interpreting',
        concept: 'Start with framework, time precision, house system, and orb settings. Check degrees and data limits before using a pattern. Keep original facts distinct from interpretations and from context the person volunteers. Treat repeating descriptions of the same geometry as one piece of evidence.',
        example: 'In Whole Sign houses, four points in Scorpio may also occupy one house. The sign grouping and house location are two ways to describe the same set of points. A separate tight aspect can add a different relationship.',
        practice: 'Choose an interpretation from the Reading view. Label each support as a calculated fact, traditional symbolism, or a claim that would need lived evidence. Identify where the reading would change if the birth time were uncertain.',
        link: ['Audit a natal reading', '#natal-reading'],
        check: {
          prompt: 'A sign cluster occupies one Whole Sign house. How should you weigh that evidence?',
          choices: ['Count two independent confirmations of the same reading.', 'Treat it as the same grouping, with useful house context.', 'Assume there must be an exact conjunction.'],
          hint: 'Both descriptions use the same four points. Ask what additional information the house supplies.',
          correct: 1, explanation: 'The house locates the same grouping in an area of life. A conjunction would require a separate check of angular distance.',
        },
      },
      {
        id: 'growth-axis', title: 'Use the growth axis as a hypothesis',
        concept: 'The lunar nodes are the intersections of the Moon’s orbit and the ecliptic. Mean nodes smooth short-term variations. In the app the North and South nodes are opposite points. The growth reading uses those points as two symbolic approaches, optionally adding a close North Node conjunction.',
        example: 'A reading might frame the South Node as an existing way to approach a project and the North Node as a different approach to try. Check whether the proposed change helps in a real task before making it part of your routine.',
        practice: 'With a known-time sample, open Mean lunar nodes and then Growth direction in the reading. Name the two symbolic approaches and design a one-step comparison that could prove your first idea wrong.',
        link: ['Open the growth reading', '#natal-reading'],
        check: {
          prompt: 'What would strengthen a growth-axis reading?',
          choices: ['An observed result after testing one change in a real situation.', 'A promise that the North Node guarantees success.', 'Adding an uncalculated conjunction to make the reading persuasive.'],
          hint: 'Look for something a person can observe and evaluate for themselves.',
          correct: 0, explanation: 'An observed result lets you evaluate and revise the interpretation. The chart supplies the symbolism and your experience tests its relevance.',
        },
      },
      {
        id: 'synastry-method', title: 'Compare two charts with care',
        concept: 'Synastry compares positions across two natal charts. A cross-chart aspect compares one point from each chart. A house overlay places a point from one chart in the other chart’s houses. An overlay has a direction, so use the correct chart as the house reference. Ask permission before using someone else’s birth details.',
        example: 'A’s Venus square B’s Mars can be a starting point for talking about preferences and pace. Ask each person when those two concerns help each other and when they need separate space. A chart cannot tell you how either person privately feels.',
        practice: 'Work through an illustrative pair. Imagine A’s Venus at 35° longitude and B’s Mars at 125°. Identify the aspect, propose a question both people can answer, and state what would be withheld if one birth time were unknown.',
        link: ['Try a sample in The Convergence', '#convergence'],
        check: {
          prompt: 'Which statement is a responsible synastry interpretation?',
          choices: ['The square means the relationship will fail.', 'The overlay reveals what B secretly wants.', 'The 90° separation is a square. You could each reflect on where preference and pace come into tension.'],
          hint: 'Separate the measured angle from what the two people might tell you about their experience.',
          correct: 2, explanation: 'The aspect is calculated. The question invites both people to speak for themselves and leaves room for different experiences.',
        },
      },
    ],
  },
];

learningTracks[0].lessons.push({
  id: 'house-context', title: 'A house gives the planet a setting',
  concept: 'A house describes an area of life. The first concerns approach and self-presentation, the second concerns personal resources and values, and the third concerns everyday learning and communication. A planet brings its own function into that setting. A house number does not make its occupant equivalent to a planet in the similarly numbered zodiac sign.',
  example: 'Mercury in the first house emphasizes communication as part of approaching a situation. In the second it brings attention to how value is assessed and resources are described. In the third it emphasizes learning and exchange. Mercury in any of these houses also retains its actual calculated sign.',
  practice: 'Select a planet in your chart. Read its sign and house separately, then explain how the house gives its planetary function a setting. If the house is unavailable, work with the planet and sign.',
  link: ['Explore a placement', '#chronosphere'],
  sources: [{ video: 'SvhzWWqft8s', title: 'First house, 5:00–6:49' }, { video: 'inS54KFPg7E', title: 'Second house, 5:10–6:47' }, { video: '1mzzeR9DW3U', title: 'Third house, 5:36–8:30' }],
  check: { prompt: 'What does Mercury in the second house establish?', choices: ['Mercury is necessarily in Taurus.', 'Mercury’s symbolism is interpreted in the area of resources and values.', 'The person is guaranteed to earn through sales.'], correct: 1,
    hint: 'The house supplies a setting. The sign and life outcome require different information.', explanation: 'The second house supplies the context of resources and values. It does not change Mercury’s actual sign or establish a profession.' },
});
learningTracks[1].lessons.push({
  id: 'house-occupancy', title: 'Empty houses and planetary concentrations',
  concept: 'An empty house remains part of the chart. Its subjects still belong to life. A concentration of planets brings several functions into one domain, and each function must be read in its own right. Sharing a house does not automatically make two planets conjunct. Conjunctions require a measured angular separation within the chosen orb.',
  example: 'Venus and Saturn in the first house can bring both the wish for rapport and a concern with restraint into self-presentation. Their signs and actual separation refine the interpretation. An empty second house does not establish poverty or make personal values irrelevant.',
  practice: 'Open a populated house and identify the functions of its planets. Check the aspect list before describing any conjunction. Then open an empty house and read its area of life.',
  link: ['Explore houses and aspects', '#chronosphere'],
  sources: [{ video: 'SvhzWWqft8s', title: 'First house, 23:16–25:23' }, { video: 'inS54KFPg7E', title: 'Second house, 25:11–27:02' }],
  check: { prompt: 'Two planets share a house. What must you check before calling them conjunct?', choices: ['Whether the house number matches a sign.', 'Whether the house has three occupants.', 'Their calculated angular separation and the allowed orb.'], correct: 2,
    hint: 'An aspect describes geometry between positions.', explanation: 'The angular separation determines a conjunction. A shared house describes shared context.' },
});
learningTracks[1].lessons.push({
  id: 'communication-nuance', title: 'Different functions in the third house',
  concept: 'The third house concerns everyday learning, communication and the nearby environment. Its planetary occupants can emphasize very different processes. The Moon can connect language with emotional processing, Saturn can emphasize considered expression, Jupiter can connect particulars with a larger account, and Neptune can bring imagery and sensitivity to tone.',
  example: 'Jupiter in the third can symbolize enthusiasm for explaining a broad idea, with a need to check its details. Saturn in the third can symbolize careful preparation, with a need to allow a provisional statement. These are different relationships to communication, and neither measures intelligence.',
  practice: 'Choose a third-house placement if one is available, or compare the two examples. Describe the resource, the possible cost of overusing it, and a more flexible expression.',
  link: ['Read calculated placements', '#natal-placements'],
  sources: [{ video: '1mzzeR9DW3U', title: 'Third house, 3:29–5:36, 14:04–21:05, 24:52–26:29' }],
  check: { prompt: 'Which interpretation keeps the meaning specific and proportionate?', choices: ['Saturn in the third proves a speech disorder.', 'Jupiter in the third can emphasize broad explanations that benefit from checking details.', 'Neptune in the third proves you know what others are thinking.'], correct: 1,
    hint: 'Look for the statement that describes a symbolic tendency and leaves room for individual experience.', explanation: 'The Jupiter example names a resource and its potential cost without assigning a diagnosis or an ability the chart cannot establish.' },
});
learningTracks[2].lessons.push({
  id: 'quadrants-and-houses', title: 'Chart regions and their limits',
  concept: 'House groups can organize a reading. Houses 1–3 concern an individual’s approach, resources and immediate learning. Houses 4–6 concern foundations, expression and maintenance. Houses 7–9 concern relationship, shared commitments and wider meaning. Houses 10–12 concern public contribution, collective participation and experiences beyond ordinary visibility. Whole Sign house boundaries differ from the exact horizon and meridian, so these house groups must not be treated as a direct measurement of which planets are physically above the horizon.',
  example: 'A concentration in Houses 1–3 can organize a discussion of personal approach and everyday capacities. It does not establish selfishness. A concentration in relationship houses does not diagnose codependence. Several planets in one region also do not erase the rest of the chart.',
  practice: 'Identify a house group represented in the sample chart. Name its subjects and the actual planets involved, then identify one claim that the geometry alone cannot establish.',
  link: ['Inspect the chart', '#chronosphere'],
  sources: [{ video: 'kUgNA4io0HA', title: 'House introduction, 1:35–14:38' }],
  check: { prompt: 'How can a concentration in relationship houses be used responsibly?', choices: ['As proof of codependence.', 'As proof of a future marriage.', 'As a thematic emphasis qualified by the actual planets and the rest of the chart.'], correct: 2,
    hint: 'A regional emphasis is an interpretive organizing device.', explanation: 'A concentration can organize a reading, while the individual placements and lived experience give it nuance.' },
});

learningTracks[0].lessons.push({
  id: 'degrees-and-boundaries', title: 'What degrees and boundaries mean',
  concept: 'Each zodiac sign spans 30 degrees. A degree gives the position within that sign. It is not a score of how strongly you have a characteristic. A planet near a sign boundary still has a calculated position in one sign at a given instant. If the birth time is uncertain, a boundary crossing may make that sign uncertain too. Decans divide each sign into three ten-degree regions and add an interpretive convention to this measured position.',
  example: 'Venus at 29° of one sign is near its boundary. Venus at 2° of another sign is near the beginning. The first number does not make love, beauty or relationship more developed. The exact position matters for aspects and for deciding whether uncertain birth information could change the sign.',
  practice: 'Find one degree in the sample chart. State what it locates, which ten-degree decan contains it, and one conclusion about personality that the number alone cannot establish.',
  link: ['Inspect degrees in the chart', '#chronosphere'],
  check: { prompt: 'What does 25° in a sign establish?', choices: ['The person expresses that sign more strongly than someone at 5°.', 'The position lies in that sign’s third ten-degree decan.', 'The person has reached a higher stage of development.'], correct: 1,
    hint: 'Separate a measured location from an interpretation about a person.', explanation: '25° lies between 20° and 30°, in the third decan. The degree itself gives no score of personality or maturity.' },
});
learningTracks[1].lessons.push({
  id: 'comparing-house-systems', title: 'Why two charts can show different houses',
  concept: 'Whole Sign houses assign the entire rising sign to House 1 and follow with one sign per house. Placidus and Koch divide houses using different conventions. A planet’s house can change between systems while its calculated zodiac position stays the same for the same birth instant and calculation frame. Celestial Architecture currently uses Whole Sign houses. The Ascendant is a precise horizon angle and can sit within the first house rather than at its beginning.',
  example: 'A planet shown in House 2 in a Whole Sign chart could appear in House 1 in a Placidus chart. Before interpreting the difference, compare the birth time, time zone, coordinates, zodiac and house system. A discrepancy can have a calculational explanation rather than require a story about the person.',
  practice: 'Read the sample chart’s Calculation settings. Write down its house system and distinguish the exact Ascendant degree from the first house’s 0° sign boundary.',
  link: ['Open calculation settings', '#natal-placements'],
  check: { prompt: 'What should you check when two charts disagree about a planet’s house?', choices: ['Whether the person has two conflicting personalities.', 'Whether the larger house number is more evolved.', 'Whether the inputs and house systems match.'], correct: 2,
    hint: 'Different conventions can assign the same measured position to different houses.', explanation: 'Check the underlying inputs and conventions first. A house difference alone does not establish a personality difference.' },
});
learningTracks[2].lessons.push({
  id: 'candid-self-discovery', title: 'Read the difficult part with honesty and choice',
  concept: 'A useful self-discovery reading connects a capacity with the cost of overusing it. Be precise about the behavior and its effect, then compare the interpretation with your own experience. A symbolic chart offers a hypothesis, while examples from your life help you decide whether it fits. An uplifting insight becomes substantial when it gives you a way to preserve the capacity and change the costly response.',
  example: 'Care with words can support accurate communication. If every sentence must be beyond criticism, that same care may lead you to withhold a useful unfinished thought. A more flexible expression is to say what you know and identify what is still provisional. The difficult possibility is named directly, with room to disagree and change.',
  practice: 'Choose a Compass focus. Describe one situation where its capacity helped and one where using it too much had a cost. Record a counterexample as well. If the reading fits, choose one response that preserves the strength and changes the cost. You can keep your notes privately in the Garden.',
  link: ['Read a complete Compass interpretation', '#forge'],
  check: { prompt: 'Which reading offers candid and constructive self-discovery?', choices: ['You always avoid disagreement because your chart makes you weak.', 'Your care with words may become a reason to hold back; a provisional statement could let you contribute while staying precise.', 'Your chart guarantees that you will overcome every obstacle.'], correct: 1,
    hint: 'Look for a specific cost arising from the same capacity, with room for choice.', explanation: 'The second reading connects a strength and its potential cost, then offers a workable balance. Its interpretation can be tested against lived experience.' },
});

// Teaching is read directly; legacy IDs remain available for saved progress.
const teachingTracks = learningTracks.map((track) => ({ ...track, lessons: track.lessons.map(({ check, practice, ...lesson }) => ({ ...lesson,
  sections: [{ title: 'Worked example', paragraphs: [lesson.example] }],
})) }));
teachingTracks[0].title = 'Foundations';
teachingTracks[0].description = 'Learn planets, rulership, all twelve signs and all twelve houses.';
teachingTracks[0].lessons.unshift(...foundationModules);
teachingTracks[1].title = 'Chart language';
teachingTracks[1].description = 'Understand aspects, orbs, stelliums, decans and house systems.';
teachingTracks[1].lessons.unshift(aspectModule);
teachingTracks[1].lessons.find(({ id }) => id === 'chart-patterns').concept = 'A stellium concentrates several planets in a sign or house. This app detects sign stelliums using three or more planets, including a personal planet or luminary; some astrologers require four. It does not imply every member is conjunct. A T-square needs an opposition and two squares to an apex. A grand trine requires three measured trines connecting the same three points.';
teachingTracks[2].title = 'Advanced synthesis';
teachingTracks[2].description = 'Combine placements, then interpret two charts together.';
teachingTracks[2].lessons.unshift(...advancedModules);
export { teachingTracks as learningTracks };
