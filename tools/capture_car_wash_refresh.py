#!/usr/bin/env python3
"""Capture actual wash-studio play, screenshots and its matching catalog cover locally."""
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import subprocess
from PIL import Image
from playwright.sync_api import sync_playwright
from test_support import launch_chromium
ROOT=Path(__file__).resolve().parents[1];OUT=ROOT/'docs/kitty-car-wash-refresh-media';TMP=Path('/tmp/kitty-car-wash-refresh-capture');OUT.mkdir(exist_ok=True);TMP.mkdir(exist_ok=True)
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(ROOT/'deploy'))) as server:
 Thread(target=server.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{server.server_port}'
 with sync_playwright() as pw:
  b=launch_chromium(pw)
  for label,w,h in [('phone',390,844),('desktop',1440,1000),('tablet',768,1024),('landscape',844,390)]:
   opts=dict(viewport={'width':w,'height':h},has_touch=True,reduced_motion='no-preference',device_scale_factor=1)
   if label=='phone':opts.update(record_video_dir=str(TMP),record_video_size={'width':w,'height':h})
   c=b.new_context(**opts);c.add_init_script('localStorage.setItem("kittyArcadeMuted","1")');p=c.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.goto(base+'/kitty-car-wash/',wait_until='networkidle');p.wait_for_function('KittyCarWash.snapshot().artReady&&KittyCarWash.snapshot().arrival===0');video=p.video
   def shot(name):
    png=TMP/(label+'-'+name+'.png');p.screenshot(path=str(png));Image.open(png).save(OUT/(label+'-'+name+'.webp'),quality=86,method=6)
   def next():p.wait_for_function('KittyCarWash.snapshot().transition===0');p.locator('#next').click();p.wait_for_function('KittyCarWash.snapshot().transition===0')
   def stroke(a,z):
    a,z=p.evaluate('a=>KittyCarWash.screen(...a)',a),p.evaluate('a=>KittyCarWash.screen(...a)',z);p.mouse.move(**a);p.mouse.down();p.mouse.move(z['x'],z['y'],steps=20);p.wait_for_timeout(250);p.mouse.up()
   if label in ('phone','desktop'):
    shot('dirty');stroke([200,310],[410,345]);shot('shower');next();stroke([220,315],[550,335]);shot('foam');p.locator('[data-soap-tool=scrub]').click();p.wait_for_function('KittyCarWash.snapshot().transition===0');stroke([250,330],[470,340]);shot('sponge');next();stroke([250,325],[520,335]);shot('rinse');next();stroke([230,325],[590,340]);shot('polish');next();p.locator('[data-paint=teal]').click();stroke([280,330],[430,350]);shot('spray-paint');
    for _ in range(4):
     if p.locator('#finishAction').is_enabled():p.locator('#finishAction').click()
    p.locator('[data-finish-tool=decal]').click();p.locator('[data-decal=star]').click();p.locator('#cycleWheels').click();stroke([390,340],[450,337]);shot('decorate');next();p.wait_for_function('KittyCarWash.snapshot().phase==="result"');p.locator('#beep').click();shot('result');p.wait_for_timeout(1000);p.locator('#photo').click();shot('postcard');p.wait_for_timeout(800);p.locator('#closePhoto').click()
   else:
    p.locator('[data-vehicle='+('truck' if label=='tablet' else 'van')+']').click()
    while p.evaluate('KittyCarWash.snapshot().stage')<4:next()
    p.locator('[data-paint='+('blue' if label=='tablet' else 'pink')+']').click();p.locator('[data-finish-tool=decal]').click();p.locator('[data-decal='+('fish' if label=='tablet' else 'flower')+']').click();p.locator('#cycleWheels').click();next();p.wait_for_function('KittyCarWash.snapshot().phase==="result"');p.locator('#more').click();p.locator('[data-finish-tool=decal]').click();shot('decorate')
   if label=='desktop':
    # Render a new catalog cover using the exact local scene, car and kitty artwork.
    p.evaluate('''async()=>{const a=new CarWashArt.Art(document.createElement('canvas'));await new Promise(resolve=>{a.onready=()=>{if(a.ready&&a.atlas.naturalWidth)resolve();};});const cv=document.createElement('canvas');cv.width=1200;cv.height=900;const c=cv.getContext('2d');c.drawImage(a.photos.bay,0,0,1200,900);const shade=c.createLinearGradient(0,0,0,490);shade.addColorStop(0,'#fbfff5ed');shade.addColorStop(1,'#fbfff500');c.fillStyle=shade;c.fillRect(0,0,1200,490);c.font='900 117px ui-rounded,system-ui';c.lineJoin='round';c.lineWidth=15;c.strokeStyle='#fffdf3';c.fillStyle='#426d68';c.strokeText('Kitty',70,142);c.fillText('Kitty',70,142);c.font='900 138px ui-rounded,system-ui';c.fillStyle='#8750c5';c.strokeText('Car Wash',65,288);c.fillText('Car Wash',65,288);c.save();c.translate(20,185);c.scale(1.46,1.46);const s={vehicle:'sports',paint:'orange',wheels:'silver',decal:'star',spot:{x:420,y:338},time:0,waveTime:0};CarWashArt.ellipse(c,400,444,284,18,'#163d3d32');a.photoCar(c,s,s.paint);a.trim(c,s);a.driver(c,s);a.kitty(c,70,448,210,2,0,false);a.kitty(c,735,448,190,1,0,false);for(const [x,y] of [[120,280],[690,305],[590,420]])CarWashArt.star(c,x,y,17,'#fffbea',4);c.restore();a.photo(c,'tools',0,1020,50,130,175);const link=document.createElement('a');link.href=cv.toDataURL('image/png');link.download='cover.png';link.id='coverExport';document.body.append(link);}''')
    with p.expect_download() as dl:p.locator('#coverExport').evaluate('a=>a.click()')
    dl.value.save_as(str(TMP/'cover.png'));Image.open(TMP/'cover.png').save(ROOT/'deploy/assets/covers/carwash-refresh.webp',quality=86,method=6)
   assert not errors,errors;c.close()
   if video:video.save_as(str(TMP/'washing-adventure.webm'))
  b.close()
 server.shutdown()
subprocess.run(['ffmpeg','-y','-i',str(TMP/'washing-adventure.webm'),'-an','-c:v','libx264','-crf','29','-pix_fmt','yuv420p','-movflags','+faststart',str(OUT/'washing-adventure.mp4')],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
print('Captured actual gameplay and matching cover in '+str(OUT))
