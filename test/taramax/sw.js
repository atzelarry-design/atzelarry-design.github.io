/* TARAMAX offline: zuerst Netz (immer die neueste Fassung), ohne Netz aus dem Speicher. Fremde Adressen werden nicht angefasst. */
const NAME = "tmtest-v5", DAUER = "tmtest-daten-1", TEILE = ["./", "index.html", "schrift.css", "aussehen.css", "manifest.webmanifest", "teile/ai-rmy.js", "teile/zentrale.js", "teile/wissen.js", "teile/quellen.js", "teile/werkzeuge.js", "teile/bausteine.js", "teile/kern.js", "teile/ki.js", "teile/steuer.js", "teile/schleuse.js", "teile/mehr.js", "teile/koennen.js", "teile/dateien.js", "teile/lernen.js", "teile/oberflaeche.js", "teile/hochschule.js", "teile/boten.js", "teile/kennen.js", "teile/kompass.js", "teile/sauber.js", "teile/sauberraum.js", "teile/aufbruch.js", "teile/werkstatt.js", "teile/mitschrift.js", "teile/mitschreiben.js", "teile/ohr-arbeiter.js", "teile/lernraum.js", "teile/uniraum.js"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(NAME).then((c) => c.addAll(TEILE)).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith("tmtest-") && x !== NAME && x !== DAUER && x !== "tmtest-ohr").map((x) => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  /* Rechenkern fuers Mitschreiben (onnxruntime, feste Fassung bei jsDelivr): einmal laden, dann aus dem Speicher. Sonst geht "ohne Internet" nur, solange der Browser ihn zufaellig noch hat. */
  if (e.request.method === "GET" && u.origin === "https://cdn.jsdelivr.net" && /^\/npm\/onnxruntime-web@[^/]+\/dist\/ort-wasm[^/]*\.(wasm|mjs)$/.test(u.pathname)) return e.respondWith(caches.open(DAUER).then((c) => c.match(e.request.url).then((t) => t || fetch(e.request.url, { mode: "cors", credentials: "omit" }).then((r) => { if (r.ok) c.put(e.request.url, r.clone()); return r; }))));
  if (e.request.method !== "GET" || u.origin !== location.origin || !u.pathname.includes("/test/taramax/")) return;
  /* Grosses, das sich fast nie aendert, nur einmal laden. Neue Fassung = Zahl in DAUER erhoehen */
  if (/\/(pdf|ocr)\//.test(u.pathname)) return e.respondWith(caches.open(DAUER).then((c) => c.match(e.request).then((t) => t || fetch(e.request).then((r) => { if (r.ok) c.put(e.request, r.clone()); return r; }))));
  e.respondWith(fetch(e.request).then((r) => { if (r.ok) { const k = r.clone(); caches.open(NAME).then((c) => c.put(u.search ? u.pathname : e.request, k)); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || (e.request.mode === "navigate" ? caches.match((/\/(freundin|bruder)\//.exec(u.pathname) || ["", ""])[1] ? /\/(freundin|bruder)\//.exec(u.pathname)[1] + "/index.html" : "index.html") : Response.error()))));
});
