const CACHE='kitty-racing-v11';
const ASSETS=['./','./index.html','./style.css','./racing-v2.css','./racing-v4.css','./racing-refresh.css','./icons.js','./preferences.js','./assets/beach-landscape.webp','./assets/desert-landscape.webp','./assets/meadow-landscape.webp','./app.js','./race.js','./render.js','./facts.js','./closet.js','./garage.js','./manifest.webmanifest','./assets/kitty-atlas-v2.png','./assets/kitty-celebrations-v4.png','./icons/icon-180.png','./icons/icon-192.png','./icons/icon-512.png','../assets/sfx.js','../assets/celebrate.js','../assets/kitty-ui.css','../assets/kitty-ui.js','../assets/stickers.js','../games.js'];
self.addEventListener('install',event=>{event.waitUntil((async()=>{const cache=await caches.open(CACHE);for(const asset of ASSETS){const url=new URL(asset,self.registration.scope),response=await fetch(url,{cache:'reload'});const canonicalIndex=asset==='./index.html'&&response.url===new URL('./',self.registration.scope).href;if(!response.ok||(response.redirected&&!canonicalIndex))throw new Error('Game asset unavailable');await cache.put(url,response);}await self.skipWaiting();})());});
self.addEventListener('activate',event=>{event.waitUntil((async()=>{
 await self.clients.claim();
 // Keep an open race running. The next deliberate navigation/reload reads the
 // new cache; forcing navigation during activation both interrupts play and
 // deadlocks if activation waits for the controlled navigation to finish.
 const keys=await caches.keys();await Promise.all(keys.filter(k=>k.startsWith('kitty-racing-')&&k!==CACHE).map(k=>caches.delete(k)));
 // An older open page enumerates/opens caches when it receives this message.
 // Announce after deletion so it cannot recreate an empty retired cache from
 // a stale list while cleanup is running.
 const clients=await self.clients.matchAll({type:'window'});
 for(const client of clients)client.postMessage('offline-ready');
})());});
self.addEventListener('fetch',event=>{if(event.request.method!=='GET'||new URL(event.request.url).origin!==self.location.origin)return;const path=new URL(event.request.url).pathname;if(!ASSETS.some(a=>new URL(a,self.registration.scope).pathname===path))return;event.respondWith((async()=>{const cache=await caches.open(CACHE);return await cache.match(event.request,{ignoreSearch:true})||fetch(event.request);})());});
