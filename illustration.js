export const symbolism = [{
  id: 'mercury-saturn',
  label: 'Mercury and Saturn · traditional symbolism',
  description: 'Astrological traditions associate Mercury with thought and exchange, and Saturn with limits and discipline. This example uses their contrast as a metaphor.',
}];

export const illustration = Object.freeze({
  title: 'Giving ideas a form',
  revelation: 'The symbolic contrast between Mercury and Saturn invites a question about how curiosity and structure can support each other.',
  gift: 'Curiosity can make connections across ideas, while discipline can carry one idea far enough for others to experience it.',
  shadow: 'If starting feels more rewarding than finishing, opening another possibility can become a way of avoiding the tradeoffs an existing project needs.',
  blindSpot: 'Could a new direction sometimes feel like progress because it postpones a difficult decision? See whether that fits your experience.',
  alchemy: 'Give curiosity a boundary it can work within. A small finished experiment can tell you more than another round of planning.',
  direction: Object.freeze(['Choose one existing idea and make a version small enough to share in twenty minutes.']),
  reflection: 'When has a constraint helped you express an idea more fully? When has leaving your options open served you better?',
  uncertainty: 'This example draws on traditional symbolism and describes a possibility for reflection.',
  evidenceReferences: Object.freeze(['mercury-saturn']),
});

// The prerecorded review applies only to this exact editorial example.
export function critiqueIllustration({ themes, gates }) {
  const reasons = {
    depth: 'Links curiosity and discipline through the difference between starting and finishing.',
    candor: 'Names the possibility of postponing a difficult decision.',
    balance: 'Explores both creativity and the costs of keeping options open.',
    illumination: 'Treats a constraint as a way to test an idea.',
    direction: 'Suggests a bounded experiment with a concrete outcome.',
    autonomy: 'Frames the blind spot as a question and considers a competing explanation.',
  };
  const pass = themes.length === 1 && JSON.stringify(themes[0]) === JSON.stringify(illustration);
  return Object.fromEntries(Object.keys(gates).map((key) => [
    key, { pass, reason: pass ? reasons[key] : 'This text has no editorial review.' },
  ]));
}
