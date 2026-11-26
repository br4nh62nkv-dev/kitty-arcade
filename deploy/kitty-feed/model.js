(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.KittyFeedCare=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const FOODS=Object.freeze([
    {id:'kibble',name:'Cat food',color:'#9b623a'},
    {id:'fish',name:'Fish',color:'#efbe90'},
    {id:'chicken',name:'Chicken',color:'#e4b583'},
    {id:'egg',name:'Cooked egg',color:'#ffcf4e'},
    {id:'turkey',name:'Turkey',color:'#b57b52'},
    {id:'shrimp',name:'Shrimp',color:'#ef987a'}
  ]);
  const ids=FOODS.map(f=>f.id),STAGES=['Choose','Scoop','Serve','Water','Brush','Happy'],LIMIT=1000000;
  const number=(x,min,max,fallback=0)=>typeof x==='number'&&Number.isFinite(x)?Math.max(min,Math.min(max,x)):fallback;
  const count=x=>Number.isInteger(x)&&x>=0&&x<=LIMIT?x:0;
  function fresh(){return {version:1,mode:'requests',request:0,food:'',stage:0,portion:0,water:0,brush:0,meals:0,completed:0,seen:[]};}
  function read(raw){
    const value=fresh();if(raw==null)return {status:'empty',value};
    if(typeof raw!=='string'||raw.length>1800)return {status:'invalid',value};
    try{
      const p=JSON.parse(raw);if(!p||typeof p!=='object'||Array.isArray(p))return {status:'invalid',value};
      if(Number.isInteger(p.version)&&p.version>1)return {status:'future',value};
      if(p.version!==1)return {status:'invalid',value};
      value.mode=p.mode==='free'?'free':'requests';value.request=Number.isInteger(p.request)&&p.request>=0&&p.request<ids.length?p.request:0;
      value.food=ids.includes(p.food)?p.food:'';value.stage=Number.isInteger(p.stage)&&p.stage>=0&&p.stage<=5?p.stage:0;
      value.portion=number(p.portion,0,1);value.water=number(p.water,0,1);value.brush=number(p.brush,0,1);
      value.meals=count(p.meals);value.completed=count(p.completed);value.seen=Array.isArray(p.seen)?ids.filter(id=>p.seen.includes(id)):[];
      if(!value.food){value.stage=0;value.portion=value.water=value.brush=0;}
      // An interrupted serving waits for deliberate replay, without counting a meal twice.
      if(value.stage===2){value.stage=1;value.portion=1;}
      if(value.stage>=3)value.portion=1;
      if(value.stage>=4)value.water=1;
      if(value.stage===5)value.brush=1;
      return {status:'loaded',value};
    }catch(e){return {status:'invalid',value};}
  }
  function inside(p,rect){return !!p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=rect[0]&&p.x<=rect[2]&&p.y>=rect[1]&&p.y<=rect[3];}
  const BOWL=[490,475,710,610],WATER=[710,485,910,625],CAT=[275,150,720,520];
  function clippedDistance(a,b,rect){
    if(!a||!b||![a.x,a.y,b.x,b.y].every(Number.isFinite))return 0;
    const dx=b.x-a.x,dy=b.y-a.y;let start=0,end=1;
    for(const [p,q] of [[-dx,a.x-rect[0]],[dx,rect[2]-a.x],[-dy,a.y-rect[1]],[dy,rect[3]-a.y]]){
      if(p===0){if(q<0)return 0;continue;}
      const r=q/p;if(p<0)start=Math.max(start,r);else end=Math.min(end,r);if(start>end)return 0;
    }
    return Math.hypot(dx,dy)*Math.max(0,end-start);
  }
  class Game{
    constructor(value){Object.assign(this,read(JSON.stringify(value||fresh())).value);this.paused=false;this.time=0;this.eating=0;this.events=[];}
    emit(name){if(this.events.length<16)this.events.push(name);}
    drain(){return this.events.splice(0);}
    changed(){this.emit('save');return true;}
    setMode(mode){if(this.paused||!['free','requests'].includes(mode)||this.mode===mode)return false;this.mode=mode;return this.changed();}
    choose(id){if(this.paused||this.stage!==0||!ids.includes(id))return false;this.food=id;this.stage=1;this.portion=0;return this.changed();}
    addPortion(amount){if(this.paused||this.stage!==1||!Number.isFinite(amount)||amount<=0||this.portion>=1)return false;this.portion=Math.min(1,this.portion+Math.min(amount,.25));return this.changed();}
    addWater(amount){if(this.paused||this.stage!==3||!Number.isFinite(amount)||amount<=0)return false;this.water=Math.min(1,this.water+Math.min(amount,.25));if(this.water>=1-1e-8){this.water=1;this.stage=4;this.emit('water');}return this.changed();}
    brushBy(amount){if(this.paused||this.stage!==4||!Number.isFinite(amount)||amount<=0)return false;this.brush=Math.min(1,this.brush+amount);if(this.brush>=1-1e-8){this.brush=1;this.stage=5;this.completed=Math.min(LIMIT,this.completed+1);this.emit('happy');}return this.changed();}
    stroke(a,b){return this.brushBy(clippedDistance(a,b,CAT)/1000);}
    contact(dt,p){if(this.paused||!Number.isFinite(dt)||dt<=0)return false;const step=Math.min(dt,.1);if(this.stage===1&&inside(p,BOWL))return this.addPortion(step*.55);if(this.stage===3&&inside(p,WATER))return this.addWater(step*.65);return false;}
    serve(){if(this.paused||this.stage!==1||this.portion<1-1e-8)return false;this.portion=1;this.stage=2;this.eating=0;this.emit('serve');return this.changed();}
    advance(dt){
      if(this.paused||!Number.isFinite(dt)||dt<=0)return;
      const step=Math.min(dt,.1);this.time+=step;
      if(this.stage===2){this.eating+=step;if(this.eating>=2.8-1e-8){this.eating=2.8;this.stage=3;this.meals=Math.min(LIMIT,this.meals+1);if(!this.seen.includes(this.food))this.seen.push(this.food);this.emit('meal');this.changed();}}
    }
    next(){if(this.paused||this.stage!==5)return false;this.request=(this.request+1)%ids.length;this.food='';this.stage=0;this.portion=this.water=this.brush=this.eating=0;return this.changed();}
    save(){return {version:1,mode:this.mode,request:this.request,food:this.food,stage:this.stage,portion:this.portion,water:this.water,brush:this.brush,meals:this.meals,completed:this.completed,seen:this.seen.slice(0,6)};}
    snapshot(){return {...this.save(),paused:this.paused,eating:this.eating};}
  }
  return {FOODS,STAGES,Game,read,fresh,inside,BOWL,WATER,CAT,clippedDistance};
});
