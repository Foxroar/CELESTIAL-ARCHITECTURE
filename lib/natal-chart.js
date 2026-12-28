import { findChartPatterns } from './chart-patterns.js';
import { createRequire } from 'node:module';
import { Temporal } from '@js-temporal/polyfill';

// Use the dependency's explicit CommonJS entry so Vercel does not infer named exports.
const require = createRequire(import.meta.url);
const { Body, Ecliptic, EclipticGeoMoon, GeoVector, MakeTime, SiderealTime, e_tilt } = require('astronomy-engine');

const bodies = [Body.Sun, Body.Moon, Body.Mercury, Body.Venus, Body.Mars, Body.Jupiter,
  Body.Saturn, Body.Uranus, Body.Neptune, Body.Pluto];
export const signs = Object.freeze(['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
  'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces']);
const aspects = [
  ['conjunction', 0, 7], ['sextile', 60, 4], ['square', 90, 6],
  ['trine', 120, 6], ['opposition', 180, 7],
];
export const chartVersion = 'astronomy-engine-2.1.19-tropical-whole-sign-v4';

// Both inputs are normalized ecliptic longitudes in degrees.
export function shortestSeparation(left, right) {
  const gap = Math.abs(left - right);
  return Math.min(gap, 360 - gap);
}

export function findMajorAspect(left, right) {
  const separation = shortestSeparation(left, right);
  const match = aspects.find(([, angle, limit]) => Math.abs(separation - angle) <= limit);
  if (!match) return null;
  const [type, angle] = match;
  return { type, separation, orb: Math.abs(separation - angle) };
}

export class BirthInputError extends Error {
  constructor(message, { code, occurrences } = {}) {
    super(message);
    this.code = code;
    this.occurrences = occurrences;
  }
}

function afterFallBack(instant, day) {
  let transition = instant.getTimeZoneTransition('previous');
  while (transition?.toPlainDate().equals(day)) {
    const previousOffset = transition.subtract({ nanoseconds: 1 }).offsetNanoseconds;
    if (transition.offsetNanoseconds < previousOffset) return true;
    transition = transition.getTimeZoneTransition('previous');
  }
  return false;
}

function resolveBirth(input) {
  const { date, time, timeZone, occurrence } = input ?? {};
  const precision = input?.timePrecision ?? (time === null ? 'unknown' : 'exact');
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      typeof timeZone !== 'string' || !/^(?:UTC|[A-Za-z0-9_+.-]+(?:\/[A-Za-z0-9_+.-]+)+)$/.test(timeZone) ||
      timeZone.length > 80 || !['exact', 'approximate', 'unknown'].includes(precision) ||
      (precision === 'unknown' ? time !== null : typeof time !== 'string' || !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time)) ||
      (occurrence !== undefined && !['earlier', 'later'].includes(occurrence))) {
    throw new BirthInputError('Enter a valid birth date and time zone, and enter a birth time or mark it unknown.');
  }
  let day;
  let zone;
  try {
    day = Temporal.PlainDate.from(date);
    zone = new Intl.DateTimeFormat('en', { timeZone }).resolvedOptions().timeZone;
  } catch {
    throw new BirthInputError('Check the birth date, clock time, and IANA time zone.');
  }
  if (day.year < 1900 || Temporal.PlainDate.compare(day, Temporal.Now.plainDateISO(zone)) > 0) {
    throw new BirthInputError('Enter a birth date from 1900 through today in the selected time zone.');
  }
  const start = day.toZonedDateTime(zone);
  if (!start.toPlainDate().equals(day)) {
    throw new BirthInputError('That calendar date was skipped in the selected time zone. Check the date and birthplace.');
  }
  if (time !== null) {
    const local = day.toPlainDateTime(Temporal.PlainTime.from(time));
    const earlier = local.toZonedDateTime(zone, { disambiguation: 'earlier' });
    const later = local.toZonedDateTime(zone, { disambiguation: 'later' });
    if (!earlier.toPlainDateTime().equals(local) || !later.toPlainDateTime().equals(local)) {
      throw new BirthInputError('That time was skipped when the clocks moved forward. Correct the local birth time or mark it unknown.',
        { code: 'skipped-time' });
    }
    if (precision === 'exact') {
      const repeated = !earlier.equals(later);
      if (repeated && occurrence === undefined) {
        throw new BirthInputError('This local time occurred twice. Choose the first or second occurrence, or mark the time unknown.',
          { code: 'repeated-time', occurrences: [
            { value: 'earlier', offset: earlier.offset },
            { value: 'later', offset: later.offset },
          ] });
      }
      if (!repeated && occurrence !== undefined) {
        throw new BirthInputError('This local time has only one occurrence. Review your birth details again.');
      }
      const instant = occurrence === 'later' ? later : earlier;
      return { precision, zone, offset: instant.offset, extraHourOfNight: afterFallBack(instant, day),
        instants: [new Date(instant.epochMilliseconds)] };
    }
  }
  if (occurrence !== undefined) throw new BirthInputError('Only a confirmed repeated time can specify an occurrence.');
  const end = day.add({ days: 1 }).toZonedDateTime(zone);
  const hours = Math.ceil((end.epochMilliseconds - start.epochMilliseconds) / 3600000);
  return { precision, zone, instants: Array.from({ length: hours + 1 }, (_, i) =>
    new Date(Math.min(start.epochMilliseconds + i * 3600000, end.epochMilliseconds))) };
}

export function reviewNatalBirth(input) {
  const { zone, offset } = resolveBirth(input);
  return { timeZone: zone, offset };
}

export function getLongitude(body, instant) {
  const lon = body === Body.Moon ? EclipticGeoMoon(instant).lon : Ecliptic(GeoVector(body, instant, true)).elon;
  return ((lon % 360) + 360) % 360;
}

const radians = Math.PI / 180;
const normalized = (angle) => ((angle % 360) + 360) % 360;

// Both endpoints describe one tropical axis. Work from the measured angle,
// never a Whole Sign cusp. Subtraction on the second half avoids a second wrap.
export function oppositeAngle(parent) {
  if (!parent?.requiresBirthTime || !['angle', 'calculated'].includes(parent.kind)) return null;
  const { id, longitude } = parent;
  if (!['ascendant', 'midheaven'].includes(id) || !Number.isFinite(longitude) || longitude < 0 || longitude >= 360 ||
      parent.sign !== signs[Math.floor(longitude / 30)] || parent.degree !== longitude % 30) return null;
  const horizon = id === 'ascendant';
  const index = (Math.floor(longitude / 30) + 6) % 12;
  const boundary = (index + 1) * 30;
  // A value one floating-point step below a cusp can round up when adding 180.
  const opposite = Math.min(longitude >= 180 ? longitude - 180 : longitude + 180,
    boundary - Number.EPSILON * boundary);
  const sign = signs[index];
  return {
    id: horizon ? 'descendant' : 'imum-coeli', kind: 'angle', derivedFrom: id,
    longitude: opposite, sign, degree: opposite % 30, requiresBirthTime: true,
    label: (horizon ? 'Descendant' : 'Imum Coeli') + ' in ' + sign,
    description: horizon
      ? 'The ecliptic meets the western horizon 180° from the Ascendant.'
      : 'The ecliptic crosses the lower local meridian 180° from the Midheaven.',
  };
}

function addWholeSignHouses(facts, instant, { latitude, longitude }) {
  const sidereal = (SiderealTime(instant) * 15 + longitude) * radians;
  const obliquity = e_tilt(MakeTime(instant)).tobl * radians;
  const lat = latitude * radians;
  const a = Math.cos(lat) * Math.cos(sidereal);
  const b = Math.cos(lat) * Math.sin(sidereal) * Math.cos(obliquity) + Math.sin(lat) * Math.sin(obliquity);
  if (Math.hypot(a, b) < 1e-10) return false;
  let rising = Math.atan2(a, -b);
  const east = -Math.sin(sidereal) * Math.cos(rising) + Math.cos(sidereal) * Math.sin(rising) * Math.cos(obliquity);
  if (Math.abs(east) < 1e-10) return false;
  if (east < 0) rising += Math.PI;
  const ascendant = normalized(rising / radians);
  const midheaven = normalized(Math.atan2(Math.sin(sidereal), Math.cos(sidereal) * Math.cos(obliquity)) / radians);
  const firstSign = Math.floor(ascendant / 30);
  for (const placement of facts.filter(({ kind }) => kind === 'placement')) {
    placement.house = (Math.floor(placement.longitude / 30) - firstSign + 12) % 12 + 1;
  }
  for (let i = 0; i < 12; i++) {
    const signIndex = (firstSign + i) % 12;
    facts.push({ id: 'house-' + (i + 1), kind: 'house', number: i + 1, sign: signs[signIndex],
      longitude: 30 * signIndex, label: 'House ' + (i + 1) + ' in ' + signs[signIndex],
      description: 'Whole Sign house, measured from the rising sign.', requiresBirthTime: true });
  }
  for (const [id, title, angle] of [['ascendant', 'Ascendant', ascendant], ['midheaven', 'Midheaven', midheaven]]) {
    const sign = signs[Math.floor(angle / 30)];
    facts.push({ id, kind: 'angle', sign, longitude: angle, degree: angle % 30, label: title + ' in ' + sign,
      description: id === 'ascendant' ? 'The ecliptic meets the eastern horizon.' : 'The ecliptic crosses the upper local meridian.',
      requiresBirthTime: true });
  }
  for (const parent of facts.filter(fact => fact.kind === 'angle')) {
    const endpoint = oppositeAngle(parent);
    if (endpoint) facts.push(endpoint);
  }
  return true;
}

// Meeus, Astronomical Algorithms, chapter 47. T is TT Julian centuries from J2000.
function meanNodeAxis(instant, facts) {
  const t = MakeTime(instant).tt / 36525;
  const northLongitude = normalized(125.0445479 - 1934.1362891 * t +
    0.0020754 * t ** 2 + t ** 3 / 467441 - t ** 4 / 60616000);
  function position(longitude) {
    const sign = signs[Math.floor(longitude / 30)];
    const house = facts.find((fact) => fact.kind === 'house' && fact.sign === sign);
    return { longitude, sign, degree: longitude % 30, house: house?.number, houseId: house?.id };
  }
  const north = position(northLongitude);
  const south = position(normalized(northLongitude + 180));
  const placements = facts.filter(({ kind }) => kind === 'placement');
  const northConjunctions = placements.flatMap(({ id, longitude }) => {
    const gap = Math.abs(northLongitude - longitude);
    const orb = Math.min(gap, 360 - gap);
    return orb <= 3 ? [{ id, orb }] : [];
  }).sort((a, b) => a.orb - b.orb);
  return {
    id: 'mean-lunar-node-axis', kind: 'node-axis', north, south, northConjunctions, requiresBirthTime: true,
    label: 'Mean lunar nodes · ' + north.sign + ' / ' + south.sign,
    description: 'The mean North Node is the smoothed ascending intersection of the Moon’s orbit and the ecliptic. The South Node lies opposite it.',
  };
}

export function calculateNatalChart(input) {
  const { precision, zone, instants, extraHourOfNight } = resolveBirth(input);
  const birthTimeKnown = precision === 'exact';
  const coordinates = input?.coordinates;
  if (coordinates !== undefined && (!Number.isFinite(coordinates?.latitude) || Math.abs(coordinates.latitude) > 90 ||
      !Number.isFinite(coordinates?.longitude) || Math.abs(coordinates.longitude) > 180)) {
    throw new BirthInputError('Birthplace coordinates are invalid. Select your birthplace again.');
  }
  const facts = [];
  for (const body of bodies) {
    const longitudes = instants.map((instant) => getLongitude(body, instant));
    const first = longitudes[0];
    const signIndex = Math.floor(first / 30);
    if (!birthTimeKnown && longitudes.some((lon) => {
      // An hourly grid plus a one-degree margin is conservative even for the Moon.
      const degree = lon % 30;
      return Math.floor(lon / 30) !== signIndex || degree <= 1 || degree >= 29;
    })) continue;
    const sign = signs[signIndex];
    const label = body + ' in ' + sign;
    facts.push({
      id: 'placement-' + body.toLowerCase(), kind: 'placement', body, sign, label,
      ...(birthTimeKnown ? { longitude: first, degree: first % 30 } : {}),
      description: birthTimeKnown
        ? 'Calculated tropical geocentric placement.'
        : 'Sign remained stable across the local birth date.',
    });
  }
  if (birthTimeKnown) {
    const placements = [...facts];
    for (const [i, left] of placements.entries()) {
      for (const right of placements.slice(i + 1)) {
        const match = findMajorAspect(left.longitude, right.longitude);
        if (!match) continue;
        const { type, orb } = match;
        facts.push({
          id: 'aspect-' + left.body.toLowerCase() + '-' + right.body.toLowerCase(),
          kind: 'aspect', type, bodies: [left.body, right.body], orb,
          label: left.body + ' ' + type + ' ' + right.body,
          description: 'Calculated separation between tropical geocentric longitudes.',
          requiresBirthTime: true,
        });
      }
    }
  }
  const hasHouses = birthTimeKnown && coordinates && Math.abs(coordinates.latitude) < 89.9 &&
    addWholeSignHouses(facts, instants[0], coordinates);
  facts.push(...findChartPatterns(facts, { birthTimeKnown }));
  if (birthTimeKnown) facts.push(meanNodeAxis(instants[0], facts));
  return {
    version: chartVersion, birthTimeKnown, timePrecision: precision, timeZone: zone,
    ...(extraHourOfNight ? { extraHourOfNight: true } : {}),
    houseSystem: hasHouses ? 'Whole Sign' : null,
    calculation: {
      zodiac: 'Tropical', frame: 'Geocentric', ephemeris: 'Astronomy Engine 2.1.19',
      momentUtc: birthTimeKnown ? instants[0].toISOString() : null,
      aspectOrbs: Object.fromEntries(aspects.map(([name, , orb]) => [name, orb])),
    },
    facts,
  };
}
