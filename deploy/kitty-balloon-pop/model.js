/* Small, deterministic play model; no DOM, storage, or audio dependencies. */
(function (root) {
  'use strict';
  const COLORS = [
    {id:'blue', hex:'#198ff3', light:'#8fe8ff', dark:'#1752b9', pattern:'dots'},
    {id:'pink', hex:'#f44099', light:'#ffb9e2', dark:'#b71b71', pattern:'paw'},
    {id:'yellow', hex:'#ffcd25', light:'#fff5a3', dark:'#da8c0a', pattern:'stripe'},
    {id:'teal', hex:'#00bdad', light:'#9ffff1', dark:'#067b81', pattern:'dots'},
    {id:'purple', hex:'#9450ed', light:'#d7afff', dark:'#6432a7', pattern:'paw'},
    {id:'orange', hex:'#ff862c', light:'#ffd098', dark:'#c84e16', pattern:'stripe'}
  ];
  const SHAPES = ['round','heart','star'];
  const ROUNDS = [
    {kind:'color',value:'blue',goal:3}, {kind:'shape',value:'star',goal:3},
    {kind:'any',value:'any',goal:5}, {kind:'color',value:'pink',goal:4},
    {kind:'shape',value:'heart',goal:3}, {kind:'color',value:'yellow',goal:3},
    {kind:'color',value:'teal',goal:4}, {kind:'shape',value:'star',goal:5},
    {kind:'color',value:'purple',goal:3}, {kind:'color',value:'orange',goal:4}
  ];
  const LIMIT=1000000, MAX_PARTICLES=80;
  function read(raw) {
    if(raw===null)return {status:'new',popped:0,completed:0};
    let d;try { if(typeof raw!=='string'||raw.length>512)throw Error();d=JSON.parse(raw); }
    catch(e){return {status:'invalid',popped:0,completed:0};}
    if(Number.isInteger(d?.version)&&d.version>1)return {status:'future',popped:0,completed:0};
    if(d?.version!==1||![d.popped,d.completed].every(n=>Number.isInteger(n)&&n>=0&&n<=LIMIT))
      return {status:'invalid',popped:0,completed:0};
    return {status:'loaded',popped:d.popped,completed:d.completed};
  }
  class Game {
    constructor(saved={popped:0,completed:0}) {
      this.popped=saved.popped;this.completed=saved.completed;this.mode='free';this.paused=false;
      this.time=0;this.serial=0;this.particles=[];this.surprises=[];this.events=[];
      this.reaction=0;this.roundIndex=this.completed%ROUNDS.length;this.round=null;
      this.motion={escape:-.5,speed:.08,gap:.6,columns:2};
      this.balloons=Array.from({length:4},(_,i)=>this.make(i));
    }
    make(slot, y) {
      const id=++this.serial;
      return {id,slot,color:COLORS[(id-1)%COLORS.length].id,shape:SHAPES[(id-1)%3],
        y:y??(slot<2?.10:.78),alive:true,wait:0,phase:id*1.73,flight:0,age:1,held:false};
    }
    configureMotion(motion) {
      if(!motion||![motion.escape,motion.speed,motion.gap].every(Number.isFinite)||
        motion.escape>=0||motion.speed<=0||motion.gap<=0||![2,4].includes(motion.columns))return false;
      this.motion={...motion};this.separate();return true;
    }
    hold(id,value) {const b=this.balloons.find(b=>b.id===id&&b.alive);if(b)b.held=!!value;}
    separate() {
      for(let lane=0;lane<this.motion.columns;lane++) {
        const group=this.balloons.filter(b=>b.alive&&b.slot%this.motion.columns===lane).sort((a,b)=>a.y-b.y);
        for(let i=1;i<group.length;i++) {
          const upper=group[i-1],lower=group[i];
          if(lower.y-upper.y<this.motion.gap) {
            if(lower.held&&!upper.held)upper.y=lower.y-this.motion.gap;
            else lower.y=upper.y+this.motion.gap;
          }
        }
      }
    }
    matches(b) { return !!this.round&&(this.round.kind==='any'||b[this.round.kind]===this.round.value); }
    ensureTarget() {
      if(this.mode!=='challenge'||this.round.done||this.balloons.some(b=>b.alive&&this.matches(b)))return;
      const b=this.balloons.find(b=>b.alive);
      if(b&&this.round.kind!=='any')b[this.round.kind]=this.round.value;
    }
    beginRound(index=this.roundIndex) {
      this.roundIndex=index%ROUNDS.length;this.round={...ROUNDS[this.roundIndex],progress:0,done:false};
      this.ensureTarget();
    }
    setMode(mode) {
      if(this.paused||!['free','challenge'].includes(mode)||mode===this.mode)return false;
      this.mode=mode;this.particles=[];this.surprises=[];
      if(mode==='challenge')this.beginRound();else this.round=null;
      return true;
    }
    nextRound() {
      if(this.paused||this.mode!=='challenge'||!this.round.done)return false;
      this.beginRound(this.roundIndex+1);return true;
    }
    restart() {
      if(this.paused)return false;
      this.balloons=Array.from({length:4},(_,i)=>this.make(i));
      this.particles=[];this.surprises=[];this.reaction=0;
      if(this.mode==='challenge')this.beginRound();
      return true;
    }
    pop(id, point, reduced=false) {
      if(this.paused)return null;
      const b=this.balloons.find(b=>b.id===id&&b.alive);if(!b)return null;
      b.alive=false;b.wait=.24;this.popped=Math.min(LIMIT,this.popped+1);this.reaction=1.2;
      this.events.push('save');if(this.popped>=5)this.events.push('five');
      const hit=this.mode==='challenge'&&!this.round.done&&this.matches(b);
      if(hit) {
        this.round.progress++;
        if(this.round.progress>=this.round.goal) {
          this.round.done=true;this.completed=Math.min(LIMIT,this.completed+1);
          this.events.push('challenge','save');
        }
      }
      if(point&&[point.x,point.y].every(Number.isFinite)&&!reduced) {
        const color=COLORS.find(c=>c.id===b.color).hex;
        for(let i=0;i<12&&this.particles.length<MAX_PARTICLES;i++) {
          const a=i*Math.PI/6;
          this.particles.push({x:point.x,y:point.y,vx:Math.cos(a)*(30+i%3*16),vy:Math.sin(a)*48-15,
            age:0,life:.65+i%3*.1,color,kind:(this.popped+i)%4,angle:a});
        }
        if(this.popped%6===0) {
          if(this.surprises.length===2)this.surprises.shift();
          this.surprises.push({x:point.x,y:point.y,age:0,kind:Math.floor(this.popped/6)%3});
        }
      }
      this.ensureTarget();return {...b,hit};
    }
    advance(seconds,reduced=false) {
      if(this.paused||!Number.isFinite(seconds)||seconds<=0)return;
      const dt=Math.min(.05,seconds);this.time+=dt;this.reaction=Math.max(0,this.reaction-dt);
      for(let i=0;i<this.balloons.length;i++) {
        let b=this.balloons[i];
        if(!b.alive) {
          b.wait-=dt;
          if(b.wait<=0){const next=this.make(b.slot,b.y);Object.assign(next,{phase:b.phase,flight:b.flight,age:0});this.balloons[i]=next;}
        } else if(!b.held) {
          b.age+=dt;
          if(!reduced) {
            b.flight+=dt;b.y-=dt*this.motion.speed*(b.slot%2?.94:1.06);
            if(b.y<this.motion.escape) {
              const siblings=this.balloons.filter(v=>v.alive&&v.id!==b.id&&v.slot%this.motion.columns===b.slot%this.motion.columns);
              const y=Math.max(.80,...siblings.map(v=>v.y+this.motion.gap));
              const next=this.make(b.slot,y);next.age=0;this.balloons[i]=next;
            }
          }
        }
      }
      this.separate();
      this.ensureTarget();
      this.particles=this.particles.filter(p=>(p.age+=dt)<p.life);
      for(const p of this.particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=45*dt;p.angle+=dt*2;}
      this.surprises=this.surprises.filter(s=>(s.age+=dt)<1.6);
    }
    save() {return {version:1,popped:this.popped,completed:this.completed};}
  }
  const api={COLORS,SHAPES,ROUNDS,MAX_PARTICLES,LIMIT,read,Game};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.BalloonPop=api;
})(typeof window!=='undefined'?window:globalThis);
