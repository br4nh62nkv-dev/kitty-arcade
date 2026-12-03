const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../deploy/kitty-racing/sw.js'),'utf8');
const scope='https://arcade.test/kitty-racing/';
async function install(mode){
 const handlers={},stored=new Map(),legacy=new Map([['saved-cache','keep']]);let waiting=false,promise;
 const worker={registration:{scope},addEventListener(type,handler){handlers[type]=handler;},async skipWaiting(){waiting=true;}};
 vm.runInNewContext(source,{URL,self:worker,caches:{async open(){return {async put(url,response){stored.set(String(url),response);}};}},async fetch(url){
  const u=String(url);let target=u,redirected=false,ok=true;
  if(mode==='canonical'&&u===scope+'index.html'){target=scope;redirected=true;}
  if(mode==='wrong-page'&&u===scope+'index.html'){target='https://arcade.test/about/';redirected=true;}
  if(mode==='external'&&u===scope+'index.html'){target='https://other.test/kitty-racing/';redirected=true;}
  if(mode==='script'&&u===scope+'app.js'){target=scope;redirected=true;}
  if(mode==='image'&&u.endsWith('beach-landscape.webp')){target=scope;redirected=true;}
  if(mode==='failed'&&u===scope+'index.html'){target=scope;redirected=true;ok=false;}
  return {ok,redirected,url:target};
 }});
 handlers.install({waitUntil(p){promise=p;}});
 let error;try{await promise;}catch(e){error=e;}
 return {stored,waiting,error,legacy};
}
(async()=>{
 let count=0;
 for(const mode of ['direct','canonical']){
  const r=await install(mode);assert.equal(r.error,undefined);assert.equal(r.waiting,true);assert.equal(r.stored.size,29);assert(r.stored.has(scope+'index.html'));assert(r.stored.has(scope));assert.equal(r.legacy.get('saved-cache'),'keep');
  console.log('PASS complete cache installation: '+mode);count++;
 }
 for(const mode of ['wrong-page','external','script','image','failed']){
  const r=await install(mode);assert(r.error);assert.equal(r.error.message,'Game asset unavailable');assert.equal(r.waiting,false);assert.equal(r.legacy.get('saved-cache'),'keep');
  console.log('PASS reject invalid installation without replacing active worker: '+mode);count++;
 }
 console.log(`${count}/${count} cache redirect scenarios passed`);
})().catch(e=>{console.error(e);process.exitCode=1;});
