// Əvvəl internetdən (həmişə ən yeni versiya), internet yoxdursa yaddaşdan.
const CACHE = 'aysun';
const FILES = ['./','index.html','styles.css','data.js','kontent.js','yenilik.js','config.js','themes.js','ideas.js','order.js','baku.js','samples.js','trends.js','tryon.js','qr.js','plus.js','musteri.html','musteri.js','brend/base.jpg','cloud.js','app.js','manifest.webmanifest','icon-180.png','icon-512.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if(e.request.method !== 'GET' || e.request.headers.has('range') || u.pathname.endsWith('.mp4') || u.origin !== location.origin || u.pathname.endsWith('version.json')) return;
  e.respondWith(fetch(e.request, {cache:'no-cache'}).then(r => { if(r.ok){ const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return r; }).catch(() => caches.match(e.request, {ignoreSearch:true})));
});
