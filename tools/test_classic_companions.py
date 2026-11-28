"""Native little parades/mazes, exact old records, storage faults and responsive art."""
import ast,json,os,sys,collections
from pathlib import Path
from playwright.sync_api import sync_playwright
from test_support import test_options,launch_chromium
BASE,OUT=test_options('classic_companions');R=[]
KEEP={'kittyClassic_parade_best':'0044','kittyClassic_parade_best_easy':'000033','kittyClassic_parade_best_normal':'000055','kittyClassic_maze_best':'001234','kittyClassic_yarn_best_book':'1270','kittyClassic_yarn_pictures_v1':'{"version":1,"cleared":["duck"]}','kittyClassic_blocks_puzzles_v1':'{"version":1,"cleared":["first-row"]}','kittyClassic_invaders_voyages_v1':'{"version":1,"cleared":["welcome"]}','unrelated-art':'keep-the-original-bytes','kittyArcadeMuted':'1'}
NEW=['kittyClassic_parade_best_little','kittyClassic_parade_best_practice','kittyClassic_parade_parties_v1','kittyClassic_parade_yard_v1','kittyClassic_maze_best_practice','kittyClassic_maze_lessons_v1'];TIMES={'tower-first':123,'parade-first':456,'mazecat-first':789,'parade-ten':321}
def rec(name,ok,detail=''):
 R.append({'name':name,'ok':bool(ok),'detail':detail});(OUT/'progress.json').write_text(json.dumps(R,indent=2)+'\n');print(('OK ' if ok else 'FAIL ')+name+(' '+str(detail) if detail else ''),flush=True)
def snap(p,g):return p.evaluate('KittenParade.snapshot()' if g=='parade' else 'MazeCat.snapshot()')
def raw(p,key):return p.evaluate('(k)=>__readCompanionStorage(k)',key)
def setup(b,w,h,case='normal',dpr=1):
 c=b.new_context(viewport={'width':w,'height':h},has_touch=w<1100,is_mobile=w<1100,device_scale_factor=dpr,reduced_motion='reduce' if w==1440 or case!='normal' else 'no-preference');seed=dict(KEEP);seed['kittyarcade-stickers']=json.dumps({k:{'at':v,'title':k} for k,v in TIMES.items()},separators=(',',':'))
 if case=='future':seed.update({k:'{"version":9,"extra":"keep"}' for k in NEW})
 if case=='read':seed.update({NEW[0]:'77',NEW[1]:'88',NEW[2]:'{"version":1,"cleared":["eight"]}',NEW[3]:'{"version":1,"theme":"party"}',NEW[4]:'999',NEW[5]:'{"version":1,"cleared":["twisty"]}'})
 if case=='fallback':seed.pop('kittyClassic_parade_best_normal')
 script='if(!sessionStorage.companionSeed){'+''.join('localStorage.setItem('+json.dumps(k)+','+json.dumps(v)+');' for k,v in seed.items())+'sessionStorage.companionSeed="1";}const read=Storage.prototype.getItem;window.__readCompanionStorage=k=>read.call(localStorage,k);'
 if case=='quota':script+='const write=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if('+json.dumps(NEW)+'.includes(k)||k==="kittyarcade-stickers")throw new DOMException("full","QuotaExceededError");return write.call(this,k,v);};'
 if case=='read':script+='Storage.prototype.getItem=function(k){if('+json.dumps(NEW)+'.includes(k))throw new DOMException("denied","SecurityError");return read.call(this,k);};'
 c.add_init_script(script);p=c.new_page();p.bring_to_front();p.clock.install();errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.on('console',lambda m:errors.append(m.text) if m.type in ['error','warning'] and not m.text.startswith('Skipping') else None);p.on('response',lambda r:errors.append(str(r.status)+' '+r.url) if r.status>=400 else None);return c,p,errors,seed

def preserve(p,tag,seed):
 rec(tag+' every old record, artwork and other new-game book stays byte-exact',all(raw(p,k)==v for k,v in seed.items() if k not in NEW and k!='kittyarcade-stickers'))
 rec(tag+' previous sticker timestamps stay intact',all(p.evaluate('(k)=>KittyStickers.owned()[k]?.at',k)==v for k,v in TIMES.items()))

def fit(p,selector,w,h,target=False):
 b=p.locator(selector).bounding_box();return bool(b and (not target or min(b['width'],b['height'])>=43.9) and b['x']>=-.5 and b['y']>=-.5 and b['x']+b['width']<=w+.5 and b['y']+b['height']<=h+.5)
def press(p,vec,touch=False):
 key={(1,0):'ArrowRight',(-1,0):'ArrowLeft',(0,1):'ArrowDown',(0,-1):'ArrowUp'}[tuple(vec)];button=p.locator('.pad [data-k='+json.dumps(key)+']')
 if touch and button.is_visible():
  r=button.bounding_box();p.touchscreen.tap(r['x']+r['width']/2,r['y']+r['height']/2)
 else:p.keyboard.press(key)

def pause(p,g,tag):
 p.locator('#pause').click();f=snap(p,g);p.clock.fast_forward(8000);rec(tag+' Pause freezes the complete model',snap(p,g)==f and f['state']=='paused');p.locator('#overlay button:text-is("Resume")').click()
def hidden(p,g,tag):
 p.evaluate('Object.defineProperty(document,"hidden",{configurable:true,get:()=>true});document.dispatchEvent(new Event("visibilitychange"))');s=snap(p,g);p.clock.fast_forward(5000);rec(tag+' simulated hidden event pauses without progress loss',s['state']=='paused' and snap(p,g)==s);p.evaluate('delete document.hidden;document.dispatchEvent(new Event("visibilitychange"))');rec(tag+' showing the page still awaits deliberate Resume',snap(p,g)['state']=='paused');p.locator('#overlay button:text-is("Resume")').click()

def sounds(p):
 p.evaluate('''()=>{if(window.__companionSoundLog)return;window.__companionSoundLog=[];const play=KittySFX.play;KittySFX.play=function(n){__companionSoundLog.push(n);return play.apply(this,arguments);};}''')

def parade_pick(p,mode='little',goal='three',theme='party'):
 p.bring_to_front();p.locator('#paradeYardsOpen').click();p.locator('[data-parade-theme='+json.dumps(theme)+']').click();p.locator('[data-parade-goal='+json.dumps(goal)+']').click();p.locator('#paradeLittlePlay' if mode=='little' else '#paradePracticePlay').click()
def parade_route(s):
 h=s['head'];d=tuple(s['dir']);f=s['fish'];q=collections.deque([(h['x'],h['y'],d,[])]);seen=set()
 while q:
  x,y,d,path=q.popleft();k=(x,y,*d)
  if k in seen:continue
  seen.add(k)
  if (x,y)==(f['x'],f['y']):return path
  for v in [(1,0),(0,1),(-1,0),(0,-1)]:
   if len(s['body'])>1 and v==(-d[0],-d[1]):continue
   q.append(((x+v[0])%15,(y+v[1])%18,v,path+[v]))
 raise AssertionError('No parade route')
def follow_parade(p,count=None,touch=False):
 sent=None
 for i in range(2200):
  s=snap(p,'parade')
  if s['state']!='play' or count is not None and s['score']>=count:return s
  path=parade_route(s)
  if path and tuple(path[0])!=tuple(s.get('queued') or s['dir']):press(p,path[0],touch)
  p.clock.run_for(120)
 raise AssertionError('Native parade did not reach its goal: '+str(s))

def maze_pick(p,id='fish'):
 p.bring_to_front();p.locator('#mazePracticeOpen').click();p.locator('[data-maze-lesson='+json.dumps(id)+']').click();p.locator('#mazeLessonPlay').click()
def maze_route(s,chase=False):
 c=s['cat'];moving=c['t']>1e-7 and any(c['d']);ox=c['x']+(c['d'][0] if moving else 0);oy=c['y']+(c['d'][1] if moving else 0);q=collections.deque([(ox,oy,[])]);seen=set();grid=s['grid']
 def target(x,y):
  if chase:
   if s['power']>0:return s['dog'] and not s['dog']['eaten'] and (s['dog']['x'],s['dog']['y'])==(x,y)
   return grid[y][x]=='O'
  return grid[y][x] in ['.','O']
 while q:
  x,y,path=q.popleft()
  if (x,y) in seen:continue
  seen.add((x,y))
  if path and target(x,y):return path
  for dx,dy in [(1,0),(0,1),(-1,0),(0,-1)]:
   nx,ny=x+dx,y+dy
   if 0<=nx<11 and 0<=ny<11 and grid[ny][nx]!='#':q.append((nx,ny,path+[(dx,dy)]))
 return []
def follow_maze(p,chase=False,touch=False):
 sent=None
 for i in range(2200):
  s=snap(p,'maze')
  if s['state']!='play' or chase and s['chases']>0:return s
  path=maze_route(s,chase)
  if path and tuple(path[0])!=tuple(s['cat']['nd']):press(p,path[0],touch)
  p.clock.run_for(100)
 raise AssertionError('Native maze did not reach the goal: '+str(s))

def touch_swipe(p,dx,dy):
 r=p.locator('#game').bounding_box();cx=r['x']+r['width']*.5;cy=r['y']+r['height']*.5;session=p.context.new_cdp_session(p);session.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':cx,'y':cy,'id':0}]});session.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':cx+dx,'y':cy+dy,'id':0}]});session.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});session.detach()

def parade(p,tag,w,h,engine,case):
 p.goto(BASE+'/classic-parade/');rec(tag+' opening the game writes no new records',all(raw(p,k) is None for k in NEW) if case in ['normal','quota','fallback'] else all(raw(p,k)==('{'+'"version":9,"extra":"keep"}') for k in NEW) if case=='future' else True)
 rec(tag+' original Easy stays the initial option',snap(p,'parade')['mode']=='easy');p.locator('#paradeYardsOpen').focus();p.keyboard.press('Space');rec(tag+' native Space opens Yards',p.locator('#paradeYards').evaluate('(e)=>e.open'));p.keyboard.press('Escape');rec(tag+' Escape preserves the original menu',snap(p,'parade')['state']=='start')
 parade_pick(p);sounds(p);rec(tag+' little parade starts with immediate keyboard focus',p.evaluate('document.activeElement.id')=='game' and snap(p,'parade')['mode']=='little' and snap(p,'parade')['goal']==3 and snap(p,'parade')['theme']=='party')
 if engine=='chromium' and w==390 and case=='normal':touch_swipe(p,0,-70);p.clock.run_for(550);rec(tag+' real touchscreen swipe changes the leader direction',snap(p,'parade')['dir']==[0,-1])
 pause(p,'parade',tag)
 if case=='normal':hidden(p,'parade',tag)
 goals=['three','five','eight'] if case=='normal' else ['three']
 for id in goals:
  if id!='three':parade_pick(p,goal=id)
  end=follow_parade(p,touch=w<1100);rec(tag+' actual '+id+' parade collects every friend',end['phase']=='won' and end['state']=='over' and end['score']=={'three':3,'five':5,'eight':8}[id] and id in end['book']['cleared'])
  rec(tag+' '+id+' goal requests a positive completion sound',p.evaluate('__companionSoundLog.slice(-4).includes("fanfare")&&!__companionSoundLog.slice(-4).includes("oops")'));rec(tag+' completion has accessible replay and next choices',p.locator('#overlay button:text-is("Play Again")').is_visible() and p.locator('#overlay button:text-is("Next little parade")').is_visible())
 if case=='normal':
  p.reload();p.locator('#paradeYardsOpen').click();rec(tag+' pictured goals and Starlight yard survive reload',all(p.locator('[data-parade-goal='+json.dumps(id)+']').inner_text().endswith('Done') for id in goals) and p.locator('[data-parade-theme="party"]').get_attribute('aria-pressed')=='true');p.keyboard.press('Escape')
 parade_pick(p,mode='practice');end=follow_parade(p,10 if case=='normal' else 2,touch=w<1100);rec(tag+' no-tangle practice gathers real friends without an ending',end['state']=='play' and end['practice'] and len(end['body'])==end['score']+1)
 if case=='normal':
  for v in [(0,1),(1,0),(0,-1),(-1,0)]*3:press(p,v,w<1100);p.clock.run_for(470)
  end=snap(p,'parade');rec(tag+' actual tight turns pass through followers safely',end['state']=='play' and len({(b['x'],b['y']) for b in end['body']})<len(end['body']))
  p.locator('#pause').click();before=snap(p,'parade');p.locator('#paradeYardsOpen').click();p.locator('[data-parade-theme="garden"]').click();p.locator('#paradeYardsApply').click();after=snap(p,'parade');rec(tag+' changing yard preserves a paused parade',after['state']=='paused' and all(after[k]==before[k] for k in ['head','body','fish','score','dir']) and after['theme']=='garden');p.locator('#overlay button:text-is("Resume")').click()
 p.screenshot(path=str(OUT/(tag.replace(' ','-')+'-parade-practice.png')));p.locator('#finishParade').focus();p.keyboard.press('Space');rec(tag+' Finish supports native Space and keeps the earned score',snap(p,'parade')['state']=='over' and int(p.locator('#score').inner_text())>=2)
 p.locator('#overlay button:text-is("Menu")').focus();p.keyboard.press('Enter');p.locator('#overlay button:text-is("Normal")').click();p.locator('#overlay button:text-is("Start")').click();p.clock.run_for(4500);rec(tag+' original Normal still stops at the fence',snap(p,'parade')['mode']=='normal' and snap(p,'parade')['state']=='over')
 p.locator('#overlay button:text-is("Menu")').click();p.locator('#overlay button:text-is("Easy")').click();p.locator('#overlay button:text-is("Start")').click();p.clock.run_for(5500);s=snap(p,'parade');rec(tag+' original Easy still wraps at its original pace',s['mode']=='easy' and s['state']=='play' and s['head']['x']<3)
 if case=='fallback':p.locator('#pause').click();p.locator('#overlay button:text-is("Quit")').click();p.locator('#overlay button:text-is("Normal")').click();rec(tag+' Normal retains the old general-best fallback',p.locator('#best').inner_text()=='44')
 preserve(p,tag+' Parade',seed)

def maze(p,tag,w,h,engine,case):
 p.goto(BASE+'/classic-maze/');rec(tag+' Standard keeps its original map and general best key',snap(p,'maze')['mode']=='standard' and len(snap(p,'maze')['grid'])==21 and p.locator('#best').inner_text()=='1234')
 maze_pick(p,'fish');rec(tag+' lesson starts with immediate keyboard focus and larger cells',p.evaluate('document.activeElement.id')=='game' and len(snap(p,'maze')['grid'])==11 and snap(p,'maze')['dog'] is None)
 if engine=='chromium' and w==390 and case=='normal':touch_swipe(p,60,0);rec(tag+' real touchscreen swipe buffers a maze turn',snap(p,'maze')['cat']['nd']==[1,0])
 pause(p,'maze',tag)
 if case=='normal':hidden(p,'maze',tag)
 end=follow_maze(p,touch=w<1100);rec(tag+' real fish introduction clears every treat',end['state']=='over' and end['left']==0 and 'fish' in end['book']['cleared'])
 if case=='normal':
  maze_pick(p,'friendly');before=snap(p,'maze');
  for _ in range(20):
   p.clock.run_for(500);s=snap(p,'maze')
   if s['hits']:break
  rec(tag+' real puppy bump keeps every treat and the game playable',s['hits']>0 and s['left']==before['left'] and s['score']==0 and s['state']=='play')
  chase=follow_maze(p,chase=True,touch=w<1100);rec(tag+' actual fish power allows chasing the blue puppy',chase['chases']>0 and chase['dog']['eaten'] and chase['score']>=150)
  p.screenshot(path=str(OUT/(tag.replace(' ','-')+'-maze-fish-power.png')));end=follow_maze(p,touch=w<1100);rec(tag+' friendly maze really completes after a bump and chase',end['state']=='over' and end['left']==0 and 'friendly' in end['book']['cleared'])
  maze_pick(p,'twisty');end=follow_maze(p,touch=w<1100);rec(tag+' twisty maze really completes',end['state']=='over' and end['left']==0 and 'twisty' in end['book']['cleared']);p.reload();p.locator('#mazePracticeOpen').click();rec(tag+' all completed lessons survive reload',all(p.locator('[data-maze-lesson='+json.dumps(id)+']').inner_text().endswith('Done') for id in ['fish','friendly','twisty']));p.keyboard.press('Escape')
 else:p.locator('#overlay button:text-is("Standard")').click()
 p.locator('#overlay button:text-is("Start")').click();p.clock.run_for(2000);s=snap(p,'maze');rec(tag+' Standard still uses three dogs and four original maps',s['mode']=='standard' and len(s['dogs'])==3 and p.evaluate('__kittyMazeCat.maps()')==4);pause(p,'maze',tag);preserve(p,tag+' Maze Cat',seed)

def layout(b,engine,w,h):
 global seed
 c,p,errors,seed=setup(b,w,h,dpr=2);tag=f'{engine} {w}x{h}'
 for g in ['parade','maze']:
  p.goto(BASE+'/classic-'+g+'/');rec(tag+' '+g+' original Start fits',fit(p,'#overlay button:text-is("Start")',w,h,True));p.screenshot(path=str(OUT/f'{engine}-{w}x{h}-{g}-menu.png'))
  if g=='parade':
   p.locator('#paradeYardsOpen').click();rec(tag+' all yard/footer choices fit',all(fit(p,'#'+id,w,h,True) for id in ['paradeYardsBack','paradeYardsApply','paradeLittlePlay','paradePracticePlay']));p.screenshot(path=str(OUT/f'{engine}-{w}x{h}-parade-yards.png'));p.locator('[data-parade-theme="party"]').click();p.locator('#paradePracticePlay').click()
  else:
   p.locator('#mazePracticeOpen').click();rec(tag+' maze footer choices fit',fit(p,'#mazeLessonBack',w,h,True) and fit(p,'#mazeLessonPlay',w,h,True));p.screenshot(path=str(OUT/f'{engine}-{w}x{h}-maze-lessons.png'));p.locator('[data-maze-lesson="friendly"]').click();p.locator('#mazeLessonPlay').click()
  p.clock.run_for(100);rec(tag+' '+g+' board and every visible control fit',fit(p,'#game',w,h) and all(fit(p,sel,w,h,True) for sel in ['#pause','nav .back','nav [data-sfx-toggle]','#paradeYardsOpen' if g=='parade' else '#mazePracticeOpen']+(['#finishParade'] if g=='parade' else [])+[f'.pad button:nth-child({i+1})' for i in range(4) if p.locator(f'.pad button:nth-child({i+1})').is_visible()]))
  rec(tag+' '+g+' HiDPI bitmap stays bounded',snap(p,g)['bitmap']<=2000000);p.screenshot(path=str(OUT/f'{engine}-{w}x{h}-{g}-play.png'));p.locator('#pause').click();s=snap(p,g);p.clock.fast_forward(3000);rec(tag+' '+g+' paused state stays exact and Resume fits',snap(p,g)==s and fit(p,'#overlay button:text-is("Resume")',w,h,True))
  if w==390:
   p.set_viewport_size({'width':h,'height':w});p.clock.run_for(100);rot=snap(p,g);rec(tag+' '+g+' rotation preserves paused progress',all(rot[k]==s[k] for k in s if k!='bitmap') and fit(p,'#game',h,w));p.set_viewport_size({'width':w,'height':h});p.clock.run_for(100)
  rec(tag+' '+g+' page stays inside the viewport',p.evaluate('document.documentElement.scrollWidth<=innerWidth+1&&document.documentElement.scrollHeight<=innerHeight+1'))
 rec(tag+' no errors or missing assets',not errors,errors);c.close()

SCENARIOS=set(os.environ.get('KITTY_COMPANION_SCENARIOS','core-phone,core-desktop,future,quota,read,fallback,feedback,layout').split(','));ENGINES=os.environ.get('KITTY_COMPANION_ENGINES','chromium,webkit').split(',')
if SCENARIOS-{'core-phone','core-desktop','future','quota','read','fallback','feedback','layout'} or not SCENARIOS or set(ENGINES)-{'chromium','webkit'}:raise SystemExit('Invalid selection')
with sync_playwright() as pw:
 for engine in ENGINES:
  b=launch_chromium(pw) if engine=='chromium' else pw.webkit.launch()
  for case,w,h in [('normal',390,844),('normal',1440,900),('future',390,844),('quota',390,844),('read',390,844),('fallback',390,844)]:
   scenario=('core-phone' if w==390 else 'core-desktop') if case=='normal' else case
   if scenario not in SCENARIOS:continue
   c,p,errors,seed=setup(b,w,h,case);tag=f'{engine} {w}x{h} {case}';parade(p,tag,w,h,engine,case);maze(p,tag,w,h,engine,case)
   if case=='future':rec(tag+' all future records remain exact',all(raw(p,k)==seed[k] for k in NEW))
   if case=='quota':rec(tag+' denied writes do not create new records',all(raw(p,k) is None for k in NEW))
   if case=='read':rec(tag+' unreadable prior records remain exact',all(raw(p,k)==seed[k] for k in NEW))
   rec(tag+' no errors or missing assets',not errors,errors);c.close()
  if 'feedback' in SCENARIOS:
   c,p,errors,seed=setup(b,390,844);tag=f'{engine} completion feedback';p.goto(BASE+'/classic-parade/');parade_pick(p);sounds(p);end=follow_parade(p,touch=True)
   rec(tag+' real short goal finishes with fanfare and no failure cue',end['phase']=='won' and p.evaluate('__companionSoundLog.slice(-4).includes("fanfare")&&!__companionSoundLog.slice(-4).includes("oops")'))
   parade_pick(p,mode='practice');end=follow_parade(p,3,touch=True);index=p.evaluate('__companionSoundLog.length');p.locator('#finishParade').focus();p.keyboard.press('Space');events=p.evaluate('(i)=>__companionSoundLog.slice(i)',index)
   rec(tag+' real practice finish also requests positive feedback',snap(p,'parade')['state']=='over' and 'fanfare' in events and 'oops' not in events)
   parade_pick(p,mode='practice');index=p.evaluate('__companionSoundLog.length');p.locator('#finishParade').focus();p.keyboard.press('Space');events=p.evaluate('(i)=>__companionSoundLog.slice(i)',index)
   rec(tag+' a zero-score visit has a gentle finish',snap(p,'parade')['state']=='over' and 'good' in events and 'oops' not in events);preserve(p,tag,seed);rec(tag+' no errors or missing assets',not errors,errors);c.close()
  if 'layout' in SCENARIOS:
   sizes=os.environ.get('KITTY_COMPANION_SIZES','320x568,375x667,390x844,667x375,844x390,768x1024,1024x768,1440x900').split(',')
   for size in sizes:w,h=map(int,size.split('x'));layout(b,engine,w,h)
  b.close()
(OUT/'results.json').write_text(json.dumps(R,indent=2)+'\n');print(f'{sum(r["ok"] for r in R)}/{len(R)} Classic companion browser checks passed');sys.exit(0 if all(r['ok'] for r in R) else 1)
