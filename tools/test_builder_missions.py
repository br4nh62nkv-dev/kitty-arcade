"""Real construction, five actual adventures, safe free-garden return and touch layouts."""
import json,os,sys
from datetime import datetime,timezone,timedelta
from pathlib import Path
from playwright.sync_api import sync_playwright
from test_support import test_options,launch_chromium
BASE,OUT=test_options('builder_missions');ROOT=Path(__file__).resolve().parents[1];R=[]
KEY='kittyarcade-kitty-builder-isometric-v1';BOOK='kittyarcade-kitty-builder-missions-v1'
LEGACY={v:(ROOT/f'tools/fixtures/kitty-builder-isometric-v{v}.json').read_text() for v in range(1,5)}
SEED={KEY:LEGACY[4],**{f'kittyarcade-kitty-builder-isometric-backup-v{v}':LEGACY[v] for v in LEGACY},'kittyarcade-kitty-builder-playground-v1':'{"version":1,"objects":[]}','kittyarcade-kitty-builder-gardens-v1':json.dumps({'version':1,'slots':[{'garden':LEGACY[3],'previous':None},None,None]}),'kittyArcadeMuted':'1','kittyarcade-favorites':'["builder","future-game"]','kittyarcade-stickers':'{"tower-first":{"at":456,"title":"First Tower"},"builder-bouncy":{"at":123,"title":"Bouncy Kitty"}}','unrelated-painting':'keep-exact-artwork'}
IDEAS=[('lookout',1,{'ramps':1}),('bridge',1,{'ramps':1,'bridges':2}),('bounce',1,{'bounces':1}),('slide',1,{'slides':1}),('parade',2,{'ramps':1,'bridges':2,'slides':1})]
def rec(name,ok,detail=''):
 R.append({'name':name,'ok':bool(ok),'detail':detail});(OUT/'progress.json').write_text(json.dumps(R,indent=2)+'\n');print(('OK ' if ok else 'FAIL ')+name+(' '+str(detail) if detail else ''),flush=True)
def snap(p):return p.evaluate('KittyIsometric.snapshot()')
def store(p):return p.evaluate('Object.fromEntries(Object.keys(localStorage).map(k=>[k,__readIdeaStorage(k)]))')
def tappable(p,q):return p.locator(q).evaluate("""e=>{const r=e.getBoundingClientRect();return !e.disabled&&r.width>=43.9&&r.height>=43.9&&r.x>=-.5&&r.y>=-.5&&r.right<=innerWidth+.5&&r.bottom<=innerHeight+.5&&[[.5,.5],[.2,.2],[.8,.2],[.2,.8],[.8,.8]].every(([x,y])=>{const h=document.elementFromPoint(r.x+x*r.width,r.y+y*r.height);return h&&(h===e||e.contains(h));});}""")
def setup(b,w=390,h=844,case='normal',dpr=1):
 c=b.new_context(viewport={'width':w,'height':h},has_touch=True,device_scale_factor=dpr,reduced_motion='reduce' if w>1000 else 'no-preference');seed=dict(SEED)
 if case.startswith('legacy'):seed[KEY]=LEGACY[int(case[-1])]
 if case=='future-garden':seed[KEY]='{"version":99,"newPieces":["keep"]}'
 if case=='malformed-garden':seed[KEY]='keep-invalid-garden'
 if case=='future-book':seed[BOOK]='{"version":9,"newIdeas":["keep"]}'
 if case=='malformed-book':seed[BOOK]='keep-invalid-ideas'
 if case=='future-stickers':seed['kittyarcade-stickers']='{"version":9,"futureBook":["keep"]}'
 script='if(!sessionStorage.ideaSeed){'+''.join('localStorage.setItem('+json.dumps(k)+','+json.dumps(v)+');' for k,v in seed.items())+'sessionStorage.ideaSeed="1";}const read=Storage.prototype.getItem;window.__readIdeaStorage=k=>read.call(localStorage,k);'
 if case=='quota':script+='Storage.prototype.setItem=function(){throw new DOMException("full","QuotaExceededError");};'
 if case=='read':script+='Storage.prototype.getItem=function(k){if(k.startsWith("kittyarcade-kitty-builder"))throw new DOMException("denied","SecurityError");return read.call(this,k);};'
 # Pause safely ahead on the blank page; host scheduling may exceed a 100ms target.
 c.add_init_script(script);p=c.new_page();p.bring_to_front();p.clock.install(time=datetime(2026,11,29,12,tzinfo=timezone.utc));p.clock.pause_at(datetime(2026,11,29,12,tzinfo=timezone.utc)+timedelta(days=1));errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.on('console',lambda m:errors.append(m.text) if m.type=='error' else None);p.on('response',lambda r:errors.append(str(r.status)+' '+r.url) if r.status>=400 and r.url.startswith(BASE) else None);p.goto(BASE+'/kitty-builder-isometric/',wait_until='networkidle');p.clock.run_for(50);return c,p,errors,seed
def original_bytes(p,tag,seed):
 current=store(p);protected={k:v for k,v in seed.items() if k not in [BOOK,'kittyarcade-stickers']};rec(tag+' primary, four backups, album, original Builder, favorites, mute and artwork stay byte-exact',all(current.get(k)==v for k,v in protected.items()))
 if seed['kittyarcade-stickers'].startswith('{"tower-first"'):
  book=json.loads(current['kittyarcade-stickers']);rec(tag+' original sticker timestamps remain unchanged',book.get('tower-first',{}).get('at')==456 and book.get('builder-bouncy',{}).get('at')==123)
 else:rec(tag+' future sticker bytes stay protected',current.get('kittyarcade-stickers')==seed['kittyarcade-stickers'])
 rec(tag+' no construction recovery or unrelated key is created',set(current)<=set(seed)|{BOOK})
def pick(p,id,kitty='pip'):
 if p.locator('#missionBar').is_visible():p.locator('#missionIdeas').click()
 else:p.locator('#buildIdeas').click()
 p.clock.run_for(80);p.locator('[data-idea-kitty='+kitty+']').click();p.locator('[data-idea='+id+']').click();p.clock.run_for(80)
def build(p,parts):
 for _ in range(parts):p.locator('#missionHint').click();p.clock.run_for(40);p.locator('#place').click();p.clock.run_for(60)
def finish(p):
 for _ in range(180):
  s=snap(p)['simulation']
  if s['completed']:return s
  p.clock.run_for(250)
 raise AssertionError('Kitty did not really complete the authored path: '+str(s))
def core(b,engine,w,h,kitty):
 c,p,errors,seed=setup(b,w,h);tag=f'{engine} {w}x{h} {kitty}';free=snap(p)['objects'];rec(tag+' Ideas is physically tappable in the original editor',tappable(p,'#buildIdeas'));p.locator('#buildIdeas').tap();p.clock.run_for(100)
 rec(tag+' all five pictured ideas are open',p.locator('[data-idea]').count()==5 and p.locator('[data-idea] canvas').evaluate_all('cs=>cs.every(c=>c.width>0&&c.height>0)'));p.screenshot(path=str(OUT/f'{engine}-{w}-chooser.png'));p.keyboard.press('Escape');rec(tag+' Escape returns focus to Ideas',p.evaluate('document.activeElement.id')=='buildIdeas')
 first_award=None
 for id,parts,needs in IDEAS:
  label=tag+' '+id;pick(p,id,kitty);s=snap(p);before=s['objects'];rec(label+' opens its independent unfinished construction',s['mission']['id']==id and not s['mission']['readiness']['ready'] and s['objects']!=free and s['simulation'] is None)
  rec(label+' everyday saving and album remain unavailable inside the idea',p.locator('#save').is_disabled() and p.locator('#gardens').is_disabled());p.locator('#play').click();rec(label+' clicking Try alone cannot complete or record an unfinished goal',snap(p)['simulation'] is None and BOOK not in store(p) if id=='lookout' else snap(p)['simulation'] is None)
  p.locator('#missionHint').click();p.clock.run_for(50);preview=snap(p);rec(label+' Hint only previews a real piece with its orientation',preview['ghost'] is not None and preview['objects']==before and preview['ghost']['z']==0);rec(label+' Place, Turn and Cancel are physically tappable before interaction',all(tappable(p,q) for q in ['#place','#cancel']) and p.locator('#turn').bounding_box()['height']>=44);
  if id=='lookout':
   p.locator('#cancel').tap();p.locator('[data-piece=ramp]').tap();g=snap(p)['ghost'];p.locator('#garden').focus()
   for key,steps in [('ArrowLeft',g['x']-2),('ArrowRight',2-g['x']),('ArrowUp',g['y']-4),('ArrowDown',4-g['y'])]:
    for _ in range(max(0,steps)):p.keyboard.press(key)
   rec(label+' a child can aim the piece with native arrow controls without Hint',snap(p)['ghost']['x']==2 and snap(p)['ghost']['y']==4)
  p.locator('#place').tap();p.clock.run_for(80)
  if parts==2:build(p,1)
  if id=='lookout':
   p.locator('#missionHint').click();p.locator('#garden').focus();p.keyboard.press('ArrowUp');p.locator('#place').click();rec(label+' a placed mission piece can be moved without changing its fixed deck',not snap(p)['mission']['readiness']['ready']);p.locator('#missionHint').click();p.locator('#place').click();rec(label+' moving the piece back confirms the correct building buddy',('Mochi' if kitty=='mochi' else 'Pip') in p.locator('#hint').inner_text() and snap(p)['mission']['readiness']['ready'])
  built=snap(p)['objects'];rec(label+' native Place creates a solvable route',snap(p)['mission']['readiness']['ready']);p.locator('#viewRight').click();rec(label+' camera rotation never edits construction',snap(p)['objects']==built);rec(label+' Try and Free build remain physically tappable',tappable(p,'#play') and tappable(p,'#missionExit'));p.screenshot(path=str(OUT/f'{engine}-{w}-{id}-build.png'));p.locator('#play').tap();p.clock.run_for(250)
  rec(label+' actual simulation begins without claiming success',snap(p)['simulation']['kind']=='mission' and not snap(p)['simulation']['completed']);rec(label+' edit controls stay hidden during the adventure',p.locator('.tools').is_hidden() and p.locator('.palette').is_hidden());rec(label+' camera label and accessible name identify the chosen kitty',p.locator('#focusLabel').inner_text()==('Mochi' if kitty=='mochi' else 'Pip') and ('Mochi' if kitty=='mochi' else 'Pip') in p.locator('#focus').get_attribute('aria-label'))
  if id=='bounce':
   for _ in range(80):
    if snap(p)['simulation']['activity']:break
    p.clock.run_for(150)
   rec(label+' the kitty really enters its bounded bounce',snap(p)['simulation']['activity'] is not None)
   p.evaluate('Object.defineProperty(document,"hidden",{configurable:true,get:()=>true});document.dispatchEvent(new Event("visibilitychange"))');hidden=snap(p)['simulation'];p.clock.run_for(4000);rec(label+' hiding the page freezes the active toy ride without a jump',hidden['paused'] and snap(p)['simulation']==hidden);p.evaluate('delete document.hidden;document.dispatchEvent(new Event("visibilitychange"))');rec(label+' showing the page requires deliberate Resume',snap(p)['simulation']['paused']);p.locator('#pause').click()
  p.locator('#pause').click();paused=snap(p)['simulation'];p.clock.run_for(2500);rec(label+' Pause freezes the real kitty and route',snap(p)['simulation']==paused and paused['paused']);p.locator('#pause').click()
  end=finish(p);rec(label+' real goal actions and home arrival complete the idea',end['completed'] and end['current']=='g:0:4' and end['cat']['coat']==kitty and all(end['metrics'][k]>=v for k,v in needs.items()) and end['visited']==end['goals'] and end['activity'] is None)
  rec(label+' only actual completion marks its card',id in json.loads(store(p)[BOOK])['done']);stamp=json.loads(store(p)['kittyarcade-stickers'])['builder-helpful'];first_award=first_award or stamp;rec(label+' Helpful Builder is idempotent and uses the shared book',stamp==first_award and stamp['title']=='Helpful Builder');p.screenshot(path=str(OUT/f'{engine}-{w}-{id}-complete.png'));original_bytes(p,label,seed)
  if id=='lookout':
   raw=store(p)[BOOK];p.locator('#play').click();p.locator('#play').click();finish(p);rec(label+' replay is real and retains exact progress/sticker bytes',store(p)[BOOK]==raw and json.loads(store(p)['kittyarcade-stickers'])['builder-helpful']==first_award)
  p.locator('#missionExit').tap();p.clock.run_for(80);rec(label+' Free build returns the exact original editable garden',snap(p)['mission'] is None and snap(p)['objects']==free and snap(p)['simulation'] is None)
 p.reload();p.clock.run_for(100);p.locator('#buildIdeas').click();rec(tag+' reload retains all completed cards and the everyday garden',p.locator('.idea-done:text-is("Made it!")').count()==5 and snap(p)['objects']==free);original_bytes(p,tag+' reload',seed);rec(tag+' no console errors or missing assets',not errors,errors);c.close()
def protection(b,engine,case):
 c,p,errors,seed=setup(b,case=case);tag=engine+' '+case;free=snap(p)['objects'];pick(p,'lookout');build(p,1);p.locator('#play').click();finish(p);rec(tag+' missions remain playable with protected or unavailable data',snap(p)['simulation']['completed']);p.locator('#missionExit').click();p.clock.run_for(100);rec(tag+' returns the exact free garden',snap(p)['objects']==free);original_bytes(p,tag,seed)
 if case in ['future-book','malformed-book']:rec(tag+' protected mission book stays byte-exact',store(p).get(BOOK)==seed[BOOK])
 if case in ['quota','read']:rec(tag+' failed mission recording cannot create a replacement',BOOK not in store(p))
 rec(tag+' no browser errors',not errors,errors);c.close()
def draft_and_history(b,engine):
 c,p,errors,seed=setup(b);free=snap(p)['objects'];p.locator('[data-piece=flowers]').click();p.locator('#place').click();p.clock.run_for(600);edited=snap(p)['objects'];before=store(p);p.locator('[data-piece=ramp]').click();ghost=snap(p)['ghost'];pick(p,'bridge');build(p,1);p.locator('#missionReset').click();rec(engine+' Reset restores only the idea starter',not snap(p)['mission']['readiness']['ready']);p.locator('#missionExit').click();rec(engine+' unfinished free preview and unsaved edits survive a whole mission visit',snap(p)['ghost']==ghost and snap(p)['objects']==edited and snap(p)['dirty']);rec(engine+' mission editing and Reset never overwrite recovery bytes',store(p)==before);p.locator('#cancel').click();p.locator('#undo').click();rec(engine+' original Undo history survives the separate mission editor',snap(p)['objects']==free);rec(engine+' draft/history flow has no errors',not errors,errors);c.close()
def layout(b,engine,w,h):
 c,p,errors,seed=setup(b,w,h,dpr=2);tag=f'{engine} {w}x{h} layout';rec(tag+' original Ideas launcher is genuinely tappable',tappable(p,'#buildIdeas'));p.locator('#buildIdeas').tap();p.clock.run_for(80)
 rec(tag+' decorative pictures allow vertical chooser gestures',p.locator('[data-idea=bridge] canvas').evaluate('c=>getComputedStyle(c).touchAction')=='pan-y')
 if engine=='chromium' and w==320:
  box=p.locator('[data-idea=bridge] canvas').bounding_box();x=box['x']+box['width']/2;y=box['y']+box['height']*.8;client=c.new_cdp_session(p)
  client.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y,'id':1}]})
  for n in range(1,9):client.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x,'y':y-160*n/8,'id':1}]});p.wait_for_timeout(25)
  client.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});p.wait_for_timeout(250);p.clock.run_for(50);rec(tag+' native finger swipe over a picture scrolls without selecting a card',p.locator('#buildIdeasDialog').evaluate('d=>d.open&&d.scrollTop>10'));client.detach()
 p.locator('[data-idea=parade]').scroll_into_view_if_needed();rec(tag+' chooser close stays tappable after scrolling',tappable(p,'#closeIdeas'));p.locator('[data-idea=parade]').tap();p.clock.run_for(120)
 rec(tag+' Build fits with no page overflow',p.evaluate('document.documentElement.scrollWidth<=innerWidth+1&&document.documentElement.scrollHeight<=innerHeight+1'))
 rec(tag+' all essential Build actions are real 44px hit targets',all(tappable(p,q) for q in ['#play','#missionHint','#missionReset','#missionExit','#viewRight','#focus','#select','[data-piece=ramp]','[data-piece=bridge]']))
 rec(tag+' Pause stays out of the editing view',p.locator('#pause').is_hidden());p.screenshot(path=str(OUT/f'{engine}-{w}x{h}-build.png'));p.locator('#missionHint').tap();p.clock.run_for(100);rec(tag+' preview Place and Cancel are real visible hit targets',all(tappable(p,q) for q in ['#place','#cancel']));p.screenshot(path=str(OUT/f'{engine}-{w}x{h}-preview.png'));p.locator('#place').tap();build(p,1);p.locator('#play').tap();p.clock.run_for(600)
 rec(tag+' Play fits without scrolling or exposed editing controls',p.evaluate('document.documentElement.scrollWidth<=innerWidth+1&&document.documentElement.scrollHeight<=innerHeight+1') and p.locator('.tools').is_hidden())
 rec(tag+' play camera, Pause, return and Free build remain tappable',all(tappable(p,q) for q in ['#play','#pause','#viewRight','#focus','#missionExit']));p.locator('#pause').tap();p.clock.run_for(50);p.screenshot(path=str(OUT/f'{engine}-{w}x{h}-play.png'));p.locator('#missionExit').tap();p.clock.run_for(80);rec(tag+' original editor controls return in view',all(tappable(p,q) for q in ['#buildIdeas','#play','#together','#hunt','#viewRight']));original_bytes(p,tag,seed);rec(tag+' no console or asset errors',not errors,errors);c.close()
ENGINES=os.environ.get('KITTY_IDEA_ENGINES','chromium,webkit').split(',');SCENARIOS=set(os.environ.get('KITTY_IDEA_SCENARIOS','core,protection,layout,history').split(','))
with sync_playwright() as pw:
 for engine in ENGINES:
  b=launch_chromium(pw) if engine=='chromium' else pw.webkit.launch()
  if 'core' in SCENARIOS:
   for w,h,kitty in [(390,844,'pip'),(1440,900,'mochi')]:core(b,engine,w,h,kitty)
  if 'protection' in SCENARIOS:
   for case in ['legacy1','legacy2','legacy3','future-garden','malformed-garden','future-book','malformed-book','future-stickers','quota','read']:protection(b,engine,case)
  if 'history' in SCENARIOS:draft_and_history(b,engine)
  if 'layout' in SCENARIOS:
   for size in os.environ.get('KITTY_IDEA_SIZES','320x568,375x667,390x844,430x932,667x375,844x390,768x1024,1024x768,1440x900').split(','):layout(b,engine,*map(int,size.split('x')))
  b.close()
(OUT/'results.json').write_text(json.dumps(R,indent=2)+'\n');print(f'{sum(x["ok"] for x in R)}/{len(R)} Builder mission browser checks passed');sys.exit(0 if all(x['ok'] for x in R) else 1)
