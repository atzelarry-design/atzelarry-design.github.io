/* Rap-Automat offline: zuerst Netz (immer die neueste Fassung), ohne Netz aus dem Speicher. Fremde Adressen werden nicht angefasst. */
const NAME = "rapautomat-v12", TEILE = ["./", "index.html", "schrift.css", "aussehen.css", "rap.css", "datenschutz.html", "manifest.webmanifest", "icon-192.png", "apple-touch-icon.png", "teile/zeichen.js", "teile/ki.js", "teile/wege.js", "teile/melden.js", "teile/laut.js", "teile/ohr.js", "teile/gehirn.js", "teile/analyse.js", "teile/methode.js", "teile/witz.js", "teile/automat.js", "teile/werk.js", "teile/favoriten.js", "teile/ich.js", "teile/leben.js", "teile/wissen.js", "teile/stil.js", "teile/hoeren.js", "teile/kind.js", "teile/start.js", "teile/bausatz.js", "teile/suche.js", "teile/daten/frech.json", "teile/daten/syn.json", "teile/daten/fach.json", "teile/daten/woerter.json", "teile/daten/saetze.json"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(NAME).then((c) => c.addAll(TEILE)).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith("rapautomat-v") && x !== NAME).map((x) => caches.delete(x)))).catch(() => {}).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || !u.pathname.includes("/e272-73/")) return;
  e.respondWith(fetch(e.request).then((r) => { if (r.ok) { const k = r.clone(); caches.open(NAME).then((c) => c.put(u.search ? u.pathname : e.request, k)); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || (e.request.mode === "navigate" ? caches.match("index.html") : Response.error()))));
});
