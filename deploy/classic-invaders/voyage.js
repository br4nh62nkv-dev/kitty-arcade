/* A separate, fixed-step voyage. No access to old modes, storage, DOM or audio. */
(function(root){'use strict';
const KEY='kittyClassic_invaders_voyages_v1',STEP=1/120,MAX_STEPS=12;
const WAVES=[
 {id:'welcome',name:'Kitchen visitors',points:[[-70,0],[0,0],[70,0],[-70,40],[0,40],[70,40],[-70,80],[0,80],[70,80]]},
 {id:'rainbow',name:'A little rainbow',points:Array.from({length:12},(_,i)=>{const a=Math.PI*(i%6)/5;return [Math.cos(a)*110,Math.sin(a)*48+Math.floor(i/6)*40];})},
 {id:'diamond',name:'The diamond dance',points:[[0,0],[-36,28],[36,28],[-72,56],[0,56],[72,56],[-108,84],[-36,84],[36,84],[108,84],[-36,112],[36,112]]},
 {id:'steps',name:'Tiny stair steps',points:Array.from({length:15},(_,i)=>[(i%5-2)*48,Math.floor(i/5)*33+(i%5)*12])},
 {id:'wings',name:'Two little wings',points:Array.from({length:15},(_,i)=>[(i%5-2)*48,Math.floor(i/5)*35+Math.abs(i%5-2)*18])},
 {id:'party',name:'Kitchen party',points:Array.from({length:18},(_,i)=>[(i%6-2.5)*42,Math.floor(i/6)*38+(i%2)*16])}
];
const POWERS=[{id:'wide',name:'Wide yarn',text:'Send three yarn balls at once.'},{id:'quick',name:'Quick paws',text:'Send yarn more often.'},{id:'shield',name:'Bubble shield',text:'Catch one red dot safely. Refills your bubble.'}];
class Game{
 constructor(seed=171){this.seed=seed>>>0;this.phase='play';this.wave=1;this.score=0;this.lives=4;this.me={x:180,y:440};this.shots=[];this.dots=[];this.boom=[];this.cool=0;this.inv=0;this.shield=1;this.wide=false;this.quick=false;this.time=0;this.acc=0;this.events=[];this.cleared=[];this.spawn();}
 random(){this.seed=(1664525*this.seed+1013904223)>>>0;return this.seed/4294967296;}
 spawn(){const spec=WAVES[this.wave-1];this.mice=spec.points.map(([x,y],i)=>({x:x+180,y:y+65,row:Math.floor(i/6),id:i}));this.dir=1;this.attack=3;this.shots=[];this.dots=[];this.time=0;this.cool=0;this.acc=0;}
 choose(id){if(this.phase!=='choice'||!POWERS.some(p=>p.id===id))return false;if(id==='wide')this.wide=true;if(id==='quick')this.quick=true;if(id==='shield')this.shield=1;this.wave++;this.phase='play';this.spawn();this.events.push('start');return true;}
 fire(){if(this.phase!=='play'||this.cool>0||this.shots.length>44)return;for(const vx of this.wide?[-70,0,70]:[0])this.shots.push({x:this.me.x,y:this.me.y-18,vx});this.cool=this.quick?.22:.36;this.events.push('fire');}
 advance(dt,input={}){if(this.phase!=='play'||!Number.isFinite(dt)||dt<=0)return;this.acc+=Math.min(.1,dt);let n=0;while(this.acc+1e-10>=STEP&&n++<MAX_STEPS){this.acc-=STEP;this.step(STEP,input);if(this.phase!=='play'){this.acc=0;break;}}if(n>MAX_STEPS)this.acc=0;}
 step(dt,input){this.time+=dt;this.cool-=dt;this.inv=Math.max(0,this.inv-dt);let target=input.target;if(Number.isFinite(target))this.me.x+=Math.max(-260*dt,Math.min(260*dt,target-this.me.x));else this.me.x+=(input.right?1:0)*230*dt-(input.left?1:0)*230*dt;this.me.x=Math.max(20,Math.min(340,this.me.x));if(input.fire||Number.isFinite(target))this.fire();
  for(const s of this.shots){s.y-=420*dt;s.x+=s.vx*dt;}this.shots=this.shots.filter(s=>s.y>-12&&s.x>-12&&s.x<372);
  let edge=false;const speed=(10+this.wave*2)*(1+(1-this.mice.length/WAVES[this.wave-1].points.length)*.8);for(const m of this.mice){m.x+=this.dir*speed*dt;if(m.x<20||m.x>340)edge=true;}if(edge){this.dir*=-1;for(const m of this.mice){m.y+=9;m.x+=this.dir*2;}}
  this.attack-=dt;if(this.attack<=0&&this.mice.length){const m=this.mice[Math.floor(this.random()*this.mice.length)];if(this.dots.length<32)this.dots.push({x:m.x,y:m.y+12,vy:75+this.wave*5});this.attack=Math.max(.7,2.1-this.wave*.15);}
  for(const d of this.dots)d.y+=d.vy*dt;this.dots=this.dots.filter(d=>d.y<492);
  this.shots=this.shots.filter(s=>{for(let i=0;i<this.mice.length;i++){const m=this.mice[i];if(Math.abs(s.x-m.x)<15&&Math.abs(s.y-m.y)<13){this.mice.splice(i,1);this.score+=40+this.wave*5;if(this.boom.length<40)this.boom.push({x:m.x,y:m.y,t:.3});this.events.push('hit');return false;}}return true;});
  this.boom=this.boom.filter(b=>(b.t-=dt)>0);this.dots=this.dots.filter(d=>{if(this.inv<=0&&Math.abs(d.x-this.me.x)<17&&Math.abs(d.y-this.me.y)<16){if(this.shield){this.shield=0;this.events.push('shield');}else{this.lives--;this.events.push('hurt');}this.inv=1.5;return false;}return true;});
  if(this.lives<=0||this.mice.some(m=>m.y>this.me.y-24)){this.phase='lost';this.events.push('lost');return;}
  if(!this.mice.length){this.score+=250;this.cleared.push(WAVES[this.wave-1].id);this.phase=this.wave===WAVES.length?'won':'choice';this.shots=[];this.dots=[];this.events.push('clear');}
 }
 drain(){return this.events.splice(0);}
 snapshot(){return JSON.parse(JSON.stringify({phase:this.phase,wave:this.wave,score:this.score,lives:this.lives,me:this.me,shots:this.shots,dots:this.dots,mice:this.mice,boom:this.boom,shield:this.shield,wide:this.wide,quick:this.quick,inv:this.inv,cleared:this.cleared,time:this.time}));}
}
const api={KEY,STEP,MAX_STEPS,WAVES,POWERS,Game};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.KitchenVoyage=api;
})(typeof window!=='undefined'?window:globalThis);
