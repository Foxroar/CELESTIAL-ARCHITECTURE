import { verifiedJupiterPhase } from './jupiter-phase.js';
import { verifiedTemporalPhase } from './transit-phase.js';
import { aspectEvidence, conjunctionGeometry, jupiterConjunction, jupiterConjunctionVersion, lunarReturnVersion, majorContact, majorContactsVersion, saturnSunGeometry, saturnSunVersion, transitLimit, transitTargets } from './transit-aspects.js';
import { projectLongitude } from './chronosphere.js';
import { generalLunarReturnNote, readLunarReturnReflection, hasMeasuredSquareGeometry, personalSquaresVersion, readJupiterReflection, readPairedReflection, readPersonalReflection, readSaturnReflection } from './living-sky-reflection.js';
import sample from './sky-lens-sample.js';
import oneSky from './one-sky-sample.js';
import { downloadSkyReflection } from './sky-reflection-export.js';
import { teachingNote } from './sky-lens-teaching.js';

function matchesSnapshot(evidence, birth, chart, instantUtc, body, target = 'Sun') {
  const { fixed, moving, source } = evidence ?? {};
  const placement = chart.facts.find(fact => fact.id === 'placement-' + target.toLowerCase());
  const coordinates = birth.coordinates ?? null;
  return placement &&
    moving?.instantUtc === instantUtc && moving.body === body && moving.layer === 'transit' &&
    fixed?.factId === placement.id && fixed.body === target && fixed.layer === 'natal' &&
    fixed.longitude === placement.longitude && fixed.sign === placement.sign && fixed.house === (placement.house ?? null) &&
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

// The moving longitude comes from the already verified Moon-to-Sun snapshot.
// Null means a verified miss. Undefined means the sidecar is unavailable.
export function verifiedLunarReturn(record, birth, chart, instantUtc, moonLongitude) {
  if (chart.birthTimeKnown !== true) return;
  const natalMoon = chart.facts.find(fact => fact.id === 'placement-moon');
  if (![moonLongitude, natalMoon?.longitude].every(value => Number.isFinite(value) && value >= 0 && value < 360)) return;
  const geometry = conjunctionGeometry(moonLongitude, natalMoon.longitude);
  if (!geometry && record === null) return null;
  if (!geometry || record?.version !== lunarReturnVersion || Object.keys(record).length !== 2) return;
  const { evidence } = record;
  if (!matchesSnapshot(evidence, birth, chart, instantUtc, 'Moon', 'Moon') ||
      evidence.moving.longitude !== moonLongitude ||
      Object.keys(evidence).length !== Object.keys(geometry).length + 3 ||
      !Object.entries(geometry).every(([key, value]) => evidence[key] === value)) return;
  return { evidence };
}

// Sample-only verification. Neither the live clock nor a saved profile supplies these facts.
export function verifiedOneSky(contexts) {
  if (!Array.isArray(contexts) || contexts.length !== 2) return null;
  const instant = '2000-01-15T13:00:00.000Z';
  const readings = [];
  for (const [index, context] of contexts.entries()) {
    const { birth, chart, lunarReturn, moonLongitude, citation } = context ?? {};
    if (!Array.isArray(chart?.facts) || chart.facts.length !== 1 || chart.facts[0]?.id !== 'placement-moon' ||
        birth?.date !== '1996-01-27' || birth.time !== '12:00' || birth.timeZone !== 'UTC' ||
        birth.coordinates?.latitude !== 0 ||
        birth.coordinates.longitude !== [0, 180][index] ||
        chart.calculation?.momentUtc !== '1996-01-27T12:00:00.000Z') return null;
    const contact = verifiedLunarReturn(lunarReturn, birth, chart, instant, moonLongitude);
    const evidence = contact?.evidence;
    if (evidence?.fixed.sign !== 'Taurus' || evidence.fixed.house !== [1, 7][index]) return null;
    const reading = readLunarReturnReflection(citation, evidence);
    if (!reading) return null;
    readings.push({ evidence, reading });
  }
  const [first, second] = readings.map(context => context.evidence);
  if (first.moving.longitude !== second.moving.longitude || first.fixed.longitude !== second.fixed.longitude ||
      first.orb !== second.orb) return null;
  return readings;
}

// Used only for contacts already verified by the personal snapshot selectors.
export function verifiedNatalAnchor(evidence, birth, chart, instantUtc) {
  const fixed = evidence?.fixed;
  if (!chart.birthTimeKnown || !['placement-sun', 'placement-moon'].includes(fixed?.factId) ||
      !chart.facts.some(fact => fact.id === fixed.factId && fact.kind === 'placement')) return null;
  const target = fixed.factId === 'placement-sun' ? 'Sun' : 'Moon';
  return matchesSnapshot(evidence, birth, chart, instantUtc, evidence.moving?.body, target)
    ? fixed.factId : null;
}

export function mountSkyLens(dialog, trigger, snapshot, viewport, postBirth, { canTraceNatalAnchor, traceNatalAnchor, now = () => new Date() }) {
  const find = id => dialog.querySelector('#sky-lens-' + id);
  const formatAngle = degrees => degrees.toFixed(6) + '°';
  const utc = iso => iso.replace('T', ' ').replace(/(?:\.000)?Z$/, ' UTC');
  const view = { rotation: 0, tilt: 0 };
  const note = find('note'), title = find('title'), status = find('status');
  const sampleNote = note.textContent, sampleTitle = title.textContent;
  const layout = find('layout'), reflection = find('reflection'), relation = find('relation');
  const teaching = find('teaching'), teachingText = find('teaching-note');
  const overview = find('overview');
  const quiet = find('quiet'), quietCoverage = find('quiet-coverage');
  find('quiet-window').textContent = 'This snapshot found no qualifying contact within the ' + transitLimit +
    '° window for the contacts this lens checks.';
  find('quiet-major').textContent = new Intl.ListFormat('en').format(Object.keys(transitTargets));
  const groups = [[find('faster'), ['Mars', 'Moon']], [find('slower'), ['Jupiter', 'Saturn']]];
  const together = find('together'), pairFacts = find('pair-facts');
  const comparison = find('comparison'), comparisonFacts = find('comparison-facts'), comparisonContexts = find('comparison-contexts');
  const phaseLabels = { applying: 'Approaching exact', separating: 'Moving away', indeterminate: 'Indeterminate' };
  const positions = find('positions'), measurements = find('measurements');
  const trace = find('trace-anchor'), save = find('save-reflection');

  function personalSnapshotIsOpen(current) {
    return dialog.open && opener === snapshot && profile === current && openingUrl === win.location.href;
  }

  function clearSave() {
    save.hidden = true;
    save.onclick = null;
  }

  function offerSave(evidence, interpretation, current, instantUtc) {
    clearSave();
    const anchor = () => verifiedNatalAnchor(evidence, current.birth, current.chart, instantUtc);
    if (!anchor()) return;
    save.hidden = false;
    save.onclick = () => {
      if (!personalSnapshotIsOpen(current) || !anchor()) {
        clearSave();
        return;
      }
      downloadSkyReflection(dialog.ownerDocument, evidence, interpretation);
    };
  }

  function clearTrace() {
    trace.hidden = true;
    trace.onclick = null;
    trace.textContent = '';
  }

  function offerTrace(evidence, current, instantUtc) {
    clearTrace();
    const target = () => verifiedNatalAnchor(evidence, current.birth, current.chart, instantUtc);
    const id = target();
    if (!id || !canTraceNatalAnchor(id)) return;
    trace.textContent = 'Trace natal ' + evidence.fixed.body + ' in your chart';
    trace.hidden = false;
    trace.onclick = () => {
      if (!personalSnapshotIsOpen(current) || target() !== id || !canTraceNatalAnchor(id)) {
        clearTrace();
        return;
      }
      traced = true;
      clearTrace();
      dialog.close();
      traceNatalAnchor(id);
    };
  }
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

  function clearComparison() {
    comparison.hidden = true;
    comparison.open = false;
    comparisonFacts.replaceChildren();
    comparisonContexts.replaceChildren();
  }

  function showComparison() {
    const contexts = verifiedOneSky(oneSky);
    if (!contexts) return;
    const { fixed, moving, source, orb } = contexts[0].evidence;
    addFact(comparisonFacts, 'Shared birth instant', utc(source.natalUtc));
    addFact(comparisonFacts, 'Shared sky instant', utc(moving.instantUtc));
    addFact(comparisonFacts, 'Lunar return · Moon conjunct natal Moon',
      'Natal Moon ' + formatAngle(fixed.longitude) + ' · Moving Moon ' + formatAngle(moving.longitude) +
      ' · Orb ' + formatAngle(orb));
    for (const { evidence, reading } of contexts) {
      const doc = dialog.ownerDocument;
      const context = doc.createElement('article');
      const heading = doc.createElement('h3');
      const place = doc.createElement('p');
      const passage = doc.createElement('p');
      const question = doc.createElement('p');
      heading.textContent = 'Taurus Moon · House ' + evidence.fixed.house;
      place.textContent = 'Fictional birthplace · 0° latitude, ' + evidence.source.coordinates.longitude + '° longitude';
      passage.textContent = reading.passage;
      question.textContent = 'Optional reflection · ' + reading.question;
      context.append(heading, place, passage, question);
      comparisonContexts.append(context);
    }
    comparison.hidden = false;
  }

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
    const fixedPoint = projectLongitude(fixed.longitude, 180, view);
    const point = projectLongitude(moving.longitude, 244, view);
    const attrs = (id, values) => {
      for (const [key, value] of Object.entries(values)) find(id).setAttribute(key, value);
    };
    attrs('fixed', { cx: fixedPoint.x, cy: fixedPoint.y });
    attrs('moving', { x: point.x - 9, y: point.y - 9 });
    attrs('contact', { x1: fixedPoint.x, y1: fixedPoint.y, x2: point.x, y2: point.y });
    attrs('fixed-label', { x: fixedPoint.x, y: fixedPoint.y + (fixed.body === 'Sun' ? 38 : -20) });
    attrs('moving-label', { x: point.x, y: point.y + 38 });

    find('fixed-label').textContent = 'Fixed ' + fixed.body;
    find('moving-label').textContent = 'Moving ' + moving.body;
    relation.textContent = moving.body + ' ' + aspect + ' ' + fixed.body;

    positions.replaceChildren();
    measurements.replaceChildren();
    const house = fixed.house ? ' · ' + source.houseSystem + ' house ' + fixed.house : '';
    addFact(positions, 'Fixed natal ' + fixed.body + ' · ' + utc(source.natalUtc), formatAngle(fixed.longitude) + ' · ' + fixed.sign + house);
    addFact(positions, 'Moving ' + moving.body + ' · ' + utc(moving.instantUtc), formatAngle(moving.longitude));
    addFact(measurements, 'Separation', formatAngle(separation));
    addFact(measurements, 'Orb from ' + aspect + ' (' + targetDegrees + '°)', formatAngle(orb));
    const phaseDetail = fixed.body !== 'Sun' || moving.body === 'Saturn' || (moving.body === 'Jupiter' && !temporal) ? null :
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
    const sunContact = evidence.fixed.body === 'Sun';
    const temporal = !sunContact || body === 'Jupiter' ? contact.phase : verifiedTemporalPhase(temporalPhases?.[body], evidence);
    render(evidence, temporal);
    const readers = { Jupiter: readJupiterReflection, Saturn: readSaturnReflection };
    const read = sunContact ? (readers[body] ?? readPersonalReflection) : readLunarReturnReflection;
    const reading = read(contact.reflection, evidence);
    reflection.hidden = !reading;
    find('understand').textContent = body === 'Jupiter' ? 'A wider horizon' : 'Symbolic interpretation';
    find('interpretation').textContent = reading?.passage ?? '';
    find('question').textContent = reading?.question ?? '';
    const teaching = reading ? null : (sunContact ? teachingNote(contact) : generalLunarReturnNote);
    showTeaching(teaching);
    find('teaching-target').textContent = evidence.fixed.body;
    status.textContent = timestamp;
    if (!reading) {
      status.textContent += evidence.status === 'square'
        ? '. Personal interpretation not yet available for this context.'
        : '. No reviewed personal interpretation for this contact in this natal context.';
    }
    return { reading, teaching, motion: temporal && phaseLabels[temporal.verdict] };
  }

  function showOverview(choices, timestamp, temporalPhases, current, instantUtc) {
    const buttons = new Map();
    const contactKey = ({ evidence }) => [evidence.moving.body, evidence.fixed.body, evidence.status].join(':');
    const choose = contact => {
      const selectedKey = contactKey(contact);
      for (const [key, button] of buttons) button.setAttribute('aria-pressed', String(key === selectedKey));
      const interpretation = showPersonalContact(contact, timestamp, temporalPhases);
      offerSave(contact.evidence, interpretation, current, instantUtc);
      offerTrace(contact.evidence, current, instantUtc);
    };
    for (const [group, bodies] of groups) {
      const list = group.querySelector('.sky-lens-contact-buttons');
      list.replaceChildren();
      for (const contact of choices.filter(({ evidence }) => bodies.includes(evidence.moving.body))) {
        const { moving, fixed, status: aspect, orb: measuredOrb } = contact.evidence;
        const button = dialog.ownerDocument.createElement('button');
        button.type = 'button';
        button.setAttribute('aria-controls', 'sky-lens-layout');
        const label = dialog.ownerDocument.createElement('span');
        label.textContent = moving.body + ' ' + aspect + ' natal ' + fixed.body;
        const orb = dialog.ownerDocument.createElement('small');
        orb.textContent = 'Orb ' + formatAngle(measuredOrb);
        const selected = dialog.ownerDocument.createElement('span');
        selected.className = 'sky-lens-contact-selected';
        selected.setAttribute('aria-hidden', 'true');
        selected.textContent = 'Selected';
        button.append(label, orb, selected);
        button.addEventListener('click', () => choose(contact));
        list.append(button);
        buttons.set(contactKey(contact), button);
      }
      group.hidden = !list.childElementCount;
    }
    overview.hidden = false;
    choose(choices[0]);
  }

  const win = dialog.ownerDocument.defaultView;
  let openingUrl, scrollTop, opener, profile, pending, traced;
  function cancel() {
    pending?.abort();
    pending = undefined;
    quiet.hidden = true;
    quietCoverage.open = false;
  }
  function open(button) {
    cancel();
    clearComparison();
    clearTrace();
    clearSave();
    traced = false;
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
    showComparison();
  });
  snapshot.addEventListener('click', async () => {
    if (!profile) return;
    const current = profile;
    const { birth, chart } = current;
    title.textContent = 'The Living Sky · personal snapshot';
    note.textContent = 'At one sky instant, this lens checks the natal Sun against moving Mars and Moon (five major aspects), Jupiter (conjunction), and Saturn (conjunction and opposition). It also checks for a conjunction between the moving and natal Moon. All contacts use a 1° window.';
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
      const lunarReturn = verifiedLunarReturn(response.lunarReturn, birth, chart, instantUtc, response.moonSquareSun.evidence.moving.longitude);
      const choices = [
        ...Object.values(contacts),
        jupiter && { ...jupiter, phase: verifiedJupiterPhase(response.jupiterPhase, jupiter.evidence), reflection: response.jupiterReflection },
        saturn && { ...saturn, reflection: response.saturnReflection },
        lunarReturn && { ...lunarReturn, reflection: response.lunarReturnReflection },
      ].filter(Boolean);
      // Additional contacts are independently verified. Withhold a rejected record
      // while retaining any separately verified contacts.
      const unavailable = (response.jupiterSun !== null && !jupiter) || (response.saturnSun !== null && !saturn) || lunarReturn === undefined;
      if (!choices.length) {
        status.textContent = timestamp + (unavailable
          ? '. Contact evidence could not be verified against this chart and sky instant.'
          : '. No close contact in this snapshot.');
        if (!unavailable) quiet.hidden = false;
        return;
      }
      const summary = unavailable ? timestamp + '. Some contact evidence could not be verified.' : timestamp;
      showOverview(choices, summary, response.temporalPhases, current, instantUtc);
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
    clearComparison();
    clearTrace();
    clearSave();
    if (traced || openingUrl !== win.location.href || opener.closest('[hidden]')) return;
    opener.focus({ preventScroll: true });
    viewport.scrollTop = scrollTop;
  });
  trigger.hidden = false;
  return {
    setProfile(birth, chart) {
      clearTrace();
      clearSave();
      cancel();
      if (opener === snapshot && dialog.open) dialog.close();
      profile = birth ? { birth, chart } : null;
      snapshot.hidden = !profile;
    },
  };
}
