/* World geometry and progress only. Rendering, input, sound and storage live outside this model. */
(function(root){
  'use strict';
  const W=600,H=400,CLEARANCE=23,START_RADIUS=72,END_RADIUS=72,MAX_RAW=192,MAX_POINTS=256,MAX_LENGTH=2400;
  const p=(x,y)=>({x,y}),circle=(kind,x,y,r)=>({kind,type:'circle',x,y,r}),rect=(kind,x,y,w,h)=>({kind,type:'rect',x,y,w,h});
  const brook=(x,w,y,h)=>({kind:'brook',type:'water',x,y:0,w,h:400,gap:{y,h}});
  const levels=[
    ['backyard','A little puddle',[p(72,310)],p(530,95),[circle('puddle',300,210,54)],[[p(72,310),p(105,175),p(195,88),p(370,66),p(530,95)]]],
    ['backyard','Around the roses',[p(76,100)],p(525,315),[circle('bush',292,205,62)],[[p(76,100),p(110,270),p(225,340),p(430,345),p(525,315)]]],
    ['backyard','Sandbox stroll',[p(70,305)],p(530,100),[rect('sandbox',236,137,126,121)],[[p(70,305),p(165,320),p(395,330),p(510,250),p(530,100)]]],
    ['backyard','Garden wagon',[p(75,320)],p(525,85),[rect('wagon',194,184,112,80),circle('bush',395,146,48)],[[p(75,320),p(120,130),p(190,85),p(315,60),p(470,55),p(525,85)]]],
    ['park','A picnic path',[p(75,100)],p(525,310),[circle('bush',240,175,48),rect('bench',330,244,120,66)],[[p(75,100),p(100,250),p(185,325),p(290,355),p(480,355),p(525,310)]]],
    ['park','A little bridge',[p(75,120)],p(525,315),[brook(260,80,160,144),circle('rock',450,154,43)],[[p(75,120),p(150,230),p(220,232),p(385,232),p(430,300),p(525,315)]]],
    ['park','Bridge and blooms',[p(70,310)],p(530,90),[brook(254,92,122,142),rect('flowers',410,231,105,66)],[[p(70,310),p(130,215),p(215,194),p(380,194),p(475,140),p(530,90)]]],
    ['park','Two little friends',[p(70,305),p(75,120)],p(530,205),[circle('bush',260,123,46),rect('bench',292,257,110,66)],[[p(70,305),p(150,215),p(260,205),p(400,197),p(530,205)],[p(75,120),p(130,245),p(240,210),p(405,202),p(530,205)]]],
    ['pond','Across the brook',[p(70,110)],p(530,315),[brook(243,103,160,144),circle('reeds',420,145,40)],[[p(70,110),p(145,230),p(210,232),p(380,240),p(440,315),p(530,315)]]],
    ['pond','Friends by the water',[p(75,310),p(75,105)],p(525,230),[circle('pond',300,210,70),circle('reeds',445,135,35)],[[p(75,310),p(180,335),p(335,345),p(470,335),p(525,230)],[p(75,105),p(175,70),p(330,60),p(490,55),p(550,140),p(525,230)]]],
    ['pond','The stepping bridge',[p(70,315),p(80,95)],p(530,105),[brook(263,75,223,128),circle('rock',150,215,40)],[[p(70,315),p(150,340),p(230,300),p(380,292),p(480,245),p(550,180),p(530,105)],[p(80,95),p(60,220),p(85,315),p(200,320),p(235,290),p(385,290),p(490,220),p(550,160),p(530,105)]]],
    ['pond','Home for everyone',[p(70,320),p(80,95)],p(535,100),[brook(260,80,120,170),rect('reeds',405,238,108,70),circle('pond',166,199,35)],[[p(70,320),p(170,315),p(225,240),p(370,198),p(465,178),p(540,155),p(535,100)],[p(80,95),p(150,90),p(215,120),p(240,200),p(375,205),p(480,180),p(535,100)]]]
  ].map((v,id)=>({id,environment:v[0],name:v[1],starts:v[2],home:v[3],obstacles:v[4],hints:v[5],fur:id<4?2:id<8?0:1,mom:id<4?1:id<8?3:2}));
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const valid=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y);
  const bounded=q=>({x:clamp(q.x,26,574),y:clamp(q.y,44,368)});
  const copy=ps=>ps.map(q=>({...q}));
  function read(raw){
    if(raw===null)return {status:'new'};let v;try{if(typeof raw!=='string'||raw.length>256)throw Error();v=JSON.parse(raw);}catch(e){return {status:'invalid'};}
    if(Number.isInteger(v?.version)&&v.version>1)return {status:'future'};
    if(v?.version!==1||!Number.isInteger(v.completed)||v.completed<0||v.completed>levels.length||!Number.isInteger(v.selected)||v.selected<0||v.selected>Math.min(v.completed,levels.length-1))return {status:'invalid'};
    return {status:'loaded',value:{completed:v.completed,selected:v.selected}};
  }
  function circleHit(a,b,s,padding=0){
    const x=a.x-s.x,y=a.y-s.y,dx=b.x-a.x,dy=b.y-a.y,r=s.r+padding,A=dx*dx+dy*dy,C=x*x+y*y-r*r;
    if(C<=0)return 0;if(A<1e-12)return null;const B=2*(x*dx+y*dy),D=B*B-4*A*C;
    if(D<0)return null;const t=(-B-Math.sqrt(D))/(2*A);return t>=0&&t<=1?t:null;
  }
  function rectHit(a,b,s,padding=0){
    let lo=0,hi=1;for(const axis of ['x','y']){const d=b[axis]-a[axis],min=s[axis]-padding,max=s[axis]+(axis==='x'?s.w:s.h)+padding;
      if(Math.abs(d)<1e-10){if(a[axis]<min||a[axis]>max)return null;}
      else{const t1=(min-a[axis])/d,t2=(max-a[axis])/d;lo=Math.max(lo,Math.min(t1,t2));hi=Math.min(hi,Math.max(t1,t2));if(lo>hi)return null;}}
    return lo<=1&&hi>=0?lo:null;
  }
  function shapes(obstacles){
    return obstacles.flatMap((s,index)=>s.type==='water'?[
      {type:'rect',x:s.x,y:-40,w:s.w,h:s.gap.y+40,index},
      {type:'rect',x:s.x,y:s.gap.y+s.gap.h,w:s.w,h:H+40-s.gap.y-s.gap.h,index}
    ]:[{...s,index}]);
  }
  function trace(path,obstacles,padding=CLEARANCE){
    if(!Array.isArray(path)||path.length<2||path.some(q=>!valid(q)))return null;
    let travelled=0;const all=shapes(obstacles);
    for(let i=1;i<path.length;i++){
      const a=path[i-1],b=path[i],length=distance(a,b);let first=null;
      for(const s of all){const t=s.type==='circle'?circleHit(a,b,s,padding):rectHit(a,b,s,padding);if(t!==null&&(!first||t<first.t))first={t,index:s.index};}
      if(first)return {distance:Math.max(0,travelled+length*first.t-3),point:{x:a.x+(b.x-a.x)*first.t,y:a.y+(b.y-a.y)*first.t},obstacle:first.index};
      travelled+=length;
    }return null;
  }
  function measure(path){const cumulative=[0];for(let i=1;i<path.length;i++)cumulative.push(cumulative.at(-1)+distance(path[i-1],path[i]));return {points:copy(path),cumulative,total:cumulative.at(-1)};}
  function at(route,d){
    if(!route.points.length)return {x:0,y:0,angle:0};if(route.points.length===1)return {...route.points[0],angle:0};
    d=clamp(d,0,route.total);let lo=1,hi=route.points.length-1;
    while(lo<hi){const mid=(lo+hi)>>1;if(route.cumulative[mid]<d)lo=mid+1;else hi=mid;}
    const a=route.points[lo-1],b=route.points[lo],length=route.cumulative[lo]-route.cumulative[lo-1],t=length?(d-route.cumulative[lo-1])/length:0;
    return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,angle:Math.atan2(b.y-a.y,b.x-a.x)};
  }
  function lineDistance(p,a,b){const dx=b.x-a.x,dy=b.y-a.y,t=clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy||1),0,1);return distance(p,{x:a.x+dx*t,y:a.y+dy*t});}
  function simplify(points,tolerance=1.6){
    if(points.length<3)return copy(points);const keep=new Set([0,points.length-1]),stack=[[0,points.length-1]];
    while(stack.length){const [a,b]=stack.pop();let max=tolerance,index=-1;for(let i=a+1;i<b;i++){const d=lineDistance(points[i],points[a],points[b]);if(d>max){max=d;index=i;}}
      if(index>=0){keep.add(index);stack.push([a,index],[index,b]);}}
    return [...keep].sort((a,b)=>a-b).map(i=>({...points[i]}));
  }
  function smooth(points){
    let ps=copy(points);for(let pass=0;pass<2&&ps.length>2;pass++){const out=[ps[0]];for(let i=1;i<ps.length;i++){const a=ps[i-1],b=ps[i];out.push({x:a.x*.75+b.x*.25,y:a.y*.75+b.y*.25},{x:a.x*.25+b.x*.75,y:a.y*.25+b.y*.75});}out.push(ps.at(-1));ps=out;}
    if(ps.length>MAX_POINTS){const r=measure(ps);ps=Array.from({length:MAX_POINTS},(_,i)=>{const q=at(r,r.total*i/(MAX_POINTS-1));return {x:q.x,y:q.y};});}return ps;
  }
  function build(points,home,obstacles){
    if(!Array.isArray(points)||points.length>MAX_RAW||points.some(q=>!valid(q)))return measure([]);let raw=copy(points);if(raw.length&&distance(raw.at(-1),home)<=END_RADIUS)raw.push({...home});
    const originalHit=trace(raw,obstacles),simple=simplify(raw),candidate=smooth(simple);
    // A visual smoothing pass must not turn the child's safe path into an unsafe shortcut.
    const ps=!originalHit&&trace(candidate,obstacles,CLEARANCE+6)?raw:candidate;
    return measure(ps.slice(0,MAX_POINTS));
  }
  class Game{
    constructor(data){this.completed=data?.completed||0;this.selected=data?.selected||0;this.paused=false;this.time=0;this.events=[];this.reset(true);if(this.selected<this.completed){this.rescued=this.level.starts.length;this.phase='complete';this.position={...this.level.home,angle:0};}}
    get level(){return levels[this.selected];}
    get unlocked(){return Math.min(this.completed,levels.length-1);}
    get start(){return this.level.starts[this.rescued];}
    reset(all=false){
      if(this.paused)return false;if(all){this.rescued=0;this.trails=[];}
      this.revision=(this.revision||0)+1;this.phase='ready';this.edits=[];this.raw=[];this.rawLength=0;this.spacing=6;this.route=measure([]);this.travelled=0;this.hit=null;this.hintTime=0;this.reunionTime=0;this.breathTime=0;this.position={...this.start,angle:Math.atan2(this.level.home.y-this.start.y,this.level.home.x-this.start.x)};return true;
    }
    select(id){if(this.paused||!Number.isInteger(id)||id<0||id>this.unlocked)return false;this.selected=id;this.reset(true);this.events.push('save');return true;}
    replay(){if(this.paused)return false;return this.reset(this.phase==='complete');}
    next(){return this.phase==='complete'&&this.selected<levels.length-1&&this.select(this.selected+1);}
    begin(q){
      if(this.paused||!valid(q)||!['ready','blocked','short'].includes(this.phase)||distance(q,this.start)>START_RADIUS)return false;
      this.reset();this.phase='drawing';this.raw=[{...this.start}];this.edits=[[]];this.add(q,true);return true;
    }
    add(q,force=false){
      if(this.paused||this.phase!=='drawing'||!valid(q)||this.rawLength>=MAX_LENGTH)return false;
      q=bounded(q);const last=this.raw.at(-1),d=distance(last,q);if(d<.1||!force&&d<this.spacing)return false;
      if(d+this.rawLength>MAX_LENGTH){const t=(MAX_LENGTH-this.rawLength)/d;q={x:last.x+(q.x-last.x)*t,y:last.y+(q.y-last.y)*t};}
      if(this.raw.length>=MAX_RAW){this.raw=this.raw.filter((v,i)=>i===0||i%2===0||i===MAX_RAW-1);this.spacing*=1.4;}
      this.rawLength+=distance(last,q);this.raw.push(q);this.revision++;return true;
    }
    cancel(){if(this.phase!=='drawing')return false;const paused=this.paused;this.paused=false;this.reset();this.paused=paused;return true;}
    checkpoint(){if(this.paused||this.phase!=='drawing')return false;this.edits.push(copy(this.raw));if(this.edits.length>24)this.edits.shift();return true;}
    restoreDraft(points){if(!['ready','drawing'].includes(this.phase)||!Array.isArray(points)||points.length>MAX_RAW||points.some(q=>!valid(q)))return false;this.revision++;this.raw=copy(points);this.rawLength=measure(this.raw).total;this.phase=points.length?'drawing':'ready';this.route=measure([]);this.hit=null;return true;}
    undo(){if(this.paused||this.phase!=='drawing')return false;return this.restoreDraft(this.edits.length?this.edits.pop():[]);}
    edit(index,q){if(this.paused||this.phase!=='drawing'||!Number.isInteger(index)||index<1||index>=this.raw.length||!valid(q))return false;const points=copy(this.raw);points[index]=bounded(q);if(measure(points).total>MAX_LENGTH)return false;this.revision++;this.raw=points;this.rawLength=measure(points).total;return true;}
    preview(){if(this.phase!=='drawing')return {route:measure([]),hit:null};if(this.previewVersion===this.revision)return this.previewValue;const route=build(this.raw,this.level.home,this.level.obstacles);this.previewVersion=this.revision;return this.previewValue={route,hit:trace(route.points,this.level.obstacles)};}
    finish(){
      if(this.paused||this.phase!=='drawing')return false;
      if(this.raw.length<2){this.reset();return false;}
      this.route=build(this.raw,this.level.home,this.level.obstacles);this.hit=trace(this.route.points,this.level.obstacles);
      this.raw=[];this.travelled=0;this.phase='walking';this.hintTime=0;this.events.push('walk');return true;
    }
    hint(){if(this.paused||['walking','reunion','complete','drawing'].includes(this.phase))return false;this.hintTime=3.4;return true;}
    advance(seconds,reduced=false){
      if(this.paused||!Number.isFinite(seconds)||seconds<=0)return;const dt=Math.min(.05,seconds);this.time+=dt;this.hintTime=Math.max(0,this.hintTime-dt);
      if(this.phase==='walking'){
        const stop=this.hit?this.hit.distance:this.route.total;this.travelled=Math.min(stop,this.travelled+dt*(reduced?200:155));const q=at(this.route,this.travelled);
        const delta=Math.atan2(Math.sin(q.angle-this.position.angle),Math.cos(q.angle-this.position.angle));this.position={x:q.x,y:q.y,angle:this.position.angle+delta*Math.min(1,dt*10)};
        if(this.travelled>=stop-1e-7){if(this.hit){this.phase='blocked';this.breathTime=0;this.events.push('blocked');}
          else if(distance(this.position,this.level.home)<1){this.phase='reunion';this.reunionTime=0;this.events.push('home');}
          else{this.phase='short';this.breathTime=0;this.events.push('short');}}
      }else if(this.phase==='blocked'||this.phase==='short'){
        this.breathTime+=dt;if(this.breathTime>=.85)this.phase='returning';
      }else if(this.phase==='returning'){
        this.travelled=Math.max(0,this.travelled-dt*205);const q=at(this.route,this.travelled);const target=q.angle+Math.PI,delta=Math.atan2(Math.sin(target-this.position.angle),Math.cos(target-this.position.angle));this.position={x:q.x,y:q.y,angle:this.position.angle+delta*Math.min(1,dt*10)};
        if(this.travelled===0){this.reset();this.events.push('ready');}
      }else if(this.phase==='reunion'){
        this.reunionTime+=dt;if(this.reunionTime>=(reduced?.3:.9)-1e-8){
          this.trails.push(copy(this.route.points));this.rescued++;
          if(this.rescued===this.level.starts.length){this.phase='complete';if(this.selected===this.completed)this.completed++;this.events.push('complete','save');}
          else{this.reset();this.events.push('friend');}
        }
      }
    }
    save(){return {version:1,completed:this.completed,selected:this.selected};}
  }
  const api={W,H,CLEARANCE,START_RADIUS,END_RADIUS,MAX_RAW,MAX_POINTS,MAX_LENGTH,levels,clamp,distance,valid,bounded,copy,read,circleHit,rectHit,shapes,trace,measure,at,simplify,smooth,build,Game};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.KittyRescueModel=api;
})(typeof window!=='undefined'?window:globalThis);
