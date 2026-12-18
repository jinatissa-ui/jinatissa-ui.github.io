var CACHE_NAME = 'sequence-book-v2';
var CACHE_PREFIX = 'sequence-book-';
var APP_SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/book.css',
  './css/mystyle.css',
  './js/button-sounds.js',
  './js/page-fit.js',
  './images/app-icon-192.png',
  './images/app-icon-512.png',
  './images/first.png',
  './images/back.png',
  './images/next.png',
  './images/last.png',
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
  if (event.request.method !== 'GET') return;
  if (new URL(event.request.url).origin !== self.location.origin) return;

  event.respondWith(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.match(event.request).then(function (cached) {
        if (cached) return cached;
        return fetch(event.request).then(function (response) {
          if (response.ok) cache.put(event.request, response.clone());
          return response;
        });
      });
    })
  );
});
