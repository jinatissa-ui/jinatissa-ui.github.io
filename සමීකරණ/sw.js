const EQUATION_CACHE='equation-book-v3';
const PRECACHE_MANIFEST='./precache-manifest.json';

self.addEventListener('install',event=>{
  event.waitUntil(
    fetch(PRECACHE_MANIFEST,{cache:'no-store'})
      .then(response=>{
        if(!response.ok)throw new Error('Offline asset manifest could not be loaded');
        return response.json();
      })
      .then(assets=>{
        if(!Array.isArray(assets)||assets.length===0)throw new Error('Offline asset manifest is empty or invalid');
        return caches.open(EQUATION_CACHE).then(cache=>cache.addAll(assets));
      })
      .then(()=>self.skipWaiting())
  );
});

self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('equation-book-')&&k!==EQUATION_CACHE).map(k=>caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET')return;
  const requestUrl=new URL(event.request.url);
  if(requestUrl.origin!==self.location.origin)return;
  event.respondWith(
    caches.match(event.request).then(cached=>{
      if(cached)return cached;
      return fetch(event.request).then(response=>{
        if(response&&response.ok&&response.type==='basic'){
          const copy=response.clone();
          caches.open(EQUATION_CACHE).then(cache=>cache.put(event.request,copy));
        }
        return response;
      }).catch(async()=>{
        if(event.request.mode==='navigate'){
          const cachedPage=await caches.match('./index.html');
          if(cachedPage)return cachedPage;
        }
        return new Response('This page is not available offline.',{
          status:503,
          headers:{'Content-Type':'text/plain; charset=utf-8'}
        });
      });
    })
  );
});
