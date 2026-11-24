/* Small recipe/decor model. Browser storage, drawing, and sound stay outside it. */
(function(root){
  'use strict';
  const W=600,H=400,MAX_DECS=60,MAX_RECENT=3;
  const RECIPES={
    cupcake:{name:'Cupcake',frosting:'pink',cx:300,cy:205,rx:160,ry:78,batter:'#f6dfa2'},
    cookie:{name:'Cookie',frosting:'vanilla',cx:300,cy:230,rx:148,ry:100,batter:'#dba56b'},
    cake:{name:'Little cake',frosting:'purple',cx:300,cy:205,rx:164,ry:76,batter:'#f0c5a0'}
  };
  const FROSTINGS={pink:'#fa6daf',vanilla:'#fff0bc',blue:'#62c8f5',purple:'#b181ed',mint:'#62d8ad',chocolate:'#a96340'};
  const TOPPINGS=['sprinkles','berry','star','chip','flower','fish'];
  const INGREDIENTS=['flour','egg','milk'],CUSTOMERS=[1,0,3];
  const ORDERS=[{recipe:'cupcake',frosting:'pink',topping:'berry'},
    {recipe:'cookie',frosting:'chocolate',topping:'chip'},
    {recipe:'cake',frosting:'blue',topping:'flower'}];
  const STAGES=[{name:'Ingredients',hint:'Tap the ingredients into the big bowl.',icon:'bowl'},
    {name:'Mix',hint:'Stir the bowl with big swirls, or tap Mix.',icon:'mix'},
    {name:'Bake',hint:'Let’s put our treat in the little oven.',icon:'oven'},
    {name:'Decorate',hint:'Pick a topping. Tap your treat to decorate!',icon:'decorate'},
    {name:'Serve',hint:'A little treat, made with love.',icon:'serve'}];
  const round=n=>Math.round(n*10000)/10000,clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  const clone=d=>({...d,decs:d.decs.map(v=>({...v}))});
  function decoration(v){
    if(!v||!TOPPINGS.includes(v.kind)||![v.u,v.v,v.angle,v.scale].every(Number.isFinite)||
      Math.hypot(v.u,v.v)>.901||v.angle<0||v.angle>6.284||v.scale<.8||v.scale>1.2)return null;
    return {kind:v.kind,u:v.u,v:v.v,angle:v.angle,scale:v.scale};
  }
  function design(v){
    if(!v||typeof v.id!=='string'||!/^b[1-9]\d{0,8}$/.test(v.id)||!Object.hasOwn(RECIPES,v.recipe)||
      !Object.hasOwn(FROSTINGS,v.frosting)||!CUSTOMERS.includes(v.customer)||typeof v.completed!=='boolean'||
      !Array.isArray(v.decs)||v.decs.length>MAX_DECS||v.decs.some(d=>!decoration(d)))return null;
    return {id:v.id,recipe:v.recipe,frosting:v.frosting,customer:v.customer,completed:v.completed,decs:v.decs.map(decoration)};
  }
  function read(raw){
    if(raw===null)return {status:'new'};
    let v;try{if(typeof raw!=='string'||raw.length>30000)throw Error();v=JSON.parse(raw);}catch(e){return {status:'invalid'};}
    if(Number.isInteger(v?.version)&&v.version>1)return {status:'future'};
    if(v?.version!==1||!Number.isInteger(v.serial)||v.serial<1||v.serial>999999999||
      !['free','orders'].includes(v.mode)||!Number.isInteger(v.order)||v.order<0||v.order>=ORDERS.length||
      !Number.isInteger(v.stage)||v.stage<0||v.stage>4||!['work','served'].includes(v.view)||
      !Number.isFinite(v.mix)||v.mix<0||v.mix>1||!Array.isArray(v.ingredients)||
      v.ingredients.some(i=>!INGREDIENTS.includes(i))||new Set(v.ingredients).size!==v.ingredients.length||
      !design(v.design)||v.view==='served'&&(v.stage!==4||!v.design.completed)||
      !Array.isArray(v.recent)||v.recent.length>MAX_RECENT||v.recent.some(d=>!design(d))||
      new Set(v.recent.map(d=>d.id)).size!==v.recent.length)return {status:'invalid'};
    return {status:'loaded',value:{serial:v.serial,mode:v.mode,order:v.order,stage:v.stage,view:v.view,
      mix:v.mix,ingredients:v.ingredients.slice(),design:design(v.design),recent:v.recent.map(design)}};
  }
  function bowlPoint(p){return !!p&&[p.x,p.y].every(Number.isFinite)&&((p.x-300)/180)**2+((p.y-250)/105)**2<=1;}
  function crossesBowl(a,b){
    if(!a||!b||![a.x,a.y,b.x,b.y].every(Number.isFinite))return false;
    const x=(a.x-300)/180,y=(a.y-250)/105,dx=(b.x-a.x)/180,dy=(b.y-a.y)/105;
    const t=clamp(-(x*dx+y*dy)/(dx*dx+dy*dy||1),0,1);return (x+dx*t)**2+(y+dy*t)**2<=1;
  }
  function point(recipe,u,v){const r=RECIPES[recipe];return {x:r.cx+u*r.rx,y:r.cy+v*r.ry};}
  function onTreat(recipe,p){
    if(!p||![p.x,p.y].every(Number.isFinite))return null;
    const r=RECIPES[recipe],u=(p.x-r.cx)/r.rx,v=(p.y-r.cy)/r.ry,length=Math.hypot(u,v);
    if(length>1.16)return null;
    const scale=length>.9?.9/length:1;return {u:round(u*scale),v:round(v*scale)};
  }
  class Game{
    constructor(data){
      this.serial=1;this.mode='free';this.order=0;this.recent=[];
      this.design=this.make('cupcake');this.stage=0;this.view='work';this.ingredients=[];this.mix=0;
      if(data){Object.assign(this,{...data,design:clone(data.design),recent:data.recent.map(clone),ingredients:data.ingredients.slice()});
        if(this.stage===4&&this.view!=='served')this.stage=3;}
      this.paused=false;this.time=0;this.transition=0;this.baking=false;this.bakeTime=0;this.serving=false;this.serveTime=0;this.events=[];
    }
    make(recipe){return {id:'b'+this.serial,recipe,frosting:RECIPES[recipe].frosting,
      customer:CUSTOMERS[(this.serial-1)%CUSTOMERS.length],completed:false,decs:[]};}
    archive(){
      this.recent=this.recent.filter(d=>d.id!==this.design.id).concat(clone(this.design)).slice(-MAX_RECENT);
    }
    fresh(recipe=this.design.recipe,nextOrder=false){
      if(this.paused||!Object.hasOwn(RECIPES,recipe))return false;
      if(this.stage>=3)this.archive();
      const ids=new Set([this.design.id,...this.recent.map(d=>d.id)]);
      do{this.serial=this.serial%999999999+1;}while(ids.has('b'+this.serial));
      this.design=this.make(recipe);if(nextOrder)this.order=(this.order+1)%ORDERS.length;
      this.stage=0;this.view='work';this.ingredients=[];this.mix=0;this.baking=false;this.serving=false;this.transition=0;this.bakeTime=0;this.serveTime=0;
      this.events=['save'];return true;
    }
    chooseMode(mode){if(this.paused||!['free','orders'].includes(mode)||mode===this.mode)return false;this.mode=mode;this.events.push('save');return true;}
    addIngredient(id){
      if(this.paused||this.stage!==0||!INGREDIENTS.includes(id)||this.ingredients.includes(id))return false;
      this.ingredients.push(id);this.events.push('save');return true;
    }
    stir(a,b){
      if(this.paused||this.stage!==1||this.transition>0||!crossesBowl(a,b))return false;
      const distance=Math.hypot(b.x-a.x,b.y-a.y);if(distance<.5)return false;this.mix=round(clamp(this.mix+Math.min(.16,Math.max(.035,distance/500)),0,1));this.events.push('save');return true;
    }
    mixTap(){if(this.paused||this.stage!==1||this.transition>0)return false;this.mix=round(Math.min(1,this.mix+.2));this.events.push('save');return true;}
    next(){
      if(this.paused||this.transition>0||this.serving||this.view==='served')return false;
      if(this.stage===0){this.ingredients=INGREDIENTS.slice();this.stage=1;}
      else if(this.stage===1){this.mix=1;this.stage=2;}
      else if(this.stage===2){
        if(!this.baking){this.baking=true;this.bakeTime=0;}
        else{this.baking=false;this.stage=3;}
      }else if(this.stage===3){this.stage=4;this.serving=true;this.serveTime=0;}
      else return false;
      this.transition=.32;this.events.push('save');return true;
    }
    frost(color){if(this.paused||this.stage!==3||!Object.hasOwn(FROSTINGS,color))return false;this.design.frosting=color;this.events.push('save');return true;}
    place(kind,p){
      if(this.paused||this.stage!==3||!TOPPINGS.includes(kind)||this.design.decs.length>=MAX_DECS)return false;
      const uv=onTreat(this.design.recipe,p);if(!uv)return false;
      const seed=this.design.decs.length+this.serial*7;
      this.design.decs.push({kind,...uv,angle:round(seed*2.4%(Math.PI*2)),scale:round(.9+seed%5*.05)});
      this.events.push('save');return true;
    }
    stamp(kind){
      const n=this.design.decs.length,a=n*2.4,r=n?Math.min(.69,.18+Math.sqrt(n)*.1):0;
      return this.place(kind,point(this.design.recipe,Math.cos(a)*r,Math.sin(a)*r));
    }
    undo(){if(this.paused||this.stage!==3||!this.design.decs.length)return false;this.design.decs.pop();this.events.push('save');return true;}
    clear(){if(this.paused||this.stage!==3||!this.design.decs.length)return false;this.design.decs=[];this.events.push('save');return true;}
    decorateMore(){if(this.paused||this.view!=='served')return false;this.view='work';this.stage=3;this.events.push('save');return true;}
    restore(id){
      const found=this.recent.find(d=>d.id===id);if(!found)return false;
      if(this.stage>=3&&this.design.id!==id)this.archive();
      this.design=clone(found);this.stage=3;this.view='work';this.baking=false;this.serving=false;this.transition=0;this.ingredients=INGREDIENTS.slice();this.mix=1;this.events.push('save');return true;
    }
    get customized(){return this.design.frosting!==RECIPES[this.design.recipe].frosting||this.design.decs.length>0;}
    get matched(){const o=ORDERS[this.order];return this.design.recipe===o.recipe&&(this.design.frosting===o.frosting||this.design.decs.some(d=>d.kind===o.topping));}
    advance(seconds,reduced=false){
      if(this.paused||!Number.isFinite(seconds)||seconds<=0)return;
      const dt=Math.min(.05,seconds);this.time+=dt;this.transition=Math.max(0,this.transition-dt);
      if(this.baking){this.bakeTime+=dt;if(this.bakeTime>=(reduced?.3:2.4)-1e-8){this.baking=false;this.stage=3;this.transition=0;this.events.push('save','baked');}}
      if(this.serving){this.serveTime+=dt;if(this.serveTime>=(reduced?.2:.9)-1e-8){this.serving=false;this.view='served';if(!this.design.completed)this.events.push('first');this.design.completed=true;this.archive();this.events.push('served','save');}}
    }
    save(){return {version:1,serial:this.serial,mode:this.mode,order:this.order,stage:this.stage,view:this.view,
      ingredients:this.ingredients.slice(),mix:this.mix,design:clone(this.design),recent:this.recent.map(clone)};}
  }
  const api={W,H,MAX_DECS,MAX_RECENT,RECIPES,FROSTINGS,TOPPINGS,INGREDIENTS,CUSTOMERS,ORDERS,STAGES,
    clamp,clone,decoration,design,read,bowlPoint,crossesBowl,point,onTreat,Game};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.KittyBakeryModel=api;
})(typeof window!=='undefined'?window:globalThis);
