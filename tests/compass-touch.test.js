import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const html = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');
const css = readFileSync(new URL('../public/instrument.css', import.meta.url), 'utf8');
const app = readFileSync(new URL('../public/app.js', import.meta.url), 'utf8');

test('only the three native compass touch controls select the reading', () => {
  assert.equal([...html.matchAll(/data-compass-select="(strength|shadow|integration)"/g)].length, 3);
  assert.doesNotMatch(html, /data-compass-jump|id="compass-read-section"|id="compass-depth"/);
  assert.match(html, /aria-controls="compass-strength"/);
  assert.match(html, /aria-controls="compass-shadow"/);
  assert.match(html, /aria-controls="compass-integration"/);
  assert.match(css, /min-width:44px; min-height:44px/);
  assert.match(css, /\.compass-hit:is\(:hover,:active,\[aria-pressed="true"\]\) \{ border:0; background:transparent; box-shadow:none; \}/);
  assert.match(css, /-webkit-tap-highlight-color:transparent/);
  assert.match(css, /\.compass-hit:focus-visible \{ outline:2px dashed/);
});

test('touch selects exactly one lens and reveals its reading when outside the viewport', () => {
  const states = ['strength', 'shadow', 'integration'];
  const buttons = states.map(value => ({dataset:{compassSelect:value}, setAttribute(name, value){this[name]=value}, addEventListener(type,cb){this.click=cb}}));
  const sections = states.map(value => ({id:'compass-'+value, classList:{toggle(name,selected){this.selected=selected}}}));
  const note = {};
  let visible = true;
  const scrolled = [];
  const targets = Object.fromEntries(states.map(value => ['#compass-'+value+'-title', {getBoundingClientRect:()=>visible?{top:10,bottom:40}:{top:900,bottom:930}, scrollIntoView(opts){scrolled.push([value,opts.block]);}}]));
  const instrument = {dataset:{}};
  const compassGeometry = {dataset:{}};
  const script = app.slice(app.indexOf('function setCompassPerspective(value)'),app.indexOf('function selectCompassFocus(id)'));
  const context = {compassStates:states, compassStateCopy:Object.fromEntries(states.map(x=>[x,[x,'meaning']])), perspective:'strength', instrument, compassGeometry,
    document:{querySelectorAll(s){return s==='[data-compass-select]'?buttons:sections;}},
    $:s=>s==='#compass-state-note'?note:targets[s], viewport:{getBoundingClientRect:()=>({top:0,bottom:500})}};
  vm.runInNewContext(script,context);
  for (const value of states) {
    const b=buttons.find(x=>x.dataset.compassSelect===value);
    b.click();
    assert.equal(instrument.dataset.perspective,value);
    assert.equal(compassGeometry.dataset.perspective,value);
    assert.deepEqual(sections.filter(x=>!x.hidden).map(x=>x.id),['compass-'+value]);
    assert.deepEqual(buttons.filter(x=>x['aria-pressed']==='true').map(x=>x.dataset.compassSelect),[value]);
  }
  assert.equal(scrolled.length,0);
  visible=false;
  buttons[1].click();
  assert.deepEqual(scrolled,[['shadow','nearest']]);
});

test('engraved shadow artwork does not collide with the shadow reading region ID', () => {
  assert.doesNotMatch(html, /<filter id="compass-shadow"/);
  assert.match(html, /<filter id="engraved-compass-drop-shadow"/);
  assert.match(html, /filter="url\(#engraved-compass-drop-shadow\)"/);
});
