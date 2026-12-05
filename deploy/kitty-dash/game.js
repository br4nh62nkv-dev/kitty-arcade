/* Kitty Dash: a cat-themed endless runner (in the spirit of the offline dinosaur game).
   Logical canvas: 480 wide (wider on very wide screens), 222 to 380 tall, drawn with crisp pixels.
   Saved data: kittyarcade-kitty-dash-v1 (best scores, wins, grown-up toggle). */
(function(){
'use strict';
var ART=window.KITTY_DASH_ART, F=ART.frames;
var KEY='kittyarcade-kitty-dash-v1';
var $=function(id){return document.getElementById(id);};
var stage=$('stage'), canvas=$('game'), ctx=canvas.getContext('2d');
var sheet=new Image(); sheet.src='art/sheet.png';

/* ---------- Tuning (ages 6 to 8) ---------- */
var T={
  startSpeed:144,          // logical px per second; obstacles appear about 2.5 s before they reach kitty
  goalEndSpeed:176,
  goalSeconds:70,
  endlessAccel:2.0,        // px/s gained each second in Endless
  endlessMax:280,
  gravity:608, jumpV:304,  // tap jump: about 76 px high, a full second in the air
  holdGravity:0.5, holdMax:0.22, fastFall:3,
  kittyX:44,
  invincible:1.6, bumpTime:0.45,
  fishPoints:25
};
var GOAL_DIST=T.goalSeconds*(T.startSpeed+T.goalEndSpeed)/2;

/* ---------- Saved data ---------- */
function loadSave(){
  var d=null;try{d=JSON.parse(localStorage.getItem(KEY));}catch(e){}
  if(!d||typeof d!=='object')d={};
  d.v=1;d.best=d.best&&typeof d.best==='object'?d.best:{};
  ['goal','goalGrown','endless','endlessGrown'].forEach(function(k){d.best[k]=Math.max(0,Math.floor(+d.best[k]||0));});
  d.wins=Math.max(0,Math.floor(+d.wins||0));d.grownUp=!!d.grownUp;
  return d;
}
var save=loadSave();
function writeSave(){try{localStorage.setItem(KEY,JSON.stringify(save));}catch(e){}}

/* ---------- Chiptune sounds (respect the arcade mute) ---------- */
var AC=null,master=null;
function muted(){return window.KittySFX?KittySFX.isMuted():false;}
function audio(){
  if(AC)return AC;var C=window.AudioContext||window.webkitAudioContext;if(!C)return null;
  try{AC=new C();master=AC.createGain();master.gain.value=0.18;master.connect(AC.destination);}catch(e){AC=null;}
  return AC;
}
function unlockAudio(){var c=audio();if(c&&c.state==='suspended'&&c.resume)c.resume().catch(function(){});}
function blip(type,f1,f2,dur,at,vol){
  var c=AC;if(!c)return;var t=c.currentTime+(at||0),o=c.createOscillator(),g=c.createGain();
  o.type=type;o.frequency.setValueAtTime(f1,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dur);
  g.gain.setValueAtTime(vol||0.5,t);g.gain.exponentialRampToValueAtTime(0.001,t+dur);
  o.connect(g);g.connect(master);o.start(t);o.stop(t+dur+0.02);
}
var SOUND={
  jump:function(){blip('square',392,784,0.12,0,0.35);},
  treat:function(){blip('square',988,0,0.07,0,0.3);blip('square',1319,0,0.12,0.07,0.3);},
  bump:function(){blip('square',220,90,0.22,0,0.45);blip('triangle',140,60,0.25,0.02,0.5);},
  win:function(){[523,659,784,1047].forEach(function(f,i){blip('square',f,0,0.12,i*0.11,0.3);});blip('triangle',1047,0,0.5,0.46,0.4);blip('square',1568,0,0.4,0.5,0.15);},
  over:function(){[392,330,262].forEach(function(f,i){blip('square',f,0,0.16,i*0.15,0.3);});},
  step:function(){blip('triangle',660,0,0.05,0,0.2);}
};
function sfx(n){if(muted())return;var c=audio();if(!c)return;if(c.state==='suspended'&&c.resume)c.resume().catch(function(){});try{SOUND[n]();}catch(e){}}

/* ---------- Layout ---------- */
var W=480,H=222,K=1,cssScale=1,BTN=44,safe={l:0,r:0,t:0,b:0};
var probe=document.createElement('div');probe.id='dashSafeProbe';
probe.style.cssText='position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)';
document.body.appendChild(probe);
function layout(){
  var vw=window.innerWidth||document.documentElement.clientWidth, vh=window.innerHeight||document.documentElement.clientHeight;
  var cs=getComputedStyle(probe);
  var sl=parseFloat(cs.paddingLeft)||0,sr=parseFloat(cs.paddingRight)||0,st=parseFloat(cs.paddingTop)||0,sb=parseFloat(cs.paddingBottom)||0;
  // Width-first: 480 logical wide; height follows the screen (222 to 380).
  var scale=vw/480, h=vh/scale, w=480;
  if(h<222){ // very wide screen: grow the width instead (up to 640), then pillarbox
    scale=vh/222;h=222;w=Math.min(640,vw/scale);
  }
  if(h>380)h=380; // tall/portrait: letterbox
  W=Math.round(w);H=Math.round(h);cssScale=scale;
  BTN=Math.max(44,Math.min(96,Math.round(25*scale)));stage.style.setProperty('--btn',BTN+'px');
  var cw=W*scale, ch=H*scale;
  stage.style.width=cw+'px';stage.style.height=ch+'px';
  var left=(vw-cw)/2, top=(vh-ch)/2;
  stage.style.setProperty('--stage-left',left+'px');stage.style.setProperty('--stage-top',top+'px');
  var dpr=window.devicePixelRatio||1;
  K=Math.max(1,Math.ceil(scale*dpr-0.01));
  canvas.width=W*K;canvas.height=H*K;
  ctx.imageSmoothingEnabled=false;
  safe.l=Math.max(0,sl-left)/scale;safe.r=Math.max(0,sr-left)/scale;safe.t=Math.max(0,st-top)/scale;safe.b=Math.max(0,sb-top)/scale;
  portraitCheck(vw,vh);
  draw();
}
function groundY(){return H-34;}
/* Run animation speed: the paws push the ground back, so the cycle rate follows the ground speed. */
function gallopRate(speed){return 1.4+speed/120;} // cycles per second (about 2.6 at the start, 3.7 flat out)
var GALLOP_FRAMES=8;
/* Backyard (house, fence, trees) scrolls slower than the path in front of it. */
var BACK_RATE=0.55,SLOT=300;
function hash01(i){i=Math.imul(i^61,0x9e3779b1);i^=i>>>15;i=Math.imul(i,0x85ebca6b);i^=i>>>13;i=Math.imul(i,0xc2b2ae35);i^=i>>>16;return (i>>>0)/4294967296;}
/* Deterministic scenery: each slot of the backyard holds a tree, a house or nothing. Never mirrored as a whole. */
function slotItem(i){
  if(i<0)return null;
  if(i===0)return {type:'tree',flip:false,off:16};
  if(i===1)return null;
  if(i===2)return {type:'house',off:30};
  var r=hash01(i*7+3),r2=hash01(i*13+5),prev=slotItem(i-1);
  if(r<0.46)return {type:'tree',flip:r2>0.5,off:Math.floor(hash01(i*17+1)*150)};
  if(r<0.66&&!(prev&&prev.type==='house'))return {type:'house',off:Math.floor(hash01(i*19+2)*70)};
  return null;
}

/* ---------- Game state ---------- */
var S={
  phase:'menu', // menu | ready | play | paused | over | won
  mode:'goal', grown:save.grownUp,
  t:0, dist:0, speed:T.startSpeed, score:0, fish:0, bumps:0,
  hearts:3, maxHearts:3,
  k:{y:0,vy:0,air:false,duck:false,holding:false,holdT:0,bumpT:0,invT:0,anim:0,cyc:0,landT:0,takeT:0},
  obs:[], treats:[], pops:[], nextSpawn:0, bowl:null,
  backX:0, groundX:0, cloudX:0, shake:0, nightAwarded:false, endT:0
};
var duckKeys=0,duckBtnDown=false,duckSwipe=false,raf=0,lastTs=0;

function resetRun(mode){
  S.mode=mode||S.mode;S.grown=!!$('grownUp').checked;
  S.t=0;S.dist=0;S.speed=T.startSpeed;S.score=0;S.fish=0;S.bumps=0;
  S.maxHearts=S.grown?1:3;S.hearts=S.maxHearts;
  S.k={y:0,vy:0,air:false,duck:false,holding:false,holdT:0,bumpT:0,invT:0,anim:0,cyc:0,landT:0,takeT:0};
  S.obs=[];S.treats=[];S.pops=[];S.bowl=null;S.nextSpawn=T.startSpeed*2.2;S.nightAwarded=false;S.endT=0;S.shake=0;
  duckKeys=0;duckBtnDown=false;duckSwipe=false;
}

/* ---------- Obstacles ---------- */
// Hitboxes are generous in kitty's favor: smaller than the drawings.
var KINDS={
  cucumber:{f:'cucumber',hit:{x:18,w:44,top:12},bottom:6,needs:'jump'},
  puddle:{f:'puddle',hit:{x:14,w:36,top:6},bottom:8,needs:'jump'},
  gnome:{f:'gnome',hit:{x:10,w:18,top:34},bottom:3,needs:'jump'},
  bird:{f:'bird',hit:{x:8,w:38},air:44,needs:'duck'}
};
function difficulty(){
  if(S.mode==='goal')return Math.min(0.35,S.dist/GOAL_DIST*0.35);
  return Math.min(1,S.t/120);
}
function pickKind(){
  var d=difficulty(),r=Math.random(),birdOk=S.t>8;
  var w=[['cucumber',30],['puddle',24],['gnome',20+d*10],['bird',birdOk?22+d*8:0]];
  var tot=0;w.forEach(function(x){tot+=x[1];});r*=tot;
  for(var i=0;i<w.length;i++){if((r-=w[i][1])<0)return w[i][0];}
  return 'cucumber';
}
function spawnObstacle(kind,x){
  var k=KINDS[kind],fr=F[k.f];
  S.obs.push({kind:kind,x:x==null?W+8:x,w:fr.w,h:fr.h,hit:false,passed:false,bob:Math.random()*6});
}
function spawnTreat(x,high){S.treats.push({x:x,high:!!high,got:false,bob:Math.random()*6});}
function scheduleNext(){
  var d=difficulty();
  var gmin=1.75-0.55*d, gmax=2.7-0.8*d; // seconds of travel between obstacles
  var gap=(gmin+Math.random()*(gmax-gmin))*S.speed;
  S.nextSpawn=gap;
  // A fish treat in the middle of most gaps: sometimes low (just run into it), sometimes high (jump for it).
  if(Math.random()<0.6)spawnTreat(W+8+gap*0.5,Math.random()<0.45);
}

/* ---------- Kitty controls ---------- */
function jumpPress(){
  if(S.phase==='ready'){begin();return;}
  if(S.phase!=='play')return;
  var k=S.k;k.holding=true;
  if(!k.air&&k.bumpT<=0){k.air=true;k.takeT=0.07;k.landT=0;k.vy=T.jumpV;k.holdT=0;k.duck=false;sfx('jump');}
}
function jumpRelease(){S.k.holding=false;}
function ducking(){return duckKeys>0||duckBtnDown||duckSwipe;}

/* ---------- Main loop ---------- */
function step(dt){
  if(S.phase!=='play'&&S.phase!=='won'&&S.phase!=='over')return;
  var k=S.k;
  if(S.phase==='over'){ // world rests; kitty settles
    k.bumpT=Math.max(0,k.bumpT-dt);
    if(k.air){k.vy-=T.gravity*dt;k.y+=k.vy*dt;if(k.y<=0){k.y=0;k.vy=0;k.air=false;}}
    return;
  }
  if(S.phase==='won'){
    S.endT+=dt;k.anim+=dt*6;
    if(k.air){k.vy-=T.gravity*dt;k.y+=k.vy*dt;if(k.y<=0){k.y=0;k.vy=0;k.air=false;}}
    return;
  }
  S.t+=dt;
  // Speed
  var target;
  if(S.mode==='goal')target=T.startSpeed+(T.goalEndSpeed-T.startSpeed)*Math.min(1,S.dist/GOAL_DIST);
  else target=Math.min(T.endlessMax,T.startSpeed+T.endlessAccel*S.t);
  if(k.bumpT>0)target*=0.6;
  S.speed+=(target-S.speed)*Math.min(1,dt*3);
  var dx=S.speed*dt;
  S.dist+=dx;
  S.backX+=dx*BACK_RATE;S.groundX=(S.groundX+dx)%F.ground.w;S.cloudX=(S.cloudX+dx*0.08)%(W+200);
  S.score+=dx/10;
  // Kitty physics
  var g=T.gravity;
  if(k.air){
    if(k.holding&&k.vy>0&&k.holdT<T.holdMax){g*=T.holdGravity;k.holdT+=dt;}
    if(ducking())g*=T.fastFall;
    k.vy-=g*dt;k.y+=k.vy*dt;
    if(k.y<=0){if(k.vy<-160)k.landT=0.11;k.y=0;k.vy=0;k.air=false;}
  }
  k.duck=!k.air&&ducking()&&k.bumpT<=0;
  k.cyc=(k.cyc+dt*gallopRate(S.speed))%1; // gallop cycle position 0..1, tied to how fast the yard is moving
  k.landT=Math.max(0,k.landT-dt);k.takeT=Math.max(0,k.takeT-dt);
  k.bumpT=Math.max(0,k.bumpT-dt);k.invT=Math.max(0,k.invT-dt);
  S.shake=Math.max(0,S.shake-dt);
  // Spawning
  var remaining=S.mode==='goal'?GOAL_DIST-S.dist:Infinity;
  S.nextSpawn-=dx;
  if(S.nextSpawn<=0){
    if(remaining>W+260){spawnObstacle(pickKind());scheduleNext();}
    else S.nextSpawn=1e9;
  }
  if(S.mode==='goal'&&!S.bowl&&remaining<W+40){S.bowl={x:T.kittyX+60+remaining};}
  // Move things
  var i,o;
  for(i=0;i<S.obs.length;i++){o=S.obs[i];o.x-=dx;}
  for(i=0;i<S.treats.length;i++){S.treats[i].x-=dx;}
  if(S.bowl)S.bowl.x-=dx;
  S.obs=S.obs.filter(function(o){return o.x+o.w>-20;});
  S.treats=S.treats.filter(function(t){return t.x>-60&&!t.gone;});
  S.pops=S.pops.filter(function(p){p.t+=dt;return p.t<0.9;});
  // Collisions
  var kb=kittyBox(),gy=groundY();
  for(i=0;i<S.obs.length;i++){
    o=S.obs[i];if(o.hit)continue;
    var b=obstacleBox(o,gy);
    if(overlap(kb,b)){
      o.hit=true;
      if(k.invT<=0)bump();
    }
  }
  for(i=0;i<S.treats.length;i++){
    var t=S.treats[i];if(t.got)continue;
    if(overlap(kb,treatBox(t,gy))){t.got=true;t.gone=true;S.fish++;S.score+=T.fishPoints;S.pops.push({x:t.x+10,y:treatY(t,gy)-6,t:0});sfx('treat');
      if(S.fish>=15&&window.KittyStickers)KittyStickers.award('dash-fish');}
  }
  // Night in Endless
  if(S.mode==='endless'&&!S.nightAwarded&&skyPhase().night>0.5){S.nightAwarded=true;if(window.KittyStickers)KittyStickers.award('dash-night');}
  // Goal reached
  if(S.bowl&&S.bowl.x<=T.kittyX+40)win();
}
function kittyBox(){
  var k=S.k,gy=groundY(),x=T.kittyX;
  if(k.duck)return {l:x+16,r:x+50,t:gy-30-k.y,b:gy-k.y-2};
  return {l:x+20,r:x+46,t:gy-54-k.y,b:gy-k.y-3};
}
function obstacleBox(o,gy){
  var kd=KINDS[o.kind];
  if(kd.air){var bottom=gy-kd.air+bob(o);return {l:o.x+kd.hit.x,r:o.x+kd.hit.x+kd.hit.w,t:bottom-o.h+12,b:bottom-2};}
  var base=gy+kd.bottom;
  return {l:o.x+kd.hit.x,r:o.x+kd.hit.x+kd.hit.w,t:base-kd.hit.top,b:base};
}
function bob(o){return Math.round(Math.sin(S.t*6+o.bob)*2);}
function treatY(t,gy){return t.high?gy-74:gy-30;}
function treatBox(t,gy){var y=treatY(t,gy);return {l:t.x-4,r:t.x+F.fish.w+4,t:y-4,b:y+F.fish.h+4};}
function overlap(a,b){return a.l<b.r&&a.r>b.l&&a.t<b.b&&a.b>b.t;}

function bump(){
  var k=S.k;
  S.hearts=Math.max(0,S.hearts-1);S.bumps++;
  k.bumpT=T.bumpTime;k.invT=T.invincible;S.shake=0.3;
  sfx('bump');
  if(S.hearts<=0)gameOver();
}
function bestKey(){return S.mode+(S.grown?'Grown':'');}
function gameOver(){
  S.phase='over';S.k.bumpT=10;
  var sc=Math.floor(S.score),isBest=sc>save.best[bestKey()];
  if(isBest){save.best[bestKey()]=sc;writeSave();}
  setTimeout(function(){
    sfx('over');
    showEnd(S.mode==='goal'?'Oops, kitty needs a rest!':'What a run!',
      S.mode==='goal'?'Kitty got '+Math.round(progress()*100)+'% of the way to the food bowl. Score '+sc+'.':'Score '+sc+'. You caught '+S.fish+' fish.',
      isBest&&sc>0?'New best: '+sc+'!':'Best: '+save.best[bestKey()]);
  },650);
  pauseCtl.refresh();
}
function win(){
  S.phase='won';S.endT=0;
  var sc=Math.floor(S.score),isBest=sc>save.best[bestKey()];
  if(isBest)save.best[bestKey()]=sc;
  save.wins++;writeSave();
  sfx('win');
  if(window.KittyStickers)KittyStickers.award('dash-goal');
  setTimeout(function(){
    showEnd('Dinner time!','Kitty made it to the food bowl! Score '+sc+', with '+S.fish+' fish caught'+(S.bumps?'.':' and no bumps at all!'),
      isBest?'New best: '+sc+'!':'Best: '+save.best[bestKey()]);
  },900);
  pauseCtl.refresh();
}
function progress(){return S.mode==='goal'?Math.max(0,Math.min(1,S.dist/GOAL_DIST)):0;}

/* ---------- Day, sunset, night (Endless) ---------- */
function skyPhase(){
  if(S.mode!=='endless')return {sunset:0,night:0};
  var c=S.score%1300;
  function ramp(a,b,v){return Math.max(0,Math.min(1,(v-a)/(b-a)));}
  var sunset=ramp(450,550,c)*(1-ramp(650,720,c))+ramp(1100,1150,c)*(1-ramp(1220,1300,c));
  var night=ramp(650,720,c)*(1-ramp(1100,1180,c));
  return {sunset:sunset,night:night};
}

/* ---------- Drawing ---------- */
var STARS=[];for(var si=0;si<40;si++)STARS.push([(si*97)%640,(si*53)%150+6,si%3===0]);
function spr(name,x,y,flipAlpha){
  var f=F[name];if(!f||!sheet.complete)return;
  ctx.drawImage(sheet,f.x,f.y,f.w,f.h,Math.round(x)*K,Math.round(y)*K,f.w*K,f.h*K);
}
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x)*K,Math.round(y)*K,Math.round(w)*K,Math.round(h)*K);}
var FONT={'0':'.###.#...##..###.#.###..#.#...#.###.','1':'..#...##....#....#....#....#...###.','2':'.###.#...#....#...#...#...#...#####','3':'####.....#....#.###.....#....#####.','4':'#...##...##...######....#....#....#','5':'######....#....####.....#....#####.','6':'.###.#....#....####.#...##...#.###.','7':'#####....#...#...#...#....#....#..','8':'.###.#...##...#.###.#...##...#.###.','9':'.###.#...##...#.####....#....#.###.',
  'G':'.#####....#....#.####...##...#.###.','O':'.###.#...##...##...##...##...#.###.','A':'.###.#...##...#######...##...##...#','L':'#....#....#....#....#....#....#####','H':'#...##...##...#######...##...##...#','I':'#####..#....#....#....#....#..#####','+':'.......#....#..#####..#....#.......',' ':'...................................'};
function text(str,x,y,col,sc){
  sc=sc||1;var cx=x;
  for(var i=0;i<str.length;i++){
    var g=FONT[str[i]]||FONT[' '];
    for(var p=0;p<35;p++){if(g[p]==='#'){rect(cx+(p%5)*sc,y+Math.floor(p/5)*sc,sc,sc,col);}}
    cx+=6*sc;
  }
}
function textW(str,sc){return str.length*6*(sc||1)-(sc||1);}
function textShadow(str,x,y,col,sc){
  [[-1,0],[1,0],[0,-1],[0,1],[1,1],[-1,1],[1,-1],[-1,-1],[0,2],[1,2],[-1,2]].forEach(function(d){text(str,x+d[0],y+d[1],'#3b2a20',sc);});
  text(str,x,y,col,sc);
}
var HEART=['.##.##.','#######','#######','.#####.','..###..','...#...'];
function heart(x,y,full){
  for(var r=0;r<HEART.length;r++)for(var c=0;c<7;c++){
    if(HEART[r][c]!=='#')continue;
    rect(x+c,y+r,1,1,full?'#ff004d':'#5f574f');
  }
  if(full){rect(x+1,y+1,1,1,'#ffccaa');}
  outlineShape(HEART,x,y,'#3b2a20');
}
function outlineShape(rows,x,y,col){
  var h=rows.length,w=rows[0].length;
  function on(r,c){return r>=0&&r<h&&c>=0&&c<w&&rows[r][c]==='#';}
  for(var r=-1;r<=h;r++)for(var c=-1;c<=w;c++){
    if(on(r,c))continue;
    if(on(r-1,c)||on(r+1,c)||on(r,c-1)||on(r,c+1))rect(x+c,y+r,1,1,col);
  }
}
function lerpColor(a,b,t){
  var pa=[parseInt(a.slice(1,3),16),parseInt(a.slice(3,5),16),parseInt(a.slice(5,7),16)],pb=[parseInt(b.slice(1,3),16),parseInt(b.slice(3,5),16),parseInt(b.slice(5,7),16)];
  return '#'+pa.map(function(v,i){var n=Math.round(v+(pb[i]-v)*t);return (n<16?'0':'')+n.toString(16);}).join('');
}
var _scene=null;
function sceneCanvas(){
  if(!_scene)_scene=document.createElement('canvas');
  if(_scene.width!==W||_scene.height!==H){_scene.width=W;_scene.height=H;}
  return _scene;
}
function blitTo(c,name,x,y){var f=F[name];if(!f||!sheet.complete)return;c.drawImage(sheet,f.x,f.y,f.w,f.h,Math.round(x),Math.round(y),f.w,f.h);}
function draw(){
  if(!ctx)return;
  ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingEnabled=false;
  var sky=skyPhase(),gy=groundY();
  var shakeX=S.shake>0?Math.round(Math.sin(S.shake*80)*2):0;
  // Sky
  var skyCol=lerpColor(lerpColor('#29adff','#ff77a8',sky.sunset),'#1d2b53',sky.night);
  rect(0,0,W,H,skyCol);
  var yOff=H-250;
  // Sun (sinks at sunset) and moon/stars at night
  if(sky.night<1)spr('sun',W-176,28+Math.round(sky.sunset*40+sky.night*90));
  if(sky.night>0){ // stars and moon peek out above the treetops
    ctx.globalAlpha=sky.night;
    STARS.forEach(function(s){if(s[0]<W)rect(s[0],s[1],1,1,s[2]?'#fff1e8':'#c2c3c7');});
    // pixel moon
    var mx=W-150,my=44;
    for(var yy=-9;yy<=9;yy++)for(var xx=-9;xx<=9;xx++){var d=xx*xx+yy*yy;if(d<=81){var dd=(xx+4)*(xx+4)+(yy-2)*(yy-2);rect(mx+xx,my+yy,1,1,d>64?'#c2c3c7':(dd<26?'#ffccaa':'#fff1e8'));}}
    ctx.globalAlpha=1;
  }
  // Clouds drift slowly
  var cx1=((60-S.cloudX)%(W+200)+W+200)%(W+200)-100, cx2=((W*0.7-S.cloudX*1.3)%(W+200)+W+200)%(W+200)-100;
  ctx.globalAlpha=1-sky.night*0.6;
  spr('cloud1',cx1,14+Math.max(0,yOff*0));spr('cloud2',cx2,30);
  ctx.globalAlpha=1;
  // Backyard (house, fence, trees) and ground (grass + path). Both go through a small offscreen canvas so the
  // sunset/night tint only lands on the yard, not the sky. The path, grass and fence base are drawn as one scene.
  var sc=sceneCanvas(),sx=sc.getContext('2d');
  sx.globalCompositeOperation='source-over';sx.clearRect(0,0,W,H);
  var yd=ART.yard,yG=yOff+yd.groundTop,bx=Math.floor(S.backX),i0=Math.floor(bx/SLOT)-1,i1=Math.floor((bx+W)/SLOT)+1,si,it,ix;
  for(si=i0;si<=i1;si++){it=slotItem(si);if(it&&it.type==='house')blitTo(sx,'house',si*SLOT+it.off-bx+shakeX,yG-(yd.groundTop-yd.houseTop));}
  var fw=F.fence.w,fx0=-(bx%fw);
  for(var x=fx0;x<W;x+=fw)blitTo(sx,'fence',x+shakeX,yG-(yd.groundTop-yd.fenceTop));
  for(si=i0;si<=i1;si++){it=slotItem(si);if(it&&it.type==='tree')blitTo(sx,it.flip?'treeF':'tree',si*SLOT+it.off-bx+shakeX,yG-(yd.groundTop-yd.treeTop));}
  var gw=F.ground.w,gx0=-Math.floor(S.groundX);
  for(x=gx0;x<W;x+=gw)blitTo(sx,'ground',x+shakeX,yG-yd.tuft);
  var tintA=0,tintC='#ff6c24';
  if(sky.night>0){tintA=0.45*sky.night;tintC='#0d1638';}
  else if(sky.sunset>0){tintA=0.2*sky.sunset;}
  if(tintA>0){sx.globalCompositeOperation='source-atop';sx.globalAlpha=tintA;sx.fillStyle=tintC;sx.fillRect(0,0,W,H);sx.globalAlpha=1;sx.globalCompositeOperation='source-over';}
  ctx.drawImage(sc,0,0,W,H,0,0,W*K,H*K);
  // Bowl
  if(S.bowl)spr('bowl',S.bowl.x+shakeX,gy-F.bowl.h+8);
  // Treats
  S.treats.forEach(function(t){if(!t.got)spr('fish',t.x+shakeX,treatY(t,gy)+Math.round(Math.sin(S.t*5+t.bob)*2));});
  // Obstacles
  S.obs.forEach(function(o){
    var kd=KINDS[o.kind];
    if(kd.air)spr('bird',o.x+shakeX,gy-kd.air-o.h+bob(o));
    else spr(kd.f,o.x+shakeX,gy+kd.bottom-o.h);
  });
  // Kitty
  var k=S.k,frame;
  if(S.phase==='over'||k.bumpT>0)frame='bump';
  else if(S.phase==='won')frame=S.endT>0.3?'run1':'jump';
  else if(k.air)frame=k.takeT>0&&k.y<12?'takeoff':'jump';
  else if(k.duck)frame='duck';
  else if(S.phase==='play')frame=k.landT>0?'land':'gallop'+(1+Math.floor(k.cyc*GALLOP_FRAMES)%GALLOP_FRAMES);
  else frame='run1';
  var blink=k.invT>0&&S.phase==='play'&&Math.floor(k.invT*10)%2===0;
  if(!blink)spr(frame,T.kittyX,gy-64-Math.round(k.y));
  // Treat pops
  S.pops.forEach(function(p){textShadow('+'+T.fishPoints,Math.round(p.x),Math.round(p.y-p.t*24),'#ffec27',1);});
  drawHud();
}
function drawHud(){
  if(S.phase==='menu')return;
  var gap=BTN*0.2,btn=BTN/cssScale+6, top=Math.round(safe.t+gap/cssScale+(BTN/cssScale-7)/2);
  var left=Math.round(safe.l+gap/cssScale+btn), right=Math.round(W-safe.r-gap/cssScale-btn);
  // Hearts
  for(var i=0;i<S.maxHearts;i++)heart(left+i*10,top+1,i<S.hearts);
  var hx=left+S.maxHearts*10+6;
  // Score (right side)
  var sc=String(Math.floor(S.score)).padStart(5,'0');
  var sw=textW(sc,1);
  textShadow(sc,right-sw,top,'#ffec27',1);
  var best=save.best[bestKey()]||0;
  var rEdge=right-sw-8;
  if(S.mode==='endless'&&best>0){var bs='HI '+String(best).padStart(5,'0');var bw=textW(bs,1);textShadow(bs,rEdge-bw,top,'#fff1e8',1);rEdge-=bw+8;}
  // Goal progress bar between hearts and score
  if(S.mode==='goal'){
    var gw=textW('GOAL',1);
    var avail=rEdge-hx;
    var barW=Math.max(40,Math.min(150,avail-gw-6-F.bowlSmall.w-4));
    var total=gw+6+barW+4+F.bowlSmall.w;
    var x0=Math.round(hx+Math.max(0,(avail-total)/2));
    textShadow('GOAL',x0,top,'#fff1e8',1);
    var bx=x0+gw+6,by=top-1;
    rect(bx,by,barW,9,'#3b2a20');rect(bx+1,by+1,barW-2,7,'#fff1e8');
    var fill=Math.round((barW-4)*progress());
    if(fill>0){rect(bx+2,by+2,fill,5,'#ffa300');rect(bx+2,by+2,fill,1,'#ffec27');}
    spr('bowlSmall',bx+barW+4,by-7);
  }
}

/* ---------- Loop ---------- */
function frame(ts){
  raf=requestAnimationFrame(frame);
  var dt=lastTs?Math.min(0.05,(ts-lastTs)/1000):0;lastTs=ts;
  if(S.phase==='paused'||S.phase==='menu'||S.phase==='ready'){draw();return;}
  var n=Math.max(1,Math.ceil(dt/(1/120)));
  dt*=window.KittyDash&&KittyDash.timeScale||1;n=Math.max(1,Math.ceil(dt/(1/120)));
  for(var i=0;i<n;i++)step(dt/n);
  draw();
}

/* ---------- Cards and flow ---------- */
var cards=['startCard','readyCard','pauseCard','endCard'];
function showCard(id){cards.forEach(function(c){$(c).hidden=c!==id;});}
function updateMenu(){
  var b=save.best[S.grown?'endlessGrown':'endless'];
  $('endlessBest').textContent=b>0?'Best: '+b:'How far can you go?';
}
function toMenu(){S.phase='menu';resetRun(S.mode);showCard('startCard');$('duckBtn').hidden=true;updateMenu();pauseCtl.refresh();setTimeout(function(){$('goalBtn').focus({preventScroll:true});},0);}
function toReady(mode){
  resetRun(mode);S.phase='ready';
  $('readyTitle').textContent=mode==='goal'?'Goal run':'Endless run';
  $('readyText').textContent=mode==='goal'?'Run to the food bowl at the end of the path.'+(S.grown?' Grown-up mode: one bump and it\'s over.':' You have 3 hearts.'):'Run as far as you can. Day turns to sunset, then night.'+(S.grown?' Grown-up mode: one bump and it\'s over.':' You have 3 hearts.');
  showCard('readyCard');$('duckBtn').hidden=false;pauseCtl.refresh();
  setTimeout(function(){$('tapStart').focus({preventScroll:true});},0);
}
function begin(){
  if(S.phase!=='ready')return;
  unlockAudio();
  showCard(null);S.phase='play';lastTs=0;canvas.focus({preventScroll:true});pauseCtl.refresh();
}
function showEnd(title,txt,best){
  $('endTitle').textContent=title;$('endText').textContent=txt;$('endBest').textContent=best;
  $('otherBtn').textContent=S.mode==='goal'?'Try Endless':'Try a Goal run';
  showCard('endCard');$('duckBtn').hidden=true;
  setTimeout(function(){$('againBtn').focus({preventScroll:true});},0);
}
var pauseCtl=window.KittyUI&&KittyUI.bindPause?KittyUI.bindPause({
  button:$('pauseBtn'),hideWhenIdle:true,
  isPlaying:function(){return S.phase==='play';},
  isPaused:function(){return S.phase==='paused';},
  pause:function(){S.phase='paused';S.k.holding=false;duckKeys=0;duckBtnDown=false;duckSwipe=false;$('duckBtn').classList.remove('on');showCard('pauseCard');setTimeout(function(){$('resumeBtn').focus({preventScroll:true});},0);},
  resume:function(){S.phase='play';lastTs=0;showCard(null);canvas.focus({preventScroll:true});}
}):{refresh:function(){},pause:function(){},resume:function(){}};
window.__kaSkipPauseKey=false;

$('goalBtn').addEventListener('click',function(){toReady('goal');});
$('endlessBtn').addEventListener('click',function(){toReady('endless');});
$('grownUp').checked=save.grownUp;
$('grownUp').addEventListener('change',function(){save.grownUp=this.checked;S.grown=this.checked;writeSave();updateMenu();});
$('tapStart').addEventListener('click',function(e){e.preventDefault();begin();});
$('readyCard').addEventListener('click',function(e){if(!e.target.closest('button'))begin();});
$('resumeBtn').addEventListener('click',function(){pauseCtl.resume();});
$('restartBtn').addEventListener('click',function(){toReady(S.mode);});
$('modesBtn').addEventListener('click',toMenu);
$('againBtn').addEventListener('click',function(){toReady(S.mode);});
$('otherBtn').addEventListener('click',function(){toReady(S.mode==='goal'?'endless':'goal');});
$('endModesBtn').addEventListener('click',toMenu);

/* Touch / mouse on the play area: tap to jump (hold for higher), swipe down to duck. */
var ptr=null;
canvas.addEventListener('pointerdown',function(e){
  if(e.pointerType==='mouse'&&e.button!==0)return;
  e.preventDefault();unlockAudio();
  ptr={id:e.pointerId,y:e.clientY,x:e.clientX,swiped:false};
  try{canvas.setPointerCapture(e.pointerId);}catch(err){}
  if(S.phase==='ready'){begin();ptr.started=true;return;}
  jumpPress();
});
canvas.addEventListener('pointermove',function(e){
  if(!ptr||ptr.id!==e.pointerId||ptr.started)return;
  if(e.clientY-ptr.y>28&&!ptr.swiped){ptr.swiped=true;duckSwipe=true;S.k.holding=false;}
});
function endPtr(e){
  if(!ptr||ptr.id!==e.pointerId)return;
  if(ptr.swiped)duckSwipe=false;
  jumpRelease();ptr=null;
}
canvas.addEventListener('pointerup',endPtr);canvas.addEventListener('pointercancel',endPtr);
canvas.addEventListener('lostpointercapture',endPtr);

var duckBtn=$('duckBtn');
duckBtn.addEventListener('pointerdown',function(e){e.preventDefault();e.stopPropagation();duckBtnDown=true;duckBtn.classList.add('on');try{duckBtn.setPointerCapture(e.pointerId);}catch(err){}if(S.phase==='ready')begin();});
function duckUp(){duckBtnDown=false;duckBtn.classList.remove('on');}
duckBtn.addEventListener('pointerup',duckUp);duckBtn.addEventListener('pointercancel',duckUp);duckBtn.addEventListener('lostpointercapture',duckUp);
duckBtn.addEventListener('click',function(e){e.preventDefault();});
duckBtn.addEventListener('keydown',function(e){if(e.key===' '||e.key==='Enter')e.preventDefault();});

var JUMP_KEYS={' ':1,'Spacebar':1,'ArrowUp':1,'w':1,'W':1};
var DUCK_KEYS={'ArrowDown':1,'s':1,'S':1};
document.addEventListener('keydown',function(e){
  if(e.target&&e.target.closest&&e.target.closest('input,textarea'))return;
  var playing=S.phase==='play'||S.phase==='ready';
  if(JUMP_KEYS[e.key]){
    if(!playing)return; // let buttons on cards handle Space/Enter normally
    if(document.activeElement&&document.activeElement.tagName==='BUTTON'&&S.phase==='ready'&&document.activeElement.id!=='tapStart')return;
    e.preventDefault();if(e.repeat)return;jumpPress();
  }else if(DUCK_KEYS[e.key]){
    if(S.phase!=='play')return;
    e.preventDefault();if(e.repeat)return;duckKeys++;S.k.holding=false;
  }
});
document.addEventListener('keyup',function(e){
  if(JUMP_KEYS[e.key])jumpRelease();
  else if(DUCK_KEYS[e.key])duckKeys=Math.max(0,duckKeys-1);
});

/* ---------- Portrait hint ---------- */
var rotateDismissed=false;try{rotateDismissed=sessionStorage.getItem('kitty-dash-rotate-ok')==='1';}catch(e){}
function portraitCheck(vw,vh){
  var portrait=vh>vw*1.1;
  $('rotateCard').hidden=!(portrait&&!rotateDismissed);
}
$('rotateOk').addEventListener('click',function(){rotateDismissed=true;try{sessionStorage.setItem('kitty-dash-rotate-ok','1');}catch(e){}$('rotateCard').hidden=true;});

window.addEventListener('resize',layout);
window.addEventListener('orientationchange',function(){setTimeout(layout,120);});
sheet.onload=draw;

/* ---------- Test hook (used by tools/test_kitty_dash.py) ---------- */
window.KittyDash={
  state:function(){var k=S.k;return {phase:S.phase,mode:S.mode,grown:S.grown,t:S.t,dist:S.dist,goalDist:GOAL_DIST,speed:S.speed,score:Math.floor(S.score),fish:S.fish,
    hearts:S.hearts,maxHearts:S.maxHearts,bumps:S.bumps,progress:progress(),kitty:{y:k.y,air:k.air,duck:k.duck,inv:k.invT},obstacles:S.obs.length,W:W,H:H,K:K,safe:safe,sky:skyPhase(),best:save.best};},
  spawn:function(kind,dx){spawnObstacle(kind,T.kittyX+(dx==null?80:dx));return S.obs.length;},
  clear:function(){S.obs=[];S.treats=[];S.nextSpawn=1e9;},
  treat:function(dx,high){spawnTreat(T.kittyX+(dx==null?60:dx),high);},
  nearGoal:function(){if(S.mode==='goal'){S.dist=GOAL_DIST-30;S.obs=[];S.treats=[];S.bowl=null;}},
  addScore:function(n){S.score+=n;},
  tuning:T,timeScale:1,
  list:function(){return S.obs.map(function(o){var b=obstacleBox(o,groundY());return {kind:o.kind,l:b.l,r:b.r,t:b.t,b:b.b,hit:o.hit};});},
  hitbox:function(){return {kitty:kittyBox(),ground:groundY()};}
};

layout();
toMenu();
raf=requestAnimationFrame(frame);
})();
