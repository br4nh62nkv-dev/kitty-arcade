import {curveAt,headingAt,clamp,CATS,CARS,WORLDS} from './race.js';
import {dressedCar} from './closet.js';
let catAtlas=null,bodyAtlas=null;
export function setBodyAtlas(image){bodyAtlas=image;}
export function setCatAtlas(image){catAtlas=image;}
function shade(hex,amount){const n=parseInt(hex.slice(1),16),target=amount>0?255:0,a=Math.abs(amount);return `rgb(${[n>>16,(n>>8)&255,n&255].map(v=>Math.round(v+(target-v)*a)).join(',')})`;}
function round(c,x,y,w,h,r,color){c.fillStyle=color;c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h);c.fill();}
function ellipse(c,x,y,rx,ry,color){c.fillStyle=color;c.beginPath();c.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,Math.PI*2);c.fill();}
function polygon(c,points,color){c.fillStyle=color;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();}
export function drawCat(c,x,y,width,cat,back=false){
 c.save();c.translate(x,y);c.scale(width/100,width/100);
 if(catAtlas){const index=CATS.findIndex(v=>v.id===cat.id),sh=catAtlas.height/2,boxes=[[.015,.235],[.25,.265],[.515,.235],[.755,.245]],[sx,sw]=boxes[index];c.drawImage(catAtlas,sx*catAtlas.width,back?sh:0,sw*catAtlas.width,sh,-48,-57,96,96);c.restore();return;}
 if(cat.fluffy){for(let i=0;i<14;i++){const a=i/14*Math.PI*2;ellipse(c,Math.cos(a)*34,Math.sin(a)*27,13,12,cat.fur);}}
 polygon(c,[[-38,-10],[-39,-48],[-10,-26]],cat.fur);polygon(c,[[38,-10],[39,-48],[10,-26]],cat.fur);
 polygon(c,[[-32,-17],[-33,-37],[-18,-24]],cat.ear);polygon(c,[[32,-17],[33,-37],[18,-24]],cat.ear);
 ellipse(c,0,0,40,31,cat.fur);
 if(cat.patch){ellipse(c,-22,-9,19,19,'#d9a268');ellipse(c,25,-14,13,17,'#5b5660');}
 if(cat.id==='mango'){polygon(c,[[-14,-26],[-7,-16],[-3,-29]],'#bf7c36');polygon(c,[[3,-29],[7,-16],[14,-26]],'#bf7c36');}
 if(back){ellipse(c,0,16,22,11,cat.id==='night'?'#3d4155':'#ffffff35');}
 else {
  ellipse(c,-14,-2,7,8,cat.eyes);ellipse(c,14,-2,7,8,cat.eyes);
  ellipse(c,-14,-2,2.8,6,'#373344');ellipse(c,14,-2,2.8,6,'#373344');
  ellipse(c,-16,-5,1.5,2,'#fff');ellipse(c,12,-5,1.5,2,'#fff');
  ellipse(c,-23,11,6,3,cat.id==='night'?'#a6759350':'#eda8ad60');ellipse(c,23,11,6,3,cat.id==='night'?'#a6759350':'#eda8ad60');
  polygon(c,[[-4,8],[4,8],[0,12]],cat.id==='night'?'#d29aac':'#c18696');
  c.strokeStyle=cat.id==='night'?'#d2c3d8':'#8f7c7b';c.lineWidth=1.4;c.beginPath();c.moveTo(0,12);c.lineTo(0,16);c.quadraticCurveTo(-5,20,-8,15);c.moveTo(0,16);c.quadraticCurveTo(5,20,8,15);c.stroke();
  c.strokeStyle=cat.id==='night'?'#a39bae':'#b4a09b';c.lineWidth=1;c.beginPath();for(const s of [-1,1]){c.moveTo(s*25,9);c.lineTo(s*48,5);c.moveTo(s*26,14);c.lineTo(s*48,17);}c.stroke();
 }
 c.restore();
}
export function drawCar(c,x,y,width,car,cat,steer=0,front=false,outfit={}){
 car=dressedCar(car,outfit);c.save();c.translate(x,y);c.scale(width/200,width/200);c.transform(1,0,-steer*.1,1,0,0);
 ellipse(c,5,-3,102,14,'#08132455');
 const rubber=c.createLinearGradient(-95,-55,95,-10);rubber.addColorStop(0,'#0b111a');rubber.addColorStop(.4,'#353b45');rubber.addColorStop(1,'#080c13');
 round(c,-96,-64,30,62,9,rubber);round(c,66,-64,30,62,9,rubber);
 round(c,-92,-57,10,45,4,'#798795');round(c,82,-57,10,45,4,'#798795');
 c.strokeStyle='#4c535f';c.lineWidth=2;for(let y=-56;y<-10;y+=8){c.beginPath();c.moveTo(-94,y);c.lineTo(-69,y+3);c.moveTo(70,y);c.lineTo(93,y+3);c.stroke();}
 const paint=c.createLinearGradient(-70,-92,65,-8);paint.addColorStop(0,shade(car.color,.5));paint.addColorStop(.28,car.color);paint.addColorStop(.65,shade(car.color,-.14));paint.addColorStop(1,shade(car.color,-.42));
 const bodyY=car.shape==='buggy'?-65:-70;
 round(c,-78,bodyY,156,60,18,paint);
 round(c,-60,-91,120,45,18,paint);
 c.strokeStyle='#ffffff90';c.lineWidth=2;c.beginPath();c.moveTo(-55,-81);c.quadraticCurveTo(-53,-89,-33,-88);c.lineTo(30,-88);c.stroke();
 const glass=c.createLinearGradient(0,-90,0,-45);glass.addColorStop(0,'#79caff');glass.addColorStop(.35,'#283b58');glass.addColorStop(1,'#091626');round(c,-47,-86,94,39,13,glass);
 polygon(c,[[-41,-81],[-10,-81],[-30,-50],[-43,-50]],'#daf6ff35');
 if(car.shape==='sport'||(car.upgrades?.spoiler??0)>0){round(c,-84,-58,168,9,4,'#555269');round(c,-61,-64,8,10,2,'#57566b');round(c,53,-64,8,10,2,'#57566b');}
 if(car.shape==='buggy'){c.strokeStyle='#70606d';c.lineWidth=5;c.beginPath();c.moveTo(-50,-70);c.lineTo(-47,-105);c.quadraticCurveTo(0,-123,47,-105);c.lineTo(50,-70);c.stroke();}
 drawCat(c,0,-108,79,cat,!front);drawHat(c,0,-145,52,outfit.hat);
 if(outfit.wheels==='stars'){star(c,-80,-31,10,'#ffdc24');star(c,80,-31,10,'#ffdc24');}else if(outfit.wheels==='rainbow'){for(const side of [-1,1])for(let i=0;i<5;i++){c.strokeStyle=['#ff3764','#ffbb16','#42d975','#14b7ff','#bc67ff'][i];c.lineWidth=2;c.beginPath();c.arc(side*81,-31,7+i*2,0,Math.PI*2);c.stroke();}}
 // A swishy tail makes the driver unmistakably a kitty even from behind.
 c.strokeStyle=cat.fur;c.lineWidth=8;c.lineCap='round';c.beginPath();c.moveTo(13,-78);c.bezierCurveTo(47,-86,39,-110,58,-110);c.stroke();
 round(c,-68,-42,136,22,7,paint);round(c,-63,-40,126,3,2,'#ffffff70');
 round(c,-60,-34,26,10,3,'#f81b26');round(c,34,-34,26,10,3,'#f81b26');round(c,-57,-32,20,3,1,'#ffcac4');round(c,37,-32,20,3,1,'#ffcac4');
 round(c,-20,-31,40,16,3,'#f8fafc');c.fillStyle='#234059';c.font='bold 10px sans-serif';c.textAlign='center';c.fillText('MEOW',0,-20);
 round(c,-69,-14,138,9,3,'#141c29');round(c,-58,-14,116,2,1,'#b9c6d5');ellipse(c,-53,-9,5,3,'#0b1018');ellipse(c,53,-9,5,3,'#0b1018');c.restore();
}
function star(c,x,y,r,color='#ffde88'){
 const p=[];for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.46:r;p.push([x+Math.cos(a)*rr,y+Math.sin(a)*rr]);}polygon(c,p,color);
}
export class Renderer {
 constructor(canvas){this.canvas=canvas;this.c=canvas.getContext('2d');this.w=0;this.h=0;this.time=0;this.cameraX=0;this.needsResize=true;this.dirty=true;this.background=null;this.landscapes={};this.motion=matchMedia('(prefers-reduced-motion: reduce)');this.motion.addEventListener('change',()=>{this.dirty=true;});if(typeof ResizeObserver!=='undefined')new ResizeObserver(()=>{this.needsResize=true;}).observe(canvas);for(const world of WORLDS){const image=new Image();image.onload=()=>{this.landscapes[world.id]=image;this.background=null;this.dirty=true;};image.src=`./assets/${world.id}-landscape.webp`;}}
 resize(){if(!this.needsResize&&this.w)return;this.needsResize=false;const r=this.canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2,Math.sqrt(2000000/Math.max(1,r.width*r.height)));if(r.width===this.w&&r.height===this.h&&d===this.dpr)return;this.w=r.width;this.h=r.height;this.dpr=d;this.canvas.width=Math.max(1,Math.floor(r.width*d));this.canvas.height=Math.max(1,Math.floor(r.height*d));this.c.setTransform(d,0,0,d,0,0);this.background=null;}
 point(d,race){
  const scale=1/(1+Math.max(0,d)/220),h=this.h,w=this.w;
  const z=race.distance??0,forward=Math.min(d-85,2200);
  const path=curveAt(z+forward,race.world?.id,race.world?.route)-curveAt(z,race.world?.id,race.world?.route)-headingAt(z,race.world?.id,race.world?.route)*forward;
  const half=w*.62*scale;
  return {y:h*.37+h*.74*scale,half,center:w/2+(path/140-this.cameraX)*half,scale};
 }
 sky(world,t){
  const c=this.c,w=this.w,h=this.h,grad=c.createLinearGradient(0,0,0,h*.45);grad.addColorStop(0,world.sky);grad.addColorStop(1,world.horizon);c.fillStyle=grad;c.fillRect(0,0,w,h);
  ellipse(c,w*.79,h*.13,h*.055,h*.055,'#fff4a3');ellipse(c,w*.79,h*.13,h*.074,h*.074,'#fff9d030');
  const cloud=(x,y,s)=>{ellipse(c,x,y,s*1.4,s*.46,'#fffcf4a8');ellipse(c,x-s*.5,y-s*.2,s*.7,s*.6,'#fffcf4a8');ellipse(c,x+s*.35,y-s*.25,s*.7,s*.7,'#fffcf4a8');};
  cloud(w*.22+Math.sin(t*.015)*15,h*.12,h*.026);cloud(w*.55,h*.065,h*.02);cloud(w*.9,h*.25,h*.019);
  if(world.id==='desert'){
   polygon(c,[[0,h*.33],[0,h*.26],[w*.13,h*.18],[w*.29,h*.32],[w*.43,h*.23],[w*.59,h*.34],[w,h*.25],[w,h*.42]],'#c77432');
   polygon(c,[[0,h*.4],[0,h*.31],[w*.17,h*.29],[w*.35,h*.37],[w*.56,h*.27],[w*.75,h*.34],[w,h*.28],[w,h*.42]],'#e9af54');
  }else if(world.id==='beach'){
   const ocean=c.createLinearGradient(0,h*.29,0,h*.4);ocean.addColorStop(0,'#0876bc');ocean.addColorStop(1,'#13d9de');c.fillStyle=ocean;c.fillRect(0,h*.29,w,h*.11);
   c.strokeStyle='#e7fbff';c.lineWidth=1;for(let i=0;i<4;i++){const y=h*.308+i*7;c.beginPath();c.moveTo(0,y);for(let x=0;x<w*.5;x+=20)c.lineTo(x,y+Math.sin(x*.03+i)*1.3);c.stroke();}
   ellipse(c,w*.97,h*.4,w*.41,h*.11,'#c9b76e');ellipse(c,w*.82,h*.39,w*.2,h*.06,'#4c9b3c');
   polygon(c,[[w*.14,h*.3],[w*.18,h*.3],[w*.16,h*.285]],'#fdf8e9');c.strokeStyle='#b3b6bf';c.lineWidth=1;c.beginPath();c.moveTo(w*.16,h*.282);c.lineTo(w*.16,h*.306);c.stroke();
  }else{
   ellipse(c,w*.1,h*.38,w*.4,h*.13,'#267530');ellipse(c,w*.64,h*.38,w*.4,h*.14,'#75ba32');ellipse(c,w*.95,h*.4,w*.25,h*.1,'#3f9028');
  }
  c.fillStyle=world.ground;c.fillRect(0,h*.37,w,h*.63);
 }
 landscape(world){
  const image=this.landscapes[world.id];if(!image){this.sky(world,0);return;}
  if(!this.background||this.background.world!==world.id){
   // Only the current backdrop is retained. Its bitmap shares the scene's cap.
   const canvas=document.createElement('canvas');canvas.width=this.canvas.width;canvas.height=this.canvas.height;const c=canvas.getContext('2d'),w=this.w,h=this.h;c.setTransform(this.dpr,0,0,this.dpr,0,0);c.fillStyle=world.sky;c.fillRect(0,0,w,h);
   const horizon=world.id==='beach'?.59:world.id==='desert'?.51:.55,scale=Math.max(w/image.width,h*.37/(image.height*horizon));
   c.drawImage(image,(w-image.width*scale)/2,h*.37-image.height*horizon*scale,image.width*scale,image.height*scale);
   const ground=c.createLinearGradient(0,h*.365,0,h);ground.addColorStop(0,'#ffffff00');ground.addColorStop(.17,world.ground);ground.addColorStop(1,shade(world.ground,-.12));c.fillStyle=ground;c.fillRect(0,h*.365,w,h*.635);
   this.background={world:world.id,canvas};
  }
  this.c.drawImage(this.background.canvas,0,0,this.w,this.h);
 }
 roadDetails(race){
  const c=this.c,start=Math.floor(race.distance/75)*75;
  for(let i=0;i<34;i++){
   const z=start+i*75,d=z-race.distance;if(d<0)continue;const a=this.point(d+85,race),b=this.point(d+110,race),n=Math.abs(Math.floor(z/75));
   if(n%3===0)for(const lane of [-.33,.33])polygon(c,[[a.center+a.half*(lane-.008),a.y],[a.center+a.half*(lane+.008),a.y],[b.center+b.half*(lane+.008),b.y],[b.center+b.half*(lane-.008),b.y]],'#ffffff38');
   for(const side of [-1,1]){
    polygon(c,[[a.center+side*a.half*1.01,a.y],[a.center+side*a.half*1.065,a.y],[b.center+side*b.half*1.065,b.y],[b.center+side*b.half*1.01,b.y]],n%2?'#fff3d8c0':race.world.accent);
    const x=a.center+side*a.half*(1.2+(n%5)*.21);ellipse(c,x,a.y,Math.max(.5,a.scale*7),Math.max(.3,a.scale*1.7),race.world.id==='meadow'?'#40773c55':'#a97d4d48');
   }
   // Sparse, road-attached asphalt flecks avoid a screen-fixed texture.
   for(let k=0;k<3;k++){const x=a.center+a.half*(Math.sin(n*17+k*53)*.88);ellipse(c,x,a.y,Math.max(.3,a.scale*1.3),Math.max(.2,a.scale*.6),'#e3ecff21');}
  }
 }
 scenery(type,x,y,size,side,world){
  const c=this.c;c.save();c.translate(x,y);c.scale(size/100,size/100);
  ellipse(c,9,0,40,7,'#16270b38');
  if(type==='palm'){
   c.strokeStyle='#946027';c.lineWidth=9;c.lineCap='round';c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(9,-45,side*5,-87);c.stroke();
   c.strokeStyle='#d2a563';c.lineWidth=2;c.beginPath();c.moveTo(-2,0);c.quadraticCurveTo(5,-45,side*5-2,-85);c.stroke();
   for(let i=0;i<7;i++){const a=i*Math.PI/3.5;polygon(c,[[side*5,-87],[side*5+Math.cos(a)*58,-87+Math.sin(a)*30],[side*5+Math.cos(a+.25)*27,-87+Math.sin(a+.25)*14]],i%2?'#39a237':'#087742');}
   ellipse(c,side*5,-82,7,6,'#b09164');
  }else if(type==='cactus'){
   c.strokeStyle='#2e8138';c.lineWidth=17;c.lineCap='round';c.beginPath();c.moveTo(0,0);c.lineTo(0,-76);c.moveTo(0,-33);c.lineTo(-25,-33);c.lineTo(-25,-58);c.moveTo(0,-45);c.lineTo(25,-45);c.lineTo(25,-70);c.stroke();
   c.strokeStyle='#b5c091';c.lineWidth=2;c.beginPath();c.moveTo(-2,-8);c.lineTo(-2,-66);c.stroke();ellipse(c,1,-80,6,4,'#e9a4a0');
  }else if(type==='umbrella'){
   c.strokeStyle='#bcab98';c.lineWidth=4;c.beginPath();c.moveTo(0,0);c.lineTo(0,-68);c.stroke();
   polygon(c,[[-47,-50],[0,-79],[47,-50]],'#ed3734');polygon(c,[[-13,-50],[0,-79],[17,-50]],'#ffe5c0');ellipse(c,0,-48,47,5,'#b32c31');
  }else if(type==='tree'){
   round(c,-5,-70,10,70,3,'#835a2b');ellipse(c,0,-82,34,39,'#17622e');ellipse(c,-17,-61,24,27,'#28913c');ellipse(c,19,-65,24,25,'#48b240');
  }else if(type==='flower'){
   c.strokeStyle='#729e66';c.lineWidth=3;c.beginPath();c.moveTo(0,0);c.lineTo(0,-34);c.stroke();for(let i=0;i<5;i++){const a=i*Math.PI*2/5;ellipse(c,Math.cos(a)*11,-35+Math.sin(a)*11,7,7,'#fff0cc');}ellipse(c,0,-35,6,6,'#e1ba6a');
  }else if(type==='rock'){
   polygon(c,[[-34,0],[-31,-21],[-10,-34],[18,-25],[35,0]],world.id==='desert'?'#c99e7c':'#9baca3');
  }else if(type==='hut'||type==='cottage'){
   const color=type==='hut'?'#f5d28b':'#f7ecd3';round(c,-39,-65,78,65,3,color);polygon(c,[[-49,-63],[0,-104],[49,-63]],type==='hut'?'#25aeb1':'#c75c56');polygon(c,[[0,-104],[49,-63],[37,-67]],'#492f3c35');round(c,-10,-34,20,34,3,'#6d7c81');for(const side of [-1,1]){round(c,side*25-9,-52,18,21,2,'#79d8e7');c.strokeStyle='#fff2d1';c.lineWidth=2;c.strokeRect(side*25-9,-52,18,21);}round(c,-49,-8,98,8,2,'#f5e8bd');
  }else if(type==='lighthouse'){
   polygon(c,[[-22,0],[-14,-121],[14,-121],[22,0]],'#fff8d8');polygon(c,[[-18,-33],[-16,-52],[16,-52],[18,-33]],'#f88167');polygon(c,[[-15,-79],[-14,-94],[14,-94],[15,-79]],'#f88167');round(c,-20,-126,40,23,3,'#bfe9e8');polygon(c,[[-25,-127],[0,-145],[25,-127]],'#d2564b');round(c,-5,-22,10,22,3,'#6d7a8b');c.strokeStyle='#af594b';c.lineWidth=3;c.strokeRect(-25,-105,50,5);
  }else if(type==='windmill'){
   polygon(c,[[-27,0],[-15,-106],[15,-106],[27,0]],'#edd6b1');polygon(c,[[-23,-104],[0,-128],[23,-104]],'#c7644c');const angle=this.motion.matches?0:this.time*.28;c.save();c.translate(0,-96);c.rotate(angle);for(let i=0;i<4;i++){c.rotate(Math.PI/2);round(c,3,-5,54,10,2,'#fff2d5');c.strokeStyle='#a78459';c.lineWidth=1;c.strokeRect(3,-5,54,10);}c.restore();ellipse(c,0,-96,6,6,'#9b7348');round(c,-6,-24,12,24,3,'#6b7076');
  }else if(type==='mesa'){
   polygon(c,[[-58,0],[-43,-65],[-27,-76],[27,-76],[42,-53],[61,0]],'#cb8150');polygon(c,[[-43,-65],[-27,-76],[27,-76],[42,-53],[4,-59]],'#efb174');c.strokeStyle='#9d654750';c.lineWidth=3;for(const y of [-19,-39,-54]){c.beginPath();c.moveTo(-38,y);c.lineTo(36,y);c.stroke();}
  }else if(type==='fence'){
   for(const x of [-40,0,40]){round(c,x-4,-43,8,43,2,'#f8f0cf');polygon(c,[[x-4,-43],[x,-50],[x+4,-43]],'#fff7df');}round(c,-44,-33,88,6,1,'#f6e5ba');round(c,-44,-15,88,6,1,'#f6e5ba');
  }else if(type==='sign'){
   round(c,-3,-66,6,66,2,'#a28c7d');round(c,-30,-80,60,32,6,'#fcf3de');c.fillStyle='#b59cc6';c.font='bold 26px sans-serif';c.textAlign='center';c.fillText(side>0?'›':'‹',0,-55);
  }c.restore();
 }
 render(race,elapsed,steer=0){
  this.resize();if(!this.w||!this.h)return;this.dirty=false;if(!this.motion.matches)this.time+=elapsed;
  const c=this.c,w=this.w,h=this.h,world=race.state==='menu'?(WORLDS.find(world=>world.id===this.previewWorld)??WORLDS[0]):race.world??WORLDS[0],r=race.world&&race.state!=='menu'?race:{distance:this.time*25,x:0,world};
  this.cameraX+=((r.x??0)*.58-this.cameraX)*(1-Math.exp(-elapsed*6));
  this.landscape(world);
  // A continuous road surface eliminates the old moving horizontal bands.
  const samples=Array.from({length:90},(_,i)=>this.point(220*(1/(1-i/92)-1),r));
  samples.push({center:w/2,half:0,y:h*.37,scale:0});
  c.save();c.beginPath();c.rect(0,h*.37,w,h*.63);c.clip();
  const shape=(factor,color)=>polygon(c,[...samples.map(p=>[p.center-p.half*factor,p.y]),...[...samples].reverse().map(p=>[p.center+p.half*factor,p.y])],color);
  shape(1.045,world.edge);const asphalt=c.createLinearGradient(0,h*.32,0,h);asphalt.addColorStop(0,shade(world.road,.28));asphalt.addColorStop(1,world.road);shape(1,asphalt);
  for(const side of [-1,1]){c.strokeStyle='#ffffffb0';c.lineWidth=1.5;c.beginPath();samples.forEach((p,i)=>i?c.lineTo(p.center+side*p.half*.96,p.y):c.moveTo(p.center+side*p.half*.96,p.y));c.stroke();}
  this.roadDetails(r);
  if(race.world){const fd=world.length-r.distance;if(fd>-85&&fd<2500){const a=this.point(fd+85,r),b=this.point(fd+115,r);for(let sq=0;sq<16;sq++){const l=-1+sq/8,rr=l+1/8;polygon(c,[[a.center+a.half*l,a.y],[a.center+a.half*rr,a.y],[b.center+b.half*rr,b.y],[b.center+b.half*l,b.y]],sq%2?'#fff':'#10151d');}}}
  c.restore();
  const objects=[],start=Math.floor((r.distance??0)/190)*190;
  for(let i=1;i<=14;i++){
   const z=start+i*190,d=z-(r.distance??0);if(d<0)continue;
   for(const side of [-1,1]){
    const n=Math.abs(Math.floor(z/190)+(side>0?5:0)),types=world.id==='beach'?['palm','umbrella','hut','palm','lighthouse','rock']:world.id==='desert'?['cactus','mesa','cactus','windmill','rock','sign']:['tree','flower','cottage','flower','windmill','fence'];
    objects.push({d:d+85,kind:'scenery',type:types[n%types.length],side,offset:1.38+(n%3)*.24});
   }
  }
  if(race.opponents)for(const o of race.opponents){const d=o.distance-race.distance;if(d>-45&&d<2500)objects.push({d:d+85,kind:'car',o});}
  if(race.items)for(const item of race.items){const d=item.distance-race.distance;if(item.collectedBy===null&&d>-25&&d<2000)objects.push({d:d+85,kind:'pickup',item});}
  if(race.features)for(const f of race.features){const d=f.distance-race.distance;if(d>-70&&d<2500)objects.push({d:d+85,kind:'feature',f});}
  objects.sort((a,b)=>b.d-a.d);
  for(const item of objects){const p=this.point(item.d,r);
   if(item.kind==='pickup')this.pickup(item.item,p);
   if(item.kind==='feature')this.feature(item.f,p,world);
   if(item.kind==='scenery')this.scenery(item.type,p.center+item.side*p.half*item.offset,p.y,w*.2*p.scale,item.side,world);
   if(item.kind==='car'){
    const {o}=item,x=p.center+o.x*p.half,width=clamp(w*.25,92,168)*p.scale/.72;
    this.actor(o,x,p.y,width);
    if(p.scale>.2){const label=o.cat.name;c.font=`700 ${clamp(11*p.scale/.72,7,12)}px sans-serif`;c.textAlign='center';round(c,x-width*.32,p.y-width*.88,width*.64,15*p.scale/.72,7,'#10233dd9');c.fillStyle='#fff';c.fillText(label,x,p.y-width*.88+11*p.scale/.72);}
   }
  }
  if(race.cat){const p=this.point(85,r),x=p.center+race.x*p.half,width=clamp(w*.25,92,168);
   this.actor(race,x,p.y,width);
   if(race.opponents&&['running','countdown','paused'].includes(race.state))this.mirror(race);
  }
  else{const p=this.point(85,r);drawCar(c,w/2,p.y,clamp(w*.25,92,168),CARS[0],CATS[0]);}
  if(race.state==='magic')this.magicFlight(this.motion.matches?2.3:race.magicTime);
  if(race.state==='finished'&&!this.motion.matches){
   for(let i=0;i<45;i++){const x=((i*137.7+this.time*12)%w),y=((i*79.3+this.time*30)%(h+30))-30;c.save();c.translate(x,y);c.rotate(this.time+i);c.fillStyle=['#ff3d8e','#ffd21c','#8654ff','#00d9a3'][i%4];c.fillRect(-2,-4,4,8);c.restore();}
  }
 }
 actor(actor,x,y,width,front=false){
  const c=this.c,effect=actor.effect,lift=!this.motion.matches&&actor.jumpTime>0?Math.sin((1-actor.jumpTime/.85)*Math.PI)*width*.35:effect==='bubble'?width*.05:0;
  if(['boost','bubble','blanket'].includes(effect)){polygon(c,[[x-width*.32,y-5],[x-width*.18,y+width*.3],[x-width*.05,y-5]],'#ffb300');polygon(c,[[x+width*.05,y-5],[x+width*.18,y+width*.3],[x+width*.32,y-5]],'#08d2ff');}
  if(['shield','bubble'].includes(effect)){ellipse(c,x,y-width*.47,width*.7,width*.8,'#00b5ff28');c.strokeStyle='#82e8ff';c.lineWidth=Math.max(1,width*.018);c.beginPath();c.ellipse(x,y-width*.47,width*.7,width*.8,0,0,Math.PI*2);c.stroke();}
  if(effect==='blanket'){c.save();c.translate(x,y-width*.35);const wave=Math.sin(this.time*7)*width*.045;c.fillStyle='#834dffe0';c.beginPath();c.moveTo(-width*.35,-width*.1);c.quadraticCurveTo(0,-width*.24,width*.35,-width*.1);c.lineTo(width*.4,width*.28+wave);c.quadraticCurveTo(0,width*.4-wave,-width*.4,width*.28+wave);c.closePath();c.fill();c.strokeStyle='#5cf7ff';c.lineWidth=2;c.stroke();c.restore();}
  if(actor.splashTime>0){for(let i=0;i<12;i++){const a=i*Math.PI/6;ellipse(c,x+Math.cos(a)*width*(1-actor.splashTime/.75)*.8,y+Math.sin(a)*width*.16,width*.035,width*.07,'#5deaff');}}
  if(actor.jumpTime>0)ellipse(c,x,y,width*.4,width*.05,'#00182b40');
  if(effect==='banana'&&!this.motion.matches){c.save();c.translate(x,y-width*.32);c.rotate((1.2-actor.effectTime)*Math.PI*2);drawCar(c,0,width*.32,width,actor.car,actor.cat,0,front,actor.outfit);c.restore();}
  else drawCar(c,x,y-lift,width,actor.car,actor.cat,(actor.steerVelocity??0)/actor.car.handling,front,actor.outfit);
  if(effect==='slow'||effect==='poop')for(const side of [-1,1])ellipse(c,x+side*width*.4,y-10,width*.055,width*.08,effect==='slow'?'#bf772b':'#805132');
 }
 pickup(item,p){
  const c=this.c,x=p.center+item.x*p.half,y=p.y,size=clamp(this.w*.055,18,32)*p.scale/.72;ellipse(c,x,y,size*.8,size*.18,'#001f3040');
  if(item.kind==='star'){const g=c.createLinearGradient(x-size,y-size*2,x+size,y);g.addColorStop(0,'#fff9ac');g.addColorStop(.4,'#ffe116');g.addColorStop(1,'#f3980b');star(c,x,y-size*.7,size,g);star(c,x-size*.12,y-size*.86,size*.42,'#fff5a277');}
  else{const g=c.createLinearGradient(x-size,y-size*1.8,x+size,y);g.addColorStop(0,'#c18753');g.addColorStop(1,'#6d3a20');ellipse(c,x,y-size*.24,size*.8,size*.3,g);ellipse(c,x,y-size*.6,size*.62,size*.28,g);ellipse(c,x,y-size*.93,size*.4,size*.23,g);polygon(c,[[x-size*.19,y-size],[x+size*.2,y-size],[x+size*.12,y-size*1.34]],g);}
 }
 feature(f,p,world){
  const c=this.c,x=p.center+f.x*p.half,size=p.half*.48;
  if(f.kind==='puddle'){ellipse(c,x,p.y,size,size*.17,'#08aeee');ellipse(c,x-size*.15,p.y-2,size*.65,size*.07,'#a8f7ff');}
  else if(f.kind==='ramp'){polygon(c,[[x-size,p.y],[x+size,p.y],[x+size*.8,p.y-size*.33],[x-size*.8,p.y-size*.33]],'#ef8828');polygon(c,[[x-size*.8,p.y-size*.33],[x+size*.8,p.y-size*.33],[x+size*.6,p.y-size*.5],[x-size*.6,p.y-size*.5]],'#ffce55');c.fillStyle='#fff6ba';c.font=`bold ${Math.max(7,size*.3)}px sans-serif`;c.textAlign='center';c.fillText('↑',x,p.y-size*.14);}
  else{const left=p.center-p.half*1.1,right=p.center+p.half*1.1,top=p.y-p.half*.7;c.strokeStyle=world.id==='beach'?'#f5d397':'#ca7439';c.lineWidth=p.half*.16;c.beginPath();c.moveTo(left,p.y);c.lineTo(left,top);c.quadraticCurveTo(p.center,top-p.half*.3,right,top);c.lineTo(right,p.y);c.stroke();if(world.id==='beach')for(const side of [-1,1]){const tx=p.center+side*p.half*1.1;round(c,tx-p.half*.12,top-p.half*.18,p.half*.24,p.half*.3,2,'#ffdfa6');for(let i=0;i<3;i++)round(c,tx-p.half*.12+i*p.half*.08,top-p.half*.23,p.half*.05,p.half*.07,1,'#ffdfa6');}}
 }
 mirror(race){
  const c=this.c,w=this.w,h=this.h,mw=clamp(w*.23,90,160),mh=44,x=(w-mw)/2,y=Math.max(83,h*.155);
  c.save();round(c,x-2,y-2,mw+4,mh+4,8,'#0c1827');c.beginPath();if(c.roundRect)c.roundRect(x,y,mw,mh,6);else c.rect(x,y,mw,mh);c.clip();c.fillStyle='#8edaff';c.fillRect(x,y,mw,mh);polygon(c,[[x,y+mh],[x+mw,y+mh],[x+mw*.6,y+12],[x+mw*.4,y+12]],'#424b55');
  const behind=race.opponents.filter(o=>o.distance<race.distance&&race.distance-o.distance<1000).sort((a,b)=>a.distance-b.distance);
  for(const o of behind){const gap=race.distance-o.distance,s=1/(1+gap/200),cx=x+mw/2-o.x*mw*.35*s,cy=y+14+mh*.65*s;this.actor(o,cx,cy,34*s,true);}
  c.fillStyle='#082139';c.font='bold 6px sans-serif';c.textAlign='center';c.fillText(behind.length?'REAR VIEW':'CLEAR BEHIND',x+mw/2,y+8);c.restore();
 }
 magicFlight(t){
  const c=this.c,w=this.w,h=this.h;let x=w/2,y,size;
  if(t<.9){const p=t/.9;y=h*(.78-.43*p);size=28-13*p;}
  else if(t<1.45){const p=(t-.9)/.55;x=w/2+Math.sin(p*Math.PI)*w*.14;y=h*(.35+.11*p);size=15+8*p;}
  else {const p=clamp((t-1.45)/.85,0,1);y=h*(.46+.07*p);size=23+p*70;}
  c.save();c.strokeStyle='#fff5dba0';c.lineWidth=3;c.setLineDash([5,6]);c.beginPath();c.arc(w/2,h*.36,w*.12,Math.PI,0);if(t>.8&&t<1.6)c.stroke();c.setLineDash([]);
  for(let i=0;i<7;i++){const a=i*Math.PI*2/7+t*2;star(c,x+Math.cos(a)*(size+14),y+Math.sin(a)*(size+14),3+(i%3),'#fff0b8');}
  const g=c.createRadialGradient(x-size*.3,y-size*.4,0,x,y,size);g.addColorStop(0,'#646478');g.addColorStop(.5,'#242436');g.addColorStop(1,'#080b18');ellipse(c,x,y,size,size,g);ellipse(c,x,y,size*.36,size*.36,'#faf6e6');c.fillStyle='#323044';c.font=`900 ${size*.5}px sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText('8',x,y+1);ellipse(c,x-size*.4,y-size*.5,size*.16,size*.07,'#ffffff55');c.restore();
 }
}

export function drawHat(c,x,y,width,hat){
 if(!hat||hat==='none')return;c.save();c.translate(x,y);c.scale(width/60,width/60);
 if(hat==='party'){polygon(c,[[-24,4],[0,-45],[24,4]],'#f72c93');for(const [x,y]of[[-7,-10],[5,-24],[9,-3]])ellipse(c,x,y,3,3,'#ffe231');ellipse(c,0,-44,6,6,'#00d7ff');}
 if(hat==='crown'){polygon(c,[[-26,3],[-30,-24],[-13,-13],[0,-34],[13,-13],[30,-24],[26,3]],'#ffc629');round(c,-26,-1,52,9,2,'#e18c07');ellipse(c,0,-11,4,5,'#ff3886');}c.restore();
}
// Whole-body furry sprite poses keep head, torso, tail, and paws visually consistent.
export function drawCelebration(c,w,h,cat,t,emote='dance',outfit={},place=1){
 c.clearRect(0,0,w,h);const grad=c.createLinearGradient(0,0,0,h);grad.addColorStop(0,'#1553a6');grad.addColorStop(1,'#5722a8');round(c,0,0,w,h,20,grad);
 for(let i=0;i<25;i++){c.save();c.translate((i*73+t*17)%w,(i*59+t*33)%h);c.rotate(i+t);c.fillStyle=['#ffcb27','#ff5bb2','#08dddb'][i%3];c.fillRect(-2,-3,4,7);c.restore();}
 ellipse(c,w/2,h*.89,w*.29,h*.06,'#102357');
 const index=CATS.findIndex(v=>v.id===cat.id),beat=Math.floor(t*3),row=emote==='jump'?3:emote==='wave'?(beat%2?1:0):[0,1,0,2][beat%4];
 const size=Math.min(w*.7,h*.83),lift=emote==='jump'?Math.abs(Math.sin(t*3.4))*h*.07:Math.sin(t*6)*h*.009,x=w/2,y=h*.87-lift;
 const KC=globalThis.KittyCelebrate,danceName=KC&&emote!=='wave'?(emote==='jump'?'hop':emote==='dance'?'wiggle':emote):null;
 if(bodyAtlas){const sw=bodyAtlas.width/4,sh=bodyAtlas.height/4;c.save();if(danceName){const p=KC.pose(danceName,t);c.translate(x+p.dx*size,h*.87+p.dy*size);c.rotate(p.rot);c.scale(p.sx,p.sy);c.drawImage(bodyAtlas,index*sw,p.row*sh,sw,sh,-size/2,-size,size,size);}else{c.translate(x,y);c.drawImage(bodyAtlas,index*sw,row*sh,sw,sh,-size/2,-size,size,size);}drawHat(c,0,-size*.89,size*.18,outfit.hat);c.restore();}
 else drawCat(c,x,y-size*.45,size*.6,cat);
 c.fillStyle='#fff';c.font='bold 12px sans-serif';c.textAlign='center';c.fillText(danceName&&KC.danceName?KC.danceName(danceName):{night:'Midnight shuffle',glimmer:'Glimmer sparkle',mango:'Mango wiggle',patches:'Patches paw party'}[cat.id],w/2,h-7);
 if(place===1){c.save();c.translate(w*.12,h*.2);c.rotate(Math.sin(t*2)*.15);c.fillStyle='#ffd23f';c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?7:16;c.lineTo(Math.cos(a)*r,Math.sin(a)*r);}c.closePath();c.fill();c.fillStyle='#1553a6';c.font='bold 11px sans-serif';c.textAlign='center';c.fillText('1',0,4);c.restore();}
}

export function drawReaction(c,cat){
 c.clearRect(0,0,66,66);drawCat(c,33,40,59,cat);
 if(cat.id==='mango'){ellipse(c,33,45,3,4,'#ff8baa');c.strokeStyle='#c45773';c.lineWidth=.7;c.beginPath();c.moveTo(33,44);c.lineTo(33,48);c.stroke();}
 else if(cat.id==='glimmer'){c.fillStyle='#ff64af';c.font='14px sans-serif';c.fillText('♥',55,18);}
 else if(cat.id==='night'){star(c,10,15,6,'#ffe22c');}
 else{c.strokeStyle='#ffc824';c.lineWidth=2;c.beginPath();c.moveTo(54,10);c.lineTo(58,15);c.moveTo(59,8);c.lineTo(62,13);c.stroke();}
}
