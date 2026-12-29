import { jupiterConjunction } from './transit-aspects.js';
import { phaseSample } from './transit-phase.js';

export const jupiterPhaseVersion = 'jupiter-conjunction-six-hour-phase/1';
export const jupiterIntervalMs = 6 * 60 * 60 * 1000;
const tolerance = 0.001; // Conservative dead band in unrounded degrees.

export function jupiterVerdict(longitudes, fixed) {
  if (longitudes.length !== 3 || !longitudes.every(x => Number.isFinite(x) && x >= 0 && x < 360) ||
      !jupiterConjunction(longitudes[1], fixed)) return 'indeterminate';
  const residuals = longitudes.map(x => ((x - fixed + 540) % 360) - 180);
  if (residuals.some(x => Math.abs(x) <= tolerance || Math.sign(x) !== Math.sign(residuals[1]))) return 'indeterminate';
  const [left, center, right] = residuals.map(Math.abs);
  const before = center - left, after = right - center;
  if ([before, after].some(step => Math.abs(step) <= tolerance || Math.abs(step) >= 0.1) ||
      Math.sign(before) !== Math.sign(after)) return 'indeterminate';
  return after < 0 ? 'applying' : 'separating';
}

// The active chart and UTC instant have already passed verifiedJupiterContact.
export function verifiedJupiterPhase(record, evidence) {
  if (record?.version !== jupiterPhaseVersion || !evidence ||
      JSON.stringify(record.evidence) !== JSON.stringify(evidence)) return null;
  const { moving, fixed } = evidence;
  const samples = record.samples;
  if (!Array.isArray(samples) || samples.length !== 3 || samples[1]?.longitude !== moving.longitude) return null;
  for (const [i, sample] of samples.entries()) {
    if (!Number.isFinite(sample?.longitude) || sample.longitude < 0 || sample.longitude >= 360 ||
        sample.instantUtc !== new Date(Date.parse(moving.instantUtc) + (i - 1) * jupiterIntervalMs).toISOString()) return null;
    const expected = phaseSample(sample.instantUtc, sample.longitude, fixed.longitude, 0);
    if (expected.separation !== sample.separation || expected.orb !== sample.orb) return null;
  }
  return record.verdict === jupiterVerdict(samples.map(s => s.longitude), fixed.longitude) ? record : null;
}
