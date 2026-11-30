var CACHE_NAME = 'set-book-v1';
var CACHE_PREFIX = 'set-book-';
var APP_SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './images/book-icon.svg',
  './images/app-icon-192.png',
  './images/app-icon-512.png',
  './images/front.png',
  './images/first.png',
  './images/back.png',
  './images/next.png',
  './images/last.png',
  './images/clos.png',
  './images/flip.wav',
  './images/flip2.wav'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(APP_SHELL);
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
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== self.location.origin) return;

  event.respondWith(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.match(event.request).then(function (cached) {
        if (cached) return cached;
        return fetch(event.request).then(function (response) {
          if (response.ok) {
            var copy = response.clone();
            cache.put(event.request, copy);
          }
          return response;
        });
      });
    })
  );
});
