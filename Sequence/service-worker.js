var CACHE_NAME = 'sequence-book-v3';
var CACHE_PREFIX = 'sequence-book-';
var APP_SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './precache.json'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    fetch('./precache.json').then(function (response) {
      if (!response.ok) throw new Error('Offline asset list could not be loaded');
      return response.json();
    }).then(function (assets) {
      var seen = {};
      var urls = APP_SHELL.concat(assets).filter(function (url) {
        var absoluteUrl = new URL(url, self.location.href).href;
        if (seen[absoluteUrl]) return false;
        seen[absoluteUrl] = true;
        return true;
      });
      return caches.open(CACHE_NAME).then(function (cache) {
        var batches = [];
        for (var i = 0; i < urls.length; i += 20) {
          batches.push(cache.addAll(urls.slice(i, i + 20)));
        }
        return Promise.all(batches);
      });
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (key) {
        if (key.indexOf(CACHE_PREFIX) === 0 && key !== CACHE_NAME) return caches.delete(key);
      }));
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener('fetch', function (event) {
  if (event.request.method !== 'GET') return;
  var requestUrl = new URL(event.request.url);
  if (requestUrl.origin !== self.location.origin) return;

  event.respondWith(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.match(event.request, { ignoreSearch: true }).then(function (cached) {
        if (cached) return cached;
        return fetch(event.request).then(function (response) {
          if (response.ok) cache.put(event.request, response.clone());
          return response;
        }).catch(function (error) {
          if (event.request.mode === 'navigate') {
            return cache.match('./index.html');
          }
          throw error;
        });
      });
    })
  );
});
