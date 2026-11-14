(function(){
var W=360,H=480,A,diff='easy';
var BOX={x:22,y:52,w:316,h:318};
var FLOOR,RAIL_Y=40,CLAW_IDLE=78;
var paw,phase,phaseT,tries,won,prizes,held,msg,msgT,rng,forceGrab,forceType;

function rand(){rng=rng*1664525+1013904223&0xffffffff;return ((rng>>>0)/0xffffffff);}
function pick(a){return a[Math.floor(rand()*a.length)];}
function clamp(v,a,b){return v<a?a:v>b?b:v;}

function prizeSpec(type,color){
  var rare=type.indexOf('gold')===0;
  var pts=type==='yarn'||type==='gold-yarn'?10:type==='mouse'||type==='gold-mouse'?15:25;
  if(rare)pts=50;
  return {type:type,color:color,rare:rare,pts:pts};
}

function spawnPile(){
  prizes=[];
  var commons=[
    {type:'yarn',colors:['#ff6f9c','#5aa7e8','#3daf6a','#f0c12e','#c97bff']},
    {type:'mouse',colors:['#c8c0d8','#e0c79a','#b8b3c9']},
    {type:'fish',colors:['#f08a3a','#5aa7e8','#ff7aa2']}
  ];
  var golds=['gold-yarn','gold-mouse','gold-fish'];
  var n=12, i, triesP, p, hit, j;
  for(i=0;i<n;i++){
    var kind=i<2?golds[i%golds.length]:commons[i%commons.length].type;
    var color=kind.indexOf('gold')===0?'#f2c43a':pick(commons[(i%3)].colors);
    if(kind.indexOf('gold')===0) color='#f2c43a';
    if(kind==='yarn'||kind==='gold-yarn') color=kind==='gold-yarn'?'#f2c43a':pick(commons[0].colors);
    if(kind==='mouse'||kind==='gold-mouse') color=kind==='gold-mouse'?'#e8c04a':pick(commons[1].colors);
    if(kind==='fish'||kind==='gold-fish') color=kind==='gold-fish'?'#f0b429':pick(commons[2].colors);
    var r=kind.indexOf('yarn')>=0?16:kind.indexOf('mouse')>=0?15:17;
    triesP=0;
    do{
      p={
        x:BOX.x+28+rand()*(BOX.w-56),
        y:BOX.y+BOX.h-22-rand()*86,
        r:r, vx:0, vy:0
      };
      Object.assign(p, prizeSpec(kind,color));
      hit=false;
      for(j=0;j<prizes.length;j++){
        var o=prizes[j], dx=p.x-o.x, dy=p.y-o.y, min=p.r+o.r-6;
        if(dx*dx+dy*dy<min*min){hit=true;break;}
      }
      triesP++;
    }while(hit&&triesP<40);
    prizes.push(p);
  }
}

function settle(dt){
  var floor=BOX.y+BOX.h-16, i, j, p, o;
  for(i=0;i<prizes.length;i++){
    p=prizes[i];
    if(p===held)continue;
    p.vy+=420*dt;
    p.y+=p.vy*dt;
    p.x+=p.vx*dt;
    p.vx*=0.9;
    if(p.y+p.r>floor){p.y=floor-p.r;p.vy=0;}
    if(p.x-p.r<BOX.x+10){p.x=BOX.x+10+p.r;p.vx=Math.abs(p.vx)*0.3;}
    if(p.x+p.r>BOX.x+BOX.w-10){p.x=BOX.x+BOX.w-10-p.r;p.vx=-Math.abs(p.vx)*0.3;}
  }
  for(i=0;i<prizes.length;i++){
    p=prizes[i];if(p===held)continue;
    for(j=i+1;j<prizes.length;j++){
      o=prizes[j];if(o===held)continue;
      var dx=o.x-p.x, dy=o.y-p.y, dist=Math.sqrt(dx*dx+dy*dy)||0.001, min=p.r+o.r-4;
      if(dist<min){
        var push=(min-dist)/2, nx=dx/dist, ny=dy/dist;
        p.x-=nx*push;p.y-=ny*push;o.x+=nx*push;o.y+=ny*push;
        if(ny>0.2){o.vy=Math.min(o.vy,0);p.vy=Math.min(p.vy,20);}
      }
    }
  }
}

function reset(d){
  diff=d||'easy';
  rng=0xC1A0^((Date.now()&0xffff)<<8);
  tries=5;won=[];held=null;msg='';msgT=0;
  paw={x:W/2,y:CLAW_IDLE,open:1};
  phase='idle';phaseT=0;forceGrab=null;forceType=null;
  spawnPile();
}

function moveSpeed(){return diff==='easy'?150:180;}

function targetUnder(){
  var clawY=paw.y+22, best=null, bestD=1e9, i, p, dx, dy, d, reach;
  reach=diff==='easy'?28:20;
  for(i=0;i<prizes.length;i++){
    p=prizes[i];
    dx=p.x-paw.x;dy=p.y-clawY;
    d=Math.sqrt(dx*dx+dy*dy);
    if(d<reach+p.r && d<bestD){best=p;bestD=d;}
  }
  return best;
}

function rollGrab(p){
  if(forceGrab){
    var g=forceGrab;forceGrab=null;
    return g;
  }
  if(!p)return {ok:false,slip:false};
  var clawY=paw.y+22, dx=Math.abs(p.x-paw.x), dy=Math.abs(p.y-clawY);
  var close=1-clamp((dx+dy*0.5)/(diff==='easy'?46:34),0,1);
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
  settle(dt);
  if(phase==='idle'){
    var k=A.keys||{};
    if(k.ArrowLeft||k.a||k.A)paw.x-=moveSpeed()*dt;
    if(k.ArrowRight||k.d||k.D)paw.x+=moveSpeed()*dt;
    paw.x=clamp(paw.x,BOX.x+28,BOX.x+BOX.w-28);
    paw.y=CLAW_IDLE;
    if(k[' ']||k.ArrowDown)beginDrop();
    return;
  }
  if(phase==='down'){
    paw.y+=((diff==='easy')?230:280)*dt;
    var near=targetUnder();
    var stopY=BOX.y+BOX.h-36;
    if(near)stopY=Math.min(stopY,near.y-10);
    if(paw.y>=stopY){
      paw.y=stopY;
      phase='grab';phaseT=0.28;paw.open=0;
    }
    return;
  }
  if(phase==='grab'){
    phaseT-=dt;
    if(phaseT<=0){
      var p=targetUnder();
      if(forceType){
        for(var i=0;i<prizes.length;i++)if(prizes[i].type===forceType){p=prizes[i];break;}
        forceType=null;
      }
      var roll=rollGrab(p);
      if(roll.ok&&p){
        held=p;
        held._slip=roll.slip;
        held._slipY=BOX.y+120+rand()*70;
        phase='up';
        A.sfx('tick');
      }else{
        msg=p?'Almost!':'Missed!';
        msgT=0.9;
        A.sfx('oops');
        phase='upempty';
      }
    }
    return;
  }
  if(phase==='up'||phase==='upempty'){
    paw.y-=200*dt;
    if(held){
      held.x=paw.x;
      held.y=paw.y+26;
      held.vy=0;
      if(held._slip&&held.y<=held._slipY){
        msg='It slipped!';
        msgT=1;
        A.sfx('oops');
        held.vy=40;held.vx=(rand()-0.5)*80;
        held=null;
        phase='upempty';
      }
    }
    if(paw.y<=CLAW_IDLE){
      paw.y=CLAW_IDLE;
      if(held){
        phase='present';phaseT=0.55;
        A.sfx(held.rare?'sparkle':'good');
      }else finishTry();
    }
    return;
  }
  if(phase==='present'){
    phaseT-=dt;
    if(held){held.x=paw.x;held.y=paw.y+26;}
    if(phaseT<=0&&held){
      won.push({type:held.type,color:held.color,rare:held.rare,pts:held.pts});
      A.add(held.pts);
      awardFor(held);
      prizes=prizes.filter(function(p){return p!==held;});
      // keep the box stocked with a common toy
      if(prizes.length<10){
        var refill=prizeSpec('yarn',pick(['#ff6f9c','#5aa7e8','#3daf6a']));
        refill.x=BOX.x+30+rand()*(BOX.w-60);
        refill.y=BOX.y+80;
        refill.r=16;refill.vx=0;refill.vy=0;
        prizes.push(refill);
      }
      held=null;
      finishTry();
    }
  }
}

function yarn(c,x,y,r,col,gold){
  c.save();c.translate(x,y);
  c.fillStyle=gold?'#f2c43a':col;
  c.strokeStyle=gold?'#a07410':'#5a3a24';
  c.lineWidth=1.4;
  c.beginPath();c.arc(0,0,r,0,7);c.fill();c.stroke();
  c.strokeStyle=gold?'#fff3b0':'#ffffffcc';
  c.lineWidth=1.3;
  c.beginPath();
  c.arc(0,0,r*0.62,-0.4,2.2);
  c.arc(0,2,r*0.45,2.4,5.1);
  c.stroke();
  c.strokeStyle=gold?'#a07410':col;
  c.globalAlpha=0.35;
  c.beginPath();c.arc(-2,-2,r*0.7,0.2,2.4);c.stroke();
  c.globalAlpha=1;
  if(gold){c.fillStyle='#ffe98a';c.beginPath();c.arc(-r*0.3,-r*0.35,2.2,0,7);c.fill();}
  // loose string
  c.strokeStyle=gold?'#d9a028':col;c.lineWidth=1.6;
  c.beginPath();c.moveTo(r*0.7,r*0.2);c.quadraticCurveTo(r+6,r+4,r+2,r+8);c.stroke();
  c.restore();
}

function mouseToy(c,x,y,r,col,gold){
  c.save();c.translate(x,y);c.scale(r/15,r/15);
  c.fillStyle=gold?'#f2c43a':col;
  c.strokeStyle=gold?'#a07410':'#5a4a70';
  c.lineWidth=1.2;
  c.beginPath();c.arc(-7,-7,5.2,0,7);c.arc(7,-7,5.2,0,7);c.fill();c.stroke();
  c.fillStyle=gold?'#ffe08a':'#ffc6d6';
  c.beginPath();c.arc(-7,-7,2.8,0,7);c.arc(7,-7,2.8,0,7);c.fill();
  c.fillStyle=gold?'#f6d36a':col;
  c.beginPath();c.ellipse(0,1,11,8.5,0,0,7);c.fill();c.strokeStyle=gold?'#a07410':'#5a4a70';c.stroke();
  c.fillStyle='#2a2140';c.beginPath();c.arc(-3.5,-0.5,1.5,0,7);c.arc(3.5,-0.5,1.5,0,7);c.fill();
  c.fillStyle='#ff7aa2';c.beginPath();c.arc(0,3,1.8,0,7);c.fill();
  c.strokeStyle=gold?'#a07410':'#ffb3c8';c.lineWidth=1.6;
  c.beginPath();c.moveTo(10,2);c.quadraticCurveTo(18,-4,20,7);c.stroke();
  c.restore();
}

function fishToy(c,x,y,r,col,gold){
  c.save();c.translate(x,y);c.scale(r/16,r/16);
  c.fillStyle=gold?'#f2c43a':col;
  c.strokeStyle=gold?'#a07410':'#8a3a10';
  c.lineWidth=1.3;
  c.beginPath();c.ellipse(-1,0,12,8,0,0,7);c.fill();c.stroke();
  c.beginPath();c.moveTo(9,0);c.lineTo(17,-8);c.lineTo(17,8);c.closePath();c.fill();c.stroke();
  c.fillStyle=gold?'#ffe08a':'#ffd2a8';
  c.beginPath();c.ellipse(-2,-2,6,3, -0.3,0,7);c.fill();
  c.fillStyle='#2a2140';c.beginPath();c.arc(-6,-1,1.6,0,7);c.fill();
  c.fillStyle='#fff';c.beginPath();c.arc(-6.5,-1.5,0.6,0,7);c.fill();
  if(gold){c.fillStyle='#fff3b0';c.beginPath();c.arc(-4,-4,1.8,0,7);c.fill();}
  c.restore();
}

function drawPrize(c,p,s){
  s=s||1;
  var gold=p.rare||p.type.indexOf('gold')===0;
  if(p.type.indexOf('yarn')>=0)yarn(c,p.x,p.y,p.r*s,p.color,gold);
  else if(p.type.indexOf('mouse')>=0)mouseToy(c,p.x,p.y,p.r*s,p.color,gold);
  else fishToy(c,p.x,p.y,p.r*s,p.color,gold);
}

function drawPaw(c,x,y,open){
  c.save();c.translate(x,y);
  // rod
  c.strokeStyle='#c5c0d8';c.lineWidth=6;c.lineCap='round';
  c.beginPath();c.moveTo(0,RAIL_Y-y);c.lineTo(0,-8);c.stroke();
  c.strokeStyle='#8a84a8';c.lineWidth=2;
  c.beginPath();c.moveTo(-3,RAIL_Y-y);c.lineTo(-3,-8);c.stroke();
  // metal wrist
  c.fillStyle='#d9d4ea';c.strokeStyle='#6e6890';c.lineWidth=1.2;
  KRR(c,-8,-10,16,12,4);c.fill();c.stroke();
  var spread=open?1:0.45;
  c.fillStyle='#f6a04d';c.strokeStyle='#5a3a24';c.lineWidth=1.4;
  // toes
  var toes=[-18,-7,7,18];
  toes.forEach(function(tx,i){
    c.beginPath();
    c.ellipse(tx*spread,-6,7.2,9,0,0,7);
    c.fill();c.stroke();
    c.fillStyle='#ffb3c8';
    c.beginPath();c.ellipse(tx*spread,-4,3.2,3.6,0,0,7);c.fill();
    c.fillStyle='#f6a04d';
  });
  // palm
  c.beginPath();c.ellipse(0,10,16,13,0,0,7);c.fill();c.stroke();
  c.fillStyle='#ffb3c8';
  c.beginPath();c.ellipse(0,12,7,6,0,0,7);c.fill();
  c.restore();
}

function draw(c){
  // room
  var g=c.createLinearGradient(0,0,0,H);
  g.addColorStop(0,'#f7e7c8');g.addColorStop(0.45,'#f3d7b0');g.addColorStop(1,'#e8c89a');
  c.fillStyle=g;c.fillRect(0,0,W,H);
  // wallpaper dots
  c.fillStyle='#efd4a855';
  for(var i=0;i<40;i++)c.beginPath(),c.arc((i*73)%W,20+(i*47)%120,3,0,7),c.fill();

  // cabinet wood
  c.fillStyle='#8a5a32';
  KRR(c,8,28,W-16,H-40,16);c.fill();
  c.fillStyle='#6b3f18';
  KRR(c,12,32,W-24,H-48,14);c.fill();

  // glass opening
  var bx=BOX.x,by=BOX.y,bw=BOX.w,bh=BOX.h;
  var glass=c.createLinearGradient(bx,by,bx,by+bh);
  glass.addColorStop(0,'#d7f0ff');glass.addColorStop(1,'#b7d8f0');
  c.fillStyle=glass;
  KRR(c,bx,by,bw,bh,10);c.fill();
  // interior
  c.fillStyle='#9ad0ea';
  KRR(c,bx+6,by+8,bw-12,bh-16,8);c.fill();
  c.fillStyle='#7bb3c9';
  c.fillRect(bx+8,by+bh-28,bw-16,20);
  // floor cushion
  c.fillStyle='#e7d3b0';
  c.beginPath();c.ellipse(W/2,by+bh-14,bw/2-18,12,0,0,7);c.fill();

  // rail
  c.fillStyle='#d0cbe4';
  KRR(c,bx+8,RAIL_Y-6,bw-16,10,4);c.fill();
  c.fillStyle='#9a93b6';
  c.fillRect(bx+12,RAIL_Y-2,bw-24,3);

  // prizes in box, back to front
  var list=prizes.slice().sort(function(a,b){return a.y-b.y;});
  list.forEach(function(p){if(p!==held)drawPrize(c,p);});

  // glass shine
  c.fillStyle='#ffffff33';
  c.beginPath();c.moveTo(bx+14,by+14);c.lineTo(bx+70,by+14);c.lineTo(bx+36,by+bh-20);c.lineTo(bx+14,by+bh-40);c.closePath();c.fill();
  c.strokeStyle='#ffffff88';c.lineWidth=3;
  KRR(c,bx+3,by+3,bw-6,bh-6,9);c.stroke();

  drawPaw(c,paw.x,paw.y,paw.open>0.5);
  if(held)drawPrize(c,held);

  // prize shelf
  var shelfY=by+bh+18;
  c.fillStyle='#c48a4a';
  KRR(c,18,shelfY,W-36,54,8);c.fill();
  c.fillStyle='#e0b06a';
  c.fillRect(22,shelfY+6,W-44,8);
  c.fillStyle='#fff8e8';
  c.font='bold 11px ui-rounded,system-ui';
  c.textAlign='left';
  c.fillText('Your prizes',24,shelfY-4);
  won.forEach(function(p,i){
    drawPrize(c,{x:40+i*38,y:shelfY+32,r:12,type:p.type,color:p.color,rare:p.rare},0.85);
  });
  for(i=won.length;i<5;i++){
    c.strokeStyle='#ffffff55';c.lineWidth=1.2;
    c.beginPath();c.arc(40+i*38,shelfY+32,11,0,7);c.stroke();
  }

  if(A.state==='play'&&msgT>0){
    c.fillStyle='#2c294d';c.globalAlpha=Math.min(1,msgT*3);
    c.font='bold 20px ui-rounded,system-ui';c.textAlign='center';
    c.fillText(msg,W/2,by+40);
    c.globalAlpha=1;
  }
}

A=new Arcade({
  id:'claw',title:'Kitty Claw',w:W,h:H,legacyOpt:'normal',
  options:[{label:'Easy',value:'easy'},{label:'Normal',value:'normal'}],
  help:'Move the big kitty paw over a toy, then press Drop. Sometimes a toy slips, just like a real claw machine. Easy is more forgiving. You get 5 tries each round, and the prizes you keep line up on the shelf. Golden toys are rare and worth more.',
  reset:reset,update:update,draw:draw,
  info:function(){return (diff==='easy'?'Easy':'Normal')+' · Tries <b>'+tries+'</b>';},
  key:function(k){if(k===' '||k==='ArrowDown')beginDrop();}
});

window.__kittyClaw={
  start:function(opt){A.opt=opt||'easy';A.start();},
  state:function(){return {state:A.state,tries:tries,score:A.score,won:won.length,phase:phase,pawX:paw.x,pawY:paw.y,prizes:prizes.length,held:!!held,diff:diff};},
  moveTo:function(x){paw.x=clamp(x,BOX.x+28,BOX.x+BOX.w-28);},
  drop:beginDrop,
  forceGrab:function(ok,slip){forceGrab={ok:!!ok,slip:!!slip};},
  forcePrize:function(type){forceType=type;},
  placePrize:function(type,x,y){
    var color=type.indexOf('gold')===0?'#f2c43a':'#ff6f9c';
    var p=prizeSpec(type,color);
    p.x=x;p.y=y;p.r=16;p.vx=0;p.vy=0;
    prizes.push(p);
    return p;
  },
  winPrize:function(type){
    var color=type.indexOf('gold')===0?'#f2c43a':'#5aa7e8';
    var p=prizeSpec(type,color);
    won.push(p);A.add(p.pts);awardFor(p);
    if(A.hud)A.hud();
    return p;
  },
  endRound:function(){tries=0;A.over(won.length?'You won '+won.length+' prizes!':'The toys slipped away this time.');},
  types:function(){return prizes.map(function(p){return p.type;});},
  bestKey:function(){return 'kittyClassic_claw_best_'+(A.opt||diff);}
};
})();
