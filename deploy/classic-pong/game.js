(function(){
var W=360,H=480,A,me,cpu,ball,ps,cs,diff,wait,WIN=7,rally=0,bestRally=0;
function serve(dir){ball={x:W/2,y:H/2,vx:(Math.random()-0.5)*160,vy:dir*(diff==='hard'?260:220),r:8};wait=0.8;rally=0;}
function rallyKey(){return 'kittyClassic_pong_rally_'+(diff||'easy');}
function loadRally(){try{return +localStorage.getItem(rallyKey())||0;}catch(e){return 0;}}
function saveRally(){if(rally>bestRally){bestRally=rally;try{localStorage.setItem(rallyKey(),String(bestRally));}catch(e){} if(window.KittyStickers)KittyStickers.award('pong-best');}}
function reset(d){diff=d||'easy';me={x:W/2,y:H-30,w:70};cpu={x:W/2,y:30,w:70};ps=0;cs=0;rally=0;bestRally=loadRally();serve(1);}
function point(mine){saveRally();if(mine){ps++;A.add(diff==='hard'?200:100);A.sfx('good');}else{cs++;A.sfx('oops');}A.hud();
  if(ps>=WIN){A.add(diff==='hard'?1000:500);A.over('You win the match!');return;}
  if(cs>=WIN){A.over('Computer kitty wins');return;}serve(mine?-1:1);}
function update(dt){
  var k=A.keys;if(k.ArrowLeft||k.a)me.x-=400*dt;if(k.ArrowRight||k.d)me.x+=400*dt;
  me.x=Math.max(me.w/2,Math.min(W-me.w/2,me.x));
  // computer: easy is slow and lazy, hard predicts the ball
  var target=W/2,spd=diff==='hard'?330:170;
  if(ball.vy<0){target=ball.x;if(diff==='hard'){var t=(ball.y-cpu.y)/-ball.vy,x=ball.x+ball.vx*t;while(x<0||x>W){x=x<0?-x:2*W-x;}target=x;}else target+=Math.sin(A.t*2)*22;}
  var d=target-cpu.x;cpu.x+=Math.max(-spd*dt,Math.min(spd*dt,d));cpu.x=Math.max(cpu.w/2,Math.min(W-cpu.w/2,cpu.x));
  if(wait>0){wait-=dt;return;}
  var steps=3;for(var s=0;s<steps;s++){ball.x+=ball.vx*dt/steps;ball.y+=ball.vy*dt/steps;
    if(ball.x<ball.r){ball.x=ball.r;ball.vx*=-1;}if(ball.x>W-ball.r){ball.x=W-ball.r;ball.vx*=-1;}
    hit(me,1);hit(cpu,-1);
    if(ball.y>H+15){point(false);return;}if(ball.y<-15){point(true);return;}}
}
function hit(p,side){var py=p.y-side*8;
  if((side===1&&ball.vy>0&&ball.y+ball.r>=py&&ball.y<p.y+10)||(side===-1&&ball.vy<0&&ball.y-ball.r<=py&&ball.y>p.y-10)){
    if(Math.abs(ball.x-p.x)<p.w/2+ball.r){var off=(ball.x-p.x)/(p.w/2),sp=Math.min(Math.hypot(ball.vx,ball.vy)*1.05,diff==='hard'?620:480);
      var a=off*1.0;ball.vx=Math.sin(a)*sp;ball.vy=-side*Math.cos(a)*sp;ball.y=py-side*ball.r;rally++;if(rally>bestRally)bestRally=rally;A.sfx('step');}}}
function paw(c,p,col,face){KRR(c,p.x-p.w/2,p.y-8,p.w,16,8);c.fillStyle=col;c.fill();c.strokeStyle='#00000033';c.lineWidth=2;c.stroke();
  c.fillStyle='#ffb3c8';for(var t=-1.5;t<=1.5;t++){c.beginPath();c.arc(p.x+t*12,p.y,3.4,0,7);c.fill();}}
function draw(c){c.fillStyle='#2f8f6a';c.fillRect(0,0,W,H);c.fillStyle='#35a079';for(var i=0;i<8;i++)c.fillRect(0,i*60,W,30);
  c.strokeStyle='#ffffffaa';c.lineWidth=3;c.setLineDash([10,10]);c.beginPath();c.moveTo(0,H/2);c.lineTo(W,H/2);c.stroke();c.setLineDash([]);
  c.beginPath();c.arc(W/2,H/2,40,0,7);c.stroke();
  c.fillStyle='#ffffffcc';c.font='bold 54px system-ui';c.textAlign='center';c.fillText(cs,W/2,H/2-60);c.fillText(ps,W/2,H/2+100);
  KCat(c,30,H/2-30,16,'#888',{dark:'#333',eye:'#1d6b34'});KCat(c,W-30,H/2+30,16,'#f6a04d',{stripes:'#d97a28'});
  c.font='bold 11px system-ui';c.fillStyle='#fff';c.fillText('CPU',30,H/2);c.fillText('YOU',W-30,H/2+60);
  paw(c,cpu,'#d0d0d8');paw(c,me,'#fff3e6');
  c.fillStyle='#fff';c.beginPath();c.arc(ball.x,ball.y,ball.r,0,7);c.fill();c.strokeStyle='#ff6f9c';c.lineWidth=2;c.beginPath();c.arc(ball.x,ball.y,ball.r-3,0.3,2.6);c.stroke();
  if(wait>0&&A.state==='play'){c.fillStyle='#fff';c.font='bold 16px system-ui';c.fillText('Get ready',W/2,H/2+30);}
}
A=new Arcade({id:'pong',title:'Paw Pong',w:W,h:H,options:[{label:'Easy',value:'easy'},{label:'Hard',value:'hard'}],
  help:'Bat the ball past the computer kitty. First to 7 points wins. Pick a level, then Start. Each level keeps its own high score.',
  reset:reset,update:update,draw:draw,info:function(){return (diff==='hard'?'Hard':'Easy')+' <b>'+ps+'-'+cs+'</b> · Rally <b>'+rally+'</b>';},extraOver:function(){return '<br>Longest rally: <b>'+bestRally+'</b>';},onOver:function(){saveRally();}});
var drag=false;
A.canvas.addEventListener('pointerdown',function(e){if(A.state!=='play')return;drag=true;me.x=A.pt(e).x;});
window.addEventListener('pointermove',function(e){if(drag&&A.state==='play')me.x=A.pt(e).x;});
window.addEventListener('pointerup',function(){drag=false;});
})();
