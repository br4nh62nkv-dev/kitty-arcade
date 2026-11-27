import {CARS,clamp} from './race.js';
import {REWARDS} from './closet.js';
export const PARTS=[
 {id:'engine',name:'Faster engine',icon:'🚀',description:'More top speed'},
 {id:'tires',name:'Better tires',icon:'🛞',description:'More grip and easier steering'},
 {id:'weight',name:'Lighter body',icon:'🪶',description:'A quicker start'},
 {id:'spoiler',name:'New spoiler',icon:'🏎️',description:'Steadier steering'}
];
const count=n=>Number.isFinite(Number(n))?Math.max(0,Math.floor(Number(n))):0;
export function loadGarage(saved={}){
 // A damaged optional field must not prevent a child from starting a race.
 if(!saved||typeof saved!=='object'||Array.isArray(saved))saved={};
 const raw=saved.garage;if(raw&&typeof raw==='object'&&!Array.isArray(raw))saved={...saved,garage:{...raw,owned:Array.isArray(raw.owned)?raw.owned:[],cosmetics:Array.isArray(raw.cosmetics)?raw.cosmetics:[],upgrades:raw.upgrades&&typeof raw.upgrades==='object'?raw.upgrades:{}}};else saved={...saved,garage:null};
 const old=saved.garage,g={version:4,completed:count(old?.completed??saved.races),owned:['starter'],selected:'starter',upgrades:{},cosmetics:[],outfit:{hat:'none',paint:'none',wheels:'none'},pending:[]};
 if(old){g.owned=CARS.filter(c=>c.id==='starter'||old.owned?.includes(c.id)).map(c=>c.id);g.selected=g.owned.includes(old.selected)?old.selected:'starter';g.cosmetics=REWARDS.filter(r=>old.cosmetics?.includes(r.id)).map(r=>r.id);g.pending=Array.isArray(old.pending)?old.pending.filter(p=>p&&g.owned.includes(p.carId)&&Number.isInteger(p.number)&&p.number>0&&p.number<=g.completed).map(p=>({carId:p.carId,number:p.number})):[];}
 else { // Keep v3 outfits already earned; begin the new three-race cycle on the next race.
  g.cosmetics=REWARDS.filter(r=>r.legacyAfter<=g.completed).map(r=>r.id);
 }
 for(const id of g.owned)g.upgrades[id]=Object.fromEntries(PARTS.map(p=>[p.id,clamp(count(old?.upgrades?.[id]?.[p.id]),0,3)]));
 const outfit=old?.outfit??saved.outfit;for(const type of ['hat','paint','wheels'])if(REWARDS.some(r=>r.type===type&&r.id===outfit?.[type]&&g.cosmetics.includes(r.id)))g.outfit[type]=outfit[type];
 // Older race totals are preserved, but don't create a backlog of reward shakes.
 g.cycle=count(old?.cycle??0)%3;return g;
}
export function garageCar(g,id=g.selected){
 const base=CARS.find(c=>c.id===id&&g.owned.includes(id))??CARS[0],u=g.upgrades[base.id]??{};
 return {...base,top:base.top+(u.engine??0)*7,accel:base.accel+(u.weight??0)*8,grip:Math.min(.99,base.grip+(u.tires??0)*.04),handling:base.handling+(u.tires??0)*.04+(u.spoiler??0)*.1,upgrades:{...u}};
}
export function finishRace(g,carId){
 g.completed++;g.cycle++;if(g.cycle===3){g.cycle=0;const ticket={carId:g.owned.includes(carId)?carId:g.selected,number:g.completed};g.pending.push(ticket);return ticket;}return null;
}
export function claimReward(g,random=Math.random){
 if(!g.pending.length)return null;const ticket=g.pending[0],cars=CARS.filter(c=>!g.owned.includes(c.id)),cosmetics=REWARDS.filter(r=>!g.cosmetics.includes(r.id)),parts=PARTS.filter(p=>(g.upgrades[ticket.carId]?.[p.id]??0)<3);
 const pools=[];if(cars.length)pools.push({type:'car',items:cars,weight:30});if(cosmetics.length)pools.push({type:'cosmetic',items:cosmetics,weight:35});if(parts.length)pools.push({type:'upgrade',items:parts,weight:35});
 if(!pools.length){g.pending.shift();return {type:'complete',icon:'🏆',name:'Super garage!',description:'You have every car and style, and this car is fully upgraded. Try another car to earn its upgrades!'};}
 // A first shake discovers a random new car. Later shakes mix cosmetics, cars, and parts.
 let pool;if(g.owned.length===1&&cars.length)pool=pools.find(p=>p.type==='car');else {let n=clamp(random(),0,.999999)*pools.reduce((s,p)=>s+p.weight,0);pool=pools.find(p=>(n-=p.weight)<0)??pools.at(-1);}
 const item=pool.items[Math.floor(clamp(random(),0,.999999)*pool.items.length)];let result;
 if(pool.type==='car'){g.owned.push(item.id);g.upgrades[item.id]=Object.fromEntries(PARTS.map(p=>[p.id,0]));result={type:'car',carId:item.id,icon:'🏎️',name:item.name,description:'A new car for every kitty! Choose it in your garage.'};}
 if(pool.type==='cosmetic'){g.cosmetics.push(item.id);result={type:'cosmetic',id:item.id,icon:item.icon,name:item.name,description:'A new look! Try it on in the shared garage.'};}
 if(pool.type==='upgrade'){g.upgrades[ticket.carId][item.id]++;const car=CARS.find(c=>c.id===ticket.carId);result={type:'upgrade',carId:ticket.carId,id:item.id,icon:item.icon,name:item.name,description:`${car.name}: ${item.description.toLowerCase()}! Permanent level ${g.upgrades[ticket.carId][item.id]} of 3.`};}
 g.pending.shift();return result;
}
