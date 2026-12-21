#!/usr/bin/env node
/* FLINK-BOT A/B-Probe fürs Finale (Claude, 21.12.2026 13:00). Misst ehrlich: dieselben 5 Aufgaben (flinkbot/tools/ab.json) direkt
   gegen FLINK-BOT, beide Seiten mit denselben Abnahme-Zeilen (flinkbot/pruef.js), vom Code geprüft, ohne KI.
   node flinkbot/tools/ab.js --auftraege            die 5 Aufträge mit Kopfzeile „Abnahme:“ als Funk-Blöcke ausgeben
   node flinkbot/tools/ab.js --post                 die 5 Aufträge zusätzlich in flinkbot/post/auftraege.json (die App holt sie ohne Drive)
   node flinkbot/tools/ab.js --messen <funk.txt> [<direkt.json>] [--json]
        funk.txt   = Funk als Text (FLINK-BOT-ERGEBNIS-Blöcke, auch zu Nr …-H vom Handy)
        direkt.json = {"A-AB-1": "<Antwort der KI selbst>", …}
   Grundsatz: Fehlt eine Seite, heißt sie „fehlt“ und zählt nie als bestanden. Gemessen wird außerdem, wie viele Zeichen die KI
   selbst schreiben musste (direkt: die ganze Antwort; FLINK-BOT: nur der Auftrag). */
const fs = require("fs"), path = require("path");
const P = require("../pruef.js"), ROOT = path.join(__dirname, "..", "..");
const AB = JSON.parse(fs.readFileSync(path.join(__dirname, "ab.json"), "utf8"));

function block(a, von) { return ["AUFTRAG AN FLINK-BOT", "Nr: " + a.nr, "Von: " + (von || "Claude"), "Art: " + a.art, "Abnahme: " + a.abnahme, a.text, "=== ENDE ==="].join("\n"); }
function auftraege(von) { return AB.aufgaben.map((a) => block(a, von)).join("\n\n"); }

/* ERGEBNIS-Blöcke aus dem Funk (Werkbank und App). „…-H“ (vom Handy übernommen) zählt für den Ursprungsauftrag. */
function ergebnisse(funk) {
  const raus = {}, z = String(funk || "").replace(/\r/g, "").split("\n");
  let akt = null, imErg = false;
  z.forEach((x) => {
    if (/^\s*=+\s*FLINK-BOT ERGEBNIS\s*=+\s*$/.test(x)) { akt = { nr: "", t: [] }; imErg = false; return; }
    if (!akt) return;
    if (/^\s*=+\s*ENDE\s*=*\s*$/i.test(x)) { if (akt.nr) raus[akt.nr.replace(/-H$/, "")] = akt.t.join("\n").trim(); akt = null; return; }
    const m = x.match(/^\s*Auf Auftrag:\s*(A-[A-Za-z0-9-]{2,40})\s*$/);
    if (m && !akt.nr) { akt.nr = m[1]; return; }
    if (/^\s*--- ERGEBNIS ---\s*$/.test(x)) { imErg = true; return; }
    if (imErg) akt.t.push(x);
  });
  return raus;
}

function seite(a, text) {
  if (typeof text !== "string" || !text.trim()) return { da: false, kurz: "fehlt", ok: false, gruende: [] };
  const e = P.alle(a.abnahme, { text, quelle: a.text });
  return { da: true, kurz: e.kurz, ok: e.ok, gruende: e.gruende, zeichen: text.trim().length };
}
function messen(funk, direkt) {
  const fb = ergebnisse(funk), d = direkt || {}, zeilen = [];
  let dOk = 0, fOk = 0, dFehlt = 0, fFehlt = 0, dSchreib = 0, fSchreib = 0;
  AB.aufgaben.forEach((a) => {
    const x = seite(a, d[a.nr]), y = seite(a, fb[a.nr]);
    if (x.ok) dOk++; if (y.ok) fOk++; if (!x.da) dFehlt++; if (!y.da) fFehlt++;
    if (x.da) dSchreib += x.zeichen; if (y.da) fSchreib += block(a).length;
    zeilen.push({ nr: a.nr, art: a.art, direkt: x, flinkbot: y });
  });
  const n = AB.aufgaben.length;
  return { n, zeilen, direkt: { bestanden: dOk, fehlt: dFehlt, ki_schreibzeichen: dSchreib }, flinkbot: { bestanden: fOk, fehlt: fFehlt, ki_schreibzeichen: fSchreib },
    kurz: "AB|direkt " + dOk + "/" + n + (dFehlt ? " (" + dFehlt + " fehlt)" : "") + ";FLINK-BOT " + fOk + "/" + n + (fFehlt ? " (" + fFehlt + " fehlt)" : "") + ";KI-Schreibzeichen " + dSchreib + " vs " + fSchreib };
}
module.exports = { AB, block, auftraege, ergebnisse, seite, messen };

if (require.main === module) {
  const a = process.argv.slice(2);
  if (a[0] === "--auftraege") { console.log(auftraege()); }
  else if (a[0] === "--post") {
    const f = path.join(ROOT, "flinkbot", "post", "auftraege.json"), j = JSON.parse(fs.readFileSync(f, "utf8")), da = {};
    (j.auftraege || []).forEach((x) => { da[x.nr] = 1; });
    AB.aufgaben.forEach((x) => { if (!da[x.nr]) j.auftraege.push({ nr: x.nr, von: "Claude", art: x.art, text: x.text }); /* Abnahme bleibt beim Prüfer, das Gehirn sieht sie nie (wie in der Werkbank) */ });
    fs.writeFileSync(f, JSON.stringify(j, null, 1) + "\n"); console.log(j.auftraege.length + " Aufträge in post/auftraege.json");
  } else if (a[0] === "--messen" && a[1]) {
    const funk = fs.readFileSync(a[1], "utf8"), dj = a[2] && a[2] !== "--json" ? JSON.parse(fs.readFileSync(a[2], "utf8")) : {}, r = messen(funk, dj);
    if (a.indexOf("--json") >= 0) console.log(JSON.stringify(r, null, 1));
    else { r.zeilen.forEach((z) => console.log(z.nr + " " + z.art + ": direkt " + z.direkt.kurz + " · FLINK-BOT " + z.flinkbot.kurz)); console.log(r.kurz); }
  } else console.log("Aufruf: node flinkbot/tools/ab.js --auftraege | --post | --messen <funk.txt> [<direkt.json>] [--json]");
}
