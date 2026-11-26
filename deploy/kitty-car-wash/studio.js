/* Detailed local wash-bay rendering; the original illustration remains as fallback. */
(function(){
"use strict";
const PHOTO={"sports": {"frames": [[25, 33, 718, 288], [794, 33, 717, 288], [26, 375, 716, 288], [794, 375, 717, 288], [25, 717, 717, 287], [794, 716, 717, 288]], "size": [1536, 1024], "wheels": [[138.5, 586.0], [137.5, 585.0], [137.0, 585.0], [137.5, 585.5], [138.5, 586.0], [137.5, 585.0]], "tires": [[[138.4, 220.67, 66.95], [586.19, 220.65, 66.85]], [[137.45, 220.68, 66.88], [585.43, 221.37, 66.28]], [[137.29, 219.84, 67.36], [585.35, 219.89, 67.23]], [[137.59, 220.34, 66.86], [585.65, 219.95, 67.17]], [[138.3, 219.31, 66.97], [586.18, 219.29, 67.09]], [[137.46, 220.4, 67.07], [585.55, 220.11, 67.26]]]}, "truck": {"frames": [[26, 15, 719, 320], [794, 15, 720, 320], [26, 357, 719, 319], [794, 357, 720, 319], [26, 698, 719, 319], [795, 699, 719, 318]], "size": [1536, 1024], "wheels": [[143.5, 589.5], [144.5, 591.0], [144.0, 589.5], [145.0, 590.5], [144.0, 590.0], [143.5, 590.0]], "tires": [[[143.95, 252.08, 68.09], [589.99, 251.19, 68.41]], [[144.81, 251.7, 68.36], [590.93, 251.57, 68.04]], [[144.03, 250.26, 68.79], [590.04, 250.62, 68.29]], [[144.77, 249.76, 69.36], [590.96, 250.4, 68.44]], [[144.09, 250.39, 68.99], [590.1, 250.94, 68.41]], [[143.88, 248.92, 69.47], [589.85, 249.64, 68.65]]]}, "van": {"frames": [[45, 14, 674, 324], [813, 13, 674, 325], [45, 355, 674, 325], [813, 355, 674, 325], [45, 697, 674, 325], [813, 698, 674, 324]], "size": [1536, 1024], "wheels": [[116.5, 556.0], [117.0, 556.0], [116.5, 555.5], [117.0, 556.5], [117.0, 555.5], [117.0, 556.0]], "tires": [[[116.86, 269.88, 53.97], [555.57, 272.21, 51.89]], [[117.25, 270.74, 53.96], [555.7, 272.13, 52.72]], [[117.2, 269.54, 54.79], [555.64, 272.49, 52.3]], [[117.48, 269.55, 54.7], [556.06, 271.88, 52.69]], [[117.2, 270.63, 53.95], [555.49, 272.36, 52.34]], [[117.18, 270.52, 53.31], [556.09, 272.15, 51.8]]]}, "tools": {"frames": [[77, 21, 311, 389], [445, 38, 387, 358], [869, 64, 391, 317], [13, 448, 409, 359], [465, 444, 342, 366], [929, 419, 256, 404], [44, 871, 350, 305], [438, 861, 393, 345], [999, 907, 148, 125]], "size": [1274, 1235], "wheels": []}};
const M=CarWash,A=CarWashArt,Base=A.Art,oldIcon=A.icon;
const TOOL={wet:0,foam:1,soap:2,scrub:2,rinse:0,dry:3,paint:5,decorate:5};
let iconSerial=0;
function pic(sheet,index){const f=PHOTO[sheet].frames[index],size=PHOTO[sheet].size,id='wash-photo-'+iconSerial++;return '<svg style="overflow:hidden" viewBox="'+f.join(' ')+'" aria-hidden="true"><defs><clipPath id="'+id+'"><rect x="'+f[0]+'" y="'+f[1]+'" width="'+f[2]+'" height="'+f[3]+'"/></clipPath></defs><image clip-path="url(#'+id+')" href="assets/'+sheet+'.webp" width="'+size[0]+'" height="'+size[1]+'"/></svg>';}
A.icon=id=>M.VEHICLES[id]?pic(id,M.PAINTS.indexOf(M.VEHICLES[id].paint)):TOOL[id]!==undefined?pic('tools',TOOL[id]):oldIcon(id);
const el=(c,x,y,rx,ry,color)=>A.ellipse(c,x,y,rx,ry,color);
function gradient(c,x,y,x2,y2,colors){const g=c.createLinearGradient(x,y,x2,y2);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;}
function rect(c,x,y,w,h,r,color){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=color;c.fill();}
function canvas(){const c=document.createElement('canvas');c.width=800;c.height=500;return c;}
function capsule(c,a,b,r,composite='source-over',alpha=1){c.save();c.globalCompositeOperation=composite;c.globalAlpha=alpha;c.fillStyle=c.strokeStyle='#fff';c.lineWidth=r*2;c.lineCap='round';c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke();el(c,b.x,b.y,r,r,'#fff');c.restore();}
class Studio extends Base{
 constructor(cv){super(cv);this.photos={};this.ready=false;this.loaded=0;this.active=false;this.pulse=0;
  this.mask=canvas();this.target=canvas();this.under=canvas();this.foamTexture=canvas();this.foamMask=canvas();this.foamLayer=canvas();this.paintMask=canvas();this.paintLayer=canvas();this.wetMud=canvas();
  this.maskKey='';this.bodyKey='';this.paintKey='';this.foamDirty=false;this.paintDirty=false;
  for(const name of ['bay','sports','truck','van','tools']){const im=new Image();this.photos[name]=im;im.onload=()=>{this.loaded++;this.ready=this.loaded===5;this.onready?.();};im.src='assets/'+name+'.webp';}
 }
 photo(c,sheet,index,x,y,w,h){const im=this.photos[sheet];if(!im?.naturalWidth)return;const f=PHOTO[sheet].frames[index];c.drawImage(im,...f,x,y,w,h);}
 pose(vehicle,index=0){const data=PHOTO[vehicle],f=data.frames[index],tires=data.tires[index],v=M.VEHICLES[vehicle],sx=(v.wheels[1]-v.wheels[0])/(tires[1][0]-tires[0][0]),h=vehicle==='van'?244:vehicle==='truck'?225:224,sy=h/f[3],cy=(tires[0][1]+tires[1][1])/2;return {x:v.wheels[0]-tires[0][0]*sx,y:390-cy*sy,w:f[2]*sx,h,bottom:390+(f[3]-cy)*sy};}
 photoCar(c,s,paint){const index=M.PAINTS.indexOf(paint),p=this.pose(s.vehicle,index);this.photo(c,s.vehicle,index,p.x,p.y,p.w,p.h);}
 applyMask(c){c.save();c.globalCompositeOperation='destination-in';c.drawImage(this.mask,0,0);c.restore();}
 // Use the displayed sprite's alpha, including mirrors, bumpers, wheel arches and tires.
 ensureMask(s){const key=s.vehicle+':'+s.paint;if(this.maskKey===key)return;this.maskKey=key;const c=this.mask.getContext('2d');c.clearRect(0,0,800,500);this.photoCar(c,s,s.paint);}
 bodies(s){const key=[s.vehicle,s.paintBase,s.paint].join(':');if(key===this.bodyKey)return;this.bodyKey=key;for(const [cv,color] of [[this.target,s.paint],[this.under,s.paintBase||s.paint]]){const c=cv.getContext('2d');c.clearRect(0,0,800,500);this.photoCar(c,s,color);}this.paintDirty=true;}
 bits(c,coverage,composite='source-over',alpha=1){c.save();c.globalCompositeOperation=composite;c.globalAlpha=alpha;c.fillStyle='#fff';for(let i=0;i<M.N;i++)if(coverage.bits[i])c.fillRect(i%100*8-.6,Math.floor(i/100)*10-.6,9.2,11.2);c.restore();}
 mud(c,wet){c.clearRect(0,0,800,500);c.fillStyle=wet?'#513a2475':'#ba94736a';c.fillRect(0,0,800,500);for(let i=0;i<88;i++){const x=73+i*103%660,y=220+i*79%225,sz=40+i*23%75;c.save();c.translate(x,y);c.rotate(i*1.7);c.globalAlpha=wet?.83:.60;this.photo(c,'tools',6,-sz/2,-sz/3,sz,sz*.65);c.restore();}if(!wet){c.fillStyle='#d6ba8a55';for(let i=0;i<140;i++)c.fillRect(100+i*37%600,235+i*53%180,2+i%4,1+i%3);}this.applyMask(c);}
 foam(c){c.clearRect(0,0,800,500);c.fillStyle='#f2fbf5e8';c.fillRect(0,0,800,500);for(let i=0;i<31;i++){const x=80+i*111%650,y=205+i*67%220,w=92+i*29%95;this.photo(c,'tools',7,x-w/2,y-w*.30,w,w*.65);}this.applyMask(c);}
 resetLayer(s){if(!this.ready){super.resetLayer(s);return;}this.ensureMask(s);this.bodies(s);const c=this.lc;c.clearRect(0,0,800,500);
  this.mud(this.wetMud.getContext('2d'),true);this.foam(this.foamTexture.getContext('2d'));
  if(s.stage===0)this.mud(c,false);else if(s.stage===1)c.drawImage(this.wetMud,0,0);else if(s.stage===2)c.drawImage(this.foamTexture,0,0);else if(s.stage===3){c.fillStyle='#70bad233';c.fillRect(0,0,800,500);for(let i=0;i<65;i++){const x=105+i*97%590,y=225+i*43%195;this.photo(c,'tools',8,x,y,18+i%18,18+i%18);}this.applyMask(c);}
  this.bits(c,s.coverage,'destination-out');const fc=this.foamMask.getContext('2d');fc.clearRect(0,0,800,500);this.bits(fc,s.foamCoverage);this.bits(fc,s.coverage,'destination-out',.82);this.foamDirty=true;
  const pc=this.paintMask.getContext('2d');pc.clearRect(0,0,800,500);this.bits(pc,s.paintCoverage);this.paintDirty=true;this.layerVersion=s.vehicle+':'+s.stage;
 }
 erase(a,b,r){super.erase(a,b,r);if(this.ready){capsule(this.foamMask.getContext('2d'),a,b,r,'destination-out',.82);this.foamDirty=true;}}
 addFoam(a,b,r){if(!this.ready)return;capsule(this.foamMask.getContext('2d'),a,b,r);this.foamDirty=true;}
 addPaint(a,b,r){if(!this.ready)return;capsule(this.paintMask.getContext('2d'),a,b,r);this.paintDirty=true;}
 coating(){if(this.foamDirty){const c=this.foamLayer.getContext('2d');c.clearRect(0,0,800,500);c.drawImage(this.foamTexture,0,0);c.save();c.globalCompositeOperation='destination-in';c.drawImage(this.foamMask,0,0);c.restore();this.foamDirty=false;}if(this.paintDirty){const c=this.paintLayer.getContext('2d');c.clearRect(0,0,800,500);c.drawImage(this.target,0,0);c.save();c.globalCompositeOperation='destination-in';c.drawImage(this.paintMask,0,0);c.restore();this.paintDirty=false;}}
 tool(s){return s.stage===4?'paint':s.stage===1?s.soapTool:s.stage===3?'dry':s.stage===0?'wet':'rinse';}
 update(dt){super.update(dt);this.pulse=Math.max(0,this.pulse-dt);}
 driver(c,s){const x=s.vehicle==='truck'?453:s.vehicle==='van'?534:419;const polygon=s.vehicle==='truck'?[[395,231],[487,231],[534,281],[395,281]]:s.vehicle==='van'?[[508,232],[552,232],[585,278],[508,278]]:[[347,232],[443,232],[482,273],[347,273]];c.save();c.beginPath();polygon.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.clip();this.kitty(c,x,333,112,M.VEHICLES[s.vehicle].cat,s.time,s.waveTime>0);c.fillStyle='#b9edff24';c.fillRect(x-55,225,110,60);c.restore();}
 trim(c,s){for(const x of M.VEHICLES[s.vehicle].wheels)if(s.wheels!=='silver'){const col=s.wheels==='sunny'?'#e7b43b':'#a27ce7';el(c,x,390,25,25,gradient(c,x-25,365,x+25,415,['#fff6db',col,'#58636c']));for(let i=0;i<7;i++){const a=i*Math.PI*2/7;c.strokeStyle='#f4f5df';c.lineWidth=3;c.beginPath();c.moveTo(x+Math.cos(a)*8,390+Math.sin(a)*8);c.lineTo(x+Math.cos(a)*21,390+Math.sin(a)*21);c.stroke();}el(c,x,390,7,7,'#8b9ca2');}
  const d=s.spot||{x:s.vehicle==='truck'?432:386,y:337};A.decal(c,s.decal,d.x,d.y,25);
 }
 drawTool(c,s){if(!this.pointer||s.paused||!(this.active||this.pulse>0)||s.phase!=='wash')return;const p=this.pointer,id=this.tool(s),index=TOOL[id];if(index===undefined)return;
  if(['wet','rinse','foam','paint'].includes(id)){const from={x:p.x+43,y:p.y+38};c.save();const col=id==='foam'?'#fffdf2':id==='paint'?M.COLORS[s.paint]:'#dffaff';c.fillStyle=gradient(c,from.x,from.y,p.x,p.y,[col+'18',col+'ac']);c.beginPath();c.moveTo(from.x,from.y);c.lineTo(p.x-26,p.y-13);c.quadraticCurveTo(p.x-10,p.y+28,p.x+23,p.y+19);c.closePath();c.fill();c.strokeStyle=id==='paint'?col:'#fbffffc9';c.lineWidth=id==='foam'?4:2;for(let i=0;i<6;i++){const t=this.reduced?.45:(s.time*3+i/6)%1;c.beginPath();c.moveTo(from.x+(p.x-from.x)*t,from.y+(p.y-from.y)*t);c.lineTo(p.x-19+i*8,p.y-12+i%3*9);c.stroke();}c.restore();c.save();c.translate(p.x+71,p.y+72);if(id!=='paint')c.scale(-1,1);this.photo(c,'tools',index,-38,-52,84,112);c.restore();}
  else{c.save();c.translate(p.x,p.y);c.rotate(this.reduced?-.08:Math.sin(s.time*12)*.07);this.photo(c,'tools',index,-49,-34,98,68);c.restore();}
 }
 draw(s){if(!this.ready){super.draw(s);return;}this.reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;this.bodies(s);this.coating();const c=this.ctx;c.setTransform(this.dpr,0,0,this.dpr,0,0);c.clearRect(0,0,this.width,this.height);const bg=this.photos.bay,ratio=Math.max(this.width/bg.width,this.height/bg.height);c.drawImage(bg,(this.width-bg.width*ratio)/2,(this.height-bg.height*ratio)/2,bg.width*ratio,bg.height*ratio);c.save();c.translate(this.x,this.y);c.scale(this.scale,this.scale);
  c.save();c.translate(this.offset(s),0);const pose=this.pose(s.vehicle);el(c,400,pose.bottom+4,284,17,'#163d3d32');
  c.save();c.translate(0,pose.bottom*1.18);c.scale(1,-.18);c.globalAlpha=.14;c.drawImage(this.target,0,0);c.restore();
  c.drawImage(s.stage===4&&s.paintBase!==s.paint?this.under:this.target,0,0);if(s.stage===4&&s.paintBase!==s.paint)c.drawImage(this.paintLayer,0,0);
  this.trim(c,s);
  if(s.stage===0){c.drawImage(this.wetMud,0,0);c.drawImage(this.layer,0,0);}else if(s.stage<4)c.drawImage(this.layer,0,0);
  if(s.stage===1)c.drawImage(this.foamLayer,0,0);
  if(s.stage>=3){c.save();for(const [x,y] of [[166,312],[610,302],[510,351]]){const i=Math.floor(y/10)*100+Math.floor(x/8);if(s.stage===4||s.coverage.bits[i]){c.globalAlpha=this.reduced?.8:.6+Math.sin(s.time*3+x)*.2;A.star(c,x,y,9,'#fffde2',4);}}c.restore();}
  this.driver(c,s);c.restore();
  for(const p of this.particles){c.globalAlpha=Math.max(0,1-p.age/p.life);if(p.stage===1){el(c,p.x,p.y,p.r,p.r,'#faffffbb');c.strokeStyle='#80d4de';c.lineWidth=1;c.stroke();}else if(p.stage===3)A.star(c,p.x,p.y,p.r,'#fff3b5',4);else el(c,p.x,p.y,p.r*.45,p.r,'#9ce3f0a0');}c.globalAlpha=1;
  c.save();c.translate(this.offset(s),0);if(this.pointer&&!this.active&&this.pulse===0&&!s.paused&&s.phase==='wash'){const p=this.pointer;c.beginPath();c.arc(p.x,p.y,24,0,Math.PI*2);c.strokeStyle='#305c68';c.lineWidth=5;c.stroke();c.strokeStyle='#fffbe9';c.lineWidth=2.5;c.stroke();}this.drawTool(c,s);c.restore();
  if(s.phase==='result'){this.kitty(c,70,447,134,3,s.time,true);this.kitty(c,735,447,134,2,s.time,true);if(s.waveTime>0){rect(c,302,138,196,44,16,'#fffae7ee');c.font='800 21px ui-rounded,system-ui';c.textAlign='center';c.fillStyle='#527873';c.fillText('Beep beep!',400,167);}}
  c.restore();
 }
 postcard(s){const cv=document.createElement('canvas');cv.width=1200;cv.height=800;const c=cv.getContext('2d');c.drawImage(this.photos.bay,0,0,1200,800);c.fillStyle='#fff8e9ed';c.fillRect(0,0,1200,125);c.fillStyle='#52776e';c.font='900 51px ui-rounded,system-ui';c.textAlign='center';c.fillText('My sparkling kitty car',600,82);c.save();c.translate(0,80);c.scale(1.5,1.5);el(c,400,436,284,16,'#163d3d32');this.photoCar(c,s,s.paint);this.trim(c,s);this.driver(c,s);this.kitty(c,65,440,130,2,0,false);this.kitty(c,740,440,130,1,0,false);c.restore();return cv;}
}
A.Art=Studio;A.photoIcon=pic;
})();
