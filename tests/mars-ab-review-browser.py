"""Exercise the exact, extracted offline review in Chromium with touch."""
from argparse import ArgumentParser
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from functools import partial
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Thread
from zipfile import ZipFile
import os
import re

from playwright.sync_api import expect, sync_playwright

EXPECTED_APP = '5b173981987c75bab2544a9eb39d97d43a9e79f9'


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def verify(browser, uri, width, height):
    with browser.new_context(viewport={'width': width, 'height': height}, is_mobile=True, has_touch=True) as ctx:
        page = ctx.new_page()
        errors = []
        requests = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.on('request', lambda request: requests.append((request.method, request.url)))
        page.add_init_script("""
          window.reviewWrites = [];
          for (const method of ['setItem', 'removeItem', 'clear']) {
            const original = Storage.prototype[method];
            Storage.prototype[method] = function (...args) {
              window.reviewWrites.push(method);
              return original.apply(this, args);
            };
          }
          addEventListener('securitypolicyviolation', e => window.reviewWrites.push(e.violatedDirective));
        """)
        page.goto(uri)
        reading = page.locator('#reading')
        a, b = (page.get_by_role('button', name=label, exact=True) for label in ('A', 'B'))
        disclosure = reading.locator('details')
        evidence = reading.locator('.evidence')

        def verify_case(label, selected, other):
            expect(reading.get_by_role('heading', name=f'Reading {label}')).to_be_visible()
            expect(selected).to_have_attribute('aria-pressed', 'true')
            expect(other).to_have_attribute('aria-pressed', 'false')
            expect(disclosure).to_have_js_property('open', False)
            expect(evidence).not_to_be_visible()
            assert not re.search(r'\b(Sun|Cancer|Virgo|10th|12th)\b|placement-sun', page.locator('body').inner_text())
            expect(reading.locator('h3')).to_have_text(['Mars in Leo', 'Mars in the 11th House', 'Integrated interpretation'])
            parts = reading.locator('section p').all_text_contents()
            assert len(parts) == len(set(parts)) == 5
            assert page.evaluate('document.documentElement.scrollWidth === innerWidth')
            return parts

        pa = verify_case('A', a, b)
        b.tap()
        pb = verify_case('B', b, a)
        assert all(pa[i] == pb[i] for i in [0, 1, 2, 4])
        assert pa[3] != pb[3]

        summary = disclosure.get_by_text('From your chart', exact=True)
        summary.tap()
        expect(evidence).to_be_visible()
        expect(evidence).to_contain_text('Sun in Virgo, House 12 (placement-sun, house-12)')
        expect(evidence).not_to_contain_text('Sun in Cancer')
        a.tap()
        assert verify_case('A', a, b) == pa
        summary.tap()
        expect(evidence).to_contain_text('Sun in Cancer, House 10 (placement-sun, house-10)')
        expect(evidence).not_to_contain_text('Sun in Virgo')
        b.tap()
        assert verify_case('B', b, a) == pb
        page.reload()
        verify_case('A', a, b)
        assert not page.locator('input, form, iframe, a[href]').count()
        assert not page.evaluate('window.reviewWrites')
        assert all(method == 'GET' and url == uri for method, url in requests), requests
        assert not ctx.cookies()
        assert not errors, errors
        print(f'{width}×{height} {uri.split(":")[0]} passed · A/B, disclosure reset, no stale text, no external traffic or storage writes')


def main(path, *, current_source=False):
    if current_source:
        provenance, expected = 'CURRENT-SOURCE.txt', 'Current working tree (regression only)'
    else:
        provenance, expected = 'APP-COMMIT.txt', EXPECTED_APP
    with TemporaryDirectory() as directory, ZipFile(path) as archive:
        assert set(archive.namelist()) == {provenance, 'README.txt', 'index.html'}
        assert archive.read(provenance).decode().strip() == expected
        archive.extractall(directory)
        with ThreadingHTTPServer(('127.0.0.1', 0), partial(QuietHandler, directory=directory)) as server:
            Thread(target=server.serve_forever, daemon=True).start()
            try:
                with sync_playwright() as pw:
                    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE'))
                    for width, height in [(834, 1194), (1194, 834), (390, 844)]:
                        verify(browser, f'http://127.0.0.1:{server.server_port}/index.html', width, height)
                    verify(browser, Path(directory, 'index.html').as_uri(), 834, 1194)
                    browser.close()
            finally:
                server.shutdown()


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('archive', type=Path)
    parser.add_argument('--current-source', action='store_true')
    args = parser.parse_args()
    main(args.archive, current_source=args.current_source)
