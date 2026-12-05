#!/usr/bin/env python3
"""Screen-fit check for every Kitty Arcade page.

For each page and screen size it records whether the page needs scrolling, whether
any visible button is off screen, how much of the screen the play area uses, and
console errors. Screenshots go to the output folder.

Usage: python tools/check_layout_fit.py BASE_URL OUT_DIR [engines] [games]
  engines: comma list of chromium,webkit (default both)
  games:   comma list of ids (default all)
"""
import json, re, sys, traceback
from pathlib import Path
from playwright.sync_api import sync_playwright

PAGES = [
    ('home', '/'), ('rescue', '/kitty-rescue/'), ('bakery', '/kitty-bakery/'),
    ('balloons', '/kitty-balloon-pop/'), ('carwash', '/kitty-car-wash/'), ('color', '/color-kitty/'),
    ('builder', '/kitty-builder-isometric/'), ('builder-v1', '/kitty-builder/'), ('racing', '/kitty-racing/'),
    ('maze', '/kitty-maze/'), ('catch', '/kitty-catch/'), ('tower', '/kitty-tower/'), ('claw', '/kitty-claw/'),
    ('memory', '/kitty-memory/'), ('dressup', '/kitty-dressup/'), ('feed', '/kitty-feed/'),
    ('wheres', '/wheres-kitty/'), ('dash', '/kitty-dash/'), ('yarn', '/classic-yarn/'), ('pong', '/classic-pong/'),
    ('blocks', '/classic-blocks/'), ('invaders', '/classic-invaders/'), ('mazecat', '/classic-maze/'),
    ('parade', '/classic-parade/'), ('jetpack', '/jetpack-kitty/'),
]
UA_PHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'
VIEWS = {
    'phone-portrait': dict(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, user_agent=UA_PHONE),
    'phone-landscape': dict(viewport={'width': 844, 'height': 390}, device_scale_factor=2, has_touch=True, user_agent=UA_PHONE),
    'skylight-1280': dict(viewport={'width': 1280, 'height': 800}, device_scale_factor=1, has_touch=True),
    'skylight-1920': dict(viewport={'width': 1920, 'height': 1080}, device_scale_factor=1, has_touch=True),
}
START = ['Easy', 'Start', 'Free pop', 'Start a New Maze', "Let's Look!", 'Goal run', 'Tap to start']

MEASURE = r'''() => {
  const vw = innerWidth, vh = innerHeight;
  const se = document.scrollingElement || document.documentElement;
  const scrollY = Math.max(se.scrollHeight, document.body.scrollHeight) - vh;
  const scrollX = Math.max(se.scrollWidth, document.body.scrollWidth) - vw;
  function visible(el){const s=getComputedStyle(el);if(s.display==='none'||s.visibility==='hidden'||+s.opacity===0)return false;
    const r=el.getBoundingClientRect();if(r.width<2||r.height<2)return false;
    for(let p=el;p;p=p.parentElement){const ps=getComputedStyle(p);if(ps.display==='none'||ps.visibility==='hidden')return false;if(p.hidden)return false;}
    return true;}
  const off=[];
  for(const el of document.querySelectorAll('button, a[href], select, input, [role=button]')){
    if(!visible(el))continue;
    // skip things inside closed dialogs/overlays or scroll boxes designed to scroll
    if(el.closest('dialog:not([open]), [hidden]'))continue;
    let scroller=null;
    for(let p=el.parentElement;p&&p!==document.body;p=p.parentElement){const ps=getComputedStyle(p);if(/(auto|scroll)/.test(ps.overflowY+ps.overflowX)&&(p.scrollHeight>p.clientHeight+2||p.scrollWidth>p.clientWidth+2)){scroller=p;break;}}
    const r=el.getBoundingClientRect();
    let out = r.bottom>vh+1||r.right>vw+1||r.top< -1||r.left< -1;
    let clippedByScroller=false;
    if(!out&&scroller){const sr=scroller.getBoundingClientRect();clippedByScroller=r.bottom>sr.bottom+1||r.top<sr.top-1||r.right>sr.right+1||r.left<sr.left-1;}
    if(out||clippedByScroller)off.push({t:(el.innerText||el.getAttribute('aria-label')||el.tagName).trim().replace(/\s+/g,' ').slice(0,28),b:Math.round(r.bottom),r:Math.round(r.right),scroller:clippedByScroller});
  }
  const cv=[...document.querySelectorAll('canvas')].filter(visible).map(c=>{const r=c.getBoundingClientRect();return {id:c.id,w:Math.round(r.width),h:Math.round(r.height),bw:c.width,bh:c.height,top:Math.round(r.top),bottom:Math.round(r.bottom)};});
  const big=cv.sort((a,b)=>b.w*b.h-a.w*a.h)[0]||null;
  const sel=window.getSelection?String(window.getSelection()):'';
  return {vw,vh,dpr:devicePixelRatio,scrollY,scrollX,off:off.slice(0,12),offCount:off.length,canvas:big,
    areaPct: big?Math.round(100*big.w*big.h/(vw*vh)):null,
    userSelect:getComputedStyle(document.body).webkitUserSelect||getComputedStyle(document.body).userSelect,
    touchAction:getComputedStyle(document.documentElement).touchAction,
    home:(document.querySelector('a.ka-home, a.home-link')||{}).getAttribute?.('href')||null};
}'''

def start(page):
    done = []
    for label in START:
        loc = page.locator('button:visible', has_text=re.compile('^\\s*' + re.escape(label), re.I))
        if loc.count():
            try:
                loc.first.click(timeout=1500); done.append(label); page.wait_for_timeout(500)
            except Exception:
                pass
    return done

def main():
    base = sys.argv[1].rstrip('/'); out = Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
    engines = (sys.argv[3] if len(sys.argv) > 3 and sys.argv[3] else 'chromium,webkit').split(',')
    only = set(sys.argv[4].split(',')) if len(sys.argv) > 4 and sys.argv[4] else None
    views = sys.argv[5].split(',') if len(sys.argv) > 5 and sys.argv[5] else list(VIEWS)
    rows = []
    with sync_playwright() as p:
        for eng in engines:
            kw = {}
            if eng == 'chromium':
                kw = dict(executable_path='/usr/bin/google-chrome', args=['--headless=new', '--no-sandbox'])
            browser = getattr(p, eng).launch(**kw)
            for vn in views:
                ctx = browser.new_context(**VIEWS[vn])
                for gid, path in PAGES:
                    if only and gid not in only: continue
                    page = ctx.new_page(); errs = []
                    page.on('console', lambda m, errs=errs: errs.append(m.text[:160]) if m.type == 'error' else None)
                    page.on('pageerror', lambda e, errs=errs: errs.append(str(e)[:160]))
                    rec = {'game': gid, 'view': vn, 'engine': eng}
                    try:
                        page.goto(base + path, wait_until='load', timeout=30000); page.wait_for_timeout(600)
                        rec['started'] = start(page); page.wait_for_timeout(500)
                        rec.update(page.evaluate(MEASURE))
                        page.screenshot(path=str(out / f'{gid}--{vn}--{eng}.png'))
                    except Exception as e:
                        rec['error'] = f'{type(e).__name__}: {e}'[:300]
                    rec['errors'] = errs
                    bad = rec.get('error') or errs or rec.get('scrollY', 0) > 2 or rec.get('scrollX', 0) > 2 or rec.get('offCount', 0)
                    rec['ok'] = not bad
                    rows.append(rec)
                    c = rec.get('canvas') or {}
                    print(f"{'OK ' if rec['ok'] else 'BAD'} {eng[:6]:6} {vn:15} {gid:11} scrollY={rec.get('scrollY')} off={rec.get('offCount')} area={rec.get('areaPct')}% canvas={c.get('w')}x{c.get('h')} errs={len(errs)} {rec.get('error','')} {[o['t'] for o in rec.get('off',[])][:5]}", flush=True)
                    page.close()
                ctx.close()
            browser.close()
    (out / 'fit.json').write_text(json.dumps(rows, indent=1))
    bad = [r for r in rows if not r['ok']]
    print(f'TOTAL {len(rows)} BAD {len(bad)}')

if __name__ == '__main__':
    main()
