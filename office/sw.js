/* مكتب المشاريع — SW v10
   HTML: network-first (2.5s timeout) so a reachable network always wins.
   Assets: cache-first, refreshed in the background.
   Activate: skipWaiting + clients.claim + delete every older cache. */
var C = 'office-v36';
var A = ['index.html', 'style-33.css', 'app-36.js', 'data.js?v=32', 'manifest.json?v=32',
  'f1n-eacde989.webp', 'f1d-23ace5a1.webp', 'mgr-face-8374951e.webp', 'walker-20e9fa7b.webp',
  'sc-dev-919e90d4.webp', 'sc-board-56543725.webp', 'sc-mgr-d277551f.webp', 'sc-pres-a03fec9d.webp', 'sc-ext-84313d65.webp', 'sc-break-537492fb.webp',
  'icon-192-ac4fc9fe.png', 'icon-512-74d7d38b.png'];

self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(C).then(function (c) {
    return Promise.all(A.map(function (u) { return c.add(u).catch(function () {}); }));
  }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.map(function (k) { return k === C || !/^office-v?\d+$/.test(k) ? null : caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

function shell() {
  return caches.open(C).then(function (c) { return c.match('index.html'); }).then(function (r) {
    return r || new Response('<!doctype html><meta charset="utf-8"><title>offline</title><p>offline</p>',
      { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
  });
}

function networkFirst(req) {
  return new Promise(function (resolve) {
    var settled = false;
    var t = setTimeout(function () {
      if (settled) return; settled = true; shell().then(resolve);
    }, 2500);
    fetch(req, { cache: 'no-store' }).then(function (res) {
      if (settled) return; settled = true; clearTimeout(t);
      if (res && res.status === 200) {
        var copy = res.clone();
        caches.open(C).then(function (c) { c.put('index.html', copy); }).catch(function () {});
      }
      resolve(res);
    }).catch(function () {
      if (settled) return; settled = true; clearTimeout(t);
      shell().then(resolve);
    });
  });
}

function cacheFirst(req) {
  return caches.open(C).then(function (c) { return c.match(req); }).then(function (hit) {
    if (hit && /-[0-9a-f]{8,10}\.(webp|png|mp4|js)$/.test(new URL(req.url).pathname)) return hit;
    var net = fetch(req).then(function (res) {
      if (res && res.status === 200 && res.type === 'basic') {
        var copy = res.clone();
        caches.open(C).then(function (c) { c.put(req, copy); }).catch(function () {});
      }
      return res;
    }).catch(function () { return hit; });
    return hit || net;
  });
}

function netFirstData(req) {
  return fetch(req, { cache: 'no-store' }).then(function (res) {
    if (res && res.status === 200) {
      var copy = res.clone();
      caches.open(C).then(function (c) { c.put(req, copy); }).catch(function () {});
    }
    return res;
  }).catch(function () { return caches.open(C).then(function (c) { return c.match(req); }); });
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || req.headers.has('range')) return;
  var isNav = req.mode === 'navigate' ||
    ((req.headers.get('accept') || '').indexOf('text/html') > -1);
  if (req.url.indexOf('data-live.js') > -1) { e.respondWith(netFirstData(req)); return; }
  if (isNav) e.respondWith(networkFirst(req));
  else e.respondWith(cacheFirst(req));
});
