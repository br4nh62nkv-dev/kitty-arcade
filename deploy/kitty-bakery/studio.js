/* Detailed local artwork layered over the preserved illustration fallback. */
(function(){
"use strict";
const PREPARATION=[[15, 13, 484, 363], [526, 13, 484, 363], [15, 397, 484, 362], [526, 397, 484, 362], [15, 781, 484, 362], [526, 781, 484, 362], [15, 1165, 484, 361], [526, 1165, 484, 361]];
const SHAPING=[[64, 72, 637, 393], [777, 75, 729, 391], [38, 543, 686, 457], [799, 543, 689, 459]];
const BOWLS=[[54, 11, 657, 486], [823, 11, 657, 486], [54, 523, 657, 487], [823, 523, 657, 487]];
const FRAMES={"pastries": [[45, 1, 253, 255], [350, 36, 306, 220], [706, 5, 266, 250], [45, 261, 253, 251], [350, 292, 306, 220], [707, 262, 266, 248], [45, 518, 253, 249], [349, 550, 308, 218], [706, 516, 267, 250], [45, 773, 254, 251], [350, 800, 307, 224], [707, 772, 266, 250], [45, 1027, 253, 249], [350, 1057, 307, 222], [706, 1028, 267, 248], [45, 1281, 253, 253], [350, 1312, 307, 223], [705, 1282, 271, 252]], "tools": [[32, 8, 311, 354], [456, 14, 174, 348], [779, 63, 241, 299], [1097, 66, 320, 271], [4, 409, 358, 289], [384, 384, 316, 330], [731, 391, 339, 324], [1086, 454, 359, 194], [55, 730, 286, 326], [414, 791, 255, 231], [755, 764, 282, 270], [1086, 741, 336, 305]]};
const M=KittyBakeryModel,A=KittyBakeryArt,Base=A.Art,oldIcon=A.icon;
const FROST=['pink','vanilla','blue','purple','mint','chocolate'],RECIPE=['cupcake','cookie','cake'];
const TOOL={flour:0,milk:1,egg:2,mix:5,bowl:4,berry:8,chip:9,star:10,flower:11};
function photoIcon(sheet,index){const f=FRAMES[sheet][index],w=sheet==='tools'?1448:1024,h=sheet==='tools'?1086:1536;return '<svg viewBox="'+f.join(' ')+'" aria-hidden="true"><image href="assets/'+sheet+'.webp" width="'+w+'" height="'+h+'"/></svg>';}
A.icon=id=>RECIPE.includes(id)?photoIcon('pastries',RECIPE.indexOf(id)):Object.hasOwn(TOOL,id)?photoIcon('tools',TOOL[id]):oldIcon(id);
function grad(c,x,y,x2,y2,colors){const g=c.createLinearGradient(x,y,x2,y2);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;}
function ell(c,x,y,rx,ry,fill){A.ellipse(c,x,y,Math.max(.1,rx),Math.max(.1,ry),fill);}
function box(c,x,y,w,h,r,fill,stroke){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();if(stroke){c.lineWidth=1.5;c.strokeStyle=stroke;c.stroke();}}
function label(c,text,x,y){c.save();c.font='700 12px ui-rounded,system-ui';c.textAlign='center';c.lineWidth=5;c.strokeStyle='#fff9ed';c.strokeText(text,x,y);c.fillStyle='#69513b';c.fillText(text,x,y);c.restore();}
class Studio extends Base{
 constructor(canvas){super(canvas);this.photos={};this.ready=false;this.loaded=0;this.preparation=document.createElement('canvas');this.preparation.width=760;this.preparation.height=440;this.preparationKey='';
  for(const name of ['kitchen','pastries','tools','bowls','shaping','preparation']){const im=new Image();this.photos[name]=im;im.onload=()=>{this.loaded++;this.ready=this.loaded===6;this.bodyKey='';this.tops.clear();this.onready?.();};im.src='assets/'+name+'.webp';}
 }
 photo(c,sheet,index,x,y,w,h){const im=this.photos[sheet];if(!im?.naturalWidth)return false;const f=(sheet==='preparation'?PREPARATION:sheet==='bowls'?BOWLS:sheet==='shaping'?SHAPING:FRAMES[sheet])[index];c.drawImage(im,...f,x,y,w,h);return true;}
 bodyFor(d){if(!this.ready)return super.bodyFor(d);const key=d.recipe+':'+d.frosting;if(key===this.bodyKey)return this.body;this.bodyKey=key;
  const c=this.body.getContext('2d');c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,600,400);
  ell(c,300,355,190,22,'#4a281a30');ell(c,300,349,192,25,grad(c,0,325,0,375,['#fcf9ef','#c8bda4','#f7f0dc']));
  ell(c,300,344,191,22,'#fffdf2');c.strokeStyle='#c3a96e';c.lineWidth=1;c.beginPath();c.ellipse(300,344,182,17,0,0,Math.PI*2);c.stroke();
  const dims=d.recipe==='cupcake'?[155,110,290,243]:d.recipe==='cookie'?[130,145,340,208]:[135,130,330,222];
  this.photo(c,'pastries',FROST.indexOf(d.frosting)*3+RECIPE.indexOf(d.recipe),...dims);return this.body;
 }
 topFor(kind){if(!this.ready||!['berry','chip','star','flower'].includes(kind))return super.topFor(kind);
  if(!this.tops.has(kind)){const cv=document.createElement('canvas');cv.width=cv.height=112;const c=cv.getContext('2d');c.shadowColor='#3b241a60';c.shadowBlur=4;c.shadowOffsetY=4;this.photo(c,'tools',TOOL[kind],16,12,80,85);this.tops.set(kind,cv);}return this.tops.get(kind);
 }
 backgroundPhoto(c){const im=this.photos.kitchen;if(!im?.naturalWidth)return;const ratio=Math.max(this.w/im.width,this.h/im.height);c.drawImage(im,(this.w-im.width*ratio)/2,(this.h-im.height*ratio)/2,im.width*ratio,im.height*ratio);}
 // Every preparation state is photographed inside the same concave bowl.
 // Additive premultiplied blending keeps the bowl opaque at fractional amounts.
 preparationFor(g){
  const levels=['flour','egg','milk'].map(id=>id==='egg'?(g.ingredients.includes(id)?1:0):Math.round(g.prep[id]*32)/32);
  const key=levels.join(':');if(key===this.preparationKey)return this.preparation;this.preparationKey=key;
  const c=this.preparation.getContext('2d');c.clearRect(0,0,760,440);c.save();c.globalCompositeOperation='lighter';
  for(let mask=0;mask<8;mask++){
   const weight=levels.reduce((w,n,i)=>w*((mask&(1<<i))?n:1-n),1);if(weight<=0)continue;
   c.globalAlpha=weight;this.photo(c,'preparation',mask,0,0,760,440);
  }
  c.restore();return this.preparation;
 }
 bowlScene(c,g,reduced){
  ell(c,300,357,173,18,'#44231335');
  if(g.stage===0)c.drawImage(this.preparationFor(g),110,144,380,220);
  else if(g.mix<.5){this.photo(c,'preparation',7,110,144,380,220);c.save();c.globalAlpha=g.mix*2;this.photo(c,'bowls',2,110,144,380,220);c.restore();}
  else{this.photo(c,'bowls',2,110,144,380,220);c.save();c.globalAlpha=(g.mix-.5)*2;this.photo(c,'bowls',3,110,144,380,220);c.restore();}
  if(g.stage===1){const a=this.pointer?Math.atan2(this.pointer.y-250,this.pointer.x-300):g.mix*8;c.save();c.translate(300+Math.cos(a)*42,260+Math.sin(a)*14);c.rotate(-.6+Math.cos(a)*.22);this.photo(c,'tools',5,-18,-112,95,134);c.restore();}
  else{
   const id=this.drag?.kind||g.activeIngredient,completed=g.ingredients.includes(id);if(!completed){const p=this.drag||{x:465,y:165};c.save();c.translate(p.x+(g.pouring?45:0),p.y-(g.pouring?50:0));c.rotate(g.pouring?-.85:0);this.photo(c,'tools',id==='egg'&&g.prep.egg>0?3:TOOL[id],-38,-68,id==='egg'?76:85,94);c.restore();}
   if(g.pouring){c.save();const color=id==='milk'?'#fffbed':id==='egg'?'#ffd040':'#fff5db';c.strokeStyle=color;c.lineWidth=id==='flour'?11:7;c.lineCap='round';c.beginPath();const q=this.drag||this.pointer||{x:300,y:225};const landing={x:300+M.clamp(q.x-300,-90,90)*.45,y:291};c.moveTo(q.x+25,q.y-65);c.quadraticCurveTo(q.x+7,q.y-25,landing.x,landing.y);c.stroke();for(let i=0;i<12;i++){const t=((g.time*2+i/12)%1);ell(c,(q.x+25)*(1-t)+landing.x*t+Math.sin(i*7)*3,(q.y-65)*(1-t)+landing.y*t,1+i%2,2,color);}c.restore();}
   const text=g.ingredients.length===3?'All in. Time to stir!':id==='egg'?(g.prep.egg?'One more tap to open it':'Tap the egg to crack it'):'Pour into the bowl';label(c,text,300,105);
  }
 }
 trayScene(c,g){
  const recipe=g.design.recipe,s=g.shape;
  if(recipe==='cake'){
   ell(c,300,337,169,22,'#44231335');this.photo(c,'shaping',2,145,188,310,145);c.save();c.globalAlpha=s.fill;this.photo(c,'shaping',3,145,188,310,145);c.restore();
   if(s.fill<1)this.photo(c,'tools',4,383,112,125,87);label(c,s.fill>=1?'Into the oven!':'Hold over the tin to pour',300,120);
  }else if(recipe==='cookie'&&s.rolled<1){
   ell(c,300,295,174,32,'#75462225');c.save();c.globalAlpha=1-s.rolled;this.photo(c,'shaping',0,188,208,224,110);c.globalAlpha=s.rolled;this.photo(c,'shaping',1,135,201,330,134);c.restore();
   const x=this.pointer?M.clamp(this.pointer.x,200,400):300;this.photo(c,'tools',6,x-112,172,224,102);label(c,'Roll the dough back and forth',300,120);
  }else{
   ell(c,300,337,187,19,'#44231340');this.photo(c,'tools',7,112,210,376,127);
   for(let i=0;i<3;i++){const p=M.TRAY[i],fill=s.slots[i];
    if(recipe==='cupcake'){box(c,p.x-32,p.y-5,64,46,6,grad(c,p.x-32,0,p.x+32,0,['#b58c59','#eed8af','#a17849']));for(let n=0;n<8;n++){c.fillStyle='#f7e8cf66';c.fillRect(p.x-28+n*8,p.y,2,36);}ell(c,p.x,p.y,35,15,'#f5e8d4');if(fill)ell(c,p.x,p.y,30,12,grad(c,0,p.y-12,0,p.y+15,['#ffe2a5','#c49352']));}
    else{ell(c,p.x,p.y+6,38,20,'#a2a8a3');if(fill){ell(c,p.x,p.y+3,35,17,grad(c,0,p.y-15,0,p.y+20,['#f9d59a','#d5a15b']));for(let n=0;n<8;n++)ell(c,p.x-24+n*17%49,p.y-5+n*11%16,1,1,'#a9764a77');}}
    if(fill<1){c.strokeStyle='#fff3d8';c.lineWidth=2;c.setLineDash([4,4]);c.beginPath();c.ellipse(p.x,p.y,37,19,0,0,Math.PI*2);c.stroke();c.setLineDash([]);if(fill>0)ell(c,p.x,p.y,30*Math.sqrt(fill),12*Math.sqrt(fill),'#e8ba75');label(c,String(i+1),p.x,p.y+5);}
   }
   label(c,g.shaped?'Ready for a golden bake':recipe==='cupcake'?'Fill each little cup':'Tap each circle to cut a cookie',300,131);
  }
 }
 oven(c,g,reduced){
  box(c,125,83,350,275,22,grad(c,125,0,475,0,['#526c61','#b5c4aa','#79917b','#4e695c']),'#344b40');
  box(c,139,96,322,47,12,grad(c,0,96,0,143,['#eee9d6','#a8aaa0','#f9f5e6']),'#d4d3c5');
  for(const x of [170,430]){ell(c,x+2,122,13,13,'#454e43');ell(c,x,119,12,12,grad(c,x-12,0,x+12,0,['#f8f8e8','#8f9790','#fffef0']));c.strokeStyle='#5b695d';c.lineWidth=2;c.beginPath();c.moveTo(x,111);c.lineTo(x,118);c.stroke();}
  box(c,270,106,60,25,5,'#314e3e');c.fillStyle='#f7d99a';c.font='bold 13px monospace';c.textAlign='center';c.fillText(g.baking?'BAKING':'READY',300,123);
  box(c,145,154,310,181,16,grad(c,0,155,0,335,['#30302a','#9d7040','#3f3428']),'#263e31');
  if(g.baking){const glow=c.createRadialGradient(300,255,20,300,255,180);glow.addColorStop(0,'#ffc96c99');glow.addColorStop(1,'#ffa32300');c.fillStyle=glow;c.fillRect(149,157,302,173);}
  const progress=g.baking?Math.min(1,g.bakeTime/(reduced?.3:5)):0;
  this.photo(c,'tools',7,174,264,252,58);
  const xs=g.design.recipe==='cake'?[300]:[230,300,370];
  for(const x of xs){const cake=g.design.recipe==='cake',cup=g.design.recipe==='cupcake',r=cake?75:29;
   if(cup)box(c,x-25,258,50,35,5,'#b59b78');if(cake)box(c,x-r,251-progress*26,r*2,45+progress*26,9,grad(c,0,215,0,300,['#f4d190','#aa6d2b']));
   ell(c,x,252-progress*(cup?19:5),r,(cup?10+progress*19:cake?22:10+progress*4),grad(c,0,213,0,286,progress>.4?['#ffe3a4','#cd8e3e','#a4672b']:['#fff0ce','#dfbb80','#b68b55']));
  }
  c.save();c.beginPath();c.roundRect(151,159,298,170,12);c.clip();c.fillStyle='#ffffff12';c.beginPath();c.moveTo(152,156);c.lineTo(187,156);c.lineTo(322,331);c.lineTo(285,331);c.fill();c.restore();
  box(c,203,154,194,11,5,grad(c,0,154,0,166,['#f7f4e8','#7c8883','#dde5d9']),'#627568');
  label(c,g.baking?'Look at them rise!':'A pretend oven. Always just right.',300,65);
 }
 draw(g,reduced){if(!this.ready){super.draw(g,reduced);return;}const c=this.c;c.setTransform(this.dpr,0,0,this.dpr,0,0);c.clearRect(0,0,this.w,this.h);this.backgroundPhoto(c);c.save();c.translate(this.x,this.y);c.scale(this.scale,this.scale);
  c.save();c.globalAlpha=.94;box(c,218,20,164,30,5,'#fff8e8dc','#bca474');c.fillStyle='#6f563d';c.font='italic 700 17px Georgia,serif';c.textAlign='center';c.fillText('Pip’s bakehouse',300,41);c.restore();
  this.kitty(c,2,67,272,118,g.time,g.stage===4,false,reduced);
  if(g.stage<=1)this.bowlScene(c,g,reduced);else if(g.stage===2){if(g.baking)this.oven(c,g,reduced);else this.trayScene(c,g);}else{
   this.treat(c,g.design);
   if(g.stage===4){const taste=g.tasteTime>0,arrive=reduced?1:Math.min(1,g.serveTime/.55);c.save();c.globalAlpha=arrive;this.kitty(c,g.design.customer,527+(1-arrive)*60-(taste&&!reduced?Math.sin((1.8-g.tasteTime)*3)*14:0),292,145,g.time,true,false,reduced);
    box(c,444,97,143,47,16,'#fff9e9f2','#ccb990');if(taste){c.font='700 16px ui-rounded,system-ui';c.textAlign='center';c.fillStyle='#6e6040';c.fillText('Purr-fect!',515,127);}else A.heart(c,515,118,12,'#e97d9b');c.restore();
   }
   if(this.pointer&&g.stage===3){c.save();c.globalAlpha=.65;const cv=this.topFor(g.topping||'sprinkles');c.drawImage(cv,this.pointer.x-20,this.pointer.y-20,40,40);c.restore();}
  }
  if(this.drag&&g.stage!==0){const d=this.drag;c.save();c.globalAlpha=.9;if(M.TOPPINGS.includes(d.kind))c.drawImage(this.topFor(d.kind),d.x-24,d.y-24,48,48);c.restore();}
  if(!reduced)for(const p of this.effects){c.globalAlpha=Math.max(0,1-p.age/p.life);ell(c,p.x,p.y,p.r,p.r,p.color);}c.globalAlpha=1;c.restore();
 }
}
A.Art=Studio;A.photoIcon=photoIcon;
})();
