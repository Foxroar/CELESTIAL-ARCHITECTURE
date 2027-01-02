import { test } from 'node:test';
import assert from 'node:assert/strict';
import { natalSynopsis } from '../lib/natal-reading.js';
import { findMajorAspect, calculateNatalChart } from '../lib/natal-chart.js';
import { placementChapter } from '../lib/natal-study.js';
import { getChronosphereGeometry, getPlanetMarkers, projectLongitude, planChronosphere, planetSequence, chartPointAt, describeChartPoint, inspectionView, connectionAngle, connectionMeasurement } from '../public/chronosphere.js';

test('Chronosphere draws placements and joins only calculated aspect endpoints', () => {
  const chart = calculateNatalChart({ date: '2000-01-01', time: '12:00', timeZone: 'UTC' });
  const model = getChronosphereGeometry(chart);
  assert.equal(model.points.length, 10);
  assert.equal(model.signBands.length, 0);
  const bodies = new Set(model.points.map(({ body }) => body));
  assert.ok(model.aspects.length > 0);
  assert.ok(model.aspects.every(({ bodies: endpoints }) => endpoints.every((body) => bodies.has(body))));
  const sun = model.points.find(({ body }) => body === 'Sun');
  assert.equal(sun.longitude, chart.facts.find(({ id }) => id === 'placement-sun').longitude);
});

test('an unknown time yields stable sign bands with no degree markers or aspect lines', () => {
  const chart = calculateNatalChart({ date: '2000-01-02', time: null, timeZone: 'UTC' });
  const model = getChronosphereGeometry(chart);
  assert.ok(model.signBands.length > 0);
  assert.deepEqual(model.points, []);
  assert.deepEqual(model.aspects, []);
  assert.ok(model.placements.every(({ longitude }) => longitude === undefined));
});

test('rotation, tilt, and separation project chart bearings without changing their source', () => {
  assert.deepEqual(projectLongitude(0, 120, { rotation: 0, tilt: 0 }), { x: 300, y: 180 });
  assert.deepEqual(projectLongitude(0, 120, { rotation: 90, tilt: 0 }), { x: 420, y: 300 });
  const tilted = projectLongitude(0, 120, { rotation: 0, tilt: 60 }, 30);
  assert.equal(tilted.x, 300);
  assert.ok(Math.abs(tilted.y - 270) < 1e-9);
});

test('crowded planet badges separate without moving the calculated longitude anchors', () => {
  const view = { rotation: 72, tilt: 55, separation: 95 };
  const points = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto']
    .map((body) => ({ body, longitude: 120 }));
  const markers = getPlanetMarkers(points, view);
  const anchor = projectLongitude(120, 192, view, -view.separation * .31);
  for (const [i, marker] of markers.entries()) {
    assert.deepEqual(marker.anchor, anchor);
    assert.equal(marker.item, points[i]);
    for (const other of markers.slice(i + 1)) {
      assert.ok(Math.hypot(marker.badge.x - other.badge.x, marker.badge.y - other.badge.y) >= 32);
    }
  }
});

test('the guided sequence highlights a cited calculated aspect and settles on the Imprint', () => {
  const chart = calculateNatalChart({ date: '2000-01-01', time: '12:00', timeZone: 'UTC' });
  const chosen = chart.facts.find(({ kind }) => kind === 'aspect');
  const result = { status: 'ready', reading: { themes: [{ evidenceReferences: ['placement-sun', chosen.id] }] } };
  const { phases } = planChronosphere(chart, result);
  assert.deepEqual(phases.map(({ title }) => title), ['Natal foundation', 'Aspect geometry', 'Celestial Imprint']);
  assert.equal(phases[1].selected, chosen);
  assert.ok(phases.every(({ view }) => view.rotation === 0 && view.tilt === 0 && view.separation === 0));
  assert.equal(phases[0].view.aspects, 1);
  const libra = chartPointAt(projectLongitude(195, 221, phases[0].view), planChronosphere(chart, result).model, [], phases[0].view);
  assert.equal(libra.sign, 'Libra');
});

test('the guided sequence skips the aspect phase without a known birth time', () => {
  const chart = calculateNatalChart({ date: '2000-01-02', time: null, timeZone: 'UTC' });
  const { phases } = planChronosphere(chart, { status: 'limited' });
  assert.deepEqual(phases.map(({ title }) => title), ['Natal foundation', 'Celestial Imprint']);
  assert.match(phases[0].detail, /uncertain/);
  assert.ok(phases.every(({ view }) => view.aspects === 0));
});

test('planet badges and house sectors select detailed chart facts without changing their data', () => {
  const chart = calculateNatalChart({
    date: '2000-01-01', time: '12:00', timeZone: 'UTC', coordinates: { latitude: 51.4779, longitude: 0 },
  });
  const model = getChronosphereGeometry(chart);
  const sectors = chart.facts.filter(({ kind }) => kind === 'house' || kind === 'angle');
  const view = { rotation: 0, tilt: 20, separation: 0, aspects: 1 };
  for (const angle of sectors.filter(f => f.kind === 'angle')) {
    const mark = projectLongitude(angle.longitude, 255, view);
    const hit = chartPointAt(mark, model, sectors, view);
    if (angle.derivedFrom) assert.notEqual(hit, angle, 'No invisible angle target');
    else assert.equal(hit, angle);
  }
  const house = sectors.find(({ id }) => id === 'house-7');
  const hit = projectLongitude(house.longitude + 15, 203, view);
  assert.equal(chartPointAt(hit, model, sectors, view), house);
  assert.match(describeChartPoint(house, model), /one-to-one relationships/);
  const moon = getPlanetMarkers(model.points, view).find(({ item }) => item.body === 'Moon');
  assert.equal(chartPointAt(moon.badge, model, sectors, view), moon.item);
  assert.match(describeChartPoint(moon.item, model), /feelings and habits/);
});


test('the guided view follows reviewed evidence without inserting reflective questions into the wheel', async () => {
  const input = { date: '2000-01-01', timeZone: 'UTC' };
  for (const time of ['12:00', null]) {
    const chart = calculateNatalChart({ ...input, time });
    const result = await natalSynopsis(chart);
    const { path, themes } = result.reading;
    const core = themes.find(({ focusId }) => focusId === path.coreId);
    const integration = themes.find(({ focusId }) => focusId === path.integrationId);
    assert.ok(core.evidenceReferences.some((id) => id.startsWith('placement-') && integration.evidenceReferences.includes(id)));
    const { phases } = planChronosphere(chart, result);
    assert.equal(phases[0].compassFocusId, core.focusId);
    assert.equal(phases.at(-1).compassFocusId, integration.focusId);
    assert.ok(!phases.at(-1).detail.includes(integration.reflection));
    assert.match(phases.at(-1).detail,/artistic pattern derived from this chart/);
    if (time === null) {
      assert.equal(path.connectionId, null);
      assert.equal(phases.length, 2);
    } else {
      const connection = themes.find(({ focusId }) => focusId === path.connectionId);
      assert.ok(connection);
      assert.equal(phases[1].selected.id, connection.focusId);
      assert.ok(connection.evidenceReferences.some((id) => id.startsWith('placement-') && core.evidenceReferences.includes(id)));
    }
  }
});

test('placement readings ground the experiment in the planet and use a house scene only when supported', () => {
  const pluto = { id: 'placement-pluto', body: 'Pluto', sign: 'Libra', label: 'Pluto in Libra', house: 1 };
  const house = { id: 'house-1' };
  const timed = placementChapter(pluto, [pluto, house]);
  assert.match(timed.revelation, /power and renewal.*weighing perspectives.*House 1/);
  assert.match(timed.gift, /introducing yourself/);
  assert.match(timed.shadow, /compromise/);
  assert.match(timed.direction[0], /sets the terms/);
  const untimed = placementChapter({ ...pluto, house: undefined }, []);
  assert.doesNotMatch(untimed.revelation + untimed.gift, /House 1|introducing yourself/);
});

test('planet exploration includes only its calculated connections, closest aspect first', () => {
  const pluto = { id: 'placement-pluto', body: 'Pluto' };
  const tight = { id: 'conjunction', bodies: ['Sun', 'Pluto'], orb: 0.2 };
  const wide = { id: 'square', bodies: ['Pluto', 'Mars'], orb: 3 };
  const other = { id: 'trine', bodies: ['Venus', 'Moon'], orb: 1 };
  const pattern = { id: 'figure', bodies: ['Sun', 'Mars', 'Pluto'] };
  assert.deepEqual(planetSequence(pluto, [wide, other, tight], [pattern]), [pluto, tight, wide, pattern]);
  assert.deepEqual(planetSequence(pluto, [other], []), [pluto]);
});

test('planet sequence sorts raw orbs before rounding and breaks exact ties by ID', () => {
  const mars = { id: 'placement-mars', body: 'Mars' };
  const pair = (id, orb) => ({ id, kind: 'aspect', bodies: ['Mars', 'Moon'], orb });
  const farther = pair('a-farther', 2 + .2 / 60);
  const first = pair('b-tied', 2);
  const second = pair('c-tied', 2);
  assert.equal(connectionAngle(farther.orb), connectionAngle(first.orb));
  assert.deepEqual(planetSequence(mars, [second, farther, first], []), [mars, first, second, farther]);
});

test('connection measurements use the chart geometry and natal limit before formatting', () => {
  const bodies = ['Mars', 'Pluto'];
  const trine = { kind: 'aspect', type: 'trine', bodies, orb: 0 };
  const points = longitude => [{ body: 'Mars', longitude: 350 }, { body: 'Pluto', longitude }];
  assert.deepEqual(connectionMeasurement(trine, points(110)), { separation: 120, exact: 120, orb: 0, limit: null });
  assert.equal(connectionAngle(0), '0°00′');
  assert.equal(connectionAngle(.5 / 60), '<1′');
  assert.equal(connectionAngle(2 + 59.8 / 60), '3°00′');
  assert.equal(connectionMeasurement(trine, points(111)), null, 'Do not explain an inconsistent orb');
  const nearBoundary = findMajorAspect(350, 115.999);
  const outsideBoundary = findMajorAspect(350, 116.001);
  assert.ok(nearBoundary.orb < 6);
  assert.equal(connectionAngle(nearBoundary.orb), '6°00′');
  assert.equal(outsideBoundary, null, 'A rounded label at the limit cannot qualify an outside pair');
  assert.deepEqual(connectionMeasurement({ ...trine, orb: 6 }, points(116), { trine: 6 }),
    { separation: 126, exact: 120, orb: 6, limit: 6 });
});

test('a tap in overlapping badge hit areas chooses the nearer planet, not the first listed', () => {
 const view={rotation:0,tilt:0,separation:0,aspects:1};
 const points=['Sun','Moon','Mercury','Venus','Mars','Jupiter','Saturn','Uranus','Neptune','Pluto'].map(body=>({body,longitude:120}));
 const markers=getPlanetMarkers(points,view);
 let checked=false;
 for(let i=0;i<markers.length;i++) for(let j=i+1;j<markers.length;j++){
   const a=markers[i].badge,b=markers[j].badge,dist=Math.hypot(a.x-b.x,a.y-b.y);
   if(dist<35.2 && dist>0){
    const fraction=0.51;
    const hit={x:a.x+(b.x-a.x)*fraction,y:a.y+(b.y-a.y)*fraction};
    if(Math.hypot(hit.x-a.x,hit.y-a.y)<=18 && Math.hypot(hit.x-b.x,hit.y-b.y)<=18){
      assert.equal(chartPointAt(hit,{points,signs:[],aspects:[]},[],view),markers[j].item);
      checked=true;
    }
   }
 }
 assert.ok(checked,'fixture must have overlapping badge hit areas');
});

test('standalone placement view isolates the planet and restores the original relationship view',()=>{
 const view={rotation:25,tilt:12,separation:2,aspects:1,imprint:1};
 const mars={id:'placement-mars',kind:'placement',body:'Mars',sign:'Scorpio',degree:12,house:8};
 const edge={id:'aspect-mars-venus',kind:'aspect',bodies:['Mars','Venus'],label:'Mars trine Venus',type:'trine',orb:0.5};
 const model={placements:[mars],aspects:[edge]};
 assert.deepEqual(inspectionView(view,mars),{...view,aspects:0,imprint:0});
 assert.equal(inspectionView(view,edge),view);
 assert.equal(view.aspects,1);
 const standalone=describeChartPoint(mars,model,{includeConnections:false});
 assert.match(standalone,/Scorpio.*House 8/s);
 assert.doesNotMatch(standalone,/Major aspects|Mars trine Venus/);
 assert.match(describeChartPoint(mars,model),/Mars trine Venus/);
});
