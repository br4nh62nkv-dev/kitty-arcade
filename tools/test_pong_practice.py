"""Real pointer volleys, original modes, separate records and viewport review."""
import json,time,sys
from playwright.sync_api import sync_playwright
from test_support import test_options,launch_chromium
BASE,OUT=test_options('pong_practice');R=[]
KEEP={'kittyClassic_pong_best_easy':'900','kittyClassic_pong_best_hard':'7000','kittyClassic_pong_best':'123','kittyClassic_pong_rally_easy':'37','kittyClassic_pong_rally_hard':'42','unrelated-art':'keep-exact','kittyArcadeMuted':'1','kittyarcade-stickers':'{"tower-first":{"at":123,"title":"First Floor"}}'}
def rec(name,ok,detail=''):R.append({'name':name,'ok':bool(ok),'detail':detail});print(('OK ' if ok else 'FAIL ')+name+(' '+str(detail) if detail else ''),flush=True)
def snap(p):return p.evaluate('PawPong.snapshot()')
def fit(p,sel,w,h):
 b=p.locator(sel).bounding_box();return b and min(b['width'],b['height'])>=43.9 and b['x']>=-.5 and b['y']>=-.5 and b['x']+b['width']<=w+.5 and b['y']+b['height']<=h+.5

def follow(p,goal=3,miss=False,touch=False):
 r=p.locator('#game').bounding_box();p.mouse.move(r['x']+r['width']/2,r['y']+r['height']*.93);p.mouse.down() if not touch else None;cdp=p.context.new_cdp_session(p) if touch else None
 if cdp:cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':r['x']+r['width']/2,'y':r['y']+r['height']*.93,'id':0}]})
 start=time.monotonic()
 while time.monotonic()-start<42:
  s=snap(p)
  if (miss and (s['retries']>0 or s['state']=='over')) or (not miss and s['score']>=goal):break
  x=(49 if s['ball']['x']>180 else 311) if miss else s['ball']['x'];q={'x':r['x']+x/360*r['width'],'y':r['y']+r['height']*.93,'id':0}
  if cdp:cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[q]})
  else:p.mouse.move(q['x'],q['y'])
  p.wait_for_timeout(65)
 p.mouse.up() if not cdp else cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});return snap(p)

def run(b,engine,w,h,case='normal'):
 c=b.new_context(viewport={'width':w,'height':h},has_touch=True,device_scale_factor=2,reduced_motion='no-preference' if w==390 else 'reduce');seed=dict(KEEP)
 if case=='malformed':seed.update({'kittyClassic_pong_best_practice':'{"version":9}','kittyClassic_pong_rally_practice':'Infinity'})
 script='if(!sessionStorage.seed){'+''.join('localStorage.setItem('+json.dumps(k)+','+json.dumps(v)+');' for k,v in seed.items())+'sessionStorage.seed="1";}'
 if case=='quota':script+='const put=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k.includes("pong")||k==="kittyarcade-stickers")throw new DOMException("full","QuotaExceededError");return put.call(this,k,v);};'
 c.add_init_script(script);p=c.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.on('console',lambda m:errors.append(m.text) if m.type=='warning' and 'Arcade loop' in m.text else None);p.on('response',lambda r:errors.append(str(r.status)+' '+r.url) if r.status>=400 else None);p.goto(BASE+'/classic-pong/',wait_until='networkidle');tag=f'{engine} {w}x{h} {case}'
 rec(tag+' Easy stays the default alongside Hard and Practice',p.locator('#overlay button.sel').inner_text()=='Easy' and p.locator('#overlay button').all_text_contents()==['Easy','Hard','Practice','Start'])
 rec(tag+' native menu targets fit',all(fit(p,'#overlay button:text-is("'+label+'")',w,h) for label in ['Easy','Hard','Practice','Start']))
 p.locator('#overlay button:text-is("Practice")').click();p.locator('#overlay button:text-is("Start")').click();s=follow(p,5 if w==390 and case=='normal' else 2,touch=engine=='chromium' and w==390 and case=='normal');rec(tag+' real pointer returns build a cooperative rally',s['mode']=='practice' and s['score']>=(5 if w==390 and case=='normal' else 2) and s['me']['w']==98 and s['rally']>=3 and s['points']==[0,0],s['score'])
 if case!='quota':rec(tag+' separate records save immediately',p.evaluate('Number(localStorage.getItem("kittyClassic_pong_best_practice"))')==s['score'] and p.evaluate('Number(localStorage.getItem("kittyClassic_pong_rally_practice"))')==s['bestRally'])
 rec(tag+' bounded bitmap and ball trail',s['bitmap']<=2000000 and s['trail']<=7 and (s['trail']==0 or s['wait']==0))
 p.locator('#pause').click();f=snap(p);p.wait_for_timeout(150);rec(tag+' pause freezes the simulation',snap(p)==f and fit(p,'#overlay button:text-is("Resume")',w,h));p.screenshot(path=str(OUT/f'{engine}-{w}x{h}-{case}-pause.png'));
 if w==390 and case=='normal':
  p.set_viewport_size({'width':h,'height':w});p.wait_for_timeout(70);turned=snap(p);rec(tag+' actual rotation preserves a paused rally',all(turned[k]==f[k] for k in f if k!='bitmap') and turned['bitmap']<=2000000 and fit(p,'#overlay button:text-is("Resume")',h,w));p.set_viewport_size({'width':w,'height':h});p.wait_for_timeout(70)
 p.locator('#overlay button:text-is("Resume")').click();s=follow(p,miss=True);rec(tag+' missed returns retry gently without a lost match',s['retries']>0 and s['state']=='play' and s['score']>=f['score'] and s['points']==[0,0]);p.screenshot(path=str(OUT/f'{engine}-{w}x{h}-{case}-court.png'))
 r=p.locator('#game').bounding_box();p.mouse.move(r['x']+r['width']/2,r['y']+r['height']*.8);p.mouse.down();p.locator('#game').dispatch_event('pointercancel',{'pointerId':1,'isPrimary':True});rec(tag+' canceled input releases the paddle',not snap(p)['drag']);p.mouse.up()
 p.locator('#pause').click();p.locator('#overlay button:text-is("Quit")').click();p.locator('#overlay button:text-is("Hard")').click();p.locator('#overlay button:text-is("Start")').click();s=snap(p);rec(tag+' original Hard remains a seven-point match',s['mode']=='hard' and s['me']['w']==70 and s['ball']['r']==8 and s['points']==[0,0]);
 if w==390 and case=='normal':
  end=follow(p,miss=True);rec(tag+' original Hard still completes a real seven-point match',end['state']=='over' and end['points'][1]==7);p.locator('#overlay button:text-is("Menu")').click()
 else:p.locator('#pause').click();p.locator('#overlay button:text-is("Quit")').click()
 p.reload(wait_until='networkidle');p.locator('#overlay button:text-is("Practice")').click();rec(tag+' practice record survives reload or storage failure stays playable',int(p.locator('#best').inner_text())>0 if case!='quota' else p.locator('#best').inner_text()=='0')
 rec(tag+' original records, unrelated art, mute and sticker timestamps survive',all(p.evaluate('(k)=>localStorage.getItem(k)',k)==v for k,v in KEEP.items() if k!='kittyarcade-stickers') and p.evaluate('KittyStickers.owned()["tower-first"].at')==123)
 if w==390 and case=='normal':rec(tag+' five actual returns award the existing Pong sticker',p.evaluate('!!KittyStickers.owned()["pong-first"]'))
 rec(tag+' no overflow, script errors or missing assets',not errors and p.evaluate('document.documentElement.scrollWidth<=innerWidth+1&&document.documentElement.scrollHeight<=innerHeight+1'),errors);c.close()
with sync_playwright() as pw:
 for engine in ['chromium','webkit']:
  b=launch_chromium(pw) if engine=='chromium' else pw.webkit.launch()
  for w,h in [(375,667),(390,844),(667,375),(844,390),(768,1024),(1024,768),(1440,900)]:run(b,engine,w,h)
  for case in ['quota','malformed']:run(b,engine,390,844,case)
  b.close()
(OUT/'results.json').write_text(json.dumps(R,indent=2)+'\n');print(f'{sum(r["ok"] for r in R)}/{len(R)} Pong Practice browser checks passed');sys.exit(0 if all(r['ok'] for r in R) else 1)
