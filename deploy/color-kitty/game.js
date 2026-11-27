(function(){
'use strict';
var Studio=ColorStudio,CATS=Studio.PAGES.map(function(p){return p.id});
var canvas=document.getElementById('art'),c=canvas.getContext('2d',{willReadFrequently:true});
var paper=document.getElementById('paper');
var template='tabby',mode='edit',tool='fill',color='#e85d04',brush=12,scene='garden',dance='wiggle',tick=0,lastTs=0;
var dragging=false,undo=[],redo=[],reduced=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var palette=['#ffffff','#1d1a2f','#e85d04','#f4c20d','#e41d5e','#5c2d91','#0077b6','#2a9d4a'];
var recent=[], assets={}, zoom=1, dx=0, dy=0, pointers=new Map(), down=null, lastDist=0, pinchSession=false, lastPt=null;
var W=700,H=1000, wheelHSV={h:24,s:1,v:1},stampShape='star',loading=false,restoring=false,loadTicket=0,frameId=0,paintKey='',revision=0,paintedAt=0,keyboardPoint=null;
var ink=document.createElement('canvas');

function $(id){return document.getElementById(id)}
function sfx(name){if(window.KittySFX)try{KittySFX.play(name)}catch(e){}}
function current(){var a=assets[template];return a&&a.ready?a:null}
function loadStorage(id){try{var d=localStorage.getItem('kittyarcade-color-kitty-'+id);if(d)return d}catch(e){} return null}
function store(id){
 id=id||template;var a=assets[id];if(!a||!a.ready)return;
 if(a.protected){$('hint').textContent='Your saved picture is safe. You can still color for this visit.';return}
 if(!a.dirty)return;
 try{
  localStorage.setItem('kittyarcade-color-kitty-'+id, a.paint.toDataURL('image/png'));
  a.dirty=false;
  if(id===template)localStorage.setItem('kittyarcade-color-kitty-selected', template);
 }catch(e){$('hint').textContent='Storage is full. You can still color and save a picture.'}
}
try{var savedSel=localStorage.getItem('kittyarcade-color-kitty-selected');if(CATS.indexOf(savedSel)>=0)template=savedSel}catch(e){}

function snapshot(){var a=current();if(!a)return;undo.push(a.paint.toDataURL());if(undo.length>18)undo.shift();redo=[];buttons()}
function buttons(){$('undo').disabled=restoring||!undo.length;$('redo').disabled=restoring||!redo.length}
function restoreFromUrl(url, onto, cb){var im=new Image();im.onload=function(){var g=onto.getContext('2d');g.clearRect(0,0,onto.width,onto.height);g.drawImage(im,0,0);revision++;if(cb)cb(true)};im.onerror=function(){if(cb)cb(false)};if(typeof url!=='string'||url.length>4200000||!url.startsWith('data:image/png;base64,')){if(cb)cb(false);return}im.src=url}
function setCanvasSize(w,h){W=w;H=h;canvas.width=w;canvas.height=h;paper.style.aspectRatio=w+'/'+h;zoom=1;dx=0;dy=0}

async function finishCat(name){
 var a=assets[name];
 a.w=a.lines.naturalWidth;a.h=a.lines.naturalHeight;
 a.paint=document.createElement('canvas');a.paint.width=a.w;a.paint.height=a.h;
 var mc=document.createElement('canvas');mc.width=a.w;mc.height=a.h;
 var mg=mc.getContext('2d');mg.drawImage(a.mask,0,0);
 a.maskData=mg.getImageData(0,0,a.w,a.h).data;
 // Black mask pixels delimit fill regions. Convert that channel to alpha for
 // NEW strokes, retaining every pixel of previously saved pictures unchanged.
 var clip=mg.createImageData(a.w,a.h);for(var i=0;i<a.maskData.length;i+=4){clip.data[i]=clip.data[i+1]=clip.data[i+2]=255;clip.data[i+3]=a.maskData[i]}
 mg.clearRect(0,0,a.w,a.h);mg.putImageData(clip,0,0);a.clip=mc;a.mask=null;
 var stored=loadStorage(name);
 if(stored)await new Promise(function(resolve){restoreFromUrl(stored,a.paint,function(ok){a.protected=!ok;resolve()})});a.dirty=false;a.ready=true;
}

function hexToRgb(hex){var n=parseInt(hex.slice(1),16);return [(n>>16)&255,(n>>8)&255,n&255,255]}
function rgbToHex(r,g,b){return '#'+[r,g,b].map(function(v){return ('0'+v.toString(16)).slice(-2)}).join('')}
function hsvToRgb(h,s,v){
 var c=v*s, x=c*(1-Math.abs((h/60)%2-1)), m=v-c, r=0,g=0,b=0;
 if(h<60){r=c;g=x}else if(h<120){r=x;g=c}else if(h<180){g=c;b=x}else if(h<240){g=x;b=c}else if(h<300){r=x;b=c}else{r=c;b=x}
 return [Math.round((r+m)*255),Math.round((g+m)*255),Math.round((b+m)*255)]
}
function floodFill(px,py,hex){
 var a=current();if(!a)return false;
 var w=a.w,h=a.h;
 if(px<0||py<0||px>=w||py>=h)return false;
 var mi=(py*w+px)*4;
 if(a.maskData[mi]<128)return false;
 var pc=a.paint.getContext('2d',{willReadFrequently:true});
 var img=pc.getImageData(0,0,w,h),d=img.data;
 var ti=(py*w+px)*4;
 var tr=d[ti],tg=d[ti+1],tb=d[ti+2],ta=d[ti+3];
 var nr=hexToRgb(hex);
 if(tr===nr[0]&&tg===nr[1]&&tb===nr[2]&&ta===nr[3])return false;
 var match=function(i){return d[i]===tr&&d[i+1]===tg&&d[i+2]===tb&&d[i+3]===ta};
 var stack=[px,py], seen=new Uint8Array(w*h);
 seen[py*w+px]=1;
 while(stack.length){
  var y=stack.pop(),x=stack.pop();
  var lx=x;while(lx>0&&!seen[y*w+lx-1]&&a.maskData[(y*w+lx-1)*4]>=128&&match((y*w+lx-1)*4))lx--;
  var rx=x;while(rx<w-1&&!seen[y*w+rx+1]&&a.maskData[(y*w+rx+1)*4]>=128&&match((y*w+rx+1)*4))rx++;
  for(var i=lx;i<=rx;i++){
   var p=(y*w+i)*4;d[p]=nr[0];d[p+1]=nr[1];d[p+2]=nr[2];d[p+3]=255;seen[y*w+i]=1;
   if(y>0&&!seen[(y-1)*w+i]&&a.maskData[((y-1)*w+i)*4]>=128&&match(((y-1)*w+i)*4)){stack.push(i,y-1);seen[(y-1)*w+i]=1}
   if(y<h-1&&!seen[(y+1)*w+i]&&a.maskData[((y+1)*w+i)*4]>=128&&match(((y+1)*w+i)*4)){stack.push(i,y+1);seen[(y+1)*w+i]=1}
  }
 }
 pc.putImageData(img,0,0);a.dirty=true;return true;
}

function viewMetrics(){
 var r=canvas.getBoundingClientRect();
 var cssW=Math.max(1,r.width), cssH=Math.max(1,r.height);
 var bw=canvas.width||W, bh=canvas.height||H;
 var scale=Math.min(cssW/bw, cssH/bh);
 return {r:r, scale:scale, ox:(cssW-bw*scale)/2, oy:(cssH-bh*scale)/2};
}
function coords(e){
 var m=viewMetrics();
 return {x:(e.clientX-m.r.left-m.ox)/m.scale, y:(e.clientY-m.r.top-m.oy)/m.scale};
}
function toWorld(p){return {x:(p.x-dx)/zoom,y:(p.y-dy)/zoom}}
function bounds(){var minX=W-W*zoom,minY=H-H*zoom;dx=Math.max(minX,Math.min(0,dx));dy=Math.max(minY,Math.min(0,dy))}
function zoomTo(z,cx,cy){var v=Math.max(1,Math.min(4,z));var wx=(cx-dx)/zoom,wy=(cy-dy)/zoom;dx=cx-wx*v;dy=cy-wy*v;zoom=v;bounds()}

function inkLayer(a){if(ink.width!==a.w||ink.height!==a.h){ink.width=a.w;ink.height=a.h}var g=ink.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.clearRect(0,0,a.w,a.h);return g}
function applyInk(a,g,erase){g.globalCompositeOperation='destination-in';g.drawImage(a.clip,0,0);var pc=a.paint.getContext('2d');pc.save();pc.globalCompositeOperation=erase?'destination-out':'source-over';pc.drawImage(ink,0,0);pc.restore();a.dirty=true;revision++}
function paintStamp(x,y){var a=current();if(!a)return false;var ix=Math.floor(x),iy=Math.floor(y);if(ix<0||iy<0||ix>=a.w||iy>=a.h||a.maskData[(iy*a.w+ix)*4]<128)return false;var g=inkLayer(a),ps=Studio.points(stampShape,Math.max(32,brush*2.8));g.fillStyle=color;g.beginPath();ps.forEach(function(p,i){if(i)g.lineTo(x+p.x,y+p.y);else g.moveTo(x+p.x,y+p.y)});g.closePath();g.fill();applyInk(a,g,false);return true;
}
function drawStroke(x0,y0,x1,y1,isEraser,size,col){
 var a=current();if(!a)return;var g=inkLayer(a);
 g.save();
 if(isEraser){g.globalCompositeOperation='source-over';g.strokeStyle='#fff';g.globalAlpha=1}
 else {g.globalCompositeOperation='source-over';g.strokeStyle=col;g.globalAlpha=tool==='marker'?.48:1}
 g.lineCap='round';g.lineJoin='round';g.lineWidth=size;
 g.beginPath();g.moveTo(x0,y0);g.lineTo(x1===x0&&y1===y0?x1+0.01:x1,y1);g.stroke();
 g.restore();
 applyInk(a,g,isEraser);
}

function drawBg(ctx,w,h,t){
 var sky=ctx.createLinearGradient(0,0,0,h);
 if(scene==='garden'){sky.addColorStop(0,'#5ec8ff');sky.addColorStop(1,'#b6e85a')}
 else if(scene==='beach'){sky.addColorStop(0,'#2eb5ff');sky.addColorStop(1,'#ffd056')}
 else if(scene==='disco'){sky.addColorStop(0,'#2a1a5e');sky.addColorStop(1,'#5b2d8a')}
 else {sky.addColorStop(0,'#0c1238');sky.addColorStop(1,'#2a3568')}
 ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
 if(scene==='garden'){
  ctx.fillStyle='#ffe14a';ctx.beginPath();ctx.arc(w*.86,h*.1,w*.08,0,7);ctx.fill();
  ctx.fillStyle='#4caf30';ctx.fillRect(0,h*.78,w,h*.22);
  for(var i=0;i<16;i++){var x=w*(.05+i*.06),y=h*(.82+(i%3)*.04);ctx.fillStyle=['#ff3d7a','#ffe14a','#d946ef'][i%3];for(var j=0;j<5;j++){ctx.beginPath();ctx.arc(x+Math.cos(j*1.256)*8,y+Math.sin(j*1.256)*8,6,0,7);ctx.fill()}ctx.fillStyle='#ffe14a';ctx.beginPath();ctx.arc(x,y,4,0,7);ctx.fill()}
 }else if(scene==='beach'){
  ctx.fillStyle='#ffe14a';ctx.beginPath();ctx.arc(w*.88,h*.14,w*.09,0,7);ctx.fill();
  ctx.fillStyle='#f4c96a';ctx.fillRect(0,h*.72,w,h*.28);
  ctx.fillStyle='#1e90e0';ctx.fillRect(0,h*.62,w,h*.12);
 }else if(scene==='disco'){
  for(var i=0;i<8;i++){ctx.fillStyle='hsla('+(i*44+t*180)%360+',95%,62%,.28)';ctx.beginPath();ctx.moveTo(w/2,h*.08);ctx.lineTo(w*(i/8),h);ctx.lineTo(w*((i+1)/8),h);ctx.fill()}
  ctx.fillStyle='#d1d5ec';ctx.beginPath();ctx.arc(w/2,h*.1,w*.07,0,7);ctx.fill();
 }else{
  for(var s=0;s<45;s++){ctx.fillStyle=s%3?'#ffffffbb':'#ffe69e';ctx.beginPath();ctx.arc((s*73)%w,(s*131)% (h*.85),(s%3)+1,0,7);ctx.fill()}
  ctx.fillStyle='#eccb80';ctx.beginPath();ctx.arc(w*.86,h*.16,w*.08,0,7);ctx.fill();
 }
 ctx.fillStyle='#00000022';ctx.beginPath();ctx.ellipse(w/2,h*.93,w*.38,h*.03,0,0,7);ctx.fill();
}

function render(ts){
 frameId=0;
 if(lastTs){var dt=Math.min(50,(ts||lastTs)-lastTs);tick+=.016*(dt/(1000/60))}lastTs=ts||lastTs;
 var a=current();if(!a||!a.paint){schedule();return}
 if(canvas.width!==W||canvas.height!==H) setCanvasSize(a.w,a.h);
 var key=template+':'+mode+':'+zoom+':'+dx+':'+dy+':'+revision+':'+scene+':'+dance+':'+reduced+':'+JSON.stringify(keyboardPoint);
 if(key===paintKey&&(mode==='edit'||reduced)||mode==='show'&&!reduced&&key===paintKey&&ts-paintedAt<1000/30){schedule();return}paintKey=key;paintedAt=ts;
 c.clearRect(0,0,W,H);
 c.save();
 c.translate(dx,dy);c.scale(zoom,zoom);
 if(mode==='edit'){c.fillStyle='#fffdfa';c.fillRect(0,0,a.w,a.h)}
 else drawBg(c,a.w,a.h,tick);
 c.save();
 if(mode==='show'&&!reduced){
  var t=tick,bounce=0,rot=0,sx=1,sy=1,ox=0;
  if(dance==='wiggle'){rot=Math.sin(t*4)*.06;bounce=-a.h*0.012*Math.abs(Math.sin(t*4));sx=1+Math.sin(t*4)*.02}
  if(dance==='hop'){bounce=-a.h*0.045*Math.abs(Math.sin(t*3));sx=1-Math.abs(Math.sin(t*3))*.04;sy=1+Math.abs(Math.sin(t*3))*.05}
  if(dance==='wave'){rot=Math.sin(t*3)*.05;ox=Math.sin(t*3)*a.w*.02;bounce=-a.h*0.01*Math.abs(Math.sin(t*3))}
  if(dance==='disco'){rot=Math.sin(t*8)*.1;bounce=-a.h*0.03*Math.abs(Math.sin(t*6));sx=1+Math.sin(t*8)*.04}
  c.translate(a.w/2+ox,a.h*.62+bounce);c.rotate(rot);c.scale(sx,sy);c.translate(-a.w/2,-a.h*.62);
 }
 c.drawImage(a.paint,0,0);
 c.drawImage(a.lines,0,0);
 c.restore();
 c.restore();
 if(mode==='edit'&&keyboardPoint&&document.activeElement===canvas){var m=viewMetrics(),r=8/Math.max(.1,m.scale*zoom);c.save();c.translate(dx,dy);c.scale(zoom,zoom);c.strokeStyle='#fff';c.lineWidth=4/Math.max(.1,m.scale*zoom);c.beginPath();c.arc(keyboardPoint.x,keyboardPoint.y,r,0,7);c.stroke();c.strokeStyle='#7652bc';c.lineWidth=2/Math.max(.1,m.scale*zoom);c.stroke();c.restore()}
 schedule();
}
function schedule(){if(!frameId&&!document.hidden)frameId=requestAnimationFrame(render)}

function pushRecent(hex){
 if(!hex)return;
 recent=recent.filter(function(c){return c!==hex});
 recent.unshift(hex); if(recent.length>4) recent.pop();
 renderRecent();
}
function renderRecent(){
 var box=document.getElementById('recent'); if(!box) return;
 box.innerHTML='';
 recent.forEach(function(hex){
  var b=document.createElement('button');b.type='button';b.className='swatch';b.style.backgroundColor=hex;
  b.setAttribute('aria-label','Recent color '+hex);b.onclick=function(){setColor(hex)};
  box.appendChild(b);
 });
}
function setColor(hex){color=hex;selectedUi();pushRecent(hex)}
function selectedUi(){
 document.querySelectorAll('[data-tool]').forEach(function(el){el.classList.toggle('active',el.dataset.tool===tool);el.setAttribute('aria-pressed',String(el.dataset.tool===tool))});
 document.querySelectorAll('[data-cat]').forEach(function(el){el.classList.toggle('active',el.dataset.cat===template);el.setAttribute('aria-pressed',String(el.dataset.cat===template))});
 document.querySelectorAll('#colorStrip > .swatch').forEach(function(el){el.classList.toggle('active',el.dataset.color===color)});
 document.querySelectorAll('[data-page]').forEach(function(el){el.setAttribute('aria-pressed',String(el.dataset.page===template))});
 $('pages').setAttribute('aria-label','Choose a coloring page. Current: '+Studio.PAGES.find(function(p){return p.id===template}).name);
}

// palette + wheel button + recent
var colorStrip=document.createElement('div');colorStrip.className='color-strip';colorStrip.id='colorStrip';$('palette').appendChild(colorStrip);
palette.forEach(function(hex){
 var b=document.createElement('button');b.type='button';b.className='swatch';b.style.backgroundColor=hex;b.dataset.color=hex;
 b.setAttribute('aria-label','Choose color '+hex);b.onclick=function(){setColor(hex)};colorStrip.appendChild(b);
});
var wb=document.createElement('button');wb.type='button';wb.className='wheelbtn';wb.id='openWheel';wb.setAttribute('aria-label','Open color wheel');
wb.onclick=function(){toggleWheel(true)};$('palette').appendChild(wb);
var rec=document.createElement('div');rec.className='recent';rec.id='recent';rec.setAttribute('aria-label','Recent colors');colorStrip.appendChild(rec);

document.querySelectorAll('[data-tool]').forEach(function(b){if(b.dataset.tool!=='stamp')b.querySelector('.glyph').innerHTML=Studio.icon(b.dataset.tool);b.onclick=function(){if(b.dataset.tool==='stamp'&&tool==='stamp')stampShape=Studio.SHAPES[(Studio.SHAPES.indexOf(stampShape)+1)%Studio.SHAPES.length];tool=b.dataset.tool;$('stampTool').innerHTML=Studio.icon(stampShape);$('stampTool').setAttribute('aria-label','Stamp '+stampShape+'. Tap again to choose a shape.');selectedUi();if(tool==='stamp')$('hint').textContent='Tap to stamp. Tap the stamp button again for another shape.';}});
$('undo').querySelector('.glyph').innerHTML=Studio.icon('undo');$('redo').querySelector('.glyph').innerHTML=Studio.icon('redo');$('stampTool').innerHTML=Studio.icon(stampShape);$('pages').innerHTML=Studio.icon('pages');
document.querySelectorAll('[data-cat]').forEach(function(b){b.onclick=function(){selectPage(b.dataset.cat)}});
$('size').oninput=function(){brush=+this.value};
$('zoomIn').onclick=function(){zoomTo(zoom*1.4,W/2,H/2)};
$('zoomOut').onclick=function(){zoomTo(zoom/1.4,W/2,H/2)};

// Color wheel
var wheel=$('wheel'), wctx=wheel.getContext('2d');
function drawWheel(){
 var size=200, cx=100, cy=100, R=96;
 var img=wctx.createImageData(size,size), d=img.data;
 for(var y=0;y<size;y++){
  for(var x=0;x<size;x++){
   var dx=x-cx, dy=y-cy, r=Math.sqrt(dx*dx+dy*dy);
   var p=(y*size+x)*4;
   if(r>R){d[p+3]=0;continue}
   var h=(Math.atan2(dy,dx)*180/Math.PI+360)%360, s=r/R;
   var rgb=hsvToRgb(h,s,wheelHSV.v);
   d[p]=rgb[0];d[p+1]=rgb[1];d[p+2]=rgb[2];d[p+3]=255;
  }
 }
 wctx.putImageData(img,0,0);
 // marker
 var mr=wheelHSV.s*R, ang=wheelHSV.h*Math.PI/180;
 var mx=cx+Math.cos(ang)*mr, my=cy+Math.sin(ang)*mr;
 wctx.beginPath();wctx.arc(mx,my,7,0,7);wctx.strokeStyle='#fff';wctx.lineWidth=3;wctx.stroke();
 wctx.beginPath();wctx.arc(mx,my,7,0,7);wctx.strokeStyle='#222';wctx.lineWidth=1.5;wctx.stroke();
 var rgb=hsvToRgb(wheelHSV.h,wheelHSV.s,wheelHSV.v);
 $('wheelPrev').style.background=rgbToHex(rgb[0],rgb[1],rgb[2]);
}
function wheelFromEvent(e){
 var r=wheel.getBoundingClientRect(), x=e.clientX-r.left, y=e.clientY-r.top;
 var dx=x-100*(r.width/200), dy=y-100*(r.height/200), rad=Math.sqrt(dx*dx+dy*dy), maxR=96*(r.width/200);
 wheelHSV.h=(Math.atan2(dy,dx)*180/Math.PI+360)%360;
 wheelHSV.s=Math.max(0,Math.min(1,rad/maxR));
 drawWheel();
}
var wheelDrag=false;
wheel.addEventListener('pointerdown',function(e){e.preventDefault();wheelDrag=true;wheel.setPointerCapture(e.pointerId);wheelFromEvent(e)});
wheel.addEventListener('pointermove',function(e){if(!wheelDrag)return;e.preventDefault();wheelFromEvent(e)});
wheel.addEventListener('pointerup',function(){wheelDrag=false});
$('brightness').oninput=function(){wheelHSV.v=+this.value/100;drawWheel()};
$('useColor').onclick=function(){
 var rgb=hsvToRgb(wheelHSV.h,wheelHSV.s,wheelHSV.v);
 setColor(rgbToHex(rgb[0],rgb[1],rgb[2])); toggleWheel(false); sfx('click');
};
function toggleWheel(on){
 $('wheelPop').classList.toggle('hidden', on===false || (on!==true && !$('wheelPop').classList.contains('hidden')));
 if(!$('wheelPop').classList.contains('hidden')) drawWheel();
}

canvas.addEventListener('pointerdown',function(e){
 if(mode!=='edit'||e.button>0||loading||restoring||!current())return;e.preventDefault();keyboardPoint=null;
 try{canvas.setPointerCapture(e.pointerId)}catch(error){}
 var p=coords(e); pointers.set(e.pointerId,p);
 if(pointers.size===1 && !pinchSession){
  down={p:p,dx:dx,dy:dy,moved:false};
  if(tool!=='fill'&&tool!=='stamp'){
   var w=toWorld(p);
   snapshot();var sz=tool==='pencil'?Math.max(2,brush*.38):tool==='marker'?brush*1.4:brush*1.7;
   lastPt=w;dragging=true;
   drawStroke(w.x,w.y,w.x,w.y,tool==='eraser',sz,color);
  }
 }
 if(pointers.size===2){
  pinchSession=true;dragging=false;lastPt=null;down=null;
  var ar=[].slice.call(pointers.values()); lastDist=Math.hypot(ar[0].x-ar[1].x,ar[0].y-ar[1].y);
 }
});
canvas.addEventListener('pointermove',function(e){
 if(!pointers.has(e.pointerId))return;e.preventDefault();
 var p=coords(e); pointers.set(e.pointerId,p);
 if(pointers.size===2){
  pinchSession=true;dragging=false;
  var a=[].slice.call(pointers.values()), dist=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);
  var mid={x:(a[0].x+a[1].x)/2,y:(a[0].y+a[1].y)/2};
  if(lastDist) zoomTo(zoom*dist/lastDist, mid.x, mid.y);
  lastDist=dist; return;
 }
 if(pinchSession) return; // leftover finger after pinch must not paint
 if(dragging&&lastPt){
  var w=toWorld(p);
  var sz=tool==='pencil'?Math.max(2,brush*.38):tool==='marker'?brush*1.4:brush*1.7;
  drawStroke(lastPt.x,lastPt.y,w.x,w.y,tool==='eraser',sz,color);lastPt=w;
 }else if(down){
  var m=Math.hypot(p.x-down.p.x,p.y-down.p.y);
  if(m>8){down.moved=true;dx=down.dx+p.x-down.p.x;dy=down.dy+p.y-down.p.y;bounds()}
 }
});
function finishPtr(e){
 if(!pointers.has(e.pointerId))return;
 pointers.delete(e.pointerId);
 if(dragging){dragging=false;lastPt=null;store();sfx('step')}
 if(!pointers.size){
  if(down && !down.moved && !pinchSession && (tool==='fill'||tool==='stamp') && mode==='edit' && e.type==='pointerup'){
   var w=toWorld(coords(e));
   var oldRedo=redo.slice();snapshot();if(tool==='stamp'?paintStamp(w.x,w.y):floodFill(w.x|0,w.y|0,color)){revision++;store();pushRecent(color);sfx('pop')}else{undo.pop();redo=oldRedo;buttons()}
  }
  down=null;lastDist=0;pinchSession=false;
 } else {down=null;lastDist=0}
}
canvas.addEventListener('pointerup',finishPtr);
canvas.addEventListener('pointercancel',finishPtr);
canvas.addEventListener('lostpointercapture',finishPtr);
canvas.addEventListener('wheel',function(e){e.preventDefault();var p=coords(e);zoomTo(zoom*(e.deltaY<0?1.17:1/1.17),p.x,p.y)},{passive:false});

$('undo').onclick=function(){
 if(!undo.length||!current()||restoring)return;var a=current(),id=template;redo.push(a.paint.toDataURL());restoring=true;buttons();restoreFromUrl(undo.pop(),a.paint,function(){restoring=false;a.dirty=true;store(id);buttons()});sfx('click');
};
$('redo').onclick=function(){
 if(!redo.length||!current()||restoring)return;var a=current(),id=template;undo.push(a.paint.toDataURL());restoring=true;buttons();restoreFromUrl(redo.pop(),a.paint,function(){restoring=false;a.dirty=true;store(id);buttons()});sfx('click');
};
$('reset').onclick=function(){
 if(!current()||loading||restoring)return;
 if(!window.confirm('Clear all coloring on this kitty?'))return;
 snapshot();var a=current(),g=a.paint.getContext('2d');g.clearRect(0,0,a.w,a.h);a.dirty=true;revision++;store();sfx('oops');
};
function makeSelector(root,items,which,setter){
 items.forEach(function(v){var b=document.createElement('button');b.type='button';b.className='pill';b.textContent=v[1];b.dataset[which]=v[0];b.onclick=function(){setter(v[0]);refreshSelector(which);sfx('click')};$(root).appendChild(b)});
}
function refreshSelector(which){document.querySelectorAll('[data-'+which+']').forEach(function(b){b.classList.toggle('active',b.dataset[which]===(which==='scene'?scene:dance))})}
makeSelector('scenes',[['garden','Garden'],['beach','Beach'],['disco','Disco Stage'],['space','Outer Space']],'scene',function(v){scene=v});
makeSelector('dances',[['wiggle','Wiggle'],['hop','Happy Hops'],['wave','Paw Wave'],['disco','Disco Moves']],'dance',function(v){dance=v});
function show(isShow){
 mode=isShow?'show':'edit';$('edittools').classList.toggle('hidden',isShow);$('editactions').classList.toggle('hidden',isShow);
 $('showtools').classList.toggle('hidden',!isShow);$('showactions').classList.toggle('hidden',!isShow);
 $('hint').textContent=isShow?'Choose a background and dance. Save your colorful kitty as a picture!':'Tap with Fill, or draw with Pencil and Marker. Pinch or use + / − to zoom.';
 tick=0;zoom=1;dx=0;dy=0;if(isShow)sfx('fanfare');
}
$('done').onclick=function(){if(!current()||restoring)return;store();show(true);if(window.KittyStickers)KittyStickers.award('color-finish');};
$('backEdit').onclick=function(){show(false)};
$('save').onclick=function(){
 try{
  var a=current();if(!a||restoring)return;var out=document.createElement('canvas');out.width=a.w;out.height=a.h;
  var g=out.getContext('2d');
  if(mode==='show')drawBg(g,a.w,a.h,tick);else {g.fillStyle='#fff';g.fillRect(0,0,a.w,a.h)}
  g.drawImage(a.paint,0,0);g.drawImage(a.lines,0,0);
  var link=document.createElement('a');link.download='my-color-kitty-'+template+'.png';link.href=out.toDataURL('image/png');document.body.appendChild(link);link.click();link.remove();sfx('good');if(window.KittyStickers){KittyStickers.award('color-first-save');KittyStickers.award('color-finish');}
 }catch(e){$('hint').textContent='Picture could not be saved on this browser.'}
};

function loadPage(name){if(assets[name]?.promise)return assets[name].promise;var page=Studio.PAGES.find(function(p){return p.id===name}),a=assets[name]={};a.promise=(async function(){var pair=await Promise.all(['lines','mask'].map(function(kind){return new Promise(function(resolve,reject){var im=new Image();im.onload=function(){resolve(im)};im.onerror=reject;im.src='assets/'+name+'-'+kind+'.'+page.ext})}));a.lines=pair[0];a.mask=pair[1];await finishCat(name);return a})();return a.promise}
async function selectPage(name,initial){if(!CATS.includes(name))return;if(!initial)store();dragging=false;lastPt=null;pointers.clear();down=null;pinchSession=false;keyboardPoint=null;template=name;$('hint').textContent=tool==='stamp'?'Tap to stamp. Tap the stamp button again for another shape.':'Tap with Fill, or draw with Pencil and Marker. Pinch or use + / − to zoom.';var ticket=++loadTicket;loading=true;canvas.setAttribute('aria-busy','true');undo=[];redo=[];buttons();selectedUi();if(!initial)try{localStorage.setItem('kittyarcade-color-kitty-selected',name)}catch(e){}
 try{var a=await loadPage(name);if(ticket!==loadTicket)return;setCanvasSize(a.w,a.h);loading=false;revision++;canvas.setAttribute('aria-busy','false');buttons();if(!initial)sfx('flip');if(a.protected)$('hint').textContent='Your saved picture is safe. You can still color for this visit.';}catch(e){if(ticket===loadTicket){loading=false;canvas.setAttribute('aria-busy','false');$('hint').textContent='This picture could not open. Choose another page.';}}schedule();}
Studio.PAGES.forEach(function(page){var b=document.createElement('button');b.type='button';b.className='page-choice';b.dataset.page=page.id;var im=new Image();im.loading='lazy';im.src='assets/'+page.id+'-lines.'+page.ext;im.alt='';var name=document.createElement('strong');name.textContent=page.name;var tag=document.createElement('small');tag.textContent=page.beginner?'Big shapes':'Original kitty';b.append(im,name,tag);b.onclick=function(){$('pageGallery').close();selectPage(page.id)};$('pageGrid').append(b)});
$('pages').onclick=function(){selectedUi();$('pageGallery').showModal()};$('closePages').onclick=function(){$('pageGallery').close()};$('pageGallery').addEventListener('close',function(){$('pages').focus({preventScroll:true})});
canvas.addEventListener('keydown',function(e){if(mode!=='edit'||!current()||loading||restoring)return;var directions={ArrowLeft:[-24,0],ArrowRight:[24,0],ArrowUp:[0,-24],ArrowDown:[0,24]},d=directions[e.key];if(!d&&e.key!=='Enter'&&e.key!==' ')return;e.preventDefault();keyboardPoint=keyboardPoint||{x:W/2,y:H*.64};if(d){keyboardPoint.x=Math.max(0,Math.min(W-1,keyboardPoint.x+d[0]));keyboardPoint.y=Math.max(0,Math.min(H-1,keyboardPoint.y+d[1]));revision++;return}if(e.repeat)return;var oldRedo=redo.slice();snapshot();var ok=tool==='stamp'?paintStamp(keyboardPoint.x,keyboardPoint.y):tool==='fill'?floodFill(keyboardPoint.x|0,keyboardPoint.y|0,color):(drawStroke(keyboardPoint.x,keyboardPoint.y,keyboardPoint.x,keyboardPoint.y,tool==='eraser',brush*1.4,color),true);if(ok){revision++;store();sfx('pop')}else{undo.pop();redo=oldRedo;buttons()}});
canvas.addEventListener('blur',function(){keyboardPoint=null;revision++});document.addEventListener('visibilitychange',function(){if(document.hidden){dragging=false;lastPt=null;pointers.clear();down=null;pinchSession=false;if(frameId)cancelAnimationFrame(frameId);frameId=0;lastTs=0;store()}else{lastTs=0;schedule()}});matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',function(e){reduced=e.matches;revision++;schedule()});
window.__kittyColor={state:function(){return {template,mode,tool,stampShape,scene,dance,visualTime:tick,reduced,loading,restoring,undo:undo.length,redo:redo.length,zoom,dx,dy,width:W,height:H,ready:!!current(),protected:!!current()?.protected,loaded:Object.keys(assets).filter(function(k){return assets[k].ready}),points:pointers.size,bitmap:canvas.width*canvas.height}},paint:function(){return current()?.paint.toDataURL('image/png')||null},sample:function(x,y){return Array.from(current().paint.getContext('2d').getImageData(x,y,1,1).data)},mask:function(x,y){var a=current();return a.maskData[(Math.floor(y)*a.w+Math.floor(x))*4]}};
selectedUi();refreshSelector('scene');refreshSelector('dance');buttons();drawWheel();selectPage(template,true);schedule();
})();
