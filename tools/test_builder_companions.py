"""Native two-kitty play, real yarn passes, save isolation, lifecycle and layout."""
import json,os,subprocess,sys
from datetime import datetime,timezone,timedelta
from pathlib import Path
from playwright.sync_api import sync_playwright
from test_support import test_options,launch_chromium
BASE,OUT=test_options('builder_companions');ROOT=Path(__file__).resolve().parents[1];R=[]
KEY='kittyarcade-kitty-builder-isometric-v1'
objects=json.loads(subprocess.check_output(['node','-e',"const M=require('./deploy/kitty-builder-isometric/model.js');console.log(JSON.stringify(M.playgroundExample().concat([{id:'i90',type:'yarn',x:1,y:1,z:0,rot:0}])));"],cwd=ROOT,text=True))
GARDEN=json.dumps({'version':5,'objects':objects},indent=2)
OLD={v:(ROOT/f'tools/fixtures/kitty-builder-isometric-v{v}.json').read_text() for v in range(1,5)}
KEEP={KEY:GARDEN,**{f'kittyarcade-kitty-builder-isometric-backup-v{v}':OLD[v] for v in OLD},'kittyarcade-kitty-builder-playground-v1':'{ "version": 1, "objects": [] }','kittyarcade-kitty-builder-gardens-v1':json.dumps({'version':1,'slots':[{'garden':OLD[1],'previous':None},None,None]}),'kittyArcadeMuted':'1','kittyarcade-favorites':'["future-game","builder"]','kittyarcade-stickers':'{"builder-bouncy":{"at":123,"title":"Bouncy Kitty"},"tower-first":{"at":456,"title":"First tower"}}','unrelated-painting':'keep-these-exact-bytes'}
def rec(name,ok,detail=''):
 R.append({'name':name,'ok':bool(ok),'detail':detail});(OUT/'progress.json').write_text(json.dumps(R,indent=2)+'\n');print(('OK ' if ok else 'FAIL ')+name+(' '+str(detail) if detail else ''),flush=True)
def snap(p):return p.evaluate('KittyIsometric.snapshot()')
def sim(p):return snap(p)['simulation']
def setup(b,w=390,h=844,case='normal',dpr=1):
 c=b.new_context(viewport={'width':w,'height':h},has_touch=True,device_scale_factor=dpr,reduced_motion='reduce' if w>=1100 else 'no-preference');seed=dict(KEEP)
 if case.startswith('legacy'):seed[KEY]=OLD[int(case[-1])]
 if case.startswith('award'):
  seed['kittyarcade-stickers']='{"tower-first":{"at":456,"title":"First tower"}}'
  if case=='award-future':seed['kittyarcade-stickers']='{"version":9,"newBook":["keep"]}'
  if case=='award-malformed':seed['kittyarcade-stickers']='keep-invalid-sticker-bytes'
 if case=='future':seed[KEY]='{"version":99,"newPieces":["keep-me"]}'
 if case=='malformed':seed[KEY]='keep-invalid-original-bytes'
 if case=='blocked':seed[KEY]=json.dumps({'version':5,'objects':[{'id':'i'+str(i),'type':'block','x':x,'y':y,'z':0,'rot':0} for i,(x,y) in enumerate([(0,3),(1,4),(0,5)])]})
 script='if(!sessionStorage.friendsSeed){'+''.join('localStorage.setItem('+json.dumps(k)+','+json.dumps(v)+');' for k,v in seed.items())+'sessionStorage.friendsSeed="1";}const read=Storage.prototype.getItem;window.__readFriendsStorage=k=>read.call(localStorage,k);'
 if case=='read':script+='Storage.prototype.getItem=function(k){if(k.startsWith("kittyarcade-kitty-builder"))throw new DOMException("denied","SecurityError");return read.call(this,k);};'
 if case in ['quota','award-quota']:script+='Storage.prototype.setItem=function(){throw new DOMException("full","QuotaExceededError");};'
 if case=='award-read':script+='Storage.prototype.getItem=function(k){if(k==="kittyarcade-stickers")throw new DOMException("denied","SecurityError");return read.call(this,k);};'
 # Pause safely ahead on the blank page; host scheduling may exceed a 100ms target.
 c.add_init_script(script);p=c.new_page();p.bring_to_front();p.clock.install(time=datetime(2026,11,28,12,tzinfo=timezone.utc));p.clock.pause_at(datetime(2026,11,28,12,tzinfo=timezone.utc)+timedelta(days=1));errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.on('console',lambda m:errors.append(m.text) if m.type=='error' else None);p.on('response',lambda r:errors.append(str(r.status)+' '+r.url) if r.status>=400 and r.url.startswith(BASE) else None);p.goto(BASE+'/kitty-builder-isometric/',wait_until='networkidle');p.clock.run_for(50);return c,p,errors,seed

def preserve(p,tag,seed):
 rec(tag+' primary, backups, album, original Builder, art, favorites, mute and stickers stay byte-exact',p.evaluate('(seed)=>Object.entries(seed).every(([k,v])=>__readFriendsStorage(k)===v)',seed))
 rec(tag+' play creates no recovery copy or new save key',p.evaluate('Object.keys(localStorage).sort()')==sorted(seed))
def in_view(p,selector,w,h):
 b=p.locator(selector).bounding_box();return bool(b and b['x']>=-.5 and b['y']>=-.5 and b['x']+b['width']<=w+.5 and b['y']+b['height']<=h+.5)
def can_tap(p,selector):
 return p.locator(selector).evaluate("""e=>{const r=e.getBoundingClientRect();return r.width>=43.9&&r.height>=43.9&&r.x>=-.5&&r.y>=-.5&&r.right<=innerWidth+.5&&r.bottom<=innerHeight+.5&&[[.5,.5],[.25,.25],[.75,.25],[.25,.75],[.75,.75]].every(([x,y])=>{const hit=document.elementFromPoint(r.x+r.width*x,r.y+r.height*y);return hit&&(hit===e||e.contains(hit));});}""")
def wait_for(p,predicate,limit=180000):
 for _ in range(limit//500):
  s=sim(p)
  if predicate(s):return s
  p.clock.run_for(500)
 raise AssertionError('Real play did not reach objective: '+str(s))
def pause(p,tag):
 p.locator('#pause').click();before=sim(p);p.clock.run_for(5000);rec(tag+' pause freezes both walkers and ball exactly',sim(p)==before and before['paused']);rec(tag+' paused toy controls cannot restart play',p.locator('#rollYarn').is_disabled() and p.locator('#exploreTogether').is_disabled());p.locator('#pause').click()
def core(b,engine,w,h):
 c,p,errors,seed=setup(b,w,h);tag=f'{engine} {w}x{h} together'
 p.evaluate('''()=>{window.__friendCanvasAllocations=0;const create=document.createElement.bind(document);document.createElement=function(tag,...args){if(String(tag).toLowerCase()==='canvas')__friendCanvasAllocations++;return create(tag,...args);};}''')
 original=snap(p)['objects'];p.locator('#play').click();rec(tag+' existing solo exploration is still available',sim(p).get('kind')!='together' and 'cats' not in sim(p));p.locator('#play').click();p.locator('#together').tap();s=sim(p)
 rec(tag+' two distinct named kitties join the actual saved garden',s['kind']=='together' and len(s['cats'])==2 and {w['name'] for w in s['walkers']}=={'Pip','Mochi'} and snap(p)['objects']==original)
 rec(tag+' original edit controls stay out of play',p.locator('.tools').is_hidden() and p.locator('.palette').is_hidden() and p.locator('#friendsBar').is_visible())
 p.locator('[data-sfx-toggle]').tap();rec(tag+' native sound toggle uses the shared setting',p.evaluate('localStorage.getItem("kittyArcadeMuted")')=='0');p.locator('[data-sfx-toggle]').tap();rec(tag+' mute is restored through the shared control',p.evaluate('localStorage.getItem("kittyArcadeMuted")')=='1')
 pause(p,tag+' exploration')
 end=wait_for(p,lambda s:all(w['metrics']['slides']>0 and w['metrics']['bounces']>0 for w in s['walkers']))
 rec(tag+' both kitties really complete a slide and a bounce',all(w['metrics']['slides']>0 and w['metrics']['bounces']>0 for w in end['walkers']))
 rec(tag+' group camera reuses scenery instead of rebuilding it every frame',p.evaluate('__friendCanvasAllocations')<=500,p.evaluate('__friendCanvasAllocations'))
 rec(tag+' personalities retain different walking paces',[w['pace'] for w in end['walkers']]==[1,.82])
 p.locator('#pause').click();before=sim(p)['walkers']
 for id in ['mochi','pip','both']:
  button=p.locator('[data-team-focus='+id+']');button.focus();p.keyboard.press('Space');rec(tag+' native Space follows '+id+' without changing either route',sim(p)['focus']==id and sim(p)['walkers']==before and button.get_attribute('aria-pressed')=='true')
 for i in range(4):p.locator('#viewRight').click();rec(tag+' view '+str(i)+' leaves both model positions intact',sim(p)['walkers']==before)
 p.locator('#pause').click();p.locator('#rollYarn').focus();p.keyboard.press('Enter');rec(tag+' native Enter starts a shared yarn visit',sim(p)['mode']=='yarn' and p.locator('#rollYarn').is_disabled())
 wait_for(p,lambda s:s['phase'] in ['gathering','rolling']);pause(p,tag+' gathering')
 wait_for(p,lambda s:s['phase']=='rolling');p.clock.run_for(850);p.screenshot(path=str(OUT/f'{engine}-{w}-rolling.png'))
 pause(p,tag+' rolling');previous=sim(p)['metrics']['passes'];contacts=0
 for _ in range(100):
  s=sim(p)
  if s['phase']=='finished':break
  if s['metrics']['passes']>previous:
   contacts+=s['metrics']['passes']-previous;receiver=s['cats'][s['round']%2];ball=s['ball'];rec(tag+' a counted yarn pass reaches its receiver '+str(s['round']),abs(((ball['x']-receiver['x'])**2+(ball['y']-receiver['y'])**2)**.5-.32)<.001);previous=s['metrics']['passes']
  p.clock.run_for(150)
 end=sim(p);rec(tag+' six actual passes finish one cooperative game',end['phase']=='finished' and end['round']==6 and end['metrics']['games']==1 and end['metrics']['passes']==6)
 p.locator('#rollYarn').tap();wait_for(p,lambda s:s['phase']=='rolling');rec(tag+' Roll again starts another real game',sim(p)['round']==0 and sim(p)['metrics']['passes']==6)
 p.locator('#exploreTogether').tap();rec(tag+' Explore removes only the shared ball',sim(p)['mode']=='explore' and sim(p)['ball'] is None and snap(p)['objects']==original)
 p.clock.run_for(3000);p.screenshot(path=str(OUT/f'{engine}-{w}-exploring.png'))
 # Simulated platform visibility event: verify both models stop, then require deliberate Resume.
 p.evaluate('Object.defineProperty(document,"hidden",{configurable:true,get:()=>true});document.dispatchEvent(new Event("visibilitychange"))');before=sim(p);p.clock.run_for(7000);rec(tag+' simulated hidden event pauses both kitties without a time jump',before['paused'] and sim(p)==before);p.evaluate('delete document.hidden;document.dispatchEvent(new Event("visibilitychange"))');rec(tag+' showing the page awaits Resume',sim(p)['paused']);p.locator('#pause').click()
 p.set_viewport_size({'width':h,'height':w});p.clock.run_for(500);rec(tag+' rotation keeps both cats and the construction',len(sim(p)['cats'])==2 and snap(p)['objects']==original);rec(tag+' rotated play controls remain on screen',all(in_view(p,q,h,w) for q in ['#play','#pause','#rollYarn','[data-team-focus=mochi]']));p.set_viewport_size({'width':w,'height':h});p.clock.run_for(500)
 rec(tag+' renderer retains the existing 20 MiB fragment budget',snap(p)['renderCache']['bytes']<=20*1024*1024);rec(tag+' canvas remains below two million backing pixels',p.locator('#garden').evaluate('c=>c.width*c.height')<=2003000)
 p.locator('#play').click();rec(tag+' Back to building restores the same editable pieces',snap(p)['simulation'] is None and snap(p)['objects']==original and not snap(p)['dirty']);preserve(p,tag,seed);p.reload();rec(tag+' reload restores the original design in Build',snap(p)['objects']==original and snap(p)['simulation'] is None);preserve(p,tag+' reload',seed);rec(tag+' no browser errors or missing local assets',not errors,errors);c.close()

def protection(b,engine,case):
 c,p,errors,seed=setup(b,case=case);tag=engine+' '+case
 p.locator('#together').click()
 if case=='blocked':rec(tag+' blocked gate keeps the original design safely in Build',p.locator('#dialog').evaluate('d=>d.open') and sim(p) is None);p.locator('#close').click()
 else:
  rec(tag+' two-kitty play works with protected or unavailable saves',sim(p)['kind']=='together')
  if case=='legacy3':
   p.clock.run_for(1000);rec(tag+' both friends begin ordinary routes',any(len(w['path'])-w['index']>4 for w in sim(p)['walkers']))
  p.locator('#rollYarn').click()
  if case=='legacy3':p.clock.run_for(1600);rec(tag+' yarn responds after the current edge rather than a distant route',sim(p)['phase']!='settling')
  end=wait_for(p,lambda s:s['phase']=='finished');rec(tag+' a real shared yarn game stays available',end['metrics']['passes']==6);p.locator('#play').click()
 preserve(p,tag,seed);rec(tag+' no browser errors or missing assets',not errors,errors);c.close()

def award(b,engine,case):
 c,p,errors,seed=setup(b,case=case);tag=engine+' '+case;p.locator('#together').click();wait_for(p,lambda s:s['metrics']['bounces']>0)
 if case=='award':
  book=p.evaluate('KittyStickers.owned()');rec(tag+' a real companion bounce awards the existing Bouncy Kitty sticker',book.get('builder-bouncy',{}).get('title')=='Bouncy Kitty' and book['tower-first']['at']==456)
  first=book['builder-bouncy'];wait_for(p,lambda s:s['metrics']['bounces']>1);rec(tag+' another real bounce retains the original sticker timestamp',p.evaluate('KittyStickers.owned()["builder-bouncy"]')==first)
  rec(tag+' sticker feedback stays inside the garden above the play controls',p.locator('.stage>#ka-toast').count()==1)
  rec(tag+' the sticker is the only changed storage record',p.evaluate('(seed)=>Object.entries(seed).filter(([k])=>k!=="kittyarcade-stickers").every(([k,v])=>__readFriendsStorage(k)===v)',seed))
 else:preserve(p,tag,seed)
 rec(tag+' actual bouncing remains playable without errors',sim(p)['metrics']['bounces']>0 and not errors,errors);c.close()

def layout(b,engine,w,h):
 c,p,errors,seed=setup(b,w,h,dpr=2);tag=f'{engine} {w}x{h} layout'
 rec(tag+' Build fits with no page overflow',p.evaluate('document.documentElement.scrollWidth<=innerWidth+1&&document.documentElement.scrollHeight<=innerHeight+1'))
 rec(tag+' both existing Play and new together controls fit',in_view(p,'#play',w,h) and in_view(p,'#together',w,h) and in_view(p,'#hunt',w,h))
 targets=['#play','#hunt','#randomHunt','#together','#viewRight','#focus','#save','#new','#gardens','#originalBuilder']
 blocked=[q for q in targets if not can_tap(p,q)];rec(tag+' editor controls are actually tappable above clipping and overlays',not blocked,blocked)
 if w<=760 and h>w:p.screenshot(path=str(OUT/f'{engine}-{w}x{h}-build.png'))
 before=snap(p)['objects'];p.locator('[data-piece=block]').tap();rec(tag+' preview Place, Turn and Cancel are actually tappable',all(can_tap(p,q) for q in ['#place','#turn','#cancel']))
 rec(tag+' preview guidance is fully inside its garden panel',p.locator('#hint').evaluate('e=>{const a=e.getBoundingClientRect(),b=e.closest(".garden").getBoundingClientRect();return a.y>=b.y-.5&&a.bottom<=b.bottom+.5}'))
 if w==320 and h==568:p.screenshot(path=str(OUT/f'{engine}-{w}x{h}-preview.png'))
 p.locator('#cancel').tap();rec(tag+' cancelling a native preview preserves construction',snap(p)['objects']==before)
 if w<=760 and h>w:
  p.locator('#play').tap();rec(tag+' compact solo Play starts and moves to the visible return bar',sim(p).get('kind')!='together' and can_tap(p,'#play'));p.locator('#play').tap();p.locator('#hunt').tap();rec(tag+' compact yarn hunt retains its original start and return controls',sim(p)['kind']=='hunt' and can_tap(p,'#play'));p.locator('#play').tap()
 p.locator('#together').tap();p.clock.run_for(2500);p.locator('#pause').click();rec(tag+' every visible control is at least 44 pixels',p.eval_on_selector_all('button,select','es=>es.filter(e=>e.getBoundingClientRect().width&&e.getBoundingClientRect().height).every(e=>{const r=e.getBoundingClientRect();return r.width>=43.9&&r.height>=43.9})'))
 rec(tag+' all essential together controls fit without scrolling',all(in_view(p,q,w,h) for q in ['#play','#pause','#rollYarn','#exploreTogether','[data-team-focus=both]','[data-team-focus=pip]','[data-team-focus=mochi]','#viewRight','#focus']))
 rec(tag+' Play has no page overflow',p.evaluate('document.documentElement.scrollWidth<=innerWidth+1&&document.documentElement.scrollHeight<=innerHeight+1'))
 box=p.locator('#garden').bounding_box();points=p.evaluate('()=>KittyIsometric.snapshot().simulation.cats.map(c=>KittyIsometric.screen(c.x,c.y,c.z))')
 rec(tag+' Both framing keeps both kitty feet inside the garden',all(box['x']+6<=q['x']<=box['x']+box['width']-6 and box['y']+30<=q['y']<=box['y']+box['height']-3 for q in points))
 p.locator('#pause').click();p.clock.run_for(100);p.screenshot(path=str(OUT/f'{engine}-{w}x{h}-together.png'));preserve(p,tag,seed);rec(tag+' no console or asset failures',not errors,errors);c.close()

ENGINES=os.environ.get('KITTY_FRIEND_ENGINES','chromium,webkit').split(',');SCENARIOS=set(os.environ.get('KITTY_FRIEND_SCENARIOS','core,protection,layout').split(','))
with sync_playwright() as pw:
 for engine in ENGINES:
  b=launch_chromium(pw) if engine=='chromium' else pw.webkit.launch()
  if 'core' in SCENARIOS:
   for w,h in [(390,844),(1440,900)]:core(b,engine,w,h)
  if 'protection' in SCENARIOS:
   for case in ['legacy1','legacy2','legacy3','legacy4','future','malformed','quota','read','blocked']:protection(b,engine,case)
  if 'award' in SCENARIOS or 'protection' in SCENARIOS:
   for case in ['award','award-quota','award-future','award-malformed','award-read']:award(b,engine,case)
  if 'layout' in SCENARIOS:
   for size in os.environ.get('KITTY_FRIEND_SIZES','320x568,375x667,390x844,430x932,667x375,844x390,768x1024,1024x768,1440x900').split(','):
    w,h=map(int,size.split('x'));layout(b,engine,w,h)
  b.close()
(OUT/'results.json').write_text(json.dumps(R,indent=2)+'\n');print(f'{sum(r["ok"] for r in R)}/{len(R)} Builder companion browser checks passed');sys.exit(0 if all(r['ok'] for r in R) else 1)
