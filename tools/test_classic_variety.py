"""Native input, real collisions, independent saves and eight-size Classic review.
The controlled browser clock advances actual rAF frames; no production state is set.
"""
import json,sys,time,os,math
from playwright.sync_api import sync_playwright
from test_support import test_options,launch_chromium
BASE,OUT=test_options('classic_variety');R=[]
KEEP={'kittyClassic_yarn_best':'99999','kittyClassic_yarn_best_normal':'99998','kittyClassic_yarn_best_easy':'99997','kittyClassic_yarn_level_normal':'5','kittyClassic_yarn_level_easy':'6','kittyClassic_blocks_best':'99999','kittyClassic_blocks_best_normal':'99998','kittyClassic_blocks_best_easy':'99997','kittyClassic_invaders_best':'99999','kittyClassic_invaders_best_normal':'99998','kittyClassic_invaders_best_easy':'99997','kittyClassic_invaders_best_hard':'99996','unrelated-art':'keep-exact','kittyArcadeMuted':'1','kittyarcade-stickers':'{"tower-first":{"at":123,"title":"First Floor"}}'}
KEYS=['kittyClassic_yarn_pictures_v1','kittyClassic_blocks_puzzles_v1','kittyClassic_invaders_voyages_v1'];SCORES=['kittyClassic_yarn_best_book','kittyClassic_blocks_best_puzzles','kittyClassic_invaders_best_voyage']
PLANS={'first-row':[(0,0,False)],'two-squares':[(0,0,False)],'turn-tall':[(1,0,False)],'two-wings':[(0,-3,False),(0,3,False)],'little-t':[(0,0,False)],'corner-l':[(0,0,False)],'little-zig':[(0,0,False)],'two-windows':[(0,-3,False),(0,2,False)],'corner-j':[(0,0,False)],'hold-a-friend':[(0,0,True)]}
def rec(name,ok,detail=''):
 R.append({'name':name,'ok':bool(ok),'detail':detail});(OUT/'progress.json').write_text(json.dumps(R,indent=2)+'\n');print(('OK ' if ok else 'FAIL ')+name+(' '+str(detail) if detail else ''),flush=True)
def snap(p,g):return p.evaluate({'yarn':'__yarnBreaker.state()','blocks':'KittyBlocks.snapshot()','invaders':'KittyInvaders.snapshot()'}[g])
def boxfit(p,sel,w,h,target=False):
 b=p.locator(sel).bounding_box();return b and (not target or min(b['width'],b['height'])>=43.9) and b['x']>=-.5 and b['y']>=-.5 and b['x']+b['width']<=w+.5 and b['y']+b['height']<=h+.5

def setup(b,w,h,case='normal',dpr=2):
 c=b.new_context(viewport={'width':w,'height':h},has_touch=w<1100,is_mobile=w<1100,device_scale_factor=dpr,reduced_motion='reduce' if case!='normal' or w==1440 else 'no-preference');seed=dict(KEEP)
 if case=='future':seed.update({k:'{"version":9,"future":"keep"}' for k in KEYS+SCORES})
 script='if(!sessionStorage.varietySeed){'+''.join('localStorage.setItem('+json.dumps(k)+','+json.dumps(v)+');' for k,v in seed.items())+'sessionStorage.varietySeed="1";}'
 if case=='quota':script+='const write=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k.startsWith("kittyClassic")||k==="kittyarcade-stickers")throw new DOMException("full","QuotaExceededError");return write.call(this,k,v)};'
 script+='let randomSeed=171;Math.random=()=>{randomSeed=(1664525*randomSeed+1013904223)>>>0;return randomSeed/4294967296;};';c.add_init_script(script);p=c.new_page();p.clock.install();errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.on('console',lambda m:errors.append(m.text) if m.type in ['error','warning'] and not m.text.startswith('Skipping') else None);p.on('response',lambda r:errors.append(str(r.status)+' '+r.url) if r.status>=400 else None);return c,p,errors

def preserved(p,tag):
 rec(tag+' original scores, level progress, art and mute stay byte-exact',all(p.evaluate('(k)=>localStorage.getItem(k)',k)==v for k,v in KEEP.items() if k!='kittyarcade-stickers'))
 rec(tag+' earlier sticker timestamp stays intact',p.evaluate('KittyStickers.owned()["tower-first"].at')==123)

def action(p,key,touch=False):
 button=p.locator('.pad [data-k='+json.dumps(key)+']')
 if touch and button.is_visible():
  r=button.bounding_box();p.touchscreen.tap(r['x']+r['width']/2,r['y']+r['height']/2)
 else:p.keyboard.press(key)

def puzzle(p,id):p.locator('#blocksBook').click();p.locator('[data-block-puzzle='+json.dumps(id)+']').click();p.locator('#blockPuzzlePlay').click()

def blocks(p,tag,w,h,case,all_puzzles=True):
 p.goto(BASE+'/classic-blocks/');rec(tag+' opening writes no puzzle record',p.evaluate('localStorage.getItem("kittyClassic_blocks_puzzles_v1")')==('{'+'"version":9,"future":"keep"}' if case=='future' else None))
 puzzle(p,'first-row');before=snap(p,'blocks');p.clock.run_for(15000);rec(tag+' untimed puzzle has no automatic gravity',snap(p,'blocks')==before)
 action(p,'ArrowLeft',w<1000);action(p,' ',w<1000);rec(tag+' misplaced real drop offers a gentle retry and Undo',p.get_by_role('button',name='Undo last piece').is_visible() and p.evaluate('BlockLessons.snapshot().game.status')=='retry')
 p.get_by_role('button',name='Undo last piece').click();rec(tag+' Undo restores the piece and row',snap(p,'blocks')['grid']==before['grid'] and snap(p,'blocks')['cur']['t']=='I' and snap(p,'blocks')['state']=='play')
 action(p,'ArrowRight',w<1000);action(p,' ',w<1000);rec(tag+' corrected native drop really clears the row',p.evaluate('BlockLessons.snapshot().game.status')=='won' and snap(p,'blocks')['lines']==1)
 for id,steps in (PLANS.items() if all_puzzles else [('turn-tall',PLANS['turn-tall']),('hold-a-friend',PLANS['hold-a-friend'])]):
  puzzle(p,id)
  for r,x,hold in steps:
   if hold:action(p,'c',w<1000)
   for _ in range(r):action(p,'ArrowUp',w<1000)
   for _ in range(abs(x)):action(p,'ArrowLeft' if x<0 else 'ArrowRight',w<1000)
   action(p,' ',w<1000)
  rec(tag+' physical solution '+id,p.evaluate('BlockLessons.snapshot().game.status')=='won',p.evaluate('({state:KittyBlocks.snapshot().state,status:BlockLessons.snapshot().game.status,piece:BlockLessons.snapshot().game.cur.t,focus:document.activeElement.id})'))
 p.screenshot(path=str(OUT/(tag.replace(' ','-')+'-blocks-win.png')))
 rec(tag+' new score family only',snap(p,'blocks')['mode']=='puzzles' and (case!='normal' or p.evaluate('Number(localStorage.getItem("kittyClassic_blocks_best_puzzles"))')>0))
 if case=='normal':
  p.reload();p.locator('#blocksBook').focus();p.keyboard.press('Space');rec(tag+' native Space opens the puzzle dialog',p.locator('#blockPuzzles').evaluate('(e)=>e.open'));rec(tag+' completed puzzles survive reload',len(p.evaluate('BlockLessons.snapshot().cleared'))==(10 if all_puzzles else 3));p.keyboard.press('Escape')
 if case!='normal':p.get_by_role('button',name='Menu',exact=True).click()
 p.locator('#overlay button:text-is("Normal")').click();p.locator('#overlay button:text-is("Start")').click();s=snap(p,'blocks');p.clock.run_for(1200);rec(tag+' original Normal still falls',snap(p,'blocks')['cur']['y']>s['cur']['y'] and snap(p,'blocks')['mode']=='normal')
 p.locator('#pause').click();s=snap(p,'blocks');p.clock.fast_forward(10000);rec(tag+' pause freezes original Blocks',snap(p,'blocks')==s);preserved(p,tag+' Blocks')

def start_voyage(p):p.goto(BASE+'/classic-invaders/');p.locator('#overlay button:text-is("Voyage")').click();p.locator('#overlay button:text-is("Start")').click()
def follow_voyage(p,until='choice',touch=False):
 r=p.locator('#game').bounding_box();cdp=p.context.new_cdp_session(p) if touch else None;q={'x':r['x']+r['width']/2,'y':r['y']+r['height']*.9,'id':0}
 if cdp:cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[q]})
 else:p.mouse.move(q['x'],q['y']);p.mouse.down()
 for i in range(1800):
  s=snap(p,'invaders')
  if s['phase']!='play' or s['state']!='play':break
  m=max(s['mice'],key=lambda m:m['y']);q['x']=r['x']+m['x']/360*r['width']
  if cdp:cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[q]})
  else:p.mouse.move(q['x'],q['y'])
  p.clock.run_for(100)
 if cdp:cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});cdp.detach()
 else:p.mouse.up()
 return snap(p,'invaders')

def invaders(p,tag,w,h,engine,case,full):
 start_voyage(p);s=follow_voyage(p,touch=engine=='chromium' and w==390);rec(tag+' held native input clears a genuine formation',s['phase']=='choice' and s['score']==655 and len(s['mice'])==0 and s['wave']==1)
 rec(tag+' every helper button fits',all(boxfit(p,'[data-voyage-power='+json.dumps(k)+']',w,h,True) for k in ['wide','quick','shield']))
 frozen=snap(p,'invaders');p.clock.fast_forward(10000);rec(tag+' formation choice freezes threats',snap(p,'invaders')==frozen)
 p.locator('#pause').click();p.clock.run_for(1000);rec(tag+' pause also covers a pending helper',p.locator('#overlay').get_by_role('button',name='Resume',exact=True).is_visible() and not p.locator('#voyageChoice').is_visible());p.locator('#overlay').get_by_role('button',name='Resume',exact=True).click();p.locator('[data-voyage-power="wide"]').focus();p.keyboard.press('Space');rec(tag+' native Space selects wide yarn',snap(p,'invaders')['wide'] and snap(p,'invaders')['wave']==2 and snap(p,'invaders')['phase']=='play')
 p.screenshot(path=str(OUT/(tag.replace(' ','-')+'-invaders-wave.png')))
 if full:
  for wave in range(2,7):
   s=follow_voyage(p,touch=engine=='chromium' and w==390);rec(tag+' real voyage formation '+str(wave),s['phase']==('won' if wave==6 else 'choice') and len(s['mice'])==0)
   if wave<6:
    p.screenshot(path=str(OUT/(tag.replace(' ','-')+'-invaders-choice.png')))
    p.locator('[data-voyage-power='+json.dumps('quick' if wave==2 else 'shield')+']').click()
  rec(tag+' completed voyage saves its own score and clears',s['state']=='over' and len(s['progress']['cleared'])==6 and (case!='normal' or p.evaluate('Number(localStorage.getItem("kittyClassic_invaders_best_voyage"))')==s['score']))
  if case=='normal':rec(tag+' voyage awards the existing sticker',p.evaluate('!!KittyStickers.owned()["invaders-first"]'))
 else:
  # Use native arrows to meet real incoming dots without automatic drag firing.
  held=None
  for _ in range(2400):
   s=snap(p,'invaders')
   if s['state']=='over':break
   incoming=[d for d in s['dots'] if d['y']<s['me']['y']+12]
   target=max(incoming,key=lambda d:d['y'])['x'] if incoming else s['me']['x']
   delta=target-s['me']['x'];key=('ArrowRight' if delta>3 else 'ArrowLeft' if delta< -3 else None)
   if key!=held:
    if held:p.keyboard.up(held)
    if key:p.keyboard.down(key)
    held=key
   p.clock.run_for(80)
  if held:p.keyboard.up(held)
  rec(tag+' eventual loss has a playable retry',s['state']=='over' and p.get_by_role('button',name='Play Again',exact=True).is_visible())
 p.reload();p.locator('#overlay button:text-is("Voyage")').click();rec(tag+' separate voyage high score survives reload or remains protected',int(p.locator('#best').inner_text())>0 if case=='normal' else p.locator('#best').inner_text()=='0');preserved(p,tag+' Invaders')

def follow_yarn(p):
 p.clock.run_for(2000);r=p.locator('#game').bounding_box();p.mouse.move(r['x']+r['width']/2,r['y']+r['height']*.9);p.mouse.down();least=10000;caught=False
 for i in range(10000):
  s=snap(p,'yarn');least=min(least,len(s['bricks']));caught=caught or bool(s['powers']) or len(s['balls'])>1
  if s['state']!='play':break
  ball=min(s['balls'],key=lambda q:-q['y'] if q['vy']>0 else 1000+q['y']);x=ball['x'];drop=next(iter(s['drops']),None)
  if ball['stuck']:x=180+(i%3-1)*60
  else:
   offset=20 if (i//20)%2 else -20;x=ball['x']-offset if ball['vy']>0 and ball['y']>320 else ball['x']
   if drop and (ball['vy']<0 or ball['y']<250):x=drop['x']
   if len(s['bricks'])<16 and ball['vy']>0 and ball['y']>250:
    floor=s['paddle']['y']-s['paddle']['h']/2-ball['r'];land=ball['x']+ball['vx']*max(0,(floor-ball['y'])/ball['vy']);span=360-2*ball['r'];land=ball['r']+abs(((land-ball['r']+span)%(2*span))-span)
    goal=min(s['bricks'],key=lambda b:abs(b['x']+b['w']/2-land));angle=math.atan2(goal['x']+goal['w']/2-land,max(50,floor-goal['y']-goal['h']/2));x=land-angle/1.05*s['paddle']['w']/2
  x=max(s['paddle']['w']/2,min(360-s['paddle']['w']/2,x));p.mouse.move(r['x']+x/360*r['width'],r['y']+r['height']*.9)
  if ball['stuck'] and s['banner']<=0:p.keyboard.press('Space')
  p.clock.run_for(85)
 p.mouse.up();return snap(p,'yarn'),caught,least

def yarn(p,tag,w,h,case,full):
 p.goto(BASE+'/classic-yarn/');p.locator('#yarnBook').focus();p.keyboard.press('Space');rec(tag+' native Space opens the picture shelf',p.locator('#yarnPictures').evaluate('(e)=>e.open'));rec(tag+' sixteen real pictured stages, old unlocks honored',p.locator('[data-yarn-picture]').count()==16 and not p.locator('[data-yarn-picture="original-6"]').is_disabled() and p.locator('[data-yarn-picture="original-7"]').is_disabled() and not p.locator('[data-yarn-picture="duck"]').is_disabled())
 p.locator('[data-yarn-picture="duck"]').click();p.locator('#yarnPicturePlay').click();s=snap(p,'yarn');rec(tag+' selected picture is a separate gentle replay',s['book'] and s['picture']=='duck' and s['count']==10 and s['lives']==4)
 p.locator('#pause').click();f=snap(p,'yarn');p.clock.fast_forward(15000);rec(tag+' picture replay pauses exactly',snap(p,'yarn')==f)
 p.locator('#yarnBook').click();p.keyboard.press('Escape');rec(tag+' escaping the picture shelf leaves play safely paused',snap(p,'yarn')['state']=='paused')
 p.locator('#overlay').get_by_role('button',name='Resume',exact=True).click()
 if full:
  s,caught,least=follow_yarn(p);rec(tag+' real bouncing yarn clears the selected picture',s['state']=='over' and len(s['bricks'])==0 and 'duck' in p.evaluate('YarnShelf.snapshot().cleared'),{'score':s['score'],'bricks':least,'gifts':caught});rec(tag+' picture score uses its own family',p.evaluate('Number(localStorage.getItem("kittyClassic_yarn_best_book"))')==s['score'] if case=='normal' else True)
  if case=='normal':rec(tag+' clearing a real picture awards existing stickers',p.evaluate('!!KittyStickers.owned()["yarn-first"]'))
 else:
  p.clock.run_for(2000);p.keyboard.press('Space');p.clock.run_for(3000);rec(tag+' real launch contacts the pictured bricks',snap(p,'yarn')['score']>0)
 p.screenshot(path=str(OUT/(tag.replace(' ','-')+'-yarn-picture.png')))
 if case=='normal' and full:p.reload();p.locator('#yarnBook').click();rec(tag+' cleared picture survives reload',p.locator('[data-yarn-picture="duck"]').inner_text().endswith('Done'));p.keyboard.press('Escape')
 preserved(p,tag+' Yarn')

def layout(b,engine,w,h):
 c,p,errors=setup(b,w,h);tag=f'{engine} {w}x{h}'
 for g in ['yarn','blocks','invaders']:
  p.goto(BASE+'/classic-'+g+'/');rec(tag+' '+g+' original Start fits',boxfit(p,'#overlay button:text-is("Start")',w,h,True))
  if g=='yarn':
   p.locator('#yarnBook').click();p.screenshot(path=str(OUT/f'{engine}-{w}x{h}-yarn-book.png'));rec(tag+' picture shelf footer fits',boxfit(p,'#yarnPicturePlay',w,h,True) and boxfit(p,'#yarnPictureClose',w,h,True));p.locator('[data-yarn-picture="cupcake"]').click();p.locator('#yarnPicturePlay').click()
  elif g=='blocks':
   p.locator('#blocksBook').click();p.screenshot(path=str(OUT/f'{engine}-{w}x{h}-blocks-book.png'));rec(tag+' puzzle shelf footer fits',boxfit(p,'#blockPuzzlePlay',w,h,True) and boxfit(p,'#blockPuzzleClose',w,h,True));p.locator('#blockPuzzlePlay').click()
  else:p.locator('#overlay button:text-is("Voyage")').click();p.locator('#overlay button:text-is("Start")').click()
  p.clock.run_for(100);rec(tag+' '+g+' board and Pause fit',boxfit(p,'#game',w,h) and boxfit(p,'#pause',w,h,True));rec(tag+' '+g+' bounded HiDPI canvas',p.locator('#game').evaluate('(c)=>c.width*c.height<=2000000'))
  visible=p.locator('nav a,nav button,.pad button');rec(tag+' '+g+' every navigation and visible pad target fits',all(boxfit(p,sel,w,h,True) for sel in ['nav .back','nav [data-sfx-toggle]']+(['#yarnBook'] if g=='yarn' else ['#blocksBook'] if g=='blocks' else [])+[f'.pad button:nth-child({i+1})' for i in range(p.locator('.pad button').count()) if p.locator(f'.pad button:nth-child({i+1})').is_visible()]))
  p.screenshot(path=str(OUT/f'{engine}-{w}x{h}-{g}-play.png'));p.locator('#pause').click();s=snap(p,g);p.clock.fast_forward(2000);rec(tag+' '+g+' pause freezes and Resume fits',snap(p,g)==s and boxfit(p,'#overlay button:text-is("Resume")',w,h,True))
  if w==390:
   p.set_viewport_size({'width':h,'height':w});p.clock.run_for(100);turned=snap(p,g);rec(tag+' '+g+' actual rotation keeps the paused game',all(turned[k]==s[k] for k in s if k!='bitmap') and boxfit(p,'#game',h,w));p.set_viewport_size({'width':w,'height':h});p.clock.run_for(100)
  rec(tag+' '+g+' no document overflow',p.evaluate('document.documentElement.scrollWidth<=innerWidth+1&&document.documentElement.scrollHeight<=innerHeight+1'))
  if g=='invaders' and (w in [320,375] or (w,h)==(667,375)):
   p.locator('#overlay button:text-is("Resume")').click();st=follow_voyage(p)
   rec(tag+' natural helper break fits the short screen',st['phase']=='choice' and all(boxfit(p,'[data-voyage-power='+json.dumps(k)+']',w,h,True) for k in ['wide','quick','shield']))
   if w==320:
    for power in ['wide','quick']:
     p.locator('[data-voyage-power='+json.dumps(power)+']').click();st=follow_voyage(p)
    rec(tag+' equipped helper captions and all choices still fit',st['phase']=='choice' and st['wide'] and st['quick'] and all(boxfit(p,'[data-voyage-power='+json.dumps(k)+']',w,h,True) for k in ['wide','quick','shield']))
   p.screenshot(path=str(OUT/f'{engine}-{w}x{h}-invaders-choices.png'))

 rec(tag+' no console errors or missing assets',not errors,errors);c.close()

SCENARIOS=set(os.environ.get('KITTY_VARIETY_SCENARIOS','core-phone,core-desktop,future,quota,layout').split(','))
if not SCENARIOS or SCENARIOS-{'core-phone','core-desktop','future','quota','layout'}:raise SystemExit('Unknown or empty Classic variety scenario selection')
ENGINES=os.environ.get('KITTY_VARIETY_ENGINES','chromium,webkit').split(',')
if not ENGINES or set(ENGINES)-{'chromium','webkit'}:raise SystemExit('Unknown or empty browser selection')
with sync_playwright() as pw:
 for engine in ENGINES:
  b=launch_chromium(pw) if engine=='chromium' else pw.webkit.launch()
  for w,h in [(390,844),(1440,900)]:
   if ('core-phone' if w==390 else 'core-desktop') not in SCENARIOS:continue
   c,p,errors=setup(b,w,h,dpr=1);tag=f'{engine} {w}x{h} normal';blocks(p,tag,w,h,'normal');invaders(p,tag,w,h,engine,'normal',True);yarn(p,tag,w,h,'normal',True);rec(tag+' no errors or missing assets',not errors,errors);c.close()
  for case in ['future','quota']:
   if case not in SCENARIOS:continue
   c,p,errors=setup(b,390,844,case,dpr=1);tag=f'{engine} {case}';blocks(p,tag,390,844,case,False);invaders(p,tag,390,844,engine,case,False);yarn(p,tag,390,844,case,False)
   if case=='future':rec(tag+' newer books and scores stay exact',all(p.evaluate('(k)=>localStorage.getItem(k)',k)=='{"version":9,"future":"keep"}' for k in KEYS+SCORES))
   else:rec(tag+' blocked writes do not create completion books',all(p.evaluate('(k)=>localStorage.getItem(k)',k) is None for k in KEYS))
   rec(tag+' errors do not escape',not errors,errors);c.close()
  if 'layout' in SCENARIOS:
   sizes=os.environ.get('KITTY_VARIETY_SIZES','320x568,375x667,390x844,667x375,844x390,768x1024,1024x768,1440x900').split(',')
   if not sizes or set(sizes)-{'320x568','375x667','390x844','667x375','844x390','768x1024','1024x768','1440x900'}:raise SystemExit('Unknown or empty layout size selection')
   for size in sizes:
    w,h=map(int,size.split('x'));layout(b,engine,w,h)
  b.close()
(OUT/'results.json').write_text(json.dumps(R,indent=2)+'\n');print(f'{sum(r["ok"] for r in R)}/{len(R)} Classic variety browser checks passed');sys.exit(0 if all(r['ok'] for r in R) else 1)
