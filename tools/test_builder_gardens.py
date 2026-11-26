"""Pictured starters and independent garden copies, using real player controls."""
import json,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
from test_support import test_options,launch_chromium
BASE,SHOT=test_options('builder_gardens');KEY='kittyarcade-kitty-builder-isometric-v1';ALBUM='kittyarcade-kitty-builder-gardens-v1';DRAFT='kittyarcade-kitty-builder-isometric-recovery-v1';results=[]
LEGACY=(Path(__file__).parent/'fixtures/kitty-builder-isometric-v1.json').read_text();EMPTY='{"version":5,"objects":[]}'
KEEP={'kittyarcade-kitty-builder-playground-v1':'{"version":1,"objects":[]}','kittyarcade-color-kitty-tabby':'saved-art','kittyarcade-favorites':'["builder","future-game"]','kittyarcade-kitty-pond-v1':'{"version":9,"keep":true}'}
BACKUPS={'kittyarcade-kitty-builder-isometric-backup-v'+str(v):(Path(__file__).parent/('fixtures/kitty-builder-isometric-v'+str(v)+'.json')).read_text() for v in [1,2,3,4]}
def rec(name,ok,detail=''):
 results.append(bool(ok));print(('OK ' if ok else 'FAIL ')+name+(' '+str(detail) if detail else ''),flush=True)
def snap(p):return p.evaluate('KittyIsometric.snapshot()')
def stored(p,key):return p.evaluate('k=>localStorage.getItem(k)',key)
def seed_once(values):return 'if(!sessionStorage.fixture){'+''.join('localStorage.setItem('+json.dumps(k)+','+json.dumps(v)+');' for k,v in values.items())+'sessionStorage.fixture="1";}'
def open_page(b,w=390,h=844,seed=''):
 c=b.new_context(viewport={'width':w,'height':h},has_touch=True,device_scale_factor=2,reduced_motion='reduce');c.add_init_script('localStorage.setItem("kittyArcadeMuted","1");'+seed);p=c.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.on('response',lambda r:errors.append(str(r.status)+' '+r.url) if r.status>=400 else None);p.goto(BASE+'/kitty-builder-isometric/',wait_until='networkidle');return c,p,errors
def starter(p,id):p.locator('#new').click();p.locator('#'+id).click();p.wait_for_function('!document.getElementById("dialog").open')
def album(p):p.locator('#gardens').click();p.wait_for_function('document.getElementById("workingPicture").width>0');p.evaluate('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))')
def close_album(p):p.locator('#closeAlbum').click();p.wait_for_function('!document.getElementById("gardenAlbum").open')
def button(p,index,action):return p.locator('[data-slot="'+str(index)+'"][data-action="'+action+'"]')
def save_here(p,index,confirm=True):
 button(p,index,'keep').click()
 if confirm and p.locator('#keepQuestion').is_visible():p.locator('#confirmKeep').click()
def fit(p):return p.evaluate('document.documentElement.scrollWidth<=innerWidth+1&&document.documentElement.scrollHeight<=innerHeight+1')
def visible_target(p,sel):return p.locator(sel).evaluate('e=>{const r=e.getBoundingClientRect();return r.width>=43.5&&r.height>=43.5&&r.top>=-1&&r.left>=-1&&r.bottom<=innerHeight+1&&r.right<=innerWidth+1}')
def layouts(b,engine):
 for label,w,h in [('tiny',320,568),('small',375,667),('phone',390,844),('large-phone',430,932),('landscape',844,390),('small-landscape',667,375),('tablet',768,1024),('desktop',1440,1000)]:
  c,p,errors=open_page(b,w,h);initial=snap(p)['objects'];name=engine+' '+label
  rec(name+' starts with the small playground and no stored construction',len(initial)==4 and {x['type'] for x in initial}=={'ramp','block','slide','trampoline'} and stored(p,KEY) is None and stored(p,DRAFT) is None and stored(p,ALBUM) is None)
  rec(name+' construction and save controls fit',fit(p) and visible_target(p,'#gardens') and visible_target(p,'#play'))
  rec(name+' all visible controls are large',p.locator('button,select').evaluate_all('es=>es.filter(e=>e.getClientRects().length).every(e=>{const r=e.getBoundingClientRect();return r.width>=43.5&&r.height>=43.5})'))
  album(p);rec(name+' pictured album opens without writing saves',p.locator('.garden-card').count()==3 and stored(p,ALBUM) is None and stored(p,KEY) is None and stored(p,DRAFT) is None and visible_target(p,'#closeAlbum'))
  button(p,0,'picture').click();raw=stored(p,ALBUM);entry=json.loads(raw)['slots'][0];rec(name+' an extra copy keeps the exact current construction',json.loads(entry['garden'])['objects']==initial and entry['previous'] is None and stored(p,KEY) is None and stored(p,DRAFT) is None and not snap(p)['dirty'])
  if label in ['phone','landscape','desktop']:p.screenshot(path=str(SHOT/f'{engine}-{label}-album.png'))
  close_album(p);p.locator('#new').click();p.wait_for_timeout(50);rec(name+' pictured starters put the playground first',p.locator('[data-starter]').first.get_attribute('id')=='playground' and p.locator('[data-starter] canvas').count()==5)
  if label in ['phone','desktop']:p.screenshot(path=str(SHOT/f'{engine}-{label}-starters.png'))
  p.locator('#flowerStarter').click();flowers=snap(p)['objects'];rec(name+' flower trail has two reachable yarn goals',len(flowers)==6 and len(snap(p)['yarn'])==2 and all(q['ready'] for q in snap(p)['yarn']))
  album(p);picture=button(p,0,'picture');picture.scroll_into_view_if_needed();box=picture.bounding_box();p.touchscreen.tap(box['x']+box['width']/2,box['y']+box['height']/2);p.wait_for_function('!document.getElementById("gardenAlbum").open');rec(name+' opening a copy leaves the everyday save and album unchanged',snap(p)['objects']==initial and stored(p,KEY) is None and stored(p,ALBUM)==raw)
  p.locator('#undo').click();rec(name+' Undo restores the garden before opening a picture',snap(p)['objects']==flowers)
  p.locator('#hunt').click();rec(name+' garden hunt remains available and hides editing',snap(p)['simulation']['kind']=='hunt' and len(snap(p)['simulation']['pickups'])==2 and not p.locator('#gardens').is_visible() and visible_target(p,'#pause') and visible_target(p,'#play') and fit(p))
  p.locator('#pause').click();before=snap(p)['simulation'];p.wait_for_timeout(100);rec(name+' pause freezes the actual hunt',snap(p)['simulation']==before)
  if label in ['phone','landscape','desktop']:p.screenshot(path=str(SHOT/f'{engine}-{label}-play.png'))
  p.locator('#play').click();rec(name+' building returns with the same construction and saved copy',snap(p)['objects']==flowers and stored(p,ALBUM)==raw and stored(p,KEY) is None)
  rec(name+' no errors or missing art',not errors,errors);c.close()
def storage_flow(b,engine):
 values={**KEEP,**BACKUPS,KEY:LEGACY,ALBUM:json.dumps({'version':1,'slots':[{'garden':LEGACY,'previous':BACKUPS['kittyarcade-kitty-builder-isometric-backup-v4']},{'garden':EMPTY,'previous':None},None]})}
 c,p,errors=open_page(b,seed=seed_once(values));original=snap(p)['objects'];old=stored(p,ALBUM);album(p)
 save_here(p,0,False);rec(engine+' occupied save asks before replacing a picture',p.locator('#keepQuestion').is_visible() and stored(p,ALBUM)==old);p.locator('#cancelKeep').click();rec(engine+' cancel keeps every saved byte',stored(p,ALBUM)==old and stored(p,KEY)==LEGACY);close_album(p)
 starter(p,'flowerStarter');flowers=snap(p)['objects'];album(p);save_here(p,0);current=stored(p,ALBUM);entry=json.loads(current)['slots'][0];rec(engine+' replacement keeps the exact earlier layout',json.loads(entry['garden'])['objects']==flowers and entry['previous']==LEGACY and json.loads(current)['slots'][1]==json.loads(old)['slots'][1]);close_album(p)
 starter(p,'bridgeStarter');bridge=snap(p)['objects'];album(p);save_here(p,1);close_album(p);starter(p,'empty');album(p);save_here(p,2);all_saved=stored(p,ALBUM);rec(engine+' all pictures hold independent creations',len(json.loads(json.loads(all_saved)['slots'][0]['garden'])['objects'])==6 and json.loads(json.loads(all_saved)['slots'][1]['garden'])['objects']==bridge and json.loads(json.loads(all_saved)['slots'][2]['garden'])['objects']==[]);close_album(p)
 p.wait_for_timeout(550);p.reload(wait_until='networkidle');rec(engine+' recovery reload keeps latest edits and album without migrating primary',snap(p)['objects']==[] and stored(p,ALBUM)==all_saved and stored(p,KEY)==LEGACY)
 album(p);button(p,0,'previous').click();p.wait_for_function('!document.getElementById("gardenAlbum").open');rec(engine+' earlier copy opens without replacing the current picture',snap(p)['objects']==original and stored(p,ALBUM)==all_saved and stored(p,KEY)==LEGACY);p.locator('#undo').click();rec(engine+' earlier-copy opening is undoable',snap(p)['objects']==[])
 album(p);button(p,0,'open').click();p.wait_for_function('!document.getElementById("gardenAlbum").open');p.locator('#save').click();rec(engine+' existing Save garden still saves the everyday garden',json.loads(stored(p,KEY))['version']==5 and json.loads(stored(p,KEY))['objects']==flowers and stored(p,ALBUM)==all_saved)
 rec(engine+' all four legacy backups and unrelated saves remain exact',all(stored(p,k)==v for k,v in {**BACKUPS,**KEEP}.items()))
 p.reload(wait_until='networkidle');rec(engine+' primary reload preserves the chosen garden and independent album',snap(p)['objects']==flowers and stored(p,ALBUM)==all_saved and not snap(p)['dirty']);rec(engine+' persistence flow has no errors',not errors,errors);c.close()
def storage_edges(b,engine):
 cases=[('future','{"version":9,"keep":"future album"}'),('nested future',json.dumps({'version':1,'slots':[{'garden':'{"version":9,"objects":[]}','previous':None},None,None]})),('corrupt','broken'),('oversized','x'*120001)]
 for label,raw in cases:
  c,p,errors=open_page(b,seed=seed_once({KEY:EMPTY,ALBUM:raw}));album(p);rec(engine+' '+label+' album stays protected',all(button(p,i,'keep').is_disabled() for i in range(3)) and stored(p,ALBUM)==raw and 'safe' in p.locator('#albumNotice').inner_text());close_album(p);p.locator('[data-piece=block]').click();p.locator('#place').click();rec(engine+' '+label+' album still permits building',len(snap(p)['objects'])==1 and stored(p,ALBUM)==raw and not errors);c.close()
 seed=seed_once({KEY:EMPTY})+'const nativeSet=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='+json.dumps(ALBUM)+')throw new DOMException("full","QuotaExceededError");return nativeSet.call(this,k,v)};'
 c,p,errors=open_page(b,seed=seed);album(p);save_here(p,0);rec(engine+' album quota failure preserves the everyday garden',stored(p,ALBUM) is None and stored(p,KEY)==EMPTY and 'could not save' in p.locator('#albumNotice').inner_text() and not errors);c.close()
 seed=seed_once({KEY:EMPTY,ALBUM:'protected bytes'})+'window.__read=Storage.prototype.getItem;window.__writes=0;const nativeSet=Storage.prototype.setItem;Storage.prototype.getItem=function(k){if(k==='+json.dumps(ALBUM)+')throw Error("denied");return __read.call(this,k)};Storage.prototype.setItem=function(k,v){if(k==='+json.dumps(ALBUM)+')__writes++;return nativeSet.call(this,k,v)};'
 c,p,errors=open_page(b,seed=seed);album(p);rec(engine+' unreadable album is never overwritten',p.evaluate('__writes===0&&__read.call(localStorage,'+json.dumps(ALBUM)+')==="protected bytes"') and all(button(p,i,'keep').is_disabled() for i in range(3)) and not errors);c.close()
def conflicts(b,engine):
 first={'version':1,'slots':[{'garden':EMPTY,'previous':None},None,None]};c,p,errors=open_page(b,seed=seed_once({ALBUM:json.dumps(first)}));album(p);save_here(p,0,False)
 other=c.new_page();other.goto(BASE+'/version.json');changed={'version':1,'slots':[{'garden':LEGACY,'previous':None},None,None]};changed_raw=json.dumps(changed);other.evaluate('([k,v])=>localStorage.setItem(k,v)',[ALBUM,changed_raw]);p.bring_to_front();p.locator('#confirmKeep').click();rec(engine+' same-picture conflict keeps the other tab’s bytes',stored(p,ALBUM)==changed_raw and 'changed in another tab' in p.locator('#albumNotice').inner_text())
 save_here(p,0,False);changed['slots'][1]={'garden':EMPTY,'previous':None};other.evaluate('([k,v])=>localStorage.setItem(k,v)',[ALBUM,json.dumps(changed)]);p.locator('#confirmKeep').click();after=json.loads(stored(p,ALBUM));rec(engine+' another picture’s concurrent save is retained',after['slots'][0]['previous']==LEGACY and after['slots'][1]==changed['slots'][1])
 save_here(p,0,False);future='{"version":9,"keep":"new writer"}';other.evaluate('([k,v])=>localStorage.setItem(k,v)',[ALBUM,future]);p.locator('#confirmKeep').click();rec(engine+' future album appearing during confirmation stays exact',stored(p,ALBUM)==future and all(button(p,i,'keep').is_disabled() for i in range(3)));rec(engine+' conflict handling stays error-free',not errors,errors);c.close()
def modal_lifecycle(b,engine):
 c,p,errors=open_page(b)
 p.evaluate('document.getElementById("new").click();document.getElementById("dialog").close();document.getElementById("help").click();')
 p.evaluate('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))')
 rec(engine+' rapid starter-to-help transition cancels hidden thumbnail drawing',p.locator('#dialog').is_visible() and not p.locator('#newChoices').is_visible() and not errors,errors)
 p.locator('#close').click();p.evaluate('document.getElementById("gardens").click();document.getElementById("gardenAlbum").close();');p.evaluate('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))')
 rec(engine+' rapid album close leaves the garden and storage untouched',not p.locator('#gardenAlbum').is_visible() and len(snap(p)['objects'])==4 and stored(p,KEY) is None and stored(p,ALBUM) is None and stored(p,DRAFT) is None and not errors,errors);c.close()
def main():
 with sync_playwright() as pw:
  for engine in ['chromium','webkit']:
   b=launch_chromium(pw) if engine=='chromium' else pw.webkit.launch();layouts(b,engine);storage_flow(b,engine);storage_edges(b,engine);conflicts(b,engine);modal_lifecycle(b,engine);b.close()
 print(f'{sum(results)}/{len(results)} garden album checks passed');return 0 if all(results) else 1
if __name__=='__main__':sys.exit(main())
