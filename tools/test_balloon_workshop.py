"""Native making controls, held inflation, flight, cancellation and old records."""
import json,sys
from playwright.sync_api import sync_playwright
from test_support import test_options,launch_chromium

BASE,OUT=test_options('balloon_workshop');RESULTS=[]
KEY='kittyarcade-kitty-balloon-pop-v1';OLD='{"version":1,"popped":127,"completed":8}'
KEEP={'unrelated-art':'keep-exact','kittyMemory_best_4':'4'}
def check(name,ok,detail=''):
    RESULTS.append({'name':name,'ok':bool(ok),'detail':detail});print(('OK ' if ok else 'FAIL ')+name+(' '+str(detail) if detail else ''),flush=True)
def state(p):return p.evaluate('KittyBalloons.workshop()')
def fit(p,selector,w,h):
    r=p.locator(selector).bounding_box();return r and min(r['width'],r['height'])>=43.9 and r['x']>=-.5 and r['y']>=-.5 and r['x']+r['width']<=w+.5 and r['y']+r['height']<=h+.5
def run(browser,engine,w,h,kind='regular'):
    c=browser.new_context(viewport={'width':w,'height':h},has_touch=True,device_scale_factor=2,reduced_motion='no-preference' if w==390 else 'reduce')
    seed={**KEEP,KEY:'{"version":99,"keep":true}' if kind=='future' else OLD,'kittyArcadeMuted':'1','kittyarcade-stickers':'{"tower-first":{"at":123,"title":"First Floor"}}'}
    script='if(!sessionStorage.seed){'+''.join('localStorage.setItem('+json.dumps(k)+','+json.dumps(v)+');' for k,v in seed.items())+'sessionStorage.seed="1";}'
    if kind=='quota':script+='const put=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==="'+KEY+'")throw new DOMException("full","QuotaExceededError");return put.call(this,k,v)};'
    c.add_init_script(script);p=c.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.on('response',lambda r:errors.append(str(r.status)+' '+r.url) if r.status>=400 else None)
    p.goto(BASE+'/kitty-balloon-pop/',wait_until='networkidle');tag=f'{engine} {w}x{h} {kind}'
    check(tag+' original dynamic Free Pop remains default',p.evaluate('KittyBalloons.snapshot().mode')=='free' and not state(p)['active'])
    p.locator('#makeBalloon').click();p.wait_for_timeout(80)
    if w==667 and kind=='regular':
        inset=p.add_style_tag(content='.app{padding-left:44px!important;padding-right:44px!important}')
        clear=p.evaluate('()=>{const es=[...document.querySelectorAll(".ka-nav a,.ka-nav button,.modes button")].filter(e=>e.getClientRects().length),rs=es.map(e=>e.getBoundingClientRect());return rs.every((r,i)=>rs.every((q,j)=>i===j||r.right<=q.left||q.right<=r.left||r.bottom<=q.top||q.bottom<=r.top));}')
        check(tag+' simulated phone safe areas keep all mode and navigation targets separate',clear)
        inset.evaluate('e=>e.remove()')
    if kind=='regular':
        for sel in ['nav a','[data-sfx-toggle]','#pause','#help','#free','#challenge','#makeBalloon','#pumpBalloon','#releaseBalloon','#makeAnother']:
            check(tag+' target fits '+sel,fit(p,sel,w,h))
        for selector,field,values in [('[data-make-color="{}"]','color',['blue','pink','yellow','teal','purple','orange']),('[data-make-shape="{}"]','shape',['round','heart','star']),('[data-make-pattern="{}"]','pattern',['plain','dots','paw','stripe'])]:
            for value in values:
                sel=selector.format(value);p.locator(sel).click();check(tag+' pictured '+field+' choice '+value,state(p)[field]==value and fit(p,sel,w,h))
        check(tag+' no balloon can fly before it has air',p.locator('#releaseBalloon').is_disabled())
    # Real held input changes the balloon gradually; cancellation adds no tap.
    r=p.locator('#pumpBalloon').bounding_box();p.mouse.move(r['x']+r['width']/2,r['y']+r['height']/2);p.mouse.down();p.wait_for_timeout(550);partial=state(p)['air'];p.locator('#pumpBalloon').dispatch_event('pointercancel',{'pointerId':1});p.mouse.up();p.wait_for_timeout(100)
    check(tag+' held pumping adds gradual air and cancellation stops it',.03<partial<.5 and abs(state(p)['air']-partial)<.04 and not state(p)['held'])
    p.locator('#pumpBalloon').focus();key_before=state(p);p.keyboard.down('Space');p.wait_for_timeout(900);p.keyboard.up('Space');key_after=state(p);check(tag+' keyboard hold adds time-based air without a duplicate click',key_after['air']>partial and key_after['phase']=='making' and abs(key_after['air']-min(1,key_before['air']+.38*(key_after['time']-key_before['time'])))<.07)
    if w==390 and kind=='regular':
        p.locator('#help').click();p.locator('#helpDialog button[type=submit]').click();p.wait_for_function('!document.querySelector("#helpDialog").open&&document.activeElement.id==="resumeMaker"');check(tag+' closing maker help focuses its deliberate Resume',state(p)['paused'] and p.evaluate('document.activeElement.id')=='resumeMaker');p.locator('#resumeMaker').click()
    if kind=='regular':
        p.locator('#pause').click();before=state(p);p.wait_for_timeout(140);check(tag+' Pause freezes inflation and every model clock',state(p)['time']==before['time'] and state(p)['air']==before['air'] and p.locator('#makerPause').is_visible());p.locator('#resumeMaker').click()
    while state(p)['air']<.9:p.locator('#pumpBalloon').tap()
    p.screenshot(path=str(OUT/f'{engine}-{w}x{h}-{kind}-making.png'));p.locator('#releaseBalloon').click();initial=state(p);check(tag+' release preserves the chosen actual design',initial['phase']=='floating' and initial['made']==1 and p.locator('#pumpBalloon').is_disabled())
    if w==390 and kind=='regular':
        p.wait_for_timeout(650);moving=state(p);check(tag+' released balloon rises and weaves',moving['y']<initial['y'] and abs(moving['x']-initial['x'])>1)
        rect=p.locator('#popMyBalloon').bounding_box();p.mouse.move(rect['x']+rect['width']/2,rect['y']+rect['height']/2);p.mouse.down();held=state(p);p.wait_for_timeout(300);check(tag+' released balloon waits beneath a held finger',abs(state(p)['x']-held['x'])<.01 and abs(state(p)['y']-held['y'])<.01);p.locator('#popMyBalloon').dispatch_event('pointercancel',{'pointerId':1});p.mouse.up();check(tag+' canceled pop leaves the balloon available',state(p)['phase']=='floating' and state(p)['popped']==0)
    elif kind=='regular':
        p.wait_for_timeout(120);check(tag+' reduced motion keeps the released balloon still',state(p)['flight']==0)
        if w==375:
            motion=p.locator('[data-balloon-motion]:visible').first;motion.click();p.wait_for_timeout(220);check(tag+' explicit Floating also works with device reduced motion',state(p)['flight']>0);motion.click();p.wait_for_timeout(80);frozen=state(p)['flight'];p.wait_for_timeout(120);check(tag+' Calm stops that chosen flight again',state(p)['flight']==frozen)
    p.locator('#popMyBalloon').focus();p.keyboard.press('Enter');check(tag+' native keyboard pops the made balloon exactly once',state(p)['phase']=='popped' and state(p)['popped']==1)
    p.locator('#makeAnother').click();check(tag+' another balloon retains the design and clears only its air',state(p)['phase']=='making' and state(p)['air']==0 and state(p)['color']==initial['color'] and state(p)['pattern']==initial['pattern'])
    if w==390 and kind=='regular':
        # Five actual handmade pops use the existing balloon sticker, never old totals.
        for _ in range(4):
            for _ in range(3):p.locator('#pumpBalloon').tap()
            p.locator('#releaseBalloon').click();r=p.locator('#popMyBalloon').bounding_box();p.touchscreen.tap(r['x']+r['width']/2,r['y']+r['height']/2);p.locator('#makeAnother').click()
        check(tag+' five real creations award the existing sticker',state(p)['popped']==5 and p.evaluate('KittyStickers.has("balloons-five")'))
        for _ in range(3):p.locator('#pumpBalloon').tap()
        before=state(p);p.set_viewport_size({'width':844,'height':390});p.wait_for_timeout(100);check(tag+' rotating retains design and partial inflation',state(p)['air']==before['air'] and state(p)['shape']==before['shape']);p.set_viewport_size({'width':w,'height':h})
    check(tag+' making never rewrites old totals or unrelated progress',p.evaluate('(k)=>localStorage.getItem(k)',KEY)==seed[KEY] and all(p.evaluate('(k)=>localStorage.getItem(k)',k)==v for k,v in KEEP.items()))
    p.locator('#challenge').click();check(tag+' original challenges remain one mode choice away',p.evaluate('KittyBalloons.snapshot().mode')=='challenge' and not state(p)['active'] and not p.evaluate('KittyBalloons.snapshot().paused'))
    p.locator('#free').click();check(tag+' original Free Pop resumes with its previous totals',p.evaluate('KittyBalloons.snapshot().mode')=='free' and p.evaluate('KittyBalloons.snapshot().popped')==(0 if kind=='future' else 127))
    p.reload(wait_until='networkidle');check(tag+' visit-only designs do not write a save or alter old records',not state(p)['active'] and p.evaluate('(k)=>localStorage.getItem(k)',KEY)==seed[KEY])
    p.locator('#makeBalloon').click();check(tag+' bounded canvas, no overflow, unchanged sticker timestamp and mute',state(p)['bitmap']<=1500000 and p.evaluate('document.documentElement.scrollHeight<=innerHeight+1&&document.documentElement.scrollWidth<=innerWidth+1') and p.evaluate('KittyStickers.owned()["tower-first"].at')==123 and p.evaluate('KittySFX.isMuted()'))
    check(tag+' no runtime errors or missing assets',not errors,errors);c.close()

def interrupted_challenge(browser,engine):
    c=browser.new_context(viewport={'width':390,'height':844},has_touch=True,reduced_motion='reduce');p=c.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.goto(BASE+'/kitty-balloon-pop/',wait_until='networkidle');p.locator('#challenge').click();before=p.evaluate('KittyBalloons.snapshot()');target=next(b for b in before['balloons'] if b['alive'] and (before['round']['kind']=='any' or b[before['round']['kind']]==before['round']['value']));box=p.locator('#scene').bounding_box();p.touchscreen.tap(box['x']+target['x'],box['y']+target['y']);p.wait_for_function('KittyBalloons.snapshot().round.progress===1');p.wait_for_timeout(350);saved=p.evaluate('(k)=>localStorage.getItem(k)',KEY);round_before=p.evaluate('KittyBalloons.snapshot().round');p.locator('#makeBalloon').click();frozen=p.evaluate('KittyBalloons.snapshot().time');p.wait_for_timeout(220)
    check(engine+' a naturally started challenge waits while making',p.evaluate('KittyBalloons.snapshot().time')==frozen)
    for _ in range(3):p.locator('#pumpBalloon').tap()
    p.locator('#releaseBalloon').click();r=p.locator('#popMyBalloon').bounding_box();p.touchscreen.tap(r['x']+r['width']/2,r['y']+r['height']/2);p.locator('#challenge').click()
    check(engine+' a handmade pop returns to the exact partially completed challenge',p.evaluate('KittyBalloons.snapshot().round')==round_before and p.evaluate('KittyBalloons.snapshot().popped')==1 and not p.evaluate('KittyBalloons.snapshot().paused'))
    check(engine+' handmade play preserves the original genuine pop record',p.evaluate('(k)=>localStorage.getItem(k)',KEY)==saved)
    check(engine+' interrupted challenge has no runtime errors',not errors,errors);c.close()

with sync_playwright() as pw:
    for engine in ['chromium','webkit']:
        browser=launch_chromium(pw) if engine=='chromium' else pw.webkit.launch()
        for w,h in [(375,667),(390,844),(667,375),(844,390),(768,1024),(1440,900)]:run(browser,engine,w,h)
        for kind in ['future','quota']:run(browser,engine,390,844,kind)
        interrupted_challenge(browser,engine);browser.close()
(OUT/'results.json').write_text(json.dumps(RESULTS,indent=2)+'\n');print(f'{sum(r["ok"] for r in RESULTS)}/{len(RESULTS)} Balloon workshop checks passed');sys.exit(0 if all(r['ok'] for r in RESULTS) else 1)
