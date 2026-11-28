/* The same vehicle photographs and exact trim, with a quiet wet-floor response. */
(function(){
'use strict';
const A=CarWashArt,M=CarWash,Base=A.Art;
class GarageArt extends Base{
 constructor(canvas){super(canvas);this.runoff=[];this.floorWet=0;this.profileKey='';this.profile=new Uint16Array(800);this.shelf=new Map();}
 wetStroke(x,y,stage,offset=0){if(!this.ready||![0,2].includes(stage))return;this.floorWet=Math.min(1,this.floorWet+.045);if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  if(this.profileKey!==this.maskKey){this.profileKey=this.maskKey;this.profile.fill(0);const pixels=this.mask.getContext('2d').getImageData(0,0,800,500).data;for(let yy=150;yy<460;yy++)for(let xx=0;xx<800;xx++)if(pixels[(yy*800+xx)*4+3]>128)this.profile[xx]=yy;}
  for(const dx of [-9,9]){const xx=Math.max(0,Math.min(799,Math.round(x+dx))),bottom=this.profile[xx];if(bottom&&this.runoff.length<18)this.runoff.push({x:xx+offset,y:bottom-1,age:0,vy:35,life:.9});}
 }
 update(dt){super.update(dt);this.floorWet=Math.max(0,this.floorWet-dt*.012);this.runoff=this.runoff.filter(d=>(d.age+=dt)<d.life&&d.y<479);for(const d of this.runoff){d.vy+=dt*150;d.y+=d.vy*dt;}}
 draw(s){super.draw(s);if(!this.ready)return;const c=this.ctx;c.save();c.translate(this.x,this.y);c.scale(this.scale,this.scale);
  if(this.floorWet>0){const wave=this.reduced?0:Math.sin(s.time*1.7)*2;c.globalAlpha=this.floorWet*.25;c.fillStyle='#b7eafa';c.beginPath();c.ellipse(407,464,230,13+wave*.25,0,0,7);c.fill();c.strokeStyle='#fffbe9';c.lineWidth=2;for(const [x,r]of [[290,42],[440,68],[545,29]]){c.beginPath();c.ellipse(x,463,r,4+wave*.15,0,0,7);c.stroke();}}
  for(const d of this.runoff){c.globalAlpha=Math.max(0,1-d.age/d.life)*.75;c.fillStyle='#a9e9f7';c.beginPath();c.ellipse(d.x,d.y,2.1,5,0,0,7);c.fill();}c.restore();
 }
 savedPreview(canvas,value){const d=M.design(value);if(!d||!this.ready)return false;const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;c.clearRect(0,0,w,h);const bg=c.createLinearGradient(0,0,0,h);bg.addColorStop(0,'#f3fbff');bg.addColorStop(1,'#d8ece9');c.fillStyle=bg;c.fillRect(0,0,w,h);const k=Math.min(w/800,h/500);c.save();c.translate((w-800*k)/2,(h-500*k)/2);c.scale(k,k);c.fillStyle='#35596320';c.beginPath();c.ellipse(400,442,280,14,0,0,7);c.fill();const s={...d,time:0,waveTime:0};this.photoCar(c,s,d.paint);this.trim(c,s);this.driver(c,s);c.restore();return true;}
}
A.Art=GarageArt;
})();
