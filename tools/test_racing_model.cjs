/* Deterministic mechanics, legacy parity and persistence checks; no browser clock shortcuts. */
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),base=path.join(root,'deploy/kitty-racing');
const urls=new Map();
function moduleURL(file){if(urls.has(file))return urls.get(file);let source=fs.readFileSync(file,'utf8');source=source.replace(/from\s+(['"])(\.\/[^'"]+)\1/g,(_,quote,relative)=>'from '+JSON.stringify(moduleURL(path.resolve(path.dirname(file),relative))));const url='data:text/javascript;base64,'+Buffer.from(source).toString('base64');urls.set(file,url);return url;}
function seeded(seed=12){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
class Storage {constructor(entries={}){this.entries=new Map(Object.entries(entries));this.writes=0;}getItem(k){return this.entries.has(k)?this.entries.get(k):null;}setItem(k,v){this.entries.set(k,String(v));this.writes++;}}
let passed=0;
function test(name,fn){fn();passed++;console.log('OK '+name);}
(async()=>{
 const {Race,CARS,WORLDS,MAGIC_OUTCOMES,curveAt,headingAt,CAR_WIDTH,CAR_LENGTH}=await import(moduleURL(path.join(base,'race.js')));
 const {loadGarage,garageCar,finishRace,claimReward}=await import(moduleURL(path.join(base,'garage.js')));
 const {ROUTE_KEY,readRoutes,saveRoutes,readProgress,saveProgress}=await import(moduleURL(path.join(base,'preferences.js')));
 const oldSource=fs.readFileSync(path.join(__dirname,'fixtures/racing-v7/race.js'),'utf8');
 const {Race:PreviousRace}=await import('data:text/javascript;base64,'+Buffer.from(oldSource).toString('base64'));
 const make=(world='beach',options={},random=seeded())=>{const r=new Race({random});r.start('night',world,CARS[0],options);return r;};
 for(const world of WORLDS){
  test(world.id+' original course, items and features remain intact',()=>{
   const a=make(world.id),b=new PreviousRace({random:seeded()});b.start('night',world.id,CARS[0]);assert.equal(a.world.length,12500);assert.deepEqual(a.items,b.items);assert.deepEqual(a.features,b.features);
   for(let z=0;z<=12500;z+=73){const strength=world.id==='desert'?.85:world.id==='meadow'?1:.7;assert.ok(Math.abs(curveAt(z,world.id)-strength*(220*Math.sin(z/2200)+75*Math.sin(z/4700)))<1e-10);}
  });
  test(world.id+' full original race physics match released game at the fixed timestep',()=>{
   const a=make(world.id),b=new PreviousRace({random:seeded()});b.start('night',world.id,CARS[0]);a.state=b.state='running';
   for(let frame=0;frame<14000&&a.state!=='finished';frame++){
    const steer=[0,.35,-.25,0][Math.floor(frame/600)%4];a.tick(1/120,{steer});b.tick(1/120,{steer});
    if(frame%600===0||a.state==='finished'){for(const field of ['distance','speed','x','time','collisions','stars','poops','cooldown','effectTime'])assert.equal(a[field],b[field],field);assert.equal(a.effect,b.effect);for(let i=0;i<3;i++){assert.equal(a.opponents[i].distance,b.opponents[i].distance);assert.equal(a.opponents[i].x,b.opponents[i].x);}}
   }
   assert.equal(a.state,'finished');assert.equal(a.finishTime,b.finishTime);assert.equal(a.place,b.place);
  });
  test(world.id+' short race finishes naturally, retains rivals and leaves world definitions unchanged',()=>{
   const original=JSON.stringify(WORLDS),r=make(world.id,{ride:'little'});assert.equal(r.world.length,4200);assert.equal(r.route,'gentle');assert.equal(r.opponents.length,3);assert.ok(r.items.every(i=>i.kind==='star'));assert.equal(r.features.length,3);
   for(let frame=0;frame<7200&&r.state!=='finished';frame++)r.tick(1/120);
   assert.equal(r.state,'finished');assert.ok(r.finishTime>20&&r.finishTime<55);assert.equal(r.distance,4200);assert.equal(JSON.stringify(WORLDS),original);
  });
  test(world.id+' new corner sequence is distinct with a continuous analytic heading',()=>{
   const classic=[],scenic=[];
   for(let z=0;z<=12500;z+=25){classic.push(curveAt(z,world.id));scenic.push(curveAt(z,world.id,'scenic'));for(const route of ['classic','scenic','gentle']){const derivative=(curveAt(z+.01,world.id,route)-curveAt(z-.01,world.id,route))/.02;assert.ok(Math.abs(derivative-headingAt(z,world.id,route))<1e-8);}}
   assert.notDeepEqual(classic,scenic);assert.ok(Math.abs(headingAt(0,world.id,'gentle'))<.08);
  });
 }
 test('world scenic routes have three different corner rhythms',()=>{const routes=WORLDS.map(w=>[1000,2500,4500,8000].map(z=>curveAt(z,w.id,'scenic')));assert.notDeepEqual(routes[0],routes[1]);assert.notDeepEqual(routes[1],routes[2]);assert.notDeepEqual(routes[0],routes[2]);});
 for(const options of [{ride:'little'},{route:'scenic'},{route:'classic'}])test(JSON.stringify(options)+' 60Hz and 120Hz give identical races including magic',()=>{
  function drive(hz){const r=make('desert',options,seeded(71));for(let i=0;i<100*hz&&r.state!=='finished';i++){if(i===12*hz)assert.equal(r.throwBall(),true);if(r.state==='offer')r.resolveMagic();r.tick(1/hz,{steer:[0,.2,-.2,0][Math.floor(i/(hz*2))%4]});}return {state:r.state,time:r.time,distance:r.distance,x:r.x,speed:r.speed,place:r.place,stars:r.totalStars,poops:r.poops,opponents:r.opponents.map(o=>({distance:o.distance,x:o.x,stars:o.totalStars,effect:o.effect}))};}
  assert.deepEqual(drive(60),drive(120));
 });
 test('short races only roll friendly magic; original weights and rare Blanket Flow remain',()=>{const little=make('beach',{ride:'little'});little.time=1000;const found=new Set();for(let i=0;i<5000;i++){const o=little.rollMagic();assert.ok(o.positive);found.add(o.id);}assert.deepEqual([...found].sort(),['blanket','boost','bubble','shield']);assert.deepEqual(MAGIC_OUTCOMES.filter(o=>o.weight>0).map(o=>[o.id,o.weight,o.duration]),[['boost',30,3],['bubble',25,3],['shield',15,4],['banana',15,1.2],['slow',13,2.2],['blanket',2,8]]);});
 test('three stars boost and count toward the optional trail independently of the reset counter',()=>{const r=make('meadow',{route:'scenic'});r.items=[1,2,3,4].map(n=>({id:n,distance:n*100,x:0,kind:'star',collectedBy:null}));r.features=[];r.distance=401;r.interactions(r,0);assert.equal(r.stars,1);assert.equal(r.totalStars,4);assert.equal(r.effect,'boost');assert.equal(r.effectTime,3);});
 test('physical crossing order gives a shared pickup to the leading rival',()=>{const r=make();r.state='running';r.distance=100;r.speed=155;r.x=-.26;r.features=[];const rival=r.opponents[0];rival.distance=100.5;rival.speed=160;rival.x=.26;rival.lane=.26;for(const [i,o] of r.opponents.slice(1).entries()){o.distance=700+i*300;o.x=.8;}r.items=[{id:1,distance:101,x:0,kind:'star',collectedBy:null}];r.tick(1/120);assert.equal(r.items[0].collectedBy,rival.cat.id);assert.equal(r.totalStars,0);assert.equal(rival.totalStars,1);});
 test('a star never shortens or replaces the rare stronger boost',()=>{const r=make();r.applyEffect(r,'blanket');r.effectTime=6;r.applyEffect(r,'boost');assert.equal(r.effect,'blanket');assert.equal(r.effectTime,6);r.applyEffect(r,'banana');assert.equal(r.effect,'blanket');});
 test('pause, hidden-time catchup bounds and invalid deltas cannot fast-forward',()=>{const r=make();r.tick(NaN);assert.equal(r.countdown,3);r.state='running';r.tick(1/60);r.pause();const time=r.time;for(let i=0;i<500;i++)r.tick(.1);assert.equal(r.time,time);r.resume();r.tick(1000);assert.ok(Math.abs(r.time-time-.1)<1e-9);r.tick(Infinity);r.tick(-1);assert.ok(Number.isFinite(r.x));});
 test('collision solver separates a tight four-car pile at the start boundary',()=>{const r=make();r.state='running';r.speed=100;for(const [i,o] of r.opponents.entries()){o.x=0;o.distance=20+i*10;o.speed=100;}r.tick(1/120);const cars=[r,...r.opponents];for(let i=0;i<4;i++)for(let j=i+1;j<4;j++)assert.ok(Math.abs(cars[i].x-cars[j].x)>=CAR_WIDTH||Math.abs(cars[i].distance-cars[j].distance)>=CAR_LENGTH);assert.ok(r.collisions>0);});
 test('all earned cars retain every permanent upgrade in both race lengths',()=>{const g=loadGarage({garage:{owned:CARS.map(c=>c.id),upgrades:Object.fromEntries(CARS.map(c=>[c.id,{engine:3,weight:3,tires:3,spoiler:3}]))}});for(const base of CARS){const car=garageCar(g,base.id);assert.equal(car.top,base.top+21);assert.equal(car.accel,base.accel+24);assert.ok(car.grip>=base.grip);for(const ride of ['little','adventure']){const r=make('meadow',{ride});r.start('patches','meadow',car,{ride});assert.equal(r.car.id,base.id);assert.equal(r.car.top,car.top);}}});
 test('any finish still earns the original three-race ticket and car reward',()=>{const g=loadGarage({});assert.equal(finishRace(g,'starter'),null);assert.equal(finishRace(g,'starter'),null);assert.deepEqual(finishRace(g,'starter'),{carId:'starter',number:3});assert.equal(g.cycle,0);const reward=claimReward(g,()=>.5);assert.equal(reward.type,'car');assert.equal(g.owned.length,2);assert.equal(g.pending.length,0);});
 test('legacy root outfits and all established version-4 tickets survive loading',()=>{const legacy=loadGarage({races:6,outfit:{hat:'crown',paint:'pink',wheels:'rainbow'}});assert.equal(legacy.completed,6);assert.deepEqual(legacy.outfit,{hat:'crown',paint:'pink',wheels:'rainbow'});const g=loadGarage({garage:{version:4,completed:12,owned:['starter','zoom'],selected:'zoom',pending:[{carId:'starter',number:3},{carId:'zoom',number:12}],cycle:2,cosmetics:['party','stars'],outfit:{hat:'party',wheels:'stars'},upgrades:{zoom:{engine:3,tires:2,weight:1,spoiler:2}}}});assert.equal(g.pending.length,2);assert.equal(g.selected,'zoom');assert.equal(g.upgrades.zoom.engine,3);assert.equal(g.cycle,2);});
 test('damaged optional garage fields cannot crash play',()=>{for(const raw of [null,{},[],1,'bad',{owned:7,cosmetics:{},pending:'bad',upgrades:null}])assert.equal(loadGarage({garage:raw}).selected,'starter');});
 test('new route settings do not write or migrate existing garage or unrelated art',()=>{const raw=' {"races":9,"outfit":{"hat":"party"}} ',storage=new Storage({'kitty-racing':raw,'art':'data:image/png;base64,old'}),choices=readRoutes(storage);assert.equal(storage.writes,0);assert.equal(choices.ride,'adventure');choices.ride='little';choices.route='scenic';assert.ok(saveRoutes(storage,choices));assert.equal(storage.getItem('kitty-racing'),raw);assert.equal(storage.getItem('art'),'data:image/png;base64,old');assert.equal(readRoutes(storage).ride,'little');assert.equal(readRoutes(storage).route,'scenic');});
 test('future, malformed and oversized course preferences stay byte-exact while play stays available',()=>{for(const raw of ['{"version":2,"ride":"future"}','bad','[]','null','x'.repeat(513)]){const storage=new Storage({[ROUTE_KEY]:raw}),choices=readRoutes(storage);assert.equal(choices.ride,'adventure');choices.ride='little';assert.equal(saveRoutes(storage,choices),false);assert.equal(storage.getItem(ROUTE_KEY),raw);}});
 test('bounded route reader normalizes optional values and ignores unknown fields',()=>{const storage=new Storage({[ROUTE_KEY]:'{"version":1,"ride":"huge","route":"new","extra":100}'}),choices=readRoutes(storage);assert.equal(choices.ride,'adventure');assert.equal(choices.route,'classic');assert.equal(choices.writable,true);});
 test('explicit garage save preserves unknown root, outfit, garage and upgrade fields',()=>{const raw={cat:'night',races:12,extra:{picture:'exact'},outfit:{future:'keep'},garage:{version:4,completed:12,owned:['starter','zoom'],selected:'zoom',cycle:2,pending:[{carId:'starter',number:3},{carId:'zoom',number:12}],cosmetics:['party'],outfit:{hat:'party',future:'keep'},upgrades:{zoom:{engine:3,future:'keep'},futureCar:{speed:8}},future:'keep'}};const storage=new Storage({'kitty-racing':JSON.stringify(raw)}),session=readProgress(storage),garage=loadGarage(session.data);assert.equal(storage.writes,0);assert.ok(saveProgress(storage,session,{cat:'mango',world:'meadow',races:12,garage,outfit:garage.outfit}));const next=JSON.parse(storage.getItem('kitty-racing'));assert.deepEqual(next.extra,raw.extra);assert.equal(next.outfit.future,'keep');assert.equal(next.garage.outfit.future,'keep');assert.equal(next.garage.upgrades.zoom.future,'keep');assert.deepEqual(next.garage.upgrades.futureCar,{speed:8});assert.equal(next.garage.future,'keep');assert.deepEqual(next.garage.pending,raw.garage.pending);assert.equal(next.garage.upgrades.zoom.engine,3);});
 test('unrecognized earned IDs and pending-ticket metadata survive a known-world save',()=>{const raw={garage:{version:4,completed:6,owned:['starter','future-car'],cosmetics:['future-style'],pending:[{carId:'starter',number:3,note:'keep'}]}};const storage=new Storage({'kitty-racing':JSON.stringify(raw)}),session=readProgress(storage),garage=loadGarage(session.data);assert.ok(saveProgress(storage,session,{world:'desert',garage,outfit:garage.outfit}));const saved=JSON.parse(storage.getItem('kitty-racing'));assert.deepEqual(saved.garage.owned,['starter','future-car']);assert.deepEqual(saved.garage.cosmetics,['future-style']);assert.deepEqual(saved.garage.pending,raw.garage.pending);});
 test('future or unreadable garage is never rewritten by older game',()=>{for(const raw of ['{"garage":{"version":9,"owned":["future-car"]}}','{"garage":{"version":"future"}}','{"garage":[]}','bad','null','[]','x'.repeat(200001)]){const storage=new Storage({'kitty-racing':raw}),session=readProgress(storage),garage=loadGarage(session.data);assert.equal(session.writable,false);assert.equal(saveProgress(storage,session,{garage,outfit:garage.outfit}),false);assert.equal(storage.getItem('kitty-racing'),raw);}});
 test('newer garage arriving after load is protected on the next save',()=>{const storage=new Storage(),session=readProgress(storage),garage=loadGarage({});storage.setItem('kitty-racing','{"garage":{"version":99}}');assert.equal(saveProgress(storage,session,{garage,outfit:garage.outfit}),false);assert.equal(storage.getItem('kitty-racing'),'{"garage":{"version":99}}');});
 test('denied and quota-full storage keep an in-memory race and all earlier bytes',()=>{const denied={getItem(){throw Error('denied');},setItem(){throw Error('denied');}};assert.equal(readProgress(denied).writable,false);assert.equal(readRoutes(denied).writable,false);const storage=new Storage({'kitty-racing':'{"races":5}'});storage.setItem=()=>{throw Error('quota');};const session=readProgress(storage),garage=loadGarage(session.data);finishRace(garage,'starter');assert.equal(saveProgress(storage,session,{garage,outfit:garage.outfit}),false);assert.equal(storage.getItem('kitty-racing'),'{"races":5}');assert.equal(garage.completed,6);});
 // A ready message makes the previous client enumerate/open Racing caches.
 // Announcing before cleanup lets that reader recreate a just-deleted cache.
 const handlers={},cacheNames=new Set(['unrelated-cache','kitty-racing-v7','kitty-racing-v8','kitty-racing-v9','kitty-racing-v10','kitty-racing-v11','kitty-racing-v12']),announcements=[];let claimed=false,activation;
 const worker={
  addEventListener(type,handler){handlers[type]=handler;},
  clients:{
   async claim(){claimed=true;},
   async matchAll(){return [{postMessage(message){announcements.push({message,names:[...cacheNames],claimed});}}];}
  }
 };
 vm.runInNewContext(fs.readFileSync(path.join(base,'sw.js'),'utf8'),{self:worker,caches:{async keys(){return [...cacheNames];},async delete(key){return cacheNames.delete(key);}}});
 handlers.activate({waitUntil(promise){activation=promise;}});await activation;
 test('offline-ready reaches older clients only after scoped cache cleanup',()=>{assert.equal(announcements.length,1);assert.equal(announcements[0].message,'offline-ready');assert.equal(announcements[0].claimed,true);assert.ok(!announcements[0].names.includes('kitty-racing-v7'),'a legacy reader must not enumerate the retired cache');assert.deepEqual([...cacheNames].sort(),['kitty-racing-v12','unrelated-cache']);});
 console.log(`${passed}/${passed} Racing model scenarios passed`);
})().catch(e=>{console.error(e);process.exitCode=1;});
