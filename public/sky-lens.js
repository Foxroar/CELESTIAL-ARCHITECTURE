import { projectLongitude } from './chronosphere.js';
import sample from './sky-lens-sample.js';

export function mountSkyLens(dialog, trigger, viewport) {
  const { evidence, symbolicInterpretation, optionalQuestion } = sample;
  const { fixed, moving, source } = evidence;
  const find = id => dialog.querySelector('#sky-lens-' + id);
  const formatAngle = degrees => degrees.toFixed(6) + '°';
  const utc = iso => iso.replace('T', ' ').replace('.000Z', ' UTC');
  const view = { rotation: 0, tilt: 0 };
  const sun = projectLongitude(fixed.longitude, 180, view);
  const mars = projectLongitude(moving.longitude, 244, view);
  const attrs = (id, values) => {
    for (const [key, value] of Object.entries(values)) find(id).setAttribute(key, value);
  };
  attrs('fixed', { cx: sun.x, cy: sun.y });
  attrs('moving', { x: mars.x - 9, y: mars.y - 9 });
  attrs('contact', { x1: sun.x, y1: sun.y, x2: mars.x, y2: mars.y });
  attrs('sun-label', { x: sun.x, y: sun.y + 38 });
  attrs('mars-label', { x: mars.x, y: mars.y + 38 });

  const addFact = (list, label, value) => {
    const term = dialog.ownerDocument.createElement('dt');
    const detail = dialog.ownerDocument.createElement('dd');
    term.textContent = label;
    detail.textContent = value;
    list.append(term, detail);
  };
  const positions = find('positions');
  addFact(positions, 'Fixed natal Sun · ' + utc(source.natalUtc),
    formatAngle(fixed.longitude) + ' · ' + fixed.sign + ' · ' + source.houseSystem + ' house ' + fixed.house);
  addFact(positions, 'Moving Mars · ' + utc(moving.instantUtc), formatAngle(moving.longitude));
  const measurements = find('measurements');
  addFact(measurements, 'Separation', formatAngle(evidence.separation));
  addFact(measurements, 'Orb from an exact square', formatAngle(evidence.orb));
  addFact(measurements, 'Motion phase', evidence.phase);
  addFact(measurements, 'Positions', [source.zodiac, source.frame, source.ephemeris].join(' · '));
  find('interpretation').textContent = symbolicInterpretation;
  find('question').textContent = optionalQuestion;

  const relation = find('relation');
  const select = selected => {
    relation.setAttribute('aria-pressed', String(selected));
    find('contact').style.visibility = selected ? '' : 'hidden';
    find('evidence').hidden = !selected;
  };
  relation.addEventListener('click', () => select(relation.getAttribute('aria-pressed') !== 'true'));

  const win = dialog.ownerDocument.defaultView;
  let openingUrl, scrollTop;
  trigger.addEventListener('click', () => {
    openingUrl = win.location.href;
    scrollTop = viewport.scrollTop;
    select(true);
    dialog.showModal();
    dialog.scrollTop = 0;
  });
  win.addEventListener('hashchange', () => {
    if (dialog.open) dialog.close();
  });
  dialog.addEventListener('close', () => {
    if (openingUrl !== win.location.href || trigger.closest('[hidden]')) return;
    trigger.focus({ preventScroll: true });
    viewport.scrollTop = scrollTop;
  });
  trigger.hidden = false;
}
