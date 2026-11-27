(function(){
'use strict';
var SCENES=[
 {id:'forest',name:'Forest Friends',lines:'assets/forest-lines.webp',color:'assets/forest-color.webp',mask:'assets/forest-masks.png',w:864,h:1152,cats:[
    {id:1,label:"treehouse",x:176,y:136,r:31,bbox:[155,106,199,169]},
    {id:2,label:"hanging basket",x:84,y:435,r:28,bbox:[56,415,112,457]},
    {id:3,label:"bridge",x:490,y:390,r:33,bbox:[469,353,522,419]},
    {id:4,label:"stump",x:661,y:604,r:25,bbox:[645,576,682,627]},
    {id:5,label:"wagon",x:557,y:650,r:34,bbox:[527,617,584,685]},
    {id:6,label:"tent",x:229,y:704,r:33,bbox:[211,671,247,738]},
    {id:7,label:"wheelbarrow",x:139,y:895,r:35,bbox:[118,856,160,927]},
    {id:8,label:"picnic basket",x:566,y:886,r:35,bbox:[533,853,603,919]}
 ]},
 {id:'town',name:'Market Street',lines:'assets/town-lines.webp',color:'assets/town-color.webp',mask:'assets/town-masks.png',w:864,h:1152,cats:[
    {id:1,label:"tree",x:332,y:180,r:32,bbox:[311,151,359,216]},
    {id:2,label:"flower box",x:667,y:387,r:44,bbox:[637,342,700,431]},
    {id:3,label:"window",x:789,y:578,r:47,bbox:[757,533,822,627]},
    {id:4,label:"barrel house",x:498,y:560,r:33,bbox:[475,527,520,593]},
    {id:5,label:"well",x:332,y:627,r:50,bbox:[299,578,363,679]},
    {id:6,label:"flower cart",x:99,y:718,r:46,bbox:[54,682,146,755]},
    {id:7,label:"barrel left",x:111,y:833,r:41,bbox:[79,793,145,875]},
    {id:8,label:"street",x:525,y:787,r:71,bbox:[477,711,583,853]},
    {id:9,label:"bicycle",x:349,y:875,r:77,bbox:[285,803,393,957]},
    {id:10,label:"market stall",x:787,y:790,r:47,bbox:[743,740,838,829]},
    {id:11,label:"front barrel",x:544,y:992,r:46,bbox:[510,947,579,1039]}
 ]},
 {id:'beach',name:'Seaside Fun',lines:'assets/beach-lines.webp',color:'assets/beach-color.webp',mask:'assets/beach-masks.png',w:864,h:1152,cats:[
    {id:1,label:"sailboat",x:181,y:312,r:38,bbox:[159,273,209,350]},
    {id:2,label:"dune grass",x:755,y:186,r:39,bbox:[721,146,791,224]},
    {id:3,label:"running",x:684,y:281,r:46,bbox:[645,236,721,329]},
    {id:4,label:"pier",x:516,y:361,r:48,bbox:[473,313,561,409]},
    {id:5,label:"rowboat",x:236,y:540,r:35,bbox:[204,507,272,578]},
    {id:6,label:"sandcastle",x:765,y:637,r:46,bbox:[731,589,803,681]},
    {id:7,label:"bucket",x:146,y:788,r:40,bbox:[111,750,186,831]},
    {id:8,label:"picnic basket",x:670,y:778,r:44,bbox:[633,737,706,825]},
    {id:9,label:"sand",x:362,y:925,r:38,bbox:[324,898,400,955]}
 ]}
];
var ORIGINAL_COUNT=SCENES.length;
LittleSearch.CROPS.forEach(function(v){var source=SCENES[v.source];SCENES.push({id:v.id,name:v.name,w:v.crop[2],h:v.crop[3],source:v.source,crop:v.crop,cats:v.cats.map(function(i){var cat=source.cats[i],b=cat.bbox;return Object.assign({},cat,{x:cat.x-v.crop[0],y:cat.y-v.crop[1],bbox:[b[0]-v.crop[0],b[1]-v.crop[1],b[2]-v.crop[0],b[3]-v.crop[1]]})})});});
var little=false,littleRecord=LittleSearch.read(null),legacyProtected=false,hintStage=0,cursor=null,tabReady=false;
var DEBUG=/\bdebug=1\b/.test(location.search);
var board=document.getElementById('board'),c=board.getContext('2d');
var frame=document.getElementById('frame'),border=document.getElementById('border');
var scene=0,W=864,H=1152,zoom=1,dx=0,dy=0,found=[[],[],[],[],[],[]],reveal=0,hintAt=-1,hintTime=0,active=false,won=false;
var pointers=new Map(),down=null,lastDist=0,animating=false,lastPaint=0,missFlash=0,ready=0;
var sceneRevision=0,paintFrame=0;
var assets=[]; // {lines,color,maskImg,maskData,sprites:[]}
function $(id){return document.getElementById(id)}
function sfx(n){if(window.KittySFX)try{KittySFX.play(n)}catch(e){}}
function save(){try{
 if(scene<3){if(!legacyProtected)localStorage.setItem('kittyarcade-wheres-kitty-progress',JSON.stringify(found.slice(0,3)));}
 else if(!littleRecord.protected){var latest=LittleSearch.read(localStorage.getItem(LittleSearch.KEY));if(latest.protected){littleRecord=latest;return;}var scenes={};LittleSearch.CROPS.forEach(function(v,i){scenes[v.id]=Array.from(new Set(latest.scenes[v.id].concat(found[i+3])));});if(found[scene].length===0)scenes[SCENES[scene].id]=[];localStorage.setItem(LittleSearch.KEY,JSON.stringify({version:1,scenes:scenes}));}
}catch(e){$('status').textContent='You can still look and play. Your finds will stay for this visit.';}}
try{
 var rawText=localStorage.getItem('kittyarcade-wheres-kitty-progress');
 if(rawText!==null){var raw=rawText.length<=8000?JSON.parse(rawText):null;if(Array.isArray(raw)&&raw.length===3&&raw.every(Array.isArray))found=raw.map(function(a,si){return Array.from(new Set(a.filter(function(v){return Number.isInteger(v)&&v>=0&&v<SCENES[si].cats.length})));}).concat([[],[],[]]);else legacyProtected=true;}
}catch(e){legacyProtected=true;}
try{littleRecord=LittleSearch.read(localStorage.getItem(LittleSearch.KEY));}catch(e){littleRecord={protected:true,scenes:LittleSearch.empty()};}
LittleSearch.CROPS.forEach(function(v,i){found[i+3]=littleRecord.scenes[v.id].slice();});
function imageReady(img){return img&&img.complete!==false&&(img.naturalWidth||img.width);}

function buildSprites(si){
 var a=assets[si], s=SCENES[si], list=s.cats, W=s.w,H=s.h;
 a.sprites=[];
 var mc=document.createElement('canvas'); mc.width=W; mc.height=H;
 var mg=mc.getContext('2d'); mg.drawImage(a.maskImg,0,0,W,H);
 var md=mg.getImageData(0,0,W,H).data;
 a.maskData=md;
 var cc=document.createElement('canvas'); cc.width=W; cc.height=H;
 var cg=cc.getContext('2d'); cg.drawImage(a.color,0,0,W,H);
 var cd=cg.getImageData(0,0,W,H);
 for(var i=0;i<list.length;i++){
  var cat=list[i], id=cat.id|| (i+1);
  var x0=cat.bbox[0], y0=cat.bbox[1], x1=cat.bbox[2], y1=cat.bbox[3];
  var tw=x1-x0+1, th=y1-y0+1;
  var spr=document.createElement('canvas'); spr.width=tw; spr.height=th;
  var sg=spr.getContext('2d');
  var img=sg.createImageData(tw,th);
  for(var y=y0;y<=y1;y++){
   for(var x=x0;x<=x1;x++){
    var p=(y*W+x)*4;
    if(md[p]===id){
     var q=((y-y0)*tw+(x-x0))*4;
     img.data[q]=cd.data[p]; img.data[q+1]=cd.data[p+1]; img.data[q+2]=cd.data[p+2]; img.data[q+3]=255;
    }
   }
  }
  sg.putImageData(img,0,0);
  a.sprites[i]={cvs:spr,x:x0,y:y0};
 }
}

SCENES.slice(0,3).forEach(function(s,i){
 var pack={lines:new Image(),color:new Image(),maskImg:new Image(),maskData:null,sprites:[]};
 var left=3;
 function one(){left--; if(!left){try{buildSprites(i)}catch(err){console.error(err)} ready++; if(ready===3){buildLittlePictures();onReady();}}}
 pack.lines.onload=one; pack.color.onload=one; pack.maskImg.onload=one;
 pack.lines.onerror=one; pack.color.onerror=one; pack.maskImg.onerror=one;
 pack.lines.src=s.lines; pack.color.src=s.color; pack.maskImg.src=s.mask;
 assets[i]=pack;
});

function buildLittlePictures(){
 SCENES.slice(3).forEach(function(s,j){var a=assets[s.source],pack={sprites:[]};['lines','color','maskImg'].forEach(function(key){var cv=document.createElement('canvas');cv.width=s.w;cv.height=s.h;cv.getContext('2d').drawImage(a[key],s.crop[0],s.crop[1],s.w,s.h,0,0,s.w,s.h);pack[key]=cv;});assets[j+3]=pack;buildSprites(j+3);});
}

function viewMetrics(){
 var r=board.getBoundingClientRect();
 var cssW=Math.max(1,r.width), cssH=Math.max(1,r.height);
 var bw=board.width||W, bh=board.height||H;
 var scale=Math.min(cssW/bw, cssH/bh);
 return {r:r, scale:scale, ox:(cssW-bw*scale)/2, oy:(cssH-bh*scale)/2};
}
function coords(e){
 var m=viewMetrics();
 return {x:(e.clientX-m.r.left-m.ox)/m.scale, y:(e.clientY-m.r.top-m.oy)/m.scale};
}
function toWorld(p){return {x:(p.x-dx)/zoom,y:(p.y-dy)/zoom}}
function bounds(){var minX=W-W*zoom,minY=H-H*zoom;dx=Math.max(minX,Math.min(0,dx));dy=Math.max(minY,Math.min(0,dy))}
function zoomTo(z,cx,cy){var v=Math.max(1,Math.min(3.6,z));var worldX=(cx-dx)/zoom,worldY=(cy-dy)/zoom;dx=cx-worldX*v;dy=cy-worldY*v;zoom=v;bounds()}

function catAt(wx,wy,radius){
 var a=assets[scene]; if(!a||!a.maskData) return -1;
 var list=SCENES[scene].cats;
 var ix=Math.floor(wx), iy=Math.floor(wy);
 function idAt(x,y){
  if(x<0||y<0||x>=W||y>=H) return 0;
  return a.maskData[(y*W+x)*4];
 }
 var hit=idAt(ix,iy);
 if(hit>0){
  for(var i=0;i<list.length;i++) if((list[i].id||(i+1))===hit) return i;
 }
 // nearest mask pixel within radius (22 CSS px, converted to world by the caller)
 var r=Math.ceil(radius||16), best=-1, bd=1e9;
 for(var y=iy-r;y<=iy+r;y++){
  for(var x=ix-r;x<=ix+r;x++){
   var d=Math.hypot(x-wx,y-wy); if(d>r||d>=bd) continue;
   var v=idAt(x,y); if(!v) continue;
   for(var i=0;i<list.length;i++) if((list[i].id||(i+1))===v){best=i;bd=d;break;}
  }
 }
 return best;
}

function drawWorld(){
 c.save();c.clearRect(0,0,W,H);
 c.translate(dx,dy);c.scale(zoom,zoom);
 var a=assets[scene], list=SCENES[scene].cats, got=found[scene];
 // start from the line art
 if(a&&imageReady(a.lines)) c.drawImage(a.lines,0,0,W,H);
 else {c.fillStyle='#fff';c.fillRect(0,0,W,H)}
 // found kitties fill with their real colors (no circle markers)
 if(a&&a.sprites){
  got.forEach(function(i){
   var spr=a.sprites[i]; if(!spr) return;
   c.drawImage(spr.cvs, spr.x, spr.y);
  });
 }
 // when solved, fade the full colored picture in
 if(reveal>0 && a&&imageReady(a.color)){
  c.save(); c.globalAlpha=reveal; c.drawImage(a.color,0,0,W,H); c.restore();
 }
 if(DEBUG && a&&a.maskData){
  c.save();
  list.forEach(function(cat,i){
   c.strokeStyle=got.indexOf(i)>=0?'#1c8a4a':'#e23b3b';
   c.lineWidth=2;
   c.strokeRect(cat.bbox[0],cat.bbox[1],cat.bbox[2]-cat.bbox[0],cat.bbox[3]-cat.bbox[1]);
   c.beginPath();c.arc(cat.x,cat.y,8,0,7);c.fillStyle='#e23b3b';c.fill();
   c.font='bold 20px system-ui';c.fillText(String(i+1),cat.x+10,cat.y-8);
  });
  c.restore();
 }
 if(hintAt>=0&&performance.now()<hintTime&&got.indexOf(hintAt)<0){
  var h=list[hintAt];c.save();c.lineWidth=5;c.strokeStyle='#e89644';c.setLineDash([10,8]);c.beginPath();c.arc(h.x,h.y,Math.max(58,h.r+24),0,7);c.stroke();c.restore();
 }
 if(missFlash>0){c.save();c.globalAlpha=Math.min(.22,missFlash);c.fillStyle='#7357ec';c.fillRect(0,0,W,H);c.restore()}
 c.restore();
 if(cursor){c.save();c.translate(dx,dy);c.scale(zoom,zoom);c.strokeStyle='#7357ec';c.lineWidth=3/zoom;c.beginPath();c.arc(cursor.x,cursor.y,14/zoom,0,7);c.moveTo(cursor.x-20/zoom,cursor.y);c.lineTo(cursor.x+20/zoom,cursor.y);c.moveTo(cursor.x,cursor.y-20/zoom);c.lineTo(cursor.x,cursor.y+20/zoom);c.stroke();c.restore();}
 if(!won&&got.length===list.length&&list.length){won=true;startWin()}
}
function queuePaint(){if(!paintFrame&&!document.hidden)paintFrame=requestAnimationFrame(paint);}
function paint(ts){
 paintFrame=0;
 if(lastPaint){var dt=Math.min(50,ts-lastPaint);if(animating)reveal=Math.min(1,reveal+.015*(dt/(1000/60)));if(missFlash>0)missFlash=Math.max(0,missFlash-dt/400)}
 lastPaint=ts||lastPaint;
 drawWorld();
 if(animating&&reveal>=1){animating=false;var completed=scene,revision=sceneRevision;setTimeout(function(){if(scene===completed&&sceneRevision===revision&&won)showWin()},700)}
 queuePaint();
}

function makeThumbs(){
 var box=$('found');box.innerHTML='';
 var a=assets[scene];
 SCENES[scene].cats.forEach(function(cat,i){
  var el=document.createElement(little?'button':'div');el.className='kitty';if(little){el.type='button';el.onclick=function(){showClue(i);};}
  el.setAttribute('aria-label','Kitty '+(i+1));
  var cv=document.createElement('canvas');cv.width=80;cv.height=80;el.appendChild(cv);
  box.appendChild(el);
  paintThumb(cv,i);
 });
}
function paintThumb(cv,i){
  var ctx=cv.getContext('2d'),cat=SCENES[scene].cats[i],a=assets[scene];
  var side=little?Math.max(cat.r*1.2,38):Math.max(cat.r*2.6, 56);
  ctx.clearRect(0,0,80,80);
  ctx.save();ctx.beginPath();ctx.arc(40,40,38,0,Math.PI*2);ctx.clip();
  ctx.fillStyle='#fff8e8';ctx.fillRect(0,0,80,80);
  var img=a&&a.lines;
  if(imageReady(img)){
   ctx.drawImage(img, cat.x-side, cat.y-side, side*2, side*2, 0, 0, 80, 80);
  }
  // if found, show the colored crop
  if(found[scene].indexOf(i)>=0 && a&&imageReady(a.color)){
   ctx.drawImage(a.color, cat.x-side, cat.y-side, side*2, side*2, 0, 0, 80, 80);
  }
  ctx.restore();
}
function updateHud(){
 var n=SCENES[scene].cats.length,got=found[scene];
 $('count').textContent=got.length+' / '+n;
 var els=$('found').children;
 for(var i=0;i<els.length;i++){
  var yes=got.indexOf(i)>=0;
  els[i].classList.toggle('done',yes);
  els[i].setAttribute('aria-label','Kitty '+(i+1)+(yes?' found':' not found'));
  if(yes) paintThumb(els[i].querySelector('canvas'), i);
 }
}

function choose(i){
 sceneRevision++;pointers.clear();down=null;hintStage=0;cursor=null;scene=i;little=i>=3;W=SCENES[i].w;H=SCENES[i].h;board.width=W;board.height=H;
 reveal=found[scene].length===SCENES[scene].cats.length?1:0;
 won=found[scene].length===SCENES[scene].cats.length;animating=false;hintAt=-1;zoom=1;dx=0;dy=0;active=true;
 document.querySelectorAll('[data-scene]').forEach(function(b){b.classList.toggle('active',+b.dataset.scene===scene)});
 $('littleLooks').setAttribute('aria-pressed',String(little));$('busyLooks').setAttribute('aria-pressed',String(!little));document.body.classList.toggle('little',little);document.querySelectorAll('[data-scene]').forEach(function(b){b.hidden=(+b.dataset.scene>=3)!==little;});makeThumbs();updateHud();$('overlay').classList.add('hidden');
 $('status').textContent=won?'You found every kitty in this picture! Pick another scene, or restart.':'Find the hidden kitties. Tap one when you spot it!';
 resize();
}
function showWin(){
 $('headline').textContent='You found them all!';
 $('message').textContent='The whole picture has colored in. Explore another scene, or look at this one again.';
 $('play').textContent='Look at the Picture';
 $('overlay').classList.remove('hidden');sfx('fanfare');
}
function startWin(){animating=true;reveal=0;if(matchMedia('(prefers-reduced-motion: reduce)').matches){reveal=1;animating=false;var completed=scene,revision=sceneRevision;setTimeout(function(){if(scene===completed&&sceneRevision===revision&&won)showWin()},700)}sfx('good');$('status').textContent='You found every kitty! Watch the picture color in.';if(window.KittyStickers){KittyStickers.award('wheres-scene');var allDone=true;for(var s=0;s<3;s++){if(!found[s]||found[s].length<SCENES[s].cats.length)allDone=false;}if(allDone)KittyStickers.award('wheres-all');}}

SCENES.forEach(function(s,i){
 var b=document.createElement('button');b.type='button';b.className='tab';b.textContent=s.name;b.dataset.scene=i;
 b.hidden=i>=3;b.onclick=function(){if(tabReady){choose(i);sfx('flip')}};$('scenes').appendChild(b);
});
$('play').onclick=function(){$('overlay').classList.add('hidden');active=true;sfx('click')};
$('zoomIn').onclick=function(){zoomTo(zoom*1.4,W/2,H/2)};
$('zoomOut').onclick=function(){zoomTo(zoom/1.4,W/2,H/2)};
function showClue(index){if(found[scene].indexOf(index)>=0)return;hintAt=index;hintStage=1;hintTime=0;Array.from($('found').children).forEach(function(el,i){el.classList.toggle('clued',i===index)});$('status').textContent='Find the kitty in the glowing picture. Tap Hint to see where to look.';sfx('sparkle');}
$('littleLooks').onclick=function(){if(tabReady)choose(3)};$('busyLooks').onclick=function(){if(tabReady)choose(0)};
$('hint').onclick=function(){
 var list=SCENES[scene].cats,got=found[scene];
 if(got.length>=list.length){$('status').textContent='You already found them all!';return}
 var remaining=list.map(function(_,i){return i}).filter(function(i){return got.indexOf(i)<0});
 if(little&&hintStage===0){showClue(remaining[0]);return;}if(!little||hintAt<0||got.indexOf(hintAt)>=0)hintAt=remaining[Math.floor(Math.random()*remaining.length)];hintStage=0;hintTime=performance.now()+4500;
 var p=list[hintAt];zoomTo(Math.max(zoom,1.45),W/2,H/2);
 dx=W/2-p.x*zoom;dy=H/2-p.y*zoom;bounds();
 $('status').textContent='Look inside the dashed circle!';sfx('sparkle');
};
$('reset').onclick=function(){if(!confirm('Restart this picture? Your found kitties will be cleared.'))return;found[scene]=[];save();choose(scene);sfx('click')};

function findAt(near){var got=found[scene],list=SCENES[scene].cats;if(near>=0&&got.indexOf(near)<0){got.push(near);save();updateHud();hintStage=0;hintAt=-1;Array.from($('found').children).forEach(function(el){el.classList.remove('clued')});sfx('good');$('status').textContent='Nice find! '+got.length+' out of '+list.length+' kitties found.';}else if(near>=0){sfx('tap')}else{missFlash=.18;$('status').textContent='Keep looking! That spot is empty.';sfx('tap')}}
board.addEventListener('keydown',function(e){if(!active)return;var moves={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};if(moves[e.key]){e.preventDefault();cursor=cursor||{x:W/2,y:H/2};cursor.x=Math.max(0,Math.min(W,cursor.x+moves[e.key][0]*18/zoom));cursor.y=Math.max(0,Math.min(H,cursor.y+moves[e.key][1]*18/zoom));}else if(e.key==='Enter'||e.key===' '){e.preventDefault();cursor=cursor||{x:W/2,y:H/2};findAt(catAt(cursor.x,cursor.y,22/(viewMetrics().scale*zoom)));}});
board.addEventListener('pointerdown',function(e){
 if(!active)return;e.preventDefault();try{board.setPointerCapture(e.pointerId)}catch(err){}cursor=null;var p=coords(e);pointers.set(e.pointerId,p);
 if(pointers.size===1){down={p:p,dx:dx,dy:dy,moved:false};lastDist=0}
 if(pointers.size===2){var ar=[].slice.call(pointers.values());lastDist=Math.hypot(ar[0].x-ar[1].x,ar[0].y-ar[1].y);down=null}
});
board.addEventListener('pointermove',function(e){
 if(!pointers.has(e.pointerId))return;e.preventDefault();var p=coords(e);pointers.set(e.pointerId,p);
 if(pointers.size===2){var a=[].slice.call(pointers.values()),dist=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);var mid={x:(a[0].x+a[1].x)/2,y:(a[0].y+a[1].y)/2};if(lastDist)zoomTo(zoom*dist/lastDist,mid.x,mid.y);lastDist=dist;down=null}
 else if(down){var m=Math.hypot(p.x-down.p.x,p.y-down.p.y);if(m>8)down.moved=true;if(down.moved){dx=down.dx+p.x-down.p.x;dy=down.dy+p.y-down.p.y;bounds()}}
});
function release(e){
 if(!pointers.has(e.pointerId))return;var p=coords(e);pointers.delete(e.pointerId);
 if(!pointers.size&&down&&!down.moved&&$('overlay').classList.contains('hidden')){
  var w=toWorld(p),got=found[scene],list=SCENES[scene].cats;
  var vm=viewMetrics(),cssPerWorld=vm.scale*zoom,hitR=cssPerWorld>0?22/cssPerWorld:40;
  var near=catAt(w.x,w.y,hitR);
  findAt(near);
 }
 if(!pointers.size){down=null;lastDist=0}else{down=null;lastDist=0}
}
board.addEventListener('pointerup',release);function cancelPointer(e){pointers.delete(e.pointerId);down=null;lastDist=0;}board.addEventListener('pointercancel',cancelPointer);board.addEventListener('lostpointercapture',cancelPointer);
board.addEventListener('wheel',function(e){e.preventDefault();var p=coords(e);zoomTo(zoom*(e.deltaY<0?1.17:1/1.17),p.x,p.y)},{passive:false});
window.addEventListener('keydown',function(e){
 if(e.key==='+'||e.key==='=')zoomTo(zoom*1.2,W/2,H/2);
 if(e.key==='-')zoomTo(zoom/1.2,W/2,H/2);
 if(e.key==='Escape'){if(!active)return;$('overlay').classList.add('hidden')}
});
function resize(){
 var f=frame.getBoundingClientRect(),maxW=f.width,maxH=f.height,bw=8;
 var contentW=Math.min(Math.max(1,maxW-bw), Math.max(1,maxH-bw)*(W/H));
 var contentH=contentW*H/W;
 border.style.boxSizing='content-box';
 border.style.width=contentW+'px';
 border.style.height=contentH+'px';
 board.style.width=contentW+'px';
 board.style.height=contentH+'px';
}
window.addEventListener('resize',resize);
if(window.ResizeObserver)new ResizeObserver(resize).observe(frame);
function onReady(){
 tabReady=true;choose(0);active=false;$('overlay').classList.remove('hidden');resize();queuePaint();
}
document.addEventListener('visibilitychange',function(){cancelAnimationFrame(paintFrame);paintFrame=0;if(!document.hidden){lastPaint=0;queuePaint();}});
window.KittySearch={snapshot:function(){return {scene:SCENES[scene].id,index:scene,little:little,found:found.map(function(a){return a.slice()}),zoom:zoom,dx:dx,dy:dy,width:W,height:H,ready:tabReady,hintAt:hintAt,hintStage:hintStage,won:won,protected:littleRecord.protected,legacyProtected:legacyProtected,cursor:cursor&&Object.assign({},cursor)}},cats:function(){return SCENES[scene].cats.map(function(c){return Object.assign({},c)})}};
})();
