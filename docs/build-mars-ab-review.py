"""Build the frozen Mars comparison or an offline package for current-source tests."""
from argparse import ArgumentParser
from base64 import b64encode
from hashlib import sha256
from html import escape
import json
from pathlib import Path
import subprocess
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1]
APP_SHA = '5b173981987c75bab2544a9eb39d97d43a9e79f9'
# Pin the source tree separately from the review commit. This also works when
# the PR workflow checks out the review head without its ancestor history.
APP_PATHS = {
    'public': '6469aa5bdb4ebd28cfe887f9bdcd8c76187d9d39',
    'lib': '2e2a04d668b78ba2a589ff2adb73d08aca8335c4',
    'api': '53b7fb816810ac8cc30e3d8b3a9b58508edaca05',
    'package.json': 'c908406f349a700d6d9279157e7e69ed003dc880',
    'package-lock.json': 'bbedc5f38d5def84847affdefb91486e55ed57bf',
}
FIXTURES = """
import assert from 'node:assert/strict';
import { calculateNatalChart } from './lib/natal-chart.js';
import { getChronosphereGeometry } from './public/chronosphere.js';
import { pointReading } from './public/point-reading.js';

const compute = (date, time) => calculateNatalChart({
  date, time, timeZone: 'UTC', coordinates: { latitude: 0, longitude: 0 },
});

function describe(chart, useContext = true) {
  const model = getChronosphereGeometry(chart);
  const mars = model.placements.find(fact => fact.id === 'placement-mars');
  const sectors = chart.facts.filter(fact => ['house', 'angle'].includes(fact.kind));
  assert.deepEqual([mars.sign, mars.house], ['Leo', 11]);
  return pointReading(mars, model, sectors, null, {
    includeConnections: false, chart: useContext ? chart : undefined,
  });
}

const pair = [
  ['A', compute('1991-07-10', '11:00'), 'Cancer', 10],
  ['B', compute('1996-09-10', '07:00'), 'Virgo', 12],
];
const fixtures = pair.map(([label, chart, sign, house]) => {
  const sun = chart.facts.find(fact => fact.id === 'placement-sun');
  assert.deepEqual([sun.sign, sun.house], [sign, house]);
  const outcome = describe(chart);
  const base = describe(chart, false);
  for (const incomplete of [
    { ...chart, facts: chart.facts.filter(fact => fact.id !== 'placement-sun') },
    { ...chart, facts: [...chart.facts, sun] },
    { ...chart, timePrecision: 'approximate' },
  ]) assert.deepEqual(describe(incomplete), base);
  assert.deepEqual(outcome.placementSections.slice(0, 2), base.placementSections.slice(0, 2));
  assert.notEqual(outcome.narrative[1], base.narrative[1]);
  const paragraphs = outcome.placementSections.flatMap(section => section.paragraphs);
  assert.equal(paragraphs.length, 5);
  assert.equal(new Set(paragraphs).size, 5);
  assert.match(outcome.narrativeEvidence.summary, new RegExp('Sun in ' + sign + ', House ' + house));
  return {
    label, sections: outcome.placementSections,
    evidence: [outcome.narrativeEvidence.summary, outcome.narrativeEvidence.convention,
               outcome.conventionSource.label],
  };
});
assert.notEqual(fixtures[0].sections[2].paragraphs[1], fixtures[1].sections[2].paragraphs[1]);
process.stdout.write(JSON.stringify(fixtures));
"""

STYLE = """
:root { color-scheme: dark; background: #101323; color: #f5ead7; font: 100%/1.6 system-ui, sans-serif; }
* { box-sizing: border-box; }
body { margin: 0; }
main { max-width: 49rem; margin: auto; padding: clamp(1rem, 4vw, 2.75rem); }
header { margin-bottom: 1.25rem; }
.eyebrow { color: #e4bb80; font-size: .85rem; letter-spacing: .13em; text-transform: uppercase; }
h1, h2, h3 { font-family: Georgia, serif; line-height: 1.25; }
h1 { margin: .25rem 0 .7rem; font-size: clamp(1.9rem, 5vw, 3.5rem); }
header p { margin-block: .5rem; }
.prompt { font-weight: 650; }
.choices { display: flex; gap: .625rem; margin-block: 1rem; }
button { min-height: 48px; min-width: 88px; border: 1px solid #a18766; border-radius: .45rem;
  background: #202438; color: #f5ead7; font: 650 1rem/1.2 system-ui, sans-serif; }
button[aria-pressed="true"] { color: #1c1721; background: #ecc688; border-color: #ecc688; }
:focus-visible { outline: 3px solid #f9d79e; outline-offset: 4px; }
article { background: #191e31; border: 1px solid #6e5d4d; border-radius: .75rem;
  padding: clamp(1rem, 4vw, 2rem); }
article h2 { margin: 0 0 .8rem; color: #ecc688; }
article h3 { margin: 1.1rem 0 .25rem; }
article p { margin: .5rem 0; }
details { margin-top: 1.25rem; border-top: 1px solid #6e5d4d; }
summary { padding-block: .75rem; cursor: pointer; color: #ecc688; }
.evidence { overflow-wrap: anywhere; }
"""

SCRIPT = """
const buttons = [...document.querySelectorAll('[data-reading]')];
const panel = document.querySelector('#reading');
function show(label) {
  panel.replaceChildren(document.getElementById('case-' + label).content.cloneNode(true));
  buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.reading === label)));
}
buttons.forEach(button => button.addEventListener('click', () => {
  if (button.getAttribute('aria-pressed') !== 'true') show(button.dataset.reading);
}));
show('A');
"""

README = """Mars A/B · Celestial Architecture

Unzip the folder. Open index.html in Safari, or serve the extracted folder on
a private local web server and open its local address on your iPad. A single
HTML file contains the complete review. If the Files preview does not run
the buttons, use Safari over private local HTTP. On a computer you can run
python3 -m http.server 8765 --bind <your LAN IP> in the extracted directory.
On the same private network, visit http://<your LAN IP>:8765/ in Safari.
Stop the server when you finish.

Read A and B with “From your chart” closed. Why does each person take the
microphone, and when might helping become taking over? Open the disclosure
after you have an answer. Switching readings closes it again.

Both cases are fictional. No account, birth data entry or internet connection
is needed. The review is self-contained and does not save your selections.
"""


def template(case):
    label = escape(case['label'])
    sections = ''.join(
        '<section><h3>' + escape(section['title']) + '</h3>' +
        ''.join('<p>' + escape(p) + '</p>' for p in section['paragraphs']) + '</section>'
        for section in case['sections']
    )
    evidence = ''.join('<p>' + escape(line) + '</p>' for line in case['evidence'])
    return (f'<template id="case-{label}"><h2>Reading {label}</h2>{sections}'
            '<details><summary>From your chart</summary>'
            f'<div class="evidence">{evidence}</div></details></template>')


def csp_hash(value):
    return b64encode(sha256(value.encode()).digest()).decode()


def verify_archived_source():
    objects = subprocess.check_output(
        ['git', 'rev-parse', *(f'HEAD:{path}' for path in APP_PATHS)], cwd=ROOT, text=True,
    )
    if objects.splitlines() != list(APP_PATHS.values()):
        raise RuntimeError('The checkout does not match the merged #115 app source.')
    status = subprocess.check_output(
        ['git', 'status', '--porcelain', '--untracked-files=all', '--', *APP_PATHS], cwd=ROOT, text=True,
    )
    if status:
        raise RuntimeError('App source differs from the verified checkout.')


def build(path, *, current_source=False):
    if current_source:
        provenance = {'CURRENT-SOURCE.txt': 'Current working tree (regression only)\n'}
    else:
        verify_archived_source()
        provenance = {'APP-COMMIT.txt': APP_SHA + '\n'}

    data = subprocess.check_output(['node', '--input-type=module', '-e', FIXTURES], cwd=ROOT)
    templates = ''.join(template(case) for case in json.loads(data))
    page = f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'sha256-{csp_hash(SCRIPT)}'; style-src 'sha256-{csp_hash(STYLE)}'; connect-src 'none'; form-action 'none'; base-uri 'none'">
<title>Mars A/B · Celestial Architecture</title>
<style>{STYLE}</style></head>
<body><main>
<header>
<p class="eyebrow">Celestial Architecture · Fictional readings</p>
<h1>Mars A/B</h1>
<p class="prompt">Why does each person take the microphone, and when might helping become taking over?</p>
<p>Read A and B before opening “From your chart.”</p>
</header>
<div class="choices" role="group" aria-label="Choose a reading">
<button type="button" data-reading="A" aria-pressed="false" aria-controls="reading">A</button>
<button type="button" data-reading="B" aria-pressed="false" aria-controls="reading">B</button>
</div>
<article id="reading" aria-label="Selected fictional reading" aria-live="polite"></article>
<noscript><p>Open index.html in a browser with scripts enabled to switch readings.</p></noscript>
{templates}
</main><script>{SCRIPT}</script></body></html>
"""
    files = {
        **provenance,
        'README.txt': README,
        'index.html': page,
    }
    with ZipFile(path, 'w') as archive:
        for name, content in sorted(files.items()):
            info = ZipInfo(name)
            info.external_attr = 0o644 << 16
            archive.writestr(info, content.encode(), ZIP_DEFLATED, compresslevel=9)


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('output', type=Path)
    parser.add_argument('--current-source', action='store_true',
                        help='Exercise current app code for regression testing with separate provenance.')
    args = parser.parse_args()
    build(args.output, current_source=args.current_source)
