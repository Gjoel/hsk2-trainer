// Keeps a copy of the trainer for offline use. Online, the newest version always wins.
const C = 'hsk2-v1', FILES = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || !r.url.startsWith(self.registration.scope)) return;
  const key = r.mode === 'navigate' || r.url.endsWith('/index.html') ? './' : r;
  e.respondWith(fetch(r).then(res => {
    if (res.ok) { const copy = res.clone(); e.waitUntil(caches.open(C).then(c => c.put(key, copy))); }
    return res;
  }).catch(async () => (await caches.match(key)) || Response.error()));
});
