'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../deploy/classic-pong/game.js'),'utf8');
function round(difficulty,previous=0,denied=false){
  let game,api,ball,hits=0;const storage={},writes=[],canvas={},events={};
  const key='kittyClassic_pong_rally_'+difficulty;if(previous)storage[key]=String(previous);
  const draw=new Proxy({arc:(x,y,r)=>{if(r===8)ball={x,y};}},{get:(o,k)=>k in o?o[k]:(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
  const math=Object.create(Math);math.random=()=>.5;
  vm.runInNewContext(source,{Math:math,localStorage:{getItem:k=>{if(denied)throw Error('denied');return storage[k]??null;},setItem:(k,v)=>{if(denied)throw Error('full');storage[k]=String(v);writes.push(k);}},window:{addEventListener:(k,f)=>events[k]=f},KRR:()=>{},KCat:()=>{},Arcade:function(options){game=options;api=this;Object.assign(this,{state:'play',keys:{},t:0,canvas:{addEventListener:(k,f)=>canvas[k]=f},sfx:n=>{if(n==='step')hits++;},add:()=>{},hud:()=>{},over:()=>{this.state='over';},pt:e=>e});}});
  game.reset(difficulty);canvas.pointerdown({x:180});
  let point=false;
  for(let frame=0;frame<2500;frame++){
    game.draw(draw);events.pointermove({x:hits>=1?(ball.x>=180?35:325):ball.x});api.t+=1/120;game.update(1/120);
    if(!denied&&hits>previous)assert.equal(Number(storage[key]),hits,'a new rally is saved immediately after its hit');
    if(/<b>0-1<\/b>/.test(game.info())){point=true;break;}
  }
  assert(point&&hits>=2,'the simulation played a genuine rally and lost a point');
  if(!denied){assert.equal(Number(storage[key]),Math.max(previous,hits));assert.equal(Object.keys(storage).length,1,'other difficulty and unrelated records are untouched');const before=writes.length;game.onOver();assert.equal(writes.length,before,'ending a round does not duplicate the record write');game.reset(difficulty);assert(game.extraOver().includes('<b>'+Math.max(previous,hits)+'</b>'),'a fresh round restores the saved rally');}
}
for(const difficulty of ['easy','hard']){round(difficulty);round(difficulty,37);round(difficulty,0,true);console.log('OK '+difficulty+': immediate save, retained record, new round, denied storage');}
console.log('6 rally scenarios passed');
