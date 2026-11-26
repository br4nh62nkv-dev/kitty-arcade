(function(){
  'use strict';
  const M=KittyFeedCare,TAU=Math.PI*2;
  function oval(c,x,y,rx,ry,color){c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);if(color){c.fillStyle=color;c.fill();}}
  function rr(c,x,y,w,h,r){
    if(c.roundRect){c.roundRect(x,y,w,h,r);return;}
    c.moveTo(x+r,y);c.lineTo(x+w-r,y);c.quadraticCurveTo(x+w,y,x+w,y+r);c.lineTo(x+w,y+h-r);c.quadraticCurveTo(x+w,y+h,x+w-r,y+h);c.lineTo(x+r,y+h);c.quadraticCurveTo(x,y+h,x,y+h-r);c.lineTo(x,y+r);c.quadraticCurveTo(x,y,x+r,y);c.closePath();
  }
  function gradient(c,x,y,colors){const g=c.createLinearGradient(x,y-20,x,y+25);colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));return g;}
  function food(c,id,x,y,size=22,angle=0){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(size/22,size/22);c.lineWidth=1.2;
    if(id==='kibble'){
      c.fillStyle=gradient(c,0,0,['#d6a36c','#a46d3b','#774324']);c.strokeStyle='#815030';
      c.beginPath();rr(c,-12,-9,24,18,6);c.fill();c.stroke();
      c.fillStyle='#eac396';for(let i=0;i<6;i++)oval(c,-8+(i*7)%17,-5+(i*5)%11,1,.7,'#e1b17c');
      c.strokeStyle='#774324';c.beginPath();c.moveTo(-5,-2);c.lineTo(5,2);c.stroke();
    }else if(id==='egg'){
      oval(c,0,0,17,12,gradient(c,0,0,['#fffdf3','#f1e9d7']));c.strokeStyle='#d6c9aa';c.stroke();oval(c,1,0,8,7,gradient(c,0,0,['#ffe371','#efaf21']));oval(c,-1,-3,3,1.4,'#fff1b7');
    }else if(id==='shrimp'){
      c.strokeStyle=gradient(c,0,0,['#ffdfb9','#f1a17b','#d57859']);c.lineWidth=13;c.lineCap='round';c.beginPath();c.arc(0,0,13,.3,Math.PI*1.7);c.stroke();c.strokeStyle='#c97050';c.lineWidth=1.3;
      for(let i=0;i<5;i++){const a=.5+i*.8;c.beginPath();c.moveTo(Math.cos(a)*7,Math.sin(a)*7);c.lineTo(Math.cos(a)*19,Math.sin(a)*19);c.stroke();}
      c.fillStyle='#ee9771';c.beginPath();c.moveTo(12,5);c.lineTo(23,5);c.lineTo(17,15);c.closePath();c.fill();
    }else{
      const palette=id==='fish'?['#ffe7c3','#e9bb8b','#c98c66']:id==='turkey'?['#e4b995','#b77d54','#90522f']:['#f7dbb6','#d8aa79','#b77f51'];
      c.fillStyle=gradient(c,0,0,palette);c.strokeStyle=palette[2];c.beginPath();c.moveTo(-18,3);c.bezierCurveTo(-20,-12,4,-17,18,-4);c.bezierCurveTo(24,8,1,15,-18,3);c.fill();c.stroke();
      c.strokeStyle=palette[0];c.lineWidth=1.2;for(let i=0;i<4;i++){c.beginPath();c.moveTo(-12+i*7,-6);c.lineTo(-8+i*6,6);c.stroke();}
      if(id==='fish'){c.strokeStyle='#c48c6d';c.beginPath();c.moveTo(-12,0);c.lineTo(13,0);c.stroke();}
    }
    c.restore();
  }
  function paw(c,x,y,size,color){c.save();c.translate(x,y);c.scale(size/20,size/20);oval(c,0,5,8,6,color);for(const [px,py] of [[-9,-3],[-3,-8],[5,-8],[11,-2]])oval(c,px,py,3,4,color);c.restore();}
  function heart(c,x,y,size,color){c.save();c.translate(x,y);c.scale(size/20,size/20);c.fillStyle=color;c.beginPath();c.moveTo(0,12);c.bezierCurveTo(-27,-3,-10,-22,0,-8);c.bezierCurveTo(10,-22,27,-3,0,12);c.fill();c.restore();}
  function bowl(c,x,y,r,color,water,level,id,time){
    oval(c,x,y+57,r+5,14,'#47351c30');
    c.fillStyle=gradient(c,x,y+15,[color,'#fff8e5',color]);c.strokeStyle=water?'#7fa6a7':'#b49565';c.lineWidth=2;
    c.beginPath();c.moveTo(x-r,y);c.bezierCurveTo(x-r+8,y+67,x+r-8,y+67,x+r,y);c.closePath();c.fill();c.stroke();
    oval(c,x,y,r,28,'#fff8e8');c.stroke();
    oval(c,x,y-2,r*.87,21,water?'#bddcdb':'#c5b398');
    c.save();c.beginPath();c.ellipse(x,y-3,r*.86,20,0,0,TAU);c.clip();
    if(water&&level>0){
      oval(c,x,y+8-level*11,r*.87,20,gradient(c,x,y,['#c6f0ed','#69b8c2','#438f9f']));
      c.strokeStyle='#e6ffffad';c.lineWidth=2;
      for(let i=0;i<3;i++){c.beginPath();c.ellipse(x-5,y+1,(14+(time*28+i*20)%60),5+(time*5+i*3)%9,0,0,TAU);c.stroke();}
    }else if(!water&&level>0){
      const total=Math.round(56*level);
      for(let i=0;i<total;i++){const row=Math.floor(i/12),col=i%12,fx=x-r*.76+col*r*.135+(row%2)*5,fy=y-15+row*6.5;food(c,id,fx,fy,id==='kibble'?5.8:8,(i%5-2)*.3);}
    }
    c.restore();
    c.strokeStyle='#fffaf2';c.lineWidth=5;c.beginPath();c.ellipse(x,y,r*.94,25,0,0,Math.PI);c.stroke();
    paw(c,x,y+35,11,water?'#89b4b7':'#b99c70');
  }
  class Art{
    constructor(canvas){this.canvas=canvas;this.ctx=canvas.getContext('2d');this.images={};this.pointer=null;this.reduced=false;this.scale=1;this.ox=this.oy=0;this.ready=false;this.onready=()=>{};
      for(const [name,file] of Object.entries({sit:'pip-sitting.webp',eat:'pip-eating.webp'})){const im=new Image();this.images[name]=im;im.onload=()=>{this.ready=Object.values(this.images).every(i=>i.complete&&i.naturalWidth);this.onready();};im.src='assets/'+file;}
    }
    resize(){const r=this.canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);this.width=Math.max(1,r.width);this.height=Math.max(1,r.height);const w=Math.round(this.width*dpr),h=Math.round(this.height*dpr);if(this.canvas.width!==w||this.canvas.height!==h){this.canvas.width=w;this.canvas.height=h;}this.dpr=dpr;this.scale=Math.min(this.width/960,this.height/700);this.ox=(this.width-960*this.scale)/2;this.oy=(this.height-700*this.scale)/2;}
    point(x,y){const r=this.canvas.getBoundingClientRect();return {x:(x-r.left-this.ox)/this.scale,y:(y-r.top-this.oy)/this.scale};}
    screen(x,y){const r=this.canvas.getBoundingClientRect();return {x:r.left+this.ox+x*this.scale,y:r.top+this.oy+y*this.scale};}
    draw(g){
      this.resize();const c=this.ctx,d=this.dpr,t=this.reduced?0:g.time;c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,this.width,this.height);
      // The room is a static CSS layer, so slow devices repaint only the kitten and tools.
      c.setTransform(d*this.scale,0,0,d*this.scale,d*this.ox,d*this.oy);
      oval(c,500,534,166,23,'#49301930');
      const eating=g.stage===2,drinking=g.stage===3&&g.water>.02;
      const pose=eating||drinking?'eat':'sit',image=this.images[pose];
      if(image.naturalWidth){
        const h=pose==='sit'?470:370,w=h*image.width/image.height,x=pose==='sit'?290:drinking?430:230;
        const bob=this.reduced?0:pose==='eat'?Math.sin(t*9)*2:Math.sin(t*2)*1.7;
        c.drawImage(image,x,(pose==='sit'?65:drinking?255:225)+bob,w,h);
      }
      const fill=g.stage===1?g.portion:eating?Math.max(0,1-g.eating/2.8):0;
      bowl(c,600,535,100,'#d9c8a9',false,fill,g.food,t);
      bowl(c,805,565,82,'#b6d8d3',true,g.water,g.food,t);
      if(this.pointer&&!g.paused){const p=this.pointer;
        if(g.stage===1&&M.inside(p,M.BOWL)){
          c.save();c.translate(p.x,p.y-75);c.rotate(.25);c.fillStyle=gradient(c,0,0,['#e7bd7c','#b78048','#794825']);c.beginPath();rr(c,-8,-62,16,73,6);c.fill();oval(c,0,12,30,20,'#b77f49');oval(c,0,9,25,14,'#e9bd7d');for(let i=0;i<5;i++)food(c,g.food,-12+i*5,6,6,i*.4);c.restore();
          if(!this.reduced&&g.portion<1)for(let i=0;i<4;i++){const u=(t*1.8+i*.26)%1;food(c,g.food,p.x+(i-1.5)*8,p.y-48+u*48,6,i+t);}
        }
        if(g.stage===3&&M.inside(p,M.WATER)){
          c.save();c.translate(805,420);c.rotate(.36);c.fillStyle=gradient(c,0,0,['#f0fffc','#bbdfd6','#6daba5']);c.beginPath();rr(c,-42,-65,75,80,15);c.fill();c.strokeStyle='#548b84';c.lineWidth=10;c.beginPath();c.arc(-39,-30,23,-Math.PI/2,Math.PI/2,true);c.stroke();c.restore();
          c.strokeStyle='#c1f0f5cc';c.lineWidth=8;c.lineCap='round';c.beginPath();c.moveTo(835,415);c.quadraticCurveTo(820,475,805,554);c.stroke();c.strokeStyle='#fff8';c.lineWidth=2;c.stroke();
        }
        if(g.stage===4){c.save();c.translate(p.x,p.y);c.rotate(-.35);c.fillStyle='#94633e';c.beginPath();rr(c,-9,-24,18,67,6);c.fill();c.fillStyle='#cfa870';c.beginPath();rr(c,-35,-43,70,41,13);c.fill();c.strokeStyle='#ffe2b6';c.lineWidth=2;for(let i=0;i<8;i++){c.beginPath();c.moveTo(-27+i*8,-35);c.lineTo(-27+i*8,-9);c.stroke();}c.restore();}
      }
      if(g.stage===4||g.stage===5){const n=g.stage===5?5:Math.ceil(g.brush*4);for(let i=0;i<n;i++){const phase=this.reduced?.5:(t*.32+i*.23)%1;heart(c,350+i*60,200-phase*70,12+Math.sin(i)*2,'#e99598cc');}}
      c.setTransform(d,0,0,d,0,0);
    }
    preview(canvas,id){const c=canvas.getContext('2d');c.clearRect(0,0,canvas.width,canvas.height);c.save();c.translate(canvas.width/2,canvas.height/2);const scale=Math.min(canvas.width,canvas.height)/70;c.scale(scale,scale);oval(c,0,18,26,5,'#75542a20');for(let i=0;i<4;i++)food(c,id,(i%2-.5)*19,Math.floor(i/2)*13-7,15,(i-2)*.18);c.restore();}
  }
  window.KittyFeedArt={Art,food,paw,heart};
})();
