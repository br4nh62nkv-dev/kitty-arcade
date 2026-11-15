"""Isometric experiment: real input, projection, traversal, saved-data isolation and lifecycle."""
import json
import sys
from playwright.sync_api import sync_playwright
from test_support import test_options, launch_chromium

BASE, SHOT = test_options('builder_iso')
KEY='kittyarcade-kitty-builder-isometric-v1'
results=[]
def rec(name,ok,detail=''):
    results.append(bool(ok));print(('OK ' if ok else 'FAIL ')+name+(' '+str(detail) if detail else ''),flush=True)
def snap(p):return p.evaluate('KittyIsometric.snapshot()')
def point(p,x,y,z=0):return p.evaluate('a=>KittyIsometric.screen(...a)',[x,y,z])
def tap(p,x,y,z=0,touch=False):
    a=point(p,x,y,z);(p.touchscreen.tap if touch else p.mouse.click)(a['x'],a['y'])
def open_page(b,w=390,h=844,init=None):
    c=b.new_context(viewport={'width':w,'height':h},has_touch=True,device_scale_factor=2,reduced_motion='reduce')
    if init:c.add_init_script(init)
    p=c.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.on('console',lambda m:errors.append(m.text) if m.type=='error' else None);p.on('response',lambda r:errors.append(str(r.status)+' '+r.url) if r.status>=400 else None)
    p.goto(BASE+'/kitty-builder-isometric/',wait_until='networkidle');return c,p,errors
def run(b,engine):
    for name,w,h in [('small',375,667),('phone',390,844),('large-phone',430,932),('landscape',844,390),('tablet',768,1024),('desktop',1440,1000)]:
        c,p,errors=open_page(b,w,h)
        rec(f'{engine} {name} no horizontal overflow',p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'))
        rec(f'{engine} {name} all controls at least 44px',p.eval_on_selector_all('button:not([hidden]),select','els=>els.filter(e=>e.getBoundingClientRect().width).every(e=>e.getBoundingClientRect().height>=43.5)'))
        rec(f'{engine} {name} known example loaded',len(snap(p)['objects'])==5)
        a=point(p,2.5,4.5,1)
        hit=p.evaluate('a=>KittyIsometric.pick(a.x,a.y)',a)
        rec(f'{engine} {name} raised top selects correct block',hit and hit['id']=='i2',hit)
        for x,y in [(0,0),(5,0),(0,5),(5,5),(2,2)]:
            a=point(p,x+.5,y+.5)
            rec(f'{engine} {name} inverse projection {x},{y}',p.evaluate('a=>KittyIsometric.cell(a.x,a.y)',a)=={'x':x,'y':y})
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
    rec(engine+' touch adds a block',len(snap(p)['objects'])==6)
    p.locator('#undo').click();rec(engine+' undo returns to example',len(snap(p)['objects'])==5)
    p.locator('#redo').click();rec(engine+' redo restores block',len(snap(p)['objects'])==6)
    p.locator('#select').click();tap(p,1.5,1.5,1,touch=True)
    ident=snap(p)['selected'];rec(engine+' touch selects top face',bool(ident) and ident not in ['i1','i2','i3','i4','i5'])
    a=point(p,1.5,1.5,1);target=point(p,2.5,1.5,1)
    p.mouse.move(a['x'],a['y']);p.mouse.down();p.mouse.move(target['x'],target['y'],steps=8);p.mouse.up()
    moved=next(o for o in snap(p)['objects'] if o['id']==ident)
    rec(engine+' raised drag retains finger offset',moved['x']==2 and moved['y']==1,moved)
    p.locator('#garden').focus();p.keyboard.press('ArrowDown')
    rec(engine+' keyboard moves selected piece in depth',next(o for o in snap(p)['objects'] if o['id']==ident)['y']==2)
    p.keyboard.press('r');rec(engine+' keyboard turns selected piece',next(o for o in snap(p)['objects'] if o['id']==ident)['rot']==1)
    p.keyboard.press('Control+z');rec(engine+' keyboard undo',next(o for o in snap(p)['objects'] if o['id']==ident)['rot']==0)
    a=point(p,2.5,2.5,1);target=point(p,3.5,2.5,1);before=snap(p)['objects']
    p.mouse.move(a['x'],a['y']);p.mouse.down();p.mouse.move(target['x'],target['y'],steps=5)
    p.locator('#garden').dispatch_event('pointercancel',{'pointerId':1,'isPrimary':True});p.mouse.up()
    rec(engine+' cancelled drag leaves construction intact',snap(p)['objects']==before and snap(p)['ghost'] is None)
    p.locator('#pieces').select_option('i2');p.locator('#remove').click()
    rec(engine+' bridge support cannot be removed',len(snap(p)['objects'])==6 and 'block at each end' in p.locator('#hint').inner_text())
    p.locator('[data-piece=bridge]').click();before=snap(p)['objects'];tap(p,.5,.5,touch=True)
    rec(engine+' unsupported placement leaves garden intact',snap(p)['objects']==before)
    p.locator('#save').click();saved=p.evaluate('k=>localStorage.getItem(k)',KEY)
    rec(engine+' save uses isolated versioned namespace',json.loads(saved)['version']==1 and len(json.loads(saved)['objects'])==6)
    p.reload();rec(engine+' save survives reload',len(snap(p)['objects'])==6)
    rec(engine+' existing creations and progress untouched',all(p.evaluate('k=>localStorage.getItem(k)',k)==v for k,v in keep.items()))
    rec(engine+' contextual Home link preserved',p.locator('.home-link').get_attribute('href')=='../index.html#create')
    p.locator('#new').click();p.locator('#example').click();p.locator('#play').click()
    p.wait_for_function('KittyIsometric.snapshot().simulation.metrics.bridges>0',timeout=10000)
    rec(engine+' natural play climbs and crosses bridge',snap(p)['simulation']['metrics']['maxHeight']==1)
    p.screenshot(path=str(SHOT/f'{engine}-phone-play.png'))
    p.keyboard.press('p');rec(engine+' P pauses from focused play button',snap(p)['simulation']['paused'])
    p.set_viewport_size({'width':844,'height':390});p.wait_for_timeout(100);before=snap(p)['simulation'];p.wait_for_timeout(100)
    rec(engine+' paused rotation preserves simulation',snap(p)['simulation']==before)
    p.locator('#pause').click();p.evaluate("window.dispatchEvent(new Event('blur'))")
    rec(engine+' window blur automatically pauses',snap(p)['simulation']['paused'])
    p.locator('#pause').click();p.evaluate("Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'))")
    rec(engine+' hidden page automatically pauses',snap(p)['simulation']['paused'])
    p.evaluate("delete document.hidden")
    p.locator('#play').click();p.locator('#new').click();p.locator('#empty').click();rec(engine+' empty garden works',not snap(p)['objects'])
    p.locator('#undo').click();rec(engine+' new garden is undoable',len(snap(p)['objects'])==5)
    p.locator('#play').click();p.locator('#help').click();rec(engine+' help pauses exploration',snap(p)['simulation']['paused'] and p.locator('#dialog').is_visible());p.locator('#close').click()
    rec(engine+' interaction checks have no errors',not errors,errors);c.close()

    c,p,errors=open_page(b,init='localStorage.setItem('+json.dumps(KEY)+',\'{"version":9,"objects":[]}\');')
    p.locator('#save').click();rec(engine+' future save requires explicit replacement',p.locator('#confirm').is_visible() and json.loads(p.evaluate('k=>localStorage.getItem(k)',KEY))['version']==9)
    p.locator('#close').click();p.locator('#save').click();p.locator('#confirm').click();rec(engine+' confirmed replacement only updates experiment',json.loads(p.evaluate('k=>localStorage.getItem(k)',KEY))['version']==1);c.close()
    c,p,errors=open_page(b,init='localStorage.setItem('+json.dumps(KEY)+',"broken save");')
    rec(engine+' corrupt experiment falls back with a visible notice',len(snap(p)['objects'])==5 and 'could not be read' in p.locator('#saveState').inner_text() and not errors);c.close()
    c,p,errors=open_page(b,init="Object.defineProperty(Storage.prototype,'setItem',{value(){throw new DOMException('blocked','SecurityError')}})")
    p.locator('#save').click();rec(engine+' unavailable storage allows play',snap(p)['storageBlocked']);p.locator('#play').click();rec(engine+' unavailable storage does not break simulation',bool(snap(p)['simulation']) and not errors);c.close()

with sync_playwright() as p:
    for name,launch in [('chromium',lambda:launch_chromium(p)),('webkit',p.webkit.launch)]:
        b=launch()
        try:run(b,name)
        finally:b.close()
print(f'{sum(results)}/{len(results)} checks passed',flush=True)
sys.exit(0 if all(results) else 1)
