import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculateNatalChart } from '../lib/natal-chart.js';
import { natalSynopsis } from '../lib/natal-reading.js';
import { houseChapter } from '../lib/house-reading.js';
import { compassStudy } from '../public/compass-study.js';
import { pointReading } from '../public/point-reading.js';
import { buildPersonalNatalPortrait } from '../public/personal-natal-portrait.js';

const signs = 'Aries Taurus Gemini Cancer Leo Virgo Libra Scorpio Sagittarius Capricorn Aquarius Pisces'.split(' ');
const position = (sign, degree = 0) => ({ sign, degree, longitude: signs.indexOf(sign) * 30 + degree });
function sector(number, sign) {
  return { id: 'house-' + number, kind: 'calculated', number, label: 'House ' + number + ' in ' + sign,
    ...position(sign), requiresBirthTime: true };
}
function risingFor(house) {
  const sign = signs[(signs.indexOf(house.sign) + 13 - house.number) % 12];
  return { id: 'ascendant', label: 'Ascendant in ' + sign, kind: 'calculated', ...position(sign, 8) };
}
function planet(body, sign, house) {
  return { kind: 'calculated', id: 'placement-' + body.toLowerCase(), body, label: body + ' in ' + sign,
    ...position(sign, 14), house };
}
function make(house, ...facts) {
  return houseChapter(house, [house, risingFor(house), ...facts]);
}

test('all 144 verified combinations have their own scene, cost and response, even without an occupant or ruler', () => {
  const passages = ['revelation', 'shadow', 'alchemy'].map(() => new Set());
  for (let number = 1; number <= 12; number++) {
    for (const sign of signs) {
      const house = sector(number, sign), theme = make(house);
      assert.equal(theme.focusId, house.id);
      assert.match(theme.houseEvidence, /No calculated planet/);
      assert.doesNotMatch(theme.houseEvidence, /Traditional ruler/);
      for (const [i, key] of ['revelation', 'shadow', 'alchemy'].entries()) {
        assert.ok(theme[key].split(' ').length >= 7);
        passages[i].add(theme[key]);
      }
      assert.doesNotMatch([theme.revelation,theme.gift,theme.shadow,theme.alchemy].join(' '), /undefined|stellium|conjunct|\?/i);
    }
  }
  assert.deepEqual(passages.map(s => s.size), [144,144,144]);
  for (const [number, sign, reading, adjustment] of [
    [2,'Scorpio',/freedom to decide/,/giver expects/], [8,'Scorpio',/share a debt/,/authorize spending/],
    [2,'Gemini',/skill earns/,/rate for one piece/], [8,'Gemini',/loan agreement/,/consent/],
    [5,'Leo',/performance/,/only you will notice/], [11,'Leo',/member’s contribution/,/between meetings/],
    [5,'Aquarius',/rules? of a familiar game/,/variation/], [11,'Aquarius',/group votes/,/edge of the group/],
  ]) {
    const theme = make(sector(number, sign));
    assert.match(theme.revelation, reading);
    assert.match(theme.alchemy, adjustment);
  }
});

test('only actual occupants and the measured traditional ruler connect the arenas; a resident ruler counts once', () => {
  const house = sector(2,'Scorpio'), mars = planet('Mars','Scorpio',2), mercury = planet('Mercury','Scorpio',2);
  const single = make(house,mars), multiple = make(house,mars,mercury);
  assert.match(single.houseEvidence,/Occupants: Mars\./);
  assert.match(single.houseEvidence,/also an occupant/);
  assert.equal(single.evidenceReferences.filter(id => id === mars.id).length,1);
  assert.match(multiple.gift,/Mars draws attention to where you want to act.*Mercury brings in what needs saying/s);
  assert.doesNotMatch(multiple.gift,/conjunction|stellium/i);
  const elsewhere = planet('Mars','Aquarius',5);
  const remote = make(house, elsewhere, sector(5,'Aquarius'));
  assert.match(remote.houseEvidence,/No calculated planet.*Mars in Aquarius, House 5/);
  assert.match(remote.gift,/what to make for pleasure/);
  assert.ok(remote.evidenceReferences.includes('house-5'));
  const moved = make(house,planet('Mars','Taurus',8),sector(8,'Taurus'));
  assert.match(moved.gift,/shared resource.*Taurus/);
  assert.notEqual(moved.gift,remote.gift);
  const wrong = make(house,elsewhere,sector(5,'Cancer'),planet('Venus','Pisces',2));
  assert.doesNotMatch(wrong.houseEvidence,/House 5|Venus/);
  assert.ok(!wrong.evidenceReferences.includes('house-5'));
  assert.ok(!make(house,{...mars,degree:undefined}).evidenceReferences.includes(mars.id));
  assert.equal(houseChapter({...house, longitude:0},[risingFor(house)]),null);
  assert.equal(houseChapter(house,[]),null);
  assert.equal(houseChapter({...house, number:8, id:'house-8'},[risingFor(house)]),null);
});

const birth = {date:'2024-04-08',time:'18:15',timeZone:'UTC',coordinates:{latitude:69.6492,longitude:18.9553}};
test('Chart, Compass and Portrait share all twelve passages and evidence, independent of the meridian', async () => {
  const chart = calculateNatalChart(birth), result = await natalSynopsis(chart);
  const report = buildPersonalNatalPortrait(chart,result);
  assert.equal(report.houses.length,12);
  for (const { fact, theme, paragraphs, evidence } of report.houses) {
    const chartReading = pointReading(fact,{},chart.facts,theme);
    assert.deepEqual(chartReading.narrative, paragraphs);
    assert.equal(chartReading.narrativeEvidence.summary,evidence);
    const study = compassStudy(theme,result.reading);
    assert.deepEqual(study.groups.map(g => g.narrative),[paragraphs.slice(0,2).join(' '),...paragraphs.slice(2)]);
    assert.equal(study.convention,evidence);
    const withoutHouse = { ...result.reading, sourceReferences: result.reading.sourceReferences.filter(s => s.id !== fact.id) };
    assert.ok(compassStudy(theme, withoutHouse).unavailable);
    assert.equal(pointReading({...fact,sign:'invalid'},{},chart.facts,theme),undefined);
    assert.equal(pointReading(fact,{},[],theme),undefined);
    assert.ok(!theme.evidenceReferences.some(id=>['midheaven','imum-coeli'].includes(id)));
  }
  assert.equal(report.houses[9].fact.sign,'Cancer');
  assert.equal(report.houses[3].fact.sign,'Capricorn');
  assert.equal(chart.facts.find(f=>f.id==='midheaven').sign,'Leo');
  assert.equal(chart.facts.find(f=>f.id==='imum-coeli').sign,'Aquarius');
});

test('unknown, approximate and locationless profiles withhold personal house chapters', async () => {
  for (const override of [{time:null,timePrecision:'unknown'},{timePrecision:'approximate'},{coordinates:undefined}]) {
    const chart = calculateNatalChart({...birth,...override}), result = await natalSynopsis(chart);
    assert.ok(!result.reading.themes.some(t=>t.focusLabel==='Chart house'));
    assert.deepEqual(buildPersonalNatalPortrait(chart,result).houses,[]);
  }
});

test('a chart without the Whole Sign setting cannot lend measured sectors to personal house chapters', async () => {
  const chart = { ...calculateNatalChart(birth), houseSystem: null };
  const result = await natalSynopsis(chart);
  assert.ok(!result.reading.themes.some(t => t.houseEvidence));
  assert.deepEqual(buildPersonalNatalPortrait(chart,result).houses, []);
});
