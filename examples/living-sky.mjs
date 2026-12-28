// Run locally with node examples/living-sky.mjs after npm ci.
import { pinnedMarsSunEvidence, reflectPinnedMarsSun } from '../lib/living-sky-specimen.js';

const evidence = pinnedMarsSunEvidence();
const reflection = reflectPinnedMarsSun(evidence);
const specimen = { evidence, symbolicInterpretation: reflection?.interpretation ?? null,
  optionalQuestion: reflection?.question ?? null };
const json = JSON.stringify(specimen, null, 2);
if (process.argv.includes('--browser')) {
  if (!reflection) throw new Error('The pinned evidence no longer supports the reviewed reflection.');
  console.log('// Generated with node examples/living-sky.mjs --browser.\nexport default ' + json + ';');
} else {
  console.log(json);
}
