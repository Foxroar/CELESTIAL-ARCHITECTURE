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
