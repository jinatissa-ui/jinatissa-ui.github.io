var CACHE_NAME = 'trgno-book-v2';
var PRECACHE_URL = './precache.json';

self.addEventListener('install', function(event) {
  event.waitUntil(
    fetch(PRECACHE_URL).then(function(response) {
      if (!response.ok) {
        throw new Error('Book asset list request failed: ' + response.status);
      }
      return response.json();
    }).then(function(assets) {
      return caches.open(CACHE_NAME).then(function(cache) {
        return cache.addAll(assets);
      });
    }).then(function() {
      return self.skipWaiting();
    })
  );
});

self.addEventListener('activate', function(event) {
  event.waitUntil(
    caches.keys().then(function(keys) {
      return Promise.all(keys.filter(function(key) {
        return key.indexOf('trgno-book-') === 0 && key !== CACHE_NAME;
      }).map(function(key) {
        return caches.delete(key);
      }));
    }).then(function() {
      return self.clients.claim();
    })
  );
});

self.addEventListener('fetch', function(event) {
  var request = event.request;
  var url = new URL(request.url);
  var scopePath = new URL('./', self.location).pathname;

  if (request.method !== 'GET' || url.origin !== self.location.origin ||
      url.pathname.indexOf(scopePath) !== 0) {
    return;
  }

  event.respondWith(
    caches.match(request).then(function(cached) {
      if (cached) return cached;

      return fetch(request).then(function(response) {
        if (response.ok && response.type === 'basic') {
          var responseCopy = response.clone();
          caches.open(CACHE_NAME).then(function(cache) {
            return cache.put(request, responseCopy);
          });
        }
        return response;
      });
    })
  );
});
