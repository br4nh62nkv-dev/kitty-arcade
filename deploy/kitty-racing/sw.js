const CACHE='kitty-racing-v5';
const ASSETS=['./','./index.html','./style.css','./racing-v2.css','./racing-v4.css','./app.js','./race.js','./render.js','./facts.js','./closet.js','./garage.js','./manifest.webmanifest','./assets/kitty-atlas-v2.png','./assets/kitty-celebrations-v4.png','./icons/icon-180.png','./icons/icon-192.png','./icons/icon-512.png','../assets/sfx.js','../assets/celebrate.js'];
const currentClients=new Set();
self.addEventListener('message',event=>{if(event.data?.type==='client-version'&&event.data.version===5&&event.source?.id)currentClients.add(event.source.id);});
self.addEventListener('install',event=>{event.waitUntil((async()=>{const cache=await caches.open(CACHE);for(const asset of ASSETS){const url=new URL(asset,self.registration.scope),response=await fetch(url,{cache:'reload'});if(!response.ok||response.redirected)throw new Error('Game asset unavailable');await cache.put(url,response);}await self.skipWaiting();})());});
self.addEventListener('activate',event=>{event.waitUntil((async()=>{
 await self.clients.claim();const clients=await self.clients.matchAll({type:'window'});
 for(const client of clients){client.postMessage('offline-ready');client.postMessage('check-client-version');}
 await new Promise(resolve=>setTimeout(resolve,750));
 for(const client of clients)if(!currentClients.has(client.id)){try{await client.navigate(client.url);}catch{}}
 const keys=await caches.keys();await Promise.all(keys.filter(k=>k.startsWith('kitty-racing-')&&k!==CACHE).map(k=>caches.delete(k)));
})());});
self.addEventListener('fetch',event=>{if(event.request.method!=='GET'||new URL(event.request.url).origin!==self.location.origin)return;const path=new URL(event.request.url).pathname;if(!ASSETS.some(a=>new URL(a,self.registration.scope).pathname===path))return;event.respondWith((async()=>{const cache=await caches.open(CACHE);return await cache.match(event.request,{ignoreSearch:true})||fetch(event.request);})());});
