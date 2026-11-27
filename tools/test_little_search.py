"""Real picture searches, independent progress and original-art preservation."""
import json, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
from test_support import test_options, launch_chromium

BASE, OUT = test_options('little_search')
RESULTS = []
LEGACY = 'kittyarcade-wheres-kitty-progress'
KEY = 'kittyarcade-wheres-kitty-little-v1'
OLD = '[[0,2],[1],[]]'
KEEP = {'unrelated-art': 'keep-exact', 'kittyMemory_best_4': '4'}

def check(name, ok, detail=''):
    RESULTS.append({'name': name, 'ok': bool(ok), 'detail': detail})
    print(('OK ' if ok else 'FAIL ') + name + (' '+str(detail) if detail else ''), flush=True)

def state(p):
    return p.evaluate('KittySearch.snapshot()')

def point(p, x, y):
    return p.locator('#board').evaluate('(c,q)=>{const r=c.getBoundingClientRect(),s=KittySearch.snapshot();return {x:r.left+(q.x*s.zoom+s.dx)*r.width/s.width,y:r.top+(q.y*s.zoom+s.dy)*r.height/s.height}}', {'x': x, 'y': y})

def tap(p, cat):
    q = point(p, cat['x'], cat['y'])
    p.touchscreen.tap(q['x'], q['y'])

def fit(p, selector, w, h):
    r = p.locator(selector).bounding_box()
    return r and min(r['width'],r['height']) >= 43.9 and r['x'] >= -.5 and r['y'] >= -.5 and r['x']+r['width'] <= w+.5 and r['y']+r['height'] <= h+.5

def run(browser, engine, w, h, kind='regular'):
    context = browser.new_context(viewport={'width': w, 'height': h}, has_touch=True, device_scale_factor=2, reduced_motion='reduce')
    seed = {**KEEP, LEGACY: OLD, 'kittyArcadeMuted': '1', 'kittyarcade-stickers': '{"tower-first":{"at":123,"title":"First Floor"}}'}
    if kind == 'protected':
        seed[KEY] = '{"version":99,"scenes":{"keep":true}}'
        seed[LEGACY] = '{unreadable'
    script = 'if(!sessionStorage.seed){' + ''.join('localStorage.setItem('+json.dumps(k)+','+json.dumps(v)+');' for k,v in seed.items()) + 'sessionStorage.seed="1";}'
    if kind == 'quota':
        script += 'const put=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==="'+KEY+'"||k==="'+LEGACY+'")throw new DOMException("full","QuotaExceededError");return put.call(this,k,v)};'
    context.add_init_script(script)
    p = context.new_page(); errors=[]
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.on('response', lambda r: errors.append(str(r.status)+' '+r.url) if r.status>=400 else None)
    p.goto(BASE+'/wheres-kitty/', wait_until='networkidle')
    p.wait_for_function('KittySearch.snapshot().ready')
    tag = f'{engine} {w}x{h} {kind}'
    p.locator('#play').click()
    check(tag+' original default and bytes survive loading', state(p)['scene']=='forest' and p.evaluate('(k)=>localStorage.getItem(k)',LEGACY)==seed[LEGACY])
    p.locator('#littleLooks').click()
    if kind != 'regular':
        cats = p.evaluate('KittySearch.cats()')
        for cat in cats: tap(p,cat)
        p.wait_for_function('KittySearch.snapshot().won')
        check(tag+' protected or full storage leaves the search playable', state(p)['found'][3]==[0,1])
        check(tag+' previous records stay byte-exact',p.evaluate('(k)=>localStorage.getItem(k)',LEGACY)==seed[LEGACY] and p.evaluate('(k)=>localStorage.getItem(k)',KEY)==seed.get(KEY))
        check(tag+' no errors or missing artwork',not errors,errors)
        context.close();return
    for selector in ['header a','[data-sfx-toggle]','#busyLooks','#littleLooks','[data-scene="3"]','[data-scene="4"]','[data-scene="5"]','#hint','#reset','#zoomIn','#zoomOut']:
        check(tag+' target fits '+selector,fit(p,selector,w,h))
    check(tag+' two large pictured clue buttons',p.locator('#found button').count()==2 and fit(p,'#found button:first-child',w,h))
    cats=p.evaluate('KittySearch.cats()');q=point(p,cats[0]['x'],cats[0]['y'])
    p.mouse.move(q['x'],q['y']);p.mouse.down();p.locator('#board').dispatch_event('pointercancel',{'pointerId':1});p.mouse.up()
    check(tag+' canceled contact cannot find a kitty',state(p)['found'][3]==[])
    p.locator('#hint').click()
    check(tag+' first pictured clue does not reveal or find a kitty',state(p)['hintStage']==1 and state(p)['zoom']==1 and p.locator('.kitty.clued').count()==1 and state(p)['found'][3]==[])
    p.locator('#hint').click()
    check(tag+' second clue gently frames the same kitty',state(p)['zoom']>1 and state(p)['hintAt']==0 and state(p)['found'][3]==[])
    tap(p,cats[0]);check(tag+' real touch colors and saves the enlarged kitty',state(p)['found'][3]==[0])
    p.locator('[data-scene="3"]').click();cats=p.evaluate('KittySearch.cats()');tap(p,cats[1]);p.wait_for_function('KittySearch.snapshot().won')
    check(tag+' first focused picture completes without altering any original discovery',state(p)['found'][3]==[0,1] and p.evaluate('(k)=>localStorage.getItem(k)',LEGACY)==OLD)
    p.wait_for_timeout(300);p.screenshot(path=str(OUT/f'{engine}-{w}x{h}-treehouse.png'))
    for index,name in [(4,'windows'),(5,'boats')]:
        p.locator('[data-scene="'+str(index)+'"]').click();cats=p.evaluate('KittySearch.cats()')
        for cat in cats:tap(p,cat)
        p.wait_for_function('KittySearch.snapshot().won')
        check(tag+' both real kittens found in '+name,len(state(p)['found'][index])==2)
    saved=p.evaluate('(k)=>localStorage.getItem(k)',KEY);p.reload(wait_until='networkidle');p.wait_for_function('KittySearch.snapshot().ready');p.locator('#play').click();p.locator('#littleLooks').click()
    check(tag+' focused finds survive reload in their independent record',state(p)['won'] and p.evaluate('(k)=>localStorage.getItem(k)',KEY)==saved)
    p.on('dialog',lambda d:d.accept());p.locator('#reset').click();check(tag+' Restart clears only this focused picture',state(p)['found'][3]==[] and len(state(p)['found'][4])==2 and p.evaluate('(k)=>localStorage.getItem(k)',LEGACY)==OLD)
    if w==390:
        # Native keys drive the focusable board cursor close to an actual target.
        cat=p.evaluate('KittySearch.cats()[0]');s=state(p);p.locator('#board').focus()
        for axis,key1,key2 in [('x','ArrowRight','ArrowLeft'),('y','ArrowDown','ArrowUp')]:
            center=s['width' if axis=='x' else 'height']/2
            steps=round((cat[axis]-center)/18)
            for _ in range(abs(steps)):p.keyboard.press(key1 if steps>0 else key2)
        p.keyboard.press('Enter');check(tag+' native keyboard cursor can find a kitty',state(p)['found'][3]==[0])
        before=state(p)['found'];p.set_viewport_size({'width':844,'height':390});p.wait_for_timeout(80);check(tag+' rotation preserves discoveries',state(p)['found']==before);p.set_viewport_size({'width':w,'height':h})
    p.locator('#busyLooks').click();check(tag+' original three scenes and found indexes remain',p.locator('[data-scene]:visible').count()==3 and state(p)['found'][:3]==[[0,2],[1],[]])
    p.locator('#hint').click();check(tag+' original one-step hint and zoom remain',state(p)['zoom']>1)
    check(tag+' original and unrelated records and stickers remain intact',p.evaluate('(k)=>localStorage.getItem(k)',LEGACY)==OLD and all(p.evaluate('(k)=>localStorage.getItem(k)',k)==v for k,v in KEEP.items()) and p.evaluate('KittyStickers.owned()["tower-first"].at')==123 and p.evaluate('KittySFX.isMuted()'))
    check(tag+' no page overflow, errors or missing assets',not errors and p.evaluate('document.documentElement.scrollHeight<=innerHeight+1&&document.documentElement.scrollWidth<=innerWidth+1'),errors)
    context.close()

with sync_playwright() as pw:
    for engine in ['chromium','webkit']:
        browser=launch_chromium(pw) if engine=='chromium' else pw.webkit.launch()
        for w,h in [(375,667),(390,844),(667,375),(844,390),(768,1024),(1440,900)]:run(browser,engine,w,h)
        for kind in ['protected','quota']:run(browser,engine,390,844,kind)
        browser.close()
(OUT/'results.json').write_text(json.dumps(RESULTS,indent=2)+'\n')
print(f'{sum(r["ok"] for r in RESULTS)}/{len(RESULTS)} Little Search checks passed')
sys.exit(0 if all(r['ok'] for r in RESULTS) else 1)
