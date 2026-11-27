/* Practice rules and a small independent album. No Classic score migration. */
(function(root){'use strict';
const KEY='kittyarcade-kitty-claw-shelf-v1',TYPES=['yarn','mouse','fish','gold-yarn','gold-mouse','gold-fish'];
const NAMES=['Yarn ball','Little mouse','Fish friend','Golden yarn','Golden mouse','Golden fish'];
function read(raw){let data;const empty={version:1,toys:[]};if(raw===null)return {value:empty,writable:true};try{if(typeof raw!=='string'||raw.length>3000)throw Error();data=JSON.parse(raw);}catch{return {value:empty,writable:false};}if(data?.version!==1||!Array.isArray(data.toys))return {value:empty,writable:false};const toys=[];for(const type of TYPES){const t=data.toys.find(t=>t?.type===type);if(t&&/^#[0-9a-f]{6}$/i.test(t.color)&&Number.isInteger(t.count)&&t.count>0&&t.count<=999999)toys.push({type,color:t.color,count:t.count});}return {value:{version:1,toys},writable:true};}
function collect(book,prize){if(!TYPES.includes(prize?.type)||!/^#[0-9a-f]{6}$/i.test(prize.color))return false;const item=book.toys.find(t=>t.type===prize.type);if(item)item.count=Math.min(999999,item.count+1);else book.toys.push({type:prize.type,color:prize.color,count:1});return true;}
function target(prizes,x,y,reach){let found=null,best=Infinity;for(const p of prizes){const d=Math.hypot(p.x-x,p.y-y);if(d<reach+p.r&&d<best){best=d;found=p;}}return found;}
function aim(prizes,x,reach){let y=Infinity;for(const p of prizes){const dx=Math.abs(p.x-x),r=reach+p.r;if(dx>=r)continue;y=Math.min(y,Math.max(p.y-p.r+4,p.y-26-Math.sqrt(r*r-dx*dx)));}return Number.isFinite(y)?target(prizes,x,y+26,reach):null;}
function roll(prize,mode,x,y,random){if(!prize)return {ok:false,slip:false};if(mode==='practice')return {ok:true,slip:false};const easy=mode==='easy',close=1-Math.min(1,(Math.abs(prize.x-x)+Math.abs(prize.y-y)*.5)/(easy?48:36)),ok=random()<(easy?.72:.48)+close*.28;return {ok,slip:ok&&random()<(easy?.08:.22)};}
const api={KEY,TYPES,NAMES,read,collect,target,aim,roll};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.ClawPlush=api;
})(typeof window!=='undefined'?window:globalThis);
