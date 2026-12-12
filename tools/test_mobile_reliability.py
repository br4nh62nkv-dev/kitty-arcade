"""Rotate real pages, check navigation/storage, and exercise interruption events.

Synthetic pagehide/pageshow tests cover our handlers, not physical iOS behavior.
"""
import json,sys
from pathlib import Path
from playwright.sync_api import sync_playwright,TimeoutError
from test_support import test_options,launch_chromium
from check_layout_fit import PAGES,start
BASE,OUT=test_options('mobile_reliability');results=[];rows=[]
SAVES={'kittyArcadeMuted':'1','kittyarcade-favorites':'["tower","color"]','mobile-unrelated':'keep','kittyarcade-kitty-tower-best-little':'42','kitty-racing':'{"garage":{"version":99},"keep":"future"}'}
def check(name,ok,detail=None):
 results.append(bool(ok));print(('PASS ' if ok else 'FAIL ')+name+(' '+str(detail) if not ok else ''),flush=True)
FIT='''()=>{const visible=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=='hidden'};return {x:document.documentElement.scrollWidth-innerWidth,y:document.documentElement.scrollHeight-innerHeight,canvases:[...document.querySelectorAll('canvas')].filter(visible).map(e=>{const r=e.getBoundingClientRect();return {id:e.id,w:r.width,h:r.height,x:r.x,y:r.y}})}}'''
with sync_playwright() as pw:
 for engine in ['chromium','webkit']:
  browser=launch_chromium(pw) if engine=='chromium' else pw.webkit.launch()
  for gid,path in PAGES:
   c=browser.new_context(viewport={'width':375,'height':667},has_touch=True,device_scale_factor=2)
   p=c.new_page();errors=[];missing=[];p.on('pageerror',lambda e:errors.append(str(e)));p.on('response',lambda r:missing.append(r.url) if r.status>=400 else None)
   p.goto(BASE+'/');p.evaluate('(s)=>{for(const k in s)localStorage.setItem(k,s[k])}',SAVES)
   p.goto(BASE+path);p.wait_for_timeout(100)
   if p.locator('#rotateOk').is_visible():p.locator('#rotateOk').tap()
   if gid=='wheres':
    p.locator('#play').tap()
    p.wait_for_function('document.getElementById("overlay").classList.contains("hidden")')
   else:start(p)
   for w,h in [(375,667),(667,375),(768,1024),(1024,768),(1440,1000),(375,667)]:
    p.set_viewport_size({'width':w,'height':h})
    # Wait for the browser's resize event and responsive reflow, retaining
    # the same fit assertion if a page does not settle within three seconds.
    try:p.wait_for_function('(home)=>document.documentElement.scrollWidth<=innerWidth+1&&(home||document.documentElement.scrollHeight<=innerHeight+1)',arg=gid=='home',timeout=3000)
    except TimeoutError:pass
    r=p.evaluate(FIT);rows.append({'engine':engine,'game':gid,'width':w,'height':h,**r})
    check(f'{engine} {gid} {w}x{h} rotation fits',r['x']<=1 and (gid=='home' or r['y']<=1),r)
    if gid in ['memory','tower','builder'] and (w,h) in [(1440,1000),(375,667)]:p.screenshot(path=str(OUT/f'{engine}-{gid}-{w}.jpg'),type='jpeg',quality=70)
   if gid!='home':
    home=p.locator('a.ka-home,a.home-link,a.back[href*=index],a[href="../index.html"]').first
    check(f'{engine} {gid} Home target is touch sized',home.evaluate('(e)=>{const r=e.getBoundingClientRect();return r.width>=44&&r.height>=44}'))
    home.tap();p.wait_for_url('**/index.html');p.go_back();p.wait_for_load_state('load');p.wait_for_timeout(100)
    check(f'{engine} {gid} Back returns to game',p.url.startswith(BASE+path))
   check(f'{engine} {gid} saved bytes survive rotation/navigation',p.evaluate('(s)=>Object.keys(s).every(k=>localStorage.getItem(k)===s[k])',SAVES))
   check(f'{engine} {gid} no script or missing asset errors',not errors and not missing,[errors,missing]);c.close()
  # All Memory levels retain the same deck/matches while the board reflows.
  c=browser.new_context(viewport={'width':375,'height':667},has_touch=True);p=c.new_page();p.goto(BASE+'/kitty-memory/')
  for pairs in [4,6,10]:
   p.evaluate('(n)=>__kittyMemory.newGame(n)',pairs)
   check(f'{engine} Memory {pairs} pairs conceals unturned pictures',p.locator('.front').evaluate_all('(els)=>els.every(e=>getComputedStyle(e).opacity==="0")'))
   cards=p.evaluate('__kittyMemory.getCards()');indices=[i for i,v in enumerate(cards) if v['face']==cards[0]['face']]
   for i in indices:p.locator('.card').nth(i).tap()
   check(f'{engine} Memory {pairs} pairs reveals only the matched pair',p.locator('.front').evaluate_all('(els)=>els.filter(e=>getComputedStyle(e).opacity==="1").length')==2)
   for w,h in [(375,667),(667,375),(768,1024),(1024,768)]:
    p.set_viewport_size({'width':w,'height':h})
    try:p.wait_for_function("[...document.querySelectorAll('.card')].every(e=>{const r=e.getBoundingClientRect();return r.width>=44&&r.height>=44&&r.top>=0&&r.left>=0&&r.bottom<=innerHeight&&r.right<=innerWidth})",timeout=3000)
    except TimeoutError:pass
    check(f'{engine} Memory {pairs} pairs {w}x{h} cards and match survive',p.evaluate('__kittyMemory.getMatches()')==1 and p.evaluate('__kittyMemory.getCards().map(c=>c.face)')==[v['face'] for v in cards])
    check(f'{engine} Memory {pairs} pairs {w}x{h} fits with usable cards',p.evaluate("document.documentElement.scrollHeight<=innerHeight+1&&document.documentElement.scrollWidth<=innerWidth+1&&[...document.querySelectorAll('.card')].every(e=>{const r=e.getBoundingClientRect();return r.width>=44&&r.height>=44&&r.top>=0&&r.left>=0&&r.bottom<=innerHeight&&r.right<=innerWidth})"))
  c.close()
  # Shared games keep exact state and require deliberate Resume after leaving.
  for route in ['kitty-car-wash','kitty-balloon-pop']:
   # Use the public Pause label to avoid depending on model test hooks.
   c=browser.new_context(viewport={'width':390,'height':844},has_touch=True);p=c.new_page();p.goto(BASE+'/'+route+'/');p.wait_for_timeout(150)
   for event in ['pagehide','pageshow']:
    p.evaluate('(event)=>window.dispatchEvent(new PageTransitionEvent(event,{persisted:true}))',event)
    check(f'{engine} {route} {event} waits for Resume',p.locator('#pause').inner_text()=='Resume')
    p.locator('#pause').tap();check(f'{engine} {route} deliberate resume works',p.locator('#pause').inner_text()=='Pause')
   c.close()
  # Actual Classic engine holds game position on page lifecycle events.
  c=browser.new_context();p=c.new_page();p.goto(BASE+'/classic-pong/');p.get_by_role('button',name='Start',exact=True).click()
  for event in ['pagehide','pageshow']:
   p.evaluate('(event)=>window.dispatchEvent(new PageTransitionEvent(event,{persisted:true}))',event)
   check(f'{engine} Classic {event} pauses',p.locator('#overlay').get_by_role('button',name='Resume',exact=True).is_visible())
   p.locator('#overlay').get_by_role('button',name='Resume',exact=True).click()
  c.close()
  c=browser.new_context(viewport={'width':390,'height':844});p=c.new_page();p.goto(BASE+'/kitty-racing/');p.locator('#start').click();p.wait_for_function('__kittyRacing.snapshot().state==="running"')
  for event in ['pagehide','pageshow']:
   p.evaluate('(event)=>window.dispatchEvent(new PageTransitionEvent(event,{persisted:true}))',event)
   distance=p.evaluate('__kittyRacing.snapshot().distance');p.wait_for_timeout(250)
   check(f'{engine} Racing {event} freezes distance',p.evaluate('__kittyRacing.snapshot().state')=='paused' and p.evaluate('__kittyRacing.snapshot().distance')==distance)
   p.locator('#resume').click()
  c.close();browser.close()
(OUT/'rotation-results.json').write_text(json.dumps(rows,indent=1))
(OUT/'summary.json').write_text(json.dumps({'passed':sum(results),'total':len(results)},indent=2))
print(f'{sum(results)}/{len(results)} mobile reliability checks passed');sys.exit(0 if all(results) else 1)
