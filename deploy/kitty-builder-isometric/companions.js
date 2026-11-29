/* Optional two-kitty play. Construction and every saved garden stay in the original model. */
(function(root){
  'use strict';
  const M=typeof module!=='undefined'&&module.exports?require('./model.js'):root.IsoBuilder;
  const PROFILES=[{id:'pip',name:'Pip',pace:1},{id:'mochi',name:'Mochi',pace:.82}];
  const moving=w=>!!w.activity||w.index<w.path.length-1;
  const flat=n=>n&&!M.isSlope(n)&&n.type!=='trampoline';
  // Reuse the proven walker, including its slope heights and complete slide/bounce animations.
  class Walker extends M.Simulation{
    constructor(objects,profile,graph){
      super(objects);this.profile=profile;this.graph=graph;this.cat.coat=profile.id;
      this.cooldown=0;this.nextGoal=profile.id==='pip'?0:1;this.completed=false;this.choose();
    }
    choose(){if(!this.profile)return super.choose();this.path=[this.current];this.index=0;this.goal=null;this.cat.state='idle';}
    arrive(){this.cat.state='idle';this.wait=0;this.cooldown=this.profile.id==='mochi'?.85:.4;}
    go(target){return M.Hunt.prototype.go.call(this,target);}
    step(dt){super.step(dt*this.profile.pace);}
  }
  class Team{
    constructor(objects){
      this.kind='together';this.design=M.clone(objects);this.graph=M.buildGraph(this.design);
      this.time=0;this.accumulator=0;this.paused=false;this.focus='both';this.mode='explore';
      this.phase='exploring';this.events=[];this.ball=null;this.stations=null;this.turn=0;this.round=0;this.delay=0;
      this.metrics={passes:0,games:0,ramps:0,bridges:0,slides:0,bounces:0,maxHeight:0};
      this.walkers=PROFILES.map(p=>new Walker(this.design,p,this.graph));
      const home=M.startId(),candidates=[...this.graph.nodes.values()].filter(n=>n.id!==home&&n.type==='ground'&&M.route(this.graph,home,n.id).length&&M.route(this.graph,n.id,home).length);
      candidates.sort((a,b)=>Math.hypot(a.x-M.GATE.x,a.y-M.GATE.y)-Math.hypot(b.x-M.GATE.x,b.y-M.GATE.y)||b.y-a.y||a.x-b.x);
      this.ready=candidates.length>0;
      if(this.ready){const w=this.walkers[1],n=candidates[0];w.current=n.id;w.cat={...w.cat,x:n.x+.5,y:n.y+.5,z:0,coat:'mochi',dx:0,dy:-1};w.choose();}
      this.goals=this.design.filter(p=>['slide','trampoline'].includes(p.type)).map(p=>'p:'+p.id+':0').concat([M.lookout(this.graph),'g:'+M.FLOWER.x+':'+M.FLOWER.y,home]).filter(Boolean);
    }
    get cats(){return this.walkers.map(w=>w.cat);}
    get cat(){return this.walkers[this.focus==='mochi'?1:0].cat;}
    emit(type,who){if(this.events.length<16)this.events.push({type,who});}
    drain(){const events=this.events;this.events=[];return events;}
    setFocus(id){if(!['both','pip','mochi'].includes(id))return false;this.focus=id;return true;}
    cameraTarget(){
      if(this.focus!=='both')return {...this.cat,spread:0};
      const [a,b]=this.cats;return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,z:(a.z+b.z)/2,spread:Math.hypot(a.x-b.x,a.y-b.y)};
    }
    reserved(other){return new Set(other.path.slice(other.index).concat(other.current));}
    routeFor(w,target,blocked){
      if(blocked.has(target))return [];
      // A reserved path includes both ends of a moving edge, and the entire slide until its exit.
      const edges=new Map([...this.graph.edges].map(([id,next])=>[id,blocked.has(id)?[]:next.filter(n=>!blocked.has(n))]));
      const graph={...this.graph,edges};return M.plan(graph,w.current,target);
    }
    send(w,target,other){
      if(moving(w)||this.paused)return false;
      const path=this.routeFor(w,target,this.reserved(other));
      if(path.length<2||!M.route(this.graph,path.at(-1),M.startId()).length)return false;
      w.path=path;w.index=0;w.goal=path.at(-1);w.cat.state='walk';w.cooldown=0;return true;
    }
    explore(){
      if(this.paused)return false;
      this.mode='explore';this.phase='exploring';this.ball=null;this.stations=null;this.delay=0;
      for(const w of this.walkers)if(!moving(w)){w.cat.state='idle';w.cooldown=.25;}
      this.emit('explore');return true;
    }
    roll(){
      if(this.paused||!this.ready||this.mode==='yarn'&&this.phase!=='finished')return false;
      // Finish a walking edge or the complete toy ride, rather than a distant automatic route.
      // Existing reservations already keep these retained prefixes clear of the other kitty.
      for(const w of this.walkers){
        let end=w.activity?w.index:Math.min(w.path.length-1,w.index+1);
        if(w.onSlide()){
          const node=[w.graph.nodes.get(w.path[w.index]),w.graph.nodes.get(w.path[w.index+1])].find(n=>n&&Math.floor(w.cat.x+1e-9)===n.x&&Math.floor(w.cat.y+1e-9)===n.y);
          while(end<w.path.length-1&&w.graph.nodes.get(w.path[end])?.owner===node.owner)end++;
        }
        w.path=w.path.slice(0,end+1);w.goal=w.path.at(-1);
      }
      this.mode='yarn';this.phase='settling';this.stations=null;this.ball=null;this.round=0;this.delay=0;return true;
    }
    findStations(){
      const [a,b]=this.walkers,candidates=[];
      for(const n of this.graph.nodes.values()){
        if(!flat(n))continue;
        for(const [dx,dy] of [[1,0],[0,1]]){
          for(const middle of this.graph.at.get((n.x+dx)+','+(n.y+dy))||[]){
            if(!flat(middle)||(this.graph.edges.get(n.id)||[]).indexOf(middle.id)<0||(this.graph.edges.get(middle.id)||[]).indexOf(n.id)<0)continue;
            for(const end of this.graph.at.get((n.x+2*dx)+','+(n.y+2*dy))||[]){
              if(!flat(end)||!(this.graph.edges.get(middle.id)||[]).includes(end.id)||!(this.graph.edges.get(end.id)||[]).includes(middle.id))continue;
              // Both approaches must work without walking through a waiting friend.
              for(const pair of [[n,end],[end,n]]){
                const first=this.routeFor(a,pair[0].id,new Set([b.current]));
                const second=this.routeFor(b,pair[1].id,new Set([pair[0].id]));
                if(!first.length||!second.length||!M.route(this.graph,pair[0].id,M.startId()).length||!M.route(this.graph,pair[1].id,M.startId()).length)continue;
                candidates.push({ids:pair.map(p=>p.id),middle:middle.id,cost:first.length+second.length});
              }
            }
          }
        }
      }
      candidates.sort((a,b)=>a.cost-b.cost||a.ids.join().localeCompare(b.ids.join()));return candidates[0]||null;
    }
    watch(){
      const [a,b]=this.cats,dx=b.x-a.x,dy=b.y-a.y,length=Math.hypot(dx,dy)||1;
      Object.assign(a,{dx:dx/length,dy:dy/length,state:'watch'});Object.assign(b,{dx:-dx/length||0,dy:-dy/length||0,state:'watch'});
    }
    startRoll(){
      this.phase='rolling';this.turn=0;this.rollTime=0;this.delay=.35;this.watch();
      const a=this.cats[0];this.ball={x:a.x+a.dx*.32,y:a.y+a.dy*.32,z:a.z,spin:0};this.emit('ready');
    }
    yarnStep(dt){
      const [a,b]=this.walkers;
      if(this.phase==='settling'&&!this.walkers.some(moving)){
        this.stations=this.findStations();
        if(!this.stations){this.explore();this.emit('room');return;}
        this.phase='gathering';this.gatherTime=0;
      }
      if(this.phase==='gathering'){
        this.gatherTime+=dt;
        const first=a.current===this.stations.ids[0]&&!moving(a);
        if(!first&&!moving(a))this.send(a,this.stations.ids[0],b);
        if(first&&b.current!==this.stations.ids[1]&&!moving(b))this.send(b,this.stations.ids[1],a);
        if(first&&b.current===this.stations.ids[1]&&!moving(b))this.startRoll();
        else if(this.gatherTime>35){this.explore();this.emit('room');}
      }
      if(this.phase==='rolling'){
        if(this.delay>0){this.delay=Math.max(0,this.delay-dt);return;}
        this.rollTime=Math.min(1,this.rollTime+dt/1.15);
        const from=this.cats[this.turn],to=this.cats[1-this.turn],t=this.rollTime,u=2*t-t*t;
        const x=from.x+from.dx*.32,y=from.y+from.dy*.32,tx=to.x+to.dx*.32,ty=to.y+to.dy*.32;
        this.ball={x:x+(tx-x)*u,y:y+(ty-y)*u,z:from.z,spin:(this.round+u)*Math.PI*4};
        from.state=t<.2?'bat':'watch';to.state='watch';
        if(t>=1){
          this.round++;this.metrics.passes++;this.emit('pass',PROFILES[1-this.turn].name);
          this.turn=1-this.turn;this.rollTime=0;this.delay=.4;
          if(this.round===6){this.phase='celebrating';this.delay=1.2;this.metrics.games++;this.cats.forEach(c=>c.state='dance');this.emit('friends');}
        }
      }else if(this.phase==='celebrating'){
        this.delay=Math.max(0,this.delay-dt);if(!this.delay){this.phase='finished';this.watch();}
      }
    }
    choose(w,other){
      const count=this.goals.length;
      for(let i=0;i<count;i++){
        const target=this.goals[w.nextGoal++%count];if(this.send(w,target,other))return;
      }
      // If a friend is using a narrow route, inspect another safe nearby patch rather than clipping.
      const alternatives=[...this.graph.nodes.values()].filter(n=>n.type==='ground'&&n.id!==w.current).sort((a,b)=>Math.hypot(a.x-w.cat.x,a.y-w.cat.y)-Math.hypot(b.x-w.cat.x,b.y-w.cat.y)||a.id.localeCompare(b.id));
      for(const n of alternatives)if(this.send(w,n.id,other))return;
      w.cooldown=.7;w.cat.state='idle';
    }
    step(dt){
      this.time+=dt;
      for(let i=0;i<2;i++){
        const w=this.walkers[i];
        if(moving(w))w.step(dt);
        else if(this.mode==='explore'){
          w.cooldown=Math.max(0,w.cooldown-dt);
          if(!w.cooldown)this.choose(w,this.walkers[1-i]);
        }
        for(const event of w.drain())if(['slide','bounce','ramp','bridge'].includes(event.type))this.emit(event.type,w.profile.name);
      }
      if(this.mode==='yarn')this.yarnStep(dt);
      for(const key of ['ramps','bridges','slides','bounces'])this.metrics[key]=this.walkers.reduce((n,w)=>n+w.metrics[key],0);
      this.metrics.maxHeight=Math.max(...this.cats.map(c=>c.z),this.metrics.maxHeight);
    }
    advance(seconds){
      if(!this.ready||this.paused||!Number.isFinite(seconds)||seconds<=0)return;
      this.accumulator+=Math.min(seconds,.1);
      while(this.accumulator>=M.STEP-1e-10){this.step(M.STEP);this.accumulator=Math.max(0,this.accumulator-M.STEP);}
    }
    snapshot(){return M.clone({kind:this.kind,ready:this.ready,time:this.time,paused:this.paused,focus:this.focus,mode:this.mode,phase:this.phase,cat:this.cat,cats:this.cats,ball:this.ball,round:this.round,stations:this.stations,metrics:this.metrics,walkers:this.walkers.map(w=>({...w.snapshot(),name:w.profile.name,pace:w.profile.pace}))});}
  }
  const api={Team,PROFILES};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.BuilderCompanions=api;
})(typeof window!=='undefined'?window:globalThis);
