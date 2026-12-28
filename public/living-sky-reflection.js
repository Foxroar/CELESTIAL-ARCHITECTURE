// Original Western symbolic readings reviewed for these two contexts only.
const readings = {
  'taurus-10': {
    passage: 'Reliability has a public face here. A Taurus Sun in the tenth house can give lasting weight to work that others come to rely on. In this snapshot, the square from moving Mars brings the urge to intervene into the picture. Imagine noticing a flaw in a process you helped establish. Fixing it quietly might keep things running today, yet leave everyone dependent on you for the next repair. Showing one other person how the fix works could give that same impulse a more lasting use.',
    question: 'If a responsibility like that comes to mind, what would you want someone else to be able to carry on without you?',
  },
  'taurus-4': {
    passage: 'At home, a small repetition can hold a great deal of meaning. A Taurus Sun in the fourth house can speak to the comfort of finding a familiar place or ritual waiting for you. The square from moving Mars puts a temporary wish for change alongside that attachment. Clearing a crowded table, for example, could make room to sit together again. Clearing away the objects someone associates with those evenings could also undo part of what made the table feel like home. One corner is enough space to try the change and discover what is worth keeping.',
    question: 'If you could change one part of a familiar space, what would you leave in place so it still felt like yours?',
  },
};

const version = 'mars-sun-square/1';

function reviewedContext(evidence) {
  const { source, fixed, moving } = evidence ?? {};
  if (evidence?.status !== 'square' || evidence.units !== 'degrees' || evidence.phase !== 'indeterminate' ||
      evidence.targetDegrees !== 90 || evidence.limitDegrees !== 1 || !Number.isFinite(evidence.orb) ||
      evidence.orb < 0 || evidence.orb > 1 || source?.houseSystem !== 'Whole Sign' || !source.coordinates ||
      source.zodiac !== 'Tropical' || source.frame !== 'Geocentric' || fixed?.layer !== 'natal' ||
      fixed.body !== 'Sun' || fixed.factId !== 'placement-sun' || fixed.sign !== 'Taurus' ||
      moving?.layer !== 'transit' || moving.body !== 'Mars') return null;
  const key = 'taurus-' + fixed.house;
  return Object.hasOwn(readings, key) ? key : null;
}

// The API issues a citation from the measurement it just made. Carry that
// complete provenance through the response, including the two independent UTCs.
export function citePersonalReflection(evidence) {
  const context = reviewedContext(evidence);
  return context ? { version, context, evidence } : null;
}

export function readPersonalReflection(citation, evidence) {
  if (!citation || citation.version !== version || citation.context !== reviewedContext(evidence) ||
      JSON.stringify(citation.evidence) !== JSON.stringify(evidence)) return null;
  return readings[citation.context] ?? null;
}
