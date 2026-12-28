import { json, readJson } from '../lib/json-request.js';
import { BirthInputError } from '../lib/natal-chart.js';
import { reviewedContext, reflectionVersion } from '../public/living-sky-reflection.js';
import { measureMarsSun } from '../lib/living-sky.js';

export default async function handler(req, res) {
  const input = await readJson(req, res);
  if (input === undefined) return;
  const { birth, instantUtc } = input ?? {};
  const instant = typeof instantUtc === 'string' ? new Date(instantUtc) : null;
  if (!birth || !/^\d{4}-/.test(instantUtc ?? '') || !instant || !Number.isFinite(instant.getTime()) || instant.toISOString() !== instantUtc) {
    return json(res, 400, { message: 'Send confirmed birth details and a valid UTC snapshot instant.' });
  }
  try {
    const evidence = measureMarsSun(birth, instant);
    const context = reviewedContext(evidence);
    // Issue citations only here, from the server's measurement of this request.
    const reflection = context && { version: reflectionVersion, context, evidence };
    return json(res, 200, reflection ? { evidence, reflection } : { evidence });
  } catch (error) {
    if (error instanceof BirthInputError) return json(res, 400, { message: error.message, code: error.code });
    return json(res, 500, { message: 'The sky snapshot could not be calculated. Please try again.' });
  }
}
