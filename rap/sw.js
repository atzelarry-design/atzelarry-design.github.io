/* Rap-Maschine offline: zuerst Netz (immer die neueste Fassung), ohne Netz aus dem Speicher. Fremde Adressen werden nicht angefasst. */
const NAME = "rap-v1", DAUER = "rap-daten-1", TEILE = ["./", "index.html", "manifest.webmanifest", "laut.js", "ohr.js", "suche.js", "arbeiter.js", "gehirn.js", "analyse.js", "anbindung.js", "hirn.js", "app.js"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(NAME).then((c) => c.addAll(TEILE)).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith("rap-") && x !== NAME && x !== DAUER).map((x) => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || !u.pathname.includes("/rap/")) return;
  /* Grosses, das sich fast nie aendert, nur einmal laden. Neue Fassung = Zahl in DAUER erhoehen */
  if (/\/daten\/|\/schrift\//.test(u.pathname)) return e.respondWith(caches.open(DAUER).then((c) => c.match(e.request).then((t) => t || fetch(e.request).then((r) => { if (r.ok) c.put(e.request, r.clone()); return r; }))));
  e.respondWith(fetch(e.request).then((r) => { if (r.ok) { const k = r.clone(); caches.open(NAME).then((c) => c.put(u.search ? u.pathname : e.request, k)); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || (e.request.mode === "navigate" ? caches.match("index.html") : Response.error()))));
});
