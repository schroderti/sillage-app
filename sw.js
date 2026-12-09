/* Sillage – Offline-Speicher. Bei jeder neuen Version VERSION hochzählen. */
const VERSION = "sillage-202612092105";
const BILDER = "sillage-bilder-2";   // Name ändern = alle Fotos auf den Handys neu laden
const SHELL = ["./", "index.html", "manifest.webmanifest", "db/duefte.js", "i18n/en-woerter.js", "i18n/sprache.js", "fonts/fonts.css",
  "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION && k !== BILDER).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;   // z. B. Wetter, ntfy: immer live
  // Flaschenfotos: einmal laden, dann aus dem Speicher
  if (u.pathname.includes("/db/img/") || u.pathname.includes("/img/")) {
    // sofort aus dem Speicher zeigen, im Hintergrund nachladen, damit neue Fotos ankommen
    e.respondWith(caches.open(BILDER).then(c => c.match(e.request).then(r => {
      const neu = fetch(e.request, { cache: "no-cache" }).then(res => { if (res.ok) c.put(e.request, res.clone()); return res; });
      if (r) { e.waitUntil(neu.catch(() => {})); return r; }
      return neu;
    })));
    return;
  }
  // App selbst: erst Netz (damit Updates ankommen), ohne Netz aus dem Speicher
  e.respondWith(fetch(e.request).then(res => { if (res.ok) caches.open(VERSION).then(c => c.put(e.request, res.clone())); return res; })
    .catch(() => caches.match(e.request).then(r => r || caches.match("index.html"))));
});
