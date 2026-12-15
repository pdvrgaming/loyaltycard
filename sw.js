const CACHE_NAME = 'pdvr-loyalty-v12';
const CDN_CACHE_NAME = 'pdvr-cdn-v12';

const APP_SHELL = [
  './',
  './index.html',
  './staff.html',
  './admin.html',
  './app.js?v=10',
  './offline-store.js',
  './firebase-config.js',
  './manifest.webmanifest',
  './manifest-staff.webmanifest',
  './manifest-admin.webmanifest',
  './pdvr_logo-D3KNpztM.png',
  './images/1%20ROLLER%20OCASTER.jpg',
  './images/2%20jurassic%20park.jpg',
  './images/3%20santa%20ride.jpg',
  './images/4%20henry.jpg',
  './images/5%20beat%20saber.jpg',
  './images/6%20zombie%20shooting.jpg',
  './images/7%20iron%20man.jpg',
  './images/8%20richies%20plank.jpg',
  './images/9%20boxing.jpg',
  './images/10%20horror.jpg',
  './images/11%20cricket.jpg',
  './images/12%20solar%20system.jpg',
  './images/13%20ocean%20rift.jpg',
  './images/14%20mission%20iss.jpg',
  './images/15%20anatomy.jpg'
];

const CDN_CORS_URLS = [
  'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js',
  'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js',
  'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js'
];

const CDN_SCRIPT_URLS = [
  'https://cdn.tailwindcss.com',
  'https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js',
  'https://unpkg.com/html5-qrcode@2.3.8/html5-qrcode.min.js'
];

const TRUSTED_CDN_HOSTS = new Set([
  'cdn.tailwindcss.com',
  'cdnjs.cloudflare.com',
  'unpkg.com',
  'www.gstatic.com',
  'fonts.googleapis.com',
  'fonts.gstatic.com'
]);

const NETWORK_TIMEOUT_MS = 3000;

function fetchWithTimeout(request, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  return fetch(request, { signal: controller.signal }).finally(() => clearTimeout(timer));
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const appCache = await caches.open(CACHE_NAME);
      await appCache.addAll(APP_SHELL).catch(() => {});
      const cdnCache = await caches.open(CDN_CACHE_NAME);
      await Promise.allSettled([
        ...CDN_CORS_URLS.map((u) => cdnCache.add(u).catch(() => {})),
        ...CDN_SCRIPT_URLS.map((u) =>
          fetch(u, { mode: 'no-cors' })
            .then((res) => (res && (res.ok || res.type === 'opaque') ? cdnCache.put(u, res) : null))
            .catch(() => {})
        )
      ]);
      await self.skipWaiting();
    })()
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k !== CACHE_NAME && k !== CDN_CACHE_NAME)
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);

  // Trusted CDN scripts/styles/fonts: cache-first with background refresh
  if (TRUSTED_CDN_HOSTS.has(url.hostname)) {
    event.respondWith(
      caches.open(CDN_CACHE_NAME).then(async (cache) => {
        const cached = await cache.match(event.request, { ignoreVary: true });
        const networkPromise = fetchWithTimeout(event.request, 4500)
          .then((response) => {
            if (response && (response.ok || response.type === 'opaque')) {
              cache.put(event.request, response.clone()).catch(() => {});
            }
            return response;
          })
          .catch(() => null);
        if (cached) {
          event.waitUntil(networkPromise);
          return cached;
        }
        const netRes = await networkPromise;
        return netRes || Response.error();
      })
    );
    return;
  }

  if (url.origin !== self.location.origin) return;

  // Same-origin assets: fast network-first (3s timeout) with cache fallback
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      try {
        const req = new Request(event.request, { cache: 'no-cache' });
        const response = await fetchWithTimeout(req, NETWORK_TIMEOUT_MS);
        if (response && response.ok) {
          cache.put(event.request, response.clone()).catch(() => {});
        }
        return response;
      } catch (_err) {
        const cached = await cache.match(event.request, { ignoreVary: true });
        if (cached) return cached;
        if (event.request.mode === 'navigate') {
          const fallbackUrl = url.pathname.endsWith('staff.html')
            ? './staff.html'
            : url.pathname.endsWith('admin.html')
              ? './admin.html'
              : './index.html';
          const fallback = await cache.match(fallbackUrl);
          if (fallback) return fallback;
        }
        return Response.error();
      }
    })()
  );
});
