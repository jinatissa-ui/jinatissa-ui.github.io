'use strict';

var CACHE_NAME = 'frac-book-v1';
var PRECACHE_URL = new URL('./precache.json', self.registration.scope);

self.addEventListener('install', function (event) {
  event.waitUntil(
    fetch(PRECACHE_URL)
      .then(function (response) {
        if (!response.ok) throw new Error('Unable to load the offline file list.');
        return response.json();
      })
      .then(function (files) {
        return caches.open(CACHE_NAME).then(function (cache) {
          var urls = files.map(function (file) {
            return new URL(file, self.registration.scope).href;
          });
          return cache.addAll(urls);
        });
      })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(keys.map(function (key) {
          if (key.indexOf('frac-book-') === 0 && key !== CACHE_NAME) {
            return caches.delete(key);
          }
        }));
      })
      .then(function () { return self.clients.claim(); })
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
