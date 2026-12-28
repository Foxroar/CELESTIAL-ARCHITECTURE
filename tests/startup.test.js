import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');
const app = readFileSync(new URL('../public/app.js', import.meta.url), 'utf8');

test('initial HTML cannot flash an uninitialized workspace even before external CSS or modules load', () => {
  assert.match(html, /<body class="workspace-app">/);
  assert.match(html, /<style>\.stone-workspace\[hidden\] \{ display: none !important; \}<\/style>/);
  assert.match(html, /<div class="stone-workspace" hidden>/);
  assert.match(html, /<div class="stone-workspace" hidden>\s*<a class="skip"/);
  assert.match(html, /<noscript>/);
});

test('workspace becomes visible only after drawing the wheel and selecting the requested route', () => {
  const reveal = app.indexOf('instrument.hidden = false;');
  assert.ok(reveal > 0);
  assert.equal(app.match(/instrument\.hidden = false;/g).length, 1);
  for (const step of ["drawOpeningWheel($('#opening-wheel'));", "showWorkspace(window.location.hash, { focus: false });", 'renderEntries();', "learning = mountLearning($('#learn'), { renderLessonBridge, leaveBridgeLesson: clearLessonOrigin });"]) {
    const index = app.lastIndexOf(step);
    assert.ok(index > 0 && index < reveal, step);
  }
  assert.match(app, /let route = Object\.hasOwn\(routes, hash\) \? hash : '#natal-chart';/);
  assert.match(app, /for \(const panel of workspacePanels\) panel.hidden = panel.dataset.workspace !== workspace;/);
});
