"""Audit fixes: real input, route records, recovery, controls and replay flow."""
import json,sys,time
from pathlib import Path
from playwright.sync_api import sync_playwright
from test_support import test_options,launch_chromium
BASE,SHOT=test_options('arcade_progress')
KEY='kittyarcade-kitty-builder-isometric-v1'
DRAFT='kittyarcade-kitty-builder-isometric-recovery-v1'
results=[]
def rec(name,ok,detail=''):
    results.append(bool(ok));print(('OK ' if ok else 'FAIL ')+name+(' '+str(detail) if detail else ''),flush=True)
def open_page(browser,size=(390,844),seed=''):
    context=browser.new_context(viewport={'width':size[0],'height':size[1]},has_touch=True,device_scale_factor=2)
    context.add_init_script("localStorage.setItem('kittyArcadeMuted','1');"+seed)
    page=context.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)));return context,page,errors
def fit(page):return page.evaluate('document.documentElement.scrollWidth<=innerWidth+1 && document.documentElement.scrollHeight<=innerHeight+1')
def snap(page):return page.evaluate('KittyIsometric.snapshot()')
def builder(page):page.goto(BASE+'/kitty-builder-isometric/',wait_until='networkidle')
def controls(browser,engine):
    for w,h in [(375,667),(390,844),(844,390),(768,1024),(1440,1000)]:
        context,page,errors=open_page(browser,(w,h))
        for route,selector in [('color-kitty','.template,.swatch,.wheelbtn'),('wheres-kitty','.tab,#hint,#reset'),('kitty-maze','.cat-option,#hintBtn,#reset,.arrow')]:
            page.goto(BASE+'/'+route+'/',wait_until='networkidle')
            if route=='wheres-kitty':page.locator('#play').click()
            if route=='kitty-maze':page.locator('#newGame').click()
            boxes=page.locator(selector).evaluate_all('(els)=>els.filter(e=>e.getClientRects().length).map(e=>({w:e.getBoundingClientRect().width,h:e.getBoundingClientRect().height}))')
            rec(f'{engine} {w}x{h} {route} touch targets',bool(boxes) and all(b['w']>=43.5 and b['h']>=43.5 for b in boxes),boxes if any(b['w']<43.5 or b['h']<43.5 for b in boxes) else '')
            rec(f'{engine} {w}x{h} {route} fits',fit(page))
            if (w,h)==(390,844):page.screenshot(path=str(SHOT/f'{engine}-{route}-phone.png'))
        builder(page);page.locator('#play').click()
        rec(f'{engine} {w}x{h} Builder bitmap stays bounded',page.locator('#garden').evaluate('(c)=>c.width*c.height<=2005000'))
        rec(f'{engine} {w}x{h} Builder play hides edit panel',not page.locator('.tools').is_visible() and not page.locator('.palette').is_visible())
        rec(f'{engine} {w}x{h} Builder camera and return usable',page.locator('#focus').is_visible() and page.locator('#play').is_visible() and fit(page))
        if (w,h) in [(390,844),(1440,1000)]:page.screenshot(path=str(SHOT/f'{engine}-builder-{w}.png'))
        page.locator('#play').click();rec(f'{engine} {w}x{h} Builder editing returns',page.locator('.tools').is_visible())
        rec(f'{engine} {w}x{h} no uncaught errors',not errors,errors);context.close()
def maze(browser,engine):
    seed="if(!sessionStorage.seeded){localStorage.setItem('kittyMaze_best_small','1');localStorage.setItem('unrelated-record','keep');sessionStorage.seeded='1';}"
    context,page,errors=open_page(browser,seed=seed);page.goto(BASE+'/kitty-maze/',wait_until='networkidle');page.keyboard.press('ArrowRight');rec(engine+' maze setup arrows safe',not errors)
    page.locator('#newGame').click();route=page.evaluate('__kittyMaze.pathFrom(0,0)');first=route[0]['dir'];opposite={'up':'down','down':'up','left':'right','right':'left'}
    for d in [first,opposite[first]]+[q['dir'] for q in route]:page.keyboard.press('Arrow'+d.title())
    rec(engine+' detours give measured route efficiency',page.evaluate("localStorage.getItem('kittyMaze_efficiency_small')")==str(100*len(route)//(len(route)+2)))
    page.locator('#next').click();route=page.evaluate('__kittyMaze.pathFrom(0,0)')
    for q in route:page.keyboard.press('Arrow'+q['dir'].title())
    rec(engine+' perfect maze earns 100 percent','100%' in page.locator('#winText').inner_text() and page.evaluate("localStorage.getItem('kittyMaze_efficiency_small')")=="100")
    rec(engine+' old raw best and unrelated record retained',page.evaluate("localStorage.getItem('kittyMaze_best_small')")=="1" and page.evaluate("localStorage.getItem('unrelated-record')")=="keep")
    page.reload();rec(engine+' efficiency survives reload','100%' in page.locator('#setupBest').inner_text() and not errors);context.close()
def recovery(browser,engine):
    original=json.dumps({'version':5,'objects':[]})
    seed='if(!sessionStorage.seeded){localStorage.setItem('+json.dumps(KEY)+','+json.dumps(original)+');localStorage.setItem("unrelated-record","keep");sessionStorage.seeded="1";}'
    context,page,errors=open_page(browser,seed=seed);builder(page)
    rec(engine+' loading creates no recovery',page.evaluate('(k)=>localStorage.getItem(k)',DRAFT) is None)
    page.locator('[data-piece=block]').click();page.wait_for_timeout(500)
    rec(engine+' preview never autosaves',page.evaluate('(k)=>localStorage.getItem(k)',DRAFT) is None)
    page.locator('#place').click();objects=snap(page)['objects'];page.wait_for_timeout(600)
    draft=json.loads(page.evaluate('(k)=>localStorage.getItem(k)',DRAFT))
    rec(engine+' committed edit has exact recovery',draft['garden']['objects']==objects and draft['base']==original)
    rec(engine+' primary bytes stay untouched',page.evaluate('(k)=>localStorage.getItem(k)',KEY)==original)
    page.reload();rec(engine+' reload restores unsaved edit',snap(page)['objects']==objects and snap(page)['dirty'] and 'recovered' in page.locator('#saveState').inner_text())
    page.locator('#new').click();page.screenshot(path=str(SHOT/f'{engine}-saved-garden-choice.png'));page.locator('#savedGarden').click()
    rec(engine+' saved garden opens without changing its bytes',snap(page)['objects']==[] and page.evaluate('(k)=>localStorage.getItem(k)',KEY)==original and page.evaluate('(k)=>localStorage.getItem(k)',DRAFT) is None)
    page.locator('#undo').click();rec(engine+' opening saved garden can be undone',snap(page)['objects']==objects and snap(page)['dirty'])
    page.locator('#save').click();saved=page.evaluate('(k)=>localStorage.getItem(k)',KEY)
    rec(engine+' Save commits and clears recovery',json.loads(saved)['objects']==objects and page.evaluate('(k)=>localStorage.getItem(k)',DRAFT) is None)
    page.locator('[data-piece=flowers]').click();page.locator('#place').click();edited=snap(page)['objects'];page.evaluate('window.dispatchEvent(new Event("pagehide"))');page.reload()
    rec(engine+' pagehide flush recovers newest edit',snap(page)['objects']==edited and len(edited)>len(objects))
    page.evaluate('(k)=>localStorage.setItem(k,JSON.stringify({version:5,objects:[]}))',KEY);page.reload()
    rec(engine+' stale recovery cannot replace newer primary',snap(page)['objects']==[])
    rec(engine+' unrelated data retained',page.evaluate("localStorage.getItem('unrelated-record')")=="keep");context.close()
    for label,protected in [('newer','{"version":9,"leave":"future recovery"}'),('newer garden','{"version":1,"base":null,"garden":{"version":9,"objects":[]}}'),('unreadable garden','{"version":1,"base":null,"garden":null}')]:
        context,page,errors=open_page(browser,seed='if(!sessionStorage.seeded){localStorage.setItem('+json.dumps(DRAFT)+','+json.dumps(protected)+');sessionStorage.seeded="1";}');builder(page)
        page.locator('[data-piece=flowers]').click();page.locator('#place').click();page.wait_for_timeout(600)
        rec(engine+' '+label+' recovery stays byte-exact',page.evaluate('(k)=>localStorage.getItem(k)',DRAFT)==protected)
        page.locator('#save').click();rec(engine+' Save also preserves '+label+' recovery',page.evaluate('(k)=>localStorage.getItem(k)',DRAFT)==protected);context.close()
    for version in [1,4]:
        fixture=(Path(__file__).parent/'fixtures'/('kitty-builder-isometric-v'+str(version)+'.json')).read_text().strip()
        seed='if(!sessionStorage.seeded){localStorage.setItem('+json.dumps(KEY)+','+json.dumps(fixture)+');sessionStorage.seeded="1";}'
        context,page,errors=open_page(browser,seed=seed);builder(page);earlier=snap(page)['objects']
        page.locator('[data-piece=flowers]').click();page.locator('#place').click();edited=snap(page)['objects'];page.wait_for_timeout(600);page.reload()
        page.locator('#new').click();page.locator('#savedGarden').click()
        rec(engine+' v'+str(version)+' saved garden opens without migration',snap(page)['objects']==earlier and page.evaluate('(k)=>localStorage.getItem(k)',KEY)==fixture)
        page.locator('#undo').click();page.locator('#save').click()
        backup='kittyarcade-kitty-builder-isometric-backup-v'+str(version)
        rec(engine+' v'+str(version)+' undo and explicit upgrade preserve exact backup',snap(page)['objects']==edited and page.evaluate('(k)=>localStorage.getItem(k)',backup)==fixture and not errors);context.close()
    seed='if(!sessionStorage.seeded){localStorage.setItem('+json.dumps(KEY)+','+json.dumps(original)+');sessionStorage.seeded="1";}const set=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='+json.dumps(DRAFT)+')throw new DOMException("full","QuotaExceededError");return set.call(this,k,v);}'
    context,page,errors=open_page(browser,seed=seed);builder(page);page.locator('[data-piece=block]').click();page.locator('#place').click();page.wait_for_timeout(600)
    rec(engine+' failed recovery leaves the primary intact',page.evaluate('(k)=>localStorage.getItem(k)',KEY)==original and 'unavailable' in page.locator('#saveState').inner_text())
    page.locator('#save').click();rec(engine+' explicit Save still works after recovery quota failure',len(json.loads(page.evaluate('(k)=>localStorage.getItem(k)',KEY))['objects'])==1 and not errors)
    page.evaluate('(k)=>localStorage.setItem(k,\'{"version":9,"objects":[]}\')',KEY);page.locator('#save').click()
    rec(engine+' newer primary from another tab needs confirmation',page.locator('#confirm').is_visible() and json.loads(page.evaluate('(k)=>localStorage.getItem(k)',KEY))['version']==9);context.close()
    future='{"version":9,"objects":[]}'
    context,page,errors=open_page(browser,seed='if(!sessionStorage.seeded){localStorage.setItem('+json.dumps(KEY)+','+json.dumps(future)+');sessionStorage.seeded="1";}');builder(page)
    page.locator('[data-piece=flowers]').click();page.locator('#place').click();page.wait_for_timeout(600)
    rec(engine+' future primary protected from recovery',page.evaluate('(k)=>localStorage.getItem(k)',KEY)==future and page.evaluate('(k)=>localStorage.getItem(k)',DRAFT) is None);context.close()
    context,page,errors=open_page(browser,seed='Object.defineProperty(window,"localStorage",{get(){throw new DOMException("denied","SecurityError")}})');builder(page);page.locator('[data-piece=flowers]').click();page.locator('#place').click();page.wait_for_timeout(600)
    rec(engine+' denied storage stays playable',len(snap(page)['objects'])>0 and not errors);context.close()
def racing(browser,engine):
    context,page,errors=open_page(browser);page.goto(BASE+'/kitty-racing/',wait_until='networkidle');page.locator('#start').click()
    rec(engine+' first race keeps introduction',page.locator('#loading').is_visible());page.wait_for_function('document.getElementById("top-status").textContent==="You steer. We zoom."')
    page.locator('#pause').click();page.locator('#back-menu').click();started=time.monotonic();page.locator('#start').click();page.wait_for_function('document.getElementById("top-status").textContent==="You steer. We zoom."');elapsed=time.monotonic()-started
    rec(engine+' replay skips intro and shortens countdown',elapsed<2.8,round(elapsed,2))
    page.locator('#pause').click();rec(engine+' quick race pauses',page.locator('#pause-layer').is_visible());page.locator('#resume').click();rec(engine+' quick race resumes',not page.locator('#pause-layer').is_visible())
    page.screenshot(path=str(SHOT/f'{engine}-racing-replay.png'));rec(engine+' scoped offline cache updated','kitty-racing-v12' in page.evaluate('fetch("sw.js").then(r=>r.text())'))
    rec(engine+' racing no errors',not errors,errors);context.close()
with sync_playwright() as playwright:
    for engine in ['chromium','webkit']:
        browser=launch_chromium(playwright) if engine=='chromium' else playwright.webkit.launch()
        controls(browser,engine);maze(browser,engine);recovery(browser,engine);racing(browser,engine);browser.close()
print(f'{sum(results)}/{len(results)} checks passed')
sys.exit(0 if all(results) else 1)
