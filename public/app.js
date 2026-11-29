import { mountChronosphere } from './chronosphere.js';

const $ = (selector) => document.querySelector(selector);
function element(tag, text, attrs = {}) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  return node;
}

const themePanel = $('#theme');
const controls = [...document.querySelectorAll('[data-state]')];
const compassGeometry = $('.compass-geometry');
const perspectives = {
  strength: ['Gift', 'gift', 'Strength: an upright triangle.'],
  shadow: ['Shadow', 'shadow', 'Shadow: the same triangle inverted.'],
  integration: ['Alchemy', 'alchemy', 'Integration: the upright and inverted triangles interlock into one illuminated form.'],
};
let reading;
let perspective = 'strength';

function renderCompass() {
  if (!reading) return;
  const [theme] = reading.themes;
  const [label, field] = perspectives[perspective];
  const details = element('details');
  details.append(element('summary', 'Full interpretation and sources'));
  for (const [name, key] of [
    ['Revelation', 'revelation'], ['Gift', 'gift'], ['Shadow', 'shadow'],
    ['Blind spot', 'blindSpot'], ['Alchemy', 'alchemy'], ['Reflection', 'reflection'],
  ]) {
    details.append(element('h3', name), element('p', theme[key]));
  }
  details.append(element('h3', 'Direction'), element('p', theme.direction.join(' ')));
  const sources = reading.sourceReferences.filter((source) => theme.evidenceReferences.includes(source.id));
  details.append(element('h3', 'Sources'));
  for (const source of sources) details.append(element('p', source.label + '. ' + source.description));
  details.append(element('p', theme.uncertainty));
  const takeAction = element('button', 'Use this practice in The Garden', { type: 'button' });
  takeAction.addEventListener('click', () => {
    const input = $('#practice-text');
    if (input.disabled) {
      $('#garden').scrollIntoView();
      return;
    }
    if (input.value.trim() && !window.confirm('Replace the practice draft with this suggestion?')) return;
    resetForm($('#practice'));
    $('#category').value = 'Creative experiment';
    input.value = theme.direction[0];
    input.focus();
  });
  themePanel.replaceChildren(
    element('p', 'Illustrative reading', { class: 'eyebrow' }), element('h3', theme.title),
    element('p', reading.uncertainty + ' Astrology is a symbolic tradition. It has no scientific validation for determining personality or predicting events.'),
    element('h3', label), element('p', theme[field]),
    element('p', theme.direction[0]), takeAction, details,
  );
}

for (const button of controls) {
  button.addEventListener('click', () => {
    perspective = button.dataset.state;
    compassGeometry.dataset.perspective = perspective;
    compassGeometry.setAttribute('aria-label', perspectives[perspective][2]);
    for (const control of controls) control.setAttribute('aria-pressed', String(control === button));
    renderCompass();
  });
}
async function loadCompass() {
  try {
    const response = await fetch('/api/reading');
    if (!response.ok) throw new Error('Unavailable');
    const result = await response.json();
    if (result.status === 'ready') {
      reading = result.reading;
      renderCompass();
      return;
    }
    themePanel.replaceChildren(element('p', result.message));
  } catch {
    const retry = element('button', 'Try again', { type: 'button' });
    retry.addEventListener('click', loadCompass);
    themePanel.replaceChildren(element('p', 'The illustration could not be loaded.'), retry);
  }
}

const categories = [
  'Reflection practice', 'Creative experiment', 'Communication exercise',
  'Boundary', 'Habit exploration', 'Achievable action',
];
const statuses = ['Planned', 'Attempted', 'Revised', 'Completed'];
const key = 'celestial-architecture/garden/v1';
const status = $('#garden-status');
const practice = $('#practice');
const journal = $('#journal');
let entries = [];
let storageAvailable = true;

for (const category of categories) $('#category').append(element('option', category));
try {
  const saved = JSON.parse(localStorage.getItem(key) ?? '[]');
  if (!Array.isArray(saved) || saved.some((entry) => !entry || typeof entry.id !== 'string' ||
    typeof entry.text !== 'string' || !['practice', 'journal'].includes(entry.type) ||
    (entry.type === 'practice' && (!categories.includes(entry.category) || !statuses.includes(entry.status))))) {
    throw new Error('Invalid entries');
  }
  entries = saved;
} catch {
  storageAvailable = false;
  status.textContent = 'Saved entries could not be opened. Changes are disabled to preserve any existing data.';
  for (const form of [practice, journal]) {
    for (const control of form.elements) control.disabled = true;
  }
}

function save(next, message, focusId) {
  if (!storageAvailable) return false;
  try {
    localStorage.setItem(key, JSON.stringify(next));
  } catch {
    status.textContent = 'Changes could not be saved. Check browser storage and try again.';
    return false;
  }
  entries = next;
  renderEntries(focusId);
  status.textContent = message;
  return true;
}

function resetForm(form) {
  form.reset();
  delete form.dataset.editing;
  form.querySelector('[type="submit"]').textContent = form === practice ? 'Save practice' : 'Save reflection';
}

for (const form of [practice, journal]) {
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const text = form.elements.text.value.trim();
    if (!text) {
      status.textContent = 'Enter a practice or reflection before saving.';
      return;
    }
    const current = entries.find(({ id }) => id === form.dataset.editing);
    const type = form === practice ? 'practice' : 'journal';
    const entry = { id: current?.id ?? crypto.randomUUID(), type, text };
    if (type === 'practice') {
      entry.category = form.elements.category.value;
      entry.status = current ? 'Revised' : 'Planned';
    }
    const next = current ? entries.map((item) => item.id === entry.id ? entry : item) : [entry, ...entries];
    if (save(next, current ? 'Changes saved.' : 'Entry saved.')) resetForm(form);
  });
}
$('#reset-practice').addEventListener('click', () => resetForm(practice));
$('#reset-journal').addEventListener('click', () => resetForm(journal));

function renderEntries(focusId) {
  const list = $('#entries');
  const geometry = $('#path-geometry');
  list.replaceChildren();
  geometry.replaceChildren(...entries.slice(0, 12).map(() => element('i')));
  $('#export').disabled = entries.length === 0;
  if (!entries.length) list.append(element('p', 'Your saved entries will appear here.'));
  for (const entry of entries) {
    const card = element('article', undefined, { class: 'panel entry' });
    const actions = element('div', undefined, { class: 'entry-actions' });
    const isPractice = entry.type === 'practice';
    const edit = element('button', 'Edit', { type: 'button' });
    const remove = element('button', 'Delete', { type: 'button' });
    edit.addEventListener('click', () => {
      const form = isPractice ? practice : journal;
      if (form.elements.text.value.trim() && !window.confirm('Replace the current draft with this entry?')) return;
      form.dataset.editing = entry.id;
      if (isPractice) form.elements.category.value = entry.category;
      form.elements.text.value = entry.text;
      form.querySelector('[type="submit"]').textContent = 'Save changes';
      form.elements.text.focus();
    });
    remove.addEventListener('click', () => {
      if (!window.confirm('Delete this entry from this browser?')) return;
      if (!save(entries.filter(({ id }) => id !== entry.id), 'Entry deleted.')) return;
      const form = isPractice ? practice : journal;
      if (form.dataset.editing === entry.id) resetForm(form);
      form.elements.text.focus({ preventScroll: true });
    });
    if (isPractice) {
      const select = element('select', undefined, { 'aria-label': 'Practice status' });
      for (const item of statuses) select.append(element('option', item));
      select.value = entry.status;
      select.addEventListener('change', () => {
        const next = entries.map((item) => item.id === entry.id ? { ...item, status: select.value } : item);
        if (!save(next, 'Practice status saved.', entry.id)) select.value = entry.status;
      });
      actions.append(select);
      if (entry.id === focusId) queueMicrotask(() => select.focus({ preventScroll: true }));
    }
    actions.append(edit, remove);
    card.append(element('h3', isPractice ? entry.category : 'Reflection'), element('p', entry.text), actions);
    list.append(card);
  }
}

$('#export').addEventListener('click', () => {
  const url = URL.createObjectURL(new Blob([JSON.stringify(entries, null, 2)], { type: 'application/json' }));
  const download = element('a', undefined, { href: url, download: 'celestial-architecture-garden.json' });
  download.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  status.textContent = 'Garden export requested.';
});
const birthForm = $('#birth-form');
const birthDate = $('#birth-date');
const birthTime = $('#birth-time');
const unknownBirthTime = $('#birth-time-unknown');
const birthPlace = $('#birth-place');
const relicStage = $('.relic-stage');
const relicBody = $('.relic-body');
const birthSteps = [...birthForm.querySelectorAll('[data-birth-face]')];
const turnButtons = [...birthForm.querySelectorAll('[data-birth-turn]')];
const nextButtons = [...birthForm.querySelectorAll('[data-birth-next]')];
const birthFields = [birthDate, birthTime, birthPlace];
const orientations = [[0, 0], [-90, 0], [0, -90], [0, 90]];
const findPlace = $('#birth-find-place');
const useZone = $('#birth-use-zone');
const placeMatches = $('#birth-place-matches');
const placeChoice = $('#birth-place-choice');
const manualZone = $('#birth-manual-zone');
const zoneInput = $('#birth-zone');
const calculate = $('#birth-calculate');
const birthStatus = $('#birth-status');
const chartSection = $('#natal-chart');
const sampleButton = $('#chronosphere-example');
const sampleStatus = $('#chronosphere-example-status');
let activeBirthRequest;
let sampleRequest;
let disposeChronosphere;
let currentFace = 0;

function showBirthFace(index) {
  const [pitch, yaw] = orientations[index];
  currentFace = index;
  relicStage.dataset.face = birthSteps[index].dataset.birthFace;
  relicBody.style.setProperty('--pitch', pitch + 'deg');
  relicBody.style.setProperty('--yaw', yaw + 'deg');
  birthSteps.forEach((step, i) => { step.hidden = i !== index; });
  turnButtons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
}

function syncBirthTime() {
  birthTime.disabled = unknownBirthTime.checked;
  birthTime.required = !unknownBirthTime.checked;
}

function focusBirthField(index) {
  (index === 1 && unknownBirthTime.checked ? unknownBirthTime : birthFields[index]).focus();
}

const now = new Date();
const month = String(now.getMonth() + 1).padStart(2, '0');
const day = String(now.getDate()).padStart(2, '0');
birthDate.max = now.getFullYear() + '-' + month + '-' + day;
unknownBirthTime.addEventListener('change', syncBirthTime);
birthPlace.addEventListener('input', () => birthPlace.setCustomValidity(''));

nextButtons.forEach((button, index) => {
  button.addEventListener('click', () => {
    if (!birthFields[index].reportValidity()) return;
    showBirthFace(index + 1);
    focusBirthField(index + 1);
  });
});
turnButtons.forEach((button, index) => {
  button.addEventListener('click', () => showBirthFace(index));
});

birthForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (currentFace === 3) {
    if (!calculate.disabled) calculate.click();
    return;
  }
  if (currentFace < 2) {
    nextButtons[currentFace].click();
    return;
  }
  const place = birthPlace.value.trim();
  birthPlace.setCustomValidity(place ? '' : 'Enter your city or town, with region and country.');
  const incomplete = birthFields.findIndex((field) => !field.validity.valid);
  if (incomplete >= 0) {
    showBirthFace(incomplete);
    birthFields[incomplete].reportValidity();
    return;
  }

  const formatDate = new Intl.DateTimeFormat(undefined, { dateStyle: 'long', timeZone: 'UTC' });
  $('#review-date').textContent = formatDate.format(birthDate.valueAsDate);
  $('#review-time').textContent = unknownBirthTime.checked ? 'Unknown' : birthTime.value;
  $('#review-place').textContent = place;
  $('#birth-uncertainty').hidden = !unknownBirthTime.checked;
  showBirthFace(3);
  $('#birth-review-title').focus();
});

function chosenZone() {
  return manualZone.hidden ? placeChoice.value : zoneInput.value.trim();
}

function syncCalculate() {
  calculate.disabled = Boolean(activeBirthRequest) || !chosenZone();
}

function finishBirthRequest(controller) {
  if (activeBirthRequest !== controller) return;
  activeBirthRequest = undefined;
  findPlace.disabled = false;
  syncCalculate();
}

function cancelBirthRequest() {
  if (activeBirthRequest) {
    activeBirthRequest.abort();
    finishBirthRequest(activeBirthRequest);
  }
}

function clearChart() {
  sampleRequest?.abort();
  sampleRequest = undefined;
  sampleButton.disabled = false;
  sampleStatus.textContent = '';
  disposeChronosphere?.();
  disposeChronosphere = undefined;
  chartSection.hidden = true;
  $('#natal-interpretation').replaceChildren();
  $('#natal-placements').replaceChildren();
  $('#natal-summary').textContent = '';
}

function resetBirthLookup() {
  cancelBirthRequest();
  placeChoice.replaceChildren();
  placeMatches.hidden = true;
  manualZone.hidden = true;
  zoneInput.value = '';
  useZone.setAttribute('aria-expanded', 'false');
  birthStatus.textContent = '';
  syncCalculate();
}

async function postBirth(path, data, signal) {
  const response = await fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    signal,
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.message ?? 'This request could not be completed.');
  return result;
}

function startBirthRequest(message) {
  cancelBirthRequest();
  const controller = new AbortController();
  activeBirthRequest = controller;
  findPlace.disabled = true;
  syncCalculate();
  birthStatus.textContent = message;
  return controller;
}

useZone.addEventListener('click', () => {
  cancelBirthRequest();
  manualZone.hidden = !manualZone.hidden;
  useZone.setAttribute('aria-expanded', String(!manualZone.hidden));
  placeMatches.hidden = !manualZone.hidden || !placeChoice.options.length;
  birthStatus.textContent = '';
  syncCalculate();
  if (!manualZone.hidden) zoneInput.focus();
});

findPlace.addEventListener('click', async () => {
  resetBirthLookup();
  const controller = startBirthRequest('Looking up the birthplace…');
  try {
    const { places } = await postBirth('/api/places', { place: birthPlace.value.trim() }, controller.signal);
    if (controller.signal.aborted) return;
    if (!places.length) {
      birthStatus.textContent = 'No matching birthplace. Edit the city name or enter its time zone directly.';
      return;
    }
    placeChoice.append(element('option', 'Choose a birthplace', { value: '' }));
    for (const place of places) {
      placeChoice.append(element('option', place.label + ' · ' + place.timeZone, { value: place.timeZone }));
    }
    if (places.length === 1) placeChoice.selectedIndex = 1;
    placeMatches.hidden = false;
    birthStatus.textContent = 'Confirm the birthplace before calculating.';
    placeChoice.focus();
  } catch (error) {
    if (!controller.signal.aborted) birthStatus.textContent = error.message;
  } finally {
    finishBirthRequest(controller);
  }
});

function renderNatal({ chart, result }, { example = false } = {}) {
  $('#natal-title').textContent = example ? 'Sample natal chart' : 'Your natal chart';
  const placements = chart.facts.filter(({ kind }) => kind === 'placement');
  const aspects = chart.facts.filter(({ kind }) => kind === 'aspect');
  $('#natal-summary').textContent = chart.birthTimeKnown
    ? 'Tropical, geocentric positions calculated in ' + chart.timeZone + '. This version covers planetary placements and major aspects.'
    : 'Birth time is unknown. Only signs stable across the local day in ' + chart.timeZone + ' are shown. Exact degrees, aspects, houses and angles are omitted.';

  const data = $('#natal-placements');
  data.replaceChildren(element('h3', 'Calculated placements'));
  const list = element('dl', undefined, { class: 'natal-placement-list' });
  for (const { body, sign, degree } of placements) {
    const value = degree === undefined ? sign : sign + ' · ' + (Math.floor(degree * 10) / 10).toFixed(1) + '°';
    const row = element('div');
    row.append(element('dt', body), element('dd', value));
    list.append(row);
  }
  data.append(list);
  if (aspects.length) {
    const detail = element('details');
    const aspectList = element('ul');
    for (const aspect of aspects) aspectList.append(element('li', aspect.label + ' · orb ' + aspect.orb.toFixed(1) + '°'));
    detail.append(element('summary', 'Major aspects'), aspectList);
    data.append(detail);
  }

  const synopsis = $('#natal-interpretation');
  synopsis.replaceChildren(element('h3', 'Symbolic synopsis'));
  synopsis.append(element('p', 'Astrology offers a symbolic lens for reflection. It has no scientific validation for determining personality or predicting events.'));
  if (result.status === 'ready') {
    const [theme] = result.reading.themes;
    synopsis.append(element('h3', theme.title));
    for (const [label, field] of [
      ['Revelation', 'revelation'], ['Gift', 'gift'], ['Shadow', 'shadow'],
      ['Blind spot', 'blindSpot'], ['Alchemy', 'alchemy'], ['Direction', 'direction'], ['Reflection', 'reflection'],
    ]) {
      const value = Array.isArray(theme[field]) ? theme[field].join(' ') : theme[field];
      synopsis.append(element('h4', label), element('p', value));
    }
    synopsis.append(element('p', theme.uncertainty));
    const sources = element('details');
    const references = element('ul');
    for (const source of result.reading.sourceReferences.filter(({ id }) => theme.evidenceReferences.includes(id))) {
      references.append(element('li', source.label + '. ' + source.description));
    }
    sources.append(element('summary', 'Sources for this synopsis'), references);
    synopsis.append(sources);
  } else {
    synopsis.append(element('p', result.message));
  }
  disposeChronosphere?.();
  disposeChronosphere = mountChronosphere($('#chronosphere'), chart, result);
  chartSection.hidden = false;
  $('#natal-title').focus();
}

sampleButton.addEventListener('click', async () => {
  cancelBirthRequest();
  clearChart();
  const controller = new AbortController();
  sampleRequest = controller;
  sampleButton.disabled = true;
  sampleStatus.textContent = 'Opening the sample chart…';
  try {
    const response = await postBirth('/api/natal', {
      date: '2000-01-01', time: '12:00', timeZone: 'UTC',
    }, controller.signal);
    if (controller.signal.aborted) return;
    renderNatal(response, { example: true });
    sampleStatus.textContent = '';
  } catch (error) {
    if (!controller.signal.aborted) sampleStatus.textContent = error.message;
  } finally {
    if (sampleRequest === controller) {
      sampleRequest = undefined;
      sampleButton.disabled = false;
    }
  }
});

calculate.addEventListener('click', async () => {
  const timeZone = chosenZone();
  if (!timeZone) return;
  clearChart();
  const controller = startBirthRequest('Calculating your natal chart…');
  try {
    const response = await postBirth('/api/natal', {
      date: birthDate.value, time: unknownBirthTime.checked ? null : birthTime.value, timeZone,
    }, controller.signal);
    if (controller.signal.aborted) return;
    renderNatal(response);
    birthStatus.textContent = 'Your natal chart is ready.';
  } catch (error) {
    if (!controller.signal.aborted) birthStatus.textContent = error.message;
  } finally {
    finishBirthRequest(controller);
  }
});

for (const control of [placeChoice, zoneInput]) {
  control.addEventListener('input', () => {
    cancelBirthRequest();
    clearChart();
    birthStatus.textContent = '';
    syncCalculate();
  });
}
for (const zone of Intl.supportedValuesOf?.('timeZone') ?? []) {
  $('#birth-zone-list').append(element('option', undefined, { value: zone }));
}
birthForm.addEventListener('input', ({ target }) => {
  if (!birthFields.includes(target) && target !== unknownBirthTime) return;
  resetBirthLookup();
  clearChart();
});
$('#birth-clear').addEventListener('click', () => {
  birthForm.reset();
  resetBirthLookup();
  clearChart();
  for (const selector of ['#review-date', '#review-time', '#review-place']) $(selector).textContent = '';
  $('#birth-uncertainty').hidden = true;
  birthPlace.setCustomValidity('');
  syncBirthTime();
  showBirthFace(0);
  focusBirthField(0);
});

let dragStart;

function finishRelicDrag() {
  dragStart = undefined;
  delete relicStage.dataset.dragging;
  relicBody.style.removeProperty('--drag-x');
  relicBody.style.removeProperty('--drag-y');
}

const dragAngle = (distance) => Math.max(-32, Math.min(32, distance / 3)) + 'deg';

relicStage.addEventListener('pointerdown', (event) => {
  if (!event.isPrimary || event.button !== 0) return;
  dragStart = { id: event.pointerId, x: event.clientX, y: event.clientY };
  relicStage.setPointerCapture(event.pointerId);
});
relicStage.addEventListener('pointermove', (event) => {
  if (dragStart?.id !== event.pointerId) return;
  const dx = event.clientX - dragStart.x;
  const dy = event.clientY - dragStart.y;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 6) return;
  relicStage.dataset.dragging = '';
  relicBody.style.setProperty('--drag-x', dragAngle(-dy));
  relicBody.style.setProperty('--drag-y', dragAngle(dx));
});
relicStage.addEventListener('pointerup', (event) => {
  if (dragStart?.id !== event.pointerId) return;
  const dx = event.clientX - dragStart.x;
  const dy = event.clientY - dragStart.y;
  finishRelicDrag();
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 38) return;

  let index = 0;
  if (Math.abs(dx) >= Math.abs(dy)) index = dx < 0 ? 2 : 0;
  else if (dy > 0) index = 1;

  if (index === currentFace) return;
  showBirthFace(index);
  turnButtons[index].focus({ preventScroll: true });
});
relicStage.addEventListener('lostpointercapture', finishRelicDrag);

syncBirthTime();
for (const button of [...turnButtons, ...nextButtons, $('#birth-submit')]) button.disabled = false;

renderEntries();
loadCompass();
