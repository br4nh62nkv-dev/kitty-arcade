/* Kitty Tower: deterministic interval geometry and a bounded 120 Hz simulation. */
(function(root){
'use strict';
const WIDTH=400, ROW=24, STEP=1/120;
const MODES={
  little:{name:'Little Builder',width:258,speed:62,accel:2.1,maxSpeed:130,tolerance:.045,minTolerance:4,minWidth:20,recovery:4},
  challenge:{name:'Tower Challenge',width:220,speed:102,accel:3,maxSpeed:200,tolerance:.022,minTolerance:2.5,minWidth:15,recovery:3},
  practice:{name:'Practice',width:258,speed:52,accel:1.8,maxSpeed:110,tolerance:.045,minTolerance:4,minWidth:20,recovery:4,practice:true}
};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function environment(floor){return floor<=10?0:floor<=25?1:floor<=50?2:3;}
function overlap(top,block,mode,streak){
  const tolerance=Math.max(mode.minTolerance,top.w*mode.tolerance);
  const error=block.x-top.x;
  const left=Math.max(top.x-top.w/2,block.x-block.w/2);
  const right=Math.min(top.x+top.w/2,block.x+block.w/2);
  const width=Math.max(0,right-left);
  if(mode.practice&&width>=mode.minWidth&&Math.abs(error)>tolerance){
    return {perfect:false,miss:false,x:top.x,w:top.w,error,cut:0,assisted:true};
  }
  if(Math.abs(error)<=tolerance){
    const recovery=streak>=2?mode.recovery:0;
    return {perfect:true,miss:false,x:top.x,w:Math.min(mode.width,top.w+recovery,2*(top.x-14),2*(WIDTH-14-top.x)),error,cut:0};
  }
  return {perfect:false,miss:width<mode.minWidth,x:(left+right)/2,w:width,error,cut:block.w-width};
}
class Game {
  constructor(){this.mode='little';this.reset('little');this.phase='ready';}
  reset(mode){
    this.mode=MODES[mode]?mode:'little';this.config=MODES[this.mode];
    this.floor=0;this.streak=0;this.perfects=0;this.time=0;this.elapsed=0;this.accumulator=0;
    this.phase='moving';this.paused=false;this.debris=[];this.events=[];this.lean=0;this.leanVelocity=0;
    this.stack=[{x:WIDTH/2,w:this.config.width,row:0,color:0}];this.spawn();
  }
  get top(){return this.stack[this.stack.length-1];}
  get speed(){return Math.min(this.config.maxSpeed,this.config.speed+this.floor*this.config.accel);}
  spawn(){
    const w=this.top.w;const fromLeft=this.floor%2===0;
    this.active={x:fromLeft?w/2+14:WIDTH-w/2-14,w,row:this.floor+1,
      y:(this.floor+1)*ROW+72,vy:0,dir:fromLeft?1:-1,color:(this.floor+1)%6};
    this.phase='moving';this.elapsed=0;
  }
  drop(){
    if(this.paused||this.phase!=='moving')return false;
    this.phase='dropping';this.elapsed=0;this.active.vy=0;return true;
  }
  emit(type,data){this.events.push(Object.assign({type},data));}
  fragment(x,w,y,color,dir){
    if(w<.1)return;
    this.debris.push({x,w,y,color,vy:-35,vx:dir*55,angle:0,spin:dir*1.8,age:0});
    if(this.debris.length>10)this.debris.shift();
  }
  land(){
    const a=this.active,top=this.top;
    const result=overlap(top,a,this.config,this.streak);
    if(result.miss){
      if(this.config.practice){this.phase='retry';this.elapsed=0;this.emit('retry',{floor:this.floor});return;}
      this.fragment(a.x,a.w,a.y,a.color,result.error<0?-1:1);
      this.phase='miss';this.elapsed=0;
      this.emit('miss',{small:result.w>0});return;
    }
    if(!result.perfect&&!result.assisted){
      const left=a.x-a.w/2,right=a.x+a.w/2;
      const keptLeft=result.x-result.w/2,keptRight=result.x+result.w/2;
      this.fragment((left+keptLeft)/2,keptLeft-left,a.y,a.color,-1);
      this.fragment((keptRight+right)/2,right-keptRight,a.y,a.color,1);
    }
    this.floor++;this.streak=result.perfect?this.streak+1:0;
    if(result.perfect)this.perfects++;
    this.leanVelocity+=clamp(result.error/40,-1,1)*(this.mode==='little'?3:6);
    this.stack.push({x:result.x,w:result.w,row:this.floor,color:a.color});
    // Only recent floors are needed for rendering; score and altitude keep growing.
    if(this.stack.length>160)this.stack.shift();
    this.phase='settling';this.elapsed=0;
    this.emit(result.perfect?'perfect':'land',{floor:this.floor,streak:this.streak,width:result.w});
  }
  advance(seconds){
    if(this.paused||this.phase==='ready'||this.phase==='over')return;
    this.accumulator+=clamp(Number.isFinite(seconds)?seconds:0,0,.1);
    let steps=0;
    while(this.accumulator+1e-10>=STEP&&steps++<12){this.step(STEP);this.accumulator-=STEP;}
    this.accumulator=Math.max(0,this.accumulator);
  }
  step(dt){
    this.time+=dt;this.elapsed+=dt;
    this.leanVelocity+=(-28*this.lean-9*this.leanVelocity)*dt;
    this.lean+=this.leanVelocity*dt;
    const a=this.active;
    if(this.phase==='moving'){
      a.x+=a.dir*this.speed*dt;
      const left=a.w/2+14,right=WIDTH-a.w/2-14;
      if(a.x>right){a.x=2*right-a.x;a.dir=-1;}
      if(a.x<left){a.x=2*left-a.x;a.dir=1;}
    }else if(this.phase==='dropping'){
      a.vy+=1300*dt;a.y-=a.vy*dt;
      if(a.y<=a.row*ROW){a.y=a.row*ROW;this.land();}
    }else if(this.phase==='settling'&&this.elapsed>=.28){this.spawn();}
    else if(this.phase==='retry'&&this.elapsed>=.65){this.spawn();}
    else if(this.phase==='miss'&&this.elapsed>=.65){this.phase='over';this.emit('over',{floor:this.floor});}
    for(const d of this.debris){d.age+=dt;d.vy-=800*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.angle+=d.spin*dt;}
    this.debris=this.debris.filter(d=>d.age<1.7);
  }
  drain(){const events=this.events;this.events=[];return events;}
  snapshot(){return JSON.parse(JSON.stringify({mode:this.mode,phase:this.phase,paused:this.paused,floor:this.floor,
    streak:this.streak,perfects:this.perfects,time:this.time,top:this.top,active:this.active,lean:this.lean,
    speed:this.speed,environment:environment(this.floor),stack:this.stack,debris:this.debris}));}
}
const api={Game,MODES,WIDTH,ROW,STEP,overlap,environment};
if(typeof module==='object'&&module.exports)module.exports=api;
else root.TowerModel=api;
})(typeof window==='undefined'?globalThis:window);
