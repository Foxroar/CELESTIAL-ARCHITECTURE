import { jupiterIntervalMs, jupiterPhaseVersion, jupiterVerdict } from '../public/jupiter-phase.js';
import { phaseIntervalMs, phaseSample, phaseVersion, sampledPhase } from '../public/transit-phase.js';
import { calculateNatalChart, getLongitude, shortestSeparation } from './natal-chart.js';

import { conjunctionGeometry, jupiterConjunction, jupiterConjunctionVersion, lunarReturnVersion, saturnSunGeometry, saturnSunVersion, transitLimit, transitTargets } from '../public/transit-aspects.js';

export const transitSquareLimit = transitLimit;

export function measureTransitSquare(movingLongitude, fixedLongitude) {
  const separation = shortestSeparation(movingLongitude, fixedLongitude);
  const orb = Math.abs(separation - transitTargets.square);
  return { separation, orb, status: orb <= transitSquareLimit ? 'square' : 'outside-orb' };
}

function natalEndpoint({ body, id, longitude, sign, house }) {
  return { body, layer: 'natal', factId: id, longitude, sign, house: house ?? null };
}

function measureContacts(birth, skyInstant, bodies) {
  if (!(skyInstant instanceof Date) || !Number.isFinite(skyInstant.getTime())) {
    throw new TypeError('Supply an explicit, valid sky instant.');
  }
  const chart = calculateNatalChart(birth);
  if (!chart.birthTimeKnown) return {};

  const sun = chart.facts.find(fact => fact.id === 'placement-sun');
  const { latitude, longitude: birthplaceLongitude } = birth.coordinates ?? {};
  const source = {
    version: chart.version, ephemeris: chart.calculation.ephemeris,
    zodiac: chart.calculation.zodiac, frame: chart.calculation.frame,
    natalUtc: chart.calculation.momentUtc, timeZone: chart.timeZone,
    coordinates: birth.coordinates ? { latitude, longitude: birthplaceLongitude } : null,
    houseSystem: chart.houseSystem,
  };
  const fixed = natalEndpoint(sun);
  const contacts = {};
  for (const body of bodies) {
    const longitude = getLongitude(body, skyInstant);
    contacts[body] = {
      ...measureTransitSquare(longitude, sun.longitude), source,
      moving: { body, layer: 'transit', instantUtc: skyInstant.toISOString(), longitude },
      fixed, targetDegrees: transitTargets.square, limitDegrees: transitSquareLimit, units: 'degrees', phase: 'indeterminate',
    };
  }
  if (contacts.Moon) {
    const { moving } = contacts.Moon;
    const natalMoon = natalEndpoint(chart.facts.find(fact => fact.id === 'placement-moon'));
    const geometry = conjunctionGeometry(moving.longitude, natalMoon.longitude);
    contacts.lunarReturn = geometry ? { version: lunarReturnVersion, evidence: {
      ...geometry, fixed: natalMoon, moving, source,
    } } : null;
  }
  return contacts;
}

export function measureMarsSun(birth, skyInstant) {
  return measureContacts(birth, skyInstant, ['Mars']).Mars ?? { status: 'uncertain-birth-time' };
}

export function measurePersonalSnapshot(birth, skyInstant) {
  return measureContacts(birth, skyInstant, ['Mars', 'Moon']);
}

export function measureJupiterConjunction({ fixed, source }, instant) {
  const longitude = getLongitude('Jupiter', instant);
  const geometry = jupiterConjunction(longitude, fixed.longitude);
  if (!geometry) return null;
  return { version: jupiterConjunctionVersion, evidence: {
    ...geometry, fixed, source, moving: { body: 'Jupiter', layer: 'transit', longitude, instantUtc: instant.toISOString() },
  } };
}

export function measureTemporalPhase(endpoints, contact) {
  const { moving, fixed, source } = endpoints;
  const center = Date.parse(moving.instantUtc);
  const samples = [-1, 0, 1].map(offset => {
    const instant = new Date(center + offset * phaseIntervalMs);
    const longitude = offset === 0 ? moving.longitude : getLongitude(moving.body, instant);
    return phaseSample(instant.toISOString(), longitude, fixed.longitude, contact.targetDegrees);
  });
  return { version: phaseVersion, contactId: contact.id, source, fixed, samples,
    verdict: sampledPhase(samples.map(s => s.longitude), fixed.longitude, contact.targetDegrees) };
}

export function measureJupiterPhase({ evidence }) {
  const { moving, fixed } = evidence;
  const samples = [-1, 0, 1].map(offset => {
    const instant = new Date(Date.parse(moving.instantUtc) + offset * jupiterIntervalMs);
    const longitude = offset === 0 ? moving.longitude : getLongitude('Jupiter', instant);
    return phaseSample(instant.toISOString(), longitude, fixed.longitude, 0);
  });
  return { version: jupiterPhaseVersion, evidence, samples,
    verdict: jupiterVerdict(samples.map(sample => sample.longitude), fixed.longitude) };
}

export function measureSaturnSun({ fixed, source }, instant) {
  const longitude = getLongitude('Saturn', instant);
  const geometry = saturnSunGeometry(longitude, fixed.longitude);
  if (!geometry) return null;
  return { version: saturnSunVersion, evidence: {
    ...geometry, fixed, source, moving: { body: 'Saturn', layer: 'transit', longitude, instantUtc: instant.toISOString() },
  } };
}
