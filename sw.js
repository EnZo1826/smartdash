/* ============================================================
   SmartDash — Service Worker
   Offline-first caching strategy
   ============================================================ */

const CACHE_VERSION = 'smart-dash-v1.0.0';
const STATIC_CACHE  = `${CACHE_VERSION}-static`;
const DATA_CACHE    = `${CACHE_VERSION}-data`;

/* Files to pre-cache on install */
const PRECACHE_URLS = [
  './index.html',
  './manifest.json',
  './css/main.css',
  './css/components.css',
  './css/widgets.css',
  './js/app.js',
  './js/router.js',
  './js/data.js',
  './js/charts.js',
  './js/widgets.js',
  './js/dashboards.js',
  './js/db.js',
  './icons/icon-192.svg',
  './icons/icon-512.svg',
  'https://fonts.googleapis.com/css2?family=Exo+2:wght@300;400;500;600;700;800&family=Share+Tech+Mono&family=Orbitron:wght@500;700&display=swap',
  'https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js',
  'https://cdn.jsdelivr.net/npm/dexie@3.2.4/dist/dexie.min.js'
];

/* ============================================================
   INSTALL — Pre-cache static shell
   ============================================================ */
self.addEventListener('install', event => {
  console.log('[SW] Installing SmartDash service worker...');

  event.waitUntil(
    caches.open(STATIC_CACHE)
      .then(cache => {
        console.log('[SW] Pre-caching static assets');
        /* Cache what we can, ignore failures for external resources */
        return Promise.allSettled(
          PRECACHE_URLS.map(url =>
            cache.add(url).catch(err =>
              console.warn(`[SW] Failed to cache ${url}:`, err)
            )
          )
        );
      })
      .then(() => self.skipWaiting())
  );
});

/* ============================================================
   ACTIVATE — Clean old caches
   ============================================================ */
self.addEventListener('activate', event => {
  console.log('[SW] Activating new service worker...');

  event.waitUntil(
    caches.keys()
      .then(cacheNames =>
        Promise.all(
          cacheNames
            .filter(name => name.startsWith('smart-dash-') && name !== STATIC_CACHE && name !== DATA_CACHE)
            .map(name => {
              console.log('[SW] Deleting old cache:', name);
              return caches.delete(name);
            })
        )
      )
      .then(() => self.clients.claim())
  );
});

/* ============================================================
   FETCH — Stale-while-revalidate for static, network-first for data
   ============================================================ */
self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);

  /* Skip non-GET and cross-origin requests we don't manage */
  if (request.method !== 'GET') return;

  /* API / data requests → network first, fall back to cache */
  if (url.pathname.includes('/api/') || url.searchParams.has('_data')) {
    event.respondWith(networkFirstStrategy(request, DATA_CACHE));
    return;
  }

  /* Static assets → cache first, revalidate in background */
  event.respondWith(cacheFirstStrategy(request, STATIC_CACHE));
});

/* ============================================================
   STRATEGIES
   ============================================================ */
async function cacheFirstStrategy(request, cacheName) {
  const cached = await caches.match(request);

  if (cached) {
    /* Revalidate in background */
    fetch(request)
      .then(response => {
        if (response && response.status === 200) {
          caches.open(cacheName).then(c => c.put(request, response));
        }
      })
      .catch(() => {/* Offline – keep using cache */});

    return cached;
  }

  /* Not cached — try network */
  try {
    const response = await fetch(request);

    if (response && response.status === 200 && response.type !== 'opaque') {
      const cache = await caches.open(cacheName);
      cache.put(request, response.clone());
    }

    return response;
  } catch {
    /* Offline fallback — return app shell */
    const fallback = await caches.match('./index.html');
    return fallback || new Response('Offline', { status: 503 });
  }
}

async function networkFirstStrategy(request, cacheName) {
  try {
    const response = await fetch(request);

    if (response && response.status === 200) {
      const cache = await caches.open(cacheName);
      cache.put(request, response.clone());
    }

    return response;
  } catch {
    const cached = await caches.match(request);
    if (cached) return cached;
    return new Response(JSON.stringify({ error: 'Offline', cached: false }), {
      status: 503,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

/* ============================================================
   PUSH NOTIFICATIONS
   ============================================================ */
self.addEventListener('push', event => {
  const data = event.data?.json() ?? { title: 'SmartDash Alert', body: 'New alert received' };

  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: './icons/icon-192.svg',
      badge: './icons/icon-192.svg',
      tag: data.tag || 'smart-alert',
      data: data,
      actions: [
        { action: 'view', title: 'View Dashboard' },
        { action: 'dismiss', title: 'Dismiss' }
      ]
    })
  );
});

self.addEventListener('notificationclick', event => {
  event.notification.close();

  if (event.action === 'view' || !event.action) {
    event.waitUntil(
      clients.matchAll({ type: 'window' }).then(clientList => {
        for (const client of clientList) {
          if (client.url.includes('index.html') && 'focus' in client) {
            return client.focus();
          }
        }
        if (clients.openWindow) {
          return clients.openWindow('./index.html#/alerts');
        }
      })
    );
  }
});

/* ============================================================
   BACKGROUND SYNC (queue actions while offline)
   ============================================================ */
self.addEventListener('sync', event => {
  if (event.tag === 'smart-sync-queue') {
    event.waitUntil(processSyncQueue());
  }
});

async function processSyncQueue() {
  /* In production: read queued actions from IndexedDB and replay them */
  console.log('[SW] Processing background sync queue...');
}
