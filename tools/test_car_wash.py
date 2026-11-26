#!/usr/bin/env python3
"""Actual pointer-driven washing, persistence, customization and lifecycle checks."""
import json,sys,os
from playwright.sync_api import sync_playwright
from test_support import test_options,launch_chromium
BASE,SHOT=test_options('car_wash');KEY='kittyarcade-kitty-car-wash-v1';results=[]
KEEP={'kitty-racing':'{"races":17,"garage":{"keep":true}}','kittyarcade-favorites':'["future-game","tower"]','kittyarcade-kitty-builder-isometric-v1':'{"version":4,"objects":[]}','kittyarcade-stickers':'{"tower-first":{"at":123,"title":"First Tower"}}'}
def rec(name,ok,detail=''):
    results.append(bool(ok));print(('OK ' if ok else 'FAIL ')+name+(' '+str(detail) if detail else ''),flush=True)
def snap(p):return p.evaluate('KittyCarWash.snapshot()')
def point(p,x,y):return p.evaluate('v=>KittyCarWash.screen(...v)',[x,y])
def tap(p,x,y):
    a=point(p,x,y);p.touchscreen.tap(a['x'],a['y'])
def line(p,a,b):
    a,b=point(p,*a),point(p,*b);p.mouse.move(a['x'],a['y']);p.mouse.down();p.mouse.move(b['x'],b['y'],steps=7);p.mouse.up()
def stage(p,n):
    while snap(p)['stage']<n:
        p.wait_for_function('KittyCarWash.snapshot().transition===0');p.locator('#next').click()
    p.wait_for_function('KittyCarWash.snapshot().transition===0')
def open_page(b,w=390,h=844,raw=None,extra='',motion='reduce'):
    c=b.new_context(viewport={'width':w,'height':h},has_touch=True,device_scale_factor=2,reduced_motion=motion)
    seed='if(!sessionStorage.seed){localStorage.setItem("kittyArcadeMuted","1");'+''.join('localStorage.setItem('+json.dumps(k)+','+json.dumps(v)+');' for k,v in KEEP.items())+(('localStorage.setItem('+json.dumps(KEY)+','+json.dumps(raw)+');') if raw is not None else '')+'sessionStorage.seed="1";}'
    c.add_init_script(seed+extra);p=c.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.on('response',lambda r:errors.append(str(r.status)+' '+r.url) if r.status>=400 else None)
    p.goto(BASE+'/kitty-car-wash/',wait_until='networkidle');p.wait_for_function('KittyCarWash.snapshot().arrival===0&&KittyCarWash.snapshot().artReady');return c,p,errors
def capture_demo(browser):
    context=browser.new_context(viewport={'width':1100,'height':850},has_touch=True,device_scale_factor=1,record_video_dir=str(SHOT/'video'),record_video_size={'width':1100,'height':850},reduced_motion='no-preference')
    context.add_init_script('localStorage.setItem("kittyArcadeMuted","1")')
    p=context.new_page();p.goto(BASE+'/kitty-car-wash/',wait_until='networkidle');p.wait_for_function('KittyCarWash.snapshot().arrival===0');video=p.video
    p.screenshot(path=str(SHOT/'desktop-dirty.png'));line(p,(240,300),(550,345));p.wait_for_timeout(300);stage(p,1);line(p,(270,315),(510,345));p.mouse.move(10,10);p.screenshot(path=str(SHOT/'desktop-scrub.png'));p.wait_for_timeout(800)
    stage(p,2);line(p,(220,320),(500,335));p.screenshot(path=str(SHOT/'desktop-rinse.png'));p.wait_for_timeout(500);stage(p,3);line(p,(250,320),(570,340));p.wait_for_timeout(400);stage(p,4)
    p.locator('[data-paint=teal]').click();p.locator('[data-finish-tool=decal]').click();p.locator('#cycleWheels').click();p.locator('[data-decal=star]').click();p.screenshot(path=str(SHOT/'desktop-custom.png'));p.wait_for_timeout(700);p.locator('#next').click();p.wait_for_function('KittyCarWash.snapshot().phase==="result"');p.screenshot(path=str(SHOT/'desktop-result.png'));p.wait_for_timeout(1200);context.close();video.save_as(str(SHOT/'wash-demo.webm'))
    c,p,errors=open_page(browser);p.locator('[data-vehicle=truck]').click();stage(p,4);p.locator('[data-paint=blue]').click();p.locator('[data-finish-tool=decal]').click();p.locator('[data-decal=fish]').click();p.screenshot(path=str(SHOT/'phone-truck.png'));p.locator('#next').click();p.wait_for_function('KittyCarWash.snapshot().phase==="result"');p.screenshot(path=str(SHOT/'phone-result.png'));p.locator('#another').click();stage(p,1);line(p,(220,310),(520,345));p.screenshot(path=str(SHOT/'phone-van-scrub.png'));p.set_viewport_size({'width':844,'height':390});p.screenshot(path=str(SHOT/'landscape-scrub.png'));assert not errors,errors;c.close()

for_engine=[('chromium',lambda p:launch_chromium(p)),('webkit',lambda p:p.webkit.launch())]
with sync_playwright() as pw:
 for engine,launch in for_engine:
    b=launch(pw)
    try:
        for label,w,h in [('small',375,667),('phone',390,844),('large-phone',430,932),('landscape',844,390),('small-landscape',667,375),('tablet',768,1024),('tablet-landscape',1024,768),('desktop',1440,1000)]:
            c,p,errors=open_page(b,w,h);prefix=f'{engine} {label}'
            rec(prefix+' ready immediately with a muddy sports car',snap(p)['stage']==0 and snap(p)['progress']==0)
            rec(prefix+' page fits without scrolling',p.evaluate('document.documentElement.scrollWidth<=innerWidth+1 && document.documentElement.scrollHeight<=innerHeight+1'))
            rec(prefix+' all visible buttons and Home are at least 44px',p.eval_on_selector_all('button,a.ka-home','es=>es.filter(e=>e.getClientRects().length).every(e=>{const r=e.getBoundingClientRect();return r.width>=43.5&&r.height>=43.5})'))
            rec(prefix+' no eager audio while muted',p.evaluate('KittySFX.isMuted()&&KittySFX._state().ctx==="none"'))
            tap(p,360,330);rec(prefix+' actual touch wets a local region',0<snap(p)['progress']<.65)
            rec(prefix+' painted mask clears under touch',p.evaluate('KittyCarWash.layerPixel(360,330)[3]')==0)
            rec(prefix+' distant mud overlay remains',p.evaluate('KittyCarWash.layerPixel(645,330)[3]')>0)
            p.locator('[data-step="3"]').click();rec(prefix+' wrong stage gently keeps the current tool',snap(p)['stage']==0 and 'shower' in p.locator('#hint').inner_text())
            stage(p,1);p.locator('[data-soap-tool=scrub]').click();p.wait_for_function('KittyCarWash.snapshot().transition===0');before=p.evaluate('KittyCarWash.layerPixel(360,330)[3]');line(p,(250,330),(470,330))
            rec(prefix+' continuous scrub reveals every point along a fast stroke',before>100 and all(p.evaluate('x=>KittyCarWash.layerPixel(x,330)[3]',x)==0 for x in [260,310,360,410,460]))
            rec(prefix+' untouched distant dirt stays visible',p.evaluate('KittyCarWash.layerPixel(645,330)[3]')>100)
            progress=snap(p)['progress'];marks=snap(p)['marks'];p.wait_for_timeout(250);p.reload(wait_until='networkidle')
            rec(prefix+' partial mask and exact wash stage survive reload',snap(p)['stage']==1 and snap(p)['marks']==marks and snap(p)['progress']==progress)
            rec(prefix+' restored contact area is still clean',p.evaluate('KittyCarWash.layerPixel(360,330)[3]')==0)
            if label in ['phone','desktop']:p.screenshot(path=str(SHOT/f'{engine}-{label}-scrub.png'))
            p.locator('#pause').click();state=snap(p);p.wait_for_timeout(100)
            rec(prefix+' pause freezes clock and rejects paint',snap(p)==state)
            p.set_viewport_size({'width':h,'height':w});p.wait_for_timeout(50);rec(prefix+' rotation preserves mask while paused',snap(p)['marks']==marks and snap(p)['stage']==1 and snap(p)['paused'])
            p.set_viewport_size({'width':w,'height':h});p.locator('#resume').click()
            stage(p,2);rec(prefix+' rinse starts with a real opaque foam layer',p.evaluate('KittyCarWash.layerPixel(360,330)[3]')>100);tap(p,360,330)
            rec(prefix+' rinsing removes foam exactly at contact',p.evaluate('KittyCarWash.layerPixel(360,330)[3]')==0)
            stage(p,3);rec(prefix+' polish starts with water droplets and film',p.evaluate('KittyCarWash.layerPixel(360,330)[3]')>0);tap(p,360,330)
            rec(prefix+' towel clears the water film',p.evaluate('KittyCarWash.layerPixel(360,330)[3]')==0)
            stage(p,4);p.locator('[data-paint=purple]').click();p.locator('[data-finish-tool=decal]').click();p.locator('#cycleWheels').click();p.locator('[data-decal=star]').click()
            rec(prefix+' paint wheels and decal choices visibly select',snap(p)['paint']=='purple' and snap(p)['wheels']=='sunny' and snap(p)['decal']=='star' and p.locator('[data-paint=purple]').get_attribute('aria-pressed')=='true' and p.locator('[data-finish-tool=decal]').get_attribute('aria-pressed')=='true')
            box=p.locator('#next').bounding_box();rec(prefix+' Show off stays in the viewport',box and 0<=box['y'] and box['y']+box['height']<=h+1,box)
            rec(prefix+' customization has no page overflow',p.evaluate('document.documentElement.scrollWidth<=innerWidth+1 && document.documentElement.scrollHeight<=innerHeight+1'))
            if label in ['phone','desktop','landscape','tablet']:p.screenshot(path=str(SHOT/f'{engine}-{label}-custom.png'))
            p.locator('#next').dblclick();p.wait_for_function('KittyCarWash.snapshot().phase==="result"',timeout=5000)
            rec(prefix+' show-off completes once and keeps the design',snap(p)['completed'] and snap(p)['paint']=='purple' and len(snap(p)['garage'])==1)
            rec(prefix+' both modest stickers use the shared book',p.evaluate('KittyStickers.has("carwash-first")&&KittyStickers.has("carwash-custom")&&KittyStickers.owned()["tower-first"].at===123'))
            if label in ['phone','desktop']:p.screenshot(path=str(SHOT/f'{engine}-{label}-result.png'))
            owned=p.evaluate('localStorage.getItem("kittyarcade-stickers")');p.locator('#more').click();p.locator('#next').click();p.wait_for_function('KittyCarWash.snapshot().phase==="result"')
            rec(prefix+' keeping a design and replaying does not duplicate rewards',p.evaluate('localStorage.getItem("kittyarcade-stickers")')==owned and len(snap(p)['garage'])==1)
            p.locator('#another').click();rec(prefix+' another wash introduces a fresh dirty truck',snap(p)['vehicle']=='truck' and snap(p)['stage']==0 and snap(p)['progress']==0)
            p.locator('[data-vehicle=van]').click();rec(prefix+' changing silhouette never carries another dirt mask',snap(p)['vehicle']=='van' and snap(p)['progress']==0)
            p.locator('#toolAction').click();rec(prefix+' tap alternative genuinely paints a strip',snap(p)['progress']>0)
            p.locator('#restart').click();rec(prefix+' restart creates fresh dirt',snap(p)['stage']==0 and snap(p)['progress']==0)
            for k,v in KEEP.items():
                if k!='kittyarcade-stickers':rec(prefix+' preserves '+k,p.evaluate('k=>localStorage.getItem(k)',k)==v)
            rec(prefix+' clean scripts and assets',not errors,errors);c.close()
        # Lifecycle and cancellation use real pointer input and an actual driving animation.
        c,p,errors=open_page(b,motion='no-preference');stage(p,1);p.locator('[data-soap-tool=scrub]').click();p.wait_for_function('KittyCarWash.snapshot().transition===0');a=point(p,320,330);p.mouse.move(a['x'],a['y']);p.mouse.down();p.mouse.move(a['x']+25,a['y']+6);p.locator('#wash').dispatch_event('pointercancel',{'pointerId':1,'isPrimary':True});p.mouse.up();saved=snap(p)['marks'];p.mouse.move(a['x']+100,a['y']+10)
        rec(engine+' pointer cancellation ends the stroke without rollback or stray painting',not snap(p)['gesture'] and snap(p)['marks']==saved)
        p.locator('#wash').focus();p.keyboard.press('ArrowRight');p.keyboard.press('Space');rec(engine+' keyboard tool paints without dragging',snap(p)['progress']>0)
        for _ in range(8):
            if snap(p)['progress']>=.8:break
            p.locator('#toolAction').click()
        rec(engine+' generous eighty-percent finish is visible without edge hunting',snap(p)['progress']>=.8 and p.locator('#meter').get_attribute('class').endswith('ready'))
        for _ in range(4):line(p,(200,330),(600,330))
        rec(engine+' repeated fast strokes keep particles bounded',snap(p)['particles']<=72)
        p.mouse.move(a['x'],a['y']);p.mouse.down();p.locator('#wash').dispatch_event('pointerdown',{'pointerId':5,'isPrimary':False,'clientX':a['x'],'clientY':a['y']});p.mouse.up();rec(engine+' secondary touch cancels rather than joining two fingers',not snap(p)['gesture'])
        p.locator('#help').click();before=snap(p);p.wait_for_timeout(100);rec(engine+' help pauses animation and keeps controls accessible',snap(p)==before and p.locator('#helpDialog').is_visible());p.keyboard.press('Escape');rec(engine+' closing help leaves an explicit Resume',snap(p)['paused']);p.locator('#resume').click();stage(p,4);p.locator('#next').click();p.wait_for_timeout(250);p.locator('#pause').click();before=snap(p);p.wait_for_timeout(150);rec(engine+' actual drive-away freezes exactly on Pause',snap(p)==before and before['phase']=='exit');p.locator('#resume').click();p.wait_for_function('KittyCarWash.snapshot().phase==="result"')
        rec(engine+' a default finish earns only the first-wash sticker',p.evaluate('KittyStickers.has("carwash-first")&&!KittyStickers.has("carwash-custom")'))
        p.locator('#more').click();p.locator('[data-paint=lime]').click();p.locator('#next').click();p.wait_for_function('KittyCarWash.snapshot().phase==="result"')
        rec(engine+' later decorating earns its sticker and updates the same garage design',p.evaluate('KittyStickers.has("carwash-custom")') and snap(p)['garage']==[{'vehicle':'sports','paint':'lime','wheels':'silver','decal':'none'}])
        p.locator('#more').click();p.evaluate("Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'))");before=snap(p);p.wait_for_timeout(100);rec(engine+' hidden tab pauses without background movement',before==snap(p) and before['paused']);p.evaluate("Object.defineProperty(document,'hidden',{configurable:true,get:()=>false});document.dispatchEvent(new Event('visibilitychange'))");rec(engine+' visibility restoration does not auto-resume',snap(p)['paused']);p.locator('#resume').click()
        p.locator('a.ka-home').click();p.wait_for_function('location.pathname.endsWith("/index.html")&&location.hash===""');p.wait_for_selector('#grid .game[data-id=carwash]');rec(engine+' Home returns to All and catalog loads its cover',p.locator('#grid .game[data-id=carwash] img').evaluate('im=>im.complete&&im.naturalWidth>0'))
        p.locator('#grid .game[data-id=carwash]>a').click();p.wait_for_url('**/kitty-car-wash/**');rec(engine+' ordinary return restores the completed custom design',snap(p)['stage']==4 and snap(p)['completed']);rec(engine+' lifecycle interactions have no script errors',not errors,errors);c.close()
        # Denied, malformed, future and quota-limited records leave a playable game.
        for name,raw,extra in [('malformed','{bad',''),('future','{"version":9,"keep":true}',''),('denied',None,"Object.defineProperty(window,'localStorage',{get(){throw new DOMException('no','SecurityError')}});"),('quota',None,"Storage.prototype.setItem=function(){throw new DOMException('full','QuotaExceededError')};")]:
            c,p,errors=open_page(b,raw=raw,extra=extra);p.locator('#toolAction').click();p.wait_for_timeout(280);rec(engine+' '+name+' storage still permits real washing',snap(p)['progress']>0 and not errors,errors)
            if name=='future':rec(engine+' newer game records remain byte-identical',p.evaluate('localStorage.getItem('+json.dumps(KEY)+')')==raw)
            if name in ['denied','quota']:rec(engine+' '+name+' failure is surfaced without blocking play',snap(p)['storageBlocked'])
            c.close()
        if engine=='chromium' and os.environ.get('KITTY_CAR_WASH_CAPTURE')=='1':capture_demo(b)
    finally:b.close()
print(f'{sum(results)}/{len(results)} car wash browser checks passed',flush=True)
sys.exit(0 if all(results) else 1)
