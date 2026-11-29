(function(){
  'use strict';
  const M=IsoBuilder,$=id=>document.getElementById(id),KEY='kittyarcade-kitty-builder-isometric-v1',BACKUP='kittyarcade-kitty-builder-isometric-backup-v1',BACKUP2='kittyarcade-kitty-builder-isometric-backup-v2',BACKUP3='kittyarcade-kitty-builder-isometric-backup-v3',BACKUP4='kittyarcade-kitty-builder-isometric-backup-v4';
  let raw=null,storageBlocked=false;
  try{raw=localStorage.getItem(KEY);}catch(e){storageBlocked=true;}
  const RECOVERY='kittyarcade-kitty-builder-isometric-recovery-v1',loaded=M.read(raw);
  let recovered=null,recoveryProtected=false,recoveryTimer=0,lastPaint=0;
  function readRecovery(text){
    if(typeof text!=='string'||text.length>150000)return null;
    try{
      const draft=JSON.parse(text),garden=M.read(JSON.stringify(draft?.garden));
      if(draft?.version!==1||(draft.base!==null&&typeof draft.base!=='string')||garden.status!=='loaded'||garden.version!==M.VERSION||!Array.isArray(draft.garden.objects)||garden.objects.length!==draft.garden.objects.length)return null;
      return {base:draft.base,objects:garden.objects};
    }catch(e){return null;}
  }
  function forgetRecovery(base){
    try{const draft=readRecovery(localStorage.getItem(RECOVERY));if(draft&&draft.base===base)localStorage.removeItem(RECOVERY);}catch(e){}
  }
  try{
    const text=localStorage.getItem(RECOVERY),draft=readRecovery(text);recoveryProtected=text!==null&&!draft;
    if(draft&&draft.base===raw&&loaded.status!=='future')recovered=draft.objects;
  }catch(e){}
  let editor=new M.Editor(recovered||(loaded.status==='new'?M.playgroundExample():loaded.objects));const art=new IsoArt.Renderer($('garden'));
  let mission=null,freeGarden=null,ideas=null;
  const missionStar=document.createElement('span');missionStar.className='mission-star';missionStar.hidden=true;missionStar.setAttribute('aria-hidden','true');missionStar.innerHTML='<svg viewBox="0 0 40 48"><path d="M20 46V25" stroke="#a17457" stroke-width="3"/><path d="m20 2 5 10 11 2-8 8 2 11-10-5-10 5 2-11-8-8 11-2z" fill="#ffcf5b" stroke="#fff9dc" stroke-width="3"/><path d="m15 14 3-6" stroke="#fff3b9" stroke-width="3" stroke-linecap="round"/></svg>';document.querySelector('.stage').appendChild(missionStar);
  let selected='',tool='',rotation=0,stairsStories=3,level=0,allFloors=true,sim=null,ghost=null,gesture=null,looking=false,following=false,legacyBackup=null,expansionBackup=null,stairsBackup=null,playgroundBackup=null,dirty=!!recovered,future=loaded.status==='future',prior=0,graph,path;
  try{const backup=M.read(localStorage.getItem(BACKUP));if(backup.status==='loaded'&&backup.legacy)legacyBackup=backup.objects;}catch(e){}
  try{const backup=M.read(localStorage.getItem(BACKUP2));if(backup.status==='loaded'&&backup.version===2)expansionBackup=backup.objects;}catch(e){}
  try{const backup=M.read(localStorage.getItem(BACKUP3));if(backup.status==='loaded'&&backup.version===3)stairsBackup=backup.objects;}catch(e){}
  try{const backup=M.read(localStorage.getItem(BACKUP4));if(backup.status==='loaded'&&backup.version===4)playgroundBackup=backup.objects;}catch(e){}
  let gardenAlbum=null;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const compactEditor=matchMedia('(max-width:760px) and (orientation:portrait)');
  function layoutEditor(){
    const compact=compactEditor.matches&&!sim,playParent=compact?$('playChoices'):document.querySelector('.playbar'),nav=document.querySelector('.version-nav'),link=$('originalBuilder');
    document.body.classList.toggle('compact-editor',compact);
    const choices=$('playChoices'),edits=document.querySelector('.edit-actions'),random=$('randomHunt');
    if(compact){if(choices.nextElementSibling!==edits)edits.before(choices);if(random.parentElement!==choices)choices.appendChild(random);}
    else{if(edits.nextElementSibling!==choices)edits.after(choices);if(random.parentElement!==choices.parentElement)choices.after(random);}
    if($('play').parentElement!==playParent)playParent.insertBefore($('play'),compact?$('hunt'):$('pause'));
    const linkParent=compact?document.querySelector('.save-row'):nav;if(link.parentElement!==linkParent)linkParent.appendChild(link);
    link.textContent=compact?'Original Builder':'Play original Builder';nav.hidden=compact;
    if($('pieces').options[0])$('pieces').options[0].textContent=compact?'Placed piece':'Select a placed piece';
  }
  const say=text=>{$('hint').textContent=text;};
  const sound=name=>KittySFX.play(name);
  function errorFor(p){const objects=M.previewObjects(editor.objects,p);return mission?BuilderMissions.validate(mission.id,objects):M.validate(objects);}
  function yarnMode(){return tool==='yarn'||(ghost||editor.objects.find(p=>p.id===selected))?.type==='yarn';}
  function hasDraft(){
    if(!ghost)return false;
    return JSON.stringify(ghost)!==JSON.stringify(editor.objects.find(p=>p.id===ghost.id));
  }
  function recompute(){graph=M.buildGraph(editor.objects);const high=M.lookout(graph);path=high?M.route(graph,M.startId(),high):[];}
  function soloName(){return sim?.kind==='mission'&&sim.kitty==='mochi'?'Mochi':'Pip';}
  function cameraTarget(){return sim?.kind==='together'?sim.cameraTarget():sim?.cat;}
  function groupZoom(){
    if(sim?.kind!=='together'||sim.focus!=='both')return art.camera.zoom;
    const [a,b]=sim.cats.map(c=>({...M.toView(c.x,c.y,art.camera.turn),z:c.z})),scale=art.scale/art.camera.zoom;
    const width=Math.abs(a.x-a.y-b.x+b.y)*40+140,height=Math.abs((a.x+a.y-b.x-b.y)*20-(a.z-b.z)*52)+160;
    return Math.max(1,Math.min(3.5,art.width*.82/(width*scale),art.height*.78/(height*scale)));
  }
  function findKitties(){const target=cameraTarget();if(target)art.focus(target.x,target.y,target.z,sim.kind==='together'?groupZoom():Math.max(2,art.camera.zoom));}
  function friendSticker(id='builder-bouncy'){
    // The shared awarder owns the catalog/format. Do not feed it unreadable or newer-shaped bytes.
    try{
      const raw=localStorage.getItem('kittyarcade-stickers');
      if(raw!==null){
        if(raw.length>100000)return;
        const record=JSON.parse(raw);
        if(!record||typeof record!=='object'||Array.isArray(record)||Object.values(record).some(p=>!p||typeof p!=='object'||!Number.isFinite(p.at)||typeof p.title!=='string'))return;
      }
      window.KittyStickers?.award(id);
      const toast=$('ka-toast');if(toast&&toast.parentElement!==document.querySelector('.stage'))document.querySelector('.stage').appendChild(toast);
    }catch(e){}
  }
  function updateFriends(){
    if(sim?.kind!=='together')return;
    const key=[sim.focus,sim.mode,sim.phase,sim.round,sim.paused].join(':');if($('friendsBar').dataset.state===key)return;$('friendsBar').dataset.state=key;
    for(const b of document.querySelectorAll('[data-team-focus]'))b.setAttribute('aria-pressed',String(b.dataset.teamFocus===sim.focus));
    $('rollYarn').textContent=sim.phase==='finished'?'Roll again':'Roll yarn';$('rollYarn').disabled=sim.paused||(sim.mode==='yarn'&&sim.phase!=='finished');$('exploreTogether').disabled=sim.paused||sim.mode==='explore';
    $('friendsStatus').textContent=sim.mode==='explore'?'Exploring together':sim.phase==='settling'?'Finishing this turn…':sim.phase==='gathering'?'Finding a place to roll':sim.phase==='finished'||sim.phase==='celebrating'?'Lovely sharing!':'Yarn passes '+sim.round+' / 6';
  }
  function paint(){art.draw(editor.objects,sim,{selected,ghost,level,allFloors,support:ghost?M.supportPoints(editor.objects.filter(o=>o.id!==ghost.id),ghost):null,valid:ghost?!errorFor(ghost):true,graph,path:sim?.kind==='hunt'&&sim.guided?sim.path.slice(sim.index):sim||ghost?null:path,reduced:reduced.matches});paintMissionGoal();}
  function paintMissionGoal(){
    missionStar.hidden=!mission;if(!mission)return;const t=BuilderMissions.get(mission.id).target,q=art.project(t.x,t.y,t.z);missionStar.style.left=q.x+'px';missionStar.style.top=(q.y-8)+'px';missionStar.hidden=q.x<18||q.x>art.width-18||q.y<50||q.y>art.height;
  }
  function controls(){
    layoutEditor();
    const pending=hasDraft();
    gardenAlbum?.sync(!!sim||pending||!!mission);
    $('placement').hidden=!ghost||!!sim||looking;
    $('cancel').hidden=!ghost||!!sim||looking;
    $('place').disabled=!ghost||!!errorFor(ghost);
    $('place').textContent=tool?'Place':'Done';
    document.body.classList.toggle('drafting',!!ghost);
    const yarn=yarnMode();
    $('floorLabel').textContent=tool==='stairs'?'Stairs height':yarn?'Yarn floor':'Build story';document.querySelector('.floor-controls').setAttribute('aria-label',$('floorLabel').textContent);
    for(const b of document.querySelectorAll('[data-level]')){const n=Number(b.dataset.level);b.textContent=yarn?(n?String(n):'Grass'):String(n+1);b.setAttribute('aria-pressed',String(n===(tool==='stairs'?stairsStories-1:level)));b.setAttribute('aria-label',tool==='stairs'?'Stairs '+(n+1)+' '+(n?'stories':'story'):yarn?(n?'Yarn on roof '+n:'Yarn on grass'):'Build story '+(n+1));b.disabled=!!sim;}
    $('yarnRoof3').hidden=!yarn;$('yarnRoof3').setAttribute('aria-pressed',String(yarn&&level===3));$('yarnRoof3').disabled=!!sim;
    $('allFloors').hidden=yarn;$('allFloors').setAttribute('aria-pressed',String(allFloors));$('allFloors').disabled=!!sim;
    $('together').disabled=!!sim||pending;$('save').disabled=!!sim||pending;$('play').disabled=!sim&&pending;$('hunt').disabled=!!sim||pending;$('randomHunt').disabled=!!sim||pending;
    const custom=editor.objects.some(p=>p.type==='yarn');$('playChoices').classList.toggle('has-custom',custom);$('randomHunt').hidden=!custom||!!sim;$('hunt').textContent=custom?'Play my hunt':'Find the yarn';
    document.body.classList.toggle('together',sim?.kind==='together');$('friendsBar').hidden=sim?.kind!=='together';if(sim?.kind==='together')updateFriends();
    document.body.classList.toggle('hunting',sim?.kind==='hunt');$('huntbar').hidden=sim?.kind!=='hunt';
    if(sim?.kind==='hunt')updateHunt();
    $('zoomOut').disabled=art.camera.zoom<=1.001;$('zoomIn').disabled=art.camera.zoom>=3.999;
    $('focus').setAttribute('aria-pressed',String(!!sim&&following));$('focusLabel').textContent=sim?(sim.kind==='together'?(sim.focus==='both'?'Both':sim.focus==='mochi'?'Mochi':'Pip'):soloName()):ghost||selected?'Piece':'Gate';
    $('focus').setAttribute('aria-label',sim?(following?'Stop following '+(sim.kind==='together'?'the kitties':soloName()):'Find and follow '+(sim.kind==='together'?'the kitties':soloName())):ghost||selected?'Find selected piece':'Find the kitty gate');
    $('look').setAttribute('aria-pressed',String(looking));document.body.classList.toggle('looking',looking);
    $('stageLabel').textContent=looking?'LOOK MODE · DRAG TO EXPLORE':sim?(sim.kind==='together'?'PIP & MOCHI · PLAY TOGETHER':sim.kind==='hunt'?'PIP’S YARN HUNT':'PIP’S GARDEN ADVENTURE'):ghost?(ghost.type!=='yarn'&&M.base(ghost)>=M.STORIES?'THREE STORIES MAX':(ghost.type==='yarn'?(ghost.z?'ROOF '+ghost.z:'GRASS'):'STORY '+(M.base(ghost)+1))+' · PREVIEW'):!allFloors?'STORY '+(level+1)+' · HIGHER PIECES FADE':'BUILD & EXPLORE';
    const active=ghost||editor.objects.find(p=>p.id===selected);
    $('turn').disabled=!!sim||!active||!M.TYPES[active.type].turnable;
    if(mission){
      for(const id of ['save','new','gardens'])$(id).disabled=true;
      $('hunt').disabled=true;$('together').disabled=true;$('randomHunt').disabled=true;
      $('play').textContent=sim?'Back to idea':'Try with '+(mission.kitty==='mochi'?'Mochi':'Pip');
      $('stageLabel').textContent=sim?(sim.completed?'LOVELY BUILDING!':'TRY YOUR CREATION'):BuilderMissions.get(mission.id).title.toUpperCase();
    }
    $('buildIdeas').disabled=!!sim;
    for(const b of document.querySelectorAll('[data-piece]'))b.hidden=!!mission&&!BuilderMissions.get(mission.id).spots.some(p=>p.type===b.dataset.piece);
    ideas?.sync(mission,sim);
    $('turn').innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 10a7 7 0 1 0-1 8M19 4v6h-6"/></svg><span>Turn piece</span>';
  }
  function refresh(){
    if(selected&&!editor.objects.some(p=>p.id===selected))selected='';
    $('pieces').replaceChildren(new Option('Select a placed piece',''),...editor.objects.filter(p=>!mission||!BuilderMissions.get(mission.id).parts.some(q=>q.id===p.id)).map(p=>new Option(M.TYPES[p.type].name+' · '+(p.type==='yarn'?(p.z?'Roof '+p.z:'Grass'):'Story '+(M.base(p)+1))+' · '+(p.x+1)+', '+(p.y+1),p.id)));
    $('pieces').value=selected;
    for(const b of document.querySelectorAll('[data-piece]')){b.setAttribute('aria-pressed',String(b.dataset.piece===tool));b.disabled=!!sim;}
    $('select').setAttribute('aria-pressed',String(!tool));
    $('turn').disabled=!!sim||(!selected&&!tool);$('remove').disabled=!!sim||!selected;
    $('undo').disabled=!!sim||!editor.past.length;$('redo').disabled=!!sim||!editor.future.length;
    for(const id of ['pieces','new','select'])$(id).disabled=!!sim;
    $('play').textContent=sim?'Back to building':'Let Pip play';$('pause').hidden=!sim;
    document.body.classList.toggle('playing',!!sim);$('paused').hidden=!sim?.paused;
    for(const selector of ['.tools','.palette','.floor-controls'])document.querySelector(selector).hidden=!!sim;
    const active=ghost||editor.objects.find(p=>p.id===selected),type=tool||active?.type;
    $('toolNote').textContent=type==='yarn'?'Place up to three yarn balls on grass or a flat roof. Play my hunt follows your trail. Surprise hunt keeps the random game.':type==='stairs'?'Choose stairs height 1, 2, or 3. Preview, then Place. Each ramp and block can be edited later.':type==='slide'?'Climb the ladder, then slide down! The arrow shows the ride. Leave both landings clear.':type==='trampoline'?'A trampoline for Pip! Leave room above for a bounce.':M.isBridge({type})?'The dots mark the bridge ends. Put a block or platform just beyond each end.':type==='ramp'?'Paw = low end. Flag = high end. Pip climbs along the arrow. Turn piece changes the slope.':type==='platform'?'A big raised deck! Ramps reach the top. Kitties can walk underneath.':type==='tree'?'Plant a shady tree. Pip walks around its marked patch.':type==='flowers'?'A colorful flower bed. Pip can walk through it.':type==='block'?'Blocks look the same from every side. Use the arrows to aim, then Place.':'Tap a piece to preview a move. Arrows help you aim. Done confirms it.';
    controls();recompute();
    const rect=$('garden').getBoundingClientRect();
    if(Math.abs(rect.width-art.width)>.5||Math.abs(rect.height-art.height)>.5){
      art.resize();
      if(ghost&&!looking)focusPiece(ghost,art.camera.zoom);
    }
    paint();
  }
  function changed(error,message,before){
    if(error){say(error);sound('tap');refresh();return false;}
    ghost=null;
    if(before!==undefined&&before===JSON.stringify(editor.objects)){say('All set!');refresh();return true;}
    if(mission){dirty=true;say(message||'Lovely! Let your kitty try it.');sound('click');refresh();return true;}
    dirty=true;$('saveState').textContent=future?'Your newer saved garden stays protected. Save asks before replacing it.':'Keeping a recovery copy of your edits…';
    clearTimeout(recoveryTimer);recoveryTimer=setTimeout(keepRecovery,400);
    say(message||'Lovely! Let Pip try it.');sound('click');refresh();return true;
  }
  function candidate(cell){
    let id=99999999;while(editor.objects.some(p=>p.id==='i'+id))id--;
    return tool?{id:'i'+id,type:tool,x:cell.x,y:cell.y,rot:rotation,z:level,...(tool==='stairs'?{stories:stairsStories}:{})}:{...(ghost?.id===selected?ghost:editor.objects.find(p=>p.id===selected)),x:cell.x,y:cell.y};
  }
  function previewMessage(){say(ghost?(errorFor(ghost)||(ghost.type==='yarn'?(ghost.z?'Yarn on roof '+ghost.z+'. ':'Yarn on grass. '):ghost.type==='stairs'?'A complete staircase! ':M.base(ghost)>0?'Supported on story '+(M.base(ghost)+1)+'. ':'')+(ghost.type==='ramp'?'Paw to flag is uphill. ':M.isBridge(ghost)?'Dots show both ends. ':'')+'Adjust, then '+(tool?'Place.':'Done.')):'Choose a toy or tap a piece.');}
  function focusPiece(p,zoom=Math.max(2,art.camera.zoom)){const cells=M.cells(p);if(!cells.length)return;art.focus(cells.reduce((n,c)=>n+c.x+.5,0)/cells.length,cells.reduce((n,c)=>n+c.y+.5,0)/cells.length,M.base(p)+(M.TYPES[p.type].surface?.7:0),zoom);}
  function choose(type){
    if(mission&&type&&!BuilderMissions.get(mission.id).spots.some(p=>p.type===type))return;
    cancelGesture();tool=type;selected='';ghost=null;looking=false;level=Math.min(level,type==='yarn'?M.STORIES:M.STORIES-1);
    if(type==='tree'||type==='stairs')level=0;
    if(type==='stairs'||type==='yarn')allFloors=true;
    if(type){
      const options=[];
      for(let y=0;y<M.SIZE;y++)for(let x=0;x<M.SIZE;x++)options.push(candidate({x,y}));
      const rect=$('garden').getBoundingClientRect(),center=art.cell(rect.left+rect.width/2,rect.top+rect.height/2,level);
      options.sort((a,b)=>Math.hypot(a.x-center.x,a.y-center.y)-Math.hypot(b.x-center.x,b.y-center.y));
      ghost=options.find(p=>!errorFor(p))||candidate({x:2,y:2});
      focusPiece(ghost);
    }
    previewMessage();refresh();
  }
  function commit(){
    if(!ghost)return;
    const p={...ghost},before=JSON.stringify(editor.objects),error=errorFor(p);
    if(error){say(error);return;}
    if(tool==='stairs'){changed(editor.stamp(p),'Stairs placed! Pip can climb '+M.stairStories(p)+' '+(M.stairStories(p)===1?'story.':'stories.'),before);}
    else if(tool){const result=editor.place(tool,p.x,p.y,p.rot,p.z);changed(result.error,tool==='yarn'?'Yarn placed! Add another or try Play my hunt.':M.TYPES[tool].name+' placed! Tap another diamond to preview.',before);}
    else changed(editor.change(editor.objects.map(o=>o.id===p.id?p:o)),'Piece placed. Let Pip try it!',before);
  }
  for(const b of document.querySelectorAll('[data-piece]')){b.querySelector('.icon').innerHTML=IsoArt.icon(b.dataset.piece);b.onclick=()=>choose(b.dataset.piece);}
  $('select').onclick=()=>choose('');
  $('pieces').onchange=()=>{cancelGesture();selected=$('pieces').value;tool='';looking=false;ghost=selected?M.clone(editor.objects.find(p=>p.id===selected)):null;if(ghost){level=M.base(ghost);focusPiece(ghost);}previewMessage();refresh();};
  function setLevel(next){
    if(sim||mission)return;cancelGesture();if(tool==='stairs'){stairsStories=next+1;if(ghost)ghost={...ghost,stories:stairsStories};previewMessage();refresh();if(ghost)focusPiece(ghost);return;}level=next;allFloors=yarnMode();
    if(ghost){ghost={...ghost,z:level};focusPiece(ghost);}else selected='';
    previewMessage();refresh();
  }
  for(const b of document.querySelectorAll('[data-level]'))b.onclick=()=>setLevel(Number(b.dataset.level));
  $('yarnRoof3').onclick=()=>setLevel(3);
  $('allFloors').onclick=()=>{allFloors=!allFloors;say(allFloors?'All stories are visible.':'Upper stories are faded. Building on story '+(level+1)+'.');controls();paint();};
  $('turn').onclick=()=>{
    const active=ghost||editor.objects.find(p=>p.id===selected);if(!active||!M.TYPES[active.type].turnable)return;
    if(tool){rotation=(rotation+1)%4;if(ghost)ghost.rot=rotation;}
    else if(selected){if(!ghost)ghost=M.clone(editor.objects.find(p=>p.id===selected));ghost.rot=(ghost.rot+1)%4;}
    previewMessage();controls();paint();
  };
  $('place').onclick=commit;
  $('cancel').onclick=()=>{cancelGesture();ghost=null;selected='';tool='';say('Preview put away. Your garden is unchanged.');refresh();};
  function nudge(vx,vy){
    if(sim||looking)return;
    if(!ghost&&selected)ghost=M.clone(editor.objects.find(p=>p.id===selected));
    if(!ghost)return;
    const delta=M.viewDelta(vx,vy,4-art.camera.turn),p={...ghost,x:ghost.x+delta.x,y:ghost.y+delta.y};
    if(M.cells(p).some(c=>c.x<0||c.x>=M.SIZE||c.y<0||c.y>=M.SIZE)){say('That is the edge of the garden. Try another arrow.');return;}
    ghost=p;previewMessage();controls();paint();
  }
  for(const b of document.querySelectorAll('[data-nudge]'))b.onclick=()=>nudge(...b.dataset.nudge.split(',').map(Number));
  $('remove').onclick=()=>{if(selected){const before=JSON.stringify(editor.objects),error=editor.remove(selected);if(!error)ghost=null;changed(error,'Piece put away. You can use Undo.',before);}};
  $('undo').onclick=()=>{if(editor.undo()){ghost=null;changed('','Undone.');}};$('redo').onclick=()=>{if(editor.redo()){ghost=null;changed('','Back again!');}};
  function keepRecovery(){
    if(mission)return;
    clearTimeout(recoveryTimer);
    if(!dirty||future)return;
    if(recoveryProtected){$('saveState').textContent='The recovery copy stays protected. Use Save garden to keep this creation.';return;}
    try{
      if(localStorage.getItem(KEY)!==raw){$('saveState').textContent='Another tab saved a garden. Your edits are still here; use Save garden when ready.';return;}
      const text=JSON.stringify({version:1,base:raw,garden:editor.save()});
      if(text.length>150000)throw new Error('Recovery copy is too large');
      localStorage.setItem(RECOVERY,text);
      $('saveState').textContent='Edits backed up automatically. Save garden keeps your finished garden.';
    }catch(e){$('saveState').textContent='Recovery is unavailable. Use Save garden to try saving; you can still play.';}
  }
  function save(replaceFuture=false){
    if(mission)return;
    try{
      const previous=localStorage.getItem(KEY),parsed=M.read(previous);
      if(parsed.status==='future'&&!replaceFuture){openDialog('Replace a newer garden?','This browser has a garden saved by a newer version. Replace it with this garden? Other games and creations stay safe.','future');return;}
      const backupKey=parsed.version===1?BACKUP:parsed.version===2?BACKUP2:parsed.version===3?BACKUP3:parsed.version===4?BACKUP4:null;
      if(parsed.status==='loaded'&&backupKey&&localStorage.getItem(backupKey)===null){localStorage.setItem(backupKey,previous);if(parsed.version===1)legacyBackup=parsed.objects;else if(parsed.version===2)expansionBackup=parsed.objects;else if(parsed.version===3)stairsBackup=parsed.objects;else playgroundBackup=parsed.objects;}
      const saved=JSON.stringify(editor.save());localStorage.setItem(KEY,saved);raw=saved;dirty=false;future=false;storageBlocked=false;clearTimeout(recoveryTimer);
      forgetRecovery(previous);
      $('saveState').textContent='Garden saved in this browser.';say('Your garden is saved.');sound('good');
    }
    catch(e){storageBlocked=true;$('saveState').textContent='This browser could not save. You can still build and play.';}
  }
  function openDialog(title,text,kind){
    if(sim)pause.pause();cancelGesture();$('dialogTitle').textContent=title;$('dialogText').textContent=text;
    $('savedGarden').hidden=true;if(kind==='new')try{$('savedGarden').hidden=M.read(localStorage.getItem(KEY)).status!=='loaded';}catch(e){}
    $('newChoices').hidden=kind!=='new';$('dialog').classList.toggle('starter-picker',kind==='new');$('restore').hidden=!legacyBackup;$('restoreExpansion').hidden=!expansionBackup;$('restoreStairs').hidden=!stairsBackup;$('restorePlayground').hidden=!playgroundBackup;$('confirm').hidden=kind!=='future';$('dialog').showModal();if(kind==='new')requestAnimationFrame(paintStarters);
  }
  $('save').onclick=()=>save();
  $('confirm').onclick=()=>{save(true);$('dialog').close();};
  $('new').onclick=()=>openDialog('A fresh garden?','Choose a garden. Undo can bring your edits back. Edits recover automatically; Save garden keeps your finished garden.','new');
  $('savedGarden').onclick=()=>{
    let previous,saved;
    try{previous=localStorage.getItem(KEY);saved=M.read(previous);}catch(e){}
    if(saved?.status!=='loaded'){say('That saved garden is unavailable. Your current garden is still here.');return;}
    const error=editor.change(saved.objects);if(error){say(error);return;}
    ghost=null;selected='';tool='';looking=false;level=0;allFloors=true;raw=previous;future=false;dirty=false;clearTimeout(recoveryTimer);forgetRecovery(previous);
    $('saveState').textContent='Your saved garden is open. Undo can bring your latest edits back.';
    say('Your saved garden is back. Undo can bring your edits back.');sound('good');$('dialog').close();refresh();$('fit').click();
  };
  $('empty').onclick=()=>{ghost=null;selected='';tool='';level=0;allFloors=true;changed(editor.change([]),'An empty garden, ready for your ideas.');$('dialog').close();};
  function loadCreation(objects,message){
    ghost=null;selected='';tool='';looking=false;level=0;allFloors=true;
    if(!changed(editor.change(objects),message))return false;
    art.frameGarden(editor.objects);controls();paint();return true;
  }
  function paintStarters(){
    if(!$('dialog').open||!$('dialog').classList.contains('starter-picker'))return;
    for(const button of document.querySelectorAll('[data-starter]')){
      const id=button.dataset.starter,objects=id==='example'?M.example():id==='stairs'?M.staircase({x:2,y:7,rot:0}):BuilderGardens.starter(id);
      const renderer=new IsoArt.Renderer(button.querySelector('canvas'));renderer.resize();renderer.frameGarden(objects);renderer.draw(objects,null,{allFloors:true,level:0,reduced:true,valid:true});
    }
  }
  $('example').onclick=()=>{loadCreation(M.example(),'A three-story playground for Pip!');$('dialog').close();};
  $('flowerStarter').onclick=()=>{loadCreation(BuilderGardens.starter('flowers'),'Follow the flowers! Play my hunt finds your yarn.');$('dialog').close();};
  $('bridgeStarter').onclick=()=>{loadCreation(BuilderGardens.starter('bridge'),'A little bridge for Pip! Try the ramps and add something new.');$('dialog').close();};
  $('starter').onclick=()=>{ghost=null;selected='';tool='';level=0;allFloors=true;changed(editor.change(M.staircase({x:2,y:7,rot:0})),'A little staircase to start with. Let Pip explore, or try Find the yarn!');$('dialog').close();$('fit').click();};
  $('restore').onclick=()=>{if(!legacyBackup)return;ghost=null;selected='';tool='';level=0;allFloors=true;changed(editor.change(M.clone(legacyBackup)),'Your first garden is back.');$('dialog').close();};
  $('playground').onclick=()=>{loadCreation(M.playgroundExample(),'A playground for Pip! Try the slide and trampoline.');$('dialog').close();};
  $('restorePlayground').onclick=()=>{if(!playgroundBackup)return;ghost=null;selected='';tool='';level=0;allFloors=true;changed(editor.change(M.clone(playgroundBackup)),'Your earlier playground is back.');$('dialog').close();};
  $('restoreStairs').onclick=()=>{if(!stairsBackup)return;ghost=null;selected='';tool='';level=0;allFloors=true;changed(editor.change(M.clone(stairsBackup)),'Your earlier stairs garden is back.');$('dialog').close();};
  $('restoreExpansion').onclick=()=>{if(!expansionBackup)return;ghost=null;selected='';tool='';level=0;allFloors=true;changed(editor.change(M.clone(expansionBackup)),'Your earlier expanded garden is back.');$('dialog').close();};
  $('help').onclick=()=>openDialog('Let’s build with Pip!','Choose a toy, then tap or drag to preview. Big arrow buttons move the preview one diamond. Turn piece changes its direction. Place or Done confirms it; Cancel leaves the garden unchanged.\n\nFor ramps, the paw marks the low end and the flag marks the high end. The arrow shows the climb. Bridge dots show both ends. Blocks face every way.\n\nThe View buttons show another side without turning any pieces. + brings you closer. Choose Look, then drag to move the view. Choose Look again to build. Fit brings the whole garden back. Find brings your piece or the gate closer. During Play, Pip follows the kitty; Look and Fit stop following.\n\nTry New garden → Playground starter for a gentle beginning with a slide, a trampoline, and short stairs. Stairs adds a complete climb in one placement. Choose its height: 1, 2, or 3 stories. Taller stairs need more clear diamonds. Turn its arrow to choose the climb. The blocks and ramps can be edited separately.\n\nBuild up to three stories! Tap a block roof with a new block to stack it. Story 1, 2, or 3 chooses the building height and fades higher pieces. All shows the whole garden. Green diamonds show support; red diamonds need a flat block or platform. Put away the top pieces first.\n\nRamps climb one story; stack blocks underneath higher ramps. Platforms above story 1 need support under every diamond. Short bridges span two diamonds; long bridges span four. Both ends need a block or platform at the same height as the bridge. Flowers can sit on flat roofs; trees stay on the ground.\n\nSlide includes its ladder and chute. Leave both landings clear; above the ground, support every diamond and landing with a flat roof. Bounce adds a trampoline. Leave clear space above it. Let Pip play visits connected playground toys automatically. In Find the yarn, tap a toy to use it. Pip finishes a slide or bounce before going to a new destination.\n\nFind the yarn starts a little adventure in your garden. Tap a diamond or a yarn ball and Pip walks there safely. Help Pip guides you to the next yarn, then home to the basket. Fit shows the whole garden; Pip follows the kitty again. There is no timer or falling. Let Pip play keeps the original automatic exploration.\n\nChoose Yarn to make your own hunt. Place up to three balls on grass or flat roofs; tap a roof to snap to it, or choose a yarn floor. Every ball needs a path from the gate and back before Play my hunt starts. Surprise hunt keeps randomized locations. Saved yarn returns when you go back to building.\n\nPlay together invites Pip’s curious friend Mochi. Both kitties explore your existing garden and take turns on narrow paths, slides, and trampolines. Both follows the pair; Pip or Mochi follows one kitty. Roll yarn brings them to three clear, connected flat diamonds for six real passes. Explore returns to the toys. The shared ball and kitty positions stay in memory; your construction and saved hunts never change.\n\nPieces in front of either kitty automatically fade while playing, so you can see your friends. Your buildings stay in place.\n\nMy gardens keeps extra pictured copies. Save here fills an empty picture; replacing a picture keeps its earlier copy. Opening any picture is undoable and leaves your everyday save unchanged. Save garden keeps the garden you normally reopen.\n\nEdits are backed up automatically in this browser and recovered after reopening. Save garden keeps your finished creation. Older gardens keep their heights. The first upgrade save keeps a backup; New garden can restore it. Restoration is undoable and only Save replaces your current saved garden.\n\nKeyboard: arrows adjust the preview relative to the view. Enter confirms, Escape cancels, R turns, Delete puts away, Ctrl / Command + Z undoes. P pauses exploration.','help');
  const pause=KittyUI.bindPause({button:$('pause'),isPlaying:()=>!!sim,isPaused:()=>!!sim?.paused,pause:()=>{sim.paused=true;prior=0;refresh();},resume:()=>{sim.paused=false;prior=0;refresh();}});
  window.__kaSkipPauseKey=true;
  function startIdea(id,kitty){
    const idea=BuilderMissions.get(id);if(!idea)return false;
    if(!mission){
      if(dirty)keepRecovery();clearTimeout(recoveryTimer);
      freeGarden={editor,selected,tool,rotation,stairsStories,level,allFloors,ghost,looking,following,dirty,camera:{...art.camera},saveText:$('saveState').textContent,hint:$('hint').textContent};
    }
    cancelGesture();KittyCelebrate.stop();sim=null;prior=0;editor=new M.Editor(idea.parts);mission={id,kitty:kitty==='mochi'?'mochi':'pip'};document.body.classList.add('mission');
    selected='';tool='';ghost=null;rotation=0;level=0;allFloors=true;looking=false;following=false;dirty=false;
    say(idea.instruction);refresh();resize();art.frameGarden(BuilderMissions.solved(id));paint();pause.refresh();return true;
  }
  function leaveIdea(){
    if(!mission||!freeGarden)return;cancelGesture();KittyCelebrate.stop();sim=null;prior=0;mission=null;document.body.classList.remove('mission');
    const saved=freeGarden;freeGarden=null;({editor,selected,tool,rotation,stairsStories,level,allFloors,ghost,looking,following,dirty}=saved);$('saveState').textContent=saved.saveText;say(saved.hint);refresh();resize();art.setView(saved.camera);paint();pause.refresh();$('buildIdeas').focus({preventScroll:true});
  }
  function showIdeaHint(){
    if(!mission||sim)return;const idea=BuilderMissions.get(mission.id);
    const spot=idea.spots.find(p=>!editor.objects.some(q=>q.type===p.type&&q.x===p.x&&q.y===p.y&&q.rot===p.rot&&M.base(q)===0))||idea.spots[0];
    const existing=editor.objects.find(p=>!idea.parts.some(q=>q.id===p.id)&&p.type===spot.type);
    choose(existing?'':spot.type);selected=existing?.id||'';tool=existing?'':spot.type;rotation=spot.rot;level=0;
    ghost={...candidate({x:spot.x,y:spot.y}),type:spot.type,rot:spot.rot,z:0};refresh();focusPiece(ghost);say('Adjust the preview, then Place.');paint();
  }
  function startMissionTrial(){
    const checked=BuilderMissions.assess(mission.id,editor.objects);if(!checked.ready){say(checked.message+' Hint can show a preview.');sound('tap');return;}
    cancelGesture();ghost=null;looking=false;KittyCelebrate.stop();sim=new BuilderMissions.Trial(mission.id,editor.objects,mission.kitty);following=true;findKitties();prior=0;say('Let’s try your creation! Your kitty will come safely home.');sound('good');refresh();pause.refresh();resize();
  }
  function startPlay(hunt=false,useCustom=true,together=false){
    if(mission){startMissionTrial();return;}
    cancelGesture();ghost=null;looking=false;KittyCelebrate.stop();
    const next=together?new BuilderCompanions.Team(editor.objects):hunt?new M.Hunt(editor.objects,Math.floor(Math.random()*4294967296),useCustom):new M.Simulation(editor.objects);
    if(together&&!next.ready){openDialog('Room for a friend','Pip and Mochi need a clear path out of the gate. Open a little room, then try Play together.','help');return;}
    if(hunt&&next.unreachable.length){openDialog('A path for your yarn','Some of your yarn needs a connected path back to Pip’s gate. Add ramps or bridges, then try your hunt again. Surprise hunt is also available.','help');return;}
    sim=next;
    following=true;findKitties();prior=0;
    say(together?'Pip’s friend Mochi is here! Explore, or roll yarn to each other.':hunt?(sim.pickups.length?'Find the yarn! Tap a diamond to walk, or ask Help Pip.':'Pip needs a path from the gate. Back to building lets you open one.'):'Off we go! Pip is exploring your garden.');
    sound('good');refresh();pause.refresh();resize();window.scrollTo(0,0);
  }
  function updateHunt(){
    const found=sim.pickups.filter(p=>p.found).length,total=sim.pickups.length;
    const label=sim.completed?'Yarn home! Lovely exploring.':!total?'Open a path from the gate.':found===total?'All found! Bring the yarn home.':'Yarn '+found+' / '+total+' · Tap to walk';
    if($('huntProgress').textContent!==label)$('huntProgress').textContent=label;
    const key=found+':'+total;if($('yarnDots').dataset.state!==key){$('yarnDots').dataset.state=key;$('yarnDots').innerHTML=sim.pickups.map((p,i)=>'<span class="yarn-token '+(p.found?'found':'')+'" style="--yarn:'+['#ec6baf','#a582ee','#22bfb1'][i%3]+'">'+IsoArt.icon('yarn')+'</span>').join('');}
    $('helpPip').textContent=sim.completed?'Again':'Help Pip';$('helpPip').disabled=sim.paused||!total;
  }
  $('together').onclick=()=>startPlay(false,true,true);
  for(const b of document.querySelectorAll('[data-team-focus]')){
    const id=b.dataset.teamFocus;if(id!=='both')b.querySelector('.friend-icon').innerHTML=IsoArt.friendIcon(id);
    b.onclick=()=>{if(sim?.kind!=='together')return;sim.setFocus(id);following=true;looking=false;if(id!=='both')art.setView({...art.camera,zoom:Math.max(3,art.camera.zoom)});findKitties();controls();paint();};
  }
  $('together').querySelector('span').innerHTML=IsoArt.friendIcon('pip')+IsoArt.friendIcon('mochi');
  $('rollYarn').onclick=()=>{if(sim?.kind==='together'&&sim.roll()){sim.setFocus('both');following=true;looking=false;say('Find a little space. Pip and Mochi will roll the yarn to each other.');findKitties();controls();paint();}};
  $('exploreTogether').onclick=()=>{if(sim?.kind==='together'&&sim.explore()){say('Off you go! The kitties take turns on narrow paths and toys.');controls();paint();}};
  $('hunt').onclick=()=>startPlay(true);$('randomHunt').onclick=()=>startPlay(true,false);
  $('helpPip').onclick=()=>{
    if(sim?.kind!=='hunt'||sim.paused)return;
    if(sim.completed){startPlay(true,sim.custom);return;}
    if(sim.help()){following=true;looking=false;art.focus(sim.cat.x,sim.cat.y,sim.cat.z);say(sim.pickups.every(p=>p.found)?'Follow the golden dots home to the basket!':'Pip is following the golden dots to the next yarn.');sound('click');controls();paint();}
  };
  $('play').onclick=()=>{
    if(!sim){startPlay();return;}
    cancelGesture();ghost=null;looking=false;sim=null;following=false;prior=0;KittyCelebrate.stop();
    say(mission?'Change a piece, try again, or choose another idea.':'Welcome back! Build something new for Pip.');refresh();pause.refresh();resize();
  };
  function walkTo(clientX,clientY){
    const target=art.destination(clientX,clientY,sim,reduced.matches);
    if(target&&sim.go(target)){following=true;art.focus(sim.cat.x,sim.cat.y,sim.cat.z);say(sim.activity?'After this bounce, Pip!':sim.onSlide()?'Finish the slide, then this way!':'This way, Pip!');paint();}
    else if(!sim.completed&&!sim.paused){say('Pip needs a connected path there. Try Help Pip.');sound('tap');}
  }
  function viewChange(change){cancelGesture();art.setView({...art.camera,...change});if(sim&&following)findKitties();else if(!('panX' in change)){const p=ghost||editor.objects.find(p=>p.id===selected);if(p)focusPiece(p,art.camera.zoom);}controls();paint();}
  $('viewLeft').onclick=()=>viewChange({turn:art.camera.turn-1});$('viewRight').onclick=()=>viewChange({turn:art.camera.turn+1});
  $('zoomIn').onclick=()=>viewChange({zoom:art.camera.zoom+.5});$('zoomOut').onclick=()=>viewChange({zoom:art.camera.zoom-.5});
  $('fit').onclick=()=>{following=false;viewChange({turn:0,zoom:1,panX:0,panY:0});say(looking?'Whole garden in view. Drag to look around.':'Whole garden in view. Your pieces have not moved.');};
  $('look').onclick=()=>{cancelGesture();looking=!looking;if(looking)following=false;say(looking?'Drag the garden to move the view. Tap Look again to build.':'Look mode is off. Your garden is unchanged.');controls();paint();};
  $('focus').onclick=()=>{cancelGesture();looking=false;if(sim){following=!following;if(following)findKitties();say(following?(sim.kind==='together'?'Following your kitties!':'Following '+soloName()+'!')+' Look or Fit lets you explore freely.':'Camera follow is off.');}else{const p=ghost||editor.objects.find(p=>p.id===selected);if(p)focusPiece(p);else art.focus(M.GATE.x+.5,M.GATE.y+.5);say(p?'Here is your piece.':'Here is Pip’s little gate.');}controls();paint();};
  function cancelGesture(){
    if(gesture){
      ghost=gesture.beforeGhost?M.clone(gesture.beforeGhost):null;selected=gesture.beforeSelected;level=gesture.beforeLevel;gesture=null;
      $('pieces').value=selected;$('remove').disabled=!!sim||!selected;$('turn').disabled=!!sim||(!selected&&!tool);
    }
    if(art.background){controls();paint();}
  }
  $('garden').addEventListener('pointerdown',e=>{
    if(sim&&!looking){if(sim.kind==='hunt'&&e.isPrimary&&!sim.paused){walkTo(e.clientX,e.clientY);$('garden').focus({preventScroll:true});e.preventDefault();}return;}
    if(gesture||!e.isPrimary){cancelGesture();return;}
    const hit=art.pick(e.clientX,e.clientY,!!tool,!!tool),cell=hit?.cell||art.cell(e.clientX,e.clientY,level),beforeGhost=ghost?M.clone(ghost):null;
    const g={pointer:e.pointerId,startX:e.clientX,startY:e.clientY,hit,cell,ground:art.cell(e.clientX,e.clientY,level),beforeGhost,beforeSelected:selected,beforeLevel:level,moved:false,camera:{...art.camera},looking};
    if(!looking){
      if(mission&&!tool&&hit&&BuilderMissions.get(mission.id).parts.some(p=>p.id===hit.id)){say('That piece belongs to the idea. Choose a piece you added.');return;}
      if(!tool&&hit){selected=hit.id;ghost=ghost?.id===selected?M.clone(ghost):M.clone(editor.objects.find(p=>p.id===selected));level=M.base(ghost);g.ground=art.cell(e.clientX,e.clientY,level);}
      else if(tool){ghost=candidate(cell);if(hit?.flat&&!['tree','stairs'].includes(tool)){ghost.z=M.isBridge(ghost)?hit.top-1:hit.top;level=Math.min(tool==='yarn'?M.STORIES:M.STORIES-1,ghost.z);}}
      else if(selected)ghost=candidate(cell);
      else ghost=null;
      g.origin=ghost?M.clone(ghost):null;refresh();
    }
    gesture=g;$('garden').setPointerCapture(e.pointerId);$('garden').focus({preventScroll:true});e.preventDefault();
  });
  $('garden').addEventListener('pointermove',e=>{
    if(!gesture||e.pointerId!==gesture.pointer)return;
    if(Math.hypot(e.clientX-gesture.startX,e.clientY-gesture.startY)>7)gesture.moved=true;
    if(gesture.looking){art.setView({...gesture.camera,panX:gesture.camera.panX+e.clientX-gesture.startX,panY:gesture.camera.panY+e.clientY-gesture.startY});paint();return;}
    if(!gesture.moved||!gesture.origin)return;
    let cell=art.cell(e.clientX,e.clientY,level);
    if(!tool&&gesture.hit)cell={x:gesture.origin.x+cell.x-gesture.ground.x,y:gesture.origin.y+cell.y-gesture.ground.y};
    ghost={...gesture.origin,x:cell.x,y:cell.y};controls();paint();
  });
  $('garden').addEventListener('pointerup',e=>{
    if(!gesture||e.pointerId!==gesture.pointer)return;
    const g=gesture;gesture=null;
    if(!g.looking){previewMessage();refresh();}
  });
  $('garden').addEventListener('pointercancel',cancelGesture);$('garden').addEventListener('lostpointercapture',()=>{if(gesture)cancelGesture();});
  document.addEventListener('keydown',e=>{
    if(e.target.closest('input,select,dialog')||e.repeat)return;
    if(sim){
      if(['p','P','Escape'].includes(e.key)){e.preventDefault();pause.toggle();}
      else if(sim.kind==='hunt'&&!sim.paused&&e.target===$('garden')){
        const dirs={ArrowRight:[1,0],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowUp:[0,-1]},d=dirs[e.key];
        if(e.key==='Enter'){e.preventDefault();$('helpPip').click();}
        else if(d){e.preventDefault();const delta=M.viewDelta(...d,4-art.camera.turn),here=sim.graph.nodes.get(sim.current),next=(sim.graph.edges.get(sim.current)||[]).find(id=>{const n=sim.graph.nodes.get(id);return n.x===here.x+delta.x&&n.y===here.y+delta.y;});if(next)sim.go(next);}
      }return;
    }
    if(['1','2','3'].includes(e.key)){e.preventDefault();setLevel(Number(e.key)-1);return;}
    if(e.key==='Escape'&&ghost){e.preventDefault();$('cancel').click();return;}
    if(e.key==='Enter'&&e.target===$('garden')&&ghost){e.preventDefault();commit();return;}
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();(e.shiftKey?$('redo'):$('undo')).click();return;}
    if(['r','R','f','F'].includes(e.key)){e.preventDefault();$('turn').click();return;}
    if(['Backspace','Delete'].includes(e.key)){e.preventDefault();$('remove').click();return;}
    const dirs={ArrowRight:[1,0],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowUp:[0,-1]},d=dirs[e.key];
    if(d&&(ghost||selected)&&!looking){e.preventDefault();nudge(...d);}
  });
  function resize(){cancelGesture();art.resize();if(sim&&following)findKitties();else if(!sim&&!looking){const active=ghost||editor.objects.find(p=>p.id===selected);if(active)focusPiece(active,art.camera.zoom);}controls();paint();}
  // Reparenting phone controls can change the observed box. Coalesce outside the
  // observer delivery cycle so WebKit never receives a recursive resize mutation.
  let resizeFrame=0;
  function queueResize(){if(resizeFrame)return;resizeFrame=requestAnimationFrame(()=>{resizeFrame=0;resize();});}
  new ResizeObserver(queueResize).observe($('garden'));compactEditor.addEventListener('change',queueResize);
  window.addEventListener('blur',cancelGesture);document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelGesture();keepRecovery();}});window.addEventListener('pagehide',keepRecovery);
  function frame(now){
    if(sim&&!sim.paused){const dt=prior?Math.max(0,Math.min(.25,(now-prior)/1000)):0;let remaining=dt;while(remaining>1e-8){const step=Math.min(.1,remaining);sim.advance(step);remaining-=step;}if(following){if(sim.kind==='together'&&sim.focus==='both'){const target=groupZoom(),zoom=art.camera.zoom;/* Half-step zoom with hysteresis keeps scenery fragments reusable during follow. Pan still eases each frame. */if(target<zoom-.1||target>zoom+.6)art.setView({...art.camera,zoom:Math.max(1,Math.floor(target*2)/2)});}const target=cameraTarget(),q=art.project(target.x,target.y,target.z),factor=Math.min(1,dt*8),dx=art.width/2-q.x,dy=art.height*.6-q.y;if(Math.abs(dx)+Math.abs(dy)>.3)art.setView({...art.camera,panX:art.camera.panX+dx*factor,panY:art.camera.panY+dy*factor});}for(const event of sim.drain()){
      if(sim.kind==='mission'){
        if(event.type==='bounce')friendSticker();
        if(event.type==='missionDone'){ideas.finish(mission.id);friendSticker('builder-helpful');controls();say('You made it! Your kitty is safely home.');sound('fanfare');KittyCelebrate.celebrate({sound:false,duration:1400});}
        else if(['slide','bounce','ramp','bridge'].includes(event.type))sound('sparkle');
        continue;
      }
      if(sim.kind==='together'){
        if(event.type==='bounce')friendSticker();
        const name=event.who||'Your kitties',messages={slide:name+' goes down the slide!',bounce:name+' loves a bounce!',bridge:name+' crosses the bridge!',ready:'Ready, friends? Roll the yarn!',pass:'A lovely pass to '+name+'!',friends:'Six lovely passes! Pip and Mochi made a great team.',room:'The kitties need three clear, flat diamonds to roll yarn. Try another garden or keep exploring.',explore:'Time to explore together!'};
        if(messages[event.type])say(messages[event.type]);if(['ready','pass','friends','slide','bounce'].includes(event.type))sound(event.type==='friends'?'fanfare':event.type==='pass'?'tap':'sparkle');if(event.type==='friends')KittyCelebrate.celebrate({sound:false,duration:1400});continue;
      }
      const messages={ramp:'Up the ramp! Pip can climb.',bridge:'Across the bridge! Nice building.',slide:'Whee! Down the slide!',bounce:'Boing! Pip loves a bounce!',lookout:'What a lovely view from up here!',flower:'Pip found the flowers!',yarn:'Pip found a yarn ball! Lovely exploring.',home:'All the yarn is home! Hooray, Pip!',blocked:'Pip is waiting. Add a connected path to explore.'};
      if(sim.kind!=='hunt'||['yarn','home','blocked','slide','bounce'].includes(event.type))say(messages[event.type]);sound(event.type==='blocked'?'tap':'sparkle');
      if(event.type==='home')KittyCelebrate.celebrate({sound:false,duration:1600});
    }if(sim.kind==='hunt')updateHunt();if(sim.kind==='together')updateFriends();if(mission)ideas.sync(mission,sim);if(now-lastPaint>=1000/30){paint();lastPaint=now;}}prior=now;requestAnimationFrame(frame);
  }
  if(storageBlocked)$('saveState').textContent='Saving is unavailable here. You can still build and play.';
  else if(recovered)$('saveState').textContent='Your latest edits were recovered. Save garden keeps this creation.';
  else if(loaded.status==='loaded')$('saveState').textContent=loaded.version<M.VERSION?'Your earlier garden is ready. Its heights are unchanged.':'Your saved garden is ready.';
  else if(future)$('saveState').textContent='A newer saved garden is protected. This is an example.';
  else if(loaded.status==='invalid')$('saveState').textContent='The saved garden could not be read. Here is a fresh example.';
  gardenAlbum=new BuilderGardenAlbum({
    snapshot:()=>editor.save(),beforeOpen:cancelGesture,
    load:(objects,name)=>loadCreation(objects,name+' is open. Undo brings your latest edits back. Save garden keeps it as your everyday garden.'),
    saved:name=>{say('An extra copy is saved in '+name+'.');sound('good');}
  });
  ideas=new BuilderIdeas({start:startIdea,exit:leaveIdea,reset:()=>{if(mission&&!sim)startIdea(mission.id,mission.kitty);},hint:showIdeaHint,preview:()=>!!ghost,ready:()=>mission?BuilderMissions.assess(mission.id,editor.objects):{ready:false},beforeOpen:()=>{if(sim)pause.pause();cancelGesture();}});
  art.resize();refresh();if(loaded.status==='new'&&!recovered){art.frameGarden(editor.objects);paint();}requestAnimationFrame(frame);
  window.KittyIsometric={snapshot:()=>({mission:mission?{...mission,readiness:BuilderMissions.assess(mission.id,editor.objects)}:null,objects:M.clone(editor.objects),selected,tool,rotation,stairsStories,level,allFloors,dirty,storageBlocked,looking,following,renderCache:{bytes:art.spriteBytes,fragments:art.sprites.size},fading:{targets:[...art.fadeTargets],alphas:Object.fromEntries(art.fades)},yarn:graph?M.yarnStatus(graph):[],camera:{...art.camera},simulation:sim?.snapshot()||null,ghost:ghost?M.clone(ghost):null}),screen:(x,y,z)=>art.screen(x,y,z),yarnScreen:i=>{if(sim?.kind!=='hunt'||!sim.pickups[i])return null;const q=art.yarnPoint(sim.pickups[i],i,sim.time,reduced.matches),r=$('garden').getBoundingClientRect();return {x:q.x+r.left,y:q.y+r.top};},destination:(x,y)=>sim?.kind==='hunt'?art.destination(x,y,sim,reduced.matches):null,cell:(x,y,z)=>art.cell(x,y,z),pick:(x,y)=>art.pick(x,y)};
})();
