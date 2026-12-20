var C='sadisha-7k3q-v2';
var F=[
  './','index.html','manifest.json',
  'icons/icon-192.png','icons/icon-512.png',
  'assets/fonts.css','assets/lib.css','assets/lib.js',
  'assets/fonts/nss400.woff2','assets/fonts/nss800.woff2',
  'assets/img/title.png','assets/img/girl.png',
  'pages/page0.html','pages/page1.html','pages/page2.html','pages/page3.html','pages/page4.html',
  'pages/page5.html','pages/page6.html','pages/page7.html','pages/page8.html','pages/page9.html',
  'pages/page10.html','pages/page11.html','pages/page12.html','pages/page13.html','pages/page14.html',
  'pages/page15.html','pages/page16.html','pages/page17.html','pages/page18.html','pages/page19.html',
  'pages/page20.html'
];

self.addEventListener('install',function(e){
  e.waitUntil(caches.open(C).then(function(c){return c.addAll(F);}).then(function(){return self.skipWaiting();}));
});

self.addEventListener('activate',function(e){
  e.waitUntil(
    caches.keys().then(function(k){
      return Promise.all(k.filter(function(x){return x!==C;}).map(function(x){return caches.delete(x);}));
    }).then(function(){return self.clients.claim();})
  );
});

self.addEventListener('fetch',function(e){
  if(e.request.method!=='GET')return;
  var url=new URL(e.request.url);
  if(url.origin!==self.location.origin)return;

  e.respondWith(
    caches.open(C).then(function(cache){
      return cache.match(e.request,{ignoreSearch:true}).then(function(cached){
        var network=fetch(e.request).then(function(response){
          if(response&&response.ok){
            cache.put(e.request,response.clone());
          }
          return response;
        }).catch(function(){return cached;});
        return cached||network;
      });
    })
  );
});
