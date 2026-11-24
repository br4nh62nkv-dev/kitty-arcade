"""Exercise the actual floating artwork and its matching touchscreen targets."""

SIZES=[('small',375,667),('phone',390,844),('large-phone',430,932),('landscape',844,390),
       ('small-landscape',667,375),('tablet',768,1024),('tablet-landscape',1024,768),('desktop',1440,1000)]

def run_motion_checks(browser,engine,base,out,rec):
 def state(p):return p.evaluate('KittyBalloons.snapshot()')
 def settle(p):p.evaluate('() => new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))')
 def motion_button(p):
  button=p.locator('[data-balloon-motion]:visible').first
  if button.count():button.click();return
  p.locator('#help').click();p.locator('#helpDialog [data-balloon-motion]').click()
  p.locator('#helpDialog button[type=submit]').click();p.locator('#resume').click()
 def touch(p,b):
  r=p.locator('#scene').bounding_box();p.touchscreen.tap(r['x']+b['x'],r['y']+b['y'])
 for label,w,h in SIZES:
  name=engine+' '+label+' floating'
  c=browser.new_context(viewport={'width':w,'height':h},has_touch=True,device_scale_factor=2,reduced_motion='no-preference')
  c.add_init_script('localStorage.setItem("kittyArcadeMuted","1")')
  p=c.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
  p.on('response',lambda r:errors.append(str(r.status)+' '+r.url) if r.status>=400 else None)
  try:
   p.goto(base+'/kitty-balloon-pop/',wait_until='networkidle')
   # A loaded document need not have presented its first animation frame yet.
   # Wait for automatic flight readiness without supplying any player input.
   p.wait_for_function('!KittyBalloons.snapshot().paused&&KittyBalloons.snapshot().time>.12',timeout=10000)
   before=state(p);p.wait_for_timeout(1200);after=state(p)
   rec(name+' default is visibly moving rather than stationary',not after['calm'] and all(a['id']==b['id'] and b['y']-a['y']>8 for a,b in zip(after['balloons'],before['balloons'])))
   rec(name+' independent paths weave and tilt',any(abs(a['x']-b['x'])>1 for a,b in zip(after['balloons'],before['balloons'])) and any(abs(a['angle']-b['angle'])>.015 for a,b in zip(after['balloons'],before['balloons'])))
   rec(name+' drawn balloon centers and real touch targets stay aligned',p.evaluate('''() => {
    const s=document.querySelector('#scene').getBoundingClientRect();
    return KittyBalloons.snapshot().balloons.filter(b=>b.alive).every(b=>{
     const r=document.querySelector('[data-slot="'+b.slot+'"]').getBoundingClientRect();
     return Math.abs(r.x+r.width/2-s.x-b.x)<1&&Math.abs(r.y+r.height/2-s.y-b.y)<1;
    });}'''))
   b=after['balloons'][2];s=p.locator('#scene').bounding_box();p.mouse.move(s['x']+b['x'],s['y']+b['y']);p.mouse.down();held=state(p);p.wait_for_timeout(450);later=state(p)
   a0=next(v for v in held['balloons'] if v['id']==b['id']);a1=next(v for v in later['balloons'] if v['id']==b['id'])
   rec(name+' touching holds the balloon still for a forgiving pop',held['gesture'] and a0['held'] and all(a0[k]==a1[k] for k in ['x','y','angle','sway','scale']))
   rec(name+' other balloons keep floating during a held touch',abs(held['balloons'][1]['y']-later['balloons'][1]['y'])>3)
   count=later['popped'];p.mouse.up();rec(name+' release pops the balloon that was held',state(p)['popped']==count+1 and not state(p)['gesture'])
   p.wait_for_function('KittyBalloons.snapshot().balloons.every(b=>b.alive)')
   p.locator('#pause').click();settle(p);paused=state(p);p.wait_for_timeout(250)
   rec(name+' Pause freezes every flight and its effects',state(p)==paused)
   p.evaluate('''() => document.querySelector('#resume').addEventListener('click',()=>{
    window.__resumeTiming={wall:performance.now(),simulation:KittyBalloons.snapshot().time};
   },{once:true,capture:true})''')
   p.locator('#resume').click();p.wait_for_function('KittyBalloons.snapshot().time>window.__resumeTiming.simulation')
   timing=p.evaluate('''() => ({paused:KittyBalloons.snapshot().paused,
    elapsed:(performance.now()-__resumeTiming.wall)/1000,
    advanced:KittyBalloons.snapshot().time-__resumeTiming.simulation})''')
   rec(name+' Resume advances without a hidden time jump',not timing['paused'] and 0<timing['advanced']<=timing['elapsed']+.04,timing)
   motion_button(p);settle(p);a=state(p);p.wait_for_timeout(250);b0=state(p)
   rec(name+' Calm is an explicit usable alternative',a['calm'] and [(v['id'],v['x'],v['y'],v['angle']) for v in a['balloons']]==[(v['id'],v['x'],v['y'],v['angle']) for v in b0['balloons']])
   # Existing device preferences remain the default, with a deliberate in-game opt-in.
   p.emulate_media(reduced_motion='reduce');settle(p);rec(name+' device reduced motion defaults to Calm',state(p)['calm'])
   motion_button(p);settle(p);a=state(p);p.wait_for_timeout(800);b0=state(p)
   rec(name+' an explicit Floating choice works on reduced-motion devices',not b0['calm'] and any(a0['id']==a1['id'] and abs(a0['y']-a1['y'])>6 for a0,a1 in zip(a['balloons'],b0['balloons'])))
   rec(name+' opt-in preserves reduced-motion effects',b0['particles']==0 and b0['surprises']==0)
   # Sample many real rendered frames without mutating or advancing the game model directly.
   p.clock.install()
   p.evaluate('''() => {
    window.__flightProbe={frames:0,overlaps:0,aligned:true,bounded:true};
    function check(){const s=KittyBalloons.snapshot(),v=window.__flightProbe;
     const box=document.querySelector('#scene').getBoundingClientRect();
     const rs=s.balloons.filter(b=>b.alive).map(b=>({b,r:document.querySelector('[data-slot="'+b.slot+'"]').getBoundingClientRect()}));
     v.frames++;v.bounded&&=s.balloons.length===4&&s.particles<=80&&s.surprises<=2&&s.sprites<=18;
     for(let i=0;i<rs.length;i++){
      const {b,r}=rs[i];v.aligned&&=Math.abs(r.x+r.width/2-box.x-b.x)<1&&Math.abs(r.y+r.height/2-box.y-b.y)<1;
      for(let j=i+1;j<rs.length;j++){const q=rs[j].r;
       if(r.right>q.left+1&&q.right>r.left+1&&r.bottom>q.top+1&&q.bottom>r.top+1)v.overlaps++;
      }
     }
     if(v.frames<1700)requestAnimationFrame(check);
    }requestAnimationFrame(check);
   }''')
   a=state(p);p.clock.run_for(15000);b0=state(p);probe=p.evaluate('__flightProbe')
   rec(name+' many moving frames keep touch targets separated',probe['frames']>800 and probe['overlaps']==0,probe)
   rec(name+' live target alignment and effect limits persist',probe['aligned'] and probe['bounded'])
   rec(name+' missed balloons recycle without any penalty',b0['popped']==a['popped'] and b0['completed']==a['completed'] and any(v['id']!=u['id'] for v,u in zip(a['balloons'],b0['balloons'])))
   p.locator('#pause').click();p.screenshot(path=str(out/(engine+'-'+label+'-motion-paused.png')))
   rec(name+' responsive controls remain on screen',p.evaluate('document.documentElement.scrollWidth<=innerWidth+1&&document.documentElement.scrollHeight<=innerHeight+1'))
   rec(name+' has no script or asset errors',not errors,errors)
  finally:c.close()
