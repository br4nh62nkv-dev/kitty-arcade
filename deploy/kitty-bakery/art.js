/* Local bakery illustration. One backdrop, bowl and treat cache; six topping sprites. */
(function(){
  'use strict';
  const M=KittyBakeryModel;
  const ellipse=(c,x,y,rx,ry,color)=>{c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill();};
  function round(c,x,y,w,h,r,color,stroke){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=color;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=2;c.stroke();}}
  function path(c,pts,color,stroke){c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.fillStyle=color;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=2;c.stroke();}}
  function gradient(c,x,y,x2,y2,colors){const g=c.createLinearGradient(x,y,x2,y2);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;}
  function tint(hex,n){const v=parseInt(hex.slice(1),16),to=n>0?255:0,a=Math.abs(n);return '#'+[v>>16,(v>>8)&255,v&255].map(v=>Math.round(v+(to-v)*a).toString(16).padStart(2,'0')).join('');}
  function star(c,x,y,r,color){const pts=[];for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,d=i%2?r*.47:r;pts.push([x+Math.cos(a)*d,y+Math.sin(a)*d]);}path(c,pts,color);}
  function heart(c,x,y,r,color){c.save();c.translate(x,y);c.beginPath();c.moveTo(0,r);c.bezierCurveTo(-r*1.8,-r*.1,-r,-r*1.7,0,-r*.6);c.bezierCurveTo(r,-r*1.7,r*1.8,-r*.1,0,r);c.fillStyle=color;c.fill();c.restore();}
  const svg=inside=>'<svg viewBox="0 0 64 64" aria-hidden="true">'+inside+'</svg>';
  const ICONS={
    cupcake:'<path d="m14 35 6 23h25l6-23" fill="#ffb63c" stroke="#d88a22" stroke-width="2"/><path d="m24 39 2 14m8-14v15m8-15-2 14" stroke="#ffe8a4" stroke-width="3"/><path d="M13 36c-8-12 5-17 9-17-3-12 17-16 20-6 10-1 15 7 12 15 9 8-1 14-8 12H22c-5 2-9 0-9-4" fill="#f36da9" stroke="#d1478c" stroke-width="2"/><path d="M21 28c7 4 17 2 23-4M27 17l9-2" stroke="#ffc8e1" stroke-width="4" fill="none" stroke-linecap="round"/>',
    cookie:'<circle cx="32" cy="33" r="25" fill="#e5a24f" stroke="#bb7533" stroke-width="2"/><circle cx="32" cy="31" r="20" fill="#f8c97a"/><path d="m19 21 5 1-1 6-6-2zm21 1 6 3-3 5-5-3zM28 37l7-2 2 7-7 3zm-10 6 3 4-5 2z" fill="#76412d"/><path d="M19 16q10-7 20-2" stroke="#ffe7b4" stroke-width="3" fill="none" stroke-linecap="round"/>',
    cake:'<ellipse cx="32" cy="55" rx="29" ry="6" fill="#c8b8db"/><path d="M8 24v24c2 12 46 12 48 0V24" fill="#b987e8" stroke="#8e5cbb" stroke-width="2"/><path d="M9 38c9 8 37 8 46 0" fill="none" stroke="#ffefcb" stroke-width="6"/><ellipse cx="32" cy="24" rx="24" ry="12" fill="#dbb7ff" stroke="#9c6dc5" stroke-width="2"/><path d="M18 22q13-7 26 0" fill="none" stroke="#f2dfff" stroke-width="3"/>',
    flour:'<path d="m15 11 6 5-6 38q16 8 34 0l-6-38 6-5z" fill="#fff6db" stroke="#c5a56c" stroke-width="2"/><path d="M19 18h26" stroke="#bd85db" stroke-width="5"/><path d="M31 45V26m0 7-7-6m7 12-7-6m7-1 8-6m-8 12 8-6" fill="none" stroke="#c79b42" stroke-width="2" stroke-linecap="round"/>',
    egg:'<path d="M33 7C19 7 10 33 12 43c4 22 40 21 42 0 1-12-10-36-21-36" fill="#eab78a" stroke="#ba865e" stroke-width="2"/><path d="m13 36 9 3 6-9 7 10 8-5 10 4" fill="none" stroke="#a87250" stroke-width="2"/><ellipse cx="31" cy="47" rx="14" ry="10" fill="#fff8e7"/><ellipse cx="32" cy="46" rx="7" ry="6" fill="#ffc92a"/><ellipse cx="25" cy="17" rx="4" ry="6" fill="#ffe3be"/>',
    milk:'<path d="M25 12h15v10l10 10v22q-17 9-35 0V32l10-10z" fill="#f4feff" stroke="#90c3d0" stroke-width="2"/><rect x="23" y="6" width="19" height="10" rx="3" fill="#45b9dd"/><rect x="20" y="34" width="25" height="16" rx="5" fill="#a6e4f7"/><path d="M32 35c-9 9-8 13 0 13s9-5 0-13" fill="#fff"/>',
    mix:'<path d="m42 8 9 7-18 23-8-7z" fill="#9a66dc" stroke="#7444b1" stroke-width="2"/><g fill="none" stroke="#9eb2c1" stroke-width="2.5"><path d="M29 32c-18-10-30 18-14 23 15 6 28-17 14-23z"/><path d="M29 32C7 31 3 48 15 55M29 32c7 19-4 26-14 23M29 32 15 55"/></g>',
    bowl:'<path d="M7 28h50c0 33-50 33-50 0" fill="#b98ce7" stroke="#885cb8" stroke-width="2"/><ellipse cx="32" cy="28" rx="25" ry="8" fill="#ffedc1" stroke="#885cb8" stroke-width="2"/><path d="M14 35q4 14 16 16" stroke="#ddbcf7" stroke-width="4" fill="none" stroke-linecap="round"/>',
    oven:'<rect x="6" y="9" width="52" height="48" rx="9" fill="#a178cb" stroke="#77519c" stroke-width="2"/><rect x="12" y="24" width="40" height="26" rx="6" fill="#593f67"/><ellipse cx="32" cy="40" rx="14" ry="7" fill="#f7b957"/><path d="M19 29h26" stroke="#d0c0de" stroke-width="3" stroke-linecap="round"/><circle cx="18" cy="17" r="3" fill="#ffe9ad"/><circle cx="46" cy="17" r="3" fill="#ffe9ad"/>',
    decorate:'<path d="m15 8 34 15-18 27-12-6z" fill="#ef79ba" stroke="#c84d91" stroke-width="2"/><path d="m20 44-4 13 15-7" fill="#d5e1ec" stroke="#9facc0" stroke-width="2"/><path d="m15 8 16 8-9 7" fill="#ffcae6"/><path d="m45 39 3 6 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z" fill="#ffd84b"/>',
    serve:'<ellipse cx="32" cy="49" rx="27" ry="8" fill="#d0badf"/><ellipse cx="32" cy="46" rx="25" ry="6" fill="#fff"/><path d="M32 35C0 17 18-1 32 13 46-1 64 17 32 35" fill="#fa77ab" stroke="#d65792" stroke-width="2"/>',
    undo:'<path d="M12 23h26a15 15 0 0 1 0 30H26M24 10 11 23l13 13" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>',
    clear:'<path d="M17 21h30l-3 35H20zm-5 0h40M25 12h14m-13 18v17m12-17v17" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
    picture:'<rect x="8" y="18" width="48" height="36" rx="8" fill="none" stroke="currentColor" stroke-width="4"/><path d="m21 18 5-8h12l5 8" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="32" cy="36" r="10" fill="#f1daff" stroke="currentColor" stroke-width="3"/>',
    book:'<path d="M31 15C21 8 8 12 8 17v36c9-6 16-4 23 0 8-4 15-6 25 0V17c0-6-16-9-25-2z" fill="#efddff" stroke="#9764bc" stroke-width="3"/><path d="M31 15v38M15 23h9m14 0h11M15 33h9m14 0h11" stroke="#ae7bcf" stroke-width="3" stroke-linecap="round"/>',
    order:'<rect x="8" y="6" width="48" height="52" rx="8" fill="#fff" stroke="#b18bd7" stroke-width="3"/><path d="m19 35 4 14h20l4-14" fill="#ffcb60"/><path d="M17 34c-4-11 7-11 9-17 4 5 8-2 10 5 13-3 16 11 7 15H24" fill="#fa84b8"/><path d="m42 7 3 6 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z" fill="#ffd639"/>'
  };
  const TOP_ICONS={
    sprinkles:'<g stroke-width="6" stroke-linecap="round"><path d="m10 14 8 6m15-9-3 10m17-2 7 3" stroke="#f36ca9"/><path d="m14 39 8-3m13-4 5 8m12 3 2 9" stroke="#54bde6"/><path d="m12 52 7-3m12 3 9 1m10-20 5-7" stroke="#f6bf35"/></g>',
    berry:'<path d="M32 58C5 40 6 18 31 21 59 17 60 39 32 58" fill="#f34265" stroke="#c32c4c" stroke-width="2"/><path d="m17 16 11 2 5-12 5 13 12-2-9 10-10-4-11 3z" fill="#4cbe75"/><g fill="#ffe39b"><ellipse cx="23" cy="34" rx="2" ry="3"/><ellipse cx="38" cy="32" rx="2" ry="3"/><ellipse cx="31" cy="44" rx="2" ry="3"/><ellipse cx="44" cy="40" rx="2" ry="3"/></g>',
    star:'<path d="m32 5 8 16 18 3-13 13 3 19-16-9-16 9 3-19L6 24l18-3z" fill="#ffd13c" stroke="#e1a424" stroke-width="2"/><path d="m30 16-4 10-11 2" fill="none" stroke="#fff4b0" stroke-width="4" stroke-linecap="round"/>',
    chip:'<path d="M32 8C31 22 9 36 10 47c1 16 43 17 45 0 0-13-20-18-23-39" fill="#77412e" stroke="#50281e" stroke-width="2"/><path d="M28 28c-10 10-10 17-5 21" fill="none" stroke="#bc8868" stroke-width="4" stroke-linecap="round"/>',
    flower:'<g fill="#f58abf" stroke="#dc67a8" stroke-width="1.5"><circle cx="32" cy="16" r="12"/><circle cx="48" cy="29" r="12"/><circle cx="41" cy="47" r="12"/><circle cx="21" cy="47" r="12"/><circle cx="14" cy="28" r="12"/></g><circle cx="31" cy="32" r="11" fill="#ffdc56"/><circle cx="28" cy="29" r="3" fill="#fff5ab"/>',
    fish:'<ellipse cx="27" cy="32" rx="22" ry="15" fill="#65c7ef" stroke="#3ca0d0" stroke-width="2"/><path d="m45 32 15-16v32z" fill="#9cddf5" stroke="#3ca0d0" stroke-width="2"/><circle cx="18" cy="29" r="3" fill="#475071"/><path d="M12 39q9 5 18 2" fill="none" stroke="#bdecff" stroke-width="3" stroke-linecap="round"/>'
  };
  function icon(id){return svg(ICONS[id]||TOP_ICONS[id]||ICONS.decorate);}
  function topping(c,kind,x,y,angle=0,scale=1){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);
    if(kind==='sprinkles'){
      const cols=['#f45b9a','#51bce7','#ffc63c','#9e73db','#fff7d2'];
      for(let i=0;i<8;i++){c.strokeStyle=cols[i%5];c.lineWidth=3.5;c.lineCap='round';const xx=(i*13%29)-14,yy=(i*17%27)-13;c.beginPath();c.moveTo(xx,yy);c.lineTo(xx+5,yy+(i%2?3:-4));c.stroke();}
    }else if(kind==='berry'){
      c.beginPath();c.moveTo(0,19);c.bezierCurveTo(-24,1,-19,-16,0,-11);c.bezierCurveTo(21,-17,23,2,0,19);c.fillStyle=gradient(c,-10,-12,12,18,['#ff9aa1','#f64262','#bd2041']);c.fill();
      for(const [x,y] of [[-8,-1],[6,-3],[-2,6],[10,5]])ellipse(c,x,y,1.3,2.1,'#ffe3ad');
      path(c,[[-12,-12],[-4,-14],[0,-20],[4,-14],[13,-12],[4,-6],[-3,-9],[-10,-6]],'#48ac67');ellipse(c,-8,-4,2,4,'#ffc1c6');
    }else if(kind==='star'){star(c,0,1,18,'#dca12c');star(c,0,-1,17,'#ffda4f');star(c,-3,-4,8,'#fff19c');}
    else if(kind==='chip'){c.beginPath();c.moveTo(0,-19);c.bezierCurveTo(0,-5,-20,5,-17,13);c.bezierCurveTo(-12,25,21,21,18,9);c.bezierCurveTo(14,0,2,-5,0,-19);c.fillStyle=gradient(c,-10,-7,12,20,['#aa7450','#693622','#402318']);c.fill();ellipse(c,-5,7,3,7,'#d7a68066');}
    else if(kind==='flower'){for(let i=0;i<6;i++){const a=i*Math.PI/3;ellipse(c,Math.cos(a)*11,Math.sin(a)*11,8,8,'#eb77b2');ellipse(c,Math.cos(a)*11-2,Math.sin(a)*11-2,4,3,'#ffb3d8');}ellipse(c,0,0,8,8,'#ffd750');ellipse(c,-2,-2,3,3,'#fff0a6');}
    else if(kind==='fish'){path(c,[[11,0],[24,-14],[24,14]],'#8dd7f0','#4aafd6');ellipse(c,-3,0,18,12,gradient(c,0,-10,0,12,['#a3e7fa','#47b8e2']));ellipse(c,-11,-3,2,2,'#425274');c.strokeStyle='#c7f4ff';c.lineWidth=2;c.beginPath();c.arc(-4,-5,9,.3,2.5);c.stroke();}
    c.restore();
  }
  class Art{
    constructor(canvas){
      this.canvas=canvas;this.c=canvas.getContext('2d');this.atlas=new Image();this.atlas.src='../assets/kitty-celebrations-v4.png';this.atlas.onload=()=>this.onready?.();
      this.background=document.createElement('canvas');this.background.width=1200;this.background.height=800;
      const bg=this.background.getContext('2d');bg.scale(2,2);this.kitchen(bg);
      this.body=document.createElement('canvas');this.body.width=1200;this.body.height=800;this.bodyKey='';
      this.bowl=document.createElement('canvas');this.bowl.width=1200;this.bowl.height=800;this.bowlKey='';
      this.tops=new Map();this.effects=[];this.pointer=null;this.drag=null;this.resize();
    }
    resize(){const b=this.canvas.getBoundingClientRect();this.w=b.width;this.h=b.height;this.dpr=Math.min(devicePixelRatio||1,2);this.canvas.width=Math.round(b.width*this.dpr);this.canvas.height=Math.round(b.height*this.dpr);this.scale=Math.min(b.width/M.W,b.height/M.H);this.x=(b.width-M.W*this.scale)/2;this.y=(b.height-M.H*this.scale)/2;}
    point(x,y){const r=this.canvas.getBoundingClientRect();return {x:(x-r.left-this.x)/this.scale,y:(y-r.top-this.y)/this.scale};}
    screen(x,y){const r=this.canvas.getBoundingClientRect();return {x:r.left+this.x+x*this.scale,y:r.top+this.y+y*this.scale};}
    kitchen(c){
      c.fillStyle='#9ce0ed';c.fillRect(0,0,600,400);
      round(c,188,14,224,40,15,gradient(c,0,14,0,54,['#b17ce8','#8a50cc']),'#fff');c.font='900 18px ui-rounded,system-ui';c.textAlign='center';c.fillStyle='#fff';c.fillText('PIP’S LITTLE BAKERY',300,40);
      round(c,441,63,135,124,15,'#fff9ea','#88c5d5');round(c,448,70,121,110,10,gradient(c,0,70,0,180,['#74d5f1','#d4f8ee']));ellipse(c,538,96,17,17,'#ffe05b');ellipse(c,476,121,29,8,'#fff9');
      c.strokeStyle='#fff6e7';c.lineWidth=6;c.beginPath();c.moveTo(508,71);c.lineTo(508,179);c.moveTo(449,123);c.lineTo(568,123);c.stroke();
      for(let i=0;i<7;i++){const x=18+i*24;path(c,[[x,63],[x+22,63],[x+11,86]],i%2?'#ae82dd':'#fc8db5','#fff8');}
      c.strokeStyle='#7daebc';c.lineWidth=2;c.beginPath();c.moveTo(16,61);c.lineTo(184,61);c.stroke();
      c.fillStyle='#e9faf5';c.fillRect(0,197,600,73);c.strokeStyle='#c9e6df';c.lineWidth=1.5;
      for(let x=0;x<620;x+=47){c.beginPath();c.moveTo(x,197);c.lineTo(x,267);c.stroke();}for(let y=197;y<270;y+=35){c.beginPath();c.moveTo(0,y);c.lineTo(600,y);c.stroke();}
      round(c,435,203,135,51,10,'#f9e4c8','#d8b692');round(c,444,213,29,31,5,'#dbb6e9');round(c,479,213,31,31,5,'#a3dbc7');round(c,516,213,44,31,5,'#fac0d0');
      c.fillStyle='#efbd8a';c.fillRect(0,266,600,134);round(c,-4,260,608,17,8,'#ffe2b4','#dca16b');
      c.strokeStyle='#dda66e66';c.lineWidth=2;for(let i=0;i<5;i++){c.beginPath();c.moveTo(0,290+i*24);c.bezierCurveTo(170,285+i*24,350,304+i*24,600,289+i*24);c.stroke();}
    }
    kitty(c,col,x,y,size,time=0,happy=false,chef=false,reduced=false){
      if(!this.atlas.complete||!this.atlas.naturalWidth)return;
      c.save();c.translate(x,y);if(!reduced){c.translate(Math.sin(time*2.2)*1.4,happy?-Math.abs(Math.sin(time*3))*3:Math.sin(time*1.5)*1.1);}
      const sw=this.atlas.naturalWidth/4,sh=this.atlas.naturalHeight/4,row=happy&&!reduced?Math.floor(time*2)%3:0;
      c.drawImage(this.atlas,col*sw,row*sh,sw,sh,-size/2,-size,size,size);
      if(chef){const yy=-size*.98;round(c,-size*.21,yy,size*.42,size*.14,size*.035,'#fff7eb','#d4dce8');ellipse(c,-size*.15,yy-5,size*.15,size*.12,'#fffdf4');ellipse(c,size*.13,yy-6,size*.16,size*.13,'#fffdf4');ellipse(c,0,yy-size*.07,size*.18,size*.14,'#fffdf4');round(c,-size*.2,yy+size*.04,size*.4,size*.06,3,'#f4e3ef');}
      c.restore();
    }
    bodyFor(d){
      const key=d.recipe+':'+d.frosting;if(key===this.bodyKey)return this.body;
      this.bodyKey=key;const c=this.body.getContext('2d');c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,600,400);const color=M.FROSTINGS[d.frosting];
      ellipse(c,300,358,207,27,'#8e5e6330');ellipse(c,300,347,207,29,'#c7bfd7');ellipse(c,300,341,203,27,'#fffdf6');ellipse(c,300,337,176,20,'#e5e2ed');
      if(d.recipe==='cupcake'){
        path(c,[[180,245],[420,245],[390,340],[212,340]],gradient(c,180,0,420,0,['#eeb04a','#ffda82','#e4a03e']),'#d08b34');
        for(let x=202;x<410;x+=23){c.strokeStyle=x%2?'#f4bc59':'#fff1bb';c.lineWidth=8;c.beginPath();c.moveTo(x,254);c.lineTo(300+(x-300)*.76,331);c.stroke();}
        ellipse(c,300,241,128,31,'#d8923e');ellipse(c,300,208,175,92,gradient(c,190,125,390,298,[tint(color,.48),color,tint(color,-.14)]));
        c.save();c.beginPath();c.ellipse(300,208,171,89,0,0,Math.PI*2);c.clip();
        c.lineCap='round';for(let i=0;i<5;i++){c.strokeStyle=i%2?tint(color,.3):tint(color,-.05);c.lineWidth=14;c.beginPath();c.ellipse(300,188+i*13,164-i*22,43-i*4,-.06,.15,Math.PI*1.9);c.stroke();}c.restore();
        ellipse(c,234,163,41,9,tint(color,.52));
      }else if(d.recipe==='cookie'){
        ellipse(c,300,244,178,132,'#b97532');ellipse(c,300,237,176,130,gradient(c,220,110,380,365,['#ffe0a0','#efb660','#d89844']));
        for(let i=0;i<23;i++){const a=i*Math.PI*2/23;ellipse(c,300+Math.cos(a)*167,237+Math.sin(a)*120,8,7,'#e8ad56');}
        for(let i=0;i<32;i++)ellipse(c,152+i*47%300,145+i*31%185,2.5+i%3,2,'#c5863b66');
        ellipse(c,300,229,153,106,gradient(c,235,135,375,334,[tint(color,.35),color,tint(color,-.08)]));
        c.strokeStyle=tint(color,.5);c.lineWidth=8;c.beginPath();c.ellipse(300,225,137,92,0,3.5,5.5);c.stroke();
      }else{
        c.fillStyle=gradient(c,120,0,480,0,[tint(color,-.12),tint(color,.15),color]);c.beginPath();c.ellipse(300,314,180,45,0,0,Math.PI);c.lineTo(120,207);c.lineTo(480,207);c.closePath();c.fill();
        c.strokeStyle='#ffe6af';c.lineWidth=16;c.beginPath();c.ellipse(300,278,174,36,0,0,Math.PI);c.stroke();
        for(let x=148;x<465;x+=43){c.fillStyle=tint(color,.28);c.beginPath();c.roundRect(x,224,20,51+(x%4)*4,10);c.fill();}
        ellipse(c,300,205,181,92,gradient(c,220,118,385,300,[tint(color,.44),color,tint(color,-.05)]));
        c.strokeStyle=tint(color,.5);c.lineWidth=7;c.beginPath();c.ellipse(300,201,163,78,0,3.4,5.5);c.stroke();
        for(let i=0;i<15;i++){const a=i*Math.PI*2/15;ellipse(c,300+Math.cos(a)*172,205+Math.sin(a)*83,10,7,tint(color,.22));}
      }
      return this.body;
    }
    topFor(kind){
      if(!this.tops.has(kind)){const s=document.createElement('canvas');s.width=s.height=112;const c=s.getContext('2d');c.setTransform(2,0,0,2,56,56);topping(c,kind,0,0);this.tops.set(kind,s);}return this.tops.get(kind);
    }
    treat(c,d){
      c.drawImage(this.bodyFor(d),0,0,600,400);
      for(const dec of d.decs){const p=M.point(d.recipe,dec.u,dec.v),s=this.topFor(dec.kind);c.save();c.translate(p.x,p.y);c.rotate(dec.angle);c.scale(dec.scale,dec.scale);c.drawImage(s,-28,-28,56,56);c.restore();}
    }
    bowlFor(g){
      const key=g.design.recipe+':'+g.ingredients.join(',')+':'+g.mix;if(key===this.bowlKey)return this.bowl;this.bowlKey=key;
      const c=this.bowl.getContext('2d');c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,600,400);
      ellipse(c,300,345,173,23,'#795e6630');c.beginPath();c.moveTo(120,240);c.bezierCurveTo(125,385,475,385,480,240);c.fillStyle=gradient(c,120,0,480,0,['#8e5fc3','#c69bef','#8b59bd']);c.fill();
      ellipse(c,300,240,180,76,'#e7c4f5');ellipse(c,300,238,168,65,'#fff5db');
      if(g.ingredients.length||g.stage>0){ellipse(c,300,239,163,61,gradient(c,230,187,365,295,['#fff0c6',M.RECIPES[g.design.recipe].batter]));
        c.save();c.globalAlpha=1-g.mix;
        if(g.ingredients.includes('flour'))for(let i=0;i<7;i++)ellipse(c,217+i*41%168,222+i*17%40,24+i%8,12,'#fff9e9');
        if(g.ingredients.includes('egg')){ellipse(c,327,239,46,23,'#fffdf4');ellipse(c,326,238,24,19,'#ffc52d');ellipse(c,319,232,7,4,'#fff09c');}
        if(g.ingredients.includes('milk')){ellipse(c,271,251,58,19,'#fffcf3bb');}c.restore();
        c.strokeStyle='#cb9c6d66';c.lineWidth=3;for(let i=0;i<3;i++){c.beginPath();c.ellipse(300,239,45+i*34,12+i*13,-.08,.1,5.8);c.stroke();}
      }
      c.strokeStyle='#f5dcff';c.lineWidth=10;c.lineCap='round';c.beginPath();c.moveTo(151,282);c.quadraticCurveTo(174,324,230,333);c.stroke();return this.bowl;
    }
    oven(c,g){
      round(c,118,80,364,276,27,gradient(c,120,0,480,0,['#9978c3','#c4a3e3','#8a64b3']),'#79559e');
      round(c,139,97,322,43,13,'#e5d5ef');for(const x of [165,435]){ellipse(c,x,119,11,11,'#f8ecd4');ellipse(c,x-2,116,5,5,'#fff');}
      round(c,141,153,318,177,20,'#4c394e','#6d4a71');round(c,153,166,294,151,14,g.baking?gradient(c,0,166,0,320,['#ffe2a4','#c9844a']):'#d7c7c8');
      const p=g.baking?Math.min(1,g.bakeTime/2.4):0;
      round(c,174,282,252,14,7,'#bac3d0','#8796aa');
      const baked=gradient(c,0,210,0,281,[p>.5?'#f8cf7f':'#f6e3b6',p>.5?'#ce873b':'#dfba83']);
      if(g.design.recipe==='cupcake'){path(c,[[231,252],[369,252],[354,283],[246,283]],'#d99c4f');ellipse(c,300,251,70,13+p*32,baked);}
      else if(g.design.recipe==='cookie'){ellipse(c,300,261,99,20+p*9,baked);for(let i=0;i<9;i++)ellipse(c,230+i*43%130,250+i*19%25,4,3,p>.5?'#986137':'#cfaa7a');}
      else{round(c,205,234-p*16,190,50+p*14,14,baked);ellipse(c,300,234-p*16,95,20,baked);c.strokeStyle='#a1aabc';c.lineWidth=8;c.beginPath();c.ellipse(300,275,96,12,0,0,Math.PI);c.stroke();}
      c.fillStyle='#ffffff28';path(c,[[163,169],[213,169],[350,314],[301,314]],'#ffffff28');round(c,203,151,194,10,5,'#dce7ef','#8493a6');
      if(!g.baking){path(c,[[283,198],[283,236],[317,217]],'#ffffffd9');}
      else{for(let i=0;i<3;i++)star(c,201+i*98,183+Math.sin(g.time*3+i)*5,5,'#fff1b2');}
    }
    burst(kind,p){
      for(let i=0;i<12&&this.effects.length<72;i++)this.effects.push({x:p.x,y:p.y,vx:Math.cos(i*.9)*45,vy:-25-Math.sin(i)*27,age:0,life:.65+i%3*.1,r:kind==='flour'?5+i%5:3+i%4,color:kind==='egg'?'#ffce48':kind==='milk'?'#f2fdff':kind==='flour'?'#fff8e4':'#ffda72'});
    }
    update(dt){this.effects=this.effects.filter(v=>(v.age+=dt)<v.life);for(const v of this.effects){v.x+=v.vx*dt;v.y+=v.vy*dt;v.vy+=65*dt;}}
    draw(g,reduced){
      const c=this.c;c.setTransform(this.dpr,0,0,this.dpr,0,0);c.clearRect(0,0,this.w,this.h);c.fillStyle='#9ce0ed';c.fillRect(0,0,this.w,this.h);c.fillStyle='#efbd8a';c.fillRect(0,this.y+266*this.scale,this.w,this.h);
      c.save();c.translate(this.x,this.y);c.scale(this.scale,this.scale);c.drawImage(this.background,0,0,600,400);
      this.kitty(c,2,76,271,156,g.time,g.stage===4,true,reduced);
      if(g.stage<=1){c.drawImage(this.bowlFor(g),0,0,600,400);
        if(g.stage===1){const a=this.pointer?Math.atan2(this.pointer.y-240,this.pointer.x-300):g.mix*10+(reduced?0:Math.sin(g.time*1.5)*.07);c.save();c.translate(300+Math.cos(a)*69,238+Math.sin(a)*22);c.rotate(-.5+Math.cos(a)*.35);round(c,-9,-98,18,113,8,'#c38a55','#906138');ellipse(c,0,10,21,12,'#ad7347');ellipse(c,-3,6,13,6,'#e4ba7a');c.restore();}
        else if(g.ingredients.length<3){const y=145+(reduced?0:Math.sin(g.time*2)*5);path(c,[[285,y],[315,y],[315,y+15],[327,y+15],[300,y+38],[273,y+15],[285,y+15]],'#fff7c9','#d6b161');}
      }else if(g.stage===2)this.oven(c,g);
      else{this.treat(c,g.design);if(g.stage===4){const arriving=reduced?1:Math.min(1,g.serveTime/.55);c.save();c.globalAlpha=arriving;this.kitty(c,g.design.customer,525+(1-arriving)*62,292,154,g.time,true,false,reduced);round(c,456,92,124,49,20,'#fffdf3','#dfc9ef');heart(c,518,114,13,'#f27fb2');if(g.mode==='orders'&&g.matched)star(c,468,76,15,'#ffcf42');c.restore();}}
      if(this.pointer&&g.stage===3){c.save();c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.arc(this.pointer.x,this.pointer.y,23,0,Math.PI*2);c.stroke();c.globalAlpha=.65;topping(c,g.topping||'sprinkles',this.pointer.x,this.pointer.y);c.restore();}
      if(this.drag){c.save();c.globalAlpha=.9;const p=this.drag;if(M.INGREDIENTS.includes(p.kind)){
        c.translate(p.x,p.y);ellipse(c,0,0,30,30,'#fff9ee');
        if(p.kind==='egg'){ellipse(c,0,0,17,23,'#eebd90');ellipse(c,-6,-8,4,7,'#ffe8c9');}
        else if(p.kind==='milk'){round(c,-14,-18,28,40,8,'#f4feff','#90c3d0');round(c,-11,-24,22,10,3,'#45b9dd');round(c,-9,-2,18,16,4,'#a6e4f7');}
        else{path(c,[[-16,-20],[16,-20],[19,21],[-19,21]],'#fff0cb','#c5a56c');c.strokeStyle='#c79b42';c.lineWidth=2;c.beginPath();c.moveTo(0,13);c.lineTo(0,-11);for(let i=0;i<3;i++){c.moveTo(0,7-i*6);c.lineTo(-8,1-i*6);c.moveTo(0,7-i*6);c.lineTo(8,1-i*6);}c.stroke();}
      }else topping(c,p.kind,p.x,p.y,0,1.4);c.restore();}
      for(const p of this.effects){c.globalAlpha=Math.max(0,1-p.age/p.life);ellipse(c,p.x,p.y,p.r,p.r,p.color);}c.globalAlpha=1;c.restore();
    }
    preview(canvas,d){const c=canvas.getContext('2d');c.clearRect(0,0,canvas.width,canvas.height);c.fillStyle='#fff8f1';c.fillRect(0,0,canvas.width,canvas.height);const s=Math.min(canvas.width/440,canvas.height/300);c.save();c.translate(canvas.width/2-300*s,canvas.height/2-230*s);c.scale(s,s);this.treat(c,d);c.restore();}
    export(d){const cv=document.createElement('canvas');cv.width=cv.height=800;const c=cv.getContext('2d');c.fillStyle=gradient(c,0,0,800,800,['#e2faff','#ffe9f1']);c.fillRect(0,0,800,800);round(c,30,30,740,740,40,'#fffdf8','#e7d2ef');c.textAlign='center';c.font='900 45px ui-rounded,system-ui';c.fillStyle='#7750ac';c.fillText('My Kitty Bakery',400,106);c.save();c.translate(-20,120);c.scale(1.4,1.4);this.treat(c,d);c.restore();this.kitty(c,d.customer,400,748,145,0,false,false,true);return cv;}
  }
  window.KittyBakeryArt={Art,icon,topping,ellipse,star,heart};
})();
