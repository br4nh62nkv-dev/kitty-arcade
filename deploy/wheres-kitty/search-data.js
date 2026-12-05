/* Where's Kitty picture data and saved progress (kittyarcade-wheres-kitty-v2).
   Scene art is 1920x1080. Each kitty has an exact pixel mask (value = kitty number)
   in art/<scene>-masks.png; x,y is a point well inside the kitty. Little looks are
   crops of the big pictures that show 3 kitties up close.
   Older records (kittyarcade-wheres-kitty-progress, kittyarcade-wheres-kitty-little-v1)
   belong to the retired pictures; they are never read, rewritten or cleared. */
(function(root){
'use strict';
var KEY='kittyarcade-wheres-kitty-v2',MAX=4000;
var PICTURES=[
 {id:'forest',name:'Forest Friends',art:'forest',w:1920,h:1080,cats:[{"label":"treehouse window","x":416,"y":236,"r":34,"bbox":[384,199,446,268]},{"label":"bridge","x":1129,"y":482,"r":34,"bbox":[1104,450,1165,518]},{"label":"tent","x":310,"y":756,"r":43,"bbox":[277,715,348,802]},{"label":"picnic basket","x":946,"y":835,"r":62,"bbox":[897,795,1022,877]},{"label":"stump","x":1359,"y":725,"r":58,"bbox":[1329,681,1397,797]},{"label":"ferns","x":1497,"y":418,"r":46,"bbox":[1440,366,1532,452]},{"label":"log pile","x":1766,"y":467,"r":53,"bbox":[1704,409,1811,503]},{"label":"apple wagon","x":1540,"y":897,"r":48,"bbox":[1497,853,1594,943]}]},
 {id:'town',name:'Market Street',art:'town',w:1920,h:1080,cats:[{"label":"upstairs window","x":599,"y":126,"r":36,"bbox":[565,89,632,161]},{"label":"awning","x":706,"y":274,"r":37,"bbox":[678,235,752,308]},{"label":"window flower box","x":285,"y":599,"r":29,"bbox":[256,570,314,623]},{"label":"fruit crates","x":866,"y":668,"r":28,"bbox":[841,634,893,691]},{"label":"fountain","x":1086,"y":776,"r":43,"bbox":[1044,719,1120,806]},{"label":"flower cart","x":1491,"y":597,"r":43,"bbox":[1453,538,1537,625]},{"label":"bench","x":1726,"y":783,"r":41,"bbox":[1693,747,1776,812]},{"label":"barrel","x":138,"y":780,"r":51,"bbox":[105,725,173,827]}]},
 {id:'beach',name:'Seaside Fun',art:'beach',w:1920,h:1080,cats:[{"label":"pier","x":131,"y":446,"r":42,"bbox":[105,385,163,470]},{"label":"sailboat","x":478,"y":460,"r":38,"bbox":[441,411,512,487]},{"label":"beach hut window","x":1561,"y":437,"r":30,"bbox":[1534,405,1594,460]},{"label":"dune grass","x":1783,"y":515,"r":52,"bbox":[1744,448,1822,553]},{"label":"rocks","x":1744,"y":719,"r":69,"bbox":[1692,625,1787,763]},{"label":"rowboat","x":519,"y":772,"r":62,"bbox":[477,717,602,805]},{"label":"sandcastle","x":1006,"y":694,"r":77,"bbox":[969,651,1059,805]},{"label":"picnic basket","x":1254,"y":775,"r":39,"bbox":[1218,733,1297,811]}]}
];
var LITTLE=[
 {id:'camp',name:'Treehouse Camp',source:0,crop:[0,190,1240,698],cats:[0,2,3]},
 {id:'stall',name:'Fruit Stall',source:1,crop:[40,440,1000,563],cats:[7,2,3]},
 {id:'boats',name:'Little Boats',source:2,crop:[0,330,900,506],cats:[0,1,5]}
];
/* One flat list: 0-2 big pictures, 3-5 little looks. Little cats keep their source mask id. */
var SCENES=PICTURES.map(function(p){return {id:p.id,name:p.name,art:p.art,w:p.w,h:p.h,little:false,source:-1,crop:null,cats:p.cats.map(function(c,i){return Object.assign({},c,{id:i+1});})};});
LITTLE.forEach(function(v){var src=SCENES[v.source],k=v.crop;SCENES.push({id:v.id,name:v.name,art:src.art,w:k[2],h:k[3],little:true,source:v.source,crop:k.slice(),cats:v.cats.map(function(i){var c=src.cats[i],b=c.bbox;return {id:c.id,label:c.label,r:c.r,x:c.x-k[0],y:c.y-k[1],bbox:[b[0]-k[0],b[1]-k[1],b[2]-k[0],b[3]-k[1]]};})});});
function empty(){var o={};SCENES.forEach(function(s){o[s.id]=[];});return o;}
/* Returns {protected,scenes}. Unknown, future or unreadable records are protected: play still works, nothing is written. */
function read(raw){
 var out={protected:false,scenes:empty()};
 if(raw===null||raw===undefined)return out;
 try{
  if(typeof raw!=='string'||raw.length>MAX)throw Error('size');
  var d=JSON.parse(raw);
  if(!d||typeof d!=='object'||Array.isArray(d)||d.version!==2||Object.keys(d).some(function(k){return k!=='version'&&k!=='scenes';})||!d.scenes||typeof d.scenes!=='object'||Array.isArray(d.scenes))throw Error('shape');
  Object.keys(d.scenes).forEach(function(k){if(!SCENES.some(function(s){return s.id===k;}))throw Error('scene');});
  SCENES.forEach(function(s){var a=d.scenes[s.id];if(a===undefined)return;if(!Array.isArray(a)||a.some(function(n){return !Number.isInteger(n)||n<0||n>=s.cats.length;}))throw Error('finds');out.scenes[s.id]=Array.from(new Set(a));});
  return out;
 }catch(e){return {protected:true,scenes:empty()};}
}
/* Merge this visit's finds into the latest stored record; `cleared` names a picture the player restarted. */
function merge(latest,found,cleared){
 var scenes={};SCENES.forEach(function(s,i){var a=latest.scenes[s.id].concat(found[i]||[]);scenes[s.id]=s.id===cleared?[]:Array.from(new Set(a)).filter(function(n){return n<s.cats.length;}).sort(function(a,b){return a-b;});});
 if(cleared){var i=SCENES.findIndex(function(s){return s.id===cleared;});if(i>=0)scenes[cleared]=(found[i]||[]).slice().sort(function(a,b){return a-b;});}
 return JSON.stringify({version:2,scenes:scenes});
}
function allBigDone(found){return PICTURES.every(function(p,i){return (found[i]||[]).length>=p.cats.length;});}
var api={KEY:KEY,MAX:MAX,PICTURES:PICTURES,LITTLE:LITTLE,SCENES:SCENES,empty:empty,read:read,merge:merge,allBigDone:allBigDone};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.WheresKittyData=api;
})(typeof window!=='undefined'?window:globalThis);
