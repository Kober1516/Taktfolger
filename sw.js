// Taktfolger offline (v3): online immer die neueste Seite holen, offline aus dem Speicher
const CACHE = "taktfolger-v3";
const FILES = ["./", "./sw.js"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache: "reload"}))))); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  if (url.pathname.endsWith(".bin") || url.pathname.endsWith("stuecke.json")) return; // Videos landen in der App-Datenbank
  const isPage = e.request.mode === "navigate" || url.pathname.endsWith("/") || url.pathname.endsWith("index.html");
  const key = isPage ? "./" : url.pathname;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    try {
      const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 4000);
      const r = await fetch(e.request, {cache: "no-store", signal: ctl.signal}); clearTimeout(t);
      if (r.ok) c.put(key, r.clone());
      return r;
    } catch (err) {
      return (await c.match(key)) || Response.error();
    }
  })());
});
