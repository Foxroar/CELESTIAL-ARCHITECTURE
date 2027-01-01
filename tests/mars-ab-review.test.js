import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';

const run = promisify(execFile);

test('the standalone Mars comparison compiles current readings and has a deterministic offline package', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'mars-ab-'));
  try {
    const first = join(dir, 'first.zip');
    const second = join(dir, 'second.zip');
    const builder = new URL('../docs/build-mars-ab-review.py', import.meta.url);
    for (const file of [first, second]) {
      await run('python3', [builder.pathname, file]);
    }
    assert.deepEqual(readFileSync(first), readFileSync(second));
    const inspect = `
from zipfile import ZipFile
import sys
with ZipFile(sys.argv[1]) as zipped:
    assert set(zipped.namelist()) == {'index.html', 'APP-COMMIT.txt', 'README.txt'}
    page = zipped.read('index.html').decode()
    assert 'connect-src \\'none\\'' in page
    assert '<template id="case-A">' in page and '<template id="case-B">' in page
    assert '<details><summary>From your chart</summary>' in page
    assert 'http://' not in page and 'https://' not in page
`;
    await run('python3', ['-c', inspect, first]);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
