// Living Sky uses a single inclusive pilot window. Natal aspect orbs are separate.
export const transitLimit = 1;
export const transitTargets = Object.freeze({
  conjunction: 0, sextile: 60, square: 90, trine: 120, opposition: 180,
});
export const majorContactsVersion = 'moon-mars-to-natal-sun/1';

// Separation is the measured shorter arc between the moving body and fixed Sun.
// Windows do not overlap. A null entry means none qualified for this body.
export function majorContact(body, separation) {
  if (!['Mars', 'Moon'].includes(body) || !Number.isFinite(separation) || separation < 0 || separation > 180) return null;
  for (const [aspect, targetDegrees] of Object.entries(transitTargets)) {
    const orb = Math.abs(separation - targetDegrees);
    if (orb <= transitLimit) {
      return {
        id: 'transit-' + body.toLowerCase() + '-' + aspect + '-natal-sun',
        aspect, targetDegrees, separation, orb, limitDegrees: transitLimit, units: 'degrees',
      };
    }
  }
  return null;
}

// Retain the complete endpoint/source record when attaching a non-square measurement.
export function aspectEvidence(endpoints, contact) {
  return { ...endpoints, ...contact, status: contact.aspect };
}

// Both inputs are normalized ecliptic longitudes in degrees.
export function shortestSeparation(left, right) {
  const gap = Math.abs(left - right);
  return Math.min(gap, 360 - gap);
}

export const jupiterConjunctionVersion = 'jupiter-sun-conjunction/1';
export const lunarReturnVersion = 'moon-conjunction-natal-moon/1';

export function conjunctionGeometry(movingLongitude, fixedLongitude) {
  if (![movingLongitude, fixedLongitude].every(value => Number.isFinite(value) && value >= 0 && value < 360)) return null;
  const separation = shortestSeparation(movingLongitude, fixedLongitude);
  if (separation > transitLimit) return null;
  return { status: 'conjunction', targetDegrees: transitTargets.conjunction,
    limitDegrees: transitLimit, units: 'degrees', separation, orb: separation };
}
export { conjunctionGeometry as jupiterConjunction };

export const saturnSunVersion = 'saturn-sun-contact/1';

export function saturnSunGeometry(movingLongitude, fixedLongitude) {
  if (![movingLongitude, fixedLongitude].every(value => Number.isFinite(value) && value >= 0 && value < 360)) return null;
  const separation = shortestSeparation(movingLongitude, fixedLongitude);
  for (const status of ['conjunction', 'opposition']) {
    const targetDegrees = transitTargets[status];
    const orb = Math.abs(separation - targetDegrees);
    if (orb <= transitLimit) return { status, targetDegrees, limitDegrees: transitLimit, units: 'degrees', separation, orb };
  }
  return null;
}
