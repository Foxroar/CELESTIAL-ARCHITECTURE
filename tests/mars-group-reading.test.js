import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculateNatalChart } from '../lib/natal-chart.js';
import { getChronosphereGeometry } from '../public/chronosphere.js';
import { pointReading } from '../public/point-reading.js';
import { buildPlacementNarrative } from '../public/placement-narrative.js';

const calculate = (date, time) => calculateNatalChart({
  date, time, timeZone: 'UTC', coordinates: { latitude: 0, longitude: 0 },
});
const cancer = calculate('1991-07-10', '11:00');
const virgo = calculate('1996-09-10', '07:00');
const find = (chart, id) => chart.facts.find(f => f.id === id);

function article(chart, baseline = false, id = 'placement-mars') {
  const sectors = chart.facts.filter(f => ['house', 'angle'].includes(f.kind));
  return pointReading(find(chart, id), getChronosphereGeometry(chart), sectors, null,
    { includeConnections: false, chart: baseline ? undefined : chart });
}

test('same group and first move, distinct motives, risks and ways to step back', () => {
  // Two separate engine charts. Hold Mars and the Libra house grid fixed
  // in matched subsets, changing only the calculated Sun as a unit.
  const grid = cancer.facts.filter(f => f.kind === 'house' || f.id === 'placement-mars');
  const examples = [];
  for (const [chart, sign, number] of [[cancer, 'Cancer', 10], [virgo, 'Virgo', 12]]) {
    const sun = find(chart, 'placement-sun');
    assert.equal(find(chart, 'ascendant').sign, 'Libra');
    assert.deepEqual([sun.sign, sun.house], [sign, number]);
    const base = article(chart, true);
    const reading = article(chart);
    assert.deepEqual(article({ ...chart, facts: [...grid, sun] }), reading);
    assert.deepEqual(article({ ...chart, facts: [...chart.facts].reverse() }), reading);
    assert.deepEqual(reading.placementSections.slice(0, 2), base.placementSections.slice(0, 2));
    assert.deepEqual(reading.placementSections.map(s => s.title),
      ['Mars in Leo', 'Mars in the 11th House', 'Integrated interpretation']);
    assert.deepEqual(reading.placementSections[2].paragraphs, reading.narrative);
    const [opening, example, closing] = reading.narrative;
    assert.deepEqual([opening, closing], [base.narrative[0], base.narrative[2]]);
    assert.notEqual(example, base.narrative[1]);
    examples.push(example);
    const displayed = reading.placementSections.flatMap(s => s.paragraphs);
    assert.equal(new Set(displayed).size, 5);
    assert.doesNotMatch(displayed.join(' '), /Sun|Cancer|Virgo|ruler|aspect|dispositor|dignity|friendship score|placement-/i);
    assert.ok(reading.narrative.join(' ').split(/\s+/).length <= 170);
    const evidence = reading.narrativeEvidence;
    assert.deepEqual(evidence.passages[1].evidenceReferences,
      ['placement-mars', 'house-11', 'placement-sun', 'house-' + number, 'traditional-western-rulership']);
    assert.match(evidence.summary, /Mars in Leo, House 11/);
    assert.ok(evidence.summary.includes('Sun in ' + sign + ', House ' + number));
    assert.match(evidence.convention, /Leo is traditionally ruled by the Sun/);
    assert.equal(reading.conventionSource.id, 'traditional-western-rulership');
    assert.deepEqual(reading.sections, base.sections);
    for (const p of chart.facts.filter(f => f.kind === 'placement' && f.body !== 'Mars')) {
      assert.deepEqual(article(chart, false, p.id), article(chart, true, p.id));
    }
  }
  assert.equal(examples[0].split('microphone.')[0], examples[1].split('microphone.')[0]);
  assert.match(examples[0], /microphone.*in their corner.*explain each piece.*artists tell their own stories/);
  assert.match(examples[1], /microphone.*name missing.*hanging every picture.*putting down the list/);
});

test('absent, ambiguous or inconsistent chart evidence retains the entire original article', () => {
  const cases = [
    c => { c.birthTimeKnown = false; }, c => { c.timePrecision = 'approximate'; },
    c => { delete c.timePrecision; }, c => { c.houseSystem = null; },
    c => { c.calculation.zodiac = 'Sidereal'; }, c => { c.calculation.frame = 'Heliocentric'; },
    c => { find(c, 'ascendant').sign = 'Scorpio'; },
    c => { find(c, 'house-1').longitude = 210; },
    c => { c.facts.push(find(virgo, 'placement-sun')); },
    c => { c.facts.push({ ...find(c, 'placement-sun'), id: 'alternate-sun' }); },
    c => { c.facts.push({ ...find(c, 'house-10'), id: 'alternate-house' }); },
    c => { find(c, 'placement-sun').house = 12; },
    c => { find(c, 'placement-sun').sign = 'Virgo'; },
    c => { find(c, 'placement-sun').id = 'other'; },
    c => { find(c, 'placement-sun').body = 'Venus'; },
    c => { find(c, 'placement-sun').label = 'Sun in Virgo'; },
    c => { find(c, 'placement-sun').longitude = NaN; },
    c => { delete find(c, 'placement-sun').degree; },
    c => { find(c, 'placement-mars').degree = 30; },
    c => { find(c, 'house-10').number = 9; },
    c => { find(c, 'house-11').id = 'other'; },
    c => { find(c, 'house-10').longitude = 120; },
    c => { find(c, 'house-11').sign = 'Cancer'; },
    c => { delete find(c, 'placement-mars').house; },
  ];
  for (const id of ['placement-sun', 'house-10', 'house-11', 'placement-mars']) {
    if (id !== 'placement-mars') cases.push(c => { c.facts = c.facts.filter(f => f.id !== id); });
    cases.push(c => { c.facts.push({ ...find(c, id) }); },
      c => { find(c, id).uncertain = true; }, c => { find(c, id).verified = false; });
  }
  for (const change of cases) {
    const chart = structuredClone(cancer);
    change(chart);
    assert.deepEqual(article(chart), article(chart, true), change.toString());
  }
  for (const chart of [calculate('1991-07-10', null), calculate('2000-08-16', '12:00')]) {
    assert.deepEqual(article(chart), article(chart, true));
  }
  const otherSun = { ...cancer, facts: cancer.facts.map(f => f.id === 'placement-sun' ?
    { ...f, sign: 'Leo', label: 'Sun in Leo', house: 11, longitude: 124, degree: 4 } : f) };
  assert.deepEqual(article(otherSun), article(otherSun, true));
});

test('all 1,440 base readings display the house passage once and retain distinct group examples', () => {
  for (const body of 'Sun Moon Mercury Venus Mars Jupiter Saturn Uranus Neptune Pluto'.split(' ')) {
    for (const sign of 'Aries Taurus Gemini Cancer Leo Virgo Libra Scorpio Sagittarius Capricorn Aquarius Pisces'.split(' ')) {
      for (let house = 1; house <= 12; house++) {
        const point = { kind: 'placement', body, sign, house, label: body + ' in ' + sign };
        const base = buildPlacementNarrative(point, { verifiedHouse: true });
        const reading = pointReading(point, { placements: [point] }, [{ kind: 'house', sign, number: house }]);
        const [, houseSection, integrated] = reading.placementSections;
        assert.deepEqual(reading.narrative, base);
        assert.deepEqual(integrated.paragraphs, body === 'Mars' && house === 11 ? base : [base[0], base[2]]);
        assert.ok(!integrated.paragraphs.includes(houseSection.paragraphs[0]));
      }
    }
  }
});
