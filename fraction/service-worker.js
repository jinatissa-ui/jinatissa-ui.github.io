'use strict';

var CACHE_NAME = 'fraction-book-v1';
var PRECACHE_URL = new URL('./precache.json', self.registration.scope);
var CORE_ASSETS = [
  './index.html',
  './manifest.webmanifest',
  './precache.json',
  './images/app-icon-192.png',
  './images/app-icon-512.png',
  './images/back.jpg',
  './images/back12.jpg',
  './pages/cover.html',
  './pages/toc.html',
  './pages/page3.html',
  './pages/backcover.html'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(function (cache) { return cache.addAll(CORE_ASSETS); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(keys.map(function (key) {
          if (key.indexOf('fraction-book-') === 0 && key !== CACHE_NAME) {
            return caches.delete(key);
          }
        }));
      })
      .then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('message', function (event) {
  if (!event.data || event.data.type !== 'CACHE_BOOK') return;

  event.waitUntil(
    fetch(PRECACHE_URL)
      .then(function (response) {
        if (!response.ok) throw new Error('Unable to load the offline file list.');
        return response.json();
      })
      .then(function (files) {
        return caches.open(CACHE_NAME).then(function (cache) {
          var nextFile = 0;
          var failedFiles = [];

          function cacheNextFile() {
            if (nextFile >= files.length) return Promise.resolve();
            var file = files[nextFile++];
            var url = new URL(file, self.registration.scope).href;

            return cache.match(url, { ignoreSearch: true })
              .then(function (cached) {
                if (cached) return;
                return fetch(url).then(function (response) {
                  if (!response.ok) throw new Error('HTTP ' + response.status);
                  return cache.put(url, response.clone());
                });
              })
              .catch(function (error) {
                failedFiles.push(file);
                console.error('Offline book file failed to cache:', file, error);
              })
              .then(cacheNextFile);
          }

          var workers = [];
          for (var index = 0; index < 8; index++) workers.push(cacheNextFile());
          return Promise.all(workers).then(function () {
            if (event.source) {
              event.source.postMessage({
                type: failedFiles.length ? 'BOOK_CACHE_FAILED' : 'BOOK_CACHE_COMPLETE',
                failedCount: failedFiles.length
              });
            }
          });
        });
      })
      .catch(function (error) {
        console.error('Offline book download failed:', error);
        if (event.source) event.source.postMessage({ type: 'BOOK_CACHE_FAILED' });
      })
  );
});

self.addEventListener('fetch', function (event) {
  var request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;

  event.respondWith(
    caches.match(request, { ignoreSearch: true }).then(function (cached) {
      if (cached) return cached;
      return fetch(request).then(function (response) {
        if (response.ok) {
          var copy = response.clone();
          caches.open(CACHE_NAME).then(function (cache) {
            cache.put(request, copy);
          });
        }
        return response;
      }).catch(function (error) {
        if (request.mode === 'navigate') {
          return caches.match(new URL('./index.html', self.registration.scope).href);
        }
        throw error;
      });
    })
  );
});
