const CACHE='ascend-v3.60';
const ASSETS=['./','./index.html','./manifest.json','./icon.svg'];
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(CACHE);
 await Promise.all(ASSETS.map(async x=>{try{const req=new Request(new URL(x,self.registration.scope),{cache:'reload'});const res=await fetch(req);if(res.ok)await c.put(req,res);}catch(err){}}));
 await self.skipWaiting();
})()));
self.addEventListener('message',e=>{if(e.data&&e.data.type==='SKIP_WAITING')self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
 const req=e.request,url=new URL(req.url),root=new URL(self.registration.scope).pathname;
 if(req.method!=='GET'||url.origin!==self.location.origin||url.pathname.endsWith('/version.json'))return;
 if(req.mode==='navigate'){
  if(url.pathname!==root&&url.pathname!==root+'index.html')return;
  e.respondWith((async()=>{const key=new URL('index.html',self.registration.scope).href;
   try{const res=await fetch(new Request(req,{cache:'no-store'}));if(!res.ok)throw Error('Network unavailable');try{const c=await caches.open(CACHE);await c.put(key,res.clone());}catch(err){}return res;}
   catch(err){const c=await caches.open(CACHE);const current=await c.match(key);if(current)return current;const keys=await caches.keys();for(const k of keys.reverse()){if(k.startsWith('ascend-')&&k!==CACHE){const old=await caches.open(k);const hit=await old.match(key);if(hit)return hit;}}return new Response('ASCEND is offline. Reconnect and reopen the app.',{status:503,headers:{'Content-Type':'text/plain'}});}
  })());return;
 }
 e.respondWith((async()=>{try{return await fetch(req);}catch(err){const c=await caches.open(CACHE);return (await c.match(req))||new Response('Offline',{status:503});}})());
});
