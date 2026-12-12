#!/usr/bin/env python3
"""About/feedback browser checks. Starts the local-only Pages review adapter.

No real messages or production configuration changes. Turnstile is simulated in
the browser; the actual backend handler verifies against a single-use mock.
"""
import argparse
import json
import subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright
from test_support import launch_chromium

ROOT=Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--screenshots',type=Path,default=ROOT/'review-screens/about')
args=parser.parse_args();args.screenshots.mkdir(parents=True,exist_ok=True)
results=[]
def rec(name,ok,detail=None):
    results.append({'name':name,'passed':bool(ok),'detail':detail})
    print(('OK ' if ok else 'FAIL ')+name,flush=True)
    assert ok,(name,detail)

WIDGET="""(()=>{
let serial=0,options;
window.turnstile={render(selector,o){options=o;window.reviewWidgetOptions=o;setTimeout(()=>o.callback('review-'+crypto.randomUUID()),30);return ++serial;},reset(){setTimeout(()=>options.callback('review-'+crypto.randomUUID()),30);},remove(){},getResponse(){return 'review';}};
})();"""
seed={'kittyarcade-favorites':'["racing","future-game"]','kittyArcadeMuted':'1','kittyarcade-stickers':'{"feed-first-win":{"at":123,"title":"Full Belly"}}','kitty-racing':'{"cat":"orange","races":17,"garage":{"keep":true}}','kittyarcade-kitty-bakery-v1':'keep untouched bytes','kittyarcade-kitty-builder-isometric-v1':'keep original garden'}
server=subprocess.Popen(['node',str(ROOT/'tools/serve_about_review.mjs')],stdout=subprocess.PIPE,stderr=subprocess.PIPE,text=True)
try:
    line=server.stdout.readline();base=json.loads(line)['url']
    print('Local-only review:',base,flush=True)
    with sync_playwright() as p:
        for engine in ('chromium','webkit'):
            browser=launch_chromium(p) if engine=='chromium' else p.webkit.launch()
            for label,w,h in [('small',320,568),('phone',390,844),('landscape',844,390),('tablet',768,1024),('desktop',1440,1000)]:
                ctx=browser.new_context(viewport={'width':w,'height':h},has_touch=w<1100,is_mobile=w<650,device_scale_factor=2)
                ctx.add_init_script('if(!sessionStorage.getItem("seeded")){const s='+json.dumps(seed)+';Object.entries(s).forEach(([k,v])=>localStorage.setItem(k,v));sessionStorage.setItem("seeded","1");}')
                ctx.route('https://challenges.cloudflare.com/turnstile/v0/api.js*',lambda route:route.fulfill(status=200,content_type='text/javascript',body=WIDGET))
                page=ctx.new_page();errors=[];bad=[]
                page.on('pageerror',lambda e:errors.append(str(e)))
                page.on('response',lambda r:bad.append([r.status,r.url]) if r.status>=400 and not '/api/feedback' in r.url else None)
                page.goto(base+'/about/',wait_until='networkidle')
                page.wait_for_function('!document.querySelector("#sendFeedback").disabled')
                name=f'{engine} {label}'
                rec(name+' family story and magic 8-ball retained','magic 8-ball' in page.locator('.story').inner_text() and 'my son' in page.locator('.story').inner_text())
                rec(name+' no horizontal overflow',page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'))
                rec(name+' support goes to supplied Ko-fi in new tab',page.locator('.support-button').get_attribute('href')=='https://ko-fi.com/playkittyarcade' and page.locator('.support-button').get_attribute('target')=='_blank' and 'noreferrer' in page.locator('.support-button').get_attribute('rel'))
                rec(name+' support is always optional and every game available','Always optional' in page.locator('#support').inner_text() and 'Every game' in page.locator('#support').inner_text())
                rec(name+' only message required',page.locator('form [required]').count()==1 and page.locator('#message').get_attribute('required') is not None)
                games=page.evaluate('KITTY_GAMES.map(g=>g.name)')
                rec(name+' optional game list follows shared registry',page.locator('#game option').all_text_contents()[1:]==games)
                rec(name+' shared mute respected','off' in page.locator('[data-sfx-toggle]').inner_text().lower())
                rec(name+' no storage writes on About load',page.evaluate('(s)=>Object.entries(s).every(([k,v])=>localStorage.getItem(k)===v)',seed))
                rec(name+' labels and mobile keyboard fields',page.locator('label[for=message]').count()==1 and page.locator('#replyEmail').get_attribute('type')=='email')
                rec(name+' grown-up page keeps ordinary selection and zoom',page.evaluate('getComputedStyle(document.body).userSelect!=="none"') and 'user-scalable=no' not in page.locator('meta[name=viewport]').get_attribute('content'))
                for selector in ('#message','#replyEmail','#game','#sendFeedback','.support-button'):
                    box=page.locator(selector).bounding_box();rec(name+' usable target '+selector,box['height']>=44 and box['width']>=44)
                rec(name+' verification action fixed',page.evaluate('reviewWidgetOptions.action')=='feedback')
                if label in ('phone','desktop'):
                    page.screenshot(path=str(args.screenshots/f'{engine}-{label}.png'),full_page=True)
                    page.locator('#feedback').screenshot(path=str(args.screenshots/f'{engine}-{label}-feedback.png'))
                page.locator('#message').fill('  ');page.locator('#sendFeedback').click()
                rec(name+' whitespace-only message stays unsent',page.locator('#message').evaluate('el=>!el.checkValidity()'))
                message='Thank you! A kitty adventure. <script>keep this as text</script>'
                page.locator('#message').fill(message);page.locator('#game').select_option(label='Kitty Bakery')
                if w<1100:page.locator('#sendFeedback').tap()
                else:page.locator('#sendFeedback').click()
                page.wait_for_function('document.querySelector("#formStatus").dataset.state==="success"')
                page.wait_for_timeout(90)
                rec(name+' confirmed send clears form and success survives widget reset',page.locator('#message').input_value()=='' and page.locator('#formStatus').get_attribute('data-state')=='success')
                out=page.evaluate('async()=>await(await fetch("/__review__/messages")).json()')
                rec(name+' actual backend receives anonymous feedback once',out[-1]['text'].endswith(message) and 'reply_to' not in out[-1] and out[-1]['to']=='owner@example.test' and '<script>' not in out[-1]['html'])
                rec(name+' sending does not alter game data',page.evaluate('(s)=>Object.entries(s).every(([k,v])=>localStorage.getItem(k)===v)',seed))
                # Provider error: retain the draft and do not claim success.
                page.route('**/api/feedback',lambda route:route.fulfill(status=503,content_type='application/json',body='{"ok":false,"code":"unavailable"}'))
                page.locator('#message').fill('Keep my unfinished message');page.locator('#replyEmail').fill('visitor@example.test')
                page.locator('#sendFeedback').click();page.wait_for_function('document.querySelector("#formStatus").dataset.state==="error"')
                rec(name+' delivery failure keeps draft and optional reply email',page.locator('#message').input_value()=='Keep my unfinished message' and page.locator('#replyEmail').input_value()=='visitor@example.test')
                page.unroute('**/api/feedback')
                # Retry traverses real worker again with a newly issued token.
                page.wait_for_function('!document.querySelector("#sendFeedback").disabled');page.locator('#sendFeedback').click()
                page.wait_for_function('document.querySelector("#formStatus").dataset.state==="success"')
                out=page.evaluate('async()=>await(await fetch("/__review__/messages")).json()')
                rec(name+' retry includes a reply-to and stays fixed to owner inbox',out[-1]['reply_to']=='visitor@example.test' and out[-1]['to']=='owner@example.test')
                if label=='phone':
                    # No false success for offline/invalid responses; neither loses edits.
                    for failure in ('network','bad-json','rate-limit'):
                        if failure=='network':handler=lambda route:route.abort('internetdisconnected')
                        elif failure=='bad-json':handler=lambda route:route.fulfill(status=200,content_type='text/html',body='Not an API result')
                        else:handler=lambda route:route.fulfill(status=429,content_type='application/json',body='{"ok":false,"code":"rate_limit"}')
                        page.route('**/api/feedback',handler)
                        page.locator('#message').fill('Draft for '+failure)
                        page.wait_for_function('!document.querySelector("#sendFeedback").disabled');page.locator('#sendFeedback').tap()
                        page.wait_for_function('document.querySelector("#formStatus").dataset.state==="error"')
                        rec(name+' '+failure+' preserves text and unlocks fields',page.locator('#message').input_value()=='Draft for '+failure and not page.locator('#feedbackFields').is_disabled())
                        page.unroute('**/api/feedback')
                    page.wait_for_function('!document.querySelector("#sendFeedback").disabled')
                    page.locator('#message').fill('Send once, even with a double activation')
                    before=len(page.evaluate('async()=>await(await fetch("/__review__/messages")).json()'))
                    page.evaluate('()=>{const f=document.querySelector("#feedbackForm");f.requestSubmit();f.requestSubmit();}')
                    page.wait_for_function('document.querySelector("#formStatus").dataset.state==="success"')
                    after=page.evaluate('async()=>await(await fetch("/__review__/messages")).json()')
                    rec(name+' double activation sends exactly once',len(after)==before+1)
                    # Expire the newly issued token after the mock's pending
                    # post-send reset completes, rather than racing that reset.
                    page.wait_for_function('!document.querySelector("#sendFeedback").disabled')
                    page.evaluate('()=>reviewWidgetOptions["expired-callback"]()')
                    rec(name+' expired challenge disables sending',page.locator('#sendFeedback').is_disabled())
                    page.evaluate('()=>reviewWidgetOptions["error-callback"]()')
                    rec(name+' challenge error offers retry',page.locator('#retryFeedback').is_visible() and page.locator('#sendFeedback').is_disabled())
                    page.locator('#retryFeedback').tap();page.wait_for_function('!document.querySelector("#sendFeedback").disabled')
                    rec(name+' challenge can recover',page.evaluate('reviewWidgetOptions.action')=='feedback')
                rec(name+' clean scripts and local assets',not errors and not bad,[errors,bad])
                ctx.close()
            # Unavailable setup, then retry without losing text.
            ctx=browser.new_context(viewport={'width':390,'height':844},reduced_motion='reduce')
            ctx.route('https://challenges.cloudflare.com/turnstile/v0/api.js*',lambda route:route.fulfill(status=200,content_type='text/javascript',body=WIDGET))
            page=ctx.new_page();page.route('**/api/feedback/config',lambda route:route.fulfill(status=503,content_type='application/json',body='{"ready":false}'))
            page.goto(base+'/about/',wait_until='networkidle');page.wait_for_function('!document.querySelector("#retryFeedback").hidden')
            rec(engine+' unavailable setup cannot send',page.locator('#sendFeedback').is_disabled())
            page.locator('#message').fill('A draft while offline');page.unroute('**/api/feedback/config');page.locator('#retryFeedback').click()
            page.wait_for_function('!document.querySelector("#sendFeedback").disabled')
            rec(engine+' connection retry keeps draft',page.locator('#message').input_value()=='A draft while offline')
            # Keyboard and homepage discovery.
            page.goto(base+'/',wait_until='networkidle')
            page.locator('footer').screenshot(path=str(args.screenshots/f'{engine}-homepage-footer.png'))
            rec(engine+' homepage footer fits',page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'))
            rec(engine+' About link has a 44px target',page.locator('.about-link').bounding_box()['height']>=44)
            page.locator('.about-link').focus();page.keyboard.press('Enter');page.wait_for_url('**/about/index.html')
            rec(engine+' homepage keyboard link opens About',page.title().startswith('Our story'))
            page.locator('.topbar nav a').first.click();page.wait_for_url('**/index.html')
            rec(engine+' Games link returns to original catalog',page.locator('#grid .game').count()==len(page.evaluate('KITTY_GAMES')))
            ctx.close();browser.close()
    (args.screenshots/'results.json').write_text(json.dumps({'passed':len(results),'checks':results},indent=2)+'\n')
    print(f'{len(results)}/{len(results)} About checks passed',flush=True)
finally:
    server.terminate()
    try:server.wait(timeout=10)
    except subprocess.TimeoutExpired:server.kill();server.wait()
