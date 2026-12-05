/* Jetpack Kitty: drawing, input, sound, cards, and saved best scores. Rules live in model.js. */
(function(){
'use strict';
var M=window.JetpackModel, A=window.JK_ATLAS;
var W=M.W, H=M.H;
var KEY='kittyarcade-jetpack-kitty-v1';
var SKY='#a8dcf7';
var OL='#3b2a20';
var TOWN_Y=(window.JK_ART_META&&JK_ART_META.townY)||348;
var REDUCED=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var params=new URLSearchParams(location.search);
var SEED=params.has('seed')?(parseInt(params.get('seed'),10)||1):null;

var $=function(id){return document.getElementById(id);};
var canvas=$('game'), ctx=canvas.getContext('2d');
ctx.imageSmoothingEnabled=false;
var stage=$('stage'), board=$('board');
var cards={start:$('startCard'),pause:$('pauseCard'),end:$('endCard')};

/* ---------- saved data: only our own key ---------- */
function loadSave(){
  var d={version:1,best:{kids:0,grown:0},grown:false,wins:0};
  try{
    var raw=localStorage.getItem(KEY);
    if(raw&&raw.length<600){
      var v=JSON.parse(raw);
      if(v&&typeof v==='object'&&(!v.version||v.version===1)){
        var n=function(x){x=Math.floor(Number(x));return isFinite(x)&&x>0?Math.min(x,999999):0;};
        if(v.best){d.best.kids=n(v.best.kids);d.best.grown=n(v.best.grown);}
        d.grown=v.grown===true;d.wins=n(v.wins);
      }
    }
  }catch(e){}
  return d;
}
var save=loadSave();
function writeSave(){try{localStorage.setItem(KEY,JSON.stringify(save));}catch(e){}}

/* ---------- art ---------- */
var img=new Image(), ready=false;
img.onload=function(){ready=true;setupSprites();};
img.src='art/sprites.png';
var tinted={};
function tint(color){
  if(tinted[color])return tinted[color];
  var c=document.createElement('canvas');c.width=img.width;c.height=img.height;
  var x=c.getContext('2d');x.drawImage(img,0,0);x.globalCompositeOperation='source-in';x.fillStyle=color;x.fillRect(0,0,c.width,c.height);
  return (tinted[color]=c);
}
function spr(name,dx,dy,src){
  var r=A[name];if(!r)return;
  ctx.drawImage(src||img,r[0],r[1],r[2],r[3],Math.round(dx),Math.round(dy),r[2],r[3]);
}
function sprPart(name,sx,sy,sw,sh,dx,dy){
  var r=A[name];ctx.drawImage(img,r[0]+sx,r[1]+sy,sw,sh,Math.round(dx),Math.round(dy),sw,sh);
}
var GLYPH={'/':'slash',':':'colon','!':'bang','+':'plus'};
function textWidth(s,scale){return s.length*8*(scale||1);}
function text(s,x,y,scale,color,outline){
  scale=scale||1;
  var src=tint(color||'#ffffff'), osrc=outline?tint(outline):null;
  for(var i=0;i<s.length;i++){
    var ch=s[i];if(ch===' ')continue;
    var r=A['g_'+(GLYPH[ch]||ch)];if(!r)continue;
    var gx=Math.round(x+i*8*scale), gy=Math.round(y);
    if(osrc){
      for(var oy=-1;oy<=1;oy++)for(var ox=-1;ox<=1;ox++){if(!ox&&!oy)continue;
        ctx.drawImage(osrc,r[0],r[1],8,8,gx+ox*scale,gy+oy*scale,8*scale,8*scale);}
    }
    ctx.drawImage(src,r[0],r[1],8,8,gx,gy,8*scale,8*scale);
  }
}
function plaque(x,y,w,h,fill){
  ctx.fillStyle=OL;ctx.fillRect(x,y,w,h);
  ctx.fillStyle=fill;ctx.fillRect(x+1,y+1,w-2,h-2);
  ctx.fillStyle='rgba(0,0,0,.10)';ctx.fillRect(x+1,y+h-4,w-2,3);
}

/* CSS sprites on the cards */
function setupSprites(){
  function css(el,name,scale){
    var r=A[name];if(!el||!r)return;
    el.style.width=(r[2]*scale)+'px';el.style.height=(r[3]*scale)+'px';
    el.style.backgroundSize=(img.width*scale)+'px '+(img.height*scale)+'px';
    el.style.backgroundPosition=(-r[0]*scale)+'px '+(-r[1]*scale)+'px';
  }
  var small=innerHeight<640;
  document.querySelectorAll('.kitty-front').forEach(function(el){css(el,'kitty_front',small?(innerWidth>600?1.7:1.5):2);});
  document.querySelectorAll('.bed-art').forEach(function(el){css(el,'bed',1);});
  document.querySelectorAll('.fish-art').forEach(function(el){css(el,'fish',2);});
  setupSprites.css=css;
}

/* ---------- sound: tiny chiptunes, silent when the arcade is muted ---------- */
var actx=null, master=null;
function audio(){
  if(window.KittySFX&&KittySFX.isMuted())return null;
  if(!actx){
    var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;
    try{actx=new AC();master=actx.createGain();master.gain.value=0.22;master.connect(actx.destination);}catch(e){actx=null;return null;}
  }
  if(actx.state==='suspended'&&actx.resume)actx.resume().catch(function(){});
  return actx;
}
function note(f,at,dur,type,vol,f2){
  var c=audio();if(!c)return;
  var t=c.currentTime+(at||0),o=c.createOscillator(),g=c.createGain();
  o.type=type||'square';o.frequency.setValueAtTime(f,t);
  if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dur);
  g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol||0.12,t+0.008);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  o.connect(g);g.connect(master);o.start(t);o.stop(t+dur+0.03);
}
var SND={
  boost:function(){note(240,0,0.09,'square',0.05,480);note(120,0,0.08,'triangle',0.05,90);},
  pass:function(){note(1320,0,0.05,'square',0.03);},
  fish:function(){note(988,0,0.07,'square',0.07);note(1319,0.07,0.1,'square',0.07);},
  bump:function(){note(330,0,0.2,'square',0.09,110);note(80,0,0.18,'triangle',0.12,50);},
  over:function(){[392,330,262].forEach(function(f,i){note(f,i*0.14,0.16,'square',0.07);});},
  win:function(){[523,659,784,1047,784,1047].forEach(function(f,i){note(f,i*0.11,0.14,'square',0.07);});}
};
function sfx(n){try{if(SND[n])SND[n]();}catch(e){}}
if(window.KittySFX&&KittySFX.onChange)KittySFX.onChange(function(m){if(m&&actx&&actx.suspend)actx.suspend().catch(function(){});});

/* ---------- game state ---------- */
var game=null, mode='goal', paused=false, showingCard='start', fx=[], newBest=false, lastStatus='';
var acc=0, lastT=0;
var STEP=1/120;

function status(msg){if(msg!==lastStatus){lastStatus=msg;$('liveStatus').textContent=msg;}}

function newGame(m){
  mode=m||mode;
  game=M.create({mode:mode,grown:save.grown,seed:SEED==null?undefined:SEED});
  paused=false;fx=[];newBest=false;
  hideCards();
  $('readyTip').hidden=false;
  status('Get ready. Tap to fly.');
  pauseCtl.refresh();
}
function hideCards(){for(var k in cards)cards[k].hidden=true;showingCard=null;}
function showCard(name){
  hideCards();cards[name].hidden=false;showingCard=name;
  $('readyTip').hidden=true;
  var first=cards[name].querySelector('button');
  setTimeout(function(){if(first)first.focus({preventScroll:true});},30);
  pauseCtl.refresh();
}
function playing(){return !!game&&!showingCard&&(game.state.phase==='ready'||game.state.phase==='flying'||game.state.phase==='landing'||game.state.phase==='crashing');}

function updateStartCard(){
  var b=save.grown?save.best.grown:save.best.kids;
  $('bestLine').textContent=b>0?('How far can you fly? Best: '+b):'How far can you fly?';
  $('grownToggle').setAttribute('aria-pressed',save.grown?'true':'false');
  document.querySelector('.card .note').textContent=save.grown?'Tap, click, or press Space to fly. One bump ends the flight.':'Tap, click, or press Space to fly. Kitty has 3 hearts.';
}
function toStart(){game=null;paused=false;updateStartCard();showCard('start');status('Choose a way to play.');}

function boost(){
  if(!game||paused||showingCard)return;
  var ev=game.boost();
  $('readyTip').hidden=true;
  handle(ev);
}

function handle(ev){
  for(var i=0;i<ev.length;i++){
    var e=ev[i], k=game.state.kitty;
    switch(e.type){
      case 'boost':sfx('boost');break;
      case 'pass':sfx('pass');
        if(game.state.mode==='goal')status('Gap '+e.passed+' of 15');
        if(game.state.mode==='endless'&&e.passed>=20&&window.KittyStickers)KittyStickers.award('jetpack-twenty');
        break;
      case 'fish':sfx('fish');fx.push({kind:'plus',x:k.x+10,y:k.y-26,t:0});status('Yum! A fish treat.');break;
      case 'bump':sfx('bump');fx.push({kind:'stars',x:k.x+16,y:k.y-10,t:0});
        status(e.hearts>0?('Bump! '+e.hearts+(e.hearts===1?' heart':' hearts')+' left.'):'Bump!');break;
      case 'land':status('Landing in the cozy bed.');pauseCtl.refresh();break;
      case 'win':pauseCtl.refresh();setTimeout(function(){if(game&&game.state.phase==='won'&&!showingCard)finish(true);},900);break;
      case 'over':finish(false);break;
    }
  }
}

function finish(won){
  var s=game.state;
  var key=s.grown?'grown':'kids';
  var best=save.best[key];
  if(s.mode==='endless'&&s.score>best){save.best[key]=s.score;best=s.score;newBest=true;writeSave();}
  if(won){save.wins=Math.min(999999,save.wins+1);writeSave();}
  $('endKicker').textContent=won?'YOU DID IT':(newBest?'NEW BEST':'NICE FLYING');
  $('endTitle').textContent=won?'Cozy landing!':(s.mode==='endless'?(newBest?'New best!':'What a flight!'):'Bonk! So close.');
  $('endText').textContent=won?('Kitty flew through all 15 gaps and snuggled into the cozy bed'+(s.fish?(' with '+s.fish+(s.fish===1?' fish treat.':' fish treats.')):'.'))
    :(s.mode==='goal'?('Kitty flew through '+s.passed+' of 15 gaps. Try again!'):('Kitty flew through '+s.passed+(s.passed===1?' gap.':' gaps.')));
  $('endScore').textContent=s.mode==='endless'?s.score:s.passed;
  $('endScoreLabel').textContent=s.mode==='endless'?'SCORE':'GAPS';
  $('endFish').textContent=s.fish;
  $('endBestBox').hidden=s.mode!=='endless';
  $('endBest').textContent=best;
  $('againBtn').textContent=won?'Fly again':'Try again';
  $('otherBtn').textContent=s.mode==='goal'?'Try Endless sky':'Try Fly to bed';
  drawEndArt(won);
  if(won){sfx('win');if(window.KittyStickers)KittyStickers.award('jetpack-goal');}
  else sfx('over');
  showCard('end');
  status($('endTitle').textContent+' '+$('endText').textContent);
}

function drawEndArt(won){
  var c=$('endArt'),x=c.getContext('2d');x.imageSmoothingEnabled=false;x.clearRect(0,0,c.width,c.height);
  function d(name,dx,dy,sy,sh){var r=A[name];sy=sy||0;sh=sh||r[3];x.drawImage(img,r[0],r[1]+sy,r[2],sh,dx,dy+sy,r[2],sh);}
  if(won){d('bed',7,26);d('kitty_front',4,-6,0,50);d('bed',7,26,14,24);}
  else d('kitty_bump',4,0);
}

/* ---------- pause ---------- */
var pauseCtl=KittyUI.bindPause({
  button:$('pause'),hideWhenIdle:true,
  isPlaying:function(){return playing()||paused;},
  isPaused:function(){return paused;},
  pause:function(){if(!game)return;paused=true;cards.pause.hidden=false;showingCard='pause';$('readyTip').hidden=true;status('Paused.');setTimeout(function(){$('resumeBtn').focus({preventScroll:true});},30);},
  resume:function(){paused=false;hideCards();lastT=0;acc=0;if(game&&game.state.phase==='ready')$('readyTip').hidden=false;status('Keep flying!');}
});
$('resumeBtn').addEventListener('click',function(){pauseCtl.resume();});
$('restartBtn').addEventListener('click',function(){newGame(mode);});
$('pauseModes').addEventListener('click',toStart);
$('againBtn').addEventListener('click',function(){newGame(mode);});
$('otherBtn').addEventListener('click',function(){newGame(mode==='goal'?'endless':'goal');});
$('endModes').addEventListener('click',toStart);
document.querySelectorAll('.mode').forEach(function(b){b.addEventListener('click',function(){newGame(b.getAttribute('data-mode'));});});
$('grownToggle').addEventListener('click',function(){save.grown=!save.grown;writeSave();updateStartCard();});

/* ---------- input: tap / click / Space anywhere on the play area ---------- */
stage.addEventListener('pointerdown',function(e){
  if(e.target.closest&&e.target.closest('.card-wrap'))return;
  if(e.button!=null&&e.button>0)return;
  e.preventDefault();
  boost();
},{passive:false});
stage.addEventListener('touchmove',function(e){if(!(e.target.closest&&e.target.closest('.card-wrap')))e.preventDefault();},{passive:false});
document.addEventListener('keydown',function(e){
  if(e.key===' '||e.key==='Spacebar'||e.key==='ArrowUp'||e.key==='w'||e.key==='W'){
    if(showingCard){return;}
    e.preventDefault();
    if(!e.repeat)boost();
  }
});

/* ---------- layout: largest 9:16 board that fits ---------- */
function fit(){
  var r=stage.getBoundingClientRect();
  var s=Math.min(r.width/W,r.height/H);
  var dpr=window.devicePixelRatio||1;
  // snap to whole device pixels per art pixel when that costs little space
  var snapped=Math.floor(s*dpr)/dpr;
  if(snapped>=s*0.9&&snapped>0)s=snapped;
  board.style.width=Math.floor(W*s)+'px';board.style.height=Math.floor(H*s)+'px';
  board.style.borderRadius=Math.max(6,Math.min(18,s*8))+'px';
}
addEventListener('resize',function(){fit();if(ready)setupSprites();});
if(window.ResizeObserver)new ResizeObserver(fit).observe(stage);

/* ---------- drawing ---------- */
var CLOUDS=[{n:'cloud0',x:4,y:56,k:0.10},{n:'cloud1',x:150,y:124,k:0.16},{n:'cloud2',x:176,y:288,k:0.22}];
function drawSky(scroll){
  ctx.fillStyle=SKY;ctx.fillRect(0,0,W,H);
  spr('sun',W-98,12);
  for(var i=0;i<CLOUDS.length;i++){
    var c=CLOUDS[i],r=A[c.n],span=W+r[2]+30;
    var x=c.x-(REDUCED?0:scroll*c.k);
    x=((x+r[2])%span+span)%span-r[2];
    spr(c.n,x,c.y);
  }
}
function drawTown(scroll){
  var off=Math.floor(((REDUCED?scroll*0.5:scroll*0.5)%540+540)%540);
  spr('town',-off,TOWN_Y);spr('town',540-off,TOWN_Y);
}
function drawHang(x,gapTop){
  // platform underside sits on the gap's top edge; the yarn toy dangles into the gap
  var tail=A.hang_tail, y=gapTop-35;
  spr('hang_tail',x,y);
  for(var yy=y-8;yy>-8;yy-=8)spr('hang_shaft',x,yy);
}
function drawStand(x,gapBot,bottom){
  bottom=bottom||410;
  var head=A.stand_head, tail=A.stand_tail;
  var y=gapBot-2;
  var tailY=Math.max(y+head[3]-2,bottom-tail[3]);
  for(var yy=y+head[3]-2;yy<tailY;yy+=8)spr('stand_shaft',x,yy);
  spr('stand_tail',x,tailY);
  spr('stand_head',x,y);
}
function drawBoxes(o){
  var bh=A.box[3], step=bh-5, i, y;
  var tops=[];for(y=o.gapTop-bh,i=0;y>-bh;y-=step,i++)tops.push([y,i]);
  for(i=tops.length-1;i>=0;i--)spr('box',o.x+((tops[i][1]%2)?1:0),tops[i][0]);
  var bots=[];for(y=o.gapBot,i=0;y<420;y+=step,i++)bots.push([y,i]);
  for(i=bots.length-1;i>=0;i--)spr('box',o.x+((bots[i][1]%2)?-1:0),bots[i][0]);
}
function drawObstacle(o){
  if(o.kind==='box')drawBoxes(o);
  else{drawHang(o.x,o.gapTop);drawStand(o.x,o.gapBot);}
}
function drawFish(f,t){
  if(f.taken)return;
  var r=A.fish, bob=Math.round(Math.sin(t*3+f.bob)*2);
  spr('fish',f.x-r[2]/2,f.y-r[3]/2+bob);
  if(((t*2+f.bob)%3)<0.25){ctx.fillStyle='#fff1e8';ctx.fillRect(Math.round(f.x+r[2]/2-2),Math.round(f.y-r[3]/2-3+bob),2,2);}
}
function kittyFrame(s){
  var k=s.kitty;
  if(s.phase==='crashing'||k.bumpT>0)return 'kitty_bump';
  if(k.boostT>0)return (Math.floor(s.t/0.06)%2)?'kitty_fly2':'kitty_fly1';
  return (Math.floor(s.t/0.12)%2)?'kitty_fly3':'kitty_fly1';
}
function drawBedTree(b){
  spr('bed',b.x,b.y);
  drawStand(b.x+Math.round((b.w-A.stand_head[2])/2),b.y+b.h-6,420);
  spr('bed',b.x,b.y);
}
function drawKitty(s){
  var k=s.kitty;
  if(s.phase==='landing'&&s.phaseT>0.9||s.phase==='won'){
    var b=s.bed;
    spr('kitty_front',b.x+b.w/2-32,b.y-40);
    sprPart('bed',0,14,b.w,b.h-14,b.x,b.y+14); // front rim tucks kitty in
    return;
  }
  if(k.invuln>0&&k.bumpT<=0&&Math.floor(k.invuln*10)%2===0)return;
  var shake=(k.bumpT>0&&!REDUCED)?Math.round(Math.sin(s.t*60)*1.5):0;
  spr(kittyFrame(s),k.x-34+shake,k.y-32);
}
function drawFx(dt){
  for(var i=fx.length-1;i>=0;i--){
    var f=fx[i];f.t+=dt;
    if(f.kind==='plus'){text('+2',f.x,f.y-f.t*24,1,'#fff1e8',OL);}
    else if(f.kind==='stars'){
      ctx.fillStyle='#ffec27';
      for(var j=0;j<5;j++){var a=j*1.256+f.t*4,rr=8+f.t*20;ctx.fillRect(Math.round(f.x+Math.cos(a)*rr),Math.round(f.y+Math.sin(a)*rr*0.6),2,2);}
    }
    if(f.t>0.8)fx.splice(i,1);
  }
}
function drawHud(s){
  // Hearts (left) and goal / score (right). The board already sits inside the safe area.
  var n=s.maxHearts;
  plaque(4,4,8+n*26,30,'#fff1e8');
  for(var i=0;i<n;i++)spr(i<s.hearts?'heart':'heart_empty',8+i*26,8);
  if(s.mode==='goal'){
    var t=Math.min(s.passed,15)+'/15';
    var w=14+26+6+textWidth(t,2)+8;
    plaque(W-4-w,4,w,30,'#ab5236');
    var bi=A.bed_icon;
    ctx.drawImage(img,bi[0],bi[1],bi[2],bi[3],W-4-w+8,12,bi[2]*2,bi[3]*2);
    text(t,W-4-w+8+26+8,11,2,'#fff1e8',OL);
  }else{
    var sc=String(s.score), w2=Math.max(70,16+textWidth(sc,2)+48);
    plaque(W-4-w2,4,w2,30,'#ab5236');
    text('SCORE',W-4-w2+6,15,1,'#ffccaa');
    text(sc,W-4-w2+w2-8-textWidth(sc,2),11,2,'#fff1e8',OL);
    var best=save.best[s.grown?'grown':'kids'];
    if(best>0){var bt='BEST '+Math.max(best,s.score);plaque(W-4-textWidth(bt,1)-10,36,textWidth(bt,1)+10,14,'#fff1e8');text(bt,W-4-textWidth(bt,1)-5,39,1,OL);}
  }
  // fish treats collected
  var fw=A.fish_mini, ft='x'+s.fish;
  var px=4, py=38, pw=fw[2]+8+textWidth(ft,1)+6;
  plaque(px,py,pw,14,'#fff1e8');
  spr('fish_mini',px+4,py+4);
  text(ft,px+fw[2]+7,py+3,1,OL);
}
function render(dt){
  if(!ready)return;
  var s=game?game.state:null;
  var scroll=s?s.scroll:(performance.now()/1000)*20;
  drawSky(scroll);
  if(s){
    for(var i=0;i<s.obstacles.length;i++)drawObstacle(s.obstacles[i]);
    if(s.bed)drawBedTree(s.bed);
  }else{
    drawHang(170,150);drawStand(170,322);
  }
  drawTown(scroll);
  if(s){
    for(i=0;i<s.obstacles.length;i++)if(s.obstacles[i].fish)drawFish(s.obstacles[i].fish,s.t);
    drawKitty(s);
    drawFx(dt);
    drawHud(s);
  }else{
    spr('kitty_fly1',40,200+Math.round(Math.sin(performance.now()/300)*4));
  }
}

/* ---------- main loop: fixed steps, bounded catch-up, 60 Hz and 120 Hz behave the same ---------- */
function frame(now){
  requestAnimationFrame(frame);
  var dt=lastT?Math.min(0.1,(now-lastT)/1000):0;lastT=now;
  if(game&&!paused&&(!showingCard||showingCard==='end')){
    acc=Math.min(acc+dt,0.25);
    while(acc>=STEP){acc-=STEP;handle(game.step(STEP));}
  }
  render(paused?0:dt);
}

/* ---------- test hook for automated checks (no effect on normal play) ---------- */
function nextGap(s){
  for(var i=0;i<s.obstacles.length;i++){var o=s.obstacles[i];if(o.x+o.w>s.kitty.x-16&&o.id>=0)return (o.gapTop+o.gapBot)/2;}
  return null;
}
window.JetpackKitty={
  KEY:KEY,
  state:function(){if(!game)return {phase:'menu',card:showingCard};var s=game.state;return {phase:s.phase,mode:s.mode,grown:s.grown,hearts:s.hearts,passed:s.passed,fish:s.fish,score:s.score,y:s.kitty.y,vy:s.kitty.vy,invuln:s.kitty.invuln,card:showingCard,paused:paused,obstacles:s.obstacles.length,nextGap:nextGap(s),bed:!!s.bed};},
  start:function(m){newGame(m);},
  boost:boost,
  save:function(){return JSON.parse(JSON.stringify(save));},
  test:{
    setPassed:function(n){game._test.setPassed(n);},
    clear:function(){game._test.clear();},
    bump:function(){handle(game._test.forceBump());},
    fish:function(){var s=game.state;s.obstacles.push({x:s.kitty.x-10,w:1,kind:'box',gapTop:-2000,gapBot:2000,passed:true,id:-1,fish:{x:s.kitty.x,y:s.kitty.y,taken:false,bob:0}});},
    hover:function(on){game.state.kitty.vy=0;game.state.kitty.y=236;}
  }
};

fit();updateStartCard();showCard('start');status('Choose a way to play.');
requestAnimationFrame(frame);
})();
