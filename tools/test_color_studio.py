import json,sys,struct
from pathlib import Path
from playwright.sync_api import sync_playwright
from test_support import test_options,launch_chromium
BASE,OUT=test_options('color_studio');results=[];KEEP={'kitty-racing':'{"keep":true}','unrelated-art':'keep'};FIXTURE=json.loads((Path(__file__).parent/'fixtures/color-v1/artwork.json').read_text());SIZES={name:FIXTURE['deploy/color-kitty/assets/'+name+'-lines.png']['size'] for name in ['tabby','fluffy','curious']}
def rec(n,ok,d=''):results.append({'name':n,'ok':bool(ok),'detail':d});print(('OK ' if ok else 'FAIL ')+n+(' '+str(d) if d else ''),flush=True)
def state(p):return p.evaluate('__kittyColor.state()')
def point(p,x,y):return p.locator('#art').evaluate('(c,q)=>{const r=c.getBoundingClientRect(),s=__kittyColor.state(),k=Math.min(r.width/c.width,r.height/c.height);return {x:r.left+(r.width-c.width*k)/2+(q.x*s.zoom+s.dx)*k,y:r.top+(r.height-c.height*k)/2+(q.y*s.zoom+s.dy)*k}}',{'x':x,'y':y})
def tap(p,x,y):q=point(p,x,y);p.touchscreen.tap(q['x'],q['y'])
def sample(p,x,y):return p.evaluate('q=>__kittyColor.sample(q.x,q.y)',{'x':x,'y':y})
def choose(p,name):p.locator('#pages').click();p.locator('[data-page="'+name+'"]').click();p.wait_for_function('(n)=>__kittyColor.state().ready&&!__kittyColor.state().loading&&__kittyColor.state().template===n',arg=name)
def fit(p,sel,w,h):
 r=p.locator(sel).bounding_box();return r and r['width']>=43.9 and r['height']>=43.9 and r['x']>=-.5 and r['y']>=-.5 and r['x']+r['width']<=w+.5 and r['y']+r['height']<=h+.5
# Each original picture has real PNG paint, including a pre-existing mark outside
# the silhouette. Opening and switching must not crop or re-encode any old PNG.
SEED='if(!sessionStorage.seed){'+''.join('localStorage.setItem('+json.dumps(k)+','+json.dumps(v)+');' for k,v in {**KEEP,'kittyArcadeMuted':'1','kittyarcade-color-kitty-selected':'fluffy','kittyarcade-stickers':'{"tower-first":{"at":123,"title":"First Floor"}}'}.items())+'const sizes='+json.dumps(SIZES)+';for(const name of Object.keys(sizes)){const cv=document.createElement("canvas");cv.width=sizes[name][0];cv.height=sizes[name][1];const g=cv.getContext("2d");g.fillStyle="#e41d5e";g.fillRect(10,10,12,12);g.fillStyle="#0077b6";g.fillRect(300,500,40,40);localStorage.setItem("kittyarcade-color-kitty-"+name,cv.toDataURL("image/png"));}sessionStorage.seed="1";}'
def run(browser,engine,w,h,kind='regular'):
 context=browser.new_context(viewport={'width':w,'height':h},has_touch=True,device_scale_factor=2,reduced_motion='no-preference' if w==390 else 'reduce');script=SEED
 if kind=='protected':script+='localStorage.setItem("kittyarcade-color-kitty-selected","garden-kitty");localStorage.setItem("kittyarcade-color-kitty-garden-kitty","not-a-readable-PNG");'
 if kind=='quota':script+='const put=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k.startsWith("kittyarcade-color-kitty-"))throw new DOMException("full","QuotaExceededError");return put.call(this,k,v)};'
 context.add_init_script(script);p=context.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.on('response',lambda r:errors.append(str(r.status)+' '+r.url) if r.status>=400 else None);p.goto(BASE+'/color-kitty/',wait_until='networkidle');p.wait_for_function('__kittyColor.state().ready&&!__kittyColor.state().loading');tag=f'{engine} {w}x{h} {kind}';originals={name:p.evaluate('(n)=>localStorage.getItem("kittyarcade-color-kitty-"+n)',name) for name in SIZES}
 if kind!='regular':
  if kind!='protected':choose(p,'garden-kitty')
  p.locator('[data-tool=fill]').click();tap(p,350,640);rec(tag+' coloring remains playable',sample(p,350,640)[3]==255)
  if kind=='protected':rec(tag+' unreadable saved artwork is never overwritten',state(p)['protected'] and p.evaluate('localStorage.getItem("kittyarcade-color-kitty-garden-kitty")')=='not-a-readable-PNG')
  else:rec(tag+' quota failure retains previous artwork and temporary play',p.evaluate('localStorage.getItem("kittyarcade-color-kitty-garden-kitty")') is None and 'full' in p.locator('#hint').inner_text().lower())
  rec(tag+' all original PNG records remain byte-exact',all(p.evaluate('(n)=>localStorage.getItem("kittyarcade-color-kitty-"+n)',name)==raw for name,raw in originals.items()));rec(tag+' no errors or missing assets',not errors,errors);context.close();return
 rec(tag+' selected original loads with no cropping or migration',state(p)['template']=='fluffy' and sample(p,14,14)==[228,29,94,255])
 for sel in ['header a','[data-sfx-toggle]','#pages','[data-tool=fill]','[data-tool=pencil]','[data-tool=marker]','[data-tool=eraser]','#undo','#redo','#stampTool','#zoomIn','#zoomOut','#done','#reset']:rec(tag+' target fits '+sel,fit(p,sel,w,h))
 p.locator('#pages').click();rec(tag+' gallery retains all originals and adds three big-shape pages',p.locator('[data-page]').count()==6 and p.locator('.page-choice small',has_text='Big shapes').count()==3);p.screenshot(path=str(OUT/f'{engine}-{w}x{h}-pages.png'));p.locator('#closePages').click()
 for name in ['garden-kitty','balloon-kitty','cupcake-kitty']:
  choose(p,name);p.locator('[data-tool=fill]').click();p.locator('[data-color="#0077b6"]').click();tap(p,350,640);rec(tag+' '+name+' real fill colors the closed body region',sample(p,350,640)==[0,119,182,255])
  rec(tag+' '+name+' fill does not flood the belly or background',sample(p,350,750)[3]==0 and sample(p,20,20)[3]==0)
  p.locator('[data-color="#e41d5e"]').click();p.locator('#stampTool').click()
  while state(p)['stampShape']!='star':p.locator('#stampTool').click()
  for shape,x,y in [('star',320,730),('heart',390,790),('flower',390,690)]:
   while state(p)['stampShape']!=shape:p.locator('#stampTool').click()
   tap(p,x,y);rec(tag+' '+name+' actual '+shape+' stamp lands at the tapped point',sample(p,x,y)==[228,29,94,255])
  p.locator('#undo').click();p.wait_for_function('!__kittyColor.state().restoring');rec(tag+' '+name+' Undo removes the latest stamp',sample(p,390,690)[3]==0);p.locator('#redo').click();p.wait_for_function('!__kittyColor.state().restoring');rec(tag+' '+name+' Redo restores its exact color and position',sample(p,390,690)==[228,29,94,255])
  p.locator('[data-tool=eraser]').click();tap(p,390,690);rec(tag+' '+name+' original eraser removes new paint',sample(p,390,690)[3]==0);p.locator('#undo').click();p.wait_for_function('!__kittyColor.state().restoring');rec(tag+' '+name+' erased paint is undoable',sample(p,390,690)==[228,29,94,255])
  before=p.evaluate('__kittyColor.paint()');p.locator('#stampTool').click();q=point(p,350,750);p.mouse.move(q['x'],q['y']);p.mouse.down();p.locator('#art').dispatch_event('pointercancel',{'pointerId':1,'pointerType':'mouse','isPrimary':True});p.mouse.up();rec(tag+' '+name+' cancellation cannot leave a surprise stamp',p.evaluate('__kittyColor.paint()')==before)
  p.locator('#zoomIn').click();rec(tag+' '+name+' original zoom keeps artwork unchanged',state(p)['zoom']>1 and p.evaluate('__kittyColor.paint()')==before);p.locator('#zoomOut').click();p.screenshot(path=str(OUT/f'{engine}-{w}x{h}-{name}.png'))
 rec(tag+' all three original PNG records remain byte-exact through new-page play',all(p.evaluate('(n)=>localStorage.getItem("kittyarcade-color-kitty-"+n)',name)==raw for name,raw in originals.items()))
 if w==390:
  p.locator('#art').focus();p.keyboard.press('ArrowDown');p.keyboard.press('Enter');rec(tag+' real keyboard moves a visible cursor and stamps',state(p)['undo']>0 and p.evaluate('document.activeElement.id')=='art')
  original=p.evaluate('__kittyColor.paint()');p.set_viewport_size({'width':844,'height':390});p.wait_for_timeout(100);rec(tag+' rotating preserves every paint pixel',p.evaluate('__kittyColor.paint()')==original);p.set_viewport_size({'width':w,'height':h});p.wait_for_timeout(100)
 p.locator('#done').click();p.locator('[data-scene=beach]').click();p.locator('[data-dance=hop]').click();rec(tag+' original dance choices and sticker remain',state(p)['mode']=='show' and state(p)['scene']=='beach' and state(p)['dance']=='hop' and p.evaluate('KittyStickers.has("color-finish")'))
 if w==390:
  p.evaluate('Object.defineProperty(document,"hidden",{configurable:true,get:()=>true});document.dispatchEvent(new Event("visibilitychange"))');before=state(p)['visualTime'];p.wait_for_timeout(180);rec(tag+' hidden page freezes decorative animation',state(p)['visualTime']==before);p.evaluate('delete document.hidden;document.dispatchEvent(new Event("visibilitychange"))');p.wait_for_timeout(150);rec(tag+' visible page resumes animation',state(p)['visualTime']>before)
  with p.expect_download() as download:p.locator('#save').click()
  file=OUT/f'{engine}-color-picture.png';download.value.save_as(str(file));data=file.read_bytes();rec(tag+' actual PNG export includes the new page',data[:8]==b'\x89PNG\r\n\x1a\n' and struct.unpack('>II',data[16:24])==(700,1000))
 p.locator('#backEdit').click();saved=p.evaluate('localStorage.getItem("kittyarcade-color-kitty-cupcake-kitty")');p.reload(wait_until='networkidle');p.wait_for_function('__kittyColor.state().ready&&!__kittyColor.state().loading');rec(tag+' new selected page and exact saved PNG survive reload',state(p)['template']=='cupcake-kitty' and p.evaluate('localStorage.getItem("kittyarcade-color-kitty-cupcake-kitty")')==saved and sample(p,390,690)==[228,29,94,255]);rec(tag+' unrelated progress, old art and rewards remain',all(p.evaluate('(k)=>localStorage.getItem(k)',k)==v for k,v in KEEP.items()) and all(p.evaluate('(n)=>localStorage.getItem("kittyarcade-color-kitty-"+n)',name)==raw for name,raw in originals.items()) and p.evaluate('KittyStickers.owned()["tower-first"].at')==123);rec(tag+' canvas and page remain bounded',state(p)['bitmap']<=1000000 and p.evaluate('document.documentElement.scrollHeight<=innerHeight+1&&document.documentElement.scrollWidth<=innerWidth+1'));rec(tag+' no errors or missing assets',not errors,errors);context.close()
def rapid_page_choice(browser,engine):
 context=browser.new_context(viewport={'width':390,'height':844},has_touch=True,reduced_motion='reduce');context.add_init_script(SEED);p=context.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.goto(BASE+'/color-kitty/',wait_until='networkidle');p.wait_for_function('__kittyColor.state().ready');originals={name:p.evaluate('(n)=>localStorage.getItem("kittyarcade-color-kitty-"+n)',name) for name in SIZES};held=[];context.route('**/assets/garden-kitty-*.svg',lambda route:held.append(route));p.locator('#pages').click();p.locator('[data-page=garden-kitty]').click();p.wait_for_timeout(80);tap(p,350,640)
 rec(engine+' pending picture blocks paint until restoration is ready',state(p)['loading'] and len(held)>0 and state(p)['points']==0 and p.evaluate('localStorage.getItem("kittyarcade-color-kitty-garden-kitty")') is None)
 p.locator('[data-cat=curious]').click();p.wait_for_function('__kittyColor.state().ready&&!__kittyColor.state().loading&&__kittyColor.state().template==="curious"');rec(engine+' a later picture choice opens while the first is delayed',state(p)['width']==SIZES['curious'][0] and sample(p,14,14)==[228,29,94,255])
 for route in held:route.continue_()
 p.wait_for_function('__kittyColor.state().loaded.includes("garden-kitty")');rec(engine+' a late asset response cannot replace the later selected page',state(p)['template']=='curious' and state(p)['width']==SIZES['curious'][0]);rec(engine+' rapid page changes retain every original PNG byte',all(p.evaluate('(n)=>localStorage.getItem("kittyarcade-color-kitty-"+n)',name)==raw for name,raw in originals.items()));rec(engine+' delayed picture choices have no errors',not errors,errors);context.close()
with sync_playwright() as pw:
 for engine in ['chromium','webkit']:
  browser=launch_chromium(pw) if engine=='chromium' else pw.webkit.launch()
  for w,h in [(375,667),(390,844),(667,375),(844,390),(768,1024),(1440,900)]:run(browser,engine,w,h)
  for kind in ['protected','quota']:run(browser,engine,390,844,kind)
  rapid_page_choice(browser,engine)
  browser.close()
(OUT/'results.json').write_text(json.dumps(results,indent=2)+'\n');print(f'{sum(r["ok"] for r in results)}/{len(results)} Color studio checks passed');sys.exit(0 if all(r['ok'] for r in results) else 1)
