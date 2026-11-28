#!/usr/bin/env python3
"""Real held tools, independent coatings, movable decals, postcards, and legacy saves."""
import json,math,struct,sys
from playwright.sync_api import sync_playwright
from test_support import test_options,launch_chromium
BASE,SHOT=test_options('car_wash_studio');KEY='kittyarcade-kitty-car-wash-v1';results=[]
def rec(name,ok,detail=''):
 results.append(bool(ok));print(('OK ' if ok else 'FAIL ')+name+(' '+str(detail) if detail else ''),flush=True)
def snap(p):return p.evaluate('KittyCarWash.snapshot()')
def point(p,x,y):return p.evaluate('a=>KittyCarWash.screen(...a)',[x,y])
def tap(p,x,y):a=point(p,x,y);p.touchscreen.tap(a['x'],a['y'])
def line(p,a,b):
 a,b=point(p,*a),point(p,*b);p.mouse.move(**a);p.mouse.down();p.mouse.move(b['x'],b['y'],steps=10);p.mouse.up()
def ready(p):p.wait_for_function('KittyCarWash.snapshot().artReady&&KittyCarWash.snapshot().arrival===0&&KittyCarWash.snapshot().transition===0')
def next(p):ready(p);p.locator('#next').click();p.wait_for_function('KittyCarWash.snapshot().transition===0')
def stage(p,n):
 while snap(p)['stage']<n:next(p)
def coat(p,kind,x,y):return p.evaluate('a=>KittyCarWash.coatingPixel(...a)',[kind,x,y])
def hold(p,x,y,touch=False):
 a=point(p,x,y)
 # Capture the first contact inside its native event, before any RAF can spread the tool.
 # Reading it after the automation round trip races the held-tool animation on busy hosts.
 p.evaluate('()=>document.querySelector("#wash").addEventListener("pointerdown",()=>{window.__carwashFirstContact=KittyCarWash.snapshot().progress},{once:true})')
 if touch:
  session=p.context.new_cdp_session(p);session.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[dict(a,id=0)]});return lambda:session.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
 p.mouse.move(**a);p.mouse.down();return p.mouse.up
def legacy(p,stage=1):
 return p.evaluate('stage=>{const s=new CarWash.Wash();s.next();for(let i=0;i<10;i++)s.advance(.05);s.selectSoap("scrub");for(let i=0;i<10;i++)s.advance(.05);s.stroke({x:280,y:330},{x:410,y:330},38);const d=s.save();for(const k of ["soapTool","foamMarks","finishTool","paintBase","paintMarks"])delete d[k];d.stage=stage;d.paint="purple";d.wheels="violet";d.decal="fish";d.completed=stage===4;d.view=stage===4?"result":"wash";d.garage=[{vehicle:"sports",paint:"purple",wheels:"violet",decal:"fish"},{vehicle:"truck",paint:"teal",wheels:"sunny",decal:"star"},{vehicle:"van",paint:"lime",wheels:"silver",decal:"paw"}];return d;}',stage)
with sync_playwright() as pw:
 for engine in ('chromium','webkit'):
  b=launch_chromium(pw) if engine=='chromium' else pw.webkit.launch()
  for label,w,h in [('small',375,667),('phone',390,844),('large-phone',430,932),('landscape',844,390),('small-landscape',667,375),('tablet',768,1024),('tablet-landscape',1024,768),('desktop',1440,1000)]:
   c=b.new_context(viewport={'width':w,'height':h},has_touch=True,reduced_motion='reduce',device_scale_factor=2);c.add_init_script('if(!sessionStorage.seed){localStorage.setItem("kittyArcadeMuted","1");localStorage.setItem("kittyarcade-favorites",\'["tower","future-game"]\');sessionStorage.seed="1";}');p=c.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.on('response',lambda r:errors.append(str(r.status)+' '+r.url) if r.status>=400 else None);p.goto(BASE+'/kitty-car-wash/',wait_until='networkidle');ready(p);name=engine+' '+label
   rec(name+' photo assets load locally with no new runtime library',p.evaluate('[...document.images].every(i=>!i.src||new URL(i.src).origin===location.origin)&&[...document.scripts].every(s=>!s.src||new URL(s.src).origin===location.origin)'))
   release=hold(p,350,330,touch=engine=='chromium' and label=='phone');initial=p.evaluate('__carwashFirstContact');p.wait_for_function('v=>KittyCarWash.snapshot().progress>v',arg=initial);release();wet=snap(p)['marks'];p.wait_for_timeout(100);rec(name+' held hose spreads gradually and lifting stops it',snap(p)['marks']==wet and not snap(p)['gesture'] and 0<snap(p)['progress']<.8)
   next(p);rec(name+' new bubble stage starts with the foam cannon',snap(p)['stage']==1 and snap(p)['soapTool']=='foam' and snap(p)['progress']==0)
   release=hold(p,350,330);initial=p.evaluate('__carwashFirstContact');p.wait_for_function('v=>KittyCarWash.snapshot().progress>v',arg=initial);release();foam=snap(p)['foamMarks'];rec(name+' real foam covers contact while distant body remains uncovered',coat(p,'foam',350,330)[3]>100 and coat(p,'foam',645,330)[3]==0)
   rec(name+' foaming leaves the underlying mud intact',set(snap(p)['marks'])=={'0'} and p.evaluate('KittyCarWash.layerPixel(350,330)[3]')>100)
   p.reload(wait_until='networkidle');ready(p);rec(name+' exact partial foam and tool selection survive reload',snap(p)['foamMarks']==foam and snap(p)['soapTool']=='foam' and coat(p,'foam',350,330)[3]>100)
   p.locator('[data-soap-tool=scrub]').click();ready(p);line(p,(300,330),(430,330));mud=snap(p)['marks'];rec(name+' sponge removes touched mud and thins its foam',p.evaluate('KittyCarWash.layerPixel(350,330)[3]')==0 and coat(p,'foam',350,330)[3]<100 and snap(p)['foamMarks']==foam)
   p.reload(wait_until='networkidle');ready(p);rec(name+' foam and clean areas both survive a scrub reload',snap(p)['marks']==mud and snap(p)['foamMarks']==foam and snap(p)['soapTool']=='scrub' and p.evaluate('KittyCarWash.layerPixel(350,330)[3]')==0)
   stage(p,4);p.locator('[data-paint=teal]').click();rec(name+' picking paint keeps the original coat until spraying',snap(p)['paint']=='teal' and snap(p)['paintBase']=='orange' and snap(p)['progress']==0 and coat(p,'paint',350,330)[3]==0)
   release=hold(p,350,330);initial=p.evaluate('__carwashFirstContact');p.wait_for_function('v=>KittyCarWash.snapshot().progress>v',arg=initial);release();partial=snap(p)['paintMarks'];rec(name+' held paint gun coats contact without coloring distant body',0<snap(p)['progress']<.8 and coat(p,'paint',350,330)[3]>100 and coat(p,'paint',645,330)[3]==0)
   p.reload(wait_until='networkidle');ready(p);rec(name+' half-painted cars reopen with exact base and coat',snap(p)['paintBase']=='orange' and snap(p)['paint']=='teal' and snap(p)['paintMarks']==partial and coat(p,'paint',350,330)[3]>100)
   p.locator('#pause').click();frozen=snap(p);p.wait_for_timeout(120);rec(name+' Pause freezes every coating and tool timer',snap(p)==frozen and not frozen['gesture']);p.set_viewport_size({'width':h,'height':w});p.wait_for_timeout(60);rec(name+' rotation preserves paused coat exactly',snap(p)['paintMarks']==partial and snap(p)['paused']);p.set_viewport_size({'width':w,'height':h});p.locator('#resume').click()
   p.locator('[data-finish-tool=decal]').click();p.locator('[data-decal=star]').click();line(p,(400,330),(450,345));moved=snap(p)['spot'];actual=point(p,moved['x'],moved['y']);target=point(p,450,345);rec(name+' real decal dragging moves the chosen decal without repainting',math.hypot(actual['x']-target['x'],actual['y']-target['y'])<=1.5 and snap(p)['paintMarks']==partial)
   tap(p,420,235);rec(name+' window taps cannot move decals off the body',snap(p)['spot']==moved)
   p.locator('#cycleWheels').click();p.locator('[data-finish-tool=paint]').click();p.locator('#finishAction').click();rec(name+' paint-strip alternative advances a real partial coat',snap(p)['paintMarks']!=partial and snap(p)['paintBase']=='orange')
   rec(name+' every visible action is at least 44px and stays in view',p.eval_on_selector_all('button,a.ka-home','es=>es.filter(e=>e.getClientRects().length).every(e=>{const r=e.getBoundingClientRect();return r.width>=43.5&&r.height>=43.5&&r.top>=0&&r.bottom<=innerHeight+1&&r.left>=0&&r.right<=innerWidth+1})'))
   next(p);p.wait_for_function('KittyCarWash.snapshot().phase==="result"');creation=snap(p)['garage'];rec(name+' Show off finishes the coat and saves the moved decal',snap(p)['paintBase']=='teal' and snap(p)['progress']==1 and creation==[{'vehicle':'sports','paint':'teal','wheels':'sunny','decal':'star','spot':moved}])
   p.locator('#beep').click();rec(name+' kitty reaction starts without changing the creation',snap(p)['waveTime']>0 and snap(p)['garage']==creation);p.wait_for_function('KittyCarWash.snapshot().waveTime===0');rec(name+' kitty reaction can be repeated',p.locator('#beep').is_enabled() and snap(p)['garage']==creation)
   # WebKit quantizes mouse coordinates to CSS pixels; decal accuracy is checked above in CSS pixels.
   p.locator('#photo').click();rec(name+' photo preview pauses and contains a full-size real PNG',snap(p)['paused'] and p.locator('#photoDialog').is_visible() and p.locator('#photoPreview img').evaluate('i=>i.complete&&i.naturalWidth===1200&&i.naturalHeight===800&&i.src.startsWith("data:image/png;")'))
   with p.expect_download() as downloaded:p.locator('#downloadPhoto').click()
   target=SHOT/(engine+'-'+label+'-postcard.png');downloaded.value.save_as(str(target));data=target.read_bytes();rec(name+' Save picture downloads a valid 1200 by 800 PNG',data[:8]==b'\x89PNG\r\n\x1a\n' and struct.unpack('>II',data[16:24])==(1200,800))
   p.locator('#closePhoto').click();rec(name+' closing the postcard resumes without changing saved art',not snap(p)['paused'] and snap(p)['garage']==creation)
   p.locator('#photo').click();p.keyboard.press('Escape');rec(name+' Escape closes the photo with explicit Resume',snap(p)['paused'] and not p.locator('#photoDialog').is_visible());p.locator('#resume').click()
   p.evaluate('KittyUI.toast("New sticker! Sparkle Stylist")');p.wait_for_timeout(80);rec(name+' sticker notice leaves every control accessible',p.evaluate('(()=>{const t=document.querySelector(".ka-toast").getBoundingClientRect();return [...document.querySelectorAll("button,a.ka-home")].filter(e=>e.getClientRects().length).every(e=>{const r=e.getBoundingClientRect();return t.right<=r.left||t.left>=r.right||t.bottom<=r.top||t.top>=r.bottom;});})()'))
   rec(name+' complete game and result fit without page scrolling',p.evaluate('document.documentElement.scrollWidth<=innerWidth+1&&document.documentElement.scrollHeight<=innerHeight+1'))
   if label in ('phone','desktop'):
    old=legacy(p);p.evaluate('d=>localStorage.setItem('+json.dumps(KEY)+',JSON.stringify(d))',old);p.reload(wait_until='networkidle');ready(p);rec(name+' original scrub saves preserve exact marks and all garage styles',snap(p)['marks']==old['marks'] and snap(p)['soapTool']=='scrub' and snap(p)['garage']==old['garage'])
    tap(p,570,330);p.reload(wait_until='networkidle');ready(p);rec(name+' editing an original wash preserves its original clean area',p.evaluate('KittyCarWash.layerPixel(350,330)[3]')==0 and snap(p)['garage']==old['garage'])
    old=legacy(p,4);p.evaluate('d=>localStorage.setItem('+json.dumps(KEY)+',JSON.stringify(d))',old);p.reload(wait_until='networkidle');ready(p);rec(name+' original finished cars keep colors wheels decals and garage exactly',snap(p)['phase']=='result' and snap(p)['paint']=='purple' and snap(p)['wheels']=='violet' and snap(p)['decal']=='fish' and snap(p)['garage']==old['garage'])
    p.locator('#more').click();rec(name+' old finished cars reopen in their familiar decoration mode',snap(p)['finishTool']=='decal' and snap(p)['paintBase']=='purple');p.locator('[data-finish-tool=paint]').click();p.locator('[data-paint=lime]').click();q=point(p,350,330);p.mouse.move(**q);p.mouse.down();p.locator('#wash').dispatch_event('pointercancel',{'pointerId':1,'isPrimary':True});p.mouse.up();before=snap(p)['paintMarks'];p.wait_for_timeout(100);rec(name+' cancelled paint gestures cannot keep spraying',not snap(p)['gesture'] and snap(p)['paintMarks']==before)
    p.locator('#wash').focus();p.keyboard.press('ArrowRight');p.keyboard.press('Space');rec(name+' keyboard paint applies at its moved visible cursor',snap(p)['paintMarks']!=before)
    for vehicle in ('truck','van'):
     p.locator('#restart').click();p.locator('[data-vehicle='+vehicle+']').click();ready(p);rec(name+' revisited '+vehicle+' keeps its completed style with fresh dirt',snap(p)['stage']==0 and snap(p)['progress']==0 and snap(p)['paint']==('teal' if vehicle=='truck' else 'lime'));stage(p,4);p.screenshot(path=str(SHOT/(engine+'-'+label+'-'+vehicle+'.png')))
   rec(name+' unrelated favorites remain byte-identical',p.evaluate('localStorage.getItem("kittyarcade-favorites")')=='["tower","future-game"]');rec(name+' no script or asset errors',not errors,errors);c.close()
  c=b.new_context(viewport={'width':390,'height':844},has_touch=True,reduced_motion='reduce');p=c.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.route('**/kitty-car-wash/assets/*.webp',lambda route:route.abort());p.goto(BASE+'/kitty-car-wash/',wait_until='networkidle');p.wait_for_function('KittyCarWash.snapshot().arrival===0');tap(p,350,330);rec(engine+' unavailable new artwork retains playable original-renderer washing',not snap(p)['artReady'] and snap(p)['progress']>0 and not errors);c.close()
  b.close()
print(f'{sum(results)}/{len(results)} car wash studio browser checks passed',flush=True);sys.exit(0 if all(results) else 1)
