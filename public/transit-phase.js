import { majorContact } from './transit-aspects.js';

export const phaseVersion = 'sampled-transit-phase/1';
export const phaseIntervalMs = 10 * 60 * 1000;
const tolerance = 0.0001; // degrees, before rounding

export function phaseSample(instantUtc, longitude, fixedLongitude, target) {
  const gap = Math.abs(longitude - fixedLongitude);
  const separation = Math.min(gap, 360 - gap);
  return { instantUtc, longitude, separation, orb: Math.abs(separation - target) };
}

// Signed shortest rotation. Across zero, 359.99 -> 0.01 is prograde.
function signedArc(difference) {
  return ((difference + 540) % 360) - 180;
}

export function sampledPhase(longitudes, fixed, target) {
  if (!Array.isArray(longitudes) || longitudes.length !== 3 || ![...longitudes, fixed].every(x => Number.isFinite(x) && x >= 0 && x < 360) ||
      ![0,60,90,120,180].includes(target)) return 'indeterminate';
  // Follow the SAME oriented exact point on both sides of the central instant.
  const branch = signedArc(longitudes[1] - fixed) >= 0 ? target : -target;
  const residuals = longitudes.map(x => signedArc(x - fixed - branch));
  if (residuals.some(r => Math.abs(r) <= tolerance || Math.sign(r) !== Math.sign(residuals[1]))) return 'indeterminate';
  const before = signedArc(longitudes[1] - longitudes[0]);
  const after = signedArc(longitudes[2] - longitudes[1]);
  // Neither supported body moves a degree in ten minutes. Tiny steps cannot
  // distinguish a station; opposite signs indicate a sampled reversal.
  if ([before, after].some(step => Math.abs(step) <= tolerance || Math.abs(step) >= 1) ||
      Math.sign(before) !== Math.sign(after)) return 'indeterminate';
  const [left, center, right] = residuals.map(Math.abs);
  if (left - center > tolerance && center - right > tolerance) return 'applying';
  if (center - left > tolerance && right - center > tolerance) return 'separating';
  return 'indeterminate';
}

// Call only after the selected evidence has passed active profile/instant and
// major-contact verification. Invalid sidecars never replace that measurement.
export function verifiedTemporalPhase(record, evidence) {
  if (!record || record.version !== phaseVersion || !evidence?.moving) return null;
  const { fixed, moving, source } = evidence;
  const contact = majorContact(moving.body, evidence.separation);
  if (!contact || contact.aspect !== evidence.status || record.contactId !== contact.id ||
      JSON.stringify(record.source) !== JSON.stringify(source) ||
      JSON.stringify(record.fixed) !== JSON.stringify(fixed)) return null;
  const samples = record.samples;
  if (!Array.isArray(samples) || samples.length !== 3 || samples[1]?.longitude !== moving.longitude ||
      samples[1].instantUtc !== moving.instantUtc) return null;
  const center = Date.parse(moving.instantUtc);
  for (const [i, sample] of samples.entries()) {
    const expectedTime = new Date(center + (i - 1) * phaseIntervalMs);
    if (!Number.isFinite(sample?.longitude) || sample.longitude < 0 || sample.longitude >= 360 ||
        !Number.isFinite(expectedTime.getTime()) || sample.instantUtc !== expectedTime.toISOString()) return null;
    const expected = phaseSample(sample.instantUtc, sample.longitude, fixed.longitude, contact.targetDegrees);
    if (sample.orb !== expected.orb || sample.separation !== expected.separation) return null;
  }
  const verdict = sampledPhase(samples.map(s => s.longitude), fixed.longitude, contact.targetDegrees);
  return verdict === record.verdict ? record : null;
}
