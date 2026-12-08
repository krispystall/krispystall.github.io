// KRISPY POS – lets the app open even when the stall has no internet.
// Always tries the internet first (so updates arrive), and falls back to the saved copy.
var CACHE = 'krispy-v2';
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var u = new URL(req.url);
  var mine = u.origin === location.origin || u.hostname === 'cdn.jsdelivr.net' || u.hostname === 'cdnjs.cloudflare.com';
  if (!mine) return; // Supabase and Telegram traffic is never cached
  e.respondWith(
    fetch(req).then(function (res) {
      var copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put(req, copy); });
      return res;
    }).catch(function () {
      return caches.match(req, { ignoreSearch: true });
    })
  );
});
