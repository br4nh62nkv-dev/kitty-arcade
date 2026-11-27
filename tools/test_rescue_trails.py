import json,sys
from playwright.sync_api import sync_playwright
from test_support import test_options,launch_chromium
BASE,OUT=test_options('rescue_trails');results=[];KEY='kittyarcade-kitty-rescue-v1';SEED='{"version":1,"completed":12,"selected":0}';KEEP={'unrelated-art':'keep','kitty-racing':'{"keep":true}'}
def rec(n,ok,d=''):results.append({'name':n,'ok':bool(ok),'detail':d});print(('OK ' if ok else 'FAIL ')+n+(' '+str(d) if d else ''),flush=True)
def snap(p):return p.evaluate('KittyRescue.snapshot()')
def xy(p,q):return p.evaluate('q=>KittyRescue.screen(q.x,q.y)',q)
def stroke(p,points):
 q=xy(p,points[0]);p.mouse.move(q['x'],q['y']);p.mouse.down()
 for q in points[1:]:v=xy(p,q);p.mouse.move(v['x'],v['y'],steps=4)
 p.mouse.up()
def tap(p,q):v=xy(p,q);p.touchscreen.tap(v['x'],v['y'])
def run(browser,engine,w,h):
 c=browser.new_context(viewport={'width':w,'height':h},has_touch=True,device_scale_factor=2,reduced_motion='reduce');c.add_init_script('if(!sessionStorage.seed){'+''.join('localStorage.setItem('+json.dumps(k)+','+json.dumps(v)+');' for k,v in {**KEEP,KEY:SEED,'kittyArcadeMuted':'1'}.items())+'sessionStorage.seed="1";}');p=c.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.on('response',lambda r:errors.append(str(r.status)+' '+r.url) if r.status>=400 else None);p.goto(BASE+'/kitty-rescue/',wait_until='networkidle');p.wait_for_function('!!window.KittyRescue');tag=f'{engine} {w}x{h}';p.locator('#retry').click()
 rec(tag+' planning is the default without changing progress',not snap(p)['quickSend'] and p.evaluate('(k)=>localStorage.getItem(k)',KEY)==SEED)
 route=p.evaluate('KittyRescueModel.levels[0].hints[0]');stroke(p,route[:3]);first=snap(p)['raw'];stroke(p,[first[-1],*route[3:]])
 rec(tag+' two real strokes remain editable before Go',snap(p)['phase']=='drawing' and len(snap(p)['raw'])>len(first) and p.locator('#go').is_visible() and snap(p)['preview']['hit'] is None)
 p.locator('#undo').click();rec(tag+' Undo removes the last stroke exactly',snap(p)['raw']==first);p.locator('#undo').click();rec(tag+' Undo returns to the waiting kitten',snap(p)['phase']=='ready' and snap(p)['raw']==[])
 p.locator('#tapMode').click();tap(p,snap(p)['start']);tap(p,{'x':300,'y':210});tap(p,snap(p)['home']);bad=snap(p)['raw'];rec(tag+' kitten-width preview identifies an obstacle before sending',snap(p)['preview']['hit'] is not None and snap(p)['phase']=='drawing')
 old=xy(p,bad[1]);new=xy(p,{'x':180,'y':70});p.mouse.move(old['x']+20,old['y']);p.mouse.down();p.mouse.move(new['x'],new['y'],steps=8);p.mouse.up();rec(tag+' a dot has a 44px drag target and makes the same trail safe',snap(p)['preview']['hit'] is None and snap(p)['raw'][0]==bad[0] and snap(p)['raw'][-1]==bad[-1])
 p.locator('#undo').click();rec(tag+' Undo restores the exact pre-edit trail',snap(p)['raw']==bad)
 old=xy(p,bad[1]);new=xy(p,{'x':180,'y':70});p.mouse.move(old['x'],old['y']);p.mouse.down();p.mouse.move(new['x'],new['y'],steps=6);p.mouse.up();draft=snap(p)['raw'];preview=snap(p)['preview']['points']
 rec(tag+' all editing leaves saved progress byte-exact',p.evaluate('(k)=>localStorage.getItem(k)',KEY)==SEED and all(p.evaluate('(k)=>localStorage.getItem(k)',k)==v for k,v in KEEP.items()))
 if w==390:
  p.set_viewport_size({'width':844,'height':390});p.wait_for_timeout(100);rec(tag+' rotating a planned trail preserves every dot and preview',snap(p)['raw']==draft and snap(p)['preview']['points']==preview)
  p.set_viewport_size({'width':w,'height':h});p.wait_for_timeout(100);rec(tag+' returning to portrait keeps the same unsent plan',snap(p)['raw']==draft and snap(p)['phase']=='drawing' and p.evaluate('(k)=>localStorage.getItem(k)',KEY)==SEED)
 p.locator('#pause').click();frozen=snap(p);p.wait_for_timeout(180);rec(tag+' pause preserves the complete draft and clocks',snap(p)==frozen);p.locator('#resume').click();rec(tag+' Resume keeps the edited draft',snap(p)['raw']==draft)
 for sel in ['#go','#undo','#retry','#hintButton','#sendMode','#drawMode','#tapMode','nav a','#pause']:
  r=p.locator(sel).bounding_box();rec(tag+' target fits '+sel,r and r['width']>=43.9 and r['height']>=43.9 and r['x']>=-.5 and r['y']>=-.5 and r['x']+r['width']<=w+.5 and r['y']+r['height']<=h+.5)
 rec(tag+' viewport and bitmap remain bounded',p.evaluate('document.documentElement.scrollHeight<=innerHeight+1&&document.documentElement.scrollWidth<=innerWidth+1&&document.getElementById("garden").width*document.getElementById("garden").height<=2000000'))
 p.screenshot(path=str(OUT/f'{engine}-{w}x{h}-planning.png'));p.locator('#go').click();rec(tag+' Go uses exactly the previewed route',snap(p)['path']==preview and snap(p)['phase']=='walking');p.wait_for_function('KittyRescue.snapshot().phase==="complete"',timeout=15000);rec(tag+' edited route completes a real rescue',snap(p)['rescued']==1 and snap(p)['completed']==12);p.screenshot(path=str(OUT/f'{engine}-{w}x{h}-reunion.png'))
 p.locator('#retry').click();p.locator('#sendMode').click();p.locator('#drawMode').click();stroke(p,route);rec(tag+' original quick draw still sends on release',snap(p)['phase']=='walking' and snap(p)['quickSend']);p.wait_for_function('KittyRescue.snapshot().phase==="complete"',timeout=15000)
 rec(tag+' old progress and unrelated art survive both interactions',json.loads(p.evaluate('(k)=>localStorage.getItem(k)',KEY))==json.loads(SEED) and all(p.evaluate('(k)=>localStorage.getItem(k)',k)==v for k,v in KEEP.items()));rec(tag+' no runtime errors or missing assets',not errors,errors);c.close()
with sync_playwright() as p:
 for engine in ['chromium','webkit']:
  b=launch_chromium(p) if engine=='chromium' else p.webkit.launch()
  for w,h in [(375,667),(390,844),(667,375),(844,390),(768,1024),(1440,900)]:run(b,engine,w,h)
  b.close()
(OUT/'results.json').write_text(json.dumps(results,indent=2)+'\n');print(f'{sum(r["ok"] for r in results)}/{len(results)} Rescue planning checks passed');sys.exit(0 if all(r['ok'] for r in results) else 1)
