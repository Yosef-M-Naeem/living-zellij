const CACHE = 'living-zellij-0.13.1', FILES = ['./', 'privacy.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('living-zellij-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return; const key = e.request.mode === 'navigate' && !u.pathname.endsWith('/privacy.html') ? './' : e.request;
  e.respondWith((async () => { const c = await caches.open(CACHE), net = fetch(e.request).then(r => { if (r.ok) c.put(key, r.clone()); return r; }), old = await c.match(key); if (!old) return net; e.waitUntil(net.catch(() => {})); return Promise.race([net.then(r => r.ok ? r : old).catch(() => old), new Promise(f => setTimeout(f, 4000, old))]); })());
});
