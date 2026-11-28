/* A separate gift box. Copies never modify the active bake or its three treats. */
(function(root){
'use strict';const M=typeof module!=='undefined'&&module.exports?require('./model.js'):root.KittyBakeryModel;
const KEY='kittyarcade-kitty-bakery-giftbox-v1',LIMIT=40000,RIBBONS=['pink','purple','blue'];
const empty=()=>({version:1,slots:[null,null,null,null],ribbon:'pink',phase:'arrange'});
const copy=s=>({...s,slots:s.slots.map(d=>d?M.clone(d):null)});
function read(raw){if(raw===null)return {protected:false,value:empty()};try{if(typeof raw!=='string'||raw.length>LIMIT)throw Error();const s=JSON.parse(raw);if(!s||s.version!==1||Object.keys(s).some(k=>!['version','slots','ribbon','phase'].includes(k))||!Array.isArray(s.slots)||s.slots.length!==4||!RIBBONS.includes(s.ribbon)||!['arrange','packed','served'].includes(s.phase))throw Error();for(const d of s.slots)if(d!==null&&(!M.design(d)||Object.keys(d).some(k=>!['id','recipe','frosting','customer','completed','decs','piping'].includes(k))||d.decs.some(v=>Object.keys(v).some(k=>!['kind','u','v','angle','scale'].includes(k)))))throw Error();if(s.phase!=='arrange'&&!s.slots.some(Boolean))throw Error();return {protected:false,value:{...s,slots:s.slots.map(d=>d?M.design(d):null)}};}catch(e){return {protected:true,value:empty()};}}
class Box{
 constructor(value=empty()){this.value=copy(value);this.history=[];}
 edit(fn){const before=copy(this.value);if(!fn(this.value))return false;this.history.push(before);if(this.history.length>20)this.history.shift();return true;}
 place(index,design){const d=M.design(design);if(this.value.phase!=='arrange'||!Number.isInteger(index)||index<0||index>3||!d)return false;return this.edit(s=>{s.slots[index]=M.clone(d);return true;});}
 move(a,b){if(this.value.phase!=='arrange'||![a,b].every(i=>Number.isInteger(i)&&i>=0&&i<4)||a===b||!this.value.slots[a])return false;return this.edit(s=>{[s.slots[a],s.slots[b]]=[s.slots[b],s.slots[a]];return true;});}
 ribbon(id){if(!RIBBONS.includes(id)||this.value.ribbon===id||this.value.phase==='served')return false;return this.edit(s=>(s.ribbon=id,true));}
 pack(){if(this.value.phase!=='arrange'||!this.value.slots.some(Boolean))return false;return this.edit(s=>(s.phase='packed',true));}
 serve(){if(this.value.phase!=='packed')return false;return this.edit(s=>(s.phase='served',true));}
 unpack(){if(this.value.phase==='arrange')return false;return this.edit(s=>(s.phase='arrange',true));}
 undo(){if(!this.history.length)return false;this.value=this.history.pop();return true;}
 reset(){if(!this.value.slots.some(Boolean))return false;return this.edit(s=>{s.slots=[null,null,null,null];s.phase='arrange';return true;});}
 snapshot(){return copy(this.value);}
}
const api={KEY,LIMIT,RIBBONS,empty,copy,read,Box};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.BakeryGiftBox=api;
})(typeof window!=='undefined'?window:globalThis);
