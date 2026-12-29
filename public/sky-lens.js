import { verifiedJupiterPhase } from './jupiter-phase.js';
import { verifiedTemporalPhase } from './transit-phase.js';
import { aspectEvidence, jupiterConjunction, jupiterConjunctionVersion, majorContact, majorContactsVersion, saturnSunGeometry, saturnSunVersion } from './transit-aspects.js';
import { projectLongitude } from './chronosphere.js';
import { hasMeasuredSquareGeometry, personalSquaresVersion, readJupiterReflection, readPairedReflection, readPersonalReflection, readSaturnReflection } from './living-sky-reflection.js';
import sample from './sky-lens-sample.js';
import { teachingNote } from './sky-lens-teaching.js';

function matchesSnapshot(evidence, birth, chart, instantUtc, body) {
  const { fixed, moving, source } = evidence ?? {};
  const sun = chart.facts.find(fact => fact.id === 'placement-sun');
  const coordinates = birth.coordinates ?? null;
  return sun &&
    moving?.instantUtc === instantUtc && moving.body === body && moving.layer === 'transit' &&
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
    if (!hasMeasuredSquareGeometry(contact?.evidence) || !matchesSnapshot(contact.evidence, birth, chart, instantUtc, body)) return null;
  }
  return contacts;
}

// The versioned collection references the original measured endpoints by moving body.
export function verifiedMajorContacts(response, birth, chart, instantUtc) {
  const records = verifiedContacts(response, birth, chart, instantUtc);
  const collection = response?.majorContacts;
  if (!records || collection?.version !== majorContactsVersion || Object.keys(collection).length !== 3) return null;

  const contacts = {};
  for (const [body, { evidence, reflection }] of Object.entries(records)) {
    const expected = majorContact(body, evidence.separation);
    const entry = collection[body];
    if (!expected) {
      if (entry !== null) return null;
      contacts[body] = null;
      continue;
    }
    if (!entry || Object.keys(entry).length !== Object.keys(expected).length ||
        !Object.entries(expected).every(([key, value]) => entry[key] === value)) return null;
    // Square citations require the exact original evidence shape.
    contacts[body] = entry.aspect === 'square' ? { evidence, reflection } : {
      evidence: aspectEvidence(evidence, entry), reflection: response.aspectReflections?.[body],
    };
  }
  return contacts;
}

export function verifiedJupiterContact(record, birth, chart, instantUtc) {
  if (record?.version !== jupiterConjunctionVersion || !chart.birthTimeKnown) return null;
  const { evidence } = record;
  if (!matchesSnapshot(evidence, birth, chart, instantUtc, 'Jupiter')) return null;
  const geometry = jupiterConjunction(evidence.moving.longitude, evidence.fixed.longitude);
  if (!geometry || Object.keys(evidence).length !== Object.keys(geometry).length + 3 ||
      !Object.entries(geometry).every(([key, value]) => evidence[key] === value)) return null;
  return { evidence };
}

export function verifiedSaturnContact(record, birth, chart, instantUtc) {
  if (record?.version !== saturnSunVersion || !chart.birthTimeKnown) return null;
  const { evidence } = record;
  if (!matchesSnapshot(evidence, birth, chart, instantUtc, 'Saturn')) return null;
  const geometry = saturnSunGeometry(evidence.moving.longitude, evidence.fixed.longitude);
  if (!geometry || Object.keys(evidence).length !== Object.keys(geometry).length + 3 ||
      !Object.entries(geometry).every(([key, value]) => evidence[key] === value)) return null;
  return { evidence };
}

export function mountSkyLens(dialog, trigger, snapshot, viewport, postBirth, now = () => new Date()) {
  const find = id => dialog.querySelector('#sky-lens-' + id);
  const formatAngle = degrees => degrees.toFixed(6) + '°';
  const utc = iso => iso.replace('T', ' ').replace(/(?:\.000)?Z$/, ' UTC');
  const view = { rotation: 0, tilt: 0 };
  const note = find('note'), title = find('title'), status = find('status');
  const sampleNote = note.textContent, sampleTitle = title.textContent;
  const layout = find('layout'), reflection = find('reflection'), relation = find('relation');
  const teaching = find('teaching'), teachingText = find('teaching-note');
  const overview = find('overview');
  const groups = [[find('faster'), ['Mars', 'Moon']], [find('slower'), ['Jupiter', 'Saturn']]];
  const together = find('together'), pairFacts = find('pair-facts');
  const phaseLabels = { applying: 'Approaching exact', separating: 'Moving away', indeterminate: 'Indeterminate' };
  const positions = find('positions'), measurements = find('measurements');
  function showTeaching(passage) {
    teaching.open = false;
    teaching.hidden = !passage;
    teachingText.textContent = passage ?? '';
  }
  const select = selected => {
    relation.setAttribute('aria-pressed', String(selected));
    find('contact').style.visibility = selected ? '' : 'hidden';
    find('evidence').hidden = !selected;
  };
  relation.addEventListener('click', () => select(relation.getAttribute('aria-pressed') !== 'true'));

  const addFact = (list, label, value) => {
    const term = dialog.ownerDocument.createElement('dt');
    const detail = dialog.ownerDocument.createElement('dd');
    term.textContent = label;
    detail.textContent = value;
    list.append(term, detail);
    return detail;
  };

  function showTogether(response, contacts) {
    const reading = readPairedReflection(response.pairedReflection, contacts);
    if (!reading) return;
    for (const { evidence } of Object.values(contacts)) {
      const { moving, status, orb } = evidence;
      const detail = addFact(pairFacts, moving.body + ' ' + status + ' natal Sun', formatAngle(orb) + ' orb');
      const phase = verifiedTemporalPhase(response.temporalPhases?.[moving.body], evidence);
      if (phase) detail.textContent += ' · ' + phaseLabels[phase.verdict];
    }
    find('pair-passage').textContent = reading.passage;
    find('pair-question').textContent = reading.question;
    together.hidden = false;
  }

  function render({ fixed, moving, source, separation, orb, phase, status: aspect, targetDegrees }, temporal) {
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
    relation.textContent = moving.body + ' ' + aspect + ' Sun';

    positions.replaceChildren();
    measurements.replaceChildren();
    const house = fixed.house ? ' · ' + source.houseSystem + ' house ' + fixed.house : '';
    addFact(positions, 'Fixed natal Sun · ' + utc(source.natalUtc), formatAngle(fixed.longitude) + ' · ' + fixed.sign + house);
    addFact(positions, 'Moving ' + moving.body + ' · ' + utc(moving.instantUtc), formatAngle(moving.longitude));
    addFact(measurements, 'Separation', formatAngle(separation));
    addFact(measurements, 'Orb from ' + aspect + ' (' + targetDegrees + '°)', formatAngle(orb));
    const phaseDetail = moving.body === 'Saturn' || (moving.body === 'Jupiter' && !temporal) ? null :
      addFact(measurements, 'Motion phase', temporal === undefined ? phase : phaseLabels[temporal?.verdict ?? 'indeterminate']);
    if (temporal && phaseDetail) {
      const details = dialog.ownerDocument.createElement('details');
      const summary = dialog.ownerDocument.createElement('summary');
      summary.textContent = moving.body === 'Jupiter' ? 'Measured orbs · six-hour intervals' : 'Measured orbs · ten-minute intervals';
      details.append(summary);
      for (const sample of temporal.samples) {
        const row = dialog.ownerDocument.createElement('p');
        row.textContent = utc(sample.instantUtc) + ' · ' + formatAngle(sample.orb) + ' from exact' +
          ' · longitude ' + formatAngle(sample.longitude) + ' · separation ' + formatAngle(sample.separation);
        details.append(row);
      }
      phaseDetail.append(details);
    }
    addFact(measurements, 'Positions', [source.zodiac, source.frame, source.ephemeris].join(' · '));
    select(true);
    layout.hidden = false;
  }

  function showPersonalContact(contact, timestamp, temporalPhases) {
    const { evidence } = contact;
    const body = evidence.moving.body;
    render(evidence, body === 'Jupiter' ? contact.phase : verifiedTemporalPhase(temporalPhases?.[body], evidence));
    const readers = { Jupiter: readJupiterReflection, Saturn: readSaturnReflection };
    const read = readers[body] ?? readPersonalReflection;
    const reading = read(contact.reflection, evidence);
    reflection.hidden = !reading;
    find('understand').textContent = body === 'Jupiter' ? 'A wider horizon' : 'Symbolic interpretation';
    find('interpretation').textContent = reading?.passage ?? '';
    find('question').textContent = reading?.question ?? '';
    showTeaching(reading ? null : teachingNote(contact));
    status.textContent = timestamp;
    if (!reading) {
      status.textContent += evidence.status === 'square'
        ? '. Personal interpretation not yet available for this context.'
        : '. No reviewed personal interpretation for this contact in this natal context.';
    }
  }

  function showOverview(choices, first, timestamp, temporalPhases) {
    const buttons = new Map();
    const choose = body => {
      for (const [name, button] of buttons) button.setAttribute('aria-pressed', String(name === body));
      showPersonalContact(choices[body], timestamp, temporalPhases);
    };
    for (const [group, bodies] of groups) {
      const list = group.querySelector('.sky-lens-contact-buttons');
      list.replaceChildren();
      for (const body of bodies) {
        const contact = choices[body];
        if (!contact) continue;
        const button = dialog.ownerDocument.createElement('button');
        button.type = 'button';
        button.setAttribute('aria-controls', 'sky-lens-layout');
        const label = dialog.ownerDocument.createElement('span');
        label.textContent = body + ' ' + contact.evidence.status + ' natal Sun';
        const orb = dialog.ownerDocument.createElement('small');
        orb.textContent = 'Orb ' + formatAngle(contact.evidence.orb);
        const selected = dialog.ownerDocument.createElement('span');
        selected.className = 'sky-lens-contact-selected';
        selected.setAttribute('aria-hidden', 'true');
        selected.textContent = 'Selected';
        button.append(label, orb, selected);
        button.addEventListener('click', () => choose(body));
        list.append(button);
        buttons.set(body, button);
      }
      group.hidden = !list.childElementCount;
    }
    overview.hidden = false;
    choose(first);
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
    overview.hidden = true;
    for (const [group] of groups) group.querySelector('.sky-lens-contact-buttons').replaceChildren();
    together.hidden = true;
    together.open = false;
    pairFacts.replaceChildren();
    find('pair-passage').textContent = '';
    find('pair-question').textContent = '';
    status.textContent = '';
    status.hidden = true;
    layout.hidden = true;
    reflection.hidden = true;
    showTeaching(null);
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
    note.textContent = 'At one sky instant, this lens compares your natal Sun with moving Mars and Moon for conjunctions, sextiles, squares, trines and oppositions, moving Jupiter for conjunction, and moving Saturn for conjunction and opposition. All contacts use a 1° window.';
    open(snapshot);
    status.hidden = false;
    if (!chart.birthTimeKnown) {
      status.textContent = 'A precise snapshot requires a confirmed exact birth time. The fictional sample is available from Chart.';
      return;
    }

    const instantUtc = now().toISOString();
    const timestamp = 'Sky instant · ' + utc(instantUtc);
    status.textContent = timestamp + '. Measuring contacts…';
    const request = new AbortController();
    pending = request;
    const isCurrent = () => pending === request && dialog.open && profile === current && openingUrl === win.location.href;
    try {
      const response = await postBirth('/api/living-sky', { birth, instantUtc }, request.signal);
      if (!isCurrent()) return;
      const contacts = verifiedMajorContacts(response, birth, chart, instantUtc);
      if (!contacts) {
        status.textContent = 'The response could not be verified against this chart and sky instant. Open a new snapshot to try again.';
        return;
      }
      const jupiter = verifiedJupiterContact(response.jupiterSun, birth, chart, instantUtc);
      const saturn = verifiedSaturnContact(response.saturnSun, birth, chart, instantUtc);
      const choices = {
        ...contacts,
        Jupiter: jupiter && { ...jupiter, phase: verifiedJupiterPhase(response.jupiterPhase, jupiter.evidence), reflection: response.jupiterReflection },
        Saturn: saturn && { ...saturn, reflection: response.saturnReflection },
      };
      const first = Object.keys(choices).find(body => choices[body]);
      // Slower-body records are independently verified. Withhold a rejected record
      // while retaining any separately verified contacts.
      const unavailable = (response.jupiterSun !== null && !jupiter) || (response.saturnSun !== null && !saturn);
      if (!first) {
        status.textContent = timestamp + (unavailable
          ? '. Contact evidence could not be verified against this chart and sky instant.'
          : '. No close contact in this snapshot.');
        return;
      }
      const summary = unavailable ? timestamp + '. Some contact evidence could not be verified.' : timestamp;
      showOverview(choices, first, summary, response.temporalPhases);
      showTogether(response, contacts);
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
