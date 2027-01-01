"""Check Seven Seals in the combined app served on a local test URL."""
from playwright.sync_api import sync_playwright, expect
import os
import sys
from urllib.parse import urlsplit

START = sys.argv[1]
assert urlsplit(START).hostname in {'127.0.0.1', 'localhost'}
ROUTES = [
    ('Birth', 'birth-details'), ('Chart', 'natal-chart'), ('Reading', 'natal-reading'),
    ('Learn', 'learn'), ('Compass', 'forge'), ('Garden', 'garden'), ('The Convergence', 'convergence'),
]

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE'))
    for width, height in [(834, 1194), (1194, 834), (390, 844)]:
        page = browser.new_page(viewport={'width': width, 'height': height}, is_mobile=True, has_touch=True)
        page.route('**/*', lambda request: request.continue_() if request.request.url.startswith(START) else request.abort())
        page.goto(START)
        nav = page.locator('.workspace-nav.seals')
        captions = page.get_by_role('button', name='Symbol labels')
        expect(captions).to_have_attribute('aria-pressed', 'true')
        expect(nav.get_by_role('link')).to_have_count(7)
        for name, route in ROUTES:
            link = nav.get_by_role('link', name=name, exact=True)
            link.tap()
            expect(link).to_have_attribute('aria-current', 'page')
            expect(page.locator('#content')).to_have_attribute('data-view', route)
        captions.tap()
        expect(nav).to_have_class('workspace-nav seals symbols-only')
        page.reload()
        expect(captions).to_have_attribute('aria-pressed', 'false')
        nav.get_by_role('link', name='Chart', exact=True).tap()
        expect(page.locator('#content')).to_have_attribute('data-view', 'natal-chart')
        captions.tap()
        expect(captions).to_have_attribute('aria-pressed', 'true')
        page.close()
        print(f'{width}×{height} passed · all seven routes, selection and caption preference')
    browser.close()
