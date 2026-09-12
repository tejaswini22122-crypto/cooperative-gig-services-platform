// Co-op Connect - Progressive Web App Service Worker
// Version: 1.0.0
const CACHE_VERSION = 'co-op-connect-v1';
const STATIC_CACHE_NAME = `${CACHE_VERSION}-static`;
const RUNTIME_CACHE_NAME = `${CACHE_VERSION}-runtime`;

// Pre-cached App Shell and Static Assets
const PRECACHE_URLS = [
  '/',
  '/index.html',
  '/offline.html',
  '/manifest.webmanifest',
  '/icon.svg',
  '/pwa-192x192.png',
  '/pwa-512x512.png',
  '/pwa-maskable-192x192.png',
  '/pwa-maskable-512x512.png',
  '/apple-touch-icon.png',
  '/favicon.ico'
];

// Network-only endpoints (Strictly require active internet)
const NETWORK_ONLY_PATTERNS = [
  /\/api\/auth\/otp/i,
  /\/api\/payments\/process/i,
  /\/api\/payments\/gateway/i,
  /\/api\/gps\/stream/i,
  /\/api\/notifications\/realtime/i,
  /\/api\/verification\/sensitive/i
];

// Stale-While-Revalidate endpoints (Reference catalogs, profiles, FAQs, translations)
const STALE_WHILE_REVALIDATE_PATTERNS = [
  /\/api\/categories/i,
  /\/api\/workers\/public/i,
  /\/api\/translations/i,
  /\/api\/pricing/i,
  /\/api\/faq/i
];

// Network-First with Cached Fallback (Dynamic user data: bookings, jobs, metrics)
const NETWORK_FIRST_PATTERNS = [
  /\/api\/bookings/i,
  /\/api\/worker\/jobs/i,
  /\/api\/worker\/earnings/i,
  /\/api\/welfare/i,
  /\/api\/admin\/metrics/i,
  /\/api\/federation\/forecast/i,
  /\/api\/institutional/i
];

// 1. Install Event: Precache Application Shell
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE_NAME)
      .then((cache) => {
        return cache.addAll(PRECACHE_URLS);
      })
      .then(() => {
        return self.skipWaiting();
      })
      .catch((err) => {
        console.warn('[SW] Precache install warning:', err);
      })
  );
});

// 2. Activate Event: Clean up outdated caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames.map((cacheName) => {
            if (cacheName !== STATIC_CACHE_NAME && cacheName !== RUNTIME_CACHE_NAME) {
              console.log('[SW] Deleting stale cache:', cacheName);
              return caches.delete(cacheName);
            }
          })
        );
      })
      .then(() => {
        return self.clients.claim();
      })
  );
});

// 3. Fetch Event: Routing & Cache Strategies
self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);

  // Ignore non-GET requests for standard caching
  if (request.method !== 'GET') {
    return;
  }

  // A. Network-Only for sensitive / real-time endpoints
  if (NETWORK_ONLY_PATTERNS.some((pattern) => pattern.test(url.pathname))) {
    event.respondWith(
      fetch(request).catch(() => {
        return new Response(
          JSON.stringify({
            error: 'NETWORK_REQUIRED',
            message: 'This sensitive action requires an active internet connection. Your inputs are preserved locally.'
          }),
          {
            status: 503,
            headers: { 'Content-Type': 'application/json' }
          }
        );
      })
    );
    return;
  }

  // B. HTML Navigation Requests -> Network-first with App Shell / offline.html fallback
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.status === 200) {
            const copy = response.clone();
            caches.open(STATIC_CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(async () => {
          // Check if index.html is cached
          const cachedIndex = await caches.match('/index.html');
          if (cachedIndex) return cachedIndex;
          const cachedOffline = await caches.match('/offline.html');
          return cachedOffline || new Response('Offline', { status: 503 });
        })
    );
    return;
  }

  // C. Stale-While-Revalidate for categories, translations, FAQs, fonts
  if (
    STALE_WHILE_REVALIDATE_PATTERNS.some((p) => p.test(url.pathname)) ||
    url.hostname.includes('fonts.googleapis.com') ||
    url.hostname.includes('fonts.gstatic.com')
  ) {
    event.respondWith(
      caches.open(RUNTIME_CACHE_NAME).then(async (cache) => {
        const cachedResponse = await cache.match(request);
        const fetchPromise = fetch(request)
          .then((networkResponse) => {
            if (networkResponse && networkResponse.status === 200) {
              cache.put(request, networkResponse.clone());
            }
            return networkResponse;
          })
          .catch(() => cachedResponse);

        return cachedResponse || fetchPromise;
      })
    );
    return;
  }

  // D. Network-First with Cached Fallback for dynamic sync data
  if (NETWORK_FIRST_PATTERNS.some((p) => p.test(url.pathname))) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.status === 200) {
            const copy = response.clone();
            caches.open(RUNTIME_CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(async () => {
          const cached = await caches.match(request);
          if (cached) return cached;
          return new Response(JSON.stringify({ offline: true, data: [] }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
          });
        })
    );
    return;
  }

  // E. Cache-First for static assets (images, icons, fonts, CSS, JS chunks)
  const isStaticAsset = (
    url.pathname.endsWith('.js') ||
    url.pathname.endsWith('.css') ||
    url.pathname.endsWith('.png') ||
    url.pathname.endsWith('.jpg') ||
    url.pathname.endsWith('.jpeg') ||
    url.pathname.endsWith('.svg') ||
    url.pathname.endsWith('.ico') ||
    url.pathname.endsWith('.woff2') ||
    url.pathname.endsWith('.woff') ||
    url.pathname.startsWith('/assets/')
  );

  if (isStaticAsset) {
    event.respondWith(
      caches.match(request).then((cachedResponse) => {
        if (cachedResponse) {
          return cachedResponse;
        }
        return fetch(request).then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const copy = networkResponse.clone();
            caches.open(STATIC_CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return networkResponse;
        }).catch(() => {
          // Return placeholder or offline fallback
          if (request.destination === 'image') {
            return caches.match('/icon.svg');
          }
          return new Response('', { status: 408 });
        });
      })
    );
    return;
  }

  // Default: Network with Cache fallback
  event.respondWith(
    fetch(request).catch(() => caches.match(request))
  );
});

// 4. Message event: Communication with client
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
