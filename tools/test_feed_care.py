"""Cozy Feed: genuine gestures, care stages, legacy preservation and responsive views."""
import json,sys
from playwright.sync_api import sync_playwright
from test_support import test_options,launch_chromium
BASE,SHOT=test_options('feed_care');KEY='kittyarcade-kitty-feed-care-v1';checks=[]
KEEP={'kittyFeed_best_wrongs':'2','kittyFeed_best_time':'14.5','kittyarcade-favorites':'["feed","future-game"]','kitty-dressup-outfit':'{"hat":"top"}','kittyarcade-color-kitty-tabby':'preserved-art','kittyarcade-kitty-builder-isometric-v1':'{"version":9,"objects":[]}'}
def rec(name,ok,detail=''):
    checks.append(bool(ok));print(('OK ' if ok else 'FAIL ')+name+(' '+str(detail) if detail else ''),flush=True)
def snap(page):return page.evaluate('FeedCare.snapshot()')
def open_page(browser,w=390,h=844,seed='',motion='reduce'):
    context=browser.new_context(viewport={'width':w,'height':h},has_touch=True,device_scale_factor=2,reduced_motion=motion)
    context.add_init_script("localStorage.setItem('kittyArcadeMuted','1');"+seed);page=context.new_page();errors=[];bad=[]
    page.on('pageerror',lambda e:errors.append(str(e)));page.on('response',lambda r:bad.append(r.url) if r.status>=400 else None)
    page.goto(BASE+'/kitty-feed/',wait_until='networkidle');page.wait_for_function('FeedCare.ready()');return context,page,errors,bad
def point(page,x,y):return page.evaluate('([x,y])=>FeedCare.screen(x,y)',[x,y])
def hold(page,x,y,ms,until=None):
    # Manual pointer input needs the same settled layout as locator.click.
    page.evaluate('new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))')
    q=point(page,x,y);page.mouse.move(q['x'],q['y']);page.mouse.down()
    if until:page.wait_for_function(until)
    else:page.wait_for_timeout(ms)
    page.mouse.up()
def button_meal(page,food):
    page.locator('[data-food='+food+']').click()
    for _ in range(4):page.locator('#toolAction').click()
    page.locator('#serve').click();page.wait_for_function('FeedCare.snapshot().stage===3')
    for _ in range(4):page.locator('#toolAction').click()
    for _ in range(5):page.locator('#toolAction').click()
def visible_fit(page,selector):
    return page.locator(selector).evaluate('(e)=>{const r=e.getBoundingClientRect();return r.width>=43.5&&r.height>=43.5&&r.left>=-1&&r.top>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1}')
def layouts(browser,engine):
    for label,w,h in [('small',320,568),('short',375,667),('phone',390,844),('large-phone',430,932),('landscape-small',667,375),('landscape',844,390),('tablet',768,1024),('desktop',1440,1000)]:
        context,page,errors,bad=open_page(browser,w,h,motion='no-preference')
        rec(f'{engine} {label} starts with all pictured food choices',page.locator('[data-food]').count()==6 and all(visible_fit(page,'[data-food='+f+']') for f in ['kibble','fish','chicken','egg','turkey','shrimp']))
        rec(f'{engine} {label} has no page overflow',page.evaluate('document.documentElement.scrollWidth<=innerWidth+1&&document.documentElement.scrollHeight<=innerHeight+1'))
        rec(f'{engine} {label} game has useful height',page.locator('#nook').bounding_box()['height']>=150)
        if label in ['phone','tablet','desktop','small','landscape']:page.screenshot(path=str(SHOT/f'{engine}-{label}-choose.png'))
        page.locator('[data-food=fish]').click()
        rec(f'{engine} {label} big tool stays on screen',visible_fit(page,'#toolAction'))
        for _ in range(4):page.locator('#toolAction').click()
        rec(f'{engine} {label} filled bowl enables serving',snap(page)['portion']==1 and visible_fit(page,'#serve') and page.locator('#serve').is_enabled())
        if label in ['phone','desktop']:page.screenshot(path=str(SHOT/f'{engine}-{label}-full-bowl.png'))
        page.locator('#serve').click();page.wait_for_timeout(800)
        if label in ['phone','desktop']:page.screenshot(path=str(SHOT/f'{engine}-{label}-eating.png'))
        page.locator('#pause').click();before=snap(page);page.wait_for_timeout(250);rec(f'{engine} {label} eating pauses exactly',snap(page)==before and page.locator('#pauseScreen').is_visible())
        page.locator('#resume').click();page.wait_for_function('FeedCare.snapshot().stage===3')
        for _ in range(4):page.locator('#toolAction').click()
        for _ in range(5):page.locator('#toolAction').click()
        rec(f'{engine} {label} complete care cycle',snap(page)['completed']==1 and snap(page)['meals']==1 and visible_fit(page,'#another'))
        if label in ['phone','tablet','desktop','small','landscape']:page.screenshot(path=str(SHOT/f'{engine}-{label}-happy.png'))
        page.goto(BASE+'/kitty-feed/quick.html',wait_until='networkidle')
        rec(f'{engine} {label} retained quick game fits',page.evaluate('document.documentElement.scrollWidth<=innerWidth+1') and all(visible_fit(page,'#foods button:nth-child('+str(i)+')') for i in [1,2,3]))
        rec(f'{engine} {label} clean scripts and assets',not errors and not bad,(errors,bad) if errors or bad else '')
        context.close()
def gestures(browser,engine):
    context,page,errors,bad=open_page(browser,motion='no-preference');page.locator('[data-food=kibble]').click();hold(page,100,100,300)
    rec(engine+' holding away from the bowl adds nothing',snap(page)['portion']==0)
    hold(page,600,535,650,until='FeedCare.snapshot().portion>=.25');partial=snap(page)['portion'];rec(engine+' real hold fills locally and gradually',.15<partial<.65,partial)
    page.reload();rec(engine+' partial scoops return exactly',abs(snap(page)['portion']-partial)<1e-8)
    hold(page,600,535,2300);rec(engine+' held scoop completes the bowl',snap(page)['portion']==1)
    page.locator('#serve').click();page.wait_for_timeout(500);page.reload();rec(engine+' interrupted meal waits to be served',snap(page)['stage']==1 and snap(page)['meals']==0)
    page.locator('#serve').click();page.wait_for_function('FeedCare.snapshot().stage===3');hold(page,805,565,2000)
    rec(engine+' real jug hold fills water and opens brush',snap(page)['water']==1 and snap(page)['stage']==4)
    for row in [230,320,410,280]:
        a=point(page,280,row);b=point(page,710,row);page.mouse.move(a['x'],a['y']);page.mouse.down();page.mouse.move(b['x'],b['y'],steps=12);page.mouse.up()
    rec(engine+' genuine brush strokes complete care',snap(page)['completed']==1 and snap(page)['stage']==5)
    page.screenshot(path=str(SHOT/f'{engine}-gesture-happy.png'));page.reload();rec(engine+' finished care returns without recounting',snap(page)['stage']==5 and snap(page)['completed']==1 and snap(page)['meals']==1)
    page.locator('#another').click();page.locator('#free').click();rec(engine+' free play hides pictured request',not page.locator('#requestCard').is_visible() and snap(page)['mode']=='free')
    page.locator('[data-food=egg]').focus();page.keyboard.press('Enter')
    for _ in range(4):page.locator('#toolAction').focus();page.keyboard.press('Space')
    rec(engine+' keyboard can prepare a full bowl',snap(page)['portion']==1)
    page.locator('#help').click();rec(engine+' help pauses tools',snap(page)['paused'] and page.locator('#dialog').is_visible());page.locator('#dialog button').click();page.wait_for_function('!document.getElementById("dialog").open&&!FeedCare.snapshot().paused');rec(engine+' help returns to same activity',not snap(page)['paused'] and snap(page)['portion']==1)
    page.locator('#help').click();page.keyboard.press('Escape');page.wait_for_function('!document.getElementById("dialog").open&&!FeedCare.snapshot().paused');rec(engine+' Escape closes help and resumes',not page.locator('#dialog').is_visible() and not snap(page)['paused'])
    rec(engine+' gestures and keyboard have no errors',not errors and not bad);context.close()
def preservation(browser,engine):
    seed='if(!sessionStorage.seed){'+''.join('localStorage.setItem('+json.dumps(k)+','+json.dumps(v)+');' for k,v in KEEP.items())+'sessionStorage.seed="1";}'
    context,page,errors,bad=open_page(browser,seed=seed)
    for food in ['kibble','fish','chicken','egg','turkey','shrimp']:
        button_meal(page,food)
        if food!='shrimp':page.locator('#another').click()
    rec(engine+' all six foods support complete care',snap(page)['meals']==6 and snap(page)['completed']==6 and len(snap(page)['seen'])==6)
    rec(engine+' five kind meals award existing feed stickers',page.evaluate('KittyStickers.has("feed-first-win")&&KittyStickers.has("feed-perfect")'))
    rec(engine+' old bests and other game data stay exact',all(page.evaluate('(k)=>localStorage.getItem(k)',k)==v for k,v in KEEP.items()))
    saved=page.evaluate('(k)=>localStorage.getItem(k)',KEY);rec(engine+' compact progress saves without image data',len(saved)<400 and 'base64' not in saved)
    page.locator('.quick-link').click();rec(engine+' original quick game is available with its records',page.evaluate('!!window.__kittyFeed') and '2 misses' in page.locator('#bestLine').inner_text())
    rec(engine+' all original quick foods and rules remain',page.evaluate('__kittyFeed.FOODS.length===9&&__kittyFeed.FOODS.filter(f=>f.good).length===6'))
    page.locator('.cozy-link').click();page.wait_for_function('!!window.FeedCare');rec(engine+' returning keeps cozy progress',snap(page)['completed']==6)
    context.close()
    for label,raw in [('future','{"version":9,"leave":"exact"}'),('corrupt','broken'),('oversized','x'*1801)]:
        seed='if(!sessionStorage.seed){localStorage.setItem('+json.dumps(KEY)+','+json.dumps(raw)+');sessionStorage.seed="1";}'
        context,page,errors,bad=open_page(browser,seed=seed);page.locator('[data-food=fish]').click();page.locator('#toolAction').click();page.wait_for_timeout(300)
        rec(engine+' '+label+' data leaves play usable',snap(page)['portion']==.25 and not errors)
        if label=='future':rec(engine+' newer schema stays byte-exact',page.evaluate('(k)=>localStorage.getItem(k)',KEY)==raw)
        context.close()
    context,page,errors,bad=open_page(browser,seed='CanvasRenderingContext2D.prototype.roundRect=undefined;');page.locator('[data-food=fish]').click();page.locator('#toolAction').click();rec(engine+' older canvas API keeps art and controls usable',snap(page)['portion']==.25 and not errors and not bad);context.close()
    for label,seed in [('denied','Object.defineProperty(window,"localStorage",{get(){throw new DOMException("denied","SecurityError")}})'),('quota','const native=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='+json.dumps(KEY)+')throw new DOMException("full","QuotaExceededError");return native.call(this,k,v)}')]:
        context,page,errors,bad=open_page(browser,seed=seed);page.locator('[data-food=fish]').click();page.locator('#toolAction').click();page.wait_for_timeout(300);rec(engine+' '+label+' storage keeps play available',snap(page)['portion']==.25 and not errors);context.close()
with sync_playwright() as playwright:
    for engine in ['chromium','webkit']:
        browser=launch_chromium(playwright) if engine=='chromium' else playwright.webkit.launch()
        layouts(browser,engine);gestures(browser,engine);preservation(browser,engine);browser.close()
print(f'{sum(checks)}/{len(checks)} Feed care checks passed')
sys.exit(0 if all(checks) else 1)
