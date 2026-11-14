(function(){
var W=360,H=480,A,diff='easy';
var BOX={x:26,y:58,w:308,h:292};
var RAIL_Y=68,CLAW_IDLE=86;
var CHUTE={x:48,y:0,w:52,h:34}; // y set in reset from floor
var paw,phase,phaseT,tries,won,prizes,held,msg,msgT,rng,forceGrab,forceType;
var fx,sway,swayV,door,banner,shelfPop;

function rand(){rng=rng*1664525+1013904223&0xffffffff;return ((rng>>>0)/0xffffffff);}
function pick(a){return a[Math.floor(rand()*a.length)];}
function clamp(v,a,b){return v<a?a:v>b?b:v;}
function lerp(a,b,t){return a+(b-a)*t;}
function hexRgb(h){
  h=(h||'#888').replace('#','');
  if(h.length===3)h=h[0]+h[0]+h[1]+h[1]+h[2]+h[2];
  return [parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)];
}
function shade(h,amt){
  var r=hexRgb(h),i;
  for(i=0;i<3;i++)r[i]=clamp(Math.round(r[i]+(amt>0?(255-r[i])*amt:r[i]*amt)),0,255);
  return 'rgb('+r[0]+','+r[1]+','+r[2]+')';
}
function rr(c,x,y,w,h,r){KRR(c,x,y,w,h,r);}
function fillRR(c,x,y,w,h,r,col,stroke,lw){
  c.fillStyle=col;rr(c,x,y,w,h,r);c.fill();
  if(stroke){c.strokeStyle=stroke;c.lineWidth=lw||1.4;c.stroke();}
}

function prizeSpec(type,color,r){
  var rare=type.indexOf('gold')===0;
  var pts=type==='yarn'||type==='gold-yarn'?10:type==='mouse'||type==='gold-mouse'?15:25;
  if(rare)pts=50;
  return {type:type,color:color,rare:rare,pts:pts,r:r||16,rot:(rand()-0.5)*0.6};
}

function inChute(x,y,r){
  return x-r<CHUTE.x+CHUTE.w+18 && x+r>CHUTE.x-10 && y+r>CHUTE.y-16;
}

function spawnPile(){
  prizes=[];
  var commons=[
    {type:'yarn',colors:['#ff6f9c','#5aa7e8','#3daf6a','#f0c12e','#c97bff','#ff8a5b']},
    {type:'mouse',colors:['#e8dcc8','#c8c0d8','#f0c4a0','#d5c4b0','#b8b3c9']},
    {type:'fish',colors:['#f08a3a','#5aa7e8','#ff7aa2','#4ec3c8','#ff6f9c']}
  ];
  var golds=['gold-yarn','gold-mouse','gold-fish'];
  var n=20,i,triesP,p,hit,j,kind,color,r;
  for(i=0;i<n;i++){
    kind=i<3?golds[i%golds.length]:commons[i%commons.length].type;
    if(kind==='yarn'||kind==='gold-yarn') color=kind==='gold-yarn'?'#f2c43a':pick(commons[0].colors);
    else if(kind==='mouse'||kind==='gold-mouse') color=kind==='gold-mouse'?'#e8c04a':pick(commons[1].colors);
    else color=kind==='gold-fish'?'#f0b429':pick(commons[2].colors);
    r=(kind.indexOf('yarn')>=0?15:kind.indexOf('mouse')>=0?14:16)+(rand()*7);
    triesP=0;
    do{
      p=prizeSpec(kind,color,r);
      p.x=BOX.x+36+rand()*(BOX.w-72);
      p.y=BOX.y+BOX.h-28-rand()*110;
      p.vx=0;p.vy=0;
      hit=inChute(p.x,p.y,p.r);
      for(j=0;j<prizes.length;j++){
        var o=prizes[j],dx=p.x-o.x,dy=p.y-o.y,min=p.r+o.r-8;
        if(dx*dx+dy*dy<min*min){hit=true;break;}
      }
      triesP++;
    }while(hit&&triesP<60);
    if(inChute(p.x,p.y,p.r)){p.x=CHUTE.x+CHUTE.w+p.r+18;p.y=BOX.y+BOX.h-28-p.r;}
    prizes.push(p);
  }
}

function settle(dt){
  var floor=BOX.y+BOX.h-18,i,j,p,o;
  for(i=0;i<prizes.length;i++){
    p=prizes[i];
    if(p===held||p._falling)continue;
    p.vy+=520*dt;
    p.y+=p.vy*dt;
    p.x+=p.vx*dt;
    p.vx*=0.88;
    if(p.y+p.r>floor){p.y=floor-p.r;p.vy=0;}
    if(p.x-p.r<BOX.x+12){p.x=BOX.x+12+p.r;p.vx=Math.abs(p.vx)*0.25;}
    if(p.x+p.r>BOX.x+BOX.w-12){p.x=BOX.x+BOX.w-12-p.r;p.vx=-Math.abs(p.vx)*0.25;}
    if(inChute(p.x,p.y,p.r*0.5)){
      p.x=Math.max(p.x, CHUTE.x+CHUTE.w+p.r+12);
      if(p.x+p.r>BOX.x+BOX.w-12)p.x=BOX.x+BOX.w-12-p.r;
    }
  }
  for(i=0;i<prizes.length;i++){
    p=prizes[i];if(p===held)continue;
    for(j=i+1;j<prizes.length;j++){
      o=prizes[j];if(o===held)continue;
      var dx=o.x-p.x,dy=o.y-p.y,dist=Math.sqrt(dx*dx+dy*dy)||0.001,min=p.r+o.r-5;
      if(dist<min){
        var push=(min-dist)/2,nx=dx/dist,ny=dy/dist;
        p.x-=nx*push;p.y-=ny*push;o.x+=nx*push;o.y+=ny*push;
        if(ny>0.2){o.vy=Math.min(o.vy,0);p.vy=Math.min(p.vy,16);}
      }
    }
  }
}

function addFx(kind,x,y,n){
  n=n||10;
  var i,ang,sp;
  for(i=0;i<n;i++){
    ang=rand()*Math.PI*2;sp=40+rand()*140;
    fx.push({
      kind:kind,
      x:x,y:y,
      vx:Math.cos(ang)*sp,vy:Math.sin(ang)*sp-(kind==='confetti'?80:20),
      t:0.7+rand()*0.5,
      life:0.7+rand()*0.5,
      col:pick(kind==='sparkle'?['#ffe27d','#fff','#ffd76a']:['#ff6f9c','#5aa7e8','#f2c43a','#3daf6a','#c97bff','#fff']),
      s:3+rand()*4,
      rot:rand()*6,spin:(rand()-0.5)*8
    });
  }
}
function updateFx(dt){
  fx.forEach(function(p){
    p.t-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=180*dt;p.rot+=p.spin*dt;
  });
  fx=fx.filter(function(p){return p.t>0;});
}
function drawFx(c){
  fx.forEach(function(p){
    var a=clamp(p.t/p.life,0,1);
    c.save();c.globalAlpha=a;c.translate(p.x,p.y);c.rotate(p.rot);
    c.fillStyle=p.col;
    if(p.kind==='sparkle'){
      c.beginPath();
      c.moveTo(0,-p.s);c.lineTo(p.s*0.35,0);c.lineTo(0,p.s);c.lineTo(-p.s*0.35,0);
      c.closePath();c.fill();
    }else{
      c.fillRect(-p.s*0.5,-p.s*0.25,p.s,p.s*0.5);
    }
    c.restore();
  });
}

function reset(d){
  diff=d||'easy';
  rng=0xC1A0^((Date.now()&0xffff)<<8);
  tries=5;won=[];held=null;msg='';msgT=0;banner=0;door=0;shelfPop=1;
  CHUTE.y=BOX.y+BOX.h-CHUTE.h-10;
  paw={x:W/2,y:CLAW_IDLE,open:1};
  sway=0;swayV=0;fx=[];
  phase='idle';phaseT=0;forceGrab=null;forceType=null;
  spawnPile();
}

function moveSpeed(){return diff==='easy'?150:180;}

function targetUnder(){
  var clawY=paw.y+26,best=null,bestD=1e9,i,p,dx,dy,d,reach;
  reach=diff==='easy'?30:22;
  for(i=0;i<prizes.length;i++){
    p=prizes[i];
    dx=p.x-paw.x;dy=p.y-clawY;
    d=Math.sqrt(dx*dx+dy*dy);
    if(d<reach+p.r && d<bestD){best=p;bestD=d;}
  }
  return best;
}

function rollGrab(p){
  if(forceGrab){var g=forceGrab;forceGrab=null;return g;}
  if(!p)return {ok:false,slip:false};
  var clawY=paw.y+26,dx=Math.abs(p.x-paw.x),dy=Math.abs(p.y-clawY);
  var close=1-clamp((dx+dy*0.5)/(diff==='easy'?48:36),0,1);
  var chance=(diff==='easy'?0.72:0.48)+close*0.28;
  var ok=rand()<chance;
  var slip=ok&&rand()<(diff==='easy'?0.08:0.22);
  return {ok:ok,slip:slip};
}

function awardFor(p){
  if(!window.KittyStickers)return;
  KittyStickers.award('claw-first');
  if(p.rare)KittyStickers.award('claw-golden');
  if(won.length>=3)KittyStickers.award('claw-lucky');
}

function collectHeld(){
  if(!held)return;
  var prize={type:held.type,color:held.color,rare:held.rare,pts:held.pts,pop:0};
  won.push(prize);
  A.add(held.pts);
  awardFor(held);
  prizes=prizes.filter(function(p){return p!==held;});
  if(prizes.length<14){
    var refill=prizeSpec('yarn',pick(['#ff6f9c','#5aa7e8','#3daf6a','#f0c12e']),16+rand()*4);
    refill.x=BOX.x+40+rand()*(BOX.w-80);
    refill.y=BOX.y+90;refill.vx=0;refill.vy=0;
    prizes.push(refill);
  }
  held=null;
  addFx('confetti',CHUTE.x+CHUTE.w/2,CHUTE.y+8,18);
  addFx('sparkle',CHUTE.x+CHUTE.w/2,CHUTE.y,10);
  banner=1.2;shelfPop=0;
}

function finishTry(){
  phase='idle';phaseT=0;paw.y=CLAW_IDLE;paw.open=1;held=null;
  tries--;
  if(A&&A.hud)A.hud();
  if(tries<=0){
    var text=won.length?'You won '+won.length+(won.length===1?' prize!':' prizes!'):'The toys slipped away this time.';
    A.over(text);
  }
}

function beginDrop(){
  if(!A||A.state!=='play'||phase!=='idle'||tries<=0)return;
  phase='down';phaseT=0;paw.open=1;A.sfx('whoosh');
}

function update(dt){
  if(msgT>0)msgT-=dt;
  if(banner>0)banner-=dt;
  if(shelfPop<1)shelfPop=Math.min(1,shelfPop+dt*4);
  door=lerp(door, (phase==='dropchute'||phase==='celebrate')?1:0, 1-Math.pow(0.001,dt));
  won.forEach(function(p){if(p.pop<1)p.pop=Math.min(1, (p.pop||0)+dt*5);});
  updateFx(dt);
  settle(dt);

  // sway spring
  var targetSway=0;
  if(phase==='idle'){
    var k=A.keys||{};
    var moving=0;
    if(k.ArrowLeft||k.a||k.A){paw.x-=moveSpeed()*dt;moving=-1;}
    if(k.ArrowRight||k.d||k.D){paw.x+=moveSpeed()*dt;moving=1;}
    paw.x=clamp(paw.x,BOX.x+30,BOX.x+BOX.w-30);
    paw.y=CLAW_IDLE;
    targetSway=moving*-0.18;
    if(k[' ']||k.ArrowDown)beginDrop();
  }
  if(phase==='slip')targetSway=Math.sin(phaseT*28)*0.35;
  swayV+=(targetSway-sway)*18*dt - swayV*8*dt;
  sway+=swayV*dt;

  if(phase==='down'){
    paw.open=1;
    paw.y+=((diff==='easy')?250:300)*dt;
    var near=targetUnder();
    var stopY=BOX.y+BOX.h-42;
    if(near)stopY=Math.min(stopY,near.y-near.r+4);
    if(paw.y>=stopY){paw.y=stopY;phase='grab';phaseT=0;A.sfx('tick');}
    return;
  }
  if(phase==='grab'){
    phaseT+=dt;
    paw.open=1-clamp(phaseT/0.28,0,1);
    if(phaseT>=0.32){
      var p=targetUnder();
      if(forceType){
        for(var i=0;i<prizes.length;i++)if(prizes[i].type===forceType){p=prizes[i];break;}
        forceType=null;
      }
      var roll=rollGrab(p);
      if(roll.ok&&p){
        held=p;held._slip=roll.slip;held._slipY=BOX.y+110+rand()*80;held.vy=0;
        phase=roll.slip?'up':'up';
        A.sfx('tick');
      }else{
        msg=p?'Almost!':'Missed!';msgT=0.9;A.sfx('oops');phase='upempty';
      }
    }
    return;
  }
  if(phase==='up'||phase==='upempty'||phase==='slip'){
    if(phase==='slip'){
      phaseT+=dt;
      if(held){held.x=paw.x+Math.sin(phaseT*24)*5;held.y=paw.y+28;held.rot=(held.rot||0)+dt*6;}
      if(phaseT>0.4&&held){
        msg='It slipped!';msgT=1;A.sfx('oops');
        held.vy=50;held.vx=(rand()-0.5)*90;held=null;phase='upempty';
      }
      return;
    }
    paw.y-=230*dt;
    if(phase==='upempty')paw.open=Math.min(1,paw.open+dt*3);
    if(held){
      held.x=paw.x;held.y=paw.y+28;held.vy=0;
      if(held._slip&&held.y<=held._slipY){phase='slip';phaseT=0;return;}
    }
    if(paw.y<=CLAW_IDLE){
      paw.y=CLAW_IDLE;
      if(held){phase='tochute';A.sfx(held.rare?'sparkle':'good');}
      else finishTry();
    }
    return;
  }
  if(phase==='tochute'){
    var tx=CHUTE.x+CHUTE.w/2;
    var dx=tx-paw.x, step=260*dt;
    if(Math.abs(dx)<=step){paw.x=tx;phase='dropchute';phaseT=0;}
    else paw.x+=dx>0?step:-step;
    if(held){held.x=paw.x;held.y=paw.y+28;}
    return;
  }
  if(phase==='dropchute'){
    phaseT+=dt;
    paw.open=clamp(phaseT/0.18,0,1);
    if(held){
      held.x=CHUTE.x+CHUTE.w/2;
      held.y=paw.y+28+phaseT*90;
      held.r=Math.max(8,held.r*(1-phaseT*0.4));
    }
    if(phaseT>0.28){
      collectHeld();
      phase='celebrate';phaseT=0;
      A.sfx(won.length&&won[won.length-1].rare?'sparkle':'fanfare');
    }
    return;
  }
  if(phase==='celebrate'){
    phaseT+=dt;
    paw.open=1;
    if(phaseT>0.85)finishTry();
  }
}

function yarn(c,x,y,r,col,gold,rot){
  c.save();c.translate(x,y);c.rotate(rot||0);
  c.fillStyle='rgba(40,20,30,0.18)';c.beginPath();c.ellipse(1,r*0.55,r*0.85,r*0.35,0,0,7);c.fill();
  var g=c.createRadialGradient(-r*0.3,-r*0.35,r*0.1,0,0,r);
  g.addColorStop(0,shade(gold?'#fff3b0':col,0.45));
  g.addColorStop(0.55,gold?'#f2c43a':col);
  g.addColorStop(1,shade(gold?'#c48a14':col,-0.35));
  c.fillStyle=g;c.strokeStyle=gold?'#8a5a10':shade(col,-0.45);c.lineWidth=1.4;
  c.beginPath();c.arc(0,0,r,0,7);c.fill();c.stroke();
  c.strokeStyle=gold?'#fff3b0cc':shade(col,0.55);c.lineWidth=Math.max(1.2,r*0.1);c.globalAlpha=0.85;
  c.beginPath();c.arc(0,0,r*0.72,-0.6,2.4);c.stroke();
  c.beginPath();c.arc(0,r*0.05,r*0.5,2.2,5.2);c.stroke();
  c.beginPath();c.arc(-r*0.1,-r*0.1,r*0.32,0.2,3.2);c.stroke();
  c.globalAlpha=1;
  c.strokeStyle=gold?'#d9a028':col;c.lineWidth=Math.max(1.6,r*0.12);c.lineCap='round';
  c.beginPath();c.moveTo(r*0.72,r*0.15);c.quadraticCurveTo(r*1.15,r*0.55,r*0.85,r*1.05);c.stroke();
  c.beginPath();c.arc(r*0.85,r*1.05,r*0.16,0,7);c.stroke();
  if(gold){
    c.fillStyle='#fff8c8';c.beginPath();c.arc(-r*0.35,-r*0.4,r*0.16,0,7);c.fill();
  }
  c.restore();
}

function mouseToy(c,x,y,r,col,gold,rot){
  var s=r/15;
  c.save();c.translate(x,y);c.rotate(rot||0);c.scale(s,s);
  c.fillStyle='rgba(40,20,30,0.18)';c.beginPath();c.ellipse(0,10,12,4.2,0,0,7);c.fill();
  var body=gold?'#f2c43a':col, dark=gold?'#8a5a10':'#5a4a70';
  // ears
  c.fillStyle=body;c.strokeStyle=dark;c.lineWidth=1.3;
  c.beginPath();c.ellipse(-8,-9,5.4,5.6,0,0,7);c.fill();c.stroke();
  c.beginPath();c.ellipse(8,-9,5.4,5.6,0,0,7);c.fill();c.stroke();
  c.fillStyle=gold?'#ffe08a':'#ffc6d6';
  c.beginPath();c.ellipse(-8,-9,3,3.1,0,0,7);c.fill();
  c.beginPath();c.ellipse(8,-9,3,3.1,0,0,7);c.fill();
  // body
  var g=c.createRadialGradient(-3,-2,2,0,1,13);
  g.addColorStop(0,shade(body,0.4));g.addColorStop(1,shade(body,-0.2));
  c.fillStyle=g;c.strokeStyle=dark;c.lineWidth=1.3;
  c.beginPath();c.ellipse(0,1.5,12,9.2,0,0,7);c.fill();c.stroke();
  // stitch
  c.strokeStyle=gold?'#c48a14':shade(col,-0.35);c.lineWidth=0.8;c.setLineDash([2,2]);
  c.beginPath();c.moveTo(-6,6);c.quadraticCurveTo(0,8,6,6);c.stroke();c.setLineDash([]);
  // face
  c.fillStyle='#fff';c.beginPath();c.ellipse(-4,-0.6,2.4,2.7,0,0,7);c.ellipse(4,-0.6,2.4,2.7,0,0,7);c.fill();
  c.fillStyle='#2a2140';c.beginPath();c.arc(-3.8,-0.4,1.35,0,7);c.arc(3.8,-0.4,1.35,0,7);c.fill();
  c.fillStyle='#fff';c.beginPath();c.arc(-3.3,-0.8,0.5,0,7);c.arc(4.3,-0.8,0.5,0,7);c.fill();
  c.fillStyle='#ff7aa2';c.beginPath();c.ellipse(0,3.2,2.1,1.6,0,0,7);c.fill();
  c.strokeStyle=dark;c.lineWidth=1;c.lineCap='round';
  c.beginPath();c.moveTo(-9,3);c.lineTo(-15,2);c.moveTo(-9,4.2);c.lineTo(-14.5,5.2);
  c.moveTo(9,3);c.lineTo(15,2);c.moveTo(9,4.2);c.lineTo(14.5,5.2);c.stroke();
  c.strokeStyle=gold?'#c48a14':'#ffb3c8';c.lineWidth=1.8;
  c.beginPath();c.moveTo(11,3);c.quadraticCurveTo(20,-3,22,8);c.stroke();
  c.restore();
}

function fishToy(c,x,y,r,col,gold,rot){
  var s=r/16;
  c.save();c.translate(x,y);c.rotate(rot||0);c.scale(s,s);
  c.fillStyle='rgba(40,20,30,0.18)';c.beginPath();c.ellipse(0,9,13,4,0,0,7);c.fill();
  var body=gold?'#f2c43a':col, dark=gold?'#8a5a10':shade(col,-0.45);
  var g=c.createRadialGradient(-4,-3,2,0,0,14);
  g.addColorStop(0,shade(body,0.45));g.addColorStop(1,shade(body,-0.25));
  c.fillStyle=g;c.strokeStyle=dark;c.lineWidth=1.4;
  c.beginPath();c.ellipse(-1,0,13,8.6,0,0,7);c.fill();c.stroke();
  c.beginPath();c.moveTo(10,0);c.lineTo(19,-8.5);c.lineTo(16,0);c.lineTo(19,8.5);c.closePath();c.fill();c.stroke();
  c.beginPath();c.moveTo(-2,-8);c.quadraticCurveTo(2,-14,8,-6);c.closePath();c.fill();c.stroke();
  c.beginPath();c.moveTo(-2,8);c.quadraticCurveTo(2,13,7,6);c.closePath();c.fill();c.stroke();
  c.strokeStyle=gold?'#fff3b0':shade(col,0.5);c.lineWidth=1.1;
  c.beginPath();c.moveTo(-6,0);c.quadraticCurveTo(0,-3,8,0);c.stroke();
  c.fillStyle='#fff';c.beginPath();c.arc(-7,-1.2,2.4,0,7);c.fill();
  c.fillStyle='#163848';c.beginPath();c.arc(-6.6,-1,1.4,0,7);c.fill();
  c.fillStyle='#fff';c.beginPath();c.arc(-6.2,-1.5,0.55,0,7);c.fill();
  c.fillStyle='#ff7aa2';c.globalAlpha=0.7;c.beginPath();c.ellipse(-3,2.5,2.2,1.3,0,0,7);c.fill();c.globalAlpha=1;
  if(gold){c.fillStyle='#fff8c8';c.beginPath();c.arc(-4,-4,1.8,0,7);c.fill();}
  c.restore();
}

function drawPrize(c,p,s){
  s=s||1;
  var gold=p.rare||(p.type&&p.type.indexOf('gold')===0);
  if((p.type||'').indexOf('yarn')>=0)yarn(c,p.x,p.y,p.r*s,p.color,gold,p.rot);
  else if((p.type||'').indexOf('mouse')>=0)mouseToy(c,p.x,p.y,p.r*s,p.color,gold,p.rot);
  else fishToy(c,p.x,p.y,p.r*s,p.color,gold,p.rot);
  if(gold){
    var tw=0.5+0.5*Math.sin((A.t||0)*8+p.x);
    c.save();c.globalAlpha=0.35+tw*0.45;c.fillStyle='#fff8c8';
    c.beginPath();c.arc(p.x-p.r*0.3,p.y-p.r*0.45,1.6+tw,0,7);c.fill();
    c.restore();
  }
}

function drawClaw(c,x,y,open){
  c.save();c.translate(x,y);c.rotate(sway||0);
  var rail=RAIL_Y-y;
  // cable (behind carriage end)
  c.strokeStyle='#5c6576';c.lineWidth=3.4;c.lineCap='round';
  c.beginPath();c.moveTo(0,rail+8);c.lineTo(0,-18);c.stroke();
  c.strokeStyle='#e8edf6';c.lineWidth=1.3;
  c.beginPath();c.moveTo(-1.4,rail+8);c.lineTo(-1.4,-18);c.stroke();
  // gantry carriage
  c.fillStyle='#dfe5f0';c.strokeStyle='#3f4a5c';c.lineWidth=1.8;
  rr(c,-18,rail-11,36,18,5);c.fill();c.stroke();
  c.fillStyle='#8e9aaf';c.fillRect(-14,rail-4,28,5);
  c.fillStyle='#ffe27d';c.beginPath();c.arc(-9,rail-2,2,0,7);c.arc(9,rail-2,2,0,7);c.fill();
  // housing
  var hg=c.createLinearGradient(-16,-22,16,12);
  hg.addColorStop(0,'#ffffff');hg.addColorStop(0.45,'#cfd6e4');hg.addColorStop(1,'#7b8496');
  c.fillStyle=hg;c.strokeStyle='#2f394a';c.lineWidth=2;
  rr(c,-16,-20,32,26,7);c.fill();c.stroke();
  c.fillStyle='#7357ec';rr(c,-9,-15,18,8,3);c.fill();
  c.fillStyle='#ffe27d';c.beginPath();c.arc(0,-11,2.4,0,7);c.fill();
  c.fillStyle='rgba(255,255,255,0.5)';c.beginPath();c.ellipse(-5,-16,7,3, -0.4,0,7);c.fill();
  // three prongs with paw pads
  var spread=lerp(0.38,1,open),i,ang,len;
  for(i=-1;i<=1;i++){
    ang=i*0.78*spread;
    c.save();c.translate(0,4);c.rotate(ang);
    len=32;
    var pg=c.createLinearGradient(-4,0,4,len);
    pg.addColorStop(0,'#f4f7fb');pg.addColorStop(1,'#7e8798');
    c.fillStyle=pg;c.strokeStyle='#2f394a';c.lineWidth=1.6;
    c.beginPath();c.moveTo(-4,0);c.lineTo(-5.2,len-8);c.quadraticCurveTo(0,len+6,5.2,len-8);c.lineTo(4,0);c.closePath();c.fill();c.stroke();
    c.fillStyle='#f6a04d';c.strokeStyle='#5a3a24';c.lineWidth=1.3;
    c.beginPath();c.ellipse(0,len-1,6.4,5.6,0,0,7);c.fill();c.stroke();
    c.fillStyle='#ffb3c8';c.beginPath();c.ellipse(0,len-0.4,3.1,2.5,0,0,7);c.fill();
    c.restore();
  }
  c.restore();
}

function drawCabinetBack(c){
  // room
  var room=c.createLinearGradient(0,0,0,H);
  room.addColorStop(0,'#3a2a6b');room.addColorStop(1,'#1b1438');
  c.fillStyle=room;c.fillRect(0,0,W,H);
  // carpet
  c.fillStyle='#2a1f4e';c.fillRect(0,H-24,W,24);
  c.fillStyle='#35265c';
  for(var i=0;i<W;i+=18)c.fillRect(i,H-24,9,24);

  // cabinet body
  fillRR(c,8,4,W-16,H-18,22,'#5b45d4','#3d2ca8',2);
  fillRR(c,14,10,W-28,H-30,18,'#7357ec');
  // side highlights
  c.fillStyle='rgba(255,255,255,0.12)';
  rr(c,16,14,16,H-42,8);c.fill();
  c.fillStyle='rgba(30,16,80,0.25)';
  rr(c,W-32,14,16,H-42,8);c.fill();
  // gold trim around body
  c.strokeStyle='#f2c43a';c.lineWidth=3;rr(c,12,8,W-24,H-26,20);c.stroke();
  c.strokeStyle='#fff3b0';c.lineWidth=1;rr(c,15,11,W-30,H-32,18);c.stroke();
}

function drawMarquee(c,t){
  fillRR(c,28,10,W-56,40,12,'#24183f','#f2c43a',2.2);
  var g=c.createLinearGradient(40,10,40,50);
  g.addColorStop(0,'#3a2768');g.addColorStop(1,'#1a1033');
  c.fillStyle=g;rr(c,34,14,W-68,32,8);c.fill();
  // title
  c.font='900 22px ui-rounded,system-ui,sans-serif';
  c.textAlign='center';c.textBaseline='middle';
  c.fillStyle='#a07410';c.fillText('Kitty Claw',W/2+1,31);
  c.fillStyle='#ffe27d';c.fillText('Kitty Claw',W/2,29);
  // bulbs
  var n=16,i,a,on,col,bx,by;
  for(i=0;i<n;i++){
    a=i/(n-1);
    bx=40+a*(W-80);by=12;
    on=0.45+0.55*Math.sin((t||0)*7+i*0.7);
    col=i%3===0?'#ff6f9c':i%3===1?'#7cf0ff':'#ffe27d';
    c.fillStyle=shade(col, on-0.5);
    c.beginPath();c.arc(bx,by,3.4,0,7);c.fill();
    c.fillStyle='rgba(255,255,255,'+(0.15+on*0.55)+')';
    c.beginPath();c.arc(bx-0.8,by-0.8,1.3,0,7);c.fill();
    // bottom row
    c.fillStyle=shade(col, 0.45+0.55*Math.sin((t||0)*7+i*0.7+2)-0.5);
    c.beginPath();c.arc(bx,48,3.4,0,7);c.fill();
  }
}

function drawInterior(c){
  var bx=BOX.x,by=BOX.y,bw=BOX.w,bh=BOX.h;
  // back wall
  var wall=c.createLinearGradient(bx,by,bx,by+bh);
  wall.addColorStop(0,'#5ec8e0');wall.addColorStop(1,'#2f8fb8');
  c.fillStyle=wall;rr(c,bx,by,bw,bh,12);c.fill();
  // wallpaper stars / dots
  c.fillStyle='rgba(255,255,255,0.22)';
  var i,sx,sy;
  for(i=0;i<55;i++){
    sx=bx+12+(i*47)%(bw-24);sy=by+16+(i*31)%(bh-40);
    if(i%4===0){
      c.beginPath();c.moveTo(sx,sy-3);c.lineTo(sx+1.1,sy);c.lineTo(sx,sy+3);c.lineTo(sx-1.1,sy);c.closePath();c.fill();
    }else{c.beginPath();c.arc(sx,sy,1.3+(i%3)*0.4,0,7);c.fill();}
  }
  // felt floor
  c.fillStyle='#d9b48a';
  c.beginPath();c.moveTo(bx+8,by+bh-8);c.quadraticCurveTo(W/2,by+bh+6,bx+bw-8,by+bh-8);c.lineTo(bx+bw-8,by+bh-28);c.quadraticCurveTo(W/2,by+bh-18,bx+8,by+bh-28);c.closePath();c.fill();
  c.fillStyle='#c49a6a';
  c.beginPath();c.ellipse(W/2,by+bh-20,bw/2-20,10,0,0,7);c.fill();

  // prize chute: a rimmed well in the front corner, kept clear of toys
  var cx=CHUTE.x,cy=CHUTE.y,cw=CHUTE.w,ch=CHUTE.h;
  c.fillStyle='#8a6a42';rr(c,cx-5,cy-5,cw+10,ch+10,8);c.fill();
  c.fillStyle='#1a142c';rr(c,cx,cy,cw,ch,6);c.fill();
  var hole=c.createRadialGradient(cx+cw*0.4,cy+8,4,cx+cw/2,cy+ch/2,cw*0.7);
  hole.addColorStop(0,'#2a2148');hole.addColorStop(1,'#0b0914');
  c.fillStyle=hole;rr(c,cx+3,cy+3,cw-6,ch-6,4);c.fill();
  // gold flap
  c.save();c.translate(cx+2,cy+1);
  c.fillStyle='#f2c43a';c.strokeStyle='#8a5a10';c.lineWidth=1.3;
  var flap=4+door*(ch-2);
  rr(c,0,0,cw-4,Math.max(5,flap*0.55),3);c.fill();c.stroke();
  c.restore();
  // little sign on the rim
  fillRR(c,cx-2,cy-18,cw+4,12,4,'#24183f','#f2c43a',1.2);
  c.font='800 8px ui-rounded,system-ui,sans-serif';c.fillStyle='#ffe27d';c.textAlign='center';c.textBaseline='middle';
  c.fillText('PRIZE',cx+cw/2,cy-12);

  // rail
  fillRR(c,bx+10,RAIL_Y-7,bw-20,12,4,'#d5dbe8','#6a7386',1.3);
  c.fillStyle='#9aa3b6';c.fillRect(bx+16,RAIL_Y-2,bw-32,3);
  c.fillStyle='#f2c43a';c.fillRect(bx+10,RAIL_Y-7,6,12);c.fillRect(bx+bw-16,RAIL_Y-7,6,12);
}

function drawGlassFrame(c){
  var bx=BOX.x,by=BOX.y,bw=BOX.w,bh=BOX.h;
  // frame
  c.strokeStyle='#1e1840';c.lineWidth=7;rr(c,bx-1,by-1,bw+2,bh+2,13);c.stroke();
  c.strokeStyle='#f2c43a';c.lineWidth=2.2;rr(c,bx-4,by-4,bw+8,bh+8,15);c.stroke();
  // glare
  var shine=c.createLinearGradient(bx,by,bx+80,by+bh);
  shine.addColorStop(0,'rgba(255,255,255,0.28)');shine.addColorStop(0.18,'rgba(255,255,255,0.08)');shine.addColorStop(0.19,'rgba(255,255,255,0)');
  c.fillStyle=shine;rr(c,bx+4,by+4,bw-8,bh-8,10);c.fill();
  c.fillStyle='rgba(255,255,255,0.18)';
  c.beginPath();c.moveTo(bx+16,by+10);c.lineTo(bx+70,by+10);c.lineTo(bx+42,by+bh-24);c.lineTo(bx+16,by+bh-50);c.closePath();c.fill();
}

function drawShelf(c){
  var y=BOX.y+BOX.h+14;
  fillRR(c,18,y,W-36,90,14,'#4d39af','#f2c43a',2.2);
  fillRR(c,26,y+8,W-52,74,10,'#fff8ee','#e8d9b0',1.2);
  fillRR(c,34,y+12,78,16,6,'#7357ec');
  c.fillStyle='#ffe27d';c.font='800 10px ui-rounded,system-ui,sans-serif';
  c.textAlign='center';c.textBaseline='middle';
  c.fillText('Your prizes',73,y+20);
  c.fillStyle='#ead9a8';c.fillRect(32,y+32,W-64,3);
  won.forEach(function(p,i){
    var sc=(p.pop==null?1:p.pop);
    drawPrize(c,{x:50+i*46,y:y+60,r:15,type:p.type,color:p.color,rare:p.rare,rot:0},sc);
  });
  var i;
  for(i=won.length;i<5;i++){
    c.strokeStyle='#e0d0a8';c.lineWidth=1.5;c.setLineDash([3,3]);
    c.beginPath();c.arc(50+i*46,y+60,14,0,7);c.stroke();c.setLineDash([]);
  }
}

function drawBanner(c){
  if(banner<=0)return;
  var a=clamp(banner*2,0,1);
  c.save();c.globalAlpha=a;
  var y=BOX.y+70,s=0.9+0.1*Math.sin((1.2-banner)*12);
  c.translate(W/2,y);c.scale(s,s);
  fillRR(c,-86,-22,172,44,14,'#ffe27d','#c48a14',2);
  c.fillStyle='#4a3a10';c.font='900 22px ui-rounded,system-ui,sans-serif';
  c.textAlign='center';c.textBaseline='middle';
  c.fillText('You won!',0,1);
  c.restore();
}

function draw(c){
  var t=A&&A.t||0;
  drawCabinetBack(c);
  drawMarquee(c,t);
  drawInterior(c);
  var list=prizes.slice().sort(function(a,b){return a.y-b.y;});
  list.forEach(function(p){if(p!==held)drawPrize(c,p);});
  drawClaw(c,paw.x,paw.y,paw.open);
  if(held)drawPrize(c,held);
  drawGlassFrame(c);
  drawShelf(c);
  drawFx(c);
  drawBanner(c);
  if(A.state==='play'&&msgT>0){
    c.globalAlpha=Math.min(1,msgT*3);
    fillRR(c,W/2-70,BOX.y+16,140,28,10,'#2c294d');
    c.fillStyle='#fff';c.font='800 16px ui-rounded,system-ui,sans-serif';
    c.textAlign='center';c.textBaseline='middle';
    c.fillText(msg,W/2,BOX.y+30);
    c.globalAlpha=1;
  }
}

A=new Arcade({
  id:'claw',title:'Kitty Claw',w:W,h:H,legacyOpt:'normal',
  options:[{label:'Easy',value:'easy'},{label:'Normal',value:'normal'}],
  help:'Move the claw over a toy, then press Drop. Sometimes a toy slips, just like a real claw machine. Easy is more forgiving. You get 5 tries each round, and the prizes you keep line up on the shelf. Golden toys are rare and worth more.',
  reset:reset,update:update,draw:draw,
  info:function(){return (diff==='easy'?'Easy':'Normal')+' · Tries <b>'+tries+'</b>';},
  key:function(k){if(k===' '||k==='ArrowDown')beginDrop();}
});

window.__kittyClaw={
  start:function(opt){A.opt=opt||'easy';A.start();},
  state:function(){return {state:A.state,tries:tries,score:A.score,won:won.length,phase:phase,pawX:paw.x,pawY:paw.y,prizes:prizes.length,held:!!held,diff:diff,open:paw.open};},
  moveTo:function(x){paw.x=clamp(x,BOX.x+30,BOX.x+BOX.w-30);},
  drop:beginDrop,
  forceGrab:function(ok,slip){forceGrab={ok:!!ok,slip:!!slip};},
  forcePrize:function(type){forceType=type;},
  placePrize:function(type,x,y){
    var color=type.indexOf('gold')===0?'#f2c43a':'#ff6f9c';
    var p=prizeSpec(type,color,16);
    p.x=x;p.y=y;p.vx=0;p.vy=0;
    prizes.push(p);
    return p;
  },
  winPrize:function(type){
    var color=type.indexOf('gold')===0?'#f2c43a':'#5aa7e8';
    var p=prizeSpec(type,color,14);
    p.pop=1;
    won.push(p);A.add(p.pts);awardFor(p);
    if(A.hud)A.hud();
    return p;
  },
  endRound:function(){tries=0;A.over(won.length?'You won '+won.length+' prizes!':'The toys slipped away this time.');},
  types:function(){return prizes.map(function(p){return p.type;});},
  bestKey:function(){return 'kittyClassic_claw_best_'+(A.opt||diff);},
  pose:function(kind){
    A.opt='easy';if(A.state!=='play')A.start();
    if(kind==='idle'){phase='idle';paw.x=W/2;paw.y=CLAW_IDLE;paw.open=1;held=null;banner=0;fx=[];}
    else if(kind==='grab'){
      var cand=prizes.filter(function(p){return p.x>BOX.x+90&&p.x<BOX.x+BOX.w-50&&!inChute(p.x,p.y,p.r);});
      cand.sort(function(a,b){return a.y-b.y;});
      var p=cand[0]||prizes[0];
      paw.x=p.x;paw.y=p.y-20;paw.open=0.28;phase='grab';phaseT=0.2;held=null;banner=0;fx=[];
    }else if(kind==='won'){
      if(!won.length){var p2=prizeSpec('gold-fish','#f0b429',14);p2.pop=1;won.push(p2);A.add(p2.pts);if(A.hud)A.hud();}
      paw.x=CHUTE.x+CHUTE.w/2;paw.y=CLAW_IDLE;paw.open=1;
      phase='celebrate';phaseT=0.2;banner=1;door=1;
      fx=[];addFx('confetti',W/2,BOX.y+80,22);addFx('sparkle',CHUTE.x+CHUTE.w/2,CHUTE.y,12);
      held=null;msg='';msgT=0;
    }
    return stateLike();
  }
};
function stateLike(){return window.__kittyClaw.state();}
})();
