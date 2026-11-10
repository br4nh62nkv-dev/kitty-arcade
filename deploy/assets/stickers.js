/* Local sticker book. Play is never locked behind stickers. */
(function(){
'use strict';
var KEY='kittyarcade-stickers';
var CATALOG=[
  {id:'color-first-save',game:'color',title:'First Picture',hint:'Save a coloring page'},
  {id:'color-finish',game:'color',title:'Color Star',hint:'Finish a coloring page'},
  {id:'racing-first-finish',game:'racing',title:'First Finish',hint:'Finish a race'},
  {id:'racing-new-best',game:'racing',title:'Speed Star',hint:'Set a new racing best'},
  {id:'maze-first-win',game:'maze',title:'Fish Finder',hint:'Find the fish'},
  {id:'maze-new-best',game:'maze',title:'Shortest Path',hint:'Set a new best steps'},
  {id:'catch-goal',game:'catch',title:'Twenty Fish',hint:'Catch 20 fish'},
  {id:'catch-timed',game:'catch',title:'Quick Paws',hint:'Finish a 60-second game'},
  {id:'memory-first-win',game:'memory',title:'All Matched',hint:'Finish a memory game'},
  {id:'memory-new-best',game:'memory',title:'Sharp Memory',hint:'Set a new fewest-moves best'},
  {id:'dressup-show',game:'dressup',title:'Show Off',hint:'Show off an outfit'},
  {id:'dressup-save',game:'dressup',title:'Portrait',hint:'Save a picture of your kitty'},
  {id:'feed-first-win',game:'feed',title:'Full Belly',hint:'Feed 5 good foods'},
  {id:'feed-perfect',game:'feed',title:'Picky Pal',hint:'Win with no wrong foods'},
  {id:'wheres-scene',game:'wheres',title:'Found You',hint:'Finish a scene'},
  {id:'wheres-all',game:'wheres',title:'All Found',hint:'Finish every scene'},
  {id:'yarn-first',game:'yarn',title:'Yarn Champ',hint:'Play Yarn Breaker'},
  {id:'yarn-best',game:'yarn',title:'Brick Breaker',hint:'Set a new Yarn best'},
  {id:'pong-first',game:'pong',title:'Rally Start',hint:'Play Paw Pong'},
  {id:'pong-best',game:'pong',title:'Long Rally',hint:'Set a new longest rally'},
  {id:'blocks-first',game:'blocks',title:'Stack Star',hint:'Play Kitty Blocks'},
  {id:'blocks-best',game:'blocks',title:'High Stack',hint:'Set a new Blocks best'},
  {id:'invaders-first',game:'invaders',title:'Kitchen Guard',hint:'Play Kitty Invaders'},
  {id:'invaders-best',game:'invaders',title:'Mouse Hero',hint:'Set a new Invaders best'},
  {id:'mazecat-first',game:'mazecat',title:'Treat Hunter',hint:'Play Maze Cat'},
  {id:'mazecat-best',game:'mazecat',title:'Maze Master',hint:'Set a new Maze Cat best'}
];
function load(){
  try{var raw=JSON.parse(localStorage.getItem(KEY));return raw&&typeof raw==='object'?raw:{};}
  catch(e){return {};}
}
function save(data){try{localStorage.setItem(KEY,JSON.stringify(data));}catch(e){}}
function art(id, size){
  size=size||40;
  var pal={
    color:['#f7c14b','#fff6c8'],racing:['#3d8fd9','#d6f0ff'],maze:['#7357ec','#ebe4ff'],
    catch:['#2aa3c7','#d8f6ff'],memory:['#e07a2f','#ffe3c4'],dressup:['#e84393','#ffd6ea'],
    feed:['#00b894','#d4f8e8'],wheres:['#5b8def','#dce8ff'],yarn:['#ff6f9c','#ffd6e5'],
    pong:['#2f8f6a','#d4f5e6'],blocks:['#6f5bd6','#e8e0ff'],invaders:['#3b2f7a','#ddd6ff'],
    mazecat:['#6f5bd6','#f0e9ff']
  };
  var item=null;
  for(var i=0;i<CATALOG.length;i++)if(CATALOG[i].id===id)item=CATALOG[i];
  var c=(item&&pal[item.game])||['#7357ec','#ebe4ff'];
  return '<svg class="sticker-svg" viewBox="0 0 64 64" width="'+size+'" height="'+size+'" aria-hidden="true"><defs><filter id="s'+id.replace(/[^a-z]/g,'')+'"><feDropShadow dx="0" dy="1" stdDeviation="1" flood-color="#000" flood-opacity=".18"/></filter></defs><g filter="url(#s'+id.replace(/[^a-z]/g,'')+')"><circle cx="32" cy="32" r="26" fill="'+c[1]+'" stroke="'+c[0]+'" stroke-width="4"/><circle cx="32" cy="32" r="20" fill="'+c[0]+'" opacity=".18"/></g>'
    +'<path d="M22 38c0-8 4.5-14 10-14s10 6 10 14" fill="'+c[0]+'"/>'
    +'<circle cx="26" cy="26" r="5" fill="'+c[0]+'"/><circle cx="38" cy="26" r="5" fill="'+c[0]+'"/>'
    +'<circle cx="24.8" cy="24.8" r="1.6" fill="#fff"/><circle cx="36.8" cy="24.8" r="1.6" fill="#fff"/>'
    +'<path d="M32 36c-2 0-3 1.4-3 2.4 0 1.4 1.4 2 3 2s3-.6 3-2c0-1-1-2.4-3-2.4z" fill="#ff7aa2"/></svg>';
}
function award(id, meta){
  if(!id)return false;
  var item=null;
  for(var i=0;i<CATALOG.length;i++)if(CATALOG[i].id===id)item=CATALOG[i];
  if(!item)return false;
  var data=load();
  if(data[id])return false;
  data[id]={at:Date.now(),title:item.title};
  save(data);
  var html=art(id,36)+'<span><b>New sticker!</b> '+item.title+'</span>';
  if(window.KittyUI&&KittyUI.toast)KittyUI.toast(html);
  else if(window.KittySFX)try{KittySFX.play('sparkle');}catch(e){}
  if(window.KittySFX)try{KittySFX.play('sparkle');}catch(e){}
  if(typeof window.dispatchEvent==='function')try{window.dispatchEvent(new CustomEvent('kitty-sticker',{detail:{id:id}}));}catch(e){}
  return true;
}
function owned(){return load();}
function has(id){return !!load()[id];}
function renderBook(root){
  if(!root)return;
  var data=load();
  root.innerHTML='';
  var got=0;
  CATALOG.forEach(function(item){
    var on=!!data[item.id];
    if(on)got++;
    var el=document.createElement('div');
    el.className='sticker-slot'+(on?' got':'');
    el.innerHTML=(on?art(item.id,56):'<span class="sticker-empty" aria-hidden="true"></span>')
      +'<span class="sticker-name">'+(on?item.title:'???')+'</span>';
    el.title=on?item.title:item.hint;
    root.appendChild(el);
  });
  return {got:got,total:CATALOG.length};
}
window.KittyStickers={
  KEY:KEY,CATALOG:CATALOG,award:award,has:has,owned:owned,art:art,renderBook:renderBook,load:load
};
})();
