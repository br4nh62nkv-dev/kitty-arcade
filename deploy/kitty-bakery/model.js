/* Small recipe/decor model. Browser storage, drawing, and sound stay outside it. */
(function(root){
  'use strict';
  const I=typeof module!=='undefined'&&module.exports?require('./icing.js'):root.BakeryIcing;
  const W=600,H=400,MAX_DECS=60,MAX_RECENT=3;
  const RECIPES={
    cupcake:{name:'Cupcake',frosting:'pink',cx:300,cy:198,rx:120,ry:65,batter:'#f6dfa2'},
    cookie:{name:'Cookie',frosting:'vanilla',cx:300,cy:242,rx:148,ry:80,batter:'#dba56b'},
    cake:{name:'Little cake',frosting:'purple',cx:300,cy:190,rx:135,ry:55,batter:'#f0c5a0'}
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
  const emptyShape=()=>({rolled:0,slots:[0,0,0],fill:0});
  const fraction=n=>Number.isFinite(n)?round(clamp(n,0,1)):0;
  const shapeData=v=>({rolled:fraction(v?.rolled),slots:[0,1,2].map(i=>fraction(v?.slots?.[i])),fill:fraction(v?.fill)});
  const TRAY=[{x:205,y:264},{x:300,y:264},{x:395,y:264}];
  const clone=d=>({...d,decs:d.decs.map(v=>({...v})),...(d.piping?{piping:I.clone(d.piping)}:{})});
  function decoration(v){
    if(!v||!TOPPINGS.includes(v.kind)||![v.u,v.v,v.angle,v.scale].every(Number.isFinite)||
      Math.hypot(v.u,v.v)>.901||v.angle<0||v.angle>6.284||v.scale<.8||v.scale>1.2)return null;
    return {kind:v.kind,u:v.u,v:v.v,angle:v.angle,scale:v.scale};
  }
  function design(v){
    if(!v||typeof v.id!=='string'||!/^b[1-9]\d{0,8}$/.test(v.id)||!Object.hasOwn(RECIPES,v.recipe)||
      !Object.hasOwn(FROSTINGS,v.frosting)||!CUSTOMERS.includes(v.customer)||typeof v.completed!=='boolean'||
      !Array.isArray(v.decs)||v.decs.length>MAX_DECS||v.decs.some(d=>!decoration(d)))return null;
    if(Object.hasOwn(v,'piping')&&!I.read(v.piping))return null;
    return {id:v.id,recipe:v.recipe,frosting:v.frosting,customer:v.customer,completed:v.completed,decs:v.decs.map(decoration),...(Object.hasOwn(v,'piping')?{piping:I.read(v.piping)}:{})};
  }
  function read(raw){
    if(raw===null)return {status:'new'};
    let v;try{if(typeof raw!=='string'||raw.length>30000)throw Error();v=JSON.parse(raw);}catch(e){return {status:'invalid'};}
    if(Number.isInteger(v?.version)&&v.version>1)return {status:'future'};
    if(v?.version===1&&[v.design,...(Array.isArray(v.recent)?v.recent:[])].some(d=>d&&Object.hasOwn(d,'piping')&&!I.read(d.piping)))return {status:'future'};
    if(v?.version!==1||!Number.isInteger(v.serial)||v.serial<1||v.serial>999999999||
      !['free','orders'].includes(v.mode)||!Number.isInteger(v.order)||v.order<0||v.order>=ORDERS.length||
      !Number.isInteger(v.stage)||v.stage<0||v.stage>4||!['work','served'].includes(v.view)||
      !Number.isFinite(v.mix)||v.mix<0||v.mix>1||!Array.isArray(v.ingredients)||
      v.ingredients.some(i=>!INGREDIENTS.includes(i))||new Set(v.ingredients).size!==v.ingredients.length||
      !design(v.design)||v.view==='served'&&(v.stage!==4||!v.design.completed)||
      !Array.isArray(v.recent)||v.recent.length>MAX_RECENT||v.recent.some(d=>!design(d))||
      new Set(v.recent.map(d=>d.id)).size!==v.recent.length)return {status:'invalid'};
    return {status:'loaded',value:{serial:v.serial,mode:v.mode,order:v.order,stage:v.stage,view:v.view,
      mix:v.mix,ingredients:v.ingredients.slice(),design:design(v.design),recent:v.recent.map(design),
      prep:Object.fromEntries(INGREDIENTS.map(id=>[id,v.ingredients.includes(id)?1:fraction(v.prep?.[id])])),
      shape:v.shape?shapeData(v.shape):v.stage>=2?{rolled:1,slots:[1,1,1],fill:1}:emptyShape()}};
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
      this.prep=data?.prep?{...data.prep}:Object.fromEntries(INGREDIENTS.map(id=>[id,this.ingredients.includes(id)?1:0]));
      this.shape=data?.shape?shapeData(data.shape):emptyShape();this.activeIngredient=INGREDIENTS.find(id=>!this.ingredients.includes(id))||'flour';
      this.pouring=false;this.tasteTime=0;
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
      this.prep={flour:0,egg:0,milk:0};this.shape=emptyShape();this.activeIngredient='flour';this.pouring=false;this.tasteTime=0;
      this.events=['save'];return true;
    }
    chooseMode(mode){if(this.paused||!['free','orders'].includes(mode)||mode===this.mode)return false;this.mode=mode;this.events.push('save');return true;}
    addIngredient(id){
      if(this.paused||this.stage!==0||!INGREDIENTS.includes(id)||this.ingredients.includes(id))return false;
      this.ingredients.push(id);if(this.prep)this.prep[id]=1;this.activeIngredient=INGREDIENTS.find(i=>!this.ingredients.includes(i))||id;this.events.push('save');return true;
    }
    selectIngredient(id){if(this.paused||this.stage!==0||!INGREDIENTS.includes(id)||this.ingredients.includes(id))return false;this.activeIngredient=id;return true;}
    prepare(id,amount){
      if(this.paused||this.stage!==0||!INGREDIENTS.includes(id)||this.ingredients.includes(id)||!Number.isFinite(amount)||amount<=0)return false;
      this.prep[id]=round(Math.min(1,this.prep[id]+Math.min(.5,amount)));
      if(this.prep[id]>=.9999){this.prep[id]=1;this.addIngredient(id);this.events.push('ingredient');}
      this.events.push('save');return true;
    }
    get shaped(){return this.design.recipe==='cake'?this.shape.fill>=1:this.shape.slots.every(n=>n>=1)&&(this.design.recipe!=='cookie'||this.shape.rolled>=1);}
    shapeTap(p){
      if(this.paused||this.stage!==2||this.baking||this.transition>0||p&&(!bowlPoint(p)))return false;
      if(this.design.recipe==='cookie'&&this.shape.rolled<1)this.shape.rolled=round(Math.min(1,this.shape.rolled+.25));
      else if(this.design.recipe==='cake')this.shape.fill=round(Math.min(1,this.shape.fill+.25));
      else{
        const i=p?TRAY.findIndex(q=>Math.hypot(q.x-p.x,(q.y-p.y)*1.3)<65):this.shape.slots.findIndex(n=>n<1);
        if(i<0||this.shape.slots[i]>=1)return false;this.shape.slots[i]=1;
      }
      this.events.push('save','shape');return true;
    }
    shapeStroke(a,b,seconds=0){
      if(this.paused||this.stage!==2||this.baking||this.transition>0||!Number.isFinite(seconds)||seconds<0||!crossesBowl(a,b)||!bowlPoint(b))return false;
      if(this.design.recipe==='cookie'&&this.shape.rolled<1){this.shape.rolled=round(Math.min(1,this.shape.rolled+Math.min(.16,Math.hypot(b.x-a.x,b.y-a.y)/550)));}
      else if(this.design.recipe==='cookie')return false;
      else if(this.design.recipe==='cake')this.shape.fill=round(Math.min(1,this.shape.fill+clamp(seconds,0,.05)*.85));
      else{const i=TRAY.findIndex(q=>Math.hypot(q.x-b.x,(q.y-b.y)*1.3)<65);if(i<0)return false;this.shape.slots[i]=round(Math.min(1,this.shape.slots[i]+clamp(seconds,0,.05)*1.2));}
      this.events.push('save');return true;
    }
    taste(){if(this.paused||this.view!=='served'||this.tasteTime>0)return false;this.tasteTime=1.8;this.events.push('taste');return true;}
    stir(a,b){
      if(this.paused||this.stage!==1||this.transition>0||!crossesBowl(a,b))return false;
      const distance=Math.hypot(b.x-a.x,b.y-a.y);if(distance<.5)return false;this.mix=round(clamp(this.mix+Math.min(.16,distance/2200),0,1));this.events.push('save');return true;
    }
    mixTap(){if(this.paused||this.stage!==1||this.transition>0)return false;this.mix=round(Math.min(1,this.mix+.2));this.events.push('save');return true;}
    next(){
      if(this.paused||this.transition>0||this.serving||this.view==='served')return false;
      if(this.stage===0){this.ingredients=INGREDIENTS.slice();this.prep={flour:1,egg:1,milk:1};this.stage=1;}
      else if(this.stage===1){this.mix=1;this.stage=2;}
      else if(this.stage===2){
        if(!this.baking){this.shape={rolled:1,slots:[1,1,1],fill:1};this.baking=true;this.bakeTime=0;}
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
    pipe(color,points){if(this.paused||this.stage!==3||(this.design.piping?.length||0)>=I.MAX_STROKES)return false;const lines=I.read([{color,points}]);if(!lines)return false;(this.design.piping||(this.design.piping=[])).push(lines[0]);this.events.push('save');return true;}
    undoPipe(){if(this.paused||this.stage!==3||!this.design.piping?.length)return false;this.design.piping.pop();if(!this.design.piping.length)delete this.design.piping;this.events.push('save');return true;}
    clearPipe(){if(this.paused||this.stage!==3||!this.design.piping?.length)return false;delete this.design.piping;this.events.push('save');return true;}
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
    get customized(){return this.design.frosting!==RECIPES[this.design.recipe].frosting||this.design.decs.length>0||!!this.design.piping?.length;}
    get matched(){const o=ORDERS[this.order];return this.design.recipe===o.recipe&&(this.design.frosting===o.frosting||this.design.decs.some(d=>d.kind===o.topping));}
    advance(seconds,reduced=false){
      if(this.paused||!Number.isFinite(seconds)||seconds<=0)return;
      const dt=Math.min(.05,seconds);this.time+=dt;this.transition=Math.max(0,this.transition-dt);
      this.tasteTime=Math.max(0,this.tasteTime-dt);
      if(this.baking){this.bakeTime+=dt;if(this.bakeTime>=(reduced?.3:5)-1e-8){this.baking=false;this.stage=3;this.transition=0;this.events.push('save','baked');}}
      if(this.serving){this.serveTime+=dt;if(this.serveTime>=(reduced?.2:.9)-1e-8){this.serving=false;this.view='served';if(!this.design.completed)this.events.push('first');this.design.completed=true;this.archive();this.events.push('served','save');}}
    }
    save(){return {version:1,serial:this.serial,mode:this.mode,order:this.order,stage:this.stage,view:this.view,
      ingredients:this.ingredients.slice(),mix:this.mix,design:clone(this.design),recent:this.recent.map(clone),prep:{...this.prep},shape:shapeData(this.shape)};}
  }
  const api={W,H,MAX_DECS,MAX_RECENT,RECIPES,FROSTINGS,TOPPINGS,INGREDIENTS,CUSTOMERS,ORDERS,STAGES,
    clamp,clone,decoration,design,read,bowlPoint,crossesBowl,point,onTreat,TRAY,Game};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.KittyBakeryModel=api;
})(typeof window!=='undefined'?window:globalThis);
