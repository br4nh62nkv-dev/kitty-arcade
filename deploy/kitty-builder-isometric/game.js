(function(){
  'use strict';
  const M=IsoBuilder,$=id=>document.getElementById(id),KEY='kittyarcade-kitty-builder-isometric-v1';
  let raw=null,storageBlocked=false;
  try{raw=localStorage.getItem(KEY);}catch(e){storageBlocked=true;}
  const loaded=M.read(raw),editor=new M.Editor(loaded.objects),art=new IsoArt.Renderer($('garden'));
  let selected='',tool='',rotation=0,sim=null,ghost=null,gesture=null,dirty=false,future=loaded.status==='future',prior=0,graph,path;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const say=text=>{$('hint').textContent=text;};
  const sound=name=>KittySFX.play(name);
  function recompute(){graph=M.buildGraph(editor.objects);const high=M.lookout(graph);path=high?M.route(graph,M.startId(),high):[];}
  function paint(){art.draw(editor.objects,sim,{selected,ghost,valid:ghost?!errorFor(ghost):true,graph,path:sim?null:path,reduced:reduced.matches});}
  function refresh(){
    if(selected&&!editor.objects.some(p=>p.id===selected))selected='';
    $('pieces').replaceChildren(new Option('Choose a piece in the garden',''),...editor.objects.map(p=>new Option(M.TYPES[p.type].name+' · '+(p.x+1)+', '+(p.y+1),p.id)));
    $('pieces').value=selected;
    for(const b of document.querySelectorAll('[data-piece]')){b.setAttribute('aria-pressed',String(b.dataset.piece===tool));b.disabled=!!sim;}
    $('select').setAttribute('aria-pressed',String(!tool));
    $('turn').disabled=!!sim||(!selected&&!tool);$('remove').disabled=!!sim||!selected;
    $('turn').innerHTML=tool?'Turn <svg viewBox="0 0 24 24" aria-hidden="true" style="transform:rotate('+(rotation*90+45)+'deg)"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>':'Turn';
    $('undo').disabled=!!sim||!editor.past.length;$('redo').disabled=!!sim||!editor.future.length;
    for(const id of ['pieces','save','new','select'])$(id).disabled=!!sim;
    $('play').textContent=sim?'Back to building':'Let Pip play';$('pause').hidden=!sim;
    document.body.classList.toggle('playing',!!sim);$('stageLabel').textContent=sim?'PIP’S GARDEN ADVENTURE':'BUILD & EXPLORE';
    $('paused').hidden=!sim?.paused;
    $('toolNote').textContent=tool==='bridge'?'Build two blocks with two empty diamonds between them. Turn the bridge to fit.':tool==='ramp'?'The striped slope climbs from grass to a block. Turn changes its uphill direction.':tool==='block'?'Tap an empty diamond to add a colorful block.':'Tap a piece to pick it up. Drag it to a new diamond.';
    recompute();paint();
  }
  function changed(error,message){
    ghost=null;
    if(error){say(error);sound('tap');paint();return false;}
    dirty=true;$('saveState').textContent='Garden changed. Tap Save garden to keep it.';say(message||'Lovely! Let Pip try it.');sound('click');refresh();return true;
  }
  function errorFor(p){return M.validate(editor.objects.filter(o=>o.id!==p.id).concat(p));}
  function choose(type){tool=type;selected='';ghost=null;say(type?'Tap an empty diamond to place a '+type+'.':'Tap a piece to pick it up.');refresh();}
  function candidate(cell){return tool?{id:'i99999999',type:tool,x:cell.x,y:cell.y,rot:rotation}:{...editor.objects.find(p=>p.id===selected),x:cell.x,y:cell.y};}
  function commit(p){
    if(!p?.type)return;
    if(tool){const result=editor.place(tool,p.x,p.y,p.rot);changed(result.error,'A '+tool+' for Pip!');}
    else changed(editor.move(p.id,p.x,p.y),'Piece moved. The garden is ready to try!');
  }
  for(const b of document.querySelectorAll('[data-piece]')){b.querySelector('.icon').innerHTML=IsoArt.icon(b.dataset.piece);b.onclick=()=>choose(b.dataset.piece);}
  $('select').onclick=()=>choose('');
  $('pieces').onchange=()=>{selected=$('pieces').value;tool='';ghost=null;say(selected?'Drag this piece, or use the arrow keys to move it.':'Tap a piece to pick it up.');refresh();};
  $('turn').onclick=()=>{if(tool){rotation=(rotation+1)%4;say('Turned! Tap a diamond to place it.');refresh();}else if(selected)changed(editor.turn(selected),'Piece turned.');};
  $('remove').onclick=()=>{if(selected)changed(editor.remove(selected),'Piece put away. You can use Undo.');};
  $('undo').onclick=()=>{if(editor.undo())changed('','Undone.');};$('redo').onclick=()=>{if(editor.redo())changed('','Back again!');};
  function save(){
    try{localStorage.setItem(KEY,JSON.stringify(editor.save()));dirty=false;future=false;storageBlocked=false;$('saveState').textContent='Garden saved in this browser.';say('Your little garden is saved.');sound('good');}
    catch(e){storageBlocked=true;$('saveState').textContent='This browser could not save. You can still build and play.';}
  }
  function openDialog(title,text,kind){
    if(sim)pause.pause();cancelGesture();$('dialogTitle').textContent=title;$('dialogText').textContent=text;
    $('newChoices').hidden=kind!=='new';$('confirm').hidden=kind!=='future';$('dialog').showModal();
  }
  $('save').onclick=()=>{if(future)openDialog('Replace a newer experiment?','This browser has a garden saved by a newer version. Replace only that isometric experiment with this garden? Other games and creations stay safe.','future');else save();};
  $('confirm').onclick=()=>{save();$('dialog').close();};
  $('new').onclick=()=>openDialog('A fresh little garden?','Choose an empty garden or the bridge example. Your current edits can be restored with Undo. The saved garden changes only when you tap Save garden.','new');
  $('empty').onclick=()=>{changed(editor.change([]),'An empty garden, ready for your ideas.');$('dialog').close();};
  $('example').onclick=()=>{changed(editor.change(M.example()),'Try the ramp and bridge with Pip!');$('dialog').close();};
  $('help').onclick=()=>openDialog('Let’s build with Pip!','Choose a toy, then tap a grass diamond. Choose Move to drag pieces.\n\nRamps climb one block high. Bridges span two diamonds and need a block at each end. Golden dots show a path to a lookout. Pip also visits the flower patch!\n\nKeyboard: pick a piece from the list, then use arrow keys to move across the grid. R turns. Delete puts away. Ctrl / Command + Z undoes. P pauses.\n\nThis small 2.5D experiment has a fixed camera and its own saved garden.','help');
  const pause=KittyUI.bindPause({button:$('pause'),isPlaying:()=>!!sim,isPaused:()=>!!sim?.paused,pause:()=>{sim.paused=true;prior=0;refresh();},resume:()=>{sim.paused=false;prior=0;refresh();}});
  window.__kaSkipPauseKey=true;
  $('play').onclick=()=>{
    cancelGesture();if(sim){sim=null;say('Welcome back! Build something new for Pip.');}else{sim=new M.Simulation(editor.objects);say('Off we go! Pip is exploring your garden.');sound('good');}
    prior=0;refresh();pause.refresh();resize();
  };
  function cancelGesture(){gesture=null;ghost=null;paint();}
  $('garden').addEventListener('pointerdown',e=>{
    if(sim)return;
    if(gesture||!e.isPrimary){cancelGesture();return;}
    const hit=art.pick(e.clientX,e.clientY),cell=hit?.cell||art.cell(e.clientX,e.clientY);
    if(!tool){selected=hit?.id||selected;refresh();}
    gesture={pointer:e.pointerId,startX:e.clientX,startY:e.clientY,hit,cell,ground:art.cell(e.clientX,e.clientY),moved:false};
    $('garden').setPointerCapture(e.pointerId);$('garden').focus({preventScroll:true});
    if(tool){ghost=candidate(cell);paint();}e.preventDefault();
  });
  $('garden').addEventListener('pointermove',e=>{
    if(!gesture||e.pointerId!==gesture.pointer)return;
    if(Math.hypot(e.clientX-gesture.startX,e.clientY-gesture.startY)>7)gesture.moved=true;
    if(!tool&&!gesture.moved)return;
    let cell=art.cell(e.clientX,e.clientY);
    if(!tool&&gesture.hit){
      const piece=editor.objects.find(p=>p.id===selected);
      cell={x:piece.x+cell.x-gesture.ground.x,y:piece.y+cell.y-gesture.ground.y};
    }
    ghost=candidate(cell);paint();
  });
  $('garden').addEventListener('pointerup',e=>{
    if(!gesture||e.pointerId!==gesture.pointer)return;
    const g=gesture;gesture=null;
    if(tool)commit(ghost||candidate(g.cell));
    else if(g.moved&&ghost)commit(ghost);
    else if(!g.hit&&selected)commit(candidate(g.cell));
    else{say(selected?'Picked up! Drag this piece, or use Turn.':'Choose a toy from your toy box.');refresh();}
    ghost=null;paint();
  });
  $('garden').addEventListener('pointercancel',cancelGesture);$('garden').addEventListener('lostpointercapture',()=>{if(gesture)cancelGesture();});
  document.addEventListener('keydown',e=>{
    if(e.target.closest('input,select,dialog')||e.repeat)return;
    if(sim){if(['p','P','Escape'].includes(e.key)){e.preventDefault();pause.toggle();}return;}
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();(e.shiftKey?$('redo'):$('undo')).click();return;}
    if(['r','R','f','F'].includes(e.key)){e.preventDefault();$('turn').click();return;}
    if(['Backspace','Delete'].includes(e.key)){e.preventDefault();$('remove').click();return;}
    const dirs={ArrowRight:[1,0],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowUp:[0,-1]},d=dirs[e.key],p=editor.objects.find(o=>o.id===selected);
    if(d&&p){e.preventDefault();changed(editor.move(p.id,p.x+d[0],p.y+d[1]),'Piece moved.');}
  });
  function resize(){cancelGesture();art.resize();paint();}
  new ResizeObserver(resize).observe($('garden'));
  window.addEventListener('blur',cancelGesture);document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelGesture();});
  function frame(now){
    if(sim&&!sim.paused){sim.advance(prior?(now-prior)/1000:0);for(const event of sim.drain()){
      const messages={ramp:'Up the ramp! Pip can climb.',bridge:'Across the bridge! Nice building.',lookout:'What a lovely view from up here!',flower:'Pip found the flowers!',blocked:'Pip is waiting. Add a connected path to explore.'};
      say(messages[event.type]);sound(event.type==='blocked'?'tap':'sparkle');
    }paint();}prior=now;requestAnimationFrame(frame);
  }
  if(storageBlocked)$('saveState').textContent='Saving is unavailable here. You can still build and play.';
  else if(loaded.status==='loaded')$('saveState').textContent='Your saved experiment is ready.';
  else if(future)$('saveState').textContent='A newer saved experiment is protected. This is an example.';
  else if(loaded.status==='invalid')$('saveState').textContent='The saved experiment could not be read. Here is a fresh example.';
  art.resize();refresh();requestAnimationFrame(frame);
  // Read-only inspection for reproducible browser checks; no mutation of shared game progress.
  window.KittyIsometric={snapshot:()=>({objects:M.clone(editor.objects),selected,tool,rotation,dirty,storageBlocked,simulation:sim?.snapshot()||null,ghost:ghost?M.clone(ghost):null}),screen:(x,y,z)=>art.screen(x,y,z),cell:(x,y)=>art.cell(x,y),pick:(x,y)=>art.pick(x,y)};
})();
