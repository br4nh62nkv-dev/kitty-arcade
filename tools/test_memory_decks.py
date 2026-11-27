"""Themed and original rounds, native matching, optional help and safe records."""
import json,sys
from playwright.sync_api import sync_playwright
from test_support import test_options,launch_chromium

BASE,OUT=test_options('memory_decks');RESULTS=[]
KEEP={'kittyMemory_best_4':'3','kittyMemory_best_6':'6','kittyMemory_best_10':'10','unrelated-art':'keep-exact','kitty-racing':'{"keep":true}'}
def check(name,ok,detail=''):
    RESULTS.append({'name':name,'ok':bool(ok),'detail':detail});print(('OK ' if ok else 'FAIL ')+name+(' '+str(detail) if detail else ''),flush=True)
def state(p):return p.evaluate('__kittyMemory.state()')
def fit(p,selector,w,h):
    r=p.locator(selector).bounding_box();return r and min(r['width'],r['height'])>=43.9 and r['x']>=-.5 and r['y']>=-.5 and r['x']+r['width']<=w+.5 and r['y']+r['height']<=h+.5
def groups(p):
    out={}
    for c in p.evaluate('__kittyMemory.getCards()'):out.setdefault(c['face'],[]).append(c['id'])
    return list(out.values())
def solve(p):
    for a,b in groups(p):
        p.locator('#board .card').nth(a).click();p.locator('#board .card').nth(b).click()
    p.wait_for_function('document.querySelector("#win").classList.contains("show")')
def run(browser,engine,w,h,quota=False):
    c=browser.new_context(viewport={'width':w,'height':h},has_touch=True,device_scale_factor=2,reduced_motion='reduce')
    seed={**KEEP,'kittyArcadeMuted':'1','kittyarcade-stickers':'{"tower-first":{"at":123,"title":"First Floor"}}'}
    script='if(!sessionStorage.seed){'+''.join('localStorage.setItem('+json.dumps(k)+','+json.dumps(v)+');' for k,v in seed.items())+'sessionStorage.seed="1";}'
    if quota:script+='const put=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k.startsWith("kittyMemory_best_"))throw new DOMException("full","QuotaExceededError");return put.call(this,k,v)};'
    c.add_init_script(script);p=c.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.on('response',lambda r:errors.append(str(r.status)+' '+r.url) if r.status>=400 else None)
    p.goto(BASE+'/kitty-memory/',wait_until='networkidle');tag=f'{engine} {w}x{h}'+(' quota' if quota else '')
    check(tag+' original deck and level picker remain default',state(p)['deck']=='original' and p.locator('#pick.show').is_visible() and p.locator('#deckPicker button').count()==4)
    if quota:
        p.locator('[data-deck=bakery]').click();p.locator('.lvl.easy').click();solve(p);check(tag+' full storage leaves a complete real round playable',p.evaluate('__kittyMemory.getMatches()')==4 and p.evaluate('localStorage.getItem("kittyMemory_best_bakery_4")') is None);check(tag+' every previous record stays byte-exact',all(p.evaluate('(k)=>localStorage.getItem(k)',k)==v for k,v in KEEP.items()));check(tag+' no errors',not errors,errors);c.close();return
    for selector in ['[data-deck=original]','[data-deck=garden]','[data-deck=bakery]','[data-deck=vehicles]','.lvl.easy','.lvl.medium','.lvl.hard']:
        check(tag+' picker target fits '+selector,fit(p,selector,w,h))
    p.screenshot(path=str(OUT/f'{engine}-{w}x{h}-decks.png'))
    for deck in ['original','garden','bakery','vehicles']:
        p.locator('[data-deck='+deck+']').click();p.locator('.lvl.easy').click();check(tag+' '+deck+' has eight native picture cards',p.locator('#board .card').count()==8 and len(groups(p))==4 and all(fit(p,'#board .card:nth-child('+str(i+1)+')',w,h) for i in range(8)))
        # A keyboard flip participates in the same real matching round.
        if deck=='original':
            a,b=groups(p)[0];p.locator('#board .card').nth(a).focus();p.keyboard.press('Space');check(tag+' native Space flips one original card',p.evaluate('__kittyMemory.getFlipped().length')==1);p.locator('#board .card').nth(b).click()
            for x,y in groups(p)[1:]:p.locator('#board .card').nth(x).click();p.locator('#board .card').nth(y).click()
            p.wait_for_function('document.querySelector("#win").classList.contains("show")')
        else:solve(p)
        key='kittyMemory_best_'+('' if deck=='original' else deck+'_')+'4'
        check(tag+' '+deck+' completed through real card clicks',p.evaluate('__kittyMemory.getMatches()')==4 and p.evaluate('__kittyMemory.getMoves()')==4)
        check(tag+' '+deck+' correct independent best',p.evaluate('(k)=>localStorage.getItem(k)',key)==('3' if deck=='original' else '4'))
        p.locator('#change').click()
    # Largest original rule set remains available for every theme.
    p.locator('[data-deck=bakery]').click();p.locator('#firstLook').check();p.locator('.lvl.hard').click();check(tag+' optional preview reveals all twenty cards without moves',p.locator('.card.preview').count()==20 and p.evaluate('__kittyMemory.getMoves()')==0 and state(p)['assisted'])
    p.screenshot(path=str(OUT/f'{engine}-{w}x{h}-bakery-preview.png'))
    if w==390:
        p.evaluate('Object.defineProperty(document,"hidden",{configurable:true,get:()=>true});document.dispatchEvent(new Event("visibilitychange"))');p.wait_for_timeout(2700);check(tag+' hidden preview waits rather than disappearing',state(p)['preview'] and p.evaluate('__kittyMemory.getMoves()')==0);p.evaluate('delete document.hidden;document.dispatchEvent(new Event("visibilitychange"))')
    p.wait_for_function('!__kittyMemory.getLock()',timeout=5000);check(tag+' preview closes before normal matching begins',p.locator('.card.preview').count()==0 and p.locator('.card').count()==20 and all(fit(p,'#board .card:nth-child('+str(i+1)+')',w,h) for i in range(20)))
    if w==390:
        cards=p.evaluate('__kittyMemory.getCards()');p.set_viewport_size({'width':844,'height':390});p.wait_for_timeout(80);check(tag+' rotation retains actual card order and rule set',p.evaluate('__kittyMemory.getCards()')==cards);p.set_viewport_size({'width':w,'height':h})
    p.locator('#level').click();p.locator('#firstLook').uncheck();p.locator('[data-deck=original]').click();p.locator('.lvl.easy').click()
    for attempt in range(2):
        g=groups(p);p.locator('#board .card').nth(g[0][0]).click();p.locator('#board .card').nth(g[1][0]).click();p.wait_for_function('!__kittyMemory.getLock()')
    check(tag+' two actual misses offer a gentle optional peek',p.locator('#hintPair').is_enabled() and p.evaluate('__kittyMemory.getMoves()')==2)
    p.locator('#hintPair').click();check(tag+' peek reveals one real pair without matching or a move',p.locator('.card.preview').count()==2 and p.evaluate('__kittyMemory.getMatches()')==0 and p.evaluate('__kittyMemory.getMoves()')==2 and state(p)['assisted']);p.wait_for_function('!__kittyMemory.getLock()');solve(p)
    check(tag+' helped play writes only its own result',p.evaluate('localStorage.getItem("kittyMemory_best_original_helped_4")')=='6' and p.evaluate('localStorage.getItem("kittyMemory_best_4")')=='3')
    check(tag+' original scores, unrelated progress and sticker timestamps stay intact',all(p.evaluate('(k)=>localStorage.getItem(k)',k)==v for k,v in KEEP.items()) and p.evaluate('KittyStickers.owned()["tower-first"].at')==123 and p.evaluate('KittyStickers.has("memory-first-win")') and p.evaluate('KittySFX.isMuted()'))
    p.reload(wait_until='networkidle');check(tag+' themed and helped bests survive reload without changing the default',p.evaluate('localStorage.getItem("kittyMemory_best_bakery_4")')=='4' and p.evaluate('localStorage.getItem("kittyMemory_best_original_helped_4")')=='6' and state(p)['deck']=='original')
    check(tag+' no missing assets, errors or page overflow',not errors and p.evaluate('document.documentElement.scrollHeight<=innerHeight+1&&document.documentElement.scrollWidth<=innerWidth+1'),errors);c.close()

with sync_playwright() as pw:
    for engine in ['chromium','webkit']:
        browser=launch_chromium(pw) if engine=='chromium' else pw.webkit.launch()
        for w,h in [(375,667),(390,844),(667,375),(844,390),(768,1024),(1440,900)]:run(browser,engine,w,h)
        run(browser,engine,390,844,True);browser.close()
(OUT/'results.json').write_text(json.dumps(RESULTS,indent=2)+'\n');print(f'{sum(r["ok"] for r in RESULTS)}/{len(RESULTS)} Memory deck checks passed');sys.exit(0 if all(r['ok'] for r in RESULTS) else 1)
