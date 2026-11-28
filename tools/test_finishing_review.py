"""Inspect every recipe's exported icing pixels and the polished court in play."""
import base64,json,math,subprocess,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
from test_support import test_options,launch_chromium
BASE,OUT=test_options('finishing_review');R=[];ROOT=Path(__file__).resolve().parents[1];KEY='kittyarcade-kitty-bakery-v1'
def rec(name,ok,detail=''):R.append({'name':name,'ok':bool(ok),'detail':detail});print(('OK ' if ok else 'FAIL ')+name+(' '+str(detail) if detail else ''),flush=True)
def pictured(p):
 p.locator('#picture').click();p.wait_for_function('document.querySelector("#dialogBody img")?.complete');src=p.locator('#dialogBody img').get_attribute('src');p.locator('#dialogActions button:text-is("Keep decorating")').click();return src
def bake(b,engine,w,h,recipe):
 raw=subprocess.check_output(['node','-e','const M=require("./deploy/kitty-bakery/model.js"),g=new M.Game();g.fresh('+json.dumps(recipe)+');g.stage=3;g.mix=1;g.ingredients=M.INGREDIENTS.slice();g.frost("purple");g.stamp("berry");console.log(JSON.stringify(g.save()));'],cwd=ROOT,text=True).strip();c=b.new_context(viewport={'width':w,'height':h},has_touch=True,device_scale_factor=2,reduced_motion='reduce');c.add_init_script('if(!sessionStorage.seed){localStorage.setItem('+json.dumps(KEY)+','+json.dumps(raw)+');localStorage.setItem("kittyArcadeMuted","1");sessionStorage.seed="1";}');p=c.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.goto(BASE+'/kitty-bakery/',wait_until='networkidle');p.wait_for_function('KittyBakery.snapshot().artReady');before=pictured(p);p.locator('#pipeTool').click();p.locator('[data-frosting=blue]').click();r=p.evaluate('(id)=>KittyBakeryModel.RECIPES[id]',recipe);qs=[p.evaluate('q=>KittyBakery.screen(q.x,q.y)',{'x':r['cx']+r['rx']*(-.72+i*.06),'y':r['cy']+r['ry']*.3*math.sin(i*.28)}) for i in range(25)];p.mouse.move(**qs[0]);p.mouse.down()
 for q in qs[1:]:p.mouse.move(**q)
 p.mouse.up();p.screenshot(path=str(OUT/f'{engine}-{w}x{h}-{recipe}-icing.png'));after=pictured(p);(OUT/f'{engine}-{w}x{h}-{recipe}-postcard.png').write_bytes(base64.b64decode(after.split(',')[1]));changed,outside=p.evaluate("""async ({before,after,r})=>{
 const decode=async src=>{const img=new Image();img.src=src;await img.decode();const cv=document.createElement('canvas');cv.width=cv.height=800;const c=cv.getContext('2d');c.drawImage(img,0,0);return c.getImageData(0,0,800,800).data;};
 const [a,b]=await Promise.all([decode(before),decode(after)]);let changed=0,outside=0;
 for(let y=0;y<800;y++)for(let x=0;x<800;x++){const i=(y*800+x)*4;if(Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]))>2){changed++;const u=((x+20)/1.4-r.cx)/r.rx,v=((y-120)/1.4-r.cy)/r.ry;if(Math.hypot(u,v)>1.03)outside++;}}
 return [changed,outside];
 }""",{'before':before,'after':after,'r':r})
 tag=f'{engine} {w}x{h} {recipe}';rec(tag+' real icing is clearly visible in the original PNG',changed>=100,changed);rec(tag+' every changed export pixel stays on the original treat surface',outside==0,outside);s=p.evaluate('KittyBakery.snapshot()');old=json.loads(raw);rec(tag+' frosting and original topping placement stay exact',s['design']['frosting']==old['design']['frosting'] and s['design']['decs']==old['design']['decs']);rec(tag+' no script or viewport errors',not errors and p.evaluate('document.documentElement.scrollWidth<=innerWidth+1&&document.documentElement.scrollHeight<=innerHeight+1'),errors);c.close()
def pong(b,engine,w,h):
 c=b.new_context(viewport={'width':w,'height':h},has_touch=True,device_scale_factor=2,reduced_motion='no-preference');c.add_init_script('localStorage.setItem("kittyArcadeMuted","1")');p=c.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.goto(BASE+'/classic-pong/',wait_until='networkidle');p.locator('#overlay button:text-is("Practice")').click();p.locator('#overlay button:text-is("Start")').click();p.wait_for_function('PawPong.snapshot().wait===0');x=p.evaluate('PawPong.snapshot().me.x');p.keyboard.down('ArrowRight');p.wait_for_timeout(150);p.keyboard.up('ArrowRight');right=p.evaluate('PawPong.snapshot().me.x');p.keyboard.down('ArrowLeft');p.wait_for_timeout(150);p.keyboard.up('ArrowLeft');left=p.evaluate('PawPong.snapshot().me.x');p.screenshot(path=str(OUT/f'{engine}-{w}x{h}-practice-playing.png'));rec(f'{engine} {w}x{h} actual Practice keyboard controls',right>x and left<right);rec(f'{engine} {w}x{h} polished court stays bounded without script errors',not errors and p.evaluate('PawPong.snapshot().bitmap<=2000000&&PawPong.snapshot().trail<=7&&document.documentElement.scrollHeight<=innerHeight+1'),errors);c.close()
with sync_playwright() as pw:
 for engine in ['chromium','webkit']:
  b=launch_chromium(pw) if engine=='chromium' else pw.webkit.launch()
  for w,h in [(390,844),(1440,900)]:
   for recipe in ['cupcake','cookie','cake']:bake(b,engine,w,h,recipe)
   pong(b,engine,w,h)
  b.close()
(OUT/'results.json').write_text(json.dumps(R,indent=2)+'\n');print(f'{sum(r["ok"] for r in R)}/{len(R)} finishing review checks passed');sys.exit(0 if all(r['ok'] for r in R) else 1)
