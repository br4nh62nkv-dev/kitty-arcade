import json,sys,struct
from pathlib import Path
from playwright.sync_api import sync_playwright
from test_support import test_options,launch_chromium
BASE,OUT=test_options('wardrobe');results=[];PRIMARY='kitty-dressup-outfit';BOOK='kittyarcade-kitty-dressup-wardrobe-v1';SEED='{"head":"crown","neck":"scarf","future":{"keep":true}}';KEEP={'kitty-racing':'{"keep":true}','unrelated-art':'keep'};ITEMS=json.loads((Path(__file__).parent/'fixtures/dressup-v1/items.json').read_text())
def rec(n,ok,d=''):results.append({'name':n,'ok':bool(ok),'detail':d});print(('OK ' if ok else 'FAIL ')+n+(' '+str(d) if d else ''),flush=True)
def worn(p):return p.evaluate('__kittyDress.getWorn()')
def state(p):return p.evaluate('__kittyDress.state()')
def fit(p,sel,w,h):
 r=p.locator(sel).bounding_box();return r and r['width']>=43.9 and r['height']>=43.9 and r['x']>=-.5 and r['y']>=-.5 and r['x']+r['width']<=w+.5 and r['y']+r['height']<=h+.5
def run(browser,engine,w,h,kind='regular'):
 seed={**KEEP,'kittyArcadeMuted':'1',PRIMARY:SEED,'kittyarcade-stickers':'{"tower-first":{"at":123,"title":"First Floor"}}'}
 if kind=='protected':seed[BOOK]='{"version":99,"slots":[],"keep":true}';seed[PRIMARY]='{unreadable'
 context=browser.new_context(viewport={'width':w,'height':h},has_touch=True,device_scale_factor=2,reduced_motion='reduce');script='if(!sessionStorage.seed){'+''.join('localStorage.setItem('+json.dumps(k)+','+json.dumps(v)+');' for k,v in seed.items())+'sessionStorage.seed="1";}'
 if kind=='quota':script+='const put=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==="'+BOOK+'"||k==="'+PRIMARY+'")throw new DOMException("full","QuotaExceededError");return put.call(this,k,v)};'
 context.add_init_script(script);p=context.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.on('response',lambda r:errors.append(str(r.status)+' '+r.url) if r.status>=400 else None);p.goto(BASE+'/kitty-dressup/',wait_until='networkidle');tag=f'{engine} {w}x{h} {kind}'
 rec(tag+' current outfit loads without rewriting its original record',p.evaluate('(k)=>localStorage.getItem(k)',PRIMARY)==seed[PRIMARY])
 if kind!='regular':
  p.locator('[title="Top Hat"]').click();rec(tag+' temporary styling and Undo work',worn(p)['head']=='tophat' and state(p)['history']==1);p.locator('#undoLook').click();p.locator('#myOutfits').click()
  if kind=='protected':rec(tag+' future library and unreadable primary stay protected',state(p)['primaryProtected'] and state(p)['albumProtected'] and p.locator('[data-save-slot]:disabled').count()==3 and p.evaluate('(k)=>localStorage.getItem(k)',BOOK)==seed[BOOK] and p.evaluate('(k)=>localStorage.getItem(k)',PRIMARY)==seed[PRIMARY])
  else:p.locator('[data-save-slot="0"]').click();rec(tag+' full storage keeps both earlier records intact',state(p)['storageBlocked'] and p.evaluate('(k)=>localStorage.getItem(k)',PRIMARY)==SEED and p.evaluate('(k)=>localStorage.getItem(k)',BOOK) is None)
  rec(tag+' no exceptions or missing assets',not errors,errors);context.close();return
 for sel in ['nav a','[data-sfx-toggle]','#undoLook','#myOutfits','#idea','#surprise','#clear','#savePic','#done']:rec(tag+' target fits '+sel,fit(p,sel,w,h))
 rec(tag+' an entire clothing choice is available without losing the main controls',p.locator('#choices').bounding_box()['height']>=70)
 # Each item is selected through its actual category and clothing card.
 for item in ITEMS:
  p.get_by_role('tab',name=item['cat'],exact=True).click();p.locator('[title="'+item['name']+'"]').click();actual=p.locator('#stage .layer[data-item="'+item['id']+'"]').evaluate_all('es=>es.map(e=>({x:parseFloat(e.style.getPropertyValue("--x")),y:parseFloat(e.style.getPropertyValue("--y")),w:parseFloat(e.style.getPropertyValue("--w")),ay:parseFloat(e.style.getPropertyValue("--ay")),r:parseFloat(e.style.getPropertyValue("--r"))}))');expected=[{k:q.get(k,0) for k in ['x','y','w','ay','r']} for q in item['parts']];rec(tag+' released clothing alignment '+item['id'],actual==expected)
 before=worn(p);p.locator('#clear').click();rec(tag+' Take All Off preserves unrelated outfit metadata',worn(p)=={'future':{'keep':True}});p.locator('#undoLook').click();rec(tag+' Undo restores the exact earlier look',worn(p)==before)
 p.locator('#myOutfits').click();p.locator('[data-save-slot="0"]').click();first=json.loads(p.evaluate('(k)=>localStorage.getItem(k)',BOOK));rec(tag+' saved outfit is compact metadata with a real pictured preview',len(p.evaluate('(k)=>localStorage.getItem(k)',BOOK))<6000 and p.locator('.wardrobe-card').first.locator('.layer').count()>0 and first['slots'][0] is not None);p.screenshot(path=str(OUT/f'{engine}-{w}x{h}-outfits.png'));p.locator('#closeWardrobe').click()
 p.locator('#idea').click();p.locator('#idea').click();rec(tag+' pictured ideas do not change or constrain the outfit',worn(p)==before and state(p)['idea']=='garden' and p.locator('#ideaItems img').count()==2)
 p.locator('#clear').click();p.get_by_role('tab',name='Hats',exact=True).click();p.locator('[title="Pink Bow"]').click();p.locator('#myOutfits').click();p.locator('[data-save-slot="1"]').click();p.locator('#closeWardrobe').click();p.locator('#clear').click();p.locator('#myOutfits').click();p.locator('[data-wear-slot="0"]').click();rec(tag+' a saved look can be worn without losing its slots',all(worn(p).get(k)==v for k,v in first['slots'][0]['look'].items()));p.locator('#undoLook').click();rec(tag+' opening a saved look is undoable',worn(p)=={'future':{'keep':True}})
 p.locator('#myOutfits').click();p.locator('[data-wear-slot="0"]').click();p.wait_for_function('[...document.querySelectorAll("#stage img")].every(i=>i.complete&&i.naturalWidth>0)')
 if w==390:
  original=worn(p);p.set_viewport_size({'width':844,'height':390});p.wait_for_timeout(80);rec(tag+' rotation preserves the exact outfit',worn(p)==original);p.set_viewport_size({'width':w,'height':h});p.wait_for_timeout(80)
  with p.expect_download() as download:p.locator('#savePic').click()
  file=OUT/f'{engine}-outfit.png';download.value.save_as(str(file));data=file.read_bytes();rec(tag+' existing picture export remains a real 480x780 PNG',data[:8]==b'\x89PNG\r\n\x1a\n' and struct.unpack('>II',data[16:24])==(480,780))
 p.locator('#done').click();rec(tag+' Show Off retains the selected clothes and existing reward',p.locator('#win').evaluate('e=>e.classList.contains("show")') and p.locator('#showStage .layer').count()>0 and p.evaluate('KittyStickers.has("dressup-show")'));p.locator('#keep').click();p.screenshot(path=str(OUT/f'{engine}-{w}x{h}-wardrobe.png'));saved=p.evaluate('(k)=>localStorage.getItem(k)',BOOK);p.reload(wait_until='networkidle');p.locator('#myOutfits').click();rec(tag+' saved looks and unknown metadata survive reload',p.evaluate('(k)=>localStorage.getItem(k)',BOOK)==saved and worn(p)['future']=={'keep':True});rec(tag+' unrelated records and earned stickers stay exact',all(p.evaluate('(k)=>localStorage.getItem(k)',k)==v for k,v in KEEP.items()) and p.evaluate('KittyStickers.owned()["tower-first"].at')==123);rec(tag+' no errors or missing assets',not errors,errors);context.close()
with sync_playwright() as pw:
 for engine in ['chromium','webkit']:
  browser=launch_chromium(pw) if engine=='chromium' else pw.webkit.launch()
  for w,h in [(375,667),(390,844),(667,375),(844,390),(768,1024),(1440,900)]:run(browser,engine,w,h)
  for kind in ['protected','quota']:run(browser,engine,390,844,kind)
  browser.close()
(OUT/'results.json').write_text(json.dumps(results,indent=2)+'\n');print(f'{sum(r["ok"] for r in results)}/{len(results)} Wardrobe checks passed');sys.exit(0 if all(r['ok'] for r in results) else 1)
