"""Exercise the extracted, fictional Natal Wheel review ZIP over loopback HTTP."""
from base64 import b64decode
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import math
import os
import re
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory
from threading import Thread
from zipfile import ZipFile

from playwright.sync_api import expect, sync_playwright


class StaticFiles(SimpleHTTPRequestHandler):
    def log_message(self, *_args):
        pass


archive_path, output = map(Path, sys.argv[1:3])
output.mkdir(parents=True, exist_ok=True)
unknown = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', """
import { calculateNatalChart } from './lib/natal-chart.js';
console.log(JSON.stringify(calculateNatalChart({ date:'2000-08-16', time:null,
  timePrecision:'unknown', timeZone:'UTC', coordinates:{latitude:0,longitude:0} })));
"""], cwd=Path(__file__).resolve().parents[1]))

with TemporaryDirectory() as root, ZipFile(archive_path) as archive:
    archive.extractall(root)
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(StaticFiles, directory=root)) as server:
        thread = Thread(target=server.serve_forever, daemon=True)
        thread.start()
        origin = f'http://127.0.0.1:{server.server_port}/'
        try:
            with sync_playwright() as chromium:
                browser = chromium.chromium.launch(executable_path=os.environ.get('CHROMIUM_EXECUTABLE'))
                for width, height in [(390, 844), (834, 1194), (1194, 834)]:
                    viewport = {'width': width, 'height': height}
                    page = browser.new_page(viewport=viewport, is_mobile=True, has_touch=True,
                                            reduced_motion='reduce')
                    requests, errors = [], []
                    page.on('request', lambda req: requests.append((req.method, req.url)))
                    page.on('pageerror', lambda err: errors.append(str(err)))
                    page.goto(origin, wait_until='networkidle')
                    wheel = page.locator('#chronosphere canvas')
                    menu = page.get_by_label('Explore a chart detail')
                    detail = page.locator('[data-chronosphere-detail]')
                    heading = page.locator('[data-chronosphere-phase]')
                    expect(wheel).to_be_visible()
                    assert wheel.evaluate('e => e.getBoundingClientRect().width <= innerWidth')
                    assert page.evaluate("""() => [...[document.documentElement,document.querySelector('#content')]]
                       .every(el=>el.scrollWidth<=el.clientWidth+1)""")
                    geometry = page.evaluate("""async () => {
                      const {chart,result} = (await import('./fixture.js')).default;
                      const {planChronosphere,getPlanetMarkers} = await import('./chronosphere.js');
                      const {model, phases} = planChronosphere(chart,result);
                      const fact = id => chart.facts.find(f => f.id === id);
                      return { markers:getPlanetMarkers(model.points,phases[0].view),
                        houses:chart.facts.filter(f=>f.kind==='house'), asc:fact('ascendant'),
                        aspect:model.aspects.find(f=>f.bodies.includes('Mars')) };
                    }""")
                    houses = sorted(geometry['houses'], key=lambda house: house['number'])
                    assert geometry['asc']['longitude'] != houses[0]['longitude']
                    assert geometry['aspect']

                    def tap_wheel(x, y):
                        wheel.scroll_into_view_if_needed()
                        box = wheel.bounding_box()
                        assert abs(box['width'] - box['height']) < 1
                        assert box['x'] >= -1 and box['x'] + box['width'] <= width+1
                        assert box['y'] >= -1 and box['y'] + box['height'] <= height+1
                        wheel.tap(position={'x': x * box['width']/600, 'y': y * box['height']/600})

                    # Independent screen bearings from nine o'clock. Use actual tap
                    # hits to verify orientation, with House 2 below House 1.
                    def position(delta, radius):
                        return 300 - radius*math.cos(math.radians(delta)), 300 + radius*math.sin(math.radians(delta))

                    for idx in range(12):
                        tap_wheel(*position(idx*30+15, 203))
                        expect(menu).to_have_value(houses[idx]['id'])
                    tap_wheel(*position(0.5, 202))
                    expect(menu).to_have_value(houses[0]['id'])
                    tap_wheel(*position(-0.5, 202))
                    expect(menu).to_have_value(houses[-1]['id'])
                    delta = (geometry['asc']['longitude'] - houses[0]['longitude']) % 360
                    tap_wheel(*position(delta, 255))
                    expect(menu).to_have_value('ascendant')
                    tap_wheel(*position(15, 222))
                    expect(menu).to_have_value('sign-' + houses[0]['sign'].lower())

                    markers = {marker['item']['body']: marker for marker in geometry['markers']}
                    mars = markers['Mars']
                    wheel.scroll_into_view_if_needed()
                    sign_start = math.floor(mars['item']['longitude']/30)*30
                    angles = [sign_start, houses[mars['item']['house']-1]['longitude']]
                    samples = [position((angle-houses[0]['longitude']) % 360 + 8, radius)
                               for angle, radius in zip(angles, [222, 200])]

                    def highlight_pixels():
                        return wheel.evaluate("""(canvas,points)=>points.map(([x,y])=>
                          [...canvas.getContext('2d').getImageData(Math.round(x*canvas.width/600),
                            Math.round(y*canvas.height/600),1,1).data])""", samples)

                    before_pixels = highlight_pixels()
                    before = wheel.bounding_box()
                    scroll = page.locator('#content').evaluate('e=>e.scrollTop')
                    tap_wheel(mars['badge']['x'], mars['badge']['y'])
                    expect(menu).to_have_value('placement-mars')
                    for unselected, selected in zip(before_pixels, highlight_pixels()):
                        assert selected[0] > unselected[0] + 12, (unselected, selected)
                    assert wheel.bounding_box() == before
                    assert page.locator('#content').evaluate('e=>e.scrollTop') == scroll
                    expect(heading).to_have_text(f"Mars in {mars['item']['sign']} · House {mars['item']['house']}")
                    page.screenshot(path=output / f'wheel-{width}x{height}.png')
                    page.get_by_role('button', name='Read detail:', exact=False).tap()
                    sections = detail.locator('.placement-reading-section h5')
                    titles = sections.all_text_contents()
                    assert len(titles) == 3 and titles[0].startswith('Mars in ') and 'House' in titles[1]
                    assert titles[2] == 'Integrated interpretation'
                    page.screenshot(path=output / f'mars-reading-{width}x{height}.png')
                    page.locator('[data-planet-next]').tap()
                    expect(menu).to_have_value(re.compile('^aspect-'))
                    expect(detail).to_contain_text('orb')
                    page.locator('[data-planet-return]').tap()
                    expect(menu).to_have_value('placement-mars')
                    moon = markers['Moon']
                    tap_wheel(moon['badge']['x'], moon['badge']['y'])
                    expect(menu).to_have_value('placement-moon')
                    expect(sections.first).to_contain_text('Moon in')
                    expect(sections.first).not_to_contain_text('Mars in')

                    page.locator('[data-chronosphere-play]').tap()
                    page.locator('[data-chronosphere-play]').tap()
                    expect(heading).to_have_text('Celestial Imprint')
                    rendered = wheel.evaluate('el=>el.toDataURL("image/png")')
                    page.get_by_text('Chart files & help').tap()
                    with page.expect_download() as download:
                        page.get_by_role('button', name='Download Celestial Imprint (PNG)').tap()
                    assert Path(download.value.path()).read_bytes() == b64decode(rendered.split(',', 1)[1])
                    if width == 834:
                        download.value.save_as(output / 'celestial-imprint.png')

                    # The extracted bundle contains one timed chart. Exercise the same
                    # mounted implementation with an unknown-time chart in the harness.
                    awaitless = """async chart => {
                      const {mountChronosphere} = await import('./chronosphere.js');
                      const prior = document.querySelector('#chronosphere');
                      const wheel = prior.cloneNode(true);
                      prior.replaceWith(wheel);
                      mountChronosphere(wheel,chart,{status:'limited'});
                    }"""
                    page.reload(wait_until='networkidle')
                    assert not any(f['kind'] in ['house','angle'] for f in unknown['facts'])
                    page.evaluate(awaitless, unknown)
                    expect(menu.locator('optgroup[label="Houses and angles"]')).to_have_count(0)
                    expect(detail).to_contain_text('exact positions are uncertain')
                    assert not errors, errors
                    assert requests and all(method == 'GET' and url.startswith(origin) and '/api/' not in url
                                            for method, url in requests), requests
                    assert page.evaluate('localStorage.length + sessionStorage.length') == 0
                    assert not page.context.cookies()
                    page.close()
                    print(f'{width}×{height}: packaged touch, placements, measured connection, PNG and unknown time passed',
                          flush=True)
                browser.close()
        finally:
            server.shutdown()
            thread.join()
