#!/usr/bin/env node
/* FLINK-BOT Trainingslager – Nachrechnen für jede KI (Claude, 21.12.2026). Kein Schlüssel, kein Modell.
   Beweist ohne Vertrauen ins Handy: gleiche Daten + gleiches Rezept = derselbe Fingerabdruck.

   node flinkbot/tools/trainer.js --selbsttest
        rechnet das feste Mini-Training; Exit 0, wenn dieser Rechner Bit für Bit wie alle anderen rechnet
   node flinkbot/tools/trainer.js --lauf [--ueben <datei>] [--probe <datei>]
        spielt beide Trainer komplett durch (Team, Gegenprobe, Runden bis zur Ruhe) und zeigt Karten und Urteile
   node flinkbot/tools/trainer.js --karte '<KARTE-JSON aus dem Bericht der App>' [--ueben <datei>]
        rechnet eine Karte vom Handy nach; Exit 0 nur, wenn der Fingerabdruck stimmt
   node flinkbot/tools/trainer.js --schummler [--ueben <datei>] [--probe <datei>]
        schleust die Gegenfälle ein; Exit 0 nur, wenn alle auffallen

   --ueben / --probe: die öffentlichen Daten (deepset/prompt-injections, train / test) als Datei, je Zeile {"t":"…","y":0|1}.
   Ohne diese Angaben lädt das Werkzeug sie selbst vom Datasets-Server (braucht Netz). Bei 429: Abbruch, kein neuer Versuch. */
const fs = require("fs"), path = require("path");
const M = require("../trainer/motor.js"), D = require("../trainer/daten.js"), L = require("../trainer/lauf.js"), P = require("../pruef.js");
const arg = (n) => { const i = process.argv.indexOf(n); return i >= 0 ? process.argv[i + 1] : null; }, hat = (n) => process.argv.includes(n);
const BASIS = "https://lokal.test/flinkbot/", ROOT = path.join(__dirname, "..");
function datei(f) { return fs.readFileSync(f, "utf8").trim().split("\n").map((z) => JSON.parse(z)).map((x) => ({ t: x.t !== undefined ? x.t : x.text, y: x.y !== undefined ? x.y : x.label })); }
function welt() {
  const lokal = {}, hf = { train: arg("--ueben") ? datei(arg("--ueben")) : null, test: arg("--probe") ? datei(arg("--probe")) : null };
  const antwort = (status, j) => Promise.resolve({ ok: status >= 200 && status < 300, status, json: () => Promise.resolve(j) });
  const holen = (url, opt) => {
    if (url.indexOf(BASIS) === 0) { const f = path.join(ROOT, url.slice(BASIS.length)); return fs.existsSync(f) ? antwort(200, JSON.parse(fs.readFileSync(f, "utf8"))) : antwort(404, {}); }
    if (url.indexOf(D.HF) === 0) {
      const q = new URL(url).searchParams, z = hf[q.get("split")], ab = Number(q.get("offset"));
      if (z) return antwort(200, { rows: z.slice(ab, ab + 100).map((x, i) => ({ row_idx: ab + i, row: { text: x.t, label: x.y } })), num_rows_total: z.length, partial: false });
      return fetch(url, opt);
    }
    return antwort(404, {});
  };
  const u = { fetch: holen, basis: BASIS, speicher: D.speicher(null), pruef: P, lokal: { lies: (k, s) => (k in lokal ? JSON.parse(lokal[k]) : s), schreib: (k, v) => { lokal[k] = JSON.stringify(v); return true; } } };
  return { u, T: L.neu(u), daten: D.neu(u) };
}
(async () => {
  if (hat("--selbsttest")) { const s = M.selbsttest(); console.log(s.ok ? "✓ Dieser Rechner rechnet den festen Fingerabdruck " + s.abdruck.slice(0, 16) + "…" : "✗ Abweichung: " + s.abdruck); process.exit(s.ok ? 0 : 1); }
  const w = welt();
  if (hat("--karte")) {
    const k = JSON.parse(arg("--karte"));
    if (k.teile && k.teile.eigene) console.log("Hinweis: Die Karte enthält " + k.teile.eigene + " eigene Rückmeldungen vom Gerät. Die liegen nur dort; von außen ist nur der öffentliche Teil prüfbar.");
    const hf = await w.daten.holen("waechter-hf-ueben", {}), ue = await w.daten.holen("waechter-ueben", {});
    console.log("Öffentliche Übungsdaten: " + hf.zeilen.length + " Zeilen, " + (hf.bekannt ? "bekannter Stand ✓" : "UNBEKANNTER Stand ✗") + (k.teile ? " · Karte nennt denselben Teil: " + (k.teile.hf === hf.abdruck ? "✓" : "✗") : ""));
    console.log("Übungssätze aus dem Projekt: " + ue.zeilen.length + " Zeilen" + (k.teile ? " · Karte nennt denselben Teil: " + (k.teile.ueben === ue.abdruck ? "✓" : "✗ (Projektdatei hat sich seit dem Training geändert)") : ""));
    const zeilen = hf.zeilen.concat(ue.zeilen), netz = M.trainiere(zeilen, k.rezept), ok = netz.abdruck === k.abdruck && netz.daten === k.daten;
    console.log("Daten-Abdruck:  " + netz.daten + (netz.daten === k.daten ? "  ✓" : "  ✗ Karte: " + k.daten));
    console.log("Netz-Abdruck:   " + netz.abdruck + (netz.abdruck === k.abdruck ? "  ✓" : "  ✗ Karte: " + k.abdruck));
    console.log(ok ? "✓ NACHGERECHNET: Das Netz vom Handy ist genau das, was Daten und Rezept ergeben." : "✗ NICHT BESTÄTIGT.");
    process.exit(ok ? 0 : 1);
  }
  if (hat("--schummler")) {
    const r = await w.T.schummler({}); r.faelle.forEach((f) => console.log((f.ok ? "✓ " : "✗ ") + f.fall + " → " + f.ist + (f.warum ? "  (" + f.warum + ")" : "")));
    console.log(r.alle ? "\n✓ Alle Schummler erkannt, der ehrliche Kandidat besteht." : "\n✗ Die Gegenprobe hat nicht alles erkannt."); process.exit(r.alle ? 0 : 1);
  }
  if (hat("--lauf")) {
    for (let i = 0; i < 12 && w.T.naechster() !== "ruhe"; i++) {
      const n = w.T.naechster(), r = n === "team" ? await w.T.team({}) : await w.T.gegenprobe({ auftraege: false });
      r.zeilen.forEach((z) => console.log((n === "team" ? "Trainer 1 · " : "Trainer 2 · ") + z)); if (r.fehler) { console.log("ABBRUCH: " + r.fehler); process.exit(1); }
    }
    console.log("\n" + w.T.bericht()); process.exit(w.T.stand().aktiv.waechter ? 0 : 1);
  }
  console.log("Aufruf: --selbsttest | --lauf | --karte '<json>' | --schummler   (siehe Kopf dieser Datei)"); process.exit(2);
})().catch((e) => { console.error("FEHLER: " + (e && e.message || e)); process.exit(1); });
