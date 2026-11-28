/* Cooperative returns at a fixed 120Hz; original match physics stays in game.js. */
(function(root){
'use strict';const W=360,H=480,STEP=1/120,LIMIT=1000000,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
class Practice{
 constructor(){this.me={x:180,y:450,w:98};this.cpu={x:180,y:30,w:104};this.score=0;this.rally=0;this.time=0;this.accumulator=0;this.serves=0;this.events=[];this.serve();}
 serve(){this.ball={x:180,y:240,vx:35*Math.cos(this.serves*1.2),vy:170,r:10};this.serves++;this.wait=.8;this.rally=0;}
 advance(seconds,input={}){if(!Number.isFinite(seconds)||seconds<=0)return;this.accumulator+=Math.min(.05,seconds);let steps=0;while(this.accumulator+1e-10>=STEP&&steps++<6){this.step(STEP,input);this.accumulator-=STEP;}this.accumulator=Math.max(0,this.accumulator);}
 step(dt,input){this.time+=dt;this.me.x=clamp(this.me.x+((input.right?1:0)-(input.left?1:0))*330*dt,this.me.w/2,W-this.me.w/2);const b=this.ball;
  let target=180;if(b.vy<0){const time=Math.max(0,(b.y-(this.cpu.y+8+b.r))/-b.vy),span=W-b.r*2,raw=((b.x+b.vx*time-b.r)%(span*2)+span*2)%(span*2);target=b.r+(raw>span?span*2-raw:raw);}this.cpu.x=clamp(this.cpu.x+clamp(target-this.cpu.x,-420*dt,420*dt),this.cpu.w/2,W-this.cpu.w/2);
  if(this.wait>0){this.wait=Math.max(0,this.wait-dt);return;}b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.x<b.r){b.x=2*b.r-b.x;b.vx=Math.abs(b.vx);}if(b.x>W-b.r){b.x=2*(W-b.r)-b.x;b.vx=-Math.abs(b.vx);}
  for(const [p,side]of [[this.me,1],[this.cpu,-1]]){const edge=p.y-side*8;if((side===1&&b.vy>0&&b.y+b.r>=edge&&b.y<p.y+10)||(side===-1&&b.vy<0&&b.y-b.r<=edge&&b.y>p.y-10)){if(Math.abs(b.x-p.x)<p.w/2+b.r){const angle=clamp((b.x-p.x)/(p.w/2),-.92,.92)*.85,speed=Math.min(240,Math.hypot(b.vx,b.vy)*1.015);b.vx=Math.sin(angle)*speed;b.vy=-side*Math.cos(angle)*speed;b.y=edge-side*b.r;this.rally=Math.min(LIMIT,this.rally+1);if(side===1)this.score=Math.min(LIMIT,this.score+1);this.events.push({type:'hit',player:side===1,rally:this.rally});}}}
  if(b.y>H+18||b.y<-18){this.events.push({type:'retry'});this.serve();}
 }
 snapshot(){return {me:{...this.me},cpu:{...this.cpu},ball:{...this.ball},score:this.score,rally:this.rally,time:this.time,wait:this.wait,serves:this.serves};}
}
function readBest(raw){const n=Number(raw);return Number.isSafeInteger(n)&&n>=0&&n<=LIMIT?n:0;}
const api={Practice,W,H,LIMIT,STEP,readBest};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.PongPractice=api;
})(typeof window!=='undefined'?window:globalThis);
