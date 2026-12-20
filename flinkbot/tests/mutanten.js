/* Prüferprüfung (Idee aus dem Drive: "Pflicht-Mutanten"): Wird kern.js absichtlich kaputt gemacht,
   muss mindestens ein Test fehlschlagen. Überlebt ein Mutant, ist der Test zu schwach. */
const fs = require("fs"), path = require("path"), tests = require("./kern.tests.js");
const quelle = fs.readFileSync(path.join(__dirname, "..", "kern.js"), "utf8");
const M = [
  ["Addition wird zur Subtraktion", "if (c === \"+\") v = l.v + wert;", "if (c === \"+\") v = l.v - wert;"],
  ["Prozent ohne Grundwert", "if (r.pct) wert = l.v * r.v;", "if (r.pct) wert = r.v;"],
  ["Teilung durch null erlaubt", "if (r.v === 0) throw new Error(\"Teilung durch null\");", ""],
  ["Wurzel aus negativ erlaubt", "if (a.v < 0) throw new Error(\"Wurzel aus negativer Zahl\");", ""],
  ["Verschachtelungsgrenze entfernt", "if (++tiefe > 40)", "if (++tiefe > 4000)"],
  ["Tausenderpunkt falsch gelesen", "t = t.replace(/\\./g, \"\").replace(\",\", \".\");", "t = t.replace(\",\", \".\");"],
  ["Datum nicht geprüft", "if (d.getUTCFullYear() !== j || d.getUTCMonth() !== m - 1 || d.getUTCDate() !== t) return null;", ""],
  ["Wochentage vertauscht", "[\"Sonntag\", \"Montag\"", "[\"Montag\", \"Sonntag\""],
  ["Einheitenarten gemischt", "EINH[m[2]][0] === EINH[m[3]][0]", "true"],
  ["Beleg: FAIL zählt als PASS", "else if (r.ok === true) {", "else if (r.ok !== undefined) {"],
  ["Beleg: leere Antwort zählt als Erfolg", "if (leer) {", "if (false) {"],
  ["Beleg: Urteil nicht verlangt", "typeof r.ok !== \"boolean\"", "false"],
  ["Lücken werden nicht gemerkt", "if (b.urteil !== \"PASS\") K.lueckeMerken(name, b.urteil, b.hinweis);", ""],
  ["Schlüsselfelder werden mitgesichert", "if (SCHLUESSEL_NAME.test(k)) entfernt++; else daten[k] = speicher[k];", "daten[k] = speicher[k];"],
  ["Schlüsseltext wird nicht geschwärzt", "maskiert++; return \"[SCHLÜSSEL ENTFERNT]\";", "maskiert++; return m;"],
  ["Prüfsumme wird nicht verglichen", "if (pruefsumme(JSON.stringify(o.daten)) !== o.pruefsumme)", "if (false)"],
  ["Version wird nicht geprüft", "if (o.version !== 1)", "if (false)"],
  ["Gesprächsform wird nicht geprüft", "if (!g || !Array.isArray(g.msgs))", "if (false)"],
  ["Tag-Ausbruch nicht verhindert", ".replace(/<\\s*\\/?\\s*fremddaten/gi, \"‹fremddaten\")", ""],
  ["Anweisungs-Warnung fehlt", "w.push({ art: \"anweisung\"", "w.push({ art: \"anderes\""],
  ["Modell: Vorschau erlaubt", "&& !/preview|exp|image|tts|live/.test(x); }).sort().reverse();\n    if (lite.length)", "; }).sort().reverse();\n    if (lite.length)"],
  ["Modell: Einbettungsmodelle erlaubt", "m.supportedGenerationMethods.indexOf(\"generateContent\") >= 0", "true"],
  ["Überlauf: ganzer Verlauf", "(verlauf || []).slice(-6)", "(verlauf || [])"],
  ["Signal: Obergrenze fehlt", "Math.min(w, 1000)", "w"],
  ["Signal: Halbierung fehlt", "if (signalSumme(z) > 500) SIGNALE.forEach(function (k) { z[k] = Math.floor(z[k] / 2); });", ""],
  ["Steckbrief: schon bei 1 Signal", "if (n < 5) return", "if (n < 1) return"],
  ["Steckbrief: Anteil egal (kürzer)", "z.kuerzer >= 3 && z.kuerzer / n >= 0.15", "z.kuerzer >= 3"],
  ["Steckbrief: Gleichstand reicht (runter)", "z.runter >= 3 && z.runter > z.hoch", "z.runter >= 3 && z.runter >= z.hoch"],
  ["Steckbrief: Wahrheits-Zeile fehlt", "zeilen.push(\"Inhalt und Wahrheit gehen immer vor Stil und Gefallen.\");", ""],
  ["Anleitung: E-Mail gilt als Adresse", "(^|[^\\w@.\\/-])", "(^|[^\\w.\\/-])"],
  ["Anleitung: Schrittgrenze 5", "if (laengster > 4)", "if (laengster > 5)"],
  ["Anleitung: Zwischentext setzt Lauf nicht zurück", "else if (zeilen[i].trim() !== \"\") lauf = 0;", ""],
  ["Anleitung: Safari-Satz nicht erkannt", "if (SAFARI1.test(t) || SAFARI2.test(t))", "if (false)"],
  ["Teilen: Länge nicht gekappt", "if (text.length > 4000) {", "if (false) {"],
  ["Teilen: javascript-Link erlaubt", "if (url && !/^https?:\\/\\/[^\\s]+$/i.test(url)) {", "if (false) {"],
  ["Teilen: Steuerzeichen bleiben", "String(x).replace(/[\\u0000-\\u0008\\u000b\\u000c\\u000e-\\u001f\\u007f]/g, \"\")", "String(x)"],
  ["Teilen: nicht umhüllt", "text: K.umhuellen(roh, \"Teilen\"),", "text: roh,"],
  ["Fehler: 402 wird gewartet", "if (s === 402) return { aktion: \"anbieter_weg\"", "if (s === 402) return { aktion: \"warten\""],
  ["Fehler: 429 wartet endlos", "if (v >= 1) return { aktion: \"naechster\", warten: 0, hinweis: \"Kontingent leer.", "if (false) return { aktion: \"naechster\", warten: 0, hinweis: \"Kontingent leer."],
  ["Fehler: Wartezeit ungedeckelt", "if (r > 60) r = 60;", ""],
  ["Fehler: 5xx nie weiter", "return v >= 1 ? { aktion: \"naechster\", warten: 0, hinweis: \"Dienst gestört.", "return false ? { aktion: \"naechster\", warten: 0, hinweis: \"Dienst gestört."],
  ["Kette: gestrichene bleiben drin", "return (weg || []).indexOf(x) < 0; });", "return true; });"],
  ["Aktuell: Jahreszahl egal", "if (/\\b(20[2-9]\\d)\\b/.test(t)) return true;", ""],
  ["Aktuell: alles ist aktuell", "if (t.length < 6) return false;", "return true;"],
  ["Aktuell: bewiesen fehlt", "(bewiesen|gelöst|", "(gelöst|"],
  ["Turm: Handy nie zuerst", "(h && l.sparen !== false) ? [\"handy\", \"cloud\", \"ueberlauf\"]", "false ? [\"handy\", \"cloud\", \"ueberlauf\"]"],
  ["Turm: Sparen-Schalter ignoriert", "(h && l.sparen !== false)", "(h)"],
  ["Turm: offline auch Cloud", "if (l.offline) return h ? [\"handy\"] : [];", ""],
  ["Turm: Handy ohne Modell", "return h ? plan : plan.filter(", "return true ? plan : plan.filter("],
  ["Turm: Wissen ohne Wikipedia", "else plan = [\"cloud\", \"handy_wiki\", \"ueberlauf\"];", "else plan = [\"cloud\", \"handy\", \"ueberlauf\"];"],
  ["Art: Gespräch ohne Längengrenze", "if (t.length <= 40 && /^(hallo", "if (/^(hallo"],
  ["Art: Wortgrenze bei Code fehlt", "(code|programm\\w*|skript|script|funktion|python|javascript|html|css|bug|fehlermeldung|webseite bauen|app bauen)(?![a-zäöüß])", "(code|programm\\w*|skript|script|funktion|python|javascript|html|css|bug|fehlermeldung|webseite bauen|app bauen)"],
  ["Art: Aktuelles wird Text", "if (K.istAktuell(t)) return \"aktuell\";", ""],
  ["Link: Satzzeichen bleibt", ".replace(/[.,;:!?]+$/, \"\") : null;", " : null;"],
  ["Denken: unfertig bleibt sichtbar", "if (/<think>/i.test(t)) t = t.slice(0, t.search(/<think>/i));", ""]
];
(async () => {
  let ueberlebt = 0;
  for (const [name, von, nach] of M) {
    const n = quelle.split(von).length - 1;
    if (n !== 1) { console.log("KEIN TREFFER (" + n + "x): " + name); ueberlebt++; continue; }
    const mod = { exports: {} };
    new Function("module", "exports", quelle.replace(von, nach))(mod, mod.exports);
    let gefallen = 0;
    for (const t of tests(mod.exports)) { try { mod.exports.lueckenLeeren(); await t.fn(); } catch (e) { gefallen++; } }
    if (gefallen) console.log("getötet (" + gefallen + " Tests): " + name); else { ueberlebt++; console.log("ÜBERLEBT: " + name); }
  }
  console.log("\n" + (M.length - ueberlebt) + " von " + M.length + " Mutanten erkannt");
  process.exit(ueberlebt ? 1 : 0);
})();
