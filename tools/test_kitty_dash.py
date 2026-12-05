#!/usr/bin/env python3
"""Kitty Dash browser checks: load, jump, hold-jump, duck, score, hearts, fish, pause, goal win, endless best, portrait.

Usage: python tools/test_kitty_dash.py BASE OUTDIR [engines]
Runs at 844x390 (phone sideways) and 390x844 (phone upright) in Chromium and WebKit.
"""
import json, re, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
sys.path.insert(0, str(Path(__file__).parent))
from test_support import launch_chromium  # noqa: E402

BASE = sys.argv[1].rstrip('/') if len(sys.argv) > 1 else 'http://127.0.0.1:8797'
OUT = Path(sys.argv[2] if len(sys.argv) > 2 else 'review-screens/kitty_dash'); OUT.mkdir(parents=True, exist_ok=True)
ENGINES = (sys.argv[3] if len(sys.argv) > 3 else 'chromium,webkit').split(',')
SAVES = {'kitty-racing': '{"probe":1}', 'kittyarcade-favorites': '["yarn"]',
         'kittyarcade-stickers': '{"probe-sticker":{"at":1,"title":"Probe"}}', 'kittyArcadeMuted': '1'}
UA_PHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'
EMOJI = re.compile('[\U0001F300-\U0001FAFF\u2600-\u27BF\U0001F000-\U0001F2FF]')
results = []


def rec(name, ok, detail=''):
    results.append((name, bool(ok)))
    print(('PASS ' if ok else 'FAIL ') + name + ('' if ok else f'  {detail}'), flush=True)


def st(page):
    return page.evaluate('KittyDash.state()')


# Press a key in-page and sample kitty height every frame; returns the highest point reached.
JUMP_PROBE = r'''async ([holdMs, total]) => {
  const fire = (type) => document.dispatchEvent(new KeyboardEvent(type, {key: ' ', bubbles: true, cancelable: true}));
  let max = 0, airSeen = false; const t0 = performance.now();
  fire('keydown');
  let released = false;
  await new Promise(res => { const tick = () => {
    const s = KittyDash.state(); max = Math.max(max, s.kitty.y); airSeen = airSeen || s.kitty.air;
    if (!released && performance.now() - t0 >= holdMs) { fire('keyup'); released = true; }
    if (performance.now() - t0 < total) requestAnimationFrame(tick); else res(); };
    requestAnimationFrame(tick); });
  if (!released) fire('keyup');
  return {max, airSeen, landed: !KittyDash.state().kitty.air};
}'''


def wait_phase(page, phase, timeout=4000):
    try:
        page.wait_for_function('(p)=>KittyDash.state().phase===p', arg=phase, timeout=timeout)
        return True
    except Exception:
        return False


def start(page, mode='goal', grown=False):
    if page.locator('#rotateCard').is_visible():
        page.click('#rotateOk')
    if page.locator('#grownUp').is_checked() != grown:
        page.locator('label.grown').click()
    page.click('#goalBtn' if mode == 'goal' else '#endlessBtn')
    page.click('#tapStart')
    return wait_phase(page, 'play')


def run_view(browser, engine, label, w, h):
    ctx = browser.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2, has_touch=True, user_agent=UA_PHONE)
    page = ctx.new_page(); errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: m.type == 'error' and errors.append(m.text))
    page.goto(BASE + '/index.html', wait_until='networkidle')
    page.evaluate('(s)=>{localStorage.clear();for(const k in s)localStorage.setItem(k,s[k])}', SAVES)
    page.goto(BASE + '/kitty-dash/', wait_until='networkidle'); page.wait_for_timeout(300)
    tag = f'{engine} {label}'
    portrait = h > w

    # ---- Load and layout ----
    rec(f'{tag} loads with art', page.evaluate('KittyDash.state().phase') == 'menu' and page.evaluate("document.querySelector('canvas').width>0"))
    rec(f'{tag} page does not scroll', page.evaluate('document.scrollingElement.scrollHeight<=innerHeight+1 && document.scrollingElement.scrollWidth<=innerWidth+1'))
    rec(f'{tag} home goes to All', page.get_attribute('#homeBtn', 'href') == '../index.html')
    rec(f'{tag} no emoji on the page', not EMOJI.search(page.inner_text('body')))
    if portrait:
        rec(f'{tag} turn-sideways card shows', page.locator('#rotateCard').is_visible())
        page.click('#rotateOk')
        rec(f'{tag} can still play upright (letterboxed)', not page.locator('#rotateCard').is_visible() and page.evaluate("document.getElementById('stage').getBoundingClientRect().height<innerHeight"))
    else:
        rec(f'{tag} no turn-sideways card in landscape', not page.locator('#rotateCard').is_visible())
        page.screenshot(path=str(OUT / f'{engine}-{label}-menu.png'))
    rec(f'{tag} start card fits', page.evaluate("(()=>{const r=document.querySelector('#startCard .card').getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight+1&&r.left>=0&&r.right<=innerWidth+1})()"))

    # ---- Goal run ----
    rec(f'{tag} goal run starts from tap-to-start card', start(page, 'goal'))
    s = st(page)
    rec(f'{tag} three hearts by default', s['hearts'] == 3 and s['maxHearts'] == 3, s)
    rec(f'{tag} starting speed leaves about 1.5 s or more to react', s['W'] - 100 >= 1.5 * s['speed'] if s['speed'] else False, s)
    hud = page.evaluate("""(()=>{const a=document.getElementById('homeBtn').getBoundingClientRect(),b=document.getElementById('pauseBtn').getBoundingClientRect(),d=document.getElementById('duckBtn').getBoundingClientRect();
      return {a:[a.left,a.top,a.right,a.bottom],b:[b.left,b.top,b.right,b.bottom],d:[d.left,d.top,d.right,d.bottom],vw:innerWidth,vh:innerHeight,pauseVisible:!document.getElementById('pauseBtn').hidden,duckVisible:!document.getElementById('duckBtn').hidden}})()""")
    rec(f'{tag} HUD buttons on screen and apart', hud['pauseVisible'] and hud['duckVisible'] and hud['a'][0] >= 0 and hud['b'][2] <= hud['vw'] and hud['a'][2] < hud['b'][0] and hud['d'][1] > hud['b'][3], hud)
    if not portrait:
        # Simulate an iPhone notch and home bar (47px sides, 21px bottom): HUD moves inside the safe area.
        page.evaluate("""()=>{const r=document.documentElement.style;r.setProperty('--sal','47px');r.setProperty('--sar','47px');r.setProperty('--sab','21px');
          document.getElementById('dashSafeProbe').style.padding='0px 47px 21px 47px';dispatchEvent(new Event('resize'));}""")
        page.wait_for_timeout(150)
        sa = page.evaluate("""(()=>{const a=document.getElementById('homeBtn').getBoundingClientRect(),b=document.getElementById('pauseBtn').getBoundingClientRect(),d=document.getElementById('duckBtn').getBoundingClientRect();
          return {home:a.left,pause:innerWidth-b.right,duck:innerWidth-d.right,safe:KittyDash.state().safe}})()""")
        rec(f'{tag} HUD clears the notch and home bar', sa['home'] >= 47 and sa['pause'] >= 47 and sa['duck'] >= 47 and sa['safe']['l'] > 20 and sa['safe']['b'] > 10, sa)
        page.screenshot(path=str(OUT / f'{engine}-{label}-notch.png'))
    page.wait_for_timeout(600)
    s1 = st(page)
    rec(f'{tag} score climbs while running', s1['score'] > 0 and s1['dist'] > 0, s1)
    page.evaluate('KittyDash.clear()')

    tap = page.evaluate(JUMP_PROBE, [40, 1300])
    hold = page.evaluate(JUMP_PROBE, [400, 1500])
    rec(f'{tag} tap jumps', tap['airSeen'] and tap['max'] > 50 and tap['landed'], tap)
    rec(f'{tag} holding jumps higher', hold['max'] > tap['max'] + 6, {'tap': tap, 'hold': hold})

    page.keyboard.down('ArrowDown'); page.wait_for_timeout(120)
    d1 = st(page)['kitty']['duck']
    page.keyboard.up('ArrowDown'); page.wait_for_timeout(80)
    d2 = st(page)['kitty']['duck']
    rec(f'{tag} down arrow ducks and stands back up', d1 and not d2, (d1, d2))

    box = page.locator('#duckBtn').bounding_box()
    page.mouse.move(box['x'] + box['width'] / 2, box['y'] + box['height'] / 2); page.mouse.down(); page.wait_for_timeout(120)
    d3 = st(page)['kitty']['duck']; page.mouse.up(); page.wait_for_timeout(80)
    rec(f'{tag} Duck button ducks', d3 and not st(page)['kitty']['duck'])

    cb = page.locator('canvas').bounding_box()
    sx, sy = cb['x'] + cb['width'] * 0.5, cb['y'] + cb['height'] * 0.5
    page.mouse.move(sx, sy); page.mouse.down(); page.mouse.move(sx, sy + 70, steps=4)
    page.wait_for_timeout(900)
    d4 = st(page)['kitty']['duck']; page.mouse.up(); page.wait_for_timeout(100)
    rec(f'{tag} swipe down ducks', d4 and not st(page)['kitty']['duck'])

    # Duck under a bird keeps every heart
    page.wait_for_timeout(1700)
    page.evaluate('KittyDash.clear()')
    h0 = st(page)['hearts']
    page.keyboard.down('ArrowDown'); page.evaluate('KittyDash.spawn("bird", 90)'); page.wait_for_timeout(1500); page.keyboard.up('ArrowDown')
    rec(f'{tag} ducking passes under the bluebird', st(page)['hearts'] == h0, st(page))

    # Fish treat
    f0 = st(page)
    page.evaluate('KittyDash.treat(20,false)'); page.wait_for_timeout(500)
    f1 = st(page)
    rec(f'{tag} fish treat gives bonus points', f1['fish'] == f0['fish'] + 1 and f1['score'] >= f0['score'] + 25, (f0['fish'], f1['fish'], f0['score'], f1['score']))

    # Bump loses one heart, wobble + brief invincibility
    page.evaluate('KittyDash.clear()'); page.evaluate('KittyDash.spawn("cucumber", 20)'); page.wait_for_timeout(250)
    b1 = st(page)
    rec(f'{tag} bump loses one heart with invincibility', b1['hearts'] == h0 - 1 and b1['kitty']['inv'] > 0 and b1['phase'] == 'play', b1)
    page.evaluate('KittyDash.spawn("gnome", 20)'); page.wait_for_timeout(250)
    rec(f'{tag} invincible right after a bump', st(page)['hearts'] == h0 - 1)
    if not portrait:
        page.evaluate('KittyDash.clear()'); page.evaluate('KittyDash.spawn("cucumber", 210)'); page.evaluate('KittyDash.treat(330,true)'); page.evaluate('KittyDash.spawn("bird", 420)')
        page.wait_for_timeout(1250)
        page.screenshot(path=str(OUT / f'{engine}-{label}-goal-play.png'))
        page.evaluate(JUMP_PROBE, [60, 10])
        page.wait_for_timeout(260)
        page.screenshot(path=str(OUT / f'{engine}-{label}-goal-jump.png'))
        page.wait_for_timeout(1700)

    # Pause stops the world
    page.click('#pauseBtn'); page.wait_for_timeout(150)
    p1 = st(page); page.wait_for_timeout(400); p2 = st(page)
    rec(f'{tag} pause shows card and freezes the run', p1['phase'] == 'paused' and page.locator('#pauseCard').is_visible() and abs(p2['dist'] - p1['dist']) < 0.01, (p1['dist'], p2['dist']))
    if not portrait:
        page.screenshot(path=str(OUT / f'{engine}-{label}-paused.png'))
    page.click('#resumeBtn'); page.wait_for_timeout(200)
    rec(f'{tag} resume keeps running', st(page)['phase'] == 'play' and st(page)['dist'] > p2['dist'])

    # Win the goal run via the test hook
    page.evaluate('KittyDash.clear()'); page.evaluate('KittyDash.nearGoal()')
    won = wait_phase(page, 'won', 4000)
    page.wait_for_selector('#endCard:not([hidden])', timeout=3000)
    rec(f'{tag} goal run reaches the food bowl', won and 'Dinner time' in page.inner_text('#endCard'))
    stickers = json.loads(page.evaluate("localStorage.getItem('kittyarcade-stickers')") or '{}')
    rec(f'{tag} goal sticker earned and old stickers kept', 'dash-goal' in stickers and 'probe-sticker' in stickers, stickers)
    if not portrait:
        page.wait_for_timeout(400)
        page.screenshot(path=str(OUT / f'{engine}-{label}-goal-win.png'))

    # Restart from the end card
    page.click('#againBtn')
    rec(f'{tag} play again returns to tap-to-start', page.locator('#readyCard').is_visible() and st(page)['phase'] == 'ready' and st(page)['dist'] == 0)
    page.click('#tapStart'); wait_phase(page, 'play')
    page.click('#pauseBtn'); page.click('#modesBtn')
    rec(f'{tag} choose a mode returns to the start card', page.locator('#startCard').is_visible() and st(page)['phase'] == 'menu')

    # Endless in grown-up mode: one bump ends the run and the best score is saved
    rec(f'{tag} endless grown-up run starts', start(page, 'endless', grown=True))
    rec(f'{tag} grown-up mode has one heart', st(page)['maxHearts'] == 1)
    page.wait_for_timeout(700)
    page.evaluate('KittyDash.clear()'); page.evaluate('KittyDash.addScore(700)'); page.wait_for_timeout(900)
    sky = st(page)['sky']
    rec(f'{tag} endless turns to night', sky['night'] > 0.5, sky)
    stickers = json.loads(page.evaluate("localStorage.getItem('kittyarcade-stickers')") or '{}')
    rec(f'{tag} night sticker earned', 'dash-night' in stickers)
    if not portrait:
        page.evaluate('KittyDash.spawn("gnome", 330)'); page.evaluate('KittyDash.treat(200,false)'); page.wait_for_timeout(700)
        page.screenshot(path=str(OUT / f'{engine}-{label}-endless-night.png'))
        page.evaluate('KittyDash.clear()')
    score_before = st(page)['score']
    page.evaluate('KittyDash.spawn("cucumber", 20)')
    over = wait_phase(page, 'over', 2000)
    page.wait_for_selector('#endCard:not([hidden])', timeout=3000)
    saved = json.loads(page.evaluate("localStorage.getItem('kittyarcade-kitty-dash-v1')") or '{}')
    best = saved.get('best', {}).get('endlessGrown', 0)
    rec(f'{tag} one bump ends a grown-up run', over and page.locator('#endCard').is_visible())
    rec(f'{tag} best score saved on the device', best >= score_before > 0, (best, score_before))
    if not portrait:
        page.screenshot(path=str(OUT / f'{engine}-{label}-endless-over.png'))
    page.reload(wait_until='networkidle'); page.wait_for_timeout(300)
    if page.locator('#rotateCard').is_visible():
        page.click('#rotateOk')
    rec(f'{tag} best score shown after reload', page.locator('#grownUp').is_checked() and f'Best: {best}' in page.inner_text('#endlessBest'), page.inner_text('#endlessBest'))

    # Mute is shared with the arcade
    rec(f'{tag} arcade mute respected', page.evaluate('KittySFX.isMuted()') is True and 'Sound off' in page.inner_text('#startCard'))
    kept = page.evaluate("(s)=>['kitty-racing','kittyarcade-favorites','kittyArcadeMuted'].every(k=>localStorage.getItem(k)===s[k])", SAVES)
    rec(f'{tag} other saved data untouched', kept)
    rec(f'{tag} no page errors', not errors, errors)
    ctx.close()


def main():
    with sync_playwright() as pw:
        for engine in ENGINES:
            browser = launch_chromium(pw) if engine == 'chromium' else pw.webkit.launch()
            for label, w, h in [('landscape-844x390', 844, 390), ('portrait-390x844', 390, 844)]:
                try:
                    run_view(browser, engine, label, w, h)
                except Exception as e:
                    rec(f'{engine} {label} completed without exceptions', False, f'{type(e).__name__}: {e}'[:400])
            browser.close()
    passed = sum(1 for _, ok in results if ok)
    print(f'{passed}/{len(results)} checks passed')
    return 0 if passed == len(results) else 1


if __name__ == '__main__':
    sys.exit(main())
