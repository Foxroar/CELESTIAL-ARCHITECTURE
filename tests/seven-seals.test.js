import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const html = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');
const source = readFileSync(new URL('../public/seals.js', import.meta.url), 'utf8');
test('Seven Seals retain the original routes, names and distinct lights', () => {
  const nav = html.match(/<nav class="workspace-nav seals".*?<\/nav>/s)[0];
  const links = [...nav.matchAll(/<a href="([^"]+)"[^>]*aria-label="([^"]+)"[^>]*--jewel:(#[a-f0-9]{6})/g)];
  assert.deepEqual(links.map(m => m[1]), ['#birth-details','#natal-chart','#natal-reading','#learn','#forge','#garden','#convergence']);
  assert.deepEqual(links.map(m => m[2]), ['Birth','Chart','Reading','Learn','Compass','Garden','The Convergence']);
  assert.equal(new Set(links.map(m => m[3])).size, 7);
  assert.equal(nav.match(/class="seal"[^>]*aria-hidden="true"/g).length, 7);
});
test('Captions start visible, remember only a local choice and work without storage', () => {
  const data = new Map();
  const localStorage = {getItem: k => data.get(k), setItem: (k,v) => data.set(k,v)};
  function open(storage) {
    const button = {setAttribute(k,v) { this[k] = v; }, addEventListener(k,fn) { this[k] = fn; }};
    const nav = {classList:{toggle(k,v) { button[k] = v; }}};
    const document = {querySelector: s => s === '#seal-captions' ? button : nav};
    runInNewContext(source,{document,localStorage:storage});
    assert.equal(button.hidden,false);
    return button;
  }
  const first = open(localStorage);
  assert.equal(first['aria-pressed'],'true');
  first.click();
  assert.equal(first['symbols-only'],true);
  assert.deepEqual([...data],[['celestial-architecture.seal-labels.v1','off']]);
  const reloaded = open(localStorage);
  assert.equal(reloaded['aria-pressed'],'false');
  reloaded.click();
  assert.equal(open(localStorage)['symbols-only'],false);
  const blocked = open(undefined);
  blocked.click();
  assert.equal(blocked['symbols-only'],true);
});
