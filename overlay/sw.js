/* Amifit voice Studio service worker: network-first so every online launch gets the newest version; cache is only the offline fallback */
const PREFIX = `amifit-voice:${self.registration.scope}:`;
const CACHE = PREFIX + '__BUILD__';
const CORE = ['./', './index.html', './style.css', './platform.js', './platform.css', './manifest.webmanifest', './version.json', './icons/icon-192.png', './icons/icon-512.png', __FILES__];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).catch(() => {})); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url); const same = url.origin === location.origin;
  if (!same && !/fonts\.(googleapis|gstatic)\.com|cdnjs\.cloudflare\.com/.test(url.host)) return;
  e.respondWith(fetch(req, { cache: 'no-store' }).then(res => { if (res && res.ok) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(req, cp)); } return res; })
    .catch(() => caches.match(req, { cacheName: CACHE, ignoreSearch: true }).then(r => r || (req.mode === 'navigate' ? caches.match('./index.html', { cacheName: CACHE }) : Response.error()))));
});
