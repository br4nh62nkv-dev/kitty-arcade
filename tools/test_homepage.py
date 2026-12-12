#!/usr/bin/env python3
"""Homepage navigation, collections, saving, accessibility, and small-screen regressions."""
import os
import re
import sys
from playwright.sync_api import sync_playwright
from test_support import test_options, launch_chromium

BASE, SHOT = test_options('homepage')
REQUIRED = {'rescue','bakery','balloons','carwash','builder','color','racing','maze','catch','claw','memory','dressup','feed','wheres','yarn','pong','blocks','invaders','mazecat','parade','tower','dash','jetpack'}
if os.environ.get('KITTY_HOME_WITH_TOWER')=='1':
    REQUIRED.add('tower')
results=[]


def rec(name,ok,detail=''):
    results.append((name,bool(ok),str(detail)))
    print(('OK   ' if ok else 'FAIL ')+name+(' -- '+str(detail) if detail else ''),flush=True)


def ids(page):
    return page.eval_on_selector_all('#grid .game','els=>els.map(el=>el.dataset.id)')


def box_ok(page,selector):
    b=page.locator(selector).bounding_box()
    return b and b['width']>=43.5 and b['height']>=43.5


def errors_on(page):
    errors,bad=[],[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
    page.on('response',lambda r:bad.append((r.status,r.url)) if r.status>=400 else None)
    return errors,bad


def open_page(browser,w=390,h=844,init=None,reduced=False):
    ctx=browser.new_context(viewport={'width':w,'height':h},has_touch=w<1100,is_mobile=w<650,device_scale_factor=2,reduced_motion='reduce' if reduced else 'no-preference')
    if init:ctx.add_init_script(init)
    page=ctx.new_page();errors,bad=errors_on(page)
    page.goto(BASE+'/',wait_until='networkidle')
    return ctx,page,errors,bad


def search(page,text):
    if not page.locator('#gameSearch').is_visible():page.locator('#toggleSearch').click()
    page.locator('#gameSearch').fill(text)


def load_covers(page):
    page.eval_on_selector_all('#grid img','imgs=>imgs.forEach(img=>img.loading="eager")')
    page.wait_for_function("[...document.querySelectorAll('#grid img')].every(img=>img.complete&&img.naturalWidth>0)")


def run(browser,engine):
    catalog_ids=None
    for label,w,h in [('small',375,667),('phone',390,844),('large-phone',430,932),('landscape',844,390),('tablet',768,1024),('desktop',1440,1000)]:
        ctx,page,errors,bad=open_page(browser,w,h)
        if catalog_ids is None:
            registered=page.evaluate('KITTY_GAMES.map(g=>g.id)')
            catalog_ids=set(registered)
            rec(f'{engine} original registry IDs preserved and unique',REQUIRED.issubset(catalog_ids) and len(registered)==len(catalog_ids),registered)
        rec(f'{engine} {label} complete unique catalog',set(ids(page))==catalog_ids and len(ids(page))==len(catalog_ids),ids(page))
        groups=page.eval_on_selector_all('#grid>.game-section','els=>els.map(el=>el.dataset.category)')
        rec(f'{engine} {label} separate category sections',groups==['create','puzzles','action','classic'],groups)
        rec(f'{engine} {label} Classic is a distinct older-player section',page.locator('.classic-section .classic-eyebrow').count()==1 and 'older kids' in page.locator('.classic-section').inner_text())
        rec(f'{engine} {label} no horizontal overflow',page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'))
        for selector in ('#surprise','[data-area=kids]','[data-area=classic]','[data-sfx-toggle]','[data-filter=all]','[data-filter=create]','[data-filter=puzzles]','[data-filter=action]','#grid .heart:first-of-type'):
            target=selector if selector!='#grid .heart:first-of-type' else '#grid .game:first-child .heart'
            if target=='#grid .game:first-child .heart':
                b=page.locator(target).first.bounding_box();ok=b and b['width']>=43.5 and b['height']>=43.5
            else:ok=box_ok(page,target)
            rec(f'{engine} {label} {selector} 44px',ok)
        rec(f'{engine} {label} sticker book compact initially',not page.locator('#stickers').evaluate('el=>el.open'))
        rec(f'{engine} {label} images reserve 4:3 space',page.locator('#grid .art').first.evaluate('el=>Math.abs(el.getBoundingClientRect().width/el.getBoundingClientRect().height-4/3)<.01'))
        if w<=430:
            cover=page.locator('#grid .game img').first.bounding_box()
            rec(f'{engine} {label} first game art within first screen',cover['y']+cover['height']<=h+1,cover)
        rec(f'{engine} {label} eager image budget stays bounded',page.locator('#grid img:not([loading=lazy])').count()<=4)
        load_covers(page)
        rec(f'{engine} {label} all original covers load',page.locator('#grid img').count()==len(catalog_ids))
        rec(f'{engine} {label} game totals omitted',not re.search(r'\b\d+\s+(?:kitty games|kids games|games?|classics?|arcade favorites)\b',page.locator('body').inner_text(),re.I))
        page.screenshot(path=str(SHOT/f'{engine}-{label}.png'))
        if label in ('phone','desktop'):
            page.screenshot(path=str(SHOT/f'{engine}-{label}-full.png'),full_page=True)
            page.locator('[data-area=classic]').click();load_covers(page)
            page.screenshot(path=str(SHOT/f'{engine}-{label}-classic.png'),full_page=True)
        rec(f'{engine} {label} clean console and assets',not errors and not bad,(errors,bad))
        ctx.close()

    # Seed only once; reload must not hide accidental save mutations.
    init="""if(!sessionStorage.getItem('homeFixture')){
      localStorage.setItem('kitty-racing',JSON.stringify({cat:'orange',races:17,garage:{keep:true}}));
      localStorage.setItem('kittyarcade-favorites',JSON.stringify(['racing','tower','future-game']));
      localStorage.setItem('kittyarcade-stickers',JSON.stringify({'feed-first-win':{at:123,title:'Full Belly'}}));
      localStorage.setItem('kittyArcadeMuted','1');
      sessionStorage.setItem('homeFixture','1');
    }"""
    ctx,page,errors,bad=open_page(browser,init=init)
    saved_racing=page.evaluate("localStorage.getItem('kitty-racing')")
    saved_stickers=page.evaluate("localStorage.getItem('kittyarcade-stickers')")
    rec(f'{engine} old favorites visible',page.locator('#favGrid .game[data-id=racing]').count()==1)
    rec(f'{engine} shared mute respected',page.locator('[data-sfx-toggle]').get_attribute('aria-pressed')=='true' or 'off' in page.locator('[data-sfx-toggle]').inner_text().lower())
    # Adding/removing affects only the chosen ID, including unseen future IDs.
    page.locator('#grid .game[data-id=memory] .heart').click()
    rec(f'{engine} adding preserves old and unknown favorites',set(page.evaluate("JSON.parse(localStorage.getItem('kittyarcade-favorites'))"))=={'racing','tower','future-game','memory'})
    page.locator('#favGrid .game[data-id=memory] .heart').focus();page.keyboard.press('Enter')
    rec(f'{engine} keyboard removal keeps collection focus',page.evaluate("document.activeElement.closest('.game').dataset.id")=='memory')
    rec(f'{engine} favorite removal preserves remaining IDs',set(page.evaluate("JSON.parse(localStorage.getItem('kittyarcade-favorites'))"))=={'racing','tower','future-game'})
    # Native storage events synchronize another tab without pruning unknown IDs.
    other=ctx.new_page();other.goto(BASE+'/',wait_until='networkidle')
    other.evaluate("localStorage.setItem('kittyarcade-favorites',JSON.stringify(['racing','memory','tower','future-game']))")
    page.wait_for_function("document.querySelector('#grid .game[data-id=memory] .heart').getAttribute('aria-pressed')==='true'")
    rec(f'{engine} cross-tab favorites update',page.locator('#favGrid .game[data-id=memory]').count()==1)
    other.close();page.bring_to_front()
    # Direct legacy hashes still filter the same categories.
    for category in ('action','create','puzzles','classic'):
        page.goto(BASE+'/?keep=1#'+category,wait_until='networkidle')
        expected=page.evaluate('(category)=>KITTY_GAMES.filter(g=>g.category===category).map(g=>g.id)',category)
        rec(f'{engine} legacy #{category} exact catalog',ids(page)==expected,(ids(page),expected))
    rec(f'{engine} Classic favorites stay in Classic context',not page.locator('#favorites').is_visible())
    page.locator('[data-area=kids]').click()
    rec(f'{engine} Kids returns entire grouped collection',set(ids(page))==catalog_ids)
    page.locator('[data-filter=puzzles]').click();page.locator('[data-filter=action]').click()
    rec(f'{engine} unrelated query params preserved',page.evaluate('location.search')=='?keep=1')
    page.go_back()
    # Same-document Back renders after hashchange. Wait for that render, then
    # read one settled grid instead of mixing locator indexes across two grids.
    page.wait_for_function("location.hash==='#puzzles'&&document.querySelectorAll('#grid .game').length===KITTY_GAMES.filter(g=>g.category==='puzzles').length")
    categories=page.eval_on_selector_all('#grid .game','es=>es.map(e=>e.dataset.cat)')
    expected=page.evaluate("KITTY_GAMES.filter(g=>g.category==='puzzles').map(g=>g.id)")
    rec(f'{engine} Back restores category',bool(categories) and all(c=='puzzles' for c in categories) and ids(page)==expected)
    # Search stays scoped, handles apostrophes/tokens, and never injects HTML.
    page.locator('[data-filter=all]').click();search(page,"where kitty")
    rec(f'{engine} token search finds apostrophe title without totals',ids(page)==['wheres'] and page.locator('#announcement').inner_text()=='Matching games shown.')
    search(page,'<img src=x onerror=alert(1)>')
    rec(f'{engine} untrusted search is plain input',page.locator('#emptyState').is_visible() and page.locator('#grid img').count()==0 and page.locator('img[src=x]').count()==0 and page.locator('#announcement').inner_text()=='No games found.')
    rec(f'{engine} empty search disables random navigation',page.locator('#surprise').is_disabled())
    page.locator('#resetFilters').click()
    rec(f'{engine} empty-state reset restores games',set(ids(page))==catalog_ids and page.locator('#gameSearch').input_value()=='')
    page.locator('[data-area=classic]').click();search(page,'kitty')
    rec(f'{engine} Classic search cannot show kids games',all(page.locator('#grid .game').nth(i).get_attribute('data-cat')=='classic' for i in range(len(ids(page)))) and len(ids(page))>0)
    page.locator('#clearSearch').click()
    page.locator('.skip-link').focus();page.keyboard.press('Enter')
    rec(f'{engine} keyboard skip retains Classic view',page.evaluate("document.activeElement.id==='collection'") and all(page.locator('#grid .game').nth(i).get_attribute('data-cat')=='classic' for i in range(len(ids(page)))))
    # Open the same sticker book from Classic; reload must retain the area.
    page.locator('.book-shortcut').click()
    page.wait_for_function("document.querySelector('.book-label').textContent==='Close sticker book'")
    rec(f'{engine} book shortcut expands native details',page.locator('#stickers').evaluate('el=>el.open'))
    page.reload(wait_until='networkidle')
    rec(f'{engine} book deep link retains context',page.locator('#stickers').evaluate('el=>el.open') and page.locator('[data-area=classic]').get_attribute('aria-current')=='page')
    rec(f'{engine} earned sticker and schema preserved',page.locator('#stickerBook .sticker-slot.got').count()==1 and 'Full Belly' in page.locator('#stickerBook .sticker-slot.got').inner_text())
    rec(f'{engine} browsing never rewrites Racing or stickers',page.evaluate("localStorage.getItem('kitty-racing')")==saved_racing and page.evaluate("localStorage.getItem('kittyarcade-stickers')")==saved_stickers)
    page.goto(BASE+'/#stickers',wait_until='networkidle')
    rec(f'{engine} direct #stickers opens book',page.locator('#stickers').evaluate('el=>el.open'))
    page.locator('#stickers>summary').focus();page.keyboard.press(' ')
    rec(f'{engine} sticker book keyboard toggle works',not page.locator('#stickers').evaluate('el=>el.open'))
    # Follow a real card and its shared Home link back to the selected category.
    page.goto(BASE+'/#puzzles',wait_until='networkidle')
    page.locator('#grid .game[data-id=memory]>a').click();page.wait_for_url('**/kitty-memory/index.html')
    page.evaluate("KittyStickers.award('memory-first-win')")
    page.go_back(wait_until='networkidle')
    rec(f'{engine} Back refreshes newly earned stickers',page.locator('#stickerBook .sticker-slot.got').count()==2)
    page.locator('#grid .game[data-id=memory]>a').click();page.wait_for_url('**/kitty-memory/index.html')
    page.locator('a.ka-home').click();page.wait_for_url('**/index.html')
    rec(f'{engine} game Home returns to All',page.evaluate('location.hash')=='' and sorted(ids(page))==sorted(page.evaluate("KITTY_GAMES.map(g=>g.id)")))
    rec(f'{engine} all interaction assets and console clean',not errors and not bad,(errors,bad));ctx.close()

    # Random picks cover the correct pool including first/last indexes.
    for category in ('all','action','puzzles','create','classic'):
        for fraction in (0,.99999):
            ctx,page,errors,bad=open_page(browser)
            page.goto(BASE+('/#'+category if category!='all' else '/'),wait_until='networkidle')
            pool=page.evaluate("(category)=>KITTY_GAMES.filter(g=>category==='classic'?g.category==='classic':g.category!=='classic'&&(category==='all'||g.category===category)).map(g=>g.url)",category)
            expected=pool[0 if fraction==0 else -1]
            page.evaluate('(fraction)=>Math.random=()=>fraction',fraction)
            page.locator('#surprise').click();page.wait_for_url('**/'+expected)
            rec(f'{engine} Surprise {category} edge {fraction}',page.url.split('#')[0].endswith(expected))
            rec(f'{engine} Surprise {category} has no asset errors',not errors and not bad,(errors,bad));ctx.close()

    ctx,page,errors,bad=open_page(browser)
    search(page,'pong')
    rec(f'{engine} kids Surprise excludes Classic-only search',ids(page)==['pong'] and page.locator('#surprise').is_disabled())
    page.locator('[data-area=classic]').click();search(page,'pong');page.locator('#surprise').click()
    page.wait_for_url('**/classic-pong/index.html')
    rec(f'{engine} Classic Surprise follows search',page.url.endswith('/classic-pong/index.html'))
    rec(f'{engine} scoped search has no asset errors',not errors and not bad,(errors,bad));ctx.close()

    for label,init in [('corrupt',"localStorage.setItem('kittyarcade-favorites','{bad');localStorage.setItem('kittyarcade-stickers','{bad');"),('unavailable',"Object.defineProperty(window,'localStorage',{get(){throw new DOMException('Disabled','SecurityError')}})"),('quota',"Storage.prototype.setItem=function(){throw new DOMException('Full','QuotaExceededError')}")]:
        ctx,page,errors,bad=open_page(browser,init=init,reduced=True)
        button=page.locator('#grid .game[data-id=memory] .heart');button.click()
        rec(f'{engine} {label} favorites work for current visit',button.get_attribute('aria-pressed')=='true' and page.locator('#favGrid .game[data-id=memory]').count()==1)
        button.click();rec(f'{engine} {label} favorite can be removed',button.get_attribute('aria-pressed')=='false')
        rec(f'{engine} {label} reduced motion disables transitions',page.locator('#grid .game').first.evaluate("el=>getComputedStyle(el).transitionDuration")=='0s')
        rec(f'{engine} {label} still renders catalog',set(ids(page))==catalog_ids)
        rec(f'{engine} {label} fails safely',not errors and not bad,(errors,bad));ctx.close()

    if 'tower' in catalog_ids:
        ctx,page,errors,bad=open_page(browser)
        page.locator('[data-filter=action]').click()
        page.locator('#grid .game[data-id=tower]>a').click();page.wait_for_url('**/kitty-tower/index.html')
        page.locator('#primary').click();page.locator('#drop').click()
        page.wait_for_function("document.getElementById('floor').textContent==='1'",timeout=4000)
        page.locator('a.ka-home').click();page.wait_for_url('**/index.html')
        rec(f'{engine} combined preview Tower play and Home',page.locator('#grid .game[data-id=tower]').count()==1)
        rec(f'{engine} combined preview preserves Tower progress',page.evaluate("localStorage.getItem('kittyarcade-kitty-tower-best-little')==='1' && KittyStickers.has('tower-first')"))
        rec(f'{engine} combined preview assets and console clean',not errors and not bad,(errors,bad));ctx.close()

    # A future catalog entry renders without any homepage edits or hard-coded cards.
    ctx=browser.new_context(viewport={'width':390,'height':844},has_touch=True)
    page=ctx.new_page();errors,bad=errors_on(page)
    source=page.request.get(BASE+'/games.js').text()+"\nKITTY_GAMES.push({id:'future',name:'Mittens Adventure',url:'kitty-memory/index.html',cover:'assets/covers/memory.webp',category:'action',tag:'Action',alt:'Mittens Adventure'});"
    page.route('**/games.js',lambda route:route.fulfill(status=200,content_type='application/javascript',body=source))
    page.goto(BASE+'/',wait_until='networkidle')
    rec(f'{engine} new registry entry is automatic',page.locator('#grid .game[data-id=future]').count()==1 and len(ids(page))==len(catalog_ids)+1)
    page.locator('[data-filter=action]').click();rec(f'{engine} future entry follows its category',page.locator('#grid .game[data-id=future]').count()==1)
    rec(f'{engine} future entry clean console',not errors and not bad,(errors,bad));ctx.close()


with sync_playwright() as p:
    for engine,browser in [('chromium',launch_chromium(p)),('webkit',p.webkit.launch())]:
        run(browser,engine);browser.close()
failed=[r for r in results if not r[1]]
print(f'\n{len(results)-len(failed)}/{len(results)} homepage checks passed')
for name,_,detail in failed:print('FAIL',name,detail)
sys.exit(1 if failed else 0)
