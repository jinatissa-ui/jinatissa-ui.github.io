const CACHE_NAME = 'trig-book-v1';
const CORE_ASSETS = [
	'./',
	'./index.html',
	'./book-mobile.html',
	'./manifest.webmanifest',
	'./icons/book-icon.svg',
	'./css/book.css',
	'./css/mystyle.css',
	'./css/my.css',
	'./js/main.js',
	'./js/kids-sound.js',
	'./pages-kids/index.html',
	'./pages-kids/1-poem.html',
	'./pages-kids/2-main-directions.html',
	'./pages-kids/3-zoo-directions.html',
	'./pages-kids/4-grid-walk.html',
	'./pages-kids/5-sub-directions.html',
	'./pages-kids/6-school-map.html',
	'./pages-kids/7-draw-8way.html'
];

self.addEventListener('install', function (event) {
	event.waitUntil(
		caches.open(CACHE_NAME).then(function (cache) {
			return cache.addAll(CORE_ASSETS).catch(function () {});
		})
	);
	self.skipWaiting();
});

self.addEventListener('activate', function (event) {
	event.waitUntil(
		caches.keys().then(function (keys) {
			return Promise.all(
				keys.filter(function (k) {
					return k.indexOf('trig-book-') === 0 && k !== CACHE_NAME;
				})
					.map(function (k) { return caches.delete(k); })
			);
		})
	);
	self.clients.claim();
});

self.addEventListener('fetch', function (event) {
	if (event.request.method !== 'GET') return;
	event.respondWith(
		fetch(event.request).then(function (response) {
			if (response && response.status === 200 && response.type === 'basic') {
				var clone = response.clone();
				caches.open(CACHE_NAME).then(function (cache) {
					cache.put(event.request, clone);
				});
			}
			return response;
		}).catch(function () {
			return caches.match(event.request);
		})
	);
});
