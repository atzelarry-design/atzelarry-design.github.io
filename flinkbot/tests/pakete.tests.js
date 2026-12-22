/* Tests: Fähigkeiten-Pakete (MG4). Start: node flinkbot/tests/pakete.tests.js */
const A = require("assert"), P = require("../pakete.js"), T = [], t = (n, f) => T.push([n, f]);

t("Neu macht ein sauberes Paket, Name wird entschärft", () => { const p = P.neu("Mein Rap-Gehirn!", "Schreib einen Reim.", { grenzen: ["kein Fluch"], pruef: [{ frage: "Reim auf Haus", erwartet: "Maus" }] }); A.strictEqual(p.name, "mein-rap-gehirn"); A.strictEqual(p.grenzen.length, 1); A.strictEqual(p.pruef[0].erwartet, "Maus"); });
t("Zu kurz oder leer wird abgelehnt", () => { A.strictEqual(P.neu("x", "kurz"), null); A.strictEqual(P.neu("", "lang genug hier"), null); });
t("Export und Import ergeben dasselbe Paket", () => { const p = P.neu("Lotse", "Führe in Schritten.", { grenzen: ["höchstens 5 Schritte", "keine Fachwörter"], pruef: [{ frage: "Wie speichern?", erwartet: "tippe auf Datei" }] }); const q = P.lies(P.text(p)); A.strictEqual(q.name, p.name); A.strictEqual(q.text, p.text); A.deepStrictEqual(q.grenzen, p.grenzen); A.deepStrictEqual(q.pruef, p.pruef); });
t("Import erkennt nur echte Paket-Blöcke", () => { A(P.istPaket("## FLINK-Paket: Test\nAnleitung")); A(!P.istPaket("Hallo, schreib mir ein Paket")); A.strictEqual(P.lies("kein Paket"), null); });
t("Grenzen landen im Prompt", () => { const p = P.neu("Prüfer", "Prüfe streng.", { grenzen: ["nur echte Fehler nennen"] }); A(P.prompt(p).indexOf("nur echte Fehler nennen") > 0); A(P.prompt(p).indexOf("/prüfer") > 0 || P.prompt(p).indexOf("/pr") > 0); });
t("Kaputtes Paket ist ungültig und ergibt leeren Prompt", () => { A(!P.gueltig({ name: "a", text: "langgenug", pruef: [{ frage: "x", erwartet: "" }], grenzen: [] })); A.strictEqual(P.prompt({ name: "x" }), ""); A.strictEqual(P.text(null), ""); });
t("Messwerte zählen Nutzung und Güte", () => { const p = P.neu("Zähl", "Zähle Wörter."); P.messUp(p, true); P.messUp(p, true); P.messUp(p, false); A.strictEqual(p.mess.nutzung, 3); A.strictEqual(p.mess.ok, 2); A.strictEqual(P.guete(p), 67); });
t("Grenzen für neue Nutzer sichtbar: Import eines fremd geschriebenen Blocks", () => { const fremd = "## FLINK-Paket: Reim-Meister\nSchreibe vierzeilige Reime.\nGrenzen:\n- keine Beleidigungen\n- auf Deutsch\nPrüfungen:\n- Reim auf Zeit => Leid"; const p = P.lies(fremd); A.strictEqual(p.name, "reim-meister"); A.strictEqual(p.grenzen.length, 2); A.strictEqual(p.pruef[0].erwartet, "Leid"); });
t("Eingebauter Selbsttest besteht vollständig", () => { const r = P.selbsttest(); A.strictEqual(r.ok, r.n); A(r.n >= 7); });

let f = 0; T.forEach(([n, g]) => { try { g(); console.log("ok   " + n); } catch (e) { f++; console.log("FAIL " + n + " - " + e.message.slice(0, 400)); } }); console.log("\n" + (T.length - f) + " von " + T.length + " Tests bestanden"); process.exit(f ? 1 : 0);
