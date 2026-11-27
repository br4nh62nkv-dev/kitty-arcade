(function () {
  'use strict';
  const M=BalloonPop,A=BalloonArt,$=id=>document.getElementById(id),KEY='kittyarcade-kitty-balloon-pop-v1';
  let raw=null,blocked=false;try{raw=localStorage.getItem(KEY);}catch(e){blocked=true;}
  const loaded=M.read(raw),game=new M.Game(loaded),art=new A.Art($('garden'));
  let making=false;const workshop=new BalloonWorkshopView();
  const reduced=matchMedia('(prefers-reduced-motion: reduce)'),awards=new Set(Object.keys(KittyStickers.owned()));
  let previous=0,gesture=null,saveTimer=0,dirty=false,recordOpen=false,lastPrompt='',lastReaction='',motionOverride=null;
  const calm=()=>motionOverride??reduced.matches,effectsCalm=()=>calm()||reduced.matches;
  game.configureMotion(art.motion());
  window.__kaSkipPauseKey=true;
  function award(id){if(!awards.has(id)){awards.add(id);KittyStickers.award(id);}}
  function save() {
    clearTimeout(saveTimer);saveTimer=0;
    if(!dirty||loaded.status==='future')return;
    try{localStorage.setItem(KEY,JSON.stringify(game.save()));dirty=false;blocked=false;$('saveNote').textContent='A happy little record, saved here.';}
    catch(e){blocked=true;$('saveNote').textContent='You can still pop and play.';}
  }
  function queueSave(){dirty=true;clearTimeout(saveTimer);saveTimer=setTimeout(save,300);}
  function cancel() {
    if(gesture){const g=gesture;gesture=null;game.hold(g.id,document.activeElement===g.button);try{if(g.button.hasPointerCapture(g.pointerId))g.button.releasePointerCapture(g.pointerId);}catch(e){}}
  }
  const buttons=Array.from({length:4},(_,slot)=>{
    const b=document.createElement('button');b.type='button';b.className='balloon-target';b.dataset.slot=slot;
    b.onpointerdown=e=>{
      if(!e.isPrimary||gesture){cancel();return;}
      if(game.paused||b.disabled)return;
      gesture={pointerId:e.pointerId,id:Number(b.dataset.id),button:b,x:e.clientX,y:e.clientY};
      game.hold(gesture.id,true);
      b.setPointerCapture(e.pointerId);e.preventDefault();
    };
    b.onpointermove=e=>{if(gesture&&gesture.pointerId===e.pointerId&&Math.hypot(e.clientX-gesture.x,e.clientY-gesture.y)>34)cancel();};
    b.onpointerup=e=>{if(!gesture||gesture.pointerId!==e.pointerId)return;const id=gesture.id;cancel();activate(id);e.preventDefault();};
    b.onpointercancel=b.onlostpointercapture=e=>{if(gesture&&e.pointerId===gesture.pointerId)cancel();};
    b.onclick=e=>{if(e.detail===0)activate(Number(b.dataset.id));};
    b.onfocus=()=>game.hold(Number(b.dataset.id),true);
    b.onblur=()=>game.hold(Number(b.dataset.id),gesture?.id===Number(b.dataset.id));
    $('balloons').append(b);return b;
  });
  function controls() {
    $('pauseScreen').hidden=!game.paused;
    $('free').setAttribute('aria-pressed',String(!making&&game.mode==='free'));
    $('makeBalloon').setAttribute('aria-pressed',String(making));$('workshop').hidden=!making;document.querySelector('.play').hidden=making;
    $('challenge').setAttribute('aria-pressed',String(!making&&game.mode==='challenge'));
    for(const id of ['free','challenge','makeBalloon','restart','nextRound'])$(id).disabled=making?workshop.model.paused:game.paused;
    const r=game.round,done=game.mode==='challenge'&&r.done;
    $('roundResult').hidden=!done;$('reaction').hidden=done;$('restart').hidden=done;
    const signature=JSON.stringify([game.mode,r]);
    if(signature!==lastPrompt) {
      lastPrompt=signature;
      if(game.mode==='free') {
        $('promptPicture').innerHTML=A.icon('any');
        $('promptTitle').textContent='Tap a balloon!';$('promptHint').textContent='A tiny pop. A happy kitty.';$('dots').replaceChildren();
      } else {
        const color=r.kind==='color'?r.value:'purple',shape=r.kind==='shape'?r.value:'round';
        $('promptPicture').innerHTML=done?A.icon('challenge'):r.kind==='any'?A.icon('any'):A.icon('balloon',color,shape);
        $('promptTitle').textContent=done?'Lovely little pops!':r.kind==='any'?'Pop any '+r.goal:'Find '+r.value+(r.kind==='shape'?'s':' balloons');
        $('promptHint').textContent=done?'More when you’re ready.':r.kind==='any'?'Each dot is one happy pop.':'Match the picture. Every pop is welcome.';
        $('dots').innerHTML=Array.from({length:r.goal},(_,i)=>'<i class="'+(i<r.progress?'done':'')+'"></i>').join('');
        $('prompt').setAttribute('aria-label',done?'Challenge complete. Another is optional.':$('promptTitle').textContent+'. '+r.progress+' of '+r.goal+' found.');
      }
    }
    $('recordValue').hidden=!recordOpen;$('recordValue').textContent=game.popped.toLocaleString()+' pops · '+game.completed.toLocaleString()+' little challenges';
    $('record').setAttribute('aria-expanded',String(recordOpen));
    for(const b of document.querySelectorAll('[data-balloon-motion]')) {
      b.textContent=calm()?'Calm':'Floating';b.setAttribute('aria-pressed',String(!calm()));
      b.setAttribute('aria-label',calm()?'Calm balloons. Tap to make them float.':'Floating balloons. Tap for calm motion.');
    }
    if(game.mode==='free'&&calm())$('promptHint').textContent='Calm motion · tap ? to change.';
  }
  function render() {
    if(making){workshop.render();return;}
    art.draw(game,effectsCalm(),calm());
    for(const b of game.balloons) {
      const el=buttons[b.slot],p=art.position(b,game.time,calm()),size=art.r*2.35+12;
      el.style.left=p.x+'px';el.style.top=p.y+'px';el.style.width=size+'px';el.style.height=size+'px';
      el.dataset.id=b.id;el.setAttribute('aria-label','Pop the '+b.color+' '+b.shape+' balloon');
      el.hidden=!b.alive;el.disabled=game.paused||!b.alive;el.tabIndex=p.y>0&&p.y<art.h?0:-1;
    }
  }
  function activate(id) {
    const b=game.balloons.find(b=>b.id===id&&b.alive);if(!b)return;
    const result=game.pop(id,art.position(b,game.time,calm()),effectsCalm());if(!result)return;
    KittySFX.play(['click','tap','step'][game.popped%3]);
    const label=['A little pop of happy!','Pip says, “Again!”','That was a lovely pop.'][game.popped%3];
    if(label!==lastReaction){$('reaction').textContent=label;lastReaction=label;}
    for(const event of game.events.splice(0)) {
      if(event==='save')queueSave();
      if(event==='five')award('balloons-five');
      if(event==='challenge') {
        award('balloons-challenge');KittySFX.play('good');
        if(!effectsCalm())KittyCelebrate.celebrate({sound:false,effects:['sparkles'],duration:700,around:$('scene')});
      }
    }
    controls();render();
  }
  const pause=KittyUI.bindPause({button:$('pause'),isPlaying:()=>true,isPaused:()=>making?workshop.model.paused:game.paused,
    pause:()=>{cancel();if(making)workshop.setPaused(true);game.paused=true;previous=0;KittyCelebrate.stop();save();controls();render();},
    resume:()=>{if(making)workshop.setPaused(false);game.paused=making;previous=0;controls();render();}});
  $('resume').onclick=$('resumeMaker').onclick=()=>pause.resume();
  $('makeBalloon').onclick=()=>{cancel();making=true;game.paused=true;workshop.active=true;workshop.setPaused(false);controls();workshop.resize();pause.refresh();};
  for(const [id,mode] of [['free','free'],['challenge','challenge']])$(id).onclick=()=>{
    cancel();if(making){making=false;workshop.active=false;workshop.cancel();game.paused=false;controls();art.resize();game.configureMotion(art.motion());render();pause.refresh();}if(game.setMode(mode)){KittyCelebrate.stop();$('prompt').removeAttribute('aria-label');controls();render();KittySFX.play('tap');}
  };
  $('nextRound').onclick=()=>{cancel();if(game.nextRound()){KittyCelebrate.stop();controls();render();KittySFX.play('tap');}};
  $('restart').onclick=()=>{cancel();if(game.restart()){KittyCelebrate.stop();$('reaction').textContent='Fresh balloons for little paws.';controls();render();KittySFX.play('tap');}};
  $('record').onclick=()=>{recordOpen=!recordOpen;controls();};
  $('help').onclick=()=>{pause.pause();$('helpDialog').showModal();};
  $('helpDialog').addEventListener('close',()=>{$(making?'resumeMaker':'resume').focus({preventScroll:true});});
  document.addEventListener('keydown',e=>{if(!e.repeat&&!$('helpDialog').open&&['p','P','Escape'].includes(e.key)){e.preventDefault();pause.toggle();}});
  window.addEventListener('blur',()=>{cancel();workshop.cancel();});window.addEventListener('pagehide',save);
  document.addEventListener('visibilitychange',()=>{if(document.hidden){cancel();workshop.cancel();save();}});
  for(const b of document.querySelectorAll('[data-balloon-motion]'))b.onclick=()=>{
    cancel();motionOverride=!calm();game.particles=[];game.surprises=[];KittyCelebrate.stop();lastPrompt='';controls();render();
  };
  reduced.addEventListener('change',()=>{motionOverride=null;game.particles=[];game.surprises=[];lastPrompt='';controls();render();});
  new ResizeObserver(()=>{cancel();art.resize();game.configureMotion(art.motion());render();}).observe($('scene'));
  art.onready=render;
  $('freeIcon').innerHTML=A.icon('any');$('challengeIcon').innerHTML=A.icon('challenge');
  $('restartIcon').innerHTML=A.icon('restart');$('helpPicture').innerHTML=A.icon('balloon','blue','star');
  if(loaded.status==='future')$('saveNote').textContent='Your newer record is safe. Play freely.';
  else if(blocked)$('saveNote').textContent='You can still pop and play.';
  controls();render();
  function frame(now) {
    let dt=previous?Math.min(.15,(now-previous)/1000):0;previous=now;
    if(making&&!workshop.model.paused){while(dt>1e-8){const step=Math.min(1/120,dt);workshop.advance(step,effectsCalm());dt-=step;}if(workshop.model.held||workshop.model.phase==='floating'||workshop.model.burst>0)workshop.render();}else if(!making&&!game.paused){
      const replacing=game.balloons.some(b=>!b.alive);
      // Bounded small steps keep flight speed consistent even when drawing is slower.
      while(dt>1e-8){const step=Math.min(1/120,dt);game.advance(step,calm());dt-=step;}
      if(!calm()||replacing)render();
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  // Read-only state for actual browser-interaction checks; no scripted pop/advance hooks.
  window.KittyBalloons={workshop:()=>({...workshop.snapshot(),active:making}),snapshot:()=>({mode:game.mode,paused:game.paused,popped:game.popped,completed:game.completed,
    round:game.round&&{...game.round},time:game.time,particles:game.particles.length,surprises:game.surprises.length,
    gesture:!!gesture,storageBlocked:blocked,calm:calm(),sprites:art.sprites.size,balloons:game.balloons.map(b=>({...b,...art.position(b,game.time,calm())}))})};
})();
