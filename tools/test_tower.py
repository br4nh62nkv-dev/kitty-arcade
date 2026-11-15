#!/usr/bin/env python3
"""Kitty Tower: UI, stacking, modes, preservation, viewport fit, and browser regressions."""
import sys
from playwright.sync_api import sync_playwright
from test_support import test_options, launch_chromium

BASE, SHOT = test_options('tower')
results = []


def rec(label, ok, detail=''):
    results.append((label, bool(ok), str(detail)))
    print(('OK   ' if ok else 'FAIL ') + label + (' -- '+str(detail) if detail else ''), flush=True)


def state(page):
    return page.evaluate('() => __kittyTower.snapshot()')


def tick(page, seconds=.7):
    page.evaluate('(seconds) => __kittyTower.advance(seconds)', seconds)


def stack(page, offset=0):
    page.evaluate('(offset) => __kittyTower.align(offset)', offset)
    page.locator('#drop').click()
    tick(page)


def on_screen(page, selector):
    box = page.locator(selector).bounding_box()
    vp = page.viewport_size
    return box and box['width'] >= 1 and box['height'] >= 1 and box['x'] >= -1 and box['y'] >= -1 and box['x']+box['width'] <= vp['width']+1 and box['y']+box['height'] <= vp['height']+1


def attach(page):
    errors, bad = [], []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    page.on('response', lambda r: bad.append((r.status,r.url)) if r.status >= 400 else None)
    return errors, bad


def open_game(browser, w=390, h=844, manual=True, reduced=False, init=None):
    ctx = browser.new_context(viewport={'width':w,'height':h},has_touch=w<1100,is_mobile=w<600,device_scale_factor=2,reduced_motion='reduce' if reduced else 'no-preference')
    if init:
        ctx.add_init_script(init)
    page=ctx.new_page(); errors,bad=attach(page)
    page.goto(BASE+'/kitty-tower/?test=1'+('&clock=manual' if manual else ''),wait_until='networkidle')
    return ctx,page,errors,bad


def run(browser, engine):
    for name,w,h in [('small',375,667),('phone',390,844),('large-phone',430,932),('landscape',844,390),('tablet',768,1024),('desktop',1280,900)]:
        ctx,page,errors,bad=open_game(browser,w,h)
        rec(f'{engine} {name} Play visible', on_screen(page,'#primary'))
        rec(f'{engine} {name} both mode choices visible', all(on_screen(page,f'[data-mode="{mode}"]') for mode in ('little','challenge')))
        page.screenshot(path=str(SHOT/f'{engine}-{name}-start.png'))
        page.locator('#primary').click()
        for selector in ('#game','#drop','#restart','#pause','a.ka-home','[data-sfx-toggle]'):
            rec(f'{engine} {name} {selector} on screen',on_screen(page,selector))
            if selector!='#game':
                b=page.locator(selector).bounding_box()
                rec(f'{engine} {name} {selector} >=44px',b and b['width']>=43.5 and b['height']>=43.5)
        rec(f'{engine} {name} no page overflow',page.evaluate('document.documentElement.scrollHeight <= innerHeight+1 && document.documentElement.scrollWidth <= innerWidth+1'))
        rec(f'{engine} {name} high DPI canvas',page.evaluate('game.width >= game.getBoundingClientRect().width*1.9'))
        for _ in range(5): stack(page)
        rec(f'{engine} {name} five floors playable',state(page)['floor']==5)
        v=page.evaluate('() => __kittyTower.view()');s=state(page)
        active_y=v['height']-58-(s['active']['y']-v['camera'])
        rec(f'{engine} {name} moving block fully visible',active_y>=35 and active_y+24<v['height'],active_y)
        page.screenshot(path=str(SHOT/f'{engine}-{name}-play.png'))
        rec(f'{engine} {name} no errors / missing files',not errors and not bad,(errors,bad))
        ctx.close()

    seed="""localStorage.setItem('kitty-racing',JSON.stringify({garage:{keep:true},races:12}));
    localStorage.setItem('kittyarcade-favorites',JSON.stringify(['racing','color']));
    localStorage.setItem('kittyarcade-stickers',JSON.stringify({'feed-first-win':{at:1,title:'Full Belly'}}));"""
    ctx,page,errors,bad=open_game(browser)
    page.evaluate(seed)
    page.locator('#primary').click()
    # Exact and clipped placements use the same drop/land animation as normal play.
    stack(page,35)
    rec(f'{engine} imperfect overlap clips exactly',state(page)['top']['w']==223 and state(page)['top']['x']==217.5,state(page)['top'])
    stack(page);stack(page);stack(page)
    rec(f'{engine} third perfect restores a bounded width',state(page)['top']['w']==227 and state(page)['streak']==3)
    # All subsequent heights are reached by real successful drop transitions.
    for target in (10,11,25,26,50,51):
        while state(page)['floor'] < target: stack(page)
        expected=0 if target<=10 else 1 if target<=25 else 2 if target<=50 else 3
        rec(f'{engine} environment at {target}',state(page)['environment']==expected)
        v=page.evaluate('() => __kittyTower.view()');s=state(page)
        active_y=v['height']-58-(s['active']['y']-v['camera'])
        rec(f'{engine} active block visible at {target}',0<active_y<v['height']-24,active_y)
        if target in (11,26,51):page.screenshot(path=str(SHOT/f'{engine}-world-{target}.png'))
    rec(f'{engine} width recovery never exceeds starting width',state(page)['top']['w']<=258)
    rec(f'{engine} three stickers earned',page.evaluate("['tower-first','tower-ten','tower-twenty-five'].every(id=>KittyStickers.has(id))"))
    page.locator('#pause').click();before=state(page);tick(page,2)
    rec(f'{engine} manual pause freezes state',state(page)==before)
    rec(f'{engine} pause clears transient feedback',not page.locator('#feedback').evaluate("el=>el.classList.contains('show')"))
    page.set_viewport_size({'width':844,'height':390});page.wait_for_timeout(150)
    v=page.evaluate('() => __kittyTower.view()');s=state(page)
    y=v['height']-58-(s['active']['y']-v['camera'])
    rec(f'{engine} high tower survives paused rotation',state(page)==before and y>=35 and y+24<v['height'],y)
    page.screenshot(path=str(SHOT/f'{engine}-landscape-space.png'))
    page.set_viewport_size({'width':390,'height':844});page.wait_for_timeout(150)
    page.screenshot(path=str(SHOT/f'{engine}-paused.png'))
    page.locator('#primary').click()
    # A complete miss ends only this run and preserves the best.
    stack(page,state(page)['top']['w']+30);tick(page,.8)
    rec(f'{engine} miss ends with encouraging results',state(page)['phase']=='over' and page.get_by_role('button',name='Play again',exact=True).is_visible())
    rec(f'{engine} miss never awards a floor',state(page)['floor']==51)
    page.screenshot(path=str(SHOT/f'{engine}-result.png'))
    rec(f'{engine} easy best saved',page.evaluate("localStorage.getItem('kittyarcade-kitty-tower-best-little')")== '51')
    page.locator('#primary').click()
    rec(f'{engine} Play again resets run and keeps best',state(page)['floor']==0 and page.locator('#best').inner_text()=='51')
    page.locator('#restart').click();page.locator('#secondary').click()
    rec(f'{engine} cancel restart resumes same tower',state(page)['phase']=='moving' and not state(page)['paused'])
    stack(page)
    page.locator('#restart').click();page.locator('#primary').click()
    rec(f'{engine} confirm restart resets run',state(page)['floor']==0)
    # Change mode through the result screen, then verify independent scores.
    stack(page,state(page)['top']['w']+50);tick(page,1)
    page.locator('#secondary').click();page.locator('[data-mode=challenge]').click();page.locator('#primary').click()
    rec(f'{engine} Challenge uses smaller/faster blocks',state(page)['top']['w']==220 and state(page)['speed']==102)
    stack(page,7)
    rec(f'{engine} Challenge is more precise',state(page)['top']['w']==213 and state(page)['streak']==0)
    stack(page);stack(page)
    page.reload(wait_until='networkidle')
    rec(f'{engine} Little Builder remains the default',page.locator('[data-mode=little]').get_attribute('aria-pressed')=='true')
    rec(f'{engine} both bests survive reload',page.locator('#best').inner_text()=='51' and page.evaluate("localStorage.getItem('kittyarcade-kitty-tower-best-challenge')")=='3')
    rec(f'{engine} unrelated saves and old sticker unchanged',page.evaluate("JSON.parse(localStorage.getItem('kitty-racing')).garage.keep && JSON.stringify(JSON.parse(localStorage.getItem('kittyarcade-favorites')))==='[\"racing\",\"color\"]' && JSON.parse(localStorage.getItem('kittyarcade-stickers'))['feed-first-win'].at===1"))
    page.locator('#primary').click()
    page.evaluate("localStorage.setItem('kittyarcade-kitty-tower-best-little','75')")
    stack(page)
    rec(f'{engine} another tab higher best cannot be overwritten',page.evaluate("localStorage.getItem('kittyarcade-kitty-tower-best-little')")=='75' and page.locator('#best').inner_text()=='75')
    # Shared sound setting toggles in place and survives navigation.
    page.locator('[data-sfx-toggle]').click()
    rec(f'{engine} sound saved through shared preference',page.evaluate("localStorage.getItem('kittyArcadeMuted')")=='1')
    page.locator('a.ka-home').click();page.wait_for_url('**/index.html#action')
    rec(f'{engine} Home opens Action with Tower registered',page.locator('.game[data-id=tower]').count()==1)
    page.locator('.game[data-id=tower] .heart').click()
    rec(f'{engine} Tower favorites work alongside old IDs',page.evaluate("JSON.parse(localStorage.getItem('kittyarcade-favorites')).includes('tower')"))
    rec(f'{engine} no gameplay/navigation console or asset errors',not errors and not bad,(errors,bad))
    ctx.close()

    # Real clock: pointer/keyboard input, focus, app switching, and rapid taps.
    ctx,page,errors,bad=open_game(browser,manual=False)
    page.locator('#primary').click()
    page.locator('#game').tap()
    page.evaluate("() => { for(let i=0;i<40;i++) document.getElementById('drop').click(); }")
    page.wait_for_function("__kittyTower.snapshot().floor === 1 && __kittyTower.snapshot().phase !== 'dropping'",timeout=4000)
    rec(f'{engine} rapid touches produce one placement',state(page)['floor']<=1 and state(page)['phase'] in ('settling','moving'))
    page.locator('#pause').click();before=state(page);page.wait_for_timeout(300)
    rec(f'{engine} real-clock pause freezes movement',state(page)==before)
    page.locator('#primary').click();page.evaluate('window.dispatchEvent(new Event("blur"))')
    rec(f'{engine} focus loss auto-pauses',state(page)['paused'])
    page.locator('#primary').click()
    page.evaluate("Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'))")
    rec(f'{engine} hidden tab auto-pauses',state(page)['paused'])
    page.evaluate("delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))")
    rec(f'{engine} returning does not resume unexpectedly',state(page)['paused'])
    page.locator('#primary').click()
    page.set_viewport_size({'width':844,'height':390});page.wait_for_timeout(250)
    rec(f'{engine} rotation retains the playable board',on_screen(page,'#game') and on_screen(page,'#drop'))
    page.keyboard.press('p');rec(f'{engine} P key pauses',state(page)['paused']);page.keyboard.press('p')
    page.wait_for_function("__kittyTower.snapshot().phase === 'moving'",timeout=4000)
    page.locator('#game').focus();page.keyboard.down(' ');page.keyboard.down(' ')
    rec(f'{engine} Space starts only one drop',state(page)['phase']=='dropping')
    page.wait_for_function("__kittyTower.snapshot().phase === 'moving'",timeout=4000)
    held_floor=state(page)['floor'];page.keyboard.down(' ')
    rec(f'{engine} held key cannot drop the next block',state(page)['floor']==held_floor and state(page)['phase']=='moving')
    page.keyboard.up(' ')
    page.locator('#game').focus();page.keyboard.press('Enter')
    rec(f'{engine} Enter drops a ready block',state(page)['phase']=='dropping')
    rec(f'{engine} no input errors',not errors and not bad,(errors,bad));ctx.close()

    for label,init in [('corrupt',"localStorage.setItem('kittyarcade-kitty-tower-best-little','{bad json');localStorage.setItem('kittyarcade-kitty-tower-best-challenge','-15');"),('unavailable',"Object.defineProperty(window,'localStorage',{get(){throw new DOMException('Disabled','SecurityError')}})")]:
        ctx,page,errors,bad=open_game(browser,init=init,reduced=label=='corrupt')
        if label=='unavailable':
            page.emulate_media(reduced_motion='reduce')
            page.wait_for_function('__kittyTower.view().reduced')
        rec(f'{engine} {label} save starts safely',page.locator('#best').inner_text()=='0')
        page.locator('#primary').click();stack(page)
        rec(f'{engine} {label} storage still playable',state(page)['floor']==1)
        rec(f'{engine} reduced-motion honored',page.evaluate('() => __kittyTower.view().reduced'))
        for _ in range(9): stack(page)
        rec(f'{engine} {label} reduced-motion milestone has no particles',page.evaluate('KittyCelebrate._count()===0'))
        rec(f'{engine} {label} no exceptions',not errors and not bad,(errors,bad));ctx.close()


with sync_playwright() as p:
    for engine,browser in [('chromium',launch_chromium(p)),('webkit',p.webkit.launch())]:
        run(browser,engine)
        browser.close()
failed=[r for r in results if not r[1]]
print(f'\n{len(results)-len(failed)}/{len(results)} browser checks passed')
for label,_,detail in failed:print('FAIL',label,detail)
sys.exit(1 if failed else 0)
