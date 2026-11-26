(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.KittyPond=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const FISH=Object.freeze([
 {id:'fish-gold',name:'Sunny goldfish',color:'#f8b63d',fact:'Goldfish find food with their excellent sense of smell.'},
 {id:'fish-tropical',name:'Rainbow fish',color:'#2cb7cd',fact:'Colorful fins help fish turn and balance in the water.'},
 {id:'fish-pink',name:'Rosy fish',color:'#ee8cba',fact:'Fish breathe through their gills as water flows past.'},
 {id:'fish-puffer',name:'Little puffer',color:'#c8b967',fact:'Pufferfish use their little fins to steer through the water.'}
]);
const DISCOVERIES=Object.freeze([{id:'lily',at:2,name:'Water lilies',fact:'Lily leaves float on the surface and shade the water.'},{id:'bridge',at:6,name:'The little bridge',fact:'A quiet bridge is a lovely place to watch a pond.'},{id:'dragonfly',at:12,name:'A dragonfly',fact:'Dragonflies can hover, fly backward, and zip over a pond.'}]);
const fresh=()=>({version:1,total:0,fish:[0,0,0,0]});
function read(raw){const value=fresh();if(raw==null)return {status:'empty',value};if(typeof raw!=='string'||raw.length>1000)return {status:'invalid',value};try{const p=JSON.parse(raw);if(!p||Array.isArray(p)||typeof p!=='object')return {status:'invalid',value};if(Number.isInteger(p.version)&&p.version>1)return {status:'future',value};if(p.version!==1||!Array.isArray(p.fish)||p.fish.length!==4||!p.fish.every(n=>Number.isInteger(n)&&n>=0&&n<=1000000))return {status:'invalid',value};value.fish=p.fish.slice();value.total=value.fish.reduce((a,b)=>a+b,0);return {status:'loaded',value};}catch(e){return {status:'invalid',value};}}
function distance(p,a,b){if(!p||!a||!b||![p.x,p.y,a.x,a.y,b.x,b.y].every(Number.isFinite))return Infinity;const dx=b.x-a.x,dy=b.y-a.y,l=dx*dx+dy*dy,t=l?Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/l)):0;return Math.hypot(p.x-a.x-dx*t,p.y-a.y-dy*t);}
class Pond{
 constructor(value,seed=27){this.progress=read(JSON.stringify(value||fresh())).value;this.seed=seed>>>0;this.items=[];this.events=[];this.time=0;this.clock=0;this.spawn=0;this.serial=0;this.paused=false;this.session=0;for(let i=0;i<5;i++)this.add(true);}
 random(){this.seed=(Math.imul(this.seed,1664525)+1013904223)>>>0;return this.seed/4294967296;}
 add(initial=false){if(this.items.length>=7)return;const dir=this.random()<.5?1:-1,type=this.serial++%4;this.items.push({id:this.serial,type,x:initial?140+this.random()*720:dir===1?-65:1065,y:245+this.random()*270,dir,speed:30+this.random()*20,phase:this.random()*6.28});}
 advance(dt){if(this.paused||!Number.isFinite(dt)||dt<=0)return;this.clock+=Math.min(.25,dt);while(this.clock>=1/120-1e-10){this.clock-=1/120;this.time+=1/120;this.spawn+=1/120;for(const it of this.items)it.x+=it.dir*it.speed/120;this.items=this.items.filter(it=>it.x>-100&&it.x<1100);if(this.spawn>=1.25){this.spawn=0;this.add();}}}
 center(it){return {x:it.x,y:it.y+Math.sin(this.time*1.1+it.phase)*12};}
 catch(a,b,radius=38,aspect=1){if(this.paused||!Number.isFinite(radius)||radius<0||radius>150||!Number.isFinite(aspect)||aspect<.1||aspect>10||!a||!b)return [];const project=p=>({x:p.x,y:p.y*aspect});const found=this.items.filter(it=>it.x>=30&&it.x<=970&&distance(project(this.center(it)),project(a),project(b))<=radius+30);if(!found.length)return [];const before=this.progress.total;for(const it of found){this.progress.fish[it.type]=Math.min(1000000,this.progress.fish[it.type]+1);this.session++;}this.progress.total=this.progress.fish.reduce((a,b)=>a+b,0);const caught=new Set(found.map(it=>it.id));this.items=this.items.filter(it=>!caught.has(it.id));this.events.push({kind:'catch',fish:found.map(it=>({type:it.type,...this.center(it)})),discoveries:DISCOVERIES.filter(d=>before<d.at&&this.progress.total>=d.at).map(d=>d.id)});this.events=this.events.slice(-12);return found;}
 nearest(p){if(!p||![p.x,p.y].every(Number.isFinite))return null;return this.items.filter(it=>it.x>=30&&it.x<=970).reduce((a,b)=>!a||distance(this.center(b),p,p)<distance(this.center(a),p,p)?b:a,null);}
 drain(){return this.events.splice(0);}
 save(){return {version:1,total:this.progress.total,fish:this.progress.fish.slice()};}
 snapshot(){return {...this.save(),session:this.session,time:this.time,paused:this.paused,items:this.items.map(it=>({...it,...this.center(it)}))};}
}
return {FISH,DISCOVERIES,Pond,read,fresh,distance};
});
