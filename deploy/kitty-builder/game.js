/* Free Build editor, input, local saving, and shared arcade integration. */
(function () {
  'use strict';
  const M=BuilderModel,$=id=>document.getElementById(id),canvas=$('garden');
  const KEY='kittyarcade-kitty-builder-playground-v1';
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let raw=null,storageAvailable=true;
  try {raw=localStorage.getItem(KEY);} catch(e) {storageAvailable=false;}
  const loaded=M.readDesign(raw),editor=new M.Editor(loaded.objects),renderer=new BuilderArt.Renderer(canvas);
  let futureSave=loaded.status==='future',selected='',tool='',sim=null,drag=null,trayDrag=null;
  let dirty=false,saveTimer=0,raf=0,last=0,dialogKind='',onPrimary=null,onSecondary=null,suppressClickUntil=0;
  const pointers=new Set(),view={selected:'',ghost:null,valid:true,reduced:reduced.matches,spark:0,sparkX:0,sparkY:0};
  const params=new URLSearchParams(location.search),manual=params.get('test')==='1'&&params.get('clock')==='manual';
  let cursor={x:320,y:368};
  function sound(name){if(window.KittySFX)KittySFX.play(name);}
  function message(text,error=false){$('message').textContent=text;$('message').dataset.error=String(error);}
  function draw(){view.selected=selected;renderer.draw(editor,sim,view);}
  function award(id) {
    if(!window.KittyStickers)return false;
    const earned=KittyStickers.award(id);
    const toast=$('ka-toast');if(toast&&toast.parentElement!==$('stage'))$('stage').appendChild(toast);
    return earned;
  }
  function saveNow(explicit=false) {
    clearTimeout(saveTimer);
    if(futureSave){
      $('saveStatus').textContent='Newer saved garden kept safe.';
      if(explicit)showDialog('overwrite','Replace the newer garden?','This browser has a garden from a newer version. Saving here replaces that garden.','Save this garden',()=>{
        futureSave=false;saveNow(true);
      },null,null,'Keep the newer save');
      return false;
    }
    try{
      localStorage.setItem(KEY,JSON.stringify(editor.save()));dirty=false;storageAvailable=true;
      $('saveStatus').textContent='Saved in this browser.';
      if(editor.objects.length)award('builder-first-save');
      if(explicit){message('Your playground is saved. Ready for a little adventure?');sound('good');}
      return true;
    }catch(e){
      storageAvailable=false;$('saveStatus').textContent='Saving unavailable. You can still build this visit.';
      if(explicit)message('Your garden is here for this visit. This browser could not save it.',true);
      return false;
    }
  }
  function changed(text='Looking good, little builder!') {
    dirty=true;clearTimeout(saveTimer);saveTimer=setTimeout(()=>saveNow(),450);
    refresh();message(text);draw();
  }
  function refresh(){
    if(!editor.objects.some(p=>p.id===selected))selected='';
    const options=[new Option('Pick a piece','')];
    const counts={};
    for(const p of editor.objects){counts[p.type]=(counts[p.type]||0)+1;options.push(new Option(M.TYPES[p.type].name+' '+counts[p.type],p.id));}
    $('pieceSelect').replaceChildren(...options);$('pieceSelect').value=selected;
    const p=editor.objects.find(p=>p.id===selected);
    $('undo').disabled=!editor.past.length;$('redo').disabled=!editor.future.length;
    $('delete').disabled=!p;$('duplicate').disabled=!p||editor.objects.length>=M.LIMIT;
    $('flip').disabled=!p||!['ramp','slide'].includes(p.type);
    $('pause').disabled=!sim;
    $('editbar').hidden=!!sim;$('tray').hidden=!!sim;$('save').hidden=!!sim;$('new').hidden=!!sim;
    $('modeBadge').textContent=sim?'Kitties at play':'Free Build';document.body.dataset.mode=sim?'play':'build';
    $('play').querySelector('span').textContent=sim?'Back to Build':'Play!';
    $('play').querySelector('use').setAttribute('href',sim?'#i-build':'#i-play');
    canvas.setAttribute('aria-label',sim?'Pip and Mochi exploring your playground':'Playground editor');
    canvas.classList.toggle('placing',!!tool);
    document.querySelectorAll('[data-piece]').forEach(button=>{
      button.setAttribute('aria-pressed',String(button.dataset.piece===tool));button.disabled=editor.objects.length>=M.LIMIT;
    });
    pauseControl.refresh();
  }
  function ghostAt(type,x,y,id) {
    let n=999999998;
    while(!id && editor.objects.some(p=>p.id==='p'+n))n--;
    return M.magnet({id:id||'p'+n,type,x,y,flip:false},editor.objects);
  }
  function ghostError(p) {
    const next=editor.objects.filter(q=>q.id!==p.id).concat(p);
    return M.layoutError(next);
  }
  function preview(p) {view.ghost=p;view.valid=!ghostError(p);draw();}
  function defaultGhost(type) {
    const d=M.TYPES[type];
    for(let y=M.GROUND;y>=72+d.h;y-=M.GRID)for(let x=80;x<=M.W-d.w-16;x+=M.GRID){
      const p=ghostAt(type,x,y);if(!ghostError(p))return p;
    }
    return ghostAt(type,cursor.x-d.w/2,cursor.y+d.h/2);
  }
  function chooseTool(type) {
    if(sim)return;
    if(editor.objects.length>=M.LIMIT){message('Your garden is full. Move or remove a piece to make room.',true);return;}
    tool=tool===type?'':type;selected='';
    if(tool){const p=defaultGhost(tool);cursor={x:p.x+M.dims(p).w/2,y:p.y-M.dims(p).h/2};preview(p);message('Tap the garden to add a '+M.TYPES[type].name.toLowerCase()+'.');}
    else{view.ghost=null;message('Pick a piece, or move one in the garden.');}
    refresh();draw();
  }
  function commitGhost() {
    const p=view.ghost;if(!p)return false;
    const error=ghostError(p);
    if(error){message(error,true);sound('click');view.ghost=null;draw();return false;}
    const exists=editor.objects.some(q=>q.id===p.id);
    const result=exists?{error:editor.move(p.id,p.x,p.y),id:p.id}:editor.add(p.type,p.x,p.y,p.flip);
    if(result.error){message(result.error,true);view.ghost=null;draw();return false;}
    selected=result.id;tool='';view.ghost=null;
    view.sparkX=p.x+M.dims(p).w/2;view.sparkY=p.y-M.dims(p).h/2;
    view.spark=view.reduced?0:1;
    changed('Nice! Move it, flip it, or add another piece.');sound('tap');schedule();return true;
  }
  function selectedAction(action) {
    if(sim||!selected)return;
    view.ghost=null;tool='';
    let error='';
    if(action==='duplicate'){const result=editor.duplicate(selected);error=result.error;if(!error)selected=result.id;}
    if(action==='flip')error=editor.flip(selected);
    if(action==='delete')error=editor.remove(selected);
    if(error){message(action==='delete'?'Move the pieces on top first, then try again.':error,true);draw();return;}
    changed(action==='delete'?'Room for a new idea!':action==='flip'?'The other way around!':'One more for your playground.');sound('click');
    if(action==='delete')canvas.focus({preventScroll:true});
  }
  function history(action) {
    if(sim)return false;
    cancelDrag();tool='';view.ghost=null;
    if(editor[action]()){changed(action==='undo'?'Your last idea is back.':'There it is again!');sound('click');return true;}
    return false;
  }
  function showDialog(kind,title,text,primary,primaryAction,secondary,secondaryAction,cancel) {
    dialogKind=kind;onPrimary=primaryAction;onSecondary=secondaryAction;
    $('dialogTitle').textContent=title;$('dialogText').textContent=text;
    $('dialogPrimary').textContent=primary;
    $('dialogSecondary').textContent=secondary||'';$('dialogSecondary').hidden=!secondary;
    $('dialogCancel').textContent=cancel||'Keep mine';$('dialogCancel').hidden=!cancel;
    $('helpSteps').hidden=kind!=='help';
    if(!$('dialog').open)$('dialog').showModal();
    $('dialogPrimary').focus({preventScroll:true});
  }
  function closeDialog(){if($('dialog').open)$('dialog').close();dialogKind='';}
  $('dialogPrimary').addEventListener('click',()=>{const fn=onPrimary;closeDialog();if(fn)fn();});
  $('dialogSecondary').addEventListener('click',()=>{const fn=onSecondary;closeDialog();if(fn)fn();});
  $('dialogCancel').addEventListener('click',closeDialog);
  $('dialog').addEventListener('cancel',event=>{event.preventDefault();if(sim&&sim.paused)pauseControl.resume();else closeDialog();});
  function startPlay() {
    cancelDrag();tool='';view.ghost=null;view.spark=0;if(dirty)saveNow();
    sim=new M.Simulation(editor.objects);last=0;
    message('Pip is adventurous. Mochi likes to stop and look.');
    refresh();draw();sound('click');canvas.focus({preventScroll:true});schedule();
  }
  function backToBuild() {
    stopFrame();closeDialog();sim=null;view.spark=0;last=0;
    if(window.KittyCelebrate)KittyCelebrate.stop();
    refresh();draw();message('Your pieces are right where you left them. What will you change?');
    canvas.focus({preventScroll:true});sound('click');
  }
  function pause() {
    if(!sim)return;sim.paused=true;stopFrame();view.spark=0;draw();
    if(window.KittyCelebrate)KittyCelebrate.stop();
    if(!document.hidden)showDialog('pause','A little catnap','Your playground and your kitty friends can wait.','Resume',()=>pauseControl.resume(),'Back to Build',backToBuild);
  }
  function resume() {if(!sim)return;sim.paused=false;closeDialog();last=0;canvas.focus({preventScroll:true});refresh();schedule();}
  const pauseControl=KittyUI.bindPause({button:$('pause'),isPlaying:()=>!!sim,isPaused:()=>!!sim&&sim.paused,pause,resume});
  // Keep pause shortcuts out of the piece selector and native dialogs.
  window.__kaSkipPauseKey=true;
  function newGarden() {
    showDialog('new','A new playground?','This replaces your current layout. Undo can bring it back.','Empty garden',()=>replaceGarden([]),
      'Example garden',()=>replaceGarden(M.starter()),'Keep mine');
  }
  function replaceGarden(objects) {
    cancelDrag();selected='';tool='';view.ghost=null;futureSave=false;
    const error=editor.change(objects);if(error){message(error,true);return;}
    changed(objects.length?'Try this little playground. Make it your own!':'A whole garden for your ideas. Pick a piece below.');
    saveNow();canvas.focus({preventScroll:true});
  }
  $('new').addEventListener('click',newGarden);
  $('help').addEventListener('click',()=>{
    const wasPlaying=!!sim&&!sim.paused;if(wasPlaying)pauseControl.pause();
    showDialog('help','Build. Watch. Wonder.','A little playground for big imaginations.',sim?'Back to play':"Let's build!",
      ()=>{if(sim)pauseControl.resume();else canvas.focus({preventScroll:true});});
  });
  $('play').addEventListener('click',()=>sim?backToBuild():startPlay());
  $('save').addEventListener('click',()=>saveNow(true));
  $('undo').addEventListener('click',()=>history('undo'));$('redo').addEventListener('click',()=>history('redo'));
  for(const action of ['flip','duplicate','delete'])$(action).addEventListener('click',()=>selectedAction(action));
  $('pieceSelect').addEventListener('change',()=>{selected=$('pieceSelect').value;tool='';view.ghost=null;refresh();draw();message(selected?'Use the tools, or drag your piece in the garden.':'Pick a piece to move.');});
  function objectAt(p) {
    const objects=editor.objects.slice().reverse();
    const exact=objects.find(q=>{const d=M.dims(q);return p.x>=q.x&&p.x<=q.x+d.w&&p.y<=q.y&&p.y>=q.y-d.h;});
    if(exact)return exact;
    const reach=22/renderer.scale;
    return objects.map(q=>{const d=M.dims(q);return {q,distance:Math.hypot(Math.max(q.x-p.x,0,p.x-q.x-d.w),Math.max(q.y-d.h-p.y,0,p.y-q.y))};})
      .filter(item=>item.distance<=reach).sort((a,b)=>a.distance-b.distance)[0]?.q;
  }
  function inside(p){
    // Tapping the decorative soil below the fixed world still puts a piece safely on the ground.
    const visibleBottom=Math.max(M.H,(renderer.height-renderer.oy)/renderer.scale);
    return p.x>=0&&p.x<=M.W&&p.y>=0&&p.y<=visibleBottom;
  }
  function cancelDrag() {drag=null;trayDrag=null;pointers.clear();view.ghost=null;draw();}
  function canvasDown(event) {
    if(sim||event.button!==0)return;
    pointers.add(event.pointerId);
    if(pointers.size>1){cancelDrag();message('Use one finger to move a piece.');return;}
    if(event.isPrimary===false)return;
    const p=renderer.point(event.clientX,event.clientY);if(!inside(p))return;
    canvas.focus({preventScroll:true});canvas.setPointerCapture(event.pointerId);
    if(tool){
      const d=M.TYPES[tool],ghost=ghostAt(tool,p.x-d.w/2,p.y+d.h/2);
      drag={pointer:event.pointerId,isNew:true,type:tool,startX:event.clientX,startY:event.clientY};preview(ghost);
    }else{
      const object=objectAt(p);selected=object?object.id:'';
      if(object)drag={pointer:event.pointerId,isNew:false,object:M.clone(object),dx:p.x-object.x,dy:p.y-object.y,startX:event.clientX,startY:event.clientY,moved:false};
      refresh();draw();
    }
    event.preventDefault();
  }
  function canvasMove(event) {
    if(sim)return;
    const p=renderer.point(event.clientX,event.clientY);cursor=p;
    if(!drag){
      if(tool&&inside(p)){const d=M.TYPES[tool];preview(ghostAt(tool,p.x-d.w/2,p.y+d.h/2));}
      return;
    }
    if(event.pointerId!==drag.pointer)return;
    if(drag.isNew){const d=M.TYPES[drag.type];preview(ghostAt(drag.type,p.x-d.w/2,p.y+d.h/2));}
    else if(Math.hypot(event.clientX-drag.startX,event.clientY-drag.startY)>5||drag.moved){
      drag.moved=true;const object=drag.object;
      preview(M.magnet({...object,x:p.x-drag.dx,y:p.y-drag.dy},editor.objects));
    }
    event.preventDefault();
  }
  function canvasUp(event) {
    pointers.delete(event.pointerId);
    if(!drag||event.pointerId!==drag.pointer)return;
    const active=drag;drag=null;
    const p=renderer.point(event.clientX,event.clientY);
    if((active.isNew||active.moved)&&inside(p))commitGhost();
    else if(active.isNew||active.moved){view.ghost=null;message('Keep your piece inside the garden.',true);draw();}
    if(canvas.hasPointerCapture(event.pointerId))canvas.releasePointerCapture(event.pointerId);
  }
  canvas.addEventListener('pointerdown',canvasDown);
  canvas.addEventListener('pointermove',canvasMove);
  canvas.addEventListener('pointerup',canvasUp);
  canvas.addEventListener('pointercancel',()=>{cancelDrag();message('Your pieces stayed safe. Try that move again.');});
  canvas.addEventListener('lostpointercapture',()=>{if(drag){cancelDrag();message('Your pieces stayed safe.');}});
  for(const button of document.querySelectorAll('[data-piece]')){
    const type=button.dataset.piece;button.querySelector('.piece-icon').innerHTML=BuilderArt.icon(type);
    button.addEventListener('click',event=>{if(event.detail>0&&performance.now()<suppressClickUntil)return;chooseTool(type);});
    button.addEventListener('pointerdown',event=>{
      if(sim||event.button!==0||event.isPrimary===false)return;
      if(drag||trayDrag){cancelDrag();return;}
      suppressClickUntil=0;
      trayDrag={type,pointer:event.pointerId,startX:event.clientX,startY:event.clientY,moved:false};button.setPointerCapture(event.pointerId);
    });
    button.addEventListener('pointermove',event=>{
      if(!trayDrag||trayDrag.pointer!==event.pointerId)return;
      if(Math.hypot(event.clientX-trayDrag.startX,event.clientY-trayDrag.startY)>6)trayDrag.moved=true;
      if(trayDrag.moved){const p=renderer.point(event.clientX,event.clientY),d=M.TYPES[type];tool=type;preview(ghostAt(type,p.x-d.w/2,p.y+d.h/2));}
    });
    button.addEventListener('pointerup',event=>{
      if(!trayDrag||trayDrag.pointer!==event.pointerId)return;
      const moved=trayDrag.moved;trayDrag=null;
      if(moved){suppressClickUntil=performance.now()+300;const p=renderer.point(event.clientX,event.clientY);if(inside(p))commitGhost();else{tool='';view.ghost=null;draw();}refresh();}
      if(button.hasPointerCapture(event.pointerId))button.releasePointerCapture(event.pointerId);
    });
    button.addEventListener('pointercancel',cancelDrag);
    button.addEventListener('lostpointercapture',()=>{if(trayDrag){trayDrag=null;view.ghost=null;draw();}});
  }
  document.addEventListener('keydown',event=>{
    const typing=event.target.matches('input,textarea,select,[contenteditable=true]');
    if(typing)return;
    if(event.repeat&&['p','P','Escape'].includes(event.key))return;
    if($('dialog').open){
      if(event.key==='Escape'){event.preventDefault();if(sim&&sim.paused)pauseControl.resume();else closeDialog();}
      else if(!event.repeat && (event.key==='p'||event.key==='P') && sim&&sim.paused){event.preventDefault();pauseControl.resume();}
      return;
    }
    if(event.repeat && ['p','P','Escape','Enter',' '].includes(event.key))return;
    if(['p','P'].includes(event.key)&&sim){event.preventDefault();pauseControl.toggle();return;}
    if(event.key==='Escape'){event.preventDefault();if(sim)pauseControl.pause();else{cancelDrag();tool='';refresh();draw();message('Pick a piece, or press Play!');}return;}
    if(sim)return;
    if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='z'){event.preventDefault();history(event.shiftKey?'redo':'undo');return;}
    if(event.target!==canvas)return;
    const movements={ArrowLeft:[-M.GRID,0],ArrowRight:[M.GRID,0],ArrowUp:[0,-M.GRID],ArrowDown:[0,M.GRID]};
    if(movements[event.key]){
      event.preventDefault();const [dx,dy]=movements[event.key];
      if(tool&&view.ghost)preview({...view.ghost,x:view.ghost.x+dx,y:view.ghost.y+dy});
      else if(selected){const p=editor.objects.find(p=>p.id===selected),error=editor.move(selected,p.x+dx,p.y+dy);if(error)message(error,true);else changed('A little move. A new idea!');}
    }else if((event.key==='Enter'||event.key===' ')&&tool){event.preventDefault();commitGhost();}
    else if(event.key.toLowerCase()==='f'){event.preventDefault();selectedAction('flip');}
    else if(event.key.toLowerCase()==='d'){event.preventDefault();selectedAction('duplicate');}
    else if(event.key==='Delete'||event.key==='Backspace'){event.preventDefault();selectedAction('delete');}
  });
  function stopFrame(){if(raf)cancelAnimationFrame(raf);raf=0;last=0;}
  function events() {
    if(!sim)return;
    for(const event of sim.drain()){
      const cat=sim.cats.find(cat=>cat.id===event.cat),name=cat?.name||'Your kitty';
      const labels={ramp:' found a way up!',bridge:' crossed the bridge!',slide:' is taking the slide!',bounce:' found the bouncy spot!',nudge:' found a new toy!',celebrate:' did a happy little dance!'};
      message(name+(labels[event.type]||' is exploring.'));
      if(event.type==='bounce'){award('builder-bouncy');sound('good');}
      else sound(event.type==='slide'?'sparkle':'step');
    }
  }
  function frame(now) {
    raf=0;const dt=last?Math.min(.1,(now-last)/1000):0;last=now;
    if(sim&&!sim.paused&&!manual){sim.advance(dt);events();}
    view.spark=Math.max(0,view.spark-dt*2);draw();
    if((sim&&!sim.paused&&!manual)||view.spark>0)schedule();else last=0;
  }
  function schedule(){if(!raf)raf=requestAnimationFrame(frame);}
  function resize(){renderer.resize();draw();}
  new ResizeObserver(resize).observe($('stage'));
  reduced.addEventListener('change',()=>{view.reduced=reduced.matches;draw();});
  window.addEventListener('pagehide',()=>{if(dirty)saveNow();if(sim)sim.paused=true;stopFrame();});
  function showPausedReturn(){
    if(sim&&sim.paused&&!$('dialog').open&&!document.hidden)pause();
    pauseControl.refresh();
  }
  window.addEventListener('pageshow',()=>{resize();showPausedReturn();});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)showPausedReturn();});
  if(!storageAvailable)$('saveStatus').textContent='Saving unavailable. Build for this visit.';
  else if(futureSave)$('saveStatus').textContent='Newer saved garden kept safe.';
  else if(['invalid','recovered'].includes(loaded.status))message(loaded.status==='recovered'?'Your saved garden opened. Unsafe pieces were left out.':'That saved garden could not open. Try this example, or start a new one.',true);
  else if(loaded.status==='loaded')$('saveStatus').textContent='Your saved playground is back.';
  refresh();resize();
  if(params.get('test')==='1'){
    window.__kittyBuilder={
      design:()=>editor.save(),snapshot:()=>sim?sim.snapshot():null,
      screen:(x,y)=>renderer.screen(x,y),state:()=>({mode:sim?'play':'build',selected,tool,ghost:M.clone(view.ghost),paused:!!sim&&sim.paused,history:editor.past.length,future:editor.future.length,storageAvailable,futureSave,reduced:view.reduced}),
      advance:seconds=>{if(!sim)return;for(let left=Math.min(Math.max(0,seconds),120);left>1e-8;left-=1/60)sim.advance(Math.min(left,1/60));events();draw();},
      load:objects=>{if(sim)return 'Return to Build first.';const error=editor.change(objects);if(!error){selected='';tool='';view.ghost=null;changed('Your test playground is ready.');}return error;},
      key:KEY
    };
  }
})();
