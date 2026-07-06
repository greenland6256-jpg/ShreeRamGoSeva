/**
 * service-worker.js
 * -----------------------------------------------------------------------
 * Provides 100% offline support for Shree Ram Go Seva.
 *
 * Strategy:
 *   - Install: pre-cache the entire app shell (HTML/CSS/JS) plus the CDN
 *     assets (Bootstrap, Font Awesome, Google Fonts) so the very first
 *     visit already makes the app installable and fully offline-capable.
 *   - Fetch: cache-first for everything. If a resource isn't cached yet
 *     (e.g. a font file fetched lazily), fetch it from the network once
 *     and cache it for all future offline use.
 *   - Activate: clean up old cache versions.
 * -----------------------------------------------------------------------
 */

const CACHE_VERSION = 'srgs-cache-v1';

const APP_SHELL = [
  './',
  './index.html',
  './customers.html',
  './milk.html',
  './payments.html',
  './reports.html',
  './settings.html',
  './manifest.json',
  './css/style.css',
  './js/app.js',
  './js/database.js',
  './js/customers.js',
  './js/milk.js',
  './js/payments.js',
  './js/reports.js',
  './js/settings.js',
  './js/pdf.js'
];

const CDN_ASSETS = [
  'https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css',
  'https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css',
  'https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION).then(async (cache) => {
      // App shell must succeed; CDN assets are best-effort (ignore individual failures
      // so the app still installs correctly even if the device is offline right now).
      await cache.addAll(APP_SHELL);
      await Promise.all(
        CDN_ASSETS.map((url) =>
          cache.add(url).catch((err) => console.warn('SW: could not pre-cache', url, err))
        )
      );
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_VERSION).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;

  // Only handle GET requests; let everything else pass straight through.
  if (req.method !== 'GET') return;

  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;

      return fetch(req)
        .then((networkResponse) => {
          // Cache a copy of any successfully fetched resource (app files,
          // fonts, icons, CDN scripts) so it works offline next time.
          const copy = networkResponse.clone();
          if (networkResponse && networkResponse.status === 200) {
            caches.open(CACHE_VERSION).then((cache) => cache.put(req, copy));
          }
          return networkResponse;
        })
        .catch(() => {
          // Offline and not cached: fall back to the dashboard for navigation
          // requests so the user always lands somewhere useful.
          if (req.mode === 'navigate') return caches.match('./index.html');
          return new Response('', { status: 408, statusText: 'Offline and not cached' });
        });
    })
  );
});
