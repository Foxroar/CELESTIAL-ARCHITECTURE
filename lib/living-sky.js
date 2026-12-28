import { calculateNatalChart, getLongitude, shortestSeparation } from './natal-chart.js';

// An inclusive one-degree window is the editorial selection rule for this proof.
export const transitSquareLimit = 1;

export function measureTransitSquare(movingLongitude, fixedLongitude) {
  const separation = shortestSeparation(movingLongitude, fixedLongitude);
  const orb = Math.abs(separation - 90);
  return { separation, orb, status: orb <= transitSquareLimit ? 'square' : 'outside-orb' };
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
  const fixed = { body: sun.body, layer: 'natal', factId: sun.id, longitude: sun.longitude, sign: sun.sign, house: sun.house ?? null };
  const contacts = {};
  for (const body of bodies) {
    const longitude = getLongitude(body, skyInstant);
    contacts[body] = {
      ...measureTransitSquare(longitude, sun.longitude), source,
      moving: { body, layer: 'transit', instantUtc: skyInstant.toISOString(), longitude },
      fixed, targetDegrees: 90, limitDegrees: transitSquareLimit, units: 'degrees', phase: 'indeterminate',
    };
  }
  return contacts;
}

export function measureMarsSun(birth, skyInstant) {
  return measureContacts(birth, skyInstant, ['Mars']).Mars ?? { status: 'uncertain-birth-time' };
}

export function measurePersonalSquares(birth, skyInstant) {
  return measureContacts(birth, skyInstant, ['Mars', 'Moon']);
}
