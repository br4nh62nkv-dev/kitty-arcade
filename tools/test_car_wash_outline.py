#!/usr/bin/env python3
"""Compare wash-layer pixels with all actual car sprites, and reload edge washing."""
import json,sys
from playwright.sync_api import sync_playwright
from test_support import test_options,launch_chromium
BASE,SHOT=test_options('car_wash_outline');results=[]
def rec(name,ok,detail=''):
 results.append(bool(ok));print(('OK ' if ok else 'FAIL ')+name+(' '+str(detail) if detail else ''),flush=True)
INSPECT=r'''async()=>{
 const M=CarWash,a=new CarWashArt.Art(document.createElement('canvas'));
 await new Promise(resolve=>{a.onready=()=>{if(a.ready)resolve();};});
 const out=[],edges={};
 function pixels(cv){return cv.getContext('2d').getImageData(0,0,800,500).data;}
 for(const vehicle of Object.keys(M.VEHICLES))for(const paint of M.PAINTS){
  const s=new M.Wash();s.reset(vehicle);s.paint=s.paintBase=paint;s.arrival=0;
  const cv=document.createElement('canvas');cv.width=800;cv.height=500;a.photoCar(cv.getContext('2d'),s,paint);const ref=pixels(cv),report={vehicle,paint,layers:{}};
  function shape(name,layer){const data=pixels(layer);let outside=0,missing=0;for(let i=3;i<ref.length;i+=4){if(ref[i]===0&&data[i]!==0)outside++;if(ref[i]>=32&&data[i]===0)missing++;}report.layers[name]={outside,missing};}
  for(let stage=0;stage<4;stage++){s.stage=stage;s.coverage=new M.Coverage(vehicle);s.foamCoverage=new M.Coverage(vehicle,M.FULL);a.resetLayer(s);shape(['dry mud','scrub mud','rinse foam','water film'][stage],a.layer);if(stage===0)shape('wet mud',a.wetMud);if(stage===1){a.coating();shape('foam cannon',a.foamLayer);}}
  const mask=pixels(a.mask);report.alphaMismatch=0;for(let i=3;i<ref.length;i+=4)if(mask[i]!==ref[i])report.alphaMismatch++;
  // Pick an opaque, washable cell that the old polygon excluded.
  let p=null;for(let y=395;y<445&&!p;y+=10)for(let x=124;x<700;x+=8)if(ref[(y*800+x)*4+3]>=200&&!M.surface(vehicle,x,y)){p={x,y};break;}
  if(!p)throw Error('No newly restored lower body or tire point for '+vehicle+'/'+paint);
  if(paint===M.VEHICLES[vehicle].paint)edges[vehicle]=p;
  const restore=()=>{const raw=JSON.stringify(s.save()),marks=s.activeCoverage.encode(),loaded=new M.Wash(M.read(raw).value);a.resetLayer(loaded);a.coating();return {loaded,exact:loaded.activeCoverage.encode()===marks};};
  s.stage=1;s.soapTool='scrub';s.coverage=new M.Coverage(vehicle);a.resetLayer(s);const cleaned=s.stroke(p,p,18)>0;a.erase(p,p,18);let r=restore();report.scrubEdge=cleaned&&r.exact&&a.lc.getImageData(p.x,p.y,1,1).data[3]===0;
  s.soapTool='foam';s.coverage=new M.Coverage(vehicle);s.foamCoverage=new M.Coverage(vehicle);a.resetLayer(s);const foamed=s.stroke(p,p,18)>0;a.addFoam(p,p,18);r=restore();report.foamEdge=foamed&&r.exact&&pixels(a.foamLayer)[(p.y*800+p.x)*4+3]>0;
  s.stage=3;s.coverage=new M.Coverage(vehicle);a.resetLayer(s);const polished=s.stroke(p,p,18)>0;a.erase(p,p,18);r=restore();report.polishEdge=polished&&r.exact&&a.lc.getImageData(p.x,p.y,1,1).data[3]===0;
  out.push(report);
 }
 return {out,edges};
}'''
def snap(p):return p.evaluate('KittyCarWash.snapshot()')
def ready(p):p.wait_for_function('KittyCarWash.snapshot().artReady&&KittyCarWash.snapshot().arrival===0&&KittyCarWash.snapshot().transition===0')
def next(p):ready(p);p.locator('#next').click();ready(p)
with sync_playwright() as pw:
 for engine in ('chromium','webkit'):
  b=launch_chromium(pw) if engine=='chromium' else pw.webkit.launch();c=b.new_context();p=c.new_page();p.goto(BASE+'/kitty-car-wash/',wait_until='networkidle');sample=p.evaluate(INSPECT)
  for report in sample['out']:
   name=engine+' '+report['vehicle']+' '+report['paint'];rec(name+' alpha mask matches the displayed car at every pixel',report['alphaMismatch']==0,report['alphaMismatch'])
   for layer,data in report['layers'].items():rec(name+' '+layer+' covers every visible body pixel and none outside',data=={'outside':0,'missing':0},data if any(data.values()) else '')
   for field,word in [('scrubEdge','scrub'),('foamEdge','foam'),('polishEdge','polish')]:rec(name+' newly restored edge '+word+' survives exact save/reload',report[field])
  c.close()
  for label,w,h in [('phone',390,844),('desktop',1440,1000)]:
   c=b.new_context(viewport={'width':w,'height':h},has_touch=True,reduced_motion='reduce');c.add_init_script('localStorage.setItem("kittyArcadeMuted","1")');p=c.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.goto(BASE+'/kitty-car-wash/',wait_until='networkidle');ready(p)
   for vehicle in ('sports','truck','van'):
    p.locator('#restart').click();p.locator('[data-vehicle='+vehicle+']').click();ready(p);q=sample['edges'][vehicle];name=engine+' '+label+' '+vehicle
    p.screenshot(path=str(SHOT/(name.replace(' ','-')+'-dirt.png')))
    next(p);p.locator('[data-soap-tool=scrub]').click();ready(p);before=p.evaluate('p=>KittyCarWash.layerPixel(p.x,p.y)[3]',q);a=p.evaluate('p=>KittyCarWash.screen(p.x,p.y)',q);p.touchscreen.tap(a['x'],a['y']);marks=snap(p)['marks'];rec(name+' real finger clears the newly covered lower edge',before>0 and snap(p)['progress']>0 and p.evaluate('p=>KittyCarWash.layerPixel(p.x,p.y)[3]',q)==0)
    p.reload(wait_until='networkidle');ready(p);rec(name+' edge stays clean after actual page reload',snap(p)['marks']==marks and p.evaluate('p=>KittyCarWash.layerPixel(p.x,p.y)[3]',q)==0)
    next(p);p.screenshot(path=str(SHOT/(name.replace(' ','-')+'-foam.png')))
   rec(engine+' '+label+' no script errors',not errors,errors);c.close()
  b.close()
print(f'{sum(results)}/{len(results)} car wash outline browser checks passed',flush=True);sys.exit(0 if all(results) else 1)
