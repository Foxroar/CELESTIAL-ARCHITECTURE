import { gates, interpretationInstructions } from './constitution.js';

const dimensions = ['title', 'revelation', 'gift', 'shadow', 'blindSpot', 'alchemy', 'reflection', 'uncertainty'];
const limited = Object.freeze({
  status: 'limited',
  message: 'This reading did not meet the interpretation standards. You can still explore an independent practice in The Garden.',
});

const hasText = (value) => typeof value === 'string' && value.trim().length > 0;

export function validateThemes(themes, sources, scope) {
  if (!Array.isArray(themes) || !themes.length) return false;
  const byId = new Map(sources.map((source) => [source.id, source]));
  return themes.every((theme) => {
    if (!theme || !dimensions.every((key) => hasText(theme[key]))) return false;
    if (!Array.isArray(theme.direction) || !theme.direction.length || !theme.direction.every(hasText)) return false;
    if (!Array.isArray(theme.evidenceReferences) || !theme.evidenceReferences.length) return false;
    const references = theme.evidenceReferences.map((id) => byId.get(id));
    if (!references.every(Boolean) || !references.some(({ kind }) => kind === 'symbolism')) return false;
    if (theme.development !== undefined && (!Array.isArray(theme.development) || theme.development.length > 2 ||
      !theme.development.every((context) => context && ['label', 'need', 'signal', 'practice', 'review', 'benefit', 'insight'].every((key) => hasText(context[key])) &&
        theme.evidenceReferences.includes(context.factId) && byId.get(context.factId)?.kind === 'calculated' &&
        theme.evidenceReferences.includes(context.sourceId) && byId.get(context.sourceId)?.kind === 'symbolism'))) return false;
    return scope === 'illustrative' || references.some(({ kind }) => kind === 'calculated');
  });
}

export async function synthesize({ chart, symbolism, scope, generate, critique }) {
  if (!['individual', 'pair', 'group', 'illustrative'].includes(scope)) throw new TypeError('Unknown scope.');
  if (scope !== 'illustrative' && (!chart || !hasText(chart.version))) return { ...limited };
  const uncertainty = scope === 'illustrative'
    ? 'This illustration uses traditional symbolism without personal chart data.'
    : chart.birthTimeKnown === true
      ? 'Interpretations remain symbolic and open to disagreement.'
      : 'Birth time is unavailable. Houses, angles and other time-sensitive facts were excluded.';
  const facts = (chart?.facts ?? []).filter(({ kind, requiresBirthTime }) =>
    chart.birthTimeKnown === true || (!requiresBirthTime && !['house', 'angle'].includes(kind)));
  const sources = [
    ...facts.map((fact) => ({ ...fact, kind: 'calculated' })),
    ...symbolism.map((rule) => ({ ...rule, kind: 'symbolism' })),
  ];
  if (new Set(sources.map(({ id }) => id)).size !== sources.length) return { ...limited };

  let feedback = 'Each theme needs all seven dimensions and references from the supplied source catalog.';
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const input = { instructions: interpretationInstructions, scope, uncertainty, sources };
      const themes = await generate({ ...structuredClone(input), feedback });
      if (!validateThemes(themes, sources, scope)) continue;
      const review = await critique({ ...structuredClone(input), themes: structuredClone(themes), gates });
      const failed = Object.keys(gates).filter((key) =>
        review?.[key]?.pass !== true || !hasText(review[key].reason));
      if (!failed.length) {
        return {
          status: 'ready',
          reading: {
            id: crypto.randomUUID(), scope, chartVersion: chart?.version ?? null,
            methodologyVersion: '0.6', sourceReferences: sources, uncertainty, themes,
            qualityReview: Object.fromEntries(Object.keys(gates).map((key) => [key, review[key]])),
            createdAt: new Date().toISOString(),
          },
        };
      }
      feedback = failed.map((key) => key + ': ' + (review?.[key]?.reason || gates[key])).join('\n');
    } catch {
      feedback = 'Return valid structured content and address each quality gate.';
    }
  }
  return { ...limited };
}
