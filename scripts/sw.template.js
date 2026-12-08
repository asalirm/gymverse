// Offline support for QAWAM. Generated into docs/sw.js by scripts/build-pwa.mjs.
const CACHE = "qawam-__VERSION__";
const SHELL = ["./", "index.html", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png"];
// Exercise photos (img/) are cached on first view by the fetch handler below.

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => (k.startsWith("qawam-") || k.startsWith("iron-log-")) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.pathname.endsWith("/version.json")) return; // never cached
  // Pages: network first so updates arrive, cached copy when the gym has no signal.
  if (req.mode === "navigate") {
    // cache each page under its own address, so the frozen previous version (prev/) never replaces the current app
    const isRoot = url.pathname === new URL("./", self.registration.scope).pathname || url.pathname.endsWith("/index.html") && !url.pathname.includes("/prev/");
    // always ask the server (bypassing the browser's 10-minute page cache) so updates show up straight away
    e.respondWith(fetch(req.url, { cache: "no-cache", credentials: "same-origin" }).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(isRoot ? "index.html" : req, c)); return r; })
      .catch(() => (isRoot ? caches.match("index.html") : caches.match(req))));
    return;
  }
  // Fonts and app files: cache first, refresh in the background.
  if (url.origin === location.origin || url.hostname.endsWith("fonts.googleapis.com") || url.hostname.endsWith("fonts.gstatic.com")) {
    e.respondWith(caches.match(req).then(hit => {
      const net = fetch(req).then(r => { if (r.ok || r.type === "opaque") { const c = r.clone(); caches.open(CACHE).then(x => x.put(req, c)); } return r; }).catch(() => hit);
      return hit || net;
    }));
  }
});

// Tapping the rest-timer notification brings the app back.
self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(list => {
    const c = list.find(w => !w.url.includes("/prev/")); return c ? c.focus() : self.clients.openWindow("./");
  }));
});
