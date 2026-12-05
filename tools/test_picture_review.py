"""Tablet landscape interactions, original rendering parity and attached star knots."""
import sys,json
from pathlib import Path
from playwright.sync_api import sync_playwright
from test_support import test_options,launch_chromium
BASE,out=test_options('picture_review')
legacy=(Path(__file__).parent/'fixtures/balloon-v1/art.js').read_text().replace('window.BalloonArt=', 'window.ReleasedBalloonArt=')
results=[]
def fit(p,sel):
 r=p.locator(sel).bounding_box();return r and min(r['width'],r['height'])>=43.9 and r['x']>=-.5 and r['y']>=-.5 and r['x']+r['width']<=1024.5 and r['y']+r['height']<=768.5
with sync_playwright() as pw:
 for engine in ['chromium','webkit']:
  b=launch_chromium(pw) if engine=='chromium' else pw.webkit.launch()
  c=b.new_context(viewport={'width':1024,'height':768},has_touch=True,device_scale_factor=2,reduced_motion='reduce');p=c.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto(BASE+'/wheres-kitty/',wait_until='networkidle');p.wait_for_function('KittySearch.snapshot().ready');p.locator('#play').click();p.locator('#pictures').click();p.locator('[data-scene="4"]').click();p.locator('#hint').click();assert p.evaluate('KittySearch.snapshot().hintAt')>=0 and p.evaluate('KittySearch.snapshot().zoom')>1;assert all(fit(p,s) for s in ['#pictures','#hint','#zoomIn','#reset']);p.screenshot(path=str(out/f'{engine}-search.png'));results.append({'engine':engine,'game':'wheres_kitty','tablet_landscape':True,'little_look_hint_and_controls':True})
  p.goto(BASE+'/kitty-memory/',wait_until='networkidle');p.locator('[data-deck=vehicles]').click();p.locator('#firstLook').check();p.locator('.lvl.medium').click();assert p.locator('.card.preview').count()==12;assert all(fit(p,'#board .card:nth-child('+str(i+1)+')') for i in range(12));p.screenshot(path=str(out/f'{engine}-memory.png'));p.wait_for_function('!__kittyMemory.getLock()');cards=p.evaluate('__kittyMemory.getCards()');a=cards[0];partner=next(x for x in cards[1:] if x['face']==a['face']);p.locator('#board .card').nth(a['id']).click();p.locator('#board .card').nth(partner['id']).click();assert p.evaluate('__kittyMemory.getMatches()')==1;results.append({'engine':engine,'game':'memory_decks','tablet_landscape':True,'all_cards_fit_and_real_pair':True})
  p.goto(BASE+'/kitty-balloon-pop/',wait_until='networkidle');p.evaluate(legacy)
  variants=p.evaluate('()=>{const out=[];for(const color of BalloonPop.COLORS)for(const shape of BalloonPop.SHAPES){const images=[];for(const art of [ReleasedBalloonArt,BalloonArt]){const c=document.createElement("canvas");c.width=256;c.height=320;art.balloon(c.getContext("2d"),{color:color.id,shape},128,130,60,true);images.push(c.toDataURL());}out.push(images[0]===images[1]);}return out;}');assert len(variants)==18 and all(variants)
  p.locator('#makeBalloon').click();p.locator('[data-make-color=blue]').click();p.locator('[data-make-shape=heart]').click();p.locator('[data-make-pattern=dots]').click()
  for _ in range(4):p.locator('#pumpBalloon').tap()
  assert all(fit(p,s) for s in ['#pumpBalloon','#releaseBalloon','#makeAnother','[data-make-color=blue]','[data-make-pattern=dots]']);p.screenshot(path=str(out/f'{engine}-balloon.png'));p.locator('#releaseBalloon').click();r=p.locator('#popMyBalloon').bounding_box();p.touchscreen.tap(r['x']+r['width']/2,r['y']+r['height']/2);assert p.evaluate('KittyBalloons.workshop().popped')==1;results.append({'engine':engine,'game':'balloon_workshop','tablet_landscape':True,'real_pumping_release_and_pop':True,'original_renderings_pixel_exact':len(variants)})
  p.locator('#makeAnother').click();p.locator('[data-make-color=orange]').click();p.locator('[data-make-shape=star]').click();p.locator('[data-make-pattern=stripe]').click()
  for _ in range(7):
   if p.locator('#pumpBalloon').is_enabled():p.locator('#pumpBalloon').tap()
  for label,w,h in [('phone',390,844),('small-phone',375,667),('landscape',667,375),('desktop',1440,900)]:
   p.set_viewport_size({'width':w,'height':h});p.wait_for_timeout(100)
   if p.locator('#makerPause').is_visible():p.locator('#resumeMaker').click()
   pixel=p.evaluate('()=>{const s=KittyBalloons.workshop(),c=document.querySelector("#makerCanvas"),r=c.getBoundingClientRect();return [...c.getContext("2d").getImageData(Math.floor(s.x*c.width/r.width),Math.floor((s.y+s.r*.66)*c.height/r.height),1,1).data];}')
   assert pixel[0]>150 and pixel[1]<120 and pixel[2]<80,(engine,label,pixel)
   p.screenshot(path=str(out/f'{engine}-{label}-star.png'))
  assert not errors,errors;c.close();b.close()
(out/'results.json').write_text(json.dumps(results,indent=2)+'\n');print(json.dumps(results,indent=2));print('6/6 tablet landscape review flows, 36/36 original rendering comparisons and 8/8 handmade star attachments passed')
