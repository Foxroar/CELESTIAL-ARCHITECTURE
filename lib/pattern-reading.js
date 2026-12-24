export const roles = {
  Sun: 'the direction you choose', Moon: 'what helps you feel secure', Mercury: 'how you make sense of things',
  Venus: 'what you value and how you connect', Mars: 'how you act or assert a boundary',
  Jupiter: 'where you seek growth', Saturn: 'the limits and commitments you take seriously',
  Uranus: 'where you seek change or independence', Neptune: 'what you imagine or idealize',
  Pluto: 'how you approach power and renewal',
};
export const signs = {
  Aries: 'acting first and learning through initiative', Taurus: 'building slowly around what feels durable',
  Gemini: 'learning through conversation and comparison', Cancer: 'protecting continuity and belonging',
  Leo: 'giving visible form to what matters', Virgo: 'improving something through careful adjustment',
  Libra: 'weighing perspectives and negotiating balance', Scorpio: 'probing what sits beneath the surface',
  Sagittarius: 'seeking perspective through exploration', Capricorn: 'structuring effort around a long-term aim',
  Aquarius: 'questioning conventions and envisioning alternatives', Pisces: 'responding to the atmosphere and imagining possibilities',
};

function interpretFigure(pattern, sources) {
  const edges = pattern.aspectIds.map((id) => sources.get(id));
  if (edges.some((edge) => !edge)) return;
  const [first, second, third] = pattern.bodies.map((body) => roles[body]);
  const focus = sources.get(pattern.apexId);
  if (pattern.type === 't-square') {
    const opposition = edges.find(({ type }) => type === 'opposition');
    if (!opposition || !focus) return;
    const [left, right] = opposition.bodies.map((body) => roles[body]);
    const apex = roles[focus.body];
    return {
      revelation: `${opposition.label} sets up a symbolic push and pull between ${left} and ${right}. Both square ${focus.body}, making ${apex} a third place where the tension may show up. Notice where solving one side seems to strengthen the other.`,
      gift: `The tension can help you notice tradeoffs that a simpler answer would miss. Giving both sides a hearing may turn ${apex} into a deliberate response.`,
      shadow: `When one side feels hard to tolerate, pressure may get redirected into ${apex}. That outlet can feel decisive even when the original conflict stays unresolved.`,
      blindSpot: 'The place where tension becomes visible may be different from the place where it began.',
      alchemy: 'Name the legitimate need on each side before deciding what to do at the third point. Let the outlet serve the decision instead of making it.',
      direction: ['Choose one recurring dilemma. Write one sentence for each competing need, then try a response small enough to revise.'],
      reflection: 'When you feel pulled between two needs, where do you tend to put the pressure? What changes if you address the original tradeoff directly?',
    };
  }
  if (pattern.type === 'grand-cross') {
    const oppositions = edges.filter(({ type }) => type === 'opposition');
    if (oppositions.length !== 2 || edges.length !== 6) return;
    const axes = oppositions.map(edge => edge.bodies.map(body => roles[body]).join(' and '));
    return {
      revelation: `Four placements form two oppositions and four squares. One axis links ${axes[0]}; the other links ${axes[1]}. The four cross-connections add tension between these distinct concerns, creating one complete configuration rather than four independent T-squares.`,
      gift: 'When several legitimate needs emerge together, this pattern can invite a capacity to notice their tradeoffs and find a workable response without erasing any one concern.',
      shadow: 'Trying to solve every demand at once can make the decision feel more urgent than it needs to be. Resolving one axis may reveal pressure on the other.',
      blindSpot: 'A solution that serves one pair of concerns may leave the other pair unheard.',
      alchemy: 'Give each axis its own description, then choose a small response that acknowledges both rather than expecting one action to settle every tension.',
      direction: ['Draw two intersecting lines. Name one need at each end, and test a small decision that gives both axes some room.'],
      reflection: 'When two sets of needs intersect, what changes if you hear each one before trying to reconcile them?',
    };
  }
  if (pattern.type === 'grand-trine') {
    return {
      revelation: `Each of the three placements forms a trine to the other two. The traditional reading is a circuit of ease linking ${first}, ${second}, and ${third}.`,
      gift: 'Moving among these three capacities may feel like using a familiar tool. One can become a practical route back to the others.',
      shadow: 'The easiest route can become the default, even in situations where it keeps you from practicing a skill that feels less natural.',
      blindSpot: 'A capacity that feels automatic may go unrecognized. It may also help explain why a less familiar approach rarely gets a fair trial.',
      alchemy: 'Use the familiar sequence as a starting point, then add one deliberate step that asks something different of you.',
      direction: ['Pick something you do easily. Use it to start a task you avoid, then deliberately switch to a less familiar method for one step.'],
      reflection: 'When does ease free you to take a risk, and when does it keep you in the same loop?',
    };
  }
  if (!focus) return;
  const central = roles[focus.body];
  const connections = edges.map((edge) => {
    const other = edge.bodies.find((body) => body !== focus.body);
    return edge.type + ' to ' + other + ' (' + roles[other] + ')';
  });
  return {
    revelation: `${focus.body} participates in ${edges.length} close aspects: ${connections.join('; ')}. The shared point is ${central}. Each line describes a different relationship, so avoid reducing them to one verdict.`,
    gift: `Working deliberately with ${central} may give you one practical point of entry into several concerns at once.`,
    shadow: `Because several concerns pass through the same point, you might ask ${central} to solve problems that need separate responses.`,
    blindSpot: 'Two situations can feel similar because they activate the same part of the pattern, even when they call for different kinds of attention.',
    alchemy: 'Separate what each relationship asks for. Test one response and notice which part it actually helps.',
    direction: ['Pick two situations that have been feeling tangled. Write one next step for each, and try them separately.'],
    reflection: 'Which relationship becomes clearer when you stop treating the shared concern as the whole story?',
  };
}

export function createPatternThemes(sources) {
  const byId = new Map(sources.map((fact) => [fact.id, fact]));
  return sources.filter(({ id, kind }) => kind === 'calculated' && id.startsWith('pattern-')).flatMap((pattern) => {
    if (!pattern.evidenceIds.every((id) => byId.get(id)?.kind === 'calculated')) return [];
    let prose;
    if (pattern.type === 'sign-cluster') {
      const style = signs[pattern.sign];
      const functions = pattern.bodies.map((body) => roles[body]);
      prose = {
        revelation: `Several different functions—${functions.join('; ')}—share the same symbolic style: ${style}.` +
          (pattern.house ? ` The same placements also share House ${pattern.house}. That locates the concentration in one area of the chart; it is the same set of placements.` : ''),
        gift: `A coherent way of working can carry across situations. A strategy that helps with ${functions[0]} may also be available when working with ${functions[1]}.`,
        shadow: `A method such as ${style} can become so familiar that it gets applied even when a situation calls for a different pace or perspective.`,
        blindSpot: 'Agreement among several impulses may feel like confirmation. Check whether they are all drawing on the same assumption.',
        alchemy: 'Keep what the shared style does well. Try one contrasting approach before concluding that the familiar one is the only option.',
        direction: ['Pick a recent situation where several impulses pointed in the same direction. Name one useful thing that approach did, then test a small alternative.'],
        reflection: 'Where does this repeated style give you coherence? Where would a different approach give you more room?',
      };
    } else if (pattern.type === 'house-cluster') {
      const functions = pattern.bodies.map(body => roles[body]);
      prose = {
        revelation: `Several symbolic functions—${functions.join('; ')}—are located in the same calculated House ${pattern.house}. That groups their areas of expression, not necessarily the way they express or their angular proximity.`,
        gift: 'Attention to one area of life may let these different capacities support one another.',
        shadow: 'Several demands in one setting can compete for attention rather than reinforce one another.',
        blindSpot: 'A common setting is not evidence that each concern needs the same response.',
        alchemy: 'Name the different functions separately, then look for a small way they might work together in that setting.',
        direction: ['Identify one recent situation in this area. Write down two distinct needs and choose a response that acknowledges each.'],
        reflection: 'Where does concentration give you focus, and where might you want to distribute your attention differently?',
      };
    } else prose = interpretFigure(pattern, byId);
    if (!prose) return [];
    return [{
      focusId: pattern.id,
      focusLabel: 'Chart pattern',
      title: pattern.label,
      ...prose,
      uncertainty: 'Use this as a symbolic hypothesis and compare it with your experience. You can set aside any interpretation that doesn’t fit.',
      evidenceReferences: [pattern.id, ...pattern.evidenceIds, 'traditional-patterns'],
    }];
  });
}
