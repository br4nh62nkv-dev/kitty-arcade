// Where's Kitty saved-progress model (kittyarcade-wheres-kitty-v2).
const D=require('../deploy/wheres-kitty/search-data.js');let n=0;
function ok(name,cond){n++;if(!cond){console.error('FAIL '+name);process.exit(1);}console.log('OK '+name);}
const ids=D.SCENES.map(s=>s.id);
ok('six pictures: three big, three little looks',ids.join()==='forest,town,beach,camp,stall,boats');
ok('big pictures are 16:9 with 8 kitties each',D.PICTURES.every(p=>p.w===1920&&p.h===1080&&p.cats.length===8));
ok('little looks have 3 kitties each, inside their crop',D.SCENES.slice(3).every(s=>s.cats.length===3&&s.cats.every(c=>c.bbox[0]>=0&&c.bbox[1]>=0&&c.bbox[2]<=s.w&&c.bbox[3]<=s.h)));
ok('kitty points sit inside their boxes',D.SCENES.every(s=>s.cats.every(c=>c.x>=c.bbox[0]&&c.x<=c.bbox[2]&&c.y>=c.bbox[1]&&c.y<=c.bbox[3])));
ok('little-look kitties keep their picture mask ids',D.SCENES.slice(3).every(s=>s.cats.every(c=>D.SCENES[s.source].cats[c.id-1].label===c.label)));
ok('key is the new v2 key',D.KEY==='kittyarcade-wheres-kitty-v2');
const fresh=D.read(null);ok('missing record starts empty and writable',!fresh.protected&&ids.every(k=>Array.isArray(fresh.scenes[k])&&!fresh.scenes[k].length));
const good=D.read(JSON.stringify({version:2,scenes:{forest:[0,3,3],camp:[2]}}));
ok('valid record reads, de-duplicates, fills missing pictures',!good.protected&&good.scenes.forest.join()==='0,3'&&good.scenes.camp.join()==='2'&&good.scenes.town.length===0);
for(const [name,raw] of [['future version','{"version":3,"scenes":{}}'],['old v1 shape','[[0,2],[1],[]]'],['unknown picture','{"version":2,"scenes":{"moon":[]}}'],['out-of-range find','{"version":2,"scenes":{"forest":[8]}}'],['non-integer','{"version":2,"scenes":{"forest":["1"]}}'],['extra field','{"version":2,"scenes":{},"x":1}'],['unreadable','{oops'],['oversized','{"version":2,"scenes":{"forest":['+'0,'.repeat(3000)+'0]}}']])
 ok(name+' is protected, never overwritten',D.read(raw).protected===true);
const found=ids.map(()=>[]);found[0]=[1,2];found[3]=[0];
let merged=JSON.parse(D.merge(D.read(JSON.stringify({version:2,scenes:{forest:[5],town:[7]}})),found,null));
ok('merge keeps other-tab finds and adds this visit',merged.version===2&&merged.scenes.forest.join()==='1,2,5'&&merged.scenes.town.join()==='7'&&merged.scenes.camp.join()==='0');
found[0]=[];merged=JSON.parse(D.merge(D.read(JSON.stringify({version:2,scenes:{forest:[5],town:[7]}})),found,'forest'));
ok('restart clears only the chosen picture',merged.scenes.forest.length===0&&merged.scenes.town.join()==='7');
ok('merged record reads back cleanly',!D.read(JSON.stringify(merged)).protected);
const all=ids.map((k,i)=>D.SCENES[i].cats.map((_,j)=>j));ok('all-pictures sticker needs the three big pictures',D.allBigDone(all)&&!D.allBigDone(all.map((a,i)=>i===2?[]:a))&&D.allBigDone(all.map((a,i)=>i>2?[]:a)));
console.log(n+'/'+n+" Where's Kitty model checks passed");
