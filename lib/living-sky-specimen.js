import { isDeepStrictEqual } from 'node:util';
import { measureMarsSun } from './living-sky.js';

// Only this published fictional specimen has an editorially reviewed passage.
export function pinnedMarsSunEvidence() {
  return measureMarsSun({
    date: '1996-05-18', time: '12:00', timeZone: 'UTC',
    coordinates: { latitude: 0, longitude: 0 },
  }, new Date('2000-01-01T12:00:00Z'));
}

export function reflectPinnedMarsSun(evidence) {
  const expected = pinnedMarsSunEvidence();
  if (expected.status !== 'square' || expected.fixed.sign !== 'Taurus' ||
      expected.source.houseSystem !== 'Whole Sign' || expected.fixed.house !== 10 ||
      !isDeepStrictEqual(evidence, expected)) return null;

  return {
    evidence,
    interpretation: 'You might recognize the satisfaction of making something others can count on. In this symbolic reading, the Taurus Sun in the tenth house gives that image a public setting: work you are willing to put your name to. The square from moving Mars introduces a question of pace. A first attempt could show you what needs strengthening; promising the finished result too soon could give you less room to learn from it.',
    question: 'If a project comes to mind, what small part would you feel ready to try while keeping your larger commitment open?',
  };
}
