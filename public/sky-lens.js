import { projectLongitude } from './chronosphere.js';
import { hasMeasuredSquareGeometry, personalSquaresVersion, readPersonalReflection } from './living-sky-reflection.js';
import sample from './sky-lens-sample.js';

function matchesSnapshot(evidence, birth, chart, instantUtc, body) {
  const { fixed, moving, source } = evidence ?? {};
  const sun = chart.facts.find(fact => fact.id === 'placement-sun');
  const coordinates = birth.coordinates ?? null;
  return sun && hasMeasuredSquareGeometry(evidence) &&
    moving.instantUtc === instantUtc && moving.body === body && moving.layer === 'transit' &&
    fixed?.factId === sun.id && fixed.body === 'Sun' && fixed.layer === 'natal' &&
    fixed.longitude === sun.longitude && fixed.sign === sun.sign && fixed.house === (sun.house ?? null) &&
    source?.natalUtc === chart.calculation.momentUtc && source.version === chart.version &&
    source.zodiac === chart.calculation.zodiac && source.frame === chart.calculation.frame &&
    source.ephemeris === chart.calculation.ephemeris && source.houseSystem === chart.houseSystem &&
    source.timeZone === chart.timeZone && (coordinates
      ? source.coordinates?.latitude === coordinates.latitude && source.coordinates?.longitude === coordinates.longitude
      : source.coordinates === null);
}

export function verifiedContacts(response, birth, chart, instantUtc) {
  if (response?.version !== personalSquaresVersion || !chart.birthTimeKnown) return null;
  const contacts = { Mars: response, Moon: response.moonSquareSun };
  for (const [body, contact] of Object.entries(contacts)) {
    if (!matchesSnapshot(contact?.evidence, birth, chart, instantUtc, body)) return null;
  }
  return contacts;
}

export function mountSkyLens(dialog, trigger, snapshot, viewport, postBirth, now = () => new Date()) {
  const find = id => dialog.querySelector('#sky-lens-' + id);
  const formatAngle = degrees => degrees.toFixed(6) + '°';
  const utc = iso => iso.replace('T', ' ').replace(/(?:\.000)?Z$/, ' UTC');
  const view = { rotation: 0, tilt: 0 };
  const note = find('note'), title = find('title'), status = find('status');
  const sampleNote = note.textContent, sampleTitle = title.textContent;
  const layout = find('layout'), reflection = find('reflection'), relation = find('relation');
  const picker = find('picker'), choice = find('choice');
  const positions = find('positions'), measurements = find('measurements');
  const select = selected => {
    relation.setAttribute('aria-pressed', String(selected));
    find('contact').style.visibility = selected ? '' : 'hidden';
    find('evidence').hidden = !selected;
  };
  relation.addEventListener('click', () => select(relation.getAttribute('aria-pressed') !== 'true'));

  function render({ fixed, moving, source, separation, orb, phase }) {
    const sun = projectLongitude(fixed.longitude, 180, view);
    const point = projectLongitude(moving.longitude, 244, view);
    const attrs = (id, values) => {
      for (const [key, value] of Object.entries(values)) find(id).setAttribute(key, value);
    };
    attrs('fixed', { cx: sun.x, cy: sun.y });
    attrs('moving', { x: point.x - 9, y: point.y - 9 });
    attrs('contact', { x1: sun.x, y1: sun.y, x2: point.x, y2: point.y });
    attrs('sun-label', { x: sun.x, y: sun.y + 38 });
    attrs('moving-label', { x: point.x, y: point.y + 38 });

    find('moving-label').textContent = 'Moving ' + moving.body;
    relation.textContent = moving.body + ' square Sun';

    const addFact = (list, label, value) => {
      const term = dialog.ownerDocument.createElement('dt');
      const detail = dialog.ownerDocument.createElement('dd');
      term.textContent = label;
      detail.textContent = value;
      list.append(term, detail);
    };
    positions.replaceChildren();
    measurements.replaceChildren();
    const house = fixed.house ? ' · ' + source.houseSystem + ' house ' + fixed.house : '';
    addFact(positions, 'Fixed natal Sun · ' + utc(source.natalUtc), formatAngle(fixed.longitude) + ' · ' + fixed.sign + house);
    addFact(positions, 'Moving ' + moving.body + ' · ' + utc(moving.instantUtc), formatAngle(moving.longitude));
    addFact(measurements, 'Separation', formatAngle(separation));
    addFact(measurements, 'Orb from an exact square', formatAngle(orb));
    addFact(measurements, 'Motion phase', phase);
    addFact(measurements, 'Positions', [source.zodiac, source.frame, source.ephemeris].join(' · '));
    select(true);
    layout.hidden = false;
  }

  function showPersonalContact(contact, timestamp) {
    const { evidence } = contact;
    render(evidence);
    const reading = readPersonalReflection(contact.reflection, evidence);
    reflection.hidden = !reading;
    find('understand').textContent = 'Symbolic interpretation';
    find('interpretation').textContent = reading?.passage ?? '';
    find('question').textContent = reading?.question ?? '';
    status.textContent = reading ? timestamp : timestamp + '. Personal interpretation not yet available for this context.';
  }

  const win = dialog.ownerDocument.defaultView;
  let openingUrl, scrollTop, opener, profile, pending;
  function cancel() {
    pending?.abort();
    pending = undefined;
  }
  function open(button) {
    cancel();
    opener = button;
    openingUrl = win.location.href;
    scrollTop = viewport.scrollTop;
    picker.hidden = true;
    choice.onchange = null;
    status.textContent = '';
    status.hidden = true;
    layout.hidden = true;
    reflection.hidden = true;
    positions.replaceChildren();
    measurements.replaceChildren();
    find('interpretation').textContent = '';
    find('question').textContent = '';
    dialog.showModal();
    dialog.scrollTop = 0;
  }
  trigger.addEventListener('click', () => {
    title.textContent = sampleTitle;
    note.textContent = sampleNote;
    open(trigger);
    render(sample.evidence);
    find('understand').textContent = 'Understand';
    find('interpretation').textContent = sample.symbolicInterpretation;
    find('question').textContent = sample.optionalQuestion;
    reflection.hidden = false;
  });
  snapshot.addEventListener('click', async () => {
    if (!profile) return;
    const current = profile;
    const { birth, chart } = current;
    title.textContent = 'The Living Sky · personal snapshot';
    note.textContent = 'Moving Mars and Moon are each compared with your natal Sun at one sky instant. This lens includes squares within 1° of 90°.';
    open(snapshot);
    status.hidden = false;
    if (!chart.birthTimeKnown) {
      status.textContent = 'A precise snapshot requires a confirmed exact birth time. The fictional sample is available from Chart.';
      return;
    }

    const instantUtc = now().toISOString();
    const timestamp = 'Sky instant · ' + utc(instantUtc);
    status.textContent = timestamp + '. Measuring both contacts…';
    const request = new AbortController();
    pending = request;
    const isCurrent = () => pending === request && dialog.open && profile === current && openingUrl === win.location.href;
    try {
      const response = await postBirth('/api/living-sky', { birth, instantUtc }, request.signal);
      if (!isCurrent()) return;
      const contacts = verifiedContacts(response, birth, chart, instantUtc);
      if (!contacts) {
        status.textContent = 'The response could not be verified against this chart and sky instant. Open a new snapshot to try again.';
        return;
      }
      const first = Object.keys(contacts).find(body => contacts[body].evidence.status === 'square');
      if (!first) {
        status.textContent = timestamp + '. Neither Mars nor Moon is within the square window to your natal Sun. This lens checks only those two contacts.';
        return;
      }
      for (const option of choice.options) {
        option.disabled = contacts[option.value].evidence.status !== 'square';
        option.textContent = option.value + ' square natal Sun' + (option.disabled ? ' · outside 1°' : '');
      }
      choice.value = first;
      picker.hidden = false;
      choice.onchange = () => showPersonalContact(contacts[choice.value], timestamp);
      showPersonalContact(contacts[first], timestamp);
    } catch {
      if (isCurrent()) status.textContent = timestamp + '. The snapshot could not be loaded. Open a new snapshot to try again.';
    } finally {
      if (pending === request) pending = undefined;
    }
  });
  win.addEventListener('hashchange', () => {
    if (dialog.open) dialog.close();
  });
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    cancel();
    choice.onchange = null;
    if (openingUrl !== win.location.href || opener.closest('[hidden]')) return;
    opener.focus({ preventScroll: true });
    viewport.scrollTop = scrollTop;
  });
  trigger.hidden = false;
  return {
    setProfile(birth, chart) {
      cancel();
      if (opener === snapshot && dialog.open) dialog.close();
      profile = birth ? { birth, chart } : null;
      snapshot.hidden = !profile;
    },
  };
}
