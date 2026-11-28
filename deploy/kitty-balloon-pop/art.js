/* Local garden and glossy balloon art. All dimensions are CSS pixels. */
(function () {
  'use strict';
  const M=BalloonPop;
  const ellipse=(c,x,y,rx,ry,color)=>{c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill();};
  function star(c,x,y,r,color,points=5) {
    c.beginPath();for(let i=0;i<points*2;i++){const a=-Math.PI/2+i*Math.PI/points,d=i%2?r*.46:r;c.lineTo(x+Math.cos(a)*d,y+Math.sin(a)*d);}c.closePath();c.fillStyle=color;c.fill();
  }
  function paw(c,x,y,r,color) {
    ellipse(c,x,y+r*.2,r*.47,r*.37,color);
    for(const [a,b] of [[-.55,-.18],[-.2,-.55],[.22,-.55],[.57,-.18]])ellipse(c,x+a*r,y+b*r,r*.17,r*.23,color);
  }
  function balloonPath(c,shape,r) {
    c.beginPath();
    if(shape==='heart') {
      c.moveTo(0,r);c.bezierCurveTo(-r*1.65,-r*.2,-r*.85,-r*1.65,0,-r*.64);
      c.bezierCurveTo(r*.85,-r*1.65,r*1.65,-r*.2,0,r);
    } else if(shape==='star') {
      for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,d=i%2?r*.57:r*1.16;c.lineTo(Math.cos(a)*d,Math.sin(a)*d);}c.closePath();
    } else c.ellipse(0,0,r*.92,r*1.13,0,0,Math.PI*2);
  }
  function balloon(c,b,x,y,r,thread=true,angle=0,sway=0,scale=1,sprite=null) {
    const col=M.COLORS.find(v=>v.id===b.color)||M.COLORS[0],pattern=b.pattern??col.pattern,neck=b.neck??1;
    c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);
    if(thread){c.strokeStyle='#5d71967a';c.lineWidth=1.4;c.beginPath();c.moveTo(0,r*neck);c.bezierCurveTo(15+sway,r*neck+17,-14+sway,r*neck+35,3+sway,r*neck+51);c.stroke();}
    if(sprite){const d=sprite.pixelRatio;c.drawImage(sprite,-sprite.width/d/2,-sprite.height/d/2,sprite.width/d,sprite.height/d);c.restore();return;}
    c.save();c.shadowColor=col.dark+'35';c.shadowBlur=8;c.shadowOffsetY=5;
    balloonPath(c,b.shape,r);const g=c.createRadialGradient(-r*.38,-r*.48,r*.05,r*.2,r*.3,r*1.7);
    g.addColorStop(0,col.light);g.addColorStop(.4,col.hex);g.addColorStop(1,col.dark);
    c.fillStyle=g;c.fill();c.shadowColor='transparent';c.strokeStyle=col.dark+'a0';c.lineWidth=1.5;c.lineJoin='round';c.stroke();
    c.clip();c.globalAlpha=.22;
    if(pattern==='dots')for(const [dx,dy] of [[-.28,.2],[.25,.15],[0,.6]])ellipse(c,dx*r,dy*r,r*.12,r*.12,'#fff');
    else if(pattern==='paw')paw(c,0,r*.29,r*.48,'#fff');
    else if(pattern==='stripe'){c.strokeStyle='#fff';c.lineWidth=r*.11;for(let i=-1;i<3;i++){c.beginPath();c.moveTo(-r,r*(.2+i*.32));c.lineTo(r,r*(-.3+i*.32));c.stroke();}}
    c.globalAlpha=.8;ellipse(c,-r*.37,-r*.43,r*.15,r*.28,'#fff');
    c.globalAlpha=.35;ellipse(c,-r*.1,-r*.68,r*.08,r*.07,'#fff');
    c.strokeStyle='#ffffff8a';c.lineWidth=r*.04;c.beginPath();c.ellipse(r*.15,r*.2,r*.69,r*.76,-.25,.1,1.3);c.stroke();c.restore();
    c.fillStyle=col.dark;c.beginPath();c.moveTo(0,r*(neck-.04));c.lineTo(-r*.1,r*(neck+.18));c.lineTo(r*.12,r*(neck+.18));c.closePath();c.fill();c.restore();
  }
  function icon(kind,color='blue',shape='round') {
    const col=M.COLORS.find(c=>c.id===color)||M.COLORS[0];
    const paths={round:'M25 4c-23 0-23 33 0 36C48 37 48 4 25 4z',heart:'M25 39C-5 20 10-1 25 12 40-1 55 20 25 39z',star:'m25 3 7 13 15 2-11 11 3 15-14-8-14 8 3-15L3 18l15-2z'};
    if(kind==='any')return '<svg viewBox="0 0 50 55" aria-hidden="true"><path d="m12 30 8 21m20-24L28 51M25 33v19" stroke="#9881b3" fill="none" stroke-width="1.5"/><g data-balloon><ellipse cx="12" cy="20" rx="10" ry="13" fill="#218fef" stroke="#1464ba"/><ellipse cx="8" cy="15" rx="2" ry="4" fill="#fff9"/></g><g data-balloon><path d="m38 5 4 8 8 1-6 6 1 9-7-4-8 4 2-9-6-6 8-1z" fill="#ffd134" stroke="#daa128"/></g><g data-balloon><path d="M25 38C-1 22 14 10 25 21 36 10 51 22 25 38z" fill="#f14a9e" stroke="#bc287d"/><ellipse cx="18" cy="24" rx="2" ry="4" fill="#fff9"/></g></svg>';
    if(kind==='restart')return '<svg viewBox="0 0 50 50" aria-hidden="true"><path d="M12 17a17 17 0 1 1-2 19M10 7v13h13" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>';
    if(kind==='challenge')return '<svg viewBox="0 0 50 50" aria-hidden="true"><path d="m25 3 7 13 15 2-11 11 3 15-14-8-14 8 3-15L3 18l15-2z" fill="#ffc631" stroke="#d6951a" stroke-width="2"/><path d="m16 25 6 6 13-14" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/></svg>';
    const marks=col.pattern==='paw'?'<path d="M19 28q6-9 12 0c4 9-16 9-12 0" fill="#fff"/><g fill="#fff"><circle cx="15" cy="23" r="2.7"/><circle cx="22" cy="19" r="2.7"/><circle cx="29" cy="19" r="2.7"/><circle cx="35" cy="23" r="2.7"/></g>':col.pattern==='dots'?'<g fill="#fff"><circle cx="18" cy="26" r="3"/><circle cx="31" cy="24" r="3"/><circle cx="25" cy="33" r="3"/></g>':'<path d="m12 28 24-10m-20 18 23-10" stroke="#fff" stroke-width="4"/>';
    return '<svg viewBox="0 0 50 55" aria-hidden="true"><path d="M25 38q8 7 0 14" fill="none" stroke="#8b73aa" stroke-width="1.7"/><path d="'+paths[shape]+'" fill="'+col.hex+'" stroke="'+col.dark+'" stroke-width="1.5"/>'+marks+'<ellipse cx="17" cy="14" rx="3" ry="6" fill="#fff9" transform="rotate(25 17 14)"/></svg>';
  }
  class Art {
    constructor(canvas) {
      this.canvas=canvas;this.c=canvas.getContext('2d');this.backdrop=document.createElement('canvas');this.sprites=new Map();this.atlas=new Image();this.atlas.src='../assets/kitty-celebrations-v4.png';
      this.atlas.onload=()=>this.onready?.();this.resize();
    }
    resize() {
      const box=this.canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);
      if(!box.width||!box.height)return;
      if(this.w===box.width&&this.h===box.height&&this.dpr===d&&this.backdrop.width)return;
      this.w=box.width;this.h=box.height;this.dpr=d;this.sprites.clear();
      this.canvas.width=Math.round(this.w*this.dpr);this.canvas.height=Math.round(this.h*this.dpr);
      this.r=Math.max(33,Math.min(52,this.w/10));this.kittySize=Math.max(70,Math.min(170,this.h*.3));
      this.top=this.r*1.4+8;this.span=Math.max(55,this.h-this.kittySize*.8-this.top-12);
      this.escape=(-this.r*1.8-this.top)/this.span;
      this.columns=this.w>=640||this.w/this.h>2?4:2;
      const spacing=this.w*(this.columns===4?.24:.46),target=this.r*2.35+12;
      this.weave=Math.max(2,Math.min(32,(spacing-target-12)/2));
      this.backdrop.width=this.canvas.width;this.backdrop.height=this.canvas.height;
      const bg=this.backdrop.getContext('2d');bg.setTransform(d,0,0,d,0,0);this.background(bg,this.w,this.h);
    }
    sprite(b) {
      const key=b.color+':'+b.shape;
      if(!this.sprites.has(key)) {
        const sprite=document.createElement('canvas'),d=this.dpr;
        sprite.width=sprite.height=Math.ceil((this.r*2.6+24)*d);sprite.pixelRatio=d;
        const c=sprite.getContext('2d');c.setTransform(d,0,0,d,sprite.width/2,sprite.height/2);
        balloon(c,b,0,0,this.r,false);this.sprites.set(key,sprite);
      }
      return this.sprites.get(key);
    }
    motion(){return {escape:this.escape,speed:14/this.span,gap:(this.r*2.35+26)/this.span,columns:this.columns};}
    position(b,time,reduced) {
      const base=this.columns===4?.14+(b.slot*.24):b.slot%2?.73:.27,t=b.flight||0,phase=b.phase||0;
      return {x:this.w*base+(reduced?0:Math.sin(t*.9+phase)*this.weave),
        y:this.top+b.y*this.span+(reduced?0:Math.sin(t*1.4+phase)*3),r:this.r,
        angle:reduced?0:Math.sin(t*1.3+phase)*.065,sway:reduced?0:Math.sin(t*1.6+phase)*9,
        scale:reduced?1:.88+.12*Math.min(1,(b.age??1)/.22)};
    }
    background(c,w,h) {
      const sky=c.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#6cd4f4');sky.addColorStop(1,'#d1fff0');c.fillStyle=sky;c.fillRect(0,0,w,h);
      ellipse(c,w*.86,Math.min(60,h*.18),30,30,'#fff0a0');ellipse(c,w*.86-3,Math.min(58,h*.18)-3,24,24,'#ffe05d');
      for(const [x,y,s] of [[.13,.12,.9],[.52,.26,.65],[.9,.44,.7]]) {
        const xx=x*w,yy=y*h;ellipse(c,xx,yy,47*s,12*s,'#ffffffa8');ellipse(c,xx-20*s,yy-6*s,22*s,17*s,'#ffffffa8');ellipse(c,xx+6*s,yy-12*s,25*s,20*s,'#ffffffa8');
      }
      c.fillStyle='#70d6a8';c.beginPath();c.moveTo(0,h);c.lineTo(0,h*.82);c.bezierCurveTo(w*.22,h*.61,w*.3,h*.99,w*.68,h*.8);c.quadraticCurveTo(w*.9,h*.64,w,h*.8);c.lineTo(w,h);c.fill();
      c.fillStyle='#45bd8b';c.beginPath();c.moveTo(0,h*.94);c.quadraticCurveTo(w*.22,h*.79,w*.51,h*.94);c.quadraticCurveTo(w*.8,h*.77,w,h*.92);c.lineTo(w,h);c.lineTo(0,h);c.fill();
      const edge=Math.min(80,w*.1);c.fillStyle='#8a6655';c.fillRect(edge-6,h*.71,12,h*.25);
      for(const [x,y,r] of [[edge,h*.68,37],[edge-20,h*.73,25],[edge+23,h*.73,30]])ellipse(c,x,y,r,r*.85,'#2ead82');
      for(let i=0;i<Math.min(14,Math.floor(w/34));i++) {
        const x=15+i*(w-30)/Math.min(13,Math.floor(w/34)-1),y=h-9-(i*13%24);
        if(Math.abs(x-w/2)<this.kittySize*.47)continue;
        c.strokeStyle='#219c72';c.lineWidth=2;c.beginPath();c.moveTo(x,y+10);c.lineTo(x,y-3);c.stroke();
        for(let j=0;j<5;j++){const a=j*Math.PI*2/5;ellipse(c,x+Math.cos(a)*4,y+Math.sin(a)*4,3.3,3.3,i%2?'#ffe66e':'#ffb4d8');}ellipse(c,x,y,2.3,2.3,'#e7a126');
      }
      ellipse(c,w/2,h-8,this.kittySize*.38,8,'#298c6540');
    }
    kitty(c,x,y,size,col,time,happy,reduced) {
      if(!this.atlas.complete||!this.atlas.naturalWidth)return;
      if(!reduced&&happy)KittyCelebrate.drawKitty(c,this.atlas,col,x,y,size,'sway',time);
      else {const sw=this.atlas.naturalWidth/4,sh=this.atlas.naturalHeight/4;c.drawImage(this.atlas,col*sw,0,sw,sh,x-size/2,y-size,size,size);}
    }
    draw(game,reduced,calm=reduced) {
      const c=this.c,w=this.w,h=this.h;c.setTransform(this.dpr,0,0,this.dpr,0,0);c.clearRect(0,0,w,h);c.drawImage(this.backdrop,0,0,w,h);
      for(const b of game.balloons)if(b.alive){const p=this.position(b,game.time,calm);balloon(c,b,p.x,p.y,p.r,true,p.angle,p.sway,p.scale,this.sprite(b));}
      for(const p of game.particles) {
        c.save();c.translate(p.x,p.y);c.rotate(p.angle);c.globalAlpha=Math.max(0,1-p.age/p.life);
        if(p.kind===0)star(c,0,0,5,p.color);else if(p.kind===1)paw(c,0,0,5,'#fff');
        else if(p.kind===2){c.fillStyle=p.color;c.fillRect(-3,-2,7,4);}else ellipse(c,0,0,3,3,'#fff4b6');c.restore();
      }
      for(const s of game.surprises) {
        c.save();c.globalAlpha=Math.min(1,(1.6-s.age)*2);const y=s.y-s.age*20;
        if(s.kind===0)this.kitty(c,s.x,y+20,62,1,game.time,true,reduced);
        else if(s.kind===1){ellipse(c,s.x-9,y,10,15,'#ff8bc9');ellipse(c,s.x+9,y,10,15,'#d5a5ff');ellipse(c,s.x,y,3,12,'#7952a6');}
        else star(c,s.x,y,19,'#ffe361');c.restore();
      }
      this.kitty(c,w/2,h+7,this.kittySize,2,game.time,game.reaction>0,reduced);
    }
  }
  window.BalloonArt={Art,balloon,star,paw,icon};
})();
