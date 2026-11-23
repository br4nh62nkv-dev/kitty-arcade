#!/usr/bin/env python3
"""Kitty Builder editing, real interactions, lifecycle, save and browser acceptance checks."""
import json
import sys
from playwright.sync_api import sync_playwright
from test_support import test_options, launch_chromium

BASE, SHOT = test_options('builder')
PATH = '/kitty-builder/index.html?test=1&clock=manual'
KEY = 'kittyarcade-kitty-builder-playground-v1'
results = []


def rec(name, ok, detail=''):
    results.append((name, bool(ok), str(detail)))
    print(('OK   ' if ok else 'FAIL ') + name + (' -- ' + str(detail) if detail else ''), flush=True)


def design(page):
    return page.evaluate('__kittyBuilder.design()')


def state(page):
    return page.evaluate('__kittyBuilder.state()')


def snapshot(page):
    return page.evaluate('__kittyBuilder.snapshot()')


def point(page, x, y):
    return page.evaluate('([x,y])=>__kittyBuilder.screen(x,y)', [x, y])


def click_world(page, x, y):
    p = point(page, x, y)
    page.mouse.click(p['x'], p['y'])


def open_page(browser, w=390, h=844, init=None, reduced=False, manual=True):
    ctx = browser.new_context(viewport={'width':w, 'height':h}, has_touch=w<1000,
                              is_mobile=w<600, device_scale_factor=2,
                              reduced_motion='reduce' if reduced else 'no-preference')
    if init:
        ctx.add_init_script(init)
    page = ctx.new_page()
    errors, bad = [], []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    page.on('response', lambda r: bad.append((r.status, r.url)) if r.status >= 400 else None)
    page.goto(BASE + (PATH if manual else '/kitty-builder/index.html?test=1'), wait_until='networkidle')
    return ctx, page, errors, bad


def empty(page):
    page.locator('#new').click()
    page.get_by_role('button', name='Empty garden', exact=True).click()


def add(page, kind, x, y):
    page.locator('[data-piece="' + kind + '"]').click()
    dims = page.evaluate('(type)=>BuilderModel.TYPES[type]', kind)
    click_world(page, x+dims['w']/2, y-dims['h']/2)
    return state(page)['selected']


def drag(page, source, target, pointer_cancel=False):
    a, b = point(page, *source), point(page, *target)
    page.mouse.move(a['x'], a['y'])
    page.mouse.down()
    page.mouse.move(b['x'], b['y'], steps=8)
    if pointer_cancel:
        page.locator('#garden').dispatch_event('pointercancel', {'pointerId':1})
    page.mouse.up()


def fits(page, selector, target=False):
    locator = page.locator(selector)
    box = locator.bounding_box()
    vp = page.viewport_size
    return bool(box and box['x'] >= -1 and box['y'] >= -1 and
                box['x']+box['width'] <= vp['width']+1 and
                box['y']+box['height'] <= vp['height']+1 and
                (not target or box['width'] >= 43.5 and box['height'] >= 43.5))


def run(browser, engine):
    for label, w, h in [('small',375,667),('phone',390,844),('large-phone',430,932),
                        ('landscape',844,390),('tablet',768,1024),('desktop',1440,1000)]:
        ctx, page, errors, bad = open_page(browser,w,h)
        rec(f'{engine} {label} default Free Build has all starter types',
            {p['type'] for p in design(page)['objects']} ==
            {'block','ramp','bridge','slide','trampoline','ball'})
        rec(f'{engine} {label} editor fits without scrolling',
            page.evaluate('document.documentElement.scrollWidth<=innerWidth+1 && document.documentElement.scrollHeight<=innerHeight+1'))
        for selector in ('a.ka-home','[data-sfx-toggle]','#pause','#help','#pieceSelect','#undo','#redo','#flip','#duplicate','#delete',
                         '[data-piece=block]','[data-piece=ramp]','[data-piece=bridge]','[data-piece=slide]','[data-piece=trampoline]','[data-piece=ball]',
                         '#play','#save','#new'):
            rec(f'{engine} {label} {selector} visible 44px control', fits(page,selector,True))
        rec(f'{engine} {label} high DPI drawing is bounded',
            page.locator('#garden').evaluate('el=>el.width>=el.clientWidth && el.width<=el.clientWidth*2+2'))
        before = design(page)
        page.screenshot(path=str(SHOT/f'{engine}-{label}-build.png'))
        page.locator('#play').click()
        page.evaluate('__kittyBuilder.advance(18)')
        s = snapshot(page)
        rec(f'{engine} {label} two kittens genuinely use every starter interaction',
            len(s['cats']) == 2 and all(all(c['seen'].get(kind) for kind in ('ramp','bridge','slide','bounce','nudge')) for c in s['cats']), s['metrics'])
        rec(f'{engine} {label} simulation locks editing and keeps Back to Build visible',
            page.locator('#tray').is_hidden() and page.locator('#editbar').is_hidden() and fits(page,'#play',True))
        rec(f'{engine} {label} bounce sticker follows actual kitty interaction',
            page.evaluate("KittyStickers.has('builder-bouncy')"))
        page.screenshot(path=str(SHOT/f'{engine}-{label}-play.png'))
        page.locator('#pause').click()
        paused = snapshot(page)
        page.evaluate('__kittyBuilder.advance(30)')
        rec(f'{engine} {label} pause freezes cats, balls and time', snapshot(page) == paused)
        rec(f'{engine} {label} resume control fits', fits(page,'#dialogPrimary',True))
        page.screenshot(path=str(SHOT/f'{engine}-{label}-pause.png'))
        page.locator('#dialogPrimary').click()
        page.locator('#play').click()
        rec(f'{engine} {label} Back to Build restores original layout', design(page) == before)
        rec(f'{engine} {label} clean console and asset requests', not errors and not bad, (errors,bad))
        ctx.close()

    ctx, page, errors, bad = open_page(browser)
    page.locator('#new').click()
    original = design(page)
    page.locator('#dialogCancel').click()
    rec(f'{engine} New confirmation can keep the entire design', design(page) == original)
    empty(page)
    rec(f'{engine} confirmed New makes an empty editable garden', design(page)['objects'] == [])
    # All six pieces are added through actual palette and world pointer events.
    for kind, x in [('block',160),('ramp',240),('bridge',400),('slide',480),('trampoline',608),('ball',352)]:
        if design(page)['objects']:
            empty(page)
        identifier = add(page,kind,x,400 if kind!='ball' else 192)
        objects = design(page)['objects']
        rec(f'{engine} tap-place {kind} uses the selected palette piece',
            len(objects)==1 and objects[0]['type']==kind and objects[0]['id']==identifier, objects)
        page.locator('#pieceSelect').select_option(identifier)
        if kind in ('ramp','slide'):
            page.locator('#flip').click()
            rec(f'{engine} {kind} has a real editable opposite direction', design(page)['objects'][0]['flip'])
        page.locator('#duplicate').click()
        rec(f'{engine} {kind} can be copied to supported empty space', len(design(page)['objects'])==2)
        page.locator('#delete').click()
        rec(f'{engine} {kind} removal and Undo restore the copy', len(design(page)['objects'])==1)
        page.locator('#undo').click()
        rec(f'{engine} {kind} Undo restores deleted piece', len(design(page)['objects'])==2)
        page.locator('#redo').click()
        rec(f'{engine} {kind} Redo removes it again', len(design(page)['objects'])==1)

    empty(page)
    page.locator('[data-piece=block]').click()
    target=point(page,256,368);garden=page.locator('#garden').bounding_box()
    page.mouse.click(target['x'],garden['y']+garden['height']-12)
    rec(f'{engine} tapping lower garden soil places safely on the ground',
        len(design(page)['objects'])==1 and design(page)['objects'][0]['y']==400)
    empty(page)
    palette=page.locator('[data-piece=ball]').bounding_box()
    page.touchscreen.tap(palette['x']+palette['width']/2,palette['y']+palette['height']/2)
    target=point(page,352,208);page.touchscreen.tap(target['x'],target['y'])
    rec(f'{engine} native emulated touch places exactly one toy ball',
        len(design(page)['objects'])==1 and design(page)['objects'][0]['type']=='ball')
    empty(page)
    block_id = add(page,'block',160,400)
    drag(page,(192,368),(256,368))
    rec(f'{engine} dragging moves and snaps the existing block',
        design(page)['objects'][0]['x']==224 and design(page)['objects'][0]['id']==block_id)
    moved = design(page)
    drag(page,(256,368),(320,200))
    rec(f'{engine} unsupported drag reverts without data loss', design(page)==moved and page.locator('#message').get_attribute('data-error')=='true')
    drag(page,(256,368),(320,368),pointer_cancel=True)
    rec(f'{engine} pointer cancellation retains the last committed layout', design(page)==moved)
    page.locator('#pieceSelect').select_option(block_id)
    page.locator('#garden').focus()
    page.keyboard.press('ArrowRight')
    rec(f'{engine} keyboard nudges a selected piece by the grid', design(page)['objects'][0]['x']==240)
    page.keyboard.press('Control+z')
    rec(f'{engine} keyboard undo restores the complete prior design', design(page)==moved)
    page.keyboard.press('Control+Shift+z')
    rec(f'{engine} keyboard redo reapplies the nudge', design(page)['objects'][0]['x']==240)
    # Real tray-to-world dragging, rather than calling the editor model.
    empty(page)
    source=page.locator('[data-piece=block]').bounding_box()
    target=point(page,256,368)
    page.mouse.move(source['x']+source['width']/2,source['y']+source['height']/2)
    page.mouse.down();page.mouse.move(target['x'],target['y'],steps=15);page.mouse.up()
    rec(f'{engine} dragging from tray creates one block', len(design(page)['objects'])==1 and design(page)['objects'][0]['x']==224, design(page))
    if engine=='chromium':
        client=ctx.new_cdp_session(page);a=point(page,256,368);b=point(page,320,368)
        client.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':a['x'],'y':a['y'],'id':1}]})
        client.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':b['x'],'y':b['y'],'id':1}]})
        client.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
        rec(f'{engine} native one-finger drag repositions a block',design(page)['objects'][0]['x']==288)
    # A supported bridge and attempted support removal via real UI.
    empty(page);left=add(page,'block',224,400);add(page,'block',416,400);bridge=add(page,'bridge',272,336)
    rec(f'{engine} bridge joins two real block supports',
        len(design(page)['objects'])==3 and any(p['id']==bridge and p['type']=='bridge' and p['y']==336 for p in design(page)['objects']))
    supported=design(page);page.locator('#pieceSelect').select_option(left);page.locator('#delete').click()
    rec(f'{engine} support deletion explains and preserves supported structures',
        design(page)==supported and 'on top' in page.locator('#message').inner_text())
    # Multi-touch cannot accidentally commit a selected object.
    p=point(page,256,368);q=point(page,320,368)
    if engine=='chromium':
        client.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':p['x'],'y':p['y'],'id':1},{'x':q['x'],'y':q['y'],'id':2}]})
        client.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':p['x']+20,'y':p['y'],'id':1},{'x':q['x']+20,'y':q['y'],'id':2}]})
        client.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
    else:
        page.mouse.move(p['x'],p['y']);page.mouse.down()
        page.locator('#garden').dispatch_event('pointerdown',{'pointerId':42,'pointerType':'touch','isPrimary':False,'button':0,'clientX':q['x'],'clientY':q['y']})
        page.mouse.move(q['x'],q['y']);page.mouse.up()
    rec(f'{engine} multi-touch cancels construction movement', design(page)==supported)
    # Help and empty/reset are visual and keyboard accessible.
    page.locator('#help').click()
    rec(f'{engine} help has short visual steps and native dialog focus',
        page.locator('#helpSteps').is_visible() and page.evaluate("document.activeElement.id==='dialogPrimary'"))
    page.keyboard.press('Escape')
    rec(f'{engine} Escape closes Build help without altering construction', not page.locator('#dialog').evaluate('el=>el.open') and design(page)==supported)
    page.locator('#new').click();page.locator('#dialogSecondary').click()
    rec(f'{engine} example can be restored through confirmed New',
        {p['type'] for p in design(page)['objects']}=={'block','ramp','bridge','slide','trampoline','ball'})
    rec(f'{engine} editor flows have no errors or missing assets', not errors and not bad, (errors,bad))
    ctx.close()

    # Storage fixtures seed only a disposable browser profile and only once.
    init="""if(!sessionStorage.getItem('builderSeed')){
      localStorage.setItem('kitty-racing',JSON.stringify({races:17,garage:{keep:true}}));
      localStorage.setItem('kittyarcade-favorites',JSON.stringify(['racing','future-game']));
      localStorage.setItem('kittyarcade-stickers',JSON.stringify({'feed-first-win':{at:123,title:'Full Belly'}}));
      localStorage.setItem('kittyarcade-kitty-tower-best-little','37');
      localStorage.setItem('kittyArcadeMuted','1');sessionStorage.setItem('builderSeed','1');
    }"""
    ctx, page, errors, bad = open_page(browser,init=init)
    originals=page.evaluate("Object.fromEntries(['kitty-racing','kittyarcade-favorites','kittyarcade-kitty-tower-best-little'].map(k=>[k,localStorage.getItem(k)]))")
    empty(page);add(page,'ramp',224,400)
    page.locator('#save').click()
    saved=design(page);raw=page.evaluate('(key)=>localStorage.getItem(key)',KEY)
    rec(f'{engine} explicit save is versioned construction JSON', json.loads(raw)==saved and saved['version']==1)
    rec(f'{engine} first save earns the shared existing sticker format',
        page.evaluate("KittyStickers.has('builder-first-save') && KittyStickers.owned()['feed-first-win'].at===123"))
    page.reload(wait_until='networkidle')
    rec(f'{engine} saved editable layout survives reload', design(page)==saved)
    rec(f'{engine} shared mute preference is respected', page.locator('[data-sfx-toggle]').get_attribute('aria-pressed')=='false')
    page.locator('#play').click()
    page.evaluate('__kittyBuilder.advance(3)')
    before_pause=snapshot(page)
    page.keyboard.press('p')
    frozen=snapshot(page)
    page.evaluate('__kittyBuilder.advance(20)')
    rec(f'{engine} keyboard pause freezes real simulation', frozen==snapshot(page) and frozen['paused'])
    page.set_viewport_size({'width':844,'height':390})
    rec(f'{engine} paused orientation keeps exact simulation state', snapshot(page)==frozen)
    page.locator('#dialogPrimary').click()
    page.evaluate("window.dispatchEvent(new Event('blur'))")
    rec(f'{engine} focus loss auto-pauses without fast-forward', snapshot(page)['paused'])
    page.locator('#dialogPrimary').click()
    page.evaluate("Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'))")
    rec(f'{engine} page hide auto-pauses', snapshot(page)['paused'])
    page.evaluate("Object.defineProperty(document,'hidden',{configurable:true,get:()=>false});document.dispatchEvent(new Event('visibilitychange'))")
    if not page.locator('#dialog').evaluate('el=>el.open'):
        page.locator('#pause').click()
    page.locator('#play').click() if not page.locator('#dialog').evaluate('el=>el.open') else page.locator('#dialogSecondary').click()
    rec(f'{engine} returning to Build preserves saved layout after simulation', design(page)==saved)
    rec(f'{engine} other game progress and unknown favorite IDs preserved',
        page.evaluate("(before)=>Object.entries(before).every(([k,v])=>localStorage.getItem(k)===v)",originals))
    page.locator('a.ka-home').click();page.wait_for_url('**/index.html#create')
    rec(f'{engine} Home returns to Create and shows Builder', page.locator('#grid .game[data-id=builder]').count()==1)
    page.locator('#grid .game[data-id=builder]>a').click()
    rec(f'{engine} homepage opens latest isometric Builder', '/kitty-builder-isometric' in page.url)
    page.locator('#originalBuilder').click();page.wait_for_url('**/kitty-builder/**')
    rec(f'{engine} original Builder remains alongside with its saved creation', page.evaluate("JSON.parse(localStorage.getItem('"+KEY+"'))")==saved)
    rec(f'{engine} ordinary visits do not expose test hooks', page.evaluate("typeof window.__kittyBuilder==='undefined'"))
    rec(f'{engine} save/lifecycle flows have no errors or missing assets', not errors and not bad, (errors,bad))
    ctx.close()

    cases=[
        ('bad JSON',"localStorage.setItem('"+KEY+"','{broken')"),
        ('unsafe saved fields',"localStorage.setItem('"+KEY+"',JSON.stringify({version:1,objects:[{id:'p1',type:'__proto__',x:5,y:99},{id:'p2',type:'block',x:null,y:400}]}))"),
        ('denied storage',"Object.defineProperty(window,'localStorage',{get(){throw new DOMException('Unavailable','SecurityError')}})"),
        ('full quota',"Storage.prototype.setItem=function(){throw new DOMException('Full','QuotaExceededError')}")
    ]
    for label, init_script in cases:
        ctx, page, errors, bad = open_page(browser,init=init_script,reduced=True)
        rec(f'{engine} {label} still opens a usable Free Build editor', state(page)['mode']=='build')
        empty(page);identifier=add(page,'block',224,400)
        rec(f'{engine} {label} remains editable', len(design(page)['objects'])==1)
        page.locator('#save').click()
        page.locator('#play').click();page.evaluate('__kittyBuilder.advance(2)')
        rec(f'{engine} {label} simulation remains finite', all(0<=c['x']<=800 and c['y']<=400 for c in snapshot(page)['cats']))
        rec(f'{engine} {label} reduced motion is respected', state(page)['reduced'])
        rec(f'{engine} {label} fails safely without exceptions', not errors and not bad, (errors,bad))
        ctx.close()

    future=json.dumps({'version':99,'objects':[],'keep':'future data'})
    ctx,page,errors,bad=open_page(browser,init="localStorage.setItem("+json.dumps(KEY)+","+json.dumps(future)+")")
    rec(f'{engine} future saves are recognized and protected',state(page)['futureSave'])
    page.locator('#pieceSelect').select_option('p7');page.locator('#garden').focus();page.keyboard.press('ArrowRight')
    page.wait_for_timeout(550)
    rec(f'{engine} editing cannot autosave over a newer-version garden',page.evaluate('(key)=>localStorage.getItem(key)',KEY)==future)
    page.locator('#save').click();page.locator('#dialogCancel').click()
    rec(f'{engine} overwrite cancellation retains newer save exactly', page.evaluate('(key)=>localStorage.getItem(key)',KEY)==future)
    page.locator('#save').click();page.locator('#dialogPrimary').click()
    rec(f'{engine} explicit overwrite replaces only the Builder save', json.loads(page.evaluate('(key)=>localStorage.getItem(key)',KEY))['version']==1)
    ctx.close()

    # Real clock run exercises the scheduling path omitted by deterministic fixtures.
    ctx,page,errors,bad=open_page(browser,manual=False)
    page.locator('#play').click();page.wait_for_timeout(500)
    rec(f'{engine} real animation clock moves kittens', snapshot(page)['time']>.2 and snapshot(page)['cats'][0]['x']>40)
    page.locator('#pause').click();before=snapshot(page);page.wait_for_timeout(250)
    rec(f'{engine} real-clock pause stops scheduling physics', snapshot(page)==before)
    rec(f'{engine} real clock has clean console and assets',not errors and not bad,(errors,bad))
    ctx.close()


def main():
    with sync_playwright() as p:
        for engine in ('chromium','webkit'):
            browser=launch_chromium(p) if engine=='chromium' else p.webkit.launch()
            try:
                run(browser,engine)
            finally:
                browser.close()
    failed=[(name,detail) for name,ok,detail in results if not ok]
    print(f'\n{len(results)-len(failed)}/{len(results)} Builder checks passed')
    for name,detail in failed:
        print('FAIL '+name+' '+detail)
    return 1 if failed else 0


if __name__=='__main__':
    sys.exit(main())
