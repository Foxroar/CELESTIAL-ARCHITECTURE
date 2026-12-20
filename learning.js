import { learningTracks } from './learning-lessons.js';

const progressKey = 'celestial-architecture-learn-v1';
const lessonIds = new Set(learningTracks.flatMap(({ lessons }) => lessons.map(({ id }) => id)));

export function mountLearning(root) {
  const doc = root.ownerDocument;
  const tracks = root.querySelector('[data-learn-tracks]');
  const list = root.querySelector('[data-learn-lessons]');
  const content = root.querySelector('[data-learn-content]');
  const progress = root.querySelector('[data-learn-progress]');
  let activeTrack = learningTracks[0];
  let activeLesson;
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
    progress.textContent = `${count} of ${activeTrack.lessons.length} modules read`;
    for (const button of tracks.querySelectorAll('button')) {
      button.setAttribute('aria-pressed', String(button.dataset.track === activeTrack.id));
    }
    const items = activeTrack.lessons.map((lesson) => {
      const button = element('button', lesson.title, { type: 'button', 'aria-controls': content.id });
      if (lesson === activeLesson) button.setAttribute('aria-current', 'step');
      if (complete.has(lesson.id)) button.append(element('span', 'Read', { class: 'learn-done' }));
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

  function openLesson(lesson, { focus = true } = {}) {
    activeLesson = lesson;
    renderMenu();
    const title = element('h3', lesson.title, { tabindex: '-1' });
    content.replaceChildren(title, element('p', lesson.concept));
    for (const part of lesson.sections ?? []) {
      const section = element('section', undefined, { class: 'learn-module-section' });
      section.append(element('h4', part.title), ...part.paragraphs.map((text) => element('p', text)));
      content.append(section);
    }
    if (lesson.link && doc.getElementById(lesson.link[1].slice(1))) {
      content.append(element('a', lesson.link[0], { href: lesson.link[1] }));
    }
    const actions = element('div', undefined, { class: 'workspace-actions' });
    const done = element('button', complete.has(lesson.id) ? 'Read' : 'Mark as read', { type: 'button', class: 'primary' });
    const feedback = element('p', '', { role: 'status', class: 'learn-feedback' });
    done.addEventListener('click', () => { feedback.textContent = 'Module marked as read.'; markComplete(lesson, feedback); done.textContent = 'Read'; });
    actions.append(done);
    const next = activeTrack.lessons[activeTrack.lessons.indexOf(lesson) + 1];
    if (next) {
      const button = element('button', 'Next module', { type: 'button' });
      button.addEventListener('click', () => openLesson(next));
      actions.append(button);
    }
    content.append(actions, feedback);
    for (const source of lesson.sources ?? []) {
      const citation = element('p', 'Interpretive source · ');
      citation.append(element('a', 'Astro Finesse · ' + source.title, { href: 'https://youtu.be/' + source.video }));
      content.append(citation);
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
}
