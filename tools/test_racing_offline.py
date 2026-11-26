"""Exercise a v6-client update, scoped cache cleanup and real offline replay."""
import json,sys
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright
from test_support import test_options,launch_chromium
_,SHOT=test_options('racing_offline');ROOT=Path(__file__).resolve().parents[1]/'deploy';old=True;checks=[]
class Handler(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs):super().__init__(*args,directory=str(ROOT),**kwargs)
    def log_message(self,*args):pass
    def do_GET(self):
        if self.path.split('?')[0] in ['/kitty-racing/sw.js','/kitty-racing/app.js']:
            text=(ROOT/self.path.split('?')[0].lstrip('/')).read_text()
            # A deterministic previous-client fixture exercises the real update protocol.
            if old:text=text.replace('kitty-racing-v7','kitty-racing-v6').replace('version===7','version===6').replace('version:7','version:6')
            if self.path.split('?')[0].endswith('/app.js'):text='window.__offlineFixtureVersion='+('6' if old else '7')+';\n'+text
            data=text.encode();self.send_response(200);self.send_header('Content-Type','text/javascript');self.send_header('Cache-Control','no-store');self.send_header('Content-Length',str(len(data)));self.end_headers();self.wfile.write(data)
        else:super().do_GET()
def rec(name,ok):checks.append(bool(ok));print(('OK ' if ok else 'FAIL ')+name,flush=True)
def wait_async(page,expression):
    for _ in range(150):
        if page.evaluate(expression):return
        page.wait_for_timeout(100)
    raise AssertionError('Async browser condition did not become true: '+expression)
with ThreadingHTTPServer(('127.0.0.1',0),Handler) as server:
    Thread(target=server.serve_forever,daemon=True).start();base='http://127.0.0.1:'+str(server.server_port)
    with sync_playwright() as p:
        browser=launch_chromium(p);context=browser.new_context(viewport={'width':390,'height':844},has_touch=True)
        seed=json.dumps({'cat':'night','world':'beach','skill':.45,'races':4,'garage':{'completed':4}})
        context.add_init_script('if(!sessionStorage.seed){localStorage.setItem("kitty-racing",'+json.dumps(seed)+');localStorage.setItem("kittyArcadeMuted","1");localStorage.setItem("unrelated-record","keep");sessionStorage.seed="1";}')
        page=context.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.goto(base+'/kitty-racing/',wait_until='networkidle')
        wait_async(page,'async()=>navigator.serviceWorker.controller?.state==="activated"&&(await caches.keys()).includes("kitty-racing-v6")')
        page.evaluate('async()=>{const cache=await caches.open("unrelated-cache");await cache.put("/keep.txt",new Response("keep"));}')
        rec('v6 client and cache installed',page.evaluate('fetch("app.js").then(r=>r.text()).then(s=>s.includes("version:6"))'))
        page.locator('#start').click();page.wait_for_function('document.getElementById("top-status").textContent==="You steer. We zoom."');boot=page.evaluate('performance.timeOrigin')
        old=False;page.evaluate('navigator.serviceWorker.getRegistration().then(r=>{r.update().catch(()=>{});})')
        wait_async(page,'async()=>{const keys=await caches.keys();return navigator.serviceWorker.controller?.state==="activated"&&keys.includes("kitty-racing-v7")&&!keys.includes("kitty-racing-v6");}')
        rec('offline update does not reload or interrupt an open race',page.evaluate('performance.timeOrigin')==boot and page.evaluate('window.__offlineFixtureVersion')==6 and page.locator('#top-status').inner_text()=='You steer. We zoom.')
        page.reload(wait_until='networkidle');page.wait_for_function('!!window.__kittyRacing');rec('deliberate reload reads the updated version 7 client',page.evaluate('window.__offlineFixtureVersion')==7)
        rec('Racing progress remains byte-exact through update',page.evaluate('localStorage.getItem("kitty-racing")')==seed)
        rec('other saved progress and caches remain intact',page.evaluate('localStorage.getItem("unrelated-record")==="keep"') and page.evaluate('caches.open("unrelated-cache").then(c=>c.match("/keep.txt")).then(r=>r.text())')=='keep')
        cache=page.evaluate('caches.open("kitty-racing-v7").then(c=>c.keys()).then(rs=>rs.map(r=>new URL(r.url).pathname))')
        rec('offline cache includes all shared UI and sticker dependencies',all(path in cache for path in ['/games.js','/assets/kitty-ui.css','/assets/kitty-ui.js','/assets/stickers.js']))
        context.set_offline(True);page.reload(wait_until='domcontentloaded');page.wait_for_function('!!window.__kittyRacing');page.locator('#start').click();page.wait_for_function('document.getElementById("top-status").textContent==="You steer. We zoom."')
        rec('updated game genuinely starts while offline',page.locator('#race-hud').is_visible())
        page.locator('#pause').click();rec('offline game pauses',page.locator('#pause-layer').is_visible());page.locator('#resume').click();rec('offline game resumes',not page.locator('#pause-layer').is_visible())
        page.screenshot(path=str(SHOT/'chromium-offline-race.png'));rec('offline update has no uncaught errors',not errors)
        browser.close()
    server.shutdown()
print(f'{sum(checks)}/{len(checks)} offline checks passed');sys.exit(0 if all(checks) else 1)
