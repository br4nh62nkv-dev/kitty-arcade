import json,sys
from playwright.sync_api import sync_playwright
from test_support import test_options,launch_chromium
BASE,OUT=test_options('maze_garden');results=[];KEEP={'kittyMaze_best_small':'1','kittyMaze_best_medium':'1','kittyMaze_best_large':'1','kittyMaze_efficiency_small':'100','kittyMaze_efficiency_medium':'100','kittyMaze_efficiency_large':'100','unrelated-art':'keep','kitty-racing':'{"keep":true}'}
def rec(n,ok,d=''):results.append({'name':n,'ok':bool(ok),'detail':d});print(('OK ' if ok else 'FAIL ')+n+(' '+str(d) if d else ''),flush=True)
def snap(p):return p.evaluate('__kittyMaze.snapshot()')
def walk(p,points):
 for q in points:p.keyboard.press('Arrow'+q['dir'].title())
def play(browser,engine,w,h):
 c=browser.new_context(viewport={'width':w,'height':h},has_touch=True,device_scale_factor=2,reduced_motion='reduce');c.add_init_script('if(!sessionStorage.seed){'+''.join('localStorage.setItem('+json.dumps(k)+','+json.dumps(v)+');' for k,v in {**KEEP,'kittyArcadeMuted':'1'}.items())+'sessionStorage.seed="1";}');p=c.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.on('response',lambda r:errors.append(str(r.status)+' '+r.url) if r.status>=400 else None);p.goto(BASE+'/kitty-maze/',wait_until='networkidle');p.wait_for_function('!!window.__kittyMaze');tag=f'{engine} {w}x{h}'
 for size,n in [('beginner',5),('small',9),('medium',15),('large',21)]:
  p.locator('[data-size='+size+']').click();p.locator('#newGame').click();s=snap(p);rec(tag+' '+size+' keeps its grid size',len(s['grid'])==n)
  for sel in ['#maze','[data-dir=up]','[data-dir=left]','[data-dir=right]','[data-dir=down]','#pauseMaze','#hintBtn','#reset','nav a']:
   b=p.locator(sel).bounding_box();rec(tag+' '+size+' fits '+sel,b and b['width']>=43.9 and b['height']>=43.9 and b['x']>=-.5 and b['y']>=-.5 and b['x']+b['width']<=w+.5 and b['y']+b['height']<=h+.5)
  p.locator('#hintBtn').click();rec(tag+' '+size+' original hints remain',len(p.evaluate('__kittyMaze.getHint()'))>0)
  p.locator('#pauseMaze').click();s=snap(p);p.wait_for_timeout(120);rec(tag+' '+size+' pause freezes all movement',s==snap(p));p.locator('#resumeMaze').click()
  route=p.evaluate('__kittyMaze.pathFrom(0,0)');walk(p,route);rec(tag+' '+size+' finishes through real keyboard controls',snap(p)['won'] and snap(p)['steps']==len(route));p.screenshot(path=str(OUT/f'{engine}-{w}x{h}-{size}-finish.png'));p.locator('#next').click();p.locator('#openSetup').click()
 rec(tag+' original records and other games remain byte-exact',all(p.evaluate('(k)=>localStorage.getItem(k)',k)==v for k,v in KEEP.items()))
 rec(tag+' beginner has its own saved records',int(p.evaluate('localStorage.getItem("kittyMaze_best_beginner")'))>0 and p.evaluate('localStorage.getItem("kittyMaze_efficiency_beginner")')=='100')
 # Find a real straight section to exercise held input at its actual passage.
 p.locator('[data-size=small]').click();p.locator('#newGame').click();route=p.evaluate('__kittyMaze.pathFrom(0,0)');index=next((i for i in range(len(route)-1) if route[i]['dir']==route[i+1]['dir']),None);assert index is not None;walk(p,route[:index]);before=snap(p)['steps'];direction=route[index]['dir'];p.keyboard.down('Arrow'+direction.title());p.wait_for_timeout(500);p.keyboard.up('Arrow'+direction.title());rec(tag+' held key moves through more than one open square',snap(p)['steps']>=before+2);settled=snap(p)['steps'];p.wait_for_timeout(250);rec(tag+' release stops repeating',snap(p)['steps']==settled)
 p.locator('#reset').click();first=p.evaluate('__kittyMaze.pathFrom(0,0)[0].dir');button=p.locator('[data-dir='+first+']');b=button.bounding_box();p.mouse.move(b['x']+b['width']/2,b['y']+b['height']/2);p.mouse.down();p.wait_for_timeout(160);p.mouse.up();settled=snap(p)['steps'];p.wait_for_timeout(350);rec(tag+' pointer release clears its hold',snap(p)['held'] is None and snap(p)['steps']==settled)
 p.locator('#pauseMaze').click();p.locator('#resumeMaze').focus();p.keyboard.press('Shift+Tab');rec(tag+' pause keeps keyboard focus inside',p.evaluate('document.activeElement.id')=='pauseSetup');p.keyboard.press('p');p.screenshot(path=str(OUT/f'{engine}-{w}x{h}-garden.png'));p.reload(wait_until='networkidle');rec(tag+' records survive reload',all(p.evaluate('(k)=>localStorage.getItem(k)',k)==v for k,v in KEEP.items()));rec(tag+' no errors or missing assets',not errors,errors);rec(tag+' viewport and bitmap remain bounded',p.evaluate('document.documentElement.scrollHeight<=innerHeight+1&&document.documentElement.scrollWidth<=innerWidth+1') and snap(p)['bitmap']['width']*snap(p)['bitmap']['height']<=2000000);c.close()
with sync_playwright() as p:
 for engine in ['chromium','webkit']:
  b=launch_chromium(p) if engine=='chromium' else p.webkit.launch()
  for w,h in [(375,667),(390,844),(667,375),(844,390),(768,1024),(1440,900)]:play(b,engine,w,h)
  b.close()
(OUT/'results.json').write_text(json.dumps(results,indent=2)+'\n');print(f'{sum(r["ok"] for r in results)}/{len(results)} Maze garden checks passed');sys.exit(0 if all(r['ok'] for r in results) else 1)
