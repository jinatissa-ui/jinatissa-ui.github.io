// පිටු වෙනස් කළ විට පහත අංකය වැඩි කරන්න (v1 -> v2) එවිට ෆෝන්වල යාවත්කාලීන වේ.
var VER = 'pothe-v2';
var TOTAL = 57;
var CORE = ['./', 'index.html', 'manifest.json', 'images/cover.png', 'images/first.png', 'images/back.png', 'images/next.png', 'images/last.png', 'images/icon-192.png', 'images/icon-512.png', 'images/apple-touch-icon.png'];
for (var i = 1; i <= TOTAL; i++) CORE.push('pages/page' + i + '.html');

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VER).then(function (c) {
    return Promise.all(CORE.map(function (u) { return c.add(u).catch(function () {}); }));
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== VER; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
// cache first, refresh in background (fonts included)
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  e.respondWith(caches.open(VER).then(function (c) {
    return c.match(req, { ignoreSearch: true }).then(function (hit) {
      var net = fetch(req).then(function (res) {
        if (res && (res.ok || res.type === 'opaque')) c.put(req, res.clone());
        return res;
      }).catch(function () { return hit; });
      return hit || net;
    });
  }));
});
