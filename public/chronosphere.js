import { anglePairFor } from './angle-learning.js';
import { nodeAxisId, nodeEnds } from './node-learning.js';
import { pointReading } from './point-reading.js';
import { shortestSeparation, transitTargets } from './transit-aspects.js';

const size = 600;
const center = size / 2;
const rad = Math.PI / 180;
const zodiac = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
  'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
// Upright zodiac engravings in a common 24-unit square.
const zodiacEngravings = {
  Aries: 'M12 21C12 12 9 3 5 3S1 10 6 11M12 21C12 12 15 3 19 3S23 10 18 11',
  Taurus: 'M5 2Q7 9 12 9T19 2M19 15a7 7 0 1 1-14 0 7 7 0 1 1 14 0',
  Gemini: 'M4 3Q12 7 20 3M4 21Q12 17 20 21M8 5v14M16 5v14',
  Cancer: 'M3 10C6 3 16 2 21 6M11 9a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M21 14C18 21 8 22 3 18M20 15a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',
  Leo: 'M9 14a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M8 12C4 6 8 1 13 3S18 9 15 14C11 21 17 24 22 17',
  Virgo: 'M2 6Q5 1 5 7V18M5 7Q10 0 10 7V18M10 7Q15 0 15 7V14Q15 19 22 21M15 10Q22 2 21 10T12 21',
  Libra: 'M2 20H22M2 15H9C3 11 6 4 12 4S21 11 15 15H22',
  Scorpio: 'M2 6Q5 1 5 7V18M5 7Q10 0 10 7V18M10 7Q15 0 15 7V15Q15 22 22 17M18 16L22 17 21 21',
  Sagittarius: 'M3 21L20 4M12 4H20V12M5 10L14 19',
  Capricorn: 'M2 6Q4 2 6 8L9 17 13 3C13 13 15 20 20 16S17 9 14 14Q11 20 7 22',
  Aquarius: 'M2 10L6 6 8 10 12 6 14 10 18 6 20 10 23 7M2 17L6 13 8 17 12 13 14 17 18 13 20 17 23 14',
  Pisces: 'M3 2Q14 12 3 22M21 2Q10 12 21 22M4 12H20',
};
const planetGlyphs = {
  Sun: 'M20 12a8 8 0 1 0-16 0 8 8 0 1 0 16 0',
  Moon: 'M17.5 3.7A9 9 0 1 0 17.5 20.3 9.4 9.4 0 0 1 17.5 3.7Z',
  Mercury: 'M6.8 1.8Q7.4 6 12 6t5.2-4.2 M17.1 11.1a5.1 5.1 0 1 0-10.2 0 5.1 5.1 0 1 0 10.2 0 M12 16.2v6.3 M8.5 19.4h7',
  Venus: 'M18.5 8.3a6.5 6.5 0 1 0-13 0 6.5 6.5 0 1 0 13 0 M12 14.8V23 M8 19.2h8',
  Mars: 'M16 15.1a6.2 6.2 0 1 0-12.4 0 6.2 6.2 0 1 0 12.4 0 M14.3 10.6l6.5-6.9 M15.2 3.7h5.6v5.7',
  Jupiter: 'M4.2 9q1.1-5.2 4.2-5.2c6 0 1.7 8.3-3 12.6h15.7 M15.8 3.6v18.5',
  Saturn: 'M7.9 2v14.5 M3.5 7h9 M8 11q5-5.2 8.1-1.3c2.9 3.8-5.3 8.3-2.3 11.2q1.8 1.6 3.9-1.1',
  Uranus: 'M12 1.9v14 M8.4 6.7h7.2 M4.4 3.9v11 M19.6 3.9v11 M4.4 12.5l4-5.8 M19.6 12.5l-4-5.8 M15.3 19.3a3.3 3.3 0 1 0-6.6 0 3.3 3.3 0 1 0 6.6 0',
  Neptune: 'M12 2.2v20 M7.7 17.4h8.6 M4 4v3.5q0 5.2 8 5.2t8-5.2V4 M2 6l2-2 2 2 M18 6l2-2 2 2 M10 4.3l2-2.1 2 2.1',
  Pluto: 'M6.7 21.2V3.1h6q5.1 0 5.1 4.5t-5.1 4.5h-6 M6.7 21.2h12',
};
export const planetColors = {
  Sun: '#ffd597', Moon: '#e9ecff', Mercury: '#d4b6ff', Venus: '#ffbbba', Mars: '#ffa899',
  Jupiter: '#f6c78e', Saturn: '#e4d396', Uranus: '#a6e7e5', Neptune: '#a7caff', Pluto: '#e6baf0',
};
const aspectColors = { conjunction: '#f2cb89', trine: '#8ee1d5', sextile: '#76b8bd',
  square: '#dc9eac', opposition: '#b894d8' };

export function getChronosphereGeometry(chart) {
  const placements = chart.facts.filter(({ kind }) => kind === 'placement');
  const points = chart.birthTimeKnown === true
    ? placements.filter(({ longitude }) => Number.isFinite(longitude))
    : [];
  const pointBodies = new Set(points.map(({ body }) => body));
  const aspects = chart.facts.filter(({ kind, bodies }) =>
    kind === 'aspect' && bodies?.length === 2 && bodies.every((body) => pointBodies.has(body)));
  const signBands = [...new Set(placements
    .filter((placement) => !pointBodies.has(placement.body))
    .map(({ sign }) => zodiac.indexOf(sign))
    .filter((index) => index >= 0))];
  const signs = zodiac.map((sign) => ({ id: 'sign-' + sign.toLowerCase(), kind: 'sign', sign, label: sign }));
  return { placements, points, aspects, signBands, signs };
}

export function projectLongitude(longitude, radius, { rotation, tilt, direction = 1 }, offset = 0) {
  const angle = (direction * longitude + rotation - 90) * rad;
  return {
    x: center + Math.cos(angle) * radius,
    y: center + Math.sin(angle) * radius * Math.cos(tilt * rad) + offset,
  };
}

function line(ctx, points, color, width = 1, closed = false) {
  if (!points.length) return;
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (const point of points.slice(1)) ctx.lineTo(point.x, point.y);
  if (closed) ctx.closePath();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

function ring(ctx, radius, view, offset, color, width = 1, from = 0, to = 360) {
  const direction = view.direction ?? 1;
  const start = (direction * from + view.rotation - 90) * rad;
  const height = radius * Math.cos(view.tilt * rad);
  const middle = center + offset;
  ctx.beginPath();
  if (to - from === 360) {
    ctx.ellipse(center, middle, radius, height, 0, 0, Math.PI);
    ctx.ellipse(center, middle, radius, height, 0, Math.PI, Math.PI * 2);
    ctx.closePath();
  } else {
    ctx.ellipse(center, middle, radius, height, 0, start, start + direction * (to - from) * rad, direction === -1);
  }
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

function dot(ctx, point, radius, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(point.x, point.y, radius, 0, Math.PI * 2);
  ctx.fill();
}

function drawBackground(ctx, backdrop, viewportWidth = size) {
  const left = (size - viewportWidth) / 2;
  const field = ctx.createRadialGradient(center, center - 38, 18, center, center, 420);
  field.addColorStop(0, '#164051');
  field.addColorStop(.55, '#101d30');
  field.addColorStop(1, '#060914');
  ctx.fillStyle = field;
  ctx.fillRect(left, 0, viewportWidth, size);

  if (backdrop?.complete && backdrop.naturalWidth) {
    ctx.save();
    ctx.globalAlpha = .89;
    ctx.drawImage(backdrop, 0, 0, size, size);
    ctx.restore();
  }
  const vignette = ctx.createRadialGradient(center, center, 135, center, center, 425);
  vignette.addColorStop(0, '#090b1619');
  vignette.addColorStop(.67, '#07091405');
  vignette.addColorStop(1, '#05060cec');
  ctx.fillStyle = vignette;
  ctx.fillRect(left, 0, viewportWidth, size);
  for (let i = 0; i < 78; i += 1) {
    const x = (i * 1759 + i * i * 619) % size;
    const y = (i * 1171 + i * i * 641) % size;
    dot(ctx, { x, y }, i % 13 === 0 ? 1.3 : .6, i % 5 === 0 ? '#f4d1a388' : '#aec8e450');
  }
}

function drawHousing(ctx) {
  const frame = { rotation: 0, tilt: 0 };
  const bronze = ctx.createLinearGradient(60, 30, 540, 560);
  bronze.addColorStop(0, '#b88048');
  bronze.addColorStop(.23, '#4f2c2d');
  bronze.addColorStop(.46, '#e1b877');
  bronze.addColorStop(.76, '#3d2b40');
  bronze.addColorStop(1, '#af805a');

  ring(ctx, 272, frame, 0, '#090911b8', 14);
  ring(ctx, 273, frame, 0, bronze, 9);
  ring(ctx, 276.5, frame, 0, '#f0c68c72', 1);
  ring(ctx, 268.5, frame, 0, '#c0986c87', 1);
  ring(ctx, 263, frame, 0, '#a9856088', .8);
  for (let angle = 0; angle < 360; angle += 15) {
    const pin = projectLongitude(angle, 273, frame);
    const cardinal = angle % 90 === 0;
    dot(ctx, pin, cardinal ? 5.5 : 2, '#150f1d');
    dot(ctx, pin, cardinal ? 2.8 : .9, cardinal ? '#f1c98a' : '#c19b6c');
    if (cardinal) ring(ctx, 259, frame, 0, '#a3eddd70', 1.6, angle - 5, angle + 5);
  }
}

function drawNatalRing(ctx, model, view) {
  const offset = -view.separation * .31;
  const brass = ctx.createLinearGradient(120, 60, 510, 530);
  brass.addColorStop(0, '#f6d79cc8');
  brass.addColorStop(.38, '#7e59458f');
  brass.addColorStop(.66, '#e8b979b5');
  brass.addColorStop(1, '#795271ac');
  ring(ctx, 236, view, offset, '#0b0c18df', 34);
  ring(ctx, 247, view, offset, brass, 3);
  ring(ctx, 232, view, offset, '#e2ba806e');
  ring(ctx, 211, view, offset, '#95764d82');
  ring(ctx, 196, view, offset, '#e2ba8045');
  for (let degree = 0; degree < 360; degree += 30) {
    ring(ctx, 252, view, offset, '#d6b68b8d', 1.2, degree + 4, degree + 26);
  }

  for (const band of model.signBands) {
    ring(ctx, 221, view, offset, '#e8bb7d9e', 12, band * 30 + 2, (band + 1) * 30 - 2);
  }
  for (let degree = 0; degree < 360; degree += 1) {
    const major = degree % 30 === 0;
    const decan = degree % 10 === 0;
    const start = projectLongitude(degree, major ? 210 : decan ? 218 : degree % 5 === 0 ? 225 : 232, view, offset);
    const end = projectLongitude(degree, 237, view, offset);
    line(ctx, [start, end], major ? '#eac891' : decan ? '#d8ad72d0' : '#bf9b6859', decan ? 1.4 : .7);
  }
  ctx.font = '17px serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f7d9a5';
  for (const [index, sign] of zodiac.entries()) {
    const { x, y } = projectLongitude(index * 30 + 15, 219, view, offset);
    ctx.save();
    ctx.translate(x, y);
    dot(ctx, { x: 0, y: 0 }, 10, '#131722');
    if (typeof Path2D === 'function') {
      ctx.scale(.75, .75);
      ctx.translate(-12, -12);
      ctx.strokeStyle = '#ffe4af';
      ctx.lineWidth = 1.9;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke(new Path2D(zodiacEngravings[sign]));
    } else {
      ctx.fillStyle = '#ffe4af';
      ctx.fillText(String.fromCodePoint(0x2648 + index) + '\uFE0E', 0, 0);
    }
    ctx.restore();
  }
  ctx.font = '9px sans-serif';
  ctx.fillStyle = '#e5c99ab8';
  for (let degree = 0; degree < 360; degree += 10) {
    const mark = projectLongitude(degree + 1.5, 242, view, offset);
    ctx.fillText(String(degree % 30) + '°', mark.x, mark.y);
  }
}

// Before intake, show the instrument without implying any personal placements.
export function drawOpeningWheel(canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const view = { rotation: -90, tilt: 0, separation: 0 };
  ctx.setTransform(canvas.width / size, 0, 0, canvas.height / size, 0, 0);
  drawHousing(ctx);
  drawNatalRing(ctx, { signBands: [] }, view);
}

function drawAspects(ctx, model, view, selected) {
  const offset = 0;
  const points = new Map(model.points.map(({ body, longitude }) =>
    [body, projectLongitude(longitude, 160, view, offset)]));
  ring(ctx, 161, view, offset, '#5ecbbd52', 3);
  ring(ctx, 157, view, offset, '#a5e9d65e', .75);
  for (const aspect of model.aspects) {
    const active = selected?.id === aspect.id || selected?.aspectIds?.includes(aspect.id) || aspect.bodies.includes(selected?.body);
    const color = selected?.kind === 'pattern' && active ? '#ffe0a1' : aspectColors[aspect.type] ?? '#b5d6ca';
    const endpoints = aspect.bodies.map((body) => points.get(body));
    line(ctx, endpoints, color + (active ? '3f' : '17'), active ? 8 : 3);
    line(ctx, endpoints, color + (active ? 'fa' : ['pattern','aspect'].includes(selected?.kind) ? '35' : '8b'), active ? 2.7 : 1.15);
    if (active) {
      for (const point of endpoints) {
        dot(ctx, point, 7, color + '30');
        dot(ctx, point, 3.2, color);
      }
    }
  }
  for (const point of points.values()) dot(ctx, point, 2.4, '#91d3c9ad');
}

function drawImprint(ctx, model, view) {
  const offset = view.separation * .4;
  ring(ctx, 124, view, offset, '#a78fbe63', 1);
  ring(ctx, 117, view, offset, '#ead2ae6a');
  ring(ctx, 97, view, offset, '#dcb5814c');
  for (const radius of [42, 52, 65, 81]) {
    ring(ctx, radius, view, offset, '#e7be7f75', .75);
  }
  // The inner polygons are an artistic echo of the calculated angular order.
  const angles = model.points.map(({ longitude }) => longitude).sort((a, b) => a - b);
  for (const band of model.signBands) {
    ring(ctx, 110, view, offset, '#edd3a297', 3, band * 30 + 3, (band + 1) * 30 - 3);
  }
  if (angles.length > 1) {
    for (const [radius, shift, color] of [[112, 0, '#f6d6a490'], [94, 180, '#bca6d779']]) {
      line(ctx, angles.map((angle) => projectLongitude(angle + shift, radius, view, offset)), color, 1.25, true);
    }
  }
  const point = { x: center, y: center + offset };
  const halo = ctx.createRadialGradient(point.x, point.y, 0, point.x, point.y, 52);
  halo.addColorStop(0, '#b6fbff');
  halo.addColorStop(.22, '#56dced79');
  halo.addColorStop(1, '#2dbee600');
  dot(ctx, point, 52, halo);
  const diamond = [0, 90, 180, 270].map((angle) => projectLongitude(angle, 18, view, offset));
  line(ctx, diamond, '#efd2a78c', 1, true);
  dot(ctx, point, 6, '#76e6f699');
  dot(ctx, point, 3.4, '#e1fcff');
}

const badgeRadius = 16;
const lanes = [166, 131, 96, 61];
const nudges = [0, -12, 12, -24, 24, -36, 36, -48, 48, -60, 60];

export function getPlanetMarkers(points, view) {
  // Project a fixed badge arrangement when exploring. Switching lanes during
  // rotation makes a crowded planet jump away from the user's finger.
  if (view.exploring) {
    const baseline = getPlanetMarkers(points, { ...view, exploring:false, rotation:0, tilt:0 });
    const cos = Math.cos(view.rotation * rad), sin = Math.sin(view.rotation * rad);
    const pitch = Math.cos(view.tilt * rad);
    for (const marker of baseline) {
      const x = marker.badge.x-center, y = marker.badge.y-center;
      marker.anchor = projectLongitude(marker.item.longitude,192,view);
      marker.badge = { x:center+x*cos-y*sin, y:center+(x*sin+y*cos)*pitch };
    }
    // Only displace the badges, never the measured anchors.
    for (let pass=0; pass<16; pass++) {
      let moved=false;
      for (let i=0;i<baseline.length;i++) for (let j=0;j<i;j++) {
        const a=baseline[i].badge, b=baseline[j].badge;
        const dx=b.x-a.x, dy=b.y-a.y, d=Math.hypot(dx,dy);
        if (!d || d>=34) continue;
        const shift=(34-d)/(2*d);
        a.x-=dx*shift; a.y-=dy*shift; b.x+=dx*shift; b.y+=dy*shift;
        moved=true;
      }
      if (!moved) break;
    }
    return baseline;
  }
  const offset = -view.separation * .31;
  const markers = [];
  for (const item of points) {
    const anchor = projectLongitude(item.longitude, 192, view, offset);
    const candidates = nudges.flatMap((nudge) =>
      lanes.map((lane) => {
        const badge = projectLongitude(item.longitude + nudge, lane, view, offset);
        const clearance = Math.min(...markers.map((marker) => Math.hypot(badge.x - marker.badge.x, badge.y - marker.badge.y)));
        return { badge, clearance };
      }));
    const { badge } = candidates.find(({ clearance }) => clearance >= badgeRadius * 2 + 3)
      ?? candidates.reduce((best, candidate) => candidate.clearance > best.clearance ? candidate : best);
    markers.push({ item, anchor, badge });
  }
  return markers;
}

function drawPlanetGlyph(ctx, Path, item, badge, color) {
  ctx.save();
  ctx.translate(badge.x - 10.2, badge.y - 10.2);
  ctx.scale(.85, .85);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 2;
  ctx.strokeStyle = color;
  ctx.stroke(new Path(planetGlyphs[item.body]));
  if (item.body === 'Sun') dot(ctx, { x: 12, y: 12 }, 1.55, color);
  ctx.restore();
}

function drawPlanetNodes(ctx, markers, selected, Path) {
  for (const { item, anchor, badge } of markers) {
    const active = selected?.id === item.id || selected?.bodies?.includes(item.body);
    const color = planetColors[item.body] ?? '#ffe3b5';
    line(ctx, [anchor, badge], color + (active ? 'ed' : '79'), active ? 1.7 : .95);
    dot(ctx, anchor, 6.6, '#0c0d1b');
    dot(ctx, anchor, active ? 4.5 : 3.1, color);
    dot(ctx, anchor, 1.15, '#fff4df');
  }
  for (const { item, badge } of markers) {
    const active = selected?.id === item.id || selected?.bodies?.includes(item.body);
    const color = planetColors[item.body] ?? '#ffe3b5';
    if (active) {
      ctx.save();
      ctx.shadowBlur = 16;
      ctx.shadowColor = color;
      dot(ctx, badge, badgeRadius + 2, color);
      ctx.restore();
    }
    dot(ctx, badge, badgeRadius, color + (active ? 'ff' : 'ad'));
    dot(ctx, badge, badgeRadius - 1.2, '#111321');
    dot(ctx, badge, badgeRadius - 3.5, '#1e2033');
    if (Path && planetGlyphs[item.body]) drawPlanetGlyph(ctx, Path, item, badge, color);
    else {
      ctx.font = '600 14px Georgia, serif';
      ctx.fillStyle = color;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(item.body.slice(0, 2), badge.x, badge.y + 1);
    }
  }
}

const houseThemes = ['self-presentation and beginnings', 'resources and values', 'learning and everyday communication',
  'home and roots', 'creativity and pleasure', 'daily work and routines', 'one-to-one relationships',
  'shared resources and vulnerability', 'belief and exploration', 'public life and responsibility',
  'friendship and community', 'solitude and what is kept private'];
const planetThemes = {
  Sun: 'direction and intentional expression', Moon: 'feelings and habits', Mercury: 'thinking and communication',
  Venus: 'affection and values', Mars: 'initiative and assertion', Jupiter: 'growth and exploration',
  Saturn: 'limits and responsibilities', Uranus: 'change and independence', Neptune: 'imagination and ideals',
  Pluto: 'power, loss, and renewal',
};
const aspectThemes = {
  conjunction: 'a close coupling between the two symbolic functions',
  sextile: 'an opportunity to put two capacities to work together',
  square: 'a tension that may call for adjustment',
  trine: 'an ease that may become available through practice',
  opposition: 'a polarity that may be held in balance',
};
const degrees = (value) => (Math.floor(value * 10) / 10).toFixed(1) + '°';

export function describeChartPoint(fact, model, { includeConnections = true } = {}) {
  if (fact.kind === 'sign') {
    const members = model.placements.filter((item) => item.sign === fact.sign);
    return members.length ? 'Placements in ' + fact.sign + ' · ' + members.map((item) => item.body).join(', ') +
      '. Choose a planet in the chart detail menu for its individual reading.' : 'No calculated placements in this sign.';
  }
  if (fact.kind === 'pattern') {
    return fact.description + '\n\n' + (fact.aspectIds.length
      ? 'Gold lines and bright planet markers identify the placements and aspects in this pattern.'
      : (fact.sign ? 'The illuminated band identifies the common sign.' : 'Bright planet markers identify the shared concentration.') + (fact.house ? ' A house label marks the shared Whole Sign house.' : ''));
  }
  if (fact.kind === 'placement') {
    const measured = fact.degree === undefined
      ? 'Sign stayed stable across the local birth date. Exact degree is unavailable.'
      : degrees(fact.degree) + ' within ' + fact.sign + (fact.house ? ' · House ' + fact.house : '') + '.';
    const house = fact.house ? ' In this chart, House ' + fact.house + ' offers a lens on ' + houseThemes[fact.house - 1] + '.' : '';
    const related = includeConnections ? model.aspects.filter(({ bodies }) => bodies.includes(fact.body)) : [];
    const aspects = related.length ? '\n\nMajor aspects: ' +
      related.map((item) => item.label + ' (' + item.orb.toFixed(1) + '° orb)').join(' · ') + '.' : '';
    return measured + '\n\nTraditional symbolism associates ' + fact.body + ' with ' + planetThemes[fact.body] + '.' + house + aspects;
  }
  if (fact.kind === 'aspect') {
    const members = fact.bodies.map((body) => model.placements.find((placement) => placement.body === body));
    const positions = members.map((placement) => placement.label + ' ' + degrees(placement.degree));
    return positions.join(' · ') + '\n' + fact.orb.toFixed(2) + '° from an exact ' + fact.type +
      '.\n\nTraditional symbolism reads this as ' + aspectThemes[fact.type] + ', here linking ' +
      fact.bodies.map((body) => planetThemes[body]).join(' with ') + '.';
  }
  if (fact.kind === 'house') {
    const occupants = model.placements.filter((placement) => placement.house === fact.number);
    return 'Whole Sign house covering ' + fact.sign + '. ' + (occupants.length
      ? 'Placements here: ' + occupants.map(({ body }) => body).join(', ') + '.'
      : 'No listed planets are placed here.') +
      '\n\nTraditionally, this house is a lens on ' + houseThemes[fact.number - 1] + '.';
  }
  if (fact.kind === 'node-axis') return fact.description;
  return degrees(fact.degree) + ' within ' + fact.sign + '. ' + fact.description;
}

function drawChartSectors(ctx, sectors, view, selected) {
  const offset = -view.separation * .31;
  for (const item of sectors) {
    if (item.kind === 'house') {
      const active = item.id === selected?.id || (['pattern', 'placement'].includes(selected?.kind) && selected.house === item.number);
      const color = active ? '#fff1c4' : '#d5b681bc';
      ring(ctx, 200, view, offset, active ? '#f4cf9480' : '#97784e45', active ? 7 : 1,
        item.longitude + 1, item.longitude + 29);
      drawChartTag(ctx, projectLongitude(item.longitude + 15, 203, view, offset), item.number, color, '600 11px sans-serif');
    } else if (!item.derivedFrom) {
      const mark = projectLongitude(item.longitude, 255, view, offset);
      drawChartTag(ctx, mark, item.id === 'ascendant' ? 'ASC' : 'MC', '#f4d9a5', '700 9px sans-serif');
    }
  }
}

function drawChartTag(ctx, point, text, color, font) {
  dot(ctx, point, 9, '#111321ed');
  ctx.fillStyle = color;
  ctx.font = font;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, point.x, point.y);
}

function segmentDistance(point, a, b) {
  const x = b.x - a.x;
  const y = b.y - a.y;
  const lengthSquared = x * x + y * y;
  const t = lengthSquared ? Math.max(0, Math.min(1, ((point.x - a.x) * x + (point.y - a.y) * y) / lengthSquared)) : 0;
  return Math.hypot(point.x - a.x - x * t, point.y - a.y - y * t);
}

export function chartPointAt(point, model, sectors, view) {
  const offset = -view.separation * .31;
  const markers = getPlanetMarkers(model.points, view);
  // In a crowded chart, select the nearest visible badge, not the first one in catalog order.
  function nearestMarker(key, limit) {
    let closest, distance = limit;
    for (const marker of markers) {
      const gap = Math.hypot(point.x - marker[key].x, point.y - marker[key].y);
      if (gap <= limit && (!closest || gap < distance)) { closest = marker; distance = gap; }
    }
    return closest?.item;
  }
  const planet = nearestMarker('badge', 18) ?? nearestMarker('anchor', 8);
  if (planet) return planet;
  for (const item of sectors.filter(({ kind, derivedFrom }) => kind === 'angle' && !derivedFrom)) {
    const marker = projectLongitude(item.longitude, 255, view, offset);
    if (Math.hypot(point.x - marker.x, point.y - marker.y) <= 12) return item;
  }
  const rx = point.x - center;
  const ry = (point.y - center - offset) / Math.cos(view.tilt * rad);
  const radius = Math.hypot(rx, ry);
  const angle = ((((Math.atan2(ry, rx) / rad + 90 - view.rotation) * (view.direction ?? 1)) % 360) + 360) % 360;
  if (radius >= 213 && radius <= 248) return model.signs[Math.floor(angle / 30)];
  if (Math.abs(radius - 202) <= 10) {
    const house = sectors.find(({ kind, longitude }) => kind === 'house' && angle >= longitude && angle < longitude + 30);
    if (house) return house;
  }
  if (view.aspects > .2) {
    const map = new Map(model.points.map(({ body, longitude }) => [body, projectLongitude(longitude, 160, view)]));
    let nearest;
    let distance = 8;
    for (const aspect of model.aspects) {
      const gap = segmentDistance(point, ...aspect.bodies.map((body) => map.get(body)));
      if (gap < distance) {
        nearest = aspect;
        distance = gap;
      }
    }
    return nearest;
  }
}

export function planChronosphere(chart, result) {
  const model = getChronosphereGeometry(chart);
  const reading = result.status === 'ready' ? result.reading : null;
  const path = reading?.path;
  const themes = reading?.themes ?? [];
  const theme = themes.find(({ focusId }) => focusId === path?.coreId) ?? themes[0];
  const integration = themes.find(({ focusId }) => focusId === path?.integrationId);
  const pattern = chart.facts.find(({ kind, id }) => kind === 'pattern' && id === theme?.focusId);
  const cited = new Set(theme?.evidenceReferences);
  const focus = model.placements.find(({ id }) => id === pattern?.apexId || id === theme?.focusId) ??
    model.placements.find(({ id }) => cited.has(id)) ?? model.placements[0];
  const attention = (aspect) => Number(cited.has(aspect.id)) * 2 + Number(aspect.bodies.includes(focus?.body));
  const aspect = path ? model.aspects.find(({ id }) => id === path.connectionId) :
    [...model.aspects].sort((a, b) => attention(b) - attention(a) || a.orb - b.orb)[0];
  // Whole Sign houses start at the rising sign boundary, not at the exact ASC.
  // Lock that first boundary at nine o'clock and advance ecliptic longitude
  // counterclockwise, using the same projection for every measured layer.
  const firstHouse = chart.facts.find(f => f.kind === 'house' && f.number === 1 && Number.isFinite(f.longitude));
  const view = { rotation: firstHouse ? firstHouse.longitude - 90 : 0, direction: firstHouse ? -1 : 1,
    tilt: 0, separation: 0, aspects: model.aspects.length ? 1 : 0, imprint: 0 };
  const phases = [{
    title: 'Natal foundation',
    detail: model.signBands.length
      ? 'The gold arcs show signs that stayed stable across the local birth date. The exact positions are uncertain without a birth time.'
      : pattern ? pattern.label + ' comes forward on the engraved birth ring.'
        : focus ? focus.label + ' comes forward on the engraved birth ring.' : 'The engraved ring holds the available birth-chart geometry.',
    compassFocusId: theme?.focusId,
    selected: pattern ?? focus, view,
  }];
  if (aspect) {
    phases.push({
      title: 'Aspect geometry',
      detail: aspect.label + ' · ' + aspect.orb.toFixed(1) + '° orb. The illuminated line connects the two calculated positions.',
      compassFocusId: aspect.id,
      selected: aspect, view,
    });
  }
  phases.push({
    title: 'Celestial Imprint',
    detail: 'The inner engraving is an artistic pattern derived from this chart.',
    compassFocusId: integration?.focusId,
    view: { ...view, imprint: 1 },
  });
  return { model, phases, cited };
}

export function planetSequence(placement, aspects, patterns) {
  const includesPlanet = fact => fact.bodies.includes(placement.body);
  const connections = aspects.filter(includesPlanet).sort((a, b) => a.orb - b.orb || a.id.localeCompare(b.id));
  return [placement, ...connections, ...patterns.filter(includesPlanet)];
}

export function connectionAngle(value) {
  if (value > 0 && value < 1 / 60) return '<1′';
  const minutes = Math.round(value * 60);
  return Math.floor(minutes / 60) + '°' + String(minutes % 60).padStart(2, '0') + '′';
}

export function connectionMeasurement(fact, points, aspectOrbs) {
  // Exact angles are shared by the major aspects. Only the natal chart supplies its own limits.
  const exact = transitTargets[fact.type];
  const longitudes = fact.bodies.map(body => points.find(point => point.body === body)?.longitude);
  if (!Number.isFinite(exact) || !longitudes.every(lon => Number.isFinite(lon) && lon >= 0 && lon < 360)) return null;
  const separation = shortestSeparation(...longitudes);
  if (Math.abs(separation - exact) !== fact.orb) return null;
  const limit = aspectOrbs?.[fact.type];
  return { separation, exact, orb: fact.orb, limit: Number.isFinite(limit) && limit >= 0 ? limit : null };
}

// A standalone placement is the planet itself: no aspect lines or artistic
// connection geometry until the user advances to an actual chart relationship.
export function inspectionView(view, inspected) {
  return ['placement', 'node-axis'].includes(inspected?.kind) ? { ...view, aspects: 0, imprint: 0 } : view;
}

// All coordinates below are in the wheel's logical 600 x 600 plane.
// Never write camera state to the chart, the selected fact, or a saved profile.
const limit = (value, min, max) => Math.min(max, Math.max(min, value));
const homeCamera = () => ({ spin: 0, tilt: 28, zoom: 1, x: 0, y: 0 });
export function cameraPoint(p, camera) {
  if (!camera) return p;
  return { x: center + (p.x - center - camera.x) / camera.zoom,
    y: center + (p.y - center - camera.y) / camera.zoom };
}
export function pinchCamera(camera, from, to, factor) {
  const zoom = limit(camera.zoom * factor, 1, 4);
  const anchor = cameraPoint(from, camera);
  const edge = center * (zoom - 1);
  const shift = key => limit(to[key] - center - (anchor[key] - center) * zoom, -edge, edge);
  const x=shift('x'), y=shift('y');
  const ratio=Math.min(1,edge/(Math.hypot(x,y)||1));
  return { ...camera, zoom, x:x*ratio, y:y*ratio };
}

export function wheelCamera(canvas, bar, win, listen, repaint, choose) {
  const flat = bar.querySelector('[data-flat]');
  const tip = bar.querySelector('[data-camera-tip]');
  const pointers = new Map();
  const mid = (a,b) => ({ x:(a.x+b.x)/2, y:(a.y+b.y)/2 });
  const gap = (a,b) => Math.hypot(a.x-b.x, a.y-b.y);
  const origin = { x:center, y:center };
  let camera = homeCamera(), drag, frame;
  function refresh(next) {
    camera = next;
    if (!frame) frame = win.requestAnimationFrame(() => {
      frame = null;
      repaint();
    });
  }
  function cancel() {
    pointers.clear();
    drag = null;
  }
  function mode(locked) {
    cancel();
    flat.setAttribute('aria-pressed', String(locked));
    tip.textContent = locked ? 'Pinch to zoom · Two fingers pan' : 'Drag to turn or tilt · Pinch to zoom';
    camera = locked ? { ...homeCamera(), tilt:0, locked:true } : homeCamera();
  }
  // Set the initial pose before the first paint. Do not move focus or scroll.
  mode(false);
  canvas.classList.add('wheel-exploring');
  canvas.tabIndex = 0;
  function setFlat(locked) {
    mode(locked);
    repaint();
  }
  listen(flat, 'click', () => setFlat(!camera.locked));
  listen(bar.querySelector('[data-view-reset]'), 'click', () => setFlat(false));
  const zoom = factor => refresh(pinchCamera(camera, origin, origin, factor));
  listen(canvas, 'keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const step = { ArrowLeft:[-1,0], ArrowRight:[1,0], ArrowUp:[0,-1], ArrowDown:[0,1] }[e.key];
    if (step) {
      const [x,y] = step;
      if (e.shiftKey) refresh(pinchCamera(camera, origin, { x:center+32*x, y:center+32*y }, 1));
      else if (!camera.locked) refresh({ ...camera, spin:camera.spin+8*x, tilt:limit(camera.tilt-6*y,0,50) });
    } else if (e.key === 'Home') setFlat(false);
    else if (e.key === 'Escape') { setFlat(true); flat.focus({preventScroll:true}); }
    else if (e.key === '+' || e.key === '=') zoom(1.3);
    else if (e.key === '-') zoom(1/1.3);
    else return;
    e.preventDefault();
  });
  function point(e) {
    const box = canvas.getBoundingClientRect();
    if (!box.width || !box.height) return null;
    const scale = size / box.height;
    return { x:center + (e.clientX - box.left - box.width / 2) * scale,
      y:(e.clientY - box.top) * scale };
  }
  // Pointer-up owns taps in both modes, never a synthesized second click.
  listen(canvas, 'pointerdown', e => {
    if (e.button !== 0 || pointers.size >= 2) return;
    const p = point(e);
    if (!p) return;
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, p);
    const [a,b] = pointers.values();
    const local = cameraPoint(a,camera);
    const dx = local.x-center, dy = (local.y-center)/Math.cos(camera.tilt*rad);
    drag = { camera, a, b, rim:Math.hypot(dx,dy)>198, angle:Math.atan2(dy,dx),
      tap:!b, threshold:6*size/canvas.getBoundingClientRect().height };
  });
  listen(canvas, 'pointermove', e => {
    if (!drag || !pointers.has(e.pointerId)) return;
    const p=point(e);
    if (!p) return cancel();
    pointers.set(e.pointerId,p);
    const [a,b]=pointers.values(), start=drag.camera;
    if (b) {
      refresh(pinchCamera(start,mid(drag.a,drag.b),mid(a,b),gap(a,b)/Math.max(1,gap(drag.a,drag.b))));
      return;
    }
    if (drag.tap && gap(a,drag.a)<drag.threshold) return;
    drag.tap=false;
    if (start.locked) return;
    if (drag.rim) {
      const local=cameraPoint(a,start);
      const dx=local.x-center,dy=(local.y-center)/Math.cos(start.tilt*rad);
      if (Math.hypot(dx,dy)<48) return;
      refresh({ ...start,spin:start.spin+(Math.atan2(dy,dx)-drag.angle)/rad });
    } else {
      refresh({ ...start,spin:start.spin+(a.x-drag.a.x)*.30,
        tilt:limit(start.tilt-(a.y-drag.a.y)*.18,0,50) });
    }
  });
  function finish(e) {
    if (!pointers.has(e.pointerId)) return;
    const p=point(e), tap=drag?.tap && e.type==='pointerup' && p && gap(p,drag.a)<drag.threshold;
    // A remaining finger must lift before it can drag or select again.
    cancel();
    if (tap) { repaint(); choose(cameraPoint(p,camera)); }
  }
  for (const name of ['pointerup','pointercancel','lostpointercapture']) listen(canvas,name,finish);
  listen(win,'resize',cancel);
  listen(win,'blur',cancel);
  return {
    get pose() { return camera; },
    destroy() {
      cancel();
      if (frame) win.cancelAnimationFrame(frame);
      canvas.classList.remove('wheel-exploring');
      canvas.removeAttribute('tabindex');
      flat.setAttribute('aria-pressed','false');
    }
  };
}

export function mountChronosphere(root, chart, result, { onCompassFocus, axisLessonEntry, axisEvidence } = {}) {
  const { model, phases } = planChronosphere(chart, result);
  const sectors = chart.facts.filter(({ kind }) => kind === 'house' || kind === 'angle');
  const patterns = chart.facts.filter(({ kind }) => kind === 'pattern');
  const axes = chart.facts.filter(({ kind }) => kind === 'node-axis');
  const facts = [...patterns, ...model.placements, ...sectors, ...axes, ...model.aspects, ...model.signs];
  const themes = result.status === 'ready' ? result.reading.themes : [];
  const pointControl = root.querySelector('[data-chronosphere-point]');
  const byId = new Map(facts.map((item) => [item.id, item]));
  const doc = root.ownerDocument;
  pointControl.replaceChildren(new doc.defaultView.Option('Choose a pattern, planet, aspect, house, angle, or lunar node axis', ''));
  for (const [label, list] of [['Chart patterns', patterns], ['Planets', model.placements], ['Houses and angles', sectors], ['Lunar nodes', axes], ['Aspects', model.aspects], ['Zodiac signs', model.signs]]) {
    if (!list.length) continue;
    const group = doc.createElement('optgroup');
    group.label = label;
    group.append(...list.map(({ label: text, id }) => new doc.defaultView.Option(text, id)));
    pointControl.append(group);
  }
  const canvas = root.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const controls = root.querySelector('[data-chronosphere-controls]');
  const heading = root.querySelector('[data-chronosphere-phase]');
  const detail = root.querySelector('[data-chronosphere-detail]');
  const readingLink = root.querySelector('[data-chronosphere-reading]');
  const play = root.querySelector('[data-chronosphere-play]');
  const download = root.querySelector('[data-chronosphere-download]');
  const win = root.ownerDocument.defaultView;
  const backdrop = ctx ? new win.Image() : null;
  const abort = new win.AbortController();
  const listen = (element, event, handler) => element.addEventListener(event, handler, { signal: abort.signal });
  let still = 0;
  let sequence = [];
  let sequenceIndex = 0;
  const nextPlanetReading = root.querySelector('[data-planet-next]');
  const returnPlanetReading = root.querySelector('[data-planet-return]');
  const selectionLabel = root.querySelector('[data-chronosphere-selection]');
  const openDetail = root.querySelector('[data-chronosphere-open-detail]');
  const backToWheel = root.querySelector('[data-chronosphere-back-wheel]');
  const connectionsToggle = root.querySelector('[data-connections-toggle]');
  const connectionsPanel = root.querySelector('#planet-connections');
  const connectionsTitle = root.querySelector('#planet-connections-title');
  const connectionsClose = root.querySelector('[data-connections-close]');
  const connectionPairs = root.querySelector('[data-connection-pairs]');
  const connectionEvidence = root.querySelector('[data-connection-evidence]');
  const connectionsEmpty = root.querySelector('[data-connections-empty]');
  let connectionsAnchor;
  let inspected;
  let displayedView;
  let compassFocus;

  const bar = root.querySelector('[data-wheel-camera]');
  const explorer = ctx && bar && model.points.length
    ? wheelCamera(canvas, bar, win, listen, repaint, choosePoint) : null;
  if (bar) bar.hidden = !explorer;

  const observer = explorer && win.ResizeObserver ? new win.ResizeObserver(repaint) : null;
  observer?.observe(canvas);

  function paint(target, context, view, selected, camera, viewportWidth = size) {
    const scaleX = target.width / viewportWidth;
    context.setTransform(scaleX, 0, 0, target.height / size, (target.width - size * scaleX) / 2, 0);
    drawBackground(context, backdrop, viewportWidth);
    if (camera && camera.zoom !== 1) {
      context.translate(center + camera.x, center + camera.y);
      context.scale(camera.zoom, camera.zoom);
      context.translate(-center, -center);
    }
    if (!camera || camera.zoom === 1) drawHousing(context);
    for (const [opacity, layer] of [[view.imprint, drawImprint], [1, drawNatalRing], [view.aspects, drawAspects]]) {
      if (!opacity) continue;
      context.save();
      context.globalAlpha = opacity;
      layer(context, model, view, selected);
      context.restore();
    }
    if (['pattern', 'sign', 'placement'].includes(selected?.kind) && selected.sign) {
      const index = zodiac.indexOf(selected.sign);
      if (index >= 0) ring(context, 222, view, -view.separation * .31, '#f1ca7b97', 7, index * 30 + 2, index * 30 + 28);
    }
    drawChartSectors(context, sectors, view, selected);
    const markers = selected?.kind === 'node-axis' && model.points.length &&
      nodeEnds.every(({ key }) => Number.isFinite(selected[key]?.longitude))
      ? nodeEnds.map(({ key, glyph }) => ({ longitude: selected[key].longitude, glyph }))
      : axisEvidence?.get(selected?.id)?.markers;
    if (markers) {
      // Endpoints sit on the measured bearings just inside the zodiac band.
      // Glyphs share those bearings inside the innermost planet badge lane.
      const anchors = markers.map(({ longitude }) => projectLongitude(longitude, 194, view));
      context.save();
      context.setLineDash([4, 4]);
      line(context, anchors, '#f4d9a5', 1.6);
      context.restore();
      markers.forEach(({ longitude, glyph }, i) => {
        dot(context, anchors[i], 3, '#fff1c4');
        const font = selected.kind === 'angle' ? '700 9px sans-serif' : '15px serif';
        drawChartTag(context, projectLongitude(longitude, 33, view), glyph, '#fff1c4', font);
      });
    }
    drawPlanetNodes(context, getPlanetMarkers(model.points, view), selected, win.Path2D);
  }

  function repaint() {
    const phase = phases[still];
    const camera = explorer?.pose;
    const base = inspectionView(phase.view, inspected);
    displayedView = camera && !camera.locked ? { ...base, rotation:base.rotation+camera.spin, tilt:camera.tilt, exploring:true } : base;
    if (!ctx) return;
    const zoomed = camera?.zoom > 1;
    canvas.classList.toggle('wheel-zoomed', zoomed);
    let viewportWidth = size;
    if (zoomed) {
      // Widen symmetrically around the original wheel without changing its scale.
      const box = canvas.getBoundingClientRect();
      if (box.height) viewportWidth = size * box.width / box.height;
    }
    const pixels = Math.round(canvas.height * viewportWidth / size);
    if (canvas.width !== pixels) canvas.width = pixels;
    paint(canvas, ctx, displayedView, inspected ?? phase.selected, camera, viewportWidth);
  }

  function append(parent, tag, text) {
    const node = doc.createElement(tag);
    node.textContent = text;
    parent.append(node);
    return node;
  }

  function showConnections(open, returnFocus = false) {
    connectionsPanel.hidden = !open;
    connectionsToggle.setAttribute('aria-expanded', String(open));
    if (returnFocus) connectionsToggle.focus({ preventScroll: true });
  }

  function renderConnections() {
    const anchor = sequence[0]?.body;
    if (anchor !== connectionsAnchor) {
      connectionsAnchor = anchor;
      connectionsToggle.hidden = !anchor;
      showConnections(false);
      connectionPairs.replaceChildren();
      connectionsTitle.textContent = anchor ? anchor + ' connections' : '';
      const pairs = sequence.filter(({ kind }) => kind === 'aspect');
      for (const fact of pairs) {
        const row = append(append(connectionPairs, 'li', ''), 'button', '');
        row.type = 'button';
        row.dataset.connectionId = fact.id;
        append(row, 'span', fact.label);
        append(row, 'span', connectionAngle(fact.orb) + ' orb');
      }
      connectionsEmpty.hidden = pairs.length > 0;
      connectionsEmpty.textContent = chart.birthTimeKnown
        ? 'No calculated aspect pairs for this planet.'
        : 'Aspect pairs are unavailable without a known birth time.';
    }
    if (connectionsPanel.hidden) return;
    for (const row of connectionPairs.querySelectorAll('button')) {
      if (row.dataset.connectionId === inspected?.id) row.setAttribute('aria-current', 'true');
      else row.removeAttribute('aria-current');
    }
    const measurement = inspected?.kind === 'aspect'
      ? connectionMeasurement(inspected, model.points, chart.calculation?.aspectOrbs) : null;
    let evidence = '';
    if (measurement) {
      const { separation, exact, orb, limit } = measurement;
      const figures = connectionAngle(separation) + ' apart · ' + connectionAngle(exact) +
        ' exact · ' + connectionAngle(orb) + ' from exact.';
      const boundary = limit !== null && orb <= limit
        ? ' This chart allows up to ' + connectionAngle(limit) + ' for a ' + inspected.type + '.' : '';
      const explanation = orb === 0
        ? ' This pair sits at the exact ' + inspected.type + ' angle.'
        : limit !== null && orb === limit ? ' This pair sits at the allowed boundary.'
        : ' The orb is how far the pair is from an exact ' + inspected.type + '.';
      evidence = figures + explanation + boundary;
    }
    if (connectionEvidence.textContent !== evidence) {
      connectionEvidence.replaceChildren();
      if (evidence) append(connectionEvidence, 'p', evidence);
    }
  }

  function render() {
    const phase = phases[still];
    const selected = inspected ?? phase.selected;
    repaint();
    const title = inspected?.kind === 'placement' && inspected.house
      ? inspected.label + ' · House ' + inspected.house : inspected?.label ?? phase.title;
    const placementSelected = inspected?.kind === 'placement';
    const description = inspected ? describeChartPoint(inspected, model, { includeConnections: !placementSelected }) : phase.detail;
    if (heading.textContent !== title) heading.textContent = title;
    // The plaque occupies a stable space beside the wheel. Selection never moves
    // focus or scrolls the instrument; only the explicit reading action does.
    const angle = axisEvidence?.get(inspected?.id);
    const plaque = angle?.markers ? angle.endpoints.join(' · ') : inspected?.kind === 'node-axis' ? nodeEnds.map(({ key, glyph, label }) =>
      glyph + ' ' + label + ' in ' + inspected[key].sign).join(' · ') : sequence.length > 1 ? title + ' · ' + (sequenceIndex + 1) + '/' + sequence.length : title;
    if (selectionLabel.textContent !== plaque) selectionLabel.textContent = plaque;
    openDetail.setAttribute('aria-label', 'Read detail: ' + title);
    renderConnections();
    const direct = themes.find(({ focusId }) => focusId === selected?.id);
    const related = direct ?? themes.find(({ evidenceReferences }) => evidenceReferences.includes(selected?.id));
    const article = inspected && (placementSelected || (result.status === 'ready' && (direct || inspected.kind === 'sign')))
      ? pointReading(inspected, model, sectors, direct, { includeConnections: !placementSelected, chart }) : null;
    const hasConnections = sequence.length > 1;
    nextPlanetReading.hidden = !hasConnections || sequenceIndex === sequence.length - 1;
    returnPlanetReading.hidden = !hasConnections || sequenceIndex === 0;
    if (hasConnections) {
      const body = sequence[0].body;
      nextPlanetReading.textContent = sequenceIndex === 0
        ? 'Explore ' + body + '’s aspects and patterns (' + (sequence.length - 1) + ')'
        : 'Next chart link · ' + (sequenceIndex + 1) + ' of ' + (sequence.length - 1);
      returnPlanetReading.textContent = 'Return to ' + body + ' placement';
    }
    detail.replaceChildren();
    if (article) {
      if (placementSelected) {
        const measured = inspected.degree === undefined
          ? 'Stable sign · exact degree and house unavailable without a confirmed birth time'
          : degrees(inspected.degree) + ' in ' + inspected.sign + (inspected.house ? ' · House ' + inspected.house : ' · House unavailable');
        append(detail, 'p', measured).className = 'eyebrow';
      }
      if(inspected.kind==='aspect'&&article.narrativeEvidence)append(detail,'p','Measured '+inspected.type+' · '+article.narrativeEvidence.orb+' orb').className='eyebrow';
      if (placementSelected && article.placementSections) {
        for (const { title, paragraphs } of article.placementSections) {
          const section = append(detail, 'section', '');
          section.className = 'placement-reading-section';
          append(section, 'h5', title);
          for (const paragraph of paragraphs) append(section, 'p', paragraph).className = 'placement-narrative';
        }
      } else if (article.narrative) {
        const narrativeClass = inspected.kind === 'aspect' ? 'aspect-narrative' :
          placementSelected ? 'placement-narrative' : inspected.kind === 'house' ? 'house-narrative' : 'axis-narrative';
        for (const paragraph of article.narrative) append(detail, 'p', paragraph).className = narrativeClass;
      }else{
        append(detail,'p',article.intro);
        for (const { title, items } of article.sections) {
        append(detail, 'h5', title);
        const list = append(detail, 'ul', '');
        for (const [label, text] of items) {
          const item = append(list, 'li', '');
          append(item, 'strong', label + '. ');
          item.append(text);
        }
      }
      }
      const evidence = append(detail, 'details', '');
      append(evidence, 'summary', 'From your chart');
      append(evidence, 'p', description);
      if(article.narrativeEvidence){
        append(evidence,'p',article.narrativeEvidence.summary);
        if(article.narrativeEvidence.convention)append(evidence,'p',article.narrativeEvidence.convention);
      }
      if(article.conventionSource){
        const source=append(evidence,'p','');
        const link=append(source,'a',article.conventionSource.label);
        link.href=article.conventionSource.url;
        link.target='_blank';
        link.rel='noopener noreferrer';
        source.append(' — '+article.conventionSource.description);
      }
      if ((inspected.id === nodeAxisId || anglePairFor(inspected.id)) && axisLessonEntry) detail.append(axisLessonEntry(inspected.id));
      if(inspected.kind==='aspect'&&!article.narrative)evidence.open=true;
    } else {
      append(detail, 'p', description);
      if (inspected && direct) {
        for (const text of [direct.revelation, direct.gift, direct.shadow]) append(detail, 'p', text);
      }
    }
    compassFocus = (inspected ? null : phase.compassFocusId) ?? related?.focusId;
    readingLink.hidden = !compassFocus;
  }

  function updatePlay() {
    play.textContent = 'Show ' + phases[(still + 1) % phases.length].title;
  }

  root.hidden = false;
  controls.hidden = false;
  canvas.hidden = !ctx;
  download.disabled = !ctx;
  if (backdrop) {
    listen(backdrop, 'load', render);
    backdrop.src = '/chronosphere-nebula.webp';
  }
  render();
  updatePlay();

  function inspect(fact, advance = false) {
    if (advance && fact && sequence[0]?.id === fact.id) {
      sequenceIndex = (sequenceIndex + 1) % sequence.length;
    } else {
      sequence = fact?.kind === 'placement' ? planetSequence(fact, model.aspects, patterns) : [];
      sequenceIndex = 0;
    }
    selectInspected(sequence[sequenceIndex] ?? fact);
  }

  function selectInspected(fact) {
    inspected = fact;
    pointControl.value = inspected?.id ?? '';
    render();
    updatePlay();
  }
  function scrollBehavior() {
    return win.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';
  }
  function revealDetail() {
    heading.focus({ preventScroll: true });
    heading.scrollIntoView({ block: 'center', behavior: scrollBehavior() });
  }
  listen(connectionsToggle, 'click', () => {
    showConnections(connectionsPanel.hidden);
    renderConnections();
  });
  listen(connectionsClose, 'click', () => showConnections(false, true));
  listen(root, 'keydown', event => {
    if (event.key !== 'Escape' || connectionsPanel.hidden ||
        (event.target !== connectionsToggle && !connectionsPanel.contains(event.target))) return;
    event.preventDefault();
    showConnections(false, true);
  });
  listen(connectionPairs, 'click', event => {
    const id = event.target.closest('[data-connection-id]')?.dataset.connectionId;
    const index = sequence.findIndex(fact => fact.kind === 'aspect' && fact.id === id);
    if (index < 0) return;
    sequenceIndex = index;
    selectInspected(sequence[index]);
  });
  listen(openDetail, 'click', revealDetail);
  listen(backToWheel, 'click', () => {
    openDetail.focus({ preventScroll: true });
    openDetail.scrollIntoView({ block: 'start', behavior: scrollBehavior() });
  });
  listen(pointControl, 'change', () => inspect(byId.get(pointControl.value)));
  listen(nextPlanetReading, 'click', () => inspect(sequence[0], true));
  listen(returnPlanetReading, 'click', () => inspect(sequence[0]));
  function choosePoint(point) {
    if (!displayedView) return;
    const fact = chartPointAt(point, model, sectors, displayedView);
    if (fact) inspect(fact, fact.kind === 'placement');
  }
  if (!explorer) listen(canvas, 'click', event => {
    const { width, height, left, top } = canvas.getBoundingClientRect();
    if (width && height) choosePoint({ x:(event.clientX-left)*size/width, y:(event.clientY-top)*size/height });
  });
  listen(readingLink, 'click', () => { if (compassFocus) onCompassFocus?.(compassFocus); });
  listen(play, 'click', () => {
    sequence = [];
    sequenceIndex = 0;
    inspected = undefined;
    pointControl.value = '';
    still = (still + 1) % phases.length;
    render();
    updatePlay();
  });

  listen(download, 'click', () => {
    const image = root.ownerDocument.createElement('canvas');
    image.width = canvas.height;
    image.height = canvas.height;
    const context = image.getContext('2d');
    if (!context) return;
    paint(image, context, phases.at(-1).view);
    image.toBlob((blob) => {
      if (!blob || abort.signal.aborted) return;
      const url = win.URL.createObjectURL(blob);
      const anchor = root.ownerDocument.createElement('a');
      anchor.href = url;
      anchor.download = 'celestial-imprint.png';
      anchor.click();
      win.setTimeout(() => win.URL.revokeObjectURL(url), 10000);
    }, 'image/png');
  });

  return () => {
    observer?.disconnect();
    explorer?.destroy();
    canvas.classList.remove('wheel-zoomed');
    showConnections(false);
    connectionsToggle.hidden = true;
    connectionPairs.replaceChildren();
    connectionEvidence.replaceChildren();
    abort.abort();
    root.hidden = true;
    heading.textContent = '';
    selectionLabel.textContent = '';
    openDetail.removeAttribute('aria-label');
    detail.textContent = '';
    readingLink.hidden = true;
    pointControl.replaceChildren();
    if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
  };
}
