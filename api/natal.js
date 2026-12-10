import { Temporal } from '@js-temporal/polyfill';
import { json, readJson } from '../lib/json-request.js';
import { BirthInputError, calculateNatalChart } from '../lib/natal-chart.js';
import { natalSynopsis } from '../lib/natal-reading.js';

function hasExtraHourOfNight(date, { birthTimeKnown, timeZone }) {
  if (!birthTimeKnown) return false;

  const day = Temporal.PlainDate.from(date);
  const end = day.add({ days: 1 }).toZonedDateTime(timeZone);
  const transition = end.getTimeZoneTransition('previous');
  if (!transition?.toPlainDate().equals(day)) return false;

  const previousOffset = transition.subtract({ nanoseconds: 1 }).offsetNanoseconds;
  return previousOffset - transition.offsetNanoseconds === 3_600_000_000_000;
}

export default async function handler(req, res) {
  const input = await readJson(req, res);
  if (input === undefined) return;
  try {
    const chart = calculateNatalChart(input);
    const result = await natalSynopsis(chart);
    if (result.status === 'ready') delete result.reading.qualityReview;
    return json(res, 200, {
      chart, result,
      ...(hasExtraHourOfNight(input.date, chart) ? { extraHourOfNight: true } : {}),
    });
  } catch (error) {
    if (error instanceof BirthInputError) return json(res, 400, { message: error.message });
    return json(res, 500, { message: 'The natal chart could not be calculated. Please try again.' });
  }
}
