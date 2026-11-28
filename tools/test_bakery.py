#!/usr/bin/env python3
"""Bake through real controls in Chromium/WebKit; exercise save/export and lifecycle edges."""
import hashlib,json,math,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
from test_support import test_options,launch_chromium
BASE,SHOT=test_options('bakery');KEY='kittyarcade-kitty-bakery-v1';results=[]
KEEP={'kitty-racing':'{"races":17,"garage":{"keep":true}}','kittyarcade-favorites':'["future-game","carwash"]','kittyarcade-kitty-car-wash-v1':'{"version":1,"keep":true}','kittyarcade-kitty-balloon-pop-v1':'{"version":1,"popped":17,"completed":3}','kittyarcade-kitty-builder-isometric-v1':'{"version":5,"keep":true}','kittyarcade-stickers':'{"tower-first":{"at":123,"title":"First Tower"}}'}
def rec(name,ok,detail=''):
 results.append(bool(ok));print(('OK ' if ok else 'FAIL ')+name+(' '+str(detail) if detail else ''),flush=True)
def snap(p):return p.evaluate('KittyBakery.snapshot()')
def point(p,x,y):return p.evaluate('p=>KittyBakery.screen(p[0],p[1])',[x,y])
def tap(p,x,y):q=point(p,x,y);p.touchscreen.tap(q['x'],q['y'])
def ready(p):p.wait_for_function('KittyBakery.snapshot().transition===0')
def next_step(p):ready(p);p.locator('#next').click()
def drag(p,selector,x=300,y=240,cancel=False):
 box=p.locator(selector).bounding_box();q=point(p,x,y);p.mouse.move(box['x']+box['width']/2,box['y']+box['height']/2);p.mouse.down();p.mouse.move(q['x'],q['y'],steps=8)
 if cancel:p.locator(selector).dispatch_event('pointercancel',{'pointerId':1,'isPrimary':True})
 p.mouse.up()
def prepare(p,recipe=None,skip=False):
 if recipe and snap(p)['design']['recipe']!=recipe:p.locator('[data-recipe='+recipe+']').click()
 p.locator('[data-ingredient=flour]').tap();drag(p,'[data-ingredient=egg]');tap(p,300,240);p.locator('[data-ingredient=milk]').tap();next_step(p);ready(p)
 a=point(p,190,240);z=point(p,420,250);p.mouse.move(a['x'],a['y']);p.mouse.down();p.mouse.move(z['x'],z['y'],steps=15);p.mouse.up();p.locator('#mixAction').click();next_step(p);next_step(p)
 if skip:ready(p);p.locator('#next').click()
 p.wait_for_function('KittyBakery.snapshot().stage===3');ready(p)
def place_design(p,n=14):
 for i in range(n):
  kind=['berry','star','flower','fish','chip','sprinkles'][i%6];p.locator('[data-topping='+kind+']').tap();a=i*2.4;r=0 if not i else min(.7,.22+math.sqrt(i)*.12)
  s=snap(p);geom=p.evaluate('KittyBakeryModel.RECIPES[KittyBakery.snapshot().design.recipe]');tap(p,geom['cx']+math.cos(a)*r*geom['rx'],geom['cy']+math.sin(a)*r*geom['ry'])
def serve(p):next_step(p);p.wait_for_function('KittyBakery.snapshot().view==="served"')
def fit(p):return p.evaluate('document.documentElement.scrollWidth<=innerWidth+1&&document.documentElement.scrollHeight<=innerHeight+1')
def targets(p):return p.eval_on_selector_all('button,a.ka-home','es=>es.filter(e=>e.getClientRects().length).every(e=>{const r=e.getBoundingClientRect();return r.width>=43.5&&r.height>=43.5&&r.left>=-1&&r.right<=innerWidth+1&&r.top>=-1&&r.bottom<=innerHeight+1})')
def picture(p):
 p.locator('#picture').click();p.wait_for_selector('#dialogBody img');data=p.locator('#dialogBody img').get_attribute('src');p.get_by_role('button',name='Keep decorating',exact=True).click();return data
def open_page(browser,w=390,h=844,raw=None,extra='',motion='reduce'):
 c=browser.new_context(viewport={'width':w,'height':h},has_touch=True,device_scale_factor=2,reduced_motion=motion)
 seed='if(!sessionStorage.seed){localStorage.setItem("kittyArcadeMuted","1");'+''.join('localStorage.setItem('+json.dumps(k)+','+json.dumps(v)+');' for k,v in KEEP.items())+(('localStorage.setItem('+json.dumps(KEY)+','+json.dumps(raw)+');') if raw is not None else '')+'sessionStorage.seed="1";}'
 c.add_init_script(seed+extra);p=c.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.on('response',lambda r:errors.append(str(r.status)+' '+r.url) if r.status>=400 else None);p.goto(BASE+'/kitty-bakery/',wait_until='networkidle');return c,p,errors
with sync_playwright() as pw:
 for engine,launch in [('chromium',lambda:launch_chromium(pw)),('webkit',lambda:pw.webkit.launch())]:
  browser=launch()
  try:
   for label,w,h in [('small',375,667),('phone',390,844),('large-phone',430,932),('landscape',844,390),('small-landscape',667,375),('tablet',768,1024),('tablet-landscape',1024,768),('desktop',1440,1000)]:
    c,p,errors=open_page(browser,w,h);name=engine+' '+label
    rec(name+' free bake starts immediately with three pictured recipes',snap(p)['mode']=='free' and snap(p)['stage']==0 and p.locator('[data-recipe] svg').count()==3)
    rec(name+' prepare fits with 44px controls',fit(p) and targets(p));rec(name+' muted load creates no eager audio',p.evaluate('KittySFX.isMuted()&&KittySFX._state().ctx==="none"'))
    p.wait_for_function('KittyBakery.snapshot().artReady');rec(name+' realistic local kitchen, tools and pastry atlases load',snap(p)['artReady'])
    p.locator('[data-ingredient=flour]').tap();drag(p,'[data-ingredient=egg]');rec(name+' dragging the egg cracks it halfway',snap(p)['ingredients']==['flour'] and snap(p)['prep']['egg']==.5);tap(p,300,240);rec(name+' a second egg contact opens it into the bowl',snap(p)['ingredients']==['flour','egg'] and snap(p)['prep']['egg']==1)
    p.locator('[data-ingredient=milk]').tap();next_step(p);ready(p);q=point(p,190,238);z=point(p,410,245);p.mouse.move(q['x'],q['y']);p.mouse.down();p.mouse.move(z['x'],z['y'],steps=14);p.mouse.up();mixed=snap(p)['mix']
    rec(name+' stirring the actual bowl changes the mixture',mixed>0)
    p.locator('#mixAction').click();rec(name+' tap alternative also mixes',snap(p)['mix']>=mixed)
    rec(name+' mixing fits without scrolling',fit(p) and targets(p));next_step(p);ready(p);rec(name+' oven waits for deliberate Bake',not snap(p)['baking'] and snap(p)['stage']==2)
    for x in (205,300,395):tap(p,x,264)
    rec(name+' three actual cup taps prepare individual tray portions',snap(p)['shape']['slots']==[1,1,1] and snap(p)['shaped'])
    p.locator('#next').click();p.wait_for_function('KittyBakery.snapshot().stage===3');ready(p)
    rec(name+' baking reaches decoration automatically',snap(p)['stage']==3 and p.locator('#decorTools').is_visible())
    rec(name+' decorating has six colors, six toppings and 44px tools',p.locator('[data-frosting]').count()==6 and p.locator('[data-topping]').count()==6 and fit(p) and targets(p))
    worktop=p.locator('#bakery').bounding_box()['height'];rec(name+' worktop remains large enough for direct placement',worktop>=195,round(worktop,2))
    p.locator('[data-frosting=blue]').click();place_design(p);before=snap(p)['design'];rec(name+' fourteen real positions persist independently',len(before['decs'])==14 and len({(d['u'],d['v']) for d in before['decs']})==14 and before['frosting']=='blue')
    p.locator('#undo').click();rec(name+' undo removes only the last topping',snap(p)['design']['decs']==before['decs'][:-1]);p.locator('#stamp').click();before=snap(p)['design']
    p.locator('#clear').click();p.get_by_role('button',name='Keep my toppings',exact=True).click();rec(name+' cancel clear preserves the exact creation',snap(p)['design']==before and not snap(p)['paused'])
    serve(p);rec(name+' serving keeps toppings and celebrates a happy kitty',snap(p)['design']['decs']==before['decs'] and p.locator('#serveBanner').is_visible() and p.locator('#resultActions').is_visible())
    rec(name+' earned stickers preserve existing progress',p.evaluate('KittyStickers.has("bakery-first")&&KittyStickers.has("bakery-artist")&&KittyStickers.owned()["tower-first"].at===123'))
    rec(name+' serving fits without scrolling',fit(p) and targets(p));p.locator('#more').click();rec(name+' decorate more keeps every individual topping',snap(p)['design']['decs']==before['decs'])
    png=picture(p);rec(name+' PNG contains a real 800px picture',p.evaluate('src=>new Promise(resolve=>{let i=new Image();i.onload=()=>resolve(i.naturalWidth===800&&i.naturalHeight===800);i.src=src})',png))
    p.wait_for_timeout(250);saved=p.evaluate('k=>localStorage.getItem(k)',KEY);p.reload(wait_until='networkidle');rec(name+' exact design survives browser reload',snap(p)['design']=={**before,'completed':True})
    rec(name+' exported PNG retains the identical complete design after reload',picture(p)==png)
    rec(name+' compact save stores positioned decorations instead of an image',len(saved)<30000 and 'data:' not in saved and len(json.loads(saved)['design']['decs'])==14)
    if label in ('phone','desktop'):
     seen={snap(p)['design']['customer']};first_id=snap(p)['design']['id']
     for recipe in ('cookie','cake'):
      # Phone recipe chooser returns with Make another, while desktop has it alongside.
      serve(p);p.locator('#another').click();prepare(p,recipe);place_design(p,12);seen.add(snap(p)['design']['customer']);serve(p)
      rec(name+' '+recipe+' is a complete independently decorated recipe',snap(p)['design']['recipe']==recipe and len(snap(p)['design']['decs'])==12)
      p.locator('#more').click()
     rec(name+' three visually distinct kitty customers take turns',len(seen)==3)
     p.locator('#gallerySmall').click();rec(name+' gallery keeps exactly three latest creations',p.locator('.recent-grid button').count()==3)
     p.locator('[data-treat='+first_id+']').click();rec(name+' gallery restores the first treat with fourteen toppings',snap(p)['design']['id']==first_id and len(snap(p)['design']['decs'])==14)
     p.locator('#clear').click();p.locator('#dialog').get_by_role('button',name='Clear toppings',exact=True).click();rec(name+' confirmed clear removes only toppings',snap(p)['design']['decs']==[] and snap(p)['design']['frosting']=='blue' and snap(p)['design']['recipe']=='cupcake');rec(name+' exported artwork visibly includes the placed decorations',picture(p)!=png)
     # Reach mode controls on all sizes through the normal new-treat flow.
     serve(p);p.locator('#another').click();p.locator('#orders').click();rec(name+' pictured order is optional and visible',snap(p)['mode']=='orders' and p.locator('#orderCard').is_visible())
     p.locator('#orderCard').click();rec(name+' order picture opens a larger visual reference',p.locator('#dialogBody canvas').count()==1);p.get_by_role('button',name='Let’s bake',exact=True).click()
     prepare(p,'cake');p.locator('[data-frosting=mint]').click();p.locator('#stamp').click();serve(p);rec(name+' a different order still finishes happily',snap(p)['view']=='served' and not p.locator('#serveBanner').evaluate('e=>e.classList.contains("matched")'))
     p.locator('#another').click();order=snap(p)['order'];o=p.evaluate('KittyBakeryModel.ORDERS['+str(order)+']');prepare(p,o['recipe']);p.locator('[data-frosting='+o['frosting']+']').click();serve(p);rec(name+' matching base and frosting earns a gentle star bonus',p.locator('#serveBanner').evaluate('e=>e.classList.contains("matched")'))
     p.locator('#more').click();p.locator('#picture').click()
     with p.expect_download() as dl:p.get_by_role('button',name='Save PNG',exact=True).click()
     download=dl.value;download.save_as(str(SHOT/(engine+'-'+label+'-treat.png')));rec(name+' PNG download is a valid local file',Path(download.path()).read_bytes().startswith(b'\x89PNG\r\n\x1a\n'))
    # Deliberate pause and help resume, at every viewport.
    p.locator('#pause').click();state=snap(p);p.wait_for_timeout(180);rec(name+' pause freezes clocks and interaction',snap(p)==state);p.locator('#resume').click();p.locator('#help').click();rec(name+' help pauses and explains pictured/tap controls',snap(p)['paused'] and p.locator('#dialog').is_visible());p.keyboard.press('Escape');rec(name+' closing help waits for deliberate resume',snap(p)['paused']);p.locator('#resume').click()
    p.locator('a.ka-home').click();p.wait_for_function('location.pathname.endsWith("/index.html")&&location.hash===""');p.locator('#grid .game[data-id=bakery] img').scroll_into_view_if_needed();p.wait_for_function('document.querySelector("#grid .game[data-id=bakery] img")?.complete&&document.querySelector("#grid .game[data-id=bakery] img").naturalWidth>0');rec(name+' shared Home returns to All with its artwork',p.locator('#grid .game[data-id=bakery] img').evaluate('i=>i.complete&&i.naturalWidth>0'))
    for k,v in KEEP.items():
     if k!='kittyarcade-stickers':rec(name+' preserves '+k,p.evaluate('k=>localStorage.getItem(k)',k)==v)
    rec(name+' no script or asset failures',not errors,errors);c.close()
   # Edge cases use real DOM pointer sequences and lifecycle events, never model mutation.
   c,p,errors=open_page(browser,motion='no-preference');drag(p,'[data-ingredient=egg]',cancel=True);rec(engine+' canceled ingredient drag adds nothing',snap(p)['ingredients']==[] and not snap(p)['gesture'])
   drag(p,'[data-ingredient=egg]',15,20);rec(engine+' dropping outside the bowl adds nothing',snap(p)['ingredients']==[])
   p.locator('#next').evaluate('e=>{for(let i=0;i<20;i++)e.click()}');rec(engine+' rapid Next cannot skip multiple stages',snap(p)['stage']==1);p.locator('[data-recipe=cookie]').click();prepare(p,skip=True);rec(engine+' normal animation can be skipped immediately',snap(p)['stage']==3)
   p.locator('[data-topping=fish]').tap();drag(p,'[data-topping=fish]',320,220);rec(engine+' dragging a topping places its actual kind and location',len(snap(p)['design']['decs'])==1 and snap(p)['design']['decs'][0]['kind']=='fish')
   a=point(p,195,210);z=point(p,430,220);p.mouse.move(a['x'],a['y']);p.mouse.down();p.mouse.move(z['x'],z['y'],steps=2);p.mouse.up();rec(engine+' fast drawing places a spaced continuous topping trail',len(snap(p)['design']['decs'])>=7)
   p.mouse.move(a['x'],a['y']);p.mouse.down();p.locator('#bakery').dispatch_event('pointercancel',{'pointerId':1,'isPrimary':True});p.mouse.move(z['x'],z['y']);old=snap(p)['design'];p.mouse.up();rec(engine+' pointer cancellation cannot bridge an old contact',snap(p)['design']==old and not snap(p)['gesture'])
   p.mouse.down();p.locator('#bakery').dispatch_event('pointerdown',{'pointerId':5,'isPrimary':False,'clientX':a['x'],'clientY':a['y']});p.mouse.up();rec(engine+' second contact cancels safely',not snap(p)['gesture'] and snap(p)['design']==old)
   p.locator('#bakery').focus();p.keyboard.press('ArrowRight');p.keyboard.press('Space');rec(engine+' keyboard cursor can place a topping',len(snap(p)['design']['decs'])==len(old['decs'])+1)
   p.keyboard.press('p');state=snap(p);p.wait_for_timeout(200);rec(engine+' keyboard pause freezes state',snap(p)==state);p.keyboard.press('p')
   p.evaluate('window.dispatchEvent(new Event("blur"))');rec(engine+' window blur pauses immediately',snap(p)['paused']);p.locator('#resume').click()
   p.evaluate('Object.defineProperty(document,"hidden",{configurable:true,value:true});document.dispatchEvent(new Event("visibilitychange"))');state=snap(p);p.wait_for_timeout(120);rec(engine+' hidden tab freezes and flushes its save',snap(p)==state and json.loads(p.evaluate('k=>localStorage.getItem(k)',KEY))['design']==state['design']);p.evaluate('Object.defineProperty(document,"hidden",{configurable:true,value:false});document.dispatchEvent(new Event("visibilitychange"))');rec(engine+' visible tab requires explicit resume',snap(p)['paused']);p.locator('#resume').click()
   old=snap(p)['design'];p.set_viewport_size({'width':844,'height':390});p.wait_for_timeout(100);rec(engine+' rotation preserves exact positions and fits',snap(p)['design']==old and fit(p) and targets(p))
   p.set_viewport_size({'width':390,'height':844});p.wait_for_timeout(100);p.locator('#clear').click();p.locator('#dialog').get_by_role('button',name='Clear toppings',exact=True).click()
   for _ in range(75):p.locator('#stamp').evaluate('e=>e.click()')
   rec(engine+' rapid repeated additions remain bounded',len(snap(p)['design']['decs'])==60 and p.locator('#stamp').is_disabled() and snap(p)['sprites']<=6 and snap(p)['particles']<=72)
   p.locator('[data-sfx-toggle]').click();rec(engine+' sound control uses the shared preference after user input',p.evaluate('!KittySFX.isMuted()&&localStorage.getItem("kittyArcadeMuted")==="0"&&KittySFX._state().ctx!=="none"'));p.locator('[data-sfx-toggle]').click();rec(engine+' sound can be muted again',p.evaluate('KittySFX.isMuted()&&localStorage.getItem("kittyArcadeMuted")==="1"'))
   p.locator('#next').evaluate('e=>{for(let i=0;i<20;i++)e.click()}');p.wait_for_function('KittyBakery.snapshot().view==="served"');earned=p.evaluate('KittyStickers.owned()["bakery-first"].at');rec(engine+' rapid Serve completes once with one saved design',len(snap(p)['recent'])==1)
   p.locator('#more').click();p.locator('#next').evaluate('e=>{for(let i=0;i<20;i++)e.click()}');p.wait_for_function('KittyBakery.snapshot().view==="served"');rec(engine+' repeated serving preserves its first reward and design count',len(snap(p)['recent'])==1 and p.evaluate('KittyStickers.owned()["bakery-first"].at')==earned)
   rec(engine+' edge cases have no errors',not errors,errors);c.close()
   for label,raw,extra in [('bad','broken',''),('oversized','x'*30001,''),('future','{"version":8,"keep":true}',''),('denied',None,'Storage.prototype.getItem=function(){throw new DOMException("Denied","SecurityError")};Storage.prototype.setItem=function(){throw new DOMException("Denied","SecurityError")};'),('quota',None,'const nativeSet=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='+json.dumps(KEY)+')throw new DOMException("Full","QuotaExceededError");return nativeSet.call(this,k,v)};')]:
    c,p,errors=open_page(browser,raw=raw,extra=extra);prepare(p);place_design(p,12);serve(p);rec(engine+' '+label+' storage still permits a complete decorated treat',snap(p)['view']=='served' and len(snap(p)['design']['decs'])==12 and not errors,errors)
    if label=='future':rec(engine+' future save stays byte-for-byte protected',p.evaluate('k=>localStorage.getItem(k)',KEY)==raw and snap(p)['protected'])
    if label in ('denied','quota'):rec(engine+' '+label+' storage reports memory-only play',snap(p)['storageBlocked'])
    c.close()
  finally:browser.close()
print(str(sum(results))+'/'+str(len(results))+' bakery browser checks passed',flush=True)
sys.exit(0 if all(results) else 1)
