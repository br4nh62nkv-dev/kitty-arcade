"""Update a real released v7 client to v12, then finish a race without a network."""
import hashlib,json,re,socket,sys,time
from urllib.request import urlopen
from pathlib import Path
from urllib.parse import urlsplit,urljoin
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright
from test_support import test_options,launch_chromium
_,SHOT=test_options('racing_offline');ROOT=Path(__file__).resolve().parents[1]/'deploy';FIXTURE=Path(__file__).resolve().parent/'fixtures'/'racing-v7';old=True;unplugged=False;checks=[]
class Handler(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs):super().__init__(*args,directory=str(ROOT),**kwargs)
    def log_message(self,*args):pass
    def do_GET(self):
        if unplugged:
            self.connection.shutdown(socket.SHUT_RDWR);self.connection.close();return
        pathname=urlsplit(self.path).path
        shared=FIXTURE/'shared'/pathname.lstrip('/')
        if old and shared.is_file():
            data=shared.read_bytes();kind=self.guess_type(str(shared))
            self.send_response(200);self.send_header('Content-Type',kind);self.send_header('Cache-Control','no-store');self.send_header('Content-Length',str(len(data)));self.end_headers();self.wfile.write(data);return
        relative=pathname.removeprefix('/kitty-racing/')
        if pathname in ['/kitty-racing/','/kitty-racing']:relative='index.html'
        # Cloudflare Pages canonicalizes index.html. Reproduce that real
        # deployment response during the new worker's installation.
        if not old and pathname=='/kitty-racing/index.html':
            self.send_response(308);self.send_header('Location','/kitty-racing/');self.end_headers();return
        fixture=FIXTURE/relative
        if pathname.startswith('/kitty-racing') and (fixture.is_file() if old else relative=='app.js'):
            data=fixture.read_bytes() if old else (ROOT/'kitty-racing'/'app.js').read_bytes()
            if relative=='app.js':data=('window.__offlineFixtureVersion='+('7' if old else '12')+';\n').encode()+data
            kind='text/javascript' if relative.endswith('.js') else self.guess_type(str(fixture))
            self.send_response(200);self.send_header('Content-Type',kind);self.send_header('Cache-Control','no-store');self.send_header('Content-Length',str(len(data)));self.end_headers();self.wfile.write(data)
        else:super().do_GET()
def rec(name,ok,detail=''):
    checks.append(bool(ok));print(('OK ' if ok else 'FAIL ')+name+(' '+str(detail) if detail else ''),flush=True)
def wait_async(page,expression):
    # evaluate awaits the returned Promise; polling must inspect its resolved
    # boolean, not let a polling predicate accept a truthy Promise object.
    deadline=time.monotonic()+60
    while time.monotonic()<deadline:
        if page.evaluate(expression):return
        page.wait_for_timeout(100)
    state=page.evaluate('async()=>{const r=await navigator.serviceWorker.getRegistration();return {caches:await caches.keys(),changes:window.__racingControllerChanges,updateError:window.__racingUpdateError,controllerState:navigator.serviceWorker.controller?.state,active:r?.active?.state,waiting:r?.waiting?.state,installing:r?.installing?.state};}')
    raise AssertionError('Async browser condition did not become true: '+expression+'; state='+json.dumps(state))
manifest=json.loads((FIXTURE/'manifest.json').read_text())
rec('previous client fixture matches released source',manifest['source']=='c01d1c142894e110d6aa7e39a5897ffe955fcb99' and all(hashlib.sha256((FIXTURE/name).read_bytes()).hexdigest()==digest for name,digest in manifest['sha256'].items()))
rec('previous unchanged artwork and shared files match released source',all(hashlib.sha256(((FIXTURE/'shared'/name) if (FIXTURE/'shared'/name).is_file() else ROOT/name).read_bytes()).hexdigest()==digest for name,digest in manifest['unchangedAssets'].items()))
# Later published games expanded these shared catalogs; keep original fixture
# bytes above and independently guard the current released catalogs below.
released_shared={'assets/stickers.js':'4373d22dffdc8602c58e9c3f2e2de627418d27a323e197cc43aca69113277233','games.js':'26913994ccb48e72b09520bccd004c27213cfd6e264ed2ad038ebeb0ddb3d3d6'}
rec('current shared catalogs retain published 7646256 bytes',all(hashlib.sha256((ROOT/name).read_bytes()).hexdigest()==digest for name,digest in released_shared.items()))
with ThreadingHTTPServer(('127.0.0.1',0),Handler) as server:
    Thread(target=server.serve_forever,daemon=True).start();base='http://127.0.0.1:'+str(server.server_port)
    with sync_playwright() as p:
        for engine in ['chromium','webkit']:
            old=True;unplugged=False;browser=launch_chromium(p) if engine=='chromium' else p.webkit.launch()
            context=browser.new_context(viewport={'width':390,'height':844},has_touch=True)
            seed=json.dumps({'cat':'mango','world':'desert','skill':.45,'races':4,'extra':'preserve','outfit':{'hat':'crown','paint':'ocean','wheels':'stars'},'garage':{'version':4,'completed':4,'owned':['starter','zoom'],'selected':'zoom','upgrades':{'zoom':{'engine':2,'tires':3,'weight':1,'spoiler':2}},'cosmetics':['crown','ocean','stars'],'outfit':{'hat':'crown','paint':'ocean','wheels':'stars'},'cycle':2,'pending':[{'carId':'starter','number':3}]}})
            context.add_init_script('if(!sessionStorage.seed){localStorage.setItem("kitty-racing",'+json.dumps(seed)+');localStorage.setItem("kittyArcadeMuted","1");localStorage.setItem("unrelated-record","keep");sessionStorage.seed="1";}')
            page=context.new_page();errors=[];missing=[];page.on('pageerror',lambda e:errors.append(str(e)));page.on('response',lambda r:missing.append(r.url) if r.status>=400 else None)
            page.goto(base+'/kitty-racing/',wait_until='networkidle')
            wait_async(page,'async()=>navigator.serviceWorker.controller?.state==="activated"&&(await caches.keys()).includes("kitty-racing-v7")')
            page.evaluate('async()=>{const cache=await caches.open("unrelated-cache");await cache.put("/keep.txt",new Response("keep"));}')
            rec(engine+' actual v7 client and cache installed',page.evaluate('window.__offlineFixtureVersion')==7 and page.evaluate('fetch("app.js").then(r=>r.text()).then(s=>s.includes("version:7"))'))
            page.evaluate('async(beacon)=>{const c=await caches.open("kitty-racing-v8");const html=await (await fetch("index.html")).text();await c.put(new URL("index.html",location.href),new Response(html.replace("</body>",beacon+"</body>"),{headers:{"Content-Type":"text/html"}}));}', '<script src="https://static.cloudflareinsights.com/beacon.min.js"></script>')
            rec(engine+' legacy v8 HTML cache contains the old analytics script',page.evaluate('caches.open("kitty-racing-v8").then(c=>c.match(new URL("index.html",location.href))).then(r=>r.text()).then(t=>t.includes("static.cloudflareinsights.com"))'))
            page.locator('#start').click();page.wait_for_function('document.getElementById("top-status").textContent==="You steer. We zoom."');boot=page.evaluate('performance.timeOrigin')
            page.evaluate('window.__previousRacingWorker=navigator.serviceWorker.controller;window.__racingControllerChanges=0;navigator.serviceWorker.addEventListener("controllerchange",()=>window.__racingControllerChanges++);')
            old=False
            page.evaluate('navigator.serviceWorker.getRegistration().then(r=>{r.update().catch(e=>window.__racingUpdateError=String(e));})')
            wait_async(page,'async()=>{const keys=await caches.keys();return navigator.serviceWorker.controller?.state==="activated"&&navigator.serviceWorker.controller!==window.__previousRacingWorker&&window.__racingControllerChanges>0&&keys.includes("kitty-racing-v12")&&!keys.includes("kitty-racing-v7");}')
            rec(engine+' update leaves the open v7 race running without a reload',page.evaluate('performance.timeOrigin')==boot and page.evaluate('window.__offlineFixtureVersion')==7 and page.locator('#top-status').inner_text()=='You steer. We zoom.')
            page.reload(wait_until='networkidle');page.wait_for_function('!!window.__kittyRacing?.snapshot')
            rec(engine+' deliberate reload runs the new version 12 client',page.evaluate('window.__offlineFixtureVersion')==12)
            rec(engine+' old analytics HTML cache is retired and new HTML is clean',page.evaluate('async()=>!(await caches.keys()).includes("kitty-racing-v8")&&!(await (await fetch("index.html")).text()).includes("static.cloudflareinsights.com")'))
            rec(engine+' Racing progress remains byte-exact through update',page.evaluate('localStorage.getItem("kitty-racing")')==seed)
            rec(engine+' other saved progress and caches remain intact',page.evaluate('localStorage.getItem("unrelated-record")==="keep"') and page.evaluate('caches.open("unrelated-cache").then(c=>c.match("/keep.txt")).then(r=>r.text())')=='keep')
            cache=page.evaluate('caches.open("kitty-racing-v12").then(c=>c.keys()).then(rs=>rs.map(r=>new URL(r.url).pathname))')
            assets=json.loads(re.search(r'const ASSETS=(\[[^;]+\]);',(ROOT/'kitty-racing'/'sw.js').read_text()).group(1).replace("'",'"'))
            expected=[urlsplit(urljoin(base+'/kitty-racing/',asset)).path for asset in assets]
            rec(engine+' every v12 dependency is cached before activation',sorted(cache)==sorted(expected))
            rec(engine+' cache includes landscapes, new modules, shared UI and stickers',all(path in cache for path in ['/kitty-racing/assets/beach-landscape.webp','/kitty-racing/assets/desert-landscape.webp','/kitty-racing/assets/meadow-landscape.webp','/kitty-racing/preferences.js','/kitty-racing/icons.js','/kitty-racing/racing-refresh.css','/games.js','/assets/kitty-ui.css','/assets/kitty-ui.js','/assets/stickers.js']))
            # WebKit's Playwright offline emulation aborts service-worker
            # navigations internally. Drop the actual origin connections in
            # both engines; Chromium also uses its network-offline setting.
            unplugged=True
            try:
                with urlopen(base+'/network-disconnected-proof',timeout=3) as response:origin_unavailable=False
            except OSError:origin_unavailable=True
            rec(engine+' uncached origin is genuinely unreachable',origin_unavailable)
            if engine=='chromium':context.set_offline(True)
            page.reload(wait_until='domcontentloaded');page.wait_for_function('!!window.__kittyRacing?.snapshot');page.locator('[data-ride=little]').click();page.locator('#start').click();page.wait_for_function('window.__kittyRacing.snapshot().state==="running"')
            rec(engine+' updated short race genuinely starts offline',page.locator('#race-hud').is_visible() and page.evaluate('window.__kittyRacing.snapshot().world.length')==4200)
            page.locator('#pause').click();rec(engine+' offline game pauses',page.locator('#pause-layer').is_visible());distance=page.evaluate('window.__kittyRacing.snapshot().distance');page.wait_for_timeout(400);rec(engine+' offline pause holds exact distance',page.evaluate('window.__kittyRacing.snapshot().distance')==distance)
            page.locator('#resume').click();rec(engine+' offline game resumes',not page.locator('#pause-layer').is_visible())
            page.wait_for_timeout(2300);page.screenshot(path=str(SHOT/(engine+'-offline-race.png')))
            page.wait_for_function('window.__kittyRacing.snapshot().state==="finished"',timeout=70000);page.wait_for_timeout(150)
            updated=page.evaluate('JSON.parse(localStorage.getItem("kitty-racing"))');before=json.loads(seed)
            rec(engine+' offline lap naturally reaches the finish and saves exactly one race',updated['garage']['completed']==5 and updated['races']==5 and page.evaluate('window.__kittyRacing.snapshot().distance')==4200)
            rec(engine+' offline finish retains earned cars, upgrades, outfit and earlier ticket',updated['garage']['owned']==before['garage']['owned'] and updated['garage']['upgrades']['zoom']==before['garage']['upgrades']['zoom'] and updated['garage']['outfit']==before['garage']['outfit'] and updated['garage']['pending']==before['garage']['pending']+[{'carId':'zoom','number':5}] and updated['extra']=='preserve')
            page.screenshot(path=str(SHOT/(engine+'-offline-finish.png')));rec(engine+' offline update has no missing assets or uncaught errors',not errors and not missing,[errors,missing] if errors or missing else '')
            context.close();browser.close()
    server.shutdown()
print(f'{sum(checks)}/{len(checks)} offline checks passed');sys.exit(0 if all(checks) else 1)
