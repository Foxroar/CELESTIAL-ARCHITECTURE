// Pure presentation helpers shared by the Compass, natal reading and Convergence.
export function developmentSections(theme, perspective) {
  const dimensions = {
    strength: [['What this may support', 'need']],
    shadow: [['When to pause', 'signal']],
    integration: [['Try a different response', 'practice'], ['Review the experience', 'review']],
    full: [['What this may support', 'need'], ['When to pause', 'signal'],
      ['Try a different response', 'practice'], ['Review the experience', 'review']],
  };
  return (theme.development ?? []).flatMap((context) =>
    (dimensions[perspective] ?? []).map(([title, key]) => ({ title: title + ' · ' + context.label, text: context[key] })));
}

export function practiceOptions(theme) {
  return [...new Set([...theme.direction, ...(theme.development ?? []).map(({ practice }) => practice)])];
}
