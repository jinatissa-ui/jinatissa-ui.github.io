const EQUATION_CACHE='equation-book-v1';

self.addEventListener('install',event=>{
  event.waitUntil(caches.open(EQUATION_CACHE).then(cache=>cache.addAll([
    './','./index.html','./manifest.webmanifest','./images/app-icon-192.png','./images/app-icon-512.png','./images/first.png','./images/flip.wav','./images/flip2.wav'
  ])).catch(()=>{}));
  self.skipWaiting();
});

self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('equation-book-')&&k!==EQUATION_CACHE).map(k=>caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET')return;
  event.respondWith(fetch(event.request).then(response=>{
    if(response&&response.status===200&&response.type==='basic'){
      const copy=response.clone();
      caches.open(EQUATION_CACHE).then(cache=>cache.put(event.request,copy));
    }
    return response;
  }).catch(()=>caches.match(event.request)));
});
