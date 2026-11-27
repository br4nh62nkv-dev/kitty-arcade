/* Local garden illustrations, a directional kitten atlas, and a bounded drawn fallback. */
(function(){
  'use strict';
  const M=KittyRescueModel;
  const THEMES={backyard:{name:'Backyard',grass:'#a8d77e',deep:'#72b96b',path:'#e7d7a3'},park:{name:'Park',grass:'#8dd5a5',deep:'#53b48a',path:'#e6d9ba'},pond:{name:'Creek',grass:'#98d4aa',deep:'#62b49c',path:'#dddbad'}};
  function ellipse(c,x,y,rx,ry,color){c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill();}
  function round(c,x,y,w,h,r,color,stroke){c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=2;c.stroke();}}
  function line(c,points,color,width,dash=[]){if(points.length<2)return;c.strokeStyle=color;c.lineWidth=width;c.lineCap=c.lineJoin='round';c.setLineDash(dash);c.beginPath();points.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.stroke();c.setLineDash([]);}
  function polygon(c,points,color,stroke){c.fillStyle=color;c.beginPath();points.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=1;c.stroke();}}
  function gradient(c,x,y,x2,y2,colors){const g=c.createLinearGradient(x,y,x2,y2);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;}
  function heart(c,x,y,r,color){c.save();c.translate(x,y);c.fillStyle=color;c.beginPath();c.moveTo(0,r);c.bezierCurveTo(-r*1.8,-r*.1,-r,-r*1.7,0,-r*.55);c.bezierCurveTo(r,-r*1.7,r*1.8,-r*.1,0,r);c.fill();c.restore();}
  function paw(c,x,y,r,color){ellipse(c,x,y+r*.15,r*.55,r*.4,color);for(let i=0;i<3;i++)ellipse(c,x+(i-1)*r*.5,y-r*.45-Math.sin(i*Math.PI/2)*r*.15,r*.22,r*.28,color);}
  const ICONS={
    pencil:'<path d="m13 42 28-31 12 11-29 30-14 4z" fill="#a478df" stroke="#7750ab" stroke-width="3"/><path d="m13 42 11 10-14 4z" fill="#ffdf9e"/><path d="m37 15 12 11" stroke="#e2c8fa" stroke-width="5"/>',
    dots:'<path d="M12 45c8-37 33 7 40-28" fill="none" stroke="#b394d4" stroke-width="4" stroke-dasharray="4 6"/><g fill="#9c6dd6" stroke="#fff" stroke-width="2"><circle cx="12" cy="45" r="8"/><circle cx="32" cy="32" r="7"/><circle cx="52" cy="17" r="8"/></g>',
    undo:'<path d="M25 14 8 29l17 15V33h15c16 0 16 18 4 22 23-2 24-32-3-32H25z" fill="currentColor"/>',
    plan:'<rect x="12" y="8" width="40" height="49" rx="8" fill="#f9e4ae" stroke="#a57acb" stroke-width="3"/><path d="m21 32 9 9 15-19" stroke="#8b5bc2" stroke-width="5" fill="none"/>',
    retry:'<path d="M17 21a22 22 0 1 1-4 26M17 8v16H3" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>',
    hint:'<path d="M19 34C0 12 27-1 40 8c13 8 8 20 3 26l-4 9H24z" fill="#ffe49a" stroke="#d8b34c" stroke-width="3"/><path d="m25 29 6 6 7-9m-7 9v8M23 47h17m-15 6h13" fill="none" stroke="#b58c36" stroke-width="3" stroke-linecap="round"/>',
    go:'<path d="m23 11 30 21-30 21z" fill="currentColor"/>',
    next:'<path d="M10 32h43M36 15l17 17-17 17" stroke="currentColor" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
    grid:'<g fill="currentColor"><rect x="9" y="9" width="18" height="18" rx="5"/><rect x="37" y="9" width="18" height="18" rx="5"/><rect x="9" y="37" width="18" height="18" rx="5"/><rect x="37" y="37" width="18" height="18" rx="5"/></g>',
    backyard:'<path d="M9 32 32 11l23 21v23H9z" fill="#e4b98b" stroke="#bb885e" stroke-width="2"/><path d="M4 32 32 6l28 26" stroke="#ac77d8" stroke-width="7" fill="none" stroke-linecap="round"/><rect x="25" y="36" width="15" height="20" rx="4" fill="#fff1bc"/><path d="M8 54h48" stroke="#6bb47a" stroke-width="5"/>',
    park:'<path d="M29 29h8v29h-8z" fill="#bb8256"/><g stroke="#56a374" stroke-width="2"><circle cx="23" cy="25" r="16" fill="#79cc85"/><circle cx="43" cy="27" r="15" fill="#5dbc89"/><circle cx="33" cy="15" r="12" fill="#9bdc83"/></g>',
    pond:'<path d="M7 18c16-22 33 21 50 0v37C40 76 23 31 7 55z" fill="#5fc5e2"/><path d="M11 27c15-16 30 17 43 1m-40 17c13-10 23 10 38 2" stroke="#b8f4ee" stroke-width="4" fill="none"/><path d="M26 11h13v45H26z" fill="#d0a46f" stroke="#b08759" stroke-width="2"/><path d="M27 22h11m-11 11h11m-11 11h11" stroke="#f7dab0" stroke-width="3"/>',
    heart:'<path d="M32 55C-4 32 10 1 32 18 55 1 69 31 32 55" fill="#fa84b3" stroke="#d95d97" stroke-width="2"/><path d="M17 22c-4 1-5 5-4 9" stroke="#ffd6e7" stroke-width="4" fill="none" stroke-linecap="round"/>',
    empty:'<path d="M32 55C-4 32 10 1 32 18 55 1 69 31 32 55" fill="#f7eefb" stroke="#d4c0e4" stroke-width="3"/>',
    paw:'<ellipse cx="32" cy="42" rx="17" ry="12" fill="#a879db"/><ellipse cx="14" cy="23" rx="7" ry="9" fill="#a879db"/><ellipse cx="31" cy="17" rx="7" ry="9" fill="#a879db"/><ellipse cx="49" cy="23" rx="7" ry="9" fill="#a879db"/>'
  };
  const icon=id=>'<svg viewBox="0 0 64 64" aria-hidden="true">'+(ICONS[id]||ICONS.paw)+'</svg>';
  // Alpha bounds of the 4-column, 6-row walking atlas; original artwork stays unchanged.
  const FRAMES=[[56,17,146,234],[306,14,154,238],[568,15,150,236],[821,18,148,234],[57,267,144,237],[311,265,150,239],[569,268,148,236],[824,269,145,235],[62,532,137,228],[316,530,145,230],[575,532,137,228],[830,535,139,225],[69,790,129,224],[320,788,139,226],[580,789,132,226],[839,792,129,222],[24,1060,210,189],[279,1058,213,192],[537,1058,212,191],[792,1061,211,187],[20,1316,216,189],[274,1313,220,193],[531,1314,219,194],[787,1318,220,189]];
  const FUR=[{base:'#6c7c93',dark:'#3a465c',light:'#dce4eb',eye:'#7fcf93'},
    {base:'#f3ede2',dark:'#c9bfca',light:'#fffdf4',eye:'#68b9dd'},
    {base:'#f5b15d',dark:'#ce7d32',light:'#ffe5b1',eye:'#85c77e'},
    {base:'#f5e9cf',dark:'#de934d',light:'#fff6df',eye:'#9cc87e'}];
  class Art{
    constructor(canvas){this.canvas=canvas;this.c=canvas.getContext('2d');this.background=document.createElement('canvas');this.background.width=1200;this.background.height=800;this.backgroundID=-1;this.ground=new Image();this.ground.onload=()=>{this.backgroundID=-1;this.onready?.();};this.ground.src='assets/storybook-grass.webp';this.cats=new Map();this.frames=FRAMES;this.ready=false;this.atlas=new Image();this.atlas.onload=()=>{this.ready=this.atlas.naturalWidth===1024&&this.atlas.naturalHeight===1536;if(this.ready)this.cats.clear();this.onready?.();};this.atlas.src='../assets/rescue-kittens.webp';this.cursor=null;this.beacon=0;this.resize();}
    resize(){const b=this.canvas.getBoundingClientRect();this.w=b.width;this.h=b.height;this.dpr=Math.min(devicePixelRatio||1,2,Math.sqrt(2000000/Math.max(1,b.width*b.height)));this.canvas.width=Math.max(1,Math.floor(b.width*this.dpr));this.canvas.height=Math.max(1,Math.floor(b.height*this.dpr));this.portrait=innerHeight>innerWidth;this.angle=this.portrait?Math.PI/2:0;this.scale=Math.min(b.width/(this.portrait?M.H:M.W),b.height/(this.portrait?M.W:M.H));this.x=(b.width-(this.portrait?M.H:M.W)*this.scale)/2;this.y=(b.height-(this.portrait?M.W:M.H)*this.scale)/2;}
    screen(x,y){const r=this.canvas.getBoundingClientRect();return {x:r.left+this.x+(this.portrait?M.H-y:x)*this.scale,y:r.top+this.y+(this.portrait?x:y)*this.scale};}
    point(x,y){const r=this.canvas.getBoundingClientRect(),u=(x-r.left-this.x)/this.scale,v=(y-r.top-this.y)/this.scale;return this.portrait?{x:v,y:M.H-u}:{x:u,y:v};}
    transform(c){c.translate(this.x,this.y);c.scale(this.scale,this.scale);if(this.portrait){c.translate(M.H,0);c.rotate(Math.PI/2);}}
    flower(c,x,y,size,color){for(let i=0;i<5;i++){const a=i*Math.PI*2/5;ellipse(c,x+Math.cos(a)*size*.5,y+Math.sin(a)*size*.5,size*.4,size*.35,color);}ellipse(c,x,y,size*.3,size*.3,'#ffd867');}
    scene(c,level){
      const t=THEMES[level.environment];c.fillStyle=gradient(c,0,0,600,400,[t.grass,t.deep,t.grass]);c.fillRect(0,0,600,400);
      if(this.ground.complete&&this.ground.naturalWidth){c.save();c.globalAlpha=.7;c.drawImage(this.ground,0,0,600,400);c.restore();}
      c.strokeStyle='#e4f3ba1c';c.lineWidth=12;for(let i=0;i<7;i++){c.beginPath();c.moveTo(-30,40+i*57);c.bezierCurveTo(170,-20+i*60,380,100+i*50,650,25+i*63);c.stroke();}
      for(let i=0;i<120;i++){const x=18+(i*97+level.id*11)%566,y=15+(i*61+level.id*7)%365;c.strokeStyle=i%2?'#538e6840':'#ecf5be70';c.lineWidth=1.3;c.beginPath();c.moveTo(x-2,y);c.lineTo(x-4,y-4);c.moveTo(x,y);c.lineTo(x+2,y-5);c.stroke();if(i%7===0)this.flower(c,x,y,3.2,i%3?'#fff7d8':'#f6b5cf');}
      c.strokeStyle=level.environment==='backyard'?'#fdf5d9':'#e1ebc477';c.lineWidth=6;c.beginPath();c.roundRect(9,9,582,382,20);c.stroke();
      if(level.environment==='backyard'){for(let y=35;y<385;y+=25)for(const x of [10,590])round(c,x-4,y-7,8,14,3,'#fff8df','#e1d4a7');}
      else{for(let i=0;i<16;i++)ellipse(c,15+i*39,12+(i%2)*2,9,5,i%2?'#d6d9bf':'#f1e6c3');}
      // Tiny border plants are scenery; large raised shapes below are the obstacles.
      for(const [x,y] of [[18,28],[582,374]]){ellipse(c,x+2,y+5,30,19,'#356f7130');for(let i=0;i<5;i++)ellipse(c,x+Math.cos(i*1.4)*17,y+Math.sin(i*1.4)*13,15,13,['#3f9b78','#64b57d','#83c888'][i%3]);}
      for(const s of level.obstacles)this.obstacle(c,s,level.id);
    }
    obstacle(c,s,id){
      if(s.type==='water'){
        c.fillStyle='#8bba9c';c.fillRect(s.x-8,0,s.w+16,400);c.fillStyle=gradient(c,s.x,0,s.x+s.w,0,['#70cee0','#36b1d1','#66c9da']);c.fillRect(s.x,0,s.w,400);
        for(let i=0;i<19;i++){const y=i*24+id%9;c.strokeStyle=i%2?'#b6f2ec99':'#238daa44';c.lineWidth=2;c.beginPath();c.ellipse(s.x+s.w*.5+(i%3-1)*11,y,s.w*.2,4,0,.15,2.9);c.stroke();}
        const x=s.x-18,y=s.gap.y,w=s.w+36,h=s.gap.h;round(c,x+3,y+6,w,h,9,'#2e677040');
        round(c,x,y,w,h,8,id===10?'#b7c4c5':'#ad784f','#8c6c4d');
        for(let xx=x+4;xx<x+w-4;xx+=12){round(c,xx,y+5,10,h-10,3,id===10?'#e0e3cf':gradient(c,xx,y,xx+10,y+h,['#e6c086','#c99a65','#edc98e']),'#ac835a66');c.strokeStyle='#c08f5c66';c.lineWidth=.8;c.beginPath();c.moveTo(xx+3,y+14);c.lineTo(xx+4,y+h-15);c.stroke();}
        for(const yy of [y+5,y+h-5]){round(c,x-3,yy-4,w+6,8,4,id===10?'#e9e5ca':'#e8c68b','#b68b5e');for(let xx=x+3;xx<x+w;xx+=25)ellipse(c,xx,yy,4,5,'#fff0c2');}
        return;
      }
      if(s.type==='circle'){
        ellipse(c,s.x+3,s.y+7,s.r+4,s.r*.84,'#305f6d2c');
        if(['pond','puddle'].includes(s.kind)){
          ellipse(c,s.x,s.y,s.r+4,s.r+4,'#c0d8a9');ellipse(c,s.x,s.y,s.r,s.r,gradient(c,s.x-s.r,s.y-s.r,s.x+s.r,s.y+s.r,['#8ae2e7','#42b7d5','#45a4cd']));
          c.strokeStyle='#d6fbf2aa';c.lineWidth=3;c.beginPath();c.arc(s.x-2,s.y-2,s.r*.72,3.3,5.2);c.stroke();
          for(let i=0;i<3;i++){const x=s.x-20+i*20,y=s.y+10+(i%2)*12;c.strokeStyle='#b4f3eeaa';c.lineWidth=2;c.beginPath();c.ellipse(x,y,10,3,0,.1,2.9);c.stroke();}
          if(s.kind==='pond'){ellipse(c,s.x+s.r*.45,s.y+s.r*.25,15,11,'#65bb78');polygon(c,[[s.x+s.r*.45,s.y+s.r*.25],[s.x+s.r*.45+15,s.y+s.r*.25-4],[s.x+s.r*.45+9,s.y+s.r*.25+9]],'#4eb7d5');this.flower(c,s.x+s.r*.45-6,s.y+s.r*.25-4,6,'#f3a5cd');}
        }else if(s.kind==='rock'){
          const x=s.x,y=s.y,r=s.r;polygon(c,[[x-r,y-4],[x-r*.6,y-r*.8],[x+r*.25,y-r],[x+r,y-r*.2],[x+r*.9,y+r*.6],[x-r*.2,y+r*.85]],gradient(c,x-r,y-r,x+r,y+r,['#d7d9d3','#9aaeb1','#708f9a']),'#7d9c9e');polygon(c,[[x-r*.6,y-r*.8],[x-r*.2,y+r*.15],[x+r*.25,y-r]],'#e9e9d4aa');c.strokeStyle='#e4efdc';c.lineWidth=3;c.beginPath();c.moveTo(x-r*.55,y-r*.4);c.lineTo(x-r*.2,y-r*.7);c.stroke();
        }else{
          ellipse(c,s.x,s.y,s.r,s.r,gradient(c,s.x-s.r,s.y-s.r,s.x+s.r,s.y+s.r,['#9bdb7c','#48a77a','#2d8971']));
          for(let i=0;i<10;i++){const a=i*2.4,r=(i%3+1)*s.r*.18;ellipse(c,s.x+Math.cos(a)*r,s.y+Math.sin(a)*r, s.r*.32,s.r*.27,['#80cb7a','#5bb77b','#9bd68c'][i%3]);}
          if(s.kind==='bush')for(let i=0;i<6;i++)this.flower(c,s.x+Math.cos(i*2.4)*s.r*.6,s.y+Math.sin(i*2.4)*s.r*.57,5,'#f8a3bf');
          else this.reeds(c,s.x-s.r*.6,s.y-s.r*.2,s.r*1.2,s.r*.9);
        }return;
      }
      const {x,y,w,h}=s;round(c,x+4,y+7,w,h,15,'#335d6233');
      if(s.kind==='sandbox'){
        round(c,x,y,w,h,16,'#c58b56','#a9784d');round(c,x+8,y+8,w-16,h-16,11,gradient(c,x,y,x+w,y+h,['#ffe5a0','#ebc376']));
        for(let i=0;i<24;i++)ellipse(c,x+17+i*37%(w-32),y+17+i*19%(h-33),1.5,1,'#bb935155');round(c,x+w-35,y+24,18,23,3,'#a883df','#8460bd');ellipse(c,x+w-26,y+24,10,4,'#c5a8ee');c.strokeStyle='#65bbcf';c.lineWidth=5;c.beginPath();c.moveTo(x+22,y+h-26);c.lineTo(x+41,y+h-41);c.stroke();ellipse(c,x+42,y+h-42,7,8,'#82d0df');
      }else if(s.kind==='wagon'){
        for(const xx of [x+16,x+w-17])for(const yy of [y+2,y+h-2])ellipse(c,xx,yy,12,9,'#466274');round(c,x,y+6,w,h-12,10,gradient(c,x,y,x+w,y+h,['#fc9b76','#e66569']),'#bc5a68');round(c,x+9,y+14,w-18,h-28,5,'#f7bc83','#d38362');for(let xx=x+17;xx<x+w-10;xx+=22)round(c,xx,y+14,7,h-28,3,'#ffd1a1');c.strokeStyle='#aa7fc4';c.lineWidth=5;c.beginPath();c.moveTo(x+w,y+h*.45);c.lineTo(x+w+15,y+h*.45);c.lineTo(x+w+21,y+h*.2);c.stroke();
      }else if(s.kind==='bench'){
        round(c,x+9,y+2,10,h-4,4,'#5d8c83');round(c,x+w-19,y+2,10,h-4,4,'#5d8c83');for(let yy=y+6;yy<y+h-5;yy+=16){round(c,x,yy,w,12,4,gradient(c,x,yy,x+w,yy+12,['#e6bc84','#c28d5e','#e6bb82']),'#ad8058');for(const xx of [x+14,x+w-14])ellipse(c,xx,yy+6,1.4,1.4,'#8c745c');}
      }else{
        round(c,x,y,w,h,14,'#c59e69','#a07c53');round(c,x+5,y+5,w-10,h-10,10,'#6eaf78');for(let i=0;i<10;i++){const xx=x+12+i*31%(w-24),yy=y+11+i*17%(h-22);if(s.kind==='flowers')this.flower(c,xx,yy,7,['#f89cc3','#ffe6a6','#c4a6ef'][i%3]);}if(s.kind==='reeds')this.reeds(c,x+10,y+14,w-20,h-24);
      }
    }
    reeds(c,x,y,w,h){for(let i=0;i<8;i++){const xx=x+i*w/8,yy=y+h*(i%3)/4;c.strokeStyle=i%2?'#45976c':'#7db464';c.lineWidth=3;c.lineCap='round';c.beginPath();c.moveTo(xx,yy+h*.5);c.quadraticCurveTo(xx-5,yy+2,xx+(i%2?6:-7),yy-13);c.stroke();if(i%2)round(c,xx-3,yy-17,6,13,3,'#a47a50');}}
    body(fur,rear,joy){
      const key=fur+':'+rear+':'+joy;if(this.cats.has(key))return this.cats.get(key);const cv=document.createElement('canvas');cv.width=336;cv.height=252;const c=cv.getContext('2d');c.setTransform(3,0,0,3,144,216);const f=FUR[fur];
      ellipse(c,-2,-16,18,13,gradient(c,-16,-30,15,-5,[f.light,f.base,f.dark]));ellipse(c,6,-14,9,10,f.light);
      if(fur===3){ellipse(c,-11,-20,7,8,'#555762');ellipse(c,-3,-26,8,5,'#e7a060');}
      else{c.strokeStyle=f.dark;c.lineWidth=2.3;c.lineCap='round';for(let i=0;i<3;i++){c.beginPath();c.moveTo(-15+i*6,-27);c.lineTo(-13+i*6,-21);c.stroke();}}
      polygon(c,[[0,-22],[17,-21],[10,-10]],fur===1?'#e19bbd':'#a78ad7');ellipse(c,10,-12,3.2,3.2,'#ffd779');ellipse(c,9,-13,1,1,'#fff7cb');
      const hx=12,hy=-32;polygon(c,[[hx-14,hy-5],[hx-14,hy-21],[hx-3,hy-13]],f.base,f.dark);polygon(c,[[hx+5,hy-13],[hx+16,hy-21],[hx+16,hy-3]],f.base,f.dark);
      polygon(c,[[hx-13,hy-7],[hx-13,hy-17],[hx-6,hy-12]],'#edb3c0');polygon(c,[[hx+8,hy-12],[hx+14,hy-17],[hx+14,hy-7]],'#edb3c0');ellipse(c,hx,hy,16,14,gradient(c,hx-14,hy-14,hx+15,hy+12,[f.light,f.base,f.base]));
      if(fur===3){ellipse(c,hx-8,hy-6,7,7,'#e1a065');ellipse(c,hx+9,hy-5,6,8,'#585a65');}
      if(!rear){
        c.fillStyle=f.light;c.beginPath();c.moveTo(hx-1,hy-13);c.bezierCurveTo(hx+8,hy-6,hx+4,hy+1,hx+10,hy+7);c.lineTo(hx-5,hy+8);c.bezierCurveTo(hx+2,hy+1,hx-4,hy-4,hx-1,hy-13);c.fill();ellipse(c,hx+1,hy+6,12,7,'#fff4e2');
        for(const ex of [hx-5,hx+8]){if(joy){c.strokeStyle='#63535c';c.lineWidth=1.7;c.beginPath();c.arc(ex,hy,3,Math.PI,Math.PI*2);c.stroke();}else{ellipse(c,ex,hy-1,4.1,5.2,'#fff9e9');ellipse(c,ex+1,hy,2.8,4,gradient(c,ex,hy-4,ex,hy+4,[f.eye,'#386b70']));ellipse(c,ex+1.3,hy,1.3,3,'#344452');ellipse(c,ex+1,hy-3,1.2,1.4,'#fff');}}
        ellipse(c,hx-9,hy+5,3,1.5,'#edb0bf88');ellipse(c,hx+13,hy+5,3,1.5,'#edb0bf88');polygon(c,[[hx,hy+4],[hx+5,hy+4],[hx+2.5,hy+7]],'#d68191');c.strokeStyle='#88616a';c.lineWidth=.9;c.lineCap='round';c.beginPath();c.moveTo(hx+2.5,hy+7);c.quadraticCurveTo(hx+5,hy+11,hx+9,hy+7);c.stroke();for(const yy of [5,8]){c.beginPath();c.moveTo(hx-8,hy+yy);c.lineTo(hx-19,hy+yy-1);c.moveTo(hx+12,hy+yy);c.lineTo(hx+21,hy+yy-2);c.stroke();}
      }else{c.strokeStyle=f.dark;c.lineWidth=2;for(let i=0;i<3;i++){c.beginPath();c.moveTo(hx-6+i*6,hy-9);c.lineTo(hx-4+i*5,hy-3);c.stroke();}}
      // Fine fur strokes stay in the bounded sprite cache, rather than being redrawn each frame.
      c.strokeStyle=fur===0?'#b4c3d055':'#fff7dc88';c.lineWidth=.55;for(let i=0;i<18;i++){const x=-16+i*17%49,y=-10-i*13%32;c.beginPath();c.moveTo(x,y);c.lineTo(x+1.5,y+2);c.stroke();}
      this.cats.set(key,cv);return cv;
    }
    kitty(c,fur,x,y,size,angle,time,walk=0,joy=false,reduced=false,front=false){
      const a=angle+this.angle,right=Math.cos(a)>=0,rear=Math.sin(a)<-.4&&!joy&&!front,f=FUR[fur];
      if(this.ready){
        const side=Math.abs(Math.cos(a))>Math.abs(Math.sin(a)),row=front||joy?0:side?4:Math.sin(a)<0?2:0,frame=!reduced&&walk>0?Math.floor(walk/22)%2:0;
        const [sx,sy,sw,sh]=this.frames[(row+frame)*4+fur],height=54,width=height*sw/sh,bob=!reduced&&walk>0?Math.abs(Math.sin(walk*.14))*1.5:0;
        c.save();c.translate(x,y);c.rotate(-this.angle);ellipse(c,0,2,21*size,7*size,'#42676c30');c.scale((side&&!front&&!joy&&!right?-1:1)*size,size);c.translate(0,-bob);c.drawImage(this.atlas,sx,sy,sw,sh,-width/2,-height,width,height);c.restore();return;
      }
      c.save();c.translate(x,y);c.rotate(-this.angle);ellipse(c,0,2,24*size,8*size,'#42676c33');c.scale(size*(right?1:-1),size);if(!reduced)c.rotate(Math.sin(a)*.07);
      const step=reduced?0:Math.sin(walk*.13),bob=reduced?0:Math.abs(step)*1.2;c.translate(0,-bob);
      c.strokeStyle=f.dark;c.lineWidth=7;c.lineCap='round';c.beginPath();c.moveTo(-15,-12);c.bezierCurveTo(-33,-17,-35,-30,-26+(reduced?0:Math.sin(time*3)*2),-33);c.stroke();
      ellipse(c,-11-step*4,-3,7,4,f.dark);ellipse(c,11+step*4,-3,7,4,f.dark);c.drawImage(this.body(fur,rear,joy),-48,-72,112,84);ellipse(c,-11+step*4,-2,7,4,f.base);ellipse(c,12-step*4,-2,7,4,f.light);c.restore();
    }
    offset(home,index,fraction=1){const x=(-40+index*25)*fraction,y=(23+index*13)*fraction,co=Math.cos(this.angle),si=Math.sin(this.angle);return {x:home.x+co*x+si*y,y:home.y-si*x+co*y};}
    billboard(c,x,y,fn){c.save();c.translate(x,y);c.rotate(-this.angle);fn(c);c.restore();}
    prefix(route,d){const out=[];for(let i=0;i<route.points.length;i++){if(route.cumulative[i]>d){const p=M.at(route,d);out.push({x:p.x,y:p.y});break;}out.push(route.points[i]);}return out;}
    draw(g,reduced){
      const c=this.c,l=g.level,t=THEMES[l.environment];c.setTransform(this.dpr,0,0,this.dpr,0,0);c.fillStyle=t.grass;c.fillRect(0,0,this.w,this.h);c.save();this.transform(c);
      if(this.backgroundID!==l.id){const bg=this.background.getContext('2d');bg.setTransform(2,0,0,2,0,0);this.scene(bg,l);this.backgroundID=l.id;}
      c.drawImage(this.background,0,0,600,400);
      for(const ps of g.trails){c.globalAlpha=.5;line(c,ps,'#efffd6',5,[3,10]);c.globalAlpha=1;}
      if(g.hintTime>0){const route=M.build(l.hints[g.rescued],l.home,l.obstacles),ps=this.prefix(route,route.total*.64);c.globalAlpha=reduced?.8:.55+Math.sin(g.time*3)*.13;line(c,ps,'#fff8b9',12);line(c,ps,'#6d8bba',4,[6,9]);c.globalAlpha=1;const tip=ps.at(-1);ellipse(c,tip.x,tip.y,8,8,'#fff5d3');}
      if(g.phase==='drawing'&&g.raw.length>1){const preview=g.preview();line(c,preview.route.points,preview.hit?'#ffe6bd75':'#f8fff078',M.CLEARANCE*2);line(c,preview.route.points,'#fff7dcaa',M.CLEARANCE*2,[3,9]);if(preview.hit){ellipse(c,preview.hit.point.x,preview.hit.point.y,15,15,'#ffdf9bcc');paw(c,preview.hit.point.x,preview.hit.point.y,12,'#aa824e');}}
      const ps=g.phase==='drawing'?g.raw:g.route.points;if(ps.length>1){line(c,ps,'#ffffffd9',13);line(c,ps,g.phase==='returning'?'#b4a1d5':'#9561d5',7);if(['walking','blocked','short','returning','reunion'].includes(g.phase))line(c,this.prefix(g.route,g.travelled),'#69c5b1',6);}
      if(g.phase==='drawing'&&this.editable){for(let i=1;i<g.raw.length;i++){const q=g.raw[i];ellipse(c,q.x,q.y,8,8,'#fff9e7');ellipse(c,q.x,q.y,4.5,4.5,'#a279d6');}}
      if(g.hit&&['blocked','returning'].includes(g.phase)){const s=l.obstacles[g.hit.obstacle];c.strokeStyle='#ffe3a5';c.lineWidth=5;c.globalAlpha=reduced?.8:.65+Math.sin(g.time*4)*.13;c.beginPath();if(s.type==='circle')c.arc(s.x,s.y,s.r+7,0,Math.PI*2);else if(s.type==='water')c.arc(g.hit.point.x,g.hit.point.y,30,0,Math.PI*2);else c.roundRect(s.x-5,s.y-5,s.w+10,s.h+10,18);c.stroke();c.globalAlpha=1;}
      c.strokeStyle='#fff0d7';c.lineWidth=3;c.setLineDash([5,7]);c.beginPath();c.arc(l.home.x,l.home.y,46,0,Math.PI*2);c.stroke();c.setLineDash([]);
      const active=Math.min(g.rescued,l.starts.length-1),start=l.starts[active],idle=['ready','drawing'].includes(g.phase);
      if(idle){const r=39+(reduced?0:Math.sin(g.time*2.7)*3)+(this.beacon>0?5:0);ellipse(c,start.x,start.y,r,r,'#e7ffd86b');c.strokeStyle='#efffe5';c.lineWidth=3;c.beginPath();c.arc(start.x,start.y,r,0,Math.PI*2);c.stroke();}
      const momAngle=Math.atan2(start.y-l.home.y,start.x-l.home.x);this.kitty(c,l.mom,l.home.x,l.home.y,1.55,momAngle,g.time,0,g.phase==='reunion'||g.phase==='complete',reduced,true);
      this.billboard(c,l.home.x,l.home.y,(c)=>{heart(c,41,-35,12,'#f58cb8');c.font='900 15px ui-rounded,system-ui';c.textAlign='center';c.fillStyle='#59674f';c.strokeStyle='#fff7e5';c.lineWidth=4;c.strokeText('Mom',0,29);c.fillText('Mom',0,29);});
      for(let i=0;i<l.starts.length;i++){
        const fur=i?(l.fur+2)%4:l.fur;let q=l.starts[i],a=Math.atan2(l.home.y-q.y,l.home.x-q.x),walk=0,joy=false;
        if(i<g.rescued){q=this.offset(l.home,i);a=momAngle;joy=true;}
        else if(i===g.rescued){q=g.position;a=q.angle;walk=['walking','returning'].includes(g.phase)?g.travelled:0;if(g.phase==='reunion'){q=this.offset(l.home,i,Math.min(1,g.reunionTime/(reduced?.3:.9)));joy=true;}}
        this.kitty(c,fur,q.x,q.y,1.06,a,g.time,walk,joy,reduced);
      }
      if(idle)this.billboard(c,start.x,start.y,c=>{const y=-69+(reduced?0:Math.sin(g.time*3)*3);polygon(c,[[-8,y],[8,y],[8,y+10],[17,y+10],[0,y+24],[-17,y+10],[-8,y+10]],'#fff9d1','#c7b872');});
      if(['blocked','short'].includes(g.phase))this.billboard(c,g.position.x,g.position.y,c=>{ellipse(c,4,-76,13,13,'#fff7d9');c.font='900 19px system-ui';c.fillStyle='#bd9850';c.textAlign='center';c.fillText('?',4,-70);});
      if(g.phase==='reunion')this.billboard(c,l.home.x,l.home.y,c=>{for(let i=0;i<3;i++){const y=-63-i*13-(reduced?0:g.reunionTime*12);heart(c,-22+i*21,y,7+i%2,'#f28db6');}});
      if(this.cursor&&['ready','drawing'].includes(g.phase)){const end=g.raw.at(-1);if(end)line(c,[end,this.cursor],'#fff7e5',3,[4,5]);ellipse(c,this.cursor.x,this.cursor.y,8,8,'#fff5cc');}
      c.restore();
    }
    thumbnail(canvas,l){const c=canvas.getContext('2d'),scale=canvas.width/600;c.save();c.scale(scale,scale);this.scene(c,l);const old=this.angle;this.angle=0;this.kitty(c,l.mom,l.home.x,l.home.y,1.6,Math.PI,0,0,false,true);for(let i=0;i<l.starts.length;i++)this.kitty(c,i?(l.fur+2)%4:l.fur,l.starts[i].x,l.starts[i].y,1.15,0,0,0,false,true);this.angle=old;c.restore();}
  }
  window.KittyRescueArt={Art,THEMES,icon,ellipse,round,line,gradient,heart,paw};
})();
