import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { learningTracks } from '../public/learning-lessons.js';
import { signRulers } from '../public/learning-foundations.js';

test('teaching modules cover planets signs houses and worked synthesis without quizzes', () => {
  const all = learningTracks.flatMap(({ lessons }) => lessons);
  assert.equal(new Set(all.map(({id})=>id)).size, all.length);
  for (const lesson of all) {
    assert.ok(lesson.title && lesson.concept && lesson.sections.length);
    assert.equal(lesson.check, undefined);
    for (const section of lesson.sections) assert.ok(section.title && section.paragraphs.every((text)=>typeof text==='string' && text.trim()) && section.paragraphs.join(' ').length>40);
  }
  assert.equal(all.find(({id})=>id==='planet-functions').sections.length,10);
  assert.equal(all.find(({id})=>id==='zodiac-signs').sections.length,12);
  assert.equal(all.find(({id})=>id==='twelve-houses').sections.length,12);
  assert.deepEqual(signRulers.Scorpio,['Mars','Pluto']);
  assert.deepEqual(signRulers.Aquarius,['Saturn','Uranus']);
  const sun=all.find(({id})=>id==='sun-scorpio-second');
  const moon=all.find(({id})=>id==='moon-aquarius-fourth');
  assert.match(JSON.stringify(sun),/resources/); assert.match(JSON.stringify(moon),/private foundation/);
  assert.notDeepEqual(sun.sections,moon.sections);
  const renderer=readFileSync(new URL('../public/learning.js', import.meta.url),'utf8');
  assert.doesNotMatch(renderer,/Check answer|type: 'radio'/);
  assert.match(renderer,/Mark as read/);
});
