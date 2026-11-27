"""Racing routes, real inputs, responsive layouts, preservation and natural finishes."""
import json,sys,time
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright
from test_support import test_options,launch_chromium
BASE,SHOT=test_options('racing_refresh');KEY='kitty-racing';ROUTE='kittyarcade-kitty-racing-route-v1';results=[]
SEED={'cat':'mango','world':'beach','sound':False,'skill':.45,'races':4,'extra':{'picture':'keep'},'outfit':{'hat':'crown','paint':'ocean','wheels':'stars','unknown':'keep'},'garage':{'version':4,'completed':4,'owned':['starter','zoom'],'selected':'zoom','upgrades':{'starter':{'engine':1,'tires':0,'weight':0,'spoiler':0},'zoom':{'engine':2,'tires':3,'weight':1,'spoiler':2,'unknown':'keep'},'future-car':{'special':7}},'cosmetics':['party','crown','ocean','stars'],'outfit':{'hat':'crown','paint':'ocean','wheels':'stars','unknown':'keep'},'pending':[{'carId':'starter','number':3}],'cycle':2,'unknown':'keep'}}
RAW=json.dumps(SEED,separators=(',',':'))
def rec(name,ok,detail=''):
    results.append({'name':name,'ok':bool(ok),'detail':detail});print(('OK ' if ok else 'FAIL ')+name+(' '+str(detail) if detail else ''),flush=True)
def snap(page):return page.evaluate('window.__kittyRacing.snapshot()')
def raw(page,key=KEY):return page.evaluate('(k)=>localStorage.getItem(k)',key)
def open_page(browser,w=390,h=844,progress=RAW,preferences=None,reduced=False,problem=None):
    context=browser.new_context(viewport={'width':w,'height':h},has_touch=True,device_scale_factor=2,reduced_motion='reduce' if reduced else 'no-preference')
    init='''if(!sessionStorage.seeded){localStorage.setItem('kitty-racing',PROGRESS);localStorage.setItem('kittyArcadeMuted','1');localStorage.setItem('unrelated-art','data:image/png;base64,keep');sessionStorage.seeded='1';PREFERENCES}'''.replace('PROGRESS',json.dumps(progress)).replace('PREFERENCES',('localStorage.setItem('+json.dumps(ROUTE)+','+json.dumps(preferences)+');') if preferences is not None else '')
    if problem=='quota':init+="const originalSet=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='kitty-racing'||k==='kittyarcade-kitty-racing-route-v1')throw new DOMException('Quota full','QuotaExceededError');return originalSet.call(this,k,v);};"
    if problem=='denied':init+="const originalGet=Storage.prototype.getItem;window.__readStoredBytes=k=>originalGet.call(localStorage,k);Storage.prototype.getItem=function(k){if(k==='kitty-racing'||k==='kittyarcade-kitty-racing-route-v1')throw new DOMException('Denied','SecurityError');return originalGet.call(this,k);};"
    context.add_init_script(init);page=context.new_page();errors=[];missing=[]
    page.on('pageerror',lambda e:errors.append(str(e)));page.on('response',lambda r:missing.append(r.url) if r.status>=400 and urlsplit(r.url).netloc==urlsplit(BASE).netloc else None)
    page.goto(BASE+'/kitty-racing/',wait_until='networkidle');page.wait_for_function('!!window.__kittyRacing?.snapshot')
    return context,page,errors,missing
def button_fit(page,selector):
    return page.locator(selector).evaluate('''n=>{const r=n.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return {ok:r.width>=43.9&&r.height>=43.9&&r.left>=-.5&&r.top>=-.5&&r.right<=innerWidth+.5&&r.bottom<=innerHeight+.5&&(hit===n||n.contains(hit)),rect:[r.x,r.y,r.width,r.height]};}''')
def begin(page):
    page.locator('#start').tap();page.wait_for_function('window.__kittyRacing.snapshot().state==="running"',timeout=12000)
def hold(page,selector,milliseconds=400):
    box=page.locator(selector).bounding_box();page.mouse.move(box['x']+box['width']/2,box['y']+box['height']/2);page.mouse.down();page.wait_for_timeout(milliseconds);page.mouse.up()
def layout(browser,engine,index,w,h):
    tag=f'{engine} {w}x{h}';context,page,errors,missing=open_page(browser,w,h)
    rec(tag+' loading preserves exact garage and unrelated art',raw(page)==RAW and raw(page,'unrelated-art')=='data:image/png;base64,keep')
    rec(tag+' loading writes no new route setting',raw(page,ROUTE) is None)
    for selector in ['#start','#dress-up','#menu-reward','#sound','#help','nav a']:
        result=button_fit(page,selector);rec(tag+' menu target fits '+selector,result['ok'],result if not result['ok'] else '')
    for selector in ['[data-cat=night]','[data-world=desert]','[data-ride=little]','[data-route=scenic]']:
        page.locator(selector).scroll_into_view_if_needed();result=button_fit(page,selector);rec(tag+' choice is reachable and at least 44px '+selector,result['ok'],result if not result['ok'] else '')
    page.locator('[data-world='+['beach','desert','meadow'][index%3]+']').tap()
    if index%2==0:page.locator('[data-ride=little]').tap()
    else:page.locator('[data-route=scenic]').tap()
    rec(tag+' route choices keep earned upgrades and pending rewards',json.loads(raw(page))['garage']['upgrades']['zoom']==SEED['garage']['upgrades']['zoom'] and json.loads(raw(page))['garage']['pending']==SEED['garage']['pending'])
    page.screenshot(path=str(SHOT/f'{engine}-{w}x{h}-menu.png'))
    started=time.monotonic();begin(page);rec(tag+' returning racer starts quickly',time.monotonic()-started<2.8)
    state=snap(page);rec(tag+' requested course is active',state['ride']==('little' if index%2==0 else 'adventure') and state['route']==('gentle' if index%2==0 else 'scenic') and state['world']['length']==(4200 if index%2==0 else 12500))
    rec(tag+' only Adventure displays cleanup hazards',page.locator('#poop-tracker').is_visible()==(index%2==1))
    rec(tag+' scenic star trail is optional and visible only on that route',page.locator('#course-goal').is_visible()==(index%2==1))
    for selector in ['#scene','#left','#right','#magic','#pause','nav a']:
        result=button_fit(page,selector);rec(tag+' active view/control fits '+selector,result['ok'],result if not result['ok'] else '')
    if w>h and h<=600:
        left=page.locator('#left').bounding_box();right=page.locator('#right').bounding_box();magic=page.locator('#magic').bounding_box()
        rec(tag+' steering arrows sit side by side above magic',abs(left['y']-right['y'])<1 and left['x']<right['x'] and magic['y']>=left['y']+left['height'])
    state=snap(page);rec(tag+' canvas bitmap is bounded',state['bitmap']['width']*state['bitmap']['height']<=2000000)
    rec(tag+' page has no document scrolling',page.evaluate('document.documentElement.scrollHeight<=innerHeight+1&&document.documentElement.scrollWidth<=innerWidth+1'))
    before=snap(page)['x'];hold(page,'#right',450);rec(tag+' real pointer hold steers right',snap(page)['x']>before+.18)
    before=snap(page)['x'];page.keyboard.down('ArrowLeft');page.wait_for_timeout(550);page.keyboard.up('ArrowLeft');rec(tag+' held keyboard steers left',snap(page)['x']<before-.12)
    # Cancel an actual active mouse pointer. Capture and cancellation follow the
    # browser's real pointerdown, not a simulated standalone press.
    box=page.locator('#left').bounding_box();page.mouse.move(box['x']+box['width']/2,box['y']+box['height']/2);page.mouse.down();page.wait_for_timeout(180)
    page.locator('#left').evaluate('n=>n.dispatchEvent(new PointerEvent("pointercancel",{pointerId:1,bubbles:true}))');page.mouse.up();page.wait_for_timeout(250);settled=snap(page)['x'];page.wait_for_timeout(250)
    rec(tag+' cancellation clears steering rather than leaving it held',abs(snap(page)['x']-settled)<.04)
    page.keyboard.press('p');page.wait_for_function('window.__kittyRacing.snapshot().state==="paused"');state=snap(page);page.wait_for_timeout(250)
    rec(tag+' pause freezes physics and ambient animation',snap(page)['distance']==state['distance'] and snap(page)['ambientTime']==state['ambientTime'])
    for selector in ['#resume','#back-menu']:
        result=button_fit(page,selector);rec(tag+' pause target fits '+selector,result['ok'],result if not result['ok'] else '')
    page.locator('#resume').focus();page.keyboard.press('Shift+Tab');rec(tag+' keyboard focus stays inside pause',page.evaluate('document.activeElement.id')=='back-menu');page.keyboard.press('Tab');rec(tag+' pause keyboard focus wraps to Resume',page.evaluate('document.activeElement.id')=='resume')
    page.locator('#resume').tap();page.wait_for_function('window.__kittyRacing.snapshot().state==="running"')
    page.screenshot(path=str(SHOT/f'{engine}-{w}x{h}-race.png'))
    # Browser visibility event uses the same automatic pause path as tab hiding.
    page.evaluate('Object.defineProperty(document,"hidden",{configurable:true,value:true});document.dispatchEvent(new Event("visibilitychange"));')
    state=snap(page);page.wait_for_timeout(200);rec(tag+' hidden tab pauses without advancing',state['state']=='paused' and snap(page)['distance']==state['distance'])
    page.evaluate('delete document.hidden;document.dispatchEvent(new Event("visibilitychange"));');page.locator('#resume').tap()
    page.evaluate('window.__kittyRacing.forceFinish(2)');page.wait_for_function('!document.getElementById("finish-layer").hidden');page.wait_for_timeout(100)
    finished=json.loads(raw(page));rec(tag+' controlled finish saves exactly once and retains all earlier tickets',finished['garage']['completed']==5 and finished['garage']['pending']==SEED['garage']['pending']+[{'carId':'zoom','number':5}])
    rec(tag+' unknown fields and earned upgrades survive explicit writes',finished['extra']==SEED['extra'] and finished['outfit']['unknown']=='keep' and finished['garage']['unknown']=='keep' and finished['garage']['outfit']['unknown']=='keep' and finished['garage']['upgrades']==SEED['garage']['upgrades'])
    for selector in ['#again','#new-adventure','#finish-dress','#finish-reward','#emote-dance','#emote-wave','#emote-jump']:
        result=button_fit(page,selector);rec(tag+' finish target fits '+selector,result['ok'],result if not result['ok'] else '')
    page.locator('#new-adventure').focus();page.keyboard.press('Tab');rec(tag+' finish keyboard focus wraps inside the result',page.evaluate('document.activeElement.id')=='emote-dance')
    page.screenshot(path=str(SHOT/f'{engine}-{w}x{h}-finish.png'))
    page.locator('#new-adventure').tap();page.locator('#dress-up').tap();rec(tag+' shared garage still opens with the earned car',page.locator('#closet').evaluate('(n)=>n.open') and page.locator('#garage-car-name').inner_text()=='Zoom Buggy')
    page.locator('[data-car=starter]').tap();page.locator('[data-outfit="hat:party"]').tap();page.locator('#close-closet').tap()
    changed=json.loads(raw(page));rec(tag+' changing car/outfit preserves every permanent bonus',changed['garage']['selected']=='starter' and changed['garage']['outfit']['hat']=='party' and changed['garage']['upgrades']==SEED['garage']['upgrades'])
    # Reward reveal must consume one existing ticket, not another race or all
    # pending tickets. The earned pool stays random, so assert its contract.
    page.locator('#menu-reward').tap();page.locator('#shake-ball').tap();page.wait_for_function('!document.getElementById("reward-done").hidden');after=json.loads(raw(page))
    rec(tag+' reward reveal consumes one ticket without dropping earlier earnings',len(after['garage']['pending'])==1 and after['garage']['completed']==5 and set(SEED['garage']['owned']).issubset(after['garage']['owned']) and set(SEED['garage']['cosmetics']).issubset(after['garage']['cosmetics']) and all(after['garage']['upgrades']['zoom'][part]>=SEED['garage']['upgrades']['zoom'][part] for part in ['engine','tires','weight','spoiler']))
    page.locator('#reward-done').tap();before_reload=raw(page);page.reload(wait_until='networkidle');page.wait_for_function('!!window.__kittyRacing?.snapshot')
    rec(tag+' reload keeps exact saved garage and route choice',raw(page)==before_reload and snap(page)['choices']['ride']==('little' if index%2==0 else 'adventure') and snap(page)['choices']['route']==('classic' if index%2==0 else 'scenic'))
    rec(tag+' muted sound and unrelated artwork remain intact',raw(page,'kittyArcadeMuted')=='1' and raw(page,'unrelated-art')=='data:image/png;base64,keep')
    rec(tag+' no emoji UI art',page.evaluate('!/[\\u{1F000}-\\u{1FAFF}\\u{2600}-\\u{27BF}]/u.test(document.body.innerText.replaceAll("↗", ""))'))
    rec(tag+' no console errors or missing local assets',not errors and not missing,[errors,missing] if errors or missing else '')
    context.close()
def natural(browser,engine):
    context,page,errors,missing=open_page(browser,390,844,progress='{}',reduced=True)
    page.locator('[data-ride=little]').tap();page.locator('[data-world=meadow]').tap();started=time.monotonic();begin(page)
    rec(engine+' first race retains its cat fact and full countdown',5.5<time.monotonic()-started<10)
    first=snap(page);page.wait_for_timeout(450);rec(engine+' reduced motion stops decorative animation while driving continues',snap(page)['ambientTime']==first['ambientTime'] and snap(page)['distance']>first['distance'])
    page.wait_for_function('window.__kittyRacing.snapshot().cooldown<=0',timeout=14000);page.locator('#magic').tap();magic_distance=snap(page)['distance'];page.wait_for_function('window.__kittyRacing.snapshot().state==="offer"',timeout=6000)
    rec(engine+' short race magic reveal is friendly and pauses real distance',snap(page)['distance']==magic_distance and page.locator('#outcome-icon svg').count()==1 and page.locator('#outcome-icon').get_attribute('data-icon') in ['boost','bubble','shield','blanket'])
    page.wait_for_timeout(300);rec(engine+' surprise waits for the child',snap(page)['state']=='offer' and snap(page)['distance']==magic_distance)
    page.locator('#take').tap();page.wait_for_function('window.__kittyRacing.snapshot().state==="running"');page.wait_for_function('window.__kittyRacing.snapshot().state==="finished"',timeout=65000);page.wait_for_timeout(150)
    state=snap(page);rec(engine+' beginner race reaches a natural finish without test hooks',state['distance']==4200 and 20<state['time']<60 and state['garage']['completed']==1)
    rec(engine+' natural finish grants the existing finish sticker',page.evaluate('!!JSON.parse(localStorage.getItem("kittyarcade-stickers"))["racing-first-finish"]'))
    page.screenshot(path=str(SHOT/f'{engine}-natural-finish-reduced-motion.png'))
    page.locator('#again').tap();started=time.monotonic();page.wait_for_function('window.__kittyRacing.snapshot().state==="running"');rec(engine+' repeat lap skips the first-race introduction',time.monotonic()-started<2.8)
    rec(engine+' natural play has no errors or missing assets',not errors and not missing,[errors,missing] if errors or missing else '');context.close()
def storage_edges(browser,engine):
    for label,progress,prefs,problem in [('future',json.dumps({'garage':{'version':99,'owned':['future-car']}}),'{"version":99,"route":"new"}',None),('malformed','{broken','[broken',None),('quota',RAW,None,'quota'),('denied',RAW,None,'denied')]:
        context,page,errors,missing=open_page(browser,progress=progress,preferences=prefs,problem=problem)
        page.locator('[data-ride=little]').tap();page.locator('[data-world=desert]').tap();begin(page);page.evaluate('window.__kittyRacing.forceFinish(4)');page.wait_for_function('!document.getElementById("finish-layer").hidden')
        if problem=='denied':unchanged=page.evaluate('window.__readStoredBytes("kitty-racing")')==progress
        else:unchanged=raw(page)==progress
        rec(engine+' '+label+' storage stays safe while play works',unchanged and snap(page)['state']=='finished')
        if prefs is not None:rec(engine+' '+label+' route record stays byte-exact',raw(page,ROUTE)==prefs)
        rec(engine+' '+label+' unrelated art stays intact',raw(page,'unrelated-art')=='data:image/png;base64,keep')
        rec(engine+' '+label+' no uncaught errors',not errors and not missing,[errors,missing] if errors or missing else '');context.close()
def touch_hold(browser):
    context,page,errors,missing=open_page(browser);page.locator('[data-ride=little]').tap();begin(page);cdp=context.new_cdp_session(page)
    boxes=[page.locator(s).bounding_box() for s in ['#left','#right']]
    point=lambda i:{'x':boxes[i]['x']+boxes[i]['width']/2,'y':boxes[i]['y']+boxes[i]['height']/2,'id':i+1}
    initial=snap(page)['x'];cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[point(1)]});page.wait_for_timeout(450)
    rec('Chromium genuine held touchscreen contact steers',snap(page)['x']>initial+.18)
    cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[point(0),point(1)]});page.wait_for_timeout(200);both=snap(page)['x'];page.wait_for_timeout(250)
    rec('Chromium opposite fingers balance without sticking',abs(snap(page)['x']-both)<.04)
    cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[point(1)]});before=snap(page)['x'];page.wait_for_timeout(450)
    rec('Chromium releasing one finger keeps the other steering',snap(page)['x']<before-.15)
    cdp.send('Input.dispatchTouchEvent',{'type':'touchCancel','touchPoints':[]});page.wait_for_timeout(300);settled=snap(page)['x'];page.wait_for_timeout(300)
    rec('Chromium touch cancellation clears every held direction',abs(snap(page)['x']-settled)<.04)
    rec('Chromium held touch has no uncaught errors',not errors and not missing);context.close()
with sync_playwright() as p:
    for engine in ['chromium','webkit']:
        browser=launch_chromium(p) if engine=='chromium' else p.webkit.launch()
        for i,(w,h) in enumerate([(320,568),(375,667),(390,844),(667,375),(844,390),(768,1024),(1024,768),(1440,900),(2560,1440)]):layout(browser,engine,i,w,h)
        natural(browser,engine);storage_edges(browser,engine)
        if engine=='chromium':touch_hold(browser)
        browser.close()
(SHOT/'results.json').write_text(json.dumps(results,indent=2)+'\n');print(f'{sum(r["ok"] for r in results)}/{len(results)} Racing browser checks passed');sys.exit(0 if all(r['ok'] for r in results) else 1)
