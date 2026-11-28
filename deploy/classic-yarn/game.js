(function(){
var W=360,H=480,A,diff='normal',bookMode=false,bookChoice='original-1',bookSpeed='easy',bookPicture=null;
var paddle,balls,bricks,drops,lasers,parts,lives,level,banner,bannerName,powers,basePadW,laserAcc,frozen,hiLevel,advancing;
var COLS=13,BW=22,BH=14,GX=3,GY=3,OX=0,OY=56;
var PAL={
  a:'#ff8fab',b:'#ffb86b',c:'#ffe27d',d:'#7ee0b5',e:'#7cc8ff',
  f:'#b79cff',g:'#f6a04d',h:'#f3e0c8',i:'#c8c0d8',j:'#ff6f9c',
  k:'#c4a574',p:'#ff7aa2',w:'#fff6ea',n:'#d97a28',o:'#3a2a40'
};

var LEVELS=[
  {name:'Cat Face',map:[
    '....g...g....',
    '...ggg.ggg...',
    '..ggggggggg..',
    '.gg.W.g.W.gg.',
    '.gg.N.g.N.gg.',
    '.ggggggggggg.',
    '.ggg.ppp.ggg.',
    '.gggg...gggg.',
    '..ggggggggg..',
    '...ggggggg...'
  ]},
  {name:'Heart',map:[
    '..aaa...aaa..',
    '.aaaaa.aaaaa.',
    'aaaaaaaaaaaaa',
    'aaaaaaaaaaaaa',
    '.aaaaaaaaaaa.',
    '..aaaaaaaaa..',
    '...aaaaaaa...',
    '....aaaaa....',
    '.....aaa.....',
    '......a......'
  ]},
  {name:'Fish',map:[
    '.....eeeee...',
    '...eeeeeeeee.',
    '.bbdeeeeeeWo.',
    '.bbdeeeeeee..',
    '..bdeeeeeee..',
    '...eeeeeee...',
    '..b..........',
    '.b...........',
    '.............',
    '.............'
  ]},
  {name:'Paw Print',map:[
    '.aa.aa.aa.aa.',
    '.aa.aa.aa.aa.',
    '.............',
    '....aaaaa....',
    '...aaaaaaa...',
    '..aaaaaaaaa..',
    '...aaaaaaa...',
    '....aaaaa....',
    '.............',
    '.............'
  ]},
  {name:'Yarn Ball',map:[
    '.....jjj.....',
    '...jjjjjjj...',
    '..jjjwjjjjj..',
    '.jjjwjjjjwjj.',
    '.jjwjjjjjwjj.',
    '.jjwjjjjjwjj.',
    '.jjjwjjjwjjj.',
    '..jjjjwjjjj..',
    '...jjjjjjj...',
    '.....jjjwww..'
  ]},
  {name:'Mouse',map:[
    '....aa.aa....',
    '...iiiiiii...',
    '..i.wo.iiii..',
    '..iiiiiiiik..',
    '...iiiiiii...',
    '....iiiii....',
    '.....ikk.....',
    '......kkkkk..',
    '..........k..',
    '.........kk..'
  ]},
  {name:'Rainbow',map:[
    '....aaaaa....',
    '...abbbbba...',
    '..abcccccba..',
    '.abcdddddcba.',
    'abcde...edcba',
    'abcd.....dcba',
    'abc.......cba',
    'ab.........ba',
    '.............',
    '.............'
  ]},
  {name:'Castle',map:[
    'F.F.......F.F',
    'FFF.......FFF',
    'FFF..hhh..FFF',
    'FFF.hhhhh.FFF',
    'FFFhhhhhhhFFF',
    'FFFhh...hhFFF',
    'FFFhh...hhFFF',
    'FFFhhhhhhhFFF',
    'FFFFFFFFFFFFF',
    'fffffffffffff'
  ]},
  {name:'Star',map:[
    '......c......',
    '.....ccc.....',
    '....ccccc....',
    '...ccccccc...',
    'ccccccccccccc',
    '..ccccccccc..',
    '...ccccccc...',
    '..ccc.c.ccc..',
    '.cc...c...cc.',
    'cc....c....cc'
  ]},
  {name:'Flower',map:[
    '......a......',
    '....aaaaa....',
    '..aaaaaaaaa..',
    '.aaaaaaaaaaa.',
    '..aaaCCCaaa..',
    '.aaaaaaaaaaa.',
    '..aaaaaaaaa..',
    '....aaaaa....',
    '.....ddd.....',
    '......d......'
  ]}
];

var PUP={
  wide:{id:'wide',name:'Big Paddle',time:9,color:'#ffb86b'},
  multi:{id:'multi',name:'Multi-Yarn',time:0,color:'#ff6f9c'},
  slow:{id:'slow',name:'Slow Ball',time:8,color:'#7cc8ff'},
  sticky:{id:'sticky',name:'Sticky Paw',time:10,color:'#ffb3c8'},
  life:{id:'life',name:'Extra Life',time:0,color:'#ff6b8a'},
  laser:{id:'laser',name:'Lasers',time:5.5,color:'#ffe27d'}
};
var PUP_ORDER=['wide','multi','slow','sticky','laser'];

function levelKey(){return 'kittyClassic_yarn_level_'+diff;}
function readHi(){try{return +localStorage.getItem(levelKey())||0;}catch(e){return 0;}}
function saveHi(){
  if(bookMode)return;
  try{var prev=readHi();if(level>prev)localStorage.setItem(levelKey(),String(level));}catch(e){}
  hiLevel=Math.max(hiLevel||0,level,readHi());
}
function award(id){if(window.KittyStickers)try{KittyStickers.award(id);}catch(e){}}
function onReach(n){saveHi();if(n>=5)award('yarn-level5');}

function parseMap(map){
  var strideX=BW+GX,strideY=BH+GY;
  OX=Math.floor((W-COLS*strideX+GX)/2);
  var out=[];
  map.forEach(function(row,r){
    for(var c=0;c<row.length && c<COLS;c++){
      var ch=row[c];
      if(ch==='.'||ch===' ')continue;
      var hard=ch===ch.toUpperCase()&&ch!==ch.toLowerCase();
      var key=ch.toLowerCase();
      out.push({x:OX+c*strideX,y:OY+r*strideY,w:BW,h:BH,hp:hard?2:1,maxHp:hard?2:1,col:PAL[key]||'#ff8fab',key:key});
    }
  });
  return out;
}
function build(){
  var L=bookMode?bookPicture:LEVELS[Math.max(0,Math.min(LEVELS.length-1,level-1))];
  bricks=parseMap(L.map);
  bannerName=L.name;
}

function ballSpeed(){
  var base=diff==='easy'?165:210;
  var grow=diff==='easy'?8:14;
  var cap=diff==='easy'?230:320;
  return Math.min(cap,base+(level-1)*grow);
}
function serve(){
  balls=[{x:paddle.x,y:paddle.y-paddle.h/2-10,vx:0,vy:0,r:diff==='easy'?10:8,stuck:true,stickOff:0,spin:0}];
}
function launchOne(b,spread){
  if(!b.stuck)return;
  var sp=ballSpeed();
  var off=(b.stickOff||0)/(paddle.w/2);
  var a=-Math.PI/2+Math.max(-0.9,Math.min(0.9,off*1.05))+(spread||0);
  b.vx=Math.cos(a)*sp;b.vy=Math.sin(a)*sp;b.stuck=false;
}
function launch(){
  var any=false;
  balls.forEach(function(b,i){if(b.stuck){launchOne(b,(i- (balls.length-1)/2)*0.18);any=true;}});
  if(any)A.sfx('whoosh');
}

function reset(d){
  bookMode=d==='book'&&!!window.YarnPictures;diff=bookMode?bookSpeed:d||'normal';bookPicture=bookMode?YarnPictures.catalog(LEVELS).find(p=>p.id===bookChoice):null;
  basePadW=diff==='easy'?108:72;
  paddle={x:W/2,y:H-40,w:basePadW,h:diff==='easy'?18:14};
  lives=diff==='easy'?4:3;
  level=1;hiLevel=Math.max(1,readHi());
  drops=[];lasers=[];parts=[];powers={};laserAcc=0;frozen=false;banner=0;advancing=false;
  build();serve();startBanner();
}

function startBanner(){banner=1.85;}

function powerActive(id){return !!(powers[id]&&powers[id]>0);}
function setPower(id,t){if(t<=0){delete powers[id];}else powers[id]=t;}

function applyPower(type){
  var spec=PUP[type];if(!spec)return;
  A.sfx('sparkle');
  if(type==='wide'){
    setPower('wide',spec.time);
    paddle.w=Math.min(168,Math.round(basePadW*1.55));
    paddle.x=Math.max(paddle.w/2,Math.min(W-paddle.w/2,paddle.x));
  }else if(type==='multi'){
    ensureThreeBalls();
  }else if(type==='slow'){
    setPower('slow',spec.time);
  }else if(type==='sticky'){
    setPower('sticky',spec.time);
  }else if(type==='life'){
    lives=Math.min(6,lives+1);A.hud();
    popFx(paddle.x,paddle.y-30,'#ff6b8a',10);
  }else if(type==='laser'){
    setPower('laser',spec.time);laserAcc=0;
  }
}

function ensureThreeBalls(){
  var live=balls.slice();
  if(!live.length){serve();live=balls.slice();}
  var sp=ballSpeed();
  while(balls.length<3){
    var src=live[balls.length%live.length];
    var ang=-Math.PI/2+(balls.length===1?-0.55:0.55);
    balls.push({x:src.x,y:src.y,vx:Math.cos(ang)*sp,vy:Math.sin(ang)*sp,r:src.r,stuck:false,stickOff:0,spin:src.spin||0});
  }
}

function maybeDrop(br){
  var chance=diff==='easy'?0.40:0.22;
  if(Math.random()>chance)return;
  var bag=diff==='easy'
    ?['wide','wide','multi','multi','slow','slow','sticky','sticky','laser','laser','life']
    :['wide','wide','multi','multi','slow','slow','sticky','laser','laser','wide','life'];
  var type=bag[Math.floor(Math.random()*bag.length)];
  spawnDrop(type,br.x+br.w/2,br.y+br.h/2);
}
function spawnDrop(type,x,y){
  drops.push({type:type,x:x,y:y,vy:92,r:15,bob:Math.random()*6,spin:0});
}

function popFx(x,y,col,n){
  for(var j=0;j<(n||8);j++)parts.push({x:x,y:y,vx:(Math.random()-0.5)*200,vy:-Math.random()*180-20,l:0.7,c:col,s:3+Math.random()*3});
}

function hitBrick(br,i){
  br.hp--;
  if(br.hp<=0){
    bricks.splice(i,1);
    A.add(10*level);
    A.sfx('pop');
    popFx(br.x+br.w/2,br.y+br.h/2,br.col,8);
    maybeDrop(br);
    if(!bricks.length)levelCleared();
    return true;
  }
  A.add(5);A.sfx('tick');
  return false;
}

function resetEffects(){
  drops=[];lasers=[];parts=[];powers={};laserAcc=0;
  paddle.w=basePadW;
  paddle.x=Math.max(paddle.w/2,Math.min(W-paddle.w/2,paddle.x));
}
function levelCleared(){
  if(advancing)return;
  advancing=true;
  A.add(100);A.sfx('sparkle');
  resetEffects();
  if(bookMode){YarnPictures.book().add(bookChoice);frozen=true;A.over('A lovely '+bookPicture.name+'!');return;}
  if(level>=LEVELS.length){
    saveHi();
    award('yarn-clear');
    A.over('You broke every picture!');
    return;
  }
  level++;
  onReach(level);
  build();serve();startBanner();A.hud();
}

function bouncePaddle(b){
  var off=(b.x-paddle.x)/(paddle.w/2);
  var sp=Math.max(ballSpeed()*0.9,Math.hypot(b.vx,b.vy));
  var a=-Math.PI/2+Math.max(-1.05,Math.min(1.05,off*1.05));
  b.vx=Math.cos(a)*sp;b.vy=Math.sin(a)*sp;
  b.y=paddle.y-paddle.h/2-b.r;
  A.sfx('step');
}

function collideBall(b){
  if(b.x<b.r){b.x=b.r;b.vx=Math.abs(b.vx);}
  if(b.x>W-b.r){b.x=W-b.r;b.vx=-Math.abs(b.vx);}
  if(b.y<b.r+28){b.y=b.r+28;b.vy=Math.abs(b.vy);}
  if(!b.stuck&&b.vy>0&&b.y+b.r>=paddle.y-paddle.h/2&&b.y<paddle.y+paddle.h/2&&Math.abs(b.x-paddle.x)<paddle.w/2+b.r){
    if(powerActive('sticky')){
      b.stuck=true;b.vx=0;b.vy=0;
      b.stickOff=Math.max(-paddle.w/2+8,Math.min(paddle.w/2-8,b.x-paddle.x));
      b.y=paddle.y-paddle.h/2-b.r;A.sfx('step');
    }else bouncePaddle(b);
  }
  for(var i=bricks.length-1;i>=0;i--){
    var r=bricks[i];
    var cx=Math.max(r.x,Math.min(b.x,r.x+r.w)),cy=Math.max(r.y,Math.min(b.y,r.y+r.h));
    var dx=b.x-cx,dy=b.y-cy;
    if(dx*dx+dy*dy<b.r*b.r){
      if(Math.abs(dx)>Math.abs(dy))b.vx=dx>0?Math.abs(b.vx):-Math.abs(b.vx);
      else b.vy=dy>0?Math.abs(b.vy):-Math.abs(b.vy);
      // nudge out
      if(Math.abs(dx)>Math.abs(dy))b.x=dx>0?r.x+r.w+b.r:r.x-b.r;
      else b.y=dy>0?r.y+r.h+b.r:r.y-b.r;
      hitBrick(r,i);
      if(A.state!=='play'||advancing)return;
      break;
    }
  }
}

function update(dt){
  if(frozen)return;
  advancing=false;
  if(banner>0){banner-=dt;if(banner<0)banner=0;}

  var k=A.keys,sp=380;
  if(k.ArrowLeft||k.a||k.A)paddle.x-=sp*dt;
  if(k.ArrowRight||k.d||k.D)paddle.x+=sp*dt;
  paddle.x=Math.max(paddle.w/2,Math.min(W-paddle.w/2,paddle.x));

  // power timers
  Object.keys(powers).forEach(function(id){
    powers[id]-=dt;
    if(powers[id]<=0){
      delete powers[id];
      if(id==='wide'){
        paddle.w=basePadW;
        paddle.x=Math.max(paddle.w/2,Math.min(W-paddle.w/2,paddle.x));
      }
    }
  });

  var slow=powerActive('slow')?0.62:1;
  var canMove=banner<=0;
  balls.forEach(function(b){
    if(advancing||A.state!=='play')return;
    if(b.stuck){b.x=paddle.x+(b.stickOff||0);b.y=paddle.y-paddle.h/2-b.r;}
    else if(canMove){
      var steps=3;
      for(var s=0;s<steps;s++){
        b.x+=b.vx*dt*slow/steps;b.y+=b.vy*dt*slow/steps;
        collideBall(b);
        if(A.state!=='play'||advancing)return;
      }
    }
    b.spin+=dt*(Math.abs(b.vx)+Math.abs(b.vy))/40;
  });
  if(A.state!=='play'||advancing){advancing=false;return;}

  // lost balls
  var stayed=balls.filter(function(b){return b.y<=H+24;});
  if(stayed.length<balls.length)A.sfx('oops');
  balls=stayed;
  if(!balls.length){
    lives--;A.hud();
    if(lives<=0){A.over('Out of yarn!');return;}
    serve();
  }

  // lasers
  if(powerActive('laser')&&banner<=0){
    laserAcc+=dt;
    while(laserAcc>=0.28){
      laserAcc-=0.28;
      var y0=paddle.y-paddle.h/2-4;
      lasers.push({x:paddle.x-paddle.w*0.32,y:y0,w:5,h:18,vy:-440});
      lasers.push({x:paddle.x+paddle.w*0.32,y:y0,w:5,h:18,vy:-440});
      A.sfx('tick');
    }
  }
  for(var li=lasers.length-1;li>=0;li--){
    var L=lasers[li];
    L.y+=L.vy*dt;
    if(L.y+L.h<20){lasers.splice(li,1);continue;}
    for(var bi=bricks.length-1;bi>=0;bi--){
      var br=bricks[bi];
      if(L.x+L.w>br.x&&L.x<br.x+br.w&&L.y<br.y+br.h&&L.y+L.h>br.y){
        lasers.splice(li,1);
        hitBrick(br,bi);
        break;
      }
    }
    if(A.state!=='play'||advancing)break;
  }
  if(A.state!=='play'||advancing){advancing=false;return;}


  // drops
  for(var di=drops.length-1;di>=0;di--){
    var d=drops[di];
    d.y+=d.vy*dt;d.spin+=dt*4;d.bob+=dt*6;
    if(d.y-d.r>H){drops.splice(di,1);continue;}
    if(d.y+d.r>=paddle.y-paddle.h/2-2&&d.y-d.r<=paddle.y+paddle.h/2+6&&Math.abs(d.x-paddle.x)<=paddle.w/2+d.r){
      drops.splice(di,1);
      applyPower(d.type);
      popFx(d.x,d.y,PUP[d.type].color,10);
      A.add(15);
    }
  }

  parts=parts.filter(function(p){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=300*dt;p.l-=dt;return p.l>0;});
}

function rr(c,x,y,w,h,r){KRR(c,x,y,w,h,r);}

function drawYarn(c,x,y,r,rot,col){
  if(window.ClassicCabinet)return ClassicCabinet.yarn(c,x,y,r,rot,col);
  col=col||'#ff6f9c';
  c.save();c.translate(x,y);c.rotate(rot||0);
  c.fillStyle=col;c.beginPath();c.arc(0,0,r,0,7);c.fill();
  c.strokeStyle='#5a1830';c.lineWidth=Math.max(1,r*0.12);c.stroke();
  c.strokeStyle='#ffd1e0';c.lineWidth=Math.max(1,r*0.16);
  for(var i=-2;i<=2;i++){c.beginPath();c.ellipse(0,0,r*0.92,Math.abs(i)*r*0.28+1,i*0.55,0,7);c.stroke();}
  c.fillStyle='#ffffff99';c.beginPath();c.ellipse(-r*0.3,-r*0.35,r*0.28,r*0.18,0.4,0,7);c.fill();
  c.restore();
}

function drawBrick(c,r){
  if(window.ClassicCabinet)return ClassicCabinet.brick(c,r);
  rr(c,r.x,r.y,r.w,r.h,4);
  c.fillStyle=r.col;c.fill();
  if(r.maxHp>1&&r.hp>1){
    c.strokeStyle='#f6e27a';c.lineWidth=2.2;c.stroke();
    c.strokeStyle='#b8860b';c.lineWidth=1;c.stroke();
  }else{
    c.strokeStyle='rgba(60,30,70,.35)';c.lineWidth=1;c.stroke();
  }
  c.fillStyle='rgba(255,255,255,.45)';
  rr(c,r.x+3,r.y+2,r.w-6,3.2,1.5);c.fill();
  c.fillStyle='rgba(0,0,0,.12)';
  rr(c,r.x+3,r.y+r.h-4,r.w-6,2.2,1);c.fill();
  if(r.maxHp>1&&r.hp===1){
    c.strokeStyle='rgba(60,20,40,.7)';c.lineWidth=1.2;c.lineCap='round';
    c.beginPath();
    c.moveTo(r.x+4,r.y+5);c.lineTo(r.x+r.w*0.45,r.y+r.h-4);
    c.moveTo(r.x+r.w*0.4,r.y+3);c.lineTo(r.x+r.w-5,r.y+r.h-5);
    c.moveTo(r.x+8,r.y+r.h-3);c.lineTo(r.x+r.w*0.7,r.y+6);
    c.stroke();
    c.fillStyle='rgba(40,20,30,.12)';rr(c,r.x,r.y,r.w,r.h,4);c.fill();
  }
}

function drawHeartIcon(c,x,y,s,col){
  c.save();c.translate(x,y);c.scale(s,s);
  c.fillStyle=col||'#ff5b7a';
  c.beginPath();c.moveTo(0,6);
  c.bezierCurveTo(-10,0,-9,-8,0,-3);
  c.bezierCurveTo(9,-8,10,0,0,6);
  c.fill();c.strokeStyle='#a01840';c.lineWidth=1.1/s;c.stroke();
  c.fillStyle='rgba(255,255,255,.55)';c.beginPath();c.ellipse(-2.2,-1.6,2,1.3,0.5,0,7);c.fill();
  c.restore();
}

function drawDrop(c,d){
  var bob=Math.sin(d.bob)*2;
  var x=d.x,y=d.y+bob;
  c.save();c.translate(x,y);
  // capsule
  c.fillStyle='rgba(20,10,40,.2)';c.beginPath();c.arc(1,2,d.r+1,0,7);c.fill();
  var bg=PUP[d.type]?PUP[d.type].color:'#fff';
  c.fillStyle='#fff';c.beginPath();c.arc(0,0,d.r,0,7);c.fill();
  c.strokeStyle='#5a3a80';c.lineWidth=1.6;c.stroke();
  c.fillStyle=bg;c.beginPath();c.arc(0,0,d.r-3.2,0,7);c.fill();
  if(d.type==='wide'){
    c.fillStyle='#fff3e6';rr(c,-8,0,16,5,2.5);c.fill();c.strokeStyle='#d9a37a';c.lineWidth=1;c.stroke();
    c.fillStyle='#ffb3c8';[-5,0,5].forEach(function(t){c.beginPath();c.arc(t,-1,2,0,7);c.fill();});
  }else if(d.type==='multi'){
    drawYarn(c,-5.5,-3.5,5,d.spin,'#ff6f9c');
    drawYarn(c,5.5,-3.5,5,d.spin+0.8,'#ffb3c8');
    drawYarn(c,0,5.2,5,d.spin+1.6,'#ffe27d');
  }else if(d.type==='slow'){
    drawYarn(c,0,1,6.2,d.spin*0.3,'#7cc8ff');
    c.strokeStyle='#2a4a80';c.lineWidth=1.4;c.beginPath();c.moveTo(-6,8);c.lineTo(0,11);c.lineTo(6,8);c.stroke();
  }else if(d.type==='sticky'){
    c.fillStyle='#ffb3c8';
    c.beginPath();c.ellipse(0,2,6,5,0,0,7);c.fill();
    [[-5,-3],[0,-5],[5,-3]].forEach(function(p){c.beginPath();c.arc(p[0],p[1],2.4,0,7);c.fill();});
    c.fillStyle='#ff7aa2';c.beginPath();c.ellipse(0,3,3,2.2,0,0,7);c.fill();
  }else if(d.type==='life'){
    drawHeartIcon(c,0,-1,0.9,'#ff5b7a');
  }else if(d.type==='laser'){
    c.strokeStyle='#fff';c.lineWidth=3.4;c.lineCap='round';
    c.beginPath();c.moveTo(-5,7);c.lineTo(-7,-7);c.moveTo(5,7);c.lineTo(7,-7);c.stroke();
    c.strokeStyle='#ffe27d';c.lineWidth=2.2;
    c.beginPath();c.moveTo(-5,7);c.lineTo(-7,-7);c.moveTo(5,7);c.lineTo(7,-7);c.stroke();
    c.fillStyle='#ff8fab';c.beginPath();c.arc(0,3,3,0,7);c.fill();
    c.fillStyle='#fff6b0';c.beginPath();c.arc(0,3,1.3,0,7);c.fill();
  }
  c.restore();
}

function drawPaddle(c){
  var x=paddle.x,y=paddle.y,w=paddle.w,h=paddle.h;
  // glow if laser or sticky
  if(powerActive('laser')){
    c.fillStyle='rgba(255,226,125,.28)';c.beginPath();c.ellipse(x,y,w/2+8,h/2+10,0,0,7);c.fill();
  }
  if(powerActive('sticky')){
    c.fillStyle='rgba(255,140,180,.25)';c.beginPath();c.ellipse(x,y,w/2+6,h/2+8,0,0,7);c.fill();
  }
  rr(c,x-w/2,y-h/2,w,h,7);
  c.fillStyle='#fff3e6';c.fill();
  c.strokeStyle=powerActive('sticky')?'#ff7aa2':'#d9a37a';c.lineWidth=2;c.stroke();
  c.fillStyle='#ffb3c8';
  var n=powerActive('wide')?6:4;
  for(var t=0;t<n;t++){
    var px=x-w*0.36+t*(w*0.72)/Math.max(1,n-1);
    c.beginPath();c.arc(px,y-1,3.3,0,7);c.fill();
  }
  if(powerActive('laser')){
    c.strokeStyle='#ffe27d';c.lineWidth=2.2;c.lineCap='round';
    c.beginPath();c.moveTo(x-w*0.32,y-h/2);c.lineTo(x-w*0.38,y-h/2-10);
    c.moveTo(x+w*0.32,y-h/2);c.lineTo(x+w*0.38,y-h/2-10);c.stroke();
  }
  var look=0;
  if(balls[0])look=(balls[0].x-x)/60;
  KCat(c,x,y+22,11,'#f6a04d',{stripes:'#d97a28',look:look});
}

function drawPowers(c){
  var ids=PUP_ORDER.filter(powerActive);
  if(!ids.length)return;
  var x=8,y=32;
  ids.forEach(function(id){
    var spec=PUP[id],left=powers[id],frac=Math.max(0,Math.min(1,left/spec.time));
    var w=110;
    rr(c,x,y,w,16,8);c.fillStyle='rgba(20,12,50,.55)';c.fill();
    rr(c,x,y,Math.max(10,w*frac),16,8);c.fillStyle=spec.color;c.globalAlpha=0.9;c.fill();c.globalAlpha=1;
    c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=1;rr(c,x,y,w,16,8);c.stroke();
    c.fillStyle='#2a2140';c.font='bold 9px ui-rounded,system-ui';c.textAlign='left';c.textBaseline='middle';
    c.fillText(spec.name,x+7,y+9);
    c.fillStyle='#2a2140';c.font='bold 9px ui-rounded,system-ui';c.textAlign='right';
    c.fillText(Math.ceil(left)+'s',x+w-5,y+9);
    y+=18;
  });
  c.textBaseline='alphabetic';
}

function drawBanner(c){
  if(banner<=0)return;
  var t=banner,fade=t>1.55? (1.85-t)/0.3 : (t<0.3?t/0.3:1);
  c.save();c.globalAlpha=Math.max(0,Math.min(1,fade));
  var by=H*0.42;
  rr(c,40,by-36,W-80,86,18);
  c.fillStyle='#2a1d58f0';c.fill();
  c.strokeStyle='#ffe27d';c.lineWidth=3;c.stroke();
  c.fillStyle='#ffe27d';c.font='800 32px ui-rounded,system-ui';c.textAlign='center';c.textBaseline='middle';
  c.fillText(bookMode?'Your picture!':'Level '+level+'!',W/2,by-8);
  c.fillStyle='#fff';c.font='700 16px ui-rounded,system-ui';
  c.fillText(bannerName||'',W/2,by+22);
  // sparkles
  c.fillStyle='#ffe27d';
  for(var i=0;i<6;i++){
    var ang=(window.ClassicCabinet&&ClassicCabinet.reduced()?0:A.t*2)+i*1.1,sx=W/2+Math.cos(ang)*110,sy=by+Math.sin(ang*1.3)*28;
    c.beginPath();c.arc(sx,sy,2,0,7);c.fill();
  }
  c.restore();c.textBaseline='alphabetic';
}

function draw(c){
  var g=c.createLinearGradient(0,0,0,H);
  g.addColorStop(0,'#2a1d58');g.addColorStop(0.55,'#4a3488');g.addColorStop(1,'#6a4fb6');
  c.fillStyle=g;c.fillRect(0,0,W,H);
  if(window.ClassicCabinet)ClassicCabinet.bg(c,'yarn');else KStars(c,W,H,A.t*12);

  c.fillStyle='rgba(255,255,255,.16)';c.fillRect(0,0,W,28);
  c.fillStyle='#fff';c.font='bold 14px ui-rounded,system-ui';c.textAlign='left';c.textBaseline='alphabetic';
  c.fillText(bookMode?'Picture':'Level '+level,10,19);
  var pic=bookMode?bookPicture:LEVELS[Math.max(0,level-1)];
  if(pic&&banner<=0){
    c.fillStyle='rgba(255,255,255,.8)';c.font='bold 11px ui-rounded,system-ui';
    c.fillText(pic.name,86,19);
  }
  for(var i=0;i<lives;i++)KCat(c,W-18-i*24,15,8,'#f6a04d');

  bricks.forEach(function(r){drawBrick(c,r);});
  if(!window.ClassicCabinet||!ClassicCabinet.reduced())parts.forEach(function(p){c.fillStyle=p.c;c.globalAlpha=Math.max(0,p.l/0.7);c.beginPath();c.arc(p.x,p.y,p.s||3,0,7);c.fill();});
  c.globalAlpha=1;
  lasers.forEach(function(L){
    c.fillStyle='rgba(255,226,125,.35)';rr(c,L.x-3,L.y,L.w+6,L.h+4,3);c.fill();
    var lg=c.createLinearGradient(L.x,L.y+L.h,L.x,L.y);
    lg.addColorStop(0,'#ffe27d');lg.addColorStop(1,'#fffce8');
    c.fillStyle=lg;rr(c,L.x-1,L.y,L.w+2,L.h,2);c.fill();
    c.fillStyle='#ff9ab8';c.fillRect(L.x,L.y,L.w,Math.max(8,L.h*0.35));
  });
  drops.forEach(function(d){drawDrop(c,d);});
  drawPaddle(c);
  balls.forEach(function(b){if(!b.stuck&&window.ClassicCabinet&&!ClassicCabinet.reduced()){const len=Math.hypot(b.vx,b.vy)||1;for(let i=3;i>=1;i--){c.globalAlpha=.07*(4-i);c.fillStyle='#ffe4a9';c.beginPath();c.arc(b.x-b.vx/len*i*5,b.y-b.vy/len*i*5,b.r*(1-i*.16),0,7);c.fill();}c.globalAlpha=1;}drawYarn(c,b.x,b.y,b.r,b.spin);});
  drawPowers(c);
  drawBanner(c);

  var anyStuck=balls.some(function(b){return b.stuck;});
  if(anyStuck&&A.state==='play'&&banner<=0){
    c.fillStyle='#fff';c.textAlign='center';c.font='bold 15px ui-rounded,system-ui';
    c.fillText('Tap or press Space to launch',W/2,H/2+70);
  }
}

A=new Arcade({
  id:'yarn',title:'Yarn Breaker',w:W,h:H,legacyOpt:'normal',
  options:[{label:'Normal',value:'normal'},{label:'Easy',value:'easy'},{label:'Picture book',value:'book'}],maxPixels:2000000,
  help:'Bounce the yarn ball with your paw and break every picture. Catch falling gifts for a bigger paw, extra yarn balls, a slower ball, a sticky paw, laser whiskers, or an extra life. Easy is slower and drops more gifts. Your best score and highest level are saved. Open Pictures for favorite replays and six little wonders.',
  reset:reset,update:update,draw:draw,
  info:function(){if(bookMode)return 'Picture book · Lives <b>'+lives+'</b>';return (diff==='easy'?'Easy':'Normal')+' · Lives <b>'+lives+'</b>';},
  extraOver:function(){if(bookMode)return '<br>Picture shelf · '+bookPicture.name;return '<br>Highest level: <b>'+Math.max(hiLevel||0,readHi(),level)+'</b>';},
  key:function(k){if(k===' '||k==='ArrowUp')launch();}
});

if(window.ClassicLibrary)ClassicLibrary.guardScore(A,'book','kittyClassic_yarn_best_book');
if(window.YarnPictures)YarnPictures.install({A,originals:LEVELS,start:(id,speed)=>{bookChoice=id;bookSpeed=speed;A.opt='book';A.start();},state:()=>({active:bookMode,picture:bookChoice,speed:diff})});
var drag=false;
A.canvas.addEventListener('pointerdown',function(e){if(A.state!=='play')return;drag=true;paddle.x=A.pt(e).x;if(banner<=0)launch();});
window.addEventListener('pointermove',function(e){if(drag&&A.state==='play')paddle.x=A.pt(e).x;});
window.addEventListener('pointerup',function(){drag=false;});A.canvas.addEventListener('pointercancel',function(){drag=false;});window.addEventListener('blur',function(){drag=false;});

function snapshot(){
  return {
    book:bookMode,picture:bookMode?bookChoice:null,diff:diff,lives:lives,level:level,score:A.score,state:A.state,banner:banner,bannerName:bannerName,
    frozen:frozen,hiLevel:readHi(),
    paddle:{x:paddle.x,y:paddle.y,w:paddle.w,h:paddle.h},
    balls:balls.map(function(b){return {x:b.x,y:b.y,vx:b.vx,vy:b.vy,r:b.r,stuck:b.stuck};}),
    bricks:bricks.map(function(r){return {x:r.x,y:r.y,w:r.w,h:r.h,hp:r.hp,maxHp:r.maxHp,col:r.col};}),
    drops:drops.map(function(d){return {type:d.type,x:d.x,y:d.y};}),
    lasers:lasers.map(function(L){return {x:L.x,y:L.y,h:L.h};}),
    powers:Object.assign({},powers),
    names:LEVELS.map(function(L){return L.name;}),
    count:LEVELS.length
  };
}

function goLevel(n,keepBanner,quiet){
  level=Math.max(1,Math.min(LEVELS.length,n|0));
  drops=[];lasers=[];parts=[];powers={};laserAcc=0;
  paddle.w=basePadW;
  build();serve();
  if(keepBanner)startBanner();else banner=0;
  if(!quiet)onReach(level);
  A.hud();
}

function pose(kind,arg){
  frozen=true;
  if(A.state!=='play'){A.start();}
  banner=0;drops=[];lasers=[];parts=[];powers={};laserAcc=0;
  if(kind==='falling'){
    goLevel(2,false,true);
    spawnDrop('multi',150,250);
    spawnDrop('laser',230,220);
    paddle.x=180;serve();
  }else if(kind==='multi'){
    goLevel(4,false,true);
    paddle.x=180;serve();
    ensureThreeBalls();
    balls[0].stuck=false;balls[0].x=140;balls[0].y=300;balls[0].vx=-80;balls[0].vy=-160;
    balls[1].stuck=false;balls[1].x=200;balls[1].y=250;balls[1].vx=40;balls[1].vy=-180;
    balls[2].stuck=false;balls[2].x=260;balls[2].y=320;balls[2].vx=90;balls[2].vy=-140;
  }else if(kind==='laser'){
    goLevel(1,false,true);
    applyPower('laser');powers.laser=3.2;
    paddle.x=200;
    lasers=[{x:200-72*0.32,y:220,w:4,h:70,vy:-440},{x:200+72*0.32,y:180,w:4,h:90,vy:-440},{x:200-72*0.32,y:140,w:4,h:50,vy:-440}];
    serve();balls[0].stuck=false;balls[0].x=120;balls[0].y=280;balls[0].vx=60;balls[0].vy=-150;
  }else if(kind==='banner'){
    goLevel(arg||3,true,true);
    banner=1.2;
    paddle.x=W/2;serve();
  }else if(kind==='level'){
    goLevel(arg||8,false,true);
    paddle.x=W/2;serve();
  }else if(kind==='wide'){
    goLevel(5,false,true);
    applyPower('wide');powers.wide=6;
    spawnDrop('life',200,200);
    paddle.x=180;serve();
  }
  return snapshot();
}

window.__yarnBreaker={
  start:function(d){if(d)A.opt=d;A.start();banner=0;frozen=false;return snapshot();},
  state:snapshot,
  setLevel:function(n,keepBanner){if(A.state!=='play')A.start();goLevel(n,keepBanner);frozen=false;return snapshot();},
  skipBanner:function(){banner=0;return snapshot();},
  apply:function(type){applyPower(type);return snapshot();},
  spawnDrop:function(type,x,y){spawnDrop(type,x||180,y||160);return snapshot();},
  hit:function(i){if(bricks[i])hitBrick(bricks[i],i);return snapshot();},
  spawnLasers:function(list){
    (list||[]).forEach(function(L){
      lasers.push({x:L.x,y:L.y,w:L.w||5,h:L.h||18,vy:L.vy||(-440)});
    });
    return snapshot();
  },
  aimLasersAtLast:function(extra){
    var br=bricks[0];if(!br)return snapshot();
    var n=extra||6,i;
    for(i=0;i<n;i++){
      lasers.push({x:br.x+br.w/2-2,y:br.y+br.h+20+i*28,w:5,h:22,vy:-440});
    }
    lasers.push({x:40,y:200,w:5,h:40,vy:-440});
    lasers.push({x:300,y:260,w:5,h:40,vy:-440});
    return snapshot();
  },
  aimBallsAtLast:function(){
    var br=bricks[0];if(!br)return snapshot();
    var r=diff==='easy'?10:8, cx=br.x+br.w/2, y=br.y+br.h+r+3;
    balls=[
      {x:cx,y:y,vx:20,vy:-200,r:r,stuck:false,stickOff:0,spin:0},
      {x:cx-8,y:y+6,vx:-16,vy:-200,r:r,stuck:false,stickOff:0,spin:0},
      {x:cx+8,y:y+6,vx:16,vy:-200,r:r,stuck:false,stickOff:0,spin:0}
    ];
    return snapshot();
  },
  breakAllBut:function(n){n=n||1;while(bricks.length>n){var br=bricks[0];bricks.splice(0,1);popFx(br.x,br.y,br.col,4);}return snapshot();},
  clearAll:function(){bricks=[];levelCleared();return snapshot();},
  win:function(){level=LEVELS.length;bricks=[];levelCleared();return snapshot();},
  pose:pose,
  unfreeze:function(){frozen=false;},
  freeze:function(){frozen=true;},
  launch:launch
};
})();
