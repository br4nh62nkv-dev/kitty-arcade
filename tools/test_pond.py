"""Pond gestures, forgiving collection, existing challenges and stored-data boundaries."""
import json,sys
from playwright.sync_api import sync_playwright
from test_support import test_options,launch_chromium
BASE,SHOT=test_options('pond');KEY='kittyarcade-kitty-pond-v1';results=[]
KEEP={'kittyCatch_best_goal':'17.2','kittyCatch_best_timed':'31','kittyFeed_best_time':'9.2','kittyarcade-favorites':'["catch","future-game"]','unrelated-record':'keep'}
def rec(name,ok,detail=''):
 results.append(bool(ok));print(('OK ' if ok else 'FAIL ')+name+(' '+str(detail) if detail else ''),flush=True)
def snap(p):return p.evaluate('__kittyPond.snapshot()')
def open_page(b,w=390,h=844,seed='',motion='reduce'):
 c=b.new_context(viewport={'width':w,'height':h},has_touch=True,device_scale_factor=2,reduced_motion=motion);c.add_init_script('localStorage.setItem("kittyArcadeMuted","1");'+seed);p=c.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.on('response',lambda r:errors.append(str(r.status)+' '+r.url) if r.status>=400 else None);p.goto(BASE+'/kitty-catch/',wait_until='networkidle');p.wait_for_function('__kittyPond.ready()');return c,p,errors
def fit(p):return p.evaluate('document.documentElement.scrollWidth<=innerWidth+1&&document.documentElement.scrollHeight<=innerHeight+1')
def target(p,sel):return p.locator(sel).evaluate('(e)=>{const r=e.getBoundingClientRect();return r.width>=43.5&&r.height>=43.5&&r.left>=-1&&r.top>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1}')
def point(p,x,y):return p.evaluate('a=>__kittyPond.screen(...a)',[x,y])
def layouts(b,engine):
 for label,w,h in [('small',320,568),('short',375,667),('phone',390,844),('large-phone',430,932),('small-landscape',667,375),('landscape',844,390),('tablet',768,1024),('desktop',1440,1000)]:
  c,p,errors=open_page(b,w,h,motion='no-preference');rec(f'{engine} {label} welcome and all modes fit',fit(p) and all(target(p,s) for s in ['#start','#modeA','#modeB','#journal']))
  p.locator('#start').click();rec(f'{engine} {label} active pond fits',fit(p) and p.locator('#stage').bounding_box()['height']>=170 and target(p,'#assist') and target(p,'#pauseBtn') and p.locator('#game').evaluate('c=>c.width*c.height<=2005000'))
  p.locator('#assist').click();rec(f'{engine} {label} forgiving scoop meets a fish',snap(p)['total']>=1 and snap(p)['active'])
  p.locator('#pauseBtn').click();before=snap(p);p.wait_for_timeout(150);rec(f'{engine} {label} pause freezes simulation exactly',snap(p)==before and p.locator('#pauseScreen').is_visible())
  p.locator('#resume').click();p.wait_for_function('__kittyPond.snapshot().time>'+str(before['time']));rec(f'{engine} {label} deliberate resume advances',not snap(p)['paused'])
  if label in ['small','phone','landscape','tablet','desktop']:p.screenshot(path=str(SHOT/f'{engine}-{label}-pond.png'))
  p.locator('#journal').click();rec(f'{engine} {label} illustrated book opens and pauses',p.locator('#book').is_visible() and snap(p)['paused'] and p.locator('.fish-card').count()==4)
  if label in ['phone','desktop']:p.screenshot(path=str(SHOT/f'{engine}-{label}-book.png'))
  p.locator('#closeBook').click();p.wait_for_function('!document.getElementById("book").open');rec(f'{engine} {label} book closes without losing progress',snap(p)['total']>=1)
  rec(f'{engine} {label} clean scripts and assets',not errors,errors);c.close()
def gestures(b,engine):
 seed='if(!sessionStorage.seed){'+''.join('localStorage.setItem('+json.dumps(k)+','+json.dumps(v)+');' for k,v in KEEP.items())+'sessionStorage.seed="1";}'
 c,p,errors=open_page(b,seed=seed);p.locator('#start').click();it=snap(p)['items'][0];q=point(p,it['x'],it['y']);p.touchscreen.tap(q['x'],q['y']);rec(engine+' real touch catches a fish',snap(p)['total']>=1)
 before=snap(p)['total'];q=point(p,20,100);p.touchscreen.tap(q['x'],q['y']);rec(engine+' tapping empty water is gentle',snap(p)['total']==before and snap(p)['active'])
 p.evaluate('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))');it=snap(p)['items'][0];a=point(p,it['x']-130,it['y']);z=point(p,it['x']+130,it['y']);p.mouse.move(**a);p.mouse.down();p.mouse.move(z['x'],z['y'],steps=1);p.mouse.up();rec(engine+' a fast real sweep catches between endpoints',snap(p)['total']>before)
 total=snap(p)['total'];p.locator('#pauseBtn').click();p.locator('#assist').click();rec(engine+' paused assisted scoop cannot change book',snap(p)['total']==total);p.locator('#resume').click()
 p.locator('#game').focus();old=snap(p)['time'];oldx=snap(p)['net']['x'];direction='ArrowLeft' if oldx>500 else 'ArrowRight';p.keyboard.down(direction);p.wait_for_timeout(100);p.keyboard.up(direction);p.keyboard.press('p');rec(engine+' keyboard pauses and moves the net locally',snap(p)['paused'] and snap(p)['time']>old and abs(snap(p)['net']['x']-oldx)>1 and fit(p));p.keyboard.press('p');rec(engine+' keyboard resumes',not snap(p)['paused'])
 # The generous large button is also a complete keyboard alternative.
 p.locator('#assist').focus();before=snap(p)['total'];p.keyboard.press('Enter');rec(engine+' keyboard alternative catches without pointer precision',snap(p)['total']>before)
 for _ in range(28):
  if not any(30<=i['x']<=970 for i in snap(p)['items']):p.wait_for_function('__kittyPond.snapshot().items.some(i=>i.x>=30&&i.x<=970)')
  p.locator('#assist').click()
 rec(engine+' repeatable relaxed play meets all four friends',all(n>0 for n in snap(p)['fish']) and snap(p)['total']>=12 and snap(p)['active'])
 saved=p.evaluate('k=>localStorage.getItem(k)',KEY);rec(engine+' book is compact and excludes live simulation',len(saved)<200 and set(json.loads(saved))=={'version','total','fish'})
 p.locator('#journal').click();rec(engine+' actual encounters unlock all pond discoveries',p.locator('.discovery.locked').count()==0 and p.locator('.fish-card.locked').count()==0);p.keyboard.press('Escape');p.wait_for_function('!document.getElementById("book").open')
 p.reload(wait_until='networkidle');p.wait_for_function('__kittyPond.ready()');rec(engine+' reload keeps book exactly and begins a fresh visit',p.evaluate('k=>localStorage.getItem(k)',KEY)==saved and snap(p)['session']==0)
 for k,v in KEEP.items():rec(engine+' preserves '+k,p.evaluate('k=>localStorage.getItem(k)',k)==v)
 p.locator('#start').click();p.evaluate('window.dispatchEvent(new Event("blur"))');rec(engine+' losing focus pauses',snap(p)['paused']);p.locator('#resume').click();p.evaluate('Object.defineProperty(document,"hidden",{configurable:true,get:()=>true});document.dispatchEvent(new Event("visibilitychange"))');rec(engine+' hidden page pauses',snap(p)['paused'])
 p.goto(BASE+'/kitty-catch/quick.html?mode=goal',wait_until='networkidle');p.wait_for_function('__kittyCatch.state().running');rec(engine+' original goal rules still start',p.evaluate('__kittyCatch.state().mode')=='goal' and p.evaluate('__kittyCatch.loadBest("goal")')==17.2)
 p.goto(BASE+'/kitty-catch/quick.html?mode=timed',wait_until='networkidle');p.wait_for_function('__kittyCatch.state().running');rec(engine+' original timed challenge and record remain',p.evaluate('__kittyCatch.state().mode')=='timed' and p.evaluate('__kittyCatch.loadBest("timed")')==31)
 p.evaluate('__kittyCatch.setElapsed(60)');p.wait_for_selector('#win.show');rec(engine+' original timed finish still awards its sticker',p.evaluate('KittyStickers.has("catch-timed")'))
 rec(engine+' touch, keyboard and challenge flows have no errors',not errors,errors);c.close()
def storage(b,engine):
 for label,raw in [('future','{"version":9,"secret":"keep"}'),('corrupt','broken'),('oversized','x'*1001)]:
  seed='if(!sessionStorage.seed){localStorage.setItem('+json.dumps(KEY)+','+json.dumps(raw)+');sessionStorage.seed="1";}'
  c,p,errors=open_page(b,seed=seed);p.locator('#start').click();p.locator('#assist').click();rec(engine+' '+label+' book does not block play',snap(p)['total']>=1 and not errors)
  if label in ('future','oversized'):rec(engine+' '+label+' book remains byte-exact',p.evaluate('k=>localStorage.getItem(k)',KEY)==raw and 'safe' in p.locator('#saveState').inner_text())
  c.close()
 for label,seed in [('denied','Storage.prototype.getItem=()=>{throw new Error("denied")};Storage.prototype.setItem=()=>{throw new Error("denied")};'),('quota','Storage.prototype.setItem=()=>{throw new DOMException("full","QuotaExceededError")};')]:
  c,p,errors=open_page(b,seed=seed);p.locator('#start').click();p.locator('#assist').click();rec(engine+' '+label+' storage stays playable',snap(p)['total']>=1 and not errors and 'can’t save' in p.locator('#saveState').inner_text());c.close()
 seed='localStorage.setItem('+json.dumps(KEY)+',"protected bytes");window.__pondRead=Storage.prototype.getItem;Storage.prototype.getItem=()=>{throw new Error("unreadable")};'
 c,p,errors=open_page(b,seed=seed);p.locator('#start').click();p.locator('#assist').click();rec(engine+' unreadable book still permits temporary play',snap(p)['total']>=1 and not errors);rec(engine+' unreadable book cannot be overwritten',p.evaluate('k=>__pondRead.call(localStorage,k)',KEY)=='protected bytes');c.close()
def main():
 with sync_playwright() as pw:
  for engine in ('chromium','webkit'):
   b=launch_chromium(pw) if engine=='chromium' else pw.webkit.launch()
   layouts(b,engine);gestures(b,engine);storage(b,engine);b.close()
 print(f'{sum(results)}/{len(results)} pond checks passed');return 0 if all(results) else 1

if __name__=='__main__':sys.exit(main())
