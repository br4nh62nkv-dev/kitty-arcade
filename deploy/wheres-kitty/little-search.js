/* Focused views reuse the original illustrations, masks and cat identities. */
(function(root){
'use strict';
const KEY='kittyarcade-wheres-kitty-little-v1';
const CROPS=[
 {id:'treehouse',name:'Treehouse',source:0,crop:[20,70,400,530],cats:[0,1]},
 {id:'windows',name:'Windows',source:1,crop:[590,275,270,440],cats:[1,2]},
 {id:'boats',name:'Little boats',source:2,crop:[80,240,330,440],cats:[0,4]}
];
const empty=()=>Object.fromEntries(CROPS.map(v=>[v.id,[]]));
function read(raw){const out={protected:false,scenes:empty()};if(raw===null)return out;try{if(typeof raw!=='string'||raw.length>2000)throw Error();const d=JSON.parse(raw);if(!d||d.version!==1||Object.keys(d).some(k=>!['version','scenes'].includes(k))||!d.scenes||Array.isArray(d.scenes)||Object.keys(d.scenes).some(k=>!CROPS.some(v=>v.id===k)))throw Error();for(const v of CROPS){const a=d.scenes[v.id];if(!Array.isArray(a)||a.some(n=>!Number.isInteger(n)||n<0||n>=v.cats.length))throw Error();out.scenes[v.id]=Array.from(new Set(a));}return out;}catch(e){return {protected:true,scenes:empty()};}}
const api={KEY,CROPS,empty,read};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.LittleSearch=api;
})(typeof window!=='undefined'?window:globalThis);
