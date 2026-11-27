/* Page flow, input, persistence, and presentation. No shared saves are rewritten. */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const {Game,MODES,environment}=TowerModel;
const game=new Game(),renderer=new TowerArt.Renderer($('game'));
const keys={little:'kittyarcade-kitty-tower-best-little',challenge:'kittyarcade-kitty-tower-best-challenge',practice:'kittyarcade-kitty-tower-best-practice'};
const readBest=mode=>{try{const n=Number(localStorage.getItem(keys[mode]));return Number.isSafeInteger(n)&&n>=0&&n<=1000000?n:0;}catch(e){return 0;}};
const bests={little:readBest('little'),challenge:readBest('challenge'),practice:readBest('practice')};
let hudStamp='';
let selected='little',selectedGoal=5,goalComplete=false,overlayType='start',runBest=0,feedbackUntil=0,visualTime=0,last=0,raf=0;
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const view={camera:0,scene:0,from:0,mix:1,zoom:1,spark:0,time:0,landedAt:-10,landFloor:0,reduced:motion.matches};
const manual=new URLSearchParams(location.search).get('clock')==='manual'&&new URLSearchParams(location.search).has('test');
function sound(name){if(window.KittySFX)KittySFX.play(name);}
function award(id){if(window.KittyStickers)KittyStickers.award(id);}
function isLive(){return !['ready','over'].includes(game.phase);}
function saveBest(){
  // Another open tab may have saved a higher tower since this run began.
  bests[selected]=Math.max(bests[selected],readBest(selected));
  if(game.floor<=bests[selected])return;
  bests[selected]=game.floor;try{localStorage.setItem(keys[selected],String(game.floor));}catch(e){}
}
function updateHud(){
  const stamp=[game.floor,bests[selected],selected,selectedGoal,goalComplete,game.phase,game.paused].join(':');
  if(stamp===hudStamp)return;hudStamp=stamp;
  $('floor').textContent=game.floor;$('best').textContent=bests[selected];$('bestMode').textContent='/ '+MODES[selected].name.toUpperCase();
  $('modeLabel').textContent=MODES[selected].name;$('world').textContent=TowerArt.NAMES[environment(game.floor)];
  const next=game.floor<10?10:game.floor<25?25:game.floor<50?50:100;
  const start=next===10?0:next===25?10:next===50?25:50;
  $('progressLabel').textContent=next===10?'Next: treetops':next===25?'Next: clouds':next===50?'Next: space':'Among the stars';
  $('progressFill').style.width=Math.min(100,(game.floor-start)/(next-start)*100)+'%';
  if(selected==='practice'&&!goalComplete){$('progressLabel').textContent=TowerLandmarks.goal(selectedGoal).name+': '+game.floor+' / '+selectedGoal;$('progressFill').style.width=Math.min(100,game.floor/selectedGoal*100)+'%';}
  $('hint').textContent=selected==='practice'?'Tap to stack. Your blocks stay wide.':'Line up the edges, then tap to drop.';
  $('drop').disabled=game.paused||game.phase!=='moving';
  $('pause').disabled=!isLive();$('restart').disabled=game.phase==='ready';
}
function announce(text,duration=1.05){$('feedback').textContent=text;$('feedback').classList.add('show');feedbackUntil=visualTime+duration;}
function panel(kind,title,text,primary,secondary){
  overlayType=kind;$('overlayTitle').textContent=title;$('overlayText').innerText=text;
  $('overlayKicker').textContent=kind==='result'?'A LITTLE HIGHER EVERY TIME':kind==='start'?"LET'S BUILD SOMETHING BIG":'KITTY TOWER';
  $('modePicker').hidden=kind!=='start';$('resultStats').hidden=kind!=='result';
  $('goalPicker').hidden=kind!=='start'||selected!=='practice';$('goalPicture').hidden=kind!=='goal';
  if(kind==='goal')$('goalPicture').innerHTML=TowerLandmarks.icon(selectedGoal);
  $('primary').textContent=primary;$('secondary').textContent=secondary||'';$('secondary').hidden=!secondary;
  $('panelNote').textContent=kind==='start'?'Tap the play area or use Space / Enter.':kind==='result'?MODES[selected].name+' · Best saved on this device.':'Your tower is safe right here.';
  $('overlay').classList.remove('hidden');
}
function hidePanel(){$('overlay').classList.add('hidden');overlayType='';}
function focusPrimary(){$('primary').focus({preventScroll:true});}
function choose(mode){
  selected=mode;game.reset(mode);game.phase='ready';view.camera=0;view.scene=0;view.from=0;view.mix=1;view.zoom=1;
  goalComplete=false;view.landFloor=0;$('goalPicker').hidden=mode!=='practice';
  document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));updateHud();schedule();
}
function showStart(){
  KittyCelebrate.stop();game.paused=false;choose(selected);
  panel('start','How high can you go?','Line up the block. Tap to stack.\nTake your kitty all the way to space!',"Let's build!");
  pauseControl.refresh();
}
function start(){
  KittyCelebrate.stop();game.reset(selected);runBest=bests[selected];view.camera=0;view.zoom=1;view.scene=0;view.from=0;view.mix=1;view.spark=0;
  goalComplete=false;view.landFloor=0;view.landedAt=-10;
  hidePanel();$('feedback').classList.remove('show');feedbackUntil=0;updateHud();pauseControl.refresh();
  $('game').focus({preventScroll:true});sound('click');last=0;schedule();
}
function drop(){if(game.drop()){sound('tap');updateHud();schedule();}}
function pause(){
  $('feedback').classList.remove('show');feedbackUntil=0;
  game.paused=true;KittyCelebrate.stop();panel('pause','A little catnap','Your tower will wait for you.','Resume','Choose mode');
  updateHud();renderer.draw(game,view);focusPrimary();
}
function resume(){game.paused=false;hidePanel();updateHud();last=0;pauseControl.refresh();$('game').focus({preventScroll:true});schedule();}
const pauseControl=KittyUI.bindPause({button:$('pause'),isPlaying:isLive,isPaused:()=>game.paused,pause,resume});
function askRestart(){
  $('feedback').classList.remove('show');feedbackUntil=0;
  if(!isLive()&&game.phase!=='over')return;
  game.paused=true;KittyCelebrate.stop();panel('restart','A fresh start?','Your best height and stickers will stay.','Start again','Keep building');
  updateHud();pauseControl.refresh();focusPrimary();
}
function finish(){
  saveBest();const fresh=game.floor>runBest&&game.floor>=bests[selected];
  let title=game.floor===0?'One more try?':fresh?'Your new best!':'Look what you built!';
  const milestone=game.floor>=51?'You reached outer space!':game.floor>=26?'You reached the clouds!':game.floor>=11?'You reached the treetops!':'Every great tower starts small.';
  panel('result',title,milestone,'Play again','Choose mode');
  $('resultStats').innerHTML='<div><strong>'+game.floor+'</strong><span>FLOORS</span></div><div><strong>'+bests[selected]+'</strong><span>MODE BEST</span></div>';
  $('feedback').classList.remove('show');updateHud();pauseControl.refresh();focusPrimary();
  if(game.floor>0){if(view.reduced)sound('fanfare');else KittyCelebrate.celebrate({duration:1200,effects:['confetti','stars'],sound:true});}else sound('meow');
}
function handleEvents(){
  for(const event of game.drain()){
    if(event.type==='perfect'||event.type==='land'){
      view.landedAt=visualTime;view.landFloor=event.floor;
      saveBest();if(event.floor===1)award('tower-first');if(event.floor===10)award('tower-ten');if(event.floor===25)award('tower-twenty-five');
      view.spark=event.type==='perfect'?1:0;
      if(event.type==='perfect'){announce(event.streak>=3?'Perfect! ×'+event.streak:'Perfect!');sound(event.streak>=3?'sparkle':'good');}
      else {announce(event.width<50?'A tiny tower!':'Nice stack!',.7);sound('click');}
      if([10,25,50].includes(event.floor)){
        announce(event.floor+' floors! '+({10:'Treetops ahead!',25:'Clouds ahead!',50:'Next stop: space!'})[event.floor],1.6);
        if(!view.reduced)KittyCelebrate.effects({effects:['sparkles'],duration:900,around:$('stage')});sound('fanfare');
      }
      if(selected==='practice'&&!goalComplete&&event.floor===selectedGoal){
        goalComplete=true;game.paused=true;KittyCelebrate.stop();panel('goal','You built a '+TowerLandmarks.goal(selectedGoal).name.toLowerCase()+'!','A lovely place for little paws. Keep building, or make another tower.','Keep building','Choose mode');pauseControl.refresh();focusPrimary();sound('fanfare');
      }
    }else if(event.type==='retry'){announce('Your tower is safe. Try again!',1);sound('meow');
    }else if(event.type==='miss'){announce(event.small?'So close!':'Whoops-a-daisy!',.6);sound('oops');}
    else if(event.type==='over')finish();
  }
  updateHud();
}
function cameraTarget(){
  // Keep the complete moving block below the progress badge, even on short landscape boards.
  const ground=renderer.height-58;
  const room=Math.max(0,Math.min(ground*.48,ground-150));
  return Math.max(0,game.floor*24-room);
}
function updateView(dt){
  visualTime+=dt;view.time=visualTime;
  const target=cameraTarget();
  view.camera+=(target-view.camera)*(view.reduced?1:1-Math.exp(-dt*6));
  const env=environment(game.floor);if(env!==view.scene){view.from=view.scene;view.scene=env;view.mix=0;}
  view.mix=Math.min(1,view.mix+dt*(view.reduced?100:1.3));
  const targetZoom=game.phase==='over'&&!view.reduced?.84:1;view.zoom+=(targetZoom-view.zoom)*(1-Math.exp(-dt*3));
  view.spark=Math.max(0,view.spark-dt*1.8);
  if(feedbackUntil&&visualTime>=feedbackUntil){$('feedback').classList.remove('show');feedbackUntil=0;}
}
function frame(now){
  raf=0;const dt=last?Math.min(.1,(now-last)/1000):0;last=now;
  if(!game.paused){if(!manual){game.advance(dt);handleEvents();}updateView(dt);}
  renderer.draw(game,view);
  if(!document.hidden&&!game.paused&&game.phase!=='ready'&&(game.phase!=='over'||Math.abs(view.zoom-(view.reduced?1:.84))>.002))schedule();
}
function schedule(){if(!raf&&!document.hidden)raf=requestAnimationFrame(frame);}
function resize(){renderer.resize();view.camera=cameraTarget();renderer.draw(game,view);schedule();}
new ResizeObserver(resize).observe($('stage'));
motion.addEventListener('change',()=>{view.reduced=motion.matches;KittyCelebrate.stop();renderer.draw(game,view);});
renderer.atlas.addEventListener('load',()=>renderer.draw(game,view));
$('primary').addEventListener('click',()=>{if(overlayType==='pause'||overlayType==='goal')resume();else start();});
$('secondary').addEventListener('click',()=>{if(overlayType==='pause'||overlayType==='goal'){showStart();focusPrimary();}else if(overlayType==='restart'){if(game.phase==='over'){game.paused=false;finish();}else resume();}else {showStart();focusPrimary();}});
$('restart').addEventListener('click',askRestart);
$('drop').addEventListener('click',drop);
document.querySelectorAll('[data-mode]').forEach(b=>b.addEventListener('click',()=>{choose(b.dataset.mode);sound('click');}));
TowerLandmarks.GOALS.forEach(g=>{const b=document.createElement('button');b.type='button';b.dataset.goal=g.floor;b.setAttribute('aria-pressed',String(g.floor===selectedGoal));b.innerHTML=TowerLandmarks.icon(g.floor)+'<span>'+g.name+'</span>';b.onclick=()=>{selectedGoal=g.floor;document.querySelectorAll('[data-goal]').forEach(n=>n.setAttribute('aria-pressed',String(+n.dataset.goal===selectedGoal)));updateHud();sound('click');};$('goalPicker').append(b);});
$('game').addEventListener('pointerdown',event=>{
  if(!event.isPrimary||event.button!==0||overlayType)return;
  event.preventDefault();$('game').focus({preventScroll:true});try{$('game').setPointerCapture(event.pointerId);}catch(e){}drop();
});
$('game').addEventListener('pointerup',event=>{if($('game').hasPointerCapture(event.pointerId))$('game').releasePointerCapture(event.pointerId);});
window.addEventListener('keydown',event=>{
  if(event.key!==' '&&event.key!=='Enter')return;
  if(event.repeat){event.preventDefault();return;}
  if(event.target.closest('button,a,input,select'))return;
  event.preventDefault();
  if(!overlayType)drop();
  else if(overlayType==='start')start();
});
window.addEventListener('pagehide',()=>{if(isLive()&&!game.paused)pause();KittyCelebrate.stop();});
document.addEventListener('visibilitychange',()=>{if(document.hidden){KittyCelebrate.stop();if(raf)cancelAnimationFrame(raf);raf=0;last=0;}else schedule();});
// Test-only controls exercise real model transitions; production has no debug interface.
if(new URLSearchParams(location.search).has('test')){
  window.__kittyTower={snapshot:()=>game.snapshot(),view:()=>({...view,height:renderer.height}),
    align:(offset=0)=>{game.active.x=game.top.x+offset;},
    advance:seconds=>{for(let t=0;t<seconds-1e-8;t+=1/120){if(!game.paused){game.advance(Math.min(1/120,seconds-t));handleEvents();updateView(1/120);}}renderer.draw(game,view);},
    keys:{...keys},goal:()=>({floor:selectedGoal,complete:goalComplete}),art:()=>({...renderer.decor,bitmap:{width:renderer.canvas.width,height:renderer.canvas.height},cachedPixels:[...renderer.cache.values()].reduce((sum,c)=>sum+c.width*c.height,0)})};
}
choose('little');resize();
})();
