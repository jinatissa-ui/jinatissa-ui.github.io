/* ෆෝන් එකේ ඉන්ස්ටෝල් කර නොබැඳිව (offline) භාවිත කිරීමට */
const CACHE = 'lg-book-v2';
const FILES = [
 "./",
 "css/kids.css",
 "css/mycss2.css",
 "icons/icon-192.png",
 "icons/icon-512.png",
 "icons/icon-maskable-512.png",
 "images/call.jpg",
 "images/ind.gif",
 "images/ind2.gif",
 "images/log.gif",
 "index.html",
 "js/algebra-0.2.6.min.js",
 "js/kids.js",
 "js/log.js",
 "js/showModalDialog.js",
 "katex/fonts/KaTeX_AMS-Regular.woff2",
 "katex/fonts/KaTeX_Caligraphic-Bold.woff2",
 "katex/fonts/KaTeX_Caligraphic-Regular.woff2",
 "katex/fonts/KaTeX_Fraktur-Bold.woff2",
 "katex/fonts/KaTeX_Fraktur-Regular.woff2",
 "katex/fonts/KaTeX_Main-Bold.woff2",
 "katex/fonts/KaTeX_Main-BoldItalic.woff2",
 "katex/fonts/KaTeX_Main-Italic.woff2",
 "katex/fonts/KaTeX_Main-Regular.woff2",
 "katex/fonts/KaTeX_Math-BoldItalic.woff2",
 "katex/fonts/KaTeX_Math-Italic.woff2",
 "katex/fonts/KaTeX_SansSerif-Bold.woff2",
 "katex/fonts/KaTeX_SansSerif-Italic.woff2",
 "katex/fonts/KaTeX_SansSerif-Regular.woff2",
 "katex/fonts/KaTeX_Script-Regular.woff2",
 "katex/fonts/KaTeX_Size1-Regular.woff2",
 "katex/fonts/KaTeX_Size2-Regular.woff2",
 "katex/fonts/KaTeX_Size3-Regular.woff2",
 "katex/fonts/KaTeX_Size4-Regular.woff2",
 "katex/fonts/KaTeX_Typewriter-Regular.woff2",
 "katex/katex.min.css",
 "katex/katex.min.js",
 "manifest.json",
 "pages/log.html",
 "pages/logtable.html",
 "pages/page10.html",
 "pages/page11.html",
 "pages/page12.html",
 "pages/page13.html",
 "pages/page14.html",
 "pages/page15.html",
 "pages/page16.html",
 "pages/page17.html",
 "pages/page18.html",
 "pages/page19.html",
 "pages/page20.html",
 "pages/page21.html",
 "pages/page22.html",
 "pages/page23.html",
 "pages/page24.html",
 "pages/page25.html",
 "pages/page26.html",
 "pages/page27.html",
 "pages/page28.html",
 "pages/page29.html",
 "pages/page3.html",
 "pages/page30.html",
 "pages/page31.html",
 "pages/page32.html",
 "pages/page33.html",
 "pages/page34.html",
 "pages/page35.html",
 "pages/page36.html",
 "pages/page37.html",
 "pages/page38.html",
 "pages/page39.html",
 "pages/page4.html",
 "pages/page40.html",
 "pages/page41.html",
 "pages/page42.html",
 "pages/page43.html",
 "pages/page44.html",
 "pages/page45.html",
 "pages/page46.html",
 "pages/page47.html",
 "pages/page48.html",
 "pages/page49.html",
 "pages/page5.html",
 "pages/page50.html",
 "pages/page51.html",
 "pages/page52.html",
 "pages/page53.html",
 "pages/page54.html",
 "pages/page6.html",
 "pages/page7.html",
 "pages/page8.html",
 "pages/page9.html"
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.indexOf('lg-book-') === 0 && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith(caches.open(CACHE).then(cache => cache.match(e.request, {ignoreSearch: true}).then(cached => {
    if (cached) return cached;
    return fetch(e.request).catch(error => {
      if (e.request.mode === 'navigate') return cache.match(new URL('index.html', self.registration.scope).href);
      throw error;
    });
  })));
});
