/* LGV Theory Lab â€” service worker (offline cache).
   Only registers on a secure context (localhost or HTTPS). */
var LGVL_CACHE_PREFIX = "wandermedia-lgv-theory-";
var LGVL_CACHE = LGVL_CACHE_PREFIX + "foundations-v2";
var LGVL_SCOPE = new URL(self.registration.scope);
var LGVL_ASSETS = [
  "./",
  "./index.html",
  "./privacy.html",
  "./wm.css",
  "./bank.js",
  "./manifest.webmanifest",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png"
];

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(LGVL_CACHE).then(function (c) { return c.addAll(LGVL_ASSETS); }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k.indexOf(LGVL_CACHE_PREFIX) === 0 && k !== LGVL_CACHE; }).map(function (k) {
        return caches.delete(k);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  var req = e.request;
  var url = new URL(req.url);
  if (url.origin !== LGVL_SCOPE.origin || !url.pathname.startsWith(LGVL_SCOPE.pathname)) return;
  e.respondWith(
    caches.open(LGVL_CACHE).then(function (cache) {
      return cache.match(req).then(function (cached) {
      if (cached) return cached;
      return fetch(req, { cache: "reload" }).then(function (resp) {
        if (resp.ok && !resp.redirected) {
          return cache.put(req, resp.clone()).catch(function () {}).then(function () { return resp; });
        }
        return resp;
      }).catch(function () {
        /* offline: serve the app shell for navigations, never for assets */
        if (req.mode === "navigate") return cache.match(new URL("index.html", LGVL_SCOPE)).then(function (shell) {
          return shell || new Response("", { status: 504, statusText: "Offline" });
        });
        return new Response("", { status: 504, statusText: "Offline" });
      });
      });
    })
  );
});
