#!/usr/bin/env python3
"""Builder release navigation and separate-save checks at public-site screen sizes."""
import json,re,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
from test_support import test_options,launch_chromium
BASE,SHOT=test_options('builder_release')
KEY2='kittyarcade-kitty-builder-playground-v1';KEY3='kittyarcade-kitty-builder-isometric-v1'
old=json.dumps({'version':1,'objects':[]});garden=(Path(__file__).parent/'fixtures/kitty-builder-isometric-v4.json').read_text().strip()
results=[]
def check(name,ok):
    results.append(bool(ok));print(('OK ' if ok else 'FAIL ')+name,flush=True)
with sync_playwright() as pw:
    for engine,launch in [('chromium',lambda:launch_chromium(pw)),('webkit',pw.webkit.launch)]:
        browser=launch()
        try:
            for label,w,h in [('phone',375,667),('landscape',667,375),('tablet',768,1024),('desktop',1440,1000)]:
                context=browser.new_context(viewport={'width':w,'height':h},has_touch=True,device_scale_factor=2,reduced_motion='reduce',ignore_https_errors=BASE.startswith('https:'))
                context.add_init_script('if(!sessionStorage.releaseSeed){localStorage.setItem('+json.dumps(KEY2)+','+json.dumps(old)+');localStorage.setItem('+json.dumps(KEY3)+','+json.dumps(garden)+');localStorage.setItem("kittyarcade-favorites",JSON.stringify(["future-game"]));localStorage.setItem("kittyArcadeMuted","1");sessionStorage.releaseSeed="1";}')
                page=context.new_page();errors=[];bad=[]
                page.on('pageerror',lambda e:errors.append(str(e)));page.on('response',lambda r:bad.append(r.url) if r.status>=400 and r.url.startswith(BASE) else None)
                page.goto(BASE+'/index.html#create',wait_until='networkidle');page.locator('#grid .game[data-id=builder]>a').click();page.wait_for_url(re.compile('/kitty-builder-isometric(?:/|$)'))
                prefix=f'{engine} release {label}'
                check(prefix+' homepage opens the latest garden',page.locator('[data-piece=yarn]').is_visible())
                check(prefix+' previous garden loads without writing saves',page.evaluate('(a)=>localStorage.getItem(a[0])===a[1]&&localStorage.getItem(a[2])===a[3]',[KEY2,old,KEY3,garden]))
                check(prefix+' build fits screen width',page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'))
                page.locator('#play').click();page.locator('#pause').click();state=page.evaluate('KittyIsometric.snapshot().simulation');page.wait_for_timeout(80)
                check(prefix+' pause freezes the published garden',page.evaluate('KittyIsometric.snapshot().simulation')==state)
                check(prefix+' essential play controls remain visible',all((b:=page.locator(sel).bounding_box()) and 0<=b['y'] and b['y']+b['height']<=h+1 for sel in ['#play','#pause','#fit']))
                check(prefix+' original-version link stays out of Play controls',page.locator('#originalBuilder').is_hidden())
                page.locator('#play').click();link=page.locator('#originalBuilder');link.scroll_into_view_if_needed();b=link.bounding_box();check(prefix+' original version has a large navigation target',b and b['height']>=44)
                if label in ['phone','desktop']:page.screenshot(path=str(SHOT/f'{engine}-{label}-garden.png'),full_page=True)
                link.click();page.wait_for_url(re.compile('/kitty-builder(?:/|$)'))
                check(prefix+' original Builder is playable alongside',page.locator('[data-piece=ball]').is_visible())
                page.locator('#help').click();page.locator('#gardenBuilder').click();page.wait_for_url(re.compile('/kitty-builder-isometric(?:/|$)'))
                check(prefix+' version round trip retains separate saves and favorites',page.evaluate('(a)=>localStorage.getItem(a[0])===a[1]&&localStorage.getItem(a[2])===a[3]&&JSON.parse(localStorage.getItem("kittyarcade-favorites")).includes("future-game")',[KEY2,old,KEY3,garden]))
                page.locator('header a.home-link').click();page.wait_for_function('location.pathname.endsWith("/index.html")&&location.hash===""');page.wait_for_selector('#grid .game[data-id=builder]')
                check(prefix+' Home returns to Create',page.locator('#grid .game[data-id=builder]').count()==1)
                check(prefix+' scripts and site assets load cleanly',not errors and not bad)
                context.close()
        finally:browser.close()
print(f'{sum(results)}/{len(results)} checks passed',flush=True)
sys.exit(0 if all(results) else 1)
