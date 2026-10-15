/* Statera sin red. Lo propio va primero a la red (cada deploy se ve al
   instante) y, si no hay, sale de la caché; las fuentes y Lenis, que no
   cambian para una misma dirección, salen de la caché primero. Se cachea al
   instalar lo indispensable y el resto a medida que se pide. */

var CACHE = 'statera-v13'; // v13: compartir sin scroll en el diálogo, con «Ver completa»; velo centrado
var BASE = ['./', 'index.html', 'css/app.css', 'js/escalas.js', 'js/bayes.js', 'js/casos.js', 'js/enciclopedia.js', 'js/app.js',
  'manifest.webmanifest', 'icons/icono-192.png',
  'https://cdn.jsdelivr.net/npm/lenis@1.3.21/dist/lenis.min.js'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(BASE); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

function guardar(req, res) {
  if (res && (res.ok || res.type === 'opaque')) {
    var copia = res.clone();
    caches.open(CACHE).then(function (c) { c.put(req, copia); });
  }
  return res;
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var propio = new URL(req.url).origin === self.location.origin;
  if (propio) {
    e.respondWith(fetch(req).then(function (res) { return guardar(req, res); }).catch(function () {
      return caches.match(req, { ignoreSearch: true }).then(function (r) {
        return r || (req.mode === 'navigate' ? caches.match('./') : Response.error());
      });
    }));
  } else {
    e.respondWith(caches.match(req).then(function (r) {
      return r || fetch(req).then(function (res) { return guardar(req, res); });
    }));
  }
});
