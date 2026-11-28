const $ = (selector) => document.querySelector(selector);
function element(tag, text, attrs = {}) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  return node;
}

const themePanel = $('#theme');
const controls = [...document.querySelectorAll('[data-state]')];
const perspectives = {
  strength: ['Gift', 'gift'],
  shadow: ['Shadow', 'shadow'],
  integration: ['Alchemy', 'alchemy'],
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
const cubeStage = $('.cube-stage');
const cubeBody = $('.cube-body');
const cubeFaces = [...birthForm.querySelectorAll('[data-birth-face]')];
const turnButtons = [...birthForm.querySelectorAll('[data-birth-turn]')];
const nextButtons = [...birthForm.querySelectorAll('[data-birth-next]')];
const birthFields = [birthDate, birthTime, birthPlace];
let currentFace = 0;
let quarterTurns = 0;

function showBirthFace(index) {
  // Take the shorter route around the cube, including across the last face.
  let delta = index - currentFace;
  if (delta > 2) delta -= 4;
  if (delta < -2) delta += 4;
  quarterTurns += delta;
  currentFace = index;
  cubeStage.dataset.face = cubeFaces[index].dataset.birthFace;
  cubeBody.style.setProperty('--turn', (12 - 90 * quarterTurns) + 'deg');
  cubeBody.style.setProperty('--face-angle', (-90 * quarterTurns) + 'deg');
  cubeFaces.forEach((face, i) => { face.inert = i !== index; });
  turnButtons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
}

function syncBirthTime() {
  birthTime.disabled = unknownBirthTime.checked;
  birthTime.required = !unknownBirthTime.checked;
}

function focusBirthField(index) {
  (index === 1 && unknownBirthTime.checked ? unknownBirthTime : birthFields[index]).focus({ preventScroll: true });
}

function showIncompleteBirthField(index) {
  showBirthFace(index);
  birthFields[index].reportValidity();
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
  if (currentFace === 3) return;
  if (currentFace < 2) {
    nextButtons[currentFace].click();
    return;
  }
  const place = birthPlace.value.trim();
  birthPlace.setCustomValidity(place ? '' : 'Enter your city or town, with region and country.');
  const incomplete = birthFields.findIndex((field) => !field.validity.valid);
  if (incomplete >= 0) {
    showIncompleteBirthField(incomplete);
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
$('#birth-clear').addEventListener('click', () => {
  birthForm.reset();
  for (const selector of ['#review-date', '#review-time', '#review-place']) $(selector).textContent = '';
  $('#birth-uncertainty').hidden = true;
  birthPlace.setCustomValidity('');
  syncBirthTime();
  showBirthFace(0);
  focusBirthField(0);
});

let dragStart;

function finishCubeDrag() {
  dragStart = undefined;
  delete cubeStage.dataset.dragging;
  cubeBody.style.removeProperty('--drag-angle');
}

cubeStage.addEventListener('pointerdown', (event) => {
  if (!event.isPrimary || event.button !== 0 || event.target.closest('input, label, button, dd')) return;
  dragStart = { id: event.pointerId, x: event.clientX, y: event.clientY };
  cubeStage.setPointerCapture(event.pointerId);
});
cubeStage.addEventListener('pointermove', (event) => {
  if (dragStart?.id !== event.pointerId) return;
  const dx = event.clientX - dragStart.x;
  const dy = event.clientY - dragStart.y;
  if (Math.abs(dx) <= Math.max(8, Math.abs(dy))) return;
  cubeStage.dataset.dragging = '';
  cubeBody.style.setProperty('--drag-angle', Math.max(-24, Math.min(24, dx / 4)) + 'deg');
});
cubeStage.addEventListener('pointerup', (event) => {
  if (dragStart?.id !== event.pointerId) return;
  const dx = event.clientX - dragStart.x;
  const dy = event.clientY - dragStart.y;
  finishCubeDrag();
  if (Math.abs(dx) < 42 || Math.abs(dx) <= Math.abs(dy)) return;

  const index = currentFace === 3 ? 2 : Math.max(0, Math.min(2, currentFace + (dx < 0 ? 1 : -1)));
  if (index === currentFace) return;
  showBirthFace(index);
  turnButtons[index].focus({ preventScroll: true });
});
cubeStage.addEventListener('lostpointercapture', finishCubeDrag);

syncBirthTime();
for (const button of [...turnButtons, ...nextButtons, $('#birth-submit')]) button.disabled = false;

renderEntries();
loadCompass();
