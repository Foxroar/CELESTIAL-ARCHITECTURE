import { measuredAspectNarrativeFromReading } from './aspect-narrative.js';
// Pure presentation helpers shared by the Compass, natal reading and Convergence.
export function developmentSections(theme, perspective) {
  const dimensions = {
    strength: [['What this may support', 'need']],
    shadow: [['When to pause', 'signal']],
    integration: [['Benefit of integration', 'benefit'], ['Uplifting insight', 'insight']],
    full: [['What this may support', 'need'], ['When to pause', 'signal'],
      ['Benefit of integration', 'benefit'], ['Uplifting insight', 'insight']],
  };
  return (theme.development ?? []).flatMap((context) =>
    (dimensions[perspective] ?? []).map(([title, key]) => ({ title: title + ' · ' + context.label, text: context[key] })));
}

export function compassSections(theme, perspective) {
  const sections = {
    strength: [{ title: 'Key strengths', text: theme.gift }],
    shadow: [{ title: 'Shadow aspects', text: theme.shadow }, { title: 'Blind spot', text: theme.blindSpot }],
    integration: [
      { title: 'Bringing strength and shadow together', text: theme.alchemy },
      ...developmentSections(theme, 'integration'),
    ],
  };
  // The introductory illustration has no calculated sign context.
  if (!theme.development?.length && perspective === 'integration') {
    sections.integration.push({ title: 'Benefit of integration', text: theme.gift },
      { title: 'Uplifting insight', text: theme.alchemy });
  }
  return sections[perspective] ?? [];
}

export function practiceOptions(theme) {
  return [...new Set([...theme.direction, ...(theme.development ?? []).map(({ practice }) => practice)])];
}

const compassFunctions = {
  Sun: 'a sense of purpose and personal authorship', Moon: 'emotional safety and familiar responses',
  Mercury: 'finding words and making sense of information', Venus: 'affection, appreciation and harmony',
  Mars: 'acting on desire and asserting a boundary', Jupiter: 'possibility, confidence and a larger perspective',
  Saturn: 'precision, limits and responsibility', Uranus: 'independence and a willingness to question convention',
  Neptune: 'imagination, ideals and sensitivity to an atmosphere', Pluto: 'depth, attachment and the wish to understand underlying power',
};

function connectedCompassReading(theme, reading) {
  const fact = reading.sourceReferences.find(({ id }) => id === theme.focusId);
  if (fact?.bodies?.length === 2 && fact.type && fact.bodies.every((body) => compassFunctions[body])) {
    const [left, right] = fact.bodies;
    const a = compassFunctions[left];
    const b = compassFunctions[right];
    if (fact.type === 'conjunction' && fact.bodies.includes('Mercury') && fact.bodies.includes('Venus')) {
      return [
        'You might have a knack for finding words that carry both meaning and warmth. Attention to how language lands can help you describe what matters while keeping the other person engaged. Thought and appreciation work closely together here, so expressing an idea can also become a way of making contact.',
        'That same sensitivity to the response can make it tempting to soften a point until its meaning becomes hard to hear. A graceful explanation may feel complete even when an honest difference is still waiting to be named. The possible blind spot comes from giving harmony so much weight that it quietly edits what you intended to say.',
        'A more balanced expression can keep the warmth while allowing a clear preference or disagreement to remain visible. Kindness can help the truth be heard, and clarity can make affection more trustworthy. This combination offers room to develop a voice that feels both considerate and recognizably your own.',
      ];
    }
    if (fact.type === 'conjunction' && fact.bodies.includes('Mercury') && fact.bodies.includes('Saturn')) return [
      'You might bring care and a sense of responsibility to what you say. The wish to make an idea accurate can give your words weight, and patient attention can help you turn a complicated thought into something another person can follow. Precision becomes a way of respecting both the subject and the listener.',
      'The hard part can arise from that same care. If every sentence has to be fully defensible before it is spoken, preparation can become a reason to hold back. A useful qualification may turn into so many reservations that the idea itself gets lost. The possible blind spot is treating an unfinished thought as something you have no right to contribute.',
      'Balance can mean allowing a considered statement to remain provisional. You can distinguish what you know from what you are still working out and give both a voice. The care that once narrowed expression can then support a reliable, thoughtful way of participating.',
    ];
    if (fact.type === 'conjunction' && fact.bodies.includes('Mercury') && fact.bodies.includes('Neptune')) return [
      'You might find language for impressions that are difficult to state literally. Images, associations and sensitivity to tone can help you communicate the feeling of an experience as well as its details. Imagination can make an explanation vivid and give another person a new way to understand it.',
      'The difficulty can come from how readily those associations join together. An impression may feel so coherent that it becomes hard to distinguish what was observed from what was imagined. A beautifully expressed account can leave an important detail uncertain. The possible blind spot is mistaking the resonance of a story for confirmation of its particulars.',
      'A more grounded balance can give imagination a clear frame. Naming an impression as an impression and checking the details can protect the meaning you want to communicate. Clarity can make the evocative quality of your voice easier for another person to trust and engage with.',
    ];
    const movement = {
      conjunction: [`may become closely joined in one response`, `one concern can become so fused with the other that its separate needs disappear`, `letting each concern be recognizable within the same response`],
      sextile: [`can open a useful opportunity for each other when deliberately brought together`, `the opportunity can stay unused if you expect cooperation to happen by itself`, `recognizing where one capacity can make room for the other without assuming that ease supplies the effort`],
      square: [`can ask different things of you at the same moment`, `pressure to resolve the difference can let one concern silence the other`, `allowing the tension to reveal what each concern needs before choosing a response`],
      trine: [`may cooperate with a familiar ease`, `a fluent response can become automatic even when the situation asks for something less familiar`, `giving the familiar capacity a deliberate purpose while remaining open to another approach`],
      opposition: [`may feel like distinct poles of one decision`, `relief can come from choosing one pole while leaving the other to return later`, `holding both concerns in view long enough to recognize what a sustainable choice asks of each`],
    }[fact.type];
    if (movement) return [
      `The relationship between ${a} and ${b} ${movement[0]}. Your capacity for ${a} can bring something valuable to ${b}, and the exchange can make both more conscious. The particular resource is learning to recognize how these two needs meet within one experience.`,
      `The difficulty grows from that same relationship: ${movement[1]}. For example, a wish for ${a} may take priority before the need for ${b} has been fully recognized. What feels like a solution can leave an important part of the response unexpressed. This is a possibility to consider against your experience.`,
      `A healthier balance can develop through ${movement[2]}. There is room for both ${a} and ${b}, even when they require different timing or emphasis. Their relationship can become a source of discernment as you learn which contribution the present situation needs.`,
    ];
  }
  if (reading.scope === 'illustrative' || theme.evidenceReferences.includes('mercury-saturn')) return [
    'Curiosity can open connections between ideas, while discipline can give one of those ideas a form another person can experience. Together they suggest a creative resource: imagination that has enough structure to become communicable.',
    'The difficulty can come from the same abundance of possibilities. Beginning another idea may feel like progress while postponing the tradeoffs that would give the current one a shape. The blind spot is mistaking continued exploration for movement toward an expression you can actually share.',
    'A useful balance lets a boundary give curiosity something to work within. A modest finished form can preserve imagination while making its possibilities easier to evaluate. This is an illustration of Mercury and Saturn symbolism, offered for reflection.',
  ];
  const context = theme.development?.[0];
  return [
    `${theme.gift}${context ? ' In ' + context.label + ', ' + context.need.charAt(0).toLowerCase() + context.need.slice(1) : ''}`,
    `${theme.shadow} ${theme.blindSpot}`,
    `${theme.alchemy}${context ? ' ' + context.benefit + ' ' + context.insight : ''}`,
  ];
}


// Applications are editorial possibilities tied to the selected theme's cited planets.
const compassApplications = {
  Sun: ['giving a project a clear purpose', 'choose work that expresses a priority you actually care about'],
  Moon: ['recognizing what makes support feel sustaining', 'give emotional needs a place in decisions about your pace and commitments'],
  Mercury: ['explaining a difficult idea or asking a precise question', 'put your attention into making something important clearer'],
  Venus: ['recognizing value and helping people feel heard', 'give care, taste or appreciation a concrete form without hiding your own preference'],
  Mars: ['beginning a difficult task or stating a necessary boundary', 'direct effort toward a chosen goal and notice the effect of your approach'],
  Jupiter: ['connecting an immediate problem with a wider possibility', 'explore an opportunity while checking what would make it workable'],
  Saturn: ['making a commitment dependable', 'build a structure that supports a worthwhile aim at a sustainable pace'],
  Uranus: ['seeing an alternative in a familiar arrangement', 'test a change that creates useful freedom while preserving what still supports you'],
  Neptune: ['giving an impression an imaginative form', 'make room for creative or compassionate work with clear practical boundaries'],
  Pluto: ['examining an attachment or questioning an assumption about power', 'invest attention in what can be understood and changed without requiring total control'],
};

export function compassNarrative(theme, reading) {
  const aspect=measuredAspectNarrativeFromReading(theme,reading);
  if(aspect)return [aspect.paragraphs[0]+' '+aspect.paragraphs[1],aspect.shadow,aspect.context+' '+aspect.integration];
  const paragraphs = connectedCompassReading(theme, reading);
  const selected = reading.sourceReferences.find(({ id }) => id === theme.focusId);
  const bodies = selected?.bodies ?? (selected?.body ? [selected.body] : []);
  const cited = reading.sourceReferences.filter((source) => theme.evidenceReferences?.includes(source.id) && source.body);
  const supported = [...new Set(bodies.length ? bodies : cited.map(({ body }) => body))]
    .filter((body) => compassApplications[body]).slice(0, 2);
  if (!supported.length) return paragraphs;
  const applications = supported.map((body) => compassApplications[body]);
  paragraphs[0] += ` If this comes naturally, its value may be easy to overlook. It can be useful when ${applications.map(([setting]) => setting).join(' or ')}.`;
  paragraphs[2] += ` One place to direct your energy is to ${applications[0][1]}${applications[1] ? ', while allowing room to ' + applications[1][1] : ''}. Your experience can show whether this expression brings more clarity, satisfaction or room to act.`;
  return paragraphs;
}
