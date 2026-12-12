import {Race,CATS,CARS,WORLDS,RIDES,ROUTES,clamp} from './race.js';
import {Renderer,drawCat,drawCar,setCatAtlas,drawCelebration,drawReaction,setBodyAtlas} from './render.js';
import {REWARDS} from './closet.js';
import {loadGarage,garageCar,finishRace,claimReward,PARTS} from './garage.js';
import {FACTS} from './facts.js';
import {icon,setIcon} from './icons.js';
import {readRoutes,saveRoutes,readProgress,saveProgress} from './preferences.js';
const $=id=>document.getElementById(id);
let storage;try{storage=window.localStorage;}catch{}
const progress=readProgress(storage),saved=progress.data,choices=readRoutes(storage);
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
document.querySelectorAll('[data-icon]').forEach(node=>setIcon(node,node.dataset.icon));
let selectedCat=CATS.some(c=>c.id===saved.cat)?saved.cat:'night',selectedWorld=WORLDS.some(w=>w.id===saved.world)?saved.world:'beach';
const SFX=window.KittySFX,KC=window.KittyCelebrate;
let sound=SFX?!SFX.isMuted():saved.sound===true,skill=Number.isFinite(saved.skill)?saved.skill:.45,races=Number(saved.races)||0;
const garage=loadGarage(saved);races=garage.completed;
const race=new Race({skill}),renderer=new Renderer($('scene'));
let previousState='',lastCountdown='',announcedMagic=false,audio=null,installPrompt=null,loadingTimer=null,toastTimer=null,lastFact=-1,offerFocus=false,hasStarted=false;

let outfit=garage.outfit,emote='dance',lastReaction=0,celebrationTime=0,lastPickup=0,rewardStage='idle',rewardTime=0;race.outfit=outfit;
const keys=new Set(),pressed=new Set(),pointers=new Map();
function save(){const ok=saveProgress(storage,progress,{cat:selectedCat,world:selectedWorld,sound,skill:race.skill,races,outfit,garage});if(!ok){$('save-notice').dataset.failed='true';$('save-notice').hidden=false;}return ok;}
function canvasContext(canvas,w,h){const d=Math.min(devicePixelRatio||1,2);if(canvas.width!==w*d)canvas.width=w*d;if(canvas.height!==h*d)canvas.height=h*d;const c=canvas.getContext('2d');c.setTransform(d,0,0,d,0,0);return c;}
function initPickers(){
 renderer.previewWorld=selectedWorld;renderer.dirty=true;
 $('save-notice').hidden=progress.writable&&$('save-notice').dataset.failed!=='true';
 coursePickers();
 $('selected-car-name').textContent=garageCar(garage).name;$('closet-count').textContent=`${garage.owned.length} car${garage.owned.length===1?'':'s'} · ${garage.cycle}/3 races to a reward`;$('menu-reward').hidden=!garage.pending.length;
 $('cats').innerHTML=CATS.map(cat=>`<button class="cat-card ${cat.id===selectedCat?'selected':''}" data-cat="${cat.id}" aria-pressed="${cat.id===selectedCat}"><canvas width="80" height="76" aria-hidden="true"></canvas><strong>${cat.name}</strong><small>${cat.tag}</small></button>`).join('');
 document.querySelectorAll('[data-cat]').forEach(button=>{const cat=CATS.find(c=>c.id===button.dataset.cat),c=canvasContext(button.querySelector('canvas'),80,76);drawCat(c,40,45,68,cat);button.addEventListener('click',()=>{selectedCat=cat.id;save();initPickers();beep('select');speak(cat.name);});});
 $('worlds').innerHTML=WORLDS.map(world=>`<button class="world-card ${world.id===selectedWorld?'selected':''}" data-world="${world.id}" aria-pressed="${world.id===selectedWorld}"><span class="world-icon" aria-hidden="true">${icon(world.id)}</span><span><strong>${world.name}</strong><small>${world.label}</small></span></button>`).join('');
 document.querySelectorAll('[data-world]').forEach(button=>button.addEventListener('click',()=>{selectedWorld=button.dataset.world;save();initPickers();$('track-name').textContent=WORLDS.find(w=>w.id===selectedWorld).name;document.querySelector('.track-dot').style.background=WORLDS.find(w=>w.id===selectedWorld).accent;beep('select');}));
}
function coursePickers(){
 const draw=(items,key,target)=>{$(target).innerHTML=items.map(item=>`<button data-${key}="${item.id}" aria-pressed="${choices[key]===item.id}">${icon(key==='ride'?(item.id==='little'?'paw':'flag'):(item.id==='scenic'?'star':'route'))}<span><strong>${item.name}</strong><small>${item.description}</small></span></button>`).join('');};
 draw(RIDES,'ride','rides');draw(ROUTES,'route','routes');$('route-choice').hidden=choices.ride==='little';
 $('course-description').textContent=choices.ride==='little'?'Short race · gentle bends · friendly magic':choices.route==='scenic'?'Full race · new corners · an optional star trail':'Full race · original course · all the surprises';
 document.querySelectorAll('[data-ride],[data-route]').forEach(button=>button.addEventListener('click',()=>{const key=button.dataset.ride?'ride':'route';choices[key]=button.dataset[key];saveRoutes(storage,choices);coursePickers();beep('select');}));
}
function audioReady(){if(!sound)return;try{audio??=new(window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume().catch(()=>{});}catch{}}
function beep(kind){audioReady();if(!sound||!audio||audio.state!=='running')return;const tones=kind==='magic'?[392,523,659,784]:kind==='finish'?[523,659,784,1047]:kind==='star'?[880,1175]:kind==='go'?[784]:[440];tones.forEach((f,i)=>{const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+i*.085;o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(.045,t);g.gain.exponentialRampToValueAtTime(.001,t+.17);o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+.18);});}
function speak(text){if(!sound||!('speechSynthesis' in window))return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.rate=.9;u.pitch=1.15;u.volume=.85;speechSynthesis.speak(u);}catch{}}
function soundUI(){$('sound').setAttribute('aria-pressed',String(sound));$('sound').setAttribute('aria-label',sound?'Turn sound off':'Turn sound on');$('sound-wave').setAttribute('d',sound?'M16 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14':'m16 9 6 6m0-6-6 6');}
if(SFX)SFX.onChange(m=>{sound=!m;soundUI();if(m&&'speechSynthesis' in window)speechSynthesis.cancel();});
$('sound').addEventListener('click',()=>{sound=!sound;if(SFX)SFX.setMuted(!sound);save();soundUI();if(sound){audioReady();speak('Hello, little racer!');}else if('speechSynthesis' in window)speechSynthesis.cancel();});soundUI();
function stopInputs(){pressed.clear();keys.clear();pointers.clear();document.querySelectorAll('.pressed').forEach(b=>b.classList.remove('pressed'));}
function toast(text){$('toast').textContent=text;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),1600);}
function startRace(){
 clearTimeout(loadingTimer);stopInputs();race.start(selectedCat,selectedWorld,garageCar(garage),choices);race.outfit=outfit;lastReaction=0;lastPickup=0;race.state='loading';announcedMagic=false;lastCountdown='';offerFocus=false;renderer.cameraX=0;renderer.needsResize=true;
 $('track-name').textContent=race.world.name;document.querySelector('.track-dot').style.background=race.world.accent;
 document.body.classList.add('racing');
 const quickStart=hasStarted||garage.completed>0;hasStarted=true;
 if(quickStart){race.countdown=1;race.state='countdown';audioReady();sync();return;}
 let factIndex;do{factIndex=Math.floor(Math.random()*FACTS.length);}while(factIndex===lastFact);lastFact=factIndex;
 $('cat-fact').textContent=FACTS[factIndex];$('loading').querySelector('.loading-bar i').style.animation='none';requestAnimationFrame(()=>{$('loading').querySelector('.loading-bar i').style.animation='';});
 audioReady();speak(FACTS[factIndex]);sync();
 loadingTimer=setTimeout(()=>{race.state='countdown';if(document.hidden){race.resumeState='countdown';race.state='paused';}sync();},3000);
}
function backMenu(){clearTimeout(loadingTimer);race.state='menu';stopInputs();document.body.classList.remove('racing');renderer.needsResize=true;initPickers();sync();$('start').focus({preventScroll:true});}
$('start').addEventListener('click',startRace);$('again').addEventListener('click',startRace);$('new-adventure').addEventListener('click',backMenu);$('back-menu').addEventListener('click',backMenu);
function togglePause(){if(race.state==='paused')race.resume();else race.pause();stopInputs();sync();}
$('pause').addEventListener('click',togglePause);$('resume').addEventListener('click',togglePause);
function magic(){if(race.throwBall()){stopInputs();beep('magic');speak('Here comes the magic eight ball!');sync();}}
$('magic').addEventListener('click',magic);
$('magic').addEventListener('pointerdown',e=>{if(e.button!==0)return;e.preventDefault();magic();});
function showOffer(){
 const outcome=race.outcome;$('take').innerHTML=icon('play')+' Let’s race!';document.querySelector('.offer-card').classList.add('surprise');
 $('offer-name').textContent=outcome.name;$('offer-perk').textContent=outcome.description;$('outcome-icon').hidden=false;setIcon($('outcome-icon'),outcome.id);$('outcome-icon').classList.toggle('unlucky',!outcome.positive);$('ball-answer').innerHTML=outcome.answer.split(' ').join('<br>');speak(`${outcome.name} ${outcome.description} Tap let's race to continue.`);if(offerFocus)$('take').focus({preventScroll:true});
}
function choose(){const name=race.outcome?.name;if(!race.resolveMagic())return;announcedMagic=false;beep('select');toast(name);sync();}
$('take').addEventListener('click',choose);
function rewardStatus(){$('reward-announcement').textContent=garage.pending.length?'Your reward ball is ready to shake!':`${garage.cycle}/3 races to your next magic reward!`;$('finish-reward').hidden=!garage.pending.length;}
function finish(){
 const ticket=finishRace(garage,race.car.id);races=garage.completed;celebrationTime=0;save();if(window.KittyStickers){KittyStickers.award('racing-first-finish');if(race.place===1)KittyStickers.award('racing-new-best');}
 $('finish-title').textContent=race.place===1?'First place!':'Pawsome finish!';
 if(KC){const r=KC.celebrate({around:$('celebration'),meowDelay:900});emote=KC.randomDance();for(const n of ['dance','wave','jump'])$('emote-'+n).setAttribute('aria-pressed',String(n==='dance'));}
 $('finish-copy').textContent=`Great driving, ${race.cat.name}! ${race.place===1?'You won!':`You finished in ${['','','second','third','fourth'][race.place]} place!`}`;
 rewardStatus();
 $('finish-course').textContent=race.ride==='little'?'Little lap complete!':race.route==='scenic'?(race.totalStars>=3?'Star trail found! Three cheers!':`Scenic trail complete! ${race.totalStars} star${race.totalStars===1?'':'s'} found.`):'Classic loop complete!';
 const seconds=Math.ceil(race.time);$('finish-time').textContent=`${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')}`;
 if(!KC)beep('finish');speak(`Great driving, ${race.cat.name}! ${race.place===1?'First place! You won!':'Paws up! You finished!'} ${ticket?'Your magic reward ball is ready!':''}`);stopInputs();
}
for(const name of ['dance','wave','jump'])$('emote-'+name).addEventListener('click',()=>{emote=name==='dance'&&KC?KC.randomDance():name;celebrationTime=0;renderer.dirty=true;for(const n of ['dance','wave','jump'])$('emote-'+n).setAttribute('aria-pressed',String(n===name));beep('select');});
function closetUI(){
 const car=garageCar(garage);$('garage-car-name').textContent=car.name;
 $('garage-stats').innerHTML=[['boost',Math.round(car.top),'Speed'],['weight',Math.round(car.accel),'Quick start'],['wheels',Math.round(car.grip*100)+'%','Grip']].map(([name,value,label])=>`<span>${icon(name)}<strong>${value}</strong><small>${label}</small></span>`).join('');
 $('garage-cars').innerHTML=CARS.map(car=>`<button data-car="${car.id}" ${garage.owned.includes(car.id)?'':'disabled'} aria-pressed="${garage.selected===car.id}" aria-label="${car.name}${garage.owned.includes(car.id)?'':', earn with a reward shake'}">${garage.owned.includes(car.id)?'<canvas width="110" height="85" aria-hidden="true"></canvas>':'<span class="locked-car">'+icon('lock')+'</span>'}<strong>${car.name}</strong></button>`).join('');
 document.querySelectorAll('[data-car]').forEach(button=>{if(!garage.owned.includes(button.dataset.car))return;const car=garageCar(garage,button.dataset.car),c=canvasContext(button.querySelector('canvas'),110,85);c.clearRect(0,0,110,85);drawCar(c,55,83,90,car,CATS.find(cat=>cat.id===selectedCat),0,true,outfit);button.addEventListener('click',()=>{garage.selected=car.id;save();closetUI();initPickers();beep('select');speak(car.name);});});
 $('closet-progress').textContent=garage.pending.length?'Your reward ball is ready!':`${garage.cycle}/3 finished races to your next reward. Any finishing place counts!`;$('garage-reward').hidden=!garage.pending.length;
 $('garage-upgrades').innerHTML=PARTS.map(part=>`<div><span>${icon(part.id)} ${part.name}</span><span aria-label="${car.upgrades[part.id]} of 3">${[1,2,3].map(n=>`<i class="${n<=car.upgrades[part.id]?'full':''}"></i>`).join('')}</span></div>`).join('');
 $('closet-options').innerHTML=['hat','paint','wheels'].map(type=>`<div class="closet-row"><strong>${icon(type)} ${{hat:'Hats',paint:'Car colors',wheels:'Wheels'}[type]}</strong><div><button data-outfit="${type}:none" aria-label="Original ${type}" aria-pressed="${outfit[type]==='none'}"><span>${icon('paw')}</span><small>Original</small></button>${REWARDS.filter(r=>r.type===type).map(r=>`<button data-outfit="${type}:${r.id}" ${garage.cosmetics.includes(r.id)?'':'disabled'} aria-pressed="${outfit[type]===r.id}" aria-label="${r.name}${garage.cosmetics.includes(r.id)?'':', earn with a reward shake'}"><span>${icon(garage.cosmetics.includes(r.id)?r.id:'lock')}</span><small>${r.name}</small></button>`).join('')}</div></div>`).join('');
 document.querySelectorAll('[data-outfit]').forEach(button=>button.addEventListener('click',()=>{if(button.disabled)return;const [type,id]=button.dataset.outfit.split(':');if(id!=='none'&&!garage.cosmetics.includes(id))return;outfit[type]=id;race.outfit=outfit;save();closetUI();beep('select');speak(id==='none'?'Original style':REWARDS.find(r=>r.id===id).name);}));
 const c=canvasContext($('closet-preview'),300,175);c.clearRect(0,0,300,175);drawCar(c,150,170,190,car,CATS.find(cat=>cat.id===selectedCat),0,true,outfit);
}
function openCloset(){race.pause();stopInputs();closetUI();$('closet').showModal();sync();}
$('dress-up').addEventListener('click',openCloset);$('finish-dress').addEventListener('click',openCloset);$('close-closet').addEventListener('click',()=>{$('closet').close();stopInputs();initPickers();});
function openReward(){
 if(!garage.pending.length)return;race.pause();stopInputs();if($('closet').open)$('closet').close();rewardStage='idle';rewardTime=0;$('reward-ball').classList.remove('shaking');$('reward-answer').innerHTML='SHAKE<br>ME!';$('reward-title').textContent='What will you earn?';$('reward-description').textContent='A new car, a permanent upgrade, or a kitty style!';setIcon($('reward-icon'),'gift');$('reward-icon').hidden=false;$('reward-car').hidden=true;$('shake-ball').hidden=false;$('shake-ball').disabled=false;$('reward-done').hidden=true;$('reward-dialog').showModal();sync();speak('Your reward ball is ready! Tap shake!');
}
for(const id of ['menu-reward','finish-reward','garage-reward'])$(id).addEventListener('click',openReward);
function shakeReward(){if(rewardStage!=='idle'||!garage.pending.length)return;rewardStage='shaking';rewardTime=0;$('shake-ball').disabled=true;$('reward-ball').classList.add('shaking');beep('magic');}
$('shake-ball').addEventListener('click',shakeReward);$('reward-ball').addEventListener('click',shakeReward);$('reward-ball').addEventListener('keydown',e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();shakeReward();}});let shakeStart=null;$('reward-ball').addEventListener('pointerdown',e=>{shakeStart={x:e.clientX,y:e.clientY};$('reward-ball').setPointerCapture(e.pointerId);});$('reward-ball').addEventListener('pointerup',e=>{if(shakeStart&&Math.hypot(e.clientX-shakeStart.x,e.clientY-shakeStart.y)>20)shakeReward();shakeStart=null;});$('reward-ball').addEventListener('pointercancel',()=>{shakeStart=null;});
function revealReward(){
 const reward=claimReward(garage);if(!reward)return;save();rewardStage='revealed';$('reward-ball').classList.remove('shaking');$('reward-answer').innerHTML=reward.type==='upgrade'?'UPGRADE!':reward.type==='car'?'NEW<br>CAR!':reward.type==='complete'?'PAWSOME!':'NEW<br>LOOK!';$('reward-title').textContent=reward.name;$('reward-description').textContent=reward.description;setIcon($('reward-icon'),reward.type==='complete'?'trophy':reward.type==='car'?'car':reward.id);$('reward-car').hidden=reward.type!=='car';$('reward-icon').hidden=reward.type==='car';
 if(reward.type==='car'){const c=canvasContext($('reward-car'),240,120);c.clearRect(0,0,240,120);drawCar(c,120,116,145,garageCar(garage,reward.carId),CATS.find(cat=>cat.id===selectedCat),0,true,outfit);}
 $('shake-ball').hidden=true;$('reward-done').hidden=false;beep('finish');speak(`${reward.name}! ${reward.description}`);initPickers();rewardStatus();
}
function closeReward(){$('reward-dialog').close();rewardStage='idle';$('reward-ball').classList.remove('shaking');stopInputs();initPickers();rewardStatus();}
$('close-reward').addEventListener('click',closeReward);$('reward-done').addEventListener('click',closeReward);$('reward-dialog').addEventListener('close',()=>{rewardStage='idle';$('reward-ball').classList.remove('shaking');});

function sync(){
 const state=race.state,active=['running','countdown','paused','magic','offer','finished'].includes(state);
 $('menu').hidden=state!=='menu';$('loading').hidden=state!=='loading';$('race-hud').hidden=!active;$('speed-readout').hidden=!active;
 $('pickup-tracker').hidden=!active;$('poop-tracker').hidden=race.ride==='little';
 $('course-goal').hidden=!active||race.route!=='scenic';if(race.route==='scenic'){const goal=race.totalStars>=3?'Star trail found!':`Star trail: ${Math.min(3,race.totalStars)}/3`;if($('course-goal').textContent!==goal)$('course-goal').textContent=goal;}
 if(race.world){$('star-count').textContent=`${race.stars}/3`;$('poop-count').textContent=`${race.poops}/3`;$('star-pips').innerHTML=[1,2,3].map(n=>`<i class="${n<=race.stars?'full':''}"></i>`).join('');$('poop-pips').innerHTML=[1,2,3].map(n=>`<i class="${n<=race.poops?'full':''}"></i>`).join('');if(race.pickupSerial!==lastPickup){lastPickup=race.pickupSerial;beep(race.pickupEvent==='star'?'star':'select');}}
 $('kitty-reaction').hidden=state!=='running'||race.reactionTime<=0;
 if(state==='running'&&race.reactionTime>0&&race.reactionSerial!==lastReaction){lastReaction=race.reactionSerial;$('reaction-copy').textContent=race.reaction.text;const c=canvasContext($('reaction-face'),66,66);drawReaction(c,race.reaction.cat);beep('go');speak(race.reaction.text);}
 $('countdown').hidden=state!=='countdown';$('magic-cue').hidden=state!=='magic';$('offer-layer').hidden=state!=='offer';$('pause-layer').hidden=state!=='paused';$('finish-layer').hidden=state!=='finished';
 const overlay=['offer','paused','finished'].includes(state);for(const node of document.querySelectorAll('.app>nav,header,.game-top,.controls,.below-game'))node.inert=overlay;
 const drivable=state==='running';for(const id of ['left','right'])$(id).disabled=!drivable;
 $('pause').disabled=!['running','countdown','paused'].includes(state);setIcon($('pause'),state==='paused'?'play':'pause');$('pause').setAttribute('aria-label',state==='paused'?'Resume race':'Pause race');
 $('magic').disabled=!race.ready;$('magic').classList.toggle('ready',race.ready);
 if(race.world){const place=state==='finished'?race.place:race.position;if($('place').dataset.place!==String(place)){$('place').innerHTML=`${place}<span>/4</span>`;$('place').dataset.place=String(place);}if(race.effect)setIcon($('power-icon'),race.effect);else if($('power-icon').textContent!=='8'){$('power-icon').textContent='8';delete $('power-icon').dataset.icon;}$('power-time').textContent=race.effect?`${race.effectTime.toFixed(1)}s`:race.ready?'READY!':`${Math.ceil(race.cooldown)}s`;$('speed').textContent=Math.round(race.speed*.5);$('race-progress').style.width=`${race.progress*100}%`;$('progress-kitty').style.left=`${race.progress*100}%`;
  $('progress-label').textContent=race.progress>.88?'THE FINISH IS NEAR!':race.progress>.5?'KEEP ZOOMING!':race.progress>.1?'CHASE YOUR KITTY FRIENDS!':"LET'S GO!";
  $('magic-label').textContent=race.ready?'THROW IT!':'MAGIC 8 BALL';$('magic-timer').textContent=race.ready?'What will you get?':`${Math.ceil(race.cooldown)}s to more magic`;
 }
 $('top-status').textContent=state==='menu'?'Pick your adventure':state==='running'?'You steer. We zoom.':state==='paused'?'Taking a little break':state==='magic'||state==='offer'?'A little bit of magic':state==='finished'?'Pawsome racing!':'Getting ready…';
 if(state==='countdown'){const n=String(Math.ceil(race.countdown));if($('countdown').textContent!==n)$('countdown').textContent=n;if(lastCountdown!==n){lastCountdown=n;beep('select');}}
 if(state!==previousState){renderer.dirty=true;if(state==='running'&&previousState==='countdown'){toast('GO, KITTY, GO!');beep('go');speak('Go, kitty, go!');}if(state==='offer'){showOffer();$('take').focus({preventScroll:true});}if(state==='finished'){finish();$('again').focus({preventScroll:true});}if(state==='paused')$('resume').focus({preventScroll:true});previousState=state;}
 if(race.ready&&!announcedMagic){announcedMagic=true;toast('Your magic 8 ball is ready!');beep('magic');speak('Your magic eight ball is ready!');}
}
function holdButton(id,kind){const button=$(id);button.addEventListener('pointerdown',e=>{if(button.disabled||e.button!==0)return;e.preventDefault();button.setPointerCapture(e.pointerId);pointers.set(e.pointerId,kind);pressed.add(kind);button.classList.add('pressed');audioReady();});const release=e=>{pointers.delete(e.pointerId);if(![...pointers.values()].includes(kind)){pressed.delete(kind);button.classList.remove('pressed');}};button.addEventListener('pointerup',release);button.addEventListener('pointercancel',release);button.addEventListener('lostpointercapture',release);}
holdButton('left','left');holdButton('right','right');
document.addEventListener('keydown',e=>{
 if(e.key!=='Tab'||$('guide').open||$('closet').open||$('reward-dialog').open)return;
 const layer=['pause-layer','offer-layer','finish-layer'].map($).find(n=>!n.hidden);if(!layer)return;
 const buttons=[...layer.querySelectorAll('button:not(:disabled)')].filter(n=>!n.hidden&&n.getClientRects().length),first=buttons[0],last=buttons.at(-1);if(!first)return;
 if(!layer.contains(document.activeElement)){e.preventDefault();(e.shiftKey?last:first).focus();}
 else if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
 else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
});
for(const type of ['contextmenu','selectstart','dragstart'])document.querySelector('.game-shell').addEventListener(type,e=>e.preventDefault());
document.addEventListener('keydown',e=>{if($('guide').open||$('closet').open||$('reward-dialog').open)return;const map={ArrowLeft:'left',a:'left',A:'left',ArrowRight:'right',d:'right',D:'right'};if(map[e.key]){e.preventDefault();keys.add(map[e.key]);audioReady();}if(e.key===' '){if(e.target?.tagName==='BUTTON'&&e.target.id!=='magic')return;e.preventDefault();if(!e.repeat){offerFocus=true;magic();}}if(['p','P','Escape'].includes(e.key)&&!e.repeat){e.preventDefault();togglePause();}});
document.addEventListener('keyup',e=>{const map={ArrowLeft:'left',a:'left',A:'left',ArrowRight:'right',d:'right',D:'right'};if(map[e.key])keys.delete(map[e.key]);});
function autoPause(){race.pause();stopInputs();sync();}
document.addEventListener('visibilitychange',()=>{if(document.hidden)autoPause();});window.addEventListener('blur',autoPause);window.addEventListener('pagehide',autoPause);window.addEventListener('pageshow',e=>{if(e.persisted)autoPause();});
function guide(){race.pause();stopInputs();sync();$('guide').showModal();}
$('help').addEventListener('click',guide);$('install').addEventListener('click',guide);$('close-guide').addEventListener('click',()=>$('guide').close());
$('guide').addEventListener('click',e=>{if(e.target===$('guide')){const r=$('guide').getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)$('guide').close();}});
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;$('native-install').hidden=false;});
$('native-install').addEventListener('click',async()=>{if(!installPrompt)return;await installPrompt.prompt();await installPrompt.userChoice;installPrompt=null;$('native-install').hidden=true;});
if(matchMedia('(display-mode: standalone)').matches||navigator.standalone)$('install').hidden=true;
async function checkCache(){try{for(const key of(await caches.keys()).filter(k=>k.startsWith('kitty-racing-'))){if(await caches.match(new URL('./index.html',location.href).href,{cacheName:key})){$('offline-status').textContent='Game files are cached for offline play on this device. Home Screen installation is ready!';return;}}}catch{}}
if('serviceWorker' in navigator){window.addEventListener('load',()=>{navigator.serviceWorker.register('./sw.js').then(reg=>{reg.update().catch(()=>{});return navigator.serviceWorker.ready;}).then(checkCache).catch(()=>{$('offline-status').textContent='Offline setup was unavailable. Keep an internet connection to reopen the game.';});});navigator.serviceWorker.addEventListener('message',e=>{if(e.data==='offline-ready')checkCache();if(e.data==='check-client-version')e.source?.postMessage({type:'client-version',version:12});});}
if(typeof Image!=='undefined'){const atlas=new Image();atlas.onload=()=>{setCatAtlas(atlas);initPickers();};atlas.src='./assets/kitty-atlas-v2.png';const bodies=new Image();bodies.onload=()=>setBodyAtlas(bodies);bodies.src='./assets/kitty-celebrations-v4.png';}
window.addEventListener('resize',()=>{renderer.needsResize=true;});
initPickers();sync();let previous=performance.now();
// test hook for automated checks (harmless for players)
window.__kittyRacing={snapshot(){return JSON.parse(JSON.stringify({state:race.state,x:race.x,distance:race.distance,time:race.time,progress:race.progress,ride:race.ride,route:race.route,world:race.world,stars:race.totalStars,effect:race.effect,cooldown:race.cooldown,choices,garage,ambientTime:renderer.time,bitmap:{width:renderer.canvas.width,height:renderer.canvas.height}}));},forceFinish(place=1){race.start(selectedCat,selectedWorld,garageCar(garage),choices);race.outfit=outfit;race.place=place;race.time=75;race.state='finished';}};
let uiElapsed=0,paintElapsed=0;
function frame(now){
 const dt=clamp((now-previous)/1000,0,.25);previous=now;
 const modal=$('guide').open||$('closet').open||$('reward-dialog').open;
 const left=pressed.has('left')||keys.has('left'),right=pressed.has('right')||keys.has('right'),steer=(right?1:0)-(left?1:0);
 if(!document.hidden&&!modal){let remaining=dt;while(remaining>1e-8){const step=Math.min(.1,remaining);race.tick(step,{steer});remaining-=step;}}
 uiElapsed+=dt;if(uiElapsed>=.1||race.state!==previousState){sync();uiElapsed=0;}
 paintElapsed+=dt;
 const driving=!modal&&['running','countdown','magic'].includes(race.state),animated=driving||!modal&&race.state==='finished'&&!reducedMotion.matches;
 if(!document.hidden&&(renderer.needsResize||renderer.dirty||animated&&paintElapsed>=1/30)){
  const elapsed=animated?Math.min(paintElapsed,.25):0;
  renderer.render(race,elapsed,steer);paintElapsed=0;
  if(race.state==='finished'){celebrationTime+=elapsed;const c=canvasContext($('celebration'),300,220);drawCelebration(c,300,220,race.cat,reducedMotion.matches?0:celebrationTime,emote,outfit,race.place);}
 }
 if($('reward-dialog').open&&rewardStage==='shaking'&&!document.hidden){rewardTime+=dt;if(rewardTime>=1.4)revealReward();}
 requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
