"""Where's Kitty (Dec 2026 pictures): exact kitty fills, tap forgiveness, layout fit,
friendly restart, little looks, saved progress and preservation of every older record."""
import json, os, sys
from playwright.sync_api import sync_playwright
from test_support import test_options, launch_chromium

BASE, OUT = test_options('wheres_kitty')
RESULTS = []
KEY = 'kittyarcade-wheres-kitty-v2'
OLD = {'kittyarcade-wheres-kitty-progress': '[[0,2],[1],[]]',
       'kittyarcade-wheres-kitty-little-v1': '{"version":1,"scenes":{"treehouse":[0],"windows":[],"boats":[]}}',
       'kitty-racing': '{"coins":42,"keep":true}', 'kittyarcade-favorites': '["wheres","yarn"]',
       'unrelated-art': 'keep-exact'}
STICKERS = '{"tower-first":{"at":123,"title":"First Floor"}}'

def check(name, ok, detail=''):
    RESULTS.append({'name': name, 'ok': bool(ok), 'detail': str(detail)[:300]})
    print(('OK ' if ok else 'FAIL ') + name + (' ' + str(detail)[:300] if (detail and not ok) else ''), flush=True)

def snap(p): return p.evaluate('KittySearch.snapshot()')

def screen_point(p, x, y):
    return p.evaluate('([x,y])=>{const r=document.querySelector("#board").getBoundingClientRect(),s=KittySearch.snapshot();return {x:r.left+(x*s.zoom+s.dx)*r.width/s.width,y:r.top+(y*s.zoom+s.dy)*r.height/s.height}}', [x, y])

def tap_world(p, x, y):
    q = screen_point(p, x, y); p.touchscreen.tap(q['x'], q['y'])

def tap_cat(p, cat): tap_world(p, cat['x'], cat['y'])

def fits(p, sel, w, h):
    r = p.locator(sel).first.bounding_box()
    return bool(r) and min(r['width'], r['height']) >= 43.9 and r['x'] >= -.5 and r['y'] >= -.5 and r['x'] + r['width'] <= w + .5 and r['y'] + r['height'] <= h + .5

def choose(p, index):
    p.locator('#pictures').click(); p.locator(f'[data-scene="{index}"]').click(); p.wait_for_timeout(60)

EXACT = r'''async (id)=>{
  const s=KittySearch.snapshot(), cat=KittySearch.cats()[id], name=s.scene;
  const load=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src;});
  const [lines,fin,mask]=await Promise.all(['lines.webp','final.webp','masks.png'].map(n=>load('art/'+name+'-'+n)));
  const grab=img=>{const c=document.createElement('canvas');c.width=1920;c.height=1080;const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;g.drawImage(img,0,0);return g.getImageData(0,0,1920,1080).data;};
  const L=grab(lines),F=grab(fin),M=grab(mask),B=document.querySelector('#board').getContext('2d').getImageData(0,0,1920,1080).data;
  const [x0,y0,x1,y1]=cat.bbox;let inside=0,outside=0,badIn=0,badOut=0,maskId=0;
  for(let y=Math.max(0,y0-12);y<=Math.min(1079,y1+12);y++)for(let x=Math.max(0,x0-12);x<=Math.min(1919,x1+12);x++){
    const i=(y*1920+x)*4,want=M[i]===id+1?F:L,diff=Math.max(Math.abs(B[i]-want[i]),Math.abs(B[i+1]-want[i+1]),Math.abs(B[i+2]-want[i+2]));
    if(M[i]===id+1){inside++;if(diff>4)badIn++;}else{outside++;if(diff>4)badOut++;}}
  return {inside,outside,badIn,badOut};
}'''

def seed_script(extra=None, quota=False):
    seed = {**OLD, 'kittyArcadeMuted': '1', 'kittyarcade-stickers': STICKERS, **(extra or {})}
    s = 'if(!sessionStorage.seed){' + ''.join(f'localStorage.setItem({json.dumps(k)},{json.dumps(v)});' for k, v in seed.items()) + 'sessionStorage.seed="1";}'
    if quota:
        s += 'const put=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==="' + KEY + '")throw new DOMException("full","QuotaExceededError");return put.call(this,k,v)};'
    return s, seed

def old_records_intact(p, seed):
    return all(p.evaluate('(k)=>localStorage.getItem(k)', k) == seed[k] for k in OLD) and p.evaluate('KittyStickers.owned()["tower-first"].at') == 123 and p.evaluate('KittySFX.isMuted()')

def open_game(browser, w, h, extra=None, quota=False):
    ctx = browser.new_context(viewport={'width': w, 'height': h}, has_touch=True, device_scale_factor=1 if w >= 1200 else 2, reduced_motion='reduce')
    script, seed = seed_script(extra, quota); ctx.add_init_script(script)
    p = ctx.new_page(); errors = []; dialogs = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.on('response', lambda r: errors.append(f'{r.status} {r.url}') if r.status >= 400 else None)
    p.on('dialog', lambda d: (dialogs.append(d.message), d.dismiss()))
    p.goto(BASE + '/wheres-kitty/', wait_until='networkidle'); p.wait_for_function('KittySearch.snapshot().ready')
    return ctx, p, errors, dialogs, seed

def regular(browser, engine, w, h):
    tag = f'{engine} {w}x{h}'
    ctx, p, errors, dialogs, seed = open_game(browser, w, h)
    check(tag + ' intro card shows first', p.locator('#overlay').is_visible() and p.locator('#play').is_visible())
    p.locator('#play').click()
    s = snap(p)
    check(tag + ' starts on Forest Friends with 8 kitties and no finds', s['scene'] == 'forest' and len(p.evaluate('KittySearch.cats()')) == 8 and s['found'][0] == [])
    for sel in ['#railLeft a.ka-home', '#pictures', '[data-sfx-toggle]', '#hint', '#reset', '#zoomIn', '#zoomOut']:
        check(tag + ' control fits and is 44px+ ' + sel, fits(p, sel, w, h))
    check(tag + ' Home goes to All', p.locator('a.ka-home').first.get_attribute('href') in ('/index.html', '../index.html'))
    box = p.locator('#board').bounding_box()
    if w > h:
        rl = p.locator('#railLeft').bounding_box(); rr = p.locator('#railRight').bounding_box()
        full = box['width'] >= w - 1 or box['height'] >= h - 1
        between = box['x'] >= rl['x'] + rl['width'] and box['x'] + box['width'] <= rr['x'] and (box['width'] >= rr['x'] - rl['x'] - rl['width'] - 14 or box['height'] >= h - 1)
        check(tag + ' picture fills the screen (or the space between the side buttons)', full or between, box)
    else:
        check(tag + ' portrait picture fits the width', abs(box['width'] - w) <= 1 and box['y'] >= 0 and box['y'] + box['height'] <= h, box)
    for idx in range(6):
        choose(p, idx)
        hidden = p.evaluate('''()=>{const b=document.querySelector('#board').getBoundingClientRect(),s=KittySearch.snapshot(),k=b.width/s.width;
          const rects=['#railLeft','#railRight','#found'].map(q=>document.querySelector(q)).filter(e=>e.offsetParent).map(e=>e.getBoundingClientRect());
          return KittySearch.cats().filter(c=>rects.some(r=>b.left+c.bbox[2]*k>r.left&&b.left+c.bbox[0]*k<r.right&&b.top+c.bbox[3]*k>r.top&&b.top+c.bbox[1]*k<r.bottom)).map(c=>c.label)}''')
        check(tag + f' no kitty starts under a button panel in picture {idx}', not hidden, hidden)
    choose(p, 0)
    check(tag + ' no page scrolling', p.evaluate('document.documentElement.scrollHeight<=innerHeight+1&&document.documentElement.scrollWidth<=innerWidth+1'))
    cats = p.evaluate('KittySearch.cats()')
    # canceled touch never finds
    q = screen_point(p, cats[0]['x'], cats[0]['y'])
    p.mouse.move(q['x'], q['y']); p.mouse.down(); p.locator('#board').dispatch_event('pointercancel', {'pointerId': 1}); p.mouse.up()
    check(tag + ' canceled contact cannot find a kitty', snap(p)['found'][0] == [])
    # miss far from every kitty
    tap_world(p, 960, 60)
    check(tag + ' tapping an empty spot finds nothing', snap(p)['found'][0] == [])
    # forgiveness: a tap ~24 CSS px left of the kitty's box still counts
    s = snap(p); off = 24 / (s['view']['scale'] * s['zoom'])
    c4 = cats[4]; tap_world(p, c4['bbox'][0] - off, (c4['bbox'][1] + c4['bbox'][3]) / 2)
    check(tag + ' near-miss within the 44px forgiveness counts', snap(p)['found'][0] == [4], snap(p)['found'][0])
    # nearest kitty always wins, even when a farther one is inside the radius
    nearest_ok = p.evaluate('()=>KittySearch.cats().every((c,i)=>KittySearch.catAt(c.bbox[0]-4,(c.bbox[1]+c.bbox[3])/2,900)===i)')
    check(tag + ' a tap never goes to a farther kitty', nearest_ok)
    # exact fill: real tap on kitty 0, then every pixel around it is either its finished color (inside mask) or untouched line art
    tap_cat(p, cats[0]); p.wait_for_timeout(600)
    check(tag + ' real touch finds the kitty', snap(p)['found'][0] == [4, 0])
    if snap(p)['zoom'] == 1:
        r = p.evaluate(EXACT, 0)
        check(tag + ' found kitty is filled with exactly its own pixels in the final colors', r['inside'] > 500 and r['badIn'] == 0 and r['badOut'] == 0, r)
        r = p.evaluate(EXACT, 1)
        check(tag + ' a hidden kitty stays uncolored line art', r['badOut'] == 0 and r['badIn'] > r['inside'] * .5, r)
    # hint frames a hidden kitty without finding it
    p.locator('#hint').click(); s = snap(p)
    check(tag + ' hint zooms to a hidden kitty and finds nothing', s['zoom'] > 1.5 and s['hintAt'] in range(8) and s['hintAt'] not in (0, 4) and s['found'][0] == [4, 0], s)
    hinted = s['hintAt']; tap_cat(p, cats[hinted])
    check(tag + ' the hinted kitty can be tapped while zoomed', hinted in snap(p)['found'][0])
    for _ in range(5):
        if p.locator('#zoomOut').is_enabled(): p.locator('#zoomOut').click()
    check(tag + ' zoom out returns to the whole picture', snap(p)['zoom'] == 1)
    # restart card instead of a browser dialog
    p.locator('#reset').click()
    check(tag + ' Restart opens the in-game card (no browser dialog)', p.locator('#restartCard').is_visible() and not dialogs and fits(p, '#restartYes', w, h) and fits(p, '#restartNo', w, h))
    p.locator('#restartNo').click()
    check(tag + ' Keep looking keeps the finds', len(snap(p)['found'][0]) == 3 and not p.locator('#restartCard').is_visible())
    # finish the picture
    for c in cats: tap_cat(p, c)
    p.wait_for_function('KittySearch.snapshot().won'); p.wait_for_selector('#overlay:not(.hidden)', timeout=5000)
    check(tag + ' finishing colors the page and shows the win card', p.locator('#next').is_visible() and 'wheres-scene' in p.evaluate('Object.keys(KittyStickers.owned())'))
    if w == 1920: p.screenshot(path=str(OUT / f'{engine}-{w}x{h}-forest-done.png'))
    saved = p.evaluate('(k)=>localStorage.getItem(k)', KEY)
    check(tag + ' progress saved under the new v2 key', json.loads(saved)['scenes']['forest'] == list(range(8)))
    p.locator('#next').click()
    check(tag + ' Next picture moves on to Market Street', snap(p)['scene'] == 'town' and not snap(p)['won'])
    # little looks
    for idx in (3, 4, 5):
        choose(p, idx); lc = p.evaluate('KittySearch.cats()')
        check(tag + f' little look {idx} shows 3 kitties up close', len(lc) == 3 and snap(p)['little'])
        for c in lc: tap_cat(p, c)
        p.wait_for_function('KittySearch.snapshot().won')
        p.wait_for_selector('#overlay:not(.hidden)', timeout=5000); p.locator('#play').click()
    check(tag + ' little looks complete without touching the big pictures', snap(p)['found'][3:] == [[0, 1, 2]] * 3 and snap(p)['found'][1] == [])
    choose(p, 0); p.locator('#reset').click(); p.locator('#restartYes').click()
    rec = json.loads(p.evaluate('(k)=>localStorage.getItem(k)', KEY))
    check(tag + ' Start over clears only this picture', snap(p)['found'][0] == [] and rec['scenes']['forest'] == [] and rec['scenes']['camp'] == [0, 1, 2])
    tap_cat(p, cats[2]); p.reload(wait_until='networkidle'); p.wait_for_function('KittySearch.snapshot().ready'); p.locator('#play').click()
    check(tag + ' finds survive a reload', snap(p)['found'][0] == [2] and snap(p)['found'][5] == [0, 1, 2])
    if w == 844:
        cat = cats[6]; p.locator('#board').focus(); s = snap(p); step = max(12, s['width'] / 60)
        cx, cy = s['width'] / 2, s['height'] / 2
        for key, n in [('ArrowRight' if cat['x'] > cx else 'ArrowLeft', round(abs(cat['x'] - cx) / step)), ('ArrowDown' if cat['y'] > cy else 'ArrowUp', round(abs(cat['y'] - cy) / step))]:
            for _ in range(n): p.keyboard.press(key)
        p.keyboard.press('Enter')
        check(tag + ' keyboard pointer can find a kitty', 6 in snap(p)['found'][0])
        before = snap(p)['found']; p.set_viewport_size({'width': 390, 'height': 844}); p.wait_for_timeout(120)
        check(tag + ' rotating keeps the finds and refits the picture', snap(p)['found'] == before and abs(p.locator('#board').bounding_box()['width'] - 390) <= 1)
        p.set_viewport_size({'width': w, 'height': h})
    check(tag + ' older Where\'s Kitty records, shared records, stickers and mute stay byte-exact', old_records_intact(p, seed))
    check(tag + ' no errors, dialogs or missing files', not errors and not dialogs, errors + dialogs)
    ctx.close()

def guarded(browser, engine, kind):
    tag = f'{engine} {kind}'
    extra = {KEY: '{"version":99,"scenes":{"keep":true}}'} if kind == 'protected' else None
    ctx, p, errors, dialogs, seed = open_game(browser, 844, 390, extra, quota=kind == 'quota')
    p.locator('#play').click(); choose(p, 3)
    for c in p.evaluate('KittySearch.cats()'): tap_cat(p, c)
    p.wait_for_function('KittySearch.snapshot().won')
    check(tag + ' picture stays playable', snap(p)['found'][3] == [0, 1, 2])
    check(tag + ' unreadable or full storage is never overwritten', p.evaluate('(k)=>localStorage.getItem(k)', KEY) == (extra or {}).get(KEY))
    check(tag + ' older records stay byte-exact', old_records_intact(p, seed))
    check(tag + ' no errors', not errors, errors)
    ctx.close()

with sync_playwright() as pw:
    engines = os.environ.get('KITTY_ENGINES', 'chromium,webkit').split(',')
    for engine in engines:
        browser = launch_chromium(pw) if engine == 'chromium' else pw.webkit.launch()
        for w, h in [(1920, 1080), (1280, 800), (844, 390), (667, 375), (390, 844), (768, 1024)]:
            regular(browser, engine, w, h)
        for kind in ('protected', 'quota'): guarded(browser, engine, kind)
        browser.close()
(OUT / 'results.json').write_text(json.dumps(RESULTS, indent=2) + '\n')
print(f"{sum(r['ok'] for r in RESULTS)}/{len(RESULTS)} Where's Kitty checks passed")
sys.exit(0 if all(r['ok'] for r in RESULTS) else 1)
