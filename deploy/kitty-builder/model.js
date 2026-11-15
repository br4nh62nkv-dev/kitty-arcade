/* Bounded construction geometry and deterministic toy physics. No DOM or storage access. */
(function (root) {
  'use strict';
  const W = 800, H = 480, GROUND = 400, GRID = 16, LIMIT = 40, STEP = 1 / 120;
  const TYPES = Object.freeze({
    block: {name:'Block', w:64, h:64, color:'#9461e8'},
    ramp: {name:'Ramp', w:128, h:64, color:'#ffb934'},
    bridge: {name:'Bridge', w:160, h:16, color:'#26beb7'},
    slide: {name:'Slide', w:128, h:96, color:'#fc729a'},
    trampoline: {name:'Trampoline', w:96, h:32, color:'#429cec'},
    ball: {name:'Ball', w:32, h:32, color:'#f59a37'}
  });
  const clone = value => JSON.parse(JSON.stringify(value));
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const snap = n => Math.round(n / GRID) * GRID;
  const dims = p => p && Object.hasOwn(TYPES,p.type) ? TYPES[p.type] : null;
  function surface(p, x) {
    const d = dims(p);
    if (!d || p.type === 'ball' || x < p.x - .01 || x > p.x + d.w + .01) return null;
    const u = clamp((x - p.x) / d.w, 0, 1);
    if (p.type === 'ramp') return p.y - d.h * (p.flip ? 1 - u : u);
    if (p.type === 'slide') return p.y - d.h * (p.flip ? u : 1 - u);
    if (p.type === 'trampoline') return p.y - 24;
    return p.y - d.h;
  }
  function polygons(p) {
    const d = dims(p), x = p.x, y = p.y, w = d.w, h = d.h;
    if (p.type === 'ball') return [];
    if (p.type === 'ramp') return [p.flip ? [[x,y-h],[x+w,y],[x,y]] : [[x,y],[x+w,y-h],[x+w,y]]];
    if (p.type === 'slide') {
      const a = surface(p,x), b = surface(p,x+w);
      return [[[x,a],[x+w,b],[x+w,b+8],[x,a+8]]];
    }
    const top = p.type === 'trampoline' ? y - 24 : y - h;
    return [[[x,top],[x+w,top],[x+w,top+(p.type === 'trampoline' ? 8 : h)],[x,top+(p.type === 'trampoline' ? 8 : h)]]];
  }
  function basicError(p, others) {
    const d = dims(p);
    if (!d || !Number.isFinite(p.x) || !Number.isFinite(p.y)) return 'Choose a playground piece.';
    if (p.x < 16 || p.x+d.w > W-16 || p.y > GROUND || p.y-d.h < 72) return 'Keep your piece inside the garden.';
    if (p.type === 'ball') return '';
    if (p.x < 80 && p.y > 320) return 'Leave the kitty gate on the left clear.';
    for (const q of others) {
      if (q.id === p.id || q.type === 'ball') continue;
      const e = dims(q);
      if (Math.min(p.x+d.w,q.x+e.w)-Math.max(p.x,q.x) > .5 &&
          Math.min(p.y,q.y)-Math.max(p.y-d.h,q.y-e.h) > .5) return 'Leave a little room between pieces.';
    }
    return '';
  }
  function footSupported(others, x, y) {
    if (Math.abs(y-GROUND) < .1) return true;
    return others.some(p => {
      if (!['block','ramp','bridge'].includes(p.type)) return false;
      const top = surface(p,x);
      return top !== null && top < p.y-4 && Math.abs(top-y) < .5;
    });
  }
  function supported(p, others) {
    if (p.type === 'ball') return true;
    const d = dims(p);
    return footSupported(others,p.x+4,p.y) && footSupported(others,p.x+d.w-4,p.y);
  }
  function layoutError(objects) {
    if (!Array.isArray(objects) || objects.length > LIMIT) return 'This garden is full. Try moving a piece.';
    const ids = new Set();
    for (const p of objects) {
      if (!p || !/^p[0-9]{1,9}$/.test(p.id) || ids.has(p.id)) return 'That piece could not be placed.';
      ids.add(p.id);
      const error = basicError(p,objects);
      if (error) return error;
    }
    // A piece must be supported by already grounded pieces. Mutual floating supports cannot pass.
    const remaining = objects.filter(p => p.type !== 'ball').slice().sort((a,b) => b.y-a.y);
    const accepted = [];
    for (let pass=0; remaining.length && pass<LIMIT; pass++) {
      let added = false;
      for (let i=remaining.length-1; i>=0; i--) {
        if (supported(remaining[i],accepted)) {accepted.push(remaining.splice(i,1)[0]); added=true;}
      }
      if (!added) break;
    }
    if (remaining.length) return remaining.some(p=>p.type==='bridge') ?
      'A bridge needs support under both ends.' : 'Put this piece on the ground or on sturdy blocks.';
    for (const ball of objects.filter(p=>p.type==='ball')) {
      const cx=ball.x+16, cy=ball.y-16;
      if (objects.some(p=>p.type!=='ball' && polygons(p).some(poly=>circleContact(cx,cy,15,poly)))) return 'Give the ball a little space.';
    }
    return '';
  }
  function starter() {
    return [
      {id:'p1',type:'ramp',x:96,y:400,flip:false},
      {id:'p2',type:'block',x:224,y:400,flip:false},
      {id:'p3',type:'block',x:416,y:400,flip:false},
      {id:'p4',type:'bridge',x:272,y:336,flip:false},
      {id:'p5',type:'slide',x:480,y:400,flip:false},
      {id:'p6',type:'trampoline',x:640,y:400,flip:false},
      {id:'p7',type:'ball',x:336,y:304,flip:false}
    ];
  }
  function readDesign(raw) {
    if (raw === null || raw === undefined) return {objects:starter(),status:'new',dropped:0};
    let data;
    try {if (typeof raw!=='string' || raw.length>65536) throw Error(); data=JSON.parse(raw);} catch(e) {return {objects:starter(),status:'invalid',dropped:0};}
    if (data && Number.isInteger(data.version) && data.version>1) return {objects:starter(),status:'future',dropped:0};
    if (!data || data.version!==1 || !Array.isArray(data.objects)) return {objects:starter(),status:'invalid',dropped:0};
    const accepted=[], ids=new Set();
    const candidates=data.objects.slice(0,LIMIT).filter(p=>p && Object.hasOwn(TYPES,p.type) && Number.isFinite(p.x) && Number.isFinite(p.y))
      .map((p,i)=>({id:/^p[0-9]{1,9}$/.test(p.id)?p.id:'p'+(i+1000),type:p.type,
        x:snap(clamp(p.x,16,W-dims(p).w-16)),y:snap(clamp(p.y,72+dims(p).h,GROUND)),flip:p.flip===true}))
      .sort((a,b)=>b.y-a.y || (a.type==='ball'?1:0)-(b.type==='ball'?1:0));
    // Revisit bridges after their supports, regardless of save ordering.
    let pending=candidates.slice();
    for (let pass=0; pass<LIMIT && pending.length; pass++) {
      const next=[];
      for (const p of pending) {
        if (ids.has(p.id)) continue;
        if (!layoutError(accepted.concat(p))) {accepted.push(p);ids.add(p.id);} else next.push(p);
      }
      if (next.length===pending.length) break;
      pending=next;
    }
    const dropped=data.objects.length-accepted.length;
    return {objects:accepted,status:dropped?'recovered':'loaded',dropped};
  }
  function magnet(p, objects) {
    let y=Math.min(GROUND,snap(p.y));
    let best=25;
    for (const q of objects) {
      if (q.id===p.id || !['block','bridge'].includes(q.type)) continue;
      const top=surface(q,p.x+4);
      if (top!==null && Math.abs(top-p.y)<best) {y=top;best=Math.abs(top-p.y);}
    }
    return {...p,x:snap(p.x),y};
  }
  class Editor {
    constructor(objects=starter()) {
      this.objects=clone(objects);this.past=[];this.future=[];
      this.nextId=1+Math.max(0,...objects.map(p=>Number(p.id.slice(1))||0));
    }
    freshId() {
      while(true){
        if(this.nextId>999999999)this.nextId=1;
        const id='p'+this.nextId++;
        if(!this.objects.some(p=>p.id===id))return id;
      }
    }
    change(next) {
      const error=layoutError(next);
      if (error) return error;
      if (JSON.stringify(next)===JSON.stringify(this.objects)) return '';
      this.past.push(clone(this.objects));if(this.past.length>40)this.past.shift();
      this.objects=clone(next);this.future=[];return '';
    }
    add(type,x,y,flip=false) {
      if (!Object.hasOwn(TYPES,type)) return {error:'Choose a piece.'};
      const p=magnet({id:this.freshId(),type,x,y,flip},this.objects);
      return {error:this.change(this.objects.concat(p)),id:p.id};
    }
    move(id,x,y) {
      const p=this.objects.find(p=>p.id===id);if(!p)return 'Choose a piece first.';
      const next=magnet({...p,x,y},this.objects);
      return this.change(this.objects.map(p=>p.id===id?next:p));
    }
    flip(id) {
      const p=this.objects.find(p=>p.id===id);
      if (!p || !['ramp','slide'].includes(p.type)) return 'Ramps and slides can face either way.';
      return this.change(this.objects.map(q=>q.id===id?{...q,flip:!q.flip}:q));
    }
    remove(id) {return this.change(this.objects.filter(p=>p.id!==id));}
    duplicate(id) {
      const p=this.objects.find(p=>p.id===id);if(!p)return {error:'Choose a piece first.'};
      const copyId=this.freshId();
      for (let distance=GRID;distance<W;distance+=GRID) {
        for (const dir of [1,-1]) {
          const copy=magnet({...p,id:copyId,x:p.x+distance*dir},this.objects);
          if (!layoutError(this.objects.concat(copy))) return {error:this.change(this.objects.concat(copy)),id:copy.id};
        }
      }
      return {error:'Make room for this copy, with support underneath.'};
    }
    undo() {if(!this.past.length)return false;this.future.push(clone(this.objects));this.objects=this.past.pop();return true;}
    redo() {if(!this.future.length)return false;this.past.push(clone(this.objects));this.objects=this.future.pop();return true;}
    save() {return {version:1,objects:clone(this.objects)};}
  }
  function circleContact(x,y,r,poly) {
    let inside=true,nearest=null,best=Infinity;
    let area=0;for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length];area+=a[0]*b[1]-b[0]*a[1];}
    const orientation=area>=0?1:-1;
    for (let i=0;i<poly.length;i++) {
      const a=poly[i],b=poly[(i+1)%poly.length],dx=b[0]-a[0],dy=b[1]-a[1],length=dx*dx+dy*dy;
      if (orientation*(dx*(y-a[1])-dy*(x-a[0]))<0) inside=false;
      const t=length?clamp(((x-a[0])*dx+(y-a[1])*dy)/length,0,1):0;
      const qx=a[0]+t*dx,qy=a[1]+t*dy,dist=(x-qx)**2+(y-qy)**2;
      if(dist<best){best=dist;nearest={x:qx,y:qy,nx:orientation*dy/Math.sqrt(length||1),ny:-orientation*dx/Math.sqrt(length||1)};}
    }
    const distance=Math.sqrt(best);
    if (!inside && distance>=r) return null;
    const sign=inside?-1:1;
    return {nx:distance>1e-8?(x-nearest.x)/distance*sign:nearest.nx,
      ny:distance>1e-8?(y-nearest.y)/distance*sign:nearest.ny,depth:inside?r+distance:r-distance};
  }
  class Simulation {
    constructor(objects) {
      this.design=clone(objects);this.pieces=this.design.filter(p=>p.type!=='ball');
      this.colliders=this.pieces.flatMap(piece=>polygons(piece).map(poly=>({piece,poly})));
      this.balls=this.design.filter(p=>p.type==='ball').map(p=>({id:p.id,x:p.x+16,y:p.y-16,vx:0,vy:0,r:16,angle:0,cooldown:0}));
      this.cats=[{id:'pip',name:'Pip',x:40,y:GROUND,dir:1,speed:58,personality:'adventurous',wait:0},
        {id:'mochi',name:'Mochi',x:72,y:GROUND,dir:1,speed:46,personality:'curious',wait:.65}]
        .map(c=>({...c,vx:0,vy:0,grounded:true,support:'ground',state:'walk',cooldown:0,inspect:0,seen:{},visits:0}));
      this.time=0;this.accumulator=0;this.paused=false;this.events=[];this.metrics={ramp:0,bridge:0,slide:0,bounce:0,nudge:0,celebrate:0};
    }
    emit(type,cat) {
      if (!Object.hasOwn(this.metrics,type)) return;
      this.metrics[type]++;
      if (!cat.seen[type]) {cat.seen[type]=true;if(this.events.length<20)this.events.push({type,cat:cat.id});}
    }
    drain() {const events=this.events;this.events=[];return events;}
    surfaces(x) {
      return [{id:'ground',type:'ground',y:GROUND,slope:0}].concat(this.pieces.map(p=>{
        const y=surface(p,x);if(y===null)return null;
        const d=dims(p),slope=p.type==='ramp'?(p.flip?1:-1)*d.h/d.w:p.type==='slide'?(p.flip?-1:1)*d.h/d.w:0;
        return {id:p.id,type:p.type,y,slope,piece:p};
      }).filter(Boolean));
    }
    enter(cat,s) {
      const changed=cat.support!==s.id;
      cat.support=s.id;cat.grounded=true;cat.y=s.y;cat.vy=0;
      if (s.type==='trampoline' && cat.cooldown<=0) {
        cat.vy=-340;cat.grounded=false;cat.cooldown=1.1;cat.state='bounce';this.emit('bounce',cat);return;
      }
      if (s.type==='slide') {cat.dir=s.slope>0?1:-1;cat.state='slide';if(changed)this.emit('slide',cat);}
      else {cat.state='walk';if(changed&&['ramp','bridge'].includes(s.type))this.emit(s.type,cat);}
    }
    wallAt(x,y) {
      return this.pieces.filter(p=>['block','ramp'].includes(p.type)).find(p=>{
        const top=surface(p,x);
        return top!==null && y>top+20 && y-36<p.y-2;
      });
    }
    stepCat(cat,dt) {
      cat.cooldown=Math.max(0,cat.cooldown-dt);cat.inspect=Math.max(0,cat.inspect-dt);
      if (cat.wait>0 && cat.grounded) {cat.wait=Math.max(0,cat.wait-dt);if(cat.state!=='dance')cat.state='idle';cat.vx=0;return;}
      const isSlide=cat.grounded && cat.state==='slide';
      cat.vx=cat.dir*(isSlide?138:cat.speed);
      let nx=cat.x+cat.vx*dt;
      if(nx<22||nx>W-22) {cat.dir*=-1;nx=clamp(nx,22,W-22);cat.wait=cat.personality==='curious'?.45:.15;}
      if(cat.grounded) {
        const candidates=this.surfaces(nx).filter(s=>s.y>=cat.y-18.01&&s.y<=cat.y+18.01);
        candidates.sort((a,b)=>a.y-b.y);
        const next=candidates[0];
        const wall=this.wallAt(nx+cat.dir*13,cat.y);
        if (wall) {
          const rise=cat.y-surface(wall,clamp(nx+cat.dir*13,wall.x,wall.x+dims(wall).w));
          if (rise<=44 && cat.cooldown<=0) {cat.vy=-248;cat.grounded=false;cat.state='hop';cat.cooldown=.7;}
          else {cat.dir*=-1;cat.wait=.25;cat.state='look';return;}
        } else if(next && !(next.slope*cat.dir<-.65)) {
          this.enter(cat,next);
        } else if(next && next.slope*cat.dir<-.65) {cat.dir*=-1;cat.wait=.25;return;}
        else {cat.grounded=false;cat.vy=0;cat.state='hop';}
        // Hop onto low one-way decks (trampolines and the raised end of a slide).
        if(cat.grounded && cat.cooldown<=0) {
          const ahead=this.surfaces(nx+cat.dir*15).filter(s=>s.id!==cat.support && cat.y-s.y>18 && cat.y-s.y<=44);
          if(ahead.length){cat.vy=-248;cat.grounded=false;cat.state='hop';cat.cooldown=.7;}
        }
      }
      if(!cat.grounded) {
        const oldY=cat.y;
        cat.vy=Math.min(420,cat.vy+600*dt);const ny=cat.y+cat.vy*dt;
        const land=this.surfaces(nx).filter(s=>cat.vy>=0 && oldY<=s.y+3 && ny>=s.y).sort((a,b)=>a.y-b.y)[0];
        if(land)this.enter(cat,land);else cat.y=ny;
        const wall=this.wallAt(nx+cat.dir*12,cat.y);
        if(wall) {nx=cat.x;cat.dir*=-1;cat.vx=cat.dir*cat.speed;cat.state='look';}
      }
      cat.x=clamp(nx,22,W-22);
      if(cat.y<56){cat.y=56;cat.vy=Math.max(0,cat.vy);}
      if(cat.y>GROUND){cat.y=GROUND;cat.grounded=true;cat.vy=0;cat.support='ground';}
      if(cat.x>748 && cat.grounded && cat.seen.slide && cat.seen.bounce && !cat.seen.celebrate){
        cat.state='dance';cat.wait=1.4;cat.dir=-1;this.emit('celebrate',cat);
      }
      // A periodic curious look is bounded and never stops a kitty permanently.
      const period=Math.floor(this.time/6);
      if(cat.personality==='curious' && cat.grounded && !isSlide && period>cat.visits){cat.visits=period;cat.wait=.6;}
      for(const ball of this.balls) {
        if(Math.abs(ball.x-(cat.x+cat.dir*17))<29 && Math.abs(ball.y-(cat.y-16))<27){
          ball.vx=cat.dir*Math.max(70,Math.abs(ball.vx));ball.vy=Math.min(ball.vy,-24);
          if(cat.inspect<=0){this.emit('nudge',cat);cat.inspect=3;if(cat.personality==='curious')cat.wait=.35;}
        }
      }
    }
    stepBall(ball,dt) {
      ball.cooldown=Math.max(0,ball.cooldown-dt);
      ball.vy=clamp(ball.vy+600*dt,-360,440);ball.vx=clamp(ball.vx,-220,220);
      ball.x+=ball.vx*dt;ball.y+=ball.vy*dt;ball.angle+=ball.vx*dt/ball.r;
      for(let pass=0;pass<3;pass++){
        for(const {piece:p,poly} of this.colliders){
          const hit=circleContact(ball.x,ball.y,ball.r,poly);if(!hit)continue;
          ball.x+=hit.nx*(hit.depth+.001);ball.y+=hit.ny*(hit.depth+.001);
          const incoming=ball.vx*hit.nx+ball.vy*hit.ny;
          if(incoming<0){const bounce=Math.abs(incoming)>45?.38:0;ball.vx-=(1+bounce)*incoming*hit.nx;ball.vy-=(1+bounce)*incoming*hit.ny;}
          if(p.type==='trampoline' && hit.ny<-.5 && ball.cooldown<=0){ball.vy=-300;ball.cooldown=.7;}
          if(hit.ny<-.5)ball.vx*=Math.pow(.995,dt*120);
        }
      }
      if(ball.y>GROUND-ball.r){ball.y=GROUND-ball.r;ball.vy=Math.abs(ball.vy)>45?-Math.abs(ball.vy)*.38:0;ball.vx*=Math.pow(.98,dt*60);}
      if(ball.x<16+ball.r){ball.x=16+ball.r;ball.vx=Math.abs(ball.vx)*.55;}
      if(ball.x>W-16-ball.r){ball.x=W-16-ball.r;ball.vx=-Math.abs(ball.vx)*.55;}
      if(ball.y<ball.r+32){ball.y=ball.r+32;ball.vy=Math.abs(ball.vy)*.3;}
    }
    step(dt) {
      this.time+=dt;
      for(const cat of this.cats)this.stepCat(cat,dt);
      for(const ball of this.balls)this.stepBall(ball,dt);
      for(let i=0;i<this.balls.length;i++)for(let j=i+1;j<this.balls.length;j++){
        const a=this.balls[i],b=this.balls[j],dx=b.x-a.x,dy=b.y-a.y,dist=Math.hypot(dx,dy),r=a.r+b.r;
        if(dist>=r)continue;
        const nx=dist>.001?dx/dist:1,ny=dist>.001?dy/dist:0,overlap=(r-dist)/2;
        a.x-=nx*overlap;a.y-=ny*overlap;b.x+=nx*overlap;b.y+=ny*overlap;
        const closing=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;
        if(closing<0){a.vx+=closing*nx*.65;a.vy+=closing*ny*.65;b.vx-=closing*nx*.65;b.vy-=closing*ny*.65;}
        for(const ball of [a,b]){ball.x=clamp(ball.x,32,W-32);ball.y=clamp(ball.y,48,GROUND-16);}
      }
    }
    advance(seconds) {
      if(this.paused || !Number.isFinite(seconds) || seconds<=0)return;
      this.accumulator+=Math.min(seconds,.1);
      while(this.accumulator>=STEP-1e-10){this.step(STEP);this.accumulator=Math.max(0,this.accumulator-STEP);}
    }
    snapshot() {return clone({time:this.time,cats:this.cats,balls:this.balls,metrics:this.metrics,paused:this.paused});}
  }
  const api={W,H,GROUND,GRID,LIMIT,STEP,TYPES,clone,clamp,snap,dims,surface,polygons,layoutError,starter,readDesign,magnet,Editor,Simulation,circleContact};
  if(typeof module!=='undefined' && module.exports)module.exports=api;
  else root.BuilderModel=api;
})(typeof window!=='undefined'?window:globalThis);
