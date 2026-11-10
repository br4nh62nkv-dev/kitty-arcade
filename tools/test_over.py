from playwright.sync_api import sync_playwright
import sys
B=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8765'
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':1280,'height':900});errs=[]
  pg.on('pageerror',lambda e:errs.append(str(e)))
  for g,wait,act in [('classic-maze',60,'ArrowLeft'),('classic-blocks',60,' '),('classic-yarn',40,' '),('classic-invaders',90,None),('classic-pong',90,None)]:
    pg.goto(f'{B}/{g}/index.html');pg.locator('#overlay button',has_text='Start').click()
    for i in range(wait*4):
      if act: pg.keyboard.press(act)
      pg.wait_for_timeout(250)
      if 'Play Again' in pg.locator('#overlay').inner_text():break
    t=pg.locator('#overlay').inner_text().replace('\n',' | ')
    pg.screenshot(path=f'/workspace/kitty-arcade/classic-screens/{g}-desktop-gameover.png')
    print(g,i/4,'s:',t)
  print(pg.evaluate("JSON.stringify(Object.fromEntries(Object.entries(localStorage)))"),errs)
