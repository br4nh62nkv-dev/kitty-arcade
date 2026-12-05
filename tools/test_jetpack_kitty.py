#!/usr/bin/env python3
"""Jetpack Kitty browser checks: load, boost, score, hearts, pause, goal win, best score.

Usage: python tools/test_jetpack_kitty.py BASE OUTDIR
Runs Chromium and WebKit at 390x844 portrait and 844x390 landscape phone sizes.
"""
import json, re, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
sys.path.insert(0, str(Path(__file__).parent))
from test_support import launch_chromium  # noqa: E402

BASE = sys.argv[1].rstrip('/') if len(sys.argv) > 1 else 'http://127.0.0.1:8793'
OUT = Path(sys.argv[2] if len(sys.argv) > 2 else 'review-screens/jetpack_kitty'); OUT.mkdir(parents=True, exist_ok=True)
SAVES = {'kitty-racing': '{"probe":1}', 'kittyarcade-favorites': '["yarn"]',
         'kittyarcade-stickers': '{"probe":true}', 'kittyArcadeMuted': '1'}
KEY = 'kittyarcade-jetpack-kitty-v1'
UA_PHONE = ('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 '
            '(KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1')
VIEWS = {'portrait': (390, 844), 'landscape': (844, 390)}
EMOJI = re.compile('[\U0001F300-\U0001FAFF\u2600-\u27BF\U0001F000-\U0001F2FF]')
results = []


def rec(name, ok, detail=''):
    results.append((name, bool(ok)))
    print(('PASS ' if ok else 'FAIL ') + name + ('' if ok else f'  {detail}'), flush=True)


PILOT = '''(ms) => new Promise(done => {
  const end = performance.now() + ms;
  const id = setInterval(() => {
    const s = JetpackKitty.state();
    if (s.phase !== 'flying' || performance.now() > end) { clearInterval(id); done(s); return; }
    const target = (s.nextGap == null ? 250 : s.nextGap) + 6;
    if (s.y > target && s.vy > -40) JetpackKitty.boost();
  }, 16);
})'''


def state(page):
    return page.evaluate('JetpackKitty.state()')


def tap_board(page, touch):
    box = page.locator('#board').bounding_box()
    x, y = box['x'] + box['width'] * 0.6, box['y'] + box['height'] * 0.5
    if touch:
        page.touchscreen.tap(x, y)
    else:
        page.mouse.click(x, y)


def run(engine, pw, view):
    w, h = VIEWS[view]
    tag = f'{engine} {view}'
    browser = launch_chromium(pw) if engine == 'chromium' else pw.webkit.launch()
    ctx = browser.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2, has_touch=True,
                              is_mobile=engine == 'chromium', user_agent=UA_PHONE)
    page = ctx.new_page()
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: m.type == 'error' and errors.append(m.text))
    page.add_init_script('window.__dialogs=0;window.alert=window.confirm=window.prompt=function(){window.__dialogs++;return true;};')
    page.goto(BASE + '/index.html', wait_until='networkidle')
    page.evaluate('(s)=>{for(const k in s)localStorage.setItem(k,s[k]);localStorage.removeItem("%s")}' % KEY, SAVES)

    # Homepage lists the game with its cover.
    card = page.locator('#grid .game[data-id=jetpack]')
    rec(f'{tag} homepage lists Jetpack Kitty', card.count() == 1)
    if view == 'portrait':
        card.scroll_into_view_if_needed(); page.wait_for_timeout(400)
        loaded = page.evaluate("(()=>{const i=document.querySelector('#grid .game[data-id=jetpack] img');return !!i&&i.complete&&i.naturalWidth>0})()")
        rec(f'{tag} homepage cover loads', loaded)

    page.goto(BASE + '/jetpack-kitty/?seed=7', wait_until='networkidle'); page.wait_for_timeout(500)
    rec(f'{tag} start card shows two modes', page.locator('#startCard').is_visible() and page.locator('.mode').count() == 2)
    body = page.evaluate('document.body.innerText')
    rec(f'{tag} no emoji anywhere', not EMOJI.search(body), EMOJI.findall(body))
    home = page.locator('a.ka-home').first.get_attribute('href'); rec(f'{tag} Home goes to the arcade', home == '../index.html', home)
    bb = page.locator('#board').bounding_box()
    rec(f'{tag} play board fits on screen', bb['x'] >= 0 and bb['y'] >= 0 and bb['x'] + bb['width'] <= w + 0.5 and bb['y'] + bb['height'] <= h + 0.5, bb)
    rec(f'{tag} board keeps 9:16 shape', abs(bb['width'] / bb['height'] - 270 / 480) < 0.02, bb)
    page.screenshot(path=str(OUT / f'{engine}-{view}-1-start.png'))

    # Endless: get ready, never falls before the first tap.
    page.locator('[data-mode=endless]').click(); page.wait_for_timeout(1200)
    s = state(page)
    rec(f'{tag} get-ready waits for a tap', s['phase'] == 'ready' and 228 <= s['y'] <= 244 and page.locator('#readyTip').is_visible(), s)
    page.screenshot(path=str(OUT / f'{engine}-{view}-2-ready.png'))
    tap_board(page, True); page.wait_for_timeout(60)
    s = state(page)
    rec(f'{tag} tap boosts the jet pack', s['phase'] == 'flying' and s['vy'] < 0 and not page.locator('#readyTip').is_visible(), s)
    page.wait_for_timeout(250)
    y0 = state(page)['y']; page.keyboard.press('Space'); page.wait_for_timeout(60)
    rec(f'{tag} Space boosts too', state(page)['vy'] < 0, state(page))

    s = page.evaluate(PILOT, 9000)
    rec(f'{tag} flying through gaps scores', s['passed'] >= 2 and s['score'] >= s['passed'], s)
    page.screenshot(path=str(OUT / f'{engine}-{view}-3-flying.png'))

    sc = state(page)['score']; page.evaluate('JetpackKitty.test.fish()'); page.wait_for_timeout(120)
    s = state(page)
    rec(f'{tag} fish treat adds bonus points', s['fish'] >= 1 and s['score'] >= sc + 2, s)

    hearts = state(page)['hearts']; page.evaluate('JetpackKitty.test.bump()'); page.wait_for_timeout(100)
    s = state(page)
    rec(f'{tag} bump loses one heart and wobbles, not game over', s['hearts'] == hearts - 1 and s['phase'] == 'flying' and s['invuln'] > 0, s)
    page.screenshot(path=str(OUT / f'{engine}-{view}-4-bump.png'))

    # Pause and resume.
    page.locator('#pause').click(); page.wait_for_timeout(150)
    y1 = state(page)['y']; page.wait_for_timeout(400)
    s = state(page)
    rec(f'{tag} pause freezes the game', s['paused'] and page.locator('#pauseCard').is_visible() and abs(s['y'] - y1) < 0.01, s)
    page.screenshot(path=str(OUT / f'{engine}-{view}-5-paused.png'))
    page.locator('#resumeBtn').click(); page.wait_for_timeout(100)
    rec(f'{tag} resume keeps flying', not state(page)['paused'] and not page.locator('#pauseCard').is_visible())

    # Run out of hearts: game over card with the score, best saved on the device.
    page.evaluate('JetpackKitty.test.bump()'); page.wait_for_timeout(50)
    page.evaluate('JetpackKitty.test.bump()')
    page.wait_for_selector('#endCard:not([hidden])', timeout=4000); page.wait_for_timeout(200)
    final = state(page)
    saved = json.loads(page.evaluate(f'localStorage.getItem("{KEY}")') or '{}')
    rec(f'{tag} game over card after the last heart', page.locator('#endCard').is_visible() and final['phase'] == 'over', final)
    rec(f'{tag} best score saved on the device', saved.get('best', {}).get('kids') == final['score'] and final['score'] > 0, saved)
    page.screenshot(path=str(OUT / f'{engine}-{view}-6-over.png'))
    page.reload(wait_until='networkidle'); page.wait_for_timeout(300)
    rec(f'{tag} best score shows after reload', f"Best: {final['score']}" in page.locator('#bestLine').inner_text(), page.locator('#bestLine').inner_text())

    # Goal mode win (test hook skips to the 15th gap).
    page.locator('[data-mode=goal]').click(); page.wait_for_timeout(200)
    page.evaluate('JetpackKitty.boost()')
    page.evaluate('JetpackKitty.test.clear(); JetpackKitty.test.setPassed(14); JetpackKitty.test.clear()')
    page.evaluate(PILOT, 20000)
    try:
        page.wait_for_function('JetpackKitty.state().phase==="won"', timeout=8000)
        page.screenshot(path=str(OUT / f'{engine}-{view}-7a-landed.png'))
    except Exception:
        pass
    try:
        page.wait_for_selector('#endCard:not([hidden])', timeout=8000)
    except Exception:
        pass
    s = state(page)
    rec(f'{tag} goal mode wins at 15 gaps', s['phase'] == 'won' and s['passed'] == 15 and 'Cozy landing' in page.locator('#endTitle').inner_text(), s)
    stickers = json.loads(page.evaluate('localStorage.getItem("kittyarcade-stickers")') or '{}')
    rec(f'{tag} goal win earns the sticker and keeps old stickers', 'jetpack-goal' in stickers and stickers.get('probe') is True, list(stickers))
    page.screenshot(path=str(OUT / f'{engine}-{view}-7-win.png'))

    # Restart from the end card, then grown-up mode is one heart.
    page.locator('#endModes').click(); page.wait_for_timeout(150)
    page.locator('#grownToggle').click()
    rec(f'{tag} grown-up toggle saves', page.locator('#grownToggle').get_attribute('aria-pressed') == 'true'
        and json.loads(page.evaluate(f'localStorage.getItem("{KEY}")')).get('grown') is True)
    page.locator('[data-mode=endless]').click(); page.wait_for_timeout(100)
    rec(f'{tag} grown-up mode has one heart', state(page)['hearts'] == 1 and state(page)['grown'])
    page.locator('#grownToggle').evaluate('b=>0')
    page.evaluate('JetpackKitty.start("goal")'); page.wait_for_timeout(100)
    rec(f'{tag} restart gives a fresh flight', state(page)['phase'] == 'ready' and state(page)['passed'] == 0)

    kept = page.evaluate('(s)=>["kitty-racing","kittyarcade-favorites","kittyArcadeMuted"].every(k=>localStorage.getItem(k)===s[k])', SAVES)
    rec(f'{tag} other saved data untouched', kept)
    rec(f'{tag} no alert/confirm popups', page.evaluate('window.__dialogs') == 0)
    rec(f'{tag} no console errors', not errors, errors[:5])
    ctx.close(); browser.close()


with sync_playwright() as pw:
    for engine in ('chromium', 'webkit'):
        for view in VIEWS:
            try:
                run(engine, pw, view)
            except Exception as e:  # report and continue so every engine/view is covered
                rec(f'{engine} {view} completed without crashing', False, repr(e)[:300])
bad = [n for n, ok in results if not ok]
print(f'{len(results) - len(bad)}/{len(results)} Jetpack Kitty checks passed')
sys.exit(1 if bad else 0)
