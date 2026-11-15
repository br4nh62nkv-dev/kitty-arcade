/* Isometric construction experiment: real grid depth, fixed elevations and explicit surface connections. */
(function(root){
  'use strict';
  const SIZE=6,LIMIT=18,STEP=1/120;
  const DIRS=[[1,0],[0,1],[-1,0],[0,-1]];
  const TYPES={block:{name:'Block'},ramp:{name:'Ramp'},bridge:{name:'Bridge'}};
  const GATE={x:0,y:4},FLOWER={x:4,y:1};
  const clone=x=>JSON.parse(JSON.stringify(x));
  const key=(x,y)=>x+','+y;
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  // Rotate points around the garden, without changing saved world coordinates.
  function toView(x,y,turn=0){switch(((turn%4)+4)%4){case 1:return {x:SIZE-y,y:x};case 2:return {x:SIZE-x,y:SIZE-y};case 3:return {x:y,y:SIZE-x};default:return {x,y};}}
  function fromView(x,y,turn=0){return toView(x,y,4-turn);}
  function viewDelta(x,y,turn=0){const a=toView(0,0,turn),b=toView(x,y,turn);return {x:b.x-a.x,y:b.y-a.y};}
  function cells(p){
    const d=DIRS[p.rot];if(!d)return [];
    return Array.from({length:p.type==='bridge'?2:1},(_,i)=>({x:p.x+d[0]*i,y:p.y+d[1]*i}));
  }
  function validate(objects){
    if(!Array.isArray(objects)||objects.length>LIMIT)return 'There is room for 18 pieces in this little garden.';
    const occupied=new Map(),ids=new Set();
    for(const p of objects){
      if(!p||!Object.hasOwn(TYPES,p.type)||!/^i[0-9]{1,8}$/.test(p.id)||ids.has(p.id)||
        !Number.isInteger(p.x)||!Number.isInteger(p.y)||!Number.isInteger(p.rot)||p.rot<0||p.rot>3)return 'That piece could not be placed.';
      ids.add(p.id);
      for(const c of cells(p)){
        if(c.x<0||c.x>=SIZE||c.y<0||c.y>=SIZE)return 'Keep both ends inside the garden.';
        if(c.x===GATE.x&&c.y===GATE.y)return 'Leave Pip’s little gate clear.';
        if(c.x===FLOWER.x&&c.y===FLOWER.y)return 'Leave the flower patch clear.';
        if(occupied.has(key(c.x,c.y)))return 'A piece is already here. Move it first.';
        occupied.set(key(c.x,c.y),p);
      }
    }
    for(const p of objects.filter(p=>p.type==='bridge')){
      const [dx,dy]=DIRS[p.rot];
      const a=occupied.get(key(p.x-dx,p.y-dy)),b=occupied.get(key(p.x+dx*2,p.y+dy*2));
      if(a?.type!=='block'||b?.type!=='block')return 'A bridge needs a block at each end.';
    }
    return '';
  }
  function example(){return [
    {id:'i1',type:'ramp',x:1,y:4,rot:0},
    {id:'i2',type:'block',x:2,y:4,rot:0},
    {id:'i3',type:'block',x:5,y:4,rot:0},
    {id:'i4',type:'bridge',x:3,y:4,rot:0},
    {id:'i5',type:'ramp',x:5,y:3,rot:1}
  ];}
  function read(raw){
    if(raw===null)return {objects:example(),status:'new'};
    let value;
    try{if(typeof raw!=='string'||raw.length>32768)throw Error();value=JSON.parse(raw);}catch(e){return {objects:example(),status:'invalid'};}
    if(value&&Number.isInteger(value.version)&&value.version>1)return {objects:example(),status:'future'};
    if(!value||value.version!==1||!Array.isArray(value.objects)||value.objects.length>LIMIT)return {objects:example(),status:'invalid'};
    const clean=value.objects.map(p=>p&&({id:p.id,type:p.type,x:p.x,y:p.y,rot:p.rot}));
    if(validate(clean))return {objects:example(),status:'invalid'};
    return {objects:clean,status:'loaded'};
  }
  class Editor{
    constructor(objects=example()){this.objects=clone(objects);this.past=[];this.future=[];this.sequence=1;}
    id(){while(this.objects.some(p=>p.id==='i'+this.sequence))this.sequence++;if(this.sequence>99999999)this.sequence=1;while(this.objects.some(p=>p.id==='i'+this.sequence))this.sequence++;return 'i'+this.sequence++;}
    change(next){
      const error=validate(next);if(error)return error;
      if(JSON.stringify(next)===JSON.stringify(this.objects))return '';
      this.past.push(clone(this.objects));if(this.past.length>30)this.past.shift();this.future=[];this.objects=clone(next);return '';
    }
    place(type,x,y,rot=0){const p={id:this.id(),type,x,y,rot};return {id:p.id,error:this.change(this.objects.concat(p))};}
    move(id,x,y){return this.change(this.objects.map(p=>p.id===id?{...p,x,y}:p));}
    turn(id){return this.change(this.objects.map(p=>p.id===id?{...p,rot:(p.rot+1)%4}:p));}
    remove(id){return this.change(this.objects.filter(p=>p.id!==id));}
    undo(){if(!this.past.length)return false;this.future.push(clone(this.objects));this.objects=this.past.pop();return true;}
    redo(){if(!this.future.length)return false;this.past.push(clone(this.objects));this.objects=this.future.pop();return true;}
    save(){return {version:1,objects:clone(this.objects)};}
  }
  function height(node,x,y){
    if(node.type==='ground')return 0;
    if(node.type!=='ramp')return 1;
    const [dx,dy]=DIRS[node.rot];
    return clamp((x-(node.x+.5))*dx+(y-(node.y+.5))*dy+.5,0,1);
  }
  function buildGraph(objects){
    const occupying=new Map(),nodes=new Map(),at=new Map(),edges=new Map();
    for(const p of objects)for(const c of cells(p))occupying.set(key(c.x,c.y),p);
    function add(node){nodes.set(node.id,node);const k=key(node.x,node.y);if(!at.has(k))at.set(k,[]);at.get(k).push(node);edges.set(node.id,[]);}
    for(let y=0;y<SIZE;y++)for(let x=0;x<SIZE;x++){
      const p=occupying.get(key(x,y));
      if(!p||p.type==='bridge')add({id:'g:'+x+':'+y,type:'ground',x,y,rot:0});
    }
    for(const p of objects)cells(p).forEach((c,i)=>add({id:'p:'+p.id+':'+i,owner:p.id,type:p.type,x:c.x,y:c.y,rot:p.rot}));
    for(const a of nodes.values())for(const [dx,dy] of DIRS){
      for(const b of at.get(key(a.x+dx,a.y+dy))||[]){
        if(a.type==='ramp'&&Math.abs(DIRS[a.rot][0]*dx+DIRS[a.rot][1]*dy)!==1)continue;
        if(b.type==='ramp'&&Math.abs(DIRS[b.rot][0]*dx+DIRS[b.rot][1]*dy)!==1)continue;
        const x=(a.x+b.x+1)/2,y=(a.y+b.y+1)/2;
        if(Math.abs(height(a,x,y)-height(b,x,y))<1e-8)edges.get(a.id).push(b.id);
      }
    }
    return {nodes,edges,at};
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
  function startId(){return 'g:'+GATE.x+':'+GATE.y;}
  function lookout(graph,from=startId()){
    let best=null,bestDistance=-1;
    for(const node of graph.nodes.values()){
      if(node.type!=='block')continue;
      const path=route(graph,from,node.id);
      if(path.length>bestDistance&&path.length>1){best=node.id;bestDistance=path.length;}
    }
    return best;
  }
  class Simulation{
    constructor(objects){
      this.design=clone(objects);this.graph=buildGraph(this.design);this.current=startId();this.phase=0;
      this.cat={x:GATE.x+.5,y:GATE.y+.5,z:0,dx:1,dy:0,state:'walk'};
      this.time=0;this.accumulator=0;this.paused=false;this.wait=0;this.events=[];this.seen=new Set();
      this.metrics={ramps:0,bridges:0,lookouts:0,flowers:0,maxHeight:0};
      this.path=[];this.index=0;this.goal=null;this.choose();
    }
    emit(type,owner){
      if(this.seen.has(type+':'+owner))return;
      this.seen.add(type+':'+owner);if(this.events.length<16)this.events.push({type});
    }
    choose(){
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
    step(dt){
      this.time+=dt;
      if(this.wait>0){this.wait=Math.max(0,this.wait-dt);if(!this.wait){this.phase=(this.phase+1)%3;this.choose();}return;}
      if(this.cat.state==='idle')return;
      const from=this.graph.nodes.get(this.path[this.index]),to=this.graph.nodes.get(this.path[this.index+1]);
      if(!to)return;
      const tx=to.x+.5,ty=to.y+.5,dx=tx-this.cat.x,dy=ty-this.cat.y,distance=Math.hypot(dx,dy),travel=1.35*dt;
      if(distance>1e-10){this.cat.dx=dx/distance;this.cat.dy=dy/distance;}
      const fraction=distance?Math.min(1,travel/distance):1;
      this.cat.x+=dx*fraction;this.cat.y+=dy*fraction;
      const here=Math.floor(this.cat.x+1e-9)===to.x&&Math.floor(this.cat.y+1e-9)===to.y?to:from;
      this.cat.z=height(here,this.cat.x,this.cat.y);this.metrics.maxHeight=Math.max(this.metrics.maxHeight,this.cat.z);
      if(fraction===1){
        this.index++;this.current=to.id;
        if(to.type==='ramp'){this.metrics.ramps++;this.emit('ramp',to.owner);}
        if(to.type==='bridge'){this.metrics.bridges++;this.emit('bridge',to.owner);}
        if(this.index===this.path.length-1){
          this.cat.state='dance';this.wait=1.1;
          if(this.phase===0){this.metrics.lookouts++;this.emit('lookout','garden');}
          else if(this.phase===1){this.metrics.flowers++;this.emit('flower','garden');}
        }
      }
    }
    advance(seconds){
      if(this.paused||!Number.isFinite(seconds)||seconds<=0)return;
      this.accumulator+=Math.min(seconds,.1);
      while(this.accumulator>=STEP-1e-10){this.step(STEP);this.accumulator=Math.max(0,this.accumulator-STEP);}
    }
    drain(){const events=this.events;this.events=[];return events;}
    snapshot(){return clone({time:this.time,cat:this.cat,phase:this.phase,current:this.current,goal:this.goal,path:this.path,index:this.index,wait:this.wait,metrics:this.metrics,paused:this.paused});}
  }
  const api={SIZE,LIMIT,STEP,DIRS,TYPES,GATE,FLOWER,clone,cells,validate,example,read,Editor,height,buildGraph,route,startId,lookout,Simulation,toView,fromView,viewDelta};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.IsoBuilder=api;
})(typeof window!=='undefined'?window:globalThis);
