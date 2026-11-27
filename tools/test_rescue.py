#!/usr/bin/env python3
"""Real drawing/tap trails, all twelve adventures, geometry edges, lifecycle and safe progress."""
import json,sys
from playwright.sync_api import sync_playwright
from test_support import test_options,launch_chromium
BASE,SHOT=test_options('rescue');KEY='kittyarcade-kitty-rescue-v1';results=[]
KEEP={'kitty-racing':'{"races":17,"garage":{"keep":true}}','kittyarcade-favorites':'["future-game","bakery"]','kittyarcade-kitty-bakery-v1':'{"version":1,"keep":true}','kittyarcade-kitty-balloon-pop-v1':'{"version":1,"popped":17,"completed":3}','kittyarcade-kitty-car-wash-v1':'{"version":1,"keep":true}','kittyarcade-kitty-builder-isometric-v1':'{"version":5,"keep":true}','kittyarcade-stickers':'{"tower-first":{"at":123,"title":"First Tower"}}'}
def rec(name,ok,detail=''):
 results.append(bool(ok));print(('OK ' if ok else 'FAIL ')+name+(' '+str(detail) if detail else ''),flush=True)
def snap(p):return p.evaluate('KittyRescue.snapshot()')
def point(p,q):return p.evaluate('q=>KittyRescue.screen(q.x,q.y)',q)
def tap(p,q):v=point(p,q);p.touchscreen.tap(v['x'],v['y'])
def fit(p):return p.evaluate('document.documentElement.scrollWidth<=innerWidth+1&&document.documentElement.scrollHeight<=innerHeight+1')
def targets(p):return p.eval_on_selector_all('button,a.ka-home','es=>es.filter(e=>e.getClientRects().length).every(e=>{const r=e.getBoundingClientRect();return r.width>=43.5&&r.height>=43.5&&r.left>=-1&&r.right<=innerWidth+1&&r.top>=-1&&r.bottom<=innerHeight+1})')
def hints(p,index=None):return p.evaluate('i=>KittyRescueModel.levels[KittyRescue.snapshot().selected].hints[i===null?KittyRescue.snapshot().rescued:i]',index)
def draw(p,ps=None,touch=False,fast=False):
 if ps is None:ps=hints(p)
 if touch:
  session=p.context.new_cdp_session(p);q=point(p,ps[0]);session.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':q['x'],'y':q['y'],'id':0}]})
  last=ps[0]
  for q in ps[1:]:
   for i in range(1,2 if fast else 7):
    t=1 if fast else i/6;v=point(p,{'x':last['x']+(q['x']-last['x'])*t,'y':last['y']+(q['y']-last['y'])*t});session.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':v['x'],'y':v['y'],'id':0}]})
   last=q
  session.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});session.detach()
 else:
  q=point(p,ps[0]);p.mouse.move(q['x'],q['y']);p.mouse.down()
  for q in ps[1:]:v=point(p,q);p.mouse.move(v['x'],v['y'],steps=1 if fast else 6)
  p.mouse.up()
def tap_route(p,ps=None):
 if ps is None:ps=hints(p)
 p.locator('#tapMode').click()
 for q in ps:tap(p,q)
 if snap(p)['phase']=='drawing':p.locator('#go').click()
def choose(p,index):p.locator('#scenes').click();p.locator('[data-scene="'+str(index)+'"]').click();p.wait_for_function('KittyRescue.snapshot().phase==="ready"')
def complete_kitten(p):p.wait_for_function('KittyRescue.snapshot().phase==="ready"||KittyRescue.snapshot().phase==="complete"',timeout=15000)
def open_page(browser,w=390,h=844,raw=None,extra='',motion='reduce'):
 c=browser.new_context(viewport={'width':w,'height':h},has_touch=True,device_scale_factor=2,reduced_motion=motion)
 seed='if(!sessionStorage.seed){localStorage.setItem("kittyArcadeMuted","1");'+''.join('localStorage.setItem('+json.dumps(k)+','+json.dumps(v)+');' for k,v in KEEP.items())+(('localStorage.setItem('+json.dumps(KEY)+','+json.dumps(raw)+');') if raw is not None else '')+'sessionStorage.seed="1";}'
 probe='(()=>{window.__rescueTestTones=0;const RescueAudio=window.AudioContext||window.webkitAudioContext;if(RescueAudio){const make=RescueAudio.prototype.createOscillator;RescueAudio.prototype.createOscillator=function(...a){window.__rescueTestTones++;return make.apply(this,a)}}})();';c.add_init_script(seed+extra+probe);p=c.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.on('response',lambda r:errors.append(str(r.status)+' '+r.url) if r.status>=400 else None);p.goto(BASE+'/kitty-rescue/',wait_until='networkidle');p.evaluate('window.__rescueEagerClean=KittySFX.isMuted()&&KittySFX._state().ctx==="none"&&window.__rescueTestTones===0');p.locator('#sendMode').click();assert snap(p)['quickSend'], 'The original quick-send interaction remains selectable';return c,p,errors
with sync_playwright() as pw:
 for engine,launch in [('chromium',lambda:launch_chromium(pw)),('webkit',lambda:pw.webkit.launch())]:
  browser=launch()
  try:
   # All twelve unlock in order through real input, from a brand-new record.
   c,p,errors=open_page(browser);name=engine+' full progression'
   rec(name+' first scene is immediately playable',snap(p)['selected']==0 and snap(p)['phase']=='ready' and snap(p)['completed']==0)
   p.locator('#scenes').click();rec(name+' only the first adventure is initially open',p.locator('.scene-grid button:not(:disabled)').count()==1);p.get_by_role('button',name='Back to the garden',exact=True).click()
   for index in range(12):
    total=p.evaluate('KittyRescueModel.levels[KittyRescue.snapshot().selected].starts.length')
    for kitten in range(total):
     if (index+kitten)%2:tap_route(p)
     else:
      p.locator('#drawMode').click();draw(p,touch=engine=='chromium' and index<3)
     rec(name+' scene '+str(index+1)+' kitten '+str(kitten+1)+' launches its own measured path',snap(p)['phase']=='walking' and 2<=len(snap(p)['path'])<=256)
     complete_kitten(p)
     if kitten+1<total:rec(name+' scene '+str(index+1)+' waits for its second kitten',snap(p)['rescued']==1 and snap(p)['completed']==index and p.locator('#next').is_hidden())
    rec(name+' scene '+str(index+1)+' completes and unlocks safely',snap(p)['phase']=='complete' and snap(p)['completed']==index+1 and snap(p)['unlocked']==min(11,index+1))
    if index<11:p.locator('#next').click();rec(name+' Next selects the next handcrafted scene',snap(p)['selected']==index+1 and snap(p)['phase']=='ready')
   rec(name+' all-adventures sticker preserves the existing book',p.evaluate('KittyStickers.has("rescue-first")&&KittyStickers.has("rescue-all")&&KittyStickers.owned()["tower-first"].at===123'))
   p.wait_for_timeout(250);saved=p.evaluate('k=>localStorage.getItem(k)',KEY);rec(name+' progress is tiny structured data without routes or images',len(saved)<80 and json.loads(saved)=={'version':1,'completed':12,'selected':11})
   p.reload(wait_until='networkidle');rec(name+' finished selection reloads happily with Play Again',snap(p)['completed']==12 and snap(p)['selected']==11 and snap(p)['phase']=='complete' and p.locator('#retryLabel').inner_text()=='Play again')
   choose(p,2);p.wait_for_timeout(250);p.reload(wait_until='networkidle');rec(name+' earlier selection persists without locking or losing later adventures',snap(p)['selected']==2 and snap(p)['completed']==12 and snap(p)['unlocked']==11)
   rec(name+' no gameplay or asset errors',not errors,errors);c.close()
   for label,w,h in [('small',375,667),('phone',390,844),('large-phone',430,932),('landscape',844,390),('small-landscape',667,375),('tablet',768,1024),('tablet-landscape',1024,768),('desktop',1440,1000)]:
    c,p,errors=open_page(browser,w,h,raw='{"version":1,"completed":12,"selected":0}');name=engine+' '+label;rec(name+' no eager sound while muted',p.evaluate('window.__rescueEagerClean'));p.locator('#retry').click()
    rec(name+' page fits and every visible control is at least 44px',fit(p) and targets(p));rec(name+' detailed local walking atlas loads with bounded frames',snap(p)['artReady'] and snap(p)['spriteFrames']==24 and snap(p)['sprites']<=17);rec(name+' muted interaction creates no synthesized tones',p.evaluate('KittySFX.isMuted()&&window.__rescueTestTones===0'))
    q={'x':182,'y':143};v=point(p,q);back=p.evaluate('p=>KittyRescue.point(p.x,p.y)',v);rec(name+' high-DPI camera coordinates round-trip accurately',abs(q['x']-back['x'])<.001 and abs(q['y']-back['y'])<.001)
    rec(name+' portrait turns the garden while keeping it fully visible',snap(p)['portrait']==(h>w) and p.locator('#garden').bounding_box()['height']>=190)
    ps=hints(p);ps[-1]={'x':ps[-1]['x']-30,'y':ps[-1]['y']+8};draw(p,ps,touch=engine=='chromium' and label in ('small','phone'));p.wait_for_function('KittyRescue.snapshot().phase==="walking"&&KittyRescue.snapshot().travelled>0',timeout=2500);s=snap(p)
    rec(name+' the kitten walks the actual curved line instead of jumping home',s['phase']=='walking' and 0<s['travelled']<p.evaluate('KittyRescueModel.measure(KittyRescue.snapshot().path).total') and p.evaluate('(()=>{const s=KittyRescue.snapshot(),v=KittyRescueModel.at(KittyRescueModel.measure(s.path),s.travelled);return Math.hypot(s.position.x-v.x,s.position.y-v.y)<.001})()'))
    p.locator('#pause').click();frozen=snap(p);p.wait_for_timeout(160);rec(name+' Pause freezes the path clock and kitten',snap(p)==frozen)
    original={'width':w,'height':h};p.set_viewport_size({'width':844 if h>w else 390,'height':390 if h>w else 844});p.wait_for_timeout(80);rot=snap(p);rec(name+' rotation preserves world path and paused position',rot['path']==frozen['path'] and rot['position']==frozen['position'] and rot['time']==frozen['time'] and fit(p) and targets(p));p.set_viewport_size(original);p.wait_for_timeout(70);p.locator('#resume').click();complete_kitten(p)
    rec(name+' generous endpoint snapping arrives at Mom and celebrates',snap(p)['phase']=='complete' and snap(p)['path'][-1]==snap(p)['home'] and p.locator('#complete').is_visible())
    rec(name+' replay does not erase earned progress',snap(p)['completed']==12 and snap(p)['rescued']==1);rec(name+' completion controls fit',fit(p) and targets(p))
    choose(p,5);water=p.evaluate('KittyRescueModel.levels[5].obstacles[0]');bad=[snap(p)['start'],{'x':450,'y':80},snap(p)['home']];p.locator('#drawMode').click();draw(p,bad,fast=True);p.wait_for_function('KittyRescue.snapshot().phase==="blocked"');s=snap(p)
    rec(name+' a fast swipe cannot tunnel through the creek',s['hit'] is not None and s['hit']['obstacle']==0 and s['completed']==12 and s['position']['x']<water['x'])
    p.locator('#retry').click();p.locator('#hintButton').click();s=snap(p);rec(name+' Hint shows guidance without moving or completing the puzzle',s['hintTime']>0 and s['phase']=='ready' and not s['path'] and s['position']['x']==s['start']['x'])
    p.locator('#retry').click();tap_route(p);complete_kitten(p);rec(name+' actual touch waypoints cross the safe bridge',snap(p)['phase']=='complete' and snap(p)['selected']==5)
    choose(p,7);rec(name+' two-kitten scene starts with two pictured hearts',p.locator('#friends svg').count()==2 and snap(p)['rescued']==0)
    p.locator('#drawMode').click();draw(p);complete_kitten(p);rec(name+' first reunion keeps the second kitten waiting for its own route',snap(p)['phase']=='ready' and snap(p)['rescued']==1 and p.locator('#next').is_hidden())
    tap_route(p);complete_kitten(p);rec(name+' second reunion completes the family',snap(p)['phase']=='complete' and snap(p)['rescued']==2 and len(snap(p)['trails'])==2)
    p.locator('#help').click();rec(name+' help pauses and illustrates the core loop',snap(p)['paused'] and p.locator('.help-pictures svg').count()==3);p.keyboard.press('Escape');rec(name+' closing help waits for deliberate Resume',snap(p)['paused']);p.locator('#resume').click()
    p.locator('a.ka-home').click();p.wait_for_function('location.pathname.endsWith("/index.html")&&location.hash===""');p.locator('#grid .game[data-id=rescue] img').scroll_into_view_if_needed();p.wait_for_function('(()=>{const i=document.querySelector("#grid .game[data-id=rescue] img");return i&&i.complete&&i.naturalWidth>0})()');rec(name+' shared Home returns to All and local cover',p.locator('#grid .game[data-id=rescue] img').evaluate('i=>i.complete&&i.naturalWidth>0'))
    for k,v in KEEP.items():
     if k!='kittyarcade-stickers':rec(name+' preserves '+k,p.evaluate('k=>localStorage.getItem(k)',k)==v)
    rec(name+' no script, network or asset failures',not errors,errors);c.close()
   # Gesture lifecycle, mistakes, normal motion and keyboard details in each engine.
   c,p,errors=open_page(browser,motion='no-preference');name=engine+' edges';start=snap(p)['start'];q=point(p,start);p.mouse.move(q['x'],q['y']);p.mouse.down();v=point(p,{'x':start['x']+30,'y':start['y']});p.mouse.move(v['x'],v['y']);p.locator('#garden').dispatch_event('pointercancel',{'pointerId':1,'isPrimary':True});p.mouse.up();rec(name+' canceled stroke cannot launch later',snap(p)['phase']=='ready' and not snap(p)['gesture'] and not snap(p)['path'])
   p.mouse.move(q['x'],q['y']);p.mouse.down();p.locator('#garden').dispatch_event('pointerdown',{'pointerId':5,'isPrimary':False,'pointerType':'touch','clientX':q['x'],'clientY':q['y']});p.mouse.up();rec(name+' second contact cancels without bridging gestures',snap(p)['phase']=='ready' and not snap(p)['gesture'])
   p.mouse.move(q['x'],q['y']);p.mouse.down();p.set_viewport_size({'width':844,'height':390});p.wait_for_timeout(100);p.mouse.up();rec(name+' rotation releases an unfinished freehand stroke safely',snap(p)['phase']=='ready' and not snap(p)['gesture'] and snap(p)['completed']==0)
   p.set_viewport_size({'width':390,'height':844});p.wait_for_timeout(80);p.locator('#tapMode').click();tap(p,snap(p)['start']);tap(p,hints(p)[1]);draft=snap(p)['raw'];p.set_viewport_size({'width':844,'height':390});p.wait_for_timeout(80);rec(name+' committed tap waypoints survive rotation exactly',snap(p)['raw']==draft and snap(p)['phase']=='drawing')
   for q in hints(p)[2:]:tap(p,q)
   p.wait_for_function('KittyRescue.snapshot().phase==="walking"');before=snap(p);v=point(p,before['start']);p.mouse.click(v['x'],v['y']);rec(name+' new path input is ignored while walking',snap(p)['path']==before['path'] and snap(p)['phase']=='walking')
   p.evaluate('window.dispatchEvent(new Event("blur"))');frozen=snap(p);p.wait_for_timeout(150);rec(name+' blur pauses movement and returning focus does not resume',snap(p)==frozen and frozen['paused']);p.locator('#resume').click()
   p.evaluate('Object.defineProperty(document,"hidden",{configurable:true,value:true});document.dispatchEvent(new Event("visibilitychange"))');frozen=snap(p);p.wait_for_timeout(120);rec(name+' hidden tab freezes the actual route',snap(p)==frozen);p.evaluate('Object.defineProperty(document,"hidden",{configurable:true,value:false});document.dispatchEvent(new Event("visibilitychange"))');rec(name+' visible tab still requires explicit Resume',snap(p)['paused']);p.locator('#resume').click();complete_kitten(p)
   earned=p.evaluate('KittyStickers.owned()["rescue-first"].at');p.locator('#retry').click();p.locator('#drawMode').click();draw(p);complete_kitten(p);rec(name+' repeated rescue keeps its first reward and completion count',snap(p)['completed']==1 and p.evaluate('KittyStickers.owned()["rescue-first"].at')==earned)
   p.locator('#next').evaluate('e=>{for(let i=0;i<20;i++)e.click()}');rec(name+' rapid Next selects only one next scene',snap(p)['selected']==1 and snap(p)['phase']=='ready')
   tap(p,{'x':300,'y':45});rec(name+' a misplaced tap has no penalty or surprise movement',snap(p)['phase']=='ready' and snap(p)['completed']==1)
   p.locator('#hintButton').click();p.wait_for_function('KittyRescue.snapshot().hintTime===0');rec(name+' hint expires naturally without solving the level',snap(p)['phase']=='ready' and snap(p)['completed']==1)
   p.locator('#garden').focus();p.keyboard.press('Home');p.keyboard.press('Space');p.keyboard.press('ArrowRight');p.keyboard.press('Space');rec(name+' keyboard arrows and Space construct a real tap trail',snap(p)['mode']=='tap' and snap(p)['phase']=='drawing' and len(snap(p)['raw'])>=2);p.evaluate('window.__rescueEnter=null;document.getElementById("garden").addEventListener("keydown",()=>{window.__rescueEnter=KittyRescue.snapshot()},{once:true})');p.keyboard.press('Enter');rec(name+' keyboard Enter sends the kitten along that trail',p.evaluate('window.__rescueEnter.phase==="walking"'));p.keyboard.press('p');frozen=snap(p);p.wait_for_timeout(120);rec(name+' keyboard Pause freezes the walk',snap(p)==frozen);p.keyboard.press('p');p.locator('#retry').click()
   p.locator('#drawMode').click();q=point(p,snap(p)['start']);p.mouse.move(q['x'],q['y']);p.mouse.down()
   for i in range(65):v=point(p,{'x':30+i*17%540,'y':50+i*23%310});p.mouse.move(v['x'],v['y'])
   rec(name+' scribbles keep bounded input and sprites',len(snap(p)['raw'])<=192 and snap(p)['sprites']<=17);p.mouse.up();rec(name+' released scribble has a bounded measured route',len(snap(p)['path'])<=256);p.locator('#retry').click()
   p.locator('[data-sfx-toggle]').click();rec(name+' shared sound toggles and unlocks only after interaction',p.evaluate('!KittySFX.isMuted()&&localStorage.getItem("kittyArcadeMuted")==="0"&&KittySFX._state().ctx!=="none"'));p.locator('[data-sfx-toggle]').click();rec(name+' mute persists for other games',p.evaluate('KittySFX.isMuted()&&localStorage.getItem("kittyArcadeMuted")==="1"'))
   rec(name+' no lifecycle errors',not errors,errors);c.close()
   for label,raw,extra in [('bad','broken',''),('oversized','x'*257,''),('future','{"version":8,"keep":true}',''),('denied',None,'Storage.prototype.getItem=function(){throw new DOMException("Denied","SecurityError")};Storage.prototype.setItem=function(){throw new DOMException("Denied","SecurityError")};'),('quota',None,'const set=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='+json.dumps(KEY)+')throw new DOMException("Full","QuotaExceededError");return set.call(this,k,v)};')]:
    c,p,errors=open_page(browser,raw=raw,extra=extra);draw(p);complete_kitten(p);rec(engine+' '+label+' storage still permits a complete rescue',snap(p)['phase']=='complete' and snap(p)['completed']==1 and not errors,errors)
    if label=='future':rec(engine+' future record remains byte-for-byte protected',p.evaluate('k=>localStorage.getItem(k)',KEY)==raw and snap(p)['protected'])
    if label in ('denied','quota'):rec(engine+' '+label+' storage continues in memory',snap(p)['storageBlocked'])
    c.close()
  finally:browser.close()
print(str(sum(results))+'/'+str(len(results))+' rescue browser checks passed',flush=True)
sys.exit(0 if all(results) else 1)
