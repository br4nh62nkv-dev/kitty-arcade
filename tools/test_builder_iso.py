"""Isometric experiment: real input, projection, traversal, saved-data isolation and lifecycle."""
import json
import os
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright
from test_support import test_options, launch_chromium

BASE, SHOT = test_options('builder_iso')
KEY='kittyarcade-kitty-builder-isometric-v1'
BACKUP='kittyarcade-kitty-builder-isometric-backup-v1'
BACKUP2='kittyarcade-kitty-builder-isometric-backup-v2'
BACKUP3='kittyarcade-kitty-builder-isometric-backup-v3'
LEGACY=(Path(__file__).parent/'fixtures/kitty-builder-isometric-v1.json').read_text().strip()
EXPANDED=(Path(__file__).parent/'fixtures/kitty-builder-isometric-v2.json').read_text().strip()
def canon(objects):return [{**p,'z':p.get('z',0)} for p in objects]
results=[]
def rec(name,ok,detail=''):
    results.append(bool(ok));print(('OK ' if ok else 'FAIL ')+name+(' '+str(detail) if detail else ''),flush=True)
def snap(p):return p.evaluate('KittyIsometric.snapshot()')
def point(p,x,y,z=0):return p.evaluate('a=>KittyIsometric.screen(...a)',[x,y,z])
def tap(p,x,y,z=0,touch=False):
    a=point(p,x,y,z);(p.touchscreen.tap if touch else p.mouse.click)(a['x'],a['y'])
def open_page(b,w=390,h=844,init=None,legacy=True,modern=False,motion='reduce'):
    c=b.new_context(viewport={'width':w,'height':h},has_touch=True,device_scale_factor=2,reduced_motion=motion)
    scripts=[]
    if legacy:scripts.append('if(!sessionStorage.legacySeed){localStorage.setItem('+json.dumps(KEY)+','+json.dumps(LEGACY)+');sessionStorage.legacySeed="1";}')
    if not legacy and not modern:scripts.append('if(!sessionStorage.expansionSeed){localStorage.setItem('+json.dumps(KEY)+','+json.dumps(EXPANDED)+');sessionStorage.expansionSeed="1";}')
    if init:scripts.append(init)
    if scripts:c.add_init_script("\n".join(scripts))
    p=c.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.on('console',lambda m:errors.append(m.text) if m.type=='error' else None);p.on('response',lambda r:errors.append(str(r.status)+' '+r.url) if r.status>=400 else None)
    p.goto(BASE+'/kitty-builder-isometric/',wait_until='networkidle');return c,p,errors
def run(b,engine):
    for name,w,h in [('small',375,667),('phone',390,844),('large-phone',430,932),('landscape',844,390),('small-landscape',667,375),('tablet',768,1024),('tablet-landscape',1024,768),('desktop',1440,1000)]:
        c,p,errors=open_page(b,w,h)
        rec(f'{engine} {name} no horizontal overflow',p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'))
        rec(f'{engine} {name} all controls at least 44px',p.eval_on_selector_all('button:not([hidden]),select','els=>els.filter(e=>e.getBoundingClientRect().width).every(e=>e.getBoundingClientRect().height>=43.5&&e.getBoundingClientRect().width>=43.5)'))
        rec(f'{engine} {name} known example loaded',len(snap(p)['objects'])==5)
        a=point(p,2.5,4.5,1)
        hit=p.evaluate('a=>KittyIsometric.pick(a.x,a.y)',a)
        rec(f'{engine} {name} raised top selects correct block',hit and hit['id']=='i2',hit)
        for x,y in [(0,0),(5,0),(0,5),(5,5),(2,2)]:
            a=point(p,x+.5,y+.5)
            rec(f'{engine} {name} inverse projection {x},{y}',p.evaluate('a=>KittyIsometric.cell(a.x,a.y)',a)=={'x':x,'y':y})
        original=snap(p)['objects']
        for turn in range(4):
            a=point(p,2.5,4.5,1);hit=p.evaluate('a=>KittyIsometric.pick(a.x,a.y)',a)
            rec(f'{engine} {name} view {turn} correct raised picking',hit and hit['id']=='i2')
            a=point(p,.5,5.5);rec(f'{engine} {name} view {turn} correct ground picking',p.evaluate('a=>KittyIsometric.cell(a.x,a.y)',a)=={'x':0,'y':5})
            p.locator('#viewRight').click()
        rec(f'{engine} {name} camera never moves pieces or dirties garden',snap(p)['objects']==original and not snap(p)['dirty'])
        p.locator('[data-piece=block]').click()
        place=p.locator('#place').bounding_box()
        rec(f'{engine} {name} preview controls fit',place and place['y']>=0 and place['y']+place['height']<=h+1,place)
        rec(f'{engine} {name} choosing a toy only previews',len(snap(p)['objects'])==5 and bool(snap(p)['ghost']))
        p.screenshot(path=str(SHOT/f'{engine}-{name}-preview.png'),full_page=True)
        p.locator('#cancel').click()
        p.screenshot(path=str(SHOT/f'{engine}-{name}-build.png'),full_page=True)
        p.locator('#play').click()
        bounds=p.locator('#pause').bounding_box();rec(f'{engine} {name} essential play controls in viewport',bounds and 0<=bounds['y'] and bounds['y']+bounds['height']<=h+1,bounds)
        p.locator('#pause').hover()
        contrast=p.locator('#pause').evaluate('''e=>{const s=getComputedStyle(e),lum=c=>{const v=c.match(/[\\d.]+/g).slice(0,3).map(n=>{n=Number(n)/255;return n<=.04045?n/12.92:((n+.055)/1.055)**2.4});return v[0]*.2126+v[1]*.7152+v[2]*.0722},a=lum(s.color),b=lum(s.backgroundColor);return (Math.max(a,b)+.05)/(Math.min(a,b)+.05)}''')
        rec(f'{engine} {name} hovered Pause text contrast',contrast>=4.5,round(contrast,2))
        p.locator('#pause').click();before=snap(p)['simulation'];p.wait_for_timeout(100)
        rec(f'{engine} {name} pause freezes state',snap(p)['simulation']==before)
        p.screenshot(path=str(SHOT/f'{engine}-{name}-paused.png'),full_page=True)
        p.locator('#play').click();rec(f'{engine} {name} return to building preserves pieces',len(snap(p)['objects'])==5)
        rec(f'{engine} {name} clean scripts and assets',not errors,errors);c.close()

    # A fixture is seeded once so reload can expose accidental storage mutations.
    keep={'kittyarcade-kitty-builder-playground-v1':'{"version":1,"objects":[{"id":"p1","type":"block","x":160,"y":400,"flip":false}]}','kittyarcade-stickers':'{"tower-ten":{"at":123,"title":"Tower Ten"}}','kitty-racing':'{"cat":"orange","races":17,"garage":{"keep":true}}','kittyarcade-kitty-tower-best-little':'25'}
    init='if(!sessionStorage.fixture){'+''.join('localStorage.setItem('+json.dumps(k)+','+json.dumps(v)+');' for k,v in keep.items())+'sessionStorage.fixture="1";}'
    c,p,errors=open_page(b,init=init)
    p.locator('[data-piece=block]').click();tap(p,1.5,1.5,touch=True)
    rec(engine+' touch previews without committing',len(snap(p)['objects'])==5 and snap(p)['ghost']['x']==1)
    p.locator('#place').click();rec(engine+' explicit Place adds a block',len(snap(p)['objects'])==6)
    p.locator('#undo').click();rec(engine+' undo returns to example',len(snap(p)['objects'])==5)
    p.locator('#redo').click();rec(engine+' redo restores block',len(snap(p)['objects'])==6)
    p.locator('#select').click()
    a=point(p,1.5,1.5,1);p.mouse.move(a['x'],a['y']);p.mouse.down();p.mouse.move(a['x']+10,a['y']+10,steps=3)
    p.locator('#garden').dispatch_event('pointercancel',{'pointerId':1,'isPrimary':True});p.mouse.up()
    rec(engine+' cancelled pickup restores selection and buttons',snap(p)['selected']=='' and snap(p)['ghost'] is None and p.locator('#remove').is_disabled())
    tap(p,1.5,1.5,1,touch=True)
    ident=snap(p)['selected'];rec(engine+' touch selects top face',bool(ident) and ident not in ['i1','i2','i3','i4','i5'])
    a=point(p,1.5,1.5,1);target=point(p,2.5,1.5,1)
    p.mouse.move(a['x'],a['y']);p.mouse.down();p.mouse.move(target['x'],target['y'],steps=8);p.mouse.up()
    rec(engine+' raised drag previews without changing garden',snap(p)['ghost']['x']==2 and next(o for o in snap(p)['objects'] if o['id']==ident)['x']==1)
    p.locator('#place').click();moved=next(o for o in snap(p)['objects'] if o['id']==ident)
    rec(engine+' raised drag retains finger offset',moved['x']==2 and moved['y']==1,moved)
    p.locator('#garden').focus();p.keyboard.press('ArrowDown')
    rec(engine+' keyboard adjustment is only a preview',snap(p)['ghost']['y']==2 and next(o for o in snap(p)['objects'] if o['id']==ident)['y']==1)
    p.keyboard.press('Enter')
    rec(engine+' keyboard moves selected piece in depth',next(o for o in snap(p)['objects'] if o['id']==ident)['y']==2)
    p.keyboard.press('r');rec(engine+' symmetric blocks need no orientation',next(o for o in snap(p)['objects'] if o['id']==ident)['rot']==0 and p.locator('#turn').is_disabled())
    p.locator('#pieces').select_option('i5');p.locator('#garden').focus();p.keyboard.press('r')
    rec(engine+' turning a ramp previews its direction',snap(p)['ghost']['rot']==2 and next(o for o in snap(p)['objects'] if o['id']=='i5')['rot']==1)
    p.keyboard.press('Enter');rec(engine+' keyboard confirms ramp orientation',next(o for o in snap(p)['objects'] if o['id']=='i5')['rot']==2)
    p.keyboard.press('Control+z');rec(engine+' keyboard undo restores ramp direction',next(o for o in snap(p)['objects'] if o['id']=='i5')['rot']==1)
    p.locator('#pieces').select_option(ident);p.locator('#place').click()
    a=point(p,2.5,2.5,1);target=point(p,3.5,2.5,1);before=snap(p)['objects']
    p.mouse.move(a['x'],a['y']);p.mouse.down();p.mouse.move(target['x'],target['y'],steps=5)
    p.locator('#garden').dispatch_event('pointercancel',{'pointerId':1,'isPrimary':True});p.mouse.up()
    rec(engine+' cancelled drag leaves construction intact',snap(p)['objects']==before and snap(p)['ghost'] is None)
    p.locator('#pieces').select_option('i2');p.locator('#remove').click()
    rec(engine+' bridge support cannot be removed',len(snap(p)['objects'])==6 and 'block or platform at each end' in p.locator('#hint').inner_text())
    p.locator('[data-piece=bridge]').click();before=snap(p)['objects'];tap(p,.5,.5,touch=True)
    rec(engine+' unsupported placement cannot be committed',snap(p)['objects']==before and p.locator('#place').is_disabled())
    p.locator('#cancel').click()
    p.locator('[data-piece=ramp]').click();before=snap(p)['objects']
    rec(engine+' ramp explains low paw and high flag',all(word in p.locator('#toolNote').inner_text() for word in ['Paw','low','Flag','high']))
    for rot in range(4):
        p.locator('#turn').click();rec(engine+f' ramp orientation {rot+1} previews without moving pieces',snap(p)['ghost']['rot']==(rot+1)%4 and snap(p)['objects']==before)
    p.screenshot(path=str(SHOT/f'{engine}-phone-orientation.png'),full_page=True);p.locator('#cancel').click()
    # Screen-relative nudges and camera gestures must never mutate the stored construction.
    p.locator('[data-piece=block]').click();tap(p,1.5,1.5,touch=True)
    p.locator('#viewRight').click();before=snap(p);p.locator('[data-nudge="1,0"]').click();after=snap(p)
    rec(engine+' nudge follows rotated camera',after['ghost']['x']==before['ghost']['x'] and after['ghost']['y']==before['ghost']['y']-1 and after['objects']==before['objects'])
    p.locator('#zoomIn').click();rec(engine+' zoom enlarges garden',snap(p)['camera']['zoom']>1)
    p.locator('#look').click();camera=snap(p)['camera'];box=p.locator('#garden').bounding_box();a={'x':box['x']+box['width']/2,'y':box['y']+box['height']/2};p.mouse.move(a['x'],a['y']);p.mouse.down();p.mouse.move(a['x']+40,a['y']+25,steps=5);p.mouse.up()
    rec(engine+' Look drags view without editing pieces or preview',abs(snap(p)['camera']['panX']-camera['panX']-40)<1 and snap(p)['objects']==before['objects'] and snap(p)['ghost']==after['ghost'])
    a=point(p,3.5,2.5);rec(engine+' zoomed and panned projection remains accurate',p.evaluate('a=>KittyIsometric.cell(a.x,a.y)',a)=={'x':3,'y':2})
    p.locator('#look').click();p.locator('#cancel').click();p.locator('#fit').click()
    rec(engine+' Fit restores original camera',snap(p)['camera']=={'turn':0,'zoom':1,'panX':0,'panY':0})
    p.locator('#save').click();saved=p.evaluate('k=>localStorage.getItem(k)',KEY)
    rec(engine+' save uses isolated versioned namespace',json.loads(saved)['version']==5 and len(json.loads(saved)['objects'])==6)
    rec(engine+' version 1 backup keeps the exact original saved bytes',p.evaluate('k=>localStorage.getItem(k)',BACKUP)==LEGACY)
    p.reload();rec(engine+' save survives reload',len(snap(p)['objects'])==6)
    rec(engine+' existing creations and progress untouched',all(p.evaluate('k=>localStorage.getItem(k)',k)==v for k,v in keep.items()))
    rec(engine+' Home link returns to All',p.locator('.home-link').get_attribute('href')=='../index.html')
    p.locator('#new').click();p.locator('#example').click();p.locator('#play').click()
    p.wait_for_function('KittyIsometric.snapshot().simulation.metrics.maxHeight===3',timeout=25000)
    rec(engine+' natural play climbs to the third story',snap(p)['simulation']['metrics']['maxHeight']==3)
    p.screenshot(path=str(SHOT/f'{engine}-phone-play.png'))
    p.keyboard.press('p');rec(engine+' P pauses from focused play button',snap(p)['simulation']['paused'])
    p.set_viewport_size({'width':844,'height':390});p.wait_for_timeout(100);before=snap(p)['simulation'];p.wait_for_timeout(100)
    rec(engine+' paused rotation preserves simulation',snap(p)['simulation']==before)
    p.locator('#pause').click();p.evaluate("window.dispatchEvent(new Event('blur'))")
    rec(engine+' window blur automatically pauses',snap(p)['simulation']['paused'])
    before=snap(p)['simulation'];p.locator('#viewRight').click();p.locator('#zoomIn').click();rec(engine+' camera controls preserve paused simulation',snap(p)['simulation']==before)
    p.locator('#pause').click();p.evaluate("Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'))")
    rec(engine+' hidden page automatically pauses',snap(p)['simulation']['paused'])
    p.evaluate("delete document.hidden")
    p.locator('#play').click();before=snap(p)['objects'];p.locator('#new').click();p.locator('#empty').click();rec(engine+' empty garden works',not snap(p)['objects'])
    p.locator('#undo').click();rec(engine+' new garden is undoable',snap(p)['objects']==before)
    p.locator('#new').click();p.locator('#restore').click();rec(engine+' earlier garden can be restored without overwriting the current save',snap(p)['objects']==canon(json.loads(LEGACY)['objects']) and p.evaluate('k=>localStorage.getItem(k)',KEY)==saved);p.locator('#undo').click()
    p.locator('#play').click();p.locator('#help').click();rec(engine+' help pauses exploration',snap(p)['simulation']['paused'] and p.locator('#dialog').is_visible());p.locator('#close').click()
    rec(engine+' interaction checks have no errors',not errors,errors);c.close()

    c,p,errors=open_page(b,init='localStorage.setItem('+json.dumps(KEY)+',\'{"version":9,"objects":[]}\');')
    p.locator('#save').click();rec(engine+' future save requires explicit replacement',p.locator('#confirm').is_visible() and json.loads(p.evaluate('k=>localStorage.getItem(k)',KEY))['version']==9)
    p.locator('#close').click();p.locator('#save').click();p.locator('#confirm').click();rec(engine+' confirmed replacement only updates experiment',json.loads(p.evaluate('k=>localStorage.getItem(k)',KEY))['version']==5);c.close()
    c,p,errors=open_page(b,init='localStorage.setItem('+json.dumps(KEY)+',"broken save");')
    rec(engine+' corrupt experiment falls back with a visible notice',len(snap(p)['objects'])==36 and 'could not be read' in p.locator('#saveState').inner_text() and not errors);c.close()
    c,p,errors=open_page(b,init="Object.defineProperty(Storage.prototype,'setItem',{value(){throw new DOMException('blocked','SecurityError')}})")
    p.locator('#save').click();rec(engine+' unavailable storage allows play',snap(p)['storageBlocked']);p.locator('#play').click();rec(engine+' unavailable storage does not break simulation',bool(snap(p)['simulation']) and not errors);c.close()

def capture_demo(b):
    c=b.new_context(viewport={'width':1280,'height':900},has_touch=True,record_video_dir=str(SHOT/'video'),record_video_size={'width':1280,'height':900},reduced_motion='no-preference')
    c.add_init_script("localStorage.setItem('kittyArcadeMuted','1')")
    p=c.new_page();p.goto(BASE+'/kitty-builder-isometric/',wait_until='networkidle');video=p.video
    objects=p.evaluate("""()=>{const M=IsoBuilder,o=M.expansionExample().map(p=>({...p,z:0})).concat(M.staircase({x:2,y:10,rot:0}));let id=20;const add=(type,x,y,z=0)=>o.push({id:'i'+id++,type,x,y,z,rot:0});add('slide',4,5);add('trampoline',6,8);add('flowers',7,6);add('flowers',9,8);add('yarn',3,4);add('yarn',7,10,3);return o;}""")
    assert not p.evaluate('o=>IsoBuilder.validate(o)',objects)
    p.evaluate('(o)=>localStorage.setItem("kittyarcade-kitty-builder-isometric-v1",JSON.stringify({version:5,objects:o}))',objects);p.reload();p.wait_for_timeout(400);p.screenshot(path=str(SHOT/'garden-desktop-build.png'),full_page=True)
    p.locator('[data-piece=yarn]').click();p.locator('#fit').click();tap(p,11.5,5.5,1,touch=True);p.screenshot(path=str(SHOT/'garden-desktop-yarn.png'),full_page=True);p.locator('#place').click();p.locator('#save').click();p.wait_for_timeout(500)
    p.locator('#hunt').click();p.mouse.move(5,5);p.wait_for_timeout(500);p.locator('#helpPip').click();p.wait_for_function('KittyIsometric.snapshot().simulation.cat.state==="idle" && KittyIsometric.snapshot().simulation.metrics.yarn===1',timeout=12000);p.wait_for_timeout(400);p.screenshot(path=str(SHOT/'garden-desktop-fading.png'));p.wait_for_timeout(700)
    p.locator('#viewRight').click();p.wait_for_timeout(600);p.locator('#viewLeft').click();p.wait_for_timeout(600);p.locator('#helpPip').click();p.wait_for_timeout(4500);p.screenshot(path=str(SHOT/'garden-desktop-adventure.png'));p.wait_for_timeout(500);c.close();video.save_as(str(SHOT/'garden-demo.webm'))
    seed='if(!sessionStorage.reviewSeed){localStorage.setItem('+json.dumps(KEY)+','+json.dumps(json.dumps({'version':5,'objects':objects}))+');sessionStorage.reviewSeed="1";}'
    c,p,errors=open_page(b,390,844,legacy=False,modern=True,init=seed)
    p.screenshot(path=str(SHOT/'garden-phone-build.png'),full_page=True);p.locator('#pieces').select_option('i25');p.screenshot(path=str(SHOT/'garden-phone-roof.png'),full_page=True);p.locator('#cancel').click();p.locator('#hunt').click();p.locator('#helpPip').click();p.wait_for_function('KittyIsometric.snapshot().simulation.cat.state==="idle" && KittyIsometric.snapshot().simulation.metrics.yarn===1',timeout=12000);p.screenshot(path=str(SHOT/'garden-phone-fading.png'));p.set_viewport_size({'width':844,'height':390});p.wait_for_timeout(150);p.screenshot(path=str(SHOT/'garden-landscape.png'));p.set_viewport_size({'width':768,'height':1024});p.wait_for_timeout(150);p.screenshot(path=str(SHOT/'garden-tablet.png'));assert not errors,errors;c.close()

def run_expansion(b,engine):
    for label,w,h in [('small',375,667),('phone',390,844),('large-phone',430,932),('landscape',844,390),('small-landscape',667,375),('tablet',768,1024),('tablet-landscape',1024,768),('desktop',1440,1000)]:
        c,p,errors=open_page(b,w,h,legacy=False);initial=snap(p)['objects']
        rec(f'{engine} expanded {label} full example uses seven piece types',len(initial)==14 and len({o['type'] for o in initial})==7)
        rec(f'{engine} expanded {label} no horizontal overflow',p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'))
        rec(f'{engine} expanded {label} no automatic save migration',p.evaluate('k=>localStorage.getItem(k)',KEY)==EXPANDED)
        p.screenshot(path=str(SHOT/f'{engine}-expanded-{label}-overview.png'),full_page=True)
        p.locator('#pieces').select_option('i7')
        rec(f'{engine} expanded {label} platform orientation is symmetric',p.locator('#turn').is_disabled())
        for turn in range(4):
            center=point(p,11,5,1);box=p.locator('#garden').bounding_box()
            rec(f'{engine} expanded {label} view {turn} selected platform stays visible',box['x']<=center['x']<=box['x']+box['width'] and box['y']<=center['y']<=box['y']+box['height'])
            for x,y in [(0,0),(11,0),(0,11),(11,11)]:
                a=point(p,x+.5,y+.5);assert p.evaluate('a=>KittyIsometric.cell(a.x,a.y)',a)=={'x':x,'y':y}
            p.locator('#viewRight').click()
        p.locator('#focus').click();p.screenshot(path=str(SHOT/f'{engine}-expanded-{label}-platform.png'),full_page=True)
        rec(f'{engine} expanded {label} camera preserves the construction',snap(p)['objects']==initial and not snap(p)['dirty'])
        p.locator('#cancel').click();p.locator('#play').click()
        rec(f'{engine} expanded {label} starts with camera following Pip',snap(p)['following'] and snap(p)['camera']['zoom']>=2)
        p.locator('#pause').click();state=snap(p)['simulation'];p.locator('#viewRight').click();p.locator('#zoomIn').click();p.locator('#focus').click()
        rec(f'{engine} expanded {label} paused camera controls freeze the simulation',snap(p)['simulation']==state)
        rec(f'{engine} expanded {label} clean scripts and assets',not errors,errors);c.close()

    c,p,errors=open_page(b,legacy=False)
    p.locator('#pieces').select_option('i6');p.locator('#remove').click();p.locator('[data-piece=longbridge]').click()
    rec(engine+' long bridge finds a valid four-diamond span',snap(p)['ghost']['x']==6 and snap(p)['ghost']['y']==4 and p.locator('#place').is_enabled())
    p.locator('#place').click();p.locator('#pieces').select_option('i7');before=snap(p)['objects'];p.locator('#remove').click()
    rec(engine+' dependent long bridge protects platform supports',snap(p)['objects']==before and 'platform at each end' in p.locator('#hint').inner_text())
    p.locator('#cancel').click()
    for kind in ['platform','flowers','tree']:
        p.locator('[data-piece='+kind+']').click();before=len(snap(p)['objects']);p.locator('#place').click()
        rec(engine+' '+kind+' can be previewed and placed',len(snap(p)['objects'])==before+1)
    p.locator('#save').click();saved=p.evaluate('k=>localStorage.getItem(k)',KEY);p.reload()
    rec(engine+' expanded save round trip preserves every piece',snap(p)['objects']==json.loads(saved)['objects'] and json.loads(saved)['version']==5)
    p.locator('#play').click();p.wait_for_function('KittyIsometric.snapshot().simulation.metrics.lookouts>0',timeout=18000)
    rec(engine+' Pip traverses long bridges to a raised platform',snap(p)['simulation']['metrics']['bridges']>=6 and snap(p)['simulation']['metrics']['maxHeight']==1)
    box=p.locator('#garden').bounding_box();cat=snap(p)['simulation']['cat'];a=point(p,cat['x'],cat['y'],cat['z'])
    rec(engine+' follow camera keeps the far lookout visible',box['x']<=a['x']<=box['x']+box['width'] and box['y']<=a['y']<=box['y']+box['height'])
    p.screenshot(path=str(SHOT/f'{engine}-expanded-lookout.png'))
    p.locator('#play').click();p.locator('#new').click();p.locator('#empty').click();p.locator('[data-piece=flowers]').click();p.locator('#fit').click();tap(p,11.5,11.5,touch=True);p.locator('#place').click()
    rec(engine+' far garden corner accepts a real touch placement',snap(p)['objects'][0]['x']==11 and snap(p)['objects'][0]['y']==11)
    p.locator('#pieces').select_option(snap(p)['objects'][0]['id']);p.locator('#focus').click();a=point(p,11.5,11.5);box=p.locator('#garden').bounding_box()
    rec(engine+' far corner is reachable with Find and 4x zoom',box['x']<a['x']<box['x']+box['width'] and box['y']<a['y']<box['y']+box['height'])
    for _ in range(5):
        if p.locator('#zoomIn').is_enabled():p.locator('#zoomIn').click()
    rec(engine+' zoom reaches a bounded 4x',snap(p)['camera']['zoom']==4)
    rec(engine+' expansion interaction checks have no errors',not errors,errors);c.close()

    c,p,errors=open_page(b,init="const nativeSet=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='"+BACKUP+"')throw new DOMException('full','QuotaExceededError');return nativeSet.call(this,k,v)}")
    p.locator('#save').click();rec(engine+' failed legacy backup preserves the primary saved garden',p.evaluate('k=>localStorage.getItem(k)',KEY)==LEGACY and snap(p)['storageBlocked']);c.close()
    objects=[]
    for y in range(12):
        for x in range(12):
            if (x,y) not in [(0,4),(4,1)] and len(objects)<72:objects.append({'id':'i'+str(len(objects)+1),'type':'flowers','x':x,'y':y,'rot':0})
    c,p,errors=open_page(b,legacy=False,init='localStorage.setItem('+json.dumps(KEY)+','+json.dumps(json.dumps({'version':2,'objects':objects}))+');')
    rec(engine+' full 72-piece garden loads',len(snap(p)['objects'])==72)
    p.locator('[data-sfx-toggle]').click();rec(engine+' expanded game reuses shared sound preference',p.evaluate("localStorage.getItem('kittyArcadeMuted')")=='1')
    p.locator('#play').click();p.wait_for_timeout(300)
    for _ in range(3):p.locator('#viewRight').click();p.locator('#zoomIn').click();p.wait_for_timeout(100)
    state=snap(p);rec(engine+' full garden play progresses with a bounded render cache',state['simulation']['time']>0 and 0<state['renderCache']['bytes']<=20*1024*1024,state['renderCache'])
    p.locator('#play').click();rec(engine+' returning to Build releases play bitmaps',snap(p)['renderCache']['bytes']==0)
    rec(engine+' full garden has no console or asset errors',not errors,errors);c.close()

def run_stories(b,engine):
    for label,w,h in [('small',375,667),('phone',390,844),('large-phone',430,932),('landscape',844,390),('small-landscape',667,375),('tablet',768,1024),('tablet-landscape',1024,768),('desktop',1440,1000)]:
        c,p,errors=open_page(b,w,h,legacy=False,modern=True);p.locator('#new').click();p.locator('#example').click();original=snap(p)['objects']
        rec(f'{engine} stories {label} complete supported example',len(original)==36 and {o['z'] for o in original}=={0,1,2})
        rec(f'{engine} stories {label} no automatic save',p.evaluate('k=>localStorage.getItem(k)',KEY) is None)
        rec(f'{engine} stories {label} no horizontal overflow',p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'))
        p.screenshot(path=str(SHOT/f'{engine}-stories-{label}-overview.png'),full_page=True)
        p.locator('#pieces').select_option('i26');p.locator('#cancel').click();p.locator('[data-level="0"]').click()
        a=point(p,7.5,10.5,1);hit=p.evaluate('a=>KittyIsometric.pick(a.x,a.y)',a)
        rec(f'{engine} stories {label} faded upper blocks do not intercept picking',hit and hit['id']=='i24',hit)
        p.screenshot(path=str(SHOT/f'{engine}-stories-{label}-cutaway.png'),full_page=True)
        p.locator('#allFloors').click();p.locator('#pieces').select_option('i26')
        a=point(p,7.5,10.5,3);hit=p.evaluate('a=>KittyIsometric.pick(a.x,a.y)',a)
        rec(f'{engine} stories {label} upper roof picks the correct block',hit and hit['id']=='i26',hit)
        for turn in range(4):
            a=point(p,7.5,10.5,3);hit=p.evaluate('a=>KittyIsometric.pick(a.x,a.y)',a)
            rec(f'{engine} stories {label} view {turn} third-story picking',hit and hit['id']=='i26',hit)
            p.locator('#viewRight').click()
        for z in [0,1,2]:
            for x,y in [(0,0),(11,0),(0,11),(11,11)]:
                a=point(p,x+.5,y+.5,z);assert p.evaluate('a=>KittyIsometric.cell(a.x,a.y,a.z)',{**a,'z':z})=={'x':x,'y':y}
        p.locator('#cancel').click();p.locator('[data-piece=block]').click();p.locator('[data-level="1"]').click()
        rec(f'{engine} stories {label} unsupported height remains a draft',snap(p)['objects']==original and snap(p)['ghost']['z']==1 and p.locator('#place').is_disabled())
        box=p.locator('#place').bounding_box();rec(f'{engine} stories {label} floor/preview controls fit',box and 0<=box['y'] and box['y']+box['height']<=h+1,box)
        p.locator('#cancel').click();p.locator('#play').click()
        rec(f'{engine} stories {label} Play hides floor editing',not p.locator('.floor-controls').is_visible())
        p.locator('#pause').click();before=snap(p)['simulation'];p.locator('#viewRight').click();p.locator('#zoomIn').click();rec(f'{engine} stories {label} camera preserves paused height',snap(p)['simulation']==before)
        rec(f'{engine} stories {label} clean scripts/assets',not errors,errors);c.close()

    c,p,errors=open_page(b,legacy=False,modern=True,init='if(!sessionStorage.stackSeed){localStorage.setItem('+json.dumps(KEY)+',\'{"version":3,"objects":[]}\');sessionStorage.stackSeed="1";}')
    p.locator('[data-piece=block]').click();root=snap(p)['ghost'];x,y=root['x'],root['y'];p.locator('#place').click()
    ids=[snap(p)['objects'][0]['id']]
    for z in [1,2]:
        p.locator('[data-piece=block]').click();tap(p,x+.5,y+.5,z,touch=True)
        rec(engine+f' roof tap previews story {z+1}',snap(p)['ghost']['z']==z and len(snap(p)['objects'])==z and p.locator('#place').is_enabled())
        p.locator('#place').click();ids.append(snap(p)['objects'][-1]['id'])
    rec(engine+' three cubes occupy the same footprint at distinct heights',[o['z'] for o in snap(p)['objects']]==[0,1,2] and len({(o['x'],o['y']) for o in snap(p)['objects']})==1)
    p.screenshot(path=str(SHOT/f'{engine}-stories-stack.png'),full_page=True)
    p.locator('[data-piece=block]').click();tap(p,x+.5,y+.5,3,touch=True)
    rec(engine+' fourth story is blocked without changing the creation',len(snap(p)['objects'])==3 and p.locator('#place').is_disabled() and 'three stories' in p.locator('#hint').inner_text())
    p.locator('#cancel').click();p.locator('#pieces').select_option(ids[0]);before=snap(p)['objects'];p.locator('#remove').click()
    rec(engine+' lower cube cannot be removed from under the stack',snap(p)['objects']==before)
    p.locator('#pieces').select_option(ids[2]);p.locator('#remove').click();p.locator('#undo').click();rec(engine+' Undo restores the full supported stack',snap(p)['objects']==before)
    p.locator('#save').click();saved=p.evaluate('k=>localStorage.getItem(k)',KEY);p.reload()
    rec(engine+' height save/reload round trip is exact',json.loads(saved)['version']==5 and snap(p)['objects']==json.loads(saved)['objects'])
    p.locator('#new').click();p.locator('#example').click();p.locator('#play').click()
    p.wait_for_function('KittyIsometric.snapshot().simulation.metrics.lookouts>0',timeout=25000)
    state=snap(p)['simulation'];rec(engine+' Pip reaches the third-story roof by ramps and bridge',state['cat']['z']==3 and state['metrics']['ramps']>=3 and state['metrics']['bridges']>=2)
    a=point(p,state['cat']['x'],state['cat']['y'],3);box=p.locator('#garden').bounding_box();rec(engine+' follow camera keeps the third story visible',box['x']<=a['x']<=box['x']+box['width'] and box['y']<=a['y']<=box['y']+box['height'])
    p.screenshot(path=str(SHOT/f'{engine}-stories-rooftop.png'))
    p.locator('#pause').click();state=snap(p)['simulation'];p.set_viewport_size({'width':844,'height':390});p.wait_for_timeout(100);rec(engine+' paused rotation retains third-story progress',snap(p)['simulation']==state);p.screenshot(path=str(SHOT/f'{engine}-stories-landscape-roof.png'))
    rec(engine+' stack interaction checks have no errors',not errors,errors);c.close()

    objects=[{'id':'i'+str((y-6)*24+(x-2)*3+z+1),'type':'block','x':x,'y':y,'rot':0,'z':z} for y in range(6,9) for x in range(2,10) for z in range(3)]
    c,p,errors=open_page(b,legacy=False,modern=True,init='localStorage.setItem('+json.dumps(KEY)+','+json.dumps(json.dumps({'version':3,'objects':objects}))+');')
    rec(engine+' full 72-piece three-story garden loads',len(snap(p)['objects'])==72)
    p.locator('#play').click();p.locator('#fit').click();p.wait_for_timeout(200)
    for _ in range(4):p.locator('#viewRight').click();p.locator('#zoomIn').click();p.wait_for_timeout(100)
    state=snap(p);rec(engine+' full three-story garden keeps the render cache bounded',state['simulation']['time']>0 and 0<state['renderCache']['bytes']<=20*1024*1024,state['renderCache'])
    p.locator('#play').click();rec(engine+' full three-story garden releases play bitmaps',snap(p)['renderCache']['bytes']==0)
    rec(engine+' full three-story garden has no console or asset errors',not errors,errors);c.close()

    c,p,errors=open_page(b,legacy=False);rec(engine+' version 2 loads all pieces at their original height',snap(p)['objects']==canon(json.loads(EXPANDED)['objects']) and p.evaluate('k=>localStorage.getItem(k)',KEY)==EXPANDED)
    p.locator('#save').click();rec(engine+' version 2 backup retains original bytes',p.evaluate('k=>localStorage.getItem(k)',BACKUP2)==EXPANDED)
    p.locator('#new').click();p.locator('#empty').click();p.locator('#save').click();saved=p.evaluate('k=>localStorage.getItem(k)',KEY);p.locator('#new').click();p.locator('#restoreExpansion').click()
    rec(engine+' earlier expanded garden restores without overwriting the current save',snap(p)['objects']==canon(json.loads(EXPANDED)['objects']) and p.evaluate('k=>localStorage.getItem(k)',KEY)==saved and p.evaluate('k=>localStorage.getItem(k)',BACKUP2)==EXPANDED);c.close()
    c,p,errors=open_page(b,legacy=False,init="const nativeSet=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='"+BACKUP2+"')throw new DOMException('full','QuotaExceededError');return nativeSet.call(this,k,v)}")
    p.locator('#save').click();rec(engine+' failed version 2 backup preserves the primary record',p.evaluate('k=>localStorage.getItem(k)',KEY)==EXPANDED and snap(p)['storageBlocked']);c.close()

def run_stairs_hunt(b,engine):
    for label,w,h in [('small',375,667),('phone',390,844),('large-phone',430,932),('landscape',844,390),('small-landscape',667,375),('tablet',768,1024),('tablet-landscape',1024,768),('desktop',1440,1000)]:
        c,p,errors=open_page(b,w,h,legacy=False,modern=True)
        p.locator('#new').click();p.locator('#empty').click();p.locator('[data-piece=stairs]').click();draft=snap(p)['ghost']
        rec(f'{engine} stairs {label} complete stamp is a preview',draft['type']=='stairs' and not snap(p)['objects'] and p.locator('#place').is_enabled())
        rec(f'{engine} stairs {label} palette has no overflow',p.evaluate('document.documentElement.scrollWidth<=innerWidth+1') and p.eval_on_selector('.tray','e=>e.scrollWidth<=e.clientWidth+1') if h>520 else p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'))
        box=p.locator('#place').bounding_box();rec(f'{engine} stairs {label} Place fits',box and 0<=box['y'] and box['y']+box['height']<=h+1,box)
        rec(f'{engine} stairs {label} controls remain at least 44px',p.eval_on_selector_all('button:not([hidden]),select','els=>els.filter(e=>e.getBoundingClientRect().width).every(e=>e.getBoundingClientRect().height>=43.5&&e.getBoundingClientRect().width>=43.5)'))
        p.screenshot(path=str(SHOT/f'{engine}-stairs-{label}-preview.png'),full_page=True)
        for rot in range(4):p.locator('#turn').click();assert not snap(p)['objects'] and snap(p)['ghost']['rot']==(draft['rot']+rot+1)%4
        p.locator('#place').click();built=snap(p)['objects']
        rec(f'{engine} stairs {label} one Place adds all editable parts',len(built)==12 and {o['z'] for o in built}=={0,1,2} and {o['type'] for o in built}=={'block','ramp'})
        p.locator('#undo').click();rec(f'{engine} stairs {label} one Undo removes complete stamp',not snap(p)['objects']);p.locator('#redo').click()
        rec(f'{engine} stairs {label} Redo restores exact stamp',snap(p)['objects']==built)
        p.locator('#save').click();saved=p.evaluate('k=>localStorage.getItem(k)',KEY);p.reload()
        rec(f'{engine} stairs {label} ordinary parts reload exactly',snap(p)['objects']==built and json.loads(saved)['version']==5)
        p.locator('#hunt').click()
        rec(f'{engine} hunt {label} starts without moving construction',snap(p)['simulation']['kind']=='hunt' and snap(p)['objects']==built and p.evaluate('k=>localStorage.getItem(k)',KEY)==saved)
        rec(f'{engine} hunt {label} essential controls fit',all((box:=p.locator(sel).bounding_box()) and 0<=box['y'] and box['y']+box['height']<=h+1 for sel in ['#pause','#helpPip','#fit']))
        rec(f'{engine} hunt {label} editing is hidden or disabled',not p.locator('.floor-controls').is_visible() and p.locator('#save').is_disabled())
        p.locator('#fit').click()
        for turn in range(4):
            targets=snap(p)['simulation']['pickups'];ok=True
            for i,target in enumerate(targets):
                a=p.evaluate('i=>KittyIsometric.yarnScreen(i)',i);ok=ok and p.evaluate('a=>KittyIsometric.destination(a.x,a.y)',a)==target['id']
            rec(f'{engine} hunt {label} view {turn} visible yarn centers pick correct height',ok)
            p.locator('#viewRight').click()
        p.locator('#helpPip').click();p.locator('#pause').click();state=snap(p)['simulation'];p.wait_for_timeout(100);p.locator('#viewRight').click()
        rec(f'{engine} hunt {label} paused camera keeps exact hunt state',snap(p)['simulation']==state and p.locator('#helpPip').is_disabled())
        p.locator('#play').click();p.locator('#play').click()
        rec(f'{engine} hunt {label} original automatic exploration remains',snap(p)['simulation'].get('kind') is None and snap(p)['objects']==built)
        rec(f'{engine} stairs hunt {label} clean scripts/assets',not errors,errors);c.close()

    c,p,errors=open_page(b,legacy=False,modern=True)
    p.locator('#new').click();p.locator('#empty').click();p.locator('[data-piece=stairs]').click();p.locator('#fit').click();tap(p,11.5,11.5,touch=True)
    rec(engine+' invalid staircase stays entirely unplaced',p.locator('#place').is_disabled() and not snap(p)['objects'])
    p.locator('#cancel').click();p.locator('#new').click();p.locator('#starter').click();before=snap(p)['objects'];p.locator('#save').click();saved=p.evaluate('k=>localStorage.getItem(k)',KEY)
    rec(engine+' gentle starter has one complete staircase',len(before)==12)
    p.screenshot(path=str(SHOT/f'{engine}-stairs-starter.png'),full_page=True)
    p.locator('#hunt').click();p.locator('#fit').click();state=snap(p)['simulation']
    rec(engine+' hunt places three yarn balls including the roof',len(state['pickups'])==3 and any(x['z']==3 for x in state['pickups']))
    p.screenshot(path=str(SHOT/f'{engine}-hunt-overview.png'))
    roof=next(x for x in state['pickups'] if x['z']==3);a=p.evaluate('i=>KittyIsometric.yarnScreen(i)',state['pickups'].index(roof));p.touchscreen.tap(a['x'],a['y'])
    rec(engine+' real touch on roof chooses its safe walking route',snap(p)['simulation']['goal']==roof['id'] and snap(p)['simulation']['cat']['state']=='walk')
    p.wait_for_function('KittyIsometric.snapshot().simulation.pickups.some(p=>p.z===3&&p.found)',timeout=40000)
    rec(engine+' controlled kitty climbs the three-story stairs',snap(p)['simulation']['metrics']['maxHeight']==3 and snap(p)['simulation']['metrics']['ramps']>=3)
    p.screenshot(path=str(SHOT/f'{engine}-hunt-rooftop.png'))
    for _ in range(5):
        if snap(p)['simulation']['completed']:break
        p.locator('#helpPip').click();p.wait_for_function("KittyIsometric.snapshot().simulation.cat.state!=='walk'",timeout=40000)
    state=snap(p)['simulation'];rec(engine+' Help Pip finishes all yarn and returns safely home',state['completed'] and state['metrics']['yarn']==3 and state['current']=='g:0:4')
    rec(engine+' hunt does not write saved creation or change any piece',snap(p)['objects']==before and p.evaluate('k=>localStorage.getItem(k)',KEY)==saved)
    rec(engine+' shared celebration runs on completing the hunt',p.evaluate('Boolean(window.__kittyLastCelebration)'))
    p.screenshot(path=str(SHOT/f'{engine}-hunt-complete.png'))
    p.locator('#helpPip').click();state=snap(p)['simulation'];rec(engine+' Again starts a fresh hunt in the same creation',not state['completed'] and state['metrics']['yarn']==0 and len(state['pickups'])==3 and snap(p)['objects']==before)
    rec(engine+' full adventure has no script/asset errors',not errors,errors);c.close()

    fixture=(Path(__file__).parent/'fixtures/kitty-builder-isometric-v3.json').read_text().strip()
    init='localStorage.setItem('+json.dumps(KEY)+','+json.dumps(fixture)+');'
    c,p,errors=open_page(b,legacy=False,modern=True,init=init);before=snap(p)['objects'];p.locator('#hunt').click();p.locator('#helpPip').click();p.locator('#play').click()
    rec(engine+' earlier version 3 layout and saved bytes remain unchanged',before==json.loads(fixture)['objects'] and snap(p)['objects']==before and p.evaluate('k=>localStorage.getItem(k)',KEY)==fixture);c.close()
    c,p,errors=open_page(b,legacy=False,modern=True);p.locator('#new').click();p.locator('#bridgeStarter').click();p.locator('#hunt').click();p.locator('#garden').focus();p.keyboard.press('ArrowRight')
    rec(engine+' keyboard walks to an adjacent connected diamond',snap(p)['simulation']['goal']=='p:i1:0')
    p.wait_for_function("KittyIsometric.snapshot().simulation.cat.state==='idle'",timeout=5000)
    rec(engine+' keyboard follows the adjacent ramp at its real height',snap(p)['simulation']['cat']['x']==1.5 and snap(p)['simulation']['cat']['y']==4.5 and snap(p)['simulation']['cat']['z']==.5)
    p.keyboard.press('Enter');rec(engine+' Enter on garden provides a guided route',snap(p)['simulation']['guided']);p.locator('#pause').click();state=snap(p)['simulation'];p.locator('#garden').focus();p.keyboard.press('ArrowDown')
    rec(engine+' paused keyboard cannot move the kitty',snap(p)['simulation']==state);c.close()
    walls=[{'id':'i'+str(i+1),'type':'block','x':x,'y':y,'z':0,'rot':0} for i,(x,y) in enumerate([(0,3),(0,5),(1,4)])]
    c,p,errors=open_page(b,legacy=False,modern=True,init='localStorage.setItem('+json.dumps(KEY)+','+json.dumps(json.dumps({'version':3,'objects':walls}))+');');p.locator('#hunt').click()
    rec(engine+' blocked gate offers building help without an impossible quest',not snap(p)['simulation']['pickups'] and not snap(p)['simulation']['completed'] and p.locator('#helpPip').is_disabled() and 'path' in p.locator('#huntProgress').inner_text());c.close()

def run_playground(b,engine):
    for label,w,h in [('small',375,667),('phone',390,844),('large-phone',430,932),('landscape',844,390),('small-landscape',667,375),('tablet',768,1024),('tablet-landscape',1024,768),('desktop',1440,1000)]:
        c,p,errors=open_page(b,w,h,legacy=False,modern=True)
        p.locator('#new').click();p.locator('#empty').click();p.locator('[data-piece=stairs]').click()
        for height in [1,2,3]:
            p.locator('[data-level="'+str(height-1)+'"]').click()
            rec(f'{engine} playground {label} stairs height {height} stays a draft',not snap(p)['objects'] and snap(p)['ghost']['stories']==height and p.locator('#place').is_enabled() and 'height' in p.locator('#floorLabel').inner_text())
            box=p.locator('#place').bounding_box();rec(f'{engine} playground {label} height {height} confirmation fits',box and 0<=box['y'] and box['y']+box['height']<=h+1,box)
        p.locator('[data-level="0"]').click();p.locator('#place').click()
        rec(f'{engine} playground {label} one-story stamp places two ordinary parts',len(snap(p)['objects'])==2 and all(o['z']==0 for o in snap(p)['objects']))
        p.locator('#undo').click();rec(f'{engine} playground {label} adjustable stamp undoes atomically',not snap(p)['objects']);p.locator('#redo').click()
        p.locator('#select').click();rec(f'{engine} playground {label} floor controls return to building height',p.locator('#floorLabel').inner_text()=='Build story')
        for kind in ['slide','trampoline']:
            p.locator('[data-piece='+kind+']').click();before=len(snap(p)['objects'])
            rec(f'{engine} playground {label} {kind} offers a valid preview',snap(p)['ghost']['type']==kind and p.locator('#place').is_enabled())
            p.locator('#place').click();rec(f'{engine} playground {label} {kind} confirms one complete toy',len(snap(p)['objects'])==before+1)
        rec(f'{engine} playground {label} palette does not overflow',p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'))
        rec(f'{engine} playground {label} controls stay at least 44px',p.eval_on_selector_all('button:not([hidden]),select','els=>els.filter(e=>e.getBoundingClientRect().width).every(e=>e.getBoundingClientRect().height>=43.5&&e.getBoundingClientRect().width>=43.5)'))
        p.locator('#fit').click();p.screenshot(path=str(SHOT/f'{engine}-playground-{label}-build.png'),full_page=True)
        p.locator('#save').click();saved=p.evaluate('k=>localStorage.getItem(k)',KEY);objects=snap(p)['objects'];p.reload()
        rec(f'{engine} playground {label} current version preserves new toys on reload',snap(p)['objects']==objects and json.loads(saved)['version']==5)
        p.locator('#play').click();p.locator('#pause').click();state=snap(p)['simulation']
        rec(f'{engine} playground {label} automatic exploration includes the slide',any(n.startswith('p:'+next(o['id'] for o in objects if o['type']=='slide')+':') for n in state['path']))
        for _ in range(4):p.locator('#viewRight').click()
        rec(f'{engine} playground {label} paused view never advances toys',snap(p)['simulation']==state)
        rec(f'{engine} playground {label} essential play controls fit',all((box:=p.locator(sel).bounding_box()) and box['y']>=0 and box['y']+box['height']<=h+1 for sel in ['#play','#pause','#fit']))
        p.locator('#play').click();p.locator('#hunt').click();p.locator('#fit').click()
        for turn in range(4):
            ok=True
            for toy in [o for o in objects if o['type'] in ['slide','trampoline']]:
                dx,dy=[(1,0),(0,1),(-1,0),(0,-1)][toy['rot']];x=toy['x']+.5+(dx if toy['type']=='slide' else 0);y=toy['y']+.5+(dy if toy['type']=='slide' else 0);z=toy['z']+(.5 if toy['type']=='slide' else .1)
                a=point(p,x,y,z);target=p.evaluate('a=>KittyIsometric.destination(a.x,a.y)',a);ok=ok and bool(target and target.startswith('p:'+toy['id']+':'))
            rec(f'{engine} playground {label} view {turn} both toy surfaces pick correctly',ok)
            p.locator('#viewRight').click()
        rec(f'{engine} playground {label} no assets or script errors',not errors,errors);c.close()

    c,p,errors=open_page(b,legacy=False,modern=True,motion='no-preference')
    p.locator('#new').click();p.locator('#playground').click();objects=snap(p)['objects'];rec(engine+' playground starter includes stairs and both new toys',len(objects)==4 and {o['type'] for o in objects}=={'ramp','block','slide','trampoline'})
    p.locator('#play').click();p.wait_for_function('KittyIsometric.snapshot().simulation.cat.state==="slide"',timeout=20000)
    rec(engine+' automatic kitty visibly slides down the chute',snap(p)['simulation']['cat']['z']>0)
    p.screenshot(path=str(SHOT/f'{engine}-playground-slide.png'))
    p.locator('#pause').click();sliding=snap(p)['simulation'];p.wait_for_timeout(100);p.locator('#viewRight').click()
    rec(engine+' mid-slide pause and camera turn preserve the complete state',snap(p)['simulation']==sliding)
    p.locator('#pause').click()
    p.wait_for_function('KittyIsometric.snapshot().simulation.activity?.type==="bounce" && KittyIsometric.snapshot().simulation.cat.lift>.5',timeout=20000)
    p.locator('#pause').click();state=snap(p)['simulation'];p.wait_for_timeout(150)
    rec(engine+' pause freezes the kitty in mid-bounce',snap(p)['simulation']==state and state['cat']['lift']>.5)
    p.screenshot(path=str(SHOT/f'{engine}-playground-bounce.png'))
    p.set_viewport_size({'width':844,'height':390});p.wait_for_timeout(100);rec(engine+' landscape rotation preserves the exact bounce state',snap(p)['simulation']==state)
    p.screenshot(path=str(SHOT/f'{engine}-playground-landscape.png'))
    p.locator('#pause').click();p.wait_for_function('!KittyIsometric.snapshot().simulation.activity',timeout=3000)
    rec(engine+' trampoline lands without moving construction',snap(p)['simulation']['cat']['lift']==0 and snap(p)['objects']==objects)
    p.locator('#play').click();p.set_viewport_size({'width':390,'height':844});p.locator('#hunt').click();p.locator('#fit').click()
    tap(p,5.5,4.5,.5,touch=True)
    rec(engine+' real touch on chute plans the complete ladder and slide',all(x in snap(p)['simulation']['path'] for x in ['p:i1:0','p:i1:1','g:6:4']))
    p.wait_for_function('KittyIsometric.snapshot().simulation.metrics.slides>0',timeout=20000);p.wait_for_function('KittyIsometric.snapshot().simulation.cat.state==="idle"',timeout=5000)
    p.locator('#fit').click();tap(p,7.5,7.5,.1,touch=True)
    p.wait_for_function('KittyIsometric.snapshot().simulation.activity?.type==="bounce"',timeout=20000);p.locator('#pause').click();before=snap(p)['simulation'];p.set_viewport_size({'width':1440,'height':1000});p.wait_for_timeout(100)
    rec(engine+' controlled bounce also freezes exactly across desktop resize',snap(p)['simulation']==before)
    p.locator('#pause').click();p.wait_for_function('KittyIsometric.snapshot().simulation.cat.state==="idle"',timeout=3000)
    rec(engine+' controlled toy play returns safely to the pad',snap(p)['simulation']['cat']['z']==0 and snap(p)['simulation']['cat']['lift']==0)
    rec(engine+' real-time toy interactions have no console errors',not errors,errors);c.close()

    earlier=(Path(__file__).parent/'fixtures/kitty-builder-isometric-v3.json').read_text().strip()
    seed='if(!sessionStorage.v3Seed){localStorage.setItem('+json.dumps(KEY)+','+json.dumps(earlier)+');sessionStorage.v3Seed="1";}'
    c,p,errors=open_page(b,legacy=False,modern=True,init=seed)
    rec(engine+' existing version 3 loads untouched before upgrade',snap(p)['objects']==json.loads(earlier)['objects'] and p.evaluate('k=>localStorage.getItem(k)',KEY)==earlier)
    p.locator('#save').click();rec(engine+' current save retains exact version 3 backup',p.evaluate('k=>localStorage.getItem(k)',BACKUP3)==earlier and json.loads(p.evaluate('k=>localStorage.getItem(k)',KEY))['version']==5)
    p.locator('#new').click();p.locator('#empty').click();p.locator('#save').click();saved=p.evaluate('k=>localStorage.getItem(k)',KEY);p.locator('#new').click();p.locator('#restoreStairs').click()
    rec(engine+' previous stairs garden restores without overwriting current save',snap(p)['objects']==json.loads(earlier)['objects'] and p.evaluate('k=>localStorage.getItem(k)',KEY)==saved and p.evaluate('k=>localStorage.getItem(k)',BACKUP3)==earlier)
    p.locator('#undo').click();rec(engine+' old garden restoration remains undoable',not snap(p)['objects']);c.close()
    c,p,errors=open_page(b,legacy=False,modern=True,init=seed+"const nativeSet=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='"+BACKUP3+"')throw new DOMException('full','QuotaExceededError');return nativeSet.call(this,k,v)}")
    p.locator('#save').click();rec(engine+' failed version 3 backup preserves saved bytes',p.evaluate('k=>localStorage.getItem(k)',KEY)==earlier and snap(p)['storageBlocked']);c.close()


def run_garden(b,engine):
    # New yarn interactions use actual touch/camera controls, not injected editor changes.
    for label,w,h in [('small',375,667),('phone',390,844),('large-phone',430,932),('landscape',844,390),('small-landscape',667,375),('tablet',768,1024),('tablet-landscape',1024,768),('desktop',1440,1000)]:
        c,p,errors=open_page(b,w,h,legacy=False,modern=True)
        p.locator('#new').click();p.locator('#empty').click();p.locator('[data-piece=stairs]').click();p.locator('#fit').click();tap(p,2.5,7.5,touch=True);p.locator('#place').click()
        original=snap(p)['objects'];p.locator('[data-piece=yarn]').click()
        rec(f'{engine} garden {label} Yarn is a preview with four explicit floor choices',len(snap(p)['objects'])==12 and p.locator('#yarnRoof3').is_visible() and p.locator('#allFloors').is_hidden() and p.locator('[data-level="0"]').inner_text()=='Grass')
        p.locator('#fit').click();tap(p,7.5,7.5,3,touch=True)
        rec(f'{engine} garden {label} highest roof snaps without a fourth-story warning',snap(p)['ghost']['z']==3 and snap(p)['level']==3 and 'ROOF 3' in p.locator('#stageLabel').inner_text() and p.locator('#place').is_enabled(),snap(p)['ghost'])
        p.locator('#place').click();roof=next(o for o in snap(p)['objects'] if o['type']=='yarn');rec(f'{engine} garden {label} roof goal is reachable',snap(p)['yarn'][0]['ready'])
        p.locator('[data-piece=yarn]').click();p.locator('[data-level="0"]').click();p.locator('#fit').click();tap(p,1.5,3.5,touch=True);p.locator('#place').click();objects=snap(p)['objects']
        rec(f'{engine} garden {label} own hunt and surprise controls are clear',p.locator('#hunt').inner_text()=='Play my hunt' and p.locator('#randomHunt').is_visible() and len(snap(p)['yarn'])==2)
        p.locator('#save').click();saved=p.evaluate('k=>localStorage.getItem(k)',KEY);p.reload()
        rec(f'{engine} garden {label} markers and all prior blocks survive reload',snap(p)['objects']==objects and json.loads(saved)['version']==5 and snap(p)['objects'][:12]==original)
        p.locator('#hunt').click();state=snap(p)['simulation'];p.locator('#pause').click()
        rec(f'{engine} garden {label} hunt uses exactly the two placed goals',state['custom'] and len(state['pickups'])==2 and {(q['x'],q['y'],q['z']) for q in state['pickups']}=={(7,7,3),(1,3,0)})
        rec(f'{engine} garden {label} essential hunt controls and counters fit',all((box:=p.locator(sel).bounding_box()) and 0<=box['y'] and box['y']+box['height']<=h+1 for sel in ['#play','#pause','#fit','#helpPip','#yarnDots']) and p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'))
        rec(f'{engine} garden {label} pause and play leave storage unchanged',p.evaluate('k=>localStorage.getItem(k)',KEY)==saved)
        p.locator('#play').click();p.locator('#randomHunt').click();p.locator('#pause').click()
        rec(f'{engine} garden {label} Surprise retains a random three-goal adventure',not snap(p)['simulation']['custom'] and len(snap(p)['simulation']['pickups'])==3)
        p.locator('#play').click();p.locator('#pieces').select_option(roof['id']);p.locator('#remove').click();p.locator('#undo').click()
        rec(f'{engine} garden {label} remove and undo restore roof goal exactly',snap(p)['objects']==objects)
        rec(f'{engine} garden {label} target sizes and assets remain valid',p.eval_on_selector_all('button:not([hidden]),select','es=>es.filter(e=>e.getBoundingClientRect().width).every(e=>e.getBoundingClientRect().width>=43.5&&e.getBoundingClientRect().height>=43.5)') and not errors,errors);c.close()

    earlier=(Path(__file__).parent/'fixtures/kitty-builder-isometric-v4.json').read_text().strip();backup4='kittyarcade-kitty-builder-isometric-backup-v4'
    seed='if(!sessionStorage.v4Seed){localStorage.setItem('+json.dumps(KEY)+','+json.dumps(earlier)+');sessionStorage.v4Seed="1";}'
    c,p,errors=open_page(b,legacy=False,modern=True,init=seed)
    rec(engine+' garden version 4 load leaves exact bytes untouched',p.evaluate('k=>localStorage.getItem(k)',KEY)==earlier and snap(p)['objects']==json.loads(earlier)['objects'])
    p.locator('[data-piece=yarn]').click();p.locator('#fit').click();tap(p,1.5,3.5,touch=True);p.locator('#place').click();p.locator('#save').click();saved=p.evaluate('k=>localStorage.getItem(k)',KEY)
    rec(engine+' garden explicit version 5 save retains exact version 4 backup',p.evaluate('k=>localStorage.getItem(k)',backup4)==earlier and json.loads(saved)['version']==5)
    p.locator('#new').click();p.locator('#restorePlayground').click()
    rec(engine+' garden Restore earlier playground is an unsaved undoable edit',snap(p)['objects']==json.loads(earlier)['objects'] and p.evaluate('k=>localStorage.getItem(k)',KEY)==saved)
    p.locator('#undo').click();rec(engine+' garden undo restoration brings back the yarn',snap(p)['objects']==json.loads(saved)['objects']);c.close()
    c,p,errors=open_page(b,legacy=False,modern=True,init=seed+"const nativeSet=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='"+backup4+"')throw new DOMException('full','QuotaExceededError');return nativeSet.call(this,k,v)}")
    p.locator('#save').click();rec(engine+' garden failed version 4 backup keeps original bytes',snap(p)['storageBlocked'] and p.evaluate('k=>localStorage.getItem(k)',KEY)==earlier);c.close()

    unreachable={'version':5,'objects':[{'id':'i1','type':'block','x':5,'y':5,'rot':0,'z':0},{'id':'i2','type':'yarn','x':5,'y':5,'rot':0,'z':1}]}
    c,p,errors=open_page(b,legacy=False,modern=True,init='localStorage.setItem('+json.dumps(KEY)+','+json.dumps(json.dumps(unreachable))+');')
    before=snap(p)['objects'];p.locator('#hunt').click()
    rec(engine+' garden unreachable custom goal explains the missing path before play',snap(p)['simulation'] is None and p.locator('#dialog').is_visible() and 'path' in p.locator('#dialogTitle').inner_text() and snap(p)['objects']==before)
    p.locator('#close').click();p.locator('#randomHunt').click();rec(engine+' garden unreachable custom goal still permits Surprise hunt',not snap(p)['simulation']['custom']);c.close()

    # Real walking reaches a custom goal under a deck; no simulation state is injected.
    under={'version':5,'objects':[{'id':'i1','type':'platform','x':1,'y':4,'rot':0,'z':0},{'id':'i2','type':'yarn','x':1,'y':4,'rot':0,'z':0}]}
    c,p,errors=open_page(b,legacy=False,modern=True,motion='no-preference',init='if(!sessionStorage.underSeed){localStorage.setItem('+json.dumps(KEY)+','+json.dumps(json.dumps(under))+');sessionStorage.underSeed="1";}')
    p.locator('#hunt').click();p.locator('#helpPip').click();p.wait_for_function('KittyIsometric.snapshot().simulation.cat.state==="idle" && KittyIsometric.snapshot().simulation.metrics.yarn===1',timeout=6000)
    before=snap(p)['objects'];saved=p.evaluate('k=>localStorage.getItem(k)',KEY)
    for turn in range(4):
        p.wait_for_function('KittyIsometric.snapshot().fading.alphas.i1<=.2')
        rec(f'{engine} real Pip below deck stays visible in view {turn}','i1' in snap(p)['fading']['targets'])
        p.screenshot(path=str(SHOT/f'{engine}-garden-under-deck-{turn}.png'))
        p.locator('#viewRight').click()
    rec(engine+' real yarn counter marks the collected goal',p.locator('.yarn-token.found').count()==1)
    p.locator('#helpPip').click();p.wait_for_function('KittyIsometric.snapshot().simulation.completed',timeout=6000)
    rec(engine+' own hunt completes at home with markers and storage intact',snap(p)['objects']==before and p.evaluate('k=>localStorage.getItem(k)',KEY)==saved)
    p.locator('#helpPip').click();rec(engine+' Again starts the same custom hunt with fresh goals',snap(p)['simulation']['custom'] and not snap(p)['simulation']['pickups'][0]['found'])
    p.locator('#play').click();rec(engine+' returning to editing clears all automatic fading',snap(p)['fading']['targets']==[] and snap(p)['fading']['alphas']=={} and snap(p)['objects']==before)
    p.locator('#pieces').select_option('i2');p.locator('#garden').focus();p.keyboard.press('ArrowDown');p.keyboard.press('Enter');moved=next(o for o in snap(p)['objects'] if o['id']=='i2')
    rec(engine+' yarn can be moved using the existing preview and keyboard controls',moved['x']==1 and moved['y']==5);p.locator('#undo').click();rec(engine+' yarn move undo preserves its exact saved position',snap(p)['objects']==before)
    rec(engine+' real custom hunt and fading have no console errors',not errors,errors);c.close()

    # Isolated renderers make deterministic occlusion fixtures without teleporting the game kitty.
    c,p,errors=open_page(b,legacy=False,modern=True)
    fade=p.evaluate('''() => {
      const M=IsoBuilder,canvas=document.createElement('canvas');canvas.getBoundingClientRect=()=>({left:0,top:0,width:640,height:480});const r=new IsoArt.Renderer(canvas);r.resize();
      const view={selected:'',ghost:null,valid:true,allFloors:true,level:0,reduced:true};const results=[];
      for(let turn=0;turn<4;turn++){
        const world=M.fromView(6.5,5.5,turn),catWorld=M.fromView(5.5,5.5,turn),d=M.viewDelta(1,0,4-turn);
        for(const type of ['block','tree']){
          const objects=[{id:'i1',type,x:Math.floor(world.x),y:Math.floor(world.y),z:0,rot:0}],sim=new M.Hunt(objects,1);sim.cat={...sim.cat,x:catWorld.x,y:catWorld.y,z:0,dx:d.x,dy:d.y};sim.paused=true;
          r.setView({...r.camera,turn});r.draw(objects,sim,view);const faded=r.fadeTargets.has('i1')&&r.fades.get('i1')===.18;
          sim.cat={...sim.cat,x:1.5,y:1.5};r.draw(objects,sim,view);results.push({turn,type,faded,restored:r.fades.get('i1')===1});
        }
        const objects=[{id:'i2',type:'platform',x:5,y:5,z:0,rot:0}],sim=new M.Hunt(objects,1);sim.cat={...sim.cat,x:5.5,y:5.5,z:0};sim.paused=true;r.draw(objects,sim,view);const under=r.fadeTargets.has('i2');sim.cat.z=1;r.draw(objects,sim,view);results.push({turn,type:'deck',faded:under,restored:!r.fadeTargets.has('i2')&&r.fades.get('i2')===1});
      }
      r.draw([],null,view);return {results,cleared:r.fades.size===0&&r.fadeTargets.size===0,bytes:r.spriteBytes};
    }''')
    for result in fade['results']:rec(f"{engine} fading {result['type']} view {result['turn']} clears Pip and restores material",result['faded'] and result['restored'],result)
    rec(engine+' fading exits cleanly without an oversized bitmap cache',fade['cleared'] and fade['bytes']<=20*1024*1024)
    # Smooth opacity is tested separately from deterministic reduced-motion/paused states.
    smooth=p.evaluate('''async()=>{const M=IsoBuilder,canvas=document.createElement('canvas');canvas.getBoundingClientRect=()=>({left:0,top:0,width:640,height:480});const r=new IsoArt.Renderer(canvas);r.resize();const objects=[{id:'i1',type:'block',x:6,y:5,rot:0,z:0}],sim=new M.Hunt(objects,1),view={allFloors:true,level:0,reduced:false};sim.cat={...sim.cat,x:5.5,y:5.5,z:0,dx:1,dy:0};const before=JSON.stringify(sim.snapshot());r.draw(objects,sim,view);const a=r.fades.get('i1');await new Promise(resolve=>setTimeout(resolve,40));r.draw(objects,sim,view);const b=r.fades.get('i1');sim.cat.x=1.5;sim.cat.y=1.5;await new Promise(resolve=>setTimeout(resolve,40));r.draw(objects,sim,view);const c=r.fades.get('i1');return {a,b,c,modelUnchanged:before===JSON.stringify({...sim.snapshot(),cat:{...sim.cat,x:5.5,y:5.5}})};}''')
    rec(engine+' fading eases out and back without changing simulation',.18<smooth['b']<smooth['a']<1 and smooth['c']>smooth['b'] and smooth['modelUnchanged'],smooth)
    rec(engine+' garden renderer introduces no script or asset errors',not errors,errors);c.close()

selected_engine=os.environ.get('KITTY_ISO_ENGINE','both')
phases={'base':run,'expansion':run_expansion,'stories':run_stories,'stairs_hunt':run_stairs_hunt,'playground':run_playground,'garden':run_garden}
selected_phases=os.environ.get('KITTY_ISO_PHASES',','.join(phases)).split(',')
if selected_engine not in ('both','chromium','webkit') or any(name not in phases for name in selected_phases):
    raise ValueError('Choose KITTY_ISO_ENGINE=both/chromium/webkit and KITTY_ISO_PHASES from '+','.join(phases))
with sync_playwright() as p:
    for name,launch in [('chromium',lambda:launch_chromium(p)),('webkit',p.webkit.launch)]:
        if selected_engine not in ('both',name):continue
        b=launch()
        try:
            for phase in selected_phases:phases[phase](b,name)
            if name=='chromium' and os.environ.get('KITTY_ISO_CAPTURE_DEMO')=='1':capture_demo(b)
        finally:b.close()
print(f'{sum(results)}/{len(results)} checks passed',flush=True)
sys.exit(0 if all(results) else 1)
