#!/usr/bin/env node
/* Griff zum Handy: FLINK-BOTs Werkzeuge ohne KI, für jede KI mit Rechner. Spart teure Tokens, weil Code statt Modell arbeitet.
   node flinkbot/tools/flink.js                      Liste
   node flinkbot/tools/flink.js folien  in.md out.pptx
   node flinkbot/tools/flink.js word    in.md out.docx
   node flinkbot/tools/flink.js pdf     in.md out.pdf        ("# Titel", dann "## Kapitel")
   node flinkbot/tools/flink.js daten   tabelle.csv          fertige Kennzahlen
   node flinkbot/tools/flink.js diagramm in.txt out.svg
   node flinkbot/tools/flink.js termin  "Erinnere mich morgen um 8 Uhr an X" out.ics
   node flinkbot/tools/flink.js rechne  "17 % von 2.340"     Rechenkern und Rezepte
   node flinkbot/tools/flink.js kette   "such X > kurz 80 > prüf > folien 6"   Zellensprache: legt die Zeile geprüft als Auftrag ab
   node flinkbot/tools/flink.js auftrag Ziel "Ergebnis, das du brauchst"   Dirigent: zerlegt, verteilt, prüft, fügt zusammen
   node flinkbot/tools/flink.js auftrag Art "Text"           legt einen Auftrag für das Handy in post/auftraege.json
   node flinkbot/tools/flink.js antwort NR funk.txt          holt das Ergebnis aus dem gelesenen Funk-Text */
const fs = require("fs"), path = require("path"), D = path.join(__dirname, ".."), X = require("../koennen.js"), M = require("../mehr.js"), K = require("../kern.js"), R = require("../forscher.js"), B = require("../bauer.js"), S = require("../bau-reserve.js"), vm = require("vm"), Z = require("../sprache.js");
const [art, a, b] = process.argv.slice(2), lies = p => fs.readFileSync(p, "utf8"), raus = (p, d) => { fs.writeFileSync(p, d); console.log("fertig: " + p + " (" + d.length + " Zeichen)"); };
const ARTEN = ["Entwurf", "Zusammenfassen", "Testfragen", "Gegenlesen", "Briefing", "Recherche", "App", "Programm", "Rechnen", "Kette", "Ziel", "Idee", "Bau", "Erledigen"];
const ablegen = (art, text) => { const p = path.join(D, "post/auftraege.json"), j = JSON.parse(lies(p)), nr = "A-CLAUDE-" + new Date().toISOString().replace(/\D/g, "").slice(4, 14); j.stand = new Date().toISOString().slice(0, 16).replace("T", " "); j.auftraege = j.auftraege.concat([{ nr, von: "Claude", art, text }]).slice(-30); fs.writeFileSync(p, JSON.stringify(j, null, 1) + "\n"); console.log(nr + "\nACHTUNG: Das Projekt ist öffentlich. Nichts Privates in den Auftrag. Jetzt committen und pushen."); };
const T = {
  folien: () => { const r = X.pptx(lies(a), M.zip); raus(b, r.inhalt); console.log(r.folien + " Folien"); },
  word: () => raus(b, M.docx(lies(a))),
  pdf: () => { const t = lies(a), bl = [], ti = (t.match(/^#\s+(.+)/m) || [, "Dokument"])[1]; t.replace(/^#\s+.+\n?/m, "").split(/\n\s*\n|\n(?=#|\s*[-*•]\s)/).forEach(z => { z = z.trim(); if (!z) return; const h = z.match(/^#{2,4}\s+(.+)/); bl.push(h ? { art: "h1", t: h[1] } : /^[-*•]\s/.test(z) ? { art: "li", t: z.replace(/^[-*•]\s+/, "").replace(/\n/g, " ") } : { art: "p", t: z.replace(/\n/g, " ") }); }); const r = R.pdf({ titel: ti, frage: "", datum: new Date().toLocaleDateString("de-DE", { day: "numeric", month: "long", year: "numeric" }), unter: "", bloecke: bl, links: null, schlicht: 1 }); raus(b, r.inhalt); console.log(r.seiten + " Seiten"); },
  daten: () => { const r = X.auswerten(lies(a)); console.log(r ? r.text : "Keine Tabelle erkannt"); },
  diagramm: () => { const d = X.diaLesen(lies(a)); if (!d) throw new Error("Kein Diagramm erkannt. " + X.DIA_REGEL); raus(b, X.dia(d)); },
  termin: () => { const e = X.termin(a, Date.now()); if (!e) throw new Error("Zeit nicht erkannt"); raus(b, X.ics(e, Date.now())); console.log(e.titel + ", " + new Date(e.start).toLocaleString("de-DE") + (e.wieder ? ", " + e.wieder : "")); },
  rechne: () => { const k = K.weiche(a, new Date()); if (k) return console.log(k.antwort); const x = B.LISTE.find(y => y.rezept && y.muster.test(a)); if (!x) return console.log("Kein Werkzeug passt"); const c = vm.createContext({}); vm.runInContext(S[x.id], c); c.e = a; console.log(vm.runInContext("baustein(e)", c) || "Kein Werkzeug passt"); },
  kette: () => { const r = Z.lesen(a); if (r.f) throw new Error(r.f); ablegen("Kette", Z.fest(a)); },
  auftrag: () => { if (ARTEN.indexOf(a) < 0) throw new Error("Art muss sein: " + ARTEN.join(", ")); if (a === "Kette") return T.kette(); ablegen(a, b); },
  antwort: () => { const t = lies(b).replace(/\\n/g, "\n").replace(/\\([=+|\-_*.])/g, "$1"), i = t.lastIndexOf("Auf Auftrag: " + a); if (i < 0) return console.log("Noch keine Antwort für " + a); const e = t.indexOf("--- ERGEBNIS ---", i), z = t.indexOf("=== ENDE ===", i); console.log(t.slice(e < 0 ? i : e + 16, z < 0 ? undefined : z).trim()); }
};
if (T[art]) { try { T[art](); } catch (e) { console.error("Fehler: " + e.message); process.exit(1); } } else console.log(lies(__filename).split("*/")[0].split("/*")[1].trim() + "\nArten für auftrag: " + ARTEN.join(", "));
