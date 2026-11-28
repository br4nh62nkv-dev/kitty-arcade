"""Real piping and pictured mixed-treat packing; preserve old bakes and box data."""
import json,sys,struct,subprocess,math
from pathlib import Path
from playwright.sync_api import sync_playwright
from test_support import test_options,launch_chromium
BASE,OUT=test_options('bakery_piping');R=[];KEY='kittyarcade-kitty-bakery-v1';BOX='kittyarcade-kitty-bakery-giftbox-v1';ROOT=Path(__file__).resolve().parents[1]
RAW=subprocess.check_output(['node','-e','const M=require("./deploy/kitty-bakery/model.js"),g=new M.Game();for(const recipe of ["cupcake","cookie","cake"]){g.fresh(recipe);g.stage=3;g.frost("mint");g.stamp("fish");g.design.completed=true;g.archive();}g.fresh("cake");g.stage=3;g.mix=1;g.ingredients=M.INGREDIENTS.slice();g.prep={flour:1,egg:1,milk:1};g.shape={rolled:1,slots:[1,1,1],fill:1};g.frost("purple");g.stamp("berry");console.log(JSON.stringify(g.save()));'],cwd=ROOT,text=True).strip()
KEEP={'unrelated-art':'keep-exact','kittyMemory_best_4':'4','kittyArcadeMuted':'1'}
def rec(name,ok,detail=''):R.append({'name':name,'ok':bool(ok),'detail':detail});print(('OK ' if ok else 'FAIL ')+name+(' '+str(detail) if detail else ''),flush=True)
def snap(p):return p.evaluate('KittyBakery.snapshot()')
def gift(p):return p.evaluate('KittyBakery.gift()')
def raw(p,k=KEY):return p.evaluate('(k)=>localStorage.getItem(k)',k)
def fit(p,sel,w,h):
 b=p.locator(sel).bounding_box();return b and min(b['width'],b['height'])>=43.9 and b['x']>=-.5 and b['y']>=-.5 and b['x']+b['width']<=w+.5 and b['y']+b['height']<=h+.5

def stroke(p,cancel=False,touch=False):
 points=[p.evaluate('([x,y])=>KittyBakery.screen(x,y)',[245+i*5,190+18*math.sin(i*.21)]) for i in range(23)]
 if touch:
  cdp=p.context.new_cdp_session(p);cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[dict(points[0],id=0)]})
  for q in points[1:]:cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[dict(q,id=0)]})
  return lambda:cdp.send('Input.dispatchTouchEvent',{'type':'touchCancel' if cancel else 'touchEnd','touchPoints':[]})
 p.mouse.move(**points[0]);p.mouse.down()
 for q in points[1:]:p.mouse.move(**q)
 def release():
  if cancel:p.locator('#bakery').dispatch_event('pointercancel',{'pointerId':1,'isPrimary':True})
  p.mouse.up()
 return release

def tap(p,sel):
 r=p.locator(sel).bounding_box();p.touchscreen.tap(r['x']+r['width']/2,r['y']+r['height']/2)
def drag(p,a,b,cancel=False):
 x=p.locator(a).bounding_box();y=p.locator(b).bounding_box();p.mouse.move(x['x']+x['width']/2,x['y']+x['height']/2);p.mouse.down();p.mouse.move(y['x']+y['width']/2,y['y']+y['height']/2,steps=12)
 if cancel:p.locator(a).dispatch_event('pointercancel',{'pointerId':1,'isPrimary':True})
 p.mouse.up()
def run(b,engine,w,h,case='normal'):
 c=b.new_context(viewport={'width':w,'height':h},has_touch=True,device_scale_factor=2,reduced_motion='no-preference' if w==390 else 'reduce');seed={**KEEP,KEY:RAW,'kittyarcade-stickers':'{"tower-first":{"at":123,"title":"First Floor"}}'}
 if case=='future':seed[BOX]='{"version":9,"myGift":"keep this"}'
 script='if(!sessionStorage.seed){'+''.join('localStorage.setItem('+json.dumps(k)+','+json.dumps(v)+');' for k,v in seed.items())+'sessionStorage.seed="1";}'
 if case=='quota':script+='const put=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==="'+BOX+'")throw new DOMException("full","QuotaExceededError");return put.call(this,k,v);};'
 c.add_init_script(script);p=c.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.on('response',lambda r:errors.append(str(r.status)+' '+r.url) if r.status>=400 else None);p.goto(BASE+'/kitty-bakery/',wait_until='networkidle');p.wait_for_function('KittyBakery.snapshot().artReady');tag=f'{engine} {w}x{h} {case}'
 rec(tag+' original creation and recent treats load without rewriting',raw(p)==RAW and snap(p)['design']==json.loads(RAW)['design'] and snap(p)['recent']==json.loads(RAW)['recent'])
 rec(tag+' original decoration tools and gift box fit',all(fit(p,s,w,h) for s in ['#toppingTool','#pipeTool','#decorGift','#next','#gallerySmall','#undo','#clear','#stamp','#picture']))
 p.locator('#pipeTool').click();p.locator('[data-frosting=blue]').click();before=snap(p);q=p.evaluate('KittyBakery.screen(85,65)');p.touchscreen.tap(q['x'],q['y']);rec(tag+' touches beginning away from the food never add phantom icing',snap(p)['design']==before['design'] and snap(p)['draftPipe'] is None and raw(p)==RAW);release=stroke(p,True);rec(tag+' held piping previews without saving an unfinished gesture',snap(p)['draftPipe'] is not None and 'piping' not in snap(p)['design'] and raw(p)==RAW);p.screenshot(path=str(OUT/f'{engine}-{w}x{h}-{case}-piping.png'));release();rec(tag+' cancel discards the line and preserves the original treat',snap(p)['draftPipe'] is None and snap(p)['design']==before['design'] and raw(p)==RAW)
 release=stroke(p,touch=engine=='chromium' and w==390);release();s=snap(p);rec(tag+' one real gesture makes one compact surface-clipped icing line',len(s['design'].get('piping',[]))==1 and s['design']['piping'][0]['color']=='blue' and 1<len(s['design']['piping'][0]['points'])<=16 and all(math.hypot(*q)<=901 for q in s['design']['piping'][0]['points']) and s['design']['frosting']==before['design']['frosting'] and s['design']['decs']==before['design']['decs'])
 p.locator('#stamp').click();p.locator('#undo').click();rec(tag+' Undo removes one whole line or rosette',len(snap(p)['design']['piping'])==1)
 p.reload(wait_until='networkidle');p.wait_for_function('KittyBakery.snapshot().artReady');rec(tag+' icing survives reload alongside the exact old toppings and recent treats',snap(p)['design']['piping']==s['design']['piping'] and snap(p)['recent']==before['recent'] and snap(p)['design']['decs']==before['design']['decs'])
 if w==390 and case=='normal':
  p.locator('#picture').click();p.wait_for_function('document.querySelector("#dialogBody img")?.complete');rec(tag+' original treat postcard still contains the decorated creation',p.locator('#dialogBody img').evaluate('i=>i.naturalWidth===800&&i.naturalHeight===800'))
  with p.expect_download() as event:p.locator('#dialogActions button:text-is("Save PNG")').click()
  file=OUT/f'{engine}-piped-treat.png';event.value.save_as(str(file));data=file.read_bytes();rec(tag+' original PNG export works with real icing',data[:8]==b'\x89PNG\r\n\x1a\n' and struct.unpack('>II',data[16:24])==(800,800))
 active=raw(p);p.locator('#decorGift').click();rec(tag+' four pictured baked sources are available without modifying the active bake',p.locator('[data-box-source]').count()==4 and raw(p)==active and raw(p,BOX)==seed.get(BOX))
 rec(tag+' all gift controls and four spaces fit',all(fit(p,s,w,h) for s in ['[data-box-slot="0"]','[data-box-slot="1"]','[data-box-slot="2"]','[data-box-slot="3"]','#boxUndo','#boxNew','#boxPicture','#boxPack','#closeBox','[data-ribbon=blue]']) and all(fit(p,'[data-box-source="'+d+'"]',w,h) for d in p.locator('[data-box-source]').evaluate_all('es=>es.map(e=>e.dataset.boxSource)')))
 sources=p.locator('[data-box-source]').evaluate_all('es=>es.map(e=>e.dataset.boxSource)')
 for i,d in enumerate([sources[0],sources[2],sources[3]]):tap(p,'[data-box-source="'+d+'"]');tap(p,'[data-box-slot="'+str(i)+'"]')
 s=gift(p);rec(tag+' tap packing copies three mixed recipes including the new icing',sum(d is not None for d in s['value']['slots'])==3 and len({d['recipe'] for d in s['value']['slots'] if d})==3 and s['value']['slots'][0].get('piping')==snap(p)['design']['piping'])
 prev=s['value'];drag(p,'[data-box-slot="0"]','[data-box-slot="3"]',True);rec(tag+' canceled gift drag changes nothing',gift(p)['value']==prev and not gift(p)['gesture']);drag(p,'[data-box-slot="0"]','[data-box-slot="3"]');rec(tag+' real drag moves a copied treat to another space',gift(p)['value']['slots'][0] is None and gift(p)['value']['slots'][3]==prev['slots'][0]);p.locator('#boxUndo').click();rec(tag+' gift Undo restores the complete previous arrangement',gift(p)['value']==prev)
 p.locator('[data-ribbon=blue]').click();p.locator('#boxPack').click();rec(tag+' packed ribbon and sharing controls remain reachable',gift(p)['value']['phase']=='packed' and gift(p)['value']['ribbon']=='blue' and fit(p,'#boxServe',w,h));p.screenshot(path=str(OUT/f'{engine}-{w}x{h}-{case}-gift.png'));p.locator('#boxServe').click();rec(tag+' sharing gives happy kitties without changing the baked collection',gift(p)['value']['phase']=='served' and raw(p)==active and snap(p)['recent']==before['recent'] and p.evaluate('!!KittyStickers.owned()["bakery-artist"]'))
 if w==390 and case=='normal':
  with p.expect_download() as event:p.locator('#boxPicture').click()
  file=OUT/f'{engine}-gift.png';event.value.save_as(str(file));data=file.read_bytes();rec(tag+' packed gift exports as a real 1000x750 PNG',data[:8]==b'\x89PNG\r\n\x1a\n' and struct.unpack('>II',data[16:24])==(1000,750))
 if case=='future':rec(tag+' future gift bytes are protected while session play works',gift(p)['protected'] and raw(p,BOX)==seed[BOX])
 elif case=='quota':rec(tag+' full storage keeps old data and session gift playable',gift(p)['blocked'] and raw(p,BOX) is None)
 else:
  saved=gift(p)['value'];p.locator('#closeBox').click();rec(tag+' Back to baking resumes the same decorated treat',not snap(p)['paused'] and raw(p)==active);p.reload(wait_until='networkidle');p.wait_for_function('KittyBakery.snapshot().artReady');p.locator('#decorGift').click();rec(tag+' the whole gift survives reload independently',gift(p)['value']==saved and raw(p)==active);p.locator('#boxPack').click();p.locator('[data-box-slot="0"]').focus();p.keyboard.press('Enter');p.locator('[data-box-slot="3"]').focus();p.keyboard.press('Enter');rec(tag+' native keyboard can move treats too',gift(p)['value']['slots'][3]==saved['slots'][0]);p.on('dialog',lambda d:d.accept());p.locator('#boxNew').click();rec(tag+' confirmed New box clears only its own copied slots',all(d is None for d in gift(p)['value']['slots']) and raw(p)==active)
  if w==390:
   external='{"version":9,"anotherTab":true}';p.evaluate('([k,v])=>localStorage.setItem(k,v)',[BOX,external]);tap(p,'[data-box-source="'+sources[0]+'"]');tap(p,'[data-box-slot="0"]');rec(tag+' another-tab box bytes are protected while packing stays playable',gift(p)['protected'] and gift(p)['value']['slots'][0] is not None and raw(p,BOX)==external)
 rec(tag+' unrelated progress, shared mute and old sticker timestamps survive',all(raw(p,k)==v for k,v in KEEP.items()) and p.evaluate('KittyStickers.owned()["tower-first"].at')==123)
 rec(tag+' no page overflow, script errors or missing assets',not errors and p.evaluate('document.documentElement.scrollWidth<=innerWidth+1&&document.documentElement.scrollHeight<=innerHeight+1'),errors);c.close()
def near_limit(b,engine):
 code='const M=require("./deploy/kitty-bakery/model.js"),g=new M.Game(),points=Array.from({length:16},(_,i)=>[Math.round(Math.cos(i*.4)*850),Math.round(Math.sin(i*.4)*850)]);for(let i=0;i<4;i++){g.fresh("cake");g.stage=3;g.design.decs=Array.from({length:60},()=>({kind:"sprinkles",u:.123456789012345,v:.234567890123456,angle:6.123456789012345,scale:1.123456789012345}));g.design.piping=Array.from({length:i===3?7:8},()=>({color:"chocolate",points}));if(i<3)g.archive();}while(JSON.stringify(g.save()).length>30000)g.recent.find(d=>d.decs.length).decs.pop();console.log(JSON.stringify(g.save()));'
 old=subprocess.check_output(['node','-e',code],cwd=ROOT,text=True).strip();c=b.new_context(viewport={'width':390,'height':844},has_touch=True,reduced_motion='reduce');c.add_init_script('if(!sessionStorage.seed){localStorage.setItem('+json.dumps(KEY)+','+json.dumps(old)+');localStorage.setItem("kittyArcadeMuted","1");sessionStorage.seed="1";}');p=c.new_page();p.goto(BASE+'/kitty-bakery/',wait_until='networkidle');p.wait_for_function('KittyBakery.snapshot().artReady');rec(engine+' near-limit old bake loads without rewriting its full-precision toppings',raw(p)==old and not snap(p)['protected']);p.locator('#pipeTool').click();p.locator('[data-frosting=chocolate]').click();release=stroke(p);release();rec(engine+' over-budget icing stays playable without replacing the earlier valid save',len(snap(p)['design']['piping'])==8 and snap(p)['storageBlocked'] and raw(p)==old and p.locator('#hint').is_visible() and 'for this visit' in p.locator('#hint').inner_text());before=snap(p)['design'];release=stroke(p);rec(engine+' full icing surface cannot preview a line that would be discarded',snap(p)['draftPipe'] is None);release();rec(engine+' extra full-surface gestures preserve every earlier ribbon',snap(p)['design']==before and raw(p)==old);p.reload(wait_until='networkidle');rec(engine+' earlier near-limit bake survives a real reload',raw(p)==old and len(snap(p)['design']['piping'])==7);c.close()
with sync_playwright() as pw:
 for engine in ['chromium','webkit']:
  b=launch_chromium(pw) if engine=='chromium' else pw.webkit.launch()
  for w,h in [(375,667),(390,844),(667,375),(844,390),(768,1024),(1024,768),(1440,900)]:run(b,engine,w,h)
  for case in ['future','quota']:run(b,engine,390,844,case)
  near_limit(b,engine);b.close()
(OUT/'results.json').write_text(json.dumps(R,indent=2)+'\n');print(f'{sum(r["ok"] for r in R)}/{len(R)} Bakery piping browser checks passed');sys.exit(0 if all(r['ok'] for r in R) else 1)
