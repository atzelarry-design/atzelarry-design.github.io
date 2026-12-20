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
  ["Denken: unfertig bleibt sichtbar", "if (/<think>/i.test(t)) t = t.slice(0, t.search(/<think>/i));", ""],
  ["BM25: seltene Wörter nicht bevorzugt", "var idf = Math.log(1 + (N - df[x] + 0.5) / (df[x] + 0.5));", "var idf = 1;"],
  ["BM25: auch Treffer ohne Wert", "}).filter(function (x) { return x.wert > 0; }).sort(", "}).filter(function (x) { return true; }).sort("],
  ["Wörter: keine Füllwörter-Liste", "return w.length > 1 && !STOPP[w];", "return w.length > 1;"],
  ["Korrektur: Danke zählt", "if (t.length < 12 || /^nein[\\s,!.]*danke/i.test(t)) return false;", "if (t.length < 12) return false;"],
  ["Korrektur: Wortgrenze fehlt", "|quatsch)(?![a-zäöüß])/i.test(t);", "|quatsch)/i.test(t);"],
  ["Lernbuch: Doppelte bleiben", "b = b.filter(function (x) { return !(x.a === e.a && x.f === e.f && x.t === e.t); });", ""],
  ["Lernbuch: Schlüssel bleibt", ".replace(SCHLUESSEL_MUSTER, \"[SCHLÜSSEL ENTFERNT]\").slice(0, n); };", ".slice(0, n); };"],
  ["Lernbuch: kein Deckel", "while (b.length > 300)", "while (b.length > 3000)"],
  ["Lernbuch: Wichtiges fällt zuerst weg", "b.splice(i >= 0 ? i : 0, 1); }", "b.splice(0, 1); }"],
  ["Auswahl: Budget egal", "if (laenge + z.length <= max) { wissen.push(z); laenge += z.length; }", "{ wissen.push(z); laenge += z.length; }"],
  ["Packer: Mindestlänge egal", "neu = Math.max(x.min, x.text.length - (summe() - budget));", "neu = x.text.length - (summe() - budget); if (neu < 0) neu = 0;"],
  ["Packer: Wichtiges zuerst gekürzt", "return a.prio - b.prio || a.i - b.i;", "return b.prio - a.prio || a.i - b.i;"],
  ["Rechenfrage: ohne Ziffer auch", "if (!/\\d/.test(t)) return false;\n    return /(berechne", "return /(berechne"],
  ["Ausdruck: KEINE wird gerechnet", "if (/keine/i.test(zeilen[i])) continue;", ""],
  ["Ausdruck: Ergebnis nicht abgeschnitten", ".replace(/\\s*=.*$/, \"\")", ""],
  ["Ausdruck: Zahl ohne Rechnung zählt", "|| !/[+\\-*\\/^%]/.test(z.replace(/^\\s*-/, \"\"))) continue;", ") continue;"],
  ["Prüfen: jede Zahl zählt", "return gleich(a[a.length - 1]) || (a.length <= 2 && a.some(gleich));", "return a.some(gleich);"],
  ["Prüfen: Brüche nicht verstanden", "if (s.indexOf(\"/\") > 0) { var p = s.split(\"/\"); w = parseFloat(p[0]) / parseFloat(p[1]); } else w = parseFloat(s);", "w = parseFloat(s);"],
  ["Prüfen: Text ohne Zahl immer richtig", "return rt.length > 0 && String(antwort || \"\").toLowerCase().indexOf(rt) >= 0; }", "return true; }"],
  ["Klang: Doppelte nicht zusammengefasst", "for (var k = 0; k < c.length; k++) if (c[k] !== r[r.length - 1]) r += c[k];", "r = c;"],
  ["Klang: Nullen bleiben", "return r.charAt(0) + r.slice(1).replace(/0/g, \"\");", "return r;"],
  ["Klang: P vor H falsch", "else if (ch === \"P\") z = nach === \"H\" ? \"3\" : \"1\";", "else if (ch === \"P\") z = \"1\";"],
  ["Klang: Suche zählt Klang voll", "wert[x.i] = Math.max(wert[x.i] || 0, x.wert * 0.5);", "wert[x.i] = (wert[x.i] || 0) + x.wert * 2;"],
  ["Klang: nie benutzt", "if (!opt || !opt.klang) return bm25Grund(doks, anfrage, n);", "return bm25Grund(doks, anfrage, n);"],
  ["Treppe: lange Antwort gilt als unsicher", "return t.length < 600 && /(weiß", "return /(weiß"],
  ["Darmok: Code-Regel fehlt", "if (art === \"code\" || /(webseite", "if (false && /(webseite"],
  ["Darmok: Wissen ohne Aktuell-Regel", "if (art === \"aktuell\" || art === \"wissen\" || K.istAktuell(t)) r.push(\"aktuell\");", "if (art === \"aktuell\") r.push(\"aktuell\");"],
  ["Memento: alles voll", "if (i >= grenze) return x;", "return x;"],
  ["Memento: Webseite bleibt alt dabei", "&& k !== \"web\") y[k] = x[k];", ") y[k] = x[k];"],
  ["Widerruf: alte Korrektur bleibt", "if (schl) b = b.filter(", "if (false) b = b.filter("],
  ["Auswahl: Älteres zuerst", ".sort(function (a, c) { return (c.z || 0) - (a.z || 0); })", ".sort(function (a, c) { return (a.z || 0) - (c.z || 0); })"],
  ["Auswahl: Lehrer nicht gekennzeichnet", "(x.q === \"lehrer\" ? \"Antwort des starken Gehirns: \" : \"Gute Antwort: \")", "\"Gute Antwort: \""],
  ["Vergessen: alles weg", "if (x.wert >= r[0].wert * 0.5) weg[x.i] = 1;", "weg[x.i] = 1;"],
  ["Messbuch: Handy zählt als Limit", "K.OHNE_LIMIT = [\"kern\", \"speicher\", \"handy\"];", "K.OHNE_LIMIT = [\"kern\", \"speicher\"];"],
  ["Messbuch: kein Deckel", "return b.length > 500 ? b.slice(b.length - 500) : b;", "return b;"]
];
(async () => {
  /* Erst die unveränderte Fassung: sind dort Tests rot, zählt jeder Mutant falsch als erkannt (so am 20.12. passiert). */
  const basis = { exports: {} }; new Function("module", "exports", quelle)(basis, basis.exports);
  for (const t of tests(basis.exports)) { try { basis.exports.lueckenLeeren(); await t.fn(); } catch (e) { console.log("GRUNDTEST ROT: " + t.name + " – Mutantenprüfung ungültig"); process.exit(2); } }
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
