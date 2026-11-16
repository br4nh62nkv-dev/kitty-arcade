/* Geometry and path tests for the separate isometric experiment. Node 18+, no dependencies. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),M=require('../deploy/kitty-builder-isometric/model.js');
const legacy=JSON.parse(fs.readFileSync(path.join(__dirname,'fixtures/kitty-builder-isometric-v1.json'),'utf8'));
let count=0;
function test(name,fn){fn();count++;console.log('OK '+name);}
test('camera rotations and inverse preserve world coordinates at every angle',()=>{for(let turn=-4;turn<=8;turn++)for(const [x,y] of [[0,0],[6,6],[.5,5.5],[3.7,1.1],[-.2,7]]){const v=M.toView(x,y,turn),w=M.fromView(v.x,v.y,turn);assert.ok(Math.abs(w.x-x)<1e-9&&Math.abs(w.y-y)<1e-9);}});
test('camera-relative nudges follow their displayed directions',()=>{for(let turn=0;turn<4;turn++)for(const [x,y] of M.DIRS){const world=M.viewDelta(x,y,4-turn),view=M.viewDelta(world.x,world.y,turn);assert.deepEqual(view,{x,y});}});
test('example is valid and bridge has two distinct cells',()=>{assert.equal(M.validate(M.example()),'');assert.equal(M.cells(M.example()[3]).length,2);});
test('unsupported bridges, overlap, protected spaces and out-of-bounds are rejected',()=>{
  for(const p of [{id:'i1',type:'bridge',x:2,y:2,rot:0},{id:'i1',type:'block',x:0,y:4,rot:0},{id:'i1',type:'block',x:4,y:1,rot:0},{id:'i1',type:'block',x:M.SIZE,y:0,rot:0}])assert.ok(M.validate([p]));
  assert.ok(M.validate([{id:'i1',type:'block',x:0,y:0,rot:0},{id:'i2',type:'ramp',x:0,y:0,rot:0}]));
});
test('support removal and movement are atomic, bridge removal permits support editing',()=>{
  const e=new M.Editor(legacy.objects),before=JSON.stringify(e.save());assert.ok(e.remove('i2'));assert.ok(e.move('i3',5,5));assert.equal(JSON.stringify(e.save()),before);assert.equal(e.remove('i4'),'');assert.equal(e.remove('i2'),'');
});
test('undo/redo restores a complete connected construction',()=>{const e=new M.Editor(legacy.objects);e.remove('i4');e.remove('i2');assert.ok(e.undo());assert.ok(e.undo());assert.deepEqual(e.objects,legacy.objects);assert.ok(e.redo());assert.equal(e.objects.length,4);});
test('history is bounded and a new edit replaces the redo branch',()=>{const e=new M.Editor([]);for(let i=0;i<80;i++)e.change([{id:'i1',type:'block',x:i%2,y:0,rot:0}]);assert.equal(e.past.length,30);e.undo();e.place('block',2,0);assert.equal(e.future.length,0);});
test('save round trip accepts only whitelisted data and preserves input',()=>{
  const raw=JSON.stringify({version:2,objects:M.example().map(p=>({...p,ignored:'untrusted'}))}),r=M.read(raw);assert.equal(r.status,'loaded');assert.deepEqual(r.objects,M.example());assert.equal(M.read(JSON.stringify({version:1,objects:[]})).objects.length,0);
});
test('corrupt, malicious and oversized saves fall back; future saves are distinguished',()=>{
  for(const raw of ['no','null','{}','x'.repeat(32769),JSON.stringify({version:1,objects:[{id:'i1',type:'__proto__',x:0,y:0,rot:0}]})])assert.equal(M.read(raw).status,'invalid');
  assert.equal(M.read('{"version":9}').status,'future');assert.equal(M.read(null).status,'new');
});
test('ground beneath a bridge remains separate from its deck',()=>{const g=M.buildGraph(M.example());assert.ok(g.nodes.has('g:3:4'));assert.ok(g.nodes.has('p:i4:0'));assert.ok(!g.edges.get('g:3:4').includes('p:i4:0'));assert.ok(!g.nodes.has('g:2:4'));});
test('lookout route climbs and crosses both bridge cells',()=>{const g=M.buildGraph(legacy.objects),r=M.route(g,M.startId(),M.lookout(g));assert.deepEqual(r,['g:0:4','p:i1:0','p:i2:0','p:i4:0','p:i4:1','p:i3:0']);});
test('isolated blocks cannot be climbed from adjacent grass',()=>{const g=M.buildGraph([{id:'i1',type:'block',x:2,y:2,rot:0}]);assert.equal(M.lookout(g),null);assert.deepEqual(M.route(g,M.startId(),'p:i1:0'),[]);});
test('ramps connect ground and elevated block only along their axis in all four directions',()=>{
  for(let rot=0;rot<4;rot++){
    const [dx,dy]=M.DIRS[rot],g=M.buildGraph([{id:'i1',type:'ramp',x:2,y:2,rot},{id:'i2',type:'block',x:2+dx,y:2+dy,rot:0}]);
    const edges=g.edges.get('p:i1:0');assert.ok(edges.includes(`g:${2-dx}:${2-dy}`));assert.ok(edges.includes('p:i2:0'));assert.equal(edges.length,2);
    assert.equal(M.height(g.nodes.get('p:i1:0'),2.5-dx*.5,2.5-dy*.5),0);assert.equal(M.height(g.nodes.get('p:i1:0'),2.5+dx*.5,2.5+dy*.5),1);
  }
});
test('bridges require support beyond both ends in every orientation',()=>{
  for(let rot=0;rot<4;rot++){
    const [dx,dy]=M.DIRS[rot],objects=[{id:'i1',type:'bridge',x:2,y:2,rot},{id:'i2',type:'block',x:2-dx,y:2-dy,rot:0},{id:'i3',type:'block',x:2+2*dx,y:2+2*dy,rot:0}];
    assert.equal(M.validate(objects),'');const g=M.buildGraph(objects);assert.deepEqual(M.route(g,'p:i2:0','p:i3:0'),['p:i2:0','p:i1:0','p:i1:1','p:i3:0']);
    assert.ok(M.validate(objects.slice(0,2)));
  }
});
test('every traversable edge is reciprocal and matches height at the shared boundary',()=>{
  const g=M.buildGraph(M.example());for(const [id,edges] of g.edges)for(const next of edges){const a=g.nodes.get(id),b=g.nodes.get(next);assert.ok(g.edges.get(next).includes(id));assert.equal(M.height(a,(a.x+b.x+1)/2,(a.y+b.y+1)/2),M.height(b,(a.x+b.x+1)/2,(a.y+b.y+1)/2));}
});
test('kitty follows surfaces continuously without hovering before or falling after a ramp',()=>{
  const s=new M.Simulation(M.example());let prev={...s.cat};for(let i=0;i<3600;i++){
    s.advance(M.STEP);const c=s.cat;assert.ok(Math.abs(c.z-prev.z)<=1.35*M.STEP+1e-7);assert.ok(Math.hypot(c.x-prev.x,c.y-prev.y)<=1.35*M.STEP+1e-7);
    const surfaces=s.graph.at.get(Math.floor(c.x)+','+Math.floor(c.y));assert.ok(surfaces.some(n=>Math.abs(M.height(n,c.x,c.y)-c.z)<1e-7));prev={...c};
  }
  assert.ok(s.metrics.bridges>0&&s.metrics.ramps>0&&s.metrics.flowers>0&&s.metrics.lookouts>0);assert.equal(s.metrics.maxHeight,1);
});
test('60 Hz and 120 Hz produce identical state',()=>{const a=new M.Simulation(M.example()),b=new M.Simulation(M.example());for(let i=0;i<1200;i++)a.advance(1/60);for(let i=0;i<2400;i++)b.advance(1/120);assert.deepEqual(a.snapshot(),b.snapshot());});
test('pause freezes the simulation and bounded catch-up prevents a background time jump',()=>{const s=new M.Simulation(M.example());s.paused=true;const before=s.snapshot();s.advance(50);assert.deepEqual(s.snapshot(),before);s.paused=false;s.advance(50);assert.ok(s.time<=.100001);s.advance(NaN);assert.ok(Number.isFinite(s.time));});
test('long play keeps events, graph and route bounded',()=>{const s=new M.Simulation(M.example());for(let i=0;i<72000;i++)s.advance(M.STEP);assert.ok(s.events.length<=16);assert.ok(s.seen.size<20);assert.ok(s.graph.nodes.size<=M.SIZE*M.SIZE+M.LIMIT*4);assert.ok(s.path.length<=s.graph.nodes.size);assert.equal(M.validate(s.design),'');});
test('version 1 fixture loads without moving, renaming or dropping pieces',()=>{const raw=JSON.stringify(legacy),read=M.read(raw);assert.equal(read.status,'loaded');assert.equal(read.legacy,true);assert.deepEqual(read.objects,legacy.objects);assert.equal(JSON.stringify(legacy),raw);assert.equal(new M.Editor(read.objects).save().version,2);});
test('legacy records cannot smuggle new pieces or larger coordinates into version 1',()=>{assert.equal(M.read(JSON.stringify({version:1,objects:[{id:'i1',type:'tree',x:1,y:1,rot:0}]})).status,'invalid');assert.equal(M.read(JSON.stringify({version:1,objects:[{id:'i1',type:'block',x:8,y:1,rot:0}]})).status,'invalid');});
test('new example reaches a long bridge and every cell of its raised platform',()=>{const g=M.buildGraph(M.example());assert.equal(M.validate(M.example()),'');const r=M.route(g,M.startId(),M.lookout(g));assert.ok(r.includes('p:i6:0')&&r.includes('p:i6:3'));for(let i=0;i<4;i++)assert.ok(M.route(g,M.startId(),'p:i7:'+i).length>1);});
test('long bridges span four cells with supports beyond both ends in every orientation',()=>{for(let rot=0;rot<4;rot++){const [dx,dy]=M.DIRS[rot],p={id:'i1',type:'longbridge',x:5,y:5,rot},objects=[p,{id:'i2',type:'block',x:5-dx,y:5-dy,rot:0},{id:'i3',type:'block',x:5+dx*4,y:5+dy*4,rot:0}];assert.equal(M.cells(p).length,4);assert.equal(M.validate(objects),'');const g=M.buildGraph(objects);assert.equal(M.route(g,'p:i2:0','p:i3:0').length,6);assert.ok(M.validate(objects.slice(0,2)));}});
test('a platform has four top cells and walkable ground beneath each one',()=>{const p={id:'i1',type:'platform',x:7,y:7,rot:0},g=M.buildGraph([p]);assert.equal(M.cells(p).length,4);for(let i=0;i<4;i++){const c=M.cells(p)[i];assert.ok(g.nodes.has('g:'+c.x+':'+c.y));assert.ok(g.nodes.has('p:i1:'+i));assert.ok(!g.edges.get('g:'+c.x+':'+c.y).includes('p:i1:'+i));}});
test('platforms support bridges and cannot be moved while a bridge depends on them',()=>{const e=new M.Editor(M.example()),before=M.clone(e.objects);assert.ok(e.move('i7',9,6));assert.ok(e.remove('i7'));assert.deepEqual(e.objects,before);assert.equal(e.remove('i6'),'');assert.equal(e.move('i7',8,5),'');});
test('scenery matches its physical rule: flowers are walkable and trees block their patch',()=>{const g=M.buildGraph([{id:'i1',type:'flowers',x:6,y:6,rot:0},{id:'i2',type:'tree',x:7,y:7,rot:0}]);assert.ok(g.nodes.has('g:6:6'));assert.ok(!g.nodes.has('g:7:7'));assert.ok(!g.nodes.has('p:i1:0'));assert.ok(M.route(g,M.startId(),'g:6:6').length>0);});
test('multi-cell objects respect expanded boundaries and all overlap checks',()=>{for(const p of [{id:'i1',type:'platform',x:11,y:11,rot:0},{id:'i1',type:'longbridge',x:9,y:10,rot:0}])assert.ok(M.validate([p]));assert.ok(M.validate([{id:'i1',type:'platform',x:8,y:8,rot:0},{id:'i2',type:'flowers',x:9,y:9,rot:0}]));});
test('version 2 round trip preserves all new object types and far-edge coordinates',()=>{const objects=M.example().concat({id:'i15',type:'flowers',x:11,y:11,rot:0}),saved=new M.Editor(objects).save(),read=M.read(JSON.stringify(saved));assert.equal(saved.version,2);assert.equal(read.status,'loaded');assert.deepEqual(read.objects,objects);});
test('expanded object limit is bounded and a full design remains navigable',()=>{const objects=[];for(let y=0;y<M.SIZE;y++)for(let x=0;x<M.SIZE;x++){if((x===M.GATE.x&&y===M.GATE.y)||(x===M.FLOWER.x&&y===M.FLOWER.y))continue;if(objects.length<M.LIMIT)objects.push({id:'i'+(objects.length+1),type:'flowers',x,y,rot:0});}assert.equal(objects.length,72);assert.equal(M.validate(objects),'');assert.ok(M.validate(objects.concat({id:'i99',type:'flowers',x:11,y:11,rot:0})));const s=new M.Simulation(objects);for(let i=0;i<3600;i++)s.advance(M.STEP);assert.ok(s.metrics.flowers>0);assert.ok(s.graph.nodes.size<=M.SIZE*M.SIZE+M.LIMIT*4);});
console.log(`${count} model checks passed`);
