/* Friendly parades have their own clock, targets and random stream. */
(function(root){'use strict';
const GOALS=[{id:'three',count:3,name:'Three little friends'},{id:'five',count:5,name:'Five happy friends'},{id:'eight',count:8,name:'Eight party friends'}],KEY='kittyClassic_parade_parties_v1',YARD_KEY='kittyClassic_parade_yard_v1';
const DIRS={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]},STEP=1/120;
class Game{
 constructor(id='three',practice=false,seed=171){const spec=GOALS.find(g=>g.id===id)||GOALS[0];this.goal=practice?0:spec.count;this.id=spec.id;this.practice=practice;this.seed=seed>>>0;this.body=[{x:3,y:9}];this.from=null;this.dir=[1,0];this.queued=null;this.score=0;this.phase='play';this.acc=0;this.walk=0;this.blend=1;this.events=[];this.pickFish();}
 random(){this.seed=(1664525*this.seed+1013904223)>>>0;return this.seed/4294967296;}
 pickFish(){const free=[];for(let y=0;y<18;y++)for(let x=0;x<15;x++)if(!this.body.some(b=>b.x===x&&b.y===y))free.push({x,y});this.fish=free[Math.floor(this.random()*free.length)];}
 turn(v){if(!v||Math.abs(v[0])+Math.abs(v[1])!==1)return false;const d=this.queued||this.dir;if(this.body.length>1&&v[0]===-d[0]&&v[1]===-d[1])return false;this.queued=v.slice();return true;}
 step(){if(this.phase!=='play')return;this.from=this.body.map(p=>({...p}));if(this.queued){this.dir=this.queued;this.queued=null;}const head={x:(this.body[0].x+this.dir[0]+15)%15,y:(this.body[0].y+this.dir[1]+18)%18};const eats=head.x===this.fish.x&&head.y===this.fish.y;this.body.unshift(head);if(eats){this.score=Math.min(1000000,this.score+1);if(this.body.length>121)this.body.pop();this.events.push('fish');this.pickFish();if(this.goal&&this.score>=this.goal){this.phase='won';this.events.push('won');}}else this.body.pop();}
 advance(dt){if(this.phase!=='play'||!Number.isFinite(dt)||dt<=0)return;this.acc+=Math.min(.1,dt);let steps=0;while(this.acc+1e-10>=STEP&&steps++<12){this.acc-=STEP;this.walk+=STEP*2.2;while(this.walk+1e-10>=1&&this.phase==='play'){this.walk-=1;this.step();}this.blend=this.phase==='won'?1:this.from?Math.min(1,this.walk):1;if(this.phase!=='play'){this.acc=0;break;}}if(steps>12)this.acc=0;}
 drain(){return this.events.splice(0);}
 snapshot(){return JSON.parse(JSON.stringify({id:this.id,goal:this.goal,practice:this.practice,body:this.body,head:this.body[0],fish:this.fish,dir:this.dir,queued:this.queued,score:this.score,phase:this.phase,blend:this.blend}));}
}
const api={GOALS,KEY,YARD_KEY,DIRS,STEP,Game};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.ParadeParty=api;
})(typeof window!=='undefined'?window:globalThis);
