import { buildSynastryReading } from './synastry-reading.js';
import { developmentSections } from './reading-practice.js';
import { projectLongitude } from './chronosphere.js';

const colors = { A: '#f3ce90', B: '#9de5e9' };

function paintWheel(canvas, profiles, aspect, reference = 'A') {
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    canvas.hidden = true;
    return;
  }
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const referenceChart = profiles.find(({ person }) => person === reference);
  const asc = referenceChart?.points.find(({ id }) => id.endsWith('-ascendant'));
  const view = { rotation: asc ? (270 - asc.longitude + 360) % 360 : 0, tilt: 0 };
  const signs = ['ARI','TAU','GEM','CAN','LEO','VIR','LIB','SCO','SAG','CAP','AQU','PIS'];
  ctx.font = '12px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (let degree = 0; degree < 360; degree += 5) {
    const outer = projectLongitude(degree, 278, view);
    const inner = projectLongitude(degree, degree % 30 === 0 ? 254 : 271, view);
    ctx.beginPath(); ctx.moveTo(inner.x, inner.y); ctx.lineTo(outer.x, outer.y);
    ctx.strokeStyle = '#c0a77988'; ctx.lineWidth = 1; ctx.stroke();
    if (degree % 30 === 0) {
      const label = projectLongitude(degree + 15, 264, view);
      ctx.fillStyle = '#e4c992'; ctx.fillText(signs[degree / 30], label.x, label.y);
    }
  }
  const endpoints = new Map();
  for (const profile of profiles) {
    const radius = profile.person === 'A' ? 238 : 168;
    ctx.beginPath();
    ctx.arc(300, 300, radius, 0, Math.PI * 2);
    ctx.strokeStyle = colors[profile.person] + '7c';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    for (const house of profile.houses) {
      const longitude = signs.findIndex((_, i) => ['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'][i] === house.sign) * 30;
      const inner = projectLongitude(longitude, radius - 30, view);
      const outer = projectLongitude(longitude, radius + 8, view);
      ctx.beginPath(); ctx.moveTo(inner.x, inner.y); ctx.lineTo(outer.x, outer.y);
      ctx.strokeStyle = colors[profile.person] + '55'; ctx.lineWidth = 1; ctx.stroke();
      const label = projectLongitude(longitude + 15, radius - 21, view);
      ctx.fillStyle = colors[profile.person]; ctx.font = '10px system-ui'; ctx.textAlign = 'center';
      ctx.fillText(profile.person + ' H' + house.number, label.x, label.y);
    }
    for (const point of profile.points) {
      const { x, y } = projectLongitude(point.longitude, radius, view);
      endpoints.set(point.id, { x, y, color: colors[profile.person], point, radius });
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fillStyle = colors[profile.person] + 'a0';
      ctx.fill();
    }
  }
  if (!aspect) return;
  const [a, b] = aspect.pointIds.map((id) => endpoints.get(id));
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.strokeStyle = '#f7e2ab';
  ctx.lineWidth = 3;
  ctx.stroke();
  for (const [endpoint, body] of [[a, aspect.bodies[0]], [b, aspect.bodies[1]]]) {
    const { x, y, color, point, radius } = endpoint;
    ctx.beginPath();
    ctx.arc(x, y, 9, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    const label = projectLongitude(point.longitude, radius + 22, view);
    ctx.font = '600 18px system-ui';
    ctx.textAlign = label.x > 300 ? 'right' : 'left';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#0c1022';
    ctx.strokeText(point.person + ' ' + body, label.x, label.y);
    ctx.fillText(point.person + ' ' + body, label.x, label.y);
  }
}

function renderProfile(element, profile) {
  const details = element('details');
  const list = element('ul');
  for (const point of profile.points) {
    const label = point.label.replace(/^[AB] · /, '');
    const minutes = point.degree === undefined ? null : Math.floor(point.degree * 60);
    const degree = minutes === null ? '' : ` · ${Math.floor(minutes / 60)}°${String(minutes % 60).padStart(2, '0')}′`;
    list.append(element('li', label + degree + (point.house ? ' · House ' + point.house : '')));
  }
  details.append(element('summary', 'Person ' + profile.person + ' · Natal placements'),
    element('p', !profile.birthTimeKnown ? 'Birth time unknown. This profile shows stable signs across the local birth date.'
      : profile.houseSystem ? 'Tropical placements and Whole Sign houses.' : 'Tropical placements. Houses require confirmed birthplace coordinates.'),
    list);
  return details;
}

export function renderConvergence(root, comparison, element) {
  const { profiles, aspects, overlays, highlights, result, birthTimeKnown, aspectOrbs, example } = comparison;
  const heading = element('h3', example ? 'Sample synastry' : 'Your synastry reading', { tabindex: '-1' });
  const context = element('p', 'Synastry compares two natal charts through cross-chart aspects and directional house overlays. The synthesis below connects selected contacts; both people decide how its symbolism fits their experience.');
  root.replaceChildren(heading, context);
  if (result.status !== 'ready') {
    root.append(element('p', result.message));
  }
  if (aspects.length) {
    const layout = element('div', undefined, { class: 'convergence-chart' });
    const figure = element('figure', undefined, { class: 'convergence-wheel' });
    const canvas = element('canvas', undefined, { width: '600', height: '600', role: 'img' });
    figure.append(canvas, element('figcaption', 'Person A · outer gold ring   /   Person B · inner cyan ring'));
    const referenceChoice = element('select', undefined, { id: 'synastry-reference' });
    for (const person of ['A','B']) referenceChoice.append(element('option', 'Person ' + person + ' · Ascendant at nine o’clock', { value: person }));
    const hasBothAngles = profiles.every(({ points }) => points.some(({ id }) => id.endsWith('-ascendant')));
    if (hasBothAngles) figure.append(element('label', 'Wheel orientation', { for: referenceChoice.id }), referenceChoice);
    figure.append(element('p', 'House labels belong to their colored ring. Both charts share one zodiac. Only calculated houses are shown.', { class: 'chronosphere-note' }));
    const panel = element('div', undefined, { class: 'panel convergence-contact' });
    const select = element('select', undefined, { id: 'convergence-contact' });
    const highlighted = element('optgroup', undefined, { label: 'Start here' });
    const others = element('optgroup', undefined, { label: 'Other major aspects' });
    const byId = new Map(aspects.map((aspect) => [aspect.id, aspect]));
    const option = (aspect) => element('option', aspect.label + ' · ' + aspect.orb.toFixed(2) + '°', { value: aspect.id });
    for (const id of highlights) highlighted.append(option(byId.get(id)));
    for (const aspect of aspects) if (!highlights.includes(aspect.id)) others.append(option(aspect));
    select.append(highlighted);
    if (others.children.length) select.append(others);
    const reading = element('div', undefined, { 'aria-live': 'polite' });

    function selectContact() {
      const aspect = byId.get(select.value);
      if (!aspect) return;
      canvas.setAttribute('aria-label', aspect.label + ' · ' + aspect.orb.toFixed(2) + '° orb');
      paintWheel(canvas, profiles, aspect, referenceChoice.value);
      const theme = result.status === 'ready' && result.reading.themes.find(({ focusId }) => focusId === aspect.id);
      reading.replaceChildren(element('h4', aspect.label), element('p', aspect.description));
      if (!theme) return;
      reading.append(element('p', theme.revelation));
      const details = element('details');
      details.append(element('summary', 'Strengths, tensions, and a practice'));
      for (const [title, value] of [
        ['Gift', theme.gift], ['Shadow', theme.shadow], ['Blind spot', theme.blindSpot],
        ['Alchemy', theme.alchemy], ['Direction', theme.direction.join(' ')], ['Reflection', theme.reflection],
      ]) details.append(element('h4', title), element('p', value));
      for (const { title, text } of developmentSections(theme, 'full')) {
        details.append(element('h4', title), element('p', text));
      }
      const sourceDetails = element('details');
      sourceDetails.append(element('summary', 'Sources'));
      for (const source of result.reading.sourceReferences.filter(({ id }) => theme.evidenceReferences.includes(id))) {
        const entry = element('p', source.label + '. ' + source.description);
        if (source.url) entry.append(' ', element('a', 'Read the reference', { href: source.url }));
        sourceDetails.append(entry);
      }
      details.append(element('p', theme.uncertainty), sourceDetails);
      reading.append(details);
    }

    select.addEventListener('change', selectContact);
    referenceChoice.addEventListener('change', selectContact);
    panel.append(element('label', 'Explore a cross-chart aspect', { for: select.id }), select, reading);
    layout.append(figure, panel);
    root.append(layout);
    selectContact();
  }
  const synthesis = buildSynastryReading(comparison);
  if (synthesis) {
    const study = element('article', undefined, { class: 'panel synastry-synthesis', 'aria-label': 'Connected synastry reading' });
    study.append(element('h3', 'The relationship between your charts'),
      element('p', 'A synthesis of selected close contacts and available house overlays. This is symbolic interpretation, not a composite chart or a compatibility score.'),
      ...synthesis.paragraphs.map((text) => element('p', text)));
    const summary = element('section', undefined, { class: 'synastry-summary' });
    const list = element('ul');
    for (const text of synthesis.summary) list.append(element('li', text));
    summary.append(element('h4', 'In everyday language'), list);
    const sources = element('details'); sources.append(element('summary', 'Synthesis sources'));
    for (const source of synthesis.sources) sources.append(element('p', source.label + '. ' + (source.description ?? 'Calculated natal context.')));
    sources.append(element('p', 'Original editorial synthesis of planetary functions, sign expression, major-aspect symbolism and Whole Sign house topics. The facts above identify the selected contacts and overlays used in this reading.'));
    study.append(summary, sources); root.append(study);
  }
  const reference = element('div', undefined, { class: 'panel convergence-reference' });
  reference.append(...profiles.map((profile) => renderProfile(element, profile)));
  const overlayDetails = element('details');
  overlayDetails.append(element('summary', 'Whole Sign house overlays'));
  if (overlays.length) {
    const list = element('ul');
    for (const overlay of overlays) list.append(element('li', overlay.label));
    overlayDetails.append(element('p', 'Each overlay places one person’s planet in the other person’s natal house.'), list);
    if (profiles.some(({ houseSystem }) => !houseSystem)) {
      overlayDetails.append(element('p', 'Overlays are shown for the chart with confirmed houses.'));
    }
  } else {
    overlayDetails.append(element('p', birthTimeKnown
      ? 'House overlays need confirmed birthplace coordinates for at least one chart.'
      : 'House overlays are unavailable when either birth time is unknown.'));
  }
  reference.append(overlayDetails);
  const settings = element('details');
  settings.append(element('summary', 'Aspect settings'),
    element('p', 'Maximum orbs · ' + Object.entries(aspectOrbs).map(([type, orb]) => type + ' ' + orb + '°').join(' · ')));
  reference.append(settings);
  root.append(reference);
  return heading;
}
