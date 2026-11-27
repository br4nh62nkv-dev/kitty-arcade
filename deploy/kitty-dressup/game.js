(()=>{
const $=id=>document.getElementById(id);
// Positions are % of the kitty picture: x/y = anchor point, w = width, ay = which part of the item sits on the anchor (0 top, .5 middle, 1 bottom), r = tilt.
// Neckwear, outfits and shoes (wear-*.webp) were cut from pictures of this exact kitty wearing them, so they line up 1:1 with base.webp.
const ITEMS=[
 {id:'tophat',name:'Top Hat',cat:'Hats',slot:'head',z:9,parts:[{src:'tophat',x:42,y:13.5,w:44,ay:.97,r:-5}]},
 {id:'crown',name:'Crown',cat:'Hats',slot:'head',z:9,parts:[{src:'crown',x:42,y:12.5,w:36,ay:.93,r:0}]},
 {id:'sunhat',name:'Sun Hat',cat:'Hats',slot:'head',z:9,parts:[{src:'sunhat',x:42,y:15.5,w:76,ay:.9,r:-3}]},
 {id:'wizard',name:'Wizard Hat',cat:'Hats',slot:'head',z:9,parts:[{src:'wizard',x:42,y:14,w:58,ay:.93,r:0}]},
 {id:'partyhat',name:'Party Hat',cat:'Hats',slot:'head',z:9,parts:[{src:'partyhat',x:44,y:11,w:25,ay:.96,r:8}]},
 {id:'cap',name:'Ball Cap',cat:'Hats',slot:'head',z:9,parts:[{src:'cap',x:41,y:15.5,w:62,ay:.92,r:0}]},
 {id:'bow',name:'Pink Bow',cat:'Hats',slot:'head',z:9,parts:[{src:'bow',x:63,y:10,w:27,ay:.5,r:16}]},
 {id:'glasses',name:'Heart Glasses',cat:'Glasses',slot:'eyes',z:8,parts:[{src:'glasses',x:42.3,y:25,w:54,ay:.5,r:0}]},
 {id:'starglasses',name:'Star Glasses',cat:'Glasses',slot:'eyes',z:8,parts:[{src:'starglasses',x:42.3,y:25,w:56,ay:.5,r:0}]},
 {id:'roundglasses',name:'Round Glasses',cat:'Glasses',slot:'eyes',z:8,parts:[{src:'roundglasses',x:42.3,y:24.8,w:50,ay:.5,r:0}]},
 {id:'bowtie',name:'Bow Tie',cat:'Neck',slot:'neck',z:7,thumb:'bowtie',parts:[{src:'wear-bowtie',x:42.29,y:38.21,w:40.0,ay:0,r:0}]},
 {id:'scarf',name:'Cozy Scarf',cat:'Neck',slot:'neck',z:7,thumb:'scarf',parts:[{src:'wear-scarf',x:42.4,y:35.64,w:58.54,ay:0,r:0}]},
 {id:'collar',name:'Bell Collar',cat:'Neck',slot:'neck',z:7,thumb:'collar',parts:[{src:'wear-collar',x:42.08,y:38.21,w:44.17,ay:0,r:0}]},
 {id:'vest',name:'Sailor Top',cat:'Outfits',slot:'body',z:4,thumb:'vest',parts:[{src:'wear-vest',x:41.98,y:38.21,w:54.79,ay:0,r:0}]},
 {id:'tutu',name:'Tutu',cat:'Outfits',slot:'skirt',z:6,thumb:'tutu',parts:[{src:'wear-tutu',x:45.94,y:58.46,w:91.88,ay:0,r:0}]},
 {id:'cape',name:'Super Cape',cat:'Outfits',slot:'cape',z:5,thumb:'cape',parts:[{src:'wear-cape',x:46.04,y:37.05,w:92.08,ay:0,r:0}]},
 {id:'pinkshoes',name:'Pink Sneakers',cat:'Shoes',slot:'feet',z:2,thumb:'pinkshoes-r',parts:[{src:'wear-pinkshoes',x:41.98,y:85.9,w:65.62,ay:0,r:0}]},
 {id:'redshoes',name:'Red High-Tops',cat:'Shoes',slot:'feet',z:2,thumb:'redshoes-r',parts:[{src:'wear-redshoes',x:40.62,y:83.72,w:68.33,ay:0,r:0}]},
 {id:'boots',name:'Rain Boots',cat:'Shoes',slot:'feet',z:2,thumb:'boots-r',parts:[{src:'wear-boots',x:42.81,y:82.56,w:63.96,ay:0,r:0}]}
];
const CATS=['Hats','Glasses','Neck','Outfits','Shoes'];
const W=KittyWardrobe,worn=Object.create(null),history=new W.History(); // existing slot -> item id map
let primaryWritable=true,storageBlocked=false,ideaIndex=0,album={version:1,slots:[null,null,null]},albumWritable=true;

const OUTFIT_KEY='kitty-dressup-outfit';
function note(text){$('lookStatus').textContent=text;if($('wardrobe').open)$('wardrobeNote').textContent=text;}
function persist(){
  if(!primaryWritable){note('Your saved outfit is safe. Keep styling for this visit.');return;}
  try{const latest=W.current(localStorage.getItem(OUTFIT_KEY));if(!latest.writable){primaryWritable=false;note('Your saved outfit is safe. Keep styling for this visit.');return;}
    const value=Object.assign(Object.create(null),worn,latest.value);W.SLOTS.forEach(k=>{if(Object.hasOwn(worn,k))value[k]=worn[k];else delete value[k];});localStorage.setItem(OUTFIT_KEY,JSON.stringify(value));Object.assign(worn,value);storageBlocked=false;
  }catch(e){storageBlocked=true;note('Keep styling. Saving is unavailable for this visit.');}
}
function restore(){
  try{const saved=W.current(localStorage.getItem(OUTFIT_KEY));primaryWritable=saved.writable;Object.assign(worn,saved.value);}catch(e){primaryWritable=false;storageBlocked=true;}
}
function edit(change){const before=JSON.stringify(worn);change();if(JSON.stringify(worn)!==before){history.push(JSON.parse(before));persist();}refreshLook();}
function refreshLook(){render($('stage'));drawChoices();$('undoLook').disabled=!history.length;}
function clearKnown(){W.SLOTS.forEach(k=>delete worn[k]);}
function wearLook(look){edit(()=>{clearKnown();Object.assign(worn,W.look(look,ITEMS));});}
function readAlbum(){try{const saved=W.read(localStorage.getItem(W.KEY),ITEMS);album=saved.value;albumWritable=saved.writable;}catch(e){albumWritable=false;storageBlocked=true;}}
function showWardrobe(){
  readAlbum();$('wardrobe').showModal();drawAlbum();
}
function drawAlbum(){
  const grid=$('outfitSlots');grid.replaceChildren();
  album.slots.forEach((entry,index)=>{const tile=document.createElement('section');tile.className='wardrobe-card';const picture=document.createElement('div');picture.className='stage';picture.innerHTML='<img class="base" src="assets/base.webp" alt="'+(entry?'Saved outfit':'Empty outfit spot')+'" draggable="false">';if(entry)render(picture,entry.look);else picture.classList.add('empty-look');const title=document.createElement('strong');title.textContent=entry?'Your outfit':'A new look';const wear=document.createElement('button');wear.type='button';wear.textContent='Wear';wear.dataset.wearSlot=index;wear.disabled=!entry;wear.onclick=()=>{wearLook(entry.look);$('wardrobe').close();note('Outfit opened. Undo brings back your previous look.');};const save=document.createElement('button');save.type='button';save.textContent=entry?'Replace':'Save here';save.dataset.saveSlot=index;save.disabled=!albumWritable;save.onclick=()=>{try{const merged=W.merge(localStorage.getItem(W.KEY),ITEMS,index,entry,worn);if(!merged.ok){readAlbum();drawAlbum();note(merged.reason==='changed'?'This spot changed in another tab. Here is the latest look.':'Your saved outfits are safe. Keep styling for this visit.');return;}localStorage.setItem(W.KEY,JSON.stringify(merged.value));album=merged.value;storageBlocked=false;drawAlbum();note('Outfit saved on this device.');}catch(e){storageBlocked=true;note('Keep styling. Saving is unavailable for this visit.');}};tile.append(picture,title,wear,save);grid.append(tile);});
  $('wardrobeNote').textContent=!albumWritable?'Your saved outfits are safe. Keep styling for this visit.':storageBlocked?'Keep styling. Saving is unavailable for this visit.':'Your outfits stay on this device.';
}
function savePicture(){
  try{
    const stage=document.getElementById('stage');
    const w=480,h=780,cv=document.createElement('canvas');cv.width=w;cv.height=h;
    const g=cv.getContext('2d');
    g.fillStyle='#fff5f8';g.fillRect(0,0,w,h);
    const base=stage.querySelector('.base');
    if(base&&base.naturalWidth)g.drawImage(base,0,0,w,h);
    const layers=[...stage.querySelectorAll('.layer')].sort((a,b)=>(+getComputedStyle(a).zIndex||0)-(+getComputedStyle(b).zIndex||0));
    layers.forEach(im=>{
      if(!im.naturalWidth)return;
      const x=parseFloat(im.style.getPropertyValue('--x'))/100*w;
      const y=parseFloat(im.style.getPropertyValue('--y'))/100*h;
      const lw=parseFloat(im.style.getPropertyValue('--w'))/100*w;
      const ay=parseFloat(im.style.getPropertyValue('--ay'))||0;
      const r=parseFloat(String(im.style.getPropertyValue('--r')).replace('deg',''))||0;
      const lh=lw*(im.naturalHeight/im.naturalWidth);
      g.save();g.translate(x,y);g.rotate(r*Math.PI/180);g.drawImage(im,-lw/2,-ay*lh,lw,lh);g.restore();
    });
    const a=document.createElement('a');a.download='my-dress-up-kitty.png';a.href=cv.toDataURL('image/png');document.body.appendChild(a);a.click();a.remove();
    if(window.KittySFX)KittySFX.play('good');
    if(window.KittyStickers)KittyStickers.award('dressup-save');
  }catch(e){if(window.KittyUI)KittyUI.toast('<span>Picture could not be saved on this browser.</span>');}
}

let cat='Hats';
ITEMS.forEach(it=>it.parts.forEach(p=>{const i=new Image();i.src='assets/'+p.src+'.webp';}));
{const i=new Image();i.src='assets/base-nofeet.webp';}
function render(stage,outfit=worn){
  stage.querySelectorAll('.layer').forEach(n=>n.remove());
  // shoes replace the bare paws, so use the kitty picture without paws under them
  const b=stage.querySelector('.base');if(b)b.src=ITEMS.some(i=>i.slot==='feet'&&i.id===outfit.feet)?'assets/base-nofeet.webp':'assets/base.webp';
  Object.values(W.look(outfit,ITEMS)).forEach(id=>{
    const it=ITEMS.find(i=>i.id===id);
    it.parts.forEach(p=>{
      const im=document.createElement('img');
      im.className='layer';im.src='assets/'+p.src+'.webp';im.alt='';im.draggable=false;im.dataset.item=it.id;
      im.style.cssText=`--x:${p.x}%;--y:${p.y}%;--w:${p.w}%;--ay:${p.ay};--r:${p.r}deg;z-index:${it.z}`;
      stage.appendChild(im);
    });
  });
}
function toggle(it){
  edit(()=>{if(worn[it.slot]===it.id)delete worn[it.slot];else worn[it.slot]=it.id;});
}
function drawTabs(){
  const t=$('tabs');t.innerHTML='';
  CATS.forEach(c=>{const b=document.createElement('button');b.className='tab'+(c===cat?' active':'');b.textContent=c;b.setAttribute('role','tab');b.onclick=()=>{cat=c;drawTabs();drawChoices();};t.appendChild(b);});
}
function drawChoices(){
  const box=$('choices');box.innerHTML='';
  ITEMS.filter(i=>i.cat===cat).forEach(it=>{
    const b=document.createElement('button');
    const on=worn[it.slot]===it.id;
    b.className='choice'+(on?' active':'');b.title=it.name;b.setAttribute('aria-label',it.name+(on?' (wearing)':''));b.setAttribute('aria-pressed',on);
    b.innerHTML=`<img src="assets/${it.thumb||it.parts[0].src}.webp" alt="">`;
    b.onclick=()=>toggle(it);
    box.appendChild(b);
  });
}
$('undoLook').onclick=()=>{const previous=history.pop();if(!previous)return;Object.keys(worn).forEach(k=>delete worn[k]);Object.assign(worn,previous);persist();refreshLook();note('Outfit change undone.');};
$('myOutfits').onclick=showWardrobe;$('closeWardrobe').onclick=()=>$('wardrobe').close();$('wardrobe').addEventListener('close',()=>$('myOutfits').focus({preventScroll:true}));
$('idea').onclick=()=>{ideaIndex=(ideaIndex+1)%W.IDEAS.length;const idea=W.IDEAS[ideaIndex];$('ideaLabel').textContent=idea.name;$('idea').setAttribute('aria-label','Idea: '+idea.name+'. Tap for another idea.');$('ideaItems').replaceChildren();idea.items.slice(0,2).forEach(id=>{const item=ITEMS.find(i=>i.id===id),im=new Image();im.src='assets/'+(item.thumb||item.parts[0].src)+'.webp';im.alt='';$('ideaItems').append(im);});note(idea.items.length?'An idea to try. Choose any clothes you like.':'Make any look you like.');};
$('clear').onclick=()=>edit(clearKnown);
$('surprise').onclick=()=>{
  edit(()=>{clearKnown();
  const pick=c=>{const l=ITEMS.filter(i=>i.cat===c);return l[Math.floor(Math.random()*l.length)];};
  ['Hats','Glasses','Neck','Shoes'].forEach(c=>{if(Math.random()<0.85){const it=pick(c);worn[it.slot]=it.id;}});
  const o=pick('Outfits');worn[o.slot]=o.id;
  });
};
$('savePic').onclick=savePicture;
$('done').onclick=()=>{if(window.KittyStickers)KittyStickers.award('dressup-show');
  const spot=$('spot');spot.innerHTML='';
  for(let i=0;i<10;i++){const s=document.createElement('span');s.className='star';s.style.left=(5+Math.random()*90)+'%';s.style.top=(5+Math.random()*80)+'%';s.style.animationDelay=(Math.random()*1.6)+'s';spot.appendChild(s);}
  const floor=document.createElement('div');floor.className='floor';spot.appendChild(floor);
  const st=document.createElement('div');st.className='stage';st.id='showStage';
  st.innerHTML='<img class="base" src="assets/base.webp" alt="Your dressed-up kitty" draggable="false">';
  render(st);spot.appendChild(st);
  const dn=document.createElement('div');dn.className='dname';dn.id='danceName';spot.appendChild(dn);
  const names=Object.values(W.look(worn,ITEMS)).map(id=>ITEMS.find(i=>i.id===id).name);
  $('outfitText').textContent=names.length?'Wearing: '+names.join(', ')+'.':'Natural fluffy look. Pawsome!';
  $('win').classList.add('show');
  if(window.KittyCelebrate){const r=KittyCelebrate.celebrate({danceEl:st,around:spot});dn.textContent=KittyCelebrate.danceName(r.dance);}
  else st.classList.add('dance');
};
$('newDance').onclick=()=>{const st=$('showStage');if(!st||!window.KittyCelebrate)return;
  const r=KittyCelebrate.danceElement(st);$('danceName').textContent=KittyCelebrate.danceName(r.dance);
  KittyCelebrate.effects({around:$('spot'),duration:2200});if(window.KittySFX){KittySFX.play('sparkle');setTimeout(()=>KittySFX.play('meow'),250);}};
$('keep').onclick=()=>{$('win').classList.remove('show');if(window.KittyCelebrate)KittyCelebrate.stop();};
$('again').onclick=()=>{$('win').classList.remove('show');if(window.KittyCelebrate)KittyCelebrate.stop();$('clear').click();};
restore();drawTabs();drawChoices();render($('stage'));
window.__kittyDress={wear:ids=>edit(()=>{ids.forEach(id=>{const it=ITEMS.find(i=>i.id===id);if(it)worn[it.slot]=it.id;});}),getWorn:()=>Object.assign({},worn),savePicture,items:ITEMS.map(i=>i.id),state:()=>({history:history.length,idea:W.IDEAS[ideaIndex].id,primaryProtected:!primaryWritable,albumProtected:!albumWritable,storageBlocked,album:JSON.parse(JSON.stringify(album))})};
})();
