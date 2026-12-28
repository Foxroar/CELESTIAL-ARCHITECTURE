import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { learningTracks } from '../public/learning-lessons.js';

test('each learning track offers distinct lessons with usable exercises and answer keys', () => {
  assert.deepEqual(learningTracks.map(({ id }) => id), ['beginner', 'intermediate', 'advanced']);
  const document = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');
  const ids = new Set();
  for (const track of learningTracks) {
    assert.equal(track.lessons.length, track.id === 'advanced' ? 4 : 3);
    for (const { id, title, concept, example, practice, link, check } of track.lessons) {
      assert.ok(id && !ids.has(id), id);
      ids.add(id);
      assert.ok([title, concept, example, practice, check.prompt, check.hint, check.explanation].every((text) => text.trim()));
      assert.ok(Number.isInteger(check.correct) && check.choices[check.correct]);
      assert.equal(new Set(check.choices).size, check.choices.length);
      if (link && link[1] !== '#convergence') assert.ok(document.includes('id="' + link[1].slice(1) + '"'), link[1]);
    }
  }
});
