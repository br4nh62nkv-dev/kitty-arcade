/* Run with node tools/test_tower_model.cjs. No npm dependencies. */
const assert=require('node:assert/strict');
const {Game,MODES,overlap,environment}=require('../deploy/kitty-tower/model.js');
let checks=0;
function check(name,fn){fn();checks++;console.log('OK',name);}
function advance(g,t){for(let n=0;n<Math.round(t*120);n++)g.advance(1/120);}
function land(g,offset){g.active.x=g.top.x+offset;assert.equal(g.drop(),true);advance(g,.7);}
check('overlap keeps precisely the supported interval on both sides',()=>{
  for(const offset of [-40,40]){const p=overlap({x:200,w:200},{x:200+offset,w:200},MODES.little,0);assert.equal(p.w,160);assert.equal(p.x,200+offset/2);assert.equal(p.perfect,false);assert.equal(p.miss,false);assert.equal(p.cut,40);}
});
check('total miss and nonviable slivers fail, boundary support remains valid',()=>{
  assert.equal(overlap({x:200,w:100},{x:300,w:100},MODES.little,0).miss,true);
  assert.equal(overlap({x:200,w:100},{x:281,w:100},MODES.little,0).miss,true);
  assert.equal(overlap({x:200,w:100},{x:280,w:100},MODES.little,0).miss,false);
});
check('perfect tolerance is generous in Little Builder and tighter in Challenge',()=>{
  const top={x:200,w:200},block={x:207,w:200};
  assert.equal(overlap(top,block,MODES.little,0).perfect,true);
  assert.equal(overlap(top,block,MODES.challenge,0).perfect,false);
});
check('recovery requires a streak, restores only a small amount, and is capped',()=>{
  const top={x:200,w:100},block={x:200,w:100};assert.equal(overlap(top,block,MODES.little,1).w,100);assert.equal(overlap(top,block,MODES.little,2).w,104);
  assert.equal(overlap({x:200,w:257},{x:200,w:257},MODES.little,50).w,258);
});
check('width recovery stays inside the playfield after an off-center run',()=>{
  const p=overlap({x:350,w:70},{x:350,w:70},MODES.little,9);assert.equal(p.w,72);assert.ok(p.x+p.w/2<=386);
});
check('rapid input produces one drop and one floor',()=>{
  const g=new Game();g.reset('little');g.active.x=200;assert.equal(g.drop(),true);for(let i=0;i<100;i++)assert.equal(g.drop(),false);advance(g,.7);assert.equal(g.floor,1);assert.equal(g.phase,'moving');
});
check('imperfect landings narrow the stack and perfect streaks can recover',()=>{
  const g=new Game();g.reset('little');land(g,35);assert.equal(g.top.w,223);land(g,0);land(g,0);assert.equal(g.top.w,223);land(g,0);assert.equal(g.top.w,227);assert.equal(g.streak,3);
});
check('misses end gently without awarding a floor',()=>{
  const g=new Game();g.reset('challenge');g.active.x=g.top.x+g.top.w;g.drop();advance(g,1.2);assert.equal(g.phase,'over');assert.equal(g.floor,0);assert.equal(g.drain().filter(e=>e.type==='over').length,1);
});
check('no random collapse through a 60-floor run in either mode',()=>{
  for(const mode of Object.keys(MODES)){const g=new Game();g.reset(mode);for(let i=0;i<60;i++)land(g,0);assert.equal(g.floor,60);assert.equal(g.phase,'moving');assert.ok(g.top.w<=MODES[mode].width);assert.equal(environment(g.floor),3);}
});
check('60 Hz and 120 Hz movement agree',()=>{
  const a=new Game(),b=new Game();a.reset('challenge');b.reset('challenge');for(let i=0;i<600;i++)a.advance(1/60);for(let i=0;i<1200;i++)b.advance(1/120);assert.ok(Math.abs(a.active.x-b.active.x)<1e-7);assert.equal(a.active.dir,b.active.dir);assert.ok(Math.abs(a.time-b.time)<1e-7);
});
check('pause freezes every model value; tab gaps cannot fast-forward',()=>{
  const g=new Game();g.reset('little');g.paused=true;const before=g.snapshot();g.advance(20);assert.deepEqual(g.snapshot(),before);g.paused=false;g.advance(20);assert.ok(g.time<=.10001);assert.ok(g.active.x>=g.active.w/2+14);
});
check('all environment boundaries match the brief',()=>{
  assert.deepEqual([0,10,11,25,26,50,51].map(environment),[0,0,1,1,2,2,3]);
});
check('difficulty speeds are bounded and recent-floor memory stays bounded',()=>{
  const g=new Game();g.reset('challenge');for(let i=0;i<180;i++)land(g,0);assert.equal(g.floor,180);assert.equal(g.stack.length,160);assert.equal(g.speed,MODES.challenge.maxSpeed);
});
console.log(`${checks}/${checks} model checks passed`);
