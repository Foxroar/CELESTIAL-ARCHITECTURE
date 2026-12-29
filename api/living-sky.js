import { aspectEvidence, majorContact, majorContactsVersion } from '../public/transit-aspects.js';
import { json, readJson } from '../lib/json-request.js';
import { BirthInputError } from '../lib/natal-chart.js';
import { citeLunarReturnReflection, citeJupiterReflection, citePairedReflection, citePersonalContact, citeSaturnReflection, personalSquaresVersion } from '../public/living-sky-reflection.js';
import { measureJupiterConjunction, measureJupiterPhase, measurePersonalSnapshot, measureSaturnSun, measureTemporalPhase } from '../lib/living-sky.js';

export default async function handler(req, res) {
  const input = await readJson(req, res);
  if (input === undefined) return;
  const { birth, instantUtc } = input ?? {};
  const instant = typeof instantUtc === 'string' ? new Date(instantUtc) : null;
  if (!birth || !/^\d{4}-/.test(instantUtc ?? '') || !instant || !Number.isFinite(instant.getTime()) || instant.toISOString() !== instantUtc) {
    return json(res, 400, { message: 'Send confirmed birth details and a valid UTC snapshot instant.' });
  }
  try {
    const { Mars, Moon, lunarReturn } = measurePersonalSnapshot(birth, instant);
    if (!Mars) return json(res, 200, { evidence: { status: 'uncertain-birth-time' } });
    const majorContacts = { version: majorContactsVersion };
    const aspectReflections = {};
    const temporalPhases = {};
    for (const endpoints of [Mars, Moon]) {
      const body = endpoints.moving.body;
      const contact = majorContact(body, endpoints.separation);
      majorContacts[body] = contact;
      if (contact) temporalPhases[body] = measureTemporalPhase(endpoints, contact);
      if (contact && contact.aspect !== 'square') {
        const { reflection } = citePersonalContact(aspectEvidence(endpoints, contact));
        if (reflection) aspectReflections[body] = reflection;
      }
    }
    const marsSquareSun = citePersonalContact(Mars);
    const moonSquareSun = citePersonalContact(Moon);
    const pairedReflection = citePairedReflection({
      Mars: marsSquareSun.reflection ?? aspectReflections.Mars,
      Moon: moonSquareSun.reflection ?? aspectReflections.Moon,
    });
    const lunarReturnReflection = citeLunarReturnReflection(lunarReturn?.evidence);
    const jupiterSun = measureJupiterConjunction(Mars, instant);
    const jupiterReflection = citeJupiterReflection(jupiterSun?.evidence);
    const saturnSun = measureSaturnSun(Mars, instant);
    const saturnReflection = citeSaturnReflection(saturnSun?.evidence);
    // Keep the original Mars evidence and citation at the top level for existing clients.
    return json(res, 200, {
      version: personalSquaresVersion, ...marsSquareSun, moonSquareSun,
      majorContacts, aspectReflections, temporalPhases, jupiterSun, saturnSun, lunarReturn,
      ...(lunarReturnReflection && { lunarReturnReflection }),
      ...(saturnReflection && { saturnReflection }),
      ...(jupiterSun && { jupiterPhase: measureJupiterPhase(jupiterSun) }),
      ...(pairedReflection && { pairedReflection }), ...(jupiterReflection && { jupiterReflection }),
    });
  } catch (error) {
    if (error instanceof BirthInputError) return json(res, 400, { message: error.message, code: error.code });
    return json(res, 500, { message: 'The sky snapshot could not be calculated. Please try again.' });
  }
}
