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
  ["Überlauf: ganzer Verlauf", "(verlauf || []).slice(-6)", "(verlauf || [])"]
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
