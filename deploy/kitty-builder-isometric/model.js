/* Isometric construction experiment: real grid depth, fixed elevations and explicit surface connections. */
(function(root){
  'use strict';
  const SIZE=12,LIMIT=72,STORIES=3,VERSION=5,YARN_LIMIT=3,STEP=1/120;
  const DIRS=[[1,0],[0,1],[-1,0],[0,-1]];
  const TYPES={
    block:{name:'Block',surface:true},ramp:{name:'Ramp',surface:true,turnable:true},
    stairs:{name:'Stairs',prefab:true,span:6,turnable:true},
    slide:{name:'Slide',surface:true,span:2,turnable:true},trampoline:{name:'Trampoline',surface:true},
    bridge:{name:'Bridge',surface:true,bridge:true,span:2,ground:true,turnable:true},
    longbridge:{name:'Long bridge',surface:true,bridge:true,span:4,ground:true,turnable:true},
    platform:{name:'Platform',surface:true,ground:true},
    flowers:{name:'Flowers',ground:true},tree:{name:'Tree'},yarn:{name:'Yarn',marker:true}
  };
  const isBridge=p=>!!TYPES[p?.type]?.bridge;
  const GATE={x:0,y:4},FLOWER={x:4,y:1};
  const clone=x=>JSON.parse(JSON.stringify(x));
  const key=(x,y)=>x+','+y;
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  const base=p=>p.z===undefined?0:p.z;
  const top=p=>base(p)+(['trampoline','yarn'].includes(p.type)?0:1);
  const isSlope=p=>p.type==='ramp'||p.type==='slide';
  const stairStories=p=>p.stories===undefined?STORIES:p.stories;
  const normalize=objects=>objects.map(p=>({...p,z:base(p||{})}));
  function volume(p){if(p.type==='yarn')return {low:base(p),high:base(p)};return {low:base(p)+(isBridge(p)||p.type==='platform'?.86:0),high:base(p)+(p.type==='flowers'?.28:p.type==='tree'?1.5:p.type==='trampoline'?.18:1)};}
  // Rotate points around the garden, without changing saved world coordinates.
  function toView(x,y,turn=0){switch(((turn%4)+4)%4){case 1:return {x:SIZE-y,y:x};case 2:return {x:SIZE-x,y:SIZE-y};case 3:return {x:y,y:SIZE-x};default:return {x,y};}}
  function fromView(x,y,turn=0){return toView(x,y,4-turn);}
  function viewDelta(x,y,turn=0){const a=toView(0,0,turn),b=toView(x,y,turn);return {x:b.x-a.x,y:b.y-a.y};}
  function cells(p){
    const d=DIRS[p?.rot];if(!d||!Object.hasOwn(TYPES,p?.type))return [];
    if(p.type==='platform')return [{x:p.x,y:p.y},{x:p.x+1,y:p.y},{x:p.x,y:p.y+1},{x:p.x+1,y:p.y+1}];
    return Array.from({length:p.type==='stairs'?stairStories(p)*2:TYPES[p.type].span||1},(_,i)=>({x:p.x+d[0]*i,y:p.y+d[1]*i}));
  }
  // A tool stamp, not a saved object: ordinary blocks and ramps remain editable.
  function staircase(p,existing=[]){
    const [dx,dy]=DIRS[p.rot],parts=[];let next=99999999;
    const used=new Set(existing.map(q=>q.id));
    const add=(type,offset,z)=>{while(used.has('i'+next))next--;const id='i'+next--;used.add(id);parts.push({id,type,x:p.x+dx*offset,y:p.y+dy*offset,rot:type==='ramp'?p.rot:0,z});};
    for(let floor=0;floor<stairStories(p);floor++){
      for(let z=0;z<floor;z++)add('block',floor*2,z);
      add('ramp',floor*2,floor);
      for(let z=0;z<=floor;z++)add('block',floor*2+1,z);
    }
    return parts;
  }
  function previewObjects(objects,p){if(TYPES[p.type]?.prefab&&(!Number.isInteger(stairStories(p))||stairStories(p)<1||stairStories(p)>STORIES))return objects.concat(p);return TYPES[p.type]?.prefab?objects.concat(staircase(p,objects)):objects.filter(q=>q.id!==p.id).concat(p);}
  function validate(objects){
    if(!Array.isArray(objects)||objects.length>LIMIT)return 'Your garden has room for 72 pieces. Put one away to add another.';
    const occupied=new Map(),ids=new Set();
    for(const p of objects){
      if(!p||!Object.hasOwn(TYPES,p.type)||TYPES[p.type].prefab||!/^i[0-9]{1,8}$/.test(p.id)||ids.has(p.id)||
        !Number.isInteger(p.x)||!Number.isInteger(p.y)||!Number.isInteger(p.rot)||p.rot<0||p.rot>3)return 'That piece could not be placed.';
      if(!Number.isInteger(base(p))||base(p)<0||base(p)>(p.type==='yarn'?STORIES:STORIES-1))return 'Build up to three stories high.';
      if(p.type==='tree'&&base(p)!==0)return 'Plant trees on the ground.';
      ids.add(p.id);
      for(const c of cells(p)){
        if(c.x<0||c.x>=SIZE||c.y<0||c.y>=SIZE)return 'Keep both ends inside the garden.';
        if(c.x===GATE.x&&c.y===GATE.y)return 'Leave Pip’s little gate clear.';
        if(c.x===FLOWER.x&&c.y===FLOWER.y)return 'Leave the flower patch clear.';
        if(p.type==='yarn')continue;
        const k=key(c.x,c.y),v=volume(p),at=occupied.get(k)||[];
        if(at.some(q=>{const w=volume(q);return Math.min(v.high,w.high)-Math.max(v.low,w.low)>1e-8;}))return 'A piece is already here on this story. Move it first.';
        at.push(p);occupied.set(k,at);
      }
    }
    const yarn=objects.filter(p=>p.type==='yarn');
    if(yarn.length>YARN_LIMIT)return 'Your hunt has room for three yarn balls.';
    if(new Set(yarn.map(p=>key(p.x,p.y)+','+p.z)).size!==yarn.length)return 'A yarn ball is already here.';
    if(yarn.length){const graph=buildGraph(objects);if(yarn.some(p=>!yarnSurface(graph,p)))return 'Put yarn on clear grass or a flat roof. Move it before covering this spot.';}
    for(const p of objects){
      if(p.type==='slide'&&slideLandings(objects,p).some(c=>!c.supported))return 'Leave a clear, flat landing at both ends of the slide.';
      if(supportPoints(objects,p).some(c=>!c.supported))return isBridge(p)?'A bridge needs a block or platform at each end, at the same height.':p.type==='flowers'?'Flowers need a flat roof underneath.':'Give every diamond a flat block or platform underneath.';
    }
    for(const p of objects){
      if(p.type==='trampoline'&&objects.some(q=>q.id!==p.id&&q.type!=='yarn'&&cells(q).some(c=>c.x===p.x&&c.y===p.y)&&volume(q).low<base(p)+1.65&&volume(q).high>base(p)+.18))return 'Leave clear space above the trampoline for a bounce.';
    }
    return '';
  }
  function slideLandings(objects,p){
    const [dx,dy]=DIRS[p.rot],z=base(p);
    return [{x:p.x-dx,y:p.y-dy},{x:p.x+dx*2,y:p.y+dy*2}].map(c=>{
      const at=objects.filter(q=>q.id!==p.id&&q.type!=='yarn'&&cells(q).some(v=>v.x===c.x&&v.y===c.y));
      const foundation=z===0||at.some(q=>['block','platform','bridge','longbridge'].includes(q.type)&&top(q)===z);
      const clear=!at.some(q=>q.type!=='flowers'&&volume(q).high>z+1e-8&&volume(q).low<z+.8-1e-8);
      return {...c,z,supported:c.x>=0&&c.x<SIZE&&c.y>=0&&c.y<SIZE&&foundation&&clear};
    });
  }
  function supportPoints(objects,p){
    if(p.type==='yarn')return [];
    if(TYPES[p.type]?.prefab)return cells(p).map(c=>({...c,z:0,supported:!objects.some(q=>cells(q).some(v=>v.x===c.x&&v.y===c.y))}));
    const flat=(c,z,types)=>objects.some(q=>q.id!==p.id&&types.includes(q.type)&&top(q)===z&&cells(q).some(v=>v.x===c.x&&v.y===c.y));
    if(isBridge(p)){
      const [dx,dy]=DIRS[p.rot],span=TYPES[p.type].span,z=top(p);
      return [{x:p.x-dx,y:p.y-dy},{x:p.x+dx*span,y:p.y+dy*span}].map(c=>({...c,z,supported:flat(c,z,['block','platform'])}));
    }
    const z=base(p),types=p.type==='flowers'?['block','platform','bridge','longbridge']:['block','platform'];
    const under=cells(p).map(c=>({...c,z,supported:z===0||flat(c,z,types)}));
    return p.type==='slide'?under.concat(slideLandings(objects,p)):under;
  }
  function legacyExample(){return [
    {id:'i1',type:'ramp',x:1,y:4,rot:0},
    {id:'i2',type:'block',x:2,y:4,rot:0},
    {id:'i3',type:'block',x:5,y:4,rot:0},
    {id:'i4',type:'bridge',x:3,y:4,rot:0},
    {id:'i5',type:'ramp',x:5,y:3,rot:1}
  ];}
  function expansionExample(){return legacyExample().concat([
    {id:'i6',type:'longbridge',x:6,y:4,rot:0},
    {id:'i7',type:'platform',x:10,y:4,rot:0},
    {id:'i8',type:'ramp',x:10,y:6,rot:3},
    {id:'i9',type:'flowers',x:3,y:7,rot:0},{id:'i10',type:'flowers',x:4,y:8,rot:0},{id:'i11',type:'flowers',x:8,y:2,rot:0},
    {id:'i12',type:'tree',x:7,y:8,rot:0},{id:'i13',type:'tree',x:9,y:9,rot:0},{id:'i14',type:'tree',x:2,y:9,rot:0}
  ]);}
  function example(){
    const objects=normalize(expansionExample());
    const add=(type,x,y,z=0,rot=0)=>objects.push({id:'i'+(objects.length+1),type,x,y,rot,z});
    add('ramp',2,10);add('block',3,10);add('block',4,10);add('ramp',4,10,1);
    add('block',5,10);add('block',5,10,1);add('block',6,10);add('block',6,10,1);add('ramp',6,10,2);
    add('block',7,10);add('block',7,10,1);add('block',7,10,2);
    for(const [x,y] of [[10,10],[11,10],[10,11],[11,11]]){add('block',x,y);add('block',x,y,1);}
    add('platform',10,10,2);add('bridge',8,10,2);return objects;
  }
  function playgroundExample(){return staircase({x:2,y:7,rot:0,stories:1}).concat([
    {id:'i1',type:'slide',x:4,y:4,rot:0,z:0},{id:'i2',type:'trampoline',x:7,y:7,rot:0,z:0}
  ]);}
  function read(raw){
    if(raw===null)return {objects:example(),status:'new'};
    let value;
    try{if(typeof raw!=='string'||raw.length>32768)throw Error();value=JSON.parse(raw);}catch(e){return {objects:example(),status:'invalid'};}
    if(value&&Number.isInteger(value.version)&&value.version>VERSION)return {objects:example(),status:'future'};
    if(!value||![1,2,3,4,VERSION].includes(value.version)||!Array.isArray(value.objects)||value.objects.length>LIMIT)return {objects:example(),status:'invalid'};
    const clean=value.objects.map(p=>p&&({id:p.id,type:p.type,x:p.x,y:p.y,rot:p.rot,z:value.version>=3?p.z:0}));
    if(value.version>=3&&clean.some(p=>!p||!Number.isInteger(p.z)))return {objects:example(),status:'invalid'};
    if(validate(clean))return {objects:example(),status:'invalid'};
    if(value.version===1&&(clean.length>18||clean.some(p=>!['block','ramp','bridge'].includes(p.type)||cells(p).some(c=>c.x>=6||c.y>=6))))return {objects:example(),status:'invalid'};
    if(value.version<5&&clean.some(p=>p.type==='yarn'))return {objects:example(),status:'invalid'};
    if(value.version<4&&clean.some(p=>['slide','trampoline'].includes(p.type)))return {objects:example(),status:'invalid'};
    if(value.version<3){const seen=new Set();for(const p of clean)for(const c of cells(p)){const k=key(c.x,c.y);if(seen.has(k))return {objects:example(),status:'invalid'};seen.add(k);}}
    return {objects:clean,status:'loaded',legacy:value.version===1,version:value.version};
  }
  class Editor{
    constructor(objects=example()){this.objects=normalize(clone(objects));this.past=[];this.future=[];this.sequence=1;}
    id(){while(this.objects.some(p=>p.id==='i'+this.sequence))this.sequence++;if(this.sequence>99999999)this.sequence=1;while(this.objects.some(p=>p.id==='i'+this.sequence))this.sequence++;return 'i'+this.sequence++;}
    change(next){
      next=normalize(next);
      const error=validate(next);if(error)return error;
      if(JSON.stringify(next)===JSON.stringify(this.objects))return '';
      this.past.push(clone(this.objects));if(this.past.length>30)this.past.shift();this.future=[];this.objects=clone(next);return '';
    }
    place(type,x,y,rot=0,z=0){const p={id:this.id(),type,x,y,rot,z};return {id:p.id,error:this.change(this.objects.concat(p))};}
    stamp(p){return this.change(previewObjects(this.objects,p));}
    move(id,x,y){return this.change(this.objects.map(p=>p.id===id?{...p,x,y}:p));}
    turn(id){return this.change(this.objects.map(p=>p.id===id?{...p,rot:(p.rot+1)%4}:p));}
    remove(id){return this.change(this.objects.filter(p=>p.id!==id));}
    undo(){if(!this.past.length)return false;this.future.push(clone(this.objects));this.objects=this.past.pop();return true;}
    redo(){if(!this.future.length)return false;this.past.push(clone(this.objects));this.objects=this.future.pop();return true;}
    save(){return {version:VERSION,objects:clone(this.objects)};}
  }
  function height(node,x,y){
    if(node.type==='ground')return 0;
    if(!isSlope(node))return top(node);
    const [dx,dy]=DIRS[node.rot];
    const u=clamp((x-(node.x+.5))*dx+(y-(node.y+.5))*dy+.5,0,1);
    return base(node)+(node.type==='slide'&&node.part===1?1-u:u);
  }
  function buildGraph(objects){
    const occupying=new Map(),nodes=new Map(),at=new Map(),edges=new Map();
    for(const p of objects)for(const c of cells(p)){const k=key(c.x,c.y);if(!occupying.has(k))occupying.set(k,[]);occupying.get(k).push(p);}
    function clear(node){
      const low=isSlope(node)?base(node):height(node,node.x+.5,node.y+.5),high=isSlope(node)?top(node):low;
      return !(occupying.get(key(node.x,node.y))||[]).some(p=>{if(p.id===node.owner||p.type==='flowers'||p.type==='yarn')return false;const v=volume(p);return v.high>low+1e-8&&v.low<high+.8-1e-8;});
    }
    function add(node){nodes.set(node.id,node);const k=key(node.x,node.y);if(!at.has(k))at.set(k,[]);at.get(k).push(node);edges.set(node.id,[]);}
    for(let y=0;y<SIZE;y++)for(let x=0;x<SIZE;x++){
      const node={id:'g:'+x+':'+y,type:'ground',x,y,rot:0,z:0};if(clear(node))add(node);
    }
    for(const p of objects.filter(p=>TYPES[p.type].surface))cells(p).forEach((c,i)=>{const node={id:'p:'+p.id+':'+i,owner:p.id,type:p.type,x:c.x,y:c.y,rot:p.rot,z:base(p),part:i};if(clear(node))add(node);});
    for(const a of nodes.values())for(const [dx,dy] of DIRS){
      for(const b of at.get(key(a.x+dx,a.y+dy))||[]){
        if(isSlope(a)&&Math.abs(DIRS[a.rot][0]*dx+DIRS[a.rot][1]*dy)!==1)continue;
        if(isSlope(b)&&Math.abs(DIRS[b.rot][0]*dx+DIRS[b.rot][1]*dy)!==1)continue;
        if(b.type==='slide'&&b.part===1&&!(a.owner===b.owner&&a.part===0))continue;
        if(a.type==='slide'&&a.part===1&&b.owner===a.owner)continue;
        const x=(a.x+b.x+1)/2,y=(a.y+b.y+1)/2;
        if(Math.abs(height(a,x,y)-height(b,x,y))<1e-8)edges.get(a.id).push(b.id);
      }
    }
    return {nodes,edges,at,objects};
  }
  function route(graph,start,goal){
    if(!graph.nodes.has(start)||!graph.nodes.has(goal))return [];
    const queue=[start],previous=new Map([[start,null]]);
    for(let i=0;i<queue.length;i++){
      const current=queue[i];if(current===goal)break;
      for(const next of graph.edges.get(current)||[])if(!previous.has(next)){previous.set(next,current);queue.push(next);}
    }
    if(!previous.has(goal))return [];
    const path=[];for(let p=goal;p!==null;p=previous.get(p))path.push(p);return path.reverse();
  }
  function slideRoute(graph,from,owner){
    const low=graph.nodes.get('p:'+owner+':0'),chute=graph.nodes.get('p:'+owner+':1');if(!low||!chute)return [];
    const entry=(graph.edges.get(low.id)||[]).find(id=>graph.nodes.get(id).owner!==owner);
    const exit=(graph.edges.get(chute.id)||[]).find(id=>graph.nodes.get(id).owner!==owner);
    if(!entry||!exit||!route(graph,exit,startId()).length)return [];
    const approach=route(graph,from,entry);return approach.length?approach.concat(low.id,chute.id,exit):[];
  }
  function plan(graph,from,target){const node=graph.nodes.get(target);return node?.type==='slide'?slideRoute(graph,from,node.owner):route(graph,from,target);}
  function yarnSurface(graph,p){return (graph.at.get(key(p.x,p.y))||[]).find(n=>!isSlope(n)&&n.type!=='trampoline'&&Math.abs(height(n,p.x+.5,p.y+.5)-base(p))<1e-8);}
  function yarnStatus(graph,objects=graph.objects){
    return objects.filter(p=>p.type==='yarn').map(p=>{const node=yarnSurface(graph,p),ready=!!node&&route(graph,startId(),node.id).length>0&&route(graph,node.id,startId()).length>0;return {markerId:p.id,id:node?.id||'missing:'+p.id,x:p.x,y:p.y,z:base(p),found:false,ready};});
  }
  function startId(){return 'g:'+GATE.x+':'+GATE.y;}
  function lookout(graph,from=startId()){
    let best=null,bestDistance=-1,bestHeight=-1;const distances=new Map([[from,0]]),queue=[from];
    for(let i=0;i<queue.length;i++)for(const next of graph.edges.get(queue[i])||[])if(!distances.has(next)){distances.set(next,distances.get(queue[i])+1);queue.push(next);}
    for(const node of graph.nodes.values()){
      if(!['block','platform'].includes(node.type))continue;
      const distance=distances.get(node.id);
      const z=height(node,node.x+.5,node.y+.5);
      if(distance>0&&(z>bestHeight||(z===bestHeight&&distance>bestDistance))){best=node.id;bestDistance=distance;bestHeight=z;}
    }
    return best;
  }
  class Simulation{
    constructor(objects){
      this.design=clone(objects);this.graph=buildGraph(this.design);this.current=startId();this.phase=0;
      this.cat={x:GATE.x+.5,y:GATE.y+.5,z:0,dx:1,dy:0,state:'walk'};
      this.time=0;this.accumulator=0;this.activity=null;this.pendingTarget=null;this.paused=false;this.wait=0;this.events=[];this.seen=new Set();
      this.metrics={ramps:0,bridges:0,lookouts:0,flowers:0,maxHeight:0,slides:0,bounces:0};
      this.path=[];this.index=0;this.goal=null;this.choose();
    }
    emit(type,owner){
      if(this.seen.has(type+':'+owner))return;
      this.seen.add(type+':'+owner);if(this.events.length<16)this.events.push({type});
    }
    choose(){
      if(this.design.some(p=>['slide','trampoline'].includes(p.type)))return this.choosePlayground();
      const high=lookout(this.graph,this.current),flower='g:'+FLOWER.x+':'+FLOWER.y;
      const goals=[high,flower,startId()];
      for(let attempts=0;attempts<3;attempts++){
        const target=goals[this.phase];
        const path=target?route(this.graph,this.current,target):[];
        if(path.length>1){this.path=path;this.index=0;this.goal=target;this.cat.state='walk';return;}
        this.phase=(this.phase+1)%3;
      }
      this.path=[this.current];this.index=0;this.cat.state='idle';this.emit('blocked','garden');
    }
    choosePlayground(){
      const goals=this.design.filter(p=>['slide','trampoline'].includes(p.type)).map(p=>({kind:p.type,id:'p:'+p.id+':0'})).concat([{kind:'lookout',id:lookout(this.graph,this.current)},{kind:'flower',id:'g:'+FLOWER.x+':'+FLOWER.y},{kind:'gate',id:startId()}]);
      this.cycleLength=goals.length;
      for(let i=0;i<goals.length;i++){
        const goal=goals[this.phase],path=goal.id?plan(this.graph,this.current,goal.id):[];
        if(path.length>1&&route(this.graph,path.at(-1),startId()).length){this.path=path;this.index=0;this.goal=path.at(-1);this.goalKind=goal.kind;this.cat.state='walk';return;}
        this.phase=(this.phase+1)%goals.length;
      }
      this.path=[this.current];this.index=0;this.goal=null;this.cat.state='idle';this.emit('blocked','garden');
    }
    onSlide(){
      const from=this.graph.nodes.get(this.path[this.index]),to=this.graph.nodes.get(this.path[this.index+1]);
      const node=[from,to].find(n=>n&&Math.floor(this.cat.x+1e-9)===n.x&&Math.floor(this.cat.y+1e-9)===n.y);
      return node?.type==='slide';
    }
    step(dt){
      this.time+=dt;
      if(this.activity){
        this.activity.elapsed=Math.min(this.activity.duration,this.activity.elapsed+dt);
        const t=this.activity.elapsed/.6,part=Math.min(1,Math.floor(t));this.cat.lift=Math.sin(Math.PI*Math.min(1,t-part))*(part===0?.85:.5);
        if(this.activity.elapsed>=this.activity.duration-1e-8){this.cat.lift=0;this.activity=null;this.cat.state='walk';if(this.index===this.path.length-1)this.arrive();}
        return;
      }
      if(this.pendingTarget&&!this.onSlide()&&this.go){const target=this.pendingTarget,guided=this.guided;this.pendingTarget=null;this.go(target);this.guided=guided;}
      if(this.wait>0){this.wait=Math.max(0,this.wait-dt);if(!this.wait){this.phase=(this.phase+1)%(this.cycleLength||3);this.choose();}return;}
      if(this.cat.state==='idle')return;
      const from=this.graph.nodes.get(this.path[this.index]),to=this.graph.nodes.get(this.path[this.index+1]);
      if(!to)return;
      const occupied=[from,to].find(n=>Math.floor(this.cat.x+1e-9)===n.x&&Math.floor(this.cat.y+1e-9)===n.y)||from;
      let speed=1.35;
      if(occupied.type==='slide'){
        const [dx,dy]=DIRS[occupied.rot],down=clamp((this.cat.x-occupied.x-.5)*dx+(this.cat.y-occupied.y-.5)*dy+.5,0,1);
        speed=occupied.part===1?.95+2.35*down:.95;
      }
      const tx=to.x+.5,ty=to.y+.5,dx=tx-this.cat.x,dy=ty-this.cat.y,distance=Math.hypot(dx,dy),travel=speed*dt;
      if(distance>1e-10){this.cat.dx=dx/distance;this.cat.dy=dy/distance;}
      const fraction=distance?Math.min(1,travel/distance):1;
      this.cat.x+=dx*fraction;this.cat.y+=dy*fraction;
      const here=Math.floor(this.cat.x+1e-9)===to.x&&Math.floor(this.cat.y+1e-9)===to.y?to:from;
      this.cat.state=here.type==='slide'?(here.part===1?'slide':'climb'):'walk';
      this.cat.z=height(here,this.cat.x,this.cat.y);this.metrics.maxHeight=Math.max(this.metrics.maxHeight,this.cat.z);
      if(fraction===1){
        this.index++;this.current=to.id;
        this.visit(to);
        if(to.type==='ramp'){this.metrics.ramps++;this.emit('ramp',to.owner);}
        if(to.type==='slide'&&to.part===1){this.metrics.slides++;if(this.events.length<16)this.events.push({type:'slide'});}
        if(to.type==='trampoline'){this.bounce(to.owner);return;}
        if(isBridge(to)){this.metrics.bridges++;this.emit('bridge',to.owner);}
        if(this.index===this.path.length-1){
          this.arrive();
        }
      }
    }
    bounce(owner){this.metrics.bounces++;if(this.events.length<16)this.events.push({type:'bounce'});this.activity={type:'bounce',owner,elapsed:0,duration:1.2};this.cat.lift=0;this.cat.state='bounce';}
    visit(){}
    arrive(){
      this.cat.state='dance';this.wait=1.1;
      if(this.goalKind==='lookout'||(!this.goalKind&&this.phase===0)){this.metrics.lookouts++;this.emit('lookout','garden');}
      else if(this.goalKind==='flower'||(!this.goalKind&&this.phase===1)){this.metrics.flowers++;this.emit('flower','garden');}
    }
    advance(seconds){
      if(this.paused||!Number.isFinite(seconds)||seconds<=0)return;
      this.accumulator+=Math.min(seconds,.1);
      while(this.accumulator>=STEP-1e-10){this.step(STEP);this.accumulator=Math.max(0,this.accumulator-STEP);}
    }
    drain(){const events=this.events;this.events=[];return events;}
    snapshot(){return clone({time:this.time,cat:this.cat,phase:this.phase,current:this.current,goal:this.goal,path:this.path,index:this.index,wait:this.wait,metrics:this.metrics,activity:this.activity,pendingTarget:this.pendingTarget,paused:this.paused});}
  }
  class Hunt extends Simulation{
    constructor(objects,seed=1,useCustom=true){
      super(objects);this.kind='hunt';this.guided=false;this.completed=false;this.metrics.yarn=0;
      const markers=useCustom?yarnStatus(this.graph,objects):[];this.custom=markers.length>0;this.unreachable=markers.filter(p=>!p.ready).map(p=>p.markerId);
      const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
      const candidates=[...this.graph.nodes.values()].filter(n=>{
        if(isSlope(n)||n.type==='trampoline'||!route(this.graph,startId(),n.id).slice(1).length||!route(this.graph,n.id,startId()).length)return false;
        const z=height(n,n.x+.5,n.y+.5);
        // No pickups under decks or behind a higher surface on the same diamond.
        return !objects.some(p=>p.type!=='yarn'&&cells(p).some(c=>c.x===n.x&&c.y===n.y)&&volume(p).high>z+.3&&p.type!=='flowers');
      });
      this.pickups=markers;
      while(!this.custom&&candidates.length&&this.pickups.length<YARN_LIMIT){
        const highest=Math.max(...candidates.map(n=>height(n,n.x+.5,n.y+.5)));
        const spread=candidates.filter(n=>this.pickups.every(p=>DIRS.every((_,turn)=>{
          const a=toView(n.x,n.y,turn),b=toView(p.x,p.y,turn),dz=height(n,n.x+.5,n.y+.5)-p.z;
          return Math.hypot((a.x-a.y-b.x+b.y)*40,(a.x+a.y-b.x-b.y)*20-dz*52)>90;
        })));
        const options=this.pickups.length===0?candidates.filter(n=>height(n,n.x+.5,n.y+.5)===highest):spread.length?spread:candidates;
        const n=options[Math.floor(random()*options.length)];
        this.pickups.push({id:n.id,x:n.x,y:n.y,z:height(n,n.x+.5,n.y+.5),found:false});candidates.splice(candidates.indexOf(n),1);
      }
      this.wait=0;this.choose();
    }
    choose(){if(!this.pickups)return super.choose();this.path=[this.current];this.index=0;this.goal=null;this.cat.state='idle';}
    go(target){
      if(this.paused||this.completed)return false;
      if(!this.graph.nodes.has(target)||!route(this.graph,target,startId()).length)return false;
      if(this.activity||this.onSlide()){this.pendingTarget=target;return true;}
      const moving=['walk','climb','slide'].includes(this.cat.state)&&this.path[this.index+1],from=moving||this.current;
      const next=plan(this.graph,from,target);if(!next.length)return false;
      this.path=moving?[this.path[this.index],...next]:next;this.index=0;this.goal=target;this.wait=0;this.guided=false;
      this.cat.state=this.path.length>1?'walk':'idle';if(this.path.length===1&&this.graph.nodes.get(target)?.type==='trampoline'){this.bounce(this.graph.nodes.get(target).owner);return true;}return this.path.length>1;
    }
    nextTarget(){
      if(this.completed||!this.pickups.length)return null;
      const left=this.pickups.filter(p=>!p.found).map(p=>p.id);
      if(!left.length)return startId();
      return left.sort((a,b)=>route(this.graph,this.current,a).length-route(this.graph,this.current,b).length)[0];
    }
    help(){if(this.unreachable.length)return false;const target=this.nextTarget();if(!target||!this.go(target))return false;this.guided=true;return true;}
    visit(){
      const pickup=this.pickups.find(p=>p.id===this.current&&!p.found);
      if(pickup){pickup.found=true;this.metrics.yarn++;this.emit('yarn',pickup.id);}
      if(this.pickups.length&&this.pickups.every(p=>p.found)&&this.current===startId()){
        this.completed=true;this.path=[this.current];this.index=0;this.goal=this.current;this.emit('home','garden');
      }
    }
    arrive(){this.cat.state=this.completed?'dance':'idle';this.wait=this.completed?1.1:0;}
    snapshot(){return {...super.snapshot(),kind:this.kind,custom:this.custom,unreachable:clone(this.unreachable),pickups:clone(this.pickups),completed:this.completed,guided:this.guided};}
  }
  const api={SIZE,LIMIT,STORIES,VERSION,YARN_LIMIT,STEP,DIRS,TYPES,GATE,FLOWER,base,top,volume,isSlope,stairStories,slideLandings,supportPoints,isBridge,clone,cells,staircase,previewObjects,validate,example,playgroundExample,expansionExample,legacyExample,read,Editor,height,buildGraph,route,plan,slideRoute,yarnSurface,yarnStatus,startId,lookout,Simulation,Hunt,toView,fromView,viewDelta};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.IsoBuilder=api;
})(typeof window!=='undefined'?window:globalThis);
