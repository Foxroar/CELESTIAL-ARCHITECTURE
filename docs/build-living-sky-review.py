"""Package the pinned, fictional Sky Lens for local static review. No services required."""
from pathlib import Path
import re
import subprocess
import sys
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

SOURCE = '357e316967a866dbae65a6e80ea52e5e164aaf74'
ROOT = Path(__file__).resolve().parents[1]


def source_file(path):
    return subprocess.check_output(['git', 'show', f'{SOURCE}:public/{path}'], cwd=ROOT)


def build(output):
    html = source_file('index.html').decode()
    dialog = re.search(r'<dialog id="sky-lens".*?</dialog>', html, re.S).group()
    trigger = re.search(r'<button id="open-sky-lens".*?</button>', html, re.S).group()
    page = f'''<!doctype html>
<html lang="en"><head><meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'none'; form-action 'none'; base-uri 'none'; object-src 'none'">
<title>Living Sky · fictional sample review</title>
<link rel="stylesheet" href="./styles.css"><link rel="stylesheet" href="./instrument.css">
<script type="module" src="./demo-entry.js"></script></head>
<body><main id="sample-review" style="max-width:58rem;margin:2rem auto;padding:1rem">
<h1>Living Sky · fictional sample review</h1>
<p>Explore the Mars–Sun sample and the optional One Sky, Different Lives comparison.
Personal snapshots, natal tracing and reflection downloads require the full app.</p>
<p style="overflow-wrap:anywhere">Source commit <code>{SOURCE}</code></p>
{trigger}
<button id="open-sky-snapshot" hidden disabled>Personal snapshot unavailable in this sample</button>
</main>
{dialog}
</body></html>'''
    files = {
        'index.html': page.encode(),
        'demo-entry.js': b"""import { mountSkyLens } from './sky-lens.js';
const element = id => document.getElementById(id);
const unavailable = () => { throw new Error('Personal snapshots are unavailable in the fictional sample.'); };
mountSkyLens(element('sky-lens'), element('open-sky-lens'), element('open-sky-snapshot'),
  document.scrollingElement, unavailable, { canTraceNatalAnchor: () => false, traceNatalAnchor: unavailable });
""",
    }
    pending = ['sky-lens.js', 'styles.css', 'instrument.css']
    while pending:
        name = pending.pop()
        if name in files:
            continue
        if not re.fullmatch(r'[\w.-]+', name):
            raise ValueError(f'Unexpected asset: {name}')
        data = files[name] = source_file(name)
        if name.endswith('.js'):
            pending.extend(item.decode() for item in re.findall(rb'^import .*? from [\x22\x27]\./([^\x22\x27]+)', data, re.M))
        if name.endswith('.css'):
            pending.extend(item.decode() for item in re.findall(rb'url\([\x22\x27]/([^\x22\x27]+)', data))
    with ZipFile(output, 'w', ZIP_DEFLATED) as archive:
        for name, data in sorted(files.items()):
            entry = ZipInfo(name)
            entry.compress_type = ZIP_DEFLATED
            archive.writestr(entry, data)


if __name__ == '__main__':
    build(Path(sys.argv[1]))
