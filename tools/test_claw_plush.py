import json,sys
from playwright.sync_api import sync_playwright
from test_support import test_options,launch_chromium
BASE,OUT=test_options('claw_plush');results=[];KEEP={'kittyClassic_claw_best':'333','kittyClassic_claw_best_easy':'999','kittyClassic_claw_best_normal':'888','kitty-racing':'{"keep":true}','unrelated-art':'keep'}
def rec(name,ok,detail=''):results.append({'name':name,'ok':bool(ok),'detail':detail});print(('OK ' if ok else 'FAIL ')+name+(' '+str(detail) if detail else ''),flush=True)
def snap(p):return p.evaluate('__kittyClaw.state()')
def grab(p):
 s=snap(p);assert s['phase']=='idle';aim=s['aim']
 if not aim:
  target=sorted(s['positions'],key=lambda q:q['y'])[0];dx=target['x']-s['pawX'];p.keyboard.down('ArrowRight' if dx>0 else 'ArrowLeft');p.wait_for_timeout(abs(dx)/150*1000);p.keyboard.up('ArrowRight' if dx>0 else 'ArrowLeft')
 s=snap(p);assert s['state']=='play' and s['aim'],s;n=s['won'];p.locator('[data-k=" "]').tap();p.wait_for_function('__kittyClaw.state().phase!=="idle"',timeout=2000);p.wait_for_function('(n)=>__kittyClaw.state().won>n',arg=n,timeout=12000);p.wait_for_function('__kittyClaw.state().phase==="idle"||__kittyClaw.state().state==="over"',timeout=5000)
def run(browser,engine,w,h,album=None,quota=False):
 c=browser.new_context(viewport={'width':w,'height':h},has_touch=True,device_scale_factor=2,reduced_motion='reduce');init='if(!sessionStorage.seed){'+''.join('localStorage.setItem('+json.dumps(k)+','+json.dumps(v)+');' for k,v in {**KEEP,'kittyArcadeMuted':'1',**({'kittyarcade-kitty-claw-shelf-v1':album} if album is not None else {})}.items())+'sessionStorage.seed="1";}'
 if quota:init+="const set=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='kittyarcade-kitty-claw-shelf-v1')throw new DOMException('full','QuotaExceededError');return set.call(this,k,v);};"
 c.add_init_script(init);p=c.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.on('console',lambda m:errors.append(m.text) if m.type in ['error','warning'] else None);p.on('response',lambda r:errors.append(str(r.status)+' '+r.url) if r.status>=400 else None);p.goto(BASE+'/kitty-claw/',wait_until='networkidle');assert not errors,errors;p.wait_for_function('!!window.__kittyClaw');tag=f'{engine} {w}x{h}'
 # Native option activation must not start the old engine or change a live round.
 p.get_by_role('button',name='Easy',exact=True).focus();p.keyboard.press('Enter');rec(tag+' keyboard option stays on menu',snap(p)['state']=='start');p.get_by_role('button',name='Practice',exact=True).click();p.get_by_role('button',name='Start',exact=True).click();p.wait_for_timeout(500)
 for sel in ['nav a','#shelf','#pause','[data-k="ArrowLeft"]','[data-k="ArrowRight"]','[data-k=" "]']:
  r=p.locator(sel).bounding_box();rec(tag+' target fits '+sel,r and r['width']>=44 and r['height']>=44 and r['x']>=-.5 and r['y']>=-.5 and r['x']+r['width']<=w+.5 and r['y']+r['height']<=h+.5,r if not r else '')
 rec(tag+' page fits',p.evaluate('document.documentElement.scrollHeight<=innerHeight+1&&document.documentElement.scrollWidth<=innerWidth+1'))
 bitmap=snap(p)['bitmap'];rec(tag+' canvas stays inside its bitmap budget',bitmap['width']*bitmap['height']<=800000)
 before=snap(p)['pawX'];p.keyboard.down('ArrowRight');p.wait_for_timeout(220);p.keyboard.up('ArrowRight');rec(tag+' held key moves claw',snap(p)['pawX']>before+10,{'before':before,'after':snap(p)['pawX'],'state':snap(p)['state'],'clock':snap(p)['clock']})
 p.locator('#pause').click();old=snap(p);p.wait_for_timeout(150);rec(tag+' pause holds prize and claw physics',snap(p)['pawX']==old['pawX'] and snap(p)['phase']==old['phase']);p.set_viewport_size({'width':w+1,'height':h});p.wait_for_timeout(120);p.set_viewport_size({'width':w,'height':h});p.wait_for_timeout(120);rec(tag+' paused cabinet survives bitmap-preserving resize',p.locator('#game').evaluate('(c)=>c.getContext("2d").getImageData(Math.floor(c.width/2),Math.floor(c.height/2),1,1).data[3]>0'));p.locator('#overlay').get_by_role('button',name='Resume',exact=True).click()
 # Aim using actual directional input, and collect through the real Drop button.
 grab(p);rec(tag+' aligned practice grab reaches the chute',snap(p)['won']==1 and snap(p)['tries']==5)
 p.locator('#shelf').click();rec(tag+' pictured toy shelf opens with real discovery',p.locator('#toyShelf').evaluate('(n)=>n.open') and ('collected' in p.locator('#toyGrid').inner_text() or 'Your new friend' in p.locator('#toyGrid').inner_text()));p.screenshot(path=str(OUT/f'{engine}-{w}x{h}-shelf.png'));p.locator('#closeShelf').click();p.wait_for_function('__kittyClaw.state().state==="play"')
 if album is not None:rec(tag+' protected album stays byte-exact',p.evaluate('localStorage.getItem("kittyarcade-kitty-claw-shelf-v1")')==album)
 elif quota:rec(tag+' quota failure keeps temporary play',snap(p)['storageBlocked'] and len(snap(p)['book']['toys'])>0)
 else:rec(tag+' actual toy and color save',len(json.loads(p.evaluate('localStorage.getItem("kittyarcade-kitty-claw-shelf-v1")'))['toys'])>0)
 if w==390 and album is None and not quota:
  grab(p);grab(p);rec(tag+' three natural prizes finish practice',snap(p)['state']=='over' and snap(p)['won']==3);p.get_by_role('button',name='Menu',exact=True).click()
 else:p.locator('#pause').click();p.get_by_role('button',name='Quit',exact=True).click()
 rec(tag+' legacy and challenge bests remain byte-exact',all(p.evaluate('(k)=>localStorage.getItem(k)',k)==v for k,v in KEEP.items()))
 p.get_by_role('button',name='Normal',exact=True).click();p.get_by_role('button',name='Start',exact=True).click();rec(tag+' Normal challenge remains available',snap(p)['diff']=='normal' and snap(p)['tries']==5);p.screenshot(path=str(OUT/f'{engine}-{w}x{h}-cabinet.png'))
 p.reload(wait_until='networkidle');p.wait_for_function('!!window.__kittyClaw');rec(tag+' reload keeps discoveries and unrelated records',all(p.evaluate('(k)=>localStorage.getItem(k)',k)==v for k,v in KEEP.items()) and (album is not None or quota or len(snap(p)['book']['toys'])>0));rec(tag+' no runtime errors or missing assets',not errors,errors);c.close()
with sync_playwright() as p:
 for engine in ['chromium','webkit']:
  b=launch_chromium(p) if engine=='chromium' else p.webkit.launch()
  for w,h in [(375,667),(390,844),(667,375),(844,390),(768,1024),(1440,900)]:run(b,engine,w,h)
  run(b,engine,390,844,'{"version":99,"keep":true}');run(b,engine,390,844,quota=True);b.close()
(OUT/'results.json').write_text(json.dumps(results,indent=2)+'\n');print(f'{sum(r["ok"] for r in results)}/{len(results)} Claw checks passed');sys.exit(0 if all(r['ok'] for r in results) else 1)
