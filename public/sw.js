// Relish service worker: makes the installed app open offline and load fast, without ever serving stale pages.
// - Pages (navigations): network first; if offline, the last copy of that page, else the cached home page.
// - Built files under /assets/ (their names carry a content hash, so they never change): cache first.
// - Other same-origin files (images, JSON, fonts): served from cache if present, refreshed in the background.
// - Never cached: /api/ (live answers), other sites, anything that is not a GET.
// To retire it: bump VERSION and make the fetch handler return early; or delete this file and the registration
// in src/main.jsx (browsers then drop it on their next update check).
const VERSION = "relish-sw-1";
const SHELL = ["/", "/manifest.webmanifest", "/icons/favicon.svg", "/icons/relish-192.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin || url.pathname.startsWith("/api/") || url.pathname === "/versions.json") return;
  if (req.mode === "navigate") {
    e.respondWith(fetch(req).then((res) => {
      const copy = res.clone();
      if (res.ok) caches.open(VERSION).then((c) => c.put(req, copy));
      return res;
    }).catch(() => caches.match(req).then((hit) => hit || caches.match("/"))));
    return;
  }
  if (url.pathname.startsWith("/assets/")) {
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      const copy = res.clone();
      if (res.ok) caches.open(VERSION).then((c) => c.put(req, copy));
      return res;
    })));
    return;
  }
  e.respondWith(caches.match(req).then((hit) => {
    const net = fetch(req).then((res) => {
      const copy = res.clone();
      if (res.ok) caches.open(VERSION).then((c) => c.put(req, copy));
      return res;
    }).catch(() => hit);
    return hit || net;
  }));
});
