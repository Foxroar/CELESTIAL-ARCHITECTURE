import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {serializePortraitReport,downloadPortraitReport} from '../public/personal-natal-portrait.js';
const read=path=>readFileSync(new URL('../public/'+path,import.meta.url),'utf8');
test('Chronosphere is first; report and accurate PNG controls belong to the wheel section',()=>{
 const html=read('index.html');
 const wheel=html.indexOf('<section id="chronosphere"');
 assert.ok(wheel>0&&wheel<html.indexOf('<section id="chart-pattern"')&&wheel<html.indexOf('<details id="extra-hour-of-night"'));
 const section=html.slice(wheel,html.indexOf('<section id="chart-pattern"'));
 assert.match(section,/id="chart-reading-action" hidden/);
 assert.match(section,/href="#natal-reading">Read \/ print report/);
 assert.match(section,/data-chronosphere-download>Download Celestial Imprint \(PNG\)/);
 assert.match(section,/artistic 1200 × 1200 PNG image, not the written report or a PDF/);
 assert.equal((html.match(/data-chronosphere-download/g)||[]).length,1);
});
test('print resets viewport and nested scrolling for multipage report',()=>{
 const css=read('personal-natal-portrait.css');
 assert.match(css,/body\.workspace-app\[data-print-natal-portrait\]\{display:block!important;[^}]*height:auto!important;[^}]*max-height:none!important;[^}]*overflow:visible!important/);
 assert.match(css,/container-type:normal!important;[^}]*height:auto!important;[^}]*overflow:visible!important/);
 assert.match(read('personal-natal-portrait.js'),/Print \/ Save PDF/);
 assert.match(read('personal-natal-portrait.js'),/Download report \(HTML\)/);
});
test('download creates standalone HTML from report DOM, opens evidence, removes app controls and revokes local URL',async()=>{
 const removed=[];const details={open:false};const clone={hidden:true,outerHTML:'<article><h3>Personal Natal Portrait</h3><p>Chart facts &amp; evidence</p></article>',querySelectorAll(selector){return selector==='details'?[details]:[{remove(){removed.push(selector)}}]}};
 let saved,clicked=false,revoked='';
 const link={click(){clicked=true},remove(){}};
 const win={Blob,URL:{createObjectURL(blob){saved=blob;return 'blob:local'},revokeObjectURL(url){revoked=url}},setTimeout(fn){fn()}};
 const root={cloneNode(){return clone},ownerDocument:{defaultView:win,createElement(){return link},body:{append(){}}}};
 const serialized=serializePortraitReport(root);
 assert.match(serialized,/^<!doctype html>/);assert.match(serialized,/Personal Natal Portrait/);
 assert.match(serialized,/Chart facts &amp; evidence/);assert.doesNotMatch(serialized,/<script/);
 assert.equal(details.open,true);assert.equal(clone.hidden,false);assert.ok(removed.length);
 downloadPortraitReport(root);assert.ok(clicked);assert.equal(link.download,'celestial-architecture-natal-portrait.html');
 assert.equal(saved.type,'text/html;charset=utf-8');assert.equal(await saved.text(),serialized);assert.equal(revoked,'blob:local');
});

test('chart detail directly follows the wheel, while exports and help remain below in a collapsed drawer',()=>{
 const html=read('index.html');
 const section=html.slice(html.indexOf('<section id="chronosphere"'),html.indexOf('<section id="chart-pattern"'));
 assert.match(section,/<\/figure>\s*<div class="chronosphere-options">\s*<label for="chronosphere-point">Explore a chart detail<\/label>/);
 const drawer=section.indexOf('<details class="chronosphere-secondary" id="chronosphere-secondary">');
 assert.ok(drawer>section.indexOf('data-chronosphere-detail')&&drawer>section.indexOf('data-chronosphere-controls'));
 const secondary=section.slice(drawer);
 assert.match(secondary,/id="chart-reading-action"/);
 assert.match(secondary,/id="natal-summary"/);
 assert.match(secondary,/chronosphere-instructions/);
 assert.equal((section.match(/id="natal-summary"/g)||[]).length,1);
});
