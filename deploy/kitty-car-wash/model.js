/* Pointer-independent wash surfaces and compact, validated browser-local designs. */
(function(root){
  'use strict';
  const W=800,H=500,COLS=100,ROWS=50,N=COLS*ROWS,HEX=Math.ceil(N/8)*2;
  const PAINTS=['orange','blue','teal','purple','pink','lime'];
  const COLORS={orange:'#ff8619',blue:'#168ee7',teal:'#00b99f',purple:'#8850db',pink:'#ed4794',lime:'#77bf27'};
  const WHEELS=['silver','sunny','violet'],DECALS=['none','star','paw','flower','bolt','fish'];
  const VEHICLES={
    sports:{name:'Sporty',paint:'orange',cat:2,wheels:[218,585],body:[[90,334],[123,303],[254,281],[311,214],[483,214],[548,279],[668,299],[710,344],[702,391],[98,391]]},
    truck:{name:'Truck',paint:'blue',cat:0,wheels:[210,586],body:[[89,285],[355,285],[355,218],[505,218],[573,291],[677,315],[710,347],[700,391],[90,391]]},
    van:{name:'Happy van',paint:'pink',cat:1,wheels:[210,585],body:[[105,241],[149,199],[555,199],[626,241],[694,323],[704,372],[682,391],[105,391]]}
  };
  const STAGES=[{id:'wet',name:'Spray',hint:'Give the muddy car a shower.',next:'Bubbles'},{id:'soap',name:'Scrub',hint:'Rub the mud away with bubbles.',next:'Rinse'},{id:'rinse',name:'Rinse',hint:'Wash the bubbles away.',next:'Polish'},{id:'dry',name:'Polish',hint:'Wipe the water. Make it shine!',next:'Decorate'},{id:'decorate',name:'Decorate',hint:'Pick your colors and make it yours.',next:'Show off'}];
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const FULL='ff'.repeat(HEX/2);
  const marks=v=>typeof v==='string'&&v.length===HEX&&/^[0-9a-f]+$/.test(v);
  function inside(p,poly){let yes=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>p.y)!==(b[1]>p.y)&&p.x<(b[0]-a[0])*(p.y-a[1])/(b[1]-a[1])+a[0])yes=!yes;}return yes;}
  function surface(vehicle,x,y){const v=VEHICLES[vehicle];return !!v&&(inside({x,y},v.body)||v.wheels.some(wx=>Math.hypot(x-wx,y-390)<=47));}
  function distance2(p,a,b){const dx=b.x-a.x,dy=b.y-a.y,t=clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy||1),0,1);return (p.x-a.x-t*dx)**2+(p.y-a.y-t*dy)**2;}
  class Coverage{
    constructor(vehicle,hex){this.vehicle=vehicle;this.valid=new Uint8Array(N);this.bits=new Uint8Array(N);this.total=0;this.count=0;for(let i=0;i<N;i++){const x=(i%COLS+.5)*W/COLS,y=(Math.floor(i/COLS)+.5)*H/ROWS;if(surface(vehicle,x,y)){this.valid[i]=1;this.total++;if(hex&&((parseInt(hex.slice(Math.floor(i/8)*2,Math.floor(i/8)*2+2),16)>>(i%8))&1)){this.bits[i]=1;this.count++;}}}}
    paint(a,b,r=64){if(![a?.x,a?.y,b?.x,b?.y,r].every(Number.isFinite)||r<1||r>120)return 0;const left=clamp(Math.floor((Math.min(a.x,b.x)-r)/W*COLS),0,COLS-1),right=clamp(Math.ceil((Math.max(a.x,b.x)+r)/W*COLS),0,COLS-1),top=clamp(Math.floor((Math.min(a.y,b.y)-r)/H*ROWS),0,ROWS-1),bottom=clamp(Math.ceil((Math.max(a.y,b.y)+r)/H*ROWS),0,ROWS-1);let added=0;for(let y=top;y<=bottom;y++)for(let x=left;x<=right;x++){const i=y*COLS+x;if(this.valid[i]&&!this.bits[i]&&distance2({x:(x+.5)*W/COLS,y:(y+.5)*H/ROWS},a,b)<=r*r){this.bits[i]=1;this.count++;added++;}}return added;}
    get fraction(){return this.total?this.count/this.total:0;}
    encode(){let s='';for(let i=0;i<N;i+=8){let byte=0;for(let j=0;j<8;j++)byte|=(this.bits[i+j]||0)<<j;s+=byte.toString(16).padStart(2,'0');}return s;}
    assist(){const i=this.bits.findIndex((b,i)=>this.valid[i]&&!b);if(i<0)return null;const y=(Math.floor(i/COLS)+.5)*H/ROWS;return {a:{x:80,y},b:{x:720,y},r:55};}
  }
  const defaults=vehicle=>({vehicle,paint:VEHICLES[vehicle].paint,wheels:'silver',decal:'none'});
  function spot(vehicle,p){return Object.hasOwn(VEHICLES,vehicle)&&p&&[p.x,p.y].every(Number.isFinite)&&p.x>=140&&p.x<=650&&p.y>=303&&p.y<=370&&inside(p,VEHICLES[vehicle].body)&&!VEHICLES[vehicle].wheels.some(x=>Math.hypot(p.x-x,p.y-390)<55)?{x:Math.round(p.x*100)/100,y:Math.round(p.y*100)/100}:null;}
  function design(value){return value&&Object.hasOwn(VEHICLES,value.vehicle)&&PAINTS.includes(value.paint)&&WHEELS.includes(value.wheels)&&DECALS.includes(value.decal)?{vehicle:value.vehicle,paint:value.paint,wheels:value.wheels,decal:value.decal,...(spot(value.vehicle,value.spot)?{spot:spot(value.vehicle,value.spot)}:{})}:null;}
  function read(raw){
    if(raw===null)return {status:'new'};
    let d;try{if(typeof raw!=='string'||raw.length>6000)throw Error();d=JSON.parse(raw);}catch(e){return {status:'invalid'};}
    if(Number.isInteger(d?.version)&&d.version>1)return {status:'future'};
    if(d?.version!==1||!design(d)||!Number.isInteger(d.stage)||d.stage<0||d.stage>4||typeof d.completed!=='boolean'||d.completed&&d.stage!==4||!['wash','result'].includes(d.view)||d.view==='result'&&!d.completed||typeof d.marks!=='string'||d.marks.length!==HEX||!/^[0-9a-f]+$/.test(d.marks)||!Array.isArray(d.garage)||d.garage.length>3||d.garage.some(g=>!design(g))||new Set(d.garage.map(g=>g.vehicle)).size!==d.garage.length)return {status:'invalid'};
    return {status:'loaded',value:{...design(d),stage:d.stage,completed:d.completed,view:d.view,marks:d.marks,garage:d.garage.map(design),
      soapTool:['foam','scrub'].includes(d.soapTool)?d.soapTool:'scrub',foamMarks:marks(d.foamMarks)?d.foamMarks:FULL,
      finishTool:['paint','decal'].includes(d.finishTool)?d.finishTool:'decal',paintBase:PAINTS.includes(d.paintBase)?d.paintBase:d.paint,paintMarks:marks(d.paintMarks)?d.paintMarks:FULL}};
  }
  class Wash{
    constructor(data){this.garage=data?.garage?.map(design)||[];this.reset(data?.vehicle||'sports');if(data){Object.assign(this,design(data),{stage:data.stage,completed:data.completed,phase:data.view==='result'?'result':'wash'});this.coverage=new Coverage(this.vehicle,data.marks);this.arrival=0;this.soapTool=data.soapTool||'scrub';this.foamCoverage=new Coverage(this.vehicle,data.foamMarks||FULL);this.finishTool=data.finishTool||'decal';this.paintBase=data.paintBase||this.paint;this.paintCoverage=new Coverage(this.vehicle,data.paintMarks||FULL);}this.paused=false;this.time=0;this.events=[];this.waveTime=0;}
    reset(vehicle=this.vehicle){if(!Object.hasOwn(VEHICLES,vehicle))return false;const saved=this.garage.find(g=>g.vehicle===vehicle);this.spot=null;Object.assign(this,saved?design(saved):defaults(vehicle));this.stage=0;this.phase='wash';this.completed=false;this.coverage=new Coverage(vehicle);this.foamCoverage=new Coverage(vehicle);this.soapTool='foam';this.paintBase=this.paint;this.paintCoverage=new Coverage(vehicle,FULL);this.finishTool='paint';this.waveTime=0;this.transition=0;this.exit=0;this.arrival=.6;this.events=[];return true;}
    get activeCoverage(){return this.stage===4?this.paintCoverage:this.stage===1&&this.soapTool==='foam'?this.foamCoverage:this.coverage;}
    stroke(a,b,r){if(this.paused||this.phase!=='wash'||this.stage===4||this.transition>0)return 0;return this.activeCoverage.paint(a,b,r);}
    selectSoap(tool,help=false){if(this.paused||this.phase!=='wash'||this.stage!==1||this.transition>0||!['foam','scrub'].includes(tool))return false;if(help)this.foamCoverage=new Coverage(this.vehicle,FULL);this.soapTool=tool;this.transition=.2;return true;}
    selectFinish(tool){if(this.paused||this.phase!=='wash'||this.stage!==4||!['paint','decal'].includes(tool))return false;this.finishTool=tool;return true;}
    paintStroke(a,b,r){if(this.paused||this.phase!=='wash'||this.stage!==4||this.finishTool!=='paint'||this.paintBase===this.paint)return 0;return this.paintCoverage.paint(a,b,r);}
    placeDecal(p){if(this.paused||this.phase!=='wash'||this.stage!==4||this.finishTool!=='decal'||this.decal==='none')return false;const found=spot(this.vehicle,p);if(!found)return false;this.spot=found;return true;}
    next(){if(this.paused||this.phase!=='wash'||this.stage===4||this.transition>0)return false;this.stage++;this.coverage=new Coverage(this.vehicle);if(this.stage===1){this.soapTool='foam';this.foamCoverage=new Coverage(this.vehicle);}this.transition=.35;return true;}
    customize(key,value){const allowed={paint:PAINTS,wheels:WHEELS,decal:DECALS};if(this.paused||this.phase!=='wash'||this.stage!==4||!Object.hasOwn(allowed,key)||!allowed[key].includes(value))return false;if(key==='paint'&&value!==this.paint){this.paintBase=this.finishTool==='paint'?this.paint:value;this.paintCoverage=new Coverage(this.vehicle,this.finishTool==='paint'?undefined:FULL);}this[key]=value;return true;}
    show(){if(this.paused||this.phase!=='wash'||this.stage!==4||this.transition>0)return false;this.paintBase=this.paint;this.paintCoverage=new Coverage(this.vehicle,FULL);this.phase='exit';this.exit=0;return true;}
    wave(){if(this.paused||this.phase!=='result'||this.waveTime>0)return false;this.waveTime=1.5;return true;}
    decorateMore(){if(this.phase!=='result'||this.paused)return false;this.phase='wash';this.stage=4;this.arrival=0;return true;}
    advance(seconds,reduced=false){if(this.paused||!Number.isFinite(seconds)||seconds<=0)return;const dt=Math.min(.05,seconds);this.time+=dt;this.waveTime=Math.max(0,this.waveTime-dt);this.arrival=Math.max(0,this.arrival-dt);this.transition=Math.max(0,this.transition-dt);if(this.phase==='exit'){this.exit+=dt;if(this.exit>=(reduced?.2:1.8)-1e-8){this.phase='result';if(!this.completed)this.events.push('complete');this.completed=true;const entry=design(this);this.garage=this.garage.filter(g=>g.vehicle!==this.vehicle).concat(entry).slice(-3);this.events.push('save');}}}
    get customized(){return this.paint!==VEHICLES[this.vehicle].paint||this.wheels!=='silver'||this.decal!=='none';}
    save(){return {version:1,...design(this),stage:this.stage,marks:this.coverage.encode(),completed:this.completed,view:this.phase==='result'?'result':'wash',garage:this.garage.map(design),soapTool:this.soapTool,foamMarks:this.foamCoverage.encode(),finishTool:this.finishTool,paintBase:this.paintBase,paintMarks:this.paintCoverage.encode()};}
  }
  const api={W,H,COLS,ROWS,N,HEX,FULL,PAINTS,COLORS,WHEELS,DECALS,VEHICLES,STAGES,inside,surface,distance2,Coverage,defaults,design,spot,read,Wash};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.CarWash=api;
})(typeof window!=='undefined'?window:globalThis);
