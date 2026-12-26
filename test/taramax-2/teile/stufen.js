/* Stufen: TARAMAX zeigt nie Werkzeuge, die man in dieser Sekunde nicht braucht.
   Am Anfang ist fast nichts da. Jeder Bereich taucht erst auf, wenn es darin etwas gibt.
   Drei harte Grenzen: höchstens drei Knöpfe, keine leeren Regale, alles Seltene hinter „Mehr“. */
var HWSTU = (function () {
  "use strict";
  var GRENZE = 3;
  function trim(s) { return String(s === undefined || s === null ? "" : s).replace(/^\s+|\s+$/g, ""); }
  function kurz(t, n) { t = trim(t); return t.length > n ? trim(t.slice(0, n - 1)) + "…" : t; }

  /* Was auf der Startseite zu tippen ist: drei feste Knöpfe, davor höchstens „Weiter“.
     o: { arbeiten: [{ id, titel, schritt, fertig }], karten, dran, unterlagen } */
  function start(o) {
    var a = o.arbeiten || [], offen = a.filter(function (x) { return !x.fertig; }), w = offen[0] || a[0], lern = (o.karten || 0) + (o.unterlagen || 0) > 0, l = [];
    if (o.lauf) { l.push({ id: "lauf", b: "buch", haupt: true, titel: "Weiter schreiben: „" + kurz(o.lauf.titel, 30) + "“", satz: o.lauf.fertig + " von " + o.lauf.alle + " Abschnitten sind fertig", nr: o.lauf.id }); }
    else if (w) { l.push({ id: "weiter", b: "projekte", haupt: true, titel: "Weiter mit „" + kurz(w.titel, 38) + "“", satz: w.schritt || "", nr: w.id }); }
    else if (o.dran) { l.push({ id: "lernen", b: "karten", haupt: true, titel: o.dran === 1 ? "1 Karte wiederholen" : o.dran + " Karten wiederholen" }); }
    l.push({ id: "t-schreiben", b: "stift", tipp: true, titel: "Text schreiben" });
    l.push({ id: "t-research", b: "tiefe", tipp: true, titel: "Deep Research", satz: "Thema erforschen: als Bericht oder ganze Arbeit" });
    (o.eigen || []).slice(0, 2).forEach(function (n, i) { l.push({ id: "e-" + i, tipp: true, titel: n }); });
    l.push({ id: "t-tools", b: "bereiche", tipp: true, titel: "Sonstige Tools", satz: w && o.dran ? (o.dran === 1 ? "1 Lernkarte wartet" : o.dran + " Lernkarten warten") : "Alles, was TARAMAX kann" });
    return l;
  }

  /* Was hinter „Mehr“ liegt: nur Regale, in denen etwas steht, und die Einstellungen.
     o: wie oben, dazu regale: { seite: anzahl } und studium (true, wenn eine Hochschule bekannt ist) */
  var REGALE = [["quellen", "Meine Quellen"], ["schreibtisch", "Meine Texte"], ["gedanken", "Gedanken"], ["zeitplan", "Zeitplan"], ["uni", "Blätter vom Prof"], ["werkzeug", "Eigene Werkzeuge"], ["knoepfe", "Eigene Knöpfe"], ["kompass", "Kompass"], ["wissen", "Grundwissen"], ["sauber", "Sauber schreiben"]];
  function mehr(o) {
    var a = o.arbeiten || [], r = o.regale || {}, l = [];
    if (a.length) { l.push({ t: "Meine Arbeiten (" + a.length + ")", b: "projekte", z: "werkstatt", u: { id: "" }, alle: true }); }
    if ((o.karten || 0) + (o.unterlagen || 0) > 0) { l.push({ t: "Lernen", b: "karten", z: "lernen" }); }
    REGALE.forEach(function (x) { if (r[x[0]] > 0 && !(x[0] === "uni" && !o.studium)) { l.push({ t: x[1], z: x[0] === "zeitplan" ? "werkzeuge" : x[0], u: x[0] === "zeitplan" ? { reiter: "zeitplan" } : undefined }); } });
    l.push({ t: "Einstellungen", b: "person", auf: l.length === 0, k: [{ t: "Name und Aussehen", z: "ich" }, { t: "Daten sichern", b: "mitnehmen", z: "mitnehmen" }, { t: "KI", b: "ki", z: "ki" }] });
    return l;
  }

  /* Die Seitenleiste: genau drei Hauptpunkte. 1 Meine Projekte · 2 Werkzeuge · 3 Mein Studium (das Gedächtnis). */
  function leiste(o) {
    var a = o.arbeiten || [];
    return [{ t: "Meine Projekte", b: "projekte", id: "m-projekte", offen: true, k: [{ t: "Neues Projekt", b: "plus", sag: "Ich möchte einen Text schreiben" }].concat(o.gespraech ? [{ t: "Letztes Gespräch", b: "fragen", s: "Dort weitermachen, wo du warst", chat: true }] : []).concat(a.slice(0, 12).map(function (x) { return { t: kurz(x.titel, 60), b: "blatt", s: x.art || "", z: "werkstatt", u: { id: x.id } }; })) },
      { t: "Werkzeuge", b: "bereiche", id: "m-werkzeuge", k: [{ t: "Lernen", b: "karten", s: "Unterlagen rein, abfragen lassen", z: "lernen" }, { t: "Quellen", b: "zitieren", s: "Suchen, prüfen, richtig zitieren", z: "quellen" }, { t: "Schreibtisch", b: "ablage", s: "Deine Texte, als Word mitnehmen", z: "schreibtisch" }, { t: "Text prüfen", b: "pruef", s: "Form, Belege, Vorab-Gutachten", z: "pruefer" }, { t: "Sauber schreiben", b: "schild", s: "Schutz vor Plagiaten", z: "sauber" }, { t: "Grundwissen", b: "wissen", s: "Nachschlagen, auch ohne Internet", z: "wissen" }, { t: "Alle Tools", b: "liste", s: "Mit Erklärung", z: "tools" }] },
      { t: "Mein Studium", b: "person", id: "m-einst", offen: !a.length, k: [{ t: "Gedächtnis", b: "merk", s: "Was ich mir über dich gemerkt habe", z: "kennen" }, { t: "Blätter vom Prof", b: "blatt", s: "Aufgaben, Merkblätter, Vorgaben", z: "uni" }, { t: "Profil", b: "einstellungen", s: "Name, Fach, Semester, Farbe", z: "ich" }, { t: "Update und Rückmeldung", b: "neu", s: "Neue Version holen, sagen, was stört", z: "update" }, { t: "Daten sichern", b: "mitnehmen", z: "mitnehmen" }, { t: "KI", b: "ki", z: "ki" }] }];
  }
  /* Uni-Wörter: Erst wenn jemand so ein Wort schreibt, fragt TARAMAX einmal nach dem Studium. */
  function uniWort(t) { return /(^|[^a-zäöüß])(hausarbeit|seminararbeit|bachelor\w*|master\w*|abschlussarbeit|doktorarbeit|dissertation|expos[eé]|studium|studiere\w*|studier|semester|uni|universität|hochschule|fachhochschule|dozent\w*|professor\w*|modul|vorlesung)([^a-zäöüß]|$)/i.test(String(t || "")); }
  function schulWort(t) { return /(^|[^a-zäöüß])(schule|schüler\w*|klasse|klassenarbeit|lehrer\w*|gymnasium|realschule|gesamtschule|hauptschule|berufsschule|facharbeit|gfs|abi|abitur)([^a-zäöüß]|$)/i.test(String(t || "")); }

  /* Ein Satz, der klar sagt: Diese Person geht zur Schule. */
  function schulSatz(t) { return /(^|[^a-zäöüß])(mein(e|en|er)?\s+(lehrer|lehrerin|klassenlehrer\w*|klasse)|\d+\.\s*klasse|für die schule|in der schule|klassenarbeit|gfs)([^a-zäöüß]|$)/i.test(String(t || "")) && !uniWort(t); }
  /* Eine freie Antwort auf „Was studierst du, und wo?“ wird zu Fach, Hochschule und dem Rest. Nichts wird dazuerfunden. */
  var HS = /((?:technische |freie |duale |pädagogische )?(?:universität|hochschule|fachhochschule|berufsakademie|akademie)\b[^,.;]*|\b(?:uni|tu|th|fh|haw|ph|rwth|lmu|kit|hu|fu)\b[^,.;]*)/i;
  function studium(text) {
    var t = trim(text).replace(/[.!]+$/, "");
    if (!t || /^(nein|nee|nö|nichts|keine ahnung|weiß nicht|weiss nicht|egal|überspringen|später)$/i.test(t)) { return { leer: true }; }
    if (/studiere\s+(gar\s+|überhaupt\s+)?nicht|kein(e)?\s+(uni|studium|student)/i.test(t) || (schulWort(t) && !uniWort(t))) { return { schule: schulWort(t), leer: !schulWort(t) }; }
    var m = t.match(HS), hs = m ? trim(m[0]) : "", rest = m ? t.replace(m[0], " ") : t;
    rest = trim(rest.replace(/^\s*(ich\s+)?(studiere|studier|mache|lerne|bin\s+im)\s+/i, "").replace(/^\s*mein\s+(fach|studiengang|studium)\s+ist\s+/i, ""));
    rest = rest.replace(/\s+(an|auf|bei|in)(\s+(der|einer|dem))?\s*(?=[,;]|$)/gi, " ");
    var teile = rest.split(/\s*[,;]\s*|\s+mit\s+(?=schwerpunkt)|\s+(?=schwerpunkt\b)/i).map(trim).filter(Boolean), fach = teile[0] || "";
    return { fach: fach ? fach.charAt(0).toUpperCase() + fach.slice(1) : "", hochschule: hs, genau: teile.slice(1).join(", ") };
  }
  /* Welche Art Arbeit steckt in einem Satz? Für die Schule gibt es keine Uni-Wörter zur Auswahl. */
  function typAus(t) { t = String(t || "").toLowerCase(); return /referat|vortrag|präsentation/.test(t) ? "referat" : /bachelor/.test(t) ? "bachelorarbeit" : /master/.test(t) ? "masterarbeit" : /doktor|dissertation/.test(t) ? "dissertation" : /expos[eé]/.test(t) ? "expose" : /hausarbeit|seminararbeit|facharbeit|aufsatz/.test(t) ? "hausarbeit" : ""; }
  function typen(alle, schule) { return schule ? [["referat", "Referat"], ["hausarbeit", "Facharbeit oder Aufsatz"], ["forschung", "Eigenes Projekt"]] : alle; }
  return { GRENZE: GRENZE, start: start, mehr: mehr, leiste: leiste, uniWort: uniWort, schulWort: schulWort, schulSatz: schulSatz, studium: studium, typAus: typAus, typen: typen, kurz: kurz };
})();
if (typeof module !== "undefined") { module.exports = HWSTU; }
