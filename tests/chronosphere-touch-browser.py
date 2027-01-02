"""Direct-touch regression for the calculated natal wheel."""
from argparse import ArgumentParser
import math
import os
from pathlib import Path
import subprocess
import time
from urllib.request import urlopen

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
PORT = os.environ.get('TEST_PORT', '4191')
ORIGIN = f'http://127.0.0.1:{PORT}/'
COLORS = {'Mars': '#ffa899', 'Moon': '#e9ecff'}

# Log the center and radius of the circles actually drawn to the wheel, in
# backing-store coordinates. The test does not import any hit-testing or
# projection functions and it does not change the original paint arguments.
OBSERVE = """
(() => {
  const proto = CanvasRenderingContext2D.prototype;
  const set = proto.setTransform, arc = proto.arc;
  const drawText = proto.fillText, stroke = proto.stroke;
  window.paint = {circles: [], tags: [], links: [], count: 0};
  const wheel = ctx => ctx.canvas.matches('#chronosphere canvas');
  proto.setTransform = function (...args) {
    if (wheel(this)) window.paint = {circles: [], tags: [], links: [], count: window.paint.count + 1};
    return set.apply(this, args);
  };
  proto.arc = function (x, y, r, ...args) {
    if (wheel(this) && r === 16) {
      const m = this.getTransform(), p = m.transformPoint({x, y});
      window.paint.circles.push({x:p.x,y:p.y,r:r*Math.hypot(m.a,m.b),color:String(this.fillStyle)});
    }
    return arc.call(this, x, y, r, ...args);
  };
  proto.stroke = function (...args) {
    if (wheel(this) && Math.abs(this.lineWidth - 2.7) < .00001) window.paint.links.push(String(this.strokeStyle));
    return stroke.apply(this, args);
  };
  proto.fillText = function (s,x,y,...args) {
    if (wheel(this) && (Number.isInteger(s) || s === 'ASC' || s === 'MC')) {
      const p=this.getTransform().transformPoint({x,y});
      window.paint.tags.push({s,x:p.x,y:p.y});
    }
    return drawText.call(this, s,x,y,...args);
  };
})();
"""

def run(browser, width, height, evidence):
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
    def frame_metrics():
        return wheel.evaluate("""canvas => {
          const {width,height} = canvas.getBoundingClientRect();
          const layout = canvas.closest('.chronosphere-layout').getBoundingClientRect();
          return {width,height,layout:layout.width,clip:getComputedStyle(canvas).clipPath,
                  backingRatio:canvas.width/canvas.height};
        }""")
    def xy(x,y):
        rect=wheel.bounding_box()
        pixels=wheel.evaluate('(canvas)=>[canvas.width,canvas.height]')
        return (round(rect['x']+x*rect['width']/pixels[0],2),
                round(rect['y']+y*rect['height']/pixels[1],2))
    def point_600(x,y):
        rect=wheel.bounding_box()
        unit=rect['height']/600
        return round(rect['x']+rect['width']/2+(x-300)*unit,2), round(rect['y']+y*unit,2)
    def inputs(kind,*points,ids=(1,2)):
        for x,y in points:
            assert 0<=x<width and 0<=y<height,(width,height,kind,x,y,box)
        cdp.send('Input.dispatchTouchEvent', {'type':kind,'touchPoints':[
            {'x':x,'y':y,'id':ids[i]} for i,(x,y) in enumerate(points)]})
    def frames():
        page.evaluate('()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))')
    def coords(body):
        color = COLORS[body]
        return page.evaluate("""color=>window.paint.circles.find(p=>p.color===color ||
          (p.color.startsWith('rgba(') && p.color.startsWith('rgba('+[1,3,5].map(i=>parseInt(color.slice(i,i+2),16)).join(', ')+',')))""",color)
    def view_state():
        return page.evaluate("""()=>[document.querySelector('#content').scrollTop,window.scrollY,
                    document.querySelector('#chronosphere canvas').getBoundingClientRect().top]""")
    def gesture(start,end,remaining=0):
        inputs('touchStart',*(point_600(*p) for p in start))
        for i in range(1,6):
            inputs('touchMove',*(point_600(a+(c-a)*i/5,b+(d-b)*i/5)
                                for (a,b),(c,d) in zip(start,end)))
        if len(start)==2:
            # Leave one finger down, move it, then lift. Exercise both
            # release orders without allowing a new drag or selection.
            pointer_id=(remaining+1,)
            inputs('touchEnd',point_600(*end[remaining]),ids=pointer_id)
            inputs('touchMove',point_600(end[remaining][0]+5,end[remaining][1]),ids=pointer_id)
        inputs('touchEnd')
        frames()
    def tap_planet(body):
        marker=coords(body)
        assert marker is not None,(body,page.evaluate('window.paint'))
        inputs('touchStart',xy(marker['x'],marker['y']))
        inputs('touchEnd')
        frames()

    def imprint():
        archive=page.locator('#chronosphere-secondary')
        archive.locator('summary').tap()
        with page.expect_download() as download:
            archive.locator('[data-chronosphere-download]').tap()
        data=Path(download.value.path()).read_bytes()
        archive.locator('summary').tap()
        assert data[:8]==b'\x89PNG\r\n\x1a\n' and int.from_bytes(data[16:20],'big')==1200
        return data

    initial_export=imprint()
    wheel.scroll_into_view_if_needed()
    box=wheel.bounding_box()
    opening=frame_metrics()
    assert opening['clip']=='circle(46.5%)' and abs(opening['width']-opening['height'])<.1
    start=coords('Mars')
    opening_house=page.evaluate('window.paint.tags.find(p=>p.s===1)')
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
    gesture([(185,260),(377,260)],[(206,256),(362,256)],remaining=1)
    zoom_out=coords('Mars')
    assert tilted['r']<zoom_out['r']<zoom_in['r']
    expect(menu).to_have_value('placement-mars')
    gesture([(206,256),(362,256)],[(241,277),(397,277)])
    gesture([(241,277),(397,277)],[(304,165),(460,165)],remaining=1)
    panned=coords('Mars')
    assert abs(panned['r']-zoom_out['r'])<.12
    assert math.hypot(panned['x']-zoom_out['x'],panned['y']-zoom_out['y'])>30
    expect(menu).to_have_value('placement-mars')
    expect(plaque).to_contain_text('1/')
    assert max(abs(a-b) for a,b in zip(scroll,view_state()))<=2
    # In the old aperture this badge is clipped even though the renderer
    # draws it within the available rectangular area.
    px,py=xy(panned['x'],panned['y'])
    cx,cy=point_600(300,300)
    current_box=wheel.bounding_box()
    opening_radius=box['height']*.465
    badge_radius=panned['r']*current_box['height']/1200
    assert math.hypot(px-cx,py-cy)+badge_radius>opening_radius,(width,height,panned)
    if evidence:
        page.screenshot(path=str(evidence/f'{width}x{height}-edge.png'))
    touches=[(px,py)]+[(px+badge_radius*math.cos(a),py+badge_radius*math.sin(a))
                      for a in [i*math.pi/4 for i in range(8)]]
    assert wheel.evaluate("(canvas, pts)=>pts.every(([x,y])=>document.elementFromPoint(x,y)===canvas)",touches), (
        f'Mars badge clipped at {width}×{height}',px,py,badge_radius,current_box)
    widened=frame_metrics()
    assert widened['clip']=='none' and abs(widened['height']-opening['height'])<.1,widened
    assert abs(widened['width']-widened['layout'])<.1,widened
    assert abs(widened['width']/widened['height']-widened['backingRatio'])<.001,widened
    tap_planet('Mars')
    expect(menu).to_have_value(mars_aspects[0]['id'])
    expect(plaque).to_contain_text('Mars trine Pluto')
    expect(plaque).to_contain_text('2/')
    after=coords('Mars')
    assert math.hypot(after['x']-panned['x'],after['y']-panned['y'])<.5
    assert abs(after['r']-panned['r'])<.05
    assert max(abs(a-b) for a,b in zip(scroll,view_state()))<=2
    print(f'{width}×{height}: Mars → rotate/tilt → pinch in/out → pan → Mars trine Pluto (2/…), stable view',flush=True)

    connections=page.get_by_role('button',name='Connections',exact=True)
    panel=page.get_by_role('region',name='Mars connections')
    rows=panel.locator('[data-connection-id]')
    evidence_text=panel.locator('[data-connection-evidence]')
    expect(connections).to_have_attribute('aria-expanded','false')
    connections.tap()
    expect(panel).to_be_visible()
    expect(rows).to_have_count(len(mars_aspects))
    assert rows.evaluate_all('rows => rows.map(row => row.dataset.connectionId)') == [f['id'] for f in mars_aspects]
    assert rows.evaluate_all('rows => rows.every(row => row.getBoundingClientRect().height >= 44)')
    pair=panel.get_by_role('button',name=mars_aspects[1]['label']+' 1°45′ orb',exact=True)
    pair.tap()
    expect(pair).to_have_attribute('aria-current','true')
    expect(menu).to_have_value(mars_aspects[1]['id'])
    expect(page.locator('[data-chronosphere-phase]')).to_have_text(mars_aspects[1]['label'])
    expect(plaque).to_contain_text('3/')
    expect(evidence_text).to_contain_text('60°00′ exact')
    assert coords('Mars')==after
    panel.get_by_role('button',name='Close connections').tap()
    expect(connections).to_be_focused()
    tap_planet('Mars')
    expect(menu).to_have_value(mars_aspects[2]['id'])
    expect(plaque).to_contain_text('4/')
    # The stellium is absent from the list but is still the next cycle step.
    tap_planet('Mars')
    mars_pattern=next(f for f in chart['facts'] if f['kind']=='pattern' and 'Mars' in f['bodies'])
    expect(menu).to_have_value(mars_pattern['id'])
    connections.press('Enter')
    expect(connections).to_have_attribute('aria-expanded','true')
    connections.press('Tab')
    expect(panel.get_by_role('button',name='Close connections')).to_be_focused()
    page.keyboard.press('Tab')
    expect(rows.first).to_be_focused()
    page.keyboard.press('Enter')
    expect(menu).to_have_value(mars_aspects[0]['id'])
    expect(rows.first).to_have_attribute('aria-current','true')
    expect(evidence_text).to_contain_text('120°12′ apart · 120°00′ exact · 0°12′ from exact.')
    expect(evidence_text).to_contain_text('allows up to 6°00′')
    links=page.evaluate("window.paint.links")
    assert len(links)==1 and links[0].startswith('rgba(142, 225, 213,'),links
    assert page.evaluate("window.paint.circles.filter(p => ['#ffa899', '#e6baf0'].includes(p.color)).length")==2
    if evidence:
        page.screenshot(path=str(evidence/f'{width}x{height}-connections.png'))
    expect(plaque).to_contain_text('2/')
    assert max(abs(a-b) for a,b in zip(scroll,view_state()))<=2

    page.set_viewport_size({'width':height,'height':width})
    frames()
    rotated_frame=frame_metrics()
    assert rotated_frame['clip']=='none',rotated_frame
    assert abs(rotated_frame['width']-rotated_frame['layout'])<.1,rotated_frame
    assert abs(rotated_frame['width']/rotated_frame['height']-rotated_frame['backingRatio'])<.001,rotated_frame
    expect(menu).to_have_value(mars_aspects[0]['id'])
    page.set_viewport_size({'width':width,'height':height})
    frames()
    expect(menu).to_have_value(mars_aspects[0]['id'])
    expect(rows.first).to_have_attribute('aria-current','true')
    expect(evidence_text).to_contain_text('120°00′ exact')
    rows.first.press('Escape')
    expect(panel).to_be_hidden()
    expect(connections).to_be_focused()
    wheel.scroll_into_view_if_needed()
    m=coords('Moon')
    # Cancel a touch on the painted badge. The selected trine must survive.
    inputs('touchStart',xy(m['x'],m['y']))
    inputs('touchCancel')
    expect(menu).to_have_value(mars_aspects[0]['id'])
    if width >= 800:
        # A different planet selected while the sheet is open also clears the Mars panel.
        connections.press('Enter')
        menu.select_option('placement-moon')
        expect(panel).to_be_hidden()
        connections.press('Enter')
        moon_panel=page.get_by_role('region',name='Moon connections')
        expect(moon_panel).to_be_visible()
        assert moon_panel.locator('[data-connection-id]').count()==sum(
            f['kind']=='aspect' and 'Moon' in f['bodies'] for f in chart['facts'])
        moon_panel.get_by_role('button',name='Close connections').tap()
        wheel.scroll_into_view_if_needed()
    else:
        tap_planet('Moon')
    expect(menu).to_have_value('placement-moon')
    assert imprint()==initial_export, 'The wheel camera changed the flat export'
    toolbar.get_by_role('button',name='Reset').tap()
    frames()
    assert frame_metrics()==opening
    reset=coords('Mars')
    assert math.hypot(reset['x']-start['x'],reset['y']-start['y'])<.5
    assert abs(reset['r']-start['r'])<.05
    expect(menu).to_have_value('placement-moon')

    wheel.press('Escape')
    expect(toolbar.get_by_role('button',name='Flat')).to_have_attribute('aria-pressed','true')
    flat_houses=page.evaluate("window.paint.tags.filter(p=>p.s===1||p.s===12)")
    assert len(flat_houses)==2,flat_houses
    one=next(t for t in flat_houses if t['s']==1)
    twelve=next(t for t in flat_houses if t['s']==12)
    assert one['x']<300 and twelve['x']<300 and abs(one['x']-twelve['x'])<.5
    assert one['y']>600>twelve['y'] and abs(one['y']+twelve['y']-1200)<.5
    assert abs((opening_house['y']-600)/(one['y']-600)-math.cos(math.radians(28)))<.003
    wheel.press('Home')
    expect(toolbar.get_by_role('button',name='Flat')).to_have_attribute('aria-pressed','false')
    assert abs(coords('Mars')['y']-start['y'])<.5
    menu.select_option('placement-mars')
    expect(plaque).to_contain_text('Mars in Leo')
    expect(plaque).to_contain_text('1/')

    # Start the swipe outside the wheel's touch-action region.
    detail=page.locator('[data-chronosphere-detail]')
    detail.scroll_into_view_if_needed()
    detail_box=detail.bounding_box()
    swipe_x=max(4,min(width-4,detail_box['x']+detail_box['width']/2))
    swipe_y=max(95,min(height-20,detail_box['y']+min(100,detail_box['height']/2)))
    initial_scroll=view_state()
    inputs('touchStart',(swipe_x,swipe_y))
    for d in [12,24,40,56,70]:
        inputs('touchMove',(swipe_x,swipe_y-d))
    inputs('touchEnd')
    frames()
    assert view_state()[0]>initial_scroll[0]+4, 'Touch scrolling was intercepted outside the wheel'

    if width == 834:
        # Mercury has no pairs in this second real calculated chart.
        connections.press('Enter')
        page.get_by_role('link',name='Birth',exact=True).tap()
        page.locator('#birth-clear').tap()
        page.locator('#birth-date').fill('2000-01-02')
        page.locator('#birth-time').fill('12:00')
        page.locator('#birth-place').fill('Synthetic city')
        with page.expect_response(lambda r:r.url.endswith('/api/natal') and r.request.method=='POST'
                                  and not r.request.post_data_json.get('review')) as second_response:
            page.get_by_role('option',name='Synthetic city').tap()
        new_chart=second_response.value.json()['chart']
        assert new_chart['birthTimeKnown'] and not any(
            f['kind']=='aspect' and 'Mercury' in f['bodies'] for f in new_chart['facts'])
        expect(page.locator('#natal-title')).to_have_text('Your natal chart')
        menu.select_option('placement-mercury')
        expect(connections).to_have_attribute('aria-expanded','false')
        connections.tap()
        empty=page.get_by_role('region',name='Mercury connections')
        expect(empty).to_contain_text('No calculated aspect pairs for this planet.')
        expect(empty.locator('[data-connection-id]')).to_have_count(0)
        expect(empty.locator('[data-connection-evidence]')).to_be_empty()
        expect(panel).to_be_hidden()

    # Start the untimed fixture in a fresh page so a fling's momentum and
    # the earlier chart's intake state cannot affect it.
    page.goto(ORIGIN)
    page.reload()
    page.get_by_role('link',name='Birth',exact=True).tap()
    page.locator('#birth-entry-mode').tap()
    page.locator('#birth-date').fill('2000-08-16')
    page.locator('#birth-time-unknown').check()
    page.locator('#birth-place').fill('No Match')
    expect(page.locator('#birth-place-status')).to_contain_text('No matching birthplace')
    page.locator('#birth-use-zone').tap()
    page.locator('#birth-zone').fill('UTC')
    with page.expect_response(lambda r:r.url.endswith('/api/natal') and r.request.method=='POST'
                              and not r.request.post_data_json.get('review')) as untimed_response:
        page.locator('#birth-zone').press('Tab')
    untimed=untimed_response.value.json()['chart']
    assert untimed['birthTimeKnown'] is False
    assert not any(f['kind'] in {'house','aspect','angle'} for f in untimed['facts'])
    assert all('degree' not in f and 'longitude' not in f for f in untimed['facts'] if f['kind']=='placement')
    expect(page.locator('#natal-summary')).to_contain_text('Birth time is unknown')
    expect(toolbar).to_be_hidden()
    assert not page.evaluate('window.paint.circles.length')
    assert not page.evaluate('window.paint.tags.length')
    menu.select_option('placement-mars')
    expect(detail).to_contain_text('exact degree and house unavailable')
    connections.tap()
    expect(panel).to_contain_text('Aspect pairs are unavailable without a known birth time.')
    expect(panel.locator('[data-connection-id]')).to_have_count(0)
    # Stable sign groupings can legitimately remain selectable. No measured
    # aspects or time-dependent sectors may turn up in the detail menu.
    assert not menu.locator('optgroup[label="Aspects"], optgroup[label="Houses and angles"]').count()
    assert not errors,errors
    print(f'{width}×{height}: direct pairs, measurements, keyboard, resize, planet switch, export, reset, Flat, scroll, unknown time passed',flush=True)
    page.close()

def main(root, evidence):
    if evidence:
        evidence.mkdir(parents=True, exist_ok=True)
    server=subprocess.Popen(['node','server.js'],cwd=root,env={**os.environ,'PORT':PORT})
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
                    run(browser,w,h,evidence)
                except Exception as e:
                    raise AssertionError(f'Failed at {w}×{h}') from e
            browser.close()
    finally:
        server.terminate()
        server.wait(timeout=10)

if __name__=='__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--app-dir", type=Path, default=ROOT)
    parser.add_argument("--evidence-dir", type=Path)
    args = parser.parse_args()
    main(args.app_dir, args.evidence_dir)
