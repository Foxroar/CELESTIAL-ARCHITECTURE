"""Package the exact #112 natal wheel and a fictional chart for private static review."""
from pathlib import Path
import re
import subprocess
import sys
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

SOURCE = '3bc7b13b74b0883ffc2b76db46c1799336a307f1'
ROOT = Path(__file__).resolve().parents[1]


def source_file(path):
    return subprocess.check_output(['git', 'show', f'{SOURCE}:public/{path}'], cwd=ROOT)


def build(output):
    subprocess.run(['git', 'diff', '--exit-code', SOURCE, '--', 'lib', 'public', 'package-lock.json'],
                   cwd=ROOT, check=True)
    wheel = re.search(r'<section id="chronosphere".*?</section>', source_file('index.html').decode(), re.S).group()
    wheel = wheel.replace('id="chart-reading-action" hidden', 'id="chart-reading-action"')
    page = f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'none'; form-action 'none'; base-uri 'none'; object-src 'none'">
<title>Celestial Architecture · Natal Wheel iPad Review</title>
<link rel="stylesheet" href="./styles.css"><link rel="stylesheet" href="./instrument.css">
<style>#chronosphere [data-chronosphere-reading], #chart-reading-action a {{ display:none !important; }}</style>
<script type="module" src="./review-entry.js"></script></head>
<body class="workspace-app"><div class="stone-workspace" data-view="chronosphere">
<header class="site-header"><span class="wordmark">Celestial Architecture</span></header>
<main id="content" data-view="chronosphere"><section id="natal-chart" class="room">
<h1>Natal Wheel iPad Review</h1>
<p>Fictional chart · 2000-08-16 12:00 UTC · 0° latitude, 0° longitude · Tropical, Whole Sign</p>
{wheel}
</section></main></div></body></html>'''
    fixture = subprocess.check_output(['node', '--input-type=module', '-e', """
import { calculateNatalChart } from './lib/natal-chart.js';
import { natalSynopsis } from './lib/natal-reading.js';
const birth = { date:'2000-08-16', time:'12:00', timeZone:'UTC', coordinates:{latitude:0,longitude:0} };
const chart = calculateNatalChart(birth);
const result = await natalSynopsis(chart);
if (result.status !== 'ready') throw new Error('Fictional chart reading unavailable.');
delete result.reading.qualityReview;
delete result.reading.createdAt;
delete result.reading.id;
process.stdout.write(JSON.stringify({chart,result}));
"""], cwd=ROOT)
    files = {
        'index.html': page.encode(),
        'fixture.js': b'export default ' + fixture + b';\n',
        'review-entry.js': b"""import { mountChronosphere } from './chronosphere.js';
import fixture from './fixture.js';
mountChronosphere(document.querySelector('#chronosphere'), fixture.chart, fixture.result);
""",
        'README.txt': (ROOT / 'docs/natal-wheel-ipad-review.txt').read_bytes(),
    }
    pending = ['chronosphere.js', 'chronosphere-nebula.webp', 'styles.css', 'instrument.css']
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
