import { anglePairFor, angleLearningEvidence } from './angle-learning.js';
import { nodeAxisId, nodeLearningEvidence } from './node-learning.js';
import { renderChartSignatures } from './chart-signatures.js';
import { developmentSections, practiceOptions } from './reading-practice.js';
import { compassInscription, compassStudy } from './compass-study.js';
import { portraitInfluences, drawCelestialPortrait } from './celestial-portrait.js';
import { mountLearning } from './learning.js';
import { bindBirthDate } from './birth-date.js';
import { readProfiles, makeProfile, saveProfile, deleteProfile, deleteAllProfiles, matchingOccurrence, readPreferredProfile, setPreferredProfile, profileStorageKey, preferredProfileKey } from './birth-profiles.js';
import { bindBirthplaceSuggestions } from './birthplace.js';
import { canAutoOpenChart } from './birth-entry-flow.js';
import { renderPersonalNatalPortrait } from './personal-natal-portrait.js?v=4';
import { drawOpeningWheel, mountChronosphere } from './chronosphere.js';
import { renderConvergence } from './convergence.js';
import { mountSkyLens } from './sky-lens.js';

const $ = (selector) => document.querySelector(selector);
function element(tag, text, attrs = {}) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  return node;
}

const viewport = $('#content');
const instrument = viewport.closest('.stone-workspace');
const workspacePanels = [...viewport.querySelectorAll('[data-workspace]')];
const workspaceLinks = [...document.querySelectorAll('.workspace-nav a, .wordmark')];
const routes = {
  '#entrance': ['entrance', '#entrance-title'],
  '#birth-details': ['entrance', '#birth-details-title'],
  '#natal-chart': ['natal-chart', '#natal-title'],
  '#chronosphere': ['natal-chart', '#chronosphere-title'],
  '#natal-reading': ['natal-reading', '#natal-reading-title'],
  '#natal-placements': ['natal-reading', '#natal-placements'],
  '#learn': ['learn', '#learn-title'],
  '#forge': ['forge', '#forge-title'],
  '#garden': ['garden', '#garden-title'],
  '#convergence': ['convergence', '#convergence-title'],
  '#convergence-birth': ['entrance', '#birth-details-title'],
};
let activeRoute;
let readingOrigin;
let axisEvidence = new Map();
let lessonOrigin;
let learning;

function syncChartReturn() {
  const button = $('#return-to-chart-reading');
  button.textContent = 'Return to this reading';
  if (lessonOrigin?.route === '#learn') {
    const lesson = lessonOrigin.control.dataset.lessonId === 'aspects-and-orbs' ? 'Aspects and orbs' :
      lessonOrigin.id === nodeAxisId ? 'Mean Lunar Nodes' : 'the angle lesson';
    button.textContent = 'Return to ' + lesson;
  }
  button.hidden = !(lessonOrigin || readingOrigin);
}

function clearLessonOrigin() {
  lessonOrigin = undefined;
  syncChartReturn();
}

function captureLessonOrigin(control, id) {
  lessonOrigin = { control, route: activeRoute, scroll: viewport.scrollTop, perspective, id, chartEvidence: axisEvidence };
  syncChartReturn();
}

function restoreLessonOrigin() {
  const origin = lessonOrigin;
  clearLessonOrigin();
  if (!origin || origin.chartEvidence !== axisEvidence) return;
  navigateWorkspace(origin.route);
  if (origin.route === '#forge') {
    if (compassFocus.value !== origin.id) selectCompassFocus(origin.id);
    setCompassPerspective(origin.perspective);
  }
  if (['#chronosphere', '#natal-chart'].includes(origin.route) && $('#chronosphere-point').value !== origin.id) {
    inspectChartFact(origin.id);
  }
  const control = origin.control.isConnected ? origin.control :
    origin.route === '#learn' ? $('#learn [data-find-focus="' + origin.id + '"]') :
    origin.route === '#forge' ? $('#theme .axis-lesson-entry') : $('#chronosphere .axis-lesson-entry');
  control?.focus({ preventScroll: true });
  viewport.scrollTop = origin.scroll;
}

function axisLessonEntry(id) {
  const pair = anglePairFor(id);
  const button = element('button', pair ? 'Learn about ' + pair.labels.join('–') : 'Learn about Mean Lunar Nodes', {
    type: 'button', class: 'axis-lesson-entry' + (pair ? '' : ' node-lesson-link'), 'data-lesson-focus': id,
  });
  button.addEventListener('click', () => {
    captureLessonOrigin(button, id);
    navigateWorkspace('#learn');
    learning.openAxisLesson(id);
  });
  return button;
}

function renderLessonBridge(root, id) {
  root.replaceChildren();
  const evidence = axisEvidence.get(id);
  if (!evidence) {
    root.append(element('p', id !== nodeAxisId ? 'A verified birth time, birthplace and both calculated angles are needed to trace this axis.' : 'A chart with a known birth time and a calculated node axis is needed to trace this lesson.'));
    return;
  }
  const find = element('button', 'Find this in my chart', { type: 'button', 'data-find-focus': id });
  if (id === nodeAxisId) find.dataset.findNode = '';
  find.addEventListener('click', () => {
    const menu = $('#chronosphere-point');
    if (axisEvidence.get(id) !== evidence || !Array.from(menu.options).some(option => option.value === evidence.id)) return;
    if (!lessonOrigin) captureLessonOrigin(find, id);
    inspectChartFact(evidence.id);
    navigateWorkspace('#chronosphere');
    const plaque = $('[data-chronosphere-open-detail]');
    plaque.focus({ preventScroll: true });
    plaque.scrollIntoView({ block: 'nearest' });
  });
  const actions = element('div', undefined, { class: 'workspace-actions' });
  actions.append(find);
  if (lessonOrigin && lessonOrigin.route !== '#learn') {
    const back = element('button', 'Return to this reading', { type: 'button' });
    back.addEventListener('click', restoreLessonOrigin);
    actions.append(back);
  }
  root.append(element('h4', natalCompass?.example ? 'Calculated sample axis' : 'Your calculated axis'),
    ...evidence.endpoints.map(text => element('p', text)), actions);
}
function clearReadingOrigin(){ readingOrigin=undefined; $('#return-to-chart-reading').hidden=true; $('#compass-return-reading')?.remove(); }
function rememberReadingOrigin(link){
  if(!['#natal-reading','#natal-placements'].includes(activeRoute))return;
  readingOrigin={link,route:activeRoute,scroll:viewport.scrollTop}; $('#return-to-chart-reading').hidden=false;
}
function returnToReading(){
  const origin=readingOrigin;
  clearReadingOrigin();
  if(!origin?.link.isConnected)return;
  navigateWorkspace(origin.route);
  origin.link.focus({preventScroll:true});
  viewport.scrollTop=origin.scroll;
}
$('#return-to-chart-reading').addEventListener('click', () => lessonOrigin ? restoreLessonOrigin() : returnToReading());

function showWorkspace(hash, { focus = true } = {}) {
  let route = Object.hasOwn(routes, hash) ? hash : '#natal-chart';
  if (route === '#convergence-birth' && !canEnterSecondProfile()) {
    route = '#convergence';
    window.history.replaceState(null, '', route);
  }
  if (['#birth-details','#convergence-birth'].includes(activeRoute) && route !== activeRoute) cancelBirthRequest();
  setSecondProfileMode(route === '#convergence-birth');
  const [workspace, heading] = routes[route];
  if (lessonOrigin && !['#learn', '#chronosphere'].includes(route)) clearLessonOrigin();
  if (activeRoute !== route) viewport.scrollTop = 0;
  activeRoute = route;
  if (route === '#learn' && lessonOrigin?.route !== '#learn') learning?.refreshLessonBridge();
  viewport.dataset.view = route.slice(1);
  instrument.dataset.view = viewport.dataset.view;
  for (const panel of workspacePanels) panel.hidden = panel.dataset.workspace !== workspace;
  const activeLink = {
    '#chronosphere': '#natal-chart', '#natal-placements': '#natal-reading', '#convergence-birth': '#convergence',
  }[route] ?? route;
  for (const link of workspaceLinks) {
    if (link.hash === activeLink) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  if (focus) {
    const target = route === '#chronosphere' && $('#chronosphere').hidden ? $('#natal-title') : $(heading);
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
    if (route === '#natal-placements' || route === '#chronosphere') target.scrollIntoView?.({ block: 'nearest' });
  }
}

function navigateWorkspace(hash) {
  if (window.location.hash !== hash) window.history.pushState(null, '', hash);
  showWorkspace(hash);
}

document.addEventListener('click', (event) => {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = event.target.closest?.('a[href^="#"]');
  if (!link) return;
  if (link.hash === '#content') {
    event.preventDefault();
    viewport.focus({ preventScroll: true });
  } else if (Object.hasOwn(routes, link.hash)) {
    event.preventDefault();
    if (activeRoute === '#learn' && link.dataset.lessonId === 'aspects-and-orbs') {
      const aspect = $('#chronosphere-point optgroup[label="Aspects"] option:checked');
      if (aspect) captureLessonOrigin(link, aspect.value);
    }
    navigateWorkspace(link.hash);
  }
});
window.addEventListener('hashchange', () => showWorkspace(window.location.hash));

const themePanel = $('#theme');
const compassPreferences = $('#compass-preferences');
const compassFocus = $('#compass-focus');
const compassGeometry = $('.compass-geometry');
const compassStates = ['strength', 'shadow', 'integration'];
const compassStateCopy = {
  strength: ['Strengths', 'recognize the capacity'],
  shadow: ['Weaknesses', 'understand the possible cost'],
  integration: ['Integration', 'hold both qualities together'],
};
let illustration;
let natalCompass;
const portraitPanels = new Map();
let illustrationError;
let perspective = 'strength';

function createPortraitPanel(reading, theme) {
  const influences = portraitInfluences(reading, theme);
  if (!influences.some(({ sign }) => sign)) return null;
  const panel = element('section', undefined, { class: 'portrait-offer', 'aria-label': 'Celestial Portrait' });
  const generate = element('button', 'Generate Celestial Portrait', { type: 'button' });
  const result = element('div', undefined, { class: 'portrait-result' });
  const feedback = element('p', '', { role: 'status' });
  panel.append(element('h3', 'Celestial Portrait'),
    element('p', 'Turn the chart influences used in this reading into a symbolic landscape.'), generate, feedback, result);
  generate.addEventListener('click', () => {
    const canvas = element('canvas', undefined, { width: '960', height: '720', role: 'img' });
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      feedback.textContent = 'This browser could not render the portrait.';
      return;
    }
    const { focal, element: chartElement, motif } = drawCelestialPortrait(ctx, influences, canvas.width, canvas.height);
    canvas.setAttribute('aria-label', 'Stylized celestial landscape with ' + motif + ', inspired by ' + focal.label + '.');
    const sources = element('ul');
    sources.append(element('li', focal.label + ' · the traditional ' + chartElement.toLowerCase() + ' element inspires the palette and ' + motif + '.'));
    for (const fact of influences.filter((item) => item !== focal)) {
      sources.append(element('li', fact.label + (fact.bodies ? ' · illuminated connection.' : ' · secondary light marker.')));
    }
    const saveImage = element('button', 'Download portrait', { type: 'button' });
    saveImage.addEventListener('click', () => {
      canvas.toBlob((blob) => {
        if (!blob || !result.isConnected) return;
        const url = URL.createObjectURL(blob);
        element('a', undefined, { href: url, download: 'celestial-portrait.png' }).click();
        setTimeout(() => URL.revokeObjectURL(url), 10000);
      }, 'image/png');
    });
    result.replaceChildren(canvas, element('h4', 'Chart influences'), sources,
      element('p', 'This is an artistic interpretation of the chart influences.'), saveImage);
    generate.hidden = true;
    feedback.textContent = 'Your Celestial Portrait is ready.';
  });
  return panel;
}

function renderCompass() {
  const reading = natalCompass?.reading ?? illustration;
  if (!reading) {
    if (illustrationError) {
      const retry = element('button', 'Try again', { type: 'button' });
      retry.addEventListener('click', loadCompass);
      themePanel.replaceChildren(element('p', illustrationError), retry);
    } else themePanel.replaceChildren(element('p', 'Opening the illustration…'));
    return;
  }
  const themeKey = (item) => item.focusId ?? item.title;
  if (!natalCompass && compassFocus.options[0]?.value !== themeKey(reading.themes[0])) {
    compassFocus.replaceChildren(...reading.themes.map((item) => element('option', item.title, { value: themeKey(item) })));
  }
  const theme = reading.themes.find((item) => themeKey(item) === compassFocus.value) ?? reading.themes[0];
  compassPreferences.hidden = false;
  const isSample = natalCompass?.example;
  const inscription = compassInscription(theme, reading);
  $('#compass-inscription').replaceChildren(
    element('p', inscription.illustrative ? 'Illustrative pattern' : isSample ? 'Calculated sample context' : 'Your selected chart context', { class: 'eyebrow' }),
    element('p', inscription.title, { class: 'compass-inscription-title' }),
    ...inscription.lines.map((line) => element('p', line, { class: 'compass-inscription-detail' })),
  );
  const study = compassStudy(theme, reading);
  if (study.unavailable) {
    themePanel.replaceChildren(element('p', study.unavailable));
    $('#compass-inscription').replaceChildren();
    $('#garden-compass-practice')?.remove();
    return;
  }
  const sections = study.groups.map((group) => {
    const section = element('section', undefined, { id: 'compass-' + group.id, class: 'compass-study-section', 'aria-labelledby': 'compass-' + group.id + '-title' });
    section.append(element('p', group.subtitle, { class: 'eyebrow' }), element('h4', group.title, { id: 'compass-' + group.id + '-title', tabindex: '-1' }));
    if (!study.personal && study.evidence.length) {
      const evidence = element('div', undefined, { class: 'compass-evidence' });
      const labels = element('ul');
      labels.append(...study.evidence.map(({ label }) => element('li', label)));
      evidence.append(element('h5', isSample ? 'Calculated sample placements for this lens' : 'Your calculated placements for this lens'),
        labels, element('p', 'These are chart facts. The interpretation below is symbolic, not a prediction or a finding about personality.'));
      section.append(evidence);
    } else if (!study.personal) section.append(element('p', 'Illustrative symbolism only; no personal placement is assigned.'));
    if (group.lead) section.append(element('p', group.lead, { class: 'compass-reading-paragraph' }));
    section.append(element('p', group.narrative, { class: 'compass-reading-paragraph' }));
    for (const item of group.items) {
      if (item.text !== group.lead && item.text !== group.narrative) section.append(element('h5', item.title), element('p', item.text));
    }
    return section;
  });
  const foundations = element('details', undefined, { class: 'compass-foundations' });
  if (study.foundations.length) {
    foundations.append(element('summary', 'Understand the astrology in this chart'), element('p', 'Factual placements are listed above; the following is their symbolic definition.'));
    for (const section of study.foundations) {
      foundations.append(element('h5', section.title));
      for (const [, text] of section.items) foundations.append(element('p', text));
    }
  }
  const details = element('details');
  details.append(element('summary', study.personal ? 'From your chart' : 'Sources and uncertainty'));
  if (study.personal) {
    const points = new Set([...$('#chronosphere-point').options].map(({ value }) => value));
    const facts = element('ul');
    for (const { id, label } of study.evidence) {
      const item = element('li');
      item.append(points.has(id) ? traceChartFact(id, label) : label);
      facts.append(item);
    }
    details.append(facts);
    const axis = axisEvidence.get(theme.focusId);
    if (axis) details.append(element('h5', 'Calculated axis'));
    if (axis?.markers) details.append(...axis.endpoints.map(text => element('p', text)));
    if (study.convention) details.append(element('p', study.convention));
    if (axis) details.append(element('h5', 'Symbolic tradition'), element('p', axis.convention));
  }
  for (const source of [...reading.sourceReferences.filter((item) =>
    theme.evidenceReferences.includes(item.id) && (!study.personal || item.kind !== 'calculated')), ...study.sources]) {
    const entry = element('p', source.label + '. ' + (source.description ?? 'Calculated chart detail.'));
    if (source.url) entry.append(' ', element('a', 'Read the reference', { href: source.url }));
    details.append(entry);
  }
  details.append(element('p', theme.uncertainty), element('p', 'No house or degree is supplied by this Compass unless that detail was calculated.'));
  const practiceChoice = element('select', undefined, { id: 'compass-practice-choice' });
  practiceChoice.append(...practiceOptions(theme).map((action) => element('option', action, { value: action })));
  const takeAction = element('button', 'Use this practice in The Garden', { type: 'button' });
  takeAction.addEventListener('click', () => {
    const input = $('#practice-text');
    if (input.disabled) { navigateWorkspace('#garden'); return; }
    if (input.value.trim() && !window.confirm('Replace the practice draft with this suggestion?')) return;
    resetForm($('#practice'));
    $('#category').value = 'Creative experiment';
    input.value = practiceChoice.value;
    navigateWorkspace('#garden');
    input.focus();
  });
  const optionalPractice=element('details',undefined,{class:'compass-optional-practice'});
  optionalPractice.append(element('summary','Optional reflection and practices'),element('p',theme.reflection),element('label','Choose an optional practice',{for:practiceChoice.id}),practiceChoice,takeAction);
  $('#garden-compass-practice')?.remove();
  const gardenLink = element('a', 'Reflect in The Garden', { href: '#garden' });
  if (study.personal) {
    optionalPractice.id = 'garden-compass-practice';
    optionalPractice.firstChild.textContent = theme.title + ' · Optional reflection and practices';
    $('#chart-reflection-content').append(optionalPractice);
    gardenLink.addEventListener('click', () => {
      $('#chart-reflection-tools').open = true;
      optionalPractice.open = true;
    });
  }
  themePanel.replaceChildren(
    element('p', natalCompass ? (isSample ? 'Sample natal reading' : 'Your natal reading') : 'Illustrative reading', { class: 'eyebrow' }),
    element('h3', theme.title), ...(study.personal ? [] : [element('p', theme.revelation, { class: 'compass-chart-detail' })]),
    element('p', reading.uncertainty + ' Astrology is a symbolic tradition. It has no scientific validation for determining personality or predicting events.', { class: 'compass-symbolic-note' }),
    ...sections, ...(study.foundations.length ? [foundations] : []),
    ...(theme.focusId === nodeAxisId || anglePairFor(theme.focusId) ? [axisLessonEntry(theme.focusId)] : []),
    ...(study.personal ? [details, gardenLink] : [optionalPractice, details]),
  );
  if(readingOrigin?.link.isConnected){const back=element('button','Return to this reading',{type:'button',id:'compass-return-reading'});back.addEventListener('click',returnToReading);themePanel.prepend(back);}
  setCompassPerspective(perspective);
  themePanel.setAttribute('aria-label', natalCompass ? 'Natal interpretation' : 'Illustrative interpretation');
  if (natalCompass) {
    if (!portraitPanels.has(theme.focusId)) portraitPanels.set(theme.focusId, createPortraitPanel(reading, theme));
    const portraitPanel = portraitPanels.get(theme.focusId);
    if (portraitPanel) themePanel.append(portraitPanel);
  } else themePanel.append(element('a', 'Read your chart in the Compass', { href: '#birth-details', class: 'compass-birth-link' }));
}

compassFocus.addEventListener('change', renderCompass);

function setCompassPerspective(value) {
  if (!compassStates.includes(value)) return;
  perspective = value;
  instrument.dataset.perspective = value;
  compassGeometry.dataset.perspective = value;
  for (const button of document.querySelectorAll('[data-compass-select]')) {
    button.setAttribute('aria-pressed', String(button.dataset.compassSelect === value));
  }
  const [label, meaning] = compassStateCopy[value];
  $('#compass-state-note').textContent = label + ' · ' + meaning + '.';
  for (const section of document.querySelectorAll('.compass-study-section')) {
    const selected = section.id === 'compass-' + value;
    section.classList.toggle('compass-section-selected', selected);
    section.hidden = !selected;
  }
}

// The engraved touch regions are the only perspective selectors.
for (const button of document.querySelectorAll('[data-compass-select]')) {
  button.addEventListener('click', () => {
    setCompassPerspective(button.dataset.compassSelect);
    const target = $('#compass-' + perspective + '-title');
    if (!target) return;
    // On stacked layouts reveal the selected heading; on wide layouts avoid
    // disturbing a reading already in view. Keep keyboard focus on the dial.
    const targetRect = target.getBoundingClientRect();
    const viewportRect = viewport.getBoundingClientRect();
    if (targetRect.top < viewportRect.top || targetRect.bottom > viewportRect.bottom) {
      target.scrollIntoView({ behavior: 'auto', block: 'nearest', inline: 'nearest' });
    }
  });
}
function selectCompassFocus(id) {
  if (!natalCompass?.reading.themes.some(({ focusId }) => focusId === id)) return;
  compassFocus.value = id;
  renderCompass();
}

async function loadCompass() {
  illustrationError = undefined;
  try {
    const response = await fetch('/api/reading');
    if (!response.ok) throw new Error('Unavailable');
    const result = await response.json();
    if (result.status === 'ready') illustration = result.reading;
    else illustrationError = result.message;
  } catch {
    illustrationError = 'The illustration could not be loaded.';
  }
  renderCompass();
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
const birthCalendar = bindBirthDate($('#birth-calendar'), birthDate);
const birthTime = $('#birth-time');
const birthHour = $('#birth-hour');
const birthMinute = $('#birth-minute');
const birthPeriods = [...document.querySelectorAll('input[name="birth-period"]')];
const birthTimeError = $('#birth-time-error');
const unknownBirthTime = $('#birth-time-unknown');
const approximateBirthTime = $('#birth-time-approximate');
const entryMode = $('#birth-entry-mode');
const confirmBirth = $('#birth-confirm');
const occurrencePanel = $('#birth-occurrences');
const occurrenceOptions = $('#birth-occurrence-options');
const birthPlace = $('#birth-place');
const relicStage = $('.relic-stage');
const relicOpen = $('#relic-open');
const relicBody = $('.relic-body');
const birthSteps = [...birthForm.querySelectorAll('[data-birth-face]')];
const turnButtons = [...birthForm.querySelectorAll('[data-birth-turn]')];
const nextButtons = [...birthForm.querySelectorAll('[data-birth-next]')];
const birthFields = [birthDate, birthTime, birthPlace];
const orientations = [[0, 0], [-90, 0], [0, -90], [0, 90]];
const useZone = $('#birth-use-zone');
const manualZone = $('#birth-manual-zone');
const zoneInput = $('#birth-zone');
const calculate = $('#birth-submit');
const birthStatus = $('#birth-status');
const sampleButtons = [...document.querySelectorAll('[data-chart-sample]')];
const sampleStatuses = [...document.querySelectorAll('[data-sample-status]')];

function setSampleState({ busy = false, message = '' } = {}) {
  for (const button of sampleButtons) button.disabled = busy;
  for (const status of sampleStatuses) status.textContent = message;
}

function setChartReady(ready) {
  for (const element of document.querySelectorAll('[data-chart-empty]')) element.hidden = ready;
  $('#chart-reading-action').hidden = !ready;
  $('#chart-profile-actions').hidden = !ready;
  $('#natal-results').hidden = !ready;
}
let activeBirthRequest;
let sampleRequest;
let disposeChronosphere;
let currentFace = 0;
let openFace = null;
let selectedPlace;
let primaryInput;
let skyLens;
let primaryPlaceLabel='';
let loadedProfile;
let primaryForm;
let pairSampleRequest;
const pairPermission = $('#convergence-permission');
const pairStatus = $('#convergence-status');
const pairResult = $('#convergence-result');
const pairStart = $('#convergence-add-second');
const pairSample = $('#convergence-sample');

function canEnterSecondProfile() {
  return Boolean(primaryInput && pairPermission.checked);
}

function updateConvergenceIntake() {
  $('#convergence-primary').textContent = primaryInput
    ? 'Your natal chart is ready as Person A.' : 'Calculate your natal chart to use it as Person A.';
  $('#convergence-add-primary').hidden = Boolean(primaryInput);
  $('#convergence-consent').hidden = !primaryInput;
  pairStart.disabled = !canEnterSecondProfile();
}

function clearComparison({ resetPermission = true } = {}) {
  pairSampleRequest?.abort();
  pairSampleRequest = undefined;
  pairSample.disabled = false;
  if (resetPermission) pairPermission.checked = false;
  pairStatus.textContent = '';
  pairResult.replaceChildren();
  $('#convergence-intake').hidden = false;
  $('#convergence-clear').hidden = true;
  updateConvergenceIntake();
}

function setSecondProfileMode(enabled) {
  if (enabled === Boolean(primaryForm)) return;
  if (enabled) {
    primaryForm = {
      date: birthDate.value, hour: birthHour.value, minute: birthMinute.value, period: chosenPeriod(),
      unknown: unknownBirthTime.checked, place: birthPlace.value, selectedPlace, manual: !manualZone.hidden,
      zone: zoneInput.value, currentFace, open: openFace !== null,
      quickEntry, time: birthTime.value, approximate: approximateBirthTime.checked, loadedProfile,
      reviewTime: $('#review-time').textContent, reviewZone: $('#review-zone').textContent,
    };
    setQuickEntry(false);
  }
  clearBirthForm();
  if (!enabled) {
    const saved = primaryForm;
    primaryForm = undefined;
    loadedProfile=saved.loadedProfile;
    $('#birth-profile-name').value=loadedProfile?.name??'';
    birthDate.value = saved.date;
    birthHour.value = saved.hour;
    birthMinute.value = saved.minute;
    for (const period of birthPeriods) period.checked = period.value === saved.period;
    unknownBirthTime.checked = saved.unknown;
    approximateBirthTime.checked = saved.approximate;
    birthTime.value = saved.time;
    setQuickEntry(saved.quickEntry);
    birthPlace.value = saved.place;
    selectedPlace = saved.selectedPlace;
    setManualZone(saved.manual);
    zoneInput.value = saved.zone;
    birthCalendar.reset();
    syncBirthTime();
    if (saved.currentFace === 3 && primaryInput) {
      updateBirthReview(primaryInput, { timeZone: saved.reviewZone });
      $('#review-time').textContent = saved.reviewTime;
      showCompletedBirthReview();
    }
    showBirthFace(saved.currentFace, { open: saved.open });
    pairPermission.checked = false;
    updateConvergenceIntake();
  }
  $('#birth-details-title').textContent = enabled ? 'Person B’s birth details' : 'Your birth details';
  $('#comparison-entry-note').hidden = !enabled;
  calculate.textContent = enabled ? 'Compare the charts' : 'Continue';
  calculate.hidden = !enabled && manualZone.hidden;
  entryMode.hidden = enabled;
  approximateBirthTime.closest('label').hidden = false;
  renderBirthProfiles();
}

function presentComparison(comparison) {
  pairStatus.textContent = '';
  $('#convergence-intake').hidden = true;
  $('#convergence-clear').hidden = false;
  return renderConvergence(pairResult, comparison, element);
}

pairPermission.addEventListener('change', updateConvergenceIntake);
pairStart.addEventListener('click', () => {
  if (!canEnterSecondProfile()) return;
  clearComparison({ resetPermission: false });
  navigateWorkspace('#convergence-birth');
});
$('#convergence-clear').addEventListener('click', () => {
  clearComparison();
  $('#convergence-title').focus({ preventScroll: true });
});
pairSample.addEventListener('click', async () => {
  const controller = new AbortController();
  pairSampleRequest = controller;
  pairSample.disabled = true;
  pairStatus.textContent = 'Calculating sample synastry…';
  try {
    const comparison = await postBirth('/api/synastry', { example: true }, controller.signal);
    if (!controller.signal.aborted) {
      const heading = presentComparison(comparison);
      if (activeRoute === '#convergence') heading.focus({ preventScroll: true });
    }
  } catch (error) {
    if (!controller.signal.aborted) pairStatus.textContent = error.message;
  } finally {
    if (pairSampleRequest === controller) {
      pairSampleRequest = undefined;
      pairSample.disabled = false;
    }
  }
});
let quickEntry = false;
let reviewedInput;

function showBirthFace(index, { open = true } = {}) {
  if ((!quickEntry && index !== 2) || !open || index === 3) placeSearch.hide();
  const [pitch, yaw] = orientations[index];
  currentFace = index;
  openFace = open ? index : null;
  $('#birth-privacy').hidden = !open;
  const face = birthSteps[index];
  const title = ['birth date', 'birth time', 'birthplace', 'birth details'][index];
  relicOpen.setAttribute('aria-label', (open ? 'Close ' : 'Open ') + title);
  relicOpen.setAttribute('aria-controls', face.id);
  relicOpen.setAttribute('aria-expanded', String(open));
  relicStage.toggleAttribute('data-open', open);
  relicStage.dataset.face = birthSteps[index].dataset.birthFace;
  relicBody.style.setProperty('--pitch', pitch + 'deg');
  relicBody.style.setProperty('--yaw', yaw + 'deg');
  birthSteps.forEach((step, i) => {
    step.hidden = quickEntry && open && index < 3 ? i === 3 : i !== openFace;
  });
  turnButtons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === openFace)));
}

const validClockPart = (value, min, max) => /^\d{1,2}$/.test(value.trim()) && +value >= min && +value <= max;
const chosenPeriod = () => birthPeriods.find(({ checked }) => checked)?.value;
const padClockPart = (value) => String(Number(value)).padStart(2, '0');

function syncBirthTime() {
  const unknown = unknownBirthTime.checked;
  for (const field of [birthTime, birthHour, birthMinute, approximateBirthTime, ...birthPeriods]) field.disabled = unknown;
  birthTime.required = !unknown;
  if (quickEntry) return;
  const period = chosenPeriod();
  const valid = validClockPart(birthHour.value, 1, 12) && validClockPart(birthMinute.value, 0, 59) && period;
  const hour = Number(birthHour.value) % 12 + (period === 'PM' ? 12 : 0);
  birthTime.value = !unknown && valid ? padClockPart(hour) + ':' + padClockPart(birthMinute.value) : '';
  birthTimeError.textContent = '';
}

function focusBirthField(index) {
  birthSteps[index].scrollIntoView?.({ block: 'nearest' });
  if (quickEntry && index < 3) return birthFields[index].focus({ preventScroll: true });
  if (index === 0) return birthCalendar.focus();
  $(['', '#birth-time-heading', '#birth-place-heading', '#birth-review-title'][index]).focus({ preventScroll: true });
}

function toggleBirthFace(index) {
  const open = openFace !== index;
  showBirthFace(index, { open });
  if (open) focusBirthField(index);
}

function reportBirthTime() {
  let target;
  if (!validClockPart(birthHour.value, 1, 12)) {
    birthTimeError.textContent = 'Enter an hour from 1 to 12.';
    target = birthHour;
  } else if (!validClockPart(birthMinute.value, 0, 59)) {
    birthTimeError.textContent = 'Enter a minute from 00 to 59.';
    target = birthMinute;
  } else {
    birthTimeError.textContent = 'Choose AM or PM.';
    target = birthPeriods[0];
  }
  target.focus();
}

unknownBirthTime.addEventListener('change', () => {
  if (unknownBirthTime.checked) approximateBirthTime.checked = false;
  syncBirthTime();
});

entryMode.addEventListener('click', () => {
  cancelBirthRequest();
  if (quickEntry) {
    const [hour, minute] = birthTime.value.split(':');
    birthHour.value = hour ? Number(hour) % 12 || 12 : '';
    birthMinute.value = minute ?? '';
    for (const period of birthPeriods) period.checked = Boolean(hour) && period.value === (Number(hour) >= 12 ? 'PM' : 'AM');
    birthCalendar.reset();
  }
  setQuickEntry(!quickEntry);
  birthStatus.textContent = '';
  syncBirthTime();
  navigateWorkspace('#birth-details');
  showBirthFace(0);
  focusBirthField(0);
});

function setQuickEntry(enabled) {
  quickEntry = enabled;
  birthForm.toggleAttribute('data-quick-entry', quickEntry);
  for (const selector of ['.birth-instrument', '#birth-calendar', '.birth-clock-fields', '.birth-period']) {
    birthForm.querySelector(selector).hidden = quickEntry;
  }
  for (const control of nextButtons) control.hidden = quickEntry;
  for (const control of [birthDate, birthTime, $('#quick-date-label')]) control.hidden = !quickEntry;
  entryMode.textContent = quickEntry ? 'Use the birth stone' : 'Quick birth entry';
}

nextButtons.forEach((button, index) => {
  button.addEventListener('click', () => {
    if (index === 0 && !birthDate.validity.valid) {
      $('#birth-calendar [data-birth-selected]').textContent = 'Choose a birth date before continuing.';
      birthCalendar.focus();
      return;
    }
    if (index === 1 && !birthTime.validity.valid) {
      reportBirthTime();
      return;
    }
    showBirthFace(index + 1);
    focusBirthField(index + 1);
  });
});
turnButtons.forEach((button, index) => {
  button.addEventListener('click', () => toggleBirthFace(index));
});

const westernSettings = 'Tropical · Whole Sign';

function updateBirthReview(input, { timeZone, offset }, occurrences = [], { show = true } = {}) {
  const formatDate = new Intl.DateTimeFormat(undefined, { dateStyle: 'long', timeZone: 'UTC' });
  $('#review-date').textContent = formatDate.format(birthDate.valueAsDate);
  $('#review-time').textContent = input.time === null ? 'Unknown'
    : input.time + (input.timePrecision === 'approximate' ? ' (approximate)' : offset ? ' · UTC' + offset : '');
  $('#review-place').textContent = manualZone.hidden ? selectedPlace.label : 'Manual time zone';
  $('#review-zone').textContent = timeZone;
  $('#review-settings').textContent = westernSettings +
    (input.time === null || input.timePrecision === 'approximate' ? ' · houses omitted with uncertain time'
      : input.coordinates ? '' : ' · houses need a matched city');
  occurrenceOptions.replaceChildren();
  for (const { value, offset: adjustment } of occurrences) {
    const label = element('label', undefined, { class: 'birth-checkbox' });
    label.append(element('input', undefined, { type: 'radio', name: 'birth-occurrence', value,
      'aria-describedby': 'birth-occurrences-help' }),
      (value === 'earlier' ? 'First occurrence' : 'Second occurrence') + ' · UTC' + adjustment);
    occurrenceOptions.append(label);
  }
  const previousOccurrence=matchingOccurrence(loadedProfile?.birth,input);
  if(previousOccurrence) {
    const savedChoice=occurrenceOptions.querySelector('input[value="'+previousOccurrence+'"]');
    if(savedChoice)savedChoice.checked=true;
  }
  occurrencePanel.hidden = occurrences.length === 0;
  confirmBirth.hidden = false;
  $('#birth-view-chart').hidden = true;
  if (show) { showBirthFace(3); focusBirthField(3); }
}

function showCompletedBirthReview() {
  occurrencePanel.hidden = true;
  confirmBirth.hidden = true;
  $('#birth-view-chart').hidden = false;
}

function finishBirthRequest(controller) {
  if (activeBirthRequest !== controller) return;
  activeBirthRequest = undefined;
  calculate.disabled = false;
  confirmBirth.disabled = false;
  occurrencePanel.disabled = false;
}

function cancelBirthRequest() {
  if (activeBirthRequest) {
    activeBirthRequest.abort();
    finishBirthRequest(activeBirthRequest);
  }
}

function clearChart() {
  axisEvidence = new Map();
  clearLessonOrigin();
  learning?.refreshLessonBridge();
  clearReadingOrigin();
  $('#chart-reflection-tools').hidden=true; $('#chart-reflection-tools').open=false; $('#chart-reflection-content').replaceChildren();
  if (profileDialog.open) profileDialog.close();
  primaryInput = undefined;
  skyLens?.setProfile();
  primaryPlaceLabel='';
  $('#birth-profile-consent').checked=false;
  $('#chart-profile-status').textContent='';
  renderBirthProfiles();
  clearComparison();
  sampleRequest?.abort();
  sampleRequest = undefined;
  setSampleState();
  disposeChronosphere?.();
  disposeChronosphere = undefined;
  if (natalCompass) {
    natalCompass = undefined;
    portraitPanels.clear();
    compassPreferences.hidden = true;
    renderCompass();
  }
  setChartReady(false);
  $('#natal-title').textContent = 'Chronosphere';
  $('#natal-reading-title').textContent = 'Your natal reading';
  $('#personal-natal-portrait').replaceChildren();
  $('#personal-natal-portrait').hidden = true;
  $('#natal-interpretation').replaceChildren();
  $('#natal-placements').replaceChildren();
  $('#natal-summary').textContent = '';
  $('#chart-pattern').hidden = true;
  $('#chart-pattern').replaceChildren();
  $('#extra-hour-of-night').hidden = true;
  $('#extra-hour-of-night').open = false;
}

const placeSearch = bindBirthplaceSuggestions({
  input: birthPlace,
  list: $('#birth-place-suggestions'),
  status: $('#birth-place-status'),
  lookup: (place, signal) => postBirth('/api/places', { place }, signal),
  onEdit: () => {
    selectedPlace = undefined;
    calculate.hidden = !primaryForm && manualZone.hidden;
    birthPlace.setCustomValidity('');
    cancelBirthRequest();
    if (!primaryForm) clearChart();
    birthStatus.textContent = '';
  },
  onSelect: (place) => {
    selectedPlace = place;
    birthPlace.setCustomValidity('');
    birthStatus.textContent = '';
    if (!primaryForm && activeRoute === '#birth-details' && !birthFields.every((field) => field.validity.valid)) {
      const missing = birthFields.findIndex((field) => !field.validity.valid);
      if (missing === 0 || missing === 1) {
        showBirthFace(missing);
        focusBirthField(missing);
        birthStatus.textContent = missing === 0 ? 'Choose your birth date to open your chart.' : 'Enter your birth time or mark it unknown to open your chart.';
      }
    } else {
      maybeAutoOpenChart();
    }
  },
});

function resetBirthLookup() {
  cancelBirthRequest();
  placeSearch.reset();
  selectedPlace = undefined;
  setManualZone(false);
  zoneInput.value = '';
  birthStatus.textContent = '';
}

async function postBirth(path, data, signal) {
  const response = await fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    signal,
  });
  const result = await response.json().catch(() => null);
  if (!response.ok || !result) {
    const error = new Error(result?.message ?? 'The service could not complete your request. Please try again.');
    error.code = result?.code;
    error.occurrences = result?.occurrences;
    throw error;
  }
  return result;
}

function startBirthRequest(message) {
  cancelBirthRequest();
  const controller = new AbortController();
  activeBirthRequest = controller;
  calculate.disabled = true;
  confirmBirth.disabled = true;
  occurrencePanel.disabled = true;
  birthStatus.textContent = message;
  return controller;
}

function setManualZone(enabled) {
  manualZone.hidden = !enabled;
  useZone.setAttribute('aria-expanded', String(enabled));
  birthPlace.required = !enabled;
  zoneInput.required = enabled;
  calculate.hidden = !enabled && !primaryForm;
  calculate.textContent = primaryForm ? 'Compare the charts' : 'Continue';
}

useZone.addEventListener('click', () => {
  cancelBirthRequest();
  if (!primaryForm) clearChart();
  setManualZone(manualZone.hidden);
  placeSearch.hide();
  birthStatus.textContent = '';
  (manualZone.hidden ? birthPlace : zoneInput).focus();
});

function openChartReading(theme, label = theme.title) {
  const link = element('a', label, { href: '#forge' });
  link.addEventListener('click', () => {
    rememberReadingOrigin(link);
    selectCompassFocus(theme.focusId);
  });
  return link;
}

function inspectChartFact(id) {
  const control = $('#chronosphere-point');
  control.value = id;
  control.dispatchEvent(new window.Event('change', { bubbles: true }));
}

function traceChartFact(id,label='Trace in the Chronosphere') {
  const link = element('a', label, { href: '#chronosphere' });
  link.addEventListener('click', () => {rememberReadingOrigin(link);inspectChartFact(id);});
  return link;
}

function readingChapter(title, themes, { trace = false, preview = false } = {}) {
  const details = element('details');
  const list = element('ul');
  for (const theme of themes) {
    const item = element('li');
    item.append(openChartReading(theme));
    if (preview) item.append(element('p', theme.revelation));
    if (trace) item.append(' · ', traceChartFact(theme.focusId));
    list.append(item);
  }
  details.append(element('summary', title), list);
  return details;
}

function buildTalentStudy(talents, growth, facts) {
  const study = element('details', undefined, { class: 'talent-study' });
  study.append(element('summary', 'Hidden talents and potential'),
    element('p', 'Treat these as possible strengths. Compare each one with something you have actually done.'));

  const choice = element('select', undefined, { id: 'talent-focus' });
  for (const talent of talents) choice.append(element('option', talent.title, { value: talent.focusId }));
  const hypothesis = element('div', undefined, { 'aria-live': 'polite' });
  const form = element('form', undefined, { class: 'talent-experiment' });
  const worksheet = element('div', undefined, { 'aria-live': 'polite' });
  const fields = [
    ['talent-example', 'A real example', 'Where have you used a skill like this?'],
    ['talent-goal', 'What you want to try', 'Name a small outcome, who it helps, or a constraint.'],
    ['talent-done', 'How you will know it is done', 'Describe something you can observe.'],
  ].map(([id, label, placeholder]) => {
    const input = element('textarea', undefined, { id, rows: '2', maxlength: '400', placeholder, required: '' });
    form.append(element('label', label, { for: id }), input);
    return input;
  });
  const apply = element('button', 'Build my experiment', { type: 'submit' });
  const reset = element('button', 'Clear notes', { type: 'reset' });
  form.append(element('div', undefined, { class: 'workspace-actions' }), worksheet);
  form.querySelector('.workspace-actions').append(apply, reset);

  function selectedTalent() {
    return talents.find(({ focusId }) => focusId === choice.value);
  }

  function revealTalent() {
    const talent = selectedTalent();
    const evidence = element('ul');
    for (const id of talent.evidenceReferences) {
      const fact = facts.find(item => item.id === id);
      if (!fact) continue;
      const label = fact.kind === 'aspect' ? `${fact.label} · ${fact.orb.toFixed(2)}° orb` : fact.label;
      const item = element('li');
      item.append(traceChartFact(id, label));
      evidence.append(item);
    }
    const details = element('details');
    details.append(element('summary', 'From your chart'), evidence);
    hypothesis.replaceChildren(element('p', talent.revelation), details,
      element('h4', 'Possible strength'), element('p', talent.gift),
      element('h4', 'Possible tension'), element('p', talent.shadow),
      element('p', talent.alchemy),
      element('h4', 'Small experiment'), element('p', talent.direction.join(' ')),
      element('p', talent.reflection), openChartReading(talent, 'Explore the symbolism in the Compass'));
    worksheet.replaceChildren();
  }
  choice.addEventListener('change', revealTalent);
  form.addEventListener('input', () => worksheet.replaceChildren());
  form.addEventListener('reset', () => worksheet.replaceChildren());
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const talent = selectedTalent();
    const [example, goal, done] = fields.map(({ value }) => value.trim());
    if (!example || !goal || !done) {
      worksheet.replaceChildren(element('p', 'Add an example, an outcome, and a finish line to build your experiment.'));
      return;
    }
    const plan = element('ol');
    plan.append(element('li', `Start from your example. ${example}`),
      element('li', `Try one version for this goal. ${goal}`), element('li', talent.direction[0]),
      element('li', `Review it against your finish line. ${done} ${talent.direction[1]}`));
    worksheet.replaceChildren(element('h4', 'Your experiment'), plan,
      element('p', 'What did the trial confirm, and what would you revise next time?'));
  });
  study.append(element('label', 'Talent to explore', { for: choice.id }), choice, hypothesis);
  if (growth) {
    const axis = element('details');
    axis.append(element('summary', 'Growth direction'), element('p', growth.revelation), openChartReading(growth));
    study.append(axis);
  }
  study.append(element('h4', 'Test it in your own work'),
    element('p', 'These optional notes stay in this view for this session and are never sent to the app server.'), form);
  revealTalent();
  return study;
}

function renderNatal({ chart, result }, { example = false } = {}) {
  skyLens.setProfile(example ? null : primaryInput, chart);
  clearLessonOrigin();
  axisEvidence = angleLearningEvidence(chart, result);
  const nodes = nodeLearningEvidence(chart, result);
  if (nodes) axisEvidence.set(nodeAxisId, nodes);
  clearReadingOrigin();
  const reflectionTools=$('#chart-reflection-tools'), reflectionContent=$('#chart-reflection-content');
  reflectionTools.hidden=true;reflectionTools.open=false;reflectionContent.replaceChildren();
  $('#natal-title').textContent = example ? 'Sample natal chart' : 'Your natal chart';
  $('#natal-reading-title').textContent = example ? 'Sample natal reading' : 'Your natal reading';
  const placements = chart.facts.filter(({ kind }) => kind === 'placement');
  const axis = chart.facts.find(({ kind }) => kind === 'node-axis');
  const aspects = chart.facts.filter(({ kind }) => kind === 'aspect').sort((a, b) => a.orb - b.orb);
  $('#natal-summary').textContent = chart.birthTimeKnown
    ? westernSettings + ' · ' + chart.timeZone + (chart.houseSystem ? '' : '. Houses and angles need birthplace coordinates from a confirmed search match.')
    : westernSettings + ' · ' + chart.timeZone + '. Birth time is ' + (chart.timePrecision === 'approximate' ? 'approximate' : 'unknown') +
      '. The chart shows signs stable across the local day. Exact degrees, aspects, houses and angles depend on the time and are omitted.';
  $('#extra-hour-of-night').hidden = chart.extraHourOfNight !== true;
  const patternPanel = $('#chart-pattern');
  patternPanel.hidden = true;
  patternPanel.replaceChildren();
  const signatures = renderChartSignatures({root:patternPanel, chart, result, openChartReading, traceChartFact});
  const leadingPattern = chart.facts.find(fact=>fact.id===signatures[0]?.id);

  const data = $('#natal-placements');
  data.replaceChildren(element('h3', 'Calculated placements'));
  const list = element('dl', undefined, { class: 'natal-placement-list' });
  for (const { body, sign, degree, house } of placements) {
    const minutes = degree === undefined ? null : Math.floor(degree * 60);
    const position = minutes === null ? '' : ` · ${Math.floor(minutes / 60)}°${String(minutes % 60).padStart(2, '0')}′`;
    const row = element('div');
    row.append(element('dt', body), element('dd', sign + position + (house ? ' · House ' + house : '')));
    list.append(row);
  }
  data.append(list);
  if (axis) {
    const nodes = element('details');
    nodes.append(element('summary', 'Mean lunar nodes'), element('p', axis.description));
    for (const [label, node] of [['North Node', axis.north], ['South Node', axis.south]]) {
      nodes.append(element('p', `${label} in ${node.sign} · ${node.degree.toFixed(2)}°` +
        (node.house ? ' · House ' + node.house : '')));
    }
    data.append(nodes);
  }
  if (chart.calculation) {
    const { zodiac, frame, ephemeris, momentUtc, aspectOrbs } = chart.calculation;
    const settings = element('details');
    const boundaries = chart.facts.filter(({ degree }) => degree !== undefined && (degree <= 1 || degree >= 29));
    settings.append(
      element('summary', 'Calculation settings'),
      element('p', [zodiac, chart.houseSystem, frame, ephemeris].filter(Boolean).join(' · ')),
      element('p', momentUtc ? momentUtc.replace('T', ' ').replace(':00.000Z', ' UTC') + ' · ' + chart.timeZone
        : 'Local date window in ' + chart.timeZone),
      element('p', 'Calculation version ' + chart.version),
      element('p', 'Maximum orbs · ' + Object.entries(aspectOrbs).map(([type, orb]) => type + ' ' + orb + '°').join(' · ')),
    );
    if (boundaries.length) settings.append(element('p',
      'Within 1° of a sign boundary · ' + boundaries.map(({ label }) => label).join(', ') + '.'));
    data.append(settings);
  }
  if (aspects.length) {
    const detail = element('details');
    const aspectList = element('ul');
    for (const aspect of aspects) aspectList.append(element('li', aspect.label + ' · orb ' + aspect.orb.toFixed(2) + '°'));
    detail.append(element('summary', 'Major aspects'), aspectList);
    data.append(detail);
  }

  const synopsis = $('#natal-interpretation');
  synopsis.replaceChildren(element('h3', 'Natal reading'));
  synopsis.append(element('p', 'Astrology offers a symbolic lens for reflection. It has no scientific validation for determining personality or predicting events.'));
  const orientation = element('details');
  orientation.append(element('summary', 'How to read this chart'),
    element('p', 'Start with a planet or luminary: it represents a function, such as communication or felt needs. Its sign describes a symbolic style. A calculated house adds an area of life. Aspects connect the actual positions of two placements.'),
    element('p', 'Read those pieces together. A sign and a house are different parts of the chart; sharing a sign alone does not establish an aspect. If birth time is unknown, use the stable placements shown here and leave uncertain houses and angles open.'),
    element('a', 'Source: Astro Finesse · Birth chart basics (7:29–13:15)', { href: 'https://www.youtube.com/watch?v=zJAS1otBWoE&t=449s' }));
  synopsis.append(orientation);
  if (result.status === 'ready') {
    natalCompass = { reading: result.reading, example };
    portraitPanels.clear();
    const themes = result.reading.themes;
    const patternThemes = themes.filter(({ focusLabel }) => focusLabel === 'Chart pattern');
    const placementThemes = themes.filter(({ focusId }) => focusId.startsWith('placement-'));
    const angleThemes = themes.filter(({ focusLabel }) => focusLabel === 'Chart angle');
    const houseThemes = themes.filter(({ focusLabel }) => focusLabel === 'Chart house');
    const aspectThemes = themes.filter(({ focusLabel }) => focusLabel === 'Major aspect');
    const lifeThemes = themes.filter(({ focusLabel }) => focusLabel === 'Life synthesis');
    const talentThemes = themes.filter(({ focusLabel }) => focusLabel === 'Hidden talent');
    const growth = themes.find(({ focusLabel }) => focusLabel === 'Growth direction');
    const chapters = [
      ['Life synthesis', lifeThemes], ['Planetary placements', placementThemes],
      ['Chart angles', angleThemes], ['Chart houses', houseThemes], ['Major aspects', aspectThemes],
      ['Chart Signatures', patternThemes],
    ];
    const groups = [...chapters, ['Hidden talents', talentThemes], ['Growth direction', growth ? [growth] : []]];
    compassFocus.replaceChildren(...groups.filter(([, entries]) => entries.length).map(([label, entries]) => {
      const group = element('optgroup', undefined, { label });
      for (const theme of entries) group.append(element('option', theme.title, { value: theme.focusId }));
      return group;
    }));
    const path = result.reading.path;
    const core = themes.find(({ focusId }) => focusId === path?.coreId) ??
      patternThemes[0] ?? lifeThemes[0] ?? placementThemes[0];
    const connection = aspectThemes.find(({ focusId }) => focusId === path?.connectionId);
    const integration = themes.find(({ focusId }) => focusId === path?.integrationId) ?? core;
    compassFocus.value = core.focusId;
    compassPreferences.hidden = false;

    const pathPanel = element('div', undefined, { class: 'reading-path' });
    const foundation = element('section');
    const coreFactId = core.focusId.startsWith('synthesis-') ? core.evidenceReferences.find((id) => id.startsWith('placement-')) : core.focusId;
    const coreFacts = chart.facts.filter(({ id }) => core.evidenceReferences.includes(id));
    foundation.append(element('h4', 'One possible symbolic thread'));
    if (coreFacts.length) foundation.append(element('p', 'From your chart · ' + coreFacts.map(({ label }) => label).join(' · ')));
    foundation.append(element('p', core.revelation), element('h4', 'A possible talent'), element('p', core.gift),
      element('h4', 'Where it can get difficult'), element('p', core.shadow),
      element('p', core.blindSpot), openChartReading(core));
    if (coreFactId) foundation.append(' · ', traceChartFact(coreFactId));
    pathPanel.append(foundation);
    if (connection) {
      const evidence = element('section');
      evidence.append(element('h4', 'Chart connection'), element('p', connection.revelation),
        openChartReading(connection), ' · ', traceChartFact(connection.focusId));
      pathPanel.append(evidence);
    }
    const practice = element('section');
    practice.append(element('h4', 'Putting it into practice'), element('p', integration.alchemy), element('p', integration.reflection),
      element('p', integration.direction[0]), openChartReading(integration));
    for (const { title, text } of developmentSections(integration, 'integration')) {
      practice.append(element('h4', title), element('p', text));
    }
    reflectionTools.hidden=false;reflectionContent.append(practice);
    if (talentThemes.length) reflectionContent.append(buildTalentStudy(talentThemes, growth, chart.facts));
    synopsis.append(pathPanel);

    for (const [label, entries] of chapters) {
      if (entries.length) synopsis.append(readingChapter(label, entries, {
        trace: label !== 'Life synthesis', preview: label === 'Life synthesis',
      }));
    }

    const practiceThemes = [...lifeThemes, ...patternThemes, ...placementThemes].slice(0, 5);
    const takeaways = element('details');
    takeaways.append(element('summary', 'Strengths and challenges'));
    for (const [title, key, entries] of [
      ['Strengths to build on', 'gift', practiceThemes],
      ['Challenges to work on', 'shadow', practiceThemes],
    ]) {
      const list = element('ul');
      for (const theme of entries) {
        const item = element('li');
        item.append(theme[key] + ' ', openChartReading(theme));
        list.append(item);
      }
      takeaways.append(element('h4', title), list);
    }
    synopsis.append(takeaways,element('a','Optional practices in the Garden',{href:'#garden'}));
  } else {
    synopsis.append(element('p', result.message));
  }
  disposeChronosphere?.();
  disposeChronosphere = mountChronosphere($('#chronosphere'), chart, result, { onCompassFocus: selectCompassFocus, axisLessonEntry, axisEvidence });
  learning?.refreshLessonBridge();
  if (leadingPattern) inspectChartFact(leadingPattern.id);
  if (result.status === 'ready') renderCompass();
  renderPersonalNatalPortrait({root:$('#personal-natal-portrait'), chart, result, wheel:$('#chronosphere canvas'), birth:primaryInput, example, openChartReading, traceChartFact, axisLessonEntry, axisEvidence});
  setChartReady(true);
  if (['#entrance', '#birth-details', '#natal-chart', '#chronosphere', '#natal-reading'].includes(activeRoute)) {
    navigateWorkspace(activeRoute === '#natal-reading' ? '#natal-reading' : '#natal-chart');
    viewport.scrollTop = 0;
  }
}

async function openSampleChart() {
  cancelBirthRequest();
  clearChart();
  const controller = new AbortController();
  sampleRequest = controller;
  setSampleState({ busy: true, message: 'Opening the sample chart…' });
  try {
    const response = await postBirth('/api/natal', {
      date: '2000-01-01', time: '12:00', timeZone: 'UTC', coordinates: { latitude: 51.4779, longitude: 0 },
    }, controller.signal);
    if (controller.signal.aborted) return;
    renderNatal(response, { example: true });
    setSampleState();
  } catch (error) {
    if (!controller.signal.aborted) setSampleState({ message: error.message });
  } finally {
    if (sampleRequest === controller) {
      sampleRequest = undefined;
    }
  }
}
for (const button of sampleButtons) button.addEventListener('click', openSampleChart);

function collectBirthInput({ silent = false } = {}) {
  const incomplete = birthFields.findIndex((field) => !field.validity.valid);
  if (incomplete >= 0) {
    if (silent) return;
    showBirthFace(incomplete);
    if (!quickEntry && incomplete === 0) {
      $('#birth-calendar [data-birth-selected]').textContent = 'Choose a birth date before continuing.';
      birthCalendar.focus();
    } else if (!quickEntry && incomplete === 1) reportBirthTime();
    else birthFields[incomplete].reportValidity();
    return;
  }
  const timeZone = manualZone.hidden ? selectedPlace?.timeZone : zoneInput.value.trim();
  if (!timeZone) {
    if (silent) return;
    birthStatus.textContent = manualZone.hidden
      ? 'Choose a matching birthplace from the suggestions, or enter the time zone manually.'
      : 'Enter the time zone at your birthplace to continue.';
    (manualZone.hidden ? birthPlace : zoneInput).focus();
    return;
  }
  return {
    date: birthDate.value,
    time: unknownBirthTime.checked ? null : birthTime.value,
    timePrecision: unknownBirthTime.checked ? 'unknown' : approximateBirthTime.checked ? 'approximate' : 'exact',
    timeZone,
    ...(manualZone.hidden && selectedPlace?.coordinates ? { coordinates: selectedPlace.coordinates } : {}),
  };
}

async function submitSecondBirth(birth) {
  if (!canEnterSecondProfile()) return;
  placeSearch.hide();
  const controller = startBirthRequest('Comparing the charts…');
  const savedOccurrence=matchingOccurrence(loadedProfile?.birth,birth);
  try {
    const response = await postBirth('/api/synastry', {
      first: primaryInput, second: savedOccurrence?{...birth,occurrence:savedOccurrence}:birth, consent: pairPermission.checked,
    }, controller.signal);
    if (controller.signal.aborted) return;
    const heading = presentComparison(response);
    finishBirthRequest(controller);
    navigateWorkspace('#convergence');
    heading.focus({ preventScroll: true });
  } catch (error) {
    if (!controller.signal.aborted) birthStatus.textContent = error.message;
  } finally {
    finishBirthRequest(controller);
  }
}

// Commit the primary intake only after a real selection/committed field edit.
// Review the local clock internally; reveal the review face only when a choice is needed.
function maybeAutoOpenChart() {
  if (!canAutoOpenChart({
    route: activeRoute, secondary: Boolean(primaryForm), busy: Boolean(activeBirthRequest),
    openFace, fieldsValid: birthFields.every((field) => field.validity.valid),
    manualZone: !manualZone.hidden, selectedPlace, zoneValue: zoneInput.value.trim(),
  })) return;
  if (currentFace === 3) return;
  const input = collectBirthInput({ silent: true });
  if (input) void openPrimaryChart(input);
}

async function openPrimaryChart(input, occurrence) {
  if (!input || activeBirthRequest || primaryForm) return;
  clearChart();
  placeSearch.hide();
  const controller = startBirthRequest('Calculating your natal chart…');
  try {
    const { coordinates, ...birthTimeDetails } = input;
    const request = { ...birthTimeDetails, ...(coordinates ? { coordinates } : {}), ...(occurrence ? { occurrence } : {}) };
    const review = await postBirth('/api/natal', { ...birthTimeDetails, ...(occurrence ? { occurrence } : {}), review: true }, controller.signal);
    if (controller.signal.aborted) return;
    const response = await postBirth('/api/natal', request, controller.signal);
    if (controller.signal.aborted || activeBirthRequest !== controller) return;
    reviewedInput = input;
    updateBirthReview(input, review.review, [], { show: false });
    if (occurrence) $('#review-time').textContent += occurrence === 'earlier' ? ' · first occurrence' : ' · second occurrence';
    primaryInput = request;
    primaryPlaceLabel = request.coordinates ? selectedPlace?.label ?? '' : '';
    updateConvergenceIntake();
    renderBirthProfiles();
    showBirthFace(3);
    showCompletedBirthReview();
    birthStatus.textContent = '';
    // Finish the controller before navigating so leaving an intake cancels only pending work.
    finishBirthRequest(controller);
    renderNatal(response);
    if(loadedProfile)chartProfileStatus.textContent='Opened '+loadedProfile.name+'.';
  } catch (error) {
    if (controller.signal.aborted || activeBirthRequest !== controller) return;
    if (error.code === 'repeated-time') {
      reviewedInput = input;
      updateBirthReview(input, { timeZone: input.timeZone }, error.occurrences);
      birthStatus.textContent = 'Choose which occurrence of this local time you were born.';
    } else {
      if (error.code === 'skipped-time') {
        showBirthFace(1);
      } else {
        if (currentFace === 3) confirmBirth.hidden = false;
        else { calculate.hidden = false; calculate.textContent = 'Try again'; }
      }
      birthStatus.textContent = error.message;
      birthStatus.focus();
    }
  } finally {
    finishBirthRequest(controller);
  }
}

occurrenceOptions.addEventListener('change', (event) => {
  if (event.target.matches('input[name="birth-occurrence"]') && event.target.checked && reviewedInput) {
    void openPrimaryChart(reviewedInput, event.target.value);
  }
});

birthForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (openFace === null || activeBirthRequest) return;
  if (!quickEntry && currentFace < 2) {
    nextButtons[currentFace].click();
    return;
  }
  if (primaryForm) {
    const input = collectBirthInput();
    if (input) void submitSecondBirth(input);
    return;
  }
  if (currentFace === 3) {
    if (confirmBirth.hidden) return;
    const occurrence = occurrenceOptions.querySelector('input:checked')?.value;
    if (!occurrence) {
      birthStatus.textContent = 'Choose the first or second occurrence, or edit your details.';
      occurrenceOptions.querySelector('input')?.focus();
      return;
    }
    void openPrimaryChart(reviewedInput, occurrence);
  } else {
    void openPrimaryChart(collectBirthInput());
  }
});

$('#birth-edit').addEventListener('click', () => {
  cancelBirthRequest();
  birthStatus.textContent = '';
  reviewedInput = undefined;
  showBirthFace(1);
  focusBirthField(1);
});

zoneInput.addEventListener('input', () => {
  cancelBirthRequest();
  if (!primaryForm) clearChart();
  birthStatus.textContent = '';
});
zoneInput.addEventListener('change', maybeAutoOpenChart);
for (const zone of Intl.supportedValuesOf?.('timeZone') ?? []) {
  $('#birth-zone-list').append(element('option', undefined, { value: zone }));
}
birthForm.addEventListener('input', ({ target }) => {
  if (![birthDate, birthTime, birthHour, birthMinute, unknownBirthTime, approximateBirthTime, ...birthPeriods].includes(target)) return;
  if (target !== birthDate) syncBirthTime();
  calculate.hidden = !primaryForm && manualZone.hidden;
  cancelBirthRequest();
  if (!primaryForm) clearChart();
  birthStatus.textContent = '';
  // The stone calendar emits input only when a complete day has been selected.
  if (target === birthDate && !quickEntry) maybeAutoOpenChart();
});
birthForm.addEventListener('change', ({ target }) => {
  if ([birthDate, birthTime, birthHour, birthMinute, unknownBirthTime, approximateBirthTime, ...birthPeriods].includes(target)) maybeAutoOpenChart();
});
function clearBirthForm() {
  loadedProfile=undefined;
  $('#birth-profile-name').value='';
  $('#birth-profile-consent').checked=false;
  birthForm.reset();
  birthCalendar.reset();
  resetBirthLookup();
  for (const selector of ['#review-date', '#review-time', '#review-place', '#review-zone', '#review-settings']) $(selector).textContent = '';
  reviewedInput = undefined;
  occurrenceOptions.replaceChildren();
  birthPlace.setCustomValidity('');
  syncBirthTime();
  showBirthFace(0, { open: quickEntry });
  renderBirthProfiles();
}

$('#birth-clear').addEventListener('click', () => {
  clearBirthForm();
  clearChart();
  if (quickEntry) focusBirthField(0);
  else relicOpen.focus({ preventScroll: true });
});

// Saved birth profiles contain inputs only; use a separate key from Garden.
// Edit saved details fills fields locally. Load & open deliberately calculates once, using Figment's validated automatic flow.
const profileLibrary=$('#birth-profile-library');
const profileStatus=$('#birth-profile-status');
const profileDialog=$('#birth-profile-dialog');
const profileDialogStatus=$('#birth-profile-dialog-status');
const chartProfileStatus=$('#chart-profile-status');
let profileTrigger;

const profileName=$('#birth-profile-name');
const profileConsent=$('#birth-profile-consent');
const profilePreferred=$('#birth-profile-preferred');
const openingMyProfile=$('#opening-my-profile');
const openingSavedProfiles=$('#opening-saved-profiles');
const openingProfileNote=$('#opening-profile-note');
const profileUpdate=$('#birth-profile-update');
const profileDeleteAll=$('#birth-profile-delete-all');
function renderBirthProfiles(){
  const list=$('#birth-profile-list'),save=$('#birth-profile-save');
  list.replaceChildren();
  const canSave=Boolean(primaryInput&&!primaryForm);
  save.hidden=!canSave;
  $('#chart-save-birth-profile').hidden=!canSave;
  $('#birth-profile-mode').textContent=primaryForm
    ? 'Choose a stored profile for Person B. Comparing still requires the separate permission checkbox in The Convergence.'
    : canSave?'Choose a saved profile, or save the current chart.':'Open a saved profile directly, or edit its details without calculating.';
  let records;
  try{ records=readProfiles(localStorage); }
  catch {
    $('#birth-profile-count').textContent='';
    openingMyProfile.hidden=true;
    openingSavedProfiles.textContent='Saved profiles';
    openingProfileNote.textContent='Saved profiles unavailable. Open the library to recover.';
    profileDeleteAll.hidden=false;
    save.hidden=true;
    $('#chart-save-birth-profile').hidden=true;
    list.append(element('p','Saved profiles are unavailable or damaged. You can try again later or delete only the birth-profile library.'));
    return;
  }
  let preferred;
  try{preferred=readPreferredProfile(localStorage,records);}catch{/* Library remains usable. */}
  openingMyProfile.hidden=!preferred;
  openingMyProfile.textContent=preferred?'My profile · '+preferred.name:'My profile';
  openingSavedProfiles.textContent='Saved profiles'+(records.length?' ('+records.length+')':'');
  openingProfileNote.textContent=records.length
    ? (preferred?'Choose your chart or open another saved profile.':'Choose a saved profile. You can designate your own profile in the library.')
    : 'Create a chart, then save its birth details to return here later.';
  $('#birth-profile-count').textContent=records.length?'('+records.length+')':'';
  profileDeleteAll.hidden=!records.length;
  if(!records.length)list.append(element('p','No saved profiles yet.'));
  for(const profile of records){
    const row=element('div',undefined,{class:'birth-profile-list-item'});
    const name=element('strong',profile.name);
    if(preferred?.id===profile.id)name.append(element('span','My profile',{class:'profile-self-badge'}));
    row.append(name);
    const load=element('button',primaryForm?'Use for Person B':'Load & open chart',{type:'button','aria-label':(primaryForm?'Use for Person B: ':'Load and open chart: ')+profile.name});
    load.addEventListener('click',()=>loadBirthProfile(profile.id,{calculate:!primaryForm}));
    const edit=element('button','Edit details',{type:'button','aria-label':'Edit saved profile: '+profile.name});
    edit.addEventListener('click',()=>loadBirthProfile(profile.id,{calculate:false}));
    const remove=element('button','Delete',{type:'button','aria-label':'Delete profile: '+profile.name});
    remove.addEventListener('click',()=>{
      if(!window.confirm('Delete this saved birth profile from this browser?'))return;
      try{deleteProfile(localStorage,profile.id);if(loadedProfile?.id===profile.id)loadedProfile=undefined;renderBirthProfiles();chartProfileStatus.textContent='';profileStatus.textContent='Saved profile deleted. Clear birth details if the chart is currently open.';}
      catch{profileStatus.textContent='Could not delete this profile. Check browser storage permissions.';}
    });
    row.append(load);
    if(!primaryForm){
      row.append(edit);
      const mine=preferred?.id===profile.id;
      const designate=element('button',mine?'Remove my shortcut':'Set as my profile',{type:'button','aria-label':(mine?'Remove my profile shortcut: ':'Set as my profile: ')+profile.name});
      designate.addEventListener('click',()=>{
        try{setPreferredProfile(localStorage,mine?null:profile.id);renderBirthProfiles();profileStatus.textContent=mine?'My profile shortcut removed. Saved details remain.':'My profile shortcut set to '+profile.name+'.';}
        catch{profileStatus.textContent='Could not update the shortcut. Check browser storage.';}
      });
      row.append(designate);
    }
    row.append(remove);list.append(row);
  }
  const existing=records.find(p=>p.id===loadedProfile?.id);
  profileUpdate.hidden=!canSave||!existing;
  profileUpdate.textContent=existing?'Update '+existing.name:'Update saved profile';
  const add=$('#birth-profile-add');
  add.textContent=existing?'Save as new profile':'Save profile';
  add.classList.toggle('primary',!existing);
  profileUpdate.classList.toggle('primary',Boolean(existing));
  $('#chart-save-birth-profile').textContent=existing?'Manage saved profile':'Save birth profile';

}
function loadBirthProfile(id,{calculate:shouldCalculate=false}={}){
  let profile;
  try{profile=readProfiles(localStorage).find(p=>p.id===id);}
  catch{profileStatus.textContent='Could not read saved profiles.';return;}
  if(!profile){renderBirthProfiles();profileStatus.textContent='That profile is no longer available.';return;}
  if(primaryForm&&!canEnterSecondProfile()){profileStatus.textContent='Confirm permission in The Convergence first.';return;}
  cancelBirthRequest();
  clearBirthForm();
  if(!primaryForm)clearChart();
  loadedProfile=profile;profileName.value=profile.name;profileConsent.checked=false;
  const birth=profile.birth;
  setQuickEntry(!primaryForm);
  birthDate.value=birth.date;
  birthTime.value=birth.time??'';
  const [hour,minute]=(birth.time??'').split(':');
  birthHour.value=hour?String(Number(hour)%12||12):'';
  birthMinute.value=minute??'';
  for(const period of birthPeriods)period.checked=Boolean(hour)&&period.value===(Number(hour)>=12?'PM':'AM');
  unknownBirthTime.checked=birth.timePrecision==='unknown';
  approximateBirthTime.checked=birth.timePrecision==='approximate';
  if(birth.coordinates){
    selectedPlace={label:profile.placeLabel,timeZone:birth.timeZone,coordinates:{...birth.coordinates}};
    birthPlace.value=profile.placeLabel;setManualZone(false);
    $('#birth-place-status').textContent='Loaded saved matched birthplace.';
  }else{
    setManualZone(true);zoneInput.value=birth.timeZone;
  }
  birthCalendar.reset();syncBirthTime();
  showBirthFace(primaryForm?2:0);
  renderBirthProfiles();
  profileStatus.textContent='Loaded '+profile.name+'. '+(primaryForm?'Review the details before comparing.':shouldCalculate?'Opening chart…':'Edit the details before calculating; nothing was sent by loading.');
  if(!primaryForm&&shouldCalculate){
    const input=collectBirthInput();
    if(input)void openPrimaryChart(input);
  }else if(!primaryForm){
    // In the matched-city case, the normal auto-entry button is hidden.
    // Explicitly allow continuing from the prefilled form without editing.
    calculate.hidden=false;
    calculate.textContent='Open chart';
  }
}
function openBirthProfileSaver(trigger){
  if(!primaryInput||primaryForm)return;
  let records;
  try{records=readProfiles(localStorage);}catch{profileStatus.textContent='Saved profiles are unavailable.';chartProfileStatus.textContent='Saved profiles are unavailable.';return;}
  const existing=records.find(p=>p.id===loadedProfile?.id);
  let defaultName=records.length?'Profile '+(records.length+1):'My chart';
  let n=records.length+1;
  while(records.some(p=>p.name===defaultName))defaultName='Profile '+(++n);
  profileName.value=existing?.name??defaultName;
  profileConsent.checked=false;
  profilePreferred.checked=false;
  profileDialogStatus.textContent='';
  $('#birth-profile-dialog-details').textContent=primaryInput.date+' · '+(primaryInput.time??'Time unknown')+' · '+(primaryPlaceLabel||primaryInput.timeZone);
  profileTrigger=trigger;
  renderBirthProfiles();
  profileDialog.showModal();
  $('#birth-profile-dialog-title').focus({preventScroll:true});
}
function persistCurrentProfile(replace=false){
  if(!primaryInput||primaryForm){profileDialogStatus.textContent='Calculate an individual chart first.';return;}
  try{
    const profile=makeProfile({name:profileName.value,birth:primaryInput,placeLabel:primaryPlaceLabel,permission:profileConsent.checked});
    const replaceId=replace?loadedProfile?.id:undefined;
    if(replace&&!replaceId)throw Error('Load a saved profile first.');
    if(replace&&!window.confirm('Update this saved profile with the current chart’s birth details?'))return;
    const records=saveProfile(localStorage,profile,{replaceId,permission:profileConsent.checked});
    loadedProfile=records.find(p=>p.id===(replaceId??profile.id));
    let shortcutMessage='';
    if(profilePreferred.checked){
      try{setPreferredProfile(localStorage,loadedProfile.id);shortcutMessage=' My profile shortcut set.';}
      catch{shortcutMessage=' The shortcut could not be set.';}
    }
    profileConsent.checked=false;profilePreferred.checked=false;renderBirthProfiles();
    const message=(replace?'Profile updated on this device.':'Profile saved on this device.')+shortcutMessage;
    profileStatus.textContent=message;
    chartProfileStatus.textContent=message;
    profileDialog.close();
  }catch(e){profileDialogStatus.textContent=e.message?.includes('permission')||e.message?.includes('nickname')||e.message?.includes('100 profiles')?e.message:'Could not save the profile. Check browser storage, profile details or available space.';}
}
for(const button of document.querySelectorAll('[data-save-birth-profile]'))button.addEventListener('click',()=>openBirthProfileSaver(button));
$('#birth-profile-cancel').addEventListener('click',()=>profileDialog.close());
profileDialog.addEventListener('close',()=>{profileConsent.checked=false;profilePreferred.checked=false;profileDialogStatus.textContent='';profileTrigger?.focus({preventScroll:true});});
$('#birth-profile-add').addEventListener('click',()=>persistCurrentProfile());
profileUpdate.addEventListener('click',()=>persistCurrentProfile(true));
profileDeleteAll.addEventListener('click',()=>{
  if(!window.confirm('Delete every saved birth profile in this browser? This does not delete Garden entries.'))return;
  try{deleteAllProfiles(localStorage);loadedProfile=undefined;renderBirthProfiles();chartProfileStatus.textContent='';profileStatus.textContent='All saved birth profiles deleted. Clear birth details to close any open chart.';}
  catch{profileStatus.textContent='Could not delete profiles. Check browser storage permissions.';}
});
for(const button of document.querySelectorAll('[data-open-birth-library]'))button.addEventListener('click',()=>{
  navigateWorkspace('#birth-details');
  profileLibrary.open=true;renderBirthProfiles();
  profileLibrary.querySelector('summary').focus({preventScroll:true});
  profileLibrary.scrollIntoView({block:'nearest'});
});
openingMyProfile.addEventListener('click',()=>{
  let preferred;
  try{preferred=readPreferredProfile(localStorage);}catch{/* Open the library instead. */}
  navigateWorkspace('#birth-details');
  profileLibrary.open=true;
  if(preferred)loadBirthProfile(preferred.id,{calculate:true});
  else {renderBirthProfiles();profileLibrary.querySelector('summary').focus({preventScroll:true});}
});
window.addEventListener('storage',({key})=>{if(key===null||key===profileStorageKey||key===preferredProfileKey)renderBirthProfiles();});

let dragStart;
let suppressStoneClick = false;
relicOpen.addEventListener('click', (event) => {
  if (event.detail && suppressStoneClick) return;
  toggleBirthFace(currentFace);
});

function finishRelicDrag() {
  dragStart = undefined;
  delete relicStage.dataset.dragging;
  relicBody.style.removeProperty('--drag-x');
  relicBody.style.removeProperty('--drag-y');
}

const dragAngle = (distance) => Math.max(-32, Math.min(32, distance / 3)) + 'deg';

relicStage.addEventListener('pointerdown', (event) => {
  if (!event.isPrimary || event.button !== 0) return;
  suppressStoneClick = false;
  dragStart = { id: event.pointerId, x: event.clientX, y: event.clientY };
});
relicStage.addEventListener('pointermove', (event) => {
  if (dragStart?.id !== event.pointerId) return;
  const dx = event.clientX - dragStart.x;
  const dy = event.clientY - dragStart.y;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 6) return;
  if (!suppressStoneClick) {
    suppressStoneClick = true;
    relicOpen.setPointerCapture?.(event.pointerId);
  }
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

  const forward = Math.abs(dx) >= Math.abs(dy) ? dx < 0 : dy < 0;
  const index = ((currentFace % 3) + (forward ? 1 : 2)) % 3;
  showBirthFace(index);
});
relicStage.addEventListener('lostpointercapture', finishRelicDrag);

syncBirthTime();
entryMode.hidden = false;
for (const button of [relicOpen, ...turnButtons, ...nextButtons, $('#birth-submit')]) button.disabled = false;

updateConvergenceIntake();
renderBirthProfiles();
drawOpeningWheel($('#opening-wheel'));
skyLens = mountSkyLens($('#sky-lens'), $('#open-sky-lens'), $('#open-sky-snapshot'), viewport, postBirth, {
  canTraceNatalAnchor(id) {
    return Boolean(primaryInput) && !$('#chronosphere').hidden &&
      [...$('#chronosphere-point').options].some(option => option.value === id && !option.disabled);
  },
  traceNatalAnchor(id) {
    inspectChartFact(id);
    navigateWorkspace('#chronosphere');
    $('[data-chronosphere-open-detail]').click();
  },
});
showWorkspace(window.location.hash, { focus: false });
renderEntries();
learning = mountLearning($('#learn'), { renderLessonBridge, leaveBridgeLesson: clearLessonOrigin });
// Reveal only after the opening wheel and the requested route are ready.
instrument.hidden = false;
loadCompass();
