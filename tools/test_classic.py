import sys
from test_support import test_options, launch_chromium
from playwright.sync_api import sync_playwright
BASE, OUT = test_options("classic")
games={'classic-yarn':['ArrowLeft','ArrowRight',' '],'classic-pong':['ArrowLeft','ArrowRight'],'classic-blocks':['ArrowLeft','ArrowUp','ArrowRight',' ','ArrowDown'],'classic-invaders':['ArrowLeft',' ','ArrowRight'],'classic-maze':['ArrowLeft','ArrowUp','ArrowRight','ArrowDown']}
fail=[]
with sync_playwright() as p:
  b=launch_chromium(p)
  for vp,opts in [('desktop',dict(viewport={'width':1280,'height':900})),('phone',dict(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,device_scale_factor=2))]:
    ctx=b.new_context(**opts);pg=ctx.new_page();errs=[]
    pg.on('console',lambda m:errs.append(m.text) if m.type=='error' else None);pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(BASE+'/#classic');pg.wait_for_timeout(500)
    n=pg.locator('#grid .game').count();print(vp,'home links',n)
    if n != 6: fail.append(vp+' Classic catalog count')
    pg.locator('#grid').screenshot(path=f'{OUT}/home-classic-{vp}.png')
    for g,keys in games.items():
      pg.goto(f'{BASE}/{g}/index.html');pg.wait_for_timeout(300)
      pg.screenshot(path=f'{OUT}/{g}-{vp}-start.png')
      pg.locator('#overlay button',has_text='Start').click()
      cv=pg.locator('#game');box=cv.bounding_box()
      for i in range(25):
        if pg.locator('#overlay').is_visible():break
        if vp=='phone':
          x=box['x']+box['width']*(0.2+0.6*((i%5)/4));y=box['y']+box['height']*(0.5 if g!='classic-maze' else 0.6)
          if g in('classic-blocks','classic-maze'):
            pg.mouse.move(x,y);pg.mouse.down();pg.mouse.move(x+(40 if i%2 else -40),y+(0 if i%3 else 40),steps=4);pg.mouse.up()
            if i%4==0: pg.touchscreen.tap(box['x']+box['width']/2,box['y']+box['height']/2)
          else:
            pg.touchscreen.tap(box['x']+box['width']*((i%5)/4*0.8+0.1),box['y']+box['height']*0.8)
            pg.mouse.move(x,y);pg.mouse.down();pg.mouse.move(x+60,y,steps=5);pg.mouse.up()
        else:
          k=keys[i%len(keys)];pg.keyboard.down(k);pg.wait_for_timeout(120);pg.keyboard.up(k)
        pg.wait_for_timeout(80)
      st=pg.evaluate("document.getElementById('score').textContent")
      pg.screenshot(path=f'{OUT}/{g}-{vp}-play.png')
      if pg.locator('#overlay').is_visible():
        # A real round may finish during these inputs. Restart it before the
        # independent pause check instead of tapping through a game-over dialog.
        replay=pg.get_by_role('button',name='Play Again',exact=True)
        if replay.is_visible():replay.click()
        else:pg.get_by_role('button',name='Resume',exact=True).click()
        if pg.locator('#overlay').is_visible():fail.append(g+' round restart')
      pg.locator('#pause').click();pg.wait_for_timeout(150)
      paused='Paused' in pg.locator('#overlay').inner_text()
      pg.screenshot(path=f'{OUT}/{g}-{vp}-paused.png')
      pg.locator('#overlay button',has_text='Resume').click()
      # force game over via the shared engine for the screen check
      pg.wait_for_timeout(200)
      print(vp,g,'score',st,'paused ok',paused)
      if not paused: fail.append(g+' pause')
    pg.goto(BASE+'/index.html')
    hs=pg.evaluate("Object.keys(localStorage).filter(k=>k.startsWith('kittyClassic'))")
    print(vp,'highscore keys',hs)
    print(vp,'errors',errs); fail+=errs
    ctx.close()
  b.close()
print('FAIL' if fail else 'ALL OK',fail)

sys.exit(1 if fail else 0)
