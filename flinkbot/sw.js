/* Offline-Hülle FLINK-BOT: erst Netz (immer neueste Fassung), ohne Netz aus dem Speicher. Fremde Adressen werden nicht angefasst. */
const NAME = "flinkbot-v67";
const TEILE = ["./", "index.html", "rein.js", "kern.js", "turbo-kern.js", "turbo.js", "eigen.js", "update.js", "assistent-kraft.js", "selbst.js", "team.js", "schwarm.js", "sammlung.js", "schleuse.js", "mehr.js", "dateien.js", "appbau.js", "lehren.js", "sprache.js", "koennen.js", "koennen-ui.js", "faecher.js", "forscher.js", "forscher-lauf.js", "wahl.js", "sinn.js", "sinn-arbeiter.js", "pruefer.js", "alltag.js", "baumeister.js", "folge.js", "netz.js", "gedaechtnis.js", "uebergabe.js", "assistent.js", "assistent-ui.js", "design.js", "design-gemini.js", "design.css", "haus.js", "wille.js", "pakete.js", "geflecht.js", "wissen.json", "dirigent.js", "iphone.js", "schicht.js", "bauer.js", "bau-reserve.js", "abnahme.js", "abnahme.html", "lib/pdf-6.5.438.min.js", "lib/pdf-6.5.438.worker.min.js", "handbuch.html", "manifest.json", "icon-180.png", "icon-512.png", "gehirn.html", "gehirne.html", "post/eingang.json", "post/auftraege.json", "trainer/motor.js", "trainer/daten.js", "trainer/lauf.js", "trainer/ui.js", "trainer/material/waechter-ueben.json", "trainer/material/waechter-pruefung.json"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(NAME).then((c) => c.addAll(TEILE)).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith("flinkbot-") && x !== NAME).map((x) => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || !u.pathname.includes("/flinkbot/")) return;
  e.respondWith(fetch(e.request).then((r) => { if (r.ok) { const k = r.clone(); caches.open(NAME).then((c) => c.put(e.request, k)); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match("index.html"))));
});
