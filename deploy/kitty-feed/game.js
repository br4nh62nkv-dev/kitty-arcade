(function(){
  'use strict';
  const M=KittyFeedCare,$=id=>document.getElementById(id),KEY='kittyarcade-kitty-feed-care-v1';
  let raw=null,blocked=false;try{raw=localStorage.getItem(KEY);}catch(e){blocked=true;}
  const loaded=M.read(raw),game=new M.Game(loaded.value),art=new KittyFeedArt.Art($('nook')),reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let gesture=null,previous=0,dirty=false,saveTimer=0,lastUI='',lastStage=-1,lastPaint=0;
  const icon=name=>{
    const paths={
      choose:'<ellipse cx="32" cy="48" rx="24" ry="6" fill="#d2b98e"/><path d="M10 31q3 26 22 26t22-26" fill="#f4e8cf" stroke="#b49b70" stroke-width="2"/><ellipse cx="32" cy="31" rx="22" ry="8" fill="#bca17b"/><g fill="#98613a"><circle cx="23" cy="30" r="5"/><circle cx="33" cy="28" r="5"/><circle cx="41" cy="32" r="5"/></g>',
      scoop:'<g transform="rotate(23 32 32)"><rect x="27" y="5" width="10" height="36" rx="5" fill="#a87644"/><ellipse cx="32" cy="43" rx="20" ry="15" fill="#c19560" stroke="#946135" stroke-width="2"/><ellipse cx="32" cy="40" rx="16" ry="10" fill="#e9c28b"/><g fill="#946034"><circle cx="26" cy="39" r="4"/><circle cx="36" cy="37" r="4"/><circle cx="32" cy="44" r="4"/></g></g>',
      serve:'<ellipse cx="31" cy="48" rx="26" ry="7" fill="#d3bf98"/><path d="M10 28q2 27 22 27t22-27" fill="#f9edcd" stroke="#b59b70" stroke-width="2"/><ellipse cx="32" cy="28" rx="22" ry="8" fill="#ac7b4a"/><path d="m39 10 6 6 12-12" fill="none" stroke="#70935c" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>',
      water:'<path d="M15 21h30v25q0 11-15 11T15 46z" fill="#aad1c7" stroke="#6e9c91" stroke-width="2"/><path d="M44 25h5q13 9-3 19" fill="none" stroke="#6e9c91" stroke-width="5"/><path d="m15 22-8-5v16l8 5" fill="#c2e2d5" stroke="#6e9c91" stroke-width="2"/><ellipse cx="30" cy="21" rx="15" ry="5" fill="#e4f7e8"/><path d="M11 42Q0 55 11 58q12-2 0-16" fill="#80c4d0"/>',
      brush:'<g transform="rotate(25 32 32)"><rect x="27" y="30" width="10" height="30" rx="5" fill="#99683d"/><rect x="11" y="8" width="42" height="31" rx="10" fill="#c9a06a" stroke="#a27a4c" stroke-width="2"/><path d="M18 14v18m7-18v18m7-18v18m7-18v18m7-18v18" stroke="#ffe3b5" stroke-width="2"/></g>',
      heart:'<path d="M32 54C-3 30 12 3 32 20 52 2 67 30 32 54" fill="#e9a099" stroke="#cc7b7c" stroke-width="2"/><path d="M17 21q4-6 9-3" stroke="#fff2d9" stroke-width="3" fill="none" stroke-linecap="round"/>'
    };
    return '<svg viewBox="0 0 64 64" aria-hidden="true">'+(paths[name]||paths.heart)+'</svg>';
  };
  for(const el of document.querySelectorAll('[data-icon]'))el.innerHTML=icon(el.dataset.icon);
  function sound(name){if(!game.paused&&window.KittySFX)KittySFX.play(name);}
  function save(){
    clearTimeout(saveTimer);if(!dirty||loaded.status==='future')return;
    try{localStorage.setItem(KEY,JSON.stringify(game.save()));dirty=false;blocked=false;$('saveNote').textContent='Your cozy moments are saved in this browser.';}
    catch(e){blocked=true;$('saveNote').textContent='Keep playing. This browser could not save.';}
  }
  function queueSave(){dirty=true;clearTimeout(saveTimer);saveTimer=setTimeout(save,220);}
  function events(){for(const event of game.drain()){
    if(event==='save')queueSave();
    else if(event==='serve')sound('good');
    else if(event==='meal'){
      sound('meow');if(game.meals>=5&&window.KittyStickers){KittyStickers.award('feed-first-win');KittyStickers.award('feed-perfect');}
    }else if(event==='water')sound('sparkle');
    else if(event==='happy'){sound('good');if(window.KittyCelebrate)KittyCelebrate.celebrate({sound:false,duration:reduced.matches?400:1500});}
  }}
  function hint(){
    if(game.stage===0)return game.mode==='requests'?'Can you find Pip’s pictured food? Every choice is welcome.':'Choose something tasty for Pip.';
    if(game.stage===1)return game.portion>=1-1e-8?'A lovely little bowl! Tap Serve Pip.':game.mode==='requests'&&game.food!==M.FOODS[game.request].id?'Pip likes that too! Hold the scoop over the big bowl.':'Hold the scoop over the big bowl, or tap Add a scoop.';
    return ['','','Nom nom! Pip is enjoying your little meal.','Hold the jug over the blue bowl, or tap Pour water.','Brush gently over Pip, or tap A little brush.','A tasty meal, fresh water, and a lovely brush. Thank you!'][game.stage];
  }
  function render(){art.reduced=reduced.matches;art.draw(game);}
  function update(paint=true){
    events();const sig=JSON.stringify([game.stage,game.mode,game.food,game.request,game.meals,game.paused,game.portion>=1-1e-8]);
    if(sig!==lastUI){lastUI=sig;const stage=game.stage;
      for(const b of document.querySelectorAll('.controls button,.modes button'))b.disabled=game.paused;
      $('requests').setAttribute('aria-pressed',String(game.mode==='requests'));$('free').setAttribute('aria-pressed',String(game.mode==='free'));
      $('foods').hidden=stage!==0;$('toolPanel').hidden=![1,3,4].includes(stage);$('serve').hidden=stage!==1;$('serve').disabled=game.paused||game.portion<1-1e-8;$('eatingNotice').hidden=stage!==2;$('happyTools').hidden=stage!==5;$('happyBanner').hidden=stage!==5;$('pauseScreen').hidden=!game.paused;
      $('requestCard').hidden=game.mode!=='requests'||stage!==0;
      $('mealCount').textContent=game.meals+' meal'+(game.meals===1?'':'s');$('collection').textContent=game.seen.length?game.seen.length+' of 6 tasty favorites shared.':'A little kindness goes a long way.';
      if(stage!==lastStage){lastStage=stage;$('toolsTitle').textContent=stage===0?'A little meal for Pip':stage===1?'Fill a little bowl':stage===2?'Made with kindness':stage===3?'A fresh little drink':stage===4?'A soft little brush':'One happy kitty';}
      const tool=stage===1?'scoop':stage===3?'water':'brush';$('toolPicture').innerHTML=icon(tool);$('toolActionIcon').innerHTML=icon(tool);
      $('toolName').textContent=stage===1?'A little scoop':stage===3?'Fresh water':'A gentle brush';$('toolActionLabel').textContent=stage===1?'Add a scoop':stage===3?'Pour water':'A little brush';$('toolHint').textContent=stage===4?'Stroke over Pip, or tap below.':stage===3?'Hold over the blue bowl, or tap below.':'Hold over the big bowl, or tap below.';
      $('toolAction').disabled=game.paused||(stage===1&&game.portion>=1-1e-8);
      for(const b of document.querySelectorAll('[data-food]'))b.classList.toggle('requested',game.mode==='requests'&&b.dataset.food===M.FOODS[game.request].id);
      $('requestName').textContent=M.FOODS[game.request].name;art.preview($('requestPicture'),M.FOODS[game.request].id);
      $('hint').textContent=hint();
      for(const li of document.querySelectorAll('[data-step]')){const step=Number(li.dataset.step);li.classList.toggle('active',step===Math.min(stage,4));li.classList.toggle('done',step<stage);if(step===Math.min(stage,4))li.setAttribute('aria-current','step');else li.removeAttribute('aria-current');}
    }
    const progress=game.stage===1?game.portion:game.stage===2?game.eating/2.8:game.stage===3?game.water:game.stage===4?game.brush:game.stage===5?1:0;
    const percent=String(Math.round(progress*100));if($('meter').getAttribute('aria-valuenow')!==percent){$('fill').style.width=percent+'%';$('meter').setAttribute('aria-valuenow',percent);}
    if(paint)render();
  }
  function cancel(){if(gesture){const id=gesture.id;gesture=null;try{if($('nook').hasPointerCapture(id))$('nook').releasePointerCapture(id);}catch(e){}}art.pointer=null;save();}
  window.__kaSkipPauseKey=true;
  const pause=KittyUI.bindPause({button:$('pause'),isPlaying:()=>true,isPaused:()=>game.paused,pause:()=>{cancel();game.paused=true;previous=0;KittyCelebrate.stop();update();},resume:()=>{if($('dialog').open)return;game.paused=false;previous=0;update();}});
  document.addEventListener('keydown',e=>{if(!e.repeat&&!$('dialog').open&&['p','P','Escape'].includes(e.key)){e.preventDefault();pause.toggle();}});
  $('resume').onclick=()=>pause.resume();$('help').onclick=()=>{pause.pause();$('dialog').showModal();};$('dialog').addEventListener('close',()=>pause.resume());
  $('requests').onclick=()=>{game.setMode('requests');update();save();};$('free').onclick=()=>{game.setMode('free');update();save();};
  for(const f of M.FOODS){const b=document.createElement('button');b.type='button';b.className='food';b.dataset.food=f.id;b.setAttribute('aria-label',f.name);const cv=document.createElement('canvas');cv.width=124;cv.height=90;cv.setAttribute('aria-hidden','true');const label=document.createElement('b');label.textContent=f.name;b.append(cv,label);art.preview(cv,f.id);b.onclick=()=>{if(game.choose(f.id))sound('tap');update();save();};$('foods').append(b);}
  $('toolAction').onclick=()=>{let ok=false;if(game.stage===1)ok=game.addPortion(.25);else if(game.stage===3)ok=game.addWater(.25);else if(game.stage===4)ok=game.brushBy(.2);if(ok)sound('tap');update();save();};
  $('serve').onclick=()=>{cancel();game.serve();update();save();};$('another').onclick=()=>{cancel();KittyCelebrate.stop();game.next();update();save();};
  $('nook').addEventListener('pointerdown',e=>{
    if(!e.isPrimary||gesture){cancel();return;}if(game.paused||![1,3,4].includes(game.stage))return;
    e.preventDefault();$('nook').focus({preventScroll:true});const p=art.point(e.clientX,e.clientY);gesture={id:e.pointerId,p};art.pointer=p;$('nook').setPointerCapture(e.pointerId);game.contact(1/60,p);sound('tap');update();
  });
  $('nook').addEventListener('pointermove',e=>{if(!gesture||gesture.id!==e.pointerId||game.paused)return;e.preventDefault();const p=art.point(e.clientX,e.clientY);if(game.stage===4)game.stroke(gesture.p,p);gesture.p=p;art.pointer=p;update();});
  for(const event of ['pointerup','pointercancel','lostpointercapture'])$('nook').addEventListener(event,e=>{if(gesture?.id===e.pointerId){cancel();update();}});
  $('nook').addEventListener('keydown',e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();if(!game.paused){if(game.stage===1&&game.portion>=1-1e-8)$('serve').click();else if(game.stage===5)$('another').click();else if([1,3,4].includes(game.stage))$('toolAction').click();}}});
  window.addEventListener('blur',cancel);window.addEventListener('pagehide',()=>{cancel();save();});document.addEventListener('visibilitychange',()=>{if(document.hidden){cancel();save();}});
  new ResizeObserver(()=>{cancel();render();}).observe($('nook'));reduced.addEventListener('change',()=>{cancel();update();});art.onready=render;
  function frame(now){let dt=previous?Math.max(0,Math.min(.25,(now-previous)/1000)):0;previous=now;if(!game.paused){while(dt>1e-8){const step=Math.min(.1,dt);game.advance(step);if(gesture)game.contact(step,gesture.p);dt-=step;}const paint=now-lastPaint>=1000/30;if(paint)lastPaint=now;update(paint);}requestAnimationFrame(frame);}
  if(blocked)$('saveNote').textContent='Keep playing. Saving is unavailable here.';else if(loaded.status==='future')$('saveNote').textContent='A newer cozy save stays protected. You can play here.';
  update();requestAnimationFrame(frame);
  window.FeedCare={snapshot:()=>game.snapshot(),screen:(x,y)=>art.screen(x,y),ready:()=>art.ready};
})();
