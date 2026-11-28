/* Illustrated isometric storybook garden, built locally with Canvas. No WebGL or external assets. */
(function(){
  'use strict';
  const M=IsoBuilder;
  function ellipse(c,x,y,rx,ry,color){c.fillStyle=color;c.beginPath();c.ellipse(x,y,Math.max(.01,rx),Math.max(.01,ry),0,0,Math.PI*2);c.fill();}
  function polygon(c,points,fill,stroke,width=1){
    c.beginPath();points.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.closePath();
    if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
  }
  function gradient(c,x,y,x2,y2,colors){const g=c.createLinearGradient(x,y,x2,y2);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;}
  function tint(hex,amount){const n=parseInt(hex.slice(1),16),target=amount>0?255:0,t=Math.abs(amount);return 'rgb('+[n>>16,(n>>8)&255,n&255].map(v=>Math.round(v+(target-v)*t)).join(',')+')';}
  function contains(point,points){
    let inside=false;
    for(let i=0,j=points.length-1;i<points.length;j=i++){
      const a=points[i],b=points[j];
      if(((a.y>point.y)!==(b.y>point.y))&&(point.x<(b.x-a.x)*(point.y-a.y)/(b.y-a.y)+a.x))inside=!inside;
    }
    return inside;
  }
  function paw(c,x,y,size,color){
    c.save();c.translate(x,y);c.scale(size/20,size/20);ellipse(c,0,4,6,5,color);
    for(const [x,y] of [[-7,-2],[-3,-6],[3,-6],[7,-2]])ellipse(c,x,y,2.4,3,color);c.restore();
  }
  class Renderer{
    constructor(canvas){this.canvas=canvas;this.c=canvas.getContext('2d');this.scale=1;this.ox=0;this.oy=0;this.hits=[];this.camera={turn:0,zoom:1,panX:0,panY:0};this.sprites=new Map();this.spriteBytes=0;this.spriteView='';this.simRef=null;this.fades=new Map();this.fadeTargets=new Set();this.fadeAt=0;this.sceneMode='';}
    resize(){
      const r=this.canvas.getBoundingClientRect();this.width=r.width;this.height=r.height;
      // A full-width Retina desktop must not allocate huge copies for every frame.
      // Keep phone detail, with a bounded two-million-pixel bitmap on larger screens.
      this.dpr=Math.min(devicePixelRatio||1,2,Math.sqrt(2000000/Math.max(1,r.width*r.height)));
      this.canvas.width=Math.round(r.width*this.dpr);this.canvas.height=Math.round(r.height*this.dpr);
      if(!this.background)this.background=document.createElement('canvas');this.background.width=this.canvas.width;this.background.height=this.canvas.height;
      this.setView(this.camera);
    }
    setView(camera){
      const zoom=Math.max(1,Math.min(4,camera.zoom));
      this.scale=Math.min((this.width-16)/(M.SIZE*80+60),(this.height-16)/(M.SIZE*40+M.STORIES*52+110))*zoom;
      const maxX=Math.max(this.width*.15,(M.SIZE-1)*40*this.scale),maxY=Math.max(this.height*.15,((M.SIZE-1)*20+M.STORIES*52)*this.scale);
      this.camera={turn:((camera.turn%4)+4)%4,zoom,panX:Math.max(-maxX,Math.min(maxX,camera.panX)),panY:Math.max(-maxY,Math.min(maxY,camera.panY))};
      this.ox=this.width/2+this.camera.panX;this.oy=this.height/2-(M.SIZE*20-20-(M.STORIES-1)*26)*this.scale+this.camera.panY;this.backgroundDirty=true;
    }
    focus(x,y,z=0,zoom=Math.max(2,this.camera.zoom)){
      this.setView({...this.camera,zoom,panX:0,panY:0});const p=this.project(x,y,z);
      this.setView({...this.camera,panX:this.width/2-p.x,panY:this.height*.6-p.y});
    }
    frameGarden(objects){
      const points=[[M.GATE.x,M.GATE.y,0],[M.GATE.x+1,M.GATE.y+1,1.3]];
      for(const p of objects)for(const cell of M.cells(p)){
        const z=M.base(p),high=z+(p.type==='tree'?1.8:p.type==='flowers'?.6:1.2);
        for(const [x,y] of [[cell.x,cell.y],[cell.x+1,cell.y],[cell.x+1,cell.y+1],[cell.x,cell.y+1]])points.push([x,y,z],[x,y,high]);
      }
      const bounds=()=>{const p=points.map(v=>this.project(...v));return {left:Math.min(...p.map(q=>q.x)),right:Math.max(...p.map(q=>q.x)),top:Math.min(...p.map(q=>q.y)),bottom:Math.max(...p.map(q=>q.y))};};
      this.setView({...this.camera,zoom:1,panX:0,panY:0});
      const box=bounds(),zoom=Math.max(1,Math.min(4,(this.width-32)/Math.max(1,box.right-box.left),(this.height-36)/Math.max(1,box.bottom-box.top)));
      this.setView({...this.camera,zoom});const framed=bounds();
      this.setView({...this.camera,panX:this.width/2-(framed.left+framed.right)/2,panY:this.height*.53-(framed.top+framed.bottom)/2});
    }
    viewProject(x,y,z=0){return {x:this.ox+(x-y)*40*this.scale,y:this.oy+((x+y)*20-z*52)*this.scale};}
    project(x,y,z=0){const v=M.toView(x,y,this.camera.turn);return this.viewProject(v.x,v.y,z);}
    cell(clientX,clientY,z=0){
      const r=this.canvas.getBoundingClientRect(),a=(clientX-r.left-this.ox)/(40*this.scale),b=(clientY-r.top-this.oy+z*52*this.scale)/(20*this.scale);
      const v=M.fromView((a+b)/2,(b-a)/2,this.camera.turn);return {x:Math.floor(v.x),y:Math.floor(v.y)};
    }
    screen(x,y,z=0){const r=this.canvas.getBoundingClientRect(),p=this.project(x,y,z);return {x:r.left+p.x,y:r.top+p.y};}
    face(c,vertices,fill,stroke='#395f5f22',width=1){const points=vertices.map(v=>this.project(...v));polygon(c,points,fill,stroke,width*this.scale);return points;}
    viewFace(c,vertices,...style){return this.face(c,vertices.map(([x,y,z])=>{const w=M.fromView(x,y,this.camera.turn);return [w.x,w.y,z];}),...style);}
    tile(c,x,y,z,fill,stroke,width=1){return this.face(c,[[x,y,z],[x+1,y,z],[x+1,y+1,z],[x,y+1,z]],fill,stroke,width);}
    cloud(c,x,y,s){
      c.save();c.translate(x,y);c.scale(s,s);ellipse(c,0,0,35,12,'#ffffff9c');ellipse(c,-13,-7,15,15,'#ffffffc0');ellipse(c,9,-11,20,20,'#ffffffbc');c.restore();
    }
    tree(c,x,y,size,world=false){
      const p=world?this.project(x,y,0):this.viewProject(x,y,0),s=this.scale*size;
      c.save();c.translate(p.x,p.y);c.scale(s,s);
      ellipse(c,0,1,26,8,'#567d6430');
      c.strokeStyle='#917353';c.lineWidth=11;c.lineCap='round';c.beginPath();c.moveTo(-2,-1);c.bezierCurveTo(3,-18,-5,-36,1,-64);c.stroke();
      c.strokeStyle=gradient(c,-7,-50,6,0,['#e5c58b','#be9464','#a37c53']);c.lineWidth=8;c.stroke();
      c.lineWidth=3;c.beginPath();c.moveTo(0,-33);c.lineTo(-15,-52);c.moveTo(0,-44);c.lineTo(15,-64);c.stroke();
      c.strokeStyle='#f2d9a77a';c.lineWidth=1.3;c.beginPath();c.moveTo(-3,-8);c.bezierCurveTo(1,-24,-6,-34,-2,-47);c.stroke();
      for(const [x,y,r] of [[-15,-50,22],[17,-55,23],[-14,-73,21],[12,-78,23],[0,-60,25]]){
        ellipse(c,x,y,r,r*.89,gradient(c,x-r*.4,y-r,x+r*.5,y+r,['#c4de8b','#82bd79','#4d9672']));c.strokeStyle='#538c623d';c.lineWidth=.8;c.stroke();
      }
      for(let i=0;i<20;i++){
        const a=i*2.4,rx=8+(i%4)*6,x=Math.cos(a)*rx,y=-63+Math.sin(a)*rx*.8;
        c.save();c.translate(x,y);c.rotate(a*.6);ellipse(c,0,0,5.5,2.6,i%3?'#b9d58b8c':'#e2e8a9c2');c.strokeStyle='#639b665c';c.lineWidth=.7;c.beginPath();c.moveTo(-4,0);c.lineTo(4,0);c.stroke();c.restore();
      }
      for(const [x,y] of [[-23,-53],[18,-74],[7,-44]]){ellipse(c,x+1,y+1,3.2,4,'#9d8c4f44');ellipse(c,x,y,3,3.5,'#edc77c');ellipse(c,x-1,y-1.5,.9,1.2,'#fff1c5');}
      for(const [x,y] of [[-5,0],[7,-1],[-12,1]]){c.strokeStyle='#679357';c.lineWidth=1.5;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x-4,y-7,x-7,y-6);c.moveTo(x,y);c.quadraticCurveTo(x+2,y-8,x+5,y-8);c.stroke();}c.restore();
    }
    flower(c,x,y,color,size=1,world=false,z=0){
      const p=world?this.project(x,y,z):this.viewProject(x,y,z),s=this.scale*size;
      c.save();c.translate(p.x,p.y);c.scale(s,s);c.lineCap='round';
      c.strokeStyle='#548b61';c.lineWidth=1.7;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-3,-5,0,-14);c.stroke();
      for(const [x,y,a] of [[-3,-5,-.5],[3,-8,.55]]){c.save();c.translate(x,y);c.rotate(a);ellipse(c,0,0,5,2.5,'#83ae6d');c.strokeStyle='#4b875c';c.lineWidth=.6;c.beginPath();c.moveTo(-3,0);c.lineTo(3,0);c.stroke();c.restore();}
      const petals=gradient(c,-6,-19,5,-10,[tint(color,.25),color,tint(color,-.12)]);
      for(let i=0;i<5;i++){const a=i*Math.PI*2/5;ellipse(c,Math.cos(a)*4,-14+Math.sin(a)*4,3.5,3.5,petals);c.strokeStyle='#89647b25';c.lineWidth=.5;c.stroke();}
      ellipse(c,0,-14,2.5,2.5,'#efbd59');ellipse(c,-.7,-14.8,.8,.8,'#fff3b8');c.restore();
    }
    base(c,showGrid=true){
      const N=M.SIZE;
      c.fillStyle=gradient(c,0,0,this.width,this.height,['#e4f0ed','#f6f6df','#fff0d6']);c.fillRect(0,0,this.width,this.height);
      // Fixed, faint flecks suggest warm drawing paper without a texture download.
      for(let i=0;i<100;i++){const x=((i*137)%997)/997*this.width,y=((i*251)%991)/991*this.height;ellipse(c,x,y,.65,.45,i%2?'#ab8f6530':'#ffffff66');}
      this.cloud(c,this.width*.15,this.height*.17,this.scale*.8);this.cloud(c,this.width*.81,this.height*.12,this.scale*.7);
      const shadow=this.project(N/2,N/2,-.52);ellipse(c,shadow.x,shadow.y+18*this.scale,(N*40+46)*this.scale,(N*14+18)*this.scale,'#365e4d13');
      ellipse(c,shadow.x,shadow.y+12*this.scale,(N*40+18)*this.scale,(N*13+10)*this.scale,'#365e4d15');
      this.tree(c,-.3,-.05,1.25);this.tree(c,N-1.2,-.25,.92);this.tree(c,-.15,1.65,.7);
      // Thick beveled island base, then the garden's walkable surface.
      this.viewFace(c,[[0,0,-.05],[N,0,-.05],[N,N,-.05],[0,N,-.05]],'#fae7b9','#e4c98e',3);
      this.viewFace(c,[[0,N,-.05],[N,N,-.05],[N,N,-.44],[0,N,-.44]],gradient(c,0,0,0,this.height,['#d9b184','#b38560']),'#b98c68',1.5);
      this.viewFace(c,[[N,0,-.05],[N,N,-.05],[N,N,-.44],[N,0,-.44]],gradient(c,0,0,0,this.height,['#bc936e','#987454']),'#997250',1.5);
      if(!showGrid)this.face(c,[[0,0,0],[N,0,0],[N,N,0],[0,N,0]],'#b2d18e',null);
      for(let y=0;y<N;y++)for(let x=0;x<N;x++){
        if(showGrid)this.tile(c,x,y,0,(x+y)%2?'#aecf8b':'#b7d695','#d7e8ba90',1);
        if((x*7+y*3)%3===0){const p=this.project(x+.22,y+.65,.012),s=this.scale;ellipse(c,p.x,p.y,16*s,5*s,'#9cbd7640');c.strokeStyle='#70995f8c';c.lineWidth=1.2*s;c.beginPath();c.moveTo(p.x-3*s,p.y);c.quadraticCurveTo(p.x-3*s,p.y-4*s,p.x-6*s,p.y-5*s);c.moveTo(p.x,p.y);c.quadraticCurveTo(p.x,p.y-5*s,p.x+3*s,p.y-6*s);c.stroke();ellipse(c,p.x+5*s,p.y-2*s,2*s,s,'#d5e4a0');
          if((x+y)%3===0){for(const [dx,dy] of [[-8,-1],[-6,-3],[-4,-1]])ellipse(c,p.x+dx*s,p.y+dy*s,2*s,1.3*s,'#e9edc7');ellipse(c,p.x-6*s,p.y-1.5*s,s,s,'#e0bb60');}
        }
      }
      this.viewFace(c,[[0,N,-.04],[N,N,-.04],[N,N,-.14],[0,N,-.14]],'#8fbd70','#bfe297',1);
      this.viewFace(c,[[N,0,-.04],[N,N,-.04],[N,N,-.14],[N,0,-.14]],'#80ad65','#b9d98e',1);
      for(let i=0;i<N;i++)for(const side of [0,1]){const a=side?this.viewProject(N,i+.4,-.24):this.viewProject(i+.4,N,-.24),s=this.scale;c.strokeStyle='#f0d2a67a';c.lineWidth=s;c.beginPath();c.moveTo(a.x-6*s,a.y-2*s);c.quadraticCurveTo(a.x,a.y+2*s,a.x+6*s,a.y+s);c.stroke();ellipse(c,a.x+11*s,a.y+5*s,2*s,s,'#8c6e5140');}
      this.tile(c,M.GATE.x,M.GATE.y,.012,'#f8d68a','#fff0bc',2);
      this.tile(c,M.FLOWER.x,M.FLOWER.y,.014,'#f8e2b3','#fff1d4',2);
      const a=this.project(M.GATE.x+.5,M.GATE.y+.5,.04);c.save();c.translate(a.x,a.y);c.scale(this.scale,this.scale*.65);paw(c,0,0,21,'#bb8148');c.restore();
      const f=this.project(M.FLOWER.x+.5,M.FLOWER.y+.5,.03);
      for(let i=0;i<5;i++){const angle=i*Math.PI*2/5;ellipse(c,f.x+Math.cos(angle)*8*this.scale,f.y+Math.sin(angle)*4*this.scale,5*this.scale,3*this.scale,'#ec9fbb');}
      ellipse(c,f.x,f.y,4*this.scale,2*this.scale,'#ffcb65');
      // A low fence and flower beds sit outside the construction grid.
      c.lineCap='round';
      for(let x=0;x<=N;x++){
        const a=this.viewProject(x,-.12,0),b=this.viewProject(x,-.12,.42);
        c.strokeStyle='#efdda6';c.lineWidth=4*this.scale;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke();
        if(x<N){const end=this.viewProject(x+1,-.12,.23),start=this.viewProject(x,-.12,.23);c.lineWidth=3*this.scale;c.beginPath();c.moveTo(start.x,start.y);c.lineTo(end.x,end.y);c.stroke();}
      }
      for(let i=0;i<N*2-1;i++)this.flower(c,.3+i*.5,N+.22,['#fff3b2','#ed99b7','#b8a2ef'][i%3],.65);
      for(let i=0;i<N-1;i++)this.flower(c,N+.25,.35+i,['#fff1ab','#f3a3bc'][i%2],.7);
    }
    piece(c,p,cell,view,hit=true){
      const x=cell.x,y=cell.y,s=this.scale,z=M.base(p);
      if(!['yarn','flowers'].includes(p.type)){const shadow=this.project(x+.62,y+.65,z-.005);ellipse(c,shadow.x,shadow.y,34*s,13*s,'#35584b15');}
      const record=points=>({points,id:p.id,cell:{x,y},ghost:view.ghost===p,marker:p.type==='yarn',top:M.top(p),base:z,flat:M.TYPES[p.type].surface&&!M.isSlope(p)&&p.type!=='trampoline'});
      if(p.type==='yarn'){
        this.yarn(c,p,view.yarnIndex||0,0,true);if(p.id===view.selected||view.ghost===p)this.tile(c,x,y,z+.02,'#fff2cd22',view.valid?'#167e77':'#bd3f60',2);const q=this.yarnPoint(p,view.yarnIndex||0,0,true),r=Math.max(22,17*s);
        const points=Array.from({length:16},(_,i)=>({x:q.x+Math.cos(i*Math.PI/8)*r,y:q.y+Math.sin(i*Math.PI/8)*r}));
        if(p.id===view.selected||view.ghost===p){c.strokeStyle=view.valid?'#167e77':'#bd3f60';c.lineWidth=2.5;c.beginPath();c.arc(q.x,q.y,r,0,Math.PI*2);c.stroke();}
        if(hit)this.hits.push(record(points));return;
      }
      if(p.type==='trampoline'){
        const corners=this.tile(c,x,y,z+.04,'#82e4d9','#379ca0',2),q=this.project(x+.5,y+.5,z+.10);
        const vx=this.project(x+1,y+.5,z+.1),vy=this.project(x+.5,y+1,z+.1);
        c.save();c.translate(q.x,q.y);c.transform((vx.x-q.x)/20,(vx.y-q.y)/20,(vy.x-q.x)/20,(vy.y-q.y)/20,0,0);
        for(const [a,b] of [[-13,-13],[13,-13],[13,13],[-13,13]]){c.strokeStyle='#647b99';c.lineWidth=3;c.beginPath();c.moveTo(a,b+4);c.lineTo(a,b+10);c.stroke();}
        ellipse(c,0,0,18,18,'#ffcb66');ellipse(c,0,0,13,13,'#7463b9');
        c.strokeStyle='#fff1c0';c.lineWidth=1.5;
        for(let i=0;i<12;i++){const a=i*Math.PI/6;c.beginPath();c.moveTo(Math.cos(a)*13,Math.sin(a)*13);c.lineTo(Math.cos(a)*17,Math.sin(a)*17);c.stroke();}
        paw(c,0,-1,13,'#d8c7ff');c.restore();
        if(p.id===view.selected||view.ghost===p)this.tile(c,x,y,z+.12,null,view.valid?'#187c74':'#c6536d',4);
        if(hit)this.hits.push(record(corners));return;
      }
      if(p.type==='flowers'||p.type==='tree'){
        const points=this.tile(c,x,y,z+.025,p.type==='tree'?'#d8bc89':'#e7bd83','#fff4c2',1.5);
        if(p.type==='tree'){
          this.tree(c,x+.5,y+.5,.72,true);
          const q=this.project(x+.5,y+.5,0),canopy=Array.from({length:12},(_,i)=>({x:q.x+Math.cos(i*Math.PI/6)*30*s,y:q.y-47*s+Math.sin(i*Math.PI/6)*27*s}));
          if(hit)this.hits.push(record(canopy));
        }else for(const [a,b,col] of [[.25,.25,'#ff729f'],[.7,.3,'#b597f5'],[.5,.7,'#fff2ac'],[.2,.75,'#f59cc6']])this.flower(c,x+a,y+b,col,.8,true,z);
        if(p.id===view.selected||view.ghost===p)this.tile(c,x,y,z+.035,null,view.valid?'#187c74':'#c6536d',4);
        if(hit)this.hits.push(record(points));return;
      }
      const node={...cell,type:p.type,rot:p.rot,z,part:M.cells(p).findIndex(q=>q.x===x&&q.y===y)};
      const top=(x,y)=>M.height(node,x,y);
      const v=M.toView(x+.5,y+.5,this.camera.turn),vx=Math.floor(v.x),vy=Math.floor(v.y);
      const corners=[[vx,vy],[vx+1,vy],[vx+1,vy+1],[vx,vy+1]].map(([a,b])=>{const w=M.fromView(a,b,this.camera.turn);return [w.x,w.y,top(w.x,w.y)];});
      const [,b,d,e]=corners,foot=q=>[q[0],q[1],p.type==='slide'?Math.max(z,q[2]-.10):bottom];
      const blockColor=['#ad92e7','#88c8ca','#efbc92','#a2c88e'][Number(p.id.slice(1))%4];
      const shades=p.type==='slide'?(node.part===0?['#88dfd3','#4aa8af','#318997']:['#fba3c5','#de77a8','#bd5c90']):p.type==='block'?[tint(blockColor,.22),tint(blockColor,-.10),tint(blockColor,-.25)]:p.type==='ramp'?['#ffda82','#eeb15b','#d99a49']:p.type==='platform'?['#f5c69c','#d59b70','#b8845c']:['#8ae0d1','#46b4ad','#2e9698'];
      const bottom=z+(M.TYPES[p.type].ground?.86:0);
      const faces=[];
      if(p.type==='slide'&&node.part===0){
        const [dx,dy]=M.DIRS[p.rot],px=-dy,py=dx;
        for(const side of [-.4,.4]){const a=this.project(x+.5+dx*.5+px*side,y+.5+dy*.5+py*side,z),b=this.project(x+.5+dx*.5+px*side,y+.5+dy*.5+py*side,z+1.10);c.strokeStyle='#7156ac';c.lineWidth=6*s;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke();}
      }
      if(p.type==='platform'){
        const all=M.cells(p).map(q=>M.toView(q.x+.5,q.y+.5,this.camera.turn)),minX=Math.floor(Math.min(...all.map(q=>q.x))),minY=Math.floor(Math.min(...all.map(q=>q.y)));
        for(const [a,b] of [[minX+.08,minY+1.92],[minX+1.92,minY+1.92],[minX+1.92,minY+.08]])if(Math.floor(a)===vx&&Math.floor(b)===vy){
          const low=this.viewProject(a,b,z),high=this.viewProject(a,b,z+.94);c.strokeStyle='#be784b';c.lineWidth=7*s;c.lineCap='round';c.beginPath();c.moveTo(low.x,low.y);c.lineTo(high.x,high.y);c.stroke();
        }
      }
      faces.push(this.face(c,[e,d,foot(d),foot(e)],gradient(c,0,this.project(...e).y,0,this.project(...foot(e)).y,[shades[0],shades[1]]),'#55406a35',1));
      faces.push(this.face(c,[b,d,foot(d),foot(b)],gradient(c,0,this.project(...b).y,0,this.project(...foot(b)).y,[shades[1],shades[2]]),'#55406a35',1));
      faces.push(this.face(c,corners,gradient(c,this.project(...corners[0]).x,this.project(...corners[0]).y,this.project(...d).x,this.project(...d).y,[shades[0],shades[1]]),'#ffffff90',1.5));
      const E=this.project(...e),D=this.project(...d),B=this.project(...b);c.strokeStyle='#fff6df9c';c.lineWidth=2*s;c.lineJoin='round';c.beginPath();c.moveTo(E.x,E.y);c.lineTo(D.x,D.y);c.lineTo(B.x,B.y);c.stroke();
      // Painted wooden edges and a small story-dot band keep stacked floors distinct.
      // These details never change the hit faces or the physical surfaces.
      if(p.type==='block'){
        this.face(c,[[x+.06,y+.06,z+1.014],[x+.94,y+.06,z+1.014],[x+.94,y+.94,z+1.014],[x+.06,y+.94,z+1.014]],null,'#fff9e898',1.4);
        const edgeA=this.viewProject(vx,vy+1,z+.045),edgeB=this.viewProject(vx+1,vy+1,z+.045);
        c.strokeStyle='#5b456449';c.lineWidth=2*s;c.beginPath();c.moveTo(edgeA.x,edgeA.y);c.lineTo(edgeB.x,edgeB.y);c.stroke();
        for(let i=0;i<=z;i++){const dot=this.viewProject(vx+.5+(i-z/2)*.11,vy+1.003,z+.19);ellipse(c,dot.x,dot.y,1.7*s,1.9*s,'#fff5dcdd');}
        for(const [a,b] of [[.12,.14],[.87,.85]]){const q=this.project(x+a,y+b,z+1.02);ellipse(c,q.x,q.y,1.6*s,.75*s,'#66516d38');ellipse(c,q.x-.6*s,q.y-.5*s,.65*s,.4*s,'#fff8de');}
      }
      if(p.type==='ramp'){
        const [dx,dy]=M.DIRS[p.rot],px=-dy,py=dx;
        c.save();polygon(c,corners.map(v=>this.project(...v)));c.clip();c.strokeStyle='#9e6b3030';c.lineWidth=.8*s;
        for(const side of [-.29,-.12,.16,.32]){c.beginPath();for(let i=0;i<=8;i++){const u=i/8-.5,cx=x+.5+dx*u+px*(side+Math.sin(i*1.8+side)*.01),cy=y+.5+dy*u+py*(side+Math.sin(i*1.8+side)*.01),q=this.project(cx,cy,M.height(node,cx,cy)+.02);if(i)c.lineTo(q.x,q.y);else c.moveTo(q.x,q.y);}c.stroke();}c.restore();
      }
      if(p.type==='ramp'||(p.type==='slide'&&node.part===0)){
        const [dx,dy]=M.DIRS[p.rot],px=-dy,py=dx;
        c.strokeStyle='#fff0b5';c.lineWidth=3*s;
        for(const u of [.18,.38,.58,.78]){
          const cx=x+.5+dx*(u-.5),cy=y+.5+dy*(u-.5),a=this.project(cx+px*.44,cy+py*.44,M.height(node,cx,cy)+.018),b=this.project(cx-px*.44,cy-py*.44,M.height(node,cx,cy)+.018);
          c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke();
        }
      }else if(p.type==='slide'){
        const [dx,dy]=M.DIRS[p.rot],px=-dy,py=dx;
        const a=[x+.5-dx*.36+px*.18,y+.5-dy*.36+py*.18],b=[x+.5+dx*.36+px*.18,y+.5+dy*.36+py*.18];
        const A=this.project(...a,M.height(node,...a)+.025),B=this.project(...b,M.height(node,...b)+.025);
        c.strokeStyle='#ffd5e7';c.lineWidth=3*s;c.beginPath();c.moveTo(A.x,A.y);c.lineTo(B.x,B.y);c.stroke();
      }else if(M.isBridge(p)){
        const [dx,dy]=M.DIRS[p.rot],px=-dy,py=dx;
        c.strokeStyle='#e0fff0';c.lineWidth=1.6*s;
        for(const u of [-.3,-.1,.1,.3]){
          const a=this.project(x+.5+dx*u+px*.46,y+.5+dy*u+py*.46,z+1.02),b=this.project(x+.5+dx*u-px*.46,y+.5+dy*u-py*.46,z+1.02);
          c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke();
        }
        const pd=M.viewDelta(px,py,this.camera.turn),side=pd.x+pd.y>0?-1:1;
        const a=this.project(x+.5-dx*.46+px*.4*side,y+.5-dy*.46+py*.4*side,z+1),
          b=this.project(x+.5+dx*.46+px*.4*side,y+.5+dy*.46+py*.4*side,z+1);
        c.strokeStyle='#237c87';c.lineWidth=3*s;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(a.x,a.y-16*s);c.moveTo(b.x,b.y);c.lineTo(b.x,b.y-16*s);c.stroke();
        c.strokeStyle='#ffe3a0';c.lineWidth=2*s;c.beginPath();c.moveTo(a.x,a.y-14*s);c.quadraticCurveTo((a.x+b.x)/2,(a.y+b.y)/2-7*s,b.x,b.y-14*s);c.stroke();
      }else if(p.type==='platform'){
        c.strokeStyle='#ffe1ba';c.lineWidth=2*s;
        for(const f of [.25,.5,.75]){const a=this.viewProject(vx+f,vy+.05,z+1.02),b=this.viewProject(vx+f,vy+.95,z+1.02);c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke();}
        for(const f of [.14,.63]){const a=this.viewProject(vx+f,vy+.12,z+1.025),b=this.viewProject(vx+f+.03,vy+.85,z+1.025);c.strokeStyle='#a77d5852';c.lineWidth=.7*s;c.beginPath();c.moveTo(a.x,a.y);c.bezierCurveTo(a.x+4*s,a.y+2*s,b.x-3*s,b.y-2*s,b.x,b.y);c.stroke();}
        const knot=this.viewProject(vx+.4,vy+.37,z+1.025);ellipse(c,knot.x,knot.y,3*s,1.4*s,'#ac7a5740');ellipse(c,knot.x,knot.y,1.2*s,.6*s,'#92674755');
      }else{
        const pnt=this.viewProject(vx+.5,vy+1,z+.52);c.save();c.translate(pnt.x,pnt.y);c.scale(s,s);c.transform(1,.5,0,1,0,0);paw(c,.8,1,18,'#41405c20');paw(c,0,0,18,'#fff7e4b0');c.restore();
        c.strokeStyle='#fff9e840';c.lineWidth=s;for(const f of [.16,.27]){const a=this.viewProject(vx+f,vy+.06,z+1.018),b=this.viewProject(vx+f+.12,vy+.58,z+1.018);c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke();}
      }
      if(p.type==='slide'){
        const [dx,dy]=M.DIRS[p.rot],px=-dy,py=dx;
        for(const side of [-.44,.44]){const a=[x+.5-dx*.49+px*side,y+.5-dy*.49+py*side],b=[x+.5+dx*.49+px*side,y+.5+dy*.49+py*side],A=this.project(...a,M.height(node,...a)+.10),B=this.project(...b,M.height(node,...b)+.10);c.strokeStyle=node.part===0?'#fff1aa':'#ffe0ec';c.lineWidth=4*s;c.beginPath();c.moveTo(A.x,A.y);c.lineTo(B.x,B.y);c.stroke();}
      }
      if(p.type==='ramp')this.direction(c,p,false);
      if(p.id===view.selected||view.ghost===p){
        const color=view.ghost===p?(view.valid?'#187c74':'#c6536d'):'#7852d1';
        this.face(c,corners.map(p=>[p[0],p[1],p[2]+.025]),null,color,4);
      }
      if(hit)for(const points of faces)this.hits.push(record(points));
    }
    marker(c,node){
      const p=this.project(node.x+.5,node.y+.5,M.height(node,node.x+.5,node.y+.5)+.025);
      ellipse(c,p.x,p.y,5*this.scale,2.5*this.scale,'#fff0a5d9');ellipse(c,p.x-2*this.scale,p.y-this.scale,1.5*this.scale,this.scale,'#fff9dc');
    }
    direction(c,p,selected=false){
      if(!M.TYPES[p.type].turnable)return;
      if(p.type==='slide'){const [dx,dy]=M.DIRS[p.rot],a=this.project(p.x+.5-dx*.35,p.y+.5-dy*.35,M.base(p)+.07),b=this.project(p.x+.5+dx*.5,p.y+.5+dy*.5,M.base(p)+1.08),e=this.project(p.x+.5+dx*1.35,p.y+.5+dy*1.35,M.base(p)+.22);c.save();c.strokeStyle='#ffffffdc';c.lineWidth=7*this.scale;c.lineCap='round';c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.lineTo(e.x,e.y);c.stroke();c.strokeStyle='#7a397c';c.lineWidth=3*this.scale;c.stroke();const t=Math.atan2(e.y-b.y,e.x-b.x),r=8*this.scale;c.beginPath();c.moveTo(e.x-Math.cos(t-.6)*r,e.y-Math.sin(t-.6)*r);c.lineTo(e.x,e.y);c.lineTo(e.x-Math.cos(t+.6)*r,e.y-Math.sin(t+.6)*r);c.stroke();c.restore();return;}
      const [dx,dy]=M.DIRS[p.rot],s=this.scale,z=M.base(p),climb=p.type==='ramp'||p.type==='stairs';
      const start=climb?{x:p.x+.5-dx*.35,y:p.y+.5-dy*.35,z:z+.17}:{x:p.x+.5-dx*.35,y:p.y+.5-dy*.35,z:z+1.04};
      const end=climb?{x:p.x+.5+dx*(p.type==='stairs'?M.stairStories(p)*2-.65:.35),y:p.y+.5+dy*(p.type==='stairs'?M.stairStories(p)*2-.65:.35),z:z+(p.type==='stairs'?M.stairStories(p)-.03:.87)}:{x:p.x+.5+dx*(M.TYPES[p.type].span-.65),y:p.y+.5+dy*(M.TYPES[p.type].span-.65),z:z+1.04};
      const a=this.project(start.x,start.y,start.z),b=this.project(end.x,end.y,end.z),angle=Math.atan2(b.y-a.y,b.x-a.x);
      c.save();c.lineCap='round';c.lineJoin='round';
      const line=(color,width)=>{c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke();};
      line('#ffffffe8',Math.max(4,7*s));line('#176f75',Math.max(2,3.5*s));
      if(climb){
        const n=Math.max(5,8*s);c.strokeStyle='#176f75';c.lineWidth=Math.max(2,3*s);c.beginPath();
        c.moveTo(b.x-Math.cos(angle-.6)*n,b.y-Math.sin(angle-.6)*n);c.lineTo(b.x,b.y);c.lineTo(b.x-Math.cos(angle+.6)*n,b.y-Math.sin(angle+.6)*n);c.stroke();
        if(selected){
          const r=Math.max(7,10*s);ellipse(c,a.x,a.y,r,r,'#fff7df');paw(c,a.x,a.y,r*1.4,'#187c74');
          c.strokeStyle='#7d4b77';c.lineWidth=Math.max(2,2.5*s);c.beginPath();c.moveTo(b.x,b.y);c.lineTo(b.x,b.y-r*2.4);c.stroke();
          polygon(c,[{x:b.x,y:b.y-r*2.4},{x:b.x+r*1.7,y:b.y-r*1.8},{x:b.x,y:b.y-r*1.2}],'#ee6299','#fff',Math.max(1,s));
        }
      }else{
        for(const q of [a,b]){ellipse(c,q.x,q.y,Math.max(5,7*s),Math.max(3,4*s),'#fff4cd');ellipse(c,q.x,q.y,Math.max(2,3*s),Math.max(1,2*s),'#14797c');}
      }
      c.restore();
    }
    kitty(c,cat,time,reduced){
      const mochi=cat.coat==='mochi';
      const point=this.project(cat.x,cat.y,cat.z+(reduced?0:cat.lift||0)),shadow=this.project(cat.x,cat.y,cat.z),s=this.scale*.96;
      const direction=M.viewDelta(cat.dx,cat.dy,this.camera.turn),right=direction.x-direction.y>=0,rear=direction.x+direction.y<-.2;
      const cycle=['walk','climb'].includes(cat.state)&&!reduced?Math.sin(time*12):0;
      const dance=cat.state==='dance'&&!reduced?KittyCelebrate.pose('wiggle',time):null;
      c.save();c.translate(point.x,point.y);ellipse(c,shadow.x-point.x,shadow.y-point.y+1,19*this.scale,5*this.scale,'#3c546f30');
      c.scale(s*(right?1:-1),s);if(dance)c.rotate(dance.rot);if(!reduced&&cat.state==='slide')c.rotate(-.18);if(!reduced&&cat.state==='bounce')c.scale(1.05,.95);
      c.translate(0,-Math.abs(cycle)*1.2+(dance?dance.dy*45:0));
      c.lineCap='round';c.strokeStyle=(mochi?'#869db4':'#e28b36');c.lineWidth=7;
      const wag=reduced?0:Math.sin(time*(mochi?2.3:3))*3;
      c.beginPath();c.moveTo(-15,-12);c.bezierCurveTo(-33,-17,-35,-30,-26+wag,-33);c.stroke();
      ellipse(c,-11-cycle*4,-3,7,4,(mochi?'#7f99ae':'#d58a43'));ellipse(c,11+cycle*4,-3,7,4,(mochi?'#7f99ae':'#d58a43'));
      ellipse(c,-2,-16,18,13,gradient(c,-16,-30,15,-5,(mochi?['#edf7fb','#b7cedd','#819cb5']:['#ffcf7b','#f4a64e','#d58235'])));
      c.strokeStyle=(mochi?'#627b8b99':'#b77c4c99');c.lineWidth=.9;c.stroke();
      ellipse(c,6,-14,9,10,(mochi?'#f8fcff':'#fff0d4'));
      c.strokeStyle=(mochi?'#708a9f':'#d77d2c');c.lineWidth=2.4;
      for(let i=0;i<3;i++){c.beginPath();c.moveTo(-15+i*6,-27);c.lineTo(-13+i*6,-21);c.stroke();}
      ellipse(c,-11+cycle*4,-2,7,4,(mochi?'#e6f3fa':'#ffdb9d'));ellipse(c,12-cycle*4+(cat.state==='bat'&&!reduced?4:0),cat.state==='bat'&&!reduced?-7:-2,7,4,(mochi?'#f8fcff':'#fff0d5'));
      polygon(c,[{x:0,y:-22},{x:17,y:-21},{x:10,y:-10}],(mochi?'#58bdb9':'#9778d5'),(mochi?'#3b8e9f':'#7656b4'),.7);ellipse(c,10,-12,3.2,3.2,'#ffd57a');ellipse(c,9,-13,1,1,'#fff4cb');
      const hx=12,hy=-32;
      polygon(c,[{x:hx-14,y:hy-5},{x:hx-14,y:hy-21},{x:hx-3,y:hy-13}],(mochi?'#bdd3e1':'#f4b161'),(mochi?'#829bb0':'#d68d43'));
      polygon(c,[{x:hx+5,y:hy-13},{x:hx+16,y:hy-21},{x:hx+16,y:hy-3}],(mochi?'#bdd3e1':'#f4b161'),(mochi?'#829bb0':'#d68d43'));
      polygon(c,[{x:hx-13,y:hy-7},{x:hx-13,y:hy-17},{x:hx-6,y:hy-12}],'#edb3c0');polygon(c,[{x:hx+8,y:hy-12},{x:hx+14,y:hy-17},{x:hx+14,y:hy-7}],'#edb3c0');
      ellipse(c,hx,hy,16,14,gradient(c,hx-14,hy-14,hx+15,hy+12,(mochi?['#f9fdff','#c8dce9','#9ab5cd']:['#ffdc9b','#f3b165','#dfa15c'])));
      c.strokeStyle='#b2794e99';c.lineWidth=.8;c.stroke();
      if(!rear){
        c.fillStyle=(mochi?'#f5fafc':'#fff1d9');c.beginPath();c.moveTo(hx-1,hy-13);c.bezierCurveTo(hx+8,hy-6,hx+4,hy+1,hx+10,hy+7);c.lineTo(hx-5,hy+8);c.bezierCurveTo(hx+2,hy+1,hx-4,hy-4,hx-1,hy-13);c.fill();
        ellipse(c,hx+1,hy+6,12,7,(mochi?'#ffffff':'#fff4df'));
        for(const ex of [hx-5,hx+8]){
          if(cat.state==='dance'){c.strokeStyle='#6e534b';c.lineWidth=1.5;c.beginPath();c.arc(ex,hy,3,Math.PI,Math.PI*2);c.stroke();}
          else{ellipse(c,ex,hy-1,4,5,'#fff9e9');ellipse(c,ex+1,hy,2.5,4,gradient(c,ex,hy-4,ex,hy+4,(mochi?['#b9b0eb','#665e9e']:['#78caa1','#247d70'])));ellipse(c,ex+1.3,hy,1.2,3,'#34494a');ellipse(c,ex+1,hy-3,1,1.4,'#fff');}
        }
        ellipse(c,hx-9,hy+5,3,1.5,'#ecadb982');ellipse(c,hx+13,hy+5,3,1.5,'#ecadb982');
        c.strokeStyle='#b57c4c66';c.lineWidth=.7;c.beginPath();c.moveTo(hx-13,hy+1);c.lineTo(hx-10,hy+2);c.moveTo(hx+13,hy-2);c.lineTo(hx+15,hy-1);c.stroke();
        polygon(c,[{x:hx,y:hy+4},{x:hx+5,y:hy+4},{x:hx+2.5,y:hy+7}],'#d57e8e');
        c.strokeStyle='#886051';c.lineWidth=.9;c.beginPath();c.moveTo(hx+2.5,hy+7);c.quadraticCurveTo(hx+5,hy+11,hx+9,hy+7);c.stroke();
        for(const yy of [5,8]){c.beginPath();c.moveTo(hx-8,hy+yy);c.lineTo(hx-19,hy+yy-1);c.moveTo(hx+12,hy+yy);c.lineTo(hx+21,hy+yy-2);c.stroke();}
      }else{
        c.strokeStyle=(mochi?'#7993a8':'#d48539');c.lineWidth=2;c.beginPath();c.moveTo(hx-5,hy-9);c.lineTo(hx-3,hy-4);c.moveTo(hx+3,hy-10);c.lineTo(hx+3,hy-4);c.stroke();
      }
      c.fillStyle=(mochi?'#9bd9f0':'#ffd36b');c.beginPath();c.ellipse(hx,hy-12,14,10,0,Math.PI,Math.PI*2);c.fill();
      c.fillStyle=(mochi?'#c8eef9':'#ffe79d');c.beginPath();c.roundRect(hx-18,hy-14,36,4,2);c.fill();
      c.strokeStyle=(mochi?'#598ea680':'#d8ab5880');c.lineWidth=.7;c.stroke();
      c.fillStyle=(mochi?'#e6f9ff':'#ffe99d');c.fillRect(hx-2,hy-22,4,9);
      polygon(c,[{x:3,y:-23},{x:16,y:-21},{x:8,y:-14}],(mochi?'#709cce':'#24b6b2'));
      c.restore();
    }
    friendName(c,cat,focus,reduced){
      const mochi=cat.coat==='mochi',q=this.project(cat.x,cat.y,cat.z+(reduced?0:cat.lift||0));
      const size=Math.max(9,Math.min(12,11*this.scale)),text=mochi?'Mochi':'Pip',active=focus===cat.coat;
      c.save();c.font='800 '+size+'px system-ui,sans-serif';c.textAlign='center';const width=c.measureText(text).width+16,x=q.x,y=q.y-63*this.scale;
      c.fillStyle=active?'#fffdf1':'#fffdf1e8';c.strokeStyle=mochi?'#5994ae':'#ae7c44';c.lineWidth=active?2:1;c.beginPath();c.roundRect(x-width/2,y-size,width,size+6,7);c.fill();c.stroke();c.fillStyle='#413651';c.fillText(text,x,y+1);c.restore();
    }
    sharedYarn(c,ball,reduced){
      const q=this.project(ball.x,ball.y,ball.z),s=this.scale,r=12;
      c.save();c.translate(q.x,q.y);c.scale(s,s);ellipse(c,1,1,r,4,'#4d685332');c.translate(0,-r);
      ellipse(c,0,0,r,r,gradient(c,-r,-r,r,r,['#ffe5a2','#ee9f52','#c7723e']));
      if(!reduced)c.rotate(ball.spin);c.strokeStyle='#fff1d2';c.lineWidth=1.6;c.beginPath();c.ellipse(0,0,5,10,.4,0,Math.PI*2);c.moveTo(-10,-4);c.quadraticCurveTo(1,0,10,5);c.moveTo(-9,5);c.quadraticCurveTo(0,10,8,7);c.stroke();ellipse(c,-4,-5,2,1.3,'#fff5d5a0');c.restore();
    }
    pick(clientX,clientY,ignoreGhost=false,ignoreMarkers=false){
      const r=this.canvas.getBoundingClientRect(),point={x:clientX-r.left,y:clientY-r.top};
      return this.hits.slice().reverse().find(hit=>(!ignoreGhost||!hit.ghost)&&(!ignoreMarkers||!hit.marker)&&contains(point,hit.points))||null;
    }
    yarnPoint(p,index,time,reduced){
      const q=this.project(p.x+.5,p.y+.5,p.z+.24+(reduced?0:Math.sin(time*2+index)*.045));return {x:q.x,y:q.y-6*Math.max(.65,this.scale)};
    }
    destination(clientX,clientY,sim,reduced){
      const rect=this.canvas.getBoundingClientRect(),point={x:clientX-rect.left,y:clientY-rect.top};
      const targets=sim.pickups.map((p,i)=>({id:p.id,found:p.found,q:this.yarnPoint(p,i,sim.time,reduced)})).filter(p=>!p.found);
      for(const n of sim.graph.nodes.values())if(['slide','trampoline'].includes(n.type))targets.push({id:n.id,q:this.project(n.x+.5,n.y+.5,M.height(n,n.x+.5,n.y+.5)+(n.type==='trampoline'?.1:0))});
      targets.forEach(v=>v.distance=Math.hypot(v.q.x-point.x,v.q.y-point.y));targets.sort((a,b)=>a.distance-b.distance);
      if(targets[0]?.distance<=22)return targets[0].id;
      const depth=n=>{const v=M.toView(n.x+.5,n.y+.5,this.camera.turn);return (Math.floor(v.x)+Math.floor(v.y))*100+Math.floor(v.x)*.1+M.height(n,n.x+.5,n.y+.5)*4;};
      const nodes=[...sim.graph.nodes.values()].sort((a,b)=>depth(b)-depth(a));
      for(const n of nodes){const corners=[[n.x,n.y],[n.x+1,n.y],[n.x+1,n.y+1],[n.x,n.y+1]].map(([x,y])=>this.project(x,y,M.height(n,x,y)));if(contains(point,corners))return n.id;}
      return null;
    }
    yarn(c,p,index,time,reduced){
      const q=this.yarnPoint(p,index,time,reduced),s=Math.max(.65,this.scale);
      c.save();c.translate(q.x,q.y);c.scale(s,s);
      ellipse(c,0,0,16,16,'#ffffffdf');ellipse(c,0,0,12,12,['#ec6baf','#a582ee','#22bfb1'][index%3]);
      c.strokeStyle='#fff4df';c.lineWidth=1.8;c.beginPath();
      c.ellipse(0,0,6,11,.5,0,Math.PI*2);c.moveTo(-10,-5);c.quadraticCurveTo(2,0,10,5);c.moveTo(-10,5);c.quadraticCurveTo(0,10,9,7);c.stroke();
      c.restore();
    }
    basket(c,done){
      const q=this.project(M.GATE.x+.5,M.GATE.y+.5,.05),s=this.scale;
      c.save();c.translate(q.x,q.y+13*s);c.scale(s,s);
      c.strokeStyle='#b5794d';c.lineWidth=3;c.beginPath();c.arc(0,-5,10,Math.PI,0);c.stroke();
      polygon(c,[{x:-15,y:-6},{x:15,y:-6},{x:11,y:10},{x:-11,y:10}],done?'#ffe3a3':'#edbb79','#ae794e',2);
      for(const x of [-7,0,7]){c.beginPath();c.moveTo(x,-5);c.lineTo(x,9);c.stroke();}
      if(done)for(const [i,x] of [-7,0,7].entries())ellipse(c,x,-7,5,5,['#ec6baf','#a582ee','#22bfb1'][i]);
      c.restore();
    }
    occluderFaces(p,cell){
      const z=M.base(p);
      if(p.type==='yarn'||p.type==='flowers')return [];
      if(p.type==='tree'){
        const q=this.project(cell.x+.5,cell.y+.5,z),s=this.scale;
        return [Array.from({length:16},(_,i)=>({x:q.x+Math.cos(i*Math.PI/8)*32*s,y:q.y-48*s+Math.sin(i*Math.PI/8)*31*s}))];
      }
      const node={...cell,type:p.type,rot:p.rot,z,part:M.cells(p).findIndex(q=>q.x===cell.x&&q.y===cell.y)};
      const v=M.toView(cell.x+.5,cell.y+.5,this.camera.turn),x=Math.floor(v.x),y=Math.floor(v.y);
      const vertices=[[x,y],[x+1,y],[x+1,y+1],[x,y+1]].map(([a,b])=>{const w=M.fromView(a,b,this.camera.turn);return [w.x,w.y,M.height(node,w.x,w.y)];});
      const bottom=p.type==='slide'?q=>Math.max(z,q[2]-.10):()=>z+(M.TYPES[p.type].ground?.86:0);
      const foot=q=>[q[0],q[1],bottom(q)],b=vertices[1],d=vertices[2],e=vertices[3];
      return [vertices,[e,d,foot(d),foot(e)],[b,d,foot(d),foot(b)]].map(face=>face.map(q=>this.project(...q)));
    }
    updateFading(objects,sim,view,depth,cat,standing,catDepth,actors){
      this.fadeTargets=new Set();if(!sim){this.fades.clear();this.fadeAt=0;return;}
      for(const actor of actors||[{cat,standing,catDepth}]){
      const {cat,standing,catDepth}=actor;
      const q=this.project(cat.x,cat.y,cat.z+(view.reduced?0:cat.lift||0)),s=this.scale;
      const d=M.viewDelta(cat.dx,cat.dy,this.camera.turn),flip=d.x-d.y>=0?1:-1;
      const head={x:q.x+12*s*flip,y:q.y-34*s},samples=[head,{x:q.x+8*s*flip,y:q.y-22*s},{x:q.x-7*s*flip,y:q.y-16*s}];
      for(const p of objects){
        if(['yarn','flowers','trampoline'].includes(p.type)||p.id===standing?.owner)continue;
        for(const cell of M.cells(p)){
          if(depth(cell)+M.volume(p).high*4<=catDepth)continue;
          const center=this.project(cell.x+.5,cell.y+.5,M.base(p));if(Math.abs(center.x-q.x)>110*s||center.y-q.y>130*s||q.y-center.y>75*s)continue;
          const underneath=M.TYPES[p.type].ground&&M.TYPES[p.type].surface&&cell.x===Math.floor(cat.x)&&cell.y===Math.floor(cat.y)&&M.volume(p).low>cat.z+.15;
          const faces=this.occluderFaces(p,cell),covers=point=>faces.some(face=>contains(point,face));
          if(underneath||covers(head)||samples.filter(covers).length>=2){this.fadeTargets.add(p.id);break;}
        }
      }
      }
      const now=performance.now(),dt=this.fadeAt?Math.min(.1,(now-this.fadeAt)/1000):.016;this.fadeAt=now;
      const present=new Set(objects.map(p=>p.id));for(const id of this.fades.keys())if(!present.has(id))this.fades.delete(id);
      for(const p of objects){const target=this.fadeTargets.has(p.id)?.18:1,previous=this.fades.get(p.id)??1,value=view.reduced||sim.paused?target:previous+(target-previous)*Math.min(1,dt*(target<previous?15:9));this.fades.set(p.id,Math.abs(value-target)<.008?target:value);}
    }
    fixedPiece(c,p,cell){
      // During play, scenery is static. Cache small fragments independently of pan,
      // retaining depth ordering around the moving kitty and bounding bitmap memory.
      const s=this.scale,anchor=this.project(cell.x+.5,cell.y+.5,M.base(p)),width=Math.ceil(110*s),height=Math.ceil(125*s),left=anchor.x-55*s,top=anchor.y-100*s;
      if(left+width<0||left>this.width||top+height<0||top>this.height)return;
      const key=p.id+':'+cell.x+':'+cell.y+':'+M.base(p);let entry=this.sprites.get(key);
      if(!entry){
        const bitmap=document.createElement('canvas'),dpr=Math.min(1.5,this.dpr);bitmap.width=Math.ceil(width*dpr);bitmap.height=Math.ceil(height*dpr);
        const ctx=bitmap.getContext('2d');ctx.setTransform(dpr,0,0,dpr,-left*dpr,-top*dpr);this.piece(ctx,p,cell,{selected:'',ghost:null,valid:true},false);
        entry={bitmap,width,height,bytes:bitmap.width*bitmap.height*4};
        while(this.spriteBytes+entry.bytes>20*1024*1024&&this.sprites.size){const oldest=this.sprites.keys().next().value;this.spriteBytes-=this.sprites.get(oldest).bytes;this.sprites.delete(oldest);}
        if(entry.bytes<=20*1024*1024){this.sprites.set(key,entry);this.spriteBytes+=entry.bytes;}
      }else{this.sprites.delete(key);this.sprites.set(key,entry);}
      c.drawImage(entry.bitmap,left,top,entry.width,entry.height);
    }
    draw(objects,sim,view){
      if(this.simRef!==sim){this.fades.clear();this.fadeAt=0;}
      const mode=sim?'play':'build';if(this.sceneMode!==mode){this.sceneMode=mode;this.backgroundDirty=true;}
      const spriteView=this.scale+':'+this.camera.turn+':'+this.dpr;
      if(this.simRef!==sim||this.spriteView!==spriteView){this.sprites.clear();this.spriteBytes=0;this.simRef=sim;this.spriteView=spriteView;}
      if(this.backgroundDirty){const b=this.background.getContext('2d');b.setTransform(this.dpr,0,0,this.dpr,0,0);this.base(b,!sim);this.backgroundDirty=false;}
      const c=this.c;c.setTransform(1,0,0,1,0,0);c.drawImage(this.background,0,0);c.setTransform(this.dpr,0,0,this.dpr,0,0);this.hits=[];
      const base=(cell)=>{const v=M.toView(cell.x+.5,cell.y+.5,this.camera.turn);return (Math.floor(v.x)+Math.floor(v.y))*100+Math.floor(v.x)*.1;};
      const cat=sim?sim.cat:{x:M.GATE.x+.5,y:M.GATE.y+.5,z:0,dx:1,dy:0,state:'idle'};
      const cell={x:Math.floor(cat.x),y:Math.floor(cat.y)};
      const standing=sim?(sim.graph.at.get(cell.x+','+cell.y)||[]).find(n=>Math.abs(M.height(n,cat.x,cat.y)-cat.z)<1e-6):null;
      const floor=standing&&standing.type!=='ground'?M.top(standing):cat.z;
      const catDepth=base(cell)+floor*4+2;
      const actors=(sim?.cats||[cat]).map(cat=>{
        const cell={x:Math.floor(cat.x),y:Math.floor(cat.y)},standing=sim?(sim.graph.at.get(cell.x+','+cell.y)||[]).find(n=>Math.abs(M.height(n,cat.x,cat.y)-cat.z)<1e-6):null;
        const floor=standing&&standing.type!=='ground'?M.top(standing):cat.z;return {cat,cell,standing,catDepth:base(cell)+floor*4+2};
      });
      this.updateFading(objects,sim,view,base,cat,standing,catDepth,actors);
      const drawables=[];
      for(const piece of objects){
        if(view.ghost&&piece.id===view.ghost.id)continue;
        if(piece.type==='yarn'&&sim?.kind==='hunt')continue;
        const faded=!sim&&!view.allFloors&&piece.type!=='yarn'&&M.base(piece)>view.level;
        for(const cell of M.cells(piece))drawables.push({depth:base(cell)+M.volume(piece).high*4,draw:()=>{
          c.save();if(sim)c.globalAlpha=this.fades.get(piece.id)??1;else if(faded)c.globalAlpha=.14;
          const detail={...view,yarnIndex:Math.max(0,objects.filter(p=>p.type==='yarn').findIndex(p=>p.id===piece.id))};
          if(sim&&piece.type!=='yarn')this.fixedPiece(c,piece,cell);else this.piece(c,piece,cell,detail,!sim&&!faded);c.restore();
        }});
      }
      if(view.path){
        const graph=sim?sim.graph:view.graph;
        for(const id of view.path){
          const node=graph.nodes.get(id);if(!node)continue;
          drawables.push({depth:base(node)+(node.type==='ground'?.3:M.top(node)*4+.5),draw:()=>{c.save();if(!sim&&!view.allFloors&&M.base(node)>view.level)c.globalAlpha=.14;this.marker(c,node);c.restore();}});
        }
      }
      if(view.ghost){
        for(const point of view.support||[])drawables.push({depth:base(point)+point.z*4+.7,draw:()=>this.tile(c,point.x,point.y,point.z+.018,point.supported?'#47c7a335':'#eb6f8d55',point.supported?'#167a73':'#bd3f60',3)});
        const parts=M.TYPES[view.ghost.type]?.prefab?M.staircase(view.ghost,objects):[view.ghost];
        for(const part of parts)for(const cell of M.cells(part))drawables.push({depth:base(cell)+M.volume(part).high*4,draw:()=>{
          c.save();c.globalAlpha=.72;this.piece(c,part,cell,{...view,ghost:part,yarnIndex:Math.max(0,objects.some(p=>p.id===part.id)?objects.filter(p=>p.type==='yarn').findIndex(p=>p.id===part.id):objects.filter(p=>p.type==='yarn').length)},true);c.restore();
        }});
      }
      if(sim?.kind==='hunt'){
        for(const [i,p] of sim.pickups.entries())if(!p.found)drawables.push({depth:base(p)+p.z*4+2,draw:()=>this.yarn(c,p,i,sim.time,view.reduced)});
        drawables.push({depth:base(M.GATE)+1,draw:()=>this.basket(c,sim.completed)});
      }
      if(sim?.ball)drawables.push({depth:base({x:Math.floor(sim.ball.x),y:Math.floor(sim.ball.y)})+sim.ball.z*4+1.8,draw:()=>this.sharedYarn(c,sim.ball,view.reduced)});
      for(const actor of actors)drawables.push({depth:actor.catDepth,draw:()=>{
        this.kitty(c,actor.cat,sim?sim.time:0,view.reduced);
        if(sim?.kind==='together')this.friendName(c,actor.cat,sim.focus,view.reduced);
      }});
      drawables.sort((a,b)=>a.depth-b.depth);for(const item of drawables)item.draw();
      // The active orientation cue stays visible above occluding pieces while editing.
      const active=view.ghost||objects.find(p=>p.id===view.selected);
      if(!sim&&active)this.direction(c,active,true);
      if(view.ghost&&!view.valid){
        const cell=M.cells(view.ghost)[0],p=this.project(cell.x+.5,cell.y+.5,M.base(view.ghost)+1.5);
        ellipse(c,p.x,p.y,10*this.scale,10*this.scale,'#c6536d');c.strokeStyle='#fff';c.lineWidth=2*this.scale;
        c.beginPath();c.moveTo(p.x-4*this.scale,p.y-4*this.scale);c.lineTo(p.x+4*this.scale,p.y+4*this.scale);c.moveTo(p.x+4*this.scale,p.y-4*this.scale);c.lineTo(p.x-4*this.scale,p.y+4*this.scale);c.stroke();
      }
    }
  }
  const icons={
    yarn:'<circle cx="24" cy="24" r="19" fill="#ef91bf" stroke="#fff0dc" stroke-width="3"/><path d="M9 17q17-7 28 12M8 25q17-5 28 9M17 7q-6 19 9 35M30 7q13 16-6 35" fill="none" stroke="#fff4e5" stroke-width="2.5"/><path d="M38 31q10 5 5 12" fill="none" stroke="#cc68a0" stroke-width="3"/>',
    slide:'<path d="M8 40V17l9-8 11 7v25M8 25h9M8 33h9" fill="none" stroke="#7661b0" stroke-width="4"/><path d="m17 9 10 6q-4 21 17 18v8C17 45 24 23 17 9" fill="#f481b0" stroke="#ffe3b3" stroke-width="2"/>',
    trampoline:'<path d="M9 30v12m30-12v12M24 34v10" stroke="#6a7b9c" stroke-width="4"/><ellipse cx="24" cy="26" rx="21" ry="12" fill="#65d4c9"/><ellipse cx="24" cy="24" rx="20" ry="11" fill="#ffcf71"/><ellipse cx="24" cy="24" rx="14" ry="7" fill="#8065be"/><path d="m20 24 4-2 4 2-4 3z" fill="#e9d8ff"/>',
    stairs:'<path d="M4 40V30h12V20h12V10h14v30z" fill="#a58ae7"/><path d="m4 30 7-4h12V16h12V6h7v4H28v10H16v10z" fill="#ffe196"/><path d="M16 31v9m12-19v19M5 40h37" stroke="#7250b5" stroke-width="2"/>',
    block:'<path d="m24 6 18 9-18 9-18-9z" fill="#c3a3fb"/><path d="m6 15 18 9v18L6 33z" fill="#9466d6"/><path d="m24 24 18-9v18l-18 9z" fill="#714bac"/>',
    ramp:'<path d="m6 34 18-28 18 9-18 28z" fill="#ffd16b"/><path d="m24 43 18-10V15z" fill="#de9638"/><path d="m13 27 18 9m-13-17 18 9" stroke="#fff0b8" stroke-width="3"/>',
    bridge:'<path d="m3 25 27-14 15 8-27 14z" fill="#6fdfcd"/><path d="m3 25 15 8v6L3 31z" fill="#2babaa"/><path d="m18 33 27-14v6L18 39z" fill="#20868e"/><path d="M6 24V12m24 0V3M6 13q12 8 24-8" fill="none" stroke="#ceb776" stroke-width="3"/>',
    longbridge:'<path d="m2 29 34-19 10 6-34 19z" fill="#48cfbd"/><path d="m2 29 10 6v6L2 35zm10 6 34-19v6L12 41z" fill="#188e99"/><path d="M4 28V16m13 4V8m17 4V1M4 17l30-15" stroke="#dfb96c" stroke-width="2.5"/><path d="m12 26 9 5m0-11 9 5m0-11 9 5" stroke="#d4fff0" stroke-width="2"/>',
    platform:'<path d="M6 22v19m30-26v20m6-11v19M18 29v16" stroke="#b86e45" stroke-width="5"/><path d="m3 16 27-13 15 9-27 14z" fill="#ffc08a"/><path d="m3 16 15 10v6L3 22zm15 10 27-14v6L18 32z" fill="#dc8554"/><path d="m11 13 15 9m-7-13 15 9" stroke="#ffe2ba" stroke-width="2"/>',
    flowers:'<path d="m5 31 24-12 15 9-24 13z" fill="#e6b77e"/><path d="M16 31V13m17 16V9" stroke="#479e67" stroke-width="3"/><path d="M16 21q-12-6-10 3 5 4 10 2m17-7q11-4 9 3-5 4-9 1" fill="#72c46b"/><g fill="#f17eb0"><circle cx="11" cy="12" r="5"/><circle cx="19" cy="9" r="5"/><circle cx="19" cy="16" r="5"/></g><g fill="#b493f0"><circle cx="29" cy="9" r="4"/><circle cx="36" cy="6" r="4"/><circle cx="36" cy="13" r="4"/></g><circle cx="16" cy="12" r="3" fill="#ffe573"/><circle cx="33" cy="9" r="2.5" fill="#ffe573"/>',
    tree:'<ellipse cx="24" cy="41" rx="17" ry="5" fill="#9dcb70"/><path d="M24 41V14" stroke="#b5824b" stroke-width="6"/><circle cx="15" cy="19" r="12" fill="#51b976"/><circle cx="32" cy="18" r="13" fill="#35a773"/><circle cx="23" cy="11" r="12" fill="#8ad960"/><circle cx="30" cy="21" r="3" fill="#ffd878"/>'
  };
  const friendIcon=id=>{const mochi=id==='mochi',body=mochi?'#b8d1e1':'#f7b76e',edge=mochi?'#6f94b0':'#bf8043',hat=mochi?'#9cd8ee':'#ffcf6b';return '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M9 24V8l13 10h5L40 8v19" fill="'+body+'" stroke="'+edge+'" stroke-width="2"/><ellipse cx="24" cy="28" rx="19" ry="16" fill="'+body+'"/><ellipse cx="24" cy="35" rx="12" ry="8" fill="#fff7e9"/><circle cx="17" cy="28" r="2.5" fill="#38445b"/><circle cx="32" cy="28" r="2.5" fill="#38445b"/><path d="m21 33 6 0-3 4z" fill="#dc91a3"/><path d="M11 17a13 12 0 0 1 26 0" fill="'+hat+'"/><path d="M8 18h32" stroke="'+hat+'" stroke-width="5" stroke-linecap="round"/></svg>';};
  window.IsoArt={Renderer,contains,friendIcon,icon:type=>'<svg viewBox="0 0 48 48" aria-hidden="true">'+icons[type]+'</svg>'};
})();
