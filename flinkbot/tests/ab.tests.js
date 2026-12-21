/* A/B-Probe fürs Finale: jede Aufgabe ist eine „Fähigkeit mit Prüffall“ – die Muster-Antwort muss bestehen, die schlechte muss durchfallen. */
const A = require("../tools/ab.js"), P = require("../pruef.js"); let ok = 0, n = 0; const t = (x, b) => { n++; if (b) ok++; else console.log("FEHLT: " + x); };
t("genau 5 Aufgaben, Nummern A-AB-1..5", A.AB.aufgaben.length === 5 && A.AB.anzahl === 5 && A.AB.aufgaben.every((a, i) => a.nr === "A-AB-" + (i + 1)));
A.AB.aufgaben.forEach((a) => {
  const g = P.alle(a.abnahme, { text: a.probe_gut, quelle: a.text }), s = P.alle(a.abnahme, { text: a.probe_schlecht, quelle: a.text });
  t(a.nr + ": jede Abnahme-Zeile verstanden", g.liste.every((x) => x.grund !== "Prüfzeile nicht verstanden") && g.n >= 3);
  t(a.nr + ": Muster besteht (" + g.kurz + ")", g.ok);
  t(a.nr + ": Schlechtes fällt durch (" + s.kurz + ")", !s.ok && s.schlecht > 0);
});
/* Funk-Blöcke: Werkbank liest Nr, Art, Abnahme aus dem Kopf – dieselbe Kopf-Regel wie wbAuftrag in Werkbank.gs */
const b = A.block(A.AB.aufgaben[0]).split("\n");
t("Auftragsblock hat Kopf Nr/Von/Art/Abnahme und ENDE", b[0] === "AUFTRAG AN FLINK-BOT" && /^Nr: A-AB-1$/.test(b[1]) && /^Abnahme: /.test(b[4]) && b[b.length - 1] === "=== ENDE ===");
t("Abnahme-Kopf passt zur Werkbank-Regel", /^\s*(Nr|Art|Von|An|Abnahme)\s*:/i.test(b[4]));
/* Ergebnisse aus dem Funk: Werkbank-Block, App-Block mit --- AUFTRAG ---, Handy-Nummer -H, unfertiger Block zählt nicht */
const funk = [
  "=== FLINK-BOT ERGEBNIS ===", "Auf Auftrag: A-AB-1", "Von: FLINK-BOT Werkbank (gemini)", "Abnahme: ✓ 3/3 (vom Code geprüft, ohne KI)", "", "--- ERGEBNIS ---", A.AB.aufgaben[0].probe_gut, "=== ENDE ===",
  "=== FLINK-BOT ERGEBNIS ===", "Auf Auftrag: A-AB-4-H", "Von: FLINK-BOT (handy)", "", "--- AUFTRAG ---", "Berichtige leßen", "", "--- ERGEBNIS ---", A.AB.aufgaben[3].probe_gut, "=== ENDE ===",
  "=== FLINK-BOT ERGEBNIS ===", "Auf Auftrag: A-AB-5", "--- ERGEBNIS ---", "ohne Ende"
].join("\n");
const e = A.ergebnisse(funk);
t("Werkbank-Ergebnis gefunden", e["A-AB-1"] === A.AB.aufgaben[0].probe_gut);
t("Handy-Ergebnis zählt für den Ursprung, Auftragstext nicht", e["A-AB-4"] === A.AB.aufgaben[3].probe_gut);
t("Block ohne ENDE zählt nicht", !("A-AB-5" in e));
/* Messen: fehlende Seite = fehlt, nie bestanden; erfundene Zahl fällt durch */
const m = A.messen(funk, { "A-AB-1": A.AB.aufgaben[0].probe_gut, "A-AB-2": "Der Sprint läuft von 8 bis 16 Uhr." });
t("direkt: 1 bestanden, 1 durchgefallen, 3 fehlen", m.direkt.bestanden === 1 && m.direkt.fehlt === 3 && m.zeilen[1].direkt.kurz.indexOf("✗") === 0);
t("FLINK-BOT: 2 bestanden, 3 fehlen", m.flinkbot.bestanden === 2 && m.flinkbot.fehlt === 3);
t("fehlt ist nie ok", m.zeilen.filter((z) => !z.flinkbot.da).every((z) => z.flinkbot.ok === false && z.flinkbot.kurz === "fehlt"));
t("Schreibzeichen: direkt = Antwortlänge, FLINK-BOT = Auftragslänge", m.direkt.ki_schreibzeichen === A.AB.aufgaben[0].probe_gut.length + "Der Sprint läuft von 8 bis 16 Uhr.".length && m.flinkbot.ki_schreibzeichen === A.block(A.AB.aufgaben[0]).length + A.block(A.AB.aufgaben[3]).length);
t("Kurzzeile in Kurzschrift", /^AB\|direkt 1\/5 \(3 fehlt\);FLINK-BOT 2\/5 \(3 fehlt\);KI-Schreibzeichen \d+ vs \d+$/.test(m.kurz));
t("leerer Funk: alles fehlt, nichts bestanden", A.messen("", {}).flinkbot.bestanden === 0 && A.messen("", {}).flinkbot.fehlt === 5);
console.log(ok + " von " + n + " A/B-Tests bestanden"); process.exit(ok === n ? 0 : 1);
