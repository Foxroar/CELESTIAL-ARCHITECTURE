"""Touch-sized end-to-end tests with synthetic dates/places only."""
from base64 import b64decode
from datetime import datetime, timezone
from html import unescape
from pathlib import Path
from subprocess import Popen
from playwright.sync_api import sync_playwright, expect
from urllib.request import urlopen
import json, time, os, struct, subprocess, re, shutil, math
root=Path(__file__).resolve().parents[1]
origin='http://127.0.0.1:4179/'
server=Popen(['node','server.js'],cwd=root,env={**os.environ,'PORT':'4179'})
A='2000-08-16'
B='2001-01-01'
garden_key='celestial-architecture/garden/v1'
profile_key='celestial-architecture.birth-profiles.v1'
garden=[{'id':'synthetic-garden','type':'journal','text':'Synthetic reflection retained'}]
try:
 for i in range(60):
  try:
   if urlopen(origin,timeout=1).status==200: break
  except Exception:time.sleep(.2)
 else: raise RuntimeError('Server unavailable')
 with urlopen(origin+'connected-narrative.js',timeout=5) as response:
  assert response.status==200 and 'text/javascript' in response.headers['Content-Type']
  assert b'buildConnectedNarrative' in response.read()
 with urlopen(origin+'placement-narrative.js',timeout=5) as response:
  assert response.status==200 and 'text/javascript' in response.headers['Content-Type']
  assert b'buildPlacementNarrative' in response.read()
 with urlopen(origin+'aspect-narrative.js',timeout=5) as response:
  assert response.status==200 and 'text/javascript' in response.headers['Content-Type'] and b'buildAspectNarrative' in response.read()
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_EXECUTABLE'))
  for w,h in [(834,1194),(390,844),(1194,834)]:
   page=browser.new_page(viewport={'width':w,'height':h},has_touch=True,is_mobile=True)
   errors=[];calls=[];held=[];hold_b=False
   page.on('pageerror',lambda e:errors.append(str(e)))
   page.on('request',lambda req:calls.append(req.post_data_json) if req.url.endswith('/api/natal') and req.method=='POST' else None)
   def route_fixture(route):
    req=route.request
    if not req.url.startswith(origin): return route.abort()
    if req.url.endswith('/api/places'):
     data=req.post_data_json
     if data.get('place')=='No Match':
      return route.fulfill(json={'places':[]})
     places={'Synthetic east':180,'Synthetic quarter':90,'Synthetic west':-90,'Synthetic eighth':45}
     label=data.get('place') if data.get('place') in places else 'Synthetic city'
     return route.fulfill(json={'places':[{'label':label,'timeZone':'UTC','coordinates':{'latitude':0,'longitude':places.get(label,0)}}]})
    if req.url.endswith('/api/natal') and req.method=='POST':
     data=req.post_data_json
     if hold_b and data.get('date')==B and not data.get('review'):
      held.append(route)
      return
    route.continue_()
   page.route('**/*',route_fixture)
   page.goto(origin)
   expect(page.locator('.stone-workspace')).to_be_visible(timeout=15000)
   page.evaluate('(value)=>localStorage.setItem("celestial-architecture/garden/v1", JSON.stringify(value))',garden)
   page.reload()
   expect(page.locator('.stone-workspace')).to_be_visible(timeout=15000)
   expect(page.locator('#opening-my-profile')).to_be_hidden()
   expect(page.locator('#opening-saved-profiles')).to_be_visible()
   expect(page.locator('#opening-profile-note')).to_contain_text('Create a chart')
   assert len(calls)==0
   with page.expect_response(lambda res: res.url.endswith('/api/natal') and res.request.method=='POST') as sample_response:
    page.get_by_role('button',name='Open sample chart').tap()
   sample_chart=sample_response.value.json()['chart']
   expect(page.locator('#natal-title')).to_have_text('Sample natal chart',timeout=15000)
   expect(page.locator('#chronosphere canvas')).to_be_visible()
   expect(page.locator('[data-flat]')).to_have_attribute('aria-pressed','false')
   expect(page.locator('[data-view-in],[data-view-out],[data-tilt]')).to_have_count(0)
   def axis_trip(container, chart, keyboard=False, focus_id='mean-lunar-node-axis'):
    is_node=focus_id=='mean-lunar-node-axis'
    horizon=focus_id in ['ascendant','descendant']
    glyphs=['☊','☋'] if is_node else (['ASC','DSC'] if horizon else ['MC','IC'])
    lesson_name='Mean Lunar Nodes' if is_node else 'The two angle axes'
    lesson=container.locator(f'[data-lesson-focus="{focus_id}"]')
    lesson.evaluate("(el)=>{el.scrollIntoView({block:'center'});el.focus({preventScroll:true})}")
    scroll=page.locator('#content').evaluate('(el)=>el.scrollTop')
    previous_url=page.url
    progress=page.evaluate("localStorage.getItem('celestial-architecture-learn-v1')")
    def activate(control):
     if keyboard: control.focus();control.press('Enter')
     else: control.tap()
    activate(lesson)
    learn=page.locator('#learn-lesson')
    expect(learn.get_by_role('heading',name=lesson_name)).to_be_focused()
    expect(learn.get_by_role('heading',name='Fictional contrast' if is_node else 'Fictional example')).to_be_visible()
    if not is_node:
     expect(learn.get_by_role('heading',name=re.compile('Local horizon' if horizon else 'Local meridian'))).to_be_visible()
     expect(learn.get_by_role('heading',name=re.compile('Local meridian' if horizon else 'Local horizon'))).to_have_count(0)
    ends=learn.locator('p').filter(has_text=re.compile('^('+'|'.join(glyphs)+') ')).all_text_contents()
    assert len(ends)==2
    activate(learn.get_by_role('button',name='Find this in my chart'))
    expect(page.locator('#chronosphere-point')).to_have_value(focus_id)
    plaque=page.locator('[data-chronosphere-selection]')
    for end in ends: expect(plaque).to_contain_text(end.split(' · ')[0])
    expect(page.locator('[data-chronosphere-open-detail]')).to_be_focused()
    if is_node:
     axis=next(f for f in chart['facts'] if f['kind']=='node-axis')
     longitudes=[axis[key]['longitude'] for key in ['north','south']]
    else:
     ids=['ascendant','descendant'] if horizon else ['midheaven','imum-coeli']
     longitudes=[next(f['longitude'] for f in chart['facts'] if f['id']==key) for key in ids]
     for end in ends: expect(plaque).to_contain_text(end)
    # Inspect the marks actually painted for this selection. Reproject the
    # recorded coordinates to bearings independently of the wheel code.
    marks=page.locator('#chronosphere canvas').evaluate("""(canvas,glyphs)=>{
      const ctx=canvas.getContext('2d'),write=ctx.fillText,arc=ctx.arc,tags=[],dots=[];
      ctx.fillText=function(s,x,y,...args){if(glyphs.includes(s)&&Math.hypot(x-300,y-300)<50)tags.push([s,x,y]);write.call(this,s,x,y,...args)};
      ctx.arc=function(x,y,r,...args){if(r===3)dots.push([x,y]);arc.call(this,x,y,r,...args)};
      try{document.querySelector('#chronosphere-point').dispatchEvent(new Event('change'))}
      finally{ctx.fillText=write;ctx.arc=arc}
      // Undo the known opening tilt for the same independent bearing check.
      const pitch=Math.cos(28*Math.PI/180);
      return tags.map(([s,x,y])=>{const a=(Math.atan2((y-300)/pitch,x-300)*180/Math.PI+450)%360;
        return [s,a,dots.some(([dx,dy])=>Math.hypot(dx-300,(dy-300)/pitch)>190 &&
          Math.abs((dx-300)*(y-300)-(dy-300)*(x-300))<1e-6 && (dx-300)*(x-300)+(dy-300)*(y-300)>0)]})
    }""",glyphs)
    assert [m[0] for m in marks]==glyphs
    first_cusp=next(f['longitude'] for f in chart['facts'] if f['id']=='house-1')
    for longitude,m in zip(longitudes,marks):
     expected=(first_cusp-90-longitude)%360
     assert m[2] and abs((m[1]-expected+180)%360-180)<1e-7
    activate(page.locator('#return-to-chart-reading'))
    expect(lesson).to_be_focused()
    assert page.url==previous_url
    assert abs(page.locator('#content').evaluate('(el)=>el.scrollTop')-scroll)<=2
    assert page.evaluate("localStorage.getItem('celestial-architecture-learn-v1')")==progress
   page.get_by_role('link',name='Reading',exact=True).tap()
   axis_trip(page.locator('#personal-natal-portrait'), sample_chart, keyboard=w==834)
   page.get_by_role('link',name='Chart',exact=True).tap()
   # Reading selector immediately follows the wheel; export/help remain available below the chapter.
   assert page.evaluate("""()=> {
     const wheel=document.querySelector('#chronosphere canvas'),label=document.querySelector('label[for=chronosphere-point]'),panel=document.querySelector('#chronosphere-secondary');
     return wheel.closest('figure').nextElementSibling===label.parentElement &&
       label.parentElement.firstElementChild===label &&
       !panel.open && panel.contains(document.querySelector('#chart-reading-action')) &&
       label.getBoundingClientRect().top-wheel.getBoundingClientRect().bottom<70;
   }""")
   expect(page.locator('#chart-save-birth-profile')).to_be_hidden()
   if w==390:
    wheel=page.locator('#chronosphere canvas').bounding_box()
    content=page.locator('#content').bounding_box()
    assert wheel['y']+wheel['height']<=content['y']+content['height']+2,(wheel,content)
    assert wheel['height']>=200,wheel
    assert wheel['y']<page.locator('#chart-pattern').bounding_box()['y']
   if w==834:
    page.locator('#chronosphere-secondary summary').tap()
    with page.expect_download() as download:
     page.get_by_role('button',name='Download Celestial Imprint (PNG)').tap()
    data=Path(download.value.path()).read_bytes()
    assert data[:8]==b'\x89PNG\r\n\x1a\n' and struct.unpack('>II',data[16:24])==(1200,1200)
    page.get_by_role('link',name='Read / print report').tap()
    expect(page.get_by_role('heading',name='Personal Natal Portrait')).to_be_visible()
    with page.expect_download() as report:
     page.get_by_role('button',name='Download report (HTML)').tap()
    doc=Path(report.value.path()).read_text()
    assert '<!doctype html>' in doc and 'Personal Natal Portrait' in doc and 'Chart Signatures' in doc and 'North Node' in doc
    assert doc.count('class="placement-narrative"')==30 and 'Christian Astrology (1647)' in doc
    assert doc.count('class="axis-narrative"')==20
    assert 'class="aspect-narrative"' in doc
    assert '<script' not in doc and 'Download report (HTML)' not in doc
    # Use the actual print-button handler; replace the OS print dialog only in this test.
    page.evaluate("window.print=()=>{}")
    page.get_by_role('button',name='Print / Save PDF').tap()
    assert page.evaluate("document.body.dataset.printNatalPortrait")=='true'
    pdf=page.pdf(format='A4',print_background=True)
    assert pdf.startswith(b'%PDF') and len(re.findall(rb'/Type\s*/Page\b',pdf))>=2
    if shutil.which('pdftotext'):
     text=subprocess.run(['pdftotext','-','-'],input=pdf,capture_output=True,check=True).stdout.decode()
     assert 'Personal Natal Portrait' in text and 'North Node' in text, 'Last chapter clipped in PDF'
    page.evaluate("window.dispatchEvent(new Event('afterprint'))")
    page.get_by_role('link',name='Chart',exact=True).tap()
   page.get_by_role('button',name='Saved profiles',exact=True).tap()
   expect(page.locator('#birth-profile-list')).to_contain_text('No saved profiles')
   page.locator('#birth-profile-library summary').tap()
   circle=page.locator('#birth-profile-library summary').bounding_box()
   birth=page.locator('#birth-details').bounding_box()
   assert abs(circle['width']-circle['height'])<1 and 44<=circle['width']<=64,circle
   assert abs(circle['x']+circle['width']/2-birth['x']-birth['width']/2)<3,(circle,birth)
   assert page.locator('#birth-profile-library summary').evaluate("(e)=>getComputedStyle(e).borderRadius")=='50%'
   page.locator('#birth-profile-library summary').tap()
   page.locator('#birth-entry-mode').tap()
   page.locator('#birth-date').fill(A)
   page.locator('#birth-time').fill('12:00')
   page.locator('#birth-place').fill('32962')
   with page.expect_response(lambda res: res.url.endswith('/api/natal') and res.request.method=='POST' and res.request.post_data_json.get('date')==A and not res.request.post_data_json.get('review')) as natal_response:
    page.get_by_role('option',name='Synthetic city').tap(timeout=10000)
   payload=natal_response.value.json()
   expect(page.locator('#natal-title')).to_have_text('Your natal chart',timeout=15000)
   expect(page.locator('#chart-pattern')).to_contain_text('Grand Cross',ignore_case=True)
   assert sum(x.get('date')==A and not x.get('review') for x in calls)==1
   signatures=page.locator('#chart-pattern .signature-card')
   expect(signatures.first).to_contain_text('Potential strength')
   expect(signatures.first).to_contain_text('When overextended')
   expect(signatures.first).to_contain_text('How it may express itself')
   assert '?' not in ' '.join(signatures.first.locator('.signature-reading').all_inner_texts())
   canvas=page.locator('#chronosphere canvas')
   marker=page.evaluate("""async payload=>{
     const {planChronosphere,getPlanetMarkers}=await import('/chronosphere.js');
     const {model,phases}=planChronosphere(payload.chart,payload.result);
     return getPlanetMarkers(model.points,{...phases[0].view,tilt:28,exploring:true}).find(m=>m.item.body==='Mars');
   }""",payload)
   mars=marker['item']
   canvas.scroll_into_view_if_needed()
   box=canvas.bounding_box()
   position={'x':marker['badge']['x']*box['width']/600,'y':marker['badge']['y']*box['height']/600}
   detail=page.locator('[data-chronosphere-detail]')
   heading=page.locator('[data-chronosphere-phase]')
   # The first tap isolates Mars; repeated taps visit every measured Mars
   # relationship in order and wrap back to the isolated placement, with no scrolling.
   related=sorted([f for f in payload['chart']['facts'] if f['kind']=='aspect' and 'Mars' in f['bodies']],key=lambda f:(f['orb'],f['id']))
   patterns=[f for f in payload['chart']['facts'] if f['kind']=='pattern' and 'Mars' in f['bodies']]
   cycle=[mars]+related+patterns
   assert len(cycle)>2
   for index,fact in enumerate(cycle+[mars]):
    canvas.scroll_into_view_if_needed()
    before=page.evaluate("()=>[document.querySelector('#content').scrollTop,window.scrollY,document.querySelector('#chronosphere canvas').getBoundingClientRect().top]")
    canvas.tap(position=position)
    expect(page.locator('#chronosphere-point')).to_have_value(fact['id'])
    expect(page.locator('[data-chronosphere-selection]')).to_contain_text(fact['label'])
    expect(heading).to_contain_text(fact['label'])
    expect(page.locator('[data-chronosphere-selection]')).to_contain_text(str(index%len(cycle)+1)+'/'+str(len(cycle)))
    if fact['id']==mars['id']:
     expect(heading).to_contain_text('House '+str(mars['house']))
     expect(detail).to_contain_text('Mars in '+mars['sign'])
     expect(detail.locator('h5')).to_have_count(3)
     expect(detail.locator('h5').nth(0)).to_have_text('Mars in '+mars['sign'])
     expect(detail.locator('h5').nth(1)).to_contain_text('House')
     expect(detail.locator('h5').nth(2)).to_have_text('Integrated interpretation')
     assert 'traditionally ruled by' not in detail.inner_text()
     assert 'Closest major aspect' not in detail.inner_text() and 'Major aspects:' not in detail.text_content()
     isolated=canvas.evaluate('(c)=>c.toDataURL()')
    elif fact['kind']=='aspect':
     assert canvas.evaluate('(c)=>c.toDataURL()')!=isolated
     expect(detail).to_contain_text(f"{fact['orb']:.2f}°")
     expect(detail.locator(".aspect-narrative")).to_have_count(4)
     assert detail.locator("h5").count()==0
     assert not detail.locator("details").evaluate("(el)=>el.open")
    after=page.evaluate("()=>[document.querySelector('#content').scrollTop,window.scrollY,document.querySelector('#chronosphere canvas').getBoundingClientRect().top]")
    assert all(abs(a-b)<=2 for a,b in zip(before,after)),(before,after,w,h)
   # Explicit evidence navigation is separate from a wheel tap; clicking the detail may scroll.
   detail.get_by_text('From your chart',exact=True).click()
   assert 'traditionally ruled by' in detail.inner_text()
   assert 'original symbolic interpretation' in detail.inner_text()
   detail.get_by_text('From your chart',exact=True).click()
   canvas.scroll_into_view_if_needed()
   # Switching to another planet resets its sequence; returning to Mars starts at placement.
   moonmarker=page.evaluate("""async payload=>{
     const {planChronosphere,getPlanetMarkers}=await import('/chronosphere.js');
     const {model,phases}=planChronosphere(payload.chart,payload.result);
     return getPlanetMarkers(model.points,{...phases[0].view,tilt:28,exploring:true}).find(m=>m.item.body==='Moon');
   }""",payload)
   canvas.tap(position={'x':moonmarker['badge']['x']*box['width']/600,'y':moonmarker['badge']['y']*box['height']/600})
   expect(page.locator('#chronosphere-point')).to_have_value('placement-moon')
   canvas.tap(position=position)
   expect(page.locator('#chronosphere-point')).to_have_value(mars['id'])
   expect(page.locator('[data-chronosphere-open-detail]')).to_be_visible()
   page.locator('[data-chronosphere-open-detail]').tap()
   page.wait_for_function("""() => {
      const h=document.querySelector('[data-chronosphere-phase]').getBoundingClientRect();
      const p=document.querySelector('[data-chronosphere-detail] p:nth-child(2)').getBoundingClientRect();
      const c=document.querySelector('#content').getBoundingClientRect();
      return h.top>=Math.max(0,c.top) && h.bottom<=Math.min(innerHeight,c.bottom) && p.top<Math.min(innerHeight,c.bottom);
    }""")
   expect(page.locator('[data-planet-next]')).to_contain_text('Explore Mars')
   page.locator('[data-planet-next]').tap()
   assert page.locator('#chronosphere-point').input_value()!=mars['id']
   expect(page.locator('[data-planet-return]')).to_contain_text('Return to Mars placement')
   page.locator('[data-planet-return]').tap()
   expect(page.locator('#chronosphere-point')).to_have_value(mars['id'])
   page.locator('[data-chronosphere-back-wheel]').tap()
   page.wait_for_function("""() => {
    const r=document.querySelector('[data-chronosphere-open-detail]').getBoundingClientRect(),c=document.querySelector('#content').getBoundingClientRect();
    return r.top>=Math.max(c.top,0)-2 && r.bottom<=Math.min(c.bottom,innerHeight)+2;
   }""")
   expect(page.locator('[data-chronosphere-selection]')).to_contain_text(mars['label'])
   page.locator('#chronosphere-point').select_option('placement-moon')
   expect(heading).to_contain_text('Moon')
   expect(detail).to_contain_text('Moon in')

   def save_current(name, cancel=False, preferred=False):
    page.locator('#chart-save-birth-profile').tap()
    expect(page.locator('#birth-profile-dialog')).to_be_visible()
    if cancel:
     expect(page.locator('#birth-profile-name')).to_have_value('My chart')
     page.locator('#birth-profile-cancel').tap()
     expect(page.locator('#birth-profile-dialog')).to_be_hidden()
     assert page.evaluate('(k)=>localStorage.getItem(k)',profile_key) is None
     page.locator('#chart-save-birth-profile').tap()
    page.locator('#birth-profile-name').fill(name)
    page.locator('#birth-profile-add').tap()
    expect(page.locator('#birth-profile-dialog-status')).to_contain_text('permission')
    page.locator('#birth-profile-consent').check()
    if preferred: page.locator('#birth-profile-preferred').check()
    page.locator('#birth-profile-add').tap()
    expect(page.locator('#birth-profile-dialog')).to_be_hidden()
    expect(page.locator('#chart-profile-status')).to_contain_text('Profile saved')
    expect(page.locator('#natal-title')).to_be_visible()
   save_current('Synthetic A',cancel=True,preferred=True)
   page.goto(origin)
   page.reload()
   expect(page.locator('#opening-my-profile')).to_have_text('My profile · Synthetic A')
   expect(page.locator('#opening-saved-profiles')).to_have_text('Saved profiles (1)')
   before_open=len(calls)
   page.locator('#opening-my-profile').tap()
   expect(page.locator('#natal-title')).to_have_text('Your natal chart',timeout=15000)
   assert len([x for x in calls[before_open:] if not x.get('review')])==1
   # Loaded chart opens the form in its completed quick-entry state.
   page.get_by_role('link',name='Birth',exact=True).tap()
   page.locator('#birth-clear').tap()
   # A new manual-zone chart with unknown time.
   page.locator('#birth-date').fill(B)
   page.locator('#birth-time-unknown').check()
   page.locator('#birth-place').fill('No Match')
   expect(page.locator('#birth-place-status')).to_contain_text('No matching birthplace',timeout=10000)
   page.locator('#birth-use-zone').tap()
   page.locator('#birth-zone').fill('UTC')
   page.locator('#birth-zone').press('Tab')
   expect(page.locator('#natal-title')).to_have_text('Your natal chart',timeout=15000)
   expect(page.locator('#natal-summary')).to_contain_text('Birth time is unknown')
   stable=page.locator('#chronosphere-point optgroup[label="Planets"] option').first.get_attribute('value')
   page.locator('#chronosphere-point').select_option(stable)
   expect(page.locator('[data-chronosphere-detail]')).to_contain_text('exact degree and house unavailable')
   expect(page.locator('[data-planet-next]')).to_be_hidden()
   unknown_opener=page.get_by_role('button',name='The Living Sky · sample')
   unknown_opener.tap()
   expect(page.locator('#sky-lens-positions')).to_contain_text('1996-05-18')
   page.get_by_role('button',name='Close Sky Lens').tap()
   expect(unknown_opener).to_be_focused()
   expect(page.locator('#chronosphere-point')).to_have_value(stable)
   expect(page.locator('[data-chronosphere-detail]')).to_contain_text('exact degree and house unavailable')
   unknown_snapshot=page.get_by_role('button',name='Compare my chart with the sky now')
   snapshot_requests=[]
   page.on('request', lambda req:snapshot_requests.append(req.post_data_json) if req.url.endswith('/api/living-sky') else None)
   save_reflection=page.locator('#sky-lens-save-reflection')
   quiet=page.locator('#sky-lens-quiet')
   unknown_snapshot.tap()
   expect(quiet).to_be_hidden()
   expect(save_reflection).to_be_hidden()
   expect(page.locator('#sky-lens-status')).to_contain_text('requires a confirmed exact birth time')
   expect(page.locator('#sky-lens-teaching')).to_be_hidden()
   expect(page.locator('#sky-lens-layout')).to_be_hidden()
   page.get_by_role('button',name='Close Sky Lens').tap()
   assert not snapshot_requests
   save_current('Synthetic B')
   page.get_by_role('link',name='Reading',exact=True).tap()
   expect(page.locator('#personal-natal-portrait')).to_contain_text('Your birth time is uncertain')
   assert page.locator('.connected-narrative, .portrait-houses').count()==0
   if w==834:
    with page.expect_download() as unknown_report:
     page.get_by_role('button',name='Download report (HTML)').tap()
    unknown_doc=Path(unknown_report.value.path()).read_text()
    assert all(text not in unknown_doc for text in ['One connected thread in your chart','One reversible experiment','The Living Sky · sample'])
    page.evaluate("window.print=()=>{}")
    page.get_by_role('button',name='Print / Save PDF').tap()
    unknown_pdf=page.pdf(format='A4',print_background=True)
    if shutil.which('pdftotext'):
     unknown_text=subprocess.run(['pdftotext','-','-'],input=unknown_pdf,capture_output=True,check=True).stdout.decode()
     assert 'One connected thread in your chart' not in unknown_text and 'One reversible experiment' not in unknown_text
    page.evaluate("window.dispatchEvent(new Event('afterprint'))")

   expect(page.locator('#personal-natal-portrait')).to_contain_text(B)
   assert page.locator('#personal-natal-portrait .portrait-position').all_text_contents()
   for placement in page.locator('#personal-natal-portrait .portrait-position').all_text_contents():
    assert '°' not in placement and 'House' not in placement,placement
   page.get_by_role('link',name='Compass',exact=True).tap()
   axis_ids=['ascendant','descendant','midheaven','imum-coeli','mean-lunar-node-axis']
   for axis_id in axis_ids:
    assert page.locator('#compass-focus option[value="'+axis_id+'"]').count()==0
    assert page.locator('#chronosphere-point option[value="'+axis_id+'"]').count()==0
   if w==834: assert all(name not in unknown_doc for name in ['North Node / South Node','Descendant','Imum Coeli'])
   page.get_by_role('link',name='Learn',exact=True).tap()
   page.locator('[data-track="advanced"]').tap()
   page.get_by_role('button',name='Mean Lunar Nodes',exact=True).tap()
   expect(page.locator('#learn-lesson')).to_contain_text('known birth time')
   assert page.locator('#learn [data-find-node], #learn .node-lesson-link').count()==0
   assert not re.search('[☊☋] (North|South) Node in ',page.locator('#learn-lesson').inner_text())
   page.get_by_role('button',name='The two angle axes',exact=True).tap()
   expect(page.locator('#learn-lesson')).to_contain_text('verified birth time')
   assert page.locator('#learn [data-find-focus]').count()==0
   assert page.locator('#learn-lesson').get_by_role('heading',name='Fictional example').count()==2
   # Reload and edit prefilled inputs with no chart request.
   page.goto(origin)
   page.reload()
   expect(page.locator('#opening-my-profile')).to_have_text('My profile · Synthetic A')
   expect(page.locator('#opening-saved-profiles')).to_have_text('Saved profiles (2)')
   page.locator('#opening-saved-profiles').tap()
   before=len(calls)
   page.get_by_role('button',name='Edit saved profile: Synthetic A').tap()
   expect(page.locator('#birth-date')).to_have_value(A)
   expect(page.locator('#birth-time')).to_have_value('12:00')
   assert len(calls)==before
   page.get_by_role('button',name='Load and open chart: Synthetic A').tap()
   expect(page.locator('#natal-title')).to_have_text('Your natal chart',timeout=15000)
   expect(page.locator('#chart-pattern')).to_contain_text('Grand Cross',ignore_case=True)
   page.get_by_role('link',name='Reading',exact=True).tap()
   expect(page.locator('#personal-natal-portrait')).to_contain_text(A)
   expect(page.locator('#personal-natal-portrait')).to_contain_text('Grand Cross',ignore_case=True)
   expect(page.locator('.connected-narrative')).to_contain_text('Mars trine Pluto')
   expect(page.locator('.connected-narrative')).not_to_contain_text('One reversible experiment')
   expect(page.locator('.portrait-optional-reflection')).to_contain_text('One reversible experiment')
   assert page.locator('.portrait-optional-reflection').get_attribute('open') is None
   assert page.locator('.portrait-chapter .portrait-reflection').count()==0
   aspect_trace=page.get_by_role('link',name='Trace the measured aspect in the Chronosphere')
   def reading_position(link):
    link.evaluate("(el)=>{el.scrollIntoView({block:'start'});document.querySelector('#content').scrollTop-=80;el.focus({preventScroll:true})}")
    return page.url,page.locator('#content').evaluate('el=>el.scrollTop')
   def check_position(position,link):
    expect(link).to_be_focused()
    assert page.url==position[0]
    actual=page.locator('#content').evaluate('el=>el.scrollTop')
    assert abs(actual-position[1])<=2,(position[1],actual)
   position=reading_position(aspect_trace)
   aspect_trace.tap()
   expect(page.locator('#chronosphere-point')).to_have_value('aspect-mars-pluto')
   expect(page.locator('#return-to-chart-reading')).to_be_visible()
   expect(page.locator('[data-chronosphere-detail]')).to_contain_text('0.20°')
   page.get_by_role('button',name='Return to this reading').tap()
   check_position(position,aspect_trace)
   expect(page.locator('.connected-narrative')).to_be_visible()
   houses=page.locator('.portrait-houses')
   assert houses.get_attribute('open') is None and houses.locator('section').count()==12
   toggle=houses.locator(':scope > summary')
   assert toggle.bounding_box()['height']>=44
   toggle.tap()
   house=houses.locator('section').nth(1)
   house_copy=house.locator('.house-narrative').all_text_contents()
   last_house_copy=houses.locator('section').last.locator('.house-narrative').last.text_content()
   house.locator('summary').tap()
   house_evidence=house.locator('details p').text_content()
   house_trace=house.get_by_role('link',name=re.compile('^Trace House 2 '))
   house_trace.tap()
   expect(page.locator('#chronosphere-point')).to_have_value('house-2')
   expect(page.locator('[data-chronosphere-detail] .house-narrative')).to_have_text(house_copy)
   page.get_by_role('button',name='Return to this reading').tap()
   expect(house_trace).to_be_focused()
   house_compass=house.get_by_role('link',name=re.compile('^Explore House 2 '))
   house_compass.tap()
   expect(page.locator('#compass-focus')).to_have_value('house-2')
   for state,paragraph in zip(['strength','shadow','integration'],[' '.join(house_copy[:2]),*house_copy[2:]]):
    page.locator(f'[data-compass-select="{state}"]').tap()
    expect(page.locator('#compass-'+state+' .compass-reading-paragraph')).to_have_text(paragraph)
   page.locator('#compass-return-reading').tap()
   expect(house_compass).to_be_focused()
   house.locator('summary').tap()
   toggle.tap()
   if w==834:
    story=page.locator('.connected-narrative p').all_text_contents()
    lived=next(x for x in story if x.startswith('Consider '))
    exercise=next(x for x in page.locator('.portrait-optional-reflection p').all_text_contents() if x.startswith('Try to '))
    with page.expect_download() as known_report:
     page.get_by_role('button',name='Download report (HTML)').tap()
    known_doc=Path(known_report.value.path()).read_text()
    assert all(line in unescape(known_doc) for line in [*house_copy,last_house_copy,house_evidence])
    context=next(x for x in story if 'give this relationship its particular style' in x)
    assert context in unescape(known_doc)
    assert lived in known_doc and exercise in known_doc
    assert 'Mars trine Pluto' in known_doc and '0.20° orb' in known_doc and 'North Node' in known_doc
    page.evaluate("window.print=()=>{}")
    page.get_by_role('button',name='Print / Save PDF').tap()
    known_pdf=page.pdf(format='A4',print_background=True)
    if shutil.which('pdftotext'):
     known_text=' '.join(subprocess.run(['pdftotext','-','-'],input=known_pdf,capture_output=True,check=True).stdout.decode().split())
     assert lived in known_text and exercise in known_text and 'North Node' in known_text, 'Connected prose or last chapter clipped'
     assert all(line in known_text for line in [*house_copy,last_house_copy,house_evidence])
     assert 'Descendant in Taurus' in known_text and 'Imum Coeli in Aquarius' in known_text
     assert 'Mars trine Pluto' in known_text and '0.20° orb' in known_text
    page.evaluate("window.dispatchEvent(new Event('afterprint'))")

   page.get_by_role('link',name='Garden',exact=True).tap()
   reflection_tools=page.locator('#chart-reflection-tools')
   reflection_tools.locator(':scope > summary').tap()
   talent_study=reflection_tools.locator('.talent-study')
   talent_study.locator(':scope > summary').tap()
   first_talent=next(t for t in payload['result']['reading']['themes'] if t['focusLabel']=='Hidden talent')
   expect(talent_study).to_contain_text(first_talent['revelation'])
   expect(talent_study).to_contain_text(first_talent['shadow'])
   talent_study.get_by_text('From your chart',exact=True).tap()
   expected_facts=[f for f in payload['chart']['facts'] if f['id'] in first_talent['evidenceReferences']]
   expect(talent_study.locator('ul a')).to_have_count(len(expected_facts))
   talent_study.locator(':scope > summary').tap()
   reflection_tools.locator(':scope > summary').tap()
   page.get_by_role('link',name='Reading',exact=True).tap()

   compass_trace=page.locator('.connected-narrative').get_by_role('link',name='Explore this aspect in the Compass')
   compass_trace.tap()
   expect(page.locator('#compass-focus')).to_have_value('aspect-mars-pluto')
   expect(page.locator('#compass-return-reading')).to_be_visible()
   page.locator('#compass-return-reading').tap()
   expect(compass_trace).to_be_focused()
   page.get_by_role('link',name='Compass',exact=True).tap()
   assert page.locator('#compass-focus option[value="ascendant"]').count()==1
   for state in ['strength','shadow','integration']:
    page.locator(f'[data-compass-select="{state}"]').tap()
    expect(page.locator(f'section#compass-{state}')).to_be_visible()
    assert page.locator(f'#compass-{state}').count()==1
   page.locator('#compass-focus').select_option('placement-mars')
   placement=page.evaluate("""async data=>{
    const {buildPlacementNarrative}=await import('/placement-narrative.js');
    return buildPlacementNarrative(data.chart.facts.find(f=>f.id==='placement-mars'),{verifiedHouse:true});
   }""",payload)
   for state in ['strength','shadow','integration']:
    page.locator(f'[data-compass-select="{state}"]').tap()
   compass=page.locator('#theme')
   assert compass.locator('.compass-chart-detail, .compass-optional-practice, .compass-foundations').count()==0
   assert compass.locator('#compass-strength .compass-reading-paragraph').text_content()==' '.join(placement[:2])
   assert ' '.join(compass.locator('#compass-'+state+' .compass-reading-paragraph').text_content()
                   for state in ['shadow','integration'])==placement[2]
   compass.get_by_text('From your chart',exact=True).tap()
   compass.get_by_role('link',name=re.compile('^Mars in ')).tap()
   expect(page.locator('#chronosphere-point')).to_have_value('placement-mars')
   page.get_by_role('link',name='Compass',exact=True).tap()
   pattern=next(t for t in payload['result']['reading']['themes'] if t['focusLabel']=='Chart pattern')
   if w==834:
    exported=unescape(known_doc)
    assert all(paragraph in exported for paragraph in placement)
    assert all(pattern[key] in exported for key in ('revelation','gift','shadow','alchemy'))
   page.locator('#compass-focus').select_option(pattern['focusId'])
   for state,source in [('strength',pattern['revelation']+' '+pattern['gift']),('shadow',pattern['shadow']),('integration',pattern['alchemy'])]:
    page.locator(f'[data-compass-select="{state}"]').tap()
    expect(compass.locator('#compass-'+state+' .compass-reading-paragraph')).to_have_text(source)
   compass.get_by_role('link',name='Reflect in The Garden').tap()
   expect(page.locator('#garden-compass-practice')).to_contain_text(pattern['reflection'])
   expect(page.locator('#garden-compass-practice #compass-practice-choice')).to_be_visible()
   expect(page.locator('#practice-text')).to_have_value('')
   # The supported angles and paired mean nodes use one reading in the wheel,
   # Compass and report. Selecting an axis does not scroll the instrument.
   for axis_id in axis_ids:
    theme=next(t for t in payload['result']['reading']['themes'] if t['focusId']==axis_id)
    paragraphs=[theme[key] for key in ['revelation','gift','shadow','alchemy']]
    page.get_by_role('link',name='Chart',exact=True).tap()
    chart_menu=page.locator('#chronosphere-point')
    chart_menu.scroll_into_view_if_needed()
    scroll_before=page.locator('#content').evaluate('(el)=>el.scrollTop')
    chart_menu.select_option(axis_id)
    assert page.locator('#content').evaluate('(el)=>el.scrollTop')==scroll_before
    expect(page.locator('[data-chronosphere-detail] .axis-narrative')).to_have_text(paragraphs)
    page.locator('[data-chronosphere-open-detail]').tap()
    if axis_id in ['descendant','imum-coeli']:
     evidence=page.locator('[data-chronosphere-detail] details')
     evidence.locator('summary').tap()
     expect(evidence).to_contain_text(theme['axisEvidence'])
     expect(evidence).to_contain_text('180°')
     evidence.locator('summary').tap()
    page.locator('[data-chronosphere-back-wheel]').tap()
    expect(page.locator('[data-chronosphere-open-detail]')).to_be_focused()
    page.get_by_role('link',name='Compass',exact=True).tap()
    page.locator('#compass-focus').select_option(axis_id)
    for state,copy in zip(['strength','shadow','integration'],[' '.join(paragraphs[:2]),*paragraphs[2:]]):
     page.locator(f'[data-compass-select="{state}"]').tap()
     expect(compass.locator('#compass-'+state+' .compass-reading-paragraph')).to_have_text(copy)
    if w==834: assert all(copy in unescape(known_doc) for copy in paragraphs)
    if axis_id=='mean-lunar-node-axis':
     axis_trip(compass, payload['chart'], keyboard=w==1194)
     expect(page.locator('#compass-focus')).to_have_value(axis_id)
     expect(page.locator('[data-compass-select="integration"]')).to_have_attribute('aria-pressed','true')
     expect(compass.locator('#compass-integration .compass-reading-paragraph')).to_have_text(theme['alchemy'])
    if axis_id!='mean-lunar-node-axis':
     page.locator('[data-compass-select="shadow"]').tap()
     axis_trip(compass,payload['chart'],keyboard=w==834,focus_id=axis_id)
     expect(page.locator('#compass-focus')).to_have_value(axis_id)
     expect(page.locator('[data-compass-select="shadow"]')).to_have_attribute('aria-pressed','true')
     expect(compass.locator('#compass-shadow .compass-reading-paragraph')).to_have_text(theme['shadow'])
     page.get_by_role('link',name='Reading',exact=True).tap()
     axis_trip(page.locator('#personal-natal-portrait'),payload['chart'],keyboard=w==1194,focus_id=axis_id)
     page.get_by_role('link',name='Compass',exact=True).tap()
    if axis_id in ['descendant','imum-coeli']:
     compass.get_by_role('link',name='Reflect in The Garden').tap()
     expect(page.locator('#garden-compass-practice')).to_contain_text(theme['reflection'])
     expect(page.locator('#practice-text')).to_have_value('')
     page.get_by_role('link',name='Reading',exact=True).tap()
     chapter=page.locator('.portrait-chapter').filter(has_text=paragraphs[0])
     expect(chapter.locator('.axis-narrative')).to_have_text(paragraphs)
     if w==834:
      assert theme['axisEvidence'] in unescape(known_doc)
      assert theme['reflection'] not in known_doc and garden[0]['text'] not in known_doc
   assert page.locator('#chronosphere-point option[value="descendant"], #chronosphere-point option[value="imum-coeli"]').count()==2
   page.get_by_role('link',name='Compass',exact=True).tap()
   page.locator('#compass-focus').select_option('house-8')
   compass.get_by_role('link',name='Reflect in The Garden').tap()
   eighth=next(t for t in payload['result']['reading']['themes'] if t['focusId']=='house-8')
   expect(page.locator('#garden-compass-practice')).to_contain_text(eighth['reflection'])
   assert page.evaluate('(k)=>JSON.parse(localStorage.getItem(k))',garden_key)==garden
   if w==834: assert eighth['reflection'] not in unescape(known_doc)
   # Pending B may not leave A displayed or replace the newer A response.
   page.get_by_role('link',name='Chart',exact=True).tap()
   # Earlier trace intentionally left a different aspect selected. Compare the
   # same leading chart pattern on both profile loads, not two focus states.
   leading_id=page.locator('#chronosphere-point optgroup[label="Chart patterns"] option').first.get_attribute('value')
   page.locator('#chronosphere-point').select_option(leading_id)
   expect(page.locator('#chronosphere-point')).to_have_value(leading_id)
   # Leave an active lesson trip on the wheel, then change profiles below.
   page.get_by_role('link',name='Reading',exact=True).tap()
   stale_id={834:'mean-lunar-node-axis',390:'descendant',1194:'imum-coeli'}[w]
   page.locator(f'#personal-natal-portrait [data-lesson-focus="{stale_id}"]').tap()
   page.locator(f'#learn [data-find-focus="{stale_id}"]').tap()
   expect(page.locator('#return-to-chart-reading')).to_be_visible()
   page.locator('#chronosphere-point').select_option(leading_id)
   original_wheel=page.locator('#chronosphere canvas').evaluate('(c)=>c.toDataURL()')
   page.get_by_role('button',name='Saved profiles',exact=True).tap()
   hold_b=True
   before_b=sum(x.get('date')==B and not x.get('review') for x in calls)
   page.get_by_role('button',name='Load and open chart: Synthetic B').tap()
   for _ in range(100):
    if held: break
    page.wait_for_timeout(50)
   assert held,'B calculation did not reach delay fixture'
   expect(page.locator('#chronosphere')).to_be_hidden()
   expect(page.locator('#return-to-chart-reading')).to_be_hidden()
   expect(page.locator('#personal-natal-portrait')).to_be_hidden()
   expect(page.locator('#chart-pattern')).to_be_hidden()
   assert page.locator('#personal-natal-portrait').inner_text()==''
   assert page.locator('#learn [data-find-focus]').count()==0
   expect(page.locator('#learn-lesson').get_by_role('heading',name='Your calculated axis')).to_have_count(0)
   assert not re.search('[☊☋] (North|South) Node in ',page.locator('#learn-lesson').text_content())
   assert sum(x.get('date')==B and not x.get('review') for x in calls)==before_b+1
   before_a=sum(x.get('date')==A and not x.get('review') for x in calls)
   page.get_by_role('button',name='Load and open chart: Synthetic A').tap()
   expect(page.locator('#natal-title')).to_have_text('Your natal chart',timeout=15000)
   assert sum(x.get('date')==A and not x.get('review') for x in calls)==before_a+1
   for delayed in held:
    try: delayed.continue_()
    except Exception: pass # aborted client request
   hold_b=False
   expect(page.locator('#chart-pattern')).to_contain_text('Grand Cross',ignore_case=True)
   expect(page.locator('#chronosphere-point')).to_have_value(leading_id)
   page.wait_for_function('(expected)=>document.querySelector("#chronosphere canvas").toDataURL()===expected',arg=original_wheel,timeout=10000)
   page.get_by_role('link',name='Reading',exact=True).tap()
   expect(page.locator('#personal-natal-portrait')).to_contain_text(A)
   expect(page.locator('#personal-natal-portrait')).not_to_contain_text(B)
   compass_trace=page.locator('.connected-narrative').get_by_role('link',name='Explore this aspect in the Compass')
   compass_trace.tap()
   expect(page.locator('#compass-focus')).to_have_value('aspect-mars-pluto')
   expect(page.locator('#compass-return-reading')).to_be_visible()
   page.locator('#compass-return-reading').tap()
   expect(compass_trace).to_be_focused()
   page.get_by_role('link',name='Compass',exact=True).tap()
   assert page.locator('#compass-focus option[value="ascendant"]').count()==1
   page.get_by_role('link',name='Chart',exact=True).tap()
   # Use real API calculations for two fictional comparisons via the sample entry.
   page.get_by_role('link',name='The Convergence',exact=True).tap()
   expect(page.locator('#convergence-add-second')).to_be_disabled()
   pair = page.locator('#convergence-result')
   for date, aspect, sign in [('1996-05-18','square','Taurus'),('1997-10-18','trine','Libra')]:
    primary={'date':'2000-01-01','time':'12:00','timeZone':'UTC'}
    def calculated_pair(route):
     assert route.request.post_data_json=={'example':True}
     response=route.fetch(post_data={'first':primary,'second':{**primary,'date':date},'consent':True})
     assert response.ok
     route.fulfill(response=response,json={**response.json(),'example':True})
    page.route('**/api/synastry',calculated_pair)
    with page.expect_response(lambda response: response.url.endswith('/api/synastry')) as received:
     page.locator('#convergence-sample').tap()
    comparison=received.value.json()
    menu=pair.locator('#convergence-contact')
    expect(menu).to_be_visible()
    contact=next(f for f in comparison['aspects'] if f['bodies']==['Mars','Mercury'] and f['type']==aspect)
    wheel=pair.locator('canvas')
    wheel.evaluate("""canvas => {
      const ctx=canvas.getContext('2d'), arc=ctx.arc.bind(ctx);
      window.pairEnds=[];
      ctx.arc=(x,y,r,...args)=>{
        if(r===9) window.pairEnds.push([x,y]);
        arc(x,y,r,...args);
      };
    }""")
    menu.select_option(contact['id'])
    if w==834:
     menu.press('ArrowUp')
     assert menu.input_value()!=contact['id']
     menu.press('ArrowDown')
     expect(menu).to_have_value(contact['id'])
    expect(wheel).to_have_attribute('aria-label',f"{contact['label']} · {contact['orb']:.2f}° orb")
    expect(pair).to_contain_text(f'Mercury in {sign}')
    pair.get_by_text('Strengths, tensions, and a practice',exact=True).tap()
    pair.get_by_text('Sources',exact=True).tap()
    expect(pair.get_by_text(f'B · Mercury in {sign}.',exact=False)).to_be_visible()
    expect(pair.get_by_text('A · Mars in Aquarius.',exact=False)).to_be_visible()
    endpoints=page.evaluate('window.pairEnds.slice(-2)')
    points={p['id']:p for profile in comparison['profiles'] for p in profile['points']}
    for (x,y),radius,id in zip(endpoints,[238,168],contact['pointIds'],strict=True):
     assert abs(math.hypot(x-300,y-300)-radius)<1e-6
     bearing=(math.degrees(math.atan2(y-300,x-300))+450)%360
     assert abs(bearing-points[id]['longitude'])<1e-6
    page.unroute('**/api/synastry',calculated_pair)
    if aspect=='square':
     page.locator('#convergence-clear').tap()
     expect(menu).to_have_count(0)
   # A different saved Person A must discard the previous comparison.
   page.get_by_role('link',name='Chart',exact=True).tap()
   page.get_by_role('button',name='Saved profiles',exact=True).tap()
   page.get_by_role('button',name='Load and open chart: Synthetic B').tap()
   expect(page.locator('#natal-title')).to_have_text('Your natal chart',timeout=15000)
   page.get_by_role('link',name='The Convergence',exact=True).tap()
   expect(pair.locator('canvas')).to_have_count(0)
   expect(page.locator('#convergence-permission')).not_to_be_checked()
   page.get_by_role('link',name='Chart',exact=True).tap()
   page.get_by_role('button',name='Saved profiles',exact=True).tap()
   page.get_by_role('button',name='Load and open chart: Synthetic A').tap()
   expect(page.locator('#natal-title')).to_have_text('Your natal chart',timeout=15000)
   page.locator('#chart-save-birth-profile').tap()
   page.locator('#birth-profile-name').fill('Renamed A')
   page.locator('#birth-profile-consent').check()
   page.once('dialog',lambda dialog:dialog.accept())
   page.locator('#birth-profile-update').tap()
   expect(page.locator('#chart-profile-status')).to_contain_text('Profile updated')
   page.get_by_role('button',name='Saved profiles',exact=True).tap()
   expect(page.locator('#birth-profile-list')).to_contain_text('Renamed A')
   assert page.locator('#opening-my-profile').text_content()=='My profile · Renamed A'
   page.once('dialog',lambda dialog:dialog.accept())
   page.get_by_role('button',name='Delete profile: Renamed A').tap()
   expect(page.locator('#birth-profile-count')).to_have_text('(1)')
   assert page.locator('#opening-my-profile').get_attribute('hidden') is not None
   assert page.evaluate("localStorage.getItem('celestial-architecture.my-profile.v1')") is None
   page.once('dialog',lambda dialog:dialog.accept())
   page.get_by_role('button',name='Delete profile: Synthetic B').tap()
   expect(page.locator('#birth-profile-list')).to_contain_text('No saved profiles')
   assert page.evaluate('(k)=>localStorage.getItem(k)',profile_key) is None
   assert page.evaluate('(k)=>JSON.parse(localStorage.getItem(k))',garden_key)==garden
   assert not any('Synthetic A' in json.dumps(x) or 'Synthetic B' in json.dumps(x) for x in calls)
   # Confirm repeat-hour ambiguity pauses the auto-entry flow and no chart is calculated without choosing.
   page.goto(origin+'#birth-details')
   page.reload()
   expect(page.locator('.stone-workspace')).to_be_visible(timeout=15000)
   page.locator('#birth-entry-mode').tap()
   page.locator('#birth-date').fill('2023-11-05')
   page.locator('#birth-time').fill('01:30')
   page.locator('#birth-use-zone').tap()
   page.locator('#birth-zone').fill('America/New_York')
   page.locator('#birth-zone').press('Tab')
   expect(page.locator('#birth-occurrences')).to_be_visible(timeout=15000)
   expect(page.locator('#chronosphere')).to_be_hidden()
   assert not any(x.get('date')=='2023-11-05' and not x.get('review') for x in calls)
   page.locator('input[name="birth-occurrence"][value="later"]').check()
   expect(page.locator('#natal-title')).to_have_text('Your natal chart',timeout=15000)
   requests=[x for x in calls if x.get('date')=='2023-11-05' and not x.get('review')]
   assert len(requests)==1 and requests[0].get('occurrence')=='later',requests
   # A calculated chart without an eligible signature bridge has two real trace targets.
   page.goto(origin+'#birth-details')
   page.reload()
   page.locator('#birth-entry-mode').tap()
   page.locator('#birth-date').fill('2003-04-10')
   page.locator('#birth-time').fill('12:00')
   page.locator('#birth-place').fill('Synthetic city')
   page.get_by_role('option',name='Synthetic city').tap()
   expect(page.locator('#natal-title')).to_have_text('Your natal chart',timeout=15000)
   page.get_by_role('link',name='Reading',exact=True).tap()
   thread=page.locator('.connected-narrative')
   expect(thread).to_contain_text('Pluto and Mars meet through')
   expect(page.locator('#personal-natal-portrait')).to_contain_text('One possible symbolic thread')
   expect(page.locator('.portrait-optional-reflection')).to_contain_text('One possible thread')
   for label,focus_id,measurement in [('Sun trine Pluto','aspect-sun-pluto','Measured trine · 0.35° orb'),
                                      ('Sun square Mars','aspect-sun-mars','Measured square · 2.79° orb')]:
    trace=thread.get_by_role('link',name='Trace '+label+' in the Chronosphere')
    position=reading_position(trace)
    trace.tap()
    expect(page.locator('#chronosphere-point')).to_have_value(focus_id)
    expect(page.locator('[data-chronosphere-detail]')).to_contain_text(measurement)
    page.get_by_role('button',name='Return to this reading').tap()
    check_position(position,trace)
   compass=thread.get_by_role('link',name='Explore Sun square Mars in the Compass')
   compass.tap()
   expect(page.locator('#compass-return-reading')).to_be_visible()
   page.locator('#compass-return-reading').tap()
   expect(compass).to_be_focused()
   mars_glyph=page.locator('.portrait-chapter-heading h5').filter(has_text='Mars').locator('.portrait-planet-glyph')
   assert mars_glyph.evaluate('e=>getComputedStyle(e).color')=='rgb(255, 168, 153)'
   assert thread.evaluate('(e)=>e.scrollWidth<=e.clientWidth+1')
   page.get_by_role('link',name='Learn',exact=True).tap()
   page.locator('[data-track="intermediate"]').tap()
   page.get_by_role('button',name='Aspects and orbs',exact=True).tap()
   study=page.get_by_role('link',name='Explore an aspect in the Chronosphere')
   position=reading_position(study)
   study.press('Enter')
   expect(page.locator('#chronosphere-point')).to_have_value('aspect-sun-mars')
   expect(page.locator('[data-chronosphere-detail]')).to_contain_text('Measured square · 2.79° orb')
   page.get_by_role('button',name='Return to Aspects and orbs').tap()
   check_position(position,study)
   page.get_by_role('link',name='Reading',exact=True).tap()
   if w==834:
    copy=thread.locator('p').all_text_contents()
    trial=page.locator('.portrait-optional-reflection h5').first.locator('xpath=following-sibling::p[1]').text_content()
    with page.expect_download() as exported:
     page.get_by_role('button',name='Download report (HTML)').tap()
    html=unescape(Path(exported.value.path()).read_text())
    assert all(line in html for line in [*copy,trial])
    page.evaluate("window.print=()=>{}")
    page.get_by_role('button',name='Print / Save PDF').tap()
    pdf=page.pdf(format='A4',print_background=True)
    if shutil.which('pdftotext'):
     printed=' '.join(subprocess.run(['pdftotext','-','-'],input=pdf,capture_output=True,check=True).stdout.decode().split())
     # The kicker is uppercased and letter-spaced in print.
     def print_letters(text):
      return ''.join(text.casefold().split())
     assert all(print_letters(line) in print_letters(printed) for line in [*copy,trial])
     assert 'Trace Sun trine Pluto in the Chronosphere' not in printed
    page.evaluate("window.dispatchEvent(new Event('afterprint'))")
   # The fixed Sky Lens uses its own anchors and never mutates the current wheel.
   page.get_by_role('link',name='Chart',exact=True).tap()
   wheel=page.locator('#chronosphere canvas')
   select=page.locator('#chronosphere-point')
   select.select_option('placement-mars')
   classic=wheel.evaluate('el=>el.toDataURL()')
   opener=page.get_by_role('button',name='The Living Sky · sample')
   opener.scroll_into_view_if_needed()
   chart_scroll=page.locator('#content').evaluate('el=>el.scrollTop')
   chart_url=page.url
   count=len(calls)
   storage=page.evaluate('JSON.stringify(localStorage)')
   sample_posts=[]
   def collect_sample_posts(request):
    if request.method=='POST' and '/api/' in request.url: sample_posts.append(request.url)
   page.on('request',collect_sample_posts)
   if w==834: opener.press('Enter')
   else: opener.tap()
   lens=page.get_by_role('dialog',name='The Living Sky · sample')
   expect(lens).to_be_visible()
   expect(quiet).to_be_hidden()
   trace_anchor=page.locator('#sky-lens-trace-anchor')
   expect(trace_anchor).to_be_hidden()
   expect(save_reflection).to_be_hidden()
   expect(lens.locator('#sky-lens-together')).to_be_hidden()
   for fact in ['1996-05-18 12:00:00 UTC','2000-01-01 12:00:00 UTC','57.818217°',
                '327.963899°','89.854318°','0.145682°','indeterminate','Whole Sign house 10',
                'promising the finished result too soon','while keeping your larger commitment open']:
    expect(lens).to_contain_text(fact)
   assert lens.evaluate("""el=>{
     const line=el.querySelector('line');
     const [fixed,moving]=[el.querySelector('#sky-lens-fixed'),el.querySelector('#sky-lens-moving')];
     const near=(a,b)=>Math.abs(a-b)<0.0001;
     const project=(lon,r)=>[300+r*Math.sin(lon*Math.PI/180),300-r*Math.cos(lon*Math.PI/180)];
     const [x1,y1]=project(57.8182165883656,180),[x2,y2]=project(327.96389907790285,244);
     return near(line.x1.baseVal.value,x1)&&near(line.y1.baseVal.value,y1)&&
       near(line.x2.baseVal.value,x2)&&near(line.y2.baseVal.value,y2)&&
       near(fixed.cx.baseVal.value,x1)&&near(fixed.cy.baseVal.value,y1)&&
       near(moving.x.baseVal.value+9,x2)&&near(moving.y.baseVal.value+9,y2)&&
       el.scrollWidth<=el.clientWidth+1;
   }""")
   relation=lens.get_by_role('button',name='Mars square Sun')
   if w==834: relation.press('Space')
   else: relation.tap()
   expect(relation).to_have_attribute('aria-pressed','false')
   expect(lens.locator('#sky-lens-evidence')).to_be_hidden()
   expect(lens.locator('#sky-lens-contact')).to_have_css('visibility','hidden')
   relation.tap()
   expect(relation).to_have_attribute('aria-pressed','true')
   comparison=lens.locator('#sky-lens-comparison')
   summary=comparison.locator('summary')
   expect(summary).to_be_visible()
   expect(comparison).to_have_js_property('open',False)
   expect(comparison.get_by_role('heading',name='Taurus Moon · House 1')).to_be_hidden()
   if w==834: summary.press('Enter')
   else: summary.tap()
   expect(comparison).to_have_js_property('open',True)
   expect(trace_anchor).to_be_hidden()
   expect(save_reflection).to_be_hidden()
   facts=comparison.locator('#sky-lens-comparison-facts')
   for fact in ['1996-01-27 12:00:00 UTC','2000-01-15 13:00:00 UTC','37.200164°','37.154377°','0.045787°']:
    expect(facts).to_contain_text(fact)
   cards=comparison.locator('article')
   expect(cards).to_have_count(2)
   for index,house,longitude,scene,question in [
    (0,1,'0° longitude','finding a seat','enter a room'),
    (1,7,'180° longitude','cook the same supper','routine you share')]:
    card=cards.nth(index)
    expect(card.get_by_role('heading',name='Taurus Moon · House '+str(house))).to_be_visible()
    expect(card).to_contain_text(longitude)
    expect(card).to_contain_text(scene)
    expect(card).to_contain_text(question)
   assert lens.evaluate('el=>el.scrollWidth<=el.clientWidth+1')
   first,second=[cards.nth(i).bounding_box() for i in range(2)]
   if w==390: assert second['y']>=first['y']+first['height']
   else: assert second['x']>first['x'] and abs(second['y']-first['y'])<1
   if w==834: page.keyboard.press('Escape')
   else: lens.get_by_role('button',name='Close Sky Lens').tap()
   expect(lens).to_be_hidden()
   expect(opener).to_be_focused()
   assert page.url==chart_url and abs(page.locator('#content').evaluate('el=>el.scrollTop')-chart_scroll)<=2
   expect(select).to_have_value('placement-mars')
   assert wheel.evaluate('el=>el.toDataURL()')==classic
   assert len(calls)==count and page.evaluate('JSON.stringify(localStorage)')==storage
   expect(page.locator('#sky-lens-comparison-contexts')).to_be_empty()
   if w==834: opener.press('Enter')
   else: opener.tap()
   expect(summary).to_be_visible()
   expect(comparison).to_have_js_property('open',False)
   expect(lens.get_by_role('button',name='Mars square Sun')).to_be_visible()
   if w==834: page.keyboard.press('Escape')
   else: lens.get_by_role('button',name='Close Sky Lens').tap()
   expect(opener).to_be_focused()
   assert not sample_posts
   assert page.evaluate('JSON.stringify(localStorage)')==storage
   page.remove_listener('request',collect_sample_posts)
   page.get_by_role('link',name='Reading',exact=True).tap()
   assert page.locator('#personal-natal-portrait').get_by_text('The Living Sky · sample').count()==0
   # Run the actual snapshot route with an injected clock and two confirmed profiles.
   page.clock.set_fixed_time(datetime(2000,1,1,12,tzinfo=timezone.utc))
   page.get_by_role('link',name='Chart',exact=True).tap()
   snapshot=page.get_by_role('button',name='Compare my chart with the sky now')
   snapshot.scroll_into_view_if_needed()
   classic_before_quiet=[page.url,page.locator('#content').evaluate('e=>e.scrollTop'),wheel.evaluate('e=>e.toDataURL()')]
   quiet_storage=page.evaluate('JSON.stringify(localStorage)')
   personal_count=len(snapshot_requests)
   if w==834: snapshot.press('Enter')
   else: snapshot.tap()
   expect(page.locator('#sky-lens-status')).to_contain_text('2000-01-01 12:00:00 UTC')
   expect(page.locator('#sky-lens-status')).to_contain_text('No close contact in this snapshot')
   expect(quiet.get_by_role('heading',name='The Quiet Sky')).to_be_visible()
   expect(quiet).to_contain_text('within the 1° window')
   expect(quiet).to_contain_text('Optional reflection, independent of the sky')
   expect(page.locator('#sky-lens-comparison')).to_be_hidden()
   expect(page.locator('#sky-lens-comparison-contexts')).to_be_empty()
   for control in [trace_anchor,save_reflection,page.locator('#sky-lens-overview'),page.locator('#sky-lens-layout'),
                   page.locator('#sky-lens-teaching'),page.locator('#sky-lens-reflection'),page.locator('#sky-lens-together')]:
    expect(control).to_be_hidden()
   coverage=quiet.locator('details')
   coverage_summary=coverage.locator('summary')
   expect(coverage).to_have_js_property('open',False)
   if w==834: coverage_summary.press('Enter')
   else: coverage_summary.tap()
   expect(coverage).to_have_js_property('open',True)
   expect(coverage.get_by_role('listitem')).to_have_text([
    'Moving Moon and Mars to the natal Sun · conjunction, sextile, square, trine, and opposition',
    'Moving Jupiter to the natal Sun · conjunction',
    'Moving Saturn to the natal Sun · conjunction and opposition',
    'Moving Moon to the natal Moon · conjunction'])
   assert quiet.evaluate('el=>el.scrollWidth<=el.clientWidth+1')
   assert page.locator('#sky-lens').evaluate('el=>el.scrollWidth<=el.clientWidth+1')
   if w==834: page.keyboard.press('Escape')
   else: page.get_by_role('button',name='Close Sky Lens').tap()
   expect(snapshot).to_be_focused()
   expect(quiet).to_be_hidden()
   expect(coverage).to_have_js_property('open',False)
   assert len(snapshot_requests)==personal_count+1
   assert [page.url,page.locator('#content').evaluate('e=>e.scrollTop'),wheel.evaluate('e=>e.toDataURL()')]==classic_before_quiet
   assert page.evaluate('JSON.stringify(localStorage)')==quiet_storage
   if w==834:
    for failure in ['malformed','missing','network']:
     def unavailable_quiet(route):
      if failure=='network':
       route.abort()
      elif failure=='malformed':
       route.fulfill(json={})
      else:
       result=route.fetch()
       data=result.json()
       del data['saturnSun']
       route.fulfill(response=result,json=data)
     page.route('**/api/living-sky',unavailable_quiet)
     before=len(snapshot_requests)
     snapshot.press('Enter')
     expect(page.locator('#sky-lens-status')).to_contain_text('could not be loaded' if failure=='network' else 'could not be verified')
     for control in [quiet,trace_anchor,save_reflection]:
      expect(control).to_be_hidden()
     page.keyboard.press('Escape')
     expect(snapshot).to_be_focused()
     assert len(snapshot_requests)==before+1
     page.unroute('**/api/living-sky',unavailable_quiet)
   def confirm_snapshot_profile(date, place='Synthetic city', approximate=False):
    page.get_by_role('link',name='Birth',exact=True).tap()
    page.locator('#birth-clear').tap()
    page.locator('#birth-date').fill(date)
    page.locator('#birth-time').fill('12:00')
    if approximate: page.locator('#birth-time-approximate').check()
    page.locator('#birth-place').fill(place)
    page.get_by_role('option',name=place).tap()
    expect(page.locator('#natal-title')).to_have_text('Your natal chart')
   expect(save_reflection).to_be_hidden()
   def save_current_reflection():
    post_count=len(snapshot_requests)
    natal_count=len(calls)
    saved_state=page.evaluate('JSON.stringify(localStorage)')
    with page.expect_download() as download:
     if w==834: save_reflection.press('Enter')
     else: save_reflection.tap()
    assert download.value.suggested_filename=='celestial-architecture-living-sky-reflection.html'
    file=Path(download.value.path())
    html=file.read_text()
    for excluded in ['<script','https://','coordinates','Synthetic city','Synthetic B','One Sky, Different Lives','Two currents, one reflection']:
     assert excluded not in html
    assert len(snapshot_requests)==post_count and len(calls)==natal_count
    assert page.evaluate('JSON.stringify(localStorage)')==saved_state
    return file,unescape(html)
   confirm_snapshot_profile('1996-05-18')
   select.select_option('placement-mars')
   snapshot.scroll_into_view_if_needed()
   classic_state=[page.url,page.locator('#content').evaluate('e=>e.scrollTop'),wheel.evaluate('e=>e.toDataURL()')]
   storage=page.evaluate('JSON.stringify(localStorage)')
   if w==834: snapshot.press('Enter')
   else: snapshot.tap()
   personal=page.get_by_role('dialog',name='The Living Sky · personal snapshot')
   expect(quiet).to_be_hidden()
   expect(personal).to_contain_text('89.854318°')
   expect(personal).to_contain_text('0.145682°')
   expect(personal).to_contain_text('1996-05-18 12:00:00 UTC')
   expect(personal).to_contain_text('2000-01-01 12:00:00 UTC')
   expect(personal.get_by_role('heading',name='Symbolic interpretation')).to_be_visible()
   expect(personal.locator('#sky-lens-interpretation')).to_contain_text('dependent on you for the next repair')
   expect(personal.locator('#sky-lens-question')).to_contain_text('carry on without you?')
   assert snapshot_requests[-1]=={'birth':{'date':'1996-05-18','time':'12:00','timePrecision':'exact',
                                            'timeZone':'UTC','coordinates':{'latitude':0,'longitude':0}},
                                   'instantUtc':'2000-01-01T12:00:00.000Z'}
   _,sun_export=save_current_reflection()
   for expected in ['Symbolic reflection','Fixed natal Sun','57.818217°','327.963899°','89.854318°',
                    '0.145682°','2000-01-01 12:00:00 UTC','Motion phase']:
    assert expected in sun_export
   for field in ['interpretation','question']:
    assert personal.locator('#sky-lens-'+field).text_content() in sun_export
   assert '1996-05-18' not in sun_export
   page.get_by_role('button',name='Close Sky Lens').tap()
   expect(snapshot).to_be_focused()
   assert [page.url,page.locator('#content').evaluate('e=>e.scrollTop'),wheel.evaluate('e=>e.toDataURL()')]==classic_state
   expect(select).to_have_value('placement-mars')
   assert page.evaluate('JSON.stringify(localStorage)')==storage
   # One measured sky with two real squares on opposite sides of the same natal Sun.
   page.clock.set_fixed_time(datetime(2000,9,12,0,tzinfo=timezone.utc))
   snapshot.tap()
   overview=personal.get_by_role('region',name='Sky at a Glance')
   faster=overview.get_by_role('group',name='Faster-moving bodies')
   slower=overview.get_by_role('group',name='Slower-moving bodies')
   def contact_choice(body):
    return overview.get_by_role('button',name=re.compile(r'^'+body+r' .* natal Sun Orb '))
   def choose_contact(body):
    button=contact_choice(body)
    if w==834: button.press('Enter')
    else: button.tap()
    expect(button).to_have_attribute('aria-pressed','true')
    expect(overview.locator('button[aria-pressed="true"]')).to_have_count(1)
   expect(faster.get_by_role('button')).to_have_count(2)
   expect(slower).to_be_hidden()
   expect(contact_choice('Mars')).to_have_accessible_name('Mars square natal Sun Orb 0.985269°')
   expect(contact_choice('Moon')).to_have_accessible_name('Moon square natal Sun Orb 0.871031°')
   expect(contact_choice('Moon')).to_have_attribute('aria-pressed','false')
   expect(contact_choice('Mars').get_by_text('Selected')).to_be_visible()
   if w==834:
    expect(personal.get_by_role('button',name='Close Sky Lens')).to_be_focused()
    page.keyboard.press('Tab')
    expect(contact_choice('Mars')).to_be_focused()
    page.keyboard.press('Tab')
    expect(contact_choice('Moon')).to_be_focused()
   assert overview.evaluate('e=>e.scrollWidth<=e.clientWidth+1')
   assert personal.evaluate('e=>e.scrollWidth<=e.clientWidth+1')
   for button in overview.get_by_role('button').all():
    assert button.evaluate('e=>e.scrollWidth<=e.clientWidth+1')
   expect(contact_choice('Mars')).to_have_attribute('aria-pressed','true')
   request_count=len(snapshot_requests)
   expect(personal.locator('#sky-lens-positions')).to_contain_text('146.832948°')
   expect(personal.locator('#sky-lens-measurements')).to_contain_text('0.985269°')
   for body,longitude,reading in [('Moon',328.689247531,'a few quiet minutes'),('Mars',146.832947682,'next repair')]:
    choose_contact(body)
    expect(personal.locator('#sky-lens-moving-label')).to_have_text('Moving '+body)
    expect(personal.get_by_role('button',name=body+' square Sun')).to_be_visible()
    expect(personal.locator('#sky-lens-interpretation')).to_contain_text(reading)
    expect(personal.locator('#sky-lens-positions')).to_contain_text('2000-09-12 00:00:00 UTC')
    expect(personal.locator('#sky-lens-positions')).to_contain_text(f'{longitude:.6f}°')
    if body=='Moon':
     expect(personal.locator('#sky-lens-measurements')).to_contain_text('0.871031°')
     expect(personal.locator('#sky-lens-question')).to_contain_text('What small comfort')
    x,y=300+244*math.sin(math.radians(longitude)),300-244*math.cos(math.radians(longitude))
    line=personal.locator('#sky-lens-contact')
    assert abs(float(line.get_attribute('x2'))-x)<.0001 and abs(float(line.get_attribute('y2'))-y)<.0001
   together=personal.locator('#sky-lens-together')
   summary=together.locator('summary')
   if w==834: summary.press('Enter')
   else: summary.tap()
   expect(together.locator('#sky-lens-pair-facts')).to_have_text(re.compile(r'Mars square natal Sun.*0\.985269° orb · Approaching exact.*Moon square natal Sun.*0\.871031° orb · Moving away',re.S))
   expect(together.locator('#sky-lens-pair-passage')).to_contain_text('agree on who will take the next repair')
   expect(together.locator('#sky-lens-pair-question')).to_contain_text('what part of the next repair')
   if w==834: summary.press('Space')
   else: summary.tap()
   expect(together.locator('#sky-lens-pair-passage')).to_be_hidden()
   expect(contact_choice('Mars')).to_have_attribute('aria-pressed','true')
   assert len(snapshot_requests)==request_count
   page.get_by_role('button',name='Close Sky Lens').tap()
   expect(snapshot).to_be_focused()
   assert [page.url,page.locator('#content').evaluate('e=>e.scrollTop'),wheel.evaluate('e=>e.toDataURL()')]==classic_state
   expect(select).to_have_value('placement-mars')
   assert page.evaluate('JSON.stringify(localStorage)')==storage
   # A Mars square and a separately cited Moon sextile share this second instant.
   page.clock.set_fixed_time(datetime(2000,9,14,7,tzinfo=timezone.utc))
   snapshot.tap()
   expect(personal.locator('#sky-lens-interpretation')).to_contain_text('next repair')
   request_count=len(snapshot_requests)
   choose_contact('Moon')
   expect(contact_choice('Moon')).to_have_attribute('aria-pressed','true')
   expect(personal.get_by_role('button',name='Moon sextile Sun')).to_be_visible()
   expect(personal.locator('#sky-lens-positions')).to_contain_text('357.333367°')
   expect(personal.locator('#sky-lens-measurements')).to_contain_text('Orb from sextile (60°)')
   expect(personal.locator('#sky-lens-measurements')).to_contain_text('0.484849°')
   expect(personal.locator('#sky-lens-interpretation')).to_contain_text('company might make the preparation')
   expect(personal.locator('#sky-lens-question')).to_contain_text('what kind of presence')
   line=personal.locator('#sky-lens-contact')
   angle=math.radians(357.3333671525496)
   assert abs(float(line.get_attribute('x2'))-(300+244*math.sin(angle)))<.0001
   assert abs(float(line.get_attribute('y2'))-(300-244*math.cos(angle)))<.0001
   choose_contact('Mars')
   expect(personal.get_by_role('button',name='Mars square Sun')).to_be_visible()
   expect(personal.locator('#sky-lens-measurements')).to_contain_text('0.463361°')
   expect(personal.locator('#sky-lens-question')).to_contain_text('carry on without you?')
   assert len(snapshot_requests)==request_count
   page.get_by_role('button',name='Close Sky Lens').tap()
   expect(snapshot).to_be_focused()
   assert [page.url,page.locator('#content').evaluate('e=>e.scrollTop'),wheel.evaluate('e=>e.toDataURL()')]==classic_state
   if w==834:
    # Alter only the Moon phase sidecar in the otherwise valid dual-square snapshot.
    def invalid_moon_phase(route):
     result=route.fetch()
     data=result.json()
     data['temporalPhases']['Moon']['samples'][2]['orb'] += 0.01
     route.fulfill(response=result,json=data)
    page.route('**/api/living-sky',invalid_moon_phase)
    page.clock.set_fixed_time(datetime(2000,9,12,0,tzinfo=timezone.utc))
    snapshot.tap()
    summary.tap()
    expect(together.locator('#sky-lens-pair-facts')).to_have_text(re.compile(r'Mars square natal Sun.*Approaching exact.*Moon square natal Sun.*0\.871031° orb$',re.S))
    expect(together.locator('#sky-lens-pair-passage')).to_contain_text('agree on who will take the next repair')
    page.get_by_role('button',name='Close Sky Lens').tap()
    page.unroute('**/api/living-sky',invalid_moon_phase)
   # Both new readings at one real instant, using the same selector and evidence card.
   page.clock.set_fixed_time(datetime(2000,4,30,20,tzinfo=timezone.utc))
   snapshot.tap()
   expect(contact_choice('Mars')).to_have_attribute('aria-pressed','true')
   request_count=len(snapshot_requests)
   together=personal.locator('#sky-lens-together')
   summary=together.locator('summary')
   combined=together.get_by_role('heading',name='Two currents, one reflection')
   expect(summary).to_be_visible()
   expect(combined).to_be_hidden()
   if w==834: summary.press('Enter')
   else: summary.tap()
   expect(combined).to_be_visible()
   facts=together.locator('#sky-lens-pair-facts')
   expect(facts).to_have_text(re.compile(r'Mars conjunction natal Sun.*0\.092090° orb · Moving away.*Moon sextile natal Sun.*0\.547364° orb · Approaching exact',re.S))
   expect(together.locator('#sky-lens-pair-passage')).to_contain_text('room for both gestures')
   expect(together.locator('#sky-lens-pair-question')).to_contain_text('what kind of company')
   assert together.evaluate('el=>el.scrollWidth<=el.clientWidth+1')
   for body,aspect,longitude,orb,excerpt,question in [
     ('Mars','conjunction',57.910306961,'0.092090°','the wish to finish','what one test'),
     ('Moon','sextile',357.270852743,'0.547364°','company might make the preparation','what kind of presence'),
     ('Mars','conjunction',57.910306961,'0.092090°','the wish to finish','what one test')]:
    choose_contact(body)
    expect(personal.locator('#sky-lens-moving-label')).to_have_text('Moving '+body)
    button=personal.get_by_role('button',name=body+' '+aspect+' Sun')
    expect(button).to_be_visible()
    expect(personal.locator('#sky-lens-positions')).to_contain_text('2000-04-30 20:00:00 UTC')
    expect(personal.locator('#sky-lens-positions')).to_contain_text(f'{longitude:.6f}°')
    measurements=personal.locator('#sky-lens-measurements')
    expect(measurements).to_contain_text(orb)
    expect(measurements).to_contain_text('Moving away' if body=='Mars' else 'Approaching exact')
    measurements.locator('summary').tap()
    expect(measurements.locator('details')).to_contain_text('2000-04-30 19:50:00 UTC')
    expect(measurements.locator('details')).to_contain_text('0.096983°' if body=='Mars' else '0.454997°')
    expect(personal.locator('#sky-lens-interpretation')).to_contain_text(excerpt)
    expect(personal.locator('#sky-lens-question')).to_contain_text(question)
    expect(personal.locator('#sky-lens-teaching')).to_be_hidden()
    line=personal.locator('#sky-lens-contact')
    angle=math.radians(longitude)
    assert abs(float(line.get_attribute('x2'))-(300+244*math.sin(angle)))<.0001
    assert abs(float(line.get_attribute('y2'))-(300-244*math.cos(angle)))<.0001
    button.tap()
    expect(personal.locator('#sky-lens-reflection')).to_be_hidden()
    button.tap()
    expect(personal.locator('#sky-lens-reflection')).to_be_visible()
   expect(combined).to_be_visible()
   expect(contact_choice('Mars')).to_have_attribute('aria-pressed','true')
   summary.press('Space')
   expect(combined).to_be_hidden()
   expect(summary).to_be_focused()
   if w==834: summary.press('Enter')
   else: summary.tap()
   expect(combined).to_be_visible()
   assert len(snapshot_requests)==request_count
   personal.get_by_role('button',name='Close Sky Lens').tap()
   expect(snapshot).to_be_focused()
   assert [page.url,page.locator('#content').evaluate('e=>e.scrollTop'),wheel.evaluate('e=>e.toDataURL()')]==classic_state
   expect(select).to_have_value('placement-mars')
   assert page.evaluate('JSON.stringify(localStorage)')==storage
   # These individual contacts never appear in Together.
   for day,hour,aspect,orb,excerpt,question in [
    (7,17,'trine','0.757130°','setting them out feels almost restful','easy rhythm'),
    (2,16,'opposition','0.554548°','how you’re doing','others have counted on you')]:
    page.clock.set_fixed_time(datetime(2000,1,day,hour,tzinfo=timezone.utc))
    before=len(snapshot_requests)
    if w==834: snapshot.press('Enter')
    else: snapshot.tap()
    expect(contact_choice('Moon')).to_have_attribute('aria-pressed','true')
    expect(overview.get_by_role('button')).to_have_count(1)
    expect(slower).to_be_hidden()
    button=personal.get_by_role('button',name='Moon '+aspect+' Sun')
    expect(button).to_be_visible()
    expect(personal.locator('#sky-lens-measurements')).to_contain_text(orb)
    expect(together).to_be_hidden()
    expect(personal.locator('#sky-lens-reflection')).to_be_visible()
    expect(personal.locator('#sky-lens-interpretation')).to_contain_text(excerpt)
    expect(personal.locator('#sky-lens-question')).to_contain_text(question)
    if w==834: button.press('Space')
    else: button.tap()
    expect(personal.locator('#sky-lens-reflection')).to_be_hidden()
    button.tap()
    expect(personal.locator('#sky-lens-reflection')).to_be_visible()
    assert len(snapshot_requests)==before+1
    if w==834: page.keyboard.press('Escape')
    else: personal.get_by_role('button',name='Close Sky Lens').tap()
    expect(snapshot).to_be_focused()
    assert [page.url,page.locator('#content').evaluate('e=>e.scrollTop'),wheel.evaluate('e=>e.toDataURL()')]==classic_state
    expect(select).to_have_value('placement-mars')
    assert page.evaluate('JSON.stringify(localStorage)')==storage
   expect(contact_choice('Saturn')).to_have_count(0)
   for instant,aspect,lon,orb in [
     (datetime(2000,11,3,1,tzinfo=timezone.utc),'conjunction',58.80345056983231,'0.985234°'),
     (datetime(2000,11,15,12,tzinfo=timezone.utc),'conjunction',57.82150392377984,'0.003287°'),
     (datetime(2014,12,4,12,tzinfo=timezone.utc),'opposition',237.8381971230806,'0.019981°')]:
    page.clock.set_fixed_time(instant)
    before=len(snapshot_requests)
    if w==834: snapshot.press('Enter')
    else: snapshot.tap()
    expect(contact_choice('Saturn')).to_be_visible()
    if instant.day==3:
     expect(contact_choice('Moon')).to_have_attribute('aria-pressed','true')
     expect(personal.locator('#sky-lens-measurements')).to_contain_text('Motion phase')
     choose_contact('Saturn')
    expect(contact_choice('Saturn')).to_have_attribute('aria-pressed','true')
    expect(personal.get_by_role('button',name='Saturn '+aspect+' Sun')).to_be_visible()
    expect(personal.locator('#sky-lens-positions')).to_contain_text(f'{lon:.6f}°')
    expect(personal.locator('#sky-lens-measurements')).to_contain_text(orb)
    expect(personal.locator('#sky-lens-measurements')).not_to_contain_text('Motion phase')
    expect(personal.locator('#sky-lens-reflection')).to_be_visible()
    excerpt,question=('A batch of six','one promise') if aspect=='conjunction' else ('chair its meetings','a larger role')
    expect(personal.locator('#sky-lens-interpretation')).to_contain_text(excerpt)
    expect(personal.locator('#sky-lens-question')).to_contain_text(question)
    expect(together).to_be_hidden()
    line=personal.locator('#sky-lens-contact')
    angle=math.radians(lon)
    assert abs(float(line.get_attribute('x2'))-(300+244*math.sin(angle)))<.0001
    assert abs(float(line.get_attribute('y2'))-(300-244*math.cos(angle)))<.0001
    assert len(snapshot_requests)==before+1
    if w==834: page.keyboard.press('Escape')
    else: personal.get_by_role('button',name='Close Sky Lens').tap()
    expect(snapshot).to_be_focused()
    assert [page.url,page.locator('#content').evaluate('e=>e.scrollTop'),wheel.evaluate('e=>e.toDataURL()')]==classic_state
    expect(select).to_have_value('placement-mars')
    assert page.evaluate('JSON.stringify(localStorage)')==storage
   if w==834:
    # Keep valid opposition geometry and remove or substitute only the editorial citation.
    for damage in ['missing','stale']:
     def alter_saturn_citation(route):
      result=route.fetch()
      data=result.json()
      if damage=='missing': del data['saturnReflection']
      else: data['saturnReflection']['evidence']['moving']['instantUtc']='2000-11-15T12:00:00.000Z'
      route.fulfill(response=result,json=data)
     page.route('**/api/living-sky',alter_saturn_citation)
     snapshot.tap()
     expect(personal.locator('#sky-lens-measurements')).to_contain_text('0.019981°')
     expect(personal.locator('#sky-lens-status')).to_contain_text('No reviewed personal interpretation')
     expect(personal.locator('#sky-lens-reflection')).to_be_hidden()
     expect(personal.locator('#sky-lens-interpretation')).to_be_empty()
     teaching=personal.locator('#sky-lens-teaching')
     expect(teaching.locator('summary')).to_be_visible()
     teaching.locator('summary').press('Enter')
     expect(teaching.locator('#sky-lens-teaching-note')).to_contain_text('outside obligation')
     page.keyboard.press('Escape')
     page.unroute('**/api/living-sky',alter_saturn_citation)
   # A separately verified Jupiter contact can coexist with Moon or qualify on its own.
   expect(contact_choice('Jupiter')).to_have_count(0)
   for hour,lon,orb in [(16,'57.717467°','0.100749°'),(12,'57.680911°','0.137305°')]:
    page.clock.set_fixed_time(datetime(2000,6,19,hour,tzinfo=timezone.utc))
    before=len(snapshot_requests)
    if w==834: snapshot.press('Enter')
    else: snapshot.tap()
    expect(contact_choice('Moon' if hour==16 else 'Jupiter')).to_have_attribute('aria-pressed','true')
    expect(contact_choice('Jupiter')).to_be_visible()
    expect(contact_choice('Jupiter')).to_have_accessible_name('Jupiter conjunction natal Sun Orb '+orb)
    expect(slower).to_be_visible()
    assert overview.evaluate('e=>e.scrollWidth<=e.clientWidth+1')
    assert personal.evaluate('e=>e.scrollWidth<=e.clientWidth+1')
    if hour==16:
     expect(faster).to_be_visible()
     expect(overview.get_by_role('button')).to_have_count(2)
     expect(personal.locator('#sky-lens-interpretation')).to_contain_text('setting them out feels almost restful')
     choose_contact('Jupiter')
    else:
     expect(faster).to_be_hidden()
     expect(overview.get_by_role('button')).to_have_count(1)
    expect(personal.get_by_role('button',name='Jupiter conjunction Sun')).to_be_visible()
    expect(personal.locator('#sky-lens-positions')).to_contain_text(lon)
    expect(personal.locator('#sky-lens-measurements')).to_contain_text(orb)
    expect(personal.locator('#sky-lens-measurements')).to_contain_text('Approaching exact')
    expect(personal.get_by_text('Measured orbs · six-hour intervals')).to_be_visible()
    expect(personal.get_by_role('heading',name='A wider horizon')).to_be_visible()
    expect(personal.locator('#sky-lens-interpretation')).to_contain_text('tool-lending shelf')
    expect(personal.locator('#sky-lens-question')).to_contain_text('see firsthand')
    expect(together).to_be_hidden()
    assert personal.locator('#sky-lens-contact').evaluate("""(line,longitude)=>{
      const a=longitude*Math.PI/180;
      return Math.abs(line.x2.baseVal.value-(300+244*Math.sin(a)))<.0001 &&
             Math.abs(line.y2.baseVal.value-(300-244*Math.cos(a)))<.0001;
    }""",float(lon[:-1]))
    if hour==16:
     choose_contact('Moon')
     expect(personal.locator('#sky-lens-interpretation')).to_contain_text('setting them out feels almost restful')
    assert len(snapshot_requests)==before+1
    if w==834: page.keyboard.press('Escape')
    else: personal.get_by_role('button',name='Close Sky Lens').tap()
    expect(snapshot).to_be_focused()
    assert [page.url,page.locator('#content').evaluate('e=>e.scrollTop'),wheel.evaluate('e=>e.toDataURL()')]==classic_state
    expect(select).to_have_value('placement-mars')
    assert page.evaluate('JSON.stringify(localStorage)')==storage
   if w==834:
    for failure in ['missing','wrong verdict']:
     def damaged_jupiter_phase(route):
      result=route.fetch()
      data=result.json()
      if failure=='missing': del data['jupiterPhase']
      else: data['jupiterPhase']['verdict']='separating'
      route.fulfill(response=result,json=data)
     page.route('**/api/living-sky',damaged_jupiter_phase)
     snapshot.tap()
     expect(contact_choice('Jupiter')).to_have_attribute('aria-pressed','true')
     expect(personal.locator('#sky-lens-measurements')).to_contain_text('0.137305°')
     expect(personal.locator('#sky-lens-measurements')).not_to_contain_text('Motion phase')
     expect(personal.locator('#sky-lens-interpretation')).to_contain_text('tool-lending shelf')
     page.keyboard.press('Escape')
     page.unroute('**/api/living-sky',damaged_jupiter_phase)
    # Keep the verified geometry and supply a citation for a different sky instant.
    stale=page.request.post(origin+'api/living-sky',data=snapshot_requests[-1]).json()['jupiterReflection']
    def stale_jupiter_reading(route):
     result=route.fetch()
     data=result.json()
     data['jupiterReflection']=stale
     route.fulfill(response=result,json=data)
    page.route('**/api/living-sky',stale_jupiter_reading)
    page.clock.set_fixed_time(datetime(2000,6,19,16,tzinfo=timezone.utc))
    snapshot.tap()
    expect(contact_choice('Moon')).to_have_attribute('aria-pressed','true')
    expect(personal.locator('#sky-lens-teaching')).to_be_hidden()
    before=len(snapshot_requests)
    contact_choice('Jupiter').press('Space')
    expect(contact_choice('Jupiter')).to_have_attribute('aria-pressed','true')
    expect(personal.locator('#sky-lens-measurements')).to_contain_text('0.100749°')
    expect(personal.locator('#sky-lens-status')).to_contain_text('No reviewed personal interpretation')
    expect(personal.locator('#sky-lens-interpretation')).to_be_empty()
    teaching=personal.locator('#sky-lens-teaching')
    summary=teaching.locator('summary')
    expect(summary).to_contain_text('general symbolism, not a personalized reading')
    expect(teaching.locator('#sky-lens-teaching-note')).to_be_hidden()
    summary.press('Enter')
    expect(teaching.locator('#sky-lens-teaching-note')).to_be_visible()
    expect(teaching.locator('#sky-lens-teaching-note')).to_contain_text('neighborhood reading group')
    choose_contact('Moon')
    expect(contact_choice('Moon')).to_have_attribute('aria-pressed','true')
    expect(teaching).to_be_hidden()
    expect(teaching.locator('#sky-lens-teaching-note')).to_be_empty()
    expect(personal.locator('#sky-lens-interpretation')).to_contain_text('setting them out feels almost restful')
    assert len(snapshot_requests)==before
    expect(together).to_be_hidden()
    page.keyboard.press('Escape')
    expect(snapshot).to_be_focused()
    page.unroute('**/api/living-sky',stale_jupiter_reading)
    # A rejected slower contact cannot appear in the overview or masquerade as no match.
    def damaged_jupiter_contact(route):
     result=route.fetch()
     data=result.json()
     if hour==16: data['jupiterSun']['evidence']['orb']+=0.01
     else: del data['jupiterSun']
     route.fulfill(response=result,json=data)
    page.route('**/api/living-sky',damaged_jupiter_contact)
    for hour in [16,12]:
     page.clock.set_fixed_time(datetime(2000,6,19,hour,tzinfo=timezone.utc))
     before=len(snapshot_requests)
     snapshot.tap()
     expect(personal.locator('#sky-lens-status')).to_contain_text('could not be verified')
     expect(personal.locator('#sky-lens-status')).not_to_contain_text('No close contact')
     expect(quiet).to_be_hidden()
     expect(contact_choice('Jupiter')).to_have_count(0)
     if hour==16:
      expect(overview.get_by_role('button')).to_have_count(1)
      expect(contact_choice('Moon')).to_have_attribute('aria-pressed','true')
      expect(personal.locator('#sky-lens-interpretation')).to_contain_text('setting them out feels almost restful')
     else:
      expect(overview).to_be_hidden()
      expect(personal.locator('#sky-lens-layout')).to_be_hidden()
     assert len(snapshot_requests)==before+1
     page.keyboard.press('Escape')
     expect(snapshot).to_be_focused()
    page.unroute('**/api/living-sky',damaged_jupiter_contact)
   page.clock.set_fixed_time(datetime(2000,1,10,4,tzinfo=timezone.utc))
   snapshot.tap()
   expect(contact_choice('Moon')).to_have_attribute('aria-pressed','true')
   expect(overview.get_by_role('button')).to_have_count(1)
   expect(personal.locator('#sky-lens-interpretation')).to_contain_text('a few quiet minutes')
   expect(contact_choice('Jupiter')).to_have_count(0)
   page.get_by_role('button',name='Close Sky Lens').tap()
   if w==834:
    # Hold both new readings while switching to another profile and sky instant.
    page.clock.set_fixed_time(datetime(2000,4,30,20,tzinfo=timezone.utc))
    page.evaluate("""() => {
      const send=window.fetch;
      window.fetch=async (...args)=>{
        const result=await send(...args);
        if(args[0]!=='/api/living-sky')return result;
        return await new Promise(resolve=>{window.releaseSnapshot=()=>resolve(result);});
      };
      window.restoreSnapshotFetch=()=>{window.fetch=send};
    }""")
    snapshot.tap()
    page.wait_for_function('typeof window.releaseSnapshot === "function"')
    expect(personal.locator('#sky-lens-status')).to_contain_text('Measuring contacts')
    expect(quiet).to_be_hidden()
    expect(save_reflection).to_be_hidden()
    expect(trace_anchor).to_be_hidden()
    page.keyboard.press('Escape')
    expect(snapshot).to_be_focused()
    page.clock.set_fixed_time(datetime(2000,1,1,12,tzinfo=timezone.utc))
    confirm_snapshot_profile('1996-05-18','Synthetic east')
    page.evaluate('window.restoreSnapshotFetch()')
    snapshot.tap()
    expect(personal.locator('#sky-lens-positions')).to_contain_text('Whole Sign house 4')
    expect(personal.locator('#sky-lens-interpretation')).to_contain_text('Clearing a crowded table')
    page.evaluate('window.releaseSnapshot()')
    expect(quiet).to_be_hidden()
    expect(together).to_be_hidden()
    expect(together.locator('#sky-lens-pair-passage')).to_be_empty()
    expect(contact_choice('Mars')).to_have_attribute('aria-pressed','true')
    expect(personal.locator('#sky-lens-positions')).to_contain_text('2000-01-01 12:00:00 UTC')
    expect(personal.locator('#sky-lens-interpretation')).to_contain_text('Clearing a crowded table')
    expect(personal.locator('#sky-lens-question')).to_contain_text('still felt like yours?')
    page.keyboard.press('Escape')
    confirm_snapshot_profile('1996-05-18','Synthetic quarter')
    snapshot.tap()
    expect(personal.locator('#sky-lens-measurements')).to_contain_text('0.145682°')
    expect(personal.locator('#sky-lens-status')).to_contain_text('Personal interpretation not yet available')
    expect(personal.locator('#sky-lens-reflection')).to_be_hidden()
    teaching=personal.locator('#sky-lens-teaching')
    teaching.locator('summary').tap()
    expect(teaching.locator('#sky-lens-teaching-note')).to_contain_text('Rushing to finish a repair')
    expect(teaching).to_contain_text('measurements above show the natal Sun’s sign and house when available')
    page.keyboard.press('Escape')
    page.clock.set_fixed_time(datetime(2000,4,30,20,tzinfo=timezone.utc))
    before=len(snapshot_requests)
    snapshot.tap()
    expect(contact_choice('Mars')).to_have_attribute('aria-pressed','true')
    teaching.locator('summary').tap()
    expect(teaching.locator('#sky-lens-teaching-note')).to_contain_text('making the first cut')
    choose_contact('Moon')
    expect(teaching.locator('#sky-lens-teaching-note')).to_be_hidden()
    teaching.locator('summary').tap()
    expect(teaching.locator('#sky-lens-teaching-note')).to_contain_text('small opening')
    assert len(snapshot_requests)==before+1
    page.keyboard.press('Escape')
    def mismatched_teaching_chart(route):
     result=route.fetch()
     data=result.json()
     data['evidence']['source']['coordinates']['longitude']=180
     route.fulfill(response=result,json=data)
    page.route('**/api/living-sky',mismatched_teaching_chart)
    snapshot.tap()
    expect(personal.locator('#sky-lens-status')).to_contain_text('could not be verified')
    expect(overview).to_be_hidden()
    expect(teaching).to_be_hidden()
    expect(teaching.locator('#sky-lens-teaching-note')).to_be_empty()
    page.keyboard.press('Escape')
    page.unroute('**/api/living-sky',mismatched_teaching_chart)
    page.clock.set_fixed_time(datetime(2000,1,1,12,tzinfo=timezone.utc))
    confirm_snapshot_profile('2003-04-10')
    snapshot.tap()
    expect(personal.locator('#sky-lens-status')).to_contain_text('No close contact in this snapshot')
    expect(overview).to_be_hidden()
    expect(personal.locator('#sky-lens-layout')).to_be_hidden()
    expect(teaching).to_be_hidden()
    page.keyboard.press('Escape')
   # Direct ephemeris fixture for simultaneous Moon–Sun square and lunar return.
   page.clock.set_fixed_time(datetime(2000,1,15,13,tzinfo=timezone.utc))
   confirm_snapshot_profile('1996-01-27')
   select.select_option('placement-mars')
   snapshot.scroll_into_view_if_needed()
   lunar_classic=[page.url,page.locator('#content').evaluate('e=>e.scrollTop'),wheel.evaluate('e=>e.toDataURL()')]
   before=len(snapshot_requests)
   snapshot.tap()
   moon_sun=contact_choice('Moon')
   moon_moon=overview.get_by_role('button',name='Moon conjunction natal Moon Orb 0.045787°')
   expect(moon_sun).to_have_accessible_name('Moon square natal Sun Orb 0.323715°')
   expect(moon_sun).to_have_attribute('aria-pressed','true')
   expect(trace_anchor).to_have_text('Trace natal Sun in your chart')
   expect(moon_moon).to_have_attribute('aria-pressed','false')
   expect(faster.get_by_role('button',name=re.compile('^Moon '))).to_have_count(2)
   assert overview.evaluate('e=>e.scrollWidth<=e.clientWidth+1')
   assert personal.evaluate('e=>e.scrollWidth<=e.clientWidth+1')
   if w==834:
    page.keyboard.press('Tab')
    expect(moon_sun).to_be_focused()
    page.keyboard.press('Tab')
    expect(moon_moon).to_be_focused()
    page.keyboard.press('Enter')
   else: moon_moon.tap()
   expect(moon_moon).to_have_attribute('aria-pressed','true')
   expect(trace_anchor).to_have_text('Trace natal Moon in your chart')
   expect(moon_sun).to_have_attribute('aria-pressed','false')
   expect(personal.get_by_role('button',name='Moon conjunction Moon')).to_be_visible()
   expect(personal.locator('#sky-lens-fixed-label')).to_have_text('Fixed Moon')
   expect(personal.locator('#sky-lens-positions')).to_contain_text('Fixed natal Moon · 1996-01-27 12:00:00 UTC')
   expect(personal.locator('#sky-lens-positions')).to_contain_text('37.200164° · Taurus · Whole Sign house 1')
   expect(personal.locator('#sky-lens-positions')).to_contain_text('37.154377°')
   expect(personal.locator('#sky-lens-measurements')).to_contain_text('Orb from conjunction (0°)')
   expect(personal.locator('#sky-lens-measurements')).not_to_contain_text('Motion phase')
   expect(personal.locator('#sky-lens-reflection')).to_be_visible()
   expect(personal.locator('#sky-lens-interpretation')).to_contain_text('A Taurus Moon in the first house')
   expect(personal.locator('#sky-lens-question')).to_contain_text('enter a room')
   expect(personal.locator('#sky-lens-teaching')).to_be_hidden()
   line=personal.locator('#sky-lens-contact')
   for axis,fn,offset in [('x',math.sin,1),('y',math.cos,-1)]:
    for endpoint,radius,lon in [(1,180,37.20016370673321),(2,244,37.15437703826099)]:
     assert abs(float(line.get_attribute(axis+str(endpoint)))-(300+offset*radius*fn(math.radians(lon))))<.0001
   moon_file,moon_export=save_current_reflection()
   for expected in ['Fixed natal Moon','37.200164°','37.154377°','0.045787°','2000-01-15 13:00:00 UTC']:
    assert expected in moon_export
   assert all(text not in moon_export for text in ['Fixed natal Sun','Motion phase','1996-01-27'])
   for field in ['interpretation','question']:
    assert personal.locator('#sky-lens-'+field).text_content() in moon_export
   choose_contact('Moon')
   expect(personal.locator('#sky-lens-interpretation')).to_be_empty()
   expect(personal.locator('#sky-lens-fixed-label')).to_have_text('Fixed Sun')
   expect(personal.locator('#sky-lens-measurements')).to_contain_text('Motion phase')
   expect(personal.locator('#sky-lens-teaching').locator('summary')).to_be_visible()
   expect(together).to_be_hidden()
   _,general_export=save_current_reflection()
   assert 'General symbolism' in general_export and 'Fixed natal Sun' in general_export
   assert personal.locator('#sky-lens-teaching-note').text_content() in general_export
   assert 'Symbolic reflection' not in general_export and 'Optional reflection question' not in general_export
   assert len(snapshot_requests)==before+1
   if w==834: page.keyboard.press('Escape')
   else: personal.get_by_role('button',name='Close Sky Lens').tap()
   expect(snapshot).to_be_focused()
   expect(select).to_have_value('placement-mars')
   assert [page.url,page.locator('#content').evaluate('e=>e.scrollTop'),wheel.evaluate('e=>e.toDataURL()')]==lunar_classic
   expect(trace_anchor).to_be_hidden()
   expect(save_reflection).to_be_hidden()
   if w==834:
    standalone_file=moon_file.with_suffix('.html')
    standalone_file.write_bytes(moon_file.read_bytes())
    standalone=browser.new_page(viewport={'width':390,'height':844})
    requests=[]
    standalone.on('request',lambda req:requests.append(req.url) if not req.url.startswith('file:') else None)
    standalone.goto(standalone_file.as_uri(),wait_until='networkidle')
    expect(standalone.get_by_role('heading',name='Celestial Architecture · Living Sky reflection')).to_be_visible()
    assert standalone.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
    standalone.emulate_media(media='print')
    pdf=standalone.pdf(format='A4')
    assert pdf.startswith(b'%PDF') and len(re.findall(rb'/Type\s*/Page\b',pdf))==1
    if shutil.which('pdftotext'):
     text=subprocess.run(['pdftotext','-','-'],input=pdf,capture_output=True,check=True).stdout.decode()
     for expected in ['Measured evidence','Symbolic reflection','Optional reflection question','enter a room']:
      assert expected in text
    assert not requests
    standalone.close()
   # First trace enters #chronosphere from Chart. The second stays on #chronosphere,
   # where the normal close handler would otherwise replace the destination focus.
   assert page.url.endswith('#natal-chart')
   for target,placement,evidence_text in [
    ('Sun','Sun in Aquarius · House 10','6.8° in Aquarius · House 10'),
    ('Moon','Moon in Taurus · House 1','7.2° in Taurus · House 1')]:
    before_snapshots=len(snapshot_requests)
    before_natal=len(calls)
    snapshot.scroll_into_view_if_needed()
    if w==834: snapshot.press('Enter')
    else: snapshot.tap()
    if target=='Moon':
     if w==834: moon_moon.press('Enter')
     else: moon_moon.tap()
    expect(trace_anchor).to_have_text('Trace natal '+target+' in your chart')
    expect(trace_anchor).to_be_visible()
    assert personal.evaluate('el=>el.scrollWidth<=el.clientWidth+1')
    if w==834: trace_anchor.press('Enter')
    else: trace_anchor.tap()
    expect(personal).to_be_hidden()
    expect(trace_anchor).to_be_hidden()
    assert page.url.endswith('#chronosphere')
    expect(select).to_have_value('placement-'+target.lower())
    expect(page.locator('[data-chronosphere-selection]')).to_contain_text(placement)
    expect(heading).to_have_text(placement)
    expect(heading).to_be_focused()
    expect(detail).to_contain_text(evidence_text)
    expect(page.locator('#return-to-chart-reading')).to_be_hidden()
    assert len(snapshot_requests)==before_snapshots+1 and len(calls)==before_natal
   if w==834:
    for damage in ['missing','source']:
     def damaged_lunar_return(route):
      result=route.fetch()
      data=result.json()
      if damage=='missing': del data['lunarReturn']
      else: data['lunarReturn']['evidence']['source']['timeZone']='Europe/Paris'
      route.fulfill(response=result,json=data)
     page.route('**/api/living-sky',damaged_lunar_return)
     snapshot.tap()
     expect(personal.locator('#sky-lens-status')).to_contain_text('Some contact evidence could not be verified')
     expect(moon_moon).to_have_count(0)
     expect(trace_anchor).to_have_text('Trace natal Sun in your chart')
     expect(moon_sun).to_have_attribute('aria-pressed','true')
     page.keyboard.press('Escape')
     page.unroute('**/api/living-sky',damaged_lunar_return)
    page.clock.set_fixed_time(datetime(2000,1,15,14,15,tzinfo=timezone.utc))
    snapshot.tap()
    expect(overview.get_by_role('button')).to_have_count(1)
    expect(overview.get_by_role('button',name='Moon conjunction natal Moon Orb 0.682803°')).to_have_attribute('aria-pressed','true')
    expect(personal.locator('#sky-lens-teaching')).to_be_hidden()
    expect(personal.locator('#sky-lens-interpretation')).to_contain_text('familiar pace')
    page.keyboard.press('Escape')
    def stale_citation(route):
     result=route.fetch()
     data=result.json()
     data['lunarReturnReflection']['evidence']['moving']['instantUtc']='2000-01-15T13:00:00.000Z'
     route.fulfill(response=result,json=data)
    page.route('**/api/living-sky',stale_citation)
    snapshot.tap()
    expect(personal.locator('#sky-lens-status')).to_contain_text('No reviewed personal interpretation')
    expect(personal.locator('#sky-lens-reflection')).to_be_hidden()
    teaching=personal.locator('#sky-lens-teaching')
    teaching.locator('summary').press('Enter')
    expect(teaching).to_contain_text('natal Moon’s sign')
    expect(teaching).to_contain_text('ways of finding comfort')
    expect(personal.locator('#sky-lens-question')).to_be_empty()
    page.keyboard.press('Escape')
    page.unroute('**/api/living-sky',stale_citation)
    page.clock.set_fixed_time(datetime(2000,1,15,10,tzinfo=timezone.utc))
    snapshot.tap()
    expect(personal.locator('#sky-lens-status')).to_contain_text('No close contact in this snapshot')
    expect(overview).to_be_hidden()
    page.keyboard.press('Escape')
    page.clock.set_fixed_time(datetime(2000,1,15,14,15,tzinfo=timezone.utc))
    confirm_snapshot_profile('1996-01-27','Synthetic east')
    snapshot.tap()
    expect(personal.locator('#sky-lens-positions')).to_contain_text('Whole Sign house 7')
    expect(personal.locator('#sky-lens-interpretation')).to_contain_text('standing at the counter together')
    page.keyboard.press('Escape')
    confirm_snapshot_profile('1996-01-27','Synthetic eighth')
    snapshot.tap()
    expect(personal.locator('#sky-lens-positions')).to_contain_text('Whole Sign house 12')
    expect(personal.locator('#sky-lens-interpretation')).to_be_empty()
    teaching.locator('summary').tap()
    expect(teaching).to_contain_text('general symbolism, not a personalized reading')
    expect(teaching).to_contain_text('A lunar return is a conjunction')
    page.keyboard.press('Escape')
   # Only birthplace longitude changes. Switch between the two actual Moon targets.
   page.clock.set_fixed_time(datetime(2000,1,15,13,tzinfo=timezone.utc))
   for place,house,scene,question in [
    ('Synthetic west',4,'unpacking in a new place','unpack first'),
    ('Synthetic quarter',10,'key to a community hall','put your name to')]:
    confirm_snapshot_profile('1996-01-27',place)
    select.select_option('placement-mars')
    snapshot.scroll_into_view_if_needed()
    classic=[page.url,page.locator('#content').evaluate('e=>e.scrollTop'),wheel.evaluate('e=>e.toDataURL()')]
    before=len(snapshot_requests)
    if w==834: snapshot.press('Enter')
    else: snapshot.tap()
    expect(moon_sun).to_have_attribute('aria-pressed','true')
    if w==834: moon_moon.press('Enter')
    else: moon_moon.tap()
    expect(moon_moon).to_have_attribute('aria-pressed','true')
    expect(personal.locator('#sky-lens-positions')).to_contain_text('37.200164° · Taurus · Whole Sign house '+str(house))
    expect(personal.locator('#sky-lens-interpretation')).to_contain_text(scene)
    expect(personal.locator('#sky-lens-question')).to_contain_text(question)
    expect(personal.locator('#sky-lens-teaching')).to_be_hidden()
    choose_contact('Moon')
    expect(personal.locator('#sky-lens-fixed-label')).to_have_text('Fixed Sun')
    expect(personal.locator('#sky-lens-interpretation')).to_be_empty()
    assert len(snapshot_requests)==before+1
    if w==834: page.keyboard.press('Escape')
    else: personal.get_by_role('button',name='Close Sky Lens').tap()
    expect(snapshot).to_be_focused()
    expect(select).to_have_value('placement-mars')
    assert [page.url,page.locator('#content').evaluate('e=>e.scrollTop'),wheel.evaluate('e=>e.toDataURL()')]==classic
   for date,instant,place,placement,orb,excerpt,question in [
    ('1995-01-07',datetime(2001,1,29,12,tzinfo=timezone.utc),'Synthetic west','Aries · Whole Sign house 4','0.095141°','first bag','help you settle'),
    ('1995-04-07',datetime(2001,1,9,4,tzinfo=timezone.utc),'Synthetic quarter','Cancer · Whole Sign house 10','0.188447°','first shift','anyone in your role')]:
    page.clock.set_fixed_time(instant)
    confirm_snapshot_profile(date,place)
    select.select_option('placement-mars')
    snapshot.scroll_into_view_if_needed()
    classic=[page.url,page.locator('#content').evaluate('e=>e.scrollTop'),wheel.evaluate('e=>e.toDataURL()')]
    before=len(snapshot_requests)
    if w==834: snapshot.press('Enter')
    else: snapshot.tap()
    selected=overview.get_by_role('button',name='Moon conjunction natal Moon Orb '+orb)
    if w==834: selected.press('Enter')
    else: selected.tap()
    expect(selected).to_have_attribute('aria-pressed','true')
    expect(overview.locator('button[aria-pressed="true"]')).to_have_count(1)
    expect(personal.locator('#sky-lens-positions')).to_contain_text(placement)
    expect(personal.locator('#sky-lens-interpretation')).to_contain_text(excerpt)
    expect(personal.locator('#sky-lens-question')).to_contain_text(question)
    expect(personal.locator('#sky-lens-teaching')).to_be_hidden()
    assert len(snapshot_requests)==before+1
    if w==834: page.keyboard.press('Escape')
    else: personal.get_by_role('button',name='Close Sky Lens').tap()
    expect(snapshot).to_be_focused()
    expect(select).to_have_value('placement-mars')
    assert [page.url,page.locator('#content').evaluate('e=>e.scrollTop'),wheel.evaluate('e=>e.toDataURL()')]==classic
   date,instant,sign,excerpt={
    390:('1995-01-07',datetime(2001,1,29,12,tzinfo=timezone.utc),'Aries','read one line'),
    834:('1995-03-08',datetime(2001,1,7,0,tzinfo=timezone.utc),'Gemini','second sentence'),
    1194:('1995-04-07',datetime(2001,1,9,4,tzinfo=timezone.utc),'Cancer','whose kitchen')
   }[w]
   page.clock.set_fixed_time(instant)
   confirm_snapshot_profile(date)
   before=len(snapshot_requests)
   snapshot.tap()
   expect(personal.locator('#sky-lens-positions')).to_contain_text(sign+' · Whole Sign house 1')
   expect(personal.locator('#sky-lens-interpretation')).to_contain_text(excerpt)
   expect(personal.locator('#sky-lens-question')).to_contain_text('?')
   expect(personal.locator('#sky-lens-teaching')).to_be_hidden()
   assert len(snapshot_requests)==before+1
   personal.get_by_role('button',name='Close Sky Lens').tap()
   expect(snapshot).to_be_focused()
   date,instant,place,placement,orb,excerpt={
    390:('1995-01-07',datetime(2001,1,29,12,tzinfo=timezone.utc),'Synthetic east','Aries · Whole Sign house 7','0.095141°','taking the hill'),
    834:('1995-03-08',datetime(2001,1,7,0,tzinfo=timezone.utc),'Synthetic quarter','Gemini · Whole Sign house 10','0.136927°','deadline has really moved'),
    1194:('1995-04-07',datetime(2001,1,9,4,tzinfo=timezone.utc),'Synthetic west','Cancer · Whole Sign house 4','0.188447°','leave the cups')
   }[w]
   page.clock.set_fixed_time(instant)
   confirm_snapshot_profile(date,place)
   select.select_option('placement-mars')
   snapshot.scroll_into_view_if_needed()
   classic=[page.url,page.locator('#content').evaluate('e=>e.scrollTop'),wheel.evaluate('e=>e.toDataURL()')]
   before=len(snapshot_requests)
   if w==834: snapshot.press('Enter')
   else: snapshot.tap()
   selected=overview.get_by_role('button',name='Moon conjunction natal Moon Orb '+orb)
   if w==834: selected.press('Enter')
   else: selected.tap()
   expect(selected).to_have_attribute('aria-pressed','true')
   expect(overview.locator('button[aria-pressed="true"]')).to_have_count(1)
   expect(personal.locator('#sky-lens-positions')).to_contain_text(placement)
   expect(personal.locator('#sky-lens-interpretation')).to_contain_text(excerpt)
   expect(personal.locator('#sky-lens-question')).to_contain_text('?')
   expect(personal.locator('#sky-lens-teaching')).to_be_hidden()
   assert len(snapshot_requests)==before+1
   if w==834: page.keyboard.press('Escape')
   else: personal.get_by_role('button',name='Close Sky Lens').tap()
   expect(snapshot).to_be_focused()
   expect(select).to_have_value('placement-mars')
   assert [page.url,page.locator('#content').evaluate('e=>e.scrollTop'),wheel.evaluate('e=>e.toDataURL()')]==classic
   page.get_by_role('link',name='Reading',exact=True).tap()
   expect(page.locator('#personal-natal-portrait')).not_to_contain_text('personal snapshot')
   if w==834:
    confirm_snapshot_profile('1996-05-18',approximate=True)
    expect(page.locator('#natal-summary')).to_contain_text('Birth time is approximate')
    before=len(snapshot_requests)
    snapshot.tap()
    expect(personal.locator('#sky-lens-status')).to_contain_text('requires a confirmed exact birth time')
    for control in [quiet,trace_anchor,save_reflection]:
     expect(control).to_be_hidden()
    page.keyboard.press('Escape')
    expect(snapshot).to_be_focused()
    assert len(snapshot_requests)==before
   # Exercise the wheel pilot with two calculated fictional charts. The
   # separate portrait and its downloadable report keep their base prose.
   for date,clock,sign,number,motive,connection in [
       ('1991-07-10','11:00','Cancer',10,'in their corner','aspect-moon-mars'),
       ('1996-09-10','07:00','Virgo',12,'name missing','aspect-mars-pluto')]:
    page.goto(origin+'#birth-details')
    page.reload()
    page.locator('#birth-entry-mode').tap()
    page.locator('#birth-date').fill(date)
    page.locator('#birth-time').fill(clock)
    page.locator('#birth-place').fill('Synthetic city')
    page.get_by_role('option',name='Synthetic city').tap()
    expect(page.locator('#natal-title')).to_have_text('Your natal chart',timeout=15000)
    menu=page.locator('#chronosphere-point')
    menu.select_option('placement-mars')
    page.locator('[data-chronosphere-open-detail]').tap()
    detail=page.locator('[data-chronosphere-detail]')
    expect(detail.locator('h5')).to_have_text(['Mars in Leo','Mars in the 11th House','Integrated interpretation'])
    paragraphs=detail.locator('.placement-narrative').all_inner_texts()
    assert len(paragraphs)==len(set(paragraphs))==5
    assert 'microphone' in paragraphs[3] and motive in paragraphs[3]
    assert 'Sun' not in detail.inner_text() and 'placement-sun' not in detail.inner_text()
    drawer=detail.locator('details')
    expect(drawer).to_have_js_property('open',False)
    drawer.locator('summary').tap()
    for citation in ['Mars in Leo, House 11 (placement-mars, house-11)',
                     f'Sun in {sign}, House {number} (placement-sun, house-{number})',
                     'Leo is traditionally ruled by the Sun','Measured aspects are shown separately']:
     expect(drawer).to_contain_text(citation)
    page.locator('[data-planet-next]').tap()
    expect(menu).to_have_value(connection)
    expect(detail.locator('.aspect-narrative')).to_have_count(4)
    expect(detail).to_contain_text('orb')
    expect(detail).not_to_contain_text('microphone')
    page.locator('[data-planet-return]').tap()
    expect(menu).to_have_value('placement-mars')
    expect(detail.locator('.placement-narrative')).to_have_text(paragraphs)
    expect(drawer).to_have_js_property('open',False)
    if w==834:
     page.locator('[data-chronosphere-play]').tap()
     page.locator('[data-chronosphere-play]').tap()
     expect(page.locator('[data-chronosphere-phase]')).to_have_text('Celestial Imprint')
     # The downloadable imprint stays flat even when the display opens tilted.
     tilted=page.locator('#chronosphere canvas').evaluate('el=>el.toDataURL()')
     page.locator('[data-flat]').tap()
     expect(page.locator('[data-flat]')).to_have_attribute('aria-pressed','true')
     rendered=page.locator('#chronosphere canvas').evaluate('el=>el.toDataURL("image/png")')
     assert rendered!=tilted
     page.locator('[data-view-reset]').tap()
     assert page.locator('#chronosphere canvas').evaluate('el=>el.toDataURL()')==tilted
     page.locator('#chronosphere-secondary summary').tap()
     with page.expect_download() as download:
      page.locator('[data-chronosphere-download]').tap()
     assert Path(download.value.path()).read_bytes()==b64decode(rendered.split(',',1)[1])
     page.get_by_role('link',name='Read / print report').tap()
     with page.expect_download() as report:
      page.get_by_role('button',name='Download report (HTML)').tap()
     html=unescape(Path(report.value.path()).read_text())
     assert 'Your confidence may energize a collective ambition' in html and 'microphone' not in html
     assert html.count('class="placement-narrative"')==30 and '<script' not in html
   print(f'{w}×{h}: both Mars group examples, optional evidence and measured return passed',flush=True)
   assert not errors,errors
   print(f'{w}×{h}: wheel-first, sample, known/unknown profile, save permission, auto-entry, stale B→A, portrait, signatures, Compass, update, deletion, Garden, sample and personal Sky Lens passed',flush=True)
   page.close()
  browser.close()
finally:
 server.terminate()
 server.wait(timeout=10)
