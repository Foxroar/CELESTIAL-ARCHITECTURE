import { selectTalentCard } from '../lib/talent-reading.js';
import { json, readJson } from '../lib/json-request.js';
import { BirthInputError, calculateNatalChart } from '../lib/natal-chart.js';
import { natalSynopsis } from '../lib/natal-reading.js';

export default async function handler(req, res) {
  const input = await readJson(req, res);
  if (input === undefined) return;
  try {
    const chart = calculateNatalChart(input);
    const result = await natalSynopsis(chart);
    if (result.status === 'ready') delete result.reading.qualityReview;
    return json(res, 200, { chart, result, talentCard: selectTalentCard(chart, result.reading) });
  } catch (error) {
    if (error instanceof BirthInputError) return json(res, 400, { message: error.message, occurrences: error.occurrences });
    return json(res, 500, { message: 'The natal chart could not be calculated. Please try again.' });
  }
}
