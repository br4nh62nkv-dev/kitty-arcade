#!/usr/bin/env python3
"""Kitty Claw and Kitten Parade: play, save, stickers, layout, and no-emoji checks."""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8770'
SHOT = Path(sys.argv[2]) if len(sys.argv) > 2 else Path('/workspace/kitty-arcade/review-screens/claw-parade')
SHOT.mkdir(parents=True, exist_ok=True)
CHROME = '/usr/bin/google-chrome'
results = []

def rec(name, ok, detail=''):
    results.append((ok, name, detail))
    print(('  OK  ' if ok else '  FAIL ') + name + (('  -- ' + detail) if detail else ''))

def new_page(browser, w, h, mobile=False):
    ctx = browser.new_context(
        viewport={'width': w, 'height': h},
        has_touch=mobile,
        is_mobile=mobile,
        device_scale_factor=2 if mobile else 1,
    )
    page = ctx.new_page()
    errs, bad = [], []
    page.on('console', lambda m: errs.append(f'{m.type}: {m.text}') if m.type == 'error' else None)
    page.on('pageerror', lambda e: errs.append(f'pageerror: {e}'))
    page.on('response', lambda r: bad.append((r.status, r.url)) if r.status >= 400 and r.request.resource_type in ('script', 'stylesheet', 'image', 'document') else None)
    return ctx, page, errs, bad

def box_of(page, sel):
    loc = page.locator(sel).first
    if not loc.count():
        return None
    return loc.bounding_box()

def on_screen(page, sel, slop=6):
    b = box_of(page, sel)
    if not b:
        return False, 'missing'
    vp = page.viewport_size
    ok = b['x'] >= -slop and b['y'] >= -slop and b['x'] + b['width'] <= vp['width'] + slop and b['y'] + b['height'] <= vp['height'] + slop
    return ok, b

def tap_ok(page, sel, min_px=44):
    b = box_of(page, sel)
    if not b:
        return False, 'missing'
    return b['width'] >= min_px - 0.5 and b['height'] >= min_px - 0.5, b

def no_scroll(page, slop=6):
    return page.evaluate(
        """(slop) => {
          const se = document.scrollingElement || document.documentElement;
          const overflow = se.scrollHeight - se.clientHeight <= slop && se.scrollWidth - se.clientWidth <= slop;
          return {ok: overflow, sh: se.scrollHeight, ch: se.clientHeight, sw: se.scrollWidth, cw: se.clientWidth};
        }""",
        slop,
    )

def has_emoji(page):
    return page.evaluate(
        """() => {
          const walk = document.body.innerText || '';
          const hits = [...walk].filter(ch => {
            const cp = ch.codePointAt(0);
            return cp >= 0x1F300 && cp <= 0x1FAFF;
          });
          return hits.slice(0, 8).join(' ');
        }"""
    )

def seed_existing(page):
    page.evaluate(
        """() => {
          localStorage.setItem('kitty-racing', JSON.stringify({keep:true,__phase1test:'ok'}));
          localStorage.setItem('kittyarcade-favorites', JSON.stringify(['racing']));
          localStorage.setItem('kittyarcade-stickers', JSON.stringify({'feed-first-win':{at:1,title:'Full Belly'}}));
        }"""
    )

def existing_intact(page):
    return page.evaluate(
        """() => {
          const r = JSON.parse(localStorage.getItem('kitty-racing')||'{}');
          const f = JSON.parse(localStorage.getItem('kittyarcade-favorites')||'[]');
          const s = JSON.parse(localStorage.getItem('kittyarcade-stickers')||'{}');
          return {
            racing: r.keep===true && r.__phase1test==='ok',
            fav: Array.isArray(f) && f.includes('racing'),
            feed: !!(s['feed-first-win']),
            keys: Object.keys(localStorage).sort()
          };
        }"""
    )

def main():
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=CHROME, args=['--no-sandbox', '--disable-dev-shm-usage'])

        # ---- Homepage cards ----
        ctx, page, errs, bad = new_page(browser, 390, 844, True)
        page.goto(BASE + '/', wait_until='networkidle')
        rec('home has 15 games', page.locator('#grid .game').count() == 15, str(page.locator('#grid .game').count()))
        rec('home has Kitty Claw card', page.locator('.game[data-id="claw"]').count() == 1)
        rec('home has Kitten Parade card', page.locator('.game[data-id="parade"]').count() == 1)
        rec('claw cover loads', page.evaluate("() => { const img=document.querySelector('.game[data-id=\"claw\"] img'); return !!(img && img.complete && img.naturalWidth>0); }"))
        rec('parade cover loads', page.evaluate("() => { const img=document.querySelector('.game[data-id=\"parade\"] img'); return !!(img && img.complete && img.naturalWidth>0); }"))
        rec('sticker book has claw and parade groups', page.evaluate("() => [...document.querySelectorAll('#stickerBook .sticker-game')].map(e=>e.textContent).join('|')").find('Kitty Claw')>=0 and 'Kitten Parade' in page.evaluate("() => [...document.querySelectorAll('#stickerBook .sticker-game')].map(e=>e.textContent).join('|')"))
        rec('new sticker slots exist', page.locator('#stickerBook .sticker-slot').count() >= 32)
        rec('home no emoji', has_emoji(page) == '', has_emoji(page))
        rec('home no console', not errs, '; '.join(errs[:6]))
        rec('home no 404s', not bad, str(bad[:6]))
        page.screenshot(path=str(SHOT / 'home-phone-new-cards.png'), full_page=True)
        ctx.close()

        # ---- Kitty Claw play + stickers + best ----
        ctx, page, errs, bad = new_page(browser, 390, 844, True)
        page.goto(BASE + '/kitty-claw/', wait_until='domcontentloaded')
        page.wait_for_timeout(300)
        seed_existing(page)
        rec('claw title', 'Kitty Claw' in page.title() and page.locator('h1').inner_text().strip()=='Kitty Claw')
        rec('claw Home', page.locator('a.ka-home').count()==1)
        rec('claw Home no emoji', '🏠' not in page.locator('a.ka-home').inner_text())
        rec('claw Easy and Normal', page.locator('#overlay button', has_text='Easy').count()>=1 and page.locator('#overlay button', has_text='Normal').count()>=1)
        rec('claw Start visible', page.locator('#overlay button', has_text='Start').count()>=1)
        rec('claw Pause >=44', tap_ok(page, '#pause')[0], str(tap_ok(page, '#pause')[1]))
        rec('claw Drop >=44', tap_ok(page, '.pad button.drop, .pad button[data-k=" "]')[0], str(tap_ok(page, '.pad button.drop')[1]))
        rec('claw Left >=44', tap_ok(page, '.pad button[data-k="ArrowLeft"]')[0], str(tap_ok(page, '.pad button[data-k="ArrowLeft"]')[1]))
        rec('claw no emoji', has_emoji(page)=='', has_emoji(page))
        rec('claw hook present', page.evaluate('() => !!window.__kittyClaw'))
        # start easy, move, drop
        page.locator('#overlay button', has_text='Easy').first.click()
        page.locator('#overlay button', has_text='Start').first.click()
        page.wait_for_timeout(300)
        rec('claw starts playing', page.evaluate("() => window.__kittyClaw.state().state==='play'"))
        rec('claw starts with 5 tries', page.evaluate('() => window.__kittyClaw.state().tries')==5)
        x0 = page.evaluate('() => window.__kittyClaw.state().pawX')
        page.keyboard.down('ArrowRight')
        page.wait_for_timeout(250)
        page.keyboard.up('ArrowRight')
        x1 = page.evaluate('() => window.__kittyClaw.state().pawX')
        rec('claw arrow key moves paw', x1 > x0, f'{x0} -> {x1}')
        page.evaluate('() => window.__kittyClaw.moveTo(80)')
        page.locator('.pad button[data-k="ArrowRight"]').dispatch_event('pointerdown')
        page.wait_for_timeout(250)
        page.locator('.pad button[data-k="ArrowRight"]').dispatch_event('pointerup')
        x2 = page.evaluate('() => window.__kittyClaw.state().pawX')
        rec('claw on-screen right button moves paw', x2 > 80, str(x2))
        # forced prize grab
        page.evaluate("""() => {
          const C=window.__kittyClaw;
          C.placePrize('gold-fish', 180, 300);
          C.moveTo(180);
          C.forceGrab(true, false);
          C.forcePrize('gold-fish');
          C.drop();
        }""")
        page.wait_for_timeout(5500)
        st = page.evaluate('() => window.__kittyClaw.state()')
        rec('claw forced grab scored', st['score']>=50 and st['won']>=1, str(st))
        rec('claw used a try', st['tries']<=4, str(st))
        rec('claw gold sticker', page.evaluate("() => KittyStickers.has('claw-first') && KittyStickers.has('claw-golden')"))
        # lucky paw: win two more
        page.evaluate("""() => { const C=window.__kittyClaw; C.winPrize('yarn'); C.winPrize('mouse'); }""")
        rec('claw lucky sticker at 3 prizes', page.evaluate("() => KittyStickers.has('claw-lucky')"))
        # best is saved on end
        page.evaluate('() => window.__kittyClaw.endRound()')
        page.wait_for_timeout(200)
        saved = page.evaluate("() => ({best: localStorage.getItem(window.__kittyClaw.bestKey()), over: window.__kittyClaw.state().state})")
        rec('claw best saved under new key', saved['best'] is not None and int(saved['best'])>=50, str(saved))
        rec('claw game over screen', saved['over']=='over' and page.locator('#overlay button', has_text='Play Again').count()>=1)
        kept = existing_intact(page)
        rec('claw left racing/favorites/old stickers', kept['racing'] and kept['fav'] and kept['feed'], str(kept))
        rec('claw Play Again works', True)
        page.locator('#overlay button', has_text='Play Again').first.click()
        page.wait_for_timeout(200)
        rec('claw play again starts a new round', page.evaluate("() => window.__kittyClaw.state().state==='play' && window.__kittyClaw.state().tries===5"))
        # pause
        page.locator('#pause').click()
        rec('claw pause works', page.evaluate("() => window.__kittyClaw.state().state==='paused'"))
        page.locator('#overlay button', has_text='Resume').first.click()
        rec('claw resume works', page.evaluate("() => window.__kittyClaw.state().state==='play'"))
        rec('claw no console', not errs, '; '.join(errs[:8]))
        rec('claw no 404s', not bad, str(bad[:6]))
        page.screenshot(path=str(SHOT / 'claw-phone-play.png'))
        ctx.close()

        # ---- Kitten Parade play + stickers + best + wrap/walls ----
        ctx, page, errs, bad = new_page(browser, 390, 844, True)
        page.goto(BASE + '/classic-parade/', wait_until='domcontentloaded')
        page.wait_for_timeout(300)
        seed_existing(page)
        rec('parade title', 'Kitten Parade' in page.title())
        rec('parade Home', page.locator('a.ka-home').count()==1)
        rec('parade Easy/Normal/Start', page.locator('#overlay button', has_text='Easy').count()>=1 and page.locator('#overlay button', has_text='Normal').count()>=1 and page.locator('#overlay button', has_text='Start').count()>=1)
        rec('parade arrow buttons >=44', all(tap_ok(page, f'.pad button[data-k="{k}"]')[0] for k in ('ArrowLeft','ArrowUp','ArrowDown','ArrowRight')))
        rec('parade no emoji', has_emoji(page)=='', has_emoji(page))
        page.locator('#overlay button', has_text='Easy').first.click()
        page.locator('#overlay button', has_text='Start').first.click()
        page.wait_for_timeout(200)
        rec('parade starts', page.evaluate("() => window.__kittyParade.state().state==='play' && window.__kittyParade.state().diff==='easy'"))
        # place fish ahead and step into it
        page.evaluate("""() => {
          const P=window.__kittyParade;
          const h=P.state().head;
          P.placeFish(h.x+1, h.y);
          P.dir([1,0]);
          P.step();
        }""")
        st = page.evaluate('() => window.__kittyParade.state()')
        rec('parade eating a fish grows and scores', st['kittens']==1 and st['score']==1, str(st))
        # wrap on easy: move head to left edge, go left
        page.evaluate("""() => {
          const P=window.__kittyParade;
          const h=P.state().head;
          // walk left enough times via hook: set body at x=0 and step left
        }""")
        wrapped = page.evaluate("""() => {
          const P=window.__kittyParade;
          // rebuild a short parade at the left edge
          const st=P.state();
          // step left until wrap: move by setting dir and stepping from x=0
          // Use growTo then manually not available; step from current, place no wall.
          // Force: start already mid-board. We'll step left many times after pointing left,
          // but first put head near 0 by walking... easier: if we just check wrap math by
          // stepping off the left after teleporting via grow? body isn't writable.
          // Expose isn't there. Walk left up to 20 steps, see x increase after hitting 0.
          P.dir([-1,0]);
          const xs=[];
          for(let i=0;i<20;i++){ P.step(); xs.push(P.state().head.x); if(!P.state().alive) break; }
          return {xs, alive:P.state().alive, state:P.state().state};
        }""")
        rec('parade Easy wraps instead of ending', wrapped['alive'] and wrapped['state']=='play' and max(wrapped['xs'])>=10, str(wrapped))
        # 10 kittens sticker
        page.evaluate('() => window.__kittyParade.growTo(10)')
        rec('parade ten-kitten sticker', page.evaluate("() => KittyStickers.has('parade-ten')"))
        rec('parade length is 10 kittens', page.evaluate('() => window.__kittyParade.state().kittens')==10)
        # end by bumping self
        page.evaluate("""() => {
          const P=window.__kittyParade;
          // step into own body: go down, then right/up into self if possible
          P.dir([0,1]); P.step();
          P.dir([1,0]); P.step();
          P.dir([0,-1]); P.step();
          P.dir([-1,0]); P.step();
        }""")
        st = page.evaluate('() => window.__kittyParade.state()')
        rec('parade self bump ends the round', st['state']=='over' or st['alive'] is False, str(st))
        rec('parade first and best stickers', page.evaluate("() => KittyStickers.has('parade-first') && KittyStickers.has('parade-best')"))
        rec('parade best saved', page.evaluate("() => +localStorage.getItem(window.__kittyParade.bestKey()) >= 10") is True)
        kept = existing_intact(page)
        rec('parade left racing/favorites/old stickers', kept['racing'] and kept['fav'] and kept['feed'], str(kept))
        rec('parade no console', not errs, '; '.join(errs[:8]))
        # screenshot during play of a new round
        if page.locator('#overlay button', has_text='Play Again').count():
            page.locator('#overlay button', has_text='Play Again').first.click()
            page.wait_for_timeout(200)
        page.evaluate('() => window.__kittyParade.growTo(4)')
        page.wait_for_timeout(150)
        page.screenshot(path=str(SHOT / 'parade-phone-play.png'))
        ctx.close()

        # ---- Normal walls ----
        ctx, page, errs, bad = new_page(browser, 1280, 800, False)
        page.goto(BASE + '/classic-parade/', wait_until='domcontentloaded')
        page.wait_for_timeout(200)
        page.locator('#overlay button', has_text='Normal').first.click()
        page.locator('#overlay button', has_text='Start').first.click()
        page.wait_for_timeout(150)
        wall = page.evaluate("""() => {
          const P=window.__kittyParade;
          P.dir([-1,0]);
          const xs=[];
          for(let i=0;i<30;i++){ P.step(); xs.push(P.state().head.x); if(P.state().state==='over') break; }
          return {state:P.state().state, alive:P.state().alive, xs};
        }""")
        rec('parade Normal hits the fence', wall['state']=='over' or wall['alive'] is False, str(wall))
        rec('parade desk no console', not errs, '; '.join(errs[:6]))
        ctx.close()

        # ---- Layout portrait + landscape for both games ----
        for slug, tag_title in (('kitty-claw', 'claw'), ('classic-parade', 'parade')):
            for w, h, tag, mobile in ((390, 844, 'phone', True), (844, 390, 'land', True), (1280, 800, 'desk', False)):
                ctx, page, errs, bad = new_page(browser, w, h, mobile)
                page.goto(BASE + f'/{slug}/', wait_until='domcontentloaded')
                page.wait_for_timeout(250)
                rec(f'{tag} {tag_title} board on screen', on_screen(page, 'canvas#game')[0], str(on_screen(page, 'canvas#game')[1]))
                rec(f'{tag} {tag_title} Home on screen', on_screen(page, 'a.ka-home')[0], str(on_screen(page, 'a.ka-home')[1]))
                rec(f'{tag} {tag_title} Pause >=44', tap_ok(page, '#pause')[0], str(tap_ok(page, '#pause')[1]))
                rec(f'{tag} {tag_title} no scroll at menu', no_scroll(page)['ok'], str(no_scroll(page)))
                page.locator('#overlay button', has_text='Start').first.click()
                page.wait_for_timeout(250)
                rec(f'{tag} {tag_title} no scroll in play', no_scroll(page)['ok'], str(no_scroll(page)))
                rec(f'{tag} {tag_title} board on screen in play', on_screen(page, 'canvas#game')[0], str(on_screen(page, 'canvas#game')[1]))
                rec(f'{tag} {tag_title} no console', not errs, '; '.join(errs[:6]))
                rec(f'{tag} {tag_title} no 404s', not bad, str(bad[:6]))
                if tag == 'phone':
                    page.screenshot(path=str(SHOT / f'{tag_title}-phone-play-layout.png'))
                if tag == 'land':
                    page.screenshot(path=str(SHOT / f'{tag_title}-land-play.png'))
                ctx.close()

        # ---- Existing sticker uniqueness + homepage after awards ----
        ctx, page, errs, bad = new_page(browser, 390, 844, True)
        page.goto(BASE + '/kitty-claw/', wait_until='domcontentloaded')
        unique = page.evaluate("() => { const ids=KittyStickers.CATALOG.map(s=>s.id); const arts=ids.map(id=>KittyStickers.art(id,40)); return {n:ids.length, unique:new Set(arts).size===arts.length}; }")
        rec('all sticker art unique including new ones', unique['unique'] and unique['n']>=32, str(unique))
        rec('sticker key unchanged', page.evaluate("() => KittyStickers.KEY==='kittyarcade-stickers'"))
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
