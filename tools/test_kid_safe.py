#!/usr/bin/env python3
"""Kid-safe touch guards, Home-to-All links, saved data, and the new-version banner.

Usage: python tools/test_kid_safe.py BASE OUTDIR
"""
import json, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

BASE = sys.argv[1].rstrip('/') if len(sys.argv) > 1 else 'http://127.0.0.1:8792'
OUT = Path(sys.argv[2] if len(sys.argv) > 2 else 'review-screens/kid_safe'); OUT.mkdir(parents=True, exist_ok=True)
sys.path.insert(0, str(Path(__file__).parent))
from check_layout_fit import PAGES  # noqa: E402

SAVES = {'kitty-racing': '{"probe":1}', 'kittyarcade-favorites': '["yarn"]',
         'kittyarcade-stickers': '{"probe":true}', 'kittyArcadeMuted': '1'}
results = []
def rec(name, ok, detail=''):
    results.append((name, bool(ok))); print(('PASS ' if ok else 'FAIL ')+name+('' if ok else f'  {detail}'), flush=True)

GUARDS = r'''() => {
  const fire = (t, ev) => { t.dispatchEvent(ev); return ev.defaultPrevented; };
  const b = document.body, cs = getComputedStyle(b), hs = getComputedStyle(document.documentElement);
  const home = document.querySelector('a.ka-home, a.home-link, header a[href*="index.html"]');
  const meta = document.querySelector('meta[name=viewport]');
  const inp = document.createElement('input'); document.body.appendChild(inp);
  const r = {
    kidsafe: document.documentElement.classList.contains('ka-kidsafe'),
    userSelect: cs.userSelect || cs.webkitUserSelect, inputSelect: getComputedStyle(inp).userSelect || getComputedStyle(inp).webkitUserSelect,
    touchAction: hs.touchAction,
    gesture: fire(b, new Event('gesturestart', {bubbles: true, cancelable: true})),
    context: fire(b, new MouseEvent('contextmenu', {bubbles: true, cancelable: true})),
    select: fire(b, new Event('selectstart', {bubbles: true, cancelable: true})),
    inputSelectAllowed: !fire(inp, new Event('selectstart', {bubbles: true, cancelable: true})),
    dbl: fire(b, new MouseEvent('dblclick', {bubbles: true, cancelable: true})),
    home: home ? home.getAttribute('href') : null,
    noZoomMeta: !!meta && /user-scalable=no/.test(meta.content),
  };
  inp.remove(); return r;
}'''

def run(engine, pw):
    browser = getattr(pw, engine).launch(**({'executable_path': '/usr/bin/google-chrome'} if engine == 'chromium' else {}))
    ctx = browser.new_context(viewport={'width': 1280, 'height': 800}, has_touch=True)
    errors = []
    page = ctx.new_page(); page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: m.type == 'error' and errors.append(m.text))
    page.goto(BASE + '/index.html', wait_until='networkidle')
    page.evaluate('(s)=>{for(const k in s)localStorage.setItem(k,s[k])}', SAVES)
    for gid, path in PAGES:
        page.goto(BASE + path, wait_until='networkidle'); page.wait_for_timeout(250)
        g = page.evaluate(GUARDS)
        ok = (g['kidsafe'] and g['userSelect'] == 'none' and g['inputSelect'] != 'none' and g['touchAction'] in ('pan-x pan-y', 'pan-y pan-x')
              and g['gesture'] and g['context'] and g['select'] and g['inputSelectAllowed'] and g['dbl'] and g['noZoomMeta'])
        rec(f'{engine} {gid} kid-safe guards', ok, g)
        if gid != 'home':
            rec(f'{engine} {gid} Home goes to All', g['home'] in ('../index.html', '/index.html', '../../index.html'), g['home'])
    kept = page.evaluate('(s)=>Object.keys(s).every(k=>localStorage.getItem(k)===s[k])', SAVES)
    rec(f'{engine} saved data survives visiting every page', kept)
    # Home really lands on All.
    page.goto(BASE + '/index.html#puzzles', wait_until='networkidle')
    page.goto(BASE + '/kitty-memory/', wait_until='networkidle')
    page.locator('a.ka-home').first.click(); page.wait_for_url('**/index.html')
    page.wait_for_timeout(300)
    rec(f'{engine} Home click shows All', page.evaluate('location.hash') == '' and
        page.locator('#grid .game').count() == page.evaluate('KITTY_GAMES.length'))
    # Homepage chips still filter.
    page.locator('[data-filter=puzzles]').first.click(); page.wait_for_timeout(200)
    rec(f'{engine} homepage chip still filters', 0 < page.locator('#grid .game').count() < page.evaluate('KITTY_GAMES.length'))
    rec(f'{engine} no console errors', not errors, errors[:5])
    ctx.close()

    # Version banner: first answer is the baseline, a changed answer shows the banner on the homepage only.
    ctx = browser.new_context(viewport={'width': 1280, 'height': 800}, has_touch=True)
    ver = {'v': 'a'}
    ctx.route('**/version.json*', lambda r: r.fulfill(status=200, content_type='application/json', headers={'Cache-Control': 'no-store'}, body=json.dumps({'version': ver['v']})))
    page = ctx.new_page()
    page.goto(BASE + '/index.html', wait_until='networkidle'); page.wait_for_timeout(300)
    rec(f'{engine} banner hidden when nothing changed', page.locator('#ka-update').count() == 0 or not page.locator('#ka-update').is_visible())
    ver['v'] = 'b'; page.evaluate('KittyVersion.check()'); page.wait_for_selector('#ka-update', state='visible', timeout=4000)
    txt = page.locator('#ka-update').inner_text()
    rec(f'{engine} banner shows after a new version', 'New games are ready' in txt, txt)
    page.screenshot(path=str(OUT / f'banner-{engine}.png'))
    page.locator('#ka-update').click(); page.wait_for_load_state('networkidle'); page.wait_for_timeout(300)
    rec(f'{engine} tapping banner refreshes', page.locator('#ka-update').count() == 0 or not page.locator('#ka-update').is_visible())
    ver['v'] = 'a'; page.goto(BASE + '/classic-yarn/', wait_until='networkidle'); page.wait_for_timeout(200)
    ver['v'] = 'c'; page.evaluate('KittyVersion.check()'); page.wait_for_timeout(600)
    rec(f'{engine} games are never interrupted by the banner', page.locator('#ka-update').count() == 0 and page.evaluate('!!window.__kaUpdateReady'))
    ctx.close()

    # Two-finger touches inside a drawing/playing canvas must reach the game (Color Kitty pinch),
    # while two-finger touches on the rest of the page are blocked so the page cannot zoom.
    ctx = browser.new_context(viewport={'width': 1280, 'height': 800}, has_touch=True)
    page = ctx.new_page(); page.goto(BASE + '/color-kitty/', wait_until='networkidle'); page.wait_for_timeout(300)
    r = page.evaluate('''()=>{const two=(t,type)=>{const e=new Event(type,{bubbles:true,cancelable:true});Object.defineProperty(e,'touches',{value:{length:2}});t.dispatchEvent(e);return e.defaultPrevented};
      const c=document.getElementById('art');return {canvasStart:two(c,'touchstart'),canvasMove:two(c,'touchmove'),pageStart:two(document.body,'touchstart'),pageMove:two(document.body,'touchmove')}}''')
    rec(f'{engine} two-finger touch reaches Color Kitty picture', not r['canvasStart'] and not r['canvasMove'], r)
    rec(f'{engine} two-finger touch on the page is blocked', r['pageStart'] and r['pageMove'], r)
    ctx.close(); browser.close()

with sync_playwright() as pw:
    for engine in ('chromium', 'webkit'):
        run(engine, pw)
bad = [n for n, ok in results if not ok]
print(f'{len(results) - len(bad)}/{len(results)} passed'); sys.exit(1 if bad else 0)
