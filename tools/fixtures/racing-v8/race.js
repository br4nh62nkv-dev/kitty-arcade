export const CATS=[
 {id:'night',name:'Night',fur:'#171c25',ear:'#e996af',eyes:'#ffc521',color:'#593df5',tag:'The midnight zoomer',fluffy:false},
 {id:'glimmer',name:'Glimmer',fur:'#fffefb',ear:'#ff8db7',eyes:'#169de8',color:'#f22996',tag:'Fluffy. Fancy. Fast.',fluffy:true},
 {id:'mango',name:'Mango',fur:'#ec831a',ear:'#ffd498',eyes:'#33b663',color:'#ff970a',tag:'A little ray of sunshine',fluffy:false},
 {id:'patches',name:'Patches',fur:'#faf3e4',ear:'#ffa6ac',eyes:'#319655',color:'#00b67d',tag:'Adventure on four paws',patch:true,fluffy:false}
];
export const CARS=[
 {id:'starter',name:'Kitty Cruiser',color:'#5648fa',top:155,accel:42,handling:.92,grip:.7,stats:[3,3,3,3],perk:'A happy all-rounder',shape:'round'},
 {id:'zoom',name:'Zoom Buggy',color:'#ff9508',top:185,accel:34,handling:.8,grip:.72,stats:[5,2,2,3],perk:'Super top speed!',shape:'buggy'},
 {id:'rocket',name:'Rocket Pop',color:'#f52f53',top:167,accel:65,handling:.88,grip:.68,stats:[4,5,3,3],perk:'A super quick start!',shape:'sport'},
 {id:'cloud',name:'Cloud Coupe',color:'#05b7ec',top:148,accel:46,handling:1.3,grip:.77,stats:[2,3,5,4],perk:'Easy-peasy steering!',shape:'round'},
 {id:'mint',name:'Minty Mini',color:'#0ac37e',top:157,accel:49,handling:1.05,grip:.91,stats:[3,4,4,5],perk:'Great grip off the road!',shape:'round'},
 {id:'moon',name:'Moon Mobile',color:'#913df6',top:176,accel:40,handling:1,grip:.74,stats:[4,3,4,3],perk:'Fast and smooth!',shape:'sport'},
 {id:'sand',name:'Dune Dancer',color:'#ffbf00',top:158,accel:55,handling:1.18,grip:.94,stats:[3,4,5,5],perk:'Super sand-and-grass grip!',shape:'buggy'},
 {id:'berry',name:'Berry Bolt',color:'#f027bf',top:180,accel:56,handling:.81,grip:.66,stats:[5,4,2,2],perk:'A speedy little rocket!',shape:'sport'}
];
export const WORLDS=[
 {id:'beach',name:'Bubble Beach',label:'Sea breeze & sunshine',icon:'☀',sky:'#239eda',horizon:'#b8e8ff',ground:'#edc679',edge:'#dca74d',road:'#414854',accent:'#05c4d7',length:12500},
 {id:'desert',name:'Sandy Dunes',label:'Golden sands & big skies',icon:'✦',sky:'#32a5e2',horizon:'#ffe3a4',ground:'#da9c3c',edge:'#c8862c',road:'#4c4950',accent:'#ff9800',length:12500},
 {id:'meadow',name:'Clover Hills',label:'Rolling hills & flowers',icon:'✿',sky:'#38a6ef',horizon:'#cfedff',ground:'#469c28',edge:'#7bc841',road:'#3b4249',accent:'#1ab656',length:12500}
];
export const MAGIC_OUTCOMES=[
 {id:'boost',name:'Turbo boost!',answer:'TURBO BOOST',description:'Three seconds of rocket speed!',duration:3,multiplier:1.42,weight:30,positive:true},
 {id:'bubble',name:'Bubble boost!',answer:'BUBBLE BOOST',description:'A speedy protective bubble for three seconds!',duration:3,multiplier:1.25,weight:25,positive:true},
 {id:'shield',name:'Bubble shield!',answer:'BUBBLE SHIELD',description:'A protective bubble for four seconds!',duration:4,multiplier:1,weight:15,positive:true},
 {id:'banana',name:'Banana slip!',answer:'BANANA SLIP',description:'A silly little spin, then back to zooming!',duration:1.2,multiplier:.65,weight:15,positive:false},
 {id:'slow',name:'Peanut butter tires!',answer:'PEANUT BUTTER TIRES',description:'Squishy tires! A little slowdown, then off you go!',duration:2.2,multiplier:.75,weight:13,positive:false},
 {id:'blanket',name:'Blanket Flow!',answer:'BLANKET FLOW',description:'Rare blanket magic! Eight seconds of flowing speed!',duration:8,multiplier:1.34,weight:2,positive:true},
 {id:'poop',name:'Poopy tires!',answer:'POOPY TIRES',description:'A little tire cleanup. Back to zooming in two seconds!',duration:2,multiplier:.72,weight:0,positive:false}
];
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// Classic keeps the original road exactly. Scenic roads have their own rhythm;
// the short first drive uses broad, gentle bends in every world.
function turns(world,route){
 if(route==='gentle')return [[95,2400],[32,950]];
 if(route==='scenic')return world==='desert'?[[250,1000],[50,2800]]:world==='meadow'?[[180,1900],[120,3800],[30,700]]:[[200,1400],[90,3400]];
 const strength=world==='desert'?.85:world==='meadow'?1:.7;return [[220*strength,2200],[75*strength,4700]];
}
export function curveAt(z,world='beach',route='classic'){return turns(world,route).reduce((sum,[amplitude,period])=>sum+amplitude*Math.sin(z/period),0);}
export function headingAt(z,world='beach',route='classic'){return turns(world,route).reduce((sum,[amplitude,period])=>sum+amplitude/period*Math.cos(z/period),0);}
export const RIDES=[{id:'little',name:'Little lap',description:'A short, gentle first drive',length:4200},{id:'adventure',name:'Adventure',description:'The full kitty race',length:12500}];
export const ROUTES=[{id:'classic',name:'Classic loop',description:'Your original adventure'},{id:'scenic',name:'Scenic trail',description:'New bends • find three stars'}];
export const FIXED_STEP=1/120;
export const CAR_WIDTH=.5,CAR_LENGTH=52;
const effect=id=>MAGIC_OUTCOMES.find(o=>o.id===id);
const protectedCar=a=>['shield','bubble'].includes(a.effect);
function clocks(a){Object.assign(a,{effect:null,effectTime:0,nextUnluckyTime:0,jumpTime:0,splashTime:0,stars:0,totalStars:0,poops:0,bumpCooldown:0,featureHits:new Set(),poopPending:false});}
export class Race {
 constructor({random=Math.random,skill=.45}={}){this.random=random;this.skill=clamp(skill,.15,.95);this.state='menu';}
 start(catId='night',worldId='beach',car=CARS[0],options={}){
  this.ride=options.ride==='little'?'little':'adventure';this.route=this.ride==='little'?'gentle':options.route==='scenic'?'scenic':'classic';
  this.cat=CATS.find(c=>c.id===catId)??CATS[0];this.world={...(WORLDS.find(w=>w.id===worldId)??WORLDS[0]),length:this.ride==='little'?4200:12500,route:this.route};this.car={...car};this.accumulator=0;
  Object.assign(this,{distance:0,speed:0,x:0,time:0,countdown:3,cooldown:8,magicTime:0,outcome:null,bumps:0,steerVelocity:0,collisions:0,ability:this.skill,onRoadTime:0,runningTime:0,state:'countdown',finishTime:null,previousPositions:[],reactionTime:0,reaction:null,reactionSerial:0,nextReaction:0,lastPlace:4,cheered:false,pickupSerial:0,pickupEvent:null});clocks(this);
  this.opponents=CATS.filter(c=>c.id!==this.cat.id).map((cat,i)=>{const o={cat,car:CARS[[2,4,1][i]],distance:[65,120,185][i],speed:0,x:[-.6,0,.6][i],lane:[-.6,0,.6][i],finishTime:null,phase:i*2.1,pace:.95+this.random()*.055,laneTimer:2+this.random()*3,magicCooldown:10+this.random()*10,steerVelocity:0,pursueStar:this.random()<.55,careful:this.random()<.5};clocks(o);return o;});
  this.features=Array.from({length:this.ride==='little'?3:6},(_,i)=>({id:i,distance:this.ride==='little'?1050+i*1000:1600+i*1700,x:i%2?-.52:.52,kind:this.route==='scenic'?['arch',this.world.id==='beach'?'puddle':'ramp',this.world.id==='meadow'?'puddle':'arch'][i%3]:this.world.id==='beach'?(i%2?'arch':'puddle'):this.world.id==='desert'?(i%2?'arch':'ramp'):(i%2?'ramp':'puddle')}));
  this.items=[];for(let z=650;z<this.world.length-400;z+=235+this.random()*100){const lane=[-.67,0,.67][Math.floor(this.random()*3)],kind=this.random()<.7?'star':'poop';this.items.push({id:this.items.length,distance:z,x:this.ride==='little'?(this.items.length%3===0?0:lane*.65):lane,kind:this.ride==='little'?'star':kind,collectedBy:null});}
 }
 get position(){return 1+(this.opponents??[]).filter(o=>o.distance>this.distance+.1).length;}
 get progress(){return this.world?clamp(this.distance/this.world.length,0,1):0;}
 get ready(){return this.state==='running'&&this.cooldown<=0;}
 get onRoad(){return Math.abs(this.x)<=.94;}
 pause(){if(['running','countdown'].includes(this.state)){this.resumeState=this.state;this.state='paused';this.accumulator=0;return true;}return false;}
 resume(){if(this.state==='paused'){this.state=this.resumeState??'running';this.accumulator=0;return true;}return false;}
 rollMagic(actor=this){
  const options=MAGIC_OUTCOMES.filter(o=>o.weight>0&&(o.positive||(this.ride!=='little'&&this.time>=actor.nextUnluckyTime&&!effect(actor.effect)?.positive)));let n=this.random()*options.reduce((s,o)=>s+o.weight,0);return options.find(o=>(n-=o.weight)<0)??options.at(-1);
 }
 throwBall(){if(!this.ready)return false;this.state='magic';this.magicTime=0;this.outcome=this.rollMagic();return true;}
 resolveMagic(){if(this.state!=='offer')return false;this.applyEffect(this,this.outcome.id);this.outcome=null;this.cooldown=16;this.state='running';return true;}
 applyEffect(actor,id){
  const next=effect(id);if(!next)return false;
  if(!next.positive){if((id!=='poop'&&this.time<actor.nextUnluckyTime)||effect(actor.effect)?.positive||(id==='poop'&&actor.effect))return false;actor.nextUnluckyTime=this.time+32;}
  // A pickup cannot replace a stronger/longer boost or shorten one already active.
  if(next.positive&&effect(actor.effect)?.positive){const active=effect(actor.effect);const priority={blanket:4,boost:3,bubble:2,shield:1};if(priority[active.id]>priority[next.id]&&actor.effectTime>0)return false;if(actor.effect===id){actor.effectTime=Math.max(actor.effectTime,next.duration);return true;}}
  actor.effect=id;actor.effectTime=next.duration;if(next.multiplier>1)actor.speed=Math.max(actor.speed,actor.car.top*next.multiplier);if(id==='banana')actor.speed*=.65;
  return true;
 }
 react(text,cat=this.cat){this.reaction={text,cat};this.reactionTime=2.6;this.reactionSerial++;}
 tick(dt,{steer=0}={}){
  if(!Number.isFinite(dt)||dt<=0)return;dt=Math.min(dt,.1);
  if(!['countdown','magic','running'].includes(this.state)){this.accumulator=0;return;}
  this.accumulator+=dt;
  // A bounded fixed clock gives 60Hz and 120Hz screens the same race physics.
  for(let steps=0;this.accumulator+1e-10>=FIXED_STEP&&steps<12;steps++){
   this.accumulator=Math.max(0,this.accumulator-FIXED_STEP);
   if(this.state==='countdown'){this.countdown=Math.max(0,this.countdown-FIXED_STEP);if(this.countdown<1e-9){this.countdown=0;this.state='running';}}
   else if(this.state==='magic'){this.magicTime+=FIXED_STEP;if(this.magicTime+1e-9>=2.3){this.magicTime=2.3;this.state='offer';}}
   else if(this.state==='running')this.step(FIXED_STEP,Number.isFinite(steer)?clamp(steer,-1,1):0);
   else{this.accumulator=0;break;}
  }
 }
 updateClocks(a,dt){for(const key of ['jumpTime','splashTime','bumpCooldown','effectTime'])a[key]=Math.max(0,a[key]-dt);if(a.effectTime===0){a.effect=null;if(a.poopPending){a.poopPending=false;this.applyEffect(a,'poop');}}}
 interactions(a,before){
  for(const f of this.features){if(a.featureHits.has(f.id)||a.distance<f.distance)continue;a.featureHits.add(f.id);if(before<=f.distance&&(f.kind==='arch'||Math.abs(a.x-f.x)<.46)){if(f.kind==='puddle')a.splashTime=.75;if(f.kind==='ramp')a.jumpTime=.85;if(a===this)this.react(f.kind==='puddle'?'Splish, splash!':f.kind==='ramp'?'Wheee!':'Through the adventure arch!');}}
  for(const item of this.items){if(item.collectedBy!==null||item.distance<before||item.distance>a.distance||Math.abs(a.x-item.x)>.27)continue;item.collectedBy=a.cat.id;
   if(item.kind==='star'){a.stars++;a.totalStars++;if(a.stars===3){a.stars=0;this.applyEffect(a,'boost');if(a===this)this.react('Three stars! Super zoom!');}}
   else {a.poops++;if(a.poops===3){a.poops=0;if(!this.applyEffect(a,'poop'))a.poopPending=true;if(a===this)this.react('Poopy tires! Quick cleanup!');}}
   if(a===this){this.pickupSerial++;this.pickupEvent=item.kind;}
  }
 }
 step(dt,steer){
  this.time+=dt;this.runningTime+=dt;this.cooldown=Math.max(0,this.cooldown-dt);this.reactionTime=Math.max(0,this.reactionTime-dt);this.updateClocks(this,dt);
  const input=this.effect==='banana'&&this.effectTime>.95?0:clamp(steer,-1,1),ratio=Math.min(1,this.speed/this.car.top);
  this.steerVelocity+=(input*this.car.handling*(.7+.3*ratio)-this.steerVelocity)*Math.min(1,dt*10);this.x=clamp(this.x+this.steerVelocity*dt,-1.22,1.22);
  const multiplier=(this.onRoad?1:this.ride==='little'?Math.max(.86,this.car.grip):this.car.grip)*(effect(this.effect)?.multiplier??1),target=this.car.top*multiplier;
  this.speed+=clamp(target-this.speed,-95*dt,(multiplier>1?110:this.car.accel)*dt);
  this.previousPositions=[{x:this.x,distance:this.distance},...this.opponents.map(o=>({x:o.x,distance:o.distance}))];
  this.distance+=this.speed*dt;if(this.onRoad)this.onRoadTime+=dt;this.ability+=((this.onRoad?1:.2)-this.ability)*dt/12;
  for(const o of this.opponents){
   if(o.finishTime!==null)continue;this.updateClocks(o,dt);o.magicCooldown-=dt;if(o.magicCooldown<=0){this.applyEffect(o,this.rollMagic(o).id);o.magicCooldown=16+this.random()*10;}
   o.laneTimer-=dt;if(o.laneTimer<=0){o.lane=[-.65,0,.65][Math.floor(this.random()*3)];o.laneTimer=2.5+this.random()*3.5;o.pursueStar=this.random()<.55;o.careful=this.random()<.5;}
   const gap=o.distance-this.distance;
   // Ability influences cruising pace, but temporary player mishaps never speed rivals up.
   // Upgrades keep an advantage: opponents do not copy the player's improved top speed.
   const base=155*(.65+.29*this.ability)*o.pace;
   const correction=gap>500?-Math.min(16,(gap-500)*.06):gap< -750?Math.min(8,(-750-gap)*.025):0;
   const want=clamp(base+correction+Math.sin(this.time/4+o.phase)*3,40,o.car.top)*(effect(o.effect)?.multiplier??1);
   o.speed+=clamp(want-o.speed,-70*dt,(effect(o.effect)?.multiplier>1?110:o.car.accel)*dt);o.distance+=o.speed*dt;
   let lane=o.lane+Math.sin(this.time*.65+o.phase)*.10;const ahead=this.items.filter(item=>item.collectedBy===null&&item.distance>o.distance&&item.distance-o.distance<300);
   const nice=ahead.find(item=>item.kind==='star');if(nice&&o.pursueStar)lane=nice.x;const bad=ahead.find(item=>item.kind==='poop'&&Math.abs(item.x-o.x)<.3&&item.distance-o.distance<160);if(bad&&o.careful)lane=bad.x>0?-.65:.65;
   const feature=this.features.find(f=>f.kind!=='arch'&&f.distance>o.distance&&f.distance-o.distance<230);if(feature)lane=feature.x;
   const nearby=[this,...this.opponents.filter(other=>other!==o)];for(const other of nearby)if(other.distance-o.distance>0&&other.distance-o.distance<110&&Math.abs(other.x-o.x)<CAR_WIDTH+.05){lane=other.x>0?-.7:.7;break;}
   const turn=o.effect==='banana'&&o.effectTime>.95?0:clamp(lane-o.x,-1,1);o.steerVelocity=turn*.9;o.x=clamp(o.x+clamp(turn,-.7*dt,.7*dt),-.86,.86);
  }
  this.resolveCollisions();
  // Physical crossing order decides who gets each item; player has no pickup priority.
  const actors=[this,...this.opponents].sort((a,b)=>b.distance-a.distance);for(const a of actors)if(a.finishTime===null){const index=a===this?0:this.opponents.indexOf(a)+1;this.interactions(a,this.previousPositions[index].distance);}
  if(!this.cheered&&this.progress>.48){this.cheered=true;const friend=this.opponents.find(o=>o.cat.id==='glimmer')??this.opponents[0];this.react('You are doing great! Paws up!',friend.cat);this.nextReaction=this.time+9;}
  const place=this.position;if(place<this.lastPlace&&this.time>this.nextReaction){this.react({night:'Meow! Catch me if you can!',glimmer:'Paws up! You are doing great!',mango:'Zoom zoom! Hee hee!',patches:'Adventure buddies!'}[this.cat.id]);this.nextReaction=this.time+9;}this.lastPlace=place;
  for(const o of this.opponents)if(o.finishTime===null&&o.distance>=this.world.length){o.finishTime=this.time;o.distance=this.world.length;}
  if(this.distance>=this.world.length){this.distance=this.world.length;this.finishTime=this.time;this.place=1+this.opponents.filter(o=>o.finishTime!==null&&o.finishTime<=this.finishTime).length;this.skill=clamp(this.skill*.55+this.ability*.45,.15,.95);this.state='finished';}
 }
 resolveCollisions(){
  const cars=[this,...this.opponents];
  for(let pass=0;pass<8;pass++)for(let i=0;i<cars.length;i++)for(let j=i+1;j<cars.length;j++){
   const a=cars[i],b=cars[j];if(a.finishTime!==null||b.finishTime!==null)continue;
   const dx=b.x-a.x,dz=b.distance-a.distance,px=CAR_WIDTH-Math.abs(dx),pz=CAR_LENGTH-Math.abs(dz);
   if(px<=0||pz<=0)continue;
   const impact=a.bumpCooldown<=0&&b.bumpCooldown<=0;
   if(px*140<pz){const sign=dx===0?(i%2===0?1:-1):Math.sign(dx),push=(px+.001)/2;a.x=clamp(a.x-sign*push,-1.22,1.22);b.x=clamp(b.x+sign*push,-1.22,1.22);
    const remaining=CAR_WIDTH+.001-Math.abs(b.x-a.x);if(remaining>0){const room=sign>0?a.x+1.22:1.22-a.x,extra=Math.min(room,remaining);a.x-=sign*extra;b.x=clamp(b.x+sign*(remaining-extra),-1.22,1.22);}if(i===0)this.steerVelocity*=.4;}
   else{const oldDelta=this.previousPositions?.[j]?.distance-this.previousPositions?.[i]?.distance;const sign=Math.sign(oldDelta)||Math.sign(dz)||1;
    const middle=(a.distance+b.distance)/2;a.distance=Math.max(0,middle-sign*(CAR_LENGTH+.01)/2);b.distance=Math.max(0,middle+sign*(CAR_LENGTH+.01)/2);
    const rear=sign>0?a:b,front=sign>0?b:a,closing=Math.max(0,rear.speed-front.speed);rear.speed=Math.min(rear.speed,front.speed+2);front.speed+=Math.min(5,closing*.12);
   }
   if(impact){a.bumpCooldown=.65;b.bumpCooldown=.65;if(!protectedCar(a))a.speed*=.96;if(!protectedCar(b))b.speed*=.96;if(i===0||j===0){this.bumps++;this.collisions++;}}
  }
  // A close pile at the start boundary can leave a little overlap after the
  // bounded relaxation above. Project remaining front cars forward once; no
  // car goes below zero or passes through the kitty in front of it.
  const ordered=cars.filter(a=>a.finishTime===null).sort((a,b)=>a.distance-b.distance);
  for(let i=1;i<ordered.length;i++)for(let j=0;j<i;j++){
   const rear=ordered[j],front=ordered[i];if(Math.abs(front.x-rear.x)<CAR_WIDTH&&front.distance-rear.distance<CAR_LENGTH)front.distance=rear.distance+CAR_LENGTH+.01;
  }
 }
}
