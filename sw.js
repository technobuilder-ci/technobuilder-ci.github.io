/* أكاديمية تكنو — service worker بسيط: الصفحة تشتغل من الكاش لو النت قطع */
const CACHE = 'techno-hq-v40-20261218';
const CORE = [
  './', './index.html', './style.css?v=38', './fonts.css?v=38', './app-35.js?v=40', './scene2.js?v=38', './tour.js?v=38', './company.js?v=38', './course.js?v=38', './pi.js?v=38',
  './manifest.json', './img/office-wide-1280.webp', './img/office-mobile.webp', './icons/icon-192.png', './icons/icon-512.png',
  './icons/icon-maskable-512.png', './icons/apple-touch-icon.png',
  './fonts/SLXVc1nY6HkvangtZmpQdkhzfH5lkSscQyyS4J0.woff2', './fonts/SLXVc1nY6HkvangtZmpQdkhzfH5lkSscRiyS.woff2', './fonts/SLXVc1nY6HkvangtZmpQdkhzfH5lkSscSCyS4J0.woff2'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; /* الخطوط وطلبات Gemini تروح للنت مباشرة */

  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req.url, { cache: 'no-store' })
        .then((res) => { const copy = res.clone(); caches.open(CACHE).then((c) => c.put('./index.html', copy)); return res; })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  e.respondWith(
    caches.match(req).then((hit) => {
      const net = fetch(req)
        .then((res) => { if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); } return res; })
        .catch(() => hit);
      return hit || net;
    })
  );
});

self.addEventListener('message', (e) => {
  if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
});
