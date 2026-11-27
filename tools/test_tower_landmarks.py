import json,sys
from playwright.sync_api import sync_playwright
from test_support import test_options,launch_chromium
BASE,OUT=test_options('tower_landmarks');results=[];KEEP={'kittyarcade-kitty-tower-best-little':'500','kittyarcade-kitty-tower-best-challenge':'400','kitty-racing':'{"keep":true}','saved-art':'keep'}
def rec(name,ok,detail=''):results.append({'name':name,'ok':bool(ok),'detail':detail});print(('OK ' if ok else 'FAIL ')+name+(' '+str(detail) if detail else ''),flush=True)
def snap(p):return p.evaluate('__kittyTower.snapshot()')
def tick(p,seconds=.8):p.evaluate('s=>__kittyTower.advance(s)',seconds)
def fit(p,selector,w,h):
 b=p.locator(selector).bounding_box();return b and b['width']>=43.9 and b['height']>=43.9 and b['x']>=-.5 and b['y']>=-.5 and b['x']+b['width']<=w+.5 and b['y']+b['height']<=h+.5
def mode_exit(browser,engine):
 c=browser.new_context(viewport={'width':390,'height':844},has_touch=True,reduced_motion='reduce');c.add_init_script('localStorage.setItem("kittyArcadeMuted","1");localStorage.setItem("kittyarcade-kitty-tower-best-little","17");localStorage.setItem("kittyarcade-kitty-tower-best-challenge","14")');p=c.new_page();p.goto(BASE+'/kitty-tower/?test=1&clock=manual',wait_until='networkidle');p.locator('[data-mode=practice]').click();p.locator('#primary').click()
 for i in range(5):p.evaluate('__kittyTower.align(35)');p.locator('#drop').click();tick(p)
 p.locator('#secondary').click();rec(engine+' goal can return directly to all mode choices',p.locator('#modePicker').is_visible() and snap(p)['phase']=='ready' and p.locator('[data-mode]').count()==3)
 p.locator('[data-mode=challenge]').click();rec(engine+' original Challenge remains selectable without a reload',p.locator('#goalPicker').is_hidden());p.locator('#primary').click();p.locator('#pause').click();p.locator('#secondary').click();rec(engine+' Pause provides an exit from an endless Practice or challenge run',p.locator('#modePicker').is_visible() and snap(p)['phase']=='ready');p.locator('[data-mode=practice]').click();rec(engine+' changing modes preserves every separate best',p.locator('#best').inner_text()=='5' and p.evaluate('localStorage.getItem("kittyarcade-kitty-tower-best-little")')=='17' and p.evaluate('localStorage.getItem("kittyarcade-kitty-tower-best-challenge")')=='14');c.close()
with sync_playwright() as pw:
 for engine in ['chromium','webkit']:
  browser=launch_chromium(pw) if engine=='chromium' else pw.webkit.launch()
  for w,h in [(375,667),(390,844),(667,375),(844,390),(768,1024),(1440,900)]:
   c=browser.new_context(viewport={'width':w,'height':h},has_touch=True,device_scale_factor=2,reduced_motion='reduce');c.add_init_script('if(!sessionStorage.seed){'+''.join('localStorage.setItem('+json.dumps(k)+','+json.dumps(v)+');' for k,v in {**KEEP,'kittyArcadeMuted':'1'}.items())+'sessionStorage.seed="1";}');p=c.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.on('response',lambda r:errors.append(str(r.status)+' '+r.url) if r.status>=400 else None);natural=w==390;p.goto(BASE+'/kitty-tower/?test=1'+('' if natural else '&clock=manual'),wait_until='networkidle');tag=f'{engine} {w}x{h}'
   rec(tag+' original default and mode records remain',snap(p)['mode']=='little' and p.locator('#best').inner_text()=='500');p.locator('[data-mode=practice]').click();p.locator('[data-goal="5"]').click()
   for sel in ['[data-mode=practice]','[data-mode=little]','[data-mode=challenge]','[data-goal="5"]','[data-goal="10"]','[data-goal="20"]','#primary']:rec(tag+' pictured start target fits '+sel,fit(p,sel,w,h))
   p.screenshot(path=str(OUT/f'{engine}-{w}x{h}-ideas.png'));p.locator('#primary').click()
   for sel in ['#drop','#restart','#pause','nav a','[data-sfx-toggle]']:rec(tag+' play target fits '+sel,fit(p,sel,w,h))
   for floor in range(1,6):
    if not natural:p.evaluate('__kittyTower.align(45)')
    p.locator('#drop').click()
    if natural:p.wait_for_function('(n)=>__kittyTower.snapshot().floor===n',arg=floor,timeout=6000)
    else:tick(p)
   rec(tag+' five real drops retain full width',snap(p)['floor']==5 and snap(p)['top']['w']==258);rec(tag+' Practice has no misleading cut-off scraps',snap(p)['debris']==[])
   rec(tag+' pictured goal pauses without ending the tower',snap(p)['paused'] and p.locator('#primary').inner_text()=='Keep building' and p.evaluate('__kittyTower.goal().complete'))
   art=p.evaluate('__kittyTower.art()');rec(tag+' visible building transforms include actual windows and rooftop kitties',art['windows']>0 and art['balconies']>0 and art['flags']>0 and art['rooftopCats']>0,art)
   rec(tag+' goal and continue controls fit',fit(p,'#primary',w,h) and fit(p,'#secondary',w,h));p.screenshot(path=str(OUT/f'{engine}-{w}x{h}-treehouse.png'));p.locator('#primary').click()
   if natural:p.wait_for_function('__kittyTower.snapshot().phase==="moving"')
   else:tick(p,.4)
   p.locator('#game').focus();p.keyboard.press('Space')
   if natural:p.wait_for_function('__kittyTower.snapshot().floor===6',timeout=6000)
   else:tick(p)
   rec(tag+' Keep building and real Space add another floor without repeating the goal',snap(p)['floor']==6 and not snap(p)['paused'] and p.locator('#overlay').evaluate('e=>e.classList.contains("hidden")'));p.screenshot(path=str(OUT/f'{engine}-{w}x{h}-building.png'))
   p.locator('#pause').click();before=snap(p);p.wait_for_timeout(120)
   if not natural:tick(p,2)
   rec(tag+' pause freezes the actual tower',snap(p)==before);p.locator('#primary').click()
   rec(tag+' Practice saves independently',p.evaluate('localStorage.getItem("kittyarcade-kitty-tower-best-practice")')=='6' and all(p.evaluate('(k)=>localStorage.getItem(k)',k)==v for k,v in KEEP.items()))
   rec(tag+' view and caches stay bounded',p.evaluate('document.documentElement.scrollHeight<=innerHeight+1&&document.documentElement.scrollWidth<=innerWidth+1') and art['bitmap']['width']*art['bitmap']['height']<=2000000 and art['cachedPixels']<=2000000)
   p.reload(wait_until='networkidle');p.locator('[data-mode=practice]').click();rec(tag+' best survives reload and all picture goals stay available',p.locator('#best').inner_text()=='6' and p.locator('[data-goal]').count()==3);rec(tag+' no runtime errors or missing assets',not errors,errors);c.close()
  # Both higher pictured goals use real Drop/land transitions with the existing manual test clock.
  c=browser.new_context(viewport={'width':1280,'height':900},device_scale_factor=2,reduced_motion='reduce');p=c.new_page();p.goto(BASE+'/kitty-tower/?test=1&clock=manual',wait_until='networkidle')
  for goal in [10,20]:
   p.locator('[data-mode=practice]').click();p.locator('[data-goal="'+str(goal)+'"]').click();p.locator('#primary').click()
   for floor in range(goal):p.evaluate('__kittyTower.align(40)');p.locator('#drop').click();tick(p)
   rec(engine+' higher pictured goal '+str(goal),snap(p)['floor']==goal and snap(p)['paused'] and p.evaluate('__kittyTower.goal().complete'));p.screenshot(path=str(OUT/f'{engine}-goal-{goal}.png'));p.reload(wait_until='networkidle')
  c.close();mode_exit(browser,engine);browser.close()
(OUT/'results.json').write_text(json.dumps(results,indent=2)+'\n');print(f'{sum(r["ok"] for r in results)}/{len(results)} Tower landmark checks passed');sys.exit(0 if all(r['ok'] for r in results) else 1)
