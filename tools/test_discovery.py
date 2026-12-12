"""Real chooser/navigation/recents, storage boundaries, accessibility and search.

All requests use the local test origin; this never submits feedback or publishes.
"""
import json,sys
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright
from test_support import test_options,launch_chromium
BASE,OUT=test_options('discovery');rows=[]
KEY='kittyarcade-recent-games-v1'
SAVES={'kittyArcadeMuted':'1','kittyarcade-favorites':'["bakery","future-game"]','kittyarcade-stickers':'{"future-sticker":{"keep":true}}','kitty-racing':'{"garage":{"version":99},"keep":"exact"}','kittyarcade-color-kitty-paint':'keep original paint bytes','kittyarcade-kitty-builder-isometric-v1':'future garden bytes','unrelated-record':'keep'}
def check(name,ok,detail=None):
 rows.append({'name':name,'passed':bool(ok),'detail':detail});print(('PASS ' if ok else 'FAIL ')+name,flush=True);assert ok,(name,detail)
def preserved(p):return p.evaluate('(s)=>Object.keys(s).every(k=>localStorage.getItem(k)===s[k])',SAVES)
def context(b,w=390,h=844,extra=None):
 c=b.new_context(viewport={'width':w,'height':h},has_touch=w<1100,device_scale_factor=1)
 c.add_init_script('if(!sessionStorage.seeded){const s='+json.dumps({**SAVES,**(extra or {})})+';for(const k in s)localStorage.setItem(k,s[k]);sessionStorage.seeded="1";}');return c
with sync_playwright() as pw:
 for engine in ['chromium','webkit']:
  b=launch_chromium(pw) if engine=='chromium' else pw.webkit.launch()
  for w,h in [(320,568),(390,844),(844,390),(768,1024),(1440,1000)]:
   c=context(b,w,h);p=c.new_page();errors=[];bad=[];remote=[]
   p.on('pageerror',lambda e:errors.append(str(e)))
   p.on('response',lambda r:bad.append([r.status,r.url]) if r.status>=400 else None)
   p.on('request',lambda r:remote.append(r.url) if not r.url.startswith(BASE) and not r.url.startswith('data:') else None)
   p.goto(BASE+'/',wait_until='networkidle');tag=f'{engine} {w}x{h}'
   check(tag+' no recent write on load',p.evaluate('(k)=>localStorage.getItem(k)',KEY) is None)
   check(tag+' home fits',p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'))
   p.locator('#chooseGame').click()
   check(tag+' real modal opens',p.locator('#playChooser').evaluate('d=>d.open&&d.matches(":modal")'))
   check(tag+' chooser stays in viewport',p.locator('#playChooser').evaluate('d=>{const r=d.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1&&r.top>=0&&r.bottom<=innerHeight+1&&d.scrollWidth<=d.clientWidth+1;}'))
   check(tag+' controls are touch sized',p.locator('#playChooser button,#choosePlay').evaluate_all('els=>els.every(e=>{const r=e.getBoundingClientRect();return r.width>=44&&r.height>=44;})'))
   # New features cannot write progress, awards or favorites merely by exploring.
   all_seen=set()
   for topic in ['all','create','puzzles','action']:
    p.locator('[data-topic="'+topic+'"]').click();p.wait_for_function('document.getElementById("chooseCover").complete&&document.getElementById("chooseCover").naturalWidth>0')
    game=p.evaluate('KittyGames.byId(document.getElementById("choosePlay").dataset.gameId)')
    check(tag+' '+topic+' suggestion is an eligible child game',game['category']!='classic' and (topic=='all' or game['category']==topic))
    choices=p.evaluate('(t)=>KittyDiscoveryModel.pool(KittyGames.all(),t).length',topic)
    seen={game['id']}
    for i in range(min(choices-1,2)):
     p.locator('#chooseAgain').click();gid=p.locator('#choosePlay').get_attribute('data-game-id');check(tag+' '+topic+' another idea is different',gid not in seen);seen.add(gid)
    all_seen.update(seen)
   check(tag+' browsing writes no recents or game saves',preserved(p) and p.evaluate('(k)=>localStorage.getItem(k)',KEY) is None)
   if (w,h) in [(390,844),(1440,1000)]:
    p.locator('[data-topic=create]').click();p.wait_for_function('document.getElementById("chooseCover").complete');p.screenshot(path=str(OUT/f'{engine}-chooser-{w}.jpg'),type='jpeg',quality=80)
   for i in range(16):
    p.keyboard.press('Tab');check(tag+' modal retains keyboard focus',p.evaluate('document.getElementById("playChooser").contains(document.activeElement)'))
   p.keyboard.press('Escape');p.wait_for_function('!document.getElementById("playChooser").open&&document.activeElement.id==="chooseGame"&&document.body.style.overflow!=="hidden"');check(tag+' escape restores focus and scrolling',not p.locator('#playChooser').evaluate('d=>d.open') and p.evaluate('document.activeElement.id==="chooseGame"&&document.body.style.overflow!=="hidden"'))
   p.locator('#chooseGame').click();gid=p.locator('#choosePlay').get_attribute('data-game-id');href=p.locator('#choosePlay').get_attribute('href')
   p.locator('#choosePlay').click();p.wait_for_url('**/'+href)
   check(tag+' Play performs real navigation',urlsplit(p.url).path.endswith(href))
   check(tag+' chosen game is remembered without touching progress',json.loads(p.evaluate('(k)=>localStorage.getItem(k)',KEY))['ids'][0]==gid and preserved(p))
   p.go_back();p.wait_for_load_state('networkidle')
   check(tag+' browser Back restores home with picker closed',p.locator('#chooseGame').is_visible() and not p.locator('#playChooser').evaluate('d=>d.open') and p.evaluate('document.body.style.overflow!=="hidden"'))
   check(tag+' recent shortcut returns the actual selected game',p.locator('#recentList a').first.get_attribute('data-game-id')==gid)
   p.locator('#recentList a').first.click();p.wait_for_url('**/'+href);check(tag+' actual recent link still navigates',urlsplit(p.url).path.endswith(href))
   p.go_back();p.wait_for_load_state('networkidle');p.locator('#clearRecent').click()
   check(tag+' Clear recent leaves all progress and favorites untouched',p.locator('#recentGames').is_hidden() and p.evaluate('(k)=>localStorage.getItem(k)',KEY) is None and preserved(p))
   p.locator('[data-area=classic]').click();check(tag+' Classic stays independent',p.locator('#chooseGame').is_hidden() and p.locator('#surprise').is_enabled())
   p.locator('[data-area=kids]').click()
   if not p.locator('#gameSearch').is_visible():p.locator('#toggleSearch').click()
   for term,gid in [('fly','jetpack'),('jump','dash'),('path','rescue')]:
    p.locator('#gameSearch').fill(term);check(tag+' description search '+term,p.locator('#grid [data-id="'+gid+'"]').count()==1)
   check(tag+' no errors missing files or external requests',not errors and not bad and not remote,[errors,bad,remote]);c.close()
  # Actual cross-tab updates, the separate Classic area and clear-only boundaries.
  seed=json.dumps({'version':1,'ids':['pong','bakery','jetpack']});c=context(b,extra={KEY:seed});p=c.new_page();p.goto(BASE+'/');q=c.new_page();q.goto(BASE+'/')
  check(engine+' children recents do not leak Classic',p.locator('#recentList [data-game-id=pong]').count()==0 and p.locator('#recentList a').count()==2)
  p.locator('[data-area=classic]').click();check(engine+' Classic recent is shown only in its area',p.locator('#recentList a').count()==1 and p.locator('#recentList a').get_attribute('data-game-id')=='pong')
  q.locator('#clearRecent').click();p.wait_for_function('document.getElementById("recentGames").hidden');check(engine+' real cross-tab clear updates the other page',p.locator('#recentGames').is_hidden() and preserved(p));c.close()
  for raw in ['{"version":99,"ids":["future"]}','{"version":1,"ids":[],"future":true}','broken']:
   c=context(b,extra={KEY:raw});p=c.new_page();p.goto(BASE+'/');p.locator('#chooseGame').click();href=p.locator('#choosePlay').get_attribute('href');p.locator('#choosePlay').click();p.wait_for_url('**/'+href)
   check(engine+' unsupported recent bytes survive real navigation',p.evaluate('(k)=>localStorage.getItem(k)',KEY)==raw and preserved(p));c.close()
  c=b.new_context(viewport={'width':390,'height':844});c.add_init_script('Storage.prototype.getItem=function(){throw Error("denied")};Storage.prototype.setItem=function(){throw Error("denied")};');p=c.new_page();p.goto(BASE+'/');p.locator('#chooseGame').click();p.locator('[data-topic=action]').click();p.locator('#chooseAgain').click();check(engine+' denied storage leaves chooser and links playable',p.locator('#choosePlay').get_attribute('href') is not None);p.keyboard.press('Escape');c.close()
  # A real returning-player view, seeded only in this disposable browser.
  c=context(b,extra={KEY:json.dumps({'version':1,'ids':['bakery','builder','jetpack']})});p=c.new_page();p.goto(BASE+'/',wait_until='networkidle');p.screenshot(path=str(OUT/f'{engine}-returning-home.jpg'),type='jpeg',quality=80);c.close();b.close()
(OUT/'results.json').write_text(json.dumps({'passed':len(rows),'checks':rows,'physical_devices_tested':False},indent=2)+'\n');print(f'{len(rows)}/{len(rows)} discovery browser checks passed')
