/* Pure acceptance tests for construction support, save safety and fixed-step toy physics. */
const assert=require('node:assert/strict');
const M=require('../deploy/kitty-builder/model.js');
let passed=0;
function test(name,run){try{run();passed++;console.log('OK '+name);}catch(e){console.error('FAIL '+name);throw e;}}
function advance(sim,seconds,hz=120){for(let i=0;i<seconds*hz;i++)sim.advance(1/hz);}
function sorted(objects){return M.clone(objects).sort((a,b)=>a.id.localeCompare(b.id));}
const block=(id,x,y=400)=>({id,type:'block',x,y,flip:false});
test('starter is supported, includes every piece, and preserves the kitty gate',()=>{
  assert.equal(M.layoutError(M.starter()),'');
  assert.deepEqual([...new Set(M.starter().map(p=>p.type))].sort(),Object.keys(M.TYPES).sort());
  assert.match(M.layoutError([block('p1',16)]),/gate/);
});
test('unsupported bridges, floating blocks, overlap and world escapes are rejected',()=>{
  assert.match(M.layoutError([{id:'p1',type:'bridge',x:272,y:336}]),/both ends/);
  assert.match(M.layoutError([block('p1',224,300)]),/ground|blocks/);
  assert.match(M.layoutError([block('p1',224),block('p2',240)]),/room/);
  assert.match(M.layoutError([block('p1',780)]),/garden/);
  assert.match(M.layoutError([{id:'p1',type:'constructor',x:224,y:400}]),/piece/);
});
test('two ground supports make a real elevated bridge; one support is insufficient',()=>{
  const objects=[block('p1',224),block('p2',416),{id:'p3',type:'bridge',x:272,y:336,flip:false}];
  assert.equal(M.layoutError(objects),'');
  assert.match(M.layoutError(objects.filter(p=>p.id!=='p2')),/both ends/);
});
test('moving or deleting a supporting block is atomic and cannot leave a floating bridge',()=>{
  const e=new M.Editor(M.starter()),before=e.save();
  assert.ok(e.remove('p2'));assert.deepEqual(e.save(),before);
  assert.ok(e.move('p3',544,400));assert.deepEqual(e.save(),before);
});
test('flip, duplicate, delete, undo and redo retain exact editable designs',()=>{
  const e=new M.Editor([]),a=e.add('ramp',160,400);assert.equal(a.error,'');
  const original=e.save();assert.equal(e.flip(a.id),'');assert.equal(e.objects[0].flip,true);
  assert.ok(e.undo());assert.deepEqual(e.save(),original);assert.ok(e.redo());
  const copy=e.duplicate(a.id);assert.equal(copy.error,'');assert.equal(e.objects.length,2);
  assert.equal(e.remove(copy.id),'');assert.ok(e.undo());assert.equal(e.objects.length,2);
  assert.ok(e.undo());assert.equal(e.objects.length,1);assert.equal(e.add('ball',384,192).error,'');assert.equal(e.future.length,0);
});
test('history and object counts are bounded; imported large IDs do not exhaust IDs',()=>{
  const e=new M.Editor([block('p999999999',224)]);
  assert.equal(e.add('ball',384,192).error,'');
  assert.match(e.objects[1].id,/^p[0-9]{1,9}$/);
  const ramp=e.add('ramp',512,400);assert.equal(ramp.error,'');
  for(let i=0;i<100;i++)assert.equal(e.flip(ramp.id),'');
  assert.ok(e.past.length<=40);
  while(e.objects.length<M.LIMIT)assert.equal(e.add('ball',384,192).error,'');
  assert.ok(e.add('ball',384,192).error);assert.equal(e.objects.length,M.LIMIT);
});
test('save round trips retain IDs, types, orientation and placement without saving physics',()=>{
  const original={version:1,objects:M.starter()};
  const read=M.readDesign(JSON.stringify(original));
  assert.equal(read.status,'loaded');assert.deepEqual(sorted(read.objects),sorted(original.objects));
  const sim=new M.Simulation(original.objects);advance(sim,15);
  assert.deepEqual(sim.design,original.objects);
});
test('invalid, future, duplicate, unsafe and excessive save input is handled safely',()=>{
  assert.equal(M.readDesign('{oops').status,'invalid');
  assert.equal(M.readDesign(JSON.stringify({version:99,objects:[]})).status,'future');
  const objects=[block('p1',224),block('p1',400),{id:'p4',type:'__proto__',x:100,y:400},block('p8',224,160)];
  const recovered=M.readDesign(JSON.stringify({version:1,objects}));
  assert.equal(recovered.status,'recovered');assert.equal(recovered.objects.length,1);
  const balls=Array.from({length:100},(_,i)=>({id:'p'+(i+1),type:'ball',x:320,y:192}));
  assert.equal(M.readDesign(JSON.stringify({version:1,objects:balls})).objects.length,M.LIMIT);
  assert.equal(M.readDesign('x'.repeat(70000)).status,'invalid');
});
test('support recovery is independent of save ordering and rejects floating cycles',()=>{
  const restored=M.readDesign(JSON.stringify({version:1,objects:M.starter().reverse()}));
  assert.equal(restored.status,'loaded');
  const floating=[block('p1',224,300),{id:'p2',type:'bridge',x:272,y:236}];
  assert.equal(M.readDesign(JSON.stringify({version:1,objects:floating})).objects.length,0);
});
test('both kitten personalities actually climb, bridge, slide, bounce and nudge a toy',()=>{
  const sim=new M.Simulation(M.starter());advance(sim,25);
  for(const cat of sim.cats)for(const type of ['ramp','bridge','slide','bounce','nudge'])assert.equal(cat.seen[type],true,cat.id+' '+type);
  assert.ok(sim.cats[0].speed>sim.cats[1].speed);
  assert.notEqual(sim.cats[0].x,sim.cats[1].x);
});
test('60 Hz, 120 Hz and split rendering frames produce equivalent simulation states',()=>{
  const a=new M.Simulation(M.starter()),b=new M.Simulation(M.starter()),c=new M.Simulation(M.starter());
  advance(a,12,60);advance(b,12,120);
  for(let i=0;i<120;i++){c.advance(.03);c.advance(.02);c.advance(.05);}
  assert.deepEqual(a.snapshot(),b.snapshot());assert.deepEqual(a.snapshot(),c.snapshot());
});
test('a kitty celebrates a completed playground journey, then keeps exploring',()=>{
  const s=new M.Simulation(M.starter());let danced=false;
  for(let i=0;i<120*35;i++){s.advance(1/120);if(s.cats.some(c=>c.state==='dance'))danced=true;}
  assert.ok(danced);assert.ok(s.metrics.celebrate>=1);assert.ok(s.cats.some(c=>c.state!=='dance'));
});
test('pause freezes every simulated value and a long tab gap has bounded catch-up',()=>{
  const s=new M.Simulation(M.starter());advance(s,4);s.paused=true;
  const before=s.snapshot();s.advance(120);assert.deepEqual(s.snapshot(),before);
  s.paused=false;const time=s.time;s.advance(120);assert.ok(s.time-time<=.1000001);
});
test('balls roll down slopes and collide with the ground rather than falling through',()=>{
  const s=new M.Simulation([{id:'p1',type:'ramp',x:224,y:400,flip:true},{id:'p2',type:'ball',x:240,y:320}]);
  advance(s,3);assert.ok(s.balls[0].x>280);assert.ok(s.balls[0].vx>5);
  advance(s,4);assert.ok(s.balls[0].y<=M.GROUND-s.balls[0].r+.01);
});
test('trampolines bound bounce energy for cats and toys',()=>{
  const s=new M.Simulation([{id:'p1',type:'trampoline',x:320,y:400},{id:'p2',type:'ball',x:352,y:160}]);
  let lowest=Infinity,highest=0;
  for(let i=0;i<120*10;i++){s.advance(1/120);const b=s.balls[0];lowest=Math.min(lowest,b.y);highest=Math.max(highest,Math.abs(b.vy));assert.ok(b.y>=48&&b.y<=384);}
  assert.ok(lowest>=48);assert.ok(highest<=440.001);
});
test('long runs stay finite and in bounds without growing simulated arrays or freezing kittens',()=>{
  const s=new M.Simulation(M.starter()),positions=[[],[]];
  for(let i=0;i<120*180;i++){
    s.advance(1/120);
    if(i>120*160&&i%120===0)s.cats.forEach((c,j)=>positions[j].push(c.x));
    for(const body of [...s.cats,...s.balls]){assert.ok(Number.isFinite(body.x)&&Number.isFinite(body.y));assert.ok(body.x>=16&&body.x<=784);assert.ok(body.y>=48&&body.y<=400);}
    s.drain();
  }
  positions.forEach(xs=>assert.ok(Math.max(...xs)-Math.min(...xs)>30));
  assert.equal(s.cats.length,2);assert.equal(s.balls.length,1);assert.equal(s.pieces.length,6);assert.ok(s.events.length<=20);
});
test('a tall wall causes a visible turn; kittens never teleport onto its roof',()=>{
  const parts=[block('p1',160),block('p2',160,336),block('p3',160,272)];
  const s=new M.Simulation(parts);let turned=false;
  for(let i=0;i<120*20;i++){s.advance(1/120);for(const c of s.cats){assert.ok(c.x<160);assert.ok(c.y>300);if(c.dir<0)turned=true;}}
  assert.ok(turned);
});
test('maximum toy stress remains bounded, including coincident balls',()=>{
  const toys=Array.from({length:M.LIMIT},(_,i)=>({id:'p'+(i+1),type:'ball',x:384,y:160,flip:false}));
  const s=new M.Simulation(toys);advance(s,12);
  for(const b of s.balls){assert.ok(Number.isFinite(b.x)&&Number.isFinite(b.vy));assert.ok(b.x>=32&&b.x<=768);assert.ok(b.y>=48&&b.y<=384);}
  assert.equal(s.balls.length,M.LIMIT);
});
test('a full mixed garden keeps cached static geometry and bounded toy state',()=>{
  const structures=Array.from({length:20},(_,i)=>block('p'+(i+1),96+(i%10)*64,400-Math.floor(i/10)*64));
  const toys=Array.from({length:20},(_,i)=>({id:'p'+(i+21),type:'ball',x:384,y:160,flip:false}));
  const objects=structures.concat(toys);assert.equal(M.layoutError(objects),'');
  const s=new M.Simulation(objects),colliders=s.colliders;advance(s,10);
  assert.equal(s.colliders,colliders);assert.equal(s.colliders.length,20);
  for(const b of s.balls){assert.ok(Number.isFinite(b.x)&&Number.isFinite(b.y));assert.ok(b.x>=32&&b.x<=768&&b.y>=48&&b.y<=384);}
  assert.deepEqual(s.design,objects);
});
console.log(passed+'/'+passed+' Builder model checks passed');
