from pathlib import Path
from subprocess import Popen
from playwright.sync_api import sync_playwright, expect
from urllib.request import urlopen
import time, os
root=Path(__file__).resolve().parents[1]
origin='http://127.0.0.1:4179/'
server=Popen(['node','server.js'],cwd=root,env={**os.environ,'PORT':'4179'})
try:
 for i in range(60):
  try:
   if urlopen(origin,timeout=1).status==200: break
  except Exception:time.sleep(.2)
 else: raise RuntimeError('Server unavailable')
 with sync_playwright() as p:
  browser=p.chromium.launch()
  for w,h in [(834,1194),(390,844)]:
   page=browser.new_page(viewport={'width':w,'height':h},has_touch=True,is_mobile=True)
   errors=[];calls=[]
   page.on('pageerror',lambda e:errors.append(str(e)))
   page.on('request',lambda req:calls.append(req.post_data or '') if '/api/' in req.url and req.method=='POST' else None)
   page.route('**/*',lambda route:route.continue_() if route.request.url.startswith(origin) else route.abort())
   page.goto(origin)
   assert not errors,errors
   page.get_by_role('button',name='Open saved birth profiles').tap()
   expect(page.locator('#birth-profile-list')).to_contain_text('No saved profiles')
   expect(page.locator('#birth-profile-save')).to_be_hidden()
   page.locator('#birth-entry-mode').tap()
   page.locator('#birth-date').fill('1979-09-12')
   page.locator('#birth-time-unknown').check()
   page.locator('#birth-use-zone').tap()
   page.locator('#birth-zone').fill('UTC')
   page.locator('#birth-submit').tap()
   expect(page.locator('#review-time')).to_contain_text('Unknown',timeout=10000)
   page.locator('#birth-confirm').tap()
   expect(page.locator('#natal-title')).to_have_text('Your natal chart',timeout=15000)
   page.locator('#chart-save-birth-profile').tap()
   expect(page.locator('#birth-profile-save')).to_be_visible()
   page.locator('#birth-profile-name').fill('Synthetic unknown')
   page.locator('#birth-profile-add').tap()
   expect(page.locator('#birth-profile-status')).to_contain_text('permission')
   page.locator('#birth-profile-consent').check()
   page.locator('#birth-profile-add').tap()
   expect(page.locator('#birth-profile-status')).to_contain_text('Profile saved')
   expect(page.locator('#birth-profile-list')).to_contain_text('Synthetic unknown')
   assert not any('Synthetic unknown' in a for a in calls)
   page.reload()
   page.locator('#birth-profile-library summary').tap()
   expect(page.locator('#birth-profile-list')).to_contain_text('Synthetic unknown')
   before=len(calls)
   page.get_by_role('button',name='Load profile: Synthetic unknown').tap()
   expect(page.locator('#birth-date')).to_have_value('1979-09-12')
   expect(page.locator('#birth-time-unknown')).to_be_checked()
   expect(page.locator('#birth-zone')).to_have_value('UTC')
   assert len(calls)==before
   page.locator('#birth-submit').tap()
   expect(page.locator('#review-time')).to_contain_text('Unknown',timeout=10000)
   page.locator('#birth-confirm').tap()
   expect(page.locator('#natal-title')).to_have_text('Your natal chart',timeout=15000)
   page.locator('#chart-save-birth-profile').tap()
   assert page.locator('#birth-profile-update').is_visible()
   page.locator('#birth-profile-name').fill('Renamed')
   page.locator('#birth-profile-consent').check()
   page.once('dialog',lambda dialog:dialog.accept())
   page.locator('#birth-profile-update').tap()
   expect(page.locator('#birth-profile-list')).to_contain_text('Renamed')
   expect(page.locator('#birth-profile-count')).to_have_text('(1)')
   page.once('dialog',lambda dialog:dialog.accept())
   page.get_by_role('button',name='Delete profile: Renamed').tap()
   expect(page.locator('#birth-profile-list')).to_contain_text('No saved profiles')
   assert page.evaluate("localStorage.getItem('celestial-architecture.birth-profiles.v1')") is None
   assert not errors,errors
   print(f'{w}×{h}: permission, save, reload, no network on load, update, delete passed',flush=True)
   page.close()
  browser.close()
finally:
 server.terminate()
 server.wait(timeout=10)
