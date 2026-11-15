from playwright.sync_api import sync_playwright
import sys
from test_support import test_options, launch_chromium
B, OUT = test_options("over")
fail=[]
with sync_playwright() as p:
  b=launch_chromium(p);pg=b.new_page(viewport={'width':1280,'height':900});errs=[]
  pg.on('pageerror',lambda e:errs.append(str(e)))
  for g,wait,act in [('classic-maze',60,'ArrowLeft'),('classic-blocks',60,' '),('classic-yarn',90,None),('classic-invaders',90,None),('classic-pong',90,None)]:
    pg.goto(f'{B}/{g}/index.html');pg.locator('#overlay button',has_text='Start').click()
    # Move focus off Start: Space is gameplay input, not button activation.
    pg.locator('#game').evaluate("el => { el.tabIndex = 0; el.focus(); }")
    yarn_lives = []
    for i in range(wait*4):
      # Check the visible terminal state before input can start another round.
      if pg.get_by_role('button', name='Play Again', exact=True).is_visible(): break
      if g == 'classic-yarn':
        st = pg.evaluate('() => window.__yarnBreaker.state()')
        yarn_lives.append(st['lives'])
        if st['state'] != 'play':
          fail.append('classic-yarn left play before game over: '+st['state'])
          break
        if st['banner'] <= 0 and any(ball['stuck'] for ball in st['balls']):
          pg.keyboard.press(' ')
        # Deliberately miss using normal controls; do not force the end state.
        ball = st['balls'][0] if st['balls'] else None
        move = 'ArrowLeft' if ball and ball['x'] >= 180 else 'ArrowRight'
        other = 'ArrowRight' if move == 'ArrowLeft' else 'ArrowLeft'
        pg.keyboard.up(other)
        pg.keyboard.down(move)
      if act: pg.keyboard.press(act)
      pg.wait_for_timeout(250)
      if pg.get_by_role('button', name='Play Again', exact=True).is_visible(): break
    pg.keyboard.up('ArrowLeft'); pg.keyboard.up('ArrowRight')
    if not pg.get_by_role('button', name='Play Again', exact=True).is_visible(): fail.append(g+' did not reach game over')
    if g == 'classic-yarn':
      st = pg.evaluate('() => window.__yarnBreaker.state()')
      if st['lives'] != 0 or st['state'] != 'over' or not {1, 2, 3}.issubset(yarn_lives):
        fail.append('classic-yarn did not exhaust all three lives through play')
    t=pg.locator('#overlay').inner_text().replace('\n',' | ')
    pg.screenshot(path=str(OUT / f'{g}-desktop-gameover.png'))
    print(g,i/4,'s:',t)
  print(pg.evaluate("JSON.stringify(Object.fromEntries(Object.entries(localStorage)))"),errs)

print("FAIL" if fail or errs else "ALL OK", fail, errs)
sys.exit(1 if fail or errs else 0)
