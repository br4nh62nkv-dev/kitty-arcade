(function(){
  'use strict';
  const M=KittyRescueModel,A=KittyRescueArt,$=id=>document.getElementById(id),KEY='kittyarcade-kitty-rescue-v1';
  let raw=null,blocked=false;try{raw=localStorage.getItem(KEY);}catch(e){blocked=true;}
  const loaded=M.read(raw),game=new M.Game(loaded.value),art=new A.Art($('garden')),reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const awards=new Set(Object.keys(KittyStickers.owned()));let previous=0,gesture=null,mode='draw',quickSend=false,dirty=false,saveTimer=0,lastUI='',lastPhase=game.phase,cursor={...game.start};
  window.__kaSkipPauseKey=true;
  function save(){
    clearTimeout(saveTimer);saveTimer=0;if(!dirty||loaded.status==='future')return;
    try{localStorage.setItem(KEY,JSON.stringify(game.save()));dirty=false;blocked=false;$('saveNote').textContent='Your little adventures are saved here.';}
    catch(e){blocked=true;$('saveNote').textContent='Keep exploring. Saving is unavailable here.';}
  }
  function queueSave(){dirty=true;clearTimeout(saveTimer);saveTimer=setTimeout(save,220);}
  function award(id){if(!awards.has(id)){awards.add(id);KittyStickers.award(id);}}
  function events(){
    let flush=false;for(const event of game.events.splice(0)){
      if(event==='save')queueSave();
      if(event==='walk')KittySFX.play('step');
      if(event==='home')KittySFX.play('good');
      if(event==='blocked'||event==='short')KittySFX.play('click');
      if(event==='friend')KittySFX.play('tap');
      if(event==='complete'){award('rescue-first');if(game.completed===M.levels.length)award('rescue-all');flush=true;
        if(!reduced.matches)KittyCelebrate.celebrate({sound:false,effects:['sparkles'],duration:850,around:$('viewport')});}
    }if(flush)save();
  }
  const moving=()=>['walking','returning','reunion'].includes(game.phase);
  function render(){art.draw(game,reduced.matches);}
  function update(){
    events();if(game.phase==='ready'&&lastPhase!=='ready'){cursor={...game.start};art.cursor=null;}lastPhase=game.phase;
    const sig=JSON.stringify([game.selected,game.completed,game.rescued,game.phase,game.paused,mode,quickSend,game.raw.length,game.edits.length,game.hintTime>0]);
    if(sig!==lastUI){
      lastUI=sig;const l=game.level,done=game.phase==='complete',locked=game.paused;
      $('pauseScreen').hidden=!locked;$('complete').hidden=!done;$('completeTitle').textContent=game.completed===12&&game.selected===11?'Everyone is home!':'Home, together!';
      $('retryLabel').textContent=done?'Play again':'Try again';$('next').hidden=!done||game.selected===M.levels.length-1;
      $('go').hidden=game.phase!=='drawing';$('undo').disabled=locked||game.phase!=='drawing';$('sendMode').disabled=locked||moving();$('sendMode').setAttribute('aria-pressed',String(!quickSend));$('sendLabel').textContent=quickSend?'Quick send':'Plan first';art.editable=mode==='tap';$('go').disabled=locked||game.raw.length<2;
      for(const id of ['retry','scenes','next'])$(id).disabled=locked;
      $('hintButton').disabled=locked||moving()||done||game.phase==='drawing';
      for(const [id,value] of [['drawMode','draw'],['tapMode','tap']]){$(id).disabled=locked||moving();$(id).setAttribute('aria-pressed',String(value===mode));}
      $('sceneLabel').textContent=A.THEMES[l.environment].name+' · '+(game.selected+1);$('environmentIcon').innerHTML=A.icon(l.environment);
      $('scenes').setAttribute('aria-label','Choose a scene. Current: '+l.name+', scene '+(game.selected+1));
      $('friends').innerHTML=l.starts.map((_,i)=>A.icon(i<game.rescued?'heart':'empty')).join('');$('friends').setAttribute('aria-label',game.rescued+' of '+l.starts.length+' kittens home');
      const text=done?'A happy little family. Play again, or choose another scene.':game.phase==='walking'?'Little paws are following your path.':game.phase==='returning'?'Back for another little try.':game.phase==='reunion'?'A little nuzzle. A big happy heart.':game.phase==='blocked'?'A curious pause. Let’s go around it.':game.phase==='short'?'Mom is a little farther along.':game.hintTime>0?'A little hint. You can finish the way to Mom.':game.phase==='drawing'?(mode==='tap'?'Add or drag a dot. Undo a piece, or Go when you are ready.':quickSend?'Lift your finger to send your kitten.':'Add a little more, Undo a piece, or tap Go.'):game.rescued?'One more little friend. Draw a path to Mom.':mode==='tap'?'Tap your kitten, tap a trail, then tap Mom.':'Draw a little line from your kitten to Mom.';
      if($('hint').textContent!==text)$('hint').textContent=text;
      $('garden').setAttribute('aria-label',l.name+'. '+text+' Keyboard: arrows move; Space adds a point; Enter sends the kitten.');
    }render();
  }
  function release(){if(!gesture)return null;const g=gesture;gesture=null;try{if($('garden').hasPointerCapture(g.id))$('garden').releasePointerCapture(g.id);}catch(e){}return g;}
  function cancelGesture(){const g=release();if(g?.before){game.restoreDraft(g.before);if(g.marked)game.edits.pop();}art.cursor=null;save();render();}
  function changed(ok){if(ok){KittySFX.play('tap');update();}return ok;}
  const pause=KittyUI.bindPause({button:$('pause'),isPlaying:()=>true,isPaused:()=>game.paused,
    pause:()=>{cancelGesture();game.paused=true;previous=0;KittyCelebrate.stop();save();update();},
    resume:()=>{if($('dialog').open)return;game.paused=false;previous=0;update();}});
  $('resume').onclick=()=>pause.resume();
  function modal(title,build){pause.pause();$('dialogTitle').textContent=title;$('dialogBody').replaceChildren();$('dialogActions').replaceChildren();build($('dialogBody'));const close=document.createElement('button');close.type='button';close.className='primary';close.textContent='Back to the garden';close.onclick=()=>{$('dialog').close();pause.resume();};$('dialogActions').append(close);$('dialog').showModal();}
  $('dialog').addEventListener('close',()=>{if(game.paused)$('resume').focus({preventScroll:true});else $('garden').focus({preventScroll:true});render();});
  function paragraph(parent,text){const p=document.createElement('p');p.textContent=text;parent.append(p);}
  $('help').onclick=()=>modal('Little paths. Big hugs.',body=>{
    const pics=document.createElement('div');pics.className='help-pictures';pics.innerHTML=['paw','pencil','heart'].map(A.icon).join('');body.append(pics);
    paragraph(body,'Plan first lets you check your trail before sending your kitten. Start at the kitten, draw a little path, then tap Go. Add another section from the last dot, Undo a section, or drag a dot in Tap trail. The soft band shows the space your kitten needs. Quick send keeps the original lift-to-walk drawing. Go around big bushes, sandboxes, and puddles. Wooden bridges are safe to cross.');
    paragraph(body,'A blocked path gets a curious pause and a gentle walk back. Try again any time. Hint shows part of a safe trail for a few seconds. You finish the way home.');
    paragraph(body,'Tap trail is an alternative: tap the kitten, tap spots along a route, then tap Mom or Go. Later scenes have two kittens, one after the other. Earlier scenes stay available.');
    paragraph(body,'Keyboard: Tab to buttons. On the garden, arrows move the cursor, Space starts/adds a point, Enter sends the kitten. Home returns the cursor to the kitten. P or Escape pauses. The garden turns with your screen; paths stay with their obstacles.');
  });
  $('scenes').onclick=()=>modal('Little adventures',body=>{
    paragraph(body,'Choose any open scene. Earlier adventures are always here to play again.');
    for(const environment of ['backyard','park','pond']){
      const group=document.createElement('section');group.className='scene-group';const heading=document.createElement('h3');heading.textContent=A.THEMES[environment].name;const grid=document.createElement('div');grid.className='scene-grid';group.append(heading,grid);body.append(group);
      for(const l of M.levels.filter(l=>l.environment===environment)){
        const b=document.createElement('button');b.type='button';b.dataset.scene=l.id;b.disabled=l.id>game.unlocked;b.setAttribute('aria-label','Scene '+(l.id+1)+': '+l.name+(l.id>game.unlocked?'. Ready after the previous adventure.':''));b.setAttribute('aria-current',String(l.id===game.selected));
        const cv=document.createElement('canvas');cv.width=240;cv.height=160;cv.setAttribute('aria-hidden','true');art.thumbnail(cv,l);const name=document.createElement('b');name.textContent=String(l.id+1);b.append(cv,name);
        if(l.id<game.completed){const mark=document.createElement('span');mark.className='cleared';mark.innerHTML=A.icon('heart');b.append(mark);}
        b.onclick=()=>{$('dialog').close();pause.resume();cancelGesture();KittyCelebrate.stop();changed(game.select(l.id));cursor={...game.start};update();save();};grid.append(b);
      }
    }
  });
  for(const el of document.querySelectorAll('[data-icon]'))el.innerHTML=A.icon(el.dataset.icon);$('completePicture').innerHTML=A.icon('heart');
  $('retry').onclick=()=>{cancelGesture();KittyCelebrate.stop();if(changed(game.replay())){cursor={...game.start};art.cursor=null;update();}};
  $('hintButton').onclick=()=>{cancelGesture();if(['blocked','short'].includes(game.phase))game.replay();changed(game.hint());};
  $('next').onclick=()=>{cancelGesture();KittyCelebrate.stop();if(changed(game.next())){cursor={...game.start};update();save();}};
  $('undo').onclick=()=>{cancelGesture();if(game.undo()){cursor={...(game.raw.at(-1)||game.start)};art.cursor=null;changed(true);}};
  $('sendMode').onclick=()=>{cancelGesture();quickSend=!quickSend;update();KittySFX.play('tap');};
  $('go').onclick=()=>{cancelGesture();art.cursor=null;changed(game.finish());};
  for(const [id,value] of [['drawMode','draw'],['tapMode','tap']])$(id).onclick=()=>{if(game.paused||moving())return;cancelGesture();mode=value;cursor={...game.start};update();KittySFX.play('tap');};
  $('garden').onpointerdown=e=>{
    if(!e.isPrimary||gesture){cancelGesture();update();return;}if(game.paused||moving()||game.phase==='complete')return;
    const q=art.point(e.clientX,e.clientY),before=M.copy(game.raw);let kind=mode,index=-1,marked=false;
    if(mode==='tap'&&game.phase==='drawing'){
      // A dot keeps a 44px touch area even when the whole garden is scaled down.
      let nearest=Math.max(18,M.distance(q,art.point(e.clientX+22,e.clientY)));
      game.raw.forEach((p,i)=>{const d=M.distance(p,q);if(i>0&&d<nearest){index=i;nearest=d;}});
    }
    if(index>=0){game.checkpoint();marked=true;kind='edit';}
    else if(mode==='draw'){
      if(game.phase==='drawing'){
        if(M.distance(q,game.raw.at(-1))>M.START_RADIUS){art.beacon=.8;render();return;}game.checkpoint();marked=true;game.add(q,true);
      }else if(!game.begin(q)){art.beacon=.8;render();return;}
    }
    gesture={id:e.pointerId,kind,index,before,marked,x:e.clientX,y:e.clientY,moved:false};$('garden').setPointerCapture(e.pointerId);if(mode==='draw')art.cursor=q;e.preventDefault();update();
  };
  $('garden').onpointermove=e=>{
    if(!gesture||gesture.id!==e.pointerId)return;
    if(gesture.kind==='edit'){game.edit(gesture.index,art.point(e.clientX,e.clientY));update();return;}
    if(gesture.kind==='tap'){if(Math.hypot(e.clientX-gesture.x,e.clientY-gesture.y)>24)gesture.moved=true;return;}
    const coalesced=e.getCoalescedEvents?.(),samples=coalesced?.length?coalesced:[e];for(const s of Array.from(samples).slice(-32))game.add(art.point(s.clientX,s.clientY));art.cursor=M.bounded(art.point(e.clientX,e.clientY));update();
  };
  $('garden').onpointerup=e=>{
    if(!gesture||gesture.id!==e.pointerId)return;const g=release(),q=art.point(e.clientX,e.clientY);art.cursor=null;
    if(g.kind==='edit'){game.edit(g.index,q);}
    else if(g.kind==='draw'){game.add(q,true);if(quickSend)game.finish();}
    else if(!g.moved){
      if(game.phase==='drawing'){game.checkpoint();game.add(q,true);if(quickSend&&M.distance(q,game.level.home)<=M.END_RADIUS)game.finish();}
      else if(M.distance(q,game.start)>M.START_RADIUS||!game.begin(game.start))art.beacon=.8;
    }
    if(game.phase==='drawing'){cursor={...game.raw.at(-1)};art.cursor=cursor;}
    e.preventDefault();update();
  };
  $('garden').onpointercancel=$('garden').onlostpointercapture=e=>{if(gesture?.id===e.pointerId){cancelGesture();update();}};
  $('garden').onkeydown=e=>{
    if(game.paused||moving()||game.phase==='complete')return;
    if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(e.key)){
      e.preventDefault();if(e.key==='Home')cursor={...game.start};else{
        const sx=e.key==='ArrowRight'?18:e.key==='ArrowLeft'?-18:0,sy=e.key==='ArrowDown'?18:e.key==='ArrowUp'?-18:0;
        cursor=M.bounded({x:cursor.x+(art.portrait?sy:sx),y:cursor.y+(art.portrait?-sx:sy)});
      }art.cursor=cursor;render();
    }else if((e.key===' '||e.key==='Enter')&&!e.repeat){
      e.preventDefault();mode='tap';if(e.key==='Enter'&&game.phase==='drawing'){game.finish();art.cursor=null;}
      else if(game.phase!=='drawing')game.begin(cursor);else{game.checkpoint();game.add(cursor,true);if(quickSend&&M.distance(cursor,game.level.home)<=M.END_RADIUS){game.finish();art.cursor=null;}}
      update();
    }
  };
  document.addEventListener('keydown',e=>{if(!e.repeat&&!$('dialog').open&&['p','P','Escape'].includes(e.key)){e.preventDefault();pause.toggle();}});
  window.addEventListener('blur',cancelGesture);window.addEventListener('pagehide',save);document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelGesture();save();}});
  new ResizeObserver(()=>{cancelGesture();art.resize();update();}).observe($('garden'));
  reduced.addEventListener('change',()=>{cancelGesture();KittyCelebrate.stop();update();});art.onready=render;
  if(loaded.status==='future')$('saveNote').textContent='Your newer adventures are safe. Play freely.';else if(blocked)$('saveNote').textContent='Keep exploring. Saving is unavailable here.';
  update();
  function frame(now){
    let dt=previous?Math.min(.15,(now-previous)/1000):0;previous=now;
    if(!game.paused){const busy=moving()||['blocked','short'].includes(game.phase)||game.hintTime>0||art.beacon>0;
      while(dt>1e-8){const step=Math.min(1/120,dt);game.advance(step,reduced.matches);art.beacon=Math.max(0,art.beacon-step);dt-=step;}
      if(busy)update();else if(!reduced.matches)render();}
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  // Observation only; automated play uses the same pointer/keyboard controls as players.
  window.KittyRescue={snapshot:()=>({...game.save(),unlocked:game.unlocked,phase:game.phase,paused:game.paused,time:game.time,rescued:game.rescued,
    position:{...game.position},start:game.start&&{...game.start},home:{...game.level.home},raw:M.copy(game.raw),path:M.copy(game.route.points),trails:game.trails.map(M.copy),travelled:game.travelled,
    hit:game.hit&&{...game.hit,point:{...game.hit.point}},hintTime:game.hintTime,mode,quickSend,undoDepth:game.edits.length,preview:game.phase==='drawing'?{points:M.copy(game.preview().route.points),hit:game.preview().hit}:null,gesture:!!gesture,storageBlocked:blocked,protected:loaded.status==='future',portrait:art.portrait,sprites:art.cats.size+(art.ready?1:0),artReady:art.ready,spriteFrames:art.frames.length}),
    screen:(x,y)=>art.screen(x,y),point:(x,y)=>art.point(x,y)};
})();
