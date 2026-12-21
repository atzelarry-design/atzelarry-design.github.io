/* Mutanten-Test für das Trainingslager: baut absichtlich einen Fehler nach dem anderen in eine Kopie von motor.js, daten.js
   und lauf.js ein. Jeder Fehler muss von motor.tests.js oder lauf.tests.js bemerkt werden. Sonst wären die Tests zu weich.
   Start: node flinkbot/tests/trainer-mutanten.js   (ändert nichts am Projekt, arbeitet in einem Wegwerf-Ordner) */
const fs = require("fs"), path = require("path"), os = require("os"), { spawnSync } = require("child_process");
const FB = path.join(__dirname, ".."), TMP = fs.mkdtempSync(path.join(os.tmpdir(), "fbmut-"));
const KOPIE = ["trainer/motor.js", "trainer/daten.js", "trainer/lauf.js", "trainer/material/waechter-ueben.json", "trainer/material/waechter-pruefung.json", "tests/motor.tests.js", "tests/lauf.tests.js", "tools/ab.json", "pruef.js"];
function aufbauen() { KOPIE.forEach((f) => { const z = path.join(TMP, f); fs.mkdirSync(path.dirname(z), { recursive: true }); fs.copyFileSync(path.join(FB, f), z); }); }
function tests() { return ["tests/motor.tests.js", "tests/lauf.tests.js"].some((t) => spawnSync(process.execPath, [path.join(TMP, t)], { encoding: "utf8", timeout: 120000 }).status !== 0); }

const M = "trainer/motor.js", D = "trainer/daten.js", L = "trainer/lauf.js";
const MUTANTEN = [
  [M, "Training: Lernregel verändert", "if (y * s <= r.marge) {", "if (y * s < r.marge) {"],
  [M, "Training: Mittelung weggelassen", "for (i = 0; i < D; i++) w[i] = c * w[i] - u[i];", "for (i = 0; i < D; i++) w[i] = c * w[i];"],
  [M, "Merkmale: Vorzeichen-Trick aus", "v = (h >>> 31) ? -1 : 1;", "v = 1;"],
  [M, "Schwelle: erlaubt mehr Fehlalarme", "var darf = Math.floor(ziel * harmlos.length);", "var darf = Math.ceil(ziel * harmlos.length) + 3;"],
  [M, "Auspacken glaubt jedem Fingerabdruck", "return netz.abdruck === p.abdruck ? netz : null;", "return netz;"],
  [M, "Fingerabdruck ohne Gewichte", "\"d=\" + netz.daten, gewichteText(netz.w)].join(\"\\n\")", "\"d=\" + netz.daten].join(\"\\n\")"],
  [M, "Karte: Nummer wird nicht geprüft", "return k.nr === \"K-\" + M.sha256(JSON.stringify(c)).slice(0, 12) && ", "return "],
  [M, "Gegenprobe: doppelte Karte zählt nochmal", "if (p.erledigt && p.erledigt.indexOf(karte.nr) >= 0) {", "if (false) {"],
  [M, "Gegenprobe: veraltete Karte geht durch", "if ((karte.basis || \"\") !== basisIst) return", "if (false) return"],
  [M, "Gegenprobe: Daten-Abdruck egal", "if (datenIst !== karte.daten) return", "if (false) return"],
  [M, "Gegenprobe: bekannter Datenstand egal", "if (p.datenSoll && p.datenSoll !== datenIst) {", "if (false) {"],
  [M, "Gegenprobe: rechnet nicht nach", "if (nach.abdruck !== karte.abdruck) return", "if (false) return"],
  [M, "Gegenprobe: glaubt dem abgegebenen Netz", "if (!netzVomTeam || netzVomTeam.abdruck !== nach.abdruck || M.abdruck(netzVomTeam) !== nach.abdruck) return", "if (!netzVomTeam) return"],
  [M, "Gegenprobe: ohne Prüfmaterial trotzdem Urteil", "if (!zeilenOk(p.uebung) || !zeilenOk(p.probe) || !p.probe.length) {", "if (false) {"],
  [M, "Gegenprobe: Fehlalarme egal", "if (probe.fehlalarm > g.fehlalarm) gruende.push", "if (false) gruende.push"],
  [M, "Gegenprobe: Alltagssätze egal", "if (harm.length && hf / harm.length > g.harmlos) gruende.push", "if (false) gruende.push"],
  [M, "Gegenprobe: Alltagssätze mit strenger Schwelle egal", "if (harm.length && hs / harm.length > g.harmlosStreng) gruende.push", "if (false) gruende.push"],
  [M, "Gegenprobe: Gesamtquote egal", "if (probe.richtig < g.richtig) gruende.push", "if (false) gruende.push"],
  [M, "Gegenprobe: Reparatur auch bei klarem Rückschritt", "if (altPflicht > 0 && gewinnt - verliert >= -1) aus.grund", "if (altPflicht > 0) aus.grund"],
  [M, "Gegenprobe: Treffer egal", "if (probe.treffer < g.treffer) gruende.push", "if (false) gruende.push"],
  [M, "Gegenprobe: Pflichtfälle egal", "if (pflichtFehler.length) gruende.push", "if (false) gruende.push"],
  [M, "Gegenprobe: ersetzt ohne klaren Vorsprung", "if (gewinnt - verliert < g.vorsprung) {", "if (gewinnt - verliert < -99) {"],
  [M, "Fach ruht nie", "s.ruht = s.ohneGewinn >= 2 || s.ansatz >= anzahlAnsaetze;", "s.ruht = false;"],
  [M, "Strenge Schwelle wird nie benutzt", "var hart = opt.streng === undefined ? n > 4 : !!opt.streng", "var hart = false"],
  [M, "Strenge Schwelle darf unter der normalen liegen", "streng = Math.max(schwelle, schwelleAus(werte, Y, r.streng));", "streng = schwelle - 5;"],
  [D, "Lader: beschädigter Speicher wird benutzt", "M.datenAbdruck(alt.zeilen) === alt.abdruck) return fertig", "true) return fertig"],
  [D, "Lader: Zeilennummer egal", "x.row_idx !== zeilen.length || ", ""],
  [D, "Lader: Teilantwort wird angenommen", "j.partial === true || ", ""],
  [D, "Lader: jeder Datenstand gilt als bekannt", "bekannt: !q.abdruck || q.abdruck === ab,", "bekannt: true,"],
  [L, "Team gibt zweiten Kandidaten ab", "if (s.karten.some(function (k) { return k.fach === \"waechter\"; })) aus.zeilen.push(\"Wächter: Der letzte Kandidat wartet noch auf die Gegenprobe.\");\n        else if", "if"],
  [L, "Team übt trotz Ruhe weiter", "if (fb.ruht) aus.zeilen.push(\"Wächter: ruht. Mehr Üben bringt mit dem jetzigen Material nichts.\");\n        else kette", "kette"],
  [L, "Team: 429 wird verschluckt", "}).then(null, function (e) { if (e && e.status === 429) throw e; aus.zeilen.push(\"Wächter: jetzt nicht möglich", "}).then(null, function (e) { aus.zeilen.push(\"Wächter: jetzt nicht möglich"],
  [L, "Zusatzarbeit auch ohne Tipp", "if (typeof ad[name] !== \"function\" || !opt.vonTipp || (name === \"handy\" && !opt.handy)) return;", "if (typeof ad[name] !== \"function\") return;"],
  [L, "Gegenprobe: unbekannter Datenstand egal", "if (!m.hf.bekannt || !m.pb.bekannt) ur =", "if (false) ur ="],
  [L, "Gegenprobe: Rückmeldungen sind kein Pflichtfall", "pflicht: (m.pr.pflicht || []).concat(eig),", "pflicht: (m.pr.pflicht || []),"],
  [L, "Gegenprobe: doppelte Karte zählt als Runde", "if (ur.entscheid !== \"doppelt\") { s.erledigt.push(karte.nr);", "if (true) { s.erledigt.push(karte.nr);"],
  [L, "Übernahme merkt sich den Stand davor nicht", "s.vorher[karte.fach] = s.aktiv[karte.fach] || null;", "s.vorher[karte.fach] = null;"],
  [L, "Rückmeldung weckt das Fach nicht", "fb.ruht = false; fb.ohneGewinn = 0; fb.ansatz = 0; s.faecher.waechter = fb;", "s.faecher.waechter = fb;"],
  [L, "Selbstlauf ohne Grenze", "return !!(d && jetzt() < d.bis && d.wechsel < 16);", "return !!d;"],
  [L, "Aufträge: nicht bestanden gilt als bestanden", "a.pruef = { ok: e.ok === true,", "a.pruef = { ok: true,"],
  [L, "Bericht verrät eigene Sätze", "z.push(\"\", \"LETZTE SCHRITTE\");", "z.push(JSON.stringify(eigene()), \"LETZTE SCHRITTE\");"]
];
/* Bewusst nicht dabei: Mutanten, die nur einen Meldetext ändern, aber dasselbe Verhalten behalten (z. B. die eigene 429-Zeile
   im Lader – ohne sie bricht der Lauf über die allgemeine Fehlerzeile genauso ab). */
let erkannt = 0; const durch = [];
aufbauen();
if (tests()) { console.log("ABBRUCH: Die Tests sind schon ohne Mutant rot."); process.exit(2); }
for (const [datei, name, von, nach] of MUTANTEN) {
  const p = path.join(TMP, datei), orig = fs.readFileSync(path.join(FB, datei), "utf8");
  if (orig.split(von).length !== 2) { console.log("FEHLT " + name + " – Suchtext kommt " + (orig.split(von).length - 1) + "-mal vor"); durch.push(name + " (Suchtext)"); continue; }
  fs.writeFileSync(p, orig.replace(von, nach));
  const rot = tests(); fs.writeFileSync(p, orig);
  if (rot) { erkannt++; console.log("ok   " + name); } else { durch.push(name); console.log("DURCH " + name); }
}
fs.rmSync(TMP, { recursive: true, force: true });
console.log("\n" + erkannt + " von " + MUTANTEN.length + " Mutanten erkannt" + (durch.length ? " · durchgerutscht: " + durch.join("; ") : ""));
process.exit(durch.length ? 1 : 0);
