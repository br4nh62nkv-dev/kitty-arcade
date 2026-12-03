"""Parents/privacy routes: real navigation, readable layouts, storage and network boundaries.

Starts only the local mocked About server. Never sends email or changes live settings.
"""
import argparse,json,subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright
from test_support import launch_chromium
ROOT=Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser(description=__doc__);parser.add_argument('--screenshots',type=Path,default=ROOT/'review-screens/family-info');args=parser.parse_args();OUT=args.screenshots;OUT.mkdir(parents=True,exist_ok=True)
R=[]
SEED={'kittyArcadeMuted':'1','kittyarcade-favorites':'["racing","future-game"]','kittyarcade-stickers':'{"future":"keep"}','kitty-racing':'{"garage":{"version":99},"keep":"exact"}','kittyarcade-color-kitty-paint':'keep-original-paint','unrelated-record':'keep'}
def check(name,ok,detail=None):
 R.append({'name':name,'ok':bool(ok),'detail':detail});print(('PASS ' if ok else 'FAIL ')+name+(' '+str(detail) if not ok else ''),flush=True)
 assert ok,(name,detail)
server=subprocess.Popen(['node',str(ROOT/'tools/serve_about_review.mjs')],stdout=subprocess.PIPE,text=True)
try:
 BASE=json.loads(server.stdout.readline())['url']
 with sync_playwright() as pw:
  for engine in ['chromium','webkit']:
   b=launch_chromium(pw) if engine=='chromium' else pw.webkit.launch()
   for w,h in [(320,568),(390,844),(844,390),(768,1024),(1440,1000)]:
    c=b.new_context(viewport={'width':w,'height':h},has_touch=w<1100,device_scale_factor=2)
    c.add_init_script('if(!sessionStorage.seeded){const s='+json.dumps(SEED)+';for(const k in s)localStorage.setItem(k,s[k]);sessionStorage.seeded="1";}')
    p=c.new_page();errors=[];remote=[];bad=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('request',lambda r:remote.append(r.url) if not r.url.startswith(BASE) and not r.url.startswith('data:') else None)
    p.on('response',lambda r:bad.append([r.status,r.url]) if r.status>=400 else None)
    for route in ['parents','privacy']:
     tag=f'{engine} {w}x{h} {route}';p.goto(BASE+'/'+route+'/',wait_until='networkidle')
     check(tag+' text renders and has one page heading',p.locator('main h1').count()==1 and len(p.locator('main').inner_text())>1000)
     check(tag+' no horizontal overflow',p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'))
     check(tag+' text selection and zoom are available',p.evaluate('getComputedStyle(document.body).userSelect!=="none"') and 'user-scalable=no' not in p.locator('meta[name=viewport]').get_attribute('content'))
     check(tag+' current-page navigation is accurate',p.locator('header [aria-current=page]').get_attribute('href')=='../'+route+'/index.html')
     targets=p.locator('a,button,summary').evaluate_all('(els)=>els.filter(e=>e.getClientRects().length&&getComputedStyle(e).visibility!=="hidden").map(e=>({text:e.textContent.trim().slice(0,35),w:e.getBoundingClientRect().width,h:e.getBoundingClientRect().height}))')
     check(tag+' visible touch targets have usable size',all(v['h']>=43.5 and v['w']>=43.5 for v in targets),[v for v in targets if v['h']<43.5 or v['w']<43.5])
     check(tag+' shared mute respected','off' in p.locator('[data-sfx-toggle]').inner_text().lower())
     check(tag+' no game saves are changed',p.evaluate('(s)=>JSON.stringify(Object.keys(localStorage).sort())===JSON.stringify(Object.keys(s).sort())&&Object.keys(s).every(k=>localStorage.getItem(k)===s[k])',SEED))
     if route=='parents':
      for summary in p.locator('.family-faq summary').all():summary.click();check(tag+' FAQ opens natively',summary.evaluate('s=>s.parentElement.open'))
      p.get_by_role('link',name='How local saves work and how to remove them').click();p.wait_for_url('**/privacy/index.html#local-data')
      check(tag+' save-removal link reaches real instructions',p.locator('#local-data').is_visible() and 'removes local progress' in p.locator('#local-data').inner_text())
     else:
      check(tag+' policy draft is excluded from indexing',p.locator('meta[name=robots]').get_attribute('content')=='noindex')
      check(tag+' unresolved policy details clearly marked',p.locator('.draft-notice').is_visible() and 'awaiting confirmation' in p.locator('.draft-notice').inner_text() and p.locator('.retention-review').count()==0)
      check(tag+' current analytics and feedback processors disclosed',all(t in p.locator('main').inner_text() for t in ['Web Analytics is disabled','Turnstile','Gmail','Ko-fi','Stripe','already open page','does not erase measurements already collected']))
      check(tag+' confirmed operator and private contact are accurate',all(t in p.locator('#contact').inner_text() for t in ['Ben Jenkins','Oklahoma, United States','personal email address is kept private']) and not p.locator('a[href^="mailto:"]').count())
      check(tag+' feedback retention is explicit without promising automation',all(t in p.locator('.retention-policy').inner_text() for t in ['30 days after the matter is resolved','does not automatically delete email']))
      check(tag+' current payments and separate retention disclosed',all(t in p.locator('#support-data').inner_text() for t in ['Stripe','do not download','separate supporter database','not a promise to delete payment-provider records after 30 days']) and p.locator('a[href="https://stripe.com/privacy"]').count()==1)
      check(tag+' deletion describes local saves and sent messages separately',all(t in p.locator('#local-data').inner_text() for t in ['www.playkittyarcade.com','messages already sent','cached offline files']))
      p.locator('.policy-contents a[href="#parents-rights"]').click();check(tag+' contents link reaches parent requests',p.evaluate('location.hash')=='#parents-rights' and p.locator('#parents-rights').is_visible())
     if (w,h) in [(390,844),(1440,1000)]:
      p.goto(BASE+'/'+route+'/');p.screenshot(path=str(OUT/f'{engine}-{route}-{w}.jpg'),type='jpeg',quality=75,full_page=True)
     p.locator('[data-sfx-toggle]').click();check(tag+' sound can be changed explicitly','on' in p.locator('[data-sfx-toggle]').inner_text().lower());p.locator('[data-sfx-toggle]').click()
     check(tag+' no extra external requests or missing assets',not remote and not bad,[remote,bad]);check(tag+' no script errors',not errors,errors)
    p.goto(BASE+'/parents/');p.keyboard.press('Tab');check(f'{engine} {w} keyboard skip link is first',p.evaluate('document.activeElement.classList.contains("skip-link")'));p.keyboard.press('Enter');check(f'{engine} {w} skip link reaches main',p.evaluate('location.hash')=='#main')
    c.close()
   # Reading the privacy notice must not discard an unsent feedback draft.
   c=b.new_context(viewport={'width':390,'height':844},has_touch=True)
   c.route('https://challenges.cloudflare.com/turnstile/v0/api.js*',lambda r:r.fulfill(content_type='text/javascript',body="window.turnstile={render(s,o){setTimeout(()=>o.callback('review-not-sent'),0);return 1},reset(){},remove(){}}"))
   p=c.new_page();p.goto(BASE+'/');p.locator('footer a[href="parents/index.html"]').tap();p.wait_for_url('**/parents/index.html');check(engine+' homepage reaches parents',p.locator('#parentsTitle').is_visible())
   p.locator('footer a[href="../privacy/index.html"]').tap();p.wait_for_url('**/privacy/index.html');check(engine+' parent footer reaches privacy',p.locator('#privacyTitle').is_visible())
   p.locator('footer a[href="../about/index.html"]').tap();p.wait_for_url('**/about/index.html');p.locator('#message').fill('Keep my unsent question');p.locator('#replyEmail').fill('parent@example.test')
   with p.expect_popup() as opened:p.get_by_role('link',name='How feedback information is handled',exact=False).click()
   notice=opened.value;notice.wait_for_load_state('networkidle')
   check(engine+' form privacy link opens the actual notice separately',notice.url.endswith('/privacy/index.html#feedback-data') and notice.locator('#feedback-data').is_visible())
   check(engine+' reading privacy preserves unsent message and reply address',p.locator('#message').input_value()=='Keep my unsent question' and p.locator('#replyEmail').input_value()=='parent@example.test')
   check(engine+' reading privacy sends no feedback',p.evaluate('fetch("/__review__/messages").then(r=>r.json()).then(v=>v.length)')==0)
   c.close()
   # Static information remains available with scripting disabled.
   c=b.new_context(java_script_enabled=False,viewport={'width':390,'height':844});p=c.new_page()
   for route in ['parents','privacy']:
    p.goto(BASE+'/'+route+'/');check(engine+' '+route+' works without JavaScript',len(p.locator('main').inner_text())>1000 and not p.locator('[data-sfx-toggle]').is_visible())
   c.close();b.close()
finally:
 server.terminate();server.wait(timeout=10)
(OUT/'results.json').write_text(json.dumps(R,indent=2)+'\n');print(f'{sum(r["ok"] for r in R)}/{len(R)} family information checks passed')
