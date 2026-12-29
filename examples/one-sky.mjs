// Run from the project root: node examples/one-sky.mjs > public/one-sky-sample.js
import { measurePersonalSnapshot } from '../lib/living-sky.js';
import { calculateNatalChart } from '../lib/natal-chart.js';
import { citeLunarReturnReflection } from '../public/living-sky-reflection.js';

const instant = new Date('2000-01-15T13:00:00.000Z');
const comparisons = [0, 180].map(longitude => {
  const birth = { date: '1996-01-27', time: '12:00', timeZone: 'UTC', coordinates: { latitude: 0, longitude } };
  const { birthTimeKnown, calculation, facts, houseSystem, timeZone, version } = calculateNatalChart(birth);
  const { lunarReturn, Moon } = measurePersonalSnapshot(birth, instant);
  const citation = citeLunarReturnReflection(lunarReturn?.evidence);
  if (!citation) throw new Error('Fictional lunar return no longer qualifies for a reviewed passage.');
  const chart = { birthTimeKnown, calculation, facts: facts.filter(fact => fact.id === 'placement-moon'), houseSystem, timeZone, version };
  return { birth, chart, lunarReturn, moonLongitude: Moon.moving.longitude, citation };
});
console.log('// Generated with node examples/one-sky.mjs.\nexport default [\n' +
  comparisons.map(context => '  ' + JSON.stringify(context)).join(',\n') + '\n];');
