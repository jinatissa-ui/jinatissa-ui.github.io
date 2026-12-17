const CACHE_NAME = 'sets-flipbook-v1';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './js/kid.js',
  './js/algebra-0.2.6.min.js',
  './katex/katex.min.js',
  './katex/katex.min.css',
  './images/front.png',
  './images/book-icon.svg',
  './images/app-icon-192.png',
  './images/app-icon-512.png',
  './pages/common.css'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then((cached) => {
      const fetched = fetch(event.request)
        .then((response) => {
          if (response && response.status === 200) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(() => cached);
      return cached || fetched;
    })
  );
});
