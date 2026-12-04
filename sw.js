// Taktfolger offline: Seite aus dem Speicher laden, im Hintergrund aktualisieren
const CACHE = "taktfolger-v2";
const FILES = ["./", "./index.html", "./sw.js"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(self.clients.claim()); });
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  if (url.pathname.endsWith(".bin") || url.pathname.endsWith("stuecke.json")) return; // Videos landen in der App-Datenbank, nicht im Cache
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(e.request, {ignoreSearch: true});
    const net = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }).catch(() => null);
    return hit || (await net) || (url.pathname.endsWith("/") ? c.match("./index.html") : Response.error());
  }));
});
