(function(){
var W=360,H=480,A,P,ball,bricks,lives,level,parts=[],diff="normal";
var COLS=['#ff8fab','#ffb86b','#ffe27d','#7ee0b5','#7cc8ff','#b79cff'];
function build(){bricks=[];var rows=Math.min(4+level,8),cols=8,bw=40,bh=16,ox=(W-cols*bw)/2+1;
  for(var r=0;r<rows;r++)for(var c=0;c<cols;c++){if(level%3===0&&(r+c)%5===0)continue;
    var hp=(level>=2&&r<Math.floor(level/2))?2:1;bricks.push({x:ox+c*bw,y:60+r*(bh+4),w:bw-4,h:bh,hp:hp,col:COLS[r%COLS.length]});}}
function serve(){ball={x:P.x,y:P.y-16,vx:0,vy:0,r:diff==="easy"?10:8,stuck:true,spin:0};}
function launch(){if(!ball.stuck)return;var sp=(diff==="easy"?180:250)+level*(diff==="easy"?12:22);var a=-Math.PI/2+(Math.random()-0.5)*0.8;ball.vx=Math.cos(a)*sp;ball.vy=Math.sin(a)*sp;ball.stuck=false;}
function reset(d){diff=d||"normal";P={x:W/2,y:H-36,w:diff==="easy"?108:72,h:diff==="easy"?18:14};lives=diff==="easy"?4:3;level=1;build();serve();parts=[];}
function update(dt){
  var k=A.keys,sp=380;if(k.ArrowLeft||k.a)P.x-=sp*dt;if(k.ArrowRight||k.d)P.x+=sp*dt;
  P.x=Math.max(P.w/2,Math.min(W-P.w/2,P.x));
  if(ball.stuck){ball.x=P.x;ball.y=P.y-16;}
  else{var steps=3;for(var s=0;s<steps;s++){ball.x+=ball.vx*dt/steps;ball.y+=ball.vy*dt/steps;collide();if(A.state!=='play')return;}}
  ball.spin+=dt*(Math.abs(ball.vx)+Math.abs(ball.vy))/40;
  parts=parts.filter(function(p){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=300*dt;p.l-=dt;return p.l>0;});
}
function collide(){var b=ball;
  if(b.x<b.r){b.x=b.r;b.vx=Math.abs(b.vx);}if(b.x>W-b.r){b.x=W-b.r;b.vx=-Math.abs(b.vx);}
  if(b.y<b.r+28){b.y=b.r+28;b.vy=Math.abs(b.vy);}
  if(b.vy>0&&b.y+b.r>=P.y-P.h/2&&b.y<P.y+P.h/2&&Math.abs(b.x-P.x)<P.w/2+b.r){
    var off=(b.x-P.x)/(P.w/2),sp=Math.hypot(b.vx,b.vy),a=-Math.PI/2+off*1.05;b.vx=Math.cos(a)*sp;b.vy=Math.sin(a)*sp;b.y=P.y-P.h/2-b.r;A.sfx('step');}
  if(b.y>H+20){lives--;A.sfx('oops');A.hud();if(lives<=0){A.over('Out of yarn!');return;}serve();return;}
  for(var i=0;i<bricks.length;i++){var r=bricks[i];
    var cx=Math.max(r.x,Math.min(b.x,r.x+r.w)),cy=Math.max(r.y,Math.min(b.y,r.y+r.h));
    var dx=b.x-cx,dy=b.y-cy;if(dx*dx+dy*dy<b.r*b.r){
      if(Math.abs(dx)>Math.abs(dy))b.vx=dx>0?Math.abs(b.vx):-Math.abs(b.vx);else b.vy=dy>0?Math.abs(b.vy):-Math.abs(b.vy);
      r.hp--;if(r.hp<=0){bricks.splice(i,1);A.add(10*level);A.sfx('pop');
        for(var j=0;j<8;j++)parts.push({x:r.x+r.w/2,y:r.y+r.h/2,vx:(Math.random()-0.5)*200,vy:-Math.random()*150,l:0.6,c:r.col});}
      else{A.add(5);A.sfx('tick');}
      if(!bricks.length){level++;A.add(100);A.sfx('sparkle');build();serve();A.hud();}
      break;}}
}
function drawYarn(c,x,y,r,rot){c.save();c.translate(x,y);c.rotate(rot);c.fillStyle='#ff6f9c';c.beginPath();c.arc(0,0,r,0,7);c.fill();
  c.strokeStyle='#ffd1e0';c.lineWidth=1.4;for(var i=-2;i<=2;i++){c.beginPath();c.ellipse(0,0,r*0.95,Math.abs(i)*r*0.3+1,i*0.6,0,7);c.stroke();}c.restore();}
function draw(c){
  var g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#3b2f7a');g.addColorStop(1,'#6a4fb6');c.fillStyle=g;c.fillRect(0,0,W,H);
  KStars(c,W,H,0);
  c.fillStyle='#ffffff22';c.fillRect(0,0,W,28);
  c.fillStyle='#fff';c.font='bold 14px system-ui';c.textAlign='left';c.fillText('Level '+level,10,19);
  for(var i=0;i<lives;i++)KCat(c,W-20-i*26,15,8,'#f6a04d');
  bricks.forEach(function(r){KRR(c,r.x,r.y,r.w,r.h,5);c.fillStyle=r.col;c.fill();c.fillStyle='#ffffff55';c.fillRect(r.x+4,r.y+3,r.w-8,3);
    if(r.hp>1){c.strokeStyle='#fff';c.lineWidth=2;c.stroke();}});
  parts.forEach(function(p){c.fillStyle=p.c;c.globalAlpha=Math.max(0,p.l/0.6);c.fillRect(p.x,p.y,4,4);});c.globalAlpha=1;
  // paddle: a kitty paw
  KRR(c,P.x-P.w/2,P.y-P.h/2,P.w,P.h,7);c.fillStyle='#fff3e6';c.fill();c.strokeStyle='#d9a37a';c.lineWidth=2;c.stroke();
  c.fillStyle='#ffb3c8';for(var t=-1.5;t<=1.5;t++){c.beginPath();c.arc(P.x+t*12,P.y-1,3.4,0,7);c.fill();}
  KCat(c,P.x,P.y+22,11,'#f6a04d',{stripes:'#d97a28',look:(ball.x-P.x)/60});
  drawYarn(c,ball.x,ball.y,ball.r,ball.spin);
  if(ball.stuck&&A.state==='play'){c.fillStyle='#fff';c.textAlign='center';c.font='bold 15px system-ui';c.fillText('Tap or press Space to launch',W/2,H/2+60);}
}
A=new Arcade({id:'yarn',title:'Yarn Breaker',w:W,h:H,legacyOpt:'normal',options:[{label:'Normal',value:'normal'},{label:'Easy',value:'easy'}],
  help:'Bounce the yarn ball with your paw and break every brick. Hit the ball with the edge of the paw to aim. Easy uses a bigger paw and a slower ball. Each level keeps its own high score.',
  reset:reset,update:update,draw:draw,info:function(){return (diff==='easy'?'Easy':'Normal')+' · Lives <b>'+lives+'</b>';},
  key:function(k){if(k===' '||k==='ArrowUp')launch();}});
var drag=false;
A.canvas.addEventListener('pointerdown',function(e){if(A.state!=='play')return;drag=true;P.x=A.pt(e).x;launch();});
window.addEventListener('pointermove',function(e){if(drag&&A.state==='play')P.x=A.pt(e).x;});
window.addEventListener('pointerup',function(){drag=false;});
})();
