import { calculateNatalChart, getLongitude, shortestSeparation } from './natal-chart.js';

// An inclusive one-degree window is the editorial selection rule for this proof.
export const transitSquareLimit = 1;

export function measureTransitSquare(movingLongitude, fixedLongitude) {
  const separation = shortestSeparation(movingLongitude, fixedLongitude);
  const orb = Math.abs(separation - 90);
  return { separation, orb, status: orb <= transitSquareLimit ? 'square' : 'outside-orb' };
}

export function measureMarsSun(birth, skyInstant) {
  if (!(skyInstant instanceof Date) || !Number.isFinite(skyInstant.getTime())) {
    throw new TypeError('Supply an explicit, valid sky instant.');
  }
  const chart = calculateNatalChart(birth);
  if (!chart.birthTimeKnown) return { status: 'uncertain-birth-time' };

  const sun = chart.facts.find(fact => fact.id === 'placement-sun');
  const longitude = getLongitude('Mars', skyInstant);
  const square = measureTransitSquare(longitude, sun.longitude);
  const { latitude, longitude: birthplaceLongitude } = birth.coordinates ?? {};
  return {
    ...square,
    source: {
      version: chart.version, ephemeris: chart.calculation.ephemeris,
      zodiac: chart.calculation.zodiac, frame: chart.calculation.frame,
      natalUtc: chart.calculation.momentUtc, timeZone: chart.timeZone,
      coordinates: birth.coordinates ? { latitude, longitude: birthplaceLongitude } : null,
      houseSystem: chart.houseSystem,
    },
    moving: { body: 'Mars', layer: 'transit', instantUtc: skyInstant.toISOString(), longitude },
    fixed: { body: sun.body, layer: 'natal', factId: sun.id, longitude: sun.longitude, sign: sun.sign, house: sun.house ?? null },
    targetDegrees: 90, limitDegrees: transitSquareLimit, units: 'degrees',
    phase: 'indeterminate',
  };
}
