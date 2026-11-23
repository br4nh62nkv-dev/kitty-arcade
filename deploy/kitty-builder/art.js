/* Local garden illustration and expressive, articulated kittens. Physics stays in model.js. */
(function () {
  'use strict';
  const M=BuilderModel;
  function ellipse(c,x,y,rx,ry,color) {
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,Math.PI*2);c.fill();
  }
  function rounded(c,x,y,w,h,r,color) {
    c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();
  }
  function gradient(c,x,y,x2,y2,colors) {
    const g=c.createLinearGradient(x,y,x2,y2);colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));return g;
  }
  function path(c,points,fill,stroke,width=1) {
    c.beginPath();points.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();
    if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
  }
  function cloud(c,x,y,s) {
    c.save();c.translate(x,y);c.scale(s,s);
    ellipse(c,0,7,53,13,'#7ab7d526');ellipse(c,0,0,51,17,'#f4fcff');ellipse(c,-24,-9,23,21,'#fff');ellipse(c,5,-18,29,26,'#fff');ellipse(c,33,-4,23,17,'#eafaff');
    c.restore();
  }
  function flower(c,x,y,color,s=1) {
    c.strokeStyle='#238b4e';c.lineWidth=2*s;c.beginPath();c.moveTo(x,y+13*s);c.lineTo(x,y);c.stroke();
    for(let n=0;n<5;n++){const a=n*Math.PI*2/5;ellipse(c,x+Math.cos(a)*4*s,y+Math.sin(a)*4*s,3.6*s,3.6*s,color);}
    ellipse(c,x,y,2.5*s,2.5*s,'#ffdb58');
  }
  function paw(c,x,y,size,color) {
    c.save();c.translate(x,y);c.scale(size/20,size/20);
    ellipse(c,0,4,6,5,color);
    [[-7,-2],[-3,-6],[3,-6],[7,-2]].forEach(p=>ellipse(c,p[0],p[1],2.4,3,color));c.restore();
  }
  function ball(c,x,y,r,angle=0,color='#ffb647') {
    c.save();c.translate(x,y);c.rotate(angle);
    c.fillStyle=gradient(c,-r,-r,r,r,['#fff1a1',color,'#e16637']);c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fill();
    c.strokeStyle='#fff5cf';c.lineWidth=4;c.beginPath();c.arc(0,0,r*.64,-1.1,1.4);c.stroke();
    c.strokeStyle='#9f69d9';c.lineWidth=3;c.beginPath();c.arc(0,0,r*.95,-.25,1.8);c.stroke();
    ellipse(c,-r*.35,-r*.4,r*.2,r*.12,'#ffffffc0');c.restore();
  }
  function piece(c,p,time=0,reduced=false) {
    const d=M.dims(p),x=p.x,y=p.y,w=d.w,h=d.h;
    if(p.type==='ball'){ellipse(c,x+w/2,y+2,14,3,'#386d4430');ball(c,x+16,y-16,16);return;}
    ellipse(c,x+w/2,y+3,w*.45,5,'#315e4730');
    if(p.type==='block'){
      rounded(c,x,y-h,w,h,6,gradient(c,x,y-h,x+w,y,['#bd91ff','#8b59db','#6e42b5']));
      rounded(c,x+3,y-h+3,w-6,10,4,'#dbbcff');
      rounded(c,x+5,y-h+17,4,h-24,2,'#bc8cf166');
      paw(c,x+w/2,y-h/2+3,24,'#f6e4ffb0');
      [[8,8],[w-8,8],[8,h-8],[w-8,h-8]].forEach(q=>ellipse(c,x+q[0],y-h+q[1],2,2,'#623e9b80'));
    }else if(p.type==='ramp'){
      const a=M.surface(p,x),b=M.surface(p,x+w);
      path(c,[[x,a],[x+w,b],[x+w,y],[x,y]],gradient(c,x,y-h,x,y,['#ffd66e','#f6b439','#df8c24']),'#bd7b2a',1.5);
      c.strokeStyle='#fff1a5';c.lineWidth=7;c.lineCap='round';c.beginPath();c.moveTo(x+2,a);c.lineTo(x+w-2,b);c.stroke();
      c.strokeStyle='#c9872540';c.lineWidth=2;
      for(let i=24;i<w;i+=24){const yy=M.surface(p,x+i);c.beginPath();c.moveTo(x+i,yy+10);c.lineTo(x+i,y-4);c.stroke();}
      paw(c,x+w*.65,y-h*.24,22,'#fff4ba');
    }else if(p.type==='bridge'){
      // Rails sit behind the walking deck and have no invisible wall collision.
      c.strokeStyle='#1b938e';c.lineWidth=5;c.lineCap='round';
      for(const xx of [x+5,x+w-5]){c.beginPath();c.moveTo(xx,y-h);c.lineTo(xx,y-h-26);c.stroke();}
      c.strokeStyle='#f6df93';c.lineWidth=3;c.beginPath();c.moveTo(x+5,y-h-22);c.quadraticCurveTo(x+w/2,y-h-7,x+w-5,y-h-22);c.stroke();
      rounded(c,x,y-h,w,h,4,gradient(c,0,y-h,0,y,['#6ef0cf','#23b8aa','#158c91']));
      for(let xx=x+16;xx<x+w;xx+=16){c.strokeStyle='#147c8445';c.lineWidth=1.5;c.beginPath();c.moveTo(xx,y-h+3);c.lineTo(xx,y-2);c.stroke();}
      rounded(c,x+4,y-h+2,w-8,3,1,'#b6fff0');
    }else if(p.type==='slide'){
      const a=M.surface(p,x),b=M.surface(p,x+w);
      c.strokeStyle='#7c55bc';c.lineWidth=8;c.lineCap='round';
      for(const xx of [x+7,x+w-7]){c.beginPath();c.moveTo(xx,M.surface(p,xx)+5);c.lineTo(xx,y);c.stroke();}
      c.strokeStyle='#b89ae8';c.lineWidth=3;c.beginPath();c.moveTo(x+7,y-8);c.lineTo(x+w-7,y-8);c.stroke();
      c.strokeStyle='#e84983';c.lineWidth=12;c.beginPath();c.moveTo(x,a+3);c.lineTo(x+w,b+3);c.stroke();
      c.strokeStyle='#ffc469';c.lineWidth=5;c.beginPath();c.moveTo(x,a-1);c.lineTo(x+w,b-1);c.stroke();
      c.strokeStyle='#ff90b4';c.lineWidth=3;c.beginPath();c.moveTo(x,a+4);c.lineTo(x+w,b+4);c.stroke();
      const topX=p.flip?x+w:x,topY=y-h;
      c.strokeStyle='#ffcf65';c.lineWidth=5;c.beginPath();c.moveTo(topX-8,topY);c.lineTo(topX-8,topY-17);c.quadraticCurveTo(topX,topY-25,topX+8,topY-17);c.lineTo(topX+8,topY);c.stroke();
    }else{
      const compression=reduced?0:Math.max(0,Math.sin(time*8))*1.5;
      c.strokeStyle='#3465a6';c.lineWidth=5;c.lineCap='round';
      [x+10,x+w-10].forEach(xx=>{c.beginPath();c.moveTo(xx,y-20);c.lineTo(xx,y);c.stroke();rounded(c,xx-7,y-3,14,5,2,'#ffc55d');});
      c.strokeStyle='#b2daf4';c.lineWidth=2;
      for(let xx=x+8;xx<x+w;xx+=14){c.beginPath();c.moveTo(xx,y-21);c.lineTo(xx+3,y-13);c.lineTo(xx+6,y-20);c.stroke();}
      ellipse(c,x+w/2,y-22+compression,w/2,8,'#367fce');
      ellipse(c,x+w/2,y-25+compression,w/2-5,5,'#ff9cce');
      c.strokeStyle='#e8f9ff';c.lineWidth=2;c.beginPath();c.ellipse(x+w/2,y-24+compression,w/2-5,5,0,Math.PI,Math.PI*2);c.stroke();
    }
  }
  function kitty(c,cat,time,reduced=false,preview=false) {
    const orange=cat.id==='pip',sitting=cat.state==='slide',air=!cat.grounded;
    const walking=['walk','look'].includes(cat.state)&&!reduced&&!preview;
    const cycle=walking?Math.sin(time*11+(orange?0:2)):0;
    const bob=walking?Math.abs(cycle)*1.5:0;
    const base=orange?'#f7a344':'#f5e8de',dark=orange?'#d97727':'#d9c0c7',light=orange?'#ffcd77':'#fffcf5';
    const dance=cat.state==='dance'&&!reduced&&window.KittyCelebrate?KittyCelebrate.pose('wiggle',time):null;
    c.save();c.translate(cat.x,cat.y-bob+(dance?dance.dy*60:0));if(dance)c.rotate(dance.rot);c.scale(cat.dir,1);
    ellipse(c,0,3,28,4,'#274d5130');
    // A hinged tail, four stepping paws, and different slide/jump silhouettes.
    c.strokeStyle=gradient(c,-40,-60,-12,-17,[light,base,dark]);c.lineWidth=9;c.lineCap='round';
    const wag=reduced?0:Math.sin(time*3+(orange?0:1))*5;
    c.beginPath();c.moveTo(-19,-19);c.bezierCurveTo(-42,-23,-42,-48,-30+wag,-52);c.stroke();
    const legY=sitting?-7:-6,legStep=sitting||air?0:cycle*6;
    ellipse(c,-13-legStep,legY,8,6,dark);ellipse(c,15+legStep,legY,8,6,dark);
    ellipse(c,-3,sitting?-25:-25,sitting?17:24,sitting?22:17,gradient(c,-18,-43,16,-8,[light,base,dark]));
    ellipse(c,8,-22,13,13,orange?'#ffe8bd':'#fff9f3');
    if(orange){c.strokeStyle='#ce6929';c.lineWidth=3;for(let i=0;i<3;i++){c.beginPath();c.moveTo(-17+i*8,-39);c.lineTo(-14+i*8,-31);c.stroke();}}
    ellipse(c,-13+legStep,-4,9,5,light);ellipse(c,17-legStep,sitting?-5:air?-17:-4,9,5,light);
    const hy=sitting?-51:-46,hx=15;
    path(c,[[hx-18,hy-7],[hx-18,hy-29],[hx-2,hy-17]],base,dark,1);
    path(c,[[hx+6,hy-17],[hx+21,hy-28],[hx+21,hy-3]],base,dark,1);
    path(c,[[hx-15,hy-11],[hx-15,hy-23],[hx-6,hy-15]],'#f7a2ad');
    path(c,[[hx+10,hy-15],[hx+18,hy-22],[hx+18,hy-7]],'#f7a2ad');
    ellipse(c,hx,hy,21,19,gradient(c,hx-15,hy-18,hx+20,hy+16,[light,base,dark]));
    ellipse(c,hx+1,hy+8,15,9,'#fff5df');
    if(orange){c.strokeStyle='#cf6c2b';c.lineWidth=2;c.beginPath();c.moveTo(hx-7,hy-16);c.lineTo(hx-5,hy-11);c.moveTo(hx+1,hy-18);c.lineTo(hx+1,hy-12);c.stroke();}
    for(const ex of [hx-6,hx+10]){
      if(sitting){c.strokeStyle='#644452';c.lineWidth=2;c.beginPath();c.arc(ex,hy+1,4,Math.PI,Math.PI*2);c.stroke();}
      else{ellipse(c,ex,hy,5,7,'#fffdf0');ellipse(c,ex+1,hy+1,3.5,5.6,orange?'#49a26b':'#5a9fca');ellipse(c,ex+1.5,hy+1,1.8,4.5,'#244247');ellipse(c,ex+2,hy-2,1.5,2,'#fff');}
    }
    path(c,[[hx+1,hy+6],[hx+7,hy+6],[hx+4,hy+10]],'#dc7d92');
    c.strokeStyle='#77504d';c.lineWidth=1.2;c.beginPath();c.moveTo(hx+4,hy+10);c.quadraticCurveTo(hx+5,hy+15,hx+10,hy+11);c.stroke();
    c.strokeStyle='#93716380';c.lineWidth=.8;
    for(const yy of [6,10]){c.beginPath();c.moveTo(hx-9,hy+yy);c.lineTo(hx-24,hy+yy-2);c.moveTo(hx+14,hy+yy);c.lineTo(hx+27,hy+yy-2);c.stroke();}
    // A little builder helmet and a soft bandanna distinguish the two friends.
    c.fillStyle=orange?'#ffc94c':'#a68beb';c.beginPath();c.ellipse(hx,hy-17,17,12,0,Math.PI,Math.PI*2);c.fill();
    rounded(c,hx-21,hy-19,42,5,3,orange?'#ffdb78':'#d3b9ff');rounded(c,hx-3,hy-29,5,12,2,'#ffffff65');
    path(c,[[2,-31],[19,-27],[7,-19]],orange?'#15aeb7':'#e27aaa');
    c.restore();
    if(preview){c.font='800 12px ui-rounded,system-ui';c.textAlign='center';c.fillStyle='#42624e';c.fillText(cat.name,cat.x,cat.y+21);}
  }
  function garden() {
    const canvas=document.createElement('canvas');canvas.width=M.W*2;canvas.height=M.H*2;
    const c=canvas.getContext('2d');c.scale(2,2);
    c.fillStyle=gradient(c,0,0,0,400,['#6bcaf4','#b7edff','#e6f8da']);c.fillRect(0,0,800,480);
    const sun=c.createRadialGradient(646,68,2,646,68,95);sun.addColorStop(0,'#fff4b8cc');sun.addColorStop(1,'#fff4b800');c.fillStyle=sun;c.fillRect(545,0,210,175);ellipse(c,646,68,30,30,'#fff1a3');
    cloud(c,140,77,.9);cloud(c,445,55,.65);cloud(c,733,160,.7);
    ellipse(c,196,382,410,142,'#86d586');ellipse(c,695,390,380,130,'#66c58b');
    for(let i=0;i<22;i++){const x=i*40-25;path(c,[[x,377],[x,301],[x+8,290],[x+16,301],[x+16,377]],gradient(c,0,294,0,381,['#fff7d9','#efdfa8']));}
    rounded(c,0,321,800,9,2,'#f9edc8');rounded(c,0,361,800,9,2,'#e6d598');
    rounded(c,33,204,20,179,8,gradient(c,30,0,58,0,['#92623d','#cf9c62','#9e6b40']));
    for(const p of [[29,190,48],[66,174,49],[22,144,40],[52,129,44],[88,139,36]]){
      ellipse(c,p[0],p[1],p[2],p[2]*.95,gradient(c,0,p[1]-p[2],0,p[1]+p[2],['#a2e970','#37b66c']));
    }
    ellipse(c,62,148,8,8,'#ffe79c');ellipse(c,10,178,6,6,'#ffb57c');
    c.fillStyle=gradient(c,0,385,0,480,['#83d45d','#50b85d','#36a368']);c.fillRect(0,385,800,95);
    c.fillStyle='#45823e';c.fillRect(0,400,800,3);
    c.fillStyle=gradient(c,0,403,0,480,['#b38a54','#d6ae76','#e1bd82']);c.fillRect(0,403,800,77);
    for(let i=0;i<45;i++){ellipse(c,(i*91+21)%800,420+(i*17)%59,2+(i%3),1.4,'#a27b4d44');}
    for(let i=0;i<24;i++)flower(c,(i*113+21)%800,390+(i%4)*19,['#ffeaa9','#f897b8','#d8bbff'][i%3],.65+(i%3)*.15);
    // A garden sign is scenery, not a score or mandatory destination.
    rounded(c,682,242,7,90,2,'#ac8353');rounded(c,650,236,75,34,7,'#fff0b5');
    c.strokeStyle='#cdb475';c.lineWidth=2;c.strokeRect(658,244,59,18);
    paw(c,687,252,17,'#be8b55');
    return canvas;
  }
  class Renderer {
    constructor(canvas){this.canvas=canvas;this.c=canvas.getContext('2d');this.background=garden();this.scale=1;this.ox=0;this.oy=0;this.width=800;this.height=480;}
    resize(){
      const rect=this.canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);
      this.width=rect.width;this.height=rect.height;this.dpr=dpr;
      this.canvas.width=Math.round(rect.width*dpr);this.canvas.height=Math.round(rect.height*dpr);
      this.scale=Math.min(rect.width/M.W,rect.height/M.H);this.ox=(rect.width-M.W*this.scale)/2;this.oy=(rect.height-M.H*this.scale)/2;
    }
    point(clientX,clientY){const r=this.canvas.getBoundingClientRect();return {x:(clientX-r.left-this.ox)/this.scale,y:(clientY-r.top-this.oy)/this.scale};}
    screen(x,y){const r=this.canvas.getBoundingClientRect();return {x:r.left+this.ox+x*this.scale,y:r.top+this.oy+y*this.scale};}
    draw(editor,sim,view) {
      const c=this.c;c.setTransform(this.dpr,0,0,this.dpr,0,0);
      // Extend the scene without stretching flowers or construction pieces on portrait screens.
      c.fillStyle='#6bcaf4';c.fillRect(0,0,this.width,this.height);
      const end=this.oy+M.H*this.scale;
      c.fillStyle='#e1bd82';c.fillRect(0,end,this.width,this.height-end);
      c.drawImage(this.background,0,this.oy,this.width,M.H*this.scale);
      if(this.oy>45){cloud(c,this.width*.26,this.oy*.45,this.scale*.55);cloud(c,this.width*.78,this.oy*.23,this.scale*.35);}
      if(this.height-end>25){
        for(let i=0;i<15;i++)flower(c,(i*113+21)%Math.floor(this.width),end+12+(i*29)%Math.max(1,Math.floor(this.height-end-20)),['#fff0b3','#ffa1ba','#c5a2ec'][i%3],this.scale*.8);
      }
      c.save();c.translate(this.ox,this.oy);c.scale(this.scale,this.scale);
      if(!sim){
        c.fillStyle='#ffffff72';
        for(let y=112;y<=M.GROUND;y+=M.GRID)for(let x=16;x<M.W;x+=M.GRID)ellipse(c,x,y,1.1,1.1,'#ffffff65');
      }
      const objects=sim?sim.design:editor.objects;
      for(const p of objects){if(sim&&p.type==='ball')continue;if(view.ghost&&view.ghost.id===p.id)continue;piece(c,p,sim?sim.time:0,view.reduced);}
      if(sim){
        for(const b of sim.balls){ellipse(c,b.x,Math.min(M.GROUND,b.y+16),14,3,'#2c725b24');ball(c,b.x,b.y,b.r,b.angle);}
        for(const cat of sim.cats)kitty(c,cat,sim.time,view.reduced);
      }else{
        for(const cat of [{id:'pip',name:'Pip',x:40,y:400,dir:1,state:'idle',grounded:true},{id:'mochi',name:'Mochi',x:72,y:400,dir:1,state:'idle',grounded:true}])kitty(c,cat,0,true,true);
        const p=editor.objects.find(p=>p.id===view.selected);
        if(p&&!view.ghost){const d=M.dims(p);c.strokeStyle='#7043ca';c.lineWidth=3;c.setLineDash([6,5]);c.beginPath();c.roundRect(p.x-5,p.y-d.h-5,d.w+10,d.h+10,8);c.stroke();c.setLineDash([]);}
        if(view.ghost){
          const p=view.ghost,d=M.dims(p);c.save();c.globalAlpha=.65;piece(c,p);c.restore();
          c.strokeStyle=view.valid?'#167f64':'#bb3b61';c.lineWidth=3;c.setLineDash([6,5]);c.strokeRect(p.x-3,p.y-d.h-3,d.w+6,d.h+6);c.setLineDash([]);
          const cx=p.x+d.w/2,cy=p.y-d.h-15;ellipse(c,cx,cy,10,10,view.valid?'#188c6b':'#c84a6c');c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();
          if(view.valid){c.moveTo(cx-5,cy);c.lineTo(cx-1,cy+4);c.lineTo(cx+5,cy-4);}else{c.moveTo(cx-4,cy-4);c.lineTo(cx+4,cy+4);c.moveTo(cx+4,cy-4);c.lineTo(cx-4,cy+4);}c.stroke();
        }
      }
      if(view.spark>0&&!view.reduced){
        c.fillStyle='#fff3bd';
        for(let i=0;i<9;i++){const a=i*2.4,r=(1-view.spark)*34+8;ellipse(c,view.sparkX+Math.cos(a)*r,view.sparkY+Math.sin(a)*r,view.spark*3,view.spark*3,'#fff1a3');}
      }
      c.restore();
    }
  }
  const ICONS={
    block:'<rect x="10" y="9" width="28" height="29" rx="5" fill="#a477ed"/><path d="M14 15h20" stroke="#e6d2ff" stroke-width="4"/><circle cx="24" cy="27" r="5" fill="#f7e9ff"/>',
    ramp:'<path d="M6 37 42 13v24z" fill="#ffbd45" stroke="#ce8b2b" stroke-width="2"/><path d="m7 34 34-22" stroke="#fff0a3" stroke-width="4" stroke-linecap="round"/>',
    bridge:'<path d="M7 33V14m34 19V14M7 16q17 14 34 0" fill="none" stroke="#269e99" stroke-width="3"/><rect x="5" y="29" width="38" height="9" rx="3" fill="#3bccc0"/>',
    slide:'<path d="M10 38V11m0 26h28" fill="none" stroke="#a274d5" stroke-width="4"/><path d="m10 12 30 25" stroke="#ffb744" stroke-width="8" stroke-linecap="round"/><path d="m10 13 30 25" stroke="#f770a5" stroke-width="4" stroke-linecap="round"/>',
    trampoline:'<path d="m11 26-3 13m29-13 3 13" stroke="#397cc1" stroke-width="4"/><ellipse cx="24" cy="25" rx="20" ry="8" fill="#519de6"/><ellipse cx="24" cy="22" rx="17" ry="5" fill="#ff9bc7"/>',
    ball:'<circle cx="24" cy="25" r="17" fill="#ffb64a"/><path d="M16 11q-6 19 18 24" fill="none" stroke="#fff1b0" stroke-width="5"/><path d="M29 10q15 8 9 24" fill="none" stroke="#a876db" stroke-width="4"/>'
  };
  window.BuilderArt={Renderer,piece,kitty,icon:type=>'<svg viewBox="0 0 48 48" aria-hidden="true">'+ICONS[type]+'</svg>'};
})();
