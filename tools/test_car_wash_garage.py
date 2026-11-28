"""Read-only garage visits, exact finished looks and explicit new washes."""
import json,sys,struct,subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright
from test_support import test_options,launch_chromium
BASE,OUT=test_options('car_wash_garage');RESULTS=[];KEY='kittyarcade-kitty-car-wash-v1'
GARAGE=[{'vehicle':'sports','paint':'purple','wheels':'violet','decal':'fish','spot':{'x':350,'y':335}},{'vehicle':'truck','paint':'teal','wheels':'sunny','decal':'star','spot':{'x':432,'y':337}},{'vehicle':'van','paint':'pink','wheels':'silver','decal':'flower','spot':{'x':386,'y':337}}]
ROOT=Path(__file__).resolve().parents[1]
RAW=subprocess.check_output(['node','-e','const M=require("./deploy/kitty-car-wash/model.js"),s=new M.Wash();s.coverage.paint({x:300,y:330},{x:410,y:330},35);s.garage='+json.dumps(GARAGE)+';console.log(JSON.stringify(s.save()));'],cwd=ROOT,text=True).strip()
KEEP={'unrelated-art':'keep-exact','kittyMemory_best_4':'4'}
def rec(name,ok,detail=''):
 RESULTS.append({'name':name,'ok':bool(ok),'detail':detail});print(('OK ' if ok else 'FAIL ')+name+(' '+str(detail) if detail else ''),flush=True)
def snap(p):return p.evaluate('KittyCarWash.snapshot()')
def fit(p,sel,w,h):
 r=p.locator(sel).bounding_box();return r and min(r['width'],r['height'])>=43.9 and r['x']>=-.5 and r['y']>=-.5 and r['x']+r['width']<=w+.5 and r['y']+r['height']<=h+.5
def open_garage(p):
 for sel in ['#garage','#garageSmall','#garageResult']:
  if p.locator(sel).is_visible():p.locator(sel).click();return
 raise AssertionError('No reachable garage control')
def pixel(p,x,y):return p.locator('#wash').evaluate('(c,q)=>{const r=c.getBoundingClientRect(),s=KittyCarWash.screen(q.x,q.y),g=c.getContext("2d");return [...g.getImageData(Math.floor((s.x-r.x)*c.width/r.width),Math.floor((s.y-r.y)*c.height/r.height),1,1).data];}',{'x':x,'y':y})
def run(browser,engine,w,h,quota=False):
 c=browser.new_context(viewport={'width':w,'height':h},has_touch=True,device_scale_factor=2,reduced_motion='no-preference' if w==390 else 'reduce');seed={**KEEP,KEY:RAW,'kittyArcadeMuted':'1','kittyarcade-stickers':'{"tower-first":{"at":123,"title":"First Floor"}}'};script='if(!sessionStorage.seed){'+''.join('localStorage.setItem('+json.dumps(k)+','+json.dumps(v)+');' for k,v in seed.items())+'sessionStorage.seed="1";}'
 if quota:script+='const put=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==="'+KEY+'")throw new DOMException("full","QuotaExceededError");return put.call(this,k,v)};'
 c.add_init_script(script);p=c.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.on('response',lambda r:errors.append(str(r.status)+' '+r.url) if r.status>=400 else None);p.goto(BASE+'/kitty-car-wash/',wait_until='networkidle');p.wait_for_function('KittyCarWash.snapshot().artReady&&KittyCarWash.snapshot().arrival===0');tag=f'{engine} {w}x{h}'+(' quota' if quota else '')
 before=snap(p);rec(tag+' original partial wash loads without rewriting',p.evaluate('(k)=>localStorage.getItem(k)',KEY)==RAW and before['progress']>0)
 rec(tag+' original choices plus pictured garage fit',all(fit(p,s,w,h) for s in ['[data-vehicle=sports]','[data-vehicle=truck]','[data-vehicle=van]','#garage']))
 rec(tag+' vehicle choices show their actual completed designs',p.locator('[data-vehicle] canvas').count()==3)
 open_garage(p);rec(tag+' all three saved cars have explicit viewing and washing choices',p.locator('[data-view-car]').count()==3 and p.locator('[data-wash-car]').count()==3 and p.locator('[data-view-car]').evaluate_all('es=>new Set(es.map(e=>e.getAttribute("aria-label"))).size===3'))
 rec(tag+' every garage choice is comfortably reachable',all(fit(p,'[data-view-car="'+d['vehicle']+'"]',w,h) and fit(p,'[data-wash-car="'+d['vehicle']+'"]',w,h) for d in GARAGE))
 p.screenshot(path=str(OUT/f'{engine}-{w}x{h}-shelf.png'));images=p.locator('#garageGrid canvas').evaluate_all('es=>es.map(c=>c.toDataURL())');rec(tag+' saved designs have distinct actual pictures',len(set(images))==3)
 for d in GARAGE:
  p.locator('[data-view-car="'+d['vehicle']+'"]').click();rec(tag+' viewed '+d['vehicle']+' keeps the exact stored design',p.evaluate('KittyCarWash.garageView().selected')==d);p.locator('#garageBack').click()
 p.locator('#closeGarage').click();p.wait_for_function('["garage","garageSmall","garageResult"].includes(document.activeElement.id)');rec(tag+' Back restores focus to a visible garage control',p.evaluate('document.activeElement.getClientRects().length>0'));open_garage(p);p.keyboard.press('Escape');p.wait_for_function('!document.querySelector("#garageDialog").open&&document.activeElement.id==="resume"');rec(tag+' Escape leaves a focused deliberate Resume',snap(p)['paused']);p.locator('#resume').click();after=snap(p);rec(tag+' visiting never changes the active mask, style or saved bytes',all(after[k]==before[k] for k in ['marks','foamMarks','paintMarks','paint','wheels','decal','stage','garage']) and p.evaluate('(k)=>localStorage.getItem(k)',KEY)==RAW)
 open_garage(p);p.locator('[data-view-car=truck]').click();p.screenshot(path=str(OUT/f'{engine}-{w}x{h}-finished.png'))
 if w==390:
  with p.expect_download() as event:p.locator('#garagePicture').click()
  file=OUT/f'{engine}-garage.png';event.value.save_as(str(file));data=file.read_bytes();rec(tag+' saved design exports as a real 1200x800 postcard',data[:8]==b'\x89PNG\r\n\x1a\n' and struct.unpack('>II',data[16:24])==(1200,800))
 p.locator('#garageDecorate').click();p.wait_for_function('!KittyCarWash.snapshot().paused');s=snap(p);rec(tag+' explicit Keep decorating opens that clean finished car',s['vehicle']=='truck' and s['stage']==4 and s['phase']=='wash' and s['progress']==1 and s['paint']=='teal' and s['spot']==GARAGE[1]['spot'] and s['garage']==GARAGE)
 p.wait_for_timeout(300)
 if quota:rec(tag+' full storage preserves the old wash while the selected car remains playable',p.evaluate('(k)=>localStorage.getItem(k)',KEY)==RAW and snap(p)['storageBlocked'])
 else:
  p.reload(wait_until='networkidle');p.wait_for_function('KittyCarWash.snapshot().artReady');rec(tag+' deliberate finished-car editing survives reload',snap(p)['vehicle']=='truck' and snap(p)['stage']==4 and snap(p)['garage']==GARAGE)
 open_garage(p);p.locator('[data-view-car=van]').click();p.locator('#garageWashAgain').click();p.wait_for_function('KittyCarWash.snapshot().arrival===0');s=snap(p);rec(tag+' Wash again adds fresh dirt and retains the exact saved look',s['stage']==0 and s['progress']==0 and s['vehicle']=='van' and s['paint']=='pink' and s['wheels']=='silver' and s['spot']==GARAGE[2]['spot'] and s['garage']==GARAGE)
 if not quota:
  q=p.evaluate('KittyCarWash.screen(400,330)');p.touchscreen.tap(q['x'],q['y']);rec(tag+' real water creates a bounded wet-floor response',p.evaluate('KittyCarWash.garageView().wet')>0 and p.evaluate('KittyCarWash.garageView().runoff')<=18)
 rec(tag+' unrelated progress, existing stickers and mute survive',all(p.evaluate('(k)=>localStorage.getItem(k)',k)==v for k,v in KEEP.items()) and p.evaluate('KittyStickers.owned()["tower-first"].at')==123 and p.evaluate('KittySFX.isMuted()'))
 rec(tag+' no page overflow, script errors or missing assets',not errors and p.evaluate('document.documentElement.scrollHeight<=innerHeight+1&&document.documentElement.scrollWidth<=innerWidth+1'),errors);c.close()
def first_visit(b,engine,w,h):
 c=b.new_context(viewport={'width':w,'height':h},has_touch=True,reduced_motion='reduce');c.add_init_script('localStorage.setItem("kittyArcadeMuted","1")');p=c.new_page();p.goto(BASE+'/kitty-car-wash/',wait_until='networkidle');p.wait_for_function('KittyCarWash.snapshot().artReady&&KittyCarWash.snapshot().arrival===0');tag=f'{engine} first visit {w}x{h}';rec(tag+' every original vehicle illustration is fully visible',p.locator('[data-vehicle]').evaluate_all('es=>es.every(e=>{const s=e.querySelector("span").getBoundingClientRect(),v=e.querySelector("svg").getBoundingClientRect(),r=e.getBoundingClientRect();return v.width<=s.width+.5&&v.height<=s.height+.5&&s.left>=r.left&&s.right<=r.right&&s.bottom<=r.bottom;})'));rec(tag+' all four car choices retain 44px targets',all(fit(p,s,w,h) for s in ['[data-vehicle=sports]','[data-vehicle=truck]','[data-vehicle=van]','#garage']));rec(tag+' first wash fits without page scrolling',p.evaluate('document.documentElement.scrollHeight<=innerHeight+1&&document.documentElement.scrollWidth<=innerWidth+1'));p.screenshot(path=str(OUT/f'{engine}-{w}x{h}-first-visit.png'));c.close()
def partial_paint(b,engine):
 code='const M=require("./deploy/kitty-car-wash/model.js"),s=new M.Wash();s.stage=4;s.paint="teal";s.paintBase="orange";s.finishTool="paint";s.coverage.paint({x:300,y:330},{x:400,y:330},38);s.foamCoverage.paint({x:400,y:300},{x:450,y:330},38);s.paintCoverage.paint({x:300,y:330},{x:400,y:330},38);s.garage='+json.dumps(GARAGE)+';console.log(JSON.stringify(s.save()));'
 saved=subprocess.check_output(['node','-e',code],cwd=ROOT,text=True).strip();c=b.new_context(viewport={'width':390,'height':844},has_touch=True,reduced_motion='reduce');c.add_init_script('localStorage.setItem('+json.dumps(KEY)+','+json.dumps(saved)+');localStorage.setItem("kittyArcadeMuted","1");');p=c.new_page();p.goto(BASE+'/kitty-car-wash/',wait_until='networkidle');p.wait_for_function('KittyCarWash.snapshot().artReady');before=snap(p);pixels=p.evaluate('[KittyCarWash.coatingPixel("paint",350,330),KittyCarWash.coatingPixel("paint",645,330)]');rec(engine+' actual half-painted car has a colored contact and untouched distant body',0<before['progress']<1 and pixels[0][3]>100 and pixels[1][3]==0);open_garage(p);p.locator('[data-view-car=van]').click();p.locator('#closeGarage').click();after=snap(p);rec(engine+' viewing another finished vehicle preserves every partial coating and style',all(before[k]==after[k] for k in ['marks','foamMarks','paintMarks','paint','paintBase','finishTool','wheels','decal','vehicle','stage','garage']));rec(engine+' half-painted pixels and exact saved bytes survive the garage visit',p.evaluate('[KittyCarWash.coatingPixel("paint",350,330),KittyCarWash.coatingPixel("paint",645,330)]')==pixels and p.evaluate('(k)=>localStorage.getItem(k)',KEY)==saved);c.close()
with sync_playwright() as pw:
 for engine in ['chromium','webkit']:
  b=launch_chromium(pw) if engine=='chromium' else pw.webkit.launch()
  for w,h in [(375,667),(390,844),(667,375),(844,390),(768,1024),(1024,768),(1440,900)]:run(b,engine,w,h)
  run(b,engine,390,844,True);partial_paint(b,engine)
  for w,h in [(375,667),(667,375)]:first_visit(b,engine,w,h)
  b.close()
(OUT/'results.json').write_text(json.dumps(RESULTS,indent=2)+'\n');print(f'{sum(r["ok"] for r in RESULTS)}/{len(RESULTS)} Garage browser checks passed');sys.exit(0 if all(r['ok'] for r in RESULTS) else 1)
