(function(){
var W=360,H=480,A,me,shots,dots,mice,dir,wave,lives,cool,inv,boom,stepT,ufo,targetX=null,diff="normal",shield=0,drops=[];
var voyage=null,voyageBook=null;
function spawn(){mice=[];var rows=Math.min((diff==="easy"?2:3)+Math.floor(wave/(diff==="hard"?1.5:2)),diff==="easy"?4:5),cols=7;
  for(var r=0;r<rows;r++)for(var c=0;c<cols;c++)mice.push({x:40+c*42,y:60+r*36,row:r});dir=1;stepT=0;}
function reset(d){if(d==='voyage'&&window.KitchenVoyage){voyage=new KitchenVoyage.Game();diff=d;targetX=null;syncVoyage();document.getElementById('voyageChoice').hidden=true;return;}voyage=null;document.getElementById('voyageChoice').hidden=true;diff=d||"normal";me={x:W/2,y:H-40};shots=[];dots=[];drops=[];wave=1;lives=diff==="easy"?4:3;cool=0;inv=0;shield=0;boom=[];ufo=null;spawn();}
function fire(){if(voyage){if(A.state==='play')voyage.fire();return;}if(cool>0||A.state!=='play')return;shots.push({x:me.x,y:me.y-20});cool=0.38;A.sfx('pop');}
function update(dt){if(voyage){const k=A.keys;voyage.advance(dt,{left:k.ArrowLeft||k.a,right:k.ArrowRight||k.d,fire:k[' '],target:targetX});const events=voyage.drain();syncVoyage();for(const event of events){if(event==='fire')A.sfx('pop');else if(event==='hit')A.sfx('good');else if(event==='shield')A.sfx('tick');else if(event==='hurt')A.sfx('oops');else if(event==='clear'){getVoyageBook().add(KitchenVoyage.WAVES[voyage.wave-1].id);A.sfx('fanfare');}}
 if(voyage.phase==='choice')showChoice();else if(voyage.phase==='won'||voyage.phase==='lost'){document.getElementById('voyageChoice').hidden=true;A.over(voyage.phase==='won'?'A lovely kitchen voyage!':'The kitchen can wait. Try again!');}return;}

  var k=A.keys;if(k.ArrowLeft||k.a)me.x-=230*dt;if(k.ArrowRight||k.d)me.x+=230*dt;
  if(targetX!==null){var d=targetX-me.x;me.x+=Math.max(-260*dt,Math.min(260*dt,d));fire();}
  me.x=Math.max(20,Math.min(W-20,me.x));cool-=dt;inv-=dt;if(k[' '])fire();
  shots.forEach(function(s){s.y-=420*dt;});shots=shots.filter(function(s){return s.y>-10;});
  // mice march: faster as fewer remain and higher waves
  var mul=diff==="easy"?0.7:diff==="hard"?1.25:1;var sp=(12+wave*4)*mul*(1+(1-mice.length/35)*1.5);var edge=false;
  mice.forEach(function(m){m.x+=dir*sp*dt;if(m.x<18||m.x>W-18)edge=true;});
  if(edge){dir*=-1;mice.forEach(function(m){m.y+=14;m.x+=dir*2;});}
  var rate=(diff==="easy"?0.25:diff==="hard"?0.55:0.4)+wave*(diff==="easy"?0.1:0.16);if(mice.length&&Math.random()<rate*dt){var m=mice[Math.floor(Math.random()*mice.length)];dots.push({x:m.x,y:m.y+10,vy:95+wave*8});}
  dots.forEach(function(d){d.y+=d.vy*dt;});dots=dots.filter(function(d){return d.y<H+10;});
  if(!ufo&&Math.random()<dt*0.08)ufo={x:-20,v:90};if(ufo){ufo.x+=ufo.v*dt;if(ufo.x>W+30)ufo=null;}
  shots=shots.filter(function(s){
    if(ufo&&Math.abs(s.x-ufo.x)<18&&Math.abs(s.y-30)<12){A.add(300);boom.push({x:ufo.x,y:30,t:0.4});ufo=null;A.sfx('sparkle');return false;}
    for(var i=0;i<mice.length;i++){var m=mice[i];if(Math.abs(s.x-m.x)<15&&Math.abs(s.y-m.y)<13){mice.splice(i,1);A.add(10*(5-Math.min(m.row,4))+wave*2);boom.push({x:m.x,y:m.y,t:0.3});A.sfx('good');if(Math.random()<(diff==='easy'?0.18:0.12))drops.push({x:m.x,y:m.y,vy:70,kind:'shield'});return false;}}
    return true;});
  boom.forEach(function(b){b.t-=dt;});boom=boom.filter(function(b){return b.t>0;});
  drops.forEach(function(p){p.y+=p.vy*dt;});drops=drops.filter(function(p){if(p.y>H+10)return false;if(Math.abs(p.x-me.x)<18&&Math.abs(p.y-me.y)<18){shield=1;A.sfx('sparkle');return false;}return true;});
  if(inv<=0)dots=dots.filter(function(d){if(Math.abs(d.x-me.x)<17&&Math.abs(d.y-me.y)<16){hurt();return false;}return true;});
  if(A.state!=='play')return;
  for(var i=0;i<mice.length;i++)if(mice[i].y>me.y-24){lives=0;A.hud();A.over('The mice got the cheese!');return;}
  if(!mice.length){wave++;A.add(250);A.sfx('fanfare');dots=[];shots=[];spawn();A.hud();}
}
function hurt(){if(shield>0){shield=0;inv=1.2;A.sfx('tick');return;}lives--;inv=1.5;A.sfx('oops');A.hud();if(lives<=0)A.over('Out of lives');}
function mouse(c,x,y,t){if(window.ClassicCabinet)return ClassicCabinet.mouse(c,x,y,t);c.save();c.translate(x,y);var wig=Math.sin(t*10+x)*2;
  c.strokeStyle='#ffb3c8';c.lineWidth=2;c.beginPath();c.moveTo(10,2);c.quadraticCurveTo(18,-6+wig,20,6);c.stroke();
  c.fillStyle='#b8b3c9';c.beginPath();c.arc(-8,-8,6,0,7);c.arc(8,-8,6,0,7);c.fill();c.fillStyle='#ffc6d6';c.beginPath();c.arc(-8,-8,3.4,0,7);c.arc(8,-8,3.4,0,7);c.fill();
  c.fillStyle='#cfcade';c.beginPath();c.ellipse(0,1,11,9,0,0,7);c.fill();
  c.fillStyle='#2a2140';c.beginPath();c.arc(-4,-1,1.8,0,7);c.arc(4,-1,1.8,0,7);c.fill();c.fillStyle='#ff7aa2';c.beginPath();c.arc(0,4,2,0,7);c.fill();c.restore();}
function draw(c){var g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#1d1840');g.addColorStop(1,'#3b2f7a');c.fillStyle=g;c.fillRect(0,0,W,H);if(window.ClassicCabinet)ClassicCabinet.bg(c,'invaders');else KStars(c,W,H,A.t);
  c.fillStyle='#8a6b4f';c.fillRect(0,H-14,W,14);c.fillStyle='#a5825f';for(var i=0;i<W;i+=30)c.fillRect(i,H-14,15,14);
  c.fillStyle='#fff';c.font='bold 13px system-ui';c.textAlign='left';c.fillText(voyage?'Voyage '+wave+'/6':'Wave '+wave,8,16);if(voyage){c.font='bold 10px system-ui';c.fillStyle='#d5f2ef';c.fillText(KitchenVoyage.WAVES[wave-1].name,8,33);}
  for(i=0;i<lives;i++)KCat(c,W-16-i*22,12,7,'#f6a04d');
  if(ufo){c.save();c.translate(ufo.x,30);c.fillStyle='#ffe27d';c.beginPath();c.moveTo(-16,6);c.lineTo(16,6);c.lineTo(10,-8);c.closePath();c.fill();c.fillStyle='#e8b93c';[-6,2,8].forEach(function(h){c.beginPath();c.arc(h,0,2.4,0,7);c.fill();});c.restore();}
  mice.forEach(function(m){mouse(c,m.x,m.y,A.t);});
  dots.forEach(function(d){c.fillStyle='#ff3355';c.shadowColor='#ff3355';c.shadowBlur=8;c.beginPath();c.arc(d.x,d.y,4,0,7);c.fill();c.shadowBlur=0;});
  shots.forEach(function(s){if(window.ClassicCabinet){ClassicCabinet.yarn(c,s.x,s.y,5,0,'#ffe4a4');return;}c.fillStyle='#ffe27d';c.beginPath();c.ellipse(s.x,s.y,3,7,0,0,7);c.fill();});
  boom.forEach(function(b){c.strokeStyle='#ffe27d';c.lineWidth=2;c.beginPath();c.arc(b.x,b.y,(0.4-b.t)*50,0,7);c.stroke();});
  drops.forEach(function(p){c.strokeStyle='#7cc8ff';c.lineWidth=3;c.beginPath();c.arc(p.x,p.y,9,0,7);c.stroke();c.fillStyle='#cfe9ff';c.beginPath();c.arc(p.x,p.y,5,0,7);c.fill();});
  if(shield){c.strokeStyle='#7cc8ff';c.lineWidth=3;c.globalAlpha=0.8;c.beginPath();c.arc(me.x,me.y,22,0,7);c.stroke();c.globalAlpha=1;}
  if(inv<=0||window.ClassicCabinet&&ClassicCabinet.reduced()||Math.floor(inv*10)%2)KCat(c,me.x,me.y,17,'#f6a04d',{stripes:'#d97a28'});
}
function getVoyageBook(){return voyageBook||(voyageBook=new ClassicLibrary.Book(KitchenVoyage.KEY,KitchenVoyage.WAVES.map(w=>w.id),{getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v)}));}
function syncVoyage(){me=voyage.me;shots=voyage.shots;dots=voyage.dots;mice=voyage.mice;wave=voyage.wave;lives=voyage.lives;boom=voyage.boom;inv=voyage.inv;shield=voyage.shield;ufo=null;drops=[];if(A){if(A.score!==voyage.score||A._voyageLives!==lives||A._voyageShield!==shield||A._voyageWave!==wave){A.score=voyage.score;A._voyageLives=lives;A._voyageShield=shield;A._voyageWave=wave;A.hud();}}}
function showChoice(){const panel=document.getElementById('voyageChoice');if(!panel.hidden)return;targetX=null;A.keys={};const next=KitchenVoyage.WAVES[voyage.wave];document.getElementById('voyageNext').textContent='Next: '+next.name+'. Choose a little helper.';const row=document.getElementById('voyagePowers');row.replaceChildren();for(const p of KitchenVoyage.POWERS){const b=document.createElement('button');b.type='button';b.dataset.voyagePower=p.id;const title=document.createElement('b'),text=document.createElement('small');const already=p.id==='wide'?voyage.wide:p.id==='quick'?voyage.quick:!!voyage.shield;title.textContent=p.name+(already?' · Ready':'');text.textContent=already?(p.id==='shield'?'Your bubble is ready. Keep it for the next wave.':'Already equipped for every remaining wave.'):p.text;b.disabled=already&&p.id!=='shield';b.append(title,text);b.setAttribute('aria-pressed',String(already));b.onclick=()=>{if(A.state!=='play'||!voyage.choose(p.id))return;panel.hidden=true;targetX=null;A.keys={};syncVoyage();A.sfx('sparkle');A.canvas.focus({preventScroll:true});};row.append(b);}panel.hidden=false;row.querySelector('button:not(:disabled)').focus({preventScroll:true});}
A=new Arcade({id:'invaders' ,title:'Kitty Invaders',w:W,h:H,legacyOpt:'normal',maxPixels:2000000,options:[{label:'Normal',value:'normal'},{label:'Easy',value:'easy'},{label:'Hard',value:'hard'},{label:'Voyage',value:'voyage'}],
  help:'Waves of mice are marching on the kitchen. Shoot them before they reach the floor, and dodge their red laser dots. Catch a blue bubble for a one-hit shield. Easy is slower and gentler; Hard is faster. Each level keeps its own high score. Voyage is a separate six-wave trip: choose a helper after each formation.',
  reset:reset,update:update,draw:draw,info:function(){if(voyage)return 'Voyage '+wave+'/6 · Lives '+lives+(shield?' · Bubble':'')+(voyage.wide?' · Wide':'')+(voyage.quick?' · Quick':'');return (diff==='easy'?'Easy':diff==='hard'?'Hard':'Normal')+' · Wave <b>'+wave+'</b> Lives <b>'+lives+'</b>'+(shield?' · Shield':'');},key:function(k){if(k===' '||k==='ArrowUp')fire();}});
if(window.ClassicLibrary)ClassicLibrary.guardScore(A,'voyage','kittyClassic_invaders_best_voyage');
A.canvas.tabIndex=0;
window.addEventListener('keydown',e=>{if(voyage&&voyage.phase==='choice'&&A.state==='play'&&e.target.closest?.('#voyageChoice')&&[' ','Enter','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))e.stopImmediatePropagation();},true);
window.KittyInvaders={snapshot:()=>({mode:diff,state:A.state,score:A.score,bitmap:A.canvas.width*A.canvas.height,progress:getVoyageBook().snapshot(),...(voyage?voyage.snapshot():{wave,lives,me:{...me},shots:shots.map(s=>({...s})),dots:dots.map(s=>({...s})),mice:mice.map(s=>({...s})),shield})})};
window.addEventListener('blur',()=>{targetX=null;});document.addEventListener('visibilitychange',()=>{if(document.hidden){targetX=null;A.keys={};}});
A.canvas.addEventListener('pointerdown',function(e){if(A.state!=='play')return;targetX=A.pt(e).x;A.canvas.setPointerCapture&&A.canvas.setPointerCapture(e.pointerId);});
A.canvas.addEventListener('pointermove',function(e){if(targetX!==null)targetX=A.pt(e).x;});
['pointerup','pointercancel'].forEach(function(ev){A.canvas.addEventListener(ev,function(){targetX=null;});});
})();
