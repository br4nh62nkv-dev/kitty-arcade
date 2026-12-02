// New course choices live separately from the established garage record.
export const ROUTE_KEY='kittyarcade-kitty-racing-route-v1';
const object=value=>value!==null&&typeof value==='object'&&!Array.isArray(value);
export function readRoutes(storage){
 const result={version:1,ride:'adventure',route:'classic',writable:true};
 try{const raw=storage.getItem(ROUTE_KEY);if(raw===null)return result;if(raw.length>512)return {...result,writable:false};const data=JSON.parse(raw);if(!object(data)||data.version!==1)return {...result,writable:false};if(['adventure','little'].includes(data.ride))result.ride=data.ride;if(['classic','scenic'].includes(data.route))result.route=data.route;}catch{return {...result,writable:false};}
 return result;
}
export function saveRoutes(storage,choices){
 if(!choices.writable)return false;
 try{const current=readRoutes(storage);if(!current.writable)return false;storage.setItem(ROUTE_KEY,JSON.stringify({version:1,ride:choices.ride==='little'?'little':'adventure',route:choices.route==='scenic'?'scenic':'classic'}));return true;}catch{return false;}
}
export function readProgress(storage){
 try{const raw=storage.getItem('kitty-racing');if(raw===null)return {data:{},writable:true};if(raw.length>200000)return {data:{},writable:false};const data=JSON.parse(raw);if(!object(data))return {data:{},writable:false};const g=data.garage,version=g?.version;return {data,writable:!(g!=null&&!object(g)||version!==undefined&&(!Number.isInteger(version)||version<1||version>4))};}catch{return {data:{},writable:false};}
}
export function saveProgress(storage,session,values){
 if(!session.writable)return false;
 try{
  // Recheck before writing so a newer reader's record is never downgraded.
  const current=readProgress(storage);if(!current.writable)return false;
  const old=current.data,prior=object(old.garage)?old.garage:{},g=values.garage;
  const upgrades={...(object(prior.upgrades)?prior.upgrades:{})};
  for(const [id,parts] of Object.entries(g.upgrades))upgrades[id]={...(object(upgrades[id])?upgrades[id]:{}),...parts};
  const ids=(old,known)=>[...new Set([...(Array.isArray(old)?old.filter(id=>typeof id==='string'&&id.length<=64):[]),...known])];
  const pending=g.pending.map(ticket=>({...((Array.isArray(prior.pending)?prior.pending:[]).find(p=>p?.carId===ticket.carId&&p?.number===ticket.number)??{}),...ticket}));
  const garage={...prior,...g,owned:ids(prior.owned,g.owned),cosmetics:ids(prior.cosmetics,g.cosmetics),pending,upgrades,outfit:{...(object(prior.outfit)?prior.outfit:{}),...g.outfit}};
  storage.setItem('kitty-racing',JSON.stringify({...old,...values,outfit:{...(object(old.outfit)?old.outfit:{}),...values.outfit},garage}));return true;
 }catch{return false;}
}
