/* Locally drawn scenery and toy platforms. The kitty atlas is shared with the arcade. */
(function(){
'use strict';
const COLORS=[['#ffb535','#e38a12','#ffe59b'],['#9c63f4','#6639bd','#c9a3ff'],['#23d4c4','#0b9b98','#a3fff2'],['#ff6295','#d83166','#ffc0d4'],['#46a9fa','#2373d0','#b3e2ff'],['#ff8550','#d4522e','#ffd1a8']];
const NAMES=['Garden','Treetops','Clouds','Space'];
function round(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,Math.min(r,w/2,h/2));}
function ellipse(c,x,y,rx,ry,color){c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill();}
function gradient(c,x,y,x2,y2,colors){const g=c.createLinearGradient(x,y,x2,y2);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;}
function cloud(c,x,y,s){c.save();c.translate(x,y);c.scale(s,s);ellipse(c,0,8,48,13,'#6bb4e433');ellipse(c,0,0,44,15,'#e0f6ff');ellipse(c,-20,-8,20,18,'#fff');ellipse(c,8,-16,26,25,'#fff');ellipse(c,32,-4,19,16,'#f4fcff');c.restore();}
function star(c,x,y,r,color){c.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,k=i%2?r*.46:r;c.lineTo(x+Math.cos(a)*k,y+Math.sin(a)*k);}c.closePath();c.fillStyle=color;c.fill();}
function leaves(c,x,y,s){
  function puff(px,py,r,light,dark){const g=c.createRadialGradient(px-r*.3,py-r*.5,1,px,py,r);g.addColorStop(0,light);g.addColorStop(1,dark);ellipse(c,px,py,r,r*.92,g);}
  puff(x,y+6,42*s,'#3dbe73','#078569');puff(x-20*s,y-6*s,27*s,'#70e680','#19ac6d');
  puff(x+17*s,y-13*s,34*s,'#9eef60','#37bd5c');puff(x-3*s,y-28*s,25*s,'#c4fa7c','#76d943');
  c.save();c.globalAlpha=.35;for(let i=0;i<10;i++)ellipse(c,x+(i*19%62-31)*s,y+(i*13%47-33)*s,3*s,1.3*s,'#efffb6');c.restore();
}
function flower(c,x,y,color,s){c.strokeStyle='#1c9a50';c.lineWidth=2*s;c.beginPath();c.moveTo(x,y+18*s);c.lineTo(x,y);c.stroke();for(let n=0;n<5;n++){const a=n*Math.PI*2/5;ellipse(c,x+Math.cos(a)*5*s,y+Math.sin(a)*5*s,4*s,4*s,color);}ellipse(c,x,y,2.8*s,2.8*s,'#ffe76b');}
class Renderer {
  constructor(canvas){this.canvas=canvas;this.c=canvas.getContext('2d');this.cache=new Map();this.decor={windows:0,balconies:0,flags:0,rooftopCats:0};this.atlas=new Image();this.atlas.src='../assets/kitty-celebrations-v4.png';this.width=400;this.height=500;}
  resize(){const rect=this.canvas.getBoundingClientRect(),w=Math.max(1,rect.width),h=Math.max(1,rect.height);const d=Math.min(window.devicePixelRatio||1,2,Math.sqrt(2000000/(w*h)));this.canvas.width=Math.max(1,Math.floor(w*d));this.canvas.height=Math.max(1,Math.floor(h*d));this.height=400*h/w;this.scale=this.canvas.width/400;this.cache.clear();}
  scenery(index){
    const key=index+':'+this.height;if(this.cache.has(key))return this.cache.get(key);
    const cv=document.createElement('canvas'),density=Math.min(2,Math.sqrt(1000000/(400*this.height)));cv.width=Math.floor(400*density);cv.height=Math.floor(this.height*density);const c=cv.getContext('2d');c.scale(cv.width/400,cv.height/this.height);const h=this.height;
    const skies=[['#1699ed','#70ddff','#c7f7b4'],['#1587db','#82e4f4','#85eab4'],['#218de6','#6fd9fc','#dff9ff'],['#1b1153','#3a208d','#6544b6']];
    c.fillStyle=gradient(c,0,0,0,h,skies[index]);c.fillRect(0,0,400,h);
    if(index!==3){
      const sun=c.createRadialGradient(326,67,0,326,67,90);sun.addColorStop(0,'#fff4a5c0');sun.addColorStop(1,'#fff4a500');c.fillStyle=sun;c.fillRect(230,0,170,160);ellipse(c,326,67,25,25,'#fff2a4');
      cloud(c,70,82,.75);cloud(c,349,h*.44,.65);cloud(c,190,36,.45);
    }
    if(index===0){
      ellipse(c,75,h+60,250,140,'#5ccf61');ellipse(c,330,h+40,230,110,'#47bc5c');
      c.fillStyle=gradient(c,0,h-72,0,h,['#8be554','#2fa84b']);c.fillRect(0,h-57,400,57);
      c.fillStyle='#ffffffa0';for(let i=0;i<13;i++){round(c,i*35-6,h-86,10,42,4);c.fill();}c.fillRect(0,h-74,400,5);
      for(let i=0;i<18;i++)flower(c,(i*59+13)%400,h-25+(i%3)*9,['#ff76bc','#fff4d1','#b48aff'][i%3],.6+(i%2)*.2);
      c.fillStyle=gradient(c,36,0,54,0,['#7e4f2d','#c58d4b','#a26736']);round(c,36,h-198,18,131,9);c.fill();c.strokeStyle='#e7b77b66';c.lineWidth=1.5;c.beginPath();c.moveTo(41,h-186);c.quadraticCurveTo(48,h-144,42,h-83);c.stroke();leaves(c,44,h-225,1.25);leaves(c,386,h-106,.7);
      // Tiny butterflies, kept away from the stacking edges.
      ellipse(c,75,h*.55,5,8,'#ffb754');ellipse(c,84,h*.55,5,8,'#ffd574');c.fillStyle='#8d5377';c.fillRect(79,h*.55-5,2,11);
    }else if(index===1){
      c.fillStyle='#7cb0a060';c.fillRect(14,0,16,h);c.fillRect(370,0,21,h);
      c.fillStyle=gradient(c,14,0,61,0,['#78522c','#c9914b','#936332']);c.fillRect(25,0,25,h);
      c.save();c.translate(35,h*.63);c.rotate(-.22);round(c,0,0,70,10,5);c.fill();c.restore();
      leaves(c,30,h-20,1.6);leaves(c,405,h*.65,1.1);leaves(c,5,-15,1.4);
      // Treehouse and birdhouse read as scenery, never support platforms.
      c.fillStyle='#ffd874';round(c,7,h*.36,59,46,5);c.fill();c.strokeStyle='#be833b';c.lineWidth=2;c.stroke();
      c.fillStyle='#e95c51';c.beginPath();c.moveTo(0,h*.36+2);c.lineTo(35,h*.36-28);c.lineTo(75,h*.36+2);c.fill();
      c.fillStyle='#7b57b8';round(c,27,h*.36+13,18,28,4);c.fill();c.strokeStyle='#ffe6ab';c.lineWidth=3;c.stroke();
      c.fillStyle='#db9151';round(c,351,h*.26,30,36,4);c.fill();c.fillStyle='#ec6d9a';c.beginPath();c.moveTo(343,h*.26);c.lineTo(366,h*.26-20);c.lineTo(389,h*.26);c.fill();ellipse(c,366,h*.26+15,6,7,'#72507c');
      c.strokeStyle='#ffd57f';c.lineWidth=3;c.beginPath();c.moveTo(30,h*.36+47);c.lineTo(30,h*.36+100);c.moveTo(44,h*.36+47);c.lineTo(44,h*.36+100);for(let i=0;i<5;i++){c.moveTo(30,h*.36+53+i*10);c.lineTo(44,h*.36+53+i*10);}c.stroke();
    }else if(index===2){
      c.save();c.globalAlpha=.65;c.lineWidth=10;['#ff7487','#ffbd51','#ffe484','#71df9b','#7db7ff','#be94f9'].forEach((col,i)=>{c.strokeStyle=col;c.beginPath();c.arc(63,h*.68,104-i*10,Math.PI,Math.PI*2);c.stroke();});c.restore();
      cloud(c,25,h*.73,1);cloud(c,367,h*.62,1.3);cloud(c,80,h-14,1.25);cloud(c,300,h+5,1.3);
      ellipse(c,47,h*.83,25,6,'#7cdc8b');c.fillStyle='#a98cce';c.beginPath();c.moveTo(22,h*.83);c.lineTo(52,h*.83+30);c.lineTo(72,h*.83);c.fill();
    }else{
      for(let i=0;i<65;i++){const x=(i*137+27)%400,y=(i*79+17)%Math.ceil(h);if(i%6===0)star(c,x,y,3,'#fff2c8');else ellipse(c,x,y,i%2?.8:1.3,i%2?.8:1.3,'#dce5ff');}
      const glow=c.createRadialGradient(80,h*.5,1,80,h*.5,180);glow.addColorStop(0,'#ba65ef40');glow.addColorStop(1,'#ba65ef00');c.fillStyle=glow;c.fillRect(0,0,400,h);
      c.save();c.translate(45,h*.56);c.rotate(-.4);ellipse(c,0,0,49,12,'#ffd477');ellipse(c,0,0,27,27,'#f8b664');ellipse(c,-7,-7,17,17,'#ffdb8f');c.restore();
      c.fillStyle=gradient(c,310,60,370,115,['#84f4ff','#479bcf','#6556c8']);c.beginPath();c.arc(342,85,27,0,Math.PI*2);c.fill();
      c.strokeStyle='#d2fcff66';c.lineWidth=4;c.beginPath();c.arc(342,85,20,Math.PI,Math.PI*1.65);c.stroke();
      ellipse(c,340,h+72,135,110,'#9283db');ellipse(c,302,h-5,12,4,'#7567be');ellipse(c,381,h-12,17,6,'#7567be');
    }
    this.cache.set(key,cv);if(this.cache.size>2)this.cache.delete(this.cache.keys().next().value);return cv;
  }
  block(x,y,w,color,shadow=true){
    const c=this.c,p=COLORS[color%COLORS.length];if(w<=0)return;
    if(shadow){c.fillStyle='#273a6a22';round(c,x-w/2+2,y+5,w,22,6);c.fill();}
    c.fillStyle=gradient(c,0,y,0,y+23,[p[0],p[1]]);round(c,x-w/2,y,w,23,5);c.fill();
    c.fillStyle=p[2];round(c,x-w/2,y,w,7,4);c.fill();
    c.fillStyle='#ffffff55';round(c,x-w/2+3,y+9,Math.max(1,w-6),2,1);c.fill();
    if(w>50){c.fillStyle='#ffffff13';round(c,x-w/2+6,y+13,w*.45,5,2);c.fill();}
    c.strokeStyle='#402a651a';c.lineWidth=.7;round(c,x-w/2,y,w,23,5);c.stroke();
  }
  details(block,y,game,view){
    const c=this.c,w=block.w,x=block.x,row=block.row;if(row<1||w<48)return;
    const count=Math.max(1,Math.min(7,Math.floor((w-20)/30))),gap=w/(count+1);
    for(let i=1;i<=count;i++){
      const wx=x-w/2+i*gap,ww=Math.min(12,gap*.52);c.fillStyle='#594273aa';round(c,wx-ww/2-1,y+9,ww+2,12,3);c.fill();c.fillStyle=row%3===0?'#c4f3fb':'#fff2bc';round(c,wx-ww/2,y+10,ww,9,2);c.fill();c.strokeStyle='#947b9e';c.lineWidth=.8;c.beginPath();c.moveTo(wx,y+10);c.lineTo(wx,y+19);c.moveTo(wx-ww/2,y+14.5);c.lineTo(wx+ww/2,y+14.5);c.stroke();c.fillStyle='#fff8e7';c.fillRect(wx-ww/2+1,y+10,2,3);this.decor.windows++;
    }
    // Fine seams make the landed toy blocks feel like little rooms.
    c.strokeStyle='#fff5d833';c.lineWidth=.7;c.beginPath();c.moveTo(x-w/2+6,y+21);c.lineTo(x+w/2-6,y+21);c.stroke();
    if(row<5||row%5!==0||w<80)return;
    const right=400-(x+w/2)>42,side=right?1:-1,bx=x+side*(w/2+13),by=y+22;
    c.fillStyle='#8d5d44';round(c,bx-18,by,36,5,2);c.fill();c.fillStyle='#dfac72';round(c,bx-18,by,36,2,1);c.fill();c.strokeStyle='#9d6f56';c.lineWidth=1.4;c.beginPath();c.moveTo(bx-side*8,by+5);c.lineTo(x+side*(w/2-1),by+15);c.stroke();
    if(this.atlas.complete&&this.atlas.naturalWidth){KittyCelebrate.drawKitty(c,this.atlas,Math.floor(row/5)%4,bx,by,27,'sway',view.reduced?0:game.time*.45);this.decor.rooftopCats++;}
    c.strokeStyle='#f2c78d';c.lineWidth=1.5;c.beginPath();c.moveTo(bx-17,by-8);c.lineTo(bx-17,by+1);c.moveTo(bx+17,by-8);c.lineTo(bx+17,by+1);c.moveTo(bx-17,by-5);c.lineTo(bx+17,by-5);c.stroke();this.decor.balconies++;
    const flagX=x-side*(w/2-5);c.strokeStyle='#74567f';c.lineWidth=1.6;c.beginPath();c.moveTo(flagX,y+14);c.lineTo(flagX,y-10);c.stroke();c.fillStyle=row>=20?'#ffe398':'#ff93bb';c.beginPath();c.moveTo(flagX,y-10);c.lineTo(flagX-side*17,y-6);c.lineTo(flagX,y-1);c.closePath();c.fill();this.decor.flags++;
  }
  draw(game,view){
    this.decor={windows:0,balconies:0,flags:0,rooftopCats:0};
    const c=this.c,h=this.height;c.setTransform(this.scale,0,0,this.scale,0,0);c.clearRect(0,0,400,h);
    c.drawImage(this.scenery(view.from),0,0,400,h);
    if(view.mix<1){c.globalAlpha=view.mix;c.drawImage(this.scenery(view.scene),0,0,400,h);c.globalAlpha=1;}
    else if(view.from!==view.scene)c.drawImage(this.scenery(view.scene),0,0,400,h);
    const zoom=view.zoom,ground=h-58;
    const narrow=1-game.top.w/game.config.width;
    const sway=view.reduced?0:Math.sin(game.time*2.1)*narrow*(game.mode==='little'?1.8:4)+game.lean;
    const sy=height=>ground-(height-view.camera)*zoom;
    c.save();c.translate(200+sway,ground);c.scale(zoom,zoom);c.translate(-200,-ground);
    const project=height=>ground-height+view.camera;
    for(const b of game.stack){const y=project(b.row*24);if(y>h/zoom+60||y< -70/zoom)continue;
      const age=view.time-view.landedAt,squash=!view.reduced&&b.row===view.landFloor&&age>=0&&age<.22?Math.sin(age/.22*Math.PI)*.08:0;
      c.save();if(squash){c.translate(b.x,y+23);c.scale(1+squash*.12,1-squash);c.translate(-b.x,-y-23);}this.block(b.x,y,b.w,b.color);this.details(b,y,game,view);c.restore();}
    const a=game.active;
    if(['moving','dropping'].includes(game.phase)||game.phase==='ready'){
      // A soft landing guide shows the real support interval; it never changes collision math.
      const target=game.top,gy=project(a.row*24);
      c.fillStyle='#ffffff20';round(c,target.x-target.w/2,gy,target.w,23,5);c.fill();
      c.strokeStyle='#ffffffb0';c.lineWidth=1.5;c.setLineDash([3,4]);round(c,target.x-target.w/2,gy,target.w,23,5);c.stroke();c.setLineDash([]);
      const yy=project(a.y);
      c.fillStyle='#18446318';ellipse(c,a.x,gy+17,a.w*.43,5,'#18446318');
      this.block(a.x,yy,a.w,a.color);
      // Direction cue is drawn above, so block edges remain unobscured.
      if(game.phase==='moving'||game.phase==='ready'){
        c.strokeStyle='#fff';c.lineWidth=2;c.lineCap='round';c.lineJoin='round';const dx=a.dir*9;
        c.beginPath();c.moveTo(a.x-dx,yy-10);c.lineTo(a.x+dx,yy-10);c.lineTo(a.x+dx-a.dir*5,yy-15);c.moveTo(a.x+dx,yy-10);c.lineTo(a.x+dx-a.dir*5,yy-5);c.stroke();
      }
    }
    for(const d of game.debris){c.save();c.globalAlpha=Math.min(1,(1.7-d.age)*2);c.translate(d.x,project(d.y));c.rotate(d.angle);this.block(0,0,d.w,d.color,false);c.restore();}
    c.restore();
    if(view.spark>0&&!view.reduced){for(let i=0;i<12;i++){const a=i*2.399,r=(1-view.spark)*65+12;star(c,game.top.x+sway+Math.cos(a)*r,sy(game.floor*24)-8+Math.sin(a)*r*.6,view.spark*4,'#fff4a1');}}
    // The cheering kitty rides a little lookout, safely outside the stacking lane.
    const kittyX=354,kittyY=h-30,size=Math.min(86,h*.24);
    c.fillStyle='#53418433';ellipse(c,kittyX,kittyY+5,33,5,'#53418433');
    c.fillStyle=gradient(c,320,kittyY,385,kittyY+15,['#eacaff','#9770d5']);round(c,322,kittyY-2,65,12,6);c.fill();
    if(this.atlas.complete&&this.atlas.naturalWidth){
      const dance=game.phase==='miss'?'sway':view.spark>0?'hop':game.phase==='over'?'wiggle':'sway';
      KittyCelebrate.drawKitty(c,this.atlas,[2,0,1,3][view.scene],kittyX,kittyY,size,dance,view.reduced?0:(game.phase==='over'?view.time:game.time));
    }
    if(view.scene===3){c.strokeStyle='#dbfaffaa';c.lineWidth=2;c.fillStyle='#c5f7ff17';c.beginPath();c.ellipse(kittyX,kittyY-size*.62,size*.37,size*.4,0,0,Math.PI*2);c.fill();c.stroke();}
    c.font='800 9px ui-rounded, system-ui';c.textAlign='center';c.fillStyle=view.scene===3?'#ede3ff':'#38637b';c.fillText(game.phase==='over'?'Another adventure?':'Your kitty crew',kittyX,h-9);
  }
}
window.TowerArt={Renderer,NAMES};
})();
