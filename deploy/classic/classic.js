/* Shared helpers for the Classic Arcade games: game loop, start/pause/game-over screens, high scores, kitty art. */
(function(){
'use strict';
function $(s){return document.querySelector(s);}
function Arcade(o){
  var cv=$('#game'),ctx=cv.getContext('2d'),ov=$('#overlay'),A=this;
  var dpr=1,k=1;
  // Fit the board to its stage at any size (phone to big wall screen), keeping its shape.
  // The game still thinks in its own o.w x o.h units, so speed and physics never change;
  // only the drawing is scaled. The bitmap matches the on-screen size for crisp art.
  function sizeCanvas(){
    dpr=Math.max(1,Math.min(3,window.devicePixelRatio||1));
    var stage=cv.parentElement,sw=stage&&stage.clientWidth||o.w,sh=stage&&stage.clientHeight||o.h;
    var scale=Math.min((sw||o.w)/o.w,(sh||o.h)/o.h,4);
    if(!isFinite(scale)||scale<=0)scale=1;
    var dw=Math.max(1,Math.floor(o.w*scale)), dh=Math.max(1,Math.floor(o.h*scale));
    if(Number.isFinite(o.maxPixels)&&o.maxPixels>0)dpr=Math.min(dpr,Math.sqrt(o.maxPixels/(dw*dh)));
    cv.style.width=dw+'px';cv.style.height=dh+'px';
    k=Math.min(dw*dpr,4096)/o.w;
    var bw=o.maxPixels?Math.floor(o.w*k):Math.round(o.w*k),bh=o.maxPixels?Math.floor(o.h*k):Math.round(o.h*k);
    if(!o.maxPixels||cv.width!==bw||cv.height!==bh){cv.width=bw;cv.height=bh;}
    ctx.setTransform(k,0,0,k,0,0);
    ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
  }
  sizeCanvas();
  window.addEventListener('resize',sizeCanvas);
  if(window.ResizeObserver&&cv.parentElement){try{new ResizeObserver(function(){sizeCanvas();}).observe(cv.parentElement);}catch(e){}}
  window.addEventListener('orientationchange',function(){setTimeout(sizeCanvas,60);});
  A.ctx=ctx;A.canvas=cv;A.w=o.w;A.h=o.h;A.state='start';A.score=0;A.opt=o.options?o.options[0].value:null;A.dpr=function(){return dpr;};A.scale=function(){return k;};
  var KEY='kittyClassic_'+o.id+'_best';
  function bestKey(){return KEY+(o.options?'_'+A.opt:'');}
  A.best=function(){try{var v=+localStorage.getItem(bestKey())||0;
    if(!v&&o.options){var legacy=+localStorage.getItem(KEY)||0;var keep=o.legacyOpt||'normal';if(legacy&&A.opt===keep)v=legacy;}
    return v;}catch(e){return 0;}};
  var pb=$('#pause');
  function hud(){$('#score').textContent=A.score;$('#best').textContent=Math.max(A.best(),A.score);if(o.info)$('#info').innerHTML=o.info();}
  A.hud=hud;
  A.add=function(n){A.score+=n;hud();};
  function sfx(n){if(window.KittySFX)try{KittySFX.play(n);}catch(e){}}
  A.sfx=sfx;
  function show(title,text,buttons){
    ov.innerHTML='';var h=document.createElement('h2');h.textContent=title;ov.appendChild(h);
    if(text){var p=document.createElement('p');p.innerHTML=text;ov.appendChild(p);}
    buttons.forEach(function(group){var r=document.createElement('div');r.className='row';
      group.forEach(function(b){var e=document.createElement('button');e.type='button';e.textContent=b.label;if(b.cls)e.className=b.cls;e.setAttribute('data-nosfx','');
        e.addEventListener('click',function(ev){ev.stopPropagation();sfx('click');b.fn(e);});r.appendChild(e);});ov.appendChild(r);});
    ov.classList.remove('hidden');
  }
  function optRow(){
    if(!o.options)return [];
    return [o.options.map(function(op){return {label:op.label,cls:'alt'+(op.value===A.opt?' sel':''),fn:function(e){A.opt=op.value;
      Array.prototype.forEach.call(e.parentNode.children,function(c){c.classList.remove('sel');});e.classList.add('sel');hud();}};})];
  }
  A.startScreen=function(){A.state='start';pb.textContent='Pause';
    show(o.title,o.help+'<br>Best: <b>'+A.best()+'</b>',optRow().concat([[{label:'Start',fn:A.start}]]));hud();};
  A.start=function(){A.score=0;A.state='play';ov.classList.add('hidden');pb.textContent='Pause';o.reset(A.opt);hud();sfx('whoosh');};
  A.over=function(msg){if(A.state!=='play')return;A.state='over';var nb=false;
    if(A.score>A.best()){try{localStorage.setItem(bestKey(),A.score);}catch(e){}nb=A.score>0;}
    sfx(nb?'fanfare':'oops');hud();
    if(window.KittyStickers){
      var sid=o.sticker||o.id;var first={yarn:'yarn-first',pong:'pong-first',blocks:'blocks-first',invaders:'invaders-first',maze:'mazecat-first'}[sid];
      var bests={yarn:'yarn-best',pong:'pong-best',blocks:'blocks-best',invaders:'invaders-best',maze:'mazecat-best'}[sid];
      if(first)KittyStickers.award(first);
      if(nb&&bests)KittyStickers.award(bests);
    }
    if(o.onOver)try{o.onOver({score:A.score,newBest:nb,opt:A.opt});}catch(e){}
    show(msg||'Game Over','Score: <b>'+A.score+'</b>'+(nb?'<br>New high score!':'<br>Best: <b>'+A.best()+'</b>')+(o.extraOver?o.extraOver():''),[[{label:'Play Again',fn:A.start},{label:'Menu',cls:'alt',fn:A.startScreen}]]);};
  A.pause=function(){if(A.state!=='play')return;A.state='paused';pb.textContent='Resume';
    show('Paused','Take a catnap. Press P or tap Resume.',[[{label:'Resume',fn:A.resume},{label:'Quit',cls:'alt',fn:A.startScreen}]]);};
  A.resume=function(){if(A.state!=='paused')return;A.state='play';pb.textContent='Pause';ov.classList.add('hidden');last=performance.now();};
  pb.addEventListener('click',function(){if(A.state==='play')A.pause();else if(A.state==='paused')A.resume();});
  pb.setAttribute('data-nosfx','');
  document.addEventListener('visibilitychange',function(){if(document.hidden)interrupt();});
  A.keys={};
  window.addEventListener('keydown',function(e){
    var k=e.key;
    if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' '].indexOf(k)>=0)e.preventDefault();
    if(k==='p'||k==='P'||k==='Escape'){if(A.state==='play')A.pause();else if(A.state==='paused')A.resume();return;}
    if(A.state!=='play'){if(k==='Enter'||(k===' '&&A.state!=='paused')){e.preventDefault();if(A.state==='paused')A.resume();else A.start();}return;}
    if(!A.keys[k]&&o.key)o.key(k);A.keys[k]=true;
  });
  window.addEventListener('keyup',function(e){A.keys[e.key]=false;if(o.keyup)o.keyup(e.key);});
  function interrupt(){A.keys={};document.querySelectorAll('[data-k].on').forEach(function(b){b.classList.remove('on');});A.pause();}
  window.addEventListener('blur',interrupt);
  window.addEventListener('pagehide',interrupt);
  window.addEventListener('pageshow',function(e){if(e.persisted)interrupt();});
  // pointer position in game coordinates
  A.pt=function(e){var r=cv.getBoundingClientRect();return {x:(e.clientX-r.left)*o.w/r.width,y:(e.clientY-r.top)*o.h/r.height};};
  Array.prototype.forEach.call(document.querySelectorAll('[data-k]'),function(b){var k=b.getAttribute('data-k');
    b.addEventListener('pointerdown',function(e){e.preventDefault();if(A.state!=='play')return;b.classList.add('on');if(o.key)o.key(k);A.keys[k]=true;});
    ['pointerup','pointercancel','pointerleave'].forEach(function(ev){b.addEventListener(ev,function(){if(!b.classList.contains('on'))return;b.classList.remove('on');A.keys[k]=false;if(o.keyup)o.keyup(k);});});
    b.addEventListener('contextmenu',function(e){e.preventDefault();});});
  var last=performance.now();A.t=0;
  function frame(now){var dt=Math.min(0.05,(now-last)/1000);last=now;
    try{
      if(A.state==='play'){A.t+=dt;o.update(dt);}
      ctx.setTransform(k,0,0,k,0,0);
      o.draw(ctx);
    }catch(err){try{console.warn('Arcade loop',err);}catch(e2){}}
    requestAnimationFrame(frame);}
  o.reset(A.opt);A.startScreen();requestAnimationFrame(frame);
}
// Kitty face in the arcade art style: round head, pointy ears with pink insides, big eyes, pink nose, whiskers.
function cat(c,x,y,r,col,opt){opt=opt||{};col=col||'#f6a04d';c.save();c.translate(x,y);
  var dark=opt.dark||'#5a3a24';
  c.fillStyle=col;c.strokeStyle=dark;c.lineWidth=Math.max(1,r*0.08);
  [-1,1].forEach(function(s){c.beginPath();c.moveTo(s*r*0.85,-r*0.2);c.lineTo(s*r*0.75,-r*1.15);c.lineTo(s*r*0.15,-r*0.75);c.closePath();c.fill();c.stroke();
    c.fillStyle='#ffb3c8';c.beginPath();c.moveTo(s*r*0.7,-r*0.35);c.lineTo(s*r*0.67,-r*0.9);c.lineTo(s*r*0.3,-r*0.68);c.closePath();c.fill();c.fillStyle=col;});
  c.beginPath();c.ellipse(0,0,r,r*0.88,0,0,Math.PI*2);c.fill();c.stroke();
  if(opt.stripes){c.strokeStyle=opt.stripes;c.lineWidth=r*0.1;c.beginPath();c.moveTo(-r*0.2,-r*0.85);c.lineTo(-r*0.15,-r*0.5);c.moveTo(0,-r*0.88);c.lineTo(0,-r*0.5);c.moveTo(r*0.2,-r*0.85);c.lineTo(r*0.15,-r*0.5);c.stroke();}
  c.fillStyle='#fff';c.beginPath();c.ellipse(-r*0.36,-r*0.08,r*0.24,r*0.28,0,0,7);c.ellipse(r*0.36,-r*0.08,r*0.24,r*0.28,0,0,7);c.fill();
  c.fillStyle=opt.eye||'#2a2140';var lx=(opt.look||0)*r*0.07;c.beginPath();c.ellipse(-r*0.34+lx,-r*0.05,r*0.14,r*0.2,0,0,7);c.ellipse(r*0.38+lx,-r*0.05,r*0.14,r*0.2,0,0,7);c.fill();
  c.fillStyle='#fff';c.beginPath();c.arc(-r*0.3+lx,-r*0.13,r*0.05,0,7);c.arc(r*0.42+lx,-r*0.13,r*0.05,0,7);c.fill();
  c.fillStyle='#ff7aa2';c.beginPath();c.moveTo(-r*0.1,r*0.25);c.lineTo(r*0.1,r*0.25);c.lineTo(0,r*0.37);c.closePath();c.fill();
  c.strokeStyle=dark;c.lineWidth=Math.max(1,r*0.05);c.beginPath();c.moveTo(0,r*0.37);c.quadraticCurveTo(-r*0.12,r*0.55,-r*0.24,r*0.45);c.moveTo(0,r*0.37);c.quadraticCurveTo(r*0.12,r*0.55,r*0.24,r*0.45);c.stroke();
  c.strokeStyle='#ffffffcc';c.beginPath();[-1,1].forEach(function(s){c.moveTo(s*r*0.45,r*0.3);c.lineTo(s*r*1.15,r*0.2);c.moveTo(s*r*0.45,r*0.38);c.lineTo(s*r*1.15,r*0.45);});c.stroke();
  c.restore();}
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();}
function stars(c,w,h,t){c.fillStyle='#ffffff55';for(var i=0;i<40;i++){var x=(i*97)%w,y=((i*53)+(t||0)*(10+i%3*8))%h;c.fillRect(x,y,2,2);}}
window.Arcade=Arcade;window.KCat=cat;window.KRR=rr;window.KStars=stars;
})();
