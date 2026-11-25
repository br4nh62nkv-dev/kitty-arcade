#!/usr/bin/env python3
"""Hands-on preparation, legacy art/data preservation, and realistic sprite/layout review."""
import json,sys
from playwright.sync_api import sync_playwright
from test_support import test_options,launch_chromium
BASE,SHOT=test_options('bakery_studio');KEY='kittyarcade-kitty-bakery-v1';results=[]
def rec(label,ok):
 results.append(bool(ok));print(('OK ' if ok else 'FAIL ')+label,flush=True)
def snap(p):return p.evaluate('KittyBakery.snapshot()')
def pt(p,x,y):return p.evaluate('KittyBakery.screen('+str(x)+','+str(y)+')')
def tap(p,x,y):q=pt(p,x,y);p.touchscreen.tap(q['x'],q['y'])
def next(p):p.wait_for_function('KittyBakery.snapshot().transition===0');p.locator('#next').click()
def drag_hold(p,kind,delay,touch=False):
 box=p.locator('[data-ingredient='+kind+']').bounding_box();q=pt(p,300,225);start={'x':box['x']+box['width']/2,'y':box['y']+box['height']/2}
 if touch:
  s=p.context.new_cdp_session(p);s.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[dict(start,id=0)]});s.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[dict(q,id=0)]});p.wait_for_function('KittyBakery.snapshot().prep.'+kind+('===1' if delay>=1000 else '>0'),timeout=10000);return lambda:s.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
 p.mouse.move(**start);p.mouse.down();p.mouse.move(q['x'],q['y']);p.wait_for_function('KittyBakery.snapshot().prep.'+kind+('===1' if delay>=1000 else '>0'),timeout=10000);return p.mouse.up
def touch_hold(p,x,y,ms):q=pt(p,x,y);p.mouse.move(q['x'],q['y']);p.mouse.down();p.wait_for_function('KittyBakery.snapshot().shape.'+('slots[0]===1' if x==205 else 'fill===1'),timeout=10000);p.mouse.up()
def finish_bake(p):next(p);p.wait_for_function('KittyBakery.snapshot().stage===3')
def legacy(p):
 # A valid original schema with real decoration and recent history, no new optional fields.
 return p.evaluate('(()=>{const g=new KittyBakeryModel.Game();const old=g.save();delete old.prep;delete old.shape;old.stage=3;old.mix=1;old.ingredients=["flour","egg","milk"];old.design={id:"b31",recipe:"cake",frosting:"mint",customer:0,completed:true,decs:[{kind:"fish",u:.2,v:-.2,angle:2,scale:1}]};old.serial=31;old.recent=[JSON.parse(JSON.stringify(old.design))];return old;})()')
with sync_playwright() as pw:
 for engine in ('chromium','webkit'):
  b=launch_chromium(pw) if engine=='chromium' else pw.webkit.launch()
  for label,w,h in [('small',375,667),('phone',390,844),('large-phone',430,932),('landscape',844,390),('small-landscape',667,375),('tablet',768,1024),('tablet-landscape',1024,768),('desktop',1440,1000)]:
   c=b.new_context(viewport={'width':w,'height':h},has_touch=True,reduced_motion='reduce',device_scale_factor=2);c.add_init_script('if(!sessionStorage.seed){localStorage.setItem("kittyArcadeMuted","1");sessionStorage.seed="1";}');p=c.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.on('response',lambda r:errors.append(str(r.status)+' '+r.url) if r.status>=400 else None);p.goto(BASE+'/kitty-bakery/',wait_until='networkidle');p.wait_for_function('KittyBakery.snapshot().artReady');name=engine+' '+label
   release=drag_hold(p,'flour',260,touch=engine=='chromium' and label=='phone');half=snap(p);rec(name+' held pouring advances gradually before adding flour',0<half['prep']['flour']<1 and half['ingredients']==[])
   release();part=snap(p)['prep']['flour'];p.wait_for_timeout(150);rec(name+' lifting stops the pour at its partial amount',snap(p)['prep']['flour']==part and not snap(p)['gesture']);p.reload(wait_until='networkidle');rec(name+' partial pour survives exact reload',snap(p)['prep']['flour']==part)
   release=drag_hold(p,'flour',1150);release();rec(name+' finishing the held pour adds flour exactly once',snap(p)['ingredients']==['flour'] and snap(p)['prep']['flour']==1)
   tap(p,465,150);rec(name+' one tap cracks the egg without adding a whole egg',snap(p)['prep']['egg']==.5 and 'egg' not in snap(p)['ingredients']);tap(p,465,150);rec(name+' a second tap opens the egg',snap(p)['ingredients']==['flour','egg'])
   release=drag_hold(p,'milk',250);release();part=snap(p)['prep']['milk'];p.locator('#pause').click();frozen=snap(p);p.wait_for_timeout(150);rec(name+' pause stops partial preparation and releases the gesture',snap(p)==frozen and 0<part<1);p.locator('#resume').click();release=drag_hold(p,'milk',1150);release();rec(name+' finishing milk fills all three ingredients',snap(p)['ingredients']==['flour','egg','milk'])
   next(p);p.wait_for_function('KittyBakery.snapshot().transition===0');q=pt(p,210,225);z=pt(p,390,225);p.mouse.move(q['x'],q['y']);p.mouse.down();p.mouse.move(z['x'],z['y'],steps=16);p.mouse.up();rec(name+' one sweep starts a real gradual mix',0<snap(p)['mix']<1);next(p);p.wait_for_function('KittyBakery.snapshot().transition===0')
   touch_hold(p,205,264,950);rec(name+' holding fills just the first cupcake cup',snap(p)['shape']['slots'][0]==1 and snap(p)['shape']['slots'][1:]==[0,0]);tap(p,300,264);tap(p,395,264);rec(name+' remaining cups respond to taps and become ready to bake',snap(p)['shaped']);finish_bake(p)
   next(p);p.wait_for_function('KittyBakery.snapshot().view==="served"');before=snap(p)['design'];p.locator('#taste').click();rec(name+' the kitty taste reaction starts without changing the creation',snap(p)['tasteTime']>0 and snap(p)['design']==before);p.wait_for_function('KittyBakery.snapshot().tasteTime===0');rec(name+' taste reaction is repeatable and keeps the creation intact',snap(p)['design']==before and p.locator('#taste').is_enabled())
   # Notice rectangles must leave every visible button and Home link accessible.
   p.evaluate('KittyUI.toast("New sticker! Little Baker")');p.wait_for_timeout(100)
   rec(name+' sticker notice leaves all visible controls clear',p.evaluate('(()=>{const t=document.querySelector(".ka-toast").getBoundingClientRect();return [...document.querySelectorAll("button,a.ka-home")].filter(e=>e.getClientRects().length).every(e=>{const r=e.getBoundingClientRect();return t.right<=r.left||t.left>=r.right||t.bottom<=r.top||t.top>=r.bottom;});})()'))
   rec(name+' whole game fits with photo artwork and controls',p.evaluate('document.documentElement.scrollHeight<=innerHeight+1&&document.documentElement.scrollWidth<=innerWidth+1'))
   if label in ('phone','desktop'):
    p.locator('#another').click();p.locator('[data-recipe=cookie]').click();next(p);next(p);p.wait_for_function('KittyBakery.snapshot().transition===0')
    q=pt(p,210,250);z=pt(p,390,250)
    for _ in range(4):p.mouse.move(q['x'],q['y']);p.mouse.down();p.mouse.move(z['x'],z['y'],steps=12);p.mouse.move(q['x'],q['y'],steps=12);p.mouse.up()
    rec(name+' actual rolling flattens cookie dough before cutting',snap(p)['shape']['rolled']==1 and snap(p)['shape']['slots']==[0,0,0]);
    for x in (205,300,395):tap(p,x,264)
    rec(name+' three real cuts prepare the cookie tray',snap(p)['shaped']);finish_bake(p);next(p);p.wait_for_function('KittyBakery.snapshot().view==="served"');p.locator('#another').click();p.locator('[data-recipe=cake]').click();next(p);next(p);p.wait_for_function('KittyBakery.snapshot().transition===0');touch_hold(p,300,250,1350);rec(name+' a held pour fills the cake tin',snap(p)['shape']['fill']==1 and snap(p)['shaped']);finish_bake(p)
    old=legacy(p);p.goto(BASE+'/',wait_until='networkidle');p.evaluate('v=>localStorage.setItem('+json.dumps(KEY)+',JSON.stringify(v))',old);p.goto(BASE+'/kitty-bakery/',wait_until='networkidle');rec(name+' original saved creation and history load exactly',snap(p)['design']==old['design'] and snap(p)['recent']==old['recent']);p.locator('#stamp').click();p.wait_for_timeout(250);p.reload(wait_until='networkidle');rec(name+' editing an old save retains every original topping',snap(p)['design']['decs'][0]==old['design']['decs'][0] and len(snap(p)['design']['decs'])==2)
   rec(name+' no script or asset errors',not errors);c.close()
  b.close()
print(str(sum(results))+'/'+str(len(results))+' bakery studio browser checks passed',flush=True);sys.exit(0 if all(results) else 1)
