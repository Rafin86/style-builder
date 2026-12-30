// Style Builder's service worker: keeps the app opening when the signal drops. Pages come from the network first,
// with the last copy as the fallback; the app's files have content hashes in their names, so they're cached for good.
const CACHE = 'style-builder-v1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  const keep = (res) => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
    return res;
  };
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(keep).catch(() => caches.match(req).then((m) => m || caches.match('__BASE__/app/'))));
    return;
  }
  e.respondWith(caches.match(req).then((m) => m || fetch(req).then(keep)));
});
