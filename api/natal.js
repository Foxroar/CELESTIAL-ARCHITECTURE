import { json, readJson } from '../lib/json-request.js';
import { BirthInputError, calculateNatalChart, reviewNatalBirth } from '../lib/natal-chart.js';
import { natalSynopsis } from '../lib/natal-reading.js';

export default async function handler(req, res) {
  const input = await readJson(req, res);
  if (input === undefined) return;
  try {
    if (input?.review === true) return json(res, 200, { review: reviewNatalBirth(input) });
    const chart = calculateNatalChart(input);
    const result = await natalSynopsis(chart);
    if (result.status === 'ready') delete result.reading.qualityReview;
    return json(res, 200, { chart, result });
  } catch (error) {
    if (error instanceof BirthInputError) return json(res, 400, { message: error.message, code: error.code, occurrences: error.occurrences });
    return json(res, 500, { message: 'The natal chart could not be calculated. Please try again.' });
  }
}
