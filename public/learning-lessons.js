export const learningTracks = [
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
