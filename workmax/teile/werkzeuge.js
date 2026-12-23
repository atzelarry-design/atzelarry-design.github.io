
/* WORK-MAX – Werkzeuge, die das Programm ganz allein erledigt: ohne KI, ohne Internet, immer mit demselben Ergebnis.
   Zeitplan (rueckwaerts vom Abgabetag), Gliederung mit Wortbudget, Textpruefung nach festen Regeln. */
var HWT = (function () {
  "use strict";
  function tag(iso) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || ""); return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) : NaN; }
  function iso(ms) { var d = new Date(ms); function z(n) { return (n < 10 ? "0" : "") + n; } return d.getUTCFullYear() + "-" + z(d.getUTCMonth() + 1) + "-" + z(d.getUTCDate()); }
  var TAG = 86400000;

  // ------------------------------------------------------------------ Zeitplan
  var ETAPPEN = [
    ["Thema eingrenzen, Fragestellung formulieren", 10], ["Literatur suchen und beschaffen", 12], ["Lesen und Notizen machen", 18],
    ["Gliederung festlegen und abstimmen", 5], ["Rohfassung schreiben", 28], ["Überarbeiten: erst Inhalt, dann Sprache", 15],
    ["Belege, Verzeichnisse und Form prüfen", 7], ["Puffer: Korrektur lesen lassen, drucken oder hochladen", 5]
  ];
  /* Verteilt die Tage von heute bis zum Tag vor der Abgabe auf die Etappen (groesste Reste zuerst). */
  function zeitplan(frist, heute) {
    var a = tag(heute), b = tag(frist);
    if (isNaN(a) || isNaN(b)) { return { fehler: "Bitte ein Abgabedatum angeben." }; }
    var tage = Math.round((b - a) / TAG);
    if (tage < 1) { return { fehler: "Die Frist ist heute oder schon vorbei. Sprich sofort mit deiner Lehrperson; eine Verlängerung muss vor Ablauf beantragt werden." }; }
    var roh = ETAPPEN.map(function (e) { return tage * e[1] / 100; }), ganz = roh.map(Math.floor), rest = tage - ganz.reduce(function (x, y) { return x + y; }, 0);
    var ordnung = roh.map(function (r, i) { return [r - Math.floor(r), i]; }).sort(function (x, y) { return y[0] - x[0] || x[1] - y[1]; });
    for (var k = 0; k < rest; k++) { ganz[ordnung[k % ordnung.length][1]]++; }
    var out = [], start = a;
    ETAPPEN.forEach(function (e, i) {
      if (!ganz[i]) { return; }
      out.push({ name: e[0], von: iso(start), bis: iso(start + (ganz[i] - 1) * TAG), tage: ganz[i] });
      start += ganz[i] * TAG;
    });
    return { tage: tage, etappen: out, abgabe: frist, knapp: tage < 14,
      hinweis: tage < 14 ? "Weniger als zwei Wochen: Fang heute an und plane feste Stunden pro Tag. Etappen ohne eigenen Tag erledigst du zusammen mit der nächsten." : "" };
  }

  // ------------------------------------------------------------------ Gliederung mit Wortbudget
  var WOERTER_JE_SEITE = 330;
  var MUSTER = {
    hausarbeit: [["Einleitung", 10, "Thema und Bedeutung · Fragestellung · Vorgehen · Aufbau der Arbeit"], ["Begriffe und Grundlagen", 20, "Zentrale Begriffe klären · nötiges Hintergrundwissen"],
      ["Forschungsstand", 25, "Was ist bekannt? · wichtigste Positionen · offene Punkte"], ["Analyse und Diskussion", 35, "Antwort auf die Fragestellung entwickeln · Gegenargumente prüfen"],
      ["Schluss", 10, "Frage beantworten · Grenzen · Ausblick – ohne neue Belege"]],
    abschluss: [["Einleitung", 8, "Thema und Bedeutung · Fragestellung · Aufbau"], ["Theoretischer Rahmen", 20, "Begriffe · Theorie, auf die du dich stützt"], ["Forschungsstand", 17, "Bisherige Ergebnisse · Lücke, die deine Arbeit füllt"],
      ["Methode", 10, "Vorgehen begründen · Material oder Daten · Grenzen des Vorgehens"], ["Ergebnisse", 22, "Was du gefunden hast – noch ohne Wertung"], ["Diskussion", 15, "Ergebnisse einordnen · mit der Literatur vergleichen"],
      ["Fazit und Ausblick", 8, "Frage beantworten · Grenzen · offene Fragen"]],
    kunst: [["Ausgangspunkt", 10, "Worum geht es? · Was war der Auslöser?"], ["Werkbeschreibung", 20, "Material, Maße, Ort, Dauer – so, dass man es sich vorstellen kann"],
      ["Prozess und Entscheidungen", 25, "Wie ist die Arbeit entstanden? · Was wurde verworfen?"], ["Bezüge und Kontext", 30, "Künstler*innen, Werke, Theorie – mit Belegen"],
      ["Reflexion und Ausblick", 15, "Was hat funktioniert, was ist offen? · Stellung im eigenen Werk"]],
    expose: [["Thema und Relevanz", 20, "Worum geht es, warum lohnt es sich?"], ["Fragestellung", 15, "Die eine Frage, die du beantworten willst"], ["Forschungsstand", 25, "Erste Literatur · was fehlt bisher?"],
      ["Vorgehen", 20, "Methode, Material, Schritte"], ["Zeitplan", 10, "Etappen bis zur Abgabe"], ["Vorläufige Gliederung", 10, "Kapitel in Stichworten"]]
  };
  var MUSTER_ZU_TYP = { hausarbeit: "hausarbeit", teil: "hausarbeit", bachelorarbeit: "abschluss", masterarbeit: "abschluss", dissertation: "abschluss", werkreflexion: "kunst", ausstellungstext: "kunst", expose: "expose" };
  function gliederung(typ, seiten) {
    var m = MUSTER[MUSTER_ZU_TYP[typ] || "hausarbeit"], n = parseFloat(String(seiten).replace(",", "."));
    if (!n || n <= 0) { return { fehler: "Bitte den geplanten Umfang in Seiten angeben." }; }
    var gesamt = Math.round(n * WOERTER_JE_SEITE), out = [];
    m.forEach(function (k, i) { out.push({ nr: i + 1, titel: k[0], anteil: k[1], woerter: Math.round(gesamt * k[1] / 100 / 10) * 10, inhalt: k[2] }); });
    return { woerter: gesamt, kapitel: out, hinweis: "Ein Vorschlag als Gerüst. Benenne die Kapitel nach deinem Thema, und halte dich an Vorgaben deines Fachs. Gerechnet mit etwa " + WOERTER_JE_SEITE + " Wörtern je Seite." };
  }

  // ------------------------------------------------------------------ Textpruefung nach festen Regeln
  var FUELL = ["eigentlich", "sozusagen", "irgendwie", "halt", "quasi", "gewissermaßen", "bekanntlich", "im grunde", "an sich", "ziemlich", "durchaus", "nun einmal", "ja auch"];
  var ABSOLUT = ["immer", "nie", "niemals", "keiner", "beweist", "bewiesen", "zweifellos", "eindeutig", "offensichtlich", "natürlich", "selbstverständlich", "völlig", "absolut"];
  var UMGANG = ["krass", "super", "mega", "total", "kriegen", "kriegt", "toll", "ne", "mal eben", "irre"];
  var BELEG = /\([^()]*\b(?:1[5-9]|20)\d{2}[a-z]?\b[^()]*\)|\[\d+(?:[,;–-]\s*\d+)*\]|[.!?“"»][¹²³⁰-⁹]+|[.!?“"»]\d{1,3}(?=\s|$)|\(\s*§|\bvgl\.|\bebd\./;
  function zaehle(text, liste) {
    var klein = " " + text.toLowerCase().replace(/[^a-zäöüß0-9]+/g, " ") + " ", out = [];
    liste.forEach(function (w) { var n = klein.split(" " + w + " ").length - 1; if (n) { out.push(w + (n > 1 ? " (" + n + "×)" : "")); } });
    return out;
  }
  function kurz(s, n) { s = s.replace(/\s+/g, " ").replace(/^\s+|\s+$/g, ""); return s.length > n ? s.slice(0, n) + " …" : s; }
  function textCheck(text) {
    text = String(text || "").replace(/\r/g, "");
    var absaetze = text.split(/\n\s*\n|\n(?=\S)/).map(function (a) { return a.replace(/\s+/g, " ").replace(/^\s+|\s+$/g, ""); }).filter(function (a) { return a.length > 0; });
    var saetze = (text.replace(/\s+/g, " ").match(/[^.!?]+(?:[.!?]+["“”»]?|$)/g) || []).map(function (s) { return s.replace(/^\s+|\s+$/g, ""); }).filter(function (s) { return s.split(" ").length >= 3; });
    var woerter = (text.match(/[A-Za-zÄÖÜäöüß0-9\-*:]+/g) || []).length, hinweise = [];
    if (woerter < 30) { return { fehler: "Füge mindestens einen Absatz ein (etwa 30 Wörter)." }; }
    var lang = saetze.filter(function (s) { return s.split(" ").length > 35; });
    if (lang.length) { hinweise.push({ art: "Lange Sätze", text: lang.length + (lang.length === 1 ? " Satz hat" : " Sätze haben") + " mehr als 35 Wörter. Teile sie: ein Gedanke pro Satz.", stellen: lang.slice(0, 4).map(function (s) { return kurz(s, 110); }) }); }
    var ohne = absaetze.filter(function (a) { return a.split(" ").length >= 40 && !BELEG.test(a); });
    if (ohne.length) { hinweise.push({ art: "Absätze ohne Beleg", text: ohne.length + (ohne.length === 1 ? " längerer Absatz enthält" : " längere Absätze enthalten") + " keinen erkennbaren Beleg. Eigene Gedanken sind in Ordnung – fremde brauchen eine Quelle.", stellen: ohne.slice(0, 4).map(function (a) { return kurz(a, 90); }) }); }
    var zitate = [], re = /[„»"]([^“”«"\n]{15,})[“”«"]/g, m;
    while ((m = re.exec(text))) {
      var danach = text.slice(m.index + m[0].length, m.index + m[0].length + 70), klammer = /^\s*[.,]?\s*\(([^()]*)\)/.exec(danach), fuss = /^[.,]?\s*[¹²³⁰-⁹\d]/.test(danach);
      if (fuss) { continue; }
      if (!klammer) { zitate.push("Ohne Beleg: „" + kurz(m[1], 70) + "“"); }
      else if (!/:\s*\d|S\.\s*\d|\d\s*f\.|o\.\s?S\.|o\.\s?P\./.test(klammer[1])) { zitate.push("Ohne Seitenzahl: „" + kurz(m[1], 70) + "“ (" + klammer[1] + ")"); }
    }
    if (zitate.length) { hinweise.push({ art: "Wörtliche Zitate", text: "Wörtliche Zitate brauchen direkt dahinter einen Beleg mit Seitenzahl.", stellen: zitate.slice(0, 5) }); }
    var a = zaehle(text, ABSOLUT); if (a.length) { hinweise.push({ art: "Sehr starke Aussagen", text: "Prüfe, ob das wirklich ohne Ausnahme gilt – sonst genauer formulieren („häufig“, „in dieser Studie“).", stellen: [a.join(", ")] }); }
    var f = zaehle(text, FUELL); if (f.length) { hinweise.push({ art: "Füllwörter", text: "Diese Wörter kannst du meist streichen.", stellen: [f.join(", ")] }); }
    var u = zaehle(text, UMGANG); if (u.length) { hinweise.push({ art: "Umgangssprache", text: "Passt nicht in einen wissenschaftlichen Text.", stellen: [u.join(", ")] }); }
    var klein = " " + text.toLowerCase().replace(/[^a-zäöüß]+/g, " ") + " ";
    var ich = klein.split(" ich ").length - 1, man = klein.split(" man ").length - 1;
    var passiv = (text.match(/\b(?:wird|werden|wurde|wurden|worden)\b[^.!?]{0,60}?\bge[a-zäöüß]+(?:t|en)\b|\bge[a-zäöüß]+(?:t|en)\s+(?:wird|werden|wurde|wurden)\b/gi) || []).length;
    if (saetze.length && passiv / saetze.length > 0.4) { hinweise.push({ art: "Viel Passiv", text: "In etwa " + passiv + " von " + saetze.length + " Sätzen steht Passiv. Nenne öfter, wer etwas tut.", stellen: [] }); }
    var schnitt = saetze.length ? Math.round(woerter / saetze.length) : 0;
    return { woerter: woerter, saetze: saetze.length, absaetze: absaetze.length, satzlaenge: schnitt, ich: ich, man: man, seiten: Math.round(woerter / WOERTER_JE_SEITE * 10) / 10, hinweise: hinweise,
      grenze: "Geprüft nach festen Regeln, ohne KI. Das Programm versteht den Inhalt nicht: Es findet Auffälligkeiten, du entscheidest." };
  }
  /* Gleicht die FORM der Belege mit dem Zitierprofil ab: Klammern oder Fussnoten, Schreibweise von Jahr und Seite. Den Inhalt beurteilt das nicht. */
  function vorgabenCheck(text, P) {
    text = String(text || "");
    var klammern = text.match(/\([^()]*\b(?:1[5-9]|20)\d{2}[a-z]?\b[^()]*\)/g) || [], fuss = text.match(/[.!?“"»][¹²³⁰-⁹]+|[.!?“"»]\d{1,3}(?=\s|$)/g) || [], hinweise = [];
    var woerter = (text.match(/[A-Za-zÄÖÜäöüß0-9\-*:]+/g) || []).length;
    if (!P) { return { hinweise: hinweise, klammern: klammern.length, fussnoten: fuss.length, profil: "" }; }
    var muster = P.modus === "fussnote" ? "Fußnoten" : "Belege in Klammern, etwa (Name" + P.jahrTrenner + "2020" + P.seiteTrenner + "45)";
    if (!klammern.length && !fuss.length) {
      if (woerter >= 80) { hinweise.push({ art: "Belege", text: "Im Text steht kein einziger Beleg. Dein Profil verlangt " + muster + ".", stellen: [] }); }
    } else if (P.modus === "fussnote" && klammern.length) {
      hinweise.push({ art: "Belegart", text: "Dein Profil verlangt Fußnoten. Im Text " + (klammern.length === 1 ? "steht ein Beleg" : "stehen " + klammern.length + " Belege") + " in Klammern.", stellen: klammern.slice(0, 3) });
    } else if (P.modus === "klammer" && fuss.length && !klammern.length) {
      hinweise.push({ art: "Belegart", text: "Dein Profil verlangt " + muster + ". Der Text arbeitet mit Fußnotenzeichen.", stellen: [] });
    }
    if (P.modus === "klammer" && klammern.length) {
      var seite = klammern.filter(function (k) { return P.seiteTrenner === ": " ? /,\s*S\.\s*\d/.test(k) : /\d{4}[a-z]?:\s*\d/.test(k); });
      if (seite.length) { hinweise.push({ art: "Seitenangabe", text: "Dein Profil schreibt (Name" + P.jahrTrenner + "2020" + P.seiteTrenner + "45). Abweichend:", stellen: seite.slice(0, 3) }); }
      var mitKomma = /[A-Za-zÄÖÜäöüß.],\s(?:1[5-9]|20)\d{2}/, ohneKomma = /[A-Za-zÄÖÜäöüß.]\s(?:1[5-9]|20)\d{2}/;
      var jahr = klammern.filter(function (k) { return P.jahrTrenner === ", " ? (ohneKomma.test(k) && !mitKomma.test(k)) : mitKomma.test(k); });
      if (jahr.length) { hinweise.push({ art: "Name und Jahr", text: "Dein Profil setzt zwischen Name und Jahr " + (P.jahrTrenner === ", " ? "ein Komma: (Name, 2020)" : "kein Komma: (Name 2020)") + ". Abweichend:", stellen: jahr.slice(0, 3) }); }
    }
    return { hinweise: hinweise, klammern: klammern.length, fussnoten: fuss.length, profil: P.name };
  }
  return { zeitplan: zeitplan, gliederung: gliederung, textCheck: textCheck, vorgabenCheck: vorgabenCheck, ETAPPEN: ETAPPEN };
})();
if (typeof module !== "undefined") { module.exports = HWT; }

