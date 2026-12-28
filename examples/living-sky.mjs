// Run locally with node examples/living-sky.mjs after npm ci.
import { pinnedMarsSunEvidence, reflectPinnedMarsSun } from '../lib/living-sky-specimen.js';

const evidence = pinnedMarsSunEvidence();
const reflection = reflectPinnedMarsSun(evidence);
console.log(JSON.stringify({ evidence, symbolicInterpretation: reflection?.interpretation ?? null,
  optionalQuestion: reflection?.question ?? null }, null, 2));
