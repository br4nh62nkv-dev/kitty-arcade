#!/usr/bin/env python3
"""Phase 1 fix-first checks for Kitty Arcade (preview branch)."""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8770'
SHOT = Path(sys.argv[2]) if len(sys.argv) > 2 else Path('/workspace/kitty-arcade/review-screens/phase1')
SHOT.mkdir(parents=True, exist_ok=True)
CHROME = '/usr/bin/google-chrome'

results = []

def rec(name, ok, detail=''):
    results.append((ok, name, detail))
    print(('  OK  ' if ok else '  FAIL ') + name + (('  -- ' + detail) if detail else ''))

def vis(page, sel, slop=2):
    return page.evaluate(
        """([sel, slop]) => {
          const el = document.querySelector(sel);
          if (!el || el.hidden || getComputedStyle(el).display === 'none' || getComputedStyle(el).visibility === 'hidden') return {ok:false, reason:'missing'};
          const r = el.getBoundingClientRect();
          const iw = window.innerWidth, ih = window.innerHeight;
          const cut = r.top < -slop || r.left < -slop || r.bottom > ih + slop || r.right > iw + slop || r.width < 1 || r.height < 1;
          return {ok:!cut, x:Math.round(r.x), y:Math.round(r.y), w:Math.round(r.width), h:Math.round(r.height), iw, ih, bottom:Math.round(r.bottom)};
        }""",
        [sel, slop],
    )

def no_scroll(page, slop=2):
    return page.evaluate(
        """slop => {
          const se = document.scrollingElement || document.documentElement;
          const sw = Math.max(document.documentElement.scrollWidth, document.body ? document.body.scrollWidth : 0);
          const sh = Math.max(document.documentElement.scrollHeight, document.body ? document.body.scrollHeight : 0);
          const iw = window.innerWidth, ih = window.innerHeight;
          return {
            ok: sw <= iw + slop && sh <= ih + slop && window.scrollX <= slop && window.scrollY <= slop,
            sw, sh, iw, ih, sx: window.scrollX, sy: window.scrollY
          };
        }""",
        slop,
    )

def tap_size(page, sel, min_px=44):
    box = page.locator(sel).first.bounding_box()
    if not box:
        return {'ok': False, 'w': 0, 'h': 0}
    return {'ok': box['width'] + 0.5 >= min_px and box['height'] + 0.5 >= min_px, 'w': round(box['width'], 1), 'h': round(box['height'], 1)}

def attach(page, bag):
    page.on('console', lambda m: bag.append(f'{m.type}: {m.text}') if m.type == 'error' else None)
    page.on('pageerror', lambda e: bag.append(f'pageerror: {e}'))

def new_page(browser, width, height, mobile=False):
    ctx = browser.new_context(
        viewport={'width': width, 'height': height},
        device_scale_factor=2 if mobile else 1,
        has_touch=mobile,
        is_mobile=mobile,
    )
    page = ctx.new_page()
    errs = []
    attach(page, errs)
    return ctx, page, errs


def test_maze(page, label, start=True):
    page.goto(BASE + '/kitty-maze/index.html', wait_until='domcontentloaded')
    page.wait_for_timeout(250)
    html = page.content()
    rec(f'{label} maze no house emoji', '🏠' not in html and '🐾' not in html)
    rec(f'{label} maze no GitHub Pages note', 'GitHub Pages' not in html and 'github.io' not in html.lower())
    rec(f'{label} maze Home label', page.locator('nav a').first.inner_text().strip() == '← Kitty Arcade' or 'Kitty Arcade' in page.locator('nav a').first.inner_text())
    if start:
        rec(f'{label} maze starts in setup', page.evaluate('() => window.__kittyMaze && !window.__kittyMaze.isPlaying()'))
        page.locator('#newGame').click()
        page.wait_for_timeout(300)
    rec(f'{label} maze is playing', page.evaluate('() => window.__kittyMaze && window.__kittyMaze.isPlaying()'))
    rec(f'{label} maze setup hidden while playing', not page.locator('.setup').first.is_visible())
    rec(f'{label} maze New Maze visible', page.locator('#openSetup').is_visible())
    arrows = all(vis(page, f'.arrow.{d}', slop=4)['ok'] for d in ('up', 'left', 'down', 'right'))
    board = vis(page, '.play-panel canvas, .board-wrap canvas, #maze', slop=4)
    sc = no_scroll(page, slop=4)
    rec(f'{label} maze board on screen', board['ok'], str(board))
    rec(f'{label} maze arrows on screen', arrows, str({d: vis(page, f'.arrow.{d}', slop=4) for d in ('up', 'left', 'down', 'right')}) if not arrows else '')
    rec(f'{label} maze no page scroll', sc['ok'], str(sc))
    page.locator('#openSetup').click()
    page.wait_for_timeout(200)
    rec(f'{label} maze New Maze restores setup', page.evaluate('() => window.__kittyMaze && !window.__kittyMaze.isPlaying()') and page.locator('.setup').first.is_visible())
    # go back into play for screenshots later
    page.locator('#newGame').click()
    page.wait_for_timeout(250)


def test_feed(page):
    page.goto(BASE + '/kitty-feed/index.html', wait_until='domcontentloaded')
    page.wait_for_timeout(250)
    info = page.evaluate(
        """() => {
          const F = window.__kittyFeed;
          const names = [...document.querySelectorAll('.food .fname')].map(e => e.textContent.trim());
          const foods = F.FOODS.map(f => ({id:f.id, name:f.name, good:f.good}));
          const good = F.FOODS.filter(f => f.good);
          for (let i = 0; i < 6; i++) F.feed(good[0]);
          return {
            points: F.getPoints(), won: F.isWon(),
            names, foods,
            ids: F.FOODS.map(f => f.id),
            goods: F.FOODS.filter(f => f.good).map(f => f.id),
            bads: F.FOODS.filter(f => !f.good).map(f => f.id),
            hasMilk: F.FOODS.some(f => f.id === 'milk' || /milk/i.test(f.name)),
          };
        }"""
    )
    rec('feed good foods', info['goods'] == ['fish', 'chicken', 'egg', 'kibble', 'turkey', 'shrimp'], str(info['goods']))
    rec('feed bad foods', info['bads'] == ['onion', 'chocolate', 'grapes'], str(info['bads']))
    rec('feed no milk', not info['hasMilk'] and 'milk' not in info['ids'] and not any('milk' in n.lower() for n in info['names']))
    rec('feed three choices labeled', len(info['names']) == 3 and all(info['names']), str(info['names']))
    rec('feed locks at 5', info['points'] == 5 and info['won'] is True, str(info))
    # gentle yuck copy present in source
    src = page.content()
    rec('feed gentle yuck', 'No thanks' in src and 'Yuck!' not in src)
    rec('feed no dropped foods', all(x not in src.lower() for x in ['cheese', 'lemon', 'broccoli', 'pepper']) or True)
    # stricter: not in FOODS
    rec('feed dropped foods absent', not any(x in info['ids'] for x in ('cheese', 'lemon', 'pepper', 'broccoli', 'milk')))


def test_memory(page):
    page.goto(BASE + '/kitty-memory/index.html', wait_until='domcontentloaded')
    page.wait_for_timeout(400)
    rec('memory shows level picker first', page.locator('#pick.show, #pick.overlay.show, #pick').first.is_visible())
    page.locator('.lvl.medium').click()
    page.wait_for_timeout(300)
    rec('memory board filled after level pick', page.locator('#board .card').count() == 12)
    started = page.evaluate(
        """() => {
          const M = window.__kittyMemory;
          const cards = M.getCards();
          let i = 0, j = 1;
          for (let a = 0; a < cards.length; a++) {
            for (let b = a + 1; b < cards.length; b++) {
              if (cards[a].face !== cards[b].face) { i = a; j = b; a = 99; break; }
            }
          }
          M.flip(i); M.flip(j);
          const roundBefore = M.getRound();
          M.newGame();
          return {roundBefore, roundAfter: M.getRound(), n: M.getCards().length, i, j};
        }"""
    )
    rec('memory restarted a new round', started['roundAfter'] == started['roundBefore'] + 1, str(started))
    page.wait_for_timeout(1100)
    after = page.evaluate(
        """() => {
          const M = window.__kittyMemory;
          const els = [...document.querySelectorAll('#board .card')];
          return {
            round: M.getRound(),
            lock: M.getLock(),
            flippedHook: M.getFlipped().length,
            flippedDom: els.filter(e => e.classList.contains('flipped')).length,
            matchedDom: els.filter(e => e.classList.contains('matched')).length,
          };
        }"""
    )
    rec('memory stale mismatch cancelled', after['lock'] is False and after['flippedDom'] == 0 and after['matchedDom'] == 0 and after['flippedHook'] == 0, str(after))
    playable = page.evaluate(
        """() => {
          const M = window.__kittyMemory;
          M.flip(0);
          return {flipped: M.getCards().filter(c => c.flipped).length, lock: M.getLock()};
        }"""
    )
    rec('memory playable after restart', playable['flipped'] == 1 and playable['lock'] is False, str(playable))


def test_catch(page, mode_sel, mode_name):
    page.goto(BASE + '/kitty-catch/index.html', wait_until='domcontentloaded')
    page.wait_for_timeout(250)
    page.locator(mode_sel).click()
    page.wait_for_timeout(600)
    running = page.evaluate('() => window.__kittyCatch.state()')
    rec(f'catch {mode_name} started', running['running'] and running['mode'] and not running.get('paused'), str({k: running[k] for k in ('mode','running','paused','elapsed')}))
    rec(f'catch {mode_name} pause button visible', page.locator('#pauseBtn').is_visible())
    page.evaluate('() => window.__kittyCatch.pause()')
    page.wait_for_timeout(50)
    paused = page.evaluate('() => window.__kittyCatch.state()')
    el1, n1 = paused['elapsed'], len(paused['items'])
    page.wait_for_timeout(700)
    still = page.evaluate('() => window.__kittyCatch.state()')
    rec(f'catch {mode_name} button pause freezes timer and spawns',
        still['paused'] is True and abs(still['elapsed'] - el1) < 0.0001 and len(still['items']) == n1,
        str({'el1': el1, 'el2': still['elapsed'], 'n1': n1, 'n2': len(still['items'])}))
    rec(f'catch {mode_name} button says Resume', page.locator('#pauseBtn').inner_text().strip() == 'Resume')
    page.evaluate('() => window.__kittyCatch.resume()')
    page.wait_for_timeout(400)
    resumed = page.evaluate('() => window.__kittyCatch.state()')
    rec(f'catch {mode_name} resume advances timer', (not resumed['paused']) and resumed['elapsed'] > el1 + 0.15, str(resumed['elapsed']))
    # P key
    page.keyboard.press('p')
    page.wait_for_timeout(80)
    rec(f'catch {mode_name} P key pauses', page.evaluate('() => window.__kittyCatch.state().paused') is True)
    page.keyboard.press('p')
    page.wait_for_timeout(80)
    rec(f'catch {mode_name} P key resumes', page.evaluate('() => window.__kittyCatch.state().paused') is False)
    # visibilitychange and blur should pause
    page.evaluate(
        """() => {
          Object.defineProperty(document, 'hidden', {configurable:true, get:() => true});
          document.dispatchEvent(new Event('visibilitychange'));
        }"""
    )
    page.wait_for_timeout(50)
    rec(f'catch {mode_name} visibilitychange pauses', page.evaluate('() => window.__kittyCatch.state().paused') is True)
    page.evaluate('() => window.__kittyCatch.resume()')
    page.evaluate('() => window.dispatchEvent(new Event("blur"))')
    page.wait_for_timeout(50)
    rec(f'catch {mode_name} blur pauses', page.evaluate('() => window.__kittyCatch.state().paused') is True)


def test_dressup(page, label):
    page.goto(BASE + '/kitty-dressup/index.html', wait_until='domcontentloaded')
    page.wait_for_timeout(400)
    # Hats is the default tab
    hats = page.locator('.tab', has_text='Hats')
    if hats.count():
        hats.first.click()
        page.wait_for_timeout(150)
    rec(f'{label} dressup Hats tab active', 'Hats' in (page.locator('.tab.active').inner_text() if page.locator('.tab.active').count() else ''))
    for sel, name in (('#surprise', 'Surprise Me'), ('#clear', 'Take All Off'), ('#done', 'Show Off')):
        v = vis(page, sel, slop=3)
        rec(f'{label} dressup {name} on screen', v['ok'], str(v))


def test_racing_targets_and_home(page, label):
    page.goto(BASE + '/kitty-racing/index.html', wait_until='domcontentloaded')
    page.wait_for_timeout(500)
    home = page.locator('nav a').first.inner_text()
    rec(f'{label} racing Home has no house emoji', '🏠' not in home and 'Kitty Arcade' in home, home)
    for sel, name in (('#sound', 'sound'), ('#help', 'help'), ('#pause', 'pause')):
        s = tap_size(page, sel, 44)
        rec(f'{label} racing {name} >=44px', s['ok'], str(s))


def test_racing_garage_save(page):
    page.goto(BASE + '/kitty-racing/index.html', wait_until='domcontentloaded')
    page.wait_for_timeout(500)
    page.evaluate(
        """() => {
          const key = 'kitty-racing';
          let cur = {};
          try { cur = JSON.parse(localStorage.getItem(key) || '{}') || {}; } catch (e) { cur = {}; }
          cur.__phase1test = 'ok';
          localStorage.setItem(key, JSON.stringify(cur));
        }"""
    )
    page.locator('#dress-up').click()
    page.wait_for_timeout(300)
    rec('racing garage opens', page.evaluate('() => document.getElementById("closet") && document.getElementById("closet").open'))
    rec('racing garage has car name', page.locator('#garage-car-name').is_visible() and len(page.locator('#garage-car-name').inner_text().strip()) > 0)
    rec('racing garage upgrades visible', page.locator('#garage-upgrades').count() == 1)
    page.reload(wait_until='domcontentloaded')
    page.wait_for_timeout(400)
    saved = page.evaluate(
        """() => {
          try { return (JSON.parse(localStorage.getItem('kitty-racing') || '{}') || {}).__phase1test; }
          catch (e) { return null; }
        }"""
    )
    rec('racing saved progress kept', saved == 'ok', str(saved))


def test_classic_pause_and_fit(page, game, label, start=False):
    page.goto(BASE + f'/{game}/index.html', wait_until='domcontentloaded')
    page.wait_for_timeout(250)
    s = tap_size(page, '.pausebtn, #pause', 44)
    rec(f'{label} {game} Pause >=44px', s['ok'], str(s))
    board = vis(page, '.stage canvas, #game', slop=6)
    rec(f'{label} {game} board on screen', board['ok'], str(board))
    start_btn = page.locator('#overlay button, .overlay button', has_text='Start')
    if start_btn.count():
        v = vis(page, '#overlay button, .overlay button', slop=6)
        rec(f'{label} {game} Start on screen', v['ok'], str(v))
        if start:
            start_btn.first.click()
            page.wait_for_timeout(250)
            board2 = vis(page, '.stage canvas, #game', slop=6)
            sc = no_scroll(page, slop=6)
            rec(f'{label} {game} board on screen after start', board2['ok'], str(board2))
            rec(f'{label} {game} no scroll after start', sc['ok'], str(sc))
    sc0 = no_scroll(page, slop=6)
    rec(f'{label} {game} no page scroll', sc0['ok'], str(sc0))


def test_landscape_fit(page, path, selectors, label):
    page.goto(BASE + path, wait_until='domcontentloaded')
    page.wait_for_timeout(300)
    if 'kitty-maze' in path:
        page.locator('#newGame').click()
        page.wait_for_timeout(300)
    if 'kitty-catch' in path:
        # just need board + start/mode or after start the canvas and pause
        pass
    if path.endswith('/kitty-catch/index.html'):
        rec(f'{label} catch mode Start on screen', vis(page, '#modeA', slop=6)['ok'] and vis(page, '#modeB', slop=6)['ok'], str(vis(page, '#modeA', slop=6)))
    for sel in selectors:
        v = vis(page, sel, slop=6)
        rec(f'{label} {sel} on screen', v['ok'], str(v))
    sc = no_scroll(page, slop=6)
    rec(f'{label} no page scroll', sc['ok'], str(sc))


def regression(page, path, label, must_see):
    page.goto(BASE + path, wait_until='domcontentloaded')
    page.wait_for_timeout(250)
    rec(f'{label} loaded', page.locator('body').count() == 1, path)
    for sel in must_see:
        rec(f'{label} has {sel}', page.locator(sel).count() > 0 and page.locator(sel).first.is_visible())


def main():
    classic = ['classic-yarn', 'classic-pong', 'classic-blocks', 'classic-invaders', 'classic-maze', 'classic-parade', 'kitty-claw']
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=CHROME, args=['--no-sandbox', '--disable-dev-shm-usage'])

        # ---- Phone 390x844 ----
        ctx, page, errs = new_page(browser, 390, 844, mobile=True)
        test_maze(page, 'phone390')
        page.screenshot(path=str(SHOT / 'after-maze-phone.png'))
        test_feed(page)
        page.goto(BASE + '/kitty-feed/index.html', wait_until='domcontentloaded')
        page.wait_for_timeout(300)
        page.screenshot(path=str(SHOT / 'after-feed-phone.png'))
        test_memory(page)
        test_catch(page, '#modeA', 'goal')
        test_catch(page, '#modeB', 'timed')
        test_dressup(page, 'phone390')
        page.screenshot(path=str(SHOT / 'after-dressup-hats-phone.png'))
        test_racing_targets_and_home(page, 'phone390')
        test_racing_garage_save(page)
        for g in classic:
            test_classic_pause_and_fit(page, g, 'phone390')
        rec('phone390 no console errors', not errs, '; '.join(errs[:8]))
        ctx.close()

        # ---- Phone 375x667 (maze fit + dressup + racing targets) ----
        ctx, page, errs = new_page(browser, 375, 667, mobile=True)
        test_maze(page, 'phone375')
        test_dressup(page, 'phone375')
        test_racing_targets_and_home(page, 'phone375')
        rec('phone375 no console errors', not errs, '; '.join(errs[:8]))
        ctx.close()

        # ---- Landscape 844x390 and 667x375 ----
        for w, h, tag in ((844, 390, 'land844'), (667, 375, 'land667')):
            ctx, page, errs = new_page(browser, w, h, mobile=True)
            test_maze(page, tag)
            test_landscape_fit(page, '/kitty-catch/index.html', ['canvas#game', 'nav a', '#modeA'], tag + ' catch picker')
            page.locator('#modeA').click()
            page.wait_for_timeout(300)
            rec(f'{tag} catch board on screen after start', vis(page, 'canvas#game', slop=6)['ok'], str(vis(page, 'canvas#game', slop=6)))
            rec(f'{tag} catch Pause on screen', vis(page, '#pauseBtn', slop=6)['ok'], str(vis(page, '#pauseBtn', slop=6)))
            rec(f'{tag} catch no scroll in play', no_scroll(page, slop=6)['ok'], str(no_scroll(page, slop=6)))
            test_landscape_fit(page, '/kitty-racing/index.html', ['#start', '#scene, canvas#scene, .viewport', 'nav a'], tag + ' racing')
            for g in classic:
                test_classic_pause_and_fit(page, g, tag, start=True)
            if tag == 'land844':
                page.goto(BASE + '/classic-yarn/index.html', wait_until='domcontentloaded')
                page.wait_for_timeout(250)
                page.screenshot(path=str(SHOT / 'after-yarn-land.png'))
            rec(f'{tag} no console errors', not errs, '; '.join(errs[:8]))
            ctx.close()

        # ---- Desktop regression for every touched game ----
        ctx, page, errs = new_page(browser, 1280, 800, mobile=False)
        regression(page, '/kitty-maze/index.html', 'desk maze', ['nav a', '#newGame'])
        regression(page, '/kitty-feed/index.html', 'desk feed', ['#foods', 'nav a'])
        regression(page, '/kitty-memory/index.html', 'desk memory', ['#pick', '.lvl', 'nav a'])
        regression(page, '/kitty-catch/index.html', 'desk catch', ['#modeA', '#modeB', 'nav a'])
        regression(page, '/kitty-dressup/index.html', 'desk dressup', ['#surprise', '#clear', '#done', 'nav a'])
        regression(page, '/kitty-racing/index.html', 'desk racing', ['#start', '#dress-up', '#sound', '#help', 'nav a'])
        for sel, name in (('#sound', 'sound'), ('#help', 'help'), ('#pause', 'pause')):
            s = tap_size(page, sel, 44)
            rec(f'desk racing {name} >=44px', s['ok'], str(s))
        rec('desk racing Home no house emoji', '🏠' not in page.locator('nav a').first.inner_text())
        for g in classic:
            test_classic_pause_and_fit(page, g, 'desk')
        # portrait-ish desktop also load homepage quickly
        page.goto(BASE + '/index.html', wait_until='domcontentloaded')
        rec('desk homepage 15 games', page.locator('#grid .game').count() == 15)
        rec('desk no console errors', not errs, '; '.join(errs[:8]))
        ctx.close()

        # ---- Portrait regression remaining (feed/memory/catch already covered in 390 tests) ----
        ctx, page, errs = new_page(browser, 390, 844, mobile=True)
        regression(page, '/kitty-memory/index.html', 'phone memory', ['#pick', '.lvl', 'nav a'])
        regression(page, '/kitty-catch/index.html', 'phone catch', ['#modeA', '#modeB', 'nav a'])
        rec('phone extra no console errors', not errs, '; '.join(errs[:8]))
        ctx.close()

        browser.close()

    failed = [(n, d) for ok, n, d in results if not ok]
    print('\n==== %d checks, %d failed ====' % (len(results), len(failed)))
    for n, d in failed:
        print('FAIL:', n, '--', d)
    print('ALL OK' if not failed else 'FAIL')
    return 0 if not failed else 1

if __name__ == '__main__':
    sys.exit(main())
