/* Deterministic companion movement, toy reservations and actual ball contact. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const M=require('../deploy/kitty-builder-isometric/model.js'),{Team}=require('../deploy/kitty-builder-isometric/companions.js');
let count=0;
function test(name,fn){fn();count++;console.log('OK '+name);}
function run(t,seconds,hz=60,inspect){for(let i=0;i<seconds*hz;i++){t.advance(1/hz);if(inspect)inspect(t);}}
function finish(t,seconds=120){for(let i=0;i<seconds*60&&t.phase!=='finished';i++)t.advance(1/60);assert.equal(t.phase,'finished');}
function safe(t){
 const [a,b]=t.cats;assert.ok(Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)>=.69,'kitties overlap');
 for(const w of t.walkers){
  assert.ok([w.cat.x,w.cat.y,w.cat.z,w.cat.dx,w.cat.dy].every(Number.isFinite));
  assert.ok(w.cat.x>=0&&w.cat.x<M.SIZE&&w.cat.y>=0&&w.cat.y<M.SIZE&&w.cat.z>=0&&w.cat.z<=3);
  const here=[w.graph.nodes.get(w.path[w.index]),w.graph.nodes.get(w.path[w.index+1])].find(n=>n&&Math.floor(w.cat.x+1e-9)===n.x&&Math.floor(w.cat.y+1e-9)===n.y);
  assert.ok(here,'kitty left its route');assert.ok(Math.abs(M.height(here,w.cat.x,w.cat.y)-w.cat.z)<1e-7,'kitty left its supporting surface');
 }
 const reserved=t.walkers.map(w=>t.reserved(w));assert.ok(![...reserved[0]].some(n=>reserved[1].has(n)),'routes share a reserved surface');
}
test('two named personalities spawn on distinct, reachable garden grass',()=>{
 const t=new Team(M.playgroundExample());assert.ok(t.ready);assert.deepEqual(t.walkers.map(w=>w.profile.name),['Pip','Mochi']);assert.equal(t.walkers[1].profile.pace,.82);safe(t);
});
test('both kitties complete real slide rides and trampoline bounces',()=>{
 const t=new Team(M.playgroundExample());run(t,180,60,safe);for(const w of t.walkers){assert.ok(w.metrics.slides>=2);assert.ok(w.metrics.bounces>=2);assert.ok(w.metrics.ramps>=2);}
});
test('both reach story three and cross the existing short and long bridges',()=>{
 const t=new Team(M.example());run(t,180,60,safe);for(const w of t.walkers){assert.equal(w.metrics.maxHeight,3);assert.ok(w.metrics.bridges>=4);assert.ok(w.metrics.ramps>=6);}
 const expanded=new Team(M.expansionExample());run(expanded,180,60,safe);for(const w of expanded.walkers){assert.ok(w.seen.has('bridge:i4'),'short bridge was not crossed');assert.ok(w.seen.has('bridge:i6'),'long bridge was not crossed');}
});
test('legacy gardens 1–4 remain unmodified while two kitties explore',()=>{
 for(let v=1;v<=4;v++){
  const raw=fs.readFileSync(path.join(__dirname,'fixtures/kitty-builder-isometric-v'+v+'.json'),'utf8'),objects=M.read(raw).objects,before=JSON.stringify(objects),t=new Team(objects);
  run(t,100,60,safe);assert.equal(JSON.stringify(objects),before);assert.deepEqual(t.design,objects);assert.equal(M.read(raw).status,'loaded');
 }
});
test('a complete yarn game follows real approaches and six end-to-end ball contacts',()=>{
 const t=new Team(M.playgroundExample());run(t,5);assert.ok(t.roll());let passes=0,previous=null;
 for(let i=0;i<120*120&&t.phase!=='finished';i++){
  t.advance(1/120);safe(t);
  if(t.ball){
   const first=t.graph.nodes.get(t.stations.ids[0]),last=t.graph.nodes.get(t.stations.ids[1]);
   assert.ok(t.walkers.every((w,i)=>w.current===t.stations.ids[i]));assert.equal(t.ball.z,M.height(first,first.x+.5,first.y+.5));assert.equal(t.ball.z,M.height(last,last.x+.5,last.y+.5));
   assert.ok(t.ball.x>=Math.min(first.x+.5,last.x+.5)&&t.ball.x<=Math.max(first.x+.5,last.x+.5));assert.ok(t.ball.y>=Math.min(first.y+.5,last.y+.5)&&t.ball.y<=Math.max(first.y+.5,last.y+.5));
   if(previous)assert.ok(Math.hypot(t.ball.x-previous.x,t.ball.y-previous.y)<.04,'ball jumped');previous={...t.ball};
  }
  if(t.metrics.passes>passes){const receiver=t.cats[t.turn];assert.ok(Math.abs(Math.hypot(t.ball.x-receiver.x,t.ball.y-receiver.y)-.32)<1e-7,'pass counted before contact');passes=t.metrics.passes;}
 }
 assert.equal(t.phase,'finished');assert.equal(passes,6);assert.equal(t.metrics.games,1);assert.ok(t.drain().some(e=>e.type==='friends'));
});
test('Roll again resets the play session without erasing cumulative visit passes',()=>{
 const t=new Team([]);assert.ok(t.roll());finish(t);assert.ok(t.roll());finish(t);assert.equal(t.metrics.passes,12);assert.equal(t.metrics.games,2);
});
test('rolling input spam cannot restart approaches or double-count a pass',()=>{
 const t=new Team([]);assert.ok(t.roll());for(let i=0;i<100;i++){assert.equal(t.roll(),false);t.advance(1/120);}assert.equal(t.metrics.games,0);finish(t);assert.equal(t.metrics.passes,6);
});
test('Explore cancels a rolling ball without moving either kitty or changing construction',()=>{
 const t=new Team(M.playgroundExample());t.roll();for(let i=0;i<6000&&t.phase!=='rolling';i++)t.advance(1/120);assert.equal(t.phase,'rolling');run(t,.7);const cats=M.clone(t.cats),design=M.clone(t.design);assert.ok(t.explore());assert.deepEqual(t.cats.map(({state,...c})=>c),cats.map(({state,...c})=>c));assert.equal(t.ball,null);run(t,40,60,safe);assert.deepEqual(t.design,design);
});
test('a request during ordinary walking finishes only the current edge before gathering',()=>{
 const t=new Team(M.example());run(t,1);assert.ok(t.walkers.some(w=>w.path.length-w.index>4));const cats=M.clone(t.cats);t.roll();assert.deepEqual(t.cats,cats);run(t,1.6);assert.notEqual(t.phase,'settling');safe(t);finish(t);
});
test('a yarn request safely finishes a live slide before gathering',()=>{
 const t=new Team(M.playgroundExample());for(let i=0;i<30000&&!t.walkers.some(w=>w.onSlide());i++)t.advance(1/120);assert.ok(t.walkers.some(w=>w.onSlide()));const p=M.clone(t.cats);assert.ok(t.roll());assert.deepEqual(t.cats,p);finish(t);assert.equal(t.metrics.passes,6);
});
test('a yarn request safely finishes a live bounce before gathering',()=>{
 const t=new Team(M.playgroundExample());for(let i=0;i<30000&&!t.walkers.some(w=>w.activity);i++)t.advance(1/120);assert.ok(t.walkers.some(w=>w.activity));const p=M.clone(t.cats);assert.ok(t.roll());assert.deepEqual(t.cats,p);finish(t);assert.equal(t.metrics.passes,6);
});
test('paused exploration, gathering, rolling and celebration freeze exactly',()=>{
 for(const phase of ['exploring','gathering','rolling','celebrating']){
  const t=new Team([]);if(phase!=='exploring')t.roll();for(let i=0;i<18000&&t.phase!==phase;i++)t.advance(1/120);assert.equal(t.phase,phase);
  t.paused=true;const before=t.snapshot();t.advance(1000);assert.equal(t.roll(),false);assert.equal(t.explore(),false);assert.deepEqual(t.snapshot(),before);t.paused=false;t.advance(1/60);assert.ok(t.time>before.time);
 }
});
test('camera selections change neither positions nor routes, including while paused',()=>{
 const t=new Team([]);run(t,3);t.paused=true;const w=t.snapshot().walkers;
 for(const id of ['mochi','pip','both']){assert.ok(t.setFocus(id));assert.deepEqual(t.snapshot().walkers,w);const target=t.cameraTarget();assert.ok([target.x,target.y,target.z,target.spread].every(Number.isFinite));}assert.equal(t.setFocus('__proto__'),false);
});
test('fixed-step movement is exactly equal at 60 and 120 Hz',()=>{
 for(const design of [[],M.playgroundExample(),M.example()]){const a=new Team(design),b=new Team(design);run(a,120,60);run(b,120,120);assert.deepEqual(a.snapshot(),b.snapshot());}
});
test('complete yarn motion and replay are exactly equal at 60 and 120 Hz',()=>{
 const a=new Team(M.playgroundExample()),b=new Team(M.playgroundExample());a.roll();b.roll();run(a,60,60);run(b,60,120);assert.deepEqual(a.snapshot(),b.snapshot());
});
test('invalid or enormous frame gaps cannot advance unbounded time',()=>{
 const t=new Team([]);for(const n of [NaN,Infinity,-1,0])t.advance(n);assert.equal(t.time,0);t.advance(10000);assert.ok(t.time<=.10000001);
});
test('a blocked gate refuses a second kitty without off-world spawning',()=>{
 const design=[[0,3],[1,4],[0,5]].map(([x,y],i)=>({id:'i'+i,type:'block',x,y,z:0,rot:0}));assert.equal(M.validate(design),'');const t=new Team(design);assert.equal(t.ready,false);const before=t.snapshot();run(t,100);assert.deepEqual(t.snapshot(),before);assert.equal(t.roll(),false);
});
test('a two-diamond pocket offers space feedback without a fake yarn win',()=>{
 const design=[[0,3],[1,4],[1,5],[0,6]].map(([x,y],i)=>({id:'i'+i,type:'block',x,y,z:0,rot:0}));assert.equal(M.validate(design),'');const t=new Team(design);assert.ok(t.ready);t.roll();run(t,2);assert.equal(t.mode,'explore');assert.equal(t.metrics.passes,0);assert.equal(t.metrics.games,0);assert.ok(t.drain().some(e=>e.type==='room'));
});
test('event queues remain bounded in unattended play',()=>{const t=new Team(M.playgroundExample());run(t,600);assert.ok(t.events.length<=16);assert.ok(t.walkers.every(w=>w.events.length<=16));assert.ok(t.drain().length<=16);assert.equal(t.events.length,0);});
test('custom yarn markers, editor history and serialized gardens stay independent',()=>{
 const e=new M.Editor(M.playgroundExample());assert.equal(e.place('yarn',3,2).error,'');const saved=JSON.stringify(e.save()),past=M.clone(e.past),t=new Team(e.objects);t.roll();finish(t);t.explore();run(t,60);assert.equal(JSON.stringify(e.save()),saved);assert.deepEqual(e.past,past);assert.equal(t.design.filter(p=>p.type==='yarn').length,1);assert.equal(M.VERSION,5);
});
test('a full 72-piece garden stays finite, collision-free and capable of real shared play',()=>{
 const design=[];for(let y=0;y<M.SIZE&&design.length<M.LIMIT;y++)for(let x=2;x<M.SIZE&&design.length<M.LIMIT;x++)if(x!==M.FLOWER.x||y!==M.FLOWER.y)design.push({id:'i'+design.length,type:'block',x,y,z:0,rot:0});
 assert.equal(design.length,72);assert.equal(M.validate(design),'');const t=new Team(design);run(t,90,60,safe);assert.ok(t.roll());finish(t);assert.equal(t.metrics.passes,6);safe(t);assert.deepEqual(t.design,design);
});
console.log(count+'/'+count+' Builder companion model checks passed');
