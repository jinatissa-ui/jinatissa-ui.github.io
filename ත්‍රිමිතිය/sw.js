const CACHE_NAME = "sinhala-math-book-v3";
const PAGE_URLS = Array.from({ length: 60 }, (_, index) => `./pages/page${index + 2}.html`);
const IMAGE_URLS = [
  "./images/@.png",
  "./images/anvalop.png",
  "./images/b.jpg",
  "./images/b1.jpg",
  "./images/b2.jpg",
  "./images/b3.jpg",
  "./images/b4.jpg",
  "./images/bac.png",
  "./images/back.jpg",
  "./images/back.png",
  "./images/back2.jpg",
  "./images/boy.gif",
  "./images/boy1.gif",
  "./images/call.jpg",
  "./images/clos.png",
  "./images/compas.png",
  "./images/dadu1.png",
  "./images/dadu2.png",
  "./images/dadu3.png",
  "./images/dadu4.png",
  "./images/dadu5.png",
  "./images/dadu6.png",
  "./images/deer.gif",
  "./images/deer3.gif",
  "./images/deer31.gif",
  "./images/elephant.gif",
  "./images/elephant1.gif",
  "./images/eye.png",
  "./images/first.png",
  "./images/flip.wav",
  "./images/flip2.wav",
  "./images/flower.jpg",
  "./images/flower2.jpg",
  "./images/garaj.png",
  "./images/gate.png",
  "./images/happy.png",
  "./images/head.jpg",
  "./images/head2.jpg",
  "./images/home.png",
  "./images/hp.png",
  "./images/land.png",
  "./images/last.png",
  "./images/map.png",
  "./images/monkey.gif",
  "./images/monkey1.gif",
  "./images/mov.png",
  "./images/next.png",
  "./images/pag.png",
  "./images/pb1.png",
  "./images/pb2.png",
  "./images/pcgirl.png",
  "./images/pcgirl2.png",
  "./images/pho.png",
  "./images/rupee1.png",
  "./images/rupee2.png",
  "./images/sound1.gif",
  "./images/sound2.gif",
  "./images/star.gif",
  "./images/tiger.gif",
  "./images/tiger1.gif",
  "./images/tower.png",
  "./images/tree.png",
  "./images/well.png",
  "./images/zoom.png"
];
const PRECACHE_URLS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icons/app-192.png",
  "./icons/app-512.png",
  "./pages/psin.html",
  "./pages/ptan.html",
  "./pages/ptenlog.html",
  ...PAGE_URLS,
  ...IMAGE_URLS
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys
          .filter(key => key.startsWith("sinhala-math-book-") && key !== CACHE_NAME)
          .map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response.ok) {
          const cache = await caches.open(CACHE_NAME);
          await cache.put(request, response.clone());
        }
        return response;
      } catch {
        return await caches.match(request, { ignoreSearch: true }) || await caches.match("./index.html");
      }
    })());
    return;
  }

  event.respondWith((async () => {
    const cached = await caches.match(request, { ignoreSearch: true });
    if (cached) return cached;

    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(CACHE_NAME);
      await cache.put(request, response.clone());
    }
    return response;
  })());
});
