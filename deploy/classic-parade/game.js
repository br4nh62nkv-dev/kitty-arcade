(function(){
var W=360,H=480,COLS=15,ROWS=18,T=24,A,diff='easy';
var partyGame=null,partyChoice='three',selectedTheme='garden',partyRecord=false,lastClassic='easy';
var body,dir,queued,fish,alive,justGrew,colors,fromBody,moveT,face,fx,decor,acc;
var DIRS={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1],a:[-1,0],d:[1,0],w:[0,-1],s:[0,1],A:[-1,0],D:[1,0],W:[0,-1],S:[0,1]};
var COATS=[
  {body:'#f6a04d',stripe:'#d97a28',dark:'#5a3a24'},
  {body:'#f3d39a',stripe:null,dark:'#7a5a32'},
  {body:'#c8c0d8',stripe:'#9a93b0',dark:'#4a3f5a'},
  {body:'#e0a070',stripe:'#c47a3a',dark:'#5a3a24'},
  {body:'#d4b48c',stripe:null,dark:'#6a4a28'},
  {body:'#b5793f',stripe:'#8a5528',dark:'#3d2a16'},
  {body:'#f0c4c8',stripe:null,dark:'#7a4a50'}
];

function reverse(a,b){return a&&b&&a[0]===-b[0]&&a[1]===-b[1];}
function occupied(x,y,ignoreTail){
  var n=body.length-(ignoreTail?1:0),i;
  for(i=0;i<n;i++)if(body[i].x===x&&body[i].y===y)return true;
  return false;
}
function wrap(v,max){return (v+max)%max;}
function wrapf(v,max){v%=max;if(v<0)v+=max;return v;}
function speed(){return diff==='easy'?2.5:3.5;}
function clamp(v,a,b){return v<a?a:v>b?b:v;}

function placeFish(){
  var spots=[],x,y;
  for(y=0;y<ROWS;y++)for(x=0;x<COLS;x++)if(!occupied(x,y,false))spots.push({x:x,y:y});
  fish=spots.length?spots[Math.floor(Math.random()*spots.length)]:{x:COLS-2,y:2};
}

function makeDecor(){
  decor={tufts:[],flowers:[],stones:[]};
  var i,s=12345,rand;
  rand=function(){s=s*1664525+1013904223&0xffffffff;return (s>>>0)/0xffffffff;};
  for(i=0;i<70;i++)decor.tufts.push({x:rand()*W,y:40+rand()*(H-50),h:4+rand()*7,a:rand()*6});
  for(i=0;i<14;i++)decor.flowers.push({
    x:16+rand()*(W-32),y:36+rand()*(H-52),
    col:['#ff8fb8','#ffd76a','#c97bff','#ff9a6a','#fff'][i%5],
    r:3.5+rand()*2.2,stem:6+rand()*4
  });
  for(i=0;i<6;i++)decor.stones.push({x:30+rand()*(W-60),y:80+rand()*(H-120),w:8+rand()*8,h:5+rand()*4});
}

function reset(d){
  if((d==='little'||d==='practice')&&window.ParadeParty){diff=d;partyGame=new ParadeParty.Game(partyChoice,d==='practice');partyRecord=false;fx=[];if(!decor)makeDecor();syncParty();return;}partyGame=null;
  diff=d||'easy';
  var sx=3,sy=Math.floor(ROWS/2);
  body=[{x:sx,y:sy}];
  fromBody=null;moveT=1;acc=0;
  dir=[1,0];face=[1,0];queued=null;alive=true;justGrew=false;
  colors=[COATS[0]];
  fx=[];
  if(!decor)makeDecor();
  placeFish();
}

function setDir(vec){
  if(partyGame){partyGame.turn(vec);return;}
  if(!vec||(!vec[0]&&!vec[1]))return;
  var cur=queued||dir;
  if(body.length>1&&reverse(vec,cur))return;
  queued=vec.slice();
}

function kittens(){return Math.max(0,body.length-1);}

function awardMilestones(){
  if(!window.KittyStickers)return;
  if(kittens()>=10)KittyStickers.award('parade-ten');
}

function addFx(x,y){
  var i,ang,sp;
  for(i=0;i<12;i++){
    ang=Math.random()*Math.PI*2;sp=40+Math.random()*90;
    fx.push({x:x,y:y,vx:Math.cos(ang)*sp,vy:Math.sin(ang)*sp-30,t:0.45+Math.random()*0.25,life:0.5,s:2.5+Math.random()*3,col:['#ffe27d','#fff','#7cf0ff','#ffd76a'][i%4]});
  }
}
function updateFx(dt){
  fx.forEach(function(p){p.t-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=140*dt;});
  fx=fx.filter(function(p){return p.t>0;});
}

function step(instant){
  if(!alive||!A)return;
  fromBody=body.map(function(p){return {x:p.x,y:p.y};});
  if(queued){if(!(body.length>1&&reverse(queued,dir)))dir=queued;queued=null;}
  face=dir.slice();
  var hx=body[0].x+dir[0], hy=body[0].y+dir[1];
  if(diff==='easy'){hx=wrap(hx,COLS);hy=wrap(hy,ROWS);}
  else if(hx<0||hy<0||hx>=COLS||hy>=ROWS){
    alive=false;A.sfx('oops');A.over('The parade hit the fence');return;
  }
  var eating=fish&&hx===fish.x&&hy===fish.y;
  if(occupied(hx,hy,!eating&&!justGrew)){
    alive=false;A.sfx('oops');A.over('The parade got tangled');return;
  }
  body.unshift({x:hx,y:hy});
  justGrew=false;
  if(eating){
    justGrew=true;
    colors.push(COATS[kittens()%COATS.length]);
    A.add(1);A.sfx('good');
    var px=hx*T+T/2,py=hy*T+T/2;
    addFx(px,py);
    awardMilestones();
    placeFish();
  }else body.pop();
  if(instant){acc=0;moveT=1;fromBody=null;}else{acc=0;moveT=0;}
}

function update(dt){
  if(partyGame){for(var key in DIRS)if(A.keys[key])partyGame.turn(DIRS[key]);partyGame.advance(dt);updateFx(dt);syncParty();for(const event of partyGame.drain()){if(event==='fish'){const b=ParadeActivities.best(diff);partyRecord=b.add(partyGame.score)||partyRecord;A.sfx('good');addFx(body[0].x*T+T/2,body[0].y*T+T/2);if(partyGame.score>=10&&window.KittyStickers)KittyStickers.award('parade-ten');}else if(event==='won'){ParadeActivities.progress().add(partyGame.id);A.over('Your little parade is ready!');}}return;}
  if(!alive){updateFx(dt);return;}
  var k=A.keys||{},key;
  for(key in DIRS)if(k[key])setDir(DIRS[key]);
  updateFx(dt);
  acc+=dt*speed();
  while(acc>=1&&alive&&A.state==='play'){acc-=1;step(false);}
  moveT=fromBody?Math.max(0,Math.min(1,acc)):1;
}

function lerpCell(a,b,t){
  if(!a)a=b;
  var dx=b.x-a.x,dy=b.y-a.y;
  if(diff==='easy'||partyGame){
    if(dx>COLS/2)dx-=COLS;if(dx<-COLS/2)dx+=COLS;
    if(dy>ROWS/2)dy-=ROWS;if(dy<-ROWS/2)dy+=ROWS;
  }
  var x=a.x+dx*t,y=a.y+dy*t;
  if(diff==='easy'||partyGame){x=wrapf(x,COLS);y=wrapf(y,ROWS);}
  return {x:x*T+T/2,y:y*T+T/2};
}

function drawYard(c){
  var g=c.createLinearGradient(0,0,0,H);
  g.addColorStop(0,'#b7e56a');g.addColorStop(0.15,'#98d45c');g.addColorStop(1,'#6fb83f');
  c.fillStyle=g;c.fillRect(0,0,W,H);
  // very soft checker
  var x,y;
  c.fillStyle='rgba(255,255,255,0.035)';
  for(y=0;y<ROWS;y++)for(x=0;x<COLS;x++)if((x+y)%2===0)c.fillRect(x*T,y*T,T,T);
  // sky
  var sky=c.createLinearGradient(0,0,0,48);
  sky.addColorStop(0,'#bfe9ff');sky.addColorStop(0.7,'#d4f3a8');sky.addColorStop(1,'rgba(152,212,92,0)');
  c.fillStyle=sky;c.fillRect(0,0,W,52);
  // sun
  c.fillStyle='#ffe27d';c.beginPath();c.arc(W-28,22,14,0,7);c.fill();
  c.fillStyle='rgba(255,226,125,0.28)';c.beginPath();c.arc(W-28,22,22,0,7);c.fill();
  // stones
  decor.stones.forEach(function(s){
    c.fillStyle='#c5c0b0';c.strokeStyle='#8a8574';c.lineWidth=1;
    c.beginPath();c.ellipse(s.x,s.y,s.w,s.h,0,0,7);c.fill();c.stroke();
  });
  // grass tufts
  decor.tufts.forEach(function(t){
    c.strokeStyle='#4f9a28';c.lineWidth=1.2;c.lineCap='round';
    c.beginPath();
    c.moveTo(t.x,t.y);c.quadraticCurveTo(t.x-2,t.y-t.h*0.6,t.x-1.5,t.y-t.h);
    c.moveTo(t.x,t.y);c.quadraticCurveTo(t.x+1,t.y-t.h*0.7,t.x+0.5,t.y-t.h*0.85);
    c.moveTo(t.x,t.y);c.quadraticCurveTo(t.x+3,t.y-t.h*0.5,t.x+2.4,t.y-t.h*0.9);
    c.stroke();
  });
  // flowers
  decor.flowers.forEach(function(f){
    c.strokeStyle='#3d8a22';c.lineWidth=1.3;c.beginPath();c.moveTo(f.x,f.y);c.lineTo(f.x,f.y+f.stem);c.stroke();
    c.fillStyle=f.col;
    var k;
    for(k=0;k<5;k++){
      var a=k*1.256-0.4;
      c.beginPath();c.ellipse(f.x+Math.cos(a)*f.r,f.y+Math.sin(a)*f.r,f.r*0.55,f.r*0.4,a,0,7);c.fill();
    }
    c.fillStyle='#ffe27d';c.beginPath();c.arc(f.x,f.y,f.r*0.35,0,7);c.fill();
  });
}

function drawFence(c){
  var post='#c48a4a',lite='#e0b06a',dark='#7a4a1a';
  function rail(y){c.fillStyle=post;c.fillRect(0,y,W,5);c.fillStyle=lite;c.fillRect(0,y,W,2);}
  function posts(vert){
    var i;
    if(vert){
      for(i=8;i<H;i+=22){
        c.fillStyle=post;c.fillRect(2,i,7,16);c.fillRect(W-9,i,7,16);
        c.fillStyle=lite;c.fillRect(3,i+1,2,14);c.fillRect(W-8,i+1,2,14);
      }
    }else{
      for(i=8;i<W;i+=22){
        c.fillStyle=post;c.fillRect(i,2,7,16);c.fillRect(i,H-18,7,16);
        c.fillStyle=lite;c.fillRect(i+1,3,2,14);c.fillRect(i+1,H-17,2,14);
      }
    }
  }
  if(diff==='easy'){
    c.strokeStyle='rgba(255,255,255,0.45)';c.lineWidth=2;c.setLineDash([5,5]);
    c.strokeRect(8,8,W-16,H-16);c.setLineDash([]);
    // low decorative fence, short posts
    c.globalAlpha=0.85;
    c.fillStyle=post;c.fillRect(0,H-10,W,6);c.fillRect(0,0,W,6);c.fillRect(0,0,6,H);c.fillRect(W-6,0,6,H);
    c.globalAlpha=1;
    return;
  }
  c.fillStyle=dark;c.fillRect(0,0,W,8);c.fillRect(0,H-8,W,8);c.fillRect(0,0,8,H);c.fillRect(W-8,0,8,H);
  rail(1);rail(10);rail(H-15);rail(H-7);
  posts(false);posts(true);
  c.fillStyle=post;c.fillRect(0,0,8,H);c.fillRect(W-8,0,8,H);
  c.fillStyle=lite;c.fillRect(2,0,2,H);c.fillRect(W-6,0,2,H);
}

function drawFish(c,x,y,t){
  c.save();c.translate(x,y+Math.sin(t*5)*2);c.rotate(Math.sin(t*3)*0.12);
  var g=c.createRadialGradient(-4,-3,2,0,0,12);
  g.addColorStop(0,'#8fe4ff');g.addColorStop(0.55,'#3aa7d4');g.addColorStop(1,'#1a6f9a');
  c.fillStyle=g;c.strokeStyle='#164c68';c.lineWidth=1.3;
  c.beginPath();c.ellipse(-1,0,11,7.2,0,0,7);c.fill();c.stroke();
  c.beginPath();c.moveTo(8,0);c.lineTo(16,-7);c.lineTo(13,0);c.lineTo(16,7);c.closePath();c.fill();c.stroke();
  c.fillStyle='rgba(255,255,255,0.55)';c.beginPath();c.ellipse(-3,-2.4,5,2.2,-0.4,0,7);c.fill();
  c.fillStyle='#fff';c.beginPath();c.arc(-5,-0.8,2.1,0,7);c.fill();
  c.fillStyle='#163848';c.beginPath();c.arc(-4.6,-0.6,1.2,0,7);c.fill();
  c.fillStyle='#fff';c.beginPath();c.arc(-4.2,-1,0.5,0,7);c.fill();
  // shine ring
  c.strokeStyle='rgba(255,255,255,'+(0.35+0.35*Math.sin(t*6))+')';c.lineWidth=1.2;
  c.beginPath();c.arc(0,0,13.5,0,7);c.stroke();
  c.restore();
}

function drawKitty(c,x,y,r,coat,opt){
  opt=opt||{};
  var t=(partyGame||selectedTheme==='party')&&window.ParadePartyArt&&ParadePartyArt.reduced()?0:A&&A.t||0;
  var bob=Math.sin(t*7+(opt.phase||0))* (opt.mama?1.2:1.6);
  var facing=(opt.face&&opt.face[0]<0)?-1:1;
  var dark=coat.dark||'#5a3a24';
  c.save();c.translate(x,y+bob);c.scale(facing,1);
  // shadow
  c.fillStyle='rgba(40,70,20,0.22)';c.beginPath();c.ellipse(0,r*1.35,r*0.95,r*0.32,0,0,7);c.fill();
  // tail
  c.strokeStyle=coat.body;c.lineWidth=r*0.38;c.lineCap='round';
  var tw=Math.sin(t*6+(opt.phase||0))*r*0.55;
  c.beginPath();c.moveTo(-r*0.15,r*0.55);c.quadraticCurveTo(-r*1.3,r*0.2,-r*1.15,-r*0.15+tw);c.stroke();
  c.strokeStyle=dark;c.lineWidth=1;
  // body
  c.fillStyle=coat.body;c.strokeStyle=dark;c.lineWidth=Math.max(1.1,r*0.08);
  c.beginPath();c.ellipse(0,r*0.55,r*0.82,r*0.7,0,0,7);c.fill();c.stroke();
  if(coat.stripe){
    c.strokeStyle=coat.stripe;c.lineWidth=r*0.1;
    c.beginPath();c.moveTo(-r*0.3,r*0.25);c.lineTo(-r*0.15,r*0.85);
    c.moveTo(r*0.05,r*0.2);c.lineTo(r*0.15,r*0.85);c.stroke();
  }
  // paws
  c.fillStyle=coat.body;
  c.beginPath();c.ellipse(-r*0.45,r*1.1,r*0.22,r*0.16,0,0,7);c.ellipse(r*0.4,r*1.1,r*0.22,r*0.16,0,0,7);c.fill();c.stroke();
  // ears
  c.fillStyle=coat.body;
  [-1,1].forEach(function(s){
    c.beginPath();c.moveTo(s*r*0.78,-r*0.15);c.lineTo(s*r*0.7,-r*1.15);c.lineTo(s*r*0.12,-r*0.72);c.closePath();c.fill();c.stroke();
    c.fillStyle='#ffb3c8';
    c.beginPath();c.moveTo(s*r*0.62,-r*0.3);c.lineTo(s*r*0.62,-r*0.92);c.lineTo(s*r*0.28,-r*0.66);c.closePath();c.fill();
    c.fillStyle=coat.body;
  });
  // head
  c.beginPath();c.ellipse(0,-0.05*r,r*0.95,r*0.88,0,0,7);c.fill();c.stroke();
  if(coat.stripe){
    c.strokeStyle=coat.stripe;c.lineWidth=r*0.1;
    c.beginPath();c.moveTo(-r*0.22,-r*0.82);c.lineTo(-r*0.14,-r*0.4);
    c.moveTo(0,-r*0.88);c.lineTo(0,-r*0.4);
    c.moveTo(r*0.22,-r*0.82);c.lineTo(r*0.14,-r*0.4);c.stroke();
  }
  // eyes
  var look=(opt.face&&opt.face[0]||0)*r*0.04;
  c.fillStyle='#fff';
  c.beginPath();c.ellipse(-r*0.32+look,-r*0.12,r*0.24,r*0.28,0,0,7);c.ellipse(r*0.32+look,-r*0.12,r*0.24,r*0.28,0,0,7);c.fill();
  c.fillStyle='#2a2140';
  c.beginPath();c.ellipse(-r*0.28+look,-r*0.08,r*0.13,r*0.18,0,0,7);c.ellipse(r*0.36+look,-r*0.08,r*0.13,r*0.18,0,0,7);c.fill();
  c.fillStyle='#fff';
  c.beginPath();c.arc(-r*0.24+look,-r*0.16,r*0.05,0,7);c.arc(r*0.4+look,-r*0.16,r*0.05,0,7);c.fill();
  // nose + smile
  c.fillStyle='#ff7aa2';
  c.beginPath();c.moveTo(-r*0.1,r*0.22);c.lineTo(r*0.1,r*0.22);c.lineTo(0,r*0.34);c.closePath();c.fill();
  c.strokeStyle=dark;c.lineWidth=Math.max(1,r*0.07);c.lineCap='round';
  c.beginPath();c.arc(0,r*0.36,r*0.2,0.2,Math.PI-0.2);c.stroke();
  // whiskers
  c.strokeStyle='rgba(255,255,255,0.75)';c.lineWidth=Math.max(1,r*0.05);
  c.beginPath();
  c.moveTo(-r*0.5,r*0.28);c.lineTo(-r*1.15,r*0.16);
  c.moveTo(-r*0.5,r*0.38);c.lineTo(-r*1.1,r*0.46);
  c.moveTo(r*0.5,r*0.28);c.lineTo(r*1.15,r*0.16);
  c.moveTo(r*0.5,r*0.38);c.lineTo(r*1.1,r*0.46);
  c.stroke();
  if(opt.mama){
    // little bow
    c.fillStyle='#ff6f9c';c.strokeStyle='#b01848';c.lineWidth=0.8;
    c.beginPath();c.ellipse(-r*0.85,-r*0.55,r*0.22,r*0.16,-0.5,0,7);c.fill();c.stroke();
    c.beginPath();c.ellipse(-r*0.55,-r*0.62,r*0.22,r*0.16,0.4,0,7);c.fill();c.stroke();
    c.beginPath();c.arc(-r*0.7,-r*0.58,r*0.1,0,7);c.fill();
  }
  c.restore();
}

function draw(c){
  var t=A&&A.t||0, i,p,coat,r,faceVec,from,to;
  if(selectedTheme==='party'&&window.ParadePartyArt){ParadePartyArt.background(c);ParadePartyArt.frame(c,partyGame?(partyGame.practice?'Untangled practice':'A little parade of friends'):diff==='easy'?'Easy · Edges wrap':'Normal · Mind the fence',diff==='easy'||!!partyGame);}else{drawYard(c);drawFence(c);}
  if(fish){
    var f={x:fish.x*T+T/2,y:fish.y*T+T/2};
    drawFish(c,f.x,f.y,t);
  }
  if(selectedTheme==='party'&&window.ParadePartyArt)ParadePartyArt.trail(c,body.map((b,i)=>lerpCell(fromBody&&fromBody[i]||b,b,moveT)));
  for(i=body.length-1;i>=0;i--){
    from=fromBody&&fromBody[i];
    to=body[i];
    // new head has no from at same index after grow; head is new unshift so fromBody[0] was old head
    p=lerpCell(from||to,to,moveT);
    coat=colors[i]||COATS[i%COATS.length];
    r=i===0?13.2:10.2;
    if(i===0)faceVec=face||dir;
    else{
      var nxt=body[i-1], cur=body[i];
      faceVec=[Math.sign(nxt.x-cur.x)|| (face?face[0]:1), Math.sign(nxt.y-cur.y)];
      if(diff==='easy'||partyGame){
        var dx=nxt.x-cur.x;if(dx>COLS/2)dx-=COLS;if(dx<-COLS/2)dx+=COLS;
        var dy=nxt.y-cur.y;if(dy>ROWS/2)dy-=ROWS;if(dy<-ROWS/2)dy+=ROWS;
        faceVec=[Math.sign(dx)||1,Math.sign(dy)];
      }
    }
    if(selectedTheme==='party'&&window.ParadePartyArt)ParadePartyArt.halo(c,p.x,p.y,r,i===0);
    drawKitty(c,p.x,p.y,r,coat,{mama:i===0,face:faceVec,phase:i});
  }
  if(!window.ParadePartyArt||!ParadePartyArt.reduced())fx.forEach(function(p){
    c.globalAlpha=clamp(p.t/p.life,0,1);
    c.fillStyle=p.col;
    c.beginPath();c.moveTo(p.x,p.y-p.s);c.lineTo(p.x+p.s*0.35,p.y);c.lineTo(p.x,p.y+p.s);c.lineTo(p.x-p.s*0.35,p.y);c.closePath();c.fill();
    c.globalAlpha=1;
  });
}

function syncParty(){body=partyGame.body;dir=partyGame.dir;queued=partyGame.queued;fish=partyGame.fish;alive=true;fromBody=partyGame.from;moveT=partyGame.blend;face=dir;colors=body.map((_,i)=>COATS[i%COATS.length]);if(A&&A.score!==partyGame.score){A.score=partyGame.score;A.hud();}}
A=new Arcade({
  id:'parade',title:'Kitten Parade',w:W,h:H,maxPixels:2000000,legacyOpt:'normal',
  options:[{label:'Easy',value:'easy'},{label:'Normal',value:'normal'}],
  help:'Steer the mama cat around the yard and eat the fish. Each fish adds a kitten to the parade. On Easy the parade is slower and can walk through one side and come out the other. On Normal the fence stops you. Bumping your own kittens ends the round. Your best is the longest parade.',
  reset:reset,update:update,draw:draw,
  info:function(){if(partyGame)return partyGame.practice?'Practice <button type="button" id="finishParade">Finish</button>':'Friends '+partyGame.score+'/'+partyGame.goal;return (diff==='easy'?'Easy':'Normal')+' · Kittens <b>'+kittens()+'</b>';},
  key:function(k){if(DIRS[k])setDir(DIRS[k]);},
  onOver:function(info){
    if(window.KittyStickers){
      KittyStickers.award('parade-first');
      if(info&&info.newBest)KittyStickers.award('parade-best');
    }
  }
});

if(window.ParadeActivities){
 const legacyBest=A.best,legacyOver=A.over,legacyMenu=A.startScreen;
 A.best=function(){return A.opt==='little'||A.opt==='practice'?ParadeActivities.best(A.opt).value:legacyBest();};
 A.over=function(msg){if(!partyGame)return legacyOver(msg);if(A.state!=='play')return;ParadeActivities.best(diff).add(A.score);if(window.KittyStickers&&A.score>0){KittyStickers.award('parade-first');if(partyRecord)KittyStickers.award('parade-best');}const buttons=[{label:'Play Again',fn:()=>{A.start();A.canvas.focus({preventScroll:true});}},{label:'Menu',fn:()=>A.startScreen()}];if(!partyGame.practice&&partyGame.phase==='won'){const i=ParadeParty.GOALS.findIndex(g=>g.id===partyChoice),next=ParadeParty.GOALS[(i+1)%ParadeParty.GOALS.length];buttons.push({label:'Next little parade',fn:()=>{partyChoice=next.id;A.opt='little';A.start();A.canvas.focus({preventScroll:true});}});}ClassicActivities.finish(A,msg,buttons);};
 A.startScreen=function(){if(A.opt==='little'||A.opt==='practice'){A.opt=lastClassic;partyGame=null;A.score=0;reset(lastClassic);}legacyMenu();};
 ParadeActivities.install({A,apply:theme=>{selectedTheme=theme;},start:(mode,id)=>{if(A.opt==='easy'||A.opt==='normal')lastClassic=A.opt;partyChoice=id;A.opt=mode;A.start();},preview:(cv,theme)=>{const c=cv.getContext('2d');c.scale(.5,.5);if(theme==='party')ParadePartyArt.background(c);else drawYard(c);for(let i=2;i>=0;i--)drawKitty(c,104+i*65,145+i*16,i?21:26,COATS[i],{mama:!i,face:[1,0],phase:i});},state:()=>({mode:diff,state:A.state,score:A.score,theme:selectedTheme,...(partyGame?partyGame.snapshot():{body:body.map(p=>({...p})),head:{...body[0]},fish:{...fish},dir:dir.slice(),alive})})});
}

var s0=null;
A.canvas.addEventListener('pointerdown',function(e){
  if(A.state!=='play')return;
  s0=A.pt(e);
  if(A.canvas.setPointerCapture)A.canvas.setPointerCapture(e.pointerId);
});
A.canvas.addEventListener('pointermove',function(e){
  if(!s0||A.state!=='play')return;
  var p=A.pt(e),dx=p.x-s0.x,dy=p.y-s0.y;
  if(Math.max(Math.abs(dx),Math.abs(dy))>16){
    setDir(Math.abs(dx)>Math.abs(dy)?[dx>0?1:-1,0]:[0,dy>0?1:-1]);
    s0=p;
  }
});
['pointerup','pointercancel'].forEach(function(ev){
  A.canvas.addEventListener(ev,function(){s0=null;});
});

window.addEventListener('blur',()=>{s0=null;});document.addEventListener('visibilitychange',()=>{if(document.hidden){s0=null;A.keys={};}});
window.__kittyParade={
  start:function(opt){A.opt=opt||'easy';A.start();},
  state:function(){return {state:A.state,score:A.score,len:body.length,kittens:kittens(),dir:dir.slice(),head:body[0],fish:fish&&{x:fish.x,y:fish.y},diff:diff,alive:alive};},
  dir:setDir,
  placeFish:function(x,y){fish={x:x,y:y};},
  step:function(){step(true);},
  growTo:function(n){
    while(kittens()<n){
      var t=body[body.length-1];
      var back=dir?[-dir[0],-dir[1]]:[-1,0];
      var nx=t.x+back[0], ny=t.y+back[1];
      if(diff==='easy'){nx=wrap(nx,COLS);ny=wrap(ny,ROWS);}
      else {nx=Math.max(0,Math.min(COLS-1,nx));ny=Math.max(0,Math.min(ROWS-1,ny));}
      body.push({x:nx,y:ny});
      colors.push(COATS[kittens()%COATS.length]);
      A.score=kittens();
    }
    fromBody=null;moveT=1;acc=0;
    if(A.hud)A.hud();
    awardMilestones();
  },
  body:function(){return body.map(function(p){return {x:p.x,y:p.y};});},
  bestKey:function(){return 'kittyClassic_parade_best_'+(A.opt||diff);}
};
})();
