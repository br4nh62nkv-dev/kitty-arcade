/* Orthographic isometric toy garden, built locally with Canvas. No WebGL or external assets. */
(function(){
  'use strict';
  const M=IsoBuilder;
  function ellipse(c,x,y,rx,ry,color){c.fillStyle=color;c.beginPath();c.ellipse(x,y,Math.max(.01,rx),Math.max(.01,ry),0,0,Math.PI*2);c.fill();}
  function polygon(c,points,fill,stroke,width=1){
    c.beginPath();points.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.closePath();
    if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
  }
  function gradient(c,x,y,x2,y2,colors){const g=c.createLinearGradient(x,y,x2,y2);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;}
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
    constructor(canvas){this.canvas=canvas;this.c=canvas.getContext('2d');this.scale=1;this.ox=0;this.oy=0;this.hits=[];}
    resize(){
      const r=this.canvas.getBoundingClientRect();this.width=r.width;this.height=r.height;this.dpr=Math.min(devicePixelRatio||1,2);
      this.canvas.width=Math.round(r.width*this.dpr);this.canvas.height=Math.round(r.height*this.dpr);
      this.scale=Math.min((r.width-10)/540,(r.height-10)/480);this.ox=r.width/2;this.oy=r.height/2-80*this.scale;
      this.background=document.createElement('canvas');this.background.width=this.canvas.width;this.background.height=this.canvas.height;
      const c=this.background.getContext('2d');c.setTransform(this.dpr,0,0,this.dpr,0,0);this.base(c);
    }
    project(x,y,z=0){return {x:this.ox+(x-y)*40*this.scale,y:this.oy+((x+y)*20-z*52)*this.scale};}
    cell(clientX,clientY){
      const r=this.canvas.getBoundingClientRect(),a=(clientX-r.left-this.ox)/(40*this.scale),b=(clientY-r.top-this.oy)/(20*this.scale);
      return {x:Math.floor((a+b)/2),y:Math.floor((b-a)/2)};
    }
    screen(x,y,z=0){const r=this.canvas.getBoundingClientRect(),p=this.project(x,y,z);return {x:r.left+p.x,y:r.top+p.y};}
    face(c,vertices,fill,stroke='#395f5f22',width=1){const points=vertices.map(v=>this.project(...v));polygon(c,points,fill,stroke,width*this.scale);return points;}
    tile(c,x,y,z,fill,stroke,width=1){return this.face(c,[[x,y,z],[x+1,y,z],[x+1,y+1,z],[x,y+1,z]],fill,stroke,width);}
    cloud(c,x,y,s){
      c.save();c.translate(x,y);c.scale(s,s);ellipse(c,0,0,35,12,'#ffffff9c');ellipse(c,-13,-7,15,15,'#ffffffc0');ellipse(c,9,-11,20,20,'#ffffffbc');c.restore();
    }
    tree(c,x,y,size){
      const p=this.project(x,y,0),s=this.scale*size;
      c.save();c.translate(p.x,p.y);c.scale(s,s);
      ellipse(c,0,1,24,8,'#567d6430');c.strokeStyle='#b88651';c.lineWidth=9;c.lineCap='round';c.beginPath();c.moveTo(0,-2);c.lineTo(0,-55);c.stroke();
      for(const [x,y,r] of [[-11,-53,24],[15,-58,25],[2,-78,24]]){
        ellipse(c,x,y,r,r*.95,gradient(c,x-r*.4,y-r,x+r*.5,y+r,['#b4ed6c','#63c96c','#31a478']));
      }
      ellipse(c,-12,-66,3,3,'#d8f797');ellipse(c,15,-62,4,4,'#ffd66d');c.restore();
    }
    flower(c,x,y,color,size=1){
      const p=this.project(x,y,0),s=this.scale*size;
      c.strokeStyle='#40976b';c.lineWidth=2*s;c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x,p.y-13*s);c.stroke();
      for(let i=0;i<5;i++){const a=i*Math.PI*2/5;ellipse(c,p.x+Math.cos(a)*4*s,p.y-13*s+Math.sin(a)*4*s,3*s,3*s,color);}
      ellipse(c,p.x,p.y-13*s,2*s,2*s,'#ffce58');
    }
    base(c){
      c.fillStyle=gradient(c,0,0,this.width,this.height,['#e5f7ff','#edf9ef','#fff2d9']);c.fillRect(0,0,this.width,this.height);
      this.cloud(c,this.width*.15,this.height*.17,this.scale*.8);this.cloud(c,this.width*.81,this.height*.12,this.scale*.7);
      const shadow=this.project(3,3,-.52);ellipse(c,shadow.x,shadow.y+18*this.scale,270*this.scale,72*this.scale,'#335d6530');
      this.tree(c,-.3,-.05,1.25);this.tree(c,4.8,-.25,.92);this.tree(c,-.15,1.65,.7);
      // Thick beveled island base, then the garden's walkable surface.
      this.face(c,[[0,0,-.05],[6,0,-.05],[6,6,-.05],[0,6,-.05]],'#fae7b9','#e4c98e',3);
      this.face(c,[[0,6,-.05],[6,6,-.05],[6,6,-.44],[0,6,-.44]],'#c99661','#a97f51',2);
      this.face(c,[[6,0,-.05],[6,6,-.05],[6,6,-.44],[6,0,-.44]],'#aa7856','#92684c',2);
      for(let y=0;y<6;y++)for(let x=0;x<6;x++){
        this.tile(c,x,y,0,(x+y)%2?'#91d46c':'#9cdb76','#c6ee9f',1.4);
        if((x*3+y)%5===0){const p=this.project(x+.18,y+.6,.012);ellipse(c,p.x,p.y,2*this.scale,this.scale,'#c9ec9c');}
      }
      this.tile(c,M.GATE.x,M.GATE.y,.012,'#f8d68a','#fff0bc',2);
      this.tile(c,M.FLOWER.x,M.FLOWER.y,.014,'#f8e2b3','#fff1d4',2);
      const a=this.project(M.GATE.x+.5,M.GATE.y+.5,.04);c.save();c.translate(a.x,a.y);c.scale(this.scale,this.scale*.65);paw(c,0,0,21,'#bb8148');c.restore();
      const f=this.project(M.FLOWER.x+.5,M.FLOWER.y+.5,.03);
      for(let i=0;i<5;i++){const angle=i*Math.PI*2/5;ellipse(c,f.x+Math.cos(angle)*8*this.scale,f.y+Math.sin(angle)*4*this.scale,5*this.scale,3*this.scale,'#ec9fbb');}
      ellipse(c,f.x,f.y,4*this.scale,2*this.scale,'#ffcb65');
      // A low fence and flower beds sit outside the construction grid.
      c.lineCap='round';
      for(let x=0;x<=6;x++){
        const a=this.project(x,-.12,0),b=this.project(x,-.12,.42);
        c.strokeStyle='#efdda6';c.lineWidth=4*this.scale;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke();
        if(x<6){const end=this.project(x+1,-.12,.23),start=this.project(x,-.12,.23);c.lineWidth=3*this.scale;c.beginPath();c.moveTo(start.x,start.y);c.lineTo(end.x,end.y);c.stroke();}
      }
      for(let i=0;i<11;i++)this.flower(c,.3+i*.5,6.22,['#fff3b2','#ed99b7','#b8a2ef'][i%3],.65);
      for(let i=0;i<5;i++)this.flower(c,6.25,.35+i,['#fff1ab','#f3a3bc'][i%2],.7);
    }
    piece(c,p,cell,view,hit=true){
      const x=cell.x,y=cell.y,s=this.scale;
      const node={...cell,type:p.type,rot:p.rot};
      const top=(x,y)=>M.height(node,x,y);
      const z=[top(x,y),top(x+1,y),top(x+1,y+1),top(x,y+1)];
      const shades=p.type==='block'?['#c3a3fb','#895bce','#6c48ac']:p.type==='ramp'?['#ffcf64','#e69a38','#c98230']:['#69e2cf','#26aaa7','#19868e'];
      const bottom=p.type==='bridge'?.86:0;
      const faces=[];
      faces.push(this.face(c,[[x,y+1,z[3]],[x+1,y+1,z[2]],[x+1,y+1,bottom],[x,y+1,bottom]],shades[1],'#55406a35',1));
      faces.push(this.face(c,[[x+1,y,z[1]],[x+1,y+1,z[2]],[x+1,y+1,bottom],[x+1,y,bottom]],shades[2],'#55406a35',1));
      faces.push(this.face(c,[[x,y,z[0]],[x+1,y,z[1]],[x+1,y+1,z[2]],[x,y+1,z[3]]],shades[0],'#ffffff90',1.5));
      if(p.type==='ramp'){
        const [dx,dy]=M.DIRS[p.rot],px=-dy,py=dx;
        c.strokeStyle='#fff0b5';c.lineWidth=3*s;
        for(const u of [.18,.38,.58,.78]){
          const cx=x+.5+dx*(u-.5),cy=y+.5+dy*(u-.5),a=this.project(cx+px*.44,cy+py*.44,u+.012),b=this.project(cx-px*.44,cy-py*.44,u+.012);
          c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke();
        }
      }else if(p.type==='bridge'){
        const [dx,dy]=M.DIRS[p.rot],px=-dy,py=dx;
        c.strokeStyle='#e0fff0';c.lineWidth=1.6*s;
        for(const u of [-.3,-.1,.1,.3]){
          const a=this.project(x+.5+dx*u+px*.46,y+.5+dy*u+py*.46,1.02),b=this.project(x+.5+dx*u-px*.46,y+.5+dy*u-py*.46,1.02);
          c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke();
        }
        const side=px+py>0?-1:1;
        const a=this.project(x+.5-dx*.46+px*.4*side,y+.5-dy*.46+py*.4*side,1),
          b=this.project(x+.5+dx*.46+px*.4*side,y+.5+dy*.46+py*.4*side,1);
        c.strokeStyle='#237c87';c.lineWidth=3*s;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(a.x,a.y-16*s);c.moveTo(b.x,b.y);c.lineTo(b.x,b.y-16*s);c.stroke();
        c.strokeStyle='#ffe3a0';c.lineWidth=2*s;c.beginPath();c.moveTo(a.x,a.y-14*s);c.quadraticCurveTo((a.x+b.x)/2,(a.y+b.y)/2-7*s,b.x,b.y-14*s);c.stroke();
      }else{
        const pnt=this.project(x+.5,y+1,.52);c.save();c.translate(pnt.x,pnt.y);c.scale(s,s);c.transform(1,.5,0,1,0,0);paw(c,0,0,18,'#dbc6f8');c.restore();
      }
      if(p.id===view.selected||view.ghost===p){
        const color=view.ghost===p?(view.valid?'#187c74':'#c6536d'):'#7852d1';
        this.face(c,[[x,y,z[0]+.025],[x+1,y,z[1]+.025],[x+1,y+1,z[2]+.025],[x,y+1,z[3]+.025]],null,color,4);
      }
      if(hit)for(const points of faces)this.hits.push({points,id:p.id,cell:{x,y}});
    }
    marker(c,node){
      const p=this.project(node.x+.5,node.y+.5,M.height(node,node.x+.5,node.y+.5)+.025);
      ellipse(c,p.x,p.y,5*this.scale,2.5*this.scale,'#fff0a5d9');ellipse(c,p.x-2*this.scale,p.y-this.scale,1.5*this.scale,this.scale,'#fff9dc');
    }
    kitty(c,cat,time,reduced){
      const point=this.project(cat.x,cat.y,cat.z),s=this.scale*.88;
      const right=cat.dx-cat.dy>=0,rear=cat.dx+cat.dy<-.2;
      const cycle=cat.state==='walk'&&!reduced?Math.sin(time*12):0;
      const dance=cat.state==='dance'&&!reduced?KittyCelebrate.pose('wiggle',time):null;
      c.save();c.translate(point.x,point.y);ellipse(c,0,1,19*this.scale,5*this.scale,'#3c546f30');
      c.scale(s*(right?1:-1),s);if(dance)c.rotate(dance.rot);
      c.translate(0,-Math.abs(cycle)*1.2+(dance?dance.dy*45:0));
      c.lineCap='round';c.strokeStyle='#e28b36';c.lineWidth=7;
      const wag=reduced?0:Math.sin(time*3)*3;
      c.beginPath();c.moveTo(-15,-12);c.bezierCurveTo(-33,-17,-35,-30,-26+wag,-33);c.stroke();
      ellipse(c,-11-cycle*4,-3,7,4,'#d58a43');ellipse(c,11+cycle*4,-3,7,4,'#d58a43');
      ellipse(c,-2,-16,18,13,gradient(c,-16,-30,15,-5,['#ffcf7b','#f4a64e','#d58235']));
      ellipse(c,6,-14,9,10,'#fff0d4');
      c.strokeStyle='#d77d2c';c.lineWidth=2.4;
      for(let i=0;i<3;i++){c.beginPath();c.moveTo(-15+i*6,-27);c.lineTo(-13+i*6,-21);c.stroke();}
      ellipse(c,-11+cycle*4,-2,7,4,'#ffdb9d');ellipse(c,12-cycle*4,-2,7,4,'#fff0d5');
      const hx=12,hy=-32;
      polygon(c,[{x:hx-14,y:hy-5},{x:hx-14,y:hy-21},{x:hx-3,y:hy-13}],'#f4b161','#d68d43');
      polygon(c,[{x:hx+5,y:hy-13},{x:hx+16,y:hy-21},{x:hx+16,y:hy-3}],'#f4b161','#d68d43');
      ellipse(c,hx,hy,16,14,gradient(c,hx-14,hy-14,hx+15,hy+12,['#ffdc9b','#f3b165','#dfa15c']));
      if(!rear){
        ellipse(c,hx+1,hy+6,12,7,'#fff4df');
        for(const ex of [hx-5,hx+8]){
          if(cat.state==='dance'){c.strokeStyle='#6e534b';c.lineWidth=1.5;c.beginPath();c.arc(ex,hy,3,Math.PI,Math.PI*2);c.stroke();}
          else{ellipse(c,ex,hy-1,4,5,'#fff9e9');ellipse(c,ex+1,hy,2.5,4,'#438d72');ellipse(c,ex+1.3,hy,1.2,3,'#34494a');ellipse(c,ex+1,hy-3,1,1.4,'#fff');}
        }
        polygon(c,[{x:hx,y:hy+4},{x:hx+5,y:hy+4},{x:hx+2.5,y:hy+7}],'#d57e8e');
        c.strokeStyle='#886051';c.lineWidth=.9;c.beginPath();c.moveTo(hx+2.5,hy+7);c.quadraticCurveTo(hx+5,hy+11,hx+9,hy+7);c.stroke();
        for(const yy of [5,8]){c.beginPath();c.moveTo(hx-8,hy+yy);c.lineTo(hx-19,hy+yy-1);c.moveTo(hx+12,hy+yy);c.lineTo(hx+21,hy+yy-2);c.stroke();}
      }else{
        c.strokeStyle='#d48539';c.lineWidth=2;c.beginPath();c.moveTo(hx-5,hy-9);c.lineTo(hx-3,hy-4);c.moveTo(hx+3,hy-10);c.lineTo(hx+3,hy-4);c.stroke();
      }
      c.fillStyle='#ffd36b';c.beginPath();c.ellipse(hx,hy-12,14,10,0,Math.PI,Math.PI*2);c.fill();
      c.fillStyle='#ffe79d';c.beginPath();c.roundRect(hx-18,hy-14,36,4,2);c.fill();
      c.fillStyle='#ffe99d';c.fillRect(hx-2,hy-22,4,9);
      polygon(c,[{x:3,y:-23},{x:16,y:-21},{x:8,y:-14}],'#24b6b2');
      c.restore();
    }
    pick(clientX,clientY){
      const r=this.canvas.getBoundingClientRect(),point={x:clientX-r.left,y:clientY-r.top};
      return this.hits.slice().reverse().find(hit=>contains(point,hit.points))||null;
    }
    draw(objects,sim,view){
      const c=this.c;c.setTransform(1,0,0,1,0,0);c.drawImage(this.background,0,0);c.setTransform(this.dpr,0,0,this.dpr,0,0);this.hits=[];
      const base=(cell)=>(cell.x+cell.y)*100+cell.x*.1;
      const drawables=[];
      for(const piece of objects){
        if(view.ghost&&piece.id===view.ghost.id)continue;
        for(const cell of M.cells(piece))drawables.push({depth:base(cell)+1,draw:()=>this.piece(c,piece,cell,view)});
      }
      if(view.path){
        const graph=sim?sim.graph:view.graph;
        for(const id of view.path){
          const node=graph.nodes.get(id);if(!node)continue;
          drawables.push({depth:base(node)+(node.type==='ground'?.3:1.5),draw:()=>this.marker(c,node)});
        }
      }
      if(view.ghost){
        for(const cell of M.cells(view.ghost))drawables.push({depth:base(cell)+1,draw:()=>{
          c.save();c.globalAlpha=.68;this.piece(c,view.ghost,cell,view,false);c.restore();
        }});
      }
      const cat=sim?sim.cat:{x:M.GATE.x+.5,y:M.GATE.y+.5,z:0,dx:1,dy:0,state:'idle'};
      const cell={x:Math.floor(cat.x),y:Math.floor(cat.y)};
      const under=objects.some(p=>p.type==='bridge'&&M.cells(p).some(q=>q.x===cell.x&&q.y===cell.y))&&cat.z<.5;
      drawables.push({depth:base(cell)+(under?.5:2),draw:()=>this.kitty(c,cat,sim?sim.time:0,view.reduced)});
      drawables.sort((a,b)=>a.depth-b.depth);for(const item of drawables)item.draw();
      if(view.ghost&&!view.valid){
        const cell=M.cells(view.ghost)[0],p=this.project(cell.x+.5,cell.y+.5,1.5);
        ellipse(c,p.x,p.y,10*this.scale,10*this.scale,'#c6536d');c.strokeStyle='#fff';c.lineWidth=2*this.scale;
        c.beginPath();c.moveTo(p.x-4*this.scale,p.y-4*this.scale);c.lineTo(p.x+4*this.scale,p.y+4*this.scale);c.moveTo(p.x+4*this.scale,p.y-4*this.scale);c.lineTo(p.x-4*this.scale,p.y+4*this.scale);c.stroke();
      }
    }
  }
  const icons={
    block:'<path d="m24 6 18 9-18 9-18-9z" fill="#c3a3fb"/><path d="m6 15 18 9v18L6 33z" fill="#9466d6"/><path d="m24 24 18-9v18l-18 9z" fill="#714bac"/>',
    ramp:'<path d="m6 34 18-28 18 9-18 28z" fill="#ffd16b"/><path d="m24 43 18-10V15z" fill="#de9638"/><path d="m13 27 18 9m-13-17 18 9" stroke="#fff0b8" stroke-width="3"/>',
    bridge:'<path d="m3 25 27-14 15 8-27 14z" fill="#6fdfcd"/><path d="m3 25 15 8v6L3 31z" fill="#2babaa"/><path d="m18 33 27-14v6L18 39z" fill="#20868e"/><path d="M6 24V12m24 0V3M6 13q12 8 24-8" fill="none" stroke="#ceb776" stroke-width="3"/>'
  };
  window.IsoArt={Renderer,contains,icon:type=>'<svg viewBox="0 0 48 48" aria-hidden="true">'+icons[type]+'</svg>'};
})();
