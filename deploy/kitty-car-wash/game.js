(function(){
'use strict';
const M=CarWash,A=CarWashArt,$=id=>document.getElementById(id),KEY='kittyarcade-kitty-car-wash-v1';
let raw=null,storageBlocked=false;try{raw=localStorage.getItem(KEY);}catch(e){storageBlocked=true;}
const loaded=M.read(raw),wash=new M.Wash(loaded.value),art=new A.Art($('wash')),reduced=matchMedia('(prefers-reduced-motion: reduce)');
let gesture=null,prior=0,saveTimer=0,readySound=false,dirty=false,lastSound=0,lastPercent=-1,lastPhase='',lastStage=-1,lastTool='',lastDraw=0;
let keyboard={x:400,y:330};
const sessionAwards=new Set(Object.keys(KittyStickers.owned()));
function award(id){if(!sessionAwards.has(id)){sessionAwards.add(id);KittyStickers.award(id);}}
window.__kaSkipPauseKey=true;
const sound=id=>KittySFX.play(id),say=text=>{$('hint').textContent=text;};
function save(){clearTimeout(saveTimer);saveTimer=0;if(!dirty||loaded.status==='future')return;try{localStorage.setItem(KEY,JSON.stringify(wash.save()));storageBlocked=false;dirty=false;$('saveNote').textContent='Your car is saved in this browser.';}catch(e){storageBlocked=true;$('saveNote').textContent='You can still wash and play. Saving is unavailable.';}}
function queueSave(){dirty=true;clearTimeout(saveTimer);saveTimer=setTimeout(save,220);}
function paint(){art.draw(wash);}
function cancel(){if(gesture){const id=gesture.id;gesture=null;try{if($('wash').hasPointerCapture(id))$('wash').releasePointerCapture(id);}catch(e){}}art.pointer=null;art.active=false;save();}
function update(){
 const phase=wash.phase,stage=wash.stage,work=phase==='wash',custom=work&&stage===4,result=phase==='result';
 document.body.classList.toggle('result',result);document.body.classList.toggle('customizing',custom);document.body.classList.toggle('soaping',work&&stage===1);
 $('pauseScreen').hidden=!wash.paused;$('driveBanner').hidden=!(phase==='exit'||result);$('driveBanner').textContent=result?'What a sparkle!':'Here comes your shiny car!';
 $('washTools').hidden=!work||custom;$('customTools').hidden=!custom;$('resultActions').hidden=!result;document.querySelector('.actions').hidden=!work;
 $('soapChoices').hidden=!work||stage!==1;$('paintPanel').hidden=wash.finishTool!=='paint';$('decalPanel').hidden=wash.finishTool!=='decal';
 $('nextLabel').textContent=custom?(wash.paintBase!==wash.paint&&wash.paintCoverage.fraction<1?'Finish & show off':'Show off'):stage===1&&wash.soapTool==='foam'?'Use the sponge':'Next';$('nextIcon').innerHTML=A.icon(custom?'decorate':stage===1&&wash.soapTool==='foam'?'scrub':M.STAGES[stage+1]?.id||'next');
 for(const b of document.querySelectorAll('[data-vehicle]')){b.setAttribute('aria-pressed',String(b.dataset.vehicle===wash.vehicle));b.disabled=wash.paused||phase==='exit';}
 for(const b of document.querySelectorAll('[data-step]')){const i=Number(b.dataset.step);b.classList.toggle('done',i<stage||result);b.setAttribute('aria-label',M.STAGES[i].name+(i<stage?' complete':i===stage?' current':' later'));if(i===stage)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');b.disabled=wash.paused||phase!=='wash';}
 $('next').disabled=wash.paused||wash.transition>0;$('restart').disabled=wash.paused;for(const b of $('customTools').querySelectorAll('button'))b.disabled=wash.paused;
 const tool=stage===1?wash.soapTool:stage===4?wash.finishTool:M.STAGES[stage].id;
 if(stage!==lastStage||phase!==lastPhase||tool!==lastTool){lastStage=stage;lastPhase=phase;lastTool=tool;if(work){say(stage===1?(tool==='foam'?'Cover the car with fluffy foam. Then choose the sponge.':'Rub the muddy patches with the sponge.'):custom?(tool==='paint'?'Pick a color. Swipe to spray it onto your car.':'Pick wheels and a decal. Tap the car’s side to place it.'):M.STAGES[stage].hint);$('toolIcon').innerHTML=A.icon(tool==='foam'?'foam':M.STAGES[stage].id);$('toolTitle').textContent=tool==='foam'?'Foam cannon':M.STAGES[stage].name;$('toolAction').setAttribute('aria-label',(tool==='foam'?'Foam':M.STAGES[stage].name)+' a wide strip');}else if(result)say('A sparkling car, made by you!');else say('Wave goodbye to the mud!');}
 const p=custom&&wash.finishTool==='decal'?100:Math.round(wash.activeCoverage.fraction*100);if(p!==lastPercent){lastPercent=p;$('meter').setAttribute('aria-valuenow',p);$('fill').style.width=p+'%';$('meter').classList.toggle('ready',p>=80);}
 for(const b of document.querySelectorAll('[data-soap-tool]')){b.setAttribute('aria-pressed',String(b.dataset.soapTool===wash.soapTool));b.disabled=wash.paused||wash.transition>0;}
 for(const b of document.querySelectorAll('[data-finish-tool]')){b.setAttribute('aria-pressed',String(b.dataset.finishTool===wash.finishTool));b.disabled=wash.paused;}
 $('finishAction').disabled=wash.paused||wash.paintBase===wash.paint||wash.paintCoverage.fraction===1;$('photo').disabled=wash.paused||!art.ready;$('beep').disabled=wash.paused||wash.waveTime>0;
 for(const b of document.querySelectorAll('[data-paint]'))b.setAttribute('aria-pressed',String(b.dataset.paint===wash.paint));
 for(const b of document.querySelectorAll('[data-decal]'))b.setAttribute('aria-pressed',String(b.dataset.decal===wash.decal));
 $('cycleWheels').innerHTML=A.choiceIcon('wheels',wash.wheels);$('cycleWheels').setAttribute('aria-label',wash.wheels+' wheels. Tap for another style');
}
function fresh(vehicle){cancel();KittyCelebrate.stop();wash.reset(vehicle);wash.paused=false;art.particles=[];art.resetLayer(wash);readySound=false;lastPercent=-1;queueSave();pause.refresh();update();paint();}
function stroke(a,b,r,render=true){if(wash.paused||wash.phase!=='wash'||wash.transition>0)return;let added;
 if(wash.stage===4){if(wash.finishTool==='decal'){if(wash.placeDecal(b)){queueSave();sound('click');}if(render){update();paint();}return;}added=wash.paintStroke(a,b,r);art.addPaint(a,b,r);}
 else{added=wash.stroke(a,b,r);if(wash.stage===1&&wash.soapTool==='foam')art.addFoam(a,b,r);else art.erase(a,b,r);}
 if(!reduced.matches)art.effects(b.x+art.offset(wash),b.y,wash.stage);art.pointer=b;art.pulse=.3;
 if(added){queueSave();const now=performance.now();if(now-lastSound>260){sound(wash.stage===1?'step':'whoosh');lastSound=now;}if(wash.activeCoverage.fraction>=.8&&!readySound){readySound=true;sound('good');say(wash.stage===4?'Lovely paint! Keep spraying, or show it off.':wash.stage===1&&wash.soapTool==='foam'?'Fluffy! Ready for the sponge.':'Lovely! Ready for '+M.STAGES[wash.stage].next.toLowerCase()+'.');}}
 if(render){update();paint();}}
function assist(){if(wash.paused||wash.phase!=='wash'||wash.stage===4&&wash.finishTool!=='paint')return;const s=wash.activeCoverage.assist();if(s)stroke(s.a,s.b,s.r);else sound('sparkle');save();}
function next(){cancel();if(wash.stage===4){if(wash.show()){KittyCelebrate.stop();sound('good');update();paint();}}else if(wash.stage===1&&wash.soapTool==='foam'){if(wash.selectSoap('scrub',true)){art.resetLayer(wash);readySound=false;lastPercent=-1;queueSave();update();paint();}}else if(wash.next()){art.resetLayer(wash);art.particles=[];readySound=false;lastPercent=-1;queueSave();sound('good');update();paint();}}
for(const b of document.querySelectorAll('[data-vehicle]')){b.querySelector('span').innerHTML=A.icon(b.dataset.vehicle);b.onclick=()=>{if(!b.disabled)fresh(b.dataset.vehicle);};}
for(const b of document.querySelectorAll('[data-step]')){b.querySelector('.step-icon').innerHTML=A.icon(M.STAGES[Number(b.dataset.step)].id);b.onclick=()=>{say(M.STAGES[wash.stage].hint);sound('tap');$('toolAction').focus({preventScroll:true});};}
for(const id of ['restart','help'])$(id).innerHTML=A.icon(id);$('helpPictures').innerHTML=M.STAGES.map(s=>A.icon(s.id)).join('');
for(const color of M.PAINTS){const b=document.createElement('button');b.type='button';b.dataset.paint=color;b.setAttribute('aria-label',color+' paint');b.innerHTML='<i style="--paint:'+M.COLORS[color]+'" aria-hidden="true"></i>';$('paints').append(b);b.onclick=()=>customize('paint',color);}
const cycle=document.createElement('button');cycle.id='cycleWheels';cycle.type='button';$('wheels').append(cycle);cycle.onclick=()=>customize('wheels',M.WHEELS[(M.WHEELS.indexOf(wash.wheels)+1)%M.WHEELS.length]);
for(const type of M.DECALS){const b=document.createElement('button');b.type='button';b.dataset.decal=type;b.setAttribute('aria-label',type==='none'?'No decal':type+' decal');b.innerHTML=A.choiceIcon('decal',type);$('decals').append(b);b.onclick=()=>customize('decal',type);}
function customize(key,value){cancel();if(wash.customize(key,value)){if(key==='paint'){art.resetLayer(wash);readySound=false;}queueSave();sound('click');update();paint();}}
const pause=KittyUI.bindPause({button:$('pause'),isPlaying:()=>true,isPaused:()=>wash.paused,pause:()=>{cancel();wash.paused=true;prior=0;KittyCelebrate.stop();update();paint();},resume:()=>{wash.paused=false;prior=0;update();paint();}});
document.addEventListener('keydown',e=>{if(!e.repeat&&!document.querySelector('dialog[open]')&&['p','P','Escape'].includes(e.key)){e.preventDefault();pause.toggle();}});
$('resume').onclick=()=>pause.resume();$('toolAction').onclick=assist;$('next').onclick=next;$('restart').onclick=()=>fresh(wash.vehicle);
$('another').onclick=()=>{const cars=Object.keys(M.VEHICLES);fresh(cars[(cars.indexOf(wash.vehicle)+1)%cars.length]);};
$('more').onclick=()=>{if(wash.decorateMore()){KittyCelebrate.stop();queueSave();update();paint();}};
for(const b of document.querySelectorAll('[data-soap-tool]')){b.querySelector('span').innerHTML=A.icon(b.dataset.soapTool);b.onclick=()=>{cancel();if(wash.selectSoap(b.dataset.soapTool)){readySound=false;lastPercent=-1;queueSave();update();paint();}};}
for(const b of document.querySelectorAll('[data-finish-tool]')){b.querySelector('span').innerHTML=b.dataset.finishTool==='paint'?A.icon('paint'):A.choiceIcon('wheels','sunny');b.onclick=()=>{cancel();if(wash.selectFinish(b.dataset.finishTool)){readySound=false;lastPercent=-1;queueSave();update();paint();}};}
$('finishAction').querySelector('span').innerHTML=A.icon('paint');$('finishAction').onclick=assist;
$('beep').onclick=()=>{if(wash.wave()){sound('good');update();paint();}};
let pictureURL='';$('photo').onclick=()=>{if(!art.ready)return;pause.pause();pictureURL=art.postcard(wash).toDataURL('image/png');const img=new Image();img.src=pictureURL;img.alt='My '+M.VEHICLES[wash.vehicle].name+' with my paint, wheels, and decal.';$('photoPreview').replaceChildren(img);$('photoDialog').showModal();};
$('downloadPhoto').onclick=()=>{const a=document.createElement('a');a.href=pictureURL;a.download='kitty-car-wash-'+wash.vehicle+'.png';document.body.append(a);a.click();a.remove();};$('closePhoto').onclick=()=>{$('photoDialog').close();pause.resume();};
$('help').onclick=()=>{pause.pause();$('helpDialog').showModal();};$('helpDialog').addEventListener('close',()=>{$('resume').focus({preventScroll:true});});
const cv=$('wash');
cv.addEventListener('pointerdown',e=>{if(!e.isPrimary||gesture){cancel();return;}if(wash.paused||wash.phase!=='wash'||wash.transition>0)return;gesture={id:e.pointerId,point:art.point(e.clientX,e.clientY,wash),age:0};art.active=true;cv.setPointerCapture(e.pointerId);cv.focus({preventScroll:true});stroke(gesture.point,gesture.point,Math.min(110,Math.max(38,25/art.scale)));e.preventDefault();});
cv.addEventListener('pointermove',e=>{if(!gesture||e.pointerId!==gesture.id)return;const bundled=e.getCoalescedEvents?.(),samples=bundled?.length?bundled.slice(-32):[e];for(const p of samples){const point=art.point(p.clientX,p.clientY,wash);stroke(gesture.point,point,Math.min(110,Math.max(56,31/art.scale)),false);gesture.point=point;}update();paint();e.preventDefault();});
for(const event of ['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(event,e=>{if(gesture&&e.pointerId===gesture.id){gesture=null;art.active=false;art.pointer=null;save();paint();}});
cv.addEventListener('keydown',e=>{const dirs={ArrowLeft:[-35,0],ArrowRight:[35,0],ArrowUp:[0,-30],ArrowDown:[0,30]};if(dirs[e.key]){e.preventDefault();const d=dirs[e.key];keyboard={x:Math.max(60,Math.min(740,keyboard.x+d[0])),y:Math.max(180,Math.min(445,keyboard.y+d[1]))};art.pointer=keyboard;paint();}else if(e.code==='Space'||e.key==='Enter'){e.preventDefault();if(!e.repeat){if(wash.stage<4||e.code==='Space')stroke(keyboard,keyboard,72);else next();}}});
window.addEventListener('blur',cancel);document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel();});window.addEventListener('pagehide',save);reduced.addEventListener('change',()=>{art.particles=[];paint();});
new ResizeObserver(()=>{cancel();art.resize();paint();}).observe(cv);art.onready=()=>{if(art.ready)art.resetLayer(wash);update();paint();};
function frame(now){const dt=prior?Math.min(.05,(now-prior)/1000):0;prior=now;if(!wash.paused){const locked=wash.transition>0,waving=wash.waveTime>0;wash.advance(dt,reduced.matches);art.update(dt);if(locked&&wash.transition===0||waving&&wash.waveTime===0)update();if(gesture&&!(wash.stage===1&&wash.soapTool==='scrub')&&!(wash.stage===4&&wash.finishTool==='decal')&&wash.stage!==3){gesture.age+=dt;stroke(gesture.point,gesture.point,Math.min(95,38+gesture.age*40),false);update();}for(const event of wash.events.splice(0)){if(event==='complete'){award('carwash-first');if(!reduced.matches)KittyCelebrate.celebrate({sound:false,effects:['sparkles'],duration:1100,around:cv});sound('sparkle');}if(event==='save'){if(wash.customized)award('carwash-custom');queueSave();save();update();}}if(gesture||wash.arrival>0||wash.phase==='exit'||art.particles.length||art.pulse>0||!reduced.matches&&now-lastDraw>33){paint();lastDraw=now;}}requestAnimationFrame(frame);}
art.resetLayer(wash);if(loaded.status==='future')$('saveNote').textContent='A newer saved car is safe. You can play without saving.';else if(storageBlocked)$('saveNote').textContent='You can still wash and play. Saving is unavailable.';else if(loaded.status==='loaded')$('saveNote').textContent='Your car is ready, just as you left it.';
update();paint();requestAnimationFrame(frame);
// Read-only inspection for browser checks; game state cannot be advanced by the test API.
window.KittyCarWash={snapshot:()=>({vehicle:wash.vehicle,stage:wash.stage,phase:wash.phase,paused:wash.paused,progress:wash.activeCoverage.fraction,marks:wash.coverage.encode(),foamMarks:wash.foamCoverage.encode(),soapTool:wash.soapTool,finishTool:wash.finishTool,paintBase:wash.paintBase,paintMarks:wash.paintCoverage.encode(),spot:wash.spot?{...wash.spot}:null,artReady:!!art.ready,waveTime:wash.waveTime,paint:wash.paint,wheels:wash.wheels,decal:wash.decal,completed:wash.completed,particles:art.particles.length,time:wash.time,arrival:wash.arrival,exit:wash.exit,transition:wash.transition,gesture:!!gesture,storageBlocked,garage:wash.garage.map(M.design)}),screen:(x,y)=>art.screen(x,y,wash),point:(x,y)=>art.point(x,y,wash),layerPixel:(x,y)=>Array.from(art.lc.getImageData(x,y,1,1).data),coatingPixel:(kind,x,y)=>{art.coating?.();const cv=kind==='foam'?art.foamLayer:kind==='paint'?art.paintLayer:null;return cv?Array.from(cv.getContext('2d').getImageData(x,y,1,1).data):null;}};
})();
