#!/usr/bin/env python3
"""Real tap/mouse/keyboard play, picture challenges, lifecycle and safe records."""
import json,sys
from playwright.sync_api import sync_playwright
from test_support import test_options,launch_chromium
BASE,SHOT=test_options('balloon_pop');KEY='kittyarcade-kitty-balloon-pop-v1';results=[]
KEEP={'kitty-racing':'{"races":17,"garage":{"keep":true}}','kittyarcade-favorites':'["future-game","carwash"]','kittyarcade-kitty-car-wash-v1':'{"version":1,"keep":true}','kittyarcade-kitty-builder-isometric-v1':'{"version":5,"keep":true}','kittyarcade-stickers':'{"tower-first":{"at":123,"title":"First Tower"}}'}
def rec(name,ok,detail=''):
 results.append(bool(ok));print(('OK ' if ok else 'FAIL ')+name+(' '+str(detail) if detail else ''),flush=True)
def snap(p):return p.evaluate('KittyBalloons.snapshot()')
def live(p):return [b for b in snap(p)['balloons'] if b['alive']]
def target(p,match=True):
 s=snap(p);r=s['round'];return next(b for b in s['balloons'] if b['alive'] and ((r['kind']=='any' or b[r['kind']]==r['value'])==match))
def pop(p,b=None,touch=True,edge=False):
 if b is None:
  p.wait_for_function('KittyBalloons.snapshot().balloons.some(b=>b.alive)');b=live(p)[0]
 box=p.locator('#scene').bounding_box();x=box['x']+b['x']+(b['r']*.7 if edge else 0);y=box['y']+b['y']
 if touch:p.touchscreen.tap(x,y)
 else:p.mouse.click(x,y)
 return b
def replenish(p):p.wait_for_function('KittyBalloons.snapshot().balloons.every(b=>b.alive)')
def finish(p):
 while not snap(p)['round']['done']:
  p.wait_for_function('KittyBalloons.snapshot().balloons.some(b=>b.alive)');pop(p,target(p));replenish(p)
def fit(p):
 return p.evaluate('document.documentElement.scrollWidth<=innerWidth+1&&document.documentElement.scrollHeight<=innerHeight+1')
def targets_fit(p):
 return p.eval_on_selector_all('.balloon-target','es=>{const s=document.querySelector("#scene").getBoundingClientRect();const rs=es.filter(e=>!e.hidden).map(e=>e.getBoundingClientRect());return rs.every(r=>r.width>=44&&r.height>=44&&r.left>=s.left-1&&r.right<=s.right+1&&r.top>=s.top-1&&r.bottom<=s.bottom+1)&&rs.every((r,i)=>rs.every((v,j)=>i===j||r.right<=v.left||v.right<=r.left||r.bottom<=v.top||v.bottom<=r.top))}')
def open_page(b,w=390,h=844,raw=None,extra='',motion='reduce'):
 c=b.new_context(viewport={'width':w,'height':h},has_touch=True,device_scale_factor=2,reduced_motion=motion)
 seed='if(!sessionStorage.seed){localStorage.setItem("kittyArcadeMuted","1");'+''.join('localStorage.setItem('+json.dumps(k)+','+json.dumps(v)+');' for k,v in KEEP.items())+(('localStorage.setItem('+json.dumps(KEY)+','+json.dumps(raw)+');') if raw is not None else '')+'sessionStorage.seed="1";}'
 c.add_init_script(seed+extra);p=c.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.on('response',lambda r:errors.append(str(r.status)+' '+r.url) if r.status>=400 else None)
 p.goto(BASE+'/kitty-balloon-pop/',wait_until='networkidle');return c,p,errors
with sync_playwright() as pw:
 for engine,launch in [('chromium',lambda:launch_chromium(pw)),('webkit',lambda:pw.webkit.launch())]:
  b=launch()
  try:
   for label,w,h in [('small',375,667),('phone',390,844),('large-phone',430,932),('landscape',844,390),('small-landscape',667,375),('tablet',768,1024),('tablet-landscape',1024,768),('desktop',1440,1000)]:
    c,p,errors=open_page(b,w,h);name=engine+' '+label
    rec(name+' immediately playable with four large balloons',snap(p)['mode']=='free' and len(live(p))==4 and snap(p)['popped']==0)
    rec(name+' full page fits without scrolling',fit(p));rec(name+' balloon targets fit and do not overlap each other',targets_fit(p))
    rec(name+' visible buttons and Home are at least 44px',p.eval_on_selector_all('button,a.ka-home','es=>es.filter(e=>e.getClientRects().length).every(e=>{const r=e.getBoundingClientRect();return r.width>=43.5&&r.height>=43.5})'))
    rec(name+' muted start does not create eager audio',p.evaluate('KittySFX.isMuted()&&KittySFX._state().ctx==="none"'))
    first=pop(p,edge=True);rec(name+' a short forgiving touch pops immediately',snap(p)['popped']==1 and not next(v for v in snap(p)['balloons'] if v['slot']==first['slot'])['alive'])
    p.locator('[data-slot="'+str(first['slot'])+'"]').dispatch_event('click',{'detail':0});rec(name+' duplicate activation of a popped ID is ignored',snap(p)['popped']==1)
    scene=p.locator('#scene').bounding_box();p.touchscreen.tap(scene['x']+5,scene['y']+10);rec(name+' missing a balloon causes no penalty or interruption',snap(p)['popped']==1 and snap(p)['mode']=='free')
    replenish(p);pop(p,touch=False);rec(name+' actual mouse input also pops',snap(p)['popped']==2)
    for _ in range(3):replenish(p);pop(p)
    rec(name+' first five pops use the shared sticker book',p.evaluate('KittyStickers.has("balloons-five")&&KittyStickers.owned()["tower-first"].at===123'))
    rec(name+' personal counter is optional',p.locator('#recordValue').is_hidden())
    if h>520:p.locator('#record').click();rec(name+' record can be revealed without affecting play','5 pops' in p.locator('#recordValue').inner_text() and fit(p))
    p.wait_for_timeout(350);p.reload(wait_until='networkidle');rec(name+' compact saved pop record survives reload',snap(p)['popped']==5 and snap(p)['mode']=='free' and p.evaluate('Object.keys(JSON.parse(localStorage.getItem('+json.dumps(KEY)+'))).sort().join(",")==="completed,popped,version"'))
    p.locator('#challenge').click();rec(name+' optional challenge begins with a pictured target',snap(p)['round']['kind']=='color' and p.locator('#promptPicture svg').count()==1 and p.locator('#dots i').count()==3)
    pop(p,target(p,False));rec(name+' different balloon still pops with no challenge penalty',snap(p)['popped']==6 and snap(p)['round']['progress']==0)
    pop(p,target(p));rec(name+' correct color advances one pictured dot',snap(p)['round']['progress']==1 and p.locator('#dots .done').count()==1)
    finish(p);rec(name+' challenge completes and offers another instead of forcing it',snap(p)['completed']==1 and snap(p)['round']['done'] and p.locator('#nextRound').is_visible())
    rec(name+' completion control stays visible',p.locator('#nextRound').evaluate('e=>{const r=e.getBoundingClientRect();return r.y>=0&&r.bottom<=innerHeight}') and fit(p))
    rec(name+' challenge sticker preserves the old record',p.evaluate('KittyStickers.has("balloons-challenge")&&KittyStickers.owned()["tower-first"].at===123'))
    owned=p.evaluate('localStorage.getItem("kittyarcade-stickers")');pop(p);rec(name+' completed challenge permits ordinary pops without duplicate rewards',snap(p)['completed']==1 and snap(p)['round']['done'] and p.evaluate('localStorage.getItem("kittyarcade-stickers")')==owned)
    p.locator('#nextRound').dblclick();rec(name+' rapid Next cannot skip the shape challenge',snap(p)['round']['kind']=='shape' and snap(p)['round']['value']=='star' and snap(p)['round']['progress']==0)
    finish(p);p.locator('#nextRound').click();any_picture=p.locator('#promptPicture [data-balloon]').count()==3;finish(p);rec(name+' color shape and count challenges all complete',snap(p)['completed']==3 and snap(p)['round']['kind']=='any' and any_picture)
    p.locator('#nextRound').click();pop(p,target(p));count=snap(p)['popped'];p.locator('#restart').click();rec(name+' restart refreshes the round and retains earned records',snap(p)['round']['progress']==0 and snap(p)['popped']==count and len(live(p))==4)
    p.locator('#free').click();rec(name+' free play is always available again',snap(p)['mode']=='free' and snap(p)['round'] is None)
    if label in ['phone','desktop','small-landscape']:p.screenshot(path=str(SHOT/(engine+'-'+label+'-free.png')))
    p.locator('#pause').click();before=snap(p);p.wait_for_timeout(120);pop(p);after=snap(p);rec(name+' Pause freezes input and the full simulation',after==before,{k:[before[k],after[k]] for k in before if before[k]!=after[k]})
    p.set_viewport_size({'width':h,'height':w});p.wait_for_timeout(80);rec(name+' rotation preserves records and pauses while reflowing',snap(p)['paused'] and snap(p)['popped']==count and fit(p))
    p.set_viewport_size({'width':w,'height':h});p.locator('#resume').click();rec(name+' resumed balloons still have clear touch targets',targets_fit(p))
    p.wait_for_timeout(350);before=snap(p)['popped'];p.locator('a.ka-home').click();p.wait_for_function('location.pathname.endsWith("/index.html")&&location.hash===""');p.wait_for_selector('#grid .game[data-id=balloons]')
    rec(name+' Home and the registered cover return to Action',p.locator('#grid .game[data-id=balloons] img').evaluate('im=>im.complete&&im.naturalWidth>0'))
    p.locator('#grid .game[data-id=balloons]>a').click();p.wait_for_url('**/kitty-balloon-pop/**');rec(name+' return preserves saved counters and begins in free play',snap(p)['popped']==before and snap(p)['completed']==3 and snap(p)['mode']=='free')
    for k,v in KEEP.items():
     if k!='kittyarcade-stickers':rec(name+' preserves '+k,p.evaluate('k=>localStorage.getItem(k)',k)==v)
    rec(name+' no script or asset errors',not errors,errors);c.close()
   c,p,errors=open_page(b,motion='no-preference');replenish(p);box=p.locator('.balloon-target:visible').first.bounding_box();x=box['x']+box['width']/2;y=box['y']+box['height']/2
   p.mouse.move(x,y);p.mouse.down();p.locator('.balloon-target:visible').first.dispatch_event('pointercancel',{'pointerId':1,'isPrimary':True});p.mouse.up();rec(engine+' pointer cancellation has no stray pop',snap(p)['popped']==0 and not snap(p)['gesture'])
   p.mouse.move(x,y);p.mouse.down();p.locator('.balloon-target:visible').first.dispatch_event('pointerdown',{'pointerId':5,'isPrimary':False,'clientX':x,'clientY':y});p.mouse.up();rec(engine+' a second touch cancels without connecting contacts',snap(p)['popped']==0 and not snap(p)['gesture'])
   p.mouse.move(x,y);p.mouse.down();p.mouse.move(x+65,y+20);p.mouse.up();rec(engine+' dragging away cancels the tap gently',snap(p)['popped']==0)
   p.locator('.balloon-target:visible').first.focus();p.keyboard.press('Space');rec(engine+' keyboard Space pops a focused balloon',snap(p)['popped']==1)
   p.wait_for_function('KittyBalloons.snapshot().time>.12')
   moving=max((v for v in live(p) if not v['held']),key=lambda v:v['y']);p.wait_for_timeout(160)
   after=next((v for v in snap(p)['balloons'] if v['id']==moving['id']),None)
   rec(engine+' normal motion drifts upward or floats out naturally',after is None or after['y']<moving['y'])
   for _ in range(44):
    if not live(p):p.wait_for_timeout(260)
    pop(p)
   rec(engine+' sustained real input keeps objects and effects bounded',len(snap(p)['balloons'])==4 and snap(p)['particles']<=80 and snap(p)['surprises']<=2)
   p.locator('#help').click();before=snap(p);p.wait_for_timeout(100);rec(engine+' help pauses every animation',snap(p)==before);p.keyboard.press('Escape');rec(engine+' closing help keeps deliberate Resume',snap(p)['paused']);p.locator('#resume').click()
   p.evaluate("Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'))");before=snap(p);p.wait_for_timeout(100);rec(engine+' hidden tab pauses without catch-up',snap(p)==before and before['paused']);p.evaluate("Object.defineProperty(document,'hidden',{configurable:true,get:()=>false});document.dispatchEvent(new Event('visibilitychange'))");rec(engine+' returning to a tab does not resume automatically',snap(p)['paused']);p.locator('#resume').click()
   replenish(p);p.emulate_media(reduced_motion='reduce');p.evaluate('() => new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))');before=snap(p)['balloons'];p.wait_for_timeout(300);after=snap(p)['balloons'];rec(engine+' reduced motion stops drift and reactive particles',[(v['id'],v['y']) for v in before if v['alive']]==[(v['id'],v['y']) for v in after if v['alive']] and snap(p)['particles']==0)
   rec(engine+' lifecycle operations have no script errors',not errors,errors);c.close()
   for name,raw,extra in [('malformed','{bad',''),('future','{"version":9,"keep":true}',''),('denied',None,"Object.defineProperty(window,'localStorage',{get(){throw new DOMException('no','SecurityError')}});"),('quota',None,"Storage.prototype.setItem=function(){throw new DOMException('full','QuotaExceededError')};")]:
    c,p,errors=open_page(b,raw=raw,extra=extra);pop(p);p.wait_for_timeout(350);rec(engine+' '+name+' storage keeps immediate play available',snap(p)['popped']==1 and not errors,errors)
    if name=='future':rec(engine+' protects exact future record',p.evaluate('localStorage.getItem('+json.dumps(KEY)+')')==raw)
    if name in ['denied','quota']:rec(engine+' '+name+' storage failure stays nonblocking',snap(p)['storageBlocked'])
    c.close()
  finally:b.close()
print(f'{sum(results)}/{len(results)} balloon browser checks passed',flush=True)
sys.exit(0 if all(results) else 1)
