"""Direct-touch regression against the existing exact-head #118 runnable ZIP."""
from argparse import ArgumentParser
import math
import os
from pathlib import Path
import subprocess
import time
from urllib.request import urlopen

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
ORIGIN = 'http://127.0.0.1:4191/'
COLORS = {'Mars': '#ffa899', 'Moon': '#e9ecff'}

# Log the center and radius of the circles actually drawn to the wheel, in
# backing-store coordinates. The test does not import any hit-testing or
# projection functions and it does not change the original paint arguments.
OBSERVE = """
(() => {
  const proto = CanvasRenderingContext2D.prototype;
  const set = proto.setTransform, arc = proto.arc;
  const drawText = proto.fillText;
  window.paint = {circles: [], tags: [], count: 0};
  const wheel = ctx => ctx.canvas.matches('#chronosphere canvas');
  proto.setTransform = function (...args) {
    if (wheel(this)) window.paint = {circles: [], tags: [], count: window.paint.count + 1};
    return set.apply(this, args);
  };
  proto.arc = function (x, y, r, ...args) {
    if (wheel(this) && r === 16) {
      const m = this.getTransform(), p = m.transformPoint({x, y});
      window.paint.circles.push({x:p.x,y:p.y,r:r*Math.hypot(m.a,m.b),color:String(this.fillStyle)});
    }
    return arc.call(this, x, y, r, ...args);
  };
  proto.fillText = function (s,x,y,...args) {
    if (wheel(this) && s === 'ASC') {
      const p=this.getTransform().transformPoint({x,y});
      window.paint.tags.push({s,x:p.x,y:p.y});
    }
    return drawText.call(this, s,x,y,...args);
  };
})();
"""

def run(browser, width, height):
    page = browser.new_page(viewport={'width':width,'height':height}, has_touch=True, is_mobile=True,
                            reduced_motion='reduce')
    page.add_init_script(OBSERVE)
    # Only the external place lookup is stubbed; the app and calculation
    # endpoint run unmodified from the existing artifact.
    def route(r):
        url = r.request.url
        if not url.startswith(ORIGIN):
            return r.abort()
        if url.endswith('/api/places'):
            place = r.request.post_data_json.get('place')
            return r.fulfill(json={'places': [] if place == 'No Match' else [{
                'label':'Synthetic city','timeZone':'UTC','coordinates':{'latitude':0,'longitude':0},
            }]})
        return r.continue_()

    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.route('**/*', route)
    cdp = page.context.new_cdp_session(page)
    page.goto(ORIGIN)
    page.get_by_role('link', name='Birth', exact=True).tap()
    page.locator('#birth-entry-mode').tap()
    page.locator('#birth-date').fill('2000-08-16')
    page.locator('#birth-time').fill('12:00')
    page.locator('#birth-place').fill('Synthetic city')
    with page.expect_response(lambda r:r.url.endswith('/api/natal') and r.request.method=='POST' and not r.request.post_data_json.get('review')) as resp:
        page.get_by_role('option',name='Synthetic city').tap()
    chart = resp.value.json()['chart']
    expect(page.locator('#natal-title')).to_have_text('Your natal chart')
    assert chart['birthTimeKnown'] is True
    mars_aspects = sorted(
        (f for f in chart['facts'] if f['kind']=='aspect' and 'Mars' in f['bodies']),
        key=lambda f:(f['orb'],f['id']),
    )
    assert mars_aspects[0]['label']=='Mars trine Pluto'
    wheel=page.locator('#chronosphere canvas')
    toolbar=page.locator('[data-wheel-camera]')
    menu=page.locator('#chronosphere-point')
    plaque=page.locator('[data-chronosphere-selection]')
    expect(toolbar.get_by_role('button')).to_have_text(['Flat', 'Reset'])
    expect(toolbar.get_by_role('button',name='Flat')).to_have_attribute('aria-pressed','false')
    wheel.scroll_into_view_if_needed()
    box=wheel.bounding_box()
    assert box and box['width']>150
    ratio=box['width']/1200
    def xy(x,y):
        return round(box['x']+x*ratio,2),round(box['y']+y*box['height']/1200,2)
    def point_600(x,y):
        return xy(2*x,2*y)
    def inputs(kind,*points):
        for x,y in points:
            assert 0<=x<width and 0<=y<height,(width,height,kind,x,y,box)
        cdp.send('Input.dispatchTouchEvent', {'type':kind,'touchPoints':[
            {'x':x,'y':y,'id':i+1} for i,(x,y) in enumerate(points)]})
    def frames():
        page.evaluate('()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))')
    def coords(body):
        color = COLORS[body]
        return page.evaluate("""color=>window.paint.circles.find(p=>p.color===color ||
          (p.color.startsWith('rgba(') && p.color.startsWith('rgba('+[1,3,5].map(i=>parseInt(color.slice(i,i+2),16)).join(', ')+',')))""",color)
    def view_state():
        return page.evaluate("""()=>[document.querySelector('#content').scrollTop,window.scrollY,
                    document.querySelector('#chronosphere canvas').getBoundingClientRect().top]""")
    def gesture(start,end,cancel=False):
        inputs('touchStart',*(point_600(*p) for p in start))
        for i in range(1,6):
            inputs('touchMove',*(point_600(a+(c-a)*i/5,b+(d-b)*i/5)
                                for (a,b),(c,d) in zip(start,end)))
        if len(start)==2 and not cancel:
            # Drop the second finger, move the first a short distance, then
            # lift it. Neither action should introduce another selection.
            inputs('touchEnd',point_600(*end[0]))
            inputs('touchMove',point_600(end[0][0]+5,end[0][1]))
        inputs('touchCancel' if cancel else 'touchEnd')
        frames()
    def tap_planet(body):
        marker=coords(body)
        assert marker is not None,(body,page.evaluate('window.paint'))
        inputs('touchStart',xy(marker['x'],marker['y']))
        inputs('touchEnd')
        frames()

    start=coords('Mars')
    assert start and abs(start['r']-32)<.02
    scroll=view_state()
    tap_planet('Mars')
    expect(menu).to_have_value('placement-mars')
    expect(plaque).to_contain_text('1/')
    assert max(abs(a-b) for a,b in zip(scroll,view_state()))<=2
    # Rim then interior. Camera assertions use the painted marks, rather than
    # asking the app where a touch would resolve.
    before=coords('Mars')
    gesture([(525,290)],[(472,437)])
    rotated=coords('Mars')
    assert math.hypot(rotated['x']-before['x'],rotated['y']-before['y'])>10
    expect(menu).to_have_value('placement-mars')
    gesture([(279,260)],[(275,211)])
    tilted=coords('Mars')
    assert abs(tilted['y']-rotated['y'])>1
    expect(menu).to_have_value('placement-mars')
    gesture([(210,234),(330,234)],[(185,260),(377,260)])
    zoom_in=coords('Mars')
    assert zoom_in['r']>tilted['r']*1.4
    expect(menu).to_have_value('placement-mars')
    gesture([(185,260),(377,260)],[(206,256),(362,256)])
    zoom_out=coords('Mars')
    assert tilted['r']<zoom_out['r']<zoom_in['r']
    expect(menu).to_have_value('placement-mars')
    gesture([(206,256),(362,256)],[(241,277),(397,277)])
    panned=coords('Mars')
    assert abs(panned['r']-zoom_out['r'])<.12
    assert math.hypot(panned['x']-zoom_out['x'],panned['y']-zoom_out['y'])>30
    expect(menu).to_have_value('placement-mars')
    expect(plaque).to_contain_text('1/')
    assert max(abs(a-b) for a,b in zip(scroll,view_state()))<=2
    tap_planet('Mars')
    expect(menu).to_have_value(mars_aspects[0]['id'])
    expect(plaque).to_contain_text('Mars trine Pluto')
    expect(plaque).to_contain_text('2/')
    after=coords('Mars')
    assert math.hypot(after['x']-panned['x'],after['y']-panned['y'])<.5
    assert abs(after['r']-panned['r'])<.05
    assert max(abs(a-b) for a,b in zip(scroll,view_state()))<=2
    print(f'{width}×{height}: Mars → rotate/tilt → pinch in/out → pan → Mars trine Pluto (2/…), stable view',flush=True)

    m=coords('Moon')
    # Cancel a touch on the painted badge. The selected trine must survive.
    inputs('touchStart',xy(m['x'],m['y']))
    inputs('touchCancel')
    expect(menu).to_have_value(mars_aspects[0]['id'])
    tap_planet('Moon')
    expect(menu).to_have_value('placement-moon')
    assert not errors,errors
    print(f'{width}×{height}: touch cancel and planet switch passed',flush=True)
    page.close()

def main(root):
    server=subprocess.Popen(['node','server.js'],cwd=root,env={**os.environ,'PORT':'4191'})
    try:
        for _ in range(60):
            try:
                if urlopen(ORIGIN,timeout=1).status==200:
                    break
            except OSError:
                time.sleep(.2)
        else:
            raise RuntimeError('App server unavailable')
        with sync_playwright() as pw:
            browser=pw.chromium.launch()
            for w,h in [(834,1194),(1194,834),(390,844)]:
                try:
                    run(browser,w,h)
                except Exception as e:
                    raise AssertionError(f'Failed at {w}×{h}') from e
            browser.close()
    finally:
        server.terminate()
        server.wait(timeout=10)

if __name__=='__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--app-dir", type=Path, default=ROOT)
    main(parser.parse_args().app_dir)
