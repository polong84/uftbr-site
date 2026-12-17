// Lane Legends 2026 app: works offline with the last results it saw, always tries for fresh results first.
const CACHE = 'll-2026-v2';
const CORE = ['/lane-legends-icons/icons/icon-192.png', '/lane-legends-icons/icons/icon-512.png', '/lane-legends-icons/icons/apple-touch-icon.png', '/manifest.webmanifest'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).catch(() => {})); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  // the app page itself: network first (new results straight away), saved copy when offline
  if (r.mode === 'navigate' && (u.pathname === '/' || u.pathname === '/index.html')) {
    e.respondWith(fetch(r).then(res => { if (res.ok) { const cp = res.clone(); caches.open(CACHE).then(c => c.put('/', cp)); } return res; })
      .catch(() => caches.match('/').then(m => m || new Response('<h1 style="font-family:sans-serif;color:#fff;background:#060a15">You are offline</h1>', {headers: {'Content-Type': 'text/html'}}))));
    return;
  }
  // icons and pictures: saved copy first, refreshed in the background
  if (/\.(png|jpg|jpeg|webp|svg)$/i.test(u.pathname) || u.pathname === '/manifest.webmanifest') {
    e.respondWith(caches.open(CACHE).then(c => c.match(r).then(m => { const net = fetch(r).then(res => { if (res.ok) c.put(r, res.clone()); return res; }).catch(() => m); return m || net; })));
  }
});
