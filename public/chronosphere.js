const size = 600;
const center = size / 2;
const rad = Math.PI / 180;
const zodiac = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
  'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
const planetLabels = { Sun: 'Su', Moon: 'Mo', Mercury: 'Me', Venus: 'Ve', Mars: 'Ma',
  Jupiter: 'Ju', Saturn: 'Sa', Uranus: 'Ur', Neptune: 'Ne', Pluto: 'Pl' };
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
  return { placements, points, aspects, signBands };
}

export function projectLongitude(longitude, radius, { rotation, tilt }, offset = 0) {
  const angle = (longitude + rotation - 90) * rad;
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
  const steps = Math.ceil((to - from) / 4);
  const points = Array.from({ length: steps + 1 }, (_, index) =>
    projectLongitude(from + (to - from) * index / steps, radius, view, offset));
  line(ctx, points, color, width);
}

function dot(ctx, point, radius, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(point.x, point.y, radius, 0, Math.PI * 2);
  ctx.fill();
}

function drawBackground(ctx) {
  const field = ctx.createRadialGradient(center, center - 38, 18, center, center, 375);
  field.addColorStop(0, '#27223c');
  field.addColorStop(.55, '#15192c');
  field.addColorStop(1, '#090d17');
  ctx.fillStyle = field;
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 135; i += 1) {
    const x = (i * 1759 + i * i * 619) % size;
    const y = (i * 1171 + i * i * 641) % size;
    dot(ctx, { x, y }, i % 13 === 0 ? 1.35 : .65, i % 5 === 0 ? '#e2c09085' : '#8ba4c348');
  }
}

function drawNatalRing(ctx, model, view) {
  const offset = -view.separation * .31;
  ring(ctx, 241, view, offset, '#a0805570', 2);
  ring(ctx, 232, view, offset, '#e2ba806e');
  ring(ctx, 211, view, offset, '#95764d82');
  ring(ctx, 196, view, offset, '#e2ba8045');
  for (let degree = 0; degree < 360; degree += 30) {
    ring(ctx, 250, view, offset, '#b8915f75', 2, degree + 5, degree + 25);
  }

  for (const band of model.signBands) {
    ring(ctx, 221, view, offset, '#e8bb7d9e', 12, band * 30 + 2, (band + 1) * 30 - 2);
  }
  for (let degree = 0; degree < 360; degree += 3) {
    const major = degree % 30 === 0;
    const start = projectLongitude(degree, major ? 210 : 228, view, offset);
    const end = projectLongitude(degree, 237, view, offset);
    line(ctx, [start, end], major ? '#d8ad72a8' : '#bf9b6859');
  }
  ctx.font = '15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#e7c995';
  for (const [index, sign] of zodiac.entries()) {
    const { x, y } = projectLongitude(index * 30 + 15, 219, view, offset);
    ctx.fillText(sign.slice(0, 3).toUpperCase(), x, y);
  }
}

function drawAspects(ctx, model, view, selected) {
  const offset = 0;
  const points = new Map(model.points.map(({ body, longitude }) =>
    [body, projectLongitude(longitude, 160, view, offset)]));
  ring(ctx, 160, view, offset, '#83d6ca48');
  for (const aspect of model.aspects) {
    const active = selected?.id === aspect.id || aspect.bodies.includes(selected?.body);
    const color = aspectColors[aspect.type] ?? '#b5d6ca';
    line(ctx, aspect.bodies.map((body) => points.get(body)), color + (active ? 'ed' : '6c'), active ? 2.1 : 1.1);
  }
  for (const point of points.values()) dot(ctx, point, 2.4, '#91d3c9ad');
}

function drawImprint(ctx, model, view) {
  const offset = view.separation * .4;
  ring(ctx, 117, view, offset, '#ead2ae6a');
  ring(ctx, 97, view, offset, '#dcb5814c');
  ring(ctx, 67, view, offset, '#c0a29459');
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
  halo.addColorStop(0, '#ffeac9a8');
  halo.addColorStop(.22, '#f3c59149');
  halo.addColorStop(1, '#f3c59100');
  dot(ctx, point, 52, halo);
  dot(ctx, point, 3.7, '#ffebc8');
}

function drawPlanetNodes(ctx, model, view, selected) {
  const offset = -view.separation * .31;
  for (const item of model.points) {
    const point = projectLongitude(item.longitude, 188, view, offset);
    const active = selected?.id === item.id || selected?.bodies?.includes(item.body);
    const labelPoint = projectLongitude(item.longitude, 178 - (model.points.indexOf(item) % 3) * 12, view, offset);
    line(ctx, [point, labelPoint], active ? '#ffe4a9' : '#d8ac6e94');
    dot(ctx, point, active ? 5.4 : 3.2, active ? '#ffdfa2' : '#dcb779');
    dot(ctx, labelPoint, active ? 13.5 : 10.5, '#15182be8');
    ctx.font = (active ? '17' : '14') + 'px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = active ? '#fff3cd' : '#e7c68c';
    ctx.fillText(planetLabels[item.body] ?? item.body.slice(0, 1), labelPoint.x, labelPoint.y + 1);
  }
}

export function mountChronosphere(root, chart, result) {
  const model = getChronosphereGeometry(chart);
  const canvas = root.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const controls = root.querySelector('[data-chronosphere-controls]');
  const detail = root.querySelector('[data-chronosphere-detail]');
  const readingLink = root.querySelector('[data-chronosphere-reading]');
  const factSelect = root.querySelector('[data-chronosphere-fact]');
  const form = root.querySelector('form');
  const download = root.querySelector('[data-chronosphere-download]');
  const theme = result.status === 'ready' ? result.reading.themes[0] : null;
  const facts = [...model.placements, ...model.aspects];
  const byId = new Map(facts.map((fact) => [fact.id, fact]));
  const win = root.ownerDocument.defaultView;
  let currentDrag;

  const range = (name) => form.elements.namedItem(name);
  const view = () => ({
    rotation: Number(range('rotation').value),
    tilt: Number(range('tilt').value),
    separation: Number(range('separation').value),
  });
  const isOn = (name) => range(name).checked;

  function render() {
    const perspective = view();
    const selected = byId.get(factSelect.value);
    if (ctx) {
      ctx.setTransform(canvas.width / size, 0, 0, canvas.height / size, 0, 0);
      drawBackground(ctx);
      if (isOn('imprint')) drawImprint(ctx, model, perspective);
      if (isOn('natal')) drawNatalRing(ctx, model, perspective);
      if (isOn('aspects') && model.aspects.length) drawAspects(ctx, model, perspective, selected);
      if (isOn('natal')) drawPlanetNodes(ctx, model, perspective, selected);
    }
    for (const name of ['rotation', 'tilt', 'separation']) {
      root.querySelector('[data-value="' + name + '"]').textContent = range(name).value + (name === 'separation' ? '%' : '°');
    }
    const description = selected
      ? selected.label + '. ' + selected.description
      : model.signBands.length
        ? 'Highlighted arcs show stable signs across the local birth date. Individual degrees and aspects require a known time.'
        : 'Choose a placement or aspect to trace the geometry to its calculated source.';
    if (detail.textContent !== description) detail.textContent = description;
    readingLink.hidden = !selected || !theme?.evidenceReferences.includes(selected.id);
  }

  const option = (label, value) => {
    const entry = root.ownerDocument.createElement('option');
    entry.textContent = label;
    entry.value = value;
    return entry;
  };
  form.reset();
  range('aspects').disabled = !model.aspects.length;
  range('aspects').checked = model.aspects.length > 0;
  factSelect.replaceChildren(option('Select a placement or aspect', ''));
  for (const fact of facts) factSelect.append(option(fact.label, fact.id));
  download.disabled = !ctx;
  root.hidden = false;
  controls.hidden = !ctx;
  canvas.hidden = !ctx;
  render();

  const abort = new win.AbortController();
  const listen = (element, event, handler) => element.addEventListener(event, handler, { signal: abort.signal });
  listen(form, 'input', render);
  listen(form, 'submit', (event) => event.preventDefault());
  listen(form, 'reset', () => win.queueMicrotask(() => { if (!abort.signal.aborted) render(); }));
  listen(factSelect, 'change', () => {
    const selected = byId.get(factSelect.value);
    if (selected) range(selected.kind === 'aspect' ? 'aspects' : 'natal').checked = true;
    render();
  });

  listen(canvas, 'pointerdown', (event) => {
    if (event.button !== 0 || !event.isPrimary) return;
    currentDrag = { id: event.pointerId, x: event.clientX, rotation: view().rotation };
    canvas.setPointerCapture(event.pointerId);
  });
  listen(canvas, 'pointermove', (event) => {
    if (currentDrag?.id !== event.pointerId) return;
    const delta = Math.round((event.clientX - currentDrag.x) * .85);
    if (Math.abs(delta) < 3) return;
    range('rotation').value = String(((currentDrag.rotation + delta) % 360 + 360) % 360);
    render();
  });
  listen(canvas, 'pointerup', (event) => {
    if (currentDrag?.id !== event.pointerId) return;
    const isTap = Math.abs(currentDrag.x - event.clientX) < 5;
    currentDrag = undefined;
    if (!isTap || !isOn('natal')) return;
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width * size;
    const y = (event.clientY - rect.top) / rect.height * size;
    const perspective = view();
    let nearest;
    let distance = 20;
    for (const item of model.points) {
      const point = projectLongitude(item.longitude, 188, perspective, -perspective.separation * .31);
      const gap = Math.hypot(point.x - x, point.y - y);
      if (gap < distance) {
        nearest = item;
        distance = gap;
      }
    }
    if (nearest) {
      factSelect.value = nearest.id;
      render();
    }
  });
  listen(canvas, 'lostpointercapture', () => { currentDrag = undefined; });

  listen(download, 'click', () => {
    canvas.toBlob((blob) => {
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
    abort.abort();
    root.hidden = true;
    factSelect.replaceChildren();
    detail.textContent = '';
    readingLink.hidden = true;
    if (ctx) ctx.clearRect(0, 0, size, size);
  };
}
