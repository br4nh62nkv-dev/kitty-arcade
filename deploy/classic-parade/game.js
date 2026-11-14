(function(){
var W=360,H=480,COLS=15,ROWS=18,T=24,A,diff='easy';
var body,dir,queued,fish,acc,alive,justGrew,colors;
var DIRS={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1],a:[-1,0],d:[1,0],w:[0,-1],s:[0,1],A:[-1,0],D:[1,0],W:[0,-1],S:[0,1]};
var COAT=['#f6a04d','#f3d39a','#c8c0d8','#e0a070','#d4b48c','#b5793f'];

function same(a,b){return a&&b&&a[0]===b[0]&&a[1]===b[1];}
function reverse(a,b){return a&&b&&a[0]===-b[0]&&a[1]===-b[1];}
function occupied(x,y,ignoreTail){
  var n=body.length-(ignoreTail?1:0),i;
  for(i=0;i<n;i++)if(body[i].x===x&&body[i].y===y)return true;
  return false;
}
function wrap(v,max){return (v+max)%max;}
function speed(){return diff==='easy'?2.5:3.5;}

function placeFish(){
  var spots=[],x,y;
  for(y=0;y<ROWS;y++)for(x=0;x<COLS;x++)if(!occupied(x,y,false))spots.push({x:x,y:y});
  fish=spots.length?spots[Math.floor(Math.random()*spots.length)]:{x:COLS-2,y:2};
}

function reset(d){
  diff=d||'easy';
  var sx=3,sy=Math.floor(ROWS/2);
  body=[{x:sx,y:sy}];
  dir=[1,0];queued=null;acc=0;alive=true;justGrew=false;
  colors=[COAT[0]];
  placeFish();
}

function setDir(vec){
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

function step(){
  if(!alive||!A||A.state!=='play')return;
  if(queued){if(!(body.length>1&&reverse(queued,dir)))dir=queued;queued=null;}
  var hx=body[0].x+dir[0], hy=body[0].y+dir[1];
  if(diff==='easy'){hx=wrap(hx,COLS);hy=wrap(hy,ROWS);}
  else if(hx<0||hy<0||hx>=COLS||hy>=ROWS){
    alive=false;
    A.sfx('oops');
    A.over('The parade hit the fence');
    return;
  }
  var eating=fish&&hx===fish.x&&hy===fish.y;
  if(occupied(hx,hy,!eating&&!justGrew)){
    alive=false;
    A.sfx('oops');
    A.over('The parade got tangled');
    return;
  }
  body.unshift({x:hx,y:hy});
  justGrew=false;
  if(eating){
    justGrew=true;
    colors.push(COAT[kittens()%COAT.length]);
    A.add(1);
    A.sfx('good');
    awardMilestones();
    placeFish();
  }else{
    body.pop();
  }
}

function update(dt){
  if(!alive)return;
  var k=A.keys||{},key;
  for(key in DIRS)if(k[key])setDir(DIRS[key]);
  acc+=dt*speed();
  while(acc>=1&&alive&&A.state==='play'){acc-=1;step();}
}

function cell(x,y){return {x:x*T+T/2,y:y*T+T/2};}

function grass(c){
  c.fillStyle='#8fce5a';
  c.fillRect(0,0,W,H);
  var x,y,even;
  for(y=0;y<ROWS;y++)for(x=0;x<COLS;x++){
    even=(x+y)%2===0;
    c.fillStyle=even?'#97d462':'#86c64f';
    c.fillRect(x*T,y*T,T,T);
  }
  // soft sky band
  var g=c.createLinearGradient(0,0,0,36);
  g.addColorStop(0,'#bfe9ff');g.addColorStop(1,'#8fce5a00');
  c.fillStyle=g;c.fillRect(0,0,W,40);
  // little flowers
  c.fillStyle='#ff8fb8';
  [[20,70],[80,200],[300,90],[200,420],[40,400],[330,300],[140,40]].forEach(function(p,i){
    c.beginPath();c.arc(p[0],p[1],3,0,7);c.fill();
    c.fillStyle=i%2?'#ffd76a':'#c97bff';
    c.beginPath();c.arc(p[0]+6,p[1]+10,2.4,0,7);c.fill();
    c.fillStyle='#ff8fb8';
  });
}

function fence(c){
  if(diff==='easy'){
    c.strokeStyle='#ffffff55';c.lineWidth=2;c.setLineDash([6,6]);
    c.strokeRect(1,1,W-2,H-2);c.setLineDash([]);
    return;
  }
  c.fillStyle='#c48a4a';
  c.fillRect(0,0,W,6);c.fillRect(0,H-6,W,6);c.fillRect(0,0,6,H);c.fillRect(W-6,0,6,H);
  c.fillStyle='#e0b06a';
  var i;
  for(i=0;i<W;i+=16){c.fillRect(i,1,8,4);c.fillRect(i,H-5,8,4);}
  for(i=0;i<H;i+=16){c.fillRect(1,i,4,8);c.fillRect(W-5,i,4,8);}
}

function drawFish(c,x,y,t){
  c.save();c.translate(x,y);c.rotate(Math.sin(t*3)*0.1);
  var bob=Math.sin(t*5)*1.5;
  c.translate(0,bob);
  c.fillStyle='#3aa7d4';
  c.beginPath();c.ellipse(-1,0,10,6.5,0,0,7);c.fill();
  c.beginPath();c.moveTo(7,0);c.lineTo(14,-7);c.lineTo(14,7);c.closePath();c.fill();
  c.fillStyle='#c7f0ff';
  c.beginPath();c.ellipse(-2,-2,5,2.4,-0.3,0,7);c.fill();
  c.fillStyle='#163848';c.beginPath();c.arc(-5,-1,1.5,0,7);c.fill();
  c.restore();
}

function draw(c){
  grass(c);
  fence(c);
  if(fish){
    var f=cell(fish.x,fish.y);
    drawFish(c,f.x,f.y,A.t||0);
  }
  // kittens back to front (tail first)
  var i,p,col,r,look;
  for(i=body.length-1;i>=0;i--){
    p=cell(body[i].x,body[i].y);
    col=colors[i]||COAT[i%COAT.length];
    r=i===0?11:8.5;
    look=i===0?dir[0]:0;
    KCat(c,p.x,p.y+(i?Math.sin((A.t||0)*6+i)*1.2:0),r,col,{
      stripes:i===0?'#d97a28':(i%3===1?'#c48a4a':null),
      look:look
    });
  }
}

A=new Arcade({
  id:'parade',title:'Kitten Parade',w:W,h:H,legacyOpt:'normal',
  options:[{label:'Easy',value:'easy'},{label:'Normal',value:'normal'}],
  help:'Steer the mama cat around the yard and eat the fish. Each fish adds a kitten to the parade. On Easy the parade is slower and can walk through one side and come out the other. On Normal the fence stops you. Bumping your own kittens ends the round. Your best is the longest parade.',
  reset:reset,update:update,draw:draw,
  info:function(){return (diff==='easy'?'Easy':'Normal')+' · Kittens <b>'+kittens()+'</b>';},
  key:function(k){if(DIRS[k])setDir(DIRS[k]);},
  onOver:function(info){
    if(window.KittyStickers){
      KittyStickers.award('parade-first');
      if(info&&info.newBest)KittyStickers.award('parade-best');
    }
  }
});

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

window.__kittyParade={
  start:function(opt){A.opt=opt||'easy';A.start();},
  state:function(){return {state:A.state,score:A.score,len:body.length,kittens:kittens(),dir:dir.slice(),head:body[0],fish:fish&&{x:fish.x,y:fish.y},diff:diff,alive:alive};},
  dir:setDir,
  placeFish:function(x,y){fish={x:x,y:y};},
  step:step,
  growTo:function(n){
    while(kittens()<n){
      var t=body[body.length-1];
      var back=dir?[-dir[0],-dir[1]]:[-1,0];
      var nx=t.x+back[0], ny=t.y+back[1];
      if(diff==='easy'){nx=wrap(nx,COLS);ny=wrap(ny,ROWS);}
      else {nx=Math.max(0,Math.min(COLS-1,nx));ny=Math.max(0,Math.min(ROWS-1,ny));}
      body.push({x:nx,y:ny});
      colors.push(COAT[kittens()%COAT.length]);
      A.score=kittens();
    }
    if(A.hud)A.hud();
    awardMilestones();
  },
  body:function(){return body.map(function(p){return {x:p.x,y:p.y};});},
  bestKey:function(){return 'kittyClassic_parade_best_'+(A.opt||diff);}
};
})();
