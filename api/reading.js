import { synthesize } from '../lib/interpretation.js';
import { critiqueIllustration, illustration, symbolism } from '../lib/illustration.js';

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    res.statusCode = 405;
    res.end(JSON.stringify({ message: 'Use GET to explore the illustration.' }));
    return;
  }
  const result = await synthesize({
    scope: 'illustrative',
    symbolism,
    generate: async () => [structuredClone(illustration)],
    critique: critiqueIllustration,
  });
  if (result.status === 'ready') delete result.reading.qualityReview;
  res.end(JSON.stringify(result));
}
