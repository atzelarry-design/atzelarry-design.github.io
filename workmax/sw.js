/* WORK-MAX offline: zuerst Netz (immer die neueste Fassung), ohne Netz aus dem Speicher. Fremde Adressen werden nicht angefasst. */
const NAME = "workmax-v1", DAUER = "workmax-daten-1", TEILE = ["./", "index.html", "schrift.css", "aussehen.css", "manifest.webmanifest", "teile/ai-rmy.js", "teile/zentrale.js", "teile/wissen.js", "teile/quellen.js", "teile/werkzeuge.js", "teile/bausteine.js", "teile/kern.js", "teile/ki.js", "teile/steuer.js", "teile/schleuse.js", "teile/mehr.js", "teile/koennen.js", "teile/dateien.js", "teile/lernen.js", "teile/lernraum.js", "teile/oberflaeche.js"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(NAME).then((c) => c.addAll(TEILE)).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith("workmax-") && x !== NAME && x !== DAUER).map((x) => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || !u.pathname.includes("/workmax/")) return;
  /* Grosses, das sich fast nie aendert, nur einmal laden. Neue Fassung = Zahl in DAUER erhoehen */
  if (/\/pdf\//.test(u.pathname)) return e.respondWith(caches.open(DAUER).then((c) => c.match(e.request).then((t) => t || fetch(e.request).then((r) => { if (r.ok) c.put(e.request, r.clone()); return r; }))));
  e.respondWith(fetch(e.request).then((r) => { if (r.ok) { const k = r.clone(); caches.open(NAME).then((c) => c.put(u.search ? u.pathname : e.request, k)); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || (e.request.mode === "navigate" ? caches.match("index.html") : Response.error()))));
});
