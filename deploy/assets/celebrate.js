/* Kitty Arcade celebrations: kitty dances + confetti, fireworks, stars, hearts and sparkles.
   No emojis, no external libraries. Works with or without sfx.js (KittySFX). */
(function(){
  'use strict';
  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var DANCES=['wiggle','spin','hop','sway','moonwalk','shimmy','disco','twist'];
  var NAMES={wiggle:'Wiggle Wiggle',spin:'Spin Around',hop:'Happy Hops',sway:'Swing and Sway',moonwalk:'Moonwalk Slide',shimmy:'Shimmy Shake',disco:'Disco Point',twist:'Twist Time'};
  var COMBOS=[['fireworks','confetti'],['confetti','stars'],['fireworks','sparkles'],['hearts','confetti'],['fireworks','stars'],['hearts','sparkles','confetti'],['fireworks','hearts']];
  var COLORS=['#ff5bb2','#ffcb27','#08dddb','#7c5cff','#ff7a45','#3ddc84','#ffffff'];
  var lastDance=null,comboIndex=Math.floor(Math.random()*COMBOS.length);
  function sfx(n){if(window.KittySFX)window.KittySFX.play(n);}
  function rnd(a,b){return a+Math.random()*(b-a);}
  function pick(a){return a[Math.floor(Math.random()*a.length)];}
  function randomDance(){if(reduce)return 'sway';var d;do{d=pick(DANCES);}while(d===lastDance&&DANCES.length>1);lastDance=d;return d;}

  // ---------- dance poses for canvas-drawn kitties ----------
  // returns offsets as fractions of the kitty size, plus which atlas row (pose) to show
  function pose(name,t){
    var p={dx:0,dy:0,rot:0,sx:1,sy:1,row:0},s;
    if(reduce){p.rot=Math.sin(t*2)*0.03;p.row=Math.floor(t*1.2)%2?1:0;return p;}
    switch(name){
      case 'wiggle':p.rot=Math.sin(t*9)*0.09;p.row=Math.floor(t*3)%2?2:0;p.dy=-Math.abs(Math.sin(t*9))*0.015;break;
      case 'spin':var ph=(t*0.8)%1;p.sx=ph<0.55?Math.cos(ph/0.55*Math.PI*2):1;if(Math.abs(p.sx)<0.08)p.sx=p.sx<0?-0.08:0.08;p.row=ph<0.55?0:3;p.dy=ph<0.55?-Math.sin(ph/0.55*Math.PI)*0.06:0;break;
      case 'hop':s=Math.abs(Math.sin(t*4.2));p.dy=-s*0.2;p.row=s>0.35?3:0;p.sy=s<0.12?0.93:1;p.sx=s<0.12?1.05:1;break;
      case 'sway':p.rot=Math.sin(t*2.6)*0.13;p.dx=Math.sin(t*2.6)*0.08;p.row=Math.sin(t*2.6)>0?1:0;break;
      case 'moonwalk':var per=3.2,u=(t%per)/per,tri=u<0.5?u*2:2-u*2;p.dx=(tri-0.5)*0.55;var movingLeft=u<0.5;p.sx=movingLeft?1:-1;p.rot=0.05*p.sx;p.row=Math.floor(t*4)%2?2:0;p.dy=-Math.abs(Math.sin(t*8))*0.012;break;
      case 'shimmy':p.dx=Math.sin(t*22)*0.014;p.rot=Math.sin(t*22)*0.025;p.row=Math.floor(t*4)%2?2:0;break;
      case 'disco':var b=Math.floor(t/0.45)%2;p.row=b?1:0;p.rot=b?-0.12:0.12;p.dy=-Math.abs(Math.sin(t*7))*0.03;p.sx=b?-1:1;break;
      case 'twist':p.sx=0.85+0.15*Math.cos(t*8);p.rot=Math.sin(t*8)*0.06;p.row=2;p.dy=-Math.abs(Math.sin(t*8))*0.01;break;
    }
    return p;
  }
  // draws one atlas kitty (4x4 sheet: columns = cats, rows = poses) with the dance applied; (x,y) = feet position
  function drawKitty(c,atlas,col,x,y,size,dance,t,afterDraw){
    if(!atlas||!atlas.complete||!atlas.naturalWidth)return;
    var p=pose(dance,t),sw=atlas.naturalWidth/4,sh=atlas.naturalHeight/4;
    c.save();c.translate(x+p.dx*size,y+p.dy*size);c.rotate(p.rot);c.scale(p.sx,p.sy);
    c.drawImage(atlas,col*sw,p.row*sh,sw,sh,-size/2,-size,size,size);
    if(afterDraw)afterDraw(c,size,p);
    c.restore();
  }
  // a self-running dance stage on a canvas (gradient background + twinkles + dancing kitty + dance name)
  function dancer(canvas,o){
    o=o||{};var dance=o.dance||randomDance(),c=canvas.getContext('2d'),t0=performance.now(),raf=0,stopped=false;
    var W=o.width||canvas.width,H=o.height||canvas.height,d=Math.min(window.devicePixelRatio||1,2);
    canvas.width=W*d;canvas.height=H*d;
    var tw=[];for(var i=0;i<(reduce?8:18);i++)tw.push({x:Math.random(),y:Math.random()*0.75,p:Math.random()*6,s:rnd(1.5,3.5)});
    function frame(now){
      if(stopped)return;var t=(now-t0)/1000;
      c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,W,H);
      var g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,o.top||'#1553a6');g.addColorStop(1,o.bottom||'#5722a8');c.fillStyle=g;c.fillRect(0,0,W,H);
      // spotlight
      var rg=c.createRadialGradient(W/2,H*0.55,4,W/2,H*0.55,H*0.6);rg.addColorStop(0,'rgba(255,255,255,0.28)');rg.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=rg;c.fillRect(0,0,W,H);
      tw.forEach(function(s){var a=0.35+0.65*Math.abs(Math.sin(t*2+s.p));c.globalAlpha=a;star4(c,s.x*W,s.y*H,s.s*(0.6+a*0.6),'#ffe66d');});c.globalAlpha=1;
      c.fillStyle='rgba(10,20,60,0.35)';c.beginPath();c.ellipse(W/2,H*0.9,W*0.24,H*0.045,0,0,Math.PI*2);c.fill();
      var size=Math.min(W*0.62,H*0.8);
      drawKitty(c,o.atlas,o.col||0,W/2,H*0.9,size,dance,t,o.afterDraw);
      if(o.label!==false){c.font='800 13px ui-rounded,system-ui,sans-serif';c.textAlign='center';c.fillStyle='rgba(255,255,255,0.92)';c.fillText(NAMES[dance]||dance,W/2,H-6);}
      if(!canvas.isConnected||t>0.5&&!canvas.getClientRects().length){stopped=true;return;}
      raf=requestAnimationFrame(frame);
    }
    raf=requestAnimationFrame(frame);
    return {dance:dance,name:NAMES[dance],stop:function(){stopped=true;cancelAnimationFrame(raf);}};
  }

  // ---------- CSS dances for DOM elements (e.g. the dressed-up kitty) ----------
  function injectCSS(){
    if(document.getElementById('kc-css'))return;var s=document.createElement('style');s.id='kc-css';
    s.textContent=[
      '.kc-dance{transform-origin:50% 100%;will-change:transform}',
      '.kc-wiggle{animation:kc-wiggle .7s ease-in-out infinite}@keyframes kc-wiggle{0%,100%{transform:rotate(0)}25%{transform:rotate(-7deg) translateY(-2%)}75%{transform:rotate(7deg) translateY(-2%)}}',
      '.kc-spin{animation:kc-spin 2s ease-in-out infinite}@keyframes kc-spin{0%{transform:perspective(600px) rotateY(0) translateY(0)}25%{transform:perspective(600px) rotateY(180deg) translateY(-6%)}50%,100%{transform:perspective(600px) rotateY(360deg) translateY(0)}}',
      '.kc-hop{animation:kc-hop .75s cubic-bezier(.3,0,.4,1) infinite}@keyframes kc-hop{0%,100%{transform:translateY(0) scale(1.04,.95)}15%{transform:translateY(0) scale(1)}50%{transform:translateY(-16%) scale(.98,1.03)}85%{transform:translateY(0) scale(1)}}',
      '.kc-sway{animation:kc-sway 2.2s ease-in-out infinite}@keyframes kc-sway{0%,100%{transform:translateX(-6%) rotate(-7deg)}50%{transform:translateX(6%) rotate(7deg)}}',
      '.kc-moonwalk{animation:kc-moonwalk 3.2s linear infinite}@keyframes kc-moonwalk{0%{transform:translateX(18%) scaleX(1) rotate(3deg)}10%{transform:translateX(14%) translateY(-1.5%) scaleX(1) rotate(3deg)}20%{transform:translateX(9%) scaleX(1) rotate(3deg)}30%{transform:translateX(4%) translateY(-1.5%) scaleX(1) rotate(3deg)}49.9%{transform:translateX(-18%) scaleX(1) rotate(3deg)}50%{transform:translateX(-18%) scaleX(-1) rotate(-3deg)}70%{transform:translateX(-4%) translateY(-1.5%) scaleX(-1) rotate(-3deg)}99.9%{transform:translateX(18%) scaleX(-1) rotate(-3deg)}100%{transform:translateX(18%) scaleX(1) rotate(3deg)}}',
      '.kc-shimmy{animation:kc-shimmy .18s linear infinite}@keyframes kc-shimmy{0%,100%{transform:translateX(-1.6%) rotate(-1.5deg)}50%{transform:translateX(1.6%) rotate(1.5deg)}}',
      '.kc-disco{animation:kc-disco .9s steps(1) infinite}@keyframes kc-disco{0%{transform:rotate(-9deg) translateY(-3%)}50%{transform:rotate(9deg) scaleX(-1) translateY(-3%)}}',
      '.kc-twist{animation:kc-twist .6s ease-in-out infinite}@keyframes kc-twist{0%,100%{transform:scaleX(1) rotate(-4deg)}50%{transform:scaleX(.82) rotate(4deg) translateY(-2%)}}',
      '.kc-calm{animation:kc-calm 3s ease-in-out infinite}@keyframes kc-calm{0%,100%{transform:rotate(-2deg)}50%{transform:rotate(2deg)}}'
    ].join('\n');
    document.head.appendChild(s);
  }
  function danceElement(el,name){
    injectCSS();name=name||randomDance();
    var cls=reduce?'kc-calm':'kc-'+name;
    (el.__kcClass||'').split(' ').forEach(function(c){if(c)el.classList.remove(c);});
    void el.offsetWidth;el.classList.add('kc-dance',cls);el.__kcClass='kc-dance '+cls;
    return {dance:name,name:NAMES[name]};
  }
  function stopDance(el){(el.__kcClass||'').split(' ').forEach(function(c){if(c)el.classList.remove(c);});el.__kcClass='';}

  // ---------- particle effects on a full-screen overlay canvas ----------
  var layer=null,lctx=null,parts=[],rockets=[],running=false,endAt=0,around=null,spawners=[],LW=0,LH=0;
  var MAX=reduce?40:200;
  function ensureLayer(){
    if(layer&&layer.isConnected)return;
    layer=document.createElement('canvas');layer.className='kc-layer';layer.setAttribute('aria-hidden','true');
    layer.style.cssText='position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:2147483000';
    document.body.appendChild(layer);lctx=layer.getContext('2d');
  }
  function size(){var d=Math.min(window.devicePixelRatio||1,2);LW=window.innerWidth;LH=window.innerHeight;layer.width=LW*d;layer.height=LH*d;lctx.setTransform(d,0,0,d,0,0);}
  function add(p){if(parts.length<MAX)parts.push(p);}
  function star4(c,x,y,r,col){c.fillStyle=col;c.beginPath();c.moveTo(x,y-r*2);c.quadraticCurveTo(x,y,x+r*2,y);c.quadraticCurveTo(x,y,x,y+r*2);c.quadraticCurveTo(x,y,x-r*2,y);c.quadraticCurveTo(x,y,x,y-r*2);c.fill();}
  function star5(c,r){c.beginPath();for(var i=0;i<10;i++){var a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*0.45:r;c.lineTo(Math.cos(a)*rr,Math.sin(a)*rr);}c.closePath();c.fill();}
  function heart(c,r){c.beginPath();c.moveTo(0,r*0.35);c.bezierCurveTo(-r*1.1,-r*0.35,-r*0.55,-r*1.1,0,-r*0.45);c.bezierCurveTo(r*0.55,-r*1.1,r*1.1,-r*0.35,0,r*0.35);c.closePath();c.fill();}
  function burst(x,y,col){
    var n=reduce?10:30;for(var i=0;i<n;i++){var a=i/n*Math.PI*2+rnd(-0.1,0.1),v=rnd(90,230);
      add({k:'spark',x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:120,life:rnd(0.9,1.4),age:0,col:i%4?col:'#ffffff',r:rnd(1.6,2.8),drag:0.96});}
    add({k:'flash',x:x,y:y,vx:0,vy:0,life:0.25,age:0,r:46,col:col});
    sfx('pop');
  }
  function launch(){
    var x=rnd(LW*0.15,LW*0.85),ty=rnd(LH*0.12,LH*0.42);
    rockets.push({x:x,y:LH+10,vx:rnd(-30,30),vy:-(Math.sqrt(2*900*(LH+10-ty))),ty:ty,col:pick(COLORS.slice(0,6)),trail:[]});sfx('whoosh');
  }
  var EFFECTS={
    confetti:function(dur){var n=reduce?18:80;for(var i=0;i<n;i++)add({k:'confetti',x:rnd(0,LW),y:rnd(-LH*0.6,-10),vx:rnd(-30,30),vy:rnd(reduce?40:90,reduce?70:170),g:0,life:dur/1000+2,age:0,col:pick(COLORS),w:rnd(6,11),h:rnd(3,6),rot:rnd(0,6),vr:rnd(-6,6),wob:rnd(0,6)});
      if(!reduce){[0.05,0.95].forEach(function(fx){for(var i=0;i<16;i++){var a=fx<0.5?rnd(-1.3,-0.6):rnd(-2.5,-1.8);add({k:'confetti',x:LW*fx,y:LH*0.85,vx:Math.cos(a)*rnd(250,420),vy:Math.sin(a)*rnd(380,560),g:520,life:3.2,age:0,col:pick(COLORS),w:rnd(6,10),h:rnd(3,5),rot:rnd(0,6),vr:rnd(-9,9),wob:rnd(0,6),drag:0.985});}});}},
    fireworks:function(dur){if(reduce)return;var n=Math.max(3,Math.round(dur/700));for(var i=0;i<n;i++)spawners.push({at:performance.now()+i*(dur/n)*0.9+rnd(0,200),fn:launch});},
    stars:function(dur){var n=reduce?10:30;for(var i=0;i<n;i++)add({k:'star',x:rnd(0,LW),y:rnd(-LH,-10),vx:rnd(-15,15),vy:rnd(reduce?30:70,reduce?55:140),g:0,life:dur/1000+2.5,age:0,col:pick(['#ffe66d','#ffd23f','#fff3a0','#ffffff']),r:rnd(5,10),rot:rnd(0,6),vr:rnd(-2,2)});},
    hearts:function(dur){var n=reduce?8:24;for(var i=0;i<n;i++)add({k:'heart',x:rnd(0,LW),y:LH+rnd(10,LH*0.5),vx:rnd(-12,12),vy:-rnd(reduce?30:70,reduce?50:130),g:0,life:dur/1000+2.5,age:0,col:pick(['#ff5bb2','#ff86c8','#ff3d7f','#ffb3d9']),r:rnd(7,13),wob:rnd(0,6)});},
    sparkles:function(dur){var n=reduce?12:34,r=around&&around.getBoundingClientRect?around.getBoundingClientRect():{left:LW*0.25,top:LH*0.25,width:LW*0.5,height:LH*0.4};
      for(var i=0;i<n;i++)add({k:'twinkle',x:r.left+rnd(-0.1,1.1)*r.width,y:r.top+rnd(-0.1,1.05)*r.height,vx:0,vy:rnd(-12,-4),g:0,life:rnd(0.8,1.6),age:-rnd(0,dur/1000),col:pick(['#ffffff','#ffe66d','#9ff3ff','#ffc2ea']),r:rnd(3,6)});
      if(!reduce)spawners.push({at:performance.now()+250,fn:function(){sfx('sparkle');}});}
  };
  function tick(now){
    if(!running)return;
    for(var i=spawners.length-1;i>=0;i--)if(now>=spawners[i].at){var s=spawners.splice(i,1)[0];if(now<endAt+400)s.fn();}
    var dt=Math.min(0.05,(now-(tick.last||now))/1000);tick.last=now;
    lctx.clearRect(0,0,LW,LH);
    for(i=rockets.length-1;i>=0;i--){var r=rockets[i];r.vy+=900*dt;r.x+=r.vx*dt;r.y+=r.vy*dt;r.trail.push([r.x,r.y]);if(r.trail.length>8)r.trail.shift();
      lctx.strokeStyle='rgba(255,240,200,0.8)';lctx.lineWidth=2.2;lctx.beginPath();r.trail.forEach(function(p,j){j?lctx.lineTo(p[0],p[1]):lctx.moveTo(p[0],p[1]);});lctx.stroke();
      if(r.vy>=-20||r.y<=r.ty){burst(r.x,r.y,r.col);rockets.splice(i,1);}}
    for(i=parts.length-1;i>=0;i--){var p=parts[i];p.age+=dt;if(p.age<0)continue;if(p.age>p.life||p.y>LH+40&&p.vy>0||p.y<-LH*1.2){parts.splice(i,1);continue;}
      if(p.drag){p.vx*=Math.pow(p.drag,dt*60);p.vy*=Math.pow(p.drag,dt*60);}
      p.vy+=(p.g||0)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;var fade=Math.min(1,(p.life-p.age)/0.5);
      lctx.globalAlpha=Math.max(0,fade);
      if(p.k==='confetti'){p.rot+=p.vr*dt;p.wob+=dt*5;lctx.save();lctx.translate(p.x+Math.sin(p.wob)*8,p.y);lctx.rotate(p.rot);lctx.scale(1,Math.cos(p.wob*1.3));lctx.fillStyle=p.col;lctx.fillRect(-p.w/2,-p.h/2,p.w,p.h);lctx.restore();}
      else if(p.k==='spark'){lctx.fillStyle=p.col;lctx.beginPath();lctx.arc(p.x,p.y,p.r*(0.4+0.6*fade),0,Math.PI*2);lctx.fill();}
      else if(p.k==='flash'){var a=1-p.age/p.life;var g=lctx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r);g.addColorStop(0,'rgba(255,255,255,'+(0.7*a)+')');g.addColorStop(1,'rgba(255,255,255,0)');lctx.fillStyle=g;lctx.beginPath();lctx.arc(p.x,p.y,p.r,0,Math.PI*2);lctx.fill();}
      else if(p.k==='star'){p.rot+=p.vr*dt;lctx.save();lctx.translate(p.x,p.y);lctx.rotate(p.rot);lctx.fillStyle=p.col;star5(lctx,p.r);lctx.restore();}
      else if(p.k==='heart'){p.wob+=dt*2.5;lctx.save();lctx.translate(p.x+Math.sin(p.wob)*10,p.y);lctx.fillStyle=p.col;heart(lctx,p.r);lctx.restore();}
      else if(p.k==='twinkle'){var s=Math.sin(Math.min(1,p.age/p.life)*Math.PI);lctx.globalAlpha=s;star4(lctx,p.x,p.y,p.r*s,p.col);}
    }
    lctx.globalAlpha=1;
    if(now>endAt&&!parts.length&&!rockets.length&&!spawners.length){running=false;lctx.clearRect(0,0,LW,LH);layer.style.display='none';return;}
    requestAnimationFrame(tick);
  }
  function effects(o){
    o=o||{};ensureLayer();layer.style.display='block';size();
    var dur=o.duration||(reduce?2000:4200);around=o.around||null;
    var list=o.effects||(reduce?['sparkles','stars']:COMBOS[(comboIndex++)%COMBOS.length]);
    list.forEach(function(e){if(EFFECTS[e])EFFECTS[e](dur);});
    endAt=Math.max(endAt,performance.now()+dur);
    if(!running){running=true;tick.last=performance.now();requestAnimationFrame(tick);}
    return list;
  }
  function stop(){parts=[];rockets=[];spawners=[];endAt=0;if(layer){lctx&&lctx.clearRect(0,0,LW,LH);layer.style.display='none';}running=false;}
  window.addEventListener('resize',function(){if(layer&&running)size();});

  // the all-in-one: sounds + effects (+ optional element dance / canvas dancer)
  function celebrate(o){
    o=o||{};var res={};
    if(o.sound!==false){sfx('fanfare');setTimeout(function(){sfx('meow');},o.meowDelay||650);}
    res.effects=effects(o);
    if(o.danceEl)res.dance=danceElement(o.danceEl,o.dance).dance;
    if(o.canvas)res.dancer=dancer(o.canvas,o),res.dance=res.dancer.dance;
    window.__kittyLastCelebration={effects:res.effects,dance:res.dance,reduced:reduce,at:Date.now()};
    return res;
  }
  window.KittyCelebrate={celebrate:celebrate,effects:effects,stop:stop,dancer:dancer,danceElement:danceElement,stopDance:stopDance,drawKitty:drawKitty,pose:pose,randomDance:randomDance,
    dances:DANCES.slice(),danceName:function(d){return NAMES[d]||d;},reducedMotion:reduce,_count:function(){return parts.length+rockets.length;}};
})();
