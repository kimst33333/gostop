/* 인터넷이 되면 늘 새 파일, 안 되면 지난번에 받아 둔 파일로 연다 */
const C = 'gostop-v2', F = ['./', 'style.css', 'engine.js', 'hwatu.js', 'cards.js', 'lines.js', 'sound.js', 'game.js', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(F))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => {
    if (r.ok) { const k = r.clone(); e.waitUntil(caches.open(C).then(c => c.put(e.request, k))); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
