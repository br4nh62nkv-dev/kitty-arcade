/* Device-local recent picks and a registry-driven, children-only game chooser. */
(function(root,factory){
  if(typeof module==='object'&&module.exports)module.exports=factory();
  else root.KittyDiscoveryModel=factory();
})(typeof window!=='undefined'?window:this,function(){
  'use strict';
  const KEY='kittyarcade-recent-games-v1',LIMIT=12,MAX_BYTES=2048;
  const validId=id=>typeof id==='string'&&/^[a-z0-9][a-z0-9-]{0,63}$/.test(id);
  function decode(raw){
    if(raw==null)return {ids:[],writable:true};
    try{
      if(typeof raw!=='string'||raw.length>MAX_BYTES)throw Error('size');
      const value=JSON.parse(raw);
      if(!value||value.version!==1||!Array.isArray(value.ids)||value.ids.length>LIMIT||Object.keys(value).some(k=>k!=='version'&&k!=='ids')||!value.ids.every(validId))throw Error('schema');
      return {ids:[...new Set(value.ids)],writable:true};
    }catch(e){return {ids:[],writable:false};}
  }
  function recentStore(storage){
    let memory=[],persistent=true,writable=true,volatile=false,lastRaw;
    function read(){
      try{
        const raw=storage.getItem(KEY);
        if(volatile&&raw===lastRaw)return memory.slice();
        const value=decode(raw);lastRaw=raw;writable=value.writable;
        if(writable){memory=value.ids;persistent=true;volatile=false;return memory.slice();}
        persistent=false;volatile=true;
      }catch(e){persistent=false;writable=false;volatile=true;}
      return memory.slice();
    }
    function remember(id){
      if(!validId(id))return read();
      const ids=read();memory=[id,...ids.filter(v=>v!==id)].slice(0,LIMIT);
      if(writable)try{lastRaw=JSON.stringify({version:1,ids:memory});storage.setItem(KEY,lastRaw);persistent=true;volatile=false;}catch(e){persistent=false;volatile=true;try{lastRaw=storage.getItem(KEY);}catch(ignore){}}
      else volatile=true;
      return memory.slice();
    }
    function clear(){
      read();memory=[];
      if(writable)try{storage.removeItem(KEY);lastRaw=null;persistent=true;volatile=false;}catch(e){persistent=false;volatile=true;}
      else volatile=true;
    }
    read();
    return {read,remember,clear,isPersistent:()=>persistent};
  }
  function category(g){return g.category||g.cat;}
  function pool(games,topic){return games.filter(g=>validId(g.id)&&['create','puzzles','action'].includes(category(g))&&(topic==='all'||category(g)===topic));}
  function picker(games,getRecent,random=Math.random){
    let topic='',bag=[],last='';
    function shuffle(items){
      const a=items.slice();
      for(let i=a.length-1;i>0;i--){const n=Number(random());const j=Math.floor((Number.isFinite(n)?Math.max(0,Math.min(n,1-Number.EPSILON)):0)*(i+1));[a[i],a[j]]=[a[j],a[i]];}
      return a;
    }
    function next(want='all'){
      if(!['all','create','puzzles','action'].includes(want))want='all';
      const choices=pool(games,want);
      if(!choices.length){topic=want;bag=[];return null;}
      if(want!==topic||!bag.length){
        topic=want;const recent=getRecent();
        bag=shuffle(choices.filter(g=>!recent.includes(g.id))).concat(shuffle(choices.filter(g=>recent.includes(g.id))));
        if(bag.length>1&&bag[0].id===last){const j=bag.findIndex(g=>g.id!==last);[bag[0],bag[j]]=[bag[j],bag[0]];}
      }
      const game=bag.shift();last=game.id;return game;
    }
    return {next,count:topic=>pool(games,topic).length};
  }
  return {KEY,LIMIT,decode,recentStore,picker,pool};
});
