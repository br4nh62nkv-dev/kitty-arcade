/* Where's Kitty: hand-drawn coloring pages; a found kitty fills with exactly its own
   pixels from the finished picture (art/<scene>-masks.png says which pixels). */
(function(){
'use strict';
var D=window.WheresKittyData,SCENES=D.SCENES,BIG=D.PICTURES.length;
var board=document.getElementById('board'),c=board.getContext('2d');
var frame=document.getElementById('frame');
function $(id){return document.getElementById(id);}
function sfx(n){if(window.KittySFX)try{KittySFX.play(n);}catch(e){}}
var reduced=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- saved progress ---------- */
var record;try{record=D.read(localStorage.getItem(D.KEY));}catch(e){record={protected:true,scenes:D.empty()};}
var found=SCENES.map(function(s){return record.scenes[s.id].slice();});
var storageNote=false;
function save(cleared){
 if(record.protected)return;
 try{
  var latest=D.read(localStorage.getItem(D.KEY));
  if(latest.protected){record=latest;return;}
  localStorage.setItem(D.KEY,D.merge(latest,found,cleared||null));
 }catch(e){if(!storageNote){storageNote=true;say('You can keep playing. Your finds will stay for this visit.',true);}}
}

/* ---------- art ---------- */
var ART={};// art id -> {lines,final,mask:Uint8Array(w*h),sprites:{id:{cvs,x,y}},ready}
var ARTS=D.PICTURES.map(function(p){return p.art;});
var loaded=0,tabReady=false;
function loadArt(name,i){
 var a={lines:new Image(),final:new Image(),maskImg:new Image(),mask:null,sprites:{},ready:false,failed:false},left=3;
 function one(ok){if(!ok)a.failed=true;left--;if(left)return;try{if(!a.failed)build(name,a);}catch(err){a.failed=true;console.error(err);}a.ready=!a.failed;loaded++;if(name===SCENES[scene].art){queuePaint();makeThumbs();}if(loaded===ARTS.length)allLoaded();}
 ['lines','final','maskImg'].forEach(function(k){a[k].decoding='async';a[k].onload=function(){one(true);};a[k].onerror=function(){one(false);};});
 a.lines.src='art/'+name+'-lines.webp';a.final.src='art/'+name+'-final.webp';a.maskImg.src='art/'+name+'-masks.png';
 ART[name]=a;
}
function build(name,a){
 var p=D.PICTURES[ARTS.indexOf(name)],W=p.w,H=p.h;
 var mc=document.createElement('canvas');mc.width=W;mc.height=H;
 var mg=mc.getContext('2d',{willReadFrequently:true});mg.imageSmoothingEnabled=false;mg.drawImage(a.maskImg,0,0,W,H);
 var md=mg.getImageData(0,0,W,H).data,mask=new Uint8Array(W*H);
 for(var i=0,j=0;i<mask.length;i++,j+=4)mask[i]=md[j];
 a.mask=mask;
 var fc=document.createElement('canvas');fc.width=W;fc.height=H;
 var fg=fc.getContext('2d',{willReadFrequently:true});fg.drawImage(a.final,0,0,W,H);
 p.cats.forEach(function(cat,k){
  var id=k+1,b=cat.bbox,x0=Math.max(0,b[0]-2),y0=Math.max(0,b[1]-2),x1=Math.min(W-1,b[2]+2),y1=Math.min(H-1,b[3]+2),tw=x1-x0+1,th=y1-y0+1;
  var src=fg.getImageData(x0,y0,tw,th),out=new ImageData(tw,th);
  for(var y=0;y<th;y++)for(var x=0;x<tw;x++){var q=(y*tw+x)*4;if(mask[(y+y0)*W+x+x0]===id){out.data[q]=src.data[q];out.data[q+1]=src.data[q+1];out.data[q+2]=src.data[q+2];out.data[q+3]=255;}}
  var s=document.createElement('canvas');s.width=tw;s.height=th;s.getContext('2d').putImageData(out,0,0);
  a.sprites[id]={cvs:s,x:x0,y:y0};
 });
}

/* ---------- view state ---------- */
var scene=0,W=1920,H=1080,zoom=1,dx=0,dy=0,reveal=0,revealing=false,won=false,active=false;
var hintAt=-1,hintUntil=0,missFlash=0,cursor=null,sceneRevision=0,paintFrame=0,lastPaint=0,statusTimer=0;
var pointers=new Map(),down=null,lastDist=0,view={scale:1,left:0,top:0,w:1,h:1};
var MAXZ=4;
function S(){return SCENES[scene];}
function artOf(s){return ART[s.art];}
function layout(){
 var vw=window.innerWidth,vh=window.innerHeight,r=frame.getBoundingClientRect(),portrait=vh>vw;
 var rl=$('railLeft').getBoundingClientRect(),rr=$('railRight').getBoundingClientRect(),f=$('found'),fr=f.offsetParent?f.getBoundingClientRect():null;
 function fit(top,bottom,left,right){var aw=Math.max(1,right-left),ah=Math.max(1,bottom-top),s=Math.min(aw/W,ah/H),w=W*s,h=H*s;return {scale:s,x:left+(aw-w)/2,y:top+(ah-h)/2,w:w,h:h};}
 /* would a kitty sit under a floating panel at this fit? */
 function covered(v,rects){return S().cats.some(function(c){var b=c.bbox,x0=v.x+b[0]*v.scale-6,y0=v.y+b[1]*v.scale-6,x1=v.x+b[2]*v.scale+6,y1=v.y+b[3]*v.scale+6;return rects.some(function(q){return q&&x1>q.left&&x0<q.right&&y1>q.top&&y0<q.bottom;});});}
 var v;
 if(portrait){v=fit(Math.max(rl.bottom,rr.bottom)+8,fr?fr.top-8:vh,0,vw);}
 else{
  v=fit(0,vh,0,vw);
  if(covered(v,[rl,rr,fr]))v=fit(0,vh,rl.right+6,rr.left-6);
  if(covered(v,[fr]))v=fit(0,fr.top-6,rl.right+6,rr.left-6);
 }
 view={scale:v.scale,left:v.x-r.left,top:v.y-r.top,w:v.w,h:v.h};
 board.style.width=v.w+'px';board.style.height=v.h+'px';board.style.left=view.left+'px';board.style.top=view.top+'px';
 queuePaint();
}
window.addEventListener('resize',layout);
if(window.ResizeObserver)new ResizeObserver(layout).observe(document.documentElement);
function coords(e){var r=board.getBoundingClientRect();return {x:(e.clientX-r.left)*W/Math.max(1,r.width),y:(e.clientY-r.top)*H/Math.max(1,r.height)};}
function toWorld(p){return {x:(p.x-dx)/zoom,y:(p.y-dy)/zoom};}
function bounds(){dx=Math.max(W-W*zoom,Math.min(0,dx));dy=Math.max(H-H*zoom,Math.min(0,dy));}
function zoomTo(z,cx,cy){var v=Math.max(1,Math.min(MAXZ,z)),wx=(cx-dx)/zoom,wy=(cy-dy)/zoom;dx=cx-wx*v;dy=cy-wy*v;zoom=v;bounds();queuePaint();updateZoomButtons();}
function updateZoomButtons(){$('zoomIn').disabled=zoom>=MAXZ-1e-3;$('zoomOut').disabled=zoom<=1+1e-3;}

/* ---------- finding ---------- */
/* Returns the index (in this scene's list) of the kitty under or nearest to (wx,wy) within
   radius world px. The nearest kitty always wins, found or not, so a tap is never
   handed to a different kitty that is farther away. */
function catAt(wx,wy,radius){
 var s=S(),a=artOf(s);if(!a||!a.mask)return -1;
 var off=s.crop?[s.crop[0],s.crop[1]]:[0,0],FW=D.PICTURES[s.little?s.source:scene].w,FH=D.PICTURES[s.little?s.source:scene].h;
 var ids={};s.cats.forEach(function(cat,i){ids[cat.id]=i;});
 function idAt(x,y){if(x<0||y<0||x>=W||y>=H)return 0;var X=x+off[0],Y=y+off[1];if(X<0||Y<0||X>=FW||Y>=FH)return 0;var v=a.mask[Y*FW+X];return v in ids?v:0;}
 var ix=Math.floor(wx),iy=Math.floor(wy),hit=idAt(ix,iy);if(hit)return ids[hit];
 var r=Math.ceil(radius),best=-1,bd=Infinity;
 for(var y=iy-r;y<=iy+r;y++)for(var x=ix-r;x<=ix+r;x++){var d=(x-wx)*(x-wx)+(y-wy)*(y-wy);if(d>r*r||d>=bd)continue;var v=idAt(x,y);if(v){best=ids[v];bd=d;}}
 return best;
}
function tapRadius(){var cssPerWorld=view.scale*zoom;return Math.min(160,44/Math.max(.05,cssPerWorld));}
function findAt(i){
 var got=found[scene],list=S().cats;
 if(i>=0&&got.indexOf(i)<0){
  got.push(i);save();hintAt=-1;sfx('good');updateHud();
  if(got.length<list.length)say(pick(['Nice find!','You found one!','Great looking!','There it is!'])+' '+got.length+' of '+list.length+' kitties.');
  queuePaint();if(got.length===list.length)startWin();
 }else if(i>=0){sfx('tap');say('You already found that kitty.');}
 else{missFlash=1;sfx('tap');say('Keep looking!');queuePaint();}
}
function pick(a){return a[Math.floor(Math.random()*a.length)];}

/* ---------- drawing ---------- */
function drawWorld(now){
 var s=S(),a=artOf(s),got=found[scene];
 c.setTransform(1,0,0,1,0,0);c.fillStyle='#fff';c.fillRect(0,0,W,H);
 c.save();c.translate(dx,dy);c.scale(zoom,zoom);if(s.crop)c.translate(-s.crop[0],-s.crop[1]);
 if(a&&a.ready){
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  c.drawImage(a.lines,0,0);
  got.forEach(function(i){var sp=a.sprites[s.cats[i].id];if(sp)c.drawImage(sp.cvs,sp.x,sp.y);});
  if(reveal>0){c.globalAlpha=reveal;c.drawImage(a.final,0,0);c.globalAlpha=1;}
 }
 c.restore();
 c.save();c.translate(dx,dy);c.scale(zoom,zoom);
 if(a&&!a.ready){c.fillStyle='#8a83a8';c.font='bold 40px system-ui';c.textAlign='center';c.fillText(a.failed?'This picture could not load. Try again soon.':'Loading the picture...',W/2,H/2);}
 if(hintAt>=0&&now<hintUntil&&got.indexOf(hintAt)<0){
  var h=s.cats[hintAt],t=(hintUntil-now)/4500;c.lineWidth=6/zoom+2;c.strokeStyle='#e8893a';c.setLineDash([16/zoom+6,12/zoom+4]);c.lineDashOffset=reduced?0:-now/40;
  c.beginPath();c.arc(h.x,h.y,Math.max(h.r+30,70/zoom),0,Math.PI*2);c.stroke();c.setLineDash([]);
 }
 if(cursor){var cr=18/zoom;c.strokeStyle='#7357ec';c.lineWidth=4/zoom;c.beginPath();c.arc(cursor.x,cursor.y,cr,0,7);c.moveTo(cursor.x-cr*1.6,cursor.y);c.lineTo(cursor.x+cr*1.6,cursor.y);c.moveTo(cursor.x,cursor.y-cr*1.6);c.lineTo(cursor.x,cursor.y+cr*1.6);c.stroke();}
 c.restore();
 if(missFlash>0){c.fillStyle='rgba(115,87,236,'+(0.12*missFlash)+')';c.fillRect(0,0,W,H);}
}
function queuePaint(){if(!paintFrame&&!document.hidden)paintFrame=requestAnimationFrame(paint);}
function paint(ts){
 paintFrame=0;var now=performance.now(),dt=lastPaint?Math.min(60,now-lastPaint):16;lastPaint=now;
 if(revealing){reveal=Math.min(1,reveal+dt/1400);if(reveal>=1){revealing=false;var sc=scene,rev=sceneRevision;setTimeout(function(){if(sc===scene&&rev===sceneRevision&&won)showWin();},600);}}
 if(missFlash>0)missFlash=Math.max(0,missFlash-dt/350);
 drawWorld(now);
 if(revealing||missFlash>0||(hintAt>=0&&now<hintUntil))queuePaint();else lastPaint=0;
}
document.addEventListener('visibilitychange',function(){if(document.hidden){cancelAnimationFrame(paintFrame);paintFrame=0;}else{lastPaint=0;queuePaint();}});

/* ---------- thumbnails, count, status ---------- */
function thumbCrop(cat){var side=Math.max(cat.r*1.5,44);return [cat.x-side,cat.y-side,side*2];}
function paintThumb(cv,i){
 var s=S(),a=artOf(s),cat=s.cats[i],ctx=cv.getContext('2d'),k=thumbCrop(cat),ox=s.crop?s.crop[0]:0,oy=s.crop?s.crop[1]:0;
 ctx.clearRect(0,0,cv.width,cv.height);ctx.fillStyle='#fff';ctx.fillRect(0,0,cv.width,cv.height);
 if(!a||!a.ready)return;
 var img=found[scene].indexOf(i)>=0?a.final:a.lines;
 ctx.drawImage(img,k[0]+ox,k[1]+oy,k[2],k[2],0,0,cv.width,cv.height);
}
function makeThumbs(){
 var box=$('found');box.innerHTML='';
 S().cats.forEach(function(cat,i){var el=document.createElement('div');el.className='kitty';var cv=document.createElement('canvas');cv.width=96;cv.height=96;el.appendChild(cv);box.appendChild(el);});
 updateHud();
}
function updateHud(){
 var n=S().cats.length,got=found[scene];$('count').textContent=got.length+' / '+n;
 Array.from($('found').children).forEach(function(el,i){var yes=got.indexOf(i)>=0;el.classList.toggle('done',yes);el.setAttribute('aria-label','Kitty '+(i+1)+(yes?', found':', still hiding'));el.setAttribute('role','img');paintThumb(el.firstChild,i);});
}
function say(text,sticky){var st=$('status');st.textContent=text;st.classList.remove('quiet');clearTimeout(statusTimer);if(!sticky)statusTimer=setTimeout(function(){st.classList.add('quiet');},3200);}

/* ---------- pictures ---------- */
function choose(i){
 sceneRevision++;pointers.clear();down=null;cursor=null;hintAt=-1;scene=i;var s=S();W=s.w;H=s.h;board.width=W;board.height=H;
 zoom=1;dx=0;dy=0;won=found[i].length>=s.cats.length;reveal=won?1:0;revealing=false;active=true;
 makeThumbs();updateZoomButtons();layout();
 say(won?'You found every kitty here! Pick another picture, or restart this one.':'Find the '+s.cats.length+' hidden kitties in '+s.name+'.');
 queuePaint();
}
function pickButtons(){
 [['bigPicks',0,BIG],['littlePicks',BIG,SCENES.length]].forEach(function(g){
  var row=$(g[0]);row.innerHTML='';
  for(var i=g[1];i<g[2];i++)(function(i){
   var s=SCENES[i],b=document.createElement('button');b.type='button';b.className='pick tab';b.dataset.scene=i;
   var cv=document.createElement('canvas');cv.width=320;cv.height=180;b.appendChild(cv);
   var name=document.createElement('span');name.textContent=s.name;b.appendChild(name);var small=document.createElement('small');b.appendChild(small);
   b.onclick=function(){if(!tabReady)return;closeCards();choose(i);sfx('flip');};row.appendChild(b);
  })(i);
 });
 refreshPicks();
}
function refreshPicks(){
 document.querySelectorAll('.pick').forEach(function(b){
  var i=+b.dataset.scene,s=SCENES[i],a=artOf(s),n=found[i].length,done=n>=s.cats.length,cv=b.querySelector('canvas'),ctx=cv.getContext('2d');
  b.classList.toggle('active',i===scene);b.classList.toggle('complete',done);
  b.querySelector('small').textContent=done?'All '+s.cats.length+' found':n?n+' of '+s.cats.length+' found':s.cats.length+' kitties';
  b.setAttribute('aria-label',s.name+', '+b.querySelector('small').textContent);
  ctx.fillStyle='#fff';ctx.fillRect(0,0,cv.width,cv.height);
  if(a&&a.ready){var k=s.crop||[0,0,s.w,s.h],sc=Math.max(cv.width/k[2],cv.height/k[3]),w=k[2]*sc,h=k[3]*sc;ctx.drawImage(done?a.final:a.lines,k[0],k[1],k[2],k[3],(cv.width-w)/2,(cv.height-h)/2,w,h);}
 });
}

/* ---------- cards ---------- */
function openCard(id){closeCards();$(id).classList.remove('hidden');active=false;var b=$(id).querySelector('button:not([hidden])');if(b)try{b.focus({preventScroll:true});}catch(e){}}
function closeCards(){['overlay','restartCard','chooser'].forEach(function(id){$(id).classList.add('hidden');});active=true;}
function cardOpen(){return ['overlay','restartCard','chooser'].some(function(id){return !$(id).classList.contains('hidden');});}
function startWin(){
 won=true;revealing=!reduced;reveal=reduced?1:0;sfx('good');say('You found every kitty! Watch the picture color in.',true);
 if(reduced){var sc=scene,rev=sceneRevision;setTimeout(function(){if(sc===scene&&rev===sceneRevision&&won)showWin();},600);}
 if(window.KittyStickers){try{KittyStickers.award('wheres-scene');if(D.allBigDone(found))KittyStickers.award('wheres-all');}catch(e){}}
 queuePaint();
}
function nextIndex(){var s=S(),start=s.little?BIG:0,end=s.little?SCENES.length:BIG;for(var k=1;k<=end-start;k++){var j=start+(scene-start+k)%(end-start);if(found[j].length<SCENES[j].cats.length)return j;}return start+(scene-start+1)%(end-start);}
function showWin(){
 $('headline').textContent='You found them all!';
 $('message').textContent='Every kitty in '+S().name+' is found, and the whole page is colored in.';
 $('play').textContent='Look at the picture';$('next').hidden=false;openCard('overlay');sfx('fanfare');say('All '+S().cats.length+' kitties found!');
}
$('play').onclick=function(){closeCards();sfx('click');queuePaint();};
$('next').onclick=function(){closeCards();choose(nextIndex());sfx('flip');};
$('pictures').onclick=function(){if(!tabReady)return;refreshPicks();openCard('chooser');};
$('chooserClose').onclick=function(){closeCards();};
$('reset').onclick=function(){if(!tabReady)return;if(!found[scene].length){say('No kitties found here yet. Keep looking!');return;}openCard('restartCard');};
$('restartNo').onclick=function(){closeCards();};
$('restartYes').onclick=function(){found[scene]=[];save(S().id);closeCards();choose(scene);sfx('click');};
['overlay','restartCard','chooser'].forEach(function(id){$(id).addEventListener('click',function(e){if(e.target===$(id)&&id!=='overlay')closeCards();});});
$('zoomIn').onclick=function(){zoomTo(zoom*1.5,W/2,H/2);};
$('zoomOut').onclick=function(){zoomTo(zoom/1.5,W/2,H/2);};
$('hint').onclick=function(){
 var list=S().cats,got=found[scene];
 if(got.length>=list.length){say('You already found them all!');return;}
 var rest=list.map(function(_,i){return i;}).filter(function(i){return got.indexOf(i)<0;});
 if(hintAt<0||got.indexOf(hintAt)>=0||rest.length===1)hintAt=rest[Math.floor(Math.random()*rest.length)];
 var h=list[hintAt],want=Math.max(1.6,Math.min(3,110/(2*h.r*view.scale)));zoomTo(Math.max(zoom,want),W/2,H/2);
 dx=W/2-h.x*zoom;dy=H/2-h.y*zoom;bounds();hintUntil=performance.now()+4500;
 say('Look inside the dashed circle!');sfx('sparkle');queuePaint();
};

/* ---------- input ---------- */
board.addEventListener('pointerdown',function(e){
 if(!active||!tabReady)return;e.preventDefault();try{board.setPointerCapture(e.pointerId);}catch(err){}cursor=null;var p=coords(e);pointers.set(e.pointerId,p);
 if(pointers.size===1){down={p:p,dx:dx,dy:dy,moved:false};lastDist=0;}
 else if(pointers.size===2){var ar=Array.from(pointers.values());lastDist=Math.hypot(ar[0].x-ar[1].x,ar[0].y-ar[1].y);down=null;}
});
board.addEventListener('pointermove',function(e){
 if(!pointers.has(e.pointerId))return;e.preventDefault();var p=coords(e);pointers.set(e.pointerId,p);
 if(pointers.size===2){var a=Array.from(pointers.values()),dist=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y),mid={x:(a[0].x+a[1].x)/2,y:(a[0].y+a[1].y)/2};if(lastDist)zoomTo(zoom*dist/lastDist,mid.x,mid.y);lastDist=dist;down=null;}
 else if(down){var m=Math.hypot(p.x-down.p.x,p.y-down.p.y)*view.scale;if(m>9)down.moved=true;if(down.moved){dx=down.dx+p.x-down.p.x;dy=down.dy+p.y-down.p.y;bounds();queuePaint();}}
});
function release(e){
 if(!pointers.has(e.pointerId))return;var p=coords(e);pointers.delete(e.pointerId);
 if(!pointers.size&&down&&!down.moved&&active&&!cardOpen()){var w=toWorld(p);findAt(catAt(w.x,w.y,tapRadius()));}
 down=null;lastDist=0;
}
function cancelPointer(e){pointers.delete(e.pointerId);down=null;lastDist=0;}
board.addEventListener('pointerup',release);board.addEventListener('pointercancel',cancelPointer);board.addEventListener('lostpointercapture',cancelPointer);
board.addEventListener('wheel',function(e){e.preventDefault();var p=coords(e);zoomTo(zoom*(e.deltaY<0?1.15:1/1.15),p.x,p.y);},{passive:false});
board.addEventListener('keydown',function(e){
 if(!active)return;var moves={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]},step=Math.max(12,W/60);
 if(moves[e.key]){e.preventDefault();cursor=cursor||{x:W/2,y:H/2};cursor.x=Math.max(0,Math.min(W,cursor.x+moves[e.key][0]*step/zoom));cursor.y=Math.max(0,Math.min(H,cursor.y+moves[e.key][1]*step/zoom));queuePaint();}
 else if(e.key==='Enter'||e.key===' '){e.preventDefault();cursor=cursor||{x:W/2,y:H/2};findAt(catAt(cursor.x,cursor.y,tapRadius()));}
});
window.addEventListener('keydown',function(e){
 if(e.key==='Escape'&&cardOpen()){closeCards();return;}
 if(cardOpen())return;
 if(e.key==='+'||e.key==='=')zoomTo(zoom*1.25,W/2,H/2);
 if(e.key==='-'||e.key==='_')zoomTo(zoom/1.25,W/2,H/2);
});

/* ---------- start ---------- */
var HOME_ICON='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9.5h13V10"/><path d="M10 19.5v-5h4v5"/></svg><span>Home</span>';
function homeButton(){var a=document.querySelector('#railLeft a.ka-home');if(!a)return;if(window.KittyUI&&KittyUI.homeHref)try{a.href=KittyUI.homeHref();}catch(e){}if(a.innerHTML!==HOME_ICON)a.innerHTML=HOME_ICON;a.setAttribute('aria-label','Back to Kitty Arcade');}
homeButton();if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){homeButton();layout();});
window.addEventListener('load',function(){homeButton();layout();});
function allLoaded(){tabReady=true;pickButtons();updateHud();queuePaint();}
ARTS.forEach(loadArt);
pickButtons();choose(0);active=false;$('overlay').classList.remove('hidden');
if(record.protected)say('Your saved finds could not be read, so this visit will not change them.',true);

/* Test hook used by the browser checks. */
window.KittySearch={
 snapshot:function(){return {scene:S().id,index:scene,little:!!S().little,found:found.map(function(a){return a.slice();}),zoom:zoom,dx:dx,dy:dy,width:W,height:H,ready:tabReady,hintAt:hintAt,won:won,protected:record.protected,cursor:cursor&&Object.assign({},cursor),view:Object.assign({},view),tapRadius:tapRadius()};},
 cats:function(){return S().cats.map(function(c){return Object.assign({},c);});},
 catAt:function(x,y,r){return catAt(x,y,r===undefined?tapRadius():r);},
 pixel:function(x,y){var s=S(),a=artOf(s);if(!a||!a.mask)return -1;var ox=s.crop?s.crop[0]:0,oy=s.crop?s.crop[1]:0,FW=D.PICTURES[s.little?s.source:scene].w;return a.mask[(Math.floor(y)+oy)*FW+Math.floor(x)+ox];}
};
})();
