(function(){
  'use strict';
  const M=KittyBakeryModel,A=KittyBakeryArt,$=id=>document.getElementById(id),KEY='kittyarcade-kitty-bakery-v1';
  let raw=null,blocked=false;try{raw=localStorage.getItem(KEY);}catch(e){blocked=true;}
  const loaded=M.read(raw),game=new M.Game(loaded.value),art=new A.Art($('bakery'));
  const reduced=matchMedia('(prefers-reduced-motion: reduce)'),awards=new Set(Object.keys(KittyStickers.owned()));
  let previous=0,gesture=null,dirty=false,saveTimer=0,topping='sprinkles',lastUI='',lastOrder='',lastSound=0;
  let giftUI=null;
  let decorTool='toppings',pipeColor=game.design.frosting;
  let cursor={x:300,y:225};window.__kaSkipPauseKey=true;
  function save(){
    clearTimeout(saveTimer);saveTimer=0;if(!dirty||loaded.status==='future')return;
    try{const value=JSON.stringify(game.save());if(value.length>30000)throw Error('Save is too large');localStorage.setItem(KEY,value);dirty=false;blocked=false;$('saveNote').textContent='Your little creations are saved here.';}
    catch(e){blocked=true;$('saveNote').textContent='Keep baking. Saving is unavailable here.';$('hint').textContent='Your treat is for this visit. Your earlier saved treat is safe.';}
  }
  function queueSave(){dirty=true;clearTimeout(saveTimer);saveTimer=setTimeout(save,220);}
  function sound(id){const now=performance.now();if(now-lastSound>70){KittySFX.play(id);lastSound=now;}}
  function award(id){if(!awards.has(id)){awards.add(id);KittyStickers.award(id);}}
  function events(){
    for(const event of game.events.splice(0)){
      if(event==='save')queueSave();
      if(event==='first')award('bakery-first');
      if(event==='baked')sound('good');
      if(event==='ingredient'||event==='shape'||event==='taste')sound('good');
      if(event==='served'){
        if(game.customized)award('bakery-artist');sound('good');
        if(!reduced.matches)KittyCelebrate.celebrate({sound:false,effects:['sparkles'],duration:800,around:$('bakery')});
        save();
      }
    }
  }
  function render(){game.topping=topping;art.draw(game,reduced.matches);}
  function update(){
    events();
    const sig=JSON.stringify([game.stage,game.view,game.paused,game.mode,game.order,game.design.recipe,game.design.frosting,game.design.decs.length,game.ingredients,game.mix,game.baking,game.transition>0,topping,game.shape,game.prep,game.tasteTime>0,decorTool,pipeColor,game.design.piping?.length||0]);
    if(sig!==lastUI){
      lastUI=sig;const stage=game.stage,served=game.view==='served',locked=game.paused;
      document.body.classList.toggle('decorating',stage===3);document.body.classList.toggle('served',served);document.body.classList.toggle('piping',decorTool==='pipe');$('pipeTool').setAttribute('aria-pressed',String(decorTool==='pipe'));$('toppingTool').setAttribute('aria-pressed',String(decorTool==='toppings'));$('pipeTool').disabled=$('toppingTool').disabled=locked;$('pipeColorLegend').textContent=decorTool==='pipe'?'Icing color':'Frosting';
      $('pauseScreen').hidden=!locked;$('serveBanner').hidden=!served;
      $('serveBanner').classList.toggle('matched',game.mode==='orders'&&game.matched);
      $('serveBanner').firstElementChild.textContent=game.mode==='orders'&&game.matched?'A lovely picture match!':'Made with love!';
      for(const b of document.querySelectorAll('[data-recipe]')){b.setAttribute('aria-pressed',String(b.dataset.recipe===game.design.recipe));b.disabled=locked||game.serving;}
      for(const b of document.querySelectorAll('[data-ingredient]')){const added=game.ingredients.includes(b.dataset.ingredient);b.setAttribute('aria-pressed',String(added));b.disabled=locked||added;}
      for(const b of document.querySelectorAll('[data-frosting]')){b.setAttribute('aria-label',b.dataset.frosting+(decorTool==='pipe'?' icing':' frosting'));b.setAttribute('aria-pressed',String(b.dataset.frosting===(decorTool==='pipe'?pipeColor:game.design.frosting)));b.disabled=locked;}
      for(const b of document.querySelectorAll('[data-topping]')){b.setAttribute('aria-pressed',String(b.dataset.topping===topping));b.disabled=locked;}
      for(const b of document.querySelectorAll('[data-step]')){const i=Number(b.dataset.step);if(i===stage)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');b.classList.toggle('done',i<stage);b.disabled=locked;}
      $('ingredients').hidden=stage!==0;$('mixAction').hidden=stage!==1;$('bakeTool').hidden=stage!==2;
      $('decorTools').hidden=stage!==3;$('next').hidden=stage===4;$('resultActions').hidden=!served;
      const count=decorTool==='pipe'?(game.design.piping?.length||0):game.design.decs.length;$('undo').disabled=$('clear').disabled=locked||!count;$('undo').setAttribute('aria-label',decorTool==='pipe'?'Undo the last icing line':'Undo the last topping');$('clear').setAttribute('aria-label',decorTool==='pipe'?'Clear icing lines':'Clear toppings');
      $('stamp').disabled=locked||(decorTool==='pipe'?(game.design.piping?.length||0)>=BakeryIcing.MAX_STROKES:game.design.decs.length>=M.MAX_DECS);
      $('stampIcon').innerHTML=decorTool==='pipe'?BakeryIcing.icon:A.icon(topping);$('stamp').querySelector('b').textContent=decorTool==='pipe'?'Dot':'Add';$('stamp').setAttribute('aria-label',decorTool==='pipe'?'Pipe a little icing rosette':'Add '+topping+' to the treat');
      for(const id of ['mixAction','picture','another','more','resultPicture','gallery','gallerySmall','giftBox','decorGift','resultGift','free','orders'])$(id).disabled=locked;
      $('next').disabled=locked||game.transition>0||game.serving;
      $('bakeTool').disabled=locked||game.baking||game.shaped||game.transition>0;
      $('taste').disabled=locked||game.tasteTime>0;
      const next=[['mix','Mix'],['oven','Bake'],[game.baking?'decorate':'oven',game.baking?'Skip to decorating':'Bake my treat'],['serve','Serve my treat'],['serve','A happy little treat']][stage];
      $('nextIcon').innerHTML=A.icon(next[0]);$('nextLabel').textContent=next[1];
      if(stage===0)$('nextLabel').textContent=game.ingredients.length===3?'Stir our batter':'Help & mix';
      if(stage===1)$('nextLabel').textContent=game.mix===1?'Prepare the tray':'Help & prepare tray';
      if(stage===2&&!game.baking)$('nextLabel').textContent=game.shaped?'Bake my treat':'Help & bake';
      $('free').setAttribute('aria-pressed',String(game.mode==='free'));$('orders').setAttribute('aria-pressed',String(game.mode==='orders'));
      $('orderCard').hidden=game.mode!=='orders';$('orderCard').disabled=locked;
      $('shapeLabel').textContent=game.baking?'Growing golden':game.shaped?'Ready for the oven':game.design.recipe==='cupcake'?'Fill a little cup':game.design.recipe==='cookie'?(game.shape.rolled<1?'Roll the dough':'Cut a cookie'):'Pour into the tin';
      $('bakeHint').textContent=game.baking?'Watch your treats rise.':game.shaped?'Tap Bake my treat.':'Use the worktop, or tap here.';
      $('hint').textContent=served?'Your kitty loves it. Make another, or add a little more.':game.serving?'A happy kitty is coming to try your treat.':stage===2&&game.baking?'A little oven magic. No need to wait.':stage===0&&game.ingredients.length===3?'All in! Ready for a lovely mix.':stage===1&&game.mix===1?'Lovely and smooth. Ready to bake!':stage===3&&game.design.decs.length>=M.MAX_DECS?'So many lovely toppings! Undo, or serve your treat.':M.STAGES[stage].hint;
      $('bakery').setAttribute('aria-label',stage===3?'Decorating '+M.RECIPES[game.design.recipe].name+'. Selected topping: '+topping+'. Tap to place it. Arrow keys move; Space adds a topping.':M.STAGES[stage].hint);
      if(stage===3&&decorTool==='pipe')$('bakery').setAttribute('aria-label','Pipe icing on '+M.RECIPES[game.design.recipe].name+'. Hold and draw, or use arrow keys and Space for a rosette.');
      if(stage===3&&decorTool==='pipe')$('hint').textContent=(game.design.piping?.length||0)>=BakeryIcing.MAX_STROKES?'Lovely icing! Undo a line, or serve your treat.':'Hold and draw with the piping bag. Tap for a little icing rosette.';
      if(stage===0)$('hint').textContent=game.ingredients.length===3?'All in! Let’s stir our batter.':'Drag flour or milk into the bowl. Tap the egg twice. Ingredient buttons can help.';
      if(stage===2&&!game.baking)$('hint').textContent=game.shaped?'Beautifully prepared. Let’s bake!':game.design.recipe==='cookie'?(game.shape.rolled<1?'Roll the dough with big swipes.':'Tap the three circles to cut your cookies.'):game.design.recipe==='cupcake'?'Hold over each cup to fill it. You can tap each cup, too.':'Hold over the tin to pour batter, or give it four taps.';
      if(stage===0||stage===2)$('bakery').setAttribute('aria-label',$('hint').textContent);
    }
    const shaped=game.design.recipe==='cake'?game.shape.fill:game.design.recipe==='cookie'?(game.shape.rolled+game.shape.slots.reduce((a,b)=>a+b,0))/4:game.shape.slots.reduce((a,b)=>a+b,0)/3;
    const value=game.stage===0?Object.values(game.prep).reduce((a,b)=>a+b,0)/3:game.stage===1?game.mix:game.stage===2?(game.baking?Math.min(1,game.bakeTime/(reduced.matches?.3:5)):shaped):1;
    $('fill').style.width=Math.round(value*100)+'%';$('meter').setAttribute('aria-valuenow',String(Math.round(value*100)));$('meter').classList.toggle('ready',value>=1);
    const orderSig=game.mode+game.order;if(orderSig!==lastOrder){lastOrder=orderSig;if(game.mode==='orders')art.preview($('orderPreview'),reference());}
    render();
  }
  function reference(){const o=M.ORDERS[game.order];return {recipe:o.recipe,frosting:o.frosting,customer:1,decs:[{kind:o.topping,u:0,v:0,angle:0,scale:1}]};}
  function cancel(){
    if(gesture){const g=gesture;gesture=null;try{if(g.el.hasPointerCapture(g.id))g.el.releasePointerCapture(g.id);}catch(e){}}
    art.drag=null;art.pointer=null;art.draftPipe=null;game.pouring=false;save();render();
  }
  function changed(ok,id='tap',p){if(ok){sound(id);if(p&&!reduced.matches)art.burst(topping,p);update();}return ok;}
  const pause=KittyUI.bindPause({button:$('pause'),isPlaying:()=>true,isPaused:()=>game.paused,
    pause:()=>{cancel();game.paused=true;previous=0;KittyCelebrate.stop();save();update();},
    resume:()=>{if(document.querySelector('dialog[open]'))return;game.paused=false;previous=0;update();}});
  $('resume').onclick=()=>pause.resume();
  function modal(title,build,actions=[['Close',null]]){
    pause.pause();$('dialogTitle').textContent=title;$('dialogBody').replaceChildren();$('dialogActions').replaceChildren();build?.($('dialogBody'));
    for(const [label,fn,primary] of actions){const b=document.createElement('button');b.type='button';b.textContent=label;if(primary)b.className='primary';b.onclick=()=>{$('dialog').close();fn?.();};$('dialogActions').append(b);}
    $('dialog').showModal();
  }
  $('dialog').addEventListener('close',()=>{$('resume').focus({preventScroll:true});render();});
  const paragraph=(parent,text)=>{const p=document.createElement('p');p.textContent=text;parent.append(p);};
  $('help').onclick=()=>modal('Let’s bake something lovely',body=>{
    const pics=document.createElement('div');pics.className='help-pictures';pics.innerHTML=['bowl','mix','oven','decorate','serve'].map(A.icon).join('');body.append(pics);
    paragraph(body,'Drag flour or milk over the bowl and hold to pour. Tap the bowl twice to crack the egg. Tapping an ingredient adds it for you. Stir with big swirls, or tap Mix.');
    paragraph(body,'Cupcakes: fill three little cups. Cookies: roll the dough, then cut three circles. Cake: pour batter into the tin. Tap the big pictured tool for help, or use Help & bake. Watch your treats rise, then decorate.');
    paragraph(body,'Pick a frosting and a topping. Tap or draw on the treat, or use Add. Piping bag draws icing lines; tap for a little rosette. Undo removes the last line or topping for the selected tool. My treats keeps your three latest creations. Gift box lets you copy mixed treats into four spaces, add a ribbon, and share with kitties.');
    paragraph(body,'Free bake has no orders or timer. Picture orders are a gentle invitation: match the treat and one pictured color or topping for a star. Every creation makes a kitty happy.');
    paragraph(body,'Keyboard: Tab to tools. On the worktop, arrows move and Space or Enter mixes or adds a topping. P or Escape pauses. This is a pretend bakery.');
  },[['Back to baking',()=>pause.resume(),true]]);
  function gallery(){if(game.stage>=3&&!game.serving){game.archive();queueSave();}modal('My little treats',body=>{
    paragraph(body,'Your three latest treats, saved on this browser. Pick one to keep decorating.');const grid=document.createElement('div');grid.className='recent-grid';body.append(grid);
    const designs=game.recent.slice().reverse();if(!designs.length)paragraph(grid,'Serve your first treat, or choose another recipe after decorating. Your creations will appear here.');
    for(const d of designs){const b=document.createElement('button');b.type='button';b.dataset.treat=d.id;b.setAttribute('aria-label','Decorate saved '+M.RECIPES[d.recipe].name);const cv=document.createElement('canvas');cv.width=260;cv.height=190;art.preview(cv,d);const name=document.createElement('b');name.textContent=M.RECIPES[d.recipe].name;b.append(cv,name);b.onclick=()=>{$('dialog').close();game.restore(d.id);pause.resume();update();save();};grid.append(b);}
  },[['Back to baking',()=>pause.resume(),true]]);}
  $('gallery').onclick=$('gallerySmall').onclick=gallery;
  $('giftBox').onclick=$('decorGift').onclick=$('resultGift').onclick=()=>{cancel();if(!giftUI)giftUI=new BakeryGiftView({art,items:()=>{const list=game.stage>=3?[M.clone(game.design)]:[];for(const d of game.recent.slice().reverse())if(!list.some(v=>v.id===d.id))list.push(M.clone(d));return list;},pause,onClose:()=>{update();if(game.paused)$('resume').focus({preventScroll:true});else $(game.stage===3?'decorGift':game.stage===4?'resultGift':'giftBox').focus({preventScroll:true});}});giftUI.open();};
  function picture(){
    const data=art.export(game.design).toDataURL('image/png');
    modal('Your sweet little picture',body=>{const img=new Image();img.src=data;img.alt='Your '+M.RECIPES[game.design.recipe].name+' with every topping you placed.';body.append(img);paragraph(body,'Save your picture, or press and hold it on a phone.');},[
      ['Save PNG',()=>{const link=document.createElement('a');link.href=data;link.download='kitty-bakery-'+game.design.recipe+'.png';document.body.append(link);link.click();link.remove();pause.resume();},true],['Keep decorating',()=>pause.resume()]
    ]);
  }
  $('picture').onclick=$('resultPicture').onclick=picture;
  $('orderCard').onclick=()=>modal('A little picture order',body=>{const cv=document.createElement('canvas');cv.width=600;cv.height=410;art.preview(cv,reference());body.append(cv);paragraph(body,'Try this treat with the pictured frosting or topping. You can make it your own, too. Every treat is welcome.');},[['Let’s bake',()=>pause.resume(),true]]);
  $('clear').onclick=()=>{if(decorTool==='pipe'){modal('Clear the icing lines?',body=>paragraph(body,'Your treat, frosting and toppings will stay.'),[['Keep my icing',()=>pause.resume(),true],['Clear icing',()=>{pause.resume();changed(game.clearPipe());save();}]]);return;}modal('Clear the toppings?',body=>paragraph(body,'Your treat and frosting will stay. Only the toppings will be removed.'),[['Keep my toppings',()=>pause.resume(),true],['Clear toppings',()=>{pause.resume();changed(game.clear());save();}]]);};
  $('undo').onclick=()=>{changed(decorTool==='pipe'?game.undoPipe():game.undo());save();};
  $('stamp').onclick=()=>{if(decorTool==='pipe'){changed(game.pipe(pipeColor,[BakeryIcing.project(M.RECIPES[game.design.recipe],cursor)]));save();return;}const ok=game.stamp(topping),d=game.design.decs.at(-1);changed(ok,'tap',d&&M.point(game.design.recipe,d.u,d.v));save();};
  $('next').onclick=()=>{cancel();changed(game.next(),'step');save();};
  $('mixAction').onclick=()=>{changed(game.mixTap(),'step');save();};
  $('bakeTool').onclick=()=>{changed(game.shapeTap(),'step');save();};
  $('taste').onclick=()=>changed(game.taste(),'good');
  $('more').onclick=()=>changed(game.decorateMore());
  $('another').onclick=()=>{cancel();KittyCelebrate.stop();const recipes=Object.keys(M.RECIPES),next=game.mode==='orders'?M.ORDERS[(game.order+1)%M.ORDERS.length].recipe:recipes[(recipes.indexOf(game.design.recipe)+1)%recipes.length];changed(game.fresh(next,true));save();};
  for(const [id,mode] of [['free','free'],['orders','orders']])$(id).onclick=()=>{cancel();changed(game.chooseMode(mode));};
  for(const b of document.querySelectorAll('[data-icon]'))b.innerHTML=A.icon(b.dataset.icon);
  for(const b of document.querySelectorAll('[data-recipe]')){b.querySelector('span').innerHTML=A.icon(b.dataset.recipe);b.onclick=()=>{cancel();if(b.dataset.recipe!==game.design.recipe)changed(game.fresh(b.dataset.recipe));save();};}
  for(const b of document.querySelectorAll('[data-step]'))b.onclick=()=>{
    if(game.paused)return;const i=Number(b.dataset.step);if(i===game.stage+1)changed(game.next(),'step');else{sound('tap');$('hint').textContent=M.STAGES[game.stage].hint;}save();
  };
  for(const [name,color] of Object.entries(M.FROSTINGS)){
    const b=document.createElement('button');b.type='button';b.dataset.frosting=name;b.setAttribute('aria-label',name+' frosting');b.innerHTML='<i style="--frosting:'+color+'"></i>';b.onclick=()=>{pipeColor=name;if(decorTool==='pipe'){sound('tap');update();}else changed(game.frost(name));};$('frostings').append(b);
  }
  $('pipeIcon').innerHTML=BakeryIcing.icon;$('pipeTool').onclick=()=>{cancel();decorTool='pipe';update();};$('toppingTool').onclick=()=>{cancel();decorTool='toppings';update();};
  function begin(e,el,kind){
    if(!e.isPrimary||gesture){cancel();return false;}if(game.paused||el.disabled)return false;
    if(game.stage===3&&kind==='canvas'&&decorTool==='pipe'&&((game.design.piping?.length||0)>=BakeryIcing.MAX_STROKES||!M.onTreat(game.design.recipe,art.point(e.clientX,e.clientY))))return false;
    gesture={id:e.pointerId,el,kind,start:{x:e.clientX,y:e.clientY},last:art.point(e.clientX,e.clientY),moved:false};
    if(game.stage===3&&kind==='canvas'&&decorTool==='pipe'){gesture.pipe=true;gesture.color=pipeColor;gesture.points=[];BakeryIcing.append(gesture.points,M.RECIPES[game.design.recipe],gesture.last);art.draftPipe={color:pipeColor,points:gesture.points};art.pointer=gesture.last;render();}
    if(M.INGREDIENTS.includes(kind))game.selectIngredient(kind);
    el.setPointerCapture(e.pointerId);e.preventDefault();return true;
  }
  function move(e){
    if(!gesture||gesture.id!==e.pointerId)return;
    const g=gesture,p=art.point(e.clientX,e.clientY);if(g.pipe){const samples=e.getCoalescedEvents?.();for(const event of samples?.length?Array.from(samples).slice(-32):[e]){const q=art.point(event.clientX,event.clientY);BakeryIcing.append(g.points,M.RECIPES[game.design.recipe],q);g.last=q;art.pointer=q;}render();return;}g.moved=g.moved||Math.hypot(e.clientX-g.start.x,e.clientY-g.start.y)>10;
    if(g.kind==='canvas'){
      const coalesced=e.getCoalescedEvents?.(),samples=coalesced?.length?coalesced:[e];for(const s of Array.from(samples).slice(-32)){
        const q=art.point(s.clientX,s.clientY);if(game.stage===1){art.pointer=q;changed(game.stir(g.last,q),'step');}
        if(game.stage===2&&!game.baking){art.pointer=q;changed(game.shapeStroke(g.last,q),'step');}
        if(game.stage===0){art.pointer=q;game.pouring=g.moved&&M.bowlPoint(q);}
        if(game.stage===3&&g.moved){const dx=q.x-g.last.x,dy=q.y-g.last.y,dist=Math.hypot(dx,dy),count=Math.min(32,Math.floor(dist/29));
          if(count){let ok=false;for(let i=1;i<=count;i++)ok=game.place(topping,{x:g.last.x+dx*i/count,y:g.last.y+dy*i/count})||ok;if(ok){g.placed=true;sound('tap');update();}g.last=q;}}
        else g.last=q;
      }
    }else if(g.moved){g.last=p;art.drag={kind:g.kind,x:p.x,y:p.y};game.pouring=game.stage===0&&M.bowlPoint(p)&&!game.ingredients.includes(g.kind);render();}
  }
  function finish(e){
    if(!gesture||gesture.id!==e.pointerId)return;const g=gesture,p=art.point(e.clientX,e.clientY);if(g.pipe){BakeryIcing.append(g.points,M.RECIPES[game.design.recipe],p);const ok=game.pipe(g.color,BakeryIcing.resample(g.points));cancel();changed(ok,'tap');save();e.preventDefault();return;}cancel();
    if(g.kind==='canvas'){
      if(!g.moved||game.stage===3&&!g.placed){if(game.stage===0&&(M.bowlPoint(p)||Math.hypot((p.x-465)*.8,p.y-150)<64)){const id=game.activeIngredient;if(game.prepare(id,id==='egg'?.5:.34))update();}
        else if(game.stage===1&&M.bowlPoint(p))changed(game.mixTap(),'step');
        else if(game.stage===2){if(game.baking)changed(game.next(),'step');else changed(game.shapeTap(p),'step');}
        else if(game.stage===3)changed(game.place(topping,p),'tap',p);}
    }else if(M.INGREDIENTS.includes(g.kind)){if(!g.moved)ingredient(g.kind);else if(g.kind==='egg'&&M.bowlPoint(p))changed(game.prepare('egg',.5),'tap');}
    else if(g.moved)changed(game.place(g.kind,p),'tap',p);
    save();e.preventDefault();
  }
  function wire(el,kind){el.style.touchAction='none';el.onpointerdown=e=>begin(e,el,kind);el.onpointermove=move;el.onpointerup=finish;el.onpointercancel=el.onlostpointercapture=e=>{if(gesture?.id===e.pointerId)cancel();};}
  function ingredient(id){if(game.addIngredient(id)){sound('tap');if(!reduced.matches)art.burst(id,{x:300,y:224});update();return true;}return false;}
  for(const b of document.querySelectorAll('[data-ingredient]')){const id=b.dataset.ingredient;b.querySelector('span').innerHTML=A.icon(id);wire(b,id);b.onclick=e=>{if(e.detail===0){ingredient(id);save();}};}
  for(const kind of M.TOPPINGS){const b=document.createElement('button');b.type='button';b.dataset.topping=kind;b.setAttribute('aria-label',kind+' topping');b.innerHTML=A.icon(kind);wire(b,kind);b.addEventListener('pointerdown',e=>{if(gesture?.id===e.pointerId){topping=kind;decorTool='toppings';update();}});b.onclick=e=>{if(e.detail===0&&!game.paused){topping=kind;decorTool='toppings';update();sound('tap');}};$('toppings').append(b);}
  wire($('bakery'),'canvas');
  $('bakery').onkeydown=e=>{
    if(game.paused)return;if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();cursor.x=M.clamp(cursor.x+(e.key==='ArrowRight'?18:e.key==='ArrowLeft'?-18:0),155,445);cursor.y=M.clamp(cursor.y+(e.key==='ArrowDown'?12:e.key==='ArrowUp'?-12:0),155,290);art.pointer={...cursor};render();}
    else if((e.key===' '||e.key==='Enter')&&!e.repeat){e.preventDefault();if(game.stage===3)changed(decorTool==='pipe'?game.pipe(pipeColor,[BakeryIcing.project(M.RECIPES[game.design.recipe],cursor)]):game.place(topping,cursor),'tap',cursor);else if(game.stage===1)changed(game.mixTap(),'step');else if(game.stage===0)ingredient(M.INGREDIENTS.find(id=>!game.ingredients.includes(id)));else if(game.stage===2&&!game.baking)changed(game.shapeTap(),'step');else changed(game.next(),'step');save();}
  };
  document.addEventListener('keydown',e=>{if(!e.repeat&&!document.querySelector('dialog[open]')&&['p','P','Escape'].includes(e.key)){e.preventDefault();pause.toggle();}});
  window.addEventListener('blur',cancel);window.addEventListener('pagehide',save);document.addEventListener('visibilitychange',()=>{if(document.hidden){cancel();save();}});
  new ResizeObserver(()=>{cancel();art.resize();render();}).observe($('bakery'));
  reduced.addEventListener('change',()=>{cancel();art.effects=[];KittyCelebrate.stop();update();});art.onready=()=>{render();if($('giftDialog').open)giftUI?.refresh();};
  if(loaded.status==='future')$('saveNote').textContent='Your newer creations are safe. Play freely.';else if(blocked)$('saveNote').textContent='Keep baking. Saving is unavailable here.';
  update();
  function frame(now){
    let dt=previous?Math.min(.15,(now-previous)/1000):0;previous=now;
    if(!game.paused){const busy=game.baking||game.serving||game.transition>0||art.effects.length>0||game.tasteTime>0||gesture;
      while(dt>1e-8){const step=Math.min(1/120,dt);game.advance(step,reduced.matches);art.update(step);
        if(gesture){const p=gesture.last,id=M.INGREDIENTS.includes(gesture.kind)?gesture.kind:game.activeIngredient;
          if(game.stage===0&&gesture.moved&&M.bowlPoint(p)&&id!=='egg'&&!game.ingredients.includes(id)){game.pouring=true;game.prepare(id,step*.95);}else game.pouring=false;
          if(game.stage===2&&!game.baking)game.shapeStroke(p,p,step);
        }dt-=step;}
      if(busy)update();else if(!reduced.matches)render();}
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  // Observation only: browser checks use real pointer/keyboard controls to change state.
  window.KittyBakery={gift:()=>giftUI?.snapshot()||null,snapshot:()=>({...game.save(),paused:game.paused,time:game.time,baking:game.baking,bakeTime:game.bakeTime,
    serving:game.serving,transition:game.transition,gesture:!!gesture,storageBlocked:blocked,protected:loaded.status==='future',topping,decorTool,pipeColor,draftPipe:art.draftPipe?{color:art.draftPipe.color,points:art.draftPipe.points.map(p=>p.slice())}:null,particles:art.effects.length,sprites:art.tops.size,artReady:art.ready,shaped:game.shaped,tasteTime:game.tasteTime}),
    screen:(x,y)=>art.screen(x,y),point:(x,y)=>art.point(x,y)};
})();
