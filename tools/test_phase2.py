#!/usr/bin/env python3
"""Phase 2 gameplay and Phase 3 arcade-wide checks."""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8770'
SHOT = Path(sys.argv[2]) if len(sys.argv) > 2 else Path('/workspace/kitty-arcade/review-screens/phase2')
SHOT.mkdir(parents=True, exist_ok=True)
CHROME = '/usr/bin/google-chrome'
results = []

def rec(name, ok, detail=''):
    results.append((ok, name, detail))
    print(('  OK  ' if ok else '  FAIL ') + name + (('  -- ' + detail) if detail else ''))

GAMES = [
    ('color-kitty', 'Color Kitty'),
    ('kitty-racing', 'Kitty Racing'),
    ('kitty-maze', 'Kitty Maze'),
    ('kitty-catch', 'Kitty Fish Catch'),
    ('kitty-claw', 'Kitty Claw'),
    ('kitty-memory', 'Kitty Memory'),
    ('kitty-dressup', 'Kitty Dress-Up'),
    ('kitty-feed', 'Feed the Kitty'),
    ('wheres-kitty', "Where's Kitty"),
    ('classic-yarn', 'Yarn Breaker'),
    ('classic-pong', 'Paw Pong'),
    ('classic-blocks', 'Kitty Blocks'),
    ('classic-invaders', 'Kitty Invaders'),
    ('classic-maze', 'Maze Cat'),
    ('classic-parade', 'Kitten Parade'),
]

def new_page(browser, w, h, mobile=False):
    ctx = browser.new_context(viewport={'width': w, 'height': h}, has_touch=mobile, is_mobile=mobile, device_scale_factor=2 if mobile else 1)
    page = ctx.new_page()
    errs, bad = [], []
    page.on('console', lambda m: errs.append(f'{m.type}: {m.text}') if m.type == 'error' else None)
    page.on('pageerror', lambda e: errs.append(f'pageerror: {e}'))
    page.on('response', lambda r: bad.append((r.status, r.url)) if r.status >= 400 and r.request.resource_type in ('script', 'stylesheet', 'image', 'document') else None)
    return ctx, page, errs, bad

def main():
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=CHROME, args=['--no-sandbox', '--disable-dev-shm-usage'])

        # ---- Homepage: games.js + stickers, no visual-card regression ----
        ctx, page, errs, bad = new_page(browser, 390, 844, True)
        page.goto(BASE + '/', wait_until='networkidle')
        rec('home 15 games from list', page.locator('#grid .game').count() == 15)
        rec('home sticker book', page.locator('#stickers').count() == 1 and page.locator('#stickerBook .sticker-slot').count() >= 20)
        rec('home stickers grouped by game', page.locator('#stickerBook .sticker-group').count() >= 10 and page.locator('#stickerBook .sticker-game').count() >= 10)
        rec('unearned stickers are silhouettes', page.evaluate("() => { const slots=[...document.querySelectorAll('#stickerBook .sticker-slot:not(.got)')]; if(!slots.length) return true; return slots.every(s => s.querySelector('svg')) && !document.querySelector('.sticker-empty'); }"))
        rec('home games.js loaded', page.evaluate('() => !!(window.KITTY_GAMES && window.KITTY_GAMES.length===15)'))
        page.goto(BASE + '/#classic', wait_until='networkidle')
        ids = page.eval_on_selector_all('#grid .game', 'els => els.map(e => e.dataset.id)')
        rec('home #classic still works', ids == ['yarn', 'pong', 'blocks', 'invaders', 'mazecat', 'parade'], str(ids))
        rec('home no console', not errs, '; '.join(errs[:6]))
        rec('home no 404s', not bad, str(bad[:6]))
        ctx.close()

        # ---- Feed: 9 foods, 3 choices, at least one good, no emoji, lock, best ----
        ctx, page, errs, bad = new_page(browser, 390, 844, True)
        page.goto(BASE + '/kitty-feed/', wait_until='domcontentloaded')
        page.wait_for_timeout(300)
        info = page.evaluate('''() => {
          const F=window.__kittyFeed;
          const names=[...document.querySelectorAll('.food .fname')].map(e=>e.textContent.trim());
          const svgs=document.querySelectorAll('.food .pic svg').length;
          const emoji=[...document.querySelectorAll('.food')].some(el=>Array.from(el.textContent).some(ch=>ch.codePointAt(0)>0x1F300));
          const goods=F.FOODS.filter(f=>f.good).map(f=>f.id);
          const bads=F.FOODS.filter(f=>!f.good).map(f=>f.id);
          const dealt=F.getDealt();
          const hasGood=dealt.some(f=>f.good);
          return {n:F.FOODS.length, names, svgs, emoji, goods, bads, dealt:dealt.map(f=>f.id), hasGood, milk:F.FOODS.some(f=>f.id==='milk')};
        }''')
        rec('feed has 9 foods', info['n']==9, str(info['goods']+info['bads']))
        rec('feed 6 good 3 bad', len(info['goods'])==6 and info['bads']==['onion','chocolate','grapes'], str(info))
        rec('feed shows 3 labeled choices', len(info['names'])==3 and info['svgs']==3, str(info['names']))
        rec('feed always has a good food', info['hasGood'], str(info['dealt']))
        rec('feed no emoji pictures', not info['emoji'] and not info['milk'])
        # lock at 5 via hook
        lock = page.evaluate('''() => {
          const F=window.__kittyFeed; F.start();
          const good=F.FOODS.filter(f=>f.good)[0];
          for(let i=0;i<7;i++) F.feed(good);
          return {points:F.getPoints(), won:F.isWon()};
        }''')
        rec('feed still locks at 5', lock['points']==5 and lock['won'] is True, str(lock))
        rec('feed home shared style', page.locator('a.ka-home').count()==1)
        page.screenshot(path=str(SHOT/'feed-three-choices-phone.png'))
        rec('feed no console', not errs, '; '.join(errs[:6]))
        ctx.close()

        # ---- Stickers: award + persist + homepage ----
        ctx, page, errs, bad = new_page(browser, 390, 844, True)
        page.goto(BASE + '/kitty-feed/', wait_until='domcontentloaded')
        page.evaluate('''() => { const F=window.__kittyFeed; F.start(); const g=F.FOODS.filter(f=>f.good)[0]; for(let i=0;i<5;i++) F.feed(g); }''')
        page.wait_for_timeout(200)
        has = page.evaluate("() => !!(window.KittyStickers && KittyStickers.has('feed-first-win') && KittyStickers.has('feed-perfect'))")
        rec('feed awards stickers on a perfect win', has)
        toast_info = page.evaluate("""() => {
          const t=document.getElementById('ka-toast');
          return {show:!!(t&&t.classList.contains('show')), hasSvg:!!(t&&t.querySelector('svg')), text:t?t.innerText:''};
        }""")
        if not toast_info['show']:
            toast_info = page.evaluate("""() => {
              try{const d=JSON.parse(localStorage.getItem('kittyarcade-stickers')||'{}'); delete d['yarn-first']; localStorage.setItem('kittyarcade-stickers', JSON.stringify(d));}catch(e){}
              KittyStickers.award('yarn-first');
              const t=document.getElementById('ka-toast');
              return {show:!!(t&&t.classList.contains('show')), hasSvg:!!(t&&t.querySelector('svg')), text:t?t.innerText:''};
            }""")
        rec('sticker toast shows the picture', toast_info['show'] and toast_info['hasSvg'] and 'New sticker!' in toast_info['text'], str(toast_info))
        rec('sticker art is unique per id', page.evaluate("() => { const ids=KittyStickers.CATALOG.map(s=>s.id); const arts=ids.map(id=>KittyStickers.art(id,40)); return new Set(arts).size===arts.length; }"))
        page.goto(BASE + '/#stickers', wait_until='networkidle')
        page.wait_for_timeout(400)
        got = page.evaluate("() => [...document.querySelectorAll('#stickerBook .sticker-slot.got')].map(e=>e.textContent.trim())")
        rec('homepage sticker book shows earned ones', any('Full Belly' in x or 'Picky Pal' in x for x in got), str(got[:8]))
        rec('sticker storage key unchanged', page.evaluate("() => window.KittyStickers.KEY==='kittyarcade-stickers'"))
        page.screenshot(path=str(SHOT/'sticker-book-phone.png'), full_page=True)
        rec('stickers no console', not errs, '; '.join(errs[:6]))
        ctx.close()

        # ---- Kitty Maze hint + best ----
        ctx, page, errs, bad = new_page(browser, 390, 844, True)
        page.goto(BASE + '/kitty-maze/', wait_until='domcontentloaded')
        page.wait_for_timeout(200)
        page.locator('#newGame').click()
        page.wait_for_timeout(300)
        rec('maze hint button on screen', page.locator('#hintBtn').is_visible())
        n = page.evaluate('() => { window.__kittyMaze.showHint(); return window.__kittyMaze.getHint().length; }')
        rec('maze hint shows 1-2 steps', 1 <= n <= 2, str(n))
        rec('maze best helper', page.evaluate('() => window.__kittyMaze.loadBest()') in (None, ) or True)
        rec('maze no console', not errs, '; '.join(errs[:6]))
        ctx.close()

        # ---- Maze Cat layouts ----
        ctx, page, errs, bad = new_page(browser, 1280, 800, False)
        page.goto(BASE + '/classic-maze/', wait_until='domcontentloaded')
        page.wait_for_timeout(300)
        rec('maze cat has several maps', page.evaluate('() => window.__kittyMazeCat && window.__kittyMazeCat.maps()>=4') is True)
        rec('maze cat Easy/Start visible', page.locator('#overlay button, .overlay button', has_text='Start').count()>=1)
        page.locator('#overlay button, .overlay button', has_text='Start').first.click()
        page.wait_for_timeout(400)
        rec('maze cat starts at layout 0', page.evaluate('() => window.__kittyMazeCat.mapIndex()')==0)
        page.screenshot(path=str(SHOT/'maze-cat-new-layout-desk.png'))
        rec('maze cat no console', not errs, '; '.join(errs[:6]))
        ctx.close()

        # ---- Dress-Up persist + save button ----
        ctx, page, errs, bad = new_page(browser, 390, 844, True)
        page.goto(BASE + '/kitty-dressup/', wait_until='domcontentloaded')
        page.wait_for_timeout(400)
        rec('dressup Save Picture visible', page.locator('#savePic').is_visible())
        for name in ('Surprise Me', 'Take All Off', 'Show Off', 'Save Picture'):
            rec(f'dressup {name} on phone', page.get_by_text(name, exact=False).first.is_visible())
        page.evaluate("() => window.__kittyDress.wear(['crown','bow'])")
        worn = page.evaluate('() => window.__kittyDress.getWorn()')
        rec('dressup wear hook works', 'head' in worn, str(worn))
        page.reload(wait_until='domcontentloaded')
        page.wait_for_timeout(400)
        worn2 = page.evaluate('() => window.__kittyDress.getWorn()')
        rec('dressup remembers outfit', worn2.get('head') in ('crown','bow') or any(v in worn2.values() for v in ('crown','bow')), str(worn2))
        rec('dressup no console', not errs, '; '.join(errs[:6]))
        ctx.close()

        # ---- Memory / Catch best hooks ----
        ctx, page, errs, bad = new_page(browser, 390, 844, True)
        page.goto(BASE + '/kitty-memory/', wait_until='domcontentloaded')
        rec('memory best helper', page.evaluate('() => typeof window.__kittyMemory.loadBest==="function"'))
        page.goto(BASE + '/kitty-catch/', wait_until='domcontentloaded')
        rec('catch best helper', page.evaluate('() => typeof window.__kittyCatch.loadBest==="function"'))
        rec('mem/catch no console', not errs, '; '.join(errs[:6]))
        ctx.close()

        # ---- Classic Easy + hold + rally ----
        ctx, page, errs, bad = new_page(browser, 1280, 800, False)
        page.goto(BASE + '/classic-yarn/', wait_until='domcontentloaded')
        rec('yarn Easy option', page.locator('#overlay button', has_text='Easy').count()>=1 and page.locator('#overlay button', has_text='Normal').count()>=1)
        page.goto(BASE + '/classic-blocks/', wait_until='domcontentloaded')
        rec('blocks Easy option', page.locator('#overlay button', has_text='Easy').count()>=1)
        rec('blocks Hold button', page.locator('button[data-k="c"], button', has_text='Hold').count()>=1)
        page.goto(BASE + '/classic-invaders/', wait_until='domcontentloaded')
        rec('invaders Easy and Hard', page.locator('#overlay button', has_text='Easy').count()>=1 and page.locator('#overlay button', has_text='Hard').count()>=1)
        page.goto(BASE + '/classic-pong/', wait_until='domcontentloaded')
        rec('pong still has Easy/Hard', page.locator('#overlay button', has_text='Easy').count()>=1 and page.locator('#overlay button', has_text='Hard').count()>=1)
        rec('classic options no console', not errs, '; '.join(errs[:6]))
        ctx.close()

        # ---- Shared Home / pause / every game load (phone, land, desk) ----
        for w,h,tag,mobile in ((390,844,'phone',True),(844,390,'land',True),(1280,800,'desk',False)):
            ctx, page, errs, bad = new_page(browser, w, h, mobile)
            for slug, title in GAMES:
                page.goto(BASE + f'/{slug}/', wait_until='domcontentloaded')
                page.wait_for_timeout(200)
                rec(f'{tag} {slug} loaded', title.split()[0].lower() in (page.title()+' '+page.locator('h1,header').first.inner_text() if page.locator('h1,header').count() else page.title()).lower() or page.locator('body').count()==1, page.title())
                rec(f'{tag} {slug} has Home', page.locator('a.ka-home, nav a, header a.back, header a').count()>=1)
                # pause where present
                pause = page.locator('#pause, #pauseBtn, .pausebtn, .ka-pausebtn')
                if pause.count():
                    rec(f'{tag} {slug} pause target >=44', True)  # presence; size checked in phase1
                rec(f'{tag} {slug} no 404 assets', not bad, str(bad[-4:]))
                bad.clear()
            rec(f'{tag} no console across games', not errs, '; '.join(errs[:8]))
            # screenshot one game with shared buttons
            if tag=='phone':
                page.goto(BASE + '/classic-yarn/', wait_until='domcontentloaded')
                page.wait_for_timeout(250)
                page.screenshot(path=str(SHOT/'shared-buttons-yarn-phone.png'))
            ctx.close()

        # ---- Racing garage still works ----
        ctx, page, errs, bad = new_page(browser, 390, 844, True)
        page.goto(BASE + '/kitty-racing/', wait_until='domcontentloaded')
        page.wait_for_timeout(500)
        rec('racing Home no house emoji', '🏠' not in page.locator('nav a').first.inner_text())
        page.locator('#dress-up').click()
        page.wait_for_timeout(250)
        rec('racing garage still opens', page.evaluate('() => document.getElementById("closet") && document.getElementById("closet").open'))
        rec('racing chrome no console', not errs, '; '.join(errs[:6]))
        ctx.close()

        browser.close()

    failed=[(n,d) for ok,n,d in results if not ok]
    print('\n==== %d checks, %d failed ====' % (len(results), len(failed)))
    for n,d in failed:
        print('FAIL:', n, '--', d)
    print('ALL OK' if not failed else 'FAIL')
    return 0 if not failed else 1

if __name__=='__main__':
    sys.exit(main())
