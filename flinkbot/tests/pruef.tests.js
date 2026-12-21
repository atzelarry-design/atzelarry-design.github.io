/* Labortest der Wahrheits-Schicht (PRÜF): Prüfsprache, BELEG-Blöcke, Handschlag, Plan- und Portal-Prüfung, Gleichlauf mit der Werkbank. */
const fs = require("fs"), path = require("path"), P = require("../pruef.js"), T = require("../tools/pruef.js");
let ok = 0, n = 0; const t = (name, b) => { n++; if (b) ok++; else console.log("FEHLT: " + name); };
const e = (a, k) => P.eins(a, k).ok, K = { text: "Frage 1: Was sind 20 % von 150?\nLösung: 30\nFrage 2: Wie viel sind 15 % von 200?\nLösung: 30\n\nFrage 3: 10 % von 90?\nLösung: 9", quelle: "Übe Prozent mit 20 % von 150, 15 % von 200 und 10 % von 90. Ergebnis jeweils 30, 30 und 9." };
// Trennen
t("Trennt an ; und Zeilenende, nicht in Anführungszeichen", P.teile('hat "a;b"; zeilen>=2\nohne "x"').length === 3 && P.teile('hat "a;b"')[0] === 'hat "a;b"');
t("Deutsche Anführungszeichen gehen auch", e("hat „Lösung“", K) === true);
// Größe
t("zeilen zählt nur gefüllte Zeilen", e("zeilen=6", K) === true && e("zeilen>=7", K) === false && e("zeilen<=6", K) === true);
t("zeichen und wörter", e("zeichen<=600", K) === true && e("zeichen<10", K) === false && e("wörter>=10", K) === true && e("woerter<3", K) === false);
t("zeilen mit Wort", e('zeilen mit "Lösung" >= 3', K) === true && e('zeilen mit "lösung" = 4', K) === false);
// Enthält
t("hat ist tolerant bei Groß/Klein, genau nicht", e('hat "lösung"', K) === true && e('genau "lösung"', K) === false && e('genau "Lösung"', K) === true);
t("ohne", e('ohne "Als KI"', K) === true && e('ohne "frage"', K) === false);
t("leere Suche ist nie wahr", e('hat ""', K) === false && e('ohne ""', K) === false);
// Erfindungs-Bremse
t("Zahlen aus dem Material: sauber", e("zahlen aus quelle", K) === true);
t("Erfundene Zahl fällt auf", e("zahlen aus quelle", { text: "Lösung: 45 Prozent", quelle: K.quelle }) === false && /45/.test(P.eins("zahlen aus quelle", { text: "Lösung: 45", quelle: K.quelle }).grund));
t("Aufzählungen und einstellige Zahlen sind keine Erfindung", P.zahlenFremd("FAKT 1: a\n2. b\n3) c\nEs gibt 4 Teile.", "kein Zahlenwert").length === 0);
t("Datum umformatiert und Tausenderpunkt bleiben gültig", P.zahlenFremd("Am 21. Dezember 2026 waren es 1000 Stück und 1,5 Liter.", "Stand 21.12.2026: 1.000 Stück, 1.5 Liter").length === 0);
t("Erfundenes Jahr fällt auf", P.zahlenFremd("Seit 2019 gilt das.", "Seit 2024 gilt das.").join() === "2019");
t("Links aus dem Material", e("links aus quelle", { text: "Siehe https://a.de/x.", quelle: "Quelle: https://a.de/x und mehr" }) === true && e("links aus quelle", { text: "Siehe https://böse.example/y", quelle: "https://a.de/x" }) === false);
t("Ohne Material: nicht prüfbar statt wahr", e("zahlen aus quelle", { text: "12" }) === null);
t("json", e("json", { text: '{"a":1}' }) === true && e("json", { text: "{a:1}" }) === false);
// Dateien
const W = T.welt();
t("repo hat/ohne/genau/da", e('repo flinkbot/pruef.js hat "wahrheits-schicht"', W) === true && e('repo flinkbot/pruef.js genau "wahrheits-schicht"', W) === false && e('repo flinkbot/pruef.js ohne "eval("', W) === true && e("repo flinkbot/pruef.js da", W) === true && e("repo flinkbot/fehlt.js da", W) === false);
t("repo sha stimmt und stimmt nicht", e("repo flinkbot/pruef.js sha " + W.sha(fs.readFileSync(path.join(T.ROOT, "flinkbot/pruef.js"), "utf8")).slice(0, 12), W) === true && e("repo flinkbot/pruef.js sha 0000000", W) === false);
t("feld: JSON-Feld genau vergleichen", e("repo flinkbot/werkbank/appsscript.json feld timeZone = Europe/Berlin", W) === true && e("repo flinkbot/werkbank/appsscript.json feld timeZone = Europe/Paris", W) === false && e("repo flinkbot/werkbank/appsscript.json feld webapp.access = ANYONE_ANONYMOUS", W) === true && e("repo flinkbot/werkbank/appsscript.json feld gibt.es.nicht = 1", W) === false && e("repo flinkbot/pruef.js feld a = 1", W) === false && e("repo flinkbot/werkbank/appsscript.json feld webapp = x", W) === false);
t("Pfade nach draußen sind verboten", e("repo ../x da", W) === false && e("repo /etc/passwd da", W) === false && e("repo flinkbot/../../x da", W) === false && e("repo https://böse.example/x da", W) === false);
t("live ist im Labor nicht prüfbar (nie stillschweigend wahr)", e('live flinkbot/llms.txt hat "x"', W) === null);
t("Ohne Lesefunktion: nicht prüfbar", e("repo flinkbot/pruef.js da", {}) === null);
t("Text-Prüfung ohne Text: nicht prüfbar", e('hat "x"', {}) === null && e("zeilen>=1", {}) === null);
t("Unbekannte Prüfzeile: nicht prüfbar", e("mach alles gut", K) === null && e("repo flinkbot/pruef.js", W) === null);
// Etikett
let a = P.alle('zeilen=6; zeilen mit "Lösung">=3; zahlen aus quelle', K);
t("Etikett ✓ 3/3", a.ok && a.kurz === "✓ 3/3" && !a.gruende.length);
a = P.alle('zeilen=6; hat "Tabelle"; quatsch', K);
t("Etikett ✗ mit Grund, Unprüfbares macht nie ✓", !a.ok && a.kurz === "✗ 1/3 (1 nicht prüfbar)" && a.gruende.length === 2 && /\[2\].*stimmt nicht/.test(a.gruende[0]) && /\[3\].*nicht prüfbar/.test(a.gruende[1]));
t("Nur Unprüfbares: ?", P.alle("quatsch", K).kurz === "? 0/1" && !P.alle("quatsch", K).ok && !P.alle("", K).ok);
t("Höchstens 12 Prüfzeilen", P.alle(new Array(30).fill("zeilen>=1"), K).n === 12);
// BELEG-Blöcke
const FUNK = "--- EINTRÄGE ---\nBELEG\nNr: B-C-1300\nVon: Claude <b>\nrepo flinkbot/pruef.js da\nfunk hat \"GEHEIMWORT-X\"\n=== ENDE ===\nText\nBELEG\nfunk hat \"Text\"\n=== ENDE ===\nBELEG\nrepo x da\n(kein Ende)";
const B = P.belege(FUNK);
t("BELEG: zwei vollständige Blöcke, der ohne ENDE zählt nicht", B.length === 2 && B[0].nr === "B-C-1300" && B[0].von === "Claude b" && B[0].zeilen.length === 2 && /^B-[a-z0-9]+$/.test(B[1].nr));
t("BELEG: ein Beleg kann sich nicht selbst beweisen", e('funk hat "GEHEIMWORT-X"', { funk: FUNK }) === false && e('funk hat "Text"', { funk: FUNK }) === true);
t("BELEG: Prüfergebnis-Zeilen zählen nicht als Funk-Inhalt", e('funk hat "ZAUBER"', { funk: "BELEG-PRÜFUNG B-1 · ZAUBER" }) === false);
// Handschlag
let i = 0; const c = P.handCode(() => [0, 0, 0, 0, 0.1, 0.5, 0.7, 0.9][i++ % 8]);
t("Handschlag: Code hat 4 Zeichen und ist nie ein Spiegelwort", /^[A-Z2-9]{4}$/.test(c) && c !== P.handRueck(c));
const HF = "HANDSCHLAG 7F3K · KIs: …\nHANDSCHLAG Claude K3F7\nHANDSCHLAG ChatGPT 7F3K\n  HANDSCHLAG Gemini-App K3F7  \nHANDSCHLAG Claude K3F7\nHANDSCHLAG Böse K3F7 und mehr";
const H = P.handFinden(HF, ["7F3K"]);
t("Handschlag: nur richtig umgedrehte Antworten zählen, jede KI einmal", H.length === 2 && H[0].name === "Claude" && H[1].name === "Gemini-App" && H[0].code === "7F3K");
t("Handschlag: die Aufgabe selbst ist keine Antwort", P.handFinden("HANDSCHLAG AB3K · KIs: …", ["K3BA"]).length === 0);
t("Handschlag: gefragt nur, wenn die Frage nach der letzten Aufgabe steht", P.handGefragt("HANDSCHLAG?") && !P.handGefragt("HANDSCHLAG?\nHANDSCHLAG 7F3K · x") && P.handGefragt("HANDSCHLAG 7F3K · x\n HANDSCHLAG ? ") && !P.handGefragt("nichts"));
// Gleichlauf: die Werkbank lädt genau diese Logik (Schwarm.gs = Kopfzeile + schwarm.js + pruef.js)
const gs = fs.readFileSync(path.join(T.ROOT, "flinkbot/werkbank/Schwarm.gs"), "utf8"), soll = "/* Kopie von flinkbot/schwarm.js und flinkbot/pruef.js (gleiche, getestete Logik wie in der App) */\n" + fs.readFileSync(path.join(T.ROOT, "flinkbot/schwarm.js"), "utf8") + "\n" + fs.readFileSync(path.join(T.ROOT, "flinkbot/pruef.js"), "utf8");
t("Schwarm.gs ist die genaue Kopie von schwarm.js + pruef.js", gs === soll);
// Wissen und Portal prüfen sich selbst
const dir = path.join(T.ROOT, "flinkbot/pruef"); let wz = 0, wrot = [];
fs.readdirSync(dir).filter((x) => /\.txt$/.test(x)).forEach((d) => T.dateiPruefen(path.join(dir, d), T.welt({ test: () => null })).forEach((x) => { wz++; if (!x.e.ok && !(x.e.schlecht === 0 && x.e.liste.every((y) => y.ok !== null || /^test /.test(y.was)))) wrot.push(d + ":" + x.zeile + " " + x.e.gruende.join(" | ")); }));
wrot.forEach((x) => console.log("  Wissen stimmt nicht mehr: " + x));
t("Wissen und KI-Portal stimmen mit dem Code überein (" + wz + " Zeilen)", wz >= 10 && !wrot.length);
// Plan hakt sich selbst ab
const plan = { etappen: [{ schritte: [{ id: "X1", s: "offen", p: "repo flinkbot/pruef.js da" }, { id: "X2", s: "offen", p: "repo flinkbot/fehlt.js da" }, { id: "X3", s: "fertig", p: "repo flinkbot/pruef.js da" }, { id: "X4", s: "offen" }] }] };
const pr = T.planPruefen(plan, W), s = plan.etappen[0].schritte;
t("Plan: bestätigter Schritt wird 🟡, ✅ bleibt Atzes Abnahme, Unbestätigtes bleibt offen", pr.n === 3 && pr.gut === 2 && s[0].s === "lauf" && s[0].b === "✓ 1/1" && s[1].s === "offen" && s[1].b === "✗ 0/1" && s[2].s === "fertig" && s[3].s === "offen" && !("b" in s[3]));
const echt = JSON.parse(fs.readFileSync(path.join(T.ROOT, "plan.json"), "utf8")); let mitP = 0, kaputt = 0;
echt.etappen.forEach((x) => x.schritte.forEach((y) => { if (y.p) { mitP++; if (P.alle(y.p, T.welt({ test: () => true })).liste.some((z) => z.ok === null)) kaputt++; } }));
t("plan.json: jede Prüfzeile ist verständlich (" + mitP + " Schritte)", mitP >= 6 && kaputt === 0);
console.log(ok + " von " + n + " PRÜF-Tests bestanden"); process.exit(ok === n ? 0 : 1);
