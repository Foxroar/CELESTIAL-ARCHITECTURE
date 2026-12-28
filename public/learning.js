import { anglePairs, anglePairFor } from './angle-learning.js';
import { nodeAxisId } from './node-learning.js';
import { learningTracks } from './learning-lessons.js';

const progressKey = 'celestial-architecture-learn-v1';
const lessonIds = new Set(learningTracks.flatMap(({ lessons }) => lessons.map(({ id }) => id)));

export function mountLearning(root, { renderLessonBridge, leaveBridgeLesson } = {}) {
  const doc = root.ownerDocument;
  const tracks = root.querySelector('[data-learn-tracks]');
  const list = root.querySelector('[data-learn-lessons]');
  const content = root.querySelector('[data-learn-content]');
  const progress = root.querySelector('[data-learn-progress]');
  let activeTrack = learningTracks[0];
  let activeLesson;
  let bridgeSlots = [];
  const complete = new Set();
  let storageAvailable = true;

  try {
    const saved = JSON.parse(doc.defaultView.localStorage.getItem(progressKey) ?? '[]');
    if (Array.isArray(saved)) for (const id of saved) if (lessonIds.has(id)) complete.add(id);
  } catch {
    storageAvailable = false;
  }

  function element(tag, text, attributes = {}) {
    const node = doc.createElement(tag);
    if (text !== undefined) node.textContent = text;
    for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
    return node;
  }

  function startingLesson(track) {
    return track.lessons.find(({ id }) => !complete.has(id)) ?? track.lessons[0];
  }

  function renderMenu() {
    const count = activeTrack.lessons.filter(({ id }) => complete.has(id)).length;
    progress.textContent = `${count} of ${activeTrack.lessons.length} lessons complete`;
    for (const button of tracks.querySelectorAll('button')) {
      button.setAttribute('aria-pressed', String(button.dataset.track === activeTrack.id));
    }
    const items = activeTrack.lessons.map((lesson) => {
      const button = element('button', lesson.title, { type: 'button', 'aria-controls': content.id });
      if (lesson === activeLesson) button.setAttribute('aria-current', 'step');
      if (complete.has(lesson.id)) button.append(element('span', 'Completed', { class: 'learn-done' }));
      button.addEventListener('click', () => openLesson(lesson));
      const row = element('li');
      row.append(button);
      return row;
    });
    list.replaceChildren(...items);
  }

  function markComplete(lesson, feedback) {
    complete.add(lesson.id);
    if (storageAvailable) {
      try {
        doc.defaultView.localStorage.setItem(progressKey, JSON.stringify([...complete]));
      } catch {
        storageAvailable = false;
      }
    }
    renderMenu();
    if (!storageAvailable) feedback.append(' Progress will reset when you close this session.');
  }

  function openLesson(lesson, { focus = true, entryId } = {}) {
    if (!entryId && activeLesson) leaveBridgeLesson?.();
    activeLesson = lesson;
    bridgeSlots = [];
    function bridgeFor(id) {
      const root = element('div');
      bridgeSlots.push({root,id});
      renderLessonBridge?.(root,id);
      return root;
    }
    renderMenu();
    const title = element('h3', lesson.title, { tabindex: '-1' });
    const practice = element('section', undefined, { class: 'learn-practice' });
    practice.append(element('h4', 'Try it'), element('p', lesson.practice));
    if (lesson.link && doc.getElementById(lesson.link[1].slice(1))) {
      practice.append(element('a', lesson.link[0], { href: lesson.link[1], 'data-lesson-id': lesson.id }));
    }

    const form = element('form');
    const questions = element('fieldset');
    questions.append(element('legend', lesson.check.prompt));
    lesson.check.choices.forEach((choice, index) => {
      const label = element('label', undefined, { class: 'learn-choice' });
      label.append(element('input', undefined, { type: 'radio', name: 'answer', value: index, required: '' }),
        element('span', choice));
      questions.append(label);
    });
    const actions = element('div', undefined, { class: 'workspace-actions' });
    actions.append(element('button', 'Check answer', { type: 'submit', class: 'primary' }));
    const next = activeTrack.lessons[activeTrack.lessons.indexOf(lesson) + 1];
    if (next) {
      const button = element('button', 'Next lesson', { type: 'button' });
      button.addEventListener('click', () => openLesson(next));
      actions.append(button);
    }
    const feedback = element('p', '', { role: 'status', class: 'learn-feedback' });
    form.append(questions, actions, feedback);
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const selected = form.querySelector('input:checked');
      if (!selected) return;
      if (Number(selected.value) !== lesson.check.correct) {
        feedback.textContent = 'Try again. ' + lesson.check.hint;
        return;
      }
      feedback.textContent = 'Correct. ' + lesson.check.explanation;
      markComplete(lesson, feedback);
    });
    form.addEventListener('change', () => { feedback.textContent = ''; });

    if (lesson.id === 'growth-axis') {
      const nodeBridge = bridgeFor(nodeAxisId);
      content.replaceChildren(title, element('h4', 'Calculated axis'), element('p', lesson.concept),
        element('h4', 'Symbolic tradition'), element('p', lesson.practice),
        element('h4', 'Fictional contrast'), element('p', lesson.example), nodeBridge, form);
    } else if (lesson.id === 'angle-axes') {
      const selected = anglePairFor(entryId);
      content.replaceChildren(title, element('p', lesson.concept));
      for (const pair of selected ? [selected] : anglePairs) {
        content.append(element('h4', pair.title), element('h5', 'Calculated axis'), element('p', pair.fact),
          element('h5', 'Symbolic tradition'), element('p', pair.tradition),
          element('h5', 'Fictional example'), element('p', pair.example), bridgeFor(entryId ?? pair.ids[0]));
      }
      content.append(form);
    } else {
      content.replaceChildren(title, element('p', lesson.concept), element('h4', 'Worked example'),
        element('p', lesson.example), practice, form);
    }
    if (focus) {
      title.focus();
      title.scrollIntoView?.({ block: 'nearest' });
    }
  }

  for (const track of learningTracks) {
    const button = element('button', undefined, { type: 'button', 'aria-controls': content.id });
    button.dataset.track = track.id;
    button.append(element('strong', track.title), element('span', track.description));
    button.addEventListener('click', () => {
      if (activeTrack === track) return;
      activeTrack = track;
      openLesson(startingLesson(track));
    });
    tracks.append(button);
  }
  openLesson(startingLesson(activeTrack), { focus: false });
  return {
    openAxisLesson(entryId) {
      const id = entryId === nodeAxisId ? 'growth-axis' : 'angle-axes';
      activeTrack = learningTracks.find(track => track.lessons.some(lesson => lesson.id === id));
      openLesson(activeTrack.lessons.find(lesson => lesson.id === id), { entryId });
    },
    refreshLessonBridge() {
      for (const {root,id} of bridgeSlots) renderLessonBridge?.(root,id);
    },
  };
}
